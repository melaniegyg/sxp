// ============================================================
// SXP ROUND 2 — components
//
// Replaces js/criteria-render.js, which built pages by concatenating HTML
// strings and then hand-wired the toggles afterwards. Everything a PrimeVue
// component covers is now that component; what is left in css/round2.css is
// page layout and the handful of pieces the library has no equivalent for
// (the pre-launch timeline, the criterion row's metric column).
//
// Templates are JS strings, never in-DOM. The HTML parser case-folds tag
// names, so a <Button> written into the document arrives as the native
// <button> and the component never resolves — the same trap for <Select>,
// <Column> and <Tag>. In a string template Vue does its own parsing and the
// casing survives.
// ============================================================
import { LOCKED, activityCount, supportsSpanish } from "./supplier-data.js";
import { QuizDialog } from "./quiz.js";

// Copy comes from js/i18n.js. Templates call the global `t` (registered in
// primevue-setup.js); plain JS here uses this.
const t = (key, vars) => window.SXP_I18N.t(key, vars);

// ---------------------------------------------------------------
// Icons
// ---------------------------------------------------------------
// Figma exports, not PrimeIcons. README-UI.md in supply-frontend is explicit:
// PrimeIcons ship with PrimeVue and are NOT to be used for app icons — the
// Supplier Portal uses Compass. These four are drawn inline because they are
// status marks inside our own components rather than icon-font glyphs.
//
// Pass is a checkbox, fail an X in the same dark square. Neither is red or
// green: colour lives in the section card's top bar. (2423:103908)
export const ICONS = {
  // Circled "i", 24px, currentColor — the ineligible table's tooltip trigger.
  info:
    '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 10.5v6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.1" fill="currentColor"/></svg>',
  // features / certifications / compact-badge (Figma 12:12314), inlined with
  // currentColor: the export is white, and it sits on the navy Excellence
  // chip both in the page header (2423:103415) and in the table.
  compactBadge:
    '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10.8474 6.90216L7.4822 10.492L5.21267 8.55548L6.1863 7.41388L7.36696 8.42169L9.75271 5.87677L10.8474 6.90216Z" fill="currentColor"/><path d="M6.33474 1.65313C7.24797 0.717939 8.75258 0.717902 9.66579 1.65313L10.072 2.07012C10.2301 2.2318 10.4475 2.32177 10.6736 2.31915L11.2556 2.31231C12.5626 2.29674 13.6265 3.35988 13.6111 4.6668L13.6043 5.24884C13.6016 5.47513 13.6914 5.69326 13.8533 5.85138L14.2693 6.25763C15.2046 7.17086 15.2046 8.67545 14.2693 9.58868L13.8533 9.99493C13.6915 10.153 13.6017 10.3703 13.6043 10.5965L13.6111 11.1785C13.6267 12.4856 12.5627 13.5496 11.2556 13.534L10.6736 13.5272C10.4475 13.5245 10.2301 13.6144 10.072 13.7762L9.66579 14.1932C8.75263 15.1283 7.24799 15.1282 6.33474 14.1932L5.92849 13.7762C5.77038 13.6143 5.55225 13.5245 5.32595 13.5272L4.74392 13.534C3.43696 13.5494 2.37386 12.4855 2.38942 11.1785L2.39626 10.5965C2.39886 10.3703 2.3081 10.153 2.14626 9.99493L1.73024 9.58868C0.794995 8.67545 0.794995 7.17086 1.73024 6.25763L2.14626 5.85138C2.30818 5.69326 2.39896 5.47513 2.39626 5.24884L2.38942 4.6668C2.37404 3.35996 3.43706 2.29688 4.74392 2.31231L5.32595 2.31915C5.55223 2.32184 5.77038 2.23202 5.92849 2.07012L6.33474 1.65313ZM8.59255 2.70098C8.2679 2.36851 7.73268 2.36859 7.40798 2.70098L7.00173 3.11798C6.55704 3.57338 5.94483 3.82671 5.30837 3.81915L4.72634 3.81231C4.26163 3.80678 3.88391 4.18453 3.88942 4.64923L3.89626 5.23126C3.90384 5.86772 3.65047 6.47992 3.19509 6.92462L2.7781 7.33087C2.44561 7.65556 2.44559 8.19076 2.7781 8.51544L3.19509 8.92169C3.65037 9.36637 3.90384 9.97866 3.89626 10.615L3.88942 11.1971C3.88409 11.6616 4.26175 12.0395 4.72634 12.034L5.30837 12.0272C5.94483 12.0196 6.55704 12.2729 7.00173 12.7283L7.40798 13.1443C7.73267 13.4769 8.26786 13.4769 8.59255 13.1443L8.9988 12.7283C9.4435 12.2729 10.0557 12.0196 10.6922 12.0272L11.2742 12.034C11.7386 12.0393 12.1164 11.6615 12.1111 11.1971L12.1043 10.615C12.0967 9.97856 12.35 9.36639 12.8054 8.92169L13.2215 8.51544C13.554 8.19075 13.554 7.65556 13.2215 7.33087L12.8054 6.92462C12.35 6.47991 12.0967 5.86775 12.1043 5.23126L12.1111 4.64923C12.1166 4.18468 11.7387 3.80703 11.2742 3.81231L10.6922 3.81915C10.0558 3.82673 9.44349 3.57326 8.9988 3.11798L8.59255 2.70098Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/></svg>',
  // Status icons, Figma 2827:129658 "Components -- Dec 14" (Melanie,
  // 18 Dec 2026): Compass "status / circle-checkmark" and "control /
  // circle-xmark-fill", both 24px instances with a 20px glyph inset 2px —
  // hence viewBox -2 -2 24 24. currentColor: ink on passing rows, critical
  // red on failing ones (round2.css .sx-row__icon), the same #1A2B49 and
  // #C72A3D the export bakes in. The xmark is Figma's own path. The check
  // is redrawn as strokes on the export's exact geometry (ring r9 w2, tick
  // centreline w2) so the celebration can still draw the tick in.
  // .sx-chk / .sx-tick are hooks for that animation (round2.css).
  met:
    '<svg class="sx-chk" viewBox="-2 -2 24 24" width="24" height="24" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path class="sx-tick" d="M5.75 9.75l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  notMet:
    '<svg viewBox="-2 -2 24 24" width="24" height="24" aria-hidden="true"><path d="M10 0C15.5228 0 20 4.47715 20 10C20 15.5228 15.5228 20 10 20C4.47715 20 0 15.5228 0 10C0 4.47715 4.47715 0 10 0ZM10 8.5859L7.20703 5.79297L5.79297 7.20703L8.5859 10L5.79297 12.793L7.20703 14.207L10 11.4141L12.793 14.207L14.207 12.793L11.4141 10L14.207 7.20703L12.793 5.79297L10 8.5859Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/></svg>',
  external:
    '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 2h8v8M14 2L6.5 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M11 10.5V14H2V5h3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  // everyday-objects / sparks, from Figma 2588:100101; currentColor so it
  // takes the ink of the text beside it.
  sparkle:
    '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9.44824 7.93359C9.53919 8.20643 9.63188 8.5628 9.72363 8.91602L9.74121 8.98242C9.84305 9.37412 9.95232 9.79131 10.0801 10.2041C10.352 11.0826 10.6497 11.7357 10.957 12.043C11.2643 12.3503 11.9174 12.648 12.7959 12.9199C13.2087 13.0477 13.6259 13.1569 14.0176 13.2588L14.084 13.2764C14.4372 13.3681 14.7936 13.4608 15.0664 13.5518V15.4482C14.7936 15.5392 14.4372 15.6319 14.084 15.7236L14.0176 15.7412C13.6259 15.8431 13.2087 15.9523 12.7959 16.0801C11.9174 16.352 11.2643 16.6497 10.957 16.957C10.6497 17.2643 10.352 17.9174 10.0801 18.7959C9.95232 19.2087 9.84305 19.6259 9.74121 20.0176L9.72363 20.084C9.63187 20.4372 9.53919 20.7936 9.44824 21.0664H7.55176C7.46081 20.7936 7.36812 20.4372 7.27637 20.084L7.25879 20.0176C7.15695 19.6259 7.04768 19.2087 6.91992 18.7959C6.64801 17.9174 6.35028 17.2643 6.04297 16.957C5.73566 16.6497 5.08259 16.352 4.2041 16.0801C3.79131 15.9523 3.37412 15.8431 2.98242 15.7412L2.91602 15.7236C2.5628 15.6319 2.20643 15.5392 1.93359 15.4482V13.5518C2.20641 13.4608 2.56283 13.3681 2.91602 13.2764L2.98242 13.2588C3.37412 13.1569 3.79131 13.0477 4.2041 12.9199C5.08259 12.648 5.73566 12.3503 6.04297 12.043C6.35028 11.7357 6.64801 11.0826 6.91992 10.2041C7.04768 9.79131 7.15695 9.37412 7.25879 8.98242L7.27637 8.91602C7.36812 8.5628 7.46081 8.20643 7.55176 7.93359H9.44824ZM8.5 11.7402C8.24803 12.368 7.91371 13.0004 7.45703 13.457C7.00035 13.9137 6.36797 14.248 5.74023 14.5C6.36797 14.752 7.00035 15.0863 7.45703 15.543C7.91371 15.9996 8.24803 16.632 8.5 17.2598C8.75197 16.632 9.08629 15.9996 9.54297 15.543C9.99965 15.0863 10.632 14.752 11.2598 14.5C10.632 14.248 9.99965 13.9137 9.54297 13.457C9.08629 13.0004 8.75197 12.368 8.5 11.7402Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/><path d="M18.5 2C18.5 3.01708 18.9162 4.00217 19.457 4.54297C19.9978 5.08376 20.9829 5.5 22 5.5V7.5C20.9829 7.5 19.9978 7.91624 19.457 8.45703C18.9162 8.99783 18.5 9.98292 18.5 11H16.5C16.5 9.98292 16.0838 8.99783 15.543 8.45703C15.0022 7.91624 14.0171 7.5 13 7.5V5.5C14.0171 5.5 15.0022 5.08376 15.543 4.54297C16.0838 4.00217 16.5 3.01708 16.5 2H18.5ZM17.5 5.29883C17.3362 5.53831 17.1545 5.75954 16.957 5.95703C16.7595 6.15452 16.5383 6.33616 16.2988 6.5C16.5383 6.66384 16.7595 6.84548 16.957 7.04297C17.1545 7.24046 17.3362 7.4617 17.5 7.70117C17.6638 7.4617 17.8455 7.24046 18.043 7.04297C18.2405 6.84548 18.4617 6.66384 18.7012 6.5C18.4617 6.33616 18.2405 6.15452 18.043 5.95703C17.8455 5.75954 17.6638 5.5383 17.5 5.29883Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/></svg>',
  // The same path as assets/icons/arrow-right-24.svg, but `currentColor`
  // instead of that file's baked-in #0071EB. It has to be inline: this arrow
  // rides on two different buttons — white on the filled primary "Check your
  // status", navy on the outlined "Learn more" — and CSS cannot recolour an
  // <img>, so the exported file was drawing blue on blue and vanishing.
  // Any icon that appears on more than one background needs this treatment.
  arrowRight:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.3682 12L12.7314 20.1826L11.2686 18.8184L16.6992 13H3V11H16.6992L11.2686 5.18262L12.7314 3.81738L20.3682 12Z" fill="currentColor"/></svg>',
  recAction:
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M16 13H8v-2h8zm-8 4h8v-2H8z" fill="currentColor"/><path fill="currentColor" fill-rule="evenodd" d="M4 2v16a4 4 0 004 4h8a4 4 0 004-4V6.586L15.414 2zm2 16V4h8v4h4v10a2 2 0 01-2 2H8a2 2 0 01-2-2" clip-rule="evenodd"/></svg>',
};

export const StatusIcon = {
  props: { status: String },
  computed: { svg() { return this.status === "met" ? ICONS.met : ICONS.notMet; } },
  // "locked": the rating below the review gate (3125:64881) — no icon at all.
  template: '<span v-if="status !== \'locked\'" class="sx-row__icon" v-html="svg"></span>',
};

// ---------------------------------------------------------------
// Badge status chip
// ---------------------------------------------------------------
// A PrimeVue Tag on the portal's own preset, not a reimplementation of one.
// The severities land on the colours round 2 had hand-coded anyway:
//   contrast -> {GYG.label.primary} #1a2b49 on white — the earned chip
//   warn     -> {GYG.surface.warning} #ffecc1 on {GYG.label.warning} #a65200
// The amber text is #a65200 where the hand-rolled chip used #8a5a00. The
// preset's value is the canonical one; the old one was eyeballed.
//   danger   -> {GYG.surface.criticalWeak} #ffe8ed on {GYG.label.critical}
//               #c72a3d — round 3, Operational standards not met only (2120:32157).
//               Operations failures make the activity ineligible outright,
//               and the banner on its page is the same red.
const SEVERITY = {
  excellence: "contrast",
  reviews: "warn",
  operations: "danger",
  quality: "warn",
};

export const StatusTag = {
  props: { chip: Object, preLaunch: Boolean },
  computed: {
    severity() { return SEVERITY[this.chip && this.chip.id] || "secondary"; },
    icons: () => ICONS,
  },
  // Pre-launch nothing has been assessed, so every row shows an em dash.
  // Confirmed 2026-11-19: the dash means "not yet assessed", never "no badge".
  template: `
    <span v-if="preLaunch" class="sx-dash">&mdash;</span>
    <!-- The earned chip carries the compact-badge icon (Melanie, 2026-11-20),
         matching the header badge; the "not met" chips stay text-only. -->
    <Tag v-else-if="chip && chip.id === 'excellence'" :value="chip.label" :severity="severity"
         class="sx-tag--earned">
      <template #icon><span class="sx-tag__icon" v-html="icons.compactBadge"></span></template>
    </Tag>
    <Tag v-else-if="chip" :value="chip.label" :severity="severity" />
  `,
};

// Two-month overview tag, 3060:110882. Gold Standard reuses the earned chip;
// quality and operations are amber, Trust & safety is red with the Compass
// "status / triangle-exclamation" glyph (assets/icons/triangle-exclamation-24
// .svg, inlined as currentColor so it takes the critical red), and "Not
// enough reviews" is plain text, not a tag, as the design draws it.
const MONTH_SEVERITY = { excellence: "contrast", ts: "danger", operations: "warn", quality: "warn" };
const WARN_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 15.5a1 1 0 110 2 1 1 0 010-2zM13 14.5h-2V10h2v4.5z" fill="currentColor"/><path fill-rule="evenodd" d="M10.6957 3.7748c.5745-1.0139 2.0347-1.0139 2.6093 0l8.4922 14.9853c.5666 1-.1554 2.2403-1.3047 2.2403H3.5082c-1.1492 0-1.8713-1.2403-1.3047-2.2403L10.6957 3.7748zM4.3666 19h15.2675L12 5.5287 4.3666 19z" fill="currentColor"/></svg>';

export const MonthTag = {
  // Dec 21 (3125:59975, 3230:169816): tags in both columns. Gold Standard
  // navy with the badge icon; "Operations not passing" red (T&S, the policy
  // or a supplier exclusion); "Reviews not passing" grey (too few reviews or
  // the rating); "Quality not passing" amber. Replaces Version A / B.
  props: { chip: Object, tip: String },
  computed: {
    icons: () => ICONS,
    // Hover and keyboard focus both open it; escape off because the model
    // hands over escaped HTML (criteria-model.js monthTip).
    tipOpts() { return this.tip ? { value: this.tip, escape: false, class: "sx-tip sx-tip--status" } : null; },
    severity() { return { ops: "danger", reviews: "secondary", quality: "warn" }[this.chip.id] || "warn"; },
  },
  template: `
    <span v-if="chip" class="sx-mtag" :tabindex="tip ? 0 : null" v-tooltip.bottom="tipOpts">
    <!-- The orange G badge, exported from 3230:169816. -->
    <Tag v-if="chip.id === 'excellence'" :value="chip.label" severity="contrast" class="sx-tag--earned">
      <template #icon><img class="sx-tag__icon" src="assets/icons/g-badge.svg" alt="" width="16" height="16"></template>
    </Tag>
    <Tag v-else :value="chip.label" :severity="severity" :class="{ 'sx-tag--grey': chip.id === 'reviews' }" />
    </span>
  `,
};

// ---------------------------------------------------------------
// Supplier switcher (top-right chip)
// ---------------------------------------------------------------
export const SupplierSwitcher = {
  props: { suppliers: Array, entry: Object, supplierName: String },
  emits: ["select"],
  data: () => ({ locked: LOCKED }),
  computed: {
    // Round 4 story mode: every entry is the same supplier on a different
    // date, so there is nothing to switch to — the presenter control moves
    // between dates instead. Shown as a plain label with its activity count.
    single() { return new Set((this.suppliers || []).map((s) => s.supplierId)).size <= 1; },
    noMenu() { return this.locked || this.single; },
    sub() {
      return this.entry ? activityCount(this.entry.activities) : "";
    },
    // Labels name the supplier and how many activities it has — nothing
    // evaluative. These are real companies and the view is supplier-facing.
    // Story mode lists each supplier once: a story supplier's later dates are
    // reached with the Story date control, so the menu offers its first date.
    items() {
      const seen = new Set();
      return this.suppliers.filter((s) => !seen.has(s.supplierId) && seen.add(s.supplierId)).map((s) => ({
        label: s.supplierName,
        meta: activityCount(s.activities),
        id: s.id,
        selected: this.entry && s.supplierId === this.entry.supplierId,
        command: () => this.$emit("select", s),
      }));
    },
  },
  methods: {
    toggle(e) { this.$refs.menu.toggle(e); },
  },
  template: `
    <div class="topnav__user" :class="{ 'is-locked': noMenu }"
         :role="noMenu ? null : 'button'" :tabindex="noMenu ? null : 0"
         :aria-haspopup="noMenu ? null : 'true'"
         :aria-label="noMenu ? null : t('switcher.aria')"
         @click="noMenu || toggle($event)" @keydown.enter="noMenu || toggle($event)">
      <div class="topnav__avatar"></div>
      <div class="topnav__user-info">
        <span class="topnav__name">{{ supplierName || '\\u00a0' }}</span>
        <span class="topnav__company">{{ locked ? '' : sub }}</span>
      </div>
      <svg v-if="!noMenu" class="topnav__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M4 6l4 4 4-4" stroke="#858995" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <Menu v-if="!noMenu" ref="menu" :model="items" :popup="true" class="sx-switcher-menu">
        <template #item="{ item, props }">
          <a v-bind="props.action" :class="{ 'is-selected': item.selected }">
            <span>{{ item.label }}</span>
            <span class="sx-switcher-menu__meta">{{ item.meta }}</span>
          </a>
        </template>
      </Menu>
    </div>
  `,
};

// ---------------------------------------------------------------
// Presenter control — round 4 story mode (brief, 23 Dec 2026)
// ---------------------------------------------------------------
// Jumps between the story's login dates (April 1, April 19, May 1): each is
// its own entry in data/suppliers.json with a `storyDate`. Swapping the hash
// key reloads the data in place and keeps the activity open, so every
// status, count and tooltip updates. An internal control, styled like the
// "Replay celebration" button; never on ?supplier links.
export const StoryDates = {
  props: { suppliers: Array, entry: Object },
  data: () => ({ locked: LOCKED }),
  computed: {
    dates() {
      if (!this.entry || !this.entry.storyDate) return [];
      return (this.suppliers || []).filter((s) => s.storyDate && s.supplierId === this.entry.supplierId)
        .map((s) => ({ label: s.storyDate, value: s.id }));
    },
  },
  methods: {
    go(id) {
      if (!id || id === this.entry.id) return;
      const tour = decodeURIComponent(location.hash.replace(/^#/, "")).split("/")[1];
      location.hash = id + (tour ? "/" + tour : "");
    },
  },
  template: `
    <div v-if="!locked && dates.length > 1" class="sx-story" role="group" :aria-label="t('story.label')">
      <span class="sx-story__label">{{ t('story.label') }}</span>
      <SelectButton :modelValue="entry.id" @update:modelValue="go" :options="dates"
                    optionLabel="label" optionValue="value" :allowEmpty="false" class="sx-story__dates" />
    </div>
  `,
};

// ---------------------------------------------------------------
// App shell — top nav, sidebar (the Help button was removed, Melanie 18 Dec 2026)
// ---------------------------------------------------------------
// Both pages carried an identical copy of this markup. One component now, with
// the page's own content in the default slot.
// The sidebar is the EXPANDED nav 2423:103459 draws, not round 1's 56px icon
// rail — settled by Melanie 2026-11-20 so the page column lands where the
// design puts it (content at x=288, 1104 wide). Round 1 keeps its rail.
//
// Items are 52px with a 16px icon and a 14/20 Medium label. Performance is
// open, and its two children are 44px rows indented behind a 2px left rule:
// grey for Overview, blue for Excellence program, which is the active page.
// `trailing` marks the four parents that carry a chevron.
export const AppShell = {
  components: { SupplierSwitcher, QuizDialog, StoryDates },
  props: { suppliers: Array, entry: Object, supplierName: String },
  emits: ["select", "lang"],
  data: () => ({
    // The G logo opens the design-team quiz (js/quiz.js) — never on
    // ?supplier links, where it stays a plain logo.
    quizOpen: false,
    quizEnabled: !LOCKED,
    // `key` is the i18n key; the label is resolved at render time.
    navTop: [
      { key: "nav.home", icon: "monument" },
      { key: "nav.create", icon: "file-plus", chevron: true },
      { key: "nav.manage", icon: "grid", chevron: true },
      { key: "nav.bookings", icon: "calendar", chevron: true },
      // The navy export, not the blue one the criteria cards use: in this
      // node Performance is the open parent, not the active item.
      { key: "nav.performance", icon: "magnifier-bar-chart-nav", chevron: true },
    ],
    navSub: [
      { key: "nav.overview", active: false },
      { key: "nav.excellence", active: true },
    ],
    navRest: [
      { key: "nav.reviews", icon: "star" },
      { key: "nav.finance", icon: "currency" },
    ],
    // Collapsing drops the nav to round 1's 56px icon rail and slides the
    // page left with it. Remembered per viewer, because the prototype is a
    // click-through: the overview and the activity page are separate
    // documents, so without this the rail would spring back open on every
    // "View details". localStorage can throw (private windows, blocked site
    // data), so every touch of it is guarded and false is the fallback.
    collapsed: (() => {
      try { return localStorage.getItem("sxp-nav-collapsed") === "1"; }
      catch (e) { return false; }
    })(),
  }),
  computed: {
    // The language toggle shows only for suppliers offered Spanish.
    bilingual() { return supportsSpanish(this.entry); },
    langOptions() {
      return [
        { label: t("lang.en"), value: "en" },
        { label: t("lang.es"), value: "es" },
      ];
    },
    lang: {
      get() { return window.SXP_I18N.state.lang; },
      set(v) { this.$emit("lang", v); },
    },
  },
  methods: {
    // Collapsed, Performance is the active row, so it takes the blue export
    // of the magnifier — the same file the criteria cards use. Expanded it is
    // only the open parent and stays navy. One icon, two colours, two files:
    // the fill is baked in and CSS cannot recolour an <img>.
    navIcon(item) {
      return this.collapsed && item.key === "nav.performance"
        ? "magnifier-bar-chart"
        : item.icon;
    },
    toggleNav() {
      this.collapsed = !this.collapsed;
      try { localStorage.setItem("sxp-nav-collapsed", this.collapsed ? "1" : "0"); }
      catch (e) { /* not worth failing the click over */ }
    },
  },
  template: `
    <header class="topnav">
      <div style="display:flex;align-items:center;gap:24px;">
        <button v-if="quizEnabled" type="button" class="topnav__logo-btn" aria-label="Open the Gold Standard quiz"
                @click="quizOpen = true">
          <img src="assets/logo-gyg.svg" alt="GetYourGuide" class="topnav__logo">
        </button>
        <img v-else src="assets/logo-gyg.svg" alt="GetYourGuide" class="topnav__logo">
      </div>
      <div class="topnav__right">
        <!-- English / Español, for suppliers listed with Spanish in
             data/suppliers.json. A SelectButton, the same control as the
             month toggle. -->
        <SelectButton v-if="bilingual" v-model="lang" :options="langOptions" optionLabel="label"
                      optionValue="value" :allowEmpty="false" class="sx-lang"
                      :aria-label="t('lang.aria')" />
        <SupplierSwitcher :suppliers="suppliers" :entry="entry"
                          :supplier-name="supplierName" @select="$emit('select', $event)" />
      </div>
    </header>

    <aside class="sidenav" :class="{ 'is-collapsed': collapsed }">
      <div class="sidenav__container">
        <div class="sidenav__top">
          <!-- Collapsed, the label is gone, so it becomes the tooltip and the
               accessible name. Performance takes the active treatment in that
               state because the page we are on is one of its children, which
               are themselves hidden. -->
          <button v-for="i in navTop" :key="i.key" class="sidenav__item" type="button"
                  :class="{ 'is-active': collapsed && i.key === 'nav.performance' }"
                  :title="collapsed ? t(i.key) : null"
                  :aria-label="collapsed ? t(i.key) : null">
            <img :src="'assets/icons/' + navIcon(i) + '.svg'" alt="" width="16" height="16">
            <span class="sidenav__label">{{ t(i.key) }}</span>
            <img v-if="i.chevron" class="sidenav__chev" src="assets/icons/chevron-down.svg"
                 alt="" width="16" height="16">
          </button>

          <div v-for="s in navSub" :key="s.key" class="sidenav__subwrap">
            <button class="sidenav__sub" :class="{ 'is-active': s.active }" type="button"
                    :aria-current="s.active ? 'page' : null">
              <span class="sidenav__label">{{ t(s.key) }}</span>
            </button>
          </div>

          <button v-for="i in navRest" :key="i.key" class="sidenav__item" type="button"
                  :title="collapsed ? t(i.key) : null"
                  :aria-label="collapsed ? t(i.key) : null">
            <img :src="'assets/icons/' + i.icon + '.svg'" alt="" width="16" height="16">
            <span class="sidenav__label">{{ t(i.key) }}</span>
          </button>
        </div>

        <div class="sidenav__bottom">
          <button class="sidenav__item" type="button" @click="toggleNav"
                  :aria-expanded="String(!collapsed)"
                  :title="collapsed ? t('nav.expandMenu') : null"
                  :aria-label="collapsed ? t('nav.expandMenu') : t('nav.collapseMenu')">
            <img :src="'assets/icons/arrow-' + (collapsed ? 'right' : 'left') + '.svg'"
                 alt="" width="16" height="16">
            <span class="sidenav__label">{{ t('nav.collapse') }}</span>
          </button>
        </div>
      </div>
    </aside>

    <main class="page-main" :class="{ 'is-nav-collapsed': collapsed }">
      <div class="page-inner">
        <slot></slot>
        <div style="height:60px;"></div>
      </div>
    </main>

    <StoryDates :suppliers="suppliers" :entry="entry" />

    <QuizDialog v-if="quizEnabled" v-model:visible="quizOpen" />


  `,
};

// ---------------------------------------------------------------
// Recommended action card — ported from the Supplier Portal
// ---------------------------------------------------------------
// supply-frontend: apps/supplier-portal-nuxt/components/pages/performance/
// recommended-actions/recommended-action-card.vue (+ the action button,
// recommended-action-action-button.vue). Replaces round 2's hand-rolled
// .sx-ra box (Melanie, 2026-11-20: "it's already built in the portal").
//
// Same structure: a PrimeVue Card; icon, then a text column, then the CTA in
// a wrapper that is flex: none so long copy can never squeeze it. Spacing
// follows Figma 2423:104676 rather than the portal's looser desktop margins
// (Melanie, 2026-11-20) — see .sx-rac in round2.css. Left out, for want of a backend: the dismiss button and form,
// eyebrow, footer/uplift tag, analytics, and the dialog actions.
export const RecommendedActionCard = {
  props: { title: String, body: Array, actionLabel: String },
  emits: ["button-click"],
  computed: { icons: () => ICONS },
  template: `
    <Card class="sx-rac" data-testid="recommended-action-card">
      <template #content>
        <div class="sx-rac__row">
          <div class="sx-rac__main">
            <span class="sx-rac__icon" v-html="icons.recAction"></span>
            <div class="sx-rac__text">
              <h3 class="sx-rac__title">{{ title }}</h3>
              <div>
                <p v-for="line in body" :key="line" class="sx-rac__body">{{ line }}</p>
              </div>
            </div>
          </div>
          <div class="sx-rac__action">
            <Button class="sx-rac__btn" :label="actionLabel"
                    @click="$emit('button-click')" />
          </div>
        </div>
      </template>
    </Card>
  `,
};

// ---------------------------------------------------------------
// Affected bookings by month — round 3, 2692:75766
// ---------------------------------------------------------------
// One series of navy bars, one per month of the activity's window, with a
// per-bar tooltip ("Sep 2026 / 10 bookings") on hover or keyboard focus.
// Hand-built from divs: round 2 dropped its chart module, and PrimeVue's
// Chart needs Chart.js, which is not vendored. The y-axis is linear — the
// node's 0/5/10/20/30/40 gridlines are unevenly spaced, which would distort
// bar heights. A visually hidden table carries the same numbers.
export const BookingChart = {
  props: { months: Array, total: Number },
  data: () => ({ hover: null }),
  computed: {
    max() { return Math.max(0, ...(this.months || []).map((m) => m.n)); },
    step() { const m = this.max; return m <= 5 ? 1 : m <= 10 ? 2 : m <= 25 ? 5 : 10; },
    top() { return Math.max(this.step * 2, Math.ceil(this.max / this.step) * this.step); },
    ticks() {
      const out = [];
      for (let v = this.top; v >= 0; v -= this.step) out.push(v);
      return out;
    },
  },
  methods: {
    pct(n) { return (n / this.top) * 100 + "%"; },
    bookings(n) { return t(n === 1 ? "dc.bookings.one" : "dc.bookings.many", { n }); },
  },
  template: `
    <div class="sx-bc">
      <h5 class="sx-dc__h sx-bc__h">{{ t('dc.affected') }}</h5>
      <p class="sx-bc__total">{{ total }}</p>
      <div class="sx-bc__chart" aria-hidden="true">
        <div class="sx-bc__grid">
          <div v-for="v in ticks" :key="v" class="sx-bc__tick" :style="{ bottom: pct(v) }">
            <span class="sx-bc__ylab">{{ v }}</span>
          </div>
        </div>
        <div class="sx-bc__bars">
          <div v-for="(m, i) in months" :key="m.key" class="sx-bc__col"
               @mouseenter="hover = i" @mouseleave="hover = null">
            <div v-if="m.n" class="sx-bc__bar" :style="{ height: pct(m.n) }"></div>
            <div v-if="hover === i" class="sx-bc__tip" :style="{ bottom: 'calc(' + pct(m.n) + ' + 8px)' }">
              <span class="sx-bc__tip-m">{{ m.full }}</span>
              <span class="sx-bc__tip-n">{{ bookings(m.n) }}</span>
            </div>
          </div>
        </div>
        <div class="sx-bc__months">
          <span v-for="m in months" :key="m.key">{{ m.label }}</span>
        </div>
      </div>
      <table class="sx-visually-hidden">
        <caption>{{ t('dc.affected') }}</caption>
        <tr v-for="m in months" :key="m.key"><th scope="row">{{ m.full }}</th><td>{{ bookings(m.n) }}</td></tr>
      </table>
    </div>
  `,
};

// ---------------------------------------------------------------
// Disruption breakdown
// ---------------------------------------------------------------
// A PrimeVue Accordion. Was .sx-dc — a <button> with aria-expanded, a hidden
// sibling panel and a click handler that toggled a class. The component brings
// the roles, the keyboard handling and the chevron with it.
//
// Booking counts ARE shown in round 3 ("3 bookings", Melanie 2026-12-04),
// replacing round 2's share of complaints. Round 2 had hidden them on
// 2026-11-20 because a count invites argument and may not sum to the rate
// above it; that risk is now accepted. The list stays ranked by count, and
// the top card still carries the "Most common complaint" Tag.
//
// The Tag goes on the first card only when it really is the most common: not
// when the top two are tied, and not when there is only one complaint, where
// "most common" would be vacuous.
// The "Affected bookings" chart (2692:75766) is built but hidden on every
// activity (Melanie, 2026-12-04). Flip to true to bring it back.
const SHOW_BOOKING_CHART = false;

export const DisruptionList = {
  components: { RecommendedActionCard, BookingChart },
  // noChip: T&S tag cards show booking counts but never the "Most common
  // complaint" Tag — they are not complaints (Melanie, 22 Dec 2026).
  props: { title: String, items: Array, catalogue: Object, noChip: Boolean },
  // Single-open, not `multiple`: opening one closes the rest (Melanie,
  // 2026-11-20). A tag card carries what you can do about it, so several open
  // at once is several competing instructions and a lot of scrolling past
  // them. All start closed (Melanie, 2026-12-15) — "See details" shows the
  // list, the supplier picks which card to open.
  // `reviewsFor` is the entry whose related reviews the dialog shows.
  data: () => ({ open: null, reviewsFor: null, vote: {} }),
  methods: {
    // Thumbs on a review: click again to clear. Local only.
    setVote(r, v) { this.vote = { ...this.vote, [r.booking_id]: this.vote[r.booking_id] === v ? null : v }; },
    meta(entry) { return (this.catalogue.tags && this.catalogue.tags[entry.tag]) || null; },
    // Falls back to the internal tag name only if the catalogue has no row —
    // better a visible internal string than a blank card.
    name(entry) { const m = this.meta(entry); return (m && m.name) || entry.tag; },
    desc(entry) { const m = this.meta(entry); return (m && m.description) || ""; },
    doList(entry) { const m = this.meta(entry); return (m && m.whatYouCanDo) || []; },
    resources(entry) { const m = this.meta(entry); return (m && m.resources) || []; },
    rec(entry) {
      const m = this.meta(entry);
      return m && m.recActionKey ? (this.catalogue.recActions || {})[m.recActionKey] : null;
    },
    // fillCount: the drawn "Address X reviews…" is this {count} placeholder.
    recTitle(entry) {
      const ra = this.rec(entry);
      // No count on the page, so none here either: round 1's fillCount()
      // fallback, "Address recent reviews…". One title already says
      // "{count} recent reviews", so collapse that first or it reads
      // "recent recent".
      return ra
        ? String(ra.title).replace(/\{count\}\s+recent\b/g, t("dc.recent")).replace(/\{count\}/g, t("dc.recent"))
        : "";
    },
    // Round 3 (Melanie, 2026-12-04): each complaint shows the number of
    // bookings it was flagged on, replacing round 2's share of the complaints
    // listed. Distinct bookings per tag. The counts need NOT sum to the
    // booking count behind the rate above: a booking can carry two tags, and
    // the tag table does not fully reconcile with the criteria table
    // (Split and Trogir's pickup list sums to 7 against 5).
    bookingsText(entry) {
      if (entry.count == null) return "";
      const I = window.SXP_I18N;
      return t(entry.count === 1 ? "dc.bookings.one" : "dc.bookings.many", { n: I.num(entry.count, 0, 0) });
    },
    isMostCommon(i) {
      const it = this.items || [];
      return !this.noChip && i === 0 && it.length > 1 && it[0].count > it[1].count;
    },
  },
  template: `
    <div class="sx-details">
      <h4 v-if="title" class="sx-details__h">{{ title }}</h4>
      <Accordion v-model:value="open" class="sx-acc">
        <AccordionPanel v-for="(entry, i) in items" :key="entry.tag" :value="String(i)">
          <AccordionHeader>
            <span class="sx-dc__text">
              <span class="sx-dc__name">{{ name(entry) }}</span>
              <span v-if="desc(entry)" class="sx-dc__desc">{{ desc(entry) }}</span>
            </span>
            <!-- severity="secondary", the preset's grey (Melanie, 2026-11-20) —
                 was contrast navy, which read as heavy as the earned badge. -->
            <Tag v-if="isMostCommon(i)" :value="t('dc.mostCommon')" severity="secondary" rounded class="sx-dc__count" />
            <span v-if="entry.count != null" class="sx-dc__share">{{ bookingsText(entry) }}</span>
          </AccordionHeader>
          <AccordionContent>
            <template v-if="doList(entry).length">
              <h5 class="sx-dc__h">{{ t('dc.whatYouCanDo') }}</h5>
              <ul class="sx-dc__list"><li v-for="r in doList(entry)" :key="r">{{ r }}</li></ul>
            </template>

            <RecommendedActionCard v-if="rec(entry)" :title="recTitle(entry)"
                                   :body="[rec(entry).description]"
                                   :action-label="rec(entry).buttonLabel || t('dc.takeAction')" />

            <template v-if="resources(entry).length">
              <h5 class="sx-dc__h">{{ t('dc.resources') }}</h5>
              <ul class="sx-dc__links">
                <li v-for="r in resources(entry)" :key="r.title">
                  <a v-if="r.url" :href="r.url" target="_blank" rel="noopener">
                    {{ r.title }}<span v-html="icons.external"></span>
                  </a>
                  <span v-else class="sx-dc__link--flat">
                    {{ r.title }}<span v-html="icons.external"></span>
                  </span>
                </li>
              </ul>
            </template>

            <!-- Hidden for now (Melanie, 2026-12-04): SHOW_BOOKING_CHART. -->
            <BookingChart v-if="SHOW_BOOKING_CHART && entry.monthly && entry.monthly.length"
                          :months="entry.monthly" :total="entry.count" />

            <!-- 2700:76750: a navy strip closing the card, only when a
                 review exists on one of this tag's bookings. The node says
                 nothing about where the button goes; it opens a dialog. -->
            <div v-if="entry.reviews && entry.reviews.length" class="sx-dc__reviews">
              <p class="sx-dc__reviews-text">{{ t('dc.reviews.prompt') }}</p>
              <Button outlined rounded class="sx-dc__reviews-btn" @click="reviewsFor = entry">
                <span class="p-button-label">{{ t('dc.reviews.button') }}</span>
                <span class="sx-btn-icon" v-html="icons.arrowRight"></span>
              </Button>
            </div>
          </AccordionContent>
        </AccordionPanel>
      </Accordion>

      <!-- 2700:77893. Own header (title = the complaint, close = the node's
           xmark), so PrimeVue's built-in header is off. Reply, Translate and
           Show details are drawn but inert, like Take action; the thumbs
           toggle locally and are not stored anywhere. -->
      <Dialog :visible="!!reviewsFor" @update:visible="(v) => { if (!v) reviewsFor = null; }"
              modal dismissable-mask :draggable="false" :show-header="false"
              class="sx-rv" :style="{ width: '875px', maxWidth: 'calc(100vw - 32px)' }">
        <template v-if="reviewsFor">
          <div class="sx-rv__head">
            <div class="sx-rv__headtext">
              <h2 class="sx-rv__title">{{ name(reviewsFor) }}</h2>
              <p class="sx-rv__sub">{{ t('dc.reviews.sub') }}</p>
            </div>
            <button type="button" class="sx-rv__close" :aria-label="t('dc.reviews.close')" @click="reviewsFor = null">
              <img src="assets/icons/xmark-compact.svg" alt="" width="24" height="24">
            </button>
          </div>
          <ul class="sx-rv__list">
            <!-- The pinned care note: shown when some of this complaint's
                 bookings were flagged outside a readable review. -->
            <li v-if="reviewsFor.careHidden > 0" class="sx-rv__card">
              <!-- No stars on the care note (Melanie, 2026-12-14): it has no
                   rating, and five grey stars read as a zero-star review. -->
              <div class="sx-rv__meta">
                <span class="sx-rv__who"><span class="sx-rv__avatar is-anon">G</span>{{ t('dc.reviews.anon') }}</span>
              </div>
              <p class="sx-rv__text">{{ t('dc.reviews.careNote') }}</p>
            </li>
            <li v-for="r in reviewsFor.reviews" :key="r.booking_id" class="sx-rv__card">
              <div class="sx-rv__meta">
                <span class="sx-rv__rating" role="img" :aria-label="t('dc.reviews.stars', { n: r.rating })">
                  <Rating :model-value="r.rating" readonly class="sx-rv__stars" aria-hidden="true">
                  <template #officon><svg class="sx-rv__off" viewBox="0 0 14 14" width="24" height="24" aria-hidden="true"><path d="M7 .9l1.9 3.85 4.25.62-3.08 3 .73 4.23L7 10.6l-3.8 2 .73-4.23-3.08-3 4.25-.62L7 .9z" fill="currentColor"/></svg></template>
                </Rating>
                  <span aria-hidden="true">{{ r.rating }}</span>
                </span>
                <span class="sx-rv__who"><span class="sx-rv__avatar">G</span>{{ r.country ? t('dc.reviews.travelerFrom', { country: r.country }) : t('dc.reviews.traveler') }}</span>
                <span class="sx-rv__date">{{ r.date }}</span>
              </div>
              <div>
                <p class="sx-rv__text" :lang="r.language">{{ r.comment }}</p>
                <div class="sx-rv__acts">
                  <button type="button" class="sx-rv__act"><img src="assets/icons/chat-bubble-dots.svg" alt="" width="19" height="19">{{ t('dc.reviews.reply') }}</button>
                  <button type="button" class="sx-rv__act"><img src="assets/icons/globe.svg" alt="" width="19" height="19">{{ t('dc.reviews.translate') }}</button>
                </div>
                <div class="sx-rv__activity">
                  <span class="sx-rv__tour"><img src="assets/icons/tickets.svg" alt="" width="24" height="24">{{ r.activity }}</span>
                  <button type="button" class="sx-rv__more">{{ t('dc.reviews.showDetails') }}<img src="assets/icons/chevron-down-blue.svg" alt="" width="24" height="24"></button>
                </div>
              </div>
              <!-- 3327:178042 (round 4) drops the "Does this review match the
                   above category?" thumbs. -->
            </li>
          </ul>
        </template>
      </Dialog>
    </div>
  `,
  computed: { icons: () => ICONS, SHOW_BOOKING_CHART: () => SHOW_BOOKING_CHART },
};

// ---------------------------------------------------------------
// One criterion row
// ---------------------------------------------------------------
export const CriterionRow = {
  components: { StatusIcon, DisruptionList },
  props: { row: Object, catalogue: Object },
  data: () => ({ showDetails: false }),
  computed: {
    failing() { return this.row.status === "not-met"; },
    // What "See details" opens: the complaint breakdown, or (cancellation
    // rate, 2827:129852) the cancelled bookings.
    cancellations() { return this.row.cancellations || []; },
    // T&S case rate (3060:112311): the cases behind the rate. Only on a
    // failing row — a passing T&S row has no tile and no toggle.
    tsCases() { return this.failing && this.row.tsCases ? this.row.tsCases : []; },
    tsSevereCases() { return this.failing && this.row.tsSevereCases ? this.row.tsSevereCases : []; },
    // T&S tags behind a tag-rate failure (2875:150879), failing rows only.
    tsTags() { return this.failing && this.row.tsTags ? this.row.tsTags : []; },
    hasDetails() { return this.tags.length > 0 || this.cancellations.length > 0 || this.tsCases.length > 0 || this.tsTags.length > 0 || this.tsSevereCases.length > 0; },
    // The failing variant REPLACES the description rather than appending to it
    // — the cancellation row's fail copy tells you what to do instead of
    // restating the rule.
    desc() {
      return this.failing && this.row.failDescription
        ? this.row.failDescription
        : this.row.description;
    },
    // `0%` is its own variant with no toggle, and a passing non-zero rate still
    // expands. So the gate is "is there a breakdown", never "is the rate
    // failing" — the only gate the data supports, since 94.3% of activities
    // with a non-zero rate have no tagged bookings at all.
    tags() { return this.row.disruptions || []; },
    // A description may carry one {email} placeholder (the review-manipulation
    // T&S row), rendered as a mailto link. Split here so the template stays
    // plain text either side of it.
    descParts() {
      const d = this.desc || "";
      const email = this.failing && this.row.failEmail;
      if (!email || !d.includes("{email}")) return null;
      const [before, after] = d.split("{email}");
      return { before, email, after };
    },
    icons: () => ICONS,
  },
  template: `
    <!-- The collapsed below-the-gate line (2827:130147 "Not enough
         reviews"): tertiary text, no icon, no metric. -->
    <div v-if="row.id === 'quality-blocked'" class="sx-row sx-row--blocked">
      <p class="sx-row__blocked">{{ row.label }}</p>
    </div>

    <div v-else class="sx-row" :class="{ 'is-failing': failing, 'is-locked': row.locked, ['is-locked--' + row.lockTone]: row.locked }">
      <!-- 120px tile (2827:129658): icon and number on one line, the bar
           ("4.60 minimum") beneath. -->
      <div class="sx-row__left">
        <div class="sx-row__status">
          <!-- Locked (below the review gate): the grey minus from 3125:60561,
               no value. -->
          <img v-if="row.locked" class="sx-row__minus" :src="'assets/icons/minus-' + (row.lockTone || 'secondary') + '.svg'" alt="" width="24" height="24">
          <template v-else>
            <StatusIcon :status="row.status" />
            <span v-if="row.metric" class="sx-row__value">{{ row.metric.value }}</span>
          </template>
        </div>
        <span v-if="row.metric && row.metric.sub" class="sx-row__criteria">{{ row.metric.sub }}</span>
      </div>

      <div class="sx-row__main">
        <p class="sx-row__label">{{ row.label }}</p>
        <p v-if="descParts" class="sx-row__desc">{{ descParts.before }}<a class="sx-row__email" :href="'mailto:' + descParts.email">{{ descParts.email }}</a>{{ descParts.after }}</p>
        <p v-else-if="desc" class="sx-row__desc">{{ desc }}</p>

        <!-- Areas for improvement, 2588:100101. Hand-written: nothing in the
             export backs it, so it renders only when a fixture supplies
             review_summary (today only Party Deck's pub crawl). Shown whether
             or not the rating passes. The related-reviews links have no
             destination yet. -->
        <div v-if="row.reviewSummary" class="sx-summary">
          <p class="sx-summary__h"><span class="sx-summary__icon" v-html="icons.sparkle"></span>{{ t('row.reviewSummary') }}</p>
          <div class="sx-summary__body">
            <p v-for="it in row.reviewSummary.items" :key="it.title">
              <strong>{{ it.title }}</strong> {{ it.text }}
              <a v-if="it.relatedReviews" class="sx-summary__link" href="#" @click.prevent>{{ t('row.reviewSummary.related', { n: it.relatedReviews }) }}</a>
            </p>
          </div>
          <p class="sx-summary__meta">{{ row.reviewSummary.meta }}</p>
        </div>

        <template v-if="hasDetails">
          <Button class="sx-see" variant="text" :label="t('row.seeDetails')"
                  :icon="'pi'" iconPos="right" :aria-expanded="String(showDetails)"
                  @click="showDetails = !showDetails">
            <template #icon>
              <svg class="sx-see__chev" :class="{ 'is-open': showDetails }" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </template>
          </Button>
          <DisruptionList v-if="showDetails && tags.length"
                          :title="row.disruptionsTitle || t('row.complaints.top')"
                          :items="tags" :catalogue="catalogue" />
          <!-- 2875:150879: the flagged T&S tags, no heading, no counts. -->
          <DisruptionList v-if="showDetails && tsTags.length" :items="tsTags" :catalogue="catalogue" no-chip />
          <!-- 3125:57765: the supplier's confirmed severe cases. -->
          <div v-if="showDetails && tsSevereCases.length" class="sx-cxl sx-tstable sx-tstable--severe">
            <DataTable :value="tsSevereCases" class="sx-cxl__table">
              <Column field="activity" :header="t('row.ts.activity')" />
              <Column field="caseNumber" :header="t('row.ts.caseNumber')" />
              <Column field="until" :header="t('row.ts.banUntil')" />
            </DataTable>
          </div>
          <!-- 3060:112311: Case number, Activity date. -->
          <div v-if="showDetails && tsCases.length" class="sx-cxl sx-tstable">
            <DataTable :value="tsCases" class="sx-cxl__table">
              <Column field="caseNumber" :header="t('row.ts.case')" />
              <Column field="travel" :header="t('row.cxl.date')" />
            </DataTable>
          </div>
          <!-- 2827:129852: "Cancelled bookings". The node's Booking
               reference column is left out — the fixtures are public. -->
          <div v-if="showDetails && cancellations.length" class="sx-cxl">
            <p class="sx-cxl__title">{{ t('row.cxl.title') }}</p>
            <DataTable :value="cancellations" class="sx-cxl__table">
              <Column field="travel" :header="t('row.cxl.date')" />
              <Column :header="t('row.cxl.pax')">
                <template #body="{ data }">{{ t(data.participants === 1 ? 'row.cxl.pax.one' : 'row.cxl.pax.many', { n: data.participants }) }}</template>
              </Column>
              <Column field="cancelled" :header="t('row.cxl.on')" />
            </DataTable>
          </div>
        </template>
      </div>

      <!-- Primary outlined, right of the text (2827:130122 "Collect more
           reviews", 2827:130138 "Contact us"). -->
      <Button v-if="row.cta && failing" class="sx-row__cta" outlined rounded
              :label="row.cta.label" />
    </div>
  `,
};

// ---------------------------------------------------------------
// One criteria section
// ---------------------------------------------------------------
// The rail is a bar across the TOP of each card (2423:103908), not round 1's
// per-row left-rail segments. Per section, so a mixed card takes the amber of
// its failing row — which is always its first row, since rows sort failing
// first.
export const SectionCard = {
  components: { CriterionRow },
  props: { section: Object, period: String, awardRange: String, catalogue: Object },
  computed: {
    failed() { return this.section.rows.some((r) => r.status === "not-met"); },
    // Round 3 (Melanie, 2026-12-04): a failing Operational standards card is
    // red, not amber — it makes the activity ineligible outright, and matches
    // the red chip (2120:32157) and the red banner (2162:10512) above it.
    critical() { return this.failed && this.section.id === "operational"; },
    blocked() { return this.section.rows.some((r) => r.id === "quality-blocked"); },
    // "Operational standards – 0 of 2 passing" (2827:130138). Not on Volume
    // standards, nor on the locked quality card.
    title() {
      const rows = this.section.rows;
      // Review standards (two rows, Dec 21) counts like the others.
      if ((this.section.id === "review-count" && rows.length < 2) || this.blocked) return this.section.title;
      // Round 4 (3125:60561): below the review gate the review card has no
      // count either, "Review standards", like the locked quality card.
      if (rows.some((r) => r.locked)) return this.section.title;
      return t("sec.passing", {
        title: this.section.title,
        n: rows.filter((r) => r.status === "met").length,
        total: rows.length,
      });
    },
    bookingsText() {
      const n = this.section.bookings;
      // The string brackets the part set bold ("[301 bookings]"), so it can
      // be split rather than rendered with v-html.
      const m = t(n === 1 ? "sec.bookings.one" : "sec.bookings.many",
        { n: window.SXP_I18N.num(n, 0, 0), range: this.awardRange }).match(/^(.*?)\[(.*?)\](.*)$/);
      return m ? { before: m[1], n: m[2], after: m[3] } : { before: "", n: "", after: "" };
    },
  },
  template: `
    <!-- 2827:129658: plain white cards — no coloured top bar any more. -->
    <Card class="sx-card" :class="{ 'is-failing': failed, 'is-critical': critical, 'is-locked': blocked }">
      <template #title>
        <div class="sx-card__head">
          <h3>{{ title }}</h3>
          <!-- A card with a booking base names it in place of the period
               (Melanie, 2026-12-08): "Based on 308 bookings from …". -->
          <span v-if="section.bookings != null" class="sx-card__period">{{ bookingsText.before }}<strong>{{ bookingsText.n }}</strong>{{ bookingsText.after }}</span>
          <span v-else class="sx-card__period">{{ period }}</span>
        </div>
      </template>
      <template #content>
        <div class="sx-card__rows">
          <!-- --row-i staggers the celebration's ticks within the card. -->
          <CriterionRow v-for="(row, j) in section.rows" :key="row.id" :row="row" :catalogue="catalogue"
                        :style="{ '--row-i': j }" />
        </div>
      </template>
    </Card>
  `,
};

// Banner test (Melanie, 18 Dec 2026): every banner hidden, to see whether
// the pages work without them. Covers the overview's supplier exclusion
// banner and the activity page's earned and failure banners. Set to true
// to bring them all back.
const SHOW_BANNERS = false;

// ---------------------------------------------------------------
// Supplier-level exclusion banner (overview), 2241:42264
// ---------------------------------------------------------------
// Red, no icon, Title 3 headline with the until-date, Body underneath.
export const ExclusionBanner = {
  props: { exclusion: Object },
  data: () => ({ show: SHOW_BANNERS }),
  template: `
    <Message v-if="show" severity="error" :closable="false" class="sx-banner sx-banner--fail sx-banner--critical">
      <p class="sx-banner__h">{{ exclusion.headline }}</p>
      <p class="sx-banner__b">{{ exclusion.body }}</p>
    </Message>
  `,
};

// ---------------------------------------------------------------
// The outcome banner
// ---------------------------------------------------------------
export const BadgeBanner = {
  // `current`: the activity page is showing an award already decided (This
  // month), not a preview of the next one.
  props: { badge: Object, tsExclusion: Boolean, current: Boolean },
  data: () => ({ show: SHOW_BANNERS }),
  computed: {
    // "December 31" (last day of the award month) and "January" (the month
    // of the next check), in the page's language.
    until() {
      const d = new Date(this.badge.awardIso + "T00:00:00Z");
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
      return last.toLocaleDateString(window.SXP_I18N.locale(), { month: "long", day: "numeric", timeZone: "UTC" });
    },
    // "January 1": the award date, without the year.
    awardDay() {
      return new Date(this.badge.awardIso + "T00:00:00Z")
        .toLocaleDateString(window.SXP_I18N.locale(), { month: "long", day: "numeric", timeZone: "UTC" });
    },
    nextMonth() {
      const d = new Date(this.badge.awardIso + "T00:00:00Z");
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))
        .toLocaleDateString(window.SXP_I18N.locale(), { month: "long", timeZone: "UTC" });
    },
  },
  template: `
    <!-- 3306:177435 "Badged banner · 1a" (Melanie, 22 Dec 2026, round 4):
         navy, the Gold Standard rosette tilted 6deg and spilling over the top
         and bottom edges, a white Title 2 headline and a Body line. Shown
         even while the other banners are hidden (SHOW_BANNERS). This month
         is 3306:177435 (in 3125:60123), Next month 3306:177454 (in
         3125:60210); same banner, different copy. -->
    <div v-if="badge.earned" class="sx-gold" role="status">
      <div class="sx-gold__rosette" aria-hidden="true">
        <span class="sx-gold__crop"><img src="assets/img/onboarding/gold-standard-rosette.png" alt=""></span>
      </div>
      <div class="sx-gold__copy">
        <template v-if="current">
          <p class="sx-gold__h">{{ t('banner.has.headline') }}</p>
          <p class="sx-gold__b">{{ t('banner.has.body', { until, next: nextMonth }) }}</p>
        </template>
        <!-- Next month, 3306:177454 (in 3125:60210). The node's "[January 1]"
             is a placeholder for the award date. -->
        <template v-else>
          <p class="sx-gold__h">{{ t('banner.next.headline') }}</p>
          <p class="sx-gold__b">{{ t('banner.next.body', { date: awardDay }) }}</p>
        </template>
      </div>
    </div>
    <template v-else-if="show">
    <!-- 2875:155749 (Melanie, 2026-12-15): one headline-only banner per
         failing standard, stacked — red for Operational, yellow for Quality.
         No icon. Copy and order come from criteria-model.js
         (badge.failBanners). The supplier exclusion is the one with a body. -->
    <div v-if="badge.failBanners.length" class="sx-banners">
      <Message v-for="(b, i) in badge.failBanners" :key="i"
               :severity="b.tone === 'critical' ? 'error' : 'warn'" :closable="false"
               class="sx-banner sx-banner--fail"
               :class="[b.tone === 'critical' ? 'sx-banner--critical' : 'sx-banner--warn', { 'sx-banner--single': !b.body }]">
        <p class="sx-banner__h">{{ b.headline }}</p>
        <p v-if="b.body" class="sx-banner__b">{{ b.body }}</p>
      </Message>
    </div>
    </template>
  `,
};
