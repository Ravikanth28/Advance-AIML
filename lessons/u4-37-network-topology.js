/* Topic 37 · Network topology (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sig = z => 1 / (1 + Math.exp(-z));
const ACT = {
  sigmoid: { f: sig, d: z => sig(z) * (1 - sig(z)), tex: R`\sigma(z) = \frac{1}{1 + e^{-z}}` },
  tanh: { f: z => Math.tanh(z), d: z => 1 - Math.tanh(z) ** 2, tex: R`\tanh z` },
  relu: { f: z => Math.max(0, z), d: z => z > 0 ? 1 : 0, tex: R`\max(0, z)` },
  step: { f: z => z > 0 ? 1 : 0, d: () => 0, tex: R`\text{step}(z) = [z > 0]` },
};
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const sgn = x => x < 0 ? `(${x})` : String(x);                       // wrap a negative number in brackets for the working
const big = n => Math.round(n).toLocaleString('en-IN');
/* number of parameters (weights + biases) of a fully connected network with layer sizes s = [n0, n1, …, nL] */
const nParams = s => s.slice(1).reduce((t, n, i) => t + (s[i] + 1) * n, 0);
const nWeights = s => s.slice(1).reduce((t, n, i) => t + s[i] * n, 0);
const matvec = (W, x) => W.map(r => r.reduce((a, w, j) => a + w * x[j], 0));
/* the worked 2-2-1 example used on the slides, in the animation and in the code */
const EX = { x: [0.5, 1.0], W1: [[0.2, -0.4], [0.7, 0.1]], b1: [0.1, -0.3], W2: [[0.6, -0.5]], b2: [0.2] };
const fwd = (x, W1, b1, W2, b2, act = 'sigmoid') => {
  const A = ACT[act].f, z1 = matvec(W1, x).map((v, i) => v + b1[i]), h = z1.map(A), z2 = matvec(W2, h).map((v, i) => v + b2[i]), y = z2.map(A);
  return { z1, h, z2, y };
};
const RUNEX = fwd(EX.x, EX.W1, EX.b1, EX.W2, EX.b2);   // z1 = [-0.2, 0.15], h = [0.4502, 0.5374], z2 = 0.2014, y = 0.5502
/* XOR with three threshold neurons: OR and NAND in the hidden layer, AND at the output */
const stepf = z => z > 0 ? 1 : 0;
const XORW = { or: [1, 1, -0.5], nand: [-1, -1, 1.5], and: [1, 1, -1.5] };
const xorRow = (a, b, W = XORW) => { const zo = W.or[0] * a + W.or[1] * b + W.or[2], zn = W.nand[0] * a + W.nand[1] * b + W.nand[2], h1 = stepf(zo), h2 = stepf(zn), zy = W.and[0] * h1 + W.and[1] * h2 + W.and[2]; return { a, b, zo, zn, h1, h2, zy, y: stepf(zy), t: a ^ b }; };
const XIN = [[0, 0], [0, 1], [1, 0], [1, 1]];

/* ── network diagrams as plain SVG ── */
const NODE = { in: ['#2e44b8', '#e8edfb'], hid: ['#0f766e', '#e6f4f1'], out: ['#d97706', '#fff4e0'] };
/* netSVG(sizes, o): o = { w, h, maxN, show (layers drawn), edges (edge groups drawn), hot(l, i, j), hotNode(l, i),
   vals[l][i] (text in the node), wlab(l, i, j) (weight label), names(l, i), labels: [..] } */
const netSVG = (sizes, o = {}) => {
  const W = o.w || 560, H = o.h || 270, L = sizes.length, maxN = o.maxN || 8;
  const show = o.show ?? L, edges = o.edges ?? show - 1;
  const disp = sizes.map(n => Math.min(n, maxN));
  const real = (l, k) => sizes[l] > maxN ? (k < maxN - 2 ? k : k === maxN - 2 ? -1 : sizes[l] - 1) : k;
  const X = l => 70 + l * (W - 140) / Math.max(1, L - 1);
  const gap = l => Math.min(o.gap || 54, (H - 80) / Math.max(1, disp[l] - 1));
  const Y = (l, k) => (H - 34) / 2 + (k - (disp[l] - 1) / 2) * gap(l) + 6;
  const r = o.r || Math.max(8, Math.min(18, 170 / Math.max(...disp)));
  let s = '', labs = '';
  for (let l = 0; l < Math.min(edges, L - 1); l++){
    const dense = disp[l] * disp[l + 1] > 40;
    for (let a = 0; a < disp[l]; a++) for (let b = 0; b < disp[l + 1]; b++){
      const i = real(l, a), j = real(l + 1, b);
      if (i < 0 || j < 0) continue;
      const hot = o.hot && o.hot(l, i, j), x1 = X(l), y1 = Y(l, a), x2 = X(l + 1), y2 = Y(l + 1, b);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? '#d97706' : '#98a2b3'}" stroke-width="${hot ? 2.6 : dense ? 0.6 : 1.3}" opacity="${hot ? 1 : dense ? 0.45 : 0.85}"/>`;
      if (o.wlab){ const t = o.wlab(l, i, j); if (t !== undefined && t !== null){ const fx = o.wpos || 0.3; labs += `<text x="${(x1 + fx * (x2 - x1)).toFixed(1)}" y="${(y1 + fx * (y2 - y1) - 3).toFixed(1)}" font-size="11.5" text-anchor="middle" fill="${hot ? '#b45309' : '#475467'}" stroke="#fff" stroke-width="3.5" paint-order="stroke">${t}</text>`; } }
    }
  }
  s += labs;
  for (let l = 0; l < show; l++){
    const ty = l === 0 ? 'in' : l === L - 1 ? 'out' : 'hid', [st, fi] = NODE[ty];
    for (let k = 0; k < disp[l]; k++){
      const i = real(l, k), cx = X(l), cy = Y(l, k);
      if (i < 0){ s += `<text x="${cx}" y="${cy + 6}" font-size="20" text-anchor="middle" fill="#667085">⋮</text>`; continue; }
      const hot = o.hotNode && o.hotNode(l, i);
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${hot ? '#fde68a' : fi}" stroke="${hot ? '#b45309' : st}" stroke-width="${hot ? 3 : 2}"/>`;
      const v = o.vals && o.vals[l] && o.vals[l][i];
      if (v !== undefined && v !== null && v !== '') s += `<text x="${cx}" y="${cy + 4}" font-size="${String(v).length > 5 ? 9.5 : 11}" text-anchor="middle" font-weight="700" fill="#1d2939">${v}</text>`;
      const nm = o.names && o.names(l, i);
      if (nm) s += `<text x="${l === 0 ? cx - r - 6 : l === L - 1 ? cx + r + 6 : cx}" y="${l === 0 || l === L - 1 ? cy + 4 : cy - r - 5}" font-size="12" text-anchor="${l === 0 ? 'end' : l === L - 1 ? 'start' : 'middle'}" fill="${st}" font-weight="700">${nm}</text>`;
    }
    const lab = (o.labels && o.labels[l]) || (l === 0 ? 'Input' : l === L - 1 ? 'Output' : (L > 3 ? `Hidden ${l}` : 'Hidden'));
    s += `<text x="${X(l)}" y="${H - 8}" font-size="12.5" text-anchor="middle" fill="${st}" font-weight="700">${lab} (${sizes[l]})</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;margin:auto" role="img" aria-label="network diagram">${s}</svg>`;
};
/* small static pictures of the other topologies */
const ARROW = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c9403a"/></marker></defs>`;
const circ = (x, y, ty, t) => `<circle cx="${x}" cy="${y}" r="15" fill="${NODE[ty][1]}" stroke="${NODE[ty][0]}" stroke-width="2"/>${t ? `<text x="${x}" y="${y + 4}" font-size="11" text-anchor="middle" font-weight="700" fill="#1d2939">${t}</text>` : ''}`;
const line = (x1, y1, x2, y2, c = '#98a2b3', w = 1.4, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const RNN_SVG = (() => {
  const xi = [70, 70], yi = [70, 150], xh = [200, 200, 200], yh = [50, 110, 170], xo = 330, yo = 110;
  let s = ARROW('rnnArrow');
  xi.forEach((x, a) => yh.forEach(y => { s += line(x, yi[a], 200, y); }));
  yh.forEach(y => { s += line(200, y, xo, yo); });
  yh.forEach((y, k) => { s += `<path d="M ${215} ${y - 6} C 262 ${y - 40}, 262 ${y + 34}, ${216} ${y + 8}" fill="none" stroke="#c9403a" stroke-width="2" marker-end="url(#rnnArrow)"/>`; });
  xi.forEach((x, a) => { s += circ(x, yi[a], 'in', `x${a + 1}`); });
  yh.forEach((y, k) => { s += circ(200, y, 'hid', `h${k + 1}`); });
  s += circ(xo, yo, 'out', 'y');
  s += `<text x="270" y="205" font-size="12" fill="#c9403a" text-anchor="middle">h(t−1) → h(t)</text>`;
  return `<svg viewBox="0 0 400 215" style="width:100%;max-width:400px;display:block;margin:auto" role="img" aria-label="recurrent network">${s}</svg>`;
})();
const LAT_SVG = (() => {
  const xs = [60, 140, 220, 300], yIn = 40, yOut = 150;
  let s = '';
  xs.forEach(x1 => xs.forEach(x2 => { s += line(x1, yIn, x2, yOut, '#98a2b3', 1); }));
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) s += `<path d="M ${xs[a]} ${yOut + 15} Q ${(xs[a] + xs[b]) / 2} ${yOut + 30 + 12 * (b - a)} ${xs[b]} ${yOut + 15}" fill="none" stroke="#c9403a" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  xs.forEach((x, k) => { s += circ(x, yIn, 'in', `x${k + 1}`); s += circ(x, yOut, 'hid', k === 2 ? '★' : ''); });
  s += `<text x="180" y="215" font-size="12" fill="#c9403a" text-anchor="middle">− − − lateral (inhibitory) links inside one layer</text>`;
  return `<svg viewBox="0 0 360 225" style="width:100%;max-width:360px;display:block;margin:auto" role="img" aria-label="lateral connections">${s}</svg>`;
})();
const HOP_SVG = (() => {
  const P = [[70, 50], [190, 50], [190, 160], [70, 160]];
  let s = '';
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) s += line(P[a][0], P[a][1], P[b][0], P[b][1], '#6d4bc2', 1.8);
  P.forEach(([x, y], k) => { s += circ(x, y, 'hid', `s${k + 1}`); });
  s += `<text x="130" y="200" font-size="12" fill="#6d4bc2" text-anchor="middle">w_ij = w_ji, w_ii = 0</text>`;
  return `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;display:block;margin:auto" role="img" aria-label="Hopfield network">${s}</svg>`;
})();
const SOM_SVG = (() => {
  let s = '';
  const g = (r, c) => [120 + c * 36, 30 + r * 36];
  [[30, 70], [30, 130]].forEach(([x, y]) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){ const [gx, gy] = g(r, c); s += line(x, y, gx, gy, '#98a2b3', 0.5, 'opacity="0.5"'); } });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){
    const [gx, gy] = g(r, c), win = r === 1 && c === 2, nb = Math.abs(r - 1) + Math.abs(c - 2) === 1;
    s += `<circle cx="${gx}" cy="${gy}" r="12" fill="${win ? '#fde68a' : nb ? '#fff4e0' : '#e6f4f1'}" stroke="${win ? '#b45309' : nb ? '#d97706' : '#0f766e'}" stroke-width="2"/>`;
  }
  s += circ(30, 70, 'in', 'x1') + circ(30, 130, 'in', 'x2');
  s += `<text x="174" y="190" font-size="12" fill="#b45309" text-anchor="middle">★ winner + neighbours learn</text>`;
  return `<svg viewBox="0 0 270 200" style="width:100%;max-width:270px;display:block;margin:auto" role="img" aria-label="Kohonen self-organising map">${s}</svg>`;
})();
/* the "bump" made by two sigmoid neurons (universal approximation intuition) */
const BUMP_SVG = (() => {
  const W = 340, H = 150, X = x => 30 + x * (W - 50), Y = y => H - 25 - y * (H - 45);
  const path = f => Array.from({ length: 121 }, (_, i) => { const x = i / 120; return (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }).join(' ');
  const s1 = x => sig(20 * (x - 0.3)), s2 = x => sig(20 * (x - 0.7));
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;margin:auto" role="img" aria-label="bump from two sigmoids"><line x1="30" y1="${Y(0)}" x2="${W - 20}" y2="${Y(0)}" stroke="#667085"/><line x1="30" y1="${Y(0)}" x2="30" y2="15" stroke="#667085"/><path d="${path(s1)}" fill="none" stroke="#2e44b8" stroke-width="1.6" stroke-dasharray="5 4"/><path d="${path(s2)}" fill="none" stroke="#6d4bc2" stroke-width="1.6" stroke-dasharray="5 4"/><path d="${path(x => s1(x) - s2(x))}" fill="none" stroke="#0f766e" stroke-width="3"/><text x="${X(0.5)}" y="${Y(1) - 2}" font-size="12" text-anchor="middle" fill="#0f766e">σ(20(x−0.3)) − σ(20(x−0.7))</text><text x="${X(0.3)}" y="${H - 8}" font-size="11" text-anchor="middle" fill="#475467">0.3</text><text x="${X(0.7)}" y="${H - 8}" font-size="11" text-anchor="middle" fill="#475467">0.7</text></svg>`;
})();

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the examples, the trace and the tasks (no backslashes inside) ── */
const PY_SIG = `def sigmoid(z):
    return 1 / (1 + np.exp(-z))`;
const PY_FWD = `def forward(x, W1, b1, W2, b2):
    z1 = W1 @ x + b1          # hidden layer: (2 x 2) @ (2,) + (2,)
    h = sigmoid(z1)
    z2 = W2 @ h + b2          # output layer: (1 x 2) @ (2,) + (1,)
    y = sigmoid(z2)
    return y`;
const PY_DATA = `x = np.array([0.5, 1.0])
W1 = np.array([[0.2, -0.4],
               [0.7, 0.1]])
b1 = np.array([0.1, -0.3])
W2 = np.array([[0.6, -0.5]])
b2 = np.array([0.2])`;
const PY_COUNT = `def count_params(sizes):
    total = 0
    for n_in, n_out in zip(sizes, sizes[1:]):
        total = total + n_in * n_out + n_out     # weights + biases of one layer
    return total`;

/* ---------- Real life first: reading PIN codes at the post office ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A machine that reads PIN codes', b: `
    <p class="big">At a big India Post sorting centre in Chennai, lakhs of letters arrive every day. A camera photographs the handwritten <b>6-digit PIN code</b>, and each digit is cut out as a small grey picture of <b>28 × 28 = 784 pixels</b>. A neural network must turn those <b>784 numbers</b> into one of <b>10 answers</b> (0, 1, …, 9).</p>
    <ul class="pts">
      <li>In Topic 35 we built <b>one neuron</b>: a weighted sum plus a bias, then an activation (Topic 36). One neuron can only draw <b>one straight line</b>; reading a digit needs far more.</li>
      <li>So we join many neurons. But <b>how</b>? How many layers? How many neurons in each layer? Who sends signals to whom? Can a signal go backwards?</li>
      <li>That plan, drawn before any training, is the <b>network topology</b> (architecture). A popular plan for digits is <b>784 → 128 → 10</b>. It already has <b>1,01,770</b> numbers (weights and biases) to learn, so the plan also tells us how much data we need (the MNIST digit set has 60,000 training pictures).</li>
    </ul>
    <div class="remember"><b>This topic:</b> the parts of a network (layers, nodes, connections, weight matrices), how to <b>count its parameters</b>, the main <b>types of topology</b> (feed-forward, recurrent, lateral, Hopfield, Kohonen), how a signal flows layer by layer as <b>matrix × vector</b>, and <b>why a hidden layer</b> lets a network solve problems one neuron cannot (XOR).</div>
    <p style="margin:12px 0 4px"><b>Networks with a chosen topology, all around us:</b></p>
    <div class="uses"><div>📮 <b>India Post</b>: reading handwritten PIN codes</div><div>💳 <b>UPI apps</b>: fraud scores from transaction details</div><div>🗣️ <b>Voice assistants</b>: recurrent networks for speech in Tamil and Hindi</div><div>📷 <b>Google Lens</b>: reading Tamil text on shop boards</div></div>`,
  tb: `
    <p class="big">Chennai-la oru periya India Post sorting centre-ku dhinamum lakhs letters varudhu. Oru camera kaila ezhudhuna <b>6-digit PIN code</b>-a photo edukkum; ovvoru digit-um <b>28 × 28 = 784 pixels</b> irukura chinna grey picture-aa cut aagum. Andha <b>784 numbers</b>-a <b>10 answers</b>-la (0, 1, …, 9) onnaa maatthanum: idhu neural network-oda vela.</p>
    <ul class="pts">
      <li>Topic 35-la <b>oru neuron</b> kattinom: weighted sum + bias, appuram activation (Topic 36). Oru neuron <b>oru straight line</b> mattum dhaan podum; digit padikka adha vida romba venum.</li>
      <li>So niraiya neurons-a inaikkurom. Aana <b>epdi</b>? Evlo layers? Ovvoru layer-layum evlo neurons? Yaar yaarukku signal anuppuvaanga? Signal pinnaadi pogalaamaa?</li>
      <li>Training-ku munnaadiye varaiyura andha plan dhaan <b>network topology</b> (architecture). Digits-ku popular plan <b>784 → 128 → 10</b>. Idhulaye <b>1,01,770</b> numbers (weights, biases) learn pannanum; so evlo data venum nu-um plan sollum (MNIST digit set-la 60,000 training pictures).</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> network-oda parts (layers, nodes, connections, weight matrices), adhoda <b>parameters-a count</b> panradhu, main <b>topology types</b> (feed-forward, recurrent, lateral, Hopfield, Kohonen), signal layer by layer <b>matrix × vector</b>-aa epdi pogudhu, oru neuron-aal mudiyaadha problem-a (XOR) <b>hidden layer</b> epdi solve pannudhu.</div>
    <p style="margin:12px 0 4px"><b>Topology choose panna networks, nammala suthi:</b></p>
    <div class="uses"><div>📮 <b>India Post</b>: kaila ezhudhuna PIN codes padikkradhu</div><div>💳 <b>UPI apps</b>: transaction details-la irundhu fraud score</div><div>🗣️ <b>Voice assistants</b>: Tamil, Hindi speech-ku recurrent networks</div><div>📷 <b>Google Lens</b>: kadai board-la Tamil text padikkradhu</div></div>`,
  help: { say: 'A 28 × 28 picture is 784 numbers. A 784 → 128 → 10 network has a weight for every connection plus one bias for every neuron after the input layer. Counting them shows how big the plan is.',
    steps: [['Pixels in one digit picture:', R`28 \times 28 = 784`], ['Weights from 784 inputs to 128 hidden neurons:', R`784 \times 128 = 100\,352`], ['Biases of the hidden layer:', R`128`], ['Weights and biases of the output layer:', R`128 \times 10 + 10 = 1290`], ['Total parameters:', R`100\,352 + 128 + 1290 = 101\,770`]],
    answer: '784 inputs, 10 outputs; the 784-128-10 plan has 1,01,770 parameters to learn.',
    tg: { say: '28 × 28 picture = 784 numbers. 784 → 128 → 10 network-la ovvoru connection-kkum oru weight, input layer-ku appuram irukura ovvoru neuron-kkum oru bias. Avangala count panna plan evlo periyadhu nu theriyum.',
      steps: ['Oru digit picture-la pixels:', '784 inputs-la irundhu 128 hidden neurons-ku weights:', 'Hidden layer biases:', 'Output layer weights, biases:', 'Mottha parameters:'],
      answer: '784 inputs, 10 outputs; 784-128-10 plan-la 1,01,770 parameters learn pannanum.' } },
  check: { q: 'How many numbers go into the network for one 28 × 28 digit picture?', opts: ['784', '28', '56'], ans: 0,
    why: 'Every pixel is one input number: 28 rows × 28 columns = 784 inputs. So the input layer has 784 nodes.', hint: 'Count the pixels: rows × columns.',
    tg: { q: 'Oru 28 × 28 digit picture-ku network-kulla evlo numbers pogum?', why: 'Ovvoru pixel-um oru input number: 28 rows × 28 columns = 784 inputs. So input layer-la 784 nodes.', hint: 'Pixels-a ennunga: rows × columns.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`W^{(l)} \in \mathbb{R}^{n_l \times n_{l-1}}`, 'W1 = np.array([[0.2, -0.4], [0.7, 0.1]])   # shape (2, 2)', 'one row per neuron of the layer, one column per input', 'layer-oda ovvoru neuron-kkum oru row, ovvoru input-kkum oru column'],
  ['#0f766e', R`z^{(1)} = W^{(1)} x + b^{(1)}`, 'z1 = W1 @ x + b1', 'weighted sums of all hidden neurons at once (matrix × vector)', 'ella hidden neurons-oda weighted sums ore thadava (matrix × vector)'],
  ['#d97706', R`h = \sigma(z^{(1)})`, 'h = sigmoid(z1)', 'the activation acts on every entry separately', 'activation ovvoru entry-layum thani thaniyaa work aagum'],
  ['#6d4bc2', R`\sigma(z) = \frac{1}{1 + e^{-z}}`, 'return 1 / (1 + np.exp(-z))', 'np.exp works on a whole array (math.exp does not)', 'np.exp mottha array-layum work aagum (math.exp aagaadhu)'],
  ['#0f766e', R`\hat y = \sigma(W^{(2)} h + b^{(2)})`, 'y = sigmoid(W2 @ h + b2)', 'the output layer does the same with h as its input', 'output layer h-a input-aa vechu adhe vela pannum'],
  ['#c9403a', R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`, 'total = total + n_in * n_out + n_out', 'parameters: weights plus one bias per neuron, layer by layer', 'parameters: weights + neuron-ku oru bias, layer by layer'],
  ['#2e44b8', R`(n_0, n_1), (n_1, n_2), \ldots`, 'for n_in, n_out in zip(sizes, sizes[1:]):', 'walk over neighbouring pairs of layer sizes', 'pakkathu pakkathu layer sizes jodigala mela loop'],
  ['#d97706', R`W^{\top}\ \ (n_{l-1} \times n_l)`, 'clf.coefs_[0].shape   # (n_in, n_out) in scikit-learn', 'scikit-learn stores the transpose and computes X @ W', 'scikit-learn transpose-a store panni X @ W kandupidikkum'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the forward pass is one line of NumPy', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why <code>@</code> and not <code>*</code>?</b> In NumPy <code>W @ x</code> is the matrix product (each row of W dotted with x), exactly the maths of Topic 4. <code>W * x</code> multiplies entry by entry (with broadcasting) and gives a matrix, not the weighted sums. Always check the shapes: <code>(n_out, n_in) @ (n_in,) → (n_out,)</code>.', '<b>Yen <code>@</code>, <code>*</code> illa?</b> NumPy-la <code>W @ x</code> = matrix product (W-oda ovvoru row-um x-oda dot), Topic 4 maths appadiye. <code>W * x</code> entry by entry multiply pannum (broadcasting-oda), matrix kudukkum, weighted sums illa. Eppovum shapes check pannunga: <code>(n_out, n_in) @ (n_in,) → (n_out,)</code>.')}</div>`,
  help: { say: 'A fully connected network in code is a short loop: for each layer, multiply the weight matrix by the vector coming in, add the bias vector, apply the activation. The parameter count is a loop over neighbouring layer sizes.',
    formula: [[R`h^{(l)} = \sigma\!\left(W^{(l)} h^{(l-1)} + b^{(l)}\right),\quad h^{(0)} = x`, L2s('the whole forward pass in one line', 'mottha forward pass oru line-la')]],
    steps: [['Shapes of the 2-2-1 example.', R`W^{(1)}: (2, 2),\ b^{(1)}: (2,),\ W^{(2)}: (1, 2),\ b^{(2)}: (1,)`], ['Hidden layer.', R`(2,2) @ (2,) + (2,) \to (2,)`], ['Output layer.', R`(1,2) @ (2,) + (1,) \to (1,)`], ['Parameters with the loop.', R`(2 \cdot 2 + 2) + (2 \cdot 1 + 1) = 6 + 3 = 9`]],
    answer: 'z1 = W1 @ x + b1 → h = sigmoid(z1) → y = sigmoid(W2 @ h + b2); count = Σ (n_in · n_out + n_out) = 9 for 2-2-1.',
    tg: { say: 'Code-la fully connected network oru chinna loop: ovvoru layer-kkum weight matrix-a ulla varra vector-aal multiply, bias vector add, activation apply. Parameter count = pakkathu layer sizes mela oru loop.',
      steps: ['2-2-1 example-oda shapes.', 'Hidden layer.', 'Output layer.', 'Loop vechu parameters.'],
      answer: 'z1 = W1 @ x + b1 → h = sigmoid(z1) → y = sigmoid(W2 @ h + b2); count = Σ (n_in · n_out + n_out) = 2-2-1-ku 9.' } },
  check: { q: 'W has shape (3, 4) and x has shape (4,). What is the shape of <code>W @ x</code>?', opts: ['(3,)', '(4,)', '(3, 4)'], ans: 0,
    why: 'Each of the 3 rows of W is dotted with the 4 numbers of x, giving 3 numbers: one weighted sum per neuron.', hint: '(rows × cols) @ (cols,) → (rows,).',
    tg: { q: 'W shape (3, 4), x shape (4,). <code>W @ x</code>-oda shape enna?', why: 'W-oda 3 rows ovvonnum x-oda 4 numbers-oda dot aagum, 3 numbers kidaikkum: neuron-ku oru weighted sum.', hint: '(rows × cols) @ (cols,) → (rows,).' } } };

/* ---------- pictures and tables used on the slides ---------- */
const xorPlane = (withLines, W = 240) => {
  const X = v => 40 + v * (W - 80), Y = v => W - 40 - v * (W - 80);
  let s = `<line x1="${X(-0.25)}" y1="${Y(0)}" x2="${X(1.25)}" y2="${Y(0)}" stroke="#667085"/><line x1="${X(0)}" y1="${Y(-0.25)}" x2="${X(0)}" y2="${Y(1.25)}" stroke="#667085"/><text x="${X(1.25)}" y="${Y(0) + 16}" font-size="12" text-anchor="end" fill="#475467">x1</text><text x="${X(0) - 8}" y="${Y(1.2)}" font-size="12" text-anchor="end" fill="#475467">x2</text>`;
  if (withLines){
    s += `<polygon points="${[[-0.25, 0.75], [0.75, -0.25], [1.25, -0.25], [1.25, 0.25], [0.25, 1.25], [-0.25, 1.25]].map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="#0f766e" opacity="0.12"/>`;
    s += line(X(-0.25), Y(0.75), X(0.75), Y(-0.25), '#2e44b8', 2.2) + line(X(0.25), Y(1.25), X(1.25), Y(0.25), '#6d4bc2', 2.2);
    s += `<text x="${X(0.78)}" y="${Y(-0.22)}" font-size="11" fill="#2e44b8">OR: x1+x2=0.5</text><text x="${X(0.3)}" y="${Y(1.22)}" font-size="11" fill="#6d4bc2">NAND: x1+x2=1.5</text>`;
  }
  XIN.forEach(([a, b]) => { const one = a ^ b; s += `<circle cx="${X(a)}" cy="${Y(b)}" r="9" fill="${one ? '#0f766e' : '#c9403a'}" stroke="#fff" stroke-width="2"/><text x="${X(a) + 12}" y="${Y(b) - 10}" font-size="11" fill="#344054">(${a},${b})→${one}</text>`; });
  return `<svg viewBox="0 0 ${W} ${W}" style="width:100%;max-width:${W}px;display:block;margin:auto" role="img" aria-label="XOR points">${s}</svg>`;
};
const PTAB = (s, en) => { const rows = s.slice(1).map((n, i) => ({ l: i + 1, a: s[i], b: n })); return `<table class="t mini"><tr><th>${en ? 'Layer' : 'Layer'}</th><th>${en ? 'W shape' : 'W shape'}</th><th>${en ? 'weights' : 'weights'}</th><th>${en ? 'biases' : 'biases'}</th><th>${en ? 'parameters' : 'parameters'}</th></tr>${rows.map(r => `<tr><td>${r.l}: ${r.a} → ${r.b}</td><td>${r.b} × ${r.a}</td><td>${r.b} × ${r.a} = ${big(r.a * r.b)}</td><td>${r.b}</td><td><b>${big(r.a * r.b + r.b)}</b></td></tr>`).join('')}<tr><td colspan="4"><b>${en ? 'Total' : 'Mottham'}</b></td><td><b style="color:var(--acc)">${big(nParams(s))}</b></td></tr></table>`; };
const NET432 = netSVG([4, 3, 2], { w: 420, h: 250, names: (l, i) => l === 0 ? `x${i + 1}` : l === 1 ? `h${i + 1}` : `y${i + 1}` });

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The parts of a network, and the words of this topic', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px">${NET432}<p class="stepinfo" style="text-align:center">A 4-3-2 network: 4 inputs, one hidden layer of 3 neurons, 2 outputs.</p></div>
    <div class="glossary">
      <div><b>Topology / architecture</b>The plan of the network: how many layers, how many nodes in each, and which nodes are connected.</div>
      <div><b>Node (unit, neuron)</b>One neuron of Topic 35: weighted sum + bias, then an activation.</div>
      <div><b>Input layer</b>Just holds the input numbers x₁ … x<sub>n</sub>. It does no computing.</div>
      <div><b>Hidden layer</b>A layer between input and output. We never see its values in the data.</div>
      <div><b>Output layer</b>The last layer; its values are the network's answer.</div>
      <div><b>Connection (edge, synapse)</b>A link from one node to another, carrying a <b>weight</b> w.</div>
      <div><b>Weight matrix W</b>All weights between two layers, as a table of shape (n<sub>out</sub> × n<sub>in</sub>).</div>
      <div><b>Bias b</b>One extra number per neuron, added to its weighted sum.</div>
      <div><b>Parameters</b>All the numbers the network learns: every weight and every bias.</div>
      <div><b>Fully connected (dense)</b>Every node of one layer is connected to every node of the next.</div>
      <div><b>Feed-forward / recurrent</b>Signals only go forward / some signals loop back (memory).</div>
      <div><b>Depth / width</b>Number of layers with weights / number of nodes in a layer.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> for any network you can draw it, write each weight matrix with its correct <b>shape</b>, <b>count</b> its parameters, push numbers through it <b>by hand</b> (layer by layer), and do the same in NumPy.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px">${NET432}<p class="stepinfo" style="text-align:center">4-3-2 network: 4 inputs, 3 neurons irukura oru hidden layer, 2 outputs.</p></div>
    <div class="glossary">
      <div><b>Topology / architecture</b>Network-oda plan: evlo layers, ovvonnulayum evlo nodes, endha nodes inaikkapattirukku.</div>
      <div><b>Node (unit, neuron)</b>Topic 35-oda oru neuron: weighted sum + bias, appuram activation.</div>
      <div><b>Input layer</b>Input numbers x₁ … x<sub>n</sub>-a hold pannum, avlo dhaan. Calculation edhuvum pannaadhu.</div>
      <div><b>Hidden layer</b>Input-kkum output-kkum naduvula irukura layer. Adhoda values data-la theriyaadhu.</div>
      <div><b>Output layer</b>Kadaisi layer; adhoda values dhaan network-oda answer.</div>
      <div><b>Connection (edge, synapse)</b>Oru node-la irundhu innoru node-ku link, adhula oru <b>weight</b> w.</div>
      <div><b>Weight matrix W</b>Rendu layers naduvula irukura ella weights-um, (n<sub>out</sub> × n<sub>in</sub>) shape table-aa.</div>
      <div><b>Bias b</b>Neuron-ku oru extra number, weighted sum-oda add aagum.</div>
      <div><b>Parameters</b>Network learn pannura ella numbers-um: ovvoru weight, ovvoru bias.</div>
      <div><b>Fully connected (dense)</b>Oru layer-oda ovvoru node-um adutha layer-oda ovvoru node-oda-um inaikkapattirukku.</div>
      <div><b>Feed-forward / recurrent</b>Signal munnaadi mattum pogum / sila signals thirumbi varum (memory).</div>
      <div><b>Depth / width</b>Weights irukura layers ennikkai / oru layer-la nodes ennikkai.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> endha network-ayum varaiyanum, ovvoru weight matrix-ayum sariyaana <b>shape</b>-oda ezhudhanum, parameters-a <b>count</b> pannanum, numbers-a <b>kaila</b> layer by layer anuppanum, adhe NumPy-la-um pannanum.</div>`,
    help: { say: 'Read a network from left to right: the input layer holds the numbers, each hidden layer computes new numbers from the layer before it, and the output layer gives the answer. Every line in the picture is one weight.',
      words: [['Layer size n_l', L2s('the number of nodes in layer l', 'layer l-la nodes ennikkai')], ['Connection', L2s('one line in the picture = one weight', 'picture-la oru line = oru weight')], ['Parameter', L2s('a number learnt from data (weight or bias)', 'data-la irundhu learn pannura number (weight illa bias)')]],
      symbols: [[T(R`n_0, n_1, n_2`), L2s('layer sizes', 'layer sizes'), '4, 3, 2'], [T(R`x_i`), L2s('input number i', 'input number i'), 'x₁ … x₄'], [T(R`h_j`), L2s('output of hidden neuron j', 'hidden neuron j-oda output'), 'h₁, h₂, h₃'], [T(R`w_{ji}`), L2s('weight on the line from node i to node j', 'node i-la irundhu node j-ku pogura line-oda weight'), '12 + 6 lines']],
      steps: [['Lines from 4 inputs to 3 hidden neurons (every pair):', R`4 \times 3 = 12`], ['Lines from 3 hidden neurons to 2 outputs:', R`3 \times 2 = 6`], ['Biases: one per neuron that computes (not the inputs):', R`3 + 2 = 5`], ['All parameters:', R`12 + 6 + 5 = 23`]],
      answer: 'The 4-3-2 network has 18 connections (weights) and 5 biases: 23 parameters.',
      tg: { say: 'Network-a left-la irundhu right-ku padinga: input layer numbers-a hold pannum, ovvoru hidden layer-um munnaadi layer-la irundhu pudhu numbers kandupidikkum, output layer answer kudukkum. Picture-la ovvoru line-um oru weight.',
        steps: ['4 inputs-la irundhu 3 hidden neurons-ku lines (ovvoru jodi-kkum):', '3 hidden neurons-la irundhu 2 outputs-ku lines:', 'Biases: calculate pannura ovvoru neuron-kkum onnu (inputs-ku illa):', 'Ella parameters:'],
        answer: '4-3-2 network-la 18 connections (weights), 5 biases: 23 parameters.' } },
    check: { q: 'In the 4-3-2 network, how many biases are there?', opts: ['5', '9', '3'], ans: 0,
      why: 'Only neurons that compute have a bias: 3 hidden + 2 output = 5. The 4 input nodes just hold numbers, so they have no bias.', hint: 'Does the input layer compute anything?',
      tg: { q: '4-3-2 network-la evlo biases?', why: 'Calculate pannura neurons-ku mattum bias: 3 hidden + 2 output = 5. 4 input nodes numbers-a hold mattum pannum, so bias illa.', hint: 'Input layer edhaavadhu calculate pannudhaa?' } } },

  { k: 'New word', t: 'Network topology: layers, nodes and connections', b: `
    ${wordBox('Network topology (architecture)', 'The drawing plan of a neural network: how many layers, how many neurons in each layer, and which neurons send their output to which. It is fixed before training; training only changes the numbers on the lines.', `A fully connected feed-forward network is described by its layer sizes ${T(R`(n_0, n_1, \ldots, n_L)`)}. Between layer ${T('l-1')} and layer ${T('l')} sits a weight matrix ${T(R`W^{(l)} \in \mathbb{R}^{n_l \times n_{l-1}}`)} and a bias vector ${T(R`b^{(l)} \in \mathbb{R}^{n_l}`)}.`, 'In code the topology is one list, e.g. <code>[4, 3, 2]</code> or scikit-learn\'s <code>hidden_layer_sizes=(3,)</code>. It decides how many parameters must be learnt and what kinds of patterns the network can represent.', { plain: 'Neural network-oda drawing plan: evlo layers, ovvoru layer-layum evlo neurons, endha neuron yaarukku output anuppum. Training-ku munnaadiye fix aagidum; training lines mela irukura numbers-a mattum maatthum.', ml: 'Code-la topology oru list, e.g. <code>[4, 3, 2]</code> illa scikit-learn-oda <code>hidden_layer_sizes=(3,)</code>. Evlo parameters learn pannanum, network endha maadhiri patterns-a represent panna mudiyum nu adhu dhaan mudivu pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> we build the 4-3-2 network one piece at a time (orange lines = the weights being counted). <b>Left:</b> the working. <b>Right:</b> every number and where it comes from. The last step scales up to the PIN-code network 784-128-10.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 4-3-2 network-a oru oru piece-aa kattrom (orange lines = count aagura weights). <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu. Kadaisi step PIN-code network 784-128-10-ku periyadha aakkum.')}</p>
    <div class="anim" data-anim="layers"></div>`,
    help: { say: 'A layer of n_out neurons that listens to n_in nodes needs n_in weights per neuron, so n_out × n_in weights in all, plus n_out biases. Add this up over the layers.',
      words: [['Layer sizes', L2s('the list (n₀, n₁, …, n_L) that describes a dense network', 'dense network-a describe pannura list (n₀, n₁, …, n_L)')], ['Weight matrix', L2s('the n_l × n_{l−1} table of weights between two layers', 'rendu layers naduvula n_l × n_{l−1} weights table')]],
      formula: [[R`P_l = n_{l-1}\, n_l + n_l = (n_{l-1} + 1)\, n_l`, L2s('parameters of layer l', 'layer l-oda parameters')]],
      steps: [['Layer 1 (4 → 3): weights.', R`W^{(1)}: 3 \times 4 = 12`], ['Layer 1 biases, layer 1 total.', R`12 + 3 = 15`], ['Layer 2 (3 → 2).', R`W^{(2)}: 2 \times 3 = 6,\quad 6 + 2 = 8`], ['Network total.', R`15 + 8 = 23`], ['PIN-code network 784-128-10.', R`(784 + 1)\cdot 128 + (128 + 1)\cdot 10 = 100\,480 + 1290 = 101\,770`]],
      answer: '4-3-2: 23 parameters; 784-128-10: 1,01,770 parameters.',
      tg: { say: 'n_in nodes-a kekkura n_out neurons irukura layer-ku, neuron-ku n_in weights venum, mottham n_out × n_in weights, kooda n_out biases. Idha ella layers-kkum add pannunga.',
        steps: ['Layer 1 (4 → 3): weights.', 'Layer 1 biases, layer 1 mottham.', 'Layer 2 (3 → 2).', 'Network mottham.', 'PIN-code network 784-128-10.'],
        answer: '4-3-2: 23 parameters; 784-128-10: 1,01,770 parameters.' } } },

  { k: 'Theory', t: 'One layer = one matrix: y = Wx + b, and why W is (n_out × n_in)', b: `
    <p class="big">Each neuron j of a layer computes ${T(R`z_j = w_{j1}x_1 + w_{j2}x_2 + \cdots + w_{jn}x_n + b_j`)} (Topic 35). Stack the neurons on top of each other and you get exactly a matrix times a vector (Topic 4):</p>
    <div class="fbox big">${T(R`\underbrace{\begin{bmatrix} z_1\\ z_2\\ z_3 \end{bmatrix}}_{z\ (3)} = \underbrace{\begin{bmatrix} w_{11} & w_{12} & w_{13} & w_{14}\\ w_{21} & w_{22} & w_{23} & w_{24}\\ w_{31} & w_{32} & w_{33} & w_{34} \end{bmatrix}}_{W^{(1)}\ (3 \times 4)} \underbrace{\begin{bmatrix} x_1\\ x_2\\ x_3\\ x_4 \end{bmatrix}}_{x\ (4)} + \underbrace{\begin{bmatrix} b_1\\ b_2\\ b_3 \end{bmatrix}}_{b\ (3)},\qquad h = \sigma(z)`)}</div>
    <table class="t"><tr><th>Part</th><th>Meaning</th></tr>
      <tr><td><b>Row j</b> of W</td><td>All the weights coming <b>into</b> neuron j (one per input). 3 neurons → 3 rows.</td></tr>
      <tr><td><b>Column i</b> of W</td><td>All the weights going <b>out of</b> input i (one per neuron). 4 inputs → 4 columns.</td></tr>
      <tr><td>${T('w_{ji}')}</td><td>The weight <b>to</b> neuron j <b>from</b> input i (first index = where the signal arrives).</td></tr>
      <tr><td>Shape rule</td><td>${T(R`(n_{out} \times n_{in})\,(n_{in} \times 1) = (n_{out} \times 1)`)}: the inner sizes must match.</td></tr></table>
    <div class="remember"><b>Shape of W = (neurons in this layer) × (inputs to this layer) = (n<sub>out</sub> × n<sub>in</sub>).</b> Some books (and scikit-learn) store the transpose, (n<sub>in</sub> × n<sub>out</sub>), and write ${T('x^{\\top} W')}. Same numbers, different arrangement: always say which one you use.</div>`,
    tb: `
    <p class="big">Layer-oda ovvoru neuron j-um ${T(R`z_j = w_{j1}x_1 + w_{j2}x_2 + \cdots + w_{jn}x_n + b_j`)} kandupidikkum (Topic 35). Neurons-a onnu mela onnaa adukkunaa sariyaa oru matrix × vector kidaikkum (Topic 4):</p>
    <div class="fbox big">${T(R`\underbrace{\begin{bmatrix} z_1\\ z_2\\ z_3 \end{bmatrix}}_{z\ (3)} = \underbrace{\begin{bmatrix} w_{11} & w_{12} & w_{13} & w_{14}\\ w_{21} & w_{22} & w_{23} & w_{24}\\ w_{31} & w_{32} & w_{33} & w_{34} \end{bmatrix}}_{W^{(1)}\ (3 \times 4)} \underbrace{\begin{bmatrix} x_1\\ x_2\\ x_3\\ x_4 \end{bmatrix}}_{x\ (4)} + \underbrace{\begin{bmatrix} b_1\\ b_2\\ b_3 \end{bmatrix}}_{b\ (3)},\qquad h = \sigma(z)`)}</div>
    <table class="t"><tr><th>Part</th><th>Artham</th></tr>
      <tr><td>W-oda <b>row j</b></td><td>Neuron j-<b>kulla</b> varra ella weights-um (input-ku onnu). 3 neurons → 3 rows.</td></tr>
      <tr><td>W-oda <b>column i</b></td><td>Input i-la irundhu <b>veliya</b> pogura ella weights-um (neuron-ku onnu). 4 inputs → 4 columns.</td></tr>
      <tr><td>${T('w_{ji}')}</td><td>Input i-la <b>irundhu</b> neuron j-<b>ku</b> pogura weight (first index = signal vandhu serra idam).</td></tr>
      <tr><td>Shape rule</td><td>${T(R`(n_{out} \times n_{in})\,(n_{in} \times 1) = (n_{out} \times 1)`)}: ulla irukura sizes match aaganum.</td></tr></table>
    <div class="remember"><b>W shape = (indha layer-la neurons) × (indha layer-ku inputs) = (n<sub>out</sub> × n<sub>in</sub>).</b> Sila books (scikit-learn-um) transpose (n<sub>in</sub> × n<sub>out</sub>)-a store panni ${T('x^{\\top} W')} nu ezhudhum. Adhe numbers, vera arrangement: neenga edha use pannreenga nu eppovum sollunga.</div>`,
    derive: { title: 'Why the weights of a layer form an n_out × n_in matrix', steps: [
      ['One neuron j (Topic 35) adds its weighted inputs and its bias.', R`z_j = \sum_{i=1}^{n_{in}} w_{ji}\, x_i + b_j`],
      ['Write this for every neuron of the layer, j = 1 … n_out.', R`z_1 = w_{11}x_1 + \cdots + w_{1n}x_n + b_1,\ \ldots,\ z_{n_{out}} = \cdots`],
      ['Put the weights of neuron j in row j. There are n_out rows, each with n_in entries.', R`W = [w_{ji}] \in \mathbb{R}^{n_{out} \times n_{in}}`],
      ['Row j times the column x is exactly the sum for neuron j (matrix product, Topic 4).', R`(Wx)_j = \sum_i w_{ji} x_i`],
      ['So the whole layer is one line; the activation then acts on each entry.', R`z = Wx + b,\quad h = \sigma(z)`]],
      tg: { title: 'Oru layer-oda weights yen n_out × n_in matrix aagudhu', steps: [
        'Oru neuron j (Topic 35) weighted inputs-ayum bias-ayum add pannum.',
        'Layer-oda ovvoru neuron-kkum, j = 1 … n_out, idha ezhudhunga.',
        'Neuron j-oda weights-a row j-la vekkunga. n_out rows, ovvonnulayum n_in entries.',
        'Row j × column x = sariyaa neuron j-oda sum (matrix product, Topic 4).',
        'So mottha layer-um oru line; appuram activation ovvoru entry-layum work aagum.'] } },
    help: { say: 'The first index of w_ji is the neuron that receives, the second is the input that sends. So the weights of one neuron fill one row, and there are as many rows as neurons.',
      symbols: [[T(R`W^{(1)}`), L2s('weights from the input layer to hidden layer 1', 'input layer-la irundhu hidden layer 1-ku weights'), '3 × 4'], [T('w_{23}'), L2s('weight to hidden neuron 2 from input 3', 'input 3-la irundhu hidden neuron 2-ku weight'), L2s('row 2, column 3', 'row 2, column 3')], [T('b'), L2s('bias vector, one per neuron', 'bias vector, neuron-ku onnu'), '3 numbers'], [T('z'), L2s('weighted sums before the activation', 'activation-ku munnaadi weighted sums'), '3 numbers']],
      steps: [['Neurons in the layer = rows.', R`n_{out} = 3`], ['Inputs to the layer = columns.', R`n_{in} = 4`], ['Check the product shape.', R`(3 \times 4)(4 \times 1) = (3 \times 1)`], ['Weights in W.', R`3 \times 4 = 12`]],
      answer: 'W⁽¹⁾ is 3 × 4 (12 weights); z and b have 3 entries.',
      tg: { say: 'w_ji-la first index = receive pannura neuron, second = anuppura input. So oru neuron-oda weights oru row-a fill pannum; neurons evlo-vo avlo rows.',
        steps: ['Layer-la neurons = rows.', 'Layer-ku inputs = columns.', 'Product shape check.', 'W-la weights.'],
        answer: 'W⁽¹⁾ 3 × 4 (12 weights); z, b-la 3 entries.' } },
    check: { q: 'A layer has <b>6 inputs</b> and <b>4 neurons</b>. What is the shape of its weight matrix W (our convention)?', opts: ['4 × 6', '6 × 4', '4 × 1'], ans: 0,
      why: 'Rows = neurons of the layer (4), columns = inputs (6). Then (4 × 6)(6 × 1) = (4 × 1): one weighted sum per neuron.', hint: 'Rows are the neurons that receive.',
      tg: { q: 'Oru layer-ku <b>6 inputs</b>, <b>4 neurons</b>. Adhoda weight matrix W shape enna (namma convention)?', why: 'Rows = layer neurons (4), columns = inputs (6). Appo (4 × 6)(6 × 1) = (4 × 1): neuron-ku oru weighted sum.', hint: 'Rows = receive pannura neurons.' } } },

  { k: 'Worked example', t: 'Counting parameters: 4-3-2 and 784-128-10', b: `
    <div class="fbox big">${T(R`P = \sum_{l=1}^{L} \big(\underbrace{n_{l-1}\, n_l}_{\text{weights}} + \underbrace{n_l}_{\text{biases}}\big) = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`)}</div>
    <div class="pickrow" style="align-items:flex-start"><div><p><b>4-3-2</b> (our small network)</p>${PTAB([4, 3, 2], true)}</div><div><p><b>784-128-10</b> (PIN-code digits)</p>${PTAB([784, 128, 10], true)}</div></div>
    <div class="remember"><b>Read the second table:</b> 98.7% of the parameters (1,00,480 of 1,01,770) sit in the <b>first</b> layer, because it connects every one of the 784 pixels to every hidden neuron. In big dense networks the widest pair of neighbouring layers decides the size. <b>Trick for the exam:</b> "+1" for the bias: (inputs + 1) × neurons.</div>`,
    tb: `
    <div class="fbox big">${T(R`P = \sum_{l=1}^{L} \big(\underbrace{n_{l-1}\, n_l}_{\text{weights}} + \underbrace{n_l}_{\text{biases}}\big) = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`)}</div>
    <div class="pickrow" style="align-items:flex-start"><div><p><b>4-3-2</b> (namma chinna network)</p>${PTAB([4, 3, 2], false)}</div><div><p><b>784-128-10</b> (PIN-code digits)</p>${PTAB([784, 128, 10], false)}</div></div>
    <div class="remember"><b>Rendaavadhu table-a padinga:</b> parameters-la 98.7% (1,01,770-la 1,00,480) <b>first</b> layer-la irukku, yenna adhu 784 pixels ovvonnaiyum ovvoru hidden neuron-oda-um inaikkudhu. Periya dense networks-la, pakkathu pakkathu irukura widest layer jodi dhaan size-a mudivu pannum. <b>Exam trick:</b> bias-ku "+1": (inputs + 1) × neurons.</div>`,
    help: { say: 'For each layer: (number of inputs + 1) × (number of neurons). The +1 is the bias. Add the layers.',
      formula: [[R`P = \sum_l (n_{l-1} + 1)\, n_l`, L2s('total parameters of a dense network', 'dense network-oda mottha parameters')]],
      steps: [['4-3-2, layer 1.', R`(4 + 1) \times 3 = 15`], ['4-3-2, layer 2.', R`(3 + 1) \times 2 = 8`], ['4-3-2 total.', R`15 + 8 = 23`], ['784-128-10, layer 1.', R`(784 + 1) \times 128 = 100\,480`], ['784-128-10, layer 2.', R`(128 + 1) \times 10 = 1290`], ['784-128-10 total.', R`100\,480 + 1290 = 101\,770`]],
      answer: '23 and 1,01,770 parameters.',
      tg: { say: 'Ovvoru layer-kkum: (inputs ennikkai + 1) × (neurons ennikkai). +1 = bias. Layers-a add pannunga.',
        steps: ['4-3-2, layer 1.', '4-3-2, layer 2.', '4-3-2 mottham.', '784-128-10, layer 1.', '784-128-10, layer 2.', '784-128-10 mottham.'],
        answer: '23, 1,01,770 parameters.' } },
    check: { q: 'How many parameters does a <b>3-4-1</b> network have?', opts: ['21', '16', '19'], ans: 0,
      why: '(3 + 1) × 4 = 16 for the hidden layer, (4 + 1) × 1 = 5 for the output: 21. (16 is the number of weights only.)', hint: '(inputs + 1) × neurons, for each layer.',
      tg: { q: '<b>3-4-1</b> network-la evlo parameters?', why: 'Hidden layer-ku (3 + 1) × 4 = 16, output-ku (4 + 1) × 1 = 5: 21. (16 = weights mattum.)', hint: 'Ovvoru layer-kkum (inputs + 1) × neurons.' } } },

  { k: 'Types of topology', t: 'Single-layer and multi-layer feed-forward networks', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:240px"><p><b>Single-layer feed-forward</b></p>${netSVG([3, 2], { w: 260, h: 200 })}</div><div style="min-width:300px"><p><b>Multi-layer feed-forward (fully connected / dense)</b></p>${netSVG([3, 4, 4, 2], { w: 360, h: 220 })}</div></div>
    <table class="t"><tr><th></th><th>Single-layer</th><th>Multi-layer (MLP)</th></tr>
      <tr><td>Layers of weights</td><td>1: inputs connect straight to the outputs</td><td>2 or more: one or more hidden layers in between</td></tr>
      <tr><td>Equation</td><td>${T(R`\hat y = \sigma(Wx + b)`)}</td><td>${T(R`\hat y = \sigma(W^{(3)}\sigma(W^{(2)}\sigma(W^{(1)}x + b^{(1)}) + b^{(2)}) + b^{(3)})`)}</td></tr>
      <tr><td>Decision boundary</td><td>Straight lines (planes) only</td><td>Curved, any shape (with enough hidden units)</td></tr>
      <tr><td>Example</td><td>Perceptron, Adaline (Topics 38, 41)</td><td>MLP trained by backpropagation (Topics 42 – 46)</td></tr></table>
    <div class="remember"><b>Feed-forward</b> means the signal moves only from left to right: no loops, no links inside a layer. The output depends only on the current input. <b>Naming warning:</b> some books count the input layer, so 3-4-4-2 is a "4-layer network"; others count only weight layers ("3-layer network"). In the exam say it clearly: "a feed-forward network with <b>two hidden layers</b>".</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:240px"><p><b>Single-layer feed-forward</b></p>${netSVG([3, 2], { w: 260, h: 200 })}</div><div style="min-width:300px"><p><b>Multi-layer feed-forward (fully connected / dense)</b></p>${netSVG([3, 4, 4, 2], { w: 360, h: 220 })}</div></div>
    <table class="t"><tr><th></th><th>Single-layer</th><th>Multi-layer (MLP)</th></tr>
      <tr><td>Weights layers</td><td>1: inputs neraa outputs-oda inaiyum</td><td>2 illa adhigam: naduvula oru illa pala hidden layers</td></tr>
      <tr><td>Equation</td><td>${T(R`\hat y = \sigma(Wx + b)`)}</td><td>${T(R`\hat y = \sigma(W^{(3)}\sigma(W^{(2)}\sigma(W^{(1)}x + b^{(1)}) + b^{(2)}) + b^{(3)})`)}</td></tr>
      <tr><td>Decision boundary</td><td>Straight lines (planes) mattum</td><td>Valaindha, endha shape-um (podhumaana hidden units irundhaa)</td></tr>
      <tr><td>Example</td><td>Perceptron, Adaline (Topics 38, 41)</td><td>Backpropagation-aal train aagura MLP (Topics 42 – 46)</td></tr></table>
    <div class="remember"><b>Feed-forward</b> na signal left-la irundhu right-ku mattum pogum: loops illa, layer-kulla links illa. Output ippo irukura input-a mattum depend pannum. <b>Peyar warning:</b> sila books input layer-ayum count pannum, so 3-4-4-2 = "4-layer network"; matha books weight layers mattum ("3-layer network"). Exam-la clear-aa sollunga: "<b>two hidden layers</b> irukura feed-forward network".</div>`,
    help: { say: 'In a single-layer network each output is one neuron looking straight at the inputs, so it can only separate classes with a straight line. Adding hidden layers lets the network bend the boundary.',
      steps: [['Single-layer 3-2: weights and biases.', R`3 \times 2 + 2 = 8`], ['Multi-layer 3-4-4-2: layer 1.', R`(3 + 1) \times 4 = 16`], ['Layer 2.', R`(4 + 1) \times 4 = 20`], ['Layer 3.', R`(4 + 1) \times 2 = 10`], ['Total for 3-4-4-2.', R`16 + 20 + 10 = 46`]],
      answer: '3-2 has 8 parameters; 3-4-4-2 has 46.',
      tg: { say: 'Single-layer network-la ovvoru output-um inputs-a neraa paakkura oru neuron, so classes-a straight line-aal mattum dhaan pirikka mudiyum. Hidden layers serthaa boundary-a valaikkalaam.',
        steps: ['Single-layer 3-2: weights, biases.', 'Multi-layer 3-4-4-2: layer 1.', 'Layer 2.', 'Layer 3.', '3-4-4-2 mottham.'],
        answer: '3-2-ku 8 parameters; 3-4-4-2-ku 46.' } },
    check: { q: 'A fully connected <b>5-4-3</b> network: how many <b>connections</b> (weights) does it have?', opts: ['32', '12', '60'], ans: 0,
      why: 'Every input to every hidden node: 5 × 4 = 20; every hidden node to every output: 4 × 3 = 12; total 32 weights (plus 7 biases).', hint: 'Multiply the sizes of each neighbouring pair of layers and add.',
      tg: { q: 'Fully connected <b>5-4-3</b> network-la evlo <b>connections</b> (weights)?', why: 'Ovvoru input-um ovvoru hidden node-kkum: 5 × 4 = 20; ovvoru hidden-um ovvoru output-kkum: 4 × 3 = 12; mottham 32 weights (kooda 7 biases).', hint: 'Pakkathu pakkathu layers sizes-a multiply panni add pannunga.' } } },

  { k: 'Types of topology', t: 'Recurrent networks (feedback) and lateral connections', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px"><p><b>Recurrent network</b>: some outputs are fed back as inputs at the next time step.</p>${RNN_SVG}</div><div style="min-width:260px"><p><b>Lateral (competitive) connections</b>: links between neurons of the <b>same</b> layer.</p>${LAT_SVG}</div></div>
    <div class="fbox">${T(R`h_t = \tanh\!\big(W x_t + U h_{t-1} + b\big)`)} &nbsp; ${L2s('— the new hidden state uses the current input <b>and</b> the previous hidden state.', '')}</div>
    <p><b>Memory, with numbers.</b> One hidden unit, ${T(R`h_t = \tanh(0.5\,x_t + 0.8\,h_{t-1})`)}, ${T('h_0 = 0')}, inputs ${T('x = 1, 0, 0')}:</p>
    <table class="t mini"><tr><th>t</th><th>${T('x_t')}</th><th>working</th><th>${T('h_t')}</th></tr><tr><td>1</td><td>1</td><td>tanh(0.5 × 1 + 0.8 × 0) = tanh(0.5)</td><td>0.4621</td></tr><tr><td>2</td><td>0</td><td>tanh(0 + 0.8 × 0.4621) = tanh(0.3697)</td><td>0.3537</td></tr><tr><td>3</td><td>0</td><td>tanh(0 + 0.8 × 0.3537) = tanh(0.2830)</td><td>0.2757</td></tr></table>
    <ul class="pts"><li>The input was 1 only at t = 1, yet h is still non-zero at t = 2 and 3: the network <b>remembers</b>. Used for sequences: speech, text, sensor readings, stock prices (details are beyond this course).</li>
      <li><b>Lateral</b> links are usually <b>inhibitory</b> (negative): each neuron pushes its neighbours down, so after a few rounds only the strongest neuron stays on — <b>winner-takes-all</b> competition. Used in competitive learning and Kohonen maps.</li></ul>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px"><p><b>Recurrent network</b>: sila outputs adutha time step-la input-aa thirumbi varum.</p>${RNN_SVG}</div><div style="min-width:260px"><p><b>Lateral (competitive) connections</b>: <b>ore</b> layer-la irukura neurons naduvula links.</p>${LAT_SVG}</div></div>
    <div class="fbox">${T(R`h_t = \tanh\!\big(W x_t + U h_{t-1} + b\big)`)} &nbsp; — pudhu hidden state ippo irukura input-ayum <b>munnaadi</b> hidden state-ayum use pannum.</div>
    <p><b>Memory, numbers-oda.</b> Oru hidden unit, ${T(R`h_t = \tanh(0.5\,x_t + 0.8\,h_{t-1})`)}, ${T('h_0 = 0')}, inputs ${T('x = 1, 0, 0')}:</p>
    <table class="t mini"><tr><th>t</th><th>${T('x_t')}</th><th>working</th><th>${T('h_t')}</th></tr><tr><td>1</td><td>1</td><td>tanh(0.5 × 1 + 0.8 × 0) = tanh(0.5)</td><td>0.4621</td></tr><tr><td>2</td><td>0</td><td>tanh(0 + 0.8 × 0.4621) = tanh(0.3697)</td><td>0.3537</td></tr><tr><td>3</td><td>0</td><td>tanh(0 + 0.8 × 0.3537) = tanh(0.2830)</td><td>0.2757</td></tr></table>
    <ul class="pts"><li>Input t = 1-la mattum dhaan 1, aanaalum t = 2, 3-la h innum zero illa: network <b>nyaabagam</b> vechukkudhu. Sequences-ku use aagum: speech, text, sensor readings, stock prices (details indha course-ku veliya).</li>
      <li><b>Lateral</b> links perumbaalum <b>inhibitory</b> (negative): ovvoru neuron-um pakkathula irukuravanga-a keezha thallum, so konja rounds-la strongest neuron mattum on-aa irukkum — <b>winner-takes-all</b> competition. Competitive learning, Kohonen maps-la use aagum.</li></ul>`,
    help: { say: 'A recurrent network feeds its hidden state back in, so the state at time t depends on all earlier inputs. Lateral links connect neurons inside one layer, usually so that they compete.',
      words: [['Feedback (recurrent) connection', L2s('a link that carries an output back to an earlier layer or to itself, one time step later', 'oru output-a oru time step appuram munnaadi layer-ku illa adhukke thirumba kondu pogura link')], ['Hidden state h_t', L2s('the values of the recurrent layer at time t: the memory', 'time t-la recurrent layer-oda values: memory')], ['Inhibitory', L2s('a negative weight: it lowers the other neuron', 'negative weight: matha neuron-a korekkum')]],
      steps: [['t = 1: only the input acts.', R`h_1 = \tanh(0.5) = 0.4621`], ['t = 2: no input, the memory term remains.', R`h_2 = \tanh(0.8 \times 0.4621) = \tanh(0.3697) = 0.3537`], ['t = 3: the memory fades but is still there.', R`h_3 = \tanh(0.8 \times 0.3537) = \tanh(0.2830) = 0.2757`], ['A feed-forward unit would give 0 at t = 2 and 3.', R`\tanh(0.5 \times 0) = 0`]],
      answer: 'h = 0.4621, 0.3537, 0.2757: the feedback weight 0.8 keeps a fading memory of the first input.',
      tg: { say: 'Recurrent network adhoda hidden state-a thirumba ulla anuppum, so time t state munnaadi vandha ella inputs-ayum depend pannum. Lateral links ore layer-kulla neurons-a inaikkum, perumbaalum avanga compete panna.',
        steps: ['t = 1: input mattum work pannum.', 't = 2: input illa, memory term irukku.', 't = 3: memory kora-yudhu, aanaa innum irukku.', 'Feed-forward unit t = 2, 3-la 0 kudukkum.'],
        answer: 'h = 0.4621, 0.3537, 0.2757: feedback weight 0.8 first input-oda kora-yura memory-a vechukkudhu.' } },
    check: { q: 'What gives a recurrent network its <b>memory</b>?', opts: [['Feedback connections that carry h(t−1) into the step at time t', 'h(t−1)-a time t step-kulla kondu varra feedback connections'], ['Having more hidden neurons', 'Adhiga hidden neurons irukradhu'], ['Using a bias in every neuron', 'Ovvoru neuron-layum bias use panradhu']], ans: 0,
      why: 'The term U h(t−1) brings the previous state into the new one, so past inputs keep influencing the output. A feed-forward network of any size has no such loop.', hint: 'Look at the extra term in h_t = tanh(W x_t + U h_{t−1} + b).',
      tg: { q: 'Recurrent network-ku <b>memory</b> edhanaala varudhu?', why: 'U h(t−1) term munnaadi state-a pudhu state-kulla kondu varum, so pazhaya inputs output-a innum baadhikkum. Endha size feed-forward network-layum indha loop illa.', hint: 'h_t = tanh(W x_t + U h_{t−1} + b)-la extra term-a paarunga.' } } },

  { k: 'Types of topology', t: 'Two famous examples: the Hopfield network and the Kohonen SOM (preview)', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:220px"><p><b>Hopfield network</b> (1982)</p>${HOP_SVG}</div><div style="min-width:240px"><p><b>Kohonen self-organising map</b> (1982)</p>${SOM_SVG}</div></div>
    <table class="t"><tr><th></th><th>Hopfield network</th><th>Kohonen SOM</th></tr>
      <tr><td>Topology</td><td>One layer; every neuron connected to every other (fully recurrent), symmetric ${T('w_{ij} = w_{ji}')}, no self-loop ${T('w_{ii} = 0')}</td><td>Input layer fully connected to a 2-D grid of neurons; lateral (neighbourhood) links on the grid</td></tr>
      <tr><td>States</td><td>Bipolar ${T(R`s_i \in \{-1, +1\}`)}, updated until nothing changes</td><td>Each grid neuron j has a weight vector ${T('w_j')} (same size as x)</td></tr>
      <tr><td>What it does</td><td><b>Associative memory</b>: give a noisy pattern, it settles to the stored pattern; energy ${T(R`E = -\tfrac12\sum_{i \ne j} w_{ij}s_i s_j`)} only goes down</td><td><b>Clustering / maps</b>: the winner ${T(R`j^* = \arg\min_j \lVert x - w_j \rVert`)} and its neighbours move towards x</td></tr>
      <tr><td>Learning</td><td>Hebbian (Topic 39), unsupervised</td><td>Competitive, unsupervised</td></tr>
      <tr><td>Parameters</td><td>4 neurons: ${T(R`\binom{4}{2} = 6`)} distinct weights</td><td>10 × 10 grid, 3 inputs: ${T(R`100 \times 3 = 300`)} weights</td></tr>
      <tr><td>Example use</td><td>Recalling a clean letter "A" from a smudged scan</td><td>Grouping customers of a shop on a 2-D map by their buying habits</td></tr></table>
    <div class="remember">Both are <b>not</b> feed-forward: Hopfield has feedback between all neurons; SOM uses competition on a grid. You only need their topology and purpose here.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:220px"><p><b>Hopfield network</b> (1982)</p>${HOP_SVG}</div><div style="min-width:240px"><p><b>Kohonen self-organising map</b> (1982)</p>${SOM_SVG}</div></div>
    <table class="t"><tr><th></th><th>Hopfield network</th><th>Kohonen SOM</th></tr>
      <tr><td>Topology</td><td>Oru layer; ovvoru neuron-um matha ellaa neuron-oda-um inaippu (fully recurrent), symmetric ${T('w_{ij} = w_{ji}')}, self-loop illa ${T('w_{ii} = 0')}</td><td>Input layer oru 2-D grid neurons-oda fully connected; grid-la lateral (neighbourhood) links</td></tr>
      <tr><td>States</td><td>Bipolar ${T(R`s_i \in \{-1, +1\}`)}, edhuvum maaraadha varaikkum update</td><td>Ovvoru grid neuron j-kkum oru weight vector ${T('w_j')} (x-oda same size)</td></tr>
      <tr><td>Enna pannum</td><td><b>Associative memory</b>: noisy pattern kudutha, store panna pattern-ku settle aagum; energy ${T(R`E = -\tfrac12\sum_{i \ne j} w_{ij}s_i s_j`)} keezha mattum pogum</td><td><b>Clustering / maps</b>: winner ${T(R`j^* = \arg\min_j \lVert x - w_j \rVert`)}-um adhoda neighbours-um x pakkam nagarum</td></tr>
      <tr><td>Learning</td><td>Hebbian (Topic 39), unsupervised</td><td>Competitive, unsupervised</td></tr>
      <tr><td>Parameters</td><td>4 neurons: ${T(R`\binom{4}{2} = 6`)} vera vera weights</td><td>10 × 10 grid, 3 inputs: ${T(R`100 \times 3 = 300`)} weights</td></tr>
      <tr><td>Example use</td><td>Kalangina scan-la irundhu clean "A" ezhuthai nyaabagam pannradhu</td><td>Kadai customers-a vaangura pazhakkam-padi 2-D map-la group panradhu</td></tr></table>
    <div class="remember">Rendum feed-forward <b>illa</b>: Hopfield-la ella neurons naduvulayum feedback; SOM grid-la competition use pannum. Inga avanga topology, purpose mattum therinjaa podhum.</div>`,
    help: { say: 'Hopfield is a single fully connected recurrent layer used as a memory; SOM is an input layer feeding a grid of competing neurons used to make maps. Both learn without labels.',
      words: [['Associative memory', L2s('recalls a whole stored pattern from a part or a noisy copy', 'oru part illa noisy copy-la irundhu mottha stored pattern-a nyaabagam pannum')], ['Best matching unit (winner)', L2s('the grid neuron whose weight vector is closest to the input', 'input-ku romba pakkathula weight vector irukura grid neuron')]],
      steps: [['Hopfield with n neurons: symmetric weights, no self-loops.', R`\binom{n}{2} = \frac{n(n-1)}{2}`], ['n = 4.', R`\frac{4 \times 3}{2} = 6`], ['SOM: each grid neuron stores one weight per input.', R`(\text{grid size}) \times n_{in}`], ['10 × 10 grid, 3 inputs.', R`100 \times 3 = 300`]],
      answer: 'Hopfield (4 neurons): 6 weights; SOM (10 × 10, 3 inputs): 300 weights.',
      tg: { say: 'Hopfield = memory-aa use aagura oru fully connected recurrent layer; SOM = compete pannura neurons grid-ku input anuppura layer, maps panna use aagum. Rendum labels illaama learn pannum.',
        steps: ['n neurons Hopfield: symmetric weights, self-loops illa.', 'n = 4.', 'SOM: ovvoru grid neuron-um input-ku oru weight store pannum.', '10 × 10 grid, 3 inputs.'],
        answer: 'Hopfield (4 neurons): 6 weights; SOM (10 × 10, 3 inputs): 300 weights.' } },
    check: { q: 'Which network learns <b>without labels</b> by letting grid neurons <b>compete</b> for each input?', opts: ['Kohonen self-organising map', 'Multi-layer feed-forward network', 'Single-layer perceptron'], ans: 0,
      why: 'In a SOM the grid neuron closest to the input wins and it (with its neighbours) moves towards the input. No target labels are used.', hint: 'Which one has a 2-D grid and a winner?',
      tg: { q: 'Endha network grid neurons-a ovvoru input-kkum <b>compete</b> panna vittu, <b>labels illaama</b> learn pannum?', why: 'SOM-la input-ku romba pakkathula irukura grid neuron jeyikkum; adhum adhoda neighbours-um input pakkam nagarum. Target labels use aagaadhu.', hint: 'Endha onnula 2-D grid-um winner-um irukku?' } } },

  { k: 'New word', t: 'The forward pass: layer by layer, matrix × vector', b: `
    ${wordBox('Forward pass (feed-forward computation)', 'Pushing one input through the network from left to right: each layer takes the numbers from the layer before, makes weighted sums, adds biases, and applies the activation. The last layer\'s numbers are the prediction.', `${T(R`h^{(0)} = x,\qquad z^{(l)} = W^{(l)} h^{(l-1)} + b^{(l)},\qquad h^{(l)} = \sigma\big(z^{(l)}\big),\qquad \hat y = h^{(L)}`)}`, 'Every prediction of a neural network is a forward pass. Training (backpropagation, Topic 45) first does a forward pass, then goes backwards to fix the weights.', { plain: 'Oru input-a network-la left-la irundhu right-ku thallradhu: ovvoru layer-um munnaadi layer numbers-a eduthu, weighted sums panni, biases add panni, activation apply pannum. Kadaisi layer numbers dhaan prediction.', ml: 'Neural network-oda ovvoru prediction-um oru forward pass. Training (backpropagation, Topic 45) modhalla forward pass pannum, appuram pinnaadi poi weights-a sari pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. Our 2-2-1 network with sigmoid neurons and input x = (0.5, 1.0). <b>Top:</b> the network; numbers on the lines are weights, numbers in the circles are values computed so far. <b>Left:</b> the working. <b>Right:</b> every value and how it was obtained.', '<b>Play</b> illa <b>Next step</b> press pannunga. Namma 2-2-1 network, sigmoid neurons, input x = (0.5, 1.0). <b>Mela:</b> network; lines mela irukura numbers weights, circles-kulla irukuradhu ippo varaikkum kandupidicha values. <b>Left:</b> working. <b>Right:</b> ovvoru value-um epdi vandhuchu.')}</p>
    <div class="anim" data-anim="forward"></div>`,
    help: { say: 'First the hidden layer: two weighted sums, then sigmoid of each. Then the output neuron does the same with the two hidden values as its inputs.',
      symbols: [[T('x'), L2s('the input vector', 'input vector'), '(0.5, 1.0)'], [T(R`z^{(1)}`), L2s('weighted sums of the hidden layer', 'hidden layer weighted sums'), '(−0.2, 0.15)'], [T('h'), L2s('hidden outputs after sigmoid', 'sigmoid-ku appuram hidden outputs'), '(0.4502, 0.5374)'], [T(R`\hat y`), L2s('network output', 'network output'), '0.5502']],
      steps: [['Hidden neuron 1.', R`z_1 = 0.2(0.5) + (-0.4)(1.0) + 0.1 = 0.1 - 0.4 + 0.1 = -0.2`], ['Hidden neuron 2.', R`z_2 = 0.7(0.5) + 0.1(1.0) + (-0.3) = 0.35 + 0.1 - 0.3 = 0.15`], ['Sigmoid of each.', R`h_1 = \frac{1}{1 + e^{0.2}} = 0.4502,\quad h_2 = \frac{1}{1 + e^{-0.15}} = 0.5374`], ['Output neuron.', R`z = 0.6(0.4502) + (-0.5)(0.5374) + 0.2 = 0.2701 - 0.2687 + 0.2 = 0.2014`], ['Output.', R`\hat y = \sigma(0.2014) = 0.5502`]],
      answer: 'ŷ = 0.5502.',
      tg: { say: 'Modhalla hidden layer: rendu weighted sums, appuram ovvonnukkum sigmoid. Appuram output neuron rendu hidden values-a input-aa vechu adhe vela pannum.',
        steps: ['Hidden neuron 1.', 'Hidden neuron 2.', 'Ovvonnukkum sigmoid.', 'Output neuron.', 'Output.'],
        answer: 'ŷ = 0.5502.' } } },

  { k: 'Worked example', t: 'The same forward pass, written the exam way (matrix form)', b: `
    <p>Given ${T(R`x = \begin{bmatrix}0.5\\1.0\end{bmatrix},\ W^{(1)} = \begin{bmatrix}0.2 & -0.4\\0.7 & 0.1\end{bmatrix},\ b^{(1)} = \begin{bmatrix}0.1\\-0.3\end{bmatrix},\ W^{(2)} = \begin{bmatrix}0.6 & -0.5\end{bmatrix},\ b^{(2)} = 0.2`)}, sigmoid everywhere.</p>
    <div class="fbox">${T(R`z^{(1)} = \begin{bmatrix}0.2 & -0.4\\0.7 & 0.1\end{bmatrix}\begin{bmatrix}0.5\\1.0\end{bmatrix} + \begin{bmatrix}0.1\\-0.3\end{bmatrix} = \begin{bmatrix}0.1 - 0.4\\0.35 + 0.1\end{bmatrix} + \begin{bmatrix}0.1\\-0.3\end{bmatrix} = \begin{bmatrix}-0.2\\0.15\end{bmatrix}`)}</div>
    <div class="fbox">${T(R`h = \sigma(z^{(1)}) = \begin{bmatrix}\sigma(-0.2)\\ \sigma(0.15)\end{bmatrix} = \begin{bmatrix}0.4502\\0.5374\end{bmatrix},\qquad z^{(2)} = \begin{bmatrix}0.6 & -0.5\end{bmatrix}\begin{bmatrix}0.4502\\0.5374\end{bmatrix} + 0.2 = 0.2014,\qquad \hat y = \sigma(0.2014) = 0.5502`)}</div>
    <table class="t"><tr><th>Step</th><th>Shape check</th><th>Result</th></tr><tr><td>Hidden sums</td><td>(2 × 2)(2 × 1) + (2 × 1) = (2 × 1)</td><td>(−0.2, 0.15)</td></tr><tr><td>Hidden outputs</td><td>σ on each entry: (2 × 1)</td><td>(0.4502, 0.5374)</td></tr><tr><td>Output sum</td><td>(1 × 2)(2 × 1) + (1 × 1) = (1 × 1)</td><td>0.2014</td></tr><tr><td>Output</td><td>(1 × 1)</td><td><b>0.5502</b></td></tr></table>
    <div class="remember"><b>Exam layout:</b> write the matrix product, then the numbers inside each row, then the bias, then σ of each entry with 4 decimals. Write the <b>shape check</b> once per layer: it catches transposed matrices before they cost marks.</div>`,
    tb: `
    <p>Kuduthirukku: ${T(R`x = \begin{bmatrix}0.5\\1.0\end{bmatrix},\ W^{(1)} = \begin{bmatrix}0.2 & -0.4\\0.7 & 0.1\end{bmatrix},\ b^{(1)} = \begin{bmatrix}0.1\\-0.3\end{bmatrix},\ W^{(2)} = \begin{bmatrix}0.6 & -0.5\end{bmatrix},\ b^{(2)} = 0.2`)}, ellaa idathulayum sigmoid.</p>
    <div class="fbox">${T(R`z^{(1)} = \begin{bmatrix}0.2 & -0.4\\0.7 & 0.1\end{bmatrix}\begin{bmatrix}0.5\\1.0\end{bmatrix} + \begin{bmatrix}0.1\\-0.3\end{bmatrix} = \begin{bmatrix}0.1 - 0.4\\0.35 + 0.1\end{bmatrix} + \begin{bmatrix}0.1\\-0.3\end{bmatrix} = \begin{bmatrix}-0.2\\0.15\end{bmatrix}`)}</div>
    <div class="fbox">${T(R`h = \sigma(z^{(1)}) = \begin{bmatrix}\sigma(-0.2)\\ \sigma(0.15)\end{bmatrix} = \begin{bmatrix}0.4502\\0.5374\end{bmatrix},\qquad z^{(2)} = \begin{bmatrix}0.6 & -0.5\end{bmatrix}\begin{bmatrix}0.4502\\0.5374\end{bmatrix} + 0.2 = 0.2014,\qquad \hat y = \sigma(0.2014) = 0.5502`)}</div>
    <table class="t"><tr><th>Step</th><th>Shape check</th><th>Result</th></tr><tr><td>Hidden sums</td><td>(2 × 2)(2 × 1) + (2 × 1) = (2 × 1)</td><td>(−0.2, 0.15)</td></tr><tr><td>Hidden outputs</td><td>ovvoru entry-kkum σ: (2 × 1)</td><td>(0.4502, 0.5374)</td></tr><tr><td>Output sum</td><td>(1 × 2)(2 × 1) + (1 × 1) = (1 × 1)</td><td>0.2014</td></tr><tr><td>Output</td><td>(1 × 1)</td><td><b>0.5502</b></td></tr></table>
    <div class="remember"><b>Exam layout:</b> matrix product ezhudhunga, appuram ovvoru row-kulla numbers, appuram bias, appuram ovvoru entry-kkum σ, 4 decimals-la. Layer-ku oru thadava <b>shape check</b> ezhudhunga: transpose aana matrix marks poradhukku munnaadiye pidipadum.</div>`,
    derive: { title: 'Sigmoid values by hand (calculator steps)', steps: [
      ['Sigmoid needs e to the power minus z.', R`\sigma(z) = \frac{1}{1 + e^{-z}}`],
      ['For z = −0.2: e^{0.2} = 1.2214.', R`\sigma(-0.2) = \frac{1}{1 + 1.2214} = \frac{1}{2.2214} = 0.4502`],
      ['For z = 0.15: e^{−0.15} = 0.8607.', R`\sigma(0.15) = \frac{1}{1.8607} = 0.5374`],
      ['For z = 0.2014: e^{−0.2014} = 0.8176.', R`\sigma(0.2014) = \frac{1}{1.8176} = 0.5502`],
      ['Check with symmetry: σ(−z) = 1 − σ(z).', R`\sigma(-0.2) = 1 - \sigma(0.2) = 1 - 0.5498 = 0.4502`]],
      tg: { title: 'Sigmoid values kaila (calculator steps)', steps: [
        'Sigmoid-ku e power minus z venum.',
        'z = −0.2-ku: e^{0.2} = 1.2214.',
        'z = 0.15-ku: e^{−0.15} = 0.8607.',
        'z = 0.2014-ku: e^{−0.2014} = 0.8176.',
        'Symmetry vechu check: σ(−z) = 1 − σ(z).'] } },
    help: { say: 'Each row of W times x gives one weighted sum. Add the bias, apply σ, and the hidden vector becomes the input of the next layer.',
      steps: [['Row 1 of W⁽¹⁾ · x.', R`0.2 \times 0.5 + (-0.4) \times 1.0 = -0.3`], ['Row 2 of W⁽¹⁾ · x.', R`0.7 \times 0.5 + 0.1 \times 1.0 = 0.45`], ['Add b⁽¹⁾.', R`(-0.3 + 0.1,\ 0.45 - 0.3) = (-0.2,\ 0.15)`], ['Sigmoid.', R`(0.4502,\ 0.5374)`], ['Output layer.', R`0.6 \times 0.4502 - 0.5 \times 0.5374 + 0.2 = 0.2014 \Rightarrow \hat y = 0.5502`]],
      answer: 'z⁽¹⁾ = (−0.2, 0.15), h = (0.4502, 0.5374), z⁽²⁾ = 0.2014, ŷ = 0.5502.',
      tg: { say: 'W-oda ovvoru row × x oru weighted sum kudukkum. Bias add panni, σ apply panna hidden vector adutha layer-ku input aagum.',
        steps: ['W⁽¹⁾ row 1 · x.', 'W⁽¹⁾ row 2 · x.', 'b⁽¹⁾ add.', 'Sigmoid.', 'Output layer.'],
        answer: 'z⁽¹⁾ = (−0.2, 0.15), h = (0.4502, 0.5374), z⁽²⁾ = 0.2014, ŷ = 0.5502.' } },
    check: { q: 'Same weights, but the input changes to <b>x = (1, 1)</b>. What is the weighted sum z₁ of hidden neuron 1?', opts: ['−0.1', '0.3', '−0.2'], ans: 0,
      why: 'z₁ = 0.2 × 1 + (−0.4) × 1 + 0.1 = 0.2 − 0.4 + 0.1 = −0.1.', hint: 'Row 1 of W⁽¹⁾ is (0.2, −0.4) and b₁ = 0.1.',
      tg: { q: 'Adhe weights, aana input <b>x = (1, 1)</b>-aa maarudhu. Hidden neuron 1-oda weighted sum z₁ enna?', why: 'z₁ = 0.2 × 1 + (−0.4) × 1 + 0.1 = 0.2 − 0.4 + 0.1 = −0.1.', hint: 'W⁽¹⁾ row 1 = (0.2, −0.4), b₁ = 0.1.' } } },

  { k: 'Theory', t: 'Why hidden layers? XOR cannot be done by one neuron', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:220px">${xorPlane(false)}</div><div>
    <table class="t mini"><tr><th>x₁</th><th>x₂</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>
    <p>XOR is 1 when <b>exactly one</b> input is 1. The two green points sit on one diagonal and the two red points on the other: <b>no single straight line</b> puts the greens on one side and the reds on the other. XOR is <b>not linearly separable</b>.</p></div></div>
    <p>A single threshold neuron outputs 1 when ${T(R`w_1 x_1 + w_2 x_2 + b > 0`)}: its boundary is one straight line. So a single-layer network (Minsky and Papert, 1969) cannot compute XOR — the proof is in the derivation below.</p>
    <div class="remember"><b>The way out:</b> add a <b>hidden layer</b> with a <b>nonlinear</b> activation. The hidden neurons draw two lines, and the output neuron combines the two half-planes. (A hidden layer with a <b>linear</b> activation does not help: two linear layers collapse into one, see the mistakes slide.)</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:220px">${xorPlane(false)}</div><div>
    <table class="t mini"><tr><th>x₁</th><th>x₂</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>
    <p><b>Sariyaa oru</b> input mattum 1-aa irundhaa XOR = 1. Rendu green points oru diagonal-la, rendu red points innoru diagonal-la: greens oru pakkam, reds innoru pakkam vara maadhiri <b>oru straight line-um</b> illa. XOR <b>linearly separable illa</b>.</p></div></div>
    <p>Oru threshold neuron ${T(R`w_1 x_1 + w_2 x_2 + b > 0`)}-na 1 kudukkum: adhoda boundary oru straight line. So single-layer network (Minsky, Papert, 1969) XOR panna mudiyaadhu — proof keezha derivation-la.</p>
    <div class="remember"><b>Vazhi:</b> <b>nonlinear</b> activation-oda oru <b>hidden layer</b> serunga. Hidden neurons rendu lines podum, output neuron rendu half-planes-ayum serkkum. (<b>Linear</b> activation hidden layer udhavaadhu: rendu linear layers onnaa collapse aagidum, mistakes slide paarunga.)</div>`,
    derive: { title: 'Proof: no single neuron computes XOR', steps: [
      ['Suppose one neuron does it: output 1 exactly when w₁x₁ + w₂x₂ + b > 0. Input (0, 0) must give 0:', R`b \le 0`],
      ['Inputs (1, 0) and (0, 1) must give 1:', R`w_1 + b > 0,\qquad w_2 + b > 0`],
      ['Input (1, 1) must give 0:', R`w_1 + w_2 + b \le 0`],
      ['Add the two inequalities of step 2:', R`w_1 + w_2 + 2b > 0 \;\Rightarrow\; w_1 + w_2 + b > -b \ge 0`],
      ['This says w₁ + w₂ + b > 0, but step 3 says ≤ 0. Contradiction: no such w₁, w₂, b exist.', R`\Rightarrow\ \text{XOR is not linearly separable}`]],
      tg: { title: 'Proof: endha oru neuron-um XOR panna mudiyaadhu', steps: [
        'Oru neuron pannudhu nu vechukkalaam: w₁x₁ + w₂x₂ + b > 0-na mattum output 1. Input (0, 0) 0 kudukkanum:',
        'Inputs (1, 0), (0, 1) 1 kudukkanum:',
        'Input (1, 1) 0 kudukkanum:',
        'Step 2-oda rendu inequalities-ayum add pannunga:',
        'Idhu w₁ + w₂ + b > 0 nu solludhu, aana step 3 ≤ 0 nu solludhu. Contradiction: appadi w₁, w₂, b illa.'] } },
    help: { say: 'One neuron is one straight line. XOR needs the two diagonal corners in different classes, and the four inequalities for the four inputs cannot all be true together.',
      words: [['Linearly separable', L2s('the two classes can be split by one straight line (plane)', 'rendu classes-a oru straight line (plane)-aal pirikka mudiyum')], ['Threshold neuron', L2s('outputs 1 if its weighted sum is above 0, else 0', 'weighted sum 0-ku mela-na 1, illa-na 0')]],
      steps: [['Try w₁ = w₂ = 1, b = −0.5 (an OR neuron).', R`(1,1): 1 + 1 - 0.5 = 1.5 > 0 \Rightarrow 1 \ne 0`], ['Try w₁ = w₂ = 1, b = −1.5 (an AND neuron).', R`(0,1): 1 - 1.5 = -0.5 \le 0 \Rightarrow 0 \ne 1`], ['Any line gets at least one corner wrong; the best is 3 of 4.', R`\max \text{correct} = 3`], ['The proof shows it for every choice of w₁, w₂, b.', R`b \le 0,\ w_1 + b > 0,\ w_2 + b > 0 \Rightarrow w_1 + w_2 + b > 0`]],
      answer: 'XOR is not linearly separable, so a hidden layer is needed.',
      tg: { say: 'Oru neuron = oru straight line. XOR-ku rendu diagonal corners vera vera classes-la irukkanum; naalu inputs-oda naalu inequalities-um serndhu true aaga mudiyaadhu.',
        steps: ['w₁ = w₂ = 1, b = −0.5 try (OR neuron).', 'w₁ = w₂ = 1, b = −1.5 try (AND neuron).', 'Endha line-um kammiyaa oru corner-a thappaa sollum; best 4-la 3.', 'Proof idha ella w₁, w₂, b-kkum kaattudhu.'],
        answer: 'XOR linearly separable illa, so hidden layer venum.' } },
    check: { q: 'What is the <b>most</b> number of the 4 XOR rows a single threshold neuron can get right?', opts: ['3', '4', '2'], ans: 0,
      why: 'An OR neuron gets (0,0), (0,1), (1,0) right and only (1,1) wrong: 3 of 4. The proof shows 4 of 4 is impossible.', hint: 'Try the OR neuron: which row does it get wrong?',
      tg: { q: 'Oru threshold neuron XOR-oda 4 rows-la <b>maximum</b> evlo sariyaa sollum?', why: 'OR neuron (0,0), (0,1), (1,0) sari, (1,1) mattum thappu: 4-la 3. 4-la 4 impossible nu proof kaattudhu.', hint: 'OR neuron try pannunga: endha row thappu?' } } },

  { k: 'Worked example', t: 'XOR solved by a 2-2-1 network: OR and NAND, then AND', b: `
    <p>${L2s('Hidden neuron 1 = <b>OR</b> (weights 1, 1, bias −0.5), hidden neuron 2 = <b>NAND</b> (weights −1, −1, bias 1.5), output = <b>AND</b> of the two (weights 1, 1, bias −1.5). Step activation: 1 if z &gt; 0, else 0. XOR = "at least one" AND "not both".', 'Hidden neuron 1 = <b>OR</b> (weights 1, 1, bias −0.5), hidden neuron 2 = <b>NAND</b> (weights −1, −1, bias 1.5), output = rendaiyum serkkura <b>AND</b> (weights 1, 1, bias −1.5). Step activation: z &gt; 0-na 1, illa-na 0. XOR = "kammiyaa onnu" AND "rendum illa".')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: the four inputs go through the network one by one, and the truth table fills up. The last step shows the two lines drawn by the hidden neurons.', '<b>Play</b> illa <b>Next step</b> press pannunga: naalu inputs-um oru oru-aa network-la pogum, truth table fill aagum. Kadaisi step hidden neurons podura rendu lines-a kaattum.')}</p>
    <div class="anim" data-anim="xor"></div>`,
    help: { say: 'OR is 1 for three corners, NAND is 1 for three corners; only (0,1) and (1,0) are in both. The output neuron fires only when both hidden neurons fire.',
      formula: [[R`\text{XOR}(x_1, x_2) = \text{AND}\big(\text{OR}(x_1, x_2),\ \text{NAND}(x_1, x_2)\big)`, L2s('the logic behind the network', 'network-oda pinnaal irukura logic')]],
      steps: [['(0, 0): OR sum −0.5 → 0; NAND sum 1.5 → 1; AND sum 0 + 1 − 1.5 = −0.5 → 0.', R`y = 0`], ['(0, 1): OR 0.5 → 1; NAND 0.5 → 1; AND 1 + 1 − 1.5 = 0.5 → 1.', R`y = 1`], ['(1, 0): same as (0, 1).', R`y = 1`], ['(1, 1): OR 1.5 → 1; NAND −0.5 → 0; AND 1 + 0 − 1.5 = −0.5 → 0.', R`y = 0`], ['All four rows match XOR.', R`(0, 1, 1, 0)`]],
      answer: 'The 2-2-1 network outputs 0, 1, 1, 0: exactly XOR. It has 9 parameters.',
      tg: { say: 'OR moonu corners-ku 1, NAND moonu corners-ku 1; (0,1), (1,0) mattum rendulayum irukku. Rendu hidden neurons-um fire aanaa mattum output neuron fire aagum.',
        steps: ['(0, 0): OR sum −0.5 → 0; NAND sum 1.5 → 1; AND sum 0 + 1 − 1.5 = −0.5 → 0.', '(0, 1): OR 0.5 → 1; NAND 0.5 → 1; AND 1 + 1 − 1.5 = 0.5 → 1.', '(1, 0): (0, 1) maadhiriye.', '(1, 1): OR 1.5 → 1; NAND −0.5 → 0; AND 1 + 0 − 1.5 = −0.5 → 0.', 'Naalu rows-um XOR-oda match.'],
        answer: '2-2-1 network 0, 1, 1, 0 kudukkum: sariyaa XOR. Adhula 9 parameters.' } },
    check: { q: 'For input (1, 1), what are the two hidden outputs (OR, NAND)?', opts: ['(1, 0)', '(1, 1)', '(0, 1)'], ans: 0,
      why: 'OR: 1 + 1 − 0.5 = 1.5 > 0 → 1. NAND: −1 − 1 + 1.5 = −0.5 ≤ 0 → 0. Then AND: 1 + 0 − 1.5 < 0 → 0, as XOR needs.', hint: 'Compute both weighted sums and compare with 0.',
      tg: { q: 'Input (1, 1)-ku rendu hidden outputs (OR, NAND) enna?', why: 'OR: 1 + 1 − 0.5 = 1.5 > 0 → 1. NAND: −1 − 1 + 1.5 = −0.5 ≤ 0 → 0. Appuram AND: 1 + 0 − 1.5 < 0 → 0, XOR-ku venum maadhiri.', hint: 'Rendu weighted sums-um kandupidichu 0-oda compare pannunga.' } } },

  { k: 'Theory', t: 'Universal approximation, and depth vs width', b: `
    <div class="fbox"><b>Universal approximation theorem</b> (Cybenko 1989, Hornik 1991): a feed-forward network with <b>one hidden layer</b> of enough neurons with a non-linear, sigmoid-like activation can approximate <b>any continuous function</b> on a closed, bounded region as closely as we like: ${T(R`\left| f(x) - \sum_{j=1}^{N} v_j\, \sigma(w_j^{\top} x + b_j) \right| < \varepsilon`)}.</div>
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px">${BUMP_SVG}</div><div><p><b>Intuition:</b> two sigmoid neurons with steep slopes, one switched on at 0.3 and one at 0.7, subtracted, make a <b>bump</b> (green). Many bumps of different heights and places, added, can trace any smooth curve — like drawing a curve with bars of a bar chart.</p><p class="stepinfo">It says such a network <b>exists</b>; it does not say how many neurons, or that training will find the weights.</p></div></div>
    <table class="t"><tr><th></th><th>Wide and shallow: 10-50-1</th><th>Deep and narrow: 10-10-10-10-1</th></tr>
      <tr><td>Parameters</td><td>11 × 50 + 51 × 1 = <b>601</b></td><td>3 × (11 × 10) + 11 × 1 = <b>341</b></td></tr>
      <tr><td>Strength</td><td>Simple, easy to train; enough in theory (UAT)</td><td>Builds features of features (edges → shapes → digits); often fewer parameters for the same job</td></tr>
      <tr><td>Weakness</td><td>May need a huge width for complex functions</td><td>Harder to train (vanishing gradients, Topic 47)</td></tr></table>`,
    tb: `
    <div class="fbox"><b>Universal approximation theorem</b> (Cybenko 1989, Hornik 1991): non-linear, sigmoid maadhiri activation-oda podhumaana neurons irukura <b>oru hidden layer</b> feed-forward network, closed, bounded region-la <b>endha continuous function</b>-ayum naama virumbura alavu nerukkamaa approximate pannum: ${T(R`\left| f(x) - \sum_{j=1}^{N} v_j\, \sigma(w_j^{\top} x + b_j) \right| < \varepsilon`)}.</div>
    <div class="pickrow" style="align-items:flex-start"><div style="min-width:260px">${BUMP_SVG}</div><div><p><b>Intuition:</b> steep slope irukura rendu sigmoid neurons, onnu 0.3-la on, innonnu 0.7-la on, subtract panna oru <b>bump</b> (green) varum. Vera vera height, idam irukura niraiya bumps-a add panna endha smooth curve-ayum varaiyalaam — bar chart bars vechu curve varaiyura maadhiri.</p><p class="stepinfo">Appadi oru network <b>irukku</b> nu dhaan sollum; evlo neurons nu-um, training andha weights-a kandupidikkum nu-um sollaadhu.</p></div></div>
    <table class="t"><tr><th></th><th>Wide, shallow: 10-50-1</th><th>Deep, narrow: 10-10-10-10-1</th></tr>
      <tr><td>Parameters</td><td>11 × 50 + 51 × 1 = <b>601</b></td><td>3 × (11 × 10) + 11 × 1 = <b>341</b></td></tr>
      <tr><td>Balam</td><td>Simple, train panna easy; theory-la podhum (UAT)</td><td>Features-oda features kattum (edges → shapes → digits); adhe velaikku perumbaalum kammi parameters</td></tr>
      <tr><td>Balaveenam</td><td>Complex functions-ku romba periya width venum</td><td>Train panna kashtam (vanishing gradients, Topic 47)</td></tr></table>`,
    help: { say: 'The theorem promises that one wide enough hidden layer can fit any continuous function; depth is a way of doing it with fewer neurons, by reusing features.',
      words: [['Depth', L2s('number of layers with weights', 'weights irukura layers ennikkai')], ['Width', L2s('number of neurons in a layer', 'oru layer-la neurons ennikkai')], ['Approximate', L2s('get within a small error ε everywhere on the region', 'region muzhukka chinna error ε-kkulla varradhu')]],
      steps: [['Bump at x = 0.5 from two steep sigmoids.', R`\sigma(20 \cdot 0.2) - \sigma(20 \cdot (-0.2)) = 0.9820 - 0.0180 = 0.9640`], ['Far from the bump (x = 0).', R`\sigma(-6) - \sigma(-14) = 0.0025`], ['Wide net 10-50-1.', R`(10 + 1) \times 50 + (50 + 1) \times 1 = 550 + 51 = 601`], ['Deep net 10-10-10-10-1.', R`3 \times (10 + 1) \times 10 + (10 + 1) \times 1 = 330 + 11 = 341`]],
      answer: 'Bump height 0.964 at x = 0.5; wide 601 vs deep 341 parameters.',
      tg: { say: 'Podhumaana wide oru hidden layer endha continuous function-ayum fit pannum nu theorem promise pannudhu; depth = features-a thirumba use panni kammi neurons-la adhe pannura vazhi.',
        steps: ['Rendu steep sigmoids-la irundhu x = 0.5-la bump.', 'Bump-ku dhooram (x = 0).', 'Wide net 10-50-1.', 'Deep net 10-10-10-10-1.'],
        answer: 'x = 0.5-la bump height 0.964; wide 601 vs deep 341 parameters.' } },
    check: { q: 'What does the universal approximation theorem <b>not</b> tell us?', opts: [['How many hidden neurons are needed and how to find the weights', 'Evlo hidden neurons venum, weights-a epdi kandupidikkuradhu'], ['That one hidden layer is enough in principle', 'Principle-la oru hidden layer podhum'], ['That the activation must be non-linear', 'Activation non-linear-aa irukkanum']], ans: 0,
      why: 'It is an existence result: some one-hidden-layer network can approximate the function. It gives no size and no training method; that is why we still choose topologies and train carefully.', hint: '"There exists a network" is different from "here is the network".',
      tg: { q: 'Universal approximation theorem enna <b>sollaadhu</b>?', why: 'Idhu oru existence result: edho oru one-hidden-layer network function-a approximate pannum. Size-um sollaadhu, training method-um sollaadhu; adhanaala dhaan innum topology choose panni kavanamaa train pannrom.', hint: '"Oru network irukku" vera, "idho andha network" vera.' } } },

  { k: 'Choosing a topology', t: 'How many hidden layers and hidden units?', b: `
    <p class="big">The inputs and outputs are fixed by the problem (784 pixels in, 10 digits out). The <b>hidden part</b> is our choice.</p>
    <table class="t"><tr><th>Rule of thumb</th><th>For 10 inputs, 2 outputs</th></tr>
      <tr><td>Start with <b>one</b> hidden layer; add a second only if one is not enough</td><td>10-h-2</td></tr>
      <tr><td>Hidden units between the input size and the output size</td><td>2 ≤ h ≤ 10</td></tr>
      <tr><td>About 2/3 of the input size plus the output size</td><td>2/3 × 10 + 2 ≈ 8.7 → 9</td></tr>
      <tr><td>Fewer than twice the input size</td><td>h &lt; 20</td></tr>
      <tr><td>Data check: aim for <b>about 10 training examples per parameter</b> (a rough guide)</td><td>10-9-2 has (11 × 9) + (10 × 2) = 119 parameters → about 1,190 examples</td></tr></table>
    <div class="pickrow"><div class="zverdict z-bad">❌ <b>Too few</b> hidden units: the network cannot bend enough (XOR with 1 hidden unit fails): <b>underfitting</b>.</div><div class="zverdict z-mid">⚠ <b>Too many</b> for the data: it memorises the training examples, noise included: <b>overfitting</b>.</div></div>
    <div class="remember">These rules only give a <b>starting point</b>. The real answer comes from experiments: try a few sizes and keep the one with the best accuracy on <b>validation data</b> (data not used for training). Modern practice often uses a bigger network plus regularisation and early stopping. Topic 43 (MLP architecture) and Topic 48 (Generalisation) return to this.</div>`,
    tb: `
    <p class="big">Inputs, outputs problem-aal fix aagidum (784 pixels ulla, 10 digits veliya). <b>Hidden part</b> dhaan namma choice.</p>
    <table class="t"><tr><th>Rule of thumb</th><th>10 inputs, 2 outputs-ku</th></tr>
      <tr><td><b>Oru</b> hidden layer-la start pannunga; adhu podhalai-na mattum rendaavadhu serunga</td><td>10-h-2</td></tr>
      <tr><td>Hidden units input size-kkum output size-kkum naduvula</td><td>2 ≤ h ≤ 10</td></tr>
      <tr><td>Kittatthatta input size-oda 2/3 + output size</td><td>2/3 × 10 + 2 ≈ 8.7 → 9</td></tr>
      <tr><td>Input size-oda rendu madangu-ku kammi</td><td>h &lt; 20</td></tr>
      <tr><td>Data check: <b>parameter-ku kittatthatta 10 training examples</b> (rough guide)</td><td>10-9-2-ku (11 × 9) + (10 × 2) = 119 parameters → kittatthatta 1,190 examples</td></tr></table>
    <div class="pickrow"><div class="zverdict z-bad">❌ <b>Romba kammi</b> hidden units: network podhumaana alavu valaiyaadhu (1 hidden unit-oda XOR fail): <b>underfitting</b>.</div><div class="zverdict z-mid">⚠ Data-ku <b>romba adhigam</b>: training examples-a noise-oda serthu manapaadam pannidum: <b>overfitting</b>.</div></div>
    <div class="remember">Indha rules <b>starting point</b> mattum dhaan. Unmaiyaana answer experiments-la varum: konja sizes try panni, <b>validation data</b>-la (training-ku use pannaadha data) best accuracy kudukkuradha vechukkonga. Ippo perumbaalum periya network + regularisation + early stopping use pannuvaanga. Topic 43 (MLP architecture), Topic 48 (Generalisation) idha thirumba paakkum.</div>`,
    help: { say: 'Pick a small hidden layer from the rules, count its parameters, compare with the number of training examples, then try a few sizes around it and keep the best on validation data.',
      steps: [['Rule "2/3 of inputs + outputs" for 10 inputs, 2 outputs.', R`\tfrac23 \times 10 + 2 = 8.67 \approx 9`], ['Parameters of 10-9-2.', R`(10 + 1) \times 9 + (9 + 1) \times 2 = 99 + 20 = 119`], ['Examples needed by the 10-per-parameter guide.', R`10 \times 119 = 1190`], ['With only 500 examples: examples per parameter.', R`500 / 119 = 4.2 \Rightarrow \text{careful: use fewer units or regularise}`]],
      answer: 'Start with about 9 hidden units (119 parameters); that wants roughly 1,190 examples.',
      tg: { say: 'Rules-la irundhu oru chinna hidden layer edunga, adhoda parameters count panni, training examples ennikkai-oda compare pannunga, appuram adha suthi konja sizes try panni validation data-la best-a vechukkonga.',
        steps: ['10 inputs, 2 outputs-ku "inputs-oda 2/3 + outputs" rule.', '10-9-2-oda parameters.', '10-per-parameter guide-padi venum examples.', '500 examples mattum irundhaa: parameter-ku examples.'],
        answer: 'Kittatthatta 9 hidden units-la start (119 parameters); adhukku kittatthatta 1,190 examples venum.' } },
    check: { q: 'You have <b>300 training examples</b> and your network has <b>2,000 parameters</b>. What is the main risk?', opts: [['Overfitting: it can memorise the 300 examples', 'Overfitting: 300 examples-ayum manapaadam pannidum'], ['Underfitting: it is too small', 'Underfitting: romba chinnadhu'], ['No risk: more parameters are always better', 'Risk illa: adhiga parameters eppovum nalladhu']], ans: 0,
      why: 'There are far more adjustable numbers than examples (0.15 examples per parameter), so the network can fit the training set perfectly, noise included, and do badly on new data.', hint: 'Compare examples per parameter with the guide of about 10.',
      tg: { q: 'Ungakitta <b>300 training examples</b>, network-la <b>2,000 parameters</b>. Main risk enna?', why: 'Examples-a vida romba adhiga adjust panna mudiyura numbers (parameter-ku 0.15 examples), so network training set-a noise-oda serthu perfect-aa fit panni, pudhu data-la mosamaa pannum.', hint: 'Parameter-ku examples-a kittatthatta 10 guide-oda compare pannunga.' } } },

  { k: 'Learning paradigms', t: 'Supervised, unsupervised and reinforcement learning', b: `
    <table class="t"><tr><th>Paradigm</th><th>What the network is given</th><th>How weights change</th><th>Typical topology</th><th>Example</th></tr>
      <tr><td><b>Supervised</b></td><td>Inputs <b>with</b> the correct answers (labels)</td><td>Error = target − output drives the change (perceptron rule, backpropagation)</td><td>Feed-forward: perceptron, MLP</td><td>PIN-code digits with their true labels</td></tr>
      <tr><td><b>Unsupervised</b></td><td>Inputs only, <b>no</b> labels</td><td>Find structure: Hebbian ("fire together, wire together"), competition (winner learns)</td><td>Hopfield, Kohonen SOM, competitive layers</td><td>Grouping customers by buying habits</td></tr>
      <tr><td><b>Reinforcement</b></td><td>Only a <b>reward</b> (good / bad), often late</td><td>Actions that lead to more reward become more likely</td><td>Any network as the "policy" or "value" function</td><td>A game-playing agent; a robot learning to walk</td></tr></table>
    <div class="remember">The topology and the paradigm go together: <b>labels + feed-forward</b> (Topics 38 – 46), <b>no labels + recurrent / competitive</b> (Topic 39 Hebbian, Hopfield, SOM). In all three, "learning" means changing the weights — the topology stays fixed.</div>`,
    tb: `
    <table class="t"><tr><th>Paradigm</th><th>Network-ku enna kudukkurom</th><th>Weights epdi maarum</th><th>Typical topology</th><th>Example</th></tr>
      <tr><td><b>Supervised</b></td><td>Inputs, kooda sariyaana answers (labels)</td><td>Error = target − output change-a drive pannum (perceptron rule, backpropagation)</td><td>Feed-forward: perceptron, MLP</td><td>Unmaiyaana labels-oda PIN-code digits</td></tr>
      <tr><td><b>Unsupervised</b></td><td>Inputs mattum, labels <b>illa</b></td><td>Structure kandupidi: Hebbian ("serndhu fire aanaa serndhu wire aagum"), competition (winner learn pannum)</td><td>Hopfield, Kohonen SOM, competitive layers</td><td>Vaangura pazhakkam-padi customers-a group panradhu</td></tr>
      <tr><td><b>Reinforcement</b></td><td><b>Reward</b> mattum (nalladhu / mosam), perumbaalum late-aa</td><td>Adhiga reward kudukkura actions adhiga chance aagum</td><td>Endha network-um "policy" illa "value" function-aa</td><td>Game vilayaadura agent; nadakka kathukkura robot</td></tr></table>
    <div class="remember">Topology-um paradigm-um serndhu pogum: <b>labels + feed-forward</b> (Topics 38 – 46), <b>labels illa + recurrent / competitive</b> (Topic 39 Hebbian, Hopfield, SOM). Moonulayum "learning" na weights-a maatthuradhu — topology fix-aave irukkum.</div>`,
    help: { say: 'Ask: does the data come with answers? Yes → supervised. No answers at all → unsupervised. Only a score after acting → reinforcement.',
      steps: [['Supervised error for one example with target 1 and output 0.5502.', R`e = t - \hat y = 1 - 0.5502 = 0.4498`], ['Unsupervised (SOM): winner = closest weight vector, e.g. x = (0.2, 0.9), w₁ = (0, 1), w₂ = (1, 0).', R`\lVert x - w_1 \rVert^2 = 0.04 + 0.01 = 0.05,\quad \lVert x - w_2 \rVert^2 = 0.64 + 0.81 = 1.45`], ['Winner.', R`j^* = 1`], ['Reinforcement: only a reward r (e.g. +1 for a win), no correct action given.', R`r \in \{-1, 0, +1\}`]],
      answer: 'Supervised uses the error 0.4498; the SOM winner is neuron 1; reinforcement only sees r.',
      tg: { say: 'Kelunga: data answers-oda varudhaa? Aam → supervised. Answers illave illa → unsupervised. Act panna appuram oru score mattum → reinforcement.',
        steps: ['Target 1, output 0.5502 irukura oru example-ku supervised error.', 'Unsupervised (SOM): winner = pakkathula irukura weight vector, e.g. x = (0.2, 0.9), w₁ = (0, 1), w₂ = (1, 0).', 'Winner.', 'Reinforcement: reward r mattum (win-ku +1 maadhiri), sariyaana action kudukkala.'],
        answer: 'Supervised error 0.4498 use pannum; SOM winner neuron 1; reinforcement r-a mattum paakkum.' } },
    check: { q: 'A chess program learns only from <b>win / lose</b> at the end of each game. Which paradigm is this?', opts: ['Reinforcement learning', 'Supervised learning', 'Unsupervised learning'], ans: 0,
      why: 'Nobody tells it the correct move for each position (that would be supervised); it only gets a reward at the end and must work out which moves led to it.', hint: 'Is a correct answer given for every input, or only a reward?',
      tg: { q: 'Oru chess program ovvoru game kadaisila <b>win / lose</b>-la irundhu mattum learn pannudhu. Idhu endha paradigm?', why: 'Ovvoru position-kkum sariyaana move-a yaarum sollala (adhu supervised); kadaisila reward mattum kidaikkum, endha moves adhukku kaaranam nu adhuve kandupidikkanum.', hint: 'Ovvoru input-kkum sariyaana answer kudukkuraangalaa, illa reward mattumaa?' } } },

  { k: 'Common mistakes', t: 'Mistakes students make with topologies and shapes', b: `
    <table class="t"><tr><th>You write / do</th><th>What goes wrong</th><th>Fix</th></tr>
    <tr><td>W of shape (n<sub>in</sub> × n<sub>out</sub>) with <code>W @ x</code></td><td>NumPy: <b>ValueError: matmul … mismatch in its core dimension</b>; or, for a square W, silently wrong numbers</td><td>W is (n<sub>out</sub> × n<sub>in</sub>) for <code>W @ x</code>; or use <code>x @ W</code> with the transposed convention</td></tr>
    <tr><td>Counting parameters without biases</td><td>784-128-10 → 1,01,632 instead of 1,01,770</td><td>(n<sub>in</sub> + 1) × n<sub>out</sub> per layer</td></tr>
    <tr><td>Giving the input layer biases or weights</td><td>Count too big; input nodes do not compute</td><td>Biases only for hidden and output neurons</td></tr>
    <tr><td><code>W * x</code> instead of <code>W @ x</code></td><td>Element-wise product with broadcasting: a matrix comes out, not the weighted sums</td><td><code>@</code> or <code>np.dot</code></td></tr>
    <tr><td>Hidden layers with <b>no</b> (linear) activation</td><td>${T(R`W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = (W^{(2)}W^{(1)})x + (W^{(2)}b^{(1)} + b^{(2)})`)}: the deep network collapses to one layer; XOR is still impossible</td><td>Put a non-linear activation (sigmoid, tanh, ReLU) after every hidden layer</td></tr>
    <tr><td><code>math.exp(z)</code> on an array</td><td><b>TypeError: only … arrays can be converted to Python scalars</b></td><td><code>np.exp(z)</code></td></tr>
    <tr><td>"A 4-3-2 network has 3 layers" without saying what you count</td><td>Ambiguous answer; examiners use both conventions</td><td>Say "one hidden layer" or "two layers of weights"</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>(n<sub>in</sub> × n<sub>out</sub>) shape W-oda <code>W @ x</code></td><td>NumPy: <b>ValueError: matmul … mismatch in its core dimension</b>; illa square W-na, satham illaama thappaana numbers</td><td><code>W @ x</code>-ku W = (n<sub>out</sub> × n<sub>in</sub>); illa transposed convention-oda <code>x @ W</code></td></tr>
    <tr><td>Biases illaama parameters count</td><td>784-128-10 → 1,01,770-ku badhila 1,01,632</td><td>Layer-ku (n<sub>in</sub> + 1) × n<sub>out</sub></td></tr>
    <tr><td>Input layer-ku biases illa weights kudukkuradhu</td><td>Count romba periyadhu; input nodes calculate pannaadhu</td><td>Hidden, output neurons-ku mattum biases</td></tr>
    <tr><td><code>W @ x</code>-ku badhila <code>W * x</code></td><td>Broadcasting-oda element-wise product: weighted sums illa, oru matrix varum</td><td><code>@</code> illa <code>np.dot</code></td></tr>
    <tr><td>Activation <b>illaadha</b> (linear) hidden layers</td><td>${T(R`W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = (W^{(2)}W^{(1)})x + (W^{(2)}b^{(1)} + b^{(2)})`)}: deep network oru layer-aa collapse aagum; XOR innum impossible</td><td>Ovvoru hidden layer-kkum appuram non-linear activation (sigmoid, tanh, ReLU)</td></tr>
    <tr><td>Array-la <code>math.exp(z)</code></td><td><b>TypeError: only … arrays can be converted to Python scalars</b></td><td><code>np.exp(z)</code></td></tr>
    <tr><td>Edha count pannreenga nu sollaama "4-3-2-la 3 layers"</td><td>Theliva illaadha answer; examiners rendu convention-um use pannuvaanga</td><td>"One hidden layer" illa "two layers of weights" nu sollunga</td></tr></table>`,
    help: { say: 'Most mistakes are about shapes (rows = neurons of the layer), about forgetting the +1 for biases, and about leaving out the non-linearity, which makes extra layers useless.',
      steps: [['Bias-free count for 784-128-10 (wrong).', R`784 \times 128 + 128 \times 10 = 101\,632`], ['Correct count.', R`101\,632 + 128 + 10 = 101\,770`], ['Linear collapse with W⁽¹⁾ = [[1, 2], [0, 1], [−1, 1]], W⁽²⁾ = [1, −1, 0.5].', R`W^{(2)}W^{(1)} = [1 - 0 - 0.5,\ 2 - 1 + 0.5] = [0.5,\ 1.5]`], ['The bias collapses too, with b⁽¹⁾ = (1, 0, 2), b⁽²⁾ = 0.5.', R`W^{(2)}b^{(1)} + b^{(2)} = 1 - 0 + 1 + 0.5 = 2.5`]],
      answer: 'Two linear layers = one layer with W = [0.5, 1.5], b = 2.5; always add the biases (+138 here).',
      tg: { say: 'Perumbaalum mistakes shapes pathi (rows = layer-oda neurons), biases-ku +1 marakkuradhu, non-linearity-a vidradhu (adhanaala extra layers waste).',
        steps: ['784-128-10-ku bias illaadha count (thappu).', 'Sariyaana count.', 'W⁽¹⁾ = [[1, 2], [0, 1], [−1, 1]], W⁽²⁾ = [1, −1, 0.5]-oda linear collapse.', 'b⁽¹⁾ = (1, 0, 2), b⁽²⁾ = 0.5-oda bias-um collapse aagum.'],
        answer: 'Rendu linear layers = W = [0.5, 1.5], b = 2.5 irukura oru layer; eppovum biases add pannunga (inga +138).' } },
    check: { q: 'A 3-layer network uses <b>no activation</b> in its hidden layers. What can it represent?', opts: [['Only what a single linear layer can (no XOR)', 'Oru single linear layer mudiyuradhu mattum (XOR illa)'], ['Anything, because it is deep', 'Ellathaiyum, yenna adhu deep'], ['Only XOR', 'XOR mattum']], ans: 0,
      why: 'Products of matrices are one matrix: W⁽³⁾W⁽²⁾W⁽¹⁾x + (…) is a single linear layer. Depth only helps with a non-linear activation between layers.', hint: 'Multiply out W⁽²⁾(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾.',
      tg: { q: 'Oru 3-layer network hidden layers-la <b>activation illaama</b> irukku. Adhu enna represent pannum?', why: 'Matrices-oda product oru matrix dhaan: W⁽³⁾W⁽²⁾W⁽¹⁾x + (…) oru single linear layer. Layers naduvula non-linear activation irundhaa mattum depth udhavum.', hint: 'W⁽²⁾(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾-a expand pannunga.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the NumPy forward pass, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>forward(x, W1, b1, W2, b2)</code> on the 2-2-1 example. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the arrays with their shapes. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '2-2-1 example-la <code>forward(x, W1, b1, W2, b2)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> arrays, avanga shapes-oda. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function does four array operations: a matrix product with bias for the hidden layer, a sigmoid, the same for the output layer, and a final sigmoid.',
      symbols: [['<code>W1 @ x</code>', L2s('matrix × vector: both hidden weighted sums at once', 'matrix × vector: rendu hidden weighted sums-um ore thadava'), '[−0.3, 0.45]'], ['<code>z1</code>', L2s('hidden sums plus bias', 'hidden sums + bias'), '[−0.2, 0.15]'], ['<code>h</code>', L2s('hidden outputs', 'hidden outputs'), '[0.4502, 0.5374]'], ['<code>z2</code>', L2s('output sum', 'output sum'), '[0.2014]'], ['<code>y</code>', L2s('prediction', 'prediction'), '[0.5502]']],
      steps: [['Hidden layer, shape (2,).', R`z_1 = W_1 x + b_1 = (-0.2,\ 0.15)`], ['np.exp works on the whole array.', R`h = (0.4502,\ 0.5374)`], ['Output layer, shape (1,).', R`z_2 = W_2 h + b_2 = 0.2014`], ['Printed.', R`[0.5501767]`]],
      answer: 'forward(...) returns array([0.5501767]), the same as the hand working.',
      tg: { say: 'Function naalu array operations pannum: hidden layer-ku bias-oda matrix product, sigmoid, output layer-ku adhe, kadaisiya sigmoid.',
        steps: ['Hidden layer, shape (2,).', 'np.exp mottha array-layum work aagum.', 'Output layer, shape (1,).', 'Print aanadhu.'],
        answer: 'forward(...) array([0.5501767]) return pannum, hand working-oda adhe.' } } },
];

/* ---------- Maths lab ---------- */
const nf = v => String(Math.round(v * 10000) / 10000);                    // short number for the working
const pn = v => v < 0 ? `(${nf(v)})` : nf(v);                             // bracket negatives in a product
const zoneP = (P, N) => { const r = P / N; return r < 0.002 ? 'few' : r <= 0.1 ? 'ok' : r <= 1 ? 'mid' : 'bad'; };
const ZCLS = { few: 'mid', ok: 'ok', mid: 'mid', bad: 'bad' }, ZICON = { few: '⚠', ok: '✅', mid: '⚠', bad: '❌' };
const zoneZ = z => Math.abs(z) <= 2 ? 'ok' : Math.abs(z) <= 4 ? 'mid' : 'bad';
const GATES = {
  or: { name: 'OR', w: [1, 1], lo: -1, hi: 0, t: (a, b) => a | b },
  nand: { name: 'NAND', w: [-1, -1], lo: 1, hi: 2, t: (a, b) => 1 - (a & b) },
  and: { name: 'AND', w: [1, 1], lo: -2, hi: -1, t: (a, b) => a & b },
};
const gateCorrect = (g, b) => XIN.filter(([u, v]) => stepf(g.w[0] * u + g.w[1] * v + b) === g.t(u, v)).length;
const gateZone = (g, b) => b > g.lo + 1e-9 && b <= g.hi + 1e-9 ? 'ok' : (b > g.lo - 0.5 + 1e-9 && b <= g.hi + 0.5 + 1e-9) ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'Architecture builder: diagram and parameter count', tag: 'Topology',
    intro: { word: 'Parameters versus data', plain: 'Every weight and bias is a number the network must learn from examples. If there are very few numbers, the network is too simple (underfitting). If there are more numbers than examples, it can simply memorise the examples (overfitting).',
      maths: `${T(R`P = \sum_l (n_{l-1} + 1)\, n_l`)}; rough guide: ${T(R`N / P \gtrsim 10`)} training examples per parameter. Here the zones use ${T(R`P/N`)}: below 0.002 too few, up to 0.1 comfortable, up to 1 careful, above 1 not safe.`,
      ml: 'This is the first thing to check when you design a network: how many parameters, and is there enough data? scikit-learn will happily train a 50,000-parameter network on 200 examples; the test accuracy will tell you it was a bad idea.',
      eg: '4-3-2 has 23 parameters: with 1,000 examples that is about 43 examples per parameter (✅). 30-64-32-10 has (31 × 64) + (65 × 32) + (33 × 10) = 4,394 parameters: with 1,000 examples it is in the red zone.',
      tg: { plain: 'Ovvoru weight-um bias-um network examples-la irundhu learn panna vendiya number. Numbers romba kammi-na network romba simple (underfitting). Examples-a vida adhiga numbers irundhaa, adhu examples-a appadiye manapaadam pannidum (overfitting).',
        maths: `${T(R`P = \sum_l (n_{l-1} + 1)\, n_l`)}; rough guide: parameter-ku ${T(R`N / P \gtrsim 10`)} training examples. Inga zones ${T(R`P/N`)} use pannum: 0.002-ku keezha romba kammi, 0.1 varaikkum comfortable, 1 varaikkum careful, 1-ku mela safe illa.`,
        ml: 'Network design pannum bodhu modhalla check panna vendiyadhu idhu dhaan: evlo parameters, podhumaana data irukkaa? scikit-learn 200 examples-la 50,000-parameter network-a santhoshamaa train pannum; adhu mosamaana idea nu test accuracy sollum.',
        eg: '4-3-2-la 23 parameters: 1,000 examples-oda parameter-ku kittatthatta 43 examples (✅). 30-64-32-10: (31 × 64) + (65 × 32) + (33 × 10) = 4,394 parameters: 1,000 examples-oda red zone.' } },
    say: 'Move the sliders: inputs, hidden layer 1, hidden layer 2 (0 = no second hidden layer), outputs, and the number of training examples N (log scale). The diagram redraws (big layers are shortened with ⋮), the working counts every layer, and the graph shows log₁₀ of the parameter count as hidden layer 1 grows, on top of the data zones. Then take the tour.',
    say_tg: 'Sliders-a nagatthunga: inputs, hidden layer 1, hidden layer 2 (0 = rendaavadhu hidden layer illa), outputs, training examples ennikkai N (log scale). Diagram thirumba varaiyum (periya layers ⋮-oda surukkapadum), working ovvoru layer-ayum count pannum, hidden layer 1 valara valara parameter count-oda log₁₀-a data zones mela graph kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="nethost"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('P/N from 0.002 to 0.1: about 10 or more examples per parameter', 'P/N 0.002 – 0.1: parameter-ku kittatthatta 10 illa adhiga examples')}</span><span class="z-mid">⚠ ${L2('P/N below 0.002 (may be too small) or 0.1 to 1 (overfitting risk)', 'P/N 0.002-ku keezha (romba chinnadhaa irukkalaam) illa 0.1 – 1 (overfitting risk)')}</span><span class="z-bad">❌ ${L2('P > N: more parameters than examples', 'P > N: examples-a vida adhiga parameters')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when hidden layer 1 grows (impact table)', 'Hidden layer 1 valarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const S = { nin: 4, h1: 3, h2: 0, nout: 2, lgN: 3 };
      const sizesOf = h => [S.nin, h].concat(S.h2 ? [S.h2] : []).concat([S.nout]);
      const bandsFor = N => { const a = Math.log10(N / 500), b = Math.log10(N / 10), c = Math.log10(N), cl = v => Math.min(6, Math.max(0, v)); return [{ y1: 0, y2: cl(a), color: '#d97706', label: '⚠' }, { y1: cl(a), y2: cl(b), color: '#0f766e', label: '✅' }, { y1: cl(b), y2: cl(c), color: '#d97706', label: '⚠' }, { y1: cl(c), y2: 6, color: '#c9403a', label: '❌' }]; };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 64], y: [0, 6], xlabel: 'h1 = neurons in hidden layer 1', ylabel: 'log10(parameters)', h: 300 });
      const go = () => {
        const s = sizesOf(S.h1), P = nParams(s), N = Math.round(10 ** S.lgN), z = zoneP(P, N), per = N / P;
        el.querySelector('.nethost').innerHTML = netSVG(s, { w: 460, h: 230, maxN: 9 });
        pl.draw({ fns: [{ f: h => Math.log10(nParams(sizesOf(h))), color: '#2e44b8', width: 3 }], hbands: bandsFor(N), points: [{ x: S.h1, y: Math.log10(P), label: `${big(P)} parameters`, left: S.h1 > 40 }], vlines: [{ x: S.h1, label: `h1 = ${S.h1}` }] });
        const msg = {
          few: L2(`⚠ <b>${big(P)} parameters for ${big(N)} examples</b> (${f2(per)} examples per parameter). Lots of data, a tiny network: it may be too simple to learn the pattern (underfitting). If training accuracy is low, add hidden units.`, `⚠ <b>${big(N)} examples-ku ${big(P)} parameters</b> (parameter-ku ${f2(per)} examples). Niraiya data, romba chinna network: pattern-a learn panna romba simple-aa irukkalaam (underfitting). Training accuracy kammi-na hidden units serunga.`),
          ok: L2(`✅ <b>${big(P)} parameters, ${big(N)} examples</b>: about ${f2(per)} examples per parameter. A comfortable starting size.`, `✅ <b>${big(P)} parameters, ${big(N)} examples</b>: parameter-ku kittatthatta ${f2(per)} examples. Nalla starting size.`),
          mid: L2(`⚠ <b>Only ${f2(per)} examples per parameter</b> (${big(P)} parameters, ${big(N)} examples). Overfitting risk: watch validation accuracy, use regularisation or early stopping, or fewer hidden units / more data.`, `⚠ <b>Parameter-ku ${f2(per)} examples mattum</b> (${big(P)} parameters, ${big(N)} examples). Overfitting risk: validation accuracy-a paarunga, regularisation illa early stopping use pannunga, illa kammi hidden units / adhiga data.`),
          bad: L2(`❌ <b>More parameters (${big(P)}) than examples (${big(N)})</b>. The network can memorise every training example and still fail on new ones. Shrink it or collect more data.`, `❌ <b>Examples-a (${big(N)}) vida adhiga parameters (${big(P)})</b>. Network ovvoru training example-ayum manapaadam panni pudhusula fail aagalaam. Chinnadha aakkunga illa adhiga data sekkarunga.`) }[z];
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${ZCLS[z]}">${msg}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${s.join('-')} → ${big(P)} ${L2('parameters', 'parameters')}</div>${s.slice(1).map((n, i) => tex(`\\text{layer } ${i + 1}:\\ (${s[i]} + 1) \\times ${n} = ${(s[i] + 1) * n}`)).join('')}${tex(`P = ${s.slice(1).map((n, i) => (s[i] + 1) * n).join(' + ')} = ${P}`)}${tex(`N / P = ${N} / ${P} = ${f2(per)}`)}`;
        const ROWS = [1, 2, 4, 8, 16, 32, 64].concat([1, 2, 4, 8, 16, 32, 64].includes(S.h1) ? [] : [S.h1]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>h1</th><th>${L2('topology', 'topology')}</th><th>${L2('parameters P', 'parameters P')}</th><th>N / P</th><th>zone</th></tr>${ROWS.map(h => { const ss = sizesOf(h), p = nParams(ss), zz = zoneP(p, N); return `<tr class="${h === S.h1 ? 'cur' : ''}"><td>${h}</td><td>${ss.join('-')}</td><td>${big(p)}</td><td>${f2(N / p)}</td><td>${ZICON[zz]}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'inputs n0', min: 1, max: 30, step: 1, value: S.nin, fmt: v => String(v), onInput: v => { S.nin = v; go(); } });
      MK.slider(host, { label: 'hidden 1', min: 1, max: 64, step: 1, value: S.h1, fmt: v => String(v), onInput: v => { S.h1 = v; go(); } });
      MK.slider(host, { label: 'hidden 2', min: 0, max: 32, step: 1, value: S.h2, fmt: v => v ? String(v) : 'none', onInput: v => { S.h2 = v; go(); } });
      MK.slider(host, { label: 'outputs', min: 1, max: 10, step: 1, value: S.nout, fmt: v => String(v), onInput: v => { S.nout = v; go(); } });
      MK.slider(host, { label: 'examples N', min: 1, max: 5, step: 0.1, value: S.lgN, fmt: v => big(10 ** v), onInput: v => { S.lgN = v; go(); } });
      go();
      const f432 = h => Math.log10(nParams([4, h, 2])), F = [{ f: f432, color: '#2e44b8', width: 3 }], B = bandsFor(1000);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · 4-3-2 with N = 1000.</b> 23 parameters, so log₁₀ 23 = 1.36: inside the green zone (about 43 examples per parameter).', '<b>1 · N = 1000-oda 4-3-2.</b> 23 parameters, log₁₀ 23 = 1.36: green zone-kulla (parameter-ku kittatthatta 43 examples).'), tex: R`(4 + 1) \times 3 + (3 + 1) \times 2 = 15 + 8 = 23`,
          draw: { fns: F, hbands: B, points: [{ x: 3, y: f432(3), label: '23' }] } },
        { t: L2('<b>2 · Each extra hidden neuron adds n₀ + 1 + n_out parameters.</b> For 4-h-2 that is 4 + 1 + 2 = 7 per neuron: the count grows in a straight line (P = 7h + 2).', '<b>2 · Ovvoru extra hidden neuron-um n₀ + 1 + n_out parameters serkkum.</b> 4-h-2-ku neuron-ku 4 + 1 + 2 = 7: count straight line-aa valarum (P = 7h + 2).'), tex: R`P(h) = (4 + 1)h + (h + 1)\cdot 2 = 7h + 2`,
          draw: { fns: F, hbands: B, points: [{ x: 8, y: f432(8), label: '58' }, { x: 16, y: f432(16), label: '114' }, { x: 32, y: f432(32), label: '226' }] } },
        { t: L2('<b>3 · The zones come from N.</b> With 1,000 examples: green up to N/10 = 100 parameters, amber up to N = 1,000, red above. So 4-h-2 leaves green after h = 14 (P = 100).', '<b>3 · Zones N-la irundhu varudhu.</b> 1,000 examples-oda: N/10 = 100 parameters varaikkum green, N = 1,000 varaikkum amber, adhukku mela red. So 4-h-2 h = 14-ku appuram (P = 100) green-a vittu pogum.'), tex: R`7h + 2 \le 100 \Rightarrow h \le 14`,
          draw: { fns: F, hbands: B, hlines: [{ y: 2, label: 'P = 100 = N/10' }, { y: 3, label: 'P = 1000 = N' }], points: [{ x: 14, y: f432(14), label: 'h = 14 → 100' }] } },
        { t: L2('<b>4 · Big inputs dominate.</b> For the PIN-code network the first layer alone is 785 × 128 = 1,00,480: with MNIST\'s 60,000 pictures that is only 0.6 examples per parameter, yet it works well in practice thanks to regularisation — the guide is a warning light, not a law.', '<b>4 · Periya inputs dhaan adhigam.</b> PIN-code network-la first layer mattume 785 × 128 = 1,00,480: MNIST-oda 60,000 pictures-oda parameter-ku 0.6 examples mattum, aanaalum regularisation-aal practice-la nalla work aagum — guide oru warning light, law illa.'), tex: R`\frac{60\,000}{101\,770} = 0.59`,
          draw: { fns: F, hbands: B, points: [{ x: 3, y: f432(3), label: '4-3-2' }] } },
      ], { title: L2('How the parameter count works on this graph', 'Parameter count indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Forward-pass stepper', tag: 'Feed-forward computation',
    intro: { word: 'Saturation of a sigmoid neuron', plain: 'A sigmoid neuron is useful when its weighted sum z is near 0: small changes of z change the output a lot. When |z| is large the output sticks near 0 or 1 ("saturated") and hardly moves, which makes learning very slow.',
      maths: `${T(R`\sigma'(z) = \sigma(z)\,(1 - \sigma(z))`)}: ${T(R`\sigma'(0) = 0.25`)}, ${T(R`\sigma'(2) = 0.105`)}, ${T(R`\sigma'(4) = 0.0177`)}, ${T(R`\sigma'(8) = 0.0003`)}.`,
      ml: 'Large weights push every z far from 0. That is why networks start with small random weights and why inputs are scaled (Topic 47 returns to this).',
      eg: 'Our example has z = −0.2, 0.15, 0.2014: all near 0, slopes about 0.25. Set k = 10 and the hidden z become −2.0 and 1.5 (edge of the green zone). Now also set x = (2, −2): they jump to 13 and 9, saturated, with slopes almost 0.',
      tg: { plain: 'Sigmoid neuron-oda weighted sum z 0-ku pakkathula irundhaa dhaan useful: z konjam maarunaale output romba maarum. |z| periyadhaa irundhaa output 0 illa 1 pakkathula ottikkum ("saturated"), kittatthatta nagaraadhu; learning romba slow aagum.',
        maths: `${T(R`\sigma'(z) = \sigma(z)\,(1 - \sigma(z))`)}: ${T(R`\sigma'(0) = 0.25`)}, ${T(R`\sigma'(2) = 0.105`)}, ${T(R`\sigma'(4) = 0.0177`)}, ${T(R`\sigma'(8) = 0.0003`)}.`,
        ml: 'Periya weights ovvoru z-ayum 0-la irundhu dhooram thallum. Adhanaala dhaan networks chinna random weights-oda start aagum, inputs scale pannuvaanga (Topic 47 idha paakkum).',
        eg: 'Namma example-la z = −0.2, 0.15, 0.2014: ellam 0 pakkathula, slopes kittatthatta 0.25. k = 10 vechaa hidden z −2.0, 1.5 aagum (green zone ellai). Kooda x = (2, −2) vechaa avanga 13, 9-ku thaavum: saturated, slopes kittatthatta 0.' } },
    say: 'Press <b>Next step</b> to push the input through the 2-2-1 network one computation at a time. Move <b>x₁</b>, <b>x₂</b> and the <b>weight scale k</b> (every weight and bias is multiplied by k). The graph is the sigmoid curve with the weighted sums found so far; the bands show where a sigmoid neuron is useful, careful, or saturated.',
    say_tg: '<b>Next step</b> press panni input-a 2-2-1 network-la oru oru calculation-aa thallunga. <b>x₁</b>, <b>x₂</b>, <b>weight scale k</b>-a (ella weights, biases-um k-aal multiply) nagatthunga. Graph = sigmoid curve, ippo varaikkum kandupidicha weighted sums-oda; bands sigmoid neuron useful, careful, saturated aagura idangala kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="nethost"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|z| ≤ 2: slope ≥ 0.105, the neuron responds', '|z| ≤ 2: slope ≥ 0.105, neuron respond pannum')}</span><span class="z-mid">⚠ ${L2('2 < |z| ≤ 4: slope down to 0.018', '2 < |z| ≤ 4: slope 0.018 varaikkum korayum')}</span><span class="z-bad">❌ ${L2('|z| > 4: saturated, slope < 0.018', '|z| > 4: saturated, slope < 0.018')}</span></div></div><div><div class="sl"></div><div class="actl"><button class="btn" data-b="back">◀ ${L2('Back', 'Back')}</button><button class="btn pri" data-b="next">${L2('Next step', 'Next step')} ▶</button><button class="btn ghost" data-b="reset">↺ ${L2('Start again', 'Start again')}</button></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every neuron of the network (impact table)', 'Network-oda ovvoru neuron-um (impact table)')}</div><div class="imp"></div>`;
      const S = { x1: 0.5, x2: 1.0, k: 1, s: 0 };
      const BANDS = [{ x1: -8, x2: -4, color: '#c9403a', label: '❌' }, { x1: -4, x2: -2, color: '#d97706', label: '⚠' }, { x1: -2, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 4, color: '#d97706', label: '⚠' }, { x1: 4, x2: 8, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [0, 1], xlabel: 'weighted sum z', ylabel: 'sigma(z)', fns: [{ f: sig, color: '#2e44b8', width: 3 }], bands: BANDS, h: 280 });
      const go = () => {
        const k = S.k, W1 = EX.W1.map(r => r.map(w => w * k)), b1 = EX.b1.map(b => b * k), W2 = EX.W2.map(r => r.map(w => w * k)), b2 = EX.b2.map(b => b * k), x = [S.x1, S.x2];
        const R_ = fwd(x, W1, b1, W2, b2), s = S.s;
        const vals = [x.map(nf), [s >= 3 ? f4(R_.h[0]) : s >= 1 ? 'z=' + f2(R_.z1[0]) : '', s >= 3 ? f4(R_.h[1]) : s >= 2 ? 'z=' + f2(R_.z1[1]) : ''], [s >= 5 ? f4(R_.y[0]) : s >= 4 ? 'z=' + f2(R_.z2[0]) : '']];
        el.querySelector('.nethost').innerHTML = netSVG([2, 2, 1], { w: 440, h: 220, vals, r: 24, wlab: (l, i, j) => nf(l === 0 ? W1[j][i] : W2[j][i]), hot: (l, i, j) => (s === 1 && l === 0 && j === 0) || (s === 2 && l === 0 && j === 1) || (s === 4 && l === 1), hotNode: (l, i) => (s === 1 && l === 1 && i === 0) || (s === 2 && l === 1 && i === 1) || (s === 3 && l === 1) || (s >= 4 && l === 2), names: (l, i) => l === 0 ? `x${i + 1}` : null });
        const pts = [];
        if (s >= 1) pts.push({ x: Math.max(-8, Math.min(8, R_.z1[0])), y: R_.h[0], label: 'h1', color: '#0f766e' });
        if (s >= 2) pts.push({ x: Math.max(-8, Math.min(8, R_.z1[1])), y: R_.h[1], label: 'h2', color: '#0f766e', left: true });
        if (s >= 4) pts.push({ x: Math.max(-8, Math.min(8, R_.z2[0])), y: R_.y[0], label: 'y', color: '#d97706' });
        pl.draw({ points: pts });
        const L = [
          L2(`Start: x = (${nf(S.x1)}, ${nf(S.x2)}), every weight and bias × ${nf(k)}.`, `Start: x = (${nf(S.x1)}, ${nf(S.x2)}), ella weights, biases × ${nf(k)}.`),
          tex(`z_1 = ${pn(W1[0][0])}(${nf(x[0])}) + ${pn(W1[0][1])}(${nf(x[1])}) + ${pn(b1[0])} = ${f4(R_.z1[0])}`),
          tex(`z_2 = ${pn(W1[1][0])}(${nf(x[0])}) + ${pn(W1[1][1])}(${nf(x[1])}) + ${pn(b1[1])} = ${f4(R_.z1[1])}`),
          tex(`h_1 = \\sigma(${f4(R_.z1[0])}) = ${f4(R_.h[0])},\\quad h_2 = \\sigma(${f4(R_.z1[1])}) = ${f4(R_.h[1])}`),
          tex(`z_3 = ${pn(W2[0][0])}(${f4(R_.h[0])}) + ${pn(W2[0][1])}(${f4(R_.h[1])}) + ${pn(b2[0])} = ${f4(R_.z2[0])}`),
          tex(`\\hat y = \\sigma(${f4(R_.z2[0])}) = ${f4(R_.y[0])}`)];
        el.querySelector('.mlwork').innerHTML = `<ol class="mh-steps">${L.slice(0, s + 1).map((t, i) => `<li${i === s ? ' class="new"' : ''}><div class="mh-sm">${t}</div></li>`).join('')}</ol>${s >= 5 ? `<div class="mh-ans">ŷ = ${f4(R_.y[0])}</div>` : `<p class="stepinfo">${L2(`Step ${s} of 5`, `Step ${s} / 5`)}</p>`}`;
        const zs = [R_.z1[0], R_.z1[1], R_.z2[0]], worst = zs.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0), zz = zoneZ(worst);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zz}">${zz === 'ok' ? L2(`✅ Every |z| ≤ 2 (largest ${f2(Math.abs(worst))}): all three neurons are in their sensitive range; a small weight change moves the output.`, `✅ Ella |z| ≤ 2 (periyadhu ${f2(Math.abs(worst))}): moonu neurons-um sensitive range-la; chinna weight change output-a nagatthum.`) : zz === 'mid' ? L2(`⚠ Largest |z| = ${f2(Math.abs(worst))}: that neuron is getting flat (slope ${f4(sig(worst) * (1 - sig(worst)))}). Learning through it is slower.`, `⚠ Periya |z| = ${f2(Math.abs(worst))}: andha neuron flat aagudhu (slope ${f4(sig(worst) * (1 - sig(worst)))}). Adhu vazhiyaa learning slow.`) : L2(`❌ Largest |z| = ${f2(Math.abs(worst))}: saturated, slope only ${f4(sig(worst) * (1 - sig(worst)))}. The output hardly reacts to its inputs: weights this large make training stall.`, `❌ Periya |z| = ${f2(Math.abs(worst))}: saturated, slope ${f4(sig(worst) * (1 - sig(worst)))} mattum. Output inputs-ku kittatthatta react pannaadhu: ivlo periya weights training-a nirutthidum.`)}</div>`;
        const names = [L2('hidden 1', 'hidden 1'), L2('hidden 2', 'hidden 2'), L2('output', 'output')], acts = [R_.h[0], R_.h[1], R_.y[0]], cur = s <= 1 || s === 3 ? 0 : s === 2 ? 1 : 2;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('neuron', 'neuron')}</th><th>z</th><th>σ(z)</th><th>σ′(z) = σ(1 − σ)</th><th>zone</th></tr>${zs.map((z, i) => `<tr class="${i === cur ? 'cur' : ''}"><td>${names[i]}</td><td>${f4(z)}</td><td>${f4(acts[i])}</td><td>${f4(acts[i] * (1 - acts[i]))}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneZ(z)]}</td></tr>`).join('')}</table>`;
        el.querySelector('[data-b="back"]').disabled = s <= 0; el.querySelector('[data-b="next"]').disabled = s >= 5;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'x1', min: -2, max: 2, step: 0.1, value: S.x1, onInput: v => { S.x1 = v; go(); } });
      MK.slider(host, { label: 'x2', min: -2, max: 2, step: 0.1, value: S.x2, onInput: v => { S.x2 = v; go(); } });
      MK.slider(host, { label: 'weight scale k', min: 0.5, max: 12, step: 0.5, value: S.k, onInput: v => { S.k = v; go(); } });
      el.querySelector('[data-b="next"]').onclick = () => { if (S.s < 5){ S.s++; go(); } };
      el.querySelector('[data-b="back"]').onclick = () => { if (S.s > 0){ S.s--; go(); } };
      el.querySelector('[data-b="reset"]').onclick = () => { S.s = 0; go(); };
      go();
    } },

  { t: 'XOR weight explorer', tag: 'Why hidden layers help',
    intro: { word: 'Building XOR from logic gates', plain: 'Each hidden neuron is a straight-line test. The OR neuron says "at least one input is 1", the NAND neuron says "not both are 1". The output neuron says yes only when both hidden neurons say yes. Move the biases and watch the lines and the truth table.',
      maths: `${T(R`h_1 = [x_1 + x_2 + b_1 > 0],\ h_2 = [-x_1 - x_2 + b_2 > 0],\ \hat y = [h_1 + h_2 + b_3 > 0]`)}. It works exactly when ${T(R`-1 < b_1 \le 0`)}, ${T(R`1 < b_2 \le 2`)}, ${T(R`-2 < b_3 \le -1`)}.`,
      ml: 'This is the classic proof that one hidden layer gives a network power that a single neuron does not have. Backpropagation (Topic 45) finds such weights automatically.',
      eg: 'b₁ = −0.5, b₂ = 1.5, b₃ = −1.5 gives 0, 1, 1, 0. Set b₁ = −1 and the OR neuron misses (1, 0) and (0, 1): only 2 of 4 XOR rows are right.',
      tg: { plain: 'Ovvoru hidden neuron-um oru straight-line test. OR neuron "kammiyaa oru input 1" nu sollum, NAND neuron "rendum 1 illa" nu sollum. Rendu hidden neurons-um aam sonnaa mattum output neuron aam sollum. Biases-a nagatthi lines-ayum truth table-ayum paarunga.',
        maths: `${T(R`h_1 = [x_1 + x_2 + b_1 > 0],\ h_2 = [-x_1 - x_2 + b_2 > 0],\ \hat y = [h_1 + h_2 + b_3 > 0]`)}. ${T(R`-1 < b_1 \le 0`)}, ${T(R`1 < b_2 \le 2`)}, ${T(R`-2 < b_3 \le -1`)} aanaa mattum sariyaa work aagum.`,
        ml: 'Oru single neuron-ku illaadha balam oru hidden layer network-ku kudukkum nu kaattura classic proof idhu. Backpropagation (Topic 45) appadi weights-a thaanaave kandupidikkum.',
        eg: 'b₁ = −0.5, b₂ = 1.5, b₃ = −1.5 → 0, 1, 1, 0. b₁ = −1 aakkunaa OR neuron (1, 0), (0, 1)-a miss pannum: 4 XOR rows-la 2 mattum sari.' } },
    say: 'Move the three biases. <b>Left graph:</b> the input square; blue line = OR neuron (x₁ + x₂ + b₁ = 0), purple line = NAND neuron; a point is green when the network gets it right. <b>Right graph:</b> pick a neuron with the buttons; it shows how many of its 4 gate rows that neuron gets right for every bias, with the safe range in green.',
    say_tg: 'Moonu biases-ayum nagatthunga. <b>Left graph:</b> input square; blue line = OR neuron (x₁ + x₂ + b₁ = 0), purple line = NAND neuron; network sariyaa sonnaa point green. <b>Right graph:</b> buttons-la oru neuron choose pannunga; ovvoru bias-kkum andha neuron adhoda 4 gate rows-la evlo sari nu kaattum, safe range green-la.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="chips"><button data-g="or">OR (b1)</button><button data-g="nand">NAND (b2)</button><button data-g="and">AND (b3)</button></div><div class="plot2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('bias inside the working range: the neuron is the right gate', 'working range-kulla bias: neuron sariyaana gate')}</span><span class="z-mid">⚠ ${L2('within 0.5 of the range: one boundary point wrong', 'range-ku 0.5-kulla: oru boundary point thappu')}</span><span class="z-bad">❌ ${L2('far outside: the neuron is a different gate', 'romba veliya: neuron vera gate')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The truth table through the network (impact table)', 'Network vazhiyaa truth table (impact table)')}</div><div class="imp"></div>`;
      const S = { b1: -0.5, b2: 1.5, b3: -1.5, g: 'or' };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 1.5], y: [-0.5, 1.5], xlabel: 'x1', ylabel: 'x2', h: 300 });
      const p2 = MK.plot(el.querySelector('.plot2'), { x: [-3, 3], y: [0, 4.5], xlabel: 'bias of the chosen neuron', ylabel: 'gate rows right', h: 240 });
      const go = () => {
        const W = { or: [1, 1, S.b1], nand: [-1, -1, S.b2], and: [1, 1, S.b3] }, rows = XIN.map(([a, b]) => xorRow(a, b, W)), ok = rows.filter(r => r.y === r.t).length;
        const seg = c => ({ x1: -0.5, y1: c + 0.5, x2: 1.5, y2: c - 1.5 });        // the line x1 + x2 = c across the square
        pl.draw({ segs: [Object.assign(seg(-S.b1), { color: '#2e44b8', width: 2.5 }), Object.assign(seg(S.b2), { color: '#6d4bc2', width: 2.5 })], points: rows.map(r => ({ x: r.a, y: r.b, color: r.y === r.t ? '#0f766e' : '#c9403a', label: `(${r.a},${r.b}) → ${r.y}` })) });
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.g === S.g));
        const G = GATES[S.g], bc = { or: S.b1, nand: S.b2, and: S.b3 }[S.g];
        p2.draw({ fns: [{ f: b => gateCorrect(G, b), color: '#2e44b8', width: 3 }], bands: [{ x1: -3, x2: G.lo - 0.5, color: '#c9403a', label: '❌' }, { x1: G.lo - 0.5, x2: G.lo, color: '#d97706', label: '⚠' }, { x1: G.lo, x2: G.hi, color: '#0f766e', label: '✅' }, { x1: G.hi, x2: G.hi + 0.5, color: '#d97706', label: '⚠' }, { x1: G.hi + 0.5, x2: 3, color: '#c9403a', label: '❌' }], points: [{ x: bc, y: gateCorrect(G, bc), label: `${G.name}: ${gateCorrect(G, bc)}/4` }], vlines: [{ x: bc }] });
        const zz = ok === 4 ? 'ok' : ok === 3 ? 'mid' : 'bad';
        const bad = Object.entries(GATES).filter(([k, g]) => gateZone(g, { or: S.b1, nand: S.b2, and: S.b3 }[k]) !== 'ok').map(([, g]) => g.name);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zz}">${zz === 'ok' ? L2('✅ <b>4 of 4</b> rows right: the network computes XOR. Every bias is inside its working range.', '✅ <b>4-la 4</b> rows sari: network XOR kandupidikkudhu. Ovvoru bias-um adhoda working range-kulla.') : L2(`${zz === 'mid' ? '⚠' : '❌'} <b>${ok} of 4</b> XOR rows right. Neuron(s) not acting as the right gate: <b>${bad.join(', ') || '—'}</b>. Move the bias back into its green range.`, `${zz === 'mid' ? '⚠' : '❌'} XOR rows-la <b>4-la ${ok}</b> sari. Sariyaana gate-aa work aagaadha neuron(s): <b>${bad.join(', ') || '—'}</b>. Bias-a adhoda green range-kulla thirumba kondu vaanga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`h_1 = [\\,x_1 + x_2 ${S.b1 < 0 ? '-' : '+'} ${nf(Math.abs(S.b1))} > 0\\,]\\ \\ (\\text{OR})`)}${tex(`h_2 = [\\,-x_1 - x_2 ${S.b2 < 0 ? '-' : '+'} ${nf(Math.abs(S.b2))} > 0\\,]\\ \\ (\\text{NAND})`)}${tex(`\\hat y = [\\,h_1 + h_2 ${S.b3 < 0 ? '-' : '+'} ${nf(Math.abs(S.b3))} > 0\\,]\\ \\ (\\text{AND})`)}<div class="mlbig">${L2('outputs', 'outputs')}: ${rows.map(r => r.y).join(', ')} &nbsp; (XOR: 0, 1, 1, 0)</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x₁</th><th>x₂</th><th>z_OR</th><th>h₁</th><th>z_NAND</th><th>h₂</th><th>z_out</th><th>ŷ</th><th>XOR</th><th></th></tr>${rows.map(r => `<tr class="${r.y === r.t ? 'cur' : ''}"><td>${r.a}</td><td>${r.b}</td><td>${nf(r.zo)}</td><td>${r.h1}</td><td>${nf(r.zn)}</td><td>${r.h2}</td><td>${nf(r.zy)}</td><td><b>${r.y}</b></td><td>${r.t}</td><td>${r.y === r.t ? '✅' : '❌'}</td></tr>`).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'b1 (OR)', min: -3, max: 3, step: 0.1, value: S.b1, onInput: v => { S.b1 = v; go(); } });
      MK.slider(host, { label: 'b2 (NAND)', min: -3, max: 3, step: 0.1, value: S.b2, onInput: v => { S.b2 = v; go(); } });
      MK.slider(host, { label: 'b3 (AND)', min: -3, max: 3, step: 0.1, value: S.b3, onInput: v => { S.b3 = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { S.g = b.dataset.g; go(); });
      go();
    } },

  { t: 'Matrix-shape checker', tag: 'Shapes',
    intro: { word: 'Shape compatibility', plain: 'A matrix can multiply a vector only if the matrix has as many columns as the vector has numbers. In a network this decides the shape of every weight matrix, and a wrong shape is the most common error in neural-network code.',
      maths: `${T(R`(n_{out} \times n_{in})\,(n_{in}) \to (n_{out})`)}. With rows of data instead (scikit-learn): ${T(R`(N \times n_{in})\,(n_{in} \times n_{out}) \to (N \times n_{out})`)}, so the stored matrix is ${T(R`W^{\top}`)}.`,
      ml: 'NumPy stops with "matmul: Input operand 1 has a mismatch in its core dimension 0" when the inner sizes differ. scikit-learn\'s <code>coefs_[l]</code> has shape (n_in, n_out) because it computes <code>X @ W</code>.',
      eg: 'For 4-3-2, layer 1 needs W of shape (3, 4) for W @ x, or (4, 3) for x @ W. Typing (4, 3) with W @ x gives the NumPy error "size 4 is different from 3".',
      tg: { plain: 'Matrix-ku vector-la evlo numbers irukko avlo columns irundhaa mattum dhaan multiply panna mudiyum. Network-la idhu ovvoru weight matrix-oda shape-ayum mudivu pannum; thappaana shape dhaan neural-network code-la romba common error.',
        maths: `${T(R`(n_{out} \times n_{in})\,(n_{in}) \to (n_{out})`)}. Data rows-aa irundhaa (scikit-learn): ${T(R`(N \times n_{in})\,(n_{in} \times n_{out}) \to (N \times n_{out})`)}, so store aagura matrix ${T(R`W^{\top}`)}.`,
        ml: 'Ulla irukura sizes vera-na NumPy "matmul: Input operand 1 has a mismatch in its core dimension 0" nu nikkum. scikit-learn-oda <code>coefs_[l]</code> shape (n_in, n_out), yenna adhu <code>X @ W</code> kandupidikkum.',
        eg: '4-3-2-ku layer 1-la W @ x-ku W shape (3, 4), x @ W-ku (4, 3). W @ x-oda (4, 3) type panna NumPy error "size 4 is different from 3".' } },
    say: 'Type the layer sizes, pick a layer, type the shape you think its weight matrix has, and choose the convention. The checker says whether NumPy would accept it, prints the exact error if not, and the table lists the correct shapes for every layer.',
    say_tg: 'Layer sizes type pannunga, oru layer choose pannunga, adhoda weight matrix shape enna nu neenga nenaikkuradha type pannunga, convention choose pannunga. NumPy accept pannumaa nu checker sollum, illa-na exact error print pannum; ella layers-kkum sariyaana shapes table-la irukkum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Layer sizes (comma separated)', 'Layer sizes (comma vittu)')}<input type="text" data-k="sizes" value="4, 3, 2"></label><label>${L2('Layer l (1 = first weight layer)', 'Layer l (1 = first weight layer)')}<input type="number" min="1" step="1" data-k="l" value="1"></label><label>${L2('Your W: rows', 'Unga W: rows')}<input type="number" min="1" step="1" data-k="r" value="4"></label><label>${L2('Your W: columns', 'Unga W: columns')}<input type="number" min="1" step="1" data-k="c" value="3"></label><label>${L2('Convention', 'Convention')}<select data-k="conv"><option value="col" selected>W @ x (x is a column)</option><option value="row">x @ W (rows of data, scikit-learn)</option></select></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('correct shape: runs and gives n_out numbers', 'sariyaana shape: run aagi n_out numbers kudukkum')}</span><span class="z-mid">⚠ ${L2('runs, but the output has the wrong size (error one layer later)', 'run aagum, aana output size thappu (adutha layer-la error)')}</span><span class="z-bad">❌ ${L2('NumPy stops with a ValueError', 'NumPy ValueError-oda nikkum')}</span></div><div class="outlab">${L2('Correct shapes for every layer (impact table)', 'Ovvoru layer-kkum sariyaana shapes (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const s = String(g('sizes').value || '').split(/[\s,]+/).map(v => parseInt(v, 10)).filter(v => Number.isFinite(v) && v > 0).slice(0, 8);
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        if (s.length < 2){ box.innerHTML = `<div class="warn">${L2('Type at least two layer sizes, e.g. 4, 3, 2.', 'Kammiyaa rendu layer sizes type pannunga, e.g. 4, 3, 2.')}</div>`; zv.innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const L = s.length - 1, l = Math.min(L, Math.max(1, parseInt(g('l').value, 10) || 1)), r = Math.max(1, parseInt(g('r').value, 10) || 1), c = Math.max(1, parseInt(g('c').value, 10) || 1), conv = g('conv').value === 'row' ? 'row' : 'col';
        const ni = s[l - 1], no = s[l], er = conv === 'col' ? no : ni, ec = conv === 'col' ? ni : no;
        const runs = conv === 'col' ? c === ni : r === ni, outLen = conv === 'col' ? r : c, exact = r === er && c === ec;
        const z = exact ? 'ok' : runs ? 'mid' : 'bad';
        const err = conv === 'col' ? `ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0, with gufunc signature (n?,k),(k,m?)->(n?,m?) (size ${ni} is different from ${c})` : `ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0, with gufunc signature (n?,k),(k,m?)->(n?,m?) (size ${r} is different from ${ni})`;
        const expr = conv === 'col' ? `W (${r}, ${c}) @ x (${ni},)` : `x (${ni},) @ W (${r}, ${c})`;
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${expr} → (${no},)</b>: correct. Layer ${l} has ${ni} inputs and ${no} neurons, so W is (${er} × ${ec}) in this convention.${ni === no ? ' (Square matrix: also check you did not swap rows and columns of the numbers — NumPy cannot notice that.)' : ''}`, `✅ <b>${expr} → (${no},)</b>: sari. Layer ${l}-ku ${ni} inputs, ${no} neurons, so indha convention-la W (${er} × ${ec}).${ni === no ? ' (Square matrix: numbers-oda rows, columns-a maathalai nu-um check pannunga — NumPy adha kandupidikkaadhu.)' : ''}`)
          : z === 'mid' ? L2(`⚠ <b>${expr} → (${outLen},)</b> runs, but layer ${l} must give <b>${no}</b> numbers (one per neuron). The next layer will crash, or the output is meaningless. Use (${er} × ${ec}).`, `⚠ <b>${expr} → (${outLen},)</b> run aagum, aana layer ${l} <b>${no}</b> numbers kudukkanum (neuron-ku onnu). Adutha layer crash aagum, illa output-ku artham illa. (${er} × ${ec}) use pannunga.`)
          : L2(`❌ <b>${expr}</b> does not run. NumPy says:<br><code>${err}</code><br>${r === ec && c === er ? `You typed the <b>transpose</b>. Use W.T, or switch the convention.` : `The inner sizes must match: W needs ${conv === 'col' ? `${ni} columns` : `${ni} rows`}.`}`, `❌ <b>${expr}</b> run aagaadhu. NumPy solludhu:<br><code>${err}</code><br>${r === ec && c === er ? `Neenga <b>transpose</b> type pannirukeenga. W.T use pannunga, illa convention maathunga.` : `Ulla irukura sizes match aaganum: W-ku ${conv === 'col' ? `${ni} columns` : `${ni} rows`} venum.`}`)}</div>`;
        box.innerHTML = `${tex(conv === 'col' ? `\\underbrace{W}_{(${r} \\times ${c})}\\ \\underbrace{x}_{(${ni})}\\ \\to\\ ${runs ? `(${outLen})` : '\\text{error}'}` : `\\underbrace{x}_{(${ni})}\\ \\underbrace{W}_{(${r} \\times ${c})}\\ \\to\\ ${runs ? `(${outLen})` : '\\text{error}'}`)}${tex(`\\text{needed: } (${er} \\times ${ec}),\\quad b: (${no}),\\quad \\text{parameters} = ${ni} \\times ${no} + ${no} = ${ni * no + no}`)}<p class="stepinfo">${L2(`A batch of N rows: X (N × ${ni}) @ W.T → (N × ${no}) in our convention, X @ coefs_[${l - 1}] in scikit-learn.`, `N rows batch: namma convention-la X (N × ${ni}) @ W.T → (N × ${no}), scikit-learn-la X @ coefs_[${l - 1}].`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>l</th><th>${L2('from → to', 'from → to')}</th><th>W ${L2('for', 'for')} W @ x</th><th>coefs_[l−1] (sklearn)</th><th>b</th><th>${L2('parameters', 'parameters')}</th></tr>${s.slice(1).map((n, i) => `<tr class="${i + 1 === l ? 'cur' : ''}"><td>${i + 1}</td><td>${s[i]} → ${n}</td><td>(${n}, ${s[i]})</td><td>(${s[i]}, ${n})</td><td>(${n},)</td><td>${big(s[i] * n + n)}</td></tr>`).join('')}<tr><td colspan="5"><b>${L2('Total', 'Mottham')}</b></td><td><b>${big(nParams(s))}</b></td></tr></table>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(x => { x.oninput = go; x.onchange = go; });
      go();
    } },

  { t: 'Solve it by hand: a 2-2-1 forward pass', tag: 'Exam working',
    intro: { word: 'A forward pass, the exam way', plain: 'An exam question gives the inputs, the two weight matrices, the biases and the activation, and asks for the output. You compute each hidden weighted sum, its activation, then the output sum and its activation, showing every product.',
      maths: `${T(R`z^{(1)} = W^{(1)}x + b^{(1)},\ h = f(z^{(1)}),\ z^{(2)} = W^{(2)}h + b^{(2)},\ \hat y = f(z^{(2)})`)} with ${T('f')} = sigmoid, tanh, ReLU or step.`,
      ml: 'This is exactly what <code>forward</code> computes; the tool prints it in the order you should write it in the exam.',
      eg: 'The default numbers are the slides\' example: ŷ = 0.5502 with sigmoid. Try the XOR weights with the step activation: W⁽¹⁾ = [[1, 1], [−1, −1]], b⁽¹⁾ = (−0.5, 1.5), W⁽²⁾ = [1, 1], b⁽²⁾ = −1.5.',
      tg: { plain: 'Exam question inputs, rendu weight matrices, biases, activation kudukkum, output kekkum. Ovvoru hidden weighted sum, adhoda activation, appuram output sum, adhoda activation kandupidikkanum, ovvoru product-ayum kaatti.',
        maths: `${T(R`z^{(1)} = W^{(1)}x + b^{(1)},\ h = f(z^{(1)}),\ z^{(2)} = W^{(2)}h + b^{(2)},\ \hat y = f(z^{(2)})`)}, ${T('f')} = sigmoid, tanh, ReLU illa step.`,
        ml: '<code>forward</code> kandupidikkuradhu idhe dhaan; exam-la ezhudha vendiya order-laye tool print pannum.',
        eg: 'Default numbers slides-oda example: sigmoid-oda ŷ = 0.5502. Step activation-oda XOR weights try pannunga: W⁽¹⁾ = [[1, 1], [−1, −1]], b⁽¹⁾ = (−0.5, 1.5), W⁽²⁾ = [1, 1], b⁽²⁾ = −1.5.' } },
    say: 'Type your numbers: the input x, the hidden weights W⁽¹⁾ (row 1 = hidden neuron 1), the hidden biases, the output weights and bias, and choose the activation. Every exam step appears below, with the final answer.',
    say_tg: 'Unga numbers type pannunga: input x, hidden weights W⁽¹⁾ (row 1 = hidden neuron 1), hidden biases, output weights, bias, activation choose pannunga. Ovvoru exam step-um final answer-oda keezha varum.',
    widget(el){
      const F = [['x1', 'x₁', EX.x[0]], ['x2', 'x₂', EX.x[1]], ['w11', 'w₁₁', EX.W1[0][0]], ['w12', 'w₁₂', EX.W1[0][1]], ['w21', 'w₂₁', EX.W1[1][0]], ['w22', 'w₂₂', EX.W1[1][1]], ['b1', 'b₁', EX.b1[0]], ['b2', 'b₂', EX.b1[1]], ['v1', 'v₁ (out)', EX.W2[0][0]], ['v2', 'v₂ (out)', EX.W2[0][1]], ['c', 'c (out bias)', EX.b2[0]]];
      el.innerHTML = `<div class="calcin">${F.map(([k, lab, v]) => `<label>${lab}<input type="number" step="0.1" data-k="${k}" value="${v}"></label>`).join('')}<label>${L2('Activation', 'Activation')}<select data-k="act"><option value="sigmoid" selected>sigmoid</option><option value="tanh">tanh</option><option value="relu">ReLU</option><option value="step">step</option></select></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('every neuron in its useful range', 'ovvoru neuron-um useful range-la')}</span><span class="z-mid">⚠ ${L2('a neuron is flat for this input (saturated, dead ReLU, or step)', 'indha input-ku oru neuron flat (saturated, dead ReLU, illa step)')}</span><span class="z-bad">❌ ${L2('|z| > 6 with sigmoid / tanh: badly saturated', 'sigmoid / tanh-oda |z| > 6: romba saturated')}</span></div><div class="outlab">${L2('Every neuron (impact table)', 'Ovvoru neuron-um (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`), num = k => { const v = parseFloat(g(k).value); return Number.isFinite(v) ? v : 0; };
      const actTex = (a, z, v) => a === 'sigmoid' ? `\\sigma(${nf(z)}) = \\frac{1}{1 + e^{${nf(-z)}}} = \\frac{1}{${f4(1 + Math.exp(-z))}} = ${f4(v)}` : a === 'tanh' ? `\\tanh(${nf(z)}) = ${f4(v)}` : a === 'relu' ? `\\max(0,\\ ${nf(z)}) = ${nf(v)}` : `[\\,${nf(z)} > 0\\,] = ${v}`;
      const go = () => {
        const a = ['sigmoid', 'tanh', 'relu', 'step'].includes(g('act').value) ? g('act').value : 'sigmoid', A = ACT[a];
        const x = [num('x1'), num('x2')], W1 = [[num('w11'), num('w12')], [num('w21'), num('w22')]], b1 = [num('b1'), num('b2')], W2 = [[num('v1'), num('v2')]], b2 = [num('c')];
        const R_ = fwd(x, W1, b1, W2, b2, a), zs = [R_.z1[0], R_.z1[1], R_.z2[0]], as = [R_.h[0], R_.h[1], R_.y[0]];
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Write the data.', 'Data ezhudhunga.')}</div><div class="mh-sm">${tex(`x = \\begin{bmatrix}${nf(x[0])}\\\\${nf(x[1])}\\end{bmatrix},\\ W^{(1)} = \\begin{bmatrix}${nf(W1[0][0])} & ${nf(W1[0][1])}\\\\${nf(W1[1][0])} & ${nf(W1[1][1])}\\end{bmatrix},\\ b^{(1)} = \\begin{bmatrix}${nf(b1[0])}\\\\${nf(b1[1])}\\end{bmatrix},\\ W^{(2)} = [${nf(W2[0][0])}\\ \\ ${nf(W2[0][1])}],\\ b^{(2)} = ${nf(b2[0])}`)}</div></li>`;
        [0, 1].forEach(j => { h += `<li><div class="mh-st">${L2(`Hidden neuron ${j + 1}: row ${j + 1} of W⁽¹⁾ times x, plus b${j + 1}.`, `Hidden neuron ${j + 1}: W⁽¹⁾ row ${j + 1} × x, + b${j + 1}.`)}</div><div class="mh-sm">${tex(`z_${j + 1} = ${pn(W1[j][0])}(${nf(x[0])}) + ${pn(W1[j][1])}(${nf(x[1])}) + ${pn(b1[j])} = ${nf(W1[j][0] * x[0])} + ${pn(W1[j][1] * x[1])} + ${pn(b1[j])} = ${f4(R_.z1[j])}`)}</div></li>`; });
        h += `<li><div class="mh-st">${L2(`Activation (${a}) of each hidden sum.`, `Ovvoru hidden sum-kkum activation (${a}).`)}</div><div class="mh-sm">${tex(`h_1 = ${actTex(a, R_.z1[0], R_.h[0])}`)}</div><div class="mh-sm">${tex(`h_2 = ${actTex(a, R_.z1[1], R_.h[1])}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Output neuron: W⁽²⁾ times h, plus its bias.', 'Output neuron: W⁽²⁾ × h, + adhoda bias.')}</div><div class="mh-sm">${tex(`z_3 = ${pn(W2[0][0])}(${f4(R_.h[0])}) + ${pn(W2[0][1])}(${f4(R_.h[1])}) + ${pn(b2[0])} = ${f4(R_.z2[0])}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Output activation.', 'Output activation.')}</div><div class="mh-sm">${tex(`\\hat y = ${actTex(a, R_.z2[0], R_.y[0])}`)}</div></li></ol><div class="mh-ans">ŷ = ${f4(R_.y[0])}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
        const flat = zs.map(z => a === 'relu' ? z <= 0 : a === 'step' ? true : Math.abs(z) > 4), mx = Math.max(...zs.map(Math.abs));
        const z = (a === 'sigmoid' || a === 'tanh') && mx > 6 ? 'bad' : flat.some(Boolean) ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ All three neurons respond to small changes (largest |z| = ${f2(mx)}).`, `✅ Moonu neurons-um chinna changes-ku respond pannum (periya |z| = ${f2(mx)}).`) : z === 'bad' ? L2(`❌ |z| = ${f2(mx)}: badly saturated ${a} neuron, its slope is almost 0. Use smaller weights.`, `❌ |z| = ${f2(mx)}: romba saturated ${a} neuron, slope kittatthatta 0. Chinna weights use pannunga.`) : a === 'step' ? L2('⚠ Step activation: the slope is 0 everywhere, so it is fine for logic by hand (XOR) but cannot be trained by gradient descent.', '⚠ Step activation: ellaa idathulayum slope 0, so kaila logic-ku (XOR) sari, aana gradient descent-aal train panna mudiyaadhu.') : a === 'relu' ? L2('⚠ A ReLU neuron has z ≤ 0 for this input: output 0 and slope 0 ("dead" for this input).', '⚠ Indha input-ku oru ReLU neuron-ku z ≤ 0: output 0, slope 0 (indha input-ku "dead").') : L2(`⚠ A neuron has |z| > 4 (largest ${f2(mx)}): it is nearly saturated.`, `⚠ Oru neuron-ku |z| > 4 (periyadhu ${f2(mx)}): kittatthatta saturated.`)}</div>`;
        const names = [L2('hidden 1', 'hidden 1'), L2('hidden 2', 'hidden 2'), L2('output', 'output')];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('neuron', 'neuron')}</th><th>z</th><th>f(z)</th><th>f′(z)</th><th>zone</th></tr>${zs.map((zz, i) => `<tr class="${i === 2 ? 'cur' : ''}"><td>${names[i]}</td><td>${f4(zz)}</td><td>${f4(as[i])}</td><td>${f4(A.d(zz))}</td><td>${(a === 'sigmoid' || a === 'tanh') && Math.abs(zz) > 6 ? '❌' : flat[i] ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(x => { x.oninput = go; x.onchange = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'A NumPy forward pass with weight matrices', kind: 'Data written in the code',
    say: 'The 2-2-1 network of the slides is <b>written into the code</b>: the input x, the weight matrices W1 (2 × 2) and W2 (1 × 2) and the bias vectors. The program computes the hidden layer with one matrix product <code>W1 @ x + b1</code>, applies the sigmoid, then does the same for the output. Press <b>Trace step by step</b> and compare every printed number with the hand working (−0.2, 0.15 → 0.4502, 0.5374 → 0.5502).',
    say_tg: 'Slides-oda 2-2-1 network <b>code-laye ezhudhirukku</b>: input x, weight matrices W1 (2 × 2), W2 (1 × 2), bias vectors. Program hidden layer-a oru matrix product <code>W1 @ x + b1</code>-aal kandupidichu, sigmoid apply panni, output-kkum adhe pannum. <b>Trace step by step</b> press panni print aagura ovvoru number-ayum hand working-oda compare pannunga (−0.2, 0.15 → 0.4502, 0.5374 → 0.5502).',
    code: `import numpy as np

${PY_SIG}

${PY_FWD}

${PY_DATA}

z1 = W1 @ x + b1
print("z1 =", np.round(z1, 4))
h = sigmoid(z1)
print("h  =", np.round(h, 4))
print("y  =", np.round(forward(x, W1, b1, W2, b2), 4))
print("shapes:", W1.shape, b1.shape, W2.shape, b2.shape)`,
    vars: [['x', 'the input vector', 'written in the code', 'x = (0.5, 1.0)'], ['W1', 'hidden weights, one row per hidden neuron', '<code>np.array</code>, shape (2, 2)', 'W⁽¹⁾'], ['b1', 'hidden biases', 'shape (2,)', 'b⁽¹⁾'], ['z1', 'weighted sums of the hidden layer', '<code>W1 @ x + b1</code>', 'z⁽¹⁾ = (−0.2, 0.15)'], ['h', 'hidden outputs', '<code>sigmoid(z1)</code>, element by element', 'h = (0.4502, 0.5374)'], ['y', 'network output', 'forward(...) → sigmoid(W2 @ h + b2)', 'ŷ = 0.5502']],
    vars_tg: [['input vector', 'code-la ezhudhirukku'], ['hidden weights, hidden neuron-ku oru row', '<code>np.array</code>, shape (2, 2)'], ['hidden biases', 'shape (2,)'], ['hidden layer weighted sums', '<code>W1 @ x + b1</code>'], ['hidden outputs', '<code>sigmoid(z1)</code>, element by element'], ['network output', 'forward(...) → sigmoid(W2 @ h + b2)']],
    help: { problem: 'Compute the output of the 2-2-1 sigmoid network for x = (0.5, 1.0).',
      formulas: [[R`z^{(1)} = W^{(1)}x + b^{(1)},\ h = \sigma(z^{(1)}),\ \hat y = \sigma(W^{(2)}h + b^{(2)})`, L2s('forward pass', 'forward pass')]],
      steps: [['Matrix product.', R`W^{(1)}x = (0.1 - 0.4,\ 0.35 + 0.1) = (-0.3,\ 0.45)`], ['Add the biases.', R`z^{(1)} = (-0.2,\ 0.15)`], ['Sigmoid.', R`h = (0.4502,\ 0.5374)`], ['Output layer.', R`z^{(2)} = 0.2701 - 0.2687 + 0.2 = 0.2014,\ \hat y = 0.5502`]],
      answer: 'z1 = [−0.2, 0.15], h = [0.4502, 0.5374], y = [0.5502].',
      tg: { problem: 'x = (0.5, 1.0)-ku 2-2-1 sigmoid network-oda output kandupidinga.',
        steps: ['Matrix product.', 'Biases add.', 'Sigmoid.', 'Output layer.'],
        answer: 'z1 = [−0.2, 0.15], h = [0.4502, 0.5374], y = [0.5502].' } } },

  { t: 'A parameter counter for any topology', kind: 'Data typed by the user',
    say: 'The program reads the <b>layer sizes</b> from the input box (space separated), prints the shape of every weight matrix and the parameters of every layer, then the total. It also counts four other topologies from the slides. Change the input (try <code>4 3 2</code> or <code>784 256 128 10</code>) and run again.',
    say_tg: 'Program input box-la irundhu <b>layer sizes</b>-a (space vittu) padichu, ovvoru weight matrix shape-um, ovvoru layer parameters-um, appuram mottham print pannum. Slides-la irukura innum naalu topologies-ayum count pannum. Input-a maathi (<code>4 3 2</code> illa <code>784 256 128 10</code> try pannunga) thirumba run pannunga.',
    input: '784 128 10',
    code: `${PY_COUNT}

sizes = [int(v) for v in input("Layer sizes: ").split()]
print()
print("Topology:", "-".join(str(n) for n in sizes))
for l in range(1, len(sizes)):
    n_in, n_out = sizes[l - 1], sizes[l]
    print(f"Layer {l}: W is {n_out} x {n_in} -> {n_in * n_out} weights + {n_out} biases = {n_in * n_out + n_out}")
print("Total parameters:", count_params(sizes))

for s in [[4, 3, 2], [3, 4, 1], [10, 50, 1], [10, 10, 10, 10, 1]]:
    print(s, count_params(s))`,
    vars: [['sizes', 'the layer sizes typed by the user', '<code>input().split()</code>, each turned into an int', '(n₀, n₁, …, n_L)'], ['l', 'the weight layer being printed', '<code>range(1, len(sizes))</code>', 'l = 1 … L'], ['n_in, n_out', 'sizes of the two layers joined by W⁽ˡ⁾', '<code>sizes[l - 1], sizes[l]</code>', 'n_{l−1}, n_l'], ['total', 'running count inside count_params', '+ n_in × n_out + n_out for every pair', 'Σ (n_{l−1} + 1) n_l']],
    vars_tg: [['user type panna layer sizes', '<code>input().split()</code>, ovvonnum int-aa'], ['print aagura weight layer', '<code>range(1, len(sizes))</code>'], ['W⁽ˡ⁾ inaikkura rendu layers sizes', '<code>sizes[l - 1], sizes[l]</code>'], ['count_params-kulla running count', 'ovvoru jodi-kkum + n_in × n_out + n_out']],
    help: { problem: 'Count the parameters of 784-128-10 layer by layer, and of four smaller topologies.',
      formulas: [[R`P = \sum_l (n_{l-1}\, n_l + n_l)`, L2s('weights plus biases', 'weights + biases')]],
      steps: [['Layer 1: W is 128 × 784.', R`100\,352 + 128 = 100\,480`], ['Layer 2: W is 10 × 128.', R`1280 + 10 = 1290`], ['Total.', R`101\,770`], ['The other four.', R`4\text{-}3\text{-}2: 23,\ 3\text{-}4\text{-}1: 21,\ 10\text{-}50\text{-}1: 601,\ 10\text{-}10\text{-}10\text{-}10\text{-}1: 341`]],
      answer: '101770; then 23, 21, 601, 341.',
      tg: { problem: '784-128-10-oda parameters-a layer by layer, kooda naalu chinna topologies-ayum count pannunga.',
        steps: ['Layer 1: W 128 × 784.', 'Layer 2: W 10 × 128.', 'Mottham.', 'Matha naalu.'],
        answer: '101770; appuram 23, 21, 601, 341.' } } },

  { t: 'XOR with a 2-2-1 network: verify the truth table', kind: 'Data written in the code',
    say: 'The hand-chosen XOR network is <b>written into the code</b>: hidden row 1 = OR (1, 1, bias −0.5), row 2 = NAND (−1, −1, bias 1.5), output = AND (1, 1, bias −1.5). The loop pushes all four inputs through it with a step activation and prints the truth table. Then the same weights, multiplied by 20 inside a sigmoid, give nearly the same 0, 1, 1, 0: a smooth network that could be trained.',
    say_tg: 'Kaila choose panna XOR network <b>code-laye ezhudhirukku</b>: hidden row 1 = OR (1, 1, bias −0.5), row 2 = NAND (−1, −1, bias 1.5), output = AND (1, 1, bias −1.5). Loop naalu inputs-ayum step activation-oda anuppi truth table print pannum. Appuram adhe weights-a 20-aal multiply panni sigmoid-kulla vechaa kittatthatta adhe 0, 1, 1, 0 varum: train panna mudiyura smooth network.',
    code: `import numpy as np

def step(z):
    return (z > 0).astype(int)

W1 = np.array([[1, 1],      # hidden 1 = OR
               [-1, -1]])   # hidden 2 = NAND
b1 = np.array([-0.5, 1.5])
W2 = np.array([[1, 1]])     # output = AND
b2 = np.array([-1.5])

print("x1 x2 | h1 h2 | y  XOR")
for x1 in [0, 1]:
    for x2 in [0, 1]:
        x = np.array([x1, x2])
        h = step(W1 @ x + b1)
        y = step(W2 @ h + b2)[0]
        print(f" {x1}  {x2} |  {h[0]}  {h[1]} | {y}   {x1 ^ x2}")

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
H = sigmoid(20 * (X @ W1.T + b1))        # all four rows at once
Y = sigmoid(20 * (H @ W2.T + b2))
print("sigmoid version:", np.round(Y.ravel(), 3))`,
    vars: [['W1, b1', 'the OR row and the NAND row with their biases', 'hand-chosen', '[[1, 1], [−1, −1]], (−0.5, 1.5)'], ['W2, b2', 'the AND output neuron', 'hand-chosen', '[1, 1], −1.5'], ['h', 'hidden outputs (OR, NAND) for one input', '<code>step(W1 @ x + b1)</code>', '(h₁, h₂)'], ['y', 'network output', '<code>step(W2 @ h + b2)[0]</code>', 'ŷ = AND(h₁, h₂)'], ['X @ W1.T', 'all four inputs at once (rows of data)', 'batch form: X (4 × 2) @ W1ᵀ (2 × 2)', '4 × 2 hidden sums'], ['Y', 'sigmoid outputs for the four inputs', 'steep sigmoids instead of steps', '≈ (0, 1, 1, 0)']],
    vars_tg: [['OR row, NAND row, avanga biases-oda', 'kaila choose pannadhu'], ['AND output neuron', 'kaila choose pannadhu'], ['oru input-ku hidden outputs (OR, NAND)', '<code>step(W1 @ x + b1)</code>'], ['network output', '<code>step(W2 @ h + b2)[0]</code>'], ['naalu inputs-um ore thadava (data rows)', 'batch form: X (4 × 2) @ W1ᵀ (2 × 2)'], ['naalu inputs-ku sigmoid outputs', 'steps-ku badhila steep sigmoids']],
    help: { problem: 'Verify that the OR–NAND–AND network computes XOR, with steps and with steep sigmoids.',
      formulas: [[R`\hat y = \text{step}(h_1 + h_2 - 1.5),\ h_1 = \text{step}(x_1 + x_2 - 0.5),\ h_2 = \text{step}(-x_1 - x_2 + 1.5)`, L2s('the XOR network', 'XOR network')]],
      steps: [['(0, 0).', R`h = (0, 1),\ 0 + 1 - 1.5 < 0 \Rightarrow 0`], ['(0, 1) and (1, 0).', R`h = (1, 1),\ 1 + 1 - 1.5 > 0 \Rightarrow 1`], ['(1, 1).', R`h = (1, 0),\ 1 + 0 - 1.5 < 0 \Rightarrow 0`], ['Sigmoid version, row (0, 1).', R`\sigma(20 \times 0.5) = \sigma(10) = 0.99995 \Rightarrow \hat y = \sigma(20 \times 0.4999) \approx 1.000`]],
      answer: 'Both versions give 0, 1, 1, 0.',
      tg: { problem: 'OR–NAND–AND network XOR kandupidikkudhu nu steps-oda-um steep sigmoids-oda-um verify pannunga.',
        steps: ['(0, 0).', '(0, 1), (1, 0).', '(1, 1).', 'Sigmoid version, row (0, 1).'],
        answer: 'Rendu version-um 0, 1, 1, 0 kudukkum.' } } },

  { t: 'Drawing a network diagram with matplotlib', kind: 'Library: matplotlib',
    say: 'A small function draws any fully connected topology: circles for the nodes (blue input, green hidden, orange output) and one grey line for every connection, so the number of lines is the number of weights. Change <code>sizes</code> (try <code>[3, 5, 5, 2]</code>) and run again. The first run loads matplotlib (a few seconds).',
    say_tg: 'Oru chinna function endha fully connected topology-ayum varaiyum: nodes-ku circles (blue input, green hidden, orange output), ovvoru connection-kkum oru grey line, so lines ennikkai = weights ennikkai. <code>sizes</code>-a maathi (<code>[3, 5, 5, 2]</code> try pannunga) thirumba run pannunga. First run-la matplotlib load aaga konjam seconds aagum.',
    code: `import matplotlib.pyplot as plt

def draw_network(sizes, ax):
    pos = []                                   # (x, y) of every node, layer by layer
    for l, n in enumerate(sizes):
        ys = [(n - 1) / 2 - i for i in range(n)]
        pos.append([(l, y) for y in ys])
    for l in range(len(sizes) - 1):            # every connection = one weight
        for (x1, y1) in pos[l]:
            for (x2, y2) in pos[l + 1]:
                ax.plot([x1, x2], [y1, y2], color="grey", linewidth=0.8, zorder=1)
    colours = ["#2e44b8"] + ["#0f766e"] * (len(sizes) - 2) + ["#d97706"]
    for l, layer in enumerate(pos):
        for (x, y) in layer:
            ax.add_patch(plt.Circle((x, y), 0.18, color=colours[l], zorder=2))
    top = max(sizes) / 2
    ax.set_xlim(-0.5, len(sizes) - 0.5)
    ax.set_ylim(-top, top)
    ax.set_aspect("equal")
    ax.axis("off")

sizes = [4, 3, 2]
P = sum((a + 1) * b for a, b in zip(sizes, sizes[1:]))
W = sum(a * b for a, b in zip(sizes, sizes[1:]))
fig, ax = plt.subplots(figsize=(5, 4))
draw_network(sizes, ax)
ax.set_title(f"Topology {sizes}: {W} lines (weights), {P} parameters")
plt.show()
print("weights:", W, " parameters:", P)`,
    vars: [['sizes', 'the topology to draw', 'written in the code', '[4, 3, 2]'], ['pos', 'list of layers, each a list of (x, y) node centres', 'x = layer number, y spread around 0', 'layout'], ['ax.plot', 'one grey line per pair of nodes in neighbouring layers', 'two nested loops over pos[l] and pos[l + 1]', 'n_{l−1} × n_l lines'], ['plt.Circle', 'one coloured circle per node', 'added with ax.add_patch', 'nodes'], ['W', 'number of lines = weights', 'Σ a × b over neighbouring sizes', '18'], ['P', 'weights + biases', 'Σ (a + 1) × b', '23']],
    vars_tg: [['varaiya vendiya topology', 'code-la ezhudhirukku'], ['layers list, ovvonnum (x, y) node centres list', 'x = layer number, y 0-ah suthi'], ['pakkathu layers-la ovvoru node jodi-kkum oru grey line', 'pos[l], pos[l + 1] mela rendu nested loops'], ['node-ku oru colour circle', 'ax.add_patch-aal add'], ['lines ennikkai = weights', 'pakkathu sizes mela Σ a × b'], ['weights + biases', 'Σ (a + 1) × b']],
    help: { problem: 'Draw the 4-3-2 network and check that the number of lines equals the number of weights.',
      formulas: [[R`\#\text{lines} = \sum_l n_{l-1} n_l`, L2s('one line per weight', 'weight-ku oru line')]],
      steps: [['Lines between layers 0 and 1.', R`4 \times 3 = 12`], ['Lines between layers 1 and 2.', R`3 \times 2 = 6`], ['All lines.', R`12 + 6 = 18`], ['Add the 5 biases (not drawn).', R`18 + 5 = 23`]],
      answer: '18 lines (weights), 23 parameters.',
      tg: { problem: '4-3-2 network-a varaiyunga, lines ennikkai = weights ennikkai nu check pannunga.',
        steps: ['Layers 0, 1 naduvula lines.', 'Layers 1, 2 naduvula lines.', 'Ella lines.', '5 biases add (varaiyala).'],
        answer: '18 lines (weights), 23 parameters.' } } },

  { t: 'scikit-learn MLPClassifier: hidden_layer_sizes and coefs_', kind: 'Library: scikit-learn',
    say: 'A real-world use. <code>MLPClassifier</code> builds a fully connected network from <code>hidden_layer_sizes</code> (only the hidden part: the input and output sizes come from the data). First it learns XOR with 4 hidden neurons. Then it reads <b>handwritten digits</b> (8 × 8 = 64 pixels, 10 classes, like the PIN-code story but smaller) with four topologies, printing the shapes of <code>coefs_</code>, the parameter count and the test accuracy. Note: <code>coefs_[l]</code> has shape <b>(n_in, n_out)</b>, the transpose of our W. Press <b>Run</b> (training takes a few seconds).',
    say_tg: 'Real-world use. <code>MLPClassifier</code> <code>hidden_layer_sizes</code>-la irundhu fully connected network kattum (hidden part mattum: input, output sizes data-la irundhu varum). Modhalla 4 hidden neurons-oda XOR learn pannum. Appuram <b>kaila ezhudhuna digits</b>-a (8 × 8 = 64 pixels, 10 classes, PIN-code story maadhiri aana chinnadhu) naalu topologies-oda padichu, <code>coefs_</code> shapes, parameter count, test accuracy print pannum. Note: <code>coefs_[l]</code> shape <b>(n_in, n_out)</b>, namma W-oda transpose. <b>Run</b> press pannunga (training-ku konjam seconds aagum).',
    code: `import warnings
warnings.filterwarnings("ignore")
import numpy as np
from sklearn.neural_network import MLPClassifier
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

# 1. XOR: 2 inputs -> 4 hidden -> 1 output
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([0, 1, 1, 0])
xor = MLPClassifier(hidden_layer_sizes=(4,), activation="tanh", solver="lbfgs",
                    max_iter=1000, random_state=0)
xor.fit(X, y)
print("XOR predictions:", xor.predict(X))
print("XOR coefs_ shapes:", [W.shape for W in xor.coefs_])

# 2. Handwritten digits: 64 pixels -> hidden -> 10 classes
Xd, yd = load_digits(return_X_y=True)
Xd = Xd / 16.0
Xtr, Xte, ytr, yte = train_test_split(Xd, yd, test_size=0.25, random_state=0)
print("training examples:", len(Xtr))
for hidden in [(2,), (8,), (32,), (32, 16)]:
    clf = MLPClassifier(hidden_layer_sizes=hidden, max_iter=500, random_state=0)
    clf.fit(Xtr, ytr)
    P = sum(W.size for W in clf.coefs_) + sum(b.size for b in clf.intercepts_)
    print(hidden, [W.shape for W in clf.coefs_], "params", P,
          "test accuracy", round(clf.score(Xte, yte), 3))`,
    vars: [['hidden_layer_sizes', 'sizes of the hidden layers only', 'a tuple: (4,) = one layer of 4, (32, 16) = two layers', 'n₁, …, n_{L−1}'], ['coefs_', 'list of weight matrices, one per layer', 'learnt by fit; shape (n_in, n_out)', 'W⁽ˡ⁾ᵀ'], ['intercepts_', 'list of bias vectors', 'learnt by fit; shape (n_out,)', 'b⁽ˡ⁾'], ['P', 'parameter count', 'sum of the sizes of all coefs_ and intercepts_', 'Σ (n_{l−1} + 1) n_l'], ['score', 'accuracy on the test pictures', '<code>clf.score(Xte, yte)</code>', 'fraction correct']],
    vars_tg: [['hidden layers sizes mattum', 'tuple: (4,) = 4 irukura oru layer, (32, 16) = rendu layers'], ['weight matrices list, layer-ku onnu', 'fit learn pannum; shape (n_in, n_out)'], ['bias vectors list', 'fit learn pannum; shape (n_out,)'], ['parameter count', 'ella coefs_, intercepts_ sizes-oda sum'], ['test pictures-la accuracy', '<code>clf.score(Xte, yte)</code>']],
    help: { problem: 'For 64 inputs and 10 classes, give the coefs_ shapes and parameter counts of hidden_layer_sizes (2,), (8,), (32,), (32, 16).',
      formulas: [[R`\text{coefs\_}[l].\text{shape} = (n_l, n_{l+1}),\quad P = \sum (n_l + 1)\, n_{l+1}`, L2s('scikit-learn stores Wᵀ', 'scikit-learn Wᵀ store pannum')]],
      steps: [['(2,): shapes (64, 2), (2, 10).', R`65 \times 2 + 3 \times 10 = 130 + 30 = 160`], ['(8,): shapes (64, 8), (8, 10).', R`65 \times 8 + 9 \times 10 = 520 + 90 = 610`], ['(32,): shapes (64, 32), (32, 10).', R`65 \times 32 + 33 \times 10 = 2080 + 330 = 2410`], ['(32, 16): shapes (64, 32), (32, 16), (16, 10).', R`2080 + 33 \times 16 + 17 \times 10 = 2080 + 528 + 170 = 2778`], ['Accuracy: 2 hidden units underfit (about 0.67); 8 or more reach about 0.95 to 0.97.', R`1347 \text{ training pictures}`]],
      answer: '160, 610, 2410, 2778 parameters; the 2-unit network is too small, the others score about 0.95 – 0.97.',
      tg: { problem: '64 inputs, 10 classes-ku hidden_layer_sizes (2,), (8,), (32,), (32, 16)-oda coefs_ shapes, parameter counts sollunga.',
        steps: ['(2,): shapes (64, 2), (2, 10).', '(8,): shapes (64, 8), (8, 10).', '(32,): shapes (64, 32), (32, 10).', '(32, 16): shapes (64, 32), (32, 16), (16, 10).', 'Accuracy: 2 hidden units underfit (kittatthatta 0.67); 8 illa adhigam kittatthatta 0.95 – 0.97.'],
        answer: '160, 610, 2410, 2778 parameters; 2-unit network romba chinnadhu, matha ellam kittatthatta 0.95 – 0.97.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
W = np.zeros((3, 4))
x = np.ones(4)
print((W @ x).shape)`, opts: ['(3,)', '(4,)', '(3, 4)'], ans: '(3,)',
    why: 'A (3 × 4) matrix times a vector of 4 numbers gives 3 numbers: one weighted sum per row (neuron). This is a layer of 3 neurons with 4 inputs.',
    why_tg: '(3 × 4) matrix × 4 numbers vector = 3 numbers: row (neuron)-ku oru weighted sum. Idhu 4 inputs, 3 neurons irukura layer.' },
  { lv: 'b', code: `sizes = [4, 3, 2]
print(sum((a + 1) * b for a, b in zip(sizes, sizes[1:])))`, opts: ['23', '18', '27'], ans: '23',
    why: 'zip gives the pairs (4, 3) and (3, 2). (4 + 1) × 3 = 15 and (3 + 1) × 2 = 8; 15 + 8 = 23. (18 forgets the biases; 27 wrongly gives the 4 input nodes biases too.)',
    why_tg: 'zip (4, 3), (3, 2) jodigala kudukkum. (4 + 1) × 3 = 15, (3 + 1) × 2 = 8; 15 + 8 = 23. (18 biases-a marandhudum; 27 input nodes-kkum thappaa bias kudukkum.)' },
  { lv: 'b', code: `import numpy as np
z = np.array([-0.2, 0.0, 0.15])
print(np.round(1 / (1 + np.exp(-z)), 4))`, opts: ['[0.4502 0.5    0.5374]', '[0.5498 0.5    0.4626]', '[-0.2   0.     0.15  ]'], ans: '[0.4502 0.5    0.5374]',
    why: 'np.exp works on the whole array, so the sigmoid is applied to each entry: σ(−0.2) = 0.4502, σ(0) = 0.5, σ(0.15) = 0.5374 — the hidden values of our example. NumPy pads the printed numbers to the same width.',
    why_tg: 'np.exp mottha array-layum work aagum, so ovvoru entry-kkum sigmoid: σ(−0.2) = 0.4502, σ(0) = 0.5, σ(0.15) = 0.5374 — namma example-oda hidden values. NumPy print aagura numbers-a same width-ku pad pannum.' },
  { lv: 'a', code: `import numpy as np
W1 = np.ones((3, 4))
W2 = np.ones((2, 3))
print((W2 @ W1).shape, (W2 @ W1)[0, 0])`, opts: ['(2, 4) 3.0', '(4, 2) 3.0', '(2, 4) 12.0'], ans: '(2, 4) 3.0',
    why: '(2 × 3)(3 × 4) = (2 × 4). Each entry is a row of three 1s dotted with a column of three 1s = 3.0. This is the single matrix that two linear layers (4 → 3 → 2) collapse into.',
    why_tg: '(2 × 3)(3 × 4) = (2 × 4). Ovvoru entry-um moonu 1-oda row · moonu 1-oda column = 3.0. Rendu linear layers (4 → 3 → 2) collapse aagura ore matrix idhu.' },
  { lv: 'a', code: `def step(z):
    return 1 if z > 0 else 0

out = []
for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]:
    h1 = step(a + b - 0.5)
    h2 = step(-a - b + 1.5)
    out.append(step(h1 + h2 - 1.5))
print(out)`, opts: ['[0, 1, 1, 0]', '[0, 1, 1, 1]', '[1, 0, 0, 1]'], ans: '[0, 1, 1, 0]',
    why: 'h1 is OR, h2 is NAND, and the output fires only if both fire (AND). Only (0, 1) and (1, 0) make both 1, so the list is XOR. [0, 1, 1, 1] would be OR alone.',
    why_tg: 'h1 = OR, h2 = NAND, rendum fire aanaa mattum output fire (AND). (0, 1), (1, 0) mattum rendaiyum 1 aakkum, so list = XOR. [0, 1, 1, 1] OR mattum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'How many parameters (weights + biases) does a fully connected <b>3-4-1</b> network have?', ans: 21, tol: 0, unit: 'parameters', hint: '(inputs + 1) × neurons for each layer, then add.',
    trap: v => v === 16 ? 'That is the weights only (12 + 4). Add one bias per hidden and output neuron.' : v === 24 ? 'Input nodes do not have biases. Only 4 + 1 = 5 biases.' : '',
    steps: [['Hidden layer.', R`(3 + 1) \times 4 = 16`], ['Output layer.', R`(4 + 1) \times 1 = 5`], ['Total.', R`16 + 5 = 21`]], answer: '21 parameters',
    tg: { q: 'Fully connected <b>3-4-1</b> network-la evlo parameters (weights + biases)?', hint: 'Ovvoru layer-kkum (inputs + 1) × neurons, appuram add.', steps: ['Hidden layer.', 'Output layer.', 'Mottham.'], answer: '21 parameters', trap: 'Adhu weights mattum (12 + 4). Ovvoru hidden, output neuron-kkum oru bias serunga.' } },
  { lv: 'b', q: 'In the PIN-code network <b>784-128-10</b>, how many <b>weights</b> are in the matrix W⁽²⁾ between the hidden layer and the output layer?', ans: 1280, tol: 0, unit: 'weights', hint: 'W⁽²⁾ has one row per output neuron and one column per hidden neuron.',
    trap: v => v === 1290 ? 'That includes the 10 biases. The question asks for the weights in the matrix only.' : v === 100352 ? 'That is W⁽¹⁾ (784 × 128). W⁽²⁾ joins 128 hidden neurons to 10 outputs.' : '',
    steps: [['Shape of W⁽²⁾.', R`10 \times 128`], ['Entries.', R`10 \times 128 = 1280`]], answer: '1280 weights',
    tg: { q: 'PIN-code network <b>784-128-10</b>-la hidden layer-kkum output layer-kkum naduvula irukura W⁽²⁾ matrix-la evlo <b>weights</b>?', hint: 'W⁽²⁾-la output neuron-ku oru row, hidden neuron-ku oru column.', steps: ['W⁽²⁾ shape.', 'Entries.'], answer: '1280 weights', trap: 'Adhula 10 biases-um irukku. Question matrix-la irukura weights mattum kekkudhu.' } },
  { lv: 'b', q: 'Total number of parameters of the <b>784-128-10</b> network?', ans: 101770, tol: 0, unit: 'parameters', hint: '(784 + 1) × 128 + (128 + 1) × 10.',
    trap: v => v === 101632 ? 'You forgot the 128 + 10 = 138 biases.' : '',
    steps: [['Layer 1.', R`785 \times 128 = 100\,480`], ['Layer 2.', R`129 \times 10 = 1290`], ['Total.', R`100\,480 + 1290 = 101\,770`]], answer: '1,01,770 parameters',
    tg: { q: '<b>784-128-10</b> network-oda mottha parameters?', hint: '(784 + 1) × 128 + (128 + 1) × 10.', steps: ['Layer 1.', 'Layer 2.', 'Mottham.'], answer: '1,01,770 parameters', trap: '128 + 10 = 138 biases-a marandhuteenga.' } },
  { lv: 'a', q: `A sigmoid neuron has weights ${tex(R`w = (0.5, -1)`, false)}, bias 0.2 and gets ${tex(R`x = (2, 1)`, false)}. What is its <b>output</b> (4 decimals)?`, ans: 0.5498, tol: 0.0006, unit: '', hint: 'z = 0.5 × 2 + (−1) × 1 + 0.2, then σ(z) = 1 / (1 + e^(−z)).',
    trap: v => Math.abs(v - 0.2) < 0.001 ? 'That is z, the weighted sum. Apply the sigmoid to it.' : Math.abs(v - 0.4502) < 0.001 ? 'That is σ(−0.2). Check the sign: z = +0.2.' : '',
    steps: [['Weighted sum.', R`z = 1 - 1 + 0.2 = 0.2`], ['Sigmoid.', R`\sigma(0.2) = \frac{1}{1 + e^{-0.2}} = \frac{1}{1.8187} = 0.5498`]], answer: '0.5498',
    tg: { q: `Oru sigmoid neuron-ku weights ${tex(R`w = (0.5, -1)`, false)}, bias 0.2, input ${tex(R`x = (2, 1)`, false)}. Adhoda <b>output</b> enna (4 decimals)?`, hint: 'z = 0.5 × 2 + (−1) × 1 + 0.2, appuram σ(z) = 1 / (1 + e^(−z)).', steps: ['Weighted sum.', 'Sigmoid.'], answer: '0.5498', trap: 'Adhu z, weighted sum. Adhukku sigmoid apply pannunga.' } },
  { lv: 'a', q: 'In the XOR network (OR: 1, 1, −0.5; NAND: −1, −1, 1.5; AND: 1, 1, −1.5) with step neurons, what is the <b>weighted sum of the output neuron</b> for input (1, 1)?', ans: -0.5, tol: 0.001, unit: '', hint: 'First h₁ = OR(1, 1) and h₂ = NAND(1, 1); then z = h₁ + h₂ − 1.5.',
    trap: v => Math.abs(v - 0.5) < 0.001 ? 'That is the sum for (0, 1) or (1, 0), where both hidden neurons fire. For (1, 1) the NAND neuron is off.' : Math.abs(v - 1.5) < 0.001 ? 'That is the OR neuron\'s sum. The question asks for the output neuron.' : '',
    steps: [['OR neuron.', R`1 + 1 - 0.5 = 1.5 > 0 \Rightarrow h_1 = 1`], ['NAND neuron.', R`-1 - 1 + 1.5 = -0.5 \le 0 \Rightarrow h_2 = 0`], ['Output sum.', R`1 + 0 - 1.5 = -0.5`]], answer: '−0.5 (so the output is 0)',
    tg: { q: 'XOR network-la (OR: 1, 1, −0.5; NAND: −1, −1, 1.5; AND: 1, 1, −1.5) step neurons-oda, input (1, 1)-ku <b>output neuron-oda weighted sum</b> enna?', hint: 'Modhalla h₁ = OR(1, 1), h₂ = NAND(1, 1); appuram z = h₁ + h₂ − 1.5.', steps: ['OR neuron.', 'NAND neuron.', 'Output sum.'], answer: '−0.5 (so output 0)', trap: 'Adhu (0, 1) illa (1, 0)-oda sum, anga rendu hidden-um fire aagum. (1, 1)-ku NAND off.' } },
  { lv: 'a', q: 'How many parameters does the deep, narrow network <b>10-10-10-10-1</b> have?', ans: 341, tol: 0, unit: 'parameters', hint: 'Three layers of (10 + 1) × 10, then (10 + 1) × 1.',
    trap: v => v === 310 ? 'That is the weights only. Add 10 + 10 + 10 + 1 = 31 biases.' : v === 601 ? 'That is the wide network 10-50-1.' : '',
    steps: [['Three hidden layers.', R`3 \times (10 + 1) \times 10 = 330`], ['Output layer.', R`(10 + 1) \times 1 = 11`], ['Total.', R`330 + 11 = 341`]], answer: '341 parameters (the wide 10-50-1 has 601)',
    tg: { q: 'Deep, narrow network <b>10-10-10-10-1</b>-la evlo parameters?', hint: 'Moonu layers (10 + 1) × 10, appuram (10 + 1) × 1.', steps: ['Moonu hidden layers.', 'Output layer.', 'Mottham.'], answer: '341 parameters (wide 10-50-1-la 601)', trap: 'Adhu weights mattum. 10 + 10 + 10 + 1 = 31 biases serunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Parameters of a 4-3-2 network', q: 'A fully connected network has 4 inputs, one hidden layer of 3 neurons and 2 outputs. Count its parameters box by box.',
    steps: [{ l: 'Weights in W⁽¹⁾ (3 × 4):', pre: R`3 \times 4 =`, ans: 12, tol: 0, hint: 'One weight per line from 4 inputs to 3 hidden neurons.' },
      { l: 'Biases of the hidden layer:', pre: R`|b^{(1)}| =`, ans: 3, tol: 0, hint: 'One per hidden neuron.' },
      { l: 'Weights in W⁽²⁾ (2 × 3):', pre: R`2 \times 3 =`, ans: 6, tol: 0, hint: 'From 3 hidden neurons to 2 outputs.' },
      { l: 'Biases of the output layer:', pre: R`|b^{(2)}| =`, ans: 2, tol: 0, hint: 'One per output neuron.' },
      { l: 'Total parameters:', pre: R`P =`, ans: 23, tol: 0, hint: '12 + 3 + 6 + 2.' }],
    answer: '12 + 3 + 6 + 2 = 23 parameters.',
    tg: { t: '4-3-2 network-oda parameters', q: 'Oru fully connected network-ku 4 inputs, 3 neurons irukura oru hidden layer, 2 outputs. Adhoda parameters-a box by box count pannunga.',
      steps: ['W⁽¹⁾ (3 × 4)-la weights:', 'Hidden layer biases:', 'W⁽²⁾ (2 × 3)-la weights:', 'Output layer biases:', 'Mottha parameters:'],
      hints: ['4 inputs-la irundhu 3 hidden neurons-ku line-ku oru weight.', 'Hidden neuron-ku onnu.', '3 hidden neurons-la irundhu 2 outputs-ku.', 'Output neuron-ku onnu.', '12 + 3 + 6 + 2.'], answer: '12 + 3 + 6 + 2 = 23 parameters.' } },
  { lv: 'a', t: 'A full forward pass through the 2-2-1 network', q: 'x = (0.5, 1.0), W⁽¹⁾ = [[0.2, −0.4], [0.7, 0.1]], b⁽¹⁾ = (0.1, −0.3), W⁽²⁾ = [0.6, −0.5], b⁽²⁾ = 0.2, sigmoid everywhere. Give 4 decimals.',
    steps: [{ l: 'Weighted sum of hidden neuron 1:', pre: R`z_1 =`, ans: -0.2, tol: 0.0006, hint: '0.2 × 0.5 + (−0.4) × 1.0 + 0.1.' },
      { l: 'Weighted sum of hidden neuron 2:', pre: R`z_2 =`, ans: 0.15, tol: 0.0006, hint: '0.7 × 0.5 + 0.1 × 1.0 − 0.3.' },
      { l: 'Output of hidden neuron 1:', pre: R`h_1 = \sigma(z_1) =`, ans: 0.4502, tol: 0.0006, hint: '1 / (1 + e^{0.2}) = 1 / 2.2214.' },
      { l: 'Output of hidden neuron 2:', pre: R`h_2 = \sigma(z_2) =`, ans: 0.5374, tol: 0.0006, hint: '1 / (1 + e^{−0.15}) = 1 / 1.8607.' },
      { l: 'Weighted sum of the output neuron:', pre: R`z_3 =`, ans: 0.2014, tol: 0.0006, hint: '0.6 × 0.4502 − 0.5 × 0.5374 + 0.2.' },
      { l: 'Network output:', pre: R`\hat y = \sigma(z_3) =`, ans: 0.5502, tol: 0.0006, hint: '1 / (1 + e^{−0.2014}) = 1 / 1.8176.' }],
    answer: 'z = (−0.2, 0.15), h = (0.4502, 0.5374), z₃ = 0.2014, ŷ = 0.5502.',
    tg: { t: '2-2-1 network vazhiyaa full forward pass', q: 'x = (0.5, 1.0), W⁽¹⁾ = [[0.2, −0.4], [0.7, 0.1]], b⁽¹⁾ = (0.1, −0.3), W⁽²⁾ = [0.6, −0.5], b⁽²⁾ = 0.2, ellaa idathulayum sigmoid. 4 decimals kudunga.',
      steps: ['Hidden neuron 1 weighted sum:', 'Hidden neuron 2 weighted sum:', 'Hidden neuron 1 output:', 'Hidden neuron 2 output:', 'Output neuron weighted sum:', 'Network output:'],
      hints: ['0.2 × 0.5 + (−0.4) × 1.0 + 0.1.', '0.7 × 0.5 + 0.1 × 1.0 − 0.3.', '1 / (1 + e^{0.2}) = 1 / 2.2214.', '1 / (1 + e^{−0.15}) = 1 / 1.8607.', '0.6 × 0.4502 − 0.5 × 0.5374 + 0.2.', '1 / (1 + e^{−0.2014}) = 1 / 1.8176.'], answer: 'z = (−0.2, 0.15), h = (0.4502, 0.5374), z₃ = 0.2014, ŷ = 0.5502.' } },
  { lv: 'a', t: 'One row of the XOR network', q: 'XOR network with step neurons (1 if z > 0): OR (1, 1, bias −0.5), NAND (−1, −1, bias 1.5), AND output (1, 1, bias −1.5). Input (0, 1).',
    steps: [{ l: 'Weighted sum of the OR neuron:', pre: R`z_{OR} =`, ans: 0.5, tol: 0.001, hint: '0 + 1 − 0.5.' },
      { l: 'Its output:', pre: R`h_1 =`, ans: 1, tol: 0, hint: '0.5 > 0.' },
      { l: 'Weighted sum of the NAND neuron:', pre: R`z_{NAND} =`, ans: 0.5, tol: 0.001, hint: '−0 − 1 + 1.5.' },
      { l: 'Its output:', pre: R`h_2 =`, ans: 1, tol: 0, hint: '0.5 > 0.' },
      { l: 'Weighted sum of the output neuron:', pre: R`z_{out} =`, ans: 0.5, tol: 0.001, hint: 'h₁ + h₂ − 1.5 = 1 + 1 − 1.5.' },
      { l: 'Network output:', pre: R`\hat y =`, ans: 1, tol: 0, hint: '0.5 > 0, and XOR(0, 1) = 1.' }],
    answer: 'z_OR = 0.5 → 1, z_NAND = 0.5 → 1, z_out = 0.5 → ŷ = 1 = XOR(0, 1).',
    tg: { t: 'XOR network-oda oru row', q: 'Step neurons (z > 0-na 1) irukura XOR network: OR (1, 1, bias −0.5), NAND (−1, −1, bias 1.5), AND output (1, 1, bias −1.5). Input (0, 1).',
      steps: ['OR neuron weighted sum:', 'Adhoda output:', 'NAND neuron weighted sum:', 'Adhoda output:', 'Output neuron weighted sum:', 'Network output:'],
      hints: ['0 + 1 − 0.5.', '0.5 > 0.', '−0 − 1 + 1.5.', '0.5 > 0.', 'h₁ + h₂ − 1.5 = 1 + 1 − 1.5.', '0.5 > 0, XOR(0, 1) = 1.'], answer: 'z_OR = 0.5 → 1, z_NAND = 0.5 → 1, z_out = 0.5 → ŷ = 1 = XOR(0, 1).' } },
];

/* ---------- Try it yourself ---------- */
const PY_EXLAYERS = `[(np.array([[0.2, -0.4], [0.7, 0.1]]), np.array([0.1, -0.3])), (np.array([[0.6, -0.5]]), np.array([0.2]))]`;
const PROJ_HEAD = `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def step(z):
    return (z > 0).astype(float)
`;
const PROJ_MAIN = `
net = init_network([4, 3, 2], seed=0)
describe(net)
x = np.array([1.0, 0.5, -0.5, 2.0])
print("output:", np.round(forward(x, net, sigmoid), 4))

xor_net = [(np.array([[1, 1], [-1, -1]]), np.array([-0.5, 1.5])),
           (np.array([[1, 1]]), np.array([-1.5]))]
print("XOR:", [int(forward(np.array([a, b]), xor_net, step)[0]) for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]])`;

const TRYIT = [
  { label: 'Basic', title: 'Count the parameters of any topology', task: 'Complete <code>count_params(sizes)</code>: for every pair of neighbouring layers add the weights (n_in × n_out) and the biases (n_out). The checks call it with other topologies too.',
    starter: `def count_params(sizes):
    total = 0
    # for every pair of neighbouring layers (n_in, n_out):
    #     add the weights n_in * n_out and the biases n_out
    return total

print("Parameters:", count_params([4, 3, 2]))`, input: '',
    tests: [['4-3-2 → 23', 'count_params([4, 3, 2]) == 23'], ['784-128-10 → 101770', 'count_params([784, 128, 10]) == 101770'], ['two hidden layers: 2-5-5-1 → 51', 'count_params([2, 5, 5, 1]) == 51'], ['single layer 2-1 → 3', 'count_params([2, 1]) == 3'], ['prints Parameters: 23', /Parameters:\s*23\b/]],
    hint: 'for n_in, n_out in zip(sizes, sizes[1:]): total = total + n_in * n_out + n_out',
    sol: `def count_params(sizes):
    total = 0
    for n_in, n_out in zip(sizes, sizes[1:]):
        total = total + n_in * n_out + n_out
    return total

print("Parameters:", count_params([4, 3, 2]))`,
    tg: { task: '<code>count_params(sizes)</code>-a complete pannunga: pakkathu pakkathu irukura ovvoru layer jodi-kkum weights (n_in × n_out), biases (n_out) add pannunga. Checks vera topologies-oda-um call pannum.', plan: 'zip(sizes, sizes[1:]) jodigala kudukkum → ovvoru jodi-kkum n_in * n_out + n_out add → total return.', hint: 'for n_in, n_out in zip(sizes, sizes[1:]): total = total + n_in * n_out + n_out' } },

  { label: 'Basic', title: 'Shapes of the weight matrices', task: 'Write <code>weight_shapes(sizes)</code> that returns a list of tuples <code>(n_out, n_in)</code>, one per weight layer (our convention: rows = neurons of the layer). For [4, 3, 2] it must return [(3, 4), (2, 3)].',
    starter: `def weight_shapes(sizes):
    shapes = []
    # one tuple (n_out, n_in) for every pair of neighbouring layers
    return shapes

print(weight_shapes([4, 3, 2]))`, input: '',
    tests: [['4-3-2 → [(3, 4), (2, 3)]', 'weight_shapes([4, 3, 2]) == [(3, 4), (2, 3)]'], ['784-128-10', 'weight_shapes([784, 128, 10]) == [(128, 784), (10, 128)]'], ['2-5-5-1: three matrices, the middle one (5, 5)', 'len(weight_shapes([2, 5, 5, 1])) == 3 and weight_shapes([2, 5, 5, 1])[1] == (5, 5) and weight_shapes([2, 5, 5, 1])[0] == (5, 2)'], ['prints [(3, 4), (2, 3)]', /\[\(3, 4\), \(2, 3\)\]/]],
    hint: 'for n_in, n_out in zip(sizes, sizes[1:]): shapes.append((n_out, n_in))',
    sol: `def weight_shapes(sizes):
    shapes = []
    for n_in, n_out in zip(sizes, sizes[1:]):
        shapes.append((n_out, n_in))
    return shapes

print(weight_shapes([4, 3, 2]))`,
    tg: { task: '<code>weight_shapes(sizes)</code> ezhudhunga: ovvoru weight layer-kkum oru <code>(n_out, n_in)</code> tuple list return pannanum (namma convention: rows = layer-oda neurons). [4, 3, 2]-ku [(3, 4), (2, 3)] return aaganum.', plan: 'zip-la jodigal → ovvonnukkum (n_out, n_in) append. Order kavanam: n_out first.', hint: 'for n_in, n_out in zip(sizes, sizes[1:]): shapes.append((n_out, n_in))' } },

  { label: 'Basic', title: 'One dense layer in NumPy', task: 'Complete <code>dense(x, W, b)</code>: return the sigmoid of <code>W @ x + b</code> (all neurons of the layer at once). The program prints the hidden layer of the slides\' example, which must be [0.4502 0.5374].',
    starter: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def dense(x, W, b):
    # weighted sums of all neurons (matrix @ vector), plus the bias, then sigmoid
    return x

x = np.array([0.5, 1.0])
W1 = np.array([[0.2, -0.4], [0.7, 0.1]])
b1 = np.array([0.1, -0.3])
print(np.round(dense(x, W1, b1), 4))`, input: '',
    tests: [['hidden layer of the example', 'np.shape(dense(x, W1, b1)) == (2,) and np.allclose(dense(x, W1, b1), [0.4502, 0.5374], atol=1e-4)'], ['3 neurons, 2 inputs → 3 outputs', 'np.shape(dense(np.array([1.0, 2.0]), np.ones((3, 2)), np.zeros(3))) == (3,)'], ['other numbers: z = 1 − 2 + 0.5 = −0.5', 'np.shape(dense(np.array([1.0, 2.0]), np.array([[1.0, -1.0]]), np.array([0.5]))) == (1,) and np.allclose(dense(np.array([1.0, 2.0]), np.array([[1.0, -1.0]]), np.array([0.5])), [1 / (1 + np.exp(0.5))])'], ['prints [0.4502 0.5374]', /\[0\.4502 0\.5374\]/]],
    hint: 'return sigmoid(W @ x + b)',
    sol: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def dense(x, W, b):
    return sigmoid(W @ x + b)

x = np.array([0.5, 1.0])
W1 = np.array([[0.2, -0.4], [0.7, 0.1]])
b1 = np.array([0.1, -0.3])
print(np.round(dense(x, W1, b1), 4))`,
    tg: { task: '<code>dense(x, W, b)</code>-a complete pannunga: <code>W @ x + b</code>-oda sigmoid-a return pannanum (layer-oda ella neurons-um ore thadava). Program slides example-oda hidden layer-a print pannum, adhu [0.4502 0.5374]-aa irukkanum.', plan: 'W @ x (matrix × vector) → + b → sigmoid. * use pannaadheenga, @ use pannunga.', hint: 'return sigmoid(W @ x + b)' } },

  { label: 'Challenge', title: 'A forward pass through any number of layers', task: 'Write <code>forward(x, layers)</code>, where <code>layers</code> is a list of <code>(W, b)</code> pairs: start with h = x and, for every layer, set h = sigmoid(W @ h + b). Return the last h. The checks use networks with 1, 2 and 3 weight layers.',
    starter: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, layers):
    # layers is a list of (W, b) pairs; push h through every layer
    h = x
    return h

layers = [(np.array([[0.2, -0.4], [0.7, 0.1]]), np.array([0.1, -0.3])),
          (np.array([[0.6, -0.5]]), np.array([0.2]))]
print(np.round(forward(np.array([0.5, 1.0]), layers), 4))`, input: '',
    tests: [['2-2-1 example → 0.5502', `np.shape(forward(np.array([0.5, 1.0]), ${PY_EXLAYERS})) == (1,) and abs(forward(np.array([0.5, 1.0]), ${PY_EXLAYERS})[0] - 0.5502) < 1e-3`], ['three layers of weights: 3-4-2-1', 'np.shape(forward(np.ones(3), [(np.zeros((4, 3)), np.zeros(4)), (np.zeros((2, 4)), np.zeros(2)), (np.ones((1, 2)), np.zeros(1))])) == (1,) and abs(forward(np.ones(3), [(np.zeros((4, 3)), np.zeros(4)), (np.zeros((2, 4)), np.zeros(2)), (np.ones((1, 2)), np.zeros(1))])[0] - 1 / (1 + np.exp(-1.0))) < 1e-9'], ['one layer only', 'np.allclose(forward(np.array([1.0, 0.0]), [(np.array([[2.0, 0.0], [0.0, 3.0]]), np.array([0.0, 0.0]))]), [1 / (1 + np.exp(-2.0)), 0.5])'], ['prints [0.5502]', /\[0\.5502\]/]],
    hint: 'for W, b in layers: h = sigmoid(W @ h + b) · then return h',
    sol: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, layers):
    h = x
    for W, b in layers:
        h = sigmoid(W @ h + b)
    return h

layers = [(np.array([[0.2, -0.4], [0.7, 0.1]]), np.array([0.1, -0.3])),
          (np.array([[0.6, -0.5]]), np.array([0.2]))]
print(np.round(forward(np.array([0.5, 1.0]), layers), 4))`,
    tg: { task: '<code>forward(x, layers)</code> ezhudhunga; <code>layers</code> = <code>(W, b)</code> jodigal list: h = x-la start panni, ovvoru layer-kkum h = sigmoid(W @ h + b). Kadaisi h-a return pannunga. Checks 1, 2, 3 weight layers irukura networks use pannum.', plan: 'h = x → for W, b in layers: h = sigmoid(W @ h + b) → return h. Indha oru loop dhaan ella dense network-um.', hint: 'for W, b in layers: h = sigmoid(W @ h + b) · appuram return h' } },

  { label: 'Challenge', title: 'XOR from three threshold neurons', task: 'Complete <code>neuron(w, b, x)</code> (return 1 if w · x + b &gt; 0, else 0, for any number of inputs) and <code>xor(x1, x2)</code> built from an OR neuron (1, 1, −0.5), a NAND neuron (−1, −1, 1.5) and an AND output neuron (1, 1, −1.5). The checks also test <code>neuron</code> with other weights.',
    starter: `def neuron(w, b, x):
    # threshold neuron: 1 if w . x + b > 0 else 0
    return 0

def xor(x1, x2):
    h1 = neuron([1, 1], -0.5, [x1, x2])      # OR
    h2 = 0                                    # NAND: fill in
    return 0                                  # AND of h1 and h2: fill in

for a in [0, 1]:
    for b in [0, 1]:
        print(a, b, xor(a, b))`, input: '',
    tests: [['neuron acts as AND with (1, 1, −1.5)', 'neuron([1, 1], -1.5, [1, 1]) == 1 and neuron([1, 1], -1.5, [1, 0]) == 0'], ['neuron with 3 inputs', 'neuron([1, 2, -1], 0, [1, 1, 2]) == 1 and neuron([1, 2, -1], 0, [0, 0, 1]) == 0'], ['xor gives 0, 1, 1, 0', '[xor(a, b) for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]] == [0, 1, 1, 0]'], ['prints the table', /0 1 1[\s\S]*1 0 1[\s\S]*1 1 0/]],
    hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; return 1 if z > 0 else 0 · h2 = neuron([-1, -1], 1.5, [x1, x2]); return neuron([1, 1], -1.5, [h1, h2])',
    sol: `def neuron(w, b, x):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 if z > 0 else 0

def xor(x1, x2):
    h1 = neuron([1, 1], -0.5, [x1, x2])      # OR
    h2 = neuron([-1, -1], 1.5, [x1, x2])     # NAND
    return neuron([1, 1], -1.5, [h1, h2])    # AND

for a in [0, 1]:
    for b in [0, 1]:
        print(a, b, xor(a, b))`,
    tg: { task: '<code>neuron(w, b, x)</code> (w · x + b &gt; 0-na 1, illa-na 0, endha number of inputs-kkum) and OR neuron (1, 1, −0.5), NAND neuron (−1, −1, 1.5), AND output neuron (1, 1, −1.5)-la katna <code>xor(x1, x2)</code> — rendaiyum complete pannunga. Checks <code>neuron</code>-a vera weights-oda-um test pannum.', plan: 'neuron: zip vechu weighted sum + b → > 0 check. xor: h1 = OR, h2 = NAND, return AND(h1, h2).', hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; return 1 if z > 0 else 0 · h2 = neuron([-1, -1], 1.5, [x1, x2]); return neuron([1, 1], -1.5, [h1, h2])' } },

  { label: 'Real-world', title: 'Is the PIN-code network too big for the data?', story: 'India Post engineers want to train a digit reader. Before training they check: how many parameters does the planned topology have, and how many training pictures are there for each parameter?',
    task: 'Read <b>two lines</b>: the layer sizes (space separated) and the number of training pictures N. Print <code>Parameters: P</code>, <code>Examples per parameter: r</code> (2 decimals) and <code>Verdict: …</code> where the verdict is <b>OK</b> if r ≥ 10, <b>Careful</b> if 1 ≤ r &lt; 10 and <b>Risky</b> if r &lt; 1. Test input: <code>784 128 10</code> and <code>60000</code>.',
    starter: `sizes = [int(v) for v in input().split()]
N = int(input())
P = 0          # count the parameters here
print("Parameters:", P)
print("Examples per parameter:", 0)
print("Verdict:", "?")`, input: '784 128 10\n60000',
    tests: [['Parameters: 101770', /Parameters:\s*101770\b/], ['Examples per parameter: 0.59', /Examples per parameter:\s*0\.59\b/], ['Verdict: Risky', /Verdict:\s*Risky/i], ['64-16-10 with 1797 pictures → 1210, 1.49, Careful', /Parameters:\s*1210\b[\s\S]*1\.49\b[\s\S]*Verdict:\s*Careful/i, '64 16 10\n1797'], ['4-3-2 with 500 examples → 23, 21.74, OK', /Parameters:\s*23\b[\s\S]*21\.74\b[\s\S]*Verdict:\s*OK/, '4 3 2\n500']],
    hint: 'P = sum((a + 1) * b for a, b in zip(sizes, sizes[1:])); r = N / P; print(f"Examples per parameter: {r:.2f}"); if r >= 10: … elif r >= 1: … else: …',
    sol: `sizes = [int(v) for v in input().split()]
N = int(input())
P = sum((a + 1) * b for a, b in zip(sizes, sizes[1:]))
r = N / P
print("Parameters:", P)
print(f"Examples per parameter: {r:.2f}")
if r >= 10:
    verdict = "OK"
elif r >= 1:
    verdict = "Careful"
else:
    verdict = "Risky"
print("Verdict:", verdict)`,
    tg: { story: 'India Post engineers oru digit reader train panna virumburaanga. Training-ku munnaadi check pannuvaanga: plan panna topology-la evlo parameters, ovvoru parameter-kkum evlo training pictures?',
      task: '<b>Rendu lines</b> padinga: layer sizes (space vittu), training pictures ennikkai N. <code>Parameters: P</code>, <code>Examples per parameter: r</code> (2 decimals), <code>Verdict: …</code> print pannunga; r ≥ 10-na <b>OK</b>, 1 ≤ r &lt; 10-na <b>Careful</b>, r &lt; 1-na <b>Risky</b>. Test input: <code>784 128 10</code>, <code>60000</code>.',
      plan: 'Sizes list padinga → P = Σ (a + 1) b → r = N / P → if / elif / else-la verdict → moonu lines print.', hint: 'P = sum((a + 1) * b for a, b in zip(sizes, sizes[1:])); r = N / P; print(f"Examples per parameter: {r:.2f}"); if r >= 10: … elif r >= 1: … else: …' } },

  { label: 'Challenge', title: 'Two linear layers are one layer', task: 'Write <code>collapse(W1, b1, W2, b2)</code> that returns <code>(W, b)</code> of <b>one</b> linear layer that gives exactly the same output as the two linear layers <code>W2 @ (W1 @ x + b1) + b2</code>. (Hint from the mistakes slide: W = W2 W1, b = W2 b1 + b2.)',
    starter: `import numpy as np

def collapse(W1, b1, W2, b2):
    # return (W, b) of ONE linear layer equal to the two linear layers
    W = W1
    b = b1
    return W, b

W1 = np.array([[1.0, 2.0], [0.0, 1.0], [-1.0, 1.0]])
b1 = np.array([1.0, 0.0, 2.0])
W2 = np.array([[1.0, -1.0, 0.5]])
b2 = np.array([0.5])
W, b = collapse(W1, b1, W2, b2)
print("W =", W, " b =", b)`, input: '',
    tests: [['W = W2 @ W1 = [[0.5, 1.5]]', 'np.shape(collapse(W1, b1, W2, b2)[0]) == (1, 2) and np.allclose(collapse(W1, b1, W2, b2)[0], [[0.5, 1.5]])'], ['b = W2 @ b1 + b2 = [2.5]', 'np.shape(collapse(W1, b1, W2, b2)[1]) == (1,) and np.allclose(collapse(W1, b1, W2, b2)[1], [2.5])'], ['same output as the two layers for 5 random inputs', 'np.shape(collapse(W1, b1, W2, b2)[0]) == (1, 2) and all(np.allclose(collapse(W1, b1, W2, b2)[0] @ v + collapse(W1, b1, W2, b2)[1], W2 @ (W1 @ v + b1) + b2) for v in np.random.default_rng(0).normal(size=(5, 2)))'], ['other sizes: 4 → 3 → 2', 'np.shape(collapse(np.ones((3, 4)), np.zeros(3), np.ones((2, 3)), np.ones(2))[0]) == (2, 4) and np.allclose(collapse(np.ones((3, 4)), np.zeros(3), np.ones((2, 3)), np.ones(2))[0], 3.0) and np.allclose(collapse(np.ones((3, 4)), np.zeros(3), np.ones((2, 3)), np.ones(2))[1], 1.0)'], ['prints W = [[0.5 1.5]]', /W =\s*\[\[0\.5\s+1\.5\]\]/]],
    hint: 'W = W2 @ W1; b = W2 @ b1 + b2',
    sol: `import numpy as np

def collapse(W1, b1, W2, b2):
    W = W2 @ W1
    b = W2 @ b1 + b2
    return W, b

W1 = np.array([[1.0, 2.0], [0.0, 1.0], [-1.0, 1.0]])
b1 = np.array([1.0, 0.0, 2.0])
W2 = np.array([[1.0, -1.0, 0.5]])
b2 = np.array([0.5])
W, b = collapse(W1, b1, W2, b2)
print("W =", W, " b =", b)`,
    tg: { task: '<code>collapse(W1, b1, W2, b2)</code> ezhudhunga: rendu linear layers <code>W2 @ (W1 @ x + b1) + b2</code> kudukkura adhe output-a kudukkura <b>oru</b> linear layer-oda <code>(W, b)</code>-a return pannanum. (Mistakes slide hint: W = W2 W1, b = W2 b1 + b2.)', plan: 'W2 @ (W1 @ x + b1) + b2-a expand pannunga: (W2 @ W1) @ x + (W2 @ b1 + b2). Rendu brackets dhaan W, b.', hint: 'W = W2 @ W1; b = W2 @ b1 + b2' } },

  { label: 'Project', title: 'A mini network toolkit', story: 'Put the whole topic together into one small library, like the inside of scikit-learn\'s MLPClassifier: build a network from a list of layer sizes, describe its topology with shapes and parameter counts, and run forward passes with any activation — including the hand-made XOR network.',
    task: 'Complete four functions. <code>init_network(sizes, seed)</code>: a list of <code>(W, b)</code>, W of shape (n_out, n_in) from <code>rng.normal(0, 0.5, size=...)</code> with <code>rng = np.random.default_rng(seed)</code>, b = zeros. <code>count_params(net)</code>: total number of entries of all W and b. <code>forward(x, net, act)</code>: h = act(W @ h + b) layer by layer. <code>describe(net)</code>: print <code>Layer l: W (rows, cols)  b (n,)  params p</code> for every layer, then <code>Total parameters: P</code>.',
    starter: `${PROJ_HEAD}
def init_network(sizes, seed):
    rng = np.random.default_rng(seed)
    net = []
    # for every pair (n_in, n_out): W from rng.normal(0, 0.5, size=(n_out, n_in)), b = np.zeros(n_out)
    return net

def count_params(net):
    return 0

def forward(x, net, act):
    h = x
    return h

def describe(net):
    # print one line per layer, then the total
    pass
${PROJ_MAIN}`, input: '',
    tests: [['init_network gives the right shapes for 4-3-2', "isinstance(init_network([4, 3, 2], 0), list) and len(init_network([4, 3, 2], 0)) == 2 and [W.shape for W, b in init_network([4, 3, 2], 0)] == [(3, 4), (2, 3)] and [b.shape for W, b in init_network([4, 3, 2], 0)] == [(3,), (2,)]"], ['the same seed gives the same weights', 'len(init_network([2, 2], 5)) == 1 and np.array_equal(init_network([2, 2], 5)[0][0], init_network([2, 2], 5)[0][0]) and not np.array_equal(init_network([2, 2], 5)[0][0], init_network([2, 2], 6)[0][0])'], ['count_params of 784-128-10 = 101770', 'count_params(init_network([784, 128, 10], 1)) == 101770'], ['forward on the slides\' 2-2-1 example = 0.5502', `np.shape(forward(np.array([0.5, 1.0]), ${PY_EXLAYERS}, sigmoid)) == (1,) and abs(forward(np.array([0.5, 1.0]), ${PY_EXLAYERS}, sigmoid)[0] - 0.5502) < 1e-3`], ['XOR with step neurons prints [0, 1, 1, 0]', /XOR:\s*\[0, 1, 1, 0\]/], ['describe prints every layer and the total', /Layer 1: W \(3, 4\)\s+b \(3,\)\s+params 15[\s\S]*Layer 2: W \(2, 3\)\s+b \(2,\)\s+params 8[\s\S]*Total parameters: 23/]],
    hint: 'init: for n_in, n_out in zip(sizes, sizes[1:]): net.append((rng.normal(0, 0.5, size=(n_out, n_in)), np.zeros(n_out))) · count: sum(W.size + b.size for W, b in net) · forward: for W, b in net: h = act(W @ h + b) · describe: enumerate(net, start=1), print(f"Layer {l}: W {W.shape}  b {b.shape}  params {W.size + b.size}")',
    sol: `${PROJ_HEAD}
def init_network(sizes, seed):
    rng = np.random.default_rng(seed)
    net = []
    for n_in, n_out in zip(sizes, sizes[1:]):
        W = rng.normal(0, 0.5, size=(n_out, n_in))
        b = np.zeros(n_out)
        net.append((W, b))
    return net

def count_params(net):
    return sum(W.size + b.size for W, b in net)

def forward(x, net, act):
    h = x
    for W, b in net:
        h = act(W @ h + b)
    return h

def describe(net):
    for l, (W, b) in enumerate(net, start=1):
        print(f"Layer {l}: W {W.shape}  b {b.shape}  params {W.size + b.size}")
    print("Total parameters:", count_params(net))
${PROJ_MAIN}`,
    tg: { story: 'Mottha topic-ayum oru chinna library-aa serunga, scikit-learn MLPClassifier-oda ulla irukura maadhiri: layer sizes list-la irundhu network kattunga, adhoda topology-a shapes, parameter counts-oda describe pannunga, endha activation-oda-um forward passes run pannunga — kaila katna XOR network uttpada.',
      task: 'Naalu functions complete pannunga. <code>init_network(sizes, seed)</code>: <code>(W, b)</code> list; W shape (n_out, n_in), <code>rng = np.random.default_rng(seed)</code> vechu <code>rng.normal(0, 0.5, size=...)</code>-la irundhu; b = zeros. <code>count_params(net)</code>: ella W, b entries ennikkai. <code>forward(x, net, act)</code>: layer by layer h = act(W @ h + b). <code>describe(net)</code>: ovvoru layer-kkum <code>Layer l: W (rows, cols)  b (n,)  params p</code>, appuram <code>Total parameters: P</code> print.',
      plan: '(1) init: zip jodigal → W normal, b zeros → append. (2) count: W.size + b.size sum. (3) forward: Try it 4-oda loop, sigmoid-ku badhila act. (4) describe: enumerate(net, start=1), f-string, kadaisiya total.', hint: 'init: for n_in, n_out in zip(sizes, sizes[1:]): net.append((rng.normal(0, 0.5, size=(n_out, n_in)), np.zeros(n_out))) · count: sum(W.size + b.size for W, b in net) · forward: for W, b in net: h = act(W @ h + b) · describe: enumerate(net, start=1), print(f"Layer {l}: W {W.shape}  b {b.shape}  params {W.size + b.size}")' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /mismatch in its core dimension|not aligned/, en: '<b>Shape mismatch in a matrix product.</b> For <code>W @ x</code> the matrix must have as many <b>columns</b> as x has numbers: W is <b>(n_out, n_in)</b> = (neurons of the layer, inputs to the layer). If you built W as (n_in, n_out), use <code>W.T</code> or write it the other way round.', tg: '<b>Matrix product-la shape mismatch.</b> <code>W @ x</code>-ku x-la evlo numbers-o matrix-la avlo <b>columns</b> irukkanum: W = <b>(n_out, n_in)</b> = (layer neurons, layer inputs). W-a (n_in, n_out)-aa katti irundhaa <code>W.T</code> use pannunga illa maathi ezhudhunga.' },
  { code: /\bW\w*\s*\*\s*(x|h)\b/, no: /@|np\.dot|\.dot\(/, en: '<code>W * x</code> multiplies <b>entry by entry</b> (with broadcasting) and gives a matrix, not the weighted sums. Use the matrix product <code>W @ x</code> (or <code>np.dot(W, x)</code>).', tg: '<code>W * x</code> <b>entry by entry</b> multiply pannum (broadcasting-oda), weighted sums illa, oru matrix kudukkum. Matrix product <code>W @ x</code> (illa <code>np.dot(W, x)</code>) use pannunga.' },
  { err: /only (size-1|length-1|0-dimensional) arrays/, en: '<code>math.exp</code> works on one number only. For a NumPy array use <code>np.exp(z)</code>, which applies e^z to every entry.', tg: '<code>math.exp</code> oru number-la mattum work aagum. NumPy array-ku <code>np.exp(z)</code> use pannunga, adhu ovvoru entry-kkum e^z apply pannum.' },
  { code: /n_in\s*\*\s*n_out/, no: /\+\s*n_out\b|n_in\s*\+\s*1|\.size/, en: 'Do not forget the <b>biases</b>: each layer has n_in × n_out weights <b>plus</b> n_out biases. For 4-3-2 the weights alone give 18, the right answer is 23.', tg: '<b>Biases</b>-a marakkaadheenga: ovvoru layer-layum n_in × n_out weights <b>+</b> n_out biases. 4-3-2-ku weights mattum 18, sariyaana answer 23.' },
  { err: /list index out of range/, code: /range\(\s*len\(\s*sizes\s*\)\s*\)/, en: 'A network with L + 1 layer sizes has only <b>L weight layers</b>. Loop over the pairs: <code>for n_in, n_out in zip(sizes, sizes[1:])</code>, or <code>range(1, len(sizes))</code> with <code>sizes[l - 1], sizes[l]</code>.', tg: 'L + 1 layer sizes irukura network-la <b>L weight layers</b> mattum. Jodigala mela loop pannunga: <code>for n_in, n_out in zip(sizes, sizes[1:])</code>, illa <code>range(1, len(sizes))</code>-oda <code>sizes[l - 1], sizes[l]</code>.' },
  { err: /operands could not be broadcast together/, en: '<b>Broadcast error</b>: the bias must have one entry per neuron of the layer. If <code>W @ x</code> has shape (3,), b must have shape (3,) too. Check the order of n_out and n_in.', tg: '<b>Broadcast error</b>: bias-la layer-oda ovvoru neuron-kkum oru entry irukkanum. <code>W @ x</code> shape (3,)-na b-um (3,)-aa irukkanum. n_out, n_in order-a check pannunga.' },
  { code: /\b(x|h)\s*@\s*W\w*\b/, no: /W\w*\s*@\s*(x|h)\b/, en: 'In these tasks x is one column vector, so the matrix comes first: <code>W @ x</code>. <code>x @ W</code> needs W of shape (n_in, n_out), the scikit-learn convention (its <code>coefs_</code> are transposed).', tg: 'Indha tasks-la x oru column vector, so matrix first: <code>W @ x</code>. <code>x @ W</code>-ku W shape (n_in, n_out) venum, adhu scikit-learn convention (adhoda <code>coefs_</code> transpose).' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define network topology (architecture) of an artificial neural network.', co: 'CO4', k: 'K1',
      a: 'The <b>topology</b> is the arrangement of the neurons and their connections: the number of layers, the number of neurons in each layer, and which neurons are connected (and in which direction). For a fully connected feed-forward network it is given by the layer sizes, e.g. 4-3-2. It is fixed before training; training only changes the weights.',
      tg: { q: 'ANN-oda network topology (architecture) define pannunga.', a: 'Layers ennikkai, layer-ku neurons, endha neurons inaippu (direction-oda) — idhu dhaan topology. Example 4-3-2 kudunga; training weights-a mattum maatthum nu sollunga.' } },
    { q: 'Distinguish between the input, hidden and output layers.', co: 'CO4', k: 'K2',
      a: '<b>Input layer</b>: holds the input features, does no computation, has no weights or biases of its own. <b>Hidden layer(s)</b>: neurons between input and output; their values are not seen in the data; they compute h = σ(Wx + b) and build internal features. <b>Output layer</b>: the last layer; its activations are the network\'s prediction (e.g. 10 neurons for digits 0–9).',
      tg: { q: 'Input, hidden, output layers vithyaasam sollunga.', a: 'Input = features hold, calculation illa; hidden = naduvula, data-la theriyaadhu, σ(Wx + b); output = prediction. Digits example (10 outputs) serunga.' } },
    { q: 'What is a fully connected (dense) layer? How many connections join a layer of 5 nodes to a layer of 3 nodes?', co: 'CO4', k: 'K2',
      a: 'In a fully connected layer every node of the previous layer is connected to every node of this layer. 5 nodes to 3 nodes: 5 × 3 = <b>15</b> connections (weights), plus 3 biases = 18 parameters.',
      tg: { q: 'Fully connected (dense) layer na enna? 5 nodes layer-a 3 nodes layer-oda evlo connections inaikkum?', a: 'Ovvoru node-um adutha layer-oda ovvoru node-oda-um. 5 × 3 = 15 weights, + 3 biases = 18.' } },
    { q: 'Write the shape of the weight matrix between a layer of n_in nodes and a layer of n_out neurons, and give the meaning of w_ji.', co: 'CO4', k: 'K2',
      a: 'W has shape <b>n_out × n_in</b> (one row per neuron of the layer, one column per input), so that z = Wx + b has n_out entries. <b>w_ji</b> is the weight on the connection <b>to</b> neuron j <b>from</b> input i (row j, column i). (Some texts and scikit-learn store the transpose, n_in × n_out.)',
      tg: { q: 'n_in nodes, n_out neurons layers naduvula weight matrix shape, w_ji artham ezhudhunga.', a: 'n_out × n_in; w_ji = input i-la irundhu neuron j-ku (row j, column i). Transpose convention-um mention pannunga.' } },
    { q: 'Calculate the number of trainable parameters in a fully connected 4-3-2 network.', co: 'CO4', k: 'K3',
      a: `Layer 1: (4 + 1) × 3 = 15 (12 weights + 3 biases). Layer 2: (3 + 1) × 2 = 8 (6 weights + 2 biases). Total = 15 + 8 = <b>23</b> parameters.`,
      tg: { q: '4-3-2 fully connected network-la trainable parameters kandupidinga.', a: '(4 + 1) × 3 = 15, (3 + 1) × 2 = 8, mottham 23. Weights 18, biases 5 nu split kaattunga.' } },
    { q: 'How many parameters does the 784-128-10 network used for handwritten digits have?', co: 'CO4', k: 'K3',
      a: `${tex(R`(784 + 1) \times 128 + (128 + 1) \times 10 = 100\,480 + 1290 = 101\,770`)} parameters (1,01,632 weights + 138 biases).`,
      tg: { q: 'Handwritten digits-ku use aagura 784-128-10 network-la evlo parameters?', a: '785 × 128 = 100480, 129 × 10 = 1290, mottham 101770. Biases 138 marakkaadheenga.' } },
    { q: 'Differentiate single-layer and multi-layer feed-forward networks.', co: 'CO4', k: 'K2',
      a: '<b>Single-layer</b>: inputs connect directly to the output neurons (one layer of weights); ŷ = σ(Wx + b); can only form linear decision boundaries (e.g. perceptron). <b>Multi-layer</b>: one or more hidden layers between input and output; ŷ = σ(W⁽²⁾σ(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾); with non-linear activations it can form any decision boundary (e.g. MLP, solves XOR).',
      tg: { q: 'Single-layer, multi-layer feed-forward networks vithyaasam.', a: 'Single = oru weight layer, linear boundary mattum; multi = hidden layers, non-linear boundary, XOR solve. Equations rendum ezhudhunga.' } },
    { q: 'What is a recurrent neural network? Write its state equation.', co: 'CO4', k: 'K2',
      a: 'A network with <b>feedback connections</b>: the output (hidden state) of a layer at time t − 1 is fed back as an input at time t, giving the network memory of past inputs. ' + tex(R`h_t = f(W x_t + U h_{t-1} + b)`, false) + '. Used for sequences such as speech and text.',
      tg: { q: 'Recurrent neural network na enna? State equation ezhudhunga.', a: 'Feedback connections → memory. h_t = f(W x_t + U h_{t−1} + b). Speech, text example.' } },
    { q: 'What are lateral connections? Where are they used?', co: 'CO4', k: 'K1',
      a: 'Connections between neurons of the <b>same layer</b>. They are usually inhibitory (negative), so active neurons suppress their neighbours, producing <b>competition</b> and winner-takes-all behaviour. Used in competitive learning networks (MAXNET) and in Kohonen self-organising maps (neighbourhood).',
      tg: { q: 'Lateral connections na enna? Enga use aagum?', a: 'Ore layer-kulla links, perumbaalum inhibitory → competition, winner-takes-all. MAXNET, SOM.' } },
    { q: 'List any two properties of a Hopfield network.', co: 'CO4', k: 'K1',
      a: '(1) Single layer of fully interconnected neurons (recurrent) with <b>symmetric</b> weights w_ij = w_ji and <b>no self-connections</b> (w_ii = 0). (2) Bipolar states ±1 updated until stable; an energy function E = −½ Σ w_ij s_i s_j never increases, so it settles to a stored pattern — it works as an <b>associative (content-addressable) memory</b>.',
      tg: { q: 'Hopfield network-oda rendu properties.', a: 'Symmetric weights, self-loop illa, fully recurrent; energy keezha mattum pogum → associative memory.' } },
    { q: 'What is a Kohonen self-organising map?', co: 'CO4', k: 'K1',
      a: 'An unsupervised competitive network: an input layer fully connected to a (usually 2-D) grid of neurons, each with a weight vector. For each input the neuron with the closest weight vector wins (j* = argmin ‖x − w_j‖); it and its grid neighbours move their weights towards x. The grid becomes a map in which similar inputs land close together.',
      tg: { q: 'Kohonen self-organising map na enna?', a: 'Unsupervised, 2-D grid, winner = pakkathu weight vector, winner + neighbours x pakkam nagarum → similar inputs pakkathula.' } },
    { q: 'Write the forward-pass equations of a multi-layer feed-forward network.', co: 'CO4', k: 'K2',
      a: `${tex(R`h^{(0)} = x,\quad z^{(l)} = W^{(l)} h^{(l-1)} + b^{(l)},\quad h^{(l)} = \sigma(z^{(l)}),\ l = 1, \ldots, L,\quad \hat y = h^{(L)}`)} Each layer is one matrix–vector product, a bias addition and an element-wise activation.`,
      tg: { q: 'Multi-layer feed-forward network-oda forward-pass equations ezhudhunga.', a: 'h⁰ = x, z = W h + b, h = σ(z), layer by layer, kadaisi h = ŷ.' } },
    { q: 'Why can a single-layer perceptron not solve the XOR problem?', co: 'CO4', k: 'K2',
      a: 'A single threshold neuron separates the inputs by one straight line w₁x₁ + w₂x₂ + b = 0. XOR needs (0, 1), (1, 0) on one side and (0, 0), (1, 1) on the other: not linearly separable. Algebraically b ≤ 0, w₁ + b > 0, w₂ + b > 0 give w₁ + w₂ + b > 0, contradicting w₁ + w₂ + b ≤ 0.',
      tg: { q: 'Single-layer perceptron yen XOR solve panna mudiyaadhu?', a: 'Oru line mattum; XOR linearly separable illa. 4 inequalities contradiction-a ezhudhunga.' } },
    { q: 'Give the weights of a 2-2-1 network of threshold units that computes XOR.', co: 'CO4', k: 'K3',
      a: 'Hidden 1 (OR): w = (1, 1), b = −0.5. Hidden 2 (NAND): w = (−1, −1), b = 1.5. Output (AND): w = (1, 1), b = −1.5; unit fires when z > 0. Outputs for (0,0), (0,1), (1,0), (1,1): 0, 1, 1, 0 = XOR.',
      tg: { q: 'XOR kandupidikkura 2-2-1 threshold network weights kudunga.', a: 'OR (1, 1, −0.5), NAND (−1, −1, 1.5), AND (1, 1, −1.5); truth table 0, 1, 1, 0.' } },
    { q: 'State the universal approximation theorem.', co: 'CO4', k: 'K1',
      a: 'A feed-forward network with a <b>single hidden layer</b> containing a finite number of neurons with a non-constant, bounded, continuous (e.g. sigmoid) activation can approximate <b>any continuous function</b> on a compact subset of ℝⁿ to any desired accuracy ε (Cybenko 1989, Hornik 1991). It guarantees existence, not the number of neurons or how to train them.',
      tg: { q: 'Universal approximation theorem sollunga.', a: 'Oru hidden layer + podhumaana sigmoid neurons → endha continuous function-um ε accuracy-la. Existence mattum, size / training illa.' } },
    { q: 'Why must hidden layers use a non-linear activation function?', co: 'CO4', k: 'K2',
      a: `Without it, layers collapse: ${tex(R`W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = (W^{(2)}W^{(1)})x + (W^{(2)}b^{(1)} + b^{(2)})`)}, which is a single linear layer. A deep linear network is no more powerful than one layer and still cannot solve XOR.`,
      tg: { q: 'Hidden layers yen non-linear activation use pannanum?', a: 'Illa-na W2W1 = oru matrix, collapse aagidum; XOR innum mudiyaadhu. Collapse equation ezhudhunga.' } },
    { q: 'Compare deep (many narrow layers) and wide (one big hidden layer) networks.', co: 'CO4', k: 'K2',
      a: 'Wide-shallow: simple, enough in theory (UAT), but may need very many units. Deep-narrow: builds features of features and often needs far fewer parameters for the same function (e.g. 10-10-10-10-1 has 341 parameters vs 601 for 10-50-1), but is harder to train (vanishing gradients).',
      tg: { q: 'Deep (pala narrow layers), wide (oru periya hidden layer) networks compare pannunga.', a: 'Wide = simple, niraiya units; deep = features-oda features, kammi parameters (341 vs 601), train panna kashtam.' } },
    { q: 'Give two rules of thumb for choosing the number of hidden neurons.', co: 'CO4', k: 'K1',
      a: 'Any two: (1) between the size of the input and the output layer; (2) about 2/3 of the input size plus the output size; (3) less than twice the input size; (4) keep roughly ≥ 10 training examples per parameter. Final choice by trying sizes and checking validation accuracy.',
      tg: { q: 'Hidden neurons ennikkai choose panna rendu rules of thumb.', a: 'Input–output naduvula; 2/3 input + output; < 2 × input; parameter-ku ~10 examples. Validation-la check.' } },
    { q: 'Name the three learning paradigms of neural networks with one example each.', co: 'CO4', k: 'K1',
      a: '<b>Supervised</b>: labelled examples, error drives learning (MLP with backpropagation for digit recognition). <b>Unsupervised</b>: no labels, find structure (Kohonen SOM for customer clustering, Hebbian learning). <b>Reinforcement</b>: only a reward signal (a game-playing agent).',
      tg: { q: 'Neural networks-oda moonu learning paradigms, ovvonnukkum oru example.', a: 'Supervised (MLP, digits), unsupervised (SOM, Hebbian), reinforcement (game agent, reward).' } },
    { q: 'In scikit-learn, what does <code>hidden_layer_sizes=(64, 32)</code> mean? Give the shapes of <code>coefs_</code> for 20 inputs and 3 classes.', co: 'CO4', k: 'K3',
      a: 'Two hidden layers with 64 and 32 neurons (input and output sizes come from the data). coefs_ shapes (n_in, n_out): <b>(20, 64), (64, 32), (32, 3)</b>. Parameters: 21 × 64 + 65 × 32 + 33 × 3 = 1344 + 2080 + 99 = 3523.',
      tg: { q: 'scikit-learn-la <code>hidden_layer_sizes=(64, 32)</code> artham enna? 20 inputs, 3 classes-ku <code>coefs_</code> shapes?', a: '64, 32 neurons irukura rendu hidden layers. coefs_ (20, 64), (64, 32), (32, 3) — transpose convention. Parameters 3523.' } },
  ],
  partB: [
    { q: 'Explain the different network topologies of artificial neural networks with neat diagrams: single-layer feed-forward, multi-layer feed-forward, recurrent, and networks with lateral (competitive) connections. Give one application of each.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Topology definition</b> <span class="mk">1 mark</span> Arrangement of neurons: layers, neurons per layer, connection pattern and direction.</li>
        <li><b>Single-layer feed-forward</b> <span class="mk">3 marks</span> Diagram: inputs connected directly to output neurons. ŷ = σ(Wx + b). Linear boundaries only. Application: perceptron / Adaline for linearly separable classes (spam vs not with simple features).</li>
        <li><b>Multi-layer feed-forward (dense)</b> <span class="mk">3 marks</span> Diagram 3-4-4-2: input, hidden layers, output; every node connected to every node of the next layer; no loops. ŷ = σ(W⁽³⁾σ(W⁽²⁾σ(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾) + b⁽³⁾). Application: handwritten PIN-code recognition (784-128-10).</li>
        <li><b>Recurrent</b> <span class="mk">3 marks</span> Diagram with feedback loop h(t−1) → h(t). h_t = f(Wx_t + Uh_{t−1} + b): memory. Example h = 0.4621, 0.3537, 0.2757 for x = 1, 0, 0. Application: speech recognition, Hopfield associative memory.</li>
        <li><b>Lateral / competitive</b> <span class="mk">3 marks</span> Diagram: links inside one layer, inhibitory; winner-takes-all. Application: Kohonen SOM for clustering, MAXNET.</li></ol>`,
      tg: { q: 'ANN topologies-a diagrams-oda explain pannunga: single-layer FF, multi-layer FF, recurrent, lateral; ovvonnukkum oru application.', a: 'Plan: definition → 4 diagrams, ovvonnukkum equation + boundary / memory / competition + application. Recurrent-ku chinna numeric memory example serunga.' } },
    { q: 'A 3-2-1 feed-forward network uses the sigmoid activation. Input x = (1, 0, 1). Weights to hidden neuron 4: w₁₄ = 0.2, w₂₄ = 0.4, w₃₄ = −0.5, bias θ₄ = −0.4. Weights to hidden neuron 5: w₁₅ = −0.3, w₂₅ = 0.1, w₃₅ = 0.2, bias θ₅ = 0.2. Output neuron 6: w₄₆ = −0.3, w₅₆ = −0.2, bias θ₆ = 0.1. (a) Write W⁽¹⁾, b⁽¹⁾, W⁽²⁾, b⁽²⁾ with their shapes. (b) Compute the output of every neuron. (c) Count the parameters.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Matrices</b> <span class="mk">3 marks</span> ${tex(R`W^{(1)} = \begin{bmatrix}0.2 & 0.4 & -0.5\\-0.3 & 0.1 & 0.2\end{bmatrix}\ (2 \times 3),\ b^{(1)} = \begin{bmatrix}-0.4\\0.2\end{bmatrix},\ W^{(2)} = [-0.3\ \ -0.2]\ (1 \times 2),\ b^{(2)} = 0.1`)}</li>
        <li><b>Neuron 4</b> <span class="mk">3 marks</span> z₄ = 0.2 + 0 − 0.5 − 0.4 = −0.7; O₄ = 1 / (1 + e^{0.7}) = 0.3318.</li>
        <li><b>Neuron 5</b> <span class="mk">3 marks</span> z₅ = −0.3 + 0 + 0.2 + 0.2 = 0.1; O₅ = 1 / (1 + e^{−0.1}) = 0.5250.</li>
        <li><b>Neuron 6</b> <span class="mk">3 marks</span> z₆ = −0.3 × 0.3318 − 0.2 × 0.5250 + 0.1 = −0.0995 − 0.1050 + 0.1 = −0.1045; O₆ = 0.4739.</li>
        <li><b>Parameters</b> <span class="mk">1 mark</span> (3 + 1) × 2 + (2 + 1) × 1 = 8 + 3 = 11.</li></ol>`,
      tg: { q: '3-2-1 sigmoid network, x = (1, 0, 1), kuduthirukura weights: matrices ezhudhi, ovvoru neuron output, parameters kandupidinga.', a: 'Plan: W⁽¹⁾ (2 × 3), W⁽²⁾ (1 × 2) ezhudhu → z₄ = −0.7 → 0.3318 → z₅ = 0.1 → 0.5250 → z₆ = −0.1045 → 0.4739 → 11 parameters.' } },
    { q: 'Prove that the XOR function is not linearly separable. Design a two-layer network of threshold units that computes XOR, draw it, and verify its truth table. Explain the role of the hidden layer geometrically.', marks: 15, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Proof</b> <span class="mk">4 marks</span> Suppose y = [w₁x₁ + w₂x₂ + b &gt; 0] computes XOR: (0,0) → b ≤ 0; (1,0) → w₁ + b &gt; 0; (0,1) → w₂ + b &gt; 0; (1,1) → w₁ + w₂ + b ≤ 0. Adding the middle two: w₁ + w₂ + b &gt; −b ≥ 0. Contradiction.</li>
        <li><b>Design</b> <span class="mk">3 marks</span> Hidden h₁ = OR: (1, 1, −0.5); h₂ = NAND: (−1, −1, 1.5); output AND: (1, 1, −1.5). Diagram 2-2-1 with weights on the lines.</li>
        <li><b>Truth table</b> <span class="mk">4 marks</span> (0,0): h = (0, 1), z = −0.5 → 0. (0,1): h = (1, 1), z = 0.5 → 1. (1,0): same → 1. (1,1): h = (1, 0), z = −0.5 → 0.</li>
        <li><b>Geometry</b> <span class="mk">3 marks</span> Lines x₁ + x₂ = 0.5 (OR) and x₁ + x₂ = 1.5 (NAND); the band between them contains exactly (0,1) and (1,0). The hidden layer maps the inputs to (h₁, h₂) where the classes become linearly separable for the output neuron.</li>
        <li><b>Parameters</b> <span class="mk">1 mark</span> 3 × 2 + 3 = 9.</li></ol>`,
      tg: { q: 'XOR linearly separable illa nu prove pannunga; XOR-ku two-layer threshold network design panni, varaiyndhu, truth table verify pannunga; hidden layer role geometry-aa.', a: 'Plan: 4 inequalities contradiction → OR / NAND / AND weights → 4 rows table → rendu lines naduvula band → 9 parameters.' } },
    { q: 'Derive a general expression for the number of trainable parameters of a fully connected feed-forward network with layer sizes n₀, n₁, …, n_L. Use it for 784-128-10 and 784-256-128-10. Discuss how the parameter count relates to the amount of training data needed.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">4 marks</span> Layer l has n_l neurons, each with n_{l−1} weights and 1 bias: (n_{l−1} + 1) n_l. Summing: ${tex(R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`)}. W⁽ˡ⁾ is n_l × n_{l−1}.</li>
        <li><b>784-128-10</b> <span class="mk">3 marks</span> 785 × 128 + 129 × 10 = 100,480 + 1,290 = 101,770.</li>
        <li><b>784-256-128-10</b> <span class="mk">3 marks</span> 785 × 256 + 257 × 128 + 129 × 10 = 200,960 + 32,896 + 1,290 = 235,146.</li>
        <li><b>Data</b> <span class="mk">3 marks</span> More parameters = more capacity; with too few examples per parameter the network memorises (overfits). Rough guide ≈ 10 examples per parameter; MNIST's 60,000 images give only 0.59 per parameter for 784-128-10, so regularisation, early stopping and validation are essential; too few parameters underfit.</li></ol>`,
      tg: { q: 'Fully connected network parameters-ku general formula derive panni 784-128-10, 784-256-128-10-ku use pannunga; data-oda relation discuss pannunga.', a: 'Plan: (n_{l−1} + 1) n_l sum → 101770 → 235146 → overfitting / underfitting, 10-per-parameter guide, MNIST 0.59, regularisation.' } },
    { q: 'Explain the feed-forward computation of a multi-layer network in matrix form. Show the dimension check for every step, extend it to a batch of N inputs, and prove that a network without non-linear activations reduces to a single layer.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Layer equation</b> <span class="mk">3 marks</span> z⁽ˡ⁾ = W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾, h⁽ˡ⁾ = σ(z⁽ˡ⁾), h⁽⁰⁾ = x, ŷ = h⁽ᴸ⁾; each row of W is one neuron.</li>
        <li><b>Dimensions</b> <span class="mk">3 marks</span> (n_l × n_{l−1})(n_{l−1} × 1) + (n_l × 1) = (n_l × 1); example 2-2-1: (2×2)(2×1) → (2×1); (1×2)(2×1) → (1×1).</li>
        <li><b>Worked numbers</b> <span class="mk">3 marks</span> x = (0.5, 1), W⁽¹⁾ = [[0.2, −0.4], [0.7, 0.1]], b⁽¹⁾ = (0.1, −0.3) → z = (−0.2, 0.15) → h = (0.4502, 0.5374) → z = 0.2014 → ŷ = 0.5502.</li>
        <li><b>Batch</b> <span class="mk">2 marks</span> Stack inputs as rows X (N × n₀): Z = X W⁽ˡ⁾ᵀ + 1 b⁽ˡ⁾ᵀ (N × n_l); scikit-learn stores Wᵀ.</li>
        <li><b>Linear collapse</b> <span class="mk">2 marks</span> W⁽²⁾(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾ = (W⁽²⁾W⁽¹⁾)x + (W⁽²⁾b⁽¹⁾ + b⁽²⁾) = W x + b: one layer.</li></ol>`,
      tg: { q: 'Multi-layer network forward computation-a matrix form-la explain, ovvoru step-kkum dimension check, N inputs batch, activation illaama single layer-aa reduce aagum nu prove.', a: 'Plan: equations → shapes → 2-2-1 numbers (0.5502) → X Wᵀ batch → W2W1 collapse.' } },
    { q: 'Describe the architecture and working of (a) the Hopfield network and (b) the Kohonen self-organising map. Compare them with a multi-layer feed-forward network.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Hopfield architecture</b> <span class="mk">3 marks</span> One layer of n neurons, each connected to all others; w_ij = w_ji, w_ii = 0; n(n−1)/2 distinct weights (6 for n = 4). Diagram.</li>
        <li><b>Hopfield working</b> <span class="mk">2 marks</span> Bipolar states updated s_i = sign(Σ_j w_ij s_j); energy E = −½ ΣΣ w_ij s_i s_j decreases to a stored pattern: associative memory (noisy letter → clean letter). Hebbian storage.</li>
        <li><b>SOM architecture</b> <span class="mk">3 marks</span> Input layer fully connected to a 2-D grid; each grid neuron has a weight vector of input size (10 × 10 grid, 3 inputs → 300 weights). Diagram.</li>
        <li><b>SOM working</b> <span class="mk">2 marks</span> Winner j* = argmin ‖x − w_j‖; winner and neighbours: w_j ← w_j + η h(j, j*)(x − w_j); unsupervised clustering / topology-preserving map.</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> MLP: feed-forward, supervised, layers of dense connections, maps input to output. Hopfield: recurrent, symmetric, memory. SOM: competitive, unsupervised, grid output.</li></ol>`,
      tg: { q: 'Hopfield network, Kohonen SOM architecture, working describe panni MLP-oda compare pannunga.', a: 'Plan: Hopfield (symmetric, w_ii = 0, energy, memory) → SOM (grid, winner, neighbours update) → table: FF/supervised vs recurrent/memory vs competitive/unsupervised.' } },
    { q: 'State the universal approximation theorem and explain its intuition with sigmoid "bumps". Discuss the trade-off between depth and width of a network, with a parameter-count example.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">3 marks</span> One hidden layer of finitely many sigmoid-type units approximates any continuous function on a compact set to accuracy ε: |f(x) − Σ v_j σ(w_jᵀx + b_j)| &lt; ε.</li>
        <li><b>Intuition</b> <span class="mk">4 marks</span> σ(k(x − a)) is a smooth step at a; σ(k(x − 0.3)) − σ(k(x − 0.7)) with k = 20 is a bump of height 0.964 at x = 0.5 and ≈ 0.0025 far away; weighted sums of many bumps trace any curve.</li>
        <li><b>Limits</b> <span class="mk">2 marks</span> Existence only: no bound on width, no training guarantee, says nothing about generalisation.</li>
        <li><b>Depth vs width</b> <span class="mk">4 marks</span> 10-50-1: 601 parameters; 10-10-10-10-1: 341 parameters. Deep networks reuse features (hierarchy), may need exponentially fewer units for some functions, but are harder to train (vanishing gradients); wide networks are simple but may need very many units.</li></ol>`,
      tg: { q: 'Universal approximation theorem solli bumps intuition explain pannunga; depth vs width trade-off parameter example-oda.', a: 'Plan: statement → bump 0.964 example → existence mattum → 601 vs 341, hierarchy vs training difficulty.' } },
    { q: 'Discuss how the number of hidden layers and hidden neurons is chosen for a feed-forward network. Explain underfitting and overfitting in this context and work out a recommendation for a problem with 10 inputs, 2 outputs and 1,000 training examples.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Fixed vs free</b> <span class="mk">1 mark</span> Inputs and outputs fixed by the problem; hidden part is a design choice.</li>
        <li><b>Rules of thumb</b> <span class="mk">4 marks</span> Start with one hidden layer; size between input and output size; ≈ 2/3 × inputs + outputs; &lt; 2 × inputs; ≈ 10 examples per parameter.</li>
        <li><b>Under / overfitting</b> <span class="mk">3 marks</span> Too few units: cannot represent the pattern (XOR with one hidden unit), high training error. Too many: memorises training data and noise, low training error but high validation error.</li>
        <li><b>Worked recommendation</b> <span class="mk">4 marks</span> 2/3 × 10 + 2 ≈ 9 → 10-9-2: (11 × 9) + (10 × 2) = 119 parameters; 1000 / 119 = 8.4 examples per parameter, just under the guide; try h = 4, 6, 9 (10-6-2 has 11 × 6 + 7 × 2 = 80 parameters, 12.5 per parameter) and keep the best on validation data.</li>
        <li><b>Practice</b> <span class="mk">1 mark</span> Validation / cross-validation, regularisation, early stopping (Topic 48).</li></ol>`,
      tg: { q: 'Hidden layers, neurons ennikkai epdi choose pannuvom? Underfitting, overfitting; 10 inputs, 2 outputs, 1000 examples-ku recommendation.', a: 'Plan: rules → under/over → 10-9-2 = 119, 8.4 per parameter → 10-6-2 = 80 try → validation-la choose.' } },
    { q: 'Explain supervised, unsupervised and reinforcement learning paradigms for neural networks. For each, name a suitable network topology and give a worked numerical illustration.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Supervised</b> <span class="mk">4 marks</span> Training pairs (x, t); error e = t − ŷ drives weight changes (perceptron rule, backprop). Topology: feed-forward MLP. Illustration: target 1, output 0.5502 → e = 0.4498.</li>
        <li><b>Unsupervised</b> <span class="mk">4 marks</span> Only x; learn structure by Hebbian or competitive rules. Topology: SOM, Hopfield. Illustration: x = (0.2, 0.9), w₁ = (0, 1), w₂ = (1, 0): distances² 0.05 and 1.45 → neuron 1 wins and moves towards x.</li>
        <li><b>Reinforcement</b> <span class="mk">3 marks</span> Agent acts, receives scalar reward r (e.g. +1 win, −1 loss), no correct action given; actions with higher reward become more likely. Topology: any network as policy / value function. Illustration: chess agent learning from game results.</li>
        <li><b>Summary table</b> <span class="mk">2 marks</span> Signal given / learning rule / topology / example for the three.</li></ol>`,
      tg: { q: 'Supervised, unsupervised, reinforcement paradigms explain panni, ovvonnukkum topology, numeric illustration kudunga.', a: 'Plan: supervised e = 0.4498 → SOM winner (0.05 vs 1.45) → reward r chess → summary table.' } },
    { q: 'Write a Python (NumPy) program that (a) counts the parameters of a network from its layer sizes, (b) performs the forward pass of a 2-2-1 sigmoid network with given weight matrices, and (c) verifies the XOR network. Explain how scikit-learn\'s MLPClassifier represents the same topology (hidden_layer_sizes, coefs_, intercepts_).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Parameter counter</b> <span class="mk">3 marks</span> <code>sum((a + 1) * b for a, b in zip(sizes, sizes[1:]))</code>; 4-3-2 → 23, 784-128-10 → 101770.</li>
        <li><b>Forward pass</b> <span class="mk">4 marks</span> <code>sigmoid = lambda z: 1 / (1 + np.exp(-z))</code>; <code>h = sigmoid(W1 @ x + b1)</code>; <code>y = sigmoid(W2 @ h + b2)</code>; prints [0.5502] for the slide example; shapes (2, 2), (2,), (1, 2), (1,).</li>
        <li><b>XOR</b> <span class="mk">3 marks</span> <code>step = lambda z: (z > 0).astype(int)</code>, W1 = [[1, 1], [−1, −1]], b1 = [−0.5, 1.5], W2 = [[1, 1]], b2 = [−1.5]; loop over the 4 inputs → 0, 1, 1, 0.</li>
        <li><b>scikit-learn</b> <span class="mk">3 marks</span> <code>MLPClassifier(hidden_layer_sizes=(4,))</code> gives only the hidden sizes; <code>coefs_[l]</code> has shape (n_in, n_out) (transpose of W, because it computes X @ W), <code>intercepts_[l]</code> shape (n_out,). For 64 inputs, (32,), 10 classes: (64, 32), (32, 10), 2410 parameters.</li></ol>`,
      tg: { q: 'Parameters count, 2-2-1 forward pass, XOR verify pannura NumPy program ezhudhi, MLPClassifier adhe topology-a epdi represent pannudhu nu explain.', a: 'Plan: zip sum → sigmoid, @, 0.5502 → step, XOR loop → hidden_layer_sizes, coefs_ (n_in, n_out) transpose, 2410 example.' } },
  ],
};

/* ---------- Animations ---------- */
const NM432 = (l, i) => l === 0 ? `x${i + 1}` : l === 1 ? `h${i + 1}` : `y${i + 1}`;
const capNote = t => `<p class="stepinfo" style="text-align:center;margin:4px 0 0">${t}</p>`;
const ANIMS = {
  /* NEW WORD: building the 4-3-2 topology piece by piece and counting its parameters */
  layers(el){
    const lines = [
      L2s('Input layer: 4 nodes x₁ … x₄ (they only hold the numbers)', 'Input layer: 4 nodes x₁ … x₄ (numbers-a hold mattum pannum)'),
      L2s('Hidden layer: 3 neurons h₁, h₂, h₃', 'Hidden layer: 3 neurons h₁, h₂, h₃'),
      L2s('W⁽¹⁾: every input → every hidden neuron: 3 × 4 = 12 weights', 'W⁽¹⁾: ovvoru input → ovvoru hidden neuron: 3 × 4 = 12 weights'),
      L2s('Row 1 of W⁽¹⁾ = the 4 weights coming into h₁', 'W⁽¹⁾ row 1 = h₁-kulla varra 4 weights'),
      L2s('b⁽¹⁾: 3 biases → layer 1 has (4 + 1) × 3 = 15 parameters', 'b⁽¹⁾: 3 biases → layer 1-la (4 + 1) × 3 = 15 parameters'),
      L2s('Output layer: W⁽²⁾ is 2 × 3 = 6 weights, b⁽²⁾ has 2 → (3 + 1) × 2 = 8', 'Output layer: W⁽²⁾ 2 × 3 = 6 weights, b⁽²⁾-la 2 → (3 + 1) × 2 = 8'),
      L2s('Total: 15 + 8 = 23 parameters', 'Mottham: 15 + 8 = 23 parameters'),
      L2s('PIN-code network 784-128-10: 1,00,480 + 1,290 = 1,01,770', 'PIN-code network 784-128-10: 1,00,480 + 1,290 = 1,01,770')];
    const net = o => netSVG([4, 3, 2], Object.assign({ w: 460, h: 250, names: NM432 }, o));
    const frames = [
      { pic: net({ show: 1, edges: 0 }), on: 0, upto: 1, vars: [lv('n₀', L2s('number of input nodes', 'input nodes ennikkai'), '4', L2s('one per feature', 'feature-ku onnu'), true)],
        cap: ['The input layer just holds the 4 input numbers. It has no weights and no biases of its own.', 'Input layer 4 input numbers-a hold mattum pannum. Adhukku sondha weights-um illa, biases-um illa.'] },
      { pic: net({ show: 2, edges: 0 }), on: 1, upto: 2, vars: [lv('n₀', L2s('input nodes', 'input nodes'), '4', ''), lv('n₁', L2s('hidden neurons', 'hidden neurons'), '3', L2s('our design choice', 'namma design choice'), true)],
        cap: ['Next comes a hidden layer of 3 neurons. Its size is our choice; the data does not fix it.', 'Adutha hidden layer, 3 neurons. Adhoda size namma choice; data adha fix pannaadhu.'] },
      { pic: net({ show: 2, edges: 1, hot: (l) => l === 0 }), on: 2, upto: 3, vars: [lv('W⁽¹⁾', L2s('weights input → hidden', 'weights input → hidden'), '3 × 4', L2s('rows = 3 neurons, columns = 4 inputs', 'rows = 3 neurons, columns = 4 inputs'), true), lv(L2s('weights', 'weights'), L2s('lines drawn', 'varaindha lines'), '12', '3 × 4', true)],
        cap: ['Fully connected: every input sends a line to every hidden neuron. 4 × 3 = 12 lines, one weight on each: they form the 3 × 4 matrix W⁽¹⁾.', 'Fully connected: ovvoru input-um ovvoru hidden neuron-kkum line anuppum. 4 × 3 = 12 lines, ovvonnulayum oru weight: avanga 3 × 4 matrix W⁽¹⁾.'] },
      { pic: net({ show: 2, edges: 1, hot: (l, i, j) => l === 0 && j === 0, hotNode: (l, i) => l === 1 && i === 0 }), on: 3, upto: 4, vars: [lv(L2s('row 1', 'row 1'), L2s('weights into h₁', 'h₁-kulla varra weights'), 'w₁₁ w₁₂ w₁₃ w₁₄', L2s('first index = receiving neuron', 'first index = receive pannura neuron'), true), lv('z₁', L2s('weighted sum of h₁', 'h₁-oda weighted sum'), 'w₁₁x₁ + … + w₁₄x₄ + b₁', L2s('row 1 · x + b₁', 'row 1 · x + b₁'))],
        cap: ['The 4 orange lines all end at h₁: they are row 1 of W⁽¹⁾. Row 1 times x, plus b₁, is the weighted sum of h₁ (Topic 35).', '4 orange lines-um h₁-la mudiyudhu: adhu W⁽¹⁾-oda row 1. Row 1 × x + b₁ = h₁-oda weighted sum (Topic 35).'] },
      { pic: net({ show: 2, edges: 1 }), on: 4, upto: 5, vars: [lv('b⁽¹⁾', L2s('one bias per hidden neuron', 'hidden neuron-ku oru bias'), '3', ''), lv('P₁', L2s('parameters of layer 1', 'layer 1 parameters'), '15', '12 + 3 = (4 + 1) × 3', true)],
        cap: ['Each hidden neuron also has a bias: 3 more numbers. Layer 1 has 12 + 3 = 15 parameters.', 'Ovvoru hidden neuron-kkum oru bias: innum 3 numbers. Layer 1-la 12 + 3 = 15 parameters.'] },
      { pic: net({ hot: (l) => l === 1 }), on: 5, upto: 6, vars: [lv('W⁽²⁾', L2s('weights hidden → output', 'weights hidden → output'), '2 × 3', '6', true), lv('b⁽²⁾', L2s('output biases', 'output biases'), '2', ''), lv('P₂', L2s('parameters of layer 2', 'layer 2 parameters'), '8', '6 + 2 = (3 + 1) × 2', true)],
        cap: ['The output layer has 2 neurons. W⁽²⁾ joins 3 hidden neurons to 2 outputs: a 2 × 3 matrix (6 weights) plus 2 biases = 8.', 'Output layer-la 2 neurons. W⁽²⁾ 3 hidden neurons-a 2 outputs-oda inaikkum: 2 × 3 matrix (6 weights) + 2 biases = 8.'] },
      { pic: net({}), on: 6, upto: 7, vars: [lv('P₁', '', '15', '(4 + 1) × 3'), lv('P₂', '', '8', '(3 + 1) × 2'), lv('P', L2s('all parameters of 4-3-2', '4-3-2-oda ella parameters'), '23', '15 + 8 = 18 weights + 5 biases', true)],
        cap: ['The whole 4-3-2 network has 23 numbers to learn: 18 weights (lines) and 5 biases (one per computing neuron).', 'Mottha 4-3-2 network-la learn panna 23 numbers: 18 weights (lines), 5 biases (calculate pannura neuron-ku onnu).'] },
      { pic: netSVG([784, 128, 10], { w: 460, h: 260, maxN: 8 }) + capNote(L2s('Big layers are drawn shortened (⋮).', 'Periya layers surukki (⋮) varaiyapattirukku.')), on: 7, upto: 8, vars: [lv('P₁', L2s('layer 1 of 784-128-10', '784-128-10 layer 1'), '1,00,480', '(784 + 1) × 128', true), lv('P₂', L2s('layer 2', 'layer 2'), '1,290', '(128 + 1) × 10'), lv('P', L2s('all parameters', 'ella parameters'), '1,01,770', '1,00,480 + 1,290', true)],
        cap: ['The same rule for the PIN-code network: 1,01,770 parameters, almost all in the first layer. The topology alone tells us the size of the learning problem.', 'PIN-code network-kkum adhe rule: 1,01,770 parameters, kittatthatta ellam first layer-la. Topology mattume learning problem evlo periyadhu nu sollidum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: the forward pass through the 2-2-1 example, every number */
  forward(el){
    const { z1, h, z2, y } = RUNEX;
    const lines = [
      'x = (0.5, 1.0)',
      `z₁ = 0.2(0.5) + (−0.4)(1.0) + 0.1 = ${f4(z1[0])}`,
      `z₂ = 0.7(0.5) + 0.1(1.0) + (−0.3) = ${f4(z1[1])}`,
      `h₁ = σ(${f4(z1[0])}) = ${f4(h[0])},  h₂ = σ(${f4(z1[1])}) = ${f4(h[1])}`,
      `z₃ = 0.6(${f4(h[0])}) + (−0.5)(${f4(h[1])}) + 0.2 = ${f4(z2[0])}`,
      `ŷ = σ(${f4(z2[0])}) = ${f4(y[0])}`,
      L2s('Matrix form: ŷ = σ(W⁽²⁾ σ(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾)', 'Matrix form: ŷ = σ(W⁽²⁾ σ(W⁽¹⁾x + b⁽¹⁾) + b⁽²⁾)')];
    const W = (l, i, j) => nf(l === 0 ? EX.W1[j][i] : EX.W2[j][i]);
    const pic = (vals, o = {}) => netSVG([2, 2, 1], Object.assign({ w: 460, h: 230, r: 25, vals, wlab: W, names: (l, i) => l === 0 ? `x${i + 1}` : l === 1 ? `h${i + 1}` : 'ŷ' }, o)) + capNote(L2s('Biases: b⁽¹⁾ = (0.1, −0.3) for h₁, h₂ and b⁽²⁾ = 0.2 for ŷ.', 'Biases: h₁, h₂-ku b⁽¹⁾ = (0.1, −0.3), ŷ-ku b⁽²⁾ = 0.2.'));
    const X = ['0.5', '1.0'];
    const plotAfter = pts => p => { const host = p.querySelector('.minip'); if (host) MK.plot(host, { x: [-3, 3], y: [0, 1], h: 200, xlabel: 'z', ylabel: 'sigma(z)', fns: [{ f: sig, color: '#2e44b8' }], points: pts }); };
    const frames = [
      { pic: pic([X, ['', ''], ['']]), on: 0, upto: 1, vars: [lv('x', L2s('the input', 'input'), '(0.5, 1.0)', L2s('given', 'kuduthadhu'), true), lv('W⁽¹⁾', L2s('hidden weights (numbers on the left lines)', 'hidden weights (left lines mela numbers)'), '[[0.2, −0.4], [0.7, 0.1]]', '2 × 2'), lv('W⁽²⁾', L2s('output weights', 'output weights'), '[0.6, −0.5]', '1 × 2')],
        cap: ['The input (0.5, 1.0) sits in the input layer. The numbers on the lines are the weights; the biases are written below.', 'Input (0.5, 1.0) input layer-la irukku. Lines mela irukura numbers weights; biases keezha ezhudhirukku.'] },
      { pic: pic([X, [f2(z1[0]), ''], ['']], { hot: (l, i, j) => l === 0 && j === 0, hotNode: (l, i) => l === 1 && i === 0 }), on: 1, upto: 2, vars: [lv(L2s('row 1 · x', 'row 1 · x'), L2s('weights into h₁ times the inputs', 'h₁-kulla varra weights × inputs'), '0.1 − 0.4 = −0.3', '0.2 × 0.5, (−0.4) × 1.0'), lv('z₁', L2s('weighted sum of h₁', 'h₁-oda weighted sum'), f4(z1[0]), '−0.3 + b₁ (0.1)', true)],
        cap: ['Hidden neuron 1 multiplies each input by the weight on its line (orange) and adds its bias: z₁ = 0.1 − 0.4 + 0.1 = −0.2.', 'Hidden neuron 1 ovvoru input-ayum adhoda line (orange) weight-aal multiply panni bias add pannum: z₁ = 0.1 − 0.4 + 0.1 = −0.2.'] },
      { pic: pic([X, [f2(z1[0]), f2(z1[1])], ['']], { hot: (l, i, j) => l === 0 && j === 1, hotNode: (l, i) => l === 1 && i === 1 }), on: 2, upto: 3, vars: [lv('z₁', '', f4(z1[0]), ''), lv(L2s('row 2 · x', 'row 2 · x'), L2s('weights into h₂ times the inputs', 'h₂-kulla varra weights × inputs'), '0.35 + 0.1 = 0.45', '0.7 × 0.5, 0.1 × 1.0'), lv('z₂', L2s('weighted sum of h₂', 'h₂-oda weighted sum'), f4(z1[1]), '0.45 + b₂ (−0.3)', true)],
        cap: ['Hidden neuron 2 does the same with row 2 of W⁽¹⁾: z₂ = 0.35 + 0.1 − 0.3 = 0.15. Both sums together are W⁽¹⁾x + b⁽¹⁾.', 'Hidden neuron 2 W⁽¹⁾-oda row 2-oda adhe pannum: z₂ = 0.35 + 0.1 − 0.3 = 0.15. Rendu sums-um serndhu W⁽¹⁾x + b⁽¹⁾.'] },
      { pic: pic([X, [f4(h[0]), f4(h[1])], ['']], { hotNode: (l) => l === 1 }) + '<div class="minip"></div>', on: 3, upto: 4, vars: [lv('h₁', L2s('output of hidden neuron 1', 'hidden neuron 1 output'), f4(h[0]), '1 / (1 + e^0.2) = 1 / 2.2214', true), lv('h₂', L2s('output of hidden neuron 2', 'hidden neuron 2 output'), f4(h[1]), '1 / (1 + e^−0.15) = 1 / 1.8607', true)],
        after: plotAfter([{ x: z1[0], y: h[0], label: 'h1', color: '#0f766e' }, { x: z1[1], y: h[1], label: 'h2', color: '#0f766e' }]),
        cap: ['The sigmoid (Topic 36) squashes each sum into (0, 1): h = (0.4502, 0.5374). On the curve both points sit near the middle, where the neuron is most sensitive.', 'Sigmoid (Topic 36) ovvoru sum-ayum (0, 1)-kulla surukkum: h = (0.4502, 0.5374). Curve-la rendu points-um naduvula, neuron romba sensitive-aa irukura idam.'] },
      { pic: pic([X, [f4(h[0]), f4(h[1])], [f2(z2[0])]], { hot: (l) => l === 1, hotNode: (l) => l === 2 }), on: 4, upto: 5, vars: [lv('0.6 h₁', '', f4(0.6 * h[0]), '0.6 × 0.4502'), lv('−0.5 h₂', '', f4(-0.5 * h[1]), '−0.5 × 0.5374'), lv('z₃', L2s('weighted sum of the output neuron', 'output neuron weighted sum'), f4(z2[0]), '0.2701 − 0.2687 + 0.2', true)],
        cap: ['Now h is the input of the output layer. The output neuron computes W⁽²⁾h + b⁽²⁾ = 0.2701 − 0.2687 + 0.2 = 0.2014.', 'Ippo h output layer-oda input. Output neuron W⁽²⁾h + b⁽²⁾ = 0.2701 − 0.2687 + 0.2 = 0.2014 kandupidikkum.'] },
      { pic: pic([X, [f4(h[0]), f4(h[1])], [f4(y[0])]], { hotNode: (l) => l === 2 }), on: 5, upto: 6, vars: [lv('ŷ', L2s('network output', 'network output'), f4(y[0]), '1 / (1 + e^−0.2014) = 1 / 1.8176', true)],
        cap: ['A last sigmoid gives the prediction ŷ = 0.5502. If this network says "probability that the letter is for Chennai", it is just above one half.', 'Kadaisi sigmoid prediction ŷ = 0.5502 kudukkum. Indha network "letter Chennai-ku pogum probability" nu sonnaa, adhu arai-ku konjam mela.'] },
      { pic: pic([X, [f4(h[0]), f4(h[1])], [f4(y[0])]]), on: 6, upto: 7, vars: [lv('z⁽¹⁾', L2s('hidden sums', 'hidden sums'), '(−0.2, 0.15)', 'W⁽¹⁾x + b⁽¹⁾'), lv('h', L2s('hidden outputs', 'hidden outputs'), '(0.4502, 0.5374)', 'σ(z⁽¹⁾)'), lv('ŷ', L2s('output', 'output'), f4(y[0]), 'σ(W⁽²⁾h + b⁽²⁾)', true)],
        cap: ['The whole pass is two matrix–vector products, two bias additions and two sigmoids — the same two lines of NumPy we trace at the end of the topic.', 'Mottha pass = rendu matrix–vector products, rendu bias additions, rendu sigmoids — topic kadaisila trace pannura adhe rendu NumPy lines.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* WORKED EXAMPLE: XOR through the OR / NAND / AND network */
  xor(el){
    const lines = [
      L2s('h₁ = step(x₁ + x₂ − 0.5)   (OR)', 'h₁ = step(x₁ + x₂ − 0.5)   (OR)'),
      L2s('h₂ = step(−x₁ − x₂ + 1.5)   (NAND)', 'h₂ = step(−x₁ − x₂ + 1.5)   (NAND)'),
      L2s('ŷ = step(h₁ + h₂ − 1.5)   (AND)', 'ŷ = step(h₁ + h₂ − 1.5)   (AND)'),
      ...XIN.map(([a, b]) => { const r = xorRow(a, b); return `(${a}, ${b}): h = (${r.h1}, ${r.h2}) → z = ${nf(r.zy)} → ŷ = ${r.y}`; }),
      L2s('Outputs 0, 1, 1, 0 = XOR ✓', 'Outputs 0, 1, 1, 0 = XOR ✓')];
    const XW = (l, i, j) => l === 0 ? String([[1, 1], [-1, -1]][j][i]) : '1';
    const net = (vals, o = {}) => netSVG([2, 2, 1], Object.assign({ w: 420, h: 220, r: 22, vals, wlab: XW, labels: ['Input', 'OR / NAND', 'AND'], names: (l, i) => l === 0 ? `x${i + 1}` : l === 1 ? (i ? 'NAND' : 'OR') : 'ŷ' }, o)) + capNote(L2s('Biases: OR −0.5, NAND +1.5, AND −1.5. A neuron outputs 1 when its sum is above 0.', 'Biases: OR −0.5, NAND +1.5, AND −1.5. Sum 0-ku mela-na neuron 1 kudukkum.'));
    const tbl = n => `<table class="t mini" style="margin:6px auto"><tr><th>x₁</th><th>x₂</th><th>h₁ (OR)</th><th>h₂ (NAND)</th><th>ŷ</th><th>XOR</th></tr>${XIN.map(([a, b], k) => { const r = xorRow(a, b); return k < n ? `<tr><td>${a}</td><td>${b}</td><td>${r.h1}</td><td>${r.h2}</td><td><b>${r.y}</b></td><td>${r.t} ${r.y === r.t ? '✅' : '❌'}</td></tr>` : `<tr><td>${a}</td><td>${b}</td><td></td><td></td><td></td><td></td></tr>`; }).join('')}</table>`;
    const frames = [{ pic: net([['', ''], ['', ''], ['']]) + tbl(0), on: [0, 1, 2], upto: 3, vars: [lv('OR', L2s('hidden neuron 1', 'hidden neuron 1'), 'w = (1, 1), b = −0.5', L2s('1 if at least one input is 1', 'kammiyaa oru input 1-na 1'), true), lv('NAND', L2s('hidden neuron 2', 'hidden neuron 2'), 'w = (−1, −1), b = 1.5', L2s('1 unless both are 1', 'rendum 1 illa-na 1'), true), lv('AND', L2s('output neuron', 'output neuron'), 'w = (1, 1), b = −1.5', L2s('1 only if both hidden are 1', 'rendu hidden-um 1-na mattum 1'))],
      cap: ['Three threshold neurons. Hidden: OR and NAND. Output: AND of the two hidden outputs. XOR = "at least one" AND "not both".', 'Moonu threshold neurons. Hidden: OR, NAND. Output: rendu hidden outputs-oda AND. XOR = "kammiyaa onnu" AND "rendum illa".'] }];
    XIN.forEach(([a, b], k) => {
      const r = xorRow(a, b);
      frames.push({ pic: net([[String(a), String(b)], [String(r.h1), String(r.h2)], [String(r.y)]], { hotNode: (l, i) => (l === 1 && (i ? r.h2 : r.h1)) || (l === 2 && r.y) }) + tbl(k + 1), on: 3 + k, upto: 4 + k,
        vars: [lv('z_OR', L2s('OR sum', 'OR sum'), nf(r.zo), `${a} + ${b} − 0.5`), lv('h₁', 'OR', String(r.h1), nf(r.zo) + (r.h1 ? ' > 0' : ' ≤ 0')), lv('z_NAND', L2s('NAND sum', 'NAND sum'), nf(r.zn), `−${a} − ${b} + 1.5`), lv('h₂', 'NAND', String(r.h2), nf(r.zn) + (r.h2 ? ' > 0' : ' ≤ 0')), lv('ŷ', L2s('AND of h₁, h₂', 'h₁, h₂-oda AND'), String(r.y), `${r.h1} + ${r.h2} − 1.5 = ${nf(r.zy)}`, true)],
        cap: [`Input (${a}, ${b}): OR gives ${r.h1}, NAND gives ${r.h2}; the AND neuron gets ${r.h1} + ${r.h2} − 1.5 = ${nf(r.zy)}, so ŷ = ${r.y}. XOR(${a}, ${b}) = ${r.t} ✅.`, `Input (${a}, ${b}): OR ${r.h1}, NAND ${r.h2} kudukkum; AND neuron-ku ${r.h1} + ${r.h2} − 1.5 = ${nf(r.zy)}, so ŷ = ${r.y}. XOR(${a}, ${b}) = ${r.t} ✅.`] });
    });
    frames.push({ pic: `<div class="pickrow" style="align-items:center"><div style="min-width:220px">${xorPlane(true)}</div><div>${tbl(4)}</div></div>`, on: 7, upto: 8, vars: [lv(L2s('OR line', 'OR line'), '', 'x₁ + x₂ = 0.5', L2s('below it: OR is 0', 'adhukku keezha: OR = 0')), lv(L2s('NAND line', 'NAND line'), '', 'x₁ + x₂ = 1.5', L2s('above it: NAND is 0', 'adhukku mela: NAND = 0')), lv(L2s('band', 'band'), L2s('both hidden neurons are 1', 'rendu hidden-um 1'), '(0, 1), (1, 0)', '0.5 < x₁ + x₂ < 1.5', true), lv('P', L2s('parameters', 'parameters'), '9', '3 × 2 + 3')],
      cap: ['Geometry: each hidden neuron draws one line. The output neuron says 1 only inside the green band between them, which holds exactly (0, 1) and (1, 0). Two lines did what one line never can.', 'Geometry: ovvoru hidden neuron-um oru line podum. Avanga naduvula irukura green band-kulla mattum output neuron 1 sollum; adhula sariyaa (0, 1), (1, 0). Oru line-aal eppovum mudiyaadhadha rendu lines pannuchu.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: forward(x, W1, b1, W2, b2) line by line */
  codetrace(el){
    const code = ['import numpy as np', ''].concat(PY_SIG.split('\n'), [''], PY_FWD.split('\n'), [''], PY_DATA.split('\n'), ['print(forward(x, W1, b1, W2, b2))']).map(esc);
    const { z1, h, z2, y } = RUNEX, Wx = matvec(EX.W1, EX.x), Wh = matvec(EX.W2, h);
    const arr = v => '[' + v.map(f4).join(', ') + ']';
    const ROWS = {
      x: ['x', '(2,)', '[0.5, 1.0]'], W1: ['W1', '(2, 2)', '[[0.2, −0.4], [0.7, 0.1]]'], b1: ['b1', '(2,)', '[0.1, −0.3]'], W2: ['W2', '(1, 2)', '[[0.6, −0.5]]'], b2: ['b2', '(1,)', '[0.2]'],
      z1: ['z1', '(2,)', arr(z1)], h: ['h', '(2,)', arr(h)], z2: ['z2', '(1,)', arr(z2)], y: ['y', '(1,)', arr(y)] };
    const pic = (names, hi, out) => `<div class="lhead">${L2s('Arrays in memory', 'Memory-la arrays')}</div><table class="t mini"><tr><th>${L2s('name', 'peyar')}</th><th>shape</th><th>${L2s('value', 'value')}</th></tr>${names.map(n => `<tr${n === hi ? ' style="background:#fff4e0"' : ''}><td><code>${ROWS[n][0]}</code></td><td>${ROWS[n][1]}</td><td>${ROWS[n][2]}</td></tr>`).join('') || `<tr><td colspan="3" class="stepinfo">${L2s('nothing yet', 'innum onnum illa')}</td></tr>`}</table>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const D = ['x', 'W1', 'b1', 'W2', 'b2'];
    const f = (on, names, hi, vars, cap, out) => ({ on, pic: pic(names, hi, out), vars, cap });
    const frames = [
      f(0, [], null, [lv('np', L2s('the NumPy library', 'NumPy library'), 'module', 'import')], ['NumPy gives arrays, the matrix product <code>@</code> and <code>np.exp</code>, which works on a whole array.', 'NumPy arrays, matrix product <code>@</code>, mottha array-layum work aagura <code>np.exp</code> kudukkum.']),
      f([2, 3], [], null, [lv('sigmoid', L2s('function: 1 / (1 + e^(−z)) on every entry', 'function: ovvoru entry-kkum 1 / (1 + e^(−z))'), 'def', L2s('defined, not run yet', 'define aachu, innum run aagala'), true)], ['<code>def sigmoid</code> only stores the function. It runs later, when <code>forward</code> calls it.', '<code>def sigmoid</code> function-a store mattum pannum. <code>forward</code> call pannumbodhu dhaan run aagum.']),
      f([5, 6, 7, 8, 9, 10], [], null, [lv('forward', L2s('function: the whole 2-2-1 forward pass', 'function: mottha 2-2-1 forward pass'), 'def', '', true)], ['<code>def forward</code> stores the forward pass: hidden layer, sigmoid, output layer, sigmoid.', '<code>def forward</code> forward pass-a store pannum: hidden layer, sigmoid, output layer, sigmoid.']),
      f(12, ['x'], 'x', [lv('x', L2s('input vector', 'input vector'), '[0.5, 1.0]', 'shape (2,)', true)], ['x is a 1-D array of 2 numbers: shape (2,).', 'x = 2 numbers irukura 1-D array: shape (2,).']),
      f([13, 14, 15], ['x', 'W1', 'b1'], 'W1', [lv('W1', L2s('hidden weights: row j = weights into hidden neuron j', 'hidden weights: row j = hidden neuron j-kulla varra weights'), '(2, 2)', '(n_out, n_in)', true), lv('b1', L2s('hidden biases', 'hidden biases'), '[0.1, −0.3]', '(2,)')], ['W1 has one row per hidden neuron and one column per input: shape (2, 2). b1 has one bias per hidden neuron.', 'W1-la hidden neuron-ku oru row, input-ku oru column: shape (2, 2). b1-la hidden neuron-ku oru bias.']),
      f([16, 17], D, 'W2', [lv('W2', L2s('output weights: one row (one output neuron)', 'output weights: oru row (oru output neuron)'), '(1, 2)', '(n_out, n_in) = (1, 2)', true), lv('b2', L2s('output bias', 'output bias'), '[0.2]', '(1,)')], ['W2 is (1, 2): one output neuron listening to 2 hidden neurons.', 'W2 (1, 2): 2 hidden neurons-a kekkura oru output neuron.']),
      f([18, 5], D, null, [lv(L2s('call', 'call'), L2s('forward(x, W1, b1, W2, b2)', 'forward(x, W1, b1, W2, b2)'), L2s('jump into the function', 'function-kulla jump'), L2s('the 5 arrays are passed in', '5 arrays ulla anuppapadum'), true)], ['The print line calls <code>forward</code>; Python jumps into the function with the five arrays.', 'Print line <code>forward</code>-a call pannum; Python anju arrays-oda function-kulla jump pannum.']),
      f(6, D.concat(['z1']), 'z1', [lv('W1 @ x', L2s('both hidden weighted sums', 'rendu hidden weighted sums-um'), arr(Wx), '0.2·0.5 − 0.4·1.0, 0.7·0.5 + 0.1·1.0'), lv('z1', L2s('plus the biases', '+ biases'), arr(z1), '[−0.3 + 0.1, 0.45 − 0.3]', true)], ['<code>W1 @ x</code> does both rows at once: [−0.3, 0.45]. Adding b1 gives z1 = [−0.2, 0.15], shape (2,).', '<code>W1 @ x</code> rendu rows-um ore thadava: [−0.3, 0.45]. b1 add panna z1 = [−0.2, 0.15], shape (2,).']),
      f([7, 3], D.concat(['z1', 'h']), 'h', [lv('z', L2s('argument of sigmoid = z1', 'sigmoid argument = z1'), arr(z1), ''), lv('h', L2s('hidden outputs', 'hidden outputs'), arr(h), '1 / (1 + np.exp(−z)) on each entry', true)], ['<code>sigmoid(z1)</code> runs line 3 on the whole array: h = [0.4502, 0.5374].', '<code>sigmoid(z1)</code> line 3-a mottha array-layum run pannum: h = [0.4502, 0.5374].']),
      f(8, D.concat(['z1', 'h', 'z2']), 'z2', [lv('W2 @ h', L2s('output weighted sum', 'output weighted sum'), arr(Wh), '0.6·0.4502 − 0.5·0.5374'), lv('z2', L2s('plus b2', '+ b2'), arr(z2), '0.0014 + 0.2', true)], ['<code>W2 @ h</code> is (1, 2) @ (2,) → (1,): [0.0014]. Adding b2 gives z2 = [0.2014].', '<code>W2 @ h</code> = (1, 2) @ (2,) → (1,): [0.0014]. b2 add panna z2 = [0.2014].']),
      f([9, 3], D.concat(['z1', 'h', 'z2', 'y']), 'y', [lv('y', L2s('network output', 'network output'), arr(y), 'sigmoid(z2)', true)], ['<code>sigmoid(z2)</code> gives y = [0.5502].', '<code>sigmoid(z2)</code> y = [0.5502] kudukkum.']),
      f(10, D.concat(['z1', 'h', 'z2', 'y']), 'y', [lv(L2s('return', 'return'), L2s('the value sent back to the caller', 'caller-ku thirumba anuppura value'), arr(y), 'y', true)], ['<code>return y</code> sends the 1-element array back to the print line.', '<code>return y</code> 1-element array-a print line-ku thirumba anuppum.']),
      f(18, D.concat(['z1', 'h', 'z2', 'y']), null, [lv(L2s('printed', 'print aanadhu'), '', '[0.5501767]', L2s('NumPy shows 8 significant digits', 'NumPy 8 significant digits kaattum'), true)], ['Printed [0.5501767]: the same 0.5502 we found by hand on the slides.', 'Print aanadhu [0.5501767]: slides-la kaila kandupidicha adhe 0.5502.'], '[0.5501767]'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['One layer', R`z = Wx + b,\quad h = \sigma(z),\quad W \in \mathbb{R}^{n_{out} \times n_{in}}`, 'Row j of W holds the weights into neuron j; w_ji = weight to neuron j from input i.'],
  ['Forward pass', R`h^{(0)} = x,\quad h^{(l)} = \sigma\big(W^{(l)} h^{(l-1)} + b^{(l)}\big),\quad \hat y = h^{(L)}`, 'Layer by layer: matrix × vector, add bias, apply the activation.'],
  ['Parameters of a dense network', R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`, 'Weights n_{l−1} n_l plus biases n_l for every layer. 4-3-2 → 23, 784-128-10 → 101,770.'],
  ['Sigmoid', R`\sigma(z) = \frac{1}{1 + e^{-z}},\quad \sigma'(z) = \sigma(z)(1 - \sigma(z))`, 'Squashes to (0, 1); flat (saturated) when |z| is large.'],
  ['XOR network', R`\text{XOR} = \text{AND}(\text{OR}(x_1, x_2), \text{NAND}(x_1, x_2))`, 'OR (1, 1, −0.5), NAND (−1, −1, 1.5), AND (1, 1, −1.5) with step units.'],
  ['Linear collapse', R`W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = (W^{(2)}W^{(1)})x + (W^{(2)}b^{(1)} + b^{(2)})`, 'Without a non-linear activation, extra layers add nothing.'],
  ['Recurrent layer', R`h_t = f\big(W x_t + U h_{t-1} + b\big)`, 'The feedback term U h_{t−1} gives the network memory.'],
  ['Universal approximation', R`\Big|f(x) - \sum_{j=1}^{N} v_j\,\sigma(w_j^{\top}x + b_j)\Big| < \varepsilon`, 'One hidden layer with enough sigmoid units can approximate any continuous f on a bounded region.'],
];
const PH_TG = {
  'Row j of W holds the weights into neuron j; w_ji = weight to neuron j from input i.': `W-oda row j-la neuron j-kulla varra weights; w_ji = input i-la irundhu neuron j-ku weight.`,
  'Layer by layer: matrix × vector, add bias, apply the activation.': `Layer by layer: matrix × vector, bias add, activation apply.`,
  'Weights n_{l−1} n_l plus biases n_l for every layer. 4-3-2 → 23, 784-128-10 → 101,770.': `Ovvoru layer-kkum weights n_{l−1} n_l + biases n_l. 4-3-2 → 23, 784-128-10 → 101,770.`,
  'Squashes to (0, 1); flat (saturated) when |z| is large.': `(0, 1)-kulla surukkum; |z| periyadhaa irundhaa flat (saturated).`,
  'OR (1, 1, −0.5), NAND (−1, −1, 1.5), AND (1, 1, −1.5) with step units.': `Step units-oda OR (1, 1, −0.5), NAND (−1, −1, 1.5), AND (1, 1, −1.5).`,
  'Without a non-linear activation, extra layers add nothing.': `Non-linear activation illaama extra layers edhuvum serkkaadhu.`,
  'The feedback term U h_{t−1} gives the network memory.': `Feedback term U h_{t−1} network-ku memory kudukkum.`,
  'One hidden layer with enough sigmoid units can approximate any continuous f on a bounded region.': `Podhumaana sigmoid units irukura oru hidden layer, bounded region-la endha continuous f-ayum approximate pannum.`,
};

LESSONS.push({
 num: 37, co: 'CO4', k: 'K2', title: 'Network topology',
 sub: 'Describe a neural network by its layers and connections, write its weight matrices with the right shapes, count its parameters, push numbers through it layer by layer by hand and in NumPy, and see why a hidden layer solves XOR',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
