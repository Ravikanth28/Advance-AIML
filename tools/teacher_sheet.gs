/* ═════════ U23ADT408 lab · teacher progress sheet (Google Apps Script) · version 2 ═════════
   Paste this whole file into Extensions → Apps Script of a Google Sheet, then deploy it as a Web app
   (Execute as: Me · Who has access: Anyone). Full steps: docs/TEACHER_SETUP.md.

   The lab sends one row per student (register number, name, section, topics done, % of every topic)
   into the tab called "Progress". The teacher page (teacher.html) reads the rows, and can delete rows, with the KEY below.
   KEY must be the same as the teacher PIN of the lab (2580 unless you changed it). */
const KEY = '2580';
const SHEET = 'Progress';
const TOPICS = 45;
const FIXED = 7;   // columns before T1: Register no, Name, Section, Topics done, Out of, Current topic, Last active

function sheet_(){
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh){
    sh = ss.insertSheet(SHEET, 0);
    const head = ['Register no', 'Name', 'Section', 'Topics done', 'Out of', 'Current topic', 'Last active'];
    for (let i = 1; i <= TOPICS; i++) head.push('T' + i + ' %');
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#e7f4f1');
    sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange('A:A').setNumberFormat('@');
  }
  tidy_(ss, sh);
  return sh;
}
/* keep "Progress" as the first tab, and remove the empty starter tab (Sheet1) so the data is the first thing you see */
function tidy_(ss, sh){
  if (sh.getIndex() !== 1){ ss.setActiveSheet(sh); ss.moveActiveSheet(1); }
  ss.getSheets().forEach(s => {
    if (s.getSheetId() !== sh.getSheetId() && /^(Sheet1|Sheet 1)$/.test(s.getName()) && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
}

/* a student's browser sends its progress here; the teacher page sends "delete" here */
function doPost(e){
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad data' }); }
  if (d.action === 'delete') return remove_(d);
  const reg = String(d.reg || '').toUpperCase().replace(/[^A-Z0-9\-\/]/g, '').slice(0, 20);
  if (reg.length < 3) return out_({ ok: false, error: 'no register number' });
  const clean = v => String(v || '').replace(/^[=+\-@]+/, '').slice(0, 60);   // text only: no formulas from students
  const num = (v, hi) => Math.max(0, Math.min(hi, Math.round(Number(v) || 0)));
  const pct = [];
  for (let i = 1; i <= TOPICS; i++){ const v = d.pct && d.pct[i]; pct.push(v === undefined || v === null ? '' : num(v, 100)); }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_(), width = FIXED + TOPICS;
    const hit = sh.getRange('A:A').createTextFinder(reg).matchEntireCell(true).findNext();
    let row = hit && hit.getRow() > 1 ? hit.getRow() : 0;
    let done = num(d.done, TOPICS);
    if (row){   // the same student on another computer: keep the best of both
      const old = sh.getRange(row, 1, 1, width).getValues()[0];
      done = Math.max(done, Number(old[3]) || 0);
      for (let i = 0; i < TOPICS; i++){ const o = old[FIXED + i]; if (o !== '' && (pct[i] === '' || Number(o) > pct[i])) pct[i] = Number(o); }
    } else row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, width).setValues([[reg, clean(d.name), clean(d.sec).toUpperCase(), done, num(d.of, TOPICS), d.cur ? num(d.cur, TOPICS) : '', new Date()].concat(pct)]);
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}

/* teacher page: delete the rows of the given register numbers (needs the KEY) */
function remove_(d){
  if (String(d.key || '') !== KEY) return out_({ ok: false, error: 'wrong key' });
  const want = new Set((d.regs || []).map(r => String(r).toUpperCase()));
  if (!want.size) return out_({ ok: true, deleted: 0 });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let n = 0;
  try {
    const sh = sheet_(), last = sh.getLastRow();
    if (last > 1){
      const regs = sh.getRange(2, 1, last - 1, 1).getValues();
      for (let i = regs.length - 1; i >= 0; i--) if (want.has(String(regs[i][0]).toUpperCase())){ sh.deleteRow(i + 2); n++; }
    }
  } finally { lock.releaseLock(); }
  return out_({ ok: true, deleted: n });
}

/* the teacher page reads every row (needs the KEY) */
function doGet(e){
  if (String((e.parameter || {}).key || '') !== KEY) return out_({ ok: false, error: 'wrong key' });
  const sh = sheet_(), v = sh.getDataRange().getValues(); v.shift();
  const rows = v.filter(r => r[0]).map(r => ({
    reg: String(r[0]), name: String(r[1]), sec: String(r[2]), done: Number(r[3]) || 0, of: Number(r[4]) || 0, cur: r[5],
    last: r[6] instanceof Date ? r[6].toISOString() : String(r[6]), pct: r.slice(FIXED, FIXED + TOPICS),
  }));
  return out_({ ok: true, version: 2, url: SpreadsheetApp.getActiveSpreadsheet().getUrl() + '#gid=' + sh.getSheetId(), rows });
}

function out_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
