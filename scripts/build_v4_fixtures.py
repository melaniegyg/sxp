#!/usr/bin/env python3
"""Build the round-4 supplier fixtures (v4/data/supplier-*.json).

Usage:
    python3 -I scripts/build_v4_fixtures.py RAW_DIR OUT_DIR

RAW_DIR holds four warehouse pulls (the SQL is in v4/CLAUDE.md):
    criteria.json   sxp_activity_badge_decisions rows, one to_json(struct(...)) per row
    bookings.json   tagged / supplier-cancelled bookings per decision window
    reviews.json    active reviews with text on quality- or pickup-tagged bookings
    cancellations.json  non-force-majeure supplier cancellations per decision window
    cases.jsonl     T&S cases (Valid / Uncertain but plausible) from sxp_ts_case

The first three are the Databricks SQL connector's raw result envelopes; this
script unwraps them. Every pass/fail flag and aggregate comes from the
warehouse row as is — the script only attaches booking-level detail and the
two-month structure the v4 pages read.
"""
import datetime as dt
import json
import sys
from collections import defaultdict
from pathlib import Path

SUPPLIERS = [
    # (file key, supplier_id, display name, switcher note)
    ("circle-line", 219, "Circle Line Sightseeing"),
    ("city-wonders", 363, "City Wonders"),
    ("morocco-trip", 300834, "MOROCCO TRIP"),
    ("oporto-road-trips", 10669, "Oporto Road Trips"),
]

QUALITY_TAGS = {
    "Activity Not As Advertised", "Guide Language Wrong or Low Proficiency",
    "Supplier Not Responsive", "Unexpected Cancellation", "Unclear Meeting Point Location",
    "Extra Charge", "Attraction Closed", "Activity Oversubscribed",
    "Unsuitable For Disabled Customers",
}
PICKUP_TAGS = {"Unclear Pickup Information", "Pickup/Guide Late or No Show"}
TS_CATEGORY = "Trust & Safety Problems"
TS_EXTRA = {"Scam Fraud"}

EXPORTED_AT = "2026-12-22"
AWARD = {"current": "2026-12-01", "upcoming": "2027-01-01"}
CASE_RATE_BAR = 0.0003
# Case numbers that must never reach a public file (V4-PLAN.md).
BLOCKED_CASE_MARKERS = ("FRAUD",)
# Fields never published: these files are served publicly.
DROP_FIELDS = {"supplier_email", "badge_decision", "has_badge_upcoming"}


def unwrap(path):
    d = json.loads(Path(path).read_text())
    if d.get("truncated") or d["returned_row_count"] != d["total_row_count"]:
        sys.exit(f"{path}: incomplete result ({d['returned_row_count']}/{d['total_row_count']})")
    return [json.loads(r["values"][0]["str"]) for r in d["result"]["data_typed_array"]]


def is_ts(tag):
    return tag["category"] == TS_CATEGORY or tag["tag"] in TS_EXTRA


def plus_six_months(iso):
    d = dt.date.fromisoformat(iso)
    m = d.month + 6
    y, m = d.year + (m - 1) // 12, (m - 1) % 12 + 1
    return dt.date(y, m, d.day).isoformat()


def counts(records):
    per = defaultdict(set)
    for r in records:
        per[r["defect_tag"]].add(r["booking_id"])
    return dict(sorted(((k, len(v)) for k, v in per.items()), key=lambda kv: (-kv[1], kv[0])))


def enrich(row, bookings, cancellations, reviews, cases, sup_excluded_until):
    """Attach booking-level detail for one activity in one decision window."""
    ws, we = row["decision_window_start"], row["decision_window_end"]
    a = {k: v for k, v in row.items() if k not in DROP_FIELDS}
    a["period_start"], a["period_end"] = ws, we
    # v3's chart and period label read window_*; point them at the period.
    a["window_start"], a["window_end"] = ws, we

    quality, pickup, ts = [], [], []
    for b in bookings:
        for t in b.get("tags") or []:
            rec = {"booking_id": b["booking_id"], "travel_date": b["travel_date"],
                   "defect_tag": t["tag"], "defect_category": t["category"],
                   "defect_source": t["source"]}
            if t["tag"] in QUALITY_TAGS:
                quality.append(rec)
            elif t["tag"] in PICKUP_TAGS:
                pickup.append(rec)
            elif is_ts(t):
                ts.append({k: rec[k] for k in ("booking_id", "travel_date", "defect_tag", "defect_source")})
    dedupe = lambda rs: [dict(t) for t in {tuple(sorted(r.items())) for r in rs}]
    quality, pickup, ts = (sorted(dedupe(x), key=lambda r: (r["travel_date"], r["booking_id"], r["defect_tag"]))
                           for x in (quality, pickup, ts))

    a["dbr_tags"] = quality
    a["quality_breakdown"] = counts(quality)
    a["pickup_problem_rate"] = {
        "rate": row["pickup_defect_rate"],
        "pickup_defect_bookings": row["pickup_defect_bookings"],
        "applicable_records": pickup,
    }
    a["pickup_breakdown"] = counts(pickup)
    a["ts_tag_records"] = ts
    a["ts_breakdown"] = counts(ts)
    a["trust_and_safety_tags"] = sorted(a["ts_breakdown"])

    # Non-force-majeure supplier cancellations, the warehouse's own rule:
    # category 1_supplier_cancellation, reason not 1_6_* (weather, strikes,
    # political events). Reproduces non_fm_cancellations; no booking ids.
    a["cancellations"] = sorted(
        ({"travel_date": c["travel_date"], "participants": c.get("participants"),
          "cancelled_on": c.get("cancelled_on") or c["travel_date"]} for c in cancellations),
        key=lambda c: c["travel_date"])
    tagged_q = {r["booking_id"] for r in quality}
    # Complaints no longer count supplier cancellations (they are their own
    # criterion), so the tags alone should account for the rate.
    a["dbr_reconciliation"] = {
        "quality_defect_bookings": row["quality_defect_bookings"],
        "tagged_quality_bookings": len(tagged_q),
        "pickup_defect_bookings": row["pickup_defect_bookings"],
        "non_fm_cancellations": row["non_fm_cancellations"],
        "listed_cancellations": len(a["cancellations"]),
    }

    # Reviews: only those on a booking whose quality/pickup tag came FROM a
    # review — the page's related() shows nothing else, so the rest is weight.
    from_review = {r["booking_id"] for r in quality + pickup if r["defect_source"] == "review"}
    a["reviews"] = sorted(
        ({k: rv.get(k) for k in ("booking_id", "travel_date", "review_date", "rating", "language", "tags", "comment")}
         for rv in reviews if rv["booking_id"] in from_review and ws <= rv["travel_date"] <= we),
        key=lambda r: r["review_date"], reverse=True)

    # Case table: one row per case created in the window, no severity, no
    # blocked case numbers. Counts come from the warehouse row, not this list.
    seen, rows = set(), []
    for c in sorted(cases, key=lambda c: c["created_date"]):
        if not (ws <= c["created_date"] <= we) or c["case_number"] in seen:
            continue
        if any(m in c["case_number"] for m in BLOCKED_CASE_MARKERS):
            continue
        seen.add(c["case_number"])
        rows.append({"case_number": c["case_number"], "travel_date": c["travel_date"]})
    a["ts_case_rate"] = {
        "weighted_cases": float(row["activity_weighted_cases"] or 0),
        "rate": float(row["activity_weighted_case_rate"] or 0),
        "bar": CASE_RATE_BAR,
        "min_cases": 2,
        "cases": rows,
    }

    # Rule A: one valid severity 1-2 case on the activity, OR two on the
    # supplier, confirmed in the last 6 months. The warehouse dates a case by
    # its confirmation (the closed date): MOROCCO TRIP's Jun 23 case counts in
    # the Jul 1 window because it was confirmed Jul 20.
    if row["crit_ts_no_severe_case"] is False and sup_excluded_until:
        own, sup = sup_excluded_until
        mine = sorted(c["updated_date"] for c in own.get(row["tour_id"], []))
        if mine:
            # Its own case: eligible 6 months after its latest one.
            a["ts_ban_scope"], a["ts_confirmed"] = "activity", mine[-1]
        elif len(sup) >= 2:
            # Only the supplier clause: lifts once fewer than two cases remain
            # in the window, i.e. 6 months after the second-latest.
            a["ts_ban_scope"], a["ts_confirmed"] = "supplier", sup[-2]
        if a.get("ts_confirmed"):
            a["ts_excluded_until"] = plus_six_months(a["ts_confirmed"])
    return a


def main(raw, out):
    raw, out = Path(raw), Path(out)
    criteria = unwrap(raw / "criteria.json")
    # to_json() leaves out NULL columns; give every row the full column set
    # so the page sees null rather than undefined.
    cols = sorted({k for r in criteria for k in r})
    criteria = [{k: r.get(k) for k in cols} for r in criteria]
    bookings = unwrap(raw / "bookings.json")
    reviews = unwrap(raw / "reviews.json")
    cxls = unwrap(raw / "cancellations.json")
    cx = defaultdict(list)
    for c in cxls:
        cx[(c["dec"], c["tour_id"])].append(c)
    cases = [json.loads(l) for l in (raw / "cases.jsonl").read_text().splitlines() if l.strip()]

    bk = defaultdict(list)
    for b in bookings:
        bk[(b["dec"], b["tour_id"])].append(b)
    rv = defaultdict(list)
    for r in reviews:
        rv[r["tour_id"]].append(r)
    cs = defaultdict(list)
    for c in cases:
        cs[c["tour_id"]].append(c)

    index = []
    for key, sid, name in SUPPLIERS:
        rows = [r for r in criteria if r["supplier_id"] == sid]
        tours = {r["tour_id"] for r in rows}
        # Rule A ban: six months from the last confirmed (closed) valid
        # severity 1-2 case on any of this supplier's tours.
        sev = [c for c in cases if c["tour_id"] in tours and c.get("sev12") and c["validation"] == "Valid"]
        own = defaultdict(list)
        for c in sev:
            own[c["tour_id"]].append(c)
        ban = (own, sorted(c["updated_date"] for c in sev)) if sev else None

        def build(dec):
            sel = [r for r in rows if r["badge_decision"] == dec]
            sel.sort(key=lambda r: -(r["reviews_in_window"] or 0))
            return [enrich(r, bk[(dec, r["tour_id"])], cx[(dec, r["tour_id"])], rv[r["tour_id"]], cs[r["tour_id"]], ban) for r in sel]

        nxt, cur = build("upcoming"), build("current")
        nxt_ids = {a["tour_id"] for a in nxt}
        dropped = sorted(a["tour_id"] for a in cur if a["tour_id"] not in nxt_ids)
        cur = [a for a in cur if a["tour_id"] in nxt_ids]
        up, cu = nxt[0], cur[0]
        file = {
            "supplier_id": sid,
            "supplier_name": name,
            "study": "Round 4 - executive review, January 2027",
            "exported_at": EXPORTED_AT,
            "source": "production.supply_analytics.sxp_activity_badge_decisions (upcoming = January award, current = December award)",
            "note": ("All real rows. Pass/fail flags, bars and aggregates are the warehouse's own; booking-level "
                     "detail by travel date in each window: tags from dwh.fact_booking_v2 (status 1,2) + "
                     "on_trip.dim_booking_defect, reviews from dwh.fact_review, non-force-majeure supplier "
                     "cancellations from dwh.int_booking_cancellation_category. T&S case "
                     "numbers from testing.supply_analytics.sxp_ts_case, which stopped updating on 2026-10-27, "
                     "so case lists can be shorter than the warehouse's case counts. Built by "
                     "scripts/build_v4_fixtures.py."),
            "layout": "months",
            "period": {"start": up["decision_window_start"], "end": up["decision_window_end"],
                       "rule": "January award: July 1 to the latest data"},
            "activities": nxt,
            "this_month": {
                "award_date": AWARD["current"],
                "period": {"start": cu["decision_window_start"], "end": cu["decision_window_end"]},
                "activities": cur,
            },
        }
        if dropped:
            file["_note_dropped"] = f"December rows with no January row, left out: {dropped}"
        if ban:
            file["_note_ts_ban"] = ("Rule A (one confirmed severe case on the activity, or two on the supplier, in "
                                    f"6 months). Confirmed (closed) dates of this supplier's cases: {ban[1]}. "
                                    "ts_ban_scope 'activity': eligible 6 months after its own latest case; "
                                    "'supplier': 6 months after the second-latest, when fewer than two remain. "
                                    "Case severity is never shown.")
        fn = f"supplier-{sid}-{key}.json"
        (out / fn).write_text(json.dumps(file, ensure_ascii=False, separators=(",", ":")) + "\n")
        scope = [a for a in nxt if a["crit_in_scope"]]
        index.append({"id": key, "file": fn, "supplierId": sid, "supplierName": name,
                      "activities": len(nxt), "badges": sum(1 for a in scope if a["has_badge"])})
        print(f"{fn}: {len(nxt)} activities, {sum(1 for a in nxt if a['has_badge'])} badges, "
              f"{(out / fn).stat().st_size // 1024} KB" + (f", dropped {dropped}" if dropped else ""))

    (out / "suppliers.json").write_text(json.dumps({
        "_note": "Round-4 index (executive review, Jan 2027). Four real suppliers, two-month layout for all.",
        "suppliers": index,
    }, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
