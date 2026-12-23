// ============================================================
// SXP ROUND 2 — criteria model
//
// Turns the round-2 supplier export into the structures the two pages render.
//
//   SXP.buildSupplier(file) -> { supplier, eligible: [...], ineligible: [...] }
//   SXP.buildActivity(a)    -> { badge, period, sections: [...] }
//
// The export is one file per SUPPLIER, each holding an `activities` array of
// `sxp_activity_criteria` rows. That is the shape the overview needs; the
// activity page just picks one row out of it.
//
// Round 1's `TopChoice.build()` took a single activity and knew nothing about
// siblings. Keep both entry points — the activity page must not need the
// supplier file's other rows to render.
// ============================================================
(function (global) {
  "use strict";

  // Round 3: rule C, the T&S tag rate, judged per activity since the
  // warehouse recompute (verified 2026-12-04, see v3/CLAUDE.md). "Only" means a
  // severe case (rule A) is not also present — that keeps its own sentence.
  function tsTagRateOnly(a) {
    return a.crit_ts_tag_rate === false && a.crit_ts_no_severe_case !== false;
  }

  // Rule B (investigated case rate) failure, 2764:107822 "Product -- T&S
  // Activity - Case rate" (Melanie, 18 Dec 2026). Drawn only when the fixture
  // carries a recomputed `ts_case_rate` block — today only Interviajes NY.
  // A severe case (rule A) still takes precedence; when B and C both fail,
  // B's drawn state wins because it has the metric and the case table.
  function tsCaseRateFail(a) {
    return !!a.ts_case_rate && a.crit_ts_case_rate === false && a.crit_ts_no_severe_case !== false;
  }

  // Every supplier-facing string comes from js/i18n.js. Strings are resolved
  // when build() / buildSupplier() run, so a page rebuilds the model after
  // switching language.
  const I18N = global.SXP_I18N;
  const t = (key, vars) => I18N.t(key, vars);

  // --- Thresholds not present in the export -------------------
  // TODO(data): hardcoded from the criteria deck (v3, 15 Oct). `rating_bar`
  // and `defect_rate_bar` DO come from the row and already account for city
  // bars; these two do not vary and will silently rot.
  const MIN_REVIEWS = 50;
  const CANCELLATION_HOURS = 24;

  // TODO(data): there is no pickup bar field. The deck applies the same number
  // to quality and pickup, stricter in crowded cities, so follow the quality
  // bar rather than hardcode 2.0% — which would be wrong in every stricter
  // city. Across these 19 activities the quality bar is 0.5%, 0.75%, 1% or 2%.
  const pickupBar = (a) => a.defect_rate_bar;

  // --- The programme-level dates ------------------------------
  // TODO(data): the export carries each activity's OWN measurement window
  // (window_start / window_end, e.g. 2026-05-15 → 2026-11-10) but no award
  // date and no programme period. Every design draws the same period and the
  // same award date for all activities, so they are fixed here and each row
  // keeps its real window untouched. Same approach as round 1.
  const PERIOD_START = "2026-07-01";
  const PERIOD_END = "2026-12-31"; // inclusive, as the designs label it
  const AWARD_DATE = "2027-01-01";

  // --- Formatting ---------------------------------------------
  // Metric VALUES: one decimal ("2.2%"), two below 1% ("0.59%"), bare "0%".
  // Localised: "2.2%" in English, "2,2 %" in Spanish.
  const pct = (n) => {
    if (!n) return "0" + I18N.pctSuffix();
    const v = n * 100;
    const d = v < 1 ? 2 : 1;
    return I18N.num(v, d, d) + I18N.pctSuffix();
  };
  // A bar drops trailing zeros — "2%" not "2.0%", "0.5%" not "0.50%".
  const barPct = (n) => I18N.num((n || 0) * 100, 0, 2) + I18N.pctSuffix();
  const barNum = (n) => I18N.num(n, 0, 2);
  // Ratings keep two decimals but drop a trailing zero: "4.82", "4.9".
  // Truncated, never rounded: split-local-tours 862564 has 4.7957 against a
  // 4.8 bar, which rounding printed as a failing "4.8". Rounding down means a
  // rating below its bar can never display as reaching it, and a passing one
  // can't drop below, since bars are whole tenths. The 1e-9 absorbs float
  // error (4.8 * 100 is 479.99999999999994 in JS).
  const ratingText = (n) =>
    n == null ? "—" : I18N.num(Math.floor(n * 100 + 1e-9) / 100, 1, 2);
  const status = (ok) => (ok ? "met" : "not-met");

  // Components -- Dec 14 (2827:129658): every metric tile names its bar under
  // the number — "4.60 minimum", "2.0% maximum", "50 minimum".
  const minText = (n) => t("row.min", { v: I18N.num(n, 2, 2) });
  const maxText = (n) => t("row.max", { v: I18N.num((n || 0) * 100, 1, 1) + I18N.pctSuffix() });

  // Non-force-majeure supplier cancellations, a quality criterion of its own
  // from 2827:129801 (Melanie, 2026-12-14). The node draws a 1.0% maximum;
  // nothing in sxp_activity_criteria carries this bar or a flag for it.
  //
  // Round 4: sxp_activity_criteria now carries the bar (`cxl_rate_bar`, 0.75%
  // on every row) and a flag (`crit_cxl_rate`). Read the row's own bar; 1.0%
  // is only the fallback for a fixture without it.
  const CANCEL_RATE_BAR = 0.01;
  // Round 4 story mode (brief, 23 Dec 2026): never print a threshold — bars
  // change and differ by destination. They still decide pass/fail. Where a
  // tile or tooltip showed the bar it now shows the counts behind the rate
  // ("3 of 441 bookings"), or for reviews how many more are needed.
  const SHOW_BARS = true;   // Figma draws them (Melanie, 23 Dec 2026), overriding the brief
  const ofBookings = (n, total) => t("row.ofBookings", { n: I18N.num(n || 0, 0, 0), total: I18N.num(total || 0, 0, 0) });
  const moreReviews = (a) => Math.max(0, MIN_REVIEWS - (a.reviews_in_window || 0));
  const cxlBar = (a) => (a && a.cxl_rate_bar != null ? Number(a.cxl_rate_bar) : CANCEL_RATE_BAR);
  const cancelRateOk = (a) => (a.non_fm_cxl_rate || 0) <= cxlBar(a);
  // Two decimals when needed: "0.75% maximum", never "0.8%".
  const cxlMaxText = (a) => t("row.max", { v: I18N.num(cxlBar(a) * 100, 1, 2) + I18N.pctSuffix() });
  const cxlRateText = (n) => {
    const s = pct(n);
    // Round 4 (Melanie, 2026-12-22): keep the leading zero, "0.15%", like
    // the other rates. A rate that rounds to zero still reads "0%".
    return /^0([.,]0+)?\D*$/.test(s) ? pct(0) : s;
  };

  const fmtDate = (iso, opts) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString(I18N.locale(), {
      day: "numeric",
      timeZone: "UTC",
      ...opts,
    });
  const fmtShort = (iso) => fmtDate(iso, { month: "short", year: "numeric" });
  const fmtLong = (iso) => fmtDate(iso, { month: "long", year: "numeric" });
  const noYear = (iso) => fmtDate(iso, { month: "short" });
  const shortRange = (p) => noYear(p.start) + " – " + noYear(p.end);
  const fmtMonth = (iso) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString(I18N.locale(), { month: "long", timeZone: "UTC" });

  // "Period checked: July 1, 2026 – Dec 31, 2026" — note the design mixes a
  // full month on the start and an abbreviated one on the end. Reproduced.
  // A function, not a constant: it depends on the current language.
  //
  // Round 3 (Melanie, 2026-12-04): the period runs from July 1 to the latest
  // data, so it grows toward Dec 31 rather than always printing the full
  // award period. A fixture that carries its own period (`period_start` /
  // `period_end` on a row, or `period` on the supplier file) uses it;
  // anything else falls back to the fixed dates.
  const periodOf = (src) => ({
    start: (src && (src.period_start || (src.period && src.period.start))) || PERIOD_START,
    end: (src && (src.period_end || (src.period && src.period.end))) || PERIOD_END,
  });
  const periodText = (src) => {
    const p = periodOf(src);
    return t("period.checked", { range: fmtLong(p.start) + " – " + fmtShort(p.end) });
  };

  // The quality card's header (Melanie, 2026-12-08): "Based on **301**
  // bookings from July 1, 2026 – Dec 3, 2026" — the same range the other
  // cards' "Period checked" prints.
  const awardRange = (src) =>
    fmtLong(periodOf(src).start) + " – " + fmtShort(periodOf(src).end);

  // --- Criteria lines -----------------------------------------
  // No row carries a "Criteria:" line under its number any more. The review
  // count's `>50` went with 2423:106466 (label "50 reviews from this
  // period"), which also ends the old clash between `>50` and "At least 50".
  // The quality rows no longer carry a "Criteria:" line under the number —
  // 2519:10642 folds the bar into the description sentence instead, and with
  // INCLUSIVE wording ("4.6 or higher", "2% or lower"), so the old `> 4.6` /
  // `< 2.0%` boundary clash is gone for these rows.
  //
  // The node hardcodes 4.6 and 2%. These bind to the activity's own bars, as
  // every threshold here does — Porto's are 4.8 and 0.5%.
  const ratingSentence = (a) => t("row.rating.desc", { bar: barNum(a.rating_bar) });
  const rateSentence = (key, bar) => t(key, { bar: barPct(bar) });

  // --- Badge outcome ------------------------------------------
  // Recomputed rather than read from `has_badge`, with pickup ignored when the
  // activity has none. The export fails 15,671 rows on `crit_pickup_rate` that
  // have `has_pickup = false` — a bar the deck applies only "if the activity
  // has pickup" — and for 112 of them it is the ONLY failure, which would show
  // every visible criterion green under a refusal banner.
  //
  // The overview MUST use this too, or a chip built from `has_badge` would
  // contradict the page it links to. One activity here is affected (Party
  // Deck's "Wine Tasting", pickup rate 1.0 with has_pickup false); it fails
  // three other criteria, so its outcome does not actually change.
  const earnedBadge = (a, min) => {
    const rating = min ? a.crit_rating_min : a.crit_rating;
    const defect = min ? a.crit_defect_rate_min : a.crit_defect_rate;
    const pickup = min ? a.crit_pickup_rate_min : a.crit_pickup_rate;
    const pickupOk = a.has_pickup ? pickup : true;
    return Boolean(
      a.crit_in_scope && a.meets_entry && a.meets_ts && rating && defect && pickupOk &&
        cancelRateOk(a)
    );
  };

  // --- Section status, and the overview's chip ----------------
  // The three sections of the activity page are exactly the three badge-status
  // chips on the overview, which is why no separate eligibility logic exists.
  const sectionStatus = (a) => ({
    review: Boolean(a.crit_min_reviews),
    operations: Boolean(
      a.crit_ts_no_severe_case &&
        a.crit_ts_case_rate &&
        a.crit_ts_tag_rate &&
        a.crit_flexible_cancellation
    ),
    quality: Boolean(
      a.crit_rating && a.crit_defect_rate && (a.has_pickup ? a.crit_pickup_rate : true) &&
        cancelRateOk(a)
    ),
  });

  // Review standards (3125:64873, Dec 21): the rating moves out of Quality
  // and into the review card. Only the two-month scenario uses this split.
  const sectionStatusRS = (a) => {
    const s = sectionStatus(a);
    return {
      review: Boolean(a.crit_min_reviews && a.crit_rating),
      operations: s.operations,
      quality: Boolean(a.crit_defect_rate && (a.has_pickup ? a.crit_pickup_rate : true) && cancelRateOk(a)),
    };
  };

  // CASCADE (settled 2026-11-19): when more than one section fails, the chip
  // names the FIRST in declared order — Review, then Operations, then Quality.
  //
  // That is equivalent to "the section the supplier lands on": the activity
  // page sorts failing sections first and keeps declared order within the
  // failing group, so its topmost section is always this one. Keep the two in
  // sync — changing the page's sort silently breaks the chip's promise.
  //
  // It also stops the chip contradicting the collapsed quality card. Below the
  // review gate the page refuses to state customer-experience performance at
  // all, so chipping such a row "Quality not met" would link to a page that
  // declines to back it. Five of these 19 activities are in that state.
  const chip = (id) => ({ id, label: t("chip." + id) });
  const CHIPS = {
    get review() { return chip("reviews"); },
    get operations() { return chip("operations"); },
    get quality() { return chip("quality"); },
  };
  // A supplier-level exclusion (review manipulation, 2241:42264) fails
  // Operations on EVERY in-scope activity and wins the cascade — the design
  // chips all five rows "Operations not met", including ones that would
  // otherwise read "Reviews not met". Ineligible activities stay where they
  // are: they were never in the program to be excluded from.
  function chipFor(a, exclusion) {
    if (!a.crit_in_scope) return null; // listed under Ineligible instead
    if (exclusion) return CHIPS.operations;
    const s = sectionStatus(a);
    // Operations first, matching the activity page, where a failing
    // Operational card always leads (Melanie, 22 Dec 2026).
    if (!s.operations) return CHIPS.operations;
    if (!s.review) return CHIPS.review;
    if (!s.quality) return CHIPS.quality;
    return chip("excellence");
  }

  // --- Two-month overview (3060:110882) -----------------------
  // A different cascade from chipFor, chosen for this layout (Melanie,
  // 18 Dec 2026): MOST SEVERE first — Trust & safety, then the cancellation
  // policy, then reviews, then quality. Reviews still beat quality: below
  // the review gate the activity page withholds quality metrics, so
  // "Quality not passing" there would link to a page that declines to back it.
  // "reviews" renders as plain text rather than a tag, per the design; in the
  // Next month column so do quality and the policy (3125:44354).
  //
  // Revised Dec 21 (3125:59975, 3230:169816): three failure tags, all of them
  // tags in both columns — "Operations not passing" (red: T&S, the policy or
  // a supplier exclusion), "Reviews not passing" (grey: too few reviews OR
  // the rating, which moved into Review standards), "Quality not passing"
  // (amber). Replaces the Version A / B experiment.
  const monthChip = (id) => ({ id, label: t(id === "excellence" ? "chip.excellence" : "mchip." + id) });
  function monthChipFor(a, exclusion) {
    if (!a || !a.crit_in_scope) return null;
    if (exclusion) return monthChip("ops");
    const s = sectionStatusRS(a);
    if (!s.operations) return monthChip("ops");
    // Round 4 follows v3's end state (Melanie, 23 Dec 2026): too few reviews
    // and a low rating are both the grey "Reviews not passing" tag. The
    // brief's plain "Not enough reviews" text (status `few`) is retired.
    if (!s.review) return monthChip("reviews");
    if (!s.quality) return monthChip("quality");
    return monthChip("excellence");
  }

  // Hover detail for a two-month tag: EVERY standard the activity misses that
  // month with its value against the bar, not just the one the tag names.
  // Below the review gate quality stays withheld, as on the activity page.
  // HTML for a PrimeVue tooltip with escape off — every string is ours, but
  // escaped anyway.
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // 3230:169816 (Dec 21): no heading on a miss. One miss is the bold label over
  // its value ("Review count:" / "39 received (50 minimum)", 3306:176008). Only
  // the tag's own standard is listed; several misses within it (T&S and the
  // policy, or complaints and pickup) are a bulleted list. Below the review gate
  // quality stays withheld, as on the activity page.
  function monthTip(a, awardIso, preview) {
    if (!a || !a.crit_in_scope) return "";
    const month = fmtMonth(awardIso);
    let misses = [];
    // Each miss belongs to the standard whose tag it would earn.
    let group = "ops";
    const add = (label, value) => misses.push({ label, value, group });
    const ts = t("row.ts.label");
    // Supplier-level severe case (confirmed cases elsewhere, none on this
    // activity): "Trust and safety: Confirmed cases across your activities".
    // Any activity-level T&S failure reads just "Trust and safety issue"
    // (3230:169816 "T&S - Activity"; Melanie, 22 Dec 2026) — no rule named.
    const supplierSevere = !a.crit_ts_no_severe_case && (a.activity_valid_sev12_cases || 0) < 1;
    if (supplierSevere) add(ts, t("tip.tsSupplier"));
    else if (!(a.crit_ts_no_severe_case && a.crit_ts_case_rate && a.crit_ts_tag_rate)) misses.push({ label: t("tip.tsIssue"), only: true, group });
    if (!a.crit_flexible_cancellation) add(t("row.cancel.label", { h: 24 }), t("tip.policy"));
    const gate = !!a.crit_min_reviews;
    group = "reviews";
    if (!gate) add(t("row.reviews.label"), SHOW_BARS
      ? t("tip.reviews", { n: I18N.num(a.reviews_in_window || 0, 0, 0), min: MIN_REVIEWS })
      : t("tip.reviewsMore", { n: I18N.num(a.reviews_in_window || 0, 0, 0), more: moreReviews(a) }));
    if (gate && !a.crit_rating) add(t("tip.rating"), I18N.num(Math.floor((a.rating_in_window || 0) * 100 + 1e-9) / 100, 2, 2) + (SHOW_BARS ? " (" + minText(a.rating_bar) + ")" : ""));
    group = "quality";
    if (gate) {
      const n = a.defect_denominator || a.total_bookings;
      if (!a.crit_defect_rate) add(t("row.complaints.label"), pct(a.quality_defect_rate) + " (" + (SHOW_BARS ? maxText(a.defect_rate_bar) : ofBookings(a.quality_defect_bookings, n)) + ")");
      if (a.has_pickup && !a.crit_pickup_rate) add(t("row.pickup.label"), pct(a.pickup_defect_rate) + " (" + (SHOW_BARS ? maxText(a.defect_rate_bar) : ofBookings(a.pickup_defect_bookings, n)) + ")");
      if (!cancelRateOk(a)) add(t("row.cxl.label"), pct(a.non_fm_cxl_rate) + " (" + (SHOW_BARS ? cxlMaxText(a) : ofBookings(a.non_fm_cancellations, n)) + ")");
    }
    if (!misses.length) {
      return '<p class="sx-tip__h">' + esc(t(preview ? "tip.earned.next" : "tip.earned.this", { month })) + "</p>" +
        "<p>" + esc(t("tip.meetsAll")) + "</p>";
    }
    // Only the standard the tag names (Melanie, 22 Dec 2026): the tag is the
    // first failing standard in cascade order, so keep that group's misses
    // and drop the rest — an "Operations not passing" tooltip no longer
    // lists the review count too.
    misses = misses.filter((m) => m.group === misses[0].group);
    const line = (m) => m.only ? "<b>" + esc(m.label) + "</b>" : "<b>" + esc(m.label) + ":</b> " + esc(m.value);
    if (misses.length === 1) {
      const m = misses[0];
      // 3306:176008: label on its own line, value beneath.
      return m.only ? "<p>" + line(m) + "</p>"
        : '<p class="sx-tip__h">' + esc(m.label) + ":</p><p>" + esc(m.value) + "</p>";
    }
    return '<ul class="sx-tip__list">' + misses.map((m) => "<li>" + line(m) + "</li>").join("") + "</ul>";
  }

  // --- Ineligibility ------------------------------------------
  // `crit_in_scope` is exactly "not a ticket, transfer or trip enhancer",
  // verified against the whole table. Read the flag, never the categories:
  // l0 `Other` splits both ways (Cruises, Spa, Self-Guided, Wellness and Ski
  // Access are all in scope).
  //
  // The category names are warehouse taxonomy and NEVER reach the supplier —
  // the Reason stays one generic sentence even though the three groups are
  // distinguishable. Settled 2026-11-19; copy updated by Melanie 2026-11-20
  // (was "Activity type"). The overview adds an info tooltip beside it.
  // Copy lives in i18n.js: "ineligible.reason" and "ineligible.tip".

  // --- Disruption breakdown -----------------------------------
  // `quality_breakdown` / `pickup_breakdown` are {tag: distinctBookings},
  // precomputed in data/ from the export's raw record arrays. The pickup one
  // is re-filtered by TAG NAME — the export builds its records from the
  // `Pickup Problems` CATEGORY, which also contains Change Pick Up Time and
  // Change Pick Up Location, neither of which the pickup rate counts.
  //
  // Counts ARE shown in round 2 (chips reading "6 bookings"), reversing round
  // 1's strip. Settled 2026-11-19. They will not always sum to the rate above
  // them: 4 of these 19 activities do not reconcile, in both directions.
  const breakdown = (map, records, a) =>
    Object.entries(map || {})
      .map(([tag, count]) => {
        const reviews = related(tag, records, a);
        return { tag, count, monthly: monthly(tag, records, a), reviews, careHidden: careHidden(tag, records, reviews) };
      })
      .sort((x, y) => y.count - x.count || x.tag.localeCompare(y.tag));

  // Round 3 (2700:76750): the reviews written on bookings that carry this
  // tag, newest first. `a.reviews` holds only public reviews with text (see
  // the fixture's _note_reviews).
  //
  // Only a review that RAISED this tag (Melanie, 2026-12-08): the record for
  // that booking and tag must have `defect_source: "review"`. Matching on the
  // booking alone pulled in two glowing 5-star reviews under "Unclear pickup"
  // on Split and Trogir, whose tag came from an email-relay conversation.
  const SOURCE_REVIEW = "review";
  const CARE_SOURCES = ["care_api", "care_chat"];
  const sourcesFor = (tag, records, bookingId) => new Set((records || [])
    .filter((x) => x.defect_tag === tag && x.booking_id === bookingId)
    .map((x) => x.defect_source));
  function related(tag, records, a) {
    return (a.reviews || [])
      .filter((r) => (r.tags || []).includes(tag) && sourcesFor(tag, records, r.booking_id).has(SOURCE_REVIEW))
      .sort((x, y) => (y.review_date || "").localeCompare(x.review_date || ""))
      .map((r) => ({ ...r, activity: a.activity_title, date: r.review_date ? fmtDate(r.review_date, { month: "short", year: "numeric" }) : "" }));
  }

  // Distinct bookings flagged for this tag by a customer care ticket (Zendesk
  // chat or API) and not already shown as a review. The modal's "some
  // complaints come from customer care" card appears only when this is > 0 —
  // not merely when the count exceeds the reviews, since the gap can also be
  // relay emails or rating-only reviews, which the note would misdescribe.
  function careHidden(tag, records, reviews) {
    const shown = new Set(reviews.map((r) => r.booking_id));
    return new Set((records || [])
      .filter((x) => x.defect_tag === tag && CARE_SOURCES.includes(x.defect_source) && !shown.has(x.booking_id))
      .map((x) => x.booking_id)).size;
  }

  // Round 3 (2692:75766): distinct bookings per calendar month for one tag,
  // by TRAVEL date, across every month the activity's own window touches —
  // so a month with no complaints shows as a zero bar rather than vanishing.
  // This is the activity's real window (export), not the shared "Period
  // checked" the page prints. Each booking has one travel date, so the
  // months sum to the tag's count.
  function monthly(tag, records, a) {
    const byMonth = {};
    for (const r of records || []) {
      if (r.defect_tag !== tag || !r.travel_date) continue;
      const m = r.travel_date.slice(0, 7);
      (byMonth[m] = byMonth[m] || new Set()).add(r.booking_id);
    }
    if (!a.window_start || !a.window_end) return [];
    const out = [];
    let [y, mo] = a.window_start.slice(0, 7).split("-").map(Number);
    const end = a.window_end.slice(0, 7);
    for (let guard = 0; guard < 24; guard++) {
      const key = y + "-" + String(mo).padStart(2, "0");
      const iso = key + "-01";
      out.push({
        key,
        label: fmtDate(iso, { day: undefined, month: "short" }),
        full: fmtDate(iso, { day: undefined, month: "short", year: "numeric" }),
        n: byMonth[key] ? byMonth[key].size : 0,
      });
      if (key === end) break;
      mo += 1; if (mo > 12) { mo = 1; y += 1; }
    }
    return out;
  }

  // `exclusion` is the supplier file's `supplier_exclusion`, or null.
  // `opts.awardDate` overrides the award the page describes — the two-month
  // scenario's This month tab is the December award, not January's.
  function build(a, exclusion = null, opts = {}) {
    const AWARD = opts.awardDate || AWARD_DATE;
    // Review standards (3125:64873, Dec 21): the two-month scenario moves the
    // rating out of Quality into the review card, renamed Review standards.
    const RS = !!opts.reviewStandards;
    // The file's supplier-wide severe block (MOROCCO TRIP), for activities
    // the severe-case rule fails. One date for all: the latest ban.
    const supplierSevere = opts.supplierSevere && a.crit_ts_no_severe_case === false ? opts.supplierSevere : null;
    const s = sectionStatus(a);
    const belowReviewGate = !s.review;

    const qualityTags = breakdown(a.quality_breakdown, a.dbr_tags, a);
    // T&S tags behind a tag-rate failure, 2875:150879. The cards carry the
    // booking count like the complaint cards (Melanie, 22 Dec 2026, a change
    // from the node), but no "Most common" chip — DisruptionList's noChip.
    const tsTags = breakdown(a.ts_breakdown, a.ts_tag_records, a);
    const pickupTags = breakdown(
      a.pickup_breakdown,
      a.pickup_problem_rate && a.pickup_problem_rate.applicable_records,
      a
    );

    const baseSections = [
      {
        id: "review-count",
        title: t("sec.volume"),   // "Volume standards", 2827:130114
        rows: [
          {
            id: "min-reviews",
            bannerReason: t("row.reviews.reason"),
            // 2423:106466 / 2423:106417: "50 reviews from this period". The
            // count shows only when failing; passing is the glyph alone.
            // 2827:130098: "Review count"; failing shows the count with
            // "50 minimum" beneath and "Collect more reviews" on the right.
            label: t("row.reviews.label", { n: MIN_REVIEWS }),
            description: t("row.reviews.desc"),
            status: status(a.crit_min_reviews),
            // Passing shows the count too ("130 / 50 minimum", Melanie,
            // 2026-12-15, 2827:130098); the CTA is for the failing state only.
            metric: { value: I18N.num(a.reviews_in_window || 0, 0, 0),
              sub: SHOW_BARS ? t("row.min", { v: MIN_REVIEWS }) : moreReviews(a) ? t("row.reviews.more", { n: moreReviews(a) }) : null },
            ...(belowReviewGate ? { cta: { label: t("row.reviews.cta") } } : {}),
          },
        ],
      },
      {
        id: "operational",
        title: t("sec.operational"),
        rows: [
          {
            // Copy follows 720:66225, which 2423:106930 now draws — settling
            // round 1's four-string disagreement in its favour.
            id: "cancellation",
            bannerReason: t("row.cancel.reason"),
            label: t("row.cancel.label", { h: CANCELLATION_HOURS }),
            description: t("row.cancel.desc"),
            status: status(a.crit_flexible_cancellation),
            failDescription: t("row.cancel.fail"),
            cta: { label: t("row.cancel.cta") },
          },
          {
            id: "trust-safety",
            bannerReason: t("row.ts.reason"),
            label: t("row.ts.label"),
            description: t("row.ts.desc"),
            // Three rules collapse into one row. Two of them (case rate, tag
            // rate) are judged across ALL the supplier's activities, so this
            // row can fail because of a different activity entirely.
            status: status(
              !exclusion &&
                a.crit_ts_no_severe_case && a.crit_ts_case_rate && a.crit_ts_tag_rate
            ),
            // Review manipulation, 2553:99731. The email is underlined in the
            // node; the row renders it as a mailto link.
            ...(exclusion
              ? {
                  // {email} is left in place for the row to render as a link.
                  failDescription: t("row.ts.failManipulation"),
                  failEmail: "supplierpartner.care@getyourguide.com",
                }
              : {}),
            // Only ONE failing variant is drawn (`Severe - Activity`). The
            // other three modes — supplier-level severe, rule B case rate,
            // rule C tag rate — have no design and no data: none of these 19
            // activities fails any T&S rule. The branch below is the drawn
            // sentence; the rest fall back to it rather than inventing copy.
            //
            // TODO(design+data): three T&S failure states undrawn.
            // TODO(data): no field carries the ban expiry. Round 1 hand-wrote
            // `ts_cases`; the round-2 component needs only the date, not the
            // case table, but the six-month invariant still governs it.
            //
            // Round 3: rule C (tag rate) now has its own sentence, the body of
            // 2162:10512. A severe case (rule A) still takes precedence.
            // Case-rate failure: the metric tile (rate vs the 0.03% bar) and
            // "See details" opening the case table. The
            // bar needs two decimals, which maxText() would round to 0.0%.
            ...(!exclusion && tsCaseRateFail(a)
              ? {
                  metric: {
                    value: pct(a.ts_case_rate.rate),
                    sub: t("row.max", { v: I18N.num(a.ts_case_rate.bar * 100, 2, 2) + I18N.pctSuffix() }),
                  },
                }
              : {}),
            // 3060:112311 (Melanie, 18 Dec 2026, chosen over the chart and
            // the bookings table): one row per case — the case number and the
            // activity date of its booking. Shown on ANY failing T&S row that
            // has cases behind it, not just a case-rate failure (Melanie: "all
            // the activities … if applicable") — e.g. Niagara Falls fails on
            // tag rate but has two investigated cases. The rate tile above
            // stays case-rate-only. The row renders the table only when failing.
            // Supplier-wide severe case (3125:57765, Melanie 23 Dec 2026): the
            // confirmed severe cases behind the block — Activity, Case
            // Number, Ban effective until — replace the investigated-cases
            // table. Severity is never shown.
            ...(supplierSevere
              ? {
                  tsSevereCases: supplierSevere.cases.map((c) => ({
                    activity: c.activity, caseNumber: c.case_number, until: fmtLong(c.until),
                  })),
                }
              : !exclusion && a.ts_case_rate && (a.ts_case_rate.cases || []).length
              ? {
                  tsCases: a.ts_case_rate.cases.map((c) => ({
                    caseNumber: c.case_number,
                    travel: fmtDate(c.travel_date, { weekday: "long", month: "short", day: "numeric", year: "numeric" }),
                  })),
                }
              : {}),
            // Tag-rate failure (rule C, case rate passing): the flagged T&S
            // tags as cards, 2875:150879, with its own sentence. Only when
            // the fixture carries tag detail (`ts_breakdown`).
            ...(!exclusion && tsTagRateOnly(a) && !tsCaseRateFail(a) && tsTags.length
              ? { tsTags }
              : {}),
            ...(exclusion ? {} : { failDescription: supplierSevere
              ? t("row.ts.failSupplierSevere", { date: fmtLong(supplierSevere.until) })
              : tsCaseRateFail(a)
              ? t("row.ts.failTagRate")
              : tsTagRateOnly(a) && a.ts_breakdown
              ? t("row.ts.failTagFlags")
              : tsTagRateOnly(a)
              ? t("row.ts.failTagRate")
              : a.ts_excluded_until && a.ts_ban_scope === "supplier"
              ? t("row.ts.failSevereSupplierUntil", { date: fmtLong(a.ts_excluded_until) })
              : a.ts_excluded_until
              ? t("row.ts.failSevereUntil", { date: fmtLong(a.ts_excluded_until) })
              : t("row.ts.failSevere") }),
          },
        ],
      },
      {
        id: "quality",
        title: t("sec.quality"),
        rows: [
          {
            id: "rating",
            label: t("row.rating.label"),
            description: ratingSentence(a),
            status: status(a.crit_rating),
            metric: { value: ratingText(a.rating_in_window), sub: SHOW_BARS ? minText(a.rating_bar) : null },
            bannerReason: t("row.rating.reason"),
            // TODO(data): "Areas for improvement", the AI review summary
            // (2588:100101). Nothing in the export backs it, so it renders
            // only when a fixture hand-writes review_summary — today only
            // Party Deck's pub crawl (694395).
            reviewSummary: a.review_summary || null,
          },
          {
            // Renamed from round 1's "Disrupted booking rate", which was the
            // name of a DIFFERENT metric — DBR counts all 42 tags, this counts
            // 9 quality tags + non-FM cancellation. For Edinburgh:
            // platform_dbr 1.00% vs quality_defect_rate 0.48%.
            id: "quality-rate",
            // "Complaints", per 2519:10642 — was "Complaint rate". Its
            // description now has its own wording ("general complaint"),
            // closing the copy bug where it repeated the pickup row's.
            label: t("row.complaints.label"),
            description: rateSentence("row.complaints.desc", a.defect_rate_bar),
            status: status(a.crit_defect_rate),
            metric: { value: pct(a.quality_defect_rate), sub: SHOW_BARS ? maxText(a.defect_rate_bar) : ofBookings(a.quality_defect_bookings, a.defect_denominator || a.total_bookings) },
            bannerReason: t("row.complaints.reason"),
            // `0%` is its own component variant, and `Passing` (drawn at 1.2%,
            // under the bar) still expands. So expandability tracks "are there
            // tagged bookings", not "is the rate failing" — which is the only
            // gate the data supports.
            disruptions: qualityTags,
            disruptionsTitle: t("row.complaints.top"),
          },
          // The pickup bar applies only "if the activity has pickup" (deck,
          // Gate 4). Without pickup there is nothing to measure, so the row is
          // omitted rather than shown passing at 0% — a green tick for a
          // criterion never assessed reads as an achievement.
          ...(a.has_pickup
            ? [
                {
                  id: "pickup-rate",
                  label: t("row.pickup.label"),   // was "Pickup problem rate"; 2519:10642
                  description: rateSentence("row.pickup.desc", pickupBar(a)),
                  status: status(a.crit_pickup_rate),
                  metric: { value: pct(a.pickup_defect_rate), sub: SHOW_BARS ? maxText(pickupBar(a)) : ofBookings(a.pickup_defect_bookings, a.defect_denominator || a.total_bookings) },
                  bannerReason: t("row.pickup.reason"),
                  disruptions: pickupTags,
                  disruptionsTitle: t("row.pickup.top"),
                },
              ]
            : []),
          // 2827:129801 "criteria_cancellation". "See details" opens the
          // cancelled bookings; the node's Booking reference column is left
          // out because the fixtures are public.
          {
            id: "cancel-rate",
            label: t("row.cxl.label"),
            description: t("row.cxl.desc"),
            status: status(cancelRateOk(a)),
            // Round 3 dropped the leading zero under 1% (".05%"); round 4
            // shows it again ("0.05%", Melanie, 2026-12-22).
            // A rate that rounds to zero reads "0%", never ".00%" (Melanie,
            // 2026-12-18) — e.g. 1 cancellation on several thousand bookings.
            metric: { value: cxlRateText(a.non_fm_cxl_rate), sub: SHOW_BARS ? cxlMaxText(a) : ofBookings(a.non_fm_cancellations, a.defect_denominator || a.total_bookings) },
            bannerReason: t("row.cxl.reason"),
            cancellations: (a.cancellations || []).map((c) => ({
              ...c,
              travel: fmtDate(c.travel_date, { weekday: "long", month: "short", day: "numeric", year: "numeric" }),
              cancelled: fmtDate(c.cancelled_on, { month: "short", day: "numeric", year: "numeric" }),
            })),
          },
        ],
      },
    ];

    // Below the gate the whole quality section collapses to one line. It stays
    // visible rather than being dropped so the supplier can see the criterion
    // exists and why it is withheld.
    //
    // Copy from 2535:45722 (Gate Card - Quality, "Not enough reviews"),
    // which replaced "We can only show your performance in customer
    // experience metrics once you have 50 new reviews".
    //
    // NOTE(copy): the collapsed line keeps "50 new reviews" while the review
    // row above says "At least 50 reviews" — the same design, two phrasings,
    // in the one state where both are on screen. Drawn form reproduced.
    const byId = (id) => baseSections.find((x) => x.id === id);
    if (RS) {
      const q = byId("quality");
      const rating = q.rows.find((r) => r.id === "rating");
      q.rows = q.rows.filter((r) => r.id !== "rating");
      const rv = byId("review-count");
      rv.title = t("sec.reviewStd");
      // Below the gate the rating is withheld like the quality metrics: an
      // em dash, label greyed, no status icon (3125:64881).
      rv.rows.push(belowReviewGate
        ? { ...rating, label: t("row.rating.label2"), status: "locked", locked: true, lockTone: "secondary",
            metric: { value: "", sub: rating.metric.sub }, reviewSummary: null }
        : { ...rating, label: t("row.rating.label2") });
    }
    if (belowReviewGate) {
      // Round 4 (Melanie, 23 Dec 2026): "Not enough reviews - v2" (3125:64977,
      // drawn in 3125:60561). The unlock line, then each quality row as a
      // placeholder: a grey minus, its bar, the label in tertiary grey, no
      // value, no See details. Replaces the collapsed one-line card.
      const q = byId("quality");
      const placeholders = q.rows.map((r) => ({
        id: r.id, label: r.label, description: r.description,
        status: "locked", locked: true, lockTone: "tertiary",
        metric: { value: "", sub: r.metric && r.metric.sub },
      }));
      q.rows = [
        {
          id: "quality-blocked",
          label: t("row.blocked", { n: MIN_REVIEWS }),
          status: "not-met",
        },
        ...placeholders,
      ];
    }

    // Failing first, original order within each group — so the topmost section
    // is always the one the overview chip names. See the cascade note above.
    const rowFailed = (r) => r.status === "not-met";
    const ordered = baseSections.map((sec) => ({
      ...sec,
      rows: [...sec.rows.filter(rowFailed), ...sec.rows.filter((r) => !rowFailed(r))],
    }));
    const sectionFailed = (sec) => sec.rows.some(rowFailed);
    const failingFirst = [
      ...ordered.filter(sectionFailed),
      ...ordered.filter((sec) => !sectionFailed(sec)),
    ];
    // Excluded, Operational standards leads (2553:99707), even ahead of a
    // failing review count — the same section the overview chip names.
    // Every card's header (Melanie, 2026-12-08): "Based on 301 bookings from
    // July 1, 2026 – Dec 3, 2026", in place of "Period checked". The count is
    // the activity's bookings in the period — `defect_denominator`, the base
    // the quality rates divide by, which equals `total_bookings` on every
    // fixture that has both. One figure for every card, including below the
    // review gate.
    const bookings = a.defect_denominator != null ? a.defect_denominator : a.total_bookings;
    // A failing Operational standards card always leads (Melanie, 22 Dec
    // 2026), ahead of a failing review card — not only when excluded.
    const opsFirst = failingFirst.some((x) => x.id === "operational" && sectionFailed(x));
    const sections = (opsFirst
      ? [...failingFirst.filter((x) => x.id === "operational"), ...failingFirst.filter((x) => x.id !== "operational")]
      : failingFirst).map((sec) => ({ ...sec, bookings }));

    // Banners, 2875:155749 "Product -- T&S Supplier" (Melanie, 2026-12-15):
    // headline only, one per failing standard, stacked — red for Operational
    // standards, yellow for Quality standards. Replaces the single banner that
    // named the top section and listed reasons in a body; the cards below say
    // which row failed. Below the review gate the quality line is withheld,
    // so it adds no yellow banner, and a review-count failure has none
    // (Melanie, 2026-12-15). The supplier-level exclusion keeps its own red
    // banner with a body (2553:99723).
    //
    // A Trust and Safety failure makes the activity ineligible for the
    // program, so its red headline says "eligible for the program"; a
    // cancellation-policy failure only costs the badge, "awarded the badge".
    // The severe case's until-date now lives in the T&S row, not the banner.
    const secFailed = (id) => sections.some((sec) => sec.id === id && sectionFailed(sec));
    const tsFailed = !(a.crit_ts_no_severe_case && a.crit_ts_case_rate && a.crit_ts_tag_rate);
    const failBanners = exclusion
      ? [{ tone: "critical", headline: t("banner.excluded.headline"), body: t("banner.excluded.body") }]
      : [
          secFailed("operational") && {
            tone: "critical",
            headline: t(tsFailed ? "banner.fail.headline.ineligible" : "banner.fail.headline.operational"),
          },
          !belowReviewGate && secFailed("quality") && {
            tone: "warn",
            headline: t("banner.fail.headline.quality"),
          },
        ].filter(Boolean);

    return {
      tourId: a.tour_id,
      activityTitle: a.activity_title,
      inScope: a.crit_in_scope,
      badge: {
        earned: !exclusion && earnedBadge(a),
        // Clears the global minimum but not its own stricter city bar — it
        // would qualify in a less crowded city. Four such blocks across three
        // of these activities (Split ×2, Kyoto).
        blockedByCityBar: !exclusion && !earnedBadge(a) && earnedBadge(a, true),
        city: a.home_city,
        cityStep: a.destination_step,
        awardDate: fmtLong(AWARD),
        awardMonth: fmtMonth(AWARD),
        // ISO award date, for the earned banner's "until {last day}" /
        // "We check again on {next month} 1st" (3306:177435).
        awardIso: AWARD,
        failBanners,
      },
      period: { text: periodText(a), awardRange: awardRange(a), ...periodOf(a) },
      sections,
    };
  }

  // --- Supplier view (the overview page) ----------------------
  function buildSupplier(file) {
    const ex = file.supplier_exclusion || null;
    // Round 4 story mode: the coming award's date comes from the file, so the
    // three story logins can preview May and June. Falls back to January.
    const NEXT_AWARD = file.award_date || AWARD_DATE;
    // `this_month` holds the previous award's criteria flags, keyed by tour.
    const prev = new Map(((file.this_month && file.this_month.activities) || []).map((p) => [p.tour_id, p]));
    // Sort rank, not cascade order: the overview's settled sort (2026-12-14)
    // runs from the badge outward — Gold Standard, quality, operations (T&S
    // was part of operations), then too few reviews.
    const SORT = { excellence: 0, quality: 1, ops: 2, reviews: 3 };
    const rank = (c) => (c ? SORT[c.id] : 9);
    const rows = (file.activities || []).map((a) => ({
      tourId: a.tour_id,
      title: a.activity_title,
      inScope: a.crit_in_scope,
      chip: chipFor(a, ex),
      thisChip: monthChipFor(prev.get(a.tour_id), ex),
      nextChip: monthChipFor(a, ex),
      thisTip: file.this_month ? monthTip(prev.get(a.tour_id), file.this_month.award_date || AWARD_DATE, false) : "",
      nextTip: monthTip(a, NEXT_AWARD, true),
      get thisRank() { return rank(this.thisChip); },
      get nextRank() { return rank(this.nextChip); },
      reason: t("ineligible.reason"),
      activity: a,
    }));
    return {
      supplierId: file.supplier_id,
      supplierName: file.supplier_name,
      // "months" switches the overview to the two-column layout.
      layout: file.layout || null,
      // Under the two-month table's column headers, dates without the year: "Jun 1 – Nov 30".
      ranges: file.layout === "months" ? {
        this: file.this_month && file.this_month.period ? shortRange(file.this_month.period) : "",
        next: shortRange(periodOf(file)),
      } : null,
      period: { text: periodText(file), ...periodOf(file) },
      awardDate: fmtLong(NEXT_AWARD),
      awardMonth: fmtMonth(NEXT_AWARD),
      // 2241:42264: "Due to review manipulation, your activities are not
      // eligible for the program until February 1, 2027".
      exclusion: file.supplier_exclusion
        ? {
            headline: t("exclusion.headline", { date: fmtLong(file.supplier_exclusion.until) }),
            body: t("exclusion.body"),
          }
        : null,
      // 3125:57372: the supplier-wide severe-case banner, above Badge status.
      supplierSevere: file.supplier_severe
        ? { headline: t("banner.supplierSevere.h", { date: fmtLong(file.supplier_severe.until) }),
            body: t("banner.supplierSevere.b") }
        : null,
      // The file's own exclusion record, for re-running build() per activity
      // (the onboarding readiness screen).
      exclusionRaw: file.supplier_exclusion || null,
      eligible: rows.filter((r) => r.inScope),
      ineligible: rows.filter((r) => !r.inScope),
    };
  }

  global.SXP = {
    build,
    buildSupplier,
    chipFor,
    MIN_REVIEWS,
    SHOW_BARS,
  };
})(window);
