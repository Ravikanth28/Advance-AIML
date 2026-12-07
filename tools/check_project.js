/* Checks the unit projects without a browser:  node tools/check_project.js [u0 u1 …] [--jobs jobs.json]
   1. Structure: English + Thanglish for every text, quiz answers in range, the COURSE.projects entry (n = stages + 1),
      starter and solution both split into header + one block per stage with the same header (the same data),
      and the prelude only creates names that start with _k_ (so it cannot overwrite the student's functions).
   2. Writes jobs for tools/runjobs.py, the same checks the browser runs ("✓ Check all stages"):
      - partial files: header + solution stages 1..k + starter stages k+1..S, for k = 0..S.
        Stages ≤ k must pass and stages > k must fail: each finished stage earns its ✓ on its own
        (k = 0 is the starter, where everything fails; k = S is the solution, where everything passes).
      - every typical mistake in pj.wrongs ([stage, block]) must fail that stage.
   Then:  python tools/runjobs.py jobs.json */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const COURSE = eval(fs.readFileSync(path.join(root, 'js/course.js'), 'utf8') + ';COURSE');
global.PROJECTS = [];
const args = process.argv.slice(2), ji = args.indexOf('--jobs'), outFile = ji >= 0 ? args.splice(ji, 2)[1] : 'jobs.json';
const ids = args.length ? args : COURSE.projects.map(m => m.id);
const blocks = code => { const out = [[]]; code.split('\n').forEach(l => { if (/^# =+ Stage \d+/.test(l)) out.push([]); out[out.length - 1].push(l); }); return out.map(b => b.join('\n')); };   // same as js/project.js
const probs = [], jobs = [];
const need = (ok, msg) => { if (!ok) probs.push(msg); };
const pair = a => Array.isArray(a) && a.length === 2 && a.every(s => typeof s === 'string' && s.trim() && !/undefined|NaN|\$\{/.test(s));

for (const id of ids){
  const m = COURSE.projects.find(p => p.id === id);
  if (!m){ probs.push(`${id}: not in COURSE.projects`); continue; }
  const file = path.join(root, 'projects', id + '.js');
  if (!fs.existsSync(file)){ probs.push(`${id}: projects/${id}.js missing`); continue; }
  eval(fs.readFileSync(file, 'utf8'));
  const pj = PROJECTS.find(p => p.id === id), tag = `Project ${id}`;
  if (!pj){ probs.push(`${tag}: the file does not push id '${id}'`); continue; }
  const S = pj.stages.length;
  ['title', 'sub', 'story', 'done'].forEach(k => need(pair(pj[k]), `${tag}: ${k} needs [en, tg]`));
  need(m.n === S + 1, `${tag}: COURSE.projects n is ${m.n}, but ${S} stages + quiz = ${S + 1}`);
  need(Number.isInteger(m.after) && COURSE.list.some(t => t.num === m.after), `${tag}: after = ${m.after} is not a topic`);
  pj.stages.forEach((s, i) => {
    const t = `${tag} stage ${i + 1}`;
    ['title', 'task', 'hint'].forEach(k => need(pair(s[k]), `${t}: ${k} needs [en, tg]`));
    need(typeof s.short === 'string' || pair(s.short), `${t}: short missing`);
    need(s.tests.length >= 2 && s.tests.every(x => typeof x[0] === 'string' && x[0].trim() && typeof x[1] === 'string'), `${t}: at least 2 tests, each [label, python expression]`);
  });
  need(pj.quiz.length >= 3, `${tag}: at least 3 quiz questions`);
  pj.quiz.forEach((x, i) => {
    const t = `${tag} quiz ${i + 1}`;
    need(pair(x.q) && pair(x.why), `${t}: q and why need [en, tg]`);
    need(x.opts.length === 3 && x.opts.every(pair), `${t}: 3 options, each [en, tg]`);
    need(Number.isInteger(x.ans) && x.ans >= 0 && x.ans < x.opts.length, `${t}: ans out of range`);
  });
  need(new Set(pj.quiz.map(x => x.ans)).size > 1, `${tag}: every quiz answer is in the same place`);
  (pj.alerts || []).forEach((a, i) => need((a.code instanceof RegExp || a.err instanceof RegExp) && a.en && a.tg, `${tag} alert ${i + 1}: needs a code or err regex, en and tg`));
  const sb = blocks(pj.starter), ob = blocks(pj.sol);
  need(sb.length === S + 1 && ob.length === S + 1, `${tag}: starter has ${sb.length - 1} stage blocks, solution ${ob.length - 1}, stages ${S}`);
  need(sb[0] === ob[0], `${tag}: starter and solution headers differ (the data must be the same)`);
  for (let k = 1; k <= S; k++) need(new RegExp(`^# =+ Stage ${k}:`).test(sb[k] || '') && new RegExp(`^# =+ Stage ${k}:`).test(ob[k] || ''), `${tag}: block ${k} does not start with "# ===== Stage ${k}:"`);
  (pj.prelude || '').split('\n').forEach(l => {
    let names = [];
    if (/^def /.test(l)) names = [l.match(/^def\s+(\w+)/)[1]];
    else if (/^import /.test(l)) names = /\bas\s+(\w+)\s*$/.test(l) ? [l.match(/\bas\s+(\w+)\s*$/)[1]] : ['(import without "as _k_…")'];
    else if (/^from /.test(l)) names = l.replace(/^from\s+\S+\s+import\s+/, '').split(',').map(s => (s.match(/\bas\s+(\w+)/) || [, '(' + s.trim() + ' without "as _k_…")'])[1]);
    else if (/^[A-Za-z_][\w\s,]*=[^=]/.test(l)) names = l.split('=')[0].split(',').map(s => s.trim());
    names.forEach(n => need(n.startsWith('_k_'), `${tag}: prelude creates "${n}"; prelude names must start with _k_`));
  });
  /* jobs, built exactly like the browser's check */
  const pre = { py: 'exec(' + JSON.stringify(pj.prelude || '') + ', globals()) is None' };
  const stageTests = j => [pre, ...pj.stages[j - 1].tests.map(x => ({ py: x[1] }))];
  for (let k = 0; k <= S; k++){
    const code = [sb[0], ...ob.slice(1, k + 1), ...sb.slice(k + 1)].join('\n');
    for (let j = 1; j <= S; j++) jobs.push({ name: `${id} sol 1..${k} + starter: stage ${j} must ${j <= k ? 'pass' : 'fail'}`, code, input: '', tests: stageTests(j), mustFail: j > k });
  }
  (pj.wrongs || []).forEach(([j, blk], i) => {
    need(new RegExp(`^# =+ Stage ${j}:`).test(blk), `${tag}: wrongs[${i}] must start with "# ===== Stage ${j}:"`);
    const code = [ob[0], ...ob.slice(1).map((b, x) => x + 1 === j ? blk : b)].join('\n');
    jobs.push({ name: `${id} mistake ${i + 1} must fail stage ${j}`, code, input: '', tests: stageTests(j), mustFail: true });
  });
  console.log(`${tag} (after Topic ${m.after}): ${S} stages, ${pj.stages.reduce((a, s) => a + s.tests.length, 0)} checks, ${pj.quiz.length} quiz, ${(pj.wrongs || []).length} typical mistakes`);
}
fs.writeFileSync(outFile, JSON.stringify(jobs));
console.log(`${jobs.length} program jobs written to ${outFile}`);
if (probs.length){ console.log(`\n${probs.length} PROBLEM(S):`); probs.forEach(p => console.log(' ✗', p)); process.exit(1); }
console.log('structure OK');
