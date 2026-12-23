# SXP round 4 — the executive review

Read `../CLAUDE.md`, then `../v3/CLAUDE.md`. Everything there still applies;
`v4/` started as a copy of `v3/` at commit `b562324` on 22 Dec 2026. This file
only records what round 4 changes.

Live: `https://melaniegyg.github.io/sxp/v4/` · Local: `http://localhost:8150/v4/`

## Purpose — story mode (since 23 Dec 2026)

For the January 2027 executive review with Tao and Johannes. **v4 tells one
story**: a single fictional Porto supplier followed across three logins
(April 1, April 19, May 1), showing how activities move toward the badge
within a month. Brief: `sxp-exec-story-brief.md` (Melanie's Downloads,
23 Dec 2026). Every supplier view uses the two-month overview.

This replaced v4's first version (22 Dec), which showed four real suppliers
(Circle Line, City Wonders, MOROCCO TRIP, Oporto Road Trips). That version
is in git history at `cd4820c`; `V4-PLAN.md` and
`scripts/build_v4_fixtures.py` belong to it and are kept for reference.

## The story

**Porto River Experiences** (supplier id 999001) is **fictional**. Activities
A and B are modelled on real Porto tours, 1085669 and 516233, but every name
and number is illustrative, so no real supplier's complaints are on screen.
Melanie's decisions (23 Dec): composite supplier; B passes in May; a few
supporting activities.

| Login | Activity A, Sunset Sailboat Cruise | Activity B, 7 Bridges Small-Group Cruise |
|---|---|---|
| April 1 | This and Next: Reviews not passing (46, needs 4 more) | This and Next: Quality not passing (4 of 441, 0.91%) |
| April 19 | Next: on track for May (51 reviews) | Next: still not passing (4 of 455) |
| May 1 | This: **has the badge** | This: not passing (4 of 458). Next: **on track for June**; both November complaints have left the window (2 of 450, 0.44%) |

**Activity B's complaints and reviews** (Melanie, 23 Dec 2026):
- B has **four complaints, all "Activity Oversubscribed"** ("Activity was
  full/overbooked…"), so one "See related reviews" modal holds everything,
  as 3327:178042 draws.
- **Three come from reviews.** Each carries a **real public GetYourGuide
  review**, verbatim: the review that raised that tag on a Porto Douro river
  cruise (tours 1012137, 64873, 402384; none names a guide or company):
  - 1★, United Kingdom, "told the boat is full";
  - 3★, United States, "extremely overcrowded";
  - 4★, Croatia, "boat was full… back of the boat".
- The reviewer's country comes from `fact_booking_v2.customer_country_id`.
- **The fourth came through customer care** (`care_chat`), which is what
  puts the care note at the top of the modal.
- **This departs from the brief's numbers**, which had 3 complaints, 0.68%.
  Melanie accepted the 4th complaint so the modal could show the care note
  (23 Dec 2026). Two complaints are dated November, so **both** leave the
  window for the June award and B still ends on track (2 of 450, 0.44%).

**The reviews modal follows 3327:178042:**
- "GetYourGuide traveler - {country}" when a review carries a country.
- No "Does this review match the above category?" thumbs.
- Care note copy: "Complaints for this metric **may also** come from customer
  care contacts…". The card still appears only when a care-ticket booking
  for that tag isn't shown as a review, the round-3 logic. B's complaints
  are all review-sourced, so B shows no care note, although the node draws
  one.

Supporting activities, unchanged across the dates:
- Douro Valley Day Trip: badged throughout.
- Port Wine Cellar Walk and Private Tuk-Tuk Tour: well below 50 reviews.
- Hop-On Hop-Off Boat Ticket: a ticket, so it sits under "Not included".

**MOROCCO TRIP is back in the switcher, on April 1 only** (Melanie, 23 Dec
2026), for the supplier-wide severe case.
- **Data:** the REAL v4 fixture from `cd4820c`, with every date moved forward
  four months by `scripts/shift_fixture_dates.py`, so the December award
  reads as April and January as May.
- **Unchanged:** counts, rates and flags are the real December/January ones.
- **Ban dates:** cases now read as confirmed Nov 20 and Jan 14. The
  supplier-wide ban runs to **May 20, 2027**, so all 24 activities are blocked
  on April 1 and in the May preview. The Agadir tour (703960), which has its
  own case, runs to July 14.
- **Supplier-wide severe case follows 3125:57372 (overview) and 3125:57765
  (activity page)** (Melanie, 23 Dec 2026):
  - **One date for everything: the latest ban, July 14, 2027** (Melanie
    chose this over the rule's per-activity dates).
  - The overview shows a pink banner under Program criteria: "Due to trust
    and safety issues, your activities are not eligible for the badge until
    July 14, 2027", plus the node's body. It shows although `SHOW_BANNERS` is
    false (`.sx-sevbanner`).
  - Every activity's Trust and safety row reads "As you have multiple
    confirmed severe Trust & Safety cases, all your activities are excluded
    from the program until July 14, 2027."
  - That row's "See details" opens the severe cases: Activity, Case Number,
    Ban effective until, in three equal columns. This replaces the
    investigated-cases table. Severity is never shown.
  - The data is `supplier_severe` in the fixture, written by
    `shift_fixture_dates.py` from the activities with their own case, with
    case numbers from its `CASE_NUMBERS` table (300834/MGLHB/26 to May 20,
    300834/ZBR27/26 to July 14).
- **No Story date control:** it has no `storyDate`.
- **Known quirk:** complaint travel dates from Dec 1–20 now read as Apr 1–20,
  after the labelled window. They only show inside the complaint details.
- **Switcher:** the menu now lists each supplier once; the Porto entry opens
  on April 1.
- **Rebuild:**

  ```bash
  git show cd4820c:v4/data/supplier-300834-morocco-trip.json > /tmp/m.json
  python3 -I scripts/shift_fixture_dates.py /tmp/m.json v4/data/supplier-300834-morocco-trip.json 4
  ```

  `build_story_fixtures.py` adds its `suppliers.json` entry.

**Dates and windows** (six months, data up to "today"):

| Login | This month (decided award) | Next month (preview) |
|---|---|---|
| April 1 | April award, Oct 1 – Mar 31 | May, Nov 1 – Mar 31 |
| April 19 | April award, Oct 1 – Mar 31 | May, Nov 1 – Apr 18 |
| May 1 | May award, Nov 1 – Apr 30 | June, Dec 1 – Apr 30 |

**Changing the story:** edit the tables at the top of
`scripts/build_story_fixtures.py`, then run:

```bash
python3 -I scripts/build_story_fixtures.py v4/data
```

- Complaints are dated events, so they fall in and out of each window by
  themselves.
- Pass/fail flags are derived from the numbers and Porto's bars (4.8 rating,
  0.5% complaints, 0.75% cancellation rate), never typed by hand.
- Each login is one file (`story-porto-{apr1,apr19,may1}.json`) and one
  entry in `data/suppliers.json` carrying a `storyDate`.

## Story-mode code

- **Presenter control** (`StoryDates` in `components.js`, `.sx-story` in
  `round2.css`): a dashed yellow pill at the bottom centre, "Story date:
  April 1 / April 19 / May 1". It swaps the hash key, which reloads the data
  in place and keeps the open activity. Hidden on `?supplier` links.
- **The supplier switcher has no menu** when every entry is the same
  supplier; it shows the name and activity count.
- **Award dates come from the file.** `award_date` drives Next month (May or
  June); `this_month.award_date` drives This month. The fallback is still
  January 1, 2027.
- **Thresholds are shown again** (Melanie, 23 Dec 2026: follow Figma over the
  brief). `SHOW_BARS = true` in `criteria-model.js`. The brief's
  no-thresholds variant is still built: set it to `false` and tiles show
  counts ("3 of 441 bookings", "4 more needed"), tooltips read "46 received,
  4 more needed", and the drawer drops its numbers.
- **Activity page components follow 3125:60561 and the Dec 21 component
  sheet (3125:64439)** (Melanie, 23 Dec 2026):
  - The heading reads "Badge status" (`act.status`).
  - Month toggle labels are Medium (500).
  - "See details" has its chevron after the label.
  - **Below the review gate:**
    - The review card has no count ("Review standards").
    - The rating is a placeholder: grey minus icon, no value, its bar, label
      in secondary grey.
    - The quality card is "Not enough reviews - v2" (3125:64977): dark title
      and "Based on" line, then "Quality metrics are unlocked after 50 new
      reviews", then each quality row as a placeholder (tertiary-grey minus
      and label, its bar, no value, no See details). It replaces the
      collapsed one-line card.
    - The icons are `assets/icons/minus-{secondary,tertiary}.svg`, exported
      from the node.
- **Overview tags follow v3's end state** (Melanie, 23 Dec 2026; v3 Circle
  Line two months, 21–22 Dec):
  - Four tags, all tags, in both columns: Gold Standard (navy, G badge),
    "Operations not passing" (red), "Reviews not passing" (grey: too few
    reviews *or* the rating), "Quality not passing" (amber).
  - Most severe first: operations, then reviews, then quality, then Gold
    Standard. The tooltip covers only the tagged standard.
  - The brief's plain "Not enough reviews" text was built and then retired.
  - The month columns are pinned at Circle Line's rendered 191px, so tags sit
    in the same place whatever the longest status is.

## Code changes from round 3 (both v4 versions)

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
- **Celebration without the card highlight** (Melanie, 23 Dec 2026): the
  cards no longer lift and glow in turn (`sx-card-pop` removed). The ticks
  still pop and draw card by card, the banner still bounces, the rosette
  stamps in, and the leaves fall.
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
