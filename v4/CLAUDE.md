# SXP round 4 — the executive review

Read `../CLAUDE.md`, then `../v3/CLAUDE.md`. Everything there still applies;
`v4/` started as a copy of `v3/` at commit `b562324` on 22 Dec 2026. This file
only records what round 4 changes.

Live: `https://melaniegyg.github.io/sxp/v4/` · Local: `http://localhost:8150/v4/`

## Purpose

For the January 2027 executive review with Tao and Johannes (Melanie,
22 Dec 2026). **Real suppliers only**, chosen so that together they walk
through every badge outcome, and **every supplier uses the two-month overview**
(This month = December award, Next month = January award).

## The four suppliers

| Key | Supplier | What it demonstrates |
|---|---|---|
| `circle-line` | Circle Line Sightseeing (219), New York, 11 activities | 681 earns · 108082 misses New York's 4.7 rating bar but clears 4.6 · 684 misses both · 683 complaints + cancellation rate · 1079752 T&S tag rate + rating |
| `city-wonders` | City Wonders (363), Italy / Paris / Barcelona, 88 activities (81 in scope) | 21293 Murano & Burano earns (round 1's `pass` fixture) · **10454 Ostia Antica fails only the cancellation rate** (1.2% against 0.75%) · several activities change outcome between December and January |
| `morocco-trip` | MOROCCO TRIP (300834), Marrakesh, 24 activities | **Supplier-wide severe-case ban** (rule A): two confirmed severe cases block all 24 |
| `oporto-road-trips` | Oporto Road Trips (10669), Porto, 3 activities | One quality failure each against Porto's 4.8 / 0.5% bars: 639163 complaints, 86657 pickup, 1255077 cancellation rate |

Chosen over Crown Tours, Split Local Tours, Potato Bali, Menara Excursion,
Moroccoguidesmile, Interviajes NY and Party Deck; reasons are in the session
notes summarised in `../V4-PLAN.md`. **Not covered, accepted by Melanie:** a
clean T&S case-rate failure, cancellation policy as the only failure, T&S tag
rate as the only failure, a severe case on one activity only, and supplier
exclusion for review manipulation (MOROCCO TRIP stands for "a whole supplier
blocked").

## Data: built from the warehouse's own badge decisions

**Not recomputed by hand**, unlike rounds 2–3. Every flag, rate and bar comes
from `production.supply_analytics.sxp_activity_badge_decisions`, which since
Dec 2026 holds two rows per activity:

| `badge_decision` | Award | Window | Used for |
|---|---|---|---|
| `current` | December (decided 2026-12-01) | Jun 1 – Nov 30 | `this_month.activities` |
| `upcoming` | January (decided 2027-01-01) | Jul 1 – Dec 20, growing | `activities` (Next month) |

Booking-level detail is joined per window by travel date and **reconciles with
the warehouse's own counts**: complaint tags on 249 of 252 rows, pickup and T&S
tags on all but one, and supplier cancellations on 251 of 252.

- **Tags**: `dwh.fact_booking_v2` (status 1, 2) + `on_trip.dim_booking_defect.defect_tag_details`,
  filtered by tag name to the 9 quality, 2 pickup and 13 T&S tags.
- **Complaints no longer include supplier cancellations.** These are now a
  criterion of their own, and the tags alone account for `quality_defect_bookings`.
- **Supplier cancellations**: `dwh.int_booking_cancellation_category` with
  `cancelation_reason_category = '1_supplier_cancellation'` and a reason not
  starting `1_6_` (force majeure: weather, strikes, political events),
  status 2. This reproduces `non_fm_cancellations`. Round 3's
  `has_supplier_cancellation` undercounted badly (Colosseum by Evening: 0 vs 14).
- **Reviews**: `dwh.fact_review`, active with text, only on bookings whose
  quality/pickup tag came from a review (the only ones `related()` shows).
- **T&S case numbers**: `testing.supply_analytics.sxp_ts_case`, which **stopped
  updating on 27 Oct 2026**, so case tables can be shorter than the warehouse's
  counts. Severity is never written to a fixture; case numbers containing
  `FRAUD` are dropped by the build script.
- One City Wonders activity (424144) has a December row but no January row and
  is left out.

**To rebuild** (e.g. just before the review, when the January window has grown
to Dec 31): re-run the five pulls below into a folder, then

```bash
python3 -I scripts/build_v4_fixtures.py <raw-folder> v4/data
```

The pulls are the queries in this session's notes; each returns one
`to_json(struct(...))` column so the connector's saved result files can be fed
in as is: `criteria.json` (all `sxp_activity_badge_decisions` rows for the four
supplier ids, plus `dim_supplier.company_name`), `bookings.json`,
`reviews.json`, `cancellations.json`, `cases.jsonl`. The script refuses a
truncated result.

## Code changes from round 3

- **Cancellation-rate bar comes from the row** (`cxl_rate_bar`, 0.75% on every
  row), not round 3's hardcoded 1.0% from Figma 2827:129801. `cxlBar()` /
  `cxlMaxText()` in `criteria-model.js`; it prints two decimals ("0.75%
  maximum"). The standards drawer's bar is `CXL_BAR = 0.0075` in
  `app-overview.js`. **Confirm 0.75% with the criteria owner before the review.**
- **Supplier-level severe-case sentence** (`row.ts.failSevereSupplierUntil`,
  English only, **draft copy**): "…because severe trust and safety cases were
  confirmed across your activities in the last 6 months. From {date} it will
  be eligible again." Used when the fixture marks `ts_ban_scope: "supplier"`.
- **Ban dates per activity** (`ts_excluded_until`, set by the build script).
  The warehouse dates a case by its confirmation (closed) date: MOROCCO TRIP's
  Jun 23 case counts in the Jul 1 window because it closed Jul 20.
  - An activity with its own confirmed severe case: 6 months after its latest
    one. 482521 is eligible from Jan 20, 2027 and 703960 from Mar 14, 2027.
  - Any other activity is blocked only by the supplier clause, which lifts
    once fewer than two cases remain: 6 months after the second-latest case,
    Jan 20, 2027.
- **New onboarding takeover** (Melanie, 22 Dec 2026, Figma 3281:174169),
  replacing 2818:126086 for every supplier. On the grey page (#ebeef1, set
  on `.page-main` only while the takeover shows), a 1008px column 56px down:
  - a white hero card with "Announcing the Gold Standard program", the body
    line, and a brand-gradient pill CTA, "See where your activities stand";
  - art on the right: the rosette over two tilted photos;
  - three fact cards below, each with a red icon on a pink circle.
  - Assets are downloaded from the node into `assets/img/onboarding/` (photos
    and rosette, downscaled to twice their displayed size) and
    `assets/icons/ob-*.svg`.
  - **No Skip button.** The node draws none, so the CTA is the only way on.
    While the readiness screen stays hidden it goes straight to the overview.
  - The English `ob.*` strings now carry the node's copy; the Spanish ones are
    unchanged.
  - **Font divergence:** the node sets the headings in GYG Sans VF (Display
    ExtraBold 48px; Headline Bold 17/19px). Only GYG Sans Headline Semibold is
    vendored, so they use that at 600 rather than a synthesised bold. The
    title therefore reads lighter than the design.
  - Below 1100px the art is hidden; below 760px the fact cards stack.
  - Styles are `.sx-ob--intro` / `.sx-ob__cta` / `.sx-ob__fact*` in
    `round2.css`. The readiness screen keeps its own styles.
- **Earned-badge banner, 3306:177435** "Badged banner · 1a" (Melanie, 22 Dec
  2026). It replaces round 3's maroon card with the seal (2848:133669).
  - Look: navy #1a2b49, radius 8, 99px tall. The onboarding's rosette image
    is cropped as the node draws it, tilted 6°, and spills over the
    banner's top and bottom edges. White Title 2 headline and Body line.
  - **This month** (an award already decided): "Nice work! This activity has
    the Gold Standard badge" / "Travelers see it on your activity until
    {last day of the award month}. We check again on {next month} 1st."
    (`banner.has.*`; the dates come from `badge.awardIso`).
  - **Next month** (a preview), 3306:177454 in 3125:60210: the same banner
    with "Nice work! This activity is on track to receive the Gold Standard
    badge next month" / "As long as you continue to meet the 3 standards
    below, your activity will be awarded the badge on {award date}"
    (`banner.next.*`). The node's "[January 1]" is a placeholder, filled from
    `badge.awardIso`. The node is annotated "Subject to change based on
    Traveler branding".
  - **It shows even though `SHOW_BANNERS` is false.** That flag now hides
    only the failure banners and the supplier exclusion banner.
  - The celebration stamps the rosette in (`sx-rosette-stamp`).
  - Styles are `.sx-gold*` in `round2.css`; `BadgeBanner` in
    `components.js` takes a `current` prop. The old `.sx-earned` styles
    are left in place, unused.
- **The cancellation-rate tile keeps its leading zero** ("0.15%"; Melanie,
  22 Dec 2026), reversing round 3's ".15%". A rate that rounds to zero still
  reads "0%". `cxlRateText()` in `criteria-model.js`.
- Everything else is round 3 as of `b562324`: the two-month layout, review
  standards, hidden banners, onboarding, the G-logo quiz and the replay button.
  Every fixture sets `layout: "months"`, so all four get the review-standards
  split and the This month activity view.

## Open

- **The cancellation-rate bar**, as above.
- **The case table under a supplier-level ban** lists that activity's own
  investigated cases (round 3's rule: any failing T&S row with cases), not the
  severe cases elsewhere that caused the ban. On MOROCCO TRIP this sits under a
  sentence about cases "across your activities". Decide whether to hide it there.
- **Round 3 experiments carried over unreviewed**: the quiz behind the G logo
  and the "Replay celebration" button are internal controls; decide whether
  they belong in an executive demo.
- **Oporto Road Trips' ratings** clear Porto's 4.8 bar by only 0.03–0.08.
  Re-check after the final pull.
