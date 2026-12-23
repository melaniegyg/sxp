# Plan: round 4 (`v4/`) for the executive review — SUPERSEDED

**Superseded on 23 Dec 2026** by story mode (one fictional Porto supplier across
three dates); see `v4/CLAUDE.md`. Kept for the supplier-selection reasoning.

For the January 2027 executive review with Tao and Johannes. Agreed with Melanie on
22 Dec 2026 and **built the same day in `v4/`**; `v4/CLAUDE.md` is now the source
of truth. This file keeps the selection reasoning. All four suppliers use the
two-month layout.

Goal: one prototype, real suppliers only, that walks through every badge outcome.

## Suppliers (four, all real)

Checked against the warehouse's own **January award** rows
(`sxp_activity_badge_decisions`, `badge_decision = 'upcoming'`, window Jul 1 – Dec 20).

| Supplier | Activities | What it demonstrates | Key activities |
|---|---|---|---|
| **Circle Line Sightseeing** (219), New York | 11 | Anchor; the two-month layout | 681 earns · 108082 rating misses NY's 4.7 bar but clears 4.6 · 684 misses 4.6 · 683 complaints + cancellation rate · 1079752 T&S tag rate + rating |
| **City Wonders** (363), Rome / Paris / Milan / Venice | 89 | Scale; continuity with round 1 | 21293 Murano & Burano earns (round 1's `pass` fixture) · 10454 Ostia Antica fails **only** cancellation rate (2/167 = 1.20%) · cancellation-policy and tag-rate failures |
| **MOROCCO TRIP** (300834), Marrakesh | 24 | Supplier-wide severe-case ban | 2 valid sev-2 cases: 482521 (3-Day Merzouga, confirmed Jul 20) and 703960 (Agadir–Marrakech, confirmed Sep 14). All 24 activities fail rule A |
| **Oporto Road Trips** (10669), Porto | 3 | One clean single failure per tour; Porto's strict bars (4.8 rating, 0.5% complaints) | 639163 complaints only · 86657 pickup only · 1255077 cancellation rate only |

Dropped: Interviajes NY, Moroccoguidesmile, Crown Tours, Split Local Tours,
Potato Bali, Menara Excursion, GYG France / Dubai, and the other round 2–3 suppliers.

## Data: what changed in the warehouse

- **`production.supply_analytics.sxp_activity_badge_decisions`** has a `current` row
  (December award, Jun 1 – Nov 30) and an `upcoming` row (January award, Jul 1 →
  latest) per activity. Use these for aggregates and pass/fail instead of the hand
  recompute in `v3/CLAUDE.md`. They also map onto the two-month layout. Booking-level
  detail (tags, reviews, cancellations, cases) still needs its own queries.
- **Cancellation rate is a real criterion now:** `crit_cxl_rate`, `cxl_rate_bar` =
  **0.75%** on every row. Round 3 hardcodes 1.0% (`CANCEL_RATE_BAR`). Read the bar
  from the data.
- **`testing.supply_analytics.sxp_ts_case` is stale** (last altered 27 Oct 2026) and
  doesn't reproduce `supplier_valid_sev12_cases`. Use it for case numbers and dates
  only, and check them against the `upcoming` row's counts.
- Re-pull close to the review: the January window keeps growing to Dec 31.

## Rules to keep

- Drop every `supplier_email` and booking reference. These files are public.
- MOROCCO TRIP's case `300834/FRAUD1/26` must not appear in the case table.
- Severity level is never shown.
- `excluded_until` = confirmed date + 6 months.

## Not covered (accept or find more)

- T&S case rate (rule B) with the case table, on an activity that isn't also banned
- Cancellation policy as the only failure
- T&S tag rate as the only failure
- Severe case on a single activity. Candidate: buendía (18049) 67161, Brussels →
  Dinant & Luxembourg, which fails only rule A. A pan-European operator, not Porto.
- Supplier exclusion for review manipulation: **left out on purpose** (Melanie,
  22 Dec 2026). MOROCCO TRIP stands for "a whole supplier blocked". Party Deck was
  the only example, and its exclusion was hand-written; the warehouse has no
  exclusion field and would award its pub crawl (694395) the badge in January.

## Open decisions

1. Cancellation-rate bar: 0.75% (warehouse) vs 1.0% (Figma 2827:129801). Confirm with
   the criteria owner.
2. Which round 3 experiments carry over: hidden banners, onboarding takeover,
   Version A/B of the two-month table, the G-logo quiz, replay celebration.
3. Whether the two-month layout applies to every supplier or only Circle Line.
4. Re-check Oporto Road Trips' ratings (4.83–4.88 against a 4.8 bar) before the review.
