// ============================================================
// OVERVIEW PAGE — index.html
// ============================================================
import { createSxpApp } from "./primevue-setup.js";
import { AppShell, StatusTag, MonthTag, ExclusionBanner, ICONS } from "./components.js";
import { createSupplierState, pageHref, initialMonth } from "./supplier-data.js";
import { Onboarding, onboardingDone, markOnboardingDone } from "./onboarding.js";

const { reactive } = window.Vue;
const t = (key, vars) => window.SXP_I18N.t(key, vars);

// The three cards name the same three sections the criteria page shows and the
// same three chips the table uses. Names agree across all three as of
// 2423:105656 / 2423:106930.
// [icon, title key, description key] — copy is in js/i18n.js.
// Banner opt 11, 3060:110477 (Melanie, 18 Dec 2026): a clean white card, the
// three standards in a row with blue Compass icons (star, features /
// certifications / shield-check, features / magnifier-bar-chart) exported
// from that node. "Volume standards" replaces "Review count" here.
const CRITERIA = [
  ["star-blue", "sec.volume", "ov.crit.reviews.d"],
  ["shield-check-blue", "sec.operational", "ov.crit.operational.d"],
  ["magnifier-bar-chart-blue", "sec.quality", "ov.crit.quality.d"],
];

// What the standards drawer lists, per section: [label key, requirement].
// Bars are the global ones from the criteria deck; destinations can only be
// stricter, which the drawer's footnote says. The activity page binds each
// row to that activity's own bar.
// Up to two decimals so the 0.75% cancellation bar is not rounded to 0.8%.
const pctBar = (n) => window.SXP_I18N.num(n * 100, 1, 2) + window.SXP_I18N.pctSuffix();
// Round 4: the warehouse's own bar (`cxl_rate_bar`, 0.75% on every row since
// Dec 2026), not the 1.0% Figma 2827:129801 draws.
const CXL_BAR = 0.0075;
const STANDARDS = () => [
  { icon: "star-blue", title: "sec.volume", rows: [
    { label: t("row.reviews.label"), req: t("std.reviews"), desc: t("row.reviews.desc") },
  ] },
  { icon: "shield-check-blue", title: "sec.operational", rows: [
    { label: t("row.cancel.label", { h: 24 }), req: t("std.cancel"), desc: t("row.cancel.desc") },
    { label: t("row.ts.label"), req: t("std.ts"), desc: t("row.ts.desc") },
  ] },
  { icon: "magnifier-bar-chart-blue", title: "sec.quality", rows: [
    { label: t("row.rating.label"), req: t("std.rating", { v: window.SXP_I18N.num(4.6, 2, 2) }), desc: t("row.rating.desc"),
      // The destination note sits under Rating (Melanie, 18 Dec 2026), not
      // at the foot of the drawer.
      note: t("std.note") },
    { label: t("row.complaints.label"), req: t("std.max", { v: pctBar(0.02) }), desc: t("row.complaints.desc") },
    { label: t("row.pickup.label"), req: t("std.pickup", { v: pctBar(0.02) }), desc: t("row.pickup.desc") },
    { label: t("row.cxl.label"), req: t("std.max", { v: pctBar(CXL_BAR) }), desc: t("row.cxl.desc") },
  ] },
];

// Two-month scenario, Dec 21 (3125:59975 banner, 3125:63693 drawer): the
// rating moves into Review standards, and the bars read "4.60 minimum" /
// "2.0% maximum". Every other supplier keeps the cards and drawer above.
const CRITERIA_RS = [
  ["star-blue", "sec.reviewStd", "ov.crit2.reviews.d"],
  ["shield-check-blue", "sec.operational", "ov.crit.operational.d"],
  ["magnifier-bar-chart-blue", "sec.quality", "ov.crit2.quality.d"],
];
// Round 4 story mode: thresholds are never printed (they change and differ
// by destination), so the drawer drops every number-based requirement.
const bar = (text) => (window.SXP.SHOW_BARS ? text : null);
const STANDARDS_RS = () => [
  { icon: "star-blue", title: "sec.reviewStd", rows: [
    { label: t("row.reviews.label"), req: bar(t("std.reviews")), desc: t("row.reviews.desc") },
    { label: t("row.rating.label"), req: bar(t("std2.min", { v: window.SXP_I18N.num(4.6, 2, 2) })), desc: t("std2.rating.desc"),
      note: t("std.note") },
  ] },
  { icon: "shield-check-blue", title: "sec.operational", rows: [
    { label: t("row.cancel.label", { h: 24 }), req: t("std.cancel"), desc: t("row.cancel.desc") },
    { label: t("row.ts.label"), req: t("std.ts"), desc: t("std2.ts.desc") },
  ] },
  { icon: "magnifier-bar-chart-blue", title: "sec.quality", rows: [
    { label: t("row.complaints.label"), req: bar(t("std2.max", { v: pctBar(0.02) })), desc: t("row.complaints.desc") },
    { label: t("row.pickup.label"), req: bar(t("std2.pickup", { v: pctBar(0.02) })), desc: t("row.pickup.desc") },
    { label: t("row.cxl.label"), req: bar(t("std2.max", { v: pctBar(CXL_BAR) })), desc: t("row.cxl.desc") },
  ] },
];

// Badge status sorts by outcome, not by label (Melanie, 2026-12-14; both
// headers carry sort indicators in 2818:127499): Gold Standard first, then the
// failures from the one nearest the badge to the one furthest — quality,
// operations, then too few reviews.
const STATUS_RANK = { excellence: 0, quality: 1, operations: 2, reviews: 3 };

const App = {
  components: { AppShell, StatusTag, MonthTag, ExclusionBanner, Onboarding },
  setup() {
    const model = reactive({ sup: null });
    const { state, init, select, setLanguage } = createSupplierState(reactive, (file) => {
      model.sup = window.SXP.buildSupplier(file);
      document.title = window.SXP_I18N.t("doc.title", { name: file.supplier_name });
    });
    init();
    return { state, model, select, setLanguage };
  },
  data: () => ({
    // THIS MONTH is the pre-launch state: no badge has been awarded yet, so
    // every row shows an em dash. NEXT MONTH shows the assessment that decides
    // the first awards. The page opens on NEXT MONTH (Melanie, 2026-11-20):
    // the assessment is what a supplier comes here for; the dashes are one
    // click away.
    month: initialMonth(),
    filterStatus: null,
    filterProduct: null,
    filterMonthStatus: null,
    // Onboarding (2818:126085): "intro" → "ready" → null (the overview).
    // Shown on landing until finished or skipped once this session.
    onboarding: onboardingDone() ? null : "intro",
    obExiting: false,
    // Learn more opens the standards drawer (PrimeVue Drawer, right). It used
    // to reopen the onboarding takeover, which still shows on first visit.
    standardsOpen: false,
  }),
  computed: {
    icons: () => ICONS,
    // Resolved on render so it follows the language switch.
    standards() { return this.twoMonths ? STANDARDS_RS() : STANDARDS(); },
    criteria() { return this.twoMonths ? CRITERIA_RS : CRITERIA; },
    critSub() { return this.t(this.twoMonths ? "ov.crit2.sub" : "ov.crit.sub"); },
    stdIntro() { return this.t(this.twoMonths ? "std2.intro" : "std.intro"); },
    preLaunch() { return this.month === "this"; },
    sup() { return this.model.sup; },
    // Two-month layout (3060:110882, revised 3125:44354): This month and Next
    // month side by side replace the month toggle. The badge-status filter
    // matches a row when EITHER month has that status.
    twoMonths() { return !!(this.sup && this.sup.layout === "months"); },
    // One set of tags since Dec 21 (3125:59975); the A / B toggle is gone.
    variantRows() { return this.sup ? this.sup.eligible : []; },
    monthRows() {
      const st = this.filterMonthStatus;
      return this.variantRows.filter(
        (r) => (!this.filterProduct || r.tourId === this.filterProduct) &&
          (!st || (r.thisChip && r.thisChip.id === st) || (r.nextChip && r.nextChip.id === st))
      );
    },
    // Only statuses this supplier has in either month, badge outward.
    monthStatusOptions() {
      const seen = new Map();
      this.variantRows.forEach((r) => {
        [r.thisChip, r.nextChip].forEach((c) => { if (c && !seen.has(c.id)) seen.set(c.id, c.label); });
      });
      const ORDER = ["excellence", "quality", "ops", "reviews"];
      return [...seen].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]))
        .map(([value, label]) => ({ value, label }));
    },
    months() {
      return [
        { label: this.t("months.this"), value: "this" },
        { label: this.t("months.next"), value: "next" },
      ];
    },
    tip() { return this.t("ineligible.tip"); },
    period() {
      // "Period checked: …", the same wording as the activity page's section
      // cards (Melanie, 2026-11-20) — was "Assessment period: …".
      return this.sup ? this.sup.period.text : "";
    },
    // Status options are only the ones this supplier actually has, so the menu
    // never offers a filter that returns nothing.
    statusOptions() {
      const out = [];
      (this.sup ? this.sup.eligible : []).forEach((r) => {
        if (r.chip && !out.some((s) => s.value === r.chip.id)) {
          out.push({ value: r.chip.id, label: r.chip.label });
        }
      });
      return out;
    },
    productOptions() {
      return (this.sup ? this.sup.eligible : []).map((r) => ({
        value: r.tourId, label: r.title,
      }));
    },
    // The filters narrow the eligible table only. Ineligible activities are a
    // separate section with reasons rather than statuses, so a badge-status
    // filter has nothing to say about them and they stay visible.
    rows() {
      return (this.sup ? this.sup.eligible : []).filter(
        (r) =>
          (!this.filterStatus || (r.chip && r.chip.id === this.filterStatus)) &&
          (!this.filterProduct || r.tourId === this.filterProduct)
      ).map((r) => ({ ...r, statusRank: STATUS_RANK[r.chip && r.chip.id] ?? 9 }));
    },
  },
  watch: {
    // Pre-launch every row shows an em dash, so there is nothing to filter by.
    // The select is disabled then; clear any choice carried in from Next month
    // so the table is not silently filtered by an invisible control.
    preLaunch(v) { if (v) this.filterStatus = null; },
  },
  methods: {
    startOnboarding() { this.onboarding = "intro"; window.scrollTo(0, 0); },
    nextOnboarding() { this.onboarding = "ready"; window.scrollTo(0, 0); },
    // `leaving` is true when "View details" navigates away: mark it done but
    // don't flash the overview first.
    // Leaving the readiness screen for the overview, it fades out to the left
    // first (Melanie, 2026-12-14); the overview appears once it has gone.
    // Skip on the takeover still goes straight through.
    endOnboarding(leaving) {
      markOnboardingDone();
      if (leaving || this.obExiting) return;
      const finish = () => { this.onboarding = null; this.obExiting = false; window.scrollTo(0, 0); };
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (this.onboarding !== "ready") return finish();
      this.obExiting = true;
      setTimeout(finish, reduced ? 200 : 300);
    },
    rangeTip(col) { return this.t("months.rangeTip", { range: (this.sup && this.sup.ranges && this.sup.ranges[col]) || "" }); },
    href(row) {
      // Two-month scenario: always This month (Melanie, 22 Dec 2026). Every
      // other supplier's This month is the pre-launch promo, so they keep
      // following the overview's own toggle.
      return pageHref("activity.html", (this.state.entry ? this.state.entry.id : "") + "/" + row.tourId,
        this.twoMonths ? "this" : this.month);
    },
  },
  template: `
    <AppShell :suppliers="state.suppliers" :entry="state.entry"
              :supplier-name="state.supplierName" @select="select" @lang="setLanguage">

      <Onboarding v-if="onboarding" :step="onboarding" :sup="sup" :href-for="href" :exiting="obExiting"
                  @next="nextOnboarding" @done="endOnboarding" />

      <template v-else>
      <!-- Return visit, 2818:127502: the title alone. The brand chip that sat
           above it (2423:103415) is hidden in that node's Slot. -->
      <div class="sx-pagehead">
        <h1 class="page-title">{{ t('ov.title') }}</h1>
      </div>
      <p class="sx-lede">{{ t('ov.lede') }}</p>

      <Card class="sx-crit">
        <template #content>
          <div class="sx-crit__head">
            <div>
              <h2 class="sx-crit__title">{{ t('ov.crit.title') }}</h2>
              <p class="sx-crit__sub">{{ critSub }}</p>
            </div>
            <!-- Label and icon go in the default slot rather than the label/
                 icon props: with a custom #icon slot PrimeVue ignores iconPos
                 and the arrow lands to the left of the text. The arrow is
                 inline SVG so it takes this button's navy from currentColor,
                 and the promo's white on its filled blue twin. -->
            <!-- Primary outlined: 2423:103426 gives border AND label as
                 #0071eb. Not the contrast severity, which is the navy pair.
                 (No backticks in here: the template is a backtick string.) -->
            <!-- Opens the standards drawer (Melanie, 18 Dec 2026); it used to
                 reopen the onboarding takeover (2818:128084). -->
            <Button outlined rounded @click="standardsOpen = true">
              <span class="p-button-label">{{ t('ov.learnMore') }}</span>
              <span class="sx-btn-icon" v-html="icons.arrowRight"></span>
            </Button>
          </div>
          <!-- 3060:110486 "Key criteria banner / Clean card": plain items in
               a row, no inner cards. -->
          <ul class="sx-crit__list">
            <li v-for="[icon, title, desc] in criteria" :key="title" class="sx-crit__item">
              <img :src="'assets/icons/' + icon + '.svg'" alt="" width="20" height="20">
              <div>
                <p class="sx-crit__card-t">{{ t(title) }}</p>
                <p class="sx-crit__card-d">{{ t(desc) }}</p>
              </div>
            </li>
          </ul>
        </template>
      </Card>

      <!-- The standards in detail. PrimeVue Drawer, right; header and close
           button are ours (same xmark as the reviews dialog), not PrimeVue's
           built-in header and PrimeIcons close. -->
      <Drawer v-model:visible="standardsOpen" position="right" :show-close-icon="false"
              class="sx-std" :style="{ width: '520px', maxWidth: '100vw' }">
        <template #header>
          <div class="sx-std__head">
            <div>
              <h2 class="sx-std__title">{{ t('ov.crit.title') }}</h2>
              <p class="sx-std__sub">{{ critSub }}</p>
            </div>
            <button type="button" class="sx-rv__close" :aria-label="t('std.close')" @click="standardsOpen = false">
              <img src="assets/icons/xmark-compact.svg" alt="" width="24" height="24">
            </button>
          </div>
        </template>
        <p class="sx-std__intro">{{ stdIntro }}</p>
        <section v-for="sec in standards" :key="sec.title" class="sx-std__sec">
          <h3 class="sx-std__h">
            <img :src="'assets/icons/' + sec.icon + '.svg'" alt="" width="20" height="20">
            {{ t(sec.title) }}
          </h3>
          <div v-for="r in sec.rows" :key="r.label" class="sx-std__row">
            <p class="sx-std__label">{{ r.label }}</p>
            <p v-if="r.req" class="sx-std__req">{{ r.req }}</p>
            <p class="sx-std__desc">{{ r.desc }}</p>
            <p v-if="r.note" class="sx-std__note">{{ r.note }}</p>
          </div>
        </section>
        <!-- 3125:63925. No FAQ page exists yet, so it goes nowhere. -->
        <Button v-if="twoMonths" rounded class="sx-std__faq" @click.prevent>
          <span class="p-button-label">{{ t('std2.faq') }}</span>
          <span class="sx-btn-icon" v-html="icons.arrowRight"></span>
        </Button>
      </Drawer>

      <p v-if="state.error" class="sx-lede">{{ state.error }}</p>

      <template v-if="sup">
        <!-- Supplier-level exclusion, 2241:42264. It sits above "Badge status"
             and the month toggle, so it shows on both tabs: the exclusion is
             a standing fact about the account, not an assessment result. -->
        <ExclusionBanner v-if="sup.exclusion" :exclusion="sup.exclusion" />
        <!-- 3125:57372: supplier-wide severe case. Shown even though the other
             banners are hidden (SHOW_BANNERS). -->
        <div v-if="sup.supplierSevere" class="sx-sevbanner" role="status">
          <p class="sx-sevbanner__h">{{ sup.supplierSevere.headline }}</p>
          <p class="sx-sevbanner__b">{{ sup.supplierSevere.body }}</p>
        </div>
        <h2 class="sx-h2">{{ t('ov.badgeStatus') }}</h2>
        <template v-if="twoMonths">
          <div class="sx-filters">
            <div class="sx-filters__controls">
              <label class="sx-select">
                <span class="sx-select__label">{{ t('ov.filter.product') }}</span>
                <Select v-model="filterProduct" :options="productOptions" optionLabel="label"
                        optionValue="value" :placeholder="t('ov.filter.productPh')" showClear fluid />
              </label>
              <label class="sx-select">
                <span class="sx-select__label">{{ t('ov.filter.status') }}</span>
                <Select v-model="filterMonthStatus" :options="monthStatusOptions" optionLabel="label"
                        optionValue="value" :placeholder="t('ov.filter.statusPh')" showClear fluid />
              </label>
            </div>
          </div>
          <!-- View details opens the activity page on This month, the
               settled December award (Melanie, 22 Dec 2026). -->
          <DataTable v-if="monthRows.length" :value="monthRows" dataKey="tourId" class="sx-t sx-t--months">
            <Column field="title" :header="t('ov.col.product')" sortable />
            <Column sortField="thisRank" sortable style="width:180px">
              <template #header>
                <!-- 3125:59975: the period moves into an info tooltip. -->
                <span class="sx-mhead">{{ t('months.this') }}
                  <button type="button" class="sx-reason__info sx-mhead__info" :aria-label="rangeTip('this')"
                          v-tooltip.bottom="{ value: rangeTip('this'), class: 'sx-tip' }" v-html="icons.info" @click.stop></button>
                </span>
              </template>
              <template #body="{ data }"><MonthTag :chip="data.thisChip" :tip="data.thisTip" /></template>
            </Column>
            <Column sortField="nextRank" sortable style="width:180px">
              <template #header>
                <!-- 3125:59975: the period moves into an info tooltip. -->
                <span class="sx-mhead">{{ t('months.next') }}
                  <button type="button" class="sx-reason__info sx-mhead__info" :aria-label="rangeTip('next')"
                          v-tooltip.bottom="{ value: rangeTip('next'), class: 'sx-tip' }" v-html="icons.info" @click.stop></button>
                </span>
              </template>
              <template #body="{ data }"><MonthTag :chip="data.nextChip" :tip="data.nextTip" /></template>
            </Column>
            <Column style="width:134px" bodyClass="sx-t__act">
              <template #body="{ data }">
                <Button :label="t('ov.viewDetails')" outlined rounded as="a" :href="href(data)" />
              </template>
            </Column>
          </DataTable>
          <p v-else class="sx-empty">{{ t('ov.empty') }}</p>
        </template>
        <template v-else>
        <SelectButton v-model="month" :options="months" optionLabel="label" optionValue="value"
                      :allowEmpty="false" class="sx-months" />

        <div class="sx-filters">
          <div class="sx-filters__controls">
            <label class="sx-select">
              <span class="sx-select__label">{{ t('ov.filter.status') }}</span>
              <Select v-model="filterStatus" :options="statusOptions" optionLabel="label"
                      optionValue="value" :placeholder="t('ov.filter.statusPh')" showClear
                      :disabled="preLaunch || !statusOptions.length" fluid />
            </label>
            <label class="sx-select">
              <span class="sx-select__label">{{ t('ov.filter.product') }}</span>
              <Select v-model="filterProduct" :options="productOptions" optionLabel="label"
                      optionValue="value" :placeholder="t('ov.filter.productPh')" showClear fluid />
            </label>
          </div>
          <!-- Next month only (Melanie, 2026-11-20). This month is the
               pre-launch state with nothing assessed, so a period there
               reads as if it had been. -->
          <p v-if="!preLaunch" class="sx-period">{{ period }}</p>
        </div>

        <DataTable v-if="rows.length" :value="rows" dataKey="tourId" class="sx-t">
          <Column field="title" :header="t('ov.col.product')" sortable />
          <!-- Not sortable on This month: every row is an em dash there. -->
          <Column :header="t('ov.col.status')" style="width:270px"
                  sortField="statusRank" :sortable="!preLaunch">
            <template #body="{ data }"><StatusTag :chip="data.chip" :pre-launch="preLaunch" /></template>
          </Column>
          <Column style="width:180px" bodyClass="sx-t__act">
            <template #body="{ data }">
              <!-- Primary outlined, per 2423:103531 — #0071eb border and label. -->
              <Button :label="t('ov.viewDetails')" outlined rounded as="a" :href="href(data)" />
            </template>
          </Column>
        </DataTable>
        <p v-else class="sx-empty">{{ t('ov.empty') }}</p>
        </template>

        <!-- Ineligible activities are a separate table with a Reason, not a
             status — they are never assessed, so they have no criteria to meet.
             No "View details" and so no third column: the link would open a
             criteria page with nothing on it. The reason is one generic
             sentence; the warehouse category names (Ticketed / Transfers /
             Trip Enhancers) are internal and never shown. Heading, reason and
             tooltip copy: Melanie, 2026-11-20. -->
        <!-- 3125:59975: "Not included", the reason once under the heading,
             a Product column only. -->
        <template v-if="twoMonths && sup.ineligible.length">
          <h2 class="sx-h2 sx-h2--section">{{ t('ov.notIncluded') }}</h2>
          <p class="sx-h2__sub">{{ t('ov.notIncluded.d') }}</p>
          <DataTable :value="sup.ineligible" dataKey="tourId" class="sx-t">
            <Column field="title" :header="t('ov.col.product')" sortable />
          </DataTable>
        </template>
        <template v-else-if="sup.ineligible.length">
          <h2 class="sx-h2 sx-h2--section">{{ t('ov.notInProgram') }}</h2>
          <DataTable :value="sup.ineligible" dataKey="tourId" class="sx-t">
            <Column field="title" :header="t('ov.col.product')" />
            <Column :header="t('ov.col.reason')" style="width:55%">
              <template #body="{ data }">
                <span class="sx-reason">
                  {{ data.reason }}
                  <!-- A button, not a bare icon, so the tooltip opens on
                       keyboard focus as well as hover. -->
                  <button type="button" class="sx-reason__info" :aria-label="t('ov.reasonAria')"
                          v-tooltip.bottom="{ value: tip, class: 'sx-tip' }" v-html="icons.info"></button>
                </span>
              </template>
            </Column>
          </DataTable>
        </template>
      </template>
      </template>
    </AppShell>
  `,
};

createSxpApp(App).mount("#app");
