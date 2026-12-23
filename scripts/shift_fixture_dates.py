#!/usr/bin/env python3
"""Move every date in a v4 supplier fixture forward by N months.

Usage:
    python3 -I scripts/shift_fixture_dates.py IN.json OUT.json MONTHS

Used to show MOROCCO TRIP (real data, December/January awards) on the
story's April 1 timeline (Melanie, 23 Dec 2026): +4 months turns the
December award into April's (This month) and January's into May's (Next
month). Every ISO date (YYYY-MM-DD) anywhere in the file moves, so windows,
case confirmations, ban dates, travel and review dates stay consistent with
each other. Days past the end of the target month are clamped (Nov 30 + 3
months = Feb 28). Numbers are untouched. Periods are then set to the story's
labels so the headers read like Porto's April 1.
"""
import calendar
import json
import re
import sys

ISO = re.compile(r"^(\d{4})-(\d{2})-(\d{2})$")


def shift(s, months):
    m = ISO.match(s)
    if not m:
        return s
    y, mo, d = int(m[1]), int(m[2]) + months, int(m[3])
    y, mo = y + (mo - 1) // 12, (mo - 1) % 12 + 1
    d = min(d, calendar.monthrange(y, mo)[1])
    return f"{y:04d}-{mo:02d}-{d:02d}"


def walk(x, months):
    if isinstance(x, dict):
        return {k: walk(v, months) for k, v in x.items()}
    if isinstance(x, list):
        return [walk(v, months) for v in x]
    if isinstance(x, str):
        return shift(x, months)
    return x


def main(src, dst, months):
    data = walk(json.load(open(src)), int(months))
    # Match the Porto story's April 1 labels exactly (story-porto-apr1.json).
    this_p, next_p = {"start": "2026-10-01", "end": "2027-03-31"}, {"start": "2026-11-01", "end": "2027-03-31"}
    data["award_date"] = "2027-05-01"
    data["period"] = {**next_p, "rule": "Story date April 1: May award preview"}
    data["this_month"]["award_date"] = "2027-04-01"
    data["this_month"]["period"] = this_p
    for acts, p in ((data["activities"], next_p), (data["this_month"]["activities"], this_p)):
        for a in acts:
            a["period_start"] = a["window_start"] = a["decision_window_start"] = p["start"]
            a["period_end"] = a["window_end"] = a["decision_window_end"] = p["end"]
    data["_note_dates"] = (f"REAL data with every date moved forward {months} months (scripts/shift_fixture_dates.py) "
                           "so it sits on the story's April 1: December award -> April, January award -> May. "
                           "Counts and rates are the real December/January ones.")
    json.dump(data, open(dst, "w"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
