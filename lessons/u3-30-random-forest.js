/* Topic 30 · Random Forest (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* A cooperative bank: 8 past loan applicants A … H, 4 yes/no documents, label Approve (1) / Reject (0) */
const FEATS = ['Income', 'Credit', 'Salaried', 'House'];
const FCOL = ['#2e44b8', '#c9403a', '#6d4bc2', '#0f766e'];
const VAL1 = ['High', 'Good', 'Salaried', 'Yes'], VAL0 = ['Low', 'Bad', 'Self-emp.', 'No'];
const NAMES = 'ABCDEFGH'.split('');
const LX = [[1, 1, 1, 1], [1, 1, 1, 0], [0, 1, 1, 0], [1, 0, 1, 1], [0, 1, 0, 1], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0]];
const LY = [1, 1, 1, 1, 1, 0, 0, 0];
const KAVYA = [1, 0, 1, 1];                       // high income, bad credit, salaried, owns a house (same as D)
/* the hand-worked mini forest: 3 bootstrap samples (row numbers 0 … 7 = A … H) and m = 2 features per tree */
const SAMPLES = [[1, 1, 2, 2, 3, 5, 5, 7], [0, 2, 4, 4, 6, 6, 6, 7], [0, 1, 1, 4, 5, 6, 6, 6]];
const SUBSETS = [[0, 1], [2, 3], [0, 2]];
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const cnt = rows => [rows.filter(r => LY[r] === 1).length, rows.filter(r => LY[r] === 0).length];
const giniC = c => { const n = c[0] + c[1]; return n ? 1 - (c[0] / n) ** 2 - (c[1] / n) ** 2 : 0; };
const sideRows = (rows, f, v) => rows.filter(r => LX[r][f] === v);
const wg = (rows, f) => { const L = sideRows(rows, f, 1), R = sideRows(rows, f, 0), n = rows.length; return n ? L.length / n * giniC(cnt(L)) + R.length / n * giniC(cnt(R)) : 0; };
const bestF = (rows, feats) => { let bf = feats[0], bg = 1; feats.forEach(f => { const g = wg(rows, f); if (g < bg - 1e-12){ bf = f; bg = g; } }); return [bf, bg]; };
const leafV = (rows, f, v) => { const c = cnt(sideRows(rows, f, v)); return c[0] > c[1] ? 1 : 0; };
const rowsTxt = rows => rows.map(r => NAMES[r]).join(' ');
const oobOf = rows => [0, 1, 2, 3, 4, 5, 6, 7].filter(r => !rows.includes(r));
const cTxt = c => `[${c[0]} A, ${c[1]} R]`;
/* the three trees of the mini forest */
const MINI = SAMPLES.map((rows, t) => { const [f, g] = bestF(rows, SUBSETS[t]); return { t, rows, feats: SUBSETS[t], f, g, oob: oobOf(rows), vote: leafV(rows, f, KAVYA[f]), all: bestF(rows, [0, 1, 2, 3])[0] }; });
const OOBP = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const vs = MINI.filter(T_ => T_.oob.includes(i)).map(T_ => ({ t: T_.t, v: leafV(T_.rows, T_.f, LX[i][T_.f]) })); const pred = sum(vs.map(o => o.v)) * 2 > vs.length ? 1 : 0; return { i, vs, pred, ok: pred === LY[i] }; });
const OOB_ERR = OOBP.filter(o => !o.ok).length / 8;
/* a seeded random generator for the Maths lab (same picks every time for the same seed) */
const rng32 = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pickM = (rnd, p, m) => { const a = [...Array(p).keys()]; for (let i = 0; i < m; i++){ const j = i + Math.floor(rnd() * (p - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, m).sort((x, y) => x - y); };
const growForest = (nT, m, seed) => { const rnd = rng32(seed); const out = []; for (let t = 0; t < nT; t++){ const rows = Array.from({ length: 8 }, () => Math.floor(rnd() * 8)).sort((a, b) => a - b); const feats = pickM(rnd, 4, m); const [f, g] = bestF(rows, feats); out.push({ t, rows, feats, f, g, oob: oobOf(rows), vote: leafV(rows, f, KAVYA[f]) }); } return out; };
const forestOOB = trees => { let wrong = 0, used = 0; for (let i = 0; i < 8; i++){ const vs = trees.filter(T_ => T_.oob.includes(i)).map(T_ => leafV(T_.rows, T_.f, LX[i][T_.f])); if (!vs.length) continue; used++; const p = sum(vs) * 2 > vs.length ? 1 : 0; if (p !== LY[i]) wrong++; } return { wrong, used, err: used ? wrong / used : 0 }; };

/* results measured with scikit-learn (make_classification, 1000 rows, p = 20, 6 train/test splits, 200 trees):
   [m, mean correlation of two trees' predictions, mean single-tree accuracy, OOB accuracy, test accuracy] */
const SWEEP = [[1, 0.2, 0.659, 0.8279, 0.8239], [2, 0.307, 0.704, 0.8398, 0.84], [3, 0.375, 0.729, 0.8431, 0.8461], [4, 0.41, 0.74, 0.8486, 0.8522], [5, 0.434, 0.747, 0.8524, 0.8533], [6, 0.45, 0.752, 0.849, 0.855], [7, 0.464, 0.755, 0.8488, 0.855], [8, 0.479, 0.759, 0.8476, 0.8506], [9, 0.481, 0.758, 0.85, 0.8483], [10, 0.486, 0.759, 0.8483, 0.8467], [11, 0.491, 0.76, 0.8486, 0.8506], [12, 0.495, 0.76, 0.8464, 0.8517], [13, 0.501, 0.762, 0.8455, 0.8483], [14, 0.502, 0.762, 0.8467, 0.8478], [15, 0.504, 0.761, 0.8452, 0.8478], [16, 0.509, 0.762, 0.8471, 0.8494], [17, 0.511, 0.762, 0.8445, 0.8461], [18, 0.513, 0.762, 0.844, 0.8489], [19, 0.514, 0.762, 0.8429, 0.8433], [20, 0.516, 0.761, 0.8412, 0.8411]];
/* OOB error against the number of trees (same data, 5 splits): m = 4 (√20) and m = 20 (= bagging) */
const NCURVE = { 4: [[5, 0.2634], [10, 0.204], [15, 0.1826], [20, 0.1766], [30, 0.1617], [40, 0.1529], [50, 0.1494], [75, 0.1471], [100, 0.1443], [150, 0.1471], [200, 0.1523], [300, 0.1486], [400, 0.1477], [500, 0.1477]],
  20: [[5, 0.2531], [10, 0.2063], [15, 0.1914], [20, 0.1817], [30, 0.1743], [40, 0.1691], [50, 0.162], [75, 0.1597], [100, 0.1603], [150, 0.16], [200, 0.1574], [300, 0.1583], [400, 0.1589], [500, 0.1609]] };
/* feature importances measured with scikit-learn (Example 5 crop data, and the 20-feature data of Example 3) */
const CROP = { names: ['rainfall', 'temperature', 'fertilizer', 'soil_pH', 'farm_id', 'pump'], mdi: [0.454, 0.180, 0.173, 0.111, 0.072, 0.009], perm: [0.932, 0.297, 0.222, 0.072, -0.000, -0.004] };
const SYN = { names: [...Array(20).keys()].map(i => 'x' + i),
  mdi: [0.052, 0.037, 0.07, 0.05, 0.116, 0.026, 0.023, 0.024, 0.074, 0.092, 0.021, 0.037, 0.022, 0.021, 0.062, 0.026, 0.022, 0.178, 0.027, 0.02],
  perm: [0.0, 0.001, 0.013, 0.031, 0.094, 0.0, -0.006, -0.001, 0.0, 0.046, 0.002, 0.003, 0.002, -0.005, 0.033, -0.002, -0.005, 0.151, 0.001, 0.0] };

/* tables and pictures used on the slides */
const yn = v => v ? '<b style="color:var(--acc)">Approve</b>' : '<b style="color:var(--red)">Reject</b>';
const ynT = v => v ? '<b style="color:var(--acc)">Approve</b>' : '<b style="color:var(--red)">Reject</b>';
const LOAN_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'Applicant' : 'Applicant'}</th>${FEATS.map((f, j) => `<th style="color:${FCOL[j]}">${f}</th>`).join('')}<th>${en ? 'Decision' : 'Mudivu'}</th></tr>${LX.map((x, i) => `<tr><td><b>${NAMES[i]}</b></td>${x.map((v, j) => `<td>${v ? VAL1[j] : VAL0[j]}</td>`).join('')}<td>${yn(LY[i])}</td></tr>`).join('')}<tr style="background:#fff7e6"><td><b>Kavya</b></td>${KAVYA.map((v, j) => `<td>${v ? VAL1[j] : VAL0[j]}</td>`).join('')}<td>?</td></tr></table>`;
const SPLIT_ROWS = (rows, feats, en = true) => `<table class="t mini"><tr><th>${en ? 'Feature' : 'Feature'}</th><th>${en ? 'Yes side' : 'Yes side'}</th><th>${en ? 'No side' : 'No side'}</th><th>${en ? 'Weighted Gini' : 'Weighted Gini'}</th></tr>${feats.map(f => { const L = sideRows(rows, f, 1), R = sideRows(rows, f, 0); const best = bestF(rows, feats)[0] === f; return `<tr class="${best ? 'cur' : ''}"><td style="color:${FCOL[f]}"><b>${FEATS[f]}</b></td><td>${VAL1[f]}: ${cTxt(cnt(L))} G = ${f3(giniC(cnt(L)))}</td><td>${VAL0[f]}: ${cTxt(cnt(R))} G = ${f3(giniC(cnt(R)))}</td><td>${f4(wg(rows, f))}${best ? ' ✓' : ''}</td></tr>`; }).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* a little stump card: root feature, the two leaves, an optional line under it */
const stump = (title, f, opt = {}) => `<div style="display:inline-block;vertical-align:top;margin:4px 5px;padding:6px 8px;border:2px solid ${opt.c || FCOL[f]};border-radius:10px;background:${opt.bg || '#fff'};min-width:140px;text-align:center;font-size:.86em"><div class="stepinfo">${title}</div><div style="font-weight:700;margin:3px 0;color:${FCOL[f]}">${FEATS[f]}?</div><div style="display:flex;gap:5px;justify-content:center"><span style="border:1px solid #d0d5dd;border-radius:6px;padding:1px 5px">${VAL1[f]} → <b style="color:var(--acc)">A</b></span><span style="border:1px solid #d0d5dd;border-radius:6px;padding:1px 5px">${VAL0[f]} → <b style="color:var(--red)">R</b></span></div>${opt.sub ? `<div class="stepinfo" style="margin-top:3px">${opt.sub}</div>` : ''}</div>`;
const chip = (txt, col, on) => `<span style="display:inline-block;margin:2px;padding:2px 7px;border:2px solid ${col};background:${on ? col + '22' : '#fff'};border-radius:7px;font-family:var(--mono);font-size:.8em">${txt}</span>`;

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_LOAN = `FEATS = ["Income", "Credit", "Salaried", "House"]
# 1 = High income / Good credit / Salaried / owns a House, 0 = the opposite
X = [[1, 1, 1, 1],   # A
     [1, 1, 1, 0],   # B
     [0, 1, 1, 0],   # C
     [1, 0, 1, 1],   # D
     [0, 1, 0, 1],   # E
     [0, 0, 0, 0],   # F
     [1, 0, 0, 0],   # G
     [0, 0, 1, 0]]   # H
y = [1, 1, 1, 1, 1, 0, 0, 0]   # 1 = approve, 0 = reject`;
const PY_GINI = `def gini(rows):
    if not rows:
        return 0.0
    p = sum(y[r] for r in rows) / len(rows)
    return 1 - p**2 - (1 - p)**2`;
const PY_SPLIT = `def best_split(rows, feats):
    best_f, best_g = None, 1.0
    for f in feats:
        left = [r for r in rows if X[r][f] == 1]
        right = [r for r in rows if X[r][f] == 0]
        n = len(rows)
        g = len(left) / n * gini(left) + len(right) / n * gini(right)
        if g < best_g:
            best_f, best_g = f, g
    return best_f, best_g`;
const PY_LEAF = `def leaf_vote(rows, f, value):
    side = [r for r in rows if X[r][f] == value]
    yes = sum(y[r] for r in side)
    return 1 if yes > len(side) - yes else 0`;
const PY_FOREST = `samples = [[1, 1, 2, 2, 3, 5, 5, 7],    # tree 1: B B C C D F F H
           [0, 2, 4, 4, 6, 6, 6, 7],    # tree 2: A C E E G G G H
           [0, 1, 1, 4, 5, 6, 6, 6]]    # tree 3: A B B E F G G G
subsets = [[0, 1], [2, 3], [0, 2]]      # m = 2 random features per tree
kavya = [1, 0, 1, 1]                    # high income, bad credit, salaried, house

trees, votes = [], []
for rows, feats in zip(samples, subsets):
    f, g = best_split(rows, feats)
    v = leaf_vote(rows, f, kavya[f])
    trees.append((rows, f))
    votes.append(v)
    print("tree splits on", FEATS[f], "gini", round(g, 4), "vote", v)
print("votes", votes, "forest says", 1 if sum(votes) * 2 > len(votes) else 0)`;
const PY_SYN = `X, y = make_classification(n_samples=1000, n_features=20, n_informative=5,
                           n_redundant=5, n_clusters_per_class=3, flip_y=0.02,
                           class_sep=0.8, random_state=3)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)`;
const PY_CROP = `rng = np.random.RandomState(0)
n = 400
rain = rng.uniform(400, 1200, n)       # mm in the season
temp = rng.uniform(24, 36, n)          # mean temperature, deg C
fert = rng.uniform(50, 200, n)         # kg per acre
ph = rng.uniform(5.5, 8.0, n)          # soil pH
farm_id = rng.permutation(n)           # a unique number per farm: no meaning at all
pump = rng.randint(0, 2, n)            # 0/1 noise column
yield_t = (1.5 + 0.003 * rain + 0.008 * fert - 0.04 * (temp - 30) ** 2
           - 0.6 * (ph - 6.8) ** 2 + rng.normal(0, 0.35, n))   # tonnes per acre
X = np.column_stack([rain, temp, fert, ph, farm_id, pump])
names = ["rainfall", "temperature", "fertilizer", "soil_pH", "farm_id", "pump"]`;

/* ---------- Real life first: the loan committee of a cooperative bank ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A loan committee, not one officer', b: `
    <p class="big">A cooperative bank in Erode gets 500 loan applications a week. Each file has many documents: income proof, CIBIL credit report, job letter, house papers, … The manager first asked <b>one senior officer</b> to decide everything. He learnt every old file by heart and copied his own past decisions: on new files he made strange mistakes (one deep decision tree <b>overfits</b>).</p>
    <ul class="pts">
      <li><b>Idea 1 (Topic 29, bagging):</b> ask <b>100 officers</b>, give each a random pile of old files drawn <b>with replacement</b>, and take a <b>majority vote</b>. Better, but the CIBIL report is so strong that <b>every</b> officer looks at it first and thinks the same way. 100 copies of the same opinion do not cancel each other's mistakes.</li>
      <li><b>Idea 2 (Random Forest):</b> at <b>every question</b> an officer asks, he may look at only <b>m randomly chosen documents</b> (say 2 of the 4). Some officers must decide without the CIBIL report, so they learn what the house papers and the salary slip say. Now the officers <b>disagree in different places</b>, and the vote cancels their mistakes.</li>
      <li>Kavya has a bad credit report, but a high salary and her own house. The CIBIL-only officers all say "Reject"; the mixed committee says "Approve", which is what the bank decided for D, an applicant exactly like her.</li>
    </ul>
    <div class="remember"><b>This is a Random Forest</b> (Leo Breiman, 2001): many decision trees, each grown on a <b>bootstrap sample</b> of the rows, and at every split only a <b>random subset of m features</b> may be used. Classification takes the majority vote, regression takes the average.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Banks / NBFCs</b>: credit scoring, loan default risk</div><div>🌾 <b>Agriculture</b>: crop yield from rainfall, soil and fertilizer</div><div>🏥 <b>Hospitals</b>: disease risk from test reports</div><div>💳 <b>UPI / cards</b>: fraud detection on every transaction</div></div>`,
  tb: `
    <p class="big">Erode-la oru cooperative bank-ku vaaram 500 loan applications varudhu. Ovvoru file-layum niraya documents: income proof, CIBIL credit report, job letter, veedu papers, … Manager modhalla <b>oru senior officer</b>-a ellathaiyum decide panna sonnaaru. Avar ovvoru pazhaya file-ayum manappaadam panni, thannoda pazhaya decisions-a copy pannunaaru: pudhu files-la vinodhamaana thappu pannunaaru (oru deep decision tree <b>overfit</b> aagum).</p>
    <ul class="pts">
      <li><b>Idea 1 (Topic 29, bagging):</b> <b>100 officers</b>-kitta kelunga, ovvorutharukkum pazhaya files-la irundhu <b>with replacement</b> random-aa oru kuviyal kudunga, <b>majority vote</b> edunga. Better dhaan, aana CIBIL report romba strong, so <b>ella</b> officers-um adha modhalla paathu ore maadhiri yosikkuraanga. Ore opinion-oda 100 copies, thappugala cancel pannaadhu.</li>
      <li><b>Idea 2 (Random Forest):</b> officer kekkura <b>ovvoru question-layum</b>, <b>random-aa choose panna m documents</b>-a mattum (4-la 2 maadhiri) paakkalaam. Sila officers CIBIL report illaama decide pannanum, so veedu papers, salary slip enna solludhu nu kathukkuraanga. Ippo officers <b>vera vera idathula disagree</b> pannuraanga, vote avanga thappugala cancel pannum.</li>
      <li>Kavya-ku credit report bad, aana salary adhigam, sondha veedu irukku. CIBIL-mattum officers ellarum "Reject"; mix committee "Approve" sollum. Avala maadhiriye irukura D-ku bank adhe dhaan decide pannuchu.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan Random Forest</b> (Leo Breiman, 2001): niraya decision trees, ovvonnum rows-oda oru <b>bootstrap sample</b>-la valarum; ovvoru split-layum <b>m features-oda random subset</b> mattum use pannalaam. Classification-ku majority vote, regression-ku average.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Banks / NBFCs</b>: credit scoring, loan default risk</div><div>🌾 <b>Agriculture</b>: rainfall, soil, fertilizer-la irundhu crop yield</div><div>🏥 <b>Hospitals</b>: test reports-la irundhu disease risk</div><div>💳 <b>UPI / cards</b>: ovvoru transaction-layum fraud detection</div></div>`,
  help: { say: 'Many voters help only when their mistakes are different. Bagging gives the trees different rows; Random Forest also hides features at random, so that one strong feature cannot make every tree the same.',
    words: [['Ensemble', L2s('a group of models whose answers are combined (vote or average)', 'answers combine pannapadura models group (vote illa average)')], ['Bootstrap sample', L2s('n rows drawn from the n training rows with replacement', 'n training rows-la irundhu with replacement-aa edutha n rows')], ['Feature subset', L2s('the m features a split is allowed to look at', 'oru split paakka allow aagura m features')]],
    steps: [['Variance of an average of n models with variance σ² and pairwise correlation ρ (Topic 28):', R`\text{Var} = \rho\sigma^2 + \frac{1-\rho}{n}\sigma^2`], ['100 officers who all copy CIBIL: ρ = 0.8, σ² = 1.', R`0.8 + \frac{0.2}{100} = 0.802`], ['100 officers with random documents: ρ = 0.3.', R`0.3 + \frac{0.7}{100} = 0.307`], ['Adding more officers cannot remove the first term.', R`n \to \infty:\ \text{Var} \to \rho\sigma^2`]],
    answer: 'Lower correlation ρ between the trees lowers the variance of the vote; Random Forest lowers ρ by hiding features at random.',
    tg: { say: 'Voters-oda thappugal vera vera-aa irundhaa mattum niraya voters help pannuvaanga. Bagging trees-ku vera vera rows kudukkum; Random Forest features-ayum random-aa maraikkum, so oru strong feature ella trees-ayum ore maadhiri aakka mudiyaadhu.',
      steps: ['σ² variance, ρ pairwise correlation irukura n models-oda average-oda variance (Topic 28):', 'Ellarum CIBIL copy pannura 100 officers: ρ = 0.8, σ² = 1.', 'Random documents-oda 100 officers: ρ = 0.3.', 'Innum officers serthaalum first term pogaadhu.'],
      answer: 'Trees naduvula correlation ρ kammi aana vote-oda variance kammi; Random Forest features-a random-aa maraichu ρ-a korakkum.' } },
  check: { q: 'Bagging already uses 100 officers with different piles of files. Why are their mistakes still alike?', opts: [['One strong document (CIBIL) makes them all ask the same first question', 'Oru strong document (CIBIL) ellaraiyum ore first question kekka vekkudhu'], ['They have too few files each', 'Ovvoruthar kittayum romba kammi files'], ['A majority vote always fails', 'Majority vote eppovum fail aagum']], ans: 0,
    why: 'With all features available, every bootstrap sample still finds the strongest feature best, so the trees start with the same split and make the same mistakes (high correlation ρ).', hint: 'What does every officer look at first?',
    tg: { q: 'Bagging already vera vera files kuviyal-oda 100 officers use pannudhu. Yen avanga thappugal innum ore maadhiri?', why: 'Ella features-um irundhaa, ovvoru bootstrap sample-um strongest feature-a dhaan best-nu kandupidikkum, so trees ore split-la start aagi ore thappugal pannum (adhiga correlation ρ).', hint: 'Ovvoru officer-um modhalla edha paakkuraaru?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`D_b = \text{bootstrap}(D),\ |D_b| = n`, 'rows = rng.randint(0, n, n)', 'draw n row numbers with replacement for tree b', 'tree b-ku with replacement-aa n row numbers edu'],
  ['#0f766e', R`m = \lfloor\sqrt{p}\rfloor \ \ (\text{class}),\ \ \lfloor p/3 \rfloor \ \ (\text{reg})`, 'max_features="sqrt"  # or 1/3 for regression', 'how many features each split may look at', 'ovvoru split-um evlo features paakkalaam'],
  ['#d97706', R`F_s \subset \{1..p\},\ |F_s| = m`, 'DecisionTreeClassifier(max_features=m)', 'a fresh random subset at every split (done inside the tree)', 'ovvoru split-kkum pudhu random subset (tree-kulla nadakkum)'],
  ['#6d4bc2', R`j^* = \arg\min_{j \in F_s} G_{\text{split}}(j)`, 'if g < best_g: best_f, best_g = f, g', 'best split among the allowed features only', 'allow aana features-la mattum best split'],
  ['#c9403a', R`\hat y = \text{mode}\{h_1(x), \ldots, h_B(x)\}`, '(votes.mean(axis=0) > 0.5).astype(int)', 'majority vote of the B trees (regression: the mean)', 'B trees-oda majority vote (regression: mean)'],
  ['#2e44b8', R`\text{OOB}(x_i) = \text{vote of trees with } i \notin D_b`, 'oob_score=True  ->  rf.oob_score_', 'test each row only on the trees that never saw it', 'ovvoru row-ayum adha paakkaadha trees-la mattum test pannu'],
  ['#0f766e', R`\text{MDI}(j) = \frac{1}{B}\sum_b \sum_{t:\,v(t)=j} \tfrac{N_t}{N}\Delta G_t`, 'rf.feature_importances_', 'mean decrease in Gini impurity, averaged over trees', 'Gini impurity sarivu, trees mela average'],
  ['#d97706', R`\text{PI}(j) = \text{acc} - \text{acc}_{\pi(j)}`, 'permutation_importance(rf, Xte, yte)', 'accuracy lost when column j is shuffled', 'column j shuffle panna izhakkura accuracy'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of Random Forest is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the algorithm with the Python that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, algorithm-oda ovvoru piece-ayum adha pannura Python-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Two ways to write it.</b> From scratch: a loop that draws bootstrap rows and fits <code>DecisionTreeClassifier(max_features=m)</code> on them, then a vote. With the library: <code>RandomForestClassifier(n_estimators=200, max_features="sqrt", oob_score=True)</code> does the same loop (in parallel with <code>n_jobs=-1</code>) and also keeps OOB predictions and importances for you.', '<b>Rendu vazhi.</b> Scratch-la: bootstrap rows edukkura oru loop, adhula <code>DecisionTreeClassifier(max_features=m)</code> fit, appuram vote. Library-la: <code>RandomForestClassifier(n_estimators=200, max_features="sqrt", oob_score=True)</code> adhe loop-a pannum (<code>n_jobs=-1</code>-oda parallel-aa), OOB predictions, importances-um vechukkum.')}</div>`,
  help: { say: 'The algorithm is three moves repeated B times (bootstrap rows, random features at each split, grow the tree) followed by one combining move (vote or average).',
    formula: [[R`\hat f(x) = \frac{1}{B}\sum_{b=1}^{B} h_b(x)`, L2s('regression: average of the trees', 'regression: trees-oda average')], [R`\hat y(x) = \arg\max_c \sum_b [h_b(x) = c]`, L2s('classification: majority vote', 'classification: majority vote')]],
    steps: [['Bootstrap: n row numbers drawn with replacement.', R`P(\text{row not drawn}) = (1 - \tfrac1n)^n \approx 0.368`], ['m for p = 20 features (classification).', R`\lfloor\sqrt{20}\rfloor = 4`], ['Each split searches only m features.', R`j^* = \arg\min_{j \in F_s} G(j)`], ['Vote of 3 trees (A, R, A).', R`2 \text{ A} : 1 \text{ R} \Rightarrow \text{Approve}`]],
    answer: 'bootstrap → max_features=m inside each tree → many trees → vote/average; oob_score_ and feature_importances_ come for free.',
    tg: { say: 'Algorithm = B thadava repeat aagura moonu moves (bootstrap rows, ovvoru split-layum random features, tree valar), appuram oru combine move (vote illa average).',
      steps: ['Bootstrap: with replacement-aa n row numbers.', 'p = 20 features-ku m (classification).', 'Ovvoru split-um m features-la mattum thedum.', '3 trees-oda vote (A, R, A).'],
      answer: 'bootstrap → ovvoru tree-kullayum max_features=m → niraya trees → vote/average; oob_score_, feature_importances_ free-aa kidaikkum.' } },
  check: { q: 'Which argument turns a bagged tree into a Random Forest tree?', opts: ['<code>max_features="sqrt"</code>', '<code>bootstrap=True</code>', '<code>n_estimators=200</code>'], ans: 0,
    why: 'bootstrap=True and many estimators are already bagging. max_features limits every split to a random subset of features: that is the extra Random Forest step.', hint: 'Which one is about features, not rows?',
    tg: { q: 'Endha argument bagged tree-a Random Forest tree-aa maathudhu?', why: 'bootstrap=True, niraya estimators already bagging dhaan. max_features ovvoru split-ayum features-oda random subset-ku limit pannum: adhu dhaan extra Random Forest step.', hint: 'Edhu rows pathi illa, features pathi?' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">RandomForest(D, B, m)               // D has n rows and p features
 1  for b = 1 … B:                         // B = n_estimators trees
 2      D_b ← n rows drawn from D WITH replacement   // bootstrap sample
 3      grow tree h_b on D_b:
 4          at every node:
 5              F ← m features chosen at random from the p   // NEW every node
 6              pick the best split (lowest weighted Gini) using F only
 7              split, and repeat on both children
 8          stop at pure nodes / max_depth / min_samples_leaf (no pruning)
 9  predict x:  classification → majority vote of h_1(x) … h_B(x)
10              regression     → average of h_1(x) … h_B(x)
11  OOB: row i is tested only on the trees whose D_b does not contain i</pre>`;
const PSEUDO_TG = `<pre class="cb">RandomForest(D, B, m)               // D-la n rows, p features
 1  b = 1 … B-kku:                          // B = n_estimators trees
 2      D_b ← D-la irundhu WITH replacement-aa n rows   // bootstrap sample
 3      D_b-la tree h_b valar:
 4          ovvoru node-layum:
 5              F ← p-la irundhu random-aa m features   // ovvoru node-kkum PUDHUSU
 6              F-a mattum vechu best split (kammi weighted Gini)
 7              split panni, rendu children-layum repeat
 8          pure node / max_depth / min_samples_leaf-la nirutthu (pruning illa)
 9  x predict:  classification → h_1(x) … h_B(x)-oda majority vote
10              regression     → h_1(x) … h_B(x)-oda average
11  OOB: row i, adhoda D_b-la i illaadha trees-la mattum test aagum</pre>`;
const MINI_ROWS = (en = true) => `<table class="t mini"><tr><th>${en ? 'Tree' : 'Tree'}</th><th>${en ? 'Bootstrap rows' : 'Bootstrap rows'}</th><th>${en ? 'Out of bag' : 'Out of bag'}</th><th>${en ? 'Allowed features (m = 2)' : 'Allow aana features (m = 2)'}</th><th>${en ? 'Chosen split' : 'Choose aana split'}</th><th>${en ? 'Kavya' : 'Kavya'}</th></tr>${MINI.map(T_ => `<tr><td><b>${T_.t + 1}</b></td><td>${rowsTxt(T_.rows)}</td><td>${rowsTxt(T_.oob)}</td><td>${T_.feats.map(f => `<span style="color:${FCOL[f]}">${FEATS[f]}</span>`).join(', ')}</td><td style="color:${FCOL[T_.f]}"><b>${FEATS[T_.f]}</b> (${f4(T_.g)})</td><td>${yn(T_.vote)}</td></tr>`).join('')}</table>`;
const OOB_ROWS = (en = true) => `<table class="t mini"><tr><th>${en ? 'Row' : 'Row'}</th><th>${en ? 'OOB in trees' : 'OOB trees'}</th><th>${en ? 'Their votes' : 'Avanga votes'}</th><th>${en ? 'OOB prediction' : 'OOB prediction'}</th><th>${en ? 'Truth' : 'Unmai'}</th><th></th></tr>${OOBP.map(o => `<tr class="${o.ok ? '' : 'cur'}"><td><b>${NAMES[o.i]}</b></td><td>${o.vs.map(v => v.t + 1).join(', ')}</td><td>${o.vs.map(v => v.v ? 'A' : 'R').join(', ')}</td><td>${yn(o.pred)}</td><td>${yn(LY[o.i])}</td><td>${o.ok ? '✓' : '<b style="color:var(--red)">✗</b>'}</td></tr>`).join('')}</table>`;
const MDI_TREE = `<div style="text-align:center;font-size:.9em"><div style="display:inline-block;border:2px solid ${FCOL[1]};border-radius:9px;padding:4px 10px;background:#fff"><b style="color:${FCOL[1]}">Credit?</b> · 10 · [5 A, 5 R] · G = 0.5</div>
  <div style="display:flex;justify-content:center;gap:30px;margin-top:8px"><div><div class="stepinfo">Good</div><div style="display:inline-block;border:2px solid ${FCOL[3]};border-radius:9px;padding:4px 8px;background:#fff"><b style="color:${FCOL[3]}">House?</b> · 5 · [4, 1] · G = 0.32</div><div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><span class="stepinfo">Yes: [3, 0] G = 0</span><span class="stepinfo">No: [1, 1] G = 0.5</span></div></div>
  <div><div class="stepinfo">Bad</div><div style="display:inline-block;border:2px solid ${FCOL[0]};border-radius:9px;padding:4px 8px;background:#fff"><b style="color:${FCOL[0]}">Income?</b> · 5 · [1, 4] · G = 0.32</div><div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><span class="stepinfo">High: [1, 1] G = 0.5</span><span class="stepinfo">Low: [0, 3] G = 0</span></div></div></div></div>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The loan data, and the words of this topic', b: `
    <p class="big">Our worked example: <b>8 past applicants A … H</b>, <b>p = 4 features</b> (each a yes/no document) and the bank's decision. Kavya is the new applicant.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${LOAN_TABLE(true)}</div>
    <div class="glossary">
      <div><b>Bootstrap sample D<sub>b</sub></b>n rows drawn from the n rows <b>with replacement</b>: some rows twice, some not at all.</div>
      <div><b>Out-of-bag (OOB) rows</b>The rows a tree never saw. About 36.8% of the rows for each tree.</div>
      <div><b>p, m (max_features)</b>p = number of features; m = how many random features one split may look at.</div>
      <div><b>Feature subset F</b>The m features drawn at random, <b>fresh at every split</b>.</div>
      <div><b>Correlation ρ</b>How alike two trees' predictions are (1 = identical, 0 = unrelated).</div>
      <div><b>Majority vote / average</b>How the B trees are combined (classification / regression).</div>
      <div><b>n_estimators B</b>Number of trees in the forest.</div>
      <div><b>MDI importance</b>Mean decrease in Gini impurity: how much a feature's splits clean the nodes.</div>
      <div><b>Permutation importance</b>Accuracy lost when one feature column is shuffled.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> grow a 3-tree forest on this table by hand (bootstrap, random features, Gini), let it vote on Kavya, find its OOB error and its feature importances; then do the same at full size with scikit-learn.</div>`,
    tb: `
    <p class="big">Namma worked example: <b>8 pazhaya applicants A … H</b>, <b>p = 4 features</b> (ovvonnum yes/no document), bank-oda mudivu. Kavya pudhu applicant.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${LOAN_TABLE(false)}</div>
    <div class="glossary">
      <div><b>Bootstrap sample D<sub>b</sub></b>n rows-la irundhu <b>with replacement</b>-aa edutha n rows: sila rows rendu thadava, sila rows varave varaadhu.</div>
      <div><b>Out-of-bag (OOB) rows</b>Oru tree paakkave paakkaadha rows. Ovvoru tree-kkum kittatthatta 36.8% rows.</div>
      <div><b>p, m (max_features)</b>p = features ennikkai; m = oru split evlo random features paakkalaam.</div>
      <div><b>Feature subset F</b>Random-aa edutha m features, <b>ovvoru split-kkum pudhusaa</b>.</div>
      <div><b>Correlation ρ</b>Rendu trees-oda predictions evlo ore maadhiri (1 = same, 0 = sambandham illa).</div>
      <div><b>Majority vote / average</b>B trees-a combine panra vazhi (classification / regression).</div>
      <div><b>n_estimators B</b>Forest-la trees ennikkai.</div>
      <div><b>MDI importance</b>Gini impurity sarivu: oru feature-oda splits nodes-a evlo clean pannudhu.</div>
      <div><b>Permutation importance</b>Oru feature column-a shuffle panna izhakkura accuracy.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> indha table-la 3-tree forest-a kaila valarkkanum (bootstrap, random features, Gini), Kavya-ku vote poda vekkanum, adhoda OOB error, feature importances kandupidikkanum; appuram full size-la scikit-learn-oda adhe pannanum.</div>`,
    help: { say: 'Four yes/no features, eight labelled rows. The Gini index of the whole table tells how mixed the decisions are before any split.',
      words: [['Gini index', L2s('chance that two rows picked at random have different labels (Topic 17)', 'random-aa edukkura rendu rows vera vera label-aa irukka chance (Topic 17)')], ['p', L2s('number of features (here 4)', 'features ennikkai (inga 4)')], ['m', L2s('features allowed per split (here 2)', 'oru split-ku allow aagura features (inga 2)')]],
      symbols: [[T('n'), L2s('number of training rows', 'training rows ennikkai'), '8'], [T('p'), L2s('number of features', 'features ennikkai'), '4'], [T('m'), L2s('features per split', 'split-ku features'), R`\lfloor\sqrt4\rfloor = 2`], [T('B'), L2s('number of trees', 'trees ennikkai'), '3 (by hand)']],
      formula: [[R`G = 1 - \sum_c p_c^2`, L2s('Gini index of a node', 'oru node-oda Gini index')]],
      steps: [['Approve vs reject in the table.', R`5 \text{ A},\ 3 \text{ R}`], ['Gini of the whole table.', R`G = 1 - (\tfrac58)^2 - (\tfrac38)^2 = 1 - \tfrac{25 + 9}{64} = \tfrac{30}{64} = 0.46875`], ['Features per split for classification.', R`m = \lfloor\sqrt{p}\rfloor = \lfloor\sqrt{4}\rfloor = 2`], ['Number of different 2-feature subsets.', R`\binom{4}{2} = 6`]],
      answer: 'n = 8, p = 4, m = 2, G(root) = 0.46875, 6 possible feature pairs.',
      tg: { say: 'Naalu yes/no features, ettu label irukura rows. Mottha table-oda Gini, split-ku munnaadi decisions evlo mix-aa irukku nu sollum.',
        steps: ['Table-la approve vs reject.', 'Mottha table-oda Gini.', 'Classification-ku split-ku features.', 'Vera vera 2-feature subsets ennikkai.'],
        answer: 'n = 8, p = 4, m = 2, G(root) = 0.46875, 6 possible feature pairs.' } },
    check: { q: 'A classification data set has p = 16 features. What is the usual m (max_features) for a Random Forest?', opts: ['4', '16', '5'], ans: 0,
      why: 'For classification the rule of thumb is m = √p = √16 = 4 (scikit-learn: max_features="sqrt"). m = 16 would be plain bagging; p/3 ≈ 5 is the regression rule.', hint: 'Square root of p.',
      tg: { q: 'Oru classification data set-la p = 16 features. Random Forest-ku usual m (max_features) enna?', why: 'Classification-ku rule of thumb m = √p = √16 = 4 (scikit-learn: max_features="sqrt"). m = 16 na plain bagging; p/3 ≈ 5 regression rule.', hint: 'p-oda square root.' } } },

  { k: 'New word', t: 'Random Forest = bagging + a random feature subset at every split', b: `
    ${wordBox('Random Forest', 'Grow many deep trees. Each tree learns from its own random pile of rows (bootstrap), and at every question it may choose only among m randomly picked features. Then all trees vote.', `${T(R`h_b \text{ grown on } D_b,\ \text{split at each node uses } F \subset \{1, \ldots, p\},\ |F| = m`)}; ${T(R`\hat y = \text{mode}\{h_1(x), \ldots, h_B(x)\}`)}.`, 'Bagging already lowers variance by averaging. The random feature subsets make the trees <b>less alike</b> (smaller ρ), so the average cancels more of their errors. m = p gives back plain bagging.', { plain: 'Niraya deep trees valarunga. Ovvoru tree-um thannoda random rows kuviyal-la (bootstrap) kathukkum; ovvoru question-layum random-aa edutha m features-la mattum choose pannalaam. Appuram ella trees-um vote podum.', ml: 'Bagging already average panni variance-a korakkum. Random feature subsets trees-a <b>kammi ore maadhiri</b> aakkum (chinna ρ), so average innum adhiga errors-a cancel pannum. m = p na thirumba plain bagging.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the trees. First 3 bagged trees (all 4 features allowed), then 3 Random Forest trees (only 2 random features each). <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> trees. Modhalla 3 bagged trees (4 features-um allow), appuram 3 Random Forest trees (ovvonnukkum 2 random features mattum). <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="decorrelate"></div>`,
    help: { say: 'With every feature allowed, all three bagged trees start with Credit, because Credit is the strongest feature in every bootstrap sample. With only two random features per split, two of the three trees never see Credit and learn other rules.',
      words: [['Decorrelate', L2s('make the trees less alike, so their errors fall in different places', 'trees-a kammi ore maadhiri aakku, appo avanga errors vera vera idathula vizhum')], ['Stump', L2s('a tree with just one split (used here to keep the hand work short)', 'oru split mattum irukura tree (kai vela kammiyaa irukka inga use pannrom)')]],
      steps: [['Full table, weighted Gini of each feature.', R`\text{Credit } 0.1875 < \text{House } 0.3 < \text{Salaried } 0.367 < \text{Income } 0.4375`], ['Bagged trees (all 4 features): root of each.', R`\text{Credit},\ \text{Credit},\ \text{Credit}`], ['RF trees (m = 2): allowed features and root.', R`\{I, C\} \to C,\quad \{S, H\} \to H,\quad \{I, S\} \to S`], ['Votes on Kavya.', R`\text{bagging } 0 \text{ A} : 3 \text{ R},\qquad \text{RF } 2 \text{ A} : 1 \text{ R}`]],
      answer: 'Bagging: 3 identical Credit stumps (Reject). Random Forest: Credit, House, Salaried stumps, vote 2 : 1 Approve.',
      tg: { say: 'Ella features-um allow-na, moonu bagged trees-um Credit-la start aagum, yenna ovvoru bootstrap sample-layum Credit dhaan strongest. Split-ku rendu random features mattum-na, moonu trees-la rendu Credit-a paakkave paakkaadhu, vera rules kathukkum.',
        steps: ['Mottha table, ovvoru feature-oda weighted Gini.', 'Bagged trees (4 features-um): ovvonnoda root.', 'RF trees (m = 2): allow aana features, root.', 'Kavya-ku votes.'],
        answer: 'Bagging: 3 same Credit stumps (Reject). Random Forest: Credit, House, Salaried stumps, vote 2 : 1 Approve.' } },
    check: { q: 'What does a Random Forest with m = p (every feature allowed at every split) become?', opts: [['Plain bagging of trees', 'Plain bagging of trees'], ['A single decision tree', 'Oru single decision tree'], ['Extra Trees', 'Extra Trees']], ans: 0,
      why: 'If every split may use every feature, the only randomness left is the bootstrap sample: that is exactly bagged trees (Topic 29).', hint: 'Which random step disappears when m = p?',
      tg: { q: 'm = p (ovvoru split-layum ella features-um allow) Random Forest enna aagum?', why: 'Ovvoru split-um ella features-ayum use pannalaam-na, meedhi irukura randomness bootstrap sample mattum: adhu sariyaa bagged trees (Topic 29).', hint: 'm = p aana endha random step kaanaama pogum?' } } },

  { k: 'Theory', t: 'Why random features help: the variance of an average', b: `
    <div class="fbox big">${T(R`\text{Var}\Big(\frac1B\sum_{b=1}^{B} h_b(x)\Big) = \rho\,\sigma^2 + \frac{1-\rho}{B}\,\sigma^2`)}</div>
    <p>(Topic 28.) σ² = variance of one tree, ρ = correlation between two trees, B = number of trees. More trees kill only the <b>second</b> term. The first term ρσ² stays however many trees we add, so the only way to lower it is to <b>lower ρ</b>: that is what the random feature subsets do. The price: each tree sees less, so σ² of a single tree grows a little.</p>
    <table class="t"><tr><th>B = 100, σ² = 1</th><th>ρ</th><th>ρσ²</th><th>(1−ρ)σ²/B</th><th>Var of the vote</th></tr>
      <tr><td>One tree</td><td>—</td><td>—</td><td>—</td><td>1</td></tr>
      <tr><td>Bagging (one strong feature: trees alike)</td><td>0.8</td><td>0.8</td><td>0.002</td><td><b>0.802</b></td></tr>
      <tr class="cur"><td>Random Forest (m = √p)</td><td>0.3</td><td>0.3</td><td>0.007</td><td><b>0.307</b></td></tr></table>
    <p><b>Real evidence</b> (scikit-learn, 20 features, 200 trees, Example 3 data): with all features (bagging) <b>197 of 200</b> trees split first on the same feature x17. With m = 4, x17 is the first split of only <b>42</b> trees; the rest start with x4 (32), x2 (29), x8 (26), x9 (19), …</p>`,
    tb: `
    <div class="fbox big">${T(R`\text{Var}\Big(\frac1B\sum_{b=1}^{B} h_b(x)\Big) = \rho\,\sigma^2 + \frac{1-\rho}{B}\,\sigma^2`)}</div>
    <p>(Topic 28.) σ² = oru tree-oda variance, ρ = rendu trees naduvula correlation, B = trees ennikkai. Adhiga trees <b>rendaavadhu</b> term-a mattum kollum. First term ρσ² evlo trees serthaalum appadiye irukkum, so adha korakka ore vazhi <b>ρ-a korakkuradhu</b>: random feature subsets pannuradhu adhe dhaan. Vilai: ovvoru tree-um kammiyaa paakkudhu, so oru tree-oda σ² konjam yerum.</p>
    <table class="t"><tr><th>B = 100, σ² = 1</th><th>ρ</th><th>ρσ²</th><th>(1−ρ)σ²/B</th><th>Vote-oda Var</th></tr>
      <tr><td>Oru tree</td><td>—</td><td>—</td><td>—</td><td>1</td></tr>
      <tr><td>Bagging (oru strong feature: trees ore maadhiri)</td><td>0.8</td><td>0.8</td><td>0.002</td><td><b>0.802</b></td></tr>
      <tr class="cur"><td>Random Forest (m = √p)</td><td>0.3</td><td>0.3</td><td>0.007</td><td><b>0.307</b></td></tr></table>
    <p><b>Real evidence</b> (scikit-learn, 20 features, 200 trees, Example 3 data): ella features-oda (bagging) <b>200-la 197</b> trees modhalla ore feature x17-la split aagudhu. m = 4-la, x17 <b>42</b> trees-ku mattum first split; meedhi x4 (32), x2 (29), x8 (26), x9 (19), …-la start aagudhu.</p>`,
    derive: { title: 'Where ρσ² + (1 − ρ)σ²/B comes from', steps: [
      ['Each tree has the same variance and every pair the same correlation.', R`\text{Var}(h_b) = \sigma^2,\quad \text{Cov}(h_b, h_c) = \rho\sigma^2\ (b \ne c)`],
      ['Variance of a sum = sum of all variances and covariances.', R`\text{Var}\Big(\sum_b h_b\Big) = B\sigma^2 + B(B-1)\rho\sigma^2`],
      ['Divide by B² for the average.', R`\text{Var}(\bar h) = \frac{\sigma^2}{B} + \frac{B-1}{B}\rho\sigma^2`],
      ['Rearrange.', R`= \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`],
      ['Let B grow without limit: only the correlated part is left.', R`B \to \infty:\ \text{Var}(\bar h) \to \rho\sigma^2`]],
      tg: { title: 'ρσ² + (1 − ρ)σ²/B enga irundhu varudhu', steps: [
        'Ovvoru tree-kkum ore variance, ovvoru jodi-kkum ore correlation.',
        'Sum-oda variance = ella variances, covariances-oda sum.',
        'Average-ku B²-aal divide.',
        'Rearrange pannunga.',
        'B-a alavillaama valarthaa: correlated part mattum meedhi.'] } },
    help: { say: 'Averaging many trees removes the part of their errors that is independent, but not the part they share. Random features make them share less.',
      symbols: [[T(R`\sigma^2`), L2s('variance of one tree\'s prediction', 'oru tree prediction-oda variance'), '1 (units)'], [T(R`\rho`), L2s('correlation between two trees', 'rendu trees naduvula correlation'), '0.8 bagging, 0.3 RF'], [T('B'), L2s('number of trees', 'trees ennikkai'), '100']],
      steps: [['Bagging, ρ = 0.8, B = 100.', R`0.8 \times 1 + \frac{0.2}{100} = 0.802`], ['Random Forest, ρ = 0.3, B = 100.', R`0.3 + \frac{0.7}{100} = 0.307`], ['Bagging with B = 10 000 trees still cannot beat it.', R`0.8 + \frac{0.2}{10^4} = 0.80002`], ['RF even if a single tree is worse (σ² = 1.2).', R`0.3 \times 1.2 + \frac{0.7 \times 1.2}{100} = 0.3684`]],
      answer: 'Var drops from 0.802 (bagging) to 0.307 (RF); even with σ² = 1.2 per tree RF gives 0.368.',
      tg: { say: 'Niraya trees-a average panna avanga errors-la independent part pogum, aana share pannura part pogaadhu. Random features avanga kammiyaa share panna vekkum.',
        steps: ['Bagging, ρ = 0.8, B = 100.', 'Random Forest, ρ = 0.3, B = 100.', '10 000 trees-oda bagging-um idha beat panna mudiyaadhu.', 'Oru tree mosamaa irundhaalum (σ² = 1.2) RF.'],
        answer: 'Var 0.802 (bagging)-la irundhu 0.307 (RF)-ku kurayum; tree-ku σ² = 1.2 irundhaalum RF 0.368.' } },
    check: { q: 'σ² = 4, ρ = 0.5. What is the variance of the vote of infinitely many trees?', opts: ['2', '0', '4'], ans: 0,
      why: 'As B → ∞ the second term vanishes and Var → ρσ² = 0.5 × 4 = 2. More trees can never go below it; only a smaller ρ can.', hint: 'Which term survives when B is huge?',
      tg: { q: 'σ² = 4, ρ = 0.5. Alavillaa trees-oda vote-oda variance enna?', why: 'B → ∞ aana rendaavadhu term poidum, Var → ρσ² = 0.5 × 4 = 2. Adhiga trees adhukku keezha poga mudiyaadhu; chinna ρ mattum mudiyum.', hint: 'B romba periyadhaa irundhaa endha term thappikkum?' } } },

  { k: 'Worked example', t: 'One strong feature dominates every bagged tree', b: `
    <p>Weighted Gini of each split on the <b>whole</b> table (root G = 0.46875):</p>
    ${SPLIT_ROWS([0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3], true)}
    <p><b>Credit</b> wins clearly. Now take the three bootstrap samples of our mini forest and allow <b>all 4</b> features (bagging): ${MINI.map(T_ => `tree ${T_.t + 1} (${rowsTxt(T_.rows)}) → <b style="color:${FCOL[T_.all]}">${FEATS[T_.all]}</b>`).join('; ')}. Three trees, one opinion.</p>
    <div class="remember"><b>How often can a tree use Credit at the root when m = 2?</b> There are ${T(R`\binom42 = 6`)} equally likely pairs, and 3 of them contain Credit: ${T(R`P = \tfrac36 = \tfrac{m}{p} = 0.5`)}. Half the roots must be found without Credit. With p = 20 and m = 4 the chance is only ${T(R`\tfrac{4}{20} = 0.2`)}, which matches the 42 of 200 trees we measured (0.21).</div>`,
    tb: `
    <p><b>Mottha</b> table-la ovvoru split-oda weighted Gini (root G = 0.46875):</p>
    ${SPLIT_ROWS([0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3], false)}
    <p><b>Credit</b> thelivaa jeyikkudhu. Ippo namma mini forest-oda moonu bootstrap samples-a eduthu <b>4 features-ayum</b> allow pannunga (bagging): ${MINI.map(T_ => `tree ${T_.t + 1} (${rowsTxt(T_.rows)}) → <b style="color:${FCOL[T_.all]}">${FEATS[T_.all]}</b>`).join('; ')}. Moonu trees, ore opinion.</p>
    <div class="remember"><b>m = 2-na oru tree root-la evlo thadava Credit use pannalaam?</b> ${T(R`\binom42 = 6`)} equal chance pairs, adhula 3-la Credit irukku: ${T(R`P = \tfrac36 = \tfrac{m}{p} = 0.5`)}. Paadhi roots Credit illaama kandupidikkanum. p = 20, m = 4-na chance ${T(R`\tfrac{4}{20} = 0.2`)} mattum; naama measure panna 200-la 42 trees (0.21)-oda match aagudhu.</div>`,
    help: { say: 'Compute the weighted Gini of each of the four splits. The smallest one wins. Credit has a pure Good side, so it is far ahead, and the bootstrap does not change that.',
      formula: [[R`G_{\text{split}} = \frac{n_L}{n}G_L + \frac{n_R}{n}G_R`, L2s('weighted Gini after a split (smaller is better)', 'split-ku appuram weighted Gini (kammi = nalladhu)')], [R`P(j \in F) = \frac{\binom{p-1}{m-1}}{\binom{p}{m}} = \frac{m}{p}`, L2s('chance that a given feature is in the random subset', 'oru feature random subset-la irukka chance')]],
      steps: [['Credit: Good side [4 A, 0 R], Bad side [1 A, 3 R].', R`G_{\text{Bad}} = 1 - (\tfrac14)^2 - (\tfrac34)^2 = 0.375`], ['Weighted.', R`\tfrac48 \times 0 + \tfrac48 \times 0.375 = 0.1875`], ['House: Yes [3, 0], No [2, 3].', R`\tfrac38 \times 0 + \tfrac58 \times 0.48 = 0.3`], ['Salaried: [4, 1] and [1, 2]; Income: [3, 1] and [2, 2].', R`\tfrac58(0.32) + \tfrac38(0.444) = 0.367,\quad \tfrac48(0.375) + \tfrac48(0.5) = 0.4375`], ['Chance that Credit is allowed at a split, m = 2.', R`\frac{\binom31}{\binom42} = \frac36 = 0.5`]],
      answer: 'Credit 0.1875 is best on the full table and in every bootstrap sample; with m = 2 it is available at only half of the splits.',
      tg: { say: 'Naalu splits-oda weighted Gini kandupidinga. Kammiyaanadhu jeyikkum. Credit-oda Good side pure, so romba munnaadi irukku; bootstrap adha maathaadhu.',
        steps: ['Credit: Good side [4 A, 0 R], Bad side [1 A, 3 R].', 'Weighted.', 'House: Yes [3, 0], No [2, 3].', 'Salaried: [4, 1], [1, 2]; Income: [3, 1], [2, 2].', 'm = 2-na split-la Credit allow aaga chance.'],
        answer: 'Credit 0.1875 mottha table-layum ovvoru bootstrap sample-layum best; m = 2-la paadhi splits-la mattum kidaikkum.' } },
    check: { q: 'p = 10 features and m = 3. What is the chance that the strongest feature is allowed at a given split?', opts: ['0.3', '0.1', '0.5'], ans: 0,
      why: 'A given feature is in a random m-subset with probability m/p = 3/10 = 0.3. So 70% of the splits must be made without it.', hint: 'Use m / p.',
      tg: { q: 'p = 10 features, m = 3. Oru split-la strongest feature allow aaga chance enna?', why: 'Oru feature random m-subset-la irukka probability m/p = 3/10 = 0.3. So 70% splits adhu illaama nadakkanum.', hint: 'm / p use pannunga.' } } },

  { k: 'The algorithm', t: 'Random Forest, step by step', b: `
    ${PSEUDO_EN}
    <table class="t"><tr><th>Lines</th><th>What they do</th><th>Randomness</th></tr>
      <tr><td>2</td><td>Bootstrap: every tree gets its own n rows (with repeats).</td><td>rows (as in bagging)</td></tr>
      <tr><td>5 – 6</td><td>At <b>each node</b>, only m random features compete for the split.</td><td><b>features (new)</b></td></tr>
      <tr><td>8</td><td>Trees are grown deep and <b>not pruned</b>: each tree has low bias and high variance; the vote removes the variance.</td><td>—</td></tr>
      <tr><td>9 – 10</td><td>Combine: vote (classification) or average (regression).</td><td>—</td></tr>
      <tr><td>11</td><td>OOB rows give a free test score, no separate validation set needed.</td><td>—</td></tr></table>
    <div class="remember">Every tree is independent of the others, so the B trees can be grown <b>at the same time</b> on different CPU cores (<code>n_jobs=-1</code>). Boosting (Topics 31 – 33) cannot do this: each of its trees needs the previous one.</div>`,
    tb: `
    ${PSEUDO_TG}
    <table class="t"><tr><th>Lines</th><th>Enna pannudhu</th><th>Randomness</th></tr>
      <tr><td>2</td><td>Bootstrap: ovvoru tree-kkum thanni n rows (repeats-oda).</td><td>rows (bagging maadhiri)</td></tr>
      <tr><td>5 – 6</td><td><b>Ovvoru node-layum</b>, m random features mattum split-ku potti podum.</td><td><b>features (pudhusu)</b></td></tr>
      <tr><td>8</td><td>Trees deep-aa valarum, <b>prune illa</b>: ovvoru tree-kkum low bias, high variance; vote variance-a thookkum.</td><td>—</td></tr>
      <tr><td>9 – 10</td><td>Combine: vote (classification) illa average (regression).</td><td>—</td></tr>
      <tr><td>11</td><td>OOB rows free test score kudukkum, thani validation set venaam.</td><td>—</td></tr></table>
    <div class="remember">Ovvoru tree-um matha trees-a saarndhu illa, so B trees-a vera vera CPU cores-la <b>ore neraththula</b> valarkkalaam (<code>n_jobs=-1</code>). Boosting (Topics 31 – 33) idha panna mudiyaadhu: adhoda ovvoru tree-kkum munnaadi tree venum.</div>`,
    help: { say: 'Two kinds of randomness: rows (bootstrap, once per tree) and features (a fresh subset at every node). Deep, unpruned trees plus a vote give low bias and low variance together.',
      words: [['Per-node subset', L2s('a new random choice of m features at every node, not one choice per tree', 'ovvoru node-kkum pudhu random m features; tree-ku oru thadava illa')], ['Unpruned', L2s('grown until the leaves are pure (or a size limit)', 'leaves pure aagura varaikkum (illa size limit) valarum')]],
      steps: [['Rows drawn for one tree.', R`n \text{ draws from } \{1, \ldots, n\} \text{ with replacement}`], ['Expected number of distinct rows (n = 8).', R`8\big(1 - (\tfrac78)^8\big) = 8 \times 0.656 = 5.25`], ['Features tried at one node.', R`m = 2 \text{ of } p = 4`], ['Split chosen.', R`j^* = \arg\min_{j \in F} G_{\text{split}}(j)`], ['Combine B = 3 trees.', R`\hat y = \text{mode}(A, R, A) = A`]],
      answer: 'Bootstrap per tree, m random features per node, deep trees, vote; trees are independent so they can be trained in parallel.',
      tg: { say: 'Rendu vagai randomness: rows (bootstrap, tree-ku oru thadava), features (ovvoru node-kkum pudhu subset). Deep, prune pannaadha trees + vote = low bias, low variance rendum.',
        steps: ['Oru tree-ku edukkura rows.', 'Expected distinct rows (n = 8).', 'Oru node-la try pannura features.', 'Choose aana split.', 'B = 3 trees combine.'],
        answer: 'Tree-ku bootstrap, node-ku m random features, deep trees, vote; trees independent so parallel-aa train pannalaam.' } },
    check: { q: 'In a Random Forest, when is the random feature subset drawn?', opts: [['At every node of every tree', 'Ovvoru tree-oda ovvoru node-layum'], ['Once per tree, before growing it', 'Tree-ku oru thadava, valarkkuradhukku munnaadi'], ['Once for the whole forest', 'Mottha forest-ku oru thadava']], ans: 0,
      why: 'Breiman\'s forest draws a fresh subset of m features at every split. (Drawing one subset per tree is called the random subspace method; it is weaker because a tree may miss a good feature everywhere.)', hint: 'Look at line 5 of the pseudocode.',
      tg: { q: 'Random Forest-la random feature subset eppo edukkapadudhu?', why: 'Breiman forest ovvoru split-kkum pudhu m features subset edukkum. (Tree-ku oru subset na random subspace method; adhu weak, yenna oru tree nalla feature-a ella idathulayum miss pannalaam.)', hint: 'Pseudocode line 5 paarunga.' } } },

  { k: 'Settings', t: 'Choosing m, n_estimators, max_depth and min_samples_leaf', b: `
    <table class="t"><tr><th>Setting (scikit-learn)</th><th>Rule of thumb</th><th>Small value</th><th>Large value</th></tr>
      <tr><td><b>max_features</b> = m</td><td>classification ${T(R`\lfloor\sqrt p\rfloor`)} (<code>"sqrt"</code>, the default); regression ${T(R`\lfloor p/3 \rfloor`)} (Breiman). Note: <code>RandomForestRegressor</code>'s default is 1.0 = all features.</td><td>trees very different but weak (high bias)</td><td>trees strong but alike (high ρ); m = p is bagging</td></tr>
      <tr><td><b>n_estimators</b> = B</td><td>100 – 500; stop when the OOB error is flat</td><td>noisy, unstable vote</td><td><b>never overfits</b>; only costs time and memory</td></tr>
      <tr><td><b>max_depth</b></td><td>None (grow fully) is usual</td><td>trees too simple (bias)</td><td>full trees; the vote handles the variance</td></tr>
      <tr><td><b>min_samples_leaf</b></td><td>1 for classification, about 5 for regression</td><td>very deep trees, big model</td><td>smoother trees, smaller model</td></tr>
      <tr><td><b>bootstrap, oob_score</b></td><td>True, True</td><td colspan="2">oob_score=True gives a free test estimate (needs bootstrap=True)</td></tr>
      <tr><td><b>n_jobs, random_state</b></td><td>-1, a fixed number</td><td colspan="2">use all CPU cores; same forest every run</td></tr></table>
    <div class="remember">Random Forest needs <b>little tuning</b>: the defaults are usually within 1 – 2% of the best. On our 20-feature data the OOB accuracy is 0.828 at m = 1, <b>0.849 – 0.852 at m = 4 – 5</b> (√20 ≈ 4.5), and 0.841 at m = 20 (bagging). Tune m first, then make B large enough.</div>`,
    tb: `
    <table class="t"><tr><th>Setting (scikit-learn)</th><th>Rule of thumb</th><th>Chinna value</th><th>Periya value</th></tr>
      <tr><td><b>max_features</b> = m</td><td>classification ${T(R`\lfloor\sqrt p\rfloor`)} (<code>"sqrt"</code>, default); regression ${T(R`\lfloor p/3 \rfloor`)} (Breiman). Note: <code>RandomForestRegressor</code> default 1.0 = ella features.</td><td>trees romba vera vera, aana weak (high bias)</td><td>trees strong, aana ore maadhiri (high ρ); m = p na bagging</td></tr>
      <tr><td><b>n_estimators</b> = B</td><td>100 – 500; OOB error flat aanaa nirutthunga</td><td>noisy, unstable vote</td><td><b>overfit aagave aagaadhu</b>; time, memory mattum selavu</td></tr>
      <tr><td><b>max_depth</b></td><td>None (full-aa valar) usual</td><td>trees romba simple (bias)</td><td>full trees; vote variance-a paathukkum</td></tr>
      <tr><td><b>min_samples_leaf</b></td><td>classification-ku 1, regression-ku kittatthatta 5</td><td>romba deep trees, periya model</td><td>smooth trees, chinna model</td></tr>
      <tr><td><b>bootstrap, oob_score</b></td><td>True, True</td><td colspan="2">oob_score=True free test estimate kudukkum (bootstrap=True venum)</td></tr>
      <tr><td><b>n_jobs, random_state</b></td><td>-1, oru fixed number</td><td colspan="2">ella CPU cores-um use; ovvoru run-layum ore forest</td></tr></table>
    <div class="remember">Random Forest-ku <b>kammi tuning</b> podhum: defaults perumbaalum best-oda 1 – 2%-kulla irukkum. Namma 20-feature data-la OOB accuracy m = 1-la 0.828, <b>m = 4 – 5-la 0.849 – 0.852</b> (√20 ≈ 4.5), m = 20 (bagging)-la 0.841. Modhalla m tune pannunga, appuram B-a podhumaana alavu periyadhaa vechunga.</div>`,
    help: { say: 'm controls the trade-off between strong trees and different trees. B only needs to be large enough. Depth and leaf size control how big each tree is.',
      words: [['Strength', L2s('accuracy of one tree on its own', 'oru tree thaniyaa evlo accurate')], ['Plateau', L2s('the flat part of a curve, where more effort gives nothing', 'curve-oda flat part, adhiga muyarchi onnum tharaadhu')]],
      steps: [['Classification, p = 30.', R`\lfloor\sqrt{30}\rfloor = \lfloor 5.48 \rfloor = 5`], ['Regression, p = 12.', R`\lfloor 12/3 \rfloor = 4`], ['Our data p = 20: single-tree accuracy and correlation at m = 1, 4, 20.', R`(0.659, 0.20),\ (0.740, 0.41),\ (0.761, 0.52)`], ['OOB accuracy at m = 1, 4, 20.', R`0.828,\ 0.849,\ 0.841`], ['OOB error vs B at m = 4: 5, 50, 100, 500 trees.', R`0.263,\ 0.149,\ 0.144,\ 0.148`]],
      answer: 'm = √p (class.) or p/3 (reg.); B = 100–500; max_depth=None; min_samples_leaf 1 (class.) / 5 (reg.).',
      tg: { say: 'm strong trees-ku-um vera vera trees-ku-um naduvula balance-a control pannum. B podhumaana alavu periyadhaa irundhaa podhum. Depth, leaf size ovvoru tree-um evlo periyadhu nu control pannum.',
        steps: ['Classification, p = 30.', 'Regression, p = 12.', 'Namma data p = 20: m = 1, 4, 20-la single-tree accuracy, correlation.', 'm = 1, 4, 20-la OOB accuracy.', 'm = 4-la B vs OOB error: 5, 50, 100, 500 trees.'],
        answer: 'm = √p (class.) illa p/3 (reg.); B = 100–500; max_depth=None; min_samples_leaf 1 (class.) / 5 (reg.).' } },
    check: { q: 'You double n_estimators from 300 to 600. What happens to overfitting?', opts: [['Nothing bad: the error stays flat, only training time doubles', 'Onnum mosam illa: error flat-aa irukkum, training time mattum double'], ['The forest overfits more', 'Forest innum adhigamaa overfit aagum'], ['The OOB error doubles', 'OOB error double aagum']], ans: 0,
      why: 'Adding trees only shrinks the (1−ρ)σ²/B term, which is already tiny at B = 300. A forest does not overfit by having more trees; it just costs more time and memory.', hint: 'Which term of the variance formula does B affect?',
      tg: { q: 'n_estimators-a 300-la irundhu 600-ku double pannureenga. Overfitting-ku enna aagum?', why: 'Trees serthaa (1−ρ)σ²/B term mattum kurayum, adhu B = 300-laye romba chinnadhu. Adhiga trees-aala forest overfit aagaadhu; time, memory mattum adhigam.', hint: 'Variance formula-la B endha term-a baadhikkum?' } } },

  { k: 'Worked example · the trees', t: 'A mini forest by hand: 3 trees, 2 random features each', b: `
    <p>Each tree gets a bootstrap sample (8 draws with replacement) and m = 2 random features. To keep the hand work short every tree is a <b>stump</b> (one split); a real forest grows deep trees and draws new features at every node.</p>
    ${MINI_ROWS(true)}
    <div class="pickrow" style="align-items:flex-start">${MINI.map(T_ => `<div><p><b>Tree ${T_.t + 1}</b> · ${rowsTxt(T_.rows)} · ${cTxt(cnt(T_.rows))} · G = ${f4(giniC(cnt(T_.rows)))}</p>${SPLIT_ROWS(T_.rows, T_.feats, true)}</div>`).join('')}</div>
    <div class="remember">Duplicates count: tree 1 has B twice, so B adds 2 to the Approve count. Tree 2 has G three times. With all 4 features, every one of these samples would choose Credit again (previous slide).</div>`,
    tb: `
    <p>Ovvoru tree-kkum oru bootstrap sample (with replacement-aa 8 draws), m = 2 random features. Kai vela kammiyaa irukka ovvoru tree-um oru <b>stump</b> (oru split); real forest deep trees valarthu ovvoru node-layum pudhu features edukkum.</p>
    ${MINI_ROWS(false)}
    <div class="pickrow" style="align-items:flex-start">${MINI.map(T_ => `<div><p><b>Tree ${T_.t + 1}</b> · ${rowsTxt(T_.rows)} · ${cTxt(cnt(T_.rows))} · G = ${f4(giniC(cnt(T_.rows)))}</p>${SPLIT_ROWS(T_.rows, T_.feats, false)}</div>`).join('')}</div>
    <div class="remember">Duplicates-um count aagum: tree 1-la B rendu thadava, so B Approve count-ku 2 serkkum. Tree 2-la G moonu thadava. 4 features-um irundhaa, indha ovvoru sample-um thirumba Credit-a dhaan choose pannum (munnaadi slide).</div>`,
    help: { say: 'For each tree: count Approve and Reject on each side of each allowed feature (duplicates count), compute the weighted Gini, and keep the smaller one.',
      steps: [['Tree 1 (B B C C D F F H), Credit: Good = B B C C [4, 0]; Bad = D F F H [1, 3].', R`\tfrac48(0) + \tfrac48(0.375) = 0.1875`], ['Tree 1, Income: High = B B D [3, 0]; Low = C C F F H [2, 3].', R`\tfrac38(0) + \tfrac58(0.48) = 0.3 \Rightarrow \text{Credit}`], ['Tree 2 (A C E E G G G H), House: Yes = A E E [3, 0]; No = C G G G H [1, 4].', R`\tfrac58 \times 0.32 = 0.2`], ['Tree 2, Salaried: A C H [2, 1]; E E G G G [2, 3].', R`\tfrac38(0.444) + \tfrac58(0.48) = 0.4667 \Rightarrow \text{House}`], ['Tree 3 (A B B E F G G G), Salaried [3, 0] / [1, 4]; Income [3, 3] / [1, 1].', R`0.2 \text{ vs } 0.5 \Rightarrow \text{Salaried}`]],
      answer: 'Tree 1 splits on Credit (0.1875), tree 2 on House (0.2), tree 3 on Salaried (0.2).',
      tg: { say: 'Ovvoru tree-kkum: allow aana ovvoru feature-oda ovvoru side-layum Approve, Reject count pannunga (duplicates count aagum), weighted Gini kandupidichu, kammiyaanadha vechukkonga.',
        steps: ['Tree 1 (B B C C D F F H), Credit: Good = B B C C [4, 0]; Bad = D F F H [1, 3].', 'Tree 1, Income: High = B B D [3, 0]; Low = C C F F H [2, 3].', 'Tree 2 (A C E E G G G H), House: Yes = A E E [3, 0]; No = C G G G H [1, 4].', 'Tree 2, Salaried: A C H [2, 1]; E E G G G [2, 3].', 'Tree 3 (A B B E F G G G), Salaried [3, 0] / [1, 4]; Income [3, 3] / [1, 1].'],
        answer: 'Tree 1 Credit-la (0.1875), tree 2 House-la (0.2), tree 3 Salaried-la (0.2) split aagum.' } },
    check: { q: 'Tree 2 sees A C E E G G G H. How many Reject rows does it have on the House = No side?', opts: ['4', '3', '1'], ans: 0,
      why: 'House = No rows in the sample: C, G, G, G, H. C is Approve; G (three copies) and H are Reject: 4 rejects. Duplicates count every time.', hint: 'Count G three times.',
      tg: { q: 'Tree 2 A C E E G G G H paakkudhu. House = No side-la evlo Reject rows?', why: 'Sample-la House = No rows: C, G, G, G, H. C Approve; G (moonu copies), H Reject: 4 rejects. Duplicates ovvoru thadavaiyum count aagum.', hint: 'G-a moonu thadava ennunga.' } } },

  { k: 'Worked example · the vote', t: 'The forest votes on Kavya', b: `
    <p>${L2s('Kavya: High income, <b>Bad</b> credit, Salaried, owns a House. Each tree sends her down its one split and reads the majority of the leaf she lands in.', 'Kavya: High income, <b>Bad</b> credit, Salaried, sondha House. Ovvoru tree-um ava-la thannoda oru split vazhiya anuppi, ava vizhura leaf-oda majority-a padikkum.')}</p>
    <div class="pickrow" style="justify-content:center">${MINI.map(T_ => stump(L2s(`Tree ${T_.t + 1}`, `Tree ${T_.t + 1}`), T_.f, { sub: `Kavya: ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]} → ${T_.vote ? 'Approve' : 'Reject'}`, bg: T_.vote ? '#e6f4f1' : '#fdecea' })).join('')}</div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b> to watch the whole forest being grown and the vote counted, with every Gini number.', 'Mottha forest valarradhaiyum vote count aagradhaiyum, ovvoru Gini number-oda paakka <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="miniforest"></div>`,
    help: { say: 'Follow Kavya down each stump. Credit = Bad sends her to a Reject leaf; House = Yes and Salaried send her to Approve leaves. Two of three votes win.',
      steps: [['Tree 1: Credit = Bad → leaf D F F H [1 A, 3 R].', R`\text{Reject}`], ['Tree 2: House = Yes → leaf A E E [3 A, 0 R].', R`\text{Approve}`], ['Tree 3: Salaried → leaf A B B [3 A, 0 R].', R`\text{Approve}`], ['Majority vote.', R`2 \text{ A} : 1 \text{ R} \Rightarrow \text{Approve}`], ['Share of trees that say Approve (the forest\'s "probability").', R`\tfrac23 = 0.667`]],
      answer: 'Forest: Approve (2 of 3 votes, 0.667). Bagging with all features: 3 Credit stumps → Reject 3 : 0.',
      tg: { say: 'Kavya-va ovvoru stump vazhiyaavum follow pannunga. Credit = Bad ava-la Reject leaf-ku anuppum; House = Yes, Salaried Approve leaves-ku anuppum. Moonu-la rendu votes jeyikkum.',
        steps: ['Tree 1: Credit = Bad → leaf D F F H [1 A, 3 R].', 'Tree 2: House = Yes → leaf A E E [3 A, 0 R].', 'Tree 3: Salaried → leaf A B B [3 A, 0 R].', 'Majority vote.', 'Approve sollura trees pangu (forest-oda "probability").'],
        answer: 'Forest: Approve (3-la 2 votes, 0.667). Ella features-oda bagging: 3 Credit stumps → Reject 3 : 0.' } },
    check: { q: 'scikit-learn\'s predict_proba for Kavya from this 3-tree forest (pure leaves except tree 1, which gives 1/4 Approve) is the average of the trees\' leaf proportions. What is it for Approve?', opts: ['0.75', '0.667', '0.25'], ans: 0,
      why: 'scikit-learn averages the trees\' class probabilities (soft voting): (1/4 + 1 + 1) / 3 = 2.25 / 3 = 0.75. Counting hard votes gives 2/3 = 0.667; both say Approve.', hint: 'Average 0.25, 1 and 1.',
      tg: { q: 'Indha 3-tree forest-la Kavya-ku scikit-learn predict_proba = trees-oda leaf proportions average (tree 1 thavira ellam pure, adhu 1/4 Approve kudukkum). Approve-ku enna?', why: 'scikit-learn trees-oda class probabilities-a average pannum (soft voting): (1/4 + 1 + 1) / 3 = 2.25 / 3 = 0.75. Hard votes count panna 2/3 = 0.667; rendum Approve.', hint: '0.25, 1, 1-a average pannunga.' } } },

  { k: 'New word', t: 'Out-of-bag (OOB) error: a free test set', b: `
    ${wordBox('Out-of-bag (OOB) error', 'Every tree missed about a third of the rows. Test each row only on the trees that never saw it, take their vote, and count the mistakes. It is like a test set that costs nothing.', `${T(R`P(i \notin D_b) = \big(1 - \tfrac1n\big)^n \xrightarrow{n \to \infty} e^{-1} \approx 0.368`)}; ${T(R`\text{OOB error} = \frac1n\sum_i [\hat y_{\text{OOB}}(x_i) \ne y_i]`)}.`, 'scikit-learn: <code>oob_score=True</code>, then <code>rf.oob_score_</code> (accuracy, or R² for regression). It is close to cross-validation accuracy, without training the forest k times.', { plain: 'Ovvoru tree-um kittatthatta moonla oru pangu rows-a miss pannudhu. Ovvoru row-ayum adha paakkaadha trees-la mattum test panni, avanga vote eduthu, thappugala ennunga. Selave illaadha test set maadhiri.', ml: 'scikit-learn: <code>oob_score=True</code>, appuram <code>rf.oob_score_</code> (accuracy, regression-ku R²). Forest-a k thadava train pannaama, cross-validation accuracy-ku pakkathula irukkum.' })}
    ${OOB_ROWS(true)}
    <p>${L2s(`OOB error of the mini forest = <b>${OOBP.filter(o => !o.ok).length} / 8 = ${f2(OOB_ERR)}</b> (B and H are misclassified). Row D was out of bag for two trees (2 and 3); both said Approve.`, `Mini forest-oda OOB error = <b>${OOBP.filter(o => !o.ok).length} / 8 = ${f2(OOB_ERR)}</b> (B, H thappaa classify aagudhu). Row D rendu trees-ku (2, 3) out of bag; rendum Approve sonnuchu.`)}</p>`,
    derive: { title: 'Why about 36.8% of the rows are out of bag', steps: [
      ['One draw picks a given row i with probability 1/n, so misses it with probability 1 − 1/n.', R`P(\text{miss in one draw}) = 1 - \tfrac1n`],
      ['The n draws are independent.', R`P(i \notin D_b) = \big(1 - \tfrac1n\big)^n`],
      ['For n = 8 (our table):', R`(\tfrac78)^8 = 0.344`],
      ['As n grows (a standard limit):', R`\lim_{n\to\infty}\big(1 - \tfrac1n\big)^n = e^{-1} = 0.368`],
      ['So each tree trains on about 63.2% distinct rows and leaves about 36.8% for testing.', R`1 - 0.368 = 0.632`]],
      tg: { title: 'Yen kittatthatta 36.8% rows out of bag', steps: [
        'Oru draw oru row i-a 1/n probability-la edukkum, so 1 − 1/n probability-la miss pannum.',
        'n draws independent.',
        'n = 8-ku (namma table):',
        'n valara valara (standard limit):',
        'So ovvoru tree-um kittatthatta 63.2% distinct rows-la train aagi 36.8% test-ku vidum.'] } },
    help: { say: 'For each row, find the trees whose bootstrap sample does not contain it, let only those trees vote, and compare with the true label.',
      steps: [['Tree 1 never saw A, E, G; tree 2 never saw B, D, F; tree 3 never saw C, D, H.', R`\text{OOB}_1 = \{A,E,G\},\ \text{OOB}_2 = \{B,D,F\},\ \text{OOB}_3 = \{C,D,H\}`], ['B goes only to tree 2 (House = No → Reject) but B was approved.', R`\hat y_{\text{OOB}}(B) = R \ne A`], ['H goes only to tree 3 (Salaried → Approve) but H was rejected.', R`\hat y_{\text{OOB}}(H) = A \ne R`], ['All other rows are right.', R`\text{OOB error} = \tfrac28 = 0.25`], ['Expected OOB share for n = 8; we got 3 OOB rows per tree.', R`8 \times 0.344 = 2.75 \approx 3`]],
      answer: 'OOB error = 2/8 = 0.25 (OOB accuracy 0.75).',
      tg: { say: 'Ovvoru row-kkum, adhu bootstrap sample-la illaadha trees-a kandupidichu, avanga mattum vote poda vechu, unmaiyaana label-oda compare pannunga.',
        steps: ['Tree 1 A, E, G-a paakkala; tree 2 B, D, F-a paakkala; tree 3 C, D, H-a paakkala.', 'B tree 2-ku mattum pogum (House = No → Reject), aana B approve aanadhu.', 'H tree 3-ku mattum pogum (Salaried → Approve), aana H reject aanadhu.', 'Matha rows ellam sari.', 'n = 8-ku expected OOB pangu; tree-ku 3 OOB rows kidaichudhu.'],
        answer: 'OOB error = 2/8 = 0.25 (OOB accuracy 0.75).' } },
    check: { q: 'n = 10 training rows. What is the chance that a given row is out of bag for one tree?', opts: ['0.349', '0.1', '0.632'], ans: 0,
      why: '(1 − 1/10)^10 = 0.9^10 = 0.349. 0.632 is the chance that it IS in the bootstrap sample (for large n).', hint: 'Compute 0.9 to the power 10.',
      tg: { q: 'n = 10 training rows. Oru row oru tree-ku out of bag aaga chance enna?', why: '(1 − 1/10)^10 = 0.9^10 = 0.349. 0.632 na adhu bootstrap sample-la IRUKKA chance (periya n-ku).', hint: '0.9-oda power 10 kandupidinga.' } } },

  { k: 'New word', t: 'Feature importance: mean decrease in Gini (MDI)', b: `
    ${wordBox('Mean decrease in impurity (MDI, Gini importance)', 'Every split cleans its node a little (the Gini goes down). Add up the cleaning done by all the splits on each feature, weighted by how many rows reach that node, then share it out so the total is 1. Average over the trees.', `${T(R`\Delta_t = \tfrac{N_t}{N}\Big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\Big)`)}, ${T(R`\text{Imp}(j) = \frac{\sum_{t:\,v(t)=j}\Delta_t}{\sum_t \Delta_t}`)}, forest = mean over trees.`, 'scikit-learn: <code>rf.feature_importances_</code>, computed from the training data while the trees are grown. Fast, but it can favour features with many distinct values.', { plain: 'Ovvoru split-um thannoda node-a konjam clean pannum (Gini kurayum). Ovvoru feature-oda ella splits panna cleaning-ayum, andha node-ku evlo rows varudhu nu weight panni add pannunga, mottham 1 aagura maadhiri share pannunga. Trees mela average.', ml: 'scikit-learn: <code>rf.feature_importances_</code>, trees valarum bodhe training data-la kandupidikkum. Fast, aana niraya distinct values irukura features-ku saadhagamaa irukkalaam.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. A tree grown on 10 applicants: Credit at the root, House and Income below. We compute the Gini decrease of each split and turn them into importances.', '<b>Play</b> illa <b>Next step</b> press pannunga. 10 applicants-la valarndha oru tree: root-la Credit, keezha House, Income. Ovvoru split-oda Gini sarivu kandupidichu importances-aa maathrom.')}</p>
    <div class="anim" data-anim="mdi"></div>`,
    help: { say: 'Each split\'s decrease is (share of all rows at the node) × (Gini before − weighted Gini after). Sum per feature and divide by the total.',
      formula: [[R`\Delta_t = \tfrac{N_t}{N}\big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\big)`, L2s('weighted impurity decrease of node t', 'node t-oda weighted impurity sarivu')], [R`\text{Imp}_{\text{forest}}(j) = \frac1B\sum_b \text{Imp}_b(j)`, L2s('forest importance: mean of the trees\' normalised importances', 'forest importance: trees-oda normalised importances mean')]],
      steps: [['Root (10 rows, [5, 5]) on Credit → [4, 1] and [1, 4].', R`\tfrac{10}{10}\big(0.5 - \tfrac5{10}0.32 - \tfrac5{10}0.32\big) = 0.18`], ['Good node (5 rows, [4, 1]) on House → [3, 0] and [1, 1].', R`\tfrac5{10}\big(0.32 - \tfrac35 \cdot 0 - \tfrac25 \cdot 0.5\big) = 0.5 \times 0.12 = 0.06`], ['Bad node (5 rows, [1, 4]) on Income → [1, 1] and [0, 3].', R`\tfrac5{10}\big(0.32 - \tfrac25 \cdot 0.5 - \tfrac35 \cdot 0\big) = 0.06`], ['Total decrease.', R`0.18 + 0.06 + 0.06 = 0.30`], ['Normalise.', R`\text{Credit } \tfrac{0.18}{0.30} = 0.6,\ \text{House } 0.2,\ \text{Income } 0.2,\ \text{Salaried } 0`]],
      answer: 'Credit 0.6, House 0.2, Income 0.2, Salaried 0.',
      tg: { say: 'Ovvoru split-oda sarivu = (node-la irukura rows pangu) × (munnaadi Gini − appuram weighted Gini). Feature-padi add panni mottham-aal divide pannunga.',
        steps: ['Root (10 rows, [5, 5]) Credit-la → [4, 1], [1, 4].', 'Good node (5 rows, [4, 1]) House-la → [3, 0], [1, 1].', 'Bad node (5 rows, [1, 4]) Income-la → [1, 1], [0, 3].', 'Mottha sarivu.', 'Normalise.'],
        answer: 'Credit 0.6, House 0.2, Income 0.2, Salaried 0.' } },
    check: { q: 'Three trees give Credit the importances 0.6, 0.2 and 0.7. What is the forest\'s importance of Credit?', opts: ['0.5', '1.5', '0.7'], ans: 0,
      why: 'The forest importance is the mean of the trees\' normalised importances: (0.6 + 0.2 + 0.7) / 3 = 1.5 / 3 = 0.5.', hint: 'Average, do not add.',
      tg: { q: 'Moonu trees Credit-ku 0.6, 0.2, 0.7 importances kudukkudhu. Forest-la Credit importance enna?', why: 'Forest importance = trees-oda normalised importances mean: (0.6 + 0.2 + 0.7) / 3 = 1.5 / 3 = 0.5.', hint: 'Average pannunga, add illa.' } } },

  { k: 'New word', t: 'Permutation importance, and the bias of MDI', b: `
    ${wordBox('Permutation importance', 'Shuffle one column so its link with the answer is broken, keep everything else, and measure how much worse the forest becomes. A feature the forest really uses causes a big drop; a useless one causes none.', `${T(R`\text{PI}(j) = \text{score}(X) - \frac1K\sum_{k=1}^{K}\text{score}(X^{\pi_k(j)})`)} (K shuffles of column j, on test or OOB data).`, 'scikit-learn: <code>permutation_importance(rf, X_test, y_test, n_repeats=10)</code>. Slower than MDI (one prediction pass per shuffle) but measured on <b>unseen</b> data and not fooled by many-valued features.', { plain: 'Oru column-a shuffle panni adhukkum answer-kkum irukura link-a odainga, matha ellam appadiye; forest evlo mosamaagudhu nu alanga. Forest unmaiyaave use pannura feature periya drop kudukkum; use illaadhadhu onnum kudukkaadhu.', ml: 'scikit-learn: <code>permutation_importance(rf, X_test, y_test, n_repeats=10)</code>. MDI-a vida slow (shuffle-ku oru prediction pass), aana <b>paakkaadha</b> data-la measure aagum, niraya values irukura features-aal ematthapadaadhu.' })}
    <p><b>Crop yield, 400 farms in Tamil Nadu</b> (Example 5): <code>farm_id</code> is a unique number per farm, pure noise with 400 different values; <code>pump</code> is a 0/1 noise column.</p>
    <table class="t mini"><tr><th>${L2s('Feature', 'Feature')}</th>${CROP.names.map(n => `<th>${n}</th>`).join('')}</tr><tr><td>MDI</td>${CROP.mdi.map(v => `<td>${f3(v)}</td>`).join('')}</tr><tr><td>${L2s('Permutation (drop in R²)', 'Permutation (R² drop)')}</td>${CROP.perm.map(v => `<td>${f3(v)}</td>`).join('')}</tr></table>
    <p>${L2s('MDI gives the meaningless <b>farm_id 0.072</b>, eight times the 0/1 noise column (0.009) and close to soil pH: with 400 values, a deep tree can always find some cut that separates a few farms in the training data. On test data that cut is useless, and the permutation importance shows it: <b>0.000</b>.', 'MDI artham illaadha <b>farm_id-ku 0.072</b> kudukkudhu, 0/1 noise column (0.009)-oda ettu madangu, soil pH pakkathula: 400 values-oda, deep tree training data-la sila farms-a pirikkura edhaavadhu cut-a eppovum kandupidikkum. Test data-la andha cut use illa, permutation importance adha kaattudhu: <b>0.000</b>.')}</p>`,
    help: { say: 'Permutation importance asks a direct question: if this column were random, how much worse would the predictions on new data be?',
      words: [['High-cardinality feature', L2s('a feature with very many distinct values (IDs, pincodes, exact amounts)', 'romba distinct values irukura feature (IDs, pincodes, exact amounts)')], ['Shuffle (permute)', L2s('re-order one column at random, so each row gets another row\'s value', 'oru column-a random-aa re-order pannu, ovvoru row-kkum vera row-oda value kidaikkum')]],
      steps: [['Score the forest on the test set.', R`R^2 = 0.747`], ['Shuffle rainfall, score again (mean of 10 shuffles).', R`0.747 - 0.932 = -0.185`], ['Rainfall importance.', R`\text{PI} = 0.747 - (-0.185) = 0.932`], ['Shuffle farm_id: the score does not move.', R`\text{PI}(\text{farm\_id}) \approx 0.000`], ['Accuracy example: 0.88 before, 0.70 after shuffling a feature.', R`\text{PI} = 0.88 - 0.70 = 0.18`]],
      answer: 'PI = score before − score after shuffling; farm_id: MDI 0.072 but PI 0.000, so MDI was fooled.',
      tg: { say: 'Permutation importance nera oru question kekkum: indha column random-aa irundhaa, pudhu data-la predictions evlo mosamaagum?',
        steps: ['Test set-la forest-a score pannunga.', 'Rainfall-a shuffle panni thirumba score (10 shuffles mean).', 'Rainfall importance.', 'farm_id shuffle: score nagaradhu illa.', 'Accuracy example: munnaadi 0.88, oru feature shuffle panna appuram 0.70.'],
        answer: 'PI = shuffle-ku munnaadi score − appuram score; farm_id: MDI 0.072 aana PI 0.000, so MDI ematthapattuchu.' } },
    check: { q: 'A customer_id column gets MDI 0.08 but permutation importance 0.00. What should you conclude?', opts: [['It is not useful: MDI is biased towards many-valued features', 'Use illa: MDI niraya values irukura features-ku bias'], ['It is the most useful feature', 'Adhu dhaan romba useful feature'], ['Permutation importance is broken', 'Permutation importance broken']], ans: 0,
      why: 'IDs have many values, so trees can split on them to fit the training rows, which raises MDI. Shuffling the ID does not hurt test accuracy, so the forest does not really need it.', hint: 'Which importance is measured on unseen data?',
      tg: { q: 'customer_id column-ku MDI 0.08, aana permutation importance 0.00. Enna mudivu?', why: 'IDs-ku niraya values, so trees training rows-a fit panna adhula split pannalaam, MDI yerum. ID-a shuffle panna test accuracy baadhikkala, so forest-ku adhu unmaiyila thevai illa.', hint: 'Endha importance paakkaadha data-la measure aagudhu?' } } },

  { k: 'Extras', t: 'Proximity, Extra Trees and regression forests', b: `
    <table class="t"><tr><th>Idea</th><th>What it is</th><th>Example</th></tr>
      <tr><td><b>Proximity</b></td><td>${T(R`\text{prox}(i, j) = \frac1B\sum_b [\text{leaf}_b(i) = \text{leaf}_b(j)]`)}: the share of trees in which two rows land in the same leaf. A similarity learnt by the forest: used for clustering, filling missing values and finding outliers.</td><td>Mini forest: A and B share a leaf in trees 1 and 3 (not 2): ${T(R`\tfrac23`)}. Kavya and D share every leaf: 1.</td></tr>
      <tr><td><b>Extra Trees</b> (extremely randomised trees)</td><td>Like a forest, but each of the m features gets a <b>random cut point</b> (not the best one), and by default no bootstrap. Even less correlation, faster to train, a bit more bias.</td><td>Our 20-feature data: tree 0.807, bagging 0.840, RF 0.877, Extra Trees 0.860 (test accuracy).</td></tr>
      <tr><td><b>Regression forest</b></td><td>Trees split on variance (MSE) reduction; leaves predict the mean; the forest predicts the <b>average</b> of the trees. m = p/3.</td><td>Crop yield in tonnes per acre (Example 5): OOB R² 0.783.</td></tr></table>
    <div class="remember"><b>Bagging vs Random Forest vs Extra Trees:</b> rows random / rows + features random / features + cut points random. Each step adds randomness, lowers ρ and raises the bias of a single tree a little.</div>`,
    tb: `
    <table class="t"><tr><th>Idea</th><th>Adhu enna</th><th>Example</th></tr>
      <tr><td><b>Proximity</b></td><td>${T(R`\text{prox}(i, j) = \frac1B\sum_b [\text{leaf}_b(i) = \text{leaf}_b(j)]`)}: rendu rows ore leaf-la vizhura trees pangu. Forest kathukitta similarity: clustering, missing values fill panna, outliers kandupidikka use aagum.</td><td>Mini forest: A, B trees 1, 3-la ore leaf (2-la illa): ${T(R`\tfrac23`)}. Kavya, D ella leaf-um share: 1.</td></tr>
      <tr><td><b>Extra Trees</b> (extremely randomised trees)</td><td>Forest maadhiri, aana m features ovvonnukkum <b>random cut point</b> (best illa), default-aa bootstrap illa. Innum kammi correlation, fast training, konjam adhiga bias.</td><td>Namma 20-feature data: tree 0.807, bagging 0.840, RF 0.877, Extra Trees 0.860 (test accuracy).</td></tr>
      <tr><td><b>Regression forest</b></td><td>Trees variance (MSE) reduction-la split aagum; leaves mean predict pannum; forest trees-oda <b>average</b> predict pannum. m = p/3.</td><td>Crop yield tonnes per acre (Example 5): OOB R² 0.783.</td></tr></table>
    <div class="remember"><b>Bagging vs Random Forest vs Extra Trees:</b> rows random / rows + features random / features + cut points random. Ovvoru step-um randomness serthu, ρ-a korachu, oru tree-oda bias-a konjam yetthum.</div>`,
    help: { say: 'Proximity counts shared leaves. Extra Trees push the randomness one step further. Regression forests average numbers instead of counting votes.',
      formula: [[R`\text{prox}(i,j) = \tfrac1B\,\#\{b : \text{leaf}_b(i) = \text{leaf}_b(j)\}`, L2s('forest similarity of two rows', 'rendu rows-oda forest similarity')], [R`\hat f(x) = \tfrac1B\sum_b h_b(x)`, L2s('regression forest prediction', 'regression forest prediction')]],
      steps: [['A and B in tree 1 (Credit): both Good.', R`\text{same leaf}`], ['Tree 2 (House): A Yes, B No.', R`\text{different leaves}`], ['Tree 3 (Salaried): both Salaried.', R`\text{same leaf}`], ['Proximity.', R`\text{prox}(A, B) = \tfrac23 = 0.667`], ['Regression: three trees predict 4.2, 3.9, 4.5 tonnes.', R`\tfrac{4.2 + 3.9 + 4.5}{3} = 4.2`]],
      answer: 'prox(A, B) = 2/3; a regression forest averages the trees (4.2 t here).',
      tg: { say: 'Proximity share aana leaves-a ennum. Extra Trees randomness-a innum oru step munnaadi thallum. Regression forests votes ennaama numbers-a average pannum.',
        steps: ['Tree 1 (Credit)-la A, B: rendum Good.', 'Tree 2 (House): A Yes, B No.', 'Tree 3 (Salaried): rendum Salaried.', 'Proximity.', 'Regression: moonu trees 4.2, 3.9, 4.5 tonnes predict pannudhu.'],
        answer: 'prox(A, B) = 2/3; regression forest trees-a average pannum (inga 4.2 t).' } },
    check: { q: 'What is the main extra randomness of Extra Trees compared with a Random Forest?', opts: [['The cut point of each candidate split is random', 'Ovvoru candidate split-oda cut point random'], ['It uses more trees', 'Adhiga trees use pannum'], ['It uses all features at every split', 'Ovvoru split-layum ella features-um']], ans: 0,
      why: 'Extra Trees still use m random features, but instead of searching for the best threshold of each, they draw a random threshold and keep the best of those random splits.', hint: 'Think about where the split is placed.',
      tg: { q: 'Random Forest-oda compare panna Extra Trees-oda main extra randomness enna?', why: 'Extra Trees innum m random features use pannum, aana ovvonnukkum best threshold thedaama random threshold eduthu, andha random splits-la best-a vechukkum.', hint: 'Split enga vekkapadudhu nu yosinga.' } } },

  { k: 'Strengths and weaknesses', t: 'When to use a Random Forest, and when not', b: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b style="color:var(--acc)">Strengths</b></p><ul class="pts">
      <li><b>Little tuning:</b> good results with the defaults; m and B are the only important settings.</li>
      <li><b>Robust:</b> no scaling needed, handles mixed features, outliers in X and many useless features.</li>
      <li><b>Hard to overfit by adding trees;</b> the OOB score gives a free test estimate.</li>
      <li><b>Parallel:</b> trees are independent (<code>n_jobs=-1</code>).</li>
      <li>Gives <b>feature importances</b> and proximities for free.</li></ul></div>
    <div><p><b style="color:var(--red)">Weaknesses</b></p><ul class="pts">
      <li><b>Less interpretable:</b> 500 deep trees cannot be read like one tree of Topic 11.</li>
      <li><b>Big memory and slower prediction:</b> every tree is stored and every tree is run for each new row.</li>
      <li><b>Biased MDI importance</b> towards high-cardinality features (IDs, pincodes); correlated features share their importance.</li>
      <li>Regression forests <b>cannot predict outside</b> the range of training targets (they average training values).</li>
      <li>On large tabular data, tuned boosting (Topics 31 – 33) is often a little more accurate.</li></ul></div></div>
    <div class="remember"><b>A good habit:</b> train a Random Forest first as a strong <b>baseline</b>. If a fancier model cannot beat it, the forest is your model.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b style="color:var(--acc)">Strengths</b></p><ul class="pts">
      <li><b>Kammi tuning:</b> defaults-laye nalla results; m, B mattum dhaan mukkiyamaana settings.</li>
      <li><b>Robust:</b> scaling venaam, mixed features, X-la outliers, niraya use illaadha features ellam paathukkum.</li>
      <li><b>Trees serthu overfit aakkuradhu kashtam;</b> OOB score free test estimate kudukkum.</li>
      <li><b>Parallel:</b> trees independent (<code>n_jobs=-1</code>).</li>
      <li><b>Feature importances</b>, proximities free-aa kidaikkum.</li></ul></div>
    <div><p><b style="color:var(--red)">Weaknesses</b></p><ul class="pts">
      <li><b>Kammi interpretable:</b> 500 deep trees-a Topic 11-oda oru tree maadhiri padikka mudiyaadhu.</li>
      <li><b>Periya memory, slow prediction:</b> ovvoru tree-um store aagum, ovvoru pudhu row-kkum ovvoru tree-um run aagum.</li>
      <li><b>MDI importance bias</b> high-cardinality features-ku (IDs, pincodes); correlated features importance-a pangu podum.</li>
      <li>Regression forests training targets range-ku <b>veliya predict panna mudiyaadhu</b> (training values-a average pannum).</li>
      <li>Periya tabular data-la, tune panna boosting (Topics 31 – 33) perumbaalum konjam adhiga accurate.</li></ul></div></div>
    <div class="remember"><b>Nalla pazhakkam:</b> modhalla Random Forest-a strong <b>baseline</b>-aa train pannunga. Fancy model adha beat panna mudiyalaa-na, forest dhaan unga model.</div>`,
    help: { say: 'The forest trades the readability of one tree for accuracy and robustness. Memory and prediction time grow with the number of trees.',
      steps: [['Memory grows with the number of nodes stored.', R`\text{memory} \propto B \times \text{nodes per tree}`], ['500 trees with about 300 nodes each.', R`500 \times 300 = 150\,000 \text{ nodes}`], ['Prediction cost for one row: one root-to-leaf walk per tree.', R`B \times \text{depth} = 500 \times 15 = 7500 \text{ comparisons}`], ['A regression forest predicts an average of training targets, so it stays inside their range.', R`\min y \le \hat f(x) \le \max y`]],
      answer: 'Accurate, robust, parallel, little tuning; but large, slower to predict, hard to read, biased MDI, no extrapolation.',
      tg: { say: 'Forest oru tree-oda padikka mudiyura thanmaiya accuracy, robustness-ku maathikkum. Memory, prediction time trees ennikkai-oda valarum.',
        steps: ['Store aagura nodes ennikkai-oda memory valarum.', 'Kittatthatta 300 nodes-oda 500 trees.', 'Oru row-ku prediction selavu: tree-ku oru root-to-leaf nadai.', 'Regression forest training targets average-a predict pannum, so avanga range-kulla irukkum.'],
        answer: 'Accurate, robust, parallel, kammi tuning; aana periyadhu, slow predict, padikka kashtam, MDI bias, extrapolation illa.' } },
    check: { q: 'Training yields go from 1.7 to 6.7 tonnes per acre. A regression forest is asked about a farm with far more rain than any training farm. What can it predict at most?', opts: [['About 6.7 tonnes', 'Kittatthatta 6.7 tonnes'], ['Any value, it extrapolates', 'Endha value-um, extrapolate pannum'], ['Exactly the training mean', 'Sariyaa training mean']], ans: 0,
      why: 'Every leaf predicts a mean of training targets, and the forest averages those, so the prediction can never exceed the largest training yield (about 6.7).', hint: 'What does a leaf of a regression tree predict?',
      tg: { q: 'Training yields 1.7-la irundhu 6.7 tonnes per acre. Endha training farm-a vida romba adhiga mazhai irukura farm-pathi regression forest-kitta kekkurom. Adhigapatcham enna predict pannum?', why: 'Ovvoru leaf-um training targets-oda mean predict pannum, forest adha average pannum, so prediction periya training yield-a (kittatthatta 6.7) thaandave mudiyaadhu.', hint: 'Regression tree-oda leaf enna predict pannum?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Draw the feature subset <b>once per tree</b></td><td>That is the random subspace method; a tree can miss a key feature at every node.</td><td><code>DecisionTreeClassifier(max_features=m)</code> draws per node</td></tr>
    <tr><td>Bootstrap <b>without</b> replacement: <code>rng.permutation(n)</code></td><td>Every tree gets all rows: no diversity, no OOB rows.</td><td><code>rng.randint(0, n, n)</code> (with replacement)</td></tr>
    <tr><td>Same <code>random_state</code> for every home-made tree</td><td>All trees pick the same feature subsets: they become copies.</td><td>A different seed per tree</td></tr>
    <tr><td><code>max_features=None</code> in a "Random Forest"</td><td>That is bagging; the correlation stays high.</td><td><code>"sqrt"</code> (classification) or about p/3 (regression)</td></tr>
    <tr><td>Report training accuracy (often 1.0)</td><td>Deep trees memorise; looks perfect, means nothing.</td><td><code>oob_score_</code> or a test set</td></tr>
    <tr><td>Trust MDI for ID-like columns</td><td>IDs look important on training data.</td><td>Check with <code>permutation_importance</code> on test data</td></tr>
    <tr><td>Vote with <code>votes.mean() &gt; 0.5</code> over <b>all</b> rows</td><td>One number for the whole data set, not one per row.</td><td><code>votes.mean(axis=0)</code> (over the trees)</td></tr>
    <tr><td>By hand: forgetting duplicate rows in a bootstrap</td><td>Wrong counts and wrong Gini.</td><td>Count every copy (G G G = 3 rejects)</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Feature subset-a <b>tree-ku oru thadava</b> edukkuradhu</td><td>Adhu random subspace method; oru tree ovvoru node-layum mukkiya feature-a miss pannalaam.</td><td><code>DecisionTreeClassifier(max_features=m)</code> node-ku edukkum</td></tr>
    <tr><td>Replacement <b>illaama</b> bootstrap: <code>rng.permutation(n)</code></td><td>Ovvoru tree-kkum ella rows-um: diversity illa, OOB rows illa.</td><td><code>rng.randint(0, n, n)</code> (with replacement)</td></tr>
    <tr><td>Ovvoru home-made tree-kkum ore <code>random_state</code></td><td>Ella trees-um ore feature subsets edukkum: copies aagum.</td><td>Tree-ku vera seed</td></tr>
    <tr><td>"Random Forest"-la <code>max_features=None</code></td><td>Adhu bagging; correlation adhigamaave irukkum.</td><td><code>"sqrt"</code> (classification) illa kittatthatta p/3 (regression)</td></tr>
    <tr><td>Training accuracy report (perumbaalum 1.0)</td><td>Deep trees manappaadam pannum; perfect-aa theriyum, artham illa.</td><td><code>oob_score_</code> illa test set</td></tr>
    <tr><td>ID maadhiri columns-ku MDI-a namburadhu</td><td>Training data-la IDs important-aa theriyum.</td><td>Test data-la <code>permutation_importance</code>-oda check</td></tr>
    <tr><td><b>Ella</b> rows mela <code>votes.mean() &gt; 0.5</code> vote</td><td>Row-ku onnu illa, mottha data-ku ore number.</td><td><code>votes.mean(axis=0)</code> (trees mela)</td></tr>
    <tr><td>Kaila: bootstrap-la duplicate rows-a marakkuradhu</td><td>Thappaana counts, thappaana Gini.</td><td>Ovvoru copy-ayum count (G G G = 3 rejects)</td></tr></table>`,
    help: { say: 'Most Random Forest bugs remove one of the two kinds of randomness (rows or features), or judge the forest on data it has already seen.',
      steps: [['Bootstrap without replacement: every row appears once.', R`P(i \notin D_b) = 0 \Rightarrow \text{no OOB rows}`], ['With replacement (n = 8).', R`P(i \notin D_b) = (7/8)^8 = 0.344`], ['max_features=None on p = 20: every split sees all 20.', R`m = p \Rightarrow \text{bagging},\ \rho = 0.52`], ['max_features="sqrt".', R`m = 4,\ \rho = 0.41`]],
      answer: 'Keep both randomnesses (bootstrap with replacement, m < p per node, different seeds) and score on OOB or test data.',
      tg: { say: 'Perumbaalum Random Forest bugs rendu randomness-la (rows illa features) onna thookkidum, illa forest already paatha data-la adha judge pannum.',
        steps: ['Replacement illaama bootstrap: ovvoru row-um oru thadava.', 'Replacement-oda (n = 8).', 'p = 20-la max_features=None: ovvoru split-um 20-aiyum paakkum.', 'max_features="sqrt".'],
        answer: 'Rendu randomness-ayum vechukkonga (with replacement bootstrap, node-ku m < p, vera seeds), OOB illa test data-la score pannunga.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the mini forest, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run the forest loop of Example 1 on the loan table: three bootstrap samples, two features each, then the vote on Kavya. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the current tree\'s rows, the two sides of the split being tried, and the votes so far. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Example 1-oda forest loop-a loan table-la run pannrom: moonu bootstrap samples, ovvonnukkum rendu features, appuram Kavya-ku vote. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> ippo irukura tree-oda rows, try aagura split-oda rendu sides, ippo varaikkum votes. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'For each (rows, feats) pair the loop calls best_split, which tries the two allowed features and keeps the lower weighted Gini; leaf_vote then reads the majority on Kavya\'s side; finally the votes are counted.',
      symbols: [['<code>rows</code>', L2s('the bootstrap sample of this tree (row numbers, repeats allowed)', 'indha tree-oda bootstrap sample (row numbers, repeats ok)'), '[1, 1, 2, 2, 3, 5, 5, 7]'], ['<code>feats</code>', L2s('the m = 2 features this tree may use', 'indha tree use pannalaam-na m = 2 features'), '[0, 1]'], ['<code>g</code>', L2s('weighted Gini of a split', 'oru split-oda weighted Gini'), '0.3, 0.1875'], ['<code>v</code>', L2s('this tree\'s vote for Kavya (1 = approve)', 'Kavya-ku indha tree vote (1 = approve)'), '0, 1, 1'], ['<code>votes</code>', L2s('all votes so far', 'ippo varaikkum ella votes'), '[0, 1, 1]']],
      steps: [['Tree 1: Income 0.3, Credit 0.1875 → Credit; Kavya Bad → [1 A, 3 R].', R`v = 0`], ['Tree 2: Salaried 0.4667, House 0.2 → House; Kavya Yes → [3, 0].', R`v = 1`], ['Tree 3: Income 0.5, Salaried 0.2 → Salaried; Kavya salaried → [3, 0].', R`v = 1`], ['Vote.', R`\text{sum} = 2,\ 2 \times 2 > 3 \Rightarrow 1 \ (\text{approve})`]],
      answer: 'votes [0, 1, 1] → forest says 1 (approve).',
      tg: { say: 'Ovvoru (rows, feats) jodi-kkum loop best_split-a call pannum; adhu allow aana rendu features-ayum try panni kammi weighted Gini-a vechukkum; leaf_vote Kavya side-oda majority-a padikkum; kadaisiya votes count aagum.',
        steps: ['Tree 1: Income 0.3, Credit 0.1875 → Credit; Kavya Bad → [1 A, 3 R].', 'Tree 2: Salaried 0.4667, House 0.2 → House; Kavya Yes → [3, 0].', 'Tree 3: Income 0.5, Salaried 0.2 → Salaried; Kavya salaried → [3, 0].', 'Vote.'],
        answer: 'votes [0, 1, 1] → forest 1 (approve) sollum.' } } },
];

/* ---------- Maths lab ---------- */
const zoneOfM = m => m <= 2 ? 'mid' : m <= 7 ? 'ok' : m <= 14 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const interp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
const bar = (v, max, col, w = 220) => `<span style="display:inline-block;height:12px;width:${Math.max(0, Math.round(w * Math.max(0, v) / max))}px;background:${col};border-radius:3px;vertical-align:middle"></span>`;
/* averages over 200 seeds of 25-tree forests on the loan table, for m = 1 … 4 (used by tool 4) */
const M_STATS = [1, 2, 3, 4].map(m => { let credit = 0, approve = 0, oob = 0; for (let s = 1; s <= 200; s++){ const F = growForest(25, m, s * 7 + m); credit += F.filter(T_ => T_.f === 1).length / 25; approve += (sum(F.map(T_ => T_.vote)) * 2 > 25 ? 1 : 0); oob += forestOOB(F).err; } return { m, credit: credit / 200, approve: approve / 200, oob: oob / 200 }; });

const MATHLAB = [
  { t: 'max_features: strong trees or different trees?', tag: 'Choosing m',
    intro: { word: 'max_features (m)', plain: 'm is how many features one split may look at. Small m: every tree sees different things (they disagree a lot) but each tree is weak. Large m: every tree is strong but they all copy the strongest feature (they agree, so the vote adds little).',
      maths: `${T(R`\text{Var}(\bar h) = \rho(m)\,\sigma^2(m) + \frac{1 - \rho(m)}{B}\sigma^2(m)`)}: ${T(R`\rho`)} grows with m, the single-tree error ${T(R`\sigma^2`)} falls with m. The best m balances the two.`,
      ml: 'scikit-learn <code>max_features</code>: <code>"sqrt"</code> (default for classification), <code>"log2"</code>, an integer, or a fraction such as 0.33. <code>None</code> or 1.0 means all features = bagging.',
      eg: 'Our 20-feature data: m = 1 → trees agree 0.20, single tree 0.659, OOB 0.828; m = 5 → 0.43, 0.747, OOB 0.852 (best); m = 20 → 0.52, 0.761, OOB 0.841.',
      tg: { plain: 'm = oru split evlo features paakkalaam. Chinna m: ovvoru tree-um vera vera paakkum (romba disagree) aana ovvoru tree-um weak. Periya m: ovvoru tree-um strong aana ellam strongest feature-a copy pannum (agree pannum, so vote konjam dhaan help).',
        maths: `${T(R`\text{Var}(\bar h) = \rho(m)\,\sigma^2(m) + \frac{1 - \rho(m)}{B}\sigma^2(m)`)}: m-oda ${T(R`\rho`)} yerum, single-tree error ${T(R`\sigma^2`)} kurayum. Best m rendaiyum balance pannum.`,
        ml: 'scikit-learn <code>max_features</code>: <code>"sqrt"</code> (classification default), <code>"log2"</code>, integer, illa 0.33 maadhiri fraction. <code>None</code> illa 1.0 na ella features = bagging.',
        eg: 'Namma 20-feature data: m = 1 → trees agree 0.20, single tree 0.659, OOB 0.828; m = 5 → 0.43, 0.747, OOB 0.852 (best); m = 20 → 0.52, 0.761, OOB 0.841.' } },
    say: 'Move <b>m</b>. The top graph shows how alike two trees are (purple, ρ) and how good one tree is alone (blue). The lower graph shows the forest\'s OOB accuracy. The numbers are averages of 6 scikit-learn runs (200 trees) on the Example 3 data, p = 20. Then take the tour.',
    say_tg: '<b>m</b>-a nagatthunga. Mela graph rendu trees evlo ore maadhiri (purple, ρ), oru tree thaniyaa evlo nalladhu (blue) nu kaattum. Keezha graph forest-oda OOB accuracy kaattum. Numbers Example 3 data-la (p = 20) 6 scikit-learn runs (200 trees)-oda average. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plothost2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('m = 3 to 7: around √20 ≈ 4.5, the best balance', 'm = 3–7: √20 ≈ 4.5 pakkam, best balance')}</span><span class="z-mid">⚠ ${L2('m = 1 to 2: trees too weak · m = 8 to 14: trees getting alike', 'm = 1–2: trees romba weak · m = 8–14: trees ore maadhiri aagudhu')}</span><span class="z-bad">❌ ${L2('m = 15 to 20: almost bagging, one feature rules', 'm = 15–20: kittatthatta bagging, oru feature aalum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when m changes (impact table)', 'm maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0.5, x2: 2.5, color: '#d97706', label: '⚠' }, { x1: 2.5, x2: 7.5, color: '#0f766e', label: '✅' }, { x1: 7.5, x2: 14.5, color: '#d97706', label: '⚠' }, { x1: 14.5, x2: 20.5, color: '#c9403a', label: '❌' }];
      const line = (k, col, dash) => SWEEP.slice(1).map((r, i) => ({ x1: SWEEP[i][0], y1: SWEEP[i][k], x2: r[0], y2: r[k], color: col, width: 2.5, dash }));
      const segsTop = line(1, '#6d4bc2').concat(line(2, '#2e44b8', true)), segsLow = line(3, '#0f766e');
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 20.5], y: [0, 0.9], h: 300, xlabel: 'm = max_features', ylabel: 'ρ (purple) · one tree (blue)', bands: BANDS, segs: segsTop });
      const pl2 = MK.plot(el.querySelector('.plothost2'), { x: [0.5, 20.5], y: [0.82, 0.86], h: 220, xlabel: 'm = max_features', ylabel: 'forest OOB accuracy', bands: BANDS, segs: segsLow });
      let m = 4;
      const go = () => {
        const r = SWEEP[m - 1], z = zoneOfM(m), vf = r[1] + (1 - r[1]) / 200;
        pl.draw({ segs: segsTop, points: [{ x: m, y: r[1], color: '#6d4bc2', label: `ρ = ${f3(r[1])}` }, { x: m, y: r[2], color: '#2e44b8', label: `tree ${f3(r[2])}` }], vlines: [{ x: m, label: `m = ${m}` }] });
        pl2.draw({ segs: segsLow, points: [{ x: m, y: r[3], color: '#0f766e', label: `OOB ${f3(r[3])}` }], vlines: [{ x: m }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>m = ${m}</b>: trees are correlated only ρ = ${f2(r[1])}, yet each is ${pct(r[2])} accurate alone. The forest reaches OOB ${pct(r[3])}, at or near the best.`, `✅ <b>m = ${m}</b>: trees ${f2(r[1])} alavu mattum agree pannudhu, aana ovvonnum thaniyaa ${pct(r[2])} accurate. Forest OOB ${pct(r[3])}, best-la illa pakkathula.`)
          : m <= 2 ? L2(`⚠ <b>m = ${m}</b>: very different trees (ρ = ${f2(r[1])}) but each is weak (${pct(r[2])}): often no good feature is on offer at a split. OOB ${pct(r[3])}.`, `⚠ <b>m = ${m}</b>: romba vera vera trees (ρ = ${f2(r[1])}) aana ovvonnum weak (${pct(r[2])}): split-la perumbaalum nalla feature kidaikkaadhu. OOB ${pct(r[3])}.`)
          : z === 'mid' ? L2(`⚠ <b>m = ${m}</b>: trees are strong (${pct(r[2])}) but more alike (ρ = ${f2(r[1])}); the vote cancels less. OOB ${pct(r[3])}.`, `⚠ <b>m = ${m}</b>: trees strong (${pct(r[2])}) aana adhigamaa ore maadhiri (ρ = ${f2(r[1])}); vote kammiyaa cancel pannum. OOB ${pct(r[3])}.`)
          : L2(`❌ <b>m = ${m}</b>: almost every split can use the strongest feature, so the trees copy each other (ρ = ${f2(r[1])}). At m = 20 this is bagging. OOB ${pct(r[3])}.`, `❌ <b>m = ${m}</b>: kittatthatta ovvoru split-um strongest feature-a use pannalaam, so trees onna onnu copy pannum (ρ = ${f2(r[1])}). m = 20-la idhu bagging. OOB ${pct(r[3])}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">OOB ${pct(r[3])} · ρ = ${f3(r[1])}</div>${tex(`P(\\text{strongest feature allowed}) = \\frac{m}{p} = \\frac{${m}}{20} = ${f2(m / 20)}`)}${tex(`\\frac{\\text{Var}}{\\sigma^2} = \\rho + \\frac{1-\\rho}{B} = ${f3(r[1])} + \\frac{${f3(1 - r[1])}}{200} = ${f4(vf)}`)}<p class="stepinfo">${L2(`√20 = 4.47, so "sqrt" gives m = 4. Test accuracy here: ${pct(r[4])}.`, `√20 = 4.47, so "sqrt" m = 4 kudukkum. Inga test accuracy: ${pct(r[4])}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>m</th><th>ρ</th><th>${L2('one tree', 'oru tree')}</th><th>OOB</th><th>test</th><th>Var/σ² (B = 200)</th><th>zone</th></tr>${[1, 2, 3, 4, 5, 6, 8, 10, 14, 20].map(k => { const q = SWEEP[k - 1]; return `<tr class="${k === m ? 'cur' : ''}"><td>${k}</td><td>${f3(q[1])}</td><td>${f3(q[2])}</td><td>${f3(q[3])}</td><td>${f3(q[4])}</td><td>${f3(q[1] + (1 - q[1]) / 200)}</td><td>${ZI[zoneOfM(k)]}</td></tr>`; }).join('')}${[1, 2, 3, 4, 5, 6, 8, 10, 14, 20].includes(m) ? '' : `<tr class="cur"><td>${m}</td><td>${f3(r[1])}</td><td>${f3(r[2])}</td><td>${f3(r[3])}</td><td>${f3(r[4])}</td><td>${f3(vf)}</td><td>${ZI[z]}</td></tr>`}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'm (max_features)', min: 1, max: 20, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · m = 1.</b> Each split gets one random feature and must use it. Trees are very different (ρ = 0.20) but weak (65.9% alone).', '<b>1 · m = 1.</b> Ovvoru split-kkum oru random feature, adha dhaan use pannanum. Trees romba vera vera (ρ = 0.20) aana weak (thaniyaa 65.9%).'), tex: R`\rho = 0.20,\quad \text{tree} = 0.659`,
          draw: { segs: segsTop, points: [{ x: 1, y: 0.2, label: 'ρ 0.20', color: '#6d4bc2' }, { x: 1, y: 0.659, label: 'tree 0.659', color: '#2e44b8' }] } },
        { t: L2('<b>2 · m = 4 (√20).</b> Trees are much stronger (74.0%) and still fairly different (ρ = 0.41).', '<b>2 · m = 4 (√20).</b> Trees romba strong (74.0%), innum kittatthatta vera vera (ρ = 0.41).'), tex: R`\rho = 0.41,\quad \text{tree} = 0.740`,
          draw: { segs: segsTop, points: [{ x: 4, y: 0.41, label: 'ρ 0.41', color: '#6d4bc2' }, { x: 4, y: 0.74, label: 'tree 0.740', color: '#2e44b8' }] } },
        { t: L2('<b>3 · Beyond m ≈ 8 the blue curve is flat</b> (a tree cannot get much better), but the purple ρ keeps rising: more agreement, less benefit from voting.', '<b>3 · m ≈ 8-ku mela blue curve flat</b> (tree innum romba nalladhaaga mudiyaadhu), aana purple ρ yerikkitte irukku: adhiga agreement, vote-la kammi benefit.'), tex: R`\rho: 0.48 \to 0.52,\quad \text{tree}: 0.759 \to 0.761`,
          draw: { segs: segsTop, points: [{ x: 8, y: 0.479, color: '#6d4bc2' }, { x: 20, y: 0.516, label: 'ρ 0.52', color: '#6d4bc2', left: true }, { x: 20, y: 0.761, label: 'tree 0.761', color: '#2e44b8', left: true }] } },
        { t: L2('<b>4 · m = 20 is bagging.</b> Strong but alike trees: the variance floor ρσ² is highest. The best OOB is at m = 5 (0.852), close to √p.', '<b>4 · m = 20 = bagging.</b> Strong aana ore maadhiri trees: variance floor ρσ² romba adhigam. Best OOB m = 5-la (0.852), √p pakkathula.'), tex: R`\text{Var}/\sigma^2:\ 0.413 \ (m=4) \text{ vs } 0.518 \ (m=20)`,
          draw: { segs: segsTop, points: [{ x: 4, y: 0.41, label: '0.41', color: '#6d4bc2' }, { x: 20, y: 0.516, label: '0.52', color: '#c9403a', left: true }] } },
      ], { title: L2('How m works on this graph', 'm indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'n_estimators: how many trees are enough?', tag: 'Choosing B',
    intro: { word: 'n_estimators (B)', plain: 'B is the number of trees. With few trees the vote is noisy; as B grows the error falls quickly and then stays flat. More trees never make the forest overfit; they only cost time and memory.',
      maths: `${T(R`\text{Var}(\bar h) = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{B}`)}: only the second term depends on B, and it shrinks like ${T(R`1/B`)}. Our measured OOB error fits ${T(R`0.143 + \frac{0.60}{B}`)}.`,
      ml: 'Watch <code>oob_score_</code> as B grows (or use <code>warm_start=True</code> to add trees). Pick a B where the curve is flat; 100 – 500 is common.',
      eg: 'm = 4: OOB error 0.263 with 5 trees, 0.149 with 50, 0.144 with 100, 0.148 with 500 (flat; the small ups and downs are noise).',
      tg: { plain: 'B = trees ennikkai. Kammi trees-oda vote noisy; B valara valara error vegamaa kurainju appuram flat-aa irukkum. Adhiga trees forest-a overfit aakkaadhu; time, memory mattum selavu.',
        maths: `${T(R`\text{Var}(\bar h) = \rho\sigma^2 + \frac{(1-\rho)\sigma^2}{B}`)}: rendaavadhu term mattum B-a saarndhadhu, adhu ${T(R`1/B`)} maadhiri kurayum. Naama measure panna OOB error ${T(R`0.143 + \frac{0.60}{B}`)}-oda fit aagudhu.`,
        ml: 'B valarum bodhu <code>oob_score_</code>-a paarunga (illa trees serkka <code>warm_start=True</code>). Curve flat aagura B-a choose pannunga; 100 – 500 common.',
        eg: 'm = 4: 5 trees-la OOB error 0.263, 50-la 0.149, 100-la 0.144, 500-la 0.148 (flat; chinna yetra irakkam noise).' } },
    say: 'Move <b>B</b>. Green: OOB error of the Random Forest (m = 4); red dashed: bagging (m = 20); grey: the curve 0.143 + 0.60/B. All measured with scikit-learn (5 runs) on the Example 3 data. Then take the tour.',
    say_tg: '<b>B</b>-a nagatthunga. Green: Random Forest (m = 4) OOB error; red dashed: bagging (m = 20); grey: 0.143 + 0.60/B curve. Ellam Example 3 data-la scikit-learn (5 runs)-oda measure pannadhu. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('B ≥ 100: the curve is flat', 'B ≥ 100: curve flat')}</span><span class="z-mid">⚠ ${L2('30 to 100: nearly there', '30–100: kittatthatta vandhaachu')}</span><span class="z-bad">❌ ${L2('B < 30: noisy vote, error still falling fast', 'B < 30: noisy vote, error innum vegamaa kurayudhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('OOB error at different B (impact table)', 'Vera vera B-la OOB error (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 30, color: '#c9403a', label: '❌' }, { x1: 30, x2: 100, color: '#d97706', label: '⚠' }, { x1: 100, x2: 500, color: '#0f766e', label: '✅' }];
      const sg = (pts, col, dash) => pts.slice(1).map((p, i) => ({ x1: pts[i][0], y1: pts[i][1], x2: p[0], y2: p[1], color: col, width: 2.5, dash }));
      const SEGS = sg(NCURVE[4], '#0f766e').concat(sg(NCURVE[20], '#c9403a', true));
      const FN = [{ f: b => 0.143 + 0.60 / b, color: '#98a2b3', width: 2, dash: true, label: '0.143 + 0.60/B' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 500], y: [0.12, 0.28], xlabel: 'B = n_estimators', ylabel: 'OOB error', bands: BANDS, segs: SEGS, fns: FN });
      let B = 50;
      const go = () => {
        const e4 = interp(NCURVE[4], B), e20 = interp(NCURVE[20], B), z = B < 30 ? 'bad' : B < 100 ? 'mid' : 'ok';
        pl.draw({ segs: SEGS, fns: FN, points: [{ x: B, y: e4, color: '#0f766e', label: `RF ${f3(e4)}` }, { x: B, y: e20, color: '#c9403a', label: `bag ${f3(e20)}`, left: true }], vlines: [{ x: B, label: `B = ${B}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}. More trees would change it by noise only (0.144 – 0.152 from 100 to 500 trees), but would cost more time and memory.`, `✅ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}. Innum trees serthaa noise alavu dhaan maarum (100–500 trees-la 0.144 – 0.152), aana adhiga time, memory.`)
          : z === 'mid' ? L2(`⚠ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}, close to the plateau (about 0.147) but still falling a little.`, `⚠ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}, plateau (kittatthatta 0.147) pakkam, aana innum konjam kurayudhu.`)
          : L2(`❌ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}. The 1/B part is still big: every new tree changes the vote noticeably. (Few trees also leave some rows with no OOB vote.)`, `❌ <b>B = ${B}</b>: OOB error ≈ ${f3(e4)}. 1/B part innum periyadhu: ovvoru pudhu tree-um vote-a theriyura alavu maathum. (Kammi trees-la sila rows-ku OOB vote-e illa.)`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">RF ${f3(e4)} · ${L2('bagging', 'bagging')} ${f3(e20)}</div>${tex(`0.143 + \\frac{0.60}{${B}} = ${f3(0.143 + 0.6 / B)}`)}${tex(`P(\\text{row has no OOB tree}) = 0.632^{${B}} = ${B <= 40 ? f4(Math.pow(0.632, B)) : '\\approx 0'}`)}<p class="stepinfo">${L2('Bagging stays above the forest for every B: more bagged trees cannot fix their high correlation.', 'Ovvoru B-layum bagging forest-ku mela dhaan irukkum: adhiga bagged trees avanga high correlation-a sari panna mudiyaadhu.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>B</th><th>RF (m = 4)</th><th>${L2('bagging', 'bagging')} (m = 20)</th><th>0.143 + 0.60/B</th><th>zone</th></tr>${NCURVE[4].map((p, i) => `<tr class="${p[0] === B ? 'cur' : ''}"><td>${p[0]}</td><td>${f3(p[1])}</td><td>${f3(NCURVE[20][i][1])}</td><td>${f3(0.143 + 0.6 / p[0])}</td><td>${p[0] < 30 ? '❌' : p[0] < 100 ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'B (n_estimators)', min: 5, max: 500, step: 5, value: B, fmt: v => String(v), onInput: v => { B = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · 5 trees.</b> Error 0.263: each tree is wrong about 26% of the time alone, and 5 votes do not cancel much.', '<b>1 · 5 trees.</b> Error 0.263: ovvoru tree-um thaniyaa kittatthatta 26% thappu, 5 votes adhigam cancel pannaadhu.'), tex: R`0.143 + \tfrac{0.60}{5} = 0.263`, draw: { segs: SEGS, fns: FN, points: [{ x: 5, y: 0.2634, label: '0.263', color: '#0f766e' }] } },
        { t: L2('<b>2 · 50 trees.</b> Error 0.149: most of the gain is already made.', '<b>2 · 50 trees.</b> Error 0.149: perumbaalum laabam already vandhaachu.'), tex: R`0.143 + \tfrac{0.60}{50} = 0.155`, draw: { segs: SEGS, fns: FN, points: [{ x: 50, y: 0.1494, label: '0.149', color: '#0f766e' }] } },
        { t: L2('<b>3 · 100 to 500 trees.</b> Flat: 0.144 to 0.152. The floor is ρσ²; more trees cannot go below it.', '<b>3 · 100–500 trees.</b> Flat: 0.144 to 0.152. Floor ρσ²; adhiga trees adhukku keezha poga mudiyaadhu.'), tex: R`B \to \infty:\ 0.143`, draw: { segs: SEGS, fns: FN, points: [{ x: 100, y: 0.1443, label: '0.144', color: '#0f766e' }, { x: 500, y: 0.1477, label: '0.148', color: '#0f766e', left: true }] } },
        { t: L2('<b>4 · Bagging (red) levels off higher</b>, near 0.16: its floor ρσ² is higher because its trees are more alike.', '<b>4 · Bagging (red) uyarama level aagudhu</b>, 0.16 pakkam: adhoda trees adhigamaa ore maadhiri, so floor ρσ² adhigam.'), tex: R`0.157 \text{ to } 0.161 \text{ vs } 0.144 \text{ to } 0.152`, draw: { segs: SEGS, fns: FN, points: [{ x: 300, y: 0.1583, label: 'bagging 0.158', color: '#c9403a' }, { x: 300, y: 0.1486, label: 'RF 0.149', color: '#0f766e', left: true }] } },
      ], { title: L2('How B works on this graph', 'B indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Feature-importance explorer: MDI vs permutation', tag: 'Importance',
    intro: { word: 'Feature importance', plain: 'Importance says how much the forest relies on each feature. MDI adds up how much each feature\'s splits cleaned the training nodes; permutation importance shuffles a column of the test data and measures the damage.',
      maths: `${T(R`\text{MDI}(j) = \frac1B\sum_b\sum_{t:\,v(t)=j}\tfrac{N_t}{N}\Delta G_t`)} (sums to 1); ${T(R`\text{PI}(j) = \text{score} - \text{score}_{\text{shuffled } j}`)}.`,
      ml: 'MDI is free but measured on training data, so it favours many-valued features (farm_id) and splits credit between correlated twins. Permutation importance is the safer check.',
      eg: 'Crop data: farm_id has MDI 0.072 but PI 0.000. 20-feature data: x8 has MDI 0.074 but PI 0.000, because a correlated twin feature carries the same information.',
      tg: { plain: 'Forest ovvoru feature-ayum evlo nambudhu nu importance sollum. MDI ovvoru feature-oda splits training nodes-a evlo clean pannuchu nu add pannum; permutation importance test data-la oru column-a shuffle panni damage-a alakkum.',
        maths: `${T(R`\text{MDI}(j) = \frac1B\sum_b\sum_{t:\,v(t)=j}\tfrac{N_t}{N}\Delta G_t`)} (mottham 1); ${T(R`\text{PI}(j) = \text{score} - \text{score}_{\text{shuffled } j}`)}.`,
        ml: 'MDI free, aana training data-la measure aagum, so niraya values irukura features-ku (farm_id) saadhagam, correlated twins naduvula credit-a pirikkum. Permutation importance safe check.',
        eg: 'Crop data: farm_id MDI 0.072 aana PI 0.000. 20-feature data: x8 MDI 0.074 aana PI 0.000, yenna correlated twin feature adhe information-a vechirukku.' } },
    say: 'Pick a data set, then move <b>top k</b> to see more features. Green bars are MDI, blue bars are permutation importance (measured with scikit-learn: 200 trees, 10 shuffles on the test set). Rows marked ⚠ are features MDI likes but the test data does not.',
    say_tg: 'Oru data set choose panni, adhiga features paakka <b>top k</b>-a nagatthunga. Green bars MDI, blue bars permutation importance (scikit-learn-oda measure: 200 trees, test set-la 10 shuffles). ⚠ mark aana rows, MDI-ku pidichu test data-ku pidikkaadha features.',
    widget(el){
      const SETS = [{ name: L2('Crop yield (6 features, R²)', 'Crop yield (6 features, R²)'), d: CROP }, { name: L2('20-feature data (accuracy)', '20-feature data (accuracy)'), d: SYN }];
      el.innerHTML = `<div class="chips">${SETS.map((s, i) => `<button data-i="${i}">${s.name}</button>`).join('')}</div><div class="mlgrid"><div><div class="bars"></div><div class="zlegend"><span class="z-ok">✅ ${L2('MDI ≥ 0.10 and a clear test drop: a real driver', 'MDI ≥ 0.10, theliva test drop: unmaiyaana driver')}</span><span class="z-mid">⚠ ${L2('MDI noticeable (≥ 0.04) but test drop ≈ 0: MDI may be fooled', 'MDI theriyudhu (≥ 0.04) aana test drop ≈ 0: MDI ematthapadalaam')}</span><span class="z-bad">❌ ${L2('both small: noise, can be dropped', 'rendum chinnadhu: noise, thookkalaam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every feature, ranked by MDI (impact table)', 'Ovvoru feature-um, MDI rank-padi (impact table)')}</div><div class="imp"></div>`;
      let si = 0, k = 6;
      const zoneF = (a, b) => a >= 0.04 && b < 0.005 ? 'mid' : a >= 0.1 && b >= 0.02 ? 'ok' : a < 0.04 && b < 0.02 ? 'bad' : 'fine';
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === si));
        const d = SETS[si].d, n = d.names.length, kk = Math.min(k, n);
        const order = [...Array(n).keys()].sort((a, b) => d.mdi[b] - d.mdi[a]);
        const prank = [...Array(n).keys()].sort((a, b) => d.perm[b] - d.perm[a]);
        const mx = Math.max(...d.mdi, ...d.perm);
        el.querySelector('.bars').innerHTML = `<table class="t mini"><tr><th>${L2('feature', 'feature')}</th><th>MDI / ${L2('permutation', 'permutation')}</th></tr>${order.slice(0, kk).map(j => `<tr><td><b>${d.names[j]}</b> ${ZI[zoneF(d.mdi[j], d.perm[j])] || ''}</td><td>${bar(d.mdi[j], mx, '#0f766e')} ${f3(d.mdi[j])}<br>${bar(d.perm[j], mx, '#2e44b8')} ${f3(d.perm[j])}</td></tr>`).join('')}</table>`;
        const fooled = order.filter(j => zoneF(d.mdi[j], d.perm[j]) === 'mid');
        const z = fooled.length ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${fooled.length ? L2(`⚠ MDI ranks <b>${fooled.map(j => d.names[j]).join(', ')}</b> as useful, but shuffling ${fooled.length > 1 ? 'them' : 'it'} on test data costs nothing. ${si === 0 ? 'farm_id is a unique ID with 400 values: trees split on it to fit training farms.' : 'x8 and x0 have correlated twins (redundant features): the forest can use the twin when one is shuffled, and MDI shares the credit.'}`, `⚠ MDI <b>${fooled.map(j => d.names[j]).join(', ')}</b>-a useful nu rank pannudhu, aana test data-la shuffle panna onnum izhakkala. ${si === 0 ? 'farm_id 400 values irukura unique ID: training farms-a fit panna trees adhula split pannum.' : 'x8, x0-ku correlated twins irukku (redundant features): onna shuffle panna forest twin-a use pannum, MDI credit-a pangu podum.'}`) : L2('✅ MDI and permutation importance agree on the ranking.', '✅ MDI-um permutation importance-um ranking-la agree pannudhu.')}</div>`;
        const top = order[0];
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('top', 'top')}: ${d.names[top]} (MDI ${f3(d.mdi[top])}, PI ${f3(d.perm[top])})</div>${tex(`\\sum_j \\text{MDI}(j) = ${f3(sum(d.mdi))} \\approx 1`)}${tex(`\\text{PI}(${d.names[top].replace(/_/g, '\\_')}) = \\text{score} - \\text{score}_{\\text{shuffled}} = ${f3(d.perm[top])}`)}<p class="stepinfo">${L2('MDI always adds up to 1 (it is a share). Permutation importance is a drop in the score, so it does not add up to anything and can even be slightly negative for noise.', 'MDI eppovum mottham 1 (adhu oru pangu). Permutation importance score drop, so mottham edhuvum illa, noise-ku konjam negative-aa kooda irukkalaam.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('feature', 'feature')}</th><th>MDI</th><th>${L2('MDI rank', 'MDI rank')}</th><th>PI</th><th>${L2('PI rank', 'PI rank')}</th><th>zone</th></tr>${order.map((j, r) => `<tr class="${r < kk ? 'cur' : ''}"><td>${d.names[j]}</td><td>${f3(d.mdi[j])}</td><td>${r + 1}</td><td>${f3(d.perm[j])}</td><td>${prank.indexOf(j) + 1}</td><td>${ZI[zoneF(d.mdi[j], d.perm[j])] || '·'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'top k', min: 3, max: 20, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { si = +b.dataset.i; go(); });
      go();
    } },

  { t: 'Which features does each tree see?', tag: 'Random subsets',
    intro: { word: 'Random feature subset per tree', plain: 'Each tree of the loan forest draws its own bootstrap rows and m of the 4 documents. Watch which document it ends up splitting on, how it votes on Kavya, and how often Credit takes over as m grows.',
      maths: `${T(R`P(\text{Credit allowed}) = \tfrac{m}{p} = \tfrac{m}{4}`)}; with m = 4 every tree may use Credit and (almost) every tree does. Forest vote: ${T(R`\hat y = [\#\text{Approve} > B/2]`)}.`,
      ml: 'This is exactly <code>max_features=m</code> on a stump forest. Real trees redraw the subset at every node; here each tree has one node, so one draw per tree.',
      eg: `Averaged over 200 forests of 25 trees: Credit is the root of ${pct(M_STATS[1].credit)} of the trees at m = 2 but ${pct(M_STATS[3].credit)} at m = 4; the forest approves Kavya ${pct(M_STATS[1].approve)} of the time at m = 2 and ${pct(M_STATS[3].approve)} at m = 4.`,
      tg: { plain: 'Loan forest-oda ovvoru tree-um thannoda bootstrap rows-um 4 documents-la m-um edukkum. Adhu endha document-la split aagudhu, Kavya-ku epdi vote podudhu, m valara valara Credit evlo thadava aalum nu paarunga.',
        maths: `${T(R`P(\text{Credit allowed}) = \tfrac{m}{p} = \tfrac{m}{4}`)}; m = 4-la ovvoru tree-um Credit use pannalaam, (kittatthatta) ovvoru tree-um pannum. Forest vote: ${T(R`\hat y = [\#\text{Approve} > B/2]`)}.`,
        ml: 'Idhu sariyaa stump forest-la <code>max_features=m</code>. Real trees ovvoru node-layum subset-a thirumba edukkum; inga ovvoru tree-kkum oru node, so tree-ku oru draw.',
        eg: `25-tree forests 200-oda average: m = 2-la ${pct(M_STATS[1].credit)} trees-ku Credit root, m = 4-la ${pct(M_STATS[3].credit)}; forest Kavya-va m = 2-la ${pct(M_STATS[1].approve)} thadava, m = 4-la ${pct(M_STATS[3].approve)} thadava approve pannudhu.` } },
    say: 'Move <b>m</b>, the number of trees <b>B</b> and the <b>seed</b> (a new seed = new random draws). Each card is one tree: its allowed features (bold = chosen), its root, and its vote on Kavya. Below: the vote count, the OOB error of this forest, and the averages over 200 forests.',
    say_tg: '<b>m</b>, trees ennikkai <b>B</b>, <b>seed</b> (pudhu seed = pudhu random draws)-a nagatthunga. Ovvoru card-um oru tree: allow aana features (bold = choose aanadhu), root, Kavya-ku vote. Keezha: vote count, indha forest-oda OOB error, 200 forests-oda averages.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="sl"></div><div class="cards"></div><div class="zlegend"><span class="z-ok">✅ ${L2('m = 2 (√4): trees split on different documents', 'm = 2 (√4): trees vera vera documents-la split')}</span><span class="z-mid">⚠ ${L2('m = 1: forced, weak splits · m = 3: Credit returns often', 'm = 1: kattaayam, weak splits · m = 3: Credit adikkadi varum')}</span><span class="z-bad">❌ ${L2('m = 4: bagging, Credit everywhere', 'm = 4: bagging, ella idathulayum Credit')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('m against Credit roots, votes and OOB error, averaged over 200 forests of 25 trees (impact table)', 'm vs Credit roots, votes, OOB error, 25-tree forests 200-oda average (impact table)')}</div><div class="imp"></div>`;
      let m = 2, B = 7, seed = 1;
      const sl = el.querySelector('.sl');
      const go = () => {
        const F = growForest(B, m, seed), yes = sum(F.map(T_ => T_.vote)), oob = forestOOB(F), cr = F.filter(T_ => T_.f === 1).length;
        const z = m === 2 ? 'ok' : m === 4 ? 'bad' : 'mid';
        el.querySelector('.cards').innerHTML = F.slice(0, 25).map(T_ => stump(`${L2('Tree', 'Tree')} ${T_.t + 1} · ${rowsTxt(T_.rows)}`, T_.f, { sub: `${FEATS.map((f, j) => T_.feats.includes(j) ? (j === T_.f ? `<b style="color:${FCOL[j]}">${f}</b>` : f) : '').filter(Boolean).join(', ')} · Kavya → ${T_.vote ? 'A' : 'R'}`, bg: T_.vote ? '#e6f4f1' : '#fdecea' })).join('');
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>m = 2</b>: ${cr} of ${B} trees split on Credit, the rest on other documents. Vote ${yes} A : ${B - yes} R → <b>${yes * 2 > B ? 'Approve' : 'Reject'}</b>.`, `✅ <b>m = 2</b>: ${B}-la ${cr} trees Credit-la split, meedhi vera documents-la. Vote ${yes} A : ${B - yes} R → <b>${yes * 2 > B ? 'Approve' : 'Reject'}</b>.`)
          : z === 'bad' ? L2(`❌ <b>m = 4</b> (bagging): ${cr} of ${B} trees split on Credit. The trees are near copies; vote ${yes} A : ${B - yes} R → <b>${yes * 2 > B ? 'Approve' : 'Reject'}</b>.`, `❌ <b>m = 4</b> (bagging): ${B}-la ${cr} trees Credit-la split. Trees kittatthatta copies; vote ${yes} A : ${B - yes} R → <b>${yes * 2 > B ? 'Approve' : 'Reject'}</b>.`)
          : m === 1 ? L2(`⚠ <b>m = 1</b>: each tree must use the one feature it drew, good or bad (Income splits are nearly useless). Vote ${yes} A : ${B - yes} R.`, `⚠ <b>m = 1</b>: ovvoru tree-um edutha ore feature-a use pannanum, nalladho mosamo (Income splits kittatthatta use illa). Vote ${yes} A : ${B - yes} R.`)
          : L2(`⚠ <b>m = 3</b>: Credit is allowed in 3 of every 4 trees, so it wins most roots (${cr} of ${B}). Vote ${yes} A : ${B - yes} R.`, `⚠ <b>m = 3</b>: 4-la 3 trees-la Credit allow, so perumbaalum roots-a jeyikkum (${B}-la ${cr}). Vote ${yes} A : ${B - yes} R.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${yes} A : ${B - yes} R · OOB ${oob.wrong}/${oob.used}</div>${tex(`P(\\text{Credit allowed}) = \\frac{${m}}{4} = ${f2(m / 4)}`)}${tex(`\\text{Credit roots} = \\frac{${cr}}{${B}} = ${f3(cr / B)}`)}${tex(`\\text{OOB error} = \\frac{${oob.wrong}}{${oob.used}} = ${f3(oob.err)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>m</th><th>P(Credit allowed)</th><th>${L2('Credit roots', 'Credit roots')}</th><th>${L2('forests approving Kavya', 'Kavya-va approve pannura forests')}</th><th>${L2('mean OOB error', 'mean OOB error')}</th><th>zone</th></tr>${M_STATS.map(s => `<tr class="${s.m === m ? 'cur' : ''}"><td>${s.m}</td><td>${f2(s.m / 4)}</td><td>${pct(s.credit)}</td><td>${pct(s.approve)}</td><td>${f3(s.oob)}</td><td>${s.m === 2 ? '✅' : s.m === 4 ? '❌' : '⚠'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(sl, { label: 'm (features per tree)', min: 1, max: 4, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      MK.slider(sl, { label: 'B (trees)', min: 1, max: 25, step: 2, value: B, fmt: v => String(v), onInput: v => { B = v; go(); } });
      MK.slider(sl, { label: 'seed', min: 1, max: 50, step: 1, value: seed, fmt: v => String(v), onInput: v => { seed = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: Gini-decrease importance', tag: 'Exam working',
    intro: { word: 'MDI importance, the exam way', plain: 'An exam question draws a small tree with the class counts at every node. For each split you compute the Gini before, the weighted Gini after, the decrease weighted by the share of rows, then add per feature and normalise.',
      maths: `${T(R`\Delta_t = \tfrac{N_t}{N}\big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\big)`)}; ${T(R`\text{Imp}(j) = \sum_{t:\,v(t) = j}\Delta_t \,\big/\, \sum_t \Delta_t`)}.`,
      ml: 'This is what scikit-learn does inside <code>tree.feature_importances_</code>; a forest averages these over its trees.',
      eg: 'Default tree: root Credit [5, 5] → [4, 1]; House at [4, 1] → [3, 0]; Income at [1, 4] → [1, 1]. Importances Credit 0.6, House 0.2, Income 0.2.',
      tg: { plain: 'Exam question ovvoru node-layum class counts-oda oru chinna tree varaiyum. Ovvoru split-kkum munnaadi Gini, appuram weighted Gini, rows pangu-aal weight panna sarivu kandupidichu, feature-padi add panni normalise pannanum.',
        maths: `${T(R`\Delta_t = \tfrac{N_t}{N}\big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\big)`)}; ${T(R`\text{Imp}(j) = \sum_{t:\,v(t) = j}\Delta_t \,\big/\, \sum_t \Delta_t`)}.`,
        ml: 'scikit-learn <code>tree.feature_importances_</code>-kulla pannuradhu idhe; forest idha trees mela average pannum.',
        eg: 'Default tree: root Credit [5, 5] → [4, 1]; [4, 1]-la House → [3, 0]; [1, 4]-la Income → [1, 1]. Importances Credit 0.6, House 0.2, Income 0.2.' } },
    say: 'For up to three split nodes type the feature, the class counts at the node [class 1, class 2] and the counts in its <b>left</b> child; the right child is the rest. N is the number of rows at the root. Every exam step appears below.',
    say_tg: 'Moonu split nodes varaikkum feature, node-la class counts [class 1, class 2], adhoda <b>left</b> child counts type pannunga; right child = meedhi. N = root-la rows ennikkai. Ovvoru exam step-um keezha varum.',
    widget(el){
      const DEF = [[1, 5, 5, 4, 1], [3, 4, 1, 3, 0], [0, 1, 4, 1, 1]];
      const opt = sel => FEATS.map((f, j) => `<option value="${j}"${j === sel ? ' selected' : ''}>${f}</option>`).join('');
      el.innerHTML = `<div class="calcin"><label>N (${L2('rows at the root', 'root-la rows')})<input type="number" min="1" step="1" data-k="N" value="10"></label>${DEF.map((d, i) => `<label>${L2('Node', 'Node')} ${i + 1}: ${L2('feature', 'feature')}<select data-k="f${i}">${opt(d[0])}</select></label><label>${L2('node counts', 'node counts')} c1<input type="number" min="0" step="1" data-k="p${i}a" value="${d[1]}"></label><label>c2<input type="number" min="0" step="1" data-k="p${i}b" value="${d[2]}"></label><label>${L2('left child', 'left child')} c1<input type="number" min="0" step="1" data-k="l${i}a" value="${d[3]}"></label><label>c2<input type="number" min="0" step="1" data-k="l${i}b" value="${d[4]}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('valid counts, every split lowers the Gini', 'sariyaana counts, ovvoru split-um Gini-a korakkum')}</span><span class="z-mid">⚠ ${L2('a split with a tiny decrease (< 0.01): weak, maybe noise', 'romba chinna sarivu (< 0.01) split: weak, noise-aa irukkalaam')}</span><span class="z-bad">❌ ${L2('impossible counts (child bigger than its node, node bigger than N)', 'mudiyaadha counts (child node-a vida periyadhu, node N-a vida periyadhu)')}</span></div><div class="outlab">${L2('Node by node (impact table)', 'Node by node (impact table)')}</div><div class="imp"></div>`;
      const num = k => { const e = el.querySelector(`[data-k="${k}"]`); const v = parseFloat(e && e.value); return Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0; };
      const fv = i => { const e = el.querySelector(`[data-k="f${i}"]`); const v = parseInt(e && e.value, 10); return v >= 0 && v < 4 ? v : DEF[i][0]; };
      const go = () => {
        const N = num('N'), nodes = [0, 1, 2].map(i => { const P = [num(`p${i}a`), num(`p${i}b`)], Lc = [num(`l${i}a`), num(`l${i}b`)], Rc = [P[0] - Lc[0], P[1] - Lc[1]], nt = P[0] + P[1], nl = Lc[0] + Lc[1], nr = Rc[0] + Rc[1]; const bad = Rc[0] < 0 || Rc[1] < 0 || nt > N || !N; const Gt = giniC(P), Gl = giniC(Lc), Gr = giniC(Rc); const after = nt ? nl / nt * Gl + (nr > 0 ? nr : 0) / nt * Gr : 0; const dec = !bad && nt && N ? nt / N * (Gt - after) : 0; return { i, f: fv(i), P, Lc, Rc, nt, nl, nr, Gt, Gl, Gr, after, dec, bad, used: nt > 0 }; }).filter(o => o.used);
        const box = el.querySelector('.mlwork');
        if (!nodes.length || !N){ box.innerHTML = `<p>${L2('Type N and the counts of at least one node.', 'N-um kammiyaa oru node-oda counts-um type pannunga.')}</p>`; el.querySelector('.zv').innerHTML = `<div class="zverdict z-bad">${L2('❌ Nothing to compute yet.', '❌ Innum calculate panna onnum illa.')}</div>`; el.querySelector('.imp').innerHTML = ''; return; }
        const anyBad = nodes.some(o => o.bad), weak = nodes.filter(o => !o.bad && o.dec < 0.01);
        const imp = [0, 0, 0, 0]; nodes.forEach(o => { if (!o.bad) imp[o.f] += o.dec; }); const tot = sum(imp);
        let h = '<ol class="mh-steps">';
        nodes.forEach(o => {
          h += `<li><div class="mh-st"><b>${L2('Node', 'Node')} ${o.i + 1} (${FEATS[o.f]})</b> · ${o.nt} ${L2('rows', 'rows')} [${o.P.join(', ')}] → ${L2('left', 'left')} [${o.Lc.join(', ')}], ${L2('right', 'right')} [${o.Rc.join(', ')}]</div>`;
          if (o.bad){ h += `<div class="warn">${L2('These counts are impossible: the left child cannot have more than its node, and a node cannot have more rows than N.', 'Indha counts mudiyaadhu: left child node-a vida adhigam irukka mudiyaadhu, node N-a vida adhiga rows irukka mudiyaadhu.')}</div></li>`; return; }
          h += `<div class="mh-sm">${tex(`G_t = 1 - (\\tfrac{${o.P[0]}}{${o.nt}})^2 - (\\tfrac{${o.P[1]}}{${o.nt}})^2 = ${f4(o.Gt)}`)}</div><div class="mh-sm">${tex(`G_L = ${f4(o.Gl)},\\quad G_R = ${f4(o.Gr)}`)}</div><div class="mh-sm">${tex(`\\tfrac{${o.nl}}{${o.nt}}(${f4(o.Gl)}) + \\tfrac{${o.nr}}{${o.nt}}(${f4(o.Gr)}) = ${f4(o.after)}`)}</div><div class="mh-sm">${tex(`\\Delta = \\tfrac{${o.nt}}{${N}}(${f4(o.Gt)} - ${f4(o.after)}) = ${f4(o.dec)}`)}</div></li>`;
        });
        h += `<li><div class="mh-st"><b>${L2('Add per feature and normalise', 'Feature-padi add panni normalise')}</b></div>${tex(`\\textstyle\\sum \\Delta = ${f4(tot)}`)}${FEATS.map((f, j) => imp[j] > 0 || nodes.some(o => o.f === j) ? `<div class="mh-sm">${tex(`\\text{${f}}: \\tfrac{${f4(imp[j])}}{${f4(tot)}} = ${tot > 0 ? f3(imp[j] / tot) : '0'}`)}</div>` : '').join('')}</li></ol><div class="mh-ans">${tot > 0 ? FEATS.map((f, j) => `${f} ${f3(imp[j] / tot)}`).join(' · ') : L2('No decrease: every importance is 0.', 'Sarivu illa: ovvoru importance-um 0.')}</div>`;
        box.innerHTML = h;
        const z = anyBad ? 'bad' : weak.length ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? L2('❌ Some counts are impossible; fix them (the right child is node − left child).', '❌ Sila counts mudiyaadhu; sari pannunga (right child = node − left child).') : z === 'mid' ? L2(`⚠ Node ${weak.map(o => o.i + 1).join(', ')} lowers the Gini by less than 0.01: a weak split that adds almost no importance.`, `⚠ Node ${weak.map(o => o.i + 1).join(', ')} Gini-a 0.01-ku kammiyaa korakkudhu: weak split, importance kittatthatta serkkaadhu.`) : L2(`✅ Total decrease ${f4(tot)}. Biggest share: <b>${FEATS[imp.indexOf(Math.max(...imp))]}</b> (${tot > 0 ? f3(Math.max(...imp) / tot) : '0'}).`, `✅ Mottha sarivu ${f4(tot)}. Periya pangu: <b>${FEATS[imp.indexOf(Math.max(...imp))]}</b> (${tot > 0 ? f3(Math.max(...imp) / tot) : '0'}).`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('node', 'node')}</th><th>${L2('feature', 'feature')}</th><th>N<sub>t</sub>/N</th><th>G<sub>t</sub></th><th>${L2('G after', 'G appuram')}</th><th>Δ</th><th>zone</th></tr>${nodes.map(o => `<tr class="${o.bad ? '' : 'cur'}"><td>${o.i + 1}</td><td>${FEATS[o.f]}</td><td>${N ? f2(o.nt / N) : '—'}</td><td>${f4(o.Gt)}</td><td>${f4(o.after)}</td><td>${o.bad ? '—' : f4(o.dec)}</td><td>${o.bad ? '❌' : o.dec < 0.01 ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(x => { x.oninput = go; x.onchange = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'A mini Random Forest by hand: 3 stumps, a vote and the OOB error', kind: 'Data written in the code',
    say: 'The loan table of the slides is <b>written into the code</b> (rows 0 … 7 are applicants A … H). Each of the 3 trees gets its bootstrap rows and its 2 allowed features; <code>best_split</code> tries those features with the weighted Gini and <code>leaf_vote</code> reads the majority on Kavya\'s side. Then every row is tested only on the trees that did not see it (OOB). Press <b>Trace step by step</b> (or <b>Run</b> if the tracer stops) and compare every number with slides 8 – 10.',
    say_tg: 'Slides-oda loan table <b>code-laye ezhudhirukku</b> (rows 0 … 7 = applicants A … H). Moonu trees ovvonnukkum adhoda bootstrap rows, 2 allow aana features; <code>best_split</code> andha features-a weighted Gini-oda try pannum, <code>leaf_vote</code> Kavya side-oda majority-a padikkum. Appuram ovvoru row-um adha paakkaadha trees-la mattum test aagum (OOB). <b>Trace step by step</b> press pannunga (tracer ninnaa <b>Run</b>), ovvoru number-ayum slides 8 – 10-oda compare pannunga.',
    code: `${PY_LOAN}

${PY_GINI}

${PY_SPLIT}

${PY_LEAF}

${PY_FOREST}

wrong = 0
for i in range(8):
    vs = [leaf_vote(rows, f, X[i][f]) for rows, f in trees if i not in rows]
    pred = 1 if sum(vs) * 2 > len(vs) else 0
    wrong += pred != y[i]
print("OOB error =", wrong, "/ 8 =", wrong / 8)`,
    vars: [['rows', 'the bootstrap sample of one tree (row numbers, repeats allowed)', 'given in <code>samples</code>', 'D<sub>b</sub>'], ['feats', 'the m = 2 features that tree may use', 'given in <code>subsets</code>', 'F'], ['left, right', 'rows on the 1 side and the 0 side of feature f', 'list comprehensions on X[r][f]', 'yes / no side'], ['g', 'weighted Gini of a split', 'n<sub>L</sub>/n · G<sub>L</sub> + n<sub>R</sub>/n · G<sub>R</sub>', 'G<sub>split</sub>'], ['f', 'the chosen feature of the tree', 'smallest g among feats', 'j*'], ['v, votes', 'one tree\'s vote for Kavya, and all votes', 'majority of the leaf she falls into', 'h<sub>b</sub>(x)'], ['vs, wrong', 'OOB votes for row i, and the OOB mistakes', 'only trees with i not in rows', 'OOB error']],
    vars_tg: [['oru tree-oda bootstrap sample (row numbers, repeats ok)', '<code>samples</code>-la kuduthirukku'], ['andha tree use pannalaam-na m = 2 features', '<code>subsets</code>-la kuduthirukku'], ['feature f-oda 1 side, 0 side rows', 'X[r][f] mela list comprehensions'], ['oru split-oda weighted Gini', 'n<sub>L</sub>/n · G<sub>L</sub> + n<sub>R</sub>/n · G<sub>R</sub>'], ['tree choose panna feature', 'feats-la kammi g'], ['oru tree Kavya-ku vote, ella votes', 'ava vizhura leaf-oda majority'], ['row i-ku OOB votes, OOB thappugal', 'rows-la i illaadha trees mattum']],
    help: { problem: 'Grow the 3-tree forest of the slides, let it vote on Kavya (High, Bad, Salaried, House) and find its OOB error.',
      formulas: [[R`G_{\text{split}} = \tfrac{n_L}{n}G_L + \tfrac{n_R}{n}G_R`, L2s('weighted Gini of a split', 'oru split-oda weighted Gini')], [R`\text{OOB error} = \tfrac1n\sum_i[\hat y_{\text{OOB}}(x_i) \ne y_i]`, L2s('out-of-bag error', 'out-of-bag error')]],
      steps: [['Tree 1: Income 0.3, Credit 0.1875.', R`\text{Credit};\ \text{Kavya Bad} \to 0`], ['Tree 2: Salaried 0.4667, House 0.2.', R`\text{House};\ \text{Kavya Yes} \to 1`], ['Tree 3: Income 0.5, Salaried 0.2.', R`\text{Salaried} \to 1`], ['Vote.', R`[0, 1, 1] \Rightarrow 1`], ['OOB: B and H wrong.', R`\tfrac28 = 0.25`]],
      answer: 'Credit / House / Salaried stumps, votes [0, 1, 1], forest says 1 (approve), OOB error 2/8 = 0.25.',
      tg: { problem: 'Slides-oda 3-tree forest-a valarthu, Kavya-ku (High, Bad, Salaried, House) vote poda vechu, OOB error kandupidinga.',
        steps: ['Tree 1: Income 0.3, Credit 0.1875.', 'Tree 2: Salaried 0.4667, House 0.2.', 'Tree 3: Income 0.5, Salaried 0.2.', 'Vote.', 'OOB: B, H thappu.'],
        answer: 'Credit / House / Salaried stumps, votes [0, 1, 1], forest 1 (approve), OOB error 2/8 = 0.25.' } } },

  { t: 'Gini-decrease (MDI) importance by hand, then a forest average', kind: 'Data written in the code',
    say: 'Each split node of the 10-applicant tree is <b>written into the code</b> as (feature, rows at the node, [class counts], [left child counts]). The program computes the weighted Gini decrease of every node, adds it per feature and normalises, exactly as on slide 11. Then it averages three trees\' importances, as a forest does.',
    say_tg: '10-applicant tree-oda ovvoru split node-um (feature, node-la rows, [class counts], [left child counts])-aa <b>code-laye ezhudhirukku</b>. Program ovvoru node-oda weighted Gini sarivu kandupidichu, feature-padi add panni normalise pannum, slide 11 maadhiriye. Appuram forest pannura maadhiri moonu trees importances-a average pannum.',
    code: `FEATS = ["Income", "Credit", "Salaried", "House"]
N = 10
nodes = [("Credit", 10, [5, 5], [4, 1]),   # root: Good side [4, 1], Bad side [1, 4]
         ("House",   5, [4, 1], [3, 0]),   # under Good: Yes [3, 0], No [1, 1]
         ("Income",  5, [1, 4], [1, 1])]   # under Bad: High [1, 1], Low [0, 3]

def gini(c):
    n = sum(c)
    return 1 - sum((k / n) ** 2 for k in c) if n else 0.0

imp = {f: 0.0 for f in FEATS}
for f, n_t, parent, left in nodes:
    right = [parent[0] - left[0], parent[1] - left[1]]
    n_l, n_r = sum(left), sum(right)
    after = n_l / n_t * gini(left) + n_r / n_t * gini(right)
    dec = n_t / N * (gini(parent) - after)
    imp[f] += dec
    print(f, "decrease =", round(dec, 4))
total = sum(imp.values())
tree_a = {f: round(imp[f] / total, 3) for f in FEATS}
print("tree a:", tree_a)

tree_b = {"Income": 0.0, "Credit": 0.2, "Salaried": 0.3, "House": 0.5}
tree_c = {"Income": 0.3, "Credit": 0.7, "Salaried": 0.0, "House": 0.0}
forest = {f: round((tree_a[f] + tree_b[f] + tree_c[f]) / 3, 4) for f in FEATS}
print("forest:", forest)`,
    vars: [['nodes', 'the split nodes: feature, N<sub>t</sub>, node counts, left counts', 'written in the code', 'the tree'], ['right', 'counts of the right child', 'node − left', '[1, 4], [1, 1], [0, 3]'], ['after', 'weighted Gini of the two children', 'N<sub>L</sub>/N<sub>t</sub> G<sub>L</sub> + N<sub>R</sub>/N<sub>t</sub> G<sub>R</sub>', '0.32, 0.2, 0.2'], ['dec', 'weighted decrease of the node', 'N<sub>t</sub>/N × (G<sub>t</sub> − after)', '0.18, 0.06, 0.06'], ['imp', 'sum of decreases per feature', '<code>imp[f] += dec</code>', 'raw importance'], ['tree_a', 'normalised importances of this tree', 'imp[f] / total', '0.6, 0.2, 0.2'], ['forest', 'mean of three trees\' importances', '(a + b + c) / 3', 'Credit 0.5']],
    vars_tg: [['split nodes: feature, N<sub>t</sub>, node counts, left counts', 'code-la ezhudhirukku'], ['right child counts', 'node − left'], ['rendu children-oda weighted Gini', 'N<sub>L</sub>/N<sub>t</sub> G<sub>L</sub> + N<sub>R</sub>/N<sub>t</sub> G<sub>R</sub>'], ['node-oda weighted sarivu', 'N<sub>t</sub>/N × (G<sub>t</sub> − after)'], ['feature-padi sarivugal sum', '<code>imp[f] += dec</code>'], ['indha tree-oda normalised importances', 'imp[f] / total'], ['moonu trees importances mean', '(a + b + c) / 3']],
    help: { problem: 'Find the MDI importances of the 10-applicant tree, then the forest importance from three trees.',
      formulas: [[R`\Delta_t = \tfrac{N_t}{N}\big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\big)`, L2s('weighted decrease of a node', 'node-oda weighted sarivu')]],
      steps: [['Root on Credit.', R`1.0 \times (0.5 - 0.32) = 0.18`], ['House node.', R`0.5 \times (0.32 - 0.2) = 0.06`], ['Income node.', R`0.5 \times (0.32 - 0.2) = 0.06`], ['Normalise by 0.30.', R`0.6,\ 0.2,\ 0.2,\ 0`], ['Forest Credit.', R`\tfrac{0.6 + 0.2 + 0.7}{3} = 0.5`]],
      answer: 'Tree a: Credit 0.6, House 0.2, Income 0.2; forest: Income 0.1667, Credit 0.5, Salaried 0.1, House 0.2333.',
      tg: { problem: '10-applicant tree-oda MDI importances, appuram moonu trees-la irundhu forest importance kandupidinga.',
        steps: ['Root Credit-la.', 'House node.', 'Income node.', '0.30-aal normalise.', 'Forest Credit.'],
        answer: 'Tree a: Credit 0.6, House 0.2, Income 0.2; forest: Income 0.1667, Credit 0.5, Salaried 0.1, House 0.2333.' } } },

  { t: 'Single tree vs bagging vs Random Forest (scikit-learn)', kind: 'Library: scikit-learn',
    say: 'A synthetic data set with <b>1000 rows and 20 features</b> (5 informative, 5 redundant, 10 noise). We train a single tree, bagging (100 trees, all features), a Random Forest (100 trees, <code>max_features="sqrt"</code>, <code>oob_score=True</code>) and Extra Trees, compare test accuracy, print the OOB scores and the top-5 importances, and count which feature each forest uses at the root. Press <b>Run</b> (scikit-learn loads in a few seconds; your numbers may differ slightly from ours).',
    say_tg: '<b>1000 rows, 20 features</b> irukura synthetic data set (5 informative, 5 redundant, 10 noise). Single tree, bagging (100 trees, ella features), Random Forest (100 trees, <code>max_features="sqrt"</code>, <code>oob_score=True</code>), Extra Trees train panni, test accuracy compare panni, OOB scores, top-5 importances print panni, ovvoru forest-um root-la endha feature use pannudhu nu ennrom. <b>Run</b> press pannunga (scikit-learn load aaga konjam seconds; unga numbers namma-vadhu-la irundhu konjam maaralaam).',
    code: `from collections import Counter
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import BaggingClassifier, RandomForestClassifier, ExtraTreesClassifier

${PY_SYN}

tree = DecisionTreeClassifier(random_state=0).fit(Xtr, ytr)
bag = BaggingClassifier(DecisionTreeClassifier(), n_estimators=100,
                        oob_score=True, random_state=0).fit(Xtr, ytr)
rf = RandomForestClassifier(n_estimators=100, max_features="sqrt",
                            oob_score=True, random_state=0).fit(Xtr, ytr)
et = ExtraTreesClassifier(n_estimators=100, random_state=0).fit(Xtr, ytr)

for name, model in [("single tree", tree), ("bagging", bag), ("random forest", rf), ("extra trees", et)]:
    print(f"{name:14s} test accuracy = {model.score(Xte, yte):.3f}")
print("training accuracy of the RF =", rf.score(Xtr, ytr), "(means nothing)")
print("OOB accuracy: bagging", round(bag.oob_score_, 3), " RF", round(rf.oob_score_, 3))

order = rf.feature_importances_.argsort()[::-1][:5]
for j in order:
    print(f"x{j}: importance {rf.feature_importances_[j]:.3f}")

print("root features, bagging:", Counter(int(e.tree_.feature[0]) for e in bag.estimators_).most_common(3))
print("root features, RF     :", Counter(int(e.tree_.feature[0]) for e in rf.estimators_).most_common(3))`,
    vars: [['X, y', '1000 rows × 20 features, 2 classes', '<code>make_classification</code>', 'D'], ['Xtr, Xte', '70% for training, 30% for testing', '<code>train_test_split</code>', ''], ['bag', '100 bagged trees (all features at every split)', '<code>BaggingClassifier</code>', 'm = p'], ['rf', '100 trees with √20 → 4 features per split', '<code>max_features="sqrt"</code>', 'm = 4'], ['oob_score_', 'accuracy on the out-of-bag rows', '<code>oob_score=True</code>', 'OOB'], ['feature_importances_', 'MDI importance of each feature (sums to 1)', 'mean over trees', 'MDI'], ['tree_.feature[0]', 'the feature used at the root of one tree', 'scikit-learn tree arrays', 'root split']],
    vars_tg: [['1000 rows × 20 features, 2 classes', '<code>make_classification</code>'], ['70% training, 30% testing', '<code>train_test_split</code>'], ['100 bagged trees (ovvoru split-layum ella features)', '<code>BaggingClassifier</code>'], ['split-ku √20 → 4 features-oda 100 trees', '<code>max_features="sqrt"</code>'], ['out-of-bag rows-la accuracy', '<code>oob_score=True</code>'], ['ovvoru feature-oda MDI importance (mottham 1)', 'trees mela mean'], ['oru tree-oda root-la use aana feature', 'scikit-learn tree arrays']],
    help: { problem: 'Compare a single tree, bagging, a Random Forest and Extra Trees on 20-feature data; inspect OOB scores, importances and root features.',
      formulas: [[R`m = \lfloor\sqrt{20}\rfloor = 4`, L2s('features per split for the forest', 'forest-ku split-ku features')]],
      steps: [['Test accuracy on our run.', R`\text{tree } 0.807,\ \text{bagging } 0.840,\ \text{RF } 0.877,\ \text{ET } 0.860`], ['OOB accuracy.', R`\text{bagging } 0.836,\ \text{RF } 0.851`], ['Top features.', R`x17 > x4 > x9 > \ldots`], ['Root features: bagging almost always x17; RF spreads over x17, x4, x2, x8, …', R`\rho_{\text{RF}} < \rho_{\text{bag}}`]],
      answer: 'RF beats bagging and the single tree; bagging trees nearly all start with x17, RF trees start with many different features.',
      tg: { problem: '20-feature data-la single tree, bagging, Random Forest, Extra Trees compare panni; OOB scores, importances, root features paarunga.',
        steps: ['Namma run-la test accuracy.', 'OOB accuracy.', 'Top features.', 'Root features: bagging kittatthatta eppovum x17; RF x17, x4, x2, x8, …-la parandhu irukkum.'],
        answer: 'RF bagging-ayum single tree-ayum beat pannum; bagging trees kittatthatta ellam x17-la start, RF trees niraya vera vera features-la start.' } } },

  { t: 'A home-made forest with DecisionTreeClassifier, and the effect of max_features', kind: 'Library: numpy, scikit-learn, matplotlib',
    say: 'First we build a forest <b>ourselves</b>: a loop that draws bootstrap rows with <code>rng.randint</code>, fits <code>DecisionTreeClassifier(max_features=m)</code> (which draws m random features at every node) and votes with numpy. It should score close to scikit-learn\'s forest. Then we sweep m = 1, 2, 4, 8, 14, 20 and plot the OOB accuracy and the mean correlation between two trees\' predictions. Press <b>Run</b> (about 10 – 20 seconds).',
    say_tg: 'Modhalla <b>naame</b> oru forest kattrom: <code>rng.randint</code>-oda bootstrap rows edukkura loop, <code>DecisionTreeClassifier(max_features=m)</code> fit (adhu ovvoru node-layum m random features edukkum), numpy-oda vote. Adhu scikit-learn forest pakkathula score pannanum. Appuram m = 1, 2, 4, 8, 14, 20 sweep panni OOB accuracy-um rendu trees predictions naduvula mean correlation-um plot pannrom. <b>Run</b> press pannunga (kittatthatta 10 – 20 seconds).',
    code: `import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

${PY_SYN}

def my_forest(X, y, n_trees, m, seed=0):
    rng = np.random.RandomState(seed)
    n = len(X)
    trees = []
    for t in range(n_trees):
        rows = rng.randint(0, n, n)                      # bootstrap: with replacement
        tree = DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6))
        trees.append(tree.fit(X[rows], y[rows]))
    return trees

def forest_predict(trees, X):
    votes = np.array([t.predict(X) for t in trees])     # shape (n_trees, n_points)
    return (votes.mean(axis=0) > 0.5).astype(int)        # majority vote per point

trees = my_forest(Xtr, ytr, 100, 4)
print("home-made forest accuracy:", round((forest_predict(trees, Xte) == yte).mean(), 3))
sk = RandomForestClassifier(n_estimators=100, max_features=4, random_state=0).fit(Xtr, ytr)
print("scikit-learn forest      :", round(sk.score(Xte, yte), 3))

ms = [1, 2, 4, 8, 14, 20]
acc, rho = [], []
for m in ms:
    rf = RandomForestClassifier(n_estimators=100, max_features=m, oob_score=True,
                                random_state=0).fit(Xtr, ytr)
    P = np.array([e.predict(Xte) for e in rf.estimators_])
    C = np.corrcoef(P)
    rho.append((C.sum() - len(P)) / (len(P) * (len(P) - 1)))   # mean off-diagonal
    acc.append(rf.oob_score_)
    print(f"m = {m:2d}: OOB accuracy {acc[-1]:.3f}, mean tree correlation {rho[-1]:.3f}")

fig, ax = plt.subplots(1, 2, figsize=(9, 3.4))
ax[0].plot(ms, acc, "o-", color="#0f766e")
ax[0].set_xlabel("max_features m"); ax[0].set_ylabel("OOB accuracy")
ax[1].plot(ms, rho, "o-", color="#6d4bc2")
ax[1].set_xlabel("max_features m"); ax[1].set_ylabel("mean correlation of two trees")
plt.tight_layout()
plt.show()`,
    vars: [['rows', 'bootstrap row numbers for one tree', '<code>rng.randint(0, n, n)</code>', 'D<sub>b</sub>'], ['tree', 'one tree that draws m features at every node', '<code>DecisionTreeClassifier(max_features=m)</code>', 'h<sub>b</sub>'], ['votes', 'every tree\'s prediction for every test point', 'array of shape (100, 300)', 'h<sub>b</sub>(x)'], ['votes.mean(axis=0)', 'share of trees voting 1, per point', 'mean over the trees', 'vote share'], ['P, C', 'predictions of the 100 trees, and their correlation matrix', '<code>np.corrcoef(P)</code>', 'ρ<sub>bc</sub>'], ['rho', 'mean correlation of two different trees', 'sum of off-diagonal entries / (B(B − 1))', 'ρ'], ['acc', 'OOB accuracy for each m', '<code>rf.oob_score_</code>', 'OOB']],
    vars_tg: [['oru tree-ku bootstrap row numbers', '<code>rng.randint(0, n, n)</code>'], ['ovvoru node-layum m features edukkura oru tree', '<code>DecisionTreeClassifier(max_features=m)</code>'], ['ovvoru test point-kkum ovvoru tree prediction', '(100, 300) shape array'], ['point-ku 1-ku vote pannura trees pangu', 'trees mela mean'], ['100 trees predictions, avanga correlation matrix', '<code>np.corrcoef(P)</code>'], ['rendu vera trees-oda mean correlation', 'off-diagonal sum / (B(B − 1))'], ['ovvoru m-kkum OOB accuracy', '<code>rf.oob_score_</code>']],
    help: { problem: 'Build a forest from DecisionTreeClassifier yourself, compare it with RandomForestClassifier, and measure how m changes accuracy and tree correlation.',
      formulas: [[R`\bar\rho = \frac{1}{B(B-1)}\sum_{b \ne c}\text{corr}(h_b, h_c)`, L2s('mean correlation of two trees', 'rendu trees-oda mean correlation')]],
      steps: [['Home-made forest vs scikit-learn (m = 4): both about 0.85 – 0.88.', R`\text{similar accuracy}`], ['m = 1: low correlation, weak trees.', R`\bar\rho \approx 0.2`], ['m = 4: best region.', R`\text{OOB} \approx 0.85`], ['m = 20 (bagging): correlation highest.', R`\bar\rho \approx 0.5`]],
      answer: 'The home-made forest matches scikit-learn; correlation rises with m, accuracy peaks near √p.',
      tg: { problem: 'DecisionTreeClassifier-la irundhu naame forest katti, RandomForestClassifier-oda compare panni, m accuracy-ayum tree correlation-ayum epdi maathudhu nu alanga.',
        steps: ['Home-made forest vs scikit-learn (m = 4): rendum kittatthatta 0.85 – 0.88.', 'm = 1: kammi correlation, weak trees.', 'm = 4: best region.', 'm = 20 (bagging): correlation romba adhigam.'],
        answer: 'Home-made forest scikit-learn-oda match aagudhu; m-oda correlation yerum, accuracy √p pakkathula peak.' } } },

  { t: 'Crop yield in Tamil Nadu: a regression forest and two kinds of importance', kind: 'Real-world: numpy, scikit-learn, matplotlib',
    say: 'A <b>regression</b> forest predicts crop yield (tonnes per acre) of 400 farms from rainfall, temperature, fertilizer and soil pH. Two traps are added: <code>farm_id</code> (a unique number per farm: pure noise with 400 values) and <code>pump</code> (0/1 noise). We use <code>max_features=2</code> (p/3 for p = 6), print the OOB R², and compare MDI with <code>permutation_importance</code> on the test set in a bar chart. Press <b>Run</b>.',
    say_tg: 'Oru <b>regression</b> forest 400 farms-oda crop yield-a (tonnes per acre) rainfall, temperature, fertilizer, soil pH-la irundhu predict pannum. Rendu traps serthirukkom: <code>farm_id</code> (farm-ku oru unique number: 400 values irukura pure noise), <code>pump</code> (0/1 noise). <code>max_features=2</code> (p = 6-ku p/3) use panni, OOB R² print panni, test set-la MDI-a <code>permutation_importance</code>-oda bar chart-la compare pannrom. <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

${PY_CROP}
Xtr, Xte, ytr, yte = train_test_split(X, yield_t, test_size=0.3, random_state=0)

rf = RandomForestRegressor(n_estimators=200, max_features=2, oob_score=True,
                           random_state=0).fit(Xtr, ytr)
print("OOB R2  =", round(rf.oob_score_, 3))
print("test R2 =", round(rf.score(Xte, yte), 3))

pi = permutation_importance(rf, Xte, yte, n_repeats=10, random_state=0)
for name, mdi, perm in zip(names, rf.feature_importances_, pi.importances_mean):
    print(f"{name:12s} MDI {mdi:.3f}   permutation {perm:.3f}")

print("farm A:", round(rf.predict([[900, 29, 150, 6.8, 7, 1]])[0], 2), "t/acre")
print("highest yield in training =", round(ytr.max(), 2))

x = np.arange(len(names))
plt.bar(x - 0.2, rf.feature_importances_, 0.4, label="MDI (training)", color="#0f766e")
plt.bar(x + 0.2, pi.importances_mean, 0.4, label="permutation (test)", color="#2e44b8")
plt.xticks(x, names, rotation=20)
plt.ylabel("importance")
plt.legend()
plt.tight_layout()
plt.show()`,
    vars: [['X', '400 farms × 6 columns (4 real, 2 noise)', '<code>np.column_stack</code>', 'D'], ['yield_t', 'tonnes per acre: a known formula plus noise', 'rain, fertilizer, temperature, pH', 'y'], ['rf', '200 regression trees, 2 features per split', '<code>RandomForestRegressor(max_features=2)</code>', 'm = p/3'], ['oob_score_', 'R² on the out-of-bag farms', '<code>oob_score=True</code>', 'OOB R²'], ['feature_importances_', 'MDI: variance decrease shares (training data)', 'mean over trees', 'MDI'], ['pi.importances_mean', 'drop in test R² when a column is shuffled (10 times)', '<code>permutation_importance</code>', 'PI'], ['predict', 'yield for a new farm: the average of 200 trees', '<code>rf.predict</code>', 'f̂(x)']],
    vars_tg: [['400 farms × 6 columns (4 real, 2 noise)', '<code>np.column_stack</code>'], ['tonnes per acre: theriyum formula + noise', 'rain, fertilizer, temperature, pH'], ['200 regression trees, split-ku 2 features', '<code>RandomForestRegressor(max_features=2)</code>'], ['out-of-bag farms-la R²', '<code>oob_score=True</code>'], ['MDI: variance sarivu pangugal (training data)', 'trees mela mean'], ['oru column shuffle panna test R² drop (10 thadava)', '<code>permutation_importance</code>'], ['pudhu farm-ku yield: 200 trees average', '<code>rf.predict</code>']],
    help: { problem: 'Predict crop yield with a regression forest and decide which features really matter.',
      formulas: [[R`\hat f(x) = \tfrac1B\sum_b h_b(x)`, L2s('regression forest: average of the trees', 'regression forest: trees average')], [R`\text{PI}(j) = R^2 - R^2_{\text{shuffled } j}`, L2s('permutation importance in R² units', 'R² units-la permutation importance')]],
      steps: [['m for p = 6 (regression).', R`\lfloor 6/3 \rfloor = 2`], ['Scores on our run.', R`\text{OOB } R^2 = 0.783,\ \text{test } R^2 = 0.747`], ['Rainfall: MDI 0.454, PI 0.932 (the main driver).', R`\text{both high}`], ['farm_id: MDI 0.072 but PI 0.000.', R`\text{MDI fooled by 400 values}`], ['pump: MDI 0.009, PI −0.004.', R`\text{noise}`]],
      answer: 'Rainfall, temperature, fertilizer, soil pH matter; farm_id only looks important to MDI; a forest never predicts above the largest training yield.',
      tg: { problem: 'Regression forest-oda crop yield predict panni, endha features unmaiyaave mukkiyam nu mudivu pannunga.',
        steps: ['p = 6-ku m (regression).', 'Namma run-la scores.', 'Rainfall: MDI 0.454, PI 0.932 (main driver).', 'farm_id: MDI 0.072 aana PI 0.000.', 'pump: MDI 0.009, PI −0.004.'],
        answer: 'Rainfall, temperature, fertilizer, soil pH mukkiyam; farm_id MDI-ku mattum important-aa theriyum; forest periya training yield-ku mela predict pannave pannaadhu.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
p_class, p_reg = 30, 12
print(int(math.sqrt(p_class)), p_reg // 3)`, opts: ['5 4', '5.48 4.0', '6 3'], ans: '5 4',
    why: '√30 = 5.48 and int() cuts it to 5 (the classification rule, what max_features="sqrt" gives); 12 // 3 = 4 (the p/3 regression rule).',
    why_tg: '√30 = 5.48, int() adha 5-aa vettum (classification rule, max_features="sqrt" kudukkuradhu); 12 // 3 = 4 (p/3 regression rule).' },
  { lv: 'b', code: `from collections import Counter
votes = ["Approve", "Reject", "Approve", "Approve", "Reject"]
print(Counter(votes).most_common(1)[0])`, opts: ["('Approve', 3)", "('Reject', 2)", 'Approve'], ans: "('Approve', 3)",
    why: 'Counter counts the votes; most_common(1) returns a list with the top (label, count) pair, and [0] takes that pair: 3 of 5 trees say Approve.',
    why_tg: 'Counter votes-a ennum; most_common(1) top (label, count) jodi irukura list return pannum, [0] andha jodi-a edukkum: 5-la 3 trees Approve.' },
  { lv: 'b', code: `n = 8
print(round((1 - 1 / n) ** n, 3))`, opts: ['0.344', '0.368', '0.125'], ans: '0.344',
    why: '(7/8)^8 = 0.3436: the chance that one row is never drawn in a bootstrap sample of 8. It approaches e^(−1) = 0.368 only for large n.',
    why_tg: '(7/8)^8 = 0.3436: 8-row bootstrap sample-la oru row edukkave padaadha chance. Periya n-ku mattum e^(−1) = 0.368-a nerungum.' },
  { lv: 'a', code: `rho, s2, B = 0.5, 4.0, 100
print(rho * s2 + (1 - rho) * s2 / B)`, opts: ['2.02', '2.0', '0.04'], ans: '2.02',
    why: 'ρσ² = 0.5 × 4 = 2 and (1 − ρ)σ²/B = 0.5 × 4 / 100 = 0.02, total 2.02. Even 100 trees leave the 2 that comes from the correlation.',
    why_tg: 'ρσ² = 0.5 × 4 = 2, (1 − ρ)σ²/B = 0.5 × 4 / 100 = 0.02, mottham 2.02. 100 trees-um correlation-la irundhu vara 2-a vittudum.' },
  { lv: 'a', code: `sample = [1, 1, 2, 2, 3, 5, 5, 7]
print(sorted(set(range(8)) - set(sample)))`, opts: ['[0, 4, 6]', '[4, 6]', '[0, 4, 6, 8]'], ans: '[0, 4, 6]',
    why: 'Rows 0 … 7 minus the rows drawn {1, 2, 3, 5, 7} leaves 0, 4, 6: these are A, E, G, the out-of-bag rows of tree 1.',
    why_tg: 'Rows 0 … 7-la edutha {1, 2, 3, 5, 7}-a kazhicha 0, 4, 6 meedhi: idhu A, E, G, tree 1-oda out-of-bag rows.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A classification data set has <b>p = 30</b> features. What m (max_features) does the √p rule give (round down)?', ans: 5, tol: 0, unit: 'features', hint: '√30 is between 5 and 6.',
    trap: v => v === 10 ? 'p/3 = 10 is the regression rule. For classification use √p.' : v === 6 ? 'Round down: √30 = 5.48 → 5.' : '',
    steps: [['Square root.', R`\sqrt{30} = 5.477`], ['Round down.', R`m = 5`]], answer: 'm = 5',
    tg: { q: 'Oru classification data set-la <b>p = 30</b> features. √p rule enna m (max_features) kudukkum (round down)?', hint: '√30, 5-kkum 6-kkum naduvula.', steps: ['Square root.', 'Round down.'], answer: 'm = 5', trap: 'p/3 = 10 regression rule. Classification-ku √p.' } },
  { lv: 'b', q: 'A <b>regression</b> forest is trained on <b>p = 18</b> features. What m does Breiman\'s p/3 rule give?', ans: 6, tol: 0, unit: 'features', hint: 'Divide p by 3.',
    trap: v => v === 4 ? 'That is √18 rounded down: the classification rule. For regression use p/3.' : v === 18 ? '18 is all features: that is bagging (and scikit-learn\'s regressor default), not the p/3 rule.' : '',
    steps: [['Rule.', R`m = \lfloor p/3 \rfloor`], ['Value.', R`\lfloor 18/3 \rfloor = 6`]], answer: 'm = 6',
    tg: { q: '<b>p = 18</b> features-la oru <b>regression</b> forest train aagudhu. Breiman p/3 rule enna m kudukkum?', hint: 'p-a 3-aal divide pannunga.', steps: ['Rule.', 'Value.'], answer: 'm = 6', trap: 'Adhu √18 round down: classification rule. Regression-ku p/3.' } },
  { lv: 'b', q: 'A training set has <b>n = 10</b> rows. What is the probability that a given row is <b>out of bag</b> for one tree?', ans: 0.3487, tol: 0.002, unit: '', hint: 'Each of the 10 draws misses the row with probability 0.9.',
    trap: v => Math.abs(v - 0.6513) < 0.003 ? 'That is the chance the row IS in the sample. Out of bag = 0.9^10.' : Math.abs(v - 0.1) < 0.003 ? '0.1 is the chance of one draw picking it. All 10 draws must miss: 0.9^10.' : Math.abs(v - 0.368) < 0.002 ? '0.368 is the limit for large n. For n = 10 compute 0.9^10.' : '',
    steps: [['One draw misses the row.', R`1 - \tfrac1{10} = 0.9`], ['All 10 independent draws miss it.', R`0.9^{10} = 0.3487`]], answer: '0.349 (about 34.9%)',
    tg: { q: 'Training set-la <b>n = 10</b> rows. Oru row oru tree-ku <b>out of bag</b> aaga probability enna?', hint: '10 draws ovvonnum 0.9 probability-la andha row-a miss pannum.', steps: ['Oru draw row-a miss pannum.', '10 independent draws-um miss pannum.'], answer: '0.349 (kittatthatta 34.9%)', trap: 'Adhu row sample-la IRUKKA chance. Out of bag = 0.9^10.' } },
  { lv: 'a', q: 'Each tree has variance <b>σ² = 4</b>, two trees have correlation <b>ρ = 0.25</b>, and the forest has <b>B = 50</b> trees. Find the variance of the forest\'s average.', ans: 1.06, tol: 0.002, unit: '', hint: 'ρσ² + (1 − ρ)σ²/B.',
    trap: v => Math.abs(v - 0.08) < 0.002 ? 'σ²/B = 0.08 assumes independent trees (ρ = 0). Add the correlated part ρσ² = 1.' : Math.abs(v - 1) < 0.002 ? 'You have only ρσ². Add (1 − ρ)σ²/B = 0.06.' : '',
    steps: [['Correlated part.', R`\rho\sigma^2 = 0.25 \times 4 = 1`], ['Averaged-away part.', R`\frac{(1-\rho)\sigma^2}{B} = \frac{0.75 \times 4}{50} = 0.06`], ['Total.', R`1 + 0.06 = 1.06`]], answer: '1.06',
    tg: { q: 'Ovvoru tree-kkum <b>σ² = 4</b> variance, rendu trees-ku <b>ρ = 0.25</b> correlation, forest-la <b>B = 50</b> trees. Forest average-oda variance kandupidinga.', hint: 'ρσ² + (1 − ρ)σ²/B.', steps: ['Correlated part.', 'Average-la pogura part.', 'Mottham.'], answer: '1.06', trap: 'σ²/B = 0.08 independent trees (ρ = 0) nu assume pannudhu. Correlated part ρσ² = 1 serunga.' } },
  { lv: 'a', q: 'A tree is grown on <b>N = 10</b> rows. A node with <b>5</b> rows [1, 4] is split on Income into [1, 1] and [0, 3]. Find the node\'s <b>weighted Gini decrease</b> Δ (for MDI).', ans: 0.06, tol: 0.001, unit: '', hint: 'G before 0.32; weighted G after = 2/5 × 0.5 + 3/5 × 0 = 0.2; then multiply by 5/10.',
    trap: v => Math.abs(v - 0.12) < 0.002 ? '0.12 is the decrease inside the node. Weight it by N_t/N = 5/10.' : '',
    steps: [['Gini of the node.', R`1 - 0.2^2 - 0.8^2 = 0.32`], ['Weighted Gini after.', R`\tfrac25(0.5) + \tfrac35(0) = 0.2`], ['Weighted decrease.', R`\tfrac{5}{10}(0.32 - 0.2) = 0.06`]], answer: 'Δ = 0.06',
    tg: { q: '<b>N = 10</b> rows-la oru tree valarudhu. <b>5</b> rows [1, 4] irukura node Income-la [1, 1], [0, 3]-aa split aagudhu. Node-oda <b>weighted Gini sarivu</b> Δ (MDI-ku) kandupidinga.', hint: 'Munnaadi G 0.32; appuram weighted G = 2/5 × 0.5 + 3/5 × 0 = 0.2; appuram 5/10-aal multiply.', steps: ['Node-oda Gini.', 'Appuram weighted Gini.', 'Weighted sarivu.'], answer: 'Δ = 0.06', trap: '0.12 node-kulla sarivu. N_t/N = 5/10-aal weight pannunga.' } },
  { lv: 'a', q: 'A tree\'s split decreases are: Credit 0.18, House 0.06, Income 0.06. What is the normalised MDI importance of <b>Credit</b>?', ans: 0.6, tol: 0.002, unit: '', hint: 'Divide Credit\'s decrease by the total decrease.',
    trap: v => Math.abs(v - 0.18) < 0.002 ? '0.18 is the raw decrease. Normalise: divide by 0.18 + 0.06 + 0.06.' : '',
    steps: [['Total decrease.', R`0.18 + 0.06 + 0.06 = 0.30`], ['Credit\'s share.', R`\tfrac{0.18}{0.30} = 0.6`]], answer: '0.6',
    tg: { q: 'Oru tree-oda split sarivugal: Credit 0.18, House 0.06, Income 0.06. <b>Credit</b>-oda normalised MDI importance enna?', hint: 'Credit sarivu-a mottha sarivu-aal divide pannunga.', steps: ['Mottha sarivu.', 'Credit pangu.'], answer: '0.6', trap: '0.18 raw sarivu. Normalise: 0.18 + 0.06 + 0.06-aal divide.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'The mini forest votes on Kavya', q: 'Tree 1 sees B B C C D F F H with features {Income, Credit}; tree 2 sees A C E E G G G H with {Salaried, House}; tree 3 sees A B B E F G G G with {Income, Salaried}. Kavya: High, Bad, Salaried, House = Yes.',
    steps: [{ l: 'Tree 1, weighted Gini of Credit (Good [4, 0], Bad [1, 3]):', pre: R`G_{\text{Credit}} =`, ans: 0.1875, tol: 0.001, hint: '4/8 × 0 + 4/8 × 0.375.' },
      { l: 'Tree 1, weighted Gini of Income (High [3, 0], Low [2, 3]):', pre: R`G_{\text{Income}} =`, ans: 0.3, tol: 0.001, hint: '5/8 × 0.48.' },
      { l: 'Tree 2, weighted Gini of House (Yes [3, 0], No [1, 4]):', pre: R`G_{\text{House}} =`, ans: 0.2, tol: 0.001, hint: '5/8 × 0.32.' },
      { l: 'Number of trees that vote Approve for Kavya:', pre: R`\#\text{Approve} =`, ans: 2, tol: 0, hint: 'Tree 1 (Credit = Bad) rejects; trees 2 (House = Yes) and 3 (Salaried) approve.' },
      { l: 'Forest decision (1 = approve, 0 = reject):', pre: R`\hat y =`, ans: 1, tol: 0, hint: '2 of 3 is a majority.' }],
    answer: 'Tree 1 → Credit (0.1875 < 0.3) → Reject; tree 2 → House (0.2) → Approve; tree 3 → Salaried (0.2) → Approve; 2 : 1 → Approve.',
    tg: { t: 'Mini forest Kavya-ku vote podudhu', q: 'Tree 1 B B C C D F F H-a {Income, Credit}-oda paakkudhu; tree 2 A C E E G G G H-a {Salaried, House}-oda; tree 3 A B B E F G G G-a {Income, Salaried}-oda. Kavya: High, Bad, Salaried, House = Yes.',
      steps: ['Tree 1, Credit-oda weighted Gini (Good [4, 0], Bad [1, 3]):', 'Tree 1, Income-oda weighted Gini (High [3, 0], Low [2, 3]):', 'Tree 2, House-oda weighted Gini (Yes [3, 0], No [1, 4]):', 'Kavya-ku Approve vote podura trees ennikkai:', 'Forest mudivu (1 = approve, 0 = reject):'],
      hints: ['4/8 × 0 + 4/8 × 0.375.', '5/8 × 0.48.', '5/8 × 0.32.', 'Tree 1 (Credit = Bad) reject; trees 2 (House = Yes), 3 (Salaried) approve.', '3-la 2 majority.'], answer: 'Tree 1 → Credit (0.1875 < 0.3) → Reject; tree 2 → House (0.2) → Approve; tree 3 → Salaried (0.2) → Approve; 2 : 1 → Approve.' } },
  { lv: 'a', t: 'Gini-decrease importance of a small tree', q: 'N = 10 rows. Root [5, 5] splits on Credit into [4, 1] and [1, 4]. [4, 1] splits on House into [3, 0] and [1, 1]. [1, 4] splits on Income into [1, 1] and [0, 3].',
    steps: [{ l: 'Gini of a [4, 1] node:', pre: R`G =`, ans: 0.32, tol: 0.001, hint: '1 − 0.8² − 0.2².' },
      { l: 'Weighted decrease at the root:', pre: R`\Delta_{\text{root}} =`, ans: 0.18, tol: 0.001, hint: '10/10 × (0.5 − 0.32).' },
      { l: 'Weighted decrease at the House node:', pre: R`\Delta_{\text{House}} =`, ans: 0.06, tol: 0.001, hint: '5/10 × (0.32 − 2/5 × 0.5).' },
      { l: 'Total decrease of the tree:', pre: R`\textstyle\sum\Delta =`, ans: 0.3, tol: 0.001, hint: '0.18 + 0.06 + 0.06.' },
      { l: 'Normalised importance of Credit:', pre: R`\text{Imp(Credit)} =`, ans: 0.6, tol: 0.002, hint: '0.18 / 0.30.' }],
    answer: 'G = 0.32; Δ = 0.18, 0.06, 0.06; total 0.30; Credit 0.6, House 0.2, Income 0.2.',
    tg: { t: 'Oru chinna tree-oda Gini-sarivu importance', q: 'N = 10 rows. Root [5, 5] Credit-la [4, 1], [1, 4]-aa split. [4, 1] House-la [3, 0], [1, 1]-aa split. [1, 4] Income-la [1, 1], [0, 3]-aa split.',
      steps: ['[4, 1] node-oda Gini:', 'Root-la weighted sarivu:', 'House node-la weighted sarivu:', 'Tree-oda mottha sarivu:', 'Credit-oda normalised importance:'],
      hints: ['1 − 0.8² − 0.2².', '10/10 × (0.5 − 0.32).', '5/10 × (0.32 − 2/5 × 0.5).', '0.18 + 0.06 + 0.06.', '0.18 / 0.30.'], answer: 'G = 0.32; Δ = 0.18, 0.06, 0.06; mottham 0.30; Credit 0.6, House 0.2, Income 0.2.' } },
  { lv: 'a', t: 'Variance and OOB numbers of a forest', q: 'Trees have σ² = 1. Bagging gives ρ = 0.8, a Random Forest ρ = 0.3; B = 100. The training set has n = 100 rows.',
    steps: [{ l: 'Variance of the bagging average:', pre: R`0.8 + \tfrac{0.2}{100} =`, ans: 0.802, tol: 0.001, hint: 'ρσ² + (1 − ρ)σ²/B.' },
      { l: 'Variance of the Random Forest average:', pre: R`0.3 + \tfrac{0.7}{100} =`, ans: 0.307, tol: 0.001, hint: 'Same formula with ρ = 0.3.' },
      { l: 'Limit of the RF variance as B → ∞:', pre: R`\rho\sigma^2 =`, ans: 0.3, tol: 0.001, hint: 'Only the first term is left.' },
      { l: 'Chance that one row is out of bag (n = 100):', pre: R`0.99^{100} =`, ans: 0.366, tol: 0.002, hint: '(1 − 1/n)^n.' }],
    answer: '0.802 vs 0.307; floor 0.3; P(OOB) = 0.366.',
    tg: { t: 'Oru forest-oda variance, OOB numbers', q: 'Trees-ku σ² = 1. Bagging ρ = 0.8, Random Forest ρ = 0.3; B = 100. Training set-la n = 100 rows.',
      steps: ['Bagging average-oda variance:', 'Random Forest average-oda variance:', 'B → ∞ aana RF variance limit:', 'Oru row out of bag aaga chance (n = 100):'],
      hints: ['ρσ² + (1 − ρ)σ²/B.', 'ρ = 0.3-oda adhe formula.', 'First term mattum meedhi.', '(1 − 1/n)^n.'], answer: '0.802 vs 0.307; floor 0.3; P(OOB) = 0.366.' } },
];

/* ---------- Try it yourself ---------- */
const SYN_SETUP = `import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

${PY_SYN}`;

const TRYIT = [
  { label: 'Basic', title: 'Majority vote of the trees', task: 'Complete <code>majority_vote(votes)</code>: return the label that appears most often in the list. If two labels tie, return the one that comes first in <code>sorted</code> order. The checks also use other lists.',
    starter: `def majority_vote(votes):
    # count each label, return the most common one (ties: smallest label)
    return None

print(majority_vote(["Approve", "Reject", "Approve"]))`, input: '',
    tests: [['3 trees: Approve', "majority_vote(['Approve', 'Reject', 'Approve']) == 'Approve'"], ['numbers: 0 wins 3 : 2', 'majority_vote([0, 1, 0, 1, 0]) == 0'], ['a tie goes to the smaller label', "majority_vote(['b', 'a', 'b', 'a']) == 'a'"], ['one tree', 'majority_vote([1]) == 1'], ['prints Approve', /^Approve\s*$/]],
    hint: 'counts = {} → counts[v] = counts.get(v, 0) + 1 → best = max(counts.values()) → return sorted(k for k in counts if counts[k] == best)[0]',
    sol: `def majority_vote(votes):
    counts = {}
    for v in votes:
        counts[v] = counts.get(v, 0) + 1
    best = max(counts.values())
    return sorted(k for k in counts if counts[k] == best)[0]

print(majority_vote(["Approve", "Reject", "Approve"]))`,
    tg: { task: '<code>majority_vote(votes)</code>-a complete pannunga: list-la adhigamaa vara label-a return pannanum. Rendu labels tie-na, <code>sorted</code> order-la modhalla vara label-a return pannunga. Checks vera lists-um use pannum.', plan: 'Dictionary-la ovvoru label-ayum count → maximum count kandupidi → andha count irukura labels-a sort panni first-a return.', hint: 'counts = {} → counts[v] = counts.get(v, 0) + 1 → best = max(counts.values()) → return sorted(k for k in counts if counts[k] == best)[0]' } },

  { label: 'Basic', title: 'Choose m (max_features)', task: 'Write <code>choose_m(p, task)</code>: for <code>task == "classification"</code> return ⌊√p⌋, for <code>"regression"</code> return ⌊p/3⌋; never return less than 1.',
    starter: `import math

def choose_m(p, task):
    # classification: floor of sqrt(p); regression: p // 3; at least 1
    return p

print(choose_m(30, "classification"), choose_m(12, "regression"))`, input: '',
    tests: [['p = 30 classification → 5', "choose_m(30, 'classification') == 5"], ['p = 12 regression → 4', "choose_m(12, 'regression') == 4"], ['p = 16 classification → 4', "choose_m(16, 'classification') == 4"], ['p = 2 regression → at least 1', "choose_m(2, 'regression') == 1"], ['prints 5 4', /^5 4\s*$/]],
    hint: 'm = int(math.sqrt(p)) if task == "classification" else p // 3 → return max(1, m)',
    sol: `import math

def choose_m(p, task):
    m = int(math.sqrt(p)) if task == "classification" else p // 3
    return max(1, m)

print(choose_m(30, "classification"), choose_m(12, "regression"))`,
    tg: { task: '<code>choose_m(p, task)</code> ezhudhunga: <code>task == "classification"</code>-ku ⌊√p⌋, <code>"regression"</code>-ku ⌊p/3⌋ return pannanum; 1-ku kammiyaa eppovum return pannakoodaadhu.', plan: 'task paathu formula choose → int(...) illa // vechu round down → max(1, m).', hint: 'm = int(math.sqrt(p)) if task == "classification" else p // 3 → return max(1, m)' } },

  { label: 'Basic', title: 'Out-of-bag rows of one tree', task: 'Write <code>oob_rows(sample, n)</code>: return the <b>sorted list</b> of row numbers 0 … n−1 that do <b>not</b> appear in the bootstrap <code>sample</code>. Also write <code>oob_chance(n)</code> = (1 − 1/n)<sup>n</sup>.',
    starter: `def oob_rows(sample, n):
    # rows 0 .. n-1 that are not in sample, sorted
    return []

def oob_chance(n):
    return 0

print(oob_rows([1, 1, 2, 2, 3, 5, 5, 7], 8), round(oob_chance(8), 3))`, input: '',
    tests: [['tree 1 of the slides → A, E, G = [0, 4, 6]', 'oob_rows([1, 1, 2, 2, 3, 5, 5, 7], 8) == [0, 4, 6]'], ['tree 3 → C, D, H = [2, 3, 7]', 'oob_rows([0, 1, 1, 4, 5, 6, 6, 6], 8) == [2, 3, 7]'], ['nothing missing / other data', 'oob_rows([0, 1, 2], 3) == [] and oob_rows([0, 0, 0], 3) == [1, 2]'], ['oob_chance(10) = 0.3487', 'isinstance(oob_chance(10), float) and abs(oob_chance(10) - 0.34868) < 1e-4'], ['prints [0, 4, 6] 0.344', /\[0, 4, 6\] 0\.344/]],
    hint: 'return sorted(set(range(n)) - set(sample)); return (1 - 1 / n) ** n',
    sol: `def oob_rows(sample, n):
    return sorted(set(range(n)) - set(sample))

def oob_chance(n):
    return (1 - 1 / n) ** n

print(oob_rows([1, 1, 2, 2, 3, 5, 5, 7], 8), round(oob_chance(8), 3))`,
    tg: { task: '<code>oob_rows(sample, n)</code> ezhudhunga: bootstrap <code>sample</code>-la <b>illaadha</b> 0 … n−1 row numbers-oda <b>sorted list</b> return pannanum. <code>oob_chance(n)</code> = (1 − 1/n)<sup>n</sup>-um ezhudhunga.', plan: 'set(range(n))-la irundhu set(sample)-a kazhichu sort → formula-va return.', hint: 'return sorted(set(range(n)) - set(sample)); return (1 - 1 / n) ** n' } },

  { label: 'Challenge', title: 'best_split on the allowed features only', task: 'The loan table is given. Complete <code>best_split(rows, feats)</code>: for every feature f <b>in feats only</b>, split <code>rows</code> into X[r][f] == 1 and == 0, compute the weighted Gini, and return <code>(best feature, its weighted Gini)</code>. Rows may repeat (bootstrap). Keep the first feature on a tie.',
    starter: `${PY_LOAN}

${PY_GINI}

def best_split(rows, feats):
    # try only the features in feats; weighted gini = nL/n*G(L) + nR/n*G(R)
    return None, None

print(best_split(list(range(8)), [0, 1, 2, 3]))`, input: '',
    tests: [['full table, all features → Credit 0.1875', "isinstance(best_split(list(range(8)), [0, 1, 2, 3]), tuple) and best_split(list(range(8)), [0, 1, 2, 3])[0] == 1 and abs(best_split(list(range(8)), [0, 1, 2, 3])[1] - 0.1875) < 1e-9"], ['full table without Credit → House 0.3', "isinstance(best_split(list(range(8)), [0, 2, 3]), tuple) and best_split(list(range(8)), [0, 2, 3])[0] == 3 and abs(best_split(list(range(8)), [0, 2, 3])[1] - 0.3) < 1e-9"], ['tree 2 sample, {Salaried, House} → House 0.2', "isinstance(best_split([0, 2, 4, 4, 6, 6, 6, 7], [2, 3]), tuple) and best_split([0, 2, 4, 4, 6, 6, 6, 7], [2, 3])[0] == 3 and abs(best_split([0, 2, 4, 4, 6, 6, 6, 7], [2, 3])[1] - 0.2) < 1e-9"], ['tree 3 sample, {Income, Salaried} → Salaried', "isinstance(best_split([0, 1, 1, 4, 5, 6, 6, 6], [0, 2]), tuple) and best_split([0, 1, 1, 4, 5, 6, 6, 6], [0, 2])[0] == 2"], ['prints (1, 0.1875)', /\(1, 0\.1875\)/]],
    hint: 'best_f, best_g = None, 1.0 → for f in feats: left/right list comprehensions → g = len(left)/n*gini(left) + len(right)/n*gini(right) → if g < best_g: keep → return best_f, best_g',
    sol: `${PY_LOAN}

${PY_GINI}

${PY_SPLIT}

print(best_split(list(range(8)), [0, 1, 2, 3]))`,
    tg: { task: 'Loan table kuduthirukku. <code>best_split(rows, feats)</code>-a complete pannunga: <b>feats-la irukura</b> ovvoru feature f-kkum <code>rows</code>-a X[r][f] == 1, == 0-aa pirichu, weighted Gini kandupidichu, <code>(best feature, adhoda weighted Gini)</code> return pannanum. Rows repeat aagalaam (bootstrap). Tie-na first feature-a vechukkonga.', plan: 'best = (None, 1.0) → feats-la ovvoru f-kkum left, right lists → weighted Gini → chinnadhaa irundhaa update → return.', hint: 'best_f, best_g = None, 1.0 → for f in feats: left/right list comprehensions → g = len(left)/n*gini(left) + len(right)/n*gini(right) → if g < best_g: keep → return best_f, best_g' } },

  { label: 'Challenge', title: 'Gini-decrease (MDI) importance from a list of nodes', task: 'Write <code>mdi(nodes, feats)</code>. Each node is <code>(feature, [c1, c2] at the node, [c1, c2] of the left child)</code>; the right child is the rest, N = rows at the first node. Return a dictionary feature → normalised importance (sums to 1; features with no split get 0.0).',
    starter: `def gini(c):
    n = sum(c)
    return 1 - sum((k / n) ** 2 for k in c) if n else 0.0

def mdi(nodes, feats):
    # delta = n_t/N * (G_t - n_l/n_t*G_l - n_r/n_t*G_r); add per feature; divide by the total
    return {}

nodes = [("Credit", [5, 5], [4, 1]), ("House", [4, 1], [3, 0]), ("Income", [1, 4], [1, 1])]
imp = mdi(nodes, ["Income", "Credit", "Salaried", "House"])
print({f: round(v, 3) for f, v in imp.items()})`, input: '',
    tests: [['slide 11 tree: Credit 0.6', "isinstance(mdi([('Credit', [5, 5], [4, 1]), ('House', [4, 1], [3, 0]), ('Income', [1, 4], [1, 1])], ['Income', 'Credit', 'Salaried', 'House']), dict) and abs(mdi([('Credit', [5, 5], [4, 1]), ('House', [4, 1], [3, 0]), ('Income', [1, 4], [1, 1])], ['Income', 'Credit', 'Salaried', 'House']).get('Credit', 0) - 0.6) < 1e-6"], ['unused feature gets 0.0', "isinstance(mdi([('Credit', [5, 5], [4, 1])], ['Income', 'Credit']), dict) and mdi([('Credit', [5, 5], [4, 1])], ['Income', 'Credit']).get('Income', -1) == 0.0"], ['other tree: a root [6, 2] → [6, 0] gives a 1.0', "isinstance(mdi([('a', [6, 2], [6, 0])], ['a', 'b']), dict) and abs(mdi([('a', [6, 2], [6, 0])], ['a', 'b']).get('a', 0) - 1.0) < 1e-9"], ['two splits on one feature add up', "isinstance(mdi([('x', [4, 4], [4, 1]), ('x', [4, 1], [4, 0]), ('y', [0, 3], [0, 1])], ['x', 'y']), dict) and abs(sum(mdi([('x', [4, 4], [4, 1]), ('x', [4, 1], [4, 0]), ('y', [0, 3], [0, 1])], ['x', 'y']).values()) - 1) < 1e-9 and abs(mdi([('x', [4, 4], [4, 1]), ('x', [4, 1], [4, 0]), ('y', [0, 3], [0, 1])], ['x', 'y'])['x'] - 1.0) < 1e-9"], ['prints Credit 0.6', /'Credit': 0\.6/]],
    hint: 'N = sum(nodes[0][1]) → raw = {f: 0.0 for f in feats} → for f, P, L in nodes: R = [P[0]-L[0], P[1]-L[1]]; n_t, n_l, n_r = sum(P), sum(L), sum(R); raw[f] += n_t/N*(gini(P) - n_l/n_t*gini(L) - n_r/n_t*gini(R)) → divide every value by sum(raw.values())',
    sol: `def gini(c):
    n = sum(c)
    return 1 - sum((k / n) ** 2 for k in c) if n else 0.0

def mdi(nodes, feats):
    N = sum(nodes[0][1])
    raw = {f: 0.0 for f in feats}
    for f, P, L in nodes:
        R = [P[0] - L[0], P[1] - L[1]]
        n_t, n_l, n_r = sum(P), sum(L), sum(R)
        raw[f] += n_t / N * (gini(P) - n_l / n_t * gini(L) - n_r / n_t * gini(R))
    total = sum(raw.values())
    return {f: raw[f] / total for f in feats}

nodes = [("Credit", [5, 5], [4, 1]), ("House", [4, 1], [3, 0]), ("Income", [1, 4], [1, 1])]
imp = mdi(nodes, ["Income", "Credit", "Salaried", "House"])
print({f: round(v, 3) for f, v in imp.items()})`,
    tg: { task: '<code>mdi(nodes, feats)</code> ezhudhunga. Ovvoru node-um <code>(feature, node-la [c1, c2], left child [c1, c2])</code>; right child = meedhi, N = first node-la rows. Feature → normalised importance dictionary return pannanum (mottham 1; split illaadha features-ku 0.0).', plan: 'N = first node rows → raw dictionary 0.0-oda → ovvoru node-kkum right = node − left, weighted sarivu kandupidichu raw[f]-la add → total-aal divide.', hint: 'N = sum(nodes[0][1]) → raw = {f: 0.0 for f in feats} → for f, P, L in nodes: R = [P[0]-L[0], P[1]-L[1]]; n_t, n_l, n_r = sum(P), sum(L), sum(R); raw[f] += n_t/N*(gini(P) - n_l/n_t*gini(L) - n_r/n_t*gini(R)) → divide every value by sum(raw.values())' } },

  { label: 'Real-world', title: 'Permutation importance by hand', task: 'Write <code>perm_drop(predict, X, y, col, seed)</code>: accuracy of <code>predict(X)</code> on y, minus the accuracy after shuffling <b>only column col</b> of a copy of X with <code>np.random.RandomState(seed).permutation</code>. The checks use a "model" that looks only at column 0, so shuffling column 1 must cost exactly 0.',
    starter: `import numpy as np

def perm_drop(predict, X, y, col, seed=0):
    # base accuracy - accuracy with column col shuffled (work on a copy of X)
    return 0.0

X = np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]])
y = np.array([0, 1, 0, 1, 1, 0, 1, 0])
model = lambda Z: (Z[:, 0] > 0.5).astype(int)        # uses column 0 only
print(perm_drop(model, X, y, 0), perm_drop(model, X, y, 1))`, input: '',
    tests: [['shuffling the used column hurts (seed 0)', "abs(perm_drop(lambda Z: (Z[:, 0] > 0.5).astype(int), np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]]), np.array([0, 1, 0, 1, 1, 0, 1, 0]), 0, 0) - 0.75) < 1e-9"], ['shuffling an unused column costs 0 (and the used one does not)', "perm_drop(lambda Z: (Z[:, 0] > 0.5).astype(int), np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]]), np.array([0, 1, 0, 1, 1, 0, 1, 0]), 0, 1) > 0 and abs(perm_drop(lambda Z: (Z[:, 0] > 0.5).astype(int), np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]]), np.array([0, 1, 0, 1, 1, 0, 1, 0]), 1, 3)) < 1e-9"], ['X itself is not changed', "(lambda A: (perm_drop(lambda Z: (Z[:, 0] > 0.5).astype(int), A, np.array([0, 1, 0, 1, 1, 0, 1, 0]), 0, 0), A[:, 0].tolist() == [0, 1, 0, 1, 1, 0, 1, 0] and perm_drop(lambda Z: (Z[:, 0] > 0.5).astype(int), A, np.array([0, 1, 0, 1, 1, 0, 1, 0]), 0, 2) > 0)[1])(np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]]))"], ['prints 0.75 0.0', /^0\.75 0\.0\s*$/]],
    hint: 'base = (predict(X) == y).mean() → Xs = X.copy() → Xs[:, col] = np.random.RandomState(seed).permutation(Xs[:, col]) → return base - (predict(Xs) == y).mean()',
    sol: `import numpy as np

def perm_drop(predict, X, y, col, seed=0):
    base = (predict(X) == y).mean()
    Xs = X.copy()
    Xs[:, col] = np.random.RandomState(seed).permutation(Xs[:, col])
    return float(base - (predict(Xs) == y).mean())

X = np.array([[0, 5], [1, 3], [0, 2], [1, 8], [1, 1], [0, 9], [1, 4], [0, 7]])
y = np.array([0, 1, 0, 1, 1, 0, 1, 0])
model = lambda Z: (Z[:, 0] > 0.5).astype(int)        # uses column 0 only
print(perm_drop(model, X, y, 0), perm_drop(model, X, y, 1))`,
    tg: { task: '<code>perm_drop(predict, X, y, col, seed)</code> ezhudhunga: y-la <code>predict(X)</code>-oda accuracy, minus X-oda copy-la <b>column col mattum</b> <code>np.random.RandomState(seed).permutation</code>-oda shuffle panna appuram accuracy. Checks column 0-a mattum paakkura oru "model" use pannum, so column 1 shuffle panna sariyaa 0 izhappu.', plan: 'Base accuracy → X.copy() → andha column-a permutation-oda maathu → pudhu accuracy → vithyaasam return.', hint: 'base = (predict(X) == y).mean() → Xs = X.copy() → Xs[:, col] = np.random.RandomState(seed).permutation(Xs[:, col]) → return base - (predict(Xs) == y).mean()' } },

  { label: 'Real-world', title: 'A home-made forest from DecisionTreeClassifier', task: 'Complete <code>my_forest(X, y, n_trees, m, seed)</code> (bootstrap rows with <code>rng.randint(0, n, n)</code>, one <code>DecisionTreeClassifier(max_features=m, random_state=...)</code> per tree, a <b>different</b> seed per tree) and <code>forest_predict(trees, X)</code> (majority vote per point). The program prints the test accuracy on the 20-feature data.',
    starter: `${SYN_SETUP}

def my_forest(X, y, n_trees, m, seed=0):
    rng = np.random.RandomState(seed)
    trees = []
    # for each tree: bootstrap rows, fit DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6))
    return trees

def forest_predict(trees, X):
    # majority vote over the trees, one answer per row of X
    return np.zeros(len(X), dtype=int)

trees = my_forest(Xtr, ytr, 50, 4)
print("trees:", len(trees), "accuracy:", round((forest_predict(trees, Xte) == yte).mean(), 3))`, input: '',
    tests: [['50 trees are built', 'len(my_forest(Xtr, ytr, 50, 4)) == 50'], ['each tree uses max_features = m', "all(getattr(t, 'max_features', None) == 3 for t in my_forest(Xtr, ytr, 5, 3)) and len(my_forest(Xtr, ytr, 5, 3)) == 5"], ['trees differ (bootstrap + different seeds)', "len(my_forest(Xtr, ytr, 5, 4)) == 5 and len(set(int(t.tree_.node_count) for t in my_forest(Xtr, ytr, 5, 4))) > 1"], ['forest accuracy ≥ 0.82 on the test set', "len(my_forest(Xtr, ytr, 50, 4)) == 50 and (forest_predict(my_forest(Xtr, ytr, 50, 4), Xte) == yte).mean() >= 0.82"], ['a forest beats one of its trees', "len(my_forest(Xtr, ytr, 30, 4)) == 30 and (forest_predict(my_forest(Xtr, ytr, 30, 4), Xte) == yte).mean() > (my_forest(Xtr, ytr, 30, 4)[0].predict(Xte) == yte).mean()"]],
    hint: 'n = len(X); for t in range(n_trees): rows = rng.randint(0, n, n); tree = DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6)); trees.append(tree.fit(X[rows], y[rows])). Vote: votes = np.array([t.predict(X) for t in trees]); return (votes.mean(axis=0) > 0.5).astype(int)',
    sol: `${SYN_SETUP}

def my_forest(X, y, n_trees, m, seed=0):
    rng = np.random.RandomState(seed)
    n = len(X)
    trees = []
    for t in range(n_trees):
        rows = rng.randint(0, n, n)
        tree = DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6))
        trees.append(tree.fit(X[rows], y[rows]))
    return trees

def forest_predict(trees, X):
    votes = np.array([t.predict(X) for t in trees])
    return (votes.mean(axis=0) > 0.5).astype(int)

trees = my_forest(Xtr, ytr, 50, 4)
print("trees:", len(trees), "accuracy:", round((forest_predict(trees, Xte) == yte).mean(), 3))`,
    tg: { task: '<code>my_forest(X, y, n_trees, m, seed)</code> (<code>rng.randint(0, n, n)</code>-oda bootstrap rows, tree-ku oru <code>DecisionTreeClassifier(max_features=m, random_state=...)</code>, tree-ku <b>vera</b> seed), <code>forest_predict(trees, X)</code> (point-ku majority vote) — rendaiyum complete pannunga. Program 20-feature data-la test accuracy print pannum.', plan: 'Loop n_trees thadava: bootstrap rows → pudhu seed-oda tree → fit → list-la serthu. Vote: ella trees predictions-um array → axis=0 mean → > 0.5.', hint: 'n = len(X); for t in range(n_trees): rows = rng.randint(0, n, n); tree = DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6)); trees.append(tree.fit(X[rows], y[rows])). Vote: votes = np.array([t.predict(X) for t in trees]); return (votes.mean(axis=0) > 0.5).astype(int)' } },

  { label: 'Project', title: 'Your own Random Forest class: fit, predict, OOB score, importances', story: 'Put the whole topic together into one small library, like a mini scikit-learn: a forest that bootstraps rows, lets every tree draw m random features at each node, votes, keeps its out-of-bag rows to score itself, and reports feature importances. Then compare it with <code>RandomForestClassifier</code>.',
    task: 'Complete the class <code>MiniForest</code>: <code>fit(X, y)</code> stores the trees and, for each tree, the boolean mask of rows it saw; <code>predict(X)</code> is the majority vote; <code>oob_score(X, y)</code> votes for each training row using only the trees that did <b>not</b> see it (skip rows with no such tree) and returns the accuracy; <code>importances()</code> is the mean of the trees\' <code>feature_importances_</code>, divided by its sum.',
    starter: `${SYN_SETUP}
from sklearn.ensemble import RandomForestClassifier

class MiniForest:
    def __init__(self, n_trees=60, m="sqrt", seed=0):
        self.n_trees, self.m, self.seed = n_trees, m, seed
        self.trees, self.inbag = [], []

    def fit(self, X, y):
        # bootstrap rows; remember which rows each tree saw; fit DecisionTreeClassifier(max_features=self.m)
        return self

    def predict(self, X):
        return np.zeros(len(X), dtype=int)

    def oob_score(self, X, y):
        return 0.0

    def importances(self):
        return np.zeros(X.shape[1])

mf = MiniForest().fit(Xtr, ytr)
print("test accuracy:", round((mf.predict(Xte) == yte).mean(), 3))
print("OOB accuracy :", round(mf.oob_score(Xtr, ytr), 3))
print("top features :", list(np.argsort(mf.importances())[::-1][:3]))
sk = RandomForestClassifier(n_estimators=60, random_state=0).fit(Xtr, ytr)
print("sklearn top  :", list(np.argsort(sk.feature_importances_)[::-1][:3]))`,
    sol: `${SYN_SETUP}
from sklearn.ensemble import RandomForestClassifier

class MiniForest:
    def __init__(self, n_trees=60, m="sqrt", seed=0):
        self.n_trees, self.m, self.seed = n_trees, m, seed
        self.trees, self.inbag = [], []

    def fit(self, X, y):
        rng = np.random.RandomState(self.seed)
        n = len(X)
        self.trees, self.inbag = [], []
        for b in range(self.n_trees):
            rows = rng.randint(0, n, n)
            mask = np.zeros(n, dtype=bool)
            mask[rows] = True
            tree = DecisionTreeClassifier(max_features=self.m, random_state=rng.randint(10**6))
            self.trees.append(tree.fit(X[rows], y[rows]))
            self.inbag.append(mask)
        return self

    def predict(self, X):
        votes = np.array([t.predict(X) for t in self.trees])
        return (votes.mean(axis=0) > 0.5).astype(int)

    def oob_score(self, X, y):
        yes = np.zeros(len(X))
        cnt = np.zeros(len(X))
        for t, mask in zip(self.trees, self.inbag):
            out = ~mask
            yes[out] += t.predict(X[out])
            cnt[out] += 1
        ok = cnt > 0
        pred = (yes[ok] / cnt[ok] > 0.5).astype(int)
        return float((pred == y[ok]).mean())

    def importances(self):
        imp = np.mean([t.feature_importances_ for t in self.trees], axis=0)
        return imp / imp.sum()

mf = MiniForest().fit(Xtr, ytr)
print("test accuracy:", round((mf.predict(Xte) == yte).mean(), 3))
print("OOB accuracy :", round(mf.oob_score(Xtr, ytr), 3))
print("top features :", list(np.argsort(mf.importances())[::-1][:3]))
sk = RandomForestClassifier(n_estimators=60, random_state=0).fit(Xtr, ytr)
print("sklearn top  :", list(np.argsort(sk.feature_importances_)[::-1][:3]))`,
    input: '',
    tests: [['60 trees and 60 in-bag masks', "len(MiniForest().fit(Xtr, ytr).trees) == 60 and len(MiniForest().fit(Xtr, ytr).inbag) == 60"], ['test accuracy ≥ 0.82', "len(MiniForest().fit(Xtr, ytr).trees) == 60 and (MiniForest().fit(Xtr, ytr).predict(Xte) == yte).mean() >= 0.82"], ['OOB accuracy between 0.78 and 0.92', "0.78 <= MiniForest().fit(Xtr, ytr).oob_score(Xtr, ytr) <= 0.92"], ['about 36.8% of rows are out of bag per tree', "len(MiniForest(n_trees=20).fit(Xtr, ytr).inbag) == 20 and abs(np.mean([(~mk).mean() for mk in MiniForest(n_trees=20).fit(Xtr, ytr).inbag]) - 0.368) < 0.03"], ['importances: 20 values that sum to 1, x17 on top', "len(MiniForest().fit(Xtr, ytr).importances()) == 20 and abs(MiniForest().fit(Xtr, ytr).importances().sum() - 1) < 1e-9 and int(np.argmax(MiniForest().fit(Xtr, ytr).importances())) == 17"], ['prints the four result lines', /test accuracy: 0\.[89]\d*[\s\S]*OOB accuracy : 0\.[89][\s\S]*top features : \[[\s\S]*sklearn top/]],
    hint: 'fit: rng, n; loop: rows = rng.randint(0, n, n); mask[rows] = True; fit a tree with max_features=self.m. oob_score: for each tree add its predictions on ~mask rows to yes and 1 to cnt; vote where cnt > 0. importances: np.mean of feature_importances_, divided by its sum.',
    tg: { story: 'Mottha topic-ayum oru chinna library-aa serunga, mini scikit-learn maadhiri: rows-a bootstrap pannura, ovvoru tree-um ovvoru node-layum m random features edukka vidura, vote podura, thanna score panna out-of-bag rows-a vechukkura, feature importances solura oru forest. Appuram adha <code>RandomForestClassifier</code>-oda compare pannunga.',
      task: '<code>MiniForest</code> class-a complete pannunga: <code>fit(X, y)</code> trees-ayum, ovvoru tree-kkum adhu paatha rows-oda boolean mask-ayum store pannum; <code>predict(X)</code> majority vote; <code>oob_score(X, y)</code> ovvoru training row-kkum adha <b>paakkaadha</b> trees-a mattum vechu vote (andha maadhiri tree illaadha rows-a skip) panni accuracy return pannum; <code>importances()</code> trees-oda <code>feature_importances_</code> mean, adhoda sum-aal divide.',
      plan: '(1) fit: ovvoru tree-kkum bootstrap rows, mask, max_features=self.m-oda tree. (2) predict: votes array, axis=0 mean > 0.5. (3) oob_score: ovvoru tree-oda ~mask rows-la predictions-a yes-la, 1-a cnt-la serthu, cnt > 0 rows-la vote, accuracy. (4) importances: mean, sum-aal divide.', hint: 'fit: rng, n; loop: rows = rng.randint(0, n, n); mask[rows] = True; max_features=self.m-oda tree fit. oob_score: ovvoru tree-kkum ~mask rows predictions-a yes-la, 1-a cnt-la add; cnt > 0 idathula vote. importances: feature_importances_ np.mean, sum-aal divide.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\.permutation\(\s*n\s*\)/, no: /\[\s*:\s*,\s*col\s*\]/, en: '<code>rng.permutation(n)</code> gives every row exactly once: that is <b>not</b> a bootstrap sample (no repeats, no out-of-bag rows). Draw with replacement: <code>rng.randint(0, n, n)</code>.', tg: '<code>rng.permutation(n)</code> ovvoru row-ayum sariyaa oru thadava kudukkum: adhu bootstrap sample <b>illa</b> (repeats illa, out-of-bag rows illa). With replacement-aa edunga: <code>rng.randint(0, n, n)</code>.' },
  { code: /max_features\s*=\s*None/, en: '<code>max_features=None</code> lets every split use every feature: that is <b>bagging</b>, not a Random Forest. Use <code>"sqrt"</code> (classification) or about p/3 (regression), or the <code>m</code> you were given.', tg: '<code>max_features=None</code> ovvoru split-ayum ella features-ayum use panna vidum: adhu <b>bagging</b>, Random Forest illa. <code>"sqrt"</code> (classification) illa kittatthatta p/3 (regression), illa kudutha <code>m</code>-a use pannunga.' },
  { code: /DecisionTreeClassifier\([^)]*random_state\s*=\s*(seed|self\.seed|0|42)\s*\)/, en: 'Every home-made tree gets the <b>same</b> <code>random_state</code>, so all trees draw the same feature subsets at every node and become near copies. Give each tree its own seed, e.g. <code>random_state=rng.randint(10**6)</code>.', tg: 'Ovvoru home-made tree-kkum <b>ore</b> <code>random_state</code>, so ella trees-um ovvoru node-layum ore feature subsets edukkum, kittatthatta copies aagum. Ovvoru tree-kkum thanni seed kudunga, e.g. <code>random_state=rng.randint(10**6)</code>.' },
  { code: /votes\.mean\(\s*\)/, en: '<code>votes.mean()</code> averages over <b>all</b> trees and all points, giving one number. The vote must be per point: <code>votes.mean(axis=0)</code> (axis 0 = the trees).', tg: '<code>votes.mean()</code> <b>ella</b> trees, ella points mela average panni ore number kudukkum. Vote point-ku onnu irukkanum: <code>votes.mean(axis=0)</code> (axis 0 = trees).' },
  { code: /=\s*math\.sqrt\(\s*p\s*\)/, no: /int\(|isqrt|floor/, en: 'm must be a whole number of features: round √p down with <code>int(math.sqrt(p))</code> (or <code>math.isqrt(p)</code>).', tg: 'm features-oda muzhu ennikkai-aa irukkanum: √p-a <code>int(math.sqrt(p))</code>-oda (illa <code>math.isqrt(p)</code>) round down pannunga.' },
  { code: /Xs?\s*\[\s*:\s*,\s*col\s*\]\s*=/, no: /\.copy\(\)/, en: 'You shuffle a column of <b>X itself</b>: the caller\'s data is changed and the next importance is computed on scrambled data. Work on <code>Xs = X.copy()</code>.', tg: '<b>X-laye</b> oru column-a shuffle pannureenga: call pannavanga data maarum, adutha importance kalaincha data-la kandupidikkapadum. <code>Xs = X.copy()</code>-la vela seyyunga.' },
  { err: /division by zero|ZeroDivisionError/, en: '<b>Division by zero</b> in a Gini or importance: an empty side (n = 0) or a total decrease of 0. Return 0.0 for an empty node (<code>if not rows</code>) and check the total before dividing.', tg: 'Gini illa importance-la <b>zero-aal division</b>: empty side (n = 0) illa mottha sarivu 0. Empty node-ku 0.0 return pannunga (<code>if not rows</code>), divide panradhukku munnaadi total-a check pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define Random Forest.', co: 'CO3', k: 'K1',
      a: 'A <b>Random Forest</b> is an ensemble of B decision trees, each grown (unpruned) on a <b>bootstrap sample</b> of the training data, where at <b>every split only a random subset of m features</b> is searched. Prediction: majority vote (classification) or average (regression). Proposed by Leo Breiman (2001).',
      tg: { q: 'Random Forest define pannunga.', a: 'Bootstrap sample-la valarndha B trees + ovvoru split-layum random m features + vote / average. Breiman 2001 nu mention pannunga.' } },
    { q: 'How does a Random Forest differ from bagging of decision trees?', co: 'CO3', k: 'K2',
      a: 'Both draw a bootstrap sample per tree and combine by voting. Bagging lets every split use <b>all p features</b>; a Random Forest lets each split use only a <b>random subset of m &lt; p features</b>. This decorrelates the trees. A Random Forest with m = p is bagging.',
      tg: { q: 'Random Forest bagging-la irundhu epdi vithyaasam?', a: 'Rendum bootstrap + vote. Bagging: ella p features; RF: split-ku random m < p. m = p na bagging nu mudinga.' } },
    { q: 'Why does a Random Forest choose a random subset of features at each split?', co: 'CO3', k: 'K2',
      a: 'If one feature is very strong, every bagged tree splits on it first, so the trees are highly correlated and their errors do not cancel. Restricting each split to m random features forces some trees to use other features, <b>lowering the correlation ρ</b> and therefore the variance ρσ² + (1 − ρ)σ²/B of the vote.',
      tg: { q: 'Ovvoru split-layum yen random features subset?', a: 'Strong feature ella trees-ayum ore maadhiri aakkum → high ρ. Random subset ρ-a korakkum → variance formula-la first term kurayum.' } },
    { q: 'Write the variance of the average of B trees with variance σ² and pairwise correlation ρ. What happens as B → ∞?', co: 'CO3', k: 'K2',
      a: `${tex(R`\text{Var}(\bar h) = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2`)} As B → ∞ the second term vanishes and Var → ρσ². More trees cannot remove the correlated part; only a smaller ρ can.`,
      tg: { q: 'B trees average-oda variance formula; B → ∞ aana enna?', a: 'Formula ezhudhi, second term poidum, ρσ² mattum meedhi nu sollunga.' } },
    { q: 'What values of m (max_features) are recommended for classification and regression?', co: 'CO3', k: 'K1',
      a: 'Classification: m = ⌊√p⌋ (scikit-learn default "sqrt"). Regression: m = ⌊p/3⌋ (Breiman). Example: p = 30 → m = 5 for classification, 10 for regression. (scikit-learn\'s RandomForestRegressor default is 1.0, i.e. all features.)',
      tg: { q: 'Classification, regression-ku recommended m?', a: '√p, p/3; p = 30 example (5, 10).' } },
    { q: 'What is a bootstrap sample? What fraction of distinct rows does it contain on average?', co: 'CO3', k: 'K2',
      a: 'A bootstrap sample is n rows drawn from the n training rows <b>with replacement</b>. A given row is missed with probability (1 − 1/n)<sup>n</sup> → e<sup>−1</sup> ≈ 0.368, so a sample contains about <b>63.2%</b> distinct rows (the rest are repeats).',
      tg: { q: 'Bootstrap sample enna? Average-aa evlo distinct rows?', a: 'With replacement n draws; miss chance (1 − 1/n)^n ≈ 0.368 → 63.2% distinct.' } },
    { q: 'Define out-of-bag (OOB) error.', co: 'CO3', k: 'K1',
      a: 'For each training row, take the vote of only those trees whose bootstrap sample did <b>not</b> contain it (about 1/3 of the trees). The OOB error is the fraction of rows whose OOB vote is wrong. It estimates the test error without a separate validation set (scikit-learn: <code>oob_score=True</code>).',
      tg: { q: 'OOB error define pannunga.', a: 'Row-a paakkaadha trees mattum vote → thappu fraction = OOB error; validation set venaam.' } },
    { q: 'Prove that the probability that a row is out of bag tends to 1/e.', co: 'CO3', k: 'K2',
      a: `One draw misses the row with probability 1 − 1/n; n independent draws: ${tex(R`P = \big(1 - \tfrac1n\big)^n \to e^{-1} \approx 0.368`)} (standard limit ${tex(R`(1 + x/n)^n \to e^{x}`)} with x = −1). For n = 8: (7/8)<sup>8</sup> = 0.344.`,
      tg: { q: 'Row out of bag aaga probability 1/e-ku pogum nu prove pannunga.', a: '1 − 1/n, n power, limit e^{-1}; n = 8 example 0.344.' } },
    { q: 'Define mean decrease in impurity (MDI) importance.', co: 'CO3', k: 'K1',
      a: `For each node t that splits on feature j, the weighted impurity decrease ${tex(R`\Delta_t = \tfrac{N_t}{N}\big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\big)`)} is added to j; the sums are normalised to 1 in each tree and averaged over the trees. It is <code>feature_importances_</code> in scikit-learn.`,
      tg: { q: 'MDI importance define pannunga.', a: 'Δ_t formula, feature-padi sum, normalise, trees mela average.' } },
    { q: 'Define permutation importance.', co: 'CO3', k: 'K1',
      a: 'The permutation importance of feature j is the drop in a model\'s score on held-out (test or OOB) data when the values of column j are randomly shuffled, averaged over several shuffles: PI(j) = score − score<sub>shuffled j</sub>. A useless feature gives ≈ 0.',
      tg: { q: 'Permutation importance define pannunga.', a: 'Column j shuffle → score drop; test data-la; useless-na ≈ 0.' } },
    { q: 'Why is MDI importance biased towards high-cardinality features?', co: 'CO3', k: 'K2',
      a: 'MDI is computed on the <b>training</b> data. A feature with many distinct values (an ID, a pincode, an exact amount) offers many possible cut points, so deep trees can always find a cut that separates a few training rows and lowers the Gini, even if the feature is pure noise. Example: farm_id got MDI 0.072 but permutation importance 0.000.',
      tg: { q: 'MDI yen high-cardinality features-ku bias?', a: 'Training data-la kandupidikkum; niraya cut points → noise-a kooda split panni Gini korakkum; farm_id example.' } },
    { q: 'Give two strengths and two weaknesses of Random Forests.', co: 'CO3', k: 'K2',
      a: '<b>Strengths:</b> high accuracy with little tuning; robust to noise, outliers and useless features; no scaling; trees train in parallel; free OOB estimate and importances. <b>Weaknesses:</b> hard to interpret; large memory and slower prediction; MDI importance biased; regression forests cannot extrapolate.',
      tg: { q: 'Rendu strengths, rendu weaknesses.', a: 'Strengths: kammi tuning, robust, parallel. Weaknesses: interpret kashtam, periya memory, MDI bias.' } },
    { q: 'Can a Random Forest overfit by adding more trees? Explain.', co: 'CO3', k: 'K2',
      a: 'No. Adding trees only shrinks the term (1 − ρ)σ²/B of the variance; the error falls and then levels off at about ρσ² (plus bias). More trees cost time and memory, but they do not increase the test error. (Each tree can overfit; the forest\'s overfitting is controlled by m, depth and leaf size, not by B.)',
      tg: { q: 'Adhiga trees serthaa overfit aagumaa?', a: 'Illa; (1 − ρ)σ²/B mattum kurayum, error flat aagum; time / memory mattum adhigam.' } },
    { q: 'What is Extra Trees? How does it differ from a Random Forest?', co: 'CO3', k: 'K2',
      a: 'Extremely randomised trees: like a Random Forest, each split considers m random features, but for each feature the <b>threshold is drawn at random</b> instead of searched, and the best of these random splits is used. By default no bootstrap (whole data). Even lower correlation, faster training, slightly higher bias.',
      tg: { q: 'Extra Trees enna? RF-la irundhu vithyaasam?', a: 'Random threshold + m random features, default bootstrap illa; kammi ρ, fast, konjam bias.' } },
    { q: 'Define proximity in a Random Forest. Give one use.', co: 'CO3', k: 'K1',
      a: `${tex(R`\text{prox}(i, j) = \frac{1}{B}\sum_b [\text{leaf}_b(i) = \text{leaf}_b(j)]`)}: the share of trees in which rows i and j fall in the same leaf. Uses: clustering, imputing missing values, detecting outliers (rows with low proximity to their own class).`,
      tg: { q: 'Proximity define panni oru use sollunga.', a: 'Ore leaf-la vizhura trees pangu; clustering / missing values / outliers.' } },
    { q: 'In a forest of 5 trees the votes for a test point are A, R, A, A, R. What is the prediction and the vote share?', co: 'CO3', k: 'K2',
      a: 'Approve: 3 votes, Reject: 2 votes. Majority vote → <b>Approve</b>; vote share for Approve = 3/5 = 0.6.',
      tg: { q: '5 trees votes A, R, A, A, R. Prediction, vote share?', a: '3 : 2 → Approve, 3/5 = 0.6.' } },
    { q: 'p = 10, m = 3. What is the probability that a particular feature is available at a given split?', co: 'CO3', k: 'K2',
      a: `${tex(R`P = \frac{\binom{9}{2}}{\binom{10}{3}} = \frac{36}{120} = 0.3 = \frac{m}{p}`)} So the strongest feature is missing from 70% of the splits.`,
      tg: { q: 'p = 10, m = 3. Oru feature oru split-la kidaikka probability?', a: 'C(9,2)/C(10,3) = 36/120 = 0.3 = m/p.' } },
    { q: 'Why are the trees of a Random Forest grown deep and not pruned?', co: 'CO3', k: 'K2',
      a: 'A deep tree has <b>low bias but high variance</b>. Averaging many decorrelated trees removes most of the variance while keeping the low bias. Pruning would raise the bias of every tree, which averaging cannot fix.',
      tg: { q: 'RF trees yen deep-aa, prune pannaama?', a: 'Deep = low bias, high variance; average variance-a thookkum; prune bias-a yetthum.' } },
    { q: 'How does a Random Forest regressor make a prediction? Why can it not extrapolate?', co: 'CO3', k: 'K2',
      a: 'Each tree predicts the mean target of the training rows in the leaf reached; the forest averages the B tree predictions: ' + `${tex(R`\hat f(x) = \tfrac1B\sum_b h_b(x)`)}` + '. Every leaf value is an average of training targets, so the prediction always lies between the smallest and largest training target.',
      tg: { q: 'RF regressor epdi predict pannum? Yen extrapolate panna mudiyaadhu?', a: 'Leaf mean, trees average; training targets average-na range-kulla dhaan.' } },
    { q: 'List the main hyperparameters of RandomForestClassifier and their usual values.', co: 'CO3', k: 'K1',
      a: '<code>n_estimators</code> (100 – 500), <code>max_features</code> ("sqrt"), <code>max_depth</code> (None), <code>min_samples_leaf</code> (1; ~5 for regression), <code>bootstrap</code> (True), <code>oob_score</code> (True to get the OOB estimate), <code>n_jobs</code> (-1), <code>random_state</code> (a fixed number), <code>class_weight</code> (for unbalanced classes).',
      tg: { q: 'RandomForestClassifier main hyperparameters, usual values.', a: 'n_estimators, max_features, max_depth, min_samples_leaf, bootstrap, oob_score, n_jobs, random_state values-oda list.' } },
  ],
  partB: [
    { q: 'Explain the Random Forest algorithm in detail with pseudocode. Explain the role of bootstrap sampling and of random feature selection, and how predictions are combined for classification and regression.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> Ensemble of B unpruned trees, bootstrap rows, m random features per split (Breiman 2001).</li>
        <li><b>Pseudocode</b> <span class="mk">4 marks</span> for b = 1..B: D<sub>b</sub> ← n rows with replacement; grow tree: at each node draw m of p features, choose the best split (Gini / MSE) among them, split, recurse until pure / min_samples_leaf; store h<sub>b</sub>.</li>
        <li><b>Bootstrap</b> <span class="mk">2 marks</span> gives every tree different data (≈ 63.2% distinct rows) and leaves ≈ 36.8% out of bag for the OOB error.</li>
        <li><b>Random features</b> <span class="mk">3 marks</span> prevent one strong feature from dominating every tree; decorrelate trees: Var = ρσ² + (1 − ρ)σ²/B falls when ρ falls. m = √p (class.), p/3 (reg.); m = p is bagging.</li>
        <li><b>Combining</b> <span class="mk">2 marks</span> classification: majority vote (scikit-learn averages class probabilities); regression: mean of the trees.</li></ol>`,
      tg: { q: 'RF algorithm pseudocode-oda; bootstrap, random features role; classification / regression combine.', a: 'Plan: definition → pseudocode (bootstrap, node-ku m features, deep tree) → bootstrap role (63.2% / OOB) → random features role (variance formula) → vote / average.' } },
    { q: 'Derive the variance of the average of B identically distributed trees with variance σ² and pairwise correlation ρ. Use it to explain why Random Forests outperform bagging. Compute the variance for σ² = 1, B = 100 with ρ = 0.8 (bagging) and ρ = 0.3 (Random Forest).', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> Var(h<sub>b</sub>) = σ², Cov(h<sub>b</sub>, h<sub>c</sub>) = ρσ² for b ≠ c.</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> ${tex(R`\text{Var}\big(\tfrac1B\sum h_b\big) = \tfrac{1}{B^2}\big(B\sigma^2 + B(B-1)\rho\sigma^2\big) = \rho\sigma^2 + \tfrac{1-\rho}{B}\sigma^2`)}</li>
        <li><b>Interpretation</b> <span class="mk">3 marks</span> B → ∞ removes only the second term; the floor ρσ². Bagged trees share a dominant feature → large ρ. Random feature subsets lower ρ at a small cost in σ².</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> Bagging: 0.8 + 0.2/100 = 0.802. RF: 0.3 + 0.7/100 = 0.307. Even 10 000 bagged trees give 0.80002 &gt; 0.307; RF with σ² = 1.2 still gives 0.368.</li></ol>`,
      tg: { q: 'B trees average variance derive panni, RF bagging-a yen beat pannudhu nu explain; σ² = 1, B = 100, ρ = 0.8, 0.3-ku compute.', a: 'Plan: Var, Cov set-up → sum variance / B² → ρσ² + (1−ρ)σ²/B → B → ∞ floor → 0.802 vs 0.307.' } },
    { q: 'The table gives 8 loan applicants (Income, Credit, Salaried, House → Approve/Reject): A H G S Y A; B H G S N A; C L G S N A; D H B S Y A; E L G E Y A; F L B E N R; G H B E N R; H L B S N R. Three trees are grown as stumps: tree 1 on rows B B C C D F F H with features {Income, Credit}; tree 2 on A C E E G G G H with {Salaried, House}; tree 3 on A B B E F G G G with {Income, Salaried}. Find each tree\'s split using Gini, classify Kavya (High, Bad, Salaried, House Yes), and compare with bagging.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Tree 1</b> <span class="mk">3 marks</span> [5 A, 3 R]. Credit: Good [4, 0], Bad [1, 3] → 4/8·0 + 4/8·0.375 = <b>0.1875</b>; Income: High [3, 0], Low [2, 3] → 5/8·0.48 = 0.3. Split on <b>Credit</b>.</li>
        <li><b>Tree 2</b> <span class="mk">3 marks</span> [4, 4]. House: Yes [3, 0], No [1, 4] → 5/8·0.32 = <b>0.2</b>; Salaried: [2, 1], [2, 3] → 3/8·0.444 + 5/8·0.48 = 0.4667. Split on <b>House</b>.</li>
        <li><b>Tree 3</b> <span class="mk">2 marks</span> Salaried: [3, 0], [1, 4] → <b>0.2</b>; Income: [3, 3], [1, 1] → 0.5. Split on <b>Salaried</b>.</li>
        <li><b>Kavya</b> <span class="mk">3 marks</span> Tree 1: Bad → [1, 3] Reject; tree 2: House Yes → [3, 0] Approve; tree 3: Salaried → [3, 0] Approve. Vote 2 : 1 → <b>Approve</b> (same as D).</li>
        <li><b>Bagging</b> <span class="mk">2 marks</span> With all 4 features each sample picks Credit (0.1875, 0, 0) → 3 identical stumps → Reject 3 : 0: correlated trees repeat the same mistake.</li></ol>`,
      tg: { q: '8 loan applicants, 3 stumps (bootstrap rows, feature subsets), Gini-la split, Kavya-va classify, bagging-oda compare.', a: 'Plan: ovvoru tree-kkum allow aana features-oda weighted Gini → Credit / House / Salaried → Kavya R, A, A → Approve → bagging 3 Credit → Reject.' } },
    { q: 'Explain the out-of-bag error estimate. Derive the probability that a row is out of bag. For the three trees of the loan example (OOB rows: tree 1 {A, E, G}, tree 2 {B, D, F}, tree 3 {C, D, H}; splits Credit, House, Salaried), compute the OOB error.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Each row is predicted only by trees that did not train on it; compare with the label; fraction wrong = OOB error ≈ test error.</li>
        <li><b>Derivation</b> <span class="mk">3 marks</span> ${tex(R`(1 - 1/n)^n \to e^{-1} = 0.368`)}; n = 8: 0.344 (expected 2.75 OOB rows per tree; here 3).</li>
        <li><b>OOB predictions</b> <span class="mk">5 marks</span> A (tree 1, Good) → A ✓; E (tree 1, Good) → A ✓; G (tree 1, Bad) → R ✓; B (tree 2, House No) → R ✗; D (trees 2, 3) → A, A ✓; F (tree 2, No) → R ✓; C (tree 3, Salaried) → A ✓; H (tree 3, Salaried) → A ✗.</li>
        <li><b>OOB error</b> <span class="mk">2 marks</span> 2/8 = <b>0.25</b> (OOB accuracy 0.75).</li>
        <li><b>Use</b> <span class="mk">1 mark</span> no separate validation set; scikit-learn <code>oob_score=True</code>.</li></ol>`,
      tg: { q: 'OOB error explain, probability derive, loan example-la OOB error compute.', a: 'Plan: idea → (1 − 1/n)^n → ovvoru row-kkum OOB trees vote → B, H thappu → 2/8 = 0.25.' } },
    { q: 'Explain the mean-decrease-in-impurity (Gini) feature importance. A tree on N = 10 rows has root [5, 5] split on Credit into [4, 1] and [1, 4]; [4, 1] is split on House into [3, 0] and [1, 1]; [1, 4] is split on Income into [1, 1] and [0, 3]. Compute the importances. Two other trees give (Income, Credit, Salaried, House) = (0, 0.2, 0.3, 0.5) and (0.3, 0.7, 0, 0). Find the forest importances.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Formula</b> <span class="mk">2 marks</span> ${tex(R`\Delta_t = \tfrac{N_t}{N}(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R)`)}; sum per feature, normalise per tree, average over trees.</li>
        <li><b>Root</b> <span class="mk">3 marks</span> G = 0.5; children G = 0.32 each; Δ = 1 × (0.5 − 0.32) = 0.18.</li>
        <li><b>Other nodes</b> <span class="mk">3 marks</span> House: 5/10 × (0.32 − 2/5 × 0.5) = 0.06; Income: 5/10 × (0.32 − 0.2) = 0.06.</li>
        <li><b>Tree importances</b> <span class="mk">2 marks</span> total 0.30 → Credit 0.6, House 0.2, Income 0.2, Salaried 0.</li>
        <li><b>Forest</b> <span class="mk">3 marks</span> Income (0.2 + 0 + 0.3)/3 = 0.167; Credit (0.6 + 0.2 + 0.7)/3 = 0.5; Salaried 0.1; House (0.2 + 0.5 + 0)/3 = 0.233; sum 1.</li></ol>`,
      tg: { q: 'MDI importance explain; kudutha tree-ku compute; moonu trees forest importance.', a: 'Plan: formula → root 0.18 → nodes 0.06, 0.06 → normalise 0.6, 0.2, 0.2 → forest average 0.167, 0.5, 0.1, 0.233.' } },
    { q: 'Compare MDI importance and permutation importance. Explain the bias of MDI with an example and describe the permutation-importance algorithm.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>MDI</b> <span class="mk">3 marks</span> sum of weighted Gini decreases on training data; free, fast; sums to 1.</li>
        <li><b>Permutation</b> <span class="mk">3 marks</span> fit; score on test/OOB data; for each feature j: shuffle column j (K times), rescore, PI(j) = base − mean shuffled score; restore column.</li>
        <li><b>Bias of MDI</b> <span class="mk">3 marks</span> many-valued features (IDs) give many cut points → fitted to noise on training data. Crop example: farm_id MDI 0.072 vs PI 0.000; pump 0.009 vs −0.004.</li>
        <li><b>Correlated features</b> <span class="mk">2 marks</span> MDI shares credit between twins; permutation can under-rate a feature whose twin carries the same information (x8: MDI 0.074, PI 0.000).</li>
        <li><b>Recommendation</b> <span class="mk">2 marks</span> use permutation importance on held-out data for decisions; treat MDI as a quick first look.</li></ol>`,
      tg: { q: 'MDI vs permutation importance compare, MDI bias example, permutation algorithm.', a: 'Plan: MDI def → permutation steps → farm_id 0.072 vs 0.000 → correlated twins → recommendation.' } },
    { q: 'Discuss the hyperparameters of a Random Forest (n_estimators, max_features, max_depth, min_samples_leaf, bootstrap). Explain with the strength–correlation trade-off how max_features should be chosen, using the data: m = 1: ρ = 0.20, tree accuracy 0.659, OOB 0.828; m = 4: 0.41, 0.740, 0.849; m = 20: 0.52, 0.761, 0.841.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>n_estimators</b> <span class="mk">2 marks</span> more trees → lower variance, error levels off (OOB 0.263 at 5, 0.144 at 100 trees); no overfitting, only cost.</li>
        <li><b>max_depth, min_samples_leaf</b> <span class="mk">2 marks</span> usually full depth, leaf 1 (class.) / 5 (reg.); larger leaves → smaller, smoother trees.</li>
        <li><b>bootstrap / oob_score</b> <span class="mk">1 mark</span> needed for diversity and the OOB estimate.</li>
        <li><b>Trade-off</b> <span class="mk">4 marks</span> small m: low ρ but weak trees (0.20, 0.659); large m: strong but correlated trees (0.52, 0.761); error of the forest depends on both (Breiman: generalisation error ≤ ρ̄(1 − s²)/s²).</li>
        <li><b>Choice</b> <span class="mk">4 marks</span> best OOB at m ≈ 4 – 5 ≈ √20; m = 1 under-fits (0.828), m = 20 = bagging (0.841). Start at √p (p/3 for regression) and tune with OOB.</li></ol>`,
      tg: { q: 'RF hyperparameters discuss; strength–correlation trade-off-la max_features choose; kudutha data use pannunga.', a: 'Plan: n_estimators (curve flat) → depth / leaf → bootstrap → small m vs large m (ρ, strength) → best m ≈ √p (OOB 0.849).' } },
    { q: 'Compare decision trees, bagging, Random Forests and Extra Trees with respect to the randomness used, bias, variance, correlation, interpretability and speed. Use the test accuracies 0.807, 0.840, 0.877, 0.860 obtained on a 20-feature data set.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Single tree</b> <span class="mk">2 marks</span> no randomness; low bias, high variance; readable; 0.807.</li>
        <li><b>Bagging</b> <span class="mk">3 marks</span> bootstrap rows; variance reduced by voting but trees correlated (same root feature 197/200 trees); 0.840.</li>
        <li><b>Random Forest</b> <span class="mk">3 marks</span> rows + m random features per split; lower ρ; slightly higher single-tree bias; 0.877.</li>
        <li><b>Extra Trees</b> <span class="mk">3 marks</span> m random features + random thresholds, no bootstrap; lowest ρ, fastest, more bias; 0.860.</li>
        <li><b>Summary table</b> <span class="mk">2 marks</span> interpretability: tree &gt; others; parallel training: bagging, RF, ET; memory grows with B.</li></ol>`,
      tg: { q: 'Tree, bagging, RF, Extra Trees compare (randomness, bias, variance, ρ, interpret, speed); kudutha accuracies.', a: 'Plan: ovvonnukkum randomness + bias/variance + accuracy → summary table.' } },
    { q: 'A bank wants to use a Random Forest for loan approval. Describe the full workflow in Python (scikit-learn): data preparation, training with OOB score, choosing hyperparameters, evaluating, interpreting with feature importances, and the precautions you would take. Write the key code.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Data</b> <span class="mk">2 marks</span> encode categorical documents, split train / test (stratify); no scaling needed.</li>
        <li><b>Training</b> <span class="mk">3 marks</span> <code>rf = RandomForestClassifier(n_estimators=300, max_features="sqrt", oob_score=True, n_jobs=-1, random_state=0).fit(Xtr, ytr)</code>; read <code>rf.oob_score_</code>.</li>
        <li><b>Tuning</b> <span class="mk">2 marks</span> try m ∈ {√p/2, √p, 2√p}, min_samples_leaf ∈ {1, 5}; pick the best OOB; check the OOB curve is flat in B.</li>
        <li><b>Evaluation</b> <span class="mk">2 marks</span> test accuracy, confusion matrix, recall of defaulters; <code>class_weight="balanced"</code> if classes are unequal.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> <code>permutation_importance(rf, Xte, yte)</code> rather than MDI alone (IDs, pincodes inflate MDI).</li>
        <li><b>Precautions</b> <span class="mk">2 marks</span> never report training accuracy; remove leakage columns (loan ID, decision date); fairness and explainability for customers.</li></ol>`,
      tg: { q: 'Bank loan approval-ku RF workflow Python-la: data, OOB training, tuning, evaluation, importance, precautions.', a: 'Plan: encode + split → RF(oob_score=True) → m, leaf tune → test metrics → permutation importance → leakage / fairness precautions.' } },
    { q: 'Write a Python program that builds a Random Forest from scratch using DecisionTreeClassifier: bootstrap sampling, max_features, majority voting and OOB accuracy. Explain each part and how it relates to the maths.', marks: 15, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Bootstrap</b> <span class="mk">3 marks</span> <code>rows = rng.randint(0, n, n)</code>; mask of in-bag rows (D<sub>b</sub>); OOB = ~mask (≈ 36.8%).</li>
        <li><b>Random features</b> <span class="mk">3 marks</span> <code>DecisionTreeClassifier(max_features=m, random_state=rng.randint(10**6))</code>: m random features at every node (F ⊂ {1..p}, |F| = m); a different seed per tree.</li>
        <li><b>Training loop</b> <span class="mk">3 marks</span> for b in range(B): fit on X[rows], y[rows]; store tree and mask.</li>
        <li><b>Voting</b> <span class="mk">3 marks</span> <code>votes = np.array([t.predict(X) for t in trees]); (votes.mean(axis=0) &gt; 0.5).astype(int)</code> = mode of h<sub>b</sub>(x).</li>
        <li><b>OOB accuracy</b> <span class="mk">3 marks</span> for each tree add predictions on ~mask rows to a yes-count and 1 to a count; vote where count &gt; 0; compare with y. On the 20-feature data: test ≈ 0.85, OOB ≈ 0.84, top feature x17.</li></ol>`,
      tg: { q: 'DecisionTreeClassifier vechu scratch-la RF program: bootstrap, max_features, vote, OOB accuracy; maths-oda link.', a: 'Plan: randint bootstrap + mask → max_features tree, vera seed → loop → axis=0 vote → OOB yes/count arrays → numbers.' } },
  ],
};

/* ---------- Animations ---------- */
const rowChips = (rows, hi) => rows.map(r => chip(NAMES[r], LY[r] ? '#0f766e' : '#c9403a', hi && hi.includes(r))).join('');
const head = t => `<div class="lhead">${t}</div>`;
const voteBox = vs => `<div style="margin-top:6px">${vs.map(v => chip(v ? 'Approve' : 'Reject', v ? '#0f766e' : '#c9403a', true)).join('')}</div>`;

const ANIMS = {
  /* NEW WORD: bagging trees all copy Credit; Random Forest trees see different features */
  decorrelate(el){
    const full = [0, 1, 2, 3, 4, 5, 6, 7];
    const lines = [
      L2s('Full table: Credit has the lowest weighted Gini (0.1875)', 'Mottha table: Credit-ku kammi weighted Gini (0.1875)'),
      L2s('Bagging: each tree gets bootstrap rows and ALL 4 features', 'Bagging: ovvoru tree-kkum bootstrap rows, 4 features-um'),
      L2s('Bagged trees 1, 2, 3 → Credit, Credit, Credit', 'Bagged trees 1, 2, 3 → Credit, Credit, Credit'),
      L2s('Random Forest: same rows, but only m = 2 random features', 'Random Forest: adhe rows, aana m = 2 random features mattum'),
      L2s('RF trees → Credit, House, Salaried', 'RF trees → Credit, House, Salaried'),
      L2s('Vote on Kavya: bagging 0 A : 3 R, forest 2 A : 1 R', 'Kavya-ku vote: bagging 0 A : 3 R, forest 2 A : 1 R'),
      T(R`\text{Var} = \rho\sigma^2 + \tfrac{1-\rho}{B}\sigma^2`) + L2s(': smaller ρ, smaller variance', ': chinna ρ, chinna variance')];
    const bagCards = k => MINI.slice(0, k).map(T_ => stump(`${L2s('Bagged tree', 'Bagged tree')} ${T_.t + 1}`, T_.all, { sub: rowsTxt(T_.rows) })).join('');
    const rfCards = k => MINI.slice(0, k).map(T_ => stump(`${L2s('RF tree', 'RF tree')} ${T_.t + 1} · {${T_.feats.map(f => FEATS[f]).join(', ')}}`, T_.f, { sub: rowsTxt(T_.rows) })).join('');
    const frames = [
      { pic: head(L2s('Weighted Gini of each split on all 8 rows', '8 rows-la ovvoru split-oda weighted Gini')) + SPLIT_ROWS(full, [0, 1, 2, 3], true), on: 0, upto: 1,
        vars: [lv('G(root)', L2s('Gini of 5 A, 3 R', '5 A, 3 R-oda Gini'), '0.4688', '1 − (5/8)² − (3/8)²'), lv('Credit', L2s('weighted Gini after the Credit split', 'Credit split-ku appuram weighted Gini'), '0.1875', '4/8 · 0 + 4/8 · 0.375', true), lv('House', L2s('the runner-up', 'adutha idam'), '0.3', '5/8 · 0.48')],
        cap: ['Credit is by far the best single question: its Good side is pure (4 approved, 0 rejected).', 'Credit dhaan romba nalla single question: adhoda Good side pure (4 approve, 0 reject).'] },
      ...[1, 2, 3].map(k => ({ pic: head(L2s('Bagging: all 4 features allowed', 'Bagging: 4 features-um allow')) + bagCards(k), on: k < 3 ? 1 : 2, upto: k < 3 ? 2 : 3,
        vars: [lv('rows', L2s(`bootstrap sample of tree ${k}`, `tree ${k}-oda bootstrap sample`), rowsTxt(MINI[k - 1].rows), L2s('8 draws with replacement', 'with replacement 8 draws')), lv('G(Credit)', L2s('weighted Gini of Credit in this sample', 'indha sample-la Credit weighted Gini'), f4(wg(MINI[k - 1].rows, 1)), L2s('the smallest of the 4', '4-la kammi'), true), lv(L2s('root', 'root'), '', 'Credit', L2s(`tree ${k}`, `tree ${k}`), true)],
        cap: [`Bagged tree ${k} sees different rows (${rowsTxt(MINI[k - 1].rows)}), but Credit is still the best of the four features: it splits on Credit again.`, `Bagged tree ${k} vera rows paakkudhu (${rowsTxt(MINI[k - 1].rows)}), aana naalu features-la Credit dhaan innum best: thirumba Credit-la split.`] })),
      ...[1, 2, 3].map(k => ({ pic: head(L2s('Bagging (top) vs Random Forest, m = 2 (bottom)', 'Bagging (mela) vs Random Forest, m = 2 (keezha)')) + `<div>${bagCards(3)}</div><div>${rfCards(k)}</div>`, on: k < 3 ? 3 : 4, upto: k < 3 ? 4 : 5,
        vars: [lv('F', L2s(`features tree ${k} may use`, `tree ${k} use pannalaam-na features`), MINI[k - 1].feats.map(f => FEATS[f]).join(', '), L2s('2 drawn at random from 4', '4-la random-aa 2'), true), ...MINI[k - 1].feats.map(f => lv(`G(${FEATS[f]})`, L2s('weighted Gini in this sample', 'indha sample-la weighted Gini'), f4(wg(MINI[k - 1].rows, f)), rowsTxt(MINI[k - 1].rows))), lv(L2s('root', 'root'), '', FEATS[MINI[k - 1].f], L2s('smaller Gini', 'kammi Gini'), true)],
        cap: k === 1 ? ['RF tree 1 drew {Income, Credit}: Credit is allowed and wins (0.1875 < 0.3).', 'RF tree 1 {Income, Credit} eduthuchu: Credit allow, jeyikkudhu (0.1875 < 0.3).']
          : k === 2 ? ['RF tree 2 drew {Salaried, House}: Credit is hidden, so it learns the House rule (0.2 < 0.4667).', 'RF tree 2 {Salaried, House} eduthuchu: Credit maraivu, so House rule kathukkudhu (0.2 < 0.4667).']
          : ['RF tree 3 drew {Income, Salaried}: it learns the Salaried rule (0.2 < 0.5). Three trees, three different opinions.', 'RF tree 3 {Income, Salaried} eduthuchu: Salaried rule kathukkudhu (0.2 < 0.5). Moonu trees, moonu vera opinions.'] })),
      { pic: head(L2s('Kavya: High, Bad credit, Salaried, House', 'Kavya: High, Bad credit, Salaried, House')) + `<div>${bagCards(3)}</div>${voteBox([0, 0, 0])}<div style="margin-top:8px">${rfCards(3)}</div>${voteBox(MINI.map(T_ => T_.vote))}`, on: 5, upto: 6,
        vars: [lv(L2s('bagging', 'bagging'), L2s('votes of the 3 Credit stumps', '3 Credit stumps votes'), '0 A : 3 R', L2s('Credit = Bad → Reject', 'Credit = Bad → Reject')), lv(L2s('forest', 'forest'), L2s('votes of the 3 RF stumps', '3 RF stumps votes'), '2 A : 1 R', 'R, A, A', true), lv(L2s('truth for D', 'D-ku unmai'), L2s('same profile as Kavya', 'Kavya maadhiriye profile'), 'Approve', L2s('table row D', 'table row D'))],
        cap: ['The copies all say Reject. The forest says Approve, the same as the bank decided for D, who looks exactly like Kavya.', 'Copies ellam Reject. Forest Approve sollum, Kavya maadhiriye irukura D-ku bank decide pannadhu adhe.'] },
      { pic: head(L2s('Measured on 20-feature data, 200 trees', '20-feature data-la measure, 200 trees')) + `<table class="t mini"><tr><th></th><th>${L2s('trees whose root is x17', 'root x17 aana trees')}</th><th>ρ</th><th>Var/σ² (B = 100)</th></tr><tr><td>${L2s('bagging (m = 20)', 'bagging (m = 20)')}</td><td>197 / 200</td><td>0.52</td><td>${f3(0.516 + 0.484 / 100)}</td></tr><tr class="cur"><td>RF (m = 4)</td><td>42 / 200</td><td>0.41</td><td>${f3(0.41 + 0.59 / 100)}</td></tr></table>`, on: 6, upto: 7,
        vars: [lv('ρ (bag)', L2s('mean correlation of two bagged trees', 'rendu bagged trees mean correlation'), '0.52', 'scikit-learn'), lv('ρ (RF)', L2s('mean correlation of two RF trees', 'rendu RF trees mean correlation'), '0.41', 'scikit-learn', true), lv('Var/σ²', L2s('variance of the vote, per unit σ²', 'vote variance, σ² unit-ku'), `${f3(0.521)} → ${f3(0.416)}`, 'ρ + (1 − ρ)/100', true)],
        cap: ['At full size the same thing happens: bagging puts the same feature at the root of 197 of 200 trees; the forest only 42. Lower ρ means a lower variance floor.', 'Full size-la-um idhe: bagging 200-la 197 trees root-la ore feature; forest 42 mattum. Kammi ρ = kammi variance floor.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* the hand-worked mini forest: bootstrap, features, Gini, vote, OOB */
  miniforest(el){
    const lines = [
      L2s('Tree 1: rows B B C C D F F H · features {Income, Credit}', 'Tree 1: rows B B C C D F F H · features {Income, Credit}'), L2s('   Income 0.3, Credit 0.1875 → split on Credit', '   Income 0.3, Credit 0.1875 → Credit-la split'),
      L2s('Tree 2: rows A C E E G G G H · features {Salaried, House}', 'Tree 2: rows A C E E G G G H · features {Salaried, House}'), L2s('   Salaried 0.4667, House 0.2 → split on House', '   Salaried 0.4667, House 0.2 → House-la split'),
      L2s('Tree 3: rows A B B E F G G G · features {Income, Salaried}', 'Tree 3: rows A B B E F G G G · features {Income, Salaried}'), L2s('   Income 0.5, Salaried 0.2 → split on Salaried', '   Income 0.5, Salaried 0.2 → Salaried-la split'),
      L2s('Kavya → Reject, Approve, Approve → Approve (2 : 1)', 'Kavya → Reject, Approve, Approve → Approve (2 : 1)'),
      L2s('OOB: B ✗, H ✗, others ✓ → OOB error 2/8 = 0.25', 'OOB: B ✗, H ✗, matha ✓ → OOB error 2/8 = 0.25')];
    const frames = [{ pic: head(L2s('The 8 applicants (green = approved, red = rejected)', '8 applicants (green = approve, red = reject)')) + rowChips([0, 1, 2, 3, 4, 5, 6, 7]) + `<p class="stepinfo">Kavya: High · Bad · Salaried · House</p>`, on: [], upto: 0,
      vars: [lv('n, p', L2s('rows, features', 'rows, features'), '8, 4', ''), lv('m', L2s('features per tree (stumps)', 'tree-ku features (stumps)'), '2', '⌊√4⌋', true), lv('B', L2s('trees', 'trees'), '3', '')],
      cap: ['We grow 3 stumps. Each gets 8 rows drawn with replacement and 2 random features.', '3 stumps valarkkurom. Ovvonnukkum with replacement-aa 8 rows, 2 random features.'] }];
    MINI.forEach(T_ => {
      const k = T_.t;
      frames.push({ pic: head(`${L2s('Tree', 'Tree')} ${k + 1}: ${L2s('bootstrap rows', 'bootstrap rows')}`) + rowChips(T_.rows) + head(L2s('Out of bag (never seen)', 'Out of bag (paakkave illa)')) + rowChips(T_.oob, T_.oob) + head(L2s('Allowed features', 'Allow aana features')) + T_.feats.map(f => chip(FEATS[f], FCOL[f], true)).join(''), on: 2 * k, upto: 2 * k + 1,
        vars: [lv('rows', L2s('8 draws with replacement', 'with replacement 8 draws'), rowsTxt(T_.rows), L2s(`${new Set(T_.rows).size} distinct`, `${new Set(T_.rows).size} distinct`), true), lv(L2s('counts', 'counts'), L2s('approve, reject in the sample (copies count)', 'sample-la approve, reject (copies count)'), cTxt(cnt(T_.rows)), `G = ${f4(giniC(cnt(T_.rows)))}`), lv('OOB', L2s('rows this tree never saw', 'indha tree paakkaadha rows'), rowsTxt(T_.oob), L2s('used later for the OOB error', 'appuram OOB error-ku'))],
        cap: [`Tree ${k + 1} draws ${rowsTxt(T_.rows)}: some rows twice, ${rowsTxt(T_.oob)} not at all. It may only use ${T_.feats.map(f => FEATS[f]).join(' and ')}.`, `Tree ${k + 1} ${rowsTxt(T_.rows)} edukkudhu: sila rows rendu thadava, ${rowsTxt(T_.oob)} varave illa. ${T_.feats.map(f => FEATS[f]).join(', ')} mattum use pannalaam.`] });
      frames.push({ pic: SPLIT_ROWS(T_.rows, T_.feats, true) + stump(`${L2s('Tree', 'Tree')} ${k + 1}`, T_.f, { sub: `Kavya: ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]} → ${T_.vote ? 'Approve' : 'Reject'}`, bg: T_.vote ? '#e6f4f1' : '#fdecea' }), on: 2 * k + 1, upto: 2 * k + 2,
        vars: [...T_.feats.map(f => lv(`G(${FEATS[f]})`, L2s('weighted Gini after this split', 'indha split-ku appuram weighted Gini'), f4(wg(T_.rows, f)), `${cTxt(cnt(sideRows(T_.rows, f, 1)))} | ${cTxt(cnt(sideRows(T_.rows, f, 0)))}`, f === T_.f)), lv(L2s('Kavya\'s leaf', 'Kavya leaf'), L2s('class counts where she lands', 'ava vizhura idathula counts'), cTxt(cnt(sideRows(T_.rows, T_.f, KAVYA[T_.f]))), `${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}`), lv(L2s('vote', 'vote'), '', T_.vote ? 'Approve' : 'Reject', L2s('leaf majority', 'leaf majority'), true)],
        cap: [`Smaller weighted Gini wins: <b>${FEATS[T_.f]}</b> (${f4(T_.g)}). Kavya has ${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}, so this tree votes <b>${T_.vote ? 'Approve' : 'Reject'}</b>.`, `Kammi weighted Gini jeyikkum: <b>${FEATS[T_.f]}</b> (${f4(T_.g)}). Kavya-ku ${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}, so indha tree <b>${T_.vote ? 'Approve' : 'Reject'}</b> vote.`] });
    });
    frames.push({ pic: MINI.map(T_ => stump(`${L2s('Tree', 'Tree')} ${T_.t + 1}`, T_.f, { bg: T_.vote ? '#e6f4f1' : '#fdecea', sub: T_.vote ? 'Approve' : 'Reject' })).join('') + voteBox(MINI.map(T_ => T_.vote)), on: 6, upto: 7,
      vars: [lv('votes', L2s('the three votes', 'moonu votes'), 'R, A, A', 'trees 1, 2, 3'), lv(L2s('Approve share', 'Approve pangu'), '', '2/3 = 0.667', L2s('hard votes', 'hard votes')), lv('ŷ', L2s('forest prediction', 'forest prediction'), 'Approve', '2 > 3/2', true)],
      cap: ['Majority vote: 2 Approve against 1 Reject. The forest approves Kavya.', 'Majority vote: 2 Approve vs 1 Reject. Forest Kavya-va approve pannudhu.'] });
    frames.push({ pic: OOB_ROWS(true), on: 7, upto: 8,
      vars: [lv(L2s('wrong', 'thappu'), L2s('rows whose OOB vote is wrong', 'OOB vote thappaana rows'), 'B, H', 'B: tree 2 · H: tree 3', true), lv(L2s('OOB error', 'OOB error'), '', f2(OOB_ERR), '2 / 8', true), lv('D', L2s('OOB for two trees', 'rendu trees-ku OOB'), 'A, A', 'trees 2, 3')],
      cap: ['Each row is judged only by trees that never saw it. B and H are misclassified: OOB error 2/8 = 0.25, a test score with no extra data.', 'Ovvoru row-um adha paakkaadha trees-aal mattum judge aagum. B, H thappu: OOB error 2/8 = 0.25, extra data illaama oru test score.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The mini forest', 'Mini forest'), speed: 3400 });
  },

  /* MDI importance of a small tree, then a forest average */
  mdi(el){
    const lines = [
      L2s('Root: Credit, 10 rows [5, 5], G = 0.5', 'Root: Credit, 10 rows [5, 5], G = 0.5'),
      L2s('   children [4, 1] and [1, 4]: G = 0.32 each → after = 0.32', '   children [4, 1], [1, 4]: ovvonnum G = 0.32 → after = 0.32'),
      T(R`\Delta_{\text{root}} = \tfrac{10}{10}(0.5 - 0.32) = 0.18`),
      L2s('House node: 5 rows [4, 1] → [3, 0], [1, 1]: after = 0.2', 'House node: 5 rows [4, 1] → [3, 0], [1, 1]: after = 0.2'),
      T(R`\Delta_{\text{House}} = \tfrac{5}{10}(0.32 - 0.2) = 0.06`),
      L2s('Income node: 5 rows [1, 4] → [1, 1], [0, 3]: Δ = 0.06', 'Income node: 5 rows [1, 4] → [1, 1], [0, 3]: Δ = 0.06'),
      L2s('Total 0.30 → Credit 0.6, House 0.2, Income 0.2, Salaried 0', 'Mottham 0.30 → Credit 0.6, House 0.2, Income 0.2, Salaried 0'),
      L2s('Forest = mean over trees → Credit 0.5', 'Forest = trees mela mean → Credit 0.5')];
    const bars = (vals, title) => head(title) + `<table class="t mini">${FEATS.map((f, j) => `<tr><td style="color:${FCOL[j]}"><b>${f}</b></td><td>${bar(vals[j], 0.7, FCOL[j], 160)} ${f3(vals[j])}</td></tr>`).join('')}</table>`;
    const frames = [
      { pic: MDI_TREE, on: 0, upto: 1, vars: [lv('N', L2s('rows at the root', 'root-la rows'), '10', ''), lv('G_root', L2s('Gini of [5, 5]', '[5, 5]-oda Gini'), '0.5', '1 − 0.5² − 0.5²', true)], cap: ['The tree: Credit at the root, House under Good, Income under Bad. Every split lowers the Gini a little.', 'Tree: root-la Credit, Good-ku keezha House, Bad-ku keezha Income. Ovvoru split-um Gini-a konjam korakkum.'] },
      { pic: MDI_TREE, on: 1, upto: 2, vars: [lv('G_L, G_R', L2s('Gini of [4, 1] and [1, 4]', '[4, 1], [1, 4]-oda Gini'), '0.32, 0.32', '1 − 0.8² − 0.2²'), lv(L2s('after', 'appuram'), L2s('weighted Gini of the children', 'children weighted Gini'), '0.32', '5/10 · 0.32 + 5/10 · 0.32', true)], cap: ['After the Credit split both children have Gini 0.32, so the weighted Gini after is 0.32.', 'Credit split-ku appuram rendu children-kkum Gini 0.32, so appuram weighted Gini 0.32.'] },
      { pic: MDI_TREE, on: 2, upto: 3, vars: [lv('Δ_root', L2s('decrease, weighted by N_t/N = 1', 'sarivu, N_t/N = 1-aal weight'), '0.18', '1 × (0.5 − 0.32)', true)], cap: ['The root sees every row (N_t/N = 1), so its whole decrease 0.18 goes to Credit.', 'Root ella rows-ayum paakkum (N_t/N = 1), so adhoda mottha sarivu 0.18 Credit-ku pogum.'] },
      { pic: MDI_TREE, on: [3, 4], upto: 5, vars: [lv(L2s('after', 'appuram'), L2s('weighted Gini of [3, 0] and [1, 1]', '[3, 0], [1, 1] weighted Gini'), '0.2', '3/5 · 0 + 2/5 · 0.5'), lv('Δ_House', L2s('decrease × N_t/N', 'sarivu × N_t/N'), '0.06', '5/10 × (0.32 − 0.2)', true)], cap: ['The House node holds only 5 of the 10 rows, so its local decrease 0.12 counts half: 0.06.', 'House node-la 10-la 5 rows mattum, so adhoda local sarivu 0.12 paadhi dhaan count: 0.06.'] },
      { pic: MDI_TREE, on: 5, upto: 6, vars: [lv('Δ_Income', L2s('same shape, mirrored', 'adhe shape, thalaikeezh'), '0.06', '5/10 × (0.32 − 0.2)', true)], cap: ['The Income node is the mirror image: [1, 4] → [1, 1] and [0, 3]. Decrease 0.06.', 'Income node thalaikeezh image: [1, 4] → [1, 1], [0, 3]. Sarivu 0.06.'] },
      { pic: MDI_TREE + bars([0.2, 0.6, 0, 0.2], L2s('Importances of this tree', 'Indha tree importances')), on: 6, upto: 7, vars: [lv('Σ Δ', L2s('total decrease', 'mottha sarivu'), '0.30', '0.18 + 0.06 + 0.06'), lv('Imp(Credit)', L2s('normalised', 'normalised'), '0.6', '0.18 / 0.30', true), lv('Imp(Salaried)', L2s('never used for a split', 'split-ku use aagave illa'), '0', '')], cap: ['Divide by the total 0.30: Credit 0.6, House 0.2, Income 0.2, Salaried 0. They add up to 1.', 'Mottham 0.30-aal divide: Credit 0.6, House 0.2, Income 0.2, Salaried 0. Mottham 1.'] },
      { pic: bars([0.1667, 0.5, 0.1, 0.2333], L2s('Forest of 3 trees: mean importances', '3 trees forest: mean importances')) + `<p class="stepinfo">tree a (0.2, 0.6, 0, 0.2) · tree b (0, 0.2, 0.3, 0.5) · tree c (0.3, 0.7, 0, 0)</p>`, on: 7, upto: 8, vars: [lv('Credit', L2s('mean of 0.6, 0.2, 0.7', '0.6, 0.2, 0.7 mean'), '0.5', '1.5 / 3', true), lv('House', '', '0.2333', '(0.2 + 0.5 + 0) / 3'), lv('Salaried', L2s('used only by tree b', 'tree b mattum use'), '0.1', '0.3 / 3')], cap: ['A forest averages its trees\' importances. Salaried gets some credit only because tree b, which could not use Credit, split on it.', 'Forest trees importances-a average pannum. Credit use panna mudiyaadha tree b Salaried-la split aanadhaala dhaan Salaried-ku konjam credit.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('MDI by hand', 'MDI kaila'), speed: 3400 });
  },

  /* code trace: the forest loop of Example 1 */
  codetrace(el){
    const code = PY_SPLIT.split('\n').concat([''], PY_LEAF.split('\n'), [''], PY_FOREST.split('\n')).map(escH);
    const ix = (s, from = 0) => { const i = code.findIndex((l, n) => n >= from && l.includes(escH(s))); return i < 0 ? 0 : i; };
    const L = { init: ix('best_f, best_g = None, 1.0'), forf: ix('for f in feats:'), left: ix('left = [r for r'), right: ix('right = [r for r'), n: ix('n = len(rows)'), g: ix('g = len(left)'), ifg: ix('if g < best_g:'), keep: ix('best_f, best_g = f, g'), ret: ix('return best_f, best_g'),
      side: ix('side = [r for r'), yes: ix('yes = sum('), lret: ix('return 1 if yes'), samp: ix('samples = '), subs: ix('subsets = '), kav: ix('kavya = '), tv: ix('trees, votes = [], []'), loop: ix('for rows, feats in zip'), call: ix('f, g = best_split(rows, feats)'), callv: ix('v = leaf_vote('), app1: ix('trees.append('), app2: ix('votes.append(v)'), pr: ix('print("tree splits'), fin: ix('print("votes"') };
    const outs = MINI.map(T_ => `tree splits on ${FEATS[T_.f]} gini ${Number(T_.g.toFixed(4))} vote ${T_.vote}`);
    const pic = (T_, f, out, votes) => {
      let s = '';
      if (T_){ s += head(`rows (${L2s('tree', 'tree')} ${T_.t + 1})`) + rowChips(T_.rows) + head('feats') + T_.feats.map(j => chip(FEATS[j], FCOL[j], j === f)).join(''); }
      if (T_ && f !== undefined && f !== null){ const Lr = sideRows(T_.rows, f, 1), Rr = sideRows(T_.rows, f, 0); s += head(`left (${FEATS[f]} = ${VAL1[f]}) · right (${VAL0[f]})`) + `<div>${rowChips(Lr)} | ${rowChips(Rr)}</div>`; }
      s += head('votes') + `<div class="out">[${votes.join(', ')}]</div>`;
      if (out.length) s += head('Output') + `<div class="out">${out.map(escH).join('<br>')}</div>`;
      return s;
    };
    const V = {
      rows: T_ => lv('rows', L2s('bootstrap sample of this tree', 'indha tree bootstrap sample'), `[${T_.rows.join(', ')}]`, rowsTxt(T_.rows)),
      feats: T_ => lv('feats', L2s('features this tree may use', 'indha tree use pannalaam-na features'), `[${T_.feats.join(', ')}]`, T_.feats.map(j => FEATS[j]).join(', ')),
      g: (T_, f, hot) => lv('g', L2s(`weighted Gini of ${FEATS[f]}`, `${FEATS[f]}-oda weighted Gini`), f4(wg(T_.rows, f)), `${sideRows(T_.rows, f, 1).length}/8 · ${f3(giniC(cnt(sideRows(T_.rows, f, 1))))} + ${sideRows(T_.rows, f, 0).length}/8 · ${f3(giniC(cnt(sideRows(T_.rows, f, 0))))}`, hot),
      best: (f, g, hot) => lv('best_f, best_g', L2s('best feature so far and its Gini', 'ippo varaikkum best feature, adhoda Gini'), f === null ? 'None, 1.0' : `${f} (${FEATS[f]}), ${f4(g)}`, L2s('kept when g < best_g', 'g < best_g-na vechukko'), hot),
      side: (T_, hot) => { const sd = sideRows(T_.rows, T_.f, KAVYA[T_.f]); return lv('side', L2s('rows on Kavya\'s side of the split', 'split-la Kavya side rows'), rowsTxt(sd), `${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}`, hot); },
      v: (T_, hot) => { const c = cnt(sideRows(T_.rows, T_.f, KAVYA[T_.f])); return lv('v', L2s('this tree\'s vote (1 = approve)', 'indha tree vote (1 = approve)'), String(T_.vote), `yes = ${c[0]} ${c[0] > c[1] ? '>' : '≤'} ${c[1]}`, hot); },
    };
    const frames = [];
    const F = (on, T_, f, out, votes, vars, cap) => frames.push({ on, pic: pic(T_, f, out, votes), vars, cap });
    F([L.samp, L.samp + 1, L.samp + 2, L.subs, L.kav], null, null, [], [], [lv('samples', L2s('3 bootstrap samples (rows 0 … 7 = A … H)', '3 bootstrap samples (rows 0 … 7 = A … H)'), '3 lists of 8', L2s('drawn with replacement', 'with replacement'), true), lv('subsets', L2s('m = 2 features per tree', 'tree-ku m = 2 features'), '[0, 1], [2, 3], [0, 2]', 'Income Credit · Salaried House · Income Salaried'), lv('kavya', L2s('the new applicant', 'pudhu applicant'), '[1, 0, 1, 1]', 'High, Bad, Salaried, House')],
      ['The data of the forest: three bootstrap samples, the two allowed features of each tree, and Kavya.', 'Forest data: moonu bootstrap samples, ovvoru tree-kkum allow aana rendu features, Kavya.']);
    const out = [], votes = [];
    MINI.forEach(T_ => {
      const k = T_.t;
      if (k === 0) F([L.tv, L.loop], T_, null, out.slice(), votes.slice(), [V.rows(T_), V.feats(T_)], ['<code>zip</code> hands the loop tree 1\'s rows and features.', '<code>zip</code> loop-ku tree 1-oda rows, features kudukkum.']);
      else F(L.loop, T_, null, out.slice(), votes.slice(), [V.rows(T_), V.feats(T_)], [`Next pass of the loop: tree ${k + 1} (${rowsTxt(T_.rows)}) with features ${T_.feats.map(j => FEATS[j]).join(' and ')}.`, `Loop adutha suthu: tree ${k + 1} (${rowsTxt(T_.rows)}), features ${T_.feats.map(j => FEATS[j]).join(', ')}.`]);
      F([L.call, L.init], T_, null, out.slice(), votes.slice(), [V.best(null, 1, true)], ['<code>best_split</code> starts with no feature and a Gini of 1.0 (higher than any real Gini, the maximum for 2 classes is 0.5).', '<code>best_split</code> feature illaama, Gini 1.0-oda start (endha real Gini-ayum vida adhigam, 2 classes-ku max 0.5).']);
      let bf = null, bg = 1;
      T_.feats.forEach(f => {
        const g = wg(T_.rows, f), better = g < bg - 1e-12;
        const Lr = sideRows(T_.rows, f, 1), Rr = sideRows(T_.rows, f, 0);
        F([L.forf, L.left, L.right], T_, f, out.slice(), votes.slice(), [lv('f', L2s('feature being tried', 'try aagura feature'), `${f} (${FEATS[f]})`, 'for f in feats', true), lv('left', L2s(`rows with ${FEATS[f]} = ${VAL1[f]}`, `${FEATS[f]} = ${VAL1[f]} rows`), rowsTxt(Lr) || '—', cTxt(cnt(Lr))), lv('right', L2s(`rows with ${FEATS[f]} = ${VAL0[f]}`, `${FEATS[f]} = ${VAL0[f]} rows`), rowsTxt(Rr) || '—', cTxt(cnt(Rr)))],
          [`Try ${FEATS[f]}: split the 8 rows (copies included) into ${VAL1[f]} and ${VAL0[f]}.`, `${FEATS[f]} try: 8 rows-a (copies-oda) ${VAL1[f]}, ${VAL0[f]}-aa pirikkudhu.`]);
        if (better){ bf = f; bg = g; }
        F([L.n, L.g, L.ifg].concat(better ? [L.keep] : []), T_, f, out.slice(), votes.slice(), [V.g(T_, f, true), V.best(bf, bg, better)],
          better ? [`g = ${f4(g)} is smaller than the best so far, so ${FEATS[f]} becomes the best.`, `g = ${f4(g)} ippo varaikkum best-a vida kammi, so ${FEATS[f]} best aagudhu.`] : [`g = ${f4(g)} is not smaller: keep the old best.`, `g = ${f4(g)} kammi illa: pazhaya best-e irukkattum.`]);
      });
      F(L.ret, T_, T_.f, out.slice(), votes.slice(), [V.best(T_.f, T_.g, true)], [`<code>return</code> ${T_.f}, ${f4(T_.g)}: tree ${k + 1} splits on ${FEATS[T_.f]}.`, `<code>return</code> ${T_.f}, ${f4(T_.g)}: tree ${k + 1} ${FEATS[T_.f]}-la split.`]);
      F([L.callv, L.side, L.yes, L.lret], T_, T_.f, out.slice(), votes.slice(), [V.side(T_), V.v(T_, true)], [`<code>leaf_vote</code>: Kavya has ${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}; the majority on that side is ${T_.vote ? 'approve' : 'reject'}, so v = ${T_.vote}.`, `<code>leaf_vote</code>: Kavya-ku ${FEATS[T_.f]} = ${KAVYA[T_.f] ? VAL1[T_.f] : VAL0[T_.f]}; andha side majority ${T_.vote ? 'approve' : 'reject'}, so v = ${T_.vote}.`]);
      votes.push(T_.vote); out.push(outs[k]);
      F([L.app1, L.app2, L.pr], T_, T_.f, out.slice(), votes.slice(), [lv('votes', L2s('votes so far', 'ippo varaikkum votes'), `[${votes.join(', ')}]`, 'votes.append(v)', true)], [`The tree and its vote are stored and one line is printed.`, `Tree-um adhoda vote-um store aagi oru line print aagudhu.`]);
    });
    const fin = 'votes [0, 1, 1] forest says 1';
    F(L.fin, null, null, out.concat([fin]), votes.slice(), [lv('sum(votes)', L2s('approve votes', 'approve votes'), '2', '0 + 1 + 1'), lv(L2s('rule', 'rule'), L2s('strict majority', 'strict majority'), '2 × 2 = 4 > 3', 'sum(votes) * 2 > len(votes)', true), lv(L2s('forest', 'forest'), '', '1 (approve)', '', true)],
      ['Two of three trees approve: 2 × 2 = 4 > 3, so the forest says 1 (approve). Same as the slides.', 'Moonu-la rendu trees approve: 2 × 2 = 4 > 3, so forest 1 (approve) sollum. Slides maadhiriye.']);
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Random Forest prediction', R`\hat y(x) = \text{mode}\{h_1(x), \ldots, h_B(x)\},\qquad \hat f(x) = \frac1B\sum_{b=1}^{B} h_b(x)`, 'Majority vote for classification, average for regression; each h_b is grown on a bootstrap sample with m random features per split.'],
  ['Variance of the average', R`\text{Var}(\bar h) = \rho\sigma^2 + \frac{1-\rho}{B}\sigma^2 \xrightarrow{B\to\infty} \rho\sigma^2`, 'More trees remove only the second term; random features lower ρ.'],
  ['Features per split', R`m = \lfloor\sqrt p\rfloor \ (\text{classification}),\qquad m = \lfloor p/3 \rfloor \ (\text{regression}),\qquad P(j \in F) = \tfrac{m}{p}`, 'm = p gives plain bagging.'],
  ['Out of bag', R`P(i \notin D_b) = \big(1 - \tfrac1n\big)^n \to e^{-1} \approx 0.368`, 'Each row is tested on the trees that never saw it: the OOB error.'],
  ['Gini and weighted Gini', R`G = 1 - \sum_c p_c^2,\qquad G_{\text{split}} = \tfrac{n_L}{n}G_L + \tfrac{n_R}{n}G_R`, 'The split with the smallest weighted Gini among the m allowed features is chosen.'],
  ['MDI importance', R`\Delta_t = \tfrac{N_t}{N}\Big(G_t - \tfrac{N_L}{N_t}G_L - \tfrac{N_R}{N_t}G_R\Big),\quad \text{Imp}(j) = \frac{\sum_{v(t)=j}\Delta_t}{\sum_t \Delta_t}`, 'Normalised per tree, then averaged over the trees.'],
  ['Permutation importance', R`\text{PI}(j) = \text{score}(X) - \frac1K\sum_k \text{score}\big(X^{\pi_k(j)}\big)`, 'Drop in held-out score when column j is shuffled.'],
  ['Proximity', R`\text{prox}(i, j) = \frac1B\sum_b [\text{leaf}_b(i) = \text{leaf}_b(j)]`, 'Share of trees in which two rows share a leaf.'],
];
const PH_TG = {
  'Majority vote for classification, average for regression; each h_b is grown on a bootstrap sample with m random features per split.': `Classification-ku majority vote, regression-ku average; ovvoru h_b-um bootstrap sample-la, split-ku m random features-oda valarum.`,
  'More trees remove only the second term; random features lower ρ.': `Adhiga trees rendaavadhu term-a mattum thookkum; random features ρ-a korakkum.`,
  'm = p gives plain bagging.': `m = p na plain bagging.`,
  'Each row is tested on the trees that never saw it: the OOB error.': `Ovvoru row-um adha paakkaadha trees-la test aagum: OOB error.`,
  'The split with the smallest weighted Gini among the m allowed features is chosen.': `Allow aana m features-la kammi weighted Gini irukura split choose aagum.`,
  'Normalised per tree, then averaged over the trees.': `Tree-ku normalise, appuram trees mela average.`,
  'Drop in held-out score when column j is shuffled.': `Column j shuffle panna held-out score drop.`,
  'Share of trees in which two rows share a leaf.': `Rendu rows ore leaf share pannura trees pangu.`,
};

LESSONS.push({
 num: 30, co: 'CO3', k: 'K2', title: 'Random Forest',
 sub: 'Grow a forest of decorrelated trees with bootstrap rows and random feature subsets, by hand and in Python; read its vote, OOB error and feature importances',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
