/* Topic 29 · Bagging (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* the 10-row study-hours table: row Ri has hours = i; 1 = Pass, 0 = Fail (rows R4 and R8 are "noisy") */
const HRS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const RES = [0, 0, 0, 1, 0, 1, 1, 0, 1, 1];
/* the three bags drawn by np.random.default_rng(154).choice(10, size=10, replace=True), as row numbers 1..10 */
const BAGS = [[4, 6, 6, 7, 9, 3, 7, 2, 2, 10], [8, 1, 1, 6, 2, 9, 2, 9, 6, 3], [4, 5, 1, 10, 6, 9, 1, 5, 7, 1]];
const NEWPTS = [3.8, 5.2, 7.5];
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const PF = c => c ? 'Pass' : 'Fail';
const pfB = c => `<b style="color:${c ? 'var(--acc)' : 'var(--red)'}">${PF(c)}</b>`;
const pOut = n => Math.pow(1 - 1 / n, n);              // chance a row is never drawn in n draws
const uniq = a => [...new Set(a)].sort((p, q) => p - q);
const oobOf = (bag, n) => { const s = new Set(bag); const o = []; for (let r = 1; r <= n; r++) if (!s.has(r)) o.push(r); return o; };
/* best decision stump "Pass if x > t": thresholds halfway between neighbouring distinct values, fewest mistakes wins (first one on a tie) */
const stumpOf = (xs, ys) => {
  const vals = uniq(xs), tab = [];
  let best = null;
  for (let i = 0; i + 1 < vals.length; i++){
    const t = (vals[i] + vals[i + 1]) / 2;
    const err = xs.reduce((e, x, k) => e + ((x > t ? 1 : 0) !== ys[k] ? 1 : 0), 0);
    tab.push({ t, err });
    if (!best || err < best.err) best = { t, err };
  }
  return { t: best ? best.t : NaN, err: best ? best.err : NaN, tab };
};
const bagXY = (bag, X, Y) => ({ xs: bag.map(r => X[r - 1]), ys: bag.map(r => Y[r - 1]) });
const STUMPS = BAGS.map(b => { const { xs, ys } = bagXY(b, HRS, RES); return stumpOf(xs, ys); });
const TH = STUMPS.map(s => s.t);                         // 3.5, 4.5, 5.5
const voteOf = (x, ths) => ths.map(t => x > t ? 1 : 0);
const major = v => sum(v) * 2 > v.length ? 1 : 0;
/* OOB table: for each row, which bags did not contain it, their votes, the OOB prediction */
const oobTable = (bags, X, Y, ths) => X.map((x, i) => { const r = i + 1, ks = bags.map((b, k) => b.includes(r) ? -1 : k).filter(k => k >= 0), v = ks.map(k => x > ths[k] ? 1 : 0), p = v.length ? major(v) : null; return { r, x, y: Y[i], ks, v, p, ok: p === null ? null : p === Y[i] }; });
const OOB = oobTable(BAGS, HRS, RES, TH);
const OOB_USED = OOB.filter(o => o.p !== null).length, OOB_WRONG = OOB.filter(o => o.ok === false).length;   // 8, 3

/* tables used on the slides */
const DATA_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'Row' : 'Row'}</th><th>${en ? 'Hours studied' : 'Padicha hours'}</th><th>${en ? 'Result' : 'Result'}</th></tr>${HRS.map((h, i) => `<tr><td>R${i + 1}</td><td>${h}</td><td>${pfB(RES[i])}${i === 3 || i === 7 ? ' <span class="stepinfo">(noisy)</span>' : ''}</td></tr>`).join('')}</table>`;
const cnt = bag => { const c = {}; bag.forEach(r => { c[r] = (c[r] || 0) + 1; }); return c; };
const BAG_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'Bag' : 'Bag'}</th><th>${en ? 'Rows drawn (in order)' : 'Edutha rows (order-la)'}</th><th>${en ? 'Sorted' : 'Sorted'}</th><th>${en ? 'Unique' : 'Unique'}</th><th>OOB ${en ? 'rows' : 'rows'}</th></tr>${BAGS.map((b, k) => `<tr><td>${k + 1}</td><td>${b.join(', ')}</td><td>${b.slice().sort((p, q) => p - q).join(', ')}</td><td>${uniq(b).length} / 10</td><td><b>${oobOf(b, 10).map(r => 'R' + r).join(', ')}</b></td></tr>`).join('')}</table>`;
const STUMP_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'Bag' : 'Bag'}</th><th>${en ? 'Hours in the bag (result)' : 'Bag-la hours (result)'}</th><th>${en ? 'Candidate thresholds t : mistakes' : 'Threshold t : thappugal'}</th><th>${en ? 'Stump' : 'Stump'}</th></tr>${BAGS.map((b, k) => { const s = b.slice().sort((p, q) => p - q); return `<tr><td>${k + 1}</td><td>${s.map(r => `${r}<sub style="color:${RES[r - 1] ? 'var(--acc)' : 'var(--red)'}">${RES[r - 1] ? 'P' : 'F'}</sub>`).join(' ')}</td><td>${STUMPS[k].tab.map(o => o.t === TH[k] ? `<b style="color:var(--acc)">${o.t}:${o.err}</b>` : `${o.t}:${o.err}`).join(' · ')}</td><td><b>Pass if x &gt; ${TH[k]}</b></td></tr>`; }).join('')}</table>`;
const VOTE_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'New student (hours)' : 'Pudhu student (hours)'}</th><th>${en ? 'Stump 1 (> 3.5)' : 'Stump 1 (> 3.5)'}</th><th>${en ? 'Stump 2 (> 4.5)' : 'Stump 2 (> 4.5)'}</th><th>${en ? 'Stump 3 (> 5.5)' : 'Stump 3 (> 5.5)'}</th><th>${en ? 'Votes for Pass' : 'Pass votes'}</th><th>${en ? 'Bagged answer' : 'Bagged answer'}</th></tr>${NEWPTS.map(x => { const v = voteOf(x, TH); return `<tr><td>${x}</td>${v.map(pfB).map(s => `<td>${s}</td>`).join('')}<td>${sum(v)} / 3</td><td>${pfB(major(v))}</td></tr>`; }).join('')}</table>`;
const OOB_TABLE = (en = true) => `<table class="t mini"><tr><th>Row</th><th>${en ? 'Hours' : 'Hours'}</th><th>${en ? 'True' : 'Unmai'}</th><th>${en ? 'Not in bags' : 'Illaadha bags'}</th><th>${en ? 'OOB votes' : 'OOB votes'}</th><th>${en ? 'OOB prediction' : 'OOB prediction'}</th><th></th></tr>${OOB.map(o => `<tr><td>R${o.r}</td><td>${o.x}</td><td>${pfB(o.y)}</td><td>${o.ks.length ? o.ks.map(k => k + 1).join(', ') : '—'}</td><td>${o.v.length ? o.v.map(PF).join(', ') : '—'}</td><td>${o.p === null ? `<span class="stepinfo">${en ? 'no OOB vote (skip)' : 'OOB vote illa (skip)'}</span>` : pfB(o.p)}</td><td>${o.ok === null ? '' : o.ok ? '✓' : '<b style="color:var(--red)">✗</b>'}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* results of the scikit-learn experiments (computed in Python: make_moons(600, noise=0.35, random_state=1), 50/50 split, random_state=0) */
const SK = { single: 0.840, bagTest: 0.867, bagTrain: 0.997, oob: 0.833, leaves: 54 };
const BCURVE = [[1, 0.783], [2, 0.807], [5, 0.843], [10, 0.847], [20, 0.860], [50, 0.867], [100, 0.867]];
/* 20 repeats (random_state 0..19) for each B: [B, mean, std, min, max] of test accuracy */
const BREP = [[1, 0.8182, 0.0280, 0.773, 0.880], [2, 0.8093, 0.0209, 0.773, 0.860], [3, 0.8470, 0.0163, 0.817, 0.883], [5, 0.8527, 0.0109, 0.833, 0.870], [7, 0.8562, 0.0094, 0.837, 0.870], [10, 0.8497, 0.0124, 0.820, 0.883], [15, 0.8593, 0.0123, 0.833, 0.883], [20, 0.8603, 0.0117, 0.837, 0.883], [30, 0.8643, 0.0103, 0.843, 0.880], [40, 0.8635, 0.0080, 0.843, 0.880], [50, 0.8635, 0.0065, 0.850, 0.877], [75, 0.8640, 0.0051, 0.857, 0.873], [100, 0.8642, 0.0062, 0.850, 0.873]];

/* ── Python shared by the examples, the tasks and the code trace (no backslashes inside) ── */
const PY_DATA = `X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]          # hours studied: row Ri has X = i
y = [0, 0, 0, 1, 0, 1, 1, 0, 1, 1]           # 1 = Pass, 0 = Fail
bags = [[4, 6, 6, 7, 9, 3, 7, 2, 2, 10],     # row numbers drawn (seed 154)
        [8, 1, 1, 6, 2, 9, 2, 9, 6, 3],
        [4, 5, 1, 10, 6, 9, 1, 5, 7, 1]]`;
const PY_STUMP = `def best_stump(xs, ys):
    vals = sorted(set(xs))
    best_t, best_err = None, len(xs) + 1
    for a, b in zip(vals, vals[1:]):
        t = (a + b) / 2
        err = sum(1 for x, c in zip(xs, ys) if (1 if x > t else 0) != c)
        if err < best_err:
            best_t, best_err = t, err
    return best_t, best_err`;
const PY_VOTE = `def bag_vote(bags, x_new):
    votes = []
    for bag in bags:
        xs = [X[r - 1] for r in bag]
        ys = [y[r - 1] for r in bag]
        t, err = best_stump(xs, ys)
        votes.append(1 if x_new > t else 0)
    final = 1 if sum(votes) > len(votes) / 2 else 0
    return votes, final`;
const PY_MOONS = `X, y = make_moons(n_samples=600, noise=0.35, random_state=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.5, random_state=0)`;
const PY_RENT = `X = np.array([[600], [750], [800], [900], [1000], [1100], [1200], [1500]], dtype=float)
y = np.array([9, 11, 12, 15, 14, 18, 17, 24], dtype=float)     # rent in Rs thousand`;

/* ---------- Real life first: the loan officer in Chennai ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? One nervous expert, or many calm ones?', b: `
    <p class="big">Priya is a data scientist at a cooperative bank in Chennai. She trained a <b>deep decision tree</b> to approve or reject loans. It is 100% correct on the old customers. But every month, when a few new rows are added and the tree is trained again, its answers <b>jump around</b>: customers approved last month are suddenly rejected.</p>
    <ul class="pts">
      <li>She tried it: two deep trees trained on two slightly different random samples of the <b>same</b> customers <b>disagree on about 1 customer in 6</b> (16.7% of test customers, on our moons data).</li>
      <li>In Topic 28 we learnt that a <b>vote of many diverse models</b> is steadier than one model. But she has only <b>one</b> dataset. Where do many different trees come from?</li>
      <li>Trick: make many "new" datasets from the old one by <b>drawing rows at random with replacement</b> (a bootstrap sample). Train one tree on each, and let them <b>vote</b>.</li>
      <li>Two such committees of 100 trees disagree on only <b>2.5%</b> of customers, and test accuracy goes up from <b>0.840</b> (one tree) to <b>0.867</b>.</li>
    </ul>
    <div class="remember"><b>This is bagging = bootstrap aggregating</b> (Leo Breiman, 1996): many bootstrap samples → one model on each → vote (classification) or average (regression). It is the first real ensemble method of this unit, and the parent of Random Forest (Topic 30).</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: steadier loan and fraud decisions</div><div>🩺 <b>Hospitals</b>: many trees vote on a diagnosis</div><div>🌾 <b>Agriculture</b>: crop-yield prediction by averaging trees</div><div>📈 <b>Statistics</b>: bootstrap confidence intervals for any estimate</div></div>`,
  tb: `
    <p class="big">Priya Chennai-la oru cooperative bank-la data scientist. Loans approve / reject panna oru <b>deep decision tree</b> train pannaanga. Pazhaya customers-la 100% correct. Aana ovvoru maasamum konjam pudhu rows serthu thirumba train pannumbodhu, adhoda answers <b>thaavi thaavi maarudhu</b>: pona maasam approve aana customers ippo reject aaguraanga.</p>
    <ul class="pts">
      <li>Avanga try pannaanga: <b>ore</b> customers-oda rendu konjam vera vera random samples-la train panna rendu deep trees <b>6-la 1 customer-ku disagree</b> pannudhu (namma moons data-la 16.7% test customers).</li>
      <li>Topic 28-la <b>niraiya diverse models-oda vote</b> oru model-a vida steady nu kathukittom. Aana avangakitta <b>ore oru</b> dataset dhaan irukku. Niraiya vera vera trees enga irundhu varum?</li>
      <li>Trick: pazhaya dataset-la irundhu <b>rows-a random-aa, replacement-oda</b> eduthu niraiya "pudhu" datasets pannunga (bootstrap sample). Ovvonnulayum oru tree train panni, ellam <b>vote</b> pannattum.</li>
      <li>Appadi 100 trees irukura rendu committees <b>2.5%</b> customers-ku mattum dhaan disagree pannum; test accuracy <b>0.840</b> (oru tree)-la irundhu <b>0.867</b>-ku yerum.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan bagging = bootstrap aggregating</b> (Leo Breiman, 1996): niraiya bootstrap samples → ovvonnulayum oru model → vote (classification) illa average (regression). Indha unit-oda first real ensemble method, Random Forest-oda (Topic 30) appa.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: steady-aana loan, fraud decisions</div><div>🩺 <b>Hospitals</b>: niraiya trees diagnosis-ku vote</div><div>🌾 <b>Agriculture</b>: trees average panni crop-yield prediction</div><div>📈 <b>Statistics</b>: endha estimate-kkum bootstrap confidence intervals</div></div>`,
  help: { say: 'A deep tree changes a lot when the data changes a little (high variance). Bagging creates many slightly different training sets from one dataset, trains one tree on each, and votes. Averaging cancels most of the jumping around.',
    steps: [['Disagreement of two single deep trees (moons data, average of 10 pairs):', R`16.7\%`], ['Disagreement of two bagged committees of 100 trees:', R`2.5\%`], ['Test accuracy, one deep tree vs 100 bagged trees:', R`0.840 \rightarrow 0.867`], ['Bagging = Bootstrap + AGGregatING.', R`\text{bag} = \text{bootstrap} + \text{aggregate}`]],
    answer: 'Bagging turns one jumpy model into a steady committee: disagreement 16.7% → 2.5%, accuracy 0.840 → 0.867.',
    tg: { say: 'Data konjam maarinaa deep tree romba maarum (high variance). Bagging ore dataset-la irundhu konjam konjam vera vera niraiya training sets pannum, ovvonnulayum oru tree train panni vote pannum. Average panna thaavuradhu perumbaalum cancel aagidum.',
      steps: ['Rendu single deep trees-oda disagreement (moons data, 10 pairs average):', '100 trees irukura rendu bagged committees-oda disagreement:', 'Test accuracy, oru deep tree vs 100 bagged trees:', 'Bagging = Bootstrap + AGGregatING.'],
      answer: 'Bagging oru thaavura model-a steady committee-aa maathum: disagreement 16.7% → 2.5%, accuracy 0.840 → 0.867.' } },
  check: { q: 'Priya has only one dataset. How does bagging get many different training sets?', opts: [['By drawing rows at random with replacement, many times', 'Rows-a random-aa replacement-oda pala thadava edukkuradhu'], ['By collecting new customers every day', 'Dhinamum pudhu customers-a collect panradhu'], ['By sorting the rows in different orders', 'Rows-a vera vera order-la sort panradhu']], ans: 0,
    why: 'A bootstrap sample draws n rows from the same n rows with replacement. Each draw gives a slightly different dataset, with no new data needed. Sorting does not change what a tree learns.', hint: 'The word "bootstrap" means helping yourself with what you already have.',
    tg: { q: 'Priya-kitta ore oru dataset dhaan irukku. Bagging epdi niraiya vera vera training sets edukkudhu?', why: 'Bootstrap sample adhe n rows-la irundhu n rows-a replacement-oda edukkum. Ovvoru thadavaiyum konjam vera dataset kidaikkum, pudhu data venaam. Sort panradhaala tree kathukkuradhu maaraadhu.', hint: '"Bootstrap" na irukuradha vechae samaalikkuradhu.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`D_b = n \text{ draws from } D \text{ with replacement}`, 'idx = rng.choice(n, size=n, replace=True)', 'one bootstrap sample: n row numbers, repeats allowed', 'oru bootstrap sample: n row numbers, repeat aagalaam'],
  ['#0f766e', R`h_b = \text{learn}(D_b)`, 'tree = DecisionTreeClassifier().fit(X[idx], y[idx])', 'train one model on bag b only', 'bag b-la mattum oru model train pannu'],
  ['#d97706', R`H(x) = \text{majority}\{h_1(x), \ldots, h_B(x)\}`, 'votes.mean(axis=0) > 0.5', 'classification: the class with most votes', 'classification: adhiga votes vaangura class'],
  ['#6d4bc2', R`\hat f(x) = \tfrac{1}{B} \sum_{b=1}^{B} h_b(x)`, 'preds.mean(axis=0)', 'regression: the average of the B predictions', 'regression: B predictions-oda average'],
  ['#c9403a', R`P(\text{row out of } D_b) = (1 - \tfrac1n)^n \approx e^{-1}`, '(1 - 1 / n) ** n', 'chance a row is never drawn ≈ 0.368', 'oru row edukkave padaadha chance ≈ 0.368'],
  ['#2e44b8', R`\text{OOB}(i) = \{b : i \notin D_b\}`, 'out = ~np.isin(np.arange(n), idx)', 'the trees that never saw row i', 'row i-a paakkaadha trees'],
  ['#0f766e', R`\text{err}_{oob} = \tfrac{1}{|S|} \sum_{i \in S} [H_{oob}(x_i) \ne y_i]`, 'np.mean(oob_pred != y[has])', 'OOB error: vote of the unseen trees vs the truth', 'OOB error: paakkaadha trees-oda vote vs unmai'],
  ['#d97706', R`\text{Var} = \rho\sigma^2 + \tfrac{1-\rho}{B}\sigma^2`, 'rho * s2 + (1 - rho) * s2 / B', 'variance of the average of B correlated models', 'B correlated models-oda average-oda variance'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of bagging is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Two numpy facts you need.</b> (1) <code>rng.choice(n, size=n, replace=True)</code> gives n row <b>indices</b> 0 … n−1; use them as <code>X[idx]</code>, <code>y[idx]</code> so that features and labels stay together. (2) <code>votes.mean(axis=0)</code> averages down the B rows of the vote matrix (one row per tree), giving the share of Pass votes for every point.', '<b>Theriyanum-na rendu numpy facts.</b> (1) <code>rng.choice(n, size=n, replace=True)</code> 0 … n−1 row <b>indices</b> n kudukkum; adha <code>X[idx]</code>, <code>y[idx]</code>-nu use pannunga, appo features-um labels-um serndhe irukkum. (2) <code>votes.mean(axis=0)</code> vote matrix-oda B rows-a (tree-ku oru row) keezha average pannum; ovvoru point-kkum Pass votes pangu kidaikkum.')}</div>`,
  help: { say: 'Bagging in code is a loop: draw indices with replacement, fit a tree on those rows, store it. Prediction stacks the trees\' answers and takes the majority (or the mean). OOB uses the rows that each tree did not draw.',
    formula: [[R`H(x) = \text{majority}_b\, h_b(x),\quad h_b = \text{learn}(D_b)`, L2s('the whole method in one line', 'mottha method oru line-la')]],
    steps: [['Bootstrap indices.', R`\text{idx} \in \{0, \ldots, n-1\}^n`], ['Fit on the bag.', R`h_b = \text{fit}(X[\text{idx}], y[\text{idx}])`], ['Vote matrix of shape B × m (m points).', R`V_{b,j} = h_b(x_j) \in \{0, 1\}`], ['Share of Pass votes per point, then threshold.', R`\bar V_j = \tfrac1B \sum_b V_{b,j},\quad H(x_j) = [\bar V_j > 0.5]`]],
    answer: 'choice(replace=True) → fit on X[idx], y[idx] → stack predictions → mean over axis 0 → > 0.5.',
    tg: { say: 'Code-la bagging oru loop: replacement-oda indices edu, andha rows-la tree fit pannu, store pannu. Prediction trees-oda answers-a adukki majority (illa mean) edukkum. OOB ovvoru tree-um edukkaadha rows-a use pannum.',
      steps: ['Bootstrap indices.', 'Bag-la fit.', 'B × m vote matrix (m points).', 'Ovvoru point-kkum Pass votes pangu, appuram threshold.'],
      answer: 'choice(replace=True) → X[idx], y[idx]-la fit → predictions adukku → axis 0-la mean → > 0.5.' } },
  check: { q: 'Which Python line makes one bootstrap sample of n rows?', opts: ['<code>idx = rng.choice(n, size=n, replace=True)</code>', '<code>idx = rng.choice(n, size=n, replace=False)</code>', '<code>idx = rng.permutation(n)[:n // 2]</code>'], ans: 0,
    why: 'A bootstrap sample has n draws with replacement, so repeats are allowed. replace=False with size n just shuffles all n rows (every row exactly once); half a permutation is subsampling without replacement (pasting).', hint: 'Repeats must be possible.',
    tg: { q: 'n rows-oda oru bootstrap sample-a endha Python line pannum?', why: 'Bootstrap sample-la n draws replacement-oda, so repeat aagalaam. replace=False, size n na ella n rows-um oru thadava shuffle mattum; arai permutation = replacement illaadha subsampling (pasting).', hint: 'Repeat aaga mudiyanum.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">Bagging(D, B, learner)            // D has n rows, B = number of bags
 1  for b = 1 … B:
 2      D_b ← n rows drawn from D at random WITH replacement   // bootstrap sample
 3      h_b ← learner trained on D_b                           // e.g. a deep tree
 4  return the ensemble {h_1, …, h_B}

Predict(x):
 5  classification:  H(x) = the class that most h_b(x) vote for   (majority vote)
 6  regression:      H(x) = ( h_1(x) + … + h_B(x) ) / B          (average)</pre>`;
const PSEUDO_TG = `<pre class="cb">Bagging(D, B, learner)            // D-la n rows, B = bags ennikkai
 1  b = 1 … B varaikkum:
 2      D_b ← D-la irundhu random-aa REPLACEMENT-oda n rows    // bootstrap sample
 3      h_b ← D_b-la train panna learner                        // e.g. deep tree
 4  ensemble {h_1, …, h_B}-a return pannu

Predict(x):
 5  classification:  H(x) = adhiga h_b(x) vote panra class      (majority vote)
 6  regression:      H(x) = ( h_1(x) + … + h_B(x) ) / B          (average)</pre>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The data, and the words of this topic', b: `
    <p class="big">Our hand example: <b>10 students</b>, the hours they studied per day, and whether they <b>passed</b>. Row R<i>i</i> studied <i>i</i> hours. Two rows are "noisy" (R4 passed with little study, R8 failed with a lot), like real data.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div>
    <div class="glossary">
      <div><b>Sampling with replacement</b>Pick a row, write it down, put it <b>back</b>; the same row can be picked again.</div>
      <div><b>Bootstrap sample (bag) D<sub>b</sub></b>n rows drawn from the n rows of D with replacement.</div>
      <div><b>Base learner h<sub>b</sub></b>The model trained on one bag (here a stump; in practice a deep tree).</div>
      <div><b>Aggregation</b>Combining the B answers: majority vote (classes) or average (numbers).</div>
      <div><b>Unstable learner</b>A model that changes a lot when the data changes a little (deep tree). Bagging helps it.</div>
      <div><b>Out-of-bag (OOB) row</b>A row that a given bag did not pick (about 36.8% of rows).</div>
      <div><b>OOB error</b>Error of the vote made only by trees that never saw the row: a free test.</div>
      <div><b>Decision stump</b>A one-question tree: "Pass if hours &gt; t".</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> draw 3 bags from this table, train 3 stumps, let them vote on new students, compute the OOB error by hand, and then do the same with real trees in Python.</div>`,
    tb: `
    <p class="big">Namma hand example: <b>10 students</b>, dhinamum evlo hours padichaanga, <b>pass</b> aanaangala. Row R<i>i</i> <i>i</i> hours padichaanga. Rendu rows "noisy" (R4 konjam padichum pass, R8 niraiya padichum fail), real data maadhiri.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div>
    <div class="glossary">
      <div><b>Sampling with replacement</b>Oru row edu, ezhudhu, thirumba <b>ulla podu</b>; adhe row thirumba varalaam.</div>
      <div><b>Bootstrap sample (bag) D<sub>b</sub></b>D-oda n rows-la irundhu replacement-oda edutha n rows.</div>
      <div><b>Base learner h<sub>b</sub></b>Oru bag-la train panna model (inga stump; practice-la deep tree).</div>
      <div><b>Aggregation</b>B answers-a serkradhu: majority vote (classes) illa average (numbers).</div>
      <div><b>Unstable learner</b>Data konjam maarinaa romba maarura model (deep tree). Bagging adhukku help pannum.</div>
      <div><b>Out-of-bag (OOB) row</b>Oru bag edukkaadha row (kittatthatta 36.8% rows).</div>
      <div><b>OOB error</b>Andha row-a paakkaadha trees mattum podura vote-oda error: free test.</div>
      <div><b>Decision stump</b>Oru question tree: "hours &gt; t-na Pass".</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> indha table-la irundhu 3 bags edukkanum, 3 stumps train pannanum, pudhu students mela vote poda vekkanum, OOB error-a kaila kandupidikkanum, appuram adhe Python-la real trees-oda pannanum.</div>`,
    help: { say: 'Sampling with replacement means every draw is from the full table, so a row can come many times or never. A bag is n such draws. Each bag trains one model; the models then vote.',
      words: [['With replacement', L2s('the picked item goes back before the next pick', 'edutha item adutha pick-ku munnaadi thirumba ulla pogum')], ['Bag', L2s('another name for one bootstrap sample', 'oru bootstrap sample-oda innoru peru')], ['Aggregate', L2s('combine many answers into one', 'niraiya answers-a onnaa serkradhu')]],
      symbols: [[T('n'), L2s('number of rows in D', 'D-la rows ennikkai'), '10'], [T('B'), L2s('number of bags (models)', 'bags (models) ennikkai'), '3 here'], [T(R`D_b`), L2s('bag number b', 'bag number b'), 'n = 10 rows each'], [T(R`h_b`), L2s('model trained on bag b', 'bag b-la train aana model'), 'a stump']],
      steps: [['Chance that one draw picks a given row (say R4):', R`\tfrac{1}{n} = \tfrac{1}{10} = 0.1`], ['Chance that one draw misses R4:', R`1 - \tfrac1{10} = 0.9`], ['Draws are independent (the row goes back), so for 10 draws:', R`P(\text{R4 never picked}) = 0.9^{10} = 0.349`], ['So on average about 3.5 of the 10 rows are left out of each bag.', R`10 \times 0.349 = 3.49`]],
      answer: 'Each draw picks a row with chance 1/10; a row misses all 10 draws with chance 0.9¹⁰ = 0.349.',
      tg: { say: 'Replacement-oda sampling na ovvoru draw-um full table-la irundhu, so oru row pala thadava varalaam illa varave varaadhu. Oru bag = appadi n draws. Ovvoru bag-um oru model train pannum; appuram models vote podum.',
        steps: ['Oru draw oru kurippitta row-a (R4) edukkura chance:', 'Oru draw R4-a miss panra chance:', 'Draws independent (row thirumba ulla pogum), so 10 draws-ku:', 'So average-aa ovvoru bag-layum 10-la kittatthatta 3.5 rows vittu pogum.'],
        answer: 'Ovvoru draw-um 1/10 chance-la oru row-a edukkum; oru row 10 draws-ayum miss panra chance 0.9¹⁰ = 0.349.' } },
    check: { q: 'We draw a bag of 10 rows with replacement from our 10 students. Which statement is true?', opts: [['Some students may appear twice and some not at all', 'Sila students rendu thadava varalaam, sila per varave maattaanga'], ['Every student appears exactly once', 'Ovvoru student-um sariyaa oru thadava varuvaanga'], ['A student can appear at most once', 'Oru student maximum oru thadava dhaan varalaam']], ans: 0,
      why: 'The row goes back after each pick, so repeats are possible, and then some other rows must be missing (10 slots in total). Exactly once each would be sampling without replacement of all rows.', hint: 'With replacement = the row goes back into the table.',
      tg: { q: 'Namma 10 students-la irundhu replacement-oda 10 rows bag edukkurom. Edhu unmai?', why: 'Ovvoru pick-kkum appuram row thirumba pogum, so repeat aagalaam; appo vera sila rows kandippa miss aagum (mottham 10 slots). Ovvoruthar-um sariyaa oru thadava na replacement illaadha sampling.', hint: 'Replacement-oda = row thirumba table-kulla pogum.' } } },

  { k: 'New word', t: 'Bootstrap sample: draw n rows with replacement', b: `
    ${wordBox('Bootstrap sample (a "bag")', 'Put the 10 row numbers in a box. Pull one out, write it down, put it back, shake, and repeat 10 times. The list you wrote is one bag: some rows appear twice or more, some never.', `${T(R`D_b = (x_{i_1}, \ldots, x_{i_n})`)} with ${T(R`i_1, \ldots, i_n`)} drawn independently and uniformly from ${T(R`\{1, \ldots, n\}`)}. Each row appears ${T(R`\text{Binomial}(n, \tfrac1n)`)} times.`, 'Every bag is a slightly different training set from the same data. Different bags → different trees → useful diversity for the vote. The rows a bag missed give a free test set (OOB).', { plain: '10 row numbers-a oru box-la podunga. Onnu edunga, ezhudhunga, thirumba podunga, kulukkunga, 10 thadava repeat pannunga. Neenga ezhudhuna list = oru bag: sila rows rendu-moonu thadava, sila rows varave varaadhu.', ml: 'Ovvoru bag-um adhe data-la irundhu konjam vera training set. Vera bags → vera trees → vote-ku useful diversity. Bag miss panna rows free test set (OOB) kudukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 10 rows with a counter of how many times each was drawn, and the bag so far. <b>Left:</b> the rule. <b>Right:</b> every number and where it comes from. These are the real draws of <code>np.random.default_rng(154)</code>.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 10 rows, ovvonnum evlo thadava edukkapattadhu nu counter, ippo varaikkum bag. <b>Left:</b> rule. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu. Idhu <code>np.random.default_rng(154)</code>-oda real draws.')}</p>
    <div class="anim" data-anim="bootstrap"></div>`,
    help: { say: 'Each of the n draws is independent and picks any row with chance 1/n. So a row can be picked 0, 1, 2, … times. The number of times follows a binomial distribution with n trials and p = 1/n.',
      words: [['Uniform', L2s('every row has the same chance', 'ovvoru row-kkum ore chance')], ['Independent draws', L2s('one draw does not change the chances of the next', 'oru draw adutha draw-oda chance-a maathaadhu')], ['Binomial(n, p)', L2s('number of successes in n independent tries, each with chance p', 'n independent tries-la successes ennikkai, ovvonnukkum chance p')]],
      formula: [[R`P(\text{row drawn exactly } k \text{ times}) = \binom{n}{k}\left(\tfrac1n\right)^k\left(1-\tfrac1n\right)^{n-k}`, L2s('binomial with p = 1/n', 'p = 1/n binomial')]],
      steps: [['n = 10. Never drawn (k = 0):', R`0.9^{10} = 0.3487`], ['Exactly once (k = 1):', R`10 \times 0.1 \times 0.9^{9} = 0.3874`], ['Exactly twice (k = 2):', R`45 \times 0.01 \times 0.9^{8} = 0.1937`], ['Three or more times:', R`1 - 0.3487 - 0.3874 - 0.1937 = 0.0702`], ['Average number of times a row is drawn:', R`n \cdot \tfrac1n = 1`]],
      answer: 'For n = 10: never 34.9%, once 38.7%, twice 19.4%, three or more 7.0%; on average once.',
      tg: { say: 'n draws ovvonnum independent, endha row-ayum 1/n chance-la edukkum. So oru row 0, 1, 2, … thadava varalaam. Evlo thadava nu binomial distribution follow pannum (n tries, p = 1/n).',
        steps: ['n = 10. Edukkave padala (k = 0):', 'Sariyaa oru thadava (k = 1):', 'Sariyaa rendu thadava (k = 2):', 'Moonu illa adhukku mela:', 'Oru row average-aa evlo thadava varum:'],
        answer: 'n = 10-ku: varave illa 34.9%, oru thadava 38.7%, rendu thadava 19.4%, moonu+ 7.0%; average-aa oru thadava.' } },
    check: { q: 'In bag 1 the draws were R4, R6, R6, R7, R9, R3, R7, R2, R2, R10. How many different rows does it contain?', opts: ['7', '10', '6'], ans: 0,
      why: 'The different rows are R2, R3, R4, R6, R7, R9, R10: 7 rows. R2, R6 and R7 came twice; R1, R5, R8 never came (they are out-of-bag).', hint: 'Cross out repeats and count what is left.',
      tg: { q: 'Bag 1-la draws R4, R6, R6, R7, R9, R3, R7, R2, R2, R10. Adhula evlo vera vera rows?', why: 'Vera vera rows R2, R3, R4, R6, R7, R9, R10: 7 rows. R2, R6, R7 rendu thadava vandhuchu; R1, R5, R8 varave illa (avanga out-of-bag).', hint: 'Repeats-a adichitu meedhiya ennunga.' } } },

  { k: 'Theory', t: 'How many rows does a bag miss? (1 − 1/n)ⁿ → 1/e ≈ 0.368', b: `
    <div class="fbox big">${T(R`P(\text{a given row is never drawn}) = \left(1 - \tfrac{1}{n}\right)^{n} \;\xrightarrow{\;n \to \infty\;}\; e^{-1} \approx 0.368`)}</div>
    <p>So a bag contains about ${T(R`1 - 0.368 = 0.632`)} = <b>63.2% unique rows</b>; the other 36.8% of the n slots are filled by repeats. The limit is reached quickly:</p>
    <table class="t"><tr><th>n</th><th>${T(R`(1-\frac1n)^n`)} = P(row out)</th><th>unique share ${T(R`1-(1-\frac1n)^n`)}</th><th>expected unique rows</th><th>expected OOB rows</th></tr>
      ${[5, 10, 100, 1000].map(n => `<tr><td>${n}</td><td>${f4(pOut(n))}</td><td>${f4(1 - pOut(n))}</td><td>${f3(n * (1 - pOut(n)))}</td><td>${f3(n * pOut(n))}</td></tr>`).join('')}
      <tr><td>∞</td><td>${T(R`e^{-1} = 0.3679`)}</td><td>0.6321</td><td>0.632 n</td><td>0.368 n</td></tr></table>
    <div class="remember"><b>Exam line:</b> "Each bootstrap sample contains on average 63.2% of the distinct training examples; the remaining 36.8% are out-of-bag." Our 3 bags had 7, 6 and 7 unique rows (average 6.67), close to the expected 6.51 for n = 10.</div>`,
    tb: `
    <div class="fbox big">${T(R`P(\text{a given row is never drawn}) = \left(1 - \tfrac{1}{n}\right)^{n} \;\xrightarrow{\;n \to \infty\;}\; e^{-1} \approx 0.368`)}</div>
    <p>So oru bag-la kittatthatta ${T(R`1 - 0.368 = 0.632`)} = <b>63.2% unique rows</b> irukkum; meedhi 36.8% slots repeats-aal fill aagum. Limit romba seekiram vandhudum:</p>
    <table class="t"><tr><th>n</th><th>${T(R`(1-\frac1n)^n`)} = P(row out)</th><th>unique pangu ${T(R`1-(1-\frac1n)^n`)}</th><th>expected unique rows</th><th>expected OOB rows</th></tr>
      ${[5, 10, 100, 1000].map(n => `<tr><td>${n}</td><td>${f4(pOut(n))}</td><td>${f4(1 - pOut(n))}</td><td>${f3(n * (1 - pOut(n)))}</td><td>${f3(n * pOut(n))}</td></tr>`).join('')}
      <tr><td>∞</td><td>${T(R`e^{-1} = 0.3679`)}</td><td>0.6321</td><td>0.632 n</td><td>0.368 n</td></tr></table>
    <div class="remember"><b>Exam line:</b> "Ovvoru bootstrap sample-layum average-aa 63.2% distinct training examples irukkum; meedhi 36.8% out-of-bag." Namma 3 bags-la 7, 6, 7 unique rows (average 6.67), n = 10-ku expected 6.51-ku pakkam.</div>`,
    derive: { title: 'Derivation of (1 − 1/n)ⁿ and its limit 1/e', steps: [
      ['One draw picks a particular row with chance 1/n, so it misses that row with chance:', R`P(\text{miss in one draw}) = 1 - \tfrac1n`],
      ['The n draws are independent (with replacement), so multiply the n miss chances:', R`P(\text{miss in all } n \text{ draws}) = \left(1 - \tfrac1n\right)^n`],
      ['Take the logarithm and use ln(1 − u) ≈ −u − u²/2 for small u = 1/n:', R`n \ln\!\left(1 - \tfrac1n\right) = n\left(-\tfrac1n - \tfrac{1}{2n^2} - \cdots\right) = -1 - \tfrac{1}{2n} - \cdots`],
      ['As n → ∞ the logarithm tends to −1, so the probability tends to e⁻¹:', R`\lim_{n\to\infty}\left(1 - \tfrac1n\right)^n = e^{-1} = 0.3679`],
      ['Expected unique rows = n × P(row is drawn at least once) (sum of n indicators):', R`E[\#\text{unique}] = n\left(1 - (1 - \tfrac1n)^n\right) \approx 0.632\,n`]],
      tg: { title: '(1 − 1/n)ⁿ, adhoda limit 1/e derivation', steps: [
        'Oru draw oru kurippitta row-a 1/n chance-la edukkum, so adha miss panra chance:',
        'n draws independent (replacement-oda), so n miss chances-ayum multiply pannunga:',
        'Logarithm edunga, chinna u = 1/n-ku ln(1 − u) ≈ −u − u²/2 use pannunga:',
        'n → ∞ aagumbodhu logarithm −1-ku pogum, so probability e⁻¹-ku pogum:',
        'Expected unique rows = n × P(row kammiyaa oru thadava varum) (n indicators-oda sum):'] } },
    help: { say: 'For a row to be left out, every one of the n draws must miss it. Each draw misses it with chance 1 − 1/n, and the draws are independent, so we multiply: (1 − 1/n)ⁿ. This number settles at 1/e ≈ 0.368 when n is large.',
      symbols: [[T('n'), L2s('rows in the data = draws per bag', 'data-la rows = bag-ku draws'), '5, 10, 100'], [T('e'), L2s('Euler\'s number, base of natural log', 'Euler number, natural log base'), '2.71828'], [T(R`e^{-1}`), L2s('1 divided by e', '1 ÷ e'), '0.3679']],
      steps: [['n = 5:', R`(1 - \tfrac15)^5 = 0.8^5 = 0.3277;\quad \text{unique} = 0.6723`], ['n = 10:', R`(1 - \tfrac1{10})^{10} = 0.9^{10} = 0.3487;\quad \text{unique} = 0.6513`], ['n = 100:', R`(1 - \tfrac1{100})^{100} = 0.99^{100} = 0.3660;\quad \text{unique} = 0.6340`], ['Limit:', R`e^{-1} = \tfrac{1}{2.71828} = 0.3679;\quad \text{unique} = 0.6321`], ['Expected unique rows for n = 10:', R`10 \times 0.6513 = 6.513`]],
      answer: 'P(out) = 0.328, 0.349, 0.366 for n = 5, 10, 100 → 1/e = 0.368; unique share → 63.2%.',
      tg: { say: 'Oru row vittu poga, n draws ellame adha miss pannanum. Ovvoru draw-um 1 − 1/n chance-la miss pannum, draws independent, so multiply: (1 − 1/n)ⁿ. n periyadhaana indha number 1/e ≈ 0.368-la settle aagum.',
        steps: ['n = 5:', 'n = 10:', 'n = 100:', 'Limit:', 'n = 10-ku expected unique rows:'],
        answer: 'n = 5, 10, 100-ku P(out) = 0.328, 0.349, 0.366 → 1/e = 0.368; unique pangu → 63.2%.' } },
    check: { q: 'A dataset has n = 1000 rows. About how many rows are out-of-bag for one bootstrap sample?', opts: ['368', '632', '500'], ans: 0,
      why: 'P(row out) = 0.999¹⁰⁰⁰ = 0.3677 ≈ 1/e, so about 1000 × 0.368 = 368 rows are out-of-bag. 632 is the number of unique rows IN the bag.', hint: 'Out-of-bag share ≈ 1/e.',
      tg: { q: 'Dataset-la n = 1000 rows. Oru bootstrap sample-ku kittatthatta evlo rows out-of-bag?', why: 'P(row out) = 0.999¹⁰⁰⁰ = 0.3677 ≈ 1/e, so kittatthatta 1000 × 0.368 = 368 rows out-of-bag. 632 = bag-KULLA irukura unique rows.', hint: 'Out-of-bag pangu ≈ 1/e.' } } },

  { k: 'The algorithm', t: "Breiman's bagging: B bags → B models → vote or average", b: `
    ${PSEUDO_EN}
    <table class="t"><tr><th>Step</th><th>What it does</th><th>Notes</th></tr>
      <tr><td>2</td><td>Bootstrap: draw n rows with replacement.</td><td>Each bag ≈ 63.2% unique rows; the bags are different from each other.</td></tr>
      <tr><td>3</td><td>Train the same kind of model on every bag, <b>independently</b>.</td><td>The B trainings can run <b>in parallel</b> (different CPU cores): scikit-learn's <code>n_jobs=-1</code>.</td></tr>
      <tr><td>5</td><td><b>Classification:</b> majority (plurality) vote. Soft version: average the class probabilities and take the largest.</td><td>Use an odd B for two classes, or many bags, to avoid ties.</td></tr>
      <tr><td>6</td><td><b>Regression:</b> average of the B numbers.</td><td>Averaging is where the variance drops (next slide).</td></tr></table>
    <div class="remember">Bagging changes only the <b>data</b> each model sees, never the learning algorithm. That is why it works with any learner, and why it helps most when the learner is <b>unstable</b>.</div>`,
    tb: `
    ${PSEUDO_TG}
    <table class="t"><tr><th>Step</th><th>Enna pannudhu</th><th>Notes</th></tr>
      <tr><td>2</td><td>Bootstrap: replacement-oda n rows edu.</td><td>Ovvoru bag-um ≈ 63.2% unique rows; bags onnukku onnu vera.</td></tr>
      <tr><td>3</td><td>Ovvoru bag-layum adhe maadhiri model-a <b>thani thaniyaa</b> train pannu.</td><td>B trainings-um <b>parallel</b>-aa odalaam (vera vera CPU cores): scikit-learn <code>n_jobs=-1</code>.</td></tr>
      <tr><td>5</td><td><b>Classification:</b> majority (plurality) vote. Soft version: class probabilities-a average panni periyadha edu.</td><td>Rendu classes-ku odd B, illa niraiya bags use pannunga, appo tie varaadhu.</td></tr>
      <tr><td>6</td><td><b>Regression:</b> B numbers-oda average.</td><td>Average panradhaala dhaan variance korayudhu (adutha slide).</td></tr></table>
    <div class="remember">Bagging ovvoru model-um paakkura <b>data</b>-va mattum maathum, learning algorithm-a eppovum maathaadhu. Adhanaala endha learner-oda-um work aagum; learner <b>unstable</b>-aa irundhaa romba help pannum.</div>`,
    help: { say: 'Bagging has two halves: bootstrap (make B different training sets) and aggregate (combine the B answers). For classes we vote, for numbers we average.',
      words: [['Majority vote', L2s('the class chosen by more than half (or the most) of the models', 'paadhikku mela (illa adhigamaana) models choose panra class')], ['Soft vote', L2s('average the predicted probabilities, then pick the largest', 'predicted probabilities-a average panni periyadha edu')], ['Parallel', L2s('the B models do not depend on each other, so they can be trained at the same time', 'B models onnukku onnu depend illa, so ore neraththula train pannalaam')]],
      formula: [[R`H(x) = \arg\max_{c} \sum_{b=1}^{B} [h_b(x) = c]`, L2s('majority vote', 'majority vote')], [R`\hat f(x) = \frac{1}{B}\sum_{b=1}^{B} h_b(x)`, L2s('average for regression', 'regression-ku average')]],
      steps: [['Three stumps say Pass, Pass, Fail for a student.', R`\sum [h_b = \text{Pass}] = 2,\ \sum [h_b = \text{Fail}] = 1`], ['Majority vote.', R`H = \text{Pass}\ (2 > 1)`], ['Three regression trees predict rents 18, 22, 17 (₹ thousand).', R`\hat f = \tfrac{18 + 22 + 17}{3} = 19`], ['Soft vote: P(Pass) from 3 trees = 0.9, 0.6, 0.2.', R`\tfrac{0.9 + 0.6 + 0.2}{3} = 0.567 > 0.5 \Rightarrow \text{Pass}`]],
      answer: 'Classification: argmax of the vote counts (or of the averaged probabilities). Regression: the mean of the B predictions.',
      tg: { say: 'Bagging-ku rendu paadhi: bootstrap (B vera vera training sets pannu), aggregate (B answers-a serthu). Classes-ku vote, numbers-ku average.',
        steps: ['Oru student-ku moonu stumps Pass, Pass, Fail sollum.', 'Majority vote.', 'Moonu regression trees rent 18, 22, 17 (₹ thousand) predict pannum.', 'Soft vote: 3 trees-oda P(Pass) = 0.9, 0.6, 0.2.'],
        answer: 'Classification: vote counts-oda argmax (illa average probabilities-oda). Regression: B predictions-oda mean.' } },
    check: { q: 'Five bagged regression trees predict a house price of 40, 42, 38, 45 and 35 lakh. What does bagging output?', opts: ['40 lakh', '42 lakh', ['45 lakh (the largest)', '45 lakh (periyadhu)']], ans: 0,
      why: 'Regression bagging averages: (40 + 42 + 38 + 45 + 35) / 5 = 200 / 5 = 40 lakh. There is no vote for numbers.', hint: 'Add the five numbers and divide by 5.',
      tg: { q: 'Anju bagged regression trees oru veetu vilai 40, 42, 38, 45, 35 lakh nu predict pannudhu. Bagging enna output kudukkum?', why: 'Regression bagging average pannum: (40 + 42 + 38 + 45 + 35) / 5 = 200 / 5 = 40 lakh. Numbers-ku vote illa.', hint: 'Anju numbers-ayum add panni 5-aal divide pannunga.' } } },

  { k: 'Theory', t: 'Why bagging reduces variance (and which learners it helps)', b: `
    <p>Recall from Topic 28: error = bias² + variance + noise. Let each bagged model's prediction have variance ${T(R`\sigma^2`)} and let any two of them have correlation ${T(R`\rho`)} (they share most of their data, so ${T(R`\rho > 0`)}). Then</p>
    <div class="fbox big">${T(R`\operatorname{Var}\!\left(\frac{1}{B}\sum_{b=1}^{B} h_b(x)\right) = \rho\,\sigma^2 + \frac{1-\rho}{B}\,\sigma^2`)}</div>
    <ul class="pts"><li>The second part <b>shrinks like 1/B</b>: more bags, less wobble. The first part ${T(R`\rho\sigma^2`)} stays: bagging cannot beat the correlation (Random Forest attacks ρ in Topic 30).</li>
    <li>The <b>bias</b> of the average is about the bias of one model: bagging does not fix a model that is too simple.</li></ul>
    <table class="t"><tr><th>Learner (moons data)</th><th>Type</th><th>Alone</th><th>Bagged (100)</th><th>Verdict</th></tr>
      <tr><td>Deep decision tree</td><td>low bias, <b>high variance</b> (unstable)</td><td>0.840</td><td><b>0.867</b></td><td>✅ helps</td></tr>
      <tr><td>kNN (k = 15)</td><td>stable</td><td>0.880</td><td>0.877</td><td>no gain</td></tr>
      <tr><td>Gaussian Naive Bayes</td><td>stable</td><td>0.843</td><td>0.840</td><td>no gain</td></tr>
      <tr><td>Decision stump</td><td><b>high bias</b></td><td>0.747</td><td>0.770</td><td>small gain, still poor</td></tr></table>`,
    tb: `
    <p>Topic 28 nyaabagam: error = bias² + variance + noise. Ovvoru bagged model prediction-kkum variance ${T(R`\sigma^2`)}, endha rendukkum correlation ${T(R`\rho`)} nu vechukkonga (perumbaalum data share pannradhaala ${T(R`\rho > 0`)}). Appo</p>
    <div class="fbox big">${T(R`\operatorname{Var}\!\left(\frac{1}{B}\sum_{b=1}^{B} h_b(x)\right) = \rho\,\sigma^2 + \frac{1-\rho}{B}\,\sigma^2`)}</div>
    <ul class="pts"><li>Rendaavadhu part <b>1/B maadhiri korayum</b>: adhiga bags, kammi thaavudhal. Modhal part ${T(R`\rho\sigma^2`)} appadiye irukkum: correlation-a bagging thaanda mudiyaadhu (Topic 30-la Random Forest ρ-a attack pannum).</li>
    <li>Average-oda <b>bias</b> kittatthatta oru model-oda bias dhaan: romba simple-aana model-a bagging sari pannaadhu.</li></ul>
    <table class="t"><tr><th>Learner (moons data)</th><th>Type</th><th>Thaniyaa</th><th>Bagged (100)</th><th>Verdict</th></tr>
      <tr><td>Deep decision tree</td><td>low bias, <b>high variance</b> (unstable)</td><td>0.840</td><td><b>0.867</b></td><td>✅ help pannudhu</td></tr>
      <tr><td>kNN (k = 15)</td><td>stable</td><td>0.880</td><td>0.877</td><td>labam illa</td></tr>
      <tr><td>Gaussian Naive Bayes</td><td>stable</td><td>0.843</td><td>0.840</td><td>labam illa</td></tr>
      <tr><td>Decision stump</td><td><b>high bias</b></td><td>0.747</td><td>0.770</td><td>konjam labam, innum mosam</td></tr></table>`,
    derive: { title: 'Variance of an average of B correlated models', steps: [
      ['Write the bagged prediction as an average:', R`\bar h = \frac{1}{B}\sum_{b=1}^{B} h_b`],
      ['Variance of a sum = sum of all variances and covariances:', R`\operatorname{Var}(\bar h) = \frac{1}{B^2}\Big(\sum_b \operatorname{Var}(h_b) + \sum_{b \ne c} \operatorname{Cov}(h_b, h_c)\Big)`],
      ['There are B variances σ² and B(B − 1) covariances ρσ²:', R`= \frac{1}{B^2}\left(B\sigma^2 + B(B-1)\rho\sigma^2\right)`],
      ['Simplify:', R`= \frac{\sigma^2}{B} + \rho\sigma^2 - \frac{\rho\sigma^2}{B} = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`],
      ['Check the two ends: independent models (ρ = 0) and identical models (ρ = 1):', R`\rho = 0:\ \tfrac{\sigma^2}{B};\qquad \rho = 1:\ \sigma^2`]],
      tg: { title: 'B correlated models average-oda variance', steps: [
        'Bagged prediction-a average-aa ezhudhunga:',
        'Sum-oda variance = ella variances, covariances-oda sum:',
        'B variances σ², B(B − 1) covariances ρσ² irukku:',
        'Simplify pannunga:',
        'Rendu edges check: independent models (ρ = 0), ore maadhiri models (ρ = 1):'] } },
    help: { say: 'Averaging B models divides the independent part of their wobble by B, but the shared part (correlation) stays. Deep trees wobble a lot, so they gain; stable models (kNN, Naive Bayes) hardly wobble, so there is nothing to remove.',
      words: [['Variance (of a model)', L2s('how much its prediction changes when trained on a different sample', 'vera sample-la train panna prediction evlo maarum')], ['Correlation ρ', L2s('how much two models make the same mistakes (0 = unrelated, 1 = identical)', 'rendu models evlo ore thappugal pannum (0 = sambandham illa, 1 = ore maadhiri)')], ['Stable learner', L2s('changes little when the data changes a little', 'data konjam maarinaa konjam dhaan maarum')]],
      symbols: [[T(R`\sigma^2`), L2s('variance of one model\'s prediction', 'oru model prediction-oda variance'), '1 (example)'], [T(R`\rho`), L2s('correlation between two bagged models', 'rendu bagged models correlation'), '0.4 (example)'], [T('B'), L2s('number of bags', 'bags ennikkai'), '1, 10, 100']],
      steps: [['σ² = 1, ρ = 0.4, B = 1 (one tree):', R`0.4 + 0.6 = 1`], ['B = 10:', R`0.4 + \tfrac{0.6}{10} = 0.46`], ['B = 100:', R`0.4 + \tfrac{0.6}{100} = 0.406`], ['B → ∞: the floor is ρσ².', R`0.4`], ['Real data: std of test accuracy over 20 runs.', R`B = 1:\ 0.028 \quad\rightarrow\quad B = 100:\ 0.006`]],
      answer: 'Variance falls from σ² towards ρσ² as B grows (1 → 0.46 → 0.406 → 0.4 here); bias stays.',
      tg: { say: 'B models-a average panna avanga thaavudhal-oda independent part B-aal divide aagum, aana share aana part (correlation) appadiye irukkum. Deep trees romba thaavum, so labam; stable models (kNN, Naive Bayes) thaavuradhe illa, remove panna onnum illa.',
        steps: ['σ² = 1, ρ = 0.4, B = 1 (oru tree):', 'B = 10:', 'B = 100:', 'B → ∞: floor ρσ².', 'Real data: 20 runs-la test accuracy std.'],
        answer: 'B valara valara variance σ²-la irundhu ρσ²-ku korayum (inga 1 → 0.46 → 0.406 → 0.4); bias appadiye.' } },
    check: { q: 'For which learner would you expect bagging to help the most?', opts: [['A fully grown (deep) decision tree', 'Muzhusaa valarndha (deep) decision tree'], ['k-nearest neighbours with k = 15', 'k = 15 k-nearest neighbours'], ['Gaussian Naive Bayes', 'Gaussian Naive Bayes']], ans: 0,
      why: 'A deep tree is unstable: a few changed rows change its splits and its answers (high variance). Averaging many such trees removes much of that variance. kNN with a large k and Naive Bayes are stable, so their bagged versions are almost the same model (0.880 → 0.877, 0.843 → 0.840).', hint: 'Bagging reduces variance. Which model has the most?',
      tg: { q: 'Endha learner-ku bagging romba help pannum nu expect pannuveenga?', why: 'Deep tree unstable: sila rows maarinaa adhoda splits, answers maarum (high variance). Niraiya trees-a average panna andha variance perumbaalum pogum. Periya k kNN, Naive Bayes stable, so bagged version kittatthatta adhe model (0.880 → 0.877, 0.843 → 0.840).', hint: 'Bagging variance-a korakkum. Edhukku adhigam?' } } },

  { k: 'Worked example · step 1', t: 'Three bootstrap samples of the 10 students', b: `
    <p>We draw B = 3 bags with <code>np.random.default_rng(154).choice(10, size=10, replace=True)</code> (Python gives indices 0 … 9; we add 1 to get row numbers):</p>
    ${BAG_TABLE(true)}
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div><div>
    <p><b>Check with the theory:</b> unique rows 7, 6, 7 → average ${T(R`\tfrac{7+6+7}{3} = 6.67`)}; the formula expects ${T(R`10\,(1 - 0.9^{10}) = 6.51`)}. OOB rows 3, 4, 3 → average 3.33 vs expected 3.49.</p>
    <p>Every row except R6 and R9 is out-of-bag for at least one bag. R6 and R9 were picked by all three bags, so they will get <b>no OOB vote</b>.</p></div></div>`,
    tb: `
    <p><code>np.random.default_rng(154).choice(10, size=10, replace=True)</code> vechu B = 3 bags edukkurom (Python 0 … 9 indices kudukkum; row numbers-ku 1 add pannrom):</p>
    ${BAG_TABLE(false)}
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div><div>
    <p><b>Theory-oda check:</b> unique rows 7, 6, 7 → average ${T(R`\tfrac{7+6+7}{3} = 6.67`)}; formula ${T(R`10\,(1 - 0.9^{10}) = 6.51`)} expect pannudhu. OOB rows 3, 4, 3 → average 3.33 vs expected 3.49.</p>
    <p>R6, R9 thavira ovvoru row-um kammiyaa oru bag-ku out-of-bag. R6, R9-a moonu bags-um eduthudhu, so avangalukku <b>OOB vote kidaikkaadhu</b>.</p></div></div>`,
    help: { say: 'For each bag, sort the drawn rows, cross out repeats to count the unique rows, and list the rows 1 … 10 that never appear: those are its out-of-bag rows.',
      steps: [['Bag 1 sorted: 2, 2, 3, 4, 6, 6, 7, 7, 9, 10.', R`\text{unique} = 7,\ \text{OOB} = \{R1, R5, R8\}`], ['Bag 2 sorted: 1, 1, 2, 2, 3, 6, 6, 8, 9, 9.', R`\text{unique} = 6,\ \text{OOB} = \{R4, R5, R7, R10\}`], ['Bag 3 sorted: 1, 1, 1, 4, 5, 5, 6, 7, 9, 10.', R`\text{unique} = 7,\ \text{OOB} = \{R2, R3, R8\}`], ['Average unique vs theory.', R`6.67 \text{ vs } 6.51`], ['Rows in every bag.', R`\{R6, R9\}`]],
      answer: 'Unique rows 7, 6, 7; OOB sets {1, 5, 8}, {4, 5, 7, 10}, {2, 3, 8}; R6 and R9 are in all bags.',
      tg: { say: 'Ovvoru bag-kkum edutha rows-a sort pannunga, repeats-a adichi unique rows ennunga, 1 … 10-la varave varaadha rows-a list pannunga: adhu dhaan andha bag-oda out-of-bag rows.',
        steps: ['Bag 1 sorted: 2, 2, 3, 4, 6, 6, 7, 7, 9, 10.', 'Bag 2 sorted: 1, 1, 2, 2, 3, 6, 6, 8, 9, 9.', 'Bag 3 sorted: 1, 1, 1, 4, 5, 5, 6, 7, 9, 10.', 'Average unique vs theory.', 'Ella bags-layum irukura rows.'],
        answer: 'Unique rows 7, 6, 7; OOB sets {1, 5, 8}, {4, 5, 7, 10}, {2, 3, 8}; R6, R9 ella bags-layum.' } },
    check: { q: 'Which rows are out-of-bag for bag 2 (draws 8, 1, 1, 6, 2, 9, 2, 9, 6, 3)?', opts: ['R4, R5, R7, R10', 'R1, R2, R6, R9', 'R4, R5, R7'], ans: 0,
      why: 'Bag 2 contains rows 1, 2, 3, 6, 8, 9. The rows of 1 … 10 that are missing are 4, 5, 7 and 10.', hint: 'List 1 to 10 and strike the rows that appear.',
      tg: { q: 'Bag 2-ku (draws 8, 1, 1, 6, 2, 9, 2, 9, 6, 3) endha rows out-of-bag?', why: 'Bag 2-la rows 1, 2, 3, 6, 8, 9 irukku. 1 … 10-la illaadhadhu 4, 5, 7, 10.', hint: '1 to 10 ezhudhi, vandha rows-a adichidunga.' } } },

  { k: 'Worked example · step 2', t: 'Three stumps, and the vote on new students', b: `
    <p>${L2s('On each bag we fit a decision stump "Pass if hours &gt; t". Try every threshold halfway between two neighbouring hours in the bag and count the mistakes <b>on that bag</b> (a repeated row counts each time). The fewest mistakes wins.', 'Ovvoru bag-layum "hours &gt; t-na Pass" nu oru decision stump fit pannrom. Bag-la pakkathu pakkathu hours naduvula irukura ovvoru threshold-ayum try panni, <b>andha bag-la</b> thappugala ennunga (repeat aana row ovvoru thadavaiyum count aagum). Kammi thappugal win.')}</p>
    ${STUMP_TABLE(true)}
    <p>${L2s('The three stumps disagree (3.5, 4.5, 5.5) because each saw different rows. Their vote on three new students:', 'Moonu stumps disagree pannudhu (3.5, 4.5, 5.5), yenna ovvonnum vera rows paathuchu. Moonu pudhu students mela avanga vote:')}</p>
    ${VOTE_TABLE(true)}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> to watch the bags turn into stumps on a number line, and the stumps vote.', '<b>Play</b> press panni bags number line-la stumps aagi vote poduradha paarunga.')}</p>
    <div class="anim" data-anim="bagvote"></div>`,
    help: { say: 'A stump learnt on one bag can be quite different from a stump learnt on another bag. The vote smooths this out: a student at 3.8 hours gets only one Pass vote, a student at 5.2 hours gets two.',
      words: [['Decision stump', L2s('a tree with one split: one question, two leaves', 'oru split tree: oru question, rendu leaves')], ['Threshold t', L2s('the cut point; hours above t → Pass', 'cut point; t-ku mela hours → Pass')]],
      steps: [['Bag 1 (2,2,3 Fail · 4 Pass · 6,6,7,7,9,10 Pass): t = 3.5 makes 0 mistakes.', R`h_1:\ x > 3.5`], ['Bag 2 (1,1,2,2,3 Fail · 6,6 Pass · 8 Fail · 9,9 Pass): t = 4.5 makes 1 mistake (R8).', R`h_2:\ x > 4.5`], ['Bag 3 (1,1,1 F · 4 P · 5,5 F · 6,7,9,10 P): t = 5.5 makes 1 mistake (R4).', R`h_3:\ x > 5.5`], ['Student with 3.8 hours: votes P, F, F.', R`1 \text{ of } 3 \Rightarrow \text{Fail}`], ['Student with 5.2 hours: votes P, P, F.', R`2 \text{ of } 3 \Rightarrow \text{Pass}`]],
      answer: 'Stumps at 3.5, 4.5, 5.5. Votes: 3.8 h → Fail (1/3), 5.2 h → Pass (2/3), 7.5 h → Pass (3/3).',
      tg: { say: 'Oru bag-la kathukitta stump innoru bag-la kathukitta stump-la irundhu romba vera-aa irukkalaam. Vote adha smooth pannum: 3.8 hours student-ku oru Pass vote mattum, 5.2 hours student-ku rendu.',
        steps: ['Bag 1 (2,2,3 Fail · 4 Pass · 6,6,7,7,9,10 Pass): t = 3.5-ku 0 thappu.', 'Bag 2 (1,1,2,2,3 Fail · 6,6 Pass · 8 Fail · 9,9 Pass): t = 4.5-ku 1 thappu (R8).', 'Bag 3 (1,1,1 F · 4 P · 5,5 F · 6,7,9,10 P): t = 5.5-ku 1 thappu (R4).', '3.8 hours student: votes P, F, F.', '5.2 hours student: votes P, P, F.'],
      answer: 'Stumps 3.5, 4.5, 5.5. Votes: 3.8 h → Fail (1/3), 5.2 h → Pass (2/3), 7.5 h → Pass (3/3).' } },
    check: { q: 'A new student studied 4.0 hours. What does the bagged model of the three stumps say?', opts: [['Fail (1 Pass vote out of 3)', 'Fail (3-la 1 Pass vote)'], ['Pass (2 of 3)', 'Pass (3-la 2)'], ['Pass (3 of 3)', 'Pass (3-la 3)']], ans: 0,
      why: '4.0 > 3.5 → stump 1 says Pass; 4.0 ≤ 4.5 → stump 2 says Fail; 4.0 ≤ 5.5 → stump 3 says Fail. One Pass vote out of three: the majority says Fail.', hint: 'Compare 4.0 with each threshold.',
      tg: { q: 'Oru pudhu student 4.0 hours padichaanga. Moonu stumps-oda bagged model enna sollum?', why: '4.0 > 3.5 → stump 1 Pass; 4.0 ≤ 4.5 → stump 2 Fail; 4.0 ≤ 5.5 → stump 3 Fail. Moonula oru Pass vote: majority Fail.', hint: '4.0-a ovvoru threshold-oda-um compare pannunga.' } } },

  { k: 'New word', t: 'Out-of-bag (OOB) error: a free test set', b: `
    ${wordBox('Out-of-bag (OOB) estimate', 'Each tree never saw about a third of the rows. So for every row, ask only the trees that did not see it, take their vote, and check it against the true answer. The share of wrong answers is the OOB error: like a test score, but without keeping any data aside.', `${T(R`S = \{i : \text{OOB}(i) \ne \varnothing\}`)}, ${T(R`H_{oob}(x_i) = \text{majority}\{h_b(x_i) : i \notin D_b\}`)}, ${T(R`\text{err}_{oob} = \frac{1}{|S|}\sum_{i \in S} [H_{oob}(x_i) \ne y_i]`)}.`, 'scikit-learn: <code>BaggingClassifier(oob_score=True)</code> gives <code>oob_score_</code> = OOB accuracy = 1 − OOB error. It is close to cross-validation accuracy at no extra training cost.', { plain: 'Ovvoru tree-um kittatthatta moonula oru pangu rows-a paakkave illa. So ovvoru row-kkum, adha paakkaadha trees-kitta mattum kelunga, avanga vote edunga, unmaiyaana answer-oda compare pannunga. Thappu answers pangu dhaan OOB error: test score maadhiri, aana endha data-vum thani-aa vekka vendaam.', ml: 'scikit-learn: <code>BaggingClassifier(oob_score=True)</code> <code>oob_score_</code> kudukkum = OOB accuracy = 1 − OOB error. Extra training cost illaama cross-validation accuracy-ku pakkam irukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: row by row, only the bags that did <b>not</b> contain the row vote on it.', '<b>Play</b> illa <b>Next step</b> press pannunga: row by row, andha row-a <b>edukkaadha</b> bags mattum adhukku vote podum.')}</p>
    <div class="anim" data-anim="oob"></div>`,
    help: { say: 'OOB error is honest because a tree is never asked about a row it trained on. With many trees, every row gets about 0.368 B "unseen" trees to vote on it.',
      words: [['OOB vote', L2s('the vote of only the models whose bag did not contain the row', 'andha row illaadha bag-oda models mattum podura vote')], ['oob_score_', L2s('scikit-learn attribute: OOB accuracy', 'scikit-learn attribute: OOB accuracy')]],
      formula: [[R`E[\#\text{OOB trees per row}] = B\left(1 - \tfrac1n\right)^n \approx 0.368\,B`, L2s('how many trees vote on each row', 'ovvoru row-kkum evlo trees vote podum')]],
      steps: [['With B = 3 bags, a row has on average this many OOB trees:', R`3 \times 0.349 = 1.05`], ['That is why R6 and R9 got no OOB vote here.', R`|\text{OOB}(R6)| = |\text{OOB}(R9)| = 0`], ['With B = 50 trees on 300 rows (Python example):', R`50 \times 0.368 = 18.4 \ (\text{measured } 18.3)`], ['Chance a row has no OOB tree at all when B = 50:', R`(1 - 0.368)^{50} \approx 10^{-10}`]],
      answer: 'Each row is judged only by the ≈ 0.368 B trees that did not see it; with B = 50 that is about 18 trees per row.',
      tg: { say: 'OOB error nermai-aanadhu, yenna oru tree-kitta adhu train aana row pathi kekkave maattom. Niraiya trees irundhaa, ovvoru row-kkum kittatthatta 0.368 B "paakkaadha" trees vote podum.',
        steps: ['B = 3 bags-la, oru row-ku average-aa ivlo OOB trees:', 'Adhanaala dhaan inga R6, R9-ku OOB vote kidaikkala.', '300 rows-la B = 50 trees-oda (Python example):', 'B = 50-la oru row-ku OOB tree-e illaadha chance:'],
        answer: 'Ovvoru row-um adha paakkaadha ≈ 0.368 B trees-aal mattum judge aagum; B = 50-la row-ku kittatthatta 18 trees.' } },
    check: { q: 'Row R5 was not drawn by bag 1 or bag 2, but was drawn by bag 3. Which stumps vote on R5 for the OOB estimate?', opts: [['Stumps 1 and 2', 'Stumps 1, 2'], ['Only stump 3', 'Stump 3 mattum'], ['All three', 'Moonum']], ans: 0,
      why: 'Only models that never saw the row may judge it. Stump 3 trained on R5, so it is excluded; stumps 1 and 2 vote (both say Pass, but R5 is Fail: an OOB mistake).', hint: 'OOB = the bags that did NOT contain the row.',
      tg: { q: 'R5-a bag 1, bag 2 edukkala, bag 3 eduthudhu. OOB estimate-ku endha stumps R5 mela vote podum?', why: 'Row-a paakkaadha models mattum dhaan judge pannalaam. Stump 3 R5-la train aachu, so adhu illa; stumps 1, 2 vote podum (rendum Pass, aana R5 Fail: OOB thappu).', hint: 'OOB = andha row-a EDUKKAADHA bags.' } } },

  { k: 'Worked example · step 3', t: 'The OOB error of our three stumps, by hand', b: `
    <p>For each row, look up the bags that did <b>not</b> contain it (from step 1), ask those stumps (3.5, 4.5, 5.5), and take the majority:</p>
    ${OOB_TABLE(true)}
    <div class="fbox">${T(R`\text{err}_{oob} = \frac{\#\text{wrong}}{\#\text{rows with an OOB vote}} = \frac{3}{8} = 0.375,\qquad \text{OOB accuracy} = 1 - 0.375 = 0.625`)}</div>
    <div class="remember"><b>Read the mistakes:</b> R4 and R8 are the noisy rows, so any reasonable model gets them wrong. R5 (5 hours, Fail) is judged by stumps 1 and 2, whose thresholds 3.5 and 4.5 are below 5. With only 3 bags the OOB estimate is rough; with 50+ trees every row gets about 18 votes and the estimate becomes reliable.</div>`,
    tb: `
    <p>Ovvoru row-kkum, adha <b>edukkaadha</b> bags-a (step 1-la irundhu) paarunga, andha stumps-kitta (3.5, 4.5, 5.5) kelunga, majority edunga:</p>
    ${OOB_TABLE(false)}
    <div class="fbox">${T(R`\text{err}_{oob} = \frac{\#\text{wrong}}{\#\text{rows with an OOB vote}} = \frac{3}{8} = 0.375,\qquad \text{OOB accuracy} = 1 - 0.375 = 0.625`)}</div>
    <div class="remember"><b>Thappugala padinga:</b> R4, R8 noisy rows, so endha nalla model-um avangala thappaa sollum. R5 (5 hours, Fail)-a stumps 1, 2 judge pannudhu, avanga thresholds 3.5, 4.5 rendum 5-ku keezha. 3 bags-la OOB estimate rough; 50+ trees-la ovvoru row-kkum kittatthatta 18 votes, estimate nambalaam.</div>`,
    help: { say: 'Go row by row. Skip a row if every bag contained it. Otherwise collect the votes of the stumps whose bag missed the row, take the majority, and mark it right or wrong. OOB error = wrong ÷ rows used.',
      steps: [['R1 (1 h, Fail): only bag 1 missed it; stump 1: 1 > 3.5? No → Fail.', R`\checkmark`], ['R4 (4 h, Pass): only bag 2 missed it; stump 2: 4 > 4.5? No → Fail.', R`\times`], ['R5 (5 h, Fail): bags 1, 2 missed it; both say Pass.', R`\times`], ['R8 (8 h, Fail): bags 1, 3 missed it; both say Pass.', R`\times`], ['R2, R3, R7, R10 are right; R6, R9 have no OOB vote.', R`\text{err}_{oob} = \tfrac{3}{8} = 0.375`]],
      answer: 'OOB error = 3/8 = 0.375 (OOB accuracy 0.625); R6 and R9 are skipped.',
      tg: { say: 'Row by row ponga. Ella bags-um oru row-a eduthirundhaa skip pannunga. Illa-na, andha row-a miss panna bags-oda stumps votes-a sethu, majority eduthu, sari / thappu mark pannunga. OOB error = thappu ÷ use aana rows.',
        steps: ['R1 (1 h, Fail): bag 1 mattum miss; stump 1: 1 > 3.5? Illa → Fail.', 'R4 (4 h, Pass): bag 2 mattum miss; stump 2: 4 > 4.5? Illa → Fail.', 'R5 (5 h, Fail): bags 1, 2 miss; rendum Pass.', 'R8 (8 h, Fail): bags 1, 3 miss; rendum Pass.', 'R2, R3, R7, R10 sari; R6, R9-ku OOB vote illa.'],
        answer: 'OOB error = 3/8 = 0.375 (OOB accuracy 0.625); R6, R9 skip.' } },
    check: { q: 'Why is the OOB error divided by 8 and not by 10?', opts: [['R6 and R9 were in every bag, so no stump may vote on them', 'R6, R9 ella bags-layum irundhaanga, so endha stump-um avanga mela vote poda koodaadhu'], ['Two rows were predicted correctly', 'Rendu rows sariyaa predict aachu'], ['There are 8 Pass rows', '8 Pass rows irukku']], ans: 0,
      why: 'A row is used only if at least one model did not train on it. R6 and R9 appear in all three bags, so they have no OOB vote and are left out of both the numerator and the denominator.', hint: 'Look at the rows marked "no OOB vote".',
      tg: { q: 'OOB error-a yen 10-aal illa 8-aal divide pannrom?', why: 'Kammiyaa oru model andha row-la train aagaama irundhaa mattum dhaan row use aagum. R6, R9 moonu bags-layum irukku, so OOB vote illa; numerator, denominator rendulayum irundhu vidupadum.', hint: '"OOB vote illa" nu mark aana rows-a paarunga.' } } },

  { k: 'Regression and soft voting', t: 'Bagging for numbers: average; for classes: hard or soft vote', b: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Regression (average).</b> Flat rents in Chennai (₹ thousand) from area. Three bagged regression trees predict a new 920 sq ft flat as 18, 22 and 17:</p>
    <div class="fbox">${T(R`\hat f(x) = \tfrac{1}{3}(18 + 22 + 17) = 19`)}</div>
    <p>If each tree's error has variance ${T(R`\sigma^2 = 9`)}: independent trees give ${T(R`9/3 = 3`)}; with ${T(R`\rho = 0.5`)} we get ${T(R`0.5 \cdot 9 + 0.5 \cdot 9/3 = 6`)}. Either way, less than 9.</p>
    <p>Python (example 5, B = 25 on 8 flats): single deep tree ₹15.0k, bagged average <b>₹14.56k</b>; the 25 trees range from 11 to 17 (std 1.10). The average sits in the middle of the cloud.</p></div><div>
    <p><b>Classification: hard vs soft vote.</b> Three trees give P(Pass) = 0.9, 0.45, 0.45.</p>
    <table class="t mini"><tr><th>Method</th><th>Working</th><th>Answer</th></tr>
      <tr><td>Hard (majority) vote</td><td>Pass, Fail, Fail → 1 of 3</td><td>${pfB(0)}</td></tr>
      <tr><td>Soft vote (average probability)</td><td>${T(R`\tfrac{0.9 + 0.45 + 0.45}{3} = 0.6 > 0.5`)}</td><td>${pfB(1)}</td></tr></table>
    <p>The soft vote listens to <b>how sure</b> each model is. scikit-learn's <code>BaggingClassifier</code> uses the soft vote when the base model has <code>predict_proba</code> (trees do), else the hard vote.</p></div></div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Regression (average).</b> Chennai flat rents (₹ thousand), area-la irundhu. Moonu bagged regression trees pudhu 920 sq ft flat-ku 18, 22, 17 nu predict pannudhu:</p>
    <div class="fbox">${T(R`\hat f(x) = \tfrac{1}{3}(18 + 22 + 17) = 19`)}</div>
    <p>Ovvoru tree error-kkum variance ${T(R`\sigma^2 = 9`)}-na: independent trees ${T(R`9/3 = 3`)} kudukkum; ${T(R`\rho = 0.5`)}-la ${T(R`0.5 \cdot 9 + 0.5 \cdot 9/3 = 6`)}. Eppadiyum 9-a vida kammi.</p>
    <p>Python (example 5, 8 flats-la B = 25): single deep tree ₹15.0k, bagged average <b>₹14.56k</b>; 25 trees 11 to 17 varaikkum (std 1.10). Average cloud-oda naduvula ukkaarum.</p></div><div>
    <p><b>Classification: hard vs soft vote.</b> Moonu trees P(Pass) = 0.9, 0.45, 0.45 kudukkudhu.</p>
    <table class="t mini"><tr><th>Method</th><th>Working</th><th>Answer</th></tr>
      <tr><td>Hard (majority) vote</td><td>Pass, Fail, Fail → 3-la 1</td><td>${pfB(0)}</td></tr>
      <tr><td>Soft vote (average probability)</td><td>${T(R`\tfrac{0.9 + 0.45 + 0.45}{3} = 0.6 > 0.5`)}</td><td>${pfB(1)}</td></tr></table>
    <p>Soft vote ovvoru model-um <b>evlo sure</b> nu kekkum. scikit-learn <code>BaggingClassifier</code> base model-ku <code>predict_proba</code> irundhaa (trees-ku irukku) soft vote, illa-na hard vote use pannum.</p></div></div>`,
    help: { say: 'For numbers there is nothing to vote on, so bagging averages, and averaging divides the independent part of the error variance by B. For classes, a hard vote counts labels while a soft vote averages probabilities; they can disagree.',
      symbols: [[T(R`\hat f(x)`), L2s('bagged regression prediction', 'bagged regression prediction'), '19'], [T(R`p_b(x)`), L2s('probability of Pass from model b', 'model b-oda Pass probability'), '0.9, 0.45, 0.45']],
      formula: [[R`H_{soft}(x) = \arg\max_c \frac1B \sum_b p_b(c \mid x)`, L2s('soft vote', 'soft vote')]],
      steps: [['Average of the three rent predictions.', R`\tfrac{18 + 22 + 17}{3} = \tfrac{57}{3} = 19`], ['Variance with ρ = 0, σ² = 9, B = 3.', R`\tfrac{9}{3} = 3`], ['Variance with ρ = 0.5.', R`0.5(9) + \tfrac{0.5(9)}{3} = 4.5 + 1.5 = 6`], ['Hard vote on P = 0.9, 0.45, 0.45.', R`\text{Pass},\text{Fail},\text{Fail} \Rightarrow \text{Fail}`], ['Soft vote.', R`\bar p = 0.6 > 0.5 \Rightarrow \text{Pass}`]],
      answer: 'Rent: 19 (variance 3 if independent, 6 if ρ = 0.5). Hard vote Fail, soft vote Pass.',
      tg: { say: 'Numbers-ku vote panna onnum illa, so bagging average pannum; average error variance-oda independent part-a B-aal divide pannum. Classes-ku hard vote labels-a ennum, soft vote probabilities-a average pannum; rendum disagree aagalaam.',
        steps: ['Moonu rent predictions-oda average.', 'ρ = 0, σ² = 9, B = 3-la variance.', 'ρ = 0.5-la variance.', 'P = 0.9, 0.45, 0.45-ku hard vote.', 'Soft vote.'],
        answer: 'Rent: 19 (independent-na variance 3, ρ = 0.5-na 6). Hard vote Fail, soft vote Pass.' } },
    check: { q: 'Two bagged trees give P(Pass) = 0.8 and 0.3. What does the soft vote say?', opts: [['Pass (average 0.55)', 'Pass (average 0.55)'], ['Fail (average 0.45)', 'Fail (average 0.45)'], ['A tie, cannot decide', 'Tie, mudivu panna mudiyaadhu']], ans: 0,
      why: 'Soft vote averages: (0.8 + 0.3) / 2 = 0.55 > 0.5 → Pass. A hard vote would be 1 Pass, 1 Fail: a tie.', hint: 'Average the two probabilities.',
      tg: { q: 'Rendu bagged trees P(Pass) = 0.8, 0.3 kudukkudhu. Soft vote enna sollum?', why: 'Soft vote average pannum: (0.8 + 0.3) / 2 = 0.55 > 0.5 → Pass. Hard vote-la 1 Pass, 1 Fail: tie.', hint: 'Rendu probabilities-ayum average pannunga.' } } },

  { k: 'Choosing B', t: 'How many bags? More never hurts, but it plateaus', b: `
    <table class="t"><tr><th>B</th>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<th>${r[0]}</th>`).join('')}</tr>
      <tr><td>mean test accuracy (20 runs)</td>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<td>${f3(r[1])}</td>`).join('')}</tr>
      <tr><td>std over the 20 runs</td>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<td>${f3(r[2])}</td>`).join('')}</tr></table>
    <p class="stepinfo">${L2s('make_moons, 600 points, noise 0.35, half for testing; one deep tree on all the training data scores 0.840.', 'make_moons, 600 points, noise 0.35, paadhi testing-ku; ella training data-layum oru deep tree 0.840.')}</p>
    <ul class="pts">
      <li><b>Accuracy rises fast, then flattens</b> (about 0.864 from B ≈ 30). The <b>wobble</b> (std) keeps falling: 0.028 → 0.006.</li>
      <li><b>B = 2 is worse than B = 1</b>: with two trees, every disagreement is a tie. Use an odd B or a large B.</li>
      <li><b>Adding bags does not overfit.</b> The bagged model converges to its limit; extra bags only cost time (training grows linearly in B, but runs in parallel).</li>
      <li><b>Practical rule:</b> start with B = 50 to 100 (scikit-learn's default is only 10); watch the OOB error as B grows and stop when it flattens.</li></ul>`,
    tb: `
    <table class="t"><tr><th>B</th>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<th>${r[0]}</th>`).join('')}</tr>
      <tr><td>mean test accuracy (20 runs)</td>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<td>${f3(r[1])}</td>`).join('')}</tr>
      <tr><td>20 runs-la std</td>${BREP.filter(r => [1, 2, 3, 5, 10, 20, 50, 100].includes(r[0])).map(r => `<td>${f3(r[2])}</td>`).join('')}</tr></table>
    <p class="stepinfo">make_moons, 600 points, noise 0.35, paadhi testing-ku; ella training data-layum oru deep tree 0.840.</p>
    <ul class="pts">
      <li><b>Accuracy vegama yerum, appuram flat aagum</b> (B ≈ 30-la irundhu kittatthatta 0.864). <b>Thaavudhal</b> (std) korainjukitte irukkum: 0.028 → 0.006.</li>
      <li><b>B = 2, B = 1-a vida mosam</b>: rendu trees-la ovvoru disagreement-um tie. Odd B illa periya B use pannunga.</li>
      <li><b>Bags add panradhaala overfit aagaadhu.</b> Bagged model adhoda limit-ku converge aagum; extra bags time mattum edukkum (training B-oda linear-aa valarum, aana parallel-aa odum).</li>
      <li><b>Practical rule:</b> B = 50 to 100-la start pannunga (scikit-learn default 10 mattum); B valara valara OOB error-a paarunga, flat aanaa nirutthunga.</li></ul>`,
    help: { say: 'The vote of B trees settles down as B grows, like the average of many dice throws. After a point (here about 30 to 50 trees) extra trees change almost nothing, but they never make the model worse.',
      steps: [['Wobble of the average (ρ = 0.4, σ² = 1): B = 10, 50, 500.', R`0.46,\ 0.412,\ 0.4012`], ['Measured std: B = 1 vs B = 100.', R`0.028 \rightarrow 0.006`], ['Mean accuracy: B = 30 vs B = 100.', R`0.864 \approx 0.864`], ['Ties for B = 2: each disagreement is 1–1 (scikit-learn picks class 0).', R`0.809 < 0.818`]],
      answer: 'Choose B where the OOB error flattens (≈ 50–100 here); more is safe but slower; avoid B = 2.',
      tg: { say: 'B valara valara B trees-oda vote settle aagum, niraiya dice throws-oda average maadhiri. Oru alavukku appuram (inga 30 to 50 trees) extra trees kittatthatta edhaiyum maathaadhu, aana model-a mosam aakkaadhu.',
        steps: ['Average thaavudhal (ρ = 0.4, σ² = 1): B = 10, 50, 500.', 'Measured std: B = 1 vs B = 100.', 'Mean accuracy: B = 30 vs B = 100.', 'B = 2-ku ties: ovvoru disagreement-um 1–1 (scikit-learn class 0 edukkum).'],
        answer: 'OOB error flat aagura B-a choose pannunga (inga ≈ 50–100); adhigam safe, aana slow; B = 2 thavirkkavum.' } },
    check: { q: 'You increase B from 100 to 1000 trees. What happens to the bagged model?', opts: [['Accuracy stays about the same; training takes about 10 times longer', 'Accuracy kittatthatta same; training kittatthatta 10 madangu neram'], ['It overfits badly', 'Romba overfit aagum'], ['Accuracy always goes up by 10%', 'Accuracy eppovum 10% yerum']], ans: 0,
      why: 'Bagging does not overfit as B grows: the vote converges. Past the plateau the accuracy barely changes, while the cost grows linearly in B.', hint: 'Think of averaging more and more dice throws.',
      tg: { q: 'B-a 100-la irundhu 1000 trees aakkureenga. Bagged model-ku enna aagum?', why: 'B valara bagging overfit aagaadhu: vote converge aagum. Plateau-ku appuram accuracy kittatthatta maaraadhu, cost B-oda linear-aa valarum.', hint: 'Innum innum dice throws average panradha nenaichu paarunga.' } } },

  { k: 'Relatives', t: 'Pasting, random subspaces, random patches, and Random Forest', b: `
    <table class="t"><tr><th>Method</th><th>Rows for each model</th><th>Features for each model</th><th>scikit-learn <code>BaggingClassifier(...)</code></th></tr>
      <tr><td><b>Bagging</b> (Breiman 1996)</td><td>n rows <b>with</b> replacement</td><td>all</td><td><code>bootstrap=True</code> (default)</td></tr>
      <tr><td><b>Pasting</b> (Breiman 1999)</td><td>a random subset <b>without</b> replacement (e.g. 50%)</td><td>all</td><td><code>bootstrap=False, max_samples=0.5</code></td></tr>
      <tr><td><b>Random subspaces</b> (Ho 1998)</td><td>all rows</td><td>a random subset of features</td><td><code>bootstrap=False, max_samples=1.0, max_features=0.5</code></td></tr>
      <tr><td><b>Random patches</b> (Louppe & Geurts 2012)</td><td>random subset of rows</td><td>random subset of features</td><td><code>max_samples=0.5, max_features=0.5</code></td></tr></table>
    <ul class="pts"><li><b>Why features?</b> If one feature is very strong, every bagged tree splits on it first, so the trees look alike (high ρ) and ${T(R`\rho\sigma^2`)} stays big. Hiding features makes the trees more different.</li>
    <li>Pasting is useful when the data is huge (each model sees fewer rows). Note: scikit-learn computes <code>oob_score_</code> only when <code>bootstrap=True</code>.</li></ul>
    <div class="remember"><b>Next topic (30) · Random Forest</b> = bagging of deep trees + at <b>every split</b> choose the best question among a random subset of ${T(R`m \approx \sqrt{p}`)} features. This lowers the correlation ρ between trees, so the floor ${T(R`\rho\sigma^2`)} drops too. OOB error and feature importance come for free.</div>`,
    tb: `
    <table class="t"><tr><th>Method</th><th>Ovvoru model-kkum rows</th><th>Ovvoru model-kkum features</th><th>scikit-learn <code>BaggingClassifier(...)</code></th></tr>
      <tr><td><b>Bagging</b> (Breiman 1996)</td><td>replacement-<b>oda</b> n rows</td><td>ellam</td><td><code>bootstrap=True</code> (default)</td></tr>
      <tr><td><b>Pasting</b> (Breiman 1999)</td><td>replacement <b>illaama</b> random subset (e.g. 50%)</td><td>ellam</td><td><code>bootstrap=False, max_samples=0.5</code></td></tr>
      <tr><td><b>Random subspaces</b> (Ho 1998)</td><td>ella rows</td><td>features-la random subset</td><td><code>bootstrap=False, max_samples=1.0, max_features=0.5</code></td></tr>
      <tr><td><b>Random patches</b> (Louppe & Geurts 2012)</td><td>rows random subset</td><td>features random subset</td><td><code>max_samples=0.5, max_features=0.5</code></td></tr></table>
    <ul class="pts"><li><b>Features yen?</b> Oru feature romba strong-na, ovvoru bagged tree-um modhalla adhula dhaan split pannum, so trees ore maadhiri (high ρ), ${T(R`\rho\sigma^2`)} periyadhaave irukkum. Features-a maraicha trees innum vera vera aagum.</li>
    <li>Data romba periyadhaa irundhaa pasting useful (ovvoru model-um kammi rows paakkum). Note: scikit-learn <code>bootstrap=True</code>-na mattum dhaan <code>oob_score_</code> kandupidikkum.</li></ul>
    <div class="remember"><b>Adutha topic (30) · Random Forest</b> = deep trees-oda bagging + <b>ovvoru split-layum</b> ${T(R`m \approx \sqrt{p}`)} random features-la best question-a choose pannu. Idhu trees naduvula correlation ρ-a korakkum, so floor ${T(R`\rho\sigma^2`)}-um korayum. OOB error, feature importance free-aa varum.</div>`,
    help: { say: 'All these methods make the models different by giving each one a different view of the data: different rows (bagging, pasting), different columns (random subspaces), or both (random patches). Random Forest goes further and randomises the features at every split.',
      words: [['Pasting', L2s('random subsets of rows drawn without replacement', 'replacement illaama edutha rows random subsets')], ['Random subspace', L2s('each model sees all rows but only some features', 'ovvoru model-um ella rows, aana sila features mattum paakkum')], ['Random patches', L2s('random rows and random features together', 'random rows-um random features-um serndhu')]],
      steps: [['p = 16 features: Random Forest tries this many at each split.', R`m = \sqrt{16} = 4`], ['Random subspace with max_features = 0.5 and p = 16:', R`0.5 \times 16 = 8 \text{ features per model}`], ['Pasting with max_samples = 0.5, n = 1000:', R`500 \text{ distinct rows per model}`], ['Bagging with n = 1000:', R`\approx 632 \text{ distinct rows (with repeats to fill 1000)}`]],
      answer: 'Bagging: rows with replacement. Pasting: rows without replacement. Subspaces: features. Patches: both. RF: bagging + random features at each split.',
      tg: { say: 'Indha ella methods-um ovvoru model-kkum data-oda vera view kuduthu models-a vera vera aakkum: vera rows (bagging, pasting), vera columns (random subspaces), illa rendum (random patches). Random Forest innum mela poi ovvoru split-layum features-a randomise pannum.',
        steps: ['p = 16 features: Random Forest ovvoru split-layum ivlo try pannum.', 'max_features = 0.5, p = 16 random subspace:', 'max_samples = 0.5, n = 1000 pasting:', 'n = 1000 bagging:'],
        answer: 'Bagging: replacement-oda rows. Pasting: replacement illaama rows. Subspaces: features. Patches: rendum. RF: bagging + ovvoru split-la random features.' } },
    check: { q: 'Each model is trained on a random 50% of the rows drawn WITHOUT replacement, with all features. What is this called?', opts: ['Pasting', 'Random subspaces', 'Random Forest'], ans: 0,
      why: 'Subsampling rows without replacement is pasting. Random subspaces sample features (all rows); Random Forest uses bootstrap rows plus random features at every split.', hint: 'Bagging = with replacement; its "without" cousin is ...',
      tg: { q: 'Ovvoru model-um replacement ILLAAMA edutha random 50% rows, ella features-oda train aagudhu. Idhukku enna peru?', why: 'Replacement illaama rows subsample panradhu pasting. Random subspaces features-a sample pannum (ella rows); Random Forest bootstrap rows + ovvoru split-la random features.', hint: 'Bagging = replacement-oda; adhoda "illaama" cousin ...' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>rng.choice(n, size=n, replace=False)</code></td><td>Every row exactly once: all bags are the same data, all trees identical, no OOB rows.</td><td><code>replace=True</code></td></tr>
    <tr><td><code>tree.fit(X, y)</code> inside the loop</td><td>Every tree sees the full data: B copies of one tree.</td><td><code>tree.fit(X[idx], y[idx])</code></td></tr>
    <tr><td><code>X[idx]</code> but <code>y</code> (not <code>y[idx]</code>)</td><td>ValueError: inconsistent numbers of samples, or wrong labels.</td><td>Index X and y with the <b>same</b> idx</td></tr>
    <tr><td>OOB vote from trees that <b>saw</b> the row</td><td>OOB accuracy too optimistic (≈ training accuracy, 0.997).</td><td>Use only trees with <code>i not in idx</code></td></tr>
    <tr><td>Bagging stumps or kNN and expecting a big gain</td><td>Little or no gain: those models are high-bias or stable.</td><td>Bag deep (unstable) trees</td></tr>
    <tr><td>B = 2 (or any even B with a hard vote)</td><td>Ties: B = 2 scored 0.809, worse than one tree.</td><td>Odd B, or B ≥ 50, or soft vote</td></tr>
    <tr><td><code>(1 - 1/n**n)</code> for the OOB chance</td><td>Precedence: computes 1 − 1/nⁿ ≈ 1.</td><td><code>(1 - 1/n) ** n</code></td></tr>
    <tr><td>By hand: forgetting that repeated rows count in the stump's mistakes</td><td>Wrong threshold.</td><td>Count every copy of a row in the bag</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td><code>rng.choice(n, size=n, replace=False)</code></td><td>Ovvoru row-um sariyaa oru thadava: ella bags-um ore data, ella trees-um ore maadhiri, OOB rows illa.</td><td><code>replace=True</code></td></tr>
    <tr><td>Loop-kulla <code>tree.fit(X, y)</code></td><td>Ovvoru tree-um full data paakkum: oru tree-oda B copies.</td><td><code>tree.fit(X[idx], y[idx])</code></td></tr>
    <tr><td><code>X[idx]</code> aana <code>y</code> (<code>y[idx]</code> illa)</td><td>ValueError: inconsistent numbers of samples, illa thappaana labels.</td><td>X, y rendaiyum <b>ore</b> idx-aal index pannunga</td></tr>
    <tr><td>Row-a <b>paatha</b> trees-oda OOB vote</td><td>OOB accuracy romba optimistic (≈ training accuracy, 0.997).</td><td><code>i not in idx</code> aana trees mattum</td></tr>
    <tr><td>Stumps illa kNN-a bag panni periya labam expect panradhu</td><td>Konjam illa labam illa: avanga high-bias illa stable.</td><td>Deep (unstable) trees-a bag pannunga</td></tr>
    <tr><td>B = 2 (illa hard vote-oda endha even B-um)</td><td>Ties: B = 2 score 0.809, oru tree-a vida mosam.</td><td>Odd B, illa B ≥ 50, illa soft vote</td></tr>
    <tr><td>OOB chance-ku <code>(1 - 1/n**n)</code></td><td>Precedence: 1 − 1/nⁿ ≈ 1 kandupidikkum.</td><td><code>(1 - 1/n) ** n</code></td></tr>
    <tr><td>Kaila: repeat aana rows stump thappugal-la count aagum nu marandhudradhu</td><td>Thappaana threshold.</td><td>Bag-la row-oda ovvoru copy-ayum count pannunga</td></tr></table>`,
    help: { say: 'Most bagging bugs break one of three things: the bootstrap (no replacement, or fitting on all data), the alignment of X and y, or the OOB rule (letting a tree judge a row it trained on).',
      steps: [['replace=False with size = n on 10 rows: unique rows.', R`10 \text{ of } 10,\ \text{OOB} = \varnothing`], ['OOB done wrongly with all trees: close to training accuracy.', R`0.997 \text{ instead of } 0.833`], ['Precedence trap for n = 10.', R`1 - \tfrac{1}{10^{10}} \approx 1 \ne 0.9^{10} = 0.349`], ['Repeated rows in bag 3: R1 three times, R5 twice; at t = 4.5 the two copies of R5 are 2 mistakes.', R`\text{err}(4.5) = 1 (R4) + 2 (R5) = 3`]],
      answer: 'Use replace=True, fit on X[idx], y[idx], judge each row only by trees that did not see it, write (1 − 1/n)ⁿ with brackets.',
      tg: { say: 'Perumbaalum bagging bugs moonula onna udaikkum: bootstrap (replacement illa, illa full data-la fit), X–y alignment, illa OOB rule (train aana row-a tree judge panna vidradhu).',
        steps: ['10 rows-la replace=False, size = n: unique rows.', 'Ella trees-oda thappaa OOB: training accuracy-ku pakkam.', 'n = 10-ku precedence trap.', 'Bag 3-la repeat rows: R1 moonu thadava, R5 rendu; t = 4.5-la R5-oda rendu copies = 2 thappugal.'],
        answer: 'replace=True, X[idx], y[idx]-la fit, row-a paakkaadha trees mattum judge pannattum, (1 − 1/n)ⁿ brackets-oda ezhudhunga.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace bag_vote, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>bag_vote(bags, 5.2)</code> on our three bags. <b>Left:</b> the code, the lit line runs now (<code>best_stump</code> is the function of example 2, run in one step here). <b>Top:</b> the current bag on a number line with its stump, and the votes so far. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Namma moonu bags mela <code>bag_vote(bags, 5.2)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu (<code>best_stump</code> example 2-oda function, inga oru step-la run aagum). <b>Mela:</b> ippo irukura bag number line-la adhoda stump-oda, ippo varaikkum votes. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function loops over the bags. For each bag it builds the bag\'s hours and results from the row numbers, learns the stump, and records the stump\'s vote for the new student. At the end it takes the majority.',
      symbols: [['<code>bags</code>', L2s('three lists of row numbers', 'row numbers-oda moonu lists'), '[[4, 6, …], …]'], ['<code>xs, ys</code>', L2s('hours and results of the rows in one bag', 'oru bag rows-oda hours, results'), '10 each'], ['<code>t</code>', L2s('threshold of the stump learnt on the bag', 'bag-la kathukitta stump threshold'), '3.5, 4.5, 5.5'], ['<code>votes</code>', L2s('one 0/1 vote per bag', 'bag-ku oru 0/1 vote'), '[1, 1, 0]'], ['<code>final</code>', L2s('majority vote', 'majority vote'), '1 (Pass)']],
      steps: [['Bag 1 → t = 3.5; 5.2 > 3.5.', R`\text{vote} = 1`], ['Bag 2 → t = 4.5; 5.2 > 4.5.', R`\text{vote} = 1`], ['Bag 3 → t = 5.5; 5.2 ≤ 5.5.', R`\text{vote} = 0`], ['Majority.', R`\text{sum} = 2 > 3/2 = 1.5 \Rightarrow \text{final} = 1`]],
      answer: 'bag_vote(bags, 5.2) returns ([1, 1, 0], 1): Pass.',
      tg: { say: 'Function bags mela loop pannum. Ovvoru bag-kkum row numbers-la irundhu bag-oda hours, results katti, stump kathukittu, pudhu student-ku stump-oda vote-a record pannum. Kadaisila majority edukkum.',
        steps: ['Bag 1 → t = 3.5; 5.2 > 3.5.', 'Bag 2 → t = 4.5; 5.2 > 4.5.', 'Bag 3 → t = 5.5; 5.2 ≤ 5.5.', 'Majority.'],
        answer: 'bag_vote(bags, 5.2) ([1, 1, 0], 1) return pannum: Pass.' } } },

  { k: 'In Python', t: 'scikit-learn: BaggingClassifier with oob_score=True', b: `
    <pre class="cb">from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier

bag = BaggingClassifier(estimator=DecisionTreeClassifier(),   # the unstable base learner
                        n_estimators=100,     # B
                        max_samples=1.0,      # bag size = n
                        bootstrap=True,       # with replacement
                        oob_score=True,       # compute the OOB estimate
                        n_jobs=-1,            # train trees in parallel
                        random_state=0).fit(X_tr, y_tr)
print(bag.oob_score_, bag.score(X_te, y_te))</pre>
    <table class="t"><tr><th>make_moons (600, noise 0.35), 300 train / 300 test</th><th>train acc.</th><th>test acc.</th><th>OOB acc.</th></tr>
      <tr><td>One deep tree (${SK.leaves} leaves)</td><td>1.000</td><td>${f3(SK.single)}</td><td>—</td></tr>
      <tr><td>Bagging, 100 deep trees</td><td>${f3(SK.bagTrain)}</td><td><b>${f3(SK.bagTest)}</b></td><td>${f3(SK.oob)}</td></tr></table>
    <ul class="pts"><li>The single tree memorises the training data (1.000) but tests at 0.840: overfitting = high variance. Bagging keeps the low bias and cuts the variance: 0.867.</li>
    <li>The OOB accuracy (0.833) is close to the test accuracy without using the test set. It is a little pessimistic, because each OOB vote uses only about 37 of the 100 trees.</li>
    <li>Old tutorials write <code>base_estimator=</code>; since scikit-learn 1.2 the name is <code>estimator=</code>.</li></ul>`,
    tb: `
    <pre class="cb">from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier

bag = BaggingClassifier(estimator=DecisionTreeClassifier(),   # unstable base learner
                        n_estimators=100,     # B
                        max_samples=1.0,      # bag size = n
                        bootstrap=True,       # replacement-oda
                        oob_score=True,       # OOB estimate kandupidi
                        n_jobs=-1,            # trees parallel-aa train
                        random_state=0).fit(X_tr, y_tr)
print(bag.oob_score_, bag.score(X_te, y_te))</pre>
    <table class="t"><tr><th>make_moons (600, noise 0.35), 300 train / 300 test</th><th>train acc.</th><th>test acc.</th><th>OOB acc.</th></tr>
      <tr><td>Oru deep tree (${SK.leaves} leaves)</td><td>1.000</td><td>${f3(SK.single)}</td><td>—</td></tr>
      <tr><td>Bagging, 100 deep trees</td><td>${f3(SK.bagTrain)}</td><td><b>${f3(SK.bagTest)}</b></td><td>${f3(SK.oob)}</td></tr></table>
    <ul class="pts"><li>Single tree training data-va manapaadam pannum (1.000), aana test 0.840: overfitting = high variance. Bagging low bias-a vechukittu variance-a vettum: 0.867.</li>
    <li>OOB accuracy (0.833) test set use pannaame test accuracy-ku pakkam. Konjam pessimistic, yenna ovvoru OOB vote-um 100-la kittatthatta 37 trees mattum use pannum.</li>
    <li>Pazhaya tutorials <code>base_estimator=</code> ezhudhum; scikit-learn 1.2-la irundhu peru <code>estimator=</code>.</li></ul>`,
    help: { say: 'BaggingClassifier does the whole loop for you: B bootstrap samples, B clones of the base estimator, a (soft) vote, and with oob_score=True the OOB accuracy in oob_score_.',
      words: [['n_estimators', L2s('B, the number of bags / models', 'B, bags / models ennikkai')], ['max_samples', L2s('size of each bag (1.0 = n rows)', 'ovvoru bag size (1.0 = n rows)')], ['oob_score_', L2s('OOB accuracy after fitting', 'fit-ku appuram OOB accuracy')]],
      steps: [['Gain over one tree on the test set.', R`0.867 - 0.840 = 0.027`], ['OOB error.', R`1 - 0.833 = 0.167`], ['Trees voting on each row for OOB (B = 100).', R`100 \times 0.368 \approx 37`], ['Training accuracy of bagging is below 1 because of the vote.', R`0.997`]],
      answer: 'Test accuracy 0.840 → 0.867; OOB accuracy 0.833 estimates it without the test set.',
      tg: { say: 'BaggingClassifier mottha loop-ayum pannidum: B bootstrap samples, base estimator-oda B clones, (soft) vote, oob_score=True-na oob_score_-la OOB accuracy.',
        steps: ['Test set-la oru tree-a vida labam.', 'OOB error.', 'OOB-ku ovvoru row-kkum vote podura trees (B = 100).', 'Vote-naala bagging training accuracy 1-ku keezha.'],
        answer: 'Test accuracy 0.840 → 0.867; OOB accuracy 0.833 test set illaama adha estimate pannum.' } },
    check: { q: 'Which attribute holds the OOB accuracy after <code>BaggingClassifier(oob_score=True).fit(X, y)</code>?', opts: ['<code>oob_score_</code>', '<code>oob_score</code>', '<code>score_</code>'], ans: 0,
      why: 'Fitted attributes in scikit-learn end with an underscore: oob_score_. oob_score (no underscore) is the True/False setting you passed in.', hint: 'Learnt values end with "_".',
      tg: { q: '<code>BaggingClassifier(oob_score=True).fit(X, y)</code>-ku appuram OOB accuracy endha attribute-la irukkum?', why: 'scikit-learn-la fit aana attributes underscore-la mudiyum: oob_score_. oob_score (underscore illa) neenga kudutha True/False setting.', hint: 'Kathukitta values "_"-la mudiyum.' } } },
];

/* ---------- Maths lab ---------- */
/* small seeded random generator (mulberry32) and a CART tree in JavaScript, used by the sampler and the boundary picture */
const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const moons = (n, noise, seed) => { const r = mulberry(seed), P = []; for (let i = 0; i < n; i++){ const c = i % 2, a = Math.PI * r(); const x = c ? 1 - Math.cos(a) : Math.cos(a), y = c ? 0.5 - Math.sin(a) : Math.sin(a); P.push({ x: x + noise * gauss(r), y: y + noise * gauss(r), c }); } return P; };
const gini2 = (a, b) => { const n = a + b; return n ? 1 - (a / n) * (a / n) - (b / n) * (b / n) : 0; };
const grow = (P, idx, depth = 0) => {
  const n1 = idx.filter(i => P[i].c).length, n = idx.length;
  if (n1 === 0 || n1 === n || depth > 30) return { leaf: n1 * 2 > n ? 1 : 0 };
  let best = null;
  ['x', 'y'].forEach(f => {
    const s = idx.slice().sort((i, j) => P[i][f] - P[j][f]);
    let l1 = 0;
    for (let k = 0; k < n - 1; k++){
      l1 += P[s[k]].c;
      if (P[s[k]][f] === P[s[k + 1]][f]) continue;
      const nl = k + 1, nr = n - nl, r1 = n1 - l1, g = (nl * gini2(l1, nl - l1) + nr * gini2(r1, nr - r1)) / n;
      if (!best || g < best.g - 1e-12) best = { g, f, t: (P[s[k]][f] + P[s[k + 1]][f]) / 2 };
    }
  });
  if (!best) return { leaf: n1 * 2 > n ? 1 : 0 };
  return { f: best.f, t: best.t, l: grow(P, idx.filter(i => P[i][best.f] <= best.t), depth + 1), r: grow(P, idx.filter(i => P[i][best.f] > best.t), depth + 1) };
};
const predT = (nd, p) => { while (nd.leaf === undefined) nd = p[nd.f] <= nd.t ? nd.l : nd.r; return nd.leaf; };
const leavesOf = nd => nd.leaf !== undefined ? 1 : leavesOf(nd.l) + leavesOf(nd.r);
const TRAIN = moons(100, 0.3, 11), TEST = moons(400, 0.3, 12);
let FOREST = null;
const getForest = () => {
  if (!FOREST){
    const r = mulberry(99), all = TRAIN.map((_, i) => i);
    FOREST = { single: grow(TRAIN, all), trees: [] };
    for (let b = 0; b < 49; b++){ const idx = all.map(() => Math.floor(r() * TRAIN.length)); FOREST.trees.push(grow(TRAIN, idx)); }
  }
  return FOREST;
};
const shareOf = (trees, B, p) => { let v = 0; for (let b = 0; b < B; b++) v += predT(trees[b], p); return v / B; };
const testAcc = f => TEST.filter(p => f(p) === p.c).length / TEST.length;
/* exact spread of the number of unique rows in a bag: Var = n p0 (1 − p0) + n (n − 1) (p00 − p0²) */
const uniqSd = n => { const p0 = pOut(n), p00 = Math.pow(1 - 2 / n, n); return Math.sqrt(Math.max(0, n * p0 * (1 - p0) + n * (n - 1) * (p00 - p0 * p0))); };
const zoneN = n => n < 10 ? 'bad' : n < 50 ? 'mid' : 'ok';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };

const MATHLAB = [
  { t: 'Bootstrap sampler', tag: 'Step 1 · Bootstrap',
    intro: { word: 'Bootstrap sample', plain: 'Draw n row numbers from 1 … n, putting each one back before the next draw. Some rows come several times, some never. The share of rows that appear at least once is close to 63.2%.',
      maths: `Unique rows ${T('U')}: ${T(R`E[U] = n\left(1 - (1 - \tfrac1n)^n\right)`)}, and ${T(R`\tfrac{E[U]}{n} \to 1 - e^{-1} = 0.632`)}. The swing of ${T('U/n')} shrinks like ${T(R`1/\sqrt{n}`)}.`,
      ml: 'Every bag in bagging (and every tree in a Random Forest) is one such sample. The rows a bag misses are its out-of-bag rows.',
      eg: 'n = 10: expected 6.51 unique rows (65.1%), typical swing ± 1.0 row. n = 100: 63.4% ± 4.8%.',
      tg: { plain: '1 … n-la irundhu n row numbers edunga, ovvonnaiyum adutha draw-ku munnaadi thirumba podunga. Sila rows pala thadava varum, sila varave varaadhu. Kammiyaa oru thadava vara rows pangu 63.2%-ku pakkam irukkum.',
        maths: `Unique rows ${T('U')}: ${T(R`E[U] = n\left(1 - (1 - \tfrac1n)^n\right)`)}, ${T(R`\tfrac{E[U]}{n} \to 1 - e^{-1} = 0.632`)}. ${T('U/n')}-oda thaavudhal ${T(R`1/\sqrt{n}`)} maadhiri korayum.`,
        ml: 'Bagging-la ovvoru bag-um (Random Forest-la ovvoru tree-um) idhu maadhiri oru sample. Bag miss panna rows adhoda out-of-bag rows.',
        eg: 'n = 10: expected 6.51 unique rows (65.1%), vazhakkamaana thaavudhal ± 1.0 row. n = 100: 63.4% ± 4.8%.' } },
    say: 'Choose the number of rows <b>n</b>, then press <b>Resample</b> again and again. Each dot is the unique share of one bag; the dashed lines are the formula value for this n and the limit 63.2%. Small n swings wildly; large n sits on the line.',
    say_tg: 'Rows ennikkai <b>n</b>-a choose panni, <b>Resample</b>-a thirumba thirumba press pannunga. Ovvoru dot-um oru bag-oda unique pangu; dashed lines indha n-ku formula value, limit 63.2%. Chinna n romba thaavum; periya n line mela ukkaarum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('n ≥ 50: every bag is close to 63%', 'n ≥ 50: ovvoru bag-um 63%-ku pakkam')}</span><span class="z-mid">⚠ ${L2('10 ≤ n < 50: swings of ± 5 to 10%', '10 ≤ n < 50: ± 5–10% thaavudhal')}</span><span class="z-bad">❌ ${L2('n < 10: big swings, tiny OOB set', 'n < 10: periya thaavudhal, romba chinna OOB set')}</span></div></div><div><div class="sl"></div><div class="actl"><button class="btn pri" data-b="one">🎲 ${L2('Resample', 'Resample')}</button><button class="btn" data-b="many">🎲 × 20</button><button class="btn ghost" data-b="reset">↺ ${L2('Clear', 'Clear')}</button></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('What n changes (impact table)', 'n enna maathum (impact table)')}</div><div class="imp"></div>`;
      let n = 10, seed = 1, hist = [], last = null;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 30.5], y: [0.3, 1], xlabel: 'resample number', ylabel: 'unique share of the bag' });
      const draw1 = () => { const r = mulberry(seed++ * 7919 + n); const b = []; for (let i = 0; i < n; i++) b.push(1 + Math.floor(r() * n)); last = b; hist.push(uniq(b).length / n); if (hist.length > 30) hist.shift(); };
      const go = () => {
        const e = 1 - pOut(n), sd = uniqSd(n) / n, z = zoneN(n);
        pl.draw({ hbands: [{ y1: e - 2 * sd, y2: e + 2 * sd, color: '#0f766e', op: 0.1 }], hlines: [{ y: e, color: '#0f766e', label: `formula ${pct(e)}` }, { y: 0.632, color: '#d97706', label: '63.2%' }], points: hist.map((h, i) => ({ x: i + 1, y: h, r: 5, color: '#2e44b8' })) });
        const c = last ? cnt(last) : {}, U = last ? uniq(last).length : 0;
        const chips = last && n <= 30 ? `<div style="margin:6px 0">${Array.from({ length: n }, (_, i) => i + 1).map(r => `<span style="display:inline-block;margin:2px;padding:2px 6px;border-radius:6px;font-family:var(--mono);font-size:.78em;border:2px solid ${c[r] ? '#0f766e' : '#c9403a'};background:${c[r] ? '#e6f4f1' : '#fdecea'}">R${r}${c[r] ? ' ×' + c[r] : ' OOB'}</span>`).join('')}</div>` : '';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>n = ${n}</b>: a bag has ${pct(e)} unique rows on average, and almost every bag lands within ± ${pct(2 * sd)} of it. The OOB set (≈ ${f2(n * pOut(n))} rows) is big enough to test on.`, `✅ <b>n = ${n}</b>: oru bag-la average-aa ${pct(e)} unique rows, kittatthatta ovvoru bag-um adhukku ± ${pct(2 * sd)}-kulla varum. OOB set (≈ ${f2(n * pOut(n))} rows) test panna podhum.`) : z === 'mid' ? L2(`⚠ <b>n = ${n}</b>: average ${pct(e)} unique, but single bags swing by about ± ${pct(sd)}. Fine for bagging; OOB estimates still noisy.`, `⚠ <b>n = ${n}</b>: average ${pct(e)} unique, aana thani bags ± ${pct(sd)} alavu thaavum. Bagging-ku paravaa illa; OOB estimates innum noisy.`) : L2(`❌ <b>n = ${n}</b>: the unique share jumps around (± ${pct(sd)}) and only ≈ ${f2(n * pOut(n))} rows are out-of-bag: too few to judge a model.`, `❌ <b>n = ${n}</b>: unique pangu thaavudhu (± ${pct(sd)}), ≈ ${f2(n * pOut(n))} rows mattum out-of-bag: model-a judge panna podhaadhu.`)}</div>`;
        const avg = hist.length ? sum(hist) / hist.length : 0;
        el.querySelector('.mlwork').innerHTML = `${last ? `<div class="mlbig">${L2('This bag', 'Indha bag')}: ${U} / ${n} ${L2('unique', 'unique')} = ${pct(U / n)}</div>` : `<p class="stepinfo">${L2('Press Resample to draw a bag.', 'Bag edukka Resample press pannunga.')}</p>`}${chips}${tex(`1 - \\left(1 - \\tfrac{1}{${n}}\\right)^{${n}} = 1 - ${f4(pOut(n))} = ${f4(e)}`)}${hist.length ? `<p class="stepinfo">${L2(`Average of your ${hist.length} bag${hist.length > 1 ? 's' : ''}: ${pct(avg)} (formula ${pct(e)}).`, `Unga ${hist.length} bags average: ${pct(avg)} (formula ${pct(e)}).`)}</p>` : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>${L2('expected unique share', 'expected unique pangu')}</th><th>${L2('expected unique rows', 'expected unique rows')}</th><th>${L2('expected OOB rows', 'expected OOB rows')}</th><th>${L2('typical swing (sd of share)', 'vazhakkamaana thaavudhal (share sd)')}</th><th>zone</th></tr>${[5, 10, 20, 50, 100, 200].concat([5, 10, 20, 50, 100, 200].includes(n) ? [] : [n]).sort((a, b) => a - b).map(m => `<tr class="${m === n ? 'cur' : ''}"><td>${m}</td><td>${pct(1 - pOut(m))}</td><td>${f2(m * (1 - pOut(m)))}</td><td>${f2(m * pOut(m))}</td><td>± ${pct(uniqSd(m) / m)}</td><td>${ZI[zoneN(m)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (rows)', min: 5, max: 200, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; hist = []; last = null; go(); } });
      el.querySelector('[data-b="one"]').onclick = () => { draw1(); go(); };
      el.querySelector('[data-b="many"]').onclick = () => { for (let i = 0; i < 20; i++) draw1(); go(); };
      el.querySelector('[data-b="reset"]').onclick = () => { hist = []; last = null; go(); };
      draw1(); go();
    } },

  { t: 'The (1 − 1/n)ⁿ curve', tag: 'Step 2 · The 36.8% rule',
    intro: { word: 'Probability that a row is out-of-bag', plain: 'One draw misses a given row with chance 1 − 1/n. All n draws miss it with chance (1 − 1/n)ⁿ. This number grows with n but never passes 1/e ≈ 0.368.',
      maths: `${T(R`p(n) = \left(1 - \tfrac1n\right)^n`)}, ${T(R`\ln p(n) = n\ln(1 - \tfrac1n) \to -1`)}, so ${T(R`p(n) \uparrow e^{-1}`)}.`,
      ml: 'This is why every bagged model is tested on about 36.8% of the data for free (OOB), and why each bag holds about 63.2% distinct rows.',
      eg: 'p(5) = 0.328, p(10) = 0.349, p(100) = 0.366, limit 0.368.',
      tg: { plain: 'Oru draw oru kurippitta row-a 1 − 1/n chance-la miss pannum. n draws-um miss panna chance (1 − 1/n)ⁿ. Indha number n-oda valarum, aana 1/e ≈ 0.368-a thaandaadhu.',
        maths: `${T(R`p(n) = \left(1 - \tfrac1n\right)^n`)}, ${T(R`\ln p(n) = n\ln(1 - \tfrac1n) \to -1`)}, so ${T(R`p(n) \uparrow e^{-1}`)}.`,
        ml: 'Adhanaala dhaan ovvoru bagged model-um data-oda kittatthatta 36.8%-la free-aa test aagum (OOB), ovvoru bag-layum kittatthatta 63.2% distinct rows.',
        eg: 'p(5) = 0.328, p(10) = 0.349, p(100) = 0.366, limit 0.368.' } },
    say: 'Move <b>n</b>. The blue curve is (1 − 1/n)ⁿ, the dashed line is 1/e. The zones say how good the shortcut "36.8% out, 63.2% in" is for that n. Then take the tour of the derivation.',
    say_tg: '<b>n</b>-a nagatthunga. Blue curve (1 − 1/n)ⁿ, dashed line 1/e. Andha n-ku "36.8% veliya, 63.2% ulla" shortcut evlo sari nu zones sollum. Appuram derivation tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('n ≥ 50: 1/e is within about 1%', 'n ≥ 50: 1/e kittatthatta 1%-kulla')}</span><span class="z-mid">⚠ ${L2('10 ≤ n < 50: off by 1 to 5%', '10 ≤ n < 50: 1–5% vithyaasam')}</span><span class="z-bad">❌ ${L2('n < 10: use the exact (1 − 1/n)ⁿ', 'n < 10: exact (1 − 1/n)ⁿ use pannunga')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('The value for some n (impact table)', 'Sila n-ku value (impact table)')}</div><div class="imp"></div>`;
      const f = x => x < 1 ? NaN : Math.pow(1 - 1 / x, x);
      const BANDS = [{ x1: 1, x2: 10, color: '#c9403a', label: '❌' }, { x1: 10, x2: 50, color: '#d97706', label: '⚠' }, { x1: 50, x2: 100, color: '#0f766e', label: '✅' }];
      const FN = [{ f, color: '#2e44b8', width: 3, label: '(1 − 1/n)^n' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 100], y: [0, 0.45], xlabel: 'n (rows in the data)', ylabel: 'P(row is out-of-bag)', fns: FN, bands: BANDS, hlines: [{ y: Math.exp(-1), label: '1/e = 0.368' }] });
      let n = 10;
      const go = () => {
        const p = pOut(n), rel = (Math.exp(-1) - p) / Math.exp(-1), z = zoneN(n);
        pl.draw({ fns: FN, points: [{ x: n, y: p, label: f3(p) }], vlines: [{ x: n, label: `n = ${n}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>n = ${n}</b>: P(out) = ${f4(p)}, only ${pct(rel)} below 1/e. Say "36.8% out, 63.2% in" with confidence.`, `✅ <b>n = ${n}</b>: P(out) = ${f4(p)}, 1/e-ku ${pct(rel)} mattum keezha. "36.8% veliya, 63.2% ulla" nu dhairiyamaa sollunga.`) : z === 'mid' ? L2(`⚠ <b>n = ${n}</b>: P(out) = ${f4(p)}, ${pct(rel)} below 1/e. The shortcut is close; for an exam question with this n, compute the exact value.`, `⚠ <b>n = ${n}</b>: P(out) = ${f4(p)}, 1/e-ku ${pct(rel)} keezha. Shortcut pakkam dhaan; indha n-oda exam question-ku exact value kandupidinga.`) : L2(`❌ <b>n = ${n}</b>: P(out) = ${f4(p)} is ${pct(rel)} below 1/e. For such tiny data use (1 − 1/n)ⁿ itself.`, `❌ <b>n = ${n}</b>: P(out) = ${f4(p)}, 1/e-ku ${pct(rel)} keezha. Ivlo chinna data-ku (1 − 1/n)ⁿ-a appadiye use pannunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P(out) = ${f4(p)} · ${L2('unique', 'unique')} ${pct(1 - p)}</div>${tex(`\\left(1 - \\tfrac{1}{${n}}\\right)^{${n}} = ${f4(1 - 1 / n)}^{${n}} = ${f4(p)}`)}${tex(`\\text{OOB rows} \\approx ${n} \\times ${f4(p)} = ${f2(n * p)},\\quad \\text{unique} \\approx ${f2(n * (1 - p))}`)}`;
        const ROWS = [1, 2, 5, 10, 20, 50, 100, 1000];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>(1 − 1/n)ⁿ</th><th>${L2('unique share', 'unique pangu')}</th><th>${L2('below 1/e by', '1/e-ku keezha')}</th><th>zone</th></tr>${ROWS.concat(ROWS.includes(n) ? [] : [n]).sort((a, b) => a - b).map(m => `<tr class="${m === n ? 'cur' : ''}"><td>${m}</td><td>${f4(pOut(m))}</td><td>${pct(1 - pOut(m))}</td><td>${pct((Math.exp(-1) - pOut(m)) / Math.exp(-1))}</td><td>${ZI[zoneN(m)]}</td></tr>`).join('')}<tr><td>∞</td><td>0.3679</td><td>63.2%</td><td>0.0%</td><td>✅</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n', min: 1, max: 100, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One draw.</b> A particular row is picked with chance 1/n, so it is missed with chance 1 − 1/n. For n = 10: 0.9.', '<b>1 · Oru draw.</b> Oru kurippitta row 1/n chance-la edukkapadum, so 1 − 1/n chance-la miss aagum. n = 10-ku: 0.9.'), tex: R`P(\text{miss once}) = 1 - \tfrac{1}{n}`,
          draw: { fns: [], points: [{ x: 10, y: 0.44, label: '1 − 1/10 = 0.9 (above this graph)' }] } },
        { t: L2('<b>2 · n draws.</b> The draws are independent, so multiply: 0.9¹⁰ = 0.349 for n = 10.', '<b>2 · n draws.</b> Draws independent, so multiply: n = 10-ku 0.9¹⁰ = 0.349.'), tex: R`P(\text{miss all } n) = \left(1 - \tfrac1n\right)^n`,
          draw: { fns: FN, points: [{ x: 10, y: pOut(10), label: '0.349' }] } },
        { t: L2('<b>3 · Small n.</b> n = 2 gives 0.25, n = 5 gives 0.328: well below the line.', '<b>3 · Chinna n.</b> n = 2 → 0.25, n = 5 → 0.328: line-ku romba keezha.'), tex: R`(\tfrac12)^2 = 0.25,\quad (0.8)^5 = 0.328`,
          draw: { fns: FN, points: [{ x: 2, y: 0.25, label: '0.25' }, { x: 5, y: pOut(5), label: '0.328' }] } },
        { t: L2('<b>4 · The limit.</b> n ln(1 − 1/n) → −1, so the curve flattens at 1/e = 0.368. At n = 100 it is 0.366.', '<b>4 · Limit.</b> n ln(1 − 1/n) → −1, so curve 1/e = 0.368-la flat aagum. n = 100-la 0.366.'), tex: R`\lim_{n\to\infty}\left(1-\tfrac1n\right)^n = e^{-1} = 0.3679`,
          draw: { fns: FN, points: [{ x: 100, y: pOut(100), label: '0.366', left: true }] } },
        { t: L2('<b>5 · So every bag holds 1 − 0.368 = 63.2% of the distinct rows</b>, and the other 36.8% are its free test set.', '<b>5 · So ovvoru bag-layum distinct rows-la 1 − 0.368 = 63.2%</b>, meedhi 36.8% adhoda free test set.'), tex: R`1 - e^{-1} = 0.632`,
          draw: { fns: FN.concat([{ f: x => x < 1 ? NaN : 1 - Math.pow(1 - 1 / x, x), color: '#0f766e', dash: true }]), y: [0, 1.05], hlines: [{ y: Math.exp(-1), label: '0.368' }, { y: 0.632, label: '0.632', color: '#0f766e' }] } },
      ], { title: L2('How the formula works on this graph', 'Formula indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'How many bags B?', tag: 'Step 3 · Choosing B',
    intro: { word: 'Number of bags B (n_estimators)', plain: 'With few bags the vote is shaky: run it again with another seed and the accuracy changes a lot. With more bags it settles. After some point extra bags change nothing, they only cost time.',
      maths: `${T(R`\operatorname{Var}(\bar h) = \rho\sigma^2 + \tfrac{1-\rho}{B}\sigma^2`)}: the second part falls like ${T(R`1/B`)}, the first part is a floor.`,
      ml: 'scikit-learn: <code>n_estimators</code> (default 10 in BaggingClassifier). Choose it by watching the OOB error or a validation score flatten.',
      eg: 'make_moons: B = 1 → 0.818 ± 0.028, B = 10 → 0.850 ± 0.012, B = 100 → 0.864 ± 0.006 (mean ± std over 20 seeds).',
      tg: { plain: 'Kammi bags-la vote aadum: vera seed-oda thirumba run panna accuracy romba maarum. Adhiga bags-la settle aagum. Oru alavukku appuram extra bags edhaiyum maathaadhu, time mattum edukkum.',
        maths: `${T(R`\operatorname{Var}(\bar h) = \rho\sigma^2 + \tfrac{1-\rho}{B}\sigma^2`)}: rendaavadhu part ${T(R`1/B`)} maadhiri korayum, modhal part floor.`,
        ml: 'scikit-learn: <code>n_estimators</code> (BaggingClassifier-la default 10). OOB error illa validation score flat aagura varaikkum paathu choose pannunga.',
        eg: 'make_moons: B = 1 → 0.818 ± 0.028, B = 10 → 0.850 ± 0.012, B = 100 → 0.864 ± 0.006 (20 seeds-la mean ± std).' } },
    say: 'Move <b>B</b> through the values we ran in Python (20 different seeds each). The dots are the mean test accuracy, the dashed lines mean ± one standard deviation. The red line is one deep tree. Watch the gap close and the band narrow.',
    say_tg: 'Python-la run panna values (ovvonnukkum 20 seeds) vazhiya <b>B</b>-a nagatthunga. Dots mean test accuracy, dashed lines mean ± oru standard deviation. Red line oru deep tree. Gap moodradhum band chinnadhaagradhum paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('B ≥ 30: on the plateau, steady', 'B ≥ 30: plateau-la, steady')}</span><span class="z-mid">⚠ ${L2('7 ≤ B ≤ 20: most of the gain, still some wobble', '7 ≤ B ≤ 20: perumbaalum labam, innum konjam aattam')}</span><span class="z-bad">❌ ${L2('B ≤ 5: too few bags (B = 2 even loses to one tree)', 'B ≤ 5: romba kammi bags (B = 2 oru tree-kitta kooda thorkum)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('All the runs (impact table)', 'Ella runs (impact table)')}</div><div class="imp"></div>`;
      const zB = B => B <= 5 ? 'bad' : B <= 20 ? 'mid' : 'ok';
      const BANDS = [{ x1: 0, x2: 6, color: '#c9403a', label: '❌' }, { x1: 6, x2: 25, color: '#d97706', label: '⚠' }, { x1: 25, x2: 102, color: '#0f766e', label: '✅' }];
      const segs = BREP.slice(1).flatMap((r, i) => { const p = BREP[i]; return [{ x1: p[0], y1: p[1], x2: r[0], y2: r[1], color: '#2e44b8', width: 2.5 }, { x1: p[0], y1: p[1] + p[2], x2: r[0], y2: r[1] + r[2], color: '#6d4bc2', width: 1.5, dash: true }, { x1: p[0], y1: p[1] - p[2], x2: r[0], y2: r[1] - r[2], color: '#6d4bc2', width: 1.5, dash: true }]; });
      const pts = BREP.map(r => ({ x: r[0], y: r[1], r: 4, color: '#2e44b8' }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 102], y: [0.76, 0.9], xlabel: 'B (number of bags)', ylabel: 'test accuracy (mean of 20 runs)', bands: BANDS, segs, points: pts, hlines: [{ y: SK.single, color: '#c9403a', label: 'one deep tree 0.840' }] });
      let i = 5;
      const go = () => {
        const [B, m, s, lo, hi] = BREP[i], z = zB(B), v = 0.4 + 0.6 / B;
        pl.draw({ segs, points: pts.concat([{ x: B, y: m, r: 8, color: '#2e44b8', label: `${f3(m)} ± ${f3(s)}`, left: B > 60 }]), vlines: [{ x: B, label: `B = ${B}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>B = ${B}</b>: mean ${f3(m)}, std only ${f3(s)}. On the plateau: more bags would cost time and add almost nothing.`, `✅ <b>B = ${B}</b>: mean ${f3(m)}, std ${f3(s)} mattum. Plateau-la: innum bags time edukkum, kittatthatta edhuvum serkkaadhu.`) : z === 'mid' ? L2(`⚠ <b>B = ${B}</b>: mean ${f3(m)} already beats one tree (0.840), but runs still differ (range ${f3(lo)} to ${f3(hi)}). Go a bit higher.`, `⚠ <b>B = ${B}</b>: mean ${f3(m)} already oru tree-a (0.840) jeyikkudhu, aana runs innum vera vera (${f3(lo)} to ${f3(hi)}). Konjam yetthunga.`) : L2(`❌ <b>B = ${B}</b>: mean ${f3(m)}, std ${f3(s)}, runs from ${f3(lo)} to ${f3(hi)}. Too few bags to cancel the variance${B === 2 ? '; with B = 2 every disagreement is a tie' : ''}.`, `❌ <b>B = ${B}</b>: mean ${f3(m)}, std ${f3(s)}, runs ${f3(lo)} to ${f3(hi)}. Variance-a cancel panna romba kammi bags${B === 2 ? '; B = 2-la ovvoru disagreement-um tie' : ''}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">B = ${B}: ${f3(m)} ± ${f3(s)}</div>${tex(`\\text{gain over one tree} = ${f3(m)} - 0.840 = ${(m - 0.84 >= 0 ? '+' : '') + f3(m - 0.84)}`)}${tex(`\\text{theory } (\\rho = 0.4, \\sigma^2 = 1):\\ 0.4 + \\tfrac{0.6}{${B}} = ${f4(v)}`)}<p class="stepinfo">${L2('Theory and data agree on the shape: a fast drop in wobble, then a floor.', 'Theory-um data-vum shape-la othupogudhu: vegamaana aattam korachal, appuram floor.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>B</th><th>${L2('mean', 'mean')}</th><th>std</th><th>min</th><th>max</th><th>${L2('variance factor', 'variance factor')} 0.4 + 0.6/B</th><th>zone</th></tr>${BREP.map((r, k) => `<tr class="${k === i ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(r[1])}</td><td>${f3(r[2])}</td><td>${f3(r[3])}</td><td>${f3(r[4])}</td><td>${f3(0.4 + 0.6 / r[0])}</td><td>${ZI[zB(r[0])]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'B', min: 0, max: BREP.length - 1, step: 1, value: i, fmt: v => String(BREP[Math.round(v)][0]), onInput: v => { i = Math.round(v); go(); } });
      go();
    } },

  { t: 'Decision boundary: one tree vs bagged trees', tag: 'Step 4 · The picture',
    intro: { word: 'Smoothing the decision boundary', plain: 'A deep tree draws a jagged boundary with little islands around single noisy points. Each bagged tree has its own islands in different places. When they vote, the islands cancel and the boundary becomes smoother.',
      maths: `Colour of a point = share of trees voting class 1: ${T(R`\bar V(x) = \tfrac1B\sum_b h_b(x)`)}. Boundary: ${T(R`\bar V(x) = 0.5`)}. Pale = trees disagree.`,
      ml: 'This is the variance reduction made visible. The same picture for a Random Forest (Topic 30) is smoother still.',
      eg: 'Our 100 training points: one deep tree scores 0.835 on 400 test points, 25 bagged trees 0.868.',
      tg: { plain: 'Deep tree thani noisy points-a sutthi chinna theevugalodu (islands) jagged boundary varaiyum. Ovvoru bagged tree-kkum vera vera idathula adhoda islands. Vote pannumbodhu islands cancel aagi boundary smooth aagum.',
        maths: `Oru point-oda colour = class 1-ku vote panra trees pangu: ${T(R`\bar V(x) = \tfrac1B\sum_b h_b(x)`)}. Boundary: ${T(R`\bar V(x) = 0.5`)}. Velir = trees disagree.`,
        ml: 'Idhu variance korachal kannukku theriyura maadhiri. Random Forest-ku (Topic 30) adhe picture innum smooth.',
        eg: 'Namma 100 training points: oru deep tree 400 test points-la 0.835, 25 bagged trees 0.868.' } },
    say: 'Pick <b>One tree</b> (trained on all 100 points) or <b>Bagged</b>, and move <b>B</b> (odd numbers, so no ties). Strong colour = the trees agree; pale = they disagree. Dots are the training points (blue = class 0, red = class 1).',
    say_tg: '<b>One tree</b> (ella 100 points-la train) illa <b>Bagged</b> choose panni, <b>B</b>-a nagatthunga (odd numbers, tie illa). Adarndha colour = trees othupogudhu; velir = disagree. Dots training points (blue = class 0, red = class 1).',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-m="single">${L2('One tree (all data)', 'Oru tree (ella data)')}</button><button data-m="bag">${L2('Bagged trees', 'Bagged trees')}</button></div><div class="mlgrid"><div><div class="bhost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('B ≥ 11: smooth boundary, steady accuracy', 'B ≥ 11: smooth boundary, steady accuracy')}</span><span class="z-mid">⚠ ${L2('B = 3 to 9: islands start to cancel', 'B = 3–9: islands cancel aaga aarambikkum')}</span><span class="z-bad">❌ ${L2('one tree: jagged, islands around noise', 'oru tree: jagged, noise-a sutthi islands')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Test accuracy on 400 new points (impact table)', '400 pudhu points-la test accuracy (impact table)')}</div><div class="imp"></div>`;
      const F = getForest();
      const GX = 44, GY = 30, X0 = -1.5, X1 = 2.5, Y0 = -1.1, Y1 = 1.6, W = 600, H = 405;
      const sx = x => (x - X0) / (X1 - X0) * W, sy = y => (Y1 - y) / (Y1 - Y0) * H;
      let mode = 'bag', B = 25;
      const accB = {};
      const accOf = b => { if (accB[b] === undefined) accB[b] = testAcc(p => shareOf(F.trees, b, p) * 2 > 1 ? 1 : 0); return accB[b]; };
      const accS = testAcc(p => predT(F.single, p));
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
        const share = p => mode === 'single' ? predT(F.single, p) : shareOf(F.trees, B, p);
        let cells = '', pale = 0;
        for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++){
          const x = X0 + (i + 0.5) * (X1 - X0) / GX, y = Y0 + (j + 0.5) * (Y1 - Y0) / GY, s = share({ x, y });
          if (s > 0.2 && s < 0.8) pale++;
          const op = (0.12 + 0.5 * Math.abs(s - 0.5) * 2).toFixed(2), col = s > 0.5 ? '#c9403a' : s < 0.5 ? '#2e44b8' : '#98a2b3';
          cells += `<rect x="${(i * W / GX).toFixed(1)}" y="${((GY - 1 - j) * H / GY).toFixed(1)}" width="${(W / GX + 0.6).toFixed(1)}" height="${(H / GY + 0.6).toFixed(1)}" fill="${col}" opacity="${op}"/>`;
        }
        const dots = TRAIN.map(p => `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="4" fill="${p.c ? '#c9403a' : '#2e44b8'}" stroke="#fff" stroke-width="1.5"/>`).join('');
        el.querySelector('.bhost').innerHTML = `<svg class="mkplot" viewBox="0 0 ${W} ${H}" role="img" aria-label="decision boundary">${cells}${dots}</svg>`;
        const acc = mode === 'single' ? accS : accOf(B), z = mode === 'single' || B === 1 ? 'bad' : B <= 9 ? 'mid' : 'ok';
        const lv_ = mode === 'single' ? leavesOf(F.single) : sum(F.trees.slice(0, B).map(leavesOf)) / B;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${mode === 'single' ? L2(`❌ <b>One deep tree</b> (${leavesOf(F.single)} leaves): 100% right on its training points, ${f3(accS)} on new points. See the sharp corners and islands around single noisy points.`, `❌ <b>Oru deep tree</b> (${leavesOf(F.single)} leaves): training points-la 100% sari, pudhu points-la ${f3(accS)}. Koormaiyaana moolaigal, thani noisy points-a sutthi islands paarunga.`) : z === 'bad' ? L2(`❌ <b>B = 1</b>: one tree on one bag (${f3(acc)}). It is even more random than the tree on all data.`, `❌ <b>B = 1</b>: oru bag-la oru tree (${f3(acc)}). Ella data tree-a vida innum random.`) : z === 'mid' ? L2(`⚠ <b>B = ${B}</b>: test ${f3(acc)}. Islands are fading; the pale band shows where the trees still disagree.`, `⚠ <b>B = ${B}</b>: test ${f3(acc)}. Islands mangudhu; velir band trees innum disagree panra idam.`) : L2(`✅ <b>B = ${B}</b>: test ${f3(acc)} vs ${f3(accS)} for one tree. The boundary follows the two moons; disagreement is a thin pale strip.`, `✅ <b>B = ${B}</b>: test ${f3(acc)} vs oru tree ${f3(accS)}. Boundary rendu moons-a follow pannudhu; disagreement oru mellisaana velir strip.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('test accuracy', 'test accuracy')} ${f3(acc)}</div>${tex(mode === 'single' ? `h(x) \\in \\{0, 1\\}` : `\\bar V(x) = \\tfrac{1}{${B}}\\sum_{b=1}^{${B}} h_b(x),\\quad H(x) = [\\bar V(x) > 0.5]`)}<p class="stepinfo">${L2(`Average leaves per tree: ${f2(lv_)}. Pale cells (20% to 80% of trees agree): ${pale} of ${GX * GY}.`, `Tree-ku average leaves: ${f2(lv_)}. Velir cells (20%–80% trees othupogum): ${GX * GY}-la ${pale}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('model', 'model')}</th><th>${L2('test accuracy', 'test accuracy')}</th><th>zone</th></tr><tr class="${mode === 'single' ? 'cur' : ''}"><td>${L2('one tree, all data', 'oru tree, ella data')}</td><td>${f3(accS)}</td><td>❌</td></tr>${[1, 3, 5, 9, 15, 25, 49].concat([1, 3, 5, 9, 15, 25, 49].includes(B) ? [] : [B]).sort((a, b) => a - b).map(b => `<tr class="${mode === 'bag' && b === B ? 'cur' : ''}"><td>${L2('bagged', 'bagged')}, B = ${b}</td><td>${f3(accOf(b))}</td><td>${b === 1 ? '❌' : b <= 9 ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'B (bagged trees)', min: 1, max: 49, step: 2, value: B, fmt: v => String(v), onInput: v => { B = v; mode = 'bag'; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { mode = b.dataset.m; go(); });
      go();
    } },

  { t: 'Solve it by hand: bags, stumps, vote and OOB', tag: 'Exam working',
    intro: { word: 'A full bagging question, the exam way', plain: 'An exam question gives a small table (one feature, Pass/Fail), the bootstrap samples, and new points. You write each bag\'s stump with its mistake count, the vote for the new points, and the OOB table with the OOB error.',
      maths: '(1) for each bag: sort, try thresholds halfway between neighbours, count mistakes (repeats count) → stump. (2) vote: majority of the stumps. (3) OOB: for each row, only stumps whose bag missed it vote → OOB error = wrong ÷ rows used.',
      ml: 'This is what the Python functions best_stump, bag_vote and the OOB loop of example 2 do; the tool prints it in the order you should write it.',
      eg: 'Default: the 10 students and the 3 bags of the slides → stumps 3.5, 4.5, 5.5; OOB error 3/8 = 0.375.',
      tg: { plain: 'Exam question oru chinna table (oru feature, Pass/Fail), bootstrap samples, pudhu points kudukkum. Ovvoru bag-oda stump-um thappu count-oda, pudhu points-ku vote, OOB table + OOB error ezhudhanum.',
        maths: '(1) ovvoru bag-kkum: sort, pakkathu values naduvula thresholds try, thappugal ennu (repeats count aagum) → stump. (2) vote: stumps majority. (3) OOB: ovvoru row-kkum, adha miss panna bag stumps mattum vote → OOB error = thappu ÷ use aana rows.',
        ml: 'Example 2-oda best_stump, bag_vote, OOB loop pannuradhu idhe dhaan; exam-la ezhudha vendiya order-la tool print pannum.',
        eg: 'Default: slides-oda 10 students, 3 bags → stumps 3.5, 4.5, 5.5; OOB error 3/8 = 0.375.' } },
    say: 'Type the feature values, the classes (1 = Pass, 0 = Fail), one bag per line (row numbers starting at 1, repeats allowed), and the new points. Every exam step appears below, and the table shows how often each row sits in each bag.',
    say_tg: 'Feature values, classes (1 = Pass, 0 = Fail), line-ku oru bag (1-la start aagura row numbers, repeat aagalaam), pudhu points type pannunga. Exam steps ellam keezha varum; ovvoru row-um ovvoru bag-la evlo thadava irukku nu table kaattum.',
    widget(el){
      const ta = 'font:inherit;font-family:var(--mono);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:#fffdf3';
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Feature x of rows R1, R2, … (comma separated)', 'R1, R2, … rows-oda feature x (comma vittu)')}<input data-k="x" value="${HRS.join(', ')}"></label><label style="grid-column:1/-1">${L2('Class of each row (1 = Pass, 0 = Fail)', 'Ovvoru row class (1 = Pass, 0 = Fail)')}<input data-k="y" value="${RES.join(', ')}"></label><label style="grid-column:1/-1">${L2('Bags: one per line, row numbers', 'Bags: line-ku onnu, row numbers')}<textarea data-k="bags" rows="3" style="${ta}">${BAGS.map(b => b.join(', ')).join('\n')}</textarea></label><label style="grid-column:1/-1">${L2('New points to classify', 'Classify panna pudhu points')}<input data-k="new" value="${NEWPTS.join(', ')}"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('OOB error ≤ 0.2', 'OOB error ≤ 0.2')}</span><span class="z-mid">⚠ ${L2('0.2 < OOB error ≤ 0.4', '0.2 < OOB error ≤ 0.4')}</span><span class="z-bad">❌ ${L2('OOB error > 0.4, or no row has an OOB vote', 'OOB error > 0.4, illa endha row-kkum OOB vote illa')}</span></div><div class="outlab">${L2('How many times each row is in each bag (impact table)', 'Ovvoru row-um ovvoru bag-la evlo thadava (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const nums = s => String(s || '').split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
      const go = () => {
        const X = nums(g('x').value), Y = nums(g('y').value).map(v => v ? 1 : 0), n = X.length, box = el.querySelector('.mlwork');
        const bags = String(g('bags').value || '').split(/\r?\n/).map(nums).filter(b => b.length);
        const NEW = nums(g('new').value);
        const fail = msg => { box.innerHTML = `<div class="warn">${msg}</div>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; };
        if (n < 2) return fail(L2('Type at least two feature values.', 'Kammiyaa rendu feature values type pannunga.'));
        if (Y.length !== n) return fail(L2(`You typed ${n} feature values but ${Y.length} classes.`, `${n} feature values, aana ${Y.length} classes type pannirukeenga.`));
        if (!bags.length) return fail(L2('Type at least one bag.', 'Kammiyaa oru bag type pannunga.'));
        if (bags.length > 9) return fail(L2('Keep it to 9 bags or fewer for a hand calculation.', 'Kaila calculate panna 9 bags illa kammi vechukkonga.'));
        const badRow = bags.flat().find(r => !Number.isInteger(r) || r < 1 || r > n);
        if (badRow !== undefined) return fail(L2(`Row number ${badRow} is not between 1 and ${n}.`, `Row number ${badRow} 1 to ${n}-kulla illa.`));
        const st = bags.map(b => { const { xs, ys } = bagXY(b, X, Y); const s = stumpOf(xs, ys); if (!s.tab.length){ const m = major(ys); s.t = m ? -Infinity : Infinity; s.err = ys.filter(v => v !== m).length; } return s; });
        const ths = st.map(s => s.t), tTxt = t => t === -Infinity ? L2('always Pass', 'eppovum Pass') : t === Infinity ? L2('always Fail', 'eppovum Fail') : `x &gt; ${f2(t).replace(/\.?0+$/, '')}`;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`${n} rows, ${bags.length} bags of sizes ${bags.map(b => b.length).join(', ')}.`, `${n} rows, ${bags.length} bags, sizes ${bags.map(b => b.length).join(', ')}.`)}</div></li>`;
        bags.forEach((b, k) => {
          const s = b.slice().sort((p, q) => p - q), oo = oobOf(b, n);
          h += `<li><div class="mh-st"><b>Bag ${k + 1}</b>: ${L2('rows', 'rows')} ${s.join(', ')} · ${L2('unique', 'unique')} ${uniq(b).length} · OOB ${oo.length ? oo.map(r => 'R' + r).join(', ') : '—'}</div><div class="mh-sm">${s.map(r => `${X[r - 1]}<sub>${Y[r - 1] ? 'P' : 'F'}</sub>`).join(' ')}</div><div class="mh-sm">${st[k].tab.length ? st[k].tab.map(o => `t = ${f2(o.t).replace(/\.?0+$/, '')}: ${o.err}`).join(' · ') : L2('only one distinct value: no split, predict the majority', 'ore oru distinct value: split illa, majority predict')}</div><div class="mh-sm"><b>${L2('Stump', 'Stump')} ${k + 1}: Pass ${L2('if', 'if')} ${tTxt(ths[k])}</b> (${st[k].err} ${L2('mistakes', 'thappugal')})</div></li>`;
        });
        if (NEW.length) h += `<li><div class="mh-st"><b>${L2('Vote on the new points', 'Pudhu points mela vote')}</b></div>${NEW.slice(0, 10).map(x => { const v = voteOf(x, ths); return `<div class="mh-sm">x = ${x}: ${v.map(PF).join(', ')} → ${sum(v)} / ${v.length} Pass → <b>${PF(major(v))}</b></div>`; }).join('')}</li>`;
        const ob = oobTable(bags, X, Y, ths), used = ob.filter(o => o.p !== null), wrong = used.filter(o => !o.ok);
        h += `<li><div class="mh-st"><b>OOB</b></div>${ob.map(o => `<div class="mh-sm">R${o.r} (x = ${o.x}, ${PF(o.y)}): ${o.ks.length ? `${L2('bags', 'bags')} ${o.ks.map(k => k + 1).join(', ')} → ${o.v.map(PF).join(', ')} → ${PF(o.p)} ${o.ok ? '✓' : '✗'}` : L2('in every bag: no OOB vote', 'ella bags-layum: OOB vote illa')}</div>`).join('')}</li></ol>`;
        h += used.length ? `<div class="mh-ans">OOB error = ${wrong.length} / ${used.length} = ${f3(wrong.length / used.length)}</div>` : `<div class="mh-ans">${L2('No row has an OOB vote.', 'Endha row-kkum OOB vote illa.')}</div>`;
        box.innerHTML = h;
        const e = used.length ? wrong.length / used.length : 1, z = !used.length || e > 0.4 ? 'bad' : e > 0.2 ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${!used.length ? L2('❌ Every row is in every bag, so nothing can be tested out-of-bag. Use more bags or different draws.', '❌ Ovvoru row-um ovvoru bag-layum irukku, so OOB-aa edhaiyum test panna mudiyaadhu. Adhiga bags illa vera draws use pannunga.') : z === 'ok' ? L2(`✅ OOB error ${f3(e)} (${wrong.length} of ${used.length} rows wrong): the bagged stumps generalise well.`, `✅ OOB error ${f3(e)} (${used.length}-la ${wrong.length} rows thappu): bagged stumps nalla generalise pannudhu.`) : z === 'mid' ? L2(`⚠ OOB error ${f3(e)} (${wrong.length} of ${used.length}): typical for noisy data and few bags.`, `⚠ OOB error ${f3(e)} (${used.length}-la ${wrong.length}): noisy data, kammi bags-ku vazhakkam dhaan.`) : L2(`❌ OOB error ${f3(e)} (${wrong.length} of ${used.length}): close to guessing. Check the data or use more bags.`, `❌ OOB error ${f3(e)} (${used.length}-la ${wrong.length}): kittatthatta guess maadhiri. Data-va check pannunga illa adhiga bags.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>Row</th><th>x</th><th>${L2('class', 'class')}</th>${bags.map((_, k) => `<th>Bag ${k + 1}</th>`).join('')}<th>${L2('OOB prediction', 'OOB prediction')}</th></tr>${ob.map(o => `<tr class="${o.ok === false ? 'cur' : ''}"><td>R${o.r}</td><td>${o.x}</td><td>${PF(o.y)}</td>${bags.map(b => { const c = b.filter(r => r === o.r).length; return `<td>${c ? '×' + c : '<b>OOB</b>'}</td>`; }).join('')}<td>${o.p === null ? '—' : PF(o.p) + (o.ok ? ' ✓' : ' ✗')}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin textarea').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Bootstrap samples with numpy, and the 63.2% check', kind: 'Library: numpy',
    say: 'The 10-row table is <b>written into the code</b>. <code>rng.choice(n, size=n, replace=True)</code> draws one bag of row indices; we print each bag as row numbers, its unique count and its out-of-bag rows (these are the 3 bags of the slides). Then 2000 bags for n = 5, 10, 100 check the formula 1 − (1 − 1/n)ⁿ. The simulation loop is long: press <b>Run</b> (the step tracer stops at 1500 steps).',
    say_tg: '10-row table <b>code-laye ezhudhirukku</b>. <code>rng.choice(n, size=n, replace=True)</code> oru bag row indices edukkum; ovvoru bag-ayum row numbers-aa, adhoda unique count, out-of-bag rows-oda print pannrom (slides-oda adhe 3 bags). Appuram n = 5, 10, 100-ku 2000 bags formula 1 − (1 − 1/n)ⁿ-a check pannum. Simulation loop neelam: <b>Run</b> press pannunga (step tracer 1500 steps-la nikkum).',
    code: `import numpy as np

hours  = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
result = np.array([0, 0, 0, 1, 0, 1, 1, 0, 1, 1])   # 1 = Pass, 0 = Fail
n = len(hours)
rng = np.random.default_rng(154)

for b in range(3):
    idx = rng.choice(n, size=n, replace=True)      # n draws WITH replacement
    rows = idx + 1                                 # row numbers R1 ... R10
    oob = sorted(set(range(1, n + 1)) - set(rows.tolist()))
    print(f"bag {b + 1} rows drawn: {rows.tolist()}")
    print(f"      unique = {len(set(rows.tolist()))} of {n}, OOB rows = {oob}")

for m in [5, 10, 100]:
    shares = [len(np.unique(rng.choice(m, size=m, replace=True))) / m for _ in range(2000)]
    print(f"n = {m:3d}: average unique share = {np.mean(shares):.3f}, formula = {1 - (1 - 1 / m) ** m:.3f}")
print("limit 1 - 1/e =", round(1 - np.exp(-1), 3))`,
    vars: [['rng', 'a random-number generator with a fixed seed', '<code>np.random.default_rng(154)</code>', 'same draws every run'], ['idx', 'one bag: n row indices 0 … n−1, repeats allowed', '<code>rng.choice(n, size=n, replace=True)</code>', 'D<sub>b</sub>'], ['rows', 'the same bag as row numbers 1 … n', '<code>idx + 1</code>', 'R4, R6, R6, …'], ['oob', 'rows of 1 … n that the bag never drew', 'set difference, sorted', 'OOB(b)'], ['shares', 'unique share of 2000 random bags', '<code>len(np.unique(bag)) / m</code>', 'U / n'], ['np.mean(shares)', 'simulated average unique share', 'average of the 2000 values', '≈ 1 − (1 − 1/n)ⁿ']],
    vars_tg: [['fixed seed-oda random-number generator', '<code>np.random.default_rng(154)</code>'], ['oru bag: n row indices 0 … n−1, repeat aagalaam', '<code>rng.choice(n, size=n, replace=True)</code>'], ['adhe bag row numbers 1 … n-aa', '<code>idx + 1</code>'], ['bag edukkave edukkaadha 1 … n rows', 'set difference, sorted'], ['2000 random bags-oda unique pangu', '<code>len(np.unique(bag)) / m</code>'], ['simulate panna average unique pangu', '2000 values-oda average']],
    help: { problem: 'Draw three bootstrap samples of the 10 rows, list the unique and out-of-bag rows, and check the 63.2% rule by simulation.',
      formulas: [[R`E\left[\tfrac{U}{n}\right] = 1 - \left(1 - \tfrac1n\right)^n`, L2s('expected unique share of a bag', 'bag-oda expected unique pangu')]],
      steps: [['Bag 1: unique 7, OOB {1, 5, 8}.', R`7/10`], ['Bag 2: unique 6, OOB {4, 5, 7, 10}; bag 3: unique 7, OOB {2, 3, 8}.', R`6/10,\ 7/10`], ['Formula for n = 5, 10, 100.', R`0.672,\ 0.651,\ 0.634`], ['Limit.', R`1 - e^{-1} = 0.632`]],
      answer: 'Bags with 7, 6, 7 unique rows; simulated shares 0.674, 0.650, 0.634 match the formula 0.672, 0.651, 0.634 → 0.632.',
      tg: { problem: '10 rows-la moonu bootstrap samples eduthu, unique, out-of-bag rows list panni, 63.2% rule-a simulation-aal check pannunga.',
        steps: ['Bag 1: unique 7, OOB {1, 5, 8}.', 'Bag 2: unique 6, OOB {4, 5, 7, 10}; bag 3: unique 7, OOB {2, 3, 8}.', 'n = 5, 10, 100-ku formula.', 'Limit.'],
        answer: '7, 6, 7 unique rows irukura bags; simulate panna pangu 0.674, 0.650, 0.634 formula 0.672, 0.651, 0.634-oda match → 0.632.' } } },

  { t: 'Bagging three stumps by hand, in plain Python', kind: 'Data written in the code',
    say: 'The table and the 3 bags are <b>written into the code</b> (no libraries). <code>best_stump</code> tries every halfway threshold and keeps the one with the fewest mistakes on the bag. The program prints the three stumps, the vote on three new students, and the OOB error. Every number is the hand working of the slides. Press <b>Trace step by step</b> and watch <code>votes</code>, <code>wrong</code> and <code>used</code>.',
    say_tg: 'Table-um 3 bags-um <b>code-laye ezhudhirukku</b> (library illa). <code>best_stump</code> ovvoru halfway threshold-ayum try panni, bag-la kammi thappu irukuradha vechukkum. Program moonu stumps, moonu pudhu students mela vote, OOB error print pannum. Ovvoru number-um slides-oda hand working. <b>Trace step by step</b> press panni <code>votes</code>, <code>wrong</code>, <code>used</code> paarunga.',
    code: `${PY_DATA}

${PY_STUMP}

stumps = []
for k in range(3):
    xs = [X[r - 1] for r in bags[k]]
    ys = [y[r - 1] for r in bags[k]]
    t, err = best_stump(xs, ys)
    stumps.append(t)
    print(f"stump {k + 1}: Pass if hours > {t} ({err} mistakes on its bag)")

for x_new in [3.8, 5.2, 7.5]:
    votes = [1 if x_new > t else 0 for t in stumps]
    final = 1 if sum(votes) > len(votes) / 2 else 0
    print(x_new, "votes", votes, "->", "Pass" if final else "Fail")

wrong = used = 0
for r in range(1, 11):
    votes = [1 if X[r - 1] > stumps[k] else 0 for k in range(3) if r not in bags[k]]
    if votes:
        pred = 1 if sum(votes) > len(votes) / 2 else 0
        used = used + 1
        wrong = wrong + (pred != y[r - 1])
print("OOB error =", wrong, "/", used, "=", wrong / used)`,
    vars: [['bags', 'the three bootstrap samples as row numbers', 'written in the code (seed 154)', 'D<sub>1</sub>, D<sub>2</sub>, D<sub>3</sub>'], ['xs, ys', 'hours and results of the rows of one bag (repeats kept)', '<code>X[r - 1]</code>, <code>y[r - 1]</code> for r in the bag', 'the bag'], ['t, err', 'the best threshold and its number of mistakes on the bag', '<code>best_stump(xs, ys)</code>', 'h<sub>b</sub>: x &gt; t'], ['stumps', 'the three thresholds', 'appended one per bag', '3.5, 4.5, 5.5'], ['votes', 'one 0/1 vote per stump', '<code>1 if x_new &gt; t else 0</code>', 'h<sub>b</sub>(x)'], ['final', 'majority vote', '<code>sum(votes) &gt; len(votes) / 2</code>', 'H(x)'], ['wrong, used', 'OOB mistakes and rows that had an OOB vote', 'only stumps with <code>r not in bags[k]</code> vote', '3, 8']],
    vars_tg: [['moonu bootstrap samples row numbers-aa', 'code-la ezhudhirukku (seed 154)'], ['oru bag rows-oda hours, results (repeats-oda)', 'bag-la ovvoru r-kkum <code>X[r - 1]</code>, <code>y[r - 1]</code>'], ['best threshold, bag-la adhoda thappugal', '<code>best_stump(xs, ys)</code>'], ['moonu thresholds', 'bag-ku onnu append'], ['stump-ku oru 0/1 vote', '<code>1 if x_new &gt; t else 0</code>'], ['majority vote', '<code>sum(votes) &gt; len(votes) / 2</code>'], ['OOB thappugal, OOB vote kidaicha rows', '<code>r not in bags[k]</code> aana stumps mattum vote']],
    help: { problem: 'Train a stump on each of the 3 bags, classify students with 3.8, 5.2 and 7.5 hours by vote, and compute the OOB error.',
      formulas: [[R`H(x) = [\,\#\{b : x > t_b\} > B/2\,]`, L2s('majority of the three stumps', 'moonu stumps-oda majority')], [R`\text{err}_{oob} = \tfrac{\#\text{wrong}}{\#\text{used}}`, L2s('OOB error', 'OOB error')]],
      steps: [['Stumps.', R`t_1 = 3.5\ (0),\ t_2 = 4.5\ (1),\ t_3 = 5.5\ (1)`], ['3.8 h: votes 1, 0, 0.', R`\text{Fail}`], ['5.2 h: votes 1, 1, 0; 7.5 h: 1, 1, 1.', R`\text{Pass},\ \text{Pass}`], ['OOB: R4, R5, R8 wrong; R6, R9 unused.', R`\tfrac{3}{8} = 0.375`]],
      answer: 'Stumps 3.5, 4.5, 5.5; 3.8 → Fail, 5.2 → Pass, 7.5 → Pass; OOB error = 3 / 8 = 0.375.',
      tg: { problem: '3 bags ovvonnulayum oru stump train panni, 3.8, 5.2, 7.5 hours students-a vote-aal classify panni, OOB error kandupidinga.',
        steps: ['Stumps.', '3.8 h: votes 1, 0, 0.', '5.2 h: votes 1, 1, 0; 7.5 h: 1, 1, 1.', 'OOB: R4, R5, R8 thappu; R6, R9 use aagala.'],
        answer: 'Stumps 3.5, 4.5, 5.5; 3.8 → Fail, 5.2 → Pass, 7.5 → Pass; OOB error = 3 / 8 = 0.375.' } } },

  { t: 'Bagging deep trees from scratch, with OOB', kind: 'Library: scikit-learn (trees only)',
    say: 'Now real data: <code>make_moons</code> with noise (600 points, half for testing). We write the bagging loop ourselves: 50 bootstrap samples, one <code>DecisionTreeClassifier</code> (fully grown) on each, a majority vote on the test set, and the OOB accuracy computed only from trees that did not see each row. Compare with one deep tree. Press <b>Run</b>; scikit-learn loads the first time (a few seconds).',
    say_tg: 'Ippo real data: noise-oda <code>make_moons</code> (600 points, paadhi testing-ku). Bagging loop-a naame ezhudhurom: 50 bootstrap samples, ovvonnulayum oru <code>DecisionTreeClassifier</code> (muzhusaa valarndhadhu), test set-la majority vote, ovvoru row-ayum paakkaadha trees-la irundhu mattum OOB accuracy. Oru deep tree-oda compare pannunga. <b>Run</b> press pannunga; first time scikit-learn load aaga konjam seconds aagum.',
    code: `import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

${PY_MOONS}
n = len(X_tr)
B = 50
rng = np.random.default_rng(0)

trees, bags = [], []
for b in range(B):
    idx = rng.choice(n, size=n, replace=True)           # bootstrap sample b
    tree = DecisionTreeClassifier(random_state=0).fit(X_tr[idx], y_tr[idx])
    trees.append(tree)
    bags.append(idx)

votes = np.array([t.predict(X_te) for t in trees])      # shape (B, test rows)
bag_pred = (votes.mean(axis=0) > 0.5).astype(int)       # majority vote
single = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)
print("single deep tree, test accuracy:", round(single.score(X_te, y_te), 3))
print("bagged", B, "trees, test accuracy:", round(np.mean(bag_pred == y_te), 3))
print("unique rows in bag 1:", len(np.unique(bags[0])), "of", n)

oob_sum = np.zeros(n)
oob_cnt = np.zeros(n)
for tree, idx in zip(trees, bags):
    out = ~np.isin(np.arange(n), idx)                    # rows this tree never saw
    oob_sum[out] += tree.predict(X_tr[out])
    oob_cnt[out] += 1
has = oob_cnt > 0
oob_pred = (oob_sum[has] / oob_cnt[has] > 0.5).astype(int)
print("rows with OOB votes:", int(has.sum()), "of", n)
print("average OOB trees per row:", round(oob_cnt.mean(), 1))
print("OOB accuracy:", round(np.mean(oob_pred == y_tr[has]), 3))`,
    vars: [['X_tr, y_tr', '300 training points and labels', '<code>train_test_split(..., test_size=0.5)</code>', 'D'], ['idx', 'row indices of bag b (with replacement)', '<code>rng.choice(n, size=n, replace=True)</code>', 'D<sub>b</sub>'], ['trees', 'the 50 fitted deep trees', '<code>fit(X_tr[idx], y_tr[idx])</code>', 'h<sub>1</sub> … h<sub>50</sub>'], ['votes', '50 × 300 matrix of 0/1 predictions on the test set', 'one row per tree', 'h<sub>b</sub>(x<sub>j</sub>)'], ['bag_pred', 'majority vote for each test point', '<code>votes.mean(axis=0) &gt; 0.5</code>', 'H(x)'], ['out', 'True for the rows tree b did not draw', '<code>~np.isin(np.arange(n), idx)</code>', 'i ∉ D<sub>b</sub>'], ['oob_sum, oob_cnt', 'sum of OOB votes for class 1, and number of OOB trees, per row', 'added tree by tree', '≈ 0.368 B = 18.4 trees'], ['oob_pred', 'OOB majority for each row', '<code>oob_sum / oob_cnt &gt; 0.5</code>', 'H<sub>oob</sub>(x<sub>i</sub>)']],
    vars_tg: [['300 training points, labels', '<code>train_test_split(..., test_size=0.5)</code>'], ['bag b row indices (replacement-oda)', '<code>rng.choice(n, size=n, replace=True)</code>'], ['fit aana 50 deep trees', '<code>fit(X_tr[idx], y_tr[idx])</code>'], ['test set-la 0/1 predictions-oda 50 × 300 matrix', 'tree-ku oru row'], ['ovvoru test point-kkum majority vote', '<code>votes.mean(axis=0) &gt; 0.5</code>'], ['tree b edukkaadha rows-ku True', '<code>~np.isin(np.arange(n), idx)</code>'], ['row-ku class 1 OOB votes sum, OOB trees ennikkai', 'tree tree-aa add'], ['ovvoru row-kkum OOB majority', '<code>oob_sum / oob_cnt &gt; 0.5</code>']],
    help: { problem: 'Bag 50 deep trees on make_moons by hand, compare with one deep tree, and compute the OOB accuracy.',
      formulas: [[R`E[\#\text{OOB trees per row}] = B\left(1-\tfrac1n\right)^n`, L2s('trees voting on each row', 'ovvoru row-kkum vote podura trees')]],
      steps: [['Unique rows in bag 1 vs expected.', R`189 \text{ vs } 300 \times 0.632 = 189.7`], ['Expected OOB trees per row.', R`50 \times 0.9967^{300} \approx 50 \times 0.367 = 18.4\ (\text{measured } 18.3)`], ['Test accuracy, one tree vs bag.', R`0.840 \rightarrow 0.863`], ['OOB accuracy (no test set used).', R`0.833`]],
      answer: 'One tree 0.840, 50 bagged trees 0.863; every row got OOB votes (18.3 trees on average); OOB accuracy 0.833.',
      tg: { problem: 'make_moons-la 50 deep trees-a kaila bag panni, oru deep tree-oda compare panni, OOB accuracy kandupidinga.',
        steps: ['Bag 1 unique rows vs expected.', 'Row-ku expected OOB trees.', 'Test accuracy, oru tree vs bag.', 'OOB accuracy (test set use pannala).'],
        answer: 'Oru tree 0.840, 50 bagged trees 0.863; ella rows-kkum OOB votes (average 18.3 trees); OOB accuracy 0.833.' } } },

  { t: 'BaggingClassifier(oob_score=True) vs one deep tree, and accuracy vs B', kind: 'Library: scikit-learn, matplotlib',
    say: 'The same data with scikit-learn\'s <code>BaggingClassifier</code>: 100 deep trees and <code>oob_score=True</code>. Then the number of bags B goes 1, 2, 5, 10, 20, 50, 100 and a <b>graph</b> shows the test accuracy against B (log scale) with one deep tree as a red line. Press <b>Run</b> (about 10 seconds).',
    say_tg: 'Adhe data scikit-learn <code>BaggingClassifier</code>-oda: 100 deep trees, <code>oob_score=True</code>. Appuram bags ennikkai B 1, 2, 5, 10, 20, 50, 100 nu pogum; oru <b>graph</b> B-ku (log scale) edhira test accuracy-a kaattum, oru deep tree red line. <b>Run</b> press pannunga (kittatthatta 10 seconds).',
    code: `import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import BaggingClassifier

${PY_MOONS}

tree = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)
print("single tree: train", round(tree.score(X_tr, y_tr), 3), "test", round(tree.score(X_te, y_te), 3), "leaves", tree.get_n_leaves())

bag = BaggingClassifier(estimator=DecisionTreeClassifier(), n_estimators=100,
                        oob_score=True, random_state=0).fit(X_tr, y_tr)
print("bagging    : train", round(bag.score(X_tr, y_tr), 3), "test", round(bag.score(X_te, y_te), 3), "OOB", round(bag.oob_score_, 3))

Bs = [1, 2, 5, 10, 20, 50, 100]
accs = []
for B in Bs:
    m = BaggingClassifier(estimator=DecisionTreeClassifier(), n_estimators=B, random_state=0).fit(X_tr, y_tr)
    accs.append(m.score(X_te, y_te))
    print(f"B = {B:3d}: test accuracy {accs[-1]:.3f}")

plt.plot(Bs, accs, "o-", label="bagged trees")
plt.axhline(tree.score(X_te, y_te), color="red", linestyle="--", label="single deep tree")
plt.xscale("log")
plt.xlabel("number of bags B (log scale)")
plt.ylabel("test accuracy")
plt.title("Bagging on make_moons (noise 0.35)")
plt.legend()
plt.show()`,
    vars: [['tree', 'one fully grown decision tree', '<code>DecisionTreeClassifier().fit</code>', 'h (high variance)'], ['bag', 'the bagging ensemble of 100 trees', '<code>BaggingClassifier(estimator=..., n_estimators=100, oob_score=True)</code>', 'H'], ['bag.oob_score_', 'OOB accuracy', 'computed during fit from out-of-bag rows', '1 − err<sub>oob</sub>'], ['Bs', 'the numbers of bags to try', 'written in the code', 'B'], ['accs', 'test accuracy for each B', '<code>m.score(X_te, y_te)</code>', 'acc(B)']],
    vars_tg: [['muzhusaa valarndha oru decision tree', '<code>DecisionTreeClassifier().fit</code>'], ['100 trees bagging ensemble', '<code>BaggingClassifier(estimator=..., n_estimators=100, oob_score=True)</code>'], ['OOB accuracy', 'fit-la out-of-bag rows-la irundhu kandupidikkum'], ['try panna vendiya bags ennikkai', 'code-la ezhudhirukku'], ['ovvoru B-kkum test accuracy', '<code>m.score(X_te, y_te)</code>']],
    help: { problem: 'Compare one deep tree with BaggingClassifier (100 trees, OOB) on make_moons and plot the test accuracy against B.',
      formulas: [[R`\text{OOB accuracy} = 1 - \text{err}_{oob}`, L2s('what oob_score_ holds', 'oob_score_-la irukuradhu')]],
      steps: [['One tree.', R`\text{train } 1.000,\ \text{test } 0.840,\ 54 \text{ leaves}`], ['Bagging (100).', R`\text{train } 0.997,\ \text{test } 0.867,\ \text{OOB } 0.833`], ['Accuracy vs B.', R`0.783,\ 0.807,\ 0.843,\ 0.847,\ 0.860,\ 0.867,\ 0.867`], ['Gain at B = 100.', R`0.867 - 0.840 = 0.027`]],
      answer: 'Test 0.840 → 0.867 with OOB 0.833; the curve climbs from B = 1 (0.783) and flattens from about B = 50.',
      tg: { problem: 'make_moons-la oru deep tree-a BaggingClassifier (100 trees, OOB)-oda compare panni, B-ku edhira test accuracy plot pannunga.',
        steps: ['Oru tree.', 'Bagging (100).', 'B-ku edhira accuracy.', 'B = 100-la labam.'],
        answer: 'Test 0.840 → 0.867, OOB 0.833; curve B = 1 (0.783)-la irundhu yeri B ≈ 50-la irundhu flat.' } } },

  { t: 'Chennai flat rents: bagging for regression', kind: 'Data typed by the user',
    say: 'A real-world use of <b>averaging</b>. The program reads the number of flats, each flat\'s area (sq ft) and rent (₹ thousand), and the area of a new flat, all with <code>input()</code>. It bags 25 regression trees (each on a bootstrap sample) and prints the first 5 tree answers, the single-tree answer, the bagged average and the spread of the trees. Change the input (add flats, try another area) and run again.',
    say_tg: '<b>Average</b>-oda real-world use. Program flats ennikkai, ovvoru flat-oda area (sq ft), rent (₹ thousand), pudhu flat-oda area ellathaiyum <code>input()</code>-la padikkum. 25 regression trees-a bag pannum (ovvonnum oru bootstrap sample-la), modhal 5 trees answers, single-tree answer, bagged average, trees spread print pannum. Input-a maathi (flats add pannunga, vera area try pannunga) thirumba run pannunga.',
    input: `8
600 9
750 11
800 12
900 15
1000 14
1100 18
1200 17
1500 24
920`,
    code: `import numpy as np
from sklearn.tree import DecisionTreeRegressor

n = int(input("Number of flats: "))
X, y = [], []
for _ in range(n):
    sqft, rent = input().split()
    X.append([float(sqft)])
    y.append(float(rent))
X, y = np.array(X), np.array(y)
x_new = float(input("Area of the new flat (sq ft): "))
print()

B = 25
rng = np.random.default_rng(0)
preds = []
for b in range(B):
    idx = rng.choice(n, size=n, replace=True)
    tree = DecisionTreeRegressor(random_state=0).fit(X[idx], y[idx])
    preds.append(tree.predict([[x_new]])[0])
preds = np.array(preds)

single = DecisionTreeRegressor(random_state=0).fit(X, y).predict([[x_new]])[0]
print("first 5 trees say:", preds[:5].tolist())
print(f"single deep tree : Rs {single:.1f} thousand")
print(f"bagged average   : Rs {preds.mean():.2f} thousand (B = {B})")
print(f"spread of trees  : {preds.min():.1f} to {preds.max():.1f}, std {preds.std():.2f}")`,
    vars: [['n', 'number of flats', 'first input line', 'n'], ['X, y', 'areas (as a column) and rents', 'n lines, each split into two numbers', 'D'], ['x_new', 'area of the flat to price', '<code>float(input())</code>', 'x'], ['idx', 'one bootstrap sample of flat indices', '<code>rng.choice(n, size=n, replace=True)</code>', 'D<sub>b</sub>'], ['preds', 'the 25 tree predictions for x_new', 'one regression tree per bag', 'h<sub>b</sub>(x)'], ['preds.mean()', 'the bagged prediction', 'average of the 25 numbers', 'f̂(x) = (1/B) Σ h<sub>b</sub>(x)'], ['preds.std()', 'how much the trees disagree', 'standard deviation of the 25 numbers', 'spread']],
    vars_tg: [['flats ennikkai', 'first input line'], ['areas (column-aa), rents', 'n lines, ovvonnum rendu numbers-aa split'], ['vilai sollanum-na flat area', '<code>float(input())</code>'], ['flat indices-oda oru bootstrap sample', '<code>rng.choice(n, size=n, replace=True)</code>'], ['x_new-ku 25 tree predictions', 'bag-ku oru regression tree'], ['bagged prediction', '25 numbers-oda average'], ['trees evlo disagree pannudhu', '25 numbers-oda standard deviation']],
    help: { problem: '8 flats with area and rent; price a 920 sq ft flat with one deep regression tree and with 25 bagged trees.',
      formulas: [[R`\hat f(x) = \frac{1}{B}\sum_{b=1}^{B} h_b(x)`, L2s('bagged regression = average', 'bagged regression = average')]],
      steps: [['One deep tree: 920 is nearest to 900 on its side of the 950 split.', R`h(920) = 15.0`], ['A tree whose bag has no 900-sq-ft flat answers with another flat.', R`14.0,\ 14.0,\ 14.0,\ 15.0,\ 15.0,\ \ldots`], ['Average of the 25 trees.', R`\hat f(920) = 14.56`], ['Spread of the trees.', R`11.0 \text{ to } 17.0,\ \text{std } 1.10`]],
      answer: 'One tree ₹15.0k; bagged ₹14.56k; the trees range 11–17 (std 1.10).',
      tg: { problem: '8 flats area, rent-oda; 920 sq ft flat-ku oru deep regression tree-um 25 bagged trees-um vechu vilai sollunga.',
        steps: ['Oru deep tree: 950 split-oda andha pakkam 920-ku pakkathula 900.', '900 sq ft flat illaadha bag-oda tree vera flat-oda answer sollum.', '25 trees-oda average.', 'Trees spread.'],
        answer: 'Oru tree ₹15.0k; bagged ₹14.56k; trees 11–17 (std 1.10).' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `print(round((1 - 1/10) ** 10, 3))`, opts: ['0.349', '0.368', '0.9'], ans: '0.349',
    why: '(1 − 1/10)¹⁰ = 0.9¹⁰ = 0.3487, rounded to 0.349: the chance that a given row is out of a bag when n = 10. 0.368 is the limit 1/e for very large n.',
    why_tg: '(1 − 1/10)¹⁰ = 0.9¹⁰ = 0.3487, round panna 0.349: n = 10-la oru row bag-ku veliya irukura chance. 0.368 romba periya n-ku limit 1/e.' },
  { lv: 'b', code: `bag = [3, 5, 5, 6, 8, 2, 6, 1, 1, 9]
print(len(set(bag)), sorted(set(range(10)) - set(bag)))`, opts: ['7 [0, 4, 7]', '10 []', '7 [1, 5, 8]'], ans: '7 [0, 4, 7]',
    why: 'The distinct indices are 1, 2, 3, 5, 6, 8, 9: seven. The missing indices of 0 … 9 are 0, 4, 7 (rows R1, R5, R8 in 1-based numbering: the OOB rows of bag 1).',
    why_tg: 'Distinct indices 1, 2, 3, 5, 6, 8, 9: ezhu. 0 … 9-la illaadhadhu 0, 4, 7 (1-based-la R1, R5, R8: bag 1-oda OOB rows).' },
  { lv: 'b', code: `votes = [1, 0, 1, 1, 0]
print(1 if sum(votes) > len(votes) / 2 else 0, sum(votes) / len(votes))`, opts: ['1 0.6', '0 0.4', '1 3'], ans: '1 0.6',
    why: 'Three of five votes are 1, and 3 > 2.5, so the majority is 1. The share of 1-votes is 3/5 = 0.6.',
    why_tg: 'Anju votes-la moonu 1, 3 > 2.5, so majority 1. 1-votes pangu 3/5 = 0.6.' },
  { lv: 'a', code: `bags = [[1, 1, 2], [0, 2, 2], [1, 2, 2]]
print([[b for b, idx in enumerate(bags) if r not in idx] for r in range(3)])`, opts: ['[[0, 2], [1], []]', '[[1], [0, 2], [0, 1, 2]]', '[[0], [1], [2]]'], ans: '[[0, 2], [1], []]',
    why: 'For each row r we list the bags that do NOT contain it (its OOB bags). Row 0 is missing from bags 0 and 2; row 1 only from bag 1; row 2 is in every bag, so it has no OOB bag.',
    why_tg: 'Ovvoru row r-kkum adha contain PANNAADHA bags-a (OOB bags) list pannrom. Row 0 bags 0, 2-la illa; row 1 bag 1-la mattum illa; row 2 ella bags-layum irukku, so OOB bag illa.' },
  { lv: 'a', code: `preds = [18.0, 22.0, 17.0]
print(sum(preds) / len(preds), max(preds) - min(preds))`, opts: ['19.0 5.0', '18.0 5.0', '19 4'], ans: '19.0 5.0',
    why: 'Bagging for regression averages: 57 / 3 = 19.0 (a float because of /). The range of the three trees is 22 − 17 = 5.0.',
    why_tg: 'Regression bagging average pannum: 57 / 3 = 19.0 (/ naala float). Moonu trees range 22 − 17 = 5.0.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A dataset has <b>n = 5</b> rows. Find the probability that a particular row is <b>never</b> chosen in one bootstrap sample.', ans: 0.32768, tol: 0.001, unit: '', hint: 'Each of the 5 draws misses it with chance 4/5.',
    trap: v => Math.abs(v - 0.368) < 0.002 ? 'That is the limit 1/e for large n. For n = 5 compute 0.8⁵.' : Math.abs(v - 0.2) < 0.002 ? '0.2 is the chance of picking it in ONE draw. You need missing it in all 5 draws.' : '',
    steps: [['Miss in one draw.', R`1 - \tfrac15 = 0.8`], ['Miss in all 5 draws.', R`0.8^5 = 0.32768`]], answer: '0.328',
    tg: { q: 'Dataset-la <b>n = 5</b> rows. Oru bootstrap sample-la oru kurippitta row <b>edukkave padaadha</b> probability kandupidinga.', hint: '5 draws ovvonnum 4/5 chance-la adha miss pannum.', steps: ['Oru draw-la miss.', '5 draws-layum miss.'], answer: '0.328', trap: 'Adhu periya n-ku limit 1/e. n = 5-ku 0.8⁵ kandupidinga.' } },
  { lv: 'b', q: 'For <b>n = 10</b> rows, what is the <b>expected number of unique rows</b> in a bootstrap sample?', ans: 6.513, tol: 0.01, unit: 'rows', hint: 'n × (1 − (1 − 1/n)ⁿ).',
    trap: v => Math.abs(v - 6.32) < 0.01 ? '6.32 uses the limit 0.632. For n = 10 use the exact 1 − 0.9¹⁰ = 0.6513.' : Math.abs(v - 3.487) < 0.01 ? 'That is the expected number of OOB rows. Unique = 10 − 3.487.' : '',
    steps: [['P(row out).', R`0.9^{10} = 0.3487`], ['P(row in).', R`1 - 0.3487 = 0.6513`], ['Expected unique rows.', R`10 \times 0.6513 = 6.513`]], answer: '6.513 rows',
    tg: { q: '<b>n = 10</b> rows-ku, oru bootstrap sample-la <b>expected unique rows ennikkai</b> enna?', hint: 'n × (1 − (1 − 1/n)ⁿ).', steps: ['P(row out).', 'P(row in).', 'Expected unique rows.'], answer: '6.513 rows', trap: '6.32 limit 0.632-a use pannudhu. n = 10-ku exact 1 − 0.9¹⁰ = 0.6513 use pannunga.' } },
  { lv: 'b', q: 'A training set has <b>1000</b> rows. About how many rows are <b>out-of-bag</b> for one bootstrap sample? (Use the exact formula.)', ans: 367.7, tol: 0.5, unit: 'rows', hint: '1000 × (1 − 1/1000)¹⁰⁰⁰.',
    trap: v => Math.abs(v - 632.3) < 1 ? 'That is the number of unique rows IN the bag. OOB = 1000 − 632.3.' : '',
    steps: [['P(out).', R`0.999^{1000} = 0.36770`], ['Expected OOB rows.', R`1000 \times 0.36770 = 367.7`]], answer: '≈ 367.7 rows (≈ 368)',
    tg: { q: 'Training set-la <b>1000</b> rows. Oru bootstrap sample-ku kittatthatta evlo rows <b>out-of-bag</b>? (Exact formula use pannunga.)', hint: '1000 × (1 − 1/1000)¹⁰⁰⁰.', steps: ['P(out).', 'Expected OOB rows.'], answer: '≈ 367.7 rows (≈ 368)', trap: 'Adhu bag-KULLA irukura unique rows. OOB = 1000 − 632.3.' } },
  { lv: 'a', q: 'Each bagged tree has prediction variance <b>σ² = 1</b>, any two trees have correlation <b>ρ = 0.3</b>, and there are <b>B = 50</b> trees. Find the variance of the bagged (averaged) prediction.', ans: 0.314, tol: 0.001, unit: '', hint: 'ρσ² + (1 − ρ)σ²/B.',
    trap: v => Math.abs(v - 0.02) < 0.001 ? '1/50 = 0.02 assumes independent trees (ρ = 0). Add the floor ρσ².' : Math.abs(v - 0.3) < 0.001 ? '0.3 is only the floor. Add (1 − ρ)σ²/B = 0.014.' : '',
    steps: [['Floor.', R`\rho\sigma^2 = 0.3`], ['Shrinking part.', R`\tfrac{(1 - 0.3)(1)}{50} = 0.014`], ['Total.', R`0.3 + 0.014 = 0.314`]], answer: '0.314',
    tg: { q: 'Ovvoru bagged tree-kkum prediction variance <b>σ² = 1</b>, endha rendu trees-kkum correlation <b>ρ = 0.3</b>, <b>B = 50</b> trees. Bagged (average) prediction-oda variance kandupidinga.', hint: 'ρσ² + (1 − ρ)σ²/B.', steps: ['Floor.', 'Korayura part.', 'Mottham.'], answer: '0.314', trap: '1/50 = 0.02 trees independent (ρ = 0) nu assume pannudhu. Floor ρσ²-a add pannunga.' } },
  { lv: 'a', q: 'In the worked example, 8 rows had an OOB vote and 3 of them were predicted wrongly. What is the <b>OOB accuracy</b>?', ans: 0.625, tol: 0.001, unit: '', hint: 'OOB error = wrong ÷ rows used; accuracy = 1 − error.',
    trap: v => Math.abs(v - 0.375) < 0.001 ? '0.375 is the OOB error. Accuracy = 1 − 0.375.' : Math.abs(v - 0.7) < 0.001 ? 'Do not divide by 10: R6 and R9 have no OOB vote. Use 8.' : '',
    steps: [['OOB error.', R`\tfrac38 = 0.375`], ['OOB accuracy.', R`1 - 0.375 = 0.625`]], answer: '0.625',
    tg: { q: 'Worked example-la 8 rows-ku OOB vote irundhudhu, adhula 3 thappaa predict aachu. <b>OOB accuracy</b> enna?', hint: 'OOB error = thappu ÷ use aana rows; accuracy = 1 − error.', steps: ['OOB error.', 'OOB accuracy.'], answer: '0.625', trap: '0.375 OOB error. Accuracy = 1 − 0.375.' } },
  { lv: 'a', q: 'For <b>n = 10</b>, find the probability that a particular row appears <b>two or more times</b> in one bootstrap sample.', ans: 0.2639, tol: 0.002, unit: '', hint: '1 − P(0 times) − P(1 time), with P(k) = C(10, k)(0.1)ᵏ(0.9)¹⁰⁻ᵏ.',
    trap: v => Math.abs(v - 0.1937) < 0.002 ? '0.1937 is exactly twice. "Two or more" also includes 3, 4, … times: use 1 − P(0) − P(1).' : Math.abs(v - 0.6513) < 0.002 ? 'That is "at least once". Also subtract P(exactly once) = 0.3874.' : '',
    steps: [['P(0 times).', R`0.9^{10} = 0.3487`], ['P(1 time).', R`10 \times 0.1 \times 0.9^9 = 0.3874`], ['P(2 or more).', R`1 - 0.3487 - 0.3874 = 0.2639`]], answer: '0.264',
    tg: { q: '<b>n = 10</b>-ku, oru bootstrap sample-la oru kurippitta row <b>rendu illa adhukku mela</b> thadava vara probability kandupidinga.', hint: '1 − P(0 thadava) − P(1 thadava), P(k) = C(10, k)(0.1)ᵏ(0.9)¹⁰⁻ᵏ.', steps: ['P(0 thadava).', 'P(1 thadava).', 'P(2 illa mela).'], answer: '0.264', trap: '0.1937 sariyaa rendu thadava. "Rendu illa mela"-la 3, 4, … thadava-um irukku: 1 − P(0) − P(1) use pannunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'The 63.2% rule for n = 10', q: 'A bootstrap sample of size 10 is drawn from 10 rows. Fill in the boxes.',
    steps: [{ l: 'Probability one draw misses a given row:', pre: R`1 - \tfrac{1}{10} =`, ans: 0.9, tol: 0.001, hint: '1 − 1/n.' },
      { l: 'Probability all 10 draws miss it:', pre: R`0.9^{10} =`, ans: 0.3487, tol: 0.001, hint: 'Multiply 0.9 by itself 10 times.' },
      { l: 'Expected unique share:', pre: R`1 - 0.3487 =`, ans: 0.6513, tol: 0.001, hint: 'The complement.' },
      { l: 'Expected number of OOB rows:', pre: R`10 \times 0.3487 =`, ans: 3.487, tol: 0.01, hint: 'n × P(out).' }],
    answer: '0.9, 0.3487, 0.6513, 3.487 OOB rows (6.513 unique).',
    tg: { t: 'n = 10-ku 63.2% rule', q: '10 rows-la irundhu size 10 bootstrap sample edukkapadudhu. Boxes-a fill pannunga.',
      steps: ['Oru draw oru row-a miss panra probability:', '10 draws-um miss panra probability:', 'Expected unique pangu:', 'Expected OOB rows ennikkai:'],
      hints: ['1 − 1/n.', '0.9-a 10 thadava multiply pannunga.', 'Complement.', 'n × P(out).'], answer: '0.9, 0.3487, 0.6513, 3.487 OOB rows (6.513 unique).' } },
  { lv: 'a', t: 'OOB error of the three stumps', q: 'Stumps: Pass if x > 3.5 (bag 1), > 4.5 (bag 2), > 5.5 (bag 3). OOB sets: bag 1 {R1, R5, R8}, bag 2 {R4, R5, R7, R10}, bag 3 {R2, R3, R8}. True classes: R4 Pass, R5 Fail, R8 Fail (Ri has x = i).',
    steps: [{ l: 'Number of Pass votes for R5 (from stumps 1 and 2):', pre: R`\#\text{Pass} =`, ans: 2, tol: 0, hint: '5 > 3.5 and 5 > 4.5.' },
      { l: 'Number of Pass votes for R8 (from stumps 1 and 3):', pre: R`\#\text{Pass} =`, ans: 2, tol: 0, hint: '8 > 3.5 and 8 > 5.5.' },
      { l: 'Rows with at least one OOB vote:', pre: R`|S| =`, ans: 8, tol: 0, hint: 'All rows except R6 and R9.' },
      { l: 'Wrong OOB predictions (R4, R5, R8):', pre: R`\#\text{wrong} =`, ans: 3, tol: 0, hint: 'R4 gets Fail (4 ≤ 4.5); R5 and R8 get Pass.' },
      { l: 'OOB error:', pre: R`\tfrac{3}{8} =`, ans: 0.375, tol: 0.001, hint: 'wrong ÷ rows used.' }],
    answer: 'R5: 2 Pass votes (wrong), R8: 2 (wrong), R4: Fail (wrong); 8 rows used; OOB error 0.375.',
    tg: { t: 'Moonu stumps-oda OOB error', q: 'Stumps: x > 3.5-na Pass (bag 1), > 4.5 (bag 2), > 5.5 (bag 3). OOB sets: bag 1 {R1, R5, R8}, bag 2 {R4, R5, R7, R10}, bag 3 {R2, R3, R8}. Unmaiyaana classes: R4 Pass, R5 Fail, R8 Fail (Ri-ku x = i).',
      steps: ['R5-ku Pass votes (stumps 1, 2-la irundhu):', 'R8-ku Pass votes (stumps 1, 3-la irundhu):', 'Kammiyaa oru OOB vote irukura rows:', 'Thappaana OOB predictions (R4, R5, R8):', 'OOB error:'],
      hints: ['5 > 3.5, 5 > 4.5.', '8 > 3.5, 8 > 5.5.', 'R6, R9 thavira ella rows.', 'R4-ku Fail (4 ≤ 4.5); R5, R8-ku Pass.', 'thappu ÷ use aana rows.'], answer: 'R5: 2 Pass votes (thappu), R8: 2 (thappu), R4: Fail (thappu); 8 rows use; OOB error 0.375.' } },
  { lv: 'a', t: 'Averaging three regression trees', q: 'Three bagged regression trees predict a flat\'s rent as 18, 22 and 17 (₹ thousand). Each tree\'s error variance is σ² = 9.',
    steps: [{ l: 'Bagged prediction:', pre: R`\tfrac{18 + 22 + 17}{3} =`, ans: 19, tol: 0.001, hint: 'Average.' },
      { l: 'Variance of the average if the trees are independent (ρ = 0):', pre: R`\tfrac{9}{3} =`, ans: 3, tol: 0.001, hint: 'σ² / B.' },
      { l: 'Variance of the average if ρ = 0.5:', pre: R`0.5(9) + \tfrac{0.5(9)}{3} =`, ans: 6, tol: 0.001, hint: 'ρσ² + (1 − ρ)σ²/B.' },
      { l: 'Variance with ρ = 0.5 and B → ∞ (the floor):', pre: R`\rho\sigma^2 =`, ans: 4.5, tol: 0.001, hint: 'The second term vanishes.' }],
    answer: '19; variance 3 (independent), 6 (ρ = 0.5, B = 3), floor 4.5 (ρ = 0.5, B → ∞).',
    tg: { t: 'Moonu regression trees average', q: 'Moonu bagged regression trees oru flat rent 18, 22, 17 (₹ thousand) nu predict pannudhu. Ovvoru tree error variance σ² = 9.',
      steps: ['Bagged prediction:', 'Trees independent-na (ρ = 0) average-oda variance:', 'ρ = 0.5-na average-oda variance:', 'ρ = 0.5, B → ∞-la variance (floor):'],
      hints: ['Average.', 'σ² / B.', 'ρσ² + (1 − ρ)σ²/B.', 'Rendaavadhu term poidum.'], answer: '19; variance 3 (independent), 6 (ρ = 0.5, B = 3), floor 4.5 (ρ = 0.5, B → ∞).' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_HEAD = `import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import BaggingClassifier

${PY_MOONS}`;
const PROJ_TAIL = `
trees, bags = bagging_fit(X_tr, y_tr, 51, 0)
test_acc = float(np.mean(bagging_predict(trees, X_te) == y_te))
oob_acc = oob_accuracy(trees, bags, X_tr, y_tr)
single_acc = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr).score(X_te, y_te)
sk = BaggingClassifier(estimator=DecisionTreeClassifier(), n_estimators=51,
                       oob_score=True, random_state=0).fit(X_tr, y_tr)
sk_oob = sk.oob_score_
print("trees:", len(trees))
print(f"single deep tree test accuracy: {single_acc:.3f}")
print(f"bagged test accuracy: {test_acc:.3f}")
print(f"our OOB accuracy: {oob_acc:.3f}   sklearn OOB: {sk_oob:.3f}")`;
const RENT_TAIL = `
mean, spread = bagged_predict(X, y, 920, 25, 0)
print(f"920 sq ft: bagged rent Rs {mean:.2f} thousand, trees spread (std) {spread:.2f}")`;
const B1 = "[X[r - 1] for r in bags[0]], [y[r - 1] for r in bags[0]]", B2 = "[X[r - 1] for r in bags[1]], [y[r - 1] for r in bags[1]]", B3 = "[X[r - 1] for r in bags[2]], [y[r - 1] for r in bags[2]]";

const TRYIT = [
  { label: 'Basic', title: 'One bootstrap sample', task: 'Complete <code>bootstrap_sample(n, seed)</code>: make a generator with <code>np.random.default_rng(seed)</code> and return <b>n row indices</b> drawn from 0 … n−1 <b>with replacement</b>. The program prints the bag as row numbers and its number of unique rows. The checks also call it with other n and seeds.',
    starter: `import numpy as np

def bootstrap_sample(n, seed):
    rng = np.random.default_rng(seed)
    # draw n row indices from 0 .. n-1 WITH replacement
    return np.arange(n)

bag = bootstrap_sample(10, 154)
print("bag:", (bag + 1).tolist())
print("unique =", len(set(bag.tolist())))`, input: '',
    tests: [['seed 154 gives bag 1 of the slides: R4, R6, R6, R7, R9, R3, R7, R2, R2, R10', "list(bootstrap_sample(10, 154) + 1) == [4, 6, 6, 7, 9, 3, 7, 2, 2, 10]"], ['repeats happen: fewer than 700 unique rows out of 1000', "len(set(bootstrap_sample(1000, 0).tolist())) < 700"], ['n = 1000, seed 1: unique share between 0.60 and 0.66', "0.60 < len(set(bootstrap_sample(1000, 1).tolist())) / 1000 < 0.66"], ['all indices are between 0 and n − 1', "min(bootstrap_sample(50, 3).tolist()) >= 0 and max(bootstrap_sample(50, 3).tolist()) <= 49 and len(bootstrap_sample(50, 3)) == 50 and len(set(bootstrap_sample(50, 3).tolist())) < 50"], ['prints unique = 7', /unique = 7\b/]],
    hint: 'return rng.choice(n, size=n, replace=True)',
    sol: `import numpy as np

def bootstrap_sample(n, seed):
    rng = np.random.default_rng(seed)
    return rng.choice(n, size=n, replace=True)

bag = bootstrap_sample(10, 154)
print("bag:", (bag + 1).tolist())
print("unique =", len(set(bag.tolist())))`,
    tg: { task: '<code>bootstrap_sample(n, seed)</code>-a complete pannunga: <code>np.random.default_rng(seed)</code>-oda generator panni, 0 … n−1-la irundhu <b>replacement-oda</b> edutha <b>n row indices</b>-a return pannunga. Program bag-a row numbers-aa, adhoda unique rows ennikkai-oda print pannum. Checks vera n, seeds-oda-um call pannum.', plan: 'rng ready-aa irukku → rng.choice(n, size=n, replace=True) → return.', hint: 'return rng.choice(n, size=n, replace=True)' } },

  { label: 'Basic', title: 'The (1 − 1/n)ⁿ formulas', task: 'Write <code>p_out(n)</code> = probability that a given row is <b>never</b> drawn in a bootstrap sample of size n, and <code>expected_unique(n)</code> = expected number of <b>unique</b> rows in the sample. The program prints both for n = 5, 10, 100.',
    starter: `def p_out(n):
    # chance that all n draws miss one particular row
    return 0

def expected_unique(n):
    # n times the chance that a row is drawn at least once
    return 0

for n in [5, 10, 100]:
    print(f"n = {n}: P(out) = {p_out(n):.4f}, unique = {expected_unique(n):.3f}")`, input: '',
    tests: [['p_out(5) = 0.8⁵ = 0.32768', "isinstance(p_out(5), (int, float)) and abs(p_out(5) - 0.32768) < 1e-6"], ['p_out(100) = 0.36603', "isinstance(p_out(100), (int, float)) and abs(p_out(100) - 0.366032) < 1e-5"], ['expected_unique(10) = 6.513', "isinstance(expected_unique(10), (int, float)) and abs(expected_unique(10) - 6.5132) < 0.001"], ['expected_unique(1000) = 632.305', "isinstance(expected_unique(1000), (int, float)) and abs(expected_unique(1000) - 632.305) < 0.01"], ['prints n = 10: P(out) = 0.3487', /n = 10: P\(out\) = 0\.3487/]],
    hint: 'p_out: return (1 - 1 / n) ** n · expected_unique: return n * (1 - p_out(n))',
    sol: `def p_out(n):
    return (1 - 1 / n) ** n

def expected_unique(n):
    return n * (1 - p_out(n))

for n in [5, 10, 100]:
    print(f"n = {n}: P(out) = {p_out(n):.4f}, unique = {expected_unique(n):.3f}")`,
    tg: { task: '<code>p_out(n)</code> = size n bootstrap sample-la oru row <b>edukkave padaadha</b> probability, <code>expected_unique(n)</code> = sample-la expected <b>unique</b> rows ennikkai ezhudhunga. Program n = 5, 10, 100-ku rendaiyum print pannum.', plan: 'Oru draw miss = 1 − 1/n → n draws = adhoda power n → unique = n × (1 − p_out).', hint: 'p_out: return (1 - 1 / n) ** n · expected_unique: return n * (1 - p_out(n))' } },

  { label: 'Basic', title: 'Majority vote', task: 'Write <code>majority_vote(labels)</code>: return the label that appears <b>most often</b> in the list. If two or more labels tie, return the <b>smallest</b> of them (in sorted order). It must work for strings and numbers.',
    starter: `def majority_vote(labels):
    # count each label, find the largest count, break ties by the smallest label
    return labels[0]

print(majority_vote(["Fail", "Pass", "Pass"]))`, input: '',
    tests: [["['Fail', 'Pass', 'Pass'] → 'Pass'", "majority_vote(['Fail', 'Pass', 'Pass']) == 'Pass'"], ['a tie [1, 0] → 0 (the smaller)', "majority_vote([1, 0]) == 0"], ['[2, 2, 1, 1, 3] → 1 (tie between 1 and 2)', "majority_vote([2, 2, 1, 1, 3]) == 1"], ["['b', 'a', 'c', 'a', 'b', 'a'] → 'a'", "majority_vote(['b', 'a', 'c', 'a', 'b', 'a']) == 'a'"], ['prints Pass', /^Pass\s*$/]],
    hint: 'counts = {} → counts[lab] = counts.get(lab, 0) + 1 → best = max(counts.values()) → return sorted(l for l in counts if counts[l] == best)[0]',
    sol: `def majority_vote(labels):
    counts = {}
    for lab in labels:
        counts[lab] = counts.get(lab, 0) + 1
    best = max(counts.values())
    return sorted(lab for lab in counts if counts[lab] == best)[0]

print(majority_vote(["Fail", "Pass", "Pass"]))`,
    tg: { task: '<code>majority_vote(labels)</code> ezhudhunga: list-la <b>adhigamaa</b> vara label-a return pannunga. Rendu illa mela labels tie aanaa, avangala-la <b>chinnadha</b> (sorted order-la) return pannunga. Strings, numbers rendukkum work aaganum.', plan: 'Dictionary-la count → periya count → adha vechirukura labels-a sort panni first-a return.', hint: 'counts = {} → counts[lab] = counts.get(lab, 0) + 1 → best = max(counts.values()) → return sorted(l for l in counts if counts[l] == best)[0]' } },

  { label: 'Challenge', title: 'The best decision stump of a bag', task: 'Write <code>best_stump(xs, ys)</code> for the rule "Pass (1) if x &gt; t". Try every threshold halfway between two neighbouring <b>distinct</b> values of xs (in increasing order), count the mistakes over <b>all</b> items of the bag (repeats count), and return <code>(t, mistakes)</code> for the fewest mistakes (the first one on a tie). The program prints the three stumps of our bags.',
    starter: `${PY_DATA}

def best_stump(xs, ys):
    # vals = sorted distinct xs; for each neighbour pair a, b: t = (a + b) / 2
    # count mistakes of "1 if x > t else 0" against ys; keep the smallest
    return None, 0

for k in range(3):
    xs = [X[r - 1] for r in bags[k]]
    ys = [y[r - 1] for r in bags[k]]
    print("stump", k + 1, best_stump(xs, ys))`, input: '',
    tests: [['bag 1 → (3.5, 0)', `best_stump(${B1}) == (3.5, 0)`], ['bag 2 → (4.5, 1)', `best_stump(${B2}) == (4.5, 1)`], ['bag 3 → (5.5, 1) (repeated rows count)', `best_stump(${B3}) == (5.5, 1)`], ['other data: [1, 2, 3, 4], [0, 0, 1, 1] → (2.5, 0); [1, 2, 3, 4], [1, 0, 1, 0] → (2.5, 2)', "best_stump([1, 2, 3, 4], [0, 0, 1, 1]) == (2.5, 0) and best_stump([1, 2, 3, 4], [1, 0, 1, 0]) == (2.5, 2)"], ['prints stump 3 (5.5, 1)', /stump 3 \(5\.5, 1\)/]],
    hint: 'vals = sorted(set(xs)) · for a, b in zip(vals, vals[1:]): t = (a + b) / 2; err = sum(1 for x, c in zip(xs, ys) if (1 if x > t else 0) != c) · keep t when err < best_err',
    sol: `${PY_DATA}

${PY_STUMP}

for k in range(3):
    xs = [X[r - 1] for r in bags[k]]
    ys = [y[r - 1] for r in bags[k]]
    print("stump", k + 1, best_stump(xs, ys))`,
    tg: { task: '"x &gt; t-na Pass (1)" rule-ku <code>best_stump(xs, ys)</code> ezhudhunga. xs-oda pakkathu pakkathu <b>distinct</b> values naduvula irukura ovvoru threshold-ayum (yerum order-la) try panni, bag-oda <b>ella</b> items-layum (repeats count aagum) thappugala ennunga, kammi thappu-ku <code>(t, mistakes)</code> return pannunga (tie-na first). Program namma bags-oda moonu stumps print pannum.', plan: 'sorted(set(xs)) → pakkathu jodigal → t = (a + b)/2 → thappu count → best_err-a vida kammi-na update → return.', hint: 'vals = sorted(set(xs)) · for a, b in zip(vals, vals[1:]): t = (a + b) / 2; err = sum(1 for x, c in zip(xs, ys) if (1 if x > t else 0) != c) · err < best_err-na t vechukko' } },

  { label: 'Challenge', title: 'OOB error of bagged stumps', task: 'Write <code>oob_error(bags, X, y, thresholds)</code>. <code>bags</code> holds row numbers (1-based), <code>thresholds[k]</code> is the stump of bag k ("1 if x &gt; t"). For every row r, only the stumps whose bag does <b>not</b> contain r vote; skip r if there is no such stump; take the majority (a tie counts as 0). Return <code>(wrong, used)</code>.',
    starter: `${PY_DATA}

def oob_error(bags, X, y, thresholds):
    wrong = used = 0
    # for r in 1 .. len(X): votes from stumps k with r not in bags[k]
    return wrong, used

w, u = oob_error(bags, X, y, [3.5, 4.5, 5.5])
print("OOB error =", w, "/", u, "=", round(w / u, 3) if u else "no OOB rows")`, input: '',
    tests: [['our example → (3, 8)', "oob_error(bags, X, y, [3.5, 4.5, 5.5]) == (3, 8)"], ['other data → (1, 2)', "oob_error([[1, 1, 2, 3], [2, 3, 4, 4]], [1, 2, 3, 4], [0, 0, 1, 1], [3.5, 0.5]) == (1, 2)"], ['other thresholds → (0, 2)', "oob_error([[1, 1, 2, 3], [2, 3, 4, 4]], [1, 2, 3, 4], [0, 0, 1, 1], [2.5, 2.5]) == (0, 2)"], ['all stumps "always Pass" (t = 0) on our bags → 5 wrong of 8', "oob_error(bags, X, y, [0, 0, 0]) == (5, 8)"], ['prints 3 / 8 = 0.375', /3 \/ 8 = 0\.375/]],
    hint: 'for r in range(1, len(X) + 1): votes = [1 if X[r - 1] > thresholds[k] else 0 for k in range(len(bags)) if r not in bags[k]] · if votes: pred = 1 if sum(votes) > len(votes) / 2 else 0; used += 1; wrong += pred != y[r - 1]',
    sol: `${PY_DATA}

def oob_error(bags, X, y, thresholds):
    wrong = used = 0
    for r in range(1, len(X) + 1):
        votes = [1 if X[r - 1] > thresholds[k] else 0 for k in range(len(bags)) if r not in bags[k]]
        if votes:
            pred = 1 if sum(votes) > len(votes) / 2 else 0
            used += 1
            wrong += int(pred != y[r - 1])
    return wrong, used

w, u = oob_error(bags, X, y, [3.5, 4.5, 5.5])
print("OOB error =", w, "/", u, "=", round(w / u, 3) if u else "no OOB rows")`,
    tg: { task: '<code>oob_error(bags, X, y, thresholds)</code> ezhudhunga. <code>bags</code>-la row numbers (1-based), <code>thresholds[k]</code> bag k-oda stump ("x &gt; t-na 1"). Ovvoru row r-kkum, r-a contain <b>pannaadha</b> bags-oda stumps mattum vote podum; appadi stump illa-na r-a skip pannunga; majority edunga (tie = 0). <code>(wrong, used)</code> return pannunga.', plan: 'Ovvoru row-kkum OOB stumps votes list → empty-na skip → majority → used + 1, thappu-na wrong + 1 → return.', hint: 'for r in range(1, len(X) + 1): votes = [... for k in range(len(bags)) if r not in bags[k]] · if votes: pred = 1 if sum(votes) > len(votes) / 2 else 0; used += 1; wrong += pred != y[r - 1]' } },

  { label: 'Real-world', title: 'Chennai flat rents: bag 25 regression trees', story: 'A rental website in Chennai prices flats from their area. One deep regression tree simply copies the rent of the nearest flat it saw, so its answer jumps when the data changes. Bagging averages many trees for a steadier price, and the spread of the trees tells how sure the price is.',
    task: 'Write <code>bagged_predict(X, y, x_new, B, seed)</code>: with <code>rng = np.random.default_rng(seed)</code>, repeat B times: <code>idx = rng.choice(n, size=n, replace=True)</code>, fit <code>DecisionTreeRegressor(random_state=0)</code> on <code>X[idx], y[idx]</code>, predict <code>[[x_new]]</code>. Return <code>(mean, std)</code> of the B predictions as floats.',
    starter: `import numpy as np
from sklearn.tree import DecisionTreeRegressor

${PY_RENT}

def bagged_predict(X, y, x_new, B, seed):
    # now: one tree on all the data (no bagging) - replace this
    p = DecisionTreeRegressor(random_state=0).fit(X, y).predict([[x_new]])[0]
    return float(p), 0.0
${RENT_TAIL}`, input: '',
    tests: [['920 sq ft, B = 25, seed 0 → mean 14.56', "isinstance(bagged_predict(X, y, 920, 25, 0), tuple) and abs(bagged_predict(X, y, 920, 25, 0)[0] - 14.56) < 0.01"], ['… and the trees spread (std) 1.10', "isinstance(bagged_predict(X, y, 920, 25, 0), tuple) and abs(bagged_predict(X, y, 920, 25, 0)[1] - 1.0984) < 0.01"], ['1300 sq ft, B = 50, seed 1 → mean 17.18', "isinstance(bagged_predict(X, y, 1300, 50, 1), tuple) and abs(bagged_predict(X, y, 1300, 50, 1)[0] - 17.18) < 0.01"], ['700 sq ft, B = 10, seed 5 → mean 10.4', "isinstance(bagged_predict(X, y, 700, 10, 5), tuple) and abs(bagged_predict(X, y, 700, 10, 5)[0] - 10.4) < 0.01"], ['prints Rs 14.56', /Rs 14\.56 thousand/]],
    hint: 'rng = np.random.default_rng(seed); n = len(X); preds = [] · for b in range(B): idx = rng.choice(n, size=n, replace=True); preds.append(DecisionTreeRegressor(random_state=0).fit(X[idx], y[idx]).predict([[x_new]])[0]) · return float(np.mean(preds)), float(np.std(preds))',
    sol: `import numpy as np
from sklearn.tree import DecisionTreeRegressor

${PY_RENT}

def bagged_predict(X, y, x_new, B, seed):
    rng = np.random.default_rng(seed)
    n = len(X)
    preds = []
    for b in range(B):
        idx = rng.choice(n, size=n, replace=True)
        tree = DecisionTreeRegressor(random_state=0).fit(X[idx], y[idx])
        preds.append(tree.predict([[x_new]])[0])
    return float(np.mean(preds)), float(np.std(preds))
${RENT_TAIL}`,
    tg: { story: 'Chennai-la oru rental website flats-a area vechu vilai podudhu. Oru deep regression tree adhu paatha pakkathu flat-oda rent-a appadiye copy pannum, so data maarinaa answer thaavum. Bagging niraiya trees-a average panni steady vilai kudukkum; trees spread vilai evlo sure nu sollum.',
      task: '<code>bagged_predict(X, y, x_new, B, seed)</code> ezhudhunga: <code>rng = np.random.default_rng(seed)</code>-oda, B thadava: <code>idx = rng.choice(n, size=n, replace=True)</code>, <code>X[idx], y[idx]</code>-la <code>DecisionTreeRegressor(random_state=0)</code> fit, <code>[[x_new]]</code> predict. B predictions-oda <code>(mean, std)</code>-a floats-aa return pannunga.',
      plan: 'rng, n, preds = [] → B thadava bootstrap + fit + predict → np.mean, np.std → float-aa return.', hint: 'for b in range(B): idx = rng.choice(n, size=n, replace=True); preds.append(...predict([[x_new]])[0]) · return float(np.mean(preds)), float(np.std(preds))' } },

  { label: 'Project', title: 'A bagging classifier from scratch, with OOB', story: 'Put the whole topic together into one working program, like a tiny version of scikit-learn\'s BaggingClassifier: bootstrap the data, grow one deep tree per bag, vote, and estimate the accuracy for free with the out-of-bag rows. Then check your OOB number against scikit-learn\'s.',
    task: 'Complete three functions. <code>bagging_fit(X, y, B, seed)</code>: with <code>np.random.default_rng(seed)</code>, draw B bootstrap index arrays and fit a <code>DecisionTreeClassifier(random_state=0)</code> on each; return <code>(trees, bags)</code> (two lists). <code>bagging_predict(trees, X)</code>: majority vote (share of 1-votes &gt; 0.5) as a 0/1 numpy array. <code>oob_accuracy(trees, bags, X, y)</code>: for every training row use only the trees whose bag does not contain it, take their majority, and return the accuracy over rows that got at least one OOB vote (a float).',
    starter: `${PROJ_HEAD}

def bagging_fit(X, y, B, seed):
    trees, bags = [], []
    # rng = np.random.default_rng(seed); B times: idx = rng.choice(...); fit a tree on X[idx], y[idx]
    return trees, bags

def bagging_predict(trees, X):
    # stack the predictions of all trees, majority vote
    return np.zeros(len(X), dtype=int)

def oob_accuracy(trees, bags, X, y):
    # for each tree: rows not in its bag get its vote
    return 0.0
${PROJ_TAIL}`,
    sol: `${PROJ_HEAD}

def bagging_fit(X, y, B, seed):
    rng = np.random.default_rng(seed)
    n = len(X)
    trees, bags = [], []
    for b in range(B):
        idx = rng.choice(n, size=n, replace=True)
        trees.append(DecisionTreeClassifier(random_state=0).fit(X[idx], y[idx]))
        bags.append(idx)
    return trees, bags

def bagging_predict(trees, X):
    votes = np.array([t.predict(X) for t in trees])
    return (votes.mean(axis=0) > 0.5).astype(int)

def oob_accuracy(trees, bags, X, y):
    n = len(X)
    s = np.zeros(n)
    c = np.zeros(n)
    for t, idx in zip(trees, bags):
        out = ~np.isin(np.arange(n), idx)
        if out.any():
            s[out] += t.predict(X[out])
            c[out] += 1
    has = c > 0
    return float(np.mean((s[has] / c[has] > 0.5).astype(int) == y[has]))
${PROJ_TAIL}`,
    input: '',
    tests: [['bagging_fit returns B trees and B bags', "isinstance(bagging_fit(X_tr, y_tr, 5, 0), tuple) and len(bagging_fit(X_tr, y_tr, 5, 0)[0]) == 5 and len(bagging_fit(X_tr, y_tr, 5, 0)[1]) == 5"], ['every bag has n indices with repeats', "isinstance(bagging_fit(X_tr, y_tr, 3, 0), tuple) and len(bagging_fit(X_tr, y_tr, 3, 0)[1]) == 3 and all(len(b) == len(X_tr) and len(set(np.asarray(b).tolist())) < len(X_tr) for b in bagging_fit(X_tr, y_tr, 3, 0)[1])"], ['bagged test accuracy ≥ 0.85 and better than one deep tree', "isinstance(test_acc, float) and test_acc >= 0.85 and test_acc > single_acc"], ['OOB accuracy between 0.80 and 0.88, within 0.05 of scikit-learn\'s', "isinstance(oob_acc, float) and 0.80 <= oob_acc <= 0.88 and abs(oob_acc - sk_oob) < 0.05"], ['a tiny dataset: 5 bags split 0.5 → class 0 and 4.5 → class 1', "list(bagging_predict(bagging_fit(np.array([[0.0], [1], [2], [3], [4], [5]]), np.array([0, 0, 0, 1, 1, 1]), 5, 3)[0], np.array([[0.5], [4.5]]))) == [0, 1]"], ['prints the bagged test accuracy (0.85 or more)', /bagged test accuracy: 0\.(8[5-9]|9)/]],
    hint: 'bagging_fit: the loop of example 3. bagging_predict: np.array([t.predict(X) for t in trees]).mean(axis=0) > 0.5. oob_accuracy: out = ~np.isin(np.arange(n), idx), add votes and counts, then accuracy on rows with count > 0.',
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, scikit-learn BaggingClassifier-oda chinna version maadhiri: data-va bootstrap pannunga, bag-ku oru deep tree valarunga, vote pannunga, out-of-bag rows vechu accuracy-a free-aa estimate pannunga. Appuram unga OOB number-a scikit-learn-oda compare pannunga.',
      task: 'Moonu functions complete pannunga. <code>bagging_fit(X, y, B, seed)</code>: <code>np.random.default_rng(seed)</code>-oda B bootstrap index arrays eduthu ovvonnulayum <code>DecisionTreeClassifier(random_state=0)</code> fit; <code>(trees, bags)</code> (rendu lists) return. <code>bagging_predict(trees, X)</code>: majority vote (1-votes pangu &gt; 0.5) 0/1 numpy array-aa. <code>oob_accuracy(trees, bags, X, y)</code>: ovvoru training row-kkum adhu illaadha bag-oda trees mattum use panni majority eduthu, kammiyaa oru OOB vote kidaicha rows mela accuracy (float) return.',
      plan: '(1) bagging_fit: example 3-oda loop, trees, bags lists-la append. (2) bagging_predict: predictions adukki mean(axis=0) > 0.5. (3) oob_accuracy: ovvoru tree-kkum out mask → votes, counts add → count > 0 rows-la accuracy.', hint: 'bagging_fit: example 3 loop. bagging_predict: np.array([t.predict(X) for t in trees]).mean(axis=0) > 0.5. oob_accuracy: out = ~np.isin(np.arange(n), idx), votes, counts add, count > 0 rows-la accuracy.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Three bags, but each one is the same 10 students',
    story: 'Priya grows 3 stumps on 3 bootstrap bags of the 10 students (R1 … R10). A bootstrap bag of 10 rows repeats some students and leaves others out: on average only about 6.5 different students are in a bag, and the rest are out-of-bag. Run the code: every bag (printed sorted) holds all 10 students exactly once. The 3 stumps would learn the same data, and no student would be left for the OOB check.',
    task: 'Make <code>make_bags(rows, B, seed)</code> correct: it returns B bootstrap bags, each with <code>len(rows)</code> rows drawn from <code>rows</code>. Change only the line that is wrong.',
    starter: `import random

def make_bags(rows, B, seed):
    rng = random.Random(seed)
    bags = []
    for _ in range(B):
        bags.append(rng.sample(rows, len(rows)))
    return bags

students = list(range(1, 11))          # rows R1 .. R10
for bag in make_bags(students, 3, 0):
    print(sorted(bag), "unique:", len(set(bag)))`, input: '',
    tests: [['a bag of 1000 rows holds 55 % … 70 % different rows (about 63 %)', '(lambda b: isinstance(b, list) and len(b) == 1 and len(b[0]) == 1000 and 0.55 < len(set(b[0])) / 1000 < 0.70)(make_bags(list(range(1000)), 1, 0))'],
      ['5 bags of 100 rows: every bag has repeats and uses only the given rows', '(lambda bs: isinstance(bs, list) and len(bs) == 5 and all(len(b) == 100 and len(set(b)) < 100 and set(b) <= set(range(100)) for b in bs))(make_bags(list(range(100)), 5, 1))'],
      ['the 10 students: each of the 3 bags leaves someone out, and no two bags are the same', '(lambda bs: isinstance(bs, list) and len(bs) == 3 and all(len(b) == 10 and len(set(b)) < 10 for b in bs) and len({tuple(sorted(b)) for b in bs}) == 3)(make_bags(list(range(1, 11)), 3, 0))']],
    hint: 'rng.sample draws without replacement, so a bag of n from n rows is only a new order. A bootstrap sample draws with replacement: rng.choices(rows, k=len(rows)).',
    sol: `import random

def make_bags(rows, B, seed):
    rng = random.Random(seed)
    bags = []
    for _ in range(B):
        bags.append(rng.choices(rows, k=len(rows)))  # bootstrap
    return bags

students = list(range(1, 11))          # rows R1 .. R10
for bag in make_bags(students, 3, 0):
    print(sorted(bag), "unique:", len(set(bag)))`,
    why: '<code>rng.sample(rows, k)</code> draws <b>without</b> replacement, so a bag of 10 from 10 rows is the same 10 students in a new order. A stump or a tree does not care about the order of the rows, so the 3 stumps learnt the same data, made the same mistakes, and their vote could cancel nothing; with no out-of-bag rows there was no OOB error either. A bootstrap sample is drawn <b>with</b> replacement: <code>rng.choices(rows, k=len(rows))</code> (in numpy <code>rng.choice(n, size=n, replace=True)</code>), so each bag repeats some rows and leaves out about a third of them (1/e ≈ 36.8 % for large n). <b>Rule:</b> bagging helps only when the models see different data, and that variety comes from sampling with replacement.',
    tg: { story: 'Priya 10 students-la (R1 … R10) irundhu 3 bootstrap bags eduthu 3 stumps valarkkuraanga. 10 rows bootstrap bag-la sila students repeat aavaanga, sila per varave maattaanga: sarasari oru bag-la sumaar 6.5 vera vera students dhaan, meedhi out-of-bag. Code-a run pannunga: ovvoru bag-um (sorted-aa print aagudhu) 10 students-ayum sariyaa oru thadava vechirukku. 3 stumps-um ore data-va kathukkum, OOB check-ku oru student-um meedhi irukka maattaanga.',
      task: '<code>make_bags(rows, B, seed)</code>-a sariyaakkunga: B bootstrap bags return pannanum, ovvonnulayum <code>rows</code>-la irundhu edutha <code>len(rows)</code> rows. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → ovvoru bag-um 1 … 10 ellaam, unique: 10 nu paarunga → rows endha function-aal edukkapadudhu nu paarunga → replacement-oda edukkura function-a use pannunga.',
      hint: 'rng.sample replacement illaama edukkum, so n rows-la irundhu n edutha order mattum maarum. Bootstrap replacement-oda edukkum: rng.choices(rows, k=len(rows)).',
      why: '<code>rng.sample(rows, k)</code> replacement <b>illaama</b> edukkum, so 10 rows-la irundhu 10 edutha bag adhe 10 students pudhu order-la. Stump-o tree-o rows order-a kandukaadhu, so 3 stumps-um ore data kathukittu, ore thappugal panni, avanga vote edhaiyum cancel panna mudiyala; out-of-bag rows illaadhadhaala OOB error-um illa. Bootstrap sample replacement-<b>oda</b> edukkanum: <code>rng.choices(rows, k=len(rows))</code> (numpy-la <code>rng.choice(n, size=n, replace=True)</code>), appo ovvoru bag-um sila rows-a repeat panni, sumaar moonu-la onnu rows-a vittudum (periya n-ku 1/e ≈ 36.8 %). <b>Rule:</b> models vera vera data paatha dhaan bagging help pannum, andha variety replacement-oda sampling-la irundhu varudhu.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /replace\s*=\s*False/, en: 'A bootstrap sample is drawn <b>with</b> replacement: <code>rng.choice(n, size=n, replace=True)</code>. With <code>replace=False</code> and size n every row appears exactly once, so all bags are the same data and there are no out-of-bag rows.', tg: 'Bootstrap sample replacement-<b>oda</b> edukkanum: <code>rng.choice(n, size=n, replace=True)</code>. <code>replace=False</code>, size n-na ovvoru row-um sariyaa oru thadava, so ella bags-um ore data, out-of-bag rows illa.' },
  { code: /1\s*-\s*1\s*\/\s*n\s*\*\*\s*n/, en: 'Operator precedence: <code>1 - 1/n**n</code> means 1 − 1/(nⁿ) ≈ 1. Write <code>(1 - 1 / n) ** n</code> with brackets.', tg: 'Operator precedence: <code>1 - 1/n**n</code> na 1 − 1/(nⁿ) ≈ 1. Brackets-oda <code>(1 - 1 / n) ** n</code> ezhudhunga.' },
  { err: /unexpected keyword argument 'base_estimator'/, en: '<b>base_estimator</b> was renamed. In scikit-learn 1.2 and later write <code>BaggingClassifier(estimator=DecisionTreeClassifier(), ...)</code>.', tg: '<b>base_estimator</b> peru maaritchu. scikit-learn 1.2-ku appuram <code>BaggingClassifier(estimator=DecisionTreeClassifier(), ...)</code> ezhudhunga.' },
  { err: /has no attribute 'oob_score_'/, en: '<code>oob_score_</code> exists only if you pass <code>oob_score=True</code> (and <code>bootstrap=True</code>) when you create the BaggingClassifier, and only after <code>fit</code>.', tg: 'BaggingClassifier create pannumbodhu <code>oob_score=True</code> (<code>bootstrap=True</code>-um) kuduthaa mattum, <code>fit</code>-ku appuram dhaan <code>oob_score_</code> irukkum.' },
  { err: /inconsistent numbers of samples/, en: 'X and y have different lengths. Index <b>both</b> with the same bootstrap indices: <code>fit(X[idx], y[idx])</code>, not <code>fit(X[idx], y)</code>.', tg: 'X, y length vera vera. <b>Rendaiyum</b> ore bootstrap indices-aal index pannunga: <code>fit(X[idx], y[idx])</code>, <code>fit(X[idx], y)</code> illa.' },
  { code: /if\s+\w+\s+in\s+(bags?\[\w+\]|idx|bag)\s*[\]:]/, no: /not\s+in/, en: 'For the OOB estimate a row may be judged only by trees that did <b>not</b> see it: use <code>r not in bags[k]</code> (or <code>~np.isin(...)</code>). Using the trees that trained on the row makes the OOB accuracy as optimistic as the training accuracy.', tg: 'OOB estimate-ku oru row-a adha <b>paakkaadha</b> trees mattum judge pannanum: <code>r not in bags[k]</code> (illa <code>~np.isin(...)</code>) use pannunga. Row-la train aana trees-a use panna OOB accuracy training accuracy maadhiri optimistic aagum.' },
  { code: /\.fit\(\s*X(_tr)?\s*,\s*y(_tr)?\s*\)\s*\n\s*(trees|models)\.append/, en: 'Each tree must be trained on its <b>own bag</b>: <code>fit(X[idx], y[idx])</code>. Fitting on the full <code>X, y</code> inside the loop gives B identical trees, and bagging does nothing.', tg: 'Ovvoru tree-um adhoda <b>sondha bag</b>-la train aaganum: <code>fit(X[idx], y[idx])</code>. Loop-kulla full <code>X, y</code>-la fit panna B ore maadhiri trees varum, bagging edhuvum pannaadhu.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a bootstrap sample.', co: 'CO3', k: 'K1',
      a: 'A <b>bootstrap sample</b> of a dataset D with n examples is a set of n examples drawn from D <b>uniformly at random with replacement</b>. Some examples appear more than once and some do not appear at all (on average 63.2% distinct examples). Example: from rows R1 … R10 the draws R4, R6, R6, R7, R9, R3, R7, R2, R2, R10 form one bootstrap sample.',
      tg: { q: 'Bootstrap sample define pannunga.', a: 'D-la n examples-la irundhu replacement-oda random-aa n examples edukkuradhu; sila repeat, sila varave varaadhu (average 63.2% distinct). Oru draws example kudunga.' } },
    { q: 'What is bagging? Expand the term.', co: 'CO3', k: 'K1',
      a: '<b>Bagging = Bootstrap AGGregatING</b> (Breiman, 1996). Draw B bootstrap samples of the training data, train one base model on each, and combine their predictions by <b>majority vote</b> (classification) or <b>averaging</b> (regression). It mainly reduces the variance of unstable models such as deep decision trees.',
      tg: { q: 'Bagging na enna? Expand pannunga.', a: 'Bootstrap + aggregating; B bootstrap samples → ovvonnulayum oru model → vote / average. Variance korakkum nu sollunga.' } },
    { q: 'Show that the probability that a given example is not chosen in a bootstrap sample of size n is (1 − 1/n)ⁿ. Evaluate it for n = 10.', co: 'CO3', k: 'K2',
      a: `One draw picks the example with probability 1/n, so misses it with probability 1 − 1/n. The n draws are independent (with replacement), so P(never chosen) = (1 − 1/n)ⁿ. For n = 10: ${tex(R`0.9^{10} = 0.3487`)}.`,
      tg: { q: 'Oru example size n bootstrap sample-la edukkapadaadha probability (1 − 1/n)ⁿ nu kaattunga; n = 10-ku kandupidinga.', a: 'Oru draw miss = 1 − 1/n; n independent draws → power n; 0.9¹⁰ = 0.3487.' } },
    { q: 'Why does a bootstrap sample contain about 63.2% of the distinct training examples?', co: 'CO3', k: 'K2',
      a: `P(example left out) = (1 − 1/n)ⁿ → e⁻¹ = 0.368 as n → ∞. So P(example included) → 1 − 0.368 = 0.632, and the expected number of distinct examples is ${tex(R`n(1 - (1 - \tfrac1n)^n) \approx 0.632\,n`)}.`,
      tg: { q: 'Bootstrap sample-la yen kittatthatta 63.2% distinct examples irukku?', a: '(1 − 1/n)ⁿ → 1/e = 0.368 veliya; 1 − 0.368 = 0.632 ulla; expected distinct = 0.632 n.' } },
    { q: 'Define out-of-bag (OOB) examples.', co: 'CO3', k: 'K1',
      a: 'For a bootstrap sample D<sub>b</sub>, the <b>out-of-bag examples</b> are the training examples that were <b>not</b> drawn into D<sub>b</sub> (about 36.8% of them). The model h<sub>b</sub> never saw them, so they act as a test set for h<sub>b</sub>.',
      tg: { q: 'Out-of-bag examples define pannunga.', a: 'D_b-ku edukkapadaadha training examples (≈ 36.8%); h_b avangala paakkala, so test set maadhiri.' } },
    { q: 'What is the OOB error estimate? Why is it useful?', co: 'CO3', k: 'K2',
      a: 'For every training example, combine (vote) only the models whose bootstrap sample did not contain it; compare with the true label. OOB error = fraction of such examples misclassified. It is useful because it estimates the test error <b>without a separate validation set and without extra training</b> (close to cross-validation).',
      tg: { q: 'OOB error estimate enna? Yen useful?', a: 'Ovvoru example-kkum adha paakkaadha models vote → thappu pangu = OOB error. Validation set, extra training illaama test error estimate.' } },
    { q: 'How are the predictions combined in bagging for classification and for regression?', co: 'CO3', k: 'K2',
      a: `Classification: majority (plurality) vote ${tex(R`H(x) = \arg\max_c \sum_b [h_b(x) = c]`)} (or the average of class probabilities: soft vote). Regression: average ${tex(R`\hat f(x) = \frac1B\sum_b h_b(x)`)}. E.g. votes Pass, Fail, Pass → Pass; predictions 12, 15, 9 → 12.`,
      tg: { q: 'Bagging-la classification, regression-ku predictions epdi serkkapadum?', a: 'Classification: majority vote (illa soft vote); regression: average. Example: P, F, P → Pass; 12, 15, 9 → 12.' } },
    { q: 'What is an unstable learner? Give two examples.', co: 'CO3', k: 'K2',
      a: 'A learner is <b>unstable</b> if a small change in the training data causes a large change in the learnt model and its predictions (high variance). Examples: fully grown decision trees, neural networks (also rule learners). Bagging helps unstable learners the most.',
      tg: { q: 'Unstable learner na enna? Rendu examples.', a: 'Data konjam maarinaa model romba maarum (high variance). Deep decision trees, neural networks.' } },
    { q: 'Why does bagging give little or no improvement for k-NN or Naive Bayes?', co: 'CO3', k: 'K2',
      a: 'They are <b>stable</b> learners: their predictions change little from one bootstrap sample to another, so their variance is already small and averaging has little to remove. Bagging does not reduce bias. On our moons data: kNN 0.880 → 0.877, Naive Bayes 0.843 → 0.840.',
      tg: { q: 'k-NN, Naive Bayes-ku bagging yen periya labam kudukkaadhu?', a: 'Stable learners; variance already kammi, average panna remove panna onnum illa; bagging bias-a korakkaadhu. Numbers kudunga.' } },
    { q: 'Write the variance of the average of B identically distributed predictors with variance σ² and pairwise correlation ρ. Interpret it.', co: 'CO3', k: 'K2',
      a: `${tex(R`\operatorname{Var}(\bar h) = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`)} The second term shrinks as B grows; the first term ρσ² is a floor that bagging cannot remove. Lower correlation between models (as in Random Forest) lowers the floor.`,
      tg: { q: 'B correlated predictors average-oda variance formula ezhudhi artham sollunga.', a: 'ρσ² + (1 − ρ)σ²/B; rendaavadhu term B-oda korayum; ρσ² floor; ρ kammi panna floor korayum (RF).' } },
    { q: 'Does increasing the number of bags B cause overfitting? Explain.', co: 'CO3', k: 'K2',
      a: 'No. As B grows the bagged prediction converges to its expected value; the variance term (1 − ρ)σ²/B only shrinks. The test error decreases and then <b>plateaus</b> (e.g. 0.783 at B = 1 to 0.867 at B = 50 and 100). Larger B only costs more computation.',
      tg: { q: 'B-a adhigam panna overfit aagumaa?', a: 'Illa; converge aagum, error plateau; cost mattum yerum. 0.783 → 0.867 example.' } },
    { q: 'Distinguish hard voting and soft voting with an example.', co: 'CO3', k: 'K2',
      a: `Hard voting counts predicted labels; soft voting averages predicted probabilities. With P(Pass) = 0.9, 0.45, 0.45: hard vote = Pass, Fail, Fail → Fail; soft vote = ${tex(R`(0.9 + 0.45 + 0.45)/3 = 0.6 > 0.5`)} → Pass.`,
      tg: { q: 'Hard voting, soft voting vithyaasam example-oda.', a: 'Hard = labels count; soft = probabilities average. 0.9, 0.45, 0.45 → hard Fail, soft 0.6 Pass.' } },
    { q: 'Distinguish bagging and pasting.', co: 'CO3', k: 'K2',
      a: '<b>Bagging</b> draws each training subset <b>with replacement</b> (usually n rows, duplicates possible). <b>Pasting</b> draws random subsets <b>without replacement</b> (smaller than n, no duplicates). In scikit-learn: bagging <code>bootstrap=True</code>; pasting <code>bootstrap=False, max_samples &lt; 1.0</code>.',
      tg: { q: 'Bagging, pasting vithyaasam.', a: 'Bagging replacement-oda (duplicates), pasting replacement illaama (chinna subsets). bootstrap=True / False.' } },
    { q: 'What are the random subspace and random patches methods?', co: 'CO3', k: 'K1',
      a: '<b>Random subspaces</b> (Ho, 1998): each model uses all training rows but a random subset of the <b>features</b>. <b>Random patches</b> (Louppe and Geurts, 2012): each model uses a random subset of rows <b>and</b> a random subset of features. Both make the models more diverse (lower ρ).',
      tg: { q: 'Random subspace, random patches methods enna?', a: 'Subspaces: ella rows, random features. Patches: random rows + random features. Diversity adhigam.' } },
    { q: 'State two advantages and two limitations of bagging.', co: 'CO3', k: 'K1',
      a: '<b>Advantages:</b> reduces variance / overfitting of unstable models; models are trained in parallel; gives a free OOB error estimate; works with any learner. <b>Limitations:</b> does not reduce bias (useless for stable or very simple models); B times the training and prediction cost and memory; the ensemble is harder to interpret than one tree.',
      tg: { q: 'Bagging-oda rendu advantages, rendu limitations.', a: 'Plus: variance kammi, parallel, free OOB, endha learner-kkum. Minus: bias kammi aagaadhu, B madangu cost, interpret kashtam.' } },
    { q: 'For n = 5, find the probability that a given row is never selected in a bootstrap sample, and the expected number of distinct rows.', co: 'CO3', k: 'K2',
      a: `${tex(R`(1 - \tfrac15)^5 = 0.8^5 = 0.32768`)} Expected distinct rows ${tex(R`= 5(1 - 0.32768) = 3.362`)}.`,
      tg: { q: 'n = 5-ku oru row edukkapadaadha probability, expected distinct rows.', a: '0.8⁵ = 0.328; 5 × 0.672 = 3.36.' } },
    { q: 'Three bagged classifiers predict Pass, Fail, Pass for a student, and three bagged regression trees predict 12, 15 and 9 marks. What are the bagged outputs?', co: 'CO3', k: 'K2',
      a: 'Classification: 2 Pass votes out of 3 → <b>Pass</b>. Regression: average (12 + 15 + 9) / 3 = 36 / 3 = <b>12 marks</b>.',
      tg: { q: 'Moonu classifiers P, F, P; moonu regression trees 12, 15, 9. Bagged outputs?', a: '2/3 Pass → Pass; (12 + 15 + 9)/3 = 12.' } },
    { q: 'How does a Random Forest differ from bagged decision trees?', co: 'CO3', k: 'K2',
      a: 'Both bootstrap the rows and vote. A Random Forest <b>also</b> chooses, at every split of every tree, the best split among a <b>random subset of m features</b> (m ≈ √p for classification). This decorrelates the trees (lower ρ), so the variance floor ρσ² is lower than for plain bagging.',
      tg: { q: 'Random Forest, bagged decision trees-la irundhu epdi vera?', a: 'RF ovvoru split-layum random m ≈ √p features-la best split; trees correlation kammi → floor ρσ² kammi.' } },
    { q: 'Which scikit-learn class implements bagging for classification? Name four of its parameters.', co: 'CO3', k: 'K1',
      a: '<code>sklearn.ensemble.BaggingClassifier</code> (and <code>BaggingRegressor</code>). Parameters: <code>estimator</code> (base model), <code>n_estimators</code> (B, default 10), <code>max_samples</code> (bag size), <code>bootstrap</code> (with replacement), <code>max_features</code>, <code>oob_score</code> (gives <code>oob_score_</code>), <code>n_jobs</code>, <code>random_state</code>.',
      tg: { q: 'Bagging classification-ku scikit-learn class edhu? Naalu parameters.', a: 'BaggingClassifier: estimator, n_estimators, max_samples, bootstrap, oob_score, n_jobs.' } },
    { q: 'In a bagged ensemble of 3 models, a training row was drawn into all 3 bootstrap samples. How is it treated in the OOB estimate?', co: 'CO3', k: 'K2',
      a: 'It has <b>no OOB model</b> (every model trained on it), so it is <b>left out</b> of the OOB error: it counts in neither the numerator nor the denominator. In our example R6 and R9 were in all three bags, so the OOB error was computed over 8 rows: 3/8 = 0.375.',
      tg: { q: '3 models ensemble-la oru training row moonu bootstrap samples-layum irukku. OOB estimate-la adha epdi treat pannuvom?', a: 'OOB model illa → OOB error-la irundhu vidupadum (numerator, denominator rendulayum illa). R6, R9 example, 3/8.' } },
  ],
  partB: [
    { q: 'Explain the bagging (bootstrap aggregating) algorithm with a neat block diagram. Discuss how bootstrap sampling creates diverse models, how they are aggregated for classification and regression, and why bagging improves accuracy in terms of the bias–variance decomposition.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Breiman (1996): one dataset → many bootstrap samples → one model per sample → aggregate. Aim: reduce variance of unstable learners.</li>
        <li><b>Block diagram</b> <span class="mk">3 marks</span> D (n rows) → B bootstrap samples D<sub>1</sub> … D<sub>B</sub> (n draws with replacement each) → learners h<sub>1</sub> … h<sub>B</sub> (trained in parallel) → combiner (vote / average) → H(x).</li>
        <li><b>Algorithm</b> <span class="mk">3 marks</span> for b = 1 … B: D<sub>b</sub> ← bootstrap(D); h<sub>b</sub> ← learn(D<sub>b</sub>). Predict: classification ${tex(R`H(x) = \arg\max_c \sum_b [h_b(x) = c]`)}; regression ${tex(R`\hat f(x) = \frac1B\sum_b h_b(x)`)}.</li>
        <li><b>Diversity</b> <span class="mk">2 marks</span> Each D<sub>b</sub> holds ≈ 63.2% distinct rows with different repeats, so unstable learners (deep trees) learn different models; their errors partly cancel.</li>
        <li><b>Bias–variance</b> <span class="mk">3 marks</span> ${tex(R`\operatorname{Var}(\bar h) = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`)}: variance falls with B, bias ≈ that of one model. Example: one deep tree test 0.840 (train 1.000) vs 100 bagged trees 0.867.</li></ol>`,
      tg: { q: 'Bagging algorithm-a block diagram-oda explain pannunga; bootstrap diversity, aggregation, bias–variance reason.', a: 'Plan: idea → diagram (D → D_b → h_b → vote) → pseudo-code + formulas → 63.2% diversity → variance formula + 0.840 → 0.867 example.' } },
    { q: 'Derive the probability that a training example does not appear in a bootstrap sample of size n, and show that it tends to 1/e. Compute it for n = 5, 10 and 100, and hence the expected fraction of distinct examples. Explain how this fact is used for out-of-bag error estimation.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>One draw</b> <span class="mk">2 marks</span> P(miss) = 1 − 1/n.</li>
        <li><b>n draws</b> <span class="mk">2 marks</span> Independent (with replacement): ${tex(R`P(\text{out}) = (1 - \tfrac1n)^n`)}.</li>
        <li><b>Limit</b> <span class="mk">3 marks</span> ${tex(R`\ln P = n\ln(1 - \tfrac1n) = n(-\tfrac1n - \tfrac1{2n^2} - \cdots) \to -1 \Rightarrow P \to e^{-1} = 0.368`)}</li>
        <li><b>Values</b> <span class="mk">3 marks</span> n = 5: 0.8⁵ = 0.3277 (distinct 67.2%); n = 10: 0.9¹⁰ = 0.3487 (65.1%); n = 100: 0.99¹⁰⁰ = 0.3660 (63.4%); limit 0.368 (63.2%). Expected distinct = n(1 − (1 − 1/n)ⁿ), e.g. 6.513 for n = 10.</li>
        <li><b>OOB use</b> <span class="mk">3 marks</span> ≈ 36.8% of rows are unseen by each model, so each row has ≈ 0.368 B models that never saw it; their vote gives an honest prediction; OOB error = misclassified ÷ rows with an OOB vote; no hold-out set or extra training needed.</li></ol>`,
      tg: { q: '(1 − 1/n)ⁿ derive panni 1/e-ku pogum nu kaattunga; n = 5, 10, 100 values; OOB-ku epdi use.', a: 'Plan: 1 − 1/n → power n → log limit −1 → table 0.328 / 0.349 / 0.366 → 63.2% → OOB rows ≈ 0.368 B models vote.' } },
    { q: 'The table gives hours studied (x) and result for 10 students: x = 1 … 10 with results F, F, F, P, F, P, P, F, P, P. Three bootstrap samples (row numbers) are: S1 = {4, 6, 6, 7, 9, 3, 7, 2, 2, 10}, S2 = {8, 1, 1, 6, 2, 9, 2, 9, 6, 3}, S3 = {4, 5, 1, 10, 6, 9, 1, 5, 7, 1}. (a) Fit a decision stump "Pass if x > t" to each sample. (b) Classify students with 3.8, 5.2 and 7.5 hours by bagging. (c) Compute the out-of-bag error.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Unique / OOB</b> <span class="mk">2 marks</span> S1: 7 unique, OOB {1, 5, 8}; S2: 6 unique, OOB {4, 5, 7, 10}; S3: 7 unique, OOB {2, 3, 8}.</li>
        <li><b>Stump 1</b> <span class="mk">2 marks</span> Sorted 2F 2F 3F 4P 6P 6P 7P 7P 9P 10P; thresholds 2.5:1, <b>3.5:0</b>, 5:1, 6.5:3, 8:5, 9.5:6 → t = 3.5.</li>
        <li><b>Stump 2</b> <span class="mk">2 marks</span> 1F 1F 2F 2F 3F 6P 6P 8F 9P 9P; 1.5:4, 2.5:2, <b>4.5:1</b>, 7:3, 8.5:2 → t = 4.5.</li>
        <li><b>Stump 3</b> <span class="mk">2 marks</span> 1F 1F 1F 4P 5F 5F 6P 7P 9P 10P; 2.5:2, 4.5:3, <b>5.5:1</b>, 6.5:2, 8:3, 9.5:4 → t = 5.5.</li>
        <li><b>Vote</b> <span class="mk">2 marks</span> 3.8: P, F, F → Fail; 5.2: P, P, F → Pass; 7.5: P, P, P → Pass.</li>
        <li><b>OOB</b> <span class="mk">3 marks</span> R1 (h1) F ✓; R2 (h3) F ✓; R3 (h3) F ✓; R4 (h2) F ✗; R5 (h1, h2) P ✗; R6, R9 none; R7 (h2) P ✓; R8 (h1, h3) P ✗; R10 (h2) P ✓. OOB error = 3/8 = 0.375.</li></ol>`,
      tg: { q: '10 students table, moonu bootstrap samples: stumps, 3.8 / 5.2 / 7.5 vote, OOB error.', a: 'Plan: unique + OOB sets → ovvoru sample-kkum threshold table → 3.5, 4.5, 5.5 → votes Fail, Pass, Pass → OOB table → 3/8 = 0.375.' } },
    { q: 'Derive the variance of the average of B identically distributed models with variance σ² and pairwise correlation ρ. Using the result, explain (i) the effect of increasing B, (ii) why unstable learners benefit from bagging, and (iii) why decorrelating the models helps. Illustrate with σ² = 1, ρ = 0.4 and B = 1, 10, 100.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> ${tex(R`\bar h = \tfrac1B\sum_b h_b,\ \operatorname{Var}(h_b) = \sigma^2,\ \operatorname{Cov}(h_b, h_c) = \rho\sigma^2`)}.</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> ${tex(R`\operatorname{Var}(\bar h) = \frac{1}{B^2}\left(B\sigma^2 + B(B-1)\rho\sigma^2\right) = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`)}</li>
        <li><b>Numbers</b> <span class="mk">2 marks</span> B = 1: 1; B = 10: 0.46; B = 100: 0.406; B → ∞: 0.4.</li>
        <li><b>(i) B</b> <span class="mk">2 marks</span> Only the second term shrinks; returns diminish; no overfitting as B grows.</li>
        <li><b>(ii) Unstable learners</b> <span class="mk">2 marks</span> Large σ² (deep trees) → large absolute reduction; stable learners (kNN, NB) have small σ², little gain; bias unchanged.</li>
        <li><b>(iii) Decorrelation</b> <span class="mk">1 mark</span> Lower ρ lowers the floor ρσ²: the motivation for random subspaces and Random Forest.</li></ol>`,
      tg: { q: 'B correlated models average variance derive panni, B, unstable learners, decorrelation pathi explain; σ² = 1, ρ = 0.4 numbers.', a: 'Plan: set-up → covariance sum → ρσ² + (1 − ρ)σ²/B → 1, 0.46, 0.406, 0.4 → B effect, σ² periya learners, ρ kammi = RF.' } },
    { q: 'Explain the out-of-bag (OOB) error estimate in bagging. Compare it with hold-out validation and k-fold cross-validation. For the data x = 1, 2, 3, 4, 5, 6 with classes 0, 0, 1, 0, 1, 1 and bootstrap samples (row numbers) S1 = {1, 2, 2, 4, 5, 6}, S2 = {1, 3, 3, 4, 6, 6}, S3 = {2, 3, 3, 5, 5, 6}, fit stumps "1 if x > t", and compute the OOB error.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>OOB idea</b> <span class="mk">3 marks</span> Each row is predicted by the vote of only the models whose sample did not contain it; OOB error = wrong ÷ rows with an OOB vote; ≈ 0.368 B voters per row.</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> Hold-out wastes data and is noisy; k-fold CV needs k extra trainings; OOB uses all data for training and needs no extra training; slightly pessimistic for small B (each OOB vote uses fewer models).</li>
        <li><b>Stumps</b> <span class="mk">3 marks</span> S1 (1:0, 2:0, 2:0, 4:0, 5:1, 6:1): 1.5:3, 3:1, <b>4.5:0</b>, 5.5:1 → t = 4.5. S2 (1:0, 3:1, 3:1, 4:0, 6:1, 6:1): <b>2:1</b>, 3.5:3, 5:2 → t = 2. S3 (2:0, 3:1, 3:1, 5:1, 5:1, 6:1): <b>2.5:0</b>, 4:2, 5.5:4 → t = 2.5.</li>
        <li><b>OOB sets</b> <span class="mk">1 mark</span> S1: {3}; S2: {2, 5}; S3: {1, 4}; row 6 is in all samples.</li>
        <li><b>OOB table</b> <span class="mk">3 marks</span> R1 (h3): 1 ≤ 2.5 → 0 ✓; R2 (h2): 2 ≤ 2 → 0 ✓; R3 (h1): 3 ≤ 4.5 → 0 ✗ (true 1); R4 (h3): 4 > 2.5 → 1 ✗ (true 0); R5 (h2): 5 > 2 → 1 ✓; R6 skipped. <b>OOB error = 2/5 = 0.4</b>.</li></ol>`,
      tg: { q: 'OOB error explain panni hold-out, k-fold CV-oda compare; 6-row data-la stumps, OOB error.', a: 'Plan: OOB idea → comparison table → stumps 4.5, 2, 2.5 → OOB sets {3}, {2, 5}, {1, 4} → table → 2/5 = 0.4.' } },
    { q: 'Compare bagging, pasting, random subspaces, random patches and Random Forest with respect to how rows and features are sampled, the diversity they create, their scikit-learn settings and typical use.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Bagging</b> <span class="mk">3 marks</span> Rows: n with replacement; all features; ≈ 63.2% distinct rows; OOB available; <code>BaggingClassifier(bootstrap=True)</code>; best with deep trees.</li>
        <li><b>Pasting</b> <span class="mk">2 marks</span> Rows without replacement (e.g. 50%); all features; good for very large data; <code>bootstrap=False, max_samples=0.5</code>.</li>
        <li><b>Random subspaces</b> <span class="mk">2 marks</span> All rows, random feature subset per model; good for many features; <code>max_features &lt; 1.0, bootstrap=False, max_samples=1.0</code>.</li>
        <li><b>Random patches</b> <span class="mk">2 marks</span> Random rows and random features; most diversity per model; <code>max_samples &lt; 1, max_features &lt; 1</code>.</li>
        <li><b>Random Forest</b> <span class="mk">3 marks</span> Bootstrap rows + random m ≈ √p features at <b>each split</b>; decorrelates trees (lower ρ); OOB error and feature importance; <code>RandomForestClassifier</code>.</li>
        <li><b>Common thread</b> <span class="mk">1 mark</span> All lower the correlation between models so that ${tex(R`\rho\sigma^2 + (1-\rho)\sigma^2/B`)} is smaller.</li></ol>`,
      tg: { q: 'Bagging, pasting, random subspaces, random patches, Random Forest compare pannunga.', a: 'Plan: table (rows, features, scikit-learn setting, use) → RF split-level randomness → ellam ρ-a korakkum.' } },
    { q: 'Explain bagging for regression with an example. Three regression trees trained on bootstrap samples predict rents of 18, 22 and 17 (₹ thousand) for a flat. Find the bagged prediction and the variance of the bagged predictor when each tree has error variance 9 and (a) ρ = 0, (b) ρ = 0.5, (c) ρ = 0.5 with B → ∞. Also explain hard and soft voting for classification.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Method</b> <span class="mk">3 marks</span> Bootstrap B samples, fit a regression tree (e.g. DecisionTreeRegressor) on each, predict by ${tex(R`\hat f(x) = \frac1B \sum_b h_b(x)`)}; spread of the h<sub>b</sub>(x) indicates uncertainty.</li>
        <li><b>Prediction</b> <span class="mk">2 marks</span> (18 + 22 + 17) / 3 = 19.</li>
        <li><b>Variances</b> <span class="mk">4 marks</span> (a) 9/3 = 3; (b) 0.5(9) + 0.5(9)/3 = 4.5 + 1.5 = 6; (c) floor ρσ² = 4.5.</li>
        <li><b>Hard vote</b> <span class="mk">2 marks</span> Count labels, choose the majority; use odd B for 2 classes.</li>
        <li><b>Soft vote</b> <span class="mk">2 marks</span> Average probabilities; e.g. 0.9, 0.45, 0.45 → hard Fail, soft 0.6 → Pass.</li></ol>`,
      tg: { q: 'Regression bagging example-oda; 18, 22, 17 rents average, ρ-padi variance; hard, soft voting.', a: 'Plan: method → 19 → 3, 6, 4.5 → hard vs soft example 0.9 / 0.45 / 0.45.' } },
    { q: 'A single fully grown decision tree and a BaggingClassifier of 100 trees are trained on make_moons data (600 points, noise 0.35, 300 for training). The tree scores train 1.000, test 0.840; bagging scores train 0.997, test 0.867, OOB 0.833. Test accuracy for B = 1, 2, 5, 10, 20, 50, 100 is 0.783, 0.807, 0.843, 0.847, 0.860, 0.867, 0.867. Interpret these results and explain how you would choose B.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Single tree</b> <span class="mk">2 marks</span> Train 1.000 vs test 0.840: overfitting, high variance (54 leaves fit the noise).</li>
        <li><b>Bagging</b> <span class="mk">3 marks</span> Test 0.867 (+0.027): averaging cancels part of the variance; train 0.997 is not 1 because of the vote; bias about the same.</li>
        <li><b>OOB</b> <span class="mk">2 marks</span> 0.833 ≈ test accuracy without using the test set; slightly pessimistic because each row is voted on by only ≈ 37 of the 100 trees.</li>
        <li><b>Curve</b> <span class="mk">3 marks</span> B = 1 (one tree on one bootstrap sample, 0.783) is worse than the full-data tree; B = 2 suffers ties; accuracy rises quickly and plateaus around B = 50 (0.867).</li>
        <li><b>Choosing B</b> <span class="mk">3 marks</span> Increase B and watch the OOB error (or validation error); stop when it flattens; more B never overfits but costs linear time; prefer odd B or soft voting.</li></ol>`,
      tg: { q: 'Single tree vs 100-tree bagging results, B curve interpret panni B choose panradha explain.', a: 'Plan: tree overfit → bagging +0.027 → OOB 0.833 pessimistic reason → curve, B = 2 ties, plateau → OOB flat aagum varaikkum B.' } },
    { q: 'Write a Python program (numpy and scikit-learn trees) that implements bagging from scratch with B bootstrap samples, majority voting and the out-of-bag accuracy. Explain each step, and state the time complexity and how the work can be parallelised.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Bootstrap + fit</b> <span class="mk">3 marks</span> <code>rng = np.random.default_rng(0)</code>; for b in range(B): <code>idx = rng.choice(n, size=n, replace=True)</code>; <code>trees.append(DecisionTreeClassifier().fit(X[idx], y[idx]))</code>; <code>bags.append(idx)</code>.</li>
        <li><b>Predict</b> <span class="mk">3 marks</span> <code>votes = np.array([t.predict(X_te) for t in trees])</code>; <code>pred = (votes.mean(axis=0) &gt; 0.5).astype(int)</code>.</li>
        <li><b>OOB</b> <span class="mk">4 marks</span> For each tree: <code>out = ~np.isin(np.arange(n), idx)</code>; <code>s[out] += t.predict(X[out])</code>; <code>c[out] += 1</code>. Then <code>has = c &gt; 0</code>, <code>oob_pred = (s[has] / c[has] &gt; 0.5)</code>, accuracy <code>np.mean(oob_pred == y[has])</code>.</li>
        <li><b>Complexity</b> <span class="mk">2 marks</span> B × (cost of one tree ≈ O(p n log n)) for training, B × depth per prediction.</li>
        <li><b>Parallel</b> <span class="mk">1 mark</span> The B fits are independent: run on separate cores (<code>n_jobs=-1</code>).</li></ol>`,
      tg: { q: 'numpy + scikit-learn trees-la bagging from scratch program, vote, OOB accuracy; complexity, parallel.', a: 'Plan: choice(replace=True) + fit(X[idx], y[idx]) loop → votes.mean > 0.5 → OOB masks, sums, counts → B × tree cost → n_jobs.' } },
    { q: '"Bagging reduces variance but not bias." Discuss this statement with suitable examples. When does bagging help, when does it not help, and how does Random Forest extend the idea?', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Decomposition</b> <span class="mk">2 marks</span> Expected error = bias² + variance + noise; averaging models with the same expected prediction keeps the bias.</li>
        <li><b>Variance</b> <span class="mk">3 marks</span> ${tex(R`\rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`)}: falls with B. Deep trees (high σ²): 0.840 → 0.867.</li>
        <li><b>Bias stays</b> <span class="mk">3 marks</span> Decision stumps (high bias): 0.747 → 0.770, still far below; bagging cannot make a too-simple model flexible (boosting, Topic 31, attacks bias).</li>
        <li><b>Stable learners</b> <span class="mk">2 marks</span> kNN (k = 15) 0.880 → 0.877, Naive Bayes 0.843 → 0.840: no gain, sometimes a tiny loss because each model sees only 63.2% distinct rows.</li>
        <li><b>Random Forest</b> <span class="mk">3 marks</span> Adds random feature subsets at each split → lower ρ → lower floor; usually better than bagged trees, with OOB error and feature importance.</li></ol>`,
      tg: { q: '"Bagging variance-a korakkum, bias-a illa" discuss pannunga; eppo help, eppo illa, RF epdi extend pannudhu.', a: 'Plan: bias² + variance → formula + deep tree gain → stumps (bias) → kNN, NB (stable) → RF ρ korakkum; boosting bias-ku (Topic 31).' } },
  ],
};

/* ---------- Animations ---------- */
const box = (txt, st, sub) => { const C = { in: ['var(--acc)', 'rgba(16,185,129,.12)'], now: ['var(--amber)', 'rgba(245,158,11,.18)'], out: ['var(--red)', 'rgba(239,68,68,.10)'], '': ['var(--line)', 'transparent'] }; const [b, bg] = C[st] || C['']; return `<span style="display:inline-block;min-width:34px;text-align:center;margin:2px;padding:3px 6px;border:2px solid ${b};background:${bg};border-radius:7px;font-family:var(--mono);font-size:.8em">${txt}${sub !== undefined ? `<br><b>${sub}</b>` : ''}</span>`; };

/* number line 0..11 with the 10 rows, stump thresholds and an optional new point */
const lineSvg = (ths, xNew, votes) => {
  const W = 440, H = 150, sx = x => 20 + x * 36;
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:460px"><line x1="${sx(0)}" y1="90" x2="${sx(11)}" y2="90" stroke="var(--muted)"/>`;
  for (let x = 1; x <= 10; x++) s += `<line x1="${sx(x)}" y1="86" x2="${sx(x)}" y2="94" stroke="var(--muted)"/><text x="${sx(x)}" y="110" font-size="10" text-anchor="middle" fill="var(--ink)">${x}</text><circle cx="${sx(x)}" cy="76" r="7" fill="${RES[x - 1] ? 'var(--acc)' : 'var(--red)'}"/><text x="${sx(x)}" y="80" font-size="8" text-anchor="middle" fill="#fff">${RES[x - 1] ? 'P' : 'F'}</text>`;
  ths.forEach((t, k) => { const yy = 20 + k * 14; s += `<line x1="${sx(t)}" y1="${yy}" x2="${sx(t)}" y2="98" stroke="var(--blue)" stroke-dasharray="4 3"/><text x="${sx(t) + 4}" y="${yy + 4}" font-size="10" fill="var(--blue)">h${TH.indexOf(t) + 1}: t = ${t}</text>`; });
  if (xNew !== undefined){
    s += `<polygon points="${sx(xNew)},96 ${sx(xNew) - 6},128 ${sx(xNew) + 6},128" fill="var(--amber)"/><text x="${sx(xNew)}" y="142" font-size="11" text-anchor="middle" fill="var(--ink)">x = ${xNew}${votes ? ' → ' + votes.map(v => v ? 'P' : 'F').join(' ') : ''}</text>`;
  }
  return s + `<text x="${sx(0)}" y="110" font-size="10" fill="var(--muted)">${L2s('hours', 'hours')}</text></svg>`;
};

const ANIMS = {
  /* NEW WORD: drawing bag 1 with replacement, one draw at a time */
  bootstrap(el){
    const bag = BAGS[0];
    const lines = [
      L2s('n = 10 rows; we will draw 10 times <b>with replacement</b>', 'n = 10 rows; 10 thadava <b>replacement-oda</b> edukkurom'),
      L2s('Each draw: every row has chance 1/10 (a row can come again)', 'Ovvoru draw: ovvoru row-kkum chance 1/10 (row thirumba varalaam)'),
      L2s('count[row] = count[row] + 1', 'count[row] = count[row] + 1'),
      L2s('P(a fixed row not drawn yet) = ', 'P(oru fixed row innum varala) = ') + '0.9<sup>k</sup>',
      L2s('After 10 draws: unique rows and out-of-bag rows', '10 draws-ku appuram: unique rows, out-of-bag rows'),
      L2s('Expected unique = 10 × (1 − 0.9<sup>10</sup>) = 6.51', 'Expected unique = 10 × (1 − 0.9<sup>10</sup>) = 6.51')];
    const pic = (k) => {
      const c = {}; bag.slice(0, k).forEach(r => { c[r] = (c[r] || 0) + 1; });
      const last = k > 0 ? bag[k - 1] : -1;
      const rows = HRS.map((h, i) => { const r = i + 1; return box('R' + r, r === last ? 'now' : c[r] ? 'in' : k === 10 ? 'out' : '', c[r] || 0); }).join('');
      return `<div class="lhead">${L2s('Rows R1 … R10 (number = times drawn)', 'Rows R1 … R10 (number = ethana thadava vandhuchu)')}</div><div>${rows}</div><div class="lhead" style="margin-top:8px">${L2s('Bag 1 so far', 'Bag 1 ippo varaikkum')}</div><div class="out">[${bag.slice(0, k).join(', ')}]</div>`;
    };
    const frames = [{ pic: pic(0), on: 0, upto: 2, vars: [lv('n', L2s('rows in the table', 'table-la rows'), '10', 'R1 … R10', true), lv(L2s('draws', 'draws'), L2s('size of the bag', 'bag size'), '10', '= n')],
      cap: ['A bootstrap sample is as big as the data (10 rows), but the rows are drawn <b>with replacement</b>.', 'Bootstrap sample data alavu periyadhu (10 rows), aanaa rows <b>replacement-oda</b> edukkapadum.'] }];
    for (let k = 1; k <= 10; k++){
      const r = bag[k - 1], seenBefore = bag.slice(0, k - 1).includes(r), u = uniq(bag.slice(0, k)).length;
      frames.push({ pic: pic(k), on: [1, 2, 3], upto: 4,
        vars: [lv('k', L2s('draw number', 'draw number'), String(k), '1 … 10'), lv(L2s('row drawn', 'vandha row'), '', 'R' + r, seenBefore ? L2s('a repeat!', 'repeat!') : L2s('new row', 'pudhu row'), true), lv(L2s('unique so far', 'ippo varaikkum unique'), '', String(u), `${k} ${L2s('draws', 'draws')}`), lv('0.9<sup>k</sup>', L2s('chance a fixed row is still missing', 'oru fixed row innum missing aagura chance'), f4(Math.pow(0.9, k)), `0.9<sup>${k}</sup>`, true)],
        cap: seenBefore ? [`Draw ${k} gives <b>R${r} again</b>: with replacement, a row can be picked many times.`, `Draw ${k} <b>R${r}-a thirumba</b> kudukkudhu: replacement-oda, oru row pala thadava varalaam.`]
          : [`Draw ${k} gives R${r}, a new row. Unique rows so far: ${u}.`, `Draw ${k} R${r} kudukkudhu, pudhu row. Ippo varaikkum unique rows: ${u}.`] });
    }
    const oob = oobOf(bag, 10);
    frames.push({ pic: pic(10), on: [4, 5], upto: 6,
      vars: [lv(L2s('unique', 'unique'), L2s('distinct rows in bag 1', 'bag 1-la distinct rows'), `${uniq(bag).length} / 10`, 'R2, R3, R4, R6, R7, R9, R10', true), lv('OOB', L2s('rows never drawn (red)', 'varave varaadha rows (red)'), oob.map(r => 'R' + r).join(', '), `${oob.length} ${L2s('rows', 'rows')}`, true), lv(L2s('expected unique', 'expected unique'), '', '6.513', '10 × (1 − 0.3487)')],
      cap: [`Bag 1 holds ${uniq(bag).length} distinct rows; R1, R5 and R8 were never drawn: they are <b>out-of-bag</b> for bag 1. On average 6.5 of 10 (63.2% for large n) are in.`, `Bag 1-la ${uniq(bag).length} distinct rows; R1, R5, R8 varave illa: bag 1-ku avanga <b>out-of-bag</b>. Average-aa 10-la 6.5 ulla (periya n-ku 63.2%).`] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2400 });
  },

  /* three stumps on a number line and the vote on 3 new students */
  bagvote(el){
    const lines = [
      L2s('The 10 rows on a number line (green = Pass, red = Fail)', '10 rows number line-la (green = Pass, red = Fail)'),
      L2s('Stump h1 from bag 1: Pass if x > 3.5', 'Bag 1 stump h1: x > 3.5 aanaa Pass'),
      L2s('Stump h2 from bag 2: Pass if x > 4.5', 'Bag 2 stump h2: x > 4.5 aanaa Pass'),
      L2s('Stump h3 from bag 3: Pass if x > 5.5', 'Bag 3 stump h3: x > 5.5 aanaa Pass'),
      'x = 3.8: P, F, F → 1 / 3 → Fail',
      'x = 5.2: P, P, F → 2 / 3 → Pass',
      'x = 7.5: P, P, P → 3 / 3 → Pass',
      L2s('Three different trees, one stable answer', 'Moonu vera vera trees, ore stable answer')];
    const frames = [{ pic: lineSvg([]), on: 0, upto: 1, vars: [lv(L2s('rows', 'rows'), L2s('training data', 'training data'), '10', L2s('R4 and R8 are noisy', 'R4, R8 noisy'), true)],
      cap: ['Ten students: more hours usually means Pass, but R4 (Pass at 4 h) and R8 (Fail at 8 h) break the pattern.', 'Pathu students: adhiga hours-na usually Pass, aanaa R4 (4 h-la Pass), R8 (8 h-la Fail) pattern-a odaikkudhu.'] }];
    STUMPS.forEach((s, k) => frames.push({ pic: lineSvg(TH.slice(0, k + 1)), on: k + 1, upto: k + 2,
      vars: [lv('bag ' + (k + 1), L2s('rows in this bag (sorted)', 'indha bag rows (sorted)'), BAGS[k].slice().sort((p, q) => p - q).join(' '), `${uniq(BAGS[k]).length} ${L2s('unique', 'unique')}`), lv('t', L2s('threshold with fewest mistakes on the bag', 'bag-la kammi thappu threshold'), String(s.t), s.tab.map(o => `${o.t}:${o.err}`).join(' '), true), lv(L2s('mistakes', 'thappugal'), L2s('on its own bag', 'adhoda bag-la'), String(s.err), '')],
      cap: [`Bag ${k + 1} sees different rows, so its best stump is different: t = ${s.t} (${s.err} mistake${s.err === 1 ? '' : 's'} on its bag).`, `Bag ${k + 1} vera rows paakkudhu, so best stump vera: t = ${s.t} (adhoda bag-la ${s.err} thappu).`] }));
    NEWPTS.forEach((x, j) => { const v = voteOf(x, TH), m = major(v);
      frames.push({ pic: lineSvg(TH, x, v), on: 4 + j, upto: 5 + j,
        vars: [lv('x', L2s('new student hours', 'pudhu student hours'), String(x), ''), lv(L2s('votes', 'votes'), 'h1, h2, h3', v.map(PF).join(', '), TH.map(t => `${x} > ${t}?`).join(' '), true), lv(L2s('Pass votes', 'Pass votes'), '', `${sum(v)} / 3`, L2s('majority needs 2', 'majority-ku 2 venum')), lv('H(x)', L2s('bagged answer', 'bagged answer'), PF(m), L2s('majority vote', 'majority vote'), true)],
        cap: [`x = ${x}: the stumps say ${v.map(PF).join(', ')} → ${sum(v)} of 3 for Pass → <b>${PF(m)}</b>.`, `x = ${x}: stumps ${v.map(PF).join(', ')} solludhu → 3-la ${sum(v)} Pass → <b>${PF(m)}</b>.`] }); });
    frames.push({ pic: lineSvg(TH), on: 7, upto: 8, vars: [lv(L2s('thresholds', 'thresholds'), '', '3.5, 4.5, 5.5', L2s('one per bag', 'bag-ku onnu'), true), lv(L2s('bagged rule', 'bagged rule'), L2s('effective boundary', 'effective boundary'), 'x > 4.5', L2s('the middle (median) threshold', 'nadu (median) threshold'), true)],
      cap: ['With three stumps the vote is Pass exactly when x > 4.5, the median threshold. A small change in the data moves one stump, but the vote moves much less: lower variance.', 'Moonu stumps-la vote x > 4.5 aanaa mattum Pass, median threshold. Data konjam maarinaa oru stump nagarum, aanaa vote romba kammi-aa nagarum: variance kammi.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: out-of-bag error, row by row */
  oob(el){
    const lines = [
      L2s('For each row Ri: which bags did NOT draw it?', 'Ovvoru row Ri-kkum: endha bags adha edukkala?'),
      L2s('Only those stumps vote on Ri (they never saw it)', 'Andha stumps mattum Ri-ku vote (adha paakkave illa)'),
      L2s('No such bag → skip the row', 'Appadi bag illa → row skip'),
      L2s('Compare the OOB vote with the true result', 'OOB vote-a unmai result-oda compare'),
      L2s('OOB error = wrong ÷ rows used', 'OOB error = thappu ÷ use aana rows')];
    const tbl = upto => `<table class="t mini"><tr><th>Row</th><th>x</th><th>${L2s('True', 'Unmai')}</th><th>${L2s('OOB bags', 'OOB bags')}</th><th>${L2s('votes', 'votes')}</th><th>${L2s('OOB pred', 'OOB pred')}</th><th></th></tr>${OOB.slice(0, upto).map((o, i) => `<tr${i === upto - 1 ? ' style="background:rgba(245,158,11,.18)"' : ''}><td>R${o.r}</td><td>${o.x}</td><td>${PF(o.y)}</td><td>${o.ks.length ? o.ks.map(k => 'h' + (k + 1)).join(', ') : '—'}</td><td>${o.v.length ? o.v.map(v => v ? 'P' : 'F').join(' ') : '—'}</td><td>${o.p === null ? L2s('skip', 'skip') : PF(o.p)}</td><td>${o.ok === null ? '' : o.ok ? '✓' : '✗'}</td></tr>`).join('')}</table>`;
    const frames = [{ pic: BAG_TABLE(true), on: 0, upto: 1, vars: [lv(L2s('bags', 'bags'), '', '3', L2s('stumps t = 3.5, 4.5, 5.5', 'stumps t = 3.5, 4.5, 5.5'), true)],
      cap: ['The last column of the bag table lists the rows each bag missed. Those rows are a free test set for that bag.', 'Bag table-oda kadaisi column ovvoru bag-um miss panna rows. Andha rows andha bag-ku free test set.'] }];
    let used = 0, wrong = 0;
    OOB.forEach((o, i) => {
      if (o.p !== null){ used++; if (!o.ok) wrong++; }
      frames.push({ pic: tbl(i + 1), on: o.p === null ? [0, 2] : [0, 1, 3], upto: 4,
        vars: [lv('R' + o.r, L2s('hours, true result', 'hours, unmai result'), `${o.x}, ${PF(o.y)}`, ''), lv(L2s('OOB bags', 'OOB bags'), L2s('bags without this row', 'indha row illaadha bags'), o.ks.length ? o.ks.map(k => k + 1).join(', ') : L2s('none', 'onnum illa'), o.ks.length ? o.ks.map(k => `${o.x} > ${TH[k]}?`).join(' ') : L2s('in all 3 bags', 'moonu bags-layum irukku'), true), lv(L2s('wrong / used', 'thappu / use'), L2s('running count', 'running count'), `${wrong} / ${used}`, '', true)],
        cap: o.p === null ? [`R${o.r} is in every bag, so no stump is allowed to vote on it: <b>skip</b>.`, `R${o.r} ella bags-layum irukku, so endha stump-um vote panna koodaadhu: <b>skip</b>.`]
          : [`R${o.r} (${o.x} h, ${PF(o.y)}): OOB stump${o.ks.length > 1 ? 's' : ''} ${o.ks.map(k => 'h' + (k + 1)).join(', ')} say ${o.v.map(PF).join(', ')} → ${PF(o.p)} ${o.ok ? '✓ correct' : '✗ wrong'}.`, `R${o.r} (${o.x} h, ${PF(o.y)}): OOB stump${o.ks.length > 1 ? 's' : ''} ${o.ks.map(k => 'h' + (k + 1)).join(', ')} ${o.v.map(PF).join(', ')} solludhu → ${PF(o.p)} ${o.ok ? '✓ sari' : '✗ thappu'}.`] });
    });
    frames.push({ pic: tbl(10), on: 4, upto: 5, vars: [lv(L2s('used', 'use aanadhu'), L2s('rows with an OOB vote', 'OOB vote irukura rows'), String(OOB_USED), '10 − 2 (R6, R9)'), lv(L2s('wrong', 'thappu'), '', String(OOB_WRONG), 'R4, R5, R8'), lv(L2s('OOB error', 'OOB error'), L2s('estimate of the test error', 'test error estimate'), `${OOB_WRONG} / ${OOB_USED} = ${f3(OOB_WRONG / OOB_USED)}`, '', true)],
      cap: [`OOB error = ${OOB_WRONG} / ${OOB_USED} = ${f3(OOB_WRONG / OOB_USED)}: a test-error estimate with no extra data and no extra training.`, `OOB error = ${OOB_WRONG} / ${OOB_USED} = ${f3(OOB_WRONG / OOB_USED)}: extra data, extra training illaama test error estimate.`] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2800 });
  },

  /* code trace: bag_vote(bags, 5.2) line by line */
  codetrace(el){
    const code = PY_VOTE.split('\n').concat(['', 'print(bag_vote(bags, 5.2))']).map(esc);
    const lst = a => '[' + a.join(', ') + ']';
    const pic = (k, votes, out) => `<div class="lhead">bags</div><div>${BAGS.map((b, j) => box(`bag ${j + 1}: t = ${TH[j]}`, j === k ? 'now' : j < k ? 'in' : '')).join('')}</div>${k >= 0 && k < 3 ? `<div class="lhead">xs, ys</div><div class="out">${lst(BAGS[k])}<br>${lst(BAGS[k].map(r => RES[r - 1]))}</div>` : ''}<div class="lhead">votes</div><div class="out">${lst(votes)}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const frames = [{ on: 10, pic: pic(-1, []), vars: [lv('x_new', L2s('hours of the new student', 'pudhu student hours'), '5.2', 'argument', true), lv('bags', L2s('3 lists of row numbers', 'row numbers-oda 3 lists'), '3 bags', 'seed 154')], cap: ['Call <code>bag_vote(bags, 5.2)</code>.', '<code>bag_vote(bags, 5.2)</code> call.'] },
      { on: 1, pic: pic(-1, []), vars: [lv('votes', L2s('one vote per tree', 'tree-ku oru vote'), '[]', L2s('empty list', 'empty list'), true)], cap: ['Start with an empty list of votes.', 'Empty votes list-oda start.'] }];
    const votes = [];
    BAGS.forEach((b, k) => {
      const ys = b.map(r => RES[r - 1]), s = STUMPS[k], v = 5.2 > s.t ? 1 : 0;
      frames.push({ on: [2, 3, 4], pic: pic(k, votes.slice()), vars: [lv('bag', L2s(`bag ${k + 1} (row numbers)`, `bag ${k + 1} (row numbers)`), lst(b), L2s('loop variable', 'loop variable'), true), lv('xs', L2s('hours of those rows', 'andha rows hours'), lst(b.map(r => HRS[r - 1])), 'X[r − 1]'), lv('ys', L2s('results of those rows', 'andha rows results'), lst(ys), 'y[r − 1]')],
        cap: [`Bag ${k + 1}: turn row numbers into hours (xs) and results (ys). Repeated rows appear twice.`, `Bag ${k + 1}: row numbers-a hours (xs), results (ys)-aa maathu. Repeat rows rendu thadava varum.`] });
      frames.push({ on: 5, pic: pic(k, votes.slice()), vars: [lv('t', L2s('best threshold on this bag', 'indha bag best threshold'), String(s.t), s.tab.map(o => `${o.t}:${o.err}`).join(' '), true), lv('err', L2s('mistakes on the bag', 'bag-la thappugal'), String(s.err), '')],
        cap: [`<code>best_stump</code> tries every halfway threshold and keeps the one with fewest mistakes: t = ${s.t}, err = ${s.err}.`, `<code>best_stump</code> ovvoru nadu threshold-um try panni kammi thappu irukuradha vechukkum: t = ${s.t}, err = ${s.err}.`] });
      votes.push(v);
      frames.push({ on: 6, pic: pic(k, votes.slice()), vars: [lv('x_new > t', '', v ? 'True' : 'False', `5.2 > ${s.t}`, true), lv('votes', '', lst(votes), L2s(`after bag ${k + 1}`, `bag ${k + 1}-ku appuram`), true)],
        cap: [`5.2 > ${s.t} is ${v ? 'True → vote 1 (Pass)' : 'False → vote 0 (Fail)'}.`, `5.2 > ${s.t} ${v ? 'True → vote 1 (Pass)' : 'False → vote 0 (Fail)'}.`] });
    });
    frames.push({ on: 7, pic: pic(3, votes.slice()), vars: [lv('sum(votes)', L2s('Pass votes', 'Pass votes'), String(sum(votes)), '1 + 1 + 0'), lv('len(votes) / 2', L2s('half the trees', 'paadhi trees'), '1.5', '3 / 2'), lv('final', L2s('majority', 'majority'), '1', '2 > 1.5', true)],
      cap: ['2 Pass votes out of 3 is more than half: final = 1 (Pass).', '3-la 2 Pass votes paadhikku mela: final = 1 (Pass).'] },
      { on: 8, pic: pic(3, votes.slice()), vars: [lv(L2s('returned', 'return'), '', '([1, 1, 0], 1)', 'votes, final', true)], cap: ['Return both the individual votes and the bagged answer.', 'Thani votes-um bagged answer-um return.'] },
      { on: 10, pic: pic(3, votes.slice(), '([1, 1, 0], 1)'), vars: [], cap: ['Printed: the same row we filled in by hand for x = 5.2.', 'Print aanadhu: x = 5.2-ku kaila fill panna adhe row.'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Bootstrap: chance a row is left out', R`P(\text{out}) = \left(1 - \tfrac1n\right)^n \;\xrightarrow{\,n\to\infty\,}\; e^{-1} \approx 0.368`, 'n draws with replacement; each draw misses a given row with probability 1 − 1/n.'],
  ['Expected distinct rows in a bag', R`E[\text{unique}] = n\left(1 - (1 - \tfrac1n)^n\right) \approx 0.632\,n`, 'About 63.2% of the rows are in each bag; the other 36.8% are out-of-bag.'],
  ['Bagged classifier (hard vote)', R`H(x) = \arg\max_{c} \sum_{b=1}^{B} [\,h_b(x) = c\,]`, 'Each tree votes for a class; the most votes wins (soft vote: average the probabilities).'],
  ['Bagged regressor', R`\hat f(x) = \frac1B \sum_{b=1}^{B} h_b(x)`, 'Average the predictions of the B models.'],
  ['Variance of an average of correlated models', R`\operatorname{Var}(\bar h) = \rho\sigma^2 + \frac{1-\rho}{B}\,\sigma^2`, 'More bags shrink only the second term; lower correlation lowers the floor.'],
  ['Out-of-bag error', R`\text{OOB} = \frac{1}{|S|}\sum_{i \in S} [\,H_{-i}(x_i) \ne y_i\,],\quad H_{-i} = \text{vote of } \{h_b : i \notin D_b\}`, 'S = rows that are out of at least one bag; each is judged only by models that never saw it.'],
];
const PH_TG = {
  'n draws with replacement; each draw misses a given row with probability 1 − 1/n.': `Replacement-oda n draws; ovvoru draw-um oru row-a 1 − 1/n probability-la miss pannum.`,
  'About 63.2% of the rows are in each bag; the other 36.8% are out-of-bag.': `Ovvoru bag-layum kittatthatta 63.2% rows; meedhi 36.8% out-of-bag.`,
  'Each tree votes for a class; the most votes wins (soft vote: average the probabilities).': `Ovvoru tree-um oru class-ku vote; adhiga votes jeyikkum (soft vote: probabilities average).`,
  'Average the predictions of the B models.': `B models-oda predictions-a average pannu.`,
  'More bags shrink only the second term; lower correlation lowers the floor.': `Adhiga bags rendaavadhu term-a mattum korakkum; correlation kammi aanaa floor korayum.`,
  'S = rows that are out of at least one bag; each is judged only by models that never saw it.': `S = kuraindhadhu oru bag-la illaadha rows; ovvonnaiyum adha paakkaadha models mattum judge pannum.`,
};

LESSONS.push({
 num: 29, co: 'CO3', k: 'K2', title: 'Bagging (bootstrap aggregating)',
 sub: 'Draw bootstrap samples, train one tree on each, vote or average, and read the free out-of-bag error, by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
