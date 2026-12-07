/* ═════════ ML Playground: a guided "predict first, then try" model playground ═════════
   Shown as the last tool of the Maths lab in the topics listed in PRESETS (bottom of this file).
   Every model runs in the student's browser in plain JS: no server, no Python, no download.
   Data, splits and training are seeded, so every student sees the same numbers and
   tools/check_playground.js can check each challenge's answer in node.   */
const PLAYGROUND = (() => {
const L2x = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
const T2 = a => Array.isArray(a) ? L2x(a[0], a[1]) : a;

/* ── seeded random numbers (mulberry32) ── */
function rng(seed){ let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clip = v => Math.min(9.7, Math.max(0.3, v));
const sig = z => 1 / (1 + Math.exp(-z));
const S = x => [(x[0] - 5) / 2.5, (x[1] - 5) / 2.5];          // scale 0…10 to −2…2 before a weighted sum

/* ── datasets: 100 points on a 0…10 × 0…10 board, class 1 = orange, class 0 = teal ── */
const DATA = {
  mango: { name: ['Mangoes (noisy)', 'Mangoes (noise ulladhu)'], ax: ['colour (green → yellow)', 'firmness (soft → hard)'], cls: ['Unripe', 'Ripe'], seed: 17,
    make(r){ const X = [], y = []; for (let i = 0; i < 100; i++){ const c = i < 56 ? 1 : 0, m = c ? [6.6, 3.9] : [3.7, 6.3]; X.push([clip(m[0] + 1.35 * gauss(r)), clip(m[1] + 1.35 * gauss(r))]); y.push(r() < 0.1 ? 1 - c : c); } return { X, y }; } },
  moons: { name: ['Two moons', 'Rendu moons'], ax: ['x₁', 'x₂'], cls: ['Class 0', 'Class 1'], seed: 23,
    make(r){ const X = [], y = []; for (let i = 0; i < 100; i++){ const c = i % 2, t = Math.PI * r(); const p = c ? [1 - Math.cos(t), 0.5 - Math.sin(t)] : [Math.cos(t), Math.sin(t)]; X.push([clip(1 + (p[0] + 1 + 0.24 * gauss(r)) * 8 / 3), clip(2 + (p[1] + 0.5 + 0.24 * gauss(r)) * 4)]); y.push(c); } return { X, y }; } },
  xor: { name: ['XOR (two diagonals)', 'XOR (rendu diagonals)'], ax: ['x₁', 'x₂'], cls: ['Class 0', 'Class 1'], seed: 37,
    make(r){ const X = [], y = [], M = [[2.7, 2.7, 1], [7.3, 7.3, 1], [2.7, 7.3, 0], [7.3, 2.7, 0]]; for (let i = 0; i < 100; i++){ const m = M[i % 4]; X.push([clip(m[0] + 0.85 * gauss(r)), clip(m[1] + 0.85 * gauss(r))]); y.push(m[2]); } return { X, y }; } },
  circle: { name: ['Circle inside a ring', 'Ring-kulla circle'], ax: ['x₁', 'x₂'], cls: ['Outside', 'Inside'], seed: 41,
    make(r){ const X = [], y = []; for (let i = 0; i < 100; i++){ const c = i % 2, a = 2 * Math.PI * r(), d = c ? 2.4 * Math.sqrt(r()) : 3.3 + 1.4 * r(); X.push([5 + d * Math.cos(a), 5 + d * Math.sin(a)]); y.push(c); } return { X, y }; } },
  line: { name: ['Split by a straight line', 'Straight line-aal pirikkalaam'], ax: ['x₁', 'x₂'], cls: ['Class 0', 'Class 1'], seed: 53,
    make(r){ const X = [], y = []; while (X.length < 100){ const p = [0.4 + 9.2 * r(), 0.4 + 9.2 * r()], s = p[1] - 0.6 * p[0] - 2.2; if (Math.abs(s) / Math.hypot(1, 0.6) < 0.5) continue; X.push(p); y.push(s > 0 ? 1 : 0); } return { X, y }; } },
};
const dataCache = {};
function getData(key){
  if (dataCache[key]) return dataCache[key];
  const d = DATA[key], { X, y } = d.make(rng(d.seed)), r = rng(d.seed + 1000), idx = X.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const nTr = Math.round(X.length * 0.7);
  return (dataCache[key] = { X, y, tr: idx.slice(0, nTr), te: idx.slice(nTr) });   // 70 train, 30 test
}

/* ── decision tree (CART, Gini), also used by the forest ── */
const gini = (a, m) => m ? 2 * (a / m) * (1 - a / m) : 0;
function grow(X, y, idx, depth, maxD, r){
  const n = idx.length; let n1 = 0; idx.forEach(i => { n1 += y[i]; });
  const node = { p: n1 / n, n };
  if (depth >= maxD || n1 === 0 || n1 === n) return node;
  const tryF = f => { const s = idx.slice().sort((a, b) => X[a][f] - X[b][f] || a - b); let l1 = 0, best = null;
    for (let j = 0; j < n - 1; j++){ l1 += y[s[j]]; const v = X[s[j]][f], v2 = X[s[j + 1]][f]; if (v === v2) continue;
      const nl = j + 1, imp = (nl * gini(l1, nl) + (n - nl) * gini(n1 - l1, n - nl)) / n; if (!best || imp < best.imp - 1e-12) best = { f, t: (v + v2) / 2, imp }; }
    return best; };
  let best;
  if (r){ const f = r() < 0.5 ? 0 : 1; best = tryF(f) || tryF(1 - f); }                       // forest: one random feature per split
  else { const a = tryF(0), b = tryF(1); best = !a ? b : !b ? a : b.imp < a.imp - 1e-12 ? b : a; }
  if (!best) return node;
  node.f = best.f; node.t = best.t;
  node.l = grow(X, y, idx.filter(i => X[i][best.f] <= best.t), depth + 1, maxD, r);
  node.r = grow(X, y, idx.filter(i => X[i][best.f] > best.t), depth + 1, maxD, r);
  return node;
}
const walk = (t, x) => { while (t.l) t = x[t.f] <= t.t ? t.l : t.r; return t.p; };
const shape = t => t.l ? (a => (b => ({ leaves: a.leaves + b.leaves, depth: 1 + Math.max(a.depth, b.depth) }))(shape(t.r)))(shape(t.l)) : { leaves: 1, depth: 0 };
const logloss = (prob, X, y) => { let s = 0; X.forEach((x, i) => { const p = Math.min(1 - 1e-12, Math.max(1e-12, prob(x))); s -= y[i] ? Math.log(p) : Math.log(1 - p); }); return s / X.length; };

/* ── neural network: 2 inputs → H tanh units → 1 sigmoid output (H = 0: one sigmoid neuron), full-batch Adam ── */
function trainNet(X, y, H, epochs){
  const r = rng(4242), Z = X.map(S), n = Z.length, u = () => 2 * r() - 1, m = H || 2;
  const P = { W: Array.from({ length: H }, () => [u(), u()]), b1: Array.from({ length: H }, () => 0.5 * u()), v: Array.from({ length: m }, () => u() / Math.sqrt(m)), c: 0 };
  const flat = () => [...P.W.flat(), ...P.b1, ...P.v, P.c];
  const M = flat().map(() => 0), V = M.slice(), lr = 0.05, b1 = 0.9, b2 = 0.999;
  const fwd = z => { const h = H ? P.W.map((w, j) => Math.tanh(w[0] * z[0] + w[1] * z[1] + P.b1[j])) : z; let a = P.c; h.forEach((hj, j) => { a += P.v[j] * hj; }); return [h, sig(a)]; };
  for (let e = 1; e <= epochs; e++){
    const gW = P.W.map(() => [0, 0]), gb = P.b1.map(() => 0), gv = P.v.map(() => 0); let gc = 0;
    for (let i = 0; i < n; i++){ const z = Z[i], [h, o] = fwd(z), d = (o - y[i]) / n; gc += d;
      h.forEach((hj, j) => { gv[j] += d * hj; if (H){ const dp = d * P.v[j] * (1 - hj * hj); gW[j][0] += dp * z[0]; gW[j][1] += dp * z[1]; gb[j] += dp; } }); }
    const g = [...gW.flat(), ...gb, ...gv, gc], w = flat();
    for (let k = 0; k < w.length; k++){ M[k] = b1 * M[k] + (1 - b1) * g[k]; V[k] = b2 * V[k] + (1 - b2) * g[k] * g[k]; w[k] -= lr * (M[k] / (1 - Math.pow(b1, e))) / (Math.sqrt(V[k] / (1 - Math.pow(b2, e))) + 1e-8); }
    let k = 0; P.W.forEach(wj => { wj[0] = w[k++]; wj[1] = w[k++]; }); P.b1.forEach((_, j) => { P.b1[j] = w[k++]; }); P.v.forEach((_, j) => { P.v[j] = w[k++]; }); P.c = w[k];
  }
  return x => fwd(S(x))[1];
}

/* ── the models: fit(X, y, p) → { prob(x) = P(class 1), info } ── */
const MODELS = {
  knn: { name: ['k-nearest neighbours', 'k-nearest neighbours'], params: ['k'],
    fit(X, y, p){ const k = Math.min(p.k, X.length);
      return { prob(q){ const d = X.map((x, i) => [(x[0] - q[0]) ** 2 + (x[1] - q[1]) ** 2, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let s = 0; for (let j = 0; j < k; j++) s += y[d[j][1]]; return s / k; }, info: { k } }; } },
  logreg: { name: ['Logistic regression', 'Logistic regression'], params: ['lrEpochs'],
    fit(X, y, p){ let w0 = 0, w1 = 0, b = 0; const Z = X.map(S), n = Z.length, lr = 0.5;
      for (let e = 0; e < p.lrEpochs; e++){ let g0 = 0, g1 = 0, gb = 0; for (let i = 0; i < n; i++){ const d = sig(w0 * Z[i][0] + w1 * Z[i][1] + b) - y[i]; g0 += d * Z[i][0]; g1 += d * Z[i][1]; gb += d; } w0 -= lr * g0 / n; w1 -= lr * g1 / n; b -= lr * gb / n; }
      const prob = x => { const z = S(x); return sig(w0 * z[0] + w1 * z[1] + b); };
      return { prob, info: { loss: logloss(prob, X, y) } }; } },
  tree: { name: ['Decision tree', 'Decision tree'], params: ['depth'],
    fit(X, y, p){ const t = grow(X, y, X.map((_, i) => i), 0, p.depth, null); return { prob: x => walk(t, x), info: shape(t) }; } },
  forest: { name: ['Random forest', 'Random forest'], params: ['trees'],
    fit(X, y, p){ const r = rng(777), T = [];
      for (let k = 0; k < p.trees; k++){ const idx = X.map(() => Math.floor(r() * X.length)); T.push(grow(X, y, idx, 0, 12, r)); }
      return { prob: x => { let s = 0; T.forEach(t => { s += walk(t, x); }); return s / T.length; }, info: { trees: T.length } }; } },
  perceptron: { name: ['Perceptron', 'Perceptron'], params: ['pEpochs'],
    fit(X, y, p){ let w0 = 0, w1 = 0, b = 0, conv = 0, last = 0, ran = 0; const Z = X.map(S);
      for (let e = 1; e <= p.pEpochs; e++){ let m = 0; ran = e;
        Z.forEach((z, i) => { const t = y[i] ? 1 : -1; if (t * (w0 * z[0] + w1 * z[1] + b) <= 0){ w0 += t * z[0]; w1 += t * z[1]; b += t; m++; } });
        last = m; if (!m){ conv = e; break; } }
      return { prob: x => { const z = S(x); return w0 * z[0] + w1 * z[1] + b > 0 ? 1 : 0; }, info: { conv, last, ran } }; } },
  slp: { name: ['Single-layer network', 'Single-layer network'], params: ['nnEpochs'],
    fit(X, y, p){ const prob = trainNet(X, y, 0, p.nnEpochs); return { prob, info: { loss: logloss(prob, X, y) } }; } },
  mlp: { name: ['Multi-layer network', 'Multi-layer network'], params: ['hidden', 'nnEpochs'],
    fit(X, y, p){ const prob = trainNet(X, y, p.hidden, p.nnEpochs); return { prob, info: { loss: logloss(prob, X, y), weights: p.hidden ? 4 * p.hidden + 1 : 3 } }; } },
};
const PARAMS = {
  k: { label: ['k (neighbours who vote)', 'k (vote podra neighbours)'], min: 1, max: 69, step: 2 },
  lrEpochs: { label: ['epochs of gradient descent', 'gradient descent epochs'], min: 0, max: 300, step: 10 },
  depth: { label: ['max depth of the tree', 'tree-oda max depth'], min: 1, max: 10, step: 1 },
  trees: { label: ['number of trees', 'trees ennikkai'], min: 1, max: 50, step: 1 },
  pEpochs: { label: ['epochs (passes over the data)', 'epochs (data-va ethana thadava paakkum)'], min: 1, max: 50, step: 1 },
  hidden: { label: ['hidden units (0 = no hidden layer)', 'hidden units (0 = hidden layer illa)'], min: 0, max: 8, step: 1 },
  nnEpochs: { label: ['epochs of training (Adam)', 'training epochs (Adam)'], min: 100, max: 2000, step: 100 },
};
const DEFAULTS = { k: 5, lrEpochs: 100, depth: 3, trees: 30, pEpochs: 10, hidden: 0, nnEpochs: 1500 };

/* run(data, model, params, extra) → scores. extra = points the student added: [[x1, x2, class]] (train only) */
const fitCache = new Map();
function run(dataKey, modelKey, params, extra = []){
  const D = getData(dataKey), X = D.X.concat(extra.map(e => [e[0], e[1]])), y = D.y.concat(extra.map(e => e[2]));
  const tr = D.tr.concat(extra.map((_, i) => D.X.length + i)), te = D.te;
  const p = Object.assign({}, DEFAULTS, params), key = JSON.stringify([dataKey, modelKey, MODELS[modelKey].params.map(k => p[k]), extra]);
  if (fitCache.has(key)) return fitCache.get(key);
  const m = MODELS[modelKey].fit(tr.map(i => X[i]), tr.map(i => y[i]), p);
  const cls = x => m.prob(x) > 0.5 ? 1 : 0, acc = idx => idx.filter(i => cls(X[i]) === y[i]).length / idx.length;
  const n1 = te.filter(i => y[i]).length;   // base = share of the bigger class in the test set: what "always say that class" scores
  const out = { prob: m.prob, cls, info: m.info, X, y, tr, te, nBase: D.X.length, train: acc(tr), test: acc(te), base: Math.max(n1, te.length - n1) / te.length };
  if (fitCache.size > 300) fitCache.clear();
  fitCache.set(key, out);
  return out;
}

/* ── guided challenges per topic. Each: predict (opts, ans) → do (when) → why.
   verify(R, pct) lists the facts the texts claim; tools/check_playground.js runs them. Append new challenges at the END:
   progress is saved by position (pg[i]). ── */
const PRESETS = {
  8: { data: ['mango', 'moons'], models: ['knn'], start: { k: 5 },
    note: ['kNN learns from 70 mangoes (filled dots) and is tested on 30 mangoes it never saw (rings). About 1 mango in 10 carries the wrong label, as in real data.', 'kNN 70 mangoes-la (filled dots) kathukkum; adhu paakkaadha 30 mangoes-la (rings) test aagum. Real data maadhiri, 10-la 1 mango-ku thappaana label.'],
    ch: [
      { title: ['k = 1: a perfect score?', 'k = 1: perfect score-aa?'], data: 'mango', model: 'knn', start: { k: 5 },
        q: ['Now k = 5 (train 87%, test 77%). Set k = 1. What will the <b>train</b> score be?', 'Ippo k = 5 (train 87%, test 77%). k = 1 aakkunga. <b>Train</b> score enna aagum?'],
        opts: [['100%: each train mango is its own nearest neighbour', '100%: ovvoru train mango-vum thanakku thaane nearest neighbour'], ['Still about 87%', 'Innum sumaar 87%'], ['Lower than 87%: one voter makes more mistakes', '87%-ai vida kammi: oru voter-na adhiga thappu']], ans: 0,
        do: ['Move the k slider to 1.', 'k slider-a 1-ku nagatthunga.'], when: s => s.data === 'mango' && s.p.k === 1,
        why: ['The distance from a train mango to itself is 0, so with k = 1 it always votes for its own label: train 100%. But test falls from 77% to 67%. The map now has small islands around the mislabelled mangoes, and new mangoes that land there get the wrong answer. A perfect train score with a lower test score is <b>overfitting</b>.', 'Train mango-ku thanakku thaane distance 0, so k = 1-la adhu eppavum than label-ku dhaan vote podum: train 100%. Aanaa test 77%-la irundhu 67%-ku vizhudhu. Thappaana label mangoes-a suththi map-la chinna islands varudhu; anga vizhura pudhu mangoes-ku thappaana answer. Train perfect, test kammi: idhu dhaan <b>overfitting</b>.'],
        verify: (R, pct) => [['k=1 train 100', pct(R('mango', 'knn', { k: 1 }).train) === 100], ['k=1 test 67', pct(R('mango', 'knn', { k: 1 }).test) === 67], ['k=5 train 87, test 77', pct(R('mango', 'knn', { k: 5 }).train) === 87 && pct(R('mango', 'knn', { k: 5 }).test) === 77]] },
      { title: ['More voters', 'Innum adhiga voters'], data: 'mango', model: 'knn', start: { k: 1 },
        q: ['Raise k from 1 to 9. What happens to the <b>test</b> score?', 'k-a 1-la irundhu 9-ku eththunga. <b>Test</b> score enna aagum?'],
        opts: [['It goes up: the many good labels out-vote the few wrong ones', 'Eerum: niraiya sariyaana labels konjam thappaana labels-a vote-la jeyikkum'], ['It goes down: more neighbours bring more mistakes', 'Irangum: adhiga neighbours, adhiga thappu'], ['It stays the same: k changes only the train score', 'Maaraadhu: k train score-a mattum maathum']], ans: 0,
        do: ['Move k to 9.', 'k-a 9-ku nagatthunga.'], when: s => s.data === 'mango' && s.p.k === 9,
        why: ['Test rises from 67% to 87%, while train falls from 100% to 81%. One wrong label can no longer decide alone, so the border gets smoother and the islands vanish. A lower train score with a higher test score is good news: the model learnt the pattern, not the noise.', 'Test 67%-la irundhu 87%-ku eerudhu; train 100%-la irundhu 81%-ku irangudhu. Oru thappaana label thaniyaa mudivu panna mudiyaadhu, so border smooth aagudhu, islands kaanaama poagudhu. Train kammi, test adhigam: nalla seidhi. Model noise-a illa, pattern-a kathukittudhu.'],
        verify: (R, pct) => [['k=9 train 81, test 87', pct(R('mango', 'knn', { k: 9 }).train) === 81 && pct(R('mango', 'knn', { k: 9 }).test) === 87]] },
      { title: ['Everyone votes', 'Ellaarum vote podraanga'], data: 'mango', model: 'knn', start: { k: 9 },
        q: ['Push k to 69: at every spot, 69 of the 70 train mangoes vote. What will the map look like?', 'k-a 69-ku thallunga: ovvoru idaththulayum 70 train mangoes-la 69 per vote podraanga. Map epdi irukkum?'],
        opts: [['One colour everywhere: the bigger class wins every vote', 'Ellaa idamum ore colour: periya class ellaa vote-um jeyikkum'], ['A sharper border with a higher test score', 'Innum sharp-aana border, adhiga test score'], ['The same as with k = 9', 'k = 9 maadhiriye']], ans: 0,
        do: ['Move k to 69.', 'k-a 69-ku nagatthunga.'], when: s => s.data === 'mango' && s.p.k === 69,
        why: ['With nearly everyone voting, every spot gets the same answer: Unripe, the bigger class of the train set (36 of 70). Test drops to 50%, the same as always saying one class. Too big a k <b>underfits</b>. The good values sit in between: here every k from 9 to 51 scores 87–90% on test.', 'Kittaththatta ellaarum vote pottaa, ellaa idaththukkum ore answer: Unripe, train set-la periya class (70-la 36). Test 50%-ku vizhudhu, eppavum ore class sonna maadhiri. Romba periya k <b>underfit</b> pannum. Nalla k naduvula irukku: inga 9 mudhal 51 varaikkum ella k-um test-la 87–90%.'],
        verify: (R, pct) => { const r = R('mango', 'knn', { k: 69 }); let one = true; for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) if (r.cls([(i + 0.5) / 6, (j + 0.5) / 6]) !== 0) one = false;
          const mid = []; for (let k = 9; k <= 51; k += 2) mid.push(pct(R('mango', 'knn', { k }).test));
          return [['k=69 one colour (Unripe)', one], ['36 of 70 train are Unripe', r.tr.filter(i => r.y[i] === 0).length === 36], ['k=69 test 50 = base', pct(r.test) === 50 && pct(r.base) === 50], ['k 9…51 test 87–90', Math.min(...mid) === 87 && Math.max(...mid) === 90]]; } },
    ] },
  10: { data: ['mango', 'moons', 'xor'], models: ['logreg'], start: { lrEpochs: 100 },
    note: ['Logistic regression learns P(orange) = σ(w₁x₁ + w₂x₂ + b) by gradient descent: each epoch is one step downhill on the log-loss (learning rate 0.5). x₁ and x₂ are first scaled to −2…2.', 'Logistic regression gradient descent moolama P(orange) = σ(w₁x₁ + w₂x₂ + b) kathukkum: ovvoru epoch-um log-loss-la oru step keezha (learning rate 0.5). Modhalla x₁, x₂ −2…2-ku scale aagum.'],
    ch: [
      { title: ['What shape is the border?', 'Border enna shape?'], data: 'mango', model: 'logreg', start: { lrEpochs: 0 },
        q: ['At 0 epochs w = 0 and b = 0, so P = 0.5 everywhere. Raise the epochs to 100. What shape will the border between orange and teal take?', '0 epochs-la w = 0, b = 0, so ellaa idaththulayum P = 0.5. Epochs-a 100-ku eththunga. Orange-kkum teal-kkum naduvula border enna shape-la irukkum?'],
        opts: [['A straight line', 'Oru straight line'], ['A curve that bends around single mangoes', 'Thani mangoes-a suththi valaiyura curve'], ['A circle', 'Oru circle']], ans: 0,
        do: ['Move the epochs slider to 100.', 'Epochs slider-a 100-ku nagatthunga.'], when: s => s.data === 'mango' && s.p.lrEpochs >= 100,
        why: ['P = 0.5 exactly where w₁x₁ + w₂x₂ + b = 0: the equation of a straight line. Training moves and turns the line; it can never bend it. The line already scores 84% train and 87% test, against 50% at 0 epochs, when the model only guessed.', 'w₁x₁ + w₂x₂ + b = 0 aagura idaththula dhaan P = 0.5: idhu oru straight line-oda equation. Training line-a nagaththum, thiruppum; valaikka mudiyaadhu. Line ippave train 84%, test 87%; 0 epochs-la 50% dhaan, appo model guess mattum pannichu.'],
        verify: (R, pct) => [['0 epochs test 50', pct(R('mango', 'logreg', { lrEpochs: 0 }).test) === 50], ['100 epochs train 84, test 87', pct(R('mango', 'logreg', { lrEpochs: 100 }).train) === 84 && pct(R('mango', 'logreg', { lrEpochs: 100 }).test) === 87]] },
      { title: ['Watch the loss fall', 'Loss vizhuradha paarunga'], data: 'mango', model: 'logreg', start: { lrEpochs: 10 },
        q: ['Raise the epochs from 10 to 300 and watch the log-loss under the scores. What does it do?', 'Epochs-a 10-la irundhu 300-ku eththunga; scores-ku keezha irukura log-loss-a paarunga. Adhu enna pannum?'],
        opts: [['Falls fast at first, then slowly, and never reaches 0', 'Modhalla vegamaa, appuram mella vizhum; 0-a thodaadhu'], ['Rises: more epochs, more error', 'Eerum: adhiga epochs, adhiga error'], ['Falls in equal steps down to 0', 'Samamaana steps-la 0 varaikkum vizhum']], ans: 0,
        do: ['Move the epochs slider from 10 up to 300.', 'Epochs slider-a 10-la irundhu 300 varaikkum nagatthunga.'], when: s => s.data === 'mango' && s.p.lrEpochs === 300,
        why: ['The loss falls from 0.693 to 0.429 in the first 10 epochs, but only to 0.342 by epoch 100 and 0.341 by epoch 300: near the bottom the slope is small, so each step is small. It never reaches 0, because some mangoes carry the wrong label and no line puts every mango on its right side.', 'Loss modhal 10 epochs-la 0.693-la irundhu 0.429-ku vizhudhu; aanaa epoch 100-la 0.342, epoch 300-la 0.341 dhaan. Adiyila slope chinnadhu, so ovvoru step-um chinnadhu. 0-a thodaadhu: sila mangoes-ku thappaana label, endha line-um ella mangoes-ayum sariyaana pakkam vekkaadhu.'],
        verify: R => { const l = e => R('mango', 'logreg', { lrEpochs: e }).info.loss.toFixed(3); return [['loss 0.693, 0.429, 0.342, 0.341', [0, 10, 100, 300].map(l).join() === '0.693,0.429,0.342,0.341']]; } },
      { title: ['A pattern no line can split', 'Endha line-um pirikka mudiyaadha pattern'], data: 'mango', model: 'logreg', start: { lrEpochs: 300 },
        q: ['Switch the data to XOR: orange in two opposite corners, teal in the other two. What test score will logistic regression get?', 'Data-va XOR-ku maathunga: rendu edhir corners-la orange, matha rendula teal. Logistic regression enna test score vaangum?'],
        opts: [['About 50%: no straight line can split XOR', 'Sumaar 50%: endha straight line-um XOR-a pirikkaadhu'], ['About 100%, given enough epochs', 'Podhumaana epochs koduththaa sumaar 100%'], ['About 90%, as on the mangoes', 'Mangoes maadhiri sumaar 90%']], ans: 0,
        do: ['Choose XOR in the Data box (keep 100 or more epochs).', 'Data box-la XOR choose pannunga (100 illa adhukku mela epochs).'], when: s => s.data === 'xor' && s.p.lrEpochs >= 100,
        why: ['Test is 47%. Any straight line leaves at least one corner on the wrong side, so gradient descent settles with w close to 0 and the model is nearly a coin toss. More epochs cannot help: the shape of the model is the limit. A bent border needs a tree (Unit 1) or a hidden layer (Topic 42).', 'Test 47%. Endha straight line-um kuraindhadhu oru corner-a thappaana pakkam vidum, so gradient descent w kittaththatta 0-la nikkum, model coin toss maadhiri. Adhiga epochs udhavaadhu: model-oda shape dhaan limit. Valaindha border-ku tree (Unit 1) illa hidden layer (Topic 42) venum.'],
        verify: (R, pct) => { const t = []; for (let e = 100; e <= 300; e += 10) t.push(pct(R('xor', 'logreg', { lrEpochs: e }).test)); return [['XOR test 47 for 100…300 epochs', t.every(v => v === 47)]]; } },
    ] },
  15: { data: ['moons', 'mango'], models: ['tree'], start: { depth: 3 },
    note: ['A CART tree (Gini) asks yes/no questions such as "x₁ ≤ 4.2?". Max depth is the largest number of questions on any path. Limiting it before training is pre-pruning.', 'CART tree (Gini) "x₁ ≤ 4.2?" maadhiri yes/no kelvigal kekkum. Max depth = oru path-la adhigabatcha kelvigal. Training-ku munnaadi adha limit panradhu pre-pruning.'],
    ch: [
      { title: ['Grow it all the way', 'Muzhusaa valara vidunga'], data: 'moons', model: 'tree', start: { depth: 3 },
        q: ['Depth 3 scores train 91%, test 97%. Set max depth to 10. What will the <b>train</b> score be?', 'Depth 3: train 91%, test 97%. Max depth-a 10 aakkunga. <b>Train</b> score enna aagum?'],
        opts: [['100%: it splits until every leaf is pure', '100%: ovvoru leaf-um pure aagura varaikkum split pannum'], ['Lower than 91%', '91%-ai vida kammi'], ['The same as the test score', 'Test score-um idhuvum ore alavu']], ans: 0,
        do: ['Move max depth to 10.', 'Max depth-a 10-ku nagatthunga.'], when: s => s.data === 'moons' && s.p.depth === 10,
        why: ['A tree can keep asking questions until each leaf holds one class, so train reaches 100%. This tree is already pure at depth 5 with 9 leaves, so depths 5 to 10 give the same tree. But test falls from 97% to 87%: the extra leaves were cut around a few noisy points. That is <b>overfitting</b>.', 'Ovvoru leaf-layum ore class varra varaikkum tree kelvi kekkalaam, so train 100% aagum. Indha tree depth 5-laye 9 leaves-oda pure, so depth 5 mudhal 10 varaikkum ore tree dhaan. Aanaa test 97%-la irundhu 87%-ku vizhudhu: extra leaves sila noise points-a suththi vettappattadhu. Idhu dhaan <b>overfitting</b>.'],
        verify: (R, pct) => { const a = R('moons', 'tree', { depth: 3 }), b = R('moons', 'tree', { depth: 10 }), c = R('moons', 'tree', { depth: 5 });
          return [['depth 3: 91 / 97', pct(a.train) === 91 && pct(a.test) === 97], ['depth 10: 100 / 87', pct(b.train) === 100 && pct(b.test) === 87], ['depth 10 tree = depth 5, 9 leaves', b.info.depth === 5 && b.info.leaves === 9 && c.info.leaves === 9 && pct(c.test) === 87]]; } },
      { title: ['Prune it back', 'Prune pannunga'], data: 'moons', model: 'tree', start: { depth: 10 },
        q: ['Now prune: set max depth back to 3. What happens to the <b>test</b> score?', 'Ippo prune: max depth-a thirumba 3 aakkunga. <b>Test</b> score enna aagum?'],
        opts: [['It goes up: the leaves that learnt noise are gone', 'Eerum: noise kathukitta leaves poayiduchu'], ['It goes down: a smaller tree always scores less', 'Irangum: chinna tree eppavum kammi score'], ['It reaches 100%', '100% aagum']], ans: 0,
        do: ['Move max depth to 3.', 'Max depth-a 3-ku nagatthunga.'], when: s => s.data === 'moons' && s.p.depth === 3,
        why: ['Test rises from 87% to 97%, while train falls from 100% to 91%. A depth limit stops the tree from growing branches for a handful of points. Choose the depth by the score on data the tree has not seen, never by the train score.', 'Test 87%-la irundhu 97%-ku eerudhu; train 100%-la irundhu 91%-ku irangudhu. Depth limit konjam points-kaaga branches valara vidaadhu. Depth-a tree paakkaadha data-voda score vechu choose pannunga, train score vechu illa.'],
        verify: (R, pct) => [['depth 3 test 97 > depth 10 test 87', pct(R('moons', 'tree', { depth: 3 }).test) === 97 && pct(R('moons', 'tree', { depth: 10 }).test) === 87]] },
      { title: ['Too short', 'Romba kuttai'], data: 'moons', model: 'tree', start: { depth: 3 },
        q: ['Set max depth to 1: the tree may ask only one question. What do you expect?', 'Max depth-a 1 aakkunga: tree oru kelvi mattum kekkalaam. Enna ethirpaakkureenga?'],
        opts: [['Both scores fall: one straight cut is too simple (underfitting)', 'Rendu score-um vizhum: oru straight cut romba simple (underfitting)'], ['Train becomes 100%', 'Train 100% aagum'], ['Test rises above 97%', 'Test 97%-ku mela poagum']], ans: 0,
        do: ['Move max depth to 1.', 'Max depth-a 1-ku nagatthunga.'], when: s => s.data === 'moons' && s.p.depth === 1,
        why: ['One question is one cut parallel to an axis. Train falls to 80% and test to 87%: the moons are curved, and one cut cannot follow them. Depth 1 <b>underfits</b>, depth 5 and more overfits, and depth 2–3 is the sweet spot for this data.', 'Oru kelvi = oru axis-ku parallel-aana oru cut. Train 80%, test 87%-ku vizhudhu: moons valaindhirukku, oru cut adha follow panna mudiyaadhu. Depth 1 <b>underfit</b>, depth 5-um mela overfit, indha data-ku depth 2–3 dhaan sweet spot.'],
        verify: (R, pct) => { const a = R('moons', 'tree', { depth: 1 }); return [['depth 1: 80 / 87', pct(a.train) === 80 && pct(a.test) === 87], ['depth 2 and 3 test 97', pct(R('moons', 'tree', { depth: 2 }).test) === 97 && pct(R('moons', 'tree', { depth: 3 }).test) === 97]]; } },
    ] },
  30: { data: ['moons', 'mango'], models: ['tree', 'forest'], start: { depth: 10, trees: 30 },
    note: ['A random forest grows many trees, each on its own bootstrap sample of the 70 train points and with a random feature at each split, then averages their votes. The single decision tree is grown on all 70 points.', 'Random forest niraiya trees valarkkum: ovvondrum 70 train points-la thanakkunu oru bootstrap sample-la, ovvoru split-layum random feature-oda; appuram avanga votes-a average pannum. Thani decision tree 70 points-layum valarum.'],
    ch: [
      { title: ['One deep tree vs a forest', 'Oru deep tree vs oru forest'], data: 'moons', model: 'tree', start: { depth: 10, trees: 30 },
        q: ['This full-depth tree scores train 100%, test 87%. Switch the model to Random forest (30 trees). The <b>test</b> score will…', 'Indha full-depth tree: train 100%, test 87%. Model-a Random forest-ku (30 trees) maathunga. <b>Test</b> score…'],
        opts: [['…go up: the trees make different mistakes, and the vote cancels many of them', '…eerum: trees vera vera idaththula thappu pannum, vote niraiya thappugala cancel pannum'], ['…go down: averaging blurs the answer', '…irangum: average answer-a mangalaakkum'], ['…stay exactly the same', '…apdiye irukkum']], ans: 0,
        do: ['Choose Random forest in the Model box.', 'Model box-la Random forest choose pannunga.'], when: s => s.data === 'moons' && s.model === 'forest' && s.p.trees === 30,
        why: ['Test rises from 87% to 93%. Every tree overfits in its own way, because it saw a different bootstrap sample and asked about random features. Where one tree is wrong, most others are right, so the averaged vote is right more often and the border is smoother.', 'Test 87%-la irundhu 93%-ku eerudhu. Ovvoru tree-um vera bootstrap sample paaththu, random features-a kettadhaala, than vazhiyila overfit pannum. Oru tree thappaa irukura idaththula matha trees-la niraiya per sari, so average vote adhigamaa sari, border-um smooth.'],
        verify: (R, pct) => [['tree 100 / 87', pct(R('moons', 'tree', { depth: 10 }).train) === 100 && pct(R('moons', 'tree', { depth: 10 }).test) === 87], ['forest 30 test 93', pct(R('moons', 'forest', { trees: 30 }).test) === 93]] },
      { title: ['A forest of one tree', 'Oru tree mattum ulla forest'], data: 'moons', model: 'forest', start: { trees: 30 },
        q: ['Drop the number of trees to 1. What happens?', 'Trees ennikkai-a 1-ku irakkunga. Enna aagum?'],
        opts: [['Test falls, and even train drops below 100%', 'Test vizhum, train kooda 100%-ku keezha poagum'], ['Nothing changes: it is still a forest', 'Onnum maaraadhu: adhu innum forest dhaan'], ['Test rises: one tree is simpler', 'Test eerum: oru tree simple']], ans: 0,
        do: ['Move the trees slider to 1.', 'Trees slider-a 1-ku nagatthunga.'], when: s => s.data === 'moons' && s.model === 'forest' && s.p.trees === 1,
        why: ['With 1 tree there is no vote. Test falls to 83%, and train is only 89%: a bootstrap sample of 70 draws holds only about 63% of the different points (some come twice), so this tree never saw about a third of the train points.', '1 tree-la vote-e illa. Test 83%-ku vizhudhu, train 89% dhaan: 70 draws ulla bootstrap sample-la sumaar 63% vera vera points dhaan (sila rendu thadava), so indha tree train points-la moonu-la onna paakkave illa.'],
        verify: (R, pct) => { const a = R('moons', 'forest', { trees: 1 }); return [['1 tree: 89 / 83', pct(a.train) === 89 && pct(a.test) === 83]]; } },
      { title: ['Can more trees overfit?', 'Adhiga trees overfit pannumaa?'], data: 'moons', model: 'forest', start: { trees: 30 },
        q: ['Raise the trees from 30 to 50. Will the forest start to overfit?', 'Trees-a 30-la irundhu 50-ku eththunga. Forest overfit panna aarambikkumaa?'],
        opts: [['No: test hardly moves; more trees only make the vote steadier', 'Illa: test kittaththatta maaraadhu; adhiga trees vote-a steady aakkum'], ['Yes: test drops a lot', 'Aamaa: test romba vizhum'], ['Yes: train drops', 'Aamaa: train vizhum']], ans: 0,
        do: ['Move the trees slider to 50.', 'Trees slider-a 50-ku nagatthunga.'], when: s => s.data === 'moons' && s.model === 'forest' && s.p.trees === 50,
        why: ['Test stays at 93%. Adding trees does not make any tree more complex; it only averages more of them, so the vote settles down. More trees cost time, not accuracy. To control overfitting in a forest, limit the depth of each tree instead.', 'Test 93%-laye irukku. Trees serkkuradhu endha tree-ayum complex aakkaadhu; innum niraiya average pannum, vote settle aagum. Adhiga trees time-a eduththukkum, accuracy-a illa. Forest-la overfitting-a control panna ovvoru tree-oda depth-a limit pannunga.'],
        verify: (R, pct) => [['30 and 50 trees: test 93, train 100', [30, 50].every(t => pct(R('moons', 'forest', { trees: t }).test) === 93 && pct(R('moons', 'forest', { trees: t }).train) === 100)]] },
    ] },
  38: { data: ['line', 'xor'], models: ['perceptron'], start: { pEpochs: 1 },
    note: ['The perceptron visits the train points in order. On a mistake it updates w ← w + t·x and b ← b + t (t = +1 orange, −1 teal, learning rate 1). One epoch = one pass over all 70 points.', 'Perceptron train points-a varisaiyaa paakkum. Thappu vandhaa w ← w + t·x, b ← b + t nu update pannum (t = +1 orange, −1 teal, learning rate 1). Oru epoch = 70 points-ayum oru thadava paakkuradhu.'],
    ch: [
      { title: ['Does it ever stop?', 'Adhu eppavaavadhu nikkumaa?'], data: 'line', model: 'perceptron', start: { pEpochs: 1 },
        q: ['A straight line can split these two classes. In epoch 1 the perceptron still made 4 mistakes. Raise the epochs to 20. Will it reach an epoch with no mistakes?', 'Indha rendu classes-a oru straight line pirikkalaam. Epoch 1-la perceptron innum 4 thappu pannichu. Epochs-a 20-ku eththunga. Thappe illaadha oru epoch varumaa?'],
        opts: [['Yes: on data a line can split, it is sure to converge', 'Aamaa: line pirikka mudinja data-la, adhu kandippaa converge aagum'], ['No: w keeps changing forever', 'Illa: w eppavum maarikitte irukkum'], ['Only with a tiny learning rate', 'Romba chinna learning rate-la mattum']], ans: 0,
        do: ['Move the epochs slider to 20.', 'Epochs slider-a 20-ku nagatthunga.'], when: s => s.data === 'line' && s.p.pEpochs >= 20,
        why: ['It converges in epoch 2: a whole pass with no mistakes, so w stops changing. The <b>perceptron convergence theorem</b> promises this whenever a straight line can separate the classes: the rule makes only a limited number of mistakes, then no more.', 'Epoch 2-laye converge aagudhu: oru muzhu pass-la thappe illa, so w maaradhu. Straight line classes-a pirikka mudinjaa eppavume idhu nadakkum nu <b>perceptron convergence theorem</b> sollum: rule konjam thappugal mattum pannum, appuram thappe illa.'],
        verify: (R, pct) => { const a = R('line', 'perceptron', { pEpochs: 1 }).info, b = R('line', 'perceptron', { pEpochs: 20 }); return [['epoch 1: 4 mistakes', a.conv === 0 && a.last === 4], ['converged in epoch 2, 100%', b.info.conv === 2 && pct(b.train) === 100 && pct(b.test) === 100]]; } },
      { title: ['XOR: the famous failure', 'XOR: famous-aana tholvi'], data: 'line', model: 'perceptron', start: { pEpochs: 20 },
        q: ['Switch the data to XOR and set the epochs to 50. Will the perceptron converge?', 'Data-va XOR-ku maathi, epochs-a 50 aakkunga. Perceptron converge aagumaa?'],
        opts: [['No: no line splits XOR, so some point is always wrong and w keeps jumping', 'Illa: endha line-um XOR-a pirikkaadhu, so eppavum edho oru point thappu, w kudhichikitte irukkum'], ['Yes, after about 50 epochs', 'Aamaa, sumaar 50 epochs-ku appuram'], ['Yes, in the first epoch', 'Aamaa, modhal epoch-laye']], ans: 0,
        do: ['Choose XOR in the Data box and move the epochs to 50.', 'Data box-la XOR choose panni, epochs-a 50-ku nagatthunga.'], when: s => s.data === 'xor' && s.p.pEpochs === 50,
        why: ['Epoch 50 still has mistakes, and so does every epoch before it. Move the slider and watch the line jump: test swings between 40% and 70%. Minsky and Papert pointed this out in 1969, and it slowed neural-network research for years. The fix is a hidden layer (Topic 42).', 'Epoch 50-la innum thappugal irukku, adhukku munnaadi ella epoch-laiyum. Slider-a nagatthi line kudhikkradha paarunga: test 40%-kkum 70%-kkum naduvula aadudhu. 1969-la Minsky, Papert idha kaattinaanga; adhu neural network research-a pala varusham slow pannichu. Theervu: hidden layer (Topic 42).'],
        verify: (R, pct) => { const t = []; let never = true; for (let e = 1; e <= 50; e++){ const r = R('xor', 'perceptron', { pEpochs: e }); if (r.info.conv) never = false; t.push(pct(r.test)); } return [['never converges in 1…50', never], ['test between 40 and 70', Math.min(...t) === 40 && Math.max(...t) === 70]]; } },
    ] },
  41: { data: ['line', 'circle', 'xor'], models: ['slp'], start: { nnEpochs: 1500 },
    note: ['A single-layer network: the 2 inputs feed one sigmoid neuron, P = σ(w₁x₁ + w₂x₂ + b), trained on the log-loss (Adam).', 'Single-layer network: 2 inputs oru sigmoid neuron-ku poagum, P = σ(w₁x₁ + w₂x₂ + b); log-loss-la train aagum (Adam).'],
    ch: [
      { title: ['One neuron, one line', 'Oru neuron, oru line'], data: 'line', model: 'slp', start: { nnEpochs: 1500 },
        q: ['On the line data this network scores 100%. Switch the data to <i>Circle inside a ring</i>. What test score do you expect?', 'Line data-la indha network 100%. Data-va <i>Ring-kulla circle</i>-ku maathunga. Enna test score ethirpaakkureenga?'],
        opts: [['About 50%: one neuron draws one straight line, and no line wraps around a circle', 'Sumaar 50%: oru neuron oru straight line dhaan varaiyum; endha line-um circle-a suththaadhu'], ['About 100%, with enough epochs', 'Podhumaana epochs-la sumaar 100%'], ['Exactly 0%', 'Sariyaa 0%']], ans: 0,
        do: ['Choose <i>Circle inside a ring</i> in the Data box.', 'Data box-la <i>Ring-kulla circle</i> choose pannunga.'], when: s => s.data === 'circle',
        why: ['Test is 53%, just the share of the bigger class: no better than always saying "Outside". The border P = 0.5 is the line w₁x₁ + w₂x₂ + b = 0, and the ring surrounds the circle on every side, so any line leaves about half the points on the wrong side. More epochs cannot fix the shape of the model.', 'Test 53%: idhu periya class-oda pangu mattum, eppavum "Outside" sonna maadhiri. Border P = 0.5 = w₁x₁ + w₂x₂ + b = 0 line; ring circle-a ella pakkamum suththi irukku, so endha line-um paadhi points-a thappaana pakkam vidum. Adhiga epochs model-oda shape-a maaththaadhu.'],
        verify: (R, pct) => { const c = R('circle', 'slp', { nnEpochs: 1500 }); return [['line 100', pct(R('line', 'slp', { nnEpochs: 1500 }).test) === 100], ['circle test 53 = base', pct(c.test) === 53 && pct(c.base) === 53]]; } },
      { title: ['XOR: still one line', 'XOR: innum oru line dhaan'], data: 'circle', model: 'slp', start: { nnEpochs: 1500 },
        q: ['Now switch the data to XOR. Will one neuron do better here?', 'Ippo data-va XOR-ku maathunga. Inga oru neuron better-aa pannumaa?'],
        opts: [['No: XOR also needs a bent border, so it stays near 50%', 'Illa: XOR-kkum valaindha border venum, so 50% pakkathula dhaan'], ['Yes: about 100%', 'Aamaa: sumaar 100%'], ['Yes: exactly 75%', 'Aamaa: sariyaa 75%']], ans: 0,
        do: ['Choose XOR in the Data box.', 'Data box-la XOR choose pannunga.'], when: s => s.data === 'xor',
        why: ['Test is 47%. The circle and XOR are <b>not linearly separable</b>: no single line (or plane, with more inputs) splits the classes, and a single-layer network can learn only that kind of split. Topic 42 adds a hidden layer to bend the border.', 'Test 47%. Circle-um XOR-um <b>linearly separable illa</b>: endha oru line-um (adhiga inputs-na plane) classes-a pirikkaadhu; single-layer network andha maadhiri split mattum dhaan kathukkum. Topic 42 border-a valaikka hidden layer serkkum.'],
        verify: (R, pct) => [['XOR test 47', pct(R('xor', 'slp', { nnEpochs: 1500 }).test) === 47]] },
    ] },
  42: { data: ['xor', 'circle', 'moons'], models: ['mlp'], start: { hidden: 0, nnEpochs: 1500 },
    note: ['2 inputs → hidden units (tanh) → 1 sigmoid output, trained by backpropagation with Adam. 0 hidden units = the single neuron of Topic 41.', '2 inputs → hidden units (tanh) → 1 sigmoid output; backpropagation, Adam-oda train aagum. 0 hidden units = Topic 41-oda thani neuron.'],
    ch: [
      { title: ['Add a hidden layer', 'Hidden layer serunga'], data: 'xor', model: 'mlp', start: { hidden: 0, nnEpochs: 1500 },
        q: ['With 0 hidden units the network scores 47% on XOR. Set the hidden units to 4. What test score do you expect?', '0 hidden units-la network XOR-la 47%. Hidden units-a 4 aakkunga. Enna test score ethirpaakkureenga?'],
        opts: [['About 100%: each hidden unit draws a line, and the output combines them', 'Sumaar 100%: ovvoru hidden unit-um oru line varaiyum, output avangala serkkum'], ['Still about 50%', 'Innum sumaar 50%'], ['About 75%', 'Sumaar 75%']], ans: 0,
        do: ['Move the hidden units slider to 4.', 'Hidden units slider-a 4-ku nagatthunga.'], when: s => s.data === 'xor' && s.p.hidden === 4 && s.p.nnEpochs === 1500,
        why: ['Train and test both reach 100%. Each tanh unit draws its own straight line; the output neuron weighs their answers, so the border can bend around the corners. On the way, 1 and 2 units stopped at 70%: 2 units are enough in theory, but training from this start got stuck. With 3 or more units there are more ways downhill.', 'Train, test rendum 100%. Ovvoru tanh unit-um thanakkunu oru straight line varaiyum; output neuron avanga answers-a weigh pannum, so border corners-a suththi valaiyum. Vazhiyila 1, 2 units 70%-la nindhudichu: theory-la 2 units podhum, aanaa indha start-la irundhu training maatikichu. 3 illa adhukku mela units-na keezha poga innum niraiya vazhigal.'],
        verify: (R, pct) => { const t = h => R('xor', 'mlp', { hidden: h, nnEpochs: 1500 }); return [['0 units 47', pct(t(0).test) === 47], ['1 and 2 units 70', pct(t(1).test) === 70 && pct(t(2).test) === 70], ['4 units 100 / 100', pct(t(4).train) === 100 && pct(t(4).test) === 100]]; } },
      { title: ['How many lines for a circle?', 'Circle-ku ethana lines?'], data: 'circle', model: 'mlp', start: { hidden: 1, nnEpochs: 1500 },
        q: ['On the circle data, what is the smallest number of hidden units that scores about 100% on test?', 'Circle data-la, test-la sumaar 100% vaanga kuraindhabatcham ethana hidden units venum?'],
        opts: [['3: three lines can close a triangle around the circle', '3: moonu lines circle-a suththi oru triangle-a moodalaam'], ['1', '1'], ['8', '8']], ans: 0,
        do: ['Step the hidden units up from 1: 1, 2, 3.', 'Hidden units-a 1-la irundhu eththunga: 1, 2, 3.'], when: s => s.data === 'circle' && s.p.hidden === 3 && s.p.nnEpochs === 1500,
        why: ['1 unit is one line (53%). 2 units make a strip or a wedge, still open on one side (80%). 3 units make the first closed shape, a triangle around the inner circle: 100%. More units only round off the corners.', '1 unit = oru line (53%). 2 units = oru strip illa wedge, oru pakkam innum thirandhirukku (80%). 3 units = modhal moodina shape, ulla circle-a suththi oru triangle: 100%. Innum units serththaa corners round aagum, avlo dhaan.'],
        verify: (R, pct) => { const t = h => pct(R('circle', 'mlp', { hidden: h, nnEpochs: 1500 }).test); return [['1, 2, 3 units: 53, 80, 100', t(1) === 53 && t(2) === 80 && t(3) === 100]]; } },
    ] },
};

/* ── drawing and the page part ── */
const COL = ['#0f766e', '#d97706'], TINT = ['15,118,110', '217,119,6'], G = 60, W = 600, PAD = { l: 46, r: 12, t: 12, b: 44 };
const PW = W - PAD.l - PAD.r, PH = W - PAD.t - PAD.b, X2 = v => PAD.l + v / 10 * PW, Y2 = v => PAD.t + (1 - v / 10) * PH;
const pc = v => Math.round(v * 100);
function grid(R){ if (R.grid) return R.grid; const g = []; for (let i = 0; i < G; i++){ g[i] = []; for (let j = 0; j < G; j++) g[i][j] = R.prob([(i + 0.5) * 10 / G, (j + 0.5) * 10 / G]); } return (R.grid = g); }
function paint(cv, R, dk){
  const ctx = cv.getContext('2d'), g = grid(R), cw = PW / G, chh = PH / G, D = DATA[dk];
  ctx.clearRect(0, 0, W, W); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, W);
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++){ const p = g[i][j], c = Math.abs(2 * p - 1); ctx.fillStyle = `rgba(${TINT[p > 0.5 ? 1 : 0]},${0.08 + 0.3 * c})`; ctx.fillRect(PAD.l + i * cw, PAD.t + (G - 1 - j) * chh, cw + 0.6, chh + 0.6); }
  ctx.strokeStyle = '#1d2430'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++){ const a = g[i][j] > 0.5;
    if (i + 1 < G && a !== g[i + 1][j] > 0.5){ const x = PAD.l + (i + 1) * cw, y = PAD.t + (G - 1 - j) * chh; ctx.moveTo(x, y); ctx.lineTo(x, y + chh); }
    if (j + 1 < G && a !== g[i][j + 1] > 0.5){ const y = PAD.t + (G - 1 - j) * chh; ctx.moveTo(PAD.l + i * cw, y); ctx.lineTo(PAD.l + (i + 1) * cw, y); } }
  ctx.stroke();
  ctx.strokeStyle = '#98a2b3'; ctx.lineWidth = 1; ctx.strokeRect(PAD.l, PAD.t, PW, PH);
  ctx.fillStyle = '#475467'; ctx.font = '17px Inter, Segoe UI, sans-serif'; ctx.textAlign = 'center';
  for (let v = 0; v <= 10; v += 2){ ctx.fillText(String(v), X2(v), W - PAD.b + 20); ctx.textAlign = 'right'; ctx.fillText(String(v), PAD.l - 7, Y2(v) + 6); ctx.textAlign = 'center'; }
  ctx.font = '600 17px Inter, Segoe UI, sans-serif'; ctx.fillText(D.ax[0], PAD.l + PW / 2, W - 6);
  ctx.save(); ctx.translate(15, PAD.t + PH / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(D.ax[1], 0, 0); ctx.restore();
  const dot = (i, train) => { const x = R.X[i], c = R.y[i], px = X2(x[0]), py = Y2(x[1]), own = i >= R.nBase;
    if (R.cls(x) !== c){ ctx.beginPath(); ctx.arc(px, py, 13, 0, 2 * Math.PI); ctx.strokeStyle = '#c9403a'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(px, py, 7.5, 0, 2 * Math.PI);
    if (train){ ctx.fillStyle = COL[c]; ctx.fill(); ctx.strokeStyle = own ? '#1d2430' : '#fff'; ctx.lineWidth = own ? 3 : 2; ctx.stroke(); }
    else { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = COL[c]; ctx.lineWidth = 4; ctx.stroke(); } };
  R.tr.forEach(i => dot(i, true)); R.te.forEach(i => dot(i, false));
}

function infoOf(model, R, p){
  const i = R.info, n = v => typeof v === 'number' ? v.toFixed(3) : '';   // every entry is built, only the current model's is shown
  return ({
    knn: [L2x(`Every spot asks its <b>${p.k}</b> nearest train point${p.k > 1 ? 's' : ''} to vote; the bigger vote wins.`, `Ovvoru idamum than <b>${p.k}</b> nearest train point${p.k > 1 ? 's' : ''}-a vote kekkum; adhiga vote jeyikkum.`), `KNeighborsClassifier(n_neighbors=${p.k})`],
    logreg: [L2x(`After <b>${p.lrEpochs}</b> epochs: log-loss on train = <b>${n(i.loss)}</b>.`, `<b>${p.lrEpochs}</b> epochs-ku appuram: train log-loss = <b>${n(i.loss)}</b>.`), `LogisticRegression()  # finds the line in one go; here you watch gradient descent get there`],
    tree: [L2x(`The tree uses depth <b>${i.depth}</b> and has <b>${i.leaves}</b> leaves.`, `Tree depth <b>${i.depth}</b> use pannudhu, <b>${i.leaves}</b> leaves irukku.`), `DecisionTreeClassifier(max_depth=${p.depth})`],
    forest: [L2x(`<b>${p.trees}</b> tree${p.trees > 1 ? 's' : ''}, each grown on its own bootstrap sample; the forest averages their votes.`, `<b>${p.trees}</b> tree${p.trees > 1 ? 's' : ''}, ovvondrum than bootstrap sample-la valarndhadhu; forest avanga votes-a average pannum.`), `RandomForestClassifier(n_estimators=${p.trees}, max_features=1)`],
    perceptron: [i.conv ? L2x(`Converged in epoch <b>${i.conv}</b>: a whole pass with no mistakes, so w stops changing.`, `Epoch <b>${i.conv}</b>-la converge aagiduchu: muzhu pass-la thappe illa, so w maaradhu.`) : L2x(`Epoch ${i.ran} still made <b>${i.last}</b> mistake${i.last > 1 ? 's' : ''}: not converged yet.`, `Epoch ${i.ran}-la innum <b>${i.last}</b> thappu: innum converge aagala.`), `Perceptron(max_iter=${p.pEpochs})`],
    slp: [L2x(`One sigmoid neuron, ${p.nnEpochs} epochs: log-loss on train = <b>${n(i.loss)}</b>.`, `Oru sigmoid neuron, ${p.nnEpochs} epochs: train log-loss = <b>${n(i.loss)}</b>.`), `MLPClassifier(hidden_layer_sizes=(), solver='adam', max_iter=${p.nnEpochs})`],
    mlp: [L2x(`2 inputs → <b>${p.hidden}</b> tanh unit${p.hidden === 1 ? '' : 's'} → 1 sigmoid output: ${i.weights} weights. After ${p.nnEpochs} epochs, log-loss on train = <b>${n(i.loss)}</b>.`, `2 inputs → <b>${p.hidden}</b> tanh unit${p.hidden === 1 ? '' : 's'} → 1 sigmoid output: ${i.weights} weights. ${p.nnEpochs} epochs-ku appuram train log-loss = <b>${n(i.loss)}</b>.`), `MLPClassifier(hidden_layer_sizes=(${p.hidden ? p.hidden + ',' : ''}), activation='tanh', solver='adam', max_iter=${p.nnEpochs})`],
  })[model];
}

/* mount(host, num, api) builds the playground. api = { done() → { i: 1 } challenges already done, mark(i) } */
function mount(host, num, api = {}){
  const pre = PRESETS[num]; if (!pre) return null;
  const st = { data: pre.data[0], model: pre.models[0], p: Object.assign({}, DEFAULTS, pre.start), extra: [], add: 1, ch: -1, pick: null, shown: -1, snap: null };
  const done = () => (api.done && api.done()) || {};
  const opt = (list, names) => list.map(v => `<option value="${v}">${names(v)}</option>`).join('');
  host.innerHTML = `<div class="pg"><p class="stepinfo pgnote">${T2(pre.note)}</p>
    <div class="pgch"></div>
    <div class="pgrow"><div class="pgleft"><canvas class="pgcv" width="${W}" height="${W}" role="img" aria-label="model map"></canvas>
      <p class="stepinfo pgleg"><span class="pgk ktr"></span> ${L2x('filled = train point (the model learns from it)', 'filled = train point (model idhula kathukkum)')} · <span class="pgk kte"></span> ${L2x('ring = test point (hidden from the model, used for the test score)', 'ring = test point (model-ku theriyaadhu, test score-ku)')} · <span class="pgk kbad"></span> ${L2x('red circle = the model gets this point wrong', 'red circle = model indha point-a thappaa sollum')}. ${L2x('Background = the model\'s answer at that spot; stronger colour = surer. Black line = the border.', 'Background = andha idaththula model-oda answer; adarthiyaana colour = adhiga urudhi. Black line = border.')}</p></div>
    <div class="pgright">
      <div class="pgsel"><label>${L2x('Data', 'Data')} <select data-k="data">${opt(pre.data, v => DATA[v].name[0])}</select></label><label>${L2x('Model', 'Model')} <select data-k="model">${opt(pre.models, v => MODELS[v].name[0])}</select></label></div>
      <div class="pgsl"></div><div class="pgping" hidden></div><div class="pgscore"></div><div class="pginfo"></div>
      <div class="pgadd"><span>${L2x('Click the graph to add a train point:', 'Graph-la click panni train point serunga:')}</span> <button class="btn sm" data-c="1"></button><button class="btn sm" data-c="0"></button><button class="btn sm ghost" data-k="reset">↺ ${L2x('Reset data', 'Data reset')}</button></div>
    </div></div></div>`;
  const q = s => host.querySelector(s), cv = q('.pgcv');
  let SL = {};
  const sliders = () => { const box = q('.pgsl'); box.innerHTML = ''; SL = {};
    MODELS[st.model].params.forEach(k => { const d = PARAMS[k]; SL[k] = MK.slider(box, { label: T2(d.label), min: d.min, max: d.max, step: d.step, value: st.p[k], fmt: v => String(v), onInput: v => { st.p[k] = v; go(); } }); }); };
  const addBtns = () => { const D = DATA[st.data]; host.querySelectorAll('[data-c]').forEach(b => { const c = +b.dataset.c; b.innerHTML = `<span class="pgk" style="background:${COL[c]}"></span> ${D.cls[c]}`; b.classList.toggle('pri', st.add === c); }); };
  const setAll = () => { q('[data-k="data"]').value = st.data; q('[data-k="model"]').value = st.model; sliders(); addBtns(); go(); };
  const hit = c => !st.extra.length && c.when(st);
  let raf = 0, R = null;
  const go = () => { if (!raf) raf = setTimeout(() => { raf = 0; render(); }, 16); };   // one redraw for a burst of slider events
  function render(){
    R = run(st.data, st.model, st.p, st.extra);
    paint(cv, R, st.data);
    const tr = pc(R.train), te = pc(R.test), base = pc(R.base);
    const z = R.test <= R.base + 0.07 ? 'bad' : R.train - R.test >= 0.1 ? 'mid' : 'ok';
    q('.pgscore').innerHTML = `<div class="pgbar"><span>${L2x('Train', 'Train')}</span><div><i style="width:${tr}%"></i></div><b>${tr}%</b></div><div class="pgbar te"><span>${L2x('Test', 'Test')}</span><div><i style="width:${te}%"></i></div><b>${te}%</b></div>
      <p class="stepinfo">${L2x(`Always saying the bigger class would score <b>${base}%</b> on test.`, `Eppavum periya class-a sonnaa test-la <b>${base}%</b> varum.`)}</p>
      <div class="zverdict z-${z}">${z === 'bad' ? L2x('❌ Test is no better than always saying one class: the model has not learnt the pattern.', '❌ Test, eppavum ore class solradha vida better illa: model pattern-a kathukkala.') : z === 'mid' ? L2x('⚠ Train is much higher than test: the model is learning the noise of the train points (overfitting).', '⚠ Train test-a vida romba adhigam: model train points-oda noise-a kathukkudhu (overfitting).') : L2x('✅ Train and test are close and well above guessing: the model learnt the pattern.', '✅ Train-um test-um pakkam pakkam, guess-a vida nalla mela: model pattern-a kathukittudhu.')}</div>`;
    const [txt, code] = infoOf(st.model, R, st.p);
    q('.pginfo').innerHTML = `<p>${txt}</p><p class="stepinfo"><code>${code}</code></p>${st.extra.length ? `<p class="stepinfo">${L2x(`You added ${st.extra.length} train point${st.extra.length > 1 ? 's' : ''} (black outline).`, `Neenga ${st.extra.length} train point serththirukkeenga (black outline).`)}</p>` : ''}`;
    challenges();
  }
  let sig = '';
  function challenges(){
    const d = done(), C = pre.ch, i = st.ch, c = C[i], ok = c && st.pick !== null && hit(c);
    if (ok && !d[i] && api.mark){ api.mark(i); d[i] = 1; }
    if (ok && st.shown !== i){ st.shown = i; st.snap = [pc(R.train), pc(R.test)]; }      // keep the numbers seen at the moment of the reveal
    const now = JSON.stringify([i, st.pick, st.shown === i, Object.keys(d).length, !!st.extra.length]);
    if (now === sig) return; sig = now;
    const nd = C.filter((_, k) => d[k]).length;
    const body = k => { const c = C[k];
      if (st.pick === null) return `<p>${T2(c.q)}</p><div class="pgopts">${c.opts.map((o, j) => `<button data-pick="${j}">${T2(o)}</button>`).join('')}</div><p class="stepinfo">${L2x('Pick your prediction first. The controls are already set for this challenge.', 'Modhalla unga prediction-a choose pannunga. Controls indha challenge-ku ready.')}</p>`;
      const right = st.pick === c.ans, seen = st.shown === k;
      return `<p>${T2(c.q)}</p><div class="pgopts">${c.opts.map((o, j) => `<button disabled class="${j === st.pick ? (seen ? (right ? 'ok' : 'no') : 'mine') : seen && j === c.ans ? 'ok' : ''}">${T2(o)}</button>`).join('')}</div>`
        + (seen ? `<div class="pgres ${right ? 'ok' : 'no'}">${right ? L2x('✅ Your prediction was right.', '✅ Unga prediction sari.') : L2x('💡 Not quite: the green answer above is what happens.', '💡 Konjam thappu: mela green answer dhaan nadakkudhu.')} ${L2x(`Result: train <b>${st.snap[0]}%</b>, test <b>${st.snap[1]}%</b>.`, `Result: train <b>${st.snap[0]}%</b>, test <b>${st.snap[1]}%</b>.`)}</div><div class="pgwhy">${T2(c.why)}</div>${k + 1 < C.length ? `<button class="btn pri sm" data-go="${k + 1}">${L2x('Next challenge ▶', 'Adutha challenge ▶')}</button>` : `<p class="stepinfo">${L2x('🎉 That was the last challenge. Keep playing: change the data, the model, or add your own points.', '🎉 Idhu dhaan kadaisi challenge. Innum vilaiyaadunga: data, model maathunga, illa unga points serunga.')}</p>`}`
          : `<div class="pgdo">👉 <b>${L2x('Now try it:', 'Ippo try pannunga:')}</b> ${T2(c.do)}</div>${st.extra.length ? `<p class="stepinfo">${L2x('You added points, so the numbers differ from this challenge. Press ↺ Reset data.', 'Neenga points serththeenga, so numbers indha challenge-la irundhu maarum. ↺ Data reset press pannunga.')}</p>` : ''}`); };
    q('.pgch').innerHTML = `<div class="pgchh"><b>🎯 ${L2x('Challenges: predict first, then try it', 'Challenges: modhalla predict, appuram try')}</b><span class="stepinfo">${nd} / ${C.length} ${L2x('done', 'mudinjadhu')}</span></div>`
      + C.map((c, k) => `<div class="pgc ${d[k] ? 'done' : ''} ${k === i ? 'open' : ''}"><div class="pgct"><span class="q">${d[k] ? '✓' : k + 1}</span><b>${T2(c.title)}</b>${k === i ? '' : `<button class="btn sm ${d[k] ? 'ghost' : ''}" data-go="${k}">${d[k] ? L2x('Again', 'Thirumba') : L2x('Start', 'Start')}</button>`}</div>${k === i ? body(k) : d[k] ? `<details><summary>${L2x('Why?', 'Yen?')}</summary><div class="pgwhy">${T2(c.why)}</div></details>` : ''}</div>`).join('');
    const ping = q('.pgping');                       // the same step, repeated next to the sliders (on a phone the challenge box is far above)
    ping.hidden = !c; ping.className = 'pgping' + (c && st.shown === i ? ' ok' : '');
    if (c) ping.innerHTML = st.pick === null ? `🎯 ${L2x('First pick your prediction in the challenge above ↑', 'Modhalla mela challenge-la unga prediction choose pannunga ↑')}` : st.shown === i ? `✅ ${L2x('Challenge done: read why in the challenge box above ↑', 'Challenge mudinjadhu: yen nu mela challenge box-la padinga ↑')}` : `👉 ${T2(c.do)}`;
  }
  const start = k => { const c = pre.ch[k]; Object.assign(st, { ch: k, pick: null, shown: -1, snap: null, data: c.data, model: c.model, extra: [], p: Object.assign({}, DEFAULTS, pre.start, c.start) }); sig = ''; setAll(); };
  q('.pgch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.go !== undefined){ start(+b.dataset.go); q('.pgch').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (b.dataset.pick !== undefined){ st.pick = +b.dataset.pick; sig = ''; challenges(); } });
  host.querySelectorAll('select').forEach(s => s.onchange = () => { st[s.dataset.k] = s.value; if (s.dataset.k === 'data') st.extra = []; setAll(); });
  host.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.add = +b.dataset.c; addBtns(); });
  q('[data-k="reset"]').onclick = () => { st.extra = []; go(); };
  cv.addEventListener('click', e => { const b = cv.getBoundingClientRect(), sx = (e.clientX - b.left) / b.width * W, sy = (e.clientY - b.top) / b.height * W;
    const x = (sx - PAD.l) / PW * 10, y = (1 - (sy - PAD.t) / PH) * 10; if (x < 0 || x > 10 || y < 0 || y > 10 || st.extra.length >= 40) return;
    st.extra.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100, st.add]); go(); });
  const first = pre.ch.findIndex((_, k) => !done()[k]);
  if (first >= 0) start(first); else setAll();                     // open the first challenge not done yet; all done → free play
  return () => { if (raf) clearTimeout(raf); };
}

/* the Maths lab card (app.js adds it after the topic's own tools) */
const tool = (num, api) => ({ t: '🎮 ML Playground', tag: L2x('Predict, then try', 'Predict, appuram try'),
  intro: { word: 'Train a real model, test it, see its border',
    plain: 'Each dot is one example with two numbers (x₁, x₂) and a class, orange or teal. The model learns from the filled dots (train) and is scored on the ringed dots it never saw (test). The coloured background shows what the model answers at every spot.',
    maths: 'Train score = correct train points ÷ 70; test score = correct test points ÷ 30. The border is where P(orange | x) = 0.5.',
    ml: 'The whole ML loop in one picture: fit on train, judge on test, and compare with always guessing the bigger class. Each challenge asks you to predict what a change will do before you see it.',
    eg: 'kNN with k = 1 on the noisy mangoes: train 100%, test 67%. A perfect train score that does not carry over to test is overfitting.',
    tg: { plain: 'Ovvoru dot-um rendu numbers (x₁, x₂) matrum oru class (orange illa teal) ulla oru example. Model filled dots-la (train) kathukkum; adhu paakkaadha ring dots-la (test) score aagum. Coloured background ovvoru idaththulayum model enna answer sollum nu kaattum.',
      maths: 'Train score = sariyaana train points ÷ 70; test score = sariyaana test points ÷ 30. P(orange | x) = 0.5 aagura idam dhaan border.',
      ml: 'Mottha ML loop oru picture-la: train-la fit, test-la judge, eppavum periya class-a guess panradhoda compare. Ovvoru challenge-um oru maatram enna pannum nu paakkaradhukku munnaadi predict panna sollum.',
      eg: 'Noise ulla mangoes-la k = 1 kNN: train 100%, test 67%. Train perfect-aa irundhu test-ku varalana, adhu overfitting.' } },
  say: 'Start the first challenge: read the question, pick your prediction, then move the control it asks for and see whether you were right. Between challenges, play freely: change the data or the model, or click on the graph to add your own train points (↺ Reset data brings back the original).',
  say_tg: 'Modhal challenge-a start pannunga: kelvi padinga, unga prediction choose pannunga, appuram adhu solra control-a nagatthi neenga sari-aa nu paarunga. Challenges naduvula free-aa vilaiyaadunga: data illa model maathunga, illa graph-la click panni unga train points serunga (↺ Data reset original-a thirumba kondu varum).',
  widget: host => mount(host, num, api) });

const count = num => PRESETS[num] ? PRESETS[num].ch.length : 0;
return { DATA, MODELS, PARAMS, DEFAULTS, PRESETS, run, rng, count, tool, mount };
})();
if (typeof module === 'object') module.exports = PLAYGROUND;
