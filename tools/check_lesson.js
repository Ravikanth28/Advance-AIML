/* Checks one lesson file without a browser:  node tools/check_lesson.js lessons/<file>.js [jobs.json]
   1. loads it with stub helpers, 2. checks the structure and that every part has its Thanglish,
   3. writes jobs.json for tools/runjobs.py (examples run, solutions pass, starters fail, predict answers match).
   Then:  python tools/runjobs.py jobs.json      (needs Python 3 with numpy/pandas/matplotlib for those examples) */
const fs = require('fs');
global.LESSONS = []; global.R = String.raw; global.esc = s => String(s);
global.tex = () => ''; global.L2 = (a, b) => b ? `<span class="en">${a}</span><span class="tg">${b}</span>` : a;
global.TG_PH = {}; global.MK = {}; global.document = undefined;
eval(fs.readFileSync(process.argv[2], 'utf8'));
const L = LESSONS[LESSONS.length - 1], probs = [], warn = [];
const need = (ok, msg) => { if (!ok) probs.push(msg); };
const hasTg = h => typeof h === 'string' && h.includes('class="tg"');
need(Number.isInteger(L.num), 'num missing');
['title', 'sub', 'co', 'k'].forEach(k => need(L[k], k + ' missing'));
need((L.formulas || []).length >= 3, 'formulas: at least 3');
need((L.slides || []).length >= 10, 'slides: at least 10');
(L.slides || []).forEach((s, i) => {
  const n = `slide ${i + 1} "${s.t}"`;
  need(s.k && s.t && s.b, n + ': k, t, b required');
  const hasAnim = /data-anim=/.test(s.b);
  need(s.tb || hasAnim || hasTg(s.b), n + ': no Thanglish body (tb), and b has no L2s text');
  if (hasAnim){ const a = s.b.match(/data-anim="(\w+)"/)[1]; need(L.anims && typeof L.anims[a] === 'function', n + ': anim "' + a + '" not in anims'); }
  if (s.help){
    need(s.help.tg, n + ': help.tg missing');
    if (s.help.steps && s.help.tg) need((s.help.tg.steps || []).length === s.help.steps.length, n + `: help.tg.steps ${(s.help.tg.steps || []).length} ≠ steps ${s.help.steps.length}`);
  } else warn.push(n + ': no help (Explain the maths)');
  if (s.derive) need(s.derive.tg && s.derive.tg.steps.length === s.derive.steps.length, n + ': derive.tg steps missing or wrong count');
  if (s.check) need(s.check.tg && s.check.tg.q && s.check.tg.why && s.check.tg.hint && Number.isInteger(s.check.ans) && s.check.ans < s.check.opts.length, n + ': check incomplete');
});
need(L.slides && L.slides[0] && /real life/i.test(L.slides[0].k), 'slide 1 must be the "Real life first" story slide');
need(L.slides && L.slides.some(s => /Maths ↔ code/.test(s.k)), 'a "Maths ↔ code" bridge slide is required');
need((L.slides || []).filter(s => s.check).length >= 6, 'at least 6 slides with a quick check');
need(Object.keys(L.anims || {}).length >= 3, 'at least 3 animations');
need((L.mathlab || []).length >= 4, 'mathlab: at least 4 tools');
(L.mathlab || []).forEach((w, i) => { need(w.intro && w.intro.tg && w.say_tg && typeof w.widget === 'function', `mathlab ${i + 1}: intro.tg, say_tg and widget required`); });
need((L.examples || []).length >= 4, 'examples: at least 4');
(L.examples || []).forEach((e, i) => {
  const n = `example ${i + 1}`;
  need(e.code && e.say && e.say_tg, n + ': code, say, say_tg required');
  need(e.vars && e.vars_tg && e.vars_tg.length === e.vars.length, n + ': vars and vars_tg (same length) required');
  need(e.help && e.help.tg && e.help.steps && e.help.tg.steps && e.help.tg.steps.length === e.help.steps.length, n + ': help with tg.steps of the same length required');
});
need((L.predict || []).length >= 5, 'predict: at least 5');
(L.predict || []).forEach((q, i) => need(q.why_tg && q.opts.includes(q.ans), `predict ${i + 1}: why_tg, ans in opts`));
need((L.numeric || []).length >= 6, 'numeric: at least 6');
(L.numeric || []).forEach((q, i) => need(q.tg && q.tg.q && q.tg.hint && q.tg.answer && (q.tg.steps || []).length === (q.steps || []).length && Number.isFinite(q.ans), `numeric ${i + 1}: tg {q, hint, steps, answer} and a numeric ans`));
need((L.fill || []).length >= 3, 'fill: at least 3');
(L.fill || []).forEach((f, i) => need(f.tg && f.tg.steps.length === f.steps.length && f.tg.hints.length === f.steps.length && f.steps.every(s => Number.isFinite(s.ans) && s.hint), `fill ${i + 1}: steps with ans and hint, tg steps and hints`));
need((L.tryit || []).length >= 6, 'tryit: at least 6');
need((L.tryit || []).some(t => t.label === 'Project'), 'tryit: a final "Project" task is required');
(L.tryit || []).forEach((t, i) => need(t.tg && t.tg.task && t.tg.hint && t.sol && t.starter && t.tests.length >= 2, `tryit ${i + 1}: tg {task, hint, plan}, sol, starter, ≥ 2 tests`));
/* 🐞 Bug hunt (optional, at most one, always the LAST task so saved progress keeps its place):
   the starter runs but is wrong, nothing in it points at the bug, and the fix changes 1–2 lines */
const bugs = (L.tryit || []).map((t, i) => [t, i]).filter(([t]) => t.label === 'Bug hunt');
need(bugs.length <= 1, 'tryit: at most one Bug hunt');
bugs.forEach(([t, i]) => {
  const tag = `bug hunt (tryit ${i + 1})`, norm = s => s.trim().replace(/\s+#.*$/, '');
  const lines = s => s.split('\n').map(norm).filter(Boolean), A = lines(t.starter), B = lines(t.sol);
  const changed = [...B.filter(x => !A.includes(x)), ...A.filter(x => !B.includes(x))];   // a replaced line counts 2, a deleted or added line 1
  need(i === L.tryit.length - 1, `${tag}: must be the last task`);
  need(t.title && t.story && t.why && t.tg && t.tg.story && t.tg.why && t.tg.plan, `${tag}: title, story, why, tg {story, why, plan}`);
  need(t.tests.length >= 3, `${tag}: at least 3 tests`);
  need(!/bug|wrong|fix|mistake|error/i.test(t.starter), `${tag}: the starter must not point at the bug (no "bug", "wrong", "fix" … in it)`);
  need(changed.length >= 1 && changed.length <= 4, `${tag}: the fix should change 1–2 lines (now ${changed.length} lines differ)`);
});
need((L.alerts || []).length >= 4, 'alerts: at least 4 topic-specific mistake rules');
need(L.bridge, 'L.bridge (maths ↔ code table) required');
need(L.exam && L.exam.partA.length >= 20 && L.exam.partB.length >= 10, 'exam: 20 part A and 10 part B');
if (L.exam) [...L.exam.partA, ...L.exam.partB].forEach((q, i) => need(q.tg && q.tg.q && q.tg.a && q.co && q.k, `exam q${i + 1}: tg {q, a}, co, k`));
/* jobs for runjobs.py */
const jobs = [], T = x => typeof x[1] === 'string' ? { py: x[1] } : { re: (x[1].flags.includes('i') ? '(?i)' : '') + x[1].source };
(L.examples || []).forEach((e, i) => jobs.push({ name: 'example' + (i + 1), code: e.code, input: e.input || '' }));
(L.tryit || []).forEach((t, i) => {
  const groups = {};
  t.tests.forEach(x => { const inp = x[2] !== undefined ? x[2] : (t.input || ''); (groups[inp] = groups[inp] || []).push(T(x)); });
  Object.entries(groups).forEach(([inp, ts], k) => {
    jobs.push({ name: `tryit${i + 1}-sol${k ? '-in' + k : ''}`, code: t.sol, input: inp, tests: ts });
    jobs.push({ name: `tryit${i + 1}-starter${k ? '-in' + k : ''}`, code: t.starter, input: inp, tests: ts, mustFail: true });
  });
});
(L.predict || []).forEach((q, i) => jobs.push({ name: 'predict' + (i + 1), code: q.code, input: '', expect: q.ans, opts: q.opts }));
fs.writeFileSync(process.argv[3] || 'jobs.json', JSON.stringify(jobs));
console.log(`Topic ${L.num}: ${L.title} — slides ${L.slides.length}, anims ${Object.keys(L.anims || {}).length}, mathlab ${(L.mathlab || []).length}, examples ${(L.examples || []).length}, predict ${(L.predict || []).length}, numeric ${(L.numeric || []).length}, fill ${(L.fill || []).length}, tryit ${(L.tryit || []).length}, exam ${L.exam ? L.exam.partA.length + '+' + L.exam.partB.length : 0}; ${jobs.length} program jobs written`);
warn.forEach(w => console.log('note:', w));
if (probs.length){ console.log(`\n${probs.length} PROBLEM(S):`); probs.forEach(p => console.log(' ✗', p)); process.exit(1); }
console.log('structure OK');
