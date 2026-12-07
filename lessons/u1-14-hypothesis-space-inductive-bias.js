/* Topic 14 · Hypothesis space search and inductive bias (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const Hc = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
/* exact 2^k as a string (BigInt) when it is short, otherwise "≈ m × 10^e" */
const pow2 = k => {
  if (k <= 64 && typeof BigInt === 'function') return (BigInt(2) ** BigInt(k)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const lg = k * Math.log10(2), e = Math.floor(lg), m = Math.pow(10, lg - e);
  return `≈ ${m.toFixed(2)} × 10^${e}`;
};
const pow2tex = k => { if (k <= 20) return String(Math.pow(2, k)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'); const lg = k * Math.log10(2), e = Math.floor(lg); return `${Math.pow(10, lg - e).toFixed(2)}\\times 10^{${e}}`; };
const yearsToList = k => Math.pow(2, k) / 1e9 / 3.156e7;          /* years to list 2^k functions at a billion per second */
const fmtYrs = y => y < 1e4 ? String(Math.round(y)) : y.toExponential(1).replace('e+', ' × 10^');

/* The staircase light (two-way switches): Light = A XOR B. C = "the fan is on", a distractor.
   12 evenings: [A, B, C, Light, times seen] */
const STAIR = [[0, 1, 0, 1, 2], [1, 0, 0, 1, 2], [0, 0, 0, 0, 1], [1, 1, 0, 0, 1], [0, 1, 1, 1, 1], [1, 0, 1, 1, 1], [0, 0, 1, 0, 2], [1, 1, 1, 0, 2]];
const ROWS = []; STAIR.forEach(([a, b, c, y, n]) => { for (let i = 0; i < n; i++) ROWS.push([a, b, c, y]); });
const AN = ['A', 'B', 'C'];
const labCounts = rows => [rows.filter(r => r[3] === 1).length, rows.filter(r => r[3] === 0).length];
const gainR = (rows, a) => { const n = rows.length; if (!n) return 0; let after = 0; [0, 1].forEach(v => { const p = rows.filter(r => r[a] === v); if (p.length) after += p.length / n * Hc(labCounts(p)); }); return Hc(labCounts(rows)) - after; };
const majority = rows => { const c = labCounts(rows); return c[0] >= c[1] ? 1 : 0; };
/* greedy ID3 on boolean attributes 0,1,2; ties → first attribute; an empty branch becomes a leaf (majority of the parent) */
const id3 = (rows, attrs, par) => {
  if (!rows.length) return { leaf: par, empty: true };
  const c = labCounts(rows);
  if (!c[0] || !c[1] || !attrs.length) return { leaf: majority(rows) };
  let best = attrs[0], bg = -1; attrs.forEach(a => { const g = gainR(rows, a); if (g > bg + 1e-12){ best = a; bg = g; } });
  const rest = attrs.filter(a => a !== best);
  return { test: best, gain: bg, kids: [0, 1].map(v => id3(rows.filter(r => r[best] === v), rest, majority(rows))) };
};
/* exhaustive search: the tree with the fewest leaves that fits every example */
const minTree = (rows, attrs, par) => {
  if (!rows.length) return { leaf: par, empty: true };
  const c = labCounts(rows);
  if (!c[0] || !c[1]) return { leaf: c[0] ? 1 : 0 };
  if (!attrs.length) return { leaf: majority(rows), bad: true };
  let best = null;
  attrs.forEach(a => { const rest = attrs.filter(x => x !== a), t = { test: a, kids: [0, 1].map(v => minTree(rows.filter(r => r[a] === v), rest, majority(rows))) }; if (!best || leaves(t) < leaves(best)) best = t; });
  return best;
};
const leaves = t => t.kids ? leaves(t.kids[0]) + leaves(t.kids[1]) : 1;
const depth = t => t.kids ? 1 + Math.max(depth(t.kids[0]), depth(t.kids[1])) : 0;
const treeHtml = (t, hi) => t.pending ? `<div class="tnode leaf" style="border-style:dashed;color:var(--muted);border-color:var(--line)">${t.pending}</div>` : t.kids ? `<div class="tree"><div class="tnode"${hi === t.test ? ' style="border-color:var(--amber);box-shadow:0 0 0 3px var(--amber-bg)"' : ''}>${AN[t.test]}?</div><div class="tkids">${t.kids.map((k, v) => `<div class="tbranch"><span class="elab">${AN[t.test]} = ${v}</span>${treeHtml(k, hi)}</div>`).join('')}</div></div>`
  : `<div class="tnode leaf ${t.leaf ? 'yes' : 'no'}"${t.empty ? ' style="border-style:dashed"' : ''}>${t.leaf ? 'ON' : 'OFF'}</div>`;
const STAIR_TABLE = `<table class="t mini"><tr><th>A (switch 1)</th><th>B (switch 2)</th><th>C (fan)</th><th>Light</th><th>${L2s('times seen', 'evlo thadava')}</th></tr>${STAIR.map(([a, b, c, y, n]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td><td><b style="color:${y ? 'var(--acc)' : 'var(--red)'}">${y ? 'ON' : 'OFF'}</b></td><td>${n}</td></tr>`).join('')}</table>`;
const PY_STAIR = `table = [(0, 1, 0, 1, 2), (1, 0, 0, 1, 2), (0, 0, 0, 0, 1), (1, 1, 0, 0, 1),
         (0, 1, 1, 1, 1), (1, 0, 1, 1, 1), (0, 0, 1, 0, 2), (1, 1, 1, 0, 2)]
rows = []                     # A, B, C, light (1 = ON), times seen
for a, b, c, y, times in table:
    for _ in range(times):
        rows.append({"A": a, "B": b, "C": c, "y": y})`;
const PY_GAIN = `import math

def entropy(labels):
    e = 0
    for v in set(labels):
        p = labels.count(v) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain(rows, a):
    labels = [r["y"] for r in rows]
    after = 0
    for v in (0, 1):
        part = [r["y"] for r in rows if r[a] == v]
        if part:
            after = after + len(part) / len(rows) * entropy(part)
    return entropy(labels) - after`;
const PY_BEST = `def best_attribute(rows, attrs):
    best, best_gain = None, -1
    for a in attrs:
        g = gain(rows, a)
        if g > best_gain:
            best, best_gain = a, g
    return best`;
/* the Occam experiment (computed once with scikit-learn: 300 points, 2 features, label x0 + x1 > 1, 15% labels flipped,
   200 train / 100 test, DecisionTreeClassifier(max_leaf_nodes = L, random_state = 0)); error for L = 2 … 40 */
const OCC_TR = [0.295, 0.235, 0.22, 0.17, 0.165, 0.15, 0.14, 0.135, 0.13, 0.13, 0.125, 0.125, 0.12, 0.115, 0.115, 0.1, 0.095, 0.095, 0.09, 0.085, 0.08, 0.075, 0.075, 0.065, 0.065, 0.06, 0.06, 0.05, 0.05, 0.045, 0.045, 0.04, 0.04, 0.035, 0.035, 0.03, 0.03, 0.025, 0.025];
const OCC_TE = [0.26, 0.19, 0.2, 0.18, 0.18, 0.16, 0.18, 0.17, 0.17, 0.17, 0.18, 0.18, 0.2, 0.19, 0.19, 0.19, 0.2, 0.2, 0.22, 0.22, 0.22, 0.22, 0.22, 0.23, 0.23, 0.23, 0.23, 0.23, 0.24, 0.23, 0.25, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24];
const occAt = (arr, L) => { const x = Math.min(40, Math.max(2, L)) - 2, i = Math.floor(x), f = x - i; return i >= arr.length - 1 ? arr[arr.length - 1] : arr[i] * (1 - f) + arr[i + 1] * f; };

/* formula-sheet notes in Thanglish */
const PH = {
  'Each boolean attribute doubles the number of possible inputs.': 'Ovvoru boolean attribute-um possible inputs-a double pannum.',
  'Every instance can be labelled 0 or 1 independently.': 'Ovvoru instance-ukkum thani-thaniyaa 0 illa 1 label podalaam.',
  'Semantically distinct conjunctions (each attribute 0, 1 or ?) plus the empty hypothesis.': 'Semantically vera vera conjunctions (ovvoru attribute 0, 1 illa ?) + empty hypothesis.',
  'An unbiased learner after seeing k distinct instances.': 'k distinct instances paatha appuram unbiased learner-ku meedhi irukura hypotheses.',
  'Chance that some wrong hypothesis fits m random examples by luck (union bound).': 'm random examples-a edho oru thappaana hypothesis luck-la fit panna chance (union bound).',
  'ID3 keeps the single attribute with the largest gain at each node and never goes back.': 'ID3 ovvoru node-layum periya gain attribute-a mattum vechukkum, thirumbi pogaadhu.',
  'The assumptions B that let the learner deduce its predictions.': 'Learner-oda predictions-a deduce panna udhavura assumptions B.',
};
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH);

const wordBox = (w, plain, maths, ml, tg) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg && tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg && tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* a little truth-table grid: cells = list of 0/1 */
const ttab = (cells, on) => `<span style="display:inline-grid;grid-template-columns:repeat(${Math.min(4, cells.length)},14px);gap:2px;padding:3px;border:2px solid ${on ? 'var(--amber)' : 'var(--line)'};border-radius:6px;margin:2px">${cells.map(c => `<span style="width:14px;height:14px;border-radius:3px;background:${c ? 'var(--acc)' : 'var(--red)'};opacity:${c === null ? 0.15 : 0.85}"></span>`).join('')}</span>`;

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Murugan\'s tea shop: many rules fit, which one do we believe?', b: `
  <p class="big">${L2s('Murugan runs a tea shop. He wants to know when a customer buys a <b>samosa</b>. He looks at only two things: is it <b>raining</b>? is it <b>evening</b>? So far he has seen three kinds of day:', 'Murugan oru tea shop nadathuraaru. Customer eppo <b>samosa</b> vaanguvaanga nu therinjukka aasai. Rendu vishayam mattum paakkuraaru: <b>mazhai</b> peiyudhaa? <b>saayangaalam</b>-aa? Ippo varaikkum moonu vagai days paathirukkaaru:')}</p>
  <table class="t"><tr><th>${L2s('Day', 'Day')}</th><th>${L2s('Raining?', 'Mazhai?')}</th><th>${L2s('Evening?', 'Saayangaalam?')}</th><th>${L2s('Samosa sold?', 'Samosa vithudhaa?')}</th></tr>
    <tr><td>1</td><td>No</td><td>No</td><td><b style="color:var(--red)">No</b></td></tr>
    <tr><td>2</td><td>No</td><td>Yes</td><td><b style="color:var(--acc)">Yes</b></td></tr>
    <tr><td>3</td><td>Yes</td><td>Yes</td><td><b style="color:var(--acc)">Yes</b></td></tr>
    <tr style="background:var(--amber-bg)"><td>${L2s('Tomorrow', 'Naalaikku')}</td><td>Yes</td><td>No</td><td><b>?</b></td></tr></table>
  <div class="story2">
    <div class="sq good"><b>${L2s('Rule 1: "Samosa only in the evening"', 'Rule 1: "Saayangaalam mattum dhaan samosa"')}</b><p>${L2s('Fits all 3 days. Needs <b>one</b> question. Tomorrow (rainy morning): <b>No</b>.', 'Moonu days-kkum fit aagudhu. <b>Oru</b> question podhum. Naalaikku (mazhai kaalai): <b>No</b>.')}</p></div>
    <div class="sq bad"><b>${L2s('Rule 2: "Samosa when it rains OR in the evening"', 'Rule 2: "Mazhai peidhaalum, saayangaalam-aa irundhaalum samosa"')}</b><p>${L2s('Also fits all 3 days. Needs <b>two</b> questions. Tomorrow: <b>Yes</b>.', 'Idhuvum moonu days-kkum fit aagudhu. <b>Rendu</b> questions venum. Naalaikku: <b>Yes</b>.')}</p></div>
  </div>
  <div class="remember">${L2s('<b>The data alone cannot decide.</b> Both rules agree on every day Murugan has seen, but they disagree about tomorrow. To predict, Murugan must <b>prefer</b> one rule for a reason that is <b>not in the data</b>, for example "the simpler rule is more likely". That extra assumption is called an <b>inductive bias</b>. In this topic: how many rules are possible (the <b>hypothesis space</b>), how a decision tree <b>searches</b> it (ID3, greedy), and which <b>bias</b> it uses.', '<b>Data mattum vechu decide panna mudiyaadhu.</b> Murugan paatha ella days-layum rendu rules-um agree pannudhu, aana naalaikku-ku disagree pannudhu. Predict panna, data-la <b>illaadha</b> oru reason-ukkaaga oru rule-a <b>prefer</b> pannanum — udhaaranam "simple rule dhaan correct-aa irukka chance adhigam". Indha extra assumption-ku per <b>inductive bias</b>. Indha topic-la: evlo rules possible (<b>hypothesis space</b>), decision tree adha epdi <b>search</b> pannudhu (ID3, greedy), endha <b>bias</b> use pannudhu.')}</div>
  <div class="uses"><div>🩺 ${L2s('<b>Doctor</b>: many diseases fit the symptoms; start with the common, simple one.', '<b>Doctor</b>: symptoms-ku niraiya diseases fit aagum; common, simple-aanadhula start pannuvaanga.')}</div><div>📧 ${L2s('<b>Spam filter</b>: a short rule ("contains free money") beats a 50-condition rule that only memorises old mails.', '<b>Spam filter</b>: chinna rule ("free money irukku") pazhaya mails-a mugappaadam panra 50-condition rule-a vida better.')}</div><div>🏏 ${L2s('<b>Cricket selector</b>: "picks the player with the best average" is a bias; without one, no choice is possible.', '<b>Cricket selector</b>: "best average player-a edu" oru bias; bias illaama choose-e panna mudiyaadhu.')}</div></div>`,
  help: { say: 'Two rules agree with every example seen so far but give different answers for a new case. The data cannot break the tie; only an extra preference (a bias) can.',
    words: [['Rule / hypothesis', L2s('a guess at the hidden rule, e.g. "samosa only in the evening"', 'maraindha rule-ku oru guess, udhaaranam "saayangaalam mattum samosa"')], ['Consistent', L2s('agrees with every training example', 'ella training example-oda-vum agree pannudhu')], ['Inductive bias', L2s('a reason, not in the data, for preferring one consistent rule', 'consistent rules-la onna prefer panna data-la illaadha oru reason')]],
    steps: [['Two yes/no questions give 2 × 2 possible days.', R`2^2 = 4 \text{ kinds of day}`], ['A rule says Yes or No for each kind of day.', R`2^4 = 16 \text{ possible rules}`], ['Murugan has seen 3 kinds of day. Each one fixes one answer; the fourth is free.', R`2^{4-3} = 2 \text{ rules fit the data}`], ['Of these 2 rules, one says Yes and one says No for tomorrow.', R`\text{vote} = 1 : 1`], ['Prefer the shorter rule (1 question instead of 2):', R`\text{Rule 1} \Rightarrow \text{No samosa tomorrow}`]],
    answer: 'With no preference the vote is 1 : 1, so no prediction is possible. With the bias "prefer the simpler rule", the answer is No.',
    tg: { say: 'Ippo varaikkum paatha ella examples-oda-vum rendu rules agree pannudhu, aana pudhu case-ku vera vera answer kudukkudhu. Data indha tie-a udaikka mudiyaadhu; oru extra preference (bias) dhaan mudiyum.',
      steps: ['Rendu yes/no questions → 2 × 2 vagai days.', 'Oru rule ovvoru vagai day-ukkum Yes illa No sollum.', 'Murugan 3 vagai days paathirukkaaru. Ovvonnum oru answer-a fix pannudhu; naalaavadhu free.', 'Indha 2 rules-la, naalaikku-ku onnu Yes, onnu No.', 'Chinna rule-a prefer pannunga (2 questions-ku badhila 1):'],
      answer: 'Preference illaama vote 1 : 1, predict panna mudiyaadhu. "Simple rule-a prefer pannu" bias irundha answer No.' } },
  check: { q: 'Both rules fit all 3 days. What does Murugan need in order to predict tomorrow?', opts: [['More columns in the same 3 rows', 'Adhe 3 rows-la innum columns'], ['A preference for one rule that is not given by the data (a bias)', 'Data kudukkaadha oru rule preference (bias)'], ['Nothing: the data already decides', 'Onnum venaam: data-ve decide pannidum']], ans: 1,
    why: 'The seen days cannot separate the two rules, because both fit them. Only an extra assumption, such as "prefer the simpler rule", picks one.', hint: 'Do the two rules ever disagree on a day Murugan has already seen?',
    tg: { q: 'Rendu rules-um 3 days-kkum fit aagudhu. Naalaikku-ku predict panna Murugan-ku enna venum?', why: 'Paatha days rendu rules-ayum pirikka mudiyaadhu, yena rendum fit aagudhu. "Simple rule-a prefer pannu" maadhiri extra assumption dhaan onna choose pannum.', hint: 'Murugan already paatha edhaavadhu oru day-la rendu rules disagree pannudhaa?' } } };

/* ---------- Maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`|X| = 2^n`, 'instances = list(product([0, 1], repeat=n))', 'every possible input (instance)', 'ovvoru possible input (instance)'],
  ['#6d4bc2', R`|H| = 2^{2^n}`, 'functions = list(product([0, 1], repeat=len(instances)))', 'one label per instance gives one function', 'ovvoru instance-ukkum oru label = oru function'],
  ['#0f766e', R`h(x) = c(x)\ \ \forall x \in D`, 'all(rule[x] == y for x, y in data.items())', 'a hypothesis is consistent if it agrees with every training example', 'ella training example-oda-vum agree panna hypothesis consistent'],
  ['#c9403a', R`|VS| = 2^{|X| - k}`, 'len(consistent)', 'size of the version space of an unbiased learner', 'unbiased learner-oda version space size'],
  ['#d97706', R`\text{Gain}(S, A)`, 'g = gain(rows, a)', 'the evaluation function that guides the search', 'search-a guide panra evaluation function'],
  ['#d97706', R`\arg\max_{A} \text{Gain}(S, A)`, 'if g > best_gain: best, best_gain = a, g', 'hill climbing: keep only the best step', 'hill climbing: best step-a mattum vechukko'],
  ['#2e44b8', R`\text{no backtracking}`, 'return best', 'one answer is returned; the other choices are forgotten', 'oru answer mattum return; matha choices marandhudum'],
  ['#6d4bc2', R`\min_{h \in VS} \text{size}(h)`, 'min(consistent, key=leaves)', 'Occam bias: the smallest consistent hypothesis', 'Occam bias: chinna consistent hypothesis'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of this topic is one line of Python', b: `
  <p>${L2s('Before we trace the code, match each piece of maths with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru maths piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
  ${BRIDGE}
  <div class="remember">${L2s('<b>Pattern:</b> "all possible inputs / functions" becomes <code>itertools.product</code>; "for all x in D" becomes <code>all(...)</code>; "argmax" becomes a loop that keeps the best so far; "the smallest" becomes <code>min(..., key=...)</code>.', '<b>Pattern:</b> "ella possible inputs / functions" → <code>itertools.product</code>; "D-la ella x-kkum" → <code>all(...)</code>; "argmax" → ippo varaikkum best-a vechukura loop; "chinnadhu" → <code>min(..., key=...)</code>.')}</div>`,
  help: { say: 'Each formula of this topic has a direct Python version: counting is product, consistency is all, greedy search is a loop that keeps one best value.',
    steps: [['Instances for n = 2:', R`|X| = 2^2 = 4 \;\leftrightarrow\; \texttt{len(instances)} = 4`], ['Functions for n = 2:', R`|H| = 2^4 = 16 \;\leftrightarrow\; \texttt{len(functions)} = 16`], ['Tea shop, 3 examples seen:', R`|VS| = 2^{4-3} = 2 \;\leftrightarrow\; \texttt{len(consistent)} = 2`], ['Greedy step at the root of the staircase data:', R`\arg\max(0, 0, 0.0817) = C \;\leftrightarrow\; \texttt{best\_attribute} \to \texttt{"C"}`]],
    answer: 'product counts, all checks consistency, the best-so-far loop is the greedy argmax, min with a key is the Occam choice.',
    tg: { say: 'Indha topic-oda ovvoru formula-kkum direct Python version irukku: counting = product, consistency = all, greedy search = oru best value-a mattum vechukura loop.',
      steps: ['n = 2-ku instances:', 'n = 2-ku functions:', 'Tea shop, 3 examples paathaachu:', 'Staircase data root-la greedy step:'],
      answer: 'product count pannum, all consistency check pannum, best-so-far loop = greedy argmax, key-oda min = Occam choice.' } },
  check: { q: 'Which line is the greedy (hill-climbing) choice?', opts: ['<code>instances = list(product([0, 1], repeat=n))</code>', '<code>if g &gt; best_gain: best, best_gain = a, g</code>', '<code>all(rule[x] == y for x, y in data.items())</code>'], ans: 1,
    why: 'Greedy search keeps only the best option seen so far: if the new gain is larger, replace the best.', hint: 'Greedy = "keep the best and forget the rest".',
    tg: { q: 'Endha line greedy (hill-climbing) choice?', why: 'Greedy search ippo varaikkum paatha best option-a mattum vechukkum: pudhu gain periyadha irundha best-a maathum.', hint: 'Greedy = "best-a vechukko, mathadha marandhudu".' } } };

LESSONS.push({
 num: 14, co: 'CO1', k: 'K2', title: 'Hypothesis space search and inductive bias', sub: 'How big the space of possible rules is, how ID3 searches it greedily, and why every learner needs a bias to generalise',

 formulas: [
  ['Instances (n boolean attributes)', R`|X| = 2^n`, 'Each boolean attribute doubles the number of possible inputs.'],
  ['All boolean functions', R`|H_{all}| = 2^{|X|} = 2^{2^n}`, 'Every instance can be labelled 0 or 1 independently.'],
  ['Conjunctive hypotheses', R`|H_{conj}| = 3^n + 1`, 'Semantically distinct conjunctions (each attribute 0, 1 or ?) plus the empty hypothesis.'],
  ['Version space of an unbiased learner', R`|VS| = 2^{|X| - k}`, 'An unbiased learner after seeing k distinct instances.'],
  ['ID3 greedy step', R`A^{*} = \arg\max_{A} \text{Gain}(S, A)`, 'ID3 keeps the single attribute with the largest gain at each node and never goes back.'],
  ['Inductive bias', R`(B \wedge D_c \wedge x_i) \vdash L(x_i, D_c)\quad \forall x_i \in X`, 'The assumptions B that let the learner deduce its predictions.'],
  ['Occam counting bound', R`P(\text{lucky fit}) \le |H| \cdot 2^{-m}`, 'Chance that some wrong hypothesis fits m random examples by luck (union bound).'],
 ],

 slides: [
  STORY_SLIDE,

  { k: 'New words', t: 'The words of this topic', b: `
    <p>${L2s('Each word below is explained again, with a picture or an animation, before we use it.', 'Keezha irukura ovvoru word-um use panradhukku munnaadi picture illa animation-oda thirumba explain pannuvom.')}</p>
    <div class="glossary">
      <div><b>Instance x</b>${L2s('One possible input: one row of attribute values, e.g. (Rain = Yes, Evening = No).', 'Oru possible input: attribute values-oda oru row, udhaaranam (Rain = Yes, Evening = No).')}</div>
      <div><b>Instance space X</b>${L2s('The set of <b>all</b> possible inputs. With n yes/no attributes it has 2ⁿ instances.', '<b>Ella</b> possible inputs-oda set. n yes/no attributes-ku 2ⁿ instances.')}</div>
      <div><b>Target concept c</b>${L2s('The true hidden rule we want to learn: c(x) = 1 or 0 for every x.', 'Kathukka vendiya unmaiyaana maraindha rule: ovvoru x-kkum c(x) = 1 illa 0.')}</div>
      <div><b>Hypothesis h</b>${L2s('One guess at the target: a rule that gives a label to every instance. A decision tree is one hypothesis.', 'Target-ku oru guess: ovvoru instance-ukkum label kudukura rule. Oru decision tree = oru hypothesis.')}</div>
      <div><b>Hypothesis space H</b>${L2s('All the hypotheses the learner is <b>able</b> to output (for ID3: all decision trees).', 'Learner output panna <b>mudiyura</b> ella hypotheses (ID3-ku: ella decision trees).')}</div>
      <div><b>Consistent</b>${L2s('h is consistent with the data D if h(x) = c(x) for every training example.', 'Ella training example-kkum h(x) = c(x) aa irundha h, data D-oda consistent.')}</div>
      <div><b>Version space VS</b>${L2s('The set of all hypotheses in H that are consistent with D.', 'D-oda consistent-aa irukura H-la ella hypotheses-oda set.')}</div>
      <div><b>Search</b>${L2s('Learning = moving through H to find a good hypothesis. ID3 uses <b>greedy (hill-climbing)</b> search.', 'Learning = nalla hypothesis kandupidikka H-kulla nagarradhu. ID3 <b>greedy (hill-climbing)</b> search use pannum.')}</div>
      <div><b>Inductive bias</b>${L2s('The assumptions a learner uses to predict inputs it has <b>never seen</b>.', 'Paakkaadha inputs-a predict panna learner use panra assumptions.')}</div>
      <div><b>Restriction bias</b>${L2s('Bias by making H smaller (e.g. only conjunctions).', 'H-a chinnadhaakki varra bias (udhaaranam conjunctions mattum).')}</div>
      <div><b>Preference bias</b>${L2s('Bias by preferring some hypotheses during the search (e.g. shorter trees).', 'Search-la sila hypotheses-a prefer panni varra bias (udhaaranam chinna trees).')}</div>
      <div><b>Occam's razor</b>${L2s('Prefer the simplest hypothesis that fits the data.', 'Data-ku fit aagura simple-aana hypothesis-a prefer pannu.')}</div>
    </div>
    <div class="remember">${L2s('<b>One sentence for the whole topic:</b> learning is a <b>search</b> through a <b>hypothesis space</b>, and since many hypotheses fit the data, the learner needs an <b>inductive bias</b> to pick one.', '<b>Full topic oru line-la:</b> learning = <b>hypothesis space</b>-kulla oru <b>search</b>; data-ku niraiya hypotheses fit aagum, so onna pick panna learner-ku oru <b>inductive bias</b> venum.')}</div>`,
    help: { say: 'Learning a rule from examples means choosing one hypothesis out of a huge set of possible hypotheses. These words name the parts of that choice.',
      words: [['Instance', L2s('one possible input row', 'oru possible input row')], ['Hypothesis', L2s('one complete rule: a label for every instance', 'oru full rule: ovvoru instance-kkum oru label')], ['Hypothesis space', L2s('all rules the learner can produce', 'learner produce panna mudiyura ella rules')], ['Version space', L2s('the rules still consistent with the data', 'data-oda innum consistent-aa irukura rules')], ['Inductive bias', L2s('extra assumptions used to predict unseen inputs', 'paakkaadha inputs-a predict panna extra assumptions')]],
      symbols: [[T('X'), L2s('instance space', 'instance space'), '4 kinds of day'], [T('c'), L2s('target concept (the true rule)', 'target concept (unmaiyaana rule)'), 'unknown'], [T('h'), L2s('one hypothesis', 'oru hypothesis'), '"samosa in the evening"'], [T('H'), L2s('hypothesis space', 'hypothesis space'), '16 rules'], [T('D'), L2s('training data', 'training data'), '3 days']],
      steps: [['Tea shop: attributes Rain, Evening (yes/no).', R`n = 2`], ['Instance space:', R`X = \{(0,0), (0,1), (1,0), (1,1)\},\ |X| = 4`], ['A hypothesis gives each of the 4 instances a label.', R`h: X \to \{0, 1\}`], ['Version space after 3 examples:', R`VS = \{\text{Rule 1}, \text{Rule 2}\}`]],
      answer: 'X = 4 days, H = 16 rules, D = 3 days, VS = 2 rules; a bias picks one of the 2.',
      tg: { say: 'Examples-la irundhu oru rule kathukradhu = romba periya set-la irundhu oru hypothesis-a choose panradhu. Indha words andha choice-oda parts-ku per.',
        steps: ['Tea shop: attributes Rain, Evening (yes/no).', 'Instance space:', 'Oru hypothesis 4 instances-kkum label kudukkum.', '3 examples-ku appuram version space:'],
        answer: 'X = 4 days, H = 16 rules, D = 3 days, VS = 2 rules; bias andha 2-la onna pick pannum.' } } },

  { k: 'New word', t: 'Hypothesis space: how many rules are possible?', b: `
    ${wordBox('Hypothesis space H', 'The set of all rules the learner could possibly give as its answer. A bigger H can describe more targets, but is harder to search.', `For n yes/no attributes there are ${T(R`|X| = 2^n`)} inputs and ${T(R`2^{2^n}`)} possible boolean rules.`, 'ID3 searches the space of <b>all decision trees</b>. Candidate-Elimination searches only <b>conjunctions</b>. The size of H decides how hard the search is and what bias is needed.', { plain: 'Learner answer-aa kudukka mudiyura ella rules-oda set. H periyadhaa irundha niraiya targets-a describe pannalaam, aana search panna kashtam.', ml: 'ID3 <b>ella decision trees</b>-oda space-a search pannum. Candidate-Elimination <b>conjunctions</b> mattum. H-oda size dhaan search evlo kashtam, endha bias venum nu decide pannum.' })}
    <p class="stepinfo">${L2s('Press <b>Play</b> or <b>Next step</b>: add one attribute at a time and watch the number of instances double and the number of rules <b>explode</b>.', '<b>Play</b> illa <b>Next step</b> press pannunga: oru oru attribute-aa add panni, instances double aagradhum, rules <b>vedichu</b> periyadhaagradhum paarunga.')}</p>
    <div class="anim" data-anim="explode"></div>`,
    help: { say: 'Every new yes/no attribute doubles the number of possible inputs, and every input can get either label, so the number of possible rules is 2 to the power (number of inputs).',
      formula: [[R`|X| = 2^n,\qquad |H_{all}| = 2^{|X|} = 2^{2^n}`, 'Every instance can be labelled 0 or 1 independently.']],
      symbols: [[T('n'), L2s('number of yes/no attributes', 'yes/no attributes ennikkai'), '2 (Rain, Evening)'], [T('|X|'), L2s('number of possible inputs', 'possible inputs ennikkai'), '4'], [T(R`|H_{all}|`), L2s('number of possible boolean rules', 'possible boolean rules ennikkai'), '16']],
      steps: [['n = 1: inputs and rules.', R`|X| = 2,\ \ |H| = 2^2 = 4`], ['n = 2:', R`|X| = 4,\ \ |H| = 2^4 = 16`], ['n = 3:', R`|X| = 8,\ \ |H| = 2^8 = 256`], ['n = 4:', R`|X| = 16,\ \ |H| = 2^{16} = 65\,536`], ['n = 6:', R`|X| = 64,\ \ |H| = 2^{64} \approx 1.8 \times 10^{19}`]],
      answer: 'The number of rules grows as 2^(2^n): 4, 16, 256, 65 536, … far too many to try one by one.',
      tg: { say: 'Ovvoru pudhu yes/no attribute-um possible inputs-a double pannum; ovvoru input-kkum endha label-um podalaam, so possible rules = 2-oda power (inputs ennikkai).',
        steps: ['n = 1: inputs, rules.', 'n = 2:', 'n = 3:', 'n = 4:', 'n = 6:'],
        answer: 'Rules 2^(2^n) aa valarum: 4, 16, 256, 65 536, … onnu onnaa try panna mudiyaadha alavu.' } } },

  { k: 'Step 1 of the theory', t: 'Counting: 2ⁿ instances and 2^(2ⁿ) functions', b: `
    <p>${L2s('Count, then count again. First the inputs, then the rules that label them.', 'Mudhalla inputs-a count pannunga, appuram avangalukku label podura rules-a.')}</p>
    <div class="fbox">${tex(R`|X| = \underbrace{2 \times 2 \times \cdots \times 2}_{n \text{ attributes}} = 2^n \qquad |H_{all}| = \underbrace{2 \times 2 \times \cdots \times 2}_{|X| \text{ instances}} = 2^{2^n}`)}</div>
    <table class="t"><tr><th>n</th><th>${L2s('instances 2ⁿ', 'instances 2ⁿ')}</th><th>${L2s('boolean functions 2^(2ⁿ)', 'boolean functions 2^(2ⁿ)')}</th><th>${L2s('time to list them at 10⁹ per second', '10⁹ per second-la list panna time')}</th></tr>
      <tr><td>1</td><td>2</td><td>4</td><td>${L2s('instant', 'udane')}</td></tr>
      <tr><td>2</td><td>4</td><td>16</td><td>${L2s('instant', 'udane')}</td></tr>
      <tr><td>3</td><td>8</td><td>256</td><td>${L2s('instant', 'udane')}</td></tr>
      <tr><td>4</td><td>16</td><td>65 536</td><td>${L2s('0.00007 s', '0.00007 s')}</td></tr>
      <tr><td>5</td><td>32</td><td>4 294 967 296</td><td>${L2s('about 4.3 s', 'sumaar 4.3 s')}</td></tr>
      <tr><td>6</td><td>64</td><td>≈ 1.8 × 10¹⁹</td><td>${L2s('about 585 years', 'sumaar 585 varusham')}</td></tr></table>
    <div class="remember">${L2s('<b>Remember:</b> each extra attribute <b>squares</b> the number of functions, because ' , '<b>Nyaabagam vechukko:</b> ovvoru extra attribute-um functions ennikkai-a <b>square</b> pannum, yena ')}${T(R`2^{2^{n+1}} = \big(2^{2^n}\big)^2`)}. ${L2s('A learner cannot try every rule. It must <b>search</b> cleverly, and it must have a <b>bias</b>.', 'Learner ella rules-ayum try panna mudiyaadhu. Smart-aa <b>search</b> pannanum, oru <b>bias</b>-um venum.')}</div>`,
    derive: { title: 'Derive the two counts', steps: [
      ['An instance is a choice of value for each attribute. With 2 choices for each of n attributes, multiply (the counting principle):', R`|X| = 2 \cdot 2 \cdots 2 = 2^n`],
      ['A boolean function (a hypothesis) must give a label, 0 or 1, to <b>every</b> instance. That is |X| independent yes/no choices:', R`|H_{all}| = 2^{|X|}`],
      ['Put the first count into the second:', R`|H_{all}| = 2^{2^n}`],
      ['Adding one attribute doubles |X|, and doubling the exponent squares the power:', R`2^{2^{n+1}} = 2^{2 \cdot 2^n} = \big(2^{2^n}\big)^2`],
      ['If attributes have more values (v₁, v₂, …), the same reasoning gives:', R`|X| = v_1 v_2 \cdots v_n,\qquad |H_{all}| = 2^{|X|}`],
      ['Example (Mitchell\'s EnjoySport: one attribute with 3 values, five with 2):', R`|X| = 3 \cdot 2^5 = 96,\qquad |H_{all}| = 2^{96} \approx 7.9 \times 10^{28}`],
    ], tg: { title: 'Rendu counts-ayum derive pannalaam', steps: [
      'Oru instance = ovvoru attribute-kkum oru value choose panradhu. n attributes, ovvonnukkum 2 choice: multiply pannunga (counting principle):',
      'Oru boolean function (hypothesis) <b>ovvoru</b> instance-kkum 0 illa 1 label kudukkanum. Adhu |X| thani yes/no choices:',
      'Mudhal count-a rendaavadhu-la podunga:',
      'Oru attribute add panna |X| double aagum; exponent double aana power square aagum:',
      'Attributes-ku adhiga values (v₁, v₂, …) irundha, adhe reasoning:',
      'Udhaaranam (Mitchell EnjoySport: oru attribute-ku 3 values, anju-kku 2):'] } },
    help: { say: 'Instances multiply the number of values of each attribute. Functions are 2 raised to the number of instances, because every instance gets its own yes/no label.',
      formula: [[R`|X| = \prod_i v_i,\qquad |H_{all}| = 2^{|X|}`, 'Every instance can be labelled 0 or 1 independently.']],
      symbols: [[T(R`v_i`), L2s('number of values of attribute i', 'attribute i-oda values ennikkai'), '2 for yes/no'], [T('|X|'), L2s('number of instances', 'instances ennikkai'), R`2^n`], [T(R`|H_{all}|`), L2s('number of boolean functions', 'boolean functions ennikkai'), R`2^{2^n}`]],
      steps: [['n = 3 boolean attributes: instances.', R`|X| = 2^3 = 8`], ['Functions:', R`2^8 = 256`], ['Add a 4th attribute: square it.', R`256^2 = 65\,536 = 2^{16}`], ['Play Tennis attributes have 3, 3, 2, 2 values:', R`|X| = 3 \cdot 3 \cdot 2 \cdot 2 = 36`], ['Functions on Play Tennis inputs:', R`2^{36} = 68\,719\,476\,736 \approx 6.9 \times 10^{10}`]],
      answer: 'n = 3 → 8 instances, 256 functions. Play Tennis → 36 instances, 2³⁶ ≈ 6.9 × 10¹⁰ functions.',
      tg: { say: 'Instances = ovvoru attribute values ennikkai-yum multiply. Functions = 2-oda power instances ennikkai, yena ovvoru instance-kkum thani yes/no label.',
        steps: ['n = 3 boolean attributes: instances.', 'Functions:', '4-aavadhu attribute add panna: square.', 'Play Tennis attributes-ku 3, 3, 2, 2 values:', 'Play Tennis inputs mela functions:'],
        answer: 'n = 3 → 8 instances, 256 functions. Play Tennis → 36 instances, 2³⁶ ≈ 6.9 × 10¹⁰ functions.' } },
    check: { q: 'With n = 3 boolean attributes, how many different boolean functions (hypotheses) are there?', opts: ['8', '256', '512'], ans: 1,
      why: '2³ = 8 instances, and each gets a 0/1 label: 2⁸ = 256.', hint: 'First count the instances, then raise 2 to that number.',
      tg: { q: 'n = 3 boolean attributes-ku evlo vera vera boolean functions (hypotheses)?', why: '2³ = 8 instances, ovvonnukkum 0/1 label: 2⁸ = 256.', hint: 'Mudhalla instances count pannunga, appuram 2-a andha power-ku eduthunga.' } } },

  { k: 'Step 2 of the theory', t: 'The space of decision trees is complete', b: `
    <p>${L2s('<b>Claim:</b> every boolean function of n attributes can be written as a decision tree. So the space of trees contains <b>all</b> 2^(2ⁿ) functions: it is <b>complete</b>.', '<b>Claim:</b> n attributes-oda endha boolean function-ayum decision tree-aa ezhudhalaam. So trees space-la <b>ella</b> 2^(2ⁿ) functions-um irukku: adhu <b>complete</b>.')}</p>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
      <div><b>${L2s('XOR (staircase light) as a tree', 'XOR (staircase light) tree-aa')}</b>${treeHtml({ test: 0, kids: [{ test: 1, kids: [{ leaf: 0 }, { leaf: 1 }] }, { test: 1, kids: [{ leaf: 1 }, { leaf: 0 }] }] })}</div>
      <table class="t"><tr><th></th><th>n = 2</th><th>n = 3</th></tr>
        <tr><td>${L2s('all boolean functions', 'ella boolean functions')}</td><td>16</td><td>256</td></tr>
        <tr><td>${L2s('decision trees can express', 'decision trees express pannum')}</td><td><b>16</b> ✓</td><td><b>256</b> ✓</td></tr>
        <tr><td>${L2s('conjunctions can express (3ⁿ + 1)', 'conjunctions express pannum (3ⁿ + 1)')}</td><td>10</td><td>28</td></tr></table></div>
    <div class="remember">${L2s('<b>Why it matters:</b> because the tree space is complete, ID3 never has the problem "the true rule is not in my H". Candidate-Elimination, which uses only conjunctions, cannot even express XOR or "A OR B".', '<b>Yen mukkiyam:</b> tree space complete-na, "unmaiyaana rule en H-la illa" nu ID3-ku problem varaadhu. Conjunctions mattum use panra Candidate-Elimination XOR, "A OR B" kooda express panna mudiyaadhu.')}</div>`,
    derive: { title: 'Proof: every boolean function is a decision tree', steps: [
      ['Take any boolean function f of n attributes.', R`f: \{0,1\}^n \to \{0,1\}`],
      ['Build the <b>full</b> tree: test x₁ at the root, x₂ on every node of level 2, …, xₙ on level n. Every path fixes all n values, so every path is exactly one instance:', R`\text{leaves} = 2^n = |X|`],
      ['Label the leaf of instance x with f(x). Then the tree gives f(x) for every x, so the tree <b>is</b> f:', R`\text{tree}(x) = f(x)\quad \forall x \in X`],
      ['f was any function, so all of them are trees: the tree space is complete. (Many trees give the same function; smaller trees often exist.)', R`H_{trees} \supseteq H_{all},\quad |H_{all}| = 2^{2^n}`],
      ['A conjunction fixes each attribute to 0, 1 or ? (don\'t care): 3ⁿ choices, plus the empty rule "always 0". That is much less than all functions:', R`|H_{conj}| = 3^n + 1:\quad n = 2 \Rightarrow 10 < 16,\quad n = 3 \Rightarrow 28 < 256`],
    ], tg: { title: 'Proof: ovvoru boolean function-um oru decision tree', steps: [
      'n attributes-oda endha boolean function f-ayum edunga.',
      '<b>Full</b> tree kattunga: root-la x₁, level 2-la ella node-layum x₂, …, level n-la xₙ. Ovvoru path-um n values-ayum fix pannum, so ovvoru path = sariyaa oru instance:',
      'Instance x-oda leaf-la f(x) label podunga. Appo tree ella x-kkum f(x) kudukkum, so tree = f:',
      'f endha function-aa irundhaalum tree aagum: tree space complete. (Ore function-ku niraiya trees; chinna trees-um irukkalaam.)',
      'Conjunction ovvoru attribute-ayum 0, 1 illa ? (don\'t care)-ku fix pannum: 3ⁿ choices + empty rule "eppovum 0". Ella functions-a vida romba kammi:'] } },
    help: { say: 'A full tree that asks every attribute on every path has one leaf for each possible input. Write the wanted answer on each leaf and you have any function you like. So no boolean function is missing from the space of trees.',
      words: [['Complete hypothesis space', L2s('a space that contains every possible target function', 'ella possible target functions-um irukura space')], ['Conjunction', L2s('an AND of conditions, e.g. Rain = Yes AND Evening = ?', 'conditions-oda AND, udhaaranam Rain = Yes AND Evening = ?')]],
      steps: [['XOR on A, B: full tree, 4 leaves = 4 instances.', R`(0,0) \to 0,\ (0,1) \to 1,\ (1,0) \to 1,\ (1,1) \to 0`], ['Conjunctions for n = 2:', R`3^2 + 1 = 10`], ['Functions conjunctions miss for n = 2:', R`16 - 10 = 6 \ (\text{XOR, XNOR, OR, NAND, } A \vee \neg B,\ \neg A \vee B)`], ['n = 3:', R`3^3 + 1 = 28 \text{ of } 256`]],
      answer: 'Trees: all 16 (n = 2) and all 256 (n = 3). Conjunctions: only 10 and 28.',
      tg: { say: 'Ovvoru path-layum ella attribute-ayum kekkura full tree-la ovvoru possible input-kkum oru leaf. Ovvoru leaf-layum vendiya answer ezhudhunga — endha function venumnaalum kidaikkum. So trees space-la endha boolean function-um miss aagaadhu.',
        steps: ['A, B mela XOR: full tree, 4 leaves = 4 instances.', 'n = 2-ku conjunctions:', 'n = 2-la conjunctions miss panra functions:', 'n = 3:'],
        answer: 'Trees: ella 16 (n = 2), ella 256 (n = 3). Conjunctions: 10, 28 mattum dhaan.' } },
    check: { q: 'Why can\'t Candidate-Elimination with conjunctions learn the staircase light (XOR)?', opts: [['It needs more examples', 'Adhukku innum examples venum'], ['XOR is not a conjunction, so it is not in its hypothesis space', 'XOR conjunction illa, so adhoda hypothesis space-la illa'], ['XOR has too many attributes', 'XOR-ku romba attributes']], ans: 1,
      why: 'A conjunction is true on one "corner block" of the inputs. XOR is true on (0,1) and (1,0), which no single AND covers. The tree space is complete, so it has XOR.', hint: 'Is XOR in the set of 10 conjunctions for n = 2?',
      tg: { q: 'Conjunctions use panra Candidate-Elimination yen staircase light (XOR)-a kathukka mudiyaadhu?', why: 'Conjunction inputs-la oru "corner block"-la mattum true. XOR (0,1), (1,0)-la true; endha single AND-um adha cover pannaadhu. Tree space complete, adhula XOR irukku.', hint: 'n = 2-oda 10 conjunctions-la XOR irukkaa?' } } },

  { k: 'New word', t: 'Greedy (hill-climbing) search through the space of trees', b: `
    ${wordBox('Greedy search (hill climbing)', 'At each step take the move that looks best <b>right now</b>, keep it, and never go back. Fast, but it can get stuck on a small hill (a local optimum).', `At each node: ${T(R`A^{*} = \arg\max_A \text{Gain}(S, A)`)}. One path through the space; no backtracking.`, 'ID3 starts from the empty tree, adds the attribute with the highest information gain, then repeats in each branch. It builds <b>one</b> tree, simple to complex.', { plain: 'Ovvoru step-layum <b>ippo</b> best-aa theriyura move-a eduthu, vechukittu, thirumbi pogaame munneru. Vegamaanadhu, aana chinna malai (local optimum)-la maattikkalaam.', ml: 'ID3 empty tree-la start panni, highest information gain attribute-a add pannum, appuram ovvoru branch-layum repeat. <b>Oru</b> tree mattum kattum, simple-la irundhu complex.' })}
    <p class="stepinfo">${L2s('Data: the <b>staircase light</b>. A and B are the two switches (Light = A XOR B); C says whether the fan is on (it has nothing to do with the light). Press <b>Play</b>: ID3 tries every attribute, keeps the best, and never comes back.', 'Data: <b>staircase light</b>. A, B rendu switches (Light = A XOR B); C = fan on-aa (light-oda sambandham illa). <b>Play</b> press pannunga: ID3 ovvoru attribute-ayum try panni, best-a vechukittu, thirumbi varave varaadhu.')}</p>
    <div class="anim" data-anim="greedy"></div>`,
    help: { say: 'Greedy search is like climbing a hill in fog: you always step uphill from where you stand. You reach a top quickly, but it may not be the highest top. ID3 climbs by information gain.',
      words: [['Greedy', L2s('choose what looks best now, without looking ahead', 'munnaadi yosikkaama ippo best-aa theriyuradha choose pannu')], ['Hill climbing', L2s('repeatedly move to the best neighbour', 'thirumba thirumba best neighbour-ku nagaru')], ['Local optimum', L2s('a point better than its neighbours but not the best overall', 'pakkathula irukuradha vida nalladhu, aana overall best illa')], ['Backtracking', L2s('going back to undo an earlier choice', 'munnaadi panna choice-a undo panna thirumbi poradhu')]],
      formula: [[R`A^{*} = \arg\max_A \text{Gain}(S, A)`, 'ID3 keeps the single attribute with the largest gain at each node and never goes back.']],
      steps: [['Root, 12 evenings, 6 ON and 6 OFF:', R`H(S) = 1`], ['Try A and B: each value still has 3 ON, 3 OFF.', R`\text{Gain}(A) = \text{Gain}(B) = 1 - 1 = 0`], ['Try C: C = 0 has [4 ON, 2 OFF], C = 1 has [2 ON, 4 OFF].', R`\text{Gain}(C) = 1 - 0.9183 = 0.0817`], ['Keep the best, C, and never reconsider it.', R`A^{*} = C`], ['Inside each branch A and B tie at 0; ID3 takes A, then B.', R`\text{leaves} = 4 + 4 = 8`]],
      answer: 'ID3 puts the useless C at the root and ends with 8 leaves; the tree "A then B" needs only 4.',
      tg: { say: 'Greedy search = pani-la malai yeradhu maadhiri: ninna idathula irundhu eppovum mela pogura step. Seekiram oru uchi varum, aana adhu dhaan periya uchi nu illa. ID3 information gain vechu yerudhu.',
        steps: ['Root, 12 evenings, 6 ON, 6 OFF:', 'A, B try pannunga: ovvoru value-layum innum 3 ON, 3 OFF.', 'C try pannunga: C = 0 [4 ON, 2 OFF], C = 1 [2 ON, 4 OFF].', 'Best C-a vechukko, thirumba yosikkaadhe.', 'Ovvoru branch-layum A, B 0-la tie; ID3 A, appuram B edukkum.'],
        answer: 'ID3 useless C-a root-la vechu 8 leaves-la mudikkum; "A appuram B" tree-ku 4 dhaan podhum.' } } },

  { k: 'Step 3 of the theory', t: 'ID3 as a search: four properties', b: `
    <p>${L2s('ID3 starts with the <b>empty tree</b> and moves from <b>simple to complex</b>: each step adds one test. The <b>evaluation function</b> that chooses the step is information gain.', 'ID3 <b>empty tree</b>-la start panni <b>simple-la irundhu complex</b>-ku pogum: ovvoru step-um oru test add pannum. Step-a choose panra <b>evaluation function</b> = information gain.')}</p>
    <table class="t"><tr><th>${L2s('Property of ID3', 'ID3-oda property')}</th><th>${L2s('Good side', 'Nalla pakkam')}</th><th>${L2s('Bad side', 'Mosamaana pakkam')}</th><th>${L2s('Compare: Candidate-Elimination', 'Compare: Candidate-Elimination')}</th></tr>
      <tr><td><b>1 · ${L2s('Complete space', 'Complete space')}</b>: ${L2s('all finite discrete-valued functions', 'ella finite discrete-valued functions')}</td><td>${L2s('the target is surely in H', 'target kandippaa H-la irukku')}</td><td>${L2s('H is huge, cannot be listed', 'H romba periyadhu, list panna mudiyaadhu')}</td><td>${L2s('incomplete H (conjunctions only)', 'incomplete H (conjunctions mattum)')}</td></tr>
      <tr><td><b>2 · ${L2s('One hypothesis', 'Oru hypothesis')}</b> ${L2s('kept at a time', 'oru nerathula')}</td><td>${L2s('cheap and fast', 'cheap, vegam')}</td><td>${L2s('cannot tell how many other trees fit; cannot ask useful queries', 'vera evlo trees fit aagum nu theriyaadhu; useful queries kekka mudiyaadhu')}</td><td>${L2s('keeps the whole version space', 'full version space-a vechukkum')}</td></tr>
      <tr><td><b>3 · ${L2s('No backtracking', 'Backtracking illa')}</b></td><td>${L2s('one pass, no undo cost', 'oru pass, undo cost illa')}</td><td>${L2s('can stop at a local optimum (staircase: 8 leaves, not 4)', 'local optimum-la nikkalaam (staircase: 4 illa, 8 leaves)')}</td><td>${L2s('—', '—')}</td></tr>
      <tr><td><b>4 · ${L2s('Uses all examples at each step', 'Ovvoru step-layum ella examples-um')}</b></td><td>${L2s('statistical decisions: robust to a few wrong labels (noise)', 'statistical decisions: sila thappu labels (noise)-ku robust')}</td><td>${L2s('needs all data at once (not incremental)', 'ella data-vum orey nerathula venum (incremental illa)')}</td><td>${L2s('one example at a time: a single wrong label can remove the true hypothesis', 'oru oru example-aa: oru thappu label unmaiyaana hypothesis-ayum remove pannidum')}</td></tr></table>
    <div class="remember">${L2s('<b>Exam line:</b> "ID3 performs a simple-to-complex, hill-climbing search through a complete hypothesis space, guided by information gain, keeping a single hypothesis and never backtracking."', '<b>Exam line:</b> "ID3 complete hypothesis space-la, information gain guide panna, oru hypothesis-a mattum vechukittu, backtrack pannaama simple-to-complex hill-climbing search pannum."')}</div>`,
    help: { say: 'ID3 searches a complete space, so the answer is always there, but it searches it greedily, keeping one tree and never going back, so it may not find the best tree. Using all examples at every step makes it tolerant to noise.',
      words: [['Evaluation function', L2s('the score used to compare the possible next steps (here: information gain)', 'adutha steps-a compare panna use panra score (inga: information gain)')], ['Simple-to-complex', L2s('start with the empty tree and add tests one by one', 'empty tree-la start panni tests-a onnu onnaa add pannu')], ['Noise', L2s('training examples with wrong labels or wrong values', 'thappaana labels illa values irukura training examples')]],
      steps: [['Space searched:', R`H = \text{all decision trees (complete)}`], ['Start state:', R`\text{the empty tree}`], ['Operator (one step):', R`\text{replace a leaf by a test on one attribute}`], ['Evaluation function:', R`\text{Gain}(S, A) \text{ on the examples at that node}`], ['Strategy:', R`\text{greedy, one hypothesis, no backtracking}`]],
      answer: 'Complete space + incomplete (greedy) search. The four properties: complete H, single hypothesis, no backtracking, statistical use of all examples.',
      tg: { say: 'ID3 complete space-a search pannum, so answer eppovum anga irukku; aana greedy-aa, oru tree mattum vechu, thirumbi pogaama search pannum, so best tree kidaikkaama pogalaam. Ovvoru step-layum ella examples-um use panradhaala noise-a thaangum.',
        steps: ['Search panra space:', 'Start state:', 'Operator (oru step):', 'Evaluation function:', 'Strategy:'],
        answer: 'Complete space + incomplete (greedy) search. Naalu properties: complete H, oru hypothesis, backtracking illa, ella examples-ayum statistical-aa use pannum.' } },
    check: { q: 'Why is ID3 less hurt by one wrongly labelled example than Candidate-Elimination?', opts: [['It ignores the labels', 'Adhu labels-a ignore pannum'], ['Each choice uses statistics (gain) over all examples, so one bad example changes little', 'Ovvoru choice-um ella examples mela statistics (gain) use pannum, so oru bad example konjam dhaan maathum'], ['It backtracks when it sees an error', 'Error paatha backtrack pannum']], ans: 1,
      why: 'Gain is computed from counts over all examples at the node; one wrong label shifts the counts slightly. Candidate-Elimination removes every hypothesis that disagrees with even one example.', hint: 'Think: does ID3 decide from one example, or from all of them together?',
      tg: { q: 'Oru thappu label example-aal Candidate-Elimination-a vida ID3-ku yen kammi badhippu?', why: 'Gain node-la irukura ella examples-oda counts-la irundhu varudhu; oru thappu label counts-a konjam dhaan maathum. Candidate-Elimination oru example-oda disagree panna kooda andha hypothesis-a remove pannidum.', hint: 'ID3 oru example vechu decide pannudhaa, illa ellathaiyum serthu vechaa?' } } },

  { k: 'Worked example', t: 'Greedy can miss the smallest tree (the staircase light)', b: `
    <p>${L2s('12 evenings at a staircase. A, B = the two switches, C = the fan. The light is ON exactly when one switch is up (A XOR B). By chance, the fan was on more often when the light was off.', 'Oru staircase-la 12 evenings. A, B = rendu switches, C = fan. Oru switch mattum mela irundha light ON (A XOR B). Chance-aa, light OFF-aa irundha nerathula fan adhigama on-la irundhuchu.')}</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">${STAIR_TABLE}
      <table class="t"><tr><th>${L2s('Attribute', 'Attribute')}</th><th>${L2s('groups [ON, OFF]', 'groups [ON, OFF]')}</th><th>${L2s('after', 'appuram')}</th><th>Gain</th></tr>
        <tr><td>A</td><td>[3, 3], [3, 3]</td><td>1.0000</td><td>0.0000</td></tr>
        <tr><td>B</td><td>[3, 3], [3, 3]</td><td>1.0000</td><td>0.0000</td></tr>
        <tr><td>C</td><td>[4, 2], [2, 4]</td><td>0.9183</td><td><b>0.0817</b> ✓</td></tr></table></div>
    <div style="display:flex;gap:30px;flex-wrap:wrap;align-items:flex-start;margin-top:8px">
      <div><b style="color:var(--red)">${L2s('ID3 (greedy): 8 leaves, depth 3', 'ID3 (greedy): 8 leaves, depth 3')}</b>${treeHtml(id3(ROWS, [0, 1, 2], 1))}</div>
      <div><b style="color:var(--acc)">${L2s('Smallest tree: 4 leaves, depth 2', 'Chinna tree: 4 leaves, depth 2')}</b>${treeHtml(minTree(ROWS, [0, 1, 2], 1))}</div></div>
    <div class="remember">${L2s('<b>Both trees fit all 12 evenings</b> and even give the same answers (both compute A XOR B), but greedy ID3 built a tree <b>twice as big</b>. A and B are useless <b>one at a time</b> and powerful <b>together</b>; a one-step look-ahead cannot see that. This is the price of "no backtracking".', '<b>Rendu trees-um 12 evenings-kkum fit aagudhu</b>, same answers kooda kudukkudhu (rendum A XOR B), aana greedy ID3 <b>rendu madangu periya</b> tree kattuchu. A, B <b>thani thaniyaa</b> useless, <b>serndhaa</b> powerful; oru step look-ahead adha paakka mudiyaadhu. Idhu dhaan "backtracking illa"-oda vilai.')}</div>`,
    help: { say: 'Compute the gain of every attribute at the root. C wins with a small gain, while A and B have zero gain on their own. After choosing C, ID3 must still ask A and B in both branches, so the tree doubles.',
      formula: [[R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)`, '']],
      symbols: [[T('S'), L2s('the 12 evenings', '12 evenings'), '6 ON, 6 OFF'], [T(R`S_{C=0}`), L2s('evenings with the fan off', 'fan off evenings'), '4 ON, 2 OFF'], [T(R`S_{C=1}`), L2s('evenings with the fan on', 'fan on evenings'), '2 ON, 4 OFF']],
      steps: [['Before:', R`H([6,6]) = 1`], ['A = 0 has 3 ON, 3 OFF; A = 1 also 3 ON, 3 OFF.', R`\text{Gain}(A) = 1 - \big(\tfrac{6}{12}(1) + \tfrac{6}{12}(1)\big) = 0`], ['B: the same counts.', R`\text{Gain}(B) = 0`], ['C groups:', R`H([4,2]) = -\tfrac46\log_2\tfrac46 - \tfrac26\log_2\tfrac26 = 0.3900 + 0.5283 = 0.9183`], ['C gain (both groups have entropy 0.9183):', R`\text{Gain}(C) = 1 - \big(\tfrac{6}{12}(0.9183) + \tfrac{6}{12}(0.9183)\big) = 0.0817`], ['Greedy: root = C. In C = 0 and in C = 1, A and B again have gain 0, so each branch needs A then B:', R`\text{leaves} = 4 + 4 = 8,\ \ \text{tests} = 7`], ['The smallest tree tests A, then B:', R`\text{leaves} = 4,\ \ \text{tests} = 3`]],
      answer: 'Gains: A = 0, B = 0, C = 0.0817. ID3: 8 leaves (7 tests). Smallest: 4 leaves (3 tests).',
      tg: { say: 'Root-la ovvoru attribute gain-um kandupidinga. C chinna gain-oda jeyikkudhu; A, B thani thaniyaa zero gain. C choose panna appuram, rendu branch-layum ID3 A, B kekkanum, so tree double aagudhu.',
        steps: ['Munnaadi:', 'A = 0-la 3 ON, 3 OFF; A = 1-layum 3 ON, 3 OFF.', 'B: adhe counts.', 'C groups:', 'C gain (rendu groups-um entropy 0.9183):', 'Greedy: root = C. C = 0, C = 1 rendulayum A, B gain thirumba 0, so ovvoru branch-kkum A appuram B venum:', 'Chinna tree A, appuram B test pannum:'],
        answer: 'Gains: A = 0, B = 0, C = 0.0817. ID3: 8 leaves (7 tests). Chinnadhu: 4 leaves (3 tests).' } },
    check: { q: 'Why did ID3 not find the 4-leaf tree?', opts: [['The 4-leaf tree is not in the space of trees', '4-leaf tree trees space-la illa'], ['It looks only one step ahead and never goes back, and A alone looks useless', 'Oru step mattum munnaadi paakkum, thirumbi pogaadhu; A thaniyaa useless-aa theriyudhu'], ['It ran out of examples', 'Examples theerndhu pochu']], ans: 1,
      why: 'The space is complete, so the 4-leaf tree exists. ID3 judges each attribute alone (gain of A = 0) and never undoes the choice of C.', hint: 'Which property of ID3 is "never undo a choice"?',
      tg: { q: 'ID3 yen 4-leaf tree-a kandupidikkala?', why: 'Space complete, so 4-leaf tree irukku. ID3 ovvoru attribute-ayum thaniyaa judge pannum (A gain = 0), C choice-a undo pannaadhu.', hint: '"Choice-a undo pannaadhe" — idhu ID3-oda endha property?' } } },

  { k: 'New word', t: 'Inductive bias: the assumptions behind every prediction', b: `
    ${wordBox('Inductive bias', 'The extra assumptions a learner makes so that it can answer for inputs it has <b>never seen</b>. Without them, it can only repeat the training data.', `The set of assumptions ${T('B')} such that, for every instance ${T(R`x_i`)}: ${T(R`(B \wedge D_c \wedge x_i) \vdash L(x_i, D_c)`)} (the prediction follows logically).`, 'ID3\'s bias: prefer shorter trees, with high-gain attributes near the root. Candidate-Elimination\'s bias: the target is a conjunction.', { plain: 'Learner <b>paakkaadha</b> inputs-ku answer solla podura extra assumptions. Avai illaama, training data-va thirumba solla mattum dhaan mudiyum.', ml: 'ID3 bias: chinna trees, high-gain attributes root kitta. Candidate-Elimination bias: target oru conjunction.' })}
    <p class="stepinfo">${L2s('Back to the tea shop. Press <b>Play</b>: the data removes rules one by one; then the remaining rules <b>vote</b> on the unseen day. Watch what happens with and without a bias.', 'Thirumba tea shop. <b>Play</b> press pannunga: data rules-a onnu onnaa remove pannum; appuram meedhi irukura rules paakkaadha day-ku <b>vote</b> pannum. Bias irundhaa, illaatti enna aagudhu nu paarunga.')}</p>
    <div class="anim" data-anim="vote"></div>`,
    help: { say: 'Induction means going from examples to a general rule. Logic alone cannot do that, because many rules fit the examples. The inductive bias is the missing assumption that makes the prediction a logical consequence.',
      words: [['Induction', L2s('reasoning from particular examples to a general rule', 'particular examples-la irundhu general rule-ku reasoning')], ['Deduction (⊢)', L2s('a conclusion that follows with certainty from the premises', 'premises-la irundhu uruthiyaa varra conclusion')], ['Unseen instance', L2s('an input that is not in the training data', 'training data-la illaadha input')]],
      formula: [[R`(B \wedge D_c \wedge x_i) \vdash L(x_i, D_c)`, 'The assumptions B that let the learner deduce its predictions.']],
      symbols: [[T('B'), L2s('the inductive bias (assumptions)', 'inductive bias (assumptions)'), '"prefer the shortest consistent tree"'], [T(R`D_c`), L2s('training examples of the target c', 'target c-oda training examples'), '3 days'], [T(R`x_i`), L2s('a new instance', 'oru pudhu instance'), 'rainy morning'], [T(R`L(x_i, D_c)`), L2s('the label the learner predicts', 'learner predict panra label'), 'No']],
      steps: [['Rules consistent with the 3 days:', R`VS = \{\text{evening},\ \text{rain} \vee \text{evening}\}`], ['Their votes for (rain, morning):', R`\text{evening} \to 0,\quad \text{rain} \vee \text{evening} \to 1`], ['No bias: 1 : 1, no prediction.', R`L(x) = ?`], ['Bias B = "prefer the tree with fewer leaves": evening (2 leaves) beats rain OR evening (3 leaves).', R`(B \wedge D \wedge x) \vdash L(x) = \text{No}`]],
      answer: 'With B = "shortest tree", the prediction No follows logically from B, the data and the new day.',
      tg: { say: 'Induction = examples-la irundhu general rule-ku poradhu. Logic mattum adha panna mudiyaadhu, yena niraiya rules examples-ku fit aagum. Inductive bias = prediction-a logical consequence aakkura missing assumption.',
        steps: ['3 days-oda consistent rules:', '(rain, morning)-ku avanga votes:', 'Bias illa: 1 : 1, prediction illa.', 'Bias B = "kammi leaves tree-a prefer pannu": evening (2 leaves) rain OR evening (3 leaves)-a jeyikkum.'],
        answer: 'B = "chinna tree" na, No prediction B, data, pudhu day-la irundhu logical-aa varudhu.' } } },

  { k: 'Step 4 of the theory', t: 'Why an unbiased learner can never generalise', b: `
    <p>${L2s('An <b>unbiased</b> learner uses H = all functions and keeps every consistent one (its version space). What does it say about an instance it has not seen?', '<b>Unbiased</b> learner H = ella functions eduthu, ella consistent-ayum vechukkum (version space). Paakkaadha instance-ku adhu enna sollum?')}</p>
    <div class="fbox">${tex(R`|VS| = 2^{|X| - k} \qquad\text{and for every unseen } x:\quad \#\{h \in VS: h(x) = 1\} = \#\{h \in VS: h(x) = 0\} = 2^{|X| - k - 1}`)}</div>
    <table class="t"><tr><th>${L2s('Example', 'Udhaaranam')}</th><th>|X|</th><th>k ${L2s('seen', 'paathadhu')}</th><th>|VS|</th><th>${L2s('vote on each unseen x', 'paakkaadha x-ku vote')}</th></tr>
      <tr><td>${L2s('Tea shop', 'Tea shop')} (n = 2)</td><td>4</td><td>3</td><td>2</td><td>1 : 1</td></tr>
      <tr><td>n = 3</td><td>8</td><td>5</td><td>8</td><td>4 : 4</td></tr>
      <tr><td>n = 4</td><td>16</td><td>10</td><td>64</td><td>32 : 32</td></tr></table>
    <div class="remember">${L2s('<b>Conclusion:</b> an unbiased learner can classify <b>only the training examples</b>; for every new input the vote is exactly 50 : 50. "A learner that makes no a priori assumptions has no rational basis for classifying unseen instances" (Mitchell). <b>Bias is not a defect; it is what makes learning possible.</b>', '<b>Conclusion:</b> unbiased learner <b>training examples-a mattum</b> classify pannum; ovvoru pudhu input-kkum vote sariyaa 50 : 50. Munnaadiye endha assumption-um illaadha learner-ku paakkaadha instances-a classify panna reason-e illa. <b>Bias oru kuraiyalla; adhu dhaan learning-a saathiyam aakkudhu.</b>')}</div>`,
    derive: { title: 'Proof: the version space votes 50 : 50 on every unseen instance', steps: [
      ['H = all boolean functions on X. A function is a list of |X| labels, one per instance.', R`|H| = 2^{|X|}`],
      ['The training data fixes the labels of the k seen instances. The other |X| − k labels are free:', R`|VS| = 2^{|X| - k}`],
      ['Pick an unseen instance x. Split VS into the functions with h(x) = 1 and with h(x) = 0. In each part the label of x is fixed and the other |X| − k − 1 free labels can be anything:', R`\#\{h(x) = 1\} = \#\{h(x) = 0\} = 2^{|X| - k - 1}`],
      ['So exactly half the version space says 1 and half says 0. Every unseen x gets a tie:', R`\frac{2^{|X|-k-1}}{2^{|X|-k}} = \frac12`],
      ['Only when k = |X| (every instance seen) is VS a single function, but then there is nothing left to predict. The learner has only <b>memorised</b>.', R`k = |X| \Rightarrow |VS| = 2^0 = 1`],
    ], tg: { title: 'Proof: paakkaadha ovvoru instance-kkum version space 50 : 50 vote', steps: [
      'H = X mela ella boolean functions. Oru function = |X| labels list, ovvoru instance-kkum onnu.',
      'Training data paatha k instances-oda labels-a fix pannudhu. Meedhi |X| − k labels free:',
      'Paakkaadha oru instance x edunga. VS-a h(x) = 1, h(x) = 0 functions-aa piringa. Rendu partlayum x label fix; matha |X| − k − 1 free labels edhu venumnaalum:',
      'So version space-la sariyaa paadhi 1, paadhi 0 sollum. Paakkaadha ovvoru x-kkum tie:',
      'k = |X| (ella instances-um paathaachu) aa irundha mattum VS oru function aagum, aana appo predict panna onnum illa. Learner <b>mugappaadam</b> mattum pannirukku.'] } },
    help: { say: 'If every function is allowed, the data fixes only the labels it shows you. For any new input, for each consistent function saying Yes there is a twin saying No. So the learner can never decide.',
      words: [['Unbiased learner', L2s('a learner whose H contains every possible function', 'H-la ella possible functions-um irukura learner')], ['Version space', L2s('all hypotheses consistent with the data', 'data-oda consistent-aana ella hypotheses')], ['Memorise', L2s('answer correctly only on inputs already seen', 'already paatha inputs-ku mattum correct-aa answer pannu')]],
      formula: [[R`|VS| = 2^{|X| - k}`, 'An unbiased learner after seeing k distinct instances.']],
      symbols: [[T('|X|'), L2s('number of instances', 'instances ennikkai'), '8 (n = 3)'], [T('k'), L2s('number of distinct instances seen', 'paatha distinct instances ennikkai'), '5'], [T('|VS|'), L2s('number of consistent functions', 'consistent functions ennikkai'), '8']],
      steps: [['n = 3: instances.', R`|X| = 2^3 = 8`], ['5 distinct instances seen, so 3 labels are free:', R`|VS| = 2^{8-5} = 2^3 = 8`], ['For one unseen instance, fix its label to 1: 2 free labels remain.', R`\#\{h(x) = 1\} = 2^2 = 4`], ['Fix it to 0:', R`\#\{h(x) = 0\} = 2^2 = 4`], ['Vote:', R`4 : 4 \Rightarrow \text{no prediction}`]],
      answer: '|VS| = 8 and the vote on each of the 3 unseen instances is 4 : 4.',
      tg: { say: 'Ella functions-um allowed-na, data kaattura labels-a mattum dhaan fix pannum. Endha pudhu input-kkum, Yes sollura ovvoru consistent function-kkum No sollura oru twin irukku. So learner decide-e panna mudiyaadhu.',
        steps: ['n = 3: instances.', '5 distinct instances paathaachu, so 3 labels free:', 'Paakkaadha oru instance label-a 1-ku fix pannunga: 2 free labels meedhi.', '0-ku fix pannunga:', 'Vote:'],
        answer: '|VS| = 8, paakkaadha 3 instances ovvonnukkum vote 4 : 4.' } },
    check: { q: 'An unbiased learner with n = 3 has seen 6 distinct instances. On an unseen instance, how many consistent functions say 1?', opts: ['1', '2', '4'], ans: 1,
      why: '|VS| = 2^(8 − 6) = 4. Fixing the label of x leaves 8 − 6 − 1 = 1 free label, so 2¹ = 2 functions say 1 and 2 say 0: half each.', hint: 'Fix the unseen label; count the remaining free labels: 2^(|X| − k − 1).',
      tg: { q: 'n = 3 unbiased learner 6 distinct instances paathirukku. Paakkaadha instance-ku evlo consistent functions 1 sollum?', why: '|VS| = 2^(8 − 6) = 4. x-a fix panna 8 − 6 − 1 = 1 free label, so 2¹ = 2 functions 1 sollum, 2 functions 0 sollum.', hint: 'Paakkaadha label-a fix pannunga; meedhi free labels: 2^(|X| − k − 1).' } } },

  { k: 'Step 5 of the theory', t: 'ID3\'s bias, and the two kinds of bias', b: `
    <div class="fbox">${L2s('<b>Inductive bias of ID3</b> (Mitchell): <b>shorter trees are preferred over larger trees</b>; more exactly, <b>trees that place high-information-gain attributes close to the root are preferred</b> over those that do not.', '<b>ID3-oda inductive bias</b> (Mitchell): <b>periya trees-a vida chinna trees prefer</b>; innum sariyaa, <b>high-information-gain attributes-a root kitta vekkura trees prefer</b>.')}</div>
    <p>${L2s('It is only <b>approximately</b> "shortest tree": the staircase light shows ID3 can return 8 leaves when 4 are enough. A breadth-first search (BFS-ID3) that tries all trees of depth 1, then depth 2, … would find the shortest exactly, but costs far more.', 'Idhu "shortest tree" <b>approximately</b> dhaan: staircase light-la 4 podhum-na kooda ID3 8 leaves kudukkalaam. Depth 1, appuram depth 2, … ella trees-ayum try panra breadth-first search (BFS-ID3) sariyaana shortest-a kandupidikkum, aana romba cost.')}</p>
    <table class="t"><tr><th></th><th>${L2s('Restriction (language) bias', 'Restriction (language) bias')}</th><th>${L2s('Preference (search) bias', 'Preference (search) bias')}</th></tr>
      <tr><td>${L2s('Where the bias lives', 'Bias enga irukku')}</td><td>${L2s('in the hypothesis space H: some rules cannot be written at all', 'hypothesis space H-la: sila rules-a ezhudhave mudiyaadhu')}</td><td>${L2s('in the search strategy: all rules can be written, some are tried first', 'search strategy-la: ella rules-um ezhudhalaam, sila rules modhalla try aagum')}</td></tr>
      <tr><td>${L2s('Example', 'Udhaaranam')}</td><td><b>Candidate-Elimination</b>: ${L2s('target must be a conjunction', 'target conjunction-aa irukkanum')}</td><td><b>ID3</b>: ${L2s('prefer short trees, high gain near the root', 'chinna trees, high gain root kitta')}</td></tr>
      <tr><td>${L2s('Space × search', 'Space × search')}</td><td>${L2s('incomplete H, complete search', 'incomplete H, complete search')}</td><td>${L2s('complete H, incomplete (greedy) search', 'complete H, incomplete (greedy) search')}</td></tr>
      <tr><td>${L2s('Risk', 'Risk')}</td><td>${L2s('the true target may not be in H at all', 'unmaiyaana target H-la illaama pogalaam')}</td><td>${L2s('may miss the best hypothesis, but the target is in H', 'best hypothesis miss aagalaam, aana target H-la irukku')}</td></tr></table>
    <div class="remember">${L2s('<b>Which is better?</b> A preference bias is usually more desirable: it works inside a complete space, so it never rules out the unknown target. Some learners combine both (e.g. linear regression with gradient descent: linear functions only = restriction, and the search path = preference).', '<b>Edhu better?</b> Preference bias dhaan usual-aa nalladhu: complete space-kulla work aagum, so theriyaadha target-a eppovum exclude pannaadhu. Sila learners rendaiyum use pannum (udhaaranam gradient descent-oda linear regression: linear functions mattum = restriction, search path = preference).')}</div>`,
    help: { say: 'There are two places to put a bias: in what the learner is allowed to say (restriction) or in what it tries first (preference). Candidate-Elimination restricts; ID3 prefers.',
      words: [['Restriction bias', L2s('limit the hypothesis space (language bias)', 'hypothesis space-a limit pannu (language bias)')], ['Preference bias', L2s('order the search so some hypotheses win (search bias)', 'sila hypotheses jeyikkura maadhiri search-a order pannu (search bias)')], ['BFS-ID3', L2s('breadth-first search over trees by depth; finds the shallowest consistent tree', 'depth vaariyaa trees mela breadth-first search; romba aazham illaadha consistent tree-a kandupidikkum')]],
      steps: [['Candidate-Elimination, n = 2: H has only the conjunctions.', R`|H_{conj}| = 10 \text{ of } 16`], ['It searches H completely (keeps all consistent conjunctions).', R`\text{bias in } H \Rightarrow \text{restriction}`], ['ID3: H = all trees, every one of the 16 functions is there.', R`|H_{trees}| \text{ covers } 16 \text{ of } 16`], ['It returns the first tree its greedy search reaches.', R`\text{bias in the search} \Rightarrow \text{preference}`]],
      answer: 'Candidate-Elimination: restriction bias (conjunctions). ID3: preference bias (short trees, high gain near root).',
      tg: { say: 'Bias-a rendu idathula vekkalaam: learner enna solla mudiyum (restriction), illa edha modhalla try pannum (preference). Candidate-Elimination restrict pannum; ID3 prefer pannum.',
        steps: ['Candidate-Elimination, n = 2: H-la conjunctions mattum.', 'Adhu H-a complete-aa search pannum (ella consistent conjunctions-um vechukkum).', 'ID3: H = ella trees, 16 functions-um anga irukku.', 'Greedy search modhalla reach panra tree-a return pannum.'],
        answer: 'Candidate-Elimination: restriction bias (conjunctions). ID3: preference bias (chinna trees, high gain root kitta).' } },
    check: { q: 'ID3 searches a complete space but prefers shorter trees. Its bias is a…', opts: [['restriction (language) bias', 'restriction (language) bias'], ['preference (search) bias', 'preference (search) bias'], ['no bias at all', 'bias-e illa']], ans: 1,
      why: 'Nothing is removed from H; the bias comes from the order of the greedy search, so it is a preference bias.', hint: 'Is the bias in "what can be said" or in "what is tried first"?',
      tg: { q: 'ID3 complete space-a search pannum, aana chinna trees-a prefer pannum. Adhoda bias…', why: 'H-la irundhu edhuvum remove aagala; bias greedy search order-la irundhu varudhu, so preference bias.', hint: 'Bias "enna solla mudiyum"-la irukkaa, illa "edha modhalla try pannum"-la irukkaa?' } } },

  { k: 'Step 6 of the theory', t: 'Occam\'s razor: prefer the simplest hypothesis that fits', b: `
    <p class="big">${L2s('<b>Occam\'s razor:</b> prefer the simplest hypothesis that fits the data. ID3\'s bias is one form of it. Is it justified?', '<b>Occam\'s razor:</b> data-ku fit aagura simple-aana hypothesis-a prefer pannu. ID3 bias adhoda oru form. Idhu sari dhaanaa?')}</p>
    <div class="story2">
      <div class="sq good"><b>${L2s('For: short hypotheses are rare', 'Aadharavu: chinna hypotheses kammi')}</b><p>${L2s('There are far fewer short trees than long ones. If a short tree fits 10 examples, that is unlikely to be luck. A huge space always contains some tree that fits by coincidence.', 'Periya trees-a vida chinna trees romba kammi. Oru chinna tree 10 examples-ku fit aanaa, adhu luck-aa irukka chance kammi. Periya space-la coincidence-aa fit aagura tree eppovum irukkum.')}</p></div>
      <div class="sq bad"><b>${L2s('Against: "short" is not special', 'Ethir: "chinnadhu" special illa')}</b><p>${L2s('(1) The same counting works for <b>any</b> small set of hypotheses (e.g. "trees with exactly 17 leaves that test A₁ first"), so why trust short ones in particular? (2) Size depends on the <b>representation</b>: two learners with different attribute sets can call different hypotheses "simple".', '(1) Adhe counting <b>endha</b> chinna set-kkum work aagum (udhaaranam "A₁ modhalla test panra sariyaa 17 leaves trees"), appo chinna trees-a mattum yen nambanum? (2) Size <b>representation</b>-a poruthadhu: vera attribute sets irukura rendu learners vera vera hypotheses-a "simple" nu sollalaam.')}</p></div></div>
    <table class="t"><tr><th>${L2s('Hypothesis set (10 boolean attributes)', 'Hypothesis set (10 boolean attributes)')}</th><th>|H|</th><th>${L2s('chance some h fits m = 10 random labels by luck', 'm = 10 random labels-a edho oru h luck-la fit panna chance')}</th></tr>
      <tr><td>${L2s('trees with at most 2 leaves', 'adhigabatcham 2 leaves trees')}</td><td>22</td><td>${T(R`\le 22 \cdot 2^{-10} = 0.0215`)}</td></tr>
      <tr><td>${L2s('all boolean functions (any tree)', 'ella boolean functions (endha tree-um)')}</td><td>${T(R`2^{1024}`)}</td><td>${L2s('certain: 2^1014 of them fit exactly', 'uruthi: avangala-la 2^1014 sariyaa fit aagum')}</td></tr></table>`,
    derive: { title: 'The counting argument for Occam\'s razor', steps: [
      ['Suppose the labels were pure noise: each of m labels is a fair coin, unrelated to the attributes. A <b>fixed</b> hypothesis h matches all m labels with probability:', R`P(h \text{ fits}) = \left(\tfrac12\right)^m = 2^{-m}`],
      ['For a set H of hypotheses, the chance that <b>at least one</b> fits is at most the sum of the single chances (union bound):', R`P(\exists h \in H \text{ that fits}) \le |H| \cdot 2^{-m}`],
      ['Short trees, 10 boolean attributes: the 2 constant trees plus 2 one-test trees per attribute (x or not x):', R`|H_{short}| = 2 + 10 \times 2 = 22`],
      ['With m = 10 examples, finding a short tree that fits pure noise is unlikely. So if a short tree fits the real data, it probably reflects a real pattern:', R`22 \cdot 2^{-10} = \tfrac{22}{1024} = 0.0215`],
      ['All functions of 10 attributes: |X| = 2¹⁰ = 1024. The bound is useless, and in fact 2^(1024−10) functions fit any 10 labels. A long hypothesis that fits proves nothing:', R`|H_{all}| \cdot 2^{-10} = 2^{1024-10} = 2^{1014} \gg 1`],
      ['The same bound holds for <b>any</b> small set, not only "short" ones: this is the main objection to Occam\'s razor.', R`|H_{\text{any small set}}| \cdot 2^{-m} \ \text{also small}`],
    ], tg: { title: 'Occam\'s razor-kkaana counting argument', steps: [
      'Labels ellam pure noise nu vechukkonga: m labels ovvonnum fair coin, attributes-oda sambandham illa. Oru <b>fixed</b> hypothesis h ella m labels-ayum match panna chance:',
      'Hypotheses set H-la <b>kuraindhadhu onnu</b> fit aagura chance ≤ thani chances-oda sum (union bound):',
      'Chinna trees, 10 boolean attributes: 2 constant trees + ovvoru attribute-kkum 2 one-test trees (x illa not x):',
      'm = 10 examples-la, pure noise-ku fit aagura chinna tree kidaikkura chance kammi. So real data-ku oru chinna tree fit aanaa, adhu unmaiyaana pattern-aa irukka chance adhigam:',
      '10 attributes-oda ella functions: |X| = 2¹⁰ = 1024. Bound useless; unmaiyil endha 10 labels-kkum 2^(1024−10) functions fit aagum. Fit aagura periya hypothesis edhaiyum prove pannaadhu:',
      'Idhe bound <b>endha</b> chinna set-kkum work aagum, "chinnadhu"-kku mattum illa: idhu dhaan Occam\'s razor-ku main objection.'] } },
    help: { say: 'A small family of hypotheses rarely contains a member that fits random data, so a small hypothesis that fits is good evidence. A huge family always contains members that fit by chance. The weak point: any small family has this property, not just the "short" one.',
      words: [['Occam\'s razor', L2s('prefer the simplest hypothesis consistent with the data', 'data-oda consistent-aana simple hypothesis-a prefer pannu')], ['Union bound', L2s('P(A or B or …) ≤ P(A) + P(B) + …', 'P(A or B or …) ≤ P(A) + P(B) + …')], ['Representation', L2s('the attributes and language used to write hypotheses', 'hypotheses ezhudha use panra attributes, language')]],
      formula: [[R`P(\text{lucky fit}) \le |H| \cdot 2^{-m}`, 'Chance that some wrong hypothesis fits m random examples by luck (union bound).']],
      symbols: [[T('|H|'), L2s('number of hypotheses we might choose from', 'naama choose panna kooda hypotheses ennikkai'), '22'], [T('m'), L2s('number of training examples', 'training examples ennikkai'), '10'], [T(R`2^{-m}`), L2s('chance one fixed h fits m coin-flip labels', 'oru fixed h m coin-flip labels-a fit panna chance'), R`\tfrac{1}{1024}`]],
      steps: [['One hypothesis, 10 random labels:', R`2^{-10} = 0.000977`], ['22 short hypotheses:', R`22 \times 0.000977 = 0.0215`], ['1024 hypotheses with m = 20:', R`1024 \times 2^{-20} = 2^{-10} = 0.000977`], ['256 hypotheses (all functions, n = 3) with m = 6:', R`256 \times 2^{-6} = 4 \;(\text{bound} > 1: \text{useless})`]],
      answer: 'Small |H| or large m makes a lucky fit unlikely (0.0215, 0.000977); a huge |H| makes the bound useless (4).',
      tg: { say: 'Chinna hypotheses family-la random data-ku fit aagura member arithaa irukkum, so fit aagura chinna hypothesis nalla evidence. Periya family-la chance-aa fit aagura members eppovum irukkum. Balaveenam: endha chinna family-kkum indha property irukku, "short" family-kku mattum illa.',
        steps: ['Oru hypothesis, 10 random labels:', '22 chinna hypotheses:', 'm = 20-la 1024 hypotheses:', 'm = 6-la 256 hypotheses (ella functions, n = 3):'],
        answer: 'Chinna |H| illa periya m → lucky fit chance kammi (0.0215, 0.000977); romba periya |H| → bound useless (4).' } },
    check: { q: 'Which statement is the standard objection to Occam\'s razor?', opts: [['Short hypotheses never fit the data', 'Chinna hypotheses data-ku eppovum fit aagaadhu'], ['The counting argument works for any small set of hypotheses, and "short" depends on the representation', 'Counting argument endha chinna set-kkum work aagum; "chinnadhu" representation-a poruthadhu'], ['Long hypotheses are always more accurate', 'Periya hypotheses eppovum adhiga accurate']], ans: 1,
      why: 'Nothing in the argument singles out short hypotheses; and what is short changes when the attributes change.', hint: 'Mitchell gives two objections: arbitrary small sets, and representation.',
      tg: { q: 'Occam\'s razor-kku standard objection edhu?', why: 'Argument-la chinna hypotheses-a mattum special-aa kaattura edhuvum illa; attributes maarina "chinnadhu"-um maarum.', hint: 'Mitchell rendu objections tharaaru: arbitrary chinna sets, representation.' } } },

  { k: 'Worked example', t: 'A short tree vs a long tree on train and test data', b: `
    <p>${L2s('True rule: <b>Buy = A</b>. The training set has all 8 instances of (A, B, C), but one label is <b>wrong</b> (noise): (1, 1, 1) is recorded as 0. Test data = the true rule on all 8 instances.', 'Unmaiyaana rule: <b>Buy = A</b>. Training set-la (A, B, C)-oda 8 instances-um irukku, aana oru label <b>thappu</b> (noise): (1, 1, 1) 0 nu record aagirukku. Test data = 8 instances-kkum unmaiyaana rule.')}</p>
    <table class="t"><tr><th>${L2s('Tree', 'Tree')}</th><th>${L2s('tests', 'tests')}</th><th>leaves</th><th>${L2s('train accuracy', 'train accuracy')}</th><th>${L2s('test accuracy', 'test accuracy')}</th></tr>
      <tr><td>${L2s('Short: "A?" (stop after the root)', 'Chinnadhu: "A?" (root-oda nirutthu)')}</td><td>1</td><td>2</td><td>7/8 = 87.5%</td><td><b>8/8 = 100%</b></td></tr>
      <tr><td>${L2s('Long: ID3 grown until pure (A, then B, then C)', 'Periyadhu: pure aagura varaikkum ID3 (A, appuram B, appuram C)')}</td><td>3</td><td>4</td><td><b>8/8 = 100%</b></td><td>7/8 = 87.5%</td></tr></table>
    <p>${L2s('The same thing happens on real data. scikit-learn, 300 points, 15% labels flipped (Example 4):', 'Real data-layum idhe nadakkum. scikit-learn, 300 points, 15% labels flip (Example 4):')}</p>
    <table class="t"><tr><th>max_depth</th><th>leaves</th><th>train</th><th>test</th></tr><tr><td>1</td><td>2</td><td>0.705</td><td>0.740</td></tr><tr><td>4</td><td>15</td><td>0.870</td><td><b>0.830</b></td></tr><tr><td>None (${L2s('grow fully', 'full-aa valarthu')})</td><td>47</td><td><b>1.000</b></td><td>0.740</td></tr></table>
    <div class="remember">${L2s('<b>Lesson:</b> the long tree "explains" the noisy label perfectly and pays for it on new data. A preference for shorter trees (plus pruning, in a later topic) is a defence against <b>overfitting</b>. But too short is also bad: depth 1 underfits (0.740).', '<b>Paadam:</b> periya tree noisy label-a perfect-aa "explain" pannudhu, pudhu data-la adhukku vilai kudukkudhu. Chinna trees-a prefer panradhu (kooda pruning, adutha topic-la) <b>overfitting</b>-ku defence. Aana romba chinnadhum mosam: depth 1 underfit (0.740).')}</div>`,
    help: { say: 'The long tree adds tests just to fit one wrong label. On the true rule it gets that region wrong. The short tree accepts one training mistake and is right everywhere on the test data.',
      words: [['Overfitting', L2s('fitting the training data (including its noise) so closely that accuracy on new data drops', 'training data-va (noise-oda serthu) romba close-aa fit panni pudhu data accuracy kora-yradhu')], ['Underfitting', L2s('a model too simple to capture the real pattern', 'unmaiyaana pattern-a pidikka mudiyaadha romba simple model')]],
      steps: [['Root: 8 rows, 3 positive (A = 1 rows except (1,1,1)) and 5 negative.', R`H([3,5]) = 0.9544`], ['Gain of A (A = 0: [0, 4] pure, A = 1: [3, 1]):', R`0.9544 - \tfrac48(0) - \tfrac48(0.8113) = 0.5488`], ['Gains of B and C:', R`\text{Gain}(B) = \text{Gain}(C) = 0.0488`], ['ID3 continues in A = 1 ([3, 1], H = 0.8113): B and C tie at 0.3113, so B, then C for the last mixed pair.', R`\text{leaves} = 4`], ['Short tree on train: wrong only on (1,1,1). On test: right everywhere.', R`7/8 = 87.5\%,\quad 8/8 = 100\%`], ['Long tree: right on all training rows, wrong on (1,1,1) in the test.', R`8/8 = 100\%,\quad 7/8 = 87.5\%`]],
      answer: 'Short tree: train 87.5%, test 100%. Long tree: train 100%, test 87.5%.',
      tg: { say: 'Periya tree oru thappu label-a fit panna mattum tests add pannudhu. Unmaiyaana rule-la andha region-a thappaa sollum. Chinna tree oru training mistake-a accept panni, test data-la ellaa idathulayum correct.',
        steps: ['Root: 8 rows, 3 positive ((1,1,1) thavira A = 1 rows), 5 negative.', 'A gain (A = 0: [0, 4] pure, A = 1: [3, 1]):', 'B, C gains:', 'ID3 A = 1-la thodarum ([3, 1], H = 0.8113): B, C 0.3113-la tie, so B, appuram kadaisi mixed pair-ku C.', 'Chinna tree train-la: (1,1,1)-la mattum thappu. Test-la: ellaame correct.', 'Periya tree: ella training rows-um correct, test-la (1,1,1) thappu.'],
        answer: 'Chinna tree: train 87.5%, test 100%. Periya tree: train 100%, test 87.5%.' } },
    check: { q: 'The full tree has 100% training accuracy but lower test accuracy than the short tree. This is…', opts: [['underfitting', 'underfitting'], ['overfitting', 'overfitting'], ['a restriction bias', 'oru restriction bias']], ans: 1,
      why: 'It has fitted the noise in the training data, which does not hold on new data.', hint: 'Too close to the training data, worse on new data.',
      tg: { q: 'Full tree-ku 100% training accuracy, aana chinna tree-a vida test accuracy kammi. Idhu…', why: 'Training data-la irukura noise-a fit pannirukku; adhu pudhu data-la varaadhu.', hint: 'Training data-kku romba close, pudhu data-la mosam.' } } },

  { k: 'Common mistakes', t: 'What students get wrong in this topic', b: `
    <table class="t"><tr><th>${L2s('Mistake', 'Thappu')}</th><th>${L2s('Why it is wrong', 'Yen thappu')}</th><th>${L2s('Correct', 'Sari')}</th></tr>
      <tr><td>${L2s('"With n attributes there are 2ⁿ hypotheses"', '"n attributes-ku 2ⁿ hypotheses"')}</td><td>${L2s('2ⁿ is the number of <b>instances</b>', '2ⁿ = <b>instances</b> ennikkai')}</td><td>${T(R`|H_{all}| = 2^{2^n}`)}</td></tr>
      <tr><td>${L2s('Writing 2^(2ⁿ) as (2²)ⁿ = 4ⁿ', '2^(2ⁿ)-a (2²)ⁿ = 4ⁿ nu ezhudhuradhu')}</td><td>${L2s('a tower of powers is read from the top: 2^(2³) = 2⁸ = 256, but 4³ = 64', 'power tower mela-la irundhu padikkanum: 2^(2³) = 2⁸ = 256, aana 4³ = 64')}</td><td>${T(R`2^{(2^n)}`)}</td></tr>
      <tr><td>${L2s('"ID3 always finds the smallest tree"', '"ID3 eppovum chinna tree-a kandupidikkum"')}</td><td>${L2s('greedy, no backtracking: staircase gives 8 leaves, best is 4', 'greedy, backtracking illa: staircase 8 leaves, best 4')}</td><td>${L2s('ID3 prefers short trees only approximately', 'ID3 chinna trees-a approximately dhaan prefer pannum')}</td></tr>
      <tr><td>${L2s('"ID3\'s hypothesis space is incomplete"', '"ID3 hypothesis space incomplete"')}</td><td>${L2s('the <b>space</b> is complete; the <b>search</b> is incomplete', '<b>space</b> complete; <b>search</b> dhaan incomplete')}</td><td>${L2s('complete H, incomplete search → preference bias', 'complete H, incomplete search → preference bias')}</td></tr>
      <tr><td>${L2s('"Bias is bad; the best learner has no bias"', '"Bias mosam; best learner-ku bias illa"')}</td><td>${L2s('an unbiased learner votes 50 : 50 on every unseen instance', 'unbiased learner paakkaadha ovvoru instance-kkum 50 : 50 vote pannum')}</td><td>${L2s('bias is necessary to generalise', 'generalise panna bias avasiyam')}</td></tr>
      <tr><td>${L2s('Mixing up restriction and preference bias', 'Restriction, preference bias kozhappam')}</td><td>${L2s('Candidate-Elimination restricts H; ID3 orders the search', 'Candidate-Elimination H-a restrict pannum; ID3 search-a order pannum')}</td><td>${L2s('ask: is the bias in H, or in the search?', 'kelunga: bias H-la-vaa, search-la-vaa?')}</td></tr>
      <tr><td>${L2s('"100% training accuracy = best tree"', '"100% training accuracy = best tree"')}</td><td>${L2s('the long tree fits noise; its test accuracy drops', 'periya tree noise-a fit pannum; test accuracy kora-yum')}</td><td>${L2s('judge trees on test data; prefer the simpler one', 'test data-la judge pannunga; simple-aanadha prefer pannunga')}</td></tr></table>`,
    help: { say: 'Keep the two counts apart (instances vs functions), keep space and search apart (complete vs greedy), and remember that bias is needed, not avoided.',
      steps: [['Instances vs functions for n = 3:', R`2^3 = 8 \quad\text{vs}\quad 2^{2^3} = 2^8 = 256`], ['Wrong reading of the tower:', R`(2^2)^3 = 4^3 = 64 \ne 256`], ['ID3 on the staircase light:', R`8 \text{ leaves} > 4 \text{ leaves (smallest)}`], ['Unbiased learner, n = 3, k = 5:', R`\text{vote} = 4 : 4`]],
      answer: 'Hypotheses = 2^(2ⁿ), not 2ⁿ; ID3 = complete space, greedy search; bias is necessary.',
      tg: { say: 'Rendu counts-ayum (instances vs functions) pirichu vechukkonga, space-um search-um pirichu vechukkonga (complete vs greedy), bias thavirkka vendiyadhu illa, avasiyam nu nyaabagam vechukkonga.',
        steps: ['n = 3-ku instances vs functions:', 'Tower-a thappaa padicha:', 'Staircase light-la ID3:', 'Unbiased learner, n = 3, k = 5:'],
        answer: 'Hypotheses = 2^(2ⁿ), 2ⁿ illa; ID3 = complete space, greedy search; bias avasiyam.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the greedy choice, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Picture:</b> what that line means. <b>Right:</b> every variable, what it means and how it got its value. Data: the 12 staircase evenings, at the root. Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Picture:</b> andha line-oda artham. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. Data: 12 staircase evenings, root-la. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'best_attribute is one greedy step: it computes the gain of each attribute, keeps only the best so far, and returns one answer. Nothing else is remembered, so ID3 can never come back to another choice.',
      formula: [[R`A^{*} = \arg\max_{A \in \{A, B, C\}} \text{Gain}(S, A)`, 'ID3 keeps the single attribute with the largest gain at each node and never goes back.']],
      symbols: [['<code>attrs</code>', L2s('the attributes still available', 'innum available-aa irukura attributes'), '["A", "B", "C"]'], ['<code>g</code>', L2s('gain of the attribute tried now', 'ippo try panra attribute gain'), '0.0, 0.0, 0.0817'], ['<code>best</code>', L2s('the best attribute so far', 'ippo varaikkum best attribute'), 'A → A → C'], ['<code>best_gain</code>', L2s('its gain', 'adhoda gain'), '−1 → 0.0 → 0.0817']],
      steps: [['Start: best = None, best_gain = −1 (any real gain beats −1).', R`\text{best\_gain} = -1`], ['a = "A": gain 0.0 > −1, keep A.', R`\text{best} = A,\ 0.0`], ['a = "B": gain 0.0 is not > 0.0 (a tie keeps the first).', R`\text{best} = A`], ['a = "C": gain 0.0817 > 0.0, replace.', R`\text{best} = C,\ 0.0817`], ['Return "C". A and B are forgotten: no backtracking.', R`A^{*} = C`]],
      answer: 'best_attribute(rows, ["A", "B", "C"]) returns "C", the same as the hand working.',
      tg: { say: 'best_attribute = oru greedy step: ovvoru attribute gain-um kandupidichu, ippo varaikkum best-a mattum vechukittu, oru answer return pannum. Vera edhuvum nyaabagam illa, so ID3 vera choice-ku thirumbi varave mudiyaadhu.',
        steps: ['Start: best = None, best_gain = −1 (endha real gain-um −1-a jeyikkum).', 'a = "A": gain 0.0 > −1, A-a vechukko.', 'a = "B": gain 0.0 > 0.0 illa (tie-la first dhaan irukkum).', 'a = "C": gain 0.0817 > 0.0, maathu.', '"C" return. A, B marandhaachu: backtracking illa.'],
        answer: 'best_attribute(rows, ["A", "B", "C"]) "C" return pannum — hand working-la vandha adhe.' } } },
 ],

 mathlab: [
  { t: 'Hypothesis-space size explorer', tag: 'Step 1',
    intro: { word: 'Size of the hypothesis space', plain: 'How many different rules a learner could choose from. With every new yes/no attribute this number does not just grow, it <b>squares</b>.',
      maths: `${T(R`|X| = 2^n`)} instances, ${T(R`|H_{all}| = 2^{2^n}`)} boolean functions, ${T(R`|H_{conj}| = 3^n + 1`)} conjunctions. The graph uses ${T(R`\log_{10}`)} (the number of digits), otherwise the curve would leave the screen at n = 4.`,
      ml: 'ID3 works in the complete space of all trees (the top curve), which can never be listed for real problems. So it searches greedily and relies on a preference bias. Candidate-Elimination works in the small conjunction space (the bottom curve): a restriction bias.',
      eg: 'n = 4: 16 instances and 65 536 functions; n = 6: 64 instances and about 1.8 × 10¹⁹ functions.',
      tg: { plain: 'Learner choose panna kooda evlo vera vera rules irukku. Ovvoru pudhu yes/no attribute-kkum indha number valarradhu mattum illa, <b>square</b> aagudhu.',
        maths: `${T(R`|X| = 2^n`)} instances, ${T(R`2^{2^n}`)} functions, ${T(R`3^n + 1`)} conjunctions. Graph ${T(R`\log_{10}`)} (digits ennikkai) use pannudhu, illaatti n = 4-laye curve screen-a vittu poidum.`,
        ml: 'ID3 ella trees-oda complete space-la (mela irukura curve) work pannum; real problems-ku adha list-e panna mudiyaadhu. So greedy-aa search panni preference bias-a nambum. Candidate-Elimination chinna conjunction space-la (keezha curve): restriction bias.',
        eg: 'n = 4: 16 instances, 65 536 functions; n = 6: 64 instances, sumaar 1.8 × 10¹⁹ functions.' } },
    say: 'Move the slider <b>n</b> (number of yes/no attributes). Watch the three curves, the coloured <b>zone</b>, the verdict and the lit row of the table. Then press <b>Start the tour</b> to see why the top curve explodes.',
    say_tg: 'Slider <b>n</b>-a (yes/no attributes ennikkai) nagatthunga. Moonu curves, colour <b>zone</b>, verdict, table-la light aagura row paarunga. Appuram <b>Start the tour</b> press panni mela curve yen vedikkudhu nu paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('n ≤ 4: every function can be listed', 'n ≤ 4: ella functions-ayum list pannalaam')}</span><span class="z-mid">⚠ ${L2('n = 5: billions, careful', 'n = 5: billions, care-aa')}</span><span class="z-bad">❌ ${L2('n ≥ 6: impossible to list, need search + bias', 'n ≥ 6: list panna mudiyaadhu, search + bias venum')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when n changes (impact table)', 'n maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const LG = Math.log10(2);
      const BANDS = [{ x1: 1, x2: 4.5, color: '#0f766e', label: '✅ list all' }, { x1: 4.5, x2: 5.5, color: '#d97706', label: '⚠' }, { x1: 5.5, x2: 7, color: '#c9403a', label: '❌ impossible' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 7], y: [0, 40], xlabel: 'n = number of yes/no attributes', ylabel: 'log10(count) = number of digits', bands: BANDS,
        fns: [{ f: n => Math.pow(2, n) * LG, color: '#2e44b8', width: 3.5, label: 'all functions 2^(2^n)' }, { f: n => Math.log10(Math.pow(3, n) + 1), color: '#6d4bc2', width: 2.5, dash: true, label: 'conjunctions 3^n+1' }, { f: n => n * LG, color: '#0f766e', width: 2.5, label: 'instances 2^n' }],
        hlines: [{ y: Math.log10(1e9 * 3.156e7), label: 'one year of listing at 10^9 per second' }] });
      const verdict = n => n <= 4 ? `<div class="zverdict z-ok">${L2(`✅ <b>Small space</b>: ${pow2(Math.pow(2, n))} functions. A computer can list and test every one at once, so even an unbiased search is possible (but it still cannot generalise).`, `✅ <b>Chinna space</b>: ${pow2(Math.pow(2, n))} functions. Computer ellathaiyum udane list panni test pannalaam (aana generalise panna mudiyaadhu).`)}</div>`
        : n === 5 ? `<div class="zverdict z-mid">${L2('⚠ <b>Careful</b>: 4 294 967 296 functions. Only listing them takes about 4 seconds at a billion per second; checking each against the data takes much longer.', '⚠ <b>Care-aa</b>: 4 294 967 296 functions. Billion per second-la list panna mattum sumaar 4 seconds; ovvonnaiyum data-oda check panna innum romba neram.')}</div>`
        : `<div class="zverdict z-bad">${L2(`❌ <b>Not possible</b>: about ${pow2(Math.pow(2, n))} functions, about ${fmtYrs(yearsToList(Math.pow(2, n)))} years to list. A learner <b>must</b> search cleverly (greedy, like ID3) and use a bias.`, `❌ <b>Mudiyaadhu</b>: sumaar ${pow2(Math.pow(2, n))} functions, list panna sumaar ${fmtYrs(yearsToList(Math.pow(2, n)))} varusham. Learner smart-aa search (ID3 maadhiri greedy) pannanum, bias use pannanum.`)}</div>`;
      let n = 3;
      const go = () => {
        const X = Math.pow(2, n);
        pl.draw({ points: [{ x: n, y: X * LG, label: `2^${X}` }, { x: n, y: Math.log10(Math.pow(3, n) + 1), color: '#6d4bc2', label: `${Math.pow(3, n) + 1}` }, { x: n, y: n * LG, color: '#0f766e', label: `${X}`, left: true }] });
        el.querySelector('.zv').innerHTML = verdict(n);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">|H| = 2^${X}</div>${tex(`|X| = 2^{${n}} = ${X}`)}${tex(`|H_{all}| = 2^{|X|} = 2^{${X}} = ${pow2tex(X)}`)}${tex(`\\log_{10}|H_{all}| = ${X} \\times 0.30103 = ${(X * LG).toFixed(2)}`)}${tex(`|H_{conj}| = 3^{${n}} + 1 = ${Math.pow(3, n) + 1}`)}<p class="stepinfo">${L2(`Conjunctions cover only a tiny part: ${Math.pow(3, n) + 1} of ${pow2(X)}.`, `Conjunctions romba chinna part mattum: ${pow2(X)}-la ${Math.pow(3, n) + 1}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>|X| = 2ⁿ</th><th>|H| = 2^(2ⁿ)</th><th>3ⁿ + 1</th><th>${L2('time to list at 10⁹/s', '10⁹/s-la list panna time')}</th><th>zone</th></tr>${[1, 2, 3, 4, 5, 6, 7, 8].map(k => { const x = Math.pow(2, k), yrs = yearsToList(x); return `<tr class="${k === n ? 'cur' : ''}"><td>${k}</td><td>${x}</td><td>${pow2(x)}</td><td>${Math.pow(3, k) + 1}</td><td>${yrs * 3.156e7 < 1 ? L2('under 1 second', '1 second-ku kammi') : yrs < 1 ? (yrs * 3.156e7).toFixed(1) + ' s' : fmtYrs(yrs) + ' years'}</td><td>${k <= 4 ? '✅' : k === 5 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (attributes)', min: 1, max: 7, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · n = 1.</b> Two instances (x = 0, x = 1) and 4 rules: always 0, always 1, "x", "not x".', '<b>1 · n = 1.</b> Rendu instances (x = 0, x = 1), 4 rules: eppovum 0, eppovum 1, "x", "not x".'), tex: R`|X| = 2,\quad |H| = 2^2 = 4`,
          draw: { points: [{ x: 1, y: 2 * LG, label: '4 rules' }, { x: 1, y: LG, color: '#0f766e', label: '2 inputs', left: true }] } },
        { t: L2('<b>2 · Instances double.</b> Each new attribute splits every old instance into two: the green line climbs slowly (log of 2ⁿ is a straight line).', '<b>2 · Instances double.</b> Ovvoru pudhu attribute-um pazhaya instance-a rendaa pirikkum: green line mella yerum (2ⁿ-oda log straight line).'), tex: R`|X| = 2^n:\ 2, 4, 8, 16, 32, 64, 128`,
          draw: { points: [1, 2, 3, 4, 5, 6, 7].map(k => ({ x: k, y: k * LG, color: '#0f766e' })) } },
        { t: L2('<b>3 · Functions square.</b> One more attribute doubles |X|, which squares 2^|X|: 4 → 16 → 256 → 65 536. On a log scale the blue curve itself doubles at every step.', '<b>3 · Functions square aagum.</b> Innoru attribute |X|-a double pannum, adhu 2^|X|-a square pannum: 4 → 16 → 256 → 65 536. Log scale-la blue curve ovvoru step-layum double aagudhu.'), tex: R`2^{2^{n+1}} = \big(2^{2^n}\big)^2`,
          draw: { points: [{ x: 2, y: 4 * LG, label: '16' }, { x: 3, y: 8 * LG, label: '256' }, { x: 4, y: 16 * LG, label: '65 536' }] } },
        { t: L2('<b>4 · The wall.</b> At n = 6 the blue curve passes the orange line: even listing the functions at a billion per second takes about 585 years.', '<b>4 · Suvar.</b> n = 6-la blue curve orange line-a thaandudhu: billion per second-la list panna mattum sumaar 585 varusham.'), tex: R`2^{64} \approx 1.8 \times 10^{19},\quad \frac{1.8 \times 10^{19}}{10^{9} \times 3.16 \times 10^{7}} \approx 585 \text{ years}`,
          draw: { points: [{ x: 6, y: 64 * LG, label: '585 years' }] } },
        { t: L2('<b>5 · A restriction bias keeps H small.</b> Conjunctions (purple) grow only as 3ⁿ + 1: n = 7 gives 2 188. Easy to search completely, but XOR and OR are missing.', '<b>5 · Restriction bias H-a chinnadhaa vechukkum.</b> Conjunctions (purple) 3ⁿ + 1 aa mattum valarum: n = 7 → 2 188. Complete-aa search panna easy, aana XOR, OR illa.'), tex: R`|H_{conj}| = 3^7 + 1 = 2188 \ll 2^{128}`,
          draw: { points: [{ x: 7, y: Math.log10(2188), color: '#6d4bc2', label: '2 188', left: true }] } },
        { t: L2('<b>6 · What ID3 does.</b> It keeps the complete space (blue: every function is a tree) but never lists it. It walks one greedy path, guided by information gain, and its preference for short trees decides which tree it returns.', '<b>6 · ID3 enna pannum.</b> Complete space-a (blue: ella function-um oru tree) vechukkum, aana list pannaadhu. Information gain guide panna oru greedy path-la nadakkum; chinna trees preference endha tree return aagum nu decide pannum.'), tex: R`H_{trees} = H_{all}\ (\text{complete}),\quad \text{search} = \text{greedy}`,
          draw: { points: [{ x: 6, y: 64 * LG, label: 'search, do not list' }] } },
      ], { title: L2('Why the top curve explodes (step by step on the graph)', 'Mela curve yen vedikkudhu (graph-la step by step)'), onEnd: go });
    } },

  { t: 'Solve it by hand: count the spaces', tag: 'Exam working',
    intro: { word: 'Counting instances, hypotheses and the version space', plain: 'Exam questions often give the attributes and their values and ask "how many instances? how many hypotheses?". Type the numbers from your question and check every step.',
      maths: `${T(R`|X| = \prod v_i`)}, ${T(R`|H_{all}| = 2^{|X|}`)}, syntactically distinct conjunctions ${T(R`\prod (v_i + 2)`)}, semantically distinct ${T(R`1 + \prod (v_i + 1)`)}, unbiased version space ${T(R`2^{|X| - k}`)}.`,
      ml: 'These counts show why the conjunction space (Candidate-Elimination) is tiny and the space of all functions (any tree) is huge.',
      eg: 'EnjoySport (Mitchell): Sky has 3 values, 5 others have 2: |X| = 96, syntactic 5120, semantic 973, all functions 2⁹⁶.',
      tg: { plain: 'Exam questions attributes, avanga values kuduthu "evlo instances? evlo hypotheses?" nu kekkum. Unga question numbers type panni ovvoru step-um check pannunga.',
        maths: `${T(R`|X| = \prod v_i`)}, ${T(R`2^{|X|}`)}, syntactic conjunctions ${T(R`\prod (v_i + 2)`)}, semantic ${T(R`1 + \prod (v_i + 1)`)}, unbiased version space ${T(R`2^{|X| - k}`)}.`,
        ml: 'Indha counts conjunction space (Candidate-Elimination) evlo chinnadhu, ella functions space (endha tree-um) evlo periyadhu nu kaattum.',
        eg: 'EnjoySport (Mitchell): Sky-ku 3 values, matha 5-kku 2: |X| = 96, syntactic 5120, semantic 973, ella functions 2⁹⁶.' } },
    say: 'Type the number of values of each attribute (0 = attribute not used) and k, the number of <b>distinct</b> training instances seen. Every exam step appears below.',
    say_tg: 'Ovvoru attribute-oda values ennikkai type pannunga (0 = attribute use illa), k = paatha <b>distinct</b> training instances ennikkai. Ovvoru exam step-um keezha varum.',
    widget(el){
      const F = [['Attribute 1 values', 3], ['Attribute 2 values', 2], ['Attribute 3 values', 2], ['Attribute 4 values', 2], ['Attribute 5 values', 2], ['Attribute 6 values', 2], ['k = distinct examples seen', 4]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" max="10" step="1" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => Math.max(0, Math.min(10, Math.floor(+x.value || 0))));
        const vals = v.slice(0, 6).filter(x => x > 0), box = el.querySelector('.mlwork');
        if (!vals.length){ box.innerHTML = `<p>${L2('Give at least one attribute a number of values.', 'Kuraindhadhu oru attribute-kku values ennikkai kudunga.')}</p>`; el.querySelector('.zv').innerHTML = ''; return; }
        const X = vals.reduce((a, b) => a * b, 1), k = Math.min(v[6] || 0, X), syn = vals.reduce((a, b) => a * (b + 2), 1), sem = 1 + vals.reduce((a, b) => a * (b + 1), 1);
        const bad = v[6] > X ? `<div class="warn">${L2(`k cannot be more than |X| = ${X}; using k = ${X}.`, `k |X| = ${X}-a vida adhigam aaga mudiyaadhu; k = ${X} eduthukrom.`)}</div>` : '';
        let h = `${bad}<ol class="mh-steps">
          <li><div class="mh-st">${L2('Instances: multiply the numbers of values.', 'Instances: values ennikkai-ayum multiply pannunga.')}</div><div class="mh-sm">${tex(`|X| = ${vals.join(' \\times ')} = ${X}`)}</div></li>
          <li><div class="mh-st">${L2('All boolean functions (any tree): one label per instance.', 'Ella boolean functions (endha tree-um): ovvoru instance-kkum oru label.')}</div><div class="mh-sm">${tex(`|H_{all}| = 2^{${X}} = ${pow2tex(X)}`)}</div></li>
          <li><div class="mh-st">${L2('Syntactically distinct conjunctions: each attribute is a value, ? or ∅.', 'Syntactically vera conjunctions: ovvoru attribute-um oru value, ? illa ∅.')}</div><div class="mh-sm">${tex(`${vals.map(x => `(${x}+2)`).join('')} = ${vals.map(x => x + 2).join(' \\times ')} = ${syn}`)}</div></li>
          <li><div class="mh-st">${L2('Semantically distinct: every hypothesis with a ∅ means "always 0", so count them once.', 'Semantically vera: ∅ irukura ella hypothesis-um "eppovum 0", so onnaa count pannunga.')}</div><div class="mh-sm">${tex(`1 + ${vals.map(x => `(${x}+1)`).join('')} = 1 + ${vals.reduce((a, b) => a * (b + 1), 1)} = ${sem}`)}</div></li>
          <li><div class="mh-st">${L2(`Unbiased learner after k = ${k} distinct examples: the other |X| − k labels are free.`, `k = ${k} distinct examples-ku appuram unbiased learner: matha |X| − k labels free.`)}</div><div class="mh-sm">${tex(`|VS| = 2^{${X} - ${k}} = 2^{${X - k}} = ${pow2tex(X - k)}`)}</div></li>
          <li><div class="mh-st">${L2('Vote of that version space on any unseen instance:', 'Paakkaadha endha instance-kkum andha version space vote:')}</div><div class="mh-sm">${X - k >= 1 ? tex(`2^{${X - k - 1}} : 2^{${X - k - 1}}\\ \\ (50 : 50)`) : L2('every instance has been seen: nothing left to predict', 'ella instances-um paathaachu: predict panna onnum illa')}</div></li></ol>
          <div class="mh-ans">|X| = ${X}, |H_all| = 2^${X}, ${L2('conjunctions', 'conjunctions')} ${syn} / ${sem}, |VS| = 2^${X - k}</div>`;
        box.innerHTML = h;
        el.querySelector('.zv').innerHTML = X <= 4 ? `<div class="zverdict z-ok">${L2('✅ Tiny space: you can write every function by hand.', '✅ Romba chinna space: ella function-ayum kaila ezhudhalaam.')}</div>` : X <= 32 ? `<div class="zverdict z-mid">${L2('⚠ A computer can still list all functions, slowly.', '⚠ Computer innum ella functions-ayum list pannalaam, mella.')}</div>` : `<div class="zverdict z-bad">${L2('❌ Too many functions to list: only search with a bias can work here.', '❌ List panna mudiyaadha alavu functions: inga bias-oda search mattum dhaan work aagum.')}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Greedy vs best tree', tag: 'Step 3',
    intro: { word: 'Greedy search and its local optimum', plain: 'ID3 picks the best-looking attribute at each node and never goes back. Usually that gives a small tree, but sometimes the best tree starts with an attribute that looks useless on its own.',
      maths: `Greedy: ${T(R`A^{*} = \arg\max_A \text{Gain}(S, A)`)} at each node. Exhaustive: try every tree and keep the one with the fewest leaves. Compare the two sizes.`,
      ml: 'This is why ID3\'s bias is only <b>approximately</b> "prefer the shortest tree". Attributes that work only together (XOR-like interactions) fool a one-step look-ahead.',
      eg: 'Staircase light: ID3 makes 8 leaves (root C, the fan); the smallest tree has 4 leaves (A, then B).',
      tg: { plain: 'ID3 ovvoru node-layum best-aa theriyura attribute-a pick panni, thirumbi pogaadhu. Perumbaalum chinna tree varum, aana sila nerathula best tree thaniyaa useless-aa theriyura attribute-oda start aagum.',
        maths: `Greedy: ovvoru node-layum ${T(R`\arg\max_A \text{Gain}`)}. Exhaustive: ella trees-ayum try panni kammi leaves tree-a vechukko. Rendu sizes-ayum compare pannunga.`,
        ml: 'Adhaan ID3 bias "chinna tree-a prefer pannu" <b>approximately</b> dhaan. Serndhu mattum work aagura attributes (XOR maadhiri) oru step look-ahead-a yemaathum.',
        eg: 'Staircase light: ID3 8 leaves (root C, fan); chinna tree 4 leaves (A, appuram B).' } },
    say: 'Click an instance to change it: not in the data → ON ×1 → ON ×2 → OFF ×1 → OFF ×2 → not in the data. Or choose a preset. You see the root gains, the greedy tree, the smallest tree and a verdict.',
    say_tg: 'Instance-a click panni maathunga: data-la illa → ON ×1 → ON ×2 → OFF ×1 → OFF ×2 → data-la illa. Illa oru preset choose pannunga. Root gains, greedy tree, chinna tree, verdict ellam theriyum.',
    widget(el){
      const PRE = {
        'Staircase trap': [3, 4, 2, 1, 2, 1, 3, 4],
        'A decides': [3, 3, 3, 3, 1, 1, 1, 1],
        'A AND B': [3, 3, 3, 3, 3, 3, 1, 1],
        'Plain XOR (no fan)': [3, 3, 1, 1, 1, 1, 3, 3],
      };
      /* instance index i = 4A + 2B + C. Staircase: (0,0,0) OFF1, (0,0,1) OFF2, (0,1,0) ON2, (0,1,1) ON1, (1,0,0) ON2, (1,0,1) ON1, (1,1,0) OFF1, (1,1,1) OFF2 */
      const NAMES = Object.keys(PRE);
      let st = PRE['Staircase trap'].slice();
      el.innerHTML = `<div class="chips">${NAMES.map(p => `<button data-p="${p}">${p}</button>`).join('')}</div><div class="cells" style="display:grid;grid-template-columns:repeat(4,minmax(110px,1fr));gap:8px;margin-bottom:10px"></div><div class="mlgrid"><div class="trees"></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('greedy = smallest', 'greedy = chinnadhu')}</span><span class="z-mid">⚠ ${L2('greedy 1–2 leaves bigger', 'greedy 1–2 leaves periyadhu')}</span><span class="z-bad">❌ ${L2('greedy 3 or more leaves bigger: a bad local optimum', 'greedy 3+ leaves periyadhu: mosamaana local optimum')}</span></div><div class="outlab">${L2('All presets (impact table)', 'Ella presets (impact table)')}</div><div class="imp"></div>`;
      const lab = s => [L2('not in data', 'data-la illa'), 'ON ×1', 'ON ×2', 'OFF ×1', 'OFF ×2'][s];
      const rowsOf = s => { const r = []; s.forEach((code, i) => { if (!code) return; const y = code <= 2 ? 1 : 0, t = code === 2 || code === 4 ? 2 : 1; for (let j = 0; j < t; j++) r.push([i >> 2 & 1, i >> 1 & 1, i & 1, y]); }); return r; };
      const sizes = s => { const r = rowsOf(s); if (!r.length) return null; const g = id3(r, [0, 1, 2], 1), b = minTree(r, [0, 1, 2], 1); return { r, g, b, lg: leaves(g), lb: leaves(b) }; };
      const go = () => {
        el.querySelector('.cells').innerHTML = st.map((code, i) => `<button data-i="${i}" style="border:2px solid ${code ? (code <= 2 ? 'var(--acc)' : 'var(--red)') : 'var(--line)'};border-radius:10px;padding:6px;background:${code ? (code <= 2 ? 'var(--acc-bg)' : 'var(--red-bg)') : 'var(--panel)'};font:inherit"><b>A=${i >> 2 & 1} B=${i >> 1 & 1} C=${i & 1}</b><br><span class="stepinfo">${lab(code)}</span></button>`).join('');
        el.querySelectorAll('.cells button').forEach(b => b.onclick = () => { const i = +b.dataset.i; st[i] = (st[i] + 1) % 5; go(); });
        const cur = NAMES.find(p => PRE[p].join() === st.join());
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.p === cur));
        const s = sizes(st);
        if (!s){ el.querySelector('.trees').innerHTML = ''; el.querySelector('.mlwork').innerHTML = `<p>${L2('Add some examples.', 'Konjam examples add pannunga.')}</p>`; el.querySelector('.zv').innerHTML = ''; return; }
        const c = labCounts(s.r), gs = [0, 1, 2].map(a => gainR(s.r, a));
        el.querySelector('.trees').innerHTML = `<b style="color:var(--red)">${L2('Greedy (ID3)', 'Greedy (ID3)')}: ${s.lg} leaves, depth ${depth(s.g)}</b>${treeHtml(s.g)}<b style="color:var(--acc)">${L2('Smallest consistent tree', 'Chinna consistent tree')}: ${s.lb} leaves, depth ${depth(s.b)}</b>${treeHtml(s.b)}`;
        el.querySelector('.mlwork').innerHTML = `${tex(`H(S) = H([${c[0]}, ${c[1]}]) = ${f4(Hc(c))}`)}${gs.map((g, a) => tex(`\\text{Gain}(S, ${AN[a]}) = ${f4(g)}`)).join('')}<p class="stepinfo">${s.g.kids ? L2(`Greedy keeps <b>${AN[s.g.test]}</b> (the largest gain${gs.filter(g => Math.abs(g - gs[s.g.test]) < 1e-12).length > 1 ? '; on a tie, the first attribute' : ''}) and never comes back to the root.`, `Greedy <b>${AN[s.g.test]}</b>-a vechukkum (periya gain${gs.filter(g => Math.abs(g - gs[s.g.test]) < 1e-12).length > 1 ? '; tie-na first attribute' : ''}), root-ku thirumbi varaadhu.`) : L2('All examples have the same label: one leaf.', 'Ella examples-um same label: oru leaf.')}</p><div class="mlbig">${s.lg} vs ${s.lb} leaves</div>`;
        const d = s.lg - s.lb;
        el.querySelector('.zv').innerHTML = d === 0 ? `<div class="zverdict z-ok">${L2('✅ <b>Greedy found a smallest tree.</b> Here the attribute that looks best alone really is the best start.', '✅ <b>Greedy chinna tree-a kandupidichudhu.</b> Inga thaniyaa best-aa theriyura attribute unmaiyaavae best start.')}</div>`
          : d <= 2 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Greedy is ${d} leaf/leaves bigger</b> than necessary: a mild local optimum.`, `⚠ <b>Greedy ${d} leaf(s) adhigam</b>: chinna local optimum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Greedy is ${d} leaves bigger</b> (${s.lg} vs ${s.lb}). The attributes that matter work only together, so each looks useless alone. No backtracking means ID3 cannot repair this.`, `❌ <b>Greedy ${d} leaves adhigam</b> (${s.lg} vs ${s.lb}). Mukkiyamaana attributes serndhaa mattum work aagum, thaniyaa useless-aa theriyum. Backtracking illaadhadhaal ID3 idha sari panna mudiyaadhu.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('preset', 'preset')}</th><th>${L2('root (greedy)', 'root (greedy)')}</th><th>${L2('greedy leaves', 'greedy leaves')}</th><th>${L2('smallest leaves', 'chinna leaves')}</th><th>zone</th></tr>${NAMES.map(p => { const z = sizes(PRE[p]), dd = z.lg - z.lb; return `<tr class="${p === cur ? 'cur' : ''}"><td>${p}</td><td>${z.g.kids ? AN[z.g.test] : '—'}</td><td>${z.lg}</td><td>${z.lb}</td><td>${dd === 0 ? '✅' : dd <= 2 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { st = PRE[b.dataset.p].slice(); go(); });
      go();
    } },

  { t: 'Occam\'s razor explorer', tag: 'Step 6',
    intro: { word: 'Tree size vs error (Occam\'s razor in practice)', plain: 'A bigger tree always fits the training data better, but after some size it starts to learn the noise, and its error on new data goes up.',
      maths: `Training error falls as the number of leaves L grows. Test error falls, reaches a minimum, then rises. The gap ${T(R`\text{test} - \text{train}`)} measures overfitting.`,
      ml: 'This is the practical reason for preferring short trees: among trees with almost the same test error, choose the smallest. Pruning (a later topic) does this automatically.',
      eg: 'scikit-learn, 300 points with 15% flipped labels: 7 leaves → test error 0.16; 40 leaves → train error 0.025 but test error 0.24.',
      tg: { plain: 'Periya tree training data-ku eppovum innum nalla fit aagum, aana oru size-ku appuram noise-a kathukka aarambikkum, pudhu data-la error yerum.',
        maths: `Leaves L valara valara training error kora-yum. Test error kora-ndhu, minimum-a thottu, thirumba yerum. Gap ${T(R`\text{test} - \text{train}`)} = overfitting alavu.`,
        ml: 'Chinna trees-a prefer panradhukku practical reason idhu: kittatthatta same test error irukura trees-la chinnadha choose pannunga. Pruning (adutha topic) idha automatic-aa pannum.',
        eg: 'scikit-learn, 300 points, 15% labels flip: 7 leaves → test error 0.16; 40 leaves → train error 0.025, aana test error 0.24.' } },
    say: 'Move the slider <b>L</b> (maximum number of leaves). The blue curve is the training error, the red curve the test error. Watch the zone, the verdict and the gap. Then take the tour.',
    say_tg: 'Slider <b>L</b>-a (maximum leaves) nagatthunga. Blue curve = training error, red curve = test error. Zone, verdict, gap paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('5–12 leaves: good fit', '5–12 leaves: nalla fit')}</span><span class="z-mid">⚠ ${L2('2–4 leaves: too simple; 13–20: starting to overfit', '2–4 leaves: romba simple; 13–20: overfit aarambam')}</span><span class="z-bad">❌ ${L2('21+ leaves: memorising noise', '21+ leaves: noise-a mugappaadam')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when the tree grows (impact table)', 'Tree valarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 2, x2: 4.5, color: '#d97706', label: '⚠' }, { x1: 4.5, x2: 12.5, color: '#0f766e', label: '✅ good' }, { x1: 12.5, x2: 20.5, color: '#d97706', label: '⚠' }, { x1: 20.5, x2: 40, color: '#c9403a', label: '❌ overfit' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [2, 40], y: [0, 0.32], xlabel: 'L = number of leaves (tree size)', ylabel: 'error rate', bands: BANDS,
        fns: [{ f: L => occAt(OCC_TR, L), color: '#2e44b8', width: 3, label: 'train error' }, { f: L => occAt(OCC_TE, L), color: '#c9403a', width: 3.5, label: 'test error' }] });
      const zone = L => L <= 4 ? 'mid-low' : L <= 12 ? 'ok' : L <= 20 ? 'mid-high' : 'bad';
      let L = 7;
      const go = () => {
        const tr = OCC_TR[L - 2], te = OCC_TE[L - 2], z = zone(L);
        pl.draw({ points: [{ x: L, y: tr, color: '#2e44b8', label: `train ${tr}`, left: L > 30 }, { x: L, y: te, label: `test ${te}`, left: L > 30 }], segs: [{ x1: L, y1: tr, x2: L, y2: te, color: '#6d4bc2', width: 2.5, dash: true }] });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2('✅ <b>Good fit.</b> Test error is near its minimum (best 0.16 at 7 leaves) and the gap is small. Occam: take the smallest tree in this zone.', '✅ <b>Nalla fit.</b> Test error minimum kitta (best 0.16, 7 leaves), gap chinnadhu. Occam: indha zone-la chinna tree-a edunga.')}</div>`
          : z === 'mid-low' ? `<div class="zverdict z-mid">${L2('⚠ <b>Too simple (underfitting).</b> Both errors are high: the tree cannot express the real boundary.', '⚠ <b>Romba simple (underfitting).</b> Rendu errors-um adhigam: tree unmaiyaana boundary-a express panna mudiyala.')}</div>`
          : z === 'mid-high' ? `<div class="zverdict z-mid">${L2('⚠ <b>Starting to overfit.</b> Training error still falls, but test error has stopped improving.', '⚠ <b>Overfit aarambam.</b> Training error innum kora-yudhu, aana test error improve aagala.')}</div>`
          : `<div class="zverdict z-bad">${L2('❌ <b>Overfitting.</b> The tree memorises the flipped labels: training error near 0, test error 0.22–0.25. Not safe to use.', '❌ <b>Overfitting.</b> Tree flip aana labels-a mugappaadam pannudhu: training error 0 kitta, test error 0.22–0.25. Use panna safe illa.')}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">L = ${L}</div>${tex(`\\text{train error} = ${tr},\\quad \\text{test error} = ${te}`)}${tex(`\\text{gap} = ${te} - ${tr} = ${(te - tr).toFixed(3)}`)}<p class="stepinfo">${L2('Accuracy = 1 − error.', 'Accuracy = 1 − error.')} ${L2(`Train accuracy ${(1 - tr).toFixed(3)}, test accuracy ${(1 - te).toFixed(3)}.`, `Train accuracy ${(1 - tr).toFixed(3)}, test accuracy ${(1 - te).toFixed(3)}.`)}</p>`;
        const R = [2, 4, 7, 10, 15, 20, 30, 40];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>L</th><th>train error</th><th>test error</th><th>gap</th><th>zone</th></tr>${R.map(k => { const a = OCC_TR[k - 2], b = OCC_TE[k - 2], zz = zone(k); return `<tr class="${R.reduce((p, q) => Math.abs(q - L) < Math.abs(p - L) ? q : p) === k ? 'cur' : ''}"><td>${k}</td><td>${a}</td><td>${b}</td><td>${(b - a).toFixed(3)}</td><td>${zz === 'ok' ? '✅' : zz === 'bad' ? '❌' : '⚠'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'L (leaves)', min: 2, max: 40, step: 1, value: L, fmt: v => String(v), onInput: v => { L = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A stump (2 leaves).</b> One question only: train error 0.295, test error 0.26. Too simple: underfitting.', '<b>1 · Stump (2 leaves).</b> Oru question mattum: train error 0.295, test error 0.26. Romba simple: underfitting.'), tex: R`L = 2:\ \ 0.295 \text{ (train)},\ 0.26 \text{ (test)}`,
          draw: { points: [{ x: 2, y: 0.295, color: '#2e44b8', label: '0.295' }, { x: 2, y: 0.26, label: '0.26' }] } },
        { t: L2('<b>2 · The sweet spot.</b> At 7 leaves the test error is lowest, 0.16. The 15% flipped labels mean no tree can do much better than about 0.15.', '<b>2 · Sweet spot.</b> 7 leaves-la test error romba kammi, 0.16. 15% labels flip aanadhaala endha tree-um 0.15-a vida romba better panna mudiyaadhu.'), tex: R`\min_L \text{test error} = 0.16 \text{ at } L = 7`,
          draw: { points: [{ x: 7, y: 0.16, label: 'best: 0.16' }, { x: 7, y: 0.15, color: '#2e44b8', label: 'train 0.15', left: true }] } },
        { t: L2('<b>3 · Training error keeps falling.</b> More leaves can always fit more training points, down to 0.025 at 40 leaves (and 0 for the full tree).', '<b>3 · Training error kora-ndhutte irukkum.</b> Adhiga leaves eppovum innum training points-a fit pannum, 40 leaves-la 0.025 varaikkum (full tree-ku 0).'), tex: R`L = 40:\ \text{train error} = 0.025`,
          draw: { points: [{ x: 40, y: 0.025, color: '#2e44b8', label: '0.025', left: true }] } },
        { t: L2('<b>4 · But test error rises.</b> The extra leaves describe flipped labels, which do not repeat in new data: 0.24 at 40 leaves. The gap is overfitting.', '<b>4 · Aana test error yerum.</b> Extra leaves flip aana labels-a describe pannudhu, adhu pudhu data-la thirumba varaadhu: 40 leaves-la 0.24. Gap = overfitting.'), tex: R`\text{gap} = 0.24 - 0.025 = 0.215`,
          draw: { points: [{ x: 40, y: 0.24, label: '0.24', left: true }, { x: 40, y: 0.025, color: '#2e44b8', left: true }], segs: [{ x1: 40, y1: 0.025, x2: 40, y2: 0.24, color: '#6d4bc2', width: 3, dash: true }] } },
        { t: L2('<b>5 · Occam\'s razor as a rule.</b> 5 to 12 leaves all give test error 0.16–0.18. Prefer the <b>smallest</b> of them: fewer chances to have fitted noise, easier to explain.', '<b>5 · Occam\'s razor oru rule-aa.</b> 5 to 12 leaves ellam test error 0.16–0.18. Avangala-la <b>chinnadha</b> prefer pannunga: noise fit aaga chance kammi, explain panna easy.'), tex: R`L \in [5, 12]:\ \text{test error} \in [0.16, 0.18] \Rightarrow \text{choose } L = 5`,
          draw: { points: [{ x: 5, y: 0.18, label: '5: 0.18' }, { x: 7, y: 0.16, label: '7: 0.16' }, { x: 12, y: 0.18, label: '12: 0.18' }] } },
      ], { title: L2('Reading the curves (step by step)', 'Curves-a padikkaradhu (step by step)'), onEnd: go });
    } },

  { t: 'Bias type sorter', tag: 'Step 5',
    intro: { word: 'Restriction bias vs preference bias', plain: 'A bias is either built into <b>what</b> the learner can say (restriction) or into <b>which</b> answer it tries first (preference).',
      maths: `Restriction: ${T(R`H \subsetneq H_{all}`)} (some functions cannot be written). Preference: ${T(R`H = H_{all}`)}, but the search order decides which consistent hypothesis is returned.`,
      ml: 'Candidate-Elimination and Find-S: restriction (conjunctions). ID3: preference (short trees, high gain near the root). Many real learners use both.',
      eg: 'A learner allowed only straight-line boundaries has a restriction bias; "prefer the smaller tree when accuracy is equal" is a preference bias.',
      tg: { plain: 'Bias learner <b>enna</b> solla mudiyum-la (restriction) illa <b>endha</b> answer-a modhalla try pannum-la (preference) irukkum.',
        maths: `Restriction: ${T(R`H \subsetneq H_{all}`)} (sila functions-a ezhudha mudiyaadhu). Preference: ${T(R`H = H_{all}`)}, aana search order endha consistent hypothesis return aagum nu decide pannum.`,
        ml: 'Candidate-Elimination, Find-S: restriction (conjunctions). ID3: preference (chinna trees, high gain root kitta). Niraiya real learners rendaiyum use pannum.',
        eg: 'Straight-line boundaries mattum allowed learner-ku restriction bias; "accuracy same-na chinna tree-a prefer pannu" preference bias.' } },
    say: 'For each learner, decide where its bias lives and press <b>Restriction</b> or <b>Preference</b>. You get the reason at once; the box at the bottom keeps your score.',
    say_tg: 'Ovvoru learner-kkum bias enga irukku nu decide panni <b>Restriction</b> illa <b>Preference</b> press pannunga. Udane reason kidaikkum; keezha box score-a vechukkum.',
    widget(el){
      const ITEMS = [
        ['Candidate-Elimination: H contains only conjunctions of attribute values.', 'Candidate-Elimination: H-la attribute values-oda conjunctions mattum.', 'R', 'Rules that are not conjunctions (XOR, OR) cannot even be written: the bias is in H.', 'Conjunctions illaadha rules (XOR, OR) ezhudhave mudiyaadhu: bias H-la.'],
        ['ID3: among all trees, it returns one with high-gain attributes near the root.', 'ID3: ella trees-la, high-gain attributes root kitta irukura onna return pannum.', 'P', 'Every function is a tree (complete H); the greedy search order decides which tree comes out.', 'Ella function-um oru tree (complete H); greedy search order endha tree varum nu decide pannum.'],
        ['A linear classifier: only straight-line (hyperplane) boundaries are possible.', 'Linear classifier: straight-line (hyperplane) boundaries mattum dhaan possible.', 'R', 'A curved boundary is not in H at all.', 'Curved boundary H-la-ve illa.'],
        ['BFS-ID3: tries all trees of depth 1, then depth 2, … and returns the first consistent one.', 'BFS-ID3: depth 1 ella trees, appuram depth 2, … try panni first consistent-a return pannum.', 'P', 'All trees are allowed; the order of trying (shallow first) is the bias.', 'Ella trees-um allowed; try panra order (shallow modhalla) dhaan bias.'],
        ['Decision stumps: trees with exactly one test.', 'Decision stumps: sariyaa oru test irukura trees.', 'R', 'Trees with two or more tests cannot be produced: H is restricted.', 'Rendu-kku mela tests irukura trees produce aagaadhu: H restricted.'],
        ['Post-pruning: when two trees have equal validation accuracy, keep the smaller.', 'Post-pruning: rendu trees-kku same validation accuracy-na chinnadha vechukko.', 'P', 'Both trees are in H; the learner prefers the smaller one (Occam).', 'Rendu trees-um H-la irukku; learner chinnadha prefer pannum (Occam).'],
        ['Find-S: the target is assumed to be a conjunction; it outputs the most specific one.', 'Find-S: target oru conjunction nu assume pannum; most specific-a output pannum.', 'R', 'The main bias is the conjunction language (it also prefers the most specific, a smaller preference on top).', 'Main bias conjunction language (mela most specific preference-um konjam irukku).'],
        ['1R: rules of the form "IF one attribute = value THEN class" only.', '1R: "IF oru attribute = value THEN class" maadhiri rules mattum.', 'R', 'Rules using two attributes are impossible: restriction.', 'Rendu attributes use panra rules mudiyaadhu: restriction.'],
      ];
      const ans = ITEMS.map(() => null);
      el.innerHTML = `<div class="sorter"></div><div class="zv"></div>`;
      const go = () => {
        el.querySelector('.sorter').innerHTML = ITEMS.map(([en, tg, a, wen, wtg], i) => `<div class="card" style="margin:0 0 8px;padding:10px 12px"><div>${i + 1}. ${L2(en, tg)}</div><div class="chips" style="margin:6px 0 0"><button data-i="${i}" data-a="R" class="${ans[i] === 'R' ? 'on' : ''}">Restriction</button><button data-i="${i}" data-a="P" class="${ans[i] === 'P' ? 'on' : ''}">Preference</button></div>${ans[i] ? `<div class="${ans[i] === a ? 'okd' : 'no'} stepinfo" style="margin-top:4px">${ans[i] === a ? '✓ ' : '✗ ' + L2(`It is a <b>${a === 'R' ? 'restriction' : 'preference'}</b> bias. `, `Idhu <b>${a === 'R' ? 'restriction' : 'preference'}</b> bias. `)}${L2(wen, wtg)}</div>` : ''}</div>`).join('');
        el.querySelectorAll('.sorter button').forEach(b => b.onclick = () => { ans[+b.dataset.i] = b.dataset.a; go(); });
        const done = ans.filter(x => x).length, right = ans.filter((x, i) => x === ITEMS[i][2]).length;
        el.querySelector('.zv').innerHTML = !done ? `<div class="zverdict z-mid">${L2('Sort all 8 learners. Ask: is the bias in <b>H</b> or in the <b>search</b>?', '8 learners-ayum sort pannunga. Kelunga: bias <b>H</b>-la-vaa, <b>search</b>-la-vaa?')}</div>`
          : right === ITEMS.length ? `<div class="zverdict z-ok">${L2('✅ <b>8 / 8.</b> You can tell a restriction bias from a preference bias: exactly what the exam asks.', '✅ <b>8 / 8.</b> Restriction, preference bias-a pirichu solla mudiyudhu: exam kekkuradhu idhu dhaan.')}</div>`
          : right >= done / 2 ? `<div class="zverdict z-mid">${L2(`⚠ <b>${right} right of ${done} answered.</b> Read the reasons of the ✗ answers.`, `⚠ <b>${done}-la ${right} correct.</b> ✗ answers-oda reasons padinga.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>${right} right of ${done}.</b> Remember: if some rule <b>cannot be written</b>, it is restriction; if every rule can be written but some are <b>tried first</b>, it is preference.`, `❌ <b>${done}-la ${right} correct.</b> Nyaabagam: sila rules <b>ezhudhave mudiyaadhu</b>-na restriction; ella rules-um ezhudhalaam aana sila <b>modhalla try</b> aagum-na preference.`)}</div>`;
      };
      go();
    } },
 ],

 examples: [
  { t: 'List every boolean function for n = 2', kind: 'Data written in the code', say: 'The program <b>lists every possible rule</b> for two yes/no attributes. <code>product</code> builds the 4 instances, then the 16 label patterns. Press <b>Trace step by step</b> and watch <code>functions</code> fill up: each tuple is one complete rule (one hypothesis).',
    say_tg: 'Rendu yes/no attributes-kku <b>ella possible rules-ayum list</b> pannum. <code>product</code> 4 instances-a, appuram 16 label patterns-a kattum. <b>Trace step by step</b> press panni <code>functions</code> fill aagradha paarunga: ovvoru tuple-um oru full rule (oru hypothesis).',
    code: `from itertools import product

n = 2
instances = list(product([0, 1], repeat=n))
print("Instances:", instances)

functions = list(product([0, 1], repeat=len(instances)))
print("Number of boolean functions for n = 2:", len(functions))
for k, f in enumerate(functions):
    print(k, dict(zip(instances, f)))

print("n  instances  functions")
for n in range(1, 5):
    print(n, 2 ** n, 2 ** (2 ** n))`,
    vars: [['n', 'number of yes/no attributes', 'written in the code', 'n = 2'], ['instances', 'every possible input (row of attribute values)', '<code>product([0, 1], repeat=n)</code>: all 0/1 combinations', '|X| = 2² = 4'], ['functions', 'every possible labelling of the 4 instances', '<code>product([0, 1], repeat=4)</code>', '|H| = 2⁴ = 16'], ['f', 'one function: a tuple of 4 labels', 'one item of functions', 'one hypothesis h'], ['k', 'the number of the function (0 … 15)', '<code>enumerate</code>', '—']],
    vars_tg: [['yes/no attributes ennikkai', 'code-la ezhudhirukku'], ['ovvoru possible input (attribute values row)', '<code>product([0, 1], repeat=n)</code>: ella 0/1 combinations'], ['4 instances-kkum ovvoru possible labelling', '<code>product([0, 1], repeat=4)</code>'], ['oru function: 4 labels tuple', 'functions-la oru item'], ['function number (0 … 15)', '<code>enumerate</code>']],
    help: { problem: 'List all the instances and all the boolean functions for n = 2, and tabulate 2ⁿ and 2^(2ⁿ) for n = 1 to 4.',
      formulas: [[R`|X| = 2^n`, 'Each boolean attribute doubles the number of possible inputs.'], [R`|H_{all}| = 2^{2^n}`, 'Every instance can be labelled 0 or 1 independently.']],
      symbols: [['instances', L2s('all inputs', 'ella inputs'), '4'], ['functions', L2s('all rules', 'ella rules'), '16']],
      steps: [['Instances for n = 2.', R`X = \{(0,0), (0,1), (1,0), (1,1)\}`], ['Each function picks a label for each of the 4 instances.', R`2 \times 2 \times 2 \times 2 = 16`], ['Function 0 says 0 everywhere; function 15 says 1 everywhere; function 6 is XOR.', R`f_6 = (0, 1, 1, 0)`], ['Table.', R`n = 1, 2, 3, 4:\ \ 2^{2^n} = 4,\ 16,\ 256,\ 65\,536`]],
      answer: '4 instances, 16 functions; counts 4, 16, 256, 65 536 for n = 1 … 4.',
      tg: { problem: 'n = 2-ku ella instances, ella boolean functions-ayum list pannunga; n = 1 to 4-ku 2ⁿ, 2^(2ⁿ) table podunga.',
        steps: ['n = 2-ku instances.', 'Ovvoru function-um 4 instances ovvonnukkum oru label pick pannum.', 'Function 0 ellaa idathulayum 0; function 15 ellaa idathulayum 1; function 6 = XOR.', 'Table.'],
        answer: '4 instances, 16 functions; n = 1 … 4-ku 4, 16, 256, 65 536.' } } },

  { t: 'An unbiased learner cannot predict', kind: 'Data written in the code', say: 'The tea shop again. The program keeps <b>every</b> rule (out of 16) that fits Murugan\'s 3 days: the version space of an <b>unbiased</b> learner. Then the remaining rules vote on the unseen day (rain, morning). Trace it and watch the vote end 1 : 1.',
    say_tg: 'Thirumba tea shop. Murugan-oda 3 days-kku fit aagura <b>ella</b> rules-ayum (16-la) program vechukkum: <b>unbiased</b> learner-oda version space. Appuram meedhi rules paakkaadha day (rain, morning)-ku vote pannum. Trace panni vote 1 : 1-la mudiyradha paarunga.',
    code: `from itertools import product

instances = list(product([0, 1], repeat=2))       # (rain, evening)
data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}           # the 3 days Murugan saw

consistent = []
for f in product([0, 1], repeat=4):
    rule = dict(zip(instances, f))
    if all(rule[x] == y for x, y in data.items()):
        consistent.append(rule)

print("Hypotheses in H:", 2 ** 4)
print("Consistent with the data:", len(consistent))
unseen = (1, 0)
yes = sum(rule[unseen] for rule in consistent)
print(f"Vote for a rainy morning: yes = {yes}, no = {len(consistent) - yes}")
print("Formula 2^(|X| - k) =", 2 ** (len(instances) - len(data)))`,
    vars: [['instances', 'the 4 kinds of day (rain, evening)', '<code>product([0, 1], repeat=2)</code>', '|X| = 4'], ['data', 'the 3 days seen: instance → sold (1) or not (0)', 'written in the code', 'D, k = 3'], ['f', 'one candidate rule as 4 labels', 'each of the 16 tuples', 'h ∈ H'], ['rule', 'the same rule as a dictionary: instance → label', '<code>dict(zip(instances, f))</code>', 'h(x)'], ['consistent', 'the rules that agree with all 3 days', '<code>all(rule[x] == y ...)</code> keeps them', 'VS, |VS| = 2'], ['yes', 'how many consistent rules say "sold" for the unseen day', 'sum of rule[(1, 0)]', '1 (and 1 says no)']],
    vars_tg: [['4 vagai days (rain, evening)', '<code>product([0, 1], repeat=2)</code>'], ['paatha 3 days: instance → vithudhu (1) illa (0)', 'code-la ezhudhirukku'], ['oru candidate rule, 4 labels-aa', '16 tuples ovvonnum'], ['adhe rule dictionary-aa: instance → label', '<code>dict(zip(instances, f))</code>'], ['3 days-oda-vum agree panra rules', '<code>all(rule[x] == y ...)</code> avangala vechukkum'], ['paakkaadha day-ku "vithudhu" nu sollura consistent rules ennikkai', 'rule[(1, 0)]-oda sum']],
    help: { problem: 'Two attributes, 3 distinct days seen. How many of the 16 rules are consistent, and how do they vote on the unseen day?',
      formulas: [[R`|VS| = 2^{|X| - k}`, 'An unbiased learner after seeing k distinct instances.']],
      symbols: [[T('|X|'), L2s('instances', 'instances'), '4'], [T('k'), L2s('distinct days seen', 'paatha distinct days'), '3']],
      steps: [['All rules.', R`|H| = 2^4 = 16`], ['The 3 days fix 3 of the 4 labels.', R`|VS| = 2^{4-3} = 2`], ['The two rules: "evening" and "rain OR evening".', R`h_1(1,0) = 0,\ \ h_2(1,0) = 1`], ['Vote.', R`1 : 1`]],
      answer: 'Hypotheses 16, consistent 2, vote yes = 1, no = 1: the unbiased learner cannot predict.',
      tg: { problem: 'Rendu attributes, 3 distinct days paathaachu. 16 rules-la evlo consistent, paakkaadha day-ku avanga epdi vote pannuvaanga?',
        steps: ['Ella rules.', '3 days 4 labels-la 3-a fix pannudhu.', 'Rendu rules: "evening", "rain OR evening".', 'Vote.'],
        answer: 'Hypotheses 16, consistent 2, vote yes = 1, no = 1: unbiased learner predict panna mudiyaadhu.' } } },

  { t: 'Greedy ID3 vs exhaustive search', kind: 'Data written in the code', say: 'The 12 staircase evenings. <code>greedy</code> is ID3: at each node it keeps the attribute with the largest gain and never goes back. <code>smallest</code> tries <b>every</b> attribute at every node and keeps the tree with the fewest leaves. Run it: greedy gives 8 leaves, the smallest tree has 4.',
    say_tg: '12 staircase evenings. <code>greedy</code> = ID3: ovvoru node-layum periya gain attribute-a vechukkum, thirumbi pogaadhu. <code>smallest</code> ovvoru node-layum <b>ella</b> attribute-ayum try panni kammi leaves tree-a vechukkum. Run pannunga: greedy 8 leaves, chinna tree 4.',
    table: STAIR_TABLE,
    code: `${PY_GAIN}

${PY_STAIR}

def leaves(tree):
    if not isinstance(tree, dict):
        return 1
    return sum(leaves(sub) for sub in tree["branches"].values())

def greedy(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1 or not attrs:
        return max(set(labels), key=labels.count)
    best = max(attrs, key=lambda a: gain(rows, a))
    rest = [a for a in attrs if a != best]
    return {"test": best, "branches": {v: greedy([r for r in rows if r[best] == v], rest) for v in (0, 1)}}

def smallest(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    best_tree = None
    for a in attrs:
        rest = [b for b in attrs if b != a]
        t = {"test": a, "branches": {v: smallest([r for r in rows if r[a] == v], rest) for v in (0, 1)}}
        if best_tree is None or leaves(t) < leaves(best_tree):
            best_tree = t
    return best_tree

for a in "ABC":
    print(f"Gain(S, {a}) = {gain(rows, a):.4f}")
g = greedy(rows, ["A", "B", "C"])
s = smallest(rows, ["A", "B", "C"])
print("Greedy (ID3) root:", g["test"], "| leaves:", leaves(g))
print("Smallest tree root:", s["test"], "| leaves:", leaves(s))`,
    vars: [['rows', 'the 12 evenings as dictionaries', 'built from table (repeated "times" times)', 'S, 6 ON and 6 OFF'], ['gain(rows, a)', 'information gain of attribute a', 'entropy before − weighted entropy after', 'A: 0, B: 0, C: 0.0817'], ['best', 'the attribute greedy keeps at a node', '<code>max(attrs, key=gain)</code>', 'root: C'], ['g', 'the greedy tree (nested dictionaries)', 'greedy(rows, ["A", "B", "C"])', '8 leaves'], ['s', 'the smallest consistent tree', 'smallest(...) tries every attribute', '4 leaves, root A'], ['leaves(tree)', 'number of leaves of a tree', 'counts the non-dictionary ends', '8 and 4']],
    vars_tg: [['12 evenings dictionaries-aa', 'table-la irundhu ("times" thadava repeat)'], ['attribute a-oda information gain', 'munnaadi entropy − appuram weighted entropy'], ['oru node-la greedy vechukura attribute', '<code>max(attrs, key=gain)</code>'], ['greedy tree (nested dictionaries)', 'greedy(rows, ["A", "B", "C"])'], ['chinna consistent tree', 'smallest(...) ella attribute-ayum try pannum'], ['tree-oda leaves ennikkai', 'dictionary illaadha ends-a count pannum']],
    help: { problem: 'Staircase light, 12 evenings (Light = A XOR B, C = fan). Find the root gains, the size of the ID3 tree and the size of the smallest tree.',
      formulas: [[R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|}H(S_v)`, 'ID3 keeps the single attribute with the largest gain at each node and never goes back.']],
      symbols: [['S', L2s('12 evenings', '12 evenings'), '[6, 6]'], ['C = 0 / C = 1', L2s('fan off / on', 'fan off / on'), '[4, 2] / [2, 4]']],
      steps: [['Before.', R`H([6,6]) = 1`], ['Gain(A), Gain(B).', R`1 - (\tfrac{6}{12} \cdot 1 + \tfrac{6}{12} \cdot 1) = 0`], ['Gain(C).', R`1 - (\tfrac{6}{12}(0.9183) + \tfrac{6}{12}(0.9183)) = 0.0817`], ['Greedy tree: C, then A and B in both branches.', R`4 + 4 = 8 \text{ leaves}`], ['Smallest: A then B.', R`4 \text{ leaves}`]],
      answer: 'Gains 0, 0, 0.0817; greedy root C with 8 leaves; smallest tree root A with 4 leaves.',
      tg: { problem: 'Staircase light, 12 evenings (Light = A XOR B, C = fan). Root gains, ID3 tree size, chinna tree size kandupidinga.',
        steps: ['Munnaadi.', 'Gain(A), Gain(B).', 'Gain(C).', 'Greedy tree: C, appuram rendu branches-layum A, B.', 'Chinnadhu: A appuram B.'],
        answer: 'Gains 0, 0, 0.0817; greedy root C, 8 leaves; chinna tree root A, 4 leaves.' } } },

  { t: 'Short tree vs long tree (scikit-learn)', kind: 'Library: numpy, scikit-learn, matplotlib', say: '300 random points; the true rule is <code>x0 + x1 &gt; 1</code>, but 15% of the labels are flipped (noise). We grow trees of depth 1 to fully grown and compare <b>train</b> and <b>test</b> accuracy. The first run loads scikit-learn (a few seconds). Watch the test accuracy peak around depth 4 and then fall: the long tree learns the noise.',
    say_tg: '300 random points; unmaiyaana rule <code>x0 + x1 &gt; 1</code>, aana 15% labels flip (noise). Depth 1-la irundhu full-aa valarndha trees varaikkum kattu, <b>train</b>, <b>test</b> accuracy compare pannrom. First run scikit-learn load aaga konjam seconds. Test accuracy depth 4 kitta uchi thottu appuram kora-yradha paarunga: periya tree noise-a kathukkudhu.',
    code: `import numpy as np
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier

rng = np.random.RandomState(0)
X = rng.rand(300, 2)
y = (X[:, 0] + X[:, 1] > 1).astype(int)
flip = rng.rand(300) < 0.15              # 15% wrong labels (noise)
y[flip] = 1 - y[flip]
X_train, y_train, X_test, y_test = X[:200], y[:200], X[200:], y[200:]

depths = [1, 2, 3, 4, 5, 6, 8, 10, None]
train_acc, test_acc = [], []
for d in depths:
    tree = DecisionTreeClassifier(max_depth=d, random_state=0)
    tree.fit(X_train, y_train)
    train_acc.append(tree.score(X_train, y_train))
    test_acc.append(tree.score(X_test, y_test))
    print(f"max_depth={str(d):>4}  leaves={tree.get_n_leaves():>2}  train={train_acc[-1]:.3f}  test={test_acc[-1]:.3f}")

labels = [str(d) for d in depths]
plt.figure(figsize=(6, 3))
plt.plot(labels, train_acc, "o-", label="train")
plt.plot(labels, test_acc, "s-", label="test")
plt.xlabel("max_depth (None = grow fully)")
plt.ylabel("accuracy")
plt.title("Longer trees fit the noise")
plt.legend()
plt.show()`,
    vars: [['X, y', '300 points and their (noisy) labels', '<code>rng.rand</code>; label = x0 + x1 &gt; 1, then 15% flipped', 'the data'], ['X_train, X_test', 'first 200 points to learn, last 100 to test', 'slicing', 'train / test split'], ['d', 'the maximum depth allowed', 'loop over depths', 'tree size limit'], ['tree', 'a decision tree learned with ID3-like greedy splits', '<code>DecisionTreeClassifier(max_depth=d).fit</code>', 'one hypothesis'], ['train_acc, test_acc', 'accuracy on training and test points', '<code>tree.score</code>', 'e.g. depth 4: 0.870 / 0.830']],
    vars_tg: [['300 points, avanga (noisy) labels', '<code>rng.rand</code>; label = x0 + x1 &gt; 1, appuram 15% flip'], ['mudhal 200 kathukka, kadaisi 100 test-ku', 'slicing'], ['allowed maximum depth', 'depths mela loop'], ['ID3 maadhiri greedy splits-la kathukkitta decision tree', '<code>DecisionTreeClassifier(max_depth=d).fit</code>'], ['training, test points-la accuracy', '<code>tree.score</code>']],
    help: { problem: 'Compare train and test accuracy of decision trees of increasing depth on noisy data.',
      formulas: [[R`\text{accuracy} = \frac{\#\text{correct}}{\#\text{examples}},\qquad \text{gap} = \text{train} - \text{test}`, '']],
      symbols: [['max_depth', L2s('limit on the tree size', 'tree size limit'), '1 … None'], ['gap', L2s('how much better the tree does on data it has seen', 'paatha data-la tree evlo better'), 'overfitting measure']],
      steps: [['Depth 1 (2 leaves): too simple.', R`\text{train } 0.705,\ \text{test } 0.740`], ['Depth 4 (15 leaves): best test accuracy.', R`\text{train } 0.870,\ \text{test } 0.830`], ['Fully grown (47 leaves): memorises.', R`\text{train } 1.000,\ \text{test } 0.740`], ['Gap of the full tree.', R`1.000 - 0.740 = 0.260`]],
      answer: 'Test accuracy peaks at depth 4 (0.830) and falls to 0.740 for the full tree, although its training accuracy is 1.000. (Your numbers may differ slightly with another scikit-learn version.)',
      tg: { problem: 'Noisy data-la depth adhigamaagura decision trees-oda train, test accuracy compare pannunga.',
        steps: ['Depth 1 (2 leaves): romba simple.', 'Depth 4 (15 leaves): best test accuracy.', 'Full-aa valarndhadhu (47 leaves): mugappaadam.', 'Full tree gap.'],
        answer: 'Test accuracy depth 4-la uchi (0.830), full tree-ku 0.740-ku kora-yudhu, training accuracy 1.000-aa irundhaalum. (Vera scikit-learn version-la numbers konjam maaralaam.)' } } },

  { t: 'Real world: which tree should we ship?', kind: 'Data typed by the user', say: 'A data scientist tried trees of different sizes and wrote down <b>leaves, train accuracy, test accuracy</b> (the numbers from Example 4). The program flags overfitting and applies <b>Occam\'s razor</b>: among the trees within 0.01 of the best test accuracy, ship the <b>smallest</b>. Change the Input box and run again.',
    say_tg: 'Oru data scientist vera vera size trees try panni <b>leaves, train accuracy, test accuracy</b> ezhudhi vechirukkaanga (Example 4 numbers). Program overfitting-a flag panni <b>Occam\'s razor</b> apply pannum: best test accuracy-la irundhu 0.01-kkulla irukura trees-la <b>chinnadha</b> ship pannu. Input box-a maathi thirumba run pannunga.',
    input: '5\n2 0.705 0.740\n4 0.780 0.800\n8 0.835 0.820\n15 0.870 0.830\n47 1.000 0.740',
    code: `n = int(input("How many trees? "))
trees = []
for _ in range(n):
    leaves, train, test = input().split()
    trees.append((int(leaves), float(train), float(test)))

best_test = max(t[2] for t in trees)
print("leaves  train  test   gap    verdict")
for leaves, train, test in trees:
    gap = train - test
    if gap > 0.10:
        verdict = "overfit"
    elif test >= best_test - 0.01:
        verdict = "good"
    else:
        verdict = "weaker"
    print(f"{leaves:>6}  {train:.3f}  {test:.3f}  {gap:+.3f}  {verdict}")

good = [t for t in trees if t[2] >= best_test - 0.01]
choice = min(good, key=lambda t: t[0])
print("Best test accuracy:", best_test)
print("Occam's choice:", choice[0], "leaves")`,
    vars: [['n', 'how many trees were tried', 'first input line', '5'], ['trees', 'list of (leaves, train, test)', 'one input line per tree', 'the table'], ['best_test', 'the highest test accuracy', '<code>max(t[2] for t in trees)</code>', '0.830'], ['gap', 'train − test for one tree', 'subtraction', '47 leaves: +0.260'], ['good', 'trees within 0.01 of the best test accuracy', 'list comprehension', '8 and 15 leaves'], ['choice', 'the smallest good tree', '<code>min(good, key=leaves)</code>', '8 leaves']],
    vars_tg: [['evlo trees try pannaanga', 'first input line'], ['(leaves, train, test) list', 'ovvoru tree-kkum oru input line'], ['periya test accuracy', '<code>max(t[2] for t in trees)</code>'], ['oru tree-ku train − test', 'subtraction'], ['best test accuracy-la irundhu 0.01-kkulla irukura trees', 'list comprehension'], ['chinna good tree', '<code>min(good, key=leaves)</code>']],
    help: { problem: 'Given the leaves, train and test accuracy of 5 trees, flag overfitting and choose the tree Occam\'s razor recommends.',
      formulas: [[R`\text{gap} = \text{train} - \text{test}`, ''], [R`\text{choice} = \min\{L : \text{test}(L) \ge \text{best} - 0.01\}`, '']],
      symbols: [['L', L2s('number of leaves', 'leaves ennikkai'), '2 … 47'], ['best', L2s('best test accuracy', 'best test accuracy'), '0.830']],
      steps: [['Best test accuracy.', R`\max(0.740, 0.800, 0.820, 0.830, 0.740) = 0.830`], ['Gap of the 47-leaf tree.', R`1.000 - 0.740 = 0.260 > 0.10 \Rightarrow \text{overfit}`], ['Trees within 0.01 of 0.830.', R`0.820 \ (8),\ 0.830 \ (15)`], ['Smallest of them.', R`\min(8, 15) = 8 \text{ leaves}`]],
      answer: 'Best test accuracy 0.83; the 47-leaf tree overfits; Occam\'s choice: 8 leaves.',
      tg: { problem: '5 trees-oda leaves, train, test accuracy kuduthirukku; overfitting-a flag panni Occam\'s razor recommend panra tree-a choose pannunga.',
        steps: ['Best test accuracy.', '47-leaf tree gap.', '0.830-la irundhu 0.01-kkulla trees.', 'Avangala-la chinnadhu.'],
        answer: 'Best test accuracy 0.83; 47-leaf tree overfit; Occam choice: 8 leaves.' } } },
 ],

 predict: [
  { lv: 'b', code: `n = 3
print(2 ** (2 ** n))`, opts: ['64', '256', '512'], ans: '256', why: '2 ** n = 8 instances, and 2 ** 8 = 256 functions. (64 would be (2 ** 2) ** 3, the wrong reading.)', why_tg: '2 ** n = 8 instances, 2 ** 8 = 256 functions. (64 = (2 ** 2) ** 3, thappaana reading.)' },
  { lv: 'b', code: `from itertools import product
print(len(list(product([0, 1], repeat=4))))`, opts: ['8', '16', '65536'], ans: '16', why: 'product with repeat=4 gives every 0/1 tuple of length 4: 2⁴ = 16. These are the instances for n = 4, not the functions.', why_tg: 'repeat=4 product length 4 ella 0/1 tuples-um kudukkum: 2⁴ = 16. Idhu n = 4-oda instances, functions illa.' },
  { lv: 'a', code: `from itertools import product
instances = list(product([0, 1], repeat=2))
data = {(0, 0): 0, (1, 1): 1}
count = 0
for f in product([0, 1], repeat=4):
    rule = dict(zip(instances, f))
    if all(rule[x] == y for x, y in data.items()):
        count += 1
print(count)`, opts: ['2', '4', '16'], ans: '4', why: '2 of the 4 labels are fixed by the data; the other 2 are free: 2² = 4 consistent functions.', why_tg: '4 labels-la 2 data-aal fix; matha 2 free: 2² = 4 consistent functions.' },
  { lv: 'b', code: `gains = {"A": 0.0, "B": 0.0, "C": 0.0817}
print(max(gains, key=gains.get))`, opts: ['A', 'C', '0.0817'], ans: 'C', why: 'max with key=gains.get compares the values and returns the key with the largest gain: C. That is the greedy choice at the staircase root.', why_tg: 'key=gains.get-oda max values-a compare panni periya gain key-a return pannum: C. Staircase root-la greedy choice idhu dhaan.' },
  { lv: 'a', code: `gains = {"A": 0.3, "B": 0.3, "C": 0.1}
best, best_gain = None, -1
for a in gains:
    if gains[a] > best_gain:
        best, best_gain = a, gains[a]
print(best, best_gain)`, opts: ['A 0.3', 'B 0.3', 'C 0.1'], ans: 'A 0.3', why: 'A sets best_gain = 0.3. B also has 0.3, but 0.3 > 0.3 is False, so a tie keeps the first. C (0.1) is smaller.', why_tg: 'A best_gain = 0.3 aakkum. B-kkum 0.3, aana 0.3 > 0.3 False, so tie-la first dhaan irukkum. C (0.1) chinnadhu.' },
 ],

 numeric: [
  { lv: 'b', q: 'How many different boolean functions (hypotheses) exist for <b>n = 4</b> boolean attributes?', ans: 65536, tol: 0.5, unit: 'functions', hint: 'First |X| = 2⁴. Then 2 to the power |X|.',
    trap: v => v === 16 ? 'That is the number of instances (2⁴). Functions = 2^16.' : v === 256 ? 'That is (2²)⁴ = 4⁴, the wrong reading of the tower. Compute 2^(2⁴) = 2^16.' : '',
    steps: [['Instances.', R`|X| = 2^4 = 16`], ['Functions.', R`2^{16} = 65\,536`]], answer: '65 536',
    tg: { q: '<b>n = 4</b> boolean attributes-ku evlo vera vera boolean functions (hypotheses)?', hint: 'Mudhalla |X| = 2⁴. Appuram 2-oda power |X|.', steps: ['Instances.', 'Functions.'], answer: '65 536', trap: 'Adhu instances ennikkai (2⁴) illa thappaana tower reading. 2^16 kandupidinga.' } },
  { lv: 'b', q: 'Play Tennis has Outlook (3 values), Temperature (3), Humidity (2) and Wind (2). How many <b>instances</b> are in the instance space?', ans: 36, tol: 0.5, unit: 'instances', hint: 'Multiply the numbers of values.',
    steps: [['Multiply.', R`|X| = 3 \times 3 \times 2 \times 2 = 36`]], answer: '36',
    tg: { q: 'Play Tennis-la Outlook (3 values), Temperature (3), Humidity (2), Wind (2). Instance space-la evlo <b>instances</b>?', hint: 'Values ennikkai-ayum multiply pannunga.', steps: ['Multiply.'], answer: '36' } },
  { lv: 'a', q: 'For the same Play Tennis attributes (3, 3, 2, 2 values), how many <b>semantically distinct conjunctive hypotheses</b> are there?', ans: 145, tol: 0.5, unit: 'hypotheses', hint: 'Each attribute: one of its values or "?" (v + 1 choices). Multiply, then add 1 for the empty hypothesis.',
    trap: v => v === 400 ? 'That is the syntactic count Π(v + 2), which also counts every hypothesis with ∅ separately. They all mean "always 0": count them once.' : v === 144 ? 'Add 1 for the empty hypothesis (always 0).' : '',
    steps: [['Choices per attribute: a value or ?.', R`(3+1)(3+1)(2+1)(2+1) = 4 \cdot 4 \cdot 3 \cdot 3 = 144`], ['Add the empty hypothesis.', R`144 + 1 = 145`]], answer: '145',
    tg: { q: 'Adhe Play Tennis attributes-ku (3, 3, 2, 2 values) evlo <b>semantically distinct conjunctive hypotheses</b>?', hint: 'Ovvoru attribute: adhoda oru value illa "?" (v + 1 choices). Multiply panni, empty hypothesis-ku 1 add pannunga.', steps: ['Ovvoru attribute-kkum choices: oru value illa ?.', 'Empty hypothesis add pannunga.'], answer: '145', trap: 'Adhu syntactic count illa empty hypothesis vittuduchu. 1 + Π(v + 1) kandupidinga.' } },
  { lv: 'a', q: 'An <b>unbiased</b> learner with n = 4 boolean attributes has seen <b>10 distinct</b> instances. How many hypotheses are in its version space?', ans: 64, tol: 0.5, unit: 'hypotheses', hint: '|X| = 16. The 10 seen labels are fixed; the rest are free.',
    steps: [['Instances.', R`|X| = 2^4 = 16`], ['Free labels.', R`16 - 10 = 6`], ['Version space.', R`2^6 = 64`]], answer: '64 (and every unseen instance gets a 32 : 32 vote)',
    tg: { q: 'n = 4 boolean attributes <b>unbiased</b> learner <b>10 distinct</b> instances paathirukku. Adhoda version space-la evlo hypotheses?', hint: '|X| = 16. Paatha 10 labels fix; meedhi free.', steps: ['Instances.', 'Free labels.', 'Version space.'], answer: '64 (paakkaadha ovvoru instance-kkum 32 : 32 vote)' } },
  { lv: 'a', q: `A set of <b>22</b> short hypotheses is tested on <b>m = 10</b> examples whose labels are pure coin flips. Use the union bound to find the largest possible chance that at least one of them fits all 10 by luck.`, ans: 0.0215, tol: 0.0006, unit: '', hint: 'One hypothesis fits m coin flips with chance 2^(−m). Multiply by |H|.',
    steps: [['One hypothesis.', R`2^{-10} = \tfrac{1}{1024} = 0.000977`], ['Union bound.', R`22 \times 0.000977 = 0.0215`]], answer: '0.0215 (about 2%)',
    tg: { q: '<b>22</b> chinna hypotheses-a, labels pure coin flips-aa irukura <b>m = 10</b> examples-la test pannrom. Kuraindhadhu onnu 10-kkum luck-la fit aagura maximum chance-a union bound vechu kandupidinga.', hint: 'Oru hypothesis m coin flips-a 2^(−m) chance-la fit pannum. |H|-aal multiply pannunga.', steps: ['Oru hypothesis.', 'Union bound.'], answer: '0.0215 (sumaar 2%)' } },
  { lv: 'a', q: 'Staircase light: 12 evenings, 6 ON and 6 OFF. Fan off (C = 0): 4 ON, 2 OFF; fan on (C = 1): 2 ON, 4 OFF. Find <b>Gain(S, C)</b>, the gain that makes greedy ID3 choose C.', ans: 0.0817, tol: 0.0015, unit: 'bits', hint: 'H(S) = 1. Both groups have the same entropy H([4, 2]); each has weight 6/12.',
    steps: [['Before.', R`H([6,6]) = 1`], ['Each group.', R`H([4,2]) = 0.3900 + 0.5283 = 0.9183`], ['After.', R`\tfrac{6}{12}(0.9183) + \tfrac{6}{12}(0.9183) = 0.9183`], ['Gain.', R`1 - 0.9183 = 0.0817`]], answer: '0.0817 bits (A and B have gain 0)',
    tg: { q: 'Staircase light: 12 evenings, 6 ON, 6 OFF. Fan off (C = 0): 4 ON, 2 OFF; fan on (C = 1): 2 ON, 4 OFF. Greedy ID3 C-a choose panna kaaranamaana <b>Gain(S, C)</b> kandupidinga.', hint: 'H(S) = 1. Rendu groups-kkum same entropy H([4, 2]); ovvonnukkum weight 6/12.', steps: ['Munnaadi.', 'Ovvoru group.', 'Appuram.', 'Gain.'], answer: '0.0817 bits (A, B gain 0)' } },
 ],

 fill: [
  { lv: 'b', t: 'Counting the EnjoySport spaces', q: 'EnjoySport (Mitchell): Sky has <b>3</b> values; AirTemp, Humidity, Wind, Water, Forecast have <b>2</b> each. Fill in the counts.',
    steps: [{ l: 'Number of instances:', pre: R`|X| = 3 \times 2^5 =`, ans: 96, tol: 0.5, hint: '3 × 2 × 2 × 2 × 2 × 2.' },
      { l: 'All boolean functions are 2^k. What is k?', pre: R`|H_{all}| = 2^{k},\ k =`, ans: 96, tol: 0.5, hint: 'One label per instance: k = |X|.' },
      { l: 'Syntactically distinct conjunctions (value, ? or ∅ for each attribute):', pre: R`5 \times 4^5 =`, ans: 5120, tol: 0.5, hint: 'Sky: 3 + 2 = 5 choices; others 2 + 2 = 4 choices.' },
      { l: 'Semantically distinct conjunctions:', pre: R`1 + 4 \times 3^5 =`, ans: 973, tol: 0.5, hint: 'Sky: 3 + 1 = 4; others 2 + 1 = 3; then add 1 for "always 0".' }],
    answer: '|X| = 96, |H_all| = 2⁹⁶, syntactic 5120, semantic 973.',
    tg: { t: 'EnjoySport spaces-a count panradhu', q: 'EnjoySport (Mitchell): Sky-ku <b>3</b> values; AirTemp, Humidity, Wind, Water, Forecast ovvonnukkum <b>2</b>. Counts-a fill pannunga.',
      steps: ['Instances ennikkai:', 'Ella boolean functions = 2^k. k enna?', 'Syntactically vera conjunctions (ovvoru attribute-kkum value, ? illa ∅):', 'Semantically vera conjunctions:'],
      hints: ['3 × 2 × 2 × 2 × 2 × 2.', 'Ovvoru instance-kkum oru label: k = |X|.', 'Sky: 3 + 2 = 5 choices; matha 2 + 2 = 4 choices.', 'Sky: 3 + 1 = 4; matha 2 + 1 = 3; appuram "eppovum 0"-ku 1 add.'], answer: '|X| = 96, |H_all| = 2⁹⁶, syntactic 5120, semantic 973.' } },
  { lv: 'a', t: 'The unbiased learner\'s vote', q: 'n = 3 boolean attributes. An unbiased learner (H = all functions) has seen <b>5 distinct</b> instances. Fill in the steps.',
    steps: [{ l: 'Number of instances:', pre: R`|X| = 2^3 =`, ans: 8, tol: 0.5, hint: '2 × 2 × 2.' },
      { l: 'Free (unseen) labels:', pre: R`|X| - k = 8 - 5 =`, ans: 3, tol: 0.5, hint: 'Subtract the seen instances.' },
      { l: 'Size of the version space:', pre: R`|VS| = 2^{3} =`, ans: 8, tol: 0.5, hint: 'Each free label can be 0 or 1.' },
      { l: 'Consistent functions that say 1 on one unseen instance:', pre: R`2^{3-1} =`, ans: 4, tol: 0.5, hint: 'Fix that label to 1: 2 free labels remain.' }],
    answer: '|VS| = 8; the vote on each unseen instance is 4 : 4, so no prediction.',
    tg: { t: 'Unbiased learner-oda vote', q: 'n = 3 boolean attributes. Unbiased learner (H = ella functions) <b>5 distinct</b> instances paathirukku. Steps-a fill pannunga.',
      steps: ['Instances ennikkai:', 'Free (paakkaadha) labels:', 'Version space size:', 'Paakkaadha oru instance-la 1 sollura consistent functions:'],
      hints: ['2 × 2 × 2.', 'Paatha instances-a subtract pannunga.', 'Ovvoru free label-um 0 illa 1.', 'Andha label-a 1-ku fix pannunga: 2 free labels meedhi.'], answer: '|VS| = 8; paakkaadha ovvoru instance-kkum vote 4 : 4, so prediction illa.' } },
  { lv: 'a', t: 'The greedy step at the staircase root', q: '12 evenings: 6 ON, 6 OFF. C = 0: [4 ON, 2 OFF]; C = 1: [2 ON, 4 OFF]. A = 0 and A = 1: [3, 3] each. Fill in the greedy step.',
    steps: [{ l: 'Entropy before:', pre: R`H([6,6]) =`, ans: 1, hint: 'Half and half.' },
      { l: 'Entropy of each C group:', pre: R`H([4,2]) =`, ans: 0.9183, hint: '−(4/6) log₂(4/6) − (2/6) log₂(2/6) = 0.3900 + 0.5283.' },
      { l: 'Gain of C:', pre: R`1 - \big(\tfrac{6}{12}(0.9183) + \tfrac{6}{12}(0.9183)\big) =`, ans: 0.0817, hint: 'Both weights are 0.5, so after = 0.9183.' },
      { l: 'Gain of A:', pre: R`1 - \big(\tfrac{6}{12}(1) + \tfrac{6}{12}(1)\big) =`, ans: 0, hint: 'Both A groups are half and half.' }],
    answer: 'Gain(C) = 0.0817 > Gain(A) = Gain(B) = 0, so greedy ID3 puts C (the fan) at the root.',
    tg: { t: 'Staircase root-la greedy step', q: '12 evenings: 6 ON, 6 OFF. C = 0: [4 ON, 2 OFF]; C = 1: [2 ON, 4 OFF]. A = 0, A = 1: ovvonnum [3, 3]. Greedy step-a fill pannunga.',
      steps: ['Munnaadi entropy:', 'Ovvoru C group entropy:', 'C gain:', 'A gain:'],
      hints: ['Half-half.', '−(4/6) log₂(4/6) − (2/6) log₂(2/6) = 0.3900 + 0.5283.', 'Rendu weights-um 0.5, so after = 0.9183.', 'Rendu A groups-um half-half.'], answer: 'Gain(C) = 0.0817 > Gain(A) = Gain(B) = 0, so greedy ID3 C (fan)-a root-la vekkum.' } },
 ],

 tryit: [
  { label: 'Basic', title: 'Count the functions', task: 'Fix <code>count_functions(n)</code> so it returns the number of boolean functions of n attributes, using <code>count_instances</code>. The program then prints a table for n = 1 … 4.',
    starter: `def count_instances(n):
    return 2 ** n

def count_functions(n):
    # a function gives EVERY instance a label 0 or 1
    return count_instances(n)

for n in range(1, 5):
    print(n, count_instances(n), count_functions(n))`, input: '',
    tests: [['count_functions(2) is 16', 'count_functions(2) == 16'], ['count_functions(3) is 256', 'count_functions(3) == 256'], ['count_functions(5) is 4294967296', 'count_functions(5) == 4294967296'], ['prints the row "4 16 65536"', /4 16 65536/]],
    hint: 'return 2 ** count_instances(n)',
    sol: `def count_instances(n):
    return 2 ** n

def count_functions(n):
    return 2 ** count_instances(n)

for n in range(1, 5):
    print(n, count_instances(n), count_functions(n))`,
    tg: { task: '<code>count_functions(n)</code>-a sari pannunga: n attributes-oda boolean functions ennikkai-a <code>count_instances</code> use panni return pannanum. Appuram program n = 1 … 4-ku table print pannum.', plan: 'Instances = 2ⁿ already irukku. Function = ovvoru instance-kkum oru 0/1 label → 2-oda power (instances).', hint: 'return 2 ** count_instances(n)' } },
  { label: 'Basic', title: 'List the instances', task: 'Write <code>instances(n)</code>: return the list of all 0/1 tuples of length n, in the order (0, 0), (0, 1), (1, 0), (1, 1) for n = 2. Use <code>itertools.product</code>.',
    starter: `from itertools import product

def instances(n):
    # every combination of 0/1 values for n attributes
    return []

print(instances(2))
print(len(instances(3)))`, input: '',
    tests: [['instances(2) is [(0, 0), (0, 1), (1, 0), (1, 1)]', 'instances(2) == [(0, 0), (0, 1), (1, 0), (1, 1)]'], ['instances(3) has 8 tuples of length 3', 'len(instances(3)) == 8 and all(len(x) == 3 for x in instances(3))'], ['instances(5) has 32 tuples', 'len(instances(5)) == 32']],
    hint: 'return list(product([0, 1], repeat=n))',
    sol: `from itertools import product

def instances(n):
    return list(product([0, 1], repeat=n))

print(instances(2))
print(len(instances(3)))`,
    tg: { task: '<code>instances(n)</code> ezhudhunga: length n ella 0/1 tuples-oda list return pannanum, n = 2-ku (0, 0), (0, 1), (1, 0), (1, 1) order-la. <code>itertools.product</code> use pannunga.', plan: 'product([0, 1], repeat=n) ella combinations-um kudukkum; list()-la wrap pannunga.', hint: 'return list(product([0, 1], repeat=n))' } },
  { label: 'Challenge', title: 'Count the consistent hypotheses', task: 'Complete <code>count_consistent(n, data)</code>: try <b>every</b> boolean function of n attributes and count the ones that agree with all examples in <code>data</code> (a dictionary instance → label). The checks call it with other data too.',
    starter: `from itertools import product

def count_consistent(n, data):
    instances = list(product([0, 1], repeat=n))
    count = 0
    # for every function (one label per instance), check it agrees with every (x, y) in data
    return count

data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}
print(count_consistent(2, data))`, input: '',
    tests: [['tea shop: count_consistent(2, data) is 2', 'count_consistent(2, {(0, 0): 0, (0, 1): 1, (1, 1): 1}) == 2'], ['n = 3 with 5 examples gives 8', 'count_consistent(3, {(0, 0, 0): 0, (0, 0, 1): 1, (0, 1, 0): 1, (1, 0, 0): 0, (1, 1, 0): 1}) == 8'], ['no data: all 16 functions are consistent', 'count_consistent(2, {}) == 16'], ['prints 2', /^2\s*$/m]],
    hint: 'for f in product([0, 1], repeat=len(instances)): rule = dict(zip(instances, f)); if all(rule[x] == y for x, y in data.items()): count += 1',
    sol: `from itertools import product

def count_consistent(n, data):
    instances = list(product([0, 1], repeat=n))
    count = 0
    for f in product([0, 1], repeat=len(instances)):
        rule = dict(zip(instances, f))
        if all(rule[x] == y for x, y in data.items()):
            count += 1
    return count

data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}
print(count_consistent(2, data))`,
    tg: { task: '<code>count_consistent(n, data)</code>-a complete pannunga: n attributes-oda <b>ovvoru</b> boolean function-ayum try panni, <code>data</code>-la (instance → label dictionary) ella examples-oda-vum agree panradha count pannunga. Checks vera data-oda-vum call pannum.', plan: 'Functions = product([0, 1], repeat=len(instances)) → ovvonnaiyum dict(zip(...)) aakkunga → all(...) vechu check → count += 1.', hint: 'for f in product([0, 1], repeat=len(instances)): rule = dict(zip(instances, f)); if all(rule[x] == y for x, y in data.items()): count += 1' } },
  { label: 'Challenge', title: 'The 50 : 50 vote', task: 'Write <code>vote(n, data, x)</code>: among all functions consistent with <code>data</code>, return the tuple <code>(yes, no)</code> = how many say 1 and how many say 0 for instance <code>x</code>. Try an unseen x and a seen x.',
    starter: `from itertools import product

def vote(n, data, x):
    instances = list(product([0, 1], repeat=n))
    yes, no = 0, 0
    # for each consistent function, add 1 to yes if it says 1 for x, else to no
    return (yes, no)

data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}
print(vote(2, data, (1, 0)))`, input: '',
    tests: [['unseen (1, 0): (1, 1)', 'vote(2, {(0, 0): 0, (0, 1): 1, (1, 1): 1}, (1, 0)) == (1, 1)'], ['seen (0, 1) labelled 1: (2, 0)', 'vote(2, {(0, 0): 0, (0, 1): 1, (1, 1): 1}, (0, 1)) == (2, 0)'], ['n = 3, 5 seen, unseen (1, 1, 1): (4, 4)', 'vote(3, {(0, 0, 0): 0, (0, 0, 1): 1, (0, 1, 0): 1, (1, 0, 0): 0, (1, 1, 0): 1}, (1, 1, 1)) == (4, 4)'], ['prints (1, 1)', /\(1, 1\)/]],
    hint: 'Loop over product([0, 1], repeat=len(instances)), make rule = dict(zip(instances, f)); if it is consistent, then if rule[x] == 1: yes += 1 else: no += 1.',
    sol: `from itertools import product

def vote(n, data, x):
    instances = list(product([0, 1], repeat=n))
    yes, no = 0, 0
    for f in product([0, 1], repeat=len(instances)):
        rule = dict(zip(instances, f))
        if all(rule[z] == y for z, y in data.items()):
            if rule[x] == 1:
                yes += 1
            else:
                no += 1
    return (yes, no)

data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}
print(vote(2, data, (1, 0)))`,
    tg: { task: '<code>vote(n, data, x)</code> ezhudhunga: <code>data</code>-oda consistent-aana ella functions-la, instance <code>x</code>-ku evlo 1 sollum, evlo 0 sollum nu <code>(yes, no)</code> tuple return pannunga. Paakkaadha x-um paatha x-um try pannunga.', plan: 'Task 3 maadhiriye consistent functions-a kandupidinga; ovvonnukkum rule[x] paathu yes illa no-la 1 add pannunga.', hint: 'product([0, 1], repeat=len(instances)) mela loop, rule = dict(zip(instances, f)); consistent-na, rule[x] == 1 aa irundha yes += 1 illaatti no += 1.' } },
  { label: 'Challenge', title: 'One greedy step', task: 'Complete <code>best_attribute(rows, attrs)</code>: return the attribute with the <b>largest</b> information gain (on a tie keep the first). The checks use the staircase data (answer C) and other data.',
    starter: `${PY_GAIN}

${PY_STAIR}

def best_attribute(rows, attrs):
    # return the attribute with the LARGEST gain (keep the first one on a tie)
    return attrs[0]

print(best_attribute(rows, ["A", "B", "C"]))`, input: '',
    tests: [['staircase root: C', 'best_attribute(rows, ["A", "B", "C"]) == "C"'], ['data where y = B: B', "best_attribute([{'A': a, 'B': b, 'C': c, 'y': b} for a in (0, 1) for b in (0, 1) for c in (0, 1)], ['A', 'B', 'C']) == 'B'"], ['tie between A and B keeps A', 'best_attribute(rows, ["A", "B"]) == "A"'], ['prints C', /^C\s*$/m]],
    hint: 'best, best_gain = None, -1 · for a in attrs: g = gain(rows, a) · if g > best_gain: best, best_gain = a, g · return best',
    sol: `${PY_GAIN}

${PY_STAIR}

${PY_BEST}

print(best_attribute(rows, ["A", "B", "C"]))`,
    tg: { task: '<code>best_attribute(rows, attrs)</code>-a complete pannunga: <b>periya</b> information gain attribute-a return pannanum (tie-na first). Checks staircase data (answer C), vera data use pannum.', plan: 'best = None, best_gain = −1-la start → ovvoru attribute-kkum gain → periyadhaa irundha best-a maathu (> mattum, ≥ illa) → return best.', hint: 'best, best_gain = None, -1 · for a in attrs: g = gain(rows, a) · if g > best_gain: best, best_gain = a, g · return best' } },
  { label: 'Real-world', title: 'Murugan\'s tea shop', story: 'Murugan types the days he has seen (<code>rain evening sold</code>, with 0/1 and yes/no) and one new day. He wants to know: how many rules fit, how they vote, and what the <b>shortest</b> rule (fewest tree leaves) predicts.',
    task: 'Read k, then k lines <code>rain evening yes|no</code>, then one line <code>rain evening</code> for the new day. Print <code>Consistent rules: …</code>, <code>Votes for (r, e): yes = …, no = …</code> and <code>Shortest rule says: yes|no</code>. The function <code>leaves(rule)</code> is given.',
    starter: `from itertools import product

instances = list(product([0, 1], repeat=2))      # (rain, evening)

def leaves(rule):
    # size of the smallest decision tree for a rule on 2 attributes
    if len(set(rule.values())) == 1:
        return 1
    best = 4
    for i in range(2):
        size = 0
        for v in (0, 1):
            branch = set(y for x, y in rule.items() if x[i] == v)
            size += 1 if len(branch) == 1 else 2
        best = min(best, size)
    return best

k = int(input())
data = {}
for _ in range(k):
    r, e, sold = input().split()
    data[(int(r), int(e))] = 1 if sold == "yes" else 0
query = tuple(int(v) for v in input().split())

consistent = []
# keep every rule (one label per instance) that agrees with all the data

print("Consistent rules:", len(consistent))`, input: '3\n0 0 no\n0 1 yes\n1 1 yes\n1 0',
    tests: [['Given input: Consistent rules: 2', /Consistent rules:\s*2\b/], ['Given input: yes = 1, no = 1', /yes\s*=\s*1,\s*no\s*=\s*1/], ['Given input: Shortest rule says: no', /Shortest rule says:\s*no/], ['Other input (the opposite shop): Shortest rule says: yes', /Shortest rule says:\s*yes/, '3\n0 0 yes\n0 1 no\n1 1 no\n1 0']],
    hint: 'for f in product([0, 1], repeat=4): rule = dict(zip(instances, f)); if all(...): consistent.append(rule) · yes = sum(rule[query] for rule in consistent) · shortest = min(consistent, key=leaves)',
    sol: `from itertools import product

instances = list(product([0, 1], repeat=2))      # (rain, evening)

def leaves(rule):
    if len(set(rule.values())) == 1:
        return 1
    best = 4
    for i in range(2):
        size = 0
        for v in (0, 1):
            branch = set(y for x, y in rule.items() if x[i] == v)
            size += 1 if len(branch) == 1 else 2
        best = min(best, size)
    return best

k = int(input())
data = {}
for _ in range(k):
    r, e, sold = input().split()
    data[(int(r), int(e))] = 1 if sold == "yes" else 0
query = tuple(int(v) for v in input().split())

consistent = []
for f in product([0, 1], repeat=4):
    rule = dict(zip(instances, f))
    if all(rule[x] == y for x, y in data.items()):
        consistent.append(rule)

yes = sum(rule[query] for rule in consistent)
print("Consistent rules:", len(consistent))
print(f"Votes for {query}: yes = {yes}, no = {len(consistent) - yes}")
shortest = min(consistent, key=leaves)
print("Shortest rule says:", "yes" if shortest[query] == 1 else "no")`,
    tg: { story: 'Murugan paatha days-a (<code>rain evening sold</code>, 0/1, yes/no) type pannuvaaru, kooda oru pudhu day. Evlo rules fit aagudhu, avanga epdi vote pannuvaanga, <b>chinna</b> rule (kammi tree leaves) enna predict pannum nu therinjukka aasai.',
      task: 'k, appuram k lines <code>rain evening yes|no</code>, appuram pudhu day-ku oru line <code>rain evening</code> padinga. <code>Consistent rules: …</code>, <code>Votes for (r, e): yes = …, no = …</code>, <code>Shortest rule says: yes|no</code> print pannunga. <code>leaves(rule)</code> function kuduthirukku.',
      plan: '16 rules mela loop → consistent list → query-ku yes votes count → min(consistent, key=leaves) → adhoda query label print.', hint: 'for f in product([0, 1], repeat=4): rule = dict(zip(instances, f)); if all(...): consistent.append(rule) · yes = sum(rule[query] for rule in consistent) · shortest = min(consistent, key=leaves)' } },
  { label: 'Real-world', title: 'Count the spaces of any dataset', story: 'A teacher sets an exam question: "the attributes have these numbers of values, k distinct examples were seen; count everything". You write the checker.',
    task: 'Read one line with the numbers of values of the attributes, and one line with k. Print <code>Instances = …</code>, <code>All functions = 2^…</code>, <code>Syntactic conjunctions = …</code>, <code>Semantic conjunctions = …</code>, <code>Version space = 2^…</code>. Test input: EnjoySport (3 2 2 2 2 2, k = 4).',
    starter: `values = [int(v) for v in input().split()]
k = int(input())

X = 1
for v in values:
    X = X * v
print("Instances =", X)
# print the other four lines
`, input: '3 2 2 2 2 2\n4',
    tests: [['EnjoySport: Instances = 96', /Instances\s*=\s*96\b/], ['EnjoySport: Syntactic conjunctions = 5120', /Syntactic conjunctions\s*=\s*5120\b/], ['EnjoySport: Semantic conjunctions = 973', /Semantic conjunctions\s*=\s*973\b/], ['EnjoySport: Version space = 2^92', /Version space\s*=\s*2\^92\b/], ['Other input (2 2 2, k = 5): Semantic conjunctions = 28', /Semantic conjunctions\s*=\s*28\b/, '2 2 2\n5'], ['Other input (2 2 2, k = 5): Version space = 2^3', /Version space\s*=\s*2\^3\b/, '2 2 2\n5']],
    hint: 'syn = product of (v + 2); sem = 1 + product of (v + 1); print("All functions = 2^" + str(X)); print("Version space = 2^" + str(X - k))',
    sol: `values = [int(v) for v in input().split()]
k = int(input())

X = 1
syn = 1
sem = 1
for v in values:
    X = X * v
    syn = syn * (v + 2)
    sem = sem * (v + 1)
sem = sem + 1
print("Instances =", X)
print("All functions = 2^" + str(X))
print("Syntactic conjunctions =", syn)
print("Semantic conjunctions =", sem)
print("Version space = 2^" + str(X - k))`,
    tg: { story: 'Teacher oru exam question set pannuraanga: "attributes-ku indha values ennikkai, k distinct examples paathaachu; ellathaiyum count pannu". Neenga checker ezhudhureenga.',
      task: 'Attributes values ennikkai oru line, k oru line padinga. <code>Instances = …</code>, <code>All functions = 2^…</code>, <code>Syntactic conjunctions = …</code>, <code>Semantic conjunctions = …</code>, <code>Version space = 2^…</code> print pannunga. Test input: EnjoySport (3 2 2 2 2 2, k = 4).',
      plan: 'Oru loop-la moonu products: X = Π v, syn = Π (v + 2), sem = Π (v + 1); appuram sem + 1; 2^X, 2^(X − k)-a string-aa print.', hint: 'syn = Π (v + 2); sem = 1 + Π (v + 1); print("All functions = 2^" + str(X)); print("Version space = 2^" + str(X - k))' } },
  { label: 'Project', title: 'Does greedy find the smallest tree?', story: 'Put the topic together: ID3\'s greedy search against an exhaustive search over all trees, on the staircase light. The functions <code>gain</code> and <code>best_attribute</code> are ready.',
    task: 'Complete <code>greedy_leaves(rows, attrs)</code> (ID3: split on the best attribute, recurse) and <code>smallest_leaves(rows, attrs)</code> (try every attribute, keep the fewest leaves). Both return the number of leaves. The program prints both sizes and whether greedy found the smallest tree.',
    starter: `${PY_GAIN}

${PY_STAIR}

${PY_BEST}

def greedy_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    # 1. pure group (or no attributes left) -> 1 leaf
    # 2. best = best_attribute(rows, attrs); recurse on each value of best with the other attributes
    return 1

def smallest_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    # 1. pure group -> 1 leaf
    # 2. for EVERY attribute a, size = sum of smallest_leaves of its branches; return the minimum
    return 1

g = greedy_leaves(rows, ["A", "B", "C"])
s = smallest_leaves(rows, ["A", "B", "C"])
print("Greedy (ID3) leaves:", g)
print("Smallest tree leaves:", s)
print("Greedy found the smallest tree:", g == s)`,
    sol: `${PY_GAIN}

${PY_STAIR}

${PY_BEST}

def greedy_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1 or not attrs:
        return 1
    best = best_attribute(rows, attrs)
    rest = [a for a in attrs if a != best]
    return sum(greedy_leaves([r for r in rows if r[best] == v], rest) for v in set(r[best] for r in rows))

def smallest_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1:
        return 1
    if not attrs:
        return 10 ** 9
    sizes = []
    for a in attrs:
        rest = [b for b in attrs if b != a]
        sizes.append(sum(smallest_leaves([r for r in rows if r[a] == v], rest) for v in set(r[a] for r in rows)))
    return min(sizes)

g = greedy_leaves(rows, ["A", "B", "C"])
s = smallest_leaves(rows, ["A", "B", "C"])
print("Greedy (ID3) leaves:", g)
print("Smallest tree leaves:", s)
print("Greedy found the smallest tree:", g == s)`,
    input: '',
    tests: [['staircase: greedy makes 8 leaves', 'greedy_leaves(rows, ["A", "B", "C"]) == 8'], ['staircase: smallest tree has 4 leaves', 'smallest_leaves(rows, ["A", "B", "C"]) == 4'], ['plain XOR (no fan bias): greedy 4 = smallest 4', "greedy_leaves([{'A': a, 'B': b, 'C': c, 'y': a ^ b} for a in (0, 1) for b in (0, 1) for c in (0, 1)], ['A', 'B', 'C']) == 4 and smallest_leaves([{'A': a, 'B': b, 'C': c, 'y': a ^ b} for a in (0, 1) for b in (0, 1) for c in (0, 1)], ['A', 'B', 'C']) == 4"], ['A AND B: both 3 leaves', "greedy_leaves([{'A': a, 'B': b, 'C': c, 'y': a & b} for a in (0, 1) for b in (0, 1) for c in (0, 1)], ['A', 'B', 'C']) == 3 and smallest_leaves([{'A': a, 'B': b, 'C': c, 'y': a & b} for a in (0, 1) for b in (0, 1) for c in (0, 1)], ['A', 'B', 'C']) == 3"], ['prints "Greedy found the smallest tree: False"', /Greedy found the smallest tree:\s*False/]],
    hint: 'greedy: if len(set(labels)) == 1 or not attrs: return 1 · best = best_attribute(rows, attrs) · return sum(greedy_leaves(subset, rest) for each value). smallest: if pure: return 1 · sizes = [sum over values of smallest_leaves(subset, rest) for every a] · return min(sizes).',
    tg: { story: 'Topic-a serthu podunga: staircase light-la ID3 greedy search vs ella trees mela exhaustive search. <code>gain</code>, <code>best_attribute</code> ready-aa irukku.',
      task: '<code>greedy_leaves(rows, attrs)</code> (ID3: best attribute-la split, recurse), <code>smallest_leaves(rows, attrs)</code> (ovvoru attribute-ayum try, kammi leaves-a vechukko) complete pannunga. Rendum leaves ennikkai return pannum. Program rendu sizes-um, greedy chinna tree-a kandupidichudhaa nu print pannum.',
      plan: '(1) Pure-na 1 leaf. (2) greedy: best_attribute → ovvoru value-kkum subset → greedy_leaves(subset, rest) sum. (3) smallest: ovvoru a-kkum adhe sum, smallest_leaves vechu → min. (4) Rendaiyum compare.',
      hint: 'greedy: pure illa attrs illa-na return 1 · best = best_attribute(rows, attrs) · ovvoru value-kkum greedy_leaves(subset, rest) sum. smallest: pure-na return 1 · ovvoru a-kkum branches smallest_leaves sum → sizes · return min(sizes).' } },
 ],

 bridge: BRIDGE,
 alerts: [
  { code: /def count_functions[\s\S]*return\s+(count_instances\(n\)|2\s*\*\*\s*n)\s*$/m, en: '<code>count_functions</code> returns the number of <b>instances</b> (2ⁿ). A function labels every instance, so return <code>2 ** count_instances(n)</code>.', tg: '<code>count_functions</code> <b>instances</b> ennikkai (2ⁿ)-a return pannudhu. Function ovvoru instance-kkum label podum, so <code>2 ** count_instances(n)</code> return pannunga.' },
  { code: /\(\s*2\s*\*\*\s*2\s*\)\s*\*\*\s*n|\b4\s*\*\*\s*n/, en: 'You wrote (2 ** 2) ** n = 4ⁿ. A power tower is read from the top: 2 ** (2 ** n). For n = 3 that is 256, not 64.', tg: '(2 ** 2) ** n = 4ⁿ nu ezhudhirukeenga. Power tower mela-la irundhu padikkanum: 2 ** (2 ** n). n = 3-ku 256, 64 illa.' },
  { code: /product\(\s*\[\s*0\s*,\s*1\s*\]\s*,\s*repeat\s*=\s*n\s*\)\s*:/, en: 'Your loop runs over <code>product([0, 1], repeat=n)</code>: those are the <b>instances</b>. To try every <b>function</b> use <code>repeat=len(instances)</code>.', tg: 'Unga loop <code>product([0, 1], repeat=n)</code> mela odudhu: adhu <b>instances</b>. Ovvoru <b>function</b>-ayum try panna <code>repeat=len(instances)</code> use pannunga.' },
  { code: /\bany\s*\(\s*rule\[/, en: 'A hypothesis is consistent only if it agrees with <b>every</b> example: use <code>all(...)</code>, not <code>any(...)</code>.', tg: 'Hypothesis <b>ella</b> example-oda-vum agree pannaa dhaan consistent: <code>any(...)</code> illa, <code>all(...)</code> use pannunga.' },
  { code: /g\s*<\s*best_gain|\bmin\s*\(\s*attrs/, en: 'You keep the attribute with the <b>smaller</b> gain. The greedy step keeps the <b>largest</b>: <code>if g &gt; best_gain:</code>.', tg: '<b>Chinna</b> gain attribute-a vechukkureenga. Greedy step <b>periyadha</b> vechukkum: <code>if g &gt; best_gain:</code>.' },
  { code: /g\s*>=\s*best_gain/, en: 'With <code>&gt;=</code> a tie replaces the earlier attribute, so the <b>last</b> tied attribute wins. Use <code>&gt;</code> to keep the first.', tg: '<code>&gt;=</code> use panna tie-la munnaadi attribute maaridum, <b>kadaisi</b> tie attribute jeyikkum. First-a vechukka <code>&gt;</code> use pannunga.' },
  { code: /return\s+attrs\s*\[\s*0\s*\]/, en: 'The function still returns the first attribute without comparing gains. Loop over <code>attrs</code> and keep the best.', tg: 'Function innum gains compare pannaama first attribute-a return pannudhu. <code>attrs</code> mela loop panni best-a vechukkonga.' },
  { code: /def greedy_leaves/, no: /greedy_leaves\s*\(\s*\[/, en: '<code>greedy_leaves</code> must call itself on every branch (recursion), otherwise the tree stops after one test.', tg: '<code>greedy_leaves</code> ovvoru branch-layum thannaiye call pannanum (recursion), illaatti tree oru test-oda nikkum.' },
 ],

 exam: {
  partA: [
   { q: 'Define hypothesis space.', co: 'CO1', k: 'K1',
     a: 'The hypothesis space H is the set of all hypotheses (candidate target functions) that a learning algorithm can output. Learning is a search through H for a hypothesis that fits the training data. For ID3, H is the set of all decision trees over the given attributes.',
     tg: { q: 'Hypothesis space-a define pannunga.', a: 'H = learner output panna mudiyura ella hypotheses-oda set. Learning = H-kulla data-ku fit aagura hypothesis-a search panradhu. ID3-ku H = ella decision trees nu mudinga.' } },
   { q: 'Define inductive bias.', co: 'CO1', k: 'K1',
     a: `The inductive bias of a learner L is the minimal set of assumptions B such that for every instance ${T(R`x_i`)}, ${T(R`(B \wedge D_c \wedge x_i) \vdash L(x_i, D_c)`)}: the prediction of L follows deductively from B, the training data and the instance. Informally: the assumptions used to predict unseen instances.`,
     tg: { q: 'Inductive bias-a define pannunga.', a: 'Paakkaadha instances-a predict panna learner use panra assumptions. Formal-aa (B ∧ D ∧ x) ⊢ L(x, D) nu ezhudhunga: B, data, instance-la irundhu prediction logical-aa varanum.' } },
   { q: 'How many instances and how many boolean functions are there for n = 3 boolean attributes?', co: 'CO1', k: 'K3',
     a: `${T(R`|X| = 2^3 = 8`)} instances. Each instance can be labelled 0 or 1, so ${T(R`|H_{all}| = 2^{|X|} = 2^8 = 256`)} boolean functions.`,
     tg: { q: 'n = 3 boolean attributes-ku evlo instances, evlo boolean functions?', a: 'Instances 2³ = 8. Ovvoru instance-kkum 0/1 label → 2⁸ = 256 functions.' } },
   { q: 'What is meant by "ID3 searches a complete hypothesis space"?', co: 'CO1', k: 'K2',
     a: 'Every finite discrete-valued function of the attributes can be represented by some decision tree (a full tree with one leaf per instance). Hence the target function is surely contained in ID3\'s hypothesis space; ID3 avoids the risk of an H that excludes the target.',
     tg: { q: '"ID3 complete hypothesis space-a search pannum" na enna?', a: 'Endha discrete function-ayum oru tree-aa ezhudhalaam (ovvoru instance-kkum oru leaf irukura full tree). So target kandippaa H-la irukku.' } },
   { q: 'State the inductive bias of ID3.', co: 'CO1', k: 'K1',
     a: 'Shorter trees are preferred over larger trees. More precisely, trees that place attributes with high information gain closest to the root are preferred over those that do not.',
     tg: { q: 'ID3-oda inductive bias-a sollunga.', a: 'Chinna trees prefer; innum sariyaa, high information gain attributes-a root kitta vekkura trees prefer. Rendu line-um ezhudhunga.' } },
   { q: 'Distinguish restriction bias and preference bias.', co: 'CO1', k: 'K2',
     a: '<b>Restriction (language) bias</b>: a limit on the hypothesis space, so some functions cannot be represented (e.g. Candidate-Elimination: conjunctions only). <b>Preference (search) bias</b>: H is complete, but the search prefers some hypotheses over others (e.g. ID3: shorter trees).',
     tg: { q: 'Restriction bias, preference bias — vidhyaasam sollunga.', a: 'Restriction: H-a chinnadhaakkum, sila functions ezhudhave mudiyaadhu (Candidate-Elimination). Preference: H complete, search sila hypotheses-a prefer pannum (ID3).' } },
   { q: 'State Occam\'s razor.', co: 'CO1', k: 'K1',
     a: 'Prefer the simplest hypothesis that fits the data. (In decision trees: among trees consistent with the training data, prefer the smaller one.)',
     tg: { q: 'Occam\'s razor-a sollunga.', a: 'Data-ku fit aagura simple-aana hypothesis-a prefer pannu. Trees-la: consistent trees-la chinnadha prefer pannu.' } },
   { q: 'Give one argument in favour of Occam\'s razor.', co: 'CO1', k: 'K2',
     a: `There are far fewer short hypotheses than long ones. A short hypothesis that fits the data is therefore unlikely to do so by coincidence: by the union bound the chance that any of ${T(R`|H|`)} hypotheses fits m random labels is at most ${T(R`|H| 2^{-m}`)}, which is small only when |H| is small.`,
     tg: { q: 'Occam\'s razor-kku aadharavaa oru argument kudunga.', a: 'Chinna hypotheses kammi. Chinna hypothesis fit aanaa adhu coincidence-aa irukka chance kammi: |H| · 2^(−m) chinnadhu.' } },
   { q: 'Give one argument against Occam\'s razor.', co: 'CO1', k: 'K2',
     a: 'The counting argument works for <b>any</b> small set of hypotheses (e.g. trees with exactly 17 leaves testing A₁ first), so it does not single out short hypotheses. Also, the size of a hypothesis depends on the internal representation (attributes) used by the learner.',
     tg: { q: 'Occam\'s razor-kku ethiraa oru argument kudunga.', a: 'Counting argument endha chinna set-kkum work aagum, "short"-kku mattum illa; size representation-a poruthadhu.' } },
   { q: 'Why can an unbiased learner not generalise beyond the training examples?', co: 'CO1', k: 'K2',
     a: `With H = all functions, the version space after k distinct examples has ${T(R`2^{|X|-k}`)} members. For any unseen x, exactly half of them predict 1 and half predict 0, so the vote is always tied; only the training examples can be classified.`,
     tg: { q: 'Unbiased learner yen training examples-ku veliya generalise panna mudiyaadhu?', a: 'Version space 2^(|X|−k). Paakkaadha endha x-kkum paadhi 1, paadhi 0 → tie. Training examples mattum classify aagum.' } },
   { q: 'What is the version space?', co: 'CO1', k: 'K1',
     a: `The version space ${T(R`VS_{H,D}`)} is the subset of hypotheses in H that are consistent with all training examples D: ${T(R`VS_{H,D} = \{h \in H : h(x) = c(x)\ \forall \langle x, c(x)\rangle \in D\}`)}.`,
     tg: { q: 'Version space enna?', a: 'H-la ella training examples-oda-vum consistent-aa irukura hypotheses-oda set. Set notation formula ezhudhunga.' } },
   { q: 'Why is ID3\'s search called hill climbing (greedy)?', co: 'CO1', k: 'K2',
     a: 'At each node ID3 evaluates all possible next steps (one attribute test each) with information gain, takes the best one and never reconsiders it. It moves from simple to complex trees along a single path, like climbing uphill without backtracking; it can therefore stop at a local optimum.',
     tg: { q: 'ID3 search-a yen hill climbing (greedy) nu solraanga?', a: 'Ovvoru node-layum ella next steps-ayum gain vechu paathu best-a eduthu, thirumba yosikkaadhu. Backtracking illa → local optimum-la nikkalaam.' } },
   { q: 'What is the disadvantage of ID3 keeping only a single current hypothesis?', co: 'CO1', k: 'K2',
     a: 'It cannot determine how many alternative decision trees are consistent with the data, and it cannot pose new instance queries that would best resolve among competing hypotheses (unlike Candidate-Elimination, which keeps the whole version space).',
     tg: { q: 'ID3 oru hypothesis mattum vechukkuradhoda kurai enna?', a: 'Vera evlo trees consistent nu theriyaadhu; competing hypotheses-a pirikka useful queries kekka mudiyaadhu.' } },
   { q: 'Why is ID3 less sensitive to errors in individual training examples than Candidate-Elimination?', co: 'CO1', k: 'K2',
     a: 'ID3 uses all training examples at each step to make statistically based decisions (information gain from counts). One wrong example changes the counts only slightly. Candidate-Elimination makes decisions incrementally from each single example, so one wrong example can eliminate the target hypothesis.',
     tg: { q: 'Thani training example errors-ku ID3 yen Candidate-Elimination-a vida kammi sensitive?', a: 'ID3 ovvoru step-layum ella examples-oda counts vechu statistical decision. Oru thappu example konjam dhaan maathum. CE oru example vechae hypothesis-a remove pannum.' } },
   { q: 'For n = 3 boolean attributes, how many semantically distinct conjunctive hypotheses exist? What fraction of all boolean functions is this?', co: 'CO1', k: 'K3',
     a: `Each attribute is 0, 1 or ?: ${T(R`3^3 = 27`)}, plus the empty hypothesis: ${T(R`28`)}. All functions: ${T(R`2^8 = 256`)}. Fraction ${T(R`28/256 = 0.109`)} (about 11%).`,
     tg: { q: 'n = 3 boolean attributes-ku evlo semantically distinct conjunctions? Ella functions-la evlo pangu?', a: '3³ + 1 = 28; 256-la 28 = 0.109 (sumaar 11%).' } },
   { q: 'EnjoySport has Sky (3 values) and five attributes with 2 values. Find the number of instances and of syntactically and semantically distinct conjunctive hypotheses.', co: 'CO1', k: 'K3',
     a: `${T(R`|X| = 3 \cdot 2^5 = 96`)}. Syntactically distinct (value, ? or ∅ per attribute): ${T(R`5 \cdot 4^5 = 5120`)}. Semantically distinct: ${T(R`1 + 4 \cdot 3^5 = 973`)}. (All boolean functions: ${T(R`2^{96}`)}.)`,
     tg: { q: 'EnjoySport: Sky 3 values, matha anju-kku 2. Instances, syntactic, semantic conjunctions kandupidinga.', a: '96; 5 · 4⁵ = 5120; 1 + 4 · 3⁵ = 973. Ella functions 2⁹⁶ nu kooda ezhudhunga.' } },
   { q: 'What is a local optimum in ID3\'s search? Give an example.', co: 'CO1', k: 'K2',
     a: 'A tree that greedy steps lead to, but which is not the best (e.g. not the smallest consistent tree). Example: staircase light, Light = A XOR B with a distractor C: Gain(A) = Gain(B) = 0 and Gain(C) = 0.0817, so ID3 roots at C and builds 8 leaves, while the tree A → B needs only 4.',
     tg: { q: 'ID3 search-la local optimum enna? Udhaaranam kudunga.', a: 'Greedy steps kootitu pora, aana best illaadha tree. Staircase: C root, 8 leaves; A → B tree 4 leaves dhaan.' } },
   { q: 'What is BFS-ID3? How does its inductive bias differ from that of ID3?', co: 'CO1', k: 'K2',
     a: 'BFS-ID3 searches trees breadth-first by depth (all trees of depth 1, then depth 2, …) and returns the first consistent tree. Its bias is exactly "prefer the shortest (shallowest) consistent tree". ID3 only approximates this bias, adding a preference for high-gain attributes near the root.',
     tg: { q: 'BFS-ID3 enna? Adhoda bias ID3-la irundhu epdi vera?', a: 'Depth vaariyaa ella trees-ayum try panni first consistent-a return pannum → sariyaana shortest tree bias. ID3 adha approximate pannum + high gain root kitta.' } },
   { q: 'An unbiased learner over n = 3 boolean attributes has seen 5 distinct instances. Find the size of its version space and its vote on an unseen instance.', co: 'CO1', k: 'K3',
     a: `${T(R`|X| = 8`)}, ${T(R`|VS| = 2^{8-5} = 8`)}. On an unseen instance ${T(R`2^{8-5-1} = 4`)} say 1 and 4 say 0: a 4 : 4 tie, so no prediction.`,
     tg: { q: 'n = 3 unbiased learner 5 distinct instances paathirukku. Version space size, paakkaadha instance-ku vote?', a: '|VS| = 2³ = 8; vote 4 : 4, prediction illa.' } },
   { q: 'Why is a preference bias usually considered more desirable than a restriction bias?', co: 'CO1', k: 'K2',
     a: 'A preference bias works within a complete hypothesis space, so the unknown target function is guaranteed to be representable. A restriction bias may exclude the target from H altogether, and then no amount of data can find it.',
     tg: { q: 'Restriction bias-a vida preference bias yen nalladhu?', a: 'Preference complete H-kulla work aagum, target kandippaa irukku. Restriction target-ayae H-la irundhu exclude pannidalaam.' } },
  ],
  partB: [
   { q: 'Explain hypothesis space search in decision tree learning. Discuss the capabilities and limitations of ID3 when it is viewed as a search through the space of decision trees.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol><li><b>Learning as search</b> <span class="mk">2 marks</span> H = all decision trees over the attributes. ID3 performs a simple-to-complex, hill-climbing search: it starts with the empty tree and repeatedly replaces a leaf by a test on one attribute. The evaluation function is information gain ${T(R`\text{Gain}(S, A) = H(S) - \sum_v \frac{|S_v|}{|S|}H(S_v)`)}.</li>
       <li><b>Diagram</b> <span class="mk">2 marks</span> empty tree → trees with one test (A1?, A2?, …) → keep the best (largest gain) → expand its branches → … (a single path, no return).</li>
       <li><b>Capability 1: complete space</b> <span class="mk">2 marks</span> every finite discrete-valued function is some tree (full tree, one leaf per instance), so the target is always in H.</li>
       <li><b>Limitation 1: single hypothesis</b> <span class="mk">2 marks</span> ID3 keeps one current tree, so it cannot tell how many trees are consistent or ask queries to choose among them (Candidate-Elimination keeps the version space).</li>
       <li><b>Limitation 2: no backtracking</b> <span class="mk">2 marks</span> greedy, can converge to a local optimum. Example: staircase light, ID3 → 8 leaves vs smallest 4.</li>
       <li><b>Capability 2: statistical decisions</b> <span class="mk">2 marks</span> all examples are used at each step, so the search is robust to noisy examples and can be extended to accept imperfect fits (pruning).</li>
       <li><b>Conclusion</b> <span class="mk">1 mark</span> complete H + incomplete greedy search → a preference bias.</li></ol>`,
     tg: { q: 'Decision tree learning-la hypothesis space search-a explain pannunga. ID3-a search-aa paakkum bodhu adhoda capabilities, limitations discuss pannunga.', a: 'Plan: (1) learning = search, H = ella trees, operator, evaluation = gain → (2) diagram (empty tree → oru path) → (3) complete space → (4) oru hypothesis mattum → (5) backtracking illa, staircase udhaaranam → (6) ella examples statistical, noise-ku robust → (7) complete H + greedy = preference bias.' } },
   { q: 'Define inductive bias formally. State and explain the inductive bias of ID3, and contrast it with the inductive bias of the Candidate-Elimination algorithm (restriction vs preference bias).', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol><li><b>Definition</b> <span class="mk">3 marks</span> minimal set of assertions B such that ${T(R`\forall x_i \in X:\ (B \wedge D_c \wedge x_i) \vdash L(x_i, D_c)`)}. Needed because induction from finite data is not deductively valid.</li>
       <li><b>ID3\'s bias</b> <span class="mk">3 marks</span> shorter trees are preferred; trees with high-gain attributes near the root are preferred. Only approximate: greedy search (staircase example); BFS-ID3 would realise "shortest tree" exactly.</li>
       <li><b>Candidate-Elimination\'s bias</b> <span class="mk">2 marks</span> the target concept is contained in H (conjunctions of attribute constraints). It searches H completely and outputs the whole version space.</li>
       <li><b>Comparison table</b> <span class="mk">4 marks</span><table class="t"><tr><th></th><th>Candidate-Elimination</th><th>ID3</th></tr><tr><td>H</td><td>incomplete (conjunctions)</td><td>complete (all trees)</td></tr><tr><td>Search</td><td>complete</td><td>incomplete, greedy</td></tr><tr><td>Bias</td><td>restriction (language)</td><td>preference (search)</td></tr><tr><td>Risk</td><td>target may not be in H</td><td>may miss the best tree</td></tr></table></li>
       <li><b>Which is better</b> <span class="mk">1 mark</span> preference bias, because the target is not excluded; some learners combine both.</li></ol>`,
     tg: { q: 'Inductive bias-a formal-aa define pannunga. ID3 bias-a solli explain pannunga, Candidate-Elimination bias-oda compare pannunga (restriction vs preference).', a: 'Plan: (1) (B ∧ D ∧ x) ⊢ L formula + yen venum → (2) ID3: chinna trees, high gain root kitta, approximate → (3) CE: target conjunction, complete search → (4) table: H, search, bias, risk → (5) preference better.' } },
   { q: 'Derive the number of instances and the number of boolean functions for n boolean attributes. Prove that the space of decision trees is complete. Compare it with the conjunctive hypothesis space for n = 2 and n = 3, and compute the counts for EnjoySport.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol><li><b>Instances</b> <span class="mk">2 marks</span> counting principle: ${T(R`|X| = 2^n`)}; with ${T(R`v_i`)} values, ${T(R`|X| = \prod v_i`)}.</li>
       <li><b>Functions</b> <span class="mk">2 marks</span> one label per instance: ${T(R`|H_{all}| = 2^{|X|} = 2^{2^n}`)}; one more attribute squares it.</li>
       <li><b>Completeness proof</b> <span class="mk">3 marks</span> full tree testing x₁, …, xₙ on every path has 2ⁿ leaves, one per instance; label each leaf with f(x) ⇒ tree = f for any f ⇒ ${T(R`H_{trees} \supseteq H_{all}`)}.</li>
       <li><b>Conjunctions</b> <span class="mk">3 marks</span> each attribute 0, 1 or ?, plus the empty hypothesis: ${T(R`3^n + 1`)}. n = 2: 10 of 16 (missing XOR, XNOR, OR, NAND, A ∨ ¬B, ¬A ∨ B); n = 3: 28 of 256.</li>
       <li><b>EnjoySport</b> <span class="mk">3 marks</span> ${T(R`|X| = 3 \cdot 2^5 = 96`)}; ${T(R`|H_{all}| = 2^{96}`)}; syntactic ${T(R`5 \cdot 4^5 = 5120`)}; semantic ${T(R`1 + 4 \cdot 3^5 = 973`)}.</li></ol>`,
     tg: { q: 'n boolean attributes-ku instances, boolean functions ennikkai derive pannunga. Decision trees space complete nu prove pannunga. n = 2, 3-ku conjunction space-oda compare panni, EnjoySport counts kandupidinga.', a: 'Plan: 2ⁿ → 2^(2ⁿ) (square aagum) → full tree proof → 3ⁿ + 1: 10/16, 28/256 → EnjoySport 96, 2⁹⁶, 5120, 973.' } },
   { q: 'Show that an unbiased learner cannot classify any unseen instance. Illustrate with (i) the tea-shop data (two attributes, three examples) and (ii) n = 3 with five distinct examples. What does this imply about the need for inductive bias?', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol><li><b>Unbiased learner</b> <span class="mk">2 marks</span> H = power set of X (all functions); outputs the version space.</li>
       <li><b>Proof</b> <span class="mk">4 marks</span> k seen labels fixed ⇒ ${T(R`|VS| = 2^{|X|-k}`)}. For unseen x: fixing h(x) = 1 leaves ${T(R`2^{|X|-k-1}`)} functions, the same for h(x) = 0 ⇒ the vote is exactly 50 : 50.</li>
       <li><b>(i) Tea shop</b> <span class="mk">3 marks</span> |X| = 4, k = 3: |VS| = 2 ("evening", "rain OR evening"); unseen (rain, morning): 1 : 1.</li>
       <li><b>(ii) n = 3, k = 5</b> <span class="mk">2 marks</span> |VS| = 2³ = 8; each of the 3 unseen instances: 4 : 4.</li>
       <li><b>Implication</b> <span class="mk">2 marks</span> "a learner that makes no a priori assumptions regarding the target concept has no rational basis for classifying any unseen instances". Bias is necessary; e.g. with "prefer the shortest tree" the tea shop predicts No.</li></ol>`,
     tg: { q: 'Unbiased learner paakkaadha endha instance-ayum classify panna mudiyaadhu nu kaattunga. (i) tea shop (ii) n = 3, 5 examples udhaaranam. Inductive bias avasiyam pathi idhu enna sollum?', a: 'Plan: unbiased = ella functions → |VS| = 2^(|X|−k) → paadhi 1, paadhi 0 proof → tea shop 2 rules, 1 : 1 → n = 3: 8, 4 : 4 → bias illaama generalisation illa; "chinna tree" bias-la No.' } },
   { q: 'State Occam\'s razor. Present the counting argument in its favour with a numerical example, and explain the two main objections to it.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol><li><b>Statement</b> <span class="mk">1 mark</span> prefer the simplest hypothesis that fits the data.</li>
       <li><b>Counting argument</b> <span class="mk">4 marks</span> if labels were random, a fixed h fits m examples with probability ${T(R`2^{-m}`)}; union bound: ${T(R`P(\exists h \in H \text{ fits}) \le |H| 2^{-m}`)}. Short hypotheses are few, so a short fit is unlikely to be coincidence.</li>
       <li><b>Numbers</b> <span class="mk">3 marks</span> 10 boolean attributes, trees with ≤ 2 leaves: ${T(R`|H| = 2 + 10 \cdot 2 = 22`)}; m = 10: ${T(R`22/1024 = 0.0215`)}. All functions: ${T(R`|H| = 2^{1024}`)}; ${T(R`2^{1014}`)} of them fit any 10 labels, so a fit proves nothing.</li>
       <li><b>Objection 1</b> <span class="mk">2 marks</span> the argument holds for any small, arbitrarily defined set of hypotheses (e.g. 17-leaf trees testing A₁ at the root), so why prefer "short"?</li>
       <li><b>Objection 2</b> <span class="mk">2 marks</span> size depends on the learner\'s representation; with different attributes, different hypotheses are short.</li>
       <li><b>Practice</b> <span class="mk">1 mark</span> short trees overfit less (train/test example); pruning applies this idea.</li></ol>`,
     tg: { q: 'Occam\'s razor-a solli, adhukku aadharavaana counting argument-a numbers-oda kudunga; rendu main objections-a explain pannunga.', a: 'Plan: statement → 2^(−m), union bound |H| 2^(−m) → 22/1024 = 0.0215 vs 2^1024 → objection 1: endha chinna set-um → objection 2: representation → practice: overfitting kammi.' } },
   { q: 'Twelve evenings at a staircase are recorded with switches A and B, fan C and the light (data: (A, B, C, Light, count) = (0,1,0,ON,2), (1,0,0,ON,2), (0,0,0,OFF,1), (1,1,0,OFF,1), (0,1,1,ON,1), (1,0,1,ON,1), (0,0,1,OFF,2), (1,1,1,OFF,2)). Construct the ID3 tree, find the smallest consistent tree, and explain why ID3 did not find it.', marks: 15, co: 'CO1', k: 'K3',
     a: `<ol><li><b>Root entropy</b> <span class="mk">1 mark</span> 6 ON, 6 OFF: ${T(R`H(S) = 1`)}.</li>
       <li><b>Gains at the root</b> <span class="mk">4 marks</span> A: [3,3], [3,3] ⇒ 0. B: same ⇒ 0. C: [4,2], [2,4], ${T(R`H([4,2]) = 0.9183`)} ⇒ ${T(R`\text{Gain}(C) = 1 - 0.9183 = 0.0817`)}. Root = C.</li>
       <li><b>Level 2</b> <span class="mk">3 marks</span> C = 0: A gives [2,1], [2,1]; B gives [2,1], [2,1] ⇒ both 0, tie → A. C = 1: A [1,2], [1,2]; B the same ⇒ A. Under each A value, B splits into pure leaves.</li>
       <li><b>ID3 tree</b> <span class="mk">2 marks</span> C → A → B in both branches: 8 leaves, 7 tests, depth 3.</li>
       <li><b>Smallest tree</b> <span class="mk">2 marks</span> A → B (Light = A XOR B): 4 leaves, 3 tests, depth 2; consistent with all 12 rows.</li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> A and B are informative only together (XOR); each alone has gain 0. C is irrelevant but accidentally correlated. ID3 looks one step ahead, keeps one hypothesis and never backtracks ⇒ local optimum. Its bias "prefer short trees" is only approximate.</li></ol>`,
     tg: { q: 'Staircase 12 evenings data kuduthirukku. ID3 tree kattunga, chinna consistent tree kandupidinga, ID3 yen adha kandupidikkala nu explain pannunga.', a: 'Plan: H(S) = 1 → gains A 0, B 0, C 0.0817 → root C → level 2 tie, A, appuram B → ID3 8 leaves → chinnadhu A → B, 4 leaves → XOR + one-step look-ahead + backtracking illa = local optimum.' } },
   { q: 'True rule: Buy = A over boolean attributes A, B, C. The training set contains all 8 instances, but (1, 1, 1) is wrongly labelled 0. Build the full ID3 tree and the one-test tree, compare their training and test accuracy, and relate the result to ID3\'s inductive bias and Occam\'s razor.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol><li><b>Root</b> <span class="mk">3 marks</span> labels [3 positive, 5 negative]: ${T(R`H = 0.9544`)}. ${T(R`\text{Gain}(A) = 0.9544 - \tfrac48(0) - \tfrac48(0.8113) = 0.5488`)}; Gain(B) = Gain(C) = 0.0488 ⇒ root A.</li>
       <li><b>Full tree</b> <span class="mk">3 marks</span> A = 0 pure (0). A = 1: [3, 1], B and C gain 0.3113 each ⇒ B; B = 0 pure (1); B = 1: {(1,1,0) → 1, (1,1,1) → 0} ⇒ split on C. 4 leaves.</li>
       <li><b>Accuracy</b> <span class="mk">4 marks</span><table class="t"><tr><th>tree</th><th>train</th><th>test (true rule)</th></tr><tr><td>A? (2 leaves)</td><td>7/8 = 87.5%</td><td>8/8 = 100%</td></tr><tr><td>full (4 leaves)</td><td>8/8 = 100%</td><td>7/8 = 87.5%</td></tr></table></li>
       <li><b>Relation</b> <span class="mk">3 marks</span> the extra tests fit noise: overfitting. A preference for shorter trees (Occam) protects against it; in practice pruning removes subtrees that do not help on validation data. Real data shows the same (scikit-learn: depth 4 test 0.83 vs full tree 0.74).</li></ol>`,
     tg: { q: 'Unmaiyaana rule Buy = A; 8 instances-la (1, 1, 1) thappaa 0. Full ID3 tree, one-test tree kattu, train/test accuracy compare panni ID3 bias, Occam\'s razor-oda link pannunga.', a: 'Plan: H = 0.9544, gain A 0.5488 → full tree A, B, C (4 leaves) → table 87.5/100 vs 100/87.5 → overfitting, Occam, pruning, sklearn numbers.' } },
   { q: 'Write a Python program that enumerates all boolean functions of n attributes, finds the version space for given training data and reports the vote of the version space on an unseen instance. Explain the program and trace it for the tea-shop data.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol><li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">from itertools import product

def version_space(n, data):
    instances = list(product([0, 1], repeat=n))
    vs = []
    for f in product([0, 1], repeat=len(instances)):
        rule = dict(zip(instances, f))
        if all(rule[x] == y for x, y in data.items()):
            vs.append(rule)
    return vs

data = {(0, 0): 0, (0, 1): 1, (1, 1): 1}
vs = version_space(2, data)
yes = sum(h[(1, 0)] for h in vs)
print(len(vs), yes, len(vs) - yes)</pre></li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> product with repeat=n lists X; product with repeat=|X| lists all ${T(R`2^{|X|}`)} functions; all(...) keeps the consistent ones (h(x) = c(x) ∀ x ∈ D); the sum counts the votes for 1.</li>
       <li><b>Trace</b> <span class="mk">4 marks</span> X = (0,0), (0,1), (1,0), (1,1); 16 functions; after (0,0) → 0: 8 left; after (0,1) → 1: 4; after (1,1) → 1: 2 = ${T(R`2^{4-3}`)}; votes on (1, 0): 1 and 1.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> <code>2 1 1</code>: no prediction without a bias.</li></ol>`,
     tg: { q: 'n attributes-oda ella boolean functions-ayum enumerate panni, version space kandupidichu, paakkaadha instance-ku vote report panra Python program ezhudhunga. Explain panni tea shop-ku trace pannunga.', a: 'Plan: program (product, all, sum) → explanation (repeat=n vs repeat=|X|) → trace 16 → 8 → 4 → 2 → vote 1 : 1 → output 2 1 1.' } },
   { q: 'Write Python functions for one greedy step of ID3 (best_attribute) and for the number of leaves of the ID3 tree and of the smallest consistent tree. Trace best_attribute on the staircase data and state the output of the comparison.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol><li><b>Code</b> <span class="mk">5 marks</span><pre class="cb">def best_attribute(rows, attrs):
    best, best_gain = None, -1
    for a in attrs:
        g = gain(rows, a)
        if g > best_gain:
            best, best_gain = a, g
    return best

def greedy_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1 or not attrs:
        return 1
    b = best_attribute(rows, attrs)
    rest = [a for a in attrs if a != b]
    return sum(greedy_leaves([r for r in rows if r[b] == v], rest)
               for v in set(r[b] for r in rows))

def smallest_leaves(rows, attrs):
    labels = [r["y"] for r in rows]
    if len(set(labels)) == 1:
        return 1
    if not attrs:
        return 10 ** 9
    return min(sum(smallest_leaves([r for r in rows if r[a] == v],
                                   [x for x in attrs if x != a])
                   for v in set(r[a] for r in rows)) for a in attrs)</pre></li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> best_attribute = argmax of gain with strict &gt; (ties keep the first, nothing is remembered ⇒ no backtracking). greedy_leaves recurses only on the chosen attribute; smallest_leaves tries every attribute (exhaustive search).</li>
       <li><b>Trace</b> <span class="mk">4 marks</span> best = None, −1; A: g = 0.0 &gt; −1 ⇒ (A, 0.0); B: 0.0 &gt; 0.0 false; C: 0.0817 &gt; 0.0 ⇒ (C, 0.0817); return C.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> greedy 8 leaves, smallest 4 leaves: "Greedy found the smallest tree: False".</li></ol>`,
     tg: { q: 'ID3 oru greedy step (best_attribute), ID3 tree leaves, chinna tree leaves-ku Python functions ezhudhunga. Staircase data-la best_attribute trace panni comparison output sollunga.', a: 'Plan: moonu functions code → explanation (strict >, recursion, exhaustive) → trace A 0.0, B tie, C 0.0817 → C → output 8 vs 4, False.' } },
   { q: 'Compare ID3 and the Candidate-Elimination algorithm as search algorithms: hypothesis space, search strategy, output, inductive bias, and behaviour with noisy data. Which bias is preferable and why?', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol><li><b>Table</b> <span class="mk">8 marks</span><table class="t"><tr><th>Aspect</th><th>Candidate-Elimination</th><th>ID3</th></tr>
       <tr><td>Hypothesis space</td><td>conjunctions of attribute constraints (incomplete; e.g. ${T(R`3^n + 1`)} of ${T(R`2^{2^n}`)})</td><td>all decision trees (complete)</td></tr>
       <tr><td>Search</td><td>complete; specific and general boundaries S and G</td><td>greedy hill climbing, simple to complex, no backtracking</td></tr>
       <tr><td>Output</td><td>the whole version space</td><td>a single tree</td></tr>
       <tr><td>Use of data</td><td>incremental, one example at a time</td><td>all examples at each step (statistical)</td></tr>
       <tr><td>Noise</td><td>one wrong example can remove the target</td><td>robust; can accept imperfect fit (pruning)</td></tr>
       <tr><td>Inductive bias</td><td>restriction: target ∈ H</td><td>preference: short trees, high gain near root</td></tr></table></li>
       <li><b>Examples</b> <span class="mk">3 marks</span> CE cannot represent XOR (staircase light); ID3 can, but may return a larger tree than needed (8 vs 4 leaves).</li>
       <li><b>Which is preferable</b> <span class="mk">2 marks</span> preference bias: H stays complete, so the target is never excluded; the search bias only decides among consistent hypotheses.</li></ol>`,
     tg: { q: 'ID3, Candidate-Elimination-a search algorithms-aa compare pannunga: H, search, output, bias, noise. Endha bias better, yen?', a: 'Plan: 6-row table (H, search, output, data use, noise, bias) → XOR/staircase udhaaranam → preference bias better: target exclude aagaadhu.' } },
  ],
 },

 anims: {
  /* NEW WORD: hypothesis space. Add one attribute at a time: instances double, functions explode */
  explode(el){
    const lines = ['<b>Instance</b> = one row of attribute values', T(R`|X| = 2^n \quad (\text{each attribute doubles it})`), T(R`|H_{all}| = 2^{|X|} = 2^{2^n} \quad (\text{one label per instance})`),
      T(R`n = 1:\ |X| = 2,\ \ |H| = 2^2 = 4`), T(R`n = 2:\ |X| = 4,\ \ |H| = 2^4 = 16`), T(R`n = 3:\ |X| = 8,\ \ |H| = 2^8 = 256`), T(R`n = 4:\ |X| = 16,\ \ |H| = 2^{16} = 65\,536`),
      T(R`n = 5:\ |X| = 32,\ \ |H| = 2^{32} \approx 4.3 \times 10^{9}`), T(R`n = 6:\ |X| = 64,\ \ |H| = 2^{64} \approx 1.8 \times 10^{19}`), '<b>Too many to list → search cleverly + use a bias</b>'];
    const grid = n => { const X = Math.pow(2, n); return `<div><div class="lhead">${L2(`The ${X} instances (n = ${n})`, `${X} instances (n = ${n})`)}</div><div style="display:grid;grid-template-columns:repeat(${Math.min(16, X)},16px);gap:3px">${Array.from({ length: X }, () => '<span style="width:16px;height:16px;border-radius:4px;background:var(--blue);opacity:.75"></span>').join('')}</div></div>`; };
    const allTables = n => { const X = Math.pow(2, n), N = Math.pow(2, X); return `<div style="margin-top:8px"><div class="lhead">${L2(`All ${N} rules (green = 1, red = 0 for each instance)`, `Ella ${N} rules (ovvoru instance-kkum green = 1, red = 0)`)}</div><div style="max-width:560px">${Array.from({ length: N }, (_, k) => ttab(Array.from({ length: X }, (_, i) => (k >> (X - 1 - i)) & 1), n === 2 && k === 6)).join('')}</div></div>`; };
    const bigNum = (n, txt) => `<div style="margin-top:10px"><div class="lhead">${L2('Number of rules', 'Rules ennikkai')}</div><div class="mlbig" style="font-size:1.6em">${txt}</div>${n >= 5 ? `<p class="stepinfo">${L2(`Listing them at a billion per second: ${n === 5 ? 'about 4.3 seconds' : 'about 585 years'}.`, `Billion per second-la list panna: ${n === 5 ? 'sumaar 4.3 seconds' : 'sumaar 585 varusham'}.`)}</p>` : ''}</div>`;
    const V = (n, X, H, hot) => [lv('n', L2('number of yes/no attributes', 'yes/no attributes ennikkai'), String(n), L2('added one by one', 'onnu onnaa add'), false), lv('|X|', L2('number of instances (inputs)', 'instances (inputs) ennikkai'), String(X), `2^${n}`, hot === 'X'), lv('|H|', L2('number of boolean rules', 'boolean rules ennikkai'), H, `2^${X}`, hot === 'H')];
    const frames = [
      { pic: grid(1) + allTables(1), upto: 4, on: [1, 2, 3], vars: V(1, 2, '4', 'H'),
        cap: ['<b>n = 1</b> attribute (say Rain): 2 instances. A rule labels each one, so there are 2 × 2 = <b>4 rules</b>: always 0, always 1, "Rain", "not Rain".', '<b>n = 1</b> attribute (Rain nu vechukkonga): 2 instances. Rule ovvonnukkum label podum, so 2 × 2 = <b>4 rules</b>: eppovum 0, eppovum 1, "Rain", "not Rain".'] },
      { pic: grid(2) + allTables(2), upto: 5, on: 4, vars: V(2, 4, '16', 'H'),
        cap: ['<b>n = 2</b> (Rain, Evening): 4 instances, <b>16 rules</b>. Here are all of them; the one with the orange border is XOR (the staircase light). A learner with no bias would have to choose among all 16.', '<b>n = 2</b> (Rain, Evening): 4 instances, <b>16 rules</b>. Ellaame inga irukku; orange border = XOR (staircase light). Bias illaadha learner indha 16-la choose pannanum.'] },
      { pic: grid(3) + bigNum(3, '256'), upto: 6, on: 5, vars: V(3, 8, '256', 'H'),
        cap: ['<b>n = 3</b>: instances double to 8, but rules jump from 16 to <b>256</b> (16² = 256). Each new attribute <b>squares</b> the number of rules.', '<b>n = 3</b>: instances 8-ku double, aana rules 16-la irundhu <b>256</b>-ku jump (16² = 256). Ovvoru pudhu attribute-um rules-a <b>square</b> pannum.'] },
      { pic: grid(4) + bigNum(4, '65 536'), upto: 7, on: 6, vars: V(4, 16, '65 536', 'H'),
        cap: ['<b>n = 4</b>: 16 instances, <b>65 536</b> rules (256²). Still small for a computer.', '<b>n = 4</b>: 16 instances, <b>65 536</b> rules (256²). Computer-ku innum chinnadhu dhaan.'] },
      { pic: grid(5) + bigNum(5, '4 294 967 296'), upto: 8, on: 7, vars: V(5, 32, '4 294 967 296', 'H'),
        cap: ['<b>n = 5</b>: 32 instances, about <b>4.3 billion</b> rules. Just listing them takes seconds; testing each against data takes much longer.', '<b>n = 5</b>: 32 instances, sumaar <b>4.3 billion</b> rules. List panna mattum seconds; ovvonnaiyum data-oda test panna innum romba neram.'] },
      { pic: grid(6) + bigNum(6, '18 446 744 073 709 551 616'), upto: 9, on: 8, vars: V(6, 64, '≈ 1.8 × 10¹⁹', 'H'),
        cap: ['<b>n = 6</b>: only 64 instances, but about <b>1.8 × 10¹⁹</b> rules: 585 years to list at a billion per second. Real data has dozens of attributes.', '<b>n = 6</b>: 64 instances dhaan, aana sumaar <b>1.8 × 10¹⁹</b> rules: billion per second-la list panna 585 varusham. Real data-la dozens of attributes irukkum.'] },
      { pic: `<div class="remember" style="max-width:560px">${L2('<b>So:</b> no learner can try every rule. ID3 keeps the whole space of trees (every rule is a tree) but walks <b>one greedy path</b> through it, and its <b>bias</b> (prefer short trees) decides which tree it returns.', '<b>Adhanaala:</b> endha learner-um ella rules-ayum try panna mudiyaadhu. ID3 full trees space-a vechukkum (ella rule-um oru tree), aana adhula <b>oru greedy path</b>-la mattum nadakkum; adhoda <b>bias</b> (chinna trees) endha tree return aagum nu decide pannum.')}</div>`, upto: 10, on: 9, vars: V(6, 64, '≈ 1.8 × 10¹⁹'),
        cap: ['The hypothesis space explodes as 2^(2ⁿ). That is why learning must be a clever <b>search</b> guided by a <b>bias</b>, not a list.', 'Hypothesis space 2^(2ⁿ) aa vedikkudhu. Adhaan learning oru list illa, <b>bias</b> guide panra smart <b>search</b>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3600 });
  },

  /* NEW WORD: greedy search. ID3 on the staircase light: try every attribute, keep the best, never go back */
  greedy(el){
    const lines = ['<b>Root</b>: 12 evenings ' + T(R`[6\ \text{ON}, 6\ \text{OFF}],\ H(S) = 1`),
      'try A: ' + T(R`[3,3],[3,3] \Rightarrow \text{Gain} = 0`), 'try B: ' + T(R`[3,3],[3,3] \Rightarrow \text{Gain} = 0`), 'try C: ' + T(R`[4,2],[2,4] \Rightarrow \text{Gain} = 1 - 0.9183 = 0.0817`),
      '<b>keep C</b> (largest gain); A and B are dropped. <b>No going back.</b>',
      '<b>C = 0</b> ' + T(R`[4,2]`) + ': A ' + T(R`[2,1],[2,1] \Rightarrow 0`) + ', B ' + T(R`[2,1],[2,1] \Rightarrow 0`) + ' → tie, keep A',
      '<b>C = 0, A = 0 / 1</b>: B splits each into pure leaves',
      '<b>C = 1</b> ' + T(R`[2,4]`) + ': A ' + T(R`[1,2],[1,2] \Rightarrow 0`) + ', B ' + T(R`0`) + ' → keep A, then B',
      '<b>Greedy tree:</b> 8 leaves, 7 tests, depth 3', '<b>Never visited:</b> A → B, 4 leaves, 3 tests'];
    const cand = (gs, on, kept) => `<div style="margin-bottom:8px">${['A', 'B', 'C'].map((a, i) => `<div class="gcard${on === i ? ' on' : ''}" style="${kept === i ? 'border-color:var(--acc)' : kept !== undefined && kept !== i ? 'opacity:.45' : ''}"><div class="gt">${a}?</div><div class="gs">${gs[i] === null ? 'Gain = ?' : 'Gain = ' + gs[i]}</div>${kept === i ? '<div class="gs" style="color:var(--acc)">✓ kept</div>' : kept !== undefined ? '<div class="gs">✗ dropped</div>' : ''}</div>`).join('')}</div>`;
    const P = x => ({ pending: x }), Lf = y => ({ leaf: y });
    const ab = (on1, off1) => ({ test: 0, kids: [{ test: 1, kids: [Lf(0), Lf(1)] }, { test: 1, kids: [Lf(1), Lf(0)] }] });
    const t0 = P('? [6 ON, 6 OFF]'), t1 = { test: 2, kids: [P('? [4, 2]'), P('? [2, 4]')] };
    const t2 = { test: 2, kids: [{ test: 0, kids: [P('? [2, 1]'), P('? [2, 1]')] }, P('? [2, 4]')] };
    const t3 = { test: 2, kids: [ab(), P('? [2, 4]')] }, t4 = { test: 2, kids: [ab(), ab()] };
    const G = (v, calc, hot) => lv('Gain', L2('information gain of the attribute tried now', 'ippo try panra attribute-oda information gain'), v, calc, hot);
    const frames = [
      { pic: treeHtml(t0) + cand([null, null, null]), upto: 1, on: 0, vars: [lv('S', L2('examples at this node', 'indha node-la examples'), '6 ON, 6 OFF', '12 evenings'), lv('H(S)', L2('how mixed the node is', 'node evlo mix'), '1', 'half and half', true)],
        cap: ['ID3 starts with the <b>empty tree</b>: one node holding all 12 evenings, half ON and half OFF (entropy 1). It will try every attribute here.', 'ID3 <b>empty tree</b>-la start aagum: ella 12 evenings-um oru node-la, paadhi ON paadhi OFF (entropy 1). Inga ovvoru attribute-ayum try pannum.'] },
      { pic: treeHtml(t0) + cand(['0', null, null], 0), upto: 2, on: 1, vars: [G('0', '1 − (6/12·1 + 6/12·1)', true)],
        cap: ['Try <b>A</b>: A = 0 has 3 ON and 3 OFF, A = 1 also 3 and 3. Still half and half, so <b>Gain(A) = 0</b>. Switch A alone tells nothing.', '<b>A</b> try pannunga: A = 0-la 3 ON 3 OFF, A = 1-layum 3, 3. Innum half-half, so <b>Gain(A) = 0</b>. Switch A thaniyaa edhuvum sollala.'] },
      { pic: treeHtml(t0) + cand(['0', '0', null], 1), upto: 3, on: 2, vars: [G('0', 'same counts as A', true)],
        cap: ['Try <b>B</b>: the same, <b>Gain(B) = 0</b>. (The light depends on A and B <b>together</b>, but greedy looks at one attribute at a time.)', '<b>B</b> try pannunga: adhe, <b>Gain(B) = 0</b>. (Light A, B <b>rendum serndhu</b> dhaan decide pannum, aana greedy oru nerathula oru attribute dhaan paakkum.)'] },
      { pic: treeHtml(t0) + cand(['0', '0', '0.0817'], 2), upto: 4, on: 3, vars: [lv('H([4,2])', L2('entropy of each C group', 'ovvoru C group entropy'), '0.9183', '0.3900 + 0.5283'), G('0.0817', '1 − 0.9183', true)],
        cap: ['Try <b>C</b> (the fan): fan off [4 ON, 2 OFF], fan on [2 ON, 4 OFF]. A small accidental pattern: <b>Gain(C) = 0.0817</b>.', '<b>C</b> (fan) try pannunga: fan off [4 ON, 2 OFF], fan on [2 ON, 4 OFF]. Chance-aa vandha chinna pattern: <b>Gain(C) = 0.0817</b>.'] },
      { pic: treeHtml(t1) + cand(['0', '0', '0.0817'], undefined, 2), upto: 5, on: 4, vars: [lv('A*', L2('attribute kept at the root', 'root-la vechukitta attribute'), 'C', 'argmax(0, 0, 0.0817)', true)],
        cap: ['Greedy keeps the <b>largest gain: C</b>. A and B are forgotten at the root, and ID3 will <b>never come back</b> to change this choice.', 'Greedy <b>periya gain: C</b>-a vechukkum. Root-la A, B marandhudum; indha choice-a maatha ID3 <b>thirumbi varave varaadhu</b>.'] },
      { pic: treeHtml(t2), upto: 6, on: 5, vars: [lv('S(C=0)', L2('evenings with the fan off', 'fan off evenings'), '4 ON, 2 OFF', ''), G('0 and 0', 'A: [2,1],[2,1]; B: [2,1],[2,1]', true), lv('A*', L2('kept (tie → first)', 'vechukittadhu (tie → first)'), 'A', 'first of the tied', true)],
        cap: ['In the branch <b>C = 0</b> the same story: A and B both have gain 0. On a tie ID3 keeps the first, <b>A</b>.', '<b>C = 0</b> branch-la adhe kadhai: A, B rendukkum gain 0. Tie-na ID3 first-a, <b>A</b>-a vechukkum.'] },
      { pic: treeHtml(t3), upto: 7, on: 6, vars: [lv('leaves', L2('leaves so far', 'ippo varaikkum leaves'), '4', 'B makes each A branch pure', true)],
        cap: ['Under each value of A, <b>B</b> now splits the evenings into pure leaves. The C = 0 side needs <b>4 leaves</b>.', 'A-oda ovvoru value-kkum keezha, <b>B</b> ippo evenings-a pure leaves-aa pirikkudhu. C = 0 pakkam <b>4 leaves</b> venum.'] },
      { pic: treeHtml(t4), upto: 9, on: [7, 8], vars: [lv('leaves', L2('leaves of the greedy tree', 'greedy tree leaves'), '8', '4 + 4', true), lv('tests', L2('internal nodes', 'internal nodes'), '7', 'C + 2 A + 4 B')],
        cap: ['The <b>C = 1</b> branch repeats everything: A, then B. Final greedy tree: <b>8 leaves</b>, 7 tests. It is correct on all 12 evenings.', '<b>C = 1</b> branch ellathaiyum repeat pannum: A, appuram B. Final greedy tree: <b>8 leaves</b>, 7 tests. 12 evenings-kkum correct.'] },
      { pic: `<div style="display:flex;gap:26px;flex-wrap:wrap"><div><b style="color:var(--red)">Greedy: 8 leaves</b>${treeHtml(t4)}</div><div><b style="color:var(--acc)">${L2('Never visited: 4 leaves', 'Paakkave illa: 4 leaves')}</b>${treeHtml(ab())}</div></div>`, upto: 10, on: 9, vars: [lv('greedy', L2('leaves found by ID3', 'ID3 kandupidicha leaves'), '8', ''), lv('best', L2('leaves of the smallest consistent tree', 'chinna consistent tree leaves'), '4', 'A → B', true)],
        cap: ['The tree <b>A → B</b> fits the same data with <b>4 leaves</b>, but ID3 never looked at it: it threw A away at the root and does not backtrack. This is a <b>local optimum</b> of hill climbing.', '<b>A → B</b> tree adhe data-va <b>4 leaves</b>-la fit pannum, aana ID3 adha paakkave illa: root-la A-va thooki pottuduchu, backtrack pannaadhu. Idhu hill climbing-oda <b>local optimum</b>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The search, step by step', 'Search, step by step'), speed: 3600 });
  },

  /* NEW WORD: inductive bias. Tea shop: data removes rules; the version space votes 1 : 1; a bias decides */
  vote(el){
    const rn = h => h.replace(/A\?/g, 'Rain?').replace(/A = /g, 'Rain = ').replace(/B\?/g, 'Evening?').replace(/B = /g, 'Evening = ').replace(/>ON</g, '>Yes<').replace(/>OFF</g, '>No<');
    const fOf = k => [(k >> 3) & 1, (k >> 2) & 1, (k >> 1) & 1, k & 1];
    const DATA = [[0, 0], [1, 1], [3, 1]];
    const alive = (k, upto) => DATA.slice(0, upto).every(([i, y]) => fOf(k)[i] === y);
    const card = (k, upto, mark) => { const f = fOf(k), ok = alive(k, upto); return `<span style="display:inline-block;margin:3px;padding:3px;border-radius:7px;border:2px solid ${mark && ok ? 'var(--amber)' : ok ? 'var(--line)' : 'transparent'};opacity:${ok ? 1 : 0.18}"><span style="display:inline-grid;grid-template-columns:repeat(2,15px);gap:2px">${f.map((c, i) => `<span style="width:15px;height:15px;border-radius:3px;background:${c ? 'var(--acc)' : 'var(--red)'};${mark && i === 2 ? 'outline:2px solid #111;' : ''}"></span>`).join('')}</span></span>`; };
    const board = (upto, mark, note) => `<div class="lhead">${L2('16 possible rules (each square: rows = rain 0/1, columns = evening 0/1; green = sells)', '16 possible rules (ovvoru square: rows = rain 0/1, columns = evening 0/1; green = vikkum)')}</div><div style="max-width:420px">${Array.from({ length: 16 }, (_, k) => card(k, upto, mark)).join('')}</div>${note || ''}`;
    const left = upto => Array.from({ length: 16 }, (_, k) => k).filter(k => alive(k, upto)).length;
    const lines = [T(R`|H| = 2^{4} = 16 \text{ rules}`), 'Day 1: ' + T(R`(0,0) \to 0:\ 16 \to 8`), 'Day 2: ' + T(R`(0,1) \to 1:\ 8 \to 4`), 'Day 3: ' + T(R`(1,1) \to 1:\ 4 \to 2 = 2^{4-3}`),
      'Unseen ' + T(R`(1,0)`) + ': votes ' + T(R`1 : 1`), 'Bias B: fewest leaves → "evening" (2) beats "rain OR evening" (3)', T(R`(B \wedge D \wedge x) \vdash L(x) = \text{No}`)];
    const VS = (v, calc, hot) => lv('|VS|', L2('rules still consistent with the data', 'data-oda innum consistent rules'), v, calc, hot);
    const frames = [
      { pic: board(0), upto: 1, on: 0, vars: [lv('|H|', L2('all possible rules', 'ella possible rules'), '16', '2^4', true)],
        cap: ['Before any data, all <b>16 rules</b> are possible (2 attributes → 4 kinds of day → 2⁴ rules).', 'Data-ku munnaadi ella <b>16 rules</b>-um possible (2 attributes → 4 vagai days → 2⁴ rules).'] },
      { pic: board(1), upto: 2, on: 1, vars: [VS('8', L2('16 ÷ 2: rules saying "sells" on (0,0) removed', '16 ÷ 2: (0,0)-la "vikkum" sollura rules remove'), true)],
        cap: ['Day 1: dry morning, <b>no</b> samosa. Every rule that says "sells" on (0, 0) is wrong and fades away: <b>8 left</b>.', 'Day 1: mazhai illaadha kaalai, samosa <b>illa</b>. (0, 0)-la "vikkum" sollura ella rules-um thappu, mangidudhu: <b>8 meedhi</b>.'] },
      { pic: board(2), upto: 3, on: 2, vars: [VS('4', '8 ÷ 2', true)],
        cap: ['Day 2: dry evening, <b>sold</b>. Half of the remaining rules disagree: <b>4 left</b>.', 'Day 2: mazhai illaadha saayangaalam, <b>vithudhu</b>. Meedhi rules-la paadhi disagree: <b>4 meedhi</b>.'] },
      { pic: board(3), upto: 4, on: 3, vars: [VS('2', '2^(4 − 3)', true)],
        cap: ['Day 3: rainy evening, <b>sold</b>: <b>2 rules left</b>, the version space. Each data point halves it: 2^(4 − 3) = 2.', 'Day 3: mazhai saayangaalam, <b>vithudhu</b>: <b>2 rules meedhi</b> — version space. Ovvoru data point-um paadhiyaakkum: 2^(4 − 3) = 2.'] },
      { pic: board(3, true, `<p class="stepinfo">${L2('Black outline = tomorrow (rain, morning). One survivor says green, the other red.', 'Black outline = naalaikku (rain, morning). Oru survivor green, innonnu red.')}</p>`), upto: 5, on: 4, vars: [VS('2', ''), lv('votes', L2('yes : no for the unseen day', 'paakkaadha day-ku yes : no'), '1 : 1', L2('exactly half each', 'sariyaa paadhi paadhi'), true)],
        cap: ['Tomorrow is (rain, morning), never seen. The two survivors <b>disagree</b>: 1 vote yes, 1 vote no. Without a bias the learner <b>cannot predict</b>; this always happens for an unbiased learner.', 'Naalaikku (rain, morning), paakkave illa. Rendu survivors-um <b>disagree</b>: 1 yes, 1 no. Bias illaama learner <b>predict panna mudiyaadhu</b>; unbiased learner-ku eppovum idhe dhaan.'] },
      { pic: `<div style="display:flex;gap:24px;flex-wrap:wrap"><div><b style="color:var(--acc)">"evening": 2 leaves ✓</b>${rn(treeHtml({ test: 1, kids: [{ leaf: 0 }, { leaf: 1 }] }))}</div><div><b style="color:var(--red)">"rain OR evening": 3 leaves</b>${rn(treeHtml({ test: 0, kids: [{ test: 1, kids: [{ leaf: 0 }, { leaf: 1 }] }, { leaf: 1 }] }))}</div></div>`, upto: 6, on: 5, vars: [lv('leaves(h₁)', L2('size of the "evening" tree', '"evening" tree size'), '2', ''), lv('leaves(h₂)', L2('size of the "rain OR evening" tree', '"rain OR evening" tree size'), '3', ''), lv('B', L2('the inductive bias', 'inductive bias'), L2('prefer fewer leaves', 'kammi leaves prefer'), 'ID3-style', true)],
        cap: ['Add a bias <b>B</b>: "prefer the tree with fewer leaves" (ID3\'s bias). "Evening" needs 2 leaves; "rain OR evening" needs 3. B picks "evening".', 'Oru bias <b>B</b> add pannunga: "kammi leaves tree-a prefer pannu" (ID3 bias). "Evening"-ku 2 leaves; "rain OR evening"-ku 3. B "evening"-a pick pannum.'] },
      { pic: `<div class="remember" style="max-width:520px">${L2('<b>Prediction: no samosa on a rainy morning.</b> It follows logically from the bias B, the 3 days D and the new day x. Change the bias (e.g. "prefer rules that sell more") and the prediction changes: the bias, not the data, decided.', '<b>Prediction: mazhai kaalai-la samosa illa.</b> Bias B, 3 days D, pudhu day x-la irundhu logical-aa varudhu. Bias-a maathunga (udhaaranam "adhigam vikkura rules prefer") prediction maarum: data illa, bias dhaan decide pannuchu.')}</div>`, upto: 7, on: 6, vars: [lv('L(x)', L2('prediction for the rainy morning', 'mazhai kaalai prediction'), 'No', '(B ∧ D ∧ x) ⊢ No', true)],
        cap: ['That is the definition of inductive bias: the extra assumption B that makes the prediction follow from the data. <b>No bias → no generalisation.</b>', 'Idhu dhaan inductive bias definition: prediction data-la irundhu vara vekkura extra assumption B. <b>Bias illa → generalisation illa.</b>'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3600 });
  },

  /* code trace: best_attribute(rows, ["A", "B", "C"]) on the staircase data */
  codetrace(el){
    const code = ['def best_attribute(rows, attrs):', '    best, best_gain = None, -1', '    for a in attrs:', '        g = gain(rows, a)', '        if g > best_gain:', '            best, best_gain = a, g', '    return best', '', 'print(best_attribute(rows, ["A", "B", "C"]))'].map(esc);
    const cards = (gs, on, best) => ['A', 'B', 'C'].map((a, i) => `<div class="gcard${on === i ? ' on' : ''}" style="${best === a ? 'border-color:var(--acc)' : ''}"><div class="gt">${a}${best === a ? ' ⭐' : ''}</div><div class="gs">gain = ${gs[i] === undefined ? '?' : gs[i]}</div></div>`).join('');
    const pic = (maths, gs, on, best, out) => `${cards(gs || [], on, best)}<div class="lhead" style="margin-top:6px">${L2('What this line means', 'Indha line-oda artham')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const B = (v, calc, hot) => lv('best', L2('best attribute so far', 'ippo varaikkum best attribute'), v, calc, hot);
    const BG = (v, calc, hot) => lv('best_gain', L2('its gain', 'adhoda gain'), v, calc, hot);
    const A = (v, hot) => lv('a', L2('attribute tried in this round', 'indha round-la try panra attribute'), v, L2('next item of attrs', 'attrs-la adutha item'), hot);
    const Gv = (v, calc, hot) => lv('g', L2('gain of a', 'a-oda gain'), v, calc, hot);
    const f = (on, maths, vars, cap, gs, cur, best, out) => ({ on, pic: pic(maths, gs, cur, best, out), vars, cap });
    const frames = [
      f(0, T(R`A^{*} = \arg\max_{a \in \text{attrs}} \text{Gain}(S, a)`), [], ['Define <code>best_attribute</code>: one greedy step of ID3. It runs only when called.', '<code>best_attribute</code> define pannrom: ID3-oda oru greedy step. Call pannum bodhu dhaan run aagum.']),
      f(8, T(R`S = 12 \text{ evenings},\ \text{attrs} = \{A, B, C\}`), [lv('rows', L2('the 12 staircase evenings', '12 staircase evenings'), '12 rows', '6 ON, 6 OFF'), lv('attrs', L2('attributes to try', 'try panna vendiya attributes'), '["A", "B", "C"]', L2('the argument', 'argument'), true)], ['Call it with the 12 evenings and the three attributes.', '12 evenings, moonu attributes-oda call pannrom.']),
      f(1, T(R`\text{best\_gain} = -1 < \text{any real gain}`), [B('None', L2('nothing chosen yet', 'innum edhuvum choose aagala'), true), BG('-1', L2('lower than any gain (gains are ≥ 0)', 'endha gain-a vida-um kammi (gains ≥ 0)'), true)], ['Start with no best and best_gain = −1, so the first attribute always wins its comparison.', 'Best illaama, best_gain = −1-la start, so first attribute eppovum comparison-la jeyikkum.'], []),
      f(2, 'First round: a = A', [B('None', ''), BG('-1', ''), A('"A"', true)], ['The loop takes <b>a = "A"</b>.', 'Loop <b>a = "A"</b> edukkudhu.'], [], 0),
      f(3, T(R`\text{Gain}(S, A) = 1 - \big(\tfrac{6}{12} \cdot 1 + \tfrac{6}{12} \cdot 1\big) = 0`), [B('None', ''), BG('-1', ''), A('"A"'), Gv('0.0', 'A = 0: [3, 3], A = 1: [3, 3]', true)], ['<code>gain(rows, "A")</code>: both A groups are 3 ON / 3 OFF, so <b>g = 0.0</b>.', '<code>gain(rows, "A")</code>: rendu A groups-um 3 ON / 3 OFF, so <b>g = 0.0</b>.'], ['0.0'], 0),
      f(4, T(R`0.0 > -1 \ \checkmark`), [B('None', ''), BG('-1', ''), A('"A"'), Gv('0.0', '')], ['Is 0.0 &gt; −1? <b>Yes</b>.', '0.0 &gt; −1 aa? <b>Aamaa</b>.'], ['0.0'], 0),
      f(5, T(R`\text{best} = A,\ \text{best\_gain} = 0`), [B('"A"', L2('replaced', 'maathiyaachu'), true), BG('0.0', 'g', true), A('"A"'), Gv('0.0', '')], ['Keep A as the best so far.', 'Ippo varaikkum best A.'], ['0.0'], 0, 'A'),
      f(2, 'Second round: a = B', [B('"A"', ''), BG('0.0', ''), A('"B"', true)], ['Next: <b>a = "B"</b>.', 'Adutha: <b>a = "B"</b>.'], ['0.0'], 1, 'A'),
      f(3, T(R`\text{Gain}(S, B) = 0`), [B('"A"', ''), BG('0.0', ''), A('"B"'), Gv('0.0', 'B = 0: [3, 3], B = 1: [3, 3]', true)], ['B also splits into 3 / 3 groups: <b>g = 0.0</b>.', 'B-um 3 / 3 groups-aa pirikkudhu: <b>g = 0.0</b>.'], ['0.0', '0.0'], 1, 'A'),
      f(4, T(R`0.0 > 0.0 \ \times`) + ' ' + L2('(a tie does not replace)', '(tie maathaadhu)'), [B('"A"', L2('unchanged', 'maaradhu'), true), BG('0.0', ''), A('"B"'), Gv('0.0', '')], ['Is 0.0 &gt; 0.0? <b>No</b>: with strict &gt; a tie keeps the earlier attribute, A. Line 6 is skipped.', '0.0 &gt; 0.0 aa? <b>Illa</b>: strict &gt;-la tie munnaadi attribute A-vaye vechukkum. Line 6 skip.'], ['0.0', '0.0'], 1, 'A'),
      f(2, 'Third round: a = C', [B('"A"', ''), BG('0.0', ''), A('"C"', true)], ['Next: <b>a = "C"</b> (the fan).', 'Adutha: <b>a = "C"</b> (fan).'], ['0.0', '0.0'], 2, 'A'),
      f(3, T(R`\text{Gain}(S, C) = 1 - 0.9183 = 0.0817`), [B('"A"', ''), BG('0.0', ''), A('"C"'), Gv('0.0817', 'C = 0: [4, 2], C = 1: [2, 4]', true)], ['C splits into [4, 2] and [2, 4], each with entropy 0.9183: <b>g = 0.0817</b>.', 'C [4, 2], [2, 4]-aa pirikkudhu, ovvonnukkum entropy 0.9183: <b>g = 0.0817</b>.'], ['0.0', '0.0', '0.0817'], 2, 'A'),
      f(4, T(R`0.0817 > 0.0 \ \checkmark`), [B('"A"', ''), BG('0.0', ''), A('"C"'), Gv('0.0817', '')], ['Is 0.0817 &gt; 0.0? <b>Yes</b>.', '0.0817 &gt; 0.0 aa? <b>Aamaa</b>.'], ['0.0', '0.0', '0.0817'], 2, 'A'),
      f(5, T(R`\text{best} = C,\ \text{best\_gain} = 0.0817`), [B('"C"', L2('replaced: A is forgotten', 'maathiyaachu: A marandhaachu'), true), BG('0.0817', 'g', true), A('"C"'), Gv('0.0817', '')], ['C replaces A. Nothing about A or B is stored any more.', 'C, A-va maathudhu. A, B pathi ippo edhuvum store aagala.'], ['0.0', '0.0', '0.0817'], 2, 'C'),
      f(2, L2('Loop finished: all attributes tried', 'Loop mudinjudhu: ella attributes-um try aachu'), [B('"C"', ''), BG('0.0817', '')], ['No more attributes: the loop stops.', 'Innum attributes illa: loop nikkudhu.'], ['0.0', '0.0', '0.0817'], undefined, 'C'),
      f(6, T(R`A^{*} = C`) + ' — ' + L2('only one answer leaves the function: no backtracking', 'function-la irundhu oru answer mattum veliya varum: backtracking illa'), [B('"C"', '', true), BG('0.0817', '')], ['<code>return best</code> gives back <b>"C"</b>. ID3 will split the root on C and never reconsider A or B there.', '<code>return best</code> <b>"C"</b>-a thirumba kudukkum. ID3 root-a C-la split pannum, anga A, B-a thirumba yosikkaadhu.'], ['0.0', '0.0', '0.0817'], undefined, 'C'),
      f(8, L2('Same as the hand working: Gain(C) = 0.0817 is the largest', 'Hand working-la vandha adhe: Gain(C) = 0.0817 dhaan periyadhu'), [], ['Printed: <b>C</b>, the same as the hand working. (This greedy choice is what later makes the tree 8 leaves instead of 4.)', 'Print aanadhu: <b>C</b>, hand working-la vandha adhe. (Indha greedy choice dhaan appuram tree-a 4-ku badhila 8 leaves aakkum.)'], ['0.0', '0.0', '0.0817'], undefined, 'C', 'C'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
})();
