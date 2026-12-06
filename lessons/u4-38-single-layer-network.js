/* Topic 38 · Single-layer neural network (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* The Koyambedu fruit machine: x1 = weight (in units of 100 g), x2 = colour score (0 = green … 1 = yellow) */
const CLS = ['Lemon', 'Guava', 'Mango'];
const COL = ['#ca8a04', '#16a34a', '#ea580c'];                 // point colours
const FILLC = ['#fef3c7', '#dcfce7', '#ffedd5'];               // region colours
const FRUITS = [[0.8, 0.9, 0], [1.0, 1.0, 0], [1.2, 0.8, 0], [1.8, 0.2, 1], [2.0, 0.0, 1], [2.2, 0.3, 1], [2.8, 0.9, 2], [3.0, 1.0, 2], [3.2, 0.7, 2]];
const WT = [[-2, 3], [0, -4], [2, 2]], BT = [3, 3, -4];         // the machine's trained weights (whole numbers, for hand work)
const sum = a => a.reduce((s, v) => s + v, 0);
const g = (x, d = 4) => { const r = +(+x).toFixed(d); return String(Object.is(r, -0) ? 0 : r); };   // short number text
const f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = sum(e); return e.map(v => v / s); };
const fwd = (W, b, x) => W.map((r, j) => sum(r.map((w, i) => w * x[i])) + b[j]);
const argmax = a => a.indexOf(Math.max(...a));
const oneHot = (k, c) => Array.from({ length: k }, (_, i) => i === c ? 1 : 0);
const outer = (u, v) => u.map(a => v.map(c => a * c));
const addM = (A, B, s = 1) => A.map((r, i) => r.map((v, j) => v + s * B[i][j]));
const ce = (y, c) => -Math.log(Math.max(y[c], 1e-300));
/* one softmax + cross-entropy training step: everything the slides show */
const stepSM = (W, b, x, c, eta) => {
  const z = fwd(W, b, x), y = softmax(z), t = oneHot(W.length, c), gv = y.map((v, j) => v - t[j]), G = outer(gv, x);
  const W2 = addM(W, G, -eta), b2 = b.map((v, j) => v - eta * gv[j]), y2 = softmax(fwd(W2, b2, x));
  return { z, y, t, loss: ce(y, c), gv, G, W2, b2, y2, loss2: ce(y2, c) };
};
/* numerical slope of the loss with respect to w_ji (central difference) */
const numG = (W, b, x, c, j, i, h = 1e-3) => { const Wp = W.map(r => r.slice()), Wm = W.map(r => r.slice()); Wp[j][i] += h; Wm[j][i] -= h; return (ce(softmax(fwd(Wp, b, x)), c) - ce(softmax(fwd(Wm, b, x)), c)) / (2 * h); };
/* one delta-rule step with linear outputs (Topic 37 in matrix form) */
const stepLin = (W, b, x, c, eta) => {
  const y = fwd(W, b, x), t = oneHot(W.length, c), e = t.map((v, j) => v - y[j]), D = outer(e, x).map(r => r.map(v => eta * v));
  const W2 = addM(W, D), b2 = b.map((v, j) => v + eta * e[j]), y2 = fwd(W2, b2, x);
  return { y, t, e, D, W2, b2, y2, sse: sum(e.map(v => v * v)), sse2: sum(t.map((v, j) => (v - y2[j]) ** 2)) };
};
/* TeX helpers: matrices and column vectors */
const bm = rows => `\\begin{bmatrix}${rows.map(r => r.join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
const matT = (A, d = 4) => bm(A.map(r => r.map(v => g(v, d))));
const vecT = (v, d = 4) => bm(v.map(a => [g(a, d)]));
const rowT = (v, d = 4) => bm([v.map(a => g(a, d))]);
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;

/* the hand-worked training run (from W = 0, b = 0, eta = 0.3): mango, then lemon, then guava */
const ETA = 0.3, W0 = [[0, 0], [0, 0], [0, 0]], B0 = [0, 0, 0];
const MANGO = [3, 1], LEMON = [1, 1], GUAVA = [2, 0];
const U1 = stepSM(W0, B0, MANGO, 2, ETA);
const U2 = stepSM(U1.W2, U1.b2, LEMON, 0, ETA);
const U3 = stepSM(U2.W2, U2.b2, GUAVA, 1, ETA);
/* delta-rule (linear) example of slide 5 */
const WD = [[1, 0], [0, 1], [1, 1]], BD = [0, 0, 0], DL = stepLin(WD, BD, GUAVA, 1, 0.1);

/* ── a picture of the decision regions: own SVG, x1 in [0, 4], x2 in [-0.1, 1.3] ── */
const DOM = { x0: 0, x1: 4, y0: -0.1, y1: 1.3 };
const regionSVG = (W, b, o = {}) => {
  const Wd = o.w || 440, Hd = o.h || 250, L = 40, R = 10, Tp = 10, B = 34, pw = Wd - L - R, ph = Hd - Tp - B;
  const X = v => L + (v - DOM.x0) / (DOM.x1 - DOM.x0) * pw, Y = v => Tp + (DOM.y1 - v) / (DOM.y1 - DOM.y0) * ph;
  const nx = 40, ny = 22, cw = pw / nx, chh = ph / ny;
  let s = '';
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++){
    const cx = DOM.x0 + (i + 0.5) / nx * (DOM.x1 - DOM.x0), cy = DOM.y1 - (j + 0.5) / ny * (DOM.y1 - DOM.y0);
    const z = fwd(W, b, [cx, cy]), m = argmax(z), srt = z.slice().sort((a, c) => c - a);
    const fill = srt[0] - srt[1] < 1e-9 ? '#f1f5f9' : FILLC[m];
    s += `<rect x="${(L + i * cw).toFixed(1)}" y="${(Tp + j * chh).toFixed(1)}" width="${(cw + 0.6).toFixed(1)}" height="${(chh + 0.6).toFixed(1)}" fill="${fill}"/>`;
  }
  /* the real borders: points of the line (w_i - w_j).x + (b_i - b_j) = 0 where i and j are the top two scores */
  if (o.lines !== false) for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++){
    const a = W[i][0] - W[j][0], c = W[i][1] - W[j][1], d = b[i] - b[j];
    if (Math.abs(a) < 1e-12 && Math.abs(c) < 1e-12) continue;
    let path = '', pen = false;
    for (let k = 0; k <= 200; k++){
      let px, py;
      if (Math.abs(c) >= Math.abs(a)){ px = DOM.x0 + k / 200 * (DOM.x1 - DOM.x0); py = -(a * px + d) / c; }
      else { py = DOM.y0 + k / 200 * (DOM.y1 - DOM.y0); px = -(c * py + d) / a; }
      const inside = px >= DOM.x0 && px <= DOM.x1 && py >= DOM.y0 && py <= DOM.y1;
      const z = inside ? fwd(W, b, [px, py]) : null;
      const top = inside && z.every((v, q) => q === i || q === j || v <= z[i] + 1e-9);
      if (top){ path += (pen ? 'L' : 'M') + X(px).toFixed(1) + ' ' + Y(py).toFixed(1); pen = true; } else pen = false;
    }
    if (path) s += `<path d="${path}" stroke="#334155" stroke-width="2" fill="none"/>`;
  }
  [0, 1, 2, 3, 4].forEach(v => { s += `<text x="${X(v)}" y="${Hd - B + 14}" font-size="10" text-anchor="middle" fill="#475467">${v}</text>`; });
  [0, 0.5, 1].forEach(v => { s += `<text x="${L - 5}" y="${Y(v) + 3}" font-size="10" text-anchor="end" fill="#475467">${v}</text>`; });
  s += `<text x="${L + pw / 2}" y="${Hd - 4}" font-size="11" text-anchor="middle" fill="#344054">${o.xl || 'x1 = weight (×100 g)'}</text><text x="11" y="${Tp + ph / 2}" font-size="11" text-anchor="middle" fill="#344054" transform="rotate(-90 11 ${Tp + ph / 2})">${o.yl || 'x2 = colour'}</text>`;
  s += `<rect x="${L}" y="${Tp}" width="${pw}" height="${ph}" fill="none" stroke="#98a2b3"/>`;
  (o.pts || FRUITS).forEach(([px, py, c]) => {
    const wrong = argmax(fwd(W, b, [px, py])) !== c && o.mark !== false;
    s += `<circle cx="${X(px).toFixed(1)}" cy="${Y(py).toFixed(1)}" r="6" fill="${COL[c]}" stroke="${wrong ? '#dc2626' : '#111827'}" stroke-width="${wrong ? 3 : 1.2}"/>`;
  });
  if (o.hi) s += `<circle cx="${X(o.hi[0]).toFixed(1)}" cy="${Y(o.hi[1]).toFixed(1)}" r="11" fill="none" stroke="#2e44b8" stroke-width="3"/><circle cx="${X(o.hi[0]).toFixed(1)}" cy="${Y(o.hi[1]).toFixed(1)}" r="3" fill="#2e44b8"/>`;
  return `<svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;max-width:${Wd}px;background:#fff;border-radius:8px">${s}</svg>`;
};
const LEGEND = `<div class="stepinfo">${CLS.map((c, i) => `<span style="display:inline-block;margin-right:12px"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${COL[i]};vertical-align:middle"></span> ${c} <span style="display:inline-block;width:14px;height:10px;background:${FILLC[i]};border:1px solid #cbd5e1;vertical-align:middle"></span></span>`).join('')}${L2s('red ring = wrong side', 'red ring = thappu pakkam')}</div>`;
const FRUIT_TABLE = `<table class="t mini"><tr><th>#</th><th>x1 ${L2s('weight (×100 g)', 'weight (×100 g)')}</th><th>x2 ${L2s('colour score', 'colour score')}</th><th>${L2s('fruit', 'pazham')}</th><th>${L2s('one-hot target t', 'one-hot target t')}</th></tr>${FRUITS.map(([a, c, k], i) => `<tr><td>${i + 1}</td><td>${a}</td><td>${c}</td><td><b style="color:${COL[k]}">${CLS[k]}</b></td><td>(${oneHot(3, k).join(', ')})</td></tr>`).join('')}</table>`;
const pct = x => (x * 100).toFixed(1) + '%';

/* ── the Python that the slides, the code trace and the examples share ── */
const PY_STEP = `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def train_step(W, b, x, t, eta):
    z = W @ x + b
    y = softmax(z)
    loss = -np.sum(t * np.log(y))
    g = y - t
    W = W - eta * np.outer(g, x)
    b = b - eta * g
    return W, b, loss`;
const PY_SOFTMAX_ROWS = `def softmax_rows(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)`;
const PY_FRUITS = `X = np.array([[0.8, 0.9], [1.0, 1.0], [1.2, 0.8],     # lemons
              [1.8, 0.2], [2.0, 0.0], [2.2, 0.3],     # guavas
              [2.8, 0.9], [3.0, 1.0], [3.2, 0.7]])    # mangoes
labels = np.array([0, 0, 0, 1, 1, 1, 2, 2, 2])`;

/* ---------- Idea 1: real life first (a story slide before the theory) ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A fruit-sorting machine at Koyambedu market', b: `
    <p class="big">Selvi runs a wholesale fruit stall at <b>Koyambedu market</b>, Chennai. Every morning lorries bring crates of <b>mixed</b> fruit. Her new sorting machine puts each fruit on a belt, <b>weighs</b> it and lets a camera give a <b>colour score</b> (0 = green, 1 = yellow). Then it drops the fruit into one of <b>three bins</b>: lemon, guava, mango.</p>
    <div class="story2">
      <div class="sq bad"><b>One neuron (Topics 32–37)</b><p class="stepinfo">One neuron gives <b>one</b> number, so it can only answer a yes/no question: "mango or not mango?". Three bins need three answers.</p>
        <p class="stepinfo">Using one neuron with "score 0–1 = lemon, 1–2 = guava, 2–3 = mango" forces an order on the fruits that does not exist.</p></div>
      <div class="sq good"><b>Three neurons side by side (this topic)</b><p class="stepinfo">The machine has <b>one scorer per bin</b>. Each scorer sees the same two numbers (weight, colour) but has its <b>own weights</b>. The fruit goes to the bin with the <b>biggest score</b>.</p>
        <p class="stepinfo">A 200 g green fruit: lemon score −1, guava score 3, mango score 0 → <b>guava bin</b>.</p></div>
    </div>
    <div class="remember"><b>This is a single-layer neural network.</b> The three scorers are three neurons in <b>one layer</b>; their weights form a <b>matrix W</b>. When a fruit lands in the wrong bin, the worker presses the right bin's button and all three scorers change their weights a little: this is the delta rule of Topic 37, written once for the whole matrix.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>✉️ <b>India Post PIN reader</b>: one output unit per digit 0–9</div><div>🩺 <b>Clinic triage</b>: mild / moderate / severe from a few readings</div><div>🌾 <b>Crop advice</b>: rice / millet / groundnut from soil values</div><div>🏦 <b>Bank KYC</b>: route a form to one of several desks</div></div>`,
  tb: `
    <p class="big">Selvi Chennai <b>Koyambedu market</b>-la oru wholesale fruit kadai vechirukkaanga. Dhinamum kaalaila lorry-la <b>mix</b>-aana pazham crates varum. Avanga pudhu sorting machine ovvoru pazhathaiyum belt-la vechu, <b>weigh</b> panni, camera vechu oru <b>colour score</b> (0 = green, 1 = yellow) kudukkum. Appuram <b>moonu bins</b>-la onnula podum: lemon, guava, mango.</p>
    <div class="story2">
      <div class="sq bad"><b>Oru neuron (Topics 32–37)</b><p class="stepinfo">Oru neuron <b>oru</b> number dhaan kudukkum, so yes/no question-ku mattum dhaan answer pannum: "mango-vaa illaiyaa?". Moonu bins-ku moonu answers venum.</p>
        <p class="stepinfo">Oru neuron vechu "score 0–1 = lemon, 1–2 = guava, 2–3 = mango" nu sonnaa, pazhangalukku illaadha oru order-a force pannrom.</p></div>
      <div class="sq good"><b>Moonu neurons pakkam pakkamaa (indha topic)</b><p class="stepinfo">Machine-la <b>bin-ku oru scorer</b>. Ovvoru scorer-um adhe rendu numbers (weight, colour) paakkum, aana <b>thanakkunu weights</b> irukkum. Pazham <b>periya score</b> irukura bin-ku poagum.</p>
        <p class="stepinfo">200 g green pazham: lemon score −1, guava score 3, mango score 0 → <b>guava bin</b>.</p></div>
    </div>
    <div class="remember"><b>Idhu dhaan single-layer neural network.</b> Moonu scorers = <b>oru layer</b>-la moonu neurons; avanga weights serndhu oru <b>matrix W</b>. Pazham thappaana bin-la vizhundhaa, worker sariyaana bin button-a press pannuvaanga; moonu scorers-um konjam weights maatthum: idhu Topic 37 delta rule, full matrix-ku ore thadava ezhudhinadhu.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>✉️ <b>India Post PIN reader</b>: digit 0–9-ku oru output unit</div><div>🩺 <b>Clinic triage</b>: sila readings vechu mild / moderate / severe</div><div>🌾 <b>Crop advice</b>: soil values vechu rice / millet / groundnut</div><div>🏦 <b>Bank KYC</b>: form-a pala desks-la onnukku anuppa</div></div>`,
  help: { say: 'Each bin has its own scorer (a neuron). All scorers read the same input; the biggest score decides the bin. Learning changes the weights of all scorers together.',
    steps: [['Input of one fruit: weight 2 (200 g), colour 0 (green).', R`x = (2,\ 0)`], ['Lemon scorer:', R`z_1 = -2(2) + 3(0) + 3 = -1`], ['Guava scorer:', R`z_2 = 0(2) - 4(0) + 3 = 3`], ['Mango scorer:', R`z_3 = 2(2) + 2(0) - 4 = 0`], ['Biggest score wins:', R`\max(-1,\ 3,\ 0) = 3 \Rightarrow \text{Guava bin}`]],
    answer: 'Scores (−1, 3, 0): the guava scorer wins, so the fruit goes to the guava bin.',
    tg: { say: 'Ovvoru bin-kkum thani scorer (oru neuron). Ella scorers-um adhe input-a padikkum; periya score bin-a decide pannum. Learning ella scorers weights-ayum serndhu maatthum.',
      steps: ['Oru pazhathoda input: weight 2 (200 g), colour 0 (green).', 'Lemon scorer:', 'Guava scorer:', 'Mango scorer:', 'Periya score jeyikkum:'],
      answer: 'Scores (−1, 3, 0): guava scorer jeyikkudhu, so pazham guava bin-ku poagum.' } },
  check: { q: 'Why can one neuron not sort fruit into three bins well?', opts: [['It gives one number, but three bins need three separate answers', 'Adhu oru number dhaan kudukkum; moonu bins-ku moonu thani answers venum'], ['A neuron cannot use two inputs', 'Neuron rendu inputs use panna mudiyaadhu'], ['Neurons only work for images', 'Neurons images-ku mattum dhaan']], ans: 0,
    why: 'One neuron = one output. With k classes we put k neurons side by side (one per class) and pick the biggest output.', hint: 'Count the outputs of one neuron.',
    tg: { q: 'Oru neuron yen moonu bins-la nalla sort panna mudiyaadhu?', why: 'Oru neuron = oru output. k classes-ku k neurons pakkam pakkamaa (class-ku onnu) vechu periya output-a edukkurom.', hint: 'Oru neuron-oda outputs-a ennunga.' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`z = Wx + b`, 'z = W @ x + b', 'all k scores at once: one row of W per output unit', 'ella k scores-um ore thadava: output unit-ku W-la oru row'],
  ['#6d4bc2', R`y_j = \frac{e^{z_j}}{\sum_l e^{z_l}}`, 'e = np.exp(z - np.max(z)); e / e.sum()', 'softmax: scores → probabilities (shift by the max so exp never overflows)', 'softmax: scores → probabilities (max-a kazhichaa exp overflow aagaadhu)'],
  ['#0f766e', R`t = \text{one-hot}(c)`, 'T = np.eye(3)[labels]', 'the target vector: 1 for the true class, 0 elsewhere', 'target vector: true class-ku 1, matha idathula 0'],
  ['#c9403a', R`L = -\sum_j t_j \ln y_j`, 'loss = -np.sum(t * np.log(y))', 'cross-entropy: −ln of the probability of the true class', 'cross-entropy: true class probability-oda −ln'],
  ['#d97706', R`\nabla_z L = y - t`, 'g = y - t', 'the error signal of every output unit', 'ovvoru output unit-oda error signal'],
  ['#2e44b8', R`\nabla_W L = (y - t)\,x^{T}`, 'np.outer(g, x)', 'outer product: entry (j, i) = (y_j − t_j) x_i', 'outer product: entry (j, i) = (y_j − t_j) x_i'],
  ['#0f766e', R`W \leftarrow W - \eta\,(y - t)\,x^{T}`, 'W = W - eta * np.outer(g, x)', 'the matrix-form delta rule (gradient descent step)', 'matrix-form delta rule (gradient descent step)'],
  ['#6d4bc2', R`b \leftarrow b - \eta\,(y - t)`, 'b = b - eta * g', 'the bias is a weight whose input is always 1', 'bias = input eppovum 1 aana oru weight'],
  ['#c9403a', R`\hat c = \arg\max_j z_j`, 'np.argmax(X @ W.T + b, axis=1)', 'predicted class = unit with the biggest score', 'predicted class = periya score unit'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of the single-layer network is one line of numpy', b: `
    <p>${L2s('Before we trace the code, match each formula with the numpy line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha kandupidikura numpy line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Shapes are the safety check.</b> W is (k, n), x is (n,), so <code>W @ x</code> is (k,). <code>np.outer(g, x)</code> is (k, n): exactly the shape of W, so it can be subtracted from W. For a whole table X of shape (N, n) the scores are <code>X @ W.T + b</code>, shape (N, k).', '<b>Shapes dhaan safety check.</b> W (k, n), x (n,), so <code>W @ x</code> (k,). <code>np.outer(g, x)</code> (k, n): sariyaa W-oda shape, so W-la irundhu subtract pannalaam. Full table X (N, n)-ku scores <code>X @ W.T + b</code>, shape (N, k).')}</div>`,
  help: { say: 'Each formula maps to one numpy line: matrix product for the scores, exp and divide for softmax, eye for one-hot, outer for the gradient, and a subtraction for the update.',
    symbols: [['<code>W @ x</code>', 'matrix times vector: the k scores', '(3, 2) @ (2,) → (3,)'], ['<code>np.outer(g, x)</code>', 'the k × n matrix of products g_j x_i', '(3,) and (2,) → (3, 2)'], ['<code>np.eye(3)[labels]</code>', 'rows of the identity matrix picked by the labels: one-hot rows', 'label 2 → [0, 0, 1]']],
    steps: [['Scores:', R`z = Wx + b \to \texttt{W @ x + b}`], ['Probabilities:', R`y = \text{softmax}(z) \to \texttt{e / e.sum()}`], ['Error signal:', R`y - t \to \texttt{g = y - t}`], ['Update:', R`W - \eta (y - t)x^T \to \texttt{W - eta * np.outer(g, x)}`]],
    answer: '@ ↔ Wx, exp/sum ↔ softmax, eye ↔ one-hot, outer ↔ (y − t)xᵀ, subtraction ↔ the update.',
    tg: { say: 'Ovvoru formula-vum oru numpy line: scores-ku matrix product, softmax-ku exp, divide, one-hot-ku eye, gradient-ku outer, update-ku oru subtraction.',
      steps: ['Scores:', 'Probabilities:', 'Error signal:', 'Update:'],
      answer: '@ ↔ Wx, exp/sum ↔ softmax, eye ↔ one-hot, outer ↔ (y − t)xᵀ, subtraction ↔ update.' } },
  check: { q: 'W has shape (3, 2) and x has shape (2,). What is the shape of <code>np.outer(y - t, x)</code>?', opts: ['(2, 3)', '(3, 2)', '(3,)'], ans: 1,
    why: 'outer(u, v) has len(u) rows and len(v) columns: (3, 2), the same shape as W, so the update W − η·outer(...) works.', hint: 'y − t has 3 entries, x has 2.',
    tg: { q: 'W shape (3, 2), x shape (2,). <code>np.outer(y - t, x)</code>-oda shape enna?', why: 'outer(u, v)-la len(u) rows, len(v) columns: (3, 2), W-oda adhe shape, so W − η·outer(...) update work aagum.', hint: 'y − t-la 3 entries, x-la 2.' } } };

/* the confusion matrix used on the evaluation slide and in the exam */
const CM = [[9, 1, 0], [1, 8, 1], [0, 2, 8]];
const CM_TABLE = `<table class="t mini"><tr><th>${L2s('true ↓ / predicted →', 'true ↓ / predicted →')}</th>${CLS.map(c => `<th>${c}</th>`).join('')}<th>${L2s('total', 'mottham')}</th><th>recall</th></tr>${CM.map((r, i) => `<tr><th>${CLS[i]}</th>${r.map((v, j) => `<td style="${i === j ? 'background:#dcfce7;font-weight:700' : v ? 'background:#fee2e2' : ''}">${v}</td>`).join('')}<td>${sum(r)}</td><td>${r[i]}/${sum(r)} = ${g(r[i] / sum(r), 3)}</td></tr>`).join('')}<tr><th>precision</th>${CLS.map((c, j) => { const cs = sum(CM.map(r => r[j])); return `<td>${CM[j][j]}/${cs} = ${g(CM[j][j] / cs, 3)}</td>`; }).join('')}<td colspan="2"><b>accuracy 25/30 = 0.833</b></td></tr></table>`;

/* the Unit IV recap table */
const RECAP = [
  ['32', 'The artificial neuron', 'Pazhaya neuron', R`y = f\!\left(\textstyle\sum_i w_i x_i + b\right)`, 'weighted sum + bias, then an activation', 'weighted sum + bias, appuram activation'],
  ['33', 'Activation functions', 'Activation functions', R`\text{step},\ \sigma(z) = \tfrac{1}{1+e^{-z}},\ \tanh,\ \text{ReLU},\ \text{softmax}`, 'decide the output shape; softmax for k classes', 'output shape-a decide pannum; k classes-ku softmax'],
  ['34', 'Network topology', 'Network topology', R`\text{input} \to \text{layer(s)} \to \text{output}`, 'single-layer vs multi-layer, feed-forward vs recurrent', 'single-layer vs multi-layer, feed-forward vs recurrent'],
  ['35', 'The perceptron', 'Perceptron', R`y = \text{step}(w \cdot x + b),\ \Delta w = \eta (t - y) x`, 'learns any linearly separable 2-class problem', 'linearly separable 2-class problem ellam kathukkum'],
  ['36', 'Hebbian learning', 'Hebbian learning', R`\Delta w_i = \eta\, x_i\, y`, '"fire together, wire together": no target needed', '"serndhu fire aanaa serndhu wire aagum": target thevai illa'],
  ['37', 'Perceptron and delta rules', 'Perceptron, delta rules', R`\Delta w_i = \eta\,(t - y)\,x_i,\ \ y = w \cdot x + b`, 'gradient descent on ½(t − y)² (LMS, Widrow–Hoff)', '½(t − y)² mela gradient descent (LMS, Widrow–Hoff)'],
  ['38', 'Single-layer network', 'Single-layer network', R`y = f(Wx + b),\ \Delta W = \eta\,(t - y)\,x^{T}`, 'k output units; softmax + cross-entropy; linear borders', 'k output units; softmax + cross-entropy; straight borders'],
];
const RECAP_TABLE = `<table class="t mini"><tr><th>Topic</th><th>${L2s('Idea', 'Idea')}</th><th>${L2s('Key formula', 'Mukkiya formula')}</th><th>${L2s('Remember', 'Nyabagam vechukko')}</th></tr>${RECAP.map(([n, en, tg, f, r1, r2]) => `<tr${n === '38' ? ' style="background:#ecfdf5"' : ''}><td><b>${n}</b></td><td>${L2s(en, tg)}</td><td>${tex(f, false)}</td><td>${L2s(r1, r2)}</td></tr>`).join('')}</table>`;

const SLIDES = [
  { k: 'The problem', t: 'From one neuron to a layer of k neurons', b: `
    <p class="big">Topics 32–37 trained <b>one</b> neuron: ${T(R`y = f(w \cdot x + b)`)}. It answers one question. For <b>k classes</b> we place <b>k neurons side by side</b>. Every neuron sees the <b>whole input</b>; each has its own weight row. That is one layer of weights, so we call it a <b>single-layer network</b>.</p>
    <div class="fbox">${tex(R`\underbrace{z}_{k \times 1} = \underbrace{W}_{k \times n}\ \underbrace{x}_{n \times 1} + \underbrace{b}_{k \times 1},\qquad y = f(z),\qquad \hat c = \arg\max_j\, y_j`)}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Input vector x</b>The n numbers that describe one example (here n = 2: weight, colour).</div>
      <div><b>Output unit</b>One neuron of the layer; one per class (here k = 3: lemon, guava, mango).</div>
      <div><b>Weight matrix W</b>k rows × n columns. Row j holds the weights of output unit j.</div>
      <div><b>Bias vector b</b>One bias per output unit (k numbers).</div>
      <div><b>Net input z = Wx + b</b>The k scores before the activation.</div>
      <div><b>One-hot target t</b>A k-vector with 1 for the true class and 0 elsewhere.</div>
      <div><b>Softmax</b>Turns the k scores into k probabilities that add up to 1.</div>
      <div><b>Cross-entropy</b>The loss −ln(probability given to the true class).</div>
      <div><b>Decision region / boundary</b>The part of input space given to one class, and the line between two such parts.</div>
      <div><b>Confusion matrix</b>A k × k count table: true class (row) vs predicted class (column).</div>
    </div>
    <div class="remember"><b>Why "single-layer"?</b> We count layers of <b>weights</b>. The inputs only pass numbers on; the only weights are in W. Unit V (Topics 39–45) adds hidden layers between x and y.</div>`,
    tb: `
    <p class="big">Topics 32–37 <b>oru</b> neuron-a train pannuchu: ${T(R`y = f(w \cdot x + b)`)}. Adhu oru question-ku answer pannum. <b>k classes</b>-ku <b>k neurons pakkam pakkamaa</b> vekkurom. Ovvoru neuron-um <b>full input</b>-a paakkum; ovvonnukkum thani weight row. Idhu weights-oda oru layer, so <b>single-layer network</b> nu solrom.</p>
    <div class="fbox">${tex(R`\underbrace{z}_{k \times 1} = \underbrace{W}_{k \times n}\ \underbrace{x}_{n \times 1} + \underbrace{b}_{k \times 1},\qquad y = f(z),\qquad \hat c = \arg\max_j\, y_j`)}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi ovvonnaiyum thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Input vector x</b>Oru example-a describe panra n numbers (inga n = 2: weight, colour).</div>
      <div><b>Output unit</b>Layer-la oru neuron; class-ku onnu (inga k = 3: lemon, guava, mango).</div>
      <div><b>Weight matrix W</b>k rows × n columns. Row j = output unit j-oda weights.</div>
      <div><b>Bias vector b</b>Output unit-ku oru bias (k numbers).</div>
      <div><b>Net input z = Wx + b</b>Activation-ku munnaadi k scores.</div>
      <div><b>One-hot target t</b>True class-ku 1, matha idathula 0 irukura k-vector.</div>
      <div><b>Softmax</b>k scores-a, add panna 1 varura k probabilities-aa maatthum.</div>
      <div><b>Cross-entropy</b>Loss = −ln(true class-ku kudutha probability).</div>
      <div><b>Decision region / boundary</b>Input space-la oru class-ku kudutha pakudhi, rendu pakudhigal naduvula irukura line.</div>
      <div><b>Confusion matrix</b>k × k count table: true class (row) vs predicted class (column).</div>
    </div>
    <div class="remember"><b>Yen "single-layer"?</b> Naama <b>weights</b> layers-a dhaan ennurom. Inputs numbers-a anuppum, avlo dhaan; weights W-la mattum dhaan. Unit V (Topics 39–45) x-kkum y-kkum naduvula hidden layers serkkum.</div>`,
    help: { say: 'A single-layer network is k neurons that share the same input. Writing their weight rows one under another gives the matrix W, and all k weighted sums become one matrix-vector product.',
      words: [['Input vector', 'the n numbers that describe one example'], ['Output unit', 'one neuron of the layer, one per class'], ['Weight matrix', 'k rows × n columns; row j = weights of output unit j'], ['Bias vector', 'one bias per output unit'], ['Net input', 'the k scores before the activation, z = Wx + b']],
      formula: [[R`z = Wx + b,\quad y = f(z)`, 'All k neurons of the layer computed in one matrix-vector product.']],
      symbols: [[T('n'), 'number of inputs (features)', '2 (weight, colour)'], [T('k'), 'number of output units = number of classes', '3 (lemon, guava, mango)'], [T('W'), 'weight matrix, k × n', R`3 \times 2`], [T('b'), 'bias vector, k × 1', R`3 \times 1`]],
      steps: [['One neuron per class: row j of W is neuron j.', R`z_j = w_{j1}x_1 + w_{j2}x_2 + b_j`], ['Stack the three equations:', R`\begin{bmatrix} z_1\\z_2\\z_3 \end{bmatrix} = \begin{bmatrix} w_{11} & w_{12}\\ w_{21} & w_{22}\\ w_{31} & w_{32}\end{bmatrix}\begin{bmatrix} x_1\\x_2\end{bmatrix} + \begin{bmatrix} b_1\\b_2\\b_3\end{bmatrix}`], ['Count the weights:', R`k \times n + k = 3 \times 2 + 3 = 9 \text{ numbers to learn}`], ['Decide the class:', R`\hat c = \arg\max_j z_j`]],
      answer: 'A layer of k = 3 neurons on n = 2 inputs: W is 3 × 2, b has 3 entries, 9 numbers to learn.',
      tg: { say: 'Single-layer network = ore input-a share panra k neurons. Avanga weight rows-a onnu keezha onnaa ezhudhunaa matrix W; k weighted sums-um oru matrix-vector product aagidum.',
        steps: ['Class-ku oru neuron: W-oda row j = neuron j.', 'Moonu equations-ayum adukkunga:', 'Weights-a ennunga:', 'Class decide pannunga:'],
        answer: 'n = 2 inputs mela k = 3 neurons layer: W 3 × 2, b-la 3 entries, kathukka 9 numbers.' } },
    check: { q: 'A digit reader takes 784 pixel values and has 10 output units (digits 0–9). How many numbers (weights + biases) does the single layer learn?', opts: ['794', '7840', '7850'], ans: 2,
      why: 'W is 10 × 784 = 7840 weights, plus 10 biases = 7850.', hint: 'k × n weights + k biases.',
      tg: { q: 'Oru digit reader 784 pixel values eduthu 10 output units (digits 0–9) vechirukku. Single layer evlo numbers (weights + biases) kathukkum?', why: 'W = 10 × 784 = 7840 weights, kooda 10 biases = 7850.', hint: 'k × n weights + k biases.' } } },

  { k: 'New word', t: 'The weight matrix: k neurons in one product', b: `
    ${wordBox('Weight matrix W', 'A table of weights with <b>one row per output neuron</b> and <b>one column per input</b>. Multiplying it with the input vector gives all the scores at once.', `${T(R`W \in \mathbb{R}^{k \times n}`)}, ${T(R`z_j = \sum_{i=1}^{n} w_{ji}\,x_i + b_j`)}, i.e. ${T(R`z = Wx + b`)}. Entry ${T(R`w_{ji}`)} connects input ${T('i')} to output ${T('j')}.`, 'Every layer of every neural network (Unit V, deep learning) is this same product followed by an activation. GPUs are fast because they are built for matrix products.', { plain: '<b>Output neuron-ku oru row</b>, <b>input-ku oru column</b> irukura weights table. Adha input vector-oda multiply panna ella scores-um ore thadava varum.', ml: 'Ella neural network-oda ovvoru layer-um (Unit V, deep learning) idhe product, appuram oru activation. GPUs matrix products-kkaaga kattinadhu, adhanaala fast.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. A 200 g green fruit, x = (2, 0), goes through the trained machine. Each step multiplies <b>one row</b> of W with x and adds the bias: one neuron at a time, then softmax and the decision.', '<b>Play</b> illa <b>Next step</b> press pannunga. 200 g green pazham, x = (2, 0), trained machine vazhiyaa poagudhu. Ovvoru step-um W-oda <b>oru row</b>-a x-oda multiply panni bias add pannum: oru neuron oru neram, appuram softmax, decision.')}</p>
    <div class="anim" data-anim="forward"></div>`,
    help: { say: 'Row j of W times x, plus b_j, is the weighted sum of neuron j. Doing it for every row is the matrix-vector product Wx + b.',
      words: [['Matrix-vector product', 'each output entry = one row of the matrix dotted with the vector'], ['Weight w_ji', 'the weight from input i to output unit j']],
      formula: [[R`z_j = \sum_{i=1}^{n} w_{ji} x_i + b_j`, 'Row j of W dotted with x, plus bias j: the score of output unit j.']],
      symbols: [[T('w_{ji}'), 'the weight from input i to output unit j', R`w_{31} = 2`], [T('x'), 'input vector of one example', R`(2, 0)`], [T('z'), 'vector of the k scores (net inputs)', R`(-1, 3, 0)`]],
      steps: [['Row 1 (lemon):', R`(-2)(2) + (3)(0) + 3 = -1`], ['Row 2 (guava):', R`(0)(2) + (-4)(0) + 3 = 3`], ['Row 3 (mango):', R`(2)(2) + (2)(0) - 4 = 0`], ['All together:', R`z = Wx + b = (-1,\ 3,\ 0)^T`]],
      answer: 'z = (−1, 3, 0): the guava unit has the biggest score.',
      tg: { say: 'W-oda row j × x, kooda b_j = neuron j-oda weighted sum. Ovvoru row-kkum pannaa adhu dhaan matrix-vector product Wx + b.',
        steps: ['Row 1 (lemon):', 'Row 2 (guava):', 'Row 3 (mango):', 'Ellam serthu:'],
        answer: 'z = (−1, 3, 0): guava unit-ku periya score.' } } },

  { k: 'Worked example', t: 'Forward pass by hand: scores, probabilities, decision', b: `
    <p>The trained machine has ${T(`W = ${matT(WT)},\\ b = ${vecT(BT)}`)}. Take a <b>200 g green</b> fruit, ${T(R`x = (2,\ 0)^T`)}.</p>
    <table class="t mini"><tr><th>unit j</th><th>row ${T('w_j')}</th><th>${T(R`w_j \cdot x + b_j`)}</th><th>${T('z_j')}</th><th>${T('e^{z_j}')}</th><th>${T(R`y_j = e^{z_j}/\sum`)}</th></tr>
      <tr><td>1 Lemon</td><td>(−2, 3)</td><td>−4 + 0 + 3</td><td>−1</td><td>0.3679</td><td>0.0171</td></tr>
      <tr style="background:#dcfce7"><td>2 Guava</td><td>(0, −4)</td><td>0 + 0 + 3</td><td><b>3</b></td><td>20.0855</td><td><b>0.9362</b></td></tr>
      <tr><td>3 Mango</td><td>(2, 2)</td><td>4 + 0 − 4</td><td>0</td><td>1.0000</td><td>0.0466</td></tr>
      <tr><td colspan="4"></td><td>${T(R`\sum = 21.4534`)}</td><td>1.0000</td></tr></table>
    <ul class="pts">
      <li>The decision only needs the biggest score: ${T(R`\arg\max(-1, 3, 0) = 2`)} → <b>Guava</b>.</li>
      <li>Softmax keeps the order of the scores, so it never changes the decision. It adds <b>how sure</b> the network is: 93.6% guava.</li>
      <li>The colour column of W did nothing here, because ${T('x_2 = 0')}: every term ${T(R`w_{j2} x_2 = 0`)}.</li>
    </ul>
    <div class="remember"><b>Exam tip:</b> write W, x and b, then one line per row (the dot product), then the exp column, the sum and the probabilities. Check that the probabilities add up to 1.</div>`,
    tb: `
    <p>Trained machine-la ${T(`W = ${matT(WT)},\\ b = ${vecT(BT)}`)}. Oru <b>200 g green</b> pazham edunga, ${T(R`x = (2,\ 0)^T`)}.</p>
    <table class="t mini"><tr><th>unit j</th><th>row ${T('w_j')}</th><th>${T(R`w_j \cdot x + b_j`)}</th><th>${T('z_j')}</th><th>${T('e^{z_j}')}</th><th>${T(R`y_j = e^{z_j}/\sum`)}</th></tr>
      <tr><td>1 Lemon</td><td>(−2, 3)</td><td>−4 + 0 + 3</td><td>−1</td><td>0.3679</td><td>0.0171</td></tr>
      <tr style="background:#dcfce7"><td>2 Guava</td><td>(0, −4)</td><td>0 + 0 + 3</td><td><b>3</b></td><td>20.0855</td><td><b>0.9362</b></td></tr>
      <tr><td>3 Mango</td><td>(2, 2)</td><td>4 + 0 − 4</td><td>0</td><td>1.0000</td><td>0.0466</td></tr>
      <tr><td colspan="4"></td><td>${T(R`\sum = 21.4534`)}</td><td>1.0000</td></tr></table>
    <ul class="pts">
      <li>Decision-ku periya score podhum: ${T(R`\arg\max(-1, 3, 0) = 2`)} → <b>Guava</b>.</li>
      <li>Softmax scores order-a maatthaadhu, so decision maaraadhu. Network <b>evlo sure</b>-nu adhu kooduthala sollum: 93.6% guava.</li>
      <li>Inga W-oda colour column edhuvum pannala, yenna ${T('x_2 = 0')}: ovvoru term ${T(R`w_{j2} x_2 = 0`)}.</li>
    </ul>
    <div class="remember"><b>Exam tip:</b> W, x, b ezhudhunga, appuram row-ku oru line (dot product), appuram exp column, sum, probabilities. Probabilities add panna 1 varudhaa nu check pannunga.</div>`,
    help: { say: 'Multiply each row of W with x and add its bias to get the scores; exponentiate, add, divide to get the probabilities; the biggest one is the class.',
      symbols: [[T('z_j'), 'score of output unit j', R`(-1, 3, 0)`], [T('y_j'), 'softmax probability of class j', R`(0.0171, 0.9362, 0.0466)`], [T(R`\hat c`), 'predicted class', 'Guava']],
      steps: [['Scores:', R`z = (-1,\ 3,\ 0)`], ['Exponentials:', R`e^{-1} = 0.3679,\ e^{3} = 20.0855,\ e^{0} = 1`], ['Sum:', R`0.3679 + 20.0855 + 1 = 21.4534`], ['Divide:', R`y = (0.0171,\ 0.9362,\ 0.0466)`], ['Decision and loss if the fruit really is a guava:', R`\hat c = \text{Guava},\quad L = -\ln 0.9362 = 0.0659`]],
      answer: 'Guava with probability 0.936; if it is a guava the cross-entropy loss is only 0.066.',
      tg: { say: 'W-oda ovvoru row-ayum x-oda multiply panni bias add panna scores; exp eduthu, add panni, divide panna probabilities; periyadhu dhaan class.',
        steps: ['Scores:', 'Exponentials:', 'Sum:', 'Divide:', 'Decision, pazham nijamaave guava-na loss:'],
        answer: 'Guava, probability 0.936; guava-na cross-entropy loss 0.066 dhaan.' } },
    check: { q: 'With the same W and b, a 300 g yellow fruit has x = (3, 1). What are the three scores?', opts: ['(0, −1, 4)', '(4, −1, 0)', '(−6, 3, 6)'], ans: 0,
      why: 'Lemon −6 + 3 + 3 = 0, guava 0 − 4 + 3 = −1, mango 6 + 2 − 4 = 4 → mango wins.', hint: 'Row · x + bias, for each of the three rows.',
      tg: { q: 'Adhe W, b-la 300 g yellow pazham x = (3, 1). Moonu scores enna?', why: 'Lemon −6 + 3 + 3 = 0, guava 0 − 4 + 3 = −1, mango 6 + 2 − 4 = 4 → mango jeyikkum.', hint: 'Ovvoru row-kkum row · x + bias.' } } },

  { k: 'Step 1 of the theory', t: 'The delta rule for every output unit = one matrix update', b: `
    <p>In Topic 37 one linear neuron learned with ${T(R`\Delta w_i = \eta\,(t - y)\,x_i`)}. Now there are k neurons, each with its own target ${T('t_j')} and output ${T('y_j')}. Apply the same rule to every neuron and collect the changes in a matrix:</p>
    <div class="fbox">${tex(R`\Delta w_{ji} = \eta\,(t_j - y_j)\,x_i \quad\Longleftrightarrow\quad \Delta W = \eta\,(t - y)\,x^{T},\qquad \Delta b = \eta\,(t - y)`)}</div>
    <p><b>Example</b> (linear outputs ${T('y = Wx + b')}): ${T(`W = ${matT(WD)},\\ b = 0,\\ \\eta = 0.1`)}, a guava ${T(R`x = (2, 0)^T`)} with ${T(R`t = (0, 1, 0)^T`)}.</p>
    <div class="fbox">${tex(`y = ${vecT(DL.y)},\\ t - y = ${vecT(DL.e)},\\ \\Delta W = 0.1 ${vecT(DL.e)} ${rowT(GUAVA)} = ${matT(DL.D)}`)}</div>
    <p>New ${T(`W = ${matT(DL.W2)},\\ b = ${vecT(DL.b2)}`)} and the new outputs ${T(`y = ${rowT(DL.y2)}`)}: every error is <b>halved</b> (sum of squared errors ${DL.sse} → ${DL.sse2}).</p>`,
    tb: `
    <p>Topic 37-la oru linear neuron ${T(R`\Delta w_i = \eta\,(t - y)\,x_i`)} vechu kathukichu. Ippo k neurons, ovvonnukkum thani target ${T('t_j')}, output ${T('y_j')}. Adhe rule-a ovvoru neuron-kkum apply panni, maatrangalai oru matrix-la collect pannunga:</p>
    <div class="fbox">${tex(R`\Delta w_{ji} = \eta\,(t_j - y_j)\,x_i \quad\Longleftrightarrow\quad \Delta W = \eta\,(t - y)\,x^{T},\qquad \Delta b = \eta\,(t - y)`)}</div>
    <p><b>Udhaaranam</b> (linear outputs ${T('y = Wx + b')}): ${T(`W = ${matT(WD)},\\ b = 0,\\ \\eta = 0.1`)}, oru guava ${T(R`x = (2, 0)^T`)}, ${T(R`t = (0, 1, 0)^T`)}.</p>
    <div class="fbox">${tex(`y = ${vecT(DL.y)},\\ t - y = ${vecT(DL.e)},\\ \\Delta W = 0.1 ${vecT(DL.e)} ${rowT(GUAVA)} = ${matT(DL.D)}`)}</div>
    <p>Pudhu ${T(`W = ${matT(DL.W2)},\\ b = ${vecT(DL.b2)}`)}, pudhu outputs ${T(`y = ${rowT(DL.y2)}`)}: ovvoru error-um <b>paadhi</b> aagudhu (squared errors sum ${DL.sse} → ${DL.sse2}).</p>`,
    derive: { title: 'Derive ΔW = η (t − y) xᵀ from the per-unit delta rule', steps: [
      ['Error of the whole layer for one example (linear outputs):', R`E = \tfrac12 \sum_{j=1}^{k} (t_j - y_j)^2,\qquad y_j = \sum_i w_{ji}x_i + b_j`],
      ['Only output j depends on the weight w_ji, so one term of the sum survives:', R`\frac{\partial E}{\partial w_{ji}} = -(t_j - y_j)\,\frac{\partial y_j}{\partial w_{ji}} = -(t_j - y_j)\,x_i`],
      ['Gradient descent (Topic 37): step against the gradient.', R`\Delta w_{ji} = -\eta \frac{\partial E}{\partial w_{ji}} = \eta\,(t_j - y_j)\,x_i`],
      ['Entry (j, i) of the outer product of a column and a row is exactly that product:', R`\big[(t - y)\,x^T\big]_{ji} = (t_j - y_j)\,x_i`],
      ['So all k × n changes are one matrix; the bias has input 1:', R`\Delta W = \eta\,(t - y)\,x^T,\qquad \Delta b = \eta\,(t - y)`],
    ], tg: { title: 'Per-unit delta rule-la irundhu ΔW = η (t − y) xᵀ derive pannalaam', steps: [
      'Oru example-ku full layer error (linear outputs):',
      'w_ji weight-a output j mattum dhaan depend pannum, so sum-la oru term mattum nikkum:',
      'Gradient descent (Topic 37): gradient-ku ethir dhisaiyila step.',
      'Oru column, oru row-oda outer product-la entry (j, i) sariyaa andha product dhaan:',
      'So ella k × n maatrangalum oru matrix; bias-oda input 1:'] } },
    help: { say: 'Each output unit runs its own Topic 37 delta rule. Unit j changes row j of W by η (t_j − y_j) times the input. Stacking the rows gives the outer product (t − y)xᵀ.',
      words: [['Outer product', 'column times row: a matrix whose (j, i) entry is u_j v_i'], ['Error vector', 't − y: one error per output unit'], ['Linear output', 'y = Wx + b with no squashing activation']],
      formula: [[R`\Delta W = \eta\,(t - y)\,x^T`, 'Each output unit uses the delta rule; together they form one outer-product update.'], [R`\Delta b = \eta\,(t - y)`, 'The bias is a weight on a constant input of 1.']],
      symbols: [[T(R`\eta`), 'learning rate (step size)', '0.1'], [T('t - y'), 'error vector: one error per output unit', R`(-2,\ 1,\ -2)`], [T('x^T'), 'the input written as a row', R`(2,\ 0)`]],
      steps: [['Outputs with the old W:', R`y = Wx = (2,\ 0,\ 2)`], ['Errors:', R`t - y = (0-2,\ 1-0,\ 0-2) = (-2,\ 1,\ -2)`], ['Outer product times η:', R`0.1\begin{bmatrix}-2\\1\\-2\end{bmatrix}\begin{bmatrix}2 & 0\end{bmatrix} = \begin{bmatrix}-0.4 & 0\\0.2 & 0\\-0.4 & 0\end{bmatrix}`], ['New W and b:', R`W' = \begin{bmatrix}0.6 & 0\\0.2 & 1\\0.6 & 1\end{bmatrix},\ b' = (-0.2,\ 0.1,\ -0.2)`], ['New outputs: each error is halved, because the factor is 1 − η(‖x‖² + 1) = 1 − 0.1·5 = 0.5:', R`y' = (1,\ 0.5,\ 1),\ \ \text{SSE}: 9 \to 2.25`]],
      answer: 'ΔW = [[−0.4, 0], [0.2, 0], [−0.4, 0]]; the colour column does not change because x₂ = 0; all errors are halved.',
      tg: { say: 'Ovvoru output unit-um thannoda Topic 37 delta rule-a run pannum. Unit j W-oda row j-a η (t_j − y_j) × input alavukku maatthum. Rows-a adukkunaa outer product (t − y)xᵀ.',
        steps: ['Pazhaya W-oda outputs:', 'Errors:', 'Outer product × η:', 'Pudhu W, b:', 'Pudhu outputs: ovvoru error-um paadhi, yenna factor 1 − η(‖x‖² + 1) = 1 − 0.1·5 = 0.5:'],
        answer: 'ΔW = [[−0.4, 0], [0.2, 0], [−0.4, 0]]; x₂ = 0 adhanaala colour column maaraadhu; ella errors-um paadhi.' } },
    check: { q: 'In ΔW = η (t − y) xᵀ, why did the second column of ΔW stay 0 in the example?', opts: [['Because x₂ = 0 for that fruit', 'Andha pazhathukku x₂ = 0'], ['Because η is small', 'η chinnadhu'], ['Because the guava unit was correct', 'Guava unit correct-aa irundhuchu']], ans: 0,
      why: 'Column i of ΔW is η (t − y) x_i. An input that is 0 cannot be blamed for the error, so its weights do not move.', hint: 'Look at entry (j, 2) = η (t_j − y_j) x₂.',
      tg: { q: 'ΔW = η (t − y) xᵀ-la, udhaaranathula ΔW-oda second column yen 0-vaave irundhuchu?', why: 'ΔW-oda column i = η (t − y) x_i. 0 aana input-a error-ku kaaranam sollamudiyaadhu, so adhoda weights nagaraadhu.', hint: 'Entry (j, 2) = η (t_j − y_j) x₂ paarunga.' } } },

  { k: 'New word', t: 'One-hot targets and softmax outputs', b: `
    ${wordBox('One-hot target and softmax', 'The <b>target</b> says the right bin with a 1 in its place and 0 elsewhere: lemon = (1, 0, 0). <b>Softmax</b> turns the network\'s scores into "how sure" numbers between 0 and 1 that add up to 1, so they can be compared with the target.', `${T(R`t = e_c = (0,\ldots,1,\ldots,0)`)}, ${T(R`y_j = \dfrac{e^{z_j}}{\sum_{l=1}^{k} e^{z_l}}`)}, ${T(R`0 < y_j < 1,\ \sum_j y_j = 1`)}.`, 'Never code the classes as 1, 2, 3 in one output: that says mango is "bigger" than guava. One-hot targets give every class its own output unit, and softmax gives a proper probability for each.', { plain: '<b>Target</b> sariyaana bin-a adhoda idathula 1, matha idathula 0 vechu sollum: lemon = (1, 0, 0). <b>Softmax</b> network-oda scores-a 0-kkum 1-kkum naduvula, add panna 1 varura "evlo sure" numbers-aa maatthum; appo target-oda compare pannalaam.', ml: 'Classes-a oru output-la 1, 2, 3 nu code pannaadheenga: adhu mango guava-va vida "periyadhu" nu sollum. One-hot targets ovvoru class-kkum thani output unit kudukkum; softmax ovvonnukkum sariyaana probability kudukkum.' })}
    <table class="t mini"><tr><th>${L2s('fruit', 'pazham')}</th><th>${L2s('label c', 'label c')}</th><th>${L2s('one-hot t', 'one-hot t')}</th><th>${L2s('wrong coding (one number)', 'thappaana coding (oru number)')}</th></tr>
      <tr><td style="color:${COL[0]}"><b>Lemon</b></td><td>0</td><td>(1, 0, 0)</td><td>1</td></tr><tr><td style="color:${COL[1]}"><b>Guava</b></td><td>1</td><td>(0, 1, 0)</td><td>2</td></tr><tr><td style="color:${COL[2]}"><b>Mango</b></td><td>2</td><td>(0, 0, 1)</td><td>3</td></tr></table>
    <p>${L2s(`Softmax of the scores z = (2, 1, 0.1): ${T(R`e^2 = 7.389,\ e^1 = 2.718,\ e^{0.1} = 1.105,\ \sum = 11.212`)} → ${T(R`y = (0.659,\ 0.242,\ 0.099)`)}. Adding the same number to every score changes nothing: ${T(R`\text{softmax}(z + c) = \text{softmax}(z)`)}. That is why code subtracts ${T(R`\max z`)} first.`, `z = (2, 1, 0.1) scores-oda softmax: ${T(R`e^2 = 7.389,\ e^1 = 2.718,\ e^{0.1} = 1.105,\ \sum = 11.212`)} → ${T(R`y = (0.659,\ 0.242,\ 0.099)`)}. Ella scores-kkum ore number add pannaa edhuvum maaraadhu: ${T(R`\text{softmax}(z + c) = \text{softmax}(z)`)}. Adhanaala code modhalla ${T(R`\max z`)}-a kazhikkum.`)}</p>`,
    help: { say: 'The target is a one-hot vector. Softmax makes the outputs positive and sum to 1 so they can be read as probabilities and compared with the target.',
      words: [['One-hot vector', 'all zeros except a single 1 at the true class'], ['Softmax', 'exponentiate each score and divide by the sum of the exponentials'], ['Probability vector', 'non-negative numbers that add up to 1']],
      formula: [[R`y_j = \frac{e^{z_j}}{\sum_{l} e^{z_l}}`, 'Softmax: positive outputs that add up to 1; the biggest score gets the biggest probability.'], [R`\text{softmax}(z - \max z) = \text{softmax}(z)`, 'Shifting all scores by the same number does not change softmax (used to avoid overflow).']],
      symbols: [[T('t'), 'one-hot target vector', '(0, 0, 1) for a mango'], [T('y'), 'softmax output vector', '(0.659, 0.242, 0.099)'], [T('e^{z_j}'), 'exponential of score j (always positive)', R`e^2 = 7.389`]],
      steps: [['Exponentials of z = (2, 1, 0.1):', R`7.389,\ 2.718,\ 1.105`], ['Sum:', R`11.212`], ['Divide:', R`y = (0.659,\ 0.242,\ 0.099)`], ['Check:', R`0.659 + 0.242 + 0.099 = 1`], ['Shift by the max (z − 2 = (0, −1, −1.9)) gives the same y:', R`\tfrac{1}{1 + 0.368 + 0.150} = 0.659`]],
      answer: 'softmax(2, 1, 0.1) = (0.659, 0.242, 0.099); one-hot target of class 2 of 3 = (0, 0, 1).',
      tg: { say: 'Target oru one-hot vector. Softmax outputs-a positive-aa, add panna 1 varra maadhiri pannum; appo avangala probabilities-aa padichu target-oda compare pannalaam.',
        steps: ['z = (2, 1, 0.1)-oda exponentials:', 'Sum:', 'Divide:', 'Check:', 'Max-aal shift (z − 2 = (0, −1, −1.9)) panninaalum adhe y:'],
        answer: 'softmax(2, 1, 0.1) = (0.659, 0.242, 0.099); 3-la class 2-oda one-hot target = (0, 0, 1).' } },
    check: { q: 'Scores z = (5, 5, 5). What does softmax give?', opts: ['(5, 5, 5)', '(1/3, 1/3, 1/3)', '(1, 0, 0)'], ans: 1,
      why: 'Equal scores give equal exponentials, so each gets 1/3. This is also what an untrained network with W = 0, b = 0 outputs.', hint: 'Softmax only cares about the differences between the scores.',
      tg: { q: 'Scores z = (5, 5, 5). Softmax enna kudukkum?', why: 'Equal scores-ku equal exponentials, so ovvonnukkum 1/3. W = 0, b = 0 untrained network-um idhaiye kudukkum.', hint: 'Softmax scores-kku naduvula irukura differences-a mattum dhaan paakkum.' } } },

  { k: 'Step 2 of the theory', t: 'Cross-entropy loss and the neat gradient (y − t) xᵀ', b: `
    <p>With softmax outputs we measure the error by <b>cross-entropy</b>: the surprise (Topic 1) of the true class.</p>
    <div class="fbox">${tex(R`L = -\sum_{j=1}^{k} t_j \ln y_j = -\ln y_c,\qquad \frac{\partial L}{\partial z} = y - t,\qquad \frac{\partial L}{\partial W} = (y - t)\,x^{T},\qquad \frac{\partial L}{\partial b} = y - t`)}</div>
    <p>The gradient-descent step ${T(R`W \leftarrow W - \eta (y - t)x^T = W + \eta (t - y)x^T`)} has <b>exactly the shape of the delta rule</b>. Only y is now the softmax output.</p>
    <p><b>Check it numerically</b> at ${T('W = 0, b = 0')}, mango ${T(R`x = (3, 1)`)}: nudge one weight by ${T(R`h = 0.001`)} up and down.</p>
    <table class="t mini"><tr><th>${T(R`w_{ji}`)}</th><th>${T(R`\frac{L(w + h) - L(w - h)}{2h}`)}</th><th>${T(R`(y_j - t_j)\,x_i`)}</th></tr>
      ${[[0, 0], [0, 1], [2, 0], [2, 1]].map(([j, i]) => `<tr><td>${T(`w_{${j + 1}${i + 1}}`)}</td><td>${f4(numG(W0, B0, MANGO, 2, j, i))}</td><td>(${g(U1.gv[j])})(${MANGO[i]}) = ${g(U1.G[j][i])}</td></tr>`).join('')}</table>
    <p class="stepinfo">Topic 41 compares this loss with MSE; Topic 42 uses the same chain rule through hidden layers.</p>`,
    tb: `
    <p>Softmax outputs-ku error-a <b>cross-entropy</b>-aal measure pannrom: true class-oda surprise (Topic 1).</p>
    <div class="fbox">${tex(R`L = -\sum_{j=1}^{k} t_j \ln y_j = -\ln y_c,\qquad \frac{\partial L}{\partial z} = y - t,\qquad \frac{\partial L}{\partial W} = (y - t)\,x^{T},\qquad \frac{\partial L}{\partial b} = y - t`)}</div>
    <p>Gradient-descent step ${T(R`W \leftarrow W - \eta (y - t)x^T = W + \eta (t - y)x^T`)} <b>sariyaa delta rule shape</b>. Ippo y mattum softmax output.</p>
    <p><b>Numbers vechu check pannunga</b>: ${T('W = 0, b = 0')}, mango ${T(R`x = (3, 1)`)}: oru weight-a ${T(R`h = 0.001`)} mela, keezha nagatthunga.</p>
    <table class="t mini"><tr><th>${T(R`w_{ji}`)}</th><th>${T(R`\frac{L(w + h) - L(w - h)}{2h}`)}</th><th>${T(R`(y_j - t_j)\,x_i`)}</th></tr>
      ${[[0, 0], [0, 1], [2, 0], [2, 1]].map(([j, i]) => `<tr><td>${T(`w_{${j + 1}${i + 1}}`)}</td><td>${f4(numG(W0, B0, MANGO, 2, j, i))}</td><td>(${g(U1.gv[j])})(${MANGO[i]}) = ${g(U1.G[j][i])}</td></tr>`).join('')}</table>
    <p class="stepinfo">Topic 41 indha loss-a MSE-oda compare pannum; Topic 42 adhe chain rule-a hidden layers vazhiyaa use pannum.</p>`,
    derive: { title: 'Derive ∂L/∂W = (y − t) xᵀ for softmax + cross-entropy', steps: [
      ['Write the loss with the softmax inside (use Σ t_j = 1):', R`L = -\sum_j t_j \ln \frac{e^{z_j}}{\sum_l e^{z_l}} = -\sum_j t_j z_j + \ln \sum_l e^{z_l}`],
      ['Differentiate with respect to one score z_j:', R`\frac{\partial L}{\partial z_j} = -t_j + \frac{e^{z_j}}{\sum_l e^{z_l}} = y_j - t_j`],
      ['The score depends on the weight linearly:', R`z_j = \sum_i w_{ji} x_i + b_j \;\Rightarrow\; \frac{\partial z_j}{\partial w_{ji}} = x_i,\ \frac{\partial z_j}{\partial b_j} = 1`],
      ['Chain rule (Topic 5):', R`\frac{\partial L}{\partial w_{ji}} = (y_j - t_j)\,x_i,\qquad \frac{\partial L}{\partial b_j} = y_j - t_j`],
      ['As matrices, and the gradient-descent step:', R`\nabla_W L = (y - t)\,x^T,\qquad W \leftarrow W + \eta\,(t - y)\,x^T`],
    ], tg: { title: 'Softmax + cross-entropy-ku ∂L/∂W = (y − t) xᵀ derive pannalaam', steps: [
      'Softmax-a ulla vechu loss ezhudhunga (Σ t_j = 1 use pannunga):',
      'Oru score z_j-oda differentiate pannunga:',
      'Score weight-a linear-aa depend pannudhu:',
      'Chain rule (Topic 5):',
      'Matrices-aa, appuram gradient-descent step:'] } },
    help: { say: 'Cross-entropy punishes a small probability on the true class. Its gradient with respect to the scores is simply y − t, and with respect to W it is (y − t)xᵀ: the same form as the delta rule.',
      words: [['Cross-entropy', 'minus the log of the probability given to the true class'], ['Gradient', 'the vector of partial derivatives: the direction in which the loss grows fastest'], ['Numerical gradient', 'slope found by nudging a weight up and down by a small h']],
      formula: [[R`L = -\sum_j t_j \ln y_j`, 'Cross-entropy: with a one-hot target it is −ln of the true-class probability.'], [R`\nabla_W L = (y - t)\,x^T`, 'Softmax + cross-entropy: the error signal (y − t) times the input, as an outer product.']],
      symbols: [[T('L'), 'loss of one example', R`\ln 3 = 1.0986 \text{ at } W = 0`], [T('y - t'), 'error signal at the output (prediction minus target)', R`(\tfrac13,\ \tfrac13,\ -\tfrac23)`], [T('h'), 'small nudge used for the numerical check', '0.001']],
      steps: [['At W = 0, b = 0 every score is 0:', R`y = (\tfrac13,\ \tfrac13,\ \tfrac13),\ L = -\ln\tfrac13 = 1.0986`], ['Error signal for a mango (t = (0, 0, 1)):', R`y - t = (0.3333,\ 0.3333,\ -0.6667)`], ['Outer product with x = (3, 1):', R`(y - t)x^T = \begin{bmatrix}1 & 0.3333\\1 & 0.3333\\-2 & -0.6667\end{bmatrix}`], ['Numerical check of w₃₁: compute the loss at w₃₁ = +0.001 and at −0.001, divide the difference by 0.002:', R`\frac{L(+h) - L(-h)}{2h} = -2.0000 = (-\tfrac23)(3)\ \checkmark`]],
      answer: 'The analytic gradient (y − t)xᵀ and the numerical slopes agree to 4 decimals.',
      tg: { say: 'True class-ku chinna probability kudutha cross-entropy thandikkum. Scores-oda adhoda gradient y − t, W-oda (y − t)xᵀ: delta rule-oda adhe form.',
        steps: ['W = 0, b = 0-la ella scores-um 0:', 'Mango-ku error signal (t = (0, 0, 1)):', 'x = (3, 1)-oda outer product:', 'w₃₁ numerical check: w₃₁ = +0.001, −0.001-la loss kandupidichu, difference-a 0.002-aal divide pannunga:'],
        answer: 'Analytic gradient (y − t)xᵀ-um numerical slopes-um 4 decimals varaikkum match aagudhu.' } },
    check: { q: 'The true class gets probability y_c = 0.05. What is the cross-entropy loss?', opts: ['0.05', '2.996', '0.95'], ans: 1,
      why: 'L = −ln 0.05 = 2.996. A confident wrong answer gives a big loss; y_c = 0.9 would give only 0.105.', hint: 'L = −ln y_c (natural log).',
      tg: { q: 'True class-ku probability y_c = 0.05. Cross-entropy loss enna?', why: 'L = −ln 0.05 = 2.996. Confident-aana thappu answer-ku periya loss; y_c = 0.9-na 0.105 dhaan.', hint: 'L = −ln y_c (natural log).' } } },

  { k: 'Worked example', t: 'Two training updates by hand, every product', b: `
    <p>Start from ${T(R`W = 0_{3\times2},\ b = 0,\ \eta = 0.3`)}. Update 1 uses a <b>mango</b> ${T(R`x = (3, 1)`)}, update 2 a <b>lemon</b> ${T(R`x = (1, 1)`)}.</p>
    <table class="t mini"><tr><th></th><th>${L2s('Update 1: mango', 'Update 1: mango')}</th><th>${L2s('Update 2: lemon', 'Update 2: lemon')}</th></tr>
      <tr><td>${T('z = Wx + b')}</td><td>${T(rowT(U1.z))}</td><td>${T(rowT(U2.z))}</td></tr>
      <tr><td>${T('y = \\text{softmax}(z)')}</td><td>${T(rowT(U1.y))}</td><td>${T(rowT(U2.y))}</td></tr>
      <tr><td>${T('t')}</td><td>${T(rowT(U1.t))}</td><td>${T(rowT(U2.t))}</td></tr>
      <tr><td>${T('L = -\\ln y_c')}</td><td>${f4(U1.loss)}</td><td>${f4(U2.loss)}</td></tr>
      <tr><td>${T('y - t')}</td><td>${T(rowT(U1.gv))}</td><td>${T(rowT(U2.gv))}</td></tr>
      <tr><td>${T('(y - t)x^T')}</td><td>${T(matT(U1.G))}</td><td>${T(matT(U2.G))}</td></tr>
      <tr><td>${T('W_{new} = W - 0.3(y - t)x^T')}</td><td>${T(matT(U1.W2))}</td><td>${T(matT(U2.W2))}</td></tr>
      <tr><td>${T('b_{new} = b - 0.3(y - t)')}</td><td>${T(rowT(U1.b2))}</td><td>${T(rowT(U2.b2))}</td></tr>
      <tr><td>${L2s('loss on the same fruit after', 'adhe pazhathukku appuram loss')}</td><td>${f4(U1.loss2)}</td><td>${f4(U2.loss2)}</td></tr></table>
    <ul class="pts"><li>After update 1 the network has only seen a mango, so it calls the lemon a mango (${T(`y_3 = ${g(U2.y[2])}`)}). Update 2 fixes that: the lemon row goes <b>up</b> by ${T(`0.3 \\times ${g(-U2.gv[0])}`)} = ${g(-ETA * U2.gv[0])} in both columns, the mango row goes <b>down</b>.</li>
      <li>Every update lowers the loss of the fruit it learned from (1.0986 → ${f4(U1.loss2)}, ${f4(U2.loss)} → ${f4(U2.loss2)}).</li></ul>`,
    tb: `
    <p>${T(R`W = 0_{3\times2},\ b = 0,\ \eta = 0.3`)}-la start. Update 1 oru <b>mango</b> ${T(R`x = (3, 1)`)}, update 2 oru <b>lemon</b> ${T(R`x = (1, 1)`)}.</p>
    <table class="t mini"><tr><th></th><th>Update 1: mango</th><th>Update 2: lemon</th></tr>
      <tr><td>${T('z = Wx + b')}</td><td>${T(rowT(U1.z))}</td><td>${T(rowT(U2.z))}</td></tr>
      <tr><td>${T('y = \\text{softmax}(z)')}</td><td>${T(rowT(U1.y))}</td><td>${T(rowT(U2.y))}</td></tr>
      <tr><td>${T('t')}</td><td>${T(rowT(U1.t))}</td><td>${T(rowT(U2.t))}</td></tr>
      <tr><td>${T('L = -\\ln y_c')}</td><td>${f4(U1.loss)}</td><td>${f4(U2.loss)}</td></tr>
      <tr><td>${T('y - t')}</td><td>${T(rowT(U1.gv))}</td><td>${T(rowT(U2.gv))}</td></tr>
      <tr><td>${T('(y - t)x^T')}</td><td>${T(matT(U1.G))}</td><td>${T(matT(U2.G))}</td></tr>
      <tr><td>${T('W_{new} = W - 0.3(y - t)x^T')}</td><td>${T(matT(U1.W2))}</td><td>${T(matT(U2.W2))}</td></tr>
      <tr><td>${T('b_{new} = b - 0.3(y - t)')}</td><td>${T(rowT(U1.b2))}</td><td>${T(rowT(U2.b2))}</td></tr>
      <tr><td>adhe pazhathukku appuram loss</td><td>${f4(U1.loss2)}</td><td>${f4(U2.loss2)}</td></tr></table>
    <ul class="pts"><li>Update 1-ku appuram network mango mattum dhaan paathirukku, so lemon-a mango nu sollum (${T(`y_3 = ${g(U2.y[2])}`)}). Update 2 adha sari pannum: lemon row rendu columns-layum ${T(`0.3 \\times ${g(-U2.gv[0])}`)} = ${g(-ETA * U2.gv[0])} <b>yerum</b>, mango row <b>irangum</b>.</li>
      <li>Ovvoru update-um adhu kathukitta pazhathoda loss-a korakkum (1.0986 → ${f4(U1.loss2)}, ${f4(U2.loss)} → ${f4(U2.loss2)}).</li></ul>`,
    help: { say: 'Each update: scores, softmax, error y − t, outer product with x, then subtract η times it from W (and η(y − t) from b).',
      symbols: [[T(R`\eta`), 'learning rate (step size)', '0.3'], [T('W_{new}'), 'weights after the update', 'see the table'], [T('y - t'), 'error signal at the output (prediction minus target)', R`(\tfrac13,\ \tfrac13,\ -\tfrac23)`]],
      steps: [['Update 1, all scores 0, so y = (1/3, 1/3, 1/3):', R`L = \ln 3 = 1.0986`], ['Gradient and step (η = 0.3):', R`-0.3\begin{bmatrix}1 & \tfrac13\\1 & \tfrac13\\-2 & -\tfrac23\end{bmatrix} = \begin{bmatrix}-0.3 & -0.1\\-0.3 & -0.1\\0.6 & 0.2\end{bmatrix},\ \Delta b = (-0.1, -0.1, 0.2)`], ['Update 2, lemon x = (1, 1):', R`z = (-0.3 - 0.1 - 0.1,\ -0.5,\ 0.6 + 0.2 + 0.2) = (-0.5,\ -0.5,\ 1)`], ['Softmax:', R`\tfrac{e^{-0.5}}{2e^{-0.5} + e^{1}} = \tfrac{0.6065}{3.9313} = 0.1543,\ \ y_3 = \tfrac{2.7183}{3.9313} = 0.6914`], ['Error and step (x = (1, 1), so both columns change equally):', R`y - t = (-0.8457,\ 0.1543,\ 0.6914),\ \ \Delta W_{j\cdot} = -0.3(y_j - t_j)(1,\ 1)`], ['New weights:', R`W = \begin{bmatrix}-0.0463 & 0.1537\\-0.3463 & -0.1463\\0.3926 & -0.0074\end{bmatrix},\ b = (0.1537,\ -0.1463,\ -0.0074)`]],
      answer: 'After two updates the lemon loss falls from 1.869 to 0.928 and W is as in the last row of the table.',
      tg: { say: 'Ovvoru update-um: scores, softmax, error y − t, x-oda outer product, appuram adha η-aal multiply panni W-la irundhu kazhikkanum (b-la irundhu η(y − t)).',
        steps: ['Update 1: ella scores 0, so y = (1/3, 1/3, 1/3):', 'Gradient, step (η = 0.3):', 'Update 2, lemon x = (1, 1):', 'Softmax:', 'Error, step (x = (1, 1), so rendu columns-um same-aa maarum):', 'Pudhu weights:'],
        answer: 'Rendu updates-ku appuram lemon loss 1.869-la irundhu 0.928 aagudhu; W table-oda kadaisi row maadhiri.' } } },

  { k: 'See it happen', real: true, t: 'Training the fruit machine: watch the borders move', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the three decision regions of the current W (yellow = lemon, green = guava, orange = mango; red ring = fruit on the wrong side). <b>Left:</b> the steps of one update. <b>Right:</b> every number and where it comes from. Updates 1 and 2 are the hand example; then the machine keeps going over all 9 fruits.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> ippo irukura W-oda moonu decision regions (yellow = lemon, green = guava, orange = mango; red ring = thappu pakkam irukura pazham). <b>Left:</b> oru update-oda steps. <b>Right:</b> ovvoru number-um, adhu enga irundhu vandhadhu. Updates 1, 2 = hand example; appuram machine 9 pazhangal mela thodarndhu kathukkum.')}</p>
    <div class="anim" data-anim="train"></div>`,
    help: { say: 'Each update moves the borders so that the fruit just seen moves towards its own region. After a few passes over the data all 9 fruits sit in the right region.',
      steps: [['Start: W = 0, every point is a tie (grey).', R`y = (\tfrac13, \tfrac13, \tfrac13)`], ['Update 1 (mango): the mango row grows, everything becomes "mango".', R`W_{3\cdot} = (0.6,\ 0.2)`], ['Update 2 (lemon): the lemon row grows, a lemon region appears on the left.', R`W_{1\cdot} = (-0.0463,\ 0.1537)`], ['Update 3 (guava, x₂ = 0): only the weight column changes.', R`\Delta W_{\cdot 2} = 0`], ['After several epochs: three regions, straight borders, 9/9 correct.', R`\text{accuracy} = 1`]],
      answer: 'The borders move after every update; after a few epochs all 9 fruits are on the correct side.',
      tg: { say: 'Ovvoru update-um borders-a nagatthum; ippo paatha pazham thannoda region pakkam poagum. Data mela konja passes-ku appuram 9 pazhangalum sariyaana region-la irukkum.',
        steps: ['Start: W = 0, ella point-um tie (grey).', 'Update 1 (mango): mango row valarum, ellame "mango" aagum.', 'Update 2 (lemon): lemon row valarum, left pakkam lemon region varum.', 'Update 3 (guava, x₂ = 0): weight column mattum maarum.', 'Pala epochs-ku appuram: moonu regions, straight borders, 9/9 correct.'],
        answer: 'Ovvoru update-kkum borders nagarum; konja epochs-la 9 pazhangalum sariyaana pakkam.' } },
    check: { q: 'Update 3 uses a guava with x = (2, 0). Which column of W does it change?', opts: [['Only column 1 (weight)', 'Column 1 (weight) mattum'], ['Only column 2 (colour)', 'Column 2 (colour) mattum'], ['Both columns equally', 'Rendu columns-um same-aa']], ans: 0,
      why: 'ΔW = −η (y − t) xᵀ and x₂ = 0, so the colour column gets 0. The biases still change.', hint: 'Column i of the update is multiplied by x_i.',
      tg: { q: 'Update 3 x = (2, 0) guava use pannudhu. W-oda endha column maarum?', why: 'ΔW = −η (y − t) xᵀ, x₂ = 0, so colour column-ku 0. Biases maarum.', hint: 'Update-oda column i x_i-aal multiply aagum.' } } },

  { k: 'Step 3 of the theory', t: 'Decision regions are bounded by straight lines', b: `
    <p>Class i beats class j where ${T(R`z_i > z_j`)}. The border between them is where the two scores are equal:</p>
    <div class="fbox">${tex(R`z_i = z_j \iff (w_i - w_j)\cdot x + (b_i - b_j) = 0`)}</div>
    <p>That is the equation of a <b>straight line</b> (a plane in 3-D, a hyperplane in n-D). With the trained ${T('W, b')}:</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:280px">${regionSVG(WT, BT)}${LEGEND}</div>
    <div style="flex:1;min-width:240px"><table class="t mini"><tr><th>${L2s('border', 'border')}</th><th>${T(R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`)}</th></tr>
      <tr><td>Lemon | Guava</td><td>${T(R`-2x_1 + 7x_2 = 0`)}</td></tr><tr><td>Lemon | Mango</td><td>${T(R`-4x_1 + x_2 + 7 = 0`)}</td></tr><tr><td>Guava | Mango</td><td>${T(R`-2x_1 - 6x_2 + 7 = 0`)}</td></tr></table>
      <p class="stepinfo">All three meet at one point: ${T(R`x = (49/26,\ 7/13) = (1.885,\ 0.538)`)}. Each region is an intersection of half-planes, so it is <b>convex</b>: the straight segment between two of its points stays inside.</p></div></div>`,
    tb: `
    <p>${T(R`z_i > z_j`)} irukura idathula class i class j-a jeyikkum. Rendukkum naduvula border = rendu scores equal-aa irukura idam:</p>
    <div class="fbox">${tex(R`z_i = z_j \iff (w_i - w_j)\cdot x + (b_i - b_j) = 0`)}</div>
    <p>Idhu oru <b>straight line</b> equation (3-D-la plane, n-D-la hyperplane). Trained ${T('W, b')}-oda:</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:280px">${regionSVG(WT, BT)}${LEGEND}</div>
    <div style="flex:1;min-width:240px"><table class="t mini"><tr><th>border</th><th>${T(R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`)}</th></tr>
      <tr><td>Lemon | Guava</td><td>${T(R`-2x_1 + 7x_2 = 0`)}</td></tr><tr><td>Lemon | Mango</td><td>${T(R`-4x_1 + x_2 + 7 = 0`)}</td></tr><tr><td>Guava | Mango</td><td>${T(R`-2x_1 - 6x_2 + 7 = 0`)}</td></tr></table>
      <p class="stepinfo">Moonum oru point-la sandhikkum: ${T(R`x = (49/26,\ 7/13) = (1.885,\ 0.538)`)}. Ovvoru region-um half-planes-oda intersection, so adhu <b>convex</b>: adhoda rendu points naduvula irukura straight segment ulla dhaan irukkum.</p></div></div>`,
    help: { say: 'Two classes tie where their scores are equal. Subtracting the two linear scores leaves a linear equation, so every border is a straight line and every region is convex.',
      words: [['Decision boundary', 'the set of inputs where two class scores are equal'], ['Linear classifier', 'a classifier whose boundaries are straight lines (hyperplanes)'], ['Convex region', 'a region that contains the straight segment between any two of its points'], ['Half-plane', 'all points on one side of a straight line']],
      formula: [[R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`, 'The border between classes i and j: a straight line (hyperplane).']],
      symbols: [[T('w_i'), 'row i of W (weights of output unit i)', '(−2, 3) for lemon'], [T(R`b_i - b_j`), 'difference of the two biases', '3 − 3 = 0 for lemon | guava']],
      steps: [['Lemon | Guava:', R`(-2 - 0)x_1 + (3 + 4)x_2 + (3 - 3) = -2x_1 + 7x_2 = 0`], ['Lemon | Mango:', R`(-2 - 2)x_1 + (3 - 2)x_2 + (3 + 4) = -4x_1 + x_2 + 7 = 0`], ['Guava | Mango:', R`(0 - 2)x_1 + (-4 - 2)x_2 + (3 + 4) = -2x_1 - 6x_2 + 7 = 0`], ['Meeting point: solve the first two:', R`x_2 = \tfrac{2}{7}x_1,\ -4x_1 + \tfrac27 x_1 + 7 = 0 \Rightarrow x_1 = \tfrac{49}{26} = 1.885,\ x_2 = 0.538`], ['Check with the third:', R`-2(1.885) - 6(0.538) + 7 = 0\ \checkmark`]],
      answer: 'Three straight borders meeting at (1.885, 0.538); the plane is cut into three convex regions.',
      tg: { say: 'Rendu classes scores equal-aa irukura idathula tie. Rendu linear scores-a kazhicha linear equation dhaan varum, so ovvoru border-um straight line, ovvoru region-um convex.',
        steps: ['Lemon | Guava:', 'Lemon | Mango:', 'Guava | Mango:', 'Sandhikkura point: first rendaiyum solve pannunga:', 'Moonaavadhu vechu check:'],
        answer: 'Moonu straight borders (1.885, 0.538)-la sandhikkudhu; plane moonu convex regions-aa pirikkappadudhu.' } },
    check: { q: 'Rows w_1 = (1, 2), w_2 = (3, 0) and b_1 = b_2 = 0. Which line is the border between classes 1 and 2?', opts: ['−2x₁ + 2x₂ = 0', 'x₁ + 2x₂ = 0', '4x₁ + 2x₂ = 0'], ans: 0,
      why: '(w_1 − w_2)·x = (1 − 3)x₁ + (2 − 0)x₂ = −2x₁ + 2x₂ = 0, i.e. the line x₂ = x₁.', hint: 'Subtract the rows, then the biases.',
      tg: { q: 'Rows w_1 = (1, 2), w_2 = (3, 0), b_1 = b_2 = 0. Class 1, 2 naduvula border endha line?', why: '(w_1 − w_2)·x = (1 − 3)x₁ + (2 − 0)x₂ = −2x₁ + 2x₂ = 0, adhaavadhu x₂ = x₁ line.', hint: 'Rows-a kazhichu, appuram biases.' } } },

  { k: 'Limits', t: 'What one layer cannot do: XOR and non-convex regions', b: `
    <p>Because every region is <b>convex</b> and every border is <b>straight</b>, some easy-looking problems are impossible.</p>
    <table class="t mini"><tr><th>${T('x_1')}</th><th>${T('x_2')}</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>A</td></tr><tr><td>0</td><td>1</td><td><b>B</b></td></tr><tr><td>1</td><td>0</td><td><b>B</b></td></tr><tr><td>1</td><td>1</td><td>A</td></tr></table>
    <div class="fbox">${tex(R`\text{midpoint of } (0,0),(1,1) = (0.5,\,0.5) = \text{midpoint of } (0,1),(1,0)`)}</div>
    <p><b>Proof:</b> region A is convex and holds (0, 0) and (1, 1), so it holds their midpoint (0.5, 0.5). Region B holds (0, 1) and (1, 0), so it also holds (0.5, 0.5). One point cannot be strictly inside two regions: contradiction. <b>No single-layer network solves XOR</b>, whatever W, b and activation.</p>
    <ul class="pts"><li>Also impossible: a ring of class A around class B (a non-convex region), two separate islands of the same class.</li>
      <li><b>The fix:</b> put a <b>hidden layer</b> between x and y. Hidden units draw several lines; the output combines them. That is the multi-layer network of Unit V (Topics 39–45), trained by backpropagation (Topics 42–43).</li></ul>`,
    tb: `
    <p>Ovvoru region-um <b>convex</b>, ovvoru border-um <b>straight</b>, adhanaala easy-aa theriyura sila problems mudiyaadhu.</p>
    <table class="t mini"><tr><th>${T('x_1')}</th><th>${T('x_2')}</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>A</td></tr><tr><td>0</td><td>1</td><td><b>B</b></td></tr><tr><td>1</td><td>0</td><td><b>B</b></td></tr><tr><td>1</td><td>1</td><td>A</td></tr></table>
    <div class="fbox">${tex(R`\text{midpoint of } (0,0),(1,1) = (0.5,\,0.5) = \text{midpoint of } (0,1),(1,0)`)}</div>
    <p><b>Proof:</b> region A convex, adhula (0, 0), (1, 1) irukku, so avanga midpoint (0.5, 0.5)-um irukkum. Region B-la (0, 1), (1, 0) irukku, so adhulayum (0.5, 0.5) irukkum. Oru point rendu regions-kkum strictly ulla irukka mudiyaadhu: contradiction. <b>Endha single-layer network-um XOR-a solve pannaadhu</b>, W, b, activation edhuvaa irundhaalum.</p>
    <ul class="pts"><li>Idhuvum mudiyaadhu: class B-a suthi class A ring (non-convex region), ore class-ku rendu thani theevugal.</li>
      <li><b>Theervu:</b> x-kkum y-kkum naduvula oru <b>hidden layer</b> podunga. Hidden units pala lines varaiyum; output avangala serkkum. Idhu Unit V (Topics 39–45) multi-layer network, backpropagation (Topics 42–43) vechu train aagum.</li></ul>`,
    help: { say: 'Each class region of a single-layer network is convex. XOR needs the two A corners and the two B corners in different regions, but both pairs share the same midpoint, so it cannot be done.',
      words: [['XOR', 'exclusive OR: output 1 when exactly one input is 1'], ['Linearly separable', 'the classes can be split by straight lines (hyperplanes)'], ['Hidden layer', 'a layer of neurons between the input and the output']],
      formula: [[R`\text{region}_c = \{x : z_c(x) \ge z_j(x)\ \forall j\}`, 'Each class region is an intersection of half-planes, hence convex.']],
      symbols: [[T(R`(0.5, 0.5)`), 'the shared midpoint of the two diagonals', 'centre of the square']],
      steps: [['Two-class version: suppose w·x + b > 0 means B.', R`b \le 0,\ \ w_2 + b > 0,\ \ w_1 + b > 0,\ \ w_1 + w_2 + b \le 0`], ['Add the two B inequalities:', R`w_1 + w_2 + 2b > 0`], ['Use b ≤ 0:', R`w_1 + w_2 + b > -b \ge 0`], ['This contradicts the last A inequality:', R`w_1 + w_2 + b \le 0\ \ \text{✗}`]],
      answer: 'No weights satisfy all four XOR conditions: a hidden layer is needed.',
      tg: { say: 'Single-layer network-oda ovvoru class region-um convex. XOR-ku rendu A corners-um rendu B corners-um vera regions-la irukkanum; aana rendu pairs-kkum ore midpoint, so mudiyaadhu.',
        steps: ['Two-class version: w·x + b > 0 na B nu vechukkalaam.', 'Rendu B inequalities-a add pannunga:', 'b ≤ 0 use pannunga:', 'Idhu kadaisi A inequality-oda contradict aagudhu:'],
        answer: 'Naalu XOR conditions-um satisfy panra weights illa: hidden layer venum.' } },
    check: { q: 'Which problem can a single-layer network solve exactly?', opts: [['AND of two inputs', 'Rendu inputs-oda AND'], ['XOR of two inputs', 'Rendu inputs-oda XOR'], ['Class A inside a ring of class B', 'Class B ring-kulla class A']], ans: 0,
      why: 'AND is linearly separable (the line x₁ + x₂ = 1.5 works). XOR and a ring need non-convex regions.', hint: 'Can one straight line separate the classes?',
      tg: { q: 'Endha problem-a single-layer network sariyaa solve pannum?', why: 'AND linearly separable (x₁ + x₂ = 1.5 line podhum). XOR, ring-ku non-convex regions venum.', hint: 'Oru straight line classes-a pirikkumaa?' } } },

  { k: 'The link', t: 'A single-layer softmax network = multinomial logistic regression', b: `
    <p>Statisticians call this exact model <b>multinomial (softmax) logistic regression</b>. Same formula, same loss, same gradient.</p>
    <div class="fbox">${tex(R`k = 2:\quad y_1 = \frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{1}{1 + e^{-(z_1 - z_2)}} = \sigma\big((w_1 - w_2)\cdot x + (b_1 - b_2)\big)`)}</div>
    <table class="t mini"><tr><th>${L2s('Neural-network name', 'Neural-network per')}</th><th>${L2s('Statistics name', 'Statistics per')}</th></tr>
      <tr><td>single-layer net, softmax output</td><td>multinomial logistic regression</td></tr><tr><td>one sigmoid output unit (k = 2)</td><td>(binary) logistic regression</td></tr>
      <tr><td>weights W, bias b</td><td>coefficients, intercepts (<code>coef_</code>, <code>intercept_</code>)</td></tr><tr><td>cross-entropy loss</td><td>negative log-likelihood</td></tr><tr><td>gradient descent on (y − t)xᵀ</td><td>maximum-likelihood fitting (lbfgs)</td></tr></table>
    <p>In scikit-learn: <code>LogisticRegression()</code> with the default lbfgs solver fits the softmax model for 3 or more classes; <code>clf.coef_</code> has shape (k, n), like our W. By default it adds a small L2 penalty (C = 1.0), so its weights are a little smaller than ours.</p>`,
    tb: `
    <p>Statisticians indha adhe model-a <b>multinomial (softmax) logistic regression</b> nu solvaanga. Adhe formula, adhe loss, adhe gradient.</p>
    <div class="fbox">${tex(R`k = 2:\quad y_1 = \frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{1}{1 + e^{-(z_1 - z_2)}} = \sigma\big((w_1 - w_2)\cdot x + (b_1 - b_2)\big)`)}</div>
    <table class="t mini"><tr><th>Neural-network per</th><th>Statistics per</th></tr>
      <tr><td>single-layer net, softmax output</td><td>multinomial logistic regression</td></tr><tr><td>oru sigmoid output unit (k = 2)</td><td>(binary) logistic regression</td></tr>
      <tr><td>weights W, bias b</td><td>coefficients, intercepts (<code>coef_</code>, <code>intercept_</code>)</td></tr><tr><td>cross-entropy loss</td><td>negative log-likelihood</td></tr><tr><td>(y − t)xᵀ mela gradient descent</td><td>maximum-likelihood fitting (lbfgs)</td></tr></table>
    <p>scikit-learn-la: default lbfgs solver-oda <code>LogisticRegression()</code> 3 illa adhukku mela classes-ku softmax model-a fit pannum; <code>clf.coef_</code> shape (k, n), namma W maadhiri. Default-aa konjam L2 penalty (C = 1.0) serkkum, so adhoda weights namma weights-a vida konjam chinnadhu.</p>`,
    help: { say: 'With two classes, softmax of two scores is the sigmoid of their difference. So a 2-unit softmax layer is logistic regression, and a k-unit layer is multinomial logistic regression.',
      words: [['Logistic regression', 'a linear model whose output is passed through the sigmoid to give a probability'], ['Multinomial', 'more than two classes'], ['Sigmoid', 'σ(z) = 1/(1 + e^(−z)), squashes any number into (0, 1)']],
      formula: [[R`\frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \sigma(z_1 - z_2)`, 'Two-class softmax is the sigmoid of the score difference: logistic regression.']],
      symbols: [[T(R`\sigma`), 'the sigmoid function', R`\sigma(0) = 0.5`], [T('z_1 - z_2'), 'difference of the two scores', 'a linear function of x']],
      steps: [['Divide top and bottom by e^{z_1}:', R`\frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{1}{1 + e^{z_2 - z_1}}`], ['That is the sigmoid of z₁ − z₂:', R`= \sigma(z_1 - z_2)`], ['And z₁ − z₂ is linear in x:', R`z_1 - z_2 = (w_1 - w_2)\cdot x + (b_1 - b_2)`], ['Example: z = (2, 1):', R`\sigma(1) = \tfrac{1}{1 + e^{-1}} = 0.7311 = \tfrac{e^2}{e^2 + e^1}`]],
      answer: 'softmax(2, 1) = (0.7311, 0.2689) = (σ(1), 1 − σ(1)): two-class softmax is logistic regression.',
      tg: { say: 'Rendu classes-na, rendu scores-oda softmax = avanga difference-oda sigmoid. So 2-unit softmax layer = logistic regression, k-unit layer = multinomial logistic regression.',
        steps: ['Mela, keezha rendaiyum e^{z_1}-aal divide pannunga:', 'Adhu z₁ − z₂-oda sigmoid:', 'z₁ − z₂ x-la linear:', 'Udhaaranam: z = (2, 1):'],
        answer: 'softmax(2, 1) = (0.7311, 0.2689) = (σ(1), 1 − σ(1)): two-class softmax = logistic regression.' } },
    check: { q: 'Two output units with scores z = (0.5, 0.5). What probability does the first unit get, and which model is this?', opts: [['0.5; logistic regression', '0.5; logistic regression'], ['1; a perceptron', '1; perceptron'], ['0.25; a decision tree', '0.25; decision tree']], ans: 0,
      why: 'σ(0.5 − 0.5) = σ(0) = 0.5. Two-class softmax is (binary) logistic regression.', hint: 'Use σ(z₁ − z₂).',
      tg: { q: 'Rendu output units, scores z = (0.5, 0.5). First unit-ku enna probability, idhu endha model?', why: 'σ(0.5 − 0.5) = σ(0) = 0.5. Two-class softmax = (binary) logistic regression.', hint: 'σ(z₁ − z₂) use pannunga.' } } },

  { k: 'Evaluation', t: 'Accuracy and the confusion matrix', b: `
    <p>Selvi tests the machine on <b>30 new fruits</b> (10 of each). Each fruit adds 1 to cell (true class, predicted class):</p>
    ${CM_TABLE}
    <div class="fbox">${tex(R`\text{accuracy} = \frac{\text{trace}(C)}{\sum C} = \frac{9 + 8 + 8}{30} = 0.833,\qquad \text{recall}_j = \frac{C_{jj}}{\text{row}_j},\qquad \text{precision}_j = \frac{C_{jj}}{\text{column}_j}`)}</div>
    <ul class="pts"><li>The <b>diagonal</b> holds the correct answers; every off-diagonal cell is a specific mistake: <b>2 mangoes went to the guava bin</b>.</li>
      <li>Accuracy alone hides <i>which</i> bins get mixed up. The guava bin has the lowest precision (8/11 = 0.727): 3 of its 11 fruits are not guavas.</li>
      <li>Always evaluate on fruits the machine did <b>not</b> train on (a test set); Topic 45 explains why.</li></ul>`,
    tb: `
    <p>Selvi machine-a <b>30 pudhu pazhangal</b> (ovvonnulayum 10) mela test pannuraanga. Ovvoru pazhamum cell (true class, predicted class)-la 1 serkkum:</p>
    ${CM_TABLE}
    <div class="fbox">${tex(R`\text{accuracy} = \frac{\text{trace}(C)}{\sum C} = \frac{9 + 8 + 8}{30} = 0.833,\qquad \text{recall}_j = \frac{C_{jj}}{\text{row}_j},\qquad \text{precision}_j = \frac{C_{jj}}{\text{column}_j}`)}</div>
    <ul class="pts"><li><b>Diagonal</b>-la correct answers; ovvoru off-diagonal cell-um oru specific thappu: <b>2 mangoes guava bin-ku poachu</b>.</li>
      <li>Accuracy mattum <i>endha</i> bins kozhambudhu nu sollaadhu. Guava bin-ku kammi precision (8/11 = 0.727): adhoda 11 pazhangal-la 3 guava illa.</li>
      <li>Eppovum machine train aagaadha pazhangal mela (test set) evaluate pannunga; yen nu Topic 45 sollum.</li></ul>`,
    help: { say: 'The confusion matrix counts every (true, predicted) pair. Its diagonal over its total is the accuracy; a row tells the recall of a class, a column its precision.',
      words: [['Confusion matrix', 'k × k table: rows = true class, columns = predicted class, cells = counts'], ['Accuracy', 'share of examples classified correctly'], ['Recall', 'of the examples truly in class j, the share predicted as j'], ['Precision', 'of the examples predicted as j, the share truly in j']],
      formula: [[R`\text{accuracy} = \frac{\sum_j C_{jj}}{\sum_{j,l} C_{jl}}`, 'Correct predictions (the diagonal) divided by all predictions.']],
      symbols: [[T('C_{jl}'), 'number of examples of true class j predicted as class l', R`C_{32} = 2`], [T(R`\text{trace}(C)`), 'sum of the diagonal = number of correct predictions', '25']],
      steps: [['Diagonal:', R`9 + 8 + 8 = 25`], ['Total:', R`10 + 10 + 10 = 30`], ['Accuracy:', R`25/30 = 0.833`], ['Recall of mango (row 3):', R`8/10 = 0.8`], ['Precision of guava (column 2):', R`8/(1 + 8 + 2) = 8/11 = 0.727`]],
      answer: 'Accuracy 0.833; the biggest single mistake is mango → guava (2 fruits); guava precision 0.727.',
      tg: { say: 'Confusion matrix ovvoru (true, predicted) pair-ayum count pannum. Diagonal ÷ total = accuracy; oru row class-oda recall, oru column adhoda precision.',
        steps: ['Diagonal:', 'Total:', 'Accuracy:', 'Mango recall (row 3):', 'Guava precision (column 2):'],
        answer: 'Accuracy 0.833; periya thappu mango → guava (2 pazhangal); guava precision 0.727.' } },
    check: { q: 'In the matrix above, how many lemons were predicted correctly, and how many fruits were sent to the lemon bin in total?', opts: ['9 and 10', '9 and 9', '8 and 10'], ans: 0,
      why: 'C₁₁ = 9 lemons correct; column 1 = 9 + 1 + 0 = 10 fruits went to the lemon bin (1 was a guava), so lemon precision = 9/10.', hint: 'Diagonal cell for the first number, column sum for the second.',
      tg: { q: 'Mela matrix-la evlo lemons correct-aa predict aachu, mottham evlo pazhangal lemon bin-ku poachu?', why: 'C₁₁ = 9 lemons correct; column 1 = 9 + 1 + 0 = 10 pazhangal lemon bin-ku (1 guava), so lemon precision = 9/10.', hint: 'Mudhal number-ku diagonal cell, rendaavadhu-ku column sum.' } } },

  { k: 'Common mistakes', t: 'Mistakes students make with single-layer networks', b: `
    <ul class="pts">
      <li><b>Classes as one number.</b> Output 1, 2, 3 with one unit forces an order. Use k units and one-hot targets.</li>
      <li><b>Wrong sign in the update.</b> The gradient is ${T('(y - t)x^T')}; the step is ${T(R`W \leftarrow W - \eta (y - t)x^T`)}. Writing ${T('+')} with ${T('(y - t)')} makes the loss grow.</li>
      <li><b>Inner product instead of outer product.</b> ${T(R`(t - y)^T x`)} is not even defined (3 × 2 sizes). ΔW must be k × n: ${T(R`(t - y)\,x^T`)}, <code>np.outer</code>.</li>
      <li><b>Forgetting the bias update</b> ${T(R`\Delta b = \eta (t - y)`)}: then every border must pass through the origin.</li>
      <li><b>Overflow in softmax.</b> ${T('e^{1000}')} is infinity. Subtract ${T(R`\max z`)} first; the answer does not change.</li>
      <li><b>log of 0.</b> If a probability is exactly 0, ${T(R`\ln 0 = -\infty`)}. Softmax never gives exactly 0 in exact maths; in code add a tiny number or use the shifted form.</li>
      <li><b>Unscaled features.</b> If one input is in grams (100–300) and another is 0–1, one learning rate cannot suit both. Scale the inputs (as in the iris example).</li>
    </ul>`,
    tb: `
    <ul class="pts">
      <li><b>Classes-a oru number-aa.</b> Oru unit-la 1, 2, 3 output pannaa oru order force aagum. k units, one-hot targets use pannunga.</li>
      <li><b>Update-la thappu sign.</b> Gradient ${T('(y - t)x^T')}; step ${T(R`W \leftarrow W - \eta (y - t)x^T`)}. ${T('(y - t)')}-oda ${T('+')} ezhudhunaa loss yerum.</li>
      <li><b>Outer product-ku badhila inner product.</b> ${T(R`(t - y)^T x`)} define-e aagaadhu (3, 2 sizes). ΔW k × n-aa irukkanum: ${T(R`(t - y)\,x^T`)}, <code>np.outer</code>.</li>
      <li><b>Bias update marandhudradhu</b> ${T(R`\Delta b = \eta (t - y)`)}: appo ovvoru border-um origin vazhiyaa dhaan poaganum.</li>
      <li><b>Softmax-la overflow.</b> ${T('e^{1000}')} infinity. Modhalla ${T(R`\max z`)}-a kazhinga; answer maaraadhu.</li>
      <li><b>0-oda log.</b> Probability sariyaa 0-na, ${T(R`\ln 0 = -\infty`)}. Exact maths-la softmax 0 kudukkaadhu; code-la oru chinna number add pannunga illa shifted form use pannunga.</li>
      <li><b>Scale pannaadha features.</b> Oru input grams-la (100–300), innonnu 0–1-na, oru learning rate rendukkum set aagaadhu. Inputs-a scale pannunga (iris example maadhiri).</li>
    </ul>`,
    help: { say: 'Use k output units with one-hot targets, subtract η(y − t)xᵀ (an outer product), update the bias too, subtract the max inside softmax, and scale the inputs.',
      steps: [['Wrong sign: W + 0.3(y − t)xᵀ for update 1 moves the mango row to (−0.6, −0.2):', R`z_3(\text{mango}) = -2 - 0.2 = -2.2 \text{ (loss grows)}`], ['Right sign gives the mango row (0.6, 0.2):', R`z_3 = 1.8 + 0.2 + 0.2 = 2.2 \text{ (loss falls to 0.071)}`], ['Overflow: softmax(1000, 999) in one step is inf/inf. Shift:', R`\text{softmax}(0, -1) = (0.731,\ 0.269)`], ['No bias: the border −2x₁ + 7x₂ = 0 must pass through (0, 0).', R`b = 0 \Rightarrow (w_i - w_j)\cdot 0 = 0`]],
      answer: 'Subtract η(y − t)xᵀ, update b, shift by the max, scale the inputs, never code classes as one number.',
      tg: { say: 'k output units, one-hot targets use pannunga, η(y − t)xᵀ-a (outer product) kazhinga, bias-um update pannunga, softmax-kulla max-a kazhinga, inputs-a scale pannunga.',
        steps: ['Thappu sign: update 1-la W + 0.3(y − t)xᵀ mango row-a (−0.6, −0.2)-ku nagatthum:', 'Correct sign mango row (0.6, 0.2) kudukkum:', 'Overflow: softmax(1000, 999) ore step-la inf/inf. Shift pannunga:', 'Bias illa-na: border −2x₁ + 7x₂ = 0 (0, 0) vazhiyaa poaganum.'],
        answer: 'η(y − t)xᵀ-a kazhinga, b update pannunga, max-aal shift, inputs scale, classes-a oru number-aa code pannaadheenga.' } },
    check: { q: 'A student writes <code>W = W + eta * np.outer(y - t, x)</code>. What happens?', opts: [['The loss goes up: the step goes the wrong way', 'Loss yerum: step thappu dhisaiyila poagudhu'], ['Nothing changes', 'Edhuvum maaraadhu'], ['It is correct', 'Adhu correct']], ans: 0,
      why: '(y − t)xᵀ is the gradient, the uphill direction. Adding it climbs the loss. Use W − η(y − t)xᵀ, or W + η(t − y)xᵀ.', hint: 'Gradient descent subtracts the gradient.',
      tg: { q: 'Oru student <code>W = W + eta * np.outer(y - t, x)</code> ezhudhuraanga. Enna aagum?', why: '(y − t)xᵀ = gradient, mela poagura dhisai. Adha add pannaa loss yerum. W − η(y − t)xᵀ illa W + η(t − y)xᵀ use pannunga.', hint: 'Gradient descent gradient-a kazhikkum.' } } },

  { k: 'In Python (1)', real: true, t: 'Trace train_step line by line: two updates from W = 0', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> W, b and the vectors of the running call. <b>Right:</b> every variable, what it means and how it got its value. The numbers are exactly the hand example (mango, then lemon, η = 0.3). Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Naduvula:</b> run aagura call-oda W, b, vectors. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. Numbers sariyaa hand example (mango, appuram lemon, η = 0.3). <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'train_step computes the scores, the softmax, the loss, the error g = y − t, and then subtracts η times the outer product of g and x from W (and η g from b).',
      symbols: [['<code>z</code>', 'vector of the k scores (net inputs)', '(−0.5, −0.5, 1) in update 2'], ['<code>y</code>', 'softmax output vector', '(0.1543, 0.1543, 0.6914)'], ['<code>g</code>', 'error signal at the output (prediction minus target)', '(−0.8457, 0.1543, 0.6914)'], ['<code>np.outer(g, x)</code>', 'the k × n matrix of products g_j x_i', '3 × 2']],
      steps: [['Update 1, z = W @ x + b with W = 0:', R`z = (0,\ 0,\ 0)`], ['softmax and loss:', R`y = (\tfrac13, \tfrac13, \tfrac13),\ L = 1.0986`], ['g and the new W:', R`g = (0.3333, 0.3333, -0.6667),\ W = \begin{bmatrix}-0.3 & -0.1\\-0.3 & -0.1\\0.6 & 0.2\end{bmatrix}`], ['Update 2 (lemon):', R`z = (-0.5, -0.5, 1),\ L = 1.869`], ['New W after update 2:', R`\begin{bmatrix}-0.0463 & 0.1537\\-0.3463 & -0.1463\\0.3926 & -0.0074\end{bmatrix}`]],
      answer: 'The function reproduces the hand working exactly: loss 1.0986 then 1.869, and the same final W.',
      tg: { say: 'train_step scores, softmax, loss, error g = y − t kandupidichu, appuram g, x outer product-a η-aal multiply panni W-la irundhu kazhikkum (b-la irundhu η g).',
        steps: ['Update 1, W = 0-oda z = W @ x + b:', 'softmax, loss:', 'g, pudhu W:', 'Update 2 (lemon):', 'Update 2-ku appuram pudhu W:'],
        answer: 'Function hand working-a sariyaa thirumba pannudhu: loss 1.0986, appuram 1.869, adhe final W.' } } },

  { k: 'In Python (2)', t: 'The whole table at once, iris, and scikit-learn', b: `
    <p>For N examples stack the inputs as rows of ${T(R`X \in \mathbb{R}^{N \times n}`)} and the targets as rows of ${T(R`T \in \mathbb{R}^{N \times k}`)}. Then the average gradient is one matrix product:</p>
    <div class="fbox">${tex(R`Z = XW^T + \mathbf{1}b^T,\quad Y = \text{softmax}_{\text{rows}}(Z),\quad \nabla_W = \tfrac1N (Y - T)^T X,\quad \nabla_b = \tfrac1N \textstyle\sum_{\text{rows}} (Y - T)`)}</div>
    <pre class="cb">G = (Y - T) / N                # (N, k): one row of (y - t) per example
W = W - eta * G.T @ X          # (k, N) @ (N, n) = (k, n): sum of (y - t) x^T
b = b - eta * G.sum(axis=0)</pre>
    <table class="t mini"><tr><th>Iris (150 flowers, 4 features, 3 species), 30% test</th><th>${L2s('test accuracy', 'test accuracy')}</th></tr>
      <tr><td>our numpy single-layer softmax net (1000 epochs, η = 0.5, scaled inputs)</td><td><b>1.000</b> (45/45)</td></tr>
      <tr><td><code>LogisticRegression(max_iter=1000)</code> (lbfgs, multinomial, C = 1)</td><td><b>0.978</b> (44/45)</td></tr></table>
    <p class="stepinfo">${L2s('Both are the same model; they differ only by sklearn\'s small L2 penalty. Run example 4 to see both confusion matrices.', 'Rendum adhe model; sklearn-oda chinna L2 penalty mattum dhaan vidhyaasam. Rendu confusion matrices-um paakka example 4 run pannunga.')}</p>`,
    tb: `
    <p>N examples-ku inputs-a ${T(R`X \in \mathbb{R}^{N \times n}`)} rows-aa, targets-a ${T(R`T \in \mathbb{R}^{N \times k}`)} rows-aa adukkunga. Appo average gradient oru matrix product:</p>
    <div class="fbox">${tex(R`Z = XW^T + \mathbf{1}b^T,\quad Y = \text{softmax}_{\text{rows}}(Z),\quad \nabla_W = \tfrac1N (Y - T)^T X,\quad \nabla_b = \tfrac1N \textstyle\sum_{\text{rows}} (Y - T)`)}</div>
    <pre class="cb">G = (Y - T) / N                # (N, k): example-ku oru (y - t) row
W = W - eta * G.T @ X          # (k, N) @ (N, n) = (k, n): (y - t) x^T-oda sum
b = b - eta * G.sum(axis=0)</pre>
    <table class="t mini"><tr><th>Iris (150 flowers, 4 features, 3 species), 30% test</th><th>test accuracy</th></tr>
      <tr><td>namma numpy single-layer softmax net (1000 epochs, η = 0.5, scaled inputs)</td><td><b>1.000</b> (45/45)</td></tr>
      <tr><td><code>LogisticRegression(max_iter=1000)</code> (lbfgs, multinomial, C = 1)</td><td><b>0.978</b> (44/45)</td></tr></table>
    <p class="stepinfo">Rendum adhe model; sklearn-oda chinna L2 penalty mattum dhaan vidhyaasam. Rendu confusion matrices-um paakka example 4 run pannunga.</p>`,
    help: { say: 'Stacking the examples as rows turns the sum of N outer products into one matrix product (Y − T)ᵀX. Divide by N for the average.',
      words: [['Batch gradient descent', 'one update per pass, using the average gradient of all examples'], ['Epoch', 'one pass over the whole training set'], ['Feature scaling', 'shifting and dividing each input so it has mean 0 and standard deviation 1']],
      formula: [[R`\nabla_W = \tfrac1N (Y - T)^T X`, 'Sum of the per-example outer products (y − t)xᵀ, written as one matrix product.']],
      symbols: [[T('X'), 'data matrix, one example per row', R`9 \times 2 \text{ (fruits)},\ 105 \times 4 \text{ (iris train)}`], [T('T'), 'one-hot target matrix, one row per example', R`9 \times 3`], [T('Y - T'), 'error matrix: one row of (y − t) per example', R`N \times k`]],
      steps: [['Shapes:', R`(Y - T)^T X: (k \times N)(N \times n) = k \times n`], ['Entry (j, i) is a sum over examples:', R`\big[(Y - T)^T X\big]_{ji} = \sum_{m=1}^{N} (y^{(m)}_j - t^{(m)}_j)\, x^{(m)}_i`], ['That is the sum of the outer products:', R`= \sum_m \big[(y^{(m)} - t^{(m)})\,x^{(m)T}\big]_{ji}`], ['Iris: 105 training flowers, 4 features, 3 classes:', R`W: 3 \times 4,\ \text{test accuracy } 1.000 \text{ vs sklearn } 0.978`]],
      answer: '(Y − T)ᵀX / N is the average of the per-example gradients; on iris our net and sklearn both reach about 98–100% test accuracy.',
      tg: { say: 'Examples-a rows-aa adukkunaa N outer products-oda sum oru matrix product (Y − T)ᵀX aagidum. Average-ku N-aal divide pannunga.',
        steps: ['Shapes:', 'Entry (j, i) examples mela oru sum:', 'Adhu outer products-oda sum:', 'Iris: 105 training flowers, 4 features, 3 classes:'],
        answer: '(Y − T)ᵀX / N = per-example gradients-oda average; iris-la namma net-um sklearn-um 98–100% test accuracy.' } },
    check: { q: 'X has shape (105, 4) and T has shape (105, 3). What is the shape of <code>(Y - T).T @ X</code>?', opts: ['(105, 105)', '(3, 4)', '(4, 3)'], ans: 1,
      why: '(Y − T).T is (3, 105); times (105, 4) gives (3, 4): the shape of W.', hint: 'Transpose first, then match the inner sizes.',
      tg: { q: 'X shape (105, 4), T shape (105, 3). <code>(Y - T).T @ X</code>-oda shape enna?', why: '(Y − T).T (3, 105); × (105, 4) = (3, 4): W-oda shape.', hint: 'Modhalla transpose, appuram inner sizes match pannunga.' } } },

  { k: 'Unit IV recap', t: 'Unit IV in one table: Topics 32–38', b: `
    <p>${L2s('The whole unit builds one idea: <b>a weighted sum, an activation, and a rule that nudges the weights to reduce the error</b>.', 'Full unit oru idea-va kattudhu: <b>oru weighted sum, oru activation, error-a korakka weights-a konjam nagatthura oru rule</b>.')}</p>
    ${RECAP_TABLE}
    <div class="remember">${L2s('<b>Where we go next (Unit V):</b> stack layers (Topic 39), choose the architecture (Topic 40), compare error metrics MSE / CE (Topic 41), and push the error signal y − t backwards through hidden layers with the chain rule: backpropagation (Topics 42–43). The output layer of every such network is exactly the single layer of this topic.', '<b>Adutha Unit V:</b> layers adukkuradhu (Topic 39), architecture choose panradhu (Topic 40), MSE / CE error metrics compare (Topic 41), error signal y − t-a chain rule vechu hidden layers vazhiyaa pinnaala thalluradhu: backpropagation (Topics 42–43). Ella network-oda output layer-um sariyaa indha topic-oda single layer dhaan.')}</div>`,
    help: { say: 'Neuron (32) + activation (33) arranged in a topology (34); trained by the perceptron (35), Hebb (36) or delta rule (37); many output units side by side give the single-layer network (38).',
      words: [['Perceptron rule', 'Δw = η(t − y)x with a step output; stops when all examples are correct'], ['Hebb rule', 'Δw = η x y: strengthen weights between units that are active together'], ['Delta rule (LMS)', 'Δw = η(t − y)x with a linear output: gradient descent on the squared error']],
      steps: [['Neuron (32):', R`y = f(w \cdot x + b)`], ['Learning rules (35–37):', R`\Delta w = \eta\,x\,y\ \text{(Hebb)},\ \ \Delta w = \eta\,(t - y)\,x\ \text{(perceptron, delta)}`], ['Layer (38):', R`\Delta W = \eta\,(t - y)\,x^T`], ['Limit:', R`\text{linear borders only} \Rightarrow \text{hidden layers (Unit V)}`]],
      answer: 'Unit IV = one neuron and its learning rules, ending with a layer of neurons trained by the matrix-form delta rule.',
      tg: { say: 'Neuron (32) + activation (33) oru topology-la (34); perceptron (35), Hebb (36), delta rule (37) vechu train; pala output units pakkam pakkamaa = single-layer network (38).',
        steps: ['Neuron (32):', 'Learning rules (35–37):', 'Layer (38):', 'Limit:'],
        answer: 'Unit IV = oru neuron, adhoda learning rules; kadaisiya matrix-form delta rule-aal train aagura neurons layer.' } },
    check: { q: 'Which rule changes weights without any target t?', opts: [['Hebbian learning (Topic 36)', 'Hebbian learning (Topic 36)'], ['Delta rule (Topic 37)', 'Delta rule (Topic 37)'], ['Softmax + cross-entropy (Topic 38)', 'Softmax + cross-entropy (Topic 38)']], ans: 0,
      why: 'Hebb uses only Δw = η x y (input × output). The perceptron, delta rule and softmax rule all need the target in (t − y).', hint: 'Look for a rule with no (t − y).',
      tg: { q: 'Endha rule target t illaama weights-a maatthum?', why: 'Hebb Δw = η x y (input × output) mattum use pannum. Perceptron, delta rule, softmax rule ellathukkum (t − y)-la target venum.', hint: '(t − y) illaadha rule-a thedunga.' } } },
];

/* ---------- Maths lab ---------- */
/* batch gradient descent on the 9 fruits (used by the learning-rate tool and the animation) */
const trainBatch = (eta, epochs) => {
  let W = W0.map(r => r.slice()), b = B0.slice(); const losses = [];
  for (let e = 0; e <= epochs; e++){
    const G = [[0, 0], [0, 0], [0, 0]], gb = [0, 0, 0]; let L = 0;
    FRUITS.forEach(([a, c, k]) => { const y = softmax(fwd(W, b, [a, c])); L += ce(y, k) / FRUITS.length; y.forEach((v, j) => { const d = (v - (j === k ? 1 : 0)) / FRUITS.length; G[j][0] += d * a; G[j][1] += d * c; gb[j] += d; }); });
    losses.push(L);
    if (e === epochs) break;
    W = addM(W, G, -eta); b = b.map((v, j) => v - eta * gb[j]);
  }
  const acc = FRUITS.filter(([a, c, k]) => argmax(fwd(W, b, [a, c])) === k).length / FRUITS.length;
  return { losses, W, b, acc };
};
const lrZone = r => { const L = r.losses, up = L.some((v, i) => i && v > L[i - 1] + 1e-9), mx = Math.max(...L), fin = L[L.length - 1];
  return mx > 1.5 * L[0] || fin > 1.0 ? 'bad' : up || fin > 0.5 ? 'mid' : 'ok'; };
const numIn = v => { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; };
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };

const MATHLAB = [
  { t: 'Weight-matrix explorer: move the decision lines', tag: 'Step 3',
    intro: { word: 'Decision regions of W', plain: 'Each row of W is one scorer. Changing a weight tilts that scorer\'s plane, so the borders where two scores are equal move. Try to put every fruit in its own colour.',
      maths: `${T(R`z_j = w_{j1}x_1 + w_{j2}x_2 + b_j`)}; border ${T(R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`)}; a fruit of class c is safe when its margin ${T(R`z_c - \max_{j \ne c} z_j`)} is large.`,
      ml: 'Training does exactly this search automatically: it nudges the 9 numbers until every training fruit is on its own side, with some room to spare.',
      eg: 'Trained W = [[−2, 3], [0, −4], [2, 2]], b = (3, 3, −4): all 9 fruits correct; the weakest is the guava (2.2, 0.3) with margin 0.8.',
      tg: { plain: 'W-oda ovvoru row-um oru scorer. Oru weight-a maatthunaa andha scorer-oda plane saayum, so rendu scores equal aagura borders nagarum. Ovvoru pazhathaiyum adhoda colour-la poda try pannunga.',
        maths: `${T(R`z_j = w_{j1}x_1 + w_{j2}x_2 + b_j`)}; border ${T(R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`)}; class c pazhathukku margin ${T(R`z_c - \max_{j \ne c} z_j`)} periyadhaa irundhaa safe.`,
        ml: 'Training indha thedalai thaane pannum: ovvoru training pazhamum thannoda pakkam, konjam idaivelai-oda varra varaikkum 9 numbers-a nagatthum.',
        eg: 'Trained W = [[−2, 3], [0, −4], [2, 2]], b = (3, 3, −4): 9 pazhangalum correct; weak-aanadhu guava (2.2, 0.3), margin 0.8.' } },
    say: 'Move the nine sliders (two weights and a bias for each fruit unit). The picture shows the three regions and borders, the verdict uses the accuracy and the smallest margin, and the table lists every fruit (the weakest one is highlighted).',
    say_tg: 'Onbadhu sliders-a nagatthunga (ovvoru fruit unit-kkum rendu weights, oru bias). Picture moonu regions, borders kaattum; verdict accuracy-um chinna margin-um vechu sollum; table ovvoru pazhathaiyum kaattum (weak-aanadhu highlight).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="rhost"></div>${LEGEND}<div class="zlegend"><span class="z-ok">✅ ${L2('Safe: 9/9 correct with margin ≥ 0.5', 'Safe: 9/9 correct, margin ≥ 0.5')}</span><span class="z-mid">⚠ ${L2('Careful: 9/9 but a fruit sits on a border, or 7–8 correct', 'Care-aa: 9/9 aana oru pazham border mela, illa 7–8 correct')}</span><span class="z-bad">❌ ${L2('Not safe: 6 or fewer correct', 'Safe illa: 6 illa kammi correct')}</span></div></div>
        <div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${CLS.map((c, j) => `<div><b style="color:${COL[j]}">${c}</b><div class="sl${j}"></div></div>`).join('')}</div><div class="zv"></div><div class="mlwork"></div></div></div>
        <div class="outlab">${L2('Every fruit with the current W (impact table)', 'Ippo irukura W-oda ovvoru pazhamum (impact table)')}</div><div class="imp"></div>`;
      const W = WT.map(r => r.slice()), b = BT.slice();
      const go = () => {
        el.querySelector('.rhost').innerHTML = regionSVG(W, b);
        const rows = FRUITS.map(([a, c, k]) => { const z = fwd(W, b, [a, c]), m = z[k] - Math.max(...z.filter((_, j) => j !== k)); return { a, c, k, z, p: argmax(z), m }; });
        const nOk = rows.filter(r => r.p === r.k && r.m > 0).length, minM = Math.min(...rows.map(r => r.m)), weak = rows.reduce((w, r, i) => r.m < rows[w].m ? i : w, 0);
        const z = nOk === 9 && minM >= 0.5 ? 'ok' : nOk >= 7 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Safe.</b> All 9 fruits are in their own region and the closest one is still ${g(minM, 2)} score units from a border.`, `✅ <b>Safe.</b> 9 pazhangalum thannoda region-la; kitta irukura pazham kooda border-la irundhu ${g(minM, 2)} score units thoorathula.`) : z === 'mid' ? L2(`⚠ <b>Careful.</b> ${nOk}/9 correct; the weakest fruit (${rows[weak].a}, ${rows[weak].c}) has margin ${g(minM, 2)}. A slightly different fruit could fall into the wrong bin.`, `⚠ <b>Care-aa.</b> ${nOk}/9 correct; weak pazham (${rows[weak].a}, ${rows[weak].c}) margin ${g(minM, 2)}. Konjam vera maadhiri pazham thappu bin-la vizhalaam.`) : L2(`❌ <b>Not safe.</b> Only ${nOk}/9 correct. Look at the red rings and raise the row of their true class.`, `❌ <b>Safe illa.</b> ${nOk}/9 dhaan correct. Red rings-a paarunga; avanga true class row-a yetthunga.`)}</div>`;
        const bd = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => tex(`${CLS[i][0]}|${CLS[j][0]}:\\ ${g(W[i][0] - W[j][0], 2)}x_1 + ${g(W[i][1] - W[j][1], 2)}x_2 + ${g(b[i] - b[j], 2)} = 0`).replace(/\+ -/g, '- '));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${nOk}/9 ${L2('correct', 'correct')}</div>${tex(`W = ${matT(W, 2)},\\quad b = ${vecT(b, 2)}`)}<p class="stepinfo">${L2('Borders (z_i = z_j):', 'Borders (z_i = z_j):')}</p>${bd.join('')}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x</th><th>${L2('true', 'true')}</th><th>z = Wx + b</th><th>${L2('predicted', 'predicted')}</th><th>margin</th><th>zone</th></tr>${rows.map((r, i) => `<tr class="${i === weak ? 'cur' : ''}"><td>(${r.a}, ${r.c})</td><td style="color:${COL[r.k]}">${CLS[r.k]}</td><td>(${r.z.map(v => g(v, 2)).join(', ')})</td><td>${CLS[r.p]}</td><td>${g(r.m, 2)}</td><td>${r.m >= 0.5 ? '✅' : r.m > 0 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      CLS.forEach((c, j) => {
        const host = el.querySelector('.sl' + j);
        MK.slider(host, { label: `w${j + 1}1`, min: -5, max: 5, step: 0.1, value: W[j][0], onInput: v => { W[j][0] = v; go(); } });
        MK.slider(host, { label: `w${j + 1}2`, min: -5, max: 5, step: 0.1, value: W[j][1], onInput: v => { W[j][1] = v; go(); } });
        MK.slider(host, { label: `b${j + 1}`, min: -6, max: 6, step: 0.1, value: b[j], onInput: v => { b[j] = v; go(); } });
      });
      go();
    } },

  { t: 'Softmax output bars for a chosen fruit', tag: 'Step 2',
    intro: { word: 'Softmax probabilities', plain: 'Pick any weight and colour. The machine gives three scores; softmax turns them into three "how sure" bars that add up to 100%. Near a border two bars are almost equal: the machine is unsure.',
      maths: `${T(R`y_j = e^{z_j} / \sum_l e^{z_l}`)}. On a border ${T(R`z_i = z_j`)}, so ${T(R`y_i = y_j`)}; far from every border one ${T('y_j')} is close to 1.`,
      ml: 'A real sorter sends fruits with a low top probability to a "check by hand" tray instead of guessing. That threshold is a design choice.',
      eg: 'x = (2, 0): y = (0.017, 0.936, 0.047) → guava, sure. x = (1.5, 0.5): y = (0.547, 0.332, 0.122) → lemon, unsure.',
      tg: { plain: 'Edhaavadhu weight, colour choose pannunga. Machine moonu scores kudukkum; softmax adha add panna 100% varra moonu "evlo sure" bars-aa maatthum. Border kitta rendu bars kittatthatta equal: machine-ku sandhegam.',
        maths: `${T(R`y_j = e^{z_j} / \sum_l e^{z_l}`)}. Border mela ${T(R`z_i = z_j`)}, so ${T(R`y_i = y_j`)}; ella border-la irundhum thoorathula oru ${T('y_j')} 1 kitta.`,
        ml: 'Real sorter top probability kammi-aana pazhangalai guess pannaama "kaiyaala check" tray-ku anuppum. Andha threshold oru design choice.',
        eg: 'x = (2, 0): y = (0.017, 0.936, 0.047) → guava, sure. x = (1.5, 0.5): y = (0.547, 0.332, 0.122) → lemon, sandhegam.' } },
    say: 'Move <b>x1</b> (weight) and <b>x2</b> (colour). You see the point on the region map, the three scores and softmax bars, and a graph of the three probabilities along the weight axis at the current colour, with its confidence zones.',
    say_tg: '<b>x1</b> (weight), <b>x2</b> (colour) nagatthunga. Region map-la point, moonu scores, softmax bars, ippo irukura colour-la weight axis vazhiyaa moonu probabilities graph (confidence zones-oda) ellam theriyum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="rhost"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Sure: top probability ≥ 0.8', 'Sure: top probability ≥ 0.8')}</span><span class="z-mid">⚠ ${L2('Careful: 0.5 to 0.8', 'Care-aa: 0.5 – 0.8')}</span><span class="z-bad">❌ ${L2('Not safe: below 0.5, send to the check tray', 'Safe illa: 0.5-ku keezha, check tray-ku anuppu')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="bars"></div><div class="mlwork"></div></div></div>
        <div class="outlab">${L2('Along the weight axis at this colour (impact table)', 'Indha colour-la weight axis vazhiyaa (impact table)')}</div><div class="imp"></div>`;
      let x1 = 1.5, x2 = 0.5;
      const zoneOf = p => p >= 0.8 ? 'ok' : p >= 0.5 ? 'mid' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 4], y: [0, 1.05], xlabel: 'x1 = weight (×100 g)', ylabel: 'probability', h: 260 });
      const go = () => {
        const x = [x1, x2], z = fwd(WT, BT, x), y = softmax(z), m = argmax(y), zn = zoneOf(y[m]);
        el.querySelector('.rhost').innerHTML = regionSVG(WT, BT, { hi: x, h: 220 });
        const BANDS = []; let cur = null;
        for (let k = 0; k <= 80; k++){ const xv = k / 20, yy = softmax(fwd(WT, BT, [xv, x2])), zz = zoneOf(Math.max(...yy)); if (!cur || cur.z !== zz){ cur = { x1: xv, x2: xv, z: zz }; BANDS.push(cur); } cur.x2 = Math.min(4, xv + 0.05); }
        pl.draw({ bands: BANDS.map(B => ({ x1: B.x1, x2: B.x2, color: B.z === 'ok' ? '#0f766e' : B.z === 'mid' ? '#d97706' : '#c9403a' })), fns: [0, 1, 2].map(j => ({ f: xv => softmax(fwd(WT, BT, [xv, x2]))[j], color: COL[j], width: 3, label: CLS[j] })), points: [{ x: x1, y: y[m], label: `${CLS[m]} ${g(y[m], 3)}`, color: COL[m] }], vlines: [{ x: x1, label: `x1 = ${g(x1, 2)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ <b>${CLS[m]}, sure</b> (${pct(y[m])}). The point is far from every border.`, `✅ <b>${CLS[m]}, sure</b> (${pct(y[m])}). Point ella border-la irundhum thooram.`) : zn === 'mid' ? L2(`⚠ <b>${CLS[m]}, but only ${pct(y[m])}.</b> The point is near a border; a small error in weighing could change the bin.`, `⚠ <b>${CLS[m]}, aana ${pct(y[m])} dhaan.</b> Point border kitta; weigh panradhula chinna thappu bin-a maatthalaam.`) : L2(`❌ <b>Unsure: the top bar is only ${pct(y[m])}.</b> Close to where three regions meet. A careful machine sends this fruit to the check tray.`, `❌ <b>Sandhegam: top bar ${pct(y[m])} dhaan.</b> Moonu regions sandhikkura idam kitta. Careful machine indha pazhathai check tray-ku anuppum.`)}</div>`;
        el.querySelector('.bars').innerHTML = CLS.map((c, j) => `<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><b style="width:56px;color:${COL[j]}">${c}</b><div style="flex:1;background:#f1f5f9;border-radius:6px;height:18px"><div style="width:${(y[j] * 100).toFixed(1)}%;background:${COL[j]};height:18px;border-radius:6px"></div></div><span style="width:58px;text-align:right">${g(y[j], 3)}</span></div>`).join('');
        const E = z.map(v => Math.exp(v)), S = sum(E);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${CLS[m]} ${pct(y[m])}</div>${tex(`z = Wx + b = ${rowT(z, 3)}`)}${tex(`e^{z} = ${rowT(E, 3)},\\ \\sum = ${g(S, 3)}`)}${tex(`y = e^{z}/\\sum = ${rowT(y, 3)}`)}`;
        const XS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5], near = XS.reduce((a, v) => Math.abs(v - x1) < Math.abs(a - x1) ? v : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x1</th><th>z</th><th>y = softmax(z)</th><th>${L2('bin', 'bin')}</th><th>zone</th></tr>${XS.map(v => { const zz = fwd(WT, BT, [v, x2]), yy = softmax(zz), mm = argmax(yy); return `<tr class="${v === near ? 'cur' : ''}"><td>${v}</td><td>(${zz.map(q => g(q, 2)).join(', ')})</td><td>(${yy.map(q => g(q, 3)).join(', ')})</td><td>${CLS[mm]}</td><td>${ZI[zoneOf(yy[mm])]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'x1 = weight (×100 g)', min: 0, max: 4, step: 0.05, value: x1, onInput: v => { x1 = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'x2 = colour score', min: 0, max: 1.2, step: 0.02, value: x2, onInput: v => { x2 = v; go(); } });
      go();
    } },

  { t: 'Learning rate and the loss curve', tag: 'Training',
    intro: { word: 'Learning rate η', plain: 'η is the size of each step down the loss hill. Tiny steps: you get there very slowly. Good steps: the loss falls smoothly. Huge steps: you jump over the valley and the loss jumps up before (maybe) settling.',
      maths: `${T(R`W \leftarrow W - \eta\,\tfrac1N (Y - T)^T X`)}. Each step changes the loss by about ${T(R`-\eta\,\|\nabla L\|^2`)} only when ${T(R`\eta`)} is small enough; too large a step overshoots.`,
      ml: 'Choosing η is the first thing to tune in every neural network. Scaling the inputs makes one η suit all weights.',
      eg: 'On the 9 fruits from W = 0: η = 0.01 → loss still 1.01 after 60 epochs; η = 1 → 0.15, smooth; η = 3 → loss jumps to 4.1 first.',
      tg: { plain: 'η = loss malai-la irangura ovvoru step-oda size. Romba chinna steps: romba mella poagum. Nalla steps: loss smooth-aa irangum. Romba periya steps: pallaththa thaandi kudhichu, loss mela yeri appuram (maybe) settle aagum.',
        maths: `${T(R`W \leftarrow W - \eta\,\tfrac1N (Y - T)^T X`)}. ${T(R`\eta`)} podhumaana alavu chinnadhaa irundhaa dhaan ovvoru step-um loss-a ${T(R`-\eta\,\|\nabla L\|^2`)} alavukku korakkum; romba periya step overshoot aagum.`,
        ml: 'Ella neural network-layum modhalla tune panra vishayam η. Inputs-a scale pannaa oru η ella weights-kkum set aagum.',
        eg: '9 pazhangal, W = 0-la irundhu: η = 0.01 → 60 epochs-ku appuram loss innum 1.01; η = 1 → 0.15, smooth; η = 3 → loss modhalla 4.1-ku kudhikkum.' } },
    say: 'Move <b>η</b>. The top graph is the loss over 60 epochs of batch gradient descent on the 9 fruits (from W = 0). The bottom graph shows the final loss for every η with its zone. Press <b>Start the tour</b> for the three regimes.',
    say_tg: '<b>η</b>-a nagatthunga. Mela graph 9 pazhangal mela 60 epochs batch gradient descent loss (W = 0-la irundhu). Keezha graph ovvoru η-kkum final loss, adhoda zone. Moonu regimes-ku <b>Start the tour</b> press pannunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plothost2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Safe: loss falls smoothly below 0.5', 'Safe: loss smooth-aa 0.5-ku keezha')}</span><span class="z-mid">⚠ ${L2('Careful: slow, or bumps up on the way', 'Care-aa: mella, illa vazhila mela yerum')}</span><span class="z-bad">❌ ${L2('Not safe: hardly learns, or jumps far up', 'Safe illa: kathukkala, illa romba mela kudhikkum')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div>
        <div class="outlab">${L2('What happens when η changes (impact table)', 'η maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const EP = 60, clip = v => Math.min(v, 3.15);
      const GRID = []; for (let k = 1; k <= 50; k++) GRID.push(k / 10);
      const RG = GRID.map(e => ({ e, r: trainBatch(e, EP) })); RG.forEach(o => { o.z = lrZone(o.r); });
      const BANDS = []; let cb = null;
      RG.forEach((o, i) => { const x1 = i ? (RG[i - 1].e + o.e) / 2 : 0, x2 = i < RG.length - 1 ? (o.e + RG[i + 1].e) / 2 : 5; if (!cb || cb.z !== o.z){ cb = { x1, x2, z: o.z }; BANDS.push(cb); } else cb.x2 = x2; });
      const bandsC = BANDS.map(B => ({ x1: B.x1, x2: B.x2, color: B.z === 'ok' ? '#0f766e' : B.z === 'mid' ? '#d97706' : '#c9403a', label: ZI[B.z] }));
      const finSeg = RG.slice(1).map((o, i) => ({ x1: RG[i].e, y1: clip(RG[i].r.losses[EP]), x2: o.e, y2: clip(o.r.losses[EP]), color: '#2e44b8', width: 2.5 }));
      const plA = MK.plot(el.querySelector('.plothost'), { x: [0, EP], y: [0, 3.2], xlabel: 'epoch', ylabel: 'cross-entropy loss', h: 250 });
      const plB = MK.plot(el.querySelector('.plothost2'), { x: [0, 5], y: [0, 1.2], xlabel: 'learning rate η', ylabel: 'loss after 60 epochs', bands: bandsC, segs: finSeg, h: 230 });
      let eta = 1;
      const curve = r => r.losses.slice(1).map((v, i) => ({ x1: i, y1: clip(r.losses[i]), x2: i + 1, y2: clip(v), color: '#c9403a', width: 2.5 }));
      const V = { ok: (r, e) => L2(`✅ <b>η = ${e}: safe.</b> The loss falls every epoch, from 1.099 to ${g(r.losses[EP], 3)}; ${Math.round(r.acc * 9)}/9 fruits correct.`, `✅ <b>η = ${e}: safe.</b> Ovvoru epoch-um loss irangudhu, 1.099-la irundhu ${g(r.losses[EP], 3)}; ${Math.round(r.acc * 9)}/9 pazhangal correct.`),
        mid: (r, e) => r.losses.some((v, i) => i && v > r.losses[i - 1] + 1e-9) ? L2(`⚠ <b>η = ${e}: careful.</b> The loss goes <b>up</b> on some epochs (peak ${g(Math.max(...r.losses), 3)}) before it settles at ${g(r.losses[EP], 3)}. A slightly bigger η may blow up.`, `⚠ <b>η = ${e}: care-aa.</b> Sila epochs-la loss <b>mela yerudhu</b> (peak ${g(Math.max(...r.losses), 3)}), appuram ${g(r.losses[EP], 3)}-la settle. Konjam periya η vedikkalaam.`) : L2(`⚠ <b>η = ${e}: careful, slow.</b> After 60 epochs the loss is still ${g(r.losses[EP], 3)}. It works, but needs many more epochs.`, `⚠ <b>η = ${e}: care-aa, mella.</b> 60 epochs-ku appuram loss innum ${g(r.losses[EP], 3)}. Work aagum, aana innum niraiya epochs venum.`),
        bad: (r, e) => r.losses[EP] > 1.0 ? L2(`❌ <b>η = ${e}: not safe (too small).</b> After 60 epochs the loss is ${g(r.losses[EP], 3)}, hardly below ln 3 = 1.099. The machine has learnt almost nothing.`, `❌ <b>η = ${e}: safe illa (romba chinnadhu).</b> 60 epochs-ku appuram loss ${g(r.losses[EP], 3)}, ln 3 = 1.099-ku konjam dhaan keezha. Machine kittatthatta onnum kathukkala.`) : L2(`❌ <b>η = ${e}: not safe (too big).</b> The first steps overshoot and the loss jumps to ${g(Math.max(...r.losses), 3)}, far above the start (1.099). On harder data this diverges.`, `❌ <b>η = ${e}: safe illa (romba periyadhu).</b> First steps overshoot aagi loss ${g(Math.max(...r.losses), 3)}-ku kudhikkudhu, start (1.099)-a vida romba mela. Kashtamaana data-la idhu diverge aagum.`) };
      const go = () => {
        const r = trainBatch(eta, EP), z = lrZone(r);
        plA.draw({ segs: curve(r), hlines: [{ y: Math.log(3), label: 'ln 3 = 1.099 (W = 0)' }], points: [{ x: EP, y: clip(r.losses[EP]), label: g(r.losses[EP], 3), color: '#c9403a', left: true }] });
        plB.draw({ points: [{ x: eta, y: clip(r.losses[EP]), label: `η = ${eta}`, color: '#c9403a' }], vlines: [{ x: eta }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${V[z](r, eta)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">L₆₀ = ${g(r.losses[EP], 3)}</div>${tex(`W_{60} = ${matT(r.W, 2)},\\ b_{60} = ${vecT(r.b, 2)}`)}<p class="stepinfo">${L2(`accuracy ${Math.round(r.acc * 9)}/9 · loss after 1, 2, 5 epochs: ${[1, 2, 5].map(k => g(r.losses[k], 3)).join(', ')}`, `accuracy ${Math.round(r.acc * 9)}/9 · 1, 2, 5 epochs-ku appuram loss: ${[1, 2, 5].map(k => g(r.losses[k], 3)).join(', ')}`)}</p>`;
        const ES = [0.01, 0.05, 0.1, 0.3, 0.5, 1, 1.5, 2, 3, 5], near = ES.reduce((a, v) => Math.abs(v - eta) < Math.abs(a - eta) ? v : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('loss after 5', '5-ku appuram loss')}</th><th>${L2('highest loss', 'adhiga loss')}</th><th>${L2('loss after 60', '60-ku appuram loss')}</th><th>${L2('correct', 'correct')}</th><th>zone</th></tr>${ES.map(e => { const q = trainBatch(e, EP); return `<tr class="${e === near ? 'cur' : ''}"><td>${e}</td><td>${g(q.losses[5], 3)}</td><td>${g(Math.max(...q.losses), 3)}</td><td>${g(q.losses[EP], 3)}</td><td>${Math.round(q.acc * 9)}/9</td><td>${ZI[lrZone(q)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'learning rate η', min: 0.01, max: 5, step: 0.01, value: eta, onInput: v => { eta = v; go(); } });
      go();
      const show = e => { const r = trainBatch(e, EP); return { segs: curve(r), hlines: [{ y: Math.log(3), label: 'ln 3' }], points: [{ x: EP, y: clip(r.losses[EP]), label: `η = ${e}: ${g(r.losses[EP], 3)}`, color: '#c9403a', left: true }] }; };
      MK.tour(el.querySelector('.tourh'), plA, [
        { t: L2('<b>1 · The start.</b> With W = 0 every fruit gets (1/3, 1/3, 1/3), so the loss is ln 3 = 1.099 for every η.', '<b>1 · Start.</b> W = 0-la ovvoru pazhathukkum (1/3, 1/3, 1/3), so ella η-kkum loss ln 3 = 1.099.'), tex: R`L_0 = -\ln \tfrac13 = 1.0986`, draw: show(0.01) },
        { t: L2('<b>2 · Too small (η = 0.01).</b> Each step is tiny: after 60 epochs the loss has hardly moved.', '<b>2 · Romba chinnadhu (η = 0.01).</b> Ovvoru step-um romba chinnadhu: 60 epochs-ku appuram loss kittatthatta nagaralai.'), tex: R`\Delta W = -0.01\,\nabla L \approx 0`, draw: show(0.01) },
        { t: L2('<b>3 · Good (η = 1).</b> The loss falls every epoch and all 9 fruits become correct.', '<b>3 · Nalladhu (η = 1).</b> Ovvoru epoch-um loss irangudhu, 9 pazhangalum correct aagudhu.'), tex: R`L_{60} \approx 0.15,\ \ 9/9`, draw: show(1) },
        { t: L2('<b>4 · Too big (η = 3).</b> The first steps jump over the valley: the loss shoots up to about 4 before it comes down.', '<b>4 · Romba periyadhu (η = 3).</b> First steps pallaththa thaandi kudhikkudhu: loss kittatthatta 4-ku yeri appuram irangudhu.'), tex: R`L_2 \approx 4.08 > L_0`, draw: show(3) },
        { t: L2('<b>5 · The rule of thumb.</b> Start with η that makes the loss fall smoothly; if it bumps up, halve η; if it barely moves, double η.', '<b>5 · Rule of thumb.</b> Loss smooth-aa irangura η-la start pannunga; mela yerinaa η-a paadhi pannunga; nagaralainaa η-a double pannunga.'), tex: R`\text{bump} \Rightarrow \eta/2,\quad \text{flat} \Rightarrow 2\eta`, draw: show(0.5) },
      ], { title: L2('Three learning-rate regimes (on the top graph)', 'Moonu learning-rate regimes (mela graph-la)'), onEnd: go });
    } },

  { t: 'One-hot target builder and the loss', tag: 'Step 2',
    intro: { word: 'One-hot target and cross-entropy', plain: 'Choose how many classes there are and which one is true: you get the one-hot target. Then say how much probability the network gives to the true class and see the loss.',
      maths: `${T(R`t = e_c`)}, ${T(R`L_{CE} = -\ln y_c`)}, ${T(R`L_{SSE} = \sum_j (t_j - y_j)^2`)}. A network that knows nothing gives ${T(R`y_c = 1/k`)}, so ${T(R`L = \ln k`)}.`,
      ml: 'In numpy: np.eye(k)[c]. The ln k baseline tells you whether training has started to work: the loss must fall below it.',
      eg: 'k = 3, true class 2: t = (0, 0, 1). y_c = 0.9 → L = 0.105; y_c = 1/3 → 1.099 = ln 3; y_c = 0.05 → 2.996.',
      tg: { plain: 'Evlo classes, edhu true nu choose pannunga: one-hot target kidaikkum. Appuram network true class-ku evlo probability kudukkudhu nu sollunga, loss-a paarunga.',
        maths: `${T(R`t = e_c`)}, ${T(R`L_{CE} = -\ln y_c`)}, ${T(R`L_{SSE} = \sum_j (t_j - y_j)^2`)}. Onnum theriyaadha network ${T(R`y_c = 1/k`)} kudukkum, so ${T(R`L = \ln k`)}.`,
        ml: 'numpy-la: np.eye(k)[c]. ln k baseline training work aaga start aachaa nu sollum: loss adhukku keezha poaganum.',
        eg: 'k = 3, true class 2: t = (0, 0, 1). y_c = 0.9 → L = 0.105; y_c = 1/3 → 1.099 = ln 3; y_c = 0.05 → 2.996.' } },
    say: 'Type the number of classes <b>k</b> and the true class <b>c</b> (counting from 0). Move <b>y_c</b>, the probability the network gives to the true class (the rest is shared equally). See t, y, t − y, the cross-entropy and the squared error, and the loss curve with its zones.',
    say_tg: 'Classes ennikkai <b>k</b>, true class <b>c</b> (0-la irundhu ennunga) type pannunga. <b>y_c</b>-a nagatthunga: network true class-ku kudukkura probability (meedhi samamaa pirikkappadum). t, y, t − y, cross-entropy, squared error, zones-oda loss curve paarunga.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>k (${L2('classes', 'classes')}) <input type="number" data-k min="2" max="10" step="1" value="3"></label><label>c (${L2('true class', 'true class')}) <input type="number" data-c min="0" step="1" value="2"></label></div>
        <div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Good: y_c ≥ 0.7 (loss < 0.36)', 'Nalladhu: y_c ≥ 0.7 (loss < 0.36)')}</span><span class="z-mid">⚠ ${L2('Careful: 0.4 ≤ y_c < 0.7', 'Care-aa: 0.4 ≤ y_c < 0.7')}</span><span class="z-bad">❌ ${L2('Bad: y_c < 0.4, often a wrong answer', 'Mosam: y_c < 0.4, perumbaalum thappu answer')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div>
        <div class="outlab">${L2('Loss for different y_c (impact table)', 'Vera vera y_c-ku loss (impact table)')}</div><div class="imp"></div>`;
      let p = 0.6;
      const kin = el.querySelector('[data-k]'), cin = el.querySelector('[data-c]');
      const zoneOf = q => q >= 0.7 ? 'ok' : q >= 0.4 ? 'mid' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 4], xlabel: 'y_c = probability of the true class', ylabel: 'loss', h: 260,
        bands: [{ x1: 0, x2: 0.4, color: '#c9403a', label: '❌' }, { x1: 0.4, x2: 0.7, color: '#d97706', label: '⚠' }, { x1: 0.7, x2: 1, color: '#0f766e', label: '✅' }] });
      const go = () => {
        const k = Math.min(10, Math.max(2, Math.round(numIn(kin.value) || 3))), c = Math.min(k - 1, Math.max(0, Math.round(numIn(cin.value))));
        const t = oneHot(k, c), y = t.map(v => v ? p : (1 - p) / (k - 1)), d = t.map((v, j) => v - y[j]), L = -Math.log(p), S = sum(d.map(v => v * v)), zn = zoneOf(p);
        pl.draw({ fns: [{ f: q => -Math.log(Math.max(q, 1e-9)), color: '#c9403a', width: 3, label: 'cross-entropy −ln y_c' }, { f: q => (1 - q) ** 2 + (k - 1) * ((1 - q) / (k - 1)) ** 2, color: '#2e44b8', width: 2.5, dash: true, label: 'squared error' }], points: [{ x: p, y: Math.min(L, 3.95), label: `L = ${g(L, 3)}`, color: '#c9403a' }], hlines: [{ y: Math.log(k), label: `ln k = ${g(Math.log(k), 3)}` }], vlines: [{ x: 1 / k, label: '1/k' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ <b>Good.</b> The true class gets ${pct(p)}; the loss ${g(L, 3)} is well below the "knows nothing" level ln ${k} = ${g(Math.log(k), 3)}.`, `✅ <b>Nalladhu.</b> True class-ku ${pct(p)}; loss ${g(L, 3)} "onnum theriyaadhu" level ln ${k} = ${g(Math.log(k), 3)}-a vida romba keezha.`) : zn === 'mid' ? L2(`⚠ <b>Careful.</b> ${pct(p)} for the true class: probably the right answer, but not confidently. Loss ${g(L, 3)}.`, `⚠ <b>Care-aa.</b> True class-ku ${pct(p)}: perumbaalum correct, aana confident illa. Loss ${g(L, 3)}.`) : L2(`❌ <b>Bad.</b> Only ${pct(p)} for the true class${p < 1 / k ? ', even less than guessing (1/' + k + ')' : ''}. Loss ${g(L, 3)}: the gradient y − t is large, so training will push hard here.`, `❌ <b>Mosam.</b> True class-ku ${pct(p)} dhaan${p < 1 / k ? ', guess (1/' + k + ')-a vida kammi' : ''}. Loss ${g(L, 3)}: gradient y − t periyadhu, so training inga gattiyaa thallum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">L = ${g(L, 3)}</div>${tex(`t = \\text{one-hot}(${c}) = ${rowT(t, 0)}`)}${tex(`y = ${rowT(y, 3)}`)}${tex(`t - y = ${rowT(d, 3)}`)}${tex(`L_{CE} = -\\ln ${g(p, 3)} = ${g(L, 3)},\\quad L_{SSE} = ${g(S, 3)}`)}<p class="stepinfo"><code>np.eye(${k})[${c}]</code> → [${t.map(v => v + '.').join(' ')}]</p>`;
        const PS = [0.05, 0.1, 1 / k, 0.4, 0.6, 0.8, 0.95, 0.99].sort((a, b) => a - b), near = PS.reduce((a, v) => Math.abs(v - p) < Math.abs(a - p) ? v : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>y_c</th><th>${L2('cross-entropy', 'cross-entropy')}</th><th>${L2('squared error', 'squared error')}</th><th>zone</th></tr>${PS.map(q => `<tr class="${q === near ? 'cur' : ''}"><td>${g(q, 3)}${Math.abs(q - 1 / k) < 1e-12 ? ' (1/k)' : ''}</td><td>${g(-Math.log(q), 3)}</td><td>${g((1 - q) ** 2 + (k - 1) * ((1 - q) / (k - 1)) ** 2, 3)}</td><td>${ZI[zoneOf(q)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'y_c (probability of the true class)', min: 0.01, max: 0.99, step: 0.01, value: p, onInput: v => { p = v; go(); } });
      kin.oninput = go; cin.oninput = go;
      go();
    } },

  { t: 'Solve it by hand: one matrix update', tag: 'Exam working',
    intro: { word: 'The single-layer update, step by step', plain: 'Type the weights, the biases, one input, its true class and the learning rate from your question. Every exam step appears: scores, outputs, error, outer product, new W and b, and the loss before and after.',
      maths: 'Softmax: z = Wx + b → y = softmax(z) → L = −ln y_c → g = y − t → ΔW = −η g xᵀ, Δb = −η g. Linear (delta rule): y = Wx + b → e = t − y → ΔW = η e xᵀ, Δb = η e.',
      ml: 'numpy does exactly this in four lines (W @ x + b, softmax, y - t, np.outer). The by-hand steps are what the exam asks for.',
      eg: 'W = 0, b = 0, x = (3, 1), mango (class 2), η = 0.3, softmax: ΔW = [[−0.3, −0.1], [−0.3, −0.1], [0.6, 0.2]], loss 1.0986 → 0.0712.',
      tg: { plain: 'Unga question-la irukura weights, biases, oru input, adhoda true class, learning rate type pannunga. Ovvoru exam step-um varum: scores, outputs, error, outer product, pudhu W, b, munnaadi-um appuram-um loss.',
        maths: 'Softmax: z = Wx + b → y = softmax(z) → L = −ln y_c → g = y − t → ΔW = −η g xᵀ, Δb = −η g. Linear (delta rule): y = Wx + b → e = t − y → ΔW = η e xᵀ, Δb = η e.',
        ml: 'numpy idhaiye naalu lines-la pannum (W @ x + b, softmax, y - t, np.outer). Kaiyaala panra steps dhaan exam kekkum.',
        eg: 'W = 0, b = 0, x = (3, 1), mango (class 2), η = 0.3, softmax: ΔW = [[−0.3, −0.1], [−0.3, −0.1], [0.6, 0.2]], loss 1.0986 → 0.0712.' } },
    say: 'Fill in the 3 × 2 matrix W, the biases b, the input x, the true class (0, 1 or 2), η and choose <b>softmax</b> or <b>linear (delta rule)</b>. The working below updates as you type; the impact table shows the loss after the update for other η.',
    say_tg: '3 × 2 matrix W, biases b, input x, true class (0, 1, 2), η fill pannunga; <b>softmax</b> illa <b>linear (delta rule)</b> choose pannunga. Type panna panna keezha working update aagum; impact table vera η-kku update-ku appuram loss kaattum.',
    widget(el){
      const DEF = { w: [[0, 0], [0, 0], [0, 0]], b: [0, 0, 0], x: [3, 1], c: 2, eta: 0.3 };
      const inp = (attr, v) => `<input type="number" ${attr} step="any" value="${v}" style="width:64px">`;
      el.innerHTML = `<div class="chips"><button data-mode="sm" class="on">${L2('softmax + cross-entropy', 'softmax + cross-entropy')}</button><button data-mode="lin">${L2('linear outputs (delta rule)', 'linear outputs (delta rule)')}</button></div>
        <div class="calcin" style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div><b>W</b> (3 × 2)${[0, 1, 2].map(j => `<div>${inp(`data-w="${j}0"`, DEF.w[j][0])} ${inp(`data-w="${j}1"`, DEF.w[j][1])}</div>`).join('')}</div>
        <div><b>b</b>${[0, 1, 2].map(j => `<div>${inp(`data-b="${j}"`, DEF.b[j])}</div>`).join('')}</div>
        <div><b>x</b><div>${inp('data-x="0"', DEF.x[0])} ${inp('data-x="1"', DEF.x[1])}</div><b>${L2('true class c', 'true class c')}</b><div>${inp('data-cls', DEF.c)}</div><b>η</b><div>${inp('data-eta', DEF.eta)}</div></div></div>
        <div class="zlegend"><span class="z-ok">✅ ${L2('Loss falls a lot: good step', 'Loss nallaa irangudhu: nalla step')}</span><span class="z-mid">⚠ ${L2('Loss falls only a little (η small) or barely', 'Loss konjam dhaan irangudhu (η chinnadhu)')}</span><span class="z-bad">❌ ${L2('Loss goes up: η too big (overshoot)', 'Loss yerudhu: η romba periyadhu (overshoot)')}</span></div>
        <div class="zv"></div><div class="mlwork"></div><div class="outlab">${L2('Loss after one update for other η (impact table)', 'Vera η-kku oru update-ku appuram loss (impact table)')}</div><div class="imp"></div>`;
      let mode = 'sm';
      const rd = sel => numIn((el.querySelector(sel) || {}).value);
      const go = () => {
        const W = [0, 1, 2].map(j => [rd(`[data-w="${j}0"]`), rd(`[data-w="${j}1"]`)]), b = [0, 1, 2].map(j => rd(`[data-b="${j}"]`)), x = [rd('[data-x="0"]'), rd('[data-x="1"]')];
        const c = Math.min(2, Math.max(0, Math.round(rd('[data-cls]')))), eta = rd('[data-eta]');
        const box = el.querySelector('.mlwork');
        if ([...W.flat(), ...b, ...x].some(v => Math.abs(v) > 1000) || Math.abs(eta) > 100){ box.innerHTML = `<div class="warn">${L2('Keep the numbers exam-sized (|value| ≤ 1000, η ≤ 100).', 'Numbers exam size-la vechukonga (|value| ≤ 1000, η ≤ 100).')}</div>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const rowsZ = W.map((r, j) => `${g(r[0])}(${g(x[0])}) + ${g(r[1])}(${g(x[1])}) + ${g(b[j])} = ${g(r[0] * x[0] + r[1] * x[1] + b[j])}`);
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Scores z = Wx + b, one row at a time:', 'Scores z = Wx + b, oru row oru neram:')}</div><div class="mh-sm">${rowsZ.map((s, j) => `<div>z<sub>${j + 1}</sub> = ${escH(s)}</div>`).join('')}</div></li>`;
        let before, after, lossName;
        if (mode === 'sm'){
          const r = stepSM(W, b, x, c, eta), E = r.z.map(v => Math.exp(v - Math.max(...r.z)));
          before = r.loss; after = r.loss2; lossName = 'L = −ln y_c';
          h += `<li><div class="mh-st">${L2('Softmax (subtract the max first):', 'Softmax (modhalla max-a kazhinga):')}</div><div class="mh-sm">${tex(`e^{z - \\max z} = ${rowT(E)},\\ \\ y = ${rowT(r.y)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('Target and loss:', 'Target, loss:')}</div><div class="mh-sm">${tex(`t = ${rowT(r.t, 0)},\\ \\ L = -\\ln ${g(r.y[c])} = ${g(r.loss)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('Error signal and outer product:', 'Error signal, outer product:')}</div><div class="mh-sm">${tex(`y - t = ${vecT(r.gv)},\\ \\ (y - t)x^T = ${vecT(r.gv)}${rowT(x)} = ${matT(r.G)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('Update (η = ' + g(eta) + '):', 'Update (η = ' + g(eta) + '):')}</div><div class="mh-sm">${tex(`W_{new} = W - ${g(eta)}(y - t)x^T = ${matT(r.W2)},\\ \\ b_{new} = b - ${g(eta)}(y - t) = ${vecT(r.b2)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('Check on the same input:', 'Adhe input-la check:')}</div><div class="mh-sm">${tex(`y_{new} = ${rowT(r.y2)},\\ \\ L_{new} = ${g(r.loss2)}`)}</div></li></ol>`;
        } else {
          const r = stepLin(W, b, x, c, eta);
          before = r.sse; after = r.sse2; lossName = 'SSE = Σ (t − y)²';
          h += `<li><div class="mh-st">${L2('Linear outputs y = z, target and error:', 'Linear outputs y = z, target, error:')}</div><div class="mh-sm">${tex(`y = ${rowT(r.y)},\\ t = ${rowT(r.t, 0)},\\ t - y = ${rowT(r.e)},\\ \\text{SSE} = ${g(r.sse)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('ΔW = η (t − y) xᵀ:', 'ΔW = η (t − y) xᵀ:')}</div><div class="mh-sm">${tex(`${g(eta)}${vecT(r.e)}${rowT(x)} = ${matT(r.D)},\\ \\ \\Delta b = ${vecT(r.e.map(v => eta * v))}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('New weights and biases:', 'Pudhu weights, biases:')}</div><div class="mh-sm">${tex(`W_{new} = ${matT(r.W2)},\\ \\ b_{new} = ${vecT(r.b2)}`)}</div></li>`;
          h += `<li><div class="mh-st">${L2('Check on the same input:', 'Adhe input-la check:')}</div><div class="mh-sm">${tex(`y_{new} = ${rowT(r.y2)},\\ \\ \\text{SSE}_{new} = ${g(r.sse2)}`)}</div></li></ol>`;
        }
        const drop = before - after, z = after > before + 1e-12 ? 'bad' : drop >= 0.3 * before ? 'ok' : 'mid';
        h += `<div class="mh-ans">${lossName}: ${g(before)} → ${g(after)}</div>`;
        box.innerHTML = h;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Good step.</b> The loss on this input fell from ${g(before)} to ${g(after)}.`, `✅ <b>Nalla step.</b> Indha input-la loss ${g(before)}-la irundhu ${g(after)}-ku irangiyachu.`) : z === 'mid' ? L2(`⚠ <b>Small step.</b> The loss only fell from ${g(before)} to ${g(after)}${before < 1e-6 ? ' (it was already almost 0)' : ''}. A bigger η would learn faster.`, `⚠ <b>Chinna step.</b> Loss ${g(before)}-la irundhu ${g(after)} varaikkum dhaan irangudhu${before < 1e-6 ? ' (already kittatthatta 0)' : ''}. Periya η vegamaa kathukkum.`) : L2(`❌ <b>Overshoot.</b> The loss went UP from ${g(before)} to ${g(after)}: η = ${g(eta)} is too big for this input (or the sign is wrong).`, `❌ <b>Overshoot.</b> Loss ${g(before)}-la irundhu ${g(after)}-ku YERIDUCHU: indha input-ku η = ${g(eta)} romba periyadhu (illa sign thappu).`)}</div>`;
        const ES = [0.01, 0.1, 0.3, 0.5, 1, 2, 5], near = ES.reduce((a, v) => Math.abs(v - eta) < Math.abs(a - eta) ? v : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('loss before', 'munnaadi loss')}</th><th>${L2('loss after', 'appuram loss')}</th><th>zone</th></tr>${ES.map(e => { const q = mode === 'sm' ? stepSM(W, b, x, c, e) : stepLin(W, b, x, c, e), bf = mode === 'sm' ? q.loss : q.sse, af = mode === 'sm' ? q.loss2 : q.sse2, zz = af > bf + 1e-12 ? 'bad' : bf - af >= 0.3 * bf ? 'ok' : 'mid'; return `<tr class="${e === near ? 'cur' : ''}"><td>${e}</td><td>${g(bf)}</td><td>${g(af)}</td><td>${ZI[zz]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-mode]').forEach(bt => bt.onclick = () => { mode = bt.dataset.mode === 'lin' ? 'lin' : 'sm'; el.querySelectorAll('[data-mode]').forEach(q => q.classList.toggle('on', q === bt)); go(); });
      el.querySelectorAll('input').forEach(q => { q.oninput = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const FRUIT_INPUT = '9\n0.8 0.9 Lemon\n1.0 1.0 Lemon\n1.2 0.8 Lemon\n1.8 0.2 Guava\n2.0 0.0 Guava\n2.2 0.3 Guava\n2.8 0.9 Mango\n3.0 1.0 Mango\n3.2 0.7 Mango\n3\n1.1 0.95\n2.1 0.1\n2.6 0.6';
const EXAMPLES = [
  { t: 'Forward pass of the fruit machine, and one-hot targets', kind: 'Data written in the code',
    say: 'The trained W and b are <b>written into the code</b>. Three fruits are stacked as the rows of X, so <code>X @ W.T + b</code> gives all 3 × 3 scores in one line. Softmax is applied row by row (subtracting each row\'s max first), <code>argmax</code> picks the bin, and <code>np.eye(3)[labels]</code> builds the one-hot targets. Press <b>Trace step by step</b>.',
    say_tg: 'Trained W, b <b>code-laye</b> ezhudhirukku. Moonu pazhangal X-oda rows-aa adukkirukku, so <code>X @ W.T + b</code> ore line-la 3 × 3 scores kudukkum. Softmax row row-aa (ovvoru row max-a modhalla kazhichu), <code>argmax</code> bin-a edukkum, <code>np.eye(3)[labels]</code> one-hot targets kattum. <b>Trace step by step</b> press pannunga.',
    code: `import numpy as np

names = ["Lemon", "Guava", "Mango"]
W = np.array([[-2.0, 3.0],     # Lemon unit: light and yellow
              [ 0.0, -4.0],    # Guava unit: green
              [ 2.0, 2.0]])    # Mango unit: heavy and yellow
b = np.array([3.0, 3.0, -4.0])

X = np.array([[1.0, 1.0],      # weight (x100 g), colour (0 green .. 1 yellow)
              [2.0, 0.0],
              [3.0, 1.0]])
labels = np.array([0, 1, 2])

Z = X @ W.T + b                # one row of 3 scores per fruit
print("scores Z =")
print(Z)
E = np.exp(Z - Z.max(axis=1, keepdims=True))
Y = E / E.sum(axis=1, keepdims=True)
print("softmax Y =")
print(np.round(Y, 4))
pred = np.argmax(Y, axis=1)
for i in range(len(X)):
    print(X[i], "->", names[pred[i]])
T = np.eye(3)[labels]          # one-hot targets
print("one-hot T =")
print(T)`,
    vars: [['W', 'weight matrix, one row per fruit unit', 'written in the code', '3 × 2'], ['b', 'bias vector', 'written in the code', '(3, 3, −4)'], ['X', 'three fruits as rows', 'written in the code', '3 × 2'], ['Z', 'scores: one row of 3 per fruit', '<code>X @ W.T + b</code>', '[[4, −1, 0], [−1, 3, 0], [0, −1, 4]]'], ['Y', 'softmax probabilities, row by row', 'exp of (Z − row max), divided by the row sum', '0.9756 for the lemon'], ['pred', 'predicted bin of each fruit', '<code>np.argmax(Y, axis=1)</code>', '[0, 1, 2]'], ['T', 'one-hot targets', '<code>np.eye(3)[labels]</code>', 'identity rows']],
    vars_tg: [['weight matrix, fruit unit-ku oru row', 'code-la ezhudhirukku'], ['bias vector', 'code-la ezhudhirukku'], ['moonu pazhangal rows-aa', 'code-la ezhudhirukku'], ['scores: pazhathukku 3 values oru row', '<code>X @ W.T + b</code>'], ['softmax probabilities, row row-aa', '(Z − row max)-oda exp, row sum-aal divide'], ['ovvoru pazhathoda predicted bin', '<code>np.argmax(Y, axis=1)</code>'], ['one-hot targets', '<code>np.eye(3)[labels]</code>']],
    help: { problem: 'With the trained W and b, find the scores, softmax probabilities and bins of three fruits (1, 1), (2, 0), (3, 1), and write their one-hot targets.',
      formulas: [[R`Z = XW^T + b`, 'All examples at once: row m of Z holds the k scores of example m.'], [R`y_j = \frac{e^{z_j}}{\sum_l e^{z_l}}`, 'Softmax: positive outputs that add up to 1; the biggest score gets the biggest probability.']],
      symbols: [['Z', 'vector of the k scores (net inputs)', '3 × 3 here'], ['T', 'one-hot target matrix, one row per example', 'np.eye(3)']],
      steps: [['Lemon (1, 1):', R`z = (-2 + 3 + 3,\ 0 - 4 + 3,\ 2 + 2 - 4) = (4,\ -1,\ 0)`], ['Guava (2, 0):', R`z = (-1,\ 3,\ 0)`], ['Mango (3, 1):', R`z = (0,\ -1,\ 4)`], ['Softmax of (4, −1, 0):', R`\tfrac{e^4}{e^4 + e^{-1} + 1} = \tfrac{54.598}{55.966} = 0.9756`], ['Bins and targets:', R`\text{Lemon, Guava, Mango};\ T = I_3`]],
      answer: 'Z = [[4, −1, 0], [−1, 3, 0], [0, −1, 4]]; each fruit goes to its own bin with probability 0.976, 0.936, 0.976.',
      tg: { problem: 'Trained W, b vechu (1, 1), (2, 0), (3, 1) moonu pazhangal-oda scores, softmax probabilities, bins kandupidichu, one-hot targets ezhudhunga.',
        steps: ['Lemon (1, 1):', 'Guava (2, 0):', 'Mango (3, 1):', '(4, −1, 0)-oda softmax:', 'Bins, targets:'],
        answer: 'Z = [[4, −1, 0], [−1, 3, 0], [0, −1, 4]]; ovvoru pazhamum thannoda bin-ku, probability 0.976, 0.936, 0.976.' } } },

  { t: 'Two training updates in numpy, and a gradient check', kind: 'Data written in the code',
    say: '<code>train_step</code> is the matrix-form delta rule with softmax: scores, softmax, loss, <code>g = y - t</code>, then <code>W - eta * np.outer(g, x)</code>. Two calls reproduce the hand example (mango, then lemon, η = 0.3). At the end we <b>check the formula</b> (y − t)xᵀ by nudging each weight up and down by 0.001. Press <b>Trace step by step</b>.',
    say_tg: '<code>train_step</code> = softmax-oda matrix-form delta rule: scores, softmax, loss, <code>g = y - t</code>, appuram <code>W - eta * np.outer(g, x)</code>. Rendu calls hand example-a thirumba pannum (mango, appuram lemon, η = 0.3). Kadaisiya ovvoru weight-ayum 0.001 mela, keezha nagatthi (y − t)xᵀ <b>formula-va check</b> pannrom. <b>Trace step by step</b> press pannunga.',
    code: `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def train_step(W, b, x, t, eta):
    z = W @ x + b
    y = softmax(z)
    loss = -np.sum(t * np.log(y))
    g = y - t
    W = W - eta * np.outer(g, x)
    b = b - eta * g
    return W, b, loss

W = np.zeros((3, 2))
b = np.zeros(3)
mango = np.array([3.0, 1.0]); t_mango = np.array([0.0, 0.0, 1.0])
lemon = np.array([1.0, 1.0]); t_lemon = np.array([1.0, 0.0, 0.0])

W, b, loss = train_step(W, b, mango, t_mango, 0.3)
print("update 1 loss", round(loss, 4))
print(np.round(W, 4), np.round(b, 4))
W, b, loss = train_step(W, b, lemon, t_lemon, 0.3)
print("update 2 loss", round(loss, 4))
print(np.round(W, 4), np.round(b, 4))

# check the gradient (y - t) x^T with small nudges
def loss_of(W, b, x, t):
    return -np.sum(t * np.log(softmax(W @ x + b)))
h = 0.001
num = np.zeros((3, 2))
for i in range(3):
    for j in range(2):
        Wp = W.copy(); Wp[i, j] += h
        Wm = W.copy(); Wm[i, j] -= h
        num[i, j] = (loss_of(Wp, b, mango, t_mango) - loss_of(Wm, b, mango, t_mango)) / (2 * h)
ana = np.outer(softmax(W @ mango + b) - t_mango, mango)
print("numeric :", np.round(num, 4).tolist())
print("analytic:", np.round(ana, 4).tolist())
print("match:", bool(np.max(np.abs(num - ana)) < 1e-6))`,
    vars: [['z', 'scores W x + b', '<code>W @ x + b</code>', '(0, 0, 0) then (−0.5, −0.5, 1)'], ['y', 'softmax output', '<code>softmax(z)</code>', '(1/3, 1/3, 1/3) then (0.1543, 0.1543, 0.6914)'], ['loss', 'cross-entropy −ln y_c', '<code>-np.sum(t * np.log(y))</code>', '1.0986 then 1.869'], ['g', 'error signal y − t', '<code>y - t</code>', '(0.3333, 0.3333, −0.6667)'], ['W', 'weights after each update', '<code>W - eta * np.outer(g, x)</code>', 'see the hand example'], ['num, ana', 'numerical and analytic gradients', 'central difference vs (y − t)xᵀ', 'equal to 4 decimals']],
    vars_tg: [['scores W x + b', '<code>W @ x + b</code>'], ['softmax output', '<code>softmax(z)</code>'], ['cross-entropy −ln y_c', '<code>-np.sum(t * np.log(y))</code>'], ['error signal y − t', '<code>y - t</code>'], ['ovvoru update-kkum appuram weights', '<code>W - eta * np.outer(g, x)</code>'], ['numerical, analytic gradients', 'central difference vs (y − t)xᵀ']],
    help: { problem: 'Start from W = 0, b = 0, η = 0.3. Update on a mango (3, 1), then on a lemon (1, 1). Then check (y − t)xᵀ numerically at the final W for the mango.',
      formulas: [[R`W \leftarrow W - \eta\,(y - t)\,x^T,\quad b \leftarrow b - \eta\,(y - t)`, 'The matrix-form delta rule: one gradient-descent step for softmax + cross-entropy.'], [R`\frac{\partial L}{\partial w_{ji}} \approx \frac{L(w_{ji} + h) - L(w_{ji} - h)}{2h}`, 'Central difference: the slope found by nudging one weight up and down.']],
      symbols: [['g', 'error signal at the output (prediction minus target)', '(0.3333, 0.3333, −0.6667)'], ['h', 'small nudge used for the numerical check', '0.001']],
      steps: [['Update 1 (mango):', R`L = 1.0986,\ W = \begin{bmatrix}-0.3 & -0.1\\-0.3 & -0.1\\0.6 & 0.2\end{bmatrix},\ b = (-0.1, -0.1, 0.2)`], ['Update 2 (lemon):', R`L = 1.869,\ W = \begin{bmatrix}-0.0463 & 0.1537\\-0.3463 & -0.1463\\0.3926 & -0.0074\end{bmatrix}`], ['Mango at the final W:', R`y = \text{softmax}(W(3,1) + b),\ \ (y - t)x^T = \begin{bmatrix}0.7642 & 0.2547\\0.1705 & 0.0568\\-0.9347 & -0.3116\end{bmatrix}`], ['The numerical slopes give the same matrix:', R`\text{match: True}`]],
      answer: 'Losses 1.0986 and 1.869; final W as in the hand example; numerical and analytic gradients agree.',
      tg: { problem: 'W = 0, b = 0, η = 0.3-la start. Mango (3, 1) mela update, appuram lemon (1, 1) mela. Appuram final W-la mango-ku (y − t)xᵀ-a numerical-aa check pannunga.',
        steps: ['Update 1 (mango):', 'Update 2 (lemon):', 'Final W-la mango:', 'Numerical slopes-um adhe matrix kudukkum:'],
        answer: 'Losses 1.0986, 1.869; final W hand example maadhiri; numerical, analytic gradients match.' } } },

  { t: 'Train on all 9 fruits: loss curve, decision regions, confusion matrix', kind: 'Library: numpy and matplotlib',
    say: '<b>Batch</b> gradient descent: every epoch uses all 9 fruits at once, <code>G = (Y - T) / N</code> and <code>W - eta * G.T @ X</code> (the sum of the 9 outer products). After 100 epochs we count the confusion matrix by hand and draw the loss curve and the three regions with <code>contourf</code>. The loop is long: press <b>Run</b>.',
    say_tg: '<b>Batch</b> gradient descent: ovvoru epoch-um 9 pazhangalaiyum ore thadava use pannum, <code>G = (Y - T) / N</code>, <code>W - eta * G.T @ X</code> (9 outer products-oda sum). 100 epochs-ku appuram confusion matrix-a kaiyaala count panni, loss curve-um moonu regions-um <code>contourf</code> vechu varaiyurom. Loop neelam: <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

X = np.array([[0.8, 0.9], [1.0, 1.0], [1.2, 0.8],     # lemons
              [1.8, 0.2], [2.0, 0.0], [2.2, 0.3],     # guavas
              [2.8, 0.9], [3.0, 1.0], [3.2, 0.7]])    # mangoes
labels = np.array([0, 0, 0, 1, 1, 1, 2, 2, 2])
N, n = X.shape
k = 3
T = np.eye(k)[labels]

def softmax_rows(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

W = np.zeros((k, n))
b = np.zeros(k)
eta = 1.0
losses = []
for epoch in range(100):
    Y = softmax_rows(X @ W.T + b)
    losses.append(-np.mean(np.sum(T * np.log(Y), axis=1)))
    G = (Y - T) / N                # one row of (y - t) per fruit
    W = W - eta * G.T @ X          # sum of (y - t) x^T over the fruits
    b = b - eta * G.sum(axis=0)

pred = np.argmax(X @ W.T + b, axis=1)
print("loss: start", round(losses[0], 4), " end", round(losses[-1], 4))
print("accuracy", np.mean(pred == labels))
C = np.zeros((k, k), dtype=int)
for t, p in zip(labels, pred):
    C[t, p] += 1
print("confusion matrix (rows = true, columns = predicted)")
print(C)
print("W =", np.round(W, 2).tolist(), " b =", np.round(b, 2).tolist())

g1, g2 = np.meshgrid(np.linspace(0, 4, 200), np.linspace(-0.2, 1.3, 150))
grid = np.c_[g1.ravel(), g2.ravel()]
region = np.argmax(grid @ W.T + b, axis=1).reshape(g1.shape)
fig, ax = plt.subplots(1, 2, figsize=(10, 4))
ax[0].plot(losses)
ax[0].set_xlabel("epoch"); ax[0].set_ylabel("cross-entropy loss")
ax[1].contourf(g1, g2, region, levels=[-0.5, 0.5, 1.5, 2.5], colors=["#fde68a", "#bbf7d0", "#fed7aa"])
ax[1].scatter(X[:, 0], X[:, 1], c=["#ca8a04"] * 3 + ["#16a34a"] * 3 + ["#ea580c"] * 3, edgecolors="k")
ax[1].set_xlabel("weight (x100 g)"); ax[1].set_ylabel("colour score")
ax[1].set_title("three regions, straight borders")
plt.show()`,
    vars: [['T', 'one-hot targets of the 9 fruits', '<code>np.eye(k)[labels]</code>', '9 × 3'], ['Y', 'softmax outputs of all fruits', '<code>softmax_rows(X @ W.T + b)</code>', '9 × 3'], ['G', 'error matrix (Y − T) / N', 'one row per fruit', '9 × 3'], ['losses', 'average cross-entropy per epoch', 'appended every epoch', '1.0986 → 0.0945'], ['C', 'confusion matrix', 'C[true, predicted] += 1', 'diagonal 3, 3, 3'], ['region', 'class of every grid point', 'argmax over the grid', 'three coloured regions']],
    vars_tg: [['9 pazhangal-oda one-hot targets', '<code>np.eye(k)[labels]</code>'], ['ella pazhangal-oda softmax outputs', '<code>softmax_rows(X @ W.T + b)</code>'], ['error matrix (Y − T) / N', 'pazhathukku oru row'], ['epoch-ku average cross-entropy', 'ovvoru epoch-um append'], ['confusion matrix', 'C[true, predicted] += 1'], ['grid-la ovvoru point-oda class', 'grid mela argmax']],
    help: { problem: 'Train a single-layer softmax network on the 9 fruits with batch gradient descent (η = 1, 100 epochs). Report the loss, the accuracy, the confusion matrix, W, and draw the decision regions.',
      formulas: [[R`\nabla_W = \tfrac1N (Y - T)^T X`, 'Sum of the per-example outer products (y − t)xᵀ, written as one matrix product.'], [R`\text{accuracy} = \frac{\sum_j C_{jj}}{\sum_{j,l} C_{jl}}`, 'Correct predictions (the diagonal) divided by all predictions.']],
      symbols: [['X', 'data matrix, one example per row', '9 × 2'], ['C', 'confusion matrix (rows true, columns predicted)', '3 × 3']],
      steps: [['Start: W = 0 gives the loss ln 3:', R`L_1 = 1.0986`], ['After 100 epochs:', R`L_{100} = 0.0945`], ['All fruits correct:', R`\text{accuracy} = 9/9 = 1,\ C = \text{diag}(3, 3, 3)`], ['Learned weights (close to the whole-number W we used by hand):', R`W \approx \begin{bmatrix}-2.32 & 3.13\\0.59 & -4.34\\1.72 & 1.21\end{bmatrix},\ b \approx (2.14,\ 1.70,\ -3.84)`]],
      answer: 'Loss 1.0986 → 0.0945, accuracy 1.0, a diagonal confusion matrix, and three regions with straight borders.',
      tg: { problem: '9 pazhangal mela batch gradient descent (η = 1, 100 epochs) vechu single-layer softmax network train pannunga. Loss, accuracy, confusion matrix, W sollunga; decision regions varaiyunga.',
        steps: ['Start: W = 0 loss ln 3 kudukkum:', '100 epochs-ku appuram:', 'Ella pazhangalum correct:', 'Kathukitta weights (kaiyaala use panna whole-number W kitta):'],
        answer: 'Loss 1.0986 → 0.0945, accuracy 1.0, diagonal confusion matrix, straight borders-oda moonu regions.' } } },

  { t: 'Iris: our numpy network vs scikit-learn LogisticRegression', kind: 'Library: scikit-learn',
    say: 'The real test: 150 iris flowers, 4 measurements, 3 species. We split 70/30 (stratified, seed 0), <b>scale</b> every feature, train our single-layer softmax network for 1000 epochs, and compare with <code>LogisticRegression</code>, which fits the same multinomial model with lbfgs and a small L2 penalty. scikit-learn loads the first time: press <b>Run</b>.',
    say_tg: 'Real test: 150 iris flowers, 4 measurements, 3 species. 70/30-aa pirichu (stratified, seed 0), ovvoru feature-ayum <b>scale</b> panni, namma single-layer softmax network-a 1000 epochs train panni, adhe multinomial model-a lbfgs, chinna L2 penalty-oda fit panra <code>LogisticRegression</code>-oda compare pannrom. First time scikit-learn load aagum: <b>Run</b> press pannunga.',
    code: `import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix

iris = load_iris()
X_tr, X_te, y_tr, y_te = train_test_split(iris.data, iris.target, test_size=0.3,
                                          random_state=0, stratify=iris.target)
mu, sd = X_tr.mean(axis=0), X_tr.std(axis=0)
X_tr = (X_tr - mu) / sd                  # scale every feature to mean 0, std 1
X_te = (X_te - mu) / sd
N, n = X_tr.shape
k = 3
T = np.eye(k)[y_tr]

def softmax_rows(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

W = np.zeros((k, n)); b = np.zeros(k); eta = 0.5
for epoch in range(1000):
    Y = softmax_rows(X_tr @ W.T + b)
    G = (Y - T) / N
    W -= eta * G.T @ X_tr                # matrix-form update: (y - t) x^T, averaged
    b -= eta * G.sum(axis=0)
    if epoch in (0, 99, 999):
        loss = -np.mean(np.log(Y[np.arange(N), y_tr]))
        print(f"epoch {epoch + 1:4d}  loss {loss:.4f}")

ours = np.argmax(X_te @ W.T + b, axis=1)
print("our single-layer net, test accuracy:", round(accuracy_score(y_te, ours), 3))
print(confusion_matrix(y_te, ours))

clf = LogisticRegression(max_iter=1000)  # lbfgs = multinomial (softmax) for 3 classes
clf.fit(X_tr, y_tr)
sk = clf.predict(X_te)
print("sklearn LogisticRegression, test accuracy:", round(accuracy_score(y_te, sk), 3))
print(confusion_matrix(y_te, sk))
print("weight matrix shapes:", W.shape, clf.coef_.shape)
print("same prediction on", int(np.sum(ours == sk)), "of", len(y_te), "test flowers")`,
    vars: [['X_tr, X_te', 'scaled training and test flowers', '<code>train_test_split</code>, then (x − mean) / std of the training part', '105 × 4 and 45 × 4'], ['W', 'our weight matrix', 'batch gradient descent, η = 0.5', '3 × 4'], ['ours', 'our test predictions', '<code>np.argmax(X_te @ W.T + b, axis=1)</code>', '45 labels'], ['clf.coef_', 'sklearn\'s weight matrix', '<code>LogisticRegression().fit</code>', '3 × 4, same shape'], ['confusion_matrix', 'counts of (true, predicted)', '<code>sklearn.metrics</code>', '3 × 3']],
    vars_tg: [['scale panna training, test flowers', '<code>train_test_split</code>, appuram training part-oda (x − mean) / std'], ['namma weight matrix', 'batch gradient descent, η = 0.5'], ['namma test predictions', '<code>np.argmax(X_te @ W.T + b, axis=1)</code>'], ['sklearn-oda weight matrix', '<code>LogisticRegression().fit</code>'], ['(true, predicted) counts', '<code>sklearn.metrics</code>']],
    help: { problem: 'On iris (30% test, seed 0), train a numpy single-layer softmax network and LogisticRegression; compare test accuracy and confusion matrices.',
      formulas: [[R`W \leftarrow W - \eta\,\tfrac1N (Y - T)^T X`, 'Batch gradient descent: the average of the per-example updates.'], [R`P(c \mid x) = \text{softmax}(Wx + b)_c`, 'Multinomial logistic regression is the same model as the single-layer softmax network.']],
      symbols: [['coef_', 'sklearn name for the weight matrix W', '3 × 4'], ['intercept_', 'sklearn name for the bias vector b', '3 values']],
      steps: [['Loss falls:', R`1.0986 \to 0.1790\ (100) \to 0.0733\ (1000)`], ['Our test accuracy:', R`45/45 = 1.000`], ['sklearn test accuracy (one virginica called versicolor):', R`44/45 = 0.978`], ['Same model, same shapes:', R`W, \texttt{coef\_}: 3 \times 4;\ \text{agree on } 44/45`]],
      answer: 'Our net 1.000, sklearn 0.978 on the 45 test flowers; both are linear softmax classifiers and agree on 44 of 45.',
      tg: { problem: 'Iris-la (30% test, seed 0) numpy single-layer softmax network-um LogisticRegression-um train panni, test accuracy, confusion matrices compare pannunga.',
        steps: ['Loss irangudhu:', 'Namma test accuracy:', 'sklearn test accuracy (oru virginica-va versicolor nu sollidum):', 'Adhe model, adhe shapes:'],
        answer: 'Namma net 1.000, sklearn 0.978 (45 test flowers); rendum linear softmax classifiers, 45-la 44-la agree.' } } },

  { t: 'Real world: Selvi trains the Koyambedu sorter from typed fruits', kind: 'Data typed by the user',
    say: 'Selvi types her training fruits (weight, colour, name), the machine trains for 300 epochs, and then she types new fruits to be sorted. Each new fruit gets a bin and the softmax probability of that bin. Change a fruit or add new ones in the Input box. The loop is long: press <b>Run</b>.',
    say_tg: 'Selvi training pazhangalai (weight, colour, per) type pannuraanga, machine 300 epochs train aagum, appuram sort panna pudhu pazhangalai type pannuraanga. Ovvoru pudhu pazhathukkum oru bin, andha bin-oda softmax probability. Input box-la oru pazhathai maatthunga illa pudhusaa serunga. Loop neelam: <b>Run</b> press pannunga.',
    table: FRUIT_TABLE, input: FRUIT_INPUT,
    code: `import numpy as np

names = ["Lemon", "Guava", "Mango"]
n_train = int(input("How many training fruits? "))
X, labels = [], []
for i in range(n_train):
    w, c, name = input().split()
    X.append([float(w), float(c)])
    labels.append(names.index(name))
X = np.array(X); labels = np.array(labels)
T = np.eye(3)[labels]

def softmax_rows(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

W = np.zeros((3, 2)); b = np.zeros(3)
for epoch in range(300):
    Y = softmax_rows(X @ W.T + b)
    G = (Y - T) / len(X)
    W -= 1.0 * G.T @ X
    b -= 1.0 * G.sum(axis=0)

train_pred = np.argmax(X @ W.T + b, axis=1)
print("training accuracy:", round(float(np.mean(train_pred == labels)), 3))
m = int(input("How many new fruits? "))
for i in range(m):
    w, c = map(float, input().split())
    p = softmax_rows(np.array([[w, c]]) @ W.T + b)[0]
    best = int(np.argmax(p))
    print(f"weight {w}, colour {c} -> bin {names[best]}  (P = {p[best]:.2f})")`,
    vars: [['X, labels', 'the typed training fruits and their class numbers', 'read line by line, <code>names.index(name)</code>', '9 fruits'], ['T', 'one-hot targets', '<code>np.eye(3)[labels]</code>', '9 × 3'], ['W, b', 'learned weights and biases', '300 epochs of batch gradient descent, η = 1', '3 × 2 and 3'], ['p', 'softmax probabilities of one new fruit', '<code>softmax_rows(...)[0]</code>', '(0.99, …) for (1.1, 0.95)'], ['best', 'the chosen bin', '<code>np.argmax(p)</code>', 'Lemon, Guava, Mango']],
    vars_tg: [['type panna training pazhangal, avanga class numbers', 'line line-aa padichu, <code>names.index(name)</code>'], ['one-hot targets', '<code>np.eye(3)[labels]</code>'], ['kathukitta weights, biases', '300 epochs batch gradient descent, η = 1'], ['oru pudhu pazhathoda softmax probabilities', '<code>softmax_rows(...)[0]</code>'], ['choose panna bin', '<code>np.argmax(p)</code>']],
    help: { problem: 'Train on the 9 typed fruits, then sort (1.1, 0.95), (2.1, 0.1) and (2.6, 0.6).',
      formulas: [[R`\hat c = \arg\max_j\, \text{softmax}(Wx + b)_j`, 'Predicted class = unit with the biggest score (softmax keeps the order).']],
      symbols: [['P', 'softmax probability of the chosen bin', '0.99, 0.98, 0.71']],
      steps: [['Training accuracy after 300 epochs:', R`9/9 = 1.0`], ['(1.1, 0.95): light and yellow:', R`\text{Lemon},\ P = 0.99`], ['(2.1, 0.1): green:', R`\text{Guava},\ P = 0.98`], ['(2.6, 0.6): between guava and mango, nearer the border:', R`\text{Mango},\ P = 0.71 \text{ (less sure)}`]],
      answer: 'Lemon (0.99), Guava (0.98), Mango (0.71): the last fruit is near a border, so the machine is less sure.',
      tg: { problem: 'Type panna 9 pazhangal mela train panni, (1.1, 0.95), (2.1, 0.1), (2.6, 0.6)-a sort pannunga.',
        steps: ['300 epochs-ku appuram training accuracy:', '(1.1, 0.95): light, yellow:', '(2.1, 0.1): green:', '(2.6, 0.6): guava, mango naduvula, border kitta:'],
        answer: 'Lemon (0.99), Guava (0.98), Mango (0.71): kadaisi pazham border kitta, so machine-ku konjam sandhegam.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
W = np.array([[1, 2], [0, -1], [3, 0]])
x = np.array([2, 1])
print(W @ x)`, opts: ['[ 4 -1  6]', '[ 2 -1  6]', '[4 6]'], ans: '[ 4 -1  6]',
    why: 'Row by row: 1·2 + 2·1 = 4, 0·2 − 1·1 = −1, 3·2 + 0·1 = 6. A (3, 2) matrix times a (2,) vector gives 3 scores; numpy pads the numbers to the same width.',
    why_tg: 'Row row-aa: 1·2 + 2·1 = 4, 0·2 − 1·1 = −1, 3·2 + 0·1 = 6. (3, 2) matrix × (2,) vector = 3 scores; numpy numbers-a ore width-ku pad pannum.' },
  { lv: 'b', code: `import numpy as np
labels = [2, 0]
print(np.eye(3)[labels])`, opts: ['[[0. 0. 1.]\n [1. 0. 0.]]', '[[1. 0. 0.]\n [0. 0. 1.]]', '[2. 0.]'], ans: '[[0. 0. 1.]\n [1. 0. 0.]]',
    why: 'np.eye(3) is the identity; indexing with [2, 0] picks row 2 then row 0: the one-hot vectors of class 2 and class 0.',
    why_tg: 'np.eye(3) identity matrix; [2, 0] vechu index panna row 2, appuram row 0 varum: class 2, class 0-oda one-hot vectors.' },
  { lv: 'b', code: `import numpy as np
print(np.outer([1, -1], [2, 3]))`, opts: ['[[ 2  3]\n [-2 -3]]', '[-1]', '[[ 2 -2]\n [ 3 -3]]'], ans: '[[ 2  3]\n [-2 -3]]',
    why: 'outer(u, v)[j, i] = u_j v_i: row 1 is 1 × (2, 3), row 2 is −1 × (2, 3). The inner product would be 2 − 3 = −1, a single number.',
    why_tg: 'outer(u, v)[j, i] = u_j v_i: row 1 = 1 × (2, 3), row 2 = −1 × (2, 3). Inner product-na 2 − 3 = −1, oru number dhaan.' },
  { lv: 'a', code: `import numpy as np
z = np.array([2.0, 2.0, 2.0])
e = np.exp(z - z.max())
print(np.round(e / e.sum(), 3))`, opts: ['[0.333 0.333 0.333]', '[2. 2. 2.]', '[1. 1. 1.]'], ans: '[0.333 0.333 0.333]',
    why: 'z − max = (0, 0, 0), so e = (1, 1, 1) and each probability is 1/3. Equal scores always give equal probabilities.',
    why_tg: 'z − max = (0, 0, 0), so e = (1, 1, 1), ovvoru probability-um 1/3. Equal scores eppovum equal probabilities.' },
  { lv: 'a', code: `import numpy as np
W = np.array([[-2, 3], [0, -4], [2, 2]])
b = np.array([3, 3, -4])
X = np.array([[1.0, 1.0], [2.0, 0.0], [2.2, 0.3], [3.0, 1.0]])
print(np.argmax(X @ W.T + b, axis=1))`, opts: ['[0 1 1 2]', '[0 1 2 2]', '[2 1 1 0]'], ans: '[0 1 1 2]',
    why: 'Scores: (4, −1, 0) → 0; (−1, 3, 0) → 1; (2.2, 0.3): (−0.5, 1.8, 1.0) → 1 (guava, but only 0.8 ahead of mango); (0, −1, 4) → 2.',
    why_tg: 'Scores: (4, −1, 0) → 0; (−1, 3, 0) → 1; (2.2, 0.3): (−0.5, 1.8, 1.0) → 1 (guava, mango-va vida 0.8 dhaan munnaadi); (0, −1, 4) → 2.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `The machine has ${T(R`w_3 = (2,\ 2)`)} and ${T(R`b_3 = -4`)} for the mango unit. Find the mango score ${T('z_3')} of a fruit with ${T(R`x = (2.5,\ 0.5)`)}.`, ans: 2, tol: 0.001, unit: '', hint: 'z₃ = w₃₁x₁ + w₃₂x₂ + b₃.',
    trap: v => Math.abs(v - 6) < 1e-9 ? 'You forgot the bias b₃ = −4.' : '',
    steps: [['Weighted sum.', R`2(2.5) + 2(0.5) = 5 + 1 = 6`], ['Add the bias.', R`z_3 = 6 - 4 = 2`]], answer: 'z₃ = 2',
    tg: { q: `Machine-la mango unit-ku ${T(R`w_3 = (2,\ 2)`)}, ${T(R`b_3 = -4`)}. ${T(R`x = (2.5,\ 0.5)`)} pazhathoda mango score ${T('z_3')} kandupidinga.`, hint: 'z₃ = w₃₁x₁ + w₃₂x₂ + b₃.', steps: ['Weighted sum.', 'Bias add pannunga.'], answer: 'z₃ = 2', trap: 'Bias b₃ = −4 marandhuteenga.' } },
  { lv: 'b', q: `Scores ${T(R`z = (1,\ 0,\ 0)`)}. Find the softmax probability ${T('y_1')}.`, ans: 0.5761, tol: 0.002, unit: '', hint: 'y₁ = e¹ / (e¹ + e⁰ + e⁰).',
    trap: v => Math.abs(v - 1 / 3) < 0.01 ? 'That would be true only if all scores were equal. Use the exponentials.' : Math.abs(v - 1) < 1e-9 ? 'That is z₁ / (z₁ + z₂ + z₃). Softmax uses e^z.' : '',
    steps: [['Exponentials.', R`e^1 = 2.7183,\ e^0 = 1,\ e^0 = 1`], ['Sum.', R`2.7183 + 1 + 1 = 4.7183`], ['Divide.', R`y_1 = \tfrac{2.7183}{4.7183} = 0.5761`]], answer: 'y₁ = 0.5761',
    tg: { q: `Scores ${T(R`z = (1,\ 0,\ 0)`)}. Softmax probability ${T('y_1')} kandupidinga.`, hint: 'y₁ = e¹ / (e¹ + e⁰ + e⁰).', steps: ['Exponentials.', 'Sum.', 'Divide.'], answer: 'y₁ = 0.5761', trap: 'Ella scores-um equal-aa irundhaa mattum adhu correct. Exponentials use pannunga.' } },
  { lv: 'b', q: 'A 4-class network gives the true class a probability of <b>0.25</b>. What is the cross-entropy loss (natural log)?', ans: 1.3863, tol: 0.002, unit: '', hint: 'L = −ln y_c.',
    trap: v => Math.abs(v - 0.6021) < 0.01 ? 'You used log base 10. Cross-entropy uses the natural log.' : Math.abs(v - 2) < 1e-6 ? 'That is log base 2 (bits). In neural networks we use ln.' : '',
    steps: [['Formula.', R`L = -\ln y_c`], ['Substitute.', R`-\ln 0.25 = \ln 4 = 1.3863`]], answer: 'L = 1.3863 = ln 4: exactly the "knows nothing" level for 4 classes',
    tg: { q: '4-class network true class-ku <b>0.25</b> probability kudukkudhu. Cross-entropy loss (natural log) enna?', hint: 'L = −ln y_c.', steps: ['Formula.', 'Substitute.'], answer: 'L = 1.3863 = ln 4: 4 classes-ku sariyaa "onnum theriyaadhu" level', trap: 'Log base 10 use pannirukeenga. Cross-entropy natural log use pannum.' } },
  { lv: 'a', q: `Softmax network: ${T(R`y - t = (0.2,\ -0.5,\ 0.3)`)}, ${T(R`x = (4,\ 2)`)}, ${T(R`\eta = 0.5`)}. Find the change ${T(R`\Delta w_{21}`)} of the weight from input 1 to output unit 2.`, ans: 1, tol: 0.001, unit: '', hint: 'ΔW = −η (y − t) xᵀ, so Δw₂₁ = −η (y₂ − t₂) x₁.',
    trap: v => Math.abs(v + 1) < 1e-9 ? 'Sign: the step is MINUS η times the gradient; (y₂ − t₂) is negative, so the weight goes up.' : Math.abs(v - 0.5) < 1e-9 ? 'You used x₂ = 2. Entry (2, 1) uses input 1: x₁ = 4.' : '',
    steps: [['Entry (2, 1) of the gradient.', R`(y_2 - t_2)\,x_1 = (-0.5)(4) = -2`], ['Gradient-descent step.', R`\Delta w_{21} = -0.5 \times (-2) = 1`]], answer: 'Δw₂₁ = +1: unit 2 was the true class, so its weight from the input grows',
    tg: { q: `Softmax network: ${T(R`y - t = (0.2,\ -0.5,\ 0.3)`)}, ${T(R`x = (4,\ 2)`)}, ${T(R`\eta = 0.5`)}. Input 1-la irundhu output unit 2-ku weight-oda maatram ${T(R`\Delta w_{21}`)} kandupidinga.`, hint: 'ΔW = −η (y − t) xᵀ, so Δw₂₁ = −η (y₂ − t₂) x₁.', steps: ['Gradient-oda entry (2, 1).', 'Gradient-descent step.'], answer: 'Δw₂₁ = +1: unit 2 true class, so input-la irundhu adhoda weight valarum', trap: 'Sign: step = MINUS η × gradient; (y₂ − t₂) negative, so weight yerum.' } },
  { lv: 'a', q: 'A single-layer network classifies <b>20</b> sensor readings into <b>5</b> fault types. How many trainable numbers (weights + biases) does it have?', ans: 105, tol: 0, unit: '', hint: 'W is k × n, b has k entries.',
    trap: v => Math.abs(v - 100) < 1e-9 ? 'You forgot the 5 biases.' : Math.abs(v - 25) < 1e-9 ? 'You added instead of multiplying: W has k × n entries.' : '',
    steps: [['Weights.', R`k \times n = 5 \times 20 = 100`], ['Biases.', R`k = 5`], ['Total.', R`100 + 5 = 105`]], answer: '105',
    tg: { q: 'Oru single-layer network <b>20</b> sensor readings-a <b>5</b> fault types-aa classify pannudhu. Adhula evlo trainable numbers (weights + biases)?', hint: 'W k × n, b-la k entries.', steps: ['Weights.', 'Biases.', 'Mottham.'], answer: '105', trap: '5 biases marandhuteenga.' } },
  { lv: 'a', q: 'A 3-class confusion matrix (rows = true) is [[18, 2, 0], [1, 15, 4], [0, 3, 17]]. Find the <b>accuracy</b>.', ans: 0.8333, tol: 0.002, unit: '', hint: 'Diagonal sum ÷ total count.',
    trap: v => Math.abs(v - 50) < 1e-9 ? 'That is the number of correct predictions. Divide by the total, 60.' : '',
    steps: [['Diagonal (correct).', R`18 + 15 + 17 = 50`], ['Total.', R`20 + 20 + 20 = 60`], ['Accuracy.', R`50 / 60 = 0.8333`]], answer: '0.833 (83.3%)',
    tg: { q: '3-class confusion matrix (rows = true) [[18, 2, 0], [1, 15, 4], [0, 3, 17]]. <b>Accuracy</b> kandupidinga.', hint: 'Diagonal sum ÷ mottha count.', steps: ['Diagonal (correct).', 'Mottham.', 'Accuracy.'], answer: '0.833 (83.3%)', trap: 'Adhu correct predictions ennikkai. Mottham 60-aal divide pannunga.' } },
];

/* ---------- Practice C: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Forward pass and softmax', q: 'W = [[−2, 3], [0, −4], [2, 2]], b = (3, 3, −4), x = (1, 1). Find the three scores, the sum of the exponentials and the lemon probability y₁.',
    steps: [{ l: 'Lemon score:', pre: R`z_1 = -2(1) + 3(1) + 3 =`, ans: 4, hint: '−2 + 3 + 3.' },
      { l: 'Guava score:', pre: R`z_2 = 0(1) - 4(1) + 3 =`, ans: -1, hint: '0 − 4 + 3.' },
      { l: 'Mango score:', pre: R`z_3 = 2(1) + 2(1) - 4 =`, ans: 0, hint: '2 + 2 − 4.' },
      { l: 'Sum of the exponentials:', pre: R`e^{4} + e^{-1} + e^{0} =`, ans: 55.966, tol: 0.01, hint: '54.598 + 0.368 + 1.' },
      { l: 'Lemon probability:', pre: R`y_1 = \tfrac{54.598}{55.966} =`, ans: 0.9756, tol: 0.002, hint: 'e⁴ divided by the sum.' }],
    answer: 'z = (4, −1, 0), Σ = 55.966, y₁ = 0.976 → Lemon.',
    tg: { t: 'Forward pass, softmax', q: 'W = [[−2, 3], [0, −4], [2, 2]], b = (3, 3, −4), x = (1, 1). Moonu scores, exponentials sum, lemon probability y₁ kandupidinga.',
      steps: ['Lemon score:', 'Guava score:', 'Mango score:', 'Exponentials sum:', 'Lemon probability:'],
      hints: ['−2 + 3 + 3.', '0 − 4 + 3.', '2 + 2 − 4.', '54.598 + 0.368 + 1.', 'e⁴-a sum-aal divide pannunga.'], answer: 'z = (4, −1, 0), Σ = 55.966, y₁ = 0.976 → Lemon.' } },
  { lv: 'a', t: 'One softmax update from W = 0', q: 'W = 0 (3 × 2), b = 0, a guava x = (2, 0) with t = (0, 1, 0), η = 0.3. Find the loss, the error of unit 2 and the changes of the weights and bias.',
    steps: [{ l: 'Loss before the update (all y_j = 1/3):', pre: R`L = -\ln \tfrac13 =`, ans: 1.0986, tol: 0.002, hint: 'ln 3.' },
      { l: 'Error signal of the guava unit:', pre: R`y_2 - t_2 = \tfrac13 - 1 =`, ans: -0.6667, tol: 0.002, hint: '1/3 − 1.' },
      { l: 'Change of w₁₁ (lemon unit, weight input):', pre: R`\Delta w_{11} = -0.3 \times \tfrac13 \times 2 =`, ans: -0.2, tol: 0.001, hint: '−η (y₁ − t₁) x₁.' },
      { l: 'Change of w₂₁ (guava unit, weight input):', pre: R`\Delta w_{21} = -0.3 \times (-\tfrac23) \times 2 =`, ans: 0.4, tol: 0.001, hint: '−η (y₂ − t₂) x₁.' },
      { l: 'Change of w₂₂ (guava unit, colour input):', pre: R`\Delta w_{22} = -0.3 \times (-\tfrac23) \times 0 =`, ans: 0, tol: 0.001, hint: 'x₂ = 0.' },
      { l: 'Change of the guava bias:', pre: R`\Delta b_2 = -0.3 \times (-\tfrac23) =`, ans: 0.2, tol: 0.001, hint: '−η (y₂ − t₂).' }],
    answer: 'L = 1.0986; ΔW = [[−0.2, 0], [0.4, 0], [−0.2, 0]], Δb = (−0.1, 0.2, −0.1).',
    tg: { t: 'W = 0-la irundhu oru softmax update', q: 'W = 0 (3 × 2), b = 0, guava x = (2, 0), t = (0, 1, 0), η = 0.3. Loss, unit 2 error, weights, bias maatrangal kandupidinga.',
      steps: ['Update-ku munnaadi loss (ella y_j = 1/3):', 'Guava unit-oda error signal:', 'w₁₁ maatram (lemon unit, weight input):', 'w₂₁ maatram (guava unit, weight input):', 'w₂₂ maatram (guava unit, colour input):', 'Guava bias maatram:'],
      hints: ['ln 3.', '1/3 − 1.', '−η (y₁ − t₁) x₁.', '−η (y₂ − t₂) x₁.', 'x₂ = 0.', '−η (y₂ − t₂).'], answer: 'L = 1.0986; ΔW = [[−0.2, 0], [0.4, 0], [−0.2, 0]], Δb = (−0.1, 0.2, −0.1).' } },
  { lv: 'a', t: 'Delta rule with linear outputs (matrix form)', q: 'W = [[1, 0], [0, 1], [1, 1]], b = 0, x = (2, 0), t = (0, 1, 0), η = 0.1, linear outputs y = Wx + b. Do one update.',
    steps: [{ l: 'Output of unit 1:', pre: R`y_1 = 1(2) + 0(0) =`, ans: 2, hint: 'Row 1 · x.' },
      { l: 'Output of unit 3:', pre: R`y_3 = 1(2) + 1(0) =`, ans: 2, hint: 'Row 3 · x.' },
      { l: 'Error of unit 1:', pre: R`t_1 - y_1 = 0 - 2 =`, ans: -2, hint: 'Target minus output.' },
      { l: 'Change of w₁₁:', pre: R`\Delta w_{11} = 0.1 \times (-2) \times 2 =`, ans: -0.4, tol: 0.001, hint: 'η (t₁ − y₁) x₁.' },
      { l: 'New w₂₁ (old 0, error t₂ − y₂ = 1):', pre: R`w_{21} = 0 + 0.1 \times 1 \times 2 =`, ans: 0.2, tol: 0.001, hint: 'Old weight + η e₂ x₁.' },
      { l: 'New output of unit 2 (new row (0.2, 1), new b₂ = 0.1):', pre: R`y_2 = 0.2(2) + 1(0) + 0.1 =`, ans: 0.5, tol: 0.001, hint: 'Its error falls from 1 to 0.5.' }],
    answer: 'ΔW = [[−0.4, 0], [0.2, 0], [−0.4, 0]], Δb = (−0.2, 0.1, −0.2); new outputs (1, 0.5, 1): every error halved.',
    tg: { t: 'Linear outputs-oda delta rule (matrix form)', q: 'W = [[1, 0], [0, 1], [1, 1]], b = 0, x = (2, 0), t = (0, 1, 0), η = 0.1, linear outputs y = Wx + b. Oru update pannunga.',
      steps: ['Unit 1 output:', 'Unit 3 output:', 'Unit 1 error:', 'w₁₁ maatram:', 'Pudhu w₂₁ (pazhaya 0, error t₂ − y₂ = 1):', 'Unit 2 pudhu output (pudhu row (0.2, 1), pudhu b₂ = 0.1):'],
      hints: ['Row 1 · x.', 'Row 3 · x.', 'Target − output.', 'η (t₁ − y₁) x₁.', 'Pazhaya weight + η e₂ x₁.', 'Adhoda error 1-la irundhu 0.5 aagudhu.'], answer: 'ΔW = [[−0.4, 0], [0.2, 0], [−0.4, 0]], Δb = (−0.2, 0.1, −0.2); pudhu outputs (1, 0.5, 1): ovvoru error-um paadhi.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_INPUT = '9\n0.8 0.9 Lemon\n1.0 1.0 Lemon\n1.2 0.8 Lemon\n1.8 0.2 Guava\n2.0 0.0 Guava\n2.2 0.3 Guava\n2.8 0.9 Mango\n3.0 1.0 Mango\n3.2 0.7 Mango\n6\n0.9 0.85 Lemon\n1.4 0.6 Lemon\n2.1 0.1 Guava\n1.9 0.45 Guava\n2.9 0.8 Mango\n2.4 0.5 Mango';
const PROJ_INPUT2 = '6\n1 1 Lemon\n1 2 Lemon\n3 0 Guava\n4 0 Guava\n3 3 Mango\n4 4 Mango\n3\n1 1.5 Lemon\n3.5 0.2 Guava\n2 2 Mango';
const PROJ_HEAD = `import numpy as np

names = ["Lemon", "Guava", "Mango"]

def read_fruits(m):
    X, y = [], []
    for _ in range(m):
        w, c, name = input().split()
        X.append([float(w), float(c)])
        y.append(names.index(name))
    return np.array(X), np.array(y)

def softmax_rows(Z):
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)
`;
const PROJ_TAIL = `
n = int(input())
X, y = read_fruits(n)
m = int(input())
Xt, yt = read_fruits(m)
W, b = fit(X, y, 3, 1.0, 300)
print("training accuracy:", round(float(np.mean(predict(W, b, X) == y)), 3))
C = confusion(yt, predict(W, b, Xt), 3)
print("test accuracy:", round(float(np.trace(C) / max(C.sum(), 1)), 3))
for i in range(3):
    print(names[i], C[i].tolist())`;
const CM_INPUT = '6\nLemon Lemon\nGuava Guava\nGuava Mango\nMango Mango\nLemon Lemon\nMango Guava';
const TRYIT = [
  { label: 'Basic', title: 'One-hot targets', task: 'Complete <code>one_hot(labels, k)</code>: it gets a list of class numbers and returns a numpy array of shape <b>(len(labels), k)</b> with a 1 in each row at the class position. The checks also use other labels and other k.',
    starter: `import numpy as np

def one_hot(labels, k):
    T = np.zeros((len(labels), k))
    # put a 1 in row r, column labels[r]
    return T

print(one_hot([2, 0, 1], 3))`,
    sol: `import numpy as np

def one_hot(labels, k):
    T = np.zeros((len(labels), k))
    for r, c in enumerate(labels):
        T[r, c] = 1
    return T

print(one_hot([2, 0, 1], 3))`, input: '',
    tests: [['one_hot([2, 0], 3) is [[0,0,1],[1,0,0]]', 'np.array(one_hot([2, 0], 3)).tolist() == [[0.0, 0.0, 1.0], [1.0, 0.0, 0.0]]'], ['other k: one_hot([3], 5) has its 1 at column 3', 'np.array(one_hot([3], 5)).tolist() == [[0.0, 0.0, 0.0, 1.0, 0.0]]'], ['every row adds up to 1', 'np.allclose(np.array(one_hot([1, 1, 0, 2], 3)).sum(axis=1), 1)'], ['prints the first row [0. 0. 1.]', /\[\[0\. 0\. 1\.\]/]],
    hint: 'for r, c in enumerate(labels): T[r, c] = 1   (or simply: return np.eye(k)[labels])',
    tg: { task: '<code>one_hot(labels, k)</code>-a complete pannunga: class numbers list vaangi, ovvoru row-layum class position-la 1 irukura <b>(len(labels), k)</b> shape numpy array return pannanum. Checks vera labels, vera k-um use pannum.', plan: 'Zeros array → labels mela enumerate loop → T[r, c] = 1 → return. (Short-aa: np.eye(k)[labels].)', hint: 'for r, c in enumerate(labels): T[r, c] = 1   (illa: return np.eye(k)[labels])' } },

  { label: 'Basic', title: 'Scores and the predicted bin', task: 'Write <code>scores(W, b, x)</code> = Wx + b for one fruit and <code>predict(W, b, X)</code> = the predicted class (argmax) of every row of X. The checks use the trained machine and another W.',
    starter: `import numpy as np

W = np.array([[-2.0, 3.0], [0.0, -4.0], [2.0, 2.0]])
b = np.array([3.0, 3.0, -4.0])

def scores(W, b, x):
    # one score per output unit
    return np.zeros(len(b))

def predict(W, b, X):
    # argmax of X @ W.T + b along each row
    return np.zeros(len(X), dtype=int)

print(scores(W, b, np.array([2.0, 0.0])))
print(predict(W, b, np.array([[1.0, 1.0], [2.0, 0.0], [3.0, 1.0]])))`,
    sol: `import numpy as np

W = np.array([[-2.0, 3.0], [0.0, -4.0], [2.0, 2.0]])
b = np.array([3.0, 3.0, -4.0])

def scores(W, b, x):
    return W @ x + b

def predict(W, b, X):
    return np.argmax(X @ W.T + b, axis=1)

print(scores(W, b, np.array([2.0, 0.0])))
print(predict(W, b, np.array([[1.0, 1.0], [2.0, 0.0], [3.0, 1.0]])))`, input: '',
    tests: [['scores of (2, 0) are (−1, 3, 0)', 'np.allclose(scores(W, b, np.array([2.0, 0.0])), [-1, 3, 0])'], ['predict gives [0, 1, 2] for the three fruits', 'list(np.array(predict(W, b, np.array([[1.0, 1.0], [2.0, 0.0], [3.0, 1.0]])))) == [0, 1, 2]'], ['another W: rows (1, 0) and (0, 1) pick the bigger input', 'list(np.array(predict(np.eye(2), np.zeros(2), np.array([[5.0, 1.0], [0.0, 2.0], [3.0, 4.0]])))) == [0, 1, 1]'], ['prints [-1.  3.  0.]', /\[-1\.\s+3\.\s+0\.\]/]],
    hint: 'return W @ x + b  ·  return np.argmax(X @ W.T + b, axis=1)',
    tg: { task: 'Oru pazhathukku <code>scores(W, b, x)</code> = Wx + b, X-oda ovvoru row-kkum predicted class (argmax) tharura <code>predict(W, b, X)</code> — rendaiyum ezhudhunga. Checks trained machine-um vera W-um use pannum.', plan: 'scores: W @ x + b. predict: X @ W.T + b (N × k matrix) → argmax axis=1.', hint: 'return W @ x + b  ·  return np.argmax(X @ W.T + b, axis=1)' } },

  { label: 'Basic', title: 'A safe softmax', task: 'Write <code>softmax(z)</code> that returns the softmax probabilities of a 1-D array of scores. It must not overflow: <code>softmax([1000, 999])</code> must work. Subtract the maximum first.',
    starter: `import numpy as np

def softmax(z):
    z = np.array(z, dtype=float)
    # subtract the max, exponentiate, divide by the sum
    return z

print(np.round(softmax([2.0, 1.0, 0.1]), 3))`,
    sol: `import numpy as np

def softmax(z):
    z = np.array(z, dtype=float)
    e = np.exp(z - np.max(z))
    return e / e.sum()

print(np.round(softmax([2.0, 1.0, 0.1]), 3))`, input: '',
    tests: [['softmax([2, 1, 0.1]) = (0.659, 0.242, 0.099)', 'np.allclose(softmax([2.0, 1.0, 0.1]), [0.659, 0.2424, 0.0986], atol=1e-3)'], ['no overflow: softmax([1000, 999]) = (0.731, 0.269)', 'np.allclose(softmax([1000.0, 999.0]), [0.7311, 0.2689], atol=1e-3)'], ['outputs add up to 1 for other scores', 'abs(float(np.sum(softmax([-3.0, 5.0, 0.5, 2.0]))) - 1) < 1e-9'], ['prints [0.659 0.242 0.099]', /\[0\.659 0\.242 0\.099\]/]],
    hint: 'e = np.exp(z - np.max(z)); return e / e.sum()',
    tg: { task: '1-D scores array-oda softmax probabilities return panra <code>softmax(z)</code> ezhudhunga. Overflow aagakoodaadhu: <code>softmax([1000, 999])</code> work aaganum. Modhalla maximum-a kazhinga.', plan: 'z − max(z) → np.exp → sum-aal divide.', hint: 'e = np.exp(z - np.max(z)); return e / e.sum()' } },

  { label: 'Challenge', title: 'The delta rule in matrix form (linear outputs)', task: 'Write <code>delta_step(W, b, x, t, eta)</code> for <b>linear</b> outputs y = Wx + b: return the new W and b using ΔW = η (t − y) xᵀ and Δb = η (t − y). The checks use the slide example and other numbers.',
    starter: `import numpy as np

def delta_step(W, b, x, t, eta):
    y = W @ x + b
    # error, outer product, new W and b
    return W, b

W = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
b = np.zeros(3)
W2, b2 = delta_step(W, b, np.array([2.0, 0.0]), np.array([0.0, 1.0, 0.0]), 0.1)
print(np.round(W2, 2))
print(np.round(b2, 2))`,
    sol: `import numpy as np

def delta_step(W, b, x, t, eta):
    y = W @ x + b
    e = t - y
    W = W + eta * np.outer(e, x)
    b = b + eta * e
    return W, b

W = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
b = np.zeros(3)
W2, b2 = delta_step(W, b, np.array([2.0, 0.0]), np.array([0.0, 1.0, 0.0]), 0.1)
print(np.round(W2, 2))
print(np.round(b2, 2))`, input: '',
    tests: [['slide example: new W = [[0.6, 0], [0.2, 1], [0.6, 1]]', 'np.allclose(W2, [[0.6, 0.0], [0.2, 1.0], [0.6, 1.0]])'], ['slide example: new b = (−0.2, 0.1, −0.2)', 'np.allclose(b2, [-0.2, 0.1, -0.2])'], ['other numbers: W = 0, x = (1, 2), t = (1, 0), eta = 0.5', 'np.allclose(delta_step(np.zeros((2, 2)), np.zeros(2), np.array([1.0, 2.0]), np.array([1.0, 0.0]), 0.5)[0], [[0.5, 1.0], [0.0, 0.0]])']],
    hint: 'e = t - y · W = W + eta * np.outer(e, x) · b = b + eta * e',
    tg: { task: '<b>Linear</b> outputs y = Wx + b-ku <code>delta_step(W, b, x, t, eta)</code> ezhudhunga: ΔW = η (t − y) xᵀ, Δb = η (t − y) vechu pudhu W, b return pannunga. Checks slide example-um vera numbers-um use pannum.', plan: 'y = W @ x + b → e = t − y → W + η outer(e, x) → b + η e → return.', hint: 'e = t - y · W = W + eta * np.outer(e, x) · b = b + eta * e' } },

  { label: 'Challenge', title: 'One softmax training step', task: 'Complete <code>train_step(W, b, x, t, eta)</code>: softmax outputs, cross-entropy loss, and the update W ← W − η (y − t) xᵀ, b ← b − η (y − t). Return <code>W, b, loss</code> (the loss before the update). The checks replay the hand example and use other numbers.',
    starter: `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def train_step(W, b, x, t, eta):
    z = W @ x + b
    y = softmax(z)
    loss = 0.0
    # loss = -sum(t * log y); g = y - t; update W and b
    return W, b, loss

W, b = np.zeros((3, 2)), np.zeros(3)
W, b, L1 = train_step(W, b, np.array([3.0, 1.0]), np.array([0.0, 0.0, 1.0]), 0.3)
W, b, L2 = train_step(W, b, np.array([1.0, 1.0]), np.array([1.0, 0.0, 0.0]), 0.3)
print(round(L1, 4), round(L2, 4))
print(np.round(W, 4))`,
    sol: `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def train_step(W, b, x, t, eta):
    z = W @ x + b
    y = softmax(z)
    loss = -np.sum(t * np.log(y))
    g = y - t
    W = W - eta * np.outer(g, x)
    b = b - eta * g
    return W, b, loss

W, b = np.zeros((3, 2)), np.zeros(3)
W, b, L1 = train_step(W, b, np.array([3.0, 1.0]), np.array([0.0, 0.0, 1.0]), 0.3)
W, b, L2 = train_step(W, b, np.array([1.0, 1.0]), np.array([1.0, 0.0, 0.0]), 0.3)
print(round(L1, 4), round(L2, 4))
print(np.round(W, 4))`, input: '',
    tests: [['losses 1.0986 and 1.869', 'abs(float(L1) - 1.0986) < 1e-3 and abs(float(L2) - 1.869) < 1e-3'], ['final W row 1 = (−0.0463, 0.1537)', 'np.allclose(W[0], [-0.0463, 0.1537], atol=1e-3)'], ['final b = (0.1537, −0.1463, −0.0074)', 'np.allclose(b, [0.1537, -0.1463, -0.0074], atol=1e-3)'], ['other numbers: 2 classes, W = 0, x = (2,), t = (1, 0), eta = 1 → W = [[1], [−1]]', 'np.allclose(train_step(np.zeros((2, 1)), np.zeros(2), np.array([2.0]), np.array([1.0, 0.0]), 1.0)[0], [[1.0], [-1.0]])']],
    hint: 'loss = -np.sum(t * np.log(y)) · g = y - t · W = W - eta * np.outer(g, x) · b = b - eta * g',
    tg: { task: '<code>train_step(W, b, x, t, eta)</code>-a complete pannunga: softmax outputs, cross-entropy loss, update W ← W − η (y − t) xᵀ, b ← b − η (y − t). <code>W, b, loss</code> return pannunga (update-ku munnaadi loss). Checks hand example-a thirumba pannum, vera numbers-um use pannum.', plan: 'loss = −Σ t log y → g = y − t → W − η outer(g, x) → b − η g → return W, b, loss.', hint: 'loss = -np.sum(t * np.log(y)) · g = y - t · W = W - eta * np.outer(g, x) · b = b - eta * g' } },

  { label: 'Challenge', title: 'Check the gradient numerically', task: 'Write <code>numeric_grad(W, b, x, t, h)</code>: for every weight w_ji, compute (L(w_ji + h) − L(w_ji − h)) / (2h) and return the matrix. The program compares it with the formula (y − t)xᵀ; the checks also use another network.',
    starter: `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def loss(W, b, x, t):
    return -np.sum(t * np.log(softmax(W @ x + b)))

def numeric_grad(W, b, x, t, h=1e-5):
    G = np.zeros_like(W)
    # for every (j, i): nudge W[j, i] up and down by h, central difference
    return G

W = np.array([[0.5, -1.0], [0.2, 0.3], [-0.4, 0.8]])
b = np.array([0.1, 0.0, -0.1])
x = np.array([3.0, 1.0]); t = np.array([0.0, 0.0, 1.0])
num = numeric_grad(W, b, x, t)
ana = np.outer(softmax(W @ x + b) - t, x)
print(np.round(num, 4))
print("match:", np.allclose(num, ana, atol=1e-6))`,
    sol: `import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def loss(W, b, x, t):
    return -np.sum(t * np.log(softmax(W @ x + b)))

def numeric_grad(W, b, x, t, h=1e-5):
    G = np.zeros_like(W)
    for j in range(W.shape[0]):
        for i in range(W.shape[1]):
            Wp = W.copy(); Wp[j, i] += h
            Wm = W.copy(); Wm[j, i] -= h
            G[j, i] = (loss(Wp, b, x, t) - loss(Wm, b, x, t)) / (2 * h)
    return G

W = np.array([[0.5, -1.0], [0.2, 0.3], [-0.4, 0.8]])
b = np.array([0.1, 0.0, -0.1])
x = np.array([3.0, 1.0]); t = np.array([0.0, 0.0, 1.0])
num = numeric_grad(W, b, x, t)
ana = np.outer(softmax(W @ x + b) - t, x)
print(np.round(num, 4))
print("match:", np.allclose(num, ana, atol=1e-6))`, input: '',
    tests: [['numeric = (y − t)xᵀ for the given network', 'np.allclose(numeric_grad(W, b, x, t), np.outer(softmax(W @ x + b) - t, x), atol=1e-6)'], ['another network (2 × 2)', 'np.allclose(numeric_grad(np.array([[1.0, -1.0], [0.5, 2.0]]), np.array([0.1, -0.2]), np.array([1.0, 3.0]), np.array([0.0, 1.0])), np.outer(softmax(np.array([[1.0, -1.0], [0.5, 2.0]]) @ np.array([1.0, 3.0]) + np.array([0.1, -0.2])) - np.array([0.0, 1.0]), np.array([1.0, 3.0])), atol=1e-6)'], ['W itself is not changed', 'np.allclose(W, [[0.5, -1.0], [0.2, 0.3], [-0.4, 0.8]])'], ['prints match: True', /match: True/]],
    hint: 'two loops over j and i · Wp = W.copy(); Wp[j, i] += h · Wm = W.copy(); Wm[j, i] -= h · G[j, i] = (loss(Wp, …) − loss(Wm, …)) / (2 * h)',
    tg: { task: '<code>numeric_grad(W, b, x, t, h)</code> ezhudhunga: ovvoru weight w_ji-kkum (L(w_ji + h) − L(w_ji − h)) / (2h) kandupidichu matrix-aa return pannunga. Program adha (y − t)xᵀ formula-voda compare pannum; checks vera network-um use pannum.', plan: 'j, i rendu loops → W-a copy panni ovvonnulayum h add / subtract → loss difference ÷ 2h → G[j, i]. Original W-a maatthaadheenga (copy!).', hint: 'j, i rendu loops · Wp = W.copy(); Wp[j, i] += h · Wm = W.copy(); Wm[j, i] -= h · G[j, i] = (loss(Wp, …) − loss(Wm, …)) / (2 * h)' } },

  { label: 'Real-world', title: 'Selvi\'s confusion matrix', story: 'At the end of the day Selvi checks a sample of fruits from the bins and writes, for each fruit, its true name and the bin it was found in.',
    task: 'Read <b>n</b>, then n lines "true predicted" (names Lemon, Guava, Mango). Print the confusion matrix, one row per true class as <code>Lemon [2, 0, 0]</code>, then <code>accuracy 0.667</code> (3 decimals). A second check uses other data.',
    starter: `names = ["Lemon", "Guava", "Mango"]
n = int(input())
C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
for _ in range(n):
    true, pred = input().split()
    # add 1 to C[row of true][column of pred]

# print each row with its name, then the accuracy
`, input: CM_INPUT,
    sol: `names = ["Lemon", "Guava", "Mango"]
n = int(input())
C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
for _ in range(n):
    true, pred = input().split()
    C[names.index(true)][names.index(pred)] += 1
for i in range(3):
    print(names[i], C[i])
correct = C[0][0] + C[1][1] + C[2][2]
print(f"accuracy {correct / n:.3f}")`,
    tests: [['Given data: Guava row [0, 1, 1]', /Guava \[0, 1, 1\]/], ['Given data: Lemon row [2, 0, 0]', /Lemon \[2, 0, 0\]/], ['Given data: accuracy 0.667', /accuracy 0\.667/], ['Other data (4 fruits, 3 right): accuracy 0.750 and Mango [1, 0, 1]', /Mango \[1, 0, 1\][\s\S]*accuracy 0\.750/, '4\nLemon Lemon\nMango Lemon\nGuava Guava\nMango Mango']],
    hint: 'C[names.index(true)][names.index(pred)] += 1 · for i in range(3): print(names[i], C[i]) · accuracy = diagonal sum / n',
    tg: { story: 'Naal mudivula Selvi bins-la irundhu sila pazhangalai check panni, ovvoru pazhathukkum adhoda nijamaana per-um adhu kidaicha bin-um ezhudhuraanga.', task: '<b>n</b>, appuram n lines "true predicted" (per Lemon, Guava, Mango) padinga. Confusion matrix-a true class-ku oru row-aa <code>Lemon [2, 0, 0]</code> maadhiri print panni, appuram <code>accuracy 0.667</code> (3 decimals). Rendaavadhu check vera data use pannum.', plan: '3 × 3 zeros → ovvoru line-kkum names.index vechu row, column → += 1 → rows print → diagonal sum ÷ n.', hint: 'C[names.index(true)][names.index(pred)] += 1 · for i in range(3): print(names[i], C[i]) · accuracy = diagonal sum / n' } },

  { label: 'Project', title: 'A complete single-layer fruit classifier', story: 'Put the whole topic together into the program inside Selvi\'s machine: read labelled training fruits, train a softmax single-layer network with the matrix-form update, then sort labelled test fruits and report the accuracy and the confusion matrix.',
    task: 'Complete <code>fit(X, labels, k, eta, epochs)</code> (batch gradient descent from W = 0: one-hot T, Y = softmax_rows(X Wᵀ + b), G = (Y − T)/N, W ← W − η Gᵀ X, b ← b − η ΣG), <code>predict(W, b, X)</code> and <code>confusion(true, pred, k)</code>. Input: n, n training lines "weight colour name", m, m test lines. The printing is written. A second check uses other fruits.',
    starter: `${PROJ_HEAD}
def fit(X, labels, k, eta, epochs):
    N, n = X.shape
    W = np.zeros((k, n))
    b = np.zeros(k)
    # one-hot targets, then repeat: Y, G = (Y - T) / N, update W and b
    return W, b

def predict(W, b, X):
    # argmax of the scores of every row
    return np.zeros(len(X), dtype=int)

def confusion(true, pred, k):
    C = np.zeros((k, k), dtype=int)
    # C[t, p] += 1 for every pair
    return C
${PROJ_TAIL}`,
    sol: `${PROJ_HEAD}
def fit(X, labels, k, eta, epochs):
    N, n = X.shape
    T = np.eye(k)[labels]
    W = np.zeros((k, n))
    b = np.zeros(k)
    for epoch in range(epochs):
        Y = softmax_rows(X @ W.T + b)
        G = (Y - T) / N
        W = W - eta * G.T @ X
        b = b - eta * G.sum(axis=0)
    return W, b

def predict(W, b, X):
    return np.argmax(X @ W.T + b, axis=1)

def confusion(true, pred, k):
    C = np.zeros((k, k), dtype=int)
    for t, p in zip(true, pred):
        C[t, p] += 1
    return C
${PROJ_TAIL}`, input: PROJ_INPUT,
    tests: [['Given fruits: training accuracy 1.0', /training accuracy: 1\.0/], ['Given fruits: test accuracy 0.833', /test accuracy: 0\.833/], ['Given fruits: the mango (2.4, 0.5) goes to the guava bin → Mango [0, 1, 1]', /Mango \[0, 1, 1\]/], ['confusion() works on its own', "isinstance(confusion([0, 1, 1], [0, 1, 0], 2), np.ndarray) and confusion([0, 1, 1], [0, 1, 0], 2).tolist() == [[1, 0], [1, 1]]"], ['Other fruits: test accuracy 0.667', /test accuracy: 0\.667/, PROJ_INPUT2]],
    hint: 'fit: T = np.eye(k)[labels]; for epoch in range(epochs): Y = softmax_rows(X @ W.T + b); G = (Y - T) / N; W = W - eta * G.T @ X; b = b - eta * G.sum(axis=0). predict: np.argmax(X @ W.T + b, axis=1). confusion: for t, p in zip(true, pred): C[t, p] += 1.',
    tg: { story: 'Full topic-a Selvi machine-kulla irukura program-aa serunga: label irukura training pazhangalai padichu, matrix-form update vechu softmax single-layer network-a train panni, label irukura test pazhangalai sort panni accuracy-um confusion matrix-um sollunga.', task: '<code>fit(X, labels, k, eta, epochs)</code> (W = 0-la irundhu batch gradient descent: one-hot T, Y = softmax_rows(X Wᵀ + b), G = (Y − T)/N, W ← W − η Gᵀ X, b ← b − η ΣG), <code>predict(W, b, X)</code>, <code>confusion(true, pred, k)</code> — moonaiyum complete pannunga. Input: n, n training lines "weight colour name", m, m test lines. Printing ezhudhiyaachu. Rendaavadhu check vera pazhangal use pannum.', plan: '(1) fit: np.eye(k)[labels] → epochs loop-la Y, G, W, b. (2) predict: X @ W.T + b-oda argmax axis=1. (3) confusion: zip(true, pred) mela C[t, p] += 1.', hint: 'fit: T = np.eye(k)[labels]; epochs loop: Y = softmax_rows(X @ W.T + b); G = (Y - T) / N; W = W - eta * G.T @ X; b = b - eta * G.sum(axis=0). predict: np.argmax(X @ W.T + b, axis=1). confusion: for t, p in zip(true, pred): C[t, p] += 1.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /W\s*=\s*W\s*\+\s*eta\s*\*\s*np\.outer\(\s*(g|y\s*-\s*t)\s*,/, en: 'Wrong sign: (y − t)xᵀ is the gradient (uphill). Gradient descent <b>subtracts</b> it: <code>W = W - eta * np.outer(y - t, x)</code> (or adds <code>np.outer(t - y, x)</code>).', tg: 'Thappu sign: (y − t)xᵀ = gradient (mela poagura dhisai). Gradient descent adha <b>kazhikkum</b>: <code>W = W - eta * np.outer(y - t, x)</code> (illa <code>np.outer(t - y, x)</code>-a add pannunga).' },
  { code: /np\.dot\(\s*(g|e|y\s*-\s*t|t\s*-\s*y)\s*,\s*x\s*\)/, en: '<code>np.dot(g, x)</code> is an inner product (needs equal lengths and gives one number). The weight change is the <b>outer</b> product, a k × n matrix: <code>np.outer(g, x)</code>.', tg: '<code>np.dot(g, x)</code> inner product (same length venum, oru number dhaan kudukkum). Weight maatram <b>outer</b> product, k × n matrix: <code>np.outer(g, x)</code>.' },
  { err: /shapes \(\d+,\d*\)? ?and \(\d+,\d*\)? ?not aligned|matmul: Input operand 1 has a mismatch/, en: 'Shape mismatch in a matrix product. For one input use <code>W @ x</code> with W (k, n) and x (n,). For a table X (N, n) use <code>X @ W.T</code>, which gives (N, k).', tg: 'Matrix product-la shape mismatch. Oru input-ku W (k, n), x (n,)-oda <code>W @ x</code>. Table X (N, n)-ku <code>X @ W.T</code> use pannunga, adhu (N, k) kudukkum.' },
  { code: /np\.exp\(\s*z\s*\)/, no: /max/, en: 'Your softmax uses <code>np.exp(z)</code> directly: big scores overflow to inf and give nan. Subtract the maximum first: <code>np.exp(z - np.max(z))</code>. The probabilities do not change.', tg: 'Unga softmax <code>np.exp(z)</code>-a neraa use pannudhu: periya scores inf-aa overflow aagi nan kudukkum. Modhalla maximum-a kazhinga: <code>np.exp(z - np.max(z))</code>. Probabilities maaraadhu.' },
  { code: /def (train_step|fit)\b/, no: /\bb\s*=\s*b\s*-|\bb\s*-=|\bb\s*=\s*b\s*\+|\bb\s*\+=/, en: 'The weights are updated but the <b>bias</b> is not. Add <code>b = b - eta * g</code> (one sample) or <code>b = b - eta * G.sum(axis=0)</code> (a batch); without it every border must pass through the origin.', tg: 'Weights update aagudhu, aana <b>bias</b> aagala. <code>b = b - eta * g</code> (oru sample) illa <code>b = b - eta * G.sum(axis=0)</code> (batch) serunga; illaatti ovvoru border-um origin vazhiyaa dhaan poagum.' },
  { code: /np\.argmax\(\s*X\s*@\s*W\.T\s*\+\s*b\s*\)/, en: '<code>np.argmax</code> of a whole matrix without <code>axis=1</code> returns one number (the position in the flattened matrix). Use <code>np.argmax(X @ W.T + b, axis=1)</code> to get one class per row.', tg: 'Full matrix-oda <code>np.argmax</code> <code>axis=1</code> illaama oru number dhaan kudukkum (flatten panna position). Row-ku oru class-ku <code>np.argmax(X @ W.T + b, axis=1)</code> use pannunga.' },
  { code: /np\.eye\(\s*labels\s*\)/, en: '<code>np.eye(labels)</code> is wrong: np.eye needs the number of classes. Build one-hot rows with <code>np.eye(k)[labels]</code>.', tg: '<code>np.eye(labels)</code> thappu: np.eye-ku classes ennikkai venum. One-hot rows-ku <code>np.eye(k)[labels]</code>.' },
  { code: /Wp\s*=\s*W\s*[\n;]/, en: '<code>Wp = W</code> does not copy: changing Wp also changes W, so every slope is wrong. Use <code>Wp = W.copy()</code>.', tg: '<code>Wp = W</code> copy pannaadhu: Wp-a maatthunaa W-um maarum, so ovvoru slope-um thappu. <code>Wp = W.copy()</code> use pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a single-layer neural network.', co: 'CO4', k: 'K1',
      a: 'A single-layer neural network is a layer of k output neurons that all receive the same n inputs directly, with one layer of adjustable weights W (k × n) and biases b (k). Its output is <b>y = f(Wx + b)</b>; there is no hidden layer. With softmax outputs it is used for k-class classification.',
      tg: { q: 'Single-layer neural network define pannunga.', a: 'Ore n inputs-a neraa vaangura k output neurons layer; weights oru layer dhaan (W k × n, b k). y = f(Wx + b), hidden layer illa. Formula-voda ezhudhunga.' } },
    { q: 'Write the forward equations of a single-layer network with n inputs and k outputs, giving the shape of each quantity.', co: 'CO4', k: 'K1',
      a: `${T(R`z = Wx + b`)}, ${T(R`y = f(z)`)}, with ${T(R`x: n \times 1`)}, ${T(R`W: k \times n`)}, ${T(R`b, z, y: k \times 1`)}. Element-wise: ${T(R`z_j = \sum_{i=1}^{n} w_{ji}x_i + b_j`)}. The predicted class is ${T(R`\arg\max_j y_j`)}.`,
      tg: { q: 'n inputs, k outputs single-layer network-oda forward equations-a shapes-oda ezhudhunga.', a: 'z = Wx + b, y = f(z); x n×1, W k×n, b/z/y k×1. z_j = Σ w_ji x_i + b_j. Class = argmax.' } },
    { q: 'How many trainable parameters does a single-layer network with 4 inputs and 3 output units have?', co: 'CO4', k: 'K3',
      a: `Weights ${T(R`k \times n = 3 \times 4 = 12`)}, biases ${T('k = 3')}; total <b>15</b>.`,
      tg: { q: '4 inputs, 3 output units single-layer network-la evlo trainable parameters?', a: '3 × 4 = 12 weights + 3 biases = 15.' } },
    { q: 'What is one-hot encoding? Write the target vector of the third class in a 4-class problem.', co: 'CO4', k: 'K1',
      a: 'One-hot encoding represents class c out of k by a k-vector with 1 in position c and 0 elsewhere. Third of four classes: <b>t = (0, 0, 1, 0)</b>.',
      tg: { q: 'One-hot encoding enna? 4-class problem-la moonaavadhu class target vector ezhudhunga.', a: 'Class position-la 1, matha idathula 0. (0, 0, 1, 0).' } },
    { q: 'Why should classes not be coded as 1, 2, 3 in a single output unit?', co: 'CO4', k: 'K2',
      a: 'A single numeric output imposes an order and equal spacing (class 3 "greater" than class 2, and 2 "between" 1 and 3) that does not exist for categories such as fruits. The error between 1 and 3 would count double. One output unit per class with one-hot targets treats every class equally.',
      tg: { q: 'Classes-a oru output unit-la 1, 2, 3 nu yen code pannakoodaadhu?', a: 'Illaadha order, equal spacing force aagum; 1-kkum 3-kkum error double-aa count aagum. Class-ku oru unit + one-hot.' } },
    { q: 'Define the softmax function and state two of its properties.', co: 'CO4', k: 'K1',
      a: `${T(R`y_j = \dfrac{e^{z_j}}{\sum_{l=1}^{k} e^{z_l}}`)}. Properties: (1) ${T(R`0 < y_j < 1`)} and ${T(R`\sum_j y_j = 1`)}, so the outputs form a probability vector; (2) it keeps the order of the scores, and ${T(R`\text{softmax}(z + c) = \text{softmax}(z)`)} for any constant c.`,
      tg: { q: 'Softmax function define panni rendu properties sollunga.', a: 'y_j = e^{z_j}/Σ e^{z_l}. (1) 0-1 naduvula, sum 1. (2) order maaraadhu, constant add panna maaraadhu.' } },
    { q: 'Compute the softmax of z = (1, 0, 0).', co: 'CO4', k: 'K3',
      a: `${T(R`e^1 = 2.7183,\ e^0 = 1`)}; sum = 4.7183. ${T(R`y = (2.7183/4.7183,\ 1/4.7183,\ 1/4.7183) = (0.576,\ 0.212,\ 0.212)`)}.`,
      tg: { q: 'z = (1, 0, 0)-oda softmax kandupidinga.', a: 'e = 2.7183, 1, 1; sum 4.7183; y = (0.576, 0.212, 0.212).' } },
    { q: 'Define the cross-entropy loss. Find its value when the true class has probability 0.8.', co: 'CO4', k: 'K3',
      a: `${T(R`L = -\sum_j t_j \ln y_j`)}; with a one-hot target ${T(R`L = -\ln y_c`)}. For ${T(R`y_c = 0.8`)}: ${T(R`L = -\ln 0.8 = 0.223`)}.`,
      tg: { q: 'Cross-entropy loss define pannunga. True class probability 0.8-na adhoda value?', a: 'L = −Σ t_j ln y_j = −ln y_c; −ln 0.8 = 0.223.' } },
    { q: 'State the delta rule for a single-layer network in matrix form.', co: 'CO4', k: 'K1',
      a: `${T(R`\Delta W = \eta\,(t - y)\,x^{T}`)}, ${T(R`\Delta b = \eta\,(t - y)`)}, i.e. ${T(R`\Delta w_{ji} = \eta (t_j - y_j) x_i`)} for every output unit j and input i; η is the learning rate.`,
      tg: { q: 'Single-layer network-ku matrix form delta rule sollunga.', a: 'ΔW = η (t − y) xᵀ, Δb = η (t − y); element-aa Δw_ji = η (t_j − y_j) x_i.' } },
    { q: 'What is an outer product? Compute u vᵀ for u = (1, −2) and v = (3, 1).', co: 'CO4', k: 'K3',
      a: `The outer product of a column u (k × 1) and a row vᵀ (1 × n) is the k × n matrix with entries ${T('u_j v_i')}. ${T(R`\begin{bmatrix}1\\-2\end{bmatrix}\begin{bmatrix}3 & 1\end{bmatrix} = \begin{bmatrix}3 & 1\\-6 & -2\end{bmatrix}`)}.`,
      tg: { q: 'Outer product enna? u = (1, −2), v = (3, 1)-ku u vᵀ kandupidinga.', a: 'Column × row = k × n matrix, entry u_j v_i. [[3, 1], [−6, −2]].' } },
    { q: 'For softmax outputs with cross-entropy loss, write the gradient of the loss with respect to W and b.', co: 'CO4', k: 'K1',
      a: `${T(R`\nabla_W L = (y - t)\,x^T`)}, ${T(R`\nabla_b L = y - t`)}, because ${T(R`\partial L/\partial z_j = y_j - t_j`)} and ${T(R`\partial z_j/\partial w_{ji} = x_i`)}.`,
      tg: { q: 'Softmax + cross-entropy-ku W, b-oda loss gradient ezhudhunga.', a: '∇_W L = (y − t)xᵀ, ∇_b L = y − t; ∂L/∂z = y − t, ∂z/∂w = x.' } },
    { q: 'Why does softmax with cross-entropy give an update of the same form as the delta rule?', co: 'CO4', k: 'K2',
      a: `The derivative of the cross-entropy through the softmax simplifies to ${T(R`\partial L/\partial z = y - t`)} (the softmax derivative cancels against the log). So the step ${T(R`W \leftarrow W - \eta (y - t)x^T = W + \eta (t - y)x^T`)} is exactly the delta-rule form "error × input", with y now the softmax output.`,
      tg: { q: 'Softmax + cross-entropy yen delta rule maadhiriye update kudukkudhu?', a: 'Softmax derivative log-oda cancel aagi ∂L/∂z = y − t aagudhu; so W + η (t − y)xᵀ = "error × input".' } },
    { q: 'Write the equation of the decision boundary between classes i and j of a single-layer network.', co: 'CO4', k: 'K2',
      a: `The classes tie where ${T(R`z_i = z_j`)}: ${T(R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`)}, where ${T('w_i')} is row i of W. It is a straight line in 2-D (a hyperplane in n-D).`,
      tg: { q: 'Single-layer network-la class i, j naduvula decision boundary equation ezhudhunga.', a: 'z_i = z_j: (w_i − w_j)·x + (b_i − b_j) = 0. 2-D-la straight line.' } },
    { q: 'Why is a single-layer network called a linear classifier?', co: 'CO4', k: 'K2',
      a: 'Every score z_j = w_j·x + b_j is linear in x, and the activation (softmax or step) does not change which score is largest. So every border z_i = z_j is linear (a hyperplane), and each class region is an intersection of half-spaces (convex).',
      tg: { q: 'Single-layer network-a yen linear classifier nu solrom?', a: 'Scores x-la linear; activation biggest score-a maatthaadhu; so borders hyperplanes, regions convex.' } },
    { q: 'Show briefly that a single-layer network cannot compute XOR.', co: 'CO4', k: 'K2',
      a: `Need ${T(R`b \le 0`)} (0,0 → 0), ${T(R`w_2 + b > 0`)}, ${T(R`w_1 + b > 0`)} (0,1 and 1,0 → 1), ${T(R`w_1 + w_2 + b \le 0`)} (1,1 → 0). Adding the middle two: ${T(R`w_1 + w_2 + b > -b \ge 0`)}, contradicting the last. Hence no weights exist.`,
      tg: { q: 'Single-layer network XOR compute panna mudiyaadhu nu sureka kaattunga.', a: 'Naalu inequalities ezhudhi, naduvula rendaiyum add panna kadaisiyoda contradict aagum.' } },
    { q: 'How is a single-layer softmax network related to logistic regression?', co: 'CO4', k: 'K2',
      a: `It is exactly multinomial (softmax) logistic regression: same model ${T(R`P(c\mid x) = \text{softmax}(Wx + b)_c`)}, same cross-entropy (negative log-likelihood) loss. For k = 2, ${T(R`y_1 = \sigma\big((w_1 - w_2)\cdot x + (b_1 - b_2)\big)`)}, which is binary logistic regression.`,
      tg: { q: 'Single-layer softmax network logistic regression-oda epdi related?', a: 'Adhe model = multinomial logistic regression; k = 2-la sigmoid = binary logistic regression.' } },
    { q: 'Define the confusion matrix and accuracy.', co: 'CO4', k: 'K1',
      a: 'A confusion matrix C is a k × k table where C<sub>jl</sub> counts the test examples of true class j that were predicted as class l. Accuracy = (sum of the diagonal) ÷ (total count) = share of correct predictions.',
      tg: { q: 'Confusion matrix, accuracy define pannunga.', a: 'k × k table, C_jl = true j, predicted l count. Accuracy = diagonal sum ÷ total.' } },
    { q: 'A 2-class confusion matrix is [[5, 1], [2, 7]] (rows = true). Find the accuracy.', co: 'CO4', k: 'K3',
      a: `Correct = 5 + 7 = 12; total = 15; ${T(R`\text{accuracy} = 12/15 = 0.8`)}.`,
      tg: { q: '2-class confusion matrix [[5, 1], [2, 7]] (rows = true). Accuracy kandupidinga.', a: '12 / 15 = 0.8.' } },
    { q: 'Why is max(z) subtracted from the scores when softmax is implemented in code?', co: 'CO4', k: 'K2',
      a: `For large scores ${T('e^{z}')} overflows (e.g. e^1000 = inf), giving inf/inf = nan. Since ${T(R`\text{softmax}(z - c) = \text{softmax}(z)`)}, subtracting c = max z changes nothing mathematically and keeps every exponent ≤ 0.`,
      tg: { q: 'Code-la softmax pannumbodhu yen max(z)-a scores-la irundhu kazhikkurom?', a: 'Periya scores-ku exp overflow → nan. softmax(z − c) = softmax(z), so max kazhichaa safe, answer maaraadhu.' } },
    { q: 'What happens when the learning rate is too small or too large in training a single-layer network?', co: 'CO4', k: 'K2',
      a: 'Too small: the loss decreases very slowly and many epochs are needed (on the fruit data, η = 0.01 leaves the loss near ln 3 after 60 epochs). Too large: steps overshoot the minimum, the loss oscillates or jumps up and may diverge (η = 3 sends the loss from 1.10 to about 4.1 in two steps).',
      tg: { q: 'Learning rate romba chinnadhaa illa romba periyadhaa irundhaa enna aagum?', a: 'Chinnadhu: mella irangum, niraiya epochs. Periyadhu: overshoot, oscillate, diverge aagalaam. Fruit numbers-oda ezhudhunga.' } },
  ],
  partB: [
    { q: 'With a neat diagram explain the architecture of a single-layer neural network for k-class classification. Write the forward pass in matrix form, and compute the scores, softmax outputs and predicted class for x = (2, 0) when W = [[−2, 3], [0, −4], [2, 2]] and b = (3, 3, −4).', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Diagram</b> <span class="mk">3 marks</span> n input nodes (x₁ = weight, x₂ = colour) each joined to every one of k = 3 output neurons (lemon, guava, mango); each edge carries w<sub>ji</sub>; each output has a bias b<sub>j</sub> and a softmax activation. One layer of weights, no hidden layer.</li>
        <li><b>Equations</b> <span class="mk">3 marks</span> ${T(R`z = Wx + b`)} (W: k × n), ${T(R`y_j = e^{z_j}/\sum_l e^{z_l}`)}, ${T(R`\hat c = \arg\max_j y_j`)}; one-hot targets t for training.</li>
        <li><b>Scores</b> <span class="mk">3 marks</span> z₁ = −4 + 0 + 3 = −1; z₂ = 0 + 0 + 3 = 3; z₃ = 4 + 0 − 4 = 0.</li>
        <li><b>Softmax</b> <span class="mk">3 marks</span> e<sup>z</sup> = (0.3679, 20.0855, 1); sum = 21.4534; y = (0.0171, 0.9362, 0.0466).</li>
        <li><b>Decision</b> <span class="mk">1 mark</span> Guava with probability 0.936 (loss −ln 0.9362 = 0.066 if it is a guava).</li></ol>`,
      tg: { q: 'k-class classification-ku single-layer neural network architecture-a diagram-oda explain panni, matrix form forward pass ezhudhi, x = (2, 0)-ku scores, softmax, class kandupidinga.', a: 'Plan: diagram (inputs → 3 outputs, ella edges, biases) (3) → z = Wx + b, softmax, argmax (3) → moonu scores (3) → exp, sum, y (3) → Guava 0.936 (1).' } },
    { q: 'Starting from the sum-of-squared-errors of a layer of linear output units, derive the delta rule in matrix form ΔW = η (t − y) xᵀ. Apply it once with W = [[1, 0], [0, 1], [1, 1]], b = 0, x = (2, 0), t = (0, 1, 0), η = 0.1 and show that the error decreases.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Error</b> <span class="mk">2 marks</span> ${T(R`E = \tfrac12\sum_j (t_j - y_j)^2`)}, ${T(R`y_j = \sum_i w_{ji}x_i + b_j`)}.</li>
        <li><b>Partial derivative</b> <span class="mk">3 marks</span> only y<sub>j</sub> depends on w<sub>ji</sub>: ${T(R`\partial E/\partial w_{ji} = -(t_j - y_j)x_i`)}; ${T(R`\partial E/\partial b_j = -(t_j - y_j)`)}.</li>
        <li><b>Matrix form</b> <span class="mk">2 marks</span> ${T(R`\Delta w_{ji} = -\eta\,\partial E/\partial w_{ji} = \eta (t_j - y_j)x_i = [\eta (t - y)x^T]_{ji}`)}, so ${T(R`\Delta W = \eta (t - y)x^T`)}, ${T(R`\Delta b = \eta (t - y)`)}.</li>
        <li><b>Numerical step</b> <span class="mk">4 marks</span> y = Wx = (2, 0, 2); t − y = (−2, 1, −2); ΔW = 0.1 (−2, 1, −2)ᵀ(2, 0) = [[−0.4, 0], [0.2, 0], [−0.4, 0]]; Δb = (−0.2, 0.1, −0.2); new W = [[0.6, 0], [0.2, 1], [0.6, 1]].</li>
        <li><b>Check</b> <span class="mk">2 marks</span> new y = (1.2 − 0.2, 0.4 + 0.1, 1.2 − 0.2) = (1, 0.5, 1); SSE 9 → 2.25 (each error halved since 1 − η(‖x‖² + 1) = 0.5). The colour column did not change because x₂ = 0.</li></ol>`,
      tg: { q: 'Linear output units layer-oda SSE-la irundhu ΔW = η (t − y) xᵀ derive panni, kudutha numbers-oda oru thadava apply panni error korayudhu nu kaattunga.', a: 'Plan: E ezhudhunga (2) → ∂E/∂w_ji (3) → outer product form (2) → y, t − y, ΔW, new W (4) → new y, SSE 9 → 2.25 (2).' } },
    { q: 'For a single-layer network with softmax outputs and cross-entropy loss, derive ∂L/∂z = y − t and ∂L/∂W = (y − t)xᵀ. Verify the result numerically at W = 0, b = 0 for x = (3, 1), t = (0, 0, 1).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Loss</b> <span class="mk">2 marks</span> ${T(R`L = -\sum_j t_j \ln y_j = -\sum_j t_j z_j + \ln\sum_l e^{z_l}`)} (using ${T(R`\sum_j t_j = 1`)}).</li>
        <li><b>Score gradient</b> <span class="mk">3 marks</span> ${T(R`\partial L/\partial z_j = -t_j + e^{z_j}/\sum_l e^{z_l} = y_j - t_j`)}.</li>
        <li><b>Chain rule</b> <span class="mk">3 marks</span> ${T(R`\partial z_j/\partial w_{ji} = x_i`)} ⇒ ${T(R`\partial L/\partial w_{ji} = (y_j - t_j)x_i`)}, i.e. ${T(R`\nabla_W L = (y - t)x^T`)}, ${T(R`\nabla_b L = y - t`)}.</li>
        <li><b>Analytic at W = 0</b> <span class="mk">2 marks</span> y = (1/3, 1/3, 1/3), y − t = (1/3, 1/3, −2/3), gradient = [[1, 0.3333], [1, 0.3333], [−2, −0.6667]]; L = ln 3 = 1.0986.</li>
        <li><b>Numerical check</b> <span class="mk">3 marks</span> nudge w₃₁ by ±0.001: (L(+h) − L(−h))/0.002 = −2.0000; w₁₁: 1.0000; matches the analytic matrix to 4 decimals.</li></ol>`,
      tg: { q: 'Softmax + cross-entropy-ku ∂L/∂z = y − t, ∂L/∂W = (y − t)xᵀ derive panni, W = 0, x = (3, 1), mango-ku numerical-aa verify pannunga.', a: 'Plan: L-a log-sum-exp form-la (2) → ∂L/∂z_j (3) → chain rule (3) → W = 0-la analytic matrix (2) → ±h nudge, −2.0000 match (3).' } },
    { q: 'A single-layer softmax network sorts fruits (x₁ = weight in 100 g, x₂ = colour) into lemon, guava, mango. Starting from W = 0, b = 0 with η = 0.3, carry out two training updates: first on a mango x = (3, 1), then on a lemon x = (1, 1). Show every matrix product and the loss before and after each update.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Update 1: forward</b> <span class="mk">2 marks</span> z = (0, 0, 0), y = (1/3, 1/3, 1/3), t = (0, 0, 1), L = ln 3 = 1.0986.</li>
        <li><b>Update 1: step</b> <span class="mk">3 marks</span> y − t = (1/3, 1/3, −2/3); (y − t)xᵀ = [[1, 1/3], [1, 1/3], [−2, −2/3]]; W = −0.3 × that = [[−0.3, −0.1], [−0.3, −0.1], [0.6, 0.2]]; b = (−0.1, −0.1, 0.2). Mango loss after: 0.0712.</li>
        <li><b>Update 2: forward</b> <span class="mk">3 marks</span> z = (−0.3 − 0.1 − 0.1, −0.5, 0.6 + 0.2 + 0.2) = (−0.5, −0.5, 1); e<sup>z</sup> = (0.6065, 0.6065, 2.7183), sum 3.9313; y = (0.1543, 0.1543, 0.6914); L = −ln 0.1543 = 1.869 (the net wrongly says mango).</li>
        <li><b>Update 2: step</b> <span class="mk">3 marks</span> y − t = (−0.8457, 0.1543, 0.6914); with x = (1, 1) both columns change by −0.3(y<sub>j</sub> − t<sub>j</sub>): W = [[−0.0463, 0.1537], [−0.3463, −0.1463], [0.3926, −0.0074]], b = (0.1537, −0.1463, −0.0074).</li>
        <li><b>Check</b> <span class="mk">2 marks</span> lemon after: y = (0.3952, 0.1607, 0.4441), L = 0.928 &lt; 1.869. Each step lowers the loss of the example it used.</li></ol>`,
      tg: { q: 'W = 0, η = 0.3-la irundhu mango (3, 1), appuram lemon (1, 1) mela rendu updates pannunga; ovvoru matrix product-um, loss munnaadi/appuram kaattunga.', a: 'Plan: update 1 forward (2) → (y − t)xᵀ, new W, b (3) → update 2 z, exp, y, L = 1.869 (3) → step, new W, b (3) → lemon loss 0.928 check (2).' } },
    { q: 'Prove that the decision regions of a single-layer network are bounded by straight lines and are convex. For W = [[−2, 3], [0, −4], [2, 2]], b = (3, 3, −4) find the three borders, the point where they meet, and sketch the regions with the training fruits.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Proof</b> <span class="mk">4 marks</span> class i wins where ${T(R`z_i \ge z_j\ \forall j`)}. Each condition ${T(R`(w_i - w_j)\cdot x + (b_i - b_j) \ge 0`)} is a half-plane; the border is the line where it equals 0. The region is an intersection of half-planes, hence convex (the segment between two points of it stays inside).</li>
        <li><b>Borders</b> <span class="mk">4 marks</span> L|G: −2x₁ + 7x₂ = 0; L|M: −4x₁ + x₂ + 7 = 0; G|M: −2x₁ − 6x₂ + 7 = 0.</li>
        <li><b>Meeting point</b> <span class="mk">2 marks</span> from the first two: x₂ = 2x₁/7, −4x₁ + 2x₁/7 + 7 = 0 ⇒ x₁ = 49/26 = 1.885, x₂ = 7/13 = 0.538; it also satisfies the third.</li>
        <li><b>Sketch</b> <span class="mk">3 marks</span> lemon region left/top (light, yellow), guava region bottom (green), mango region right (heavy, yellow); the three borders are rays from (1.885, 0.538). All 9 training fruits lie in their own regions (weakest: guava (2.2, 0.3), margin 0.8).</li></ol>`,
      tg: { q: 'Single-layer network decision regions straight lines-aal bound aagi convex nu prove panni, kudutha W, b-ku moonu borders, sandhikkura point kandupidichu regions sketch pannunga.', a: 'Plan: half-plane proof, convex (4) → moonu border equations (4) → (49/26, 7/13) (2) → sketch, pazhangal (3).' } },
    { q: 'Discuss the limitations of single-layer networks. Prove that XOR cannot be represented, both algebraically and with a convexity argument, and explain how hidden layers overcome this.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Limitation</b> <span class="mk">2 marks</span> only linear borders and convex class regions: problems that are not linearly separable (XOR, a ring, two islands of one class) cannot be solved, whatever the activation or training time.</li>
        <li><b>Algebraic proof</b> <span class="mk">4 marks</span> with output 1 when w·x + b &gt; 0: b ≤ 0, w₂ + b &gt; 0, w₁ + b &gt; 0, w₁ + w₂ + b ≤ 0. Adding the middle two: w₁ + w₂ + 2b &gt; 0 ⇒ w₁ + w₂ + b &gt; −b ≥ 0, contradicting the last.</li>
        <li><b>Convexity proof</b> <span class="mk">3 marks</span> region A contains (0, 0), (1, 1) ⇒ contains (0.5, 0.5); region B contains (0, 1), (1, 0) ⇒ also (0.5, 0.5); a point cannot be strictly inside two regions.</li>
        <li><b>Hidden layers</b> <span class="mk">4 marks</span> two hidden units can compute OR (x₁ + x₂ − 0.5 &gt; 0) and AND (x₁ + x₂ − 1.5 &gt; 0); the output computes OR AND NOT AND = XOR. Hidden units draw several lines, the output combines them into non-convex regions. Such multi-layer networks (Unit V, Topics 39–45) are trained by backpropagation (Topics 42–43).</li></ol>`,
      tg: { q: 'Single-layer network limitations discuss panni, XOR mudiyaadhu nu algebra-um convexity-um vechu prove panni, hidden layers epdi theerkkum nu sollunga.', a: 'Plan: linear/convex limitation (2) → naalu inequalities contradiction (4) → midpoint argument (3) → OR, AND hidden units → XOR, Unit V (4).' } },
    { q: 'Show that a single-layer network with softmax outputs is the same model as multinomial logistic regression. Derive the two-class case, compare the terminology, and explain how scikit-learn\'s LogisticRegression relates to the numpy network.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Same model</b> <span class="mk">3 marks</span> both use ${T(R`P(c \mid x) = e^{w_c\cdot x + b_c}/\sum_l e^{w_l\cdot x + b_l}`)} and maximise the likelihood, i.e. minimise the cross-entropy ${T(R`-\sum_m \ln P(c_m \mid x_m)`)}.</li>
        <li><b>Two classes</b> <span class="mk">4 marks</span> ${T(R`\frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{1}{1 + e^{-(z_1 - z_2)}} = \sigma\big((w_1 - w_2)\cdot x + (b_1 - b_2)\big)`)}: binary logistic regression with weight w₁ − w₂. Example z = (2, 1): σ(1) = 0.7311.</li>
        <li><b>Terminology</b> <span class="mk">3 marks</span> weights ↔ coefficients (coef_), biases ↔ intercepts (intercept_), cross-entropy ↔ negative log-likelihood, softmax unit ↔ multinomial logit, gradient descent ↔ lbfgs / Newton fitting.</li>
        <li><b>scikit-learn</b> <span class="mk">3 marks</span> LogisticRegression(max_iter=1000) with lbfgs fits the multinomial model for ≥ 3 classes; coef_ has shape (k, n) like W. It adds an L2 penalty (C = 1), so weights are smaller. On iris (30% test) our numpy net reached 1.000 and sklearn 0.978 test accuracy; they agreed on 44 of 45 flowers.</li></ol>`,
      tg: { q: 'Softmax single-layer network = multinomial logistic regression nu kaatti, two-class case derive panni, terminology compare panni, sklearn LogisticRegression numpy network-oda epdi related nu sollunga.', a: 'Plan: adhe P(c|x), likelihood (3) → σ(z₁ − z₂) derivation + example (4) → terms table (3) → sklearn coef_, C = 1, iris numbers (3).' } },
    { q: 'Write a Python (numpy) program that trains a single-layer softmax network by batch gradient descent and evaluates it with accuracy and a confusion matrix. Explain each part, and state what it prints for the 9 training fruits.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">6 marks</span><pre class="cb">${escH(`import numpy as np
T = np.eye(k)[labels]                     # one-hot targets
W = np.zeros((k, n)); b = np.zeros(k)
for epoch in range(epochs):
    Z = X @ W.T + b                       # (N, k) scores
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    Y = E / E.sum(axis=1, keepdims=True)  # softmax rows
    G = (Y - T) / N                       # error signals
    W = W - eta * G.T @ X                 # sum of (y - t) x^T
    b = b - eta * G.sum(axis=0)
pred = np.argmax(X @ W.T + b, axis=1)
C = np.zeros((k, k), dtype=int)
for t, p in zip(labels, pred):
    C[t, p] += 1
print(np.trace(C) / C.sum(), C)`)}</pre></li>
        <li><b>Explanation</b> <span class="mk">4 marks</span> one-hot T; scores for all examples by one product; softmax with the max subtracted (no overflow); G holds y − t per row; Gᵀ X is the sum of the outer products (y − t)xᵀ; bias gets the column sums; argmax along rows; confusion matrix counts (true, predicted).</li>
        <li><b>Output</b> <span class="mk">3 marks</span> with η = 1, 100 epochs: loss 1.0986 → 0.0945, accuracy 1.0, C = diag(3, 3, 3), W ≈ [[−2.32, 3.13], [0.59, −4.34], [1.72, 1.21]], b ≈ (2.14, 1.70, −3.84).</li></ol>`,
      tg: { q: 'Batch gradient descent vechu single-layer softmax network train panni accuracy, confusion matrix-oda evaluate panra numpy program ezhudhi, explain panni, 9 pazhangal-ku output sollunga.', a: 'Plan: code (6) → ovvoru line-um maths-la enna (4) → loss 1.0986 → 0.0945, acc 1.0, diagonal C, W (3).' } },
    { q: 'A fruit sorter was tested on 30 fruits with the confusion matrix (rows = true lemon, guava, mango; columns = predicted) [[9, 1, 0], [1, 8, 1], [0, 2, 8]]. Compute the accuracy and the precision and recall of every class. Which mistake is most common, and how could the network be improved?', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Accuracy</b> <span class="mk">2 marks</span> (9 + 8 + 8)/30 = 25/30 = 0.833.</li>
        <li><b>Recall (rows)</b> <span class="mk">3 marks</span> lemon 9/10 = 0.9, guava 8/10 = 0.8, mango 8/10 = 0.8.</li>
        <li><b>Precision (columns)</b> <span class="mk">3 marks</span> lemon 9/(9 + 1 + 0) = 0.9, guava 8/(1 + 8 + 2) = 0.727, mango 8/(0 + 1 + 8) = 0.889.</li>
        <li><b>Most common mistake</b> <span class="mk">2 marks</span> mango → guava (2 fruits): unripe, greener mangoes sit near the guava|mango border −2x₁ − 6x₂ + 7 = 0.</li>
        <li><b>Improvements</b> <span class="mk">3 marks</span> more training mangoes near the border; add a feature (size, shape, smell sensor) so the classes separate; scale features; send low-confidence fruits (top softmax &lt; 0.5) to a manual tray; if the true border is curved, use a hidden layer (Unit V).</li></ol>`,
      tg: { q: '30 pazhangal confusion matrix [[9, 1, 0], [1, 8, 1], [0, 2, 8]]-ku accuracy, ovvoru class precision, recall kandupidichu, common thappu, improvement sollunga.', a: 'Plan: 25/30 (2) → rows recall (3) → columns precision (3) → mango → guava, border (2) → improvements: data, feature, threshold, hidden layer (3).' } },
    { q: 'Compare the learning rules of Unit IV — Hebbian learning, the perceptron rule, the delta rule and the softmax single-layer rule — giving each formula, what it needs, and when it converges. Illustrate each with one numerical update using w = (0.5, −0.5), b = 0, x = (1, 2), t = 1, η = 0.1 (Hebb: use y = 1).', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Hebb (Topic 36)</b> <span class="mk">3 marks</span> ${T(R`\Delta w = \eta\,x\,y`)}; no target (unsupervised), weights can grow without limit. With y = 1: Δw = 0.1(1, 2)(1) = (0.1, 0.2).</li>
        <li><b>Perceptron (Topic 35)</b> <span class="mk">3 marks</span> ${T(R`y = \text{step}(w\cdot x + b),\ \Delta w = \eta (t - y)x`)}; converges in finitely many steps if the data are linearly separable. net = 0.5 − 1 = −0.5 → y = 0; Δw = 0.1(1 − 0)(1, 2) = (0.1, 0.2).</li>
        <li><b>Delta / LMS (Topic 37)</b> <span class="mk">3 marks</span> linear y = w·x + b, ${T(R`\Delta w = \eta (t - y)x`)}: gradient descent on ½(t − y)², converges to the least-squares weights for small η even when not separable. y = −0.5; Δw = 0.1(1.5)(1, 2) = (0.15, 0.3).</li>
        <li><b>Single-layer softmax (Topic 38)</b> <span class="mk">3 marks</span> ${T(R`\Delta W = \eta (t - y)x^T`)} with y = softmax(Wx + b), cross-entropy loss (convex in W), k classes at once. Example from W = 0, mango (3, 1), η = 0.3: ΔW = [[−0.3, −0.1], [−0.3, −0.1], [0.6, 0.2]].</li>
        <li><b>Summary</b> <span class="mk">1 mark</span> all except Hebb have the form "η × error × input"; all give linear borders only.</li></ol>`,
      tg: { q: 'Unit IV learning rules (Hebb, perceptron, delta, softmax single-layer) formula, thevai, convergence-oda compare panni, kudutha numbers-la ovvonnukkum oru update kaattunga.', a: 'Plan: Hebb (0.1, 0.2) (3) → perceptron y = 0, (0.1, 0.2) (3) → delta y = −0.5, (0.15, 0.3) (3) → softmax ΔW (3) → "η × error × input", linear (1).' } },
  ],
};

/* ---------- Animations ---------- */
/* a small network picture: 2 inputs → 3 outputs, row hi lit, with the values known so far */
const netSVG = (x, hi, z, y) => {
  const IX = 70, OX = 330, IY = [70, 150], OY = [40, 110, 180];
  let s = '';
  WT.forEach((r, j) => r.forEach((w, i) => {
    const on = hi === j, mx = IX + (OX - IX) * 0.72, my = IY[i] + (OY[j] - IY[i]) * 0.72;
    s += `<line x1="${IX}" y1="${IY[i]}" x2="${OX}" y2="${OY[j]}" stroke="${on ? COL[j] : '#cbd5e1'}" stroke-width="${on ? 3 : 1.5}"/><text x="${mx}" y="${my - 4}" font-size="11" text-anchor="middle" fill="${on ? COL[j] : '#98a2b3'}" font-weight="${on ? 700 : 400}">${w}</text>`;
  }));
  ['x1 = ' + x[0], 'x2 = ' + x[1]].forEach((t, i) => { s += `<circle cx="${IX}" cy="${IY[i]}" r="22" fill="#eef2ff" stroke="#2e44b8" stroke-width="2"/><text x="${IX}" y="${IY[i] + 4}" font-size="11" text-anchor="middle">${t}</text>`; });
  CLS.forEach((c, j) => {
    const on = hi === j;
    s += `<circle cx="${OX}" cy="${OY[j]}" r="24" fill="${FILLC[j]}" stroke="${COL[j]}" stroke-width="${on ? 4 : 2}"/><text x="${OX}" y="${OY[j] - 2}" font-size="11" text-anchor="middle" font-weight="700">${c}</text><text x="${OX}" y="${OY[j] + 12}" font-size="10" text-anchor="middle">b = ${BT[j]}</text>`;
    const zt = z && z[j] !== undefined ? `z = ${g(z[j])}` : '', yt = y ? `y = ${g(y[j])}` : '';
    s += `<text x="${OX + 32}" y="${OY[j] - 2}" font-size="12" fill="#344054">${zt}</text><text x="${OX + 32}" y="${OY[j] + 13}" font-size="12" fill="${COL[j]}" font-weight="700">${yt}</text>`;
  });
  return `<svg viewBox="0 0 470 220" style="width:100%;max-width:470px;background:#fff;border-radius:8px">${s}</svg>`;
};
/* SGD order for the training animation: the three hand updates first, then the other six fruits */
const ORDER = [[3, 1, 2], [1, 1, 0], [2, 0, 1], [2.8, 0.9, 2], [0.8, 0.9, 0], [1.8, 0.2, 1], [3.2, 0.7, 2], [1.2, 0.8, 0], [2.2, 0.3, 1]];

const ANIMS = {
  /* NEW WORD: weight matrix. One row of W at a time gives one score, then softmax and the decision */
  forward(el){
    const x = GUAVA, z = fwd(WT, BT, x), y = softmax(z), E = z.map(v => Math.exp(v));
    const rowTex = j => `z_${j + 1} = (${WT[j][0]})(${x[0]}) + (${WT[j][1]})(${x[1]}) + (${BT[j]}) = ${g(z[j])}`;
    const lines = [T(rowTex(0)), T(rowTex(1)), T(rowTex(2)), T(R`y_j = e^{z_j} / \textstyle\sum_l e^{z_l}`), T(R`\hat c = \arg\max_j y_j`)];
    const mat = hi => `<div class="fbox" style="margin-top:6px">${tex(`\\underbrace{${bm(WT.map((r, j) => r.map(v => j === hi ? `\\textcolor{${COL[j]}}{${v}}` : String(v))))}}_{W}\\underbrace{${vecT(x)}}_{x} + \\underbrace{${bm(BT.map((v, j) => [j === hi ? `\\textcolor{${COL[j]}}{${v}}` : String(v)]))}}_{b}`)}</div>`;
    const frames = [{ pic: netSVG(x, -1, null, null) + mat(-1), upto: 0, on: [], vars: [lv('x', L2s('input: weight 2 (200 g), colour 0 (green)', 'input: weight 2 (200 g), colour 0 (green)'), '(2, 0)', L2s('measured by the machine', 'machine measure pannadhu')), lv('W', L2s('weight matrix, one row per fruit unit', 'weight matrix, fruit unit-ku oru row'), '3 × 2', L2s('learned earlier', 'munnaadiye kathukittadhu')), lv('b', L2s('bias vector', 'bias vector'), '(3, 3, −4)', L2s('learned earlier', 'munnaadiye kathukittadhu'))],
      cap: ['The fruit x = (2, 0) is fed to <b>all three</b> output units at once. Each unit owns one <b>row</b> of W and one bias.', 'Pazham x = (2, 0) <b>moonu</b> output units-kkum ore neram poagudhu. Ovvoru unit-kkum W-la oru <b>row</b>, oru bias.'] }];
    [0, 1, 2].forEach(j => frames.push({ pic: netSVG(x, j, z.slice(0, j + 1), null) + mat(j), upto: j + 1, on: j, vars: [lv(`w_${j + 1}`, L2s(`row ${j + 1} of W (${CLS[j]} unit)`, `W-oda row ${j + 1} (${CLS[j]} unit)`), `(${WT[j].join(', ')})`, L2s('lit in the matrix', 'matrix-la light'), true), lv(`w_${j + 1}·x`, L2s('dot product of the row with x', 'row-um x-um dot product'), g(WT[j][0] * x[0] + WT[j][1] * x[1]), `(${WT[j][0]})(2) + (${WT[j][1]})(0)`), lv(`z_${j + 1}`, L2s(`score of the ${CLS[j]} unit`, `${CLS[j]} unit score`), g(z[j]), `+ b_${j + 1} = ${BT[j]}`, true)],
      cap: [`Row ${j + 1} (${CLS[j]}): ${WT[j][0]}·2 + ${WT[j][1]}·0 + ${BT[j]} = <b>${g(z[j])}</b>. ${j === 1 ? 'The colour weight −4 is multiplied by 0, so only the bias 3 counts.' : 'The colour weight does nothing here because x₂ = 0.'}`, `Row ${j + 1} (${CLS[j]}): ${WT[j][0]}·2 + ${WT[j][1]}·0 + ${BT[j]} = <b>${g(z[j])}</b>. ${j === 1 ? 'Colour weight −4 × 0, so bias 3 mattum dhaan count aagudhu.' : 'x₂ = 0 adhanaala inga colour weight edhuvum pannala.'}`] }));
    frames.push({ pic: netSVG(x, -1, z, y) + `<div class="fbox">${tex(`e^{z} = ${rowT(E)},\\ \\sum = ${g(sum(E))},\\ y = ${rowT(y)}`)}</div>`, upto: 4, on: 3, vars: [lv('e^z', L2s('exponentials of the scores', 'scores-oda exponentials'), E.map(v => g(v)).join(', '), 'e^{−1}, e^{3}, e^{0}'), lv('Σ', L2s('their sum', 'avanga sum'), g(sum(E)), '0.3679 + 20.0855 + 1'), lv('y', L2s('softmax probabilities', 'softmax probabilities'), y.map(v => g(v)).join(', '), L2s('each e^z divided by the sum', 'ovvoru e^z-um sum-aal divide'), true)],
      cap: ['Softmax: exponentiate each score and divide by the sum. The three outputs are positive and add up to 1: guava gets <b>93.6%</b>.', 'Softmax: ovvoru score-kkum exp eduthu sum-aal divide. Moonu outputs-um positive, add panna 1: guava-ku <b>93.6%</b>.'] });
    frames.push({ pic: netSVG(x, 1, z, y) + `<div class="remember">${L2s('Decision: <b>Guava bin</b>. If the fruit really is a guava, the loss is −ln 0.9362 = 0.066.', 'Decision: <b>Guava bin</b>. Pazham nijamaave guava-na loss −ln 0.9362 = 0.066.')}</div>`, upto: 5, on: 4, vars: [lv('ĉ', L2s('predicted class', 'predicted class'), 'Guava', 'argmax(0.0171, 0.9362, 0.0466) = 2', true), lv('L', L2s('loss if the true class is guava', 'true class guava-na loss'), g(ce(y, 1)), '−ln 0.9362')],
      cap: ['The biggest output wins: <b>guava</b>. One matrix product did the work of three separate neurons.', 'Periya output jeyikkum: <b>guava</b>. Oru matrix product moonu thani neurons vela-ya pannuchu.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2600 });
  },

  /* the whole training: three hand updates with every product, then epochs over the 9 fruits */
  train(el){
    const lines = [T('z = Wx + b'), T(R`y = \text{softmax}(z)`), T(R`L = -\ln y_c`), T('g = y - t'), T('G = g\\,x^{T}'), T(R`W \leftarrow W - \eta\,G,\quad b \leftarrow b - \eta\,g`)];
    const pic = (W, b, hi, extra) => `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:260px">${regionSVG(W, b, { hi, h: 220 })}</div><div style="flex:1;min-width:200px">${tex(`W = ${matT(W)}`)}${tex(`b = ${vecT(b)}`)}${extra || ''}</div></div>`;
    const frames = [{ pic: pic(W0, B0, null, `<p class="stepinfo">${L2s('All scores are 0: every point is a tie (grey).', 'Ella scores-um 0: ovvoru point-um tie (grey).')}</p>`), on: [], vars: [lv('W, b', L2s('starting weights', 'start weights'), '0', L2s('nothing learnt yet', 'innum onnum kathukkala')), lv('η', L2s('learning rate (step size)', 'learning rate (step size)'), '0.3', L2s('chosen', 'choose pannadhu'))],
      cap: ['Start with W = 0 and b = 0. Every fruit gets (1/3, 1/3, 1/3): the machine knows nothing (loss ln 3 = 1.0986).', 'W = 0, b = 0-la start. Ovvoru pazhathukkum (1/3, 1/3, 1/3): machine-ku onnum theriyaadhu (loss ln 3 = 1.0986).'] }];
    let W = W0, b = B0;
    ORDER.slice(0, 3).forEach(([a, c, k], u) => {
      const x = [a, c], r = stepSM(W, b, x, k, ETA), nm = CLS[k];
      frames.push({ pic: pic(W, b, x, tex(`z = ${rowT(r.z)},\\ y = ${rowT(r.y)}`)), on: [0, 1, 2], vars: [lv('x', L2s(`update ${u + 1}: a ${nm.toLowerCase()}`, `update ${u + 1}: oru ${nm.toLowerCase()}`), `(${a}, ${c})`, L2s('the next fruit', 'adutha pazham'), true), lv('z', L2s('scores', 'scores'), r.z.map(v => g(v)).join(', '), 'Wx + b'), lv('y', L2s('softmax probabilities', 'softmax probabilities'), r.y.map(v => g(v)).join(', '), 'softmax(z)'), lv('L', L2s('loss before the update', 'update-ku munnaadi loss'), g(r.loss), `−ln y_${k + 1}`, true)],
        cap: [`Update ${u + 1}: a <b>${nm}</b> x = (${a}, ${c}). It gets only ${pct(r.y[k])} for its own bin, so the loss is ${g(r.loss)}.`, `Update ${u + 1}: oru <b>${nm}</b> x = (${a}, ${c}). Adhoda sondha bin-ku ${pct(r.y[k])} dhaan, so loss ${g(r.loss)}.`] });
      frames.push({ pic: pic(W, b, x, tex(`g = y - t = ${vecT(r.gv)}`) + tex(`G = g\\,x^T = ${matT(r.G)}`)), on: [3, 4], vars: [lv('t', L2s('one-hot target', 'one-hot target'), r.t.join(', '), `${nm} = class ${k}`), lv('g', L2s('error signal at the output (prediction minus target)', 'output-la error signal (prediction − target)'), r.gv.map(v => g(v)).join(', '), 'y − t', true), lv('G', L2s('outer product g xᵀ (the gradient)', 'outer product g xᵀ (gradient)'), '3 × 2', `${L2s('row j', 'row j')} = g_j × (${a}, ${c})`, true)],
        cap: [`Error signal g = y − t: the ${nm} unit is ${g(r.gv[k])} (too low), the others are positive (too high). The gradient G = g xᵀ multiplies each error by each input${c === 0 ? '; x₂ = 0 makes the colour column 0' : ''}.`, `Error signal g = y − t: ${nm} unit ${g(r.gv[k])} (romba kammi), matha units positive (romba adhigam). Gradient G = g xᵀ ovvoru error-ayum ovvoru input-aal multiply pannum${c === 0 ? '; x₂ = 0 adhanaala colour column 0' : ''}.`] });
      W = r.W2; b = r.b2;
      const acc = FRUITS.filter(([p, q, kk]) => argmax(fwd(W, b, [p, q])) === kk).length;
      frames.push({ pic: pic(W, b, x, `<p class="stepinfo">${L2s(`loss on this fruit: ${g(r.loss)} → ${g(r.loss2)}`, `indha pazhathoda loss: ${g(r.loss)} → ${g(r.loss2)}`)}</p>`), on: 5, vars: [lv('W', L2s('new weights', 'pudhu weights'), W.map(rw => '(' + rw.map(v => g(v)).join(', ') + ')').join(' '), 'W − 0.3 G', true), lv('b', L2s('new biases', 'pudhu biases'), b.map(v => g(v)).join(', '), 'b − 0.3 g'), lv(L2s('correct', 'correct'), L2s('fruits in their own region', 'thannoda region-la irukura pazhangal'), `${acc}/9`, L2s('red rings = wrong', 'red rings = thappu'))],
        cap: [`Step: W ← W − 0.3 G, b ← b − 0.3 g. The ${nm} region grows towards this fruit; its loss falls to ${g(r.loss2)}. Now ${acc}/9 fruits are on the right side.`, `Step: W ← W − 0.3 G, b ← b − 0.3 g. ${nm} region indha pazham pakkam valarudhu; adhoda loss ${g(r.loss2)}-ku irangudhu. Ippo ${acc}/9 pazhangal sariyaana pakkam.`] });
    });
    /* keep training: stochastic updates over the 9 fruits in ORDER; show some epochs */
    W = W0; b = B0;
    const SHOW = [1, 2, 5, 10, 20, 40];
    for (let ep = 1; ep <= 40; ep++){
      ORDER.forEach(([a, c, k]) => { const r = stepSM(W, b, [a, c], k, ETA); W = r.W2; b = r.b2; });
      if (!SHOW.includes(ep)) continue;
      const acc = FRUITS.filter(([p, q, kk]) => argmax(fwd(W, b, [p, q])) === kk).length;
      const L = sum(FRUITS.map(([p, q, kk]) => ce(softmax(fwd(W, b, [p, q])), kk))) / 9;
      frames.push({ pic: pic(W, b, null, `<p class="stepinfo">${L2s(`after epoch ${ep}: average loss ${g(L)}, ${acc}/9 correct`, `epoch ${ep}-ku appuram: average loss ${g(L)}, ${acc}/9 correct`)}</p>`), on: [0, 1, 2, 3, 4, 5], vars: [lv(L2s('epoch', 'epoch'), L2s('passes over all 9 fruits', '9 pazhangal mela passes'), String(ep), L2s(`${ep * 9} updates`, `${ep * 9} updates`), true), lv('L', L2s('average loss over the 9 fruits', '9 pazhangal average loss'), g(L), L2s('mean of −ln y_c', '−ln y_c-oda mean'), true), lv(L2s('correct', 'correct'), L2s('fruits in their own region', 'thannoda region-la irukura pazhangal'), `${acc}/9`, 'argmax(Wx + b) = c')],
        cap: ep < 10 ? [`Epoch ${ep}: every fruit has been used ${ep} time${ep > 1 ? 's' : ''}. The borders keep turning; ${acc}/9 correct so far.`, `Epoch ${ep}: ovvoru pazhamum ${ep} thadava use aachu. Borders thirumbikkitte irukku; ippo varaikkum ${acc}/9 correct.`]
          : [`Epoch ${ep}: all ${acc} fruits sit in their own region, bounded by <b>straight</b> borders. More epochs only make the machine more sure (loss ${g(L)}).`, `Epoch ${ep}: ${acc} pazhangalum <b>straight</b> borders ulla thannoda region-la. Innum epochs machine-a innum sure aakkum (loss ${g(L)}).`] });
    }
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('One update', 'Oru update'), speed: 2500 });
  },

  /* code trace: train_step on the hand example (mango then lemon) */
  codetrace(el){
    const code = PY_STEP.split('\n').concat(['', 'W, b = np.zeros((3, 2)), np.zeros(3)', 'W, b, L1 = train_step(W, b, np.array([3.0, 1.0]), np.array([0, 0, 1]), 0.3)', 'W, b, L2 = train_step(W, b, np.array([1.0, 1.0]), np.array([1, 0, 0]), 0.3)', 'print(round(L1, 4), round(L2, 4))']).map(escH);
    /* line numbers: 3 e = …, 4 return e/sum, 7 z, 8 y, 9 loss, 10 g, 11 W, 12 b, 13 return, 15 init, 16 call 1, 17 call 2, 18 print */
    const box = (W, b, vecs, out) => `<div style="display:flex;gap:10px;flex-wrap:wrap"><div>${tex(`W = ${matT(W)}`)}</div><div>${tex(`b = ${vecT(b)}`)}</div></div>${vecs ? `<table class="t mini">${vecs.map(([k, v]) => `<tr><td><code>${k}</code></td><td>${v}</td></tr>`).join('')}</table>` : ''}<div class="lhead" style="margin-top:6px">Output</div><div class="out">${out || '&nbsp;'}</div>`;
    const vs = v => '[' + v.map(q => g(q)).join(', ') + ']';
    const frames = [{ on: 15, pic: box(W0, B0, null, ''), vars: [lv('W', L2s('weight matrix (3 × 2)', 'weight matrix (3 × 2)'), L2s('all 0', 'ellam 0'), '<code>np.zeros((3, 2))</code>', true), lv('b', L2s('bias vector', 'bias vector'), '[0, 0, 0]', '<code>np.zeros(3)</code>')],
      cap: ['Create W (3 rows = 3 fruit units, 2 columns = 2 inputs) and b, all zeros.', 'W (3 rows = 3 fruit units, 2 columns = 2 inputs), b — ellam zeros-aa create.'] }];
    let W = W0, b = B0, out = '';
    [[MANGO, 2, 16, 'mango'], [LEMON, 0, 17, 'lemon']].forEach(([x, c, ln, nm], u) => {
      const r = stepSM(W, b, x, c, ETA), t = oneHot(3, c), E = r.z.map(v => Math.exp(v - Math.max(...r.z)));
      const call = [lv('x', L2s(`the ${nm}`, nm), vs(x), L2s(`argument of call ${u + 1}`, `call ${u + 1}-oda argument`)), lv('t', L2s('one-hot target', 'one-hot target'), vs(t), `${nm} = class ${c}`), lv('eta', L2s('learning rate (step size)', 'learning rate (step size)'), '0.3', L2s('argument', 'argument'))];
      frames.push({ on: ln, pic: box(W, b, [['x', vs(x)], ['t', vs(t)]], out), vars: call, cap: [`Call ${u + 1}: <code>train_step</code> with the ${nm} x = ${vs(x)} and its one-hot target t = ${vs(t)}.`, `Call ${u + 1}: ${nm} x = ${vs(x)}, adhoda one-hot target t = ${vs(t)}-oda <code>train_step</code>.`] });
      frames.push({ on: 7, pic: box(W, b, [['x', vs(x)], ['z', vs(r.z)]], out), vars: [lv('z', L2s('vector of the k scores (net inputs)', 'k scores vector (net inputs)'), vs(r.z), '<code>W @ x + b</code>', true)].concat(call.slice(0, 1)),
        cap: [`<code>z = W @ x + b</code> = ${vs(r.z)}${u === 0 ? ': all zero because W and b are zero' : ': row 1 is −0.3·1 − 0.1·1 − 0.1 = −0.5, row 3 is 0.6 + 0.2 + 0.2 = 1'}.`, `<code>z = W @ x + b</code> = ${vs(r.z)}${u === 0 ? ': W, b zero adhanaala ellam zero' : ': row 1 = −0.3·1 − 0.1·1 − 0.1 = −0.5, row 3 = 0.6 + 0.2 + 0.2 = 1'}.`] });
      frames.push({ on: [8, 3, 4], pic: box(W, b, [['z', vs(r.z)], ['e', vs(E)], ['y', vs(r.y)]], out), vars: [lv('e', L2s('exp of the shifted scores', 'shift panna scores-oda exp'), vs(E), '<code>np.exp(z - np.max(z))</code>'), lv('y', L2s('softmax output vector', 'softmax output vector'), vs(r.y), '<code>e / e.sum()</code>', true)],
        cap: [`<code>softmax</code> subtracts the max (${g(Math.max(...r.z))}), exponentiates and divides by the sum ${g(sum(E))}: y = ${vs(r.y)}.`, `<code>softmax</code> max (${g(Math.max(...r.z))})-a kazhichu, exp eduthu, sum ${g(sum(E))}-aal divide pannum: y = ${vs(r.y)}.`] });
      frames.push({ on: 9, pic: box(W, b, [['y', vs(r.y)], ['t', vs(t)], ['loss', g(r.loss)]], out), vars: [lv('loss', L2s('cross-entropy −ln y_c', 'cross-entropy −ln y_c'), g(r.loss), `−ln ${g(r.y[c])}`, true)],
        cap: [`Only the true class has t = 1, so <code>-np.sum(t * np.log(y))</code> = −ln ${g(r.y[c])} = <b>${g(r.loss)}</b>.`, `True class-ku mattum t = 1, so <code>-np.sum(t * np.log(y))</code> = −ln ${g(r.y[c])} = <b>${g(r.loss)}</b>.`] });
      frames.push({ on: 10, pic: box(W, b, [['y', vs(r.y)], ['t', vs(t)], ['g', vs(r.gv)]], out), vars: [lv('g', L2s('error signal at the output (prediction minus target)', 'output-la error signal (prediction − target)'), vs(r.gv), '<code>y - t</code>', true)],
        cap: [`<code>g = y - t</code> = ${vs(r.gv)}: negative for the ${nm} unit (push it up), positive for the others (push them down).`, `<code>g = y - t</code> = ${vs(r.gv)}: ${nm} unit-ku negative (mela thallu), matha units-ku positive (keezha thallu).`] });
      frames.push({ on: 11, pic: box(r.W2, b, [['np.outer(g, x)', tex(matT(r.G), false)]], out), vars: [lv('np.outer(g, x)', L2s('the k × n matrix of products g_j x_i', 'g_j x_i products-oda k × n matrix'), r.G.map(rw => '(' + rw.map(v => g(v)).join(', ') + ')').join(' '), `g × ${vs(x)}`), lv('W', L2s('new weights', 'pudhu weights'), r.W2.map(rw => '(' + rw.map(v => g(v)).join(', ') + ')').join(' '), '<code>W - eta * np.outer(g, x)</code>', true)],
        cap: [`<code>np.outer(g, x)</code> is 3 × 2, the shape of W. W becomes W − 0.3 × that.`, `<code>np.outer(g, x)</code> 3 × 2, W-oda shape. W = W − 0.3 × adhu.`] });
      frames.push({ on: [12, 13], pic: box(r.W2, r.b2, [['b', vs(r.b2)]], out), vars: [lv('b', L2s('new biases', 'pudhu biases'), vs(r.b2), '<code>b - eta * g</code>', true), lv(u === 0 ? 'L1' : 'L2', L2s('returned loss (before the update)', 'return aana loss (update-ku munnaadi)'), g(r.loss), '<code>return W, b, loss</code>')],
        cap: [`<code>b = b - eta * g</code> = ${vs(r.b2)}, then <code>return W, b, loss</code>. Back at line ${ln + 1}: W and b now hold the new values.`, `<code>b = b - eta * g</code> = ${vs(r.b2)}, appuram <code>return W, b, loss</code>. Line ${ln + 1}-ku thirumba: W, b-la ippo pudhu values.`] });
      W = r.W2; b = r.b2;
    });
    out = `${g(U1.loss)} ${g(U2.loss)}`;
    frames.push({ on: 18, pic: box(W, b, null, out), vars: [lv('L1, L2', L2s('losses of the two updates', 'rendu updates-oda losses'), out, L2s('rounded to 4 decimals', '4 decimals-ku round'), true)],
      cap: [`Printed: <b>${out}</b>. W is exactly the matrix of the hand example.`, `Print aanadhu: <b>${out}</b>. W sariyaa hand example matrix.`] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ── Thanglish for short phrases: word meanings, symbol meanings and formula notes (looked up by the app) ── */
const PH_TG = {
  "the n numbers that describe one example": "oru example-a describe panra n numbers",
  "one neuron of the layer, one per class": "layer-la oru neuron, class-ku onnu",
  "k rows × n columns; row j = weights of output unit j": "k rows × n columns; row j = output unit j-oda weights",
  "one bias per output unit": "output unit-ku oru bias",
  "the k scores before the activation, z = Wx + b": "activation-ku munnaadi k scores, z = Wx + b",
  "All k neurons of the layer computed in one matrix-vector product.": "Layer-oda ella k neurons-um oru matrix-vector product-la kandupidikkappadum.",
  "number of inputs (features)": "inputs (features) ennikkai",
  "number of output units = number of classes": "output units ennikkai = classes ennikkai",
  "weight matrix, k × n": "weight matrix, k × n",
  "bias vector, k × 1": "bias vector, k × 1",
  "each output entry = one row of the matrix dotted with the vector": "ovvoru output entry = matrix-oda oru row, vector-oda dot product",
  "the weight from input i to output unit j": "input i-la irundhu output unit j-ku weight",
  "Row j of W dotted with x, plus bias j: the score of output unit j.": "W-oda row j · x, kooda bias j: output unit j-oda score.",
  "input vector of one example": "oru example-oda input vector",
  "vector of the k scores (net inputs)": "k scores vector (net inputs)",
  "score of output unit j": "output unit j-oda score",
  "softmax probability of class j": "class j-oda softmax probability",
  "predicted class": "predict panna class",
  "column times row: a matrix whose (j, i) entry is u_j v_i": "column × row: (j, i) entry u_j v_i aana matrix",
  "t − y: one error per output unit": "t − y: output unit-ku oru error",
  "y = Wx + b with no squashing activation": "squash panra activation illaama y = Wx + b",
  "Each output unit uses the delta rule; together they form one outer-product update.": "Ovvoru output unit-um delta rule use pannum; ellam serndhu oru outer-product update.",
  "The bias is a weight on a constant input of 1.": "Bias = eppovum 1 aana input-oda weight.",
  "learning rate (step size)": "learning rate (step size)",
  "error vector: one error per output unit": "error vector: output unit-ku oru error",
  "the input written as a row": "input-a row-aa ezhudhinadhu",
  "all zeros except a single 1 at the true class": "true class-la ore oru 1, matha ellam zeros",
  "exponentiate each score and divide by the sum of the exponentials": "ovvoru score-kkum exp eduthu, exponentials sum-aal divide pannunga",
  "non-negative numbers that add up to 1": "add panna 1 varra negative illaadha numbers",
  "Softmax: positive outputs that add up to 1; the biggest score gets the biggest probability.": "Softmax: add panna 1 varra positive outputs; periya score-ku periya probability.",
  "Shifting all scores by the same number does not change softmax (used to avoid overflow).": "Ella scores-ayum ore number-aal shift pannaa softmax maaraadhu (overflow thavirkka use pannrom).",
  "one-hot target vector": "one-hot target vector",
  "softmax output vector": "softmax output vector",
  "exponential of score j (always positive)": "score j-oda exponential (eppovum positive)",
  "minus the log of the probability given to the true class": "true class-ku kudutha probability-oda log, minus sign-oda",
  "the vector of partial derivatives: the direction in which the loss grows fastest": "partial derivatives vector: loss romba vegamaa yerura dhisai",
  "slope found by nudging a weight up and down by a small h": "oru weight-a chinna h alavukku mela, keezha nagatthi kandupidikura slope",
  "Cross-entropy: with a one-hot target it is −ln of the true-class probability.": "Cross-entropy: one-hot target-na adhu true-class probability-oda −ln.",
  "Softmax + cross-entropy: the error signal (y − t) times the input, as an outer product.": "Softmax + cross-entropy: error signal (y − t) × input, outer product-aa.",
  "loss of one example": "oru example-oda loss",
  "error signal at the output (prediction minus target)": "output-la error signal (prediction − target)",
  "small nudge used for the numerical check": "numerical check-ku use panra chinna nagarvu",
  "weights after the update": "update-ku appuram weights",
  "the set of inputs where two class scores are equal": "rendu class scores equal-aa irukura inputs set",
  "a classifier whose boundaries are straight lines (hyperplanes)": "boundaries straight lines (hyperplanes)-aa irukura classifier",
  "a region that contains the straight segment between any two of its points": "adhoda endha rendu points naduvula irukura straight segment-um ulla irukura region",
  "all points on one side of a straight line": "oru straight line-oda oru pakkam irukura ella points",
  "The border between classes i and j: a straight line (hyperplane).": "Class i, j naduvula border: oru straight line (hyperplane).",
  "row i of W (weights of output unit i)": "W-oda row i (output unit i-oda weights)",
  "difference of the two biases": "rendu biases-oda difference",
  "exclusive OR: output 1 when exactly one input is 1": "exclusive OR: sariyaa oru input mattum 1-na output 1",
  "the classes can be split by straight lines (hyperplanes)": "classes-a straight lines (hyperplanes) vechu pirikkalaam",
  "a layer of neurons between the input and the output": "input-kkum output-kkum naduvula irukura neurons layer",
  "Each class region is an intersection of half-planes, hence convex.": "Ovvoru class region-um half-planes-oda intersection, adhanaala convex.",
  "the shared midpoint of the two diagonals": "rendu diagonals-kkum common-aana midpoint",
  "a linear model whose output is passed through the sigmoid to give a probability": "output-a sigmoid vazhiyaa anuppi probability kudukkura linear model",
  "more than two classes": "rendukku mela classes",
  "σ(z) = 1/(1 + e^(−z)), squashes any number into (0, 1)": "σ(z) = 1/(1 + e^(−z)), endha number-ayum (0, 1)-kulla adakkum",
  "Two-class softmax is the sigmoid of the score difference: logistic regression.": "Two-class softmax = score difference-oda sigmoid: logistic regression.",
  "the sigmoid function": "sigmoid function",
  "difference of the two scores": "rendu scores-oda difference",
  "k × k table: rows = true class, columns = predicted class, cells = counts": "k × k table: rows = true class, columns = predicted class, cells = counts",
  "share of examples classified correctly": "correct-aa classify aana examples-oda pangu",
  "of the examples truly in class j, the share predicted as j": "nijamaave class j-la irukura examples-la, j nu predict aana pangu",
  "of the examples predicted as j, the share truly in j": "j nu predict aana examples-la, nijamaave j-la irukura pangu",
  "Correct predictions (the diagonal) divided by all predictions.": "Correct predictions (diagonal) ÷ ella predictions.",
  "number of examples of true class j predicted as class l": "true class j examples-la class l nu predict aanadhu ennikkai",
  "sum of the diagonal = number of correct predictions": "diagonal sum = correct predictions ennikkai",
  "matrix times vector: the k scores": "matrix × vector: k scores",
  "the k × n matrix of products g_j x_i": "g_j x_i products-oda k × n matrix",
  "rows of the identity matrix picked by the labels: one-hot rows": "labels vechu edutha identity matrix rows: one-hot rows",
  "one update per pass, using the average gradient of all examples": "pass-ku oru update, ella examples-oda average gradient vechu",
  "one pass over the whole training set": "full training set mela oru pass",
  "shifting and dividing each input so it has mean 0 and standard deviation 1": "ovvoru input-ayum mean 0, standard deviation 1 aaga shift panni divide panradhu",
  "Sum of the per-example outer products (y − t)xᵀ, written as one matrix product.": "Example-ku example outer products (y − t)xᵀ-oda sum, oru matrix product-aa.",
  "data matrix, one example per row": "data matrix, row-ku oru example",
  "one-hot target matrix, one row per example": "one-hot target matrix, example-ku oru row",
  "error matrix: one row of (y − t) per example": "error matrix: example-ku oru (y − t) row",
  "Δw = η(t − y)x with a step output; stops when all examples are correct": "step output-oda Δw = η(t − y)x; ella examples-um correct aanaa nikkum",
  "Δw = η x y: strengthen weights between units that are active together": "Δw = η x y: serndhu active aagura units naduvula weights-a balapadutthum",
  "Δw = η(t − y)x with a linear output: gradient descent on the squared error": "linear output-oda Δw = η(t − y)x: squared error mela gradient descent",
  "All examples at once: row m of Z holds the k scores of example m.": "Ella examples-um ore thadava: Z-oda row m-la example m-oda k scores.",
  "The matrix-form delta rule: one gradient-descent step for softmax + cross-entropy.": "Matrix-form delta rule: softmax + cross-entropy-ku oru gradient-descent step.",
  "Central difference: the slope found by nudging one weight up and down.": "Central difference: oru weight-a mela, keezha nagatthi kandupidikura slope.",
  "confusion matrix (rows true, columns predicted)": "confusion matrix (rows true, columns predicted)",
  "Batch gradient descent: the average of the per-example updates.": "Batch gradient descent: example-ku example updates-oda average.",
  "Multinomial logistic regression is the same model as the single-layer softmax network.": "Multinomial logistic regression-um single-layer softmax network-um ore model.",
  "sklearn name for the weight matrix W": "weight matrix W-ku sklearn per",
  "sklearn name for the bias vector b": "bias vector b-ku sklearn per",
  "Predicted class = unit with the biggest score (softmax keeps the order).": "Predicted class = periya score unit (softmax order-a maatthaadhu).",
  "softmax probability of the chosen bin": "choose panna bin-oda softmax probability"
};

LESSONS.push({
 num: 38, co: 'CO4', k: 'K2', title: 'Single-layer neural network',
 sub: 'Put k neurons side by side: compute y = f(Wx + b), train every output unit at once with ΔW = η (t − y) xᵀ, use softmax + cross-entropy, see why the borders are straight lines, and evaluate with a confusion matrix, by hand and in numpy',
 formulas: [
  ['Forward pass', R`z = Wx + b,\quad y = f(z),\quad \hat c = \arg\max_j y_j`, 'All k neurons of the layer computed in one matrix-vector product.'],
  ['Softmax', R`y_j = \frac{e^{z_j}}{\sum_{l=1}^{k} e^{z_l}}`, 'Softmax: positive outputs that add up to 1; the biggest score gets the biggest probability.'],
  ['Cross-entropy loss', R`L = -\sum_j t_j \ln y_j = -\ln y_c`, 'Cross-entropy: with a one-hot target it is −ln of the true-class probability.'],
  ['Delta rule, matrix form', R`\Delta W = \eta\,(t - y)\,x^{T},\qquad \Delta b = \eta\,(t - y)`, 'Each output unit uses the delta rule; together they form one outer-product update.'],
  ['Softmax + CE gradient', R`\nabla_W L = (y - t)\,x^{T},\qquad \nabla_b L = y - t`, 'Softmax + cross-entropy: the error signal (y − t) times the input, as an outer product.'],
  ['Decision boundary', R`(w_i - w_j)\cdot x + (b_i - b_j) = 0`, 'The border between classes i and j: a straight line (hyperplane).'],
  ['Batch gradient', R`\nabla_W = \tfrac1N (Y - T)^{T} X`, 'Sum of the per-example outer products (y − t)xᵀ, written as one matrix product.'],
  ['Accuracy', R`\text{accuracy} = \frac{\sum_j C_{jj}}{\sum_{j,l} C_{jl}}`, 'Correct predictions (the diagonal) divided by all predictions.'],
 ],
 slides: (() => { const s = SLIDES.slice(); s.splice(s.findIndex(x => x.k === 'In Python (1)'), 0, BRIDGE_SLIDE); s.unshift(STORY_SLIDE); return s; })(),
 mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
