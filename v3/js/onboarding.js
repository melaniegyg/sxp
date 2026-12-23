// ============================================================
// ONBOARDING — Figma 2818:126085 "Onboarding v3" (Melanie, 2026-12-14)
// ============================================================
// Two screens in front of the overview, shown when a supplier lands on it:
//
//   intro  2818:126086  Takeover. Keeps the portal's side menu (Melanie,
//                       2026-12-14; the node draws none). "See where your activities stand" goes on,
//                       "Skip" goes straight to the overview.
//   ready  2818:127029  Readiness. How many activities meet each standard, and
//                       the ones missing exactly one. "Go to all my
//                       activities" ends it; "View details" opens that
//                       activity.
//
// The overview's "Learn more" (2818:128084, Return visit) reopens it at the
// takeover. Once finished or skipped it stays closed for the browser session
// (sessionStorage), so the back button from an activity doesn't replay it.
//
// The node's numbers are a mock (4/5/2 of 6, a Porto and a Kyoto row); here
// they come from the supplier's own data through SXP.build, the same model
// the activity pages render, so the two can't disagree.

import { ICONS } from "./components.js";

const t = (key, vars) => window.SXP_I18N.t(key, vars);

const DONE_KEY = "sxp-onboarding-done";

// The readiness screen is hidden (Melanie, 18 Dec 2026): the takeover's
// "See where your activities stand" goes straight to the overview, like
// "Skip". Still built; set true to bring it back.
const SHOW_READINESS = false;

// ?onboarding on the overview URL forces the takeover, however often it has
// been seen (Melanie, 23 Dec 2026), so a demo can always open on it.
export function onboardingDone() {
  if (new URLSearchParams(location.search).has("onboarding")) return false;
  try { return sessionStorage.getItem(DONE_KEY) === "1"; } catch (e) { return false; }
}
export function markOnboardingDone() {
  try { sessionStorage.setItem(DONE_KEY, "1"); } catch (e) { /* demo only */ }
}

// [section id, icon, title key, description key] — the same three icons and
// titles as the overview's criteria cards.
const STANDARDS = [
  ["review-count", "star", "sec.review-count", "ob.ready.reviews.d"],
  ["operational", "shield-check", "sec.operational", "ov.crit.operational.d"],
  ["quality", "magnifier-bar-chart-ink", "sec.quality", "ov.crit.quality.d"],
];

// A failing row's one-line reason in "Missing: {section}. {reason}".
function reason(row, a) {
  switch (row.id) {
    case "min-reviews": return t("ob.why.reviews", { n: a.reviews_in_window || 0 });
    case "cancellation": return t("ob.why.cancellation");
    case "trust-safety": return t("ob.why.ts");
    case "rating": return t("ob.why.rating");
    case "quality-rate": return t("ob.why.complaints");
    case "pickup-rate": return t("ob.why.pickup");
    case "cancel-rate": return t("ob.why.cxl");
    default: return "";
  }
}

export const Onboarding = {
  props: { step: String, sup: Object, hrefFor: Function, exiting: Boolean },
  emits: ["next", "done"],
  computed: {
    icons: () => ICONS,
    ctaEvent: () => (SHOW_READINESS ? "next" : "done"),
    // Two-month suppliers get round 4's takeover (3281:174169).
    r4() { return !!(this.sup && this.sup.layout === "months"); },
    // One built activity per in-scope row, with each standard's pass/fail.
    built() {
      if (!this.sup) return [];
      return this.sup.eligible.map((row) => {
        const act = window.SXP.build(row.activity, this.sup.exclusionRaw);
        const met = {};
        act.sections.forEach((s) => { met[s.id] = s.rows.every((r) => r.status === "met"); });
        return { row, act, met };
      });
    },
    standards() {
      const total = this.built.length;
      return STANDARDS.map(([id, icon, title, desc]) => {
        const n = this.built.filter((b) => b.met[id]).length;
        return { id, icon, title, desc, n, total, pct: total ? (n / total) * 100 : 0 };
      });
    },
    // Missing exactly one standard — "These activities are missing just 1
    // standard. Start here." An activity below the review gate also has its
    // quality line withheld, so it misses two and never lands here.
    closest() {
      return this.built
        .map((b) => ({ ...b, missing: STANDARDS.filter(([id]) => !b.met[id]) }))
        .filter((b) => b.missing.length === 1)
        .map((b) => {
          const [id, , title] = b.missing[0];
          const sec = b.act.sections.find((s) => s.id === id);
          const why = sec.rows.filter((r) => r.status === "not-met")
            .map((r) => reason(r, b.row.activity)).filter(Boolean).join(" ");
          return {
            tourId: b.row.tourId,
            title: b.row.title,
            line: t("ob.missing", { section: t(title), reason: why }).trim(),
            href: this.hrefFor(b.row),
          };
        });
    },
    // "July 1 – December 13": long months, no year, as the node draws it.
    range() {
      if (!this.sup) return "";
      const lang = window.SXP_I18N.state.lang === "es" ? "es-ES" : "en-US";
      const f = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(lang, { month: "long", day: "numeric" });
      return f(this.sup.period.start) + " – " + f(this.sup.period.end);
    },
  },
  // Each screen slides in from the right (Melanie, 2026-12-14); `out-in` so
  // the old one leaves left before the new one enters.
  template: `
    <Transition name="sx-ob-slide" mode="out-in" appear>
    <!-- 3281:174169 (round 4, two-month suppliers): a hero card — headline,
         body, brand-gradient CTA and the rosette over two photos — above three
         fact cards, on the grey page. No Skip: the node draws none. -->
    <section v-if="step === 'intro' && r4" key="intro4" class="sx-ob sx-ob--intro sx-ob--r4" aria-labelledby="sx-ob-title">
      <div class="sx-ob__hero">
        <div class="sx-ob__copy">
          <h1 id="sx-ob-title" class="sx-ob__title">{{ t('ob4.title') }}</h1>
          <p class="sx-ob__intro">{{ t('ob4.intro') }}</p>
          <div class="sx-ob__actions">
            <button type="button" class="sx-ob__cta" @click="$emit(ctaEvent)">
              {{ t('ob.cta') }}
              <img src="assets/icons/ob-arrow-right-white.svg" alt="" width="22" height="22">
            </button>
          </div>
        </div>
        <div class="sx-ob__art" aria-hidden="true">
          <div class="sx-ob__photo sx-ob__photo--back"><img src="assets/img/onboarding/photo-back.png" alt=""></div>
          <div class="sx-ob__photo sx-ob__photo--front"><img src="assets/img/onboarding/photo-front.png" alt=""></div>
          <div class="sx-ob__rosette"><img src="assets/img/onboarding/gold-standard-rosette.png" alt=""></div>
        </div>
      </div>
      <div class="sx-ob__facts">
        <div class="sx-ob__fact">
          <span class="sx-ob__fact-icon"><img src="assets/icons/ob-calendar.svg" alt="" width="22" height="22"></span>
          <p class="sx-ob__fact-t">{{ t('ob4.how1.t') }}</p>
          <p class="sx-ob__fact-d">{{ t('ob4.how1.d') }}</p>
        </div>
        <div class="sx-ob__fact">
          <span class="sx-ob__fact-icon"><img src="assets/icons/ob-clock-rotate.svg" alt="" width="22" height="22"></span>
          <p class="sx-ob__fact-t">{{ t('ob4.how2.t') }}</p>
          <p class="sx-ob__fact-d">{{ t('ob.how2.d') }}</p>
        </div>
        <div class="sx-ob__fact">
          <span class="sx-ob__fact-icon"><img src="assets/icons/ob-eye.svg" alt="" width="22" height="22"></span>
          <p class="sx-ob__fact-t">{{ t('ob.how3.t') }}</p>
          <p class="sx-ob__fact-d">{{ t('ob.how3.d') }}</p>
        </div>
      </div>
    </section>

    <!-- 2818:126088 Body: hero, three "how the month works" cards, actions. -->
    <!-- Waits for the supplier: rendering this before sup loads, then
         swapping to intro4, left the slide transition stuck on this one. -->
    <section v-else-if="step === 'intro' && sup" key="intro" class="sx-ob sx-ob--intro" aria-labelledby="sx-ob-title">
      <div class="sx-ob__hero">
        <!-- Badge 2835:132334: the guiding-red brand chip with "badge 5"
             (three exported pieces, the third mirrored, as in the node). -->
        <span class="sx-ob__chip">
          <span class="sx-ob__chip-icon" aria-hidden="true">
            <img class="sx-ob__chip-a" src="assets/icons/gold-badge-a.svg" alt="">
            <img class="sx-ob__chip-b" src="assets/icons/gold-badge-b.svg" alt="">
            <img class="sx-ob__chip-c" src="assets/icons/gold-badge-c.svg" alt="">
          </span>
          {{ t('ov.badge') }}
        </span>
        <p class="sx-ob__eyebrow">{{ t('ob.eyebrow') }}</p>
        <h1 id="sx-ob-title" class="sx-ob__title">{{ t('ob.title') }}</h1>
        <p class="sx-ob__intro">{{ t('ob.intro') }}</p>
      </div>
      <div class="sx-ob__how">
        <div class="sx-ob__how-card">
          <img src="assets/icons/calendar-24.svg" alt="" width="24" height="24">
          <div><p class="sx-ob__how-t">{{ t('ob.how1.t') }}</p><p class="sx-ob__how-d">{{ t('ob.how1.d') }}</p></div>
        </div>
        <div class="sx-ob__how-card">
          <img src="assets/icons/clock-rotate.svg" alt="" width="24" height="24">
          <div><p class="sx-ob__how-t">{{ t('ob.how2.t') }}</p><p class="sx-ob__how-d">{{ t('ob.how2.d') }}</p></div>
        </div>
        <div class="sx-ob__how-card">
          <!-- Eye, not the node's badge-check (Melanie, 2026-12-14): the card
               is about travelers seeing the badge. Navy copy of compass-eye. -->
          <img src="assets/icons/eye-ink.svg" alt="" width="24" height="24">
          <div><p class="sx-ob__how-t">{{ t('ob.how3.t') }}</p><p class="sx-ob__how-d">{{ t('ob.how3.d') }}</p></div>
        </div>
      </div>
      <div class="sx-ob__actions">
        <Button rounded @click="$emit(ctaEvent)">
          <span class="p-button-label">{{ t('ob.cta') }}</span>
          <span class="sx-btn-icon" v-html="icons.arrowRight"></span>
        </Button>
        <Button text class="sx-ob__skip" :label="t('ob.skip')" @click="$emit('done')" />
      </div>
    </section>

    <!-- 2818:127031 Content: header, readiness panel, closest, action. -->
    <section v-else-if="step === 'ready'" key="ready" class="sx-ob sx-ob--ready" :class="{ 'is-exiting': exiting }" aria-labelledby="sx-ob-ready">
      <div class="sx-ob__head">
        <h1 id="sx-ob-ready" class="sx-ob__title">{{ t('ob.ready.title') }}</h1>
        <p class="sx-ob__body">{{ t('ob.ready.sub', { range }) }}</p>
      </div>
      <div class="sx-ob__panel">
        <div v-for="s in standards" :key="s.id" class="sx-ob__std">
          <img :src="'assets/icons/' + s.icon + '.svg'" alt="" width="20" height="20">
          <div class="sx-ob__std-text">
            <p class="sx-ob__how-t">{{ t(s.title) }}</p>
            <p class="sx-ob__how-d">{{ t(s.desc) }}</p>
          </div>
          <div class="sx-ob__bar" role="progressbar" :aria-valuenow="s.n" aria-valuemin="0"
               :aria-valuemax="s.total" :aria-label="t(s.title)">
            <span :style="{ width: s.pct + '%' }"></span>
          </div>
          <p class="sx-ob__count">{{ t('ob.ready.count', { n: s.n, total: s.total }) }}</p>
        </div>
      </div>
      <div v-if="closest.length" class="sx-ob__closest">
        <div>
          <h2 class="sx-ob__h2">{{ t('ob.closest.title') }}</h2>
          <p class="sx-ob__how-d">{{ t(closest.length === 1 ? 'ob.closest.sub.one' : 'ob.closest.sub.many') }}</p>
        </div>
        <div v-for="c in closest" :key="c.tourId" class="sx-ob__act">
          <div class="sx-ob__act-text">
            <p class="sx-ob__how-t">{{ c.title }}</p>
            <p class="sx-ob__how-d">{{ c.line }}</p>
          </div>
          <Button :label="t('ov.viewDetails')" outlined rounded as="a" :href="c.href" @click="$emit('done', true)" />
        </div>
      </div>
      <div>
        <Button rounded @click="$emit('done')">
          <span class="p-button-label">{{ t('ob.go') }}</span>
          <span class="sx-btn-icon" v-html="icons.arrowRight"></span>
        </Button>
      </div>
    </section>
    </Transition>
  `,
};
