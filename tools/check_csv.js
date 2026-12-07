/* Checks "📂 Bring your own CSV" (js/csv.js) without a browser:  node tools/check_csv.js [--jobs jobs.json]
   1. The data check on the two samples (data/*.csv) and on made-up awkward files: column kinds, gaps, the ID and
      constant columns, the leaky column, the delimiter, Indian-style numbers, files without a header, baskets in three
      layouts, text, tiny files, rare classes.
   2. Writes jobs for tools/runjobs.py: the generated program of every unit on many files and targets must run
      without an error and print its key lines (some jobs also check a number, e.g. the leak gives ~100% accuracy).
   Run the jobs from a scratch folder (each job writes its own data.csv there):
      cd <scratch> && python <ml_lab>/tools/runjobs.py jobs.json */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const args = process.argv.slice(2), ji = args.indexOf('--jobs'), outFile = ji >= 0 ? args[ji + 1] : 'jobs.json';
const CSVLAB = eval(fs.readFileSync(path.join(root, 'js/csv.js'), 'utf8') + ';CSVLAB');
const { parse, profile, defaults, checks, gen, toCSV, taskOf, UNITS } = CSVLAB.core;
const probs = [], jobs = [];
const need = (ok, msg) => { if (!ok) probs.push(msg); };
const pair = a => Array.isArray(a) && a.length === 2 && a.every(s => typeof s === 'string' && s.trim());

/* texts of every unit */
['u0', 'u1', 'u2', 'u3', 'u4', 'u5'].forEach(u => {
  const U = UNITS[u];
  need(U && pair(U.sub) && U.look.length === 3 && U.look.every(pair) && U.steps.length === 5, `${u}: sub [en, tg], 3 look pairs and 5 steps`);
});

/* a tiny seeded random generator for the made-up files */
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];

const files = {};
files.placement = fs.readFileSync(path.join(root, 'data/placement.csv'), 'utf8');
files.bills = fs.readFileSync(path.join(root, 'data/bills.csv'), 'utf8');
/* semicolons, quotes with commas inside, ₹ and Indian commas, %, a ragged row, Yes / yes */
files.semi = 'Shop Name;Rent (₹);Area;Footfall %;Profit\n' + [...Array(80).keys()].map(i => {
  const area = pick(['Town', 'Market', '"Bus stand, east"']), rent = 20000 + Math.round(rnd() * 180000), ff = Math.round(30 + rnd() * 60);
  const profit = rnd() < 0.5 + (ff - 60) / 100 ? pick(['Yes', 'yes']) : 'No';
  return `Shop ${i + 1};₹ ${rent.toLocaleString('en-IN')};${area};${ff}%;${profit}` + (i === 5 ? ';extra' : '');
}).join('\n');
/* no header row, all numbers; the last column is the class */
files.nohead = [...Array(60).keys()].map(() => { const a = rnd() * 10, b = rnd() * 5; return [a.toFixed(2), b.toFixed(2), (a + 2 * b + rnd() * 3 > 10) ? 1 : 0].join(','); }).join('\n');
/* SMS: a label and a sentence column */
const SP = ['Congratulations you have won a free recharge click the link now', 'Get flat cashback offer today only reply YES to claim', 'You won a prize of 5000 rupees call now to claim your reward', 'Free data pack offer for you click here before midnight', 'Limited offer win a new phone just reply with your name'];
const HA = ['Class is shifted to room 204 after lunch today', 'Please bring the lab record for tomorrow morning session', 'Bus will leave from the main gate at five thirty', 'Can you share the notes of the machine learning class', 'Exam timetable is on the notice board near the office'];
files.sms = 'label,message,length\n' + [...Array(120).keys()].map(() => { const s = rnd() < 0.45, base = pick(s ? SP : HA).split(' '), w = base.concat(rnd() < 0.3 ? [pick(s ? HA : SP).split(' ')[2]] : []); const t = w.join(' '); return `${s ? 'spam' : 'ham'},"${t}",${t.length}`; }).join('\n');
/* baskets as 0/1 and yes/no columns */
const IT = ['milk', 'bread', 'eggs', 'tea', 'sugar', 'rice'];
files.onehot = 'bill,' + IT.join(',') + '\n' + [...Array(90).keys()].map(i => { const b = rnd() < 0.4; return `B${i},` + IT.map((it, k) => (k < 3 && b) || rnd() < 0.25 ? (k % 2 ? 'yes' : '1') : (k % 2 ? 'no' : '0')).join(','); }).join('\n');
/* baskets as (bill, item) rows */
files.long = 'bill_no,item,qty\n' + [...Array(70).keys()].flatMap(i => { const set = new Set([pick(IT), pick(IT)]); if (rnd() < 0.5){ set.add('tea'); set.add('sugar'); } return [...set].map(it => `${100 + i},${it},${1 + Math.floor(rnd() * 3)}`); }).join('\n');
/* only 25 rows; a rare class with 1 row; a date and an all-unique name column */
files.tiny = 'name,joined,marks,hours,grade\n' + [...Array(25).keys()].map(i => { const h = rnd() * 10, m = Math.round(35 + h * 6 + rnd() * 10); return `Student ${i},2024-0${1 + (i % 9)}-1${i % 9},${m},${h.toFixed(1)},${i === 3 ? 'S' : m > 70 ? 'A' : 'B'}`; }).join('\n');

const P = {};
Object.entries(files).forEach(([k, text]) => { const p = parse(text, k === 'bills' || k === 'long' ? 20000 : 5000); P[k] = { p, cols: profile(p.head, p.rows) }; });
const col = (k, n) => P[k].cols.find(c => c.name === n) || {};

/* 1 · the data check */
const pl = P.placement;
need(pl.p.rows.length === 400 && pl.cols.length === 13, 'placement: 400 rows × 13 columns');
need(col('placement', 'roll_no').kind === 'id', 'placement: roll_no is an ID');
need(col('placement', 'college').kind === 'const', 'placement: college is constant');
need(col('placement', 'cgpa').kind === 'number' && col('placement', 'cgpa').miss === 18, 'placement: cgpa is a number with 18 gaps');
need(col('placement', 'attendance_pct').miss === 12, 'placement: the 12 "?" in attendance_pct are gaps');
need(col('placement', 'internship').kind === 'yesno', 'placement: internship is yes / no');
need(col('placement', 'dept').kind === 'category' && col('placement', 'gender').kind === 'category', 'placement: dept and gender are labels');
const st0 = defaults('u0', pl.cols);
need(st0.target === 'placed' && !st0.use.has('roll_no') && !st0.use.has('college') && st0.use.has('salary_lpa'), 'placement: target placed; roll_no and college left out');
const ck0 = checks(st0, pl.cols, pl.p.notes);
need(ck0.some(x => x.lvl === 'warn' && /salary_lpa<\/b> alone predicts/.test(x.en)), 'placement: salary_lpa is flagged as a possible leak');
need(!ck0.some(x => x.lvl === 'warn' && /(cgpa|mock_score|dept)<\/b> alone predicts/.test(x.en)), 'placement: no honest column is flagged as a leak');
need(!ck0.some(x => x.lvl === 'stop'), 'placement: no stop');
const noSal = Object.assign({}, st0, { use: new Set([...st0.use].filter(x => x !== 'salary_lpa')) });
need(!checks(noSal, pl.cols, []).some(x => /alone predicts/.test(x.en)), 'placement without salary_lpa: no leak warning');
const stB = defaults('u2', P.bills.cols);
need(stB.basket.fmt === 'list' && stB.basket.col === 'items' && stB.basket.sep === ';', 'bills: items separated by ;');
need(P.semi.p.delim === ';' && col('semi', 'Rent (₹)').kind === 'number' && col('semi', 'Rent (₹)').hi > 100000, 'semi: ; delimiter, ₹ 1,20,000 read as a number');
need(col('semi', 'Footfall %').kind === 'number' && col('semi', 'Area').kind === 'category' && col('semi', 'Area').ex.includes('Bus stand, east'), 'semi: 45% is a number; a quoted cell keeps its comma');
need(col('semi', 'Profit').kind === 'yesno' && col('semi', 'Profit').merged === 1 && col('semi', 'Shop Name').kind === 'id', 'semi: Yes / yes merged; shop names are IDs');
need(P.semi.p.notes.some(n => /different number of cells/.test(n[0])), 'semi: the ragged row is reported');
need(P.nohead.p.head[0] === 'col_1' && P.nohead.p.rows.length === 60 && taskOf(col('nohead', 'col_3'), 'auto') === 'class', 'nohead: col_1…, 60 rows, the 0/1 column is a class');
const stS = defaults('u3', P.sms.cols);
need(col('sms', 'message').kind === 'text' && stS.target === 'length' && stS.text === null, 'sms: message is text; length (last) is the default target, a number, so no word race');
need(defaults('u2', P.onehot.cols).basket.fmt === 'onehot' && defaults('u2', P.onehot.cols).basket.items.length === 6, 'onehot: 6 item columns (1/0 and yes/no)');
const stL = defaults('u2', P.long.cols);
need(stL.basket.fmt === 'long' && stL.basket.bill === 'bill_no' && stL.basket.item === 'item', 'long: bill_no + item');
need(col('tiny', 'joined').kind === 'date' && col('tiny', 'name').kind === 'id', 'tiny: a date and a name column are left out');
const ckT = checks(defaults('u0', P.tiny.cols), P.tiny.cols, []);
need(ckT.some(x => x.lvl === 'warn' && /Only 25 rows/.test(x.en)) && ckT.some(x => /fewer than 5 rows/.test(x.en)), 'tiny: few rows and the rare class are reported');
need(checks(Object.assign({}, st0, { use: new Set() }), pl.cols, []).some(x => x.lvl === 'stop'), 'no input column → stop');
need(checks(Object.assign({}, defaults('u2', pl.cols)), pl.cols, []).some(x => x.lvl === 'stop'), 'u2 on placement.csv (no baskets) → stop');
need(toCSV(P.semi.cols).includes('"Bus stand, east"') && toCSV(pl.cols).split('\n')[1].split(',').length === 13, 'toCSV quotes cells with commas');

/* 2 · jobs: the generated programs */
const MARK = { u0: /test (accuracy|MAE)/, u1: /chosen depth \d+/, u2: /rules with confidence/, u3: /fold cross-validation[\s\S]*test accuracy/, u4: /perceptron: training accuracy/, u5: /early stopping stops at epoch/ };
function job(name, k, st, extra){
  const ck = checks(st, P[k].cols, []);
  if (ck.some(x => x.lvl === 'stop')){ probs.push(`${name}: unexpected stop: ${ck.filter(x => x.lvl === 'stop').map(x => x.en).join(' | ')}`); return; }
  const code = gen(st, P[k].cols, k + '.csv');
  const pre = `import matplotlib\nmatplotlib.use('Agg')\nopen('data.csv', 'w', encoding='utf-8').write(${JSON.stringify(toCSV(P[k].cols))})\n`;
  jobs.push({ name, code: pre + code, input: '', tests: [{ re: MARK[st.unit].source }, ...(extra || []).map(py => ({ py }))] });
}
const with_ = (st, o) => Object.assign({}, st, { use: new Set(st.use) }, o);
['u0', 'u1', 'u3', 'u4', 'u5'].forEach(u => {
  const st = defaults(u, pl.cols);
  job(`${u} placement, target placed (with the leaky salary)`, 'placement', st);
  job(`${u} placement, without salary_lpa`, 'placement', with_(st, { use: new Set([...st.use].filter(x => x !== 'salary_lpa')) }));
  job(`${u} placement, target cgpa (a number)`, 'placement', with_(st, { target: 'cgpa', use: new Set([...st.use, 'placed'].filter(x => x !== 'cgpa' && x !== 'salary_lpa')) }));
  job(`${u} placement, target dept (6 classes)`, 'placement', with_(st, { target: 'dept', use: new Set([...st.use, 'placed'].filter(x => x !== 'dept')) }));
  job(`${u} semi (; ₹ %)`, 'semi', defaults(u, P.semi.cols));
  job(`${u} no header`, 'nohead', defaults(u, P.nohead.cols));
  job(`${u} tiny (25 rows, a rare class)`, 'tiny', defaults(u, P.tiny.cols));
  job(`${u} sms, target label`, 'sms', with_(defaults(u, P.sms.cols), { target: 'label', use: new Set(['length']), text: u === 'u3' ? 'message' : null }));
  job(`${u} placement, only label columns`, 'placement', with_(st, { use: new Set(['dept', 'gender', 'internship', 'city']) }));
  job(`${u} placement, only number columns`, 'placement', with_(st, { use: new Set(['cgpa', 'mock_score', 'backlogs']) }));
});
/* numbers that must come out */
job('u0 leak: salary_lpa gives ~100% test accuracy', 'placement', defaults('u0', pl.cols), ['accuracy_score(y_te, pred) >= 0.97']);
job('u0 without the leak: better than the baseline, but not perfect', 'placement', with_(defaults('u0', pl.cols), { use: new Set([...defaults('u0', pl.cols).use].filter(x => x !== 'salary_lpa')) }), ['accuracy_score(y_te, pred) > accuracy_score(y_te, [guess] * len(y_te)) + 0.1', 'accuracy_score(y_te, pred) < 0.97']);
job('u1 depth table: training accuracy rises with depth', 'placement', with_(defaults('u1', pl.cols), { use: new Set([...defaults('u1', pl.cols).use].filter(x => x !== 'salary_lpa')) }), ["table['train'].iloc[-1] > table['train'].iloc[0]", "table['train'].iloc[-1] > table['test'].iloc[-1]"]);
job('u3 sms words: naive Bayes finds the spam words', 'sms', with_(defaults('u3', P.sms.cols), { target: 'label', text: 'message' }), ["'free' in set(prepare.words) or 'offer' in set(prepare.words)", 'scores["naive Bayes"][0][0] > 0.8']);
job('u5 early stopping: the best epoch is before the end', 'placement', with_(defaults('u5', pl.cols), { use: new Set([...defaults('u5', pl.cols).use].filter(x => x !== 'salary_lpa')) }), ['best_epoch < EPOCHS', 'best_net is not None']);
job('u2 bills (list, ;)', 'bills', stB, ['len(rules) > 0', "any(set(r[0]) | set(r[1]) == {'bread', 'eggs'} or {'bread', 'eggs'} <= set(r[0]) | set(r[1]) for r in rules)"]);
job('u2 bills, MIN_SUPPORT too high → a clear message', 'bills', stB);
jobs[jobs.length - 1].code = jobs[jobs.length - 1].code.replace('MIN_SUPPORT = 0.05', 'MIN_SUPPORT = 0.9'); jobs[jobs.length - 1].tests = [{ re: 'lower MIN_SUPPORT' }];
job('u2 one-hot baskets', 'onehot', defaults('u2', P.onehot.cols), ['50 < len(bills) <= 90 and all(b <= set(ITEMS) for b in bills)']);
job('u2 (bill, item) rows', 'long', stL, ['len(bills) == 70']);

fs.writeFileSync(outFile, JSON.stringify(jobs));
console.log(`${jobs.length} program jobs written to ${outFile}`);
if (probs.length){ console.log(`\n${probs.length} PROBLEM(S):`); probs.forEach(p => console.log(' ✗', p)); process.exit(1); }
console.log('data checks OK');
