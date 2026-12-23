#!/usr/bin/env python3
"""Build the round-4 exec-review story fixtures (v4/data/story-*.json).

Usage:
    python3 -I scripts/build_story_fixtures.py v4/data

One FICTIONAL Porto supplier followed across three logins (April 1, April 19,
May 1). Brief: sxp-exec-story-brief.md (Melanie, 23 Dec 2026). The two focus
activities are modelled on real Porto tours (1085669 and 516233) but every
name and number here is illustrative. Edit the STORY table below to change
the story; pass/fail flags are derived from the numbers and Porto's bars,
never typed by hand, so the page can't contradict them.
"""
import json
import sys
from pathlib import Path

SUPPLIER = {"id": 999001, "name": "Porto River Experiences"}

# Porto's bars, from sxp_activity_badge_decisions (destination step 8). The
# page uses them for pass/fail only; round 4's story mode hides them.
BARS = {"rating": 4.8, "defect": 0.005, "cxl": 0.0075, "rating_min": 4.6, "defect_min": 0.02}
MIN_REVIEWS = 50

# The three logins. Each shows This month (an award already decided) and
# Next month (a preview of the coming award, on data to "today").
SNAPSHOTS = [
    {"key": "apr1", "label": "April 1", "today": "2027-04-01",
     "this": {"award": "2027-04-01", "start": "2026-10-01", "end": "2027-03-31"},
     "next": {"award": "2027-05-01", "start": "2026-11-01", "end": "2027-03-31"}},
    {"key": "apr19", "label": "April 19", "today": "2027-04-19",
     "this": {"award": "2027-04-01", "start": "2026-10-01", "end": "2027-03-31"},
     "next": {"award": "2027-05-01", "start": "2026-11-01", "end": "2027-04-18"}},
    {"key": "may1", "label": "May 1", "today": "2027-05-01",
     "this": {"award": "2027-05-01", "start": "2026-11-01", "end": "2027-04-30"},
     "next": {"award": "2027-06-01", "start": "2026-12-01", "end": "2027-04-30"}},
]

# Complaint (quality-tagged) bookings, dated, so they fall in and out of each
# window by themselves. Activity B's November complaint is the one that drops
# out for the June award. Booking ids are fake.
COMPLAINTS = {
    # All three of B's complaints are the same tag (Melanie, 23 Dec 2026), so
    # one "See related reviews" modal shows three reviews, as 3327:178042 draws.
    # The fourth (Melanie, 23 Dec 2026) came through customer care, not a
    # review, so the modal shows the care note above the three reviews. It is
    # dated November too, so both November complaints leave the window for
    # the June award and B still passes there (2 of 450).
    "B": [("2026-11-14", "Activity Oversubscribed", "review"),
          ("2026-11-20", "Activity Oversubscribed", "care_chat"),
          ("2027-01-23", "Activity Oversubscribed", "review"),
          ("2027-03-06", "Activity Oversubscribed", "review")],
    "C": [("2027-02-11", "Unexpected Cancellation", "care_api")],
}
PICKUP = {"C": [("2027-01-17", "Pickup/Guide Late or No Show", "review")]}

# The review behind each of Activity B's complaints, for the "See related
# reviews" modal (Melanie, 23 Dec 2026: "pull some actual reviews"). REAL
# public GetYourGuide reviews, verbatim, each one the review that raised the
# "Activity Oversubscribed" tag on a Porto Douro river cruise
# (dwh.fact_review joined to on_trip.dim_booking_defect, source = review):
# tours 1012137, 64873 and 402384. Chosen because they name no guide or
# company. Country is the reviewer's, from fact_booking_v2.customer_country_id
# (shown as "GetYourGuide traveler - {country}", 3327:178042). Keyed by the
# complaint's travel date; the November one leaves the window for June.
REVIEWS = {
    "2026-11-14": {"review_date": "2026-11-15", "rating": 1, "language": "en", "country": "United Kingdom",
                   "comment": "Turned up having a booked trip to be told the boat is full and have to come back "
                              "today. No apology and we have another trip booked so need to decide which one we "
                              "cancel and lose money on - will be complains when we get home and expect a refund "
                              "as this is our last day"},
    "2027-01-23": {"review_date": "2027-01-25", "rating": 3, "language": "en", "country": "United States",
                   "comment": "The tour was extremely overcrowded. Outside seats were taken and we had to climb "
                              "across 2 boats to board ours."},
    "2027-03-06": {"review_date": "2027-03-07", "rating": 4, "language": "en", "country": "Croatia",
                   "comment": "The boat was full so we had no option than to go to the back of the boat like. We "
                              "were surrounded by plastic roof and weren't able to see anything."},
}

# Per activity: reviews, rating and bookings for each (snapshot, column).
# Column "this" is the decided award, "next" the preview.
ACTIVITIES = [
    {"tag": "A", "tour_id": 9990011, "title": "Porto: Sunset Sailboat Cruise",
     "role": "Not enough reviews, everything else passing (modelled on tour 1085669)",
     "has_pickup": False,
     "nums": {
         ("apr1", "this"): (44, 5.0, 80), ("apr1", "next"): (46, 5.0, 72),
         ("apr19", "this"): (44, 5.0, 80), ("apr19", "next"): (51, 5.0, 84),
         ("may1", "this"): (52, 5.0, 86), ("may1", "next"): (53, 5.0, 88)}},
    {"tag": "B", "tour_id": 9990012, "title": "Porto: 7 Bridges Small-Group Cruise",
     "role": "Enough reviews, complaint rate just over the bar (modelled on tour 516233)",
     "has_pickup": False,
     "nums": {
         ("apr1", "this"): (176, 4.97, 448), ("apr1", "next"): (174, 4.97, 441),
         ("apr19", "this"): (176, 4.97, 448), ("apr19", "next"): (178, 4.97, 455),
         ("may1", "this"): (180, 4.97, 458), ("may1", "next"): (177, 4.97, 450)}},
    {"tag": "C", "tour_id": 9990013, "title": "Porto: Douro Valley Day Trip with Wine Tasting & Lunch",
     "role": "Supporting: has the badge throughout", "has_pickup": True,
     "nums": {k: v for s in ("apr1", "apr19", "may1") for k, v in
              (((s, "this"), (241, 4.92, 640)), ((s, "next"), (236, 4.92, 622)))}},
    {"tag": "D", "tour_id": 9990014, "title": "Porto: Port Wine Cellar Walk with Tastings",
     "role": "Supporting: well below 50 reviews", "has_pickup": False,
     "nums": {k: v for s in ("apr1", "apr19", "may1") for k, v in
              (((s, "this"), (23, 4.87, 61)), ((s, "next"), (24, 4.88, 63)))}},
    {"tag": "E", "tour_id": 9990015, "title": "Porto: Private Tuk-Tuk Tour of the Old Town",
     "role": "Supporting: well below 50 reviews", "has_pickup": True,
     "nums": {k: v for s in ("apr1", "apr19", "may1") for k, v in
              (((s, "this"), (12, 4.92, 30)), ((s, "next"), (13, 4.92, 31)))}},
    # Out of scope: a ticket, so it sits under "Not included".
    {"tag": "F", "tour_id": 9990016, "title": "Porto: Douro River Hop-On Hop-Off Boat Ticket",
     "role": "Supporting: ticket, not in the program", "has_pickup": False, "in_scope": False,
     "nums": {k: v for s in ("apr1", "apr19", "may1") for k, v in
              (((s, "this"), (310, 4.6, 900)), ((s, "next"), (300, 4.6, 880)))}},
]


def records(events, start, end, tour_id, seed):
    out = []
    for i, (date, tag, source) in enumerate(events):
        if start <= date <= end:
            out.append({"booking_id": 900000000 + seed * 100 + i, "travel_date": date,
                        "defect_tag": tag, "defect_source": source})
    return out


def counts(recs):
    per = {}
    for r in recs:
        per.setdefault(r["defect_tag"], set()).add(r["booking_id"])
    return dict(sorted(((k, len(v)) for k, v in per.items()), key=lambda kv: (-kv[1], kv[0])))


def row(spec, snap, col):
    w = snap[col]
    reviews, rating, bookings = spec["nums"][(snap["key"], col)]
    seed = spec["tour_id"] % 100
    q = records(COMPLAINTS.get(spec["tag"], []), w["start"], w["end"], spec["tour_id"], seed)
    for r in q:
        r["defect_category"] = "Story"
    p = records(PICKUP.get(spec["tag"], []), w["start"], w["end"], spec["tour_id"], seed + 50)
    qb, pb = len({r["booking_id"] for r in q}), len({r["booking_id"] for r in p})
    qr, pr = qb / bookings, pb / bookings
    in_scope = spec.get("in_scope", True)
    c = {
        "crit_in_scope": in_scope,
        "crit_min_reviews": reviews >= MIN_REVIEWS,
        "crit_flexible_cancellation": True,
        "crit_ts_no_severe_case": True, "crit_ts_case_rate": True, "crit_ts_tag_rate": True,
        "crit_rating": rating >= BARS["rating"],
        "crit_rating_min": rating >= BARS["rating_min"],
        "crit_defect_rate": qr <= BARS["defect"],
        "crit_defect_rate_min": qr <= BARS["defect_min"],
        "crit_pickup_rate": pr <= BARS["defect"],
        "crit_pickup_rate_min": pr <= BARS["defect_min"],
        "crit_cxl_rate": True,
    }
    c["meets_entry"] = in_scope and c["crit_min_reviews"] and c["crit_flexible_cancellation"]
    c["meets_ts"] = True
    pickup_ok = c["crit_pickup_rate"] if spec["has_pickup"] else True
    c["meets_excellence"] = c["crit_rating"] and c["crit_defect_rate"] and pickup_ok and c["crit_cxl_rate"]
    c["has_badge"] = bool(c["meets_entry"] and c["meets_excellence"])
    c["has_badge_min"] = bool(c["meets_entry"] and c["crit_rating_min"] and c["crit_defect_rate_min"])
    return {
        "tour_id": spec["tour_id"], "activity_title": spec["title"], "supplier_id": SUPPLIER["id"],
        "_story_role": spec["role"],
        "l0_category": "Guided", "home_city": "Porto", "home_country": "Portugal",
        "destination_step": 8, "rating_bar": BARS["rating"], "defect_rate_bar": BARS["defect"],
        "cxl_rate_bar": BARS["cxl"], "cancellation_policy_type": "standard",
        "has_pickup": spec["has_pickup"],
        "window_start": w["start"], "window_end": w["end"],
        "period_start": w["start"], "period_end": w["end"],
        "total_bookings": bookings, "defect_denominator": bookings,
        "reviews_in_window": reviews, "rating_in_window": rating,
        "quality_defect_bookings": qb, "quality_defect_rate": qr,
        "pickup_defect_bookings": pb, "pickup_defect_rate": pr,
        "non_fm_cancellations": 0, "non_fm_cxl_rate": 0.0,
        "ts_tag_bookings": 0, "ts_tag_rate": 0.0,
        "activity_valid_sev12_cases": 0, "activity_weighted_cases": 0.0, "activity_weighted_case_rate": 0.0,
        **c,
        "dbr_tags": q, "quality_breakdown": counts(q),
        "pickup_problem_rate": {"rate": pr, "pickup_defect_bookings": pb, "applicable_records": p},
        "pickup_breakdown": counts(p),
        "ts_tag_records": [], "ts_breakdown": {}, "trust_and_safety_tags": [],
        "reviews": sorted(
            ({"booking_id": r["booking_id"], "travel_date": r["travel_date"], "tags": [r["defect_tag"]],
              **REVIEWS[r["travel_date"]]}
             for r in q + p if r["defect_source"] == "review" and r["travel_date"] in REVIEWS),
            key=lambda r: r["review_date"], reverse=True),
        "cancellations": [],
        "ts_case_rate": {"weighted_cases": 0.0, "rate": 0.0, "bar": 0.0003, "min_cases": 2, "cases": []},
        "dbr_reconciliation": {"quality_defect_bookings": qb, "tagged_quality_bookings": qb,
                               "pickup_defect_bookings": pb},
    }


def main(out):
    out = Path(out)
    index = []
    for snap in SNAPSHOTS:
        fn = f"story-porto-{snap['key']}.json"
        file = {
            "supplier_id": SUPPLIER["id"],
            "supplier_name": SUPPLIER["name"],
            "_note": ("FICTIONAL supplier for the January 2027 exec review story (brief "
                      "sxp-exec-story-brief.md). Activities A and B are modelled on real Porto tours "
                      "1085669 and 516233; every name and number is illustrative. Built by "
                      "scripts/build_story_fixtures.py."),
            "layout": "months",
            "story": {"key": snap["key"], "label": snap["label"], "today": snap["today"]},
            "award_date": snap["next"]["award"],
            "period": {"start": snap["next"]["start"], "end": snap["next"]["end"]},
            "activities": [row(s, snap, "next") for s in ACTIVITIES],
            "this_month": {
                "award_date": snap["this"]["award"],
                "period": {"start": snap["this"]["start"], "end": snap["this"]["end"]},
                "activities": [row(s, snap, "this") for s in ACTIVITIES],
            },
        }
        (out / fn).write_text(json.dumps(file, ensure_ascii=False, indent=1) + "\n")
        index.append({"id": "porto-" + snap["key"], "file": fn, "supplierId": SUPPLIER["id"],
                      "supplierName": SUPPLIER["name"], "storyDate": snap["label"],
                      "activities": len(ACTIVITIES), "badges": sum(1 for a in file["activities"] if a["has_badge"])})
        for col in ("this", "next"):
            acts = file["activities"] if col == "next" else file["this_month"]["activities"]
            for a in acts[:2]:
                print(f"{snap['label']:>8} {col:4} {a['activity_title'][:36]:36} rev {a['reviews_in_window']:>3} "
                      f"cmpl {a['quality_defect_bookings']}/{a['defect_denominator']} = {a['quality_defect_rate']*100:.2f}% "
                      f"badge {a['has_badge']}")
    # Other suppliers in the switcher, outside the story (no storyDate, so the
    # Story date control hides on them). MOROCCO TRIP: real data moved onto
    # April 1 by scripts/shift_fixture_dates.py (Melanie, 23 Dec 2026).
    index += [{"id": "morocco-trip", "file": "supplier-300834-morocco-trip.json", "supplierId": 300834,
               "supplierName": "MOROCCO TRIP", "activities": 24, "badges": 0}]
    (out / "suppliers.json").write_text(json.dumps({
        "_note": ("Round 4, exec review story mode (23 Dec 2026): one fictional Porto supplier, one "
                  "entry per login date (the presenter control switches between them), plus MOROCCO TRIP "
                  "on April 1 for the supplier-wide severe case."),
        "suppliers": index,
    }, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
