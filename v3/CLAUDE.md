# SXP round 3 — what differs from round 2

Read `../CLAUDE.md`, then `../v2/CLAUDE.md`. Everything there still applies;
`v3/` started as a byte-for-byte copy of `v2/` on 4 Dec 2026. This file only
records what round 3 changes.

Live: `https://melaniegyg.github.io/sxp/v3/` · Local: `http://localhost:8150/v3/`

## Status

**Active.** Round 3 is for experiments. Unlike `v2/`, this tree is meant to
change.

## Gold Standard, and the onboarding in front of the overview

**Renamed to Gold Standard** (Melanie, 14 Dec 2026, Figma 2818:126085). Every
supplier-facing string is in `js/i18n.js` ("Gold Standard program", the navy
"Gold Standard" chip, "receive a Gold Standard badge"); Spanish keeps the
brand name in English ("Programa Gold Standard"). i18n keys and CSS classes
still say `excellence`. The brand chip above the overview title is gone: the
return-visit node (2818:127502) hides it.

**All banners are hidden** (Melanie, 18 Dec 2026), to test whether the
pages work without them: `SHOW_BANNERS = false` in `js/components.js`
suppresses the overview's supplier exclusion banner and the activity page's
earned and per-standard failure banners. The banner data
(`badge.failBanners`, `sup.exclusion`) is still computed; flip the flag to
bring them back.

**Program criteria banner and standards drawer** (Melanie, 18 Dec 2026,
3060:110477 "Banner opt -- 11"): the overview's criteria banner is now a
clean white card with the three standards in a row and blue Compass icons
(`*-blue.svg`, exported from that node). **Learn more opens a PrimeVue
Drawer on the right** listing each standard's requirements — it no longer
reopens the onboarding takeover, which still shows on first visit. The
drawer's bars are the global ones (4.60 rating, 2.0% complaints and pickup,
1.0% cancellation rate); a note under Rating says destinations can be stricter. New
copy (`std.*` in `i18n.js`, English only) went through the ui-copy skill.

**Onboarding** — `js/onboarding.js`, shown on `index.html` before the
overview:

- **Takeover** (2818:126086): keeps the portal side menu (Melanie, 14 Dec;
  the node draws top nav only) with its content centred in the page area
  beside it (`.page-inner:has(> .sx-ob--intro)`), the
  guiding-red Gold Standard chip, "Announcing the new Gold Standard badge",
  three "how the month works" cards. "See where your activities stand" goes
  on; "Skip" goes to the overview.
- **Readiness** (2818:127029) — **hidden** (Melanie, 18 Dec 2026):
  `SHOW_READINESS = false` in `onboarding.js` sends the takeover's CTA
  straight to the overview, like Skip. Still built; what follows describes
  it when shown. Per standard, how many in-scope activities
  meet it, with a bar; then "Where to start" (was "Closest to the badge";
  Melanie, 14 Dec), the activities missing
  exactly one standard, each with a "Missing: {standard}. {reason}" line and
  View details. The node's numbers are a mock; these come from `SXP.build`
  on each activity, so they agree with the activity pages. An activity below
  the review gate misses two (review count and the withheld quality line),
  so it never appears as closest. The reasons are generalised from the
  node's two examples (`ob.why.*`).
- **The takeover rises in from below; the readiness screen slides in from
  the right** and the old one out to the left; "Go to all my activities"
  fades the readiness screen out to the left (`.is-exiting`, 0.3s)
  before the overview appears
  (Vue `Transition`, `sx-ob-slide-*` in `round2.css`; fade only under
  reduced motion).
- Finished or skipped, it stays closed for the browser session
  (`sessionStorage` `sxp-onboarding-done`). `?onboarding` on the overview
  URL (e.g. `v3/?onboarding#tromso-reindeer`) forces it every load, for
  demos (23 Dec). The old intro waits for `sup` to load, so a two-month
  supplier never flashes it before round 4's. The overview's **Learn more**
  (2818:128084, previously inert) reopens it at the takeover.
- Icons from the node in `assets/icons/`: `gold-badge-a/b/c.svg` (the chip's
  "badge 5", third piece mirrored), `calendar-24`, `clock-rotate`;
  the third card uses `eye-ink.svg` (navy copy of `compass-eye`) instead of
  the node's badge-check (Melanie, 14 Dec). Arrows reuse `ICONS.arrowRight`.
- **The overview table sorts** by Product and by Badge status (2818:127499
  draws indicators on both). Status sorts by outcome, not label —
  `STATUS_RANK` in `app-overview.js`: Gold Standard, quality, operations,
  reviews. Not sortable on This month, where every row is a dash.
- Not built: the node's fourth frame (2818:127148), a "This month" timeline
  still titled "Excellence program".

## Collapsed side menu centres the page

Melanie, 15 Dec 2026: with the side menu collapsed to its 56px rail, the
1104px content column centres in the space beside it (both pages).
Expanded, it stays left-aligned beside the menu.

## Design-team quiz behind the G logo

Melanie, 15 Dec 2026, for presenting to the design team: clicking the G logo
(top left, both pages) opens a full-screen takeover with a three-question quiz (`js/quiz.js`, English
only). Questions, options, answers and explanations are the `QUESTIONS`
array at the top of that file. Q1: minimum reviews for the January badge
— 50 (Melanie, 15 Dec). Q2: a negative review in May vs the January badge
— "No", the period is Jul 1 – Dec 31 (Claude's answer, unconfirmed). Q3: how complaints are calculated — "Based on reviews and customer care
contacts" (Melanie, 15 Dec). A perfect score rains leaves. The logo stays a
plain image on `?supplier` links.

**Results go to a Google Sheet** (Melanie, 15 Dec, anonymous). Reaching the
results screen POSTs one row — score, and each question's pick and whether it
was right — to an Apps Script web app; "Try again" sends another. Setup is in
`../scripts/quiz-results.gs`; the deployment URL goes in `RESULTS_URL` at the
top of `quiz.js`, and while that is empty nothing is sent. The request is
`text/plain` + `no-cors` because Apps Script can't answer a CORS preflight,
so the page never learns whether a row landed. The URL is public in the JS:
anyone who finds it can add rows.

## Earned-badge celebration: orange laurel leaves

Melanie, 15 Dec 2026: the confetti on an earned activity (`js/confetti.js`)
is orange laurel leaves matching the badge seal — pointed almonds with a
pale midrib, five guiding-red shades, turning over as they fall — 5 per
burst. (It was briefly gold foil and sparkles the same day.) The cards' pop glow is guiding red #FA4F2D (was green, briefly gold).

**The earned banner is 2848:133669** ("card-october"): maroon #3e0a00,
radius 8, padding 24, a white Title 3 headline and no body line, with the
Gold Standard seal (`assets/img/gold-standard-seal.png`, the node's image
8829, downscaled to 600px) overlapping its top-right corner — 140px wide, tilted −12°, kept inside
the banner's right edge so it never clips (Melanie, 15 Dec). In the celebration the seal stamps in. The node's copy still says
"Excellent Experience"; the page says Gold Standard. It still plays once per tab
per activity (sessionStorage) and never under reduced motion — except via
the **"✨ Replay celebration"** button, bottom right beside Help, shown on
an earned activity's Next month view and never on `?supplier` links. It is
an internal preview control; clicking it plays even under reduced motion
(`.sx-celebrate.is-forced`).

## Banners: one per failing standard, stacked (2875:155749)

Melanie, 15 Dec 2026, superseding the same day's "no banner for quality":
`badge.failBanners` is a list of headline-only banners, one per failing
standard, red above yellow, 24px apart, no icon and no body.

| Fails | Banner |
|---|---|
| Operational, via any T&S rule | red, "…operational standards to be eligible for the program" |
| Operational, cancellation policy only | red, "…operational standards to be awarded the badge" |
| Quality (not below the review gate) | yellow, "…quality standards to be awarded the badge" |
| Review count only | none |
| Supplier exclusion | red with body (2553:99723), alone |

This retires the dated severe-T&S headline (2848:133914, `banner.tsSevere.*`)
and the tag-rate banner's body — the until-date is in the T&S row's own
failure sentence. Those strings are now unused. Headlines stay 16/22 bold
(Melanie's earlier "too big"), not the node's 20/24. The node's T&S row says
"confirmed in this period"; the page still says "in the last 6 months",
Melanie's earlier wording — unresolved. The node also draws the quality
card's failing icons in amber rather than red (its annotation asks "Too many
colors?"); not adopted.

## Activity page components, Dec 14 (2827:129658)

Melanie, 14 Dec 2026: "Components -- Dec 14" replaces the earlier card and
row designs.

- **Cards** are plain white (1px #ebeef1, radius 8, padding 16). The coloured
  top bar is gone. Titles: "Volume standards" (was Review count; key
  `sec.volume` — `sec.review-count` still names the overview/onboarding
  criterion), and "Operational standards – 2 of 2 passing" / "Quality
  standards – 2 of 4 passing" (`sec.passing`). The locked quality card
  (below 50 reviews) has a secondary-grey title, no count, and one tertiary
  line "Quality metrics are unlocked after 50 new reviews".
- **Rows**: a 120px tile — status icon and number on one line, the bar
  beneath ("4.60 minimum", "2.0% maximum", "50 minimum"; `row.min` /
  `row.max`) — then label and description, then any CTA on the right
  ("Collect more reviews", "Contact us"). Failing icons are the red
  x-square. The review count shows its number and "50 minimum" whether it passes or
  fails (2827:130098, revised 15 Dec); passing operational rows show the
  icon alone. "See
  details" no longer turns into "Hide details"; the chevron flips.
- **Copy** per the nodes: "Review count", "24-hour free cancellation",
  "Trust and safety", rating "…from the last 6 months", pickup "Bookings with
  at least one pickup issue flagged in a review or customer contact must be
  {bar} or lower", severe T&S "…confirmed in this period". Spanish drafted.
- **New row: Cancellation rate** (2827:129801), last in Quality standards.
  `non_fm_cxl_rate` (under 1% shown without the leading zero, ".05%";
  two-month suppliers keep it, "0.63%", as round 4 does)
  against a **1.0% maximum** the node draws — no field or
  flag in `sxp_activity_criteria` carries it, so `CANCEL_RATE_BAR` in
  `criteria-model.js` is hardcoded and will rot like the other deck numbers.
  It **counts toward the badge** (section status, chip and `earnedBadge`);
  no fixture changes outcome today. "See details" opens "Cancelled bookings"
  (activity date, participants, cancelled on) from each activity's
  `cancellations`, pulled from `dim_booking_defect.has_supplier_cancellation`
  + `fact_booking_v2` (tickets, date_of_cancelation); counts reconcile with
  `non_fm_cancellations`. **The node's Booking reference column is left
  out**: the fixtures are public.
- Not built: the node's "Booking card" (4737:1598), which no row uses yet.

## Suppliers: Split Local Tours and GetYourGuide France

`data/` holds two suppliers. The other four round-2 suppliers were removed
from `v3/data/` and from `suppliers.json`; they remain in `../v2/data/`.

- **Split Local Tours (499177)**, pulled 4 Dec 2026, period Jul 1 – Dec 3.
- **Split Local (Scenarios)** second scenario, 15 Dec 2026 (Melanie): a
  fifth activity, the real Plitvice tour (1189628) with **synthetic**
  numbers — custom 48-hour cancellation policy (fails the 24-hour row) and
  Complaints at 7 of 340 bookings, 2.06% against the 1% bar. Everything else
  clears, so it shows the operational banner naming both. Its complaint tags
  and reviews are copied from Havar (893244) so the panel has content.
  Marked in its `_note`.
- **Split Local (Scenarios)**, `#split-ts-severe`, added 14 Dec 2026:
  a scenario, not a third supplier. Four of Split's real activities
  (862564, 893244, 894164, 899804), with **synthetic** numbers on the Game
  of Thrones tour (899804): 412 bookings, 118 reviews at 4.86, low rates —
  and one confirmed severe (sev 1–2) case on the activity itself, confirmed
  1 Oct 2026, banned to 1 Apr 2027 (six months, keep that invariant). Rule A
  at activity level, so only that tour fails ("Operational standards not
  met"). Marked in its `_note`. The menu label is "Split Local (Scenarios)"; the chip
  still reads "Split Local Tours". Its page shows the banner from 2848:133914: red, headline only, "Due
  to trust and safety issues, your activity is not eligible for the program
  until April 1, 2027" (`banner.tsSevere.*`, any activity failing rule A;
  wins over every other banner bar the supplier exclusion). The T&S row
  reads "…confirmed in the last 6 months" again, per that node.
- **GetYourGuide Tours & Tickets GmbH (12725)**, `#gyg-dubai`, added
  15 Dec 2026, period **Jul 1 – Dec 14**: 13 Dubai activities, only 3 in
  scope — the other 10 are tickets and sit under "Not in the program".
  Of the three: the Burj Khalifa VIP Experience (215139) earns the badge;
  the Lake Ride (60095) misses on rating (4.66 against Dubai's 4.7 bar);
  the Dubai Opera walking tour (458481) has 2 reviews and also fails the
  24-hour cancellation policy, so it shows "Review count not met". Built
  with the same method, cancellations included.
- **Cosmic Attraction Tickets, Guided Tours & Experiences (313326)**,
  `#cosmic`, added 15 Dec 2026, period **Jul 1 – Dec 14**: 55 activities,
  mostly Istanbul tickets plus Lisbon, Paris, Stockholm and Budapest. 21 in
  scope, 6 clear the review gate, 1 earns the badge (Stockholm Royal Palace
  Guided Tour, 1351865). The biggest fixture by far (~790 KB); several
  activities fail rule C (activity-level T&S tag rate) and Belem Tower
  (1375011) fails the cancellation policy. T&S tag detail added 22 Dec 2026
  (`ts_tag_records` / `ts_breakdown`, same query as Interviajes NY, travel
  dates Jul 1 – Dec 14), reconciling exactly with `ts_tag_bookings` on every
  tour, so the three tag-rate failures — Topkapi (1150064), Galata Tower
  (1415026) and the shooting range (1484806) — show the flagged T&S tags as
  cards under See details.
- **Crown Tours (30741)**, `#crown-tours`, period **Jul 1 – Dec 17**. Three
  Venice activities fail the T&S tag rate: St Mark's Basilica & Campanile
  (776596, 7 bookings), Doge's Palace (776737, 2) and the St Mark's Basilica
  tour (617827, 3). T&S tag detail added 22 Dec 2026 to those three only
  (`ts_tag_records` / `ts_breakdown`, same query as Cosmic), reconciling
  exactly with `ts_tag_bookings`, so they show the tag cards with counts.
- **Circle Line Sightseeing (219)**, `#circle-line`, added 18 Dec 2026 for
  the AM interviews, period **Jul 1 – Dec 17**: 11 New York boat activities,
  all in scope, 1 badge — 90-min Landmarks & Statue of Liberty (681). The
  near-misses are single-metric: The Beast speedboat (683) misses complaints
  (2.0% vs 1.5%); Holiday Harbor Lights (108082, 4.61) and Best of NYC (679,
  4.64) miss rating against New York's 4.7 bar while clearing the 4.6 global
  minimum; the 60-min Statue cruise (684) now clears the review gate and
  misses rating (4.59). Fall Foliage (1079752) and the July 4th party cruise
  (616941) fail T&S tag rate, so they show T&S tag cards; 616941 also fails
  the cancellation policy and has one case. The New Year's Eve cruise
  (1084069) has no bookings in the period. Built with `add_case_rate.py` and
  `add_ts_tags.py` on top of the build script, like Interviajes NY.
- **Tromsø Arctic Reindeer (79422)**, `#tromso-reindeer`, added 23 Dec
  2026, on the **two-month layout** (`layout: "months"`, like
  `#circle-line-months`): This month is December over Jun 1 – Nov 30, Next
  month is January over **Jul 1 – Dec 22**. 9 activities, all in scope, 2 badges —
  Reindeer Camp and Sami Cultural Tour (437544) and Reindeer Feeding & Sami
  Culture Express (1482001). The biggest, Reindeer Sledding & Feeding
  (180764, 2,768 bookings), misses complaints (2.2% vs 2.0%); Sled, Dinner
  and Northern Lights (180836) misses complaints (2.54%) and rating (4.596
  vs 4.6). Sledding, Feeding & Sámi Culture (180818) and Camp Dinner
  (180830) are under the review gate; 180830 also fails the T&S tag rate (2
  bookings). Three more are under the gate. No T&S cases. Built with the
  build script + `add_case_rate.py` + `add_ts_tags.py`; the scripts were
  recovered from the 18 Dec session log, since scratchpads don't persist.
  December: the same two earn it; 180764 misses complaints (2.46%), 180836
  misses rating (4.581), 180830 fails the T&S tag rate.
- **Circle Line, two months**, `#circle-line-months`, added 18 Dec 2026 —
  the **two-month overview** experiment, Figma 3060:110882. Its file
  (`supplier-219-circle-line-months.json`) is the `#circle-line` data with
  `layout: "months"` and a `this_month` block. That layout swaps the month
  toggle for a table with **This month** and **Next month** columns side by
  side, under two labelled selects, "Filter by product" and "Badge status"
  (revised to 3125:44354 on 21 Dec):
  - **This month** = the **December** award, recomputed by the same method
    over **Jun 1 – Nov 30** (`this_month.activities`, full rows, with
    `award_date` 2026-12-01).
  - **Next month** = the **January** award previewed on Jul 1 – Dec 17, and
    it drives every activity page. "View details" opens **This month**
    (Melanie, 22 Dec 2026); Next month is one click away on the activity page.
    The activity header follows 3220:169176: "Gold Standard program status"
    at Title 2 (24px) and, under the toggle, "**332 bookings** from June 1,
    2026 – Nov 30, 2026" for the month on screen. The cards keep their own
    "Based on…" line, as 3125:64873 still draws it.
  - **Revised Dec 21, 2026** (Melanie; Figma 3125:59975 table, 3125:63693
    drawer, 3230:169816 tooltips, 3125:64439 components). **The rating moved
    into Review standards.** Everything below applies to this scenario only;
    every other supplier keeps Volume standards and the rating under Quality.
  - **Four tags, all tags in both columns** (`MonthTag`): Gold Standard (navy,
    orange G badge `assets/icons/g-badge.svg` from 3230:169816), "Operations
    not passing" (red: T&S, the cancellation policy, or a supplier exclusion),
    "Reviews not passing" (grey: too few reviews **or** the rating), "Quality
    not passing" (amber: complaints, pickup, cancellation rate). The Version
    A / B toggle and its sessionStorage key are gone; this replaces both.
  - **Cascade, most severe first:** operations → reviews → quality → Gold
    Standard (`monthChipFor`, using `sectionStatusRS`). **Sort** is badge
    outward: Gold Standard, quality, operations, reviews.
  - **Tooltips (3230:169816):** no heading on a miss. One miss is the bold label
    over its value — "Review count:" / "39 received (50 minimum)", "Average
    rating:" / "4.52 (4.60 minimum)" (3306:176008), "Complaints:" / "2.4% (2%
    maximum)". The tooltip
    covers **only the standard its tag names** (Melanie, 22 Dec 2026) — an
    "Operations not passing" tooltip no longer lists the review count too.
    Several misses within that standard (T&S and the policy; complaints and
    pickup) are a bulleted list, T&S collapsed to one line.
    Gold Standard: "Earned the badge for December" / "On track for the badge
    in January", then "Meets all 3 standards." T&S: a supplier-level severe case reads "Trust and safety: Confirmed
    cases across your activities"; any activity-level T&S failure reads just
    **"Trust and safety issue"**, without naming the rule (3230:169816,
    Melanie, 22 Dec 2026). Below the review gate quality stays withheld,
    and the old "Quality is checked once…" note is dropped.
  - **Column headers** "This month (i)" / "Next month (i)": the date range
    moved from under the header into the info tooltip ("Based on Jun 1 –
    Nov 30"). The node doesn't say what the (i) holds; that is a guess.
  - **Filters**, "Filter by product" then "Filter by badge status" (placeholder
    "Select status"), listing only statuses the supplier has in either month;
    a row stays when **either** month matches.
  - **Program criteria banner and drawer** for this scenario: "Assessed every
    month…", Review standards "Minimum number and average rating", Quality
    "Low complaints and cancellations by you"; the drawer lists Review count
    and Rating under Review standards, bars as "4.60 minimum" / "2.0%
    maximum", the 3125:63693 intro, and an inert **See FAQs** button.
  - **"Not included"** replaces "Not in the program" here: the reason once
    under the heading, a Product column only. Circle Line has no out-of-scope
    activities, so it never shows on this fixture.
  - **Activity pages** (`build(a, ex, { reviewStandards: true })`): the first
    card is "Review standards – n of 2 passing" with Review count and **Review
    rating**; Quality is complaints, pickup and cancellation rate. Below the
    gate the rating shows an em dash with a greyed label and no icon
    (3125:64881); quality collapses to its one line as before. The node's
    failing variants all read "1 of 2 passing"; the page counts, so a
    below-gate card reads "0 of 2".
  - **Real data, so only one row changes month to month:** the 60-min
    Statue cruise (684) goes from 48 reviews in December to 53 in January
    and fails rating. The 4th of July cruise reads T&S in both months.
  - **Activity pages:** for this scenario only, the This month tab shows the
    December assessment, built from the `this_month` row, in place of the
    pre-launch promo. `build()` takes `{ awardDate }` for it. Every other
    supplier keeps the promo.
  - **A failing Operational standards card always leads** the activity page
    (Melanie, 22 Dec 2026), for every supplier — then the other failing
    cards in declared order, then the passing ones. The one-column overview's
    `chipFor` cascade now checks operations before reviews to match, so an
    activity failing both reads "Operational standards not met" there too.
- **Interviajes NY (137112)**, `#interviajes-ny`, added 18 Dec 2026 for the
  AM interviews, period **Jul 1 – Dec 17**: 12 New York guided tours, all in
  scope, standard cancellation policy, no badges. The four that clear the
  review gate each fail on their own record: Washington DC (281597) misses
  rating and complaints and fails T&S rules B and C; Harlem/Bronx/Queens
  contrasts (281607) misses rating and complaints and fails rule C only;
  Niagara Falls (280732) clears rating and complaints and fails only B and C
  (its 2.56% pickup is ignored, `has_pickup` false); Dyker Heights (304118)
  misses rating and fails rule C. The other 8 are under 50 reviews. The
  clearest case of rule B being activity-level: the supplier's own figures
  would fail B on every tour, but only 281597 and 280732 do in the table.

  **Case-rate failure mock** (Melanie, 18 Dec 2026, 2764:107822): rule B is
  recomputed in the fixture (`ts_case_rate`, `_note_ts_case_rate`) for cases
  created Jul 1 – Dec 17, from `testing.supply_analytics.sxp_ts_case`. Weight
  per ticket: Valid 1, Uncertain but plausible 0.5, doubled for severity 1–2;
  fails when the rate is over 0.03% of the period's bookings and weighted
  cases ≥ 2. That rule reproduces this supplier's `activity_weighted_cases`
  exactly (4.0 / 2.0 / 0.5 on Jun 1 – Nov 30) but only ~58% of non-zero rows
  warehouse-wide — a best fit, not the confirmed formula. On Jul 1 – Dec 17
  **Washington DC still fails** (3.0 weighted, 0.10%, 3 affected bookings
  Aug/Sep/Oct) and is the page that shows the mock; **Niagara Falls now
  passes B** (its Jun 29 valid case drops out, 1.0 weighted) and fails on
  rule C alone. The T&S row then gets the metric tile (rate vs "0.03%
  maximum") and "See details" opens the case table (below). Only fixtures with a `ts_case_rate` block get it;
  when B and C both fail, B's drawn state wins.

  **Case table, final** (Melanie, 18 Dec 2026, 3060:112311): "See details"
  opens a table of the cases behind the rate — Case number, Activity date —
  one row per case (`ts_case_rate.cases`; a case can span several tickets).
  It replaces the Affected-bookings chart and the bookings table with
  invented references, and the floating Chart / Table toggle is gone. Real
  case numbers are in the fixture; booking ids are not. The table shows on
  **every failing T&S row with cases**, not only case-rate failures:
  Washington DC (3), Niagara Falls (2) and Harlem/Bronx/Queens (1). Dyker
  Heights fails T&S on tag rate with no cases, so it has no table.

  **Tag-rate failure shows the flagged T&S tags** (Melanie, 18 Dec 2026,
  2875:150879): the sentence becomes "…a pattern of trust and safety issues
  being flagged in reviews and customer care contacts" (`row.ts.failTagFlags`,
  English only) and See details opens the tags as the same cards the
  complaints use — no heading and no "Most common" chip (`noChip` on
  `DisruptionList`). Each card shows its booking count ("6 bookings"), like
  the complaint cards (Melanie, 22 Dec 2026 — the node draws none).
  Real data: `ts_tag_records` / `ts_breakdown` from `dim_booking_defect`
  (the 13 T&S tags), reconciling exactly with `ts_tag_bookings` on every
  tour. Supplier names, descriptions and advice for the 13 tags were added to
  `defect-catalogue.json` from the SupEx Defects sheet (no FAQ links exist
  for them). Dyker Heights: "Transportation was unclean or poor-quality" and
  "Environment/setting was hazardous or unsafe". Niagara Falls and Harlem
  also fail on tag rate, so they get the cards too, with their case table
  below. Washington DC fails the case rate, which takes precedence: it keeps
  the investigations sentence and the case table only.

### Two-month layout: round 4's onboarding, banner and locked quality card

Ported from `v4/` on 23 Dec 2026 (Melanie, for Tromsø). They apply to
**every two-month supplier** (`layout: "months"`, so `#circle-line-months`
too); every other v3 supplier keeps round 3's versions. See `../v4/CLAUDE.md`
for the design detail.

- **Onboarding takeover**, 3281:174169: grey page, hero card with the
  brand-gradient CTA and the rosette over two photos, three fact cards, no
  Skip. `Onboarding` picks it when `sup.layout === "months"` (`.sx-ob--r4`);
  copy in `ob4.*` plus the shared `ob.how2.d`, `ob.how3.*`, `ob.cta`.
  Assets in `assets/img/onboarding/` and `assets/icons/ob-*.svg`.
- **Earned-badge banner**, 3306:177435 / 3306:177454: navy with the tilted
  rosette, "has the badge" on This month and "on track" on Next month
  (`banner.has.*` / `banner.next.*`, dates from `badge.awardIso`). Shown even
  though `SHOW_BANNERS` is false. `BadgeBanner` takes `gold` and `current`.
- **Celebration**: as round 4, the rosette stamps in and the cards no longer
  lift and glow (`.sx-celebrate--gold`). It plays on This month as well as
  Next month (Melanie, 23 Dec), once each per visit: This month's
  sessionStorage key ends `-this`. The Replay button shows on both.
- **Below the review gate**, 3125:60561 / 3125:64977: the quality card lists
  each row as a placeholder (grey minus, its bar, tertiary label) under the
  unlock line, and the locked rating shows the minus too; neither card shows
  "n of total passing". Rows carry `lockTone`.
- **Cancellation rate keeps its leading zero** ("0.63%", not ".63%"), as
  v4's cd4820c (23 Dec): `cxlRateText(n, RS)`.
- Not ported: v4's story mode, the 0.75% cancellation bar, the
  supplier-wide severe banner, and the review drawer changes.

### The period: July 1 to the latest data

**Rule (Melanie, 4 Dec 2026):** on Next month, the period checked runs from
**July 1 to the latest data date**. It grows toward Dec 31 and is never longer
than the award period. Today that is **July 1 – Dec 3, 2026** (156 days).

`sxp_activity_criteria` does **not** follow this rule. It looks back 180 days
from yesterday (Jun 7 – Dec 3 at the 12:51 refresh), and each row's
`window_start`/`window_end` are that activity's first and last travel date
inside the lookback. So Split's fixture is **recomputed, not exported**:

| Number | Source, travel date Jul 1 – Dec 3 |
|---|---|
| Bookings (`defect_denominator`) | `dwh.fact_booking_v2`, `status_id IN (1,2)` |
| Complaints, pickup issues, T&S tag bookings | `on_trip.dim_booking_defect` on those bookings, by tag name; complaints also count `has_supplier_cancellation` |
| Reviews, rating | `dwh.fact_review`, `status = 'active'`, joined on `booking_id` |

**Verified before use:** run over the table's *own* windows, this method
reproduces its bookings, complaint and pickup counts, review counts and
ratings exactly for all five Split activities. One gap: the table's
`non_fm_cancellations` (1 on 893244) isn't reproduced by
`has_supplier_cancellation` (0), though the complaint total still matched.

Pass/fail is then recomputed in the fixture with the table's own rules, which
hold on every row: reviews >= 50; rating >= `rating_bar` (global 4.6);
complaints and pickup <= `defect_rate_bar` (global 2.0%); T&S tag rate fails
at > 0.5% on >= 2 bookings; badge = every criterion. Bars, in-scope, the
cancellation policy and T&S rules A and B are taken as-is from the table
(12:51 refresh) — they don't depend on the period. `platform_dbr` and
`supplier_bookings_ts_months` were not recomputed and are null.

Because the totals and the tag lists now come from the same bookings, **every
complaint list adds up exactly** to the number behind its rate — the round-2
reconciliation gap doesn't occur here.

The period lives in the data (`period_start`/`period_end` on each row,
`period` on the file); `periodOf()` in `criteria-model.js` reads it and falls
back to the fixed Jul 1 – Dec 31. `window_start`/`window_end` are set to the
same dates, so the chart's months run Jul–Dec (December holds 3 days).

**The period is not 180 days.** Jul 1 – Dec 31 is 184 days. "Never more than
180" and "ends Dec 31" can't both hold; the page follows the dates.

**To refresh:** re-run the queries for Jul 1 to the new latest date, and
re-read bars and flags from the table. `scratchpad` scripts aren't kept;
the method above is the spec.

### Outcome, July 1 – Dec 3

| Tour | Result |
|---|---|
| 862564 Diocletian's Palace | **Earns** — 962 bookings, rating 4.79 (bar 4.7), complaints 0.31%, pickup 0.52% |
| 893244 Split and Trogir (shown as "Havar Small-Group Tour with Cruise Ship Drop-Off" since 15 Dec, `_note_title`) | Misses complaints (7/301 = 2.3%) and pickup (6/301 = 2.0%), bar 1.0%. **Passes T&S**: only 1 T&S booking since Jul 1 (the June 13 one falls outside) |
| 894164 Trogir | Under 50 reviews (1) |
| 899804, 1189628 | Under 50 reviews (1, 2) |

## Open problems this data creates

**No Split activity fails the T&S tag rate any more** (since the switch to
July 1). The tag-rate banner, red Operational card and red chip below are
still built and correct, just unreachable with this data; they were checked
against the earlier pull, when 893244 failed it.

**893244 fails `crit_ts_tag_rate`, and the T&S row says the wrong thing.**
Two separate issues:

1. **The rule looks activity-level now.** `../CLAUDE.md` says rule C is
   supplier-only (`supplier_ts_tag_rate > 0.005 AND supplier_ts_tag_bookings >= 2`).
   Split's supplier rate is 0.14% on 2 bookings — that formula would *pass*.
   The activity's own `ts_tag_rate` is 0.65% on 2 bookings, which fails, and
   only 893244 is flagged. **Verified 4 Dec 2026 across the whole table:**
   `crit_ts_tag_rate = NOT (ts_tag_rate > 0.005 AND ts_tag_bookings >= 2)`
   holds on 201,310 / 201,310 rows; the supplier formula on only 170,017. Rule
   C is now per activity. **Rule B is activity-level too** (verified 18 Dec
   2026): `crit_ts_case_rate = NOT (activity_weighted_case_rate > 0.0003 AND
   activity_weighted_cases >= 2)` holds on 223,217 / 223,217 rows; the
   supplier formula on only 211,062. So the build script's practice of taking
   B straight from the table is right — tours of one supplier can differ on
   it. Rule A was not re-checked.
2. **Rule C's failure state is built, from 2162:10512** (4 Dec 2026). Until
   then the page fell back to the severe-case sentence and told this supplier
   it had *"a severe trust and safety case confirmed"* — false.

   - **Banner:** the red `critical` variant Party Deck's exclusion already
     used (no icon, Title 3 + Body), copy verbatim from the node:
     "This activity does not meet the operational standards to be eligible
     for the program" / "…because it has a pattern of trust and safety
     investigations from the last 6 months." It replaces the amber
     "see those sections below to find out how to improve" banner, and wins
     over the below-review-gate banner — a tag-rate failure makes the
     activity ineligible outright. Its other failures (here complaints and
     pickup) still show in their own sections.
   - **Row:** the T&S row's fail line (`row.ts.failTagRate`) is the same
     sentence as the banner body. The node draws only the banner, but Melanie
     confirmed this as the row copy on 4 Dec 2026 — the repeat is intended.
   - **Precedence:** `tsTagRateOnly()` in `criteria-model.js`. A severe case
     (rule A) keeps its own sentence; a supplier exclusion beats both.
   - **Spanish** for both strings is a draft, like the rest of `i18n.js`.

   **Open:** the node's layer name is "Banner - severe T&S case in this
   activity", and "a pattern of trust and safety *investigations*" reads
   closer to rule B (investigated case rate) than rule C (complaint tags).
   Used for rule C because Melanie pointed it there; worth confirming the
   wording with design. Rule B and supplier-level severe still have no state.

## The Operations not met chip is red

Per 2120:32157 (Melanie, 4 Dec 2026): `operations` maps to the Tag's `danger`
severity, `{GYG.surface.criticalWeak}` #ffe8ed on `{GYG.label.critical}`
#c72a3d, in `SEVERITY` in `js/components.js`. Reviews and Quality stay amber
`warn`. Nothing hand-coded: `danger` is the ported preset's own pairing.

The chip labels follow that node too: "Operational standards not met" /
"Quality standards not met" (`chip.*` in `js/i18n.js`; Spanish drafted to
match). "Reviews not met" is unchanged — the node draws no review chip.

**The activity page's Operational standards card is red when it fails**
(Melanie, 4 Dec 2026): its top bar is critical-weak #ffe8ed (`--sx-red-bar`,
`.sx-card.is-critical` in `css/round2.css`, set by `SectionCard.critical()`
in `components.js`). The other sections still fail in amber. So round 3 now
fails in two colours: red for operations (ineligible outright), amber for
everything you can improve. Rows' ✕ icons are unchanged.

## Complaint lists show booking counts

Melanie, 4 Dec 2026: each complaint and pickup issue under "See details" shows
the number of bookings it was flagged on ("3 bookings", "1 booking"),
replacing round 2's "38% of complaints". `bookingsText()` in
`DisruptionList`, keys `dc.bookings.one` / `dc.bookings.many` (Spanish
drafted). The `dc.share*` keys and the `shareKey` prop are gone.

This **reverses** the rule in `../CLAUDE.md` and `../v2/CLAUDE.md` that tag
counts are never shown — for round 3 only. The usual risk is that the
counts don't sum to the booking count behind the rate above them. Since the
July 1 recompute they do for Split (same bookings feed both), but a booking
carrying two tags would still be counted under each. The tile rates and their
bars stay percentages.

## Affected bookings chart, per complaint

**Hidden on every activity** (Melanie, 4 Dec 2026). Still built;
`SHOW_BOOKING_CHART` at the top of `DisruptionList` in `components.js`
brings it back. The data (`monthly`) is still computed. What follows
describes it when shown.

From 2692:75766 (Melanie, 4 Dec 2026). Each open complaint/pickup card ends,
after Resources, with "Affected bookings", the tag's booking count, and a
monthly bar chart with a hover tooltip ("Sep 2026 / 2 bookings").

- **Data is real.** `monthly()` in `criteria-model.js` counts distinct
  `booking_id` per month by **travel date**, from `dbr_tags` (quality) and
  `pickup_problem_rate.applicable_records` filtered to the tag (pickup).
  Months sum to the tag's count. The complaint table was current to
  3 Dec 2026 at the pull, so an empty late month is real, not a data gap.
- **Months follow `window_start`–`window_end`**, which the July 1 recompute
  sets to the period itself, so the chart runs Jul–Dec and agrees with the
  "Period checked" label. December holds only the days up to the latest
  data.
- **Diverges from the node:** a linear y-axis with small steps (0/1/2 for
  Split), not the node's uneven 0/5/10/20/30/40, which would distort bar
  heights. The node's header badge ("60 bookings", a black pill) was not
  adopted — the header keeps the plain "3 bookings" text.
- `BookingChart` in `components.js`, `.sx-bc*` in `round2.css`. Hand-built
  from divs: PrimeVue's Chart needs Chart.js, which isn't vendored. A
  visually hidden table carries the same numbers for screen readers.
- Split's counts are tiny (mostly 0–1 per month), so the charts are sparse.
  Hover only; the bars aren't keyboard-focusable yet.

## Related reviews, per complaint

From 2700:76750 (Melanie, 4 Dec 2026). An open complaint/pickup card ends
with a blue strip (`interactive/primary` #0071eb — Melanie, 4 Dec 2026; the node draws `interactive/secondary` navy): "Take a look at what travelers
have said to help you improve" and an outlined "See related reviews →"
button. It shows **only when a review exists** on one of that tag's bookings.

- **Data is real.** Each Split activity carries `reviews`: `dwh.fact_review`
  joined on `booking_id` to the tagged bookings, Jul 1 – Dec 3. Only
  `status = 'active'` reviews with a comment — the two rejected 1-star
  reviews were never public and these files are served publicly; the two
  rating-only ones have nothing to read. 7 reviews over 862564 and 893244.
  **Only a review that raised the tag is shown** (Melanie, 8 Dec 2026):
  `related()` in `criteria-model.js` needs a record for that booking and
  tag with `defect_source: "review"`. Matching on the booking alone put two
  glowing 5-star reviews under "Unclear pickup" whose tag came from email
  relay. With the filter, only 2 of the 7 show: 433324398 (862564) and
  416077117 (893244, under both Not As Advertised and Pickup late).
- **The button opens the reviews dialog, 2700:77893.** Title is the
  complaint's name; copy is the node's, verbatim (`dc.reviews.*`). Each
  review is a bordered card: stars (PrimeVue `Rating`, readonly, on the
  portal's rating preset; unset stars drawn filled grey through the
  `officon` slot to match the node), the number, a "G" avatar with
  "GetYourGuide traveler", date, comment, Reply / Translate, the activity
  with Show details, and "Does this review match the above category?" with
  thumbs.
  - **A pinned care note comes first** only when the tag has a booking
    flagged by a customer care ticket (`care_api` / `care_chat`) that isn't
    already shown as a review — `careHidden()` in `criteria-model.js`. Not
    for relay emails or rating-only reviews: the note would misdescribe
    them. Those bookings count but stay unexplained. It carries no stars
    (Melanie, 14 Dec; the node draws five grey ones), just the grey "G"
    and "Anonymous GetYourGuide traveler".
  - **Diverges from the node:** no country after "GetYourGuide traveler" (the
    node has "- Germany"; we didn't pull it). Reply, Translate and Show
    details are inert. The thumbs toggle locally and aren't stored — they
    would be the place to catch the tag mismatches below.
  - Icons downloaded from the node into `assets/icons/` (baked-in colours).
- **Reviews often contradict their tag** when the tag came from somewhere
  else — pickup and accessibility tags raised in relay emails or care
  tickets on bookings whose review is 5 stars. That is why the source filter
  above exists.
- The strip sits below the Affected bookings chart; 2700:76750 has no chart,
  2692:75766 has no strip, so the order is ours.

## Booking base in every card header

Melanie, 4 Dec 2026, revised 8 Dec; no design node. Every card's header
reads "Based on **301 bookings** from July 1, 2026 – Dec 3, 2026" in place of
"Period checked" — the bracketed part of `sec.bookings.*` is set bold. The
number is `defect_denominator`, the quality rates' own denominator (falls
back to `total_bookings`), one figure for all three cards and shown below
the review gate too; `bookings` is stamped on each section in
`criteria-model.js`. The range ends at the data end (Dec 3), same as
"Period checked", which remains only as a fallback. Spanish drafted.

**Party Deck's "Areas for improvement" is gone with Party Deck.** The block
was hand-written for that fixture only; Split has no review summary.

## No recommended action on "Activity not as described"

Hidden (Melanie, 4 Dec 2026): `recActionKey` is `null` for
`Activity Not As Advertised` in `data/defect-catalogue.json`, with a
`_note_recAction` saying what the sheet maps it to. Other tags keep their
cards. Restore the key to bring it back.
