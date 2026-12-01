/**
 * Child as Avenger - Google Sheet backend.
 * Paste into Extensions > Apps Script of your Drive sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Access: Anyone).
 */
var SPREADSHEET_ID = '';        // leave empty if this script is opened from the sheet itself
var SHEET_NAME = 'Avengers';    // tab is created automatically
var HEADERS = ['timestamp', 'name', 'goal', 'squad', 'mark', 'color'];
var SQUADS = ['vision', 'jarvis', 'builder', 'shield'];

function sheet_() {
  var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}
function clean_(v, max) { return String(v || '').replace(/[<>]/g, '').trim().slice(0, max); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var r = JSON.parse(e.postData.contents);
    var name = clean_(r.n, 30), goal = clean_(r.g, 60);
    if (!name || !goal) return out_({ ok: false, error: 'name and goal are required' });
    var squad = SQUADS.indexOf(r.p) > -1 ? r.p : 'builder';
    var mark = Math.min(85, Math.max(1, parseInt(r.m, 10) || 1));
    var color = Math.min(5, Math.max(0, parseInt(r.c, 10) || 0));
    lock.waitLock(10000);
    var sh = sheet_();
    var n = sh.getLastRow() - 1;
    var rows = n > 0 ? sh.getRange(2, 2, n, 2).getValues() : [];
    var dup = rows.some(function (x) { return x[0] === name && x[1] === goal; });
    if (!dup) sh.appendRow([new Date(), name, goal, squad, mark, color]);
    return out_({ ok: true, duplicate: dup });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() {
  var sh = sheet_();
  var n = sh.getLastRow() - 1;
  var v = n > 0 ? sh.getRange(2, 1, n, 6).getValues() : [];
  return out_(v.map(function (x) { return { n: x[1], g: x[2], p: x[3], m: x[4], c: x[5] }; }));
}
