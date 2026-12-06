/* Topic 25 · Why ensembles work (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers (JS versions of the formulas, used by the slides, the Maths lab and the animations) ── */
const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r < 1e15 ? Math.round(r) : r; };
const pmf = (n, p, k) => comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
/* strict majority of n independent voters, each right with probability p (a tie counts as wrong) */
const maj = (n, p) => { let s = 0; for (let k = Math.floor(n / 2) + 1; k <= n; k++) s += pmf(n, p, k); return s; };
/* variance of the average of n models, each with variance s2 and pairwise correlation rho */
const avgVar = (s2, rho, n) => rho * s2 + (1 - rho) * s2 / n;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4), f5 = x => (Math.round(x * 100000) / 100000).toFixed(5);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
/* seeded random numbers (mulberry32) so every widget looks the same on every visit */
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const gauss = r => { const u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const DARTS = (() => { const r = rng(25); return Array.from({ length: 16 }, () => [gauss(r) * 0.6, gauss(r) * 0.6]); })();
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* the 5 × 10 vote table of the "vote" animation: which questions each classifier gets WRONG (3 each → accuracy 0.7) */
const VOTERS = ['A', 'B', 'C', 'D', 'E'];
const WRONG = { A: [1, 4, 7], B: [2, 5, 7], C: [3, 6, 7], D: [1, 8, 9], E: [2, 9, 10] };
const rightVotes = q => VOTERS.filter(v => !WRONG[v].includes(q)).length;

/* a small static dartboard (SVG): truth at the centre, 16 darts around (bx, 0) with the given spread */
const dartSVG = (bx, spread, title) => {
  const S = 130, c = S / 2, sc = 15;
  const dots = DARTS.map(([dx, dy]) => `<circle cx="${(c + (bx + dx * spread) * sc).toFixed(1)}" cy="${(c + dy * spread * sc).toFixed(1)}" r="3.6" fill="#2e44b8" opacity=".85"/>`).join('');
  return `<div style="display:inline-block;text-align:center;margin:4px 8px"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${[60, 45, 30, 15].map((r, i) => `<circle cx="${c}" cy="${c}" r="${r}" fill="${i % 2 ? '#fff' : '#f2f4f7'}" stroke="#98a2b3"/>`).join('')}<circle cx="${c}" cy="${c}" r="4" fill="#0f766e"/>${dots}<circle cx="${c + bx * sc}" cy="${c}" r="5" fill="none" stroke="#d97706" stroke-width="2.5"/></svg><div class="stepinfo" style="max-width:${S + 20}px">${title}</div></div>`;
};

/* ── Python shared by the slides, examples and the code trace (no backslashes inside) ── */
const PY_MAJ = `from math import comb

def majority_accuracy(n, p):
    need = n // 2 + 1
    total = 0
    for k in range(need, n + 1):
        term = comb(n, k) * p**k * (1 - p)**(n - k)
        total = total + term
    return total`;

/* ---------- Real life first: the audience poll and the second opinion ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why ask many people instead of one expert?', b: `
    <p class="big">In the quiz show <b>Kaun Banega Crorepati</b>, a contestant is stuck on a question. She uses the <b>audience poll</b>: 300 people in the hall press A, B, C or D, and she picks the answer with the most votes. Most people in the hall are not experts. Still, the poll is right far more often than any one of them.</p>
    <ul class="pts">
      <li><b>Why?</b> Each person makes their <b>own</b> mistakes. The mistakes point in different directions and cancel out; the right answer collects votes from everyone who knows it.</li>
      <li>Suppose each person is right with chance only <b>0.6</b> (a two-way question, people decide on their own). The majority of 301 such people is right with chance <b>0.9998</b>. We prove this in this topic (Condorcet's theorem).</li>
      <li>The same at a hospital in Chennai: a serious scan is read by <b>three doctors</b> separately. If each is right 70% of the time and they do not copy each other, the majority of the three is right <b>78.4%</b> of the time.</li>
      <li>In 1906 Francis Galton asked 787 people at a cattle fair to guess the weight of an ox. The middle guess (median) was 1207 lb; the true weight was 1198 lb: off by less than 1%.</li>
    </ul>
    <div class="remember"><b>This is ensemble learning:</b> train many models (the "crowd"), let them vote or average, and the combined answer is usually better than each single model. It works only when the members are <b>better than guessing</b> and their <b>mistakes are different</b>. If everyone copies the same expert, the poll is no better than that expert.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: loan-default models built from hundreds of trees (Random Forest, XGBoost)</div><div>📧 <b>Gmail spam filter</b>: many signals combined</div><div>🏆 <b>Kaggle competitions</b>: winners almost always average or stack models</div><div>🌧 <b>IMD weather forecasts</b>: an "ensemble" of many model runs</div></div>`,
  tb: `
    <p class="big"><b>Kaun Banega Crorepati</b> quiz show-la oru contestant oru question-la maattikittaanga. Avanga <b>audience poll</b> use pannaanga: hall-la irukura 300 per A, B, C illa D press pannuvaanga, adhigam votes vaangina answer-a avanga choose pannuvaanga. Hall-la irukuravanga perumbaalum experts illa. Irundhaalum, poll avangala ovvoruthara vida romba adhigama correct-aa irukkum.</p>
    <ul class="pts">
      <li><b>Yen?</b> Ovvoruthar-um <b>avanga sondha</b> mistakes pannuvaanga. Mistakes vera vera direction-la pogum, cancel aagidum; correct answer-ku therinja ellaaroda votes-um kidaikkum.</li>
      <li>Ovvoruthar-um correct-aa irukura chance <b>0.6</b> mattum nu vechukkonga (rendu option question, ovvoruthar-um thaniyaa decide pannuvaanga). Appadi 301 per-oda majority correct-aa irukura chance <b>0.9998</b>. Idha indha topic-la prove pannuvom (Condorcet theorem).</li>
      <li>Chennai hospital-la-um idhe: mukkiyamaana scan-a <b>moonu doctors</b> thani thaniyaa paappaanga. Ovvoruthar-um 70% correct, oruthar innoruthara copy pannala-na, moonu per-oda majority <b>78.4%</b> correct-aa irukkum.</li>
      <li>1906-la Francis Galton oru cattle fair-la 787 per kitta oru maadu-oda weight-a guess panna sonnaar. Naduvula irukura guess (median) 1207 lb; unmaiyaana weight 1198 lb: 1%-ku kammi dhaan vithyaasam.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan ensemble learning:</b> niraiya models-a train pannunga ("crowd"), avangala vote illa average panna vidunga; serndha answer perumbaalum ovvoru thani model-a vida nallaa irukkum. Idhu work aaga members <b>guess-a vida nallaa</b> irukkanum, avanga <b>mistakes vera vera</b>-aa irukkanum. Ellaarum ore expert-a copy panna, poll andha expert-a vida nallaa irukkaadhu.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: nooru kanakkaana trees vechu loan-default models (Random Forest, XGBoost)</div><div>📧 <b>Gmail spam filter</b>: niraiya signals serthu</div><div>🏆 <b>Kaggle competitions</b>: jeyikkuravanga kittatthatta eppovum models-a average illa stack pannuvaanga</div><div>🌧 <b>IMD weather forecasts</b>: niraiya model runs-oda "ensemble"</div></div>`,
  help: { say: 'A crowd of independent people who are each a little better than guessing becomes very reliable when we take the majority. The maths is a binomial probability: the majority is right when more than half of them are right.',
    steps: [['Three doctors, each right with p = 0.7, independent. Majority right = at least 2 of 3 right.', R`P(\text{majority right}) = P(K = 2) + P(K = 3)`], ['Exactly 2 right: choose which 2 (3 ways), each way has chance 0.7 · 0.7 · 0.3.', R`P(K = 2) = 3 \times 0.7^2 \times 0.3 = 0.441`], ['All 3 right.', R`P(K = 3) = 0.7^3 = 0.343`], ['Add.', R`0.441 + 0.343 = 0.784`], ['301 voters with p = 0.6 (computed in Python with math.comb).', R`\sum_{k=151}^{301} \binom{301}{k} 0.6^k\, 0.4^{301-k} = 0.9998`]],
    answer: 'Three 70% doctors → 78.4%; 301 people at 60% → 99.98%, as long as they decide independently.',
    tg: { say: 'Ovvoruthar-um guess-a vida konjam nallaa irukura, thani thaniyaa decide pannura oru crowd-oda majority romba nambagamaa irukkum. Maths oru binomial probability: paadhikku mela per correct-aa irundhaa majority correct.',
      steps: ['Moonu doctors, ovvoruthar-um p = 0.7, independent. Majority correct = 3-la kammiyaa 2 per correct.', 'Sariyaa 2 per correct: endha 2 per nu choose pannunga (3 vazhi), ovvoru vazhikkum chance 0.7 · 0.7 · 0.3.', 'Moonu perum correct.', 'Add pannunga.', '301 voters, p = 0.6 (Python-la math.comb vechu calculate pannadhu).'],
      answer: 'Moonu 70% doctors → 78.4%; 60% irukura 301 per → 99.98%, avanga thani thaniyaa decide panna varaikkum.' } },
  check: { q: 'In the audience poll, when would the poll be NO better than one person?', opts: [['When everyone copies the same person', 'Ellaarum ore aala copy pannum bodhu'], ['When the hall has 300 people instead of 30', 'Hall-la 30-ku badhila 300 per irukkum bodhu'], ['When each person is right 60% of the time', 'Ovvoruthar-um 60% correct-aa irukkum bodhu']], ans: 0,
    why: 'If everyone copies one person, all 300 votes are the same vote: the poll is right exactly when that one person is right. The crowd helps only when the mistakes are independent (different).', hint: 'What makes the mistakes cancel out?',
    tg: { q: 'Audience poll-la, eppo poll oru aala vida nallaa irukkaadhu?', why: 'Ellaarum oru aala copy panna, 300 votes-um ore vote dhaan: andha oru aal correct-aa irundhaa mattum poll correct. Mistakes independent-aa (vera vera) irundhaa mattum crowd help pannum.', hint: 'Edhu mistakes-a cancel aaga vekkudhu?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`k > \tfrac{n}{2} \iff k \ge \lfloor n/2 \rfloor + 1`, 'need = n // 2 + 1', 'the smallest number of right votes that is a majority', 'majority aagura minimum right votes'],
  ['#0f766e', R`\binom{n}{k}`, 'comb(n, k)', 'number of ways to choose which k voters are right', 'endha k voters correct nu choose panna evlo vazhi'],
  ['#d97706', R`p^k (1-p)^{n-k}`, 'p**k * (1 - p)**(n - k)', 'chance of one such way: k right, n − k wrong (independent)', 'oru vazhi-oda chance: k correct, n − k wrong (independent)'],
  ['#6d4bc2', R`\sum_{k = \lfloor n/2 \rfloor + 1}^{n}`, 'for k in range(need, n + 1): total = total + term', 'add the terms of every majority size', 'ovvoru majority size-oda terms-ayum add pannu'],
  ['#c9403a', R`\hat y = \operatorname{mode}\{h_1(x), \ldots, h_n(x)\}`, 'Counter(votes).most_common(1)[0][0]', 'hard (majority) vote: the label with the most votes', 'hard (majority) vote: adhiga votes vaangina label'],
  ['#2e44b8', R`\hat y = \arg\max_c \sum_i w_i\,[h_i(x) = c]`, 'score[v] = score.get(v, 0) + w', 'weighted vote: add each voter\'s weight to its label', 'weighted vote: ovvoru voter-oda weight-a adhoda label-ku add pannu'],
  ['#0f766e', R`\hat y = \arg\max_c \tfrac1n \sum_i P_i(c \mid x)`, 'P.mean(axis=0).argmax()', 'soft vote: average the probabilities (rows = models), pick the largest', 'soft vote: probabilities-a average pannu (rows = models), periyadha edu'],
  ['#d97706', R`\operatorname{Var}(\bar f) = \rho\sigma^2 + \tfrac{(1-\rho)\sigma^2}{n}`, 'rho * s2 + (1 - rho) * s2 / n', 'variance of the average of n correlated models', 'n correlated models-oda average-oda variance'],
  ['#6d4bc2', R`E[(y - \hat f)^2] = \text{bias}^2 + \text{var} + \sigma_\varepsilon^2`, '(preds.mean() - f)**2 + preds.var() + noise', 'expected squared error splits into three parts', 'expected squared error moonu parts-aa piriyum'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha calculate pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Two Python details that cause most bugs.</b> (1) Use <code>n // 2 + 1</code> (integer division), not <code>n / 2 + 1</code>: <code>range</code> needs an integer, and for n = 5 the majority starts at 3, not 3.5. (2) Use <code>range(need, n + 1)</code>: <code>range</code> stops <b>before</b> its end, so <code>n + 1</code> is needed to include "all n voters right".', '<b>Perumbaalum bugs varura rendu Python vishayam.</b> (1) <code>n / 2 + 1</code> illa, <code>n // 2 + 1</code> (integer division) use pannunga: <code>range</code>-ku integer venum, n = 5-ku majority 3-la start aagum, 3.5 illa. (2) <code>range(need, n + 1)</code> use pannunga: <code>range</code> end-ku <b>munnaadiye</b> nikkum, so "ella n voters-um correct" sera <code>n + 1</code> venum.')}</div>`,
  help: { say: 'The ensemble formulas are short loops and sums. The Condorcet sum is a for loop over the majority sizes; voting is counting; soft voting is an average along the models axis; the variance formula is one line.',
    formula: [[R`P_{\text{ens}} = \sum_{k=\lfloor n/2\rfloor+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`, L2s('what majority_accuracy computes', 'majority_accuracy kandupidikkuradhu')]],
    steps: [['n = 5: the loop starts at need = 5 // 2 + 1.', R`5 /\!/ 2 + 1 = 2 + 1 = 3`], ['range(3, 6) gives k = 3, 4, 5.', R`k \in \{3, 4, 5\}`], ['Soft vote of rows [0.9, 0.1], [0.45, 0.55], [0.4, 0.6]: column means.', R`[0.583,\ 0.417] \Rightarrow \arg\max = 0`], ['Variance line with ρ = 0.5, σ² = 4, n = 10.', R`0.5 \times 4 + \tfrac{0.5 \times 4}{10} = 2 + 0.2 = 2.2`]],
    answer: 'majority_accuracy = loop over k from n // 2 + 1 to n; soft vote = P.mean(axis=0).argmax(); variance = rho * s2 + (1 − rho) * s2 / n.',
    tg: { say: 'Ensemble formulas chinna loops, sums dhaan. Condorcet sum majority sizes mela oru for loop; voting = counting; soft voting = models axis-la average; variance formula oru line.',
      steps: ['n = 5: loop need = 5 // 2 + 1-la start aagum.', 'range(3, 6) k = 3, 4, 5 kudukkum.', '[0.9, 0.1], [0.45, 0.55], [0.4, 0.6] rows-oda soft vote: column means.', 'ρ = 0.5, σ² = 4, n = 10-oda variance line.'],
      answer: 'majority_accuracy = n // 2 + 1 to n varaikkum k mela loop; soft vote = P.mean(axis=0).argmax(); variance = rho * s2 + (1 − rho) * s2 / n.' } },
  check: { q: 'For n = 7 voters, what does <code>range(n // 2 + 1, n + 1)</code> give?', opts: ['4, 5, 6, 7', '3, 4, 5, 6, 7', '4, 5, 6'], ans: 0,
    why: '7 // 2 = 3, so need = 4 (a majority of 7 is at least 4). range(4, 8) stops before 8: k = 4, 5, 6, 7.', hint: 'Integer division first, then remember range stops before its end.',
    tg: { q: 'n = 7 voters-ku <code>range(n // 2 + 1, n + 1)</code> enna kudukkum?', why: '7 // 2 = 3, so need = 4 (7-la majority = kammiyaa 4). range(4, 8) 8-ku munnaadi nikkum: k = 4, 5, 6, 7.', hint: 'Modhalla integer division, appuram range end-ku munnaadi nikkum nu nyaabagam vechukkonga.' } } };

/* ---------- tables used on the slides ---------- */
const VOTE_ROWS = (en) => `<table class="t mini"><tr><th>${en ? 'Patient' : 'Patient'}</th><th>P<sub>A</sub></th><th>P<sub>B</sub></th><th>P<sub>C</sub></th><th>${en ? 'votes' : 'votes'} (≥ 0.5 → 1)</th><th>${en ? 'hard' : 'hard'}</th><th>${en ? 'weighted 3:1:1' : 'weighted 3:1:1'}</th><th>${en ? 'soft (average P)' : 'soft (average P)'}</th></tr>
  <tr><td>1</td><td>0.90</td><td>0.45</td><td>0.40</td><td>1, 0, 0</td><td>0</td><td>3 vs 2 → <b>1</b></td><td>0.583 → <b>1</b></td></tr>
  <tr><td>2</td><td>0.20</td><td>0.30</td><td>0.65</td><td>0, 0, 1</td><td>0</td><td>1 vs 4 → 0</td><td>0.383 → 0</td></tr>
  <tr><td>3</td><td>0.60</td><td>0.70</td><td>0.55</td><td>1, 1, 1</td><td>1</td><td>5 vs 0 → 1</td><td>0.617 → 1</td></tr>
  <tr><td>4</td><td>0.35</td><td>0.80</td><td>0.30</td><td>0, 1, 0</td><td>0</td><td>1 vs 4 → 0</td><td>0.483 → 0</td></tr></table>`;
const DIV_CASES = [
  { en: 'Same mistakes (copies)', tg: 'Ore mistakes (copies)', w: [[1, 2, 3], [1, 2, 3], [1, 2, 3]] },
  { en: 'Spread-out mistakes', tg: 'Parandhu irukura mistakes', w: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
  { en: 'Mistakes overlap in pairs', tg: 'Mistakes jodi jodiyaa overlap', w: [[1, 2, 3], [1, 2, 4], [1, 3, 4]] },
];
const divTable = (cs, en) => { const ens = q => cs.w.filter(w => !w.includes(q)).length >= 2; const acc = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(ens).length;
  return `<div style="display:inline-block;vertical-align:top;margin:4px 10px 4px 0"><div class="lhead">${en ? cs.en : cs.tg}</div><table class="t mini"><tr><th></th>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => `<th>${q}</th>`).join('')}<th>acc</th></tr>${['A', 'B', 'C'].map((v, i) => `<tr><td><b>${v}</b></td>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => cs.w[i].includes(q) ? '<td style="color:var(--red)">✗</td>' : '<td style="color:var(--acc)">✓</td>').join('')}<td>0.7</td></tr>`).join('')}<tr><td><b>${en ? 'vote' : 'vote'}</b></td>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => ens(q) ? '<td style="color:var(--acc)"><b>✓</b></td>' : '<td style="color:var(--red)"><b>✗</b></td>').join('')}<td><b>${f2(acc / 10)}</b></td></tr></table></div>`; };
const DIV_ALL = en => DIV_CASES.map(c => divTable(c, en)).join('');
const COND_ROWS = `<table class="t"><tr><th>n</th><th>p = 0.4</th><th>p = 0.6</th><th>p = 0.7</th><th>p = 0.8</th></tr>${[1, 3, 5, 11, 21, 51].map(n => `<tr><td>${n}</td><td style="color:var(--red)">${f4(maj(n, 0.4))}</td><td>${f4(maj(n, 0.6))}</td><td>${f4(maj(n, 0.7))}</td><td>${f4(maj(n, 0.8))}</td></tr>`).join('')}</table>`;
const MAP_ROWS = en => `<table class="t"><tr><th>Topic</th><th>${en ? 'Method' : 'Method'}</th><th>${en ? 'How it makes the members different' : 'Members-a epdi vera vera aakkudhu'}</th><th>${en ? 'How it combines' : 'Epdi serkkudhu'}</th><th>${en ? 'Mainly reduces' : 'Mukkiyamaa korakkuradhu'}</th></tr>
  <tr><td>26</td><td><b>Bagging</b></td><td>${en ? 'each model sees a different bootstrap sample (random rows with replacement)' : 'ovvoru model-um vera bootstrap sample paakkum (replacement-oda random rows)'}</td><td>${en ? 'vote / average, in parallel' : 'vote / average, parallel-aa'}</td><td>${en ? 'variance' : 'variance'}</td></tr>
  <tr><td>27</td><td><b>Random Forest</b></td><td>${en ? 'bagging + a random subset of features at every split (random subspace): lowers ρ' : 'bagging + ovvoru split-layum random features subset (random subspace): ρ-a korakkum'}</td><td>${en ? 'vote / average' : 'vote / average'}</td><td>${en ? 'variance' : 'variance'}</td></tr>
  <tr><td>28</td><td><b>AdaBoost</b></td><td>${en ? 'reweights the data: wrongly classified points get more weight for the next model' : 'data-va reweight pannum: thappaa classify aana points-ku adutha model-la adhiga weight'}</td><td>${en ? 'weighted vote, sequential' : 'weighted vote, sequential'}</td><td>${en ? 'bias (and variance)' : 'bias (variance-um)'}</td></tr>
  <tr><td>29</td><td><b>XGBoost</b></td><td>${en ? 'each new tree fits the remaining errors (gradients) of the ensemble, with regularisation' : 'ovvoru pudhu tree-um ensemble-oda meedhi errors (gradients)-a fit pannum, regularisation-oda'}</td><td>${en ? 'sum of trees, sequential' : 'trees-oda sum, sequential'}</td><td>${en ? 'bias' : 'bias'}</td></tr>
  <tr><td>30</td><td><b>LightGBM</b></td><td>${en ? 'same idea as XGBoost, faster: histograms, leaf-wise growth' : 'XGBoost idea dhaan, fast: histograms, leaf-wise growth'}</td><td>${en ? 'sum of trees, sequential' : 'trees-oda sum, sequential'}</td><td>${en ? 'bias' : 'bias'}</td></tr>
  <tr><td>31</td><td><b>Stacking</b></td><td>${en ? 'different algorithms (tree, kNN, logistic regression, …)' : 'vera vera algorithms (tree, kNN, logistic regression, …)'}</td><td>${en ? 'a meta-model learns how to combine them' : 'oru meta-model avangala epdi serkkanum nu kathukkum'}</td><td>${en ? 'both' : 'rendum'}</td></tr></table>`;

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of this topic', b: `
    <p class="big">An <b>ensemble</b> is a team of models that answer together. Here are the words we will use; each one is explained again, with an example, before we use it.</p>
    <div class="glossary">
      <div><b>Ensemble</b>A group of models whose answers are combined into one answer.</div>
      <div><b>Base learner (member)</b>One model inside the ensemble, e.g. one decision tree.</div>
      <div><b>Weak learner</b>A model only a little better than random guessing (accuracy just above 50% for two classes).</div>
      <div><b>Strong learner</b>A model with high accuracy (close to the best possible).</div>
      <div><b>Hard (majority) voting</b>Each model votes for one class; the class with the most votes wins.</div>
      <div><b>Weighted voting</b>Votes of better models count more (weights).</div>
      <div><b>Soft voting</b>Average the class <b>probabilities</b> of the models, pick the largest.</div>
      <div><b>Averaging</b>For numbers (regression): the mean of the models' predictions.</div>
      <div><b>Diversity</b>The members make <b>different</b> mistakes (low correlation ρ between their errors).</div>
      <div><b>Bias</b>How far the <b>average</b> prediction is from the truth: a systematic error.</div>
      <div><b>Variance</b>How much the prediction <b>changes</b> when the training data changes.</div>
      <div><b>Noise</b>Error in the data itself that no model can remove (irreducible error).</div>
    </div>
    <div class="remember"><b>Our goal:</b> explain with maths <b>why</b> voting and averaging help (Condorcet, bias–variance, correlation), compute the numbers by hand, and build voting ensembles in Python. Topics 26–31 then teach the famous ensemble methods one by one.</div>`,
    tb: `
    <p class="big"><b>Ensemble</b> = serndhu answer sollura oru models team. Inga naama use panna pora words; ovvonnaiyum use panradhukku munnaadi example-oda thirumba explain pannuvom.</p>
    <div class="glossary">
      <div><b>Ensemble</b>Answers-a serthu oru answer-aa maathura models group.</div>
      <div><b>Base learner (member)</b>Ensemble-kulla irukura oru model, udhaaranam oru decision tree.</div>
      <div><b>Weak learner</b>Random guess-a vida konjam mattum nallaa irukura model (rendu classes-ku accuracy 50%-ku konjam mela).</div>
      <div><b>Strong learner</b>Adhiga accuracy irukura model (best-ku kitta).</div>
      <div><b>Hard (majority) voting</b>Ovvoru model-um oru class-ku vote podum; adhiga votes vaangina class jeyikkum.</div>
      <div><b>Weighted voting</b>Nalla models-oda votes-ku adhiga mathippu (weights).</div>
      <div><b>Soft voting</b>Models-oda class <b>probabilities</b>-a average panni, periyadha edu.</div>
      <div><b>Averaging</b>Numbers-ku (regression): models predictions-oda mean.</div>
      <div><b>Diversity</b>Members <b>vera vera</b> mistakes pannuvaanga (avanga errors naduvula correlation ρ kammi).</div>
      <div><b>Bias</b><b>Average</b> prediction unmaiyila irundhu evlo dhooram: oru systematic error.</div>
      <div><b>Variance</b>Training data maarum bodhu prediction evlo <b>maarudhu</b>.</div>
      <div><b>Noise</b>Data-laye irukura error, endha model-um remove panna mudiyaadhu (irreducible error).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> voting, averaging <b>yen</b> help pannudhu nu maths-la explain pannanum (Condorcet, bias–variance, correlation), numbers-a kaila calculate pannanum, Python-la voting ensembles kattanum. Appuram Topics 26–31 famous ensemble methods-a onnu onnaa solli kudukkum.</div>`,
    help: { say: 'Every later idea uses these words. An ensemble is just "many models + one rule to combine them". The quality of the team depends on how good each member is and how different their mistakes are.',
      words: [['Ensemble', L2s('many models + a rule to combine their answers', 'niraiya models + avanga answers-a serkkura oru rule')], ['Weak learner', L2s('accuracy only slightly above chance', 'chance-a vida konjam mattum adhiga accuracy')], ['Diversity', L2s('members make different mistakes', 'members vera vera mistakes pannuvaanga')]],
      steps: [['A decision stump (a tree with one question) on a hard problem.', R`\text{accuracy} \approx 0.6 \ (\text{weak})`], ['Chance level for two classes.', R`0.5`], ['Many weak members, combined well, can give a strong ensemble.', R`0.6 \text{ each} \xrightarrow{\ 21 \text{ voters}\ } 0.826`], ['But only if the mistakes differ: 21 copies of one stump.', R`0.6 \text{ each} \xrightarrow{\ 21 \text{ copies}\ } 0.6`]],
      answer: 'Ensemble = members + combining rule; it beats its members only when they are better than chance and diverse.',
      tg: { say: 'Adutha ella idea-vum indha words use pannum. Ensemble = "niraiya models + avangala serkkura oru rule". Team-oda quality ovvoru member evlo nallaa irukkaanga, avanga mistakes evlo vera vera nu paathu irukkum.',
        steps: ['Kashtamaana problem-la oru decision stump (oru question tree).', 'Rendu classes-ku chance level.', 'Niraiya weak members-a nallaa serthaa strong ensemble kidaikkum.', 'Aana mistakes vera vera-aa irundhaa mattum: oru stump-oda 21 copies.'],
        answer: 'Ensemble = members + serkkura rule; members chance-a vida nallaa, diverse-aa irundhaa mattum avangala jeyikkum.' } },
    check: { q: 'Three models give P(spam) = 0.9, 0.45, 0.4 for an email. Which combining rule averages these numbers?', opts: [['Soft voting', 'Soft voting'], ['Hard voting', 'Hard voting'], ['Weighted voting with equal weights', 'Equal weights-oda weighted voting']], ans: 0,
      why: 'Soft voting averages the probabilities: (0.9 + 0.45 + 0.4) / 3 = 0.583 → spam. Hard voting first turns each into a yes/no vote (1, 0, 0) and counts: not spam. Equal-weight weighted voting is the same as hard voting.', hint: 'Which rule uses the probabilities themselves, not the yes/no votes?',
      tg: { q: 'Oru email-ku moonu models P(spam) = 0.9, 0.45, 0.4 kudukkudhu. Endha rule indha numbers-a average pannum?', why: 'Soft voting probabilities-a average pannum: (0.9 + 0.45 + 0.4) / 3 = 0.583 → spam. Hard voting modhalla ovvonnaiyum yes/no vote-aa (1, 0, 0) maathi count pannum: spam illa. Equal weights weighted voting = hard voting.', hint: 'Endha rule yes/no votes illaama probabilities-aye use pannum?' } } },

  { k: 'New word', t: 'Ensemble and base learner: a team that votes', b: `
    ${wordBox('Ensemble (committee of models)', 'Instead of trusting one model, train several models (the base learners) and combine their answers: vote for classes, average for numbers.', `${T(R`H(x) = \operatorname{combine}\big(h_1(x), h_2(x), \ldots, h_n(x)\big)`)}; for majority voting ${T(R`H(x) = \operatorname{mode}\{h_i(x)\}`)}.`, 'Random Forest, AdaBoost, XGBoost, LightGBM and stacking are all ensembles. They win most competitions on tables of data (Kaggle) and run inside banks, hospitals and search engines.', { plain: 'Oru model-a mattum nambaama, pala models-a (base learners) train panni avanga answers-a serunga: classes-ku vote, numbers-ku average.', ml: 'Random Forest, AdaBoost, XGBoost, LightGBM, stacking ellaame ensembles. Table data competitions (Kaggle)-la perumbaalum ivanga dhaan jeyikkuraanga; banks, hospitals, search engines-kulla odudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> five classifiers A–E answer 10 test questions (✓ right, ✗ wrong). Each one is right on 7 of 10. The bottom rows count the right votes and give the majority answer. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> anju classifiers A–E 10 test questions-ku answer pannudhu (✓ correct, ✗ wrong). Ovvonnum 10-la 7 correct. Keezha rows right votes-a count panni majority answer kudukkum. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="vote"></div>`,
    help: { say: 'Each classifier alone is right 70% of the time. A question is answered wrongly by the team only when at least 3 of the 5 are wrong on that same question. Because their mistakes fall on different questions, that happens only once.',
      words: [['Base learner', L2s('one member model of the ensemble', 'ensemble-oda oru member model')], ['Majority (5 voters)', L2s('at least 3 votes', 'kammiyaa 3 votes')]],
      symbols: [[T(R`h_i(x)`), L2s('answer of member i for input x', 'input x-ku member i-oda answer'), 'A … E'], [T(R`H(x)`), L2s('answer of the ensemble', 'ensemble-oda answer'), L2s('majority of 5', '5-oda majority')], [T('n'), L2s('number of members', 'members ennikkai'), '5']],
      steps: [['Accuracy of each member: 7 right out of 10.', R`\tfrac{7}{10} = 0.7`], ['Right votes per question (1 … 10).', R`3,\ 3,\ 4,\ 4,\ 4,\ 4,\ 2,\ 4,\ 3,\ 4`], ['Majority right when right votes ≥ 3: every question except 7.', R`9 \text{ of } 10`], ['Ensemble accuracy.', R`\tfrac{9}{10} = 0.9 > 0.7`]],
      answer: 'Each member 0.7, the majority vote 0.9: the mistakes are spread over different questions.',
      tg: { say: 'Ovvoru classifier-um thaniyaa 70% correct. Oru question-la kammiyaa 5-la 3 per adhe question-la wrong-aa irundhaa mattum team wrong. Avanga mistakes vera vera questions-la vizhuradhaala, adhu oru thadava mattum nadakkudhu.',
        steps: ['Ovvoru member accuracy: 10-la 7 correct.', 'Ovvoru question-kkum right votes (1 … 10).', 'Right votes ≥ 3-na majority correct: question 7 thavira ellaam.', 'Ensemble accuracy.'],
        answer: 'Ovvoru member 0.7, majority vote 0.9: mistakes vera vera questions-la parandhu irukku.' } },
    check: { q: 'With 5 voters, on how many wrong votes does the majority become wrong?', opts: [['3 or more', '3 illa adhigam'], ['2 or more', '2 illa adhigam'], ['Only when all 5 are wrong', '5 perum wrong-aa irundhaa mattum']], ans: 0,
      why: 'The majority of 5 needs 3 votes. With 3 wrong votes only 2 are right, so the wrong answer wins. With 2 wrong, 3 are right and the team is still right.', hint: 'How many votes is a majority of 5?',
      tg: { q: '5 voters-la, evlo wrong votes vandhaa majority wrong aagum?', why: '5-la majority-ku 3 votes venum. 3 wrong votes-na 2 dhaan correct, so wrong answer jeyikkum. 2 wrong-na 3 correct, team innum correct.', hint: '5-la majority evlo votes?' } } },

  { k: 'New word', t: 'Weak learner and strong learner', b: `
    ${wordBox('Weak learner vs strong learner', 'A weak learner is only a little better than tossing a coin. A strong learner is right almost always. The big surprise of ensemble learning: many weak learners, combined the right way, make a strong learner.', `Two classes: weak means ${T(R`\text{accuracy} = 0.5 + \gamma`)} for a small ${T(R`\gamma > 0`)} (error ${T(R`< 0.5`)}); strong means error ${T(R`\le \epsilon`)} for any small ${T(R`\epsilon`)} we ask for.`, 'Schapire (1990) proved that weak learnability implies strong learnability: this is the idea behind boosting (AdaBoost, Topic 28). The usual weak learner is a <b>decision stump</b>: a tree with only one question.', { plain: 'Weak learner coin toss-a vida konjam mattum nallaa irukkum. Strong learner kittatthatta eppovum correct. Ensemble learning-oda periya surprise: niraiya weak learners-a sariyaana vazhiyila serthaa oru strong learner kidaikkum.', ml: 'Schapire (1990) weak learnability-la irundhu strong learnability varum nu prove pannaaru: boosting (AdaBoost, Topic 28)-oda idea idhu dhaan. Vazhakkamaana weak learner <b>decision stump</b>: oru question mattum irukura tree.' })}
    <table class="t"><tr><th>Model</th><th>Accuracy (two classes)</th><th>Type</th></tr>
      <tr><td>Coin toss</td><td>0.50</td><td>useless (no information)</td></tr>
      <tr><td>Decision stump: "income &gt; ₹30,000?" for loan default</td><td>0.60</td><td><b>weak</b></td></tr>
      <tr><td>21 independent stumps, majority vote</td><td>${f3(maj(21, 0.6))}</td><td>stronger</td></tr>
      <tr><td>Random Forest of 500 trees / boosted trees</td><td>often 0.9+</td><td><b>strong</b></td></tr>
      <tr><td>A model with accuracy 0.40</td><td>0.40</td><td>worse than a coin: voting makes it <b>worse</b> (but flipping its answer gives 0.60)</td></tr></table>
    <div class="remember"><b>Why "better than 0.5" matters:</b> for two classes, 0.5 is what a coin gets. A member below 0.5 is pulling the team towards the wrong answer, and adding more such members makes it worse. We prove this on the next slides.</div>`,
    tb: `
    ${wordBox('Weak learner vs strong learner', 'A weak learner is only a little better than tossing a coin. A strong learner is right almost always. The big surprise of ensemble learning: many weak learners, combined the right way, make a strong learner.', `Rendu classes: weak na ${T(R`\text{accuracy} = 0.5 + \gamma`)}, chinna ${T(R`\gamma > 0`)} (error ${T(R`< 0.5`)}); strong na naama kekura endha chinna ${T(R`\epsilon`)}-kkum error ${T(R`\le \epsilon`)}.`, 'Schapire (1990) proved that weak learnability implies strong learnability: this is the idea behind boosting (AdaBoost, Topic 28). The usual weak learner is a <b>decision stump</b>: a tree with only one question.', { plain: 'Weak learner coin toss-a vida konjam mattum nallaa irukkum. Strong learner kittatthatta eppovum correct. Ensemble learning-oda periya surprise: niraiya weak learners-a sariyaana vazhiyila serthaa oru strong learner kidaikkum.', ml: 'Schapire (1990) weak learnability-la irundhu strong learnability varum nu prove pannaaru: boosting (AdaBoost, Topic 28)-oda idea idhu dhaan. Vazhakkamaana weak learner <b>decision stump</b>: oru question mattum irukura tree.' })}
    <table class="t"><tr><th>Model</th><th>Accuracy (rendu classes)</th><th>Type</th></tr>
      <tr><td>Coin toss</td><td>0.50</td><td>useless (information illa)</td></tr>
      <tr><td>Decision stump: loan default-ku "income &gt; ₹30,000?"</td><td>0.60</td><td><b>weak</b></td></tr>
      <tr><td>21 independent stumps, majority vote</td><td>${f3(maj(21, 0.6))}</td><td>innum strong</td></tr>
      <tr><td>500 trees Random Forest / boosted trees</td><td>perumbaalum 0.9+</td><td><b>strong</b></td></tr>
      <tr><td>Accuracy 0.40 irukura model</td><td>0.40</td><td>coin-a vida mosam: voting adha innum <b>mosam</b> aakkum (aana answer-a thalaikeezha maathunaa 0.60)</td></tr></table>
    <div class="remember"><b>"0.5-a vida nallaa" yen mukkiyam:</b> rendu classes-ku coin-ku kidaikkuradhu 0.5. 0.5-ku keezha irukura member team-a wrong answer pakkam izhukkum; appadi members-a innum serthaa innum mosamaagum. Idha adutha slides-la prove pannuvom.</div>`,
    help: { say: 'Weak means "a bit better than chance", not "bad". A stump that is right 60% of the time carries real information; combining many such stumps, each with different mistakes, collects that information.',
      words: [['Decision stump', L2s('a decision tree with a single split (one question)', 'oru split (oru question) mattum irukura decision tree')], ['Edge γ', L2s('how much better than chance: accuracy − 0.5', 'chance-a vida evlo nallaa: accuracy − 0.5')]],
      steps: [['Edge of a 60% stump.', R`\gamma = 0.6 - 0.5 = 0.1`], ['21 independent stumps with majority vote.', R`P_{\text{ens}}(21, 0.6) = 0.826`], ['A 40% model has a negative edge.', R`\gamma = 0.4 - 0.5 = -0.1`], ['Voting 21 such models.', R`P_{\text{ens}}(21, 0.4) = 0.174`], ['Flip the 40% model (predict the opposite class).', R`1 - 0.4 = 0.6`]],
      answer: 'Weak = accuracy 0.5 + γ with γ > 0. Voting amplifies a positive edge (0.6 → 0.826 with 21 voters) and a negative one (0.4 → 0.174).',
      tg: { say: 'Weak na "chance-a vida konjam nallaa", "mosam" illa. 60% correct stump-la unmaiyaana information irukku; vera vera mistakes pannura niraiya stumps-a serthaa andha information ellaam serum.',
        steps: ['60% stump-oda edge.', 'Majority vote-oda 21 independent stumps.', '40% model-ku negative edge.', 'Appadi 21 models-a vote panna.', '40% model-a flip pannunga (opposite class predict).'],
        answer: 'Weak = accuracy 0.5 + γ, γ > 0. Voting positive edge-a perisaakkum (21 voters-la 0.6 → 0.826), negative edge-ayum (0.4 → 0.174).' } },
    check: { q: 'For a two-class problem, which model is a weak learner?', opts: [['A stump with accuracy 0.58', 'Accuracy 0.58 irukura stump'], ['A model with accuracy 0.50', 'Accuracy 0.50 irukura model'], ['A model with accuracy 0.45', 'Accuracy 0.45 irukura model']], ans: 0,
      why: 'A weak learner must be better than chance (0.5). 0.58 is just above it. 0.50 is a coin toss (no information) and 0.45 is worse than a coin.', hint: 'Weak = slightly better than random guessing.',
      tg: { q: 'Rendu class problem-la endha model weak learner?', why: 'Weak learner chance (0.5)-a vida nallaa irukkanum. 0.58 konjam mela. 0.50 coin toss (information illa), 0.45 coin-a vida mosam.', hint: 'Weak = random guess-a vida konjam nallaa.' } } },

  { k: 'Combining rules', t: 'Majority, weighted and soft voting; averaging', b: `
    <div class="fbox">${T(R`\textbf{hard: } \hat y = \operatorname{mode}\{h_i(x)\} \qquad \textbf{weighted: } \hat y = \arg\max_c \sum_i w_i [h_i(x) = c] \qquad \textbf{soft: } \hat y = \arg\max_c \tfrac1n \sum_i P_i(c \mid x) \qquad \textbf{average: } \hat y = \tfrac1n \sum_i f_i(x)`)}</div>
    <p>Three models A, B, C give the probability of <b>dengue</b> for four patients. A is the most trusted model, so in weighted voting its vote counts 3 and B, C count 1 each (total 5, so 3 is a majority).</p>
    ${VOTE_ROWS(true)}
    <ul class="pts">
      <li><b>Patient 1:</b> hard voting says "no" (only A says yes), but A is very sure (0.90) while B and C are unsure (0.45, 0.40). <b>Soft voting</b> uses this confidence: average 0.583 → "yes". Weighted voting also says "yes" because A's weight 3 beats 1 + 1.</li>
      <li><b>Patient 4:</b> B is sure (0.80) but the average is 0.483 → "no" in every rule.</li>
      <li><b>Averaging (regression):</b> three models predict a flat price of ₹52, ₹48 and ₹50 lakh → the ensemble predicts (52 + 48 + 50) / 3 = ₹50 lakh.</li>
    </ul>
    <div class="remember"><b>Which to use?</b> Soft voting needs models that give good probabilities (logistic regression, Naive Bayes, Random Forest) and is usually a little better than hard voting. Weighted voting lets better members count more; for independent members the best weight is ${T(R`w_i = \ln\frac{p_i}{1 - p_i}`)} (a 70% member gets ${T(R`\ln\frac{0.7}{0.3} = 0.847`)}). AdaBoost (Topic 28) uses half of this: ${T(R`\alpha = \tfrac12 \ln\frac{1 - e}{e}`)}.</div>`,
    tb: `
    <div class="fbox">${T(R`\textbf{hard: } \hat y = \operatorname{mode}\{h_i(x)\} \qquad \textbf{weighted: } \hat y = \arg\max_c \sum_i w_i [h_i(x) = c] \qquad \textbf{soft: } \hat y = \arg\max_c \tfrac1n \sum_i P_i(c \mid x) \qquad \textbf{average: } \hat y = \tfrac1n \sum_i f_i(x)`)}</div>
    <p>Moonu models A, B, C naalu patients-ku <b>dengue</b> probability kudukkudhu. A dhaan romba nambagamaana model, so weighted voting-la adhoda vote 3, B, C ovvonnum 1 (mottham 5, so 3 majority).</p>
    ${VOTE_ROWS(false)}
    <ul class="pts">
      <li><b>Patient 1:</b> hard voting "illa" nu sollum (A mattum yes), aana A romba sure-aa irukku (0.90), B, C sure illa (0.45, 0.40). <b>Soft voting</b> indha confidence-a use pannum: average 0.583 → "yes". Weighted voting-um "yes", yenna A-oda weight 3, 1 + 1-a jeyikkum.</li>
      <li><b>Patient 4:</b> B sure-aa irukku (0.80), aana average 0.483 → ella rule-layum "illa".</li>
      <li><b>Averaging (regression):</b> moonu models oru flat vilai ₹52, ₹48, ₹50 lakh nu predict pannudhu → ensemble (52 + 48 + 50) / 3 = ₹50 lakh predict pannum.</li>
    </ul>
    <div class="remember"><b>Edhu use pannuradhu?</b> Soft voting-ku nalla probabilities kudukkura models venum (logistic regression, Naive Bayes, Random Forest); perumbaalum hard voting-a vida konjam nallaa irukkum. Weighted voting nalla members-ku adhiga mathippu kudukkum; independent members-ku best weight ${T(R`w_i = \ln\frac{p_i}{1 - p_i}`)} (70% member-ku ${T(R`\ln\frac{0.7}{0.3} = 0.847`)}). AdaBoost (Topic 28) idhula paadhi use pannum: ${T(R`\alpha = \tfrac12 \ln\frac{1 - e}{e}`)}.</div>`,
    help: { say: 'All four rules combine the members, but they look at different things: hard voting counts yes/no votes, weighted voting adds weights, soft voting averages probabilities, and averaging is for numbers.',
      formula: [[R`\hat y_{\text{soft}} = \arg\max_c \tfrac1n \sum_{i=1}^n P_i(c \mid x)`, L2s('soft voting', 'soft voting')], [R`\hat y_{\text{w}} = \arg\max_c \sum_i w_i\,[h_i(x) = c]`, L2s('weighted voting', 'weighted voting')]],
      symbols: [[T(R`h_i(x)`), L2s('class predicted by member i', 'member i predict panna class'), '1, 0, 0'], [T(R`w_i`), L2s('weight (trust) of member i', 'member i-oda weight (nambikkai)'), '3, 1, 1'], [T(R`P_i(c \mid x)`), L2s('probability member i gives to class c', 'member i class c-ku kudukkura probability'), '0.90, 0.45, 0.40'], [T(R`[\cdot]`), L2s('1 if true, 0 if false', 'true-na 1, false-na 0'), '']],
      steps: [['Patient 1, hard votes (threshold 0.5).', R`(1, 0, 0) \Rightarrow \text{yes: } 1,\ \text{no: } 2 \Rightarrow \text{no}`], ['Weighted votes 3:1:1.', R`\text{yes: } 3,\ \text{no: } 1 + 1 = 2 \Rightarrow \text{yes}`], ['Soft vote: average probability of yes.', R`\tfrac{0.90 + 0.45 + 0.40}{3} = \tfrac{1.75}{3} = 0.583 \ge 0.5 \Rightarrow \text{yes}`], ['Patient 4 soft vote.', R`\tfrac{0.35 + 0.80 + 0.30}{3} = 0.483 < 0.5 \Rightarrow \text{no}`], ['Regression average.', R`\tfrac{52 + 48 + 50}{3} = 50`]],
      answer: 'Patient 1: hard → no, weighted → yes, soft → yes (0.583). Patient 4: no in every rule (soft 0.483).',
      tg: { say: 'Naalu rules-um members-a serkkudhu, aana vera vera vishayam paakkudhu: hard voting yes/no votes count pannum, weighted voting weights add pannum, soft voting probabilities average pannum, averaging numbers-ku.',
        steps: ['Patient 1, hard votes (threshold 0.5).', 'Weighted votes 3:1:1.', 'Soft vote: yes-oda average probability.', 'Patient 4 soft vote.', 'Regression average.'],
        answer: 'Patient 1: hard → illa, weighted → yes, soft → yes (0.583). Patient 4: ella rule-layum illa (soft 0.483).' } },
    check: { q: 'Patient 2 has P = 0.20, 0.30, 0.65. What does soft voting give?', opts: [['0.383 → no', '0.383 → illa'], ['0.65 → yes', '0.65 → yes'], ['0.50 → tie', '0.50 → tie']], ans: 0,
      why: '(0.20 + 0.30 + 0.65) / 3 = 1.15 / 3 = 0.383 < 0.5, so "no". Only C says yes, and not very strongly.', hint: 'Add the three probabilities and divide by 3.',
      tg: { q: 'Patient 2-ku P = 0.20, 0.30, 0.65. Soft voting enna kudukkum?', why: '(0.20 + 0.30 + 0.65) / 3 = 1.15 / 3 = 0.383 < 0.5, so "illa". C mattum yes solludhu, adhuvum romba strong-aa illa.', hint: 'Moonu probabilities-a add panni 3-aal divide pannunga.' } } },

  { k: 'Theory', t: 'Condorcet jury theorem: the maths of majority voting', b: `
    <div class="fbox big">${T(R`P_{\text{ens}}(n, p) = P\!\left(K > \tfrac n2\right) = \sum_{k = \lfloor n/2 \rfloor + 1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`)}</div>
    <p><b>Set-up.</b> n voters (n odd, so there is no tie). Each is right with the same probability p, and they are <b>independent</b>: one voter's mistake tells nothing about another's. K = the number of voters who are right on a question. The majority is right when K &gt; n/2.</p>
    <table class="t"><tr><th>Piece</th><th>Meaning</th><th>n = 3, p = 0.7</th></tr>
      <tr><td>${T(R`\binom{n}{k}`)}</td><td>ways to choose <b>which</b> k voters are right</td><td>${T(R`\binom32 = 3,\ \binom33 = 1`)}</td></tr>
      <tr><td>${T(R`p^k (1-p)^{n-k}`)}</td><td>chance of one such way (k right, n − k wrong; independent → multiply)</td><td>${T(R`0.7^2 \times 0.3 = 0.147`)}</td></tr>
      <tr><td>${T(R`\sum_{k > n/2}`)}</td><td>add every majority size</td><td>${T(R`3(0.147) + 0.343 = 0.784`)}</td></tr></table>
    <div class="remember"><b>Condorcet (1785):</b> if voters are independent and each has ${T(R`p > \tfrac12`)}, then the majority is more likely right than one voter, and ${T(R`P_{\text{ens}} \to 1`)} as ${T(R`n \to \infty`)}. If ${T(R`p < \tfrac12`)}, the majority is <b>worse</b> than one voter and ${T(R`P_{\text{ens}} \to 0`)}. At ${T(R`p = \tfrac12`)} it stays exactly 0.5.</div>`,
    tb: `
    <div class="fbox big">${T(R`P_{\text{ens}}(n, p) = P\!\left(K > \tfrac n2\right) = \sum_{k = \lfloor n/2 \rfloor + 1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`)}</div>
    <p><b>Set-up.</b> n voters (n odd, so tie illa). Ovvoruthar-um ore probability p-la correct, avanga <b>independent</b>: oruthar mistake innoruthar pathi edhuvum sollaadhu. K = oru question-la correct-aa irukura voters ennikkai. K &gt; n/2-na majority correct.</p>
    <table class="t"><tr><th>Piece</th><th>Artham</th><th>n = 3, p = 0.7</th></tr>
      <tr><td>${T(R`\binom{n}{k}`)}</td><td><b>endha</b> k voters correct nu choose panna evlo vazhi</td><td>${T(R`\binom32 = 3,\ \binom33 = 1`)}</td></tr>
      <tr><td>${T(R`p^k (1-p)^{n-k}`)}</td><td>appadi oru vazhi-oda chance (k correct, n − k wrong; independent → multiply)</td><td>${T(R`0.7^2 \times 0.3 = 0.147`)}</td></tr>
      <tr><td>${T(R`\sum_{k > n/2}`)}</td><td>ovvoru majority size-ayum add pannu</td><td>${T(R`3(0.147) + 0.343 = 0.784`)}</td></tr></table>
    <div class="remember"><b>Condorcet (1785):</b> voters independent, ovvoruthar-kkum ${T(R`p > \tfrac12`)}-na, majority oru voter-a vida adhigama correct-aa irukkum, ${T(R`n \to \infty`)} aaga aaga ${T(R`P_{\text{ens}} \to 1`)}. ${T(R`p < \tfrac12`)}-na majority oru voter-a vida <b>mosam</b>, ${T(R`P_{\text{ens}} \to 0`)}. ${T(R`p = \tfrac12`)}-la sariyaa 0.5-laye irukkum.</div>`,
    derive: { title: 'Deriving the majority-vote accuracy', steps: [
      ['Each voter is a coin with chance p of "right". Independent voters → K, the number of right voters, is a sum of n independent 0/1 variables.', R`K = X_1 + X_2 + \cdots + X_n,\quad P(X_i = 1) = p`],
      ['One particular pattern with k rights and n − k wrongs (for example R R W for n = 3): multiply the chances (independence).', R`P(\text{R R W}) = p \cdot p \cdot (1-p) = p^k (1-p)^{n-k}`],
      ['Every pattern with the same k has the same chance. The number of such patterns is "n choose k".', R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`],
      ['So K follows the binomial distribution.', R`P(K = k) = \binom{n}{k} p^k (1-p)^{n-k}`],
      ['The majority is right when K > n/2, i.e. K ≥ ⌊n/2⌋ + 1. Add those cases (they cannot happen together).', R`P_{\text{ens}} = \sum_{k=\lfloor n/2 \rfloor+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`],
      ['Why does it go to 1 when p > 1/2? The fraction of right voters K/n has mean p and variance p(1 − p)/n → 0 (law of large numbers). So K/n gets close to p > 1/2.', R`E\!\left[\tfrac{K}{n}\right] = p,\quad \operatorname{Var}\!\left(\tfrac{K}{n}\right) = \tfrac{p(1-p)}{n} \to 0`],
      ['Same argument for p < 1/2: K/n gets close to p < 1/2, so the majority is almost always wrong.', R`p < \tfrac12 \Rightarrow P_{\text{ens}} \to 0`]],
      tg: { title: 'Majority-vote accuracy-a derive pannalaam', steps: [
        'Ovvoru voter-um "correct"-ku p chance irukura oru coin. Independent voters → K (correct voters ennikkai) = n independent 0/1 variables-oda sum.',
        'k correct, n − k wrong irukura oru particular pattern (n = 3-ku R R W maadhiri): chances-a multiply pannunga (independence).',
        'Ore k irukura ovvoru pattern-kkum ore chance. Appadi patterns ennikkai "n choose k".',
        'So K binomial distribution-a follow pannum.',
        'K > n/2, adhaavadhu K ≥ ⌊n/2⌋ + 1-na majority correct. Andha cases-a add pannunga (serndhu nadakka mudiyaadhu).',
        'p > 1/2-na yen 1-ku pogudhu? Correct voters fraction K/n-oda mean p, variance p(1 − p)/n → 0 (law of large numbers). So K/n, p > 1/2-ku kitta varum.',
        'p < 1/2-ku idhe argument: K/n, p < 1/2-ku kitta varum, so majority kittatthatta eppovum wrong.'] } },
    help: { say: 'Count the ways the majority can be right. For 3 voters: exactly 2 right (3 patterns) or all 3 right (1 pattern). Each pattern\'s chance is a product of p\'s and (1 − p)\'s.',
      words: [['Binomial distribution', L2s('number of successes in n independent tries with the same chance p', 'ore chance p irukura n independent tries-la successes ennikkai')], ['Independent', L2s('one voter\'s result does not change another\'s chance', 'oru voter result innoruthar chance-a maathaadhu')], ['⌊n/2⌋', L2s('n/2 rounded down (floor); ⌊5/2⌋ = 2', 'n/2 keezha round (floor); ⌊5/2⌋ = 2')]],
      symbols: [[T('n'), L2s('number of voters (odd)', 'voters ennikkai (odd)'), '3'], [T('p'), L2s('accuracy of each voter', 'ovvoru voter accuracy'), '0.7'], [T('K'), L2s('number of voters who are right', 'correct-aa irukura voters ennikkai'), '0 … 3'], [T(R`P_{\text{ens}}`), L2s('accuracy of the majority vote', 'majority vote accuracy'), '0.784']],
      steps: [['Patterns with exactly 2 right: RRW, RWR, WRR.', R`\binom32 = 3`], ['Chance of one such pattern.', R`0.7 \times 0.7 \times 0.3 = 0.147`], ['P(K = 2).', R`3 \times 0.147 = 0.441`], ['P(K = 3).', R`0.7^3 = 0.343`], ['Majority right.', R`0.441 + 0.343 = 0.784`]],
      answer: 'P_ens(3, 0.7) = 0.441 + 0.343 = 0.784.',
      tg: { say: 'Majority correct aaga evlo vazhi irukku nu ennunga. 3 voters-ku: sariyaa 2 correct (3 patterns) illa moonum correct (1 pattern). Ovvoru pattern chance-um p-kal, (1 − p)-kal-oda product.',
        steps: ['Sariyaa 2 correct patterns: RRW, RWR, WRR.', 'Appadi oru pattern-oda chance.', 'P(K = 2).', 'P(K = 3).', 'Majority correct.'],
        answer: 'P_ens(3, 0.7) = 0.441 + 0.343 = 0.784.' } },
    check: { q: 'Three independent voters each have p = 0.6. What is the majority accuracy?', opts: ['0.648', '0.600', '0.784'], ans: 0,
      why: 'P(K = 2) = 3 × 0.6² × 0.4 = 0.432 and P(K = 3) = 0.6³ = 0.216; total 0.648. 0.784 is the answer for p = 0.7.', hint: 'Two terms: exactly 2 right and all 3 right.',
      tg: { q: 'Moonu independent voters, ovvoruthar-kkum p = 0.6. Majority accuracy enna?', why: 'P(K = 2) = 3 × 0.6² × 0.4 = 0.432, P(K = 3) = 0.6³ = 0.216; mottham 0.648. 0.784 p = 0.7-oda answer.', hint: 'Rendu terms: sariyaa 2 correct, moonum correct.' } } },

  { k: 'Worked example', t: 'Condorcet in numbers: 3, 5, 21 voters, and p < 0.5', b: `
    <p>${L2s('The table gives the majority accuracy for odd n. Read a row: more voters help when p &gt; 0.5 and <b>hurt</b> when p &lt; 0.5 (red column).', 'Table odd n-ku majority accuracy kudukkum. Oru row padinga: p &gt; 0.5-na adhiga voters help pannum, p &lt; 0.5-na <b>kedukkum</b> (red column).')}</p>
    ${COND_ROWS}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: the animation builds the n = 5, p = 0.7 answer term by term. <b>Top:</b> the binomial bars P(K = k) (green = majority right). <b>Left:</b> the working. <b>Right:</b> every number.', '<b>Play</b> illa <b>Next step</b> press pannunga: animation n = 5, p = 0.7 answer-a term by term kattum. <b>Mela:</b> binomial bars P(K = k) (green = majority correct). <b>Left:</b> working. <b>Right:</b> ovvoru number-um.')}</p>
    <div class="anim" data-anim="condorcet"></div>`,
    help: { say: 'For n = 5 a majority means 3, 4 or 5 right voters. Compute those three binomial terms and add them. Then compare across n: with p = 0.7 the accuracy climbs 0.7 → 0.784 → 0.837 → 0.974.',
      formula: [[R`P_{\text{ens}}(5, p) = 10p^3(1-p)^2 + 5p^4(1-p) + p^5`, L2s('majority of five', 'anju-oda majority')]],
      steps: [['k = 3.', R`\binom53 (0.7)^3 (0.3)^2 = 10 \times 0.343 \times 0.09 = 0.3087`], ['k = 4.', R`\binom54 (0.7)^4 (0.3) = 5 \times 0.2401 \times 0.3 = 0.36015`], ['k = 5.', R`(0.7)^5 = 0.16807`], ['Add.', R`0.3087 + 0.36015 + 0.16807 = 0.83692`], ['Same with p = 0.6 for n = 5, and p = 0.4 for n = 3.', R`P_{\text{ens}}(5, 0.6) = 0.6826,\quad P_{\text{ens}}(3, 0.4) = 0.352 < 0.4`]],
      answer: 'P_ens(5, 0.7) = 0.8369; P_ens(21, 0.7) = 0.9736; P_ens(3, 0.4) = 0.352 (worse than one voter).',
      tg: { say: 'n = 5-ku majority na 3, 4 illa 5 correct voters. Andha moonu binomial terms-a kandupidichu add pannunga. Appuram n maatthi compare pannunga: p = 0.7-la accuracy 0.7 → 0.784 → 0.837 → 0.974-nu erum.',
        steps: ['k = 3.', 'k = 4.', 'k = 5.', 'Add pannunga.', 'n = 5-ku p = 0.6, n = 3-ku p = 0.4 vechu idhe.'],
        answer: 'P_ens(5, 0.7) = 0.8369; P_ens(21, 0.7) = 0.9736; P_ens(3, 0.4) = 0.352 (oru voter-a vida mosam).' } },
    check: { q: 'Each member has accuracy 0.4. What happens to the majority vote as we add more independent members?', opts: [['It gets worse and goes towards 0', 'Mosamaagi 0-ku pogum'], ['It gets better and goes towards 1', 'Nallaagi 1-ku pogum'], ['It stays 0.4', '0.4-laye irukkum']], ans: 0,
      why: 'With p < 0.5 most members are wrong on a typical question, so the majority is usually wrong: 0.4 → 0.352 (n = 3) → 0.174 (n = 21) → 0.074 (n = 51).', hint: 'Look at the red column of the table.',
      tg: { q: 'Ovvoru member accuracy 0.4. Innum independent members serthaa majority vote-ku enna aagum?', why: 'p < 0.5-na oru question-la perumbaalum members wrong, so majority perumbaalum wrong: 0.4 → 0.352 (n = 3) → 0.174 (n = 21) → 0.074 (n = 51).', hint: 'Table-oda red column paarunga.' } } },

  { k: 'Key condition', t: 'Diversity: the mistakes must be different', b: `
    <p class="big">Condorcet assumed <b>independent</b> voters. Real models trained on the same data tend to make the <b>same</b> mistakes. Three classifiers, each right on 7 of 10 test points (accuracy 0.7), combined by majority vote, in three situations:</p>
    ${DIV_ALL(true)}
    <ul class="pts">
      <li><b>Copies:</b> all three are wrong on points 1, 2, 3 → the vote is wrong there too: <b>0.7, no gain</b>. An ensemble of identical models is just one model.</li>
      <li><b>Spread out:</b> every point has at most one wrong vote → the other two outvote it: <b>1.0</b>.</li>
      <li><b>Overlap in pairs:</b> points 1, 2, 3, 4 each have two wrong votes → the vote fails on four points: <b>0.6, worse than each member!</b></li>
    </ul>
    <div class="remember"><b>Rule:</b> the gain comes from members that are <b>accurate</b> (p &gt; 0.5) and <b>diverse</b> (their errors are not correlated). The same accuracy can give anything from 0.6 to 1.0, depending only on <b>where</b> the mistakes fall. This is why Topics 26–31 work so hard to make the members different.</div>`,
    tb: `
    <p class="big">Condorcet <b>independent</b> voters-a assume pannaaru. Ore data-la train aana real models perumbaalum <b>ore</b> mistakes pannum. Moonu classifiers, ovvonnum 10 test points-la 7 correct (accuracy 0.7), majority vote-aal serthaa, moonu situations-la:</p>
    ${DIV_ALL(false)}
    <ul class="pts">
      <li><b>Copies:</b> moonum points 1, 2, 3-la wrong → vote-um anga wrong: <b>0.7, gain illa</b>. Ore maadhiri models-oda ensemble = oru model dhaan.</li>
      <li><b>Parandhu irukku:</b> ovvoru point-layum maximum oru wrong vote → matha rendu adha jeyikkum: <b>1.0</b>.</li>
      <li><b>Jodi jodiyaa overlap:</b> points 1, 2, 3, 4 ovvonnulayum rendu wrong votes → naalu points-la vote fail: <b>0.6, ovvoru member-a vida mosam!</b></li>
    </ul>
    <div class="remember"><b>Rule:</b> gain <b>accurate</b> (p &gt; 0.5), <b>diverse</b> (errors correlated illa) members-la irundhu dhaan varum. Ore accuracy 0.6-la irundhu 1.0 varaikkum edhu venaa kudukkalaam; mistakes <b>enga</b> vizhudhu nu mattum paathu. Adhanaala dhaan Topics 26–31 members-a vera vera aakka romba kashtapadudhu.</div>`,
    help: { say: 'The vote is wrong on a point exactly when two or more of the three members are wrong on that same point. So what matters is not how many mistakes each member makes, but how many points collect two or more mistakes.',
      words: [['Correlated errors', L2s('members tend to be wrong on the same inputs', 'members ore inputs-la wrong aagura pazhakkam')], ['Diversity', L2s('members disagree on where they are wrong', 'enga wrong nu members-ku naduvula oththumai illa')]],
      steps: [['Copies: points with ≥ 2 wrong votes.', R`\{1, 2, 3\} \Rightarrow 1 - \tfrac{3}{10} = 0.7`], ['Spread out: no point has 2 wrong votes.', R`\varnothing \Rightarrow 1.0`], ['Pairwise overlap: points 1, 2, 3, 4 each have 2 or 3 wrong.', R`\{1, 2, 3, 4\} \Rightarrow 1 - \tfrac{4}{10} = 0.6`], ['Total wrong votes are the same in all three cases.', R`3 \times 3 = 9 \text{ wrong votes}`]],
      answer: 'Same members\' accuracy 0.7; the vote gives 0.7 (copies), 1.0 (spread), 0.6 (pairwise overlap).',
      tg: { say: 'Moonu members-la rendu illa adhigam per adhe point-la wrong-aa irundhaa dhaan andha point-la vote wrong. So ovvoru member evlo mistakes pannudhu nu illa, evlo points-la rendu illa adhiga mistakes serudhu nu dhaan mukkiyam.',
        steps: ['Copies: ≥ 2 wrong votes irukura points.', 'Parandhu: endha point-layum 2 wrong votes illa.', 'Jodi overlap: points 1, 2, 3, 4 ovvonnulayum 2 illa 3 wrong.', 'Moonu case-layum mottha wrong votes same.'],
        answer: 'Members accuracy ore 0.7; vote 0.7 (copies), 1.0 (parandhu), 0.6 (jodi overlap) kudukkum.' } },
    check: { q: 'You train 50 decision trees with the same settings on exactly the same data. Why is the majority vote no better than one tree?', opts: [['All 50 trees are identical, so they make the same mistakes', '50 trees-um ore maadhiri, so ore mistakes pannum'], ['50 is an even number', '50 even number'], ['Trees are weak learners', 'Trees weak learners']], ans: 0,
      why: 'A decision tree trained twice on the same data with the same settings gives the same tree. The errors are perfectly correlated (ρ = 1): no diversity, no gain. Bagging (Topic 26) fixes this by giving each tree a different bootstrap sample.', hint: 'What is needed for the mistakes to cancel?',
      tg: { q: 'Ore settings-oda sariyaa ore data-la 50 decision trees train pannreenga. Majority vote yen oru tree-a vida nallaa illa?', why: 'Ore data, ore settings-la rendu thadava train panna ore tree dhaan varum. Errors perfectly correlated (ρ = 1): diversity illa, gain illa. Bagging (Topic 26) ovvoru tree-kkum vera bootstrap sample kuduthu idha sari pannum.', hint: 'Mistakes cancel aaga enna venum?' } } },

  { k: 'New word', t: 'Bias and variance: the dartboard picture', b: `
    ${wordBox('Bias', 'Bias is a systematic error: even on average, the model misses the truth in the same direction, like a bathroom scale that always shows 2 kg extra.', `${T(R`\text{Bias}(x) = E_D[\hat f(x)] - f(x)`)}: the average prediction (over many training sets D) minus the true value.`, 'High bias = underfitting: the model is too simple (a stump, a straight line for a curve). Boosting (Topics 28–30) reduces bias by adding models that fix the remaining errors.', { plain: 'Bias = systematic error: average-laye model ore direction-la unmaiya miss pannum, eppovum 2 kg extra kaattura bathroom weighing machine maadhiri.', ml: 'High bias = underfitting: model romba simple (stump, curve-ku straight line). Boosting (Topics 28–30) meedhi errors-a sari pannura models-a serthu bias-a korakkum.' })}
    ${wordBox('Variance', 'Variance is how much the model changes when you train it on a different sample of data. A high-variance model memorises its training data, so each new sample gives a quite different model.', `${T(R`\text{Var}(x) = E_D\big[(\hat f(x) - E_D[\hat f(x)])^2\big]`)}: the average squared spread of the predictions around their own mean.`, 'High variance = overfitting: deep decision trees are the classic example. Bagging and Random Forest (Topics 26–27) reduce variance by averaging many trees.', { plain: 'Variance = vera data sample-la train panna model evlo maarudhu. High-variance model training data-va manappaadam pannum, so ovvoru pudhu sample-um romba vera model kudukkum.', ml: 'High variance = overfitting: deep decision trees classic example. Bagging, Random Forest (Topics 26–27) niraiya trees-a average panni variance-a korakkum.' })}
    <div style="text-align:center;margin-top:8px">${dartSVG(0, 0.35, L2s('low bias, low variance (the goal)', 'low bias, low variance (goal)'))}${dartSVG(0, 1.6, L2s('low bias, high variance (deep tree) → average many: bagging', 'low bias, high variance (deep tree) → niraiya average: bagging'))}${dartSVG(2.2, 0.35, L2s('high bias, low variance (stump) → boosting', 'high bias, low variance (stump) → boosting'))}${dartSVG(2.2, 1.6, L2s('high bias, high variance (worst)', 'high bias, high variance (mosam)'))}</div>
    <p class="stepinfo">${L2s('Green dot = the truth f(x). Each blue dart = the prediction of a model trained on a different training set. Orange ring = the average prediction. Bias = distance from green to orange; variance = how spread the blue darts are.', 'Green dot = unmai f(x). Ovvoru blue dart = vera training set-la train aana model-oda prediction. Orange ring = average prediction. Bias = green-la irundhu orange dhooram; variance = blue darts evlo parandhu irukku.')}</p>`,
    tb: `
    ${wordBox('Bias', 'Bias is a systematic error: even on average, the model misses the truth in the same direction, like a bathroom scale that always shows 2 kg extra.', `${T(R`\text{Bias}(x) = E_D[\hat f(x)] - f(x)`)}: pala training sets D mela average prediction − unmaiyaana value.`, 'High bias = underfitting: the model is too simple (a stump, a straight line for a curve). Boosting (Topics 28–30) reduces bias by adding models that fix the remaining errors.', { plain: 'Bias = systematic error: average-laye model ore direction-la unmaiya miss pannum, eppovum 2 kg extra kaattura bathroom weighing machine maadhiri.', ml: 'High bias = underfitting: model romba simple (stump, curve-ku straight line). Boosting (Topics 28–30) meedhi errors-a sari pannura models-a serthu bias-a korakkum.' })}
    ${wordBox('Variance', 'Variance is how much the model changes when you train it on a different sample of data. A high-variance model memorises its training data, so each new sample gives a quite different model.', `${T(R`\text{Var}(x) = E_D\big[(\hat f(x) - E_D[\hat f(x)])^2\big]`)}: predictions avanga sondha mean-a sutthi evlo parandhu irukku (average squared spread).`, 'High variance = overfitting: deep decision trees are the classic example. Bagging and Random Forest (Topics 26–27) reduce variance by averaging many trees.', { plain: 'Variance = vera data sample-la train panna model evlo maarudhu. High-variance model training data-va manappaadam pannum, so ovvoru pudhu sample-um romba vera model kudukkum.', ml: 'High variance = overfitting: deep decision trees classic example. Bagging, Random Forest (Topics 26–27) niraiya trees-a average panni variance-a korakkum.' })}
    <div style="text-align:center;margin-top:8px">${dartSVG(0, 0.35, 'low bias, low variance (goal)')}${dartSVG(0, 1.6, 'low bias, high variance (deep tree) → niraiya average: bagging')}${dartSVG(2.2, 0.35, 'high bias, low variance (stump) → boosting')}${dartSVG(2.2, 1.6, 'high bias, high variance (mosam)')}</div>
    <p class="stepinfo">Green dot = unmai f(x). Ovvoru blue dart = vera training set-la train aana model-oda prediction. Orange ring = average prediction. Bias = green-la irundhu orange dhooram; variance = blue darts evlo parandhu irukku.</p>`,
    help: { say: 'Imagine training the same kind of model on many different samples of data and predicting at one point x. The predictions form a cloud. Bias is how far the centre of the cloud is from the truth; variance is how wide the cloud is.',
      words: [['Underfitting', L2s('too simple: high bias', 'romba simple: high bias')], ['Overfitting', L2s('memorises noise: high variance', 'noise-a manappaadam pannum: high variance')], ['E_D[·]', L2s('average over many possible training sets', 'pala possible training sets mela average')]],
      symbols: [[T(R`f(x)`), L2s('the true value at x', 'x-la unmaiyaana value'), '10'], [T(R`\hat f(x)`), L2s('prediction of a model trained on one data set', 'oru data set-la train aana model prediction'), '12, 9, 11, 13, 10'], [T(R`E_D[\hat f(x)]`), L2s('average prediction over training sets', 'training sets mela average prediction'), '11']],
      steps: [['Five models trained on five different samples predict at x (truth 10).', R`12,\ 9,\ 11,\ 13,\ 10`], ['Average prediction.', R`\tfrac{12 + 9 + 11 + 13 + 10}{5} = 11`], ['Bias and bias squared.', R`11 - 10 = 1,\quad 1^2 = 1`], ['Variance: average squared distance from 11.', R`\tfrac{1 + 4 + 0 + 4 + 1}{5} = 2`]],
      answer: 'Bias = 1 (bias² = 1), variance = 2.',
      tg: { say: 'Ore maadhiri model-a pala vera vera data samples-la train panni oru point x-la predict pannradha karpanai pannunga. Predictions oru megam maadhiri irukkum. Bias = megam-oda centre unmaiyila irundhu evlo dhooram; variance = megam evlo agalam.',
        steps: ['Anju vera samples-la train aana anju models x-la predict pannudhu (unmai 10).', 'Average prediction.', 'Bias, bias squared.', 'Variance: 11-la irundhu average squared distance.'],
        answer: 'Bias = 1 (bias² = 1), variance = 2.' } },
    check: { q: 'A very deep decision tree changes a lot when a few training rows change. Which part of its error is large?', opts: [['Variance', 'Variance'], ['Bias', 'Bias'], ['Noise', 'Noise']], ans: 0,
      why: '"Changes a lot when the data changes" is exactly the definition of variance. Deep trees fit the training data almost perfectly (low bias) but are unstable (high variance). Averaging many of them (bagging) reduces the variance.', hint: 'Which word means "sensitive to the training sample"?',
      tg: { q: 'Romba deep decision tree, konjam training rows maarunaale romba maarudhu. Adhoda error-la endha part periyadhu?', why: '"Data maarunaa romba maarudhu" = variance-oda definition dhaan. Deep trees training data-va kittatthatta perfect-aa fit pannum (low bias) aana stable illa (high variance). Niraiya trees-a average panna (bagging) variance korayum.', hint: 'Endha word "training sample-ku sensitive" nu artham?' } } },

  { k: 'Theory', t: 'Deriving the bias–variance decomposition', b: `
    <div class="fbox big">${T(R`E\big[(y - \hat f(x))^2\big] = \underbrace{\big(E[\hat f(x)] - f(x)\big)^2}_{\text{bias}^2} + \underbrace{E\big[(\hat f(x) - E[\hat f(x)])^2\big]}_{\text{variance}} + \underbrace{\sigma_\varepsilon^2}_{\text{noise}}`)}</div>
    <p><b>Set-up.</b> The data follow ${T(R`y = f(x) + \varepsilon`)}, where ${T('f')} is the true pattern and ${T(R`\varepsilon`)} is noise with mean 0 and variance ${T(R`\sigma_\varepsilon^2`)}. Our model ${T(R`\hat f`)} is learnt from a random training set, so ${T(R`\hat f(x)`)} is itself random. The expectation is over both the training set and the noise.</p>
    <table class="t"><tr><th>Term</th><th>Comes from</th><th>Five-model example (truth 10, noise 0.5)</th></tr>
      <tr><td>bias²</td><td>the model is too simple / systematically off</td><td>(11 − 10)² = 1</td></tr>
      <tr><td>variance</td><td>the model depends too much on the sample</td><td>2</td></tr>
      <tr><td>noise</td><td>the data itself; nobody can remove it</td><td>0.5</td></tr>
      <tr><td><b>expected error</b></td><td>sum</td><td><b>3.5</b></td></tr></table>
    <div class="remember"><b>The trade-off:</b> making a model more complex usually lowers bias but raises variance. Ensembles break the trade-off: <b>averaging</b> many low-bias, high-variance models keeps the low bias and divides the variance; <b>boosting</b> many high-bias simple models adds up their corrections and lowers the bias.</div>`,
    tb: `
    <div class="fbox big">${T(R`E\big[(y - \hat f(x))^2\big] = \underbrace{\big(E[\hat f(x)] - f(x)\big)^2}_{\text{bias}^2} + \underbrace{E\big[(\hat f(x) - E[\hat f(x)])^2\big]}_{\text{variance}} + \underbrace{\sigma_\varepsilon^2}_{\text{noise}}`)}</div>
    <p><b>Set-up.</b> Data ${T(R`y = f(x) + \varepsilon`)}-a follow pannum; ${T('f')} unmaiyaana pattern, ${T(R`\varepsilon`)} mean 0, variance ${T(R`\sigma_\varepsilon^2`)} irukura noise. Namma model ${T(R`\hat f`)} oru random training set-la irundhu kathukkudhu, so ${T(R`\hat f(x)`)}-um random. Expectation training set, noise rendu mela-yum.</p>
    <table class="t"><tr><th>Term</th><th>Enga irundhu varudhu</th><th>Anju model example (unmai 10, noise 0.5)</th></tr>
      <tr><td>bias²</td><td>model romba simple / systematic-aa thappu</td><td>(11 − 10)² = 1</td></tr>
      <tr><td>variance</td><td>model sample-a romba nambi irukku</td><td>2</td></tr>
      <tr><td>noise</td><td>data-laye; yaaraalum remove panna mudiyaadhu</td><td>0.5</td></tr>
      <tr><td><b>expected error</b></td><td>sum</td><td><b>3.5</b></td></tr></table>
    <div class="remember"><b>Trade-off:</b> model-a complex aakkunaa perumbaalum bias korayum, aana variance erum. Ensembles indha trade-off-a udaikkum: niraiya low-bias, high-variance models-a <b>average</b> panna low bias appadiye irukkum, variance divide aagum; niraiya high-bias simple models-a <b>boost</b> panna avanga corrections add aagi bias korayum.</div>`,
    derive: { title: 'Bias² + variance + noise, step by step', steps: [
      ['Write y = f + ε (drop "(x)" to keep it short) and expand the square.', R`E[(y - \hat f)^2] = E[(f + \varepsilon - \hat f)^2] = E[(f - \hat f)^2] + 2E[\varepsilon (f - \hat f)] + E[\varepsilon^2]`],
      ['The noise in the new y is independent of the training set (so of f̂) and has mean 0: the middle term vanishes. E[ε²] = σ²_ε.', R`2E[\varepsilon]\,E[f - \hat f] = 0,\qquad E[\varepsilon^2] = \sigma_\varepsilon^2`],
      ['Add and subtract the average prediction f̄ = E[f̂] inside the remaining square.', R`E[(f - \hat f)^2] = E\big[\big((f - \bar f) + (\bar f - \hat f)\big)^2\big]`],
      ['Expand. (f − f̄) is a fixed number, and E[f̄ − f̂] = f̄ − f̄ = 0, so the cross term vanishes.', R`= (f - \bar f)^2 + 2(f - \bar f)\,E[\bar f - \hat f] + E[(\hat f - \bar f)^2] = (f - \bar f)^2 + E[(\hat f - \bar f)^2]`],
      ['Name the pieces and put everything together.', R`E[(y - \hat f)^2] = \underbrace{(\bar f - f)^2}_{\text{bias}^2} + \underbrace{E[(\hat f - \bar f)^2]}_{\text{variance}} + \underbrace{\sigma_\varepsilon^2}_{\text{noise}}`],
      ['Check with the five models (12, 9, 11, 13, 10; truth 10): the mean squared distance to the truth equals bias² + variance.', R`\tfrac{4 + 1 + 1 + 9 + 0}{5} = 3 = 1 + 2`]],
      tg: { title: 'Bias² + variance + noise, step by step', steps: [
        'y = f + ε nu ezhudhunga (chinnadhaa irukka "(x)" vidunga), square-a expand pannunga.',
        'Pudhu y-la irukura noise training set-kku (so f̂-kku) independent, mean 0: naduvula irukura term poidum. E[ε²] = σ²_ε.',
        'Meedhi irukura square-kulla average prediction f̄ = E[f̂]-a add panni subtract pannunga.',
        'Expand pannunga. (f − f̄) oru fixed number, E[f̄ − f̂] = f̄ − f̄ = 0, so cross term poidum.',
        'Pieces-ku peru vechu ellaathaiyum serunga.',
        'Anju models (12, 9, 11, 13, 10; unmai 10)-oda check: unmai-ku mean squared distance = bias² + variance.'] } },
    help: { say: 'Two tricks give the whole proof: the noise has mean zero and is independent of the model, so its cross term disappears; and the prediction minus its own average has mean zero, so the second cross term disappears too.',
      words: [['Expectation E[·]', L2s('the long-run average', 'long-run average')], ['Irreducible error', L2s('the noise variance σ²_ε; no model can go below it', 'noise variance σ²_ε; endha model-um adhukku keezha poga mudiyaadhu')]],
      symbols: [[T(R`\varepsilon`), L2s('noise in the data, mean 0', 'data-la noise, mean 0'), 'σ<sub>ε</sub><sup>2</sup> = 0.5'], [T(R`\bar f`), L2s('average prediction E[f̂(x)]', 'average prediction E[f̂(x)]'), '11'], [T(R`f`), L2s('true value', 'unmaiyaana value'), '10']],
      steps: [['bias² for the five models.', R`(11 - 10)^2 = 1`], ['variance.', R`\tfrac{(12-11)^2 + (9-11)^2 + (11-11)^2 + (13-11)^2 + (10-11)^2}{5} = \tfrac{10}{5} = 2`], ['noise (given).', R`0.5`], ['Expected squared error.', R`1 + 2 + 0.5 = 3.5`]],
      answer: 'Expected error 3.5 = bias² 1 + variance 2 + noise 0.5.',
      tg: { say: 'Rendu tricks-la mottha proof varum: noise-oda mean zero, model-ku independent, so adhoda cross term poidum; prediction − adhoda sondha average-oda mean zero, so rendaavadhu cross term-um poidum.',
        steps: ['Anju models-ku bias².', 'Variance.', 'Noise (kuduthadhu).', 'Expected squared error.'],
        answer: 'Expected error 3.5 = bias² 1 + variance 2 + noise 0.5.' } },
    check: { q: 'Which part of the expected error can NO ensemble reduce?', opts: [['The noise σ²_ε', 'Noise σ²_ε'], ['The bias²', 'Bias²'], ['The variance', 'Variance']], ans: 0,
      why: 'The noise is in the data (measurement error, missing information). It does not depend on the model at all, so neither averaging nor boosting can remove it. It is the floor of the error.', hint: 'Which term has no f̂ in it?',
      tg: { q: 'Expected error-la endha part-a endha ensemble-um korakka mudiyaadhu?', why: 'Noise data-laye irukku (measurement error, missing information). Adhu model-a nambave illa, so averaging-um boosting-um adha remove panna mudiyaadhu. Adhu dhaan error-oda floor.', hint: 'Endha term-la f̂ illa?' } } },

  { k: 'Theory', t: 'Which ensemble reduces which error?', b: `
    <table class="t"><tr><th></th><th>Averaging / bagging (Topics 26, 27)</th><th>Boosting (Topics 28–30)</th></tr>
      <tr><td>Members</td><td>strong, complex, <b>low bias, high variance</b> (deep trees)</td><td>weak, simple, <b>high bias, low variance</b> (stumps, shallow trees)</td></tr>
      <tr><td>Built</td><td>in parallel, independently</td><td>one after another; each fixes the previous mistakes</td></tr>
      <tr><td>Combined by</td><td>plain vote / average</td><td>weighted vote / sum</td></tr>
      <tr><td>Bias</td><td>stays the same (average of equal biases)</td><td><b>goes down</b> with every new member</td></tr>
      <tr><td>Variance</td><td><b>goes down</b>: σ²/n for independent members, ρσ² + (1 − ρ)σ²/n in general</td><td>stays low (can rise if we add too many rounds: overfitting)</td></tr></table>
    <p><b>Averaging keeps the bias:</b> if every member has the same average prediction ${T(R`\bar f`)}, the average of members also has average ${T(R`\bar f`)}: ${T(R`E\big[\tfrac1n \sum_i \hat f_i\big] = \tfrac1n \sum_i E[\hat f_i] = \bar f`)}. So bias² is unchanged. Only the variance term shrinks.</p>
    <p><b>Five-model example again:</b> bias² = 1, variance of one model = 2, noise = 0.5. Averaging 10 independent such models: error = 1 + 2/10 + 0.5 = <b>1.7</b> instead of 3.5. If the models are correlated with ρ = 0.5: 1 + (0.5 × 2 + 0.5 × 2 / 10) + 0.5 = <b>2.6</b>.</p>
    <div class="remember"><b>Choose by diagnosis:</b> training error low but test error high (overfitting, high variance) → bagging / Random Forest. Training error itself high (underfitting, high bias) → boosting.</div>`,
    tb: `
    <table class="t"><tr><th></th><th>Averaging / bagging (Topics 26, 27)</th><th>Boosting (Topics 28–30)</th></tr>
      <tr><td>Members</td><td>strong, complex, <b>low bias, high variance</b> (deep trees)</td><td>weak, simple, <b>high bias, low variance</b> (stumps, shallow trees)</td></tr>
      <tr><td>Epdi kattuvaanga</td><td>parallel-aa, thani thaniyaa</td><td>onnu appuram onnu; ovvonnum munnaadi mistakes-a sari pannum</td></tr>
      <tr><td>Epdi serkkum</td><td>plain vote / average</td><td>weighted vote / sum</td></tr>
      <tr><td>Bias</td><td>same-aa irukkum (equal biases-oda average)</td><td>ovvoru pudhu member-kkum <b>korayum</b></td></tr>
      <tr><td>Variance</td><td><b>korayum</b>: independent members-ku σ²/n, general-aa ρσ² + (1 − ρ)σ²/n</td><td>low-aave irukkum (romba rounds serthaa erum: overfitting)</td></tr></table>
    <p><b>Averaging bias-a maathaadhu:</b> ovvoru member-kkum ore average prediction ${T(R`\bar f`)}-na, members average-kkum average ${T(R`\bar f`)} dhaan: ${T(R`E\big[\tfrac1n \sum_i \hat f_i\big] = \tfrac1n \sum_i E[\hat f_i] = \bar f`)}. So bias² maaradhu. Variance term mattum chinnadhaagum.</p>
    <p><b>Anju model example thirumba:</b> bias² = 1, oru model variance = 2, noise = 0.5. Appadi 10 independent models-a average panna: error = 1 + 2/10 + 0.5 = <b>1.7</b>, 3.5-ku badhila. Models ρ = 0.5-oda correlated-na: 1 + (0.5 × 2 + 0.5 × 2 / 10) + 0.5 = <b>2.6</b>.</p>
    <div class="remember"><b>Diagnosis-padi choose pannunga:</b> training error kammi, test error adhigam (overfitting, high variance) → bagging / Random Forest. Training error-e adhigam (underfitting, high bias) → boosting.</div>`,
    help: { say: 'Averaging cannot move the centre of the dart cloud (bias); it only shrinks the cloud (variance). Boosting moves the centre step by step towards the truth.',
      formula: [[R`E\big[(y - \bar f_n)^2\big] = \text{bias}^2 + \rho\sigma^2 + \tfrac{(1-\rho)\sigma^2}{n} + \sigma_\varepsilon^2`, L2s('error of an average of n models', 'n models average-oda error')]],
      steps: [['One model.', R`1 + 2 + 0.5 = 3.5`], ['Average of 10 independent models (ρ = 0).', R`1 + \tfrac{2}{10} + 0.5 = 1.7`], ['Average of 10 models with ρ = 0.5.', R`1 + (0.5 \times 2 + \tfrac{0.5 \times 2}{10}) + 0.5 = 1 + 1.1 + 0.5 = 2.6`], ['Infinitely many models with ρ = 0.5: the floor.', R`1 + 0.5 \times 2 + 0.5 = 2.5`]],
      answer: '3.5 → 1.7 (10 independent) or 2.6 (ρ = 0.5); bias² 1 and noise 0.5 never change by averaging.',
      tg: { say: 'Averaging dart megam-oda centre-a (bias) nagartha mudiyaadhu; megam-a mattum chinnadhaakkum (variance). Boosting centre-a step by step unmai pakkam nagartthum.',
        steps: ['Oru model.', '10 independent models average (ρ = 0).', 'ρ = 0.5-oda 10 models average.', 'ρ = 0.5-oda kanakkillaadha models: floor.'],
        answer: '3.5 → 1.7 (10 independent) illa 2.6 (ρ = 0.5); bias² 1, noise 0.5 averaging-aal eppovum maaradhu.' } },
    check: { q: 'Your model has training accuracy 62% and test accuracy 60% (both low). Which ensemble is the better first try?', opts: [['Boosting', 'Boosting'], ['Bagging', 'Bagging'], ['Majority vote of 10 copies', '10 copies-oda majority vote']], ans: 0,
      why: 'Low accuracy even on the training data means underfitting: high bias. Averaging keeps the bias, so bagging will not help much. Boosting adds members that correct the errors and lowers the bias.', hint: 'Is this overfitting or underfitting?',
      tg: { q: 'Unga model training accuracy 62%, test accuracy 60% (rendum kammi). Modhalla endha ensemble try pannalaam?', why: 'Training data-laye accuracy kammi na underfitting: high bias. Averaging bias-a maathaadhu, so bagging romba help pannaadhu. Boosting errors-a sari pannura members-a serthu bias-a korakkum.', hint: 'Idhu overfitting-aa underfitting-aa?' } } },

  { k: 'Theory', t: 'Variance of an average of correlated models', b: `
    <div class="fbox big">${T(R`\operatorname{Var}\!\Big(\frac1n \sum_{i=1}^{n} \hat f_i\Big) = \rho\,\sigma^2 + \frac{1-\rho}{n}\,\sigma^2`)}</div>
    <p>${L2s('Each model has variance σ², every pair has correlation ρ. The first part, ρσ², is <b>shared</b> by all models and never averages away; the second part shrinks like 1/n. With ρ = 0 we get the familiar σ²/n; with ρ = 1 (copies) we get σ² (no gain).', 'Ovvoru model-kkum variance σ², ovvoru jodikkum correlation ρ. First part ρσ² ella models-kkum <b>common</b>, average pannaalum pogaadhu; rendaavadhu part 1/n maadhiri chinnadhaagum. ρ = 0-na theriyum σ²/n; ρ = 1 (copies)-na σ² (gain illa).')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the variance of the average as a bar, split into the shared part ρσ² (red) and the part that averages away (blue). <b>Left:</b> the derivation and the cases. <b>Right:</b> the numbers.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> average-oda variance oru bar-aa, common part ρσ² (red), average-la poga kudiya part (blue)-aa pirichu. <b>Left:</b> derivation, cases. <b>Right:</b> numbers.')}</p>
    <div class="anim" data-anim="corr"></div>
    <div class="remember">${L2s('<b>This one formula explains Random Forest (Topic 27).</b> Bagged trees all see similar data and pick the same strong features, so ρ stays high (say 0.6) and the floor 0.6σ² stays high. Random Forest also picks a random subset of features at each split, the trees become less alike (say ρ = 0.3), and the floor drops to 0.3σ².', '<b>Indha oru formula Random Forest (Topic 27)-a explain pannum.</b> Bagged trees ellaam ore maadhiri data paakkum, ore strong features-a edukkum, so ρ adhigamaa (0.6 nu vechukkonga), floor 0.6σ²-um adhigam. Random Forest ovvoru split-layum random features subset-a edukkum, trees kammiyaa ore maadhiri aagum (ρ = 0.3 nu vechukkonga), floor 0.3σ²-ku irangum.')}</div>`,
    derive: { title: 'Deriving ρσ² + (1 − ρ)σ²/n', steps: [
      ['Variance of a constant times something: the constant comes out squared.', R`\operatorname{Var}\!\Big(\frac1n \sum_i \hat f_i\Big) = \frac{1}{n^2}\operatorname{Var}\!\Big(\sum_i \hat f_i\Big)`],
      ['Variance of a sum = sum of all variances + sum of all covariances between different members.', R`\operatorname{Var}\!\Big(\sum_i \hat f_i\Big) = \sum_{i} \operatorname{Var}(\hat f_i) + \sum_{i \ne j} \operatorname{Cov}(\hat f_i, \hat f_j)`],
      ['There are n variances, each σ², and n(n − 1) ordered pairs i ≠ j, each with covariance ρσ (σ) = ρσ².', R`= n\sigma^2 + n(n-1)\rho\sigma^2`],
      ['Divide by n².', R`\frac{n\sigma^2 + n(n-1)\rho\sigma^2}{n^2} = \frac{\sigma^2}{n} + \frac{(n-1)\rho\sigma^2}{n}`],
      ['Rearrange: (n − 1)/n = 1 − 1/n.', R`= \rho\sigma^2 + \frac{\sigma^2}{n} - \frac{\rho\sigma^2}{n} = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n}`],
      ['Limits: n → ∞ leaves the floor ρσ²; ρ = 0 gives σ²/n; ρ = 1 gives σ².', R`\lim_{n\to\infty} = \rho\sigma^2,\quad \rho = 0: \tfrac{\sigma^2}{n},\quad \rho = 1: \sigma^2`]],
      tg: { title: 'ρσ² + (1 − ρ)σ²/n-a derive pannalaam', steps: [
        'Constant × edhaavadhu-oda variance: constant square aagi veliya varum.',
        'Sum-oda variance = ella variances-oda sum + vera vera members naduvula ella covariances-oda sum.',
        'n variances, ovvonnum σ²; i ≠ j aana n(n − 1) ordered pairs, ovvonnukkum covariance ρσ (σ) = ρσ².',
        'n²-aal divide pannunga.',
        'Thirumba arrange pannunga: (n − 1)/n = 1 − 1/n.',
        'Limits: n → ∞-na floor ρσ² mattum; ρ = 0-na σ²/n; ρ = 1-na σ².'] } },
    help: { say: 'Count the terms in the variance of a sum: n variances and n(n − 1) covariances. The covariances grow like n², just like the 1/n² in front, so their share never disappears: that share is ρσ².',
      words: [['Covariance', L2s('how two quantities move together; Cov = ρ·σ·σ', 'rendu quantities serndhu epdi nagarudhu; Cov = ρ·σ·σ')], ['Correlation ρ', L2s('covariance scaled to between −1 and 1; 1 = move exactly together', 'covariance −1 to 1-kulla scale panni; 1 = sariyaa serndhu nagarudhu')]],
      symbols: [[T(R`\sigma^2`), L2s('variance of one model', 'oru model-oda variance'), '1'], [T(R`\rho`), L2s('correlation between two models\' predictions', 'rendu models predictions naduvula correlation'), '0.3'], [T('n'), L2s('number of models averaged', 'average pannura models ennikkai'), '10']],
      steps: [['σ² = 1, ρ = 0.3, n = 10: shared part.', R`\rho\sigma^2 = 0.3`], ['Part that averages away.', R`\tfrac{(1 - 0.3)(1)}{10} = 0.07`], ['Total.', R`0.3 + 0.07 = 0.37`], ['Compare: independent members, and the floor for n → ∞.', R`\tfrac{1}{10} = 0.1,\qquad \rho\sigma^2 = 0.3`]],
      answer: 'Var = 0.37 for ρ = 0.3, n = 10 (0.1 if independent); more models can never take it below 0.3.',
      tg: { say: 'Sum-oda variance-la terms-a ennunga: n variances, n(n − 1) covariances. Covariances n² maadhiri valarum, munnaadi irukura 1/n² maadhiriye, so avanga pangu eppovum pogaadhu: andha pangu dhaan ρσ².',
        steps: ['σ² = 1, ρ = 0.3, n = 10: common part.', 'Average-la poga kudiya part.', 'Mottham.', 'Compare: independent members, n → ∞-ku floor.'],
        answer: 'ρ = 0.3, n = 10-ku Var = 0.37 (independent-na 0.1); evlo models serthaalum 0.3-ku keezha poga mudiyaadhu.' } },
    check: { q: 'σ² = 4, ρ = 0.5. What is the variance of the average of 10 models?', opts: ['2.2', '0.4', '2.0'], ans: 0,
      why: 'ρσ² + (1 − ρ)σ²/n = 0.5 × 4 + 0.5 × 4 / 10 = 2 + 0.2 = 2.2. 0.4 would be the independent case (4 / 10); 2.0 is the floor for infinitely many models.', hint: 'Shared part plus the part divided by n.',
      tg: { q: 'σ² = 4, ρ = 0.5. 10 models average-oda variance enna?', why: 'ρσ² + (1 − ρ)σ²/n = 0.5 × 4 + 0.5 × 4 / 10 = 2 + 0.2 = 2.2. 0.4 independent case (4 / 10); 2.0 kanakkillaadha models-oda floor.', hint: 'Common part + n-aal divide aana part.' } } },

  { k: 'The map', t: 'Four ways to make the members different, and Topics 26–31', b: `
    <table class="t"><tr><th>Way</th><th>Idea</th><th>Example</th></tr>
      <tr><td><b>Different data</b></td><td>train each member on a different random sample of rows</td><td>bagging: bootstrap samples (Topic 26)</td></tr>
      <tr><td><b>Different features</b></td><td>each member (or each split) sees a random subset of columns</td><td>random subspace; Random Forest (Topic 27)</td></tr>
      <tr><td><b>Different algorithms</b></td><td>combine a tree, a kNN, a logistic regression, …</td><td>voting, stacking (Topic 31)</td></tr>
      <tr><td><b>Reweighting</b></td><td>each new member focuses on the examples the earlier ones got wrong</td><td>boosting: AdaBoost, XGBoost, LightGBM (Topics 28–30)</td></tr></table>
    ${MAP_ROWS(true)}
    <div class="remember"><b>Also useful:</b> different random seeds or hyper-parameters (e.g. neural networks started from different random weights), and different output codings. Every method answers one question: <b>how do we get members that are good and still disagree?</b></div>`,
    tb: `
    <table class="t"><tr><th>Vazhi</th><th>Idea</th><th>Example</th></tr>
      <tr><td><b>Vera data</b></td><td>ovvoru member-ayum vera random rows sample-la train pannu</td><td>bagging: bootstrap samples (Topic 26)</td></tr>
      <tr><td><b>Vera features</b></td><td>ovvoru member (illa ovvoru split)-um random columns subset paakkum</td><td>random subspace; Random Forest (Topic 27)</td></tr>
      <tr><td><b>Vera algorithms</b></td><td>tree, kNN, logistic regression, … serthu</td><td>voting, stacking (Topic 31)</td></tr>
      <tr><td><b>Reweighting</b></td><td>ovvoru pudhu member-um munnaadi members thappu panna examples mela gavanam</td><td>boosting: AdaBoost, XGBoost, LightGBM (Topics 28–30)</td></tr></table>
    ${MAP_ROWS(false)}
    <div class="remember"><b>Idhuvum use aagum:</b> vera random seeds illa hyper-parameters (udhaaranam vera random weights-la start aagura neural networks), vera output codings. Ovvoru method-um oru question-ku answer: <b>nalla-aavum irukkanum, aana oththukkaama-vum irukkanum: appadi members-a epdi kidaikka vekkuradhu?</b></div>`,
    help: { say: 'Diversity can be injected at four places: the rows a member sees, the columns it sees, the algorithm it is, and the weights of the examples it learns from. Topics 26–31 are these four ideas made precise.',
      words: [['Bootstrap sample', L2s('n rows drawn at random with replacement from n rows', 'n rows-la irundhu replacement-oda random-aa n rows edukkuradhu')], ['Random subspace', L2s('training on a random subset of the features', 'random features subset-la train pannuradhu')], ['Meta-model', L2s('a model that learns how to combine other models (stacking)', 'matha models-a epdi serkkanum nu kathukkura model (stacking)')]],
      steps: [['Chance that a given row is NOT picked in one draw out of n.', R`1 - \tfrac1n`], ['Not picked in any of the n draws of a bootstrap sample.', R`\big(1 - \tfrac1n\big)^n \approx e^{-1} = 0.368`], ['So each bootstrap sample contains about 63.2% of the distinct rows: the samples differ (Topic 26).', R`1 - 0.368 = 0.632`], ['Random Forest with 16 features usually tries √16 at each split.', R`\sqrt{16} = 4 \text{ features}`]],
      answer: 'Different rows (bagging, ~63.2% distinct rows each), different columns (Random Forest, √d features), different algorithms (stacking), reweighting (boosting).',
      tg: { say: 'Diversity-a naalu idathula kondu varalaam: member paakkura rows, paakkura columns, adhu endha algorithm, adhu kathukkura examples-oda weights. Topics 26–31 indha naalu idea-vum precise-aa.',
        steps: ['Oru draw-la (n-la) oru particular row edukkapadaama irukura chance.', 'Bootstrap sample-oda n draws-la edhulayum edukkapadaama irukka.', 'So ovvoru bootstrap sample-layum kittatthatta 63.2% distinct rows: samples vera vera (Topic 26).', '16 features irukura Random Forest perumbaalum ovvoru split-layum √16 try pannum.'],
        answer: 'Vera rows (bagging, ovvonnulayum ~63.2% distinct rows), vera columns (Random Forest, √d features), vera algorithms (stacking), reweighting (boosting).' } },
    check: { q: 'AdaBoost gives more weight to the examples that the previous models misclassified. Which way of creating diversity is this?', opts: [['Reweighting', 'Reweighting'], ['Different features', 'Vera features'], ['Different algorithms', 'Vera algorithms']], ans: 0,
      why: 'AdaBoost keeps the same kind of model (usually stumps) and the same features, but changes the weights of the training examples before each round, so each new member focuses on different examples.', hint: 'What changes between rounds in AdaBoost?',
      tg: { q: 'AdaBoost munnaadi models thappaa classify panna examples-ku adhiga weight kudukkum. Idhu diversity kondu varura endha vazhi?', why: 'AdaBoost ore maadhiri model (perumbaalum stumps), ore features vechukkum, aana ovvoru round-kkum munnaadi training examples-oda weights-a maatthum, so ovvoru pudhu member-um vera examples mela gavanam seludhum.', hint: 'AdaBoost-la rounds naduvula enna maarudhu?' } } },

  { k: 'Watch out', t: 'Common mistakes with ensembles', b: `
    <table class="t"><tr><th>Mistake</th><th>Why it is wrong</th><th>Do this instead</th></tr>
      <tr><td>"More models always means better."</td><td>Only if p &gt; 0.5 and the errors are diverse. Copies give no gain; members with p &lt; 0.5 make the vote worse.</td><td>Check each member beats chance; make them different.</td></tr>
      <tr><td>Using an even number of voters for hard voting</td><td>Ties (2 vs 2) need a tie-break rule; with n = 4, p = 0.7 a strict majority is right only ${f4(maj(4, 0.7))} &lt; ${f4(maj(3, 0.7))} (n = 3).</td><td>Use an odd n for two classes, or soft voting.</td></tr>
      <tr><td>Writing ${T(R`(1 - p)^k`)} instead of ${T(R`(1 - p)^{n-k}`)}</td><td>k voters are right and <b>n − k</b> are wrong.</td><td>Check: the terms for k = 0 … n must add to 1.</td></tr>
      <tr><td>Starting the sum at k = n/2</td><td>For n = 5 that includes k = 2 (a minority).</td><td>Start at ⌊n/2⌋ + 1 (<code>n // 2 + 1</code>).</td></tr>
      <tr><td>"Averaging reduces bias."</td><td>Averaging only shrinks variance; ${T(R`E[\bar f_n] = \bar f`)}, so bias stays.</td><td>Use boosting for high bias.</td></tr>
      <tr><td>Forgetting ρ: ${T(R`\operatorname{Var} = \sigma^2/n`)} for any models</td><td>True only for independent models; correlated ones have the floor ρσ².</td><td>Use ${T(R`\rho\sigma^2 + (1-\rho)\sigma^2/n`)}.</td></tr>
      <tr><td>Soft voting with models that give poor probabilities</td><td>An over-confident model (always 0.99 / 0.01) dominates the average.</td><td>Use hard voting, or calibrate the probabilities.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Mistake</th><th>Yen thappu</th><th>Idha pannunga</th></tr>
      <tr><td>"Adhiga models na eppovum nallaa."</td><td>p &gt; 0.5, errors diverse-aa irundhaa mattum. Copies gain kudukkaadhu; p &lt; 0.5 members vote-a mosam aakkum.</td><td>Ovvoru member-um chance-a jeyikkudhaa nu check pannunga; avangala vera vera aakkunga.</td></tr>
      <tr><td>Hard voting-ku even number voters</td><td>Ties (2 vs 2)-ku tie-break rule venum; n = 4, p = 0.7-la strict majority correct chance ${f4(maj(4, 0.7))} &lt; ${f4(maj(3, 0.7))} (n = 3).</td><td>Rendu classes-ku odd n, illa soft voting.</td></tr>
      <tr><td>${T(R`(1 - p)^{n-k}`)}-ku badhila ${T(R`(1 - p)^k`)}</td><td>k voters correct, <b>n − k</b> wrong.</td><td>Check: k = 0 … n terms add panna 1 varanum.</td></tr>
      <tr><td>Sum-a k = n/2-la start pannuradhu</td><td>n = 5-ku adhu k = 2 (minority)-a serkkum.</td><td>⌊n/2⌋ + 1-la (<code>n // 2 + 1</code>) start pannunga.</td></tr>
      <tr><td>"Averaging bias-a korakkum."</td><td>Averaging variance-a mattum korakkum; ${T(R`E[\bar f_n] = \bar f`)}, so bias appadiye.</td><td>High bias-ku boosting.</td></tr>
      <tr><td>ρ-a marandhu endha models-kkum ${T(R`\operatorname{Var} = \sigma^2/n`)}</td><td>Independent models-ku mattum unmai; correlated-ku floor ρσ².</td><td>${T(R`\rho\sigma^2 + (1-\rho)\sigma^2/n`)} use pannunga.</td></tr>
      <tr><td>Mosamaana probabilities kudukkura models-oda soft voting</td><td>Over-confident model (eppovum 0.99 / 0.01) average-a dominate pannum.</td><td>Hard voting, illa probabilities-a calibrate pannunga.</td></tr></table>`,
    help: { say: 'Most exam and code errors come from three places: the limits of the Condorcet sum, forgetting the conditions (p > 0.5, independence), and mixing up what averaging can and cannot reduce.',
      steps: [['Check that binomial terms add to 1 (n = 3, p = 0.7).', R`0.027 + 0.189 + 0.441 + 0.343 = 1`], ['Wrong lower limit k = 1 for n = 3 adds a minority term.', R`0.189 + 0.441 + 0.343 = 0.973 \ (\text{wrong})`], ['Even n: n = 4, p = 0.7, strict majority (3 or 4 right).', R`4(0.7)^3(0.3) + 0.7^4 = 0.4116 + 0.2401 = 0.6517`], ['Ties counted as half right.', R`0.6517 + \tfrac12 \times 6(0.7)^2(0.3)^2 = 0.6517 + 0.1323 = 0.784`]],
      answer: 'Terms sum to 1; start at ⌊n/2⌋ + 1; with n = 4 ties must be handled (0.6517 strict, 0.784 with coin-toss ties, the same as n = 3).',
      tg: { say: 'Perumbaalum exam, code errors moonu idathula irundhu varum: Condorcet sum-oda limits, conditions-a marakkuradhu (p > 0.5, independence), averaging edha korakkum edha korakkaadhu nu kozhappam.',
        steps: ['Binomial terms add panna 1 varudhaa nu check (n = 3, p = 0.7).', 'n = 3-ku thappaana lower limit k = 1 minority term-a serkkum.', 'Even n: n = 4, p = 0.7, strict majority (3 illa 4 correct).', 'Ties-a paadhi correct-aa count panna.'],
        answer: 'Terms sum = 1; ⌊n/2⌋ + 1-la start; n = 4-la ties-a handle pannanum (strict 0.6517, coin-toss ties-oda 0.784, n = 3-ku same).' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace majority_accuracy(3, 0.7) line by line', b: `
    <p>${L2s('The function adds the binomial terms of every majority size. Watch <code>need</code>, <code>k</code>, <code>term</code> and <code>total</code> change; they are exactly the numbers of the hand working for three doctors (0.441 + 0.343 = 0.784).', 'Function ovvoru majority size-oda binomial terms-ayum add pannum. <code>need</code>, <code>k</code>, <code>term</code>, <code>total</code> maaradha paarunga; moonu doctors hand working-la vandha adhe numbers (0.441 + 0.343 = 0.784).')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop runs once for every majority size. For n = 3 that is k = 2 and k = 3, so the function adds two terms.',
      steps: [['need = 3 // 2 + 1.', R`1 + 1 = 2`], ['k = 2: comb(3, 2) · 0.7² · 0.3¹.', R`3 \times 0.49 \times 0.3 = 0.441`], ['k = 3: comb(3, 3) · 0.7³ · 0.3⁰.', R`1 \times 0.343 \times 1 = 0.343`], ['Return the total.', R`0.441 + 0.343 = 0.784`]],
      answer: 'majority_accuracy(3, 0.7) = 0.784.',
      tg: { say: 'Loop ovvoru majority size-kkum oru thadava odum. n = 3-ku adhu k = 2, k = 3, so function rendu terms add pannum.',
        steps: ['need = 3 // 2 + 1.', 'k = 2: comb(3, 2) · 0.7² · 0.3¹.', 'k = 3: comb(3, 3) · 0.7³ · 0.3⁰.', 'Total-a return pannu.'],
        answer: 'majority_accuracy(3, 0.7) = 0.784.' } },
    check: { q: 'In <code>majority_accuracy(5, 0.6)</code>, how many times does the loop body run?', opts: ['3', '5', '2'], ans: 0,
      why: 'need = 5 // 2 + 1 = 3 and range(3, 6) gives k = 3, 4, 5: three terms (0.3456 + 0.2592 + 0.07776 = 0.6826).', hint: 'List the values of range(need, n + 1).',
      tg: { q: '<code>majority_accuracy(5, 0.6)</code>-la loop body evlo thadava odum?', why: 'need = 5 // 2 + 1 = 3, range(3, 6) k = 3, 4, 5 kudukkum: moonu terms (0.3456 + 0.2592 + 0.07776 = 0.6826).', hint: 'range(need, n + 1)-oda values-a list pannunga.' } } },

  { k: 'In a library', t: 'Voting in scikit-learn: VotingClassifier', b: `
    <pre class="cb">from sklearn.ensemble import VotingClassifier
members = [("logreg", LogisticRegression()),
           ("tree", DecisionTreeClassifier(max_depth=4, random_state=0)),
           ("knn", KNeighborsClassifier(n_neighbors=7))]
vote = VotingClassifier(estimators=members, voting="soft")   # or "hard"
vote.fit(X_train, y_train)
vote.score(X_test, y_test)</pre>
    <table class="t"><tr><th>Model (two-moons data, 120 test points)</th><th>Test accuracy</th><th>Mistakes</th></tr>
      <tr><td>Logistic regression</td><td>0.8750</td><td>15</td></tr><tr><td>Decision tree (depth 4)</td><td>0.8917</td><td>13</td></tr><tr><td>kNN (k = 7)</td><td>0.8917</td><td>13</td></tr>
      <tr><td><b>Hard vote</b></td><td><b>0.9000</b></td><td>12</td></tr><tr><td><b>Soft vote</b></td><td><b>0.9000</b></td><td>12</td></tr></table>
    <ul class="pts"><li>The three members are <b>different algorithms</b> (a line, boxes, neighbours), so their mistakes differ: 8 test points have exactly one member wrong (the vote fixes them) and 12 have two or three wrong.</li>
      <li>The vote beats every member here. That is not guaranteed: on 20 different train/test splits of this data the hard vote was at least as good as the best member in 16, and always better than the average member. The real benefit: you get close to the best model <b>without knowing in advance which one it is</b>.</li>
      <li><code>voting="soft"</code> needs <code>predict_proba</code> in every member (for <code>SVC</code> set <code>probability=True</code>). <code>weights=[2, 1, 1]</code> gives weighted voting.</li></ul>`,
    tb: `
    <pre class="cb">from sklearn.ensemble import VotingClassifier
members = [("logreg", LogisticRegression()),
           ("tree", DecisionTreeClassifier(max_depth=4, random_state=0)),
           ("knn", KNeighborsClassifier(n_neighbors=7))]
vote = VotingClassifier(estimators=members, voting="soft")   # illa "hard"
vote.fit(X_train, y_train)
vote.score(X_test, y_test)</pre>
    <table class="t"><tr><th>Model (two-moons data, 120 test points)</th><th>Test accuracy</th><th>Mistakes</th></tr>
      <tr><td>Logistic regression</td><td>0.8750</td><td>15</td></tr><tr><td>Decision tree (depth 4)</td><td>0.8917</td><td>13</td></tr><tr><td>kNN (k = 7)</td><td>0.8917</td><td>13</td></tr>
      <tr><td><b>Hard vote</b></td><td><b>0.9000</b></td><td>12</td></tr><tr><td><b>Soft vote</b></td><td><b>0.9000</b></td><td>12</td></tr></table>
    <ul class="pts"><li>Moonu members-um <b>vera vera algorithms</b> (line, boxes, neighbours), so avanga mistakes vera vera: 8 test points-la sariyaa oru member mattum wrong (vote adha sari pannum), 12-la rendu illa moonu wrong.</li>
      <li>Inga vote ovvoru member-ayum jeyikkudhu. Adhu guarantee illa: indha data-voda 20 vera train/test splits-la hard vote 16-la best member alavukku illa adhukku mela irundhuchu, eppovum average member-a vida nallaa irundhuchu. Unmaiyaana nanmai: <b>endha model best nu munnaadiye theriyaama</b> best-ku kitta poidalaam.</li>
      <li><code>voting="soft"</code>-ku ovvoru member-layum <code>predict_proba</code> venum (<code>SVC</code>-ku <code>probability=True</code>). <code>weights=[2, 1, 1]</code> weighted voting kudukkum.</li></ul>`,
    help: { say: 'VotingClassifier trains every member on the same data and combines them with the rule you choose. The accuracies are counts of right answers out of 120 test points.',
      steps: [['Logistic regression: 15 mistakes.', R`1 - \tfrac{15}{120} = 0.875`], ['Tree and kNN: 13 mistakes each.', R`1 - \tfrac{13}{120} = 0.8917`], ['Hard vote: wrong only where 2 or 3 members are wrong.', R`1 - \tfrac{12}{120} = 0.9`], ['Points fixed by the vote (exactly one member wrong).', R`8`]],
      answer: 'Members 0.875, 0.8917, 0.8917; hard and soft vote 0.9 (12 mistakes).',
      tg: { say: 'VotingClassifier ovvoru member-ayum ore data-la train panni, neenga choose panna rule-aal serkkum. Accuracies = 120 test points-la correct answers.',
        steps: ['Logistic regression: 15 mistakes.', 'Tree, kNN: ovvonnukkum 13 mistakes.', 'Hard vote: 2 illa 3 members wrong-aa irukura idathula mattum wrong.', 'Vote sari panna points (sariyaa oru member wrong).'],
        answer: 'Members 0.875, 0.8917, 0.8917; hard, soft vote 0.9 (12 mistakes).' } } },
];

/* ---------- Maths lab ---------- */
const zoneP = p => p < 0.5 ? 'bad' : p < 0.55 ? 'mid' : 'ok';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const MATHLAB = [
  { t: 'Condorcet explorer: p and n', tag: 'Majority voting',
    intro: { word: 'Majority-vote accuracy (Condorcet)', plain: 'n independent voters, each right with chance p. The number who are right, K, follows a binomial distribution. The team is right when K is more than half of n.',
      maths: `${T(R`P(K = k) = \binom{n}{k} p^k (1-p)^{n-k}`)}, ${T(R`P_{\text{ens}} = \sum_{k > n/2} P(K = k)`)}. For ${T(R`p > \tfrac12`)}, ${T(R`P_{\text{ens}} \to 1`)}; for ${T(R`p < \tfrac12`)}, ${T(R`P_{\text{ens}} \to 0`)}.`,
      ml: 'This is the best case for a voting ensemble: members of equal accuracy whose mistakes are independent. Real members are correlated, so real gains are smaller, but the direction is the same.',
      eg: 'p = 0.7: n = 1 → 0.700, n = 3 → 0.784, n = 5 → 0.837, n = 21 → 0.974. p = 0.4: n = 21 → 0.174.',
      tg: { plain: 'n independent voters, ovvoruthar-um p chance-la correct. Correct-aa irukuravanga ennikkai K binomial distribution-a follow pannum. K, n-la paadhikku mela irundhaa team correct.',
        maths: `${T(R`P(K = k) = \binom{n}{k} p^k (1-p)^{n-k}`)}, ${T(R`P_{\text{ens}} = \sum_{k > n/2} P(K = k)`)}. ${T(R`p > \tfrac12`)}-na ${T(R`P_{\text{ens}} \to 1`)}; ${T(R`p < \tfrac12`)}-na ${T(R`P_{\text{ens}} \to 0`)}.`,
        ml: 'Voting ensemble-ku idhu best case: ore accuracy, independent mistakes irukura members. Real members correlated, so real gain kammi, aana direction same.',
        eg: 'p = 0.7: n = 1 → 0.700, n = 3 → 0.784, n = 5 → 0.837, n = 21 → 0.974. p = 0.4: n = 21 → 0.174.' } },
    say: 'Move <b>p</b> (accuracy of one voter) and <b>n</b> (number of voters, odd). Each bar is P(K = k); green bars are majorities and their total is the ensemble accuracy. Watch what happens when p goes below 0.5. Then take the tour.',
    say_tg: '<b>p</b> (oru voter accuracy), <b>n</b> (voters ennikkai, odd)-a nagatthunga. Ovvoru bar-um P(K = k); green bars majorities, avanga mottham = ensemble accuracy. p 0.5-ku keezha pona enna aagudhu nu paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('p ≥ 0.55: more voters clearly help', 'p ≥ 0.55: adhiga voters nallaave help pannum')}</span><span class="z-mid">⚠ ${L2('0.5 ≤ p < 0.55: almost a coin, tiny gain', '0.5 ≤ p < 0.55: kittatthatta coin, romba chinna gain')}</span><span class="z-bad">❌ ${L2('p < 0.5: voting makes it worse', 'p < 0.5: voting innum mosam aakkum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Ensemble accuracy for this p (impact table)', 'Indha p-ku ensemble accuracy (impact table)')}</div><div class="imp"></div>`;
      let p = 0.7, n = 5;
      const opts = (n_, p_) => { const ks = Array.from({ length: n_ + 1 }, (_, k) => k), vals = ks.map(k => pmf(n_, p_, k)), top = Math.max(...vals) * 1.25 || 1, w = Math.max(2, Math.min(28, 360 / (n_ + 1)));
        return { x: [-0.5, n_ + 0.5], y: [0, top], segs: ks.map(k => ({ x1: k, y1: 0, x2: k, y2: vals[k], color: k > n_ / 2 ? '#0f766e' : '#c9403a', width: w })), bands: [{ x1: -0.5, x2: n_ / 2, color: '#c9403a', label: '❌ majority wrong' }, { x1: n_ / 2, x2: n_ + 0.5, color: '#0f766e', label: '✅ majority right' }], vlines: [{ x: n_ / 2, label: `n/2 = ${n_ / 2}` }], points: [] }; };
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'k = number of voters who are right', ylabel: 'P(K = k)' }, opts(n, p)));
      const go = () => {
        const acc = maj(n, p), z = zoneP(p), need = Math.floor(n / 2) + 1;
        pl.draw(opts(n, p));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>p = ${f2(p)}, n = ${n}</b>: the majority is right ${pct(acc)} of the time, against ${pct(p)} for one voter (gain ${f3(acc - p)}).`, `✅ <b>p = ${f2(p)}, n = ${n}</b>: majority ${pct(acc)} correct, oru voter ${pct(p)} (gain ${f3(acc - p)}).`)
          : z === 'mid' ? L2(`⚠ <b>p = ${f2(p)}</b>: each voter is almost a coin. The majority gives ${pct(acc)}: the gain (${f3(acc - p)}) needs very many voters.`, `⚠ <b>p = ${f2(p)}</b>: ovvoru voter-um kittatthatta coin. Majority ${pct(acc)}: gain (${f3(acc - p)})-ku romba voters venum.`)
          : L2(`❌ <b>p = ${f2(p)} &lt; 0.5</b>: most voters are usually wrong, so the majority is right only ${pct(acc)} of the time, <b>worse</b> than one voter (${pct(p)}). More voters → closer to 0.`, `❌ <b>p = ${f2(p)} &lt; 0.5</b>: perumbaalum voters wrong, so majority ${pct(acc)} mattum correct, oru voter-a (${pct(p)}) vida <b>mosam</b>. Adhiga voters → 0-ku kitta.`)}</div>`;
        const terms = []; for (let k = need; k <= n; k++) terms.push(k);
        const show = terms.length <= 4;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P<sub>ens</sub> = ${f4(acc)}</div>${tex(`P_{\\text{ens}} = \\sum_{k=${need}}^{${n}} \\binom{${n}}{k} (${f2(p)})^k (${f2(1 - p)})^{${n} - k}`)}${show ? tex(terms.map(k => `${comb(n, k)}(${f2(p)})^{${k}}(${f2(1 - p)})^{${n - k}}`).join(' + ')) + tex(terms.map(k => f5(pmf(n, p, k))).join(' + ') + ` = ${f5(acc)}`) : `<p class="stepinfo">${L2(`${terms.length} terms (k = ${need} … ${n}); the largest is k = ${Math.round(n * p)} with ${f4(pmf(n, p, Math.min(n, Math.max(0, Math.round(n * p)))))}.`, `${terms.length} terms (k = ${need} … ${n}); periyadhu k = ${Math.round(n * p)}, value ${f4(pmf(n, p, Math.min(n, Math.max(0, Math.round(n * p)))))}.`)}</p>`}${tex(`E[K] = np = ${f2(n * p)}`)}`;
        const ROWS = [...new Set([1, 3, 5, 11, 21, 51, n])].sort((a, b) => a - b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>${L2('majority needs', 'majority-ku venum')}</th><th>P<sub>ens</sub></th><th>${L2('gain over one voter', 'oru voter-a vida gain')}</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${r === n ? 'cur' : ''}"><td>${r}</td><td>≥ ${Math.floor(r / 2) + 1}</td><td>${f4(maj(r, p))}</td><td>${(maj(r, p) - p >= 0 ? '+' : '') + f4(maj(r, p) - p)}</td><td>${ZI[z]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p (one voter)', min: 0.3, max: 0.95, step: 0.01, value: p, fmt: v => v.toFixed(2), onInput: v => { p = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'n (voters)', min: 1, max: 51, step: 2, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One voter, p = 0.7.</b> Two bars: wrong (0.3) and right (0.7). Accuracy 0.7.', '<b>1 · Oru voter, p = 0.7.</b> Rendu bars: wrong (0.3), correct (0.7). Accuracy 0.7.'), tex: R`P_{\text{ens}}(1, 0.7) = 0.7`, draw: opts(1, 0.7) },
        { t: L2('<b>2 · Three voters.</b> Majority = 2 or 3 right: 0.441 + 0.343.', '<b>2 · Moonu voters.</b> Majority = 2 illa 3 correct: 0.441 + 0.343.'), tex: R`P_{\text{ens}}(3, 0.7) = 0.784`, draw: opts(3, 0.7) },
        { t: L2('<b>3 · Five voters.</b> Green bars 3, 4, 5 add to 0.837.', '<b>3 · Anju voters.</b> Green bars 3, 4, 5 serthu 0.837.'), tex: R`0.3087 + 0.36015 + 0.16807 = 0.83692`, draw: opts(5, 0.7) },
        { t: L2('<b>4 · Twenty-one voters.</b> The bars pile up around np = 14.7, far to the right of 10.5: almost all the probability is green.', '<b>4 · 21 voters.</b> Bars np = 14.7-a sutthi kuvinjirukku, 10.5-ku romba valadhu pakkam: kittatthatta ella probability-um green.'), tex: R`P_{\text{ens}}(21, 0.7) = 0.9736`, draw: opts(21, 0.7) },
        { t: L2('<b>5 · Now p = 0.4.</b> The pile sits around np = 8.4, left of 10.5: the majority is usually wrong.', '<b>5 · Ippo p = 0.4.</b> Kuvial np = 8.4-a sutthi, 10.5-ku idadhu pakkam: majority perumbaalum wrong.'), tex: R`P_{\text{ens}}(21, 0.4) = 0.1744 < 0.4`, draw: opts(21, 0.4) },
      ], { title: L2('How the binomial bars decide the vote', 'Binomial bars vote-a epdi mudivu pannudhu'), onEnd: go });
    } },

  { t: 'Correlation ρ: variance of an average', tag: 'Why diversity matters',
    intro: { word: 'Correlation between members (ρ)', plain: 'ρ says how much two models move together. ρ = 1: copies (they rise and fall together). ρ = 0: unrelated. Averaging removes only the part of the error that is not shared.',
      maths: `${T(R`\operatorname{Var}(\bar f_n) = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n}`)}; floor ${T(R`\lim_{n \to \infty} = \rho\sigma^2`)}.`,
      ml: 'Bagged trees are strongly correlated; Random Forest picks random features at each split to lower ρ, which lowers the floor. In practice ρ for random-forest trees is often between 0.2 and 0.5.',
      eg: 'σ² = 1, n = 10: ρ = 0 → 0.10, ρ = 0.3 → 0.37, ρ = 0.7 → 0.73, ρ = 1 → 1.00.',
      tg: { plain: 'Rendu models evlo serndhu nagarudhu nu ρ sollum. ρ = 1: copies (serndhu erum, serndhu irangum). ρ = 0: sambandham illa. Averaging, error-la share aagaadha part-a mattum remove pannum.',
        maths: `${T(R`\operatorname{Var}(\bar f_n) = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n}`)}; floor ${T(R`\lim_{n \to \infty} = \rho\sigma^2`)}.`,
        ml: 'Bagged trees romba correlated; Random Forest ovvoru split-layum random features edutthu ρ-a korakkum, adhu floor-a korakkum. Practice-la random-forest trees-ku ρ perumbaalum 0.2 to 0.5.',
        eg: 'σ² = 1, n = 10: ρ = 0 → 0.10, ρ = 0.3 → 0.37, ρ = 0.7 → 0.73, ρ = 1 → 1.00.' } },
    say: 'Move <b>ρ</b> and <b>n</b>. The curve is the variance of the average (one model = 1) as n grows; the dashed line is the floor ρ that no number of models can beat. The coloured bands mark how good that floor is. Then take the tour.',
    say_tg: '<b>ρ</b>, <b>n</b>-a nagatthunga. Curve = n valara valara average-oda variance (oru model = 1); dashed line = endha ennikkai models-um jeyikka mudiyaadha floor ρ. Coloured bands andha floor evlo nallaa nu kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ρ ≤ 0.3: diverse members, big gain', 'ρ ≤ 0.3: diverse members, periya gain')}</span><span class="z-mid">⚠ ${L2('0.3 < ρ ≤ 0.7: some gain, a high floor', '0.3 < ρ ≤ 0.7: konjam gain, uyaramaana floor')}</span><span class="z-bad">❌ ${L2('ρ > 0.7: almost copies, little gain', 'ρ > 0.7: kittatthatta copies, gain kammi')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Variance of the average for this n (impact table)', 'Indha n-ku average-oda variance (impact table)')}</div><div class="imp"></div>`;
      let rho = 0.3, n = 10;
      const HB = [{ y1: 0, y2: 0.3, color: '#0f766e', label: '✅' }, { y1: 0.3, y2: 0.7, color: '#d97706', label: '⚠' }, { y1: 0.7, y2: 1.08, color: '#c9403a', label: '❌' }];
      const opts = (r, m) => ({ x: [1, 50], y: [0, 1.08], hbands: HB, fns: [{ f: x => avgVar(1, r, x), color: '#2e44b8', width: 3 }, { f: x => avgVar(1, 0, x), color: '#98a2b3', width: 1.5, dash: true }], hlines: [{ y: r, color: '#c9403a', label: `floor ρσ² = ${f2(r)}` }], points: [{ x: m, y: avgVar(1, r, m), label: f3(avgVar(1, r, m)) }], vlines: [] });
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'n = number of models averaged', ylabel: 'Var(average) ÷ σ²' }, opts(rho, n)));
      const go = () => {
        const v = avgVar(1, rho, n), z = rho <= 0.3 ? 'ok' : rho <= 0.7 ? 'mid' : 'bad';
        pl.draw(opts(rho, n));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>ρ = ${f2(rho)}</b>: averaging ${n} models leaves ${pct(v)} of one model's variance; the floor is only ${pct(rho)}.`, `✅ <b>ρ = ${f2(rho)}</b>: ${n} models average panna oru model variance-la ${pct(v)} mattum meedhi; floor ${pct(rho)} mattum.`)
          : z === 'mid' ? L2(`⚠ <b>ρ = ${f2(rho)}</b>: ${n} models leave ${pct(v)}. Even infinitely many cannot go below ${pct(rho)}: make the members more different (random features, different data).`, `⚠ <b>ρ = ${f2(rho)}</b>: ${n} models ${pct(v)} meedhi vekkum. Kanakkillaama serthaalum ${pct(rho)}-ku keezha poga mudiyaadhu: members-a innum vera vera aakkunga (random features, vera data).`)
          : L2(`❌ <b>ρ = ${f2(rho)}</b>: the members are almost copies. ${n} models still leave ${pct(v)} of the variance: averaging is nearly useless.`, `❌ <b>ρ = ${f2(rho)}</b>: members kittatthatta copies. ${n} models-um ${pct(v)} variance meedhi vekkum: averaging kittatthatta useless.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">Var = ${f4(v)} σ²</div>${tex(`\\rho\\sigma^2 + \\frac{(1-\\rho)\\sigma^2}{n} = ${f2(rho)} + \\frac{${f2(1 - rho)}}{${n}} = ${f2(rho)} + ${f4((1 - rho) / n)} = ${f4(v)}`)}${tex(`\\text{independent: } \\tfrac{1}{${n}} = ${f4(1 / n)},\\quad \\text{floor: } ${f2(rho)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ρ</th><th>${L2('one model', 'oru model')}</th><th>n = ${n}</th><th>n = 100</th><th>n → ∞</th><th>zone</th></tr>${[...new Set([0, 0.1, 0.3, 0.5, 0.7, 1, Math.round(rho * 100) / 100])].sort((a, b) => a - b).map(r => `<tr class="${Math.abs(r - rho) < 1e-9 ? 'cur' : ''}"><td>${f2(r)}</td><td>1</td><td>${f4(avgVar(1, r, n))}</td><td>${f4(avgVar(1, r, 100))}</td><td>${f2(r)}</td><td>${r <= 0.3 ? '✅' : r <= 0.7 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'ρ (correlation)', min: 0, max: 1, step: 0.05, value: rho, fmt: v => v.toFixed(2), onInput: v => { rho = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'n (models)', min: 1, max: 50, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Independent members (ρ = 0).</b> The variance falls like 1/n all the way to 0.', '<b>1 · Independent members (ρ = 0).</b> Variance 1/n maadhiri 0 varaikkum irangum.'), tex: R`\operatorname{Var} = \tfrac{\sigma^2}{n},\quad n = 10: 0.1`, draw: opts(0, 10) },
        { t: L2('<b>2 · Copies (ρ = 1).</b> A flat line at 1: averaging copies changes nothing.', '<b>2 · Copies (ρ = 1).</b> 1-la flat line: copies-a average panna onnum maaradhu.'), tex: R`\rho = 1: \operatorname{Var} = \sigma^2`, draw: opts(1, 10) },
        { t: L2('<b>3 · Bagged trees (say ρ = 0.6).</b> 50 trees leave 0.608: the floor 0.6 is close.', '<b>3 · Bagged trees (ρ = 0.6 nu vechukkonga).</b> 50 trees 0.608 meedhi vekkum: floor 0.6 kitta.'), tex: R`0.6 + \tfrac{0.4}{50} = 0.608`, draw: opts(0.6, 50) },
        { t: L2('<b>4 · Random Forest (say ρ = 0.3).</b> Random features make the trees less alike: 50 trees leave 0.314. Same number of trees, half the variance.', '<b>4 · Random Forest (ρ = 0.3 nu vechukkonga).</b> Random features trees-a kammiyaa ore maadhiri aakkum: 50 trees 0.314 meedhi. Ore ennikkai trees, paadhi variance.'), tex: R`0.3 + \tfrac{0.7}{50} = 0.314`, draw: opts(0.3, 50) },
      ], { title: L2('How correlation sets the floor', 'Correlation floor-a epdi fix pannudhu'), onEnd: go });
    } },

  { t: 'Bias–variance dartboard', tag: 'Bias and variance',
    intro: { word: 'Bias–variance decomposition', plain: 'Throw darts = train a model on a new sample and predict. Bias: the average dart misses the centre. Variance: the darts are scattered. Noise: the target itself wobbles. Expected error = bias² + variance + noise.',
      maths: `${T(R`E[(y - \hat f)^2] = b^2 + s^2 + \sigma_\varepsilon^2`)}; averaging m independent models gives ${T(R`b^2 + \tfrac{s^2}{m} + \sigma_\varepsilon^2`)}.`,
      ml: 'Bagging and Random Forest shrink the scatter (variance) by averaging; boosting moves the average dart towards the centre (bias). Noise stays.',
      eg: 'Bias 1, spread s = 1.4 (s² = 1.96), noise 0.25: one model → 3.21; average of 10 → 1.446.',
      tg: { plain: 'Dart veesuradhu = pudhu sample-la model-a train panni predict pannuradhu. Bias: average dart centre-a miss pannum. Variance: darts parandhu irukkum. Noise: target-e aadum. Expected error = bias² + variance + noise.',
        maths: `${T(R`E[(y - \hat f)^2] = b^2 + s^2 + \sigma_\varepsilon^2`)}; m independent models average panna ${T(R`b^2 + \tfrac{s^2}{m} + \sigma_\varepsilon^2`)}.`,
        ml: 'Bagging, Random Forest average panni scatter-a (variance) korakkum; boosting average dart-a centre pakkam nagartthum (bias). Noise appadiye irukkum.',
        eg: 'Bias 1, spread s = 1.4 (s² = 1.96), noise 0.25: oru model → 3.21; 10-oda average → 1.446.' } },
    say: 'Move <b>bias</b>, <b>spread</b> (the standard deviation s of one model) and <b>m</b> (how many independent models are averaged per dart). Green dot = truth, orange = average dart, blue = darts. The numbers split the error into its three parts. Then take the tour.',
    say_tg: '<b>bias</b>, <b>spread</b> (oru model-oda standard deviation s), <b>m</b> (ovvoru dart-kkum evlo independent models average)-a nagatthunga. Green dot = unmai, orange = average dart, blue = darts. Numbers error-a moonu parts-aa pirikkum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('expected error ≤ 1', 'expected error ≤ 1')}</span><span class="z-mid">⚠ ${L2('1 to 3', '1 to 3')}</span><span class="z-bad">❌ ${L2('above 3', '3-ku mela')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('The four classic cases (impact table)', 'Naalu classic cases (impact table)')}</div><div class="imp"></div>`;
      const NOISE = 0.25;
      let b = 1, s = 1.4, m = 1;
      const ring = r => [{ f: x => Math.sqrt(r * r - x * x), color: '#98a2b3', width: 1 }, { f: x => -Math.sqrt(r * r - x * x), color: '#98a2b3', width: 1 }];
      const opts = (b_, s_, m_) => { const se = s_ / Math.sqrt(m_) / 0.6; return { x: [-4, 4], y: [-4, 4], fns: [1, 2, 3].flatMap(ring), points: DARTS.map(([dx, dy]) => ({ x: Math.max(-3.9, Math.min(3.9, b_ + dx * se)), y: Math.max(-3.9, Math.min(3.9, dy * se)), color: '#2e44b8', r: 4 })).concat([{ x: 0, y: 0, color: '#0f766e', r: 7, label: 'truth' }, { x: b_, y: 0, color: '#d97706', r: 7, label: 'average', left: b_ < 0.5 }]) }; };
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'prediction error along x', ylabel: 'along y', w: 460, h: 460 }, opts(b, s, m)));
      const err = (b_, s_, m_) => b_ * b_ + s_ * s_ / m_ + NOISE;
      const go = () => {
        const e = err(b, s, m), z = e <= 1 ? 'ok' : e <= 3 ? 'mid' : 'bad', B2 = b * b, V = s * s / m;
        pl.draw(opts(b, s, m));
        const fix = B2 > V ? L2('Bias is the bigger part: averaging will not help; use <b>boosting</b> (or a more flexible model).', 'Bias dhaan periya part: averaging help pannaadhu; <b>boosting</b> use pannunga (illa innum flexible model).') : L2('Variance is the bigger part: <b>average</b> more independent models (bagging, Random Forest).', 'Variance dhaan periya part: innum independent models-a <b>average</b> pannunga (bagging, Random Forest).');
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${ZI[z]} ${L2(`Expected error <b>${f3(e)}</b> = bias² ${f3(B2)} + variance ${f3(V)} + noise ${f2(NOISE)}.`, `Expected error <b>${f3(e)}</b> = bias² ${f3(B2)} + variance ${f3(V)} + noise ${f2(NOISE)}.`)} ${fix}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">E[(y − f̂)²] = ${f3(e)}</div>${tex(`b^2 + \\frac{s^2}{m} + \\sigma_\\varepsilon^2 = ${f2(b)}^2 + \\frac{${f2(s)}^2}{${m}} + ${f2(NOISE)} = ${f3(B2)} + ${f3(V)} + ${f2(NOISE)} = ${f3(e)}`)}<p class="stepinfo">${L2(`Averaging ${m} model${m > 1 ? 's' : ''} divides the variance by ${m} but leaves bias² = ${f3(B2)} and noise ${f2(NOISE)} unchanged.`, `${m} models average panna variance ${m}-aal divide aagum, aana bias² = ${f3(B2)}, noise ${f2(NOISE)} maaradhu.`)}</p>`;
        const CASES = [[L2('low bias, low variance', 'low bias, low variance'), 0.2, 0.4], [L2('low bias, high variance (deep tree)', 'low bias, high variance (deep tree)'), 0.2, 2], [L2('high bias, low variance (stump)', 'high bias, low variance (stump)'), 2, 0.4], [L2('high bias, high variance', 'high bias, high variance'), 2, 2], [L2('your setting', 'unga setting'), b, s]];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('case', 'case')}</th><th>bias b</th><th>s</th><th>${L2('one model', 'oru model')}</th><th>${L2(`average of ${m}`, `${m}-oda average`)}</th><th>${L2('average of 25', '25-oda average')}</th><th>zone (m = ${m})</th></tr>${CASES.map(([nm, bb, ss], i) => { const ee = err(bb, ss, m); return `<tr class="${i === 4 ? 'cur' : ''}"><td>${nm}</td><td>${f2(bb)}</td><td>${f2(ss)}</td><td>${f3(err(bb, ss, 1))}</td><td>${f3(ee)}</td><td>${f3(err(bb, ss, 25))}</td><td>${ZI[ee <= 1 ? 'ok' : ee <= 3 ? 'mid' : 'bad']}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'bias b', min: 0, max: 3, step: 0.1, value: b, fmt: v => v.toFixed(1), onInput: v => { b = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'spread s', min: 0.1, max: 3, step: 0.1, value: s, fmt: v => v.toFixed(1), onInput: v => { s = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'm (models averaged)', min: 1, max: 25, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A deep tree:</b> centred (bias 0.2) but scattered (s = 2). Error 4.29, almost all variance.', '<b>1 · Deep tree:</b> centre-la (bias 0.2) aana parandhu (s = 2). Error 4.29, kittatthatta ellaam variance.'), tex: R`0.04 + 4 + 0.25 = 4.29`, draw: opts(0.2, 2, 1) },
        { t: L2('<b>2 · Average 25 such trees (bagging, independent).</b> The cloud shrinks 5 times in width; error 0.45.', '<b>2 · Appadi 25 trees average (bagging, independent).</b> Megam agalam 5 madangu chinnadhaagum; error 0.45.'), tex: R`0.04 + \tfrac{4}{25} + 0.25 = 0.45`, draw: opts(0.2, 2, 25) },
        { t: L2('<b>3 · A stump:</b> tight (s = 0.4) but off-centre (bias 2). Error 4.41, almost all bias.', '<b>3 · Stump:</b> nerukkamaa (s = 0.4) aana centre-la illa (bias 2). Error 4.41, kittatthatta ellaam bias.'), tex: R`4 + 0.16 + 0.25 = 4.41`, draw: opts(2, 0.4, 1) },
        { t: L2('<b>4 · Averaging 25 stumps does not help:</b> the cloud is already tight; the centre stays at 2. Error 4.256. This is why boosting, not bagging, is used for stumps.', '<b>4 · 25 stumps average panna help illa:</b> megam already nerukkam; centre 2-laye. Error 4.256. Adhanaala dhaan stumps-ku bagging illa, boosting.'), tex: R`4 + \tfrac{0.16}{25} + 0.25 = 4.2564`, draw: opts(2, 0.4, 25) },
      ], { title: L2('Which error does averaging remove?', 'Averaging endha error-a remove pannum?'), onEnd: go });
    } },

  { t: 'Voting simulator', tag: 'Simulation',
    intro: { word: 'Simulating a voting ensemble', plain: 'The computer plays 600 test questions. Each voter is right with chance p. With chance c the voters share one answer (they make the same mistake); otherwise they decide on their own. We count how often the majority is right.',
      maths: `${T(R`P_{\text{ens}} = c\,p + (1 - c)\sum_{k > n/2} \binom{n}{k} p^k (1-p)^{n-k}`)}: with chance c the vote is just one voter; otherwise Condorcet.`,
      ml: 'c plays the role of correlation: c = 0 is perfectly diverse members, c = 1 is copies. Simulation is how we check a formula, and how we study ensembles when no formula exists.',
      eg: 'n = 5, p = 0.7: c = 0 → 0.837, c = 0.5 → 0.768, c = 1 → 0.700.',
      tg: { plain: 'Computer 600 test questions vilaiyaadum. Ovvoru voter-um p chance-la correct. c chance-la voters ore answer share pannuvaanga (ore mistake); illa-na thani thaniyaa decide pannuvaanga. Majority evlo thadava correct nu ennurom.',
        maths: `${T(R`P_{\text{ens}} = c\,p + (1 - c)\sum_{k > n/2} \binom{n}{k} p^k (1-p)^{n-k}`)}: c chance-la vote = oru voter; illa-na Condorcet.`,
        ml: 'c correlation maadhiri: c = 0 perfectly diverse members, c = 1 copies. Formula-va check panna simulation; formula illaadha idathula ensembles-a study panna-um simulation.',
        eg: 'n = 5, p = 0.7: c = 0 → 0.837, c = 0.5 → 0.768, c = 1 → 0.700.' } },
    say: 'Move <b>n</b>, <b>p</b> and <b>c</b> (share of questions where all voters copy one answer). Teal line = the formula for every odd n, blue dots = the simulation (600 questions, fixed seed), dashed line = one voter. The table compares several c.',
    say_tg: '<b>n</b>, <b>p</b>, <b>c</b> (ella voters-um oru answer-a copy pannura questions pangu)-a nagatthunga. Teal line = ovvoru odd n-kkum formula, blue dots = simulation (600 questions, fixed seed), dashed line = oru voter. Table pala c-a compare pannum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain over one voter > 0.05', 'oru voter-a vida gain > 0.05')}</span><span class="z-mid">⚠ ${L2('gain between 0 and 0.05', 'gain 0 to 0.05')}</span><span class="z-bad">❌ ${L2('no gain or a loss', 'gain illa illa nashtam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Effect of shared mistakes c at this n and p (impact table)', 'Indha n, p-la shared mistakes c-oda effect (impact table)')}</div><div class="imp"></div>`;
      let n = 5, p = 0.7, c = 0;
      const Q = 600, NS = Array.from({ length: 26 }, (_, i) => 2 * i + 1);
      const exact = (n_, p_, c_) => c_ * p_ + (1 - c_) * maj(n_, p_);
      const sim = (n_, p_, c_) => { const r = rng(1000 + n_); let ok = 0; for (let q = 0; q < Q; q++){ let right; if (r() < c_) right = r() < p_ ? n_ : 0; else { right = 0; for (let i = 0; i < n_; i++) if (r() < p_) right++; } if (right > n_ / 2) ok++; } return ok / Q; };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 52], y: [0, 1], xlabel: 'n = number of voters (odd)', ylabel: 'accuracy of the vote' });
      const go = () => {
        const ex = NS.map(m => exact(m, p, c)), sm = NS.map(m => sim(m, p, c)), cur = exact(n, p, c), cs = sim(n, p, c), gain = cur - p, z = gain > 0.05 ? 'ok' : gain > 1e-9 ? 'mid' : 'bad';
        pl.draw({ segs: NS.slice(1).map((m, i) => ({ x1: NS[i], y1: ex[i], x2: m, y2: ex[i + 1], color: '#0f766e', width: 2.5 })), points: NS.map((m, i) => ({ x: m, y: sm[i], color: '#2e44b8', r: 3.5 })).concat([{ x: n, y: cs, color: '#d97706', r: 7, label: `sim ${f3(cs)}`, left: n > 30 }]), hlines: [{ y: p, color: '#667085', label: 'one voter' }], vlines: [{ x: n, label: `n = ${n}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Formula ${f3(cur)}, simulation ${f3(cs)}: the vote gains ${f3(gain)} over one voter.`, `✅ Formula ${f3(cur)}, simulation ${f3(cs)}: oru voter-a vida vote ${f3(gain)} gain.`) : z === 'mid' ? L2(`⚠ Formula ${f3(cur)}, simulation ${f3(cs)}: only ${f3(gain)} better than one voter. ${c > 0.5 ? 'Too many shared mistakes.' : 'p is too close to 0.5.'}`, `⚠ Formula ${f3(cur)}, simulation ${f3(cs)}: oru voter-a vida ${f3(gain)} mattum. ${c > 0.5 ? 'Romba shared mistakes.' : 'p 0.5-ku romba kitta.'}`) : L2(`❌ Formula ${f3(cur)}, simulation ${f3(cs)}: ${p < 0.5 ? 'with p < 0.5 the vote is worse than one voter.' : 'no gain: the voters are copies (or there is only one).'}`, `❌ Formula ${f3(cur)}, simulation ${f3(cs)}: ${p < 0.5 ? 'p < 0.5-na vote oru voter-a vida mosam.' : 'gain illa: voters copies (illa oruthar mattum).'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('formula', 'formula')} ${f4(cur)} · ${L2('simulated', 'simulate')} ${f4(cs)}</div>${tex(`c\\,p + (1 - c)\\,P_{\\text{ens}}(${n}, ${f2(p)}) = ${f2(c)}(${f2(p)}) + ${f2(1 - c)}(${f4(maj(n, p))}) = ${f4(cur)}`)}<p class="stepinfo">${L2(`The simulated value differs from the formula by ${f3(Math.abs(cs - cur))}: with 600 questions the typical random wobble is about ${f3(Math.sqrt(cur * (1 - cur) / Q))}.`, `Simulate value formula-la irundhu ${f3(Math.abs(cs - cur))} vithyaasam: 600 questions-la vazhakkamaana random aattam kittatthatta ${f3(Math.sqrt(cur * (1 - cur) / Q))}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>c</th><th>${L2('formula', 'formula')}</th><th>${L2('simulated', 'simulate')}</th><th>${L2('gain over one voter', 'oru voter-a vida gain')}</th><th>zone</th></tr>${[...new Set([0, 0.25, 0.5, 0.75, 1, Math.round(c * 100) / 100])].sort((a, b2) => a - b2).map(cc => { const e = exact(n, p, cc), g = e - p; return `<tr class="${Math.abs(cc - c) < 1e-9 ? 'cur' : ''}"><td>${f2(cc)}</td><td>${f4(e)}</td><td>${f4(sim(n, p, cc))}</td><td>${(g >= 0 ? '+' : '') + f4(g)}</td><td>${g > 0.05 ? '✅' : g > 1e-9 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (voters)', min: 1, max: 51, step: 2, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'p (one voter)', min: 0.3, max: 0.95, step: 0.01, value: p, fmt: v => v.toFixed(2), onInput: v => { p = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'c (shared mistakes)', min: 0, max: 1, step: 0.05, value: c, fmt: v => v.toFixed(2), onInput: v => { c = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The exam working for an ensemble question', plain: 'An exam question gives the number of classifiers n and their accuracy p (and sometimes σ² and ρ). You write the majority condition, every binomial term, the sum, compare it with p, and (if asked) the variance of the average.',
      maths: '(1) need = ⌊n/2⌋ + 1 → (2) each term C(n, k) p^k (1 − p)^(n − k) for k = need … n → (3) add → (4) compare with p → (5) Var = ρσ² + (1 − ρ)σ²/n, floor ρσ².',
      ml: 'The same steps as majority_accuracy and the variance line of the code; the tool prints them in the order you should write them.',
      eg: 'n = 5, p = 0.7 → 0.3087 + 0.36015 + 0.16807 = 0.83692; σ² = 4, ρ = 0.3 → 1.2 + 2.8/5 = 1.76.',
      tg: { plain: 'Exam question classifiers ennikkai n, avanga accuracy p (sila samayam σ², ρ) kudukkum. Majority condition, ovvoru binomial term, sum, p-oda compare, (kettaa) average-oda variance ezhudhanum.',
        maths: '(1) need = ⌊n/2⌋ + 1 → (2) k = need … n-ku ovvoru term C(n, k) p^k (1 − p)^(n − k) → (3) add → (4) p-oda compare → (5) Var = ρσ² + (1 − ρ)σ²/n, floor ρσ².',
        ml: 'majority_accuracy, code-oda variance line pannura adhe steps; exam-la ezhudha vendiya order-la tool print pannum.',
        eg: 'n = 5, p = 0.7 → 0.3087 + 0.36015 + 0.16807 = 0.83692; σ² = 4, ρ = 0.3 → 1.2 + 2.8/5 = 1.76.' } },
    say: 'Type n (up to 25), p, and for the variance part σ² and ρ. Every exam step appears below with the numbers put in. For an even n the tie term is shown separately (ties broken by a coin toss).',
    say_tg: 'n (25 varaikkum), p, variance part-ku σ², ρ type pannunga. Ovvoru exam step-um numbers pottu keezha varum. Even n-ku tie term thaniyaa kaattum (tie coin toss-aal mudivu).',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>n (${L2('classifiers', 'classifiers')})<input type="number" min="1" max="25" step="1" data-k="n" value="5"></label><label>p (${L2('accuracy of each', 'ovvonnoda accuracy')})<input type="number" min="0" max="1" step="0.01" data-k="p" value="0.7"></label><label>σ² (${L2('variance of one model', 'oru model variance')})<input type="number" min="0" step="0.1" data-k="s2" value="4"></label><label>ρ (${L2('correlation', 'correlation')})<input type="number" min="0" max="1" step="0.05" data-k="rho" value="0.3"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('p ≥ 0.55: voting helps', 'p ≥ 0.55: voting help pannum')}</span><span class="z-mid">⚠ ${L2('0.5 ≤ p < 0.55: almost no gain', '0.5 ≤ p < 0.55: kittatthatta gain illa')}</span><span class="z-bad">❌ ${L2('p < 0.5: voting makes it worse', 'p < 0.5: voting mosam aakkum')}</span></div><div class="outlab">${L2('Every term P(K = k) (impact table)', 'Ovvoru term P(K = k) (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const n = Math.min(25, Math.max(1, Math.round(+g('n').value || 1))), pr = +g('p').value, p = Number.isFinite(pr) ? Math.min(1, Math.max(0, pr)) : 0.7;
        const s2r = +g('s2').value, s2 = Number.isFinite(s2r) && s2r >= 0 ? s2r : 4, rr = +g('rho').value, rho = Number.isFinite(rr) ? Math.min(1, Math.max(0, rr)) : 0.3;
        const need = Math.floor(n / 2) + 1, ks = []; for (let k = need; k <= n; k++) ks.push(k);
        const strict = maj(n, p), tie = n % 2 === 0 ? pmf(n, p, n / 2) : 0, acc = strict + tie / 2, z = zoneP(p), V = avgVar(s2, rho, n);
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`Majority of ${n}: at least ${need} right votes.`, `${n}-oda majority: kammiyaa ${need} right votes.`)}</div><div class="mh-sm">${tex(`k \\ge \\lfloor ${n}/2 \\rfloor + 1 = ${need}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Binomial term for each majority size:', 'Ovvoru majority size-kkum binomial term:')}</div>${ks.map(k => `<div class="mh-sm">${tex(`k = ${k}:\\ \\binom{${n}}{${k}}(${f2(p)})^{${k}}(${f2(1 - p)})^{${n - k}} = ${comb(n, k)} \\times ${f5(Math.pow(p, k))} \\times ${f5(Math.pow(1 - p, n - k))} = ${f5(pmf(n, p, k))}`)}</div>`).join('')}</li>`;
        h += `<li><div class="mh-st">${L2('Add them:', 'Add pannunga:')}</div><div class="mh-sm">${tex(`P_{\\text{ens}} = ${ks.map(k => f5(pmf(n, p, k))).join(' + ')} = ${f5(strict)}`)}</div>${tie ? `<div class="mh-sm">${L2('Even n: a tie (n/2 each) is broken by a coin toss, so add half of P(K = n/2):', 'Even n: tie (n/2 each) coin toss-aal mudivu, so P(K = n/2)-la paadhi add:')} ${tex(`${f5(strict)} + \\tfrac12(${f5(tie)}) = ${f5(acc)}`)}</div>` : ''}</li>`;
        h += `<li><div class="mh-st">${L2('Compare with one classifier:', 'Oru classifier-oda compare:')}</div><div class="mh-sm">${tex(`${f4(acc)} ${acc > p + 1e-12 ? '>' : acc < p - 1e-12 ? '<' : '='} ${f4(p)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Variance of the average of the n models:', 'n models average-oda variance:')}</div><div class="mh-sm">${tex(`\\rho\\sigma^2 + \\frac{(1-\\rho)\\sigma^2}{n} = ${f2(rho)}(${f2(s2)}) + \\frac{${f2(1 - rho)}(${f2(s2)})}{${n}} = ${f4(rho * s2)} + ${f4((1 - rho) * s2 / n)} = ${f4(V)}`)}</div><div class="mh-sm">${L2('Floor (n → ∞):', 'Floor (n → ∞):')} ${tex(`\\rho\\sigma^2 = ${f4(rho * s2)}`)}; ${L2('independent case:', 'independent case:')} ${tex(`\\sigma^2/n = ${f4(s2 / n)}`)}</div></li></ol><div class="mh-ans">P<sub>ens</sub> = ${f4(acc)} · Var(${L2('average', 'average')}) = ${f4(V)}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ p = ${f2(p)} > 0.5: the vote of ${n} is right ${pct(acc)} of the time (one classifier ${pct(p)}).`, `✅ p = ${f2(p)} > 0.5: ${n}-oda vote ${pct(acc)} correct (oru classifier ${pct(p)}).`) : z === 'mid' ? L2(`⚠ p = ${f2(p)} is almost a coin: the vote gives ${pct(acc)}.`, `⚠ p = ${f2(p)} kittatthatta coin: vote ${pct(acc)} kudukkum.`) : L2(`❌ p = ${f2(p)} < 0.5: the vote (${pct(acc)}) is worse than one classifier. (Flip the answers: 1 − p = ${f2(1 - p)}.)`, `❌ p = ${f2(p)} < 0.5: vote (${pct(acc)}) oru classifier-a vida mosam. (Answers-a flip pannunga: 1 − p = ${f2(1 - p)}.)`)}</div>`;
        const all = Array.from({ length: n + 1 }, (_, k) => k);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>C(n, k)</th><th>P(K = k)</th><th>${L2('majority?', 'majority-aa?')}</th></tr>${all.map(k => `<tr class="${k >= need ? 'cur' : ''}"><td>${k}</td><td>${comb(n, k)}</td><td>${f5(pmf(n, p, k))}</td><td>${k >= need ? '✅' : n % 2 === 0 && k === n / 2 ? '⚠ tie' : '❌'}</td></tr>`).join('')}<tr><td>Σ</td><td>${Math.pow(2, n)}</td><td>${f5(all.reduce((t, k) => t + pmf(n, p, k), 0))}</td><td></td></tr></table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Majority-vote accuracy with math.comb', kind: 'Data written in the code',
    say: 'The values of n and p are <b>written into the code</b>. <code>majority_accuracy</code> prints every binomial term of the majority and returns their sum, for 3 and 5 voters at p = 0.6 and 0.7, and for p = 0.4. Press <b>Trace step by step</b> and watch <code>k</code>, <code>term</code> and <code>total</code>: they are the numbers of the worked-example slide.',
    say_tg: 'n, p values <b>code-laye ezhudhirukku</b>. <code>majority_accuracy</code> majority-oda ovvoru binomial term-ayum print panni avanga sum-a return pannum: 3, 5 voters, p = 0.6, 0.7-ku, appuram p = 0.4-ku. <b>Trace step by step</b> press panni <code>k</code>, <code>term</code>, <code>total</code>-a paarunga: worked-example slide-la irukura adhe numbers.',
    code: `from math import comb

def majority_accuracy(n, p):
    need = n // 2 + 1                  # smallest number of votes that is a majority
    total = 0
    for k in range(need, n + 1):
        term = comb(n, k) * p**k * (1 - p)**(n - k)
        print(f"   k = {k}: C({n},{k}) = {comb(n, k)}, term = {term:.5f}")
        total = total + term
    return total

for n in [3, 5]:
    for p in [0.6, 0.7]:
        print(f"n = {n}, p = {p}")
        acc = majority_accuracy(n, p)
        print(f"   ensemble accuracy = {acc:.4f}")
print("n = 3, p = 0.4")
print(f"   ensemble accuracy = {majority_accuracy(3, 0.4):.4f}  (worse than one voter!)")`,
    vars: [['n', 'number of voters', 'the outer loop: 3, then 5', 'n'], ['p', 'accuracy of each voter', 'the inner loop: 0.6, then 0.7', 'p'], ['need', 'smallest majority', '<code>n // 2 + 1</code>', '⌊n/2⌋ + 1'], ['k', 'number of right voters in this term', '<code>range(need, n + 1)</code>', 'k'], ['term', 'probability that exactly k voters are right', '<code>comb(n, k) * p**k * (1 - p)**(n - k)</code>', 'P(K = k)'], ['total', 'sum of the majority terms so far', 'starts at 0, + term each round', 'P<sub>ens</sub>']],
    vars_tg: [['voters ennikkai', 'outer loop: 3, appuram 5'], ['ovvoru voter accuracy', 'inner loop: 0.6, appuram 0.7'], ['minimum majority', '<code>n // 2 + 1</code>'], ['indha term-la correct voters ennikkai', '<code>range(need, n + 1)</code>'], ['sariyaa k voters correct-aa irukura probability', '<code>comb(n, k) * p**k * (1 - p)**(n - k)</code>'], ['ippo varaikkum majority terms sum', '0-la start, ovvoru round-um + term']],
    help: { problem: 'Find the majority-vote accuracy of n = 3 and n = 5 independent classifiers with accuracy p = 0.6 and p = 0.7, and of 3 classifiers with p = 0.4.',
      formulas: [[R`P_{\text{ens}}(n, p) = \sum_{k=\lfloor n/2\rfloor+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`, L2s('Condorcet majority accuracy', 'Condorcet majority accuracy')]],
      steps: [['n = 3, p = 0.6.', R`3(0.36)(0.4) + 0.216 = 0.432 + 0.216 = 0.648`], ['n = 3, p = 0.7.', R`0.441 + 0.343 = 0.784`], ['n = 5, p = 0.6.', R`0.3456 + 0.2592 + 0.07776 = 0.6826`], ['n = 5, p = 0.7.', R`0.3087 + 0.36015 + 0.16807 = 0.8369`], ['n = 3, p = 0.4.', R`0.288 + 0.064 = 0.352 < 0.4`]],
      answer: '0.648, 0.784, 0.6826, 0.8369; and 0.352 for p = 0.4 (worse than one voter).',
      tg: { problem: 'p = 0.6, p = 0.7 accuracy irukura n = 3, n = 5 independent classifiers-oda majority-vote accuracy, p = 0.4-oda 3 classifiers accuracy kandupidinga.',
        steps: ['n = 3, p = 0.6.', 'n = 3, p = 0.7.', 'n = 5, p = 0.6.', 'n = 5, p = 0.7.', 'n = 3, p = 0.4.'],
        answer: '0.648, 0.784, 0.6826, 0.8369; p = 0.4-ku 0.352 (oru voter-a vida mosam).' } } },

  { t: 'Hard, weighted and soft voting for four patients', kind: 'Data written in the code',
    say: 'Three models give P(dengue) for four patients; the table is <b>written into the code</b> as a numpy array (one row per patient, one column per model). For each patient the program turns probabilities into yes/no votes, then applies hard voting, weighted voting (weights 3, 1, 1) and soft voting. Patient 1 shows the three rules disagreeing.',
    say_tg: 'Moonu models naalu patients-ku P(dengue) kudukkudhu; table numpy array-aa <b>code-laye ezhudhirukku</b> (patient-ku oru row, model-ku oru column). Ovvoru patient-kkum program probabilities-a yes/no votes-aa maathi, hard voting, weighted voting (weights 3, 1, 1), soft voting pannum. Patient 1-la moonu rules-um oththukkala nu theriyum.',
    table: VOTE_ROWS(true),
    code: `import numpy as np

# P(disease) from three models (A, B, C) for four patients
P = np.array([[0.90, 0.45, 0.40],    # patient 1
              [0.20, 0.30, 0.65],    # patient 2
              [0.60, 0.70, 0.55],    # patient 3
              [0.35, 0.80, 0.30]])   # patient 4
weights = np.array([3, 1, 1])        # model A is trusted most

for i, row in enumerate(P, start=1):
    labels = (row >= 0.5).astype(int)              # each model's own yes/no
    hard = int(labels.sum() >= 2)                  # majority of 3
    weighted = int((weights * labels).sum() > weights.sum() / 2)
    soft_p = row.mean()                            # average probability
    soft = int(soft_p >= 0.5)
    print(f"patient {i}: votes {labels.tolist()}  hard {hard}  weighted {weighted}  soft p = {soft_p:.3f} -> {soft}")`,
    vars: [['P', '4 × 3 table: probability of dengue from each model', 'written in the code', 'P<sub>i</sub>(yes | x)'], ['weights', 'trust in models A, B, C', '[3, 1, 1]', 'w<sub>i</sub>'], ['row', 'the three probabilities of one patient', 'one row of P', ''], ['labels', 'each model\'s own vote (1 = yes)', '<code>(row >= 0.5).astype(int)</code>', 'h<sub>i</sub>(x)'], ['hard', 'majority of the three votes', '<code>labels.sum() >= 2</code>', 'mode'], ['weighted', 'weighted majority', 'weight of yes votes &gt; half of total weight', 'Σ w<sub>i</sub>[h<sub>i</sub> = 1] &gt; 2.5'], ['soft_p', 'average probability of yes', '<code>row.mean()</code>', '(1/3) Σ P<sub>i</sub>']],
    vars_tg: [['4 × 3 table: ovvoru model-oda dengue probability', 'code-la ezhudhirukku'], ['models A, B, C mela nambikkai', '[3, 1, 1]'], ['oru patient-oda moonu probabilities', 'P-oda oru row'], ['ovvoru model-oda sondha vote (1 = yes)', '<code>(row >= 0.5).astype(int)</code>'], ['moonu votes-oda majority', '<code>labels.sum() >= 2</code>'], ['weighted majority', 'yes votes weight &gt; mottha weight-la paadhi'], ['yes-oda average probability', '<code>row.mean()</code>']],
    help: { problem: 'For four patients, combine three models by hard, weighted (3:1:1) and soft voting.',
      formulas: [[R`\hat y_{\text{soft}} = [\tfrac13 \textstyle\sum_i P_i \ge 0.5]`, L2s('soft voting for two classes', 'rendu classes-ku soft voting')]],
      steps: [['Patient 1: votes 1, 0, 0.', R`\text{hard } 0,\ \text{weighted } 3 > 2.5 \Rightarrow 1,\ \text{soft } 0.583 \Rightarrow 1`], ['Patient 2: votes 0, 0, 1.', R`\text{hard } 0,\ \text{weighted } 1 \Rightarrow 0,\ \text{soft } 0.383 \Rightarrow 0`], ['Patient 3: votes 1, 1, 1.', R`\text{all rules } 1,\ \text{soft } 0.617`], ['Patient 4: votes 0, 1, 0.', R`\text{hard } 0,\ \text{weighted } 1 \Rightarrow 0,\ \text{soft } 0.483 \Rightarrow 0`]],
      answer: 'Only patient 1 is decided differently: hard says no, weighted and soft say yes.',
      tg: { problem: 'Naalu patients-ku moonu models-a hard, weighted (3:1:1), soft voting-aal serunga.',
        steps: ['Patient 1: votes 1, 0, 0.', 'Patient 2: votes 0, 0, 1.', 'Patient 3: votes 1, 1, 1.', 'Patient 4: votes 0, 1, 0.'],
        answer: 'Patient 1 mattum vera maadhiri mudivu: hard illa nu sollum, weighted, soft yes nu sollum.' } } },

  { t: 'Simulating n voters with numpy (seeded)', kind: 'Library: numpy',
    say: 'A <b>seeded</b> random generator plays 10,000 questions. <code>rng.random((questions, n)) &lt; p</code> makes a table of True/False: True when that voter is right. Summing each row counts the right votes; the majority is right when the count is more than n/2. The simulated accuracies land close to the formula. At the end, 5 copies of one voter show "no diversity, no gain". Press <b>Run</b>.',
    say_tg: '<b>Seed</b> potta random generator 10,000 questions vilaiyaadum. <code>rng.random((questions, n)) &lt; p</code> True/False table pannum: andha voter correct-na True. Ovvoru row-ayum sum panna right votes count varum; count n/2-ku mela-na majority correct. Simulate panna accuracies formula-ku kitta varum. Kadaisiya, oru voter-oda 5 copies "diversity illa, gain illa" nu kaattum. <b>Run</b> press pannunga.',
    code: `import numpy as np
from math import comb

def majority_accuracy(n, p):
    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))

rng = np.random.default_rng(0)       # fixed seed: the same "random" numbers every run
p = 0.7
questions = 10000
for n in [1, 3, 5, 11, 21]:
    correct = rng.random((questions, n)) < p      # True = this voter is right
    right_votes = correct.sum(axis=1)             # right votes for each question
    majority_right = right_votes > n / 2
    print(f"n = {n:2d}: voter 1 alone {correct[:, 0].mean():.3f}   majority {majority_right.mean():.3f}   formula {majority_accuracy(n, p):.3f}")

# correlated voters: 5 copies of the SAME voter (they make the same mistakes)
one = rng.random((questions, 1)) < p
copies = np.repeat(one, 5, axis=1)
print("5 identical voters:", round((copies.sum(axis=1) > 2.5).mean(), 3))`,
    vars: [['rng', 'random number generator with seed 0', '<code>np.random.default_rng(0)</code>', ''], ['correct', 'questions × n table: True = voter right', '<code>rng.random(...) &lt; p</code>', 'X<sub>qi</sub>'], ['right_votes', 'right votes per question', '<code>correct.sum(axis=1)</code>', 'K<sub>q</sub>'], ['majority_right', 'True where the majority is right', '<code>right_votes &gt; n / 2</code>', '[K<sub>q</sub> &gt; n/2]'], ['copies', 'the same voter repeated 5 times', '<code>np.repeat(one, 5, axis=1)</code>', 'ρ = 1']],
    vars_tg: [['seed 0 irukura random number generator', '<code>np.random.default_rng(0)</code>'], ['questions × n table: True = voter correct', '<code>rng.random(...) &lt; p</code>'], ['ovvoru question-kkum right votes', '<code>correct.sum(axis=1)</code>'], ['majority correct aana idathula True', '<code>right_votes &gt; n / 2</code>'], ['ore voter 5 thadava', '<code>np.repeat(one, 5, axis=1)</code>']],
    help: { problem: 'Check the Condorcet formula for p = 0.7 by simulation, and show that identical voters give no gain.',
      formulas: [[R`\hat P_{\text{ens}} = \frac{\#\{q : K_q > n/2\}}{10000}`, L2s('simulated accuracy = share of questions the majority gets right', 'simulate accuracy = majority correct aana questions pangu')]],
      steps: [['n = 3: simulated vs formula.', R`0.786 \approx 0.784`], ['n = 5.', R`0.836 \approx 0.837`], ['n = 21.', R`0.974 \approx 0.974`], ['Random wobble for 10,000 questions near 0.8.', R`\sqrt{0.8 \times 0.2 / 10000} = 0.004`], ['5 identical voters.', R`0.7 \ (\text{no gain})`]],
      answer: 'Simulation agrees with the formula to about ±0.004; 5 copies of one 70% voter stay at 0.7.',
      tg: { problem: 'p = 0.7-ku Condorcet formula-va simulation vechu check pannunga, ore maadhiri voters gain kudukkaadhu nu kaattunga.',
        steps: ['n = 3: simulate vs formula.', 'n = 5.', 'n = 21.', '0.8-ku kitta 10,000 questions-ku random aattam.', '5 ore maadhiri voters.'],
        answer: 'Simulation formula-oda ±0.004 alavukku oththu pogudhu; oru 70% voter-oda 5 copies 0.7-laye irukkum.' } } },

  { t: 'Plot: accuracy vs n for several p, and the correlation floor', kind: 'Library: matplotlib',
    say: 'Two graphs side by side. <b>Left:</b> majority-vote accuracy for n = 1, 3, …, 51 at p = 0.4, 0.5, 0.55, 0.6, 0.7: the curves above 0.5 climb towards 1, p = 0.5 stays flat and p = 0.4 falls. <b>Right:</b> the variance of an average of n models (σ² = 1) for ρ = 0, 0.2, 0.5, 0.8: each curve flattens at its floor ρ. The first run loads matplotlib (a few seconds).',
    say_tg: 'Pakkathu pakkathula rendu graphs. <b>Left:</b> p = 0.4, 0.5, 0.55, 0.6, 0.7-ku n = 1, 3, …, 51-oda majority-vote accuracy: 0.5-ku mela irukura curves 1 pakkam erum, p = 0.5 flat, p = 0.4 irangum. <b>Right:</b> ρ = 0, 0.2, 0.5, 0.8-ku n models average-oda variance (σ² = 1): ovvoru curve-um adhoda floor ρ-la flat aagum. First run-la matplotlib load aaga konjam seconds aagum.',
    code: `import matplotlib.pyplot as plt
from math import comb

def majority_accuracy(n, p):
    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))

ns = list(range(1, 52, 2))                  # odd committee sizes 1, 3, ..., 51
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
for p in [0.4, 0.5, 0.55, 0.6, 0.7]:
    acc = [majority_accuracy(n, p) for n in ns]
    ax1.plot(ns, acc, marker="o", markersize=3, label=f"p = {p}")
    print(f"p = {p}: n = 1 -> {acc[0]:.3f}, n = 21 -> {acc[10]:.3f}, n = 51 -> {acc[-1]:.3f}")
ax1.axhline(0.5, color="grey", linestyle="--")
ax1.set_xlabel("number of voters n")
ax1.set_ylabel("majority-vote accuracy")
ax1.set_title("Condorcet: p > 0.5 climbs to 1, p < 0.5 falls to 0")
ax1.legend()

sizes = range(1, 51)
for rho in [0.0, 0.2, 0.5, 0.8]:
    var = [rho + (1 - rho) / n for n in sizes]     # sigma^2 = 1
    ax2.plot(sizes, var, label=f"rho = {rho}")
    print(f"rho = {rho}: variance of the average of 50 models = {var[-1]:.3f}")
ax2.set_xlabel("number of models averaged n")
ax2.set_ylabel("variance of the average (sigma^2 = 1)")
ax2.set_title("Correlation sets a floor: rho * sigma^2")
ax2.legend()
plt.tight_layout()
plt.show()`,
    vars: [['ns', 'odd committee sizes', '<code>range(1, 52, 2)</code>', 'n'], ['acc', 'accuracy for every n at one p', 'majority_accuracy(n, p) for each n', 'P<sub>ens</sub>(n, p)'], ['sizes', 'numbers of models averaged', '<code>range(1, 51)</code>', 'n'], ['var', 'variance of the average for one ρ', '<code>rho + (1 - rho) / n</code>', 'ρ + (1 − ρ)/n']],
    vars_tg: [['odd committee sizes', '<code>range(1, 52, 2)</code>'], ['oru p-ku ovvoru n-kkum accuracy', 'ovvoru n-kkum majority_accuracy(n, p)'], ['average pannura models ennikkai', '<code>range(1, 51)</code>'], ['oru ρ-ku average-oda variance', '<code>rho + (1 - rho) / n</code>']],
    help: { problem: 'Plot the Condorcet curves for several p and the variance of an average for several ρ, and read off the values at n = 21, 51 and 50.',
      formulas: [[R`\operatorname{Var}(\bar f_n)/\sigma^2 = \rho + \tfrac{1-\rho}{n}`, L2s('relative variance of the average', 'average-oda relative variance')]],
      steps: [['p = 0.6 at n = 21 and 51.', R`0.826,\ 0.926`], ['p = 0.4 at n = 21 and 51.', R`0.174,\ 0.074`], ['ρ = 0.2, n = 50.', R`0.2 + \tfrac{0.8}{50} = 0.216`], ['ρ = 0.8, n = 50.', R`0.8 + \tfrac{0.2}{50} = 0.804`]],
      answer: 'Curves with p > 0.5 rise to 1, p < 0.5 fall to 0; variance curves level off at ρ (0.216 and 0.804 at n = 50).',
      tg: { problem: 'Pala p-ku Condorcet curves, pala ρ-ku average-oda variance plot panni, n = 21, 51, 50-la values padinga.',
        steps: ['p = 0.6, n = 21, 51-la.', 'p = 0.4, n = 21, 51-la.', 'ρ = 0.2, n = 50.', 'ρ = 0.8, n = 50.'],
        answer: 'p > 0.5 curves 1-ku erum, p < 0.5 0-ku irangum; variance curves ρ-la flat aagum (n = 50-la 0.216, 0.804).' } } },

  { t: 'VotingClassifier: three different algorithms vote', kind: 'Library: scikit-learn',
    say: 'A real ensemble with scikit-learn on the "two moons" data (400 points, two classes, noisy). Three <b>different algorithms</b>, logistic regression, a depth-4 tree and kNN, are trained and scored alone, then combined with <code>VotingClassifier</code> (hard and soft). The last lines measure diversity: on how many test points exactly one member is wrong (the vote can fix those) and on how many two or three are wrong. Press <b>Run</b> (scikit-learn loads in a few seconds).',
    say_tg: '"Two moons" data-la (400 points, rendu classes, noise irukku) scikit-learn-oda oru real ensemble. Moonu <b>vera vera algorithms</b>: logistic regression, depth-4 tree, kNN thani thaniyaa train, score aagum; appuram <code>VotingClassifier</code> (hard, soft)-aal serum. Kadaisi lines diversity-a measure pannum: evlo test points-la sariyaa oru member wrong (vote adha sari pannum), evlo-la rendu illa moonu wrong. <b>Run</b> press pannunga (scikit-learn load aaga konjam seconds).',
    code: `from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import VotingClassifier
import numpy as np

X, y = make_moons(n_samples=400, noise=0.35, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

members = [("logreg", LogisticRegression()),
           ("tree", DecisionTreeClassifier(max_depth=4, random_state=0)),
           ("knn", KNeighborsClassifier(n_neighbors=7))]

preds = {}
for name, model in members:
    model.fit(X_tr, y_tr)
    preds[name] = model.predict(X_te)
    print(f"{name:7s} accuracy = {model.score(X_te, y_te):.4f}")

for voting in ["hard", "soft"]:
    vote = VotingClassifier(estimators=members, voting=voting).fit(X_tr, y_tr)
    print(f"{voting} vote accuracy = {vote.score(X_te, y_te):.4f}")

# how different are the members? (diversity)
wrong = np.array([preds[n] != y_te for n, _ in members])     # 3 x 120 table of mistakes
print("test points:", len(y_te))
print("mistakes per member:", wrong.sum(axis=1).tolist())
print("points where 2 or 3 members are wrong:", int((wrong.sum(axis=0) >= 2).sum()))
print("points where exactly 1 member is wrong:", int((wrong.sum(axis=0) == 1).sum()))`,
    vars: [['X, y', '400 points (2 features) and their class 0/1', '<code>make_moons(..., random_state=0)</code>', 'D'], ['X_tr, X_te', '280 training and 120 test points', '<code>train_test_split(test_size=0.3)</code>', ''], ['members', 'the three base learners with names', 'list of (name, model)', 'h<sub>1</sub>, h<sub>2</sub>, h<sub>3</sub>'], ['preds', 'test predictions of each member', '<code>model.predict(X_te)</code>', 'h<sub>i</sub>(x)'], ['vote', 'the voting ensemble', '<code>VotingClassifier(..., voting=voting)</code>', 'H(x)'], ['wrong', '3 × 120 table: True where a member is wrong', '<code>preds[n] != y_te</code>', '']],
    vars_tg: [['400 points (2 features), avanga class 0/1', '<code>make_moons(..., random_state=0)</code>'], ['280 training, 120 test points', '<code>train_test_split(test_size=0.3)</code>'], ['peyar-oda moonu base learners', '(name, model) list'], ['ovvoru member-oda test predictions', '<code>model.predict(X_te)</code>'], ['voting ensemble', '<code>VotingClassifier(..., voting=voting)</code>'], ['3 × 120 table: member wrong aana idathula True', '<code>preds[n] != y_te</code>']],
    help: { problem: 'Compare three classifiers with their hard and soft voting ensemble on the two-moons data, and count where their mistakes overlap.',
      formulas: [[R`\text{acc} = 1 - \tfrac{\#\text{mistakes}}{120}`, L2s('accuracy from mistakes', 'mistakes-la irundhu accuracy')]],
      steps: [['Logistic regression (15 mistakes).', R`1 - \tfrac{15}{120} = 0.875`], ['Tree and kNN (13 mistakes each).', R`1 - \tfrac{13}{120} = 0.8917`], ['Points with 2 or 3 members wrong: the hard vote is wrong exactly there.', R`12 \Rightarrow 1 - \tfrac{12}{120} = 0.9`], ['Points with exactly one member wrong (fixed by the vote).', R`8`]],
      answer: 'Members 0.875, 0.8917, 0.8917; hard vote 0.9 and soft vote 0.9.',
      tg: { problem: 'Two-moons data-la moonu classifiers-a avanga hard, soft voting ensemble-oda compare panni, mistakes enga overlap aagudhu nu ennunga.',
        steps: ['Logistic regression (15 mistakes).', 'Tree, kNN (ovvonnukkum 13 mistakes).', '2 illa 3 members wrong aana points: hard vote sariyaa anga dhaan wrong.', 'Sariyaa oru member wrong aana points (vote sari pannum).'],
        answer: 'Members 0.875, 0.8917, 0.8917; hard vote 0.9, soft vote 0.9.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `from math import comb
print(comb(5, 3))`, opts: ['10', '60', '15'], ans: '10',
    why: 'comb(5, 3) = 5! / (3! 2!) = 120 / (6 × 2) = 10: the number of ways to choose which 3 of 5 voters are right. 60 is 5 × 4 × 3 (order counted).',
    why_tg: 'comb(5, 3) = 5! / (3! 2!) = 120 / (6 × 2) = 10: 5 voters-la endha 3 per correct nu choose panna vazhigal. 60 = 5 × 4 × 3 (order count aagudhu).' },
  { lv: 'b', code: `from collections import Counter
votes = ["spam", "ham", "spam", "ham", "spam"]
print(Counter(votes).most_common(1)[0][0])`, opts: ['spam', 'ham', "('spam', 3)"], ans: 'spam',
    why: 'Counter counts spam 3, ham 2. most_common(1) gives [(\'spam\', 3)]; [0][0] takes the label of the first pair: spam. This is hard (majority) voting.',
    why_tg: 'Counter spam 3, ham 2 nu count pannum. most_common(1) [(\'spam\', 3)] kudukkum; [0][0] first pair-oda label-a edukkum: spam. Idhu hard (majority) voting.' },
  { lv: 'b', code: `import numpy as np
P = np.array([[0.9, 0.1], [0.45, 0.55], [0.4, 0.6]])
print(P.mean(axis=0).round(2), P.mean(axis=0).argmax())`, opts: ['[0.58 0.42] 0', '[0.5 0.5] 1', '[0.58 0.42] 1'], ans: '[0.58 0.42] 0',
    why: 'Rows are models, columns are classes. axis=0 averages down the columns: (0.9 + 0.45 + 0.4) / 3 = 0.583 and 0.417. argmax picks column 0. Soft voting chooses class 0 although two of the three models prefer class 1.',
    why_tg: 'Rows = models, columns = classes. axis=0 columns-la keezha average pannum: (0.9 + 0.45 + 0.4) / 3 = 0.583, 0.417. argmax column 0-a edukkum. Moonu-la rendu models class 1-a virumbinaalum soft voting class 0-a choose pannum.' },
  { lv: 'a', code: `rho, s2, n = 0.5, 4, 10
print(rho * s2 + (1 - rho) * s2 / n)`, opts: ['2.2', '0.4', '2.0'], ans: '2.2',
    why: 'ρσ² = 0.5 × 4 = 2.0 (shared, never averages away) plus (1 − ρ)σ²/n = 2 / 10 = 0.2: total 2.2. 0.4 would need independent models.',
    why_tg: 'ρσ² = 0.5 × 4 = 2.0 (common, average-la pogaadhu) + (1 − ρ)σ²/n = 2 / 10 = 0.2: mottham 2.2. 0.4-ku independent models venum.' },
  { lv: 'a', code: `from math import comb
p = 0.5
print(round(sum(comb(3, k) * p**k * (1 - p)**(3 - k) for k in range(2, 4)), 3))`, opts: ['0.5', '0.75', '0.875'], ans: '0.5',
    why: 'With p = 0.5: P(K = 2) = 3 × 0.125 = 0.375 and P(K = 3) = 0.125; total 0.5. Coin-toss voters give a coin-toss vote, however many there are.',
    why_tg: 'p = 0.5-la: P(K = 2) = 3 × 0.125 = 0.375, P(K = 3) = 0.125; mottham 0.5. Coin-toss voters evlo per irundhaalum coin-toss vote dhaan.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'Three independent classifiers each have accuracy <b>0.8</b>. Find the accuracy of their majority vote.', ans: 0.896, tol: 0.001, unit: '', hint: 'Majority of 3 = 2 or 3 right. P(K = 2) = 3 × 0.8² × 0.2, P(K = 3) = 0.8³.',
    trap: v => Math.abs(v - 0.512) < 0.002 ? 'That is only P(all 3 right). Add P(exactly 2 right) = 0.384.' : Math.abs(v - 0.384) < 0.002 ? 'That is only P(exactly 2 right). Add P(all 3 right) = 0.512.' : Math.abs(v - 0.8) < 0.002 ? 'That is one classifier. The vote is better: compute the binomial terms.' : '',
    steps: [['Exactly 2 right.', R`3 \times 0.64 \times 0.2 = 0.384`], ['All 3 right.', R`0.8^3 = 0.512`], ['Add.', R`0.384 + 0.512 = 0.896`]], answer: '0.896',
    tg: { q: 'Moonu independent classifiers, ovvonnoda accuracy <b>0.8</b>. Avanga majority vote accuracy kandupidinga.', hint: '3-oda majority = 2 illa 3 correct. P(K = 2) = 3 × 0.8² × 0.2, P(K = 3) = 0.8³.', steps: ['Sariyaa 2 correct.', 'Moonum correct.', 'Add.'], answer: '0.896', trap: 'Adhu P(moonum correct) mattum. P(sariyaa 2 correct) = 0.384-um add pannunga.' } },
  { lv: 'b', q: 'Five independent classifiers each have accuracy <b>0.6</b>. Find the majority-vote accuracy (4 decimals).', ans: 0.68256, tol: 0.0005, unit: '', hint: 'Majority of 5 = 3, 4 or 5 right. C(5, 3) = 10, C(5, 4) = 5, C(5, 5) = 1.',
    trap: v => Math.abs(v - 0.3456) < 0.001 ? 'That is only k = 3. Add k = 4 (0.2592) and k = 5 (0.07776).' : Math.abs(v - 0.91296) < 0.001 ? 'You started at k = 2 (a minority). A majority of 5 starts at 3.' : '',
    steps: [['k = 3.', R`10 \times 0.216 \times 0.16 = 0.3456`], ['k = 4.', R`5 \times 0.1296 \times 0.4 = 0.2592`], ['k = 5.', R`0.6^5 = 0.07776`], ['Add.', R`0.3456 + 0.2592 + 0.07776 = 0.68256`]], answer: '0.6826',
    tg: { q: 'Anju independent classifiers, ovvonnoda accuracy <b>0.6</b>. Majority-vote accuracy kandupidinga (4 decimals).', hint: '5-oda majority = 3, 4 illa 5 correct. C(5, 3) = 10, C(5, 4) = 5, C(5, 5) = 1.', steps: ['k = 3.', 'k = 4.', 'k = 5.', 'Add.'], answer: '0.6826', trap: 'Adhu k = 3 mattum. k = 4 (0.2592), k = 5 (0.07776)-um add pannunga.' } },
  { lv: 'b', q: 'Three independent classifiers each have accuracy <b>0.4</b>. What is the accuracy of their majority vote?', ans: 0.352, tol: 0.001, unit: '', hint: 'Same formula: 3 × 0.4² × 0.6 + 0.4³. Is it better or worse than 0.4?',
    trap: v => Math.abs(v - 0.648) < 0.002 ? 'That is the answer for p = 0.6 (the probability of the majority being WRONG here). For p = 0.4 the majority is right only 0.352.' : '',
    steps: [['Exactly 2 right.', R`3 \times 0.16 \times 0.6 = 0.288`], ['All 3 right.', R`0.4^3 = 0.064`], ['Add.', R`0.288 + 0.064 = 0.352 < 0.4`]], answer: '0.352 (worse than one classifier)',
    tg: { q: 'Moonu independent classifiers, ovvonnoda accuracy <b>0.4</b>. Avanga majority vote accuracy enna?', hint: 'Adhe formula: 3 × 0.4² × 0.6 + 0.4³. 0.4-a vida nallaa-vaa mosamaa?', steps: ['Sariyaa 2 correct.', 'Moonum correct.', 'Add.'], answer: '0.352 (oru classifier-a vida mosam)', trap: 'Adhu p = 0.6-oda answer (inga majority WRONG aagura probability). p = 0.4-ku majority 0.352 mattum correct.' } },
  { lv: 'a', q: 'Ten models are averaged. Each has variance <b>σ² = 4</b> and every pair has correlation <b>ρ = 0.3</b>. Find the variance of the average.', ans: 1.48, tol: 0.005, unit: '', hint: 'ρσ² + (1 − ρ)σ²/n.',
    trap: v => Math.abs(v - 0.4) < 0.005 ? 'σ²/n = 0.4 is only for independent models (ρ = 0). Add the shared part ρσ² and use (1 − ρ).' : Math.abs(v - 1.2) < 0.005 ? '1.2 is only the floor ρσ². Add (1 − ρ)σ²/n = 0.28.' : '',
    steps: [['Shared part.', R`\rho\sigma^2 = 0.3 \times 4 = 1.2`], ['Part that averages away.', R`\tfrac{(1 - 0.3) \times 4}{10} = 0.28`], ['Total.', R`1.2 + 0.28 = 1.48`]], answer: '1.48',
    tg: { q: 'Pathu models average aagudhu. Ovvonnukkum variance <b>σ² = 4</b>, ovvoru jodikkum correlation <b>ρ = 0.3</b>. Average-oda variance kandupidinga.', hint: 'ρσ² + (1 − ρ)σ²/n.', steps: ['Common part.', 'Average-la poga kudiya part.', 'Mottham.'], answer: '1.48', trap: 'σ²/n = 0.4 independent models-ku (ρ = 0) mattum. Common part ρσ²-um add panni (1 − ρ) use pannunga.' } },
  { lv: 'a', q: 'At a point x the truth is f(x) = 10. Five models trained on different samples predict <b>12, 9, 11, 13, 10</b>. The noise variance is <b>0.5</b>. Find the expected squared error bias² + variance + noise.', ans: 3.5, tol: 0.01, unit: '', hint: 'Mean prediction 11 → bias² = 1. Variance = average of (prediction − 11)².',
    trap: v => Math.abs(v - 3) < 0.01 ? 'That is bias² + variance. Add the noise 0.5.' : Math.abs(v - 4) < 0.01 ? 'Variance divides by 5 (population variance here): (1 + 4 + 0 + 4 + 1) / 5 = 2.' : '',
    steps: [['Mean prediction and bias².', R`\bar f = 11,\quad (11 - 10)^2 = 1`], ['Variance.', R`\tfrac{1 + 4 + 0 + 4 + 1}{5} = 2`], ['Add the noise.', R`1 + 2 + 0.5 = 3.5`]], answer: '3.5',
    tg: { q: 'Oru point x-la unmai f(x) = 10. Vera samples-la train aana anju models <b>12, 9, 11, 13, 10</b> predict pannudhu. Noise variance <b>0.5</b>. Expected squared error bias² + variance + noise kandupidinga.', hint: 'Mean prediction 11 → bias² = 1. Variance = (prediction − 11)²-oda average.', steps: ['Mean prediction, bias².', 'Variance.', 'Noise add pannunga.'], answer: '3.5', trap: 'Adhu bias² + variance. Noise 0.5-um add pannunga.' } },
  { lv: 'a', q: 'Trees in a forest each have variance <b>σ² = 8</b> and pairwise correlation <b>ρ = 0.25</b>. What is the <b>smallest</b> variance the average can ever reach, however many trees we add?', ans: 2, tol: 0.001, unit: '', hint: 'Let n → ∞ in ρσ² + (1 − ρ)σ²/n.',
    trap: v => Math.abs(v) < 0.001 ? 'Zero is only possible for independent trees (ρ = 0). The shared part ρσ² never averages away.' : '',
    steps: [['Let n → ∞: the second part vanishes.', R`\tfrac{(1-\rho)\sigma^2}{n} \to 0`], ['The floor.', R`\rho\sigma^2 = 0.25 \times 8 = 2`]], answer: '2',
    tg: { q: 'Oru forest-la ovvoru tree-kkum variance <b>σ² = 8</b>, jodi correlation <b>ρ = 0.25</b>. Evlo trees serthaalum average-ku kidaikkura <b>minimum</b> variance enna?', hint: 'ρσ² + (1 − ρ)σ²/n-la n → ∞ podunga.', steps: ['n → ∞: rendaavadhu part poidum.', 'Floor.'], answer: '2', trap: 'Zero independent trees-ku (ρ = 0) mattum. Common part ρσ² average-la eppovum pogaadhu.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Majority of five at p = 0.7', q: 'Five independent classifiers, each with accuracy 0.7. Fill in the majority-vote working, box by box.',
    steps: [{ l: 'Smallest majority of 5:', pre: R`\lfloor 5/2 \rfloor + 1 =`, ans: 3, tol: 0, hint: '5 // 2 = 2, plus 1.' },
      { l: 'Term k = 3:', pre: R`\binom53 (0.7)^3 (0.3)^2 =`, ans: 0.3087, tol: 0.0005, hint: '10 × 0.343 × 0.09.' },
      { l: 'Term k = 4:', pre: R`\binom54 (0.7)^4 (0.3) =`, ans: 0.36015, tol: 0.0005, hint: '5 × 0.2401 × 0.3.' },
      { l: 'Term k = 5:', pre: R`(0.7)^5 =`, ans: 0.16807, tol: 0.0005, hint: '0.7 × 0.7 × 0.7 × 0.7 × 0.7.' },
      { l: 'Ensemble accuracy:', pre: R`P_{\text{ens}} =`, ans: 0.83692, tol: 0.0005, hint: 'Add the three terms.' }],
    answer: 'need 3; 0.3087 + 0.36015 + 0.16807 = 0.83692.',
    tg: { t: 'p = 0.7-la anju-oda majority', q: 'Anju independent classifiers, ovvonnoda accuracy 0.7. Majority-vote working-a box by box fill pannunga.',
      steps: ['5-oda minimum majority:', 'Term k = 3:', 'Term k = 4:', 'Term k = 5:', 'Ensemble accuracy:'],
      hints: ['5 // 2 = 2, + 1.', '10 × 0.343 × 0.09.', '5 × 0.2401 × 0.3.', '0.7 × 0.7 × 0.7 × 0.7 × 0.7.', 'Moonu terms-ayum add pannunga.'], answer: 'need 3; 0.3087 + 0.36015 + 0.16807 = 0.83692.' } },
  { lv: 'a', t: 'Bias–variance from four models', q: 'True value f(x) = 20. Four models trained on different samples predict 22, 18, 24, 20 at x. Noise variance σ²_ε = 1.',
    steps: [{ l: 'Average prediction:', pre: R`\bar f =`, ans: 21, tol: 0.001, hint: '(22 + 18 + 24 + 20) / 4.' },
      { l: 'Bias squared:', pre: R`(\bar f - f)^2 =`, ans: 1, tol: 0.001, hint: '(21 − 20)².' },
      { l: 'Variance:', pre: R`\tfrac14 \sum (\hat f_i - \bar f)^2 =`, ans: 5, tol: 0.001, hint: '(1 + 9 + 9 + 1) / 4.' },
      { l: 'Expected squared error:', pre: R`\text{bias}^2 + \text{var} + \sigma_\varepsilon^2 =`, ans: 7, tol: 0.001, hint: '1 + 5 + 1.' },
      { l: 'Error if we average 5 independent such models (bias² and noise stay):', pre: R`1 + \tfrac{5}{5} + 1 =`, ans: 3, tol: 0.001, hint: 'Only the variance is divided by 5.' }],
    answer: 'f̄ = 21, bias² = 1, variance = 5, error = 7; averaging 5 independent models → 3.',
    tg: { t: 'Naalu models-la irundhu bias–variance', q: 'Unmaiyaana value f(x) = 20. Vera samples-la train aana naalu models x-la 22, 18, 24, 20 predict pannudhu. Noise variance σ²_ε = 1.',
      steps: ['Average prediction:', 'Bias squared:', 'Variance:', 'Expected squared error:', 'Appadi 5 independent models average panna error (bias², noise maaradhu):'],
      hints: ['(22 + 18 + 24 + 20) / 4.', '(21 − 20)².', '(1 + 9 + 9 + 1) / 4.', '1 + 5 + 1.', 'Variance mattum 5-aal divide aagum.'], answer: 'f̄ = 21, bias² = 1, variance = 5, error = 7; 5 independent models average → 3.' } },
  { lv: 'a', t: 'Variance of an average of correlated models', q: 'Each model has variance σ² = 9; every pair has correlation ρ = 0.4; we average n = 5 models.',
    steps: [{ l: 'Shared part:', pre: R`\rho\sigma^2 =`, ans: 3.6, tol: 0.001, hint: '0.4 × 9.' },
      { l: 'Part that averages away:', pre: R`\tfrac{(1-\rho)\sigma^2}{n} =`, ans: 1.08, tol: 0.001, hint: '0.6 × 9 / 5.' },
      { l: 'Variance of the average:', pre: R`\operatorname{Var}(\bar f_5) =`, ans: 4.68, tol: 0.001, hint: '3.6 + 1.08.' },
      { l: 'If the models were independent (ρ = 0):', pre: R`\sigma^2 / n =`, ans: 1.8, tol: 0.001, hint: '9 / 5.' },
      { l: 'Floor for n → ∞ with ρ = 0.4:', pre: R`\lim_{n\to\infty} =`, ans: 3.6, tol: 0.001, hint: 'Only the shared part is left.' }],
    answer: '3.6 + 1.08 = 4.68 (1.8 if independent); floor 3.6.',
    tg: { t: 'Correlated models average-oda variance', q: 'Ovvoru model-kkum variance σ² = 9; ovvoru jodikkum correlation ρ = 0.4; n = 5 models average pannrom.',
      steps: ['Common part:', 'Average-la poga kudiya part:', 'Average-oda variance:', 'Models independent-aa irundhaa (ρ = 0):', 'ρ = 0.4-la n → ∞-ku floor:'],
      hints: ['0.4 × 9.', '0.6 × 9 / 5.', '3.6 + 1.08.', '9 / 5.', 'Common part mattum meedhi.'], answer: '3.6 + 1.08 = 4.68 (independent-na 1.8); floor 3.6.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_TAIL = `
print("n   formula  simulated")
for n in [1, 3, 5, 11, 21]:
    print(f"{n:<3d} {majority_accuracy(n, 0.7):.4f}   {simulate(n, 0.7, 5000, 0):.4f}")
print("Voters needed for 0.95 at p = 0.7:", min_voters(0.7, 0.95))
print("Voters needed for 0.95 at p = 0.45:", min_voters(0.45, 0.95))
print(f"Shared mistakes c = 0.5, n = 21: {correlated_accuracy(21, 0.7, 0.5):.4f}")`;
const MAJ_SOL = `def majority_accuracy(n, p):
    need = n // 2 + 1
    total = 0
    for k in range(need, n + 1):
        total = total + comb(n, k) * p**k * (1 - p)**(n - k)
    return total`;

const TRYIT = [
  { label: 'Basic', title: 'Hard voting: the most common label', task: 'Complete <code>majority_vote(votes)</code>: return the label that appears most often in the list <code>votes</code>. Use <code>Counter</code>. The checks also call it with numbers and with other labels.',
    starter: `from collections import Counter

def majority_vote(votes):
    # return the label that appears most often in votes
    return None

print("Ensemble says:", majority_vote(["cat", "dog", "cat"]))`, input: '',
    tests: [['cat, dog, cat → cat', "majority_vote(['cat', 'dog', 'cat']) == 'cat'"], ['numbers: 1, 0, 0, 1, 1 → 1', 'majority_vote([1, 0, 0, 1, 1]) == 1'], ['five doctors: no, yes, no, no, yes → no', "majority_vote(['no', 'yes', 'no', 'no', 'yes']) == 'no'"], ['prints Ensemble says: cat', /Ensemble says: cat/]],
    hint: 'return Counter(votes).most_common(1)[0][0]',
    sol: `from collections import Counter

def majority_vote(votes):
    return Counter(votes).most_common(1)[0][0]

print("Ensemble says:", majority_vote(["cat", "dog", "cat"]))`,
    tg: { task: '<code>majority_vote(votes)</code>-a complete pannunga: <code>votes</code> list-la adhigama varura label-a return pannanum. <code>Counter</code> use pannunga. Checks numbers-oda-um, vera labels-oda-um call pannum.', plan: 'Counter(votes) ovvoru label-um evlo thadava nu count pannum → most_common(1) periya count irukura (label, count) pair kudukkum → adhoda label-a return.', hint: 'return Counter(votes).most_common(1)[0][0]' } },

  { label: 'Basic', title: 'Condorcet: majority-vote accuracy', task: 'Complete <code>ensemble_accuracy(n, p)</code>: the probability that the majority of n independent voters, each right with probability p, is right. Use <code>math.comb</code>. The program prints the value for n = 3, p = 0.7 with 4 decimals (0.7840).',
    starter: `from math import comb

def ensemble_accuracy(n, p):
    # need = smallest majority; add comb(n, k) * p**k * (1 - p)**(n - k) for k = need ... n
    return 0

print(f"Ensemble accuracy = {ensemble_accuracy(3, 0.7):.4f}")`, input: '',
    tests: [['n = 3, p = 0.7 → 0.784', 'isinstance(ensemble_accuracy(3, 0.7), (int, float)) and abs(ensemble_accuracy(3, 0.7) - 0.784) < 1e-6'], ['n = 5, p = 0.6 → 0.68256', 'isinstance(ensemble_accuracy(5, 0.6), (int, float)) and abs(ensemble_accuracy(5, 0.6) - 0.68256) < 1e-6'], ['p = 0.4 makes it worse: n = 3 → 0.352', 'isinstance(ensemble_accuracy(3, 0.4), (int, float)) and abs(ensemble_accuracy(3, 0.4) - 0.352) < 1e-6'], ['one voter: n = 1, p = 0.9 → 0.9', 'isinstance(ensemble_accuracy(1, 0.9), (int, float)) and abs(ensemble_accuracy(1, 0.9) - 0.9) < 1e-9'], ['prints 0.7840', /Ensemble accuracy = 0\.7840/]],
    hint: 'need = n // 2 + 1; total = 0; for k in range(need, n + 1): total = total + comb(n, k) * p**k * (1 - p)**(n - k); return total',
    sol: `from math import comb

def ensemble_accuracy(n, p):
    need = n // 2 + 1
    total = 0
    for k in range(need, n + 1):
        total = total + comb(n, k) * p**k * (1 - p)**(n - k)
    return total

print(f"Ensemble accuracy = {ensemble_accuracy(3, 0.7):.4f}")`,
    tg: { task: '<code>ensemble_accuracy(n, p)</code>-a complete pannunga: ovvoruthar-um p probability-la correct-aa irukura n independent voters-oda majority correct-aa irukura probability. <code>math.comb</code> use pannunga. Program n = 3, p = 0.7-ku value-a 4 decimals-la print pannum (0.7840).', plan: 'need = n // 2 + 1 → total = 0 → k = need … n loop (range(need, n + 1)) → ovvoru k-kkum binomial term add → total return.', hint: 'need = n // 2 + 1; total = 0; for k in range(need, n + 1): total = total + comb(n, k) * p**k * (1 - p)**(n - k); return total' } },

  { label: 'Basic', title: 'Hard vote vs soft vote', task: '<code>P</code> is a numpy array: one <b>row per model</b>, one <b>column per class</b> (probabilities). Complete <code>hard_vote(P)</code> (each model votes for its largest column; return the class with the most votes) and <code>soft_vote(P)</code> (average the rows, return the class with the largest average). Return plain <code>int</code>s.',
    starter: `import numpy as np

def hard_vote(P):
    # votes = the column of the largest value in each row; return the most common vote
    return -1

def soft_vote(P):
    # average down the columns (axis=0), return the column with the largest average
    return -1

P = np.array([[0.9, 0.1], [0.45, 0.55], [0.4, 0.6]])
print("hard:", hard_vote(P), "soft:", soft_vote(P))`, input: '',
    tests: [['hard vote of the 2-class example = 1', 'hard_vote(np.array([[0.9, 0.1], [0.45, 0.55], [0.4, 0.6]])) == 1'], ['soft vote of the 2-class example = 0', 'soft_vote(np.array([[0.9, 0.1], [0.45, 0.55], [0.4, 0.6]])) == 0'], ['3 classes: hard = 1', 'hard_vote(np.array([[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.35, 0.4, 0.25]])) == 1'], ['3 classes: soft = 0', 'soft_vote(np.array([[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.35, 0.4, 0.25]])) == 0'], ['prints hard: 1 soft: 0', /hard: 1 soft: 0/]],
    hint: 'hard: votes = P.argmax(axis=1); return int(np.bincount(votes, minlength=P.shape[1]).argmax()). soft: return int(P.mean(axis=0).argmax())',
    sol: `import numpy as np

def hard_vote(P):
    votes = P.argmax(axis=1)
    return int(np.bincount(votes, minlength=P.shape[1]).argmax())

def soft_vote(P):
    return int(P.mean(axis=0).argmax())

P = np.array([[0.9, 0.1], [0.45, 0.55], [0.4, 0.6]])
print("hard:", hard_vote(P), "soft:", soft_vote(P))`,
    tg: { task: '<code>P</code> oru numpy array: <b>model-ku oru row</b>, <b>class-ku oru column</b> (probabilities). <code>hard_vote(P)</code> (ovvoru model-um adhoda periya column-ku vote; adhiga votes vaangina class return) , <code>soft_vote(P)</code> (rows-a average panni periya average class return) — rendaiyum complete pannunga. Plain <code>int</code> return pannunga.', plan: 'hard: P.argmax(axis=1) ovvoru model vote → np.bincount count pannum → argmax. soft: P.mean(axis=0) ovvoru class average → argmax.', hint: 'hard: votes = P.argmax(axis=1); return int(np.bincount(votes, minlength=P.shape[1]).argmax()). soft: return int(P.mean(axis=0).argmax())' } },

  { label: 'Challenge', title: 'Weighted voting with log-odds weights', task: 'Write <code>weighted_vote(votes, weights)</code>: add each voter\'s weight to the label it voted for and return the label with the largest total. Then write <code>log_odds_weights(accs)</code> that returns the list of weights ln(p / (1 − p)) for the accuracies in <code>accs</code> (the best weights for independent voters).',
    starter: `import math

def weighted_vote(votes, weights):
    # score = {} ; add weight w to score[v] for each (v, w); return the label with the largest score
    return None

def log_odds_weights(accs):
    # one weight math.log(p / (1 - p)) for each accuracy p
    return []

w = log_odds_weights([0.9, 0.6, 0.6])
print("Weighted vote:", weighted_vote(["spam", "ham", "ham"], w))`, input: '',
    tests: [['weights 3, 1, 1: yes, no, no → yes', "weighted_vote(['yes', 'no', 'no'], [3, 1, 1]) == 'yes'"], ['equal weights: yes, no, no → no', "weighted_vote(['yes', 'no', 'no'], [1, 1, 1]) == 'no'"], ['four voters: A, B, C, B with 0.5, 0.3, 0.9, 0.3 → C', "weighted_vote(['A', 'B', 'C', 'B'], [0.5, 0.3, 0.9, 0.3]) == 'C'"], ['log-odds weight of a 70% voter = 0.847', 'isinstance(log_odds_weights([0.7]), list) and len(log_odds_weights([0.7])) == 1 and abs(log_odds_weights([0.7])[0] - 0.8473) < 1e-3'], ['one 90% voter outweighs two 60% voters', "isinstance(log_odds_weights([0.9, 0.6, 0.6]), list) and len(log_odds_weights([0.9, 0.6, 0.6])) == 3 and weighted_vote(['spam', 'ham', 'ham'], log_odds_weights([0.9, 0.6, 0.6])) == 'spam'"], ['prints Weighted vote: spam', /Weighted vote: spam/]],
    hint: 'score = {} → for v, w in zip(votes, weights): score[v] = score.get(v, 0) + w → return max(score, key=score.get). log_odds_weights: return [math.log(p / (1 - p)) for p in accs]',
    sol: `import math

def weighted_vote(votes, weights):
    score = {}
    for v, w in zip(votes, weights):
        score[v] = score.get(v, 0) + w
    return max(score, key=score.get)

def log_odds_weights(accs):
    return [math.log(p / (1 - p)) for p in accs]

w = log_odds_weights([0.9, 0.6, 0.6])
print("Weighted vote:", weighted_vote(["spam", "ham", "ham"], w))`,
    tg: { task: '<code>weighted_vote(votes, weights)</code> ezhudhunga: ovvoru voter-oda weight-ayum avanga vote panna label-ku add panni, periya total label-a return pannunga. Appuram <code>log_odds_weights(accs)</code> ezhudhunga: <code>accs</code>-la irukura accuracies-ku ln(p / (1 − p)) weights list return pannanum (independent voters-ku best weights).', plan: 'Empty dictionary score → zip(votes, weights)-la ovvoru jodikkum score[v] + w → max(score, key=score.get). log_odds_weights: list comprehension-la math.log(p / (1 - p)).', hint: 'score = {} → for v, w in zip(votes, weights): score[v] = score.get(v, 0) + w → return max(score, key=score.get). log_odds_weights: return [math.log(p / (1 - p)) for p in accs]' } },

  { label: 'Challenge', title: 'How many models until the variance is small?', task: 'Write <code>avg_variance(s2, rho, n)</code> = ρσ² + (1 − ρ)σ²/n, and <code>voters_needed(s2, rho, target)</code>: the <b>smallest</b> n with <code>avg_variance(s2, rho, n) &lt;= target</code>, or <code>None</code> if no n can reach it (the target is below the floor ρσ²). Try n = 1, 2, 3, … up to 10000.',
    starter: `def avg_variance(s2, rho, n):
    # rho * s2 + (1 - rho) * s2 / n
    return 0

def voters_needed(s2, rho, target):
    # if the floor rho * s2 is above target: return None
    # otherwise try n = 1, 2, 3, ... and return the first n that works
    return 0

print(f"Var of 10 models: {avg_variance(4, 0.3, 10):.3f}")
print("Models needed:", voters_needed(4, 0.25, 1.5))`, input: '',
    tests: [['avg_variance(4, 0.3, 10) = 1.48', 'isinstance(avg_variance(4, 0.3, 10), (int, float)) and abs(avg_variance(4, 0.3, 10) - 1.48) < 1e-9'], ['copies: avg_variance(1, 1, 50) = 1', 'isinstance(avg_variance(1, 1, 50), (int, float)) and abs(avg_variance(1, 1, 50) - 1) < 1e-9'], ['independent: variance 1 → 0.1 needs 10 models', 'voters_needed(1, 0, 0.1) == 10'], ['σ² = 4, ρ = 0.25, target 1.5 → 6 models', 'voters_needed(4, 0.25, 1.5) == 6'], ['below the floor → None', 'voters_needed(1, 0.5, 0.4) is None'], ['prints Models needed: 6', /Models needed: 6/]],
    hint: 'avg_variance: return rho * s2 + (1 - rho) * s2 / n. voters_needed: if rho * s2 > target: return None; for n in range(1, 10001): if avg_variance(s2, rho, n) <= target + 1e-12: return n; return None',
    sol: `def avg_variance(s2, rho, n):
    return rho * s2 + (1 - rho) * s2 / n

def voters_needed(s2, rho, target):
    if rho * s2 > target:
        return None
    for n in range(1, 10001):
        if avg_variance(s2, rho, n) <= target + 1e-12:
            return n
    return None

print(f"Var of 10 models: {avg_variance(4, 0.3, 10):.3f}")
print("Models needed:", voters_needed(4, 0.25, 1.5))`,
    tg: { task: '<code>avg_variance(s2, rho, n)</code> = ρσ² + (1 − ρ)σ²/n, <code>voters_needed(s2, rho, target)</code> ezhudhunga: <code>avg_variance(s2, rho, n) &lt;= target</code> aagura <b>minimum</b> n, illa endha n-um adha thoda mudiyaadha-na (target floor ρσ²-ku keezha) <code>None</code>. n = 1, 2, 3, … 10000 varaikkum try pannunga.', plan: 'avg_variance oru line. voters_needed: modhalla floor check (rho * s2 > target → None) → n = 1-la irundhu loop → work aana first n return.', hint: 'avg_variance: return rho * s2 + (1 - rho) * s2 / n. voters_needed: if rho * s2 > target: return None; for n in range(1, 10001): if avg_variance(s2, rho, n) <= target + 1e-12: return n; return None' } },

  { label: 'Real-world', title: 'Should the clinic combine its rapid tests?', story: 'A clinic in Madurai can run <b>n</b> independent rapid tests for dengue on the same blood sample. Each test alone is right with probability <b>p</b>. The doctor will follow the majority of the tests. Is that better than one test?',
    task: 'Read one line <code>n p</code> (an odd integer and a decimal). Print <code>Ensemble accuracy = …</code> (4 decimals), <code>Gain over one test = …</code> (4 decimals with a sign, for example +0.1369) and <code>Verdict: voting helps</code> if p &gt; 0.5, <code>Verdict: voting hurts</code> if p &lt; 0.5, otherwise <code>Verdict: no change</code>. Test input <code>5 0.7</code>; the checks also use <code>3 0.4</code> and <code>7 0.5</code>.',
    starter: `from math import comb

n, p = input().split()
n = int(n)
p = float(p)
acc = 0          # majority-vote accuracy of n tests
print(f"Ensemble accuracy = {acc}")`, input: '5 0.7',
    tests: [['5 0.7 → 0.8369', /Ensemble accuracy = 0\.8369/], ['gain +0.1369', /Gain over one test = \+0\.1369/], ['verdict: voting helps', /Verdict: voting helps/], ['3 0.4 → 0.3520', /Ensemble accuracy = 0\.3520/, '3 0.4'], ['3 0.4 → voting hurts', /Verdict: voting hurts/, '3 0.4'], ['7 0.5 → 0.5000 and no change', /Ensemble accuracy = 0\.5000[\s\S]*Verdict: no change/, '7 0.5']],
    hint: 'acc = sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1)); print(f"Gain over one test = {acc - p:+.4f}"); then if / elif / else on p for the verdict.',
    sol: `from math import comb

n, p = input().split()
n = int(n)
p = float(p)
acc = sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))
print(f"Ensemble accuracy = {acc:.4f}")
print(f"Gain over one test = {acc - p:+.4f}")
if p > 0.5:
    print("Verdict: voting helps")
elif p < 0.5:
    print("Verdict: voting hurts")
else:
    print("Verdict: no change")`,
    tg: { story: 'Madurai-la oru clinic ore blood sample-la <b>n</b> independent dengue rapid tests panna mudiyum. Ovvoru test-um thaniyaa <b>p</b> probability-la correct. Doctor tests-oda majority-a follow pannuvaaru. Adhu oru test-a vida nallaa-vaa?',
      task: 'Oru line <code>n p</code> padinga (odd integer, decimal). <code>Ensemble accuracy = …</code> (4 decimals), <code>Gain over one test = …</code> (sign-oda 4 decimals, udhaaranam +0.1369), p &gt; 0.5-na <code>Verdict: voting helps</code>, p &lt; 0.5-na <code>Verdict: voting hurts</code>, illa-na <code>Verdict: no change</code> print pannunga. Test input <code>5 0.7</code>; checks <code>3 0.4</code>, <code>7 0.5</code>-um use pannum.',
      plan: 'input().split() → int, float → binomial sum (range(n // 2 + 1, n + 1)) → f-string-la :.4f, :+.4f → p-a vechu if / elif / else verdict.', hint: 'acc = sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1)); print(f"Gain over one test = {acc - p:+.4f}"); appuram verdict-ku p mela if / elif / else.' } },

  { label: 'Project', title: 'Ensemble lab: formula, simulation, committee size, correlation', story: 'Put the whole topic together in one small "ensemble lab": the exact Condorcet formula, a seeded simulation to check it, the smallest committee that reaches a target accuracy, and what shared mistakes do to the vote.',
    task: 'Complete four functions. <code>majority_accuracy(n, p)</code>: the Condorcet sum. <code>simulate(n, p, trials, seed)</code>: with <code>np.random.default_rng(seed)</code> make a <code>trials × n</code> table of <code>rng.random(...) &lt; p</code>, and return (as a <code>float</code>) the share of rows with more than n/2 True. <code>min_voters(p, target)</code>: the smallest <b>odd</b> n ≤ 201 with <code>majority_accuracy(n, p) &gt;= target</code>, else <code>None</code>. <code>correlated_accuracy(n, p, c)</code>: c·p + (1 − c)·majority_accuracy(n, p). The report at the end is printed for you.',
    starter: `import numpy as np
from math import comb

def majority_accuracy(n, p):
    # the Condorcet sum over k = n // 2 + 1 ... n
    return 0

def simulate(n, p, trials, seed):
    # rng = np.random.default_rng(seed); table = rng.random((trials, n)) < p
    # return float((table.sum(axis=1) > n / 2).mean())
    return 0

def min_voters(p, target):
    # try n = 1, 3, 5, ..., 201; return the first n with majority_accuracy(n, p) >= target, else None
    return 0

def correlated_accuracy(n, p, c):
    # with chance c all voters share one answer (accuracy p), otherwise Condorcet
    return 0
${PROJ_TAIL}`,
    sol: `import numpy as np
from math import comb

${MAJ_SOL}

def simulate(n, p, trials, seed):
    rng = np.random.default_rng(seed)
    table = rng.random((trials, n)) < p
    return float((table.sum(axis=1) > n / 2).mean())

def min_voters(p, target):
    for n in range(1, 202, 2):
        if majority_accuracy(n, p) >= target:
            return n
    return None

def correlated_accuracy(n, p, c):
    return c * p + (1 - c) * majority_accuracy(n, p)
${PROJ_TAIL}`,
    input: '',
    tests: [['majority_accuracy(21, 0.7) = 0.9736', 'isinstance(majority_accuracy(21, 0.7), (int, float)) and abs(majority_accuracy(21, 0.7) - 0.973610) < 1e-5'], ['simulation agrees with the formula (n = 5, p = 0.7, 20000 trials)', 'isinstance(simulate(5, 0.7, 20000, 1), float) and abs(simulate(5, 0.7, 20000, 1) - 0.83692) < 0.02'], ['the simulation is seeded (same seed → same answer) and sensible', 'isinstance(simulate(5, 0.7, 1000, 3), float) and simulate(5, 0.7, 1000, 3) == simulate(5, 0.7, 1000, 3) and 0.75 < simulate(5, 0.7, 1000, 3) < 0.92'], ['min_voters(0.7, 0.9) = 9 and min_voters(0.6, 0.9) = 41', 'min_voters(0.7, 0.9) == 9 and min_voters(0.6, 0.9) == 41'], ['p = 0.45 never reaches 0.9 → None', 'min_voters(0.45, 0.9) is None'], ['correlated_accuracy(5, 0.7, 0.5) = 0.7685 and c = 1 gives p', 'isinstance(correlated_accuracy(5, 0.7, 0.5), (int, float)) and abs(correlated_accuracy(5, 0.7, 0.5) - 0.76846) < 1e-4 and abs(correlated_accuracy(5, 0.7, 1) - 0.7) < 1e-9'], ['report: 17 voters for 0.95 at p = 0.7', /Voters needed for 0\.95 at p = 0\.7: 17/]],
    hint: 'majority_accuracy: the loop of the code-trace slide. simulate: three lines from the comments. min_voters: for n in range(1, 202, 2). correlated_accuracy: one line.',
    tg: { story: 'Mottha topic-ayum oru chinna "ensemble lab"-la serunga: exact Condorcet formula, adha check panna seeded simulation, target accuracy-a thodura minimum committee, shared mistakes vote-ku enna pannum.',
      task: 'Naalu functions complete pannunga. <code>majority_accuracy(n, p)</code>: Condorcet sum. <code>simulate(n, p, trials, seed)</code>: <code>np.random.default_rng(seed)</code> vechu <code>rng.random(...) &lt; p</code>-oda <code>trials × n</code> table panni, n/2-ku mela True irukura rows pangu-a (<code>float</code>-aa) return. <code>min_voters(p, target)</code>: <code>majority_accuracy(n, p) &gt;= target</code> aagura ≤ 201 minimum <b>odd</b> n, illa-na <code>None</code>. <code>correlated_accuracy(n, p, c)</code>: c·p + (1 − c)·majority_accuracy(n, p). Kadaisi report ungalukkaaga print aagum.',
      plan: '(1) majority_accuracy: need, loop, sum. (2) simulate: rng → table → row sums → > n/2 → mean → float. (3) min_voters: range(1, 202, 2) loop, first n return, illa-na None. (4) correlated_accuracy: oru line formula.', hint: 'majority_accuracy: code-trace slide-oda loop. simulate: comments-la irukura moonu lines. min_voters: for n in range(1, 202, 2). correlated_accuracy: oru line.' } },
];

/* ---------- mistakes this topic's code often has ---------- */
const ALERTS = [
  { err: /'float' object cannot be interpreted as an integer/, en: '<b>range() got a float</b>: <code>n / 2</code> is a float (5 / 2 = 2.5). Use integer division for the majority: <code>need = n // 2 + 1</code>.', tg: '<b>range()-ku float vandhuchu</b>: <code>n / 2</code> float (5 / 2 = 2.5). Majority-ku integer division use pannunga: <code>need = n // 2 + 1</code>.' },
  { code: /range\(\s*n\s*\/\/\s*2\s*,/, en: 'The sum starts at <code>n // 2</code>, which is a <b>minority</b> (for n = 5 that is k = 2). A majority needs more than half: start at <code>n // 2 + 1</code>.', tg: 'Sum <code>n // 2</code>-la start aagudhu, adhu oru <b>minority</b> (n = 5-ku k = 2). Majority-ku paadhikku mela venum: <code>n // 2 + 1</code>-la start pannunga.' },
  { code: /range\(\s*[\w\s\/+]*,\s*n\s*\)/, en: 'If this is the Condorcet sum, <code>range(…, n)</code> stops at n − 1 and leaves out "all n voters right". Use <code>range(need, n + 1)</code>.', tg: 'Idhu Condorcet sum-na, <code>range(…, n)</code> n − 1-la nikkum, "ella n voters-um correct"-a vittudum. <code>range(need, n + 1)</code> use pannunga.' },
  { code: /\(\s*1\s*-\s*p\s*\)\s*\*\*\s*k\b/, en: 'The wrong voters are <b>n − k</b>, not k: the term is <code>p**k * (1 - p)**(n - k)</code>.', tg: 'Wrong voters <b>n − k</b>, k illa: term <code>p**k * (1 - p)**(n - k)</code>.' },
  { code: /mean\(\s*axis\s*=\s*1\s*\)\s*\.\s*argmax/, en: 'For soft voting the rows are <b>models</b>: average down the columns with <code>P.mean(axis=0)</code>. <code>axis=1</code> averages over the classes of one model.', tg: 'Soft voting-la rows = <b>models</b>: columns-la keezha <code>P.mean(axis=0)</code> average pannunga. <code>axis=1</code> oru model-oda classes mela average pannum.' },
  { code: /default_rng\(\s*\)/, en: '<code>np.random.default_rng()</code> without a seed gives different numbers every run, so the checks cannot repeat your result. Pass the seed: <code>np.random.default_rng(seed)</code>.', tg: 'Seed illaama <code>np.random.default_rng()</code> ovvoru run-um vera numbers kudukkum, so checks unga result-a thirumba paakka mudiyaadhu. Seed kudunga: <code>np.random.default_rng(seed)</code>.' },
  { err: /NoneType/, en: 'A function returned <code>None</code>: check that every branch ends with <code>return …</code> (for example after the loop in <code>majority_accuracy</code>).', tg: 'Oru function <code>None</code> return pannudhu: ovvoru branch-um <code>return …</code>-oda mudiyudhaa nu paarunga (udhaaranam <code>majority_accuracy</code>-la loop-ku appuram).' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is ensemble learning? Name any two ensemble methods.', co: 'CO3', k: 'K1',
      a: '<b>Ensemble learning</b> trains several models (base learners) and combines their predictions (by voting or averaging) into one prediction that is usually more accurate and more stable than any single member. <span class="mk">1 mark</span> Examples: bagging, Random Forest, AdaBoost, gradient boosting (XGBoost, LightGBM), stacking. <span class="mk">1 mark</span>',
      tg: { q: 'Ensemble learning na enna? Rendu ensemble methods sollunga.', a: 'Pala models train panni avanga predictions-a vote / average panni serkkuradhu; oru model-a vida accurate, stable. Examples: bagging, Random Forest, AdaBoost, XGBoost, stacking.' } },
    { q: 'Distinguish between a weak learner and a strong learner.', co: 'CO3', k: 'K2',
      a: 'A <b>weak learner</b> performs only slightly better than random guessing: for two classes, accuracy 0.5 + γ with a small γ &gt; 0 (e.g. a decision stump with 60% accuracy). <span class="mk">1 mark</span> A <b>strong learner</b> achieves arbitrarily high accuracy (error ≤ ε for any small ε). Boosting shows that weak learners can be combined into a strong learner. <span class="mk">1 mark</span>',
      tg: { q: 'Weak learner, strong learner vithyaasam sollunga.', a: 'Weak = random guess-a vida konjam nallaa (0.5 + γ, stump 60%). Strong = romba adhiga accuracy. Boosting weak-a strong aakkum nu mudinga.' } },
    { q: 'State the Condorcet jury theorem.', co: 'CO3', k: 'K1',
      a: 'If n voters decide <b>independently</b> and each is right with the same probability <b>p &gt; ½</b>, then the probability that the majority is right is greater than p and tends to 1 as n → ∞. If p &lt; ½ the majority is worse than one voter and its accuracy tends to 0. <span class="mk">2 marks</span>',
      tg: { q: 'Condorcet jury theorem sollunga.', a: 'Independent voters, ovvoruthar-kkum p > ½ → majority accuracy > p, n → ∞-la 1-ku pogum; p < ½-na 0-ku pogum.' } },
    { q: 'Write the formula for the accuracy of a majority vote of n independent classifiers, each with accuracy p.', co: 'CO3', k: 'K1',
      a: `${tex(R`P_{\text{ens}}(n, p) = \sum_{k=\lfloor n/2 \rfloor + 1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`)} <span class="mk">1 mark</span> K, the number of correct classifiers, is binomial(n, p); the majority is correct when K &gt; n/2 (n odd). <span class="mk">1 mark</span>`,
      tg: { q: 'n independent classifiers (ovvonnum accuracy p)-oda majority vote accuracy formula ezhudhunga.', a: 'Binomial sum k = ⌊n/2⌋ + 1 to n. K binomial(n, p), K > n/2-na majority correct nu explain pannunga.' } },
    { q: 'Three independent classifiers each have accuracy 0.7. Find the accuracy of their majority vote.', co: 'CO3', k: 'K3',
      a: `${tex(R`P(K = 2) = \binom32 (0.7)^2 (0.3) = 3 \times 0.49 \times 0.3 = 0.441`)} <span class="mk">1 mark</span> ${tex(R`P(K = 3) = 0.7^3 = 0.343 \Rightarrow P_{\text{ens}} = 0.441 + 0.343 = 0.784`)} <span class="mk">1 mark</span>`,
      tg: { q: '0.7 accuracy irukura moonu independent classifiers-oda majority vote accuracy kandupidinga.', a: 'P(K = 2) = 0.441, P(K = 3) = 0.343; sum 0.784.' } },
    { q: 'What happens to the majority vote of independent classifiers if each has accuracy 0.4? Illustrate with n = 3.', co: 'CO3', k: 'K3',
      a: `${tex(R`P_{\text{ens}}(3, 0.4) = 3(0.4)^2(0.6) + 0.4^3 = 0.288 + 0.064 = 0.352`)} <span class="mk">1 mark</span> It is <b>lower</b> than 0.4: with p &lt; 0.5 voting amplifies the errors, and the accuracy goes to 0 as n grows (0.174 for n = 21). <span class="mk">1 mark</span>`,
      tg: { q: 'Ovvoru classifier accuracy 0.4-na majority vote-ku enna aagum? n = 3 vechu kaattunga.', a: '0.288 + 0.064 = 0.352 < 0.4; p < 0.5-na voting errors-a perisaakkum, n valara 0-ku pogum.' } },
    { q: 'Differentiate hard voting and soft voting.', co: 'CO3', k: 'K2',
      a: '<b>Hard voting:</b> each model outputs a class label; the class with the most votes is chosen (ŷ = mode of the labels). <span class="mk">1 mark</span> <b>Soft voting:</b> the predicted class probabilities are averaged and the class with the highest average probability is chosen; it uses the models\' confidence and needs well-calibrated probabilities. E.g. P(yes) = 0.9, 0.45, 0.4: hard → no (1 vs 2), soft → yes (0.583). <span class="mk">1 mark</span>',
      tg: { q: 'Hard voting, soft voting vithyaasam.', a: 'Hard: labels count, mode. Soft: probabilities average, periyadhu. 0.9, 0.45, 0.4 example: hard no, soft yes (0.583).' } },
    { q: 'What is weighted voting? Give the rule.', co: 'CO3', k: 'K2',
      a: `Each member i has a weight w<sub>i</sub> (trust, usually higher for more accurate members); the class with the largest total weight wins: ${tex(R`\hat y = \arg\max_c \sum_i w_i [h_i(x) = c]`)}. <span class="mk">1 mark</span> For independent members the optimal weight is ${tex(R`w_i = \ln\frac{p_i}{1-p_i}`)}; AdaBoost uses ${tex(R`\alpha_t = \tfrac12 \ln\frac{1-e_t}{e_t}`)}. <span class="mk">1 mark</span>`,
      tg: { q: 'Weighted voting na enna? Rule kudunga.', a: 'Ovvoru member-kkum weight; periya total weight class jeyikkum. argmax Σ w_i [h_i = c]; best weight ln(p/(1−p)), AdaBoost α.' } },
    { q: 'Why must the base learners of an ensemble be diverse?', co: 'CO3', k: 'K2',
      a: 'The vote corrects a member\'s mistake only if the other members are right on that example. If the members make the <b>same</b> mistakes (correlated errors), the majority repeats them and there is no gain; an ensemble of identical models equals one model. <span class="mk">1 mark</span> Example: three 70% classifiers give 0.7 (same errors), 1.0 (spread-out errors) or even 0.6 (errors overlapping in pairs). <span class="mk">1 mark</span>',
      tg: { q: 'Ensemble base learners yen diverse-aa irukkanum?', a: 'Matha members correct-aa irundhaa dhaan mistake sari aagum; ore mistakes-na gain illa. 0.7 / 1.0 / 0.6 example.' } },
    { q: 'Define bias and variance of a learning algorithm.', co: 'CO3', k: 'K1',
      a: '<b>Bias</b> = E<sub>D</sub>[f̂(x)] − f(x): the difference between the average prediction (over training sets) and the true value; high bias = underfitting. <span class="mk">1 mark</span> <b>Variance</b> = E<sub>D</sub>[(f̂(x) − E<sub>D</sub>[f̂(x)])²]: how much the prediction changes with the training set; high variance = overfitting. <span class="mk">1 mark</span>',
      tg: { q: 'Bias, variance define pannunga.', a: 'Bias = average prediction − unmai (underfitting). Variance = training set maarum bodhu prediction evlo maarudhu (overfitting). Formula-vum ezhudhunga.' } },
    { q: 'Write the bias–variance decomposition of the expected squared error.', co: 'CO3', k: 'K1',
      a: `${tex(R`E[(y - \hat f(x))^2] = \big(E[\hat f(x)] - f(x)\big)^2 + E\big[(\hat f(x) - E[\hat f(x)])^2\big] + \sigma_\varepsilon^2`)} <span class="mk">1 mark</span> = bias² + variance + irreducible noise, for data y = f(x) + ε with E[ε] = 0, Var(ε) = σ²<sub>ε</sub>. <span class="mk">1 mark</span>`,
      tg: { q: 'Expected squared error-oda bias–variance decomposition ezhudhunga.', a: 'bias² + variance + σ²_ε; y = f(x) + ε, E[ε] = 0 nu set-up-um ezhudhunga.' } },
    { q: 'What is irreducible error? Can an ensemble reduce it?', co: 'CO3', k: 'K2',
      a: 'Irreducible error σ²<sub>ε</sub> is the variance of the noise ε in the data (measurement error, missing information). <span class="mk">1 mark</span> It does not depend on the model, so no ensemble (or any other model) can reduce it; it is the lower limit of the expected squared error. <span class="mk">1 mark</span>',
      tg: { q: 'Irreducible error na enna? Ensemble adha korakka mudiyumaa?', a: 'Data noise-oda variance σ²_ε; model-a nambala, so endha ensemble-um korakka mudiyaadhu; error-oda floor.' } },
    { q: 'Which part of the error does bagging reduce, and which part does boosting reduce?', co: 'CO3', k: 'K2',
      a: '<b>Bagging</b> (and Random Forest) averages many low-bias, high-variance models (deep trees): the average keeps the bias but shrinks the <b>variance</b>. <span class="mk">1 mark</span> <b>Boosting</b> adds weak, high-bias models sequentially, each fixing the previous errors: it mainly reduces <b>bias</b>. <span class="mk">1 mark</span>',
      tg: { q: 'Bagging error-la edha korakkum, boosting edha korakkum?', a: 'Bagging: low-bias high-variance models average → variance korayum. Boosting: weak models sequential → bias korayum.' } },
    { q: 'Write the variance of the average of n models, each with variance σ² and pairwise correlation ρ. What is its limit as n → ∞?', co: 'CO3', k: 'K1',
      a: `${tex(R`\operatorname{Var}\Big(\tfrac1n \sum_i \hat f_i\Big) = \rho\sigma^2 + \frac{1-\rho}{n}\sigma^2`)} <span class="mk">1 mark</span> As n → ∞ the second term vanishes and the variance tends to ρσ²: correlation sets a floor that more models cannot remove. <span class="mk">1 mark</span>`,
      tg: { q: 'Variance σ², correlation ρ irukura n models average-oda variance ezhudhunga. n → ∞ limit enna?', a: 'ρσ² + (1 − ρ)σ²/n; n → ∞-la ρσ² (floor).' } },
    { q: 'Ten models with σ² = 4 and ρ = 0.3 are averaged. Find the variance of the average.', co: 'CO3', k: 'K3',
      a: `${tex(R`\rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n} = 0.3(4) + \frac{0.7(4)}{10}`)} <span class="mk">1 mark</span> ${tex(R`= 1.2 + 0.28 = 1.48`)} (independent models would give 4/10 = 0.4). <span class="mk">1 mark</span>`,
      tg: { q: 'σ² = 4, ρ = 0.3 irukura 10 models average-oda variance kandupidinga.', a: '1.2 + 0.28 = 1.48; independent-na 0.4 nu compare pannunga.' } },
    { q: 'Why does Random Forest select a random subset of features at each split?', co: 'CO3', k: 'K2',
      a: 'Bagged trees on the same data tend to choose the same strong features, so their predictions are highly correlated (large ρ) and the variance of the average cannot fall below ρσ². <span class="mk">1 mark</span> Random feature selection makes the trees different (decorrelates them), lowering ρ and therefore the variance of the forest. <span class="mk">1 mark</span>',
      tg: { q: 'Random Forest ovvoru split-layum yen random features subset edukkudhu?', a: 'Bagged trees ore strong features edukkum → ρ adhigam → floor ρσ² adhigam. Random features trees-a decorrelate panni ρ-a korakkum.' } },
    { q: 'List four ways of creating diversity among the members of an ensemble.', co: 'CO3', k: 'K1',
      a: '(1) <b>Different training data</b>: bootstrap samples (bagging). (2) <b>Different features</b>: random subspace / random features (Random Forest). (3) <b>Different algorithms</b>: tree + kNN + logistic regression (voting, stacking). (4) <b>Reweighting the examples</b>: boosting. (Also different hyper-parameters or random seeds.) <span class="mk">2 marks</span>',
      tg: { q: 'Ensemble members-ku diversity kondu vara naalu vazhigal list pannunga.', a: 'Vera data (bagging), vera features (RF), vera algorithms (stacking), reweighting (boosting).' } },
    { q: 'What is stacking?', co: 'CO3', k: 'K1',
      a: 'Stacking (stacked generalisation) trains several different base models (level 0) and then a <b>meta-model</b> (level 1) that learns how to combine their predictions, using predictions made on data the base models were not trained on (cross-validation). <span class="mk">2 marks</span>',
      tg: { q: 'Stacking na enna?', a: 'Vera vera base models + avanga predictions-a epdi serkkanum nu kathukkura meta-model (cross-validation predictions mela).' } },
    { q: 'Give an everyday example of the "wisdom of crowds" and relate it to ensembles.', co: 'CO3', k: 'K2',
      a: 'In the KBC audience poll, hundreds of non-experts vote and the most popular answer is right far more often than a typical member; in Galton\'s ox experiment (1906) the median of 787 guesses, 1207 lb, was within 1% of the true 1198 lb. <span class="mk">1 mark</span> Independent errors cancel when many opinions are combined: exactly what voting or averaging models does. <span class="mk">1 mark</span>',
      tg: { q: '"Wisdom of crowds"-ku oru dhinasari example kudutthu ensembles-oda connect pannunga.', a: 'KBC audience poll / Galton ox (787 guesses, median 1207 vs 1198 lb). Independent errors cancel = models voting / averaging.' } },
    { q: 'Why is an odd number of classifiers preferred for majority voting in a two-class problem?', co: 'CO3', k: 'K2',
      a: 'With an even number a tie (n/2 vs n/2) is possible and needs an extra tie-break rule. <span class="mk">1 mark</span> E.g. n = 4, p = 0.7: a strict majority is right with probability 0.6517, less than 0.784 for n = 3; breaking ties by a coin gives exactly 0.784, so the fourth voter adds nothing. <span class="mk">1 mark</span>',
      tg: { q: 'Rendu class problem-la majority voting-ku odd number classifiers yen?', a: 'Even-na tie varum, tie-break venum. n = 4, p = 0.7: strict 0.6517 < 0.784; coin tie-break-oda 0.784 = n = 3.' } },
  ],
  partB: [
    { q: 'Explain why ensembles work. Discuss the "wisdom of crowds" idea, base learners, and the combination rules (majority, weighted and soft voting, averaging) with a numerical example.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">3 marks</span> Many models with independent, different errors: errors cancel when combined (KBC audience poll, three doctors, Galton's ox). Ensemble = base learners h<sub>1</sub> … h<sub>n</sub> + a combining rule H(x).</li>
        <li><b>Majority (hard) voting</b> <span class="mk">2 marks</span> ŷ = mode{h<sub>i</sub>(x)}.</li>
        <li><b>Weighted voting</b> <span class="mk">2 marks</span> ŷ = argmax<sub>c</sub> Σ w<sub>i</sub>[h<sub>i</sub>(x) = c]; w<sub>i</sub> = ln(p<sub>i</sub>/(1 − p<sub>i</sub>)) for independent members.</li>
        <li><b>Soft voting / averaging</b> <span class="mk">2 marks</span> ŷ = argmax<sub>c</sub> (1/n)Σ P<sub>i</sub>(c|x); regression: ŷ = (1/n)Σ f<sub>i</sub>(x).</li>
        <li><b>Example</b> <span class="mk">3 marks</span> P(dengue) = 0.90, 0.45, 0.40: votes 1, 0, 0 → hard "no"; weights 3:1:1 → 3 vs 2 → "yes"; soft (0.9 + 0.45 + 0.4)/3 = 0.583 → "yes". Regression: (52 + 48 + 50)/3 = 50.</li>
        <li><b>Conditions</b> <span class="mk">1 mark</span> Members better than chance and diverse.</li></ol>`,
      tg: { q: 'Ensembles yen work aagudhu nu explain pannunga: wisdom of crowds, base learners, combination rules, numerical example-oda.', a: 'Plan: idea + examples → hard rule → weighted rule + log-odds → soft / average rules → dengue example (no / yes / yes 0.583) → conditions (p > 0.5, diversity).' } },
    { q: 'State and derive the Condorcet jury theorem for majority voting. Compute the ensemble accuracy for n = 3, 5 and 21 classifiers with p = 0.6 and p = 0.7, and discuss the case p < 0.5.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">2 marks</span> Independent voters with p &gt; ½: majority accuracy &gt; p and → 1 as n → ∞; p &lt; ½ → 0.</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> K = Σ X<sub>i</sub>, X<sub>i</sub> ~ Bernoulli(p) independent → P(K = k) = C(n, k)p<sup>k</sup>(1 − p)<sup>n−k</sup>; majority right iff K ≥ ⌊n/2⌋ + 1 → ${tex(R`P_{\text{ens}} = \sum_{k>n/2} \binom nk p^k (1-p)^{n-k}`)}. Limit: Var(K/n) = p(1 − p)/n → 0, so K/n → p.</li>
        <li><b>Numbers</b> <span class="mk">5 marks</span> p = 0.6: n = 3 → 0.648, n = 5 → 0.6826, n = 21 → 0.8256. p = 0.7: n = 3 → 0.441 + 0.343 = 0.784; n = 5 → 0.3087 + 0.36015 + 0.16807 = 0.8369; n = 21 → 0.9736.</li>
        <li><b>p &lt; 0.5</b> <span class="mk">2 marks</span> p = 0.4: n = 3 → 0.352, n = 21 → 0.174: voting hurts; p = 0.5 stays 0.5. Real members are correlated, so real gains are smaller.</li></ol>`,
      tg: { q: 'Condorcet jury theorem-a state panni derive pannunga; n = 3, 5, 21, p = 0.6, 0.7-ku accuracy kandupidinga; p < 0.5 discuss pannunga.', a: 'Plan: statement → binomial derivation (patterns × chance, sum over majority) → LLN limit → table of six numbers with working for n = 3, 5 → p = 0.4 numbers → correlation caveat.' } },
    { q: 'Derive the bias–variance decomposition of the expected squared error. Explain each term with the dartboard illustration and state how bagging and boosting affect each term.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> y = f(x) + ε, E[ε] = 0, Var(ε) = σ²<sub>ε</sub>; f̂ depends on the random training set; f̄ = E[f̂].</li>
        <li><b>Derivation</b> <span class="mk">5 marks</span> E[(y − f̂)²] = E[(f − f̂)²] + 2E[ε(f − f̂)] + E[ε²]; middle term 0 (independence, E[ε] = 0). E[(f − f̂)²] = (f − f̄)² + E[(f̂ − f̄)²] + 2(f − f̄)E[f̄ − f̂], last term 0. Result: bias² + variance + σ²<sub>ε</sub>.</li>
        <li><b>Dartboard</b> <span class="mk">3 marks</span> Four boards: low/high bias (centre of darts vs bull's-eye) × low/high variance (spread). Bias ↔ underfitting, variance ↔ overfitting, noise ↔ irreducible.</li>
        <li><b>Ensembles</b> <span class="mk">3 marks</span> Averaging keeps E[f̄<sub>n</sub>] = f̄ (bias unchanged) and gives variance ρσ² + (1 − ρ)σ²/n → bagging/RF reduce variance. Boosting adds corrections sequentially → reduces bias. Noise unchanged by both.</li></ol>`,
      tg: { q: 'Bias–variance decomposition derive panni, dartboard-oda ovvoru term-ayum explain pannunga; bagging, boosting ovvoru term-ayum epdi affect pannum?', a: 'Plan: set-up → expand square, noise cross term 0 → add/subtract f̄, second cross term 0 → name terms → 4 dartboards draw → bagging = variance, boosting = bias, noise stays.' } },
    { q: 'Derive the expression for the variance of the average of n models with variance σ² and pairwise correlation ρ. Use it to explain why diversity matters and why Random Forest decorrelates its trees. Give numerical values for ρ = 0, 0.3, 1 with n = 10.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">5 marks</span> Var((1/n)Σ f̂<sub>i</sub>) = (1/n²)[Σ Var + Σ<sub>i≠j</sub> Cov] = (1/n²)[nσ² + n(n − 1)ρσ²] = σ²/n + (n − 1)ρσ²/n = ${tex(R`\rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n}`)}.</li>
        <li><b>Interpretation</b> <span class="mk">3 marks</span> ρσ² is shared and never averages away (floor as n → ∞); only (1 − ρ)σ²/n shrinks. ρ = 0 → σ²/n; ρ = 1 → σ².</li>
        <li><b>Numbers (σ² = 1, n = 10)</b> <span class="mk">2 marks</span> ρ = 0 → 0.1; ρ = 0.3 → 0.3 + 0.07 = 0.37; ρ = 1 → 1.</li>
        <li><b>Random Forest</b> <span class="mk">3 marks</span> Bagged trees choose the same strong features → high ρ (e.g. 0.6, floor 0.6σ²). Choosing a random subset of features at each split (e.g. √d) makes trees differ → lower ρ (e.g. 0.3) → 50 trees give 0.314σ² instead of 0.608σ².</li></ol>`,
      tg: { q: 'Variance σ², correlation ρ irukura n models average-oda variance derive pannunga; diversity, Random Forest decorrelation explain pannunga; n = 10-la ρ = 0, 0.3, 1-ku values.', a: 'Plan: Var of sum = variances + covariances → count n and n(n − 1) → divide n² → rearrange → floor ρσ² → numbers 0.1, 0.37, 1 → RF random features lower ρ (0.608 vs 0.314).' } },
    { q: 'Three classifiers give the following probabilities of class "yes" for four test cases: (0.90, 0.45, 0.40), (0.20, 0.30, 0.65), (0.60, 0.70, 0.55), (0.35, 0.80, 0.30). Find the ensemble prediction for each case using (i) hard voting, (ii) weighted voting with weights 3, 1, 1 and (iii) soft voting. Comment on the results.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Hard votes (threshold 0.5)</b> <span class="mk">3 marks</span> Case 1: (1, 0, 0) → no; case 2: (0, 0, 1) → no; case 3: (1, 1, 1) → yes; case 4: (0, 1, 0) → no.</li>
        <li><b>Weighted (3:1:1, majority = more than 2.5)</b> <span class="mk">3 marks</span> Case 1: yes weight 3 → yes; case 2: 1 → no; case 3: 5 → yes; case 4: 1 → no.</li>
        <li><b>Soft</b> <span class="mk">4 marks</span> Averages: 1.75/3 = 0.583 → yes; 1.15/3 = 0.383 → no; 1.85/3 = 0.617 → yes; 1.45/3 = 0.483 → no.</li>
        <li><b>Comment</b> <span class="mk">3 marks</span> Only case 1 differs: hard voting ignores that A is very confident (0.90) while B, C are near 0.5; soft and weighted voting follow A. Soft voting needs calibrated probabilities; weights should reflect member accuracy.</li></ol>`,
      tg: { q: 'Naalu test cases-ku moonu classifiers yes probabilities kudukkudhu. Hard, weighted (3, 1, 1), soft voting-la ensemble prediction kandupidichu comment pannunga.', a: 'Plan: table — votes, hard, weighted totals, soft averages (0.583, 0.383, 0.617, 0.483) → case 1 mattum vera → confidence / calibration comment.' } },
    { q: 'Explain the importance of diversity in ensembles with the help of an example of three classifiers on ten test cases. Describe the methods used to create diverse ensembles and give an overview of bagging, Random Forest, boosting and stacking.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Example</b> <span class="mk">4 marks</span> Three 70% classifiers: same errors {1, 2, 3} → vote 0.7; spread errors {1,2,3}, {4,5,6}, {7,8,9} → 1.0; pairwise overlap {1,2,3}, {1,2,4}, {1,3,4} → 0.6. Gain depends on where the errors fall.</li>
        <li><b>Methods</b> <span class="mk">4 marks</span> Different data (bootstrap), different features (random subspace), different algorithms, reweighting examples, different hyper-parameters / seeds.</li>
        <li><b>Overview</b> <span class="mk">5 marks</span> Bagging: bootstrap samples, parallel, average → variance ↓. Random Forest: bagging + random features at each split → lower ρ. Boosting (AdaBoost, XGBoost, LightGBM): sequential, reweight / fit residuals, weighted sum → bias ↓. Stacking: different algorithms + meta-model.</li></ol>`,
      tg: { q: 'Moonu classifiers, 10 test cases example-oda diversity-oda mukkiyathuvam explain pannunga; diverse ensembles methods, bagging / RF / boosting / stacking overview.', a: 'Plan: three ✓/✗ tables (0.7, 1.0, 0.6) → four ways → four methods table (data, combine, reduces).' } },
    { q: 'At a point x the true value is 10. Five regression models trained on different samples predict 12, 9, 11, 13 and 10; the noise variance is 0.5. (i) Compute bias², variance and the expected squared error. (ii) Verify bias² + variance using the mean squared distance from the truth. (iii) Find the expected error of an average of 10 such models if they are independent, and if ρ = 0.5. (iv) Interpret.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>(i)</b> <span class="mk">4 marks</span> f̄ = 55/5 = 11; bias² = 1; variance = (1 + 4 + 0 + 4 + 1)/5 = 2; error = 1 + 2 + 0.5 = 3.5.</li>
        <li><b>(ii)</b> <span class="mk">2 marks</span> Distances from 10: 2, −1, 1, 3, 0 → squares 4, 1, 1, 9, 0 → mean 3 = 1 + 2. ✓</li>
        <li><b>(iii)</b> <span class="mk">4 marks</span> Independent: 1 + 2/10 + 0.5 = 1.7. ρ = 0.5: 1 + (0.5 × 2 + 0.5 × 2/10) + 0.5 = 1 + 1.1 + 0.5 = 2.6. Floor (n → ∞, ρ = 0.5): 2.5.</li>
        <li><b>(iv)</b> <span class="mk">3 marks</span> Averaging cut only the variance; bias² (1) and noise (0.5) remain, so to go below 1.5 we need to reduce bias (boosting / better model). Correlation limits the gain.</li></ol>`,
      tg: { q: 'Anju regression models predictions-la bias², variance, expected error; check; 10 models average (independent, ρ = 0.5); interpret.', a: 'Plan: mean 11 → bias² 1 → variance 2 → 3.5 → check 3 = 1 + 2 → 1.7 and 2.6 → bias, noise remain.' } },
    { q: 'Compare bagging and boosting with respect to (i) how the training sets are formed, (ii) parallel vs sequential training, (iii) how predictions are combined, (iv) effect on bias and variance, (v) sensitivity to noise, and (vi) typical base learners. Use the bias–variance decomposition to justify (iv).', marks: 13, co: 'CO3', k: 'K2',
      a: `<table class="t"><tr><th></th><th>Bagging</th><th>Boosting</th></tr>
        <tr><td>(i) data</td><td>bootstrap samples (uniform, with replacement)</td><td>whole data, reweighted (or residuals) each round</td></tr>
        <tr><td>(ii) training</td><td>parallel, independent</td><td>sequential, each depends on the previous</td></tr>
        <tr><td>(iii) combine</td><td>plain vote / average</td><td>weighted vote / sum (α<sub>t</sub>)</td></tr>
        <tr><td>(iv) effect</td><td>variance ↓, bias same</td><td>bias ↓ (variance may rise with many rounds)</td></tr>
        <tr><td>(v) noise</td><td>robust</td><td>sensitive: noisy points get large weights</td></tr>
        <tr><td>(vi) learners</td><td>deep, unpruned trees</td><td>stumps / shallow trees</td></tr></table>
        <p><span class="mk">9 marks</span> for the table (1.5 each). <span class="mk">4 marks</span> Justification: E[f̄<sub>n</sub>] = f̄ so averaging keeps bias² and gives variance ρσ² + (1 − ρ)σ²/n; boosting fits the remaining error each round, moving the average prediction towards f (bias ↓).</p>`,
      tg: { q: 'Bagging, boosting-a aaru points-la compare pannunga; (iv)-ku bias–variance vechu justify pannunga.', a: 'Plan: 6-row table → averaging bias maaradhu (E[f̄_n] = f̄), variance formula → boosting residual fit → bias ↓.' } },
    { q: 'Write a Python program using scikit-learn that builds a VotingClassifier from a logistic regression, a decision tree and a k-nearest-neighbour classifier, trains it with hard and soft voting, and compares it with the individual models. Explain each step and interpret typical results.', marks: 13, co: 'CO3', k: 'K3',
      a: `<pre class="cb">from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import VotingClassifier
X, y = make_moons(n_samples=400, noise=0.35, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
members = [("lr", LogisticRegression()), ("tree", DecisionTreeClassifier(max_depth=4, random_state=0)),
           ("knn", KNeighborsClassifier(n_neighbors=7))]
for name, m in members:
    print(name, m.fit(X_tr, y_tr).score(X_te, y_te))
for v in ["hard", "soft"]:
    print(v, VotingClassifier(members, voting=v).fit(X_tr, y_tr).score(X_te, y_te))</pre>
        <p><span class="mk">6 marks</span> program. <span class="mk">4 marks</span> explanation: data and split; three different algorithms (diversity); fit/score each; VotingClassifier hard (labels) vs soft (predict_proba averaged). <span class="mk">3 marks</span> results: members 0.875, 0.892, 0.892; hard and soft vote 0.900 — the vote is at least as good as the best member without knowing which it is; on 8 test points exactly one member was wrong and the vote fixed them.</p>`,
      tg: { q: 'LR, tree, kNN-oda VotingClassifier kattura scikit-learn program ezhudhi, hard / soft train panni individual models-oda compare pannunga; explain, interpret.', a: 'Plan: imports → data split → members list → loop score → VotingClassifier hard, soft → explain each step → numbers 0.875 / 0.892 / 0.892 vs 0.900 → diversity comment.' } },
    { q: 'Explain how weak learners can be combined into a strong learner. Using a table of five classifiers (each 70% accurate) on ten test questions, show how majority voting raises the accuracy, compare with the Condorcet prediction for n = 5, p = 0.7, and explain any difference.', marks: 15, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Weak → strong</b> <span class="mk">3 marks</span> Weak = slightly better than chance; independent weak learners voting: Condorcet → accuracy rises with n (p = 0.6: 0.6 → 0.826 with 21). Boosting achieves this deliberately by making each new learner focus on previous mistakes.</li>
        <li><b>Table</b> <span class="mk">5 marks</span> A wrong on {1, 4, 7}, B {2, 5, 7}, C {3, 6, 7}, D {1, 8, 9}, E {2, 9, 10}: each 0.7. Right votes per question: 3, 3, 4, 4, 4, 4, 2, 4, 3, 4 → majority wrong only on question 7 → ensemble 0.9.</li>
        <li><b>Condorcet</b> <span class="mk">4 marks</span> ${tex(R`P_{\text{ens}}(5, 0.7) = 0.3087 + 0.36015 + 0.16807 = 0.8369`)}.</li>
        <li><b>Difference</b> <span class="mk">3 marks</span> 0.9 vs 0.837: the formula is an average over random independent errors; in this table the errors were placed so that only one question collected 3 wrong votes (better than random). If errors were concentrated (correlated), the vote would be lower (down to 0.7 for copies).</li></ol>`,
      tg: { q: 'Weak learners-a strong learner-aa epdi serkkalaam? Anju 70% classifiers, 10 questions table vechu majority vote accuracy, Condorcet n = 5, p = 0.7-oda compare, vithyaasam explain.', a: 'Plan: weak → strong idea + boosting → table + right-vote counts → 0.9 → Condorcet 0.8369 working → errors placement / correlation explains difference.' } },
  ],
};

/* ---------- animations ---------- */
const cell = (txt, st) => `<td style="text-align:center;font-weight:700;${st === 'r' ? 'color:var(--acc)' : st === 'w' ? 'color:var(--red);background:#fdecea' : st === 'h' ? 'background:#fff7e6' : 'color:#98a2b3'}">${txt}</td>`;
const votePic = (upto, hot) => `<table class="t mini"><tr><th></th>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => `<th style="${q === hot ? 'background:#fff7e6' : ''}">Q${q}</th>`).join('')}<th>acc</th></tr>${VOTERS.map(v => `<tr><td><b>${v}</b></td>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => q > upto ? cell('·', '') : WRONG[v].includes(q) ? cell('✗', 'w') : cell('✓', 'r')).join('')}<td>0.7</td></tr>`).join('')}<tr><td><b>${L2s('right votes', 'right votes')}</b></td>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => q > upto ? cell('·', '') : cell(rightVotes(q), q === hot ? 'h' : '')).join('')}<td></td></tr><tr><td><b>${L2s('vote', 'vote')}</b></td>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => q > upto ? cell('·', '') : rightVotes(q) >= 3 ? cell('✓', 'r') : cell('✗', 'w')).join('')}<td><b>${upto ? f2([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(q => q <= upto && rightVotes(q) >= 3).length / upto) : ''}</b></td></tr></table>`;
const barPic = (vals, cols, top, labels, note) => `<div style="display:flex;align-items:flex-end;gap:10px;height:170px;padding:6px 4px;border-bottom:2px solid #667085">${vals.map((v, i) => `<div style="text-align:center;width:46px"><div class="stepinfo">${v === null ? '' : f4(v)}</div><div style="height:${v === null ? 0 : Math.max(2, Math.round(v / top * 130))}px;background:${cols[i]};border-radius:4px 4px 0 0"></div></div>`).join('')}</div><div style="display:flex;gap:10px;padding:2px 4px">${labels.map(l => `<div style="width:46px;text-align:center" class="stepinfo">${l}</div>`).join('')}</div>${note ? `<p class="stepinfo">${note}</p>` : ''}`;
const varPic = (rho, n) => { const sh = rho, av = (1 - rho) / n, W = 360; return `<div class="lhead">Var(${L2s('average of', 'average of')} ${n}) = ${f4(sh + av)} σ²</div><div style="display:flex;width:${W}px;height:34px;border:1px solid #98a2b3;border-radius:6px;overflow:hidden"><div style="width:${Math.round(sh * W)}px;background:#c9403a"></div><div style="width:${Math.max(1, Math.round(av * W))}px;background:#2e44b8"></div><div style="flex:1;background:repeating-linear-gradient(45deg,#f2f4f7,#f2f4f7 6px,#fff 6px,#fff 12px)"></div></div><p class="stepinfo"><span style="color:#c9403a">■</span> ${L2s('shared part ρσ²', 'common part ρσ²')} = ${f3(sh)} · <span style="color:#2e44b8">■</span> ${L2s('averages away (1 − ρ)σ²/n', 'average-la pogum (1 − ρ)σ²/n')} = ${f4(av)} · ${L2s('striped = removed by averaging', 'kodugal = averaging remove pannadhu')} = ${f4(1 - sh - av)}</p>`; };

const ANIMS = {
  /* five classifiers vote on ten questions */
  vote(el){
    const lines = [L2s('Five classifiers A–E, each right on 7 of 10 questions (p = 0.7)', 'Anju classifiers A–E, ovvonnum 10-la 7 questions correct (p = 0.7)'), L2s('For each question q: count the right votes K<sub>q</sub>', 'Ovvoru question q-kkum: right votes K<sub>q</sub>-a ennu'), L2s('K<sub>q</sub> ≥ 3 (a majority of 5) → the vote is right', 'K<sub>q</sub> ≥ 3 (5-oda majority) → vote correct'), L2s('K<sub>q</sub> ≤ 2 → the vote is wrong', 'K<sub>q</sub> ≤ 2 → vote wrong'), L2s('Ensemble accuracy = questions with K<sub>q</sub> ≥ 3, divided by 10', 'Ensemble accuracy = K<sub>q</sub> ≥ 3 aana questions ÷ 10')];
    const acc = lv(L2s('each member', 'ovvoru member'), L2s('accuracy of one classifier', 'oru classifier accuracy'), '0.7', '7 ÷ 10');
    const K = q => lv('K' + q, L2s(`right votes on question ${q}`, `question ${q}-la right votes`), String(rightVotes(q)), VOTERS.filter(v => !WRONG[v].includes(q)).join(' + '), true);
    const so = u => { const r = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(q => q <= u && rightVotes(q) >= 3).length; return lv(L2s('vote right so far', 'ippo varaikkum vote correct'), L2s('questions the majority got right', 'majority correct panna questions'), `${r} / ${u}`, u ? f2(r / u) : '', false); };
    const frames = [
      { pic: votePic(0, 0), on: 0, upto: 1, vars: [lv('n', L2s('number of classifiers', 'classifiers ennikkai'), '5', 'A … E'), acc, lv(L2s('majority', 'majority'), L2s('votes needed out of 5', '5-la vendiya votes'), '3', '⌊5/2⌋ + 1', true)], cap: ['Five classifiers, each 70% accurate. The table will show, question by question, who is right (✓) and who is wrong (✗).', 'Anju classifiers, ovvonnum 70% accurate. Table question by question yaar correct (✓), yaar wrong (✗) nu kaattum.'] },
      { pic: votePic(1, 1), on: [1, 2], upto: 3, vars: [K(1), so(1)], cap: ['Q1: A and D are wrong, B, C, E are right: 3 right votes, a majority → the vote is right.', 'Q1: A, D wrong, B, C, E correct: 3 right votes, majority → vote correct.'] },
      { pic: votePic(3, 3), on: [1, 2], upto: 3, vars: [K(2), K(3), so(3)], cap: ['Q2: B and E wrong → 3 right. Q3: only C wrong → 4 right. Both votes are right.', 'Q2: B, E wrong → 3 correct. Q3: C mattum wrong → 4 correct. Rendu vote-um correct.'] },
      { pic: votePic(6, 0), on: [1, 2], upto: 3, vars: [K(4), K(5), K(6), so(6)], cap: ['Q4, Q5, Q6: one classifier wrong each (A, B, C) → 4 right votes each. The other four outvote the mistake.', 'Q4, Q5, Q6: ovvonnulayum oru classifier wrong (A, B, C) → ovvonnukkum 4 right votes. Matha naalu per mistake-a jeyikkuraanga.'] },
      { pic: votePic(7, 7), on: [1, 3], upto: 4, vars: [K(7), so(7)], cap: ['Q7: A, B and C are all wrong on the same question → only 2 right votes → the vote is wrong. Shared mistakes are what hurt an ensemble.', 'Q7: A, B, C moonum ore question-la wrong → 2 right votes mattum → vote wrong. Shared mistakes dhaan ensemble-a kedukkum.'] },
      { pic: votePic(10, 0), on: [1, 2], upto: 4, vars: [K(8), K(9), K(10), so(10)], cap: ['Q8: 4 right, Q9: 3 right (D, E wrong), Q10: 4 right. All three votes are right.', 'Q8: 4 correct, Q9: 3 correct (D, E wrong), Q10: 4 correct. Moonu vote-um correct.'] },
      { pic: votePic(10, 7), on: 4, upto: 5, vars: [acc, lv(L2s('ensemble', 'ensemble'), L2s('accuracy of the majority vote', 'majority vote accuracy'), '0.9', '9 ÷ 10', true), lv(L2s('Condorcet', 'Condorcet'), L2s('formula for 5 independent voters, p = 0.7', '5 independent voters, p = 0.7-ku formula'), f4(maj(5, 0.7)), '0.3087 + 0.36015 + 0.16807')], cap: ['The vote is right on 9 of 10 questions: 0.9 from members of 0.7. The formula for random independent mistakes predicts 0.837; here the mistakes happen to be spread even better.', 'Vote 10-la 9 questions correct: 0.7 members-la irundhu 0.9. Random independent mistakes-ku formula 0.837 sollum; inga mistakes innum nallaa parandhu irukku.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* the binomial terms of n = 5, p = 0.7 */
  condorcet(el){
    const V = [0, 1, 2, 3, 4, 5].map(k => pmf(5, 0.7, k)), top = Math.max(...V) * 1.1, LB = ['k = 0', 'k = 1', 'k = 2', 'k = 3', 'k = 4', 'k = 5'];
    const col = k => k >= 3 ? '#0f766e' : '#c9403a';
    const bars = upto => barPic(V.map((v, k) => (upto.includes(k) ? v : null)), V.map((v, k) => col(k)), top, LB, L2s('red = minority (vote wrong), green = majority (vote right)', 'red = minority (vote wrong), green = majority (vote correct)'));
    const lines = ['P(K = k) = C(5, k) · 0.7<sup>k</sup> · 0.3<sup>5 − k</sup>', L2s('k = 0, 1, 2 (minority): 0.00243 + 0.02835 + 0.1323 = 0.16308', 'k = 0, 1, 2 (minority): 0.00243 + 0.02835 + 0.1323 = 0.16308'), 'k = 3: 10 × 0.343 × 0.09 = 0.3087', 'k = 4: 5 × 0.2401 × 0.3 = 0.36015', 'k = 5: 1 × 0.16807 × 1 = 0.16807', 'P<sub>ens</sub> = 0.3087 + 0.36015 + 0.16807 = 0.83692', L2s('Check: 0.16308 + 0.83692 = 1', 'Check: 0.16308 + 0.83692 = 1'), L2s('Compare other n and p', 'Matha n, p-oda compare')];
    const T_ = (k, calc) => lv(`P(K = ${k})`, L2s(`exactly ${k} of 5 right`, `5-la sariyaa ${k} correct`), f5(V[k]), calc, true);
    const cmp = `<table class="t mini"><tr><th>n</th><th>p = 0.7</th><th>p = 0.6</th><th>p = 0.4</th></tr>${[1, 3, 5, 21].map(n => `<tr><td>${n}</td><td>${f4(maj(n, 0.7))}</td><td>${f4(maj(n, 0.6))}</td><td style="color:var(--red)">${f4(maj(n, 0.4))}</td></tr>`).join('')}</table>`;
    const frames = [
      { pic: bars([]), on: 0, vars: [lv('n', L2s('voters', 'voters'), '5', ''), lv('p', L2s('accuracy of each voter', 'ovvoru voter accuracy'), '0.7', ''), lv('need', L2s('smallest majority', 'minimum majority'), '3', '5 // 2 + 1', true)], cap: ['Five independent voters with p = 0.7. K, the number who are right, can be 0 to 5; each value has a binomial probability.', 'p = 0.7 irukura anju independent voters. Correct-aa irukuravanga ennikkai K 0 to 5 aagalaam; ovvoru value-kkum oru binomial probability.'] },
      { pic: bars([0, 1, 2]), on: 1, vars: [T_(0, '0.3⁵'), T_(1, '5 × 0.7 × 0.3⁴'), T_(2, '10 × 0.49 × 0.027')], cap: ['k = 0, 1, 2 are minorities: if only 2 or fewer are right, the vote is wrong. Together 0.16308.', 'k = 0, 1, 2 minorities: 2 illa kammi per correct-na vote wrong. Serthu 0.16308.'] },
      { pic: bars([0, 1, 2, 3]), on: 2, vars: [lv('C(5, 3)', L2s('ways to choose the 3 right voters', '3 correct voters-a choose panna vazhigal'), '10', '5! ÷ (3! 2!)'), T_(3, '10 × 0.343 × 0.09')], cap: ['k = 3: 10 ways to choose which 3 are right; each way has chance 0.7³ × 0.3² = 0.03087. Term 0.3087.', 'k = 3: endha 3 per correct nu choose panna 10 vazhi; ovvoru vazhikkum chance 0.7³ × 0.3² = 0.03087. Term 0.3087.'] },
      { pic: bars([0, 1, 2, 3, 4]), on: 3, vars: [lv('C(5, 4)', L2s('ways to choose the 4 right voters', '4 correct voters-a choose panna vazhigal'), '5', ''), T_(4, '5 × 0.2401 × 0.3')], cap: ['k = 4: 5 ways (choose the one wrong voter); term 0.36015, the tallest bar.', 'k = 4: 5 vazhi (wrong aagura oruthara choose pannunga); term 0.36015, periya bar.'] },
      { pic: bars([0, 1, 2, 3, 4, 5]), on: 4, vars: [T_(5, '0.7⁵')], cap: ['k = 5: all right, only one way: 0.7⁵ = 0.16807.', 'k = 5: ellaam correct, oru vazhi mattum: 0.7⁵ = 0.16807.'] },
      { pic: bars([0, 1, 2, 3, 4, 5]), on: 5, vars: [lv('P_ens', L2s('majority-vote accuracy', 'majority-vote accuracy'), f5(maj(5, 0.7)), '0.3087 + 0.36015 + 0.16807', true), lv(L2s('gain', 'gain'), L2s('over one voter', 'oru voter-a vida'), '+' + f4(maj(5, 0.7) - 0.7), '0.8369 − 0.7')], cap: ['Add the green bars: the vote of five 70% voters is right 83.7% of the time.', 'Green bars-a add pannunga: anju 70% voters-oda vote 83.7% correct.'] },
      { pic: bars([0, 1, 2, 3, 4, 5]), on: 6, vars: [lv(L2s('total', 'mottham'), L2s('all six bars', 'aaru bars-um'), '1.00000', '0.16308 + 0.83692')], cap: ['Check: the six probabilities add to 1. If your terms do not add to 1, an exponent is wrong.', 'Check: aaru probabilities-um serthaa 1. Unga terms 1 varala-na, oru exponent thappu.'] },
      { pic: cmp, on: 7, vars: [lv('n = 21, p = 0.7', '', f4(maj(21, 0.7)), L2s('more voters, higher', 'adhiga voters, adhigam'), true), lv('n = 21, p = 0.4', '', f4(maj(21, 0.4)), L2s('p < 0.5: falls', 'p < 0.5: irangum'), true)], cap: ['With p above 0.5 the accuracy climbs towards 1 as n grows; with p = 0.4 it falls towards 0.', 'p 0.5-ku mela-na n valara accuracy 1 pakkam erum; p = 0.4-na 0 pakkam irangum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* variance of the average of correlated models */
  corr(el){
    const lines = ['Var(f̄) = (1/n²) · Var(f<sub>1</sub> + … + f<sub>n</sub>)', '= (1/n²) · [ n·σ² + n(n − 1)·ρσ² ]', '= ρσ² + (1 − ρ)σ²/n', L2s('ρ = 0: σ²/n (independent members)', 'ρ = 0: σ²/n (independent members)'), L2s('ρ = 0.3: shared part 0.3σ²', 'ρ = 0.3: common part 0.3σ²'), L2s('ρ = 0.7: shared part 0.7σ²', 'ρ = 0.7: common part 0.7σ²'), L2s('ρ = 1: σ² (copies: no gain)', 'ρ = 1: σ² (copies: gain illa)'), L2s('n → ∞: only ρσ² is left (the floor)', 'n → ∞: ρσ² mattum meedhi (floor)')];
    const V = (rho, n, hot) => lv('Var', L2s(`variance of the average, ρ = ${rho}, n = ${n}`, `average variance, ρ = ${rho}, n = ${n}`), f4(avgVar(1, rho, n)) + ' σ²', `${rho} + ${f2(1 - rho)}/${n}`, hot);
    const frames = [
      { pic: `<div class="lhead">${L2s('Counting the terms of Var(f₁ + … + fₙ)', 'Var(f₁ + … + fₙ)-la terms ennuradhu')}</div><p>${L2s('n variances (σ² each) + n(n − 1) covariances (ρσ² each). For n = 10: 10 variances and 90 covariances.', 'n variances (ovvonnum σ²) + n(n − 1) covariances (ovvonnum ρσ²). n = 10-ku: 10 variances, 90 covariances.')}</p>`, on: [0, 1], upto: 2, vars: [lv(L2s('variances', 'variances'), L2s('one per model', 'model-ku onnu'), '10', 'n'), lv(L2s('covariances', 'covariances'), L2s('one per ordered pair i ≠ j', 'i ≠ j ordered pair-ku onnu'), '90', 'n(n − 1) = 10 × 9', true)], cap: ['The variance of a sum adds every variance and every covariance. Then the 1/n in front of the average comes out squared.', 'Sum-oda variance ovvoru variance-ayum ovvoru covariance-ayum add pannum. Appuram average-oda 1/n square aagi veliya varum.'] },
      { pic: varPic(0.3, 10), on: 2, upto: 3, vars: [lv(L2s('result', 'result'), L2s('divide by n² and rearrange', 'n²-aal divide panni arrange'), 'ρσ² + (1 − ρ)σ²/n', 'σ²/n + (n − 1)ρσ²/n', true)], cap: ['Dividing by n²: σ²/n + (n − 1)ρσ²/n = ρσ² + (1 − ρ)σ²/n. Red = shared, blue = the part that shrinks with n.', 'n²-aal divide: σ²/n + (n − 1)ρσ²/n = ρσ² + (1 − ρ)σ²/n. Red = common, blue = n-oda chinnadhaagura part.'] },
      { pic: varPic(0, 10), on: 3, upto: 4, vars: [V(0, 10, true)], cap: ['ρ = 0: nothing is shared. Ten independent models leave only 1/10 of the variance.', 'ρ = 0: edhuvum share illa. Pathu independent models variance-la 1/10 mattum meedhi vekkum.'] },
      { pic: varPic(0.3, 10), on: 4, upto: 5, vars: [V(0.3, 10, true)], cap: ['ρ = 0.3: 0.3 + 0.7/10 = 0.37. The red part 0.3 does not shrink.', 'ρ = 0.3: 0.3 + 0.7/10 = 0.37. Red part 0.3 chinnadhaagaadhu.'] },
      { pic: varPic(0.7, 10), on: 5, upto: 6, vars: [V(0.7, 10, true)], cap: ['ρ = 0.7: 0.7 + 0.03 = 0.73. Highly correlated members: averaging removes little.', 'ρ = 0.7: 0.7 + 0.03 = 0.73. Romba correlated members: averaging konjam dhaan remove pannum.'] },
      { pic: varPic(1, 10), on: 6, upto: 7, vars: [V(1, 10, true)], cap: ['ρ = 1: copies. The whole variance is shared: averaging 10 copies gives σ², no gain.', 'ρ = 1: copies. Mottha variance-um common: 10 copies average panna σ², gain illa.'] },
      { pic: varPic(0.3, 100), on: 7, upto: 8, vars: [V(0.3, 100, true), lv(L2s('floor', 'floor'), L2s('limit as n → ∞', 'n → ∞ limit'), '0.3 σ²', 'ρσ²')], cap: ['Even 100 models with ρ = 0.3 leave 0.307σ²: almost exactly the floor 0.3σ². More models stop helping; lower ρ is the only way down.', 'ρ = 0.3-oda 100 models-um 0.307σ² meedhi vekkum: kittatthatta floor 0.3σ². Adhiga models help pannaadhu; ρ-a korakkuradhu dhaan ore vazhi.'] },
      { pic: `${varPic(0.6, 50)}${varPic(0.3, 50)}`, on: 2, upto: 8, vars: [lv(L2s('bagged trees', 'bagged trees'), 'ρ ≈ 0.6, n = 50', f3(avgVar(1, 0.6, 50)) + ' σ²', '0.6 + 0.4/50'), lv('Random Forest', 'ρ ≈ 0.3, n = 50', f3(avgVar(1, 0.3, 50)) + ' σ²', '0.3 + 0.7/50', true)], cap: ['Random Forest (Topic 27) in one picture: the same 50 trees, but random features lower ρ from about 0.6 to 0.3, and the variance halves.', 'Random Forest (Topic 27) oru picture-la: ore 50 trees, aana random features ρ-a 0.6-la irundhu 0.3-ku korakkum, variance paadhiyaagum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The derivation and the cases', 'Derivation, cases'), speed: 3200 });
  },

  /* code trace: majority_accuracy(3, 0.7) line by line */
  codetrace(el){
    const code = PY_MAJ.split('\n').concat(['', 'print(round(majority_accuracy(3, 0.7), 4))']).map(esc);
    const pic = (k, out) => `<div class="lhead">${L2s('Patterns for n = 3', 'n = 3-ku patterns')}</div><table class="t mini"><tr><th>k</th><th>${L2s('patterns', 'patterns')}</th><th>C(3, k)</th><th>${L2s('term', 'term')}</th></tr>${[0, 1, 2, 3].map(j => `<tr style="${j === k ? 'background:#fff7e6;font-weight:700' : ''}${j >= 2 ? '' : 'color:#98a2b3'}"><td>${j}</td><td>${['WWW', 'RWW, WRW, WWR', 'RRW, RWR, WRR', 'RRR'][j]}</td><td>${comb(3, j)}</td><td>${f4(pmf(3, 0.7, j))}${j >= 2 ? '' : ' ' + L2s('(minority)', '(minority)')}</td></tr>`).join('')}</table>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const N = lv('n', L2s('number of voters', 'voters ennikkai'), '3', 'argument'), P = lv('p', L2s('accuracy of each voter', 'ovvoru voter accuracy'), '0.7', 'argument');
    const need = hot => lv('need', L2s('smallest majority', 'minimum majority'), '2', '3 // 2 + 1 = 1 + 1', hot);
    const tot = (v, calc, hot) => lv('total', L2s('sum of the terms so far', 'ippo varaikkum terms sum'), v, calc, hot);
    const K = (v, hot) => lv('k', L2s('number of right voters in this term', 'indha term-la correct voters'), String(v), 'range(2, 4)', hot);
    const term = (v, calc, hot) => lv('term', L2s('P(exactly k right)', 'P(sariyaa k correct)'), v, calc, hot);
    const frames = [
      { on: 10, pic: pic(-1), vars: [N, P], cap: ['The program calls <code>majority_accuracy(3, 0.7)</code>: three doctors, each right 70% of the time.', 'Program <code>majority_accuracy(3, 0.7)</code>-a call pannum: moonu doctors, ovvoruthar-um 70% correct.'] },
      { on: 2, pic: pic(-1), vars: [N, P], cap: ['Inside the function: n = 3, p = 0.7.', 'Function-kulla: n = 3, p = 0.7.'] },
      { on: 3, pic: pic(-1), vars: [need(true)], cap: ['need = 3 // 2 + 1 = 2: a majority of 3 needs at least 2 right votes. (// is integer division.)', 'need = 3 // 2 + 1 = 2: 3-oda majority-ku kammiyaa 2 right votes venum. (// integer division.)'] },
      { on: 4, pic: pic(-1), vars: [need(), tot('0', L2s('start', 'start'), true)], cap: ['total starts at 0; the loop will add one term per majority size.', 'total 0-la start; loop ovvoru majority size-kkum oru term add pannum.'] },
      { on: 5, pic: pic(2), vars: [K(2, true), tot('0', '')], cap: ['<code>range(2, 4)</code> gives k = 2, then 3. First k = 2.', '<code>range(2, 4)</code> k = 2, appuram 3 kudukkum. Modhalla k = 2.'] },
      { on: 6, pic: pic(2), vars: [K(2), term('0.441', '3 × 0.7² × 0.3¹ = 3 × 0.49 × 0.3', true)], cap: ['term = comb(3, 2) · 0.7² · 0.3¹ = 3 × 0.49 × 0.3 = 0.441: the three patterns RRW, RWR, WRR.', 'term = comb(3, 2) · 0.7² · 0.3¹ = 3 × 0.49 × 0.3 = 0.441: moonu patterns RRW, RWR, WRR.'] },
      { on: 7, pic: pic(2), vars: [term('0.441', ''), tot('0.441', '0 + 0.441', true)], cap: ['total = 0 + 0.441 = 0.441.', 'total = 0 + 0.441 = 0.441.'] },
      { on: 5, pic: pic(3), vars: [K(3, true), tot('0.441', '')], cap: ['Next round: k = 3.', 'Adutha round: k = 3.'] },
      { on: 6, pic: pic(3), vars: [K(3), term('0.343', '1 × 0.7³ × 0.3⁰ = 0.343 × 1', true)], cap: ['term = comb(3, 3) · 0.7³ · 0.3⁰ = 1 × 0.343 × 1 = 0.343: all three right (RRR). Note 0.3⁰ = 1.', 'term = comb(3, 3) · 0.7³ · 0.3⁰ = 1 × 0.343 × 1 = 0.343: moonum correct (RRR). 0.3⁰ = 1 nu gavanikkunga.'] },
      { on: 7, pic: pic(3), vars: [term('0.343', ''), tot('0.784', '0.441 + 0.343', true)], cap: ['total = 0.441 + 0.343 = 0.784.', 'total = 0.441 + 0.343 = 0.784.'] },
      { on: 5, pic: pic(-1), vars: [lv('k', L2s('loop finished', 'loop mudinjudhu'), '—', L2s('range(2, 4) has no more values (4 is excluded)', 'range(2, 4)-la innum values illa (4 sera-adhu)'), true), tot('0.784', '')], cap: ['range(2, 4) stops before 4, so the loop ends after k = 3.', 'range(2, 4) 4-ku munnaadi nikkum, so k = 3-ku appuram loop mudiyum.'] },
      { on: 8, pic: pic(-1), vars: [tot('0.784', L2s('returned', 'return aagudhu'), true)], cap: ['<code>return total</code>: 0.784 (floating point may show 0.7839999…).', '<code>return total</code>: 0.784 (floating point 0.7839999… nu kaattalaam).'] },
      { on: 10, pic: pic(-1, '0.784'), vars: [lv(L2s('printed', 'print'), L2s('rounded to 4 decimals', '4 decimals-ku round'), '0.784', 'round(0.784, 4)', true)], cap: ['Printed 0.784: the majority of three 70% doctors is right 78.4% of the time, as in the hand working.', '0.784 print aagudhu: moonu 70% doctors-oda majority 78.4% correct, hand working maadhiriye.'] },
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Majority (hard) vote', R`H(x) = \operatorname{mode}\{h_1(x), \ldots, h_n(x)\}`, 'The class predicted by the most members.'],
  ['Weighted vote', R`H(x) = \arg\max_c \sum_{i=1}^n w_i\,[h_i(x) = c],\qquad w_i = \ln\frac{p_i}{1-p_i}`, 'Better members count more; log-odds weights are best for independent members.'],
  ['Soft vote and averaging', R`H(x) = \arg\max_c \frac1n \sum_{i=1}^n P_i(c \mid x),\qquad \bar f(x) = \frac1n \sum_{i=1}^n f_i(x)`, 'Average the probabilities (classification) or the predictions (regression).'],
  ['Condorcet: majority-vote accuracy', R`P_{\text{ens}}(n, p) = \sum_{k=\lfloor n/2\rfloor+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}`, 'n independent voters, each right with probability p; tends to 1 if p > 0.5 and to 0 if p < 0.5.'],
  ['Bias–variance decomposition', R`E[(y - \hat f)^2] = \big(E[\hat f] - f\big)^2 + E\big[(\hat f - E[\hat f])^2\big] + \sigma_\varepsilon^2`, 'Expected squared error = bias² + variance + irreducible noise.'],
  ['Variance of an average', R`\operatorname{Var}\Big(\frac1n \sum_{i=1}^n \hat f_i\Big) = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{n}`, 'n models with variance σ² and pairwise correlation ρ; the floor ρσ² never averages away.'],
  ['Averaging keeps the bias', R`E\Big[\frac1n \sum_i \hat f_i\Big] = \bar f \;\Rightarrow\; \text{bias unchanged, variance} \downarrow`, 'Bagging reduces variance; boosting is needed to reduce bias.'],
];
const PH_TG = {
  'The class predicted by the most members.': `Adhiga members predict panna class.`,
  'Better members count more; log-odds weights are best for independent members.': `Nalla members-ku adhiga mathippu; independent members-ku log-odds weights best.`,
  'Average the probabilities (classification) or the predictions (regression).': `Probabilities-a (classification) illa predictions-a (regression) average pannu.`,
  'n independent voters, each right with probability p; tends to 1 if p > 0.5 and to 0 if p < 0.5.': `n independent voters, ovvoruthar-um p probability-la correct; p > 0.5-na 1-ku, p < 0.5-na 0-ku pogum.`,
  'Expected squared error = bias² + variance + irreducible noise.': `Expected squared error = bias² + variance + irreducible noise.`,
  'n models with variance σ² and pairwise correlation ρ; the floor ρσ² never averages away.': `Variance σ², jodi correlation ρ irukura n models; floor ρσ² average-la eppovum pogaadhu.`,
  'Bagging reduces variance; boosting is needed to reduce bias.': `Bagging variance-a korakkum; bias-a korakka boosting venum.`,
};

LESSONS.push({
 num: 25, co: 'CO3', k: 'K2', title: 'Why ensembles work',
 sub: 'Explain with Condorcet, bias–variance and correlation why voting and averaging many models beats one model, compute it by hand, and build voting ensembles in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
