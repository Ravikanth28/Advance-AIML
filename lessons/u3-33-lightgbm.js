/* Topic 33 · LightGBM (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const big = n => Math.round(n).toLocaleString('en-IN');
/* XGBoost / LightGBM split gain (Topic 32): ½[GL²/(HL+λ) + GR²/(HR+λ) − G²/(H+λ)] − γ */
const gainOf = (GL, HL, GR, HR, lam, gam = 0) => 0.5 * (GL * GL / (HL + lam) + GR * GR / (HR + lam) - (GL + GR) * (GL + GR) / (HL + HR + lam)) - gam;
const leafW = (G, H, lam) => -G / (H + lam);
/* seeded random numbers (same pictures every time) */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => { const u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

/* The worked example: 10 food deliveries in Chennai. x = distance (km), y = delivery time (minutes).
   Start prediction F0 = mean(y) = 31. Squared loss: g = F0 − y, h = 1. λ = 1. 4 bins with edges 3, 5, 7.5. */
const DX = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6];
const DY = [18, 20, 24, 22, 30, 32, 35, 40, 42, 47];
const F0 = sum(DY) / DY.length;                     // 31
const DG = DY.map(v => F0 - v);                     // 13 11 7 9 1 −1 −4 −9 −11 −16
const DH = DY.map(() => 1);
const EDGES = [3, 5, 7.5];
const LAM = 1;
const binOfE = (v, e) => { let b = 0; while (b < e.length && v >= e[b]) b++; return b; };
const DB = DX.map(v => binOfE(v, EDGES));           // 0 0 1 1 1 2 2 2 3 3
const BIN_NAMES = ['[0, 3)', '[3, 5)', '[5, 7.5)', '[7.5, 10)'];
const histOf = (bins, g, h, k) => { const G = new Array(k).fill(0), H = new Array(k).fill(0); bins.forEach((b, i) => { G[b] += g[i]; H[b] += h[i]; }); return { G, H }; };
const HIST = histOf(DB, DG, DH, 4);                 // G = 24 17 −14 −27, H = 2 3 3 2
/* every split of a histogram: after bin b (left = bins 0..b) */
const scanHist = (G, H, lam, gam = 0) => { const Gt = sum(G), Ht = sum(H); let GL = 0, HL = 0; const out = []; for (let b = 0; b < G.length - 1; b++){ GL += G[b]; HL += H[b]; out.push({ b, GL, HL, GR: Gt - GL, HR: Ht - HL, gain: gainOf(GL, HL, Gt - GL, Ht - HL, lam, gam) }); } return { Gt, Ht, out, best: out.reduce((a, o) => o.gain > a.gain ? o : a, { gain: -Infinity }) }; };
const SCAN = scanHist(HIST.G, HIST.H, LAM);        // gains 128, 280.17, 162
/* exact (pre-sorted) split finding on the same 10 rows: 9 thresholds */
const EXACT = DX.slice(0, -1).map((v, i) => { const GL = sum(DG.slice(0, i + 1)), HL = i + 1; return { thr: (v + DX[i + 1]) / 2, GL, HL, gain: gainOf(GL, HL, -GL, 10 - HL, LAM) }; });
/* second feature for the subtraction trick: items in the order, 3 bins {1–2}, {3}, {4–5} */
const ITEMS = [2, 1, 4, 2, 3, 5, 1, 3, 4, 5];
const IB = ITEMS.map(v => v <= 2 ? 0 : v === 3 ? 1 : 2);
const P_HIST = histOf(IB, DG, DH, 3);                                           // parent: G 29 −8 −21, H 4 2 4
const L_HIST = histOf(IB.filter((b, i) => DX[i] < 5), DG.filter((g, i) => DX[i] < 5), DH.filter((h, i) => DX[i] < 5), 3);   // left child (x < 5): G 33 1 7, H 3 1 1
const R_HIST = { G: P_HIST.G.map((v, j) => v - L_HIST.G[j]), H: P_HIST.H.map((v, j) => v - L_HIST.H[j]) };              // right = parent − left: G −4 −9 −28, H 1 1 3

/* GOSS worked example on the same 10 gradients: a = 0.2 (top 2), b = 0.3 (3 sampled), weight (1 − a)/b = 8/3 */
const GA = 0.2, GBF = 0.3, GW = (1 - GA) / GBF;
const G_TOP = [0, 9];                 // rows 1 and 10: |g| = 13 and 16
const G_SAMP = [1, 4, 7];             // rows 2, 5, 8 drawn from the other 8
const gossEst = (top, samp, w, left) => { let G = 0, H = 0; top.forEach(i => { if (left(i)){ G += DG[i]; H += 1; } }); samp.forEach(i => { if (left(i)){ G += w * DG[i]; H += w; } }); return { G, H }; };
const GL_E = gossEst(G_TOP, G_SAMP, GW, i => DX[i] < 5), GR_E = gossEst(G_TOP, G_SAMP, GW, i => DX[i] >= 5);
const GOSS_GAIN = gainOf(GL_E.G, GL_E.H, GR_E.G, GR_E.H, LAM);       // 308.36 (true 280.17)

/* leaf-wise vs level-wise: 12 points, x = 1 … 12, λ = 0 so that gain = ½ × drop in squared error */
const GX = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const GY = [10, 12, 30, 32, 50, 52, 90, 92, 91, 93, 90, 92];
const sse = idx => { if (!idx.length) return 0; const m = sum(idx.map(i => GY[i])) / idx.length; return sum(idx.map(i => (GY[i] - m) ** 2)); };
const meanY = idx => sum(idx.map(i => GY[i])) / idx.length;
/* best exact split of a node (rows idx sorted by x) by squared-error drop; returns { gain (= ½ drop), at, L, R } */
const bestNode = idx => { let b = { gain: 0, at: null }; for (let s = 1; s < idx.length; s++){ const L = idx.slice(0, s), R = idx.slice(s), d = sse(idx) - sse(L) - sse(R); if (d / 2 > b.gain + 1e-9) b = { gain: d / 2, at: (GX[L[L.length - 1]] + GX[R[0]]) / 2, L, R }; } return b; };
/* grow a tree, keeping the history of every split. mode 'leaf' = best-first, 'level' = depth by depth, left to right */
const growTree = (mode, maxLeaves) => {
  let id = 0; const root = { id: id++, idx: GX.map((_, i) => i), depth: 0 };
  const leaves = [root], hist = [{ leaves: 1, sse: sse(root.idx), node: null }];
  const all = () => leaves.reduce((s, l) => s + sse(l.idx), 0);
  const queue = [root];                                   // level-wise: breadth-first order (depth by depth, left to right)
  while (leaves.length < maxLeaves){
    let pick = -1;
    if (mode === 'leaf'){ let bg = 1e-9; leaves.forEach((l, i) => { const b = bestNode(l.idx); if (b.at !== null && b.gain > bg){ bg = b.gain; pick = i; } }); }
    else { while (queue.length && pick < 0){ const q = queue.shift(); if (bestNode(q.idx).at !== null) pick = leaves.indexOf(q); } }
    if (pick < 0) break;
    const node = leaves[pick], b = bestNode(node.idx);
    const cands = leaves.map(l => ({ id: l.id, g: bestNode(l.idx).gain }));
    node.at = b.at; node.gain = b.gain; node.left = { id: id++, idx: b.L, depth: node.depth + 1 }; node.right = { id: id++, idx: b.R, depth: node.depth + 1 };
    leaves.splice(pick, 1, node.left, node.right);
    queue.push(node.left, node.right);
    hist.push({ leaves: leaves.length, sse: all(), node: { id: node.id, at: b.at, gain: b.gain, n: node.idx.length, depth: node.depth }, cands });
  }
  return { root, hist };
};
const LEAFW = growTree('leaf', 8), LEVELW = growTree('level', 8);
/* SVG picture of a tree (state after `upto` splits). Leaves show the mean y and the number of rows. */
const treeSVG = (mode, upto, hiId) => {
  const t = growTree(mode, upto + 1), W = 300, nodes = [], edges = [];
  const leafOrder = []; const walk = n => { if (n.left){ walk(n.left); walk(n.right); } else leafOrder.push(n); }; walk(t.root);
  const pos = new Map(); leafOrder.forEach((l, i) => pos.set(l.id, (i + 0.5) / leafOrder.length * W));
  const place = n => { if (n.left){ place(n.left); place(n.right); pos.set(n.id, (pos.get(n.left.id) + pos.get(n.right.id)) / 2); } }; place(t.root);
  let maxD = 0; const draw = n => { maxD = Math.max(maxD, n.depth); const x = pos.get(n.id), y = 22 + n.depth * 54; if (n.left){ [n.left, n.right].forEach(c => edges.push(`<line x1="${x}" y1="${y + 12}" x2="${pos.get(c.id)}" y2="${y + 42}" stroke="#98a2b3" stroke-width="1.5"/>`)); draw(n.left); draw(n.right); nodes.push(`<rect x="${x - 34}" y="${y - 12}" width="68" height="24" rx="6" fill="#eef2ff" stroke="#2e44b8"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="#1f2a6b">x &lt; ${n.at}</text>`); } else { const hot = n.id === hiId; nodes.push(`<rect x="${x - 30}" y="${y - 13}" width="60" height="26" rx="6" fill="${hot ? '#fff7e6' : '#e6f4f1'}" stroke="${hot ? '#d97706' : '#0f766e'}" stroke-width="${hot ? 2.5 : 1.2}"/><text x="${x}" y="${y - 1}" text-anchor="middle" font-size="10" fill="#134e48">ȳ=${f1(meanY(n.idx))}</text><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="9" fill="#475467">${n.idx.length} rows</text>`); } };
  draw(t.root);
  return `<svg viewBox="0 0 ${W} ${40 + maxD * 54 + 14}" style="width:100%;max-width:330px">${edges.join('')}${nodes.join('')}</svg>`;
};

/* tables used on the slides */
const DATA_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'Order' : 'Order'}</th><th>x ${en ? '(km)' : '(km)'}</th><th>y ${en ? '(min)' : '(nimisham)'}</th><th>g = F₀ − y</th><th>h</th><th>${en ? 'bin' : 'bin'}</th></tr>${DX.map((x, i) => `<tr><td>${i + 1}</td><td>${x.toFixed(1)}</td><td>${DY[i]}</td><td>${DG[i]}</td><td>1</td><td>${DB[i] + 1} ${BIN_NAMES[DB[i]]}</td></tr>`).join('')}</table>`;
const HIST_TABLE = (en) => `<table class="t mini"><tr><th>bin</th><th>${en ? 'range of x' : 'x range'}</th><th>${en ? 'rows' : 'rows'}</th><th>G (sum of g)</th><th>H (sum of h)</th></tr>${HIST.G.map((G, b) => `<tr><td>${b + 1}</td><td>${BIN_NAMES[b]}</td><td>${DB.map((v, i) => v === b ? i + 1 : null).filter(v => v).join(', ')}</td><td>${DB.map((v, i) => v === b ? DG[i] : null).filter(v => v !== null).join(' + ').replace(/\+ -/g, '− ')} = <b>${G}</b></td><td><b>${HIST.H[b]}</b></td></tr>`).join('')}</table>`;
const SCAN_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'split' : 'split'}</th><th>G<sub>L</sub>, H<sub>L</sub></th><th>G<sub>R</sub>, H<sub>R</sub></th><th>${T(R`\tfrac{G_L^2}{H_L+\lambda}`)}</th><th>${T(R`\tfrac{G_R^2}{H_R+\lambda}`)}</th><th>gain</th></tr>${SCAN.out.map(o => `<tr${o === SCAN.best ? ' style="background:#e6f4f1"' : ''}><td>${en ? 'after bin' : 'bin'} ${o.b + 1}${en ? '' : '-ku appuram'} (x &lt; ${EDGES[o.b]})</td><td>${o.GL}, ${o.HL}</td><td>${o.GR}, ${o.HR}</td><td>${f2(o.GL * o.GL / (o.HL + LAM))}</td><td>${f2(o.GR * o.GR / (o.HR + LAM))}</td><td><b>${f2(o.gain)}</b>${o === SCAN.best ? ' ✓' : ''}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the examples, the trace and the tasks (no backslashes inside) ── */
const PY_DATA = `x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]   # distance (km)
y = [18, 20, 24, 22, 30, 32, 35, 40, 42, 47]            # delivery time (min)`;
const PY_BEST = `def best_split_hist(G, H, lam):
    Gt, Ht = sum(G), sum(H)
    GL, HL = 0, 0
    best_gain, best_bin = 0, None
    for b in range(len(G) - 1):
        GL, HL = GL + G[b], HL + H[b]
        GR, HR = Gt - GL, Ht - HL
        gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - Gt**2 / (Ht + lam))
        if gain > best_gain:
            best_gain, best_bin = gain, b
    return best_bin, best_gain`;
const PY_LGB = `# for your own laptop, NOT run here:  pip install lightgbm
import lightgbm as lgb
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=200000, n_features=50, weights=[0.97], random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)

model = lgb.LGBMClassifier(
    n_estimators=500, learning_rate=0.05,
    num_leaves=31, max_depth=-1, min_child_samples=20,   # min_data_in_leaf
    max_bin=255,
    subsample=0.8, subsample_freq=1, colsample_bytree=0.8,
    reg_lambda=1.0)
# GOSS: data_sample_strategy="goss" (older versions: boosting_type="goss"), with top_rate=0.2, other_rate=0.1
model.fit(X_tr, y_tr, eval_set=[(X_te, y_te)],
          callbacks=[lgb.early_stopping(50)])
print(model.score(X_te, y_te))`;
const PY_HGB = `from sklearn.ensemble import HistGradientBoostingClassifier   # runs here (LightGBM-style)

model = HistGradientBoostingClassifier(
    max_iter=500, learning_rate=0.05,
    max_leaf_nodes=31, max_depth=None, min_samples_leaf=20,   # leaf-wise growth, like num_leaves
    max_bins=255, l2_regularization=1.0,
    early_stopping=True, random_state=0)
model.fit(X_tr, y_tr)
print(model.score(X_te, y_te))`;
const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- Real life first: a UPI fraud team in Bengaluru ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Five crore payments before tomorrow morning', b: `
    <p class="big">Kavya works in the fraud team of a UPI payments company in Bengaluru. Every night she must retrain a model on <b>5 crore payments</b> with <b>200 features</b> (amount, time, device, city, merchant type …) so that tomorrow's fraud is caught.</p>
    <ul class="pts">
      <li>In Topic 32 she learnt <b>gradient boosting</b> and <b>XGBoost</b>: trees added one by one, each split chosen by the gain ${T(R`\tfrac12\big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\big]`)}.</li>
      <li>To find one split, the exact method tries <b>every</b> threshold of <b>every</b> feature: about ${T(R`5\times10^7 \times 200 = 10^{10}`)} candidate splits for one node. Hundreds of trees with dozens of nodes each: the job does not finish by morning.</li>
      <li>Her senior says: "Don't look at every value. Put each feature into <b>255 buckets</b> once, add the gradients bucket by bucket, and try only 254 splits per feature. Grow the tree where the loss falls most. Use only the rows with big gradients. Pack the sparse one-hot columns together."</li>
    </ul>
    <div class="remember"><b>That is LightGBM</b> (Microsoft, Ke et al., 2017): the same gradient boosting as Topic 32, made light by four tricks: <b>histogram</b> split finding, <b>leaf-wise</b> tree growth, <b>GOSS</b> (keep the big-gradient rows) and <b>EFB</b> (bundle exclusive features). The paper reports training up to about 20 times faster with almost the same accuracy.</div>
    <p style="margin:12px 0 4px"><b>Where it is used:</b></p>
    <div class="uses"><div>💳 <b>UPI / card fraud</b>: crores of payments a day</div><div>🛵 <b>Food delivery</b>: predicting delivery time</div><div>🏦 <b>Bank loans</b>: credit scoring on lakhs of customers</div><div>🏆 <b>Kaggle</b>: a top choice for table data</div></div>`,
  tb: `
    <p class="big">Kavya Bengaluru-la oru UPI payments company-oda fraud team-la work pannuraanga. Naalaikku fraud-a pidikka, ovvoru raathiriyum <b>5 crore payments</b>, <b>200 features</b> (amount, time, device, city, merchant type …) vechu model-a thirumba train pannanum.</p>
    <ul class="pts">
      <li>Topic 32-la <b>gradient boosting</b>, <b>XGBoost</b> kathukittaanga: trees onnu onnaa add aagum, ovvoru split-um gain ${T(R`\tfrac12\big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\big]`)} vechu choose aagum.</li>
      <li>Oru split kandupidikka exact method <b>ella</b> feature-oda <b>ella</b> threshold-ayum try pannum: oru node-ku kittatthatta ${T(R`5\times10^7 \times 200 = 10^{10}`)} candidate splits. Nooru kanakkula trees, ovvonnulayum pala nodes: kaalaila varaikkum job mudiyaadhu.</li>
      <li>Avanga senior solraaru: "Ovvoru value-ayum paakkaadheenga. Ovvoru feature-ayum oru thadava <b>255 buckets</b>-la podunga, bucket bucket-aa gradients-a add pannunga, feature-ku 254 splits mattum try pannunga. Loss adhigamaa korayura idathula tree-a valarunga. Periya gradient rows-a mattum use pannunga. Sparse one-hot columns-a serthu pack pannunga."</li>
    </ul>
    <div class="remember"><b>Idhu dhaan LightGBM</b> (Microsoft, Ke et al., 2017): Topic 32-oda adhe gradient boosting, naalu tricks-aal "light" aakkapattadhu: <b>histogram</b> split finding, <b>leaf-wise</b> tree growth, <b>GOSS</b> (periya gradient rows-a vechukko), <b>EFB</b> (exclusive features-a bundle pannu). Paper-padi kittatthatta 20 madangu fast-aa train aagum, accuracy kittatthatta adhe.</div>
    <p style="margin:12px 0 4px"><b>Enga use aagudhu:</b></p>
    <div class="uses"><div>💳 <b>UPI / card fraud</b>: naalukku crores payments</div><div>🛵 <b>Food delivery</b>: delivery time predict panna</div><div>🏦 <b>Bank loans</b>: lakhs customers-ku credit scoring</div><div>🏆 <b>Kaggle</b>: table data-ku top choice</div></div>`,
  help: { say: 'Exact split finding looks at every value of every feature at every node, which is far too much work on crores of rows. LightGBM keeps the gain formula of XGBoost but cuts the work: fewer candidate splits (bins), fewer rows (GOSS), fewer features (EFB), and smarter tree growth (leaf-wise).',
    steps: [['Candidate thresholds for one feature with n rows (exact):', R`n - 1`], ['For 5 crore rows and 200 features, one node:', R`(5\times10^7 - 1)\times 200 \approx 10^{10}`], ['With 255 bins per feature:', R`254 \times 200 = 50\,800`], ['Ratio of candidate splits:', R`\frac{10^{10}}{50\,800} \approx 2\times10^{5}`]],
    answer: 'Bins turn about 10^10 candidate splits per node into about 50,800; the gradients still have to be added into the bins once per node, which GOSS and EFB make cheaper.',
    tg: { say: 'Exact split finding ovvoru node-layum ovvoru feature-oda ovvoru value-ayum paakkum; crores rows-la idhu romba adhigamaana velai. LightGBM XGBoost-oda gain formula-va vechukkum, aana velaiya korakkum: kammi candidate splits (bins), kammi rows (GOSS), kammi features (EFB), smart-aana tree growth (leaf-wise).',
      steps: ['n rows irukura oru feature-ku candidate thresholds (exact):', '5 crore rows, 200 features, oru node:', 'Feature-ku 255 bins-oda:', 'Candidate splits ratio:'],
      answer: 'Bins oru node-ku kittatthatta 10^10 candidate splits-a kittatthatta 50,800-aa korakkum; gradients-a bins-la add panra velai ovvoru node-kkum oru thadava irukku, adha GOSS, EFB cheap aakkum.' } },
  check: { q: 'What does LightGBM change compared with the gradient boosting of Topic 32?', opts: [['How fast the trees are built (bins, leaf-wise growth, GOSS, EFB); the gain formula stays the same', 'Trees evlo fast-aa build aagudhu (bins, leaf-wise, GOSS, EFB); gain formula adhe'], ['It replaces trees with neural networks', 'Trees-ku badhila neural networks'], ['It uses entropy instead of gradients', 'Gradients-ku badhila entropy use pannum']], ans: 0,
    why: 'LightGBM is still gradient boosting of trees with the second-order gain G²/(H+λ). Its four tricks only make finding the splits much cheaper.', hint: 'The "light" in LightGBM is about speed and memory.',
    tg: { q: 'Topic 32 gradient boosting-oda compare panna LightGBM enna maathudhu?', why: 'LightGBM innum trees-oda gradient boosting dhaan, second-order gain G²/(H+λ)-oda. Adhoda naalu tricks splits kandupidikkuradha romba cheap aakkum, avlo dhaan.', hint: 'LightGBM-la "light" speed, memory pathi.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`g_i = F(x_i) - y_i,\ h_i = 1`, 'g = [F0 - yi for yi in y]; h = [1] * n', 'gradient and hessian of ½(y − F)² for every row', 'ovvoru row-kkum ½(y − F)²-oda gradient, hessian'],
  ['#0f766e', R`\text{bin}(x) = \#\{e_j \le x\}`, 'while b < len(edges) and v >= edges[b]: b = b + 1', 'which bucket a value falls in (edges sorted)', 'oru value endha bucket-la vizhum (edges sorted)'],
  ['#d97706', R`G_b = \sum_{i \in b} g_i,\ H_b = \sum_{i \in b} h_i`, 'G[b] = G[b] + g[i]; H[b] = H[b] + h[i]', 'the histogram: add gradients bucket by bucket (one pass over the rows)', 'histogram: bucket bucket-aa gradients add (rows mela oru pass)'],
  ['#6d4bc2', R`G_L = \sum_{j \le b} G_j,\ G_R = G - G_L`, 'GL, HL = GL + G[b], HL + H[b]; GR, HR = Gt - GL, Ht - HL', 'running sums: left side grows one bin at a time, right = total − left', 'running sums: left side oru bin oru bin-aa valarum, right = total − left'],
  ['#c9403a', R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\Big]`, 'gain = 0.5 * (GL**2/(HL+lam) + GR**2/(HR+lam) - Gt**2/(Ht+lam))', 'the XGBoost gain of Topic 32, only k − 1 times per feature', 'Topic 32-oda XGBoost gain, feature-ku k − 1 thadava mattum'],
  ['#2e44b8', R`w^* = -\tfrac{G}{H+\lambda}`, 'w = -G_leaf / (H_leaf + lam)', 'value written in a leaf', 'leaf-la ezhudhura value'],
  ['#0f766e', R`\text{hist}(\text{sibling}) = \text{hist}(\text{parent}) - \text{hist}(\text{child})`, 'G_right = [p - c for p, c in zip(G_parent, G_left)]', 'histogram subtraction: the bigger child for free', 'histogram subtraction: periya child free-aa'],
  ['#d97706', R`\tilde G = \sum_{A} g_i + \tfrac{1-a}{b}\sum_{B} g_i`, 'G_est = g[top].sum() + (1 - a) / b * g[samp].sum()', 'GOSS: all big-gradient rows A, a few small ones B scaled up', 'GOSS: ella periya-gradient rows A, konjam chinna rows B scale up'],
  ['#6d4bc2', R`\arg\max_{\text{leaf}} \text{Gain}`, 'k = max(range(len(leaves)), key=lambda i: best[i])', 'leaf-wise growth: split the leaf with the largest gain next', 'leaf-wise growth: adhiga gain leaf-a adutha split pannu'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${esc2(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every piece of histogram boosting is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vayum adha kandupidikkura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why is this fast?</b> The only loop over the <b>rows</b> is the histogram line (add g and h into a bucket). Everything after it loops over the <b>k bins</b>, and k (at most 255) does not grow with the data. In real LightGBM the bin numbers are stored as one byte each (uint8), so the data is 4 to 8 times smaller in memory than floats.', '<b>Idhu yen fast?</b> <b>Rows</b> mela irukura ore loop histogram line (g, h-a bucket-la add pannuradhu). Adhukku appuram ellam <b>k bins</b> mela loop, k (maximum 255) data-oda valaraadhu. Real LightGBM-la bin numbers ovvonnum oru byte-aa (uint8) store aagum, so floats-a vida data memory-la 4 to 8 madangu chinnadhu.')}</div>`,
  help: { say: 'Histogram boosting is two passes: one pass over the rows to fill the buckets, then a short scan over the buckets with running sums to try every split.',
    formula: [[R`\text{cost} = O(n\,d) \text{ to fill} + O(k\,d) \text{ to scan}`, L2s('n rows, d features, k bins', 'n rows, d features, k bins')]],
    steps: [['Fill: every row adds its g and h to one bucket of each feature.', R`G_b \mathrel{+}= g_i,\ H_b \mathrel{+}= h_i`], ['Scan: the left side grows by one bucket at a time.', R`G_L^{(b)} = G_L^{(b-1)} + G_b`], ['The right side needs no loop: total minus left.', R`G_R = G - G_L,\ H_R = H - H_L`], ['Gain for each of the k − 1 splits; keep the largest.', R`\max_b \text{Gain}(b)`]],
    answer: 'One pass over n rows, then k − 1 gain evaluations per feature, instead of n − 1.',
    tg: { say: 'Histogram boosting rendu pass: rows mela oru pass buckets-a fill panna, appuram running sums-oda buckets mela oru chinna scan, ovvoru split-ayum try panna.',
      steps: ['Fill: ovvoru row-um adhoda g, h-a ovvoru feature-oda oru bucket-la add pannum.', 'Scan: left side oru thadavaikku oru bucket valarum.', 'Right side-ku loop venaam: total minus left.', 'k − 1 splits ovvonnukkum gain; periyadha vechukko.'],
      answer: 'n rows mela oru pass, appuram feature-ku n − 1-ku badhila k − 1 gain calculations.' } },
  check: { q: 'In the code, which loop runs over the rows (n)?', opts: ['<code>for b in range(len(G) - 1):</code>', '<code>for i in range(len(x)): G[bin_of(x[i])] += g[i]</code>', '<code>gain = 0.5 * (...)</code>'], ans: 1,
    why: 'Only filling the histogram touches every row. The split scan loops over the k − 1 bin boundaries.', hint: 'Which loop uses the index of a row, i?',
    tg: { q: 'Code-la endha loop rows (n) mela odudhu?', why: 'Histogram fill panradhu mattum dhaan ovvoru row-ayum thodum. Split scan k − 1 bin boundaries mela dhaan loop aagum.', hint: 'Endha loop row index i-a use pannudhu?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'Recap of Topic 32, and the new words of this topic', b: `
    <p class="big">Gradient boosting builds trees one after another. For tree t every row i gets a <b>gradient</b> ${T('g_i')} and a <b>hessian</b> ${T('h_i')} of the loss at the current prediction ${T('F(x_i)')}. A leaf with sums ${T('G, H')} gets the value ${T(R`w^* = -G/(H+\lambda)`)}, and a split is scored by the gain:</p>
    <div class="fbox">${T(R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{(G_L+G_R)^2}{H_L+H_R+\lambda}\Big] - \gamma`)}</div>
    <div class="glossary">
      <div><b>g, h</b>For squared loss ½(y − F)²: g = F − y (the error with a sign), h = 1. For log loss: g = p − y, h = p(1 − p).</div>
      <div><b>Bin (bucket)</b>A range of values of one feature, like 3 ≤ x &lt; 5 km. LightGBM uses at most 255 bins per feature (max_bin).</div>
      <div><b>Histogram</b>For each bin: G<sub>b</sub> = sum of g, H<sub>b</sub> = sum of h of the rows inside it.</div>
      <div><b>Leaf-wise growth</b>Always split the leaf (anywhere in the tree) with the largest gain. Also called best-first.</div>
      <div><b>Level-wise growth</b>Split every leaf of one depth before going deeper (XGBoost's default).</div>
      <div><b>num_leaves</b>The most leaves one tree may have (default 31): the main size control of LightGBM.</div>
      <div><b>GOSS</b>Gradient-based One-Side Sampling: keep the rows with big |g|, sample a few of the rest.</div>
      <div><b>EFB</b>Exclusive Feature Bundling: join sparse features that are never non-zero together into one feature.</div>
    </div>
    <div class="remember"><b>Our goal:</b> do each trick by hand on small numbers (10 deliveries for the histogram and GOSS, 12 points for tree growth), then code them in numpy and run the LightGBM-style model of scikit-learn.</div>`,
    tb: `
    <p class="big">Gradient boosting trees-a onnu pinnaadi onnaa build pannum. Tree t-ku ovvoru row i-kkum ippo irukura prediction ${T('F(x_i)')}-la loss-oda <b>gradient</b> ${T('g_i')}, <b>hessian</b> ${T('h_i')} kidaikkum. Sums ${T('G, H')} irukura leaf-ku value ${T(R`w^* = -G/(H+\lambda)`)}; split-a gain vechu score pannrom:</p>
    <div class="fbox">${T(R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{(G_L+G_R)^2}{H_L+H_R+\lambda}\Big] - \gamma`)}</div>
    <div class="glossary">
      <div><b>g, h</b>Squared loss ½(y − F)²-ku: g = F − y (sign-oda error), h = 1. Log loss-ku: g = p − y, h = p(1 − p).</div>
      <div><b>Bin (bucket)</b>Oru feature-oda values range, 3 ≤ x &lt; 5 km maadhiri. LightGBM feature-ku maximum 255 bins (max_bin).</div>
      <div><b>Histogram</b>Ovvoru bin-kkum: G<sub>b</sub> = ulla irukura rows-oda g sum, H<sub>b</sub> = h sum.</div>
      <div><b>Leaf-wise growth</b>Tree-la enga irundhaalum, adhiga gain irukura leaf-a eppovum split pannu. Best-first nu-um solluvaanga.</div>
      <div><b>Level-wise growth</b>Aazhama pogaradhukku munnaadi oru depth-oda ella leaves-ayum split pannu (XGBoost default).</div>
      <div><b>num_leaves</b>Oru tree-la irukka koodiya maximum leaves (default 31): LightGBM-oda main size control.</div>
      <div><b>GOSS</b>Gradient-based One-Side Sampling: periya |g| rows-a vechukko, meedhila konjam sample pannu.</div>
      <div><b>EFB</b>Exclusive Feature Bundling: serndhu non-zero aagave aagaadha sparse features-a oru feature-aa join pannu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> ovvoru trick-ayum chinna numbers-la kaila pannuvom (histogram, GOSS-ku 10 deliveries, tree growth-ku 12 points), appuram numpy-la code panni, scikit-learn-oda LightGBM-style model-a run pannuvom.</div>`,
    help: { say: 'Everything in LightGBM is built from the gradients g and hessians h of Topic 32. For squared loss they are very simple: g is the prediction minus the target and h is 1, so G is a sum of errors and H is just a count of rows.',
      words: [['Gradient g', L2s('slope of the loss with respect to the prediction; tells which way and how much to move', 'prediction-ku ethira loss-oda slope; endha pakkam, evlo nagaranum nu sollum')], ['Hessian h', L2s('second derivative of the loss; how curved it is', 'loss-oda second derivative; evlo valaivu')], ['λ (lambda)', L2s('L2 penalty on leaf values; shrinks them toward 0', 'leaf values mela L2 penalty; avangala 0 pakkam suruakkum')], ['γ (gamma)', L2s('minimum gain needed to make a split (min_gain_to_split)', 'split panna vendiya minimum gain (min_gain_to_split)')]],
      symbols: [[T('g_i'), L2s('gradient of row i', 'row i-oda gradient'), 'F − y'], [T('h_i'), L2s('hessian of row i', 'row i-oda hessian'), '1'], [T('G, H'), L2s('sums of g and h in a node', 'oru node-la g, h sums'), ''], [T(R`w^*`), L2s('best leaf value', 'best leaf value'), R`-G/(H+\lambda)`]],
      steps: [['Squared loss of one row:', R`\ell = \tfrac12 (y - F)^2`], ['Gradient (derivative with respect to F):', R`g = \frac{\partial \ell}{\partial F} = F - y`], ['Hessian (second derivative):', R`h = \frac{\partial^2 \ell}{\partial F^2} = 1`], ['So in a node with n rows:', R`H = n,\quad w^* = -\frac{G}{n+\lambda}`], ['Order 1 of our data: F₀ = 31, y = 18:', R`g_1 = 31 - 18 = 13`]],
      answer: 'For squared loss g = F − y and h = 1; our first delivery has g = 13.',
      tg: { say: 'LightGBM-la ellame Topic 32-oda gradients g, hessians h-la irundhu dhaan. Squared loss-ku avanga romba simple: g = prediction minus target, h = 1, so G = errors sum, H = rows ennikkai mattum.',
        steps: ['Oru row-oda squared loss:', 'Gradient (F-ku ethira derivative):', 'Hessian (second derivative):', 'So n rows irukura node-la:', 'Namma data-oda order 1: F₀ = 31, y = 18:'],
        answer: 'Squared loss-ku g = F − y, h = 1; namma first delivery-ku g = 13.' } },
    check: { q: 'A delivery took y = 40 minutes and the current prediction is F = 31. With squared loss, what is g?', opts: ['9', '−9', '40'], ans: 1,
      why: 'g = F − y = 31 − 40 = −9. A negative gradient means the prediction is too small, so the leaf value −G/(H+λ) will be positive (push the prediction up).', hint: 'g = F − y, not y − F.',
      tg: { q: 'Oru delivery y = 40 nimisham aachu, ippo prediction F = 31. Squared loss-la g enna?', why: 'g = F − y = 31 − 40 = −9. Negative gradient na prediction romba chinnadhu, so leaf value −G/(H+λ) positive aagum (prediction-a mela thallum).', hint: 'g = F − y, y − F illa.' } } },

  { k: 'The problem', t: 'Why plain gradient boosting is slow on big data', b: `
    <p>To split one node, the <b>exact greedy</b> method of Topic 32 must, for every feature, walk through the rows <b>in sorted order</b> of that feature and evaluate the gain at every threshold between two neighbouring values.</p>
    <table class="t"><tr><th>Step</th><th>Exact (pre-sorted)</th><th>Histogram (LightGBM)</th></tr>
      <tr><td>Preparation, once</td><td>sort every feature: ${T(R`O(d\, n \log n)`)}, keep the order for every node</td><td>find k − 1 bin edges per feature, store each value as a 1-byte bin number</td></tr>
      <tr><td>Per node: gather g, h</td><td>visit rows in sorted order: ${T(R`O(n\,d)`)}, jumping around in memory</td><td>one pass adding g, h into k buckets: ${T(R`O(n\,d)`)}, cache-friendly; only for the <b>smaller</b> child (subtraction trick)</td></tr>
      <tr><td>Per node: candidate splits</td><td>${T(R`(n-1)\,d`)}</td><td>${T(R`(k-1)\,d`)}</td></tr>
      <tr><td>Memory per value</td><td>4–8 bytes (float) + sorted index</td><td>1 byte (k ≤ 256)</td></tr></table>
    <p><b>Example.</b> n = 5 crore rows, d = 200 features, k = 255: exact tries ${T(R`(5\times10^7 - 1)\times 200 \approx 10^{10}`)} splits per node, the histogram tries ${T(R`254 \times 200 = 50\,800`)}.</p>
    <div class="remember">Two kinds of work remain even with bins: touching every row (n) and every feature (d). <b>GOSS</b> reduces n, <b>EFB</b> reduces d, and the <b>subtraction trick</b> halves the histogram work. Leaf-wise growth gets lower loss from the same number of leaves.</div>`,
    tb: `
    <p>Oru node-a split panna, Topic 32-oda <b>exact greedy</b> method ovvoru feature-kkum, andha feature-oda <b>sorted order</b>-la rows-a nadandhu, pakkathu pakkathu values naduvula irukura ovvoru threshold-layum gain kandupidikkanum.</p>
    <table class="t"><tr><th>Step</th><th>Exact (pre-sorted)</th><th>Histogram (LightGBM)</th></tr>
      <tr><td>Preparation, oru thadava</td><td>ovvoru feature-ayum sort: ${T(R`O(d\, n \log n)`)}, ovvoru node-kkum order-a vechukko</td><td>feature-ku k − 1 bin edges kandupidi, ovvoru value-ayum 1-byte bin number-aa store pannu</td></tr>
      <tr><td>Node-ku: g, h serkka</td><td>sorted order-la rows-a visit: ${T(R`O(n\,d)`)}, memory-la ingum angum kudhikkum</td><td>k buckets-la g, h add panra oru pass: ${T(R`O(n\,d)`)}, cache-friendly; <b>chinna</b> child-ku mattum (subtraction trick)</td></tr>
      <tr><td>Node-ku: candidate splits</td><td>${T(R`(n-1)\,d`)}</td><td>${T(R`(k-1)\,d`)}</td></tr>
      <tr><td>Value-ku memory</td><td>4–8 bytes (float) + sorted index</td><td>1 byte (k ≤ 256)</td></tr></table>
    <p><b>Udhaaranam.</b> n = 5 crore rows, d = 200 features, k = 255: exact node-ku ${T(R`(5\times10^7 - 1)\times 200 \approx 10^{10}`)} splits try pannum, histogram ${T(R`254 \times 200 = 50\,800`)}.</p>
    <div class="remember">Bins irundhaalum rendu velai meedhi irukku: ovvoru row-ayum (n), ovvoru feature-ayum (d) thoduradhu. <b>GOSS</b> n-a korakkum, <b>EFB</b> d-a korakkum, <b>subtraction trick</b> histogram velaiya paadhi aakkum. Leaf-wise growth adhe number of leaves-la kammi loss kudukkum.</div>`,
    help: { say: 'The exact method is accurate but its cost grows with the number of rows at every node. Bins make the number of candidate splits a small constant (k − 1 per feature), and storing bins in one byte makes the data small and fast to read.',
      steps: [['Exact candidate splits per node:', R`(n-1)\,d`], ['Our 10 deliveries, 1 feature:', R`(10-1)\times 1 = 9`], ['Histogram with 4 bins:', R`(4-1)\times 1 = 3`], ['5 crore rows, 200 features, 255 bins:', R`\frac{(5\times10^7-1)\times200}{254\times200} \approx 1.97\times10^{5}`], ['Memory: float64 (8 bytes) vs uint8 bin (1 byte):', R`8 \text{ times smaller}`]],
      answer: 'Candidate splits drop from (n − 1)d to (k − 1)d; on 5 crore rows that is about 2 lakh times fewer.',
      tg: { say: 'Exact method accurate, aana adhoda cost ovvoru node-layum rows ennikkai-oda valarum. Bins candidate splits-a oru chinna constant-aa (feature-ku k − 1) aakkum; bins-a oru byte-la store panna data chinnadha, padikka fast-aa irukkum.',
        steps: ['Node-ku exact candidate splits:', 'Namma 10 deliveries, 1 feature:', '4 bins-oda histogram:', '5 crore rows, 200 features, 255 bins:', 'Memory: float64 (8 bytes) vs uint8 bin (1 byte):'],
        answer: 'Candidate splits (n − 1)d-la irundhu (k − 1)d-ku korayum; 5 crore rows-la kittatthatta 2 lakh madangu kammi.' } },
    check: { q: 'A feature has 1,00,000 rows. With max_bin = 255, how many candidate thresholds does the histogram method try for this feature at one node?', opts: ['99,999', '254', '255'], ans: 1,
      why: 'k bins have k − 1 boundaries between them, so 255 bins give 254 candidate splits, whatever the number of rows.', hint: 'Splits go between bins.',
      tg: { q: 'Oru feature-la 1,00,000 rows. max_bin = 255-la, oru node-la histogram method indha feature-ku evlo candidate thresholds try pannum?', why: 'k bins-ku naduvula k − 1 boundaries, so 255 bins 254 candidate splits kudukkum, rows evlo irundhaalum.', hint: 'Splits bins naduvula dhaan.' } } },

  { k: 'New word', t: 'Histogram split finding: add gradients bucket by bucket', b: `
    ${wordBox('Histogram (binned) split finding', 'Instead of looking at each value, first drop every value into a bucket (bin). Add up the gradients in each bucket. Then try splits only at the bucket boundaries.', `Bin edges ${T(R`e_1 < e_2 < \dots < e_{k-1}`)}; ${T(R`G_b = \sum_{i:\,\text{bin}(x_i)=b} g_i`)}, ${T(R`H_b = \sum_{i:\,\text{bin}(x_i)=b} h_i`)}; split after bin ${T('b')}: ${T(R`G_L = \sum_{j \le b} G_j`)}.`, 'LightGBM (and XGBoost hist, sklearn HistGradientBoosting) find splits this way. max_bin (default 255) is the number of buckets per feature; the edges are chosen so that the buckets hold roughly equal numbers of rows.', { plain: 'Ovvoru value-ayum paakkuradhukku badhila, modhalla ovvoru value-ayum oru bucket (bin)-la podunga. Ovvoru bucket-layum gradients-a add pannunga. Appuram bucket boundaries-la mattum splits try pannunga.', ml: 'LightGBM (XGBoost hist, sklearn HistGradientBoosting-um) indha maadhiri dhaan splits kandupidikkum. max_bin (default 255) = feature-ku buckets ennikkai; buckets-la kittatthatta equal rows irukka maadhiri edges choose aagum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 10 deliveries falling into 4 bins, and the bin totals G and H. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 10 deliveries 4 bins-la vizhuradhu, bin totals G, H. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="histbuild"></div>`,
    help: { say: 'A histogram is just a table of totals: for each bucket, the sum of the gradients and the sum of the hessians of the rows inside it. Once we have it, the rows are not needed any more to find the best split.',
      words: [['Bin edges', L2s('the cut points between buckets; a value equal to an edge goes to the right bucket', 'buckets naduvula irukura cut points; edge-ku equal value right bucket-ku pogum')], ['Quantile bins', L2s('edges chosen so every bucket has about the same number of rows', 'ovvoru bucket-layum kittatthatta same rows irukka maadhiri edges')]],
      formula: [[R`G_b = \sum_{i \in b} g_i,\qquad H_b = \sum_{i \in b} h_i`, L2s('one histogram per feature per node', 'node-ku, feature-ku oru histogram')]],
      steps: [['Bins of x (km) with edges 3, 5, 7.5:', R`[0,3),\ [3,5),\ [5,7.5),\ [7.5,10)`], ['Bin 1 holds orders 1, 2:', R`G_1 = 13 + 11 = 24,\ H_1 = 2`], ['Bin 2 holds orders 3, 4, 5:', R`G_2 = 7 + 9 + 1 = 17,\ H_2 = 3`], ['Bin 3 holds orders 6, 7, 8:', R`G_3 = -1 - 4 - 9 = -14,\ H_3 = 3`], ['Bin 4 holds orders 9, 10:', R`G_4 = -11 - 16 = -27,\ H_4 = 2`], ['Check: the totals equal the sums over all rows.', R`24 + 17 - 14 - 27 = 0 = G,\quad H = 10`]],
      answer: 'Histogram: G = (24, 17, −14, −27), H = (2, 3, 3, 2).',
      tg: { say: 'Histogram oru totals table dhaan: ovvoru bucket-kkum, ulla irukura rows-oda gradients sum, hessians sum. Adhu kidaichaa, best split kandupidikka rows thevaiye illa.',
        steps: ['Edges 3, 5, 7.5-oda x (km) bins:', 'Bin 1-la orders 1, 2:', 'Bin 2-la orders 3, 4, 5:', 'Bin 3-la orders 6, 7, 8:', 'Bin 4-la orders 9, 10:', 'Check: totals ella rows sum-kku equal.'],
        answer: 'Histogram: G = (24, 17, −14, −27), H = (2, 3, 3, 2).' } } },

  { k: 'Worked example', t: 'By hand: the best split from the histogram', b: `
    <p>10 deliveries in Chennai, F₀ = mean(y) = 31, squared loss (g = F₀ − y, h = 1), λ = 1, γ = 0.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div><div>${HIST_TABLE(true)}</div></div>
    <p style="margin-top:8px">${T(R`G = 0,\ H = 10 \Rightarrow \tfrac{G^2}{H+\lambda} = 0`)}. Now scan the 3 boundaries, the left side growing one bin at a time:</p>
    ${SCAN_TABLE(true)}
    <div class="remember"><b>Best split: x &lt; 5 km</b> with gain 280.17. Leaf values: left ${T(R`w = -\tfrac{41}{5+1} = -6.83`)} (short trips: predict 31 − 6.83 = 24.17 min), right ${T(R`w = -\tfrac{-41}{5+1} = +6.83`)} (37.83 min).</div>`,
    tb: `
    <p>Chennai-la 10 deliveries, F₀ = mean(y) = 31, squared loss (g = F₀ − y, h = 1), λ = 1, γ = 0.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div><div>${HIST_TABLE(false)}</div></div>
    <p style="margin-top:8px">${T(R`G = 0,\ H = 10 \Rightarrow \tfrac{G^2}{H+\lambda} = 0`)}. Ippo 3 boundaries-a scan pannunga, left side oru oru bin-aa valarum:</p>
    ${SCAN_TABLE(false)}
    <div class="remember"><b>Best split: x &lt; 5 km</b>, gain 280.17. Leaf values: left ${T(R`w = -\tfrac{41}{5+1} = -6.83`)} (chinna trips: 31 − 6.83 = 24.17 min predict), right ${T(R`w = -\tfrac{-41}{5+1} = +6.83`)} (37.83 min).</div>`,
    derive: { title: 'Where the gain comes from (recap of Topic 32)', steps: [
      ['Second-order Taylor expansion of the loss when a leaf adds w to the prediction of its rows:', R`\sum_{i \in \text{leaf}} \ell(y_i, F_i + w) \approx \text{const} + \sum_i \big(g_i w + \tfrac12 h_i w^2\big)`],
      ['Add the L2 penalty and collect the sums G and H:', R`\text{obj}(w) = G\,w + \tfrac12 (H + \lambda)\, w^2`],
      ['Set the derivative to zero:', R`G + (H+\lambda)\,w = 0 \Rightarrow w^* = -\frac{G}{H+\lambda}`],
      ['Put it back: the best objective of a leaf:', R`\text{obj}^* = -\tfrac12 \frac{G^2}{H+\lambda}`],
      ['Gain = objective before − objective after (two leaves), minus γ for the new leaf:', R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\Big] - \gamma`],
      ['The histogram only changes <b>where</b> G_L and H_L come from: sums of whole bins.', R`G_L = \sum_{j \le b} G_j,\ H_L = \sum_{j \le b} H_j`]],
      tg: { title: 'Gain enga irundhu varudhu (Topic 32 recap)', steps: [
        'Oru leaf adhoda rows-oda prediction-la w add pannum bodhu loss-oda second-order Taylor expansion:',
        'L2 penalty serthu, sums G, H-a collect pannunga:',
        'Derivative-a zero aakkunga:',
        'Thirumba podunga: oru leaf-oda best objective:',
        'Gain = munnaadi objective − appuram objective (rendu leaves), pudhu leaf-ku γ kazhichu:',
        'Histogram G_L, H_L <b>enga irundhu</b> varudhu nu mattum maathum: muzhu bins-oda sums.'] } },
    help: { say: 'With the histogram ready, finding the split is a tiny calculation: move the boundary one bin at a time, keep running sums for the left, get the right by subtracting from the total, and compute the gain.',
      symbols: [[T('G_L, H_L'), L2s('sums of the bins on the left', 'left bins-oda sums'), '41, 5'], [T('G_R, H_R'), L2s('total minus left', 'total minus left'), '−41, 5'], [T(R`\lambda`), L2s('L2 penalty', 'L2 penalty'), '1']],
      steps: [['Split after bin 1:', R`\tfrac12\Big[\tfrac{24^2}{3} + \tfrac{(-24)^2}{9} - 0\Big] = \tfrac12[192 + 64] = 128`], ['Split after bin 2:', R`\tfrac12\Big[\tfrac{41^2}{6} + \tfrac{(-41)^2}{6}\Big] = \tfrac12[280.17 + 280.17] = 280.17`], ['Split after bin 3:', R`\tfrac12\Big[\tfrac{27^2}{9} + \tfrac{(-27)^2}{3}\Big] = \tfrac12[81 + 243] = 162`], ['Largest gain:', R`\max(128,\ 280.17,\ 162) = 280.17 \Rightarrow x < 5`], ['Leaf values:', R`w_L = -\tfrac{41}{6} = -6.83,\quad w_R = +6.83`]],
      answer: 'Best split x < 5 km, gain 280.17; leaf values −6.83 and +6.83.',
      tg: { say: 'Histogram ready aanaa, split kandupidikkuradhu oru chinna kanakku: boundary-a oru oru bin-aa nagatthunga, left-ku running sums vechukkonga, total-la irundhu kazhichu right-a edunga, gain kandupidinga.',
        steps: ['Bin 1-ku appuram split:', 'Bin 2-ku appuram split:', 'Bin 3-ku appuram split:', 'Periya gain:', 'Leaf values:'],
        answer: 'Best split x < 5 km, gain 280.17; leaf values −6.83, +6.83.' } },
    check: { q: 'For the split after bin 1, G_L = 24 and H_L = 2. With λ = 1, what is G_L² / (H_L + λ)?', opts: ['288', '192', '576'], ans: 1,
      why: '24² = 576, and H_L + λ = 2 + 1 = 3, so 576 / 3 = 192. Forgetting λ gives 288.', hint: 'Add λ to H_L before dividing.',
      tg: { q: 'Bin 1-ku appuram split-ku G_L = 24, H_L = 2. λ = 1-la G_L² / (H_L + λ) enna?', why: '24² = 576, H_L + λ = 2 + 1 = 3, so 576 / 3 = 192. λ marandhaa 288 varum.', hint: 'Divide panradhukku munnaadi H_L-oda λ add pannunga.' } } },

  { k: 'Exact vs histogram', t: 'Do the bins lose accuracy?', b: `
    <p>The exact method tries all 9 thresholds between neighbouring distances:</p>
    <table class="t mini"><tr><th>threshold</th>${EXACT.map(e => `<th>${f2(e.thr)}</th>`).join('')}</tr><tr><td>G<sub>L</sub></td>${EXACT.map(e => `<td>${e.GL}</td>`).join('')}</tr><tr><td>gain</td>${EXACT.map(e => `<td${Math.abs(e.gain - SCAN.best.gain) < 1e-6 ? ' style="background:#e6f4f1"' : ''}>${f2(e.gain)}</td>`).join('')}</tr></table>
    <p>The exact best is the threshold 4.7 (between 4.4 and 5.0) with gain 280.17: <b>the same split</b> the histogram found with only 3 tries. The bin edges 3, 5 and 7.5 happen to sit at thresholds 2.8, 4.7 and 7.75 of the exact list.</p>
    <table class="t"><tr><th></th><th>Exact</th><th>Histogram (4 bins)</th></tr><tr><td>candidate splits</td><td>9</td><td>3</td></tr><tr><td>best gain</td><td>280.17</td><td>280.17</td></tr><tr><td>if the best threshold were inside a bin</td><td>found</td><td>missed: the nearest edge is used, a slightly smaller gain</td></tr></table>
    <div class="remember"><b>In practice</b> with 255 quantile bins the loss in gain is tiny, and because a tree is only one of hundreds in the ensemble, a slightly rough split hardly changes the final accuracy. Coarse bins even act as <b>regularisation</b>: the model cannot chase tiny differences in a feature.</div>`,
    tb: `
    <p>Exact method pakkathu pakkathu distances naduvula irukura 9 thresholds-ayum try pannum:</p>
    <table class="t mini"><tr><th>threshold</th>${EXACT.map(e => `<th>${f2(e.thr)}</th>`).join('')}</tr><tr><td>G<sub>L</sub></td>${EXACT.map(e => `<td>${e.GL}</td>`).join('')}</tr><tr><td>gain</td>${EXACT.map(e => `<td${Math.abs(e.gain - SCAN.best.gain) < 1e-6 ? ' style="background:#e6f4f1"' : ''}>${f2(e.gain)}</td>`).join('')}</tr></table>
    <p>Exact best threshold 4.7 (4.4, 5.0 naduvula), gain 280.17: histogram 3 tries-la kandupidicha <b>adhe split</b>. Bin edges 3, 5, 7.5 exact list-oda thresholds 2.8, 4.7, 7.75 idathula dhaan irukku.</p>
    <table class="t"><tr><th></th><th>Exact</th><th>Histogram (4 bins)</th></tr><tr><td>candidate splits</td><td>9</td><td>3</td></tr><tr><td>best gain</td><td>280.17</td><td>280.17</td></tr><tr><td>best threshold oru bin-kulla irundhaa</td><td>kidaikkum</td><td>miss aagum: pakkathu edge use aagum, konjam kammi gain</td></tr></table>
    <div class="remember"><b>Practice-la</b> 255 quantile bins-oda gain loss romba chinnadhu; ensemble-la nooru trees-la idhu onnu dhaan, so konjam rough split final accuracy-a kittatthatta maathaadhu. Coarse bins <b>regularisation</b>-aavum work aagum: feature-la romba chinna vithyaasangala model thurathaadhu.</div>`,
    help: { say: 'Bins can only miss the best split if the best threshold lies strictly inside a bin. Here it lies exactly on an edge, so nothing is lost. With 255 quantile bins the edges are so close together that the nearest edge is almost as good.',
      steps: [['Exact gains at the 9 thresholds:', R`50.7,\ 128,\ 180.19,\ 274.29,\ \mathbf{280.17},\ 274.29,\ 243,\ 162,\ 76.8`], ['Histogram gains at the 3 edges (thresholds 2.8, 4.7, 7.75):', R`128,\ \mathbf{280.17},\ 162`], ['Both pick the same threshold:', R`x < 4.7 \ (\text{exact}) \equiv x < 5 \ (\text{bins})`], ['If the edges were 3, 4, 7.5 instead, the bin split at x < 4 would give:', R`\text{gain}(4.1) = 274.29 < 280.17`]],
      answer: 'Same best split (gain 280.17) from 3 tries instead of 9; a missed split only costs a little gain.',
      tg: { say: 'Best threshold oru bin-kulla irundhaa mattum dhaan bins best split-a miss pannum. Inga adhu sariyaa oru edge-la irukku, so edhuvum nashtam illa. 255 quantile bins-la edges romba pakkathula irukkum, so pakkathu edge kittatthatta adhe alavu nalladhu.',
        steps: ['9 thresholds-la exact gains:', '3 edges-la histogram gains (thresholds 2.8, 4.7, 7.75):', 'Rendum adhe threshold-a choose pannum:', 'Edges 3, 4, 7.5-aa irundhaa, x < 4 bin split kudukkuradhu:'],
        answer: 'Adhe best split (gain 280.17), 9-ku badhila 3 tries-la; miss aana split konjam gain mattum nashtam.' } },
    check: { q: 'When can the histogram method miss the exact best split?', opts: [['When the best threshold lies inside a bin, not on an edge', 'Best threshold edge-la illaama oru bin-kulla irundhaa'], ['Always: it never finds the exact best', 'Eppovum: exact best kidaikkave kidaikkaadhu'], ['Only when λ = 0', 'λ = 0-na mattum']], ans: 0,
      why: 'Histogram splits can only be placed at bin edges. If the exact best threshold coincides with an edge (as here at 4.7 ≡ 5), nothing is lost.', hint: 'Where can a histogram split be placed?',
      tg: { q: 'Histogram method exact best split-a eppo miss pannum?', why: 'Histogram splits bin edges-la mattum dhaan vekka mudiyum. Exact best threshold oru edge-oda match aanaa (inga 4.7 ≡ 5 maadhiri) edhuvum nashtam illa.', hint: 'Histogram split-a enga vekkalaam?' } } },

  { k: 'Speed trick', t: 'Histogram subtraction: the second child for free', b: `
    <p>After the split x &lt; 5, both children need a histogram of <b>every</b> feature for their own next split. Take the second feature <b>items in the order</b> (bins {1–2}, {3}, {4–5}). Every row of the parent is in exactly one child, so bin by bin:</p>
    <div class="fbox">${T(R`\text{hist}(\text{right}) = \text{hist}(\text{parent}) - \text{hist}(\text{left})`)}</div>
    <table class="t"><tr><th>items bin</th><th>parent G, H</th><th>left child (x &lt; 5) G, H <i>scanned</i></th><th>right child = parent − left</th><th>check: scan right directly</th></tr>
      ${P_HIST.G.map((G, j) => `<tr><td>${['1–2', '3', '4–5'][j]}</td><td>${G}, ${P_HIST.H[j]}</td><td>${L_HIST.G[j]}, ${L_HIST.H[j]}</td><td><b>${G} − ${L_HIST.G[j]} = ${R_HIST.G[j]}</b>, ${P_HIST.H[j]} − ${L_HIST.H[j]} = ${R_HIST.H[j]}</td><td>${R_HIST.G[j]}, ${R_HIST.H[j]} ✓</td></tr>`).join('')}</table>
    <ul class="pts"><li>The parent's histogram was already built. LightGBM scans only the <b>smaller</b> child (fewer rows) and gets the bigger one by k subtractions per feature.</li>
      <li>Cost for the children: ${T(R`\min(n_L, n_R)\cdot d + k\,d`)} instead of ${T(R`n\,d`)}: at most half the row work.</li></ul>`,
    tb: `
    <p>x &lt; 5 split-ku appuram, rendu children-kkum avanga adutha split-ku <b>ovvoru</b> feature-oda histogram venum. Rendaavadhu feature <b>order-la items</b> edunga (bins {1–2}, {3}, {4–5}). Parent-oda ovvoru row-um sariyaa oru child-la dhaan irukkum, so bin by bin:</p>
    <div class="fbox">${T(R`\text{hist}(\text{right}) = \text{hist}(\text{parent}) - \text{hist}(\text{left})`)}</div>
    <table class="t"><tr><th>items bin</th><th>parent G, H</th><th>left child (x &lt; 5) G, H <i>scan panni</i></th><th>right child = parent − left</th><th>check: right-a direct-aa scan</th></tr>
      ${P_HIST.G.map((G, j) => `<tr><td>${['1–2', '3', '4–5'][j]}</td><td>${G}, ${P_HIST.H[j]}</td><td>${L_HIST.G[j]}, ${L_HIST.H[j]}</td><td><b>${G} − ${L_HIST.G[j]} = ${R_HIST.G[j]}</b>, ${P_HIST.H[j]} − ${L_HIST.H[j]} = ${R_HIST.H[j]}</td><td>${R_HIST.G[j]}, ${R_HIST.H[j]} ✓</td></tr>`).join('')}</table>
    <ul class="pts"><li>Parent histogram already katti aachu. LightGBM <b>chinna</b> child-a (kammi rows) mattum scan panni, periya child-a feature-ku k subtractions-la edukkum.</li>
      <li>Children-ku cost: ${T(R`n\,d`)}-ku badhila ${T(R`\min(n_L, n_R)\cdot d + k\,d`)}: row velai maximum paadhi.</li></ul>`,
    help: { say: 'The parent histogram is the sum of the two children histograms, because each row is in exactly one child. So once one child is counted, the other is just parent minus child, done bin by bin.',
      formula: [[R`G^{R}_b = G^{P}_b - G^{L}_b,\quad H^{R}_b = H^{P}_b - H^{L}_b`, L2s('for every bin b of every feature', 'ovvoru feature-oda ovvoru bin b-kkum')]],
      steps: [['Parent histogram of items (all 10 rows):', R`G^P = (29, -8, -21),\ H^P = (4, 2, 4)`], ['Left child (orders 1–5) scanned:', R`G^L = (33, 1, 7),\ H^L = (3, 1, 1)`], ['Subtract bin by bin:', R`G^R = (29-33,\ -8-1,\ -21-7) = (-4, -9, -28)`], ['Hessians:', R`H^R = (4-3,\ 2-1,\ 4-1) = (1, 1, 3)`], ['Work saved: scan 5 rows, not 10; plus 3 subtractions.', R`5 + 3 \ \text{vs}\ 10`]],
      answer: 'Right child histogram G = (−4, −9, −28), H = (1, 1, 3) without scanning its rows.',
      tg: { say: 'Parent histogram = rendu children histograms-oda sum, yenna ovvoru row-um sariyaa oru child-la dhaan. So oru child count aanaa, innonnu parent minus child dhaan, bin by bin.',
        steps: ['Items-oda parent histogram (ella 10 rows):', 'Left child (orders 1–5) scan:', 'Bin by bin kazhinga:', 'Hessians:', 'Save aana velai: 10 illa, 5 rows scan; kooda 3 subtractions.'],
        answer: 'Right child histogram G = (−4, −9, −28), H = (1, 1, 3), adhoda rows-a scan pannaame.' } },
    check: { q: 'A parent bin has G = 50, H = 20. The smaller child has G = 12, H = 6 in that bin. What does the bigger child have?', opts: ['G = 62, H = 26', 'G = 38, H = 14', 'G = 12, H = 6'], ans: 1,
      why: 'Sibling = parent − child: 50 − 12 = 38 and 20 − 6 = 14.', hint: 'Every row of the parent is in exactly one child.',
      tg: { q: 'Oru parent bin-la G = 50, H = 20. Chinna child-ku andha bin-la G = 12, H = 6. Periya child-ku enna?', why: 'Sibling = parent − child: 50 − 12 = 38, 20 − 6 = 14.', hint: 'Parent-oda ovvoru row-um sariyaa oru child-la.' } } },

  { k: 'New word', t: 'Leaf-wise (best-first) vs level-wise (depth-wise) growth', b: `
    ${wordBox('Leaf-wise growth', 'Do not grow the tree floor by floor. Look at all the current leaves, wherever they are, and split the one whose split lowers the loss the most. Repeat until the tree has num_leaves leaves.', `Next split ${T(R`= \arg\max_{\ell \in \text{leaves}} \text{Gain}(\ell)`)}; stop when ${T(R`|\text{leaves}| = \text{num\_leaves}`)} or no gain ${T(R`> \gamma`)}. Level-wise splits every leaf at depth ${T('d')} before depth ${T('d+1')}.`, 'LightGBM grows leaf-wise (num_leaves = 31 by default); sklearn HistGradientBoosting also grows best-first (max_leaf_nodes). XGBoost grows level-wise by default (grow_policy="depthwise"; "lossguide" is its leaf-wise option).', { plain: 'Tree-a maadi maadi-aa valarkkaadheenga. Ippo irukura ella leaves-ayum (enga irundhaalum) paarunga; loss-a adhigamaa korakkura split irukura leaf-a split pannunga. Tree-la num_leaves leaves varum varaikkum repeat.', ml: 'LightGBM leaf-wise-aa valarum (default num_leaves = 31); sklearn HistGradientBoosting-um best-first (max_leaf_nodes). XGBoost default-aa level-wise (grow_policy="depthwise"; "lossguide" adhoda leaf-wise option).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('12 points, x = 1 … 12 (λ = 0, so a gain is half the drop in squared error SSE). <b>Left tree:</b> leaf-wise. <b>Right tree:</b> level-wise. The amber leaf was just made. Watch the SSE after the same number of leaves.', '12 points, x = 1 … 12 (λ = 0, so gain = squared error SSE drop-oda paadhi). <b>Left tree:</b> leaf-wise. <b>Right tree:</b> level-wise. Amber leaf ippo dhaan vandhuchu. Adhe number of leaves-la SSE-a paarunga.')}</p>
    <div class="anim" data-anim="growth"></div>`,
    help: { say: 'Both methods use the same gain to choose a split inside a leaf. They differ only in which leaf they split next. Level-wise splits every leaf of a level, even leaves where almost nothing is gained. Leaf-wise spends each new leaf where it helps most.',
      words: [['Best-first', L2s('always expand the most promising node first', 'eppovum adhiga nambikkai irukura node-a modhalla expand pannu')], ['SSE', L2s('sum of squared errors: Σ (y − leaf mean)²', 'squared errors sum: Σ (y − leaf mean)²')]],
      steps: [['Root (12 points, mean 61.17):', R`\text{SSE} = 12533.67`], ['Split 1, x < 6.5 (both methods):', R`\text{SSE} = 1613.33`], ['Split 2, left part x < 2.5 (gain 600, both):', R`\text{SSE} = 413.33`], ['Split 3: leaf-wise takes x < 4.5 (gain 200); level-wise must split the right part (gain 1.07):', R`13.33 \ \text{vs}\ 411.20`], ['Level-wise needs 6 leaves to reach a similar SSE:', R`\text{SSE}(6 \text{ leaves, level-wise}) = 9.20`]],
      answer: 'With 4 leaves: leaf-wise SSE 13.33, level-wise 411.20.',
      tg: { say: 'Rendu methods-um leaf-kulla split choose panna adhe gain use pannum. Adutha endha leaf-a split pannuvaanga nu mattum dhaan vithyaasam. Level-wise oru level-oda ella leaves-ayum split pannum, kittatthatta onnum kidaikkaadha leaves-ayum. Leaf-wise ovvoru pudhu leaf-ayum adhigamaa udhavura idathula selavu pannum.',
        steps: ['Root (12 points, mean 61.17):', 'Split 1, x < 6.5 (rendu methods-um):', 'Split 2, left part x < 2.5 (gain 600, rendum):', 'Split 3: leaf-wise x < 4.5 edukkum (gain 200); level-wise right part-a split pannanum (gain 1.07):', 'Level-wise-ku similar SSE vara 6 leaves venum:'],
        answer: '4 leaves-la: leaf-wise SSE 13.33, level-wise 411.20.' } } },

  { k: 'Theory', t: 'Lower loss, but watch out for overfitting: num_leaves, max_depth, min_data_in_leaf', b: `
    <table class="t"><tr><th>leaves</th><th>leaf-wise: split made (gain)</th><th>SSE</th><th>level-wise: split made (gain)</th><th>SSE</th></tr>
      ${LEAFW.hist.slice(0, 7).map((h, i) => `<tr><td>${h.leaves}</td><td>${h.node ? `x &lt; ${h.node.at} (${f2(h.node.gain)})` : '—'}</td><td><b>${f2(h.sse)}</b></td><td>${LEVELW.hist[i].node ? `x &lt; ${LEVELW.hist[i].node.at} (${f2(LEVELW.hist[i].node.gain)})` : '—'}</td><td><b>${f2(LEVELW.hist[i].sse)}</b></td></tr>`).join('')}</table>
    <ul class="pts">
      <li><b>Why lower loss?</b> Each step leaf-wise takes the largest gain available anywhere in the tree, so with the same number of leaves it usually reaches a lower training loss (it is greedy, so not guaranteed on every data set); level-wise spends leaves on tiny gains just because they are on the current level (1.07 here).</li>
      <li><b>The danger:</b> leaf-wise can make one branch very <b>deep</b> and thin, chasing a few rows: low training loss, poor test loss (overfitting), especially on small data.</li>
      <li><b>Controls:</b> <code>num_leaves</code> (main knob; keep ${T(R`\text{num\_leaves} < 2^{\text{max\_depth}}`)}), <code>max_depth</code> (−1 = no limit; set e.g. 7 to stop very deep branches), <code>min_data_in_leaf</code> (default 20: a leaf needs at least that many rows; large values stop splits on a handful of rows), <code>min_gain_to_split</code> (γ), <code>lambda_l2</code> (λ).</li></ul>
    <div class="remember">A level-wise tree of depth d has up to ${T(R`2^d`)} leaves. So num_leaves = 31 is about as big as depth 5 (32 leaves), but the 31 leaves are placed where they help most, and the tree may be deeper than 5 on one side.</div>`,
    tb: `
    <table class="t"><tr><th>leaves</th><th>leaf-wise: panna split (gain)</th><th>SSE</th><th>level-wise: panna split (gain)</th><th>SSE</th></tr>
      ${LEAFW.hist.slice(0, 7).map((h, i) => `<tr><td>${h.leaves}</td><td>${h.node ? `x &lt; ${h.node.at} (${f2(h.node.gain)})` : '—'}</td><td><b>${f2(h.sse)}</b></td><td>${LEVELW.hist[i].node ? `x &lt; ${LEVELW.hist[i].node.at} (${f2(LEVELW.hist[i].node.gain)})` : '—'}</td><td><b>${f2(LEVELW.hist[i].sse)}</b></td></tr>`).join('')}</table>
    <ul class="pts">
      <li><b>Yen kammi loss?</b> Ovvoru step-layum leaf-wise tree-la enga irundhaalum periya gain-a edukkum, so adhe number of leaves-la perumbaalum kammi training loss varum (greedy, so ella data-layum guarantee illa); level-wise current level-la irukku-ngaradhukkaaga chinna gains-ku (inga 1.07) leaves-a selavu pannum.</li>
      <li><b>Aabathu:</b> leaf-wise oru branch-a romba <b>aazhama</b>, mellisa aakkalaam, konjam rows-a thurathi: training loss kammi, test loss mosam (overfitting), mukkiyamaa chinna data-la.</li>
      <li><b>Controls:</b> <code>num_leaves</code> (main knob; ${T(R`\text{num\_leaves} < 2^{\text{max\_depth}}`)} vechukkonga), <code>max_depth</code> (−1 = limit illa; romba aazhamaana branches-a nirutha 7 maadhiri set pannunga), <code>min_data_in_leaf</code> (default 20: leaf-ku kammiyaa avlo rows venum; periya values konjam rows-la splits-a nirutthum), <code>min_gain_to_split</code> (γ), <code>lambda_l2</code> (λ).</li></ul>
    <div class="remember">Depth d level-wise tree-ku maximum ${T(R`2^d`)} leaves. So num_leaves = 31 kittatthatta depth 5 (32 leaves) alavu, aana 31 leaves-um adhigamaa udhavura idathula irukkum, oru pakkam tree 5-a vida aazhamaa pogalaam.</div>`,
    help: { say: 'Leaf-wise is greedy about where to spend leaves, so for a fixed leaf budget it reaches a lower training loss. The same greed can follow noise, so we limit it with num_leaves, max_depth and min_data_in_leaf.',
      steps: [['After 3 splits (4 leaves), total gain leaf-wise:', R`5460.17 + 600 + 200 = 6260.17`], ['Level-wise:', R`5460.17 + 600 + 1.07 = 6061.24`], ['SSE = SSE₀ − 2 × total gain (λ = 0):', R`12533.67 - 2(6260.17) = 13.33`], ['Level-wise:', R`12533.67 - 2(6061.24) = 411.20`], ['A depth limit of 3 allows at most:', R`2^3 = 8 \text{ leaves}`], ['min_data_in_leaf = 3 would forbid the leaf-wise split x < 2.5 (it makes a 2-row leaf).', R`n_{\text{leaf}} = 2 < 3`]],
      answer: 'Same 4 leaves: SSE 13.33 (leaf-wise) vs 411.20 (level-wise); limits like min_data_in_leaf stop splits on tiny groups.',
      tg: { say: 'Leaf-wise leaves-a enga selavu pannalaam nu greedy-aa paakkum, so fixed leaf budget-la kammi training loss varum. Adhe greed noise-ayum thurathalaam, adhanaala num_leaves, max_depth, min_data_in_leaf vechu limit pannrom.',
        steps: ['3 splits-ku appuram (4 leaves), leaf-wise total gain:', 'Level-wise:', 'SSE = SSE₀ − 2 × total gain (λ = 0):', 'Level-wise:', 'Depth limit 3-la maximum:', 'min_data_in_leaf = 3 leaf-wise split x < 2.5-a thadukkum (adhu 2-row leaf pannum).'],
        answer: 'Adhe 4 leaves: SSE 13.33 (leaf-wise) vs 411.20 (level-wise); min_data_in_leaf maadhiri limits chinna groups-la splits-a nirutthum.' } },
    check: { q: 'You set max_depth = 6. Which num_leaves makes sense?', opts: ['31 (less than 2⁶ = 64)', '200', '1000'], ans: 0,
      why: 'A tree of depth 6 can have at most 2⁶ = 64 leaves, so num_leaves above 64 can never be reached. The LightGBM docs advise num_leaves below 2^max_depth.', hint: 'How many leaves can a depth-6 tree have at most?',
      tg: { q: 'max_depth = 6 set pannirukeenga. Endha num_leaves sari?', why: 'Depth 6 tree-ku maximum 2⁶ = 64 leaves, so 64-ku mela num_leaves reach aagave aagaadhu. LightGBM docs num_leaves-a 2^max_depth-ku keezha vekka sollum.', hint: 'Depth-6 tree-la maximum evlo leaves?' } } },

  { k: 'New word', t: 'GOSS: keep the rows that still have big errors', b: `
    ${wordBox('GOSS (Gradient-based One-Side Sampling)', 'Rows with a small gradient are already predicted well; they teach the next tree little. Keep every row with a big |g|, take only a random few of the small ones, and give those few a bigger weight so the totals stay right.', `Sort by ${T(R`|g_i|`)}; A = top ${T(R`a \times 100\%`)}; B = random ${T(R`b \times 100\%`)} of all rows drawn from the rest; ${T(R`\tilde G = \sum_{A} g_i + \frac{1-a}{b}\sum_{B} g_i`)} (same for H).`, 'Set in LightGBM with data_sample_strategy="goss" (older: boosting="goss"), top_rate = a (default 0.2) and other_rate = b (default 0.1). Each tree then uses only a + b = 30% of the rows.', { plain: 'Chinna gradient irukura rows already nallaa predict aagudhu; adutha tree-ku avanga konjam dhaan solli kudukkum. Periya |g| irukura ella rows-ayum vechukkonga, chinnadhula random-aa konjam mattum edunga, avangalukku periya weight kudunga, appo totals sariyaa irukkum.', ml: 'LightGBM-la data_sample_strategy="goss" (pazhaya version: boosting="goss"), top_rate = a (default 0.2), other_rate = b (default 0.1). Appo ovvoru tree-um a + b = 30% rows mattum use pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Our 10 deliveries again, a = 0.2, b = 0.3. <b>Top:</b> the rows sorted by |g|; teal = kept (top), amber = sampled, grey = dropped. <b>Left:</b> the working. <b>Right:</b> the estimate of G_L, G_R and the gain.', 'Thirumba namma 10 deliveries, a = 0.2, b = 0.3. <b>Mela:</b> |g| padi sort aana rows; teal = vechukitta (top), amber = sample, grey = vittadhu. <b>Left:</b> working. <b>Right:</b> G_L, G_R, gain-oda estimate.')}</p>
    <div class="anim" data-anim="goss"></div>`,
    help: { say: 'GOSS is sampling that is not uniform: it is one-sided. The big-gradient side is kept completely, only the small-gradient side is sampled, and the sampled small rows are multiplied by (1 − a)/b so that, on average, the sums G and H are unchanged.',
      words: [['One-side', L2s('only one side (the small |g| rows) is sampled', 'oru side (chinna |g| rows) mattum sample aagum')], ['Unbiased', L2s('right on average over many random draws', 'pala random draws-la average-aa sari')]],
      formula: [[R`w = \frac{1-a}{b}`, L2s('weight of each sampled small-gradient row', 'sample aana ovvoru chinna-gradient row-oda weight')]],
      steps: [['n = 10, a = 0.2 → keep the top 2 by |g|:', R`|g| = 16 \ (\text{order } 10),\ 13 \ (\text{order } 1)`], ['b = 0.3 → sample 3 of the other 8:', R`\text{orders } 2, 5, 8 \ (g = 11, 1, -9)`], ['Weight of each sampled row:', R`w = \frac{1-0.2}{0.3} = \frac83 = 2.667`], ['Rows used for this tree:', R`2 + 3 = 5 = (a+b)\,n`], ['H estimate (h = 1): exactly n here.', R`2 + 3 \times \tfrac83 = 10`]],
      answer: 'Keep 2, sample 3 with weight 8/3: half the rows build the histogram.',
      tg: { say: 'GOSS uniform illaadha sampling: one-sided. Periya-gradient side muzhusaa irukkum, chinna-gradient side mattum sample aagum, sample aana chinna rows (1 − a)/b-aal multiply aagum; appo average-aa sums G, H maaraadhu.',
        steps: ['n = 10, a = 0.2 → |g| padi top 2 vechukko:', 'b = 0.3 → meedhi 8-la 3 sample:', 'Sample aana ovvoru row-oda weight:', 'Indha tree-ku use aagura rows:', 'H estimate (h = 1): inga sariyaa n.'],
        answer: '2 vechukko, 3-a weight 8/3-oda sample: paadhi rows histogram kattum.' } } },

  { k: 'Worked example', t: 'GOSS by hand: estimate the split gain from 5 rows', b: `
    <p>Split x &lt; 5 (orders 1–5 left). Kept: orders 1 (g = 13, left) and 10 (g = −16, right). Sampled with weight 8/3: orders 2 (11, left), 5 (1, left), 8 (−9, right).</p>
    <table class="t"><tr><th></th><th>GOSS estimate</th><th>true (all 10 rows)</th></tr>
      <tr><td>G<sub>L</sub></td><td>${T(R`13 + \tfrac83(11 + 1) = 13 + 32 = 45`)}</td><td>41</td></tr>
      <tr><td>H<sub>L</sub></td><td>${T(R`1 + \tfrac83 \times 2 = 6.33`)}</td><td>5</td></tr>
      <tr><td>G<sub>R</sub></td><td>${T(R`-16 + \tfrac83(-9) = -16 - 24 = -40`)}</td><td>−41</td></tr>
      <tr><td>H<sub>R</sub></td><td>${T(R`1 + \tfrac83 = 3.67`)}</td><td>5</td></tr>
      <tr><td>gain (λ = 1)</td><td>${T(R`\tfrac12\Big[\tfrac{45^2}{7.33} + \tfrac{40^2}{4.67} - \tfrac{5^2}{11}\Big] = 308.36`)}</td><td>280.17</td></tr></table>
    <p>Without the weight 8/3 the left side would be ${T(R`13 + 11 + 1 = 25`)} from 3 rows and the right ${T(R`-25`)} from 2 rows: the sums of 10 rows would be guessed from 5 at the wrong scale. The weight restores the scale; the estimate is noisy for one draw (308 vs 280) but right on average, and with lakhs of rows the noise is small.</p>
    <div class="remember">GOSS keeps <b>all</b> the rows the model is still getting badly wrong, which are exactly the rows that decide the split. Plain random sampling of 50% would throw away half of those too.</div>`,
    tb: `
    <p>Split x &lt; 5 (orders 1–5 left). Vechukittadhu: orders 1 (g = 13, left), 10 (g = −16, right). Weight 8/3-oda sample: orders 2 (11, left), 5 (1, left), 8 (−9, right).</p>
    <table class="t"><tr><th></th><th>GOSS estimate</th><th>unmai (ella 10 rows)</th></tr>
      <tr><td>G<sub>L</sub></td><td>${T(R`13 + \tfrac83(11 + 1) = 13 + 32 = 45`)}</td><td>41</td></tr>
      <tr><td>H<sub>L</sub></td><td>${T(R`1 + \tfrac83 \times 2 = 6.33`)}</td><td>5</td></tr>
      <tr><td>G<sub>R</sub></td><td>${T(R`-16 + \tfrac83(-9) = -16 - 24 = -40`)}</td><td>−41</td></tr>
      <tr><td>H<sub>R</sub></td><td>${T(R`1 + \tfrac83 = 3.67`)}</td><td>5</td></tr>
      <tr><td>gain (λ = 1)</td><td>${T(R`\tfrac12\Big[\tfrac{45^2}{7.33} + \tfrac{40^2}{4.67} - \tfrac{5^2}{11}\Big] = 308.36`)}</td><td>280.17</td></tr></table>
    <p>Weight 8/3 illaama left side 3 rows-la ${T(R`13 + 11 + 1 = 25`)}, right 2 rows-la ${T(R`-25`)}: 10 rows-oda sums-a 5-la irundhu thappaana scale-la guess pannuvom. Weight scale-a sari pannum; oru draw-ku estimate noisy (308 vs 280), aana average-aa sari, lakhs rows-la noise chinnadhu.</p>
    <div class="remember">Model innum mosamaa predict panra <b>ella</b> rows-ayum GOSS vechukkum; split-a decide panradhu andha rows dhaan. Plain random 50% sampling avangalla paadhiya-um thookki podum.</div>`,
    derive: { title: 'Why the weight is (1 − a)/b: the estimate is right on average', steps: [
      ['The rest R has (1 − a)n rows. We draw bn of them at random, so each rest row is picked with probability:', R`P(i \in B) = \frac{b\,n}{(1-a)\,n} = \frac{b}{1-a}`],
      ['Give each picked row the weight w. Its expected contribution:', R`E[\,w\,g_i\,\mathbb{1}(i \in B)\,] = w\,g_i\,\frac{b}{1-a}`],
      ['We want this to equal g_i (as if every rest row were used):', R`w\,\frac{b}{1-a} = 1 \Rightarrow w = \frac{1-a}{b}`],
      ['So the estimate of G (and of H) is unbiased:', R`E[\tilde G] = \sum_{A} g_i + \sum_{R} g_i = G`],
      ['Our numbers: a = 0.2, b = 0.3:', R`P = \tfrac{0.3}{0.8} = 0.375,\quad w = \tfrac{0.8}{0.3} = 2.667`]],
      tg: { title: 'Weight yen (1 − a)/b: estimate average-aa sari', steps: [
        'Meedhi R-la (1 − a)n rows. Avangalla bn random-aa edukkurom, so ovvoru meedhi row-um edukkapadura chance:',
        'Edutha ovvoru row-kkum weight w. Adhoda expected contribution:',
        'Idhu g_i-ku equal aaganum (ella meedhi rows-um use aana maadhiri):',
        'So G (H-um) estimate unbiased:',
        'Namma numbers: a = 0.2, b = 0.3:'] } },
    help: { say: 'For each side of the split, add the kept rows normally and the sampled rows times 8/3. Do the same for H (with h = 1 that is a weighted count). Then use the usual gain formula.',
      steps: [['Left G: kept order 1, sampled 2 and 5:', R`13 + \tfrac83 \times 12 = 45`], ['Left H:', R`1 + 2 \times \tfrac83 = 6.333`], ['Right G: kept order 10, sampled 8:', R`-16 + \tfrac83 \times (-9) = -40`], ['Right H:', R`1 + \tfrac83 = 3.667`], ['Gain:', R`\tfrac12\big[\tfrac{2025}{7.333} + \tfrac{1600}{4.667} - \tfrac{25}{11}\big] = \tfrac12[276.14 + 342.86 - 2.27] = 308.36`]],
      answer: 'GOSS estimate: gain 308.36 from 5 rows (true 280.17 from 10); the same split x < 5 still wins.',
      tg: { say: 'Split-oda ovvoru side-kkum, vechukitta rows-a normal-aa add pannunga, sample aana rows-a 8/3-aal multiply panni add pannunga. H-kkum adhe (h = 1-na weighted count). Appuram vazhakkamaana gain formula.',
        steps: ['Left G: vechukitta order 1, sample 2, 5:', 'Left H:', 'Right G: vechukitta order 10, sample 8:', 'Right H:', 'Gain:'],
        answer: 'GOSS estimate: 5 rows-la gain 308.36 (unmai 10 rows-la 280.17); adhe split x < 5 jeyikkum.' } },
    check: { q: 'With a = 0.1 and b = 0.1, what weight does GOSS give each sampled small-gradient row?', opts: ['10', '9', '1'], ans: 1,
      why: 'w = (1 − a)/b = 0.9/0.1 = 9. The rest has 90% of the rows and we sample 10% of all rows, so each sampled row stands for 9 rows.', hint: 'w = (1 − a) / b.',
      tg: { q: 'a = 0.1, b = 0.1-la sample aana ovvoru chinna-gradient row-kkum GOSS enna weight kudukkum?', why: 'w = (1 − a)/b = 0.9/0.1 = 9. Meedhila 90% rows, mottha rows-la 10% sample pannrom, so sample aana ovvoru row-um 9 rows-ku samam.', hint: 'w = (1 − a) / b.' } } },

  { k: 'Speed trick', t: 'EFB: bundle features that are never non-zero together', b: `
    <p>One-hot columns are <b>sparse</b>: in each row at most one of "Chennai", "Madurai", "Coimbatore" is 1. Such features are <b>mutually exclusive</b>, so they can share one column without losing information: give each feature its own range of bin numbers by adding an <b>offset</b>.</p>
    <table class="t"><tr><th>order</th><th>Chennai</th><th>Madurai</th><th>Coimbatore</th><th>bundle = value + offset (0 if all zero)</th></tr>
      <tr><td>1</td><td>1</td><td>0</td><td>0</td><td>1 + 0 = <b>1</b></td></tr><tr><td>2</td><td>0</td><td>1</td><td>0</td><td>1 + 1 = <b>2</b></td></tr><tr><td>3</td><td>0</td><td>0</td><td>0</td><td><b>0</b> (other city)</td></tr>
      <tr><td>4</td><td>0</td><td>0</td><td>1</td><td>1 + 2 = <b>3</b></td></tr><tr><td>5</td><td>1</td><td>0</td><td>0</td><td><b>1</b></td></tr><tr><td>6</td><td>0</td><td>1</td><td>0</td><td><b>2</b></td></tr></table>
    <p>Offsets: Chennai 0, Madurai 1, Coimbatore 2 (each previous feature used 1 non-zero bin). In general if feature A uses bins 1–4 and B uses bins 1–3, B's bins become ${T(R`1+4,\dots,3+4 = 5,\dots,7`)} in the bundle. A split on the bundle such as "bundle ≤ 1" or "bundle = 2" can still separate any one city.</p>
    <ul class="pts"><li><b>Conflict:</b> two features conflict in a row if both are non-zero. EFB allows a small conflict rate (max_conflict_rate, default 0) and finds bundles greedily, like colouring a graph whose edges are conflicts.</li>
      <li><b>Gain:</b> 3 columns → 1: the histogram work per row drops from d to the number of bundles. With 10,000 one-hot columns that are mostly zero, this is a huge saving.</li></ul>`,
    tb: `
    <p>One-hot columns <b>sparse</b>: ovvoru row-layum "Chennai", "Madurai", "Coimbatore"-la maximum onnu dhaan 1. Ippadi features <b>mutually exclusive</b>, so information nashtam illaama oru column-a share pannalaam: ovvoru feature-kkum <b>offset</b> add panni adhukku-nu oru bin numbers range kudunga.</p>
    <table class="t"><tr><th>order</th><th>Chennai</th><th>Madurai</th><th>Coimbatore</th><th>bundle = value + offset (ellam zero-na 0)</th></tr>
      <tr><td>1</td><td>1</td><td>0</td><td>0</td><td>1 + 0 = <b>1</b></td></tr><tr><td>2</td><td>0</td><td>1</td><td>0</td><td>1 + 1 = <b>2</b></td></tr><tr><td>3</td><td>0</td><td>0</td><td>0</td><td><b>0</b> (vera city)</td></tr>
      <tr><td>4</td><td>0</td><td>0</td><td>1</td><td>1 + 2 = <b>3</b></td></tr><tr><td>5</td><td>1</td><td>0</td><td>0</td><td><b>1</b></td></tr><tr><td>6</td><td>0</td><td>1</td><td>0</td><td><b>2</b></td></tr></table>
    <p>Offsets: Chennai 0, Madurai 1, Coimbatore 2 (munnaadi irukura ovvoru feature-um 1 non-zero bin use pannuchu). General-aa feature A bins 1–4, B bins 1–3 use panna, bundle-la B-oda bins ${T(R`1+4,\dots,3+4 = 5,\dots,7`)} aagum. "bundle ≤ 1", "bundle = 2" maadhiri bundle split endha oru city-ayum innum pirikkalaam.</p>
    <ul class="pts"><li><b>Conflict:</b> oru row-la rendu features-um non-zero-na conflict. EFB konjam conflict rate allow pannum (max_conflict_rate, default 0); conflicts-a edges-aa vechu graph colour panra maadhiri greedy-aa bundles kandupidikkum.</li>
      <li><b>Laabam:</b> 3 columns → 1: row-ku histogram velai d-la irundhu bundles ennikkai-ku korayum. Perumbaalum zero irukura 10,000 one-hot columns-la idhu periya saving.</li></ul>`,
    help: { say: 'If two features are never non-zero in the same row, you can tell from one combined number which feature was "on" and what its value was. EFB does exactly that by shifting each feature\'s bins by an offset so the ranges do not overlap.',
      formula: [[R`\text{bundle}_i = \begin{cases} x_{ij} + \text{offset}_j & \text{if } x_{ij} \ne 0 \\ 0 & \text{if all zero} \end{cases}`, L2s('offset_j = total bins used by the features before j', 'offset_j = j-ku munnaadi irukura features use panna mottha bins')]],
      steps: [['Check exclusivity: rows with two cities = 1?', R`0 \text{ conflicts}`], ['Offsets (each city uses 1 non-zero bin):', R`0,\ 1,\ 2`], ['Order 4 (Coimbatore = 1):', R`1 + 2 = 3`], ['Bigger example: A uses bins 1–4, B uses 1–3; B value 2 →', R`2 + 4 = 6`], ['Columns before → after:', R`3 \to 1`]],
      answer: 'Bundle values 1, 2, 0, 3, 1, 2; three columns become one with no information lost.',
      tg: { say: 'Rendu features ore row-la serndhu non-zero aagave aagaadhu-na, oru combined number-la irundhu endha feature "on" aachu, adhoda value enna nu sollidalaam. EFB adhe dhaan pannum: ovvoru feature-oda bins-a oru offset-aal nagatthi ranges overlap aagaama paarkkum.',
        steps: ['Exclusivity check: rendu cities irukura rows = 1-aa?', 'Offsets (ovvoru city-um 1 non-zero bin):', 'Order 4 (Coimbatore = 1):', 'Periya example: A bins 1–4, B bins 1–3; B value 2 →', 'Columns munnaadi → appuram:'],
        answer: 'Bundle values 1, 2, 0, 3, 1, 2; moonu columns information nashtam illaama onnaa aagum.' } },
    check: { q: 'Feature A uses bins 1–5, feature B uses bins 1–3, and they never conflict. In the bundle, B\'s value 3 becomes:', opts: ['3', '8', '15'], ans: 1,
      why: 'B gets offset 5 (the bins used by A), so 3 + 5 = 8. A keeps 1–5 and B occupies 6–8.', hint: 'Offset = number of bins used by the features placed before it.',
      tg: { q: 'Feature A bins 1–5, feature B bins 1–3 use pannum, conflict illa. Bundle-la B-oda value 3 enna aagum?', why: 'B-ku offset 5 (A use panna bins), so 3 + 5 = 8. A 1–5-la irukkum, B 6–8.', hint: 'Offset = munnaadi vecha features use panna bins ennikkai.' } } },

  { k: 'Categorical features', t: 'Categories without one-hot: sort them by gradient statistics', b: `
    <p>A feature like <b>payment mode</b> (UPI, Card, Wallet, COD) has no order. One-hot makes many sparse columns; trying every grouping of k categories into two sides needs ${T(R`2^{k-1} - 1`)} checks. LightGBM instead (Fisher, 1958) sorts the categories by ${T(R`\tfrac{G}{H + \text{cat\_smooth}}`)} and scans only the ${T('k - 1')} splits of that order.</p>
    <table class="t"><tr><th>category</th><th>G</th><th>H</th><th>G / (H + 1)</th></tr><tr><td>UPI</td><td>−12</td><td>6</td><td>−1.71</td></tr><tr><td>Card</td><td>−3</td><td>4</td><td>−0.60</td></tr><tr><td>Wallet</td><td>5</td><td>3</td><td>1.25</td></tr><tr><td>COD</td><td>14</td><td>5</td><td>2.33</td></tr></table>
    <table class="t mini"><tr><th>left side</th><th>G<sub>L</sub>, H<sub>L</sub></th><th>gain (λ = 1, G = 4, H = 18)</th></tr><tr><td>{UPI}</td><td>−12, 6</td><td>19.71</td></tr><tr><td style="background:#e6f4f1">{UPI, Card}</td><td>−15, 10</td><td><b>29.86</b> ✓</td></tr><tr><td>{UPI, Card, Wallet}</td><td>−10, 13</td><td>19.48</td></tr></table>
    <p>3 checks instead of ${T(R`2^3 - 1 = 7`)}: the split {UPI, Card} vs {Wallet, COD}. For many categories (like 500 merchant ids) this matters a lot. Pass the column as <code>categorical_feature</code> (LightGBM) or <code>categorical_features</code> (sklearn HistGradientBoosting); keep min_data_per_group / cat_smooth to avoid overfitting rare categories.</p>`,
    tb: `
    <p><b>Payment mode</b> (UPI, Card, Wallet, COD) maadhiri feature-ku order illa. One-hot niraiya sparse columns pannum; k categories-a rendu side-aa group panra ella vazhiyum try panna ${T(R`2^{k-1} - 1`)} checks venum. LightGBM (Fisher, 1958) categories-a ${T(R`\tfrac{G}{H + \text{cat\_smooth}}`)} padi sort panni, andha order-oda ${T('k - 1')} splits-a mattum scan pannum.</p>
    <table class="t"><tr><th>category</th><th>G</th><th>H</th><th>G / (H + 1)</th></tr><tr><td>UPI</td><td>−12</td><td>6</td><td>−1.71</td></tr><tr><td>Card</td><td>−3</td><td>4</td><td>−0.60</td></tr><tr><td>Wallet</td><td>5</td><td>3</td><td>1.25</td></tr><tr><td>COD</td><td>14</td><td>5</td><td>2.33</td></tr></table>
    <table class="t mini"><tr><th>left side</th><th>G<sub>L</sub>, H<sub>L</sub></th><th>gain (λ = 1, G = 4, H = 18)</th></tr><tr><td>{UPI}</td><td>−12, 6</td><td>19.71</td></tr><tr><td style="background:#e6f4f1">{UPI, Card}</td><td>−15, 10</td><td><b>29.86</b> ✓</td></tr><tr><td>{UPI, Card, Wallet}</td><td>−10, 13</td><td>19.48</td></tr></table>
    <p>${T(R`2^3 - 1 = 7`)}-ku badhila 3 checks: split {UPI, Card} vs {Wallet, COD}. Niraiya categories-ku (500 merchant ids maadhiri) idhu romba mukkiyam. Column-a <code>categorical_feature</code> (LightGBM) illa <code>categorical_features</code> (sklearn HistGradientBoosting)-aa kudunga; rare categories-la overfit aagaama irukka min_data_per_group / cat_smooth vechukkonga.</p>`,
    help: { say: 'Sorting the categories by their average gradient puts "similar" categories next to each other; the best two-group split is then one of the k − 1 cuts of that sorted list (exactly true for squared loss).',
      steps: [['Ratios G/(H + 1):', R`-\tfrac{12}{7} = -1.71,\ -\tfrac{3}{5} = -0.6,\ \tfrac54 = 1.25,\ \tfrac{14}{6} = 2.33`], ['Sorted order:', R`\text{UPI} < \text{Card} < \text{Wallet} < \text{COD}`], ['Gain of {UPI, Card} | {Wallet, COD}:', R`\tfrac12\Big[\tfrac{(-15)^2}{11} + \tfrac{19^2}{9} - \tfrac{4^2}{19}\Big] = \tfrac12[20.45 + 40.11 - 0.84] = 29.86`], ['Checks needed:', R`k - 1 = 3 \ \text{vs}\ 2^{k-1} - 1 = 7`]],
      answer: 'Best categorical split {UPI, Card} vs {Wallet, COD}, gain 29.86, found with 3 checks.',
      tg: { say: 'Categories-a avanga average gradient padi sort panna "similar" categories pakkathu pakkathula varum; appo best two-group split andha sorted list-oda k − 1 cuts-la onnu dhaan (squared loss-ku sariyaa unmai).',
        steps: ['Ratios G/(H + 1):', 'Sorted order:', '{UPI, Card} | {Wallet, COD}-oda gain:', 'Venum checks:'],
        answer: 'Best categorical split {UPI, Card} vs {Wallet, COD}, gain 29.86, 3 checks-la kidaichudhu.' } },
    check: { q: 'A categorical feature has 6 categories. How many splits does LightGBM\'s sorted method scan, and how many groupings exist?', opts: ['5 and 31', '6 and 64', '5 and 63'], ans: 0,
      why: 'Sorted method: k − 1 = 5 cuts. All two-sided groupings: 2^(k−1) − 1 = 2⁵ − 1 = 31.', hint: 'k − 1 and 2^(k−1) − 1.',
      tg: { q: 'Oru categorical feature-la 6 categories. LightGBM sorted method evlo splits scan pannum, mottham evlo groupings irukku?', why: 'Sorted method: k − 1 = 5 cuts. Ella two-sided groupings: 2^(k−1) − 1 = 2⁵ − 1 = 31.', hint: 'k − 1, 2^(k−1) − 1.' } } },

  { k: 'Hyperparameters', t: 'The knobs of LightGBM, and the same knobs in scikit-learn', b: `
    <table class="t"><tr><th>LightGBM</th><th>default</th><th>what it does</th><th>sklearn HistGradientBoosting</th></tr>
      <tr><td><code>num_leaves</code></td><td>31</td><td>max leaves per tree (main size control)</td><td><code>max_leaf_nodes</code> (31)</td></tr>
      <tr><td><code>max_depth</code></td><td>−1 (none)</td><td>limit on depth; keep num_leaves &lt; 2^max_depth</td><td><code>max_depth</code> (None)</td></tr>
      <tr><td><code>min_data_in_leaf</code> (min_child_samples)</td><td>20</td><td>fewest rows in a leaf; raise to fight overfitting</td><td><code>min_samples_leaf</code> (20)</td></tr>
      <tr><td><code>learning_rate</code>, <code>n_estimators</code></td><td>0.1, 100</td><td>shrinkage and number of trees (smaller rate, more trees)</td><td><code>learning_rate</code>, <code>max_iter</code></td></tr>
      <tr><td><code>max_bin</code></td><td>255</td><td>bins per feature: fewer = faster, rougher</td><td><code>max_bins</code> (255, at most 255)</td></tr>
      <tr><td><code>lambda_l2</code> / <code>lambda_l1</code></td><td>0</td><td>λ penalty on leaf values</td><td><code>l2_regularization</code></td></tr>
      <tr><td><code>min_gain_to_split</code></td><td>0</td><td>γ: smallest gain worth a split</td><td>—</td></tr>
      <tr><td><code>feature_fraction</code> (colsample_bytree)</td><td>1.0</td><td>random share of features per tree</td><td><code>max_features</code> (per split)</td></tr>
      <tr><td><code>bagging_fraction</code> + <code>bagging_freq</code></td><td>1.0, 0</td><td>random share of rows per tree</td><td>—</td></tr>
      <tr><td>GOSS: <code>top_rate</code>, <code>other_rate</code></td><td>0.2, 0.1</td><td>a and b of GOSS</td><td>—</td></tr>
      <tr><td><code>categorical_feature</code></td><td>—</td><td>columns treated as categories</td><td><code>categorical_features</code></td></tr>
      <tr><td>early stopping callback</td><td>—</td><td>stop when validation loss stops improving</td><td><code>early_stopping</code>, <code>n_iter_no_change</code></td></tr></table>
    <div class="remember"><b>A tuning order that works:</b> fix learning_rate = 0.05–0.1 with early stopping → tune num_leaves (15–127) and min_data_in_leaf (20–200) → feature_fraction / bagging_fraction ≈ 0.8 → λ → finally lower the learning rate and add trees.</div>`,
    tb: `
    <table class="t"><tr><th>LightGBM</th><th>default</th><th>enna pannum</th><th>sklearn HistGradientBoosting</th></tr>
      <tr><td><code>num_leaves</code></td><td>31</td><td>tree-ku max leaves (main size control)</td><td><code>max_leaf_nodes</code> (31)</td></tr>
      <tr><td><code>max_depth</code></td><td>−1 (illa)</td><td>depth limit; num_leaves &lt; 2^max_depth vechukko</td><td><code>max_depth</code> (None)</td></tr>
      <tr><td><code>min_data_in_leaf</code> (min_child_samples)</td><td>20</td><td>leaf-la minimum rows; overfitting-a ethirkka yetthunga</td><td><code>min_samples_leaf</code> (20)</td></tr>
      <tr><td><code>learning_rate</code>, <code>n_estimators</code></td><td>0.1, 100</td><td>shrinkage, trees ennikkai (chinna rate, adhiga trees)</td><td><code>learning_rate</code>, <code>max_iter</code></td></tr>
      <tr><td><code>max_bin</code></td><td>255</td><td>feature-ku bins: kammi = fast, rough</td><td><code>max_bins</code> (255, maximum 255)</td></tr>
      <tr><td><code>lambda_l2</code> / <code>lambda_l1</code></td><td>0</td><td>leaf values mela λ penalty</td><td><code>l2_regularization</code></td></tr>
      <tr><td><code>min_gain_to_split</code></td><td>0</td><td>γ: split-ku thaguntha minimum gain</td><td>—</td></tr>
      <tr><td><code>feature_fraction</code> (colsample_bytree)</td><td>1.0</td><td>tree-ku random features pangu</td><td><code>max_features</code> (split-ku)</td></tr>
      <tr><td><code>bagging_fraction</code> + <code>bagging_freq</code></td><td>1.0, 0</td><td>tree-ku random rows pangu</td><td>—</td></tr>
      <tr><td>GOSS: <code>top_rate</code>, <code>other_rate</code></td><td>0.2, 0.1</td><td>GOSS-oda a, b</td><td>—</td></tr>
      <tr><td><code>categorical_feature</code></td><td>—</td><td>categories-aa treat panra columns</td><td><code>categorical_features</code></td></tr>
      <tr><td>early stopping callback</td><td>—</td><td>validation loss improve aagala-na nirutthu</td><td><code>early_stopping</code>, <code>n_iter_no_change</code></td></tr></table>
    <div class="remember"><b>Work aagura tuning order:</b> learning_rate = 0.05–0.1 + early stopping fix pannunga → num_leaves (15–127), min_data_in_leaf (20–200) tune → feature_fraction / bagging_fraction ≈ 0.8 → λ → kadaisiya learning rate-a korachu trees add pannunga.</div>`,
    help: { say: 'Most of the tuning is about tree size (num_leaves, max_depth, min_data_in_leaf) and the speed-versus-accuracy knobs (learning_rate with number of trees, max_bin, row and feature sampling).',
      steps: [['Depth limit 7 allows at most:', R`2^7 = 128 \text{ leaves}`], ['GOSS rows per tree with defaults:', R`a + b = 0.2 + 0.1 = 0.3 \Rightarrow 30\%`], ['GOSS weight with defaults:', R`\tfrac{1 - 0.2}{0.1} = 8`], ['Halving the learning rate needs about twice as many trees for the same fit:', R`0.1 \times 300 \approx 0.05 \times 600`]],
      answer: 'num_leaves, min_data_in_leaf and learning_rate (with early stopping) matter most; max_bin and sampling trade accuracy for speed.',
      tg: { say: 'Perumbaalum tuning tree size (num_leaves, max_depth, min_data_in_leaf), speed vs accuracy knobs (learning_rate + trees ennikkai, max_bin, row, feature sampling) pathi dhaan.',
        steps: ['Depth limit 7-la maximum:', 'Defaults-oda tree-ku GOSS rows:', 'Defaults-oda GOSS weight:', 'Learning rate-a paadhi panna, adhe fit-ku kittatthatta double trees venum:'],
        answer: 'num_leaves, min_data_in_leaf, learning_rate (early stopping-oda) romba mukkiyam; max_bin, sampling accuracy-a speed-ku exchange pannum.' } },
    check: { q: 'Your LightGBM model has training accuracy 99.9% and test accuracy 81%. Which change is most likely to help?', opts: [['Lower num_leaves and raise min_data_in_leaf', 'num_leaves-a korachu min_data_in_leaf-a yetthu'], ['Raise num_leaves to 1000', 'num_leaves-a 1000 aakku'], ['Set min_data_in_leaf = 1', 'min_data_in_leaf = 1']], ans: 0,
      why: 'The model overfits (huge train–test gap). Fewer leaves and bigger minimum leaf size make simpler trees that cannot memorise single rows.', hint: 'Is this underfitting or overfitting?',
      tg: { q: 'Unga LightGBM model training accuracy 99.9%, test accuracy 81%. Endha maatram adhigamaa udhavum?', why: 'Model overfit aagudhu (periya train–test gap). Kammi leaves, periya minimum leaf size simple trees pannum; avai single rows-a mana-paadam panna mudiyaadhu.', hint: 'Idhu underfitting-aa overfitting-aa?' } } },

  { k: 'Compare', t: 'LightGBM vs XGBoost vs scikit-learn HistGradientBoosting', b: `
    <table class="t"><tr><th></th><th>LightGBM</th><th>XGBoost (Topic 32)</th><th>sklearn HistGradientBoosting</th></tr>
      <tr><td>split finding</td><td>histogram</td><td>exact or histogram (<code>tree_method="hist"</code>, the default since 2.0)</td><td>histogram</td></tr>
      <tr><td>tree growth</td><td>leaf-wise (num_leaves)</td><td>level-wise by default (max_depth = 6); lossguide option</td><td>leaf-wise (max_leaf_nodes)</td></tr>
      <tr><td>default bins</td><td>255</td><td>256</td><td>255 (maximum)</td></tr>
      <tr><td>row sampling</td><td>GOSS or bagging</td><td>subsample</td><td>none</td></tr>
      <tr><td>sparse features</td><td>EFB bundling</td><td>sparsity-aware split</td><td>dense input only</td></tr>
      <tr><td>categorical</td><td>native (sorted by G/H)</td><td>native (newer versions)</td><td>native (<code>categorical_features</code>)</td></tr>
      <tr><td>missing values</td><td>learned direction</td><td>learned default direction</td><td>learned direction</td></tr>
      <tr><td>GPU, distributed</td><td>yes</td><td>yes</td><td>no (CPU threads)</td></tr>
      <tr><td>in this lab (browser)</td><td>✗ not available</td><td>✗ not available</td><td>✓ runs</td></tr></table>
    <p><b>For your own laptop, not run here</b> (LightGBM's scikit-learn style API):</p>
    <pre class="cb">${esc2(PY_LGB)}</pre>
    <p><b>The runnable stand-in in this lab</b> (same ideas: histogram bins, leaf-wise trees):</p>
    <pre class="cb">${esc2(PY_HGB)}</pre>`,
    tb: `
    <table class="t"><tr><th></th><th>LightGBM</th><th>XGBoost (Topic 32)</th><th>sklearn HistGradientBoosting</th></tr>
      <tr><td>split finding</td><td>histogram</td><td>exact illa histogram (<code>tree_method="hist"</code>, 2.0-la irundhu default)</td><td>histogram</td></tr>
      <tr><td>tree growth</td><td>leaf-wise (num_leaves)</td><td>default level-wise (max_depth = 6); lossguide option</td><td>leaf-wise (max_leaf_nodes)</td></tr>
      <tr><td>default bins</td><td>255</td><td>256</td><td>255 (maximum)</td></tr>
      <tr><td>row sampling</td><td>GOSS illa bagging</td><td>subsample</td><td>illa</td></tr>
      <tr><td>sparse features</td><td>EFB bundling</td><td>sparsity-aware split</td><td>dense input mattum</td></tr>
      <tr><td>categorical</td><td>native (G/H padi sort)</td><td>native (pudhu versions)</td><td>native (<code>categorical_features</code>)</td></tr>
      <tr><td>missing values</td><td>learned direction</td><td>learned default direction</td><td>learned direction</td></tr>
      <tr><td>GPU, distributed</td><td>aamaa</td><td>aamaa</td><td>illa (CPU threads)</td></tr>
      <tr><td>indha lab-la (browser)</td><td>✗ illa</td><td>✗ illa</td><td>✓ odum</td></tr></table>
    <p><b>Unga laptop-ku, inga run aagaadhu</b> (LightGBM-oda scikit-learn style API):</p>
    <pre class="cb">${esc2(PY_LGB)}</pre>
    <p><b>Indha lab-la run aagura stand-in</b> (adhe ideas: histogram bins, leaf-wise trees):</p>
    <pre class="cb">${esc2(PY_HGB)}</pre>`,
    help: { say: 'All three are second-order gradient boosting of trees. LightGBM was the first to combine histograms with leaf-wise growth, GOSS and EFB; XGBoost later made histograms its default; scikit-learn\'s HistGradientBoosting copies the LightGBM design (bins + best-first growth) in pure scikit-learn.',
      steps: [['Same gain formula in all three:', R`\tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\Big]`], ['num_leaves = 31 ↔ max_leaf_nodes = 31:', R`\text{same leaf budget}`], ['XGBoost depth 6 allows at most:', R`2^6 = 64 \text{ leaves}`], ['max_bin 255 ↔ max_bins 255:', R`254 \text{ splits per feature}`]],
      answer: 'Use HistGradientBoosting here; on your laptop the same ideas run as LGBMClassifier with num_leaves, max_bin, min_child_samples.',
      tg: { say: 'Moonum trees-oda second-order gradient boosting dhaan. Histograms-a leaf-wise growth, GOSS, EFB-oda modhalla serthadhu LightGBM; XGBoost appuram histograms-a default aakkuchu; scikit-learn HistGradientBoosting LightGBM design-a (bins + best-first growth) pure scikit-learn-la copy pannudhu.',
        steps: ['Moonulayum adhe gain formula:', 'num_leaves = 31 ↔ max_leaf_nodes = 31:', 'XGBoost depth 6-la maximum:', 'max_bin 255 ↔ max_bins 255:'],
        answer: 'Inga HistGradientBoosting use pannunga; unga laptop-la adhe ideas LGBMClassifier-aa num_leaves, max_bin, min_child_samples-oda odum.' } },
    check: { q: 'Which scikit-learn parameter plays the role of LightGBM\'s num_leaves?', opts: ['<code>max_leaf_nodes</code>', '<code>max_bins</code>', '<code>max_iter</code>'], ans: 0,
      why: 'HistGradientBoosting grows trees best-first until max_leaf_nodes leaves (default 31), exactly like num_leaves. max_bins is max_bin; max_iter is the number of trees.', hint: 'Which one counts leaves?',
      tg: { q: 'LightGBM-oda num_leaves role-a endha scikit-learn parameter pannum?', why: 'HistGradientBoosting max_leaf_nodes leaves (default 31) varaikkum best-first-aa tree valarkkum, num_leaves maadhiriye. max_bins = max_bin; max_iter = trees ennikkai.', hint: 'Edhu leaves-a ennudhu?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>Mistake</th><th>What happens</th><th>Fix</th></tr>
      <tr><td>Forgetting λ in ${T(R`G^2/(H+\lambda)`)}</td><td>wrong gains (288 instead of 192 for bin 1)</td><td>always add λ to H, also for the parent term</td></tr>
      <tr><td>Using g = y − F</td><td>leaf values with the wrong sign: the model moves away from the target</td><td>g = F − y for ½(y − F)²; leaf value −G/(H+λ)</td></tr>
      <tr><td>A value equal to an edge put in the left bin</td><td>histograms that do not match the edge rule</td><td>bin = number of edges ≤ x (np.searchsorted(edges, x, side="right"))</td></tr>
      <tr><td>GOSS without the weight (1 − a)/b</td><td>small-gradient rows count too little: biased G and H</td><td>multiply the sampled rows' g <b>and</b> h by (1 − a)/b</td></tr>
      <tr><td>GOSS sampling b of the <i>rest</i> instead of b × n</td><td>wrong weight</td><td>LightGBM's b is a share of <b>all</b> rows: sample b·n rows</td></tr>
      <tr><td>num_leaves huge, min_data_in_leaf tiny on small data</td><td>deep thin branches, overfitting</td><td>num_leaves &lt; 2^max_depth, min_data_in_leaf ≥ 20, early stopping</td></tr>
      <tr><td><code>import lightgbm</code> in this lab</td><td>ModuleNotFoundError (not in the browser)</td><td>use <code>HistGradientBoostingClassifier</code> or code the idea in numpy</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td>${T(R`G^2/(H+\lambda)`)}-la λ marandhudradhu</td><td>thappaana gains (bin 1-ku 192-ku badhila 288)</td><td>eppovum H-oda λ add pannunga, parent term-kkum</td></tr>
      <tr><td>g = y − F use panradhu</td><td>thappu sign leaf values: model target-la irundhu vilagum</td><td>½(y − F)²-ku g = F − y; leaf value −G/(H+λ)</td></tr>
      <tr><td>Edge-ku equal value-a left bin-la podradhu</td><td>edge rule-oda match aagaadha histograms</td><td>bin = x-ku ≤ irukura edges ennikkai (np.searchsorted(edges, x, side="right"))</td></tr>
      <tr><td>Weight (1 − a)/b illaama GOSS</td><td>chinna-gradient rows romba kammiyaa count aagum: biased G, H</td><td>sample aana rows-oda g <b>matrum</b> h-a (1 − a)/b-aal multiply pannunga</td></tr>
      <tr><td>GOSS-la b × n-ku badhila <i>meedhi</i>-la b sample</td><td>thappu weight</td><td>LightGBM-oda b <b>ella</b> rows-la pangu: b·n rows sample pannunga</td></tr>
      <tr><td>Chinna data-la periya num_leaves, chinna min_data_in_leaf</td><td>aazhamaana mellisa branches, overfitting</td><td>num_leaves &lt; 2^max_depth, min_data_in_leaf ≥ 20, early stopping</td></tr>
      <tr><td>Indha lab-la <code>import lightgbm</code></td><td>ModuleNotFoundError (browser-la illa)</td><td><code>HistGradientBoostingClassifier</code> use pannunga illa idea-va numpy-la code pannunga</td></tr></table>`,
    help: { say: 'Most mistakes are small slips in the formula (λ, sign of g), in the bin rule, or in the GOSS weight. Check each against the hand-worked example: bin gains 128, 280.17, 162; GOSS weight 8/3.',
      steps: [['Bin 1 gain without λ (wrong):', R`\tfrac12\big[\tfrac{576}{2} + \tfrac{576}{8}\big] = 180`], ['With λ = 1 (right):', R`\tfrac12\big[\tfrac{576}{3} + \tfrac{576}{9}\big] = 128`], ['Sign check: left leaf of x < 5 must lower the prediction (short trips):', R`w_L = -\tfrac{41}{6} < 0`], ['GOSS weight check, a = 0.2, b = 0.3:', R`\tfrac{0.8}{0.3} = 2.667`]],
      answer: 'Keep λ in every term, g = F − y, bins by "edges ≤ x", GOSS weight (1 − a)/b on g and h.',
      tg: { say: 'Perumbaalum thappugal formula-la chinna slips (λ, g-oda sign), bin rule-la, illa GOSS weight-la. Ovvonnaiyum hand-worked example-oda check pannunga: bin gains 128, 280.17, 162; GOSS weight 8/3.',
        steps: ['λ illaama bin 1 gain (thappu):', 'λ = 1-oda (sari):', 'Sign check: x < 5-oda left leaf prediction-a korakkanum (chinna trips):', 'GOSS weight check, a = 0.2, b = 0.3:'],
        answer: 'Ovvoru term-layum λ, g = F − y, "edges ≤ x" padi bins, g-kkum h-kkum GOSS weight (1 − a)/b.' } },
    check: { q: 'A student writes <code>import lightgbm as lgb</code> in this browser lab. What happens, and what should they use?', opts: [['ModuleNotFoundError; use sklearn HistGradientBoostingClassifier or numpy code', 'ModuleNotFoundError; sklearn HistGradientBoostingClassifier illa numpy code use pannunga'], ['It runs normally', 'Normal-aa odum'], ['It silently runs XGBoost', 'Satham illaama XGBoost odum']], ans: 0,
      why: 'Pyodide (Python in the browser) does not ship LightGBM. HistGradientBoosting is the LightGBM-style model that is available.', hint: 'Which libraries does this lab load?',
      tg: { q: 'Oru student indha browser lab-la <code>import lightgbm as lgb</code> ezhudhuraanga. Enna aagum, enna use pannanum?', why: 'Pyodide (browser-la Python)-la LightGBM illa. Available-aa irukura LightGBM-style model HistGradientBoosting.', hint: 'Indha lab endha libraries-a load pannum?' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace best_split_hist, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We call <code>best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1)</code>: the histogram of our 10 deliveries. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the 4 bins with the boundary being tried. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Namma 10 deliveries-oda histogram-oda <code>best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1)</code> call pannrom. <b>Left:</b> code, light aana line ippo odudhu. <b>Mela:</b> 4 bins, try aagura boundary-oda. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function keeps running sums for the left side, computes the right side by subtraction, evaluates the gain at each of the 3 boundaries, and remembers the best one.',
      symbols: [['<code>Gt, Ht</code>', L2s('totals of the node', 'node-oda totals'), '0, 10'], ['<code>GL, HL</code>', L2s('running sums of the left bins', 'left bins-oda running sums'), '24 → 41 → 27'], ['<code>GR, HR</code>', L2s('total minus left', 'total minus left'), '−24 → −41 → −27'], ['<code>best_bin</code>', L2s('index of the last bin on the left side (0-based)', 'left side-la kadaisi bin index (0-based)'), '1']],
      steps: [['b = 0: GL = 24, HL = 2:', R`\text{gain} = 128`], ['b = 1: GL = 41, HL = 5:', R`\text{gain} = 280.17`], ['b = 2: GL = 27, HL = 8:', R`\text{gain} = 162`], ['Returned:', R`(1,\ 280.1667)`]],
      answer: 'best_split_hist returns (1, 280.1666…): split after the second bin, x < 5.',
      tg: { say: 'Function left side-ku running sums vechukkum, right side-a subtraction-la edukkum, 3 boundaries ovvonnulayum gain kandupidikkum, best-a nyaabagam vechukkum.',
        steps: ['b = 0: GL = 24, HL = 2:', 'b = 1: GL = 41, HL = 5:', 'b = 2: GL = 27, HL = 8:', 'Return:'],
        answer: 'best_split_hist (1, 280.1666…) return pannum: rendaavadhu bin-ku appuram split, x < 5.' } } },
];

/* ---------- Maths lab ---------- */
/* data for the bins tool: 4000 rows, a jump at x = 0.537 plus a slope and noise */
const BIN_DATA = (() => { const r = rng(11), n = 4000, X = [], Y = []; for (let i = 0; i < n; i++){ const x = r(); X.push(x); Y.push(3 * (x > 0.537 ? 1 : 0) + x + gauss(r)); } const m = sum(Y) / n; const idx = X.map((_, i) => i).sort((a, b) => X[a] - X[b]); return { n, X, Y, g: Y.map(y => m - y), idx }; })();
const exactBest = (() => { const { g, idx, n, X } = BIN_DATA; let GL = 0, best = { gain: 0 }; const Gt = sum(g); for (let s = 0; s < n - 1; s++){ GL += g[idx[s]]; const gn = gainOf(GL, s + 1, Gt - GL, n - s - 1, LAM); if (gn > best.gain) best = { gain: gn, thr: (X[idx[s]] + X[idx[s + 1]]) / 2 }; } return best; })();
const BIN_CACHE = new Map();
const binnedBest = k => {
  if (BIN_CACHE.has(k)) return BIN_CACHE.get(k);
  const { g, idx, n, X } = BIN_DATA, edges = []; for (let j = 1; j < k; j++) edges.push(X[idx[Math.floor(n * j / k)]]);
  const G = new Array(k).fill(0), H = new Array(k).fill(0);
  X.forEach((x, i) => { let lo = 0, hi = edges.length; while (lo < hi){ const m = (lo + hi) >> 1; if (x >= edges[m]) lo = m + 1; else hi = m; } G[lo] += g[i]; H[lo] += 1; });
  const sc = scanHist(G, H, LAM), res = { k, gain: sc.best.gain, thr: edges[sc.best.b], ratio: sc.best.gain / exactBest.gain };
  BIN_CACHE.set(k, res); return res;
};
const BIN_KS = [2, 4, 8, 16, 32, 64, 128, 255];
const binZone = k => k < 16 ? 'bad' : k < 64 ? 'mid' : 'ok';

/* data for the num_leaves tool: 1-D curve + noise, 160 training rows, 800 test rows, 255 quantile bins */
const NL = (() => {
  const mk = (n, seed) => { const r = rng(seed), X = [], Y = []; for (let i = 0; i < n; i++){ const x = r(); X.push(x); Y.push(Math.sin(2 * Math.PI * x) + 0.6 * Math.sin(7 * Math.PI * x) + 0.4 * gauss(r)); } return { X, Y }; };
  const TR = mk(160, 7), TE = mk(800, 99), NB = 255, s = TR.X.slice().sort((a, b) => a - b), E = [];
  for (let j = 1; j < NB; j++) E.push(s[Math.floor(s.length * j / NB)]);
  const binOf = v => { let lo = 0, hi = E.length; while (lo < hi){ const m = (lo + hi) >> 1; if (v >= E[m]) lo = m + 1; else hi = m; } return lo; };
  return { TR, TE, NB, BTR: TR.X.map(binOf), BTE: TE.X.map(binOf) };
})();
/* one leaf-wise histogram tree (h = 1): returns leaves as bin ranges [lo, hi) with values */
const nlTree = (g, L, minLeaf, lam) => {
  const { NB, BTR } = NL;
  const best = (lo, hi) => { const G = new Array(NB).fill(0), H = new Array(NB).fill(0); BTR.forEach((b, i) => { if (b >= lo && b < hi){ G[b] += g[i]; H[b]++; } }); let Gt = 0, Ht = 0; for (let b = lo; b < hi; b++){ Gt += G[b]; Ht += H[b]; } let GL = 0, HL = 0, bg = 0, bs = -1; for (let b = lo; b < hi - 1; b++){ GL += G[b]; HL += H[b]; const GR = Gt - GL, HR = Ht - HL; if (HL < minLeaf || HR < minLeaf) continue; const gn = gainOf(GL, HL, GR, HR, lam); if (gn > bg + 1e-12){ bg = gn; bs = b; } } return { lo, hi, Gt, Ht, gain: bg, s: bs }; };
  const leaves = [best(0, NB)];
  while (leaves.length < L){ let k = -1, bg = 0; leaves.forEach((l, i) => { if (l.s >= 0 && l.gain > bg){ bg = l.gain; k = i; } }); if (k < 0) break; const l = leaves[k]; leaves.splice(k, 1, best(l.lo, l.s + 1), best(l.s + 1, l.hi)); }
  return leaves.map(l => ({ lo: l.lo, hi: l.hi, w: -l.Gt / (l.Ht + lam) }));
};
const NL_CACHE = new Map();
const nlBoost = (L, minLeaf) => {
  const key = L + ':' + minLeaf; if (NL_CACHE.has(key)) return NL_CACHE.get(key);
  const { TR, TE, BTR, BTE } = NL, rounds = 30, lr = 0.3, lam = 1;
  const m = sum(TR.Y) / TR.Y.length, F = TR.Y.map(() => m), FT = TE.Y.map(() => m);
  let depthLeaves = 0;
  for (let r = 0; r < rounds; r++){ const g = F.map((f, i) => f - TR.Y[i]); const lv_ = nlTree(g, L, minLeaf, lam); depthLeaves = Math.max(depthLeaves, lv_.length); const val = b => { for (const l of lv_) if (b >= l.lo && b < l.hi) return l.w; return 0; }; BTR.forEach((b, i) => F[i] += lr * val(b)); BTE.forEach((b, i) => FT[i] += lr * val(b)); }
  const mse = (P, Y) => P.reduce((s, p, i) => s + (p - Y[i]) ** 2, 0) / Y.length;
  const res = { L, tr: mse(F, TR.Y), te: mse(FT, TE.Y), used: depthLeaves }; NL_CACHE.set(key, res); return res;
};
const NL_LS = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64];

/* data for the GOSS tool: 2000 rows; most gradients are tiny, 15% are big and carry the signal */
const GS = (() => {
  const r = rng(5), n = 2000, X = [], g = [];
  for (let i = 0; i < n; i++){ const x = r(); X.push(x); const big = r() < 0.15; g.push(big ? (x < 0.6 ? -1 : 1) * (1 + Math.abs(gauss(r))) : 0.05 * gauss(r)); }
  const NBG = 20, B = X.map(x => Math.min(NBG - 1, Math.floor(x * NBG)));
  const order = X.map((_, i) => i).sort((a, b) => Math.abs(g[b]) - Math.abs(g[a]));
  const full = histOf(B, g, g.map(() => 1), NBG), sc = scanHist(full.G, full.H, LAM);
  return { n, X, g, B, NBG, order, trueGain: sc.best.gain, trueB: sc.best.b };
})();
const GOSS_CACHE = new Map();
/* average relative error of the best-split gain, GOSS vs plain random sampling of the same size, over 40 draws */
const gossErr = (a, b) => {
  const key = a.toFixed(2) + ':' + b.toFixed(2); if (GOSS_CACHE.has(key)) return GOSS_CACHE.get(key);
  const { n, g, B, NBG, order, trueGain, trueB } = GS, nTop = Math.round(a * n), nS = Math.min(n - nTop, Math.round(b * n)), w = nS ? (1 - a) / b : 0;
  const R = 40, r = rng(1234 + Math.round(a * 1000) * 7 + Math.round(b * 1000));
  let eG = 0, eR = 0, okG = 0, okR = 0;
  const est = (rows, wts) => { const G = new Array(NBG).fill(0), H = new Array(NBG).fill(0); rows.forEach((i, j) => { G[B[i]] += wts[j] * g[i]; H[B[i]] += wts[j]; }); return scanHist(G, H, LAM).best; };
  const pick = (pool, m) => { const p = pool.slice(); for (let i = 0; i < m; i++){ const j = i + Math.floor(r() * (p.length - i)); [p[i], p[j]] = [p[j], p[i]]; } return p.slice(0, m); };
  const rest = order.slice(nTop), all = order.slice(), m = nTop + nS, wr = m ? n / m : 0;
  for (let t = 0; t < R; t++){
    const s = pick(rest, nS), rowsG = order.slice(0, nTop).concat(s), wG = rowsG.map((_, j) => j < nTop ? 1 : w);
    const bg = est(rowsG, wG); eG += Math.abs(bg.gain - trueGain) / trueGain; okG += bg.b === trueB ? 1 : 0;
    const rr = pick(all, m), br = est(rr, rr.map(() => wr)); eR += Math.abs(br.gain - trueGain) / trueGain; okR += br.b === trueB ? 1 : 0;
  }
  const res = { a, b, used: (nTop + nS) / n, errG: eG / R, errR: eR / R, okG: okG / R, okR: okR / R, w };
  GOSS_CACHE.set(key, res); return res;
};
const GOSS_BS = [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5];
const errZone = e => e < 0.05 ? 'ok' : e < 0.15 ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'max_bin: accuracy of the split vs speed', tag: 'Histogram bins',
    intro: { word: 'max_bin (number of bins per feature)', plain: 'Each feature is cut into at most max_bin buckets. More buckets: the split can be placed more precisely, but there are more candidates to scan and the bin numbers need more memory. Fewer buckets: faster and smaller, but the best threshold may fall inside a bucket and be missed.',
      maths: `Candidate splits per feature per node: ${T('k - 1')} instead of ${T('n - 1')}. Gain captured ${T(R`= \text{Gain}_{\text{hist}} / \text{Gain}_{\text{exact}} \le 1`)}.`,
      ml: 'LightGBM max_bin (default 255), sklearn HistGradientBoosting max_bins (at most 255), XGBoost max_bin (256). With k ≤ 256 a bin number fits in one byte.',
      eg: 'On 4000 rows with a jump at x = 0.537: 4 bins capture only part of the best gain, 64 or more bins capture almost all of it.',
      tg: { plain: 'Ovvoru feature-um maximum max_bin buckets-aa vettapadum. Adhiga buckets: split-a innum sariyaana idathula vekkalaam, aana scan panna adhiga candidates, bin numbers-ku adhiga memory. Kammi buckets: fast, chinnadhu, aana best threshold oru bucket-kulla vizhundhu miss aagalaam.',
        maths: `Node-ku, feature-ku candidate splits: ${T('n - 1')}-ku badhila ${T('k - 1')}. Gain captured ${T(R`= \text{Gain}_{\text{hist}} / \text{Gain}_{\text{exact}} \le 1`)}.`,
        ml: 'LightGBM max_bin (default 255), sklearn HistGradientBoosting max_bins (maximum 255), XGBoost max_bin (256). k ≤ 256-na bin number oru byte-la fit aagum.',
        eg: 'x = 0.537-la jump irukura 4000 rows-la: 4 bins best gain-la oru pangu mattum pidikkum, 64 illa adhukku mela bins kittatthatta muzhusaa pidikkum.' } },
    say: 'Move <b>log₂(max_bin)</b>. The curve shows how much of the exact best gain the histogram split captures; the panel shows the threshold found, the number of candidate splits and the memory per value. Then take the tour.',
    say_tg: '<b>log₂(max_bin)</b>-a nagatthunga. Exact best gain-la histogram split evlo pidikkudhu nu curve kaattum; kandupidicha threshold, candidate splits ennikkai, value-ku memory panel kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('64 to 255 bins: almost the exact split, still 1 byte per value', '64–255 bins: kittatthatta exact split, innum value-ku 1 byte')}</span><span class="z-mid">⚠ ${L2('16 to 63 bins: a little gain lost, faster', '16–63 bins: konjam gain nashtam, fast')}</span><span class="z-bad">❌ ${L2('below 16 bins: the split is placed roughly', '16 bins-ku keezha: split rough-aa vizhum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What changes with max_bin (impact table)', 'max_bin maarum bodhu enna maarum (impact table)')}</div><div class="imp"></div>`;
      const pts = BIN_KS.map(k => ({ x: Math.log2(k), y: binnedBest(k).ratio * 100, color: '#2e44b8' }));
      const segs = pts.slice(1).map((p, i) => ({ x1: pts[i].x, y1: pts[i].y, x2: p.x, y2: p.y, color: '#2e44b8', width: 2.5 }));
      const BANDS = [{ x1: 1, x2: 4, color: '#c9403a', label: '❌' }, { x1: 4, x2: 6, color: '#d97706', label: '⚠' }, { x1: 6, x2: 8, color: '#0f766e', label: '✅' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 8], y: [0, 105], xlabel: 'log2(max_bin)', ylabel: 'gain captured (%)', bands: BANDS, segs, points: pts, hlines: [{ y: 100, label: 'exact' }] });
      let v = 4;
      const go = () => {
        const k = Math.min(255, Math.max(2, Math.round(Math.pow(2, v)))), r = binnedBest(k), z = binZone(k);
        pl.draw({ points: pts.concat([{ x: Math.log2(k), y: r.ratio * 100, r: 8, color: '#d97706', label: `k = ${k}: ${f1(r.ratio * 100)}%` }]), vlines: [{ x: Math.log2(k), label: `max_bin = ${k}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>max_bin = ${k}</b>: the histogram split captures ${f1(r.ratio * 100)}% of the exact gain with ${k - 1} candidates instead of ${big(BIN_DATA.n - 1)}.`, `✅ <b>max_bin = ${k}</b>: ${big(BIN_DATA.n - 1)}-ku badhila ${k - 1} candidates-la histogram split exact gain-la ${f1(r.ratio * 100)}% pidikkudhu.`) : z === 'mid' ? L2(`⚠ <b>max_bin = ${k}</b>: ${f1(r.ratio * 100)}% of the exact gain. Fine for speed on huge data; on small data use more bins.`, `⚠ <b>max_bin = ${k}</b>: exact gain-la ${f1(r.ratio * 100)}%. Romba periya data-la speed-ku paravaa illa; chinna data-la adhiga bins use pannunga.`) : L2(`❌ <b>max_bin = ${k}</b>: the best threshold 0.537 falls inside a wide bin; only ${f1(r.ratio * 100)}% of the gain is captured.`, `❌ <b>max_bin = ${k}</b>: best threshold 0.537 oru akalamaana bin-kulla vizhudhu; gain-la ${f1(r.ratio * 100)}% mattum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${f1(r.ratio * 100)}% ${L2('of the exact gain', 'exact gain-la')}</div>${tex(`\\frac{\\text{Gain}_{\\text{hist}}}{\\text{Gain}_{\\text{exact}}} = \\frac{${f1(r.gain)}}{${f1(exactBest.gain)}} = ${f3(r.ratio)}`)}<p class="stepinfo">${L2(`Exact threshold ${f3(exactBest.thr)}; histogram threshold ${f3(r.thr)}. Candidates per node: ${k - 1} vs ${big(BIN_DATA.n - 1)}. Memory per value: ${k <= 256 ? '1 byte (uint8)' : '2 bytes'} vs 8 bytes (float64).`, `Exact threshold ${f3(exactBest.thr)}; histogram threshold ${f3(r.thr)}. Node-ku candidates: ${k - 1} vs ${big(BIN_DATA.n - 1)}. Value-ku memory: ${k <= 256 ? '1 byte (uint8)' : '2 bytes'} vs 8 bytes (float64).`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>max_bin</th><th>${L2('candidates', 'candidates')}</th><th>${L2('threshold found', 'kidaicha threshold')}</th><th>${L2('gain captured', 'gain captured')}</th><th>zone</th></tr>${BIN_KS.map(kk => { const q = binnedBest(kk); return `<tr class="${kk === k ? 'cur' : ''}"><td>${kk}</td><td>${kk - 1}</td><td>${f3(q.thr)}</td><td>${f1(q.ratio * 100)}%</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[binZone(kk)]}</td></tr>`; }).join('')}<tr><td>${L2('exact', 'exact')}</td><td>${big(BIN_DATA.n - 1)}</td><td>${f3(exactBest.thr)}</td><td>100%</td><td>—</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'log2(max_bin)', min: 1, max: 8, step: 0.25, value: v, fmt: x => `${x} → ${Math.min(255, Math.round(Math.pow(2, x)))} bins`, onInput: x => { v = x; go(); } });
      go();
      const r4 = binnedBest(4), r64 = binnedBest(64);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · 2 bins.</b> Only one candidate: the median of x. It is far from the jump at 0.537, so a lot of gain is lost.', '<b>1 · 2 bins.</b> Oru candidate mattum: x-oda median. Adhu 0.537 jump-la irundhu dhooram, so niraiya gain nashtam.'), tex: `k - 1 = 1`, draw: { points: [pts[0]] } },
        { t: L2(`<b>2 · 4 bins.</b> Edges at the quartiles. The best edge is 0.5 (near 0.537): ${f1(r4.ratio * 100)}% of the gain.`, `<b>2 · 4 bins.</b> Quartiles-la edges. Best edge 0.5 (0.537 pakkathula): gain-la ${f1(r4.ratio * 100)}%.`), tex: `\\text{captured} = ${f3(r4.ratio)}`, draw: { segs: segs.slice(0, 1), points: pts.slice(0, 2) } },
        { t: L2(`<b>3 · 64 bins.</b> Edges every 1/64 of the data: one lies within about 0.01 of 0.537, so ${f1(r64.ratio * 100)}% of the gain.`, `<b>3 · 64 bins.</b> Data-la ovvoru 1/64-kkum oru edge: onnu 0.537-ku kittatthatta 0.01 pakkathula, so gain-la ${f1(r64.ratio * 100)}%.`), tex: `\\text{captured} = ${f3(r64.ratio)}`, draw: { segs: segs.slice(0, 5), points: pts.slice(0, 6) } },
        { t: L2('<b>4 · 255 bins.</b> Practically the exact split, with 254 candidates instead of 3999, and one byte per value. This is why the default is 255.', '<b>4 · 255 bins.</b> Kittatthatta exact split, 3999-ku badhila 254 candidates, value-ku oru byte. Adhanaala dhaan default 255.'), tex: `254 \\ll 3999`, draw: { segs, points: pts } },
      ], { title: L2('How max_bin works on this graph', 'max_bin indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Leaf-wise vs level-wise: step by step', tag: 'Tree growth',
    intro: { word: 'Best-first (leaf-wise) tree growth', plain: 'Both trees start from one leaf. Press "Next split" to add one leaf to each. Leaf-wise picks the leaf with the biggest gain anywhere; level-wise finishes each depth from left to right before going deeper.',
      maths: `Leaf-wise: ${T(R`\ell^* = \arg\max_{\ell} \text{Gain}(\ell)`)}. With λ = 0 and squared loss, ${T(R`\text{Gain} = \tfrac12\,\Delta\text{SSE}`)}, so ${T(R`\text{SSE}_m = \text{SSE}_0 - 2\sum \text{Gain}`)}.`,
      ml: 'LightGBM and sklearn HistGradientBoosting grow leaf-wise; XGBoost grows level-wise by default. The leaf budget is num_leaves / max_leaf_nodes.',
      eg: 'At 4 leaves: leaf-wise SSE 13.33, level-wise 411.20 on the 12 points.',
      tg: { plain: 'Rendu trees-um oru leaf-la start aagum. "Next split" press panna ovvonnukkum oru leaf serum. Leaf-wise enga irundhaalum periya gain leaf-a edukkum; level-wise aazhama pogaradhukku munnaadi ovvoru depth-ayum left-la irundhu right varaikkum mudikkum.',
        maths: `Leaf-wise: ${T(R`\ell^* = \arg\max_{\ell} \text{Gain}(\ell)`)}. λ = 0, squared loss-la ${T(R`\text{Gain} = \tfrac12\,\Delta\text{SSE}`)}, so ${T(R`\text{SSE}_m = \text{SSE}_0 - 2\sum \text{Gain}`)}.`,
        ml: 'LightGBM, sklearn HistGradientBoosting leaf-wise-aa valarum; XGBoost default level-wise. Leaf budget = num_leaves / max_leaf_nodes.',
        eg: '4 leaves-la: 12 points-la leaf-wise SSE 13.33, level-wise 411.20.' } },
    say: 'Press <b>Next split</b> (up to 8 leaves) or <b>Start again</b>. The graph shows the 12 points and each tree\'s prediction (teal = leaf-wise, blue dashed = level-wise). The trees and the table show which leaf each method chose and why.',
    say_tg: '<b>Next split</b> (8 leaves varaikkum) illa <b>Start again</b> press pannunga. Graph 12 points-um ovvoru tree-oda prediction-um kaattum (teal = leaf-wise, blue dashed = level-wise). Ovvoru method endha leaf-a choose pannuchu, yen nu trees-um table-um kaattum.',
    widget(el){
      el.innerHTML = `<div class="actl"><button class="btn pri" data-b="next">${L2('Next split ▶', 'Next split ▶')}</button><button class="btn ghost" data-b="reset">${L2('↺ Start again', '↺ Start again')}</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('both methods agree / leaf-wise ahead', 'rendum orey maadhiri / leaf-wise munnaadi')}</span><span class="z-mid">⚠ ${L2('level-wise spends a leaf on a tiny gain', 'level-wise chinna gain-ku oru leaf selavu')}</span><span class="z-bad">❌ ${L2('tiny gains on both: further splits only fit noise', 'rendulayum chinna gains: innum split noise-a mattum fit pannum')}</span></div></div><div><div class="zv"></div><div class="pickrow" style="align-items:flex-start"><div><div class="lhead">${L2('Leaf-wise', 'Leaf-wise')}</div><div class="tl"></div></div><div><div class="lhead">${L2('Level-wise', 'Level-wise')}</div><div class="tv"></div></div></div></div></div><div class="outlab">${L2('Split by split (impact table)', 'Split by split (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 13], y: [0, 100], xlabel: 'x', ylabel: 'y', points: GX.map((x, i) => ({ x, y: GY[i], color: '#344054', r: 5 })) });
      let s = 0;
      const leafSegs = (mode, upto, color, dash) => { const t = growTree(mode, upto + 1), out = []; const walk = n => { if (n.left){ walk(n.left); walk(n.right); } else { const xs = n.idx.map(i => GX[i]); out.push({ x1: Math.min(...xs) - 0.5, y1: meanY(n.idx), x2: Math.max(...xs) + 0.5, y2: meanY(n.idx), color, width: 3, dash }); } }; walk(t.root); return out; };
      const go = () => {
        const A = LEAFW.hist[s], B = LEVELW.hist[s];
        pl.draw({ segs: leafSegs('leaf', s, '#0f766e', false).concat(leafSegs('level', s, '#2e44b8', true)) });
        el.querySelector('.tl').innerHTML = treeSVG('leaf', s, null);
        el.querySelector('.tv').innerHTML = treeSVG('level', s, null);
        const gA = A.node ? A.node.gain : 0, gB = B.node ? B.node.gain : 0;
        const z = s === 0 ? 'ok' : gA < 5 && gB < 5 ? 'bad' : gB < gA / 10 ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${s === 0 ? L2(`One leaf (the mean ${f2(meanY(GX.map((_, i) => i)))}). SSE = ${f2(A.sse)}. Press Next split.`, `Oru leaf (mean ${f2(meanY(GX.map((_, i) => i)))}). SSE = ${f2(A.sse)}. Next split press pannunga.`)
          : z === 'mid' ? L2(`⚠ <b>${A.leaves} leaves.</b> Leaf-wise split x &lt; ${A.node.at} (gain ${f2(gA)}); level-wise had to split x &lt; ${B.node.at} (gain only ${f2(gB)}). SSE ${f2(A.sse)} vs ${f2(B.sse)}.`, `⚠ <b>${A.leaves} leaves.</b> Leaf-wise x &lt; ${A.node.at} split (gain ${f2(gA)}); level-wise x &lt; ${B.node.at} split pannanum (gain ${f2(gB)} mattum). SSE ${f2(A.sse)} vs ${f2(B.sse)}.`)
          : z === 'bad' ? L2(`❌ <b>${A.leaves} leaves.</b> Gains are tiny now (${f2(gA)}, ${f2(gB)}): new leaves only separate points that differ by 1 or 2. On new data this is noise.`, `❌ <b>${A.leaves} leaves.</b> Ippo gains romba chinnadhu (${f2(gA)}, ${f2(gB)}): pudhu leaves 1, 2 vithyaasam irukura points-a mattum pirikkum. Pudhu data-la idhu noise.`)
          : L2(`✅ <b>${A.leaves} leaves.</b> Leaf-wise: x &lt; ${A.node.at} (gain ${f2(gA)}). Level-wise: x &lt; ${B.node.at} (gain ${f2(gB)}). SSE ${f2(A.sse)} vs ${f2(B.sse)}.`, `✅ <b>${A.leaves} leaves.</b> Leaf-wise: x &lt; ${A.node.at} (gain ${f2(gA)}). Level-wise: x &lt; ${B.node.at} (gain ${f2(gB)}). SSE ${f2(A.sse)} vs ${f2(B.sse)}.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('leaves', 'leaves')}</th><th>${L2('leaf-wise split (gain)', 'leaf-wise split (gain)')}</th><th>SSE</th><th>${L2('level-wise split (gain)', 'level-wise split (gain)')}</th><th>SSE</th></tr>${LEAFW.hist.map((h, i) => `<tr class="${i === s ? 'cur' : ''}"><td>${h.leaves}</td><td>${h.node ? `x &lt; ${h.node.at} (${f2(h.node.gain)})` : '—'}</td><td>${f2(h.sse)}</td><td>${LEVELW.hist[i] && LEVELW.hist[i].node ? `x &lt; ${LEVELW.hist[i].node.at} (${f2(LEVELW.hist[i].node.gain)})` : '—'}</td><td>${LEVELW.hist[i] ? f2(LEVELW.hist[i].sse) : '—'}</td></tr>`).join('')}</table>`;
        const nb = el.querySelector('[data-b="next"]'); nb.disabled = s >= LEAFW.hist.length - 1;
      };
      el.querySelector('[data-b="next"]').onclick = () => { if (s < LEAFW.hist.length - 1){ s++; go(); } };
      el.querySelector('[data-b="reset"]').onclick = () => { s = 0; go(); };
      go();
    } },

  { t: 'num_leaves: training vs test error', tag: 'Overfitting',
    intro: { word: 'num_leaves and min_data_in_leaf', plain: 'More leaves per tree let each tree bend more to the training data. At first that helps on new data too; after a point the trees start memorising noise, so the training error keeps falling while the test error rises. A minimum number of rows per leaf puts a brake on that.',
      maths: `Training error keeps falling as num_leaves grows; test error ${T(R`\approx \text{bias}^2 + \text{variance} + \sigma^2`)} falls, then rises. Here σ² = 0.4² = 0.16 is the noise floor.`,
      ml: 'Tune num_leaves (LightGBM) / max_leaf_nodes (sklearn) with a validation set; raise min_data_in_leaf / min_samples_leaf on small or noisy data.',
      eg: '160 training rows, 30 boosting rounds, learning rate 0.3: 2 leaves underfit, about 3 to 8 leaves are best, 32 or more leaves overfit badly when min_data_in_leaf = 1.',
      tg: { plain: 'Tree-ku adhiga leaves irundhaa ovvoru tree-um training data-ku adhigamaa valayum. Modhalla adhu pudhu data-layum udhavum; oru alavukku appuram trees noise-a mana-paadam panna aarambikkum: training error korayum, test error yerum. Leaf-ku minimum rows andha velaikku brake podum.',
        maths: `num_leaves valara valara training error korayum; test error ${T(R`\approx \text{bias}^2 + \text{variance} + \sigma^2`)} modhalla korayum, appuram yerum. Inga σ² = 0.4² = 0.16 noise floor.`,
        ml: 'num_leaves (LightGBM) / max_leaf_nodes (sklearn)-a validation set vechu tune pannunga; chinna illa noisy data-la min_data_in_leaf / min_samples_leaf-a yetthunga.',
        eg: '160 training rows, 30 boosting rounds, learning rate 0.3: 2 leaves underfit, kittatthatta 3 to 8 leaves best, min_data_in_leaf = 1-la 32 illa adhukku mela leaves romba overfit.' } },
    say: 'Move <b>num_leaves</b> and <b>min_data_in_leaf</b>. Each point is a full boosted model (30 trees) trained from scratch in your browser. Green = training error, red = test error on 800 new rows. Then take the tour.',
    say_tg: '<b>num_leaves</b>, <b>min_data_in_leaf</b>-a nagatthunga. Ovvoru point-um unga browser-la scratch-la irundhu train aana oru full boosted model (30 trees). Green = training error, red = 800 pudhu rows-la test error. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('test error within 5% of the best', 'test error best-oda 5%-kulla')}</span><span class="z-mid">⚠ ${L2('within 20%: a bit under- or overfit', '20%-kulla: konjam under illa overfit')}</span><span class="z-bad">❌ ${L2('more than 20% worse', '20%-ku mela mosam')}</span></div></div><div><div class="sl"></div><div class="sl2"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every num_leaves for this min_data_in_leaf (impact table)', 'Indha min_data_in_leaf-ku ovvoru num_leaves (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 66], y: [0, 0.4], xlabel: 'num_leaves', ylabel: 'mean squared error' });
      let L = 8, m = 1;
      const curve = () => NL_LS.map(l => nlBoost(l, m));
      const zoneOf = (te, best) => te <= best * 1.05 ? 'ok' : te <= best * 1.2 ? 'mid' : 'bad';
      const go = () => {
        const C = curve(), best = Math.min(...C.map(c => c.te)), cur = nlBoost(L, m), z = zoneOf(cur.te, best);
        const mids = NL_LS.map((l, i) => [i ? (NL_LS[i - 1] + l) / 2 : 0, i < NL_LS.length - 1 ? (l + NL_LS[i + 1]) / 2 : 66]);
        const bands = C.map((c, i) => ({ x1: mids[i][0], x2: mids[i][1], color: { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' }[zoneOf(c.te, best)] }));
        const sg = (key, color) => C.slice(1).map((c, i) => ({ x1: C[i].L, y1: C[i][key], x2: c.L, y2: c[key], color, width: 2.5 }));
        pl.draw({ bands, segs: sg('tr', '#0f766e').concat(sg('te', '#c9403a')), points: C.map(c => ({ x: c.L, y: c.tr, color: '#0f766e', r: 4 })).concat(C.map(c => ({ x: c.L, y: c.te, color: '#c9403a', r: 4 }))).concat([{ x: L, y: cur.te, r: 8, color: '#c9403a', label: `test ${f3(cur.te)}` }, { x: L, y: cur.tr, r: 8, color: '#0f766e', label: `train ${f3(cur.tr)}`, left: L > 40 }]), hlines: [{ y: 0.16, color: '#667085', label: 'noise σ² = 0.16' }], vlines: [{ x: L, label: `num_leaves = ${L}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>num_leaves = ${L}</b>: test error ${f3(cur.te)}, close to the best ${f3(best)}.`, `✅ <b>num_leaves = ${L}</b>: test error ${f3(cur.te)}, best ${f3(best)}-ku pakkathula.`) : cur.tr > best ? L2(`⚠ <b>num_leaves = ${L}</b>: training and test error are both high: the trees are too small (underfitting).`, `⚠ <b>num_leaves = ${L}</b>: training, test error rendum adhigam: trees romba chinnadhu (underfitting).`) : z === 'mid' ? L2(`⚠ <b>num_leaves = ${L}</b>: training error ${f3(cur.tr)} but test error ${f3(cur.te)}: starting to overfit.`, `⚠ <b>num_leaves = ${L}</b>: training error ${f3(cur.tr)}, aana test error ${f3(cur.te)}: overfit aaga aarambikkudhu.`) : L2(`❌ <b>num_leaves = ${L}</b>: training error ${f3(cur.tr)}, test error ${f3(cur.te)}: the trees memorise noise. Lower num_leaves or raise min_data_in_leaf.`, `❌ <b>num_leaves = ${L}</b>: training error ${f3(cur.tr)}, test error ${f3(cur.te)}: trees noise-a mana-paadam pannudhu. num_leaves-a korainga illa min_data_in_leaf-a yetthunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('gap', 'gap')} = ${f3(cur.te - cur.tr)}</div>${tex(`\\text{test} - \\text{train} = ${f3(cur.te)} - ${f3(cur.tr)} = ${f3(cur.te - cur.tr)}`)}<p class="stepinfo">${L2(`Largest tree actually grown: ${cur.used} leaves (min_data_in_leaf = ${m} can stop splits early). Best test error on this curve: ${f3(best)}.`, `Unmaiyila valarndha periya tree: ${cur.used} leaves (min_data_in_leaf = ${m} splits-a seekiram nirutthalaam). Indha curve-la best test error: ${f3(best)}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>num_leaves</th><th>${L2('train MSE', 'train MSE')}</th><th>${L2('test MSE', 'test MSE')}</th><th>${L2('gap', 'gap')}</th><th>zone</th></tr>${C.map(c => `<tr class="${c.L === L ? 'cur' : ''}"><td>${c.L}</td><td>${f3(c.tr)}</td><td>${f3(c.te)}</td><td>${f3(c.te - c.tr)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneOf(c.te, best)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'num_leaves', min: 2, max: 64, step: 1, value: L, fmt: v => String(v), onInput: v => { L = Math.round(v); go(); } });
      MK.slider(el.querySelector('.sl2'), { label: 'min_data_in_leaf', min: 1, max: 30, step: 1, value: m, fmt: v => String(v), onInput: v => { m = Math.round(v); go(); } });
      go();
      const c2 = nlBoost(2, 1), c4 = nlBoost(4, 1), c64 = nlBoost(64, 1), c64b = nlBoost(64, 20);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2(`<b>1 · 2 leaves (stumps).</b> Train ${f3(c2.tr)}, test ${f3(c2.te)}: each tree can make only one cut; 30 trees cannot follow the wiggly curve. Underfitting.`, `<b>1 · 2 leaves (stumps).</b> Train ${f3(c2.tr)}, test ${f3(c2.te)}: ovvoru tree-um oru cut mattum; 30 trees valanja curve-a follow panna mudiyaadhu. Underfitting.`), tex: `\\text{test} = ${f3(c2.te)}`, draw: { points: [{ x: 2, y: c2.tr, color: '#0f766e' }, { x: 2, y: c2.te, color: '#c9403a' }] } },
        { t: L2(`<b>2 · 4 leaves.</b> Test error ${f3(c4.te)}, near the noise floor 0.16: the sweet spot.`, `<b>2 · 4 leaves.</b> Test error ${f3(c4.te)}, noise floor 0.16-ku pakkathula: sweet spot.`), tex: `\\text{test} = ${f3(c4.te)}`, draw: { points: [{ x: 4, y: c4.tr, color: '#0f766e' }, { x: 4, y: c4.te, color: '#c9403a' }] } },
        { t: L2(`<b>3 · 64 leaves, min_data_in_leaf = 1.</b> Training error ${f3(c64.tr)} (almost every row has its own leaf), test error ${f3(c64.te)}: overfitting.`, `<b>3 · 64 leaves, min_data_in_leaf = 1.</b> Training error ${f3(c64.tr)} (kittatthatta ovvoru row-kkum thani leaf), test error ${f3(c64.te)}: overfitting.`), tex: `${f3(c64.te)} - ${f3(c64.tr)} = ${f3(c64.te - c64.tr)}`, draw: { points: [{ x: 64, y: c64.tr, color: '#0f766e' }, { x: 64, y: c64.te, color: '#c9403a' }] } },
        { t: L2(`<b>4 · 64 leaves, min_data_in_leaf = 20.</b> Test error ${f3(c64b.te)}: the brake stops tiny leaves, so even a large num_leaves is safe.`, `<b>4 · 64 leaves, min_data_in_leaf = 20.</b> Test error ${f3(c64b.te)}: brake chinna leaves-a nirutthum, so periya num_leaves-um safe.`), tex: `\\text{test} = ${f3(c64b.te)}`, draw: { points: [{ x: 64, y: c64b.tr, color: '#0f766e' }, { x: 64, y: c64b.te, color: '#c9403a' }] } },
      ], { title: L2('How num_leaves works on this graph', 'num_leaves indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'GOSS: choose a and b', tag: 'Sampling',
    intro: { word: 'GOSS rates a (top_rate) and b (other_rate)', plain: 'a = share of rows kept because their |g| is largest; b = share of all rows drawn at random from the rest. Each tree uses a + b of the data. Too little data and the split estimate gets noisy.',
      maths: `${T(R`\tilde G = \sum_{A} g_i + \frac{1-a}{b}\sum_{B} g_i`)}; rows used ${T(R`= (a+b)\,n`)}; error measured as ${T(R`|\widetilde{\text{Gain}} - \text{Gain}| / \text{Gain}`)} averaged over 40 draws.`,
      ml: 'LightGBM defaults top_rate = 0.2, other_rate = 0.1. GOSS is most useful when most rows already have tiny gradients (later boosting rounds).',
      eg: 'Here 15% of the 2000 rows have big gradients. With a = 0.2 GOSS keeps all of them, and its estimate beats random sampling of the same size.',
      tg: { plain: 'a = |g| periyadhaa irukuradhaala vechukkura rows pangu; b = meedhila irundhu random-aa edukkura (ella rows-la) pangu. Ovvoru tree-um data-la a + b use pannum. Romba kammi data-na split estimate noisy aagum.',
        maths: `${T(R`\tilde G = \sum_{A} g_i + \frac{1-a}{b}\sum_{B} g_i`)}; use aagura rows ${T(R`= (a+b)\,n`)}; error = ${T(R`|\widetilde{\text{Gain}} - \text{Gain}| / \text{Gain}`)}, 40 draws average.`,
        ml: 'LightGBM defaults top_rate = 0.2, other_rate = 0.1. Perumbaalum rows-ku already chinna gradients irukkumbodhu (pinnaadi boosting rounds) GOSS romba useful.',
        eg: 'Inga 2000 rows-la 15%-ku periya gradients. a = 0.2-la GOSS avanga ellaraiyum vechukkum; adhoda estimate adhe size random sampling-a vida nalladhu.' } },
    say: 'Move <b>a</b> and <b>b</b>. The graph shows, for your a and every b, the average error of the best-split gain: teal = GOSS, red dashed = plain random sampling of the same number of rows. The table also shows how often the right split was found.',
    say_tg: '<b>a</b>, <b>b</b>-a nagatthunga. Unga a-kkum ovvoru b-kkum best-split gain-oda average error graph kaattum: teal = GOSS, red dashed = adhe rows ennikkai-oda plain random sampling. Sariyaana split evlo thadava kidaichudhu nu table-um kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('GOSS error below 5%', 'GOSS error 5%-ku keezha')}</span><span class="z-mid">⚠ ${L2('5% to 15%: usable, noisy', '5%–15%: use pannalaam, noisy')}</span><span class="z-bad">❌ ${L2('above 15%: too few rows', '15%-ku mela: romba kammi rows')}</span></div></div><div><div class="sl"></div><div class="sl2"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every b for this a (impact table)', 'Indha a-kku ovvoru b (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.52], y: [0, 0.5], xlabel: 'b (other_rate)', ylabel: 'relative error of the gain' });
      let a = 0.2, b = 0.1;
      const go = () => {
        const C = GOSS_BS.map(bb => gossErr(a, bb)), cur = gossErr(a, b), z = errZone(cur.errG);
        pl.draw({ hbands: [{ y1: 0, y2: 0.05, color: '#0f766e', label: '✅' }, { y1: 0.05, y2: 0.15, color: '#d97706', label: '⚠' }, { y1: 0.15, y2: 0.5, color: '#c9403a', label: '❌' }],
          segs: C.slice(1).flatMap((c, i) => [{ x1: C[i].b, y1: Math.min(0.5, C[i].errG), x2: c.b, y2: Math.min(0.5, c.errG), color: '#0f766e', width: 2.5 }, { x1: C[i].b, y1: Math.min(0.5, C[i].errR), x2: c.b, y2: Math.min(0.5, c.errR), color: '#c9403a', width: 2, dash: true }]),
          points: C.map(c => ({ x: c.b, y: Math.min(0.5, c.errG), color: '#0f766e', r: 4 })).concat(C.map(c => ({ x: c.b, y: Math.min(0.5, c.errR), color: '#c9403a', r: 4 }))).concat([{ x: b, y: Math.min(0.5, cur.errG), r: 8, color: '#0f766e', label: `GOSS ${pct(cur.errG)}` }, { x: b, y: Math.min(0.5, cur.errR), r: 8, color: '#c9403a', label: `random ${pct(cur.errR)}`, left: b > 0.3 }]), vlines: [{ x: b, label: `b = ${b}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ a = ${a}, b = ${b}: each tree uses ${pct(cur.used)} of the rows and the gain is off by only ${pct(cur.errG)} on average (random sampling: ${pct(cur.errR)}).`, `✅ a = ${a}, b = ${b}: ovvoru tree-um ${pct(cur.used)} rows use pannum, gain average-aa ${pct(cur.errG)} mattum thappu (random sampling: ${pct(cur.errR)}).`) : z === 'mid' ? L2(`⚠ a = ${a}, b = ${b}: ${pct(cur.used)} of the rows, error ${pct(cur.errG)}. Fast, but the split estimate is noisy.`, `⚠ a = ${a}, b = ${b}: ${pct(cur.used)} rows, error ${pct(cur.errG)}. Fast, aana split estimate noisy.`) : L2(`❌ a = ${a}, b = ${b}: only ${pct(cur.used)} of the rows; error ${pct(cur.errG)}. ${a < 0.15 ? 'a is below the 15% of rows with big gradients, so some important rows are not kept.' : 'Too few small-gradient rows are sampled.'}`, `❌ a = ${a}, b = ${b}: ${pct(cur.used)} rows mattum; error ${pct(cur.errG)}. ${a < 0.15 ? 'a, periya gradient irukura 15% rows-ku keezha, so sila mukkiyamaana rows vechukkapadala.' : 'Romba kammi chinna-gradient rows sample aagudhu.'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('weight', 'weight')} = ${cur.w ? f3(cur.w) : '—'}</div>${tex(`w = \\frac{1 - ${a}}{${b}} = ${cur.w ? f3(cur.w) : '\\infty'},\\quad \\text{rows} = (${a} + ${b}) \\times ${GS.n} = ${Math.round(cur.used * GS.n)}`)}<p class="stepinfo">${L2(`Right split found: GOSS ${pct(cur.okG)} of draws, random ${pct(cur.okR)}. True best gain ${f2(GS.trueGain)}.`, `Sariyaana split kidaichadhu: GOSS ${pct(cur.okG)} draws, random ${pct(cur.okR)}. Unmaiyaana best gain ${f2(GS.trueGain)}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>b</th><th>${L2('rows used', 'use aana rows')}</th><th>w</th><th>${L2('GOSS error', 'GOSS error')}</th><th>${L2('random error', 'random error')}</th><th>${L2('right split (GOSS / random)', 'sari split (GOSS / random)')}</th><th>zone</th></tr>${C.map(c => `<tr class="${Math.abs(c.b - b) < 1e-9 ? 'cur' : ''}"><td>${c.b}</td><td>${pct(c.used)}</td><td>${f2(c.w)}</td><td>${pct(c.errG)}</td><td>${pct(c.errR)}</td><td>${pct(c.okG)} / ${pct(c.okR)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[errZone(c.errG)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'a (top_rate)', min: 0.05, max: 0.5, step: 0.05, value: a, fmt: v => v.toFixed(2), onInput: v => { a = Math.round(v * 100) / 100; go(); } });
      MK.slider(el.querySelector('.sl2'), { label: 'b (other_rate)', min: 0.02, max: 0.5, step: 0.01, value: b, fmt: v => v.toFixed(2), onInput: v => { b = Math.round(v * 100) / 100; go(); } });
      go();
    } },

  { t: 'Solve it by hand: histogram gain calculator', tag: 'Exam working',
    intro: { word: 'The histogram split, the exam way', plain: 'An exam question gives a few rows (x, and either y or the gradients), the bin edges and λ. You write the bin of each row, the table of G and H per bin, the gain at every boundary, the best split and the two leaf values.',
      maths: '(1) bin = number of edges ≤ x → (2) G_b = Σ g, H_b = Σ h → (3) for each boundary: G_L, H_L by running sums, G_R = G − G_L → (4) Gain = ½[G_L²/(H_L+λ) + G_R²/(H_R+λ) − G²/(H+λ)] − γ → (5) w = −G/(H+λ).',
      ml: 'This is exactly what best_split_hist does; the tool prints it in the order you should write it.',
      eg: 'The default rows are the 10 deliveries (x, g = 31 − y, h = 1) with edges 3, 5, 7.5 and λ = 1: best split x < 5, gain 280.17.',
      tg: { plain: 'Exam question konjam rows (x, matrum y illa gradients), bin edges, λ kudukkum. Ovvoru row-oda bin, ovvoru bin-kkum G, H table, ovvoru boundary-layum gain, best split, rendu leaf values ezhudhanum.',
        maths: '(1) bin = x-ku ≤ irukura edges ennikkai → (2) G_b = Σ g, H_b = Σ h → (3) ovvoru boundary-kkum: running sums-la G_L, H_L, G_R = G − G_L → (4) Gain = ½[G_L²/(H_L+λ) + G_R²/(H_R+λ) − G²/(H+λ)] − γ → (5) w = −G/(H+λ).',
        ml: 'best_split_hist pannuradhu idhe dhaan; ezhudha vendiya order-laye tool print pannum.',
        eg: 'Default rows 10 deliveries (x, g = 31 − y, h = 1), edges 3, 5, 7.5, λ = 1: best split x < 5, gain 280.17.' } },
    say: 'Type one row per line: <code>x g</code> or <code>x g h</code> (h = 1 if left out). Type the bin edges separated by commas, λ and γ. Every exam step appears below.',
    say_tg: 'Line-ku oru row type pannunga: <code>x g</code> illa <code>x g h</code> (vittaa h = 1). Bin edges-a comma vittu, λ, γ type pannunga. Ella exam steps-um keezha varum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Rows: x g [h] (one per line)', 'Rows: x g [h] (line-ku onnu)')}<textarea data-k="rows" rows="8" style="font:inherit;font-family:var(--mono);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:#fffdf3">${DX.map((x, i) => `${x} ${DG[i]}`).join('\n')}</textarea></label><label>${L2('bin edges', 'bin edges')}<input type="text" data-k="edges" value="3, 5, 7.5"></label><label>λ<input type="number" step="0.5" min="0" data-k="lam" value="1"></label><label>γ<input type="number" step="1" min="0" data-k="gam" value="0"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('best gain > γ: make the split', 'best gain > γ: split pannu')}</span><span class="z-mid">⚠ ${L2('split found, but some bins are empty (fewer real candidates)', 'split kidaichudhu, aana sila bins empty (kammi real candidates)')}</span><span class="z-bad">❌ ${L2('no gain above γ: keep the node as a leaf', 'γ-ku mela gain illa: node-a leaf-aave vechukko')}</span></div><div class="outlab">${L2('Every boundary (impact table)', 'Ovvoru boundary (impact table)')}</div><div class="imp"></div>`;
      const q = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const rows = String(q('rows').value || '').split(/\r?\n/).map(l => l.trim().split(/[\s,]+/).map(Number)).filter(r => r.length >= 2 && r.slice(0, 2).every(Number.isFinite)).map(r => ({ x: r[0], g: r[1], h: Number.isFinite(r[2]) ? r[2] : 1 }));
        const edges = String(q('edges').value || '').split(/[\s,;]+/).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
        const lam = Math.max(0, +q('lam').value || 0), gam = Math.max(0, +q('gam').value || 0);
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        if (!rows.length || !edges.length || rows.length > 40 || edges.length > 15){ box.innerHTML = `<p>${L2('Type 1 to 40 rows (x g [h]) and 1 to 15 bin edges.', '1 to 40 rows (x g [h]), 1 to 15 bin edges type pannunga.')}</p>`; zv.innerHTML = ''; imp.innerHTML = ''; return; }
        const k = edges.length + 1, bins = rows.map(r => binOfE(r.x, edges));
        const Hh = histOf(bins, rows.map(r => r.g), rows.map(r => r.h), k), sc = scanHist(Hh.G, Hh.H, lam, gam);
        const name = b => b === 0 ? `x < ${edges[0]}` : b === k - 1 ? `x ≥ ${edges[k - 2]}` : `${edges[b - 1]} ≤ x < ${edges[b]}`;
        const empty = Hh.H.filter(v => v === 0).length;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`${rows.length} rows, ${k} bins. Bin of each row = number of edges ≤ x:`, `${rows.length} rows, ${k} bins. Ovvoru row-oda bin = x-ku ≤ irukura edges ennikkai:`)}</div><div class="mh-sm">${rows.map((r, i) => `x=${r.x}→${bins[i] + 1}`).join(', ')}</div></li>`;
        h += `<li><div class="mh-st">${L2('Histogram (G = Σg, H = Σh per bin):', 'Histogram (bin-ku G = Σg, H = Σh):')}</div>${Hh.G.map((G, b) => `<div class="mh-sm">${L2('bin', 'bin')} ${b + 1} (${name(b)}): G = ${f2(G)}, H = ${f2(Hh.H[b])}</div>`).join('')}</li>`;
        h += `<li><div class="mh-st">${L2('Totals and the parent term:', 'Totals, parent term:')}</div>${tex(`G = ${f2(sc.Gt)},\\ H = ${f2(sc.Ht)},\\quad \\frac{G^2}{H+\\lambda} = \\frac{${f2(sc.Gt)}^2}{${f2(sc.Ht + lam)}} = ${f2(sc.Gt * sc.Gt / (sc.Ht + lam))}`)}</li>`;
        h += `<li><div class="mh-st">${L2('Gain at each boundary:', 'Ovvoru boundary-layum gain:')}</div>${sc.out.map(o => tex(`x < ${edges[o.b]}:\\ \\tfrac12\\Big[\\tfrac{${f2(o.GL)}^2}{${f2(o.HL + lam)}} + \\tfrac{${f2(o.GR)}^2}{${f2(o.HR + lam)}} - ${f2(sc.Gt * sc.Gt / (sc.Ht + lam))}\\Big]${gam ? ` - ${gam}` : ''} = ${f2(o.gain)}`)).join('')}</li>`;
        const B = sc.best, ok = B.gain > 0;
        h += `<li><div class="mh-st">${L2('Best split and leaf values w = −G/(H+λ):', 'Best split, leaf values w = −G/(H+λ):')}</div>${ok ? tex(`x < ${edges[B.b]}:\\quad w_L = -\\frac{${f2(B.GL)}}{${f2(B.HL + lam)}} = ${f2(leafW(B.GL, B.HL, lam))},\\quad w_R = -\\frac{${f2(B.GR)}}{${f2(B.HR + lam)}} = ${f2(leafW(B.GR, B.HR, lam))}`) : tex(`w = -\\frac{${f2(sc.Gt)}}{${f2(sc.Ht + lam)}} = ${f2(leafW(sc.Gt, sc.Ht, lam))}`)}</li></ol>`;
        h += `<div class="mh-ans">${ok ? L2(`Split at x < ${edges[B.b]}, gain ${f2(B.gain)}`, `x < ${edges[B.b]}-la split, gain ${f2(B.gain)}`) : L2('No split: keep one leaf', 'Split illa: oru leaf-aave vechukko')}</div>`;
        box.innerHTML = h;
        const z = !ok ? 'bad' : empty ? 'mid' : 'ok';
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Best boundary x &lt; ${edges[B.b]} with gain ${f2(B.gain)} (${sc.out.length} candidates checked).`, `✅ Best boundary x &lt; ${edges[B.b]}, gain ${f2(B.gain)} (${sc.out.length} candidates check aachu).`) : z === 'mid' ? L2(`⚠ Best boundary x &lt; ${edges[B.b]} (gain ${f2(B.gain)}), but ${empty} bin(s) are empty: their boundaries give the same split twice. Move the edges.`, `⚠ Best boundary x &lt; ${edges[B.b]} (gain ${f2(B.gain)}), aana ${empty} bin(s) empty: avanga boundaries adhe split-a rendu thadava kudukkum. Edges-a nagatthunga.`) : L2(`❌ No boundary has gain above γ = ${gam}: the node stays a leaf with value ${f2(leafW(sc.Gt, sc.Ht, lam))}.`, `❌ Endha boundary-kkum γ = ${gam}-ku mela gain illa: node value ${f2(leafW(sc.Gt, sc.Ht, lam))}-oda leaf-aave irukkum.`)}</div>`;
        imp.innerHTML = `<table class="impact"><tr><th>${L2('boundary', 'boundary')}</th><th>G<sub>L</sub>, H<sub>L</sub></th><th>G<sub>R</sub>, H<sub>R</sub></th><th>gain</th><th>w<sub>L</sub>, w<sub>R</sub></th></tr>${sc.out.map(o => `<tr class="${o === B && ok ? 'cur' : ''}"><td>x &lt; ${edges[o.b]}</td><td>${f2(o.GL)}, ${f2(o.HL)}</td><td>${f2(o.GR)}, ${f2(o.HR)}</td><td>${f2(o.gain)}</td><td>${f2(leafW(o.GL, o.HL, lam))}, ${f2(leafW(o.GR, o.HR, lam))}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin textarea').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Histogram split from scratch (the 10 deliveries)', kind: 'Data written in the code',
    say: 'The 10 deliveries are <b>written into the code</b>. The program computes the gradients g = F₀ − y, drops every row into one of 4 bins (<b>one pass</b> over the rows), and then scans the 3 bin boundaries with running sums. Press <b>Trace step by step</b> and watch <code>G</code> and <code>H</code> fill up, then <code>gain</code> at each boundary: 128, 280.17, 162, exactly the hand working.',
    say_tg: '10 deliveries <b>code-laye ezhudhirukku</b>. Program gradients g = F₀ − y kandupidichu, ovvoru row-ayum 4 bins-la onnula podum (rows mela <b>oru pass</b>), appuram running sums-oda 3 bin boundaries-a scan pannum. <b>Trace step by step</b> press panni <code>G</code>, <code>H</code> fill aagradhum, appuram ovvoru boundary-layum <code>gain</code>-um paarunga: 128, 280.17, 162, hand working-la vandha adhe.',
    code: `x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]   # distance (km)
y = [18, 20, 24, 22, 30, 32, 35, 40, 42, 47]            # delivery time (min)
edges = [3, 5, 7.5]            # 4 bins: [0,3) [3,5) [5,7.5) [7.5,10)
lam = 1

F0 = sum(y) / len(y)                 # first prediction = mean
g = [F0 - yi for yi in y]            # gradient of 1/2 (y - F)^2
h = [1] * len(y)                     # hessian

def bin_of(v):
    b = 0
    while b < len(edges) and v >= edges[b]:
        b = b + 1
    return b

k = len(edges) + 1
G = [0] * k
H = [0] * k
for i in range(len(x)):              # ONE pass over the rows
    b = bin_of(x[i])
    G[b] = G[b] + g[i]
    H[b] = H[b] + h[i]
print("F0 =", F0)
print("G per bin:", G)
print("H per bin:", H)

Gt, Ht = sum(G), sum(H)
GL, HL = 0, 0
for b in range(k - 1):               # scan the k - 1 boundaries
    GL, HL = GL + G[b], HL + H[b]
    GR, HR = Gt - GL, Ht - HL
    gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - Gt**2 / (Ht + lam))
    print(f"split x < {edges[b]}: GL = {GL}, HL = {HL}, gain = {gain:.2f}")`,
    vars: [['g', 'gradient of each row', '<code>F0 - yi</code> with F0 = mean(y) = 31', 'g_i = F₀ − y_i'], ['b', 'bin of the current row', '<code>bin_of(x[i])</code>: number of edges ≤ x', 'bin(x_i)'], ['G, H', 'histogram: sums of g and h per bin', 'add g[i], h[i] into bin b', 'G_b, H_b'], ['GL, HL', 'running sums of the left bins', 'add one bin per boundary', 'G_L, H_L'], ['GR, HR', 'right side', '<code>Gt - GL</code>, <code>Ht - HL</code>', 'G_R, H_R'], ['gain', 'XGBoost gain of the boundary', 'the formula of Topic 32', 'Gain']],
    vars_tg: [['ovvoru row-oda gradient', 'F0 = mean(y) = 31-oda <code>F0 - yi</code>'], ['ippo irukura row-oda bin', '<code>bin_of(x[i])</code>: x-ku ≤ irukura edges ennikkai'], ['histogram: bin-ku g, h sums', 'g[i], h[i]-a bin b-la add'], ['left bins-oda running sums', 'boundary-ku oru bin add'], ['right side', '<code>Gt - GL</code>, <code>Ht - HL</code>'], ['boundary-oda XGBoost gain', 'Topic 32 formula']],
    help: { problem: 'For the 10 deliveries with edges 3, 5, 7.5 and λ = 1, build the histogram of the gradients and find the best split.',
      formulas: [[R`G_b = \sum_{i \in b} g_i,\quad \text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\Big]`, L2s('histogram and gain', 'histogram, gain')]],
      steps: [['F₀ and gradients:', R`F_0 = \tfrac{310}{10} = 31,\ g = (13, 11, 7, 9, 1, -1, -4, -9, -11, -16)`], ['Histogram:', R`G = (24, 17, -14, -27),\ H = (2, 3, 3, 2)`], ['Gains at x < 3, 5, 7.5:', R`128,\ 280.17,\ 162`], ['Best:', R`x < 5`]],
      answer: 'Best split x < 5 km with gain 280.17.',
      tg: { problem: 'Edges 3, 5, 7.5, λ = 1-oda 10 deliveries-ku gradients histogram katti best split kandupidinga.',
        steps: ['F₀, gradients:', 'Histogram:', 'x < 3, 5, 7.5-la gains:', 'Best:'],
        answer: 'Best split x < 5 km, gain 280.17.' } } },

  { t: 'Exact vs histogram on 10,000 rows, and the subtraction trick', kind: 'Library: numpy',
    say: 'With <b>numpy</b> we make 10,000 rows with a jump at x = 0.537. The exact method sorts x and tries all 9,999 thresholds with <code>cumsum</code>. The histogram method uses <code>np.quantile</code> for the edges, <code>np.searchsorted</code> for the bins and <code>np.bincount(..., weights=g)</code> for G. It prints how much of the exact gain 4, 16, 64 and 255 bins capture, then checks that parent − left = right. Press <b>Run</b>.',
    say_tg: '<b>numpy</b>-la x = 0.537-la jump irukura 10,000 rows pannrom. Exact method x-a sort panni <code>cumsum</code>-oda 9,999 thresholds-ayum try pannum. Histogram method edges-ku <code>np.quantile</code>, bins-ku <code>np.searchsorted</code>, G-ku <code>np.bincount(..., weights=g)</code> use pannum. 4, 16, 64, 255 bins exact gain-la evlo pidikkudhu nu print pannum, appuram parent − left = right nu check pannum. <b>Run</b> press pannunga.',
    code: `import numpy as np

rng = np.random.default_rng(0)
n = 10000
x = rng.random(n)
y = 3 * (x > 0.537) + x + rng.normal(0, 1, n)
g = y.mean() - y                      # gradients at F0 = mean (h = 1)
lam = 1.0

def gain(GL, HL, G, H):
    return 0.5 * (GL**2 / (HL + lam) + (G - GL)**2 / (H - HL + lam) - G**2 / (H + lam))

# exact: sort once, try all n - 1 thresholds with running sums
order = np.argsort(x)
GL = np.cumsum(g[order])[:-1]
HL = np.arange(1, n)
exact = gain(GL, HL, g.sum(), n)
best = exact.argmax()
print("exact: candidates =", n - 1, " best threshold =", round((x[order][best] + x[order][best + 1]) / 2, 4), " gain =", round(exact.max(), 1))

for k in [4, 16, 64, 255]:
    edges = np.quantile(x, np.arange(1, k) / k)           # quantile bin edges
    b = np.searchsorted(edges, x, side="right")           # bin of every row
    G = np.bincount(b, weights=g, minlength=k)            # histogram of g
    H = np.bincount(b, minlength=k).astype(float)         # histogram of h
    gains = gain(np.cumsum(G)[:-1], np.cumsum(H)[:-1], G.sum(), H.sum())
    j = gains.argmax()
    print(f"k = {k:3d}: candidates = {k - 1:3d}  threshold = {edges[j]:.4f}  gain = {gains[j]:.1f}  captured = {gains[j] / exact.max():.1%}")

# histogram subtraction for the two children of the split x < 0.537
k = 64
edges = np.quantile(x, np.arange(1, k) / k)
b = np.searchsorted(edges, x, side="right")
left = x < 0.537
G_parent = np.bincount(b, weights=g, minlength=k)
G_left = np.bincount(b[left], weights=g[left], minlength=k)
G_right_sub = G_parent - G_left
G_right_scan = np.bincount(b[~left], weights=g[~left], minlength=k)
print("rows scanned: left", left.sum(), " right", (~left).sum())
print("subtraction equals direct scan:", np.allclose(G_right_sub, G_right_scan))`,
    vars: [['order', 'row positions sorted by x', '<code>np.argsort(x)</code>', 'pre-sorting'], ['exact', 'gain at every one of the 9,999 thresholds', 'running sums <code>np.cumsum(g[order])</code>', 'Gain(threshold)'], ['edges', 'k − 1 quantile bin edges', '<code>np.quantile(x, j/k)</code>', 'e₁ … e_{k−1}'], ['b', 'bin number of every row', '<code>np.searchsorted(edges, x, side="right")</code>', 'bin(x_i)'], ['G, H', 'histogram of g and of h', '<code>np.bincount</code> with weights', 'G_b, H_b'], ['G_right_sub', 'right child histogram by subtraction', '<code>G_parent - G_left</code>', 'hist(P) − hist(L)']],
    vars_tg: [['x padi sort aana row positions', '<code>np.argsort(x)</code>'], ['9,999 thresholds ovvonnulayum gain', 'running sums <code>np.cumsum(g[order])</code>'], ['k − 1 quantile bin edges', '<code>np.quantile(x, j/k)</code>'], ['ovvoru row-oda bin number', '<code>np.searchsorted(edges, x, side="right")</code>'], ['g, h-oda histogram', 'weights-oda <code>np.bincount</code>'], ['subtraction-la right child histogram', '<code>G_parent - G_left</code>']],
    help: { problem: 'How much of the exact best gain does a histogram with k bins capture, and is histogram subtraction exact?',
      formulas: [[R`\text{captured} = \frac{\max_b \text{Gain}_{\text{hist}}(b)}{\max_t \text{Gain}_{\text{exact}}(t)}`, L2s('share of the exact gain', 'exact gain-la pangu')]],
      steps: [['Exact: 9,999 candidates, best threshold about 0.537.', R`\text{Gain} = 15161.3`], ['4 bins: the best edge is the median (≈ 0.50).', R`89.2\%`], ['64 bins: an edge at ≈ 0.535.', R`99.0\%`], ['255 bins:', R`99.6\% \text{ with } 254 \text{ candidates}`], ['Subtraction:', R`G^P - G^L = G^R \ \text{exactly}`]],
      answer: '4 bins 89.2%, 16 bins 91.0%, 64 bins 99.0%, 255 bins 99.6% of the exact gain; subtraction matches the direct scan.',
      tg: { problem: 'k bins histogram exact best gain-la evlo pidikkum, histogram subtraction exact-aa?',
        steps: ['Exact: 9,999 candidates, best threshold kittatthatta 0.537.', '4 bins: best edge median (≈ 0.50).', '64 bins: ≈ 0.535-la oru edge.', '255 bins:', 'Subtraction:'],
        answer: '4 bins 89.2%, 16 bins 91.0%, 64 bins 99.0%, 255 bins 99.6% exact gain; subtraction direct scan-oda match aagudhu.' } } },

  { t: 'GOSS from scratch: how good is the estimate?', kind: 'Library: numpy',
    say: '10,000 rows where only 15% still have big gradients (the rest are almost right). We estimate G<sub>left</sub> of the split x &lt; 0.6 200 times with <b>GOSS</b> (a = 0.2, b = 0.1, weight 8) and 200 times with <b>plain random sampling</b> of the same 3,000 rows. Both are right on average, but look at the spread. Press <b>Run</b>.',
    say_tg: '10,000 rows, adhula 15%-ku mattum innum periya gradients (meedhi kittatthatta sari). Split x &lt; 0.6-oda G<sub>left</sub>-a 200 thadava <b>GOSS</b> (a = 0.2, b = 0.1, weight 8)-la, 200 thadava adhe 3,000 rows-oda <b>plain random sampling</b>-la estimate pannrom. Rendum average-aa sari, aana spread-a paarunga. <b>Run</b> press pannunga.',
    code: `import numpy as np

rng = np.random.default_rng(1)
n = 10000
x = rng.random(n)
big = rng.random(n) < 0.15                       # 15% of rows still badly predicted
g = np.where(big, np.where(x < 0.6, -1.0, 1.0) * (1 + np.abs(rng.normal(size=n))),
             0.05 * rng.normal(size=n))
left = x < 0.6
true_GL = g[left].sum()
print("true G_left =", round(true_GL, 1), "  rows =", n)

order = np.argsort(-np.abs(g))                   # biggest |g| first

def goss(a, b, seed):
    r = np.random.default_rng(seed)
    top = order[: int(a * n)]
    rest = order[int(a * n):]
    samp = r.choice(rest, int(b * n), replace=False)
    w = (1 - a) / b
    return g[top][left[top]].sum() + w * g[samp][left[samp]].sum()

def random_sample(rate, seed):
    r = np.random.default_rng(seed)
    s = r.choice(n, int(rate * n), replace=False)
    return g[s][left[s]].sum() / rate

a, b = 0.2, 0.1
e_goss = [goss(a, b, s) for s in range(200)]
e_rand = [random_sample(a + b, s) for s in range(200)]
print("weight (1 - a) / b =", round((1 - a) / b, 2), "  rows used =", int((a + b) * n))
print("GOSS   : mean", round(np.mean(e_goss), 1), " spread (std)", round(np.std(e_goss), 1))
print("random : mean", round(np.mean(e_rand), 1), " spread (std)", round(np.std(e_rand), 1))`,
    vars: [['g', 'gradients: 15% big (±1 to ±3), 85% tiny', '<code>np.where(big, …, 0.05 * normal)</code>', 'g_i'], ['order', 'rows sorted by |g|, biggest first', '<code>np.argsort(-np.abs(g))</code>', 'sort by |g|'], ['top', 'the a·n = 2,000 rows with largest |g|', '<code>order[: int(a * n)]</code>', 'set A'], ['samp', 'b·n = 1,000 rows drawn from the rest', '<code>r.choice(rest, int(b * n))</code>', 'set B'], ['w', 'weight of each sampled row', '<code>(1 - a) / b</code> = 8', '(1 − a)/b'], ['e_goss, e_rand', '200 estimates each', 'GOSS and random sampling', 'G̃_L']],
    vars_tg: [['gradients: 15% periyadhu (±1 to ±3), 85% romba chinnadhu', '<code>np.where(big, …, 0.05 * normal)</code>'], ['|g| padi sort aana rows, periyadhu modhalla', '<code>np.argsort(-np.abs(g))</code>'], ['periya |g| irukura a·n = 2,000 rows', '<code>order[: int(a * n)]</code>'], ['meedhila irundhu edutha b·n = 1,000 rows', '<code>r.choice(rest, int(b * n))</code>'], ['sample aana ovvoru row-oda weight', '<code>(1 - a) / b</code> = 8'], ['ovvonnukkum 200 estimates', 'GOSS, random sampling']],
    help: { problem: 'Compare GOSS (a = 0.2, b = 0.1) with random sampling of 30% of the rows for estimating G_left.',
      formulas: [[R`\tilde G_L = \sum_{i \in A,\ x_i < 0.6} g_i + \tfrac{1-a}{b}\sum_{i \in B,\ x_i < 0.6} g_i`, L2s('GOSS estimate', 'GOSS estimate')]],
      steps: [['Rows used by both methods:', R`(0.2 + 0.1)\times 10\,000 = 3\,000`], ['GOSS weight:', R`\tfrac{0.8}{0.1} = 8`], ['True value:', R`G_L = -1645.4`], ['GOSS over 200 draws:', R`\text{mean } {-1645.1},\ \text{std } 7.5`], ['Random sampling:', R`\text{mean } {-1643.5},\ \text{std } 84.5`]],
      answer: 'Both are unbiased, but GOSS is about 11 times less noisy (std 7.5 vs 84.5) because it never drops a big-gradient row.',
      tg: { problem: 'G_left estimate panna GOSS (a = 0.2, b = 0.1)-a 30% rows random sampling-oda compare pannunga.',
        steps: ['Rendu methods-um use panra rows:', 'GOSS weight:', 'Unmaiyaana value:', '200 draws-la GOSS:', 'Random sampling:'],
        answer: 'Rendum unbiased, aana GOSS kittatthatta 11 madangu kammi noisy (std 7.5 vs 84.5), yenna adhu oru periya-gradient row-ayum thookki podaadhu.' } } },

  { t: 'Leaf-wise vs level-wise trees from scratch', kind: 'Data written in the code',
    say: 'The 12 points of the slides. <code>leaf_wise</code> always splits the leaf with the biggest drop in squared error; <code>level_wise</code> splits leaves in breadth-first order (depth by depth). The program prints the training SSE for 2, 3, 4 and 6 leaves and the groups at 4 leaves. (If the step tracer stops at 1500 steps, use <b>Run</b>.)',
    say_tg: 'Slides-oda 12 points. <code>leaf_wise</code> eppovum squared error adhigamaa korayura leaf-a split pannum; <code>level_wise</code> breadth-first order-la (depth by depth) leaves-a split pannum. Program 2, 3, 4, 6 leaves-ku training SSE-um, 4 leaves-la groups-um print pannum. (Step tracer 1500 steps-la ninnaa <b>Run</b> use pannunga.)',
    code: `x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
y = [10, 12, 30, 32, 50, 52, 90, 92, 91, 93, 90, 92]

def sse(rows):
    m = sum(y[i] for i in rows) / len(rows)
    return sum((y[i] - m) ** 2 for i in rows)

def best_split(rows):            # rows sorted by x; returns (drop in SSE, left, right)
    best = (0, None, None)
    for s in range(1, len(rows)):
        L, R = rows[:s], rows[s:]
        drop = sse(rows) - sse(L) - sse(R)
        if drop > best[0] + 1e-9:
            best = (drop, L, R)
    return best

def leaf_wise(max_leaves):
    leaves = [list(range(12))]
    while len(leaves) < max_leaves:
        drops = [best_split(l)[0] for l in leaves]
        k = max(range(len(leaves)), key=lambda i: drops[i])   # best leaf anywhere
        d, L, R = best_split(leaves[k])
        leaves = leaves[:k] + [L, R] + leaves[k + 1:]
    return leaves

def level_wise(max_leaves):
    leaves = [list(range(12))]
    queue = [leaves[0]]                   # breadth-first: depth by depth
    while len(leaves) < max_leaves and queue:
        node = queue.pop(0)
        d, L, R = best_split(node)
        if L is None:
            continue
        k = leaves.index(node)
        leaves = leaves[:k] + [L, R] + leaves[k + 1:]
        queue = queue + [L, R]
    return leaves

for m in [2, 3, 4, 6]:
    A, B = leaf_wise(m), level_wise(m)
    print(f"{m} leaves: leaf-wise SSE = {sum(sse(l) for l in A):8.2f}   level-wise SSE = {sum(sse(l) for l in B):8.2f}")
print("leaf-wise groups (4 leaves):", [[x[i] for i in l] for l in leaf_wise(4)])
print("level-wise groups (4 leaves):", [[x[i] for i in l] for l in level_wise(4)])`,
    vars: [['sse(rows)', 'squared error of a leaf around its mean', 'Σ (y − mean)²', 'SSE'], ['best_split(rows)', 'best cut of one leaf: (drop, left, right)', 'try every cut, keep the largest drop', '2 × Gain (λ = 0)'], ['drops', 'best drop of every current leaf', 'one best_split per leaf', 'Gain(ℓ)'], ['k', 'leaf chosen by leaf-wise', '<code>max(..., key=drops)</code>', 'argmax'], ['queue', 'leaves waiting in breadth-first order', 'children appended at the end', 'depth order'], ['leaves', 'current leaves (lists of row numbers)', 'one leaf replaced by its two children', 'partition']],
    vars_tg: [['oru leaf-oda mean-ai sutthi squared error', 'Σ (y − mean)²'], ['oru leaf-oda best cut: (drop, left, right)', 'ovvoru cut-um try, periya drop vechukko'], ['ippo irukura ovvoru leaf-oda best drop', 'leaf-ku oru best_split'], ['leaf-wise choose panna leaf', '<code>max(..., key=drops)</code>'], ['breadth-first order-la wait panra leaves', 'children kadaisila serum'], ['ippo irukura leaves (row numbers lists)', 'oru leaf adhoda rendu children-aal replace']],
    help: { problem: 'Grow both kinds of tree on the 12 points and compare the training SSE for the same number of leaves.',
      formulas: [[R`\text{SSE} = \sum_{\ell} \sum_{i \in \ell} (y_i - \bar y_\ell)^2`, L2s('training error of a tree', 'tree-oda training error')]],
      steps: [['2 leaves (x < 6.5), both:', R`1613.33`], ['3 leaves (x < 2.5), both:', R`413.33`], ['4 leaves: leaf-wise x < 4.5, level-wise x < 7.5:', R`13.33 \ \text{vs}\ 411.20`], ['6 leaves: level-wise catches up:', R`9.20 = 9.20`]],
      answer: 'At 4 leaves leaf-wise SSE 13.33 vs level-wise 411.20; at 6 leaves both 9.20.',
      tg: { problem: '12 points-la rendu vagai tree-ayum valarthu, adhe leaves ennikkai-ku training SSE compare pannunga.',
        steps: ['2 leaves (x < 6.5), rendum:', '3 leaves (x < 2.5), rendum:', '4 leaves: leaf-wise x < 4.5, level-wise x < 7.5:', '6 leaves: level-wise pidichudum:'],
        answer: '4 leaves-la leaf-wise SSE 13.33 vs level-wise 411.20; 6 leaves-la rendum 9.20.' } } },

  { t: 'UPI fraud with HistGradientBoostingClassifier (the LightGBM stand-in)', kind: 'Library: scikit-learn (real-world problem)',
    say: 'A made-up <b>UPI fraud</b> table: 6,000 payments, 20 features, about 5% fraud. LightGBM is not available in the browser, so we use scikit-learn\'s <b>HistGradientBoostingClassifier</b>, which is built the LightGBM way (255 bins, leaf-wise trees with <code>max_leaf_nodes</code>). We compare leaf budgets and bin counts with ROC AUC (good for rare fraud), then let early stopping choose the number of trees. Press <b>Run</b> (scikit-learn takes some seconds to load).',
    say_tg: 'Oru karpanai <b>UPI fraud</b> table: 6,000 payments, 20 features, kittatthatta 5% fraud. Browser-la LightGBM illa, so scikit-learn-oda <b>HistGradientBoostingClassifier</b> use pannrom; adhu LightGBM maadhiriye katti irukku (255 bins, <code>max_leaf_nodes</code>-oda leaf-wise trees). Leaf budgets, bin counts-a ROC AUC (rare fraud-ku nalladhu) vechu compare pannrom, appuram early stopping trees ennikkai-ya choose pannum. <b>Run</b> press pannunga (scikit-learn load aaga konjam seconds aagum).',
    code: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score

# a made-up "UPI fraud" table: 6000 payments, 20 features, about 5% fraud
X, y = make_classification(n_samples=6000, n_features=20, n_informative=8,
                           weights=[0.95], flip_y=0.01, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
print("fraud share in training data:", round(y_tr.mean(), 3))

for leaves in [4, 31, 255]:
    m = HistGradientBoostingClassifier(max_leaf_nodes=leaves, max_iter=100, learning_rate=0.1,
                                       min_samples_leaf=20, early_stopping=False, random_state=0)
    m.fit(X_tr, y_tr)
    auc_tr = roc_auc_score(y_tr, m.predict_proba(X_tr)[:, 1])
    auc_te = roc_auc_score(y_te, m.predict_proba(X_te)[:, 1])
    print(f"max_leaf_nodes = {leaves:3d}: train AUC = {auc_tr:.3f}  test AUC = {auc_te:.3f}")

for bins in [4, 16, 255]:
    m = HistGradientBoostingClassifier(max_bins=bins, max_leaf_nodes=31, early_stopping=False, random_state=0)
    m.fit(X_tr, y_tr)
    print(f"max_bins = {bins:3d}: test AUC = {roc_auc_score(y_te, m.predict_proba(X_te)[:, 1]):.3f}")

best = HistGradientBoostingClassifier(max_leaf_nodes=31, learning_rate=0.05, max_iter=500,
                                      early_stopping=True, validation_fraction=0.15,
                                      n_iter_no_change=20, random_state=0).fit(X_tr, y_tr)
print("early stopping kept", best.n_iter_, "trees; test AUC =", round(roc_auc_score(y_te, best.predict_proba(X_te)[:, 1]), 3))`,
    vars: [['X, y', '6,000 payments × 20 features, label 1 = fraud', '<code>make_classification(weights=[0.95])</code>', 'data'], ['X_tr, X_te', 'training (70%) and test (30%) parts', '<code>train_test_split(stratify=y)</code>', 'hold-out'], ['max_leaf_nodes', 'leaf budget per tree', 'like LightGBM num_leaves', 'num_leaves'], ['max_bins', 'bins per feature', 'like LightGBM max_bin', 'k'], ['auc_tr, auc_te', 'ROC AUC on training and test data', '<code>roc_auc_score</code> on predicted fraud probabilities', 'ranking quality'], ['best.n_iter_', 'trees kept by early stopping', 'stops when validation loss stops improving for 20 rounds', 'n_estimators']],
    vars_tg: [['6,000 payments × 20 features, label 1 = fraud', '<code>make_classification(weights=[0.95])</code>'], ['training (70%), test (30%) parts', '<code>train_test_split(stratify=y)</code>'], ['tree-ku leaf budget', 'LightGBM num_leaves maadhiri'], ['feature-ku bins', 'LightGBM max_bin maadhiri'], ['training, test data-la ROC AUC', 'predict panna fraud probabilities-la <code>roc_auc_score</code>'], ['early stopping vechukitta trees', '20 rounds validation loss improve aagalana nikkum']],
    help: { problem: 'Train the LightGBM-style model on imbalanced fraud data and see the effect of max_leaf_nodes, max_bins and early stopping.',
      formulas: [[R`\text{AUC} = P(\text{score(fraud)} > \text{score(normal)})`, L2s('chance a random fraud is ranked above a random normal payment', 'random fraud, random normal payment-a vida mela rank aagura chance')]],
      steps: [['Leaf budgets 4, 31, 255: train AUC rises to 1.000; test AUC stays about 0.95.', R`0.951,\ 0.952,\ 0.951`], ['Bins 4, 16, 255: too few bins hurt.', R`0.903,\ 0.944,\ 0.952`], ['Early stopping (15% of the training rows held out) kept:', R`86 \text{ trees},\ \text{AUC} = 0.938`], ['Lesson: the train–test gap (1.000 vs 0.952) shows overfitting room; min_samples_leaf = 20 keeps it in check.', R`1.000 - 0.952 = 0.048`]],
      answer: 'Test AUC ≈ 0.95 with 31 leaves and 255 bins; 4 bins drop it to 0.903.',
      tg: { problem: 'Imbalanced fraud data-la LightGBM-style model-a train panni max_leaf_nodes, max_bins, early stopping-oda effect-a paarunga.',
        steps: ['Leaf budgets 4, 31, 255: train AUC 1.000 varaikkum yerum; test AUC kittatthatta 0.95-laye irukkum.', 'Bins 4, 16, 255: romba kammi bins nashtam.', 'Early stopping (training rows-la 15% validation-ku) vechukittadhu:', 'Paadam: train–test gap (1.000 vs 0.952) overfitting-ku idam irukku nu kaattudhu; min_samples_leaf = 20 adha kattupaduthum.'],
        answer: '31 leaves, 255 bins-la test AUC ≈ 0.95; 4 bins adha 0.903-ku korakkum.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
print(np.searchsorted([3, 5, 7.5], [1.2, 3.8, 5.0, 9.6], side="right"))`, opts: ['[0 1 2 3]', '[0 1 1 3]', '[1 2 3 4]'], ans: '[0 1 2 3]',
    why: 'side="right" returns the number of edges ≤ each value: 1.2 → 0, 3.8 → 1, 5.0 → 2 (a value equal to an edge goes to the right bin), 9.6 → 3. These are the bin numbers 0 … 3.',
    why_tg: 'side="right" ovvoru value-kkum ≤ irukura edges ennikkai-a kudukkum: 1.2 → 0, 3.8 → 1, 5.0 → 2 (edge-ku equal value right bin-ku pogum), 9.6 → 3. Idhu dhaan bin numbers 0 … 3.' },
  { lv: 'b', code: `import numpy as np
b = [0, 0, 1, 1, 1]
g = [13, 11, 7, 9, 1]
print(np.bincount(b, weights=g, minlength=3))`, opts: ['[24. 17.  0.]', '[2 3 0]', '[24 17]'], ans: '[24. 17.  0.]',
    why: 'bincount with weights adds the weights of each bin: bin 0 gets 13 + 11 = 24, bin 1 gets 7 + 9 + 1 = 17, bin 2 nothing. With weights the result is float, and minlength = 3 keeps the empty bin. This is G per bin.',
    why_tg: 'Weights-oda bincount ovvoru bin-oda weights-a add pannum: bin 0 = 13 + 11 = 24, bin 1 = 7 + 9 + 1 = 17, bin 2 onnum illa. Weights irundhaa result float, minlength = 3 empty bin-a vechukkum. Idhu dhaan bin-ku G.' },
  { lv: 'b', code: `a, b = 0.2, 0.1
n = 1000
print(int(a * n), int(b * n), round((1 - a) / b, 2))`, opts: ['200 100 8.0', '200 100 10.0', '200 80 8.0'], ans: '200 100 8.0',
    why: 'GOSS keeps the top a·n = 200 rows, samples b·n = 100 of the rest, and multiplies each sampled row by (1 − a)/b = 0.8/0.1 = 8.',
    why_tg: 'GOSS top a·n = 200 rows-a vechukkum, meedhila b·n = 100 sample pannum, sample aana ovvoru row-ayum (1 − a)/b = 0.8/0.1 = 8-aal multiply pannum.' },
  { lv: 'a', code: `parent = [29, -8, -21]
left = [33, 1, 7]
print([p - c for p, c in zip(parent, left)])`, opts: ['[-4, -9, -28]', '[62, -7, -14]', '[4, 9, 28]'], ans: '[-4, -9, -28]',
    why: 'Histogram subtraction: right = parent − left, bin by bin: 29 − 33 = −4, −8 − 1 = −9, −21 − 7 = −28. These match the right child scanned directly.',
    why_tg: 'Histogram subtraction: right = parent − left, bin by bin: 29 − 33 = −4, −8 − 1 = −9, −21 − 7 = −28. Right child-a direct-aa scan pannadhoda match aagudhu.' },
  { lv: 'a', code: `gains = {"A1": 1.0, "A2": 200.0, "B": 1.07}
print(max(gains, key=gains.get), sorted(gains)[0])`, opts: ['A2 A1', 'B A1', 'A2 B'], ans: 'A2 A1',
    why: 'Leaf-wise growth splits the leaf with the largest gain: A2 (200). sorted(gains) sorts the keys alphabetically, so the first is A1. Level-wise would instead split B next because B is at the shallower depth.',
    why_tg: 'Leaf-wise growth periya gain leaf-a split pannum: A2 (200). sorted(gains) keys-a alphabet order-la sort pannum, so first A1. Level-wise-na B kammi depth-la irukuradhaala adutha B-a split pannum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A split has G<sub>L</sub> = 30, H<sub>L</sub> = 4, G<sub>R</sub> = −10, H<sub>R</sub> = 6 and λ = 1, γ = 0. Find the <b>gain</b>.', ans: 78.961, tol: 0.05, unit: '', hint: 'G = 20, H = 10. Gain = ½[30²/5 + 10²/7 − 20²/11].',
    trap: v => Math.abs(v - 100.833) < 0.05 ? 'You left out λ. Use H + λ in every denominator.' : Math.abs(v - 157.922) < 0.05 ? 'You forgot the ½ in front.' : '',
    steps: [['Totals.', R`G = 30 - 10 = 20,\ H = 4 + 6 = 10`], ['Three terms.', R`\tfrac{900}{5} = 180,\ \tfrac{100}{7} = 14.286,\ \tfrac{400}{11} = 36.364`], ['Gain.', R`\tfrac12(180 + 14.286 - 36.364) = 78.961`]], answer: '78.96',
    tg: { q: 'Oru split-ku G<sub>L</sub> = 30, H<sub>L</sub> = 4, G<sub>R</sub> = −10, H<sub>R</sub> = 6, λ = 1, γ = 0. <b>Gain</b> kandupidinga.', hint: 'G = 20, H = 10. Gain = ½[30²/5 + 10²/7 − 20²/11].', steps: ['Totals.', 'Moonu terms.', 'Gain.'], answer: '78.96', trap: 'λ vittuteenga. Ovvoru denominator-layum H + λ use pannunga.' } },
  { lv: 'b', q: 'A leaf has G = 41, H = 5 (squared loss) and λ = 1. What value <b>w*</b> does the leaf add to the prediction?', ans: -6.833, tol: 0.01, unit: 'minutes', hint: 'w* = −G/(H + λ).',
    trap: v => Math.abs(v - 6.833) < 0.01 ? 'The sign: w* = −G/(H + λ). Positive G (predictions too high) needs a negative correction.' : Math.abs(v + 8.2) < 0.01 ? 'Add λ: divide by 5 + 1.' : '',
    steps: [['Formula.', R`w^* = -\frac{G}{H+\lambda}`], ['Value.', R`-\tfrac{41}{6} = -6.833`]], answer: '−6.83 minutes',
    tg: { q: 'Oru leaf-ku G = 41, H = 5 (squared loss), λ = 1. Leaf prediction-la enna <b>w*</b> add pannum?', hint: 'w* = −G/(H + λ).', steps: ['Formula.', 'Value.'], answer: '−6.83 nimisham', trap: 'Sign: w* = −G/(H + λ). Positive G (predictions romba adhigam)-ku negative correction venum.' } },
  { lv: 'b', q: 'GOSS with a = 0.1 and b = 0.2. By what <b>weight</b> is each sampled small-gradient row multiplied?', ans: 4.5, tol: 0.01, unit: '', hint: '(1 − a) / b.',
    trap: v => Math.abs(v - 5) < 0.01 ? '1/b ignores that the top a rows are not in the rest. Use (1 − a)/b.' : Math.abs(v - 0.222) < 0.01 ? 'Upside down: (1 − a)/b, not b/(1 − a).' : '',
    steps: [['Formula.', R`w = \frac{1-a}{b}`], ['Value.', R`\tfrac{0.9}{0.2} = 4.5`]], answer: '4.5',
    tg: { q: 'a = 0.1, b = 0.2-oda GOSS. Sample aana ovvoru chinna-gradient row-um enna <b>weight</b>-aal multiply aagum?', hint: '(1 − a) / b.', steps: ['Formula.', 'Value.'], answer: '4.5', trap: '1/b, top a rows meedhila illa nu marakkudhu. (1 − a)/b use pannunga.' } },
  { lv: 'b', q: 'A data set has <b>10,00,000</b> rows. With GOSS a = 0.2, b = 0.1, how many rows build each tree\'s histograms?', ans: 300000, tol: 0, unit: 'rows', hint: '(a + b) × n.',
    trap: v => v === 200000 ? 'That is only the top rows. Add the b·n sampled rows.' : v === 280000 ? 'b is a share of all rows (b·n = 1,00,000), not of the rest.' : '',
    steps: [['Top rows.', R`a\,n = 0.2 \times 10^6 = 200\,000`], ['Sampled rows.', R`b\,n = 0.1 \times 10^6 = 100\,000`], ['Total.', R`300\,000`]], answer: '3,00,000 rows (30%)',
    tg: { q: 'Oru data set-la <b>10,00,000</b> rows. GOSS a = 0.2, b = 0.1-la ovvoru tree-oda histograms-a evlo rows kattum?', hint: '(a + b) × n.', steps: ['Top rows.', 'Sample rows.', 'Mottham.'], answer: '3,00,000 rows (30%)', trap: 'Adhu top rows mattum. b·n sample rows-ayum serunga.' } },
  { lv: 'a', q: 'A table has <b>50 features</b> and max_bin = 255. How many candidate splits does one node scan in total?', ans: 12700, tol: 0, unit: 'splits', hint: '(k − 1) per feature.',
    trap: v => v === 12750 ? '255 bins have 254 boundaries between them, not 255.' : '',
    steps: [['Per feature.', R`k - 1 = 254`], ['All features.', R`254 \times 50 = 12\,700`]], answer: '12,700',
    tg: { q: 'Oru table-la <b>50 features</b>, max_bin = 255. Oru node mottham evlo candidate splits scan pannum?', hint: 'Feature-ku (k − 1).', steps: ['Feature-ku.', 'Ella features.'], answer: '12,700', trap: '255 bins-ku naduvula 254 boundaries, 255 illa.' } },
  { lv: 'a', q: 'EFB bundles three exclusive features in the order A, B, C. A uses bins 1–4, B uses bins 1–3, C uses bins 1–5. A row has C = 2 (A = B = 0). What is its <b>bundle value</b>?', ans: 9, tol: 0, unit: '', hint: 'Offset of C = bins used by A and B.',
    trap: v => v === 6 ? 'C\'s offset includes the bins of B too: 4 + 3 = 7.' : v === 2 ? 'Add C\'s offset so its range does not overlap A and B.' : '',
    steps: [['Offset of C.', R`4 + 3 = 7`], ['Bundle value.', R`2 + 7 = 9`]], answer: '9 (C occupies bundle bins 8–12)',
    tg: { q: 'EFB moonu exclusive features-a A, B, C order-la bundle pannum. A bins 1–4, B bins 1–3, C bins 1–5. Oru row-la C = 2 (A = B = 0). Adhoda <b>bundle value</b> enna?', hint: 'C-oda offset = A, B use panna bins.', steps: ['C-oda offset.', 'Bundle value.'], answer: '9 (C bundle bins 8–12-la)', trap: 'C-oda offset-la B-oda bins-um varum: 4 + 3 = 7.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Best split from a histogram', q: 'A histogram has G = (10, 6, −4, −12), H = (3, 2, 3, 2), λ = 1. Find the best split box by box.',
    steps: [{ l: 'G<sub>L</sub> for the split after bin 2:', pre: R`G_L = 10 + 6 =`, ans: 16, tol: 0, hint: 'Add the G of bins 1 and 2.' },
      { l: 'H<sub>L</sub> for the split after bin 2:', pre: R`H_L =`, ans: 5, tol: 0, hint: '3 + 2.' },
      { l: 'Gain of the split after bin 2 (G = 0, H = 10):', pre: R`\tfrac12\big[\tfrac{16^2}{6} + \tfrac{(-16)^2}{6}\big] =`, ans: 42.667, tol: 0.01, hint: '256/6 = 42.667, twice, halved.' },
      { l: 'Gain of the split after bin 3 (G_L = 12, H_L = 8):', pre: R`\tfrac12\big[\tfrac{12^2}{9} + \tfrac{(-12)^2}{3}\big] =`, ans: 32, tol: 0.01, hint: '144/9 = 16, 144/3 = 48.' },
      { l: 'Leaf value of the left child of the best split:', pre: R`w_L = -\tfrac{16}{5+1} =`, ans: -2.667, tol: 0.01, hint: 'w = −G/(H + λ).' }],
    answer: 'Gains 18.75, 42.67, 32: best split after bin 2; w_L = −2.67, w_R = +2.67.',
    tg: { t: 'Histogram-la irundhu best split', q: 'Oru histogram G = (10, 6, −4, −12), H = (3, 2, 3, 2), λ = 1. Best split-a box by box kandupidinga.',
      steps: ['Bin 2-ku appuram split-ku G<sub>L</sub>:', 'Bin 2-ku appuram split-ku H<sub>L</sub>:', 'Bin 2-ku appuram split gain (G = 0, H = 10):', 'Bin 3-ku appuram split gain (G_L = 12, H_L = 8):', 'Best split-oda left child leaf value:'],
      hints: ['Bins 1, 2-oda G-a add pannunga.', '3 + 2.', '256/6 = 42.667, rendu thadava, paadhi.', '144/9 = 16, 144/3 = 48.', 'w = −G/(H + λ).'], answer: 'Gains 18.75, 42.67, 32: bin 2-ku appuram best split; w_L = −2.67, w_R = +2.67.' } },
  { lv: 'a', t: 'GOSS estimate by hand', q: '10 deliveries, a = 0.2, b = 0.3, split x < 5. Kept: order 1 (g = 13, left), order 10 (g = −16, right). Sampled: order 3 (g = 7, left), order 6 (g = −1, right), order 9 (g = −11, right). h = 1.',
    steps: [{ l: 'Weight of each sampled row:', pre: R`w = \tfrac{1-a}{b} =`, ans: 2.667, tol: 0.01, hint: '0.8 / 0.3.' },
      { l: 'Estimated G<sub>L</sub>:', pre: R`13 + w \times 7 =`, ans: 31.667, tol: 0.02, hint: '13 + 18.667.' },
      { l: 'Estimated H<sub>L</sub>:', pre: R`1 + w =`, ans: 3.667, tol: 0.01, hint: 'One kept row plus one sampled row with weight w.' },
      { l: 'Estimated G<sub>R</sub>:', pre: R`-16 + w \times (-1 - 11) =`, ans: -48, tol: 0.02, hint: '−16 + 2.667 × (−12).' },
      { l: 'Estimated H<sub>R</sub>:', pre: R`1 + 2w =`, ans: 6.333, tol: 0.01, hint: 'One kept row plus two sampled rows.' }],
    answer: 'w = 8/3; G_L ≈ 31.67, H_L ≈ 3.67, G_R = −48, H_R ≈ 6.33 (true: 41, 5, −41, 5).',
    tg: { t: 'Kaila GOSS estimate', q: '10 deliveries, a = 0.2, b = 0.3, split x < 5. Vechukittadhu: order 1 (g = 13, left), order 10 (g = −16, right). Sample: order 3 (g = 7, left), order 6 (g = −1, right), order 9 (g = −11, right). h = 1.',
      steps: ['Sample aana ovvoru row-oda weight:', 'Estimate G<sub>L</sub>:', 'Estimate H<sub>L</sub>:', 'Estimate G<sub>R</sub>:', 'Estimate H<sub>R</sub>:'],
      hints: ['0.8 / 0.3.', '13 + 18.667.', 'Oru vechukitta row + weight w-oda oru sample row.', '−16 + 2.667 × (−12).', 'Oru vechukitta row + rendu sample rows.'], answer: 'w = 8/3; G_L ≈ 31.67, H_L ≈ 3.67, G_R = −48, H_R ≈ 6.33 (unmai: 41, 5, −41, 5).' } },
  { lv: 'a', t: 'Leaf-wise vs level-wise at 4 leaves', q: '12 points, SSE₀ = 12533.67, λ = 0 (gain = ½ drop in SSE). Root split gain 5460.17; then the left part splits with gain 600. Remaining candidates: left-right part (x 3–6) gain 200, left-left part (x 1–2) gain 1.0, right part (x 7–12) gain 1.07.',
    steps: [{ l: 'Gain of the 3rd split chosen by leaf-wise:', pre: R`\max(200,\ 1.0,\ 1.07) =`, ans: 200, tol: 0, hint: 'Leaf-wise takes the largest gain anywhere.' },
      { l: 'Gain of the 3rd split made by level-wise (it must finish depth 1 first):', pre: R`\text{Gain}(\text{right part}) =`, ans: 1.07, tol: 0.005, hint: 'The right part is still at depth 1.' },
      { l: 'SSE of the leaf-wise tree with 4 leaves:', pre: R`12533.67 - 2(5460.17 + 600 + 200) =`, ans: 13.33, tol: 0.02, hint: 'Each gain removes twice its value from the SSE.' },
      { l: 'SSE of the level-wise tree with 4 leaves:', pre: R`12533.67 - 2(5460.17 + 600 + 1.07) =`, ans: 411.2, tol: 0.03, hint: '2 × 6061.24 = 12122.47.' },
      { l: 'How much lower is the leaf-wise SSE?', pre: R`411.20 - 13.33 =`, ans: 397.87, tol: 0.05, hint: 'Subtract.' }],
    answer: 'Leaf-wise 13.33 vs level-wise 411.20: 397.87 lower with the same 4 leaves.',
    tg: { t: '4 leaves-la leaf-wise vs level-wise', q: '12 points, SSE₀ = 12533.67, λ = 0 (gain = SSE drop-oda paadhi). Root split gain 5460.17; appuram left part gain 600-oda split. Meedhi candidates: left-right part (x 3–6) gain 200, left-left part (x 1–2) gain 1.0, right part (x 7–12) gain 1.07.',
      steps: ['Leaf-wise choose panna 3rd split gain:', 'Level-wise panna 3rd split gain (depth 1-a modhalla mudikkanum):', '4 leaves leaf-wise tree-oda SSE:', '4 leaves level-wise tree-oda SSE:', 'Leaf-wise SSE evlo kammi?'],
      hints: ['Leaf-wise enga irundhaalum periya gain-a edukkum.', 'Right part innum depth 1-la irukku.', 'Ovvoru gain-um adhoda rendu madangu SSE-la irundhu kazhikkum.', '2 × 6061.24 = 12122.47.', 'Kazhinga.'], answer: 'Leaf-wise 13.33 vs level-wise 411.20: adhe 4 leaves-la 397.87 kammi.' } },
];

/* ---------- Try it yourself ---------- */
const PY_G10 = `g = [13, 11, 7, 9, 1, -1, -4, -9, -11, -16]`;
const TRYIT = [
  { label: 'Basic', title: 'Which bin does a value fall in?', task: 'Complete <code>bin_index(v, edges)</code>: return the number of edges that are <b>≤ v</b> (edges are sorted). So with edges [3, 5, 7.5]: 1.2 → 0, 5.0 → 2, 9.6 → 3. The checks also use other edges.',
    starter: `def bin_index(v, edges):
    # count how many edges are <= v
    return 0

x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]
edges = [3, 5, 7.5]
print([bin_index(v, edges) for v in x])`, input: '',
    tests: [['5.0 is on an edge → bin 2', 'bin_index(5.0, [3, 5, 7.5]) == 2'], ['9.6 → last bin 3', 'bin_index(9.6, [3, 5, 7.5]) == 3'], ['other edges: 15 with [10, 20] → 1', 'bin_index(15, [10, 20]) == 1 and bin_index(20, [10, 20]) == 2'], ['prints all 10 bins', /\[0, 0, 1, 1, 1, 2, 2, 2, 3, 3\]/]],
    hint: 'b = 0 → while b < len(edges) and v >= edges[b]: b = b + 1 → return b',
    sol: `def bin_index(v, edges):
    b = 0
    while b < len(edges) and v >= edges[b]:
        b = b + 1
    return b

x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]
edges = [3, 5, 7.5]
print([bin_index(v, edges) for v in x])`,
    tg: { task: '<code>bin_index(v, edges)</code>-a complete pannunga: <b>≤ v</b> irukura edges ennikkai-a return pannanum (edges sorted). Edges [3, 5, 7.5]-la: 1.2 → 0, 5.0 → 2, 9.6 → 3. Checks vera edges-um use pannum.', plan: 'b = 0-la start → edge ≤ v-aa irukura varaikkum b-a yetthu → b return.', hint: 'b = 0 → while b < len(edges) and v >= edges[b]: b = b + 1 → return b' } },

  { label: 'Basic', title: 'Build the histogram', task: 'Write <code>build_hist(bins, g, h, k)</code> that returns two lists <code>(G, H)</code> of length k: G[b] = sum of g of the rows in bin b, H[b] = sum of h. One loop over the rows.',
    starter: `${PY_G10}
h = [1] * 10
bins = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3]

def build_hist(bins, g, h, k):
    G = [0] * k
    H = [0] * k
    # add g[i] and h[i] into bin bins[i]
    return G, H

print(build_hist(bins, g, h, 4))`, input: '',
    tests: [['the deliveries: G = (24, 17, −14, −27), H = (2, 3, 3, 2)', 'build_hist([0, 0, 1, 1, 1, 2, 2, 2, 3, 3], [13, 11, 7, 9, 1, -1, -4, -9, -11, -16], [1] * 10, 4) == ([24, 17, -14, -27], [2, 3, 3, 2])'], ['other data with real hessians', 'build_hist([1, 0, 1], [2.0, 3.0, -1.0], [0.25, 0.5, 0.25], 2) == ([3.0, 1.0], [0.5, 0.5])'], ['an empty bin stays 0', 'build_hist([2, 2], [1, 1], [1, 1], 3) == ([0, 0, 2], [0, 0, 2])'], ['prints the histogram', /\[24, 17, -14, -27\]/]],
    hint: 'for i in range(len(bins)): G[bins[i]] += g[i]; H[bins[i]] += h[i]',
    sol: `${PY_G10}
h = [1] * 10
bins = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3]

def build_hist(bins, g, h, k):
    G = [0] * k
    H = [0] * k
    for i in range(len(bins)):
        G[bins[i]] += g[i]
        H[bins[i]] += h[i]
    return G, H

print(build_hist(bins, g, h, 4))`,
    tg: { task: 'Length k irukura rendu lists <code>(G, H)</code> return panra <code>build_hist(bins, g, h, k)</code> ezhudhunga: G[b] = bin b-la irukura rows-oda g sum, H[b] = h sum. Rows mela oru loop.', plan: 'G, H zeros → ovvoru row i-kkum bins[i] position-la g[i], h[i] add → return.', hint: 'for i in range(len(bins)): G[bins[i]] += g[i]; H[bins[i]] += h[i]' } },

  { label: 'Basic', title: 'The split gain', task: 'Write <code>split_gain(GL, HL, GR, HR, lam)</code> that returns ½[G<sub>L</sub>²/(H<sub>L</sub>+λ) + G<sub>R</sub>²/(H<sub>R</sub>+λ) − (G<sub>L</sub>+G<sub>R</sub>)²/(H<sub>L</sub>+H<sub>R</sub>+λ)]. The program prints the gain of x &lt; 5 for the deliveries.',
    starter: `def split_gain(GL, HL, GR, HR, lam):
    # the XGBoost / LightGBM gain (gamma = 0)
    return 0

print(f"gain = {split_gain(41, 5, -41, 5, 1):.2f}")`, input: '',
    tests: [['x < 5: 280.17', 'isinstance(split_gain(41, 5, -41, 5, 1), (int, float)) and abs(split_gain(41, 5, -41, 5, 1) - 280.1667) < 0.01'], ['x < 3: 128', 'isinstance(split_gain(24, 2, -24, 8, 1), (int, float)) and abs(split_gain(24, 2, -24, 8, 1) - 128) < 1e-6'], ['non-zero total: 78.96', 'isinstance(split_gain(30, 4, -10, 6, 1), (int, float)) and abs(split_gain(30, 4, -10, 6, 1) - 78.961) < 0.01'], ['λ = 0 works', 'isinstance(split_gain(30, 4, -10, 6, 0), (int, float)) and abs(split_gain(30, 4, -10, 6, 0) - 100.8333) < 0.01'], ['prints gain = 280.17', /gain = 280\.17/]],
    hint: 'G, H = GL + GR, HL + HR → return 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - G**2 / (H + lam))',
    sol: `def split_gain(GL, HL, GR, HR, lam):
    G, H = GL + GR, HL + HR
    return 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - G**2 / (H + lam))

print(f"gain = {split_gain(41, 5, -41, 5, 1):.2f}")`,
    tg: { task: '½[G<sub>L</sub>²/(H<sub>L</sub>+λ) + G<sub>R</sub>²/(H<sub>R</sub>+λ) − (G<sub>L</sub>+G<sub>R</sub>)²/(H<sub>L</sub>+H<sub>R</sub>+λ)] return panra <code>split_gain(GL, HL, GR, HR, lam)</code> ezhudhunga. Program deliveries-oda x &lt; 5 gain-a print pannum.', plan: 'Modhalla totals G, H → moonu fractions → ½ × (left + right − parent).', hint: 'G, H = GL + GR, HL + HR → return 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - G**2 / (H + lam))' } },

  { label: 'Challenge', title: 'Scan the histogram for the best split', task: 'Write <code>best_split_hist(G, H, lam)</code>: try every boundary (after bin 0, 1, …, k − 2) with running sums, and return <code>(best_bin, best_gain)</code>. If no boundary has gain &gt; 0, return <code>(None, 0)</code>.',
    starter: `def best_split_hist(G, H, lam):
    Gt, Ht = sum(G), sum(H)
    # keep running sums GL, HL; GR = Gt - GL, HR = Ht - HL
    # remember the boundary with the largest gain
    return None, 0

print(best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1))`, input: '',
    tests: [['deliveries: bin 1, gain 280.17', "isinstance(best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1), tuple) and best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1)[0] == 1 and abs(best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1)[1] - 280.1667) < 0.01"], ['other histogram: bin 1, gain 42.67', "isinstance(best_split_hist([10, 6, -4, -12], [3, 2, 3, 2], 1), tuple) and best_split_hist([10, 6, -4, -12], [3, 2, 3, 2], 1)[0] == 1 and abs(best_split_hist([10, 6, -4, -12], [3, 2, 3, 2], 1)[1] - 42.667) < 0.01"], ['best at the last boundary', "isinstance(best_split_hist([1, 1, 1, -9], [1, 1, 1, 1], 0), tuple) and best_split_hist([1, 1, 1, -9], [1, 1, 1, 1], 0)[0] == 2"], ['no useful split → (None, 0)', 'best_split_hist([5, 5], [1, 1], 1) == (None, 0)'], ['prints (1, 280.16…)', /\(1, 280\.1666/]],
    hint: 'GL = HL = 0; best_gain, best_bin = 0, None; for b in range(len(G) - 1): GL += G[b]; HL += H[b]; gain = … ; if gain > best_gain: best_gain, best_bin = gain, b',
    sol: `def best_split_hist(G, H, lam):
    Gt, Ht = sum(G), sum(H)
    GL, HL = 0, 0
    best_gain, best_bin = 0, None
    for b in range(len(G) - 1):
        GL, HL = GL + G[b], HL + H[b]
        GR, HR = Gt - GL, Ht - HL
        gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - Gt**2 / (Ht + lam))
        if gain > best_gain:
            best_gain, best_bin = gain, b
    return best_bin, best_gain

print(best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1))`,
    tg: { task: '<code>best_split_hist(G, H, lam)</code> ezhudhunga: running sums-oda ovvoru boundary-ayum (bin 0, 1, …, k − 2-ku appuram) try panni <code>(best_bin, best_gain)</code> return pannunga. Endha boundary-kkum gain &gt; 0 illa-na <code>(None, 0)</code> return pannunga.', plan: 'Totals → GL, HL = 0 → ovvoru b-kkum GL, HL-la bin b add → GR, HR = total − left → gain → periyadhaa irundhaa nyaabagam vechukko.', hint: 'GL = HL = 0; best_gain, best_bin = 0, None; for b in range(len(G) - 1): GL += G[b]; HL += H[b]; gain = … ; if gain > best_gain: best_gain, best_bin = gain, b' } },

  { label: 'Challenge', title: 'GOSS: top rows and the weighted estimate', task: 'Write <code>goss_top(g, a)</code>: the indices of the <code>int(a * len(g))</code> rows with the largest |g|, biggest first. Write <code>goss_estimate(g, top, sampled, a, b, mask)</code>: the sum of g over the rows of <code>top</code> with mask True, plus (1 − a)/b times the sum over the rows of <code>sampled</code> with mask True.',
    starter: `${PY_G10}
left = [True] * 5 + [False] * 5          # rows of the split x < 5

def goss_top(g, a):
    # sort the row numbers by abs(g), biggest first, keep int(a * len(g))
    return []

def goss_estimate(g, top, sampled, a, b, mask):
    # kept rows count once, sampled rows count (1 - a) / b times
    return 0

top = goss_top(g, 0.2)
print("top rows:", top)
print("G_left estimate:", round(goss_estimate(g, top, [1, 4, 7], 0.2, 0.3, left), 3))`, input: '',
    tests: [['top 2 rows of the deliveries: [9, 0]', 'goss_top([13, 11, 7, 9, 1, -1, -4, -9, -11, -16], 0.2) == [9, 0]'], ['top 3 of other data', 'goss_top([0.1, -5, 2, 0.3, 4], 0.6) == [1, 4, 2]'], ['G_left estimate = 45', 'isinstance(goss_estimate([13, 11, 7, 9, 1, -1, -4, -9, -11, -16], [9, 0], [1, 4, 7], 0.2, 0.3, [True] * 5 + [False] * 5), (int, float)) and abs(goss_estimate([13, 11, 7, 9, 1, -1, -4, -9, -11, -16], [9, 0], [1, 4, 7], 0.2, 0.3, [True] * 5 + [False] * 5) - 45) < 1e-6'], ['G_right estimate = −40', 'isinstance(goss_estimate([13, 11, 7, 9, 1, -1, -4, -9, -11, -16], [9, 0], [1, 4, 7], 0.2, 0.3, [False] * 5 + [True] * 5), (int, float)) and abs(goss_estimate([13, 11, 7, 9, 1, -1, -4, -9, -11, -16], [9, 0], [1, 4, 7], 0.2, 0.3, [False] * 5 + [True] * 5) + 40) < 1e-6'], ['prints G_left estimate: 45.0', /G_left estimate: 45\.0/]],
    hint: 'goss_top: order = sorted(range(len(g)), key=lambda i: -abs(g[i])); return order[: int(a * len(g))]. goss_estimate: w = (1 - a) / b; sum(g[i] for i in top if mask[i]) + w * sum(g[i] for i in sampled if mask[i])',
    sol: `${PY_G10}
left = [True] * 5 + [False] * 5          # rows of the split x < 5

def goss_top(g, a):
    order = sorted(range(len(g)), key=lambda i: -abs(g[i]))
    return order[: int(a * len(g))]

def goss_estimate(g, top, sampled, a, b, mask):
    w = (1 - a) / b
    return sum(g[i] for i in top if mask[i]) + w * sum(g[i] for i in sampled if mask[i])

top = goss_top(g, 0.2)
print("top rows:", top)
print("G_left estimate:", round(goss_estimate(g, top, [1, 4, 7], 0.2, 0.3, left), 3))`,
    tg: { task: '<code>goss_top(g, a)</code> ezhudhunga: periya |g| irukura <code>int(a * len(g))</code> rows-oda indices, periyadhu modhalla. <code>goss_estimate(g, top, sampled, a, b, mask)</code> ezhudhunga: mask True aana <code>top</code> rows-oda g sum + mask True aana <code>sampled</code> rows-oda sum × (1 − a)/b.', plan: '(1) row numbers-a −abs(g) key-la sort, modhal int(a·n) edu. (2) w = (1 − a)/b; rendu sums, rendaavadhu w-aal multiply.', hint: 'goss_top: order = sorted(range(len(g)), key=lambda i: -abs(g[i])); return order[: int(a * len(g))]. goss_estimate: w = (1 - a) / b; sum(g[i] for i in top if mask[i]) + w * sum(g[i] for i in sampled if mask[i])' } },

  { label: 'Real-world', title: 'A fraud model\'s node: the sibling for free', story: 'Kavya\'s fraud model splits a node of <b>8 lakh payments</b> into 2 lakh (left) and 6 lakh (right). Building a histogram costs one pass over the rows. With the subtraction trick she scans only the smaller child.',
    task: 'Write <code>sibling(parent, child)</code> that returns the other child\'s histogram (bin by bin parent − child), and <code>rows_scanned(n_left, n_right)</code> that returns how many rows must be scanned for both children with the trick (only the smaller one).',
    starter: `def sibling(parent, child):
    # bin by bin: parent - child
    return []

def rows_scanned(n_left, n_right):
    # with subtraction only the smaller child is scanned
    return n_left + n_right

print(sibling([29, -8, -21], [33, 1, 7]))
print("rows scanned:", rows_scanned(200000, 600000))`, input: '',
    tests: [['items feature: [−4, −9, −28]', 'sibling([29, -8, -21], [33, 1, 7]) == [-4, -9, -28]'], ['hessians too', 'sibling([4, 2, 4], [3, 1, 1]) == [1, 1, 3]'], ['2 lakh vs 6 lakh → 2 lakh rows', 'rows_scanned(200000, 600000) == 200000 and rows_scanned(7, 3) == 3'], ['prints rows scanned: 200000', /rows scanned: 200000/]],
    hint: 'return [p - c for p, c in zip(parent, child)] and return min(n_left, n_right)',
    sol: `def sibling(parent, child):
    return [p - c for p, c in zip(parent, child)]

def rows_scanned(n_left, n_right):
    return min(n_left, n_right)

print(sibling([29, -8, -21], [33, 1, 7]))
print("rows scanned:", rows_scanned(200000, 600000))`,
    tg: { story: 'Kavya-voda fraud model <b>8 lakh payments</b> irukura oru node-a 2 lakh (left), 6 lakh (right)-aa split pannudhu. Oru histogram katta rows mela oru pass venum. Subtraction trick-oda chinna child-a mattum scan pannuvaanga.',
      task: 'Innoru child-oda histogram-a (bin by bin parent − child) return panra <code>sibling(parent, child)</code>, trick-oda rendu children-kkum evlo rows scan pannanum nu (chinnadhu mattum) return panra <code>rows_scanned(n_left, n_right)</code> ezhudhunga.', plan: 'zip(parent, child)-la ovvoru jodi-kkum p − c → list. Rows: min(n_left, n_right).', hint: 'return [p - c for p, c in zip(parent, child)], return min(n_left, n_right)' } },

  { label: 'Real-world', title: 'EFB: bundle the city columns', story: 'A delivery table has one-hot city columns Chennai, Madurai, Coimbatore. In each row at most one is 1, so LightGBM can store them as <b>one</b> bundled column.',
    task: 'Write <code>offsets(sizes)</code>: the offset of each feature = total bins used by the features before it ([1, 1, 1] → [0, 1, 2]; [4, 3, 5] → [0, 4, 7]). Write <code>bundle_row(row, offs)</code>: the value + offset of the first non-zero feature in the row, or 0 if all are zero. Write <code>conflicts(f1, f2)</code>: the number of rows where both columns are non-zero.',
    starter: `rows = [[1, 0, 0], [0, 1, 0], [0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]]   # Chennai, Madurai, Coimbatore

def offsets(sizes):
    return [0] * len(sizes)

def bundle_row(row, offs):
    return 0

def conflicts(f1, f2):
    return 0

offs = offsets([1, 1, 1])
print("offsets:", offs)
print("bundle:", [bundle_row(r, offs) for r in rows])`, input: '',
    tests: [['offsets [1, 1, 1] → [0, 1, 2] and [4, 3, 5] → [0, 4, 7]', 'offsets([1, 1, 1]) == [0, 1, 2] and offsets([4, 3, 5]) == [0, 4, 7]'], ['city bundle 1, 2, 0, 3, 1, 2', 'bundle_row([0, 0, 1], [0, 1, 2]) == 3 and bundle_row([0, 1, 0], [0, 1, 2]) == 2 and bundle_row([0, 0, 0], [0, 1, 2]) == 0'], ['bins with bigger ranges: C = 2 → 9', 'bundle_row([0, 0, 2], [0, 4, 7]) == 9'], ['conflicts counted', 'conflicts([1, 0, 1, 1], [1, 1, 0, 2]) == 2 and conflicts([1, 0], [0, 1]) == 0'], ['prints bundle: [1, 2, 0, 3, 1, 2]', /bundle: \[1, 2, 0, 3, 1, 2\]/]],
    hint: 'offsets: run a total t = 0, append t, then t += s. bundle_row: for j, v in enumerate(row): if v != 0: return v + offs[j]; return 0. conflicts: sum(1 for a, b in zip(f1, f2) if a != 0 and b != 0)',
    sol: `rows = [[1, 0, 0], [0, 1, 0], [0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]]   # Chennai, Madurai, Coimbatore

def offsets(sizes):
    out, t = [], 0
    for s in sizes:
        out.append(t)
        t = t + s
    return out

def bundle_row(row, offs):
    for j, v in enumerate(row):
        if v != 0:
            return v + offs[j]
    return 0

def conflicts(f1, f2):
    return sum(1 for a, b in zip(f1, f2) if a != 0 and b != 0)

offs = offsets([1, 1, 1])
print("offsets:", offs)
print("bundle:", [bundle_row(r, offs) for r in rows])`,
    tg: { story: 'Oru delivery table-la Chennai, Madurai, Coimbatore one-hot city columns. Ovvoru row-layum maximum onnu dhaan 1, so LightGBM avangala <b>oru</b> bundled column-aa store pannalaam.',
      task: '<code>offsets(sizes)</code> ezhudhunga: ovvoru feature-oda offset = adhukku munnaadi irukura features use panna mottha bins ([1, 1, 1] → [0, 1, 2]; [4, 3, 5] → [0, 4, 7]). <code>bundle_row(row, offs)</code>: row-la first non-zero feature-oda value + offset, ellam zero-na 0. <code>conflicts(f1, f2)</code>: rendu columns-um non-zero aana rows ennikkai.', plan: '(1) running total t: append t, appuram t += s. (2) row-la first non-zero-a kandupidichu offset add. (3) zip panni rendum non-zero aanadha count.', hint: 'offsets: t = 0, append t, t += s. bundle_row: for j, v in enumerate(row): if v != 0: return v + offs[j]; return 0. conflicts: sum(1 for a, b in zip(f1, f2) if a != 0 and b != 0)' } },

  { label: 'Project', title: 'A mini LightGBM: histogram boosting with stumps', story: 'Put the whole topic together into one working booster for the delivery data: bins, gradients, histogram, best split by gain, leaf values −G/(H+λ), and a learning rate. Each round adds one 2-leaf tree (a stump), exactly the way LightGBM adds a tree.',
    task: 'Complete <code>fit_boost(x, y, edges, rounds, lr, lam)</code>. Start with F = mean(y) for every row. Each round: g = F − y, h = 1; histogram with <code>build_hist</code>; <code>best_split_hist</code>; leaf values w<sub>L</sub> = −G<sub>L</sub>/(H<sub>L</sub>+λ) for bins ≤ best_bin and w<sub>R</sub> = −G<sub>R</sub>/(H<sub>R</sub>+λ) for the others (if best_bin is None, every row gets −G/(H+λ)); F += lr × w of the row\'s bin. Append the training MSE after each round and return the list.',
    starter: `x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]   # distance (km)
y = [18, 20, 24, 22, 30, 32, 35, 40, 42, 47]            # delivery time (min)
edges = [3, 5, 7.5]

def bin_index(v, edges):
    b = 0
    while b < len(edges) and v >= edges[b]:
        b = b + 1
    return b

def build_hist(bins, g, h, k):
    G, H = [0] * k, [0] * k
    for i in range(len(bins)):
        G[bins[i]] += g[i]
        H[bins[i]] += h[i]
    return G, H

def best_split_hist(G, H, lam):
    Gt, Ht = sum(G), sum(H)
    GL, HL = 0, 0
    best_gain, best_bin = 0, None
    for b in range(len(G) - 1):
        GL, HL = GL + G[b], HL + H[b]
        GR, HR = Gt - GL, Ht - HL
        gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - Gt**2 / (Ht + lam))
        if gain > best_gain:
            best_gain, best_bin = gain, b
    return best_bin, best_gain

def fit_boost(x, y, edges, rounds, lr, lam):
    n = len(x)
    bins = [bin_index(v, edges) for v in x]
    k = len(edges) + 1
    F = [sum(y) / n] * n
    history = []
    for r in range(rounds):
        # 1. g = F - y, h = 1   2. histogram   3. best split
        # 4. leaf value for every bin   5. F = F + lr * w[bin]   6. append the MSE
        pass
    return history

hist = fit_boost(x, y, edges, 4, 0.5, 1)
print("MSE after each round:", [round(v, 3) for v in hist])`,
    sol: `x = [1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6]   # distance (km)
y = [18, 20, 24, 22, 30, 32, 35, 40, 42, 47]            # delivery time (min)
edges = [3, 5, 7.5]

def bin_index(v, edges):
    b = 0
    while b < len(edges) and v >= edges[b]:
        b = b + 1
    return b

def build_hist(bins, g, h, k):
    G, H = [0] * k, [0] * k
    for i in range(len(bins)):
        G[bins[i]] += g[i]
        H[bins[i]] += h[i]
    return G, H

def best_split_hist(G, H, lam):
    Gt, Ht = sum(G), sum(H)
    GL, HL = 0, 0
    best_gain, best_bin = 0, None
    for b in range(len(G) - 1):
        GL, HL = GL + G[b], HL + H[b]
        GR, HR = Gt - GL, Ht - HL
        gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - Gt**2 / (Ht + lam))
        if gain > best_gain:
            best_gain, best_bin = gain, b
    return best_bin, best_gain

def fit_boost(x, y, edges, rounds, lr, lam):
    n = len(x)
    bins = [bin_index(v, edges) for v in x]
    k = len(edges) + 1
    F = [sum(y) / n] * n
    history = []
    for r in range(rounds):
        g = [F[i] - y[i] for i in range(n)]
        h = [1] * n
        G, H = build_hist(bins, g, h, k)
        b, gain = best_split_hist(G, H, lam)
        if b is None:
            w = [-sum(G) / (sum(H) + lam)] * k
        else:
            GL, HL = sum(G[: b + 1]), sum(H[: b + 1])
            GR, HR = sum(G) - GL, sum(H) - HL
            w = [-GL / (HL + lam) if j <= b else -GR / (HR + lam) for j in range(k)]
        F = [F[i] + lr * w[bins[i]] for i in range(n)]
        history.append(sum((F[i] - y[i]) ** 2 for i in range(n)) / n)
    return history

hist = fit_boost(x, y, edges, 4, 0.5, 1)
print("MSE after each round:", [round(v, 3) for v in hist])`,
    input: '',
    tests: [['4 rounds on the deliveries: MSE 45.24, 30.146, 20.611, 15.51', "isinstance(fit_boost(x, y, edges, 4, 0.5, 1), list) and len(fit_boost(x, y, edges, 4, 0.5, 1)) == 4 and all(abs(a - b) < 0.002 for a, b in zip(fit_boost(x, y, edges, 4, 0.5, 1), [45.24, 30.146, 20.611, 15.51]))"], ['the MSE goes down every round', "isinstance(fit_boost(x, y, edges, 4, 0.5, 1), list) and len(fit_boost(x, y, edges, 4, 0.5, 1)) == 4 and all(a > b for a, b in zip(fit_boost(x, y, edges, 4, 0.5, 1), fit_boost(x, y, edges, 4, 0.5, 1)[1:]))"], ['other data, λ = 0, lr = 1', "isinstance(fit_boost([1, 2, 3, 4, 5, 6], [5, 6, 5, 15, 16, 15], [2.5, 3.5, 4.5], 3, 1.0, 0), list) and len(fit_boost([1, 2, 3, 4, 5, 6], [5, 6, 5, 15, 16, 15], [2.5, 3.5, 4.5], 3, 1.0, 0)) == 3 and all(abs(a - b) < 0.002 for a, b in zip(fit_boost([1, 2, 3, 4, 5, 6], [5, 6, 5, 15, 16, 15], [2.5, 3.5, 4.5], 3, 1.0, 0), [0.222, 0.208, 0.177]))"], ['one edge only', "isinstance(fit_boost(x, y, [5], 2, 1.0, 1), list) and len(fit_boost(x, y, [5], 2, 1.0, 1)) == 2 and abs(fit_boost(x, y, [5], 2, 1.0, 1)[0] - 24.228) < 0.002"], ['prints the MSE list', /MSE after each round: \[45\.24, 30\.146, 20\.611, 15\.51\]/]],
    hint: 'Inside the loop: g, h → G, H = build_hist(...) → b, gain = best_split_hist(G, H, lam) → w list of length k → F = [F[i] + lr * w[bins[i]] …] → history.append(mean squared error).',
    tg: { story: 'Mottha topic-ayum delivery data-ku oru working booster-aa serunga: bins, gradients, histogram, gain vechu best split, leaf values −G/(H+λ), learning rate. Ovvoru round-um oru 2-leaf tree (stump) add pannum, LightGBM oru tree add panra maadhiriye.',
      task: '<code>fit_boost(x, y, edges, rounds, lr, lam)</code>-a complete pannunga. Ovvoru row-kkum F = mean(y)-la start. Ovvoru round-um: g = F − y, h = 1; <code>build_hist</code>-oda histogram; <code>best_split_hist</code>; bins ≤ best_bin-ku w<sub>L</sub> = −G<sub>L</sub>/(H<sub>L</sub>+λ), matha bins-ku w<sub>R</sub> = −G<sub>R</sub>/(H<sub>R</sub>+λ) (best_bin None-na ella rows-kkum −G/(H+λ)); F += lr × row-oda bin w. Ovvoru round-kkum appuram training MSE-a append panni list return pannunga.',
      plan: 'Loop-kulla: (1) g, h lists (2) G, H = build_hist (3) b, gain = best_split_hist (4) w list (length k) (5) F update (6) MSE append.', hint: 'Loop-kulla: g, h → G, H = build_hist(...) → b, gain = best_split_hist(G, H, lam) → length k w list → F = [F[i] + lr * w[bins[i]] …] → history.append(mean squared error).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /No module named 'lightgbm'|No module named 'xgboost'/, en: '<b>LightGBM / XGBoost are not available in this browser lab.</b> Use <code>from sklearn.ensemble import HistGradientBoostingClassifier</code> (or <code>…Regressor</code>): it uses the same histogram bins and leaf-wise growth (<code>max_leaf_nodes</code>, <code>max_bins</code>). Real <code>lightgbm</code> code runs on your own laptop.', tg: '<b>Indha browser lab-la LightGBM / XGBoost illa.</b> <code>from sklearn.ensemble import HistGradientBoostingClassifier</code> (illa <code>…Regressor</code>) use pannunga: adhe histogram bins, leaf-wise growth (<code>max_leaf_nodes</code>, <code>max_bins</code>). Real <code>lightgbm</code> code unga laptop-la odum.' },
  { code: /\*\*\s*2\s*\/\s*\(?\s*H[LR]?\s*\)/, no: /lam/, en: 'The gain needs <b>H + λ</b> in every denominator: <code>GL**2 / (HL + lam)</code>. Without λ the bin-1 gain of the deliveries becomes 180 instead of 128.', tg: 'Gain-la ovvoru denominator-layum <b>H + λ</b> venum: <code>GL**2 / (HL + lam)</code>. λ illaama deliveries-oda bin-1 gain 128-ku badhila 180 aagum.' },
  { code: /\b(y\[i\]|yi)\s*-\s*(F\[i\]|F0)\b/, en: 'For the loss ½(y − F)² the gradient is <b>g = F − y</b>, not y − F. With the wrong sign every leaf value −G/(H+λ) points the wrong way and the error grows.', tg: '½(y − F)² loss-ku gradient <b>g = F − y</b>, y − F illa. Thappu sign-la ovvoru leaf value −G/(H+λ)-um thappu pakkam kaattum, error valarum.' },
  { code: /v\s*>\s*edges\[|searchsorted\([^)]*side\s*=\s*["']left/, en: 'A value <b>equal to an edge</b> belongs to the bin on the right: count edges with <code>v &gt;= edges[b]</code> (or <code>np.searchsorted(edges, x, side="right")</code>). With <code>&gt;</code> the delivery at 5.0 km falls into the wrong bin.', tg: 'Edge-ku <b>equal-aana value</b> right bin-ku sondham: <code>v &gt;= edges[b]</code>-oda edges-a ennunga (illa <code>np.searchsorted(edges, x, side="right")</code>). <code>&gt;</code> use panna 5.0 km delivery thappu bin-la vizhum.' },
  { code: /def goss_estimate[\s\S]*return\s+sum\([^\n]*\+\s*sum\(/, no: /\(\s*1\s*-\s*a\s*\)\s*\/\s*b/, en: 'GOSS must multiply the <b>sampled</b> small-gradient rows by <b>(1 − a)/b</b>; otherwise they count too little and G and H are biased (25 instead of 45 for G_left).', tg: 'GOSS <b>sample aana</b> chinna-gradient rows-a <b>(1 − a)/b</b>-aal multiply pannanum; illa-na avanga romba kammiyaa count aagi G, H biased aagum (G_left-ku 45-ku badhila 25).' },
  { code: /sorted\([^)]*key\s*=\s*lambda\s+i\s*:\s*abs\(g\[i\]\)\s*\)/, no: /reverse\s*=\s*True/, en: 'GOSS keeps the rows with the <b>largest</b> |g|: sort with <code>key=lambda i: -abs(g[i])</code> (or <code>reverse=True</code>). Sorting by abs(g) alone keeps the smallest ones.', tg: 'GOSS <b>periya</b> |g| rows-a vechukkum: <code>key=lambda i: -abs(g[i])</code>-oda sort pannunga (illa <code>reverse=True</code>). abs(g) mattum-na chinnadhu vechukkapadum.' },
  { code: /for\s+b\s+in\s+range\(\s*len\(G\)\s*\)\s*:/, en: 'The scan has only <b>k − 1</b> boundaries: <code>for b in range(len(G) - 1)</code>. A "split" after the last bin puts every row on the left and gives a meaningless gain.', tg: 'Scan-la <b>k − 1</b> boundaries mattum: <code>for b in range(len(G) - 1)</code>. Kadaisi bin-ku appuram "split" ella rows-ayum left-la podum, artham illaadha gain kudukkum.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is LightGBM? Name its two main novel techniques.', co: 'CO3', k: 'K1',
      a: 'LightGBM (Light Gradient Boosting Machine, Microsoft, Ke et al. 2017) is a fast, memory-efficient implementation of gradient boosted decision trees. Its two novel techniques are <b>GOSS</b> (Gradient-based One-Side Sampling) and <b>EFB</b> (Exclusive Feature Bundling); it also uses histogram-based split finding and leaf-wise tree growth.',
      tg: { q: 'LightGBM na enna? Adhoda rendu main pudhu techniques per sollunga.', a: 'Microsoft-oda fast gradient boosted trees library (2017). GOSS, EFB rendum ezhudhunga; histogram, leaf-wise-um mention pannunga.' } },
    { q: 'Why is exact greedy split finding slow on large data?', co: 'CO3', k: 'K2',
      a: 'For every node and every feature it must visit the rows in sorted order and evaluate the gain at every threshold: (n − 1)·d candidate splits per node, plus O(d·n log n) sorting and extra memory for the sorted indices. For n = 5 × 10<sup>7</sup>, d = 200 that is about 10<sup>10</sup> candidates per node.',
      tg: { q: 'Periya data-la exact greedy split finding yen slow?', a: 'Ovvoru node, ovvoru feature-kkum sorted order-la ella thresholds: (n − 1)·d candidates + sorting. Number example kudunga.' } },
    { q: 'Define a histogram in histogram-based split finding.', co: 'CO3', k: 'K1',
      a: 'Each feature is discretised into k bins by k − 1 edges. The histogram stores, for each bin b, G<sub>b</sub> = Σ g<sub>i</sub> and H<sub>b</sub> = Σ h<sub>i</sub> over the rows whose value falls in the bin (and the count). Splits are tried only at the k − 1 bin boundaries.',
      tg: { q: 'Histogram-based split finding-la histogram define pannunga.', a: 'k bins; ovvoru bin-kkum G_b = Σg, H_b = Σh. Splits bin boundaries-la mattum.' } },
    { q: 'Write the gain formula used by LightGBM to score a split.', co: 'CO3', k: 'K1',
      a: `${tex(R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{(G_L+G_R)^2}{H_L+H_R+\lambda}\Big] - \gamma`)} where G, H are sums of gradients and hessians on each side, λ the L2 penalty (lambda_l2) and γ the minimum gain to split.`,
      tg: { q: 'Split-a score panna LightGBM use panra gain formula ezhudhunga.', a: 'Topic 32-oda adhe formula; G, H, λ, γ symbols-a explain pannunga.' } },
    { q: 'A histogram has G = (24, 17, −14, −27), H = (2, 3, 3, 2), λ = 1. Find the gain of the split after bin 2.', co: 'CO3', k: 'K3',
      a: 'G<sub>L</sub> = 41, H<sub>L</sub> = 5, G<sub>R</sub> = −41, H<sub>R</sub> = 5, G = 0. Gain = ½[41²/6 + 41²/6 − 0] = ½(280.17 + 280.17) = <b>280.17</b>. <span class="mk">2 marks</span>',
      tg: { q: 'Histogram G = (24, 17, −14, −27), H = (2, 3, 3, 2), λ = 1. Bin 2-ku appuram split gain kandupidinga.', a: 'G_L = 41, H_L = 5, G_R = −41 → ½[1681/6 × 2] = 280.17.' } },
    { q: 'State the histogram subtraction trick.', co: 'CO3', k: 'K1',
      a: 'Because every row of a parent node goes to exactly one child, hist(parent) = hist(left) + hist(right) bin by bin. LightGBM builds the histogram of the <b>smaller</b> child only and gets the larger one as hist(parent) − hist(smaller child), costing k subtractions per feature instead of a pass over the rows.',
      tg: { q: 'Histogram subtraction trick sollunga.', a: 'Parent = left + right, so sibling = parent − child. Chinna child mattum scan.' } },
    { q: 'Distinguish leaf-wise and level-wise tree growth.', co: 'CO3', k: 'K2',
      a: '<b>Level-wise (depth-wise):</b> splits every leaf of the current depth before going deeper; balanced trees (XGBoost default). <b>Leaf-wise (best-first):</b> always splits the leaf with the largest gain anywhere in the tree until num_leaves is reached; lower loss for the same number of leaves but can grow deep, unbalanced trees and overfit (LightGBM).',
      tg: { q: 'Leaf-wise, level-wise tree growth vithyaasam sollunga.', a: 'Level-wise: depth by depth, balanced. Leaf-wise: periya gain leaf modhalla, kammi loss, overfit risk.' } },
    { q: 'Why can leaf-wise growth overfit? Name two parameters that control it.', co: 'CO3', k: 'K2',
      a: 'It keeps splitting where the training loss falls most, so a branch can become very deep and thin, fitting a handful of noisy rows (especially on small data). Controls: <b>num_leaves</b>, <b>max_depth</b>, <b>min_data_in_leaf</b> (also min_gain_to_split, lambda_l2).',
      tg: { q: 'Leaf-wise growth yen overfit aagalaam? Kattupaduthura rendu parameters.', a: 'Aazhamaana mellisa branches konjam rows-a fit pannum. num_leaves, max_depth, min_data_in_leaf.' } },
    { q: 'Expand GOSS and state its main idea.', co: 'CO3', k: 'K1',
      a: '<b>Gradient-based One-Side Sampling.</b> Rows with large |g| are under-trained and matter most for the gain, so GOSS keeps the top a × 100% rows by |g|, randomly samples b × 100% of the data from the remaining rows, and multiplies the sampled rows\' g and h by (1 − a)/b to keep the sums unbiased.',
      tg: { q: 'GOSS expand panni main idea sollunga.', a: 'Periya |g| rows ellam vechukko, meedhila b sample, weight (1 − a)/b.' } },
    { q: 'In GOSS with a = 0.2 and b = 0.1, find the weight of a sampled row and the share of rows used.', co: 'CO3', k: 'K3',
      a: 'Weight = (1 − a)/b = 0.8/0.1 = <b>8</b>. Rows used = a + b = 0.3 = <b>30%</b> of the data. <span class="mk">2 marks</span>',
      tg: { q: 'a = 0.2, b = 0.1 GOSS-la sample row weight, use aagura rows pangu kandupidinga.', a: '0.8/0.1 = 8; 0.2 + 0.1 = 30%.' } },
    { q: 'Why does GOSS multiply sampled rows by (1 − a)/b?', co: 'CO3', k: 'K2',
      a: 'Each of the (1 − a)n small-gradient rows is sampled with probability bn/((1 − a)n) = b/(1 − a). Weighting a sampled row by (1 − a)/b makes its expected contribution g<sub>i</sub> × (b/(1 − a)) × ((1 − a)/b) = g<sub>i</sub>, so the estimates of G and H are unbiased.',
      tg: { q: 'GOSS sample rows-a yen (1 − a)/b-aal multiply pannudhu?', a: 'Pick chance b/(1 − a); weight (1 − a)/b-oda expected contribution = g_i: unbiased.' } },
    { q: 'What is Exclusive Feature Bundling (EFB)?', co: 'CO3', k: 'K1',
      a: 'In sparse data many features are mutually exclusive (never non-zero in the same row, e.g. one-hot columns). EFB merges such features into one bundle by adding an offset to each feature\'s bin values so that their ranges do not overlap. This reduces the number of features d, and so the histogram cost O(n·d).',
      tg: { q: 'Exclusive Feature Bundling (EFB) na enna?', a: 'Serndhu non-zero aagaadha sparse features-a offsets vechu oru feature-aa join pannu; d korayum.' } },
    { q: 'Features A (bins 1–4) and B (bins 1–3) are exclusive and bundled in that order. What is the bundle value of a row with B = 3?', co: 'CO3', k: 'K3',
      a: 'Offset of B = number of bins used by A = 4. Bundle value = 3 + 4 = <b>7</b> (B occupies 5–7, A keeps 1–4, 0 means both zero).',
      tg: { q: 'A (bins 1–4), B (bins 1–3) exclusive, indha order-la bundle. B = 3 row-oda bundle value?', a: 'B offset 4 → 3 + 4 = 7.' } },
    { q: 'How does LightGBM handle a categorical feature with k categories?', co: 'CO3', k: 'K2',
      a: 'Instead of one-hot encoding or trying all 2<sup>k−1</sup> − 1 groupings, it sorts the categories by G/(H + cat_smooth) and scans the k − 1 splits of that order (Fisher\'s method). Parameters such as min_data_per_group and cat_smooth limit overfitting on rare categories.',
      tg: { q: 'k categories irukura categorical feature-a LightGBM epdi handle pannum?', a: 'G/(H + cat_smooth) padi sort, k − 1 splits mattum scan.' } },
    { q: 'What does the parameter num_leaves control? Give the relation with max_depth.', co: 'CO3', k: 'K2',
      a: 'num_leaves is the maximum number of leaves in one tree (default 31) and is the main model-complexity control in leaf-wise growth. A tree of depth d has at most 2<sup>d</sup> leaves, so num_leaves should be kept below 2<sup>max_depth</sup> (e.g. max_depth 7 → num_leaves &lt; 128).',
      tg: { q: 'num_leaves enna control pannum? max_depth-oda relation.', a: 'Tree-ku max leaves (31); num_leaves < 2^max_depth.' } },
    { q: 'Give two advantages of storing feature values as bins.', co: 'CO3', k: 'K2',
      a: '(1) <b>Speed:</b> only k − 1 candidate splits per feature and no sorting per node. (2) <b>Memory:</b> with k ≤ 256 each value fits in one byte (uint8) instead of 4–8 bytes. (Also: coarse bins act as regularisation.)',
      tg: { q: 'Values-a bins-aa store panradhoda rendu advantages.', a: 'Speed (k − 1 splits, sort illa), memory (1 byte).' } },
    { q: 'Name the scikit-learn estimator that is closest to LightGBM and two of its parameters.', co: 'CO3', k: 'K1',
      a: '<code>HistGradientBoostingClassifier</code> / <code>HistGradientBoostingRegressor</code>: histogram-based, leaf-wise. Parameters: <code>max_leaf_nodes</code> (like num_leaves), <code>max_bins</code> (like max_bin, ≤ 255), <code>min_samples_leaf</code>, <code>learning_rate</code>, <code>max_iter</code>, <code>l2_regularization</code>.',
      tg: { q: 'LightGBM-ku romba pakkathula irukura scikit-learn estimator, adhoda rendu parameters.', a: 'HistGradientBoostingClassifier; max_leaf_nodes, max_bins.' } },
    { q: 'Compare LightGBM and XGBoost in any two aspects.', co: 'CO3', k: 'K2',
      a: '(1) <b>Growth:</b> LightGBM leaf-wise (num_leaves), XGBoost level-wise by default (max_depth). (2) <b>Sampling / sparsity:</b> LightGBM has GOSS and EFB; XGBoost uses row subsampling and sparsity-aware splits. Both use the same second-order gain and support histogram split finding.',
      tg: { q: 'LightGBM, XGBoost-a endha rendu aspects-laiyaavadhu compare pannunga.', a: 'Growth (leaf vs level), GOSS/EFB vs subsample/sparsity-aware.' } },
    { q: 'What is min_data_in_leaf and why is it important in LightGBM?', co: 'CO3', k: 'K2',
      a: 'The minimum number of rows a leaf must contain (default 20, also called min_child_samples). Splits that would create a smaller leaf are not allowed. It is a key guard against overfitting in leaf-wise growth, which would otherwise create tiny leaves for a few noisy rows.',
      tg: { q: 'min_data_in_leaf na enna, LightGBM-la yen mukkiyam?', a: 'Leaf-la minimum rows (20); leaf-wise chinna leaves-a thadukkum.' } },
    { q: 'For squared loss, write g and h, and the leaf value w* of a leaf with G = −41, H = 5, λ = 1.', co: 'CO3', k: 'K3',
      a: 'g = F − y, h = 1. w* = −G/(H + λ) = 41/6 = <b>6.83</b> (the prediction is raised by 6.83).',
      tg: { q: 'Squared loss-ku g, h; G = −41, H = 5, λ = 1 leaf-oda w* ezhudhunga.', a: 'g = F − y, h = 1; w* = 41/6 = 6.83.' } },
  ],
  partB: [
    { q: 'Explain histogram-based split finding in LightGBM. For the data below (x = distance, y = delivery time, F₀ = mean(y)), with bin edges 3, 5, 7.5, squared loss and λ = 1, build the histogram and find the best split. x: 1.2, 2.5, 3.1, 3.8, 4.4, 5.0, 6.3, 7.1, 8.4, 9.6; y: 18, 20, 24, 22, 30, 32, 35, 40, 42, 47.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">3 marks</span> Bucket each feature into k bins once; per node accumulate G<sub>b</sub>, H<sub>b</sub> in one pass; scan only k − 1 boundaries with running sums; gain from Topic 32.</li>
        <li><b>Gradients</b> <span class="mk">2 marks</span> F₀ = 310/10 = 31; g = F₀ − y = 13, 11, 7, 9, 1, −1, −4, −9, −11, −16; h = 1.</li>
        <li><b>Histogram</b> <span class="mk">3 marks</span> Bins [0,3): orders 1, 2 → G = 24, H = 2; [3,5): 3–5 → 17, 3; [5,7.5): 6–8 → −14, 3; [7.5,10): 9, 10 → −27, 2. Total G = 0, H = 10.</li>
        <li><b>Scan</b> <span class="mk">4 marks</span> x &lt; 3: ½[576/3 + 576/9] = 128. x &lt; 5: ½[1681/6 + 1681/6] = 280.17. x &lt; 7.5: ½[729/9 + 729/3] = 162.</li>
        <li><b>Result</b> <span class="mk">1 mark</span> Best split x &lt; 5, gain 280.17; leaf values −41/6 = −6.83 and +6.83. The exact method (9 thresholds) gives the same best split.</li></ol>`,
      tg: { q: 'Histogram split finding explain panni, kudutha data-ku histogram katti best split kandupidinga.', a: 'Plan: idea → F₀ = 31, g list → 4 bins G, H table → 3 gains (128, 280.17, 162) → x < 5, leaf values ±6.83.' } },
    { q: 'Compare leaf-wise and level-wise tree growth with a neat diagram. Using the 12 points x = 1 … 12, y = 10, 12, 30, 32, 50, 52, 90, 92, 91, 93, 90, 92 (λ = 0), show the training SSE of both methods after 2, 3 and 4 leaves. Discuss overfitting and the parameters that control it.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Definitions and diagram</b> <span class="mk">3 marks</span> Level-wise: split all leaves at depth d, then d + 1 (balanced tree). Leaf-wise: split the leaf of largest gain anywhere (unbalanced). Draw both trees with 4 leaves.</li>
        <li><b>Root</b> <span class="mk">2 marks</span> SSE₀ = 12533.67; best split x &lt; 6.5 (gain 5460.17) → SSE 1613.33 (both).</li>
        <li><b>3 leaves</b> <span class="mk">2 marks</span> Left part x &lt; 2.5 (gain 600) → SSE 413.33 (both).</li>
        <li><b>4 leaves</b> <span class="mk">3 marks</span> Leaf-wise: x &lt; 4.5 inside the left part (gain 200) → 13.33. Level-wise: must split the right part (gain 1.07) → 411.20.</li>
        <li><b>Overfitting</b> <span class="mk">3 marks</span> Leaf-wise can grow deep thin branches on noise; control with num_leaves (&lt; 2^max_depth), max_depth, min_data_in_leaf, min_gain_to_split, lambda_l2, and early stopping.</li></ol>`,
      tg: { q: 'Leaf-wise, level-wise-a diagram-oda compare panni, 12 points-la 2, 3, 4 leaves-ku SSE kaattunga; overfitting, parameters discuss pannunga.', a: 'Plan: definitions + diagram → 12533.67 → 1613.33 → 413.33 → 13.33 vs 411.20 → overfitting controls.' } },
    { q: 'Describe Gradient-based One-Side Sampling (GOSS). Derive the weight (1 − a)/b. For gradients g = 13, 11, 7, 9, 1, −1, −4, −9, −11, −16 (rows 1–5 go left), a = 0.2, b = 0.3, kept rows 1 and 10 and sampled rows 2, 5, 8, estimate G<sub>L</sub>, H<sub>L</sub>, G<sub>R</sub>, H<sub>R</sub> and the gain (h = 1, λ = 1). Compare with the true gain.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">3 marks</span> Small |g| rows are already well fitted; keep top a·n by |g|, sample b·n from the rest, amplify sampled rows; each tree uses (a + b) of the data.</li>
        <li><b>Derivation</b> <span class="mk">3 marks</span> P(pick) = bn/((1 − a)n) = b/(1 − a); E[w g 1(picked)] = g ⇒ w = (1 − a)/b. Here w = 0.8/0.3 = 8/3.</li>
        <li><b>Estimate</b> <span class="mk">4 marks</span> G<sub>L</sub> = 13 + (8/3)(11 + 1) = 45; H<sub>L</sub> = 1 + 2(8/3) = 6.33; G<sub>R</sub> = −16 + (8/3)(−9) = −40; H<sub>R</sub> = 1 + 8/3 = 3.67. Gain = ½[2025/7.33 + 1600/4.67 − 25/11] = 308.36.</li>
        <li><b>Compare</b> <span class="mk">3 marks</span> True: G<sub>L</sub> = 41, H<sub>L</sub> = 5, gain 280.17. One draw is noisy but the same split wins; on average the estimate is unbiased and, because no large-gradient row is dropped, far less noisy than uniform sampling.</li></ol>`,
      tg: { q: 'GOSS describe panni, weight derive panni, kudutha numbers-la estimate kandupidichu true gain-oda compare pannunga.', a: 'Plan: idea → P = b/(1 − a), w = (1 − a)/b = 8/3 → 45, 6.33, −40, 3.67, gain 308.36 → true 280.17, unbiased, less noisy.' } },
    { q: 'Explain Exclusive Feature Bundling (EFB) with an example. How are bundles found and how are values merged? What is a conflict?', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Motivation</b> <span class="mk">2 marks</span> High-dimensional sparse data (one-hot); histogram cost O(n·d); many features never non-zero together.</li>
        <li><b>Finding bundles</b> <span class="mk">4 marks</span> Build a graph: features as vertices, an edge weighted by the number of rows where both are non-zero (conflicts). Sort features by degree and greedily put each into an existing bundle if the total conflicts stay below K (max_conflict_rate), else start a new bundle (graph-colouring idea).</li>
        <li><b>Merging values</b> <span class="mk">4 marks</span> Give each feature an offset = bins used by the features before it; bundle = value + offset when non-zero, 0 when all zero. Example: Chennai, Madurai, Coimbatore one-hot → offsets 0, 1, 2 → rows (1,0,0) → 1, (0,1,0) → 2, (0,0,1) → 3, (0,0,0) → 0. A uses 1–4, B uses 1–3 → B becomes 5–7.</li>
        <li><b>Effect</b> <span class="mk">3 marks</span> d drops from features to bundles; splits on the bundle still separate each original feature; a small conflict rate trades a little accuracy for speed.</li></ol>`,
      tg: { q: 'EFB-a example-oda explain pannunga; bundles epdi kandupidikkuradhu, values epdi merge, conflict na enna?', a: 'Plan: sparse motivation → conflict graph + greedy → offsets example (cities, 1–4 / 5–7) → d korayum.' } },
    { q: 'Describe the complete LightGBM training algorithm combining histograms, leaf-wise growth, GOSS and EFB. Write the pseudo code and state the complexity of each part.', marks: 15, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Pre-processing</b> <span class="mk">3 marks</span> Bin every feature into ≤ max_bin quantile bins (uint8); find exclusive bundles with EFB → d' bundles.</li>
        <li><b>For each boosting round t</b> <span class="mk">3 marks</span> Compute g<sub>i</sub>, h<sub>i</sub> at F<sub>t−1</sub>; GOSS: keep top a·n by |g|, sample b·n, weight (1 − a)/b.</li>
        <li><b>Grow one tree leaf-wise</b> <span class="mk">5 marks</span> Root histogram O((a + b)n·d'); best split per leaf by scanning k − 1 bins O(k·d'); repeatedly split the leaf with the largest gain until num_leaves, max_depth or min_data_in_leaf stop it; for each split build the smaller child's histogram and subtract for the larger one.</li>
        <li><b>Update</b> <span class="mk">2 marks</span> Leaf values w* = −G/(H + λ); F<sub>t</sub> = F<sub>t−1</sub> + η·tree(x).</li>
        <li><b>Pseudo code and summary</b> <span class="mk">2 marks</span> Exact GBDT: O(n·d) with sorted scans and (n − 1)d candidates per node; LightGBM: O((a + b)n·d') histogram work and (k − 1)d' candidates.</li></ol>`,
      tg: { q: 'Histograms, leaf-wise, GOSS, EFB serndha mottha LightGBM training algorithm-a pseudo code, complexity-oda describe pannunga.', a: 'Plan: binning + EFB → round-ku g, h + GOSS → leaf-wise tree with subtraction → w*, F update → complexity compare.' } },
    { q: 'Derive the optimal leaf value and the split gain used by LightGBM from the second-order Taylor expansion of the loss. Show how the histogram supplies G and H. Apply to G = (10, 6, −4, −12), H = (3, 2, 3, 2), λ = 1.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Taylor</b> <span class="mk">3 marks</span> Σ ℓ(y<sub>i</sub>, F<sub>i</sub> + w) ≈ const + Σ(g<sub>i</sub> w + ½ h<sub>i</sub> w²); add ½λw² → obj(w) = Gw + ½(H + λ)w².</li>
        <li><b>Optimum</b> <span class="mk">3 marks</span> dobj/dw = 0 ⇒ w* = −G/(H + λ); obj* = −½G²/(H + λ). Gain = obj(parent) − obj(L) − obj(R) − γ.</li>
        <li><b>Histogram</b> <span class="mk">2 marks</span> G<sub>L</sub> = Σ<sub>j≤b</sub> G<sub>j</sub>, H<sub>L</sub> = Σ<sub>j≤b</sub> H<sub>j</sub>, right = total − left.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> G = 0, H = 10. After bin 1: ½[100/4 + 100/8] = 18.75; after bin 2: ½[256/6 + 256/6] = 42.67; after bin 3: ½[144/9 + 144/3] = 32. Best: after bin 2.</li>
        <li><b>Leaves</b> <span class="mk">1 mark</span> w<sub>L</sub> = −16/6 = −2.67, w<sub>R</sub> = +2.67.</li></ol>`,
      tg: { q: 'Taylor expansion-la irundhu leaf value, gain derive panni, histogram G, H epdi kudukkum nu kaatti, kudutha histogram-ku apply pannunga.', a: 'Plan: obj(w) = Gw + ½(H+λ)w² → w*, obj* → gain → running sums → 18.75, 42.67, 32 → ±2.67.' } },
    { q: 'Compare LightGBM, XGBoost and scikit-learn HistGradientBoosting in a table (split finding, tree growth, sampling, sparse and categorical features, main parameters). Which would you use in a browser-based Python lab and why?', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Table</b> <span class="mk">8 marks</span> Split: histogram / exact or hist (default hist) / histogram. Growth: leaf-wise num_leaves / level-wise max_depth (lossguide optional) / leaf-wise max_leaf_nodes. Sampling: GOSS, bagging / subsample / none. Sparse: EFB / sparsity-aware / dense. Categorical: native sorted / native (newer) / native categorical_features. Bins: 255 / 256 / 255.</li>
        <li><b>Common ground</b> <span class="mk">2 marks</span> All are second-order gradient boosting with gain G²/(H + λ), shrinkage and L2 regularisation.</li>
        <li><b>Browser lab</b> <span class="mk">3 marks</span> HistGradientBoosting: it is part of scikit-learn, which Pyodide provides; LightGBM and XGBoost need compiled libraries not available in the browser. It reproduces LightGBM's histogram + leaf-wise design.</li></ol>`,
      tg: { q: 'LightGBM, XGBoost, sklearn HistGradientBoosting-a table-la compare pannunga; browser lab-la edhu, yen?', a: 'Plan: 6-row table → common gain → HistGradientBoosting (Pyodide-la scikit-learn irukku).' } },
    { q: 'Discuss the main hyperparameters of LightGBM and give a practical tuning strategy. Explain the effect of num_leaves and min_data_in_leaf on training and test error with a sketch.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Size</b> <span class="mk">3 marks</span> num_leaves (31), max_depth (−1), min_data_in_leaf (20), min_gain_to_split.</li>
        <li><b>Learning</b> <span class="mk">2 marks</span> learning_rate (0.1), n_estimators with early stopping.</li>
        <li><b>Speed / randomness</b> <span class="mk">2 marks</span> max_bin (255), feature_fraction, bagging_fraction + bagging_freq, GOSS top_rate/other_rate.</li>
        <li><b>Regularisation and categories</b> <span class="mk">2 marks</span> lambda_l1, lambda_l2, categorical_feature, cat_smooth.</li>
        <li><b>Sketch and strategy</b> <span class="mk">4 marks</span> Training error falls steadily with num_leaves; test error is U-shaped (underfit at 2 leaves, best at a moderate value, overfit at many leaves with min_data_in_leaf = 1; raising min_data_in_leaf flattens the right side). Strategy: fix lr 0.05–0.1 + early stopping → tune num_leaves and min_data_in_leaf → sampling fractions ≈ 0.8 → λ → lower lr, more trees.</li></ol>`,
      tg: { q: 'LightGBM main hyperparameters, tuning strategy; num_leaves, min_data_in_leaf train/test error-a epdi maathum nu sketch-oda.', a: 'Plan: size, learning, speed, regularisation groups → U-shaped test curve sketch → tuning order.' } },
    { q: 'Explain how LightGBM reduces the cost of building histograms. Discuss histogram subtraction with a numerical example, and compute the cost saved when a node of 8 lakh rows splits into 2 lakh and 6 lakh rows.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Cost</b> <span class="mk">2 marks</span> Building a histogram is O(n·d); scanning it is O(k·d) and negligible.</li>
        <li><b>Subtraction</b> <span class="mk">4 marks</span> hist(P) = hist(L) + hist(R) ⇒ hist(larger) = hist(P) − hist(smaller). Example (items feature): parent G = (29, −8, −21), H = (4, 2, 4); left G = (33, 1, 7), H = (3, 1, 1) ⇒ right G = (−4, −9, −28), H = (1, 1, 3), equal to a direct scan.</li>
        <li><b>Cost saved</b> <span class="mk">3 marks</span> Without the trick: 2 + 6 = 8 lakh row visits per feature; with it: 2 lakh (+ k subtractions). Saving = 6 lakh row visits, 75% here; in general at least 50%.</li>
        <li><b>Other reductions</b> <span class="mk">4 marks</span> GOSS reduces rows to (a + b)n; EFB reduces features to bundles; uint8 bins make the pass cache-friendly.</li></ol>`,
      tg: { q: 'Histograms katta cost-a LightGBM epdi korakkudhu? Subtraction example, 8 lakh → 2 lakh + 6 lakh saving.', a: 'Plan: O(n·d) → parent − child example → 8 lakh vs 2 lakh (75% save) → GOSS, EFB.' } },
    { q: 'A bank wants to predict loan default from 50 lakh records with 300 features (many one-hot). Design a LightGBM-based solution: data preparation, the parameters you would set and why, how you would validate it, and how you would run a similar experiment in a browser lab without LightGBM.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Data</b> <span class="mk">3 marks</span> Keep categorical columns as categories (categorical_feature) instead of huge one-hot; leave missing values (learned direction); train/validation/test split by time.</li>
        <li><b>Parameters</b> <span class="mk">4 marks</span> objective binary, learning_rate 0.05, num_leaves 63, max_depth 8, min_data_in_leaf 100 (large data, rare defaults), max_bin 255, feature_fraction 0.8, GOSS or bagging 0.8 for speed, lambda_l2 1, is_unbalance or scale_pos_weight for the rare class.</li>
        <li><b>Validation</b> <span class="mk">3 marks</span> Early stopping on validation AUC; report test AUC, precision–recall; check feature importance and stability over time.</li>
        <li><b>Browser lab</b> <span class="mk">3 marks</span> Use HistGradientBoostingClassifier(max_leaf_nodes=63, max_bins=255, min_samples_leaf=100, l2_regularization=1, early_stopping=True, class_weight="balanced") on a sample; or implement histogram split finding and GOSS in numpy.</li></ol>`,
      tg: { q: 'Bank loan default (50 lakh records, 300 features) LightGBM solution design pannunga; browser lab-la epdi.', a: 'Plan: categorical + missing → parameters with reasons → early stopping, AUC → HistGradientBoosting equivalent.' } },
  ],
};

/* ---------- Animations ---------- */
const COL = { k: ['#0f766e', '#e6f4f1'], s: ['#d97706', '#fff7e6'], d: ['#98a2b3', '#f2f4f7'], b: ['#2e44b8', '#eef2ff'], '': ['#98a2b3', '#ffffff'] };
const chip = (txt, st, sub) => { const [b, bg] = COL[st] || COL['']; return `<span style="display:inline-block;margin:2px;padding:3px 7px;border:2px solid ${b};background:${bg};border-radius:7px;font-family:var(--mono);font-size:.78em;${st === 'd' ? 'color:#98a2b3;' : ''}">${txt}${sub !== undefined ? `<br><b>${sub}</b>` : ''}</span>`; };
/* four bin columns with the rows dropped so far and their totals */
const binsPic = (upto, hiBin, scanB) => `<div style="display:flex;gap:8px;flex-wrap:wrap">${[0, 1, 2, 3].map(b => { const rows = DX.map((x, i) => i).filter(i => DB[i] === b && b < upto); const G = sum(rows.map(i => DG[i])), H = rows.length; const left = scanB !== undefined && b <= scanB; return `<div style="flex:1;min-width:120px;border:2px solid ${b === hiBin ? '#d97706' : left ? '#0f766e' : '#d0d5dd'};border-radius:8px;padding:6px;background:${left ? '#e6f4f1' : '#fff'}"><div class="lhead">bin ${b + 1} ${BIN_NAMES[b]}</div><div>${rows.map(i => chip(`#${i + 1} x=${DX[i]}`, 'b', `g=${DG[i]}`)).join('') || '<span class="stepinfo">—</span>'}</div><div style="margin-top:4px"><b>G = ${b < upto ? G : '?'}</b>, <b>H = ${b < upto ? H : '?'}</b></div></div>`; }).join('')}</div>${scanB !== undefined ? `<p class="stepinfo">${L2s(`teal = left side of the split x &lt; ${EDGES[scanB]}`, `teal = split x &lt; ${EDGES[scanB]}-oda left side`)}</p>` : ''}`;
const gossPic = (stage, showW) => {
  const order = DG.map((_, i) => i).sort((a, b) => Math.abs(DG[b]) - Math.abs(DG[a]));
  return `<div class="lhead">${L2s('Rows sorted by |g| (biggest first)', '|g| padi sort aana rows (periyadhu modhalla)')}</div><div>${order.map(i => { const st = G_TOP.includes(i) && stage >= 1 ? 'k' : G_SAMP.includes(i) && stage >= 2 ? 's' : stage >= 2 ? 'd' : ''; const val = st === 's' && showW ? `${DG[i]}×8/3 = ${f2(DG[i] * GW)}` : `g = ${DG[i]}`; return chip(`#${i + 1} ${DX[i] < 5 ? 'L' : 'R'}`, st, val); }).join('')}</div><p class="stepinfo">${L2s('L / R = side of the split x &lt; 5 · teal = kept (top a) · amber = sampled (b) · grey = not used by this tree', 'L / R = split x &lt; 5-oda side · teal = vechukittadhu (top a) · amber = sample (b) · grey = indha tree use pannala')}</p>`;
};

const ANIMS = {
  /* NEW WORD: building the histogram and scanning it */
  histbuild(el){
    const lines = [
      L2s('F₀ = mean(y) = 310 / 10 = 31;  g = F₀ − y,  h = 1', 'F₀ = mean(y) = 310 / 10 = 31;  g = F₀ − y,  h = 1'),
      'bin 1 [0, 3): #1, #2 → G = 13 + 11 = 24, H = 2',
      'bin 2 [3, 5): #3, #4, #5 → G = 7 + 9 + 1 = 17, H = 3',
      'bin 3 [5, 7.5): #6, #7, #8 → G = −1 − 4 − 9 = −14, H = 3',
      'bin 4 [7.5, 10): #9, #10 → G = −11 − 16 = −27, H = 2',
      'x &lt; 3: ½[24²/3 + (−24)²/9 − 0] = 128',
      'x &lt; 5: ½[41²/6 + (−41)²/6 − 0] = 280.17',
      'x &lt; 7.5: ½[27²/9 + (−27)²/3 − 0] = 162',
      L2s('best: x &lt; 5 (3 tries instead of 9)', 'best: x &lt; 5 (9-ku badhila 3 tries)')];
    const frames = [
      { pic: binsPic(0) + `<div style="margin-top:6px">${DX.map((x, i) => chip(`#${i + 1} x=${x}`, 'b', `y=${DY[i]} g=${DG[i]}`)).join('')}</div>`, upto: 1, on: 0,
        vars: [lv('F₀', L2s('first prediction = mean delivery time', 'first prediction = mean delivery time'), '31', '310 ÷ 10', true), lv('g', L2s('gradient of each row', 'ovvoru row-oda gradient'), '13 … −16', 'F₀ − y'), lv('h', L2s('hessian of squared loss', 'squared loss hessian'), '1', '∂²/∂F²')],
        cap: ['Every delivery gets its gradient g = 31 − y. Positive g: the delivery was faster than 31 minutes; negative: slower.', 'Ovvoru delivery-kkum g = 31 − y. Positive g: 31 nimishatha vida fast; negative: slow.'] },
      ...[0, 1, 2, 3].map(b => { const rows = DX.map((x, i) => i).filter(i => DB[i] === b); return { pic: binsPic(b + 1, b), upto: b + 2, on: b + 1,
        vars: [lv(L2s('rows', 'rows'), L2s(`deliveries with x in ${BIN_NAMES[b]}`, `x ${BIN_NAMES[b]}-la irukura deliveries`), rows.map(i => '#' + (i + 1)).join(', '), L2s(`edges ${EDGES.join(', ')}`, `edges ${EDGES.join(', ')}`)), lv(`G${b + 1}`, L2s('sum of g in the bin', 'bin-la g sum'), String(HIST.G[b]), rows.map(i => DG[i]).join(' + ').replace(/\+ -/g, '− '), true), lv(`H${b + 1}`, L2s('sum of h (= count here)', 'h sum (inga = count)'), String(HIST.H[b]), rows.map(() => 1).join(' + '))],
        cap: [`Bin ${b + 1} collects ${rows.length} rows: G = ${HIST.G[b]}, H = ${HIST.H[b]}. This is the only step that touches the rows.`, `Bin ${b + 1}-la ${rows.length} rows serudhu: G = ${HIST.G[b]}, H = ${HIST.H[b]}. Rows-a thoduradhu indha step mattum dhaan.`] }; }),
      ...SCAN.out.map((o, j) => ({ pic: binsPic(4, -1, o.b), upto: 6 + j, on: 5 + j,
        vars: [lv('G_L, H_L', L2s('running sums of the left bins', 'left bins running sums'), `${o.GL}, ${o.HL}`, j ? L2s(`previous + bin ${o.b + 1}`, `munnaadi + bin ${o.b + 1}`) : L2s('bin 1', 'bin 1')), lv('G_R, H_R', L2s('total − left', 'total − left'), `${o.GR}, ${o.HR}`, `0 − ${o.GL}, 10 − ${o.HL}`), lv('gain', L2s(`gain of x < ${EDGES[o.b]}`, `x < ${EDGES[o.b]}-oda gain`), f2(o.gain), `½[${f2(o.GL * o.GL / (o.HL + 1))} + ${f2(o.GR * o.GR / (o.HR + 1))} − 0]`, true)],
        cap: [`Boundary x &lt; ${EDGES[o.b]}: left = bins 1–${o.b + 1}. Gain ${f2(o.gain)}. No row is visited, only the 4 bin totals.`, `Boundary x &lt; ${EDGES[o.b]}: left = bins 1–${o.b + 1}. Gain ${f2(o.gain)}. Endha row-um visit aagala, 4 bin totals mattum.`] })),
      { pic: binsPic(4, -1, 1), upto: 9, on: 8,
        vars: [lv(L2s('best split', 'best split'), '', 'x < 5', 'gain 280.17', true), lv('w_L, w_R', L2s('leaf values −G/(H+λ)', 'leaf values −G/(H+λ)'), '−6.83, +6.83', '−41/6, 41/6'), lv(L2s('tries', 'tries'), L2s('candidate splits checked', 'check aana candidate splits'), '3', L2s('exact would need 9', 'exact-ku 9 venum'))],
        cap: ['The best boundary is x &lt; 5 km: short trips get 31 − 6.83 = 24.17 min, long trips 37.83 min. The exact method finds the same split with 9 tries.', 'Best boundary x &lt; 5 km: chinna trips 31 − 6.83 = 24.17 min, neenda trips 37.83 min. Exact method 9 tries-la adhe split kandupidikkum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: leaf-wise vs level-wise growth */
  growth(el){
    const lines = [
      L2s('Start: 1 leaf, SSE = 12533.67', 'Start: 1 leaf, SSE = 12533.67'),
      L2s('Split 1 (both): x &lt; 6.5, gain 5460.17 → SSE 1613.33', 'Split 1 (rendum): x &lt; 6.5, gain 5460.17 → SSE 1613.33'),
      L2s('Split 2 (both): left part x &lt; 2.5, gain 600 → SSE 413.33', 'Split 2 (rendum): left part x &lt; 2.5, gain 600 → SSE 413.33'),
      L2s('Split 3, leaf-wise: x &lt; 4.5 (gain 200) → SSE 13.33', 'Split 3, leaf-wise: x &lt; 4.5 (gain 200) → SSE 13.33'),
      L2s('Split 3, level-wise: right part x &lt; 7.5 (gain 1.07) → SSE 411.20', 'Split 3, level-wise: right part x &lt; 7.5 (gain 1.07) → SSE 411.20'),
      L2s('Level-wise needs 6 leaves to reach SSE 9.20', 'Level-wise SSE 9.20 vara 6 leaves venum')];
    const pic = (a, b) => `<div class="pickrow" style="align-items:flex-start"><div><div class="lhead">${L2s('Leaf-wise', 'Leaf-wise')} · SSE ${f2(LEAFW.hist[a].sse)}</div>${treeSVG('leaf', a, null)}</div><div><div class="lhead">${L2s('Level-wise', 'Level-wise')} · SSE ${f2(LEVELW.hist[b].sse)}</div>${treeSVG('level', b, null)}</div></div><p class="stepinfo">${L2s('Data: x = 1 … 12, y = 10, 12, 30, 32, 50, 52, 90, 92, 91, 93, 90, 92. Leaf boxes show the mean ȳ and the number of rows.', 'Data: x = 1 … 12, y = 10, 12, 30, 32, 50, 52, 90, 92, 91, 93, 90, 92. Leaf boxes mean ȳ, rows ennikkai kaattum.')}</p>`;
    const S = (k, v, calc, hot) => lv(k, L2s('training squared error', 'training squared error'), v, calc, hot);
    const frames = [
      { pic: pic(0, 0), upto: 1, on: 0, vars: [S('SSE₀', '12533.67', 'Σ (y − 61.17)²', true), lv(L2s('leaves', 'leaves'), '', '1', '')], cap: ['Both trees start as one leaf predicting the mean 61.17.', 'Rendu trees-um mean 61.17 predict panra oru leaf-aa start aagum.'] },
      { pic: pic(1, 1), upto: 2, on: 1, vars: [lv('gain', L2s('best split of the root', 'root-oda best split'), '5460.17', 'x < 6.5', true), S('SSE', '1613.33', '12533.67 − 2 × 5460.17')], cap: ['The first split is the same for both: x &lt; 6.5 separates the low values from the 90s.', 'First split rendukkum adhe: x &lt; 6.5 kammi values-a 90s-la irundhu pirikkum.'] },
      { pic: pic(2, 2), upto: 3, on: 2, vars: [lv(L2s('candidates', 'candidates'), L2s('best gain of each leaf', 'ovvoru leaf-oda best gain'), 'left 600, right 1.07', ''), lv('gain', '', '600', 'x < 2.5', true), S('SSE', '413.33', '1613.33 − 2 × 600')], cap: ['Leaf-wise picks the left leaf (gain 600 &gt; 1.07). Level-wise also splits the left leaf first because it goes left to right on depth 1.', 'Leaf-wise left leaf-a edukkum (gain 600 &gt; 1.07). Level-wise-um depth 1-la left-la irundhu right pogradhaala modhalla left leaf-a split pannum.'] },
      { pic: pic(3, 3), upto: 5, on: [3, 4], vars: [lv(L2s('leaf-wise candidates', 'leaf-wise candidates'), '', '200, 1.0, 1.07', 'x 3–6, x 1–2, x 7–12'), lv(L2s('leaf-wise', 'leaf-wise'), L2s('takes the largest', 'periyadha edukkum'), 'gain 200 → SSE 13.33', '413.33 − 400', true), lv(L2s('level-wise', 'level-wise'), L2s('must finish depth 1', 'depth 1-a mudikkanum'), 'gain 1.07 → SSE 411.20', '413.33 − 2.13', true)],
        cap: ['Same 4 leaves, very different trees: leaf-wise spends its leaf on the 30-vs-50 step (gain 200); level-wise spends it on 90 vs 92 (gain 1.07). SSE 13.33 vs 411.20.', 'Adhe 4 leaves, romba vera trees: leaf-wise 30-vs-50 step-ku leaf selavu pannum (gain 200); level-wise 90 vs 92-ku (gain 1.07). SSE 13.33 vs 411.20.'] },
      { pic: pic(5, 5), upto: 6, on: 5, vars: [S(L2s('6 leaves', '6 leaves'), '9.20 = 9.20', L2s('both', 'rendum'), true), lv(L2s('lesson', 'paadam'), '', L2s('same budget → leaf-wise lower loss', 'adhe budget → leaf-wise kammi loss'), L2s('but deeper trees can overfit', 'aana aazhamaana trees overfit aagalaam'))],
        cap: ['With 6 leaves level-wise finally makes the useful split too. Leaf-wise got there 2 leaves earlier. On noisy data that greed can also chase noise: hence num_leaves, max_depth and min_data_in_leaf.', '6 leaves-la level-wise-um kadaisiya useful split-a pannum. Leaf-wise 2 leaves munnaadiye anga vandhuchu. Noisy data-la adhe greed noise-ayum thurathalaam: adhanaala num_leaves, max_depth, min_data_in_leaf.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Split by split', 'Split by split'), speed: 3800 });
  },

  /* NEW WORD: GOSS on the 10 deliveries */
  goss(el){
    const lines = [
      L2s('Sort the 10 rows by |g|', '10 rows-a |g| padi sort'),
      L2s('Keep the top a·n = 0.2 × 10 = 2 rows (#10, #1)', 'Top a·n = 0.2 × 10 = 2 rows vechukko (#10, #1)'),
      L2s('Sample b·n = 0.3 × 10 = 3 of the other 8 (#2, #5, #8)', 'Meedhi 8-la b·n = 0.3 × 10 = 3 sample (#2, #5, #8)'),
      'w = (1 − a)/b = 0.8/0.3 = 8/3',
      'G_L = 13 + 8/3 × (11 + 1) = 45,  H_L = 1 + 2 × 8/3 = 6.33',
      'G_R = −16 + 8/3 × (−9) = −40,  H_R = 1 + 8/3 = 3.67',
      L2s('gain ≈ ½[45²/7.33 + 40²/4.67 − 5²/11] = 308.36 (true 280.17)', 'gain ≈ ½[45²/7.33 + 40²/4.67 − 5²/11] = 308.36 (unmai 280.17)')];
    const frames = [
      { pic: gossPic(0), upto: 1, on: 0, vars: [lv('|g|', L2s('size of each gradient', 'ovvoru gradient size'), '16, 13, 11, 11, 9, 9, 7, 4, 1, 1', L2s('sorted', 'sorted'), true)], cap: ['Rows with big |g| are the ones the model still gets badly wrong; rows with tiny |g| are almost right already.', 'Periya |g| rows-a model innum mosamaa predict pannudhu; chinna |g| rows kittatthatta already sari.'] },
      { pic: gossPic(1), upto: 2, on: 1, vars: [lv('A', L2s('kept rows (top a)', 'vechukitta rows (top a)'), '#10 (g = −16), #1 (g = 13)', 'a = 0.2', true)], cap: ['GOSS keeps every big-gradient row: here the top 20%, orders 10 and 1.', 'GOSS ella periya-gradient rows-ayum vechukkum: inga top 20%, orders 10, 1.'] },
      { pic: gossPic(2), upto: 3, on: 2, vars: [lv('B', L2s('random sample from the rest', 'meedhila random sample'), '#2 (11), #5 (1), #8 (−9)', 'b = 0.3 → 3 rows', true), lv(L2s('dropped', 'vittadhu'), '', '5 rows', L2s('not used by this tree', 'indha tree use pannala'))], cap: ['From the 8 small-gradient rows only 3 are drawn at random. The other 5 are skipped for this tree (the next tree draws again).', '8 chinna-gradient rows-la 3 mattum random-aa edukkapadum. Matha 5 indha tree-ku skip (adutha tree thirumba edukkum).'] },
      { pic: gossPic(2, true), upto: 4, on: 3, vars: [lv('w', L2s('weight of a sampled row', 'sample row weight'), '2.667', '(1 − 0.2) / 0.3', true), lv(L2s('meaning', 'artham'), '', L2s('each sampled row stands for 8/3 rows', 'ovvoru sample row-um 8/3 rows-ku samam'), '8 rest rows ÷ 3 sampled')], cap: ['3 sampled rows must stand in for 8 rows, so each counts 8/3 times. This keeps G and H right on average.', '3 sample rows 8 rows-ku badhila nikkanum, so ovvonnum 8/3 thadava count aagum. Idhu average-aa G, H-a sariyaa vechukkum.'] },
      { pic: gossPic(2, true), upto: 5, on: 4, vars: [lv('G_L', L2s('estimated left gradient sum', 'estimate left gradient sum'), '45', '13 + 32', true), lv('H_L', L2s('estimated left hessian sum', 'estimate left hessian sum'), '6.33', '1 + 5.33'), lv(L2s('true', 'unmai'), '', '41, 5', L2s('all 10 rows', 'ella 10 rows'))], cap: ['Left side (x &lt; 5): kept #1 counts once, sampled #2 and #5 count 8/3 times each.', 'Left side (x &lt; 5): vechukitta #1 oru thadava, sample #2, #5 ovvonnum 8/3 thadava.'] },
      { pic: gossPic(2, true), upto: 6, on: 5, vars: [lv('G_R', L2s('estimated right gradient sum', 'estimate right gradient sum'), '−40', '−16 − 24', true), lv('H_R', L2s('estimated right hessian sum', 'estimate right hessian sum'), '3.67', '1 + 2.67'), lv(L2s('true', 'unmai'), '', '−41, 5', '')], cap: ['Right side: kept #10 once, sampled #8 counts 8/3 times. Total H = 6.33 + 3.67 = 10 = n.', 'Right side: vechukitta #10 oru thadava, sample #8 8/3 thadava. Mottha H = 6.33 + 3.67 = 10 = n.'] },
      { pic: gossPic(2, true), upto: 7, on: 6, vars: [lv(L2s('GOSS gain', 'GOSS gain'), L2s('from 5 rows', '5 rows-la'), f2(GOSS_GAIN), '½[276.14 + 342.86 − 2.27]', true), lv(L2s('true gain', 'unmai gain'), L2s('from 10 rows', '10 rows-la'), '280.17', ''), lv(L2s('rows used', 'use aana rows'), '', '5 of 10', '(a + b) n')], cap: ['Half the rows give a gain of 308 instead of 280: noisy for one draw, right on average, and the same split x &lt; 5 still wins. With lakhs of rows the noise becomes tiny.', 'Paadhi rows 280-ku badhila 308 gain kudukkudhu: oru draw-ku noisy, average-aa sari, adhe split x &lt; 5 jeyikkum. Lakhs rows-la noise romba chinnadhu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('GOSS step by step', 'GOSS step by step'), speed: 3400 });
  },

  /* code trace: best_split_hist line by line */
  codetrace(el){
    const code = PY_BEST.split('\n').concat(['', 'print(best_split_hist([24, 17, -14, -27], [2, 3, 3, 2], 1))']).map(esc2);
    const G = HIST.G, H = HIST.H;
    const pic = (b, bestB, out) => `<div class="lhead">G, H</div><div>${G.map((g, j) => chip(`bin ${j}`, b !== undefined && j <= b ? 'k' : '', `G=${g} H=${H[j]}`)).join('')}</div><p class="stepinfo">${L2s('teal = bins on the left side for the boundary b being tried (0-based index)', 'teal = try aagura boundary b-ku left side bins (0-based index)')}</p>${bestB !== undefined ? `<div class="lhead">best</div><div class="out">${bestB}</div>` : ''}${out ? `<div class="lhead">Output</div><div class="out">${esc2(out)}</div>` : ''}`;
    const V = {
      tot: hot => lv('Gt, Ht', L2s('totals of the node', 'node totals'), '0, 10', 'sum(G), sum(H)', hot),
      lr: (o, hot) => lv('GL, HL', L2s('running sums of the left bins', 'left bins running sums'), `${o.GL}, ${o.HL}`, `+ G[${o.b}], + H[${o.b}]`, hot),
      rr: (o, hot) => lv('GR, HR', L2s('right side = total − left', 'right side = total − left'), `${o.GR}, ${o.HR}`, `0 − ${o.GL}, 10 − ${o.HL}`, hot),
      gn: (o, hot) => lv('gain', L2s('gain of this boundary', 'indha boundary gain'), f2(o.gain), `0.5 × (${f2(o.GL * o.GL / (o.HL + 1))} + ${f2(o.GR * o.GR / (o.HR + 1))} − 0)`, hot),
      best: (g, b, hot) => lv('best_gain, best_bin', L2s('best so far', 'ippo varaikkum best'), `${g}, ${b}`, '', hot),
    };
    const [o0, o1, o2] = SCAN.out;
    const f = (on, b, bestB, vars, cap, out) => ({ on, pic: pic(b, bestB, out), vars, cap });
    const frames = [
      f(12, undefined, undefined, [lv('G', L2s('histogram of g', 'g histogram'), '[24, 17, −14, −27]', L2s('the deliveries', 'deliveries')), lv('H', L2s('histogram of h', 'h histogram'), '[2, 3, 3, 2]', ''), lv('lam', 'λ', '1', '', true)], ['Call the function with the histogram of the 10 deliveries and λ = 1.', '10 deliveries histogram, λ = 1-oda function-a call pannrom.']),
      f(1, undefined, undefined, [V.tot(true)], ['Totals of the whole node: G = 0 (we started at the mean), H = 10 rows.', 'Mottha node totals: G = 0 (mean-la start), H = 10 rows.']),
      f(2, undefined, undefined, [V.tot(), lv('GL, HL', L2s('left sums start empty', 'left sums empty-aa start'), '0, 0', '', true)], ['The left side starts empty.', 'Left side empty-aa start aagudhu.']),
      f(3, undefined, undefined, [V.best(0, 'None', true)], ['No split yet: best gain 0, best bin None. A split must beat 0 to be used.', 'Innum split illa: best gain 0, best bin None. Use aaga split 0-a thaandanum.']),
      f(4, 0, undefined, [lv('b', L2s('boundary after bin b', 'bin b-ku appuram boundary'), '0', 'range(3) → 0, 1, 2', true)], ['len(G) − 1 = 3 boundaries: b = 0, 1, 2.', 'len(G) − 1 = 3 boundaries: b = 0, 1, 2.']),
      f(5, 0, undefined, [V.lr(o0, true)], ['Add bin 0 to the left: GL = 24, HL = 2.', 'Bin 0-a left-la add: GL = 24, HL = 2.']),
      f(6, 0, undefined, [V.lr(o0), V.rr(o0, true)], ['The right side by subtraction, no loop: GR = −24, HR = 8.', 'Right side subtraction-la, loop illa: GR = −24, HR = 8.']),
      f(7, 0, undefined, [V.gn(o0, true)], ['Gain = 0.5 × (576/3 + 576/9 − 0) = 128.', 'Gain = 0.5 × (576/3 + 576/9 − 0) = 128.']),
      f([8, 9], 0, 0, [V.gn(o0), V.best('128.0', 0, true)], ['128 &gt; 0, so it becomes the best: best_bin = 0.', '128 &gt; 0, so adhu best aagum: best_bin = 0.']),
      f([4, 5, 6], 1, 0, [lv('b', '', '1', '', true), V.lr(o1, true), V.rr(o1)], ['b = 1: add bin 1 → GL = 41, HL = 5; GR = −41, HR = 5.', 'b = 1: bin 1 add → GL = 41, HL = 5; GR = −41, HR = 5.']),
      f(7, 1, 0, [V.gn(o1, true)], ['Gain = 0.5 × (1681/6 + 1681/6) = 280.17.', 'Gain = 0.5 × (1681/6 + 1681/6) = 280.17.']),
      f([8, 9], 1, 1, [V.gn(o1), V.best('280.17', 1, true)], ['280.17 &gt; 128: new best, best_bin = 1.', '280.17 &gt; 128: pudhu best, best_bin = 1.']),
      f([4, 5, 6, 7], 2, 1, [lv('b', '', '2', '', true), V.lr(o2), V.rr(o2), V.gn(o2, true)], ['b = 2: GL = 27, HL = 8; GR = −27, HR = 2; gain = 0.5 × (81 + 243) = 162.', 'b = 2: GL = 27, HL = 8; GR = −27, HR = 2; gain = 0.5 × (81 + 243) = 162.']),
      f(8, 2, 1, [V.gn(o2), lv(L2s('test', 'test'), 'gain > best_gain', 'False', '162 > 280.17?', true)], ['162 is not bigger than 280.17: the best stays at bin 1.', '162, 280.17-a vida periyadhu illa: best bin 1-laye irukkum.']),
      f(10, undefined, 1, [V.best('280.17', 1, true)], ['The loop is over after 3 boundaries. Return (1, 280.17): split after bin index 1, i.e. x &lt; 5.', '3 boundaries-ku appuram loop mudinjudhu. (1, 280.17) return: bin index 1-ku appuram split, adhaavadhu x &lt; 5.']),
      f(12, undefined, 1, [], ['Printed: the same answer as the hand working.', 'Print aanadhu: hand working-la vandha adhe answer.'], '(1, 280.1666666666667)'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Gradient and hessian (squared loss)', R`g_i = F(x_i) - y_i,\qquad h_i = 1`, 'For log loss: g = p − y, h = p(1 − p).'],
  ['Histogram of a feature', R`G_b = \sum_{i:\,\text{bin}(x_i) = b} g_i,\qquad H_b = \sum_{i:\,\text{bin}(x_i) = b} h_i`, 'One pass over the rows; splits tried only at the k − 1 bin boundaries.'],
  ['Split gain (as in XGBoost)', R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{(G_L+G_R)^2}{H_L+H_R+\lambda}\Big] - \gamma`, 'G_L, H_L are running sums of whole bins; G_R = G − G_L.'],
  ['Leaf value', R`w^* = -\frac{G}{H+\lambda}`, 'Added to the prediction of every row in the leaf (times the learning rate).'],
  ['Histogram subtraction', R`\text{hist}(\text{larger child}) = \text{hist}(\text{parent}) - \text{hist}(\text{smaller child})`, 'Only the smaller child is scanned.'],
  ['GOSS estimate', R`\tilde G = \sum_{i \in A} g_i + \frac{1-a}{b}\sum_{i \in B} g_i,\qquad |A| = a\,n,\ |B| = b\,n`, 'A = top rows by |g|, B = random rows from the rest; unbiased; each tree uses (a + b)n rows.'],
  ['EFB offset', R`\text{bundle} = x_j + \text{offset}_j,\qquad \text{offset}_j = \sum_{m < j} \text{bins}_m`, 'Mutually exclusive features share one column without overlap.'],
  ['Leaves and depth', R`\text{num\_leaves} \le 2^{\text{max\_depth}},\qquad \text{candidates per node} = (k-1)\,d`, 'Leaf-wise growth: split the leaf with the largest gain until num_leaves.'],
];
const PH_TG = {
  'For log loss: g = p − y, h = p(1 − p).': `Log loss-ku: g = p − y, h = p(1 − p).`,
  'One pass over the rows; splits tried only at the k − 1 bin boundaries.': `Rows mela oru pass; k − 1 bin boundaries-la mattum splits try.`,
  'G_L, H_L are running sums of whole bins; G_R = G − G_L.': `G_L, H_L muzhu bins-oda running sums; G_R = G − G_L.`,
  'Added to the prediction of every row in the leaf (times the learning rate).': `Leaf-la irukura ovvoru row-oda prediction-layum add aagum (learning rate × ).`,
  'Only the smaller child is scanned.': `Chinna child mattum scan aagum.`,
  'A = top rows by |g|, B = random rows from the rest; unbiased; each tree uses (a + b)n rows.': `A = |g| padi top rows, B = meedhila random rows; unbiased; ovvoru tree-um (a + b)n rows use pannum.`,
  'Mutually exclusive features share one column without overlap.': `Mutually exclusive features overlap illaama oru column-a share pannum.`,
  'Leaf-wise growth: split the leaf with the largest gain until num_leaves.': `Leaf-wise growth: num_leaves varaikkum periya gain leaf-a split pannu.`,
};

LESSONS.push({
 num: 33, co: 'CO3', k: 'K2', title: 'LightGBM',
 sub: 'Find splits from histograms of gradients, grow trees leaf-wise, sample with GOSS and bundle sparse features with EFB, by hand and in Python (numpy and scikit-learn HistGradientBoosting)',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
