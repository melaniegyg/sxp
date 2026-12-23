// ============================================================
// SXP ROUND 2 — every supplier-facing string, in English and Spanish
//
// Added 2026-11-20 so Taller Andaluz de Cocina can see the whole experience
// in Spanish. The Spanish is a DRAFT written by Claude for the prototype, not
// approved localisation copy — a reviewer should only ever need to edit this
// file (plus data/defect-catalogue.es.json for the complaint cards).
//
// Conventions in the Spanish:
//   - Peninsular Spanish (the supplier is in Seville), informal "tú".
//   - "Gold Standard" stays in English: it is the badge's brand name
//     (renamed from "Excellent Experience", Melanie 2026-12-14, 2818:126085).
//   - Activity titles are NOT translated (Melanie, 2026-11-20). They come
//     from the data, not from here.
//
// Classic script, loaded after Vue and before criteria-model.js, so both the
// model (a classic script) and the Vue templates (via the global `t`) read it.
//
// Language: `?lang=es` asks for Spanish; supplier-data.js grants it only if
// the supplier's entry in data/suppliers.json lists "es" in `languages`.
// ============================================================
(function (global) {
  "use strict";

  const STRINGS = {
    en: {
      // --- Shell -------------------------------------------------
      "nav.home": "Home",
      "nav.create": "Create",
      "nav.manage": "Manage",
      "nav.bookings": "Bookings",
      "nav.performance": "Performance",
      "nav.overview": "Overview",
      "nav.excellence": "Gold Standard program",
      "nav.reviews": "Reviews",
      "nav.finance": "Finance",
      "nav.collapse": "Collapse",
      "nav.collapseMenu": "Collapse menu",
      "nav.expandMenu": "Expand menu",
      "help": "Help",
      "switcher.aria": "Switch supplier",
      "lang.aria": "Language",
      "lang.en": "English",
      "lang.es": "Español",
      "activities.one": "{n} activity",
      "activities.many": "{n} activities",

      // --- Shared ------------------------------------------------
      "months.this": "This month",
      "months.next": "Next month",
      "period.checked": "Period checked: {range}",
      "list.and": " and ",
      "doc.title": "{name} — Gold Standard program",

      // --- Overview ----------------------------------------------
      "ov.badge": "Gold Standard",
      "ov.title": "Gold Standard program",
      "ov.lede":
        "The Gold Standard badge celebrates the best activities on our marketplace where the activity provider has consistently delivered a professional, high-standard experience for our customers.",
      "ov.crit.title": "Program criteria",
      "ov.crit.sub": "Calculated every month based on the last 6 months",
      "ov.learnMore": "Learn more",
      "ov.crit.reviews.d": "At least 50 reviews",
      "ov.crit.operational.d": "24-hour cancellation and no safety issues",
      "ov.crit.quality.d": "Rating and complaint rates within range",
      // Standards drawer, opened by Learn more (Melanie, 18 Dec 2026).
      // Copy reviewed with the ui-copy skill; title, T&S line and footnote
      // were Melanie's picks.
      "std.intro": "On the 1st of every month, we check each activity against 3 standards, based on its last 6 months. Activities that meet all 3 get the badge for that month.",
      "std.reviews": "At least 50 new reviews",
      "std.cancel": "Required",
      "std.ts": "No severe cases and no repeated investigations",
      "std.rating": "{v} or higher",
      "std.max": "{v} or lower",
      "std.pickup": "{v} or lower, if your activity includes pickup",
      "std.note": "The minimum rating can be higher, depending on your activity’s destination.",
      "std.close": "Close",
      "ov.badgeStatus": "Badge status",
      "ov.filter.status": "Filter by badge status",
      "ov.filter.statusPh": "Select status",
      "ov.filter.product": "Filter by product",
      "ov.filter.productPh": "All products",
      "ov.filter.badge": "Badge status",
      "ov.filter.badgePh": "All statuses",
      "ov.col.product": "Product",
      "ov.col.status": "Badge status",
      "ov.col.reason": "Reason",
      "ov.viewDetails": "View details",
      "ov.empty": "No activities match these filters.",
      "ov.notInProgram": "Not in the program",
      "ov.reasonAria": "Why is this activity not in the program?",
      // Onboarding, 2818:126085 (Melanie, 2026-12-14). Copy verbatim from
      // the takeover and readiness frames; the "Missing:" reasons and the
      // count line are generalised from the node's two examples.
      "ob.eyebrow": "Launching January 2027",
      "ob.title": "Announcing the Gold Standard program",
      "ob.intro": "On the 1st of each month, activities that meet our standards get the Gold Standard badge for that month. The following month, we check again.",
      "ob.how1.t": "Assessed each month",
      "ob.how1.d": "We check each activity against 3 different standards.",
      "ob.how2.t": "Based on the last 6 months",
      "ob.how2.d": "So one bad week won’t cost you the badge.",
      "ob.how3.t": "Shown for the whole month",
      "ob.how3.d": "Travelers see it on your activity until the next check.",
      "ob.cta": "See where your activities stand",
      "ob.skip": "Skip",
      "ob.ready.title": "Here’s where your activities stand",
      "ob.ready.sub": "Based on the last 6 months of bookings: {range}",
      "ob.ready.reviews.d": "At least 50 new reviews in the last 6 months",
      "ob.ready.count": "{n} of {total} activities",
      "ob.closest.title": "Where to start",
      "ob.closest.sub.one": "This activity meets every standard but one.",
      "ob.closest.sub.many": "These activities meet every standard but one.",
      "ob.missing": "Missing: {section}. {reason}",
      "ob.why.reviews": "{n} of 50 reviews so far.",
      "ob.why.cancellation": "Cancellation policy is stricter than 24 hours.",
      "ob.why.ts": "A trust and safety issue was found.",
      "ob.why.rating": "Rating is below the bar.",
      "ob.why.complaints": "Complaint rate is above the bar.",
      "ob.why.pickup": "Pickup issue rate is above the bar.",
      "ob.why.cxl": "Cancellation rate is above the bar.",
      "ob.go": "Go to all my activities",
      "ineligible.reason": "Only guided tours and experiences are eligible for the program at this time",
      "ineligible.tip": "Think this activity should qualify? Contact Customer Care and we’ll check it for you",
      "exclusion.headline":
        "Due to review manipulation, your activities are not eligible for the program until {date}",
      "exclusion.body":
        "Your supplier account has been flagged due to evidence you have engaged in behavior that goes against our review policy. Reviews must reflect the experience of genuine customers and must not be influenced or manipulated in any way. As a result, your activities are excluded from the program for now.",

      // --- Chips -------------------------------------------------
      "chip.excellence": "Gold Standard",
      "chip.reviews": "Review count not met",
      "chip.operations": "Operational standards not met",
      "chip.quality": "Quality standards not met",
      // Two-month overview, 3060:110882 (English only, no es strings).
      "mchip.ts": "Trust & safety issue",
      "mchip.operations": "Cancellation policy not passing",
      "mchip.ops": "Operations not passing",
      "mchip.reviews": "Reviews not passing",
      "mchip.quality": "Quality not passing",
      "tip.earned.this": "Earned the badge for {month}",
      "tip.earned.next": "On track for the badge in {month}",
      "tip.meetsAll": "Meets all 3 standards.",
      "tip.miss.this": "Why it didn’t get the badge for {month}",
      "tip.miss.next": "What’s keeping it from the {month} badge",
      "tip.reviews": "{n} received ({min} minimum)",
      // Round 4 story mode: no threshold numbers on screen.
      "tip.reviewsMore": "{n} received, {more} more needed",
      "tip.rating": "Average rating",
      "tip.policy": "Not offered",
      "tip.tsSevere": "Confirmed severe case",
      "tip.tsCases": "Repeated investigated cases",
      "tip.tsFlags": "Issues flagged by customers",
      "tip.tsSupplier": "Confirmed cases across your activities",
      "tip.tsIssue": "Trust and safety issue",
      // Two-month table, Dec 21 (3125:59975, 3125:63693).
      "months.rangeTip": "Based on {range}",
      "ov.notIncluded": "Not included",
      "ov.notIncluded.d": "Only guided tours are considered for the Gold Standard badge",
      "ov.crit2.sub": "Assessed every month based on the last 6 months",
      "ov.crit2.reviews.d": "Minimum number and average rating",
      "ov.crit2.quality.d": "Low complaints and cancellations by you",
      "std2.intro": "On the 1st of each month, we check every activity against three criteria using its last six months of data. Meet all three to earn the badge for that month.",
      "std2.min": "{v} minimum",
      "std2.max": "{v} maximum",
      "std2.pickup": "{v} maximum, if your activity includes pickup",
      "std2.ts.desc": "We track complaints and reviews related to serious issues across all your activities",
      "std2.rating.desc": "The average star rating from customer reviews for this activity",
      "std2.faq": "See FAQs",
      "tip.gate": "Quality is checked once the activity has {min} reviews.",

      // --- Activity page -----------------------------------------
      "act.back": "Back",
      "act.tab.overview": "Performance overview",
      "act.tab.excellence": "Gold Standard program",
      "act.tab.competitor": "Competitor report",
      // 3125:60561 / 3125:60123 (round 4): "Badge status".
      "act.status": "Badge status",

      // --- Promo (This month) ------------------------------------
      "promo.title": "Get rewarded for your excellence!",
      "promo.desc":
        "Your activity is being evaluated on the last 6 months of performance data (Jul 1 – Dec 31). Badges are awarded Jan 1, then reassessed every month after that.",
      "promo.cta": "Check your status",
      "promo.months": "JUL,AUG,SEP,OCT,NOV,DEC",
      "promo.today": "{m} 1",
      "promo.awardDate": "JAN 1",
      "promo.awarded": "Badges awarded",
      "promo.evaluated": "What your activity will be evaluated on",
      "promo.crit.reviews": "At least 50 reviews",
      "promo.crit.operational": "24-hour cancellation policy & trust and safety check",
      "promo.crit.quality": "Rating and complaint rate",
      "promo.tracking": "Tracking since Jul 1",
      "promo.benefits": "Benefits",
      "promo.b1.t": "Get booked with confidence",
      "promo.b1.d": "The badge puts your commitment to quality front and center for travelers",
      "promo.b2.t": "Be seen by more customers",
      "promo.b2.d": "Show up higher in search results and get featured in more emails to travelers",
      "promo.b3.t": "Become the easy choice",
      "promo.b3.d": "When listings look alike, this badge is what sets you apart from competitors",

      // --- Sections and rows -------------------------------------
      "sec.review-count": "Review count",
      "sec.volume": "Volume standards",
      "sec.reviewStd": "Review standards",
      "sec.operational": "Operational standards",
      "sec.quality": "Quality standards",
      "sec.bookings.one": "Based on [{n} booking] from {range}",
      "sec.bookings.many": "Based on [{n} bookings] from {range}",
      "act.bookings.one": "[{n} booking] from {range}",
      "act.bookings.many": "[{n} bookings] from {range}",
      "row.reviews.label": "Review count",
      "row.reviews.desc": "This minimum gives us enough evidence to understand the quality of your activity",
      "row.reviews.cta": "Collect more reviews",
      "row.reviews.reason": "too few reviews",
      "row.cancel.label": "{h}-hour free cancellation",
      "row.cancel.desc": "Our standard policy ensures the most flexibility for travelers",
      "row.cancel.fail":
        "Contact your Account Manager or customer care in order to change the cancellation policy on your activity to 24 hours",
      "row.cancel.cta": "Contact us",
      "row.cancel.reason": "its cancellation policy",
      "row.ts.label": "Trust and safety",
      "row.ts.desc": "We track complaints and reviews related to serious issues across all your activities",
      "row.ts.failManipulation":
        "This activity is not eligible for the badge because your account has been flagged for review manipulation. Search for messages from {email} in your emails to find more details.",
      "row.ts.failSevere":
        "This activity is not eligible for the badge because it has a severe trust and safety case confirmed in the last 6 months.",
      "row.ts.failSevereUntil":
        "This activity is not eligible for the badge because it has a severe trust and safety case confirmed in the last 6 months. From {date} it will be eligible again.",
      // Round 4: the ban comes from the supplier clause of rule A (two
      // confirmed severe cases across the supplier), with none on this
      // activity. Draft copy, not yet reviewed (Claude, 22 Dec 2026).
      // 3125:57765 (round 4): supplier-wide severe cases, one date for all.
      "row.ts.failSupplierSevere":
        "As you have multiple confirmed severe Trust & Safety cases, all your activities are excluded from the program until {date}.",
      "row.ts.activity": "Activity",
      "row.ts.caseNumber": "Case Number",
      "row.ts.banUntil": "Ban effective until",
      // 3125:57372: the overview banner for the same state.
      "banner.supplierSevere.h": "Due to trust and safety issues, your activities are not eligible for the badge until {date}",
      "banner.supplierSevere.b":
        "We track complaints and reviews related to serious trust and safety issues across all your activities. As you have multiple severe cases confirmed in the last 6 months, all your activities are excluded from receiving the badge for now.",
      "row.ts.failSevereSupplierUntil":
        "This activity is not eligible for the badge because severe trust and safety cases were confirmed across your activities in the last 6 months. From {date} it will be eligible again.",
      "row.ts.failTagRate":
        "This activity is not eligible for the badge because it has a pattern of trust and safety investigations from the last 6 months.",
      // Tag-rate failure, 2875:150879 (Melanie, 18 Dec 2026).
      "row.ts.failTagFlags":
        "This activity is not eligible for the badge because it has a pattern of trust and safety issues being flagged in reviews and customer care contacts.",
      "row.ts.reason": "a trust and safety issue",
      "row.rating.label": "Rating",
      "row.rating.label2": "Review rating",
      "row.rating.desc":
        "The average star rating from customer reviews for this activity from the last 6 months",
      "row.rating.reason": "its rating",
      "row.complaints.label": "Complaints",
      "row.complaints.desc":
        "The percentage of bookings with at least one general complaint flagged in a review or customer care contact",
      "row.complaints.reason": "complaints",
      "row.complaints.top": "Top complaints for this activity",
      "row.pickup.label": "Pickup issues",
      "row.pickup.desc":
        "Bookings with at least one pickup issue flagged in a review or customer contact",
      "row.pickup.reason": "pickup issues",
      "row.pickup.top": "Top pickup issues for this activity",
      // Components -- Dec 14, 2827:129658.
      "row.min": "{v} minimum",
      "row.max": "{v} maximum",
      // Round 4 story mode: counts in place of the bar.
      "row.ofBookings": "{n} of {total} bookings",
      "row.reviews.more": "{n} more needed",
      "story.label": "Story date",
      "sec.passing": "{title} – {n} of {total} passing",
      "row.cxl.label": "Cancellation rate",
      "row.cxl.desc": "Your supplier cancellation rate (non-force majeure) is the percentage of bookings that were canceled by you due to logistical or operational reasons.",
      "row.cxl.reason": "cancellations",
      "row.cxl.title": "Cancelled bookings",
      "row.cxl.date": "Activity date",
      "row.ts.case": "Case number",
      "row.cxl.pax": "Participants",
      "row.cxl.on": "Cancelled on",
      "row.cxl.pax.one": "{n} participant",
      "row.cxl.pax.many": "{n} participants",
      "dc.bookings.one": "{n} booking",
      "dc.bookings.many": "{n} bookings",
      "dc.affected": "Affected bookings",
      // 2700:76750, verbatim. The dialog strings have no node yet.
      "dc.reviews.prompt": "Take a look at what travelers have said to help you improve",
      "dc.reviews.button": "See related reviews",
      // 2700:77893, verbatim (except Yes/No/Close, which are aria labels).
      "dc.reviews.sub": "These are the reviews that were tagged as related to this topic and contributed to your criteria score.",
      "dc.reviews.anon": "Anonymous GetYourGuide traveler",
      // 3327:178042 (round 4): "may also come".
      "dc.reviews.careNote": "Complaints for this metric may also come from customer care contacts which can not be surfaced to you to protect traveler safety.",
      "dc.reviews.traveler": "GetYourGuide traveler",
      // 3327:178042: the reviewer's country after the name.
      "dc.reviews.travelerFrom": "GetYourGuide traveler - {country}",
      "dc.reviews.stars": "{n} out of 5 stars",
      "dc.reviews.reply": "Reply",
      "dc.reviews.translate": "Translate",
      "dc.reviews.showDetails": "Show details",
      "dc.reviews.match": "Does this review match the above category?",
      "dc.reviews.yes": "Yes, it matches",
      "dc.reviews.no": "No, it doesn’t match",
      "dc.reviews.close": "Close",
      "row.blocked": "Quality metrics are unlocked after {n} new reviews",
      "row.criteria": "Criteria:",
      "row.seeDetails": "See details",
      "row.hideDetails": "Hide details",
      "row.reviewSummary": "Areas for improvement",
      "row.reviewSummary.related": "See {n} related reviews",

      // --- Complaint cards (chrome; card copy is in the catalogue) -
      "dc.mostCommon": "Most common complaint",
      "dc.whatYouCanDo": "What you can do",
      "dc.resources": "Resources",
      "dc.takeAction": "Take action",
      "dc.recent": "recent",

      // --- Banners -----------------------------------------------
      // 3306:177435 (round 4): the award already decided, on This month.
      "banner.has.headline": "Nice work! This activity has the Gold Standard badge",
      "banner.has.body": "Travelers see it on your activity until {until}. We check again on {next} 1st.",
      // 3306:177454 (round 4): Next month, a preview of the coming award.
      "banner.next.headline": "Nice work! This activity is on track to receive the Gold Standard badge next month",
      "banner.next.body": "As long as you continue to meet the 3 standards below, your activity will be awarded the badge on {date}",
      "banner.earned.headline": "Nice work! This activity will receive a Gold Standard badge in {month}",
      "banner.earned.body": "As long as you continue to meet all the criteria below, the badge will be awarded on",
      "banner.excluded.headline": "This activity does not meet the operational standards to be eligible for the program",
      "banner.excluded.body":
        "This activity is not eligible for the badge because your supplier account has been flagged for review manipulation.",
      // 2162:10512, verbatim.
      "banner.tsSevere.headline": "Due to trust and safety issues, your activity is not eligible for the program until {date}",
      "banner.tsSevere.headlineNoDate": "Due to trust and safety issues, your activity is not eligible for the program",
      "banner.tsTagRate.headline": "This activity does not meet the operational standards to be eligible for the program",
      "banner.tsTagRate.body":
        "This activity is not eligible for the badge because it has a pattern of trust and safety investigations from the last 6 months.",
      "banner.reviews.headline": "This activity does not have enough reviews to be eligible for the program",
      "banner.reviews.body": "This activity is not eligible for the badge because it doesn’t have {n} reviews in last 6 months.",
      "banner.fail.headline.review-count": "This activity does not meet the review count to be awarded the badge",
      "banner.fail.headline.operational": "This activity does not meet the operational standards to be awarded the badge",
      "banner.fail.headline.quality": "This activity does not meet the quality standards to be awarded the badge",
      "banner.fail.headline.ineligible": "This activity does not meet the operational standards to be eligible for the program",
      "banner.fail.body.one":
        "This activity doesn't meet the criteria due to {reasons}. See that section below to find out how to improve.",
      "banner.fail.body.many":
        "This activity doesn't meet the criteria due to {reasons}. See those sections below to find out how to improve.",
      "banner.tsExclusion": " This is a Trust & Safety exclusion and applies across your activities.",

      // --- Password gate -----------------------------------------
      "gate.title": "Protected preview",
      "gate.desc": "Enter the password to view this prototype.",
      "gate.placeholder": "Password",
      "gate.enter": "Enter",
      "gate.error": "Incorrect password. Try again.",

      // --- PrimeVue's own labels ---------------------------------
      "pv.empty": "No available options",
      "pv.emptyFilter": "No results found",
    },

    es: {
      "nav.home": "Inicio",
      "nav.create": "Crear",
      "nav.manage": "Gestionar",
      "nav.bookings": "Reservas",
      "nav.performance": "Rendimiento",
      "nav.overview": "Resumen",
      "nav.excellence": "Programa Gold Standard",
      "nav.reviews": "Reseñas",
      "nav.finance": "Finanzas",
      "nav.collapse": "Contraer",
      "nav.collapseMenu": "Contraer menú",
      "nav.expandMenu": "Expandir menú",
      "help": "Ayuda",
      "switcher.aria": "Cambiar de proveedor",
      "lang.aria": "Idioma",
      "lang.en": "English",
      "lang.es": "Español",
      "activities.one": "{n} actividad",
      "activities.many": "{n} actividades",

      "months.this": "Este mes",
      "months.next": "Próximo mes",
      "period.checked": "Periodo revisado: {range}",
      "list.and": " y ",
      "doc.title": "{name} — Programa Gold Standard",

      "ov.badge": "Gold Standard",
      "ov.title": "Programa Gold Standard",
      "ov.lede":
        "La insignia Gold Standard reconoce las mejores actividades de nuestro marketplace: aquellas en las que el proveedor ha ofrecido de forma constante una experiencia profesional y de gran calidad a nuestros clientes.",
      "ov.crit.title": "Criterios del programa",
      "ov.crit.sub": "Se calculan cada mes a partir de los últimos 6 meses",
      "ov.learnMore": "Más información",
      "ov.crit.reviews.d": "Al menos 50 reseñas nuevas en este periodo",
      "ov.crit.operational.d": "Cancelación con 24 horas de antelación y sin incidentes de seguridad",
      "ov.crit.quality.d": "Valoración alta de los clientes y pocas quejas",
      "ov.badgeStatus": "Estado de la insignia",
      "ov.filter.status": "Filtrar por estado",
      "ov.filter.statusPh": "Selecciona un estado",
      "ov.filter.product": "Filtrar por producto",
      "ov.filter.productPh": "Todos los productos",
      "ov.col.product": "Producto",
      "ov.col.status": "Estado de la insignia",
      "ov.col.reason": "Motivo",
      "ov.viewDetails": "Ver detalles",
      "ov.empty": "Ninguna actividad coincide con estos filtros.",
      "ov.notInProgram": "Fuera del programa",
      "ov.reasonAria": "¿Por qué esta actividad no está en el programa?",
      "ob.eyebrow": "Lanzamiento en enero de 2027",
      "ob.title": "Presentamos la nueva insignia Gold Standard",
      "ob.intro": "El día 1 de cada mes, las actividades que cumplen nuestros estándares reciben la insignia Gold Standard para ese mes. Al mes siguiente, volvemos a comprobarlo.",
      "ob.how1.t": "El día 1 de cada mes",
      "ob.how1.d": "Revisamos cada actividad según 3 estándares.",
      "ob.how2.t": "Según tus últimos 6 meses",
      "ob.how2.d": "Así, una mala semana no te hará perder la insignia.",
      "ob.how3.t": "Visible todo el mes",
      "ob.how3.d": "Los viajeros la ven en tu actividad hasta la siguiente revisión.",
      "ob.cta": "Mira cómo están tus actividades",
      "ob.skip": "Omitir",
      "ob.ready.title": "Así están tus actividades",
      "ob.ready.sub": "Según las reservas de los últimos 6 meses: {range}",
      "ob.ready.reviews.d": "Al menos 50 reseñas nuevas en los últimos 6 meses",
      "ob.ready.count": "{n} de {total} actividades",
      "ob.closest.title": "Por dónde empezar",
      "ob.closest.sub.one": "Esta actividad cumple todos los estándares menos uno.",
      "ob.closest.sub.many": "Estas actividades cumplen todos los estándares menos uno.",
      "ob.missing": "Falta: {section}. {reason}",
      "ob.why.reviews": "{n} de 50 reseñas por ahora.",
      "ob.why.cancellation": "La política de cancelación es más estricta que 24 horas.",
      "ob.why.ts": "Se ha detectado un problema de confianza y seguridad.",
      "ob.why.rating": "La valoración está por debajo del mínimo.",
      "ob.why.complaints": "La tasa de quejas supera el máximo.",
      "ob.why.pickup": "La tasa de problemas de recogida supera el máximo.",
      "ob.why.cxl": "La tasa de cancelación supera el máximo.",
      "ob.go": "Ir a todas mis actividades",
      "ineligible.reason": "Por ahora, solo los tours guiados y las experiencias pueden participar en el programa",
      "ineligible.tip": "¿Crees que esta actividad debería participar? Contacta con atención al cliente y lo revisaremos",
      "exclusion.headline":
        "Debido a la manipulación de reseñas, tus actividades no pueden participar en el programa hasta el {date}",
      "exclusion.body":
        "Tu cuenta de proveedor ha sido marcada porque hay indicios de que has incurrido en conductas contrarias a nuestra política de reseñas. Las reseñas deben reflejar la experiencia de clientes reales y no pueden estar influidas ni manipuladas de ninguna manera. Por este motivo, tus actividades quedan excluidas del programa por ahora.",

      "chip.excellence": "Gold Standard",
      "chip.reviews": "Número de reseñas: no cumple",
      "chip.operations": "Estándares operativos: no cumple",
      "chip.quality": "Estándares de calidad: no cumple",

      "act.back": "Volver",
      "act.tab.overview": "Resumen de rendimiento",
      "act.tab.excellence": "Programa Gold Standard",
      "act.tab.competitor": "Informe de la competencia",
      "act.status": "Estado en el programa Gold Standard",

      "promo.title": "¡Tu excelencia tiene recompensa!",
      "promo.desc":
        "Tu actividad se está evaluando con los datos de rendimiento de los últimos 6 meses (1 jul – 31 dic). Las insignias se otorgan el 1 de enero y, a partir de entonces, se revisan cada mes.",
      "promo.cta": "Consulta tu estado",
      "promo.months": "JUL,AGO,SEP,OCT,NOV,DIC",
      "promo.today": "1 {m}",
      "promo.awardDate": "1 ENE",
      "promo.awarded": "Entrega de insignias",
      "promo.evaluated": "En qué se evaluará tu actividad",
      "promo.crit.reviews": "Al menos 50 reseñas",
      "promo.crit.operational": "Política de cancelación de 24 horas y control de confianza y seguridad",
      "promo.crit.quality": "Valoración y tasa de quejas",
      "promo.tracking": "En seguimiento desde el 1 jul",
      "promo.benefits": "Ventajas",
      "promo.b1.t": "Consigue reservas con confianza",
      "promo.b1.d": "La insignia pone tu compromiso con la calidad en primer plano para los viajeros",
      "promo.b2.t": "Llega a más clientes",
      "promo.b2.d": "Aparece más arriba en los resultados de búsqueda y en más correos electrónicos a viajeros",
      "promo.b3.t": "Conviértete en la opción evidente",
      "promo.b3.d": "Cuando los anuncios se parecen, esta insignia te distingue de la competencia",

      "sec.review-count": "Número de reseñas",
      "sec.volume": "Estándares de volumen",
      "sec.operational": "Estándares operativos",
      "sec.quality": "Estándares de calidad",
      "sec.bookings.one": "Basado en [{n} reserva] del {range}",
      "sec.bookings.many": "Basado en [{n} reservas] del {range}",
      "row.reviews.label": "Número de reseñas",
      "row.reviews.desc": "Este mínimo nos da información suficiente para valorar la calidad de tu actividad",
      "row.reviews.cta": "Conseguir más reseñas",
      "row.reviews.reason": "que tiene pocas reseñas",
      "row.cancel.label": "Cancelación gratuita hasta {h} horas antes",
      "row.cancel.desc": "Nuestra política estándar ofrece la máxima flexibilidad a los viajeros",
      "row.cancel.fail":
        "Contacta con tu gestor de cuenta o con atención al cliente para cambiar la política de cancelación de tu actividad a 24 horas",
      "row.cancel.cta": "Contáctanos",
      "row.cancel.reason": "su política de cancelación",
      "row.ts.label": "Confianza y seguridad",
      "row.ts.desc":
        "Hacemos un seguimiento de las quejas y reseñas relacionadas con incidentes graves en todas tus actividades",
      "row.ts.failManipulation":
        "Esta actividad no puede optar a la insignia porque tu cuenta ha sido marcada por manipulación de reseñas. Busca en tu correo los mensajes de {email} para obtener más información.",
      "row.ts.failSevere":
        "Esta actividad no puede optar a la insignia porque tiene un caso grave de confianza y seguridad confirmado en los últimos 6 meses.",
      "row.ts.failSevereUntil":
        "Esta actividad no puede optar a la insignia porque tiene un caso grave de confianza y seguridad confirmado en los últimos 6 meses. A partir del {date} podrá volver a optar.",
      "row.ts.failTagRate":
        "Esta actividad no puede optar a la insignia porque presenta un patrón de investigaciones de confianza y seguridad en los últimos 6 meses.",
      "row.ts.reason": "un problema de confianza y seguridad",
      "row.rating.label": "Valoración",
      "row.rating.desc":
        "La valoración media de las reseñas de los clientes para esta actividad en los últimos 6 meses",
      "row.rating.reason": "su valoración",
      "row.complaints.label": "Quejas",
      "row.complaints.desc":
        "El porcentaje de reservas con al menos una queja general registrada en una reseña o en un contacto con atención al cliente",
      "row.complaints.reason": "las quejas",
      "row.complaints.top": "Principales quejas sobre esta actividad",
      "row.pickup.label": "Problemas de recogida",
      "row.pickup.desc":
        "Las reservas con al menos un problema de recogida registrado en una reseña o en un contacto con el cliente",
      "row.pickup.reason": "los problemas de recogida",
      "row.pickup.top": "Principales problemas de recogida en esta actividad",
      "row.min": "{v} mínimo",
      "row.max": "{v} máximo",
      "sec.passing": "{title} – {n} de {total} cumplidos",
      "row.cxl.label": "Tasa de cancelación",
      "row.cxl.desc": "Tu tasa de cancelación como proveedor (sin causa de fuerza mayor) es el porcentaje de reservas que cancelaste por motivos logísticos u operativos.",
      "row.cxl.reason": "las cancelaciones",
      "row.cxl.title": "Reservas canceladas",
      "row.cxl.date": "Fecha de la actividad",
      "row.cxl.pax": "Participantes",
      "row.cxl.on": "Cancelada el",
      "row.cxl.pax.one": "{n} participante",
      "row.cxl.pax.many": "{n} participantes",
      "dc.bookings.one": "{n} reserva",
      "dc.bookings.many": "{n} reservas",
      "dc.affected": "Reservas afectadas",
      "dc.reviews.prompt": "Echa un vistazo a lo que han dicho los viajeros para ayudarte a mejorar",
      "dc.reviews.button": "Ver reseñas relacionadas",
      "dc.reviews.sub": "Estas son las reseñas que se han relacionado con este tema y que han contado para tu puntuación en este criterio.",
      "dc.reviews.anon": "Viajero anónimo de GetYourGuide",
      "dc.reviews.careNote": "Las quejas de esta métrica también proceden de contactos con atención al cliente, que no podemos mostrarte para proteger la seguridad de los viajeros.",
      "dc.reviews.traveler": "Viajero de GetYourGuide",
      "dc.reviews.stars": "{n} de 5 estrellas",
      "dc.reviews.reply": "Responder",
      "dc.reviews.translate": "Traducir",
      "dc.reviews.showDetails": "Mostrar detalles",
      "dc.reviews.match": "¿Esta reseña corresponde a la categoría anterior?",
      "dc.reviews.yes": "Sí, corresponde",
      "dc.reviews.no": "No, no corresponde",
      "dc.reviews.close": "Cerrar",
      "row.blocked": "Las métricas de calidad se desbloquean con {n} reseñas nuevas",
      "row.criteria": "Criterios:",
      "row.seeDetails": "Ver detalles",
      "row.hideDetails": "Ocultar detalles",
      "row.reviewSummary": "Aspectos a mejorar",
      "row.reviewSummary.related": "Ver {n} reseñas relacionadas",

      "dc.mostCommon": "Queja más frecuente",
      "dc.whatYouCanDo": "Qué puedes hacer",
      "dc.resources": "Recursos (en inglés)",
      "dc.takeAction": "Tomar medidas",
      "dc.recent": "recientes",

      "banner.earned.headline": "¡Buen trabajo! Esta actividad recibirá la insignia Gold Standard en {month}",
      "banner.earned.body": "Siempre que sigas cumpliendo todos los criterios que aparecen a continuación, la insignia se otorgará el",
      "banner.excluded.headline": "Esta actividad no cumple los estándares operativos para participar en el programa",
      "banner.excluded.body":
        "Esta actividad no puede optar a la insignia porque tu cuenta de proveedor ha sido marcada por manipulación de reseñas.",
      "banner.tsSevere.headline": "Por problemas de confianza y seguridad, tu actividad no puede participar en el programa hasta el {date}",
      "banner.tsSevere.headlineNoDate": "Por problemas de confianza y seguridad, tu actividad no puede participar en el programa",
      "banner.tsTagRate.headline": "Esta actividad no cumple los estándares operativos para participar en el programa",
      "banner.tsTagRate.body":
        "Esta actividad no puede optar a la insignia porque presenta un patrón de investigaciones de confianza y seguridad en los últimos 6 meses.",
      "banner.reviews.headline": "Esta actividad no tiene suficientes reseñas para participar en el programa",
      "banner.reviews.body": "Esta actividad no puede optar a la insignia porque no tiene {n} reseñas en los últimos 6 meses.",
      "banner.fail.headline.review-count": "Esta actividad no alcanza el número de reseñas necesario para recibir la insignia",
      "banner.fail.headline.operational": "Esta actividad no cumple los estándares operativos para recibir la insignia",
      "banner.fail.headline.quality": "Esta actividad no cumple los estándares de calidad para recibir la insignia",
      "banner.fail.body.one":
        "Esta actividad no cumple los criterios debido a {reasons}. Consulta esa sección más abajo para saber cómo mejorar.",
      "banner.fail.body.many":
        "Esta actividad no cumple los criterios debido a {reasons}. Consulta esas secciones más abajo para saber cómo mejorar.",
      "banner.tsExclusion": " Se trata de una exclusión de confianza y seguridad y afecta a todas tus actividades.",

      "gate.title": "Vista previa protegida",
      "gate.desc": "Introduce la contraseña para ver este prototipo.",
      "gate.placeholder": "Contraseña",
      "gate.enter": "Entrar",
      "gate.error": "Contraseña incorrecta. Inténtalo de nuevo.",

      "pv.empty": "No hay opciones disponibles",
      "pv.emptyFilter": "No se han encontrado resultados",
    },
  };

  const requested = new URLSearchParams(location.search).get("lang") === "es" ? "es" : "en";

  // Reactive, so Vue templates re-render when the toggle flips. Starts on the
  // requested language to avoid an English flash; supplier-data.js drops it
  // back to English if the supplier has no Spanish.
  const state = global.Vue.reactive({ lang: requested });

  function t(key, vars) {
    const table = STRINGS[state.lang] || STRINGS.en;
    let s = table[key];
    if (s == null) s = STRINGS.en[key];
    if (s == null) {
      console.warn("[sxp] missing string " + key);
      return key;
    }
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }

  const locale = () => (state.lang === "es" ? "es-ES" : "en-US");

  // Numbers and percentages: "2.2%" in English, "2,2 %" in Spanish.
  function num(n, minDigits, maxDigits) {
    return new Intl.NumberFormat(locale(), {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits,
    }).format(n);
  }
  const pctSuffix = () => (state.lang === "es" ? " %" : "%");

  function setLang(lang) {
    state.lang = lang === "es" ? "es" : "en";
    document.documentElement.lang = state.lang;
  }
  setLang(requested);

  global.SXP_I18N = { state, requested, t, locale, num, pctSuffix, setLang, STRINGS };
})(window);
