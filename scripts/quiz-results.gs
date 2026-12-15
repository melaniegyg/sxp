/**
 * Gold Standard quiz → Google Sheet (round 3, v3/js/quiz.js).
 *
 * Setup, once:
 *   1. Create a Google Sheet. Extensions → Apps Script.
 *   2. Replace the editor's contents with this file. Save.
 *   3. Deploy → New deployment → type "Web app".
 *      Execute as: Me.  Who has access: Anyone.
 *   4. Copy the web app URL (ends in /exec) into RESULTS_URL in v3/js/quiz.js.
 *
 * Each finished quiz appends one row to a "Results" tab: time, score, and
 * for every question the answer picked and whether it was right. Anonymous —
 * nothing identifies the person.
 *
 * "Anyone" access means anyone holding the URL can add rows. The URL sits in
 * public JS, so treat the sheet as a casual tally, not a record.
 *
 * Changed the questions? The header row is written only when the tab is
 * empty — clear or rename the tab so it is rewritten.
 */
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName("Results") || ss.insertSheet("Results");

  if (sh.getLastRow() === 0) {
    var head = ["Time", "Score", "Out of"];
    d.answers.forEach(function (a, i) {
      head.push("Q" + (i + 1) + ": " + a.question, "Q" + (i + 1) + " correct");
    });
    sh.appendRow(head);
    sh.setFrozenRows(1);
  }

  var row = [new Date(), d.score, d.total];
  d.answers.forEach(function (a) { row.push(a.answer, a.correct ? "Yes" : "No"); });
  sh.appendRow(row);

  return ContentService.createTextOutput("ok");
}
