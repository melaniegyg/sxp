// ============================================================
// DESIGN-TEAM QUIZ — opened from the G logo, top left
// ============================================================
// Melanie, 2026-12-15: a short quiz for presenting the prototype to
// the design team. Not supplier-facing: AppShell hides it on ?supplier links.
// English only — it is for an internal audience.
//
// Edit the questions here. Each has options, the index of the correct one,
// and the explanation shown once an answer is picked.
import { confettiRain } from "./confetti.js";

// Results go to a Google Sheet through an Apps Script web app (Melanie,
// 2026-12-15; setup in scripts/quiz-results.gs). Paste the deployment's /exec
// URL here; while it is empty nothing is sent. Anonymous: score and picks only.
const RESULTS_URL = "https://script.google.com/macros/s/AKfycbzW-zXXoYPE-y_VKugqKu8iTiOhNZbLxnqhswNM-GGfpdAvxKx1Zxoyzfoa3amq0xh5/exec";

function sendResults(payload) {
  if (!RESULTS_URL) return;
  // text/plain keeps it a "simple" request (no CORS preflight, which Apps
  // Script can't answer); no-cors because we never read the reply.
  fetch(RESULTS_URL, {
    method: "POST", mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  }).catch(() => { /* a lost result shouldn't break the quiz */ });
}

const QUESTIONS = [
  {
    q: "To be awarded the January badge, an activity has to have a minimum of how many reviews?",
    options: ["10 reviews", "25 reviews", "50 reviews", "100 reviews"],
    correct: 2,
    why: "50 new reviews, from bookings in the assessment period (July 1 – December 31 for January). Below that, we can’t judge an activity’s quality, so its quality metrics stay locked.",
  },
  {
    q: "If a supplier receives a negative review in May, will that affect their eligibility for the January badge?",
    options: ["Yes", "No"],
    correct: 1,
    why: "No. The January badge is assessed on July 1 – December 31, so a review from May falls outside the period. It would count towards an earlier badge month, not January.",
  },
  {
    q: "How are complaints calculated?",
    options: [
      "Based on customer reviews",
      "Based on reviews and customer care contacts",
      "Based on bookings with refunds",
    ],
    correct: 1,
    why: "It’s the share of bookings with at least one complaint flagged in a review or a customer care contact. Some come only from customer care, which is why suppliers can’t always see a review behind them.",
  },
];

export const QuizDialog = {
  props: { visible: Boolean },
  emits: ["update:visible"],
  data: () => ({ step: 0, picked: null, score: 0, picks: [] }),
  computed: {
    questions: () => QUESTIONS,
    done() { return this.step >= QUESTIONS.length; },
    cur() { return QUESTIONS[this.step]; },
    answered() { return this.picked !== null; },
    right() { return this.answered && this.picked === this.cur.correct; },
    perfect() { return this.score === QUESTIONS.length; },
  },
  watch: {
    visible(v) { if (v) this.reset(); },
  },
  methods: {
    reset() { this.step = 0; this.picked = null; this.score = 0; this.picks = []; },
    pick(i) {
      if (this.answered) return;
      this.picked = i;
      this.picks.push(i);
      if (i === this.cur.correct) this.score++;
    },
    next() {
      this.step++;
      this.picked = null;
      if (this.done) {
        sendResults({
          score: this.score, total: QUESTIONS.length,
          answers: QUESTIONS.map((q, n) => ({
            question: q.q, answer: q.options[this.picks[n]], correct: this.picks[n] === q.correct,
          })),
        });
      }
      if (this.done && this.perfect &&
          !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        setTimeout(() => confettiRain({ perBurst: 5, duration: 2200 }), 150);
      }
    },
    close() { this.$emit("update:visible", false); },
    optClass(i) {
      if (!this.answered) return null;
      if (i === this.cur.correct) return "is-correct";
      if (i === this.picked) return "is-wrong";
      return "is-dim";
    },
  },
  template: `
    <Dialog :visible="visible" @update:visible="$emit('update:visible', $event)" modal
            :show-header="false" :draggable="false" class="sx-quiz">
      <!-- Full-screen takeover (Melanie, 2026-12-15): the dialog fills the
           viewport and the quiz sits centred in a 720px column. -->
      <div class="sx-quiz__inner">
      <div class="sx-quiz__top">
        <span class="sx-quiz__step">{{ done ? 'Results' : 'Question ' + (step + 1) + ' of ' + questions.length }}</span>
        <button type="button" class="sx-quiz__close" aria-label="Close" @click="close">
          <img src="assets/icons/xmark-compact.svg" alt="" width="24" height="24">
        </button>
      </div>

      <template v-if="!done">
        <h2 class="sx-quiz__q">{{ cur.q }}</h2>
        <div class="sx-quiz__opts" role="group" :aria-label="cur.q">
          <button v-for="(o, i) in cur.options" :key="i" type="button" class="sx-quiz__opt"
                  :class="optClass(i)" :disabled="answered" @click="pick(i)">
            <span>{{ o }}</span>
            <span v-if="answered && i === cur.correct" class="sx-quiz__mark" aria-hidden="true">✓</span>
            <span v-else-if="answered && i === picked" class="sx-quiz__mark" aria-hidden="true">✕</span>
          </button>
        </div>
        <div v-if="answered" class="sx-quiz__why" :class="right ? 'is-right' : 'is-wrong'" role="status">
          <p class="sx-quiz__verdict">{{ right ? 'Correct!' : 'Not quite.' }}</p>
          <p>{{ cur.why }}</p>
        </div>
        <div class="sx-quiz__actions">
          <Button rounded :disabled="!answered" @click="next"
                  :label="step === questions.length - 1 ? 'See results' : 'Next question'" />
        </div>
      </template>

      <template v-else>
        <h2 class="sx-quiz__q">You got {{ score }} of {{ questions.length }}</h2>
        <p class="sx-quiz__sum">{{ perfect ? 'Gold Standard knowledge. 🏅' : 'Have another look at the criteria and try again.' }}</p>
        <div class="sx-quiz__actions">
          <Button rounded outlined label="Try again" @click="reset" />
          <Button rounded label="Close" @click="close" />
        </div>
      </template>
      </div>
    </Dialog>
  `,
};
