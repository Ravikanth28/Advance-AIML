/* Topic 33 · Activation functions (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const sig = z => 1 / (1 + Math.exp(-z));
const r4 = x => Math.round(x * 10000) / 10000;
const f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const nn = x => { const v = r4(x); return Object.is(v, -0) ? '0' : String(v); };   // short number: 0.8808, 2, -0.02
const softplus = z => z > 30 ? z : Math.log1p(Math.exp(z));
/* every activation: f, its slope d, a short name, range, y-range for graphs, and the biggest slope it can have */
const ACT = {
  identity: { name: 'Identity (linear)', tex: R`f(z) = z`, dtex: R`f'(z) = 1`, f: z => z, d: () => 1, range: '(−∞, ∞)', y: [-6, 6], maxd: 1 },
  step:     { name: 'Binary step', tex: R`f(z) = \begin{cases}1 & z \ge 0\\0 & z < 0\end{cases}`, dtex: R`f'(z) = 0\ (z \ne 0)`, f: z => z >= 0 ? 1 : 0, d: () => 0, range: '{0, 1}', y: [-0.3, 1.3], maxd: 0 },
  sign:     { name: 'Bipolar step (sign)', tex: R`f(z) = \begin{cases}+1 & z \ge 0\\-1 & z < 0\end{cases}`, dtex: R`f'(z) = 0\ (z \ne 0)`, f: z => z >= 0 ? 1 : -1, d: () => 0, range: '{−1, +1}', y: [-1.4, 1.4], maxd: 0 },
  sigmoid:  { name: 'Sigmoid (logistic)', tex: R`\sigma(z) = \frac{1}{1 + e^{-z}}`, dtex: R`\sigma'(z) = \sigma(z)(1 - \sigma(z))`, f: sig, d: z => sig(z) * (1 - sig(z)), range: '(0, 1)', y: [-0.15, 1.15], maxd: 0.25 },
  tanh:     { name: 'Tanh', tex: R`\tanh z = \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}}`, dtex: R`\tanh'(z) = 1 - \tanh^2 z`, f: Math.tanh, d: z => 1 - Math.tanh(z) ** 2, range: '(−1, 1)', y: [-1.3, 1.3], maxd: 1 },
  relu:     { name: 'ReLU', tex: R`f(z) = \max(0, z)`, dtex: R`f'(z) = \begin{cases}1 & z > 0\\0 & z \le 0\end{cases}`, f: z => Math.max(0, z), d: z => z > 0 ? 1 : 0, range: '[0, ∞)', y: [-1.5, 6], maxd: 1 },
  leaky:    { name: 'Leaky ReLU (α = 0.01)', tex: R`f(z) = \begin{cases}z & z > 0\\ \alpha z & z \le 0\end{cases}`, dtex: R`f'(z) = \begin{cases}1 & z > 0\\ \alpha & z \le 0\end{cases}`, f: z => z > 0 ? z : 0.01 * z, d: z => z > 0 ? 1 : 0.01, range: '(−∞, ∞)', y: [-1.5, 6], maxd: 1 },
  elu:      { name: 'ELU (α = 1)', tex: R`f(z) = \begin{cases}z & z > 0\\ \alpha(e^{z} - 1) & z \le 0\end{cases}`, dtex: R`f'(z) = \begin{cases}1 & z > 0\\ \alpha e^{z} & z \le 0\end{cases}`, f: z => z > 0 ? z : Math.exp(z) - 1, d: z => z > 0 ? 1 : Math.exp(z), range: '(−α, ∞)', y: [-1.5, 6], maxd: 1 },
  softplus: { name: 'Softplus', tex: R`f(z) = \ln(1 + e^{z})`, dtex: R`f'(z) = \sigma(z)`, f: softplus, d: sig, range: '(0, ∞)', y: [-1.5, 6], maxd: 1 },
};
const KEYS = Object.keys(ACT);
/* zone of a neuron at z: active (slope ≥ 30 % of its best), saturated (small slope), dead (slope ≈ 0) */
const zoneOf = (k, z) => { const m = ACT[k].maxd; if (!m) return 'bad'; const r = ACT[k].d(z) / m; return r >= 0.3 ? 'ok' : r > 0.005 ? 'mid' : 'bad'; };
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZC = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
const bandsOf = (k, x0, x1) => { const out = []; let cur = null; for (let z = x0; z <= x1 + 1e-9; z += 0.05){ const zn = zoneOf(k, z); if (!cur || cur.zn !== zn){ if (cur) cur.x2 = z; cur = { zn, x1: z, x2: x1 }; out.push(cur); } } return out.map(b => ({ x1: b.x1, x2: b.x2, color: ZC[b.zn], label: ZI[b.zn] })); };
const softmax = (zs, t = 1) => { const s = zs.map(v => v / t), m = Math.max(...s), e = s.map(v => Math.exp(v - m)), S = e.reduce((a, b) => a + b, 0); return e.map(v => v / S); };
/* a tiny graph of a function (for slide tables) */
const spark = (f, y0, y1, col = '#2e44b8') => { const W = 110, H = 56; let p = ''; for (let i = 0; i <= 80; i++){ const z = -4 + 8 * i / 80, y = Math.min(Math.max(f(z), y0), y1); p += (i ? 'L' : 'M') + (i * W / 80).toFixed(1) + ' ' + (H - (y - y0) / (y1 - y0) * H).toFixed(1); } const zy = H - (0 - y0) / (y1 - y0) * H; return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" width="${W}" height="${H}" style="vertical-align:middle"><line x1="0" y1="${zy.toFixed(1)}" x2="${W}" y2="${zy.toFixed(1)}" stroke="#98a2b3" stroke-width="1"/><line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" stroke="#98a2b3" stroke-width="1"/><path d="${p}" fill="none" stroke="${col}" stroke-width="2.5"/></svg>`; };
const SP = k => spark(ACT[k].f, ACT[k].y[0], Math.min(ACT[k].y[1], 4.5));
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');

/* ── Python shared by slides, examples and tasks (no backslashes inside) ── */
const PY_SOFTMAX = `import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    s = sum(e)
    return [x / s for x in e]

p = softmax([2.0, 1.0, 0.1])
print([round(x, 4) for x in p])`;
const PY_ACTS = `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    s = sigmoid(z)
    return s * (1 - s)

def tanh_grad(z):
    t = math.tanh(z)
    return 1 - t * t

def relu(z):
    return max(0.0, z)

def relu_grad(z):
    return 1.0 if z > 0 else 0.0

def leaky_relu(z, a=0.01):
    return z if z > 0 else a * z`;

/* ---------- Real life first: switch, fan regulator, water tap, cricket win predictor ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A switch, a fan regulator, a tap and a cricket win predictor', b: `
    <p class="big">In Topic 32 a neuron added up its inputs: ${T(R`z = w \cdot x + b`)}. That number z can be anything: −7, 0.3, 250. Before the neuron passes it on, it must <b>decide how strongly to fire</b>. The rule that decides is the <b>activation function</b>. Look around the house: you already use four of them.</p>
    <table class="t"><tr><th>At home</th><th>What it does with the push z</th><th>Activation</th><th>Graph</th></tr>
      <tr><td>💡 Light switch</td><td>OFF or ON, nothing in between</td><td>binary step</td><td>${SP('step')}</td></tr>
      <tr><td>🌀 Fan regulator</td><td>turns smoothly from 0 to full speed, then stops increasing</td><td>sigmoid</td><td>${SP('sigmoid')}</td></tr>
      <tr><td>🚰 Water tap on a pipe</td><td>no water for a negative push; more push, more water</td><td>ReLU</td><td>${SP('relu')}</td></tr>
      <tr><td>🏏 TV win predictor</td><td>India 66 %, Draw 24 %, Australia 10 %: the shares add up to 100 %</td><td>softmax</td><td>—</td></tr></table>
    <ul class="pts">
      <li>A bank's loan neuron gets z = 2 for Meena. Sigmoid turns it into σ(2) = <b>0.88</b>: "88 % likely to repay". For Ravi, z = −2 gives <b>0.12</b>.</li>
      <li>Without an activation, stacking 10 layers is no better than <b>one</b> straight line. The bends (non-linearity) are what let a network learn curved boundaries (for example: which customers will buy, which will not).</li>
      <li>Training uses the <b>slope</b> of the activation (Topic 5). If the slope is 0 (switch) the network cannot learn; if it is tiny in every layer, learning dies out (vanishing gradient).</li>
    </ul>
    <div class="remember"><b>This topic:</b> why we need an activation → step functions → sigmoid → tanh → ReLU family → softmax → vanishing gradient and dying ReLU → which one to choose → Python for all of them.</div>
    <div class="uses"><div>🏦 <b>Loan approval</b>: sigmoid gives a probability</div><div>📷 <b>Face unlock</b>: ReLU in every hidden layer</div><div>✍️ <b>Digit reader (0–9)</b>: softmax over 10 classes</div><div>🏠 <b>House price</b>: linear output</div></div>`,
  tb: `
    <p class="big">Topic 32-la neuron adhoda inputs-a add pannuchu: ${T(R`z = w \cdot x + b`)}. Andha z edhu venaalum aagalaam: −7, 0.3, 250. Adutha layer-ku anuppa munnaadi, neuron <b>evlo strong-aa fire pannanum nu mudivu pannanum</b>. Andha mudivu pannura rule-ku peru <b>activation function</b>. Veetla paarunga: naalu activation-a already use pannureenga.</p>
    <table class="t"><tr><th>Veetla</th><th>Push z-a vechu enna pannudhu</th><th>Activation</th><th>Graph</th></tr>
      <tr><td>💡 Light switch</td><td>OFF illa ON, naduvula edhuvum illa</td><td>binary step</td><td>${SP('step')}</td></tr>
      <tr><td>🌀 Fan regulator</td><td>0-la irundhu full speed varaikkum smooth-aa yerum, appuram adhukku mela yeraadhu</td><td>sigmoid</td><td>${SP('sigmoid')}</td></tr>
      <tr><td>🚰 Pipe-la tap</td><td>negative push-ku thanni illa; adhigam push, adhigam thanni</td><td>ReLU</td><td>${SP('relu')}</td></tr>
      <tr><td>🏏 TV win predictor</td><td>India 66 %, Draw 24 %, Australia 10 %: ellam serthaa 100 %</td><td>softmax</td><td>—</td></tr></table>
    <ul class="pts">
      <li>Bank loan neuron Meena-ku z = 2 kudukkudhu. Sigmoid adha σ(2) = <b>0.88</b>-aa maathum: "88 % thirumba kattuvaanga". Ravi-ku z = −2 → <b>0.12</b>.</li>
      <li>Activation illaama 10 layers adukkinaalum <b>oru</b> straight line-a vida better illa. Bends (non-linearity) dhaan network-a curves learn panna vaikkudhu.</li>
      <li>Training activation-oda <b>slope</b>-a use pannum (Topic 5). Slope 0-na (switch) network learn pannaadhu; ovvoru layer-layum slope romba chinnadha irundhaa learning marainjidum (vanishing gradient).</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> activation yen venum → step functions → sigmoid → tanh → ReLU family → softmax → vanishing gradient, dying ReLU → edha choose pannanum → ellathukkum Python.</div>
    <div class="uses"><div>🏦 <b>Loan approval</b>: sigmoid probability kudukkum</div><div>📷 <b>Face unlock</b>: ovvoru hidden layer-layum ReLU</div><div>✍️ <b>Digit reader (0–9)</b>: 10 classes-ku softmax</div><div>🏠 <b>Veedu vilai</b>: linear output</div></div>`,
  help: { say: 'The neuron computes z = w·x + b. The activation function f turns z into the output a = f(z). Different jobs need different shapes: on/off, smooth 0-to-1, zero-or-more, or shares that add to 1.',
    words: [['Net input z', L2s('the weighted sum w·x + b of the neuron (Topic 32)', 'neuron-oda weighted sum w·x + b (Topic 32)')], ['Activation a', L2s('the output of the neuron after the activation function', 'activation function-ku appuram neuron output')], ['Fire', L2s('give a large output (switch ON)', 'periya output kudukkuradhu (switch ON)')]],
    formula: [[R`a = f(z) = f(w \cdot x + b)`, L2s('every neuron: weighted sum, then activation', 'ovvoru neuron-um: weighted sum, appuram activation')]],
    steps: [['Meena: z = 2. Sigmoid.', R`\sigma(2) = \frac{1}{1 + e^{-2}} = \frac{1}{1.1353} = 0.8808`], ['Ravi: z = −2.', R`\sigma(-2) = \frac{1}{1 + e^{2}} = \frac{1}{8.3891} = 0.1192`], ['Same z through a switch (binary step).', R`\text{step}(2) = 1,\quad \text{step}(-2) = 0`], ['Same z through a tap (ReLU).', R`\max(0, 2) = 2,\quad \max(0, -2) = 0`]],
    answer: 'One z, many possible outputs: the activation decides the shape. Sigmoid: 0.88 and 0.12; step: 1 and 0; ReLU: 2 and 0.',
    tg: { say: 'Neuron z = w·x + b kandupidikkum. Activation function f andha z-a output a = f(z)-aa maathum. Vera vera vela-ku vera vera shape venum: on/off, smooth 0-to-1, zero-illa-adhigam, illa 1-ku add aagura shares.',
      steps: ['Meena: z = 2. Sigmoid.', 'Ravi: z = −2.', 'Adhe z switch (binary step) vazhiya.', 'Adhe z tap (ReLU) vazhiya.'],
      answer: 'Oru z, pala output: shape-a activation mudivu pannum. Sigmoid: 0.88, 0.12; step: 1, 0; ReLU: 2, 0.' } },
  check: { q: 'A water tap gives no water for a negative push and more water for more push. Which activation is it like?', opts: ['Sigmoid', 'ReLU', 'Softmax'], ans: 1,
    why: 'ReLU = max(0, z): zero for z < 0, and equal to z (grows without limit) for z > 0, exactly like the tap.', hint: 'Which graph is flat at 0 on the left and a straight rising line on the right?',
    tg: { q: 'Negative push-ku tap thanni tharaadhu, adhigam push-ku adhigam thanni. Idhu endha activation maadhiri?', why: 'ReLU = max(0, z): z < 0-ku zero, z > 0-ku z-ke equal (limit illaama yerum), tap maadhiriye.', hint: 'Left-la 0-la flat, right-la straight-aa yerura graph edhu?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`z = w \cdot x + b`, 'z = sum(wi * xi for wi, xi in zip(w, x)) + b', 'net input of the neuron (Topic 32)', 'neuron-oda net input (Topic 32)'],
  ['#2e44b8', R`\sigma(z) = \frac{1}{1 + e^{-z}}`, '1 / (1 + math.exp(-z))', 'sigmoid: squashes z into (0, 1)', 'sigmoid: z-a (0, 1)-kulla amukkum'],
  ['#6d4bc2', R`\sigma'(z) = \sigma(z)(1 - \sigma(z))`, 's = sigmoid(z); s * (1 - s)', 'slope of the sigmoid from its own output', 'sigmoid slope adhoda output-la irundhe'],
  ['#d97706', R`\tanh'(z) = 1 - \tanh^2 z`, 't = math.tanh(z); 1 - t * t', 'slope of tanh from its own output', 'tanh slope adhoda output-la irundhe'],
  ['#c9403a', R`\max(0, z)`, 'max(0.0, z)', 'ReLU; slope 1 if z > 0 else 0', 'ReLU; z > 0-na slope 1, illaatti 0'],
  ['#2e44b8', R`\text{softmax}(z)_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}}`, 'e = [math.exp(v - m) for v in z]; [x / sum(e) for x in e]', 'softmax with the max m subtracted (no overflow)', 'max m-a kazhichu softmax (overflow illa)'],
  ['#6d4bc2', R`\prod_{l=1}^{L} f'(z_l)`, 'g = 1.0; for z in zs: g *= sigmoid_grad(z)', 'gradient factor through L layers (vanishing gradient)', 'L layers vazhiya gradient factor (vanishing gradient)'],
  ['#0f766e', R`f'(z) \approx \frac{f(z+h) - f(z-h)}{2h}`, '(f(z + h) - f(z - h)) / (2 * h)', 'numerical derivative to check our formula', 'namma formula-va check panna numerical derivative'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn the formulas into code:</b> e<sup>x</sup> is <code>math.exp(x)</code> (or <code>np.exp</code> for a whole array); a two-case formula is an <code>if … else</code> (or <code>np.where</code>); a derivative that uses the output (σ(1 − σ), 1 − tanh²) first stores the output in a variable; Σ is <code>sum(...)</code>; Π (product over layers) is a loop with <code>*=</code>.', '<b>Formulas-a code-aa maatha:</b> e<sup>x</sup> = <code>math.exp(x)</code> (full array-ku <code>np.exp</code>); rendu-case formula = <code>if … else</code> (illa <code>np.where</code>); output-a use pannura derivative (σ(1 − σ), 1 − tanh²) modhalla output-a oru variable-la vechukkum; Σ = <code>sum(...)</code>; Π (layers mela product) = <code>*=</code> irukura loop.')}</div>`,
  help: { say: 'Each piece of maths has a direct Python twin. The two-case functions (step, ReLU, Leaky ReLU, ELU) become if/else; the smooth ones use math.exp or math.tanh.',
    formula: [[R`\sigma(z) = \frac{1}{1+e^{-z}} \;\to\; \texttt{1 / (1 + math.exp(-z))}`, L2s('formula to code', 'formula → code')]],
    steps: [['Sigmoid at z = 0.', R`1 / (1 + e^{0}) = 1/2 = 0.5`], ['Its slope from the output.', R`s(1 - s) = 0.5 \times 0.5 = 0.25`], ['ReLU at z = −2 and its slope.', R`\max(0, -2) = 0,\quad \text{slope } 0`], ['Softmax of [2, 1, 0.1] with m = 2.', R`e = [1,\ 0.3679,\ 0.1496],\ \sum = 1.5174,\ p = [0.659,\ 0.2424,\ 0.0986]`]],
    answer: 'The code is the formula: exp → math.exp, cases → if/else, Σ → sum, Π → a loop with *=.',
    tg: { say: 'Ovvoru maths piece-kkum nera Python twin irukku. Rendu-case functions (step, ReLU, Leaky ReLU, ELU) if/else aagum; smooth functions math.exp illa math.tanh use pannum.',
      steps: ['z = 0-la sigmoid.', 'Output-la irundhu adhoda slope.', 'z = −2-la ReLU, adhoda slope.', 'm = 2 vechu [2, 1, 0.1]-oda softmax.'],
      answer: 'Code = formula: exp → math.exp, cases → if/else, Σ → sum, Π → *= loop.' } },
  check: { q: 'Which Python line is the slope of the sigmoid, if <code>s = sigmoid(z)</code>?', opts: ['<code>s * (1 - s)</code>', '<code>1 - s * s</code>', '<code>math.exp(-z)</code>'], ans: 0,
    why: 'σ′ = σ(1 − σ), so with s = σ(z) the slope is s * (1 - s). The line 1 - s * s is the tanh slope pattern.', hint: 'σ times one minus σ.',
    tg: { q: '<code>s = sigmoid(z)</code>-na, sigmoid slope-ku endha Python line?', why: 'σ′ = σ(1 − σ), so s = σ(z)-na slope = s * (1 - s). 1 - s * s tanh slope pattern.', hint: 'σ × (1 − σ).' } } };

/* ---------- tables used by the slides ---------- */
const VAL_KEYS = ['identity', 'step', 'sign', 'sigmoid', 'tanh', 'relu', 'leaky', 'elu', 'softplus'];
const WORK_TABLE = en => `<table class="t"><tr><th>${en ? 'Function' : 'Function'}</th><th>f(−2)</th><th>f(0)</th><th>f(2)</th><th>f′(−2)</th><th>f′(0)</th><th>f′(2)</th></tr>${VAL_KEYS.map(k => `<tr><td>${ACT[k].name}</td>${[-2, 0, 2].map(z => `<td>${nn(ACT[k].f(z))}</td>`).join('')}${[-2, 0, 2].map(z => `<td>${(k === 'step' || k === 'sign') && z === 0 ? (en ? 'jump' : 'jump') : nn(ACT[k].d(z))}</td>`).join('')}</tr>`).join('')}</table>`;
const EXAM_ROWS = [
  ['identity', 'simple; output any real number', 'simple; endha real number-um output', 'no bends: layers collapse to one linear map', 'bends illa: layers ellam oru linear map-aa surungum', 'output of regression', 'regression output'],
  ['step', 'clear yes/no decision', 'clear yes/no mudivu', 'slope 0 everywhere: no gradient learning', 'ella idathulayum slope 0: gradient learning illa', 'McCulloch–Pitts neuron, perceptron (Topic 35)', 'McCulloch–Pitts neuron, perceptron (Topic 35)'],
  ['sign', 'yes/no with ±1 (zero-centred)', '±1-la yes/no (zero-centred)', 'slope 0: no gradient learning', 'slope 0: gradient learning illa', 'perceptron, Hebbian net (Topics 35–36)', 'perceptron, Hebbian net (Topics 35–36)'],
  ['sigmoid', 'smooth; output = probability', 'smooth; output = probability', 'saturates; max slope 0.25 → vanishing gradient; not zero-centred', 'saturate aagum; max slope 0.25 → vanishing gradient; zero-centred illa', 'binary output layer', 'binary output layer'],
  ['tanh', 'zero-centred; slope up to 1', 'zero-centred; slope 1 varaikkum', 'still saturates for large |z|', 'periya |z|-ku innum saturate aagum', 'hidden layers of small nets, RNNs', 'chinna nets hidden layers, RNNs'],
  ['relu', 'cheap; slope 1 for z > 0 (no vanishing)', 'cheap; z > 0-ku slope 1 (vanishing illa)', 'dying ReLU (slope 0 for z ≤ 0); unbounded', 'dying ReLU (z ≤ 0-ku slope 0); bound illa', 'default for hidden layers (CNNs, MLPs)', 'hidden layers-ku default (CNNs, MLPs)'],
  ['leaky', 'never fully dead (slope α)', 'eppovum full-aa dead aagaadhu (slope α)', 'one more setting α', 'innoru setting α', 'hidden layers when ReLUs die', 'ReLUs dead aagum bodhu hidden layers'],
  ['elu', 'smooth, negative outputs near −α', 'smooth, negative outputs −α kitta', 'needs exp (slower)', 'exp venum (slow)', 'deeper hidden layers', 'deep hidden layers'],
  ['softplus', 'smooth version of ReLU; slope = σ(z)', 'ReLU-oda smooth version; slope = σ(z)', 'needs exp and log', 'exp, log venum', 'where a smooth positive output is needed', 'smooth positive output venum bodhu'],
];
const EXAM_TABLE = en => `<table class="t"><tr><th>${en ? 'Function' : 'Function'}</th><th>${en ? 'Formula' : 'Formula'}</th><th>${en ? 'Graph' : 'Graph'}</th><th>${en ? 'Range' : 'Range'}</th><th>${en ? 'Derivative' : 'Derivative'}</th><th>${en ? 'Pros' : 'Nalladhu'}</th><th>${en ? 'Cons' : 'Kettadhu'}</th><th>${en ? 'Used in' : 'Enga use'}</th></tr>${EXAM_ROWS.map(([k, pe, pt, ce, ct, ue, ut]) => `<tr><td><b>${ACT[k].name}</b></td><td>${T(ACT[k].tex)}</td><td>${SP(k)}</td><td>${ACT[k].range}</td><td>${T(ACT[k].dtex)}</td><td>${en ? pe : pt}</td><td>${en ? ce : ct}</td><td>${en ? ue : ut}</td></tr>`).join('')}
  <tr><td><b>Softmax</b></td><td>${T(R`p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}`)}</td><td>—</td><td>${en ? 'each (0, 1), sum = 1' : 'ovvonnum (0, 1), sum = 1'}</td><td>${T(R`\frac{\partial p_i}{\partial z_j} = p_i(\delta_{ij} - p_j)`)}</td><td>${en ? 'class probabilities' : 'class probabilities'}</td><td>${en ? 'overflow unless max is subtracted' : 'max kazhikkalaina overflow'}</td><td>${en ? 'multi-class output layer' : 'multi-class output layer'}</td></tr></table>`;
const STEP_TABLE = en => `<table class="t"><tr><th>${en ? 'Function' : 'Function'}</th><th>${en ? 'Formula' : 'Formula'}</th><th>${en ? 'Graph' : 'Graph'}</th><th>${en ? 'Range' : 'Range'}</th><th>f(−2), f(0), f(2)</th><th>${en ? 'Derivative' : 'Derivative'}</th></tr>
      ${['identity', 'step', 'sign'].map(k => `<tr><td><b>${ACT[k].name}</b></td><td>${T(ACT[k].tex)}</td><td>${SP(k)}</td><td>${ACT[k].range}</td><td>${[-2, 0, 2].map(z => nn(ACT[k].f(z))).join(', ')}</td><td>${T(ACT[k].dtex)}</td></tr>`).join('')}</table>`;
const COLLAPSE = R`W_2(W_1x) = \begin{bmatrix}2&0\\1&1\end{bmatrix}\left(\begin{bmatrix}1&2\\3&-1\end{bmatrix}\begin{bmatrix}1\\1\end{bmatrix}\right) = \begin{bmatrix}2&0\\1&1\end{bmatrix}\begin{bmatrix}3\\2\end{bmatrix} = \begin{bmatrix}6\\5\end{bmatrix}`;
const COLLAPSE2 = R`(W_2W_1)\,x = \begin{bmatrix}2&4\\4&1\end{bmatrix}\begin{bmatrix}1\\1\end{bmatrix} = \begin{bmatrix}6\\5\end{bmatrix}`;

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use in this topic', b: `
    <p class="big">A neuron has two steps: <b>add</b> (z = w·x + b, Topic 32) and <b>decide</b> (a = f(z), this topic). The "decide" step is what makes a neural network more than a straight line, and its <b>slope</b> is what training uses.</p>
    <div class="glossary">
      <div><b>Net input z</b>The weighted sum w·x + b that comes into the activation.</div>
      <div><b>Activation function f</b>The rule a = f(z) that turns the net input into the neuron's output.</div>
      <div><b>Linear / non-linear</b>Linear: a straight line (f(z) = cz). Non-linear: has a bend or a curve.</div>
      <div><b>Range</b>All the output values the function can give, e.g. (0, 1) for sigmoid.</div>
      <div><b>Threshold</b>The cut-off value (here z = 0) where a step function jumps.</div>
      <div><b>Derivative f′(z)</b>The slope of the activation at z (Topic 5). Training multiplies by it.</div>
      <div><b>Saturation</b>The flat part of sigmoid or tanh where the output hardly changes, so the slope is almost 0.</div>
      <div><b>Zero-centred</b>Outputs are negative as well as positive, with average near 0 (tanh, sign).</div>
      <div><b>Logits</b>The raw scores z₁, z₂, … of the output layer before softmax.</div>
      <div><b>Softmax</b>Turns logits into probabilities that are all positive and add up to 1.</div>
      <div><b>Vanishing gradient</b>Slopes smaller than 1 multiplied over many layers become almost 0: early layers stop learning.</div>
      <div><b>Dying ReLU</b>A ReLU neuron whose z is always negative: output 0 and slope 0, so it never learns again.</div>
    </div>
    <div class="remember"><b>Our goal:</b> for every activation, know the formula, the graph, the range and the derivative; compute it by hand at any z (exam); know which one to use where; and write all of them in Python.</div>`,
    tb: `
    <p class="big">Neuron-ku rendu steps: <b>add</b> (z = w·x + b, Topic 32), <b>decide</b> (a = f(z), indha topic). "Decide" step dhaan neural network-a oru straight line-a vida adhigama aakkudhu; adhoda <b>slope</b>-a dhaan training use pannum.</p>
    <div class="glossary">
      <div><b>Net input z</b>Activation-kulla varra weighted sum w·x + b.</div>
      <div><b>Activation function f</b>Net input-a neuron output-aa maathura rule a = f(z).</div>
      <div><b>Linear / non-linear</b>Linear: straight line (f(z) = cz). Non-linear: oru bend illa curve irukku.</div>
      <div><b>Range</b>Function kudukka mudiyura ella output values, e.g. sigmoid-ku (0, 1).</div>
      <div><b>Threshold</b>Step function kudhikkura cut-off value (inga z = 0).</div>
      <div><b>Derivative f′(z)</b>z-la activation-oda slope (Topic 5). Training adhaala multiply pannum.</div>
      <div><b>Saturation</b>Sigmoid, tanh-oda flat part: output kittatthatta maaraadhu, so slope kittatthatta 0.</div>
      <div><b>Zero-centred</b>Outputs negative-um positive-um, average 0 kitta (tanh, sign).</div>
      <div><b>Logits</b>Softmax-ku munnaadi output layer-oda raw scores z₁, z₂, ….</div>
      <div><b>Softmax</b>Logits-a ellam positive, mottham 1 aagura probabilities-aa maathum.</div>
      <div><b>Vanishing gradient</b>1-a vida chinna slopes pala layers-la multiply aanaa kittatthatta 0: modhal layers learn panradha niruthidum.</div>
      <div><b>Dying ReLU</b>z eppovum negative-aa irukura ReLU neuron: output 0, slope 0, adhu thirumba learn pannaadhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> ovvoru activation-kkum formula, graph, range, derivative theriyanum; endha z-layum kaila compute pannanum (exam); edha enga use pannanum nu theriyanum; ellathaiyum Python-la ezhudhanum.</div>`,
    help: { say: 'Two steps in every neuron: add, then decide. This topic is all about the decide step and its slope.',
      words: [['Weighted sum', L2s('each input times its weight, all added, plus the bias', 'ovvoru input × adhoda weight, ellam add, plus bias')], ['Output a', L2s('what the neuron sends to the next layer', 'neuron adutha layer-ku anuppuradhu')]],
      steps: [['Inputs x = (2, 1), weights w = (1, −0.5), bias b = 0.5.', R`z = 1(2) + (-0.5)(1) + 0.5 = 2`], ['Decide with sigmoid.', R`a = \sigma(2) = 0.8808`], ['Decide with ReLU.', R`a = \max(0, 2) = 2`], ['Slope used by training (sigmoid).', R`\sigma'(2) = 0.8808 \times 0.1192 = 0.1050`]],
      answer: 'z = 2; sigmoid gives 0.8808 (slope 0.1050), ReLU gives 2 (slope 1).',
      tg: { say: 'Ovvoru neuron-layum rendu steps: add, appuram decide. Indha topic muzhukka decide step-um adhoda slope-um dhaan.',
        steps: ['Inputs x = (2, 1), weights w = (1, −0.5), bias b = 0.5.', 'Sigmoid-aal decide.', 'ReLU-aal decide.', 'Training use pannura slope (sigmoid).'],
        answer: 'z = 2; sigmoid 0.8808 (slope 0.1050), ReLU 2 (slope 1).' } } },

  { k: 'New word', t: 'The activation function: the decide step of a neuron', b: `
    ${wordBox('Activation function', 'A small rule inside every neuron. It takes the weighted sum z and decides the output: block it, pass it, squash it between 0 and 1, and so on.', `${T(R`a = f(z),\quad z = w \cdot x + b`)}. Examples: ${T(R`f(z) = \max(0, z)`)} (ReLU), ${T(R`f(z) = \frac{1}{1 + e^{-z}}`)} (sigmoid).`, 'Without it a network can only draw straight lines. With it, the network can bend its decision boundary and learn curves. Its derivative f′(z) is used by gradient descent to train the weights.', { plain: 'Ovvoru neuron-kullayum oru chinna rule. Weighted sum z-a eduthu output-a mudivu pannum: block pannum, pass pannum, 0-ku 1-ku naduvula amukkum, ippadi.', ml: 'Adhu illaama network straight lines mattum dhaan varaiyum. Adhu irundhaa network decision boundary-a valaichi curves learn pannum. Adhoda derivative f′(z)-a gradient descent weights train panna use pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="neuron"></div>
    <p>${L2s(`One neuron, x = (2, 1), w = (1, −0.5). With b = 0.5 we get z = 2; with b = −3.5 we get z = −2. Watch the <b>same z</b> go through different activations: identity 2, step 1, sigmoid 0.8808, tanh 0.9640, ReLU 2. For z = −2: identity −2, step 0, sign −1, sigmoid 0.1192, tanh −0.9640, ReLU 0.`, `Oru neuron, x = (2, 1), w = (1, −0.5). b = 0.5-na z = 2; b = −3.5-na z = −2. <b>Adhe z</b> vera vera activations vazhiya pogradha paarunga: identity 2, step 1, sigmoid 0.8808, tanh 0.9640, ReLU 2. z = −2-ku: identity −2, step 0, sign −1, sigmoid 0.1192, tanh −0.9640, ReLU 0.`)}</p>`,
    help: { say: 'The neuron first computes z, then applies f. Change only f and the same z gives a different output.',
      words: [['Bias b', L2s('a number added to the sum; it shifts where the neuron switches on', 'sum-oda add aagura number; neuron on aagura idatha nagarthum')]],
      formula: [[R`z = w_1x_1 + w_2x_2 + b,\qquad a = f(z)`, L2s('add, then decide', 'add, appuram decide')]],
      symbols: [[T('x'), L2s('inputs', 'inputs'), '(2, 1)'], [T('w'), L2s('weights', 'weights'), '(1, −0.5)'], [T('b'), L2s('bias', 'bias'), '0.5 or −3.5'], [T('z'), L2s('net input', 'net input'), '2 or −2']],
      steps: [['Net input with b = 0.5.', R`z = 2 - 0.5 + 0.5 = 2`], ['Sigmoid and tanh.', R`\sigma(2) = 0.8808,\quad \tanh 2 = 0.9640`], ['Step, sign, ReLU.', R`\text{step}(2) = 1,\ \text{sign}(2) = 1,\ \max(0, 2) = 2`], ['Net input with b = −3.5.', R`z = 2 - 0.5 - 3.5 = -2`], ['The activations at z = −2.', R`\sigma = 0.1192,\ \tanh = -0.9640,\ \text{step} = 0,\ \text{sign} = -1,\ \text{ReLU} = 0`]],
      answer: 'Same neuron, same z, different f → different outputs. The activation decides the output shape.',
      tg: { say: 'Neuron modhalla z kandupidikkum, appuram f apply pannum. f-a mattum maathunaa adhe z vera output kudukkum.',
        steps: ['b = 0.5-oda net input.', 'Sigmoid, tanh.', 'Step, sign, ReLU.', 'b = −3.5-oda net input.', 'z = −2-la activations.'],
        answer: 'Adhe neuron, adhe z, vera f → vera outputs. Output shape-a activation mudivu pannum.' } },
    check: { q: 'A neuron has z = −2 and uses ReLU. What is its output?', opts: ['−2', '0', '0.1192'], ans: 1,
      why: 'ReLU = max(0, z) = max(0, −2) = 0. (0.1192 would be the sigmoid; −2 the identity.)', hint: 'ReLU blocks every negative value.',
      tg: { q: 'Oru neuron-ku z = −2, ReLU use pannudhu. Output enna?', why: 'ReLU = max(0, z) = max(0, −2) = 0. (0.1192 sigmoid; −2 identity.)', hint: 'ReLU ella negative value-vaiyum block pannum.' } } },

  { k: 'Why non-linear', t: 'Without an activation, many layers collapse into one', b: `
    <p class="big">Suppose every neuron used the identity f(z) = z. Layer 1 computes ${T('h = W_1x')}, layer 2 computes ${T('y = W_2h')}. Then</p>
    <div class="fbox">${tex(R`y = W_2(W_1x) = (W_2W_1)\,x = W x`)}</div>
    <p>Matrix multiplication is <b>associative</b> (Topic 4), so the two layers are exactly one layer with the matrix ${T('W = W_2W_1')}. With biases too: ${T(R`W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)`)}: still one linear map. Ten linear layers = one linear layer.</p>
    <p><b>Check with numbers.</b> ${T(R`W_1 = \begin{bmatrix}1&2\\3&-1\end{bmatrix},\ W_2 = \begin{bmatrix}2&0\\1&1\end{bmatrix},\ x = \begin{bmatrix}1\\1\end{bmatrix}`)}</p>
    <div class="fbox">${tex(COLLAPSE)}</div>
    <div class="fbox">${tex(COLLAPSE2)}</div>
    <p>Same answer (6, 5). A non-linear f between the layers breaks this: ${T(R`W_2\,f(W_1x) \ne (W_2W_1)x`)}. With ReLU: ${T(R`f(W_1x) = \max(0, (3, 2)) = (3, 2)`)} here, but for ${T(R`x = (1, -1)`)}: ${T(R`W_1x = (-1, 4) \to (0, 4)`)}, and ${T(R`W_2(0, 4) = (0, 4)`)} while ${T(R`(W_2W_1)(1, -1) = (-2, 3)`)}.</p>
    <div class="remember"><b>Remember:</b> a linear function of a linear function is linear. Only a <b>non-linear</b> activation lets depth add power, so that the network can learn curved boundaries such as XOR.</div>`,
    tb: `
    <p class="big">Ovvoru neuron-um identity f(z) = z use pannudhu nu vechukkonga. Layer 1 ${T('h = W_1x')}, layer 2 ${T('y = W_2h')} kandupidikkum. Appo</p>
    <div class="fbox">${tex(R`y = W_2(W_1x) = (W_2W_1)\,x = W x`)}</div>
    <p>Matrix multiplication <b>associative</b> (Topic 4), so rendu layers-um ${T('W = W_2W_1')} matrix-oda sariyaa oru layer dhaan. Biases-oda-um: ${T(R`W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)`)}: innum oru linear map. Pathu linear layers = oru linear layer.</p>
    <p><b>Numbers-oda check.</b> ${T(R`W_1 = \begin{bmatrix}1&2\\3&-1\end{bmatrix},\ W_2 = \begin{bmatrix}2&0\\1&1\end{bmatrix},\ x = \begin{bmatrix}1\\1\end{bmatrix}`)}</p>
    <div class="fbox">${tex(COLLAPSE)}</div>
    <div class="fbox">${tex(COLLAPSE2)}</div>
    <p>Adhe answer (6, 5). Layers naduvula non-linear f vandhaa idhu udaiyum: ${T(R`W_2\,f(W_1x) \ne (W_2W_1)x`)}. ReLU-oda: inga ${T(R`f(W_1x) = \max(0, (3, 2)) = (3, 2)`)}, aana ${T(R`x = (1, -1)`)}-ku: ${T(R`W_1x = (-1, 4) \to (0, 4)`)}, ${T(R`W_2(0, 4) = (0, 4)`)}, aana ${T(R`(W_2W_1)(1, -1) = (-2, 3)`)}.</p>
    <div class="remember"><b>Nyaabagam:</b> linear function-oda linear function linear dhaan. <b>Non-linear</b> activation irundhaa mattum dhaan depth power kudukkum, appo dhaan network XOR maadhiri valaindha boundaries learn pannum.</div>`,
    derive: { title: 'Two linear layers are one linear layer', steps: [
      ['Layer 1 with identity activation.', R`h = W_1x + b_1`], ['Layer 2 with identity activation.', R`y = W_2h + b_2 = W_2(W_1x + b_1) + b_2`],
      ['Distribute W₂ (matrix product is distributive).', R`y = W_2W_1x + W_2b_1 + b_2`], ['Group: associativity puts W₂W₁ together.', R`y = (W_2W_1)\,x + (W_2b_1 + b_2)`],
      ['Name the new matrix and bias.', R`y = W x + b,\quad W = W_2W_1,\ b = W_2b_1 + b_2`], ['Conclusion: by induction any number of linear layers is one linear layer.', R`W_L \cdots W_2W_1 = W`]],
      tg: { title: 'Rendu linear layers = oru linear layer', steps: ['Identity activation-oda layer 1.', 'Identity activation-oda layer 2.', 'W₂-a distribute pannunga (matrix product distributive).', 'Group pannunga: associativity W₂W₁-a serkkum.', 'Pudhu matrix, bias-ku peru vaiyunga.', 'Mudivu: induction-aal evlo linear layers irundhaalum oru linear layer.'] } },
    help: { say: 'Stacking linear layers just multiplies matrices, and a product of matrices is one matrix. So without a non-linear activation, depth is useless.',
      words: [['Associative', L2s('(AB)C = A(BC): the brackets can move', '(AB)C = A(BC): brackets-a nagarthalaam')], ['Linear map', L2s('y = Wx + b: lines stay lines', 'y = Wx + b: lines lines-aave irukkum')]],
      formula: [[R`W_2(W_1x) = (W_2W_1)x`, L2s('two linear layers = one', 'rendu linear layers = onnu')]],
      steps: [['First layer.', R`W_1x = (1 + 2,\ 3 - 1) = (3, 2)`], ['Second layer.', R`W_2(3, 2) = (2 \cdot 3,\ 3 + 2) = (6, 5)`], ['Product matrix.', R`W_2W_1 = \begin{bmatrix}2\cdot1 & 2\cdot2\\ 1+3 & 2-1\end{bmatrix} = \begin{bmatrix}2&4\\4&1\end{bmatrix}`], ['One layer.', R`(W_2W_1)(1,1) = (2 + 4,\ 4 + 1) = (6, 5)`], ['With ReLU between, x = (1, −1).', R`W_2\max(0, (-1, 4)) = W_2(0, 4) = (0, 4) \ne (-2, 3)`]],
      answer: 'Both ways give (6, 5): the two linear layers are one layer with W = [[2, 4], [4, 1]]. A ReLU in between changes the answer, so depth then adds power.',
      tg: { say: 'Linear layers adukkinaa matrices multiply mattum aagum, matrices product oru matrix dhaan. So non-linear activation illaama depth waste.',
        steps: ['Modhal layer.', 'Rendaavadhu layer.', 'Product matrix.', 'Oru layer.', 'Naduvula ReLU, x = (1, −1).'],
        answer: 'Rendu vazhiyum (6, 5): rendu linear layers = W = [[2, 4], [4, 1]] oru layer. Naduvula ReLU answer-a maathum, appo depth power kudukkum.' } },
    check: { q: 'A 10-layer network uses the identity activation in every layer. It is equivalent to…', opts: [['a 10-layer non-linear network', '10-layer non-linear network'], ['a single linear layer', 'oru single linear layer'], ['a network with sigmoid outputs', 'sigmoid outputs irukura network']], ans: 1,
      why: 'W₁₀ ⋯ W₂W₁ is one matrix W (and the biases combine into one bias), so the whole network is y = Wx + b.', hint: 'A product of matrices is a matrix.',
      tg: { q: '10-layer network ovvoru layer-layum identity activation use pannudhu. Adhu edhukku samam?', why: 'W₁₀ ⋯ W₂W₁ oru matrix W (biases-um oru bias-aa serum), so mottha network y = Wx + b.', hint: 'Matrices product oru matrix.' } } },

  { k: 'Threshold functions', t: 'Identity, binary step and bipolar step (sign)', b: `
    <p class="big">The oldest neurons (McCulloch–Pitts 1943, the perceptron of Topic 35) used a <b>threshold</b>: fire if z ≥ 0, otherwise don't.</p>
    ${STEP_TABLE(true)}
    <ul class="pts">
      <li><b>Identity / linear</b> f(z) = z: passes z unchanged. Range all real numbers, slope 1 everywhere. Used only in the <b>output layer for regression</b> (predicting a price or a temperature).</li>
      <li><b>Binary step</b>: output 1 if z ≥ θ, else 0 (here θ = 0; with a threshold θ write f(z) = 1 if z ≥ θ). Gives a clean yes/no, but its slope is <b>0 everywhere</b> (and not defined at the jump), so gradient descent gets no signal.</li>
      <li><b>Bipolar step / sign</b>: +1 or −1. Same as the binary step but zero-centred; used in perceptrons and Hebbian nets (Topics 35–36) with bipolar data (±1).</li>
    </ul>
    <div class="remember"><b>Exam point:</b> step functions are not differentiable at 0 and have zero slope elsewhere, so a network of step neurons cannot be trained by backpropagation. That is why smooth functions (sigmoid, tanh) came next.</div>`,
    tb: `
    <p class="big">Pazhaya neurons (McCulloch–Pitts 1943, Topic 35 perceptron) oru <b>threshold</b> use pannuchu: z ≥ 0-na fire, illaatti illa.</p>
    ${STEP_TABLE(false)}
    <ul class="pts">
      <li><b>Identity / linear</b> f(z) = z: z-a maathaama anuppum. Range ella real numbers, ella idathulayum slope 1. <b>Regression output layer</b>-la mattum use (vilai, temperature predict panna).</li>
      <li><b>Binary step</b>: z ≥ θ-na 1, illaatti 0 (inga θ = 0; threshold θ-oda f(z) = 1 if z ≥ θ). Clean yes/no kudukkum, aana slope <b>ella idathulayum 0</b> (jump-la define aagala), so gradient descent-ku signal kidaikkaadhu.</li>
      <li><b>Bipolar step / sign</b>: +1 illa −1. Binary step maadhiri, aana zero-centred; bipolar data (±1)-oda perceptron, Hebbian nets-la (Topics 35–36) use.</li>
    </ul>
    <div class="remember"><b>Exam point:</b> step functions 0-la differentiable illa, matha idathula slope zero, so step neurons network-a backpropagation-aal train panna mudiyaadhu. Adhanaala dhaan smooth functions (sigmoid, tanh) vandhuchu.</div>`,
    help: { say: 'Threshold functions only look at the sign of z. They are perfect for a yes/no answer but useless for gradient training, because the slope is zero.',
      words: [['Threshold θ', L2s('the cut-off; the step jumps there', 'cut-off; step anga kudhikkum')], ['Bipolar', L2s('uses −1 and +1 instead of 0 and 1', '0, 1-ku badhila −1, +1')]],
      formula: [[R`\text{step}(z) = \begin{cases}1 & z \ge \theta\\0 & z < \theta\end{cases},\qquad \text{sign}(z) = \begin{cases}+1 & z \ge \theta\\-1 & z < \theta\end{cases}`, L2s('binary and bipolar step', 'binary, bipolar step')]],
      steps: [['Identity at −2, 0, 2.', R`-2,\ 0,\ 2`], ['Binary step (θ = 0).', R`0,\ 1,\ 1`], ['Bipolar step.', R`-1,\ +1,\ +1`], ['Binary step with threshold θ = 0.5 at z = 0.3.', R`0.3 < 0.5 \Rightarrow 0`], ['Slopes of the steps.', R`f'(z) = 0\ (z \ne 0),\ \text{not defined at } 0`]],
      answer: 'Identity: −2, 0, 2. Binary step: 0, 1, 1. Bipolar step: −1, 1, 1. Steps have zero slope.',
      tg: { say: 'Threshold functions z-oda sign-a mattum paakkum. Yes/no answer-ku super, aana gradient training-ku waste, yenna slope zero.',
        steps: ['−2, 0, 2-la identity.', 'Binary step (θ = 0).', 'Bipolar step.', 'Threshold θ = 0.5-oda z = 0.3-la binary step.', 'Steps-oda slopes.'],
        answer: 'Identity: −2, 0, 2. Binary step: 0, 1, 1. Bipolar step: −1, 1, 1. Steps-ku slope zero.' } },
    check: { q: 'What does the bipolar step (sign) function give for z = −0.3?', opts: ['0', '−1', '−0.3'], ans: 1,
      why: 'z = −0.3 < 0, so the bipolar step gives −1. The binary step would give 0; the identity −0.3.', hint: 'Bipolar outputs are only −1 or +1.',
      tg: { q: 'z = −0.3-ku bipolar step (sign) enna kudukkum?', why: 'z = −0.3 < 0, so bipolar step −1. Binary step 0 kudukkum; identity −0.3.', hint: 'Bipolar outputs −1 illa +1 mattum.' } } },

  { k: 'Sigmoid', t: 'Sigmoid (logistic): a smooth switch from 0 to 1', b: `
    <div class="fbox">${tex(R`\sigma(z) = \frac{1}{1 + e^{-z}},\qquad \sigma'(z) = \sigma(z)\,\big(1 - \sigma(z)\big)`)}</div>
    <table class="t"><tr><th>z</th><th>−4</th><th>−2</th><th>0</th><th>2</th><th>4</th></tr>
      <tr><th>σ(z)</th><td>0.0180</td><td>0.1192</td><td>0.5</td><td>0.8808</td><td>0.9820</td></tr>
      <tr><th>σ′(z)</th><td>0.0177</td><td>0.1050</td><td><b>0.25</b></td><td>0.1050</td><td>0.0177</td></tr></table>
    <ul class="pts">
      <li><b>Range (0, 1)</b>: the output can be read as a probability. σ(0) = 0.5; large positive z → close to 1; large negative z → close to 0. Symmetry: ${T(R`\sigma(-z) = 1 - \sigma(z)`)} (0.1192 + 0.8808 = 1).</li>
      <li><b>Slope</b> is biggest at z = 0 and its maximum is only <b>0.25</b>. For |z| &gt; 4 the curve is flat (saturated) and the slope is below 0.018.</li>
      <li><b>Pros:</b> smooth, differentiable everywhere, probability output. <b>Cons:</b> saturates (vanishing gradient), not zero-centred (outputs always positive), needs exp.</li>
      <li><b>Used:</b> output layer for <b>binary</b> classification (spam / not spam, repay / not repay), and logistic regression.</li>
    </ul>
    <p>Press <b>Start the derivation</b> to see why the slope can be written using σ itself.</p>`,
    tb: `
    <div class="fbox">${tex(R`\sigma(z) = \frac{1}{1 + e^{-z}},\qquad \sigma'(z) = \sigma(z)\,\big(1 - \sigma(z)\big)`)}</div>
    <table class="t"><tr><th>z</th><th>−4</th><th>−2</th><th>0</th><th>2</th><th>4</th></tr>
      <tr><th>σ(z)</th><td>0.0180</td><td>0.1192</td><td>0.5</td><td>0.8808</td><td>0.9820</td></tr>
      <tr><th>σ′(z)</th><td>0.0177</td><td>0.1050</td><td><b>0.25</b></td><td>0.1050</td><td>0.0177</td></tr></table>
    <ul class="pts">
      <li><b>Range (0, 1)</b>: output-a probability-aa padikkalaam. σ(0) = 0.5; periya positive z → 1 kitta; periya negative z → 0 kitta. Symmetry: ${T(R`\sigma(-z) = 1 - \sigma(z)`)} (0.1192 + 0.8808 = 1).</li>
      <li><b>Slope</b> z = 0-la romba adhigam, aana adhoda maximum <b>0.25</b> dhaan. |z| &gt; 4-ku curve flat (saturated), slope 0.018-ku keezha.</li>
      <li><b>Nalladhu:</b> smooth, ella idathulayum differentiable, probability output. <b>Kettadhu:</b> saturate aagum (vanishing gradient), zero-centred illa (outputs eppovum positive), exp venum.</li>
      <li><b>Use:</b> <b>binary</b> classification output layer (spam / spam illa, kattuvaanga / kattamaattaanga), logistic regression.</li>
    </ul>
    <p><b>Start the derivation</b> press panni slope-a σ-vaale yen ezhudhalaam nu paarunga.</p>`,
    derive: { title: 'Derive σ′(z) = σ(z)(1 − σ(z))', steps: [
      ['Write σ as a power.', R`\sigma(z) = (1 + e^{-z})^{-1}`],
      ['Chain rule (Topic 5): outer u⁻¹, inner u = 1 + e⁻ᶻ with du/dz = −e⁻ᶻ.', R`\sigma'(z) = -(1 + e^{-z})^{-2}\cdot(-e^{-z}) = \frac{e^{-z}}{(1 + e^{-z})^2}`],
      ['Split the fraction into two factors.', R`\sigma'(z) = \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}}`],
      ['The second factor is 1 − σ: add and subtract 1 in the numerator.', R`\frac{e^{-z}}{1 + e^{-z}} = \frac{(1 + e^{-z}) - 1}{1 + e^{-z}} = 1 - \sigma(z)`],
      ['Result.', R`\sigma'(z) = \sigma(z)\,(1 - \sigma(z))`],
      ['Maximum: s(1 − s) is largest at s = 0.5, i.e. z = 0.', R`\sigma'(0) = 0.5 \times 0.5 = 0.25`]],
      tg: { title: 'σ′(z) = σ(z)(1 − σ(z)) derive pannunga', steps: ['σ-a power-aa ezhudhunga.', 'Chain rule (Topic 5): outer u⁻¹, inner u = 1 + e⁻ᶻ, du/dz = −e⁻ᶻ.', 'Fraction-a rendu factors-aa piringa.', 'Rendaavadhu factor = 1 − σ: numerator-la 1 add panni subtract pannunga.', 'Result.', 'Maximum: s(1 − s) s = 0.5-la, adhaavadhu z = 0-la romba adhigam.'] } },
    help: { say: 'Sigmoid squashes any z into (0, 1). Its slope is σ(1 − σ): easy to compute once you have the output, biggest (0.25) in the middle, almost 0 at the ends.',
      words: [['Logistic', L2s('another name for the sigmoid curve', 'sigmoid curve-ku innoru peru')], ['Saturated', L2s('on the flat part: the output barely changes', 'flat part-la: output kittatthatta maaraadhu')]],
      formula: [[R`\sigma(z) = \frac{1}{1 + e^{-z}}`, L2s('sigmoid', 'sigmoid')], [R`\sigma'(z) = \sigma(z)(1 - \sigma(z)) \le 0.25`, L2s('its slope', 'adhoda slope')]],
      symbols: [[T('e'), L2s("Euler's number", 'Euler number'), '2.71828'], [T(R`e^{-2}`), L2s('used for z = 2', 'z = 2-ku'), '0.1353']],
      steps: [['z = 2: denominator.', R`1 + e^{-2} = 1 + 0.1353 = 1.1353`], ['Sigmoid.', R`\sigma(2) = 1 / 1.1353 = 0.8808`], ['Slope.', R`\sigma'(2) = 0.8808 \times 0.1192 = 0.1050`], ['z = −2 by symmetry.', R`\sigma(-2) = 1 - 0.8808 = 0.1192,\ \sigma'(-2) = 0.1050`], ['z = 0.', R`\sigma(0) = 0.5,\ \sigma'(0) = 0.25`]],
      answer: 'σ(2) = 0.8808, σ′(2) = 0.1050; σ(−2) = 0.1192; σ(0) = 0.5 with the maximum slope 0.25.',
      tg: { say: 'Sigmoid endha z-ayum (0, 1)-kulla amukkum. Slope σ(1 − σ): output therinjaa easy-aa compute pannalaam, naduvula romba adhigam (0.25), ends-la kittatthatta 0.',
        steps: ['z = 2: denominator.', 'Sigmoid.', 'Slope.', 'Symmetry-aal z = −2.', 'z = 0.'],
        answer: 'σ(2) = 0.8808, σ′(2) = 0.1050; σ(−2) = 0.1192; σ(0) = 0.5, maximum slope 0.25.' } },
    check: { q: 'What is the largest value the sigmoid slope σ′(z) can take?', opts: ['1', '0.5', '0.25'], ans: 2,
      why: 'σ′ = σ(1 − σ) is largest when σ = 0.5 (at z = 0): 0.5 × 0.5 = 0.25. This small maximum causes the vanishing gradient.', hint: 'Put σ = 0.5 in σ(1 − σ).',
      tg: { q: 'Sigmoid slope σ′(z) eduththukka koodiya romba periya value enna?', why: 'σ′ = σ(1 − σ), σ = 0.5-la (z = 0) romba adhigam: 0.5 × 0.5 = 0.25. Indha chinna maximum dhaan vanishing gradient-ku kaaranam.', hint: 'σ(1 − σ)-la σ = 0.5 podunga.' } } },

  { k: 'Tanh', t: 'Tanh: a zero-centred sigmoid with range (−1, 1)', b: `
    <div class="fbox">${tex(R`\tanh z = \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}} = 2\sigma(2z) - 1,\qquad \tanh'(z) = 1 - \tanh^2 z`)}</div>
    <table class="t"><tr><th>z</th><th>−2</th><th>−1</th><th>0</th><th>1</th><th>2</th></tr>
      <tr><th>tanh z</th><td>−0.9640</td><td>−0.7616</td><td>0</td><td>0.7616</td><td>0.9640</td></tr>
      <tr><th>tanh′ z</th><td>0.0707</td><td>0.4200</td><td><b>1</b></td><td>0.4200</td><td>0.0707</td></tr></table>
    <ul class="pts">
      <li><b>Range (−1, 1)</b> and <b>zero-centred</b>: tanh(0) = 0, and tanh(−z) = −tanh(z). Outputs of both signs help the next layer's weights move in both directions.</li>
      <li><b>Slope</b> at 0 is <b>1</b>, four times the sigmoid's 0.25, so gradients pass better. But it still saturates: tanh′(2) = 0.0707, tanh′(4) = 0.0013.</li>
      <li>tanh is just a <b>stretched and shifted sigmoid</b>: ${T(R`\tanh(1) = 2\sigma(2) - 1 = 2(0.8808) - 1 = 0.7616`)}.</li>
      <li><b>Used:</b> hidden layers of small networks and recurrent networks (RNN, LSTM).</li>
    </ul>`,
    tb: `
    <div class="fbox">${tex(R`\tanh z = \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}} = 2\sigma(2z) - 1,\qquad \tanh'(z) = 1 - \tanh^2 z`)}</div>
    <table class="t"><tr><th>z</th><th>−2</th><th>−1</th><th>0</th><th>1</th><th>2</th></tr>
      <tr><th>tanh z</th><td>−0.9640</td><td>−0.7616</td><td>0</td><td>0.7616</td><td>0.9640</td></tr>
      <tr><th>tanh′ z</th><td>0.0707</td><td>0.4200</td><td><b>1</b></td><td>0.4200</td><td>0.0707</td></tr></table>
    <ul class="pts">
      <li><b>Range (−1, 1)</b>, <b>zero-centred</b>: tanh(0) = 0, tanh(−z) = −tanh(z). Rendu sign outputs-um adutha layer weights-a rendu direction-layum nagara help pannum.</li>
      <li>0-la <b>slope 1</b>, sigmoid-oda 0.25-a vida naalu madangu, so gradients nalla pogum. Aana innum saturate aagum: tanh′(2) = 0.0707, tanh′(4) = 0.0013.</li>
      <li>tanh = <b>stretch panni shift panna sigmoid</b>: ${T(R`\tanh(1) = 2\sigma(2) - 1 = 2(0.8808) - 1 = 0.7616`)}.</li>
      <li><b>Use:</b> chinna networks hidden layers, recurrent networks (RNN, LSTM).</li>
    </ul>`,
    derive: { title: 'Derive tanh′ = 1 − tanh² and tanh(z) = 2σ(2z) − 1', steps: [
      ['Name the top and bottom: u = eᶻ − e⁻ᶻ, v = eᶻ + e⁻ᶻ. Their slopes swap.', R`u' = e^{z} + e^{-z} = v,\qquad v' = e^{z} - e^{-z} = u`],
      ['Quotient rule.', R`\tanh'(z) = \frac{u'v - uv'}{v^2} = \frac{v\cdot v - u\cdot u}{v^2}`],
      ['Split.', R`\tanh'(z) = 1 - \frac{u^2}{v^2} = 1 - \tanh^2 z`],
      ['Now the link with sigmoid. Start from 2σ(2z) − 1.', R`2\sigma(2z) - 1 = \frac{2}{1 + e^{-2z}} - 1 = \frac{1 - e^{-2z}}{1 + e^{-2z}}`],
      ['Multiply top and bottom by eᶻ.', R`\frac{e^{z} - e^{-z}}{e^{z} + e^{-z}} = \tanh z`],
      ['Check at z = 1 with σ(2) = 0.8808.', R`2(0.8808) - 1 = 0.7616 = \tanh 1;\quad \tanh'(1) = 1 - 0.7616^2 = 0.4200`]],
      tg: { title: 'tanh′ = 1 − tanh², tanh(z) = 2σ(2z) − 1 derive pannunga', steps: ['Mel, keezh-ku peru: u = eᶻ − e⁻ᶻ, v = eᶻ + e⁻ᶻ. Slopes maarum.', 'Quotient rule.', 'Piringa.', 'Ippo sigmoid sambandham. 2σ(2z) − 1-la start.', 'Mel-um keezh-um eᶻ-aal multiply.', 'σ(2) = 0.8808-oda z = 1-la check.'] } },
    help: { say: 'tanh has the same S shape as sigmoid but goes from −1 to 1 and passes through 0. Its slope 1 − tanh² is 1 in the middle.',
      words: [['Zero-centred', L2s('the outputs balance around 0', 'outputs 0-ai suththi balance')], ['Quotient rule', L2s('(u/v)′ = (u′v − uv′)/v²', '(u/v)′ = (u′v − uv′)/v²')]],
      formula: [[R`\tanh z = 2\sigma(2z) - 1`, L2s('tanh from sigmoid', 'sigmoid-la irundhu tanh')], [R`\tanh'(z) = 1 - \tanh^2 z`, L2s('slope from the output', 'output-la irundhu slope')]],
      steps: [['z = 2: use σ(4) = 0.9820.', R`\tanh 2 = 2(0.9820) - 1 = 0.9640`], ['Slope at 2.', R`1 - 0.9640^2 = 1 - 0.9293 = 0.0707`], ['z = 0.', R`\tanh 0 = 0,\quad \tanh'(0) = 1`], ['z = −2 (odd function).', R`\tanh(-2) = -0.9640,\ \tanh'(-2) = 0.0707`], ['Compare with sigmoid at 0.', R`\tanh'(0) = 1 = 4 \times \sigma'(0)`]],
      answer: 'tanh(±2) = ±0.9640 with slope 0.0707; tanh(0) = 0 with slope 1.',
      tg: { say: 'tanh-ku sigmoid maadhiri adhe S shape, aana −1-la irundhu 1 varaikkum, 0 vazhiya pogum. Slope 1 − tanh² naduvula 1.',
        steps: ['z = 2: σ(4) = 0.9820 use pannunga.', '2-la slope.', 'z = 0.', 'z = −2 (odd function).', '0-la sigmoid-oda compare.'],
        answer: 'tanh(±2) = ±0.9640, slope 0.0707; tanh(0) = 0, slope 1.' } },
    check: { q: 'If tanh(z) = 0.8 for some neuron, what is tanh′(z)?', opts: ['0.2', '0.36', '0.16'], ans: 1,
      why: 'tanh′ = 1 − tanh² = 1 − 0.64 = 0.36. (0.16 = 0.8 × 0.2 is the sigmoid pattern σ(1 − σ), wrong for tanh.)', hint: 'One minus the square.',
      tg: { q: 'Oru neuron-ku tanh(z) = 0.8-na tanh′(z) enna?', why: 'tanh′ = 1 − tanh² = 1 − 0.64 = 0.36. (0.16 = 0.8 × 0.2 sigmoid pattern σ(1 − σ), tanh-ku thappu.)', hint: 'Onnu minus square.' } } },

  { k: 'New word', t: 'ReLU and its family: Leaky ReLU, ELU, softplus', b: `
    ${wordBox('ReLU (Rectified Linear Unit)', 'Let positive values pass unchanged and turn every negative value into 0, like a tap that gives no water for a negative push.', `${T(R`\text{ReLU}(z) = \max(0, z)`)}, ${T(R`\text{ReLU}'(z) = 1`)} for z &gt; 0 and 0 for z &lt; 0 (we use 0 at z = 0).`, 'The default activation for hidden layers. Its slope is exactly 1 for every active neuron, so gradients do not shrink as they pass back through many layers, and it is very cheap to compute (no exp).', { plain: 'Positive values-a appadiye pass pannum, ella negative value-vaiyum 0 aakkum, negative push-ku thanni tharaadha tap maadhiri.', ml: 'Hidden layers-ku default activation. Active aana ovvoru neuron-kkum slope sariyaa 1, so pala layers vazhiya pinnaadi pogum bodhu gradients surungaadhu; compute panna romba cheap (exp illa).' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="family"></div>
    <ul class="pts">
      <li>${L2s(`<b>Leaky ReLU</b>: ${T(R`f(z) = z`)} for z &gt; 0, ${T(R`\alpha z`)} for z ≤ 0 (α = 0.01). The small slope α on the left keeps a neuron alive: f(−2) = −0.02, slope 0.01.`, `<b>Leaky ReLU</b>: z &gt; 0-ku ${T(R`f(z) = z`)}, z ≤ 0-ku ${T(R`\alpha z`)} (α = 0.01). Left-la chinna slope α neuron-a uyiroda vechukkum: f(−2) = −0.02, slope 0.01.`)}</li>
      <li>${L2s(`<b>ELU</b> (brief): ${T(R`\alpha(e^{z} - 1)`)} for z ≤ 0. Smooth, and the outputs bend down to −α instead of a sharp corner: ELU(−2) = e<sup>−2</sup> − 1 = −0.8647.`, `<b>ELU</b> (chinnadha): z ≤ 0-ku ${T(R`\alpha(e^{z} - 1)`)}. Smooth; sharp corner-ku badhila outputs −α varaikkum valaiyum: ELU(−2) = e<sup>−2</sup> − 1 = −0.8647.`)}</li>
      <li>${L2s(`<b>Softplus</b> (brief): ${T(R`\ln(1 + e^{z})`)}, a smooth ReLU. Its slope is exactly the sigmoid: softplus′(z) = σ(z). softplus(0) = ln 2 = 0.6931.`, `<b>Softplus</b> (chinnadha): ${T(R`\ln(1 + e^{z})`)}, smooth ReLU. Adhoda slope sariyaa sigmoid: softplus′(z) = σ(z). softplus(0) = ln 2 = 0.6931.`)}</li>
    </ul>`,
    help: { say: 'ReLU is max(0, z): zero on the left, a straight line on the right. Its relatives fix the flat left side: Leaky ReLU gives it a small slope, ELU bends it smoothly, softplus rounds the corner.',
      words: [['Rectify', L2s('cut off the negative part', 'negative part-a vettu')], ['α (alpha)', L2s('the small slope on the left for Leaky ReLU, or the floor −α for ELU', 'Leaky ReLU left slope, illa ELU-oda floor −α')]],
      formula: [[R`\max(0, z),\quad \begin{cases}z\\ \alpha z\end{cases},\quad \begin{cases}z\\ \alpha(e^z - 1)\end{cases},\quad \ln(1 + e^z)`, L2s('ReLU, Leaky ReLU, ELU, softplus', 'ReLU, Leaky ReLU, ELU, softplus')]],
      steps: [['ReLU at −2, 0, 2.', R`0,\ 0,\ 2;\quad \text{slopes } 0,\ 0,\ 1`], ['Leaky ReLU (α = 0.01).', R`-0.02,\ 0,\ 2;\quad \text{slopes } 0.01,\ 0.01,\ 1`], ['ELU (α = 1).', R`e^{-2} - 1 = -0.8647,\ 0,\ 2;\quad \text{slopes } 0.1353,\ 1,\ 1`], ['Softplus.', R`\ln(1.1353) = 0.1269,\ \ln 2 = 0.6931,\ \ln(8.3891) = 2.1269`], ['Softplus slopes = sigmoid.', R`0.1192,\ 0.5,\ 0.8808`]],
      answer: 'At z = −2: ReLU 0, Leaky −0.02, ELU −0.8647, softplus 0.1269. At z = 2 all are about 2.',
      tg: { say: 'ReLU = max(0, z): left-la zero, right-la straight line. Adhoda sondhangal flat left side-a sari pannum: Leaky ReLU chinna slope kudukkum, ELU smooth-aa valaikkum, softplus corner-a round pannum.',
        steps: ['−2, 0, 2-la ReLU.', 'Leaky ReLU (α = 0.01).', 'ELU (α = 1).', 'Softplus.', 'Softplus slopes = sigmoid.'],
        answer: 'z = −2-la: ReLU 0, Leaky −0.02, ELU −0.8647, softplus 0.1269. z = 2-la ellam kittatthatta 2.' } },
    check: { q: 'Leaky ReLU with α = 0.01: what is f(−5)?', opts: ['0', '−0.05', '−5'], ans: 1,
      why: 'For z ≤ 0, Leaky ReLU gives αz = 0.01 × (−5) = −0.05. Plain ReLU would give 0.', hint: 'Multiply the negative z by α.',
      tg: { q: 'α = 0.01 Leaky ReLU: f(−5) enna?', why: 'z ≤ 0-ku Leaky ReLU αz = 0.01 × (−5) = −0.05. Plain ReLU 0 kudukkum.', hint: 'Negative z-a α-aal multiply pannunga.' } } },

  { k: 'Softmax', t: 'Softmax: scores into probabilities for many classes', b: `
    <div class="fbox">${tex(R`p_i = \text{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}},\qquad 0 < p_i < 1,\quad \sum_i p_i = 1`)}</div>
    <p>The output layer of a 3-class model (India wins / Draw / Australia wins) gives logits ${T('z = (2,\\ 1,\\ 0.1)')}.</p>
    <table class="t"><tr><th>class</th><th>z</th><th>${T('e^{z}')}</th><th>${T('p = e^{z} / 11.2125')}</th></tr>
      <tr><td>India</td><td>2</td><td>7.3891</td><td><b>0.6590</b></td></tr><tr><td>Draw</td><td>1</td><td>2.7183</td><td>0.2424</td></tr><tr><td>Australia</td><td>0.1</td><td>1.1052</td><td>0.0986</td></tr>
      <tr><td><b>sum</b></td><td></td><td>11.2125</td><td>1.0000</td></tr></table>
    <p><b>The overflow problem.</b> For logits (1000, 1001, 1002) the computer needs ${T('e^{1000}')}, which is bigger than the largest float (about 1.8 × 10<sup>308</sup>): it becomes <code>inf</code>, and inf ÷ inf = <code>nan</code>. <b>Fix:</b> subtract the largest logit m first. It does not change the answer:</p>
    <div class="fbox">${tex(R`\frac{e^{z_i - m}}{\sum_j e^{z_j - m}} = \frac{e^{-m}\,e^{z_i}}{e^{-m}\sum_j e^{z_j}} = \frac{e^{z_i}}{\sum_j e^{z_j}}`)}</div>
    <table class="t"><tr><th>z</th><th>z − m (m = 1002)</th><th>${T('e^{z-m}')}</th><th>p</th></tr>
      <tr><td>1000</td><td>−2</td><td>0.1353</td><td>0.0900</td></tr><tr><td>1001</td><td>−1</td><td>0.3679</td><td>0.2447</td></tr><tr><td>1002</td><td>0</td><td>1</td><td><b>0.6652</b></td></tr>
      <tr><td></td><td></td><td>sum 1.5032</td><td>1.0000</td></tr></table>
    <div class="remember"><b>Notes:</b> softmax depends only on the <b>differences</b> between logits (so (1000, 1001, 1002) gives the same as (1, 2, 3)). For K = 2 softmax is the sigmoid of z₁ − z₂. Used in the output layer for <b>multi-class</b> classification (digits 0–9, crop disease type).</div>`,
    tb: `
    <div class="fbox">${tex(R`p_i = \text{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}},\qquad 0 < p_i < 1,\quad \sum_i p_i = 1`)}</div>
    <p>3-class model-oda (India jeyikkum / Draw / Australia jeyikkum) output layer logits ${T('z = (2,\\ 1,\\ 0.1)')} kudukkudhu.</p>
    <table class="t"><tr><th>class</th><th>z</th><th>${T('e^{z}')}</th><th>${T('p = e^{z} / 11.2125')}</th></tr>
      <tr><td>India</td><td>2</td><td>7.3891</td><td><b>0.6590</b></td></tr><tr><td>Draw</td><td>1</td><td>2.7183</td><td>0.2424</td></tr><tr><td>Australia</td><td>0.1</td><td>1.1052</td><td>0.0986</td></tr>
      <tr><td><b>sum</b></td><td></td><td>11.2125</td><td>1.0000</td></tr></table>
    <p><b>Overflow problem.</b> Logits (1000, 1001, 1002)-ku computer-ku ${T('e^{1000}')} venum, adhu periya float-a vida (kittatthatta 1.8 × 10<sup>308</sup>) periyadhu: <code>inf</code> aagum, inf ÷ inf = <code>nan</code>. <b>Theervu:</b> modhalla periya logit m-a kazhinga. Answer maaraadhu:</p>
    <div class="fbox">${tex(R`\frac{e^{z_i - m}}{\sum_j e^{z_j - m}} = \frac{e^{-m}\,e^{z_i}}{e^{-m}\sum_j e^{z_j}} = \frac{e^{z_i}}{\sum_j e^{z_j}}`)}</div>
    <table class="t"><tr><th>z</th><th>z − m (m = 1002)</th><th>${T('e^{z-m}')}</th><th>p</th></tr>
      <tr><td>1000</td><td>−2</td><td>0.1353</td><td>0.0900</td></tr><tr><td>1001</td><td>−1</td><td>0.3679</td><td>0.2447</td></tr><tr><td>1002</td><td>0</td><td>1</td><td><b>0.6652</b></td></tr>
      <tr><td></td><td></td><td>sum 1.5032</td><td>1.0000</td></tr></table>
    <div class="remember"><b>Notes:</b> softmax logits-oda <b>differences</b>-a mattum dhaan paakkum (so (1000, 1001, 1002) = (1, 2, 3) answer). K = 2-ku softmax = z₁ − z₂-oda sigmoid. <b>Multi-class</b> classification output layer-la use (digits 0–9, payir noi vagai).</div>`,
    derive: { title: 'Why subtracting the max is safe (and needed)', steps: [
      ['Softmax of shifted logits z − c, for any constant c.', R`\frac{e^{z_i - c}}{\sum_j e^{z_j - c}}`],
      ['Split each power.', R`= \frac{e^{z_i}\,e^{-c}}{\sum_j e^{z_j}\,e^{-c}}`],
      ['The common factor e⁻ᶜ cancels.', R`= \frac{e^{z_i}}{\sum_j e^{z_j}} = \text{softmax}(z)_i`],
      ['Choose c = m = max z. Now every z − m ≤ 0, so every e^(z−m) ≤ 1: no overflow.', R`z - m = (-2, -1, 0) \Rightarrow e^{z-m} = (0.1353,\ 0.3679,\ 1)`],
      ['At least one term is e⁰ = 1, so the sum is ≥ 1: no division by 0.', R`\sum = 1.5032,\quad p = (0.0900,\ 0.2447,\ 0.6652)`]],
      tg: { title: 'Max-a kazhikkuradhu yen safe (yen venum)', steps: ['Edhaavadhu constant c-ku shift panna logits z − c-oda softmax.', 'Ovvoru power-ayum piringa.', 'Common factor e⁻ᶜ cancel aagum.', 'c = m = max z choose pannunga. Ippo ella z − m ≤ 0, so ella e^(z−m) ≤ 1: overflow illa.', 'Kuraindhadhu oru term e⁰ = 1, so sum ≥ 1: 0-aal divide illa.'] } },
    help: { say: 'Softmax makes every score positive with exp, then divides by the total so the shares add to 1. Subtract the biggest score first so exp never overflows; the answer is the same.',
      words: [['Logit', L2s('raw score of a class before softmax', 'softmax-ku munnaadi class raw score')], ['Overflow', L2s('a number too big for the computer: becomes inf', 'computer-ku romba periya number: inf aagum')]],
      formula: [[R`p_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}},\ m = \max_j z_j`, L2s('stable softmax', 'stable softmax')]],
      symbols: [[T('z_i'), L2s('logit of class i', 'class i logit'), '2, 1, 0.1'], [T('m'), L2s('largest logit', 'periya logit'), '2'], [T('p_i'), L2s('probability of class i', 'class i probability'), '0.659, 0.2424, 0.0986']],
      steps: [['Largest logit.', R`m = 2`], ['Shift.', R`z - m = (0,\ -1,\ -1.9)`], ['Exponentials.', R`e^{z-m} = (1,\ 0.3679,\ 0.1496)`], ['Sum.', R`1 + 0.3679 + 0.1496 = 1.5174`], ['Divide.', R`p = (0.6590,\ 0.2424,\ 0.0986)`]],
      answer: 'p = (0.6590, 0.2424, 0.0986): India most likely. The shift gives the same answer as the direct formula (7.3891 / 11.2125 = 0.6590).',
      tg: { say: 'Softmax exp-aal ovvoru score-ayum positive aakkum, appuram total-aal divide pannum, so shares mottham 1. Modhalla periya score-a kazhinga, appo exp overflow aagaadhu; answer adhe.',
        steps: ['Periya logit.', 'Shift.', 'Exponentials.', 'Sum.', 'Divide.'],
        answer: 'p = (0.6590, 0.2424, 0.0986): India-ku chance adhigam. Shift panna answer-um direct formula-um (7.3891 / 11.2125 = 0.6590) same.' } },
    check: { q: 'Why do we subtract max(z) before taking exp in softmax?', opts: [['To make the probabilities add to 1', 'Probabilities mottham 1 aaga'], ['To avoid overflow; the answer does not change', 'Overflow thavirkka; answer maaraadhu'], ['To make the largest class smaller', 'Periya class-a chinnadha aakka']], ans: 1,
      why: 'e^(z − m) ≤ 1 for every class, so nothing overflows, and the common factor e^(−m) cancels in the fraction, so the probabilities are unchanged.', hint: 'Look at the derivation: what cancels?',
      tg: { q: 'Softmax-la exp edukkura munnaadi max(z)-a yen kazhikkurom?', why: 'Ovvoru class-kkum e^(z − m) ≤ 1, so edhuvum overflow aagaadhu; common factor e^(−m) fraction-la cancel aagum, so probabilities maaraadhu.', hint: 'Derivation-a paarunga: edhu cancel aagudhu?' } } },

  { k: 'New word', t: 'Vanishing gradient and dying ReLU', b: `
    ${wordBox('Vanishing gradient', 'In training, the error signal travels backwards through the layers and is multiplied by each layer\'s slope f′(z). If every slope is smaller than 1, the signal shrinks layer after layer until the first layers get almost nothing and stop learning.', `${T(R`\frac{\partial E}{\partial w_1} \propto f'(z_L)\cdots f'(z_2)\,f'(z_1)`)}. For sigmoid every factor ≤ 0.25, so after 5 layers ≤ ${T(R`0.25^5 = 0.000977`)}.`, 'This is why deep networks with sigmoid hidden layers trained very slowly, and why ReLU (slope 1) became the default for hidden layers.', { plain: 'Training-la error signal layers vazhiya pinnaadi pogum, ovvoru layer slope f′(z)-aalum multiply aagum. Ella slope-um 1-a vida chinnadha irundhaa, signal layer layer-aa surungi modhal layers-ku kittatthatta edhuvum kidaikkaadhu, avai learn panradha niruthidum.', ml: 'Adhanaala dhaan sigmoid hidden layers irukura deep networks romba slow-aa train aachu; adhanaala dhaan ReLU (slope 1) hidden layers-ku default aachu.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="vanish"></div>
    <ul class="pts">
      <li>${L2s(`<b>Sigmoid, best case</b> (every z = 0): 0.25, 0.0625, 0.015625, 0.0039, <b>0.000977</b> after 5 layers; ${T(R`0.25^{10} = 9.5 \times 10^{-7}`)} after 10. If the neurons are saturated (z = 2, slope 0.105) it is even worse: ${T(R`0.105^5 = 1.3 \times 10^{-5}`)}.`, `<b>Sigmoid, best case</b> (ella z = 0): 0.25, 0.0625, 0.015625, 0.0039, 5 layers-ku appuram <b>0.000977</b>; 10-ku appuram ${T(R`0.25^{10} = 9.5 \times 10^{-7}`)}. Neurons saturate aanaa (z = 2, slope 0.105) innum mosam: ${T(R`0.105^5 = 1.3 \times 10^{-5}`)}.`)}</li>
      <li>${L2s(`<b>ReLU</b>: every active neuron has slope exactly 1, so ${T(R`1^5 = 1`)}: the signal is not shrunk by the activations.`, `<b>ReLU</b>: active aana ovvoru neuron-kkum slope sariyaa 1, so ${T(R`1^5 = 1`)}: activations signal-a surukkaadhu.`)}</li>
      <li>${L2s(`<b>Dying ReLU</b>: if a neuron's z is negative for <b>every</b> input (for example after a big bad weight update or a large negative bias), its output is 0 and its slope is 0, so its weights never change again: the neuron is dead. Fixes: Leaky ReLU / ELU, a smaller learning rate, careful weight initialisation.`, `<b>Dying ReLU</b>: oru neuron-oda z <b>ella</b> input-kkum negative-aa irundhaa (e.g. oru periya thappaana weight update, illa periya negative bias-ku appuram), output 0, slope 0, so adhoda weights thirumba maaraadhu: neuron dead. Theervu: Leaky ReLU / ELU, chinna learning rate, careful weight initialisation.`)}</li>
    </ul>`,
    help: { say: 'Backpropagation multiplies one slope per layer. Numbers below 1 multiplied many times vanish. Sigmoid slopes are at most 0.25; ReLU slopes are 1 (or 0 when dead).',
      words: [['Gradient', L2s('the slope of the error with respect to a weight; tells how to change it', 'weight-a poruthu error slope; adha epdi maathanum nu sollum')], ['Dead neuron', L2s('a ReLU whose z is always ≤ 0: output and slope are 0', 'z eppovum ≤ 0 aana ReLU: output-um slope-um 0')]],
      formula: [[R`g_L = \prod_{l=1}^{L} f'(z_l) \le 0.25^L \ \text{(sigmoid)}`, L2s('gradient factor through L sigmoid layers', 'L sigmoid layers vazhiya gradient factor')]],
      steps: [['One layer.', R`0.25`], ['Three layers.', R`0.25^3 = 0.015625`], ['Five layers.', R`0.25^5 = 0.0009765625 \approx 0.000977`], ['Five saturated layers (z = 2).', R`0.1050^5 = 0.0000128`], ['Five ReLU layers (all active).', R`1^5 = 1`]],
      answer: 'After 5 sigmoid layers the gradient is at most 0.000977 (about 1/1000 of the signal); with ReLU it stays 1.',
      tg: { say: 'Backpropagation ovvoru layer-kkum oru slope multiply pannum. 1-ku keezha irukura numbers pala thadava multiply aanaa marainjidum. Sigmoid slopes adhigapatcham 0.25; ReLU slopes 1 (dead-na 0).',
        steps: ['Oru layer.', 'Moonu layers.', 'Anju layers.', 'Anju saturated layers (z = 2).', 'Anju ReLU layers (ellam active).'],
        answer: '5 sigmoid layers-ku appuram gradient adhigapatcham 0.000977 (signal-la 1/1000 alavu); ReLU-la 1-aave irukkum.' } },
    check: { q: 'Best case for sigmoid (every z = 0): what factor multiplies the gradient after 5 layers?', opts: ['1.25', '0.000977', '0.25'], ans: 1,
      why: '0.25 per layer, five layers: 0.25⁵ = 0.0009765625 ≈ 0.000977. The gradient vanishes.', hint: 'Multiply 0.25 by itself five times.',
      tg: { q: 'Sigmoid best case (ella z = 0): 5 layers-ku appuram gradient-a endha factor multiply pannum?', why: 'Layer-ku 0.25, anju layers: 0.25⁵ = 0.0009765625 ≈ 0.000977. Gradient marainjidum.', hint: '0.25-a anju thadava multiply pannunga.' } } },

  { k: 'Worked example', t: 'Every function at z = −2, 0 and 2 (exam table)', b: `
    <p class="big">The exam often asks: "Evaluate the activations at z = …". Here are all of them, values and slopes.</p>
    ${WORK_TABLE(true)}
    <ul class="pts">
      <li>Needed constants: ${T(R`e^{-2} = 0.1353,\ e^{2} = 7.3891,\ \ln 2 = 0.6931`)}.</li>
      <li>Sigmoid: ${T(R`\sigma(-2) = \frac{1}{1 + 7.3891} = 0.1192`)}, ${T(R`\sigma(2) = \frac{1}{1.1353} = 0.8808`)}. Slopes ${T(R`0.8808 \times 0.1192 = 0.1050`)}.</li>
      <li>Tanh: ${T(R`\tanh 2 = \frac{7.3891 - 0.1353}{7.3891 + 0.1353} = \frac{7.2538}{7.5244} = 0.9640`)}; slope ${T(R`1 - 0.9293 = 0.0707`)}.</li>
      <li>ReLU, Leaky ReLU, ELU slopes at z = 0: we follow the code (z &gt; 0 → 1, else the left-side slope), so 0, 0.01 and 1. Steps: slope not defined at the jump (shown as "jump").</li>
    </ul>`,
    tb: `
    <p class="big">Exam adikkadi kekkum: "z = …-la activations-a evaluate pannunga". Inga ellam irukku, values-um slopes-um.</p>
    ${WORK_TABLE(false)}
    <ul class="pts">
      <li>Venum constants: ${T(R`e^{-2} = 0.1353,\ e^{2} = 7.3891,\ \ln 2 = 0.6931`)}.</li>
      <li>Sigmoid: ${T(R`\sigma(-2) = \frac{1}{1 + 7.3891} = 0.1192`)}, ${T(R`\sigma(2) = \frac{1}{1.1353} = 0.8808`)}. Slopes ${T(R`0.8808 \times 0.1192 = 0.1050`)}.</li>
      <li>Tanh: ${T(R`\tanh 2 = \frac{7.3891 - 0.1353}{7.3891 + 0.1353} = \frac{7.2538}{7.5244} = 0.9640`)}; slope ${T(R`1 - 0.9293 = 0.0707`)}.</li>
      <li>z = 0-la ReLU, Leaky ReLU, ELU slopes: code-a follow pannrom (z &gt; 0 → 1, illaatti left-side slope), so 0, 0.01, 1. Steps: jump-la slope define aagala ("jump" nu kaattirukkom).</li>
    </ul>`,
    help: { say: 'For each function: put z in the formula for the value, then use the derivative formula (often written with the value) for the slope.',
      formula: [[R`\sigma' = \sigma(1-\sigma),\ \tanh' = 1 - \tanh^2,\ \text{softplus}' = \sigma`, L2s('slopes from the values', 'values-la irundhu slopes')]],
      steps: [['Sigmoid at −2, 0, 2.', R`0.1192,\ 0.5,\ 0.8808`], ['Tanh at −2, 0, 2.', R`-0.9640,\ 0,\ 0.9640`], ['ReLU and Leaky ReLU at −2.', R`0,\quad -0.02`], ['ELU and softplus at −2.', R`-0.8647,\quad 0.1269`], ['Slopes at 2.', R`\sigma' = 0.1050,\ \tanh' = 0.0707,\ \text{ReLU}' = 1`]],
      answer: 'See the table: e.g. at z = 2, sigmoid 0.8808 (slope 0.1050), tanh 0.9640 (slope 0.0707), ReLU 2 (slope 1).',
      tg: { say: 'Ovvoru function-kkum: value-ku z-a formula-la podunga, slope-ku derivative formula (adikkadi value-vaale ezhudhinadhu) use pannunga.',
        steps: ['−2, 0, 2-la sigmoid.', '−2, 0, 2-la tanh.', '−2-la ReLU, Leaky ReLU.', '−2-la ELU, softplus.', '2-la slopes.'],
        answer: 'Table paarunga: e.g. z = 2-la sigmoid 0.8808 (slope 0.1050), tanh 0.9640 (slope 0.0707), ReLU 2 (slope 1).' } },
    check: { q: 'At z = −2, which activation gives the value −0.8647?', opts: ['Tanh', 'ELU (α = 1)', 'Leaky ReLU'], ans: 1,
      why: 'ELU(−2) = e⁻² − 1 = 0.1353 − 1 = −0.8647. Tanh gives −0.9640 and Leaky ReLU −0.02.', hint: 'Which formula has e^z − 1?',
      tg: { q: 'z = −2-la endha activation −0.8647 kudukkum?', why: 'ELU(−2) = e⁻² − 1 = 0.1353 − 1 = −0.8647. Tanh −0.9640, Leaky ReLU −0.02 kudukkum.', hint: 'Endha formula-la e^z − 1 irukku?' } } },

  { k: 'How to choose', t: 'Which activation where? (and the full table for the exam)', b: `
    <table class="t"><tr><th>Layer / task</th><th>Use</th><th>Why</th></tr>
      <tr><td>Hidden layers (default)</td><td><b>ReLU</b> (Leaky ReLU / ELU if many neurons die)</td><td>slope 1, cheap, no vanishing gradient</td></tr>
      <tr><td>Hidden layers of small or recurrent nets</td><td><b>tanh</b></td><td>zero-centred, smooth</td></tr>
      <tr><td>Output, binary classification</td><td><b>sigmoid</b> (1 neuron)</td><td>one probability in (0, 1)</td></tr>
      <tr><td>Output, multi-class (one label)</td><td><b>softmax</b> (K neurons)</td><td>K probabilities adding to 1</td></tr>
      <tr><td>Output, multi-label (many labels can be true)</td><td><b>sigmoid</b> on each neuron</td><td>each label is its own yes/no</td></tr>
      <tr><td>Output, regression</td><td><b>linear</b> (identity)</td><td>any real number</td></tr>
      <tr><td>Perceptron / Hebbian (Topics 35–36)</td><td><b>binary or bipolar step</b></td><td>yes/no decisions, rule-based learning</td></tr></table>
    <p style="margin-top:12px"><b>All activations for the exam</b></p>
    ${EXAM_TABLE(true)}`,
    tb: `
    <table class="t"><tr><th>Layer / vela</th><th>Use</th><th>Yen</th></tr>
      <tr><td>Hidden layers (default)</td><td><b>ReLU</b> (pala neurons dead aanaa Leaky ReLU / ELU)</td><td>slope 1, cheap, vanishing gradient illa</td></tr>
      <tr><td>Chinna / recurrent nets hidden layers</td><td><b>tanh</b></td><td>zero-centred, smooth</td></tr>
      <tr><td>Output, binary classification</td><td><b>sigmoid</b> (1 neuron)</td><td>(0, 1)-la oru probability</td></tr>
      <tr><td>Output, multi-class (oru label)</td><td><b>softmax</b> (K neurons)</td><td>mottham 1 aagura K probabilities</td></tr>
      <tr><td>Output, multi-label (pala labels true aagalaam)</td><td>ovvoru neuron-layum <b>sigmoid</b></td><td>ovvoru label-um thani yes/no</td></tr>
      <tr><td>Output, regression</td><td><b>linear</b> (identity)</td><td>endha real number-um</td></tr>
      <tr><td>Perceptron / Hebbian (Topics 35–36)</td><td><b>binary illa bipolar step</b></td><td>yes/no mudivu, rule-based learning</td></tr></table>
    <p style="margin-top:12px"><b>Exam-ku ella activations</b></p>
    ${EXAM_TABLE(false)}`,
    help: { say: 'Hidden layers: ReLU. Output layer: match the task — sigmoid for one yes/no, softmax for one-of-K, linear for a number.',
      words: [['Multi-class', L2s('exactly one of K classes is correct', 'K classes-la sariyaa onnu mattum correct')], ['Multi-label', L2s('several labels can be correct together', 'pala labels serndhu correct aagalaam')]],
      steps: [['Predict tomorrow\'s rainfall in mm.', R`\text{regression} \Rightarrow \text{linear output}`], ['Is this e-mail spam?', R`\text{binary} \Rightarrow \sigma`], ['Which of 10 digits?', R`\text{multi-class} \Rightarrow \text{softmax}`], ['Hidden layers of all three.', R`\text{ReLU}`]],
      answer: 'Rainfall: linear; spam: sigmoid; digits: softmax; hidden layers: ReLU.',
      tg: { say: 'Hidden layers: ReLU. Output layer: vela-ku match — oru yes/no-ku sigmoid, K-la onnu-ku softmax, oru number-ku linear.',
        steps: ['Naalaiku mazhai mm-la predict.', 'Indha e-mail spam-aa?', '10 digits-la edhu?', 'Moonu-kkum hidden layers.'],
        answer: 'Mazhai: linear; spam: sigmoid; digits: softmax; hidden layers: ReLU.' } },
    check: { q: 'A model predicts the price of a house in lakhs of rupees. Which output activation?', opts: ['Softmax', 'Sigmoid', 'Linear (identity)'], ans: 2,
      why: 'A price can be any positive number such as 45.6, not a probability between 0 and 1, so the output must not be squashed: linear.', hint: 'Regression output.',
      tg: { q: 'Oru model veettu vilai-ya lakhs rupees-la predict pannudhu. Endha output activation?', why: 'Vilai 45.6 maadhiri endha number-um aagalaam, 0-1 probability illa, so output-a amukka koodaadhu: linear.', hint: 'Regression output.' } } },

  { k: 'Common mistakes', t: 'Mistakes students make with activations', b: `
    <ul class="pts">
      <li><b>Sign in the sigmoid.</b> ${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, with <b>−z</b>. Writing ${T('e^{z}')} flips the curve: you would get σ(2) = 0.1192 instead of 0.8808.</li>
      <li><b>Mixing up the two slope rules.</b> Sigmoid: ${T(R`\sigma(1 - \sigma)`)}. Tanh: ${T(R`1 - \tanh^2`)}. If σ = 0.8: slope 0.16. If tanh = 0.8: slope 0.36.</li>
      <li><b>Slope from z instead of from the output.</b> σ′(2) is ${T(R`\sigma(2)(1 - \sigma(2)) = 0.1050`)}, <b>not</b> ${T(R`2(1 - 2) = -2`)}.</li>
      <li><b>Softmax without the max shift</b> overflows for big logits (<code>OverflowError</code> with math.exp, <code>nan</code> with numpy).</li>
      <li><b>Softmax for multi-label</b> problems: the outputs compete and add to 1. Use one sigmoid per label instead.</li>
      <li><b>Sigmoid in every hidden layer of a deep net</b>: gradients vanish (0.25⁵ ≈ 0.001). Use ReLU.</li>
      <li><b>Saying step functions can be trained by gradient descent</b>: their slope is 0, so they cannot.</li>
    </ul>
    <div class="remember"><b>Quick self-check:</b> σ(0) = 0.5, σ′(0) = 0.25, tanh(0) = 0, tanh′(0) = 1, ReLU(−3) = 0, softmax outputs add to 1.</div>`,
    tb: `
    <ul class="pts">
      <li><b>Sigmoid-la sign.</b> ${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, <b>−z</b>-oda. ${T('e^{z}')} ezhudhinaa curve thalaikeezha: σ(2) = 0.8808-ku badhila 0.1192 varum.</li>
      <li><b>Rendu slope rules-a kozhappuradhu.</b> Sigmoid: ${T(R`\sigma(1 - \sigma)`)}. Tanh: ${T(R`1 - \tanh^2`)}. σ = 0.8-na slope 0.16. tanh = 0.8-na slope 0.36.</li>
      <li><b>Output-ku badhila z-la irundhu slope.</b> σ′(2) = ${T(R`\sigma(2)(1 - \sigma(2)) = 0.1050`)}, ${T(R`2(1 - 2) = -2`)} <b>illa</b>.</li>
      <li><b>Max shift illaadha softmax</b> periya logits-ku overflow aagum (math.exp-la <code>OverflowError</code>, numpy-la <code>nan</code>).</li>
      <li><b>Multi-label problems-ku softmax</b>: outputs potti pottu mottham 1 aagum. Ovvoru label-kkum oru sigmoid use pannunga.</li>
      <li><b>Deep net-oda ella hidden layer-layum sigmoid</b>: gradients marainjidum (0.25⁵ ≈ 0.001). ReLU use pannunga.</li>
      <li><b>Step functions-a gradient descent-aal train pannalaam nu solradhu</b>: avanga slope 0, so mudiyaadhu.</li>
    </ul>
    <div class="remember"><b>Quick self-check:</b> σ(0) = 0.5, σ′(0) = 0.25, tanh(0) = 0, tanh′(0) = 1, ReLU(−3) = 0, softmax outputs mottham 1.</div>`,
    help: { say: 'Most marks are lost on signs and on mixing the two slope formulas. Always compute the output first, then the slope from it.',
      steps: [['Wrong sign: 1/(1 + e²).', R`1/8.3891 = 0.1192 \ne 0.8808`], ['Right sign: 1/(1 + e⁻²).', R`1/1.1353 = 0.8808`], ['Sigmoid slope for σ = 0.8.', R`0.8 \times 0.2 = 0.16`], ['Tanh slope for tanh = 0.8.', R`1 - 0.64 = 0.36`]],
      answer: 'Use −z in the sigmoid; σ(1 − σ) for sigmoid, 1 − tanh² for tanh; shift softmax by the max.',
      tg: { say: 'Pala marks signs-laiyum rendu slope formulas-a kozhappuradhulaiyum poagum. Eppovum modhalla output, appuram adhula irundhu slope.',
        steps: ['Thappaana sign: 1/(1 + e²).', 'Sariyaana sign: 1/(1 + e⁻²).', 'σ = 0.8-ku sigmoid slope.', 'tanh = 0.8-ku tanh slope.'],
        answer: 'Sigmoid-la −z; sigmoid-ku σ(1 − σ), tanh-ku 1 − tanh²; softmax-a max-aal shift pannunga.' } },
    check: { q: 'A student writes σ(2) = 1 / (1 + e²) = 0.1192. What went wrong?', opts: [['Nothing, it is correct', 'Edhuvum illa, correct'], ['The sign: it must be e^(−2), giving 0.8808', 'Sign: e^(−2) irukkanum, 0.8808 varum'], ['It should be 1 / (1 − e⁻²)', '1 / (1 − e⁻²) irukkanum']], ans: 1,
      why: 'σ(z) = 1/(1 + e^(−z)). For z = 2 the exponent is −2: 1/(1 + 0.1353) = 0.8808. Using e^(+2) gives σ(−2) = 0.1192 instead.', hint: 'A positive z must give an output above 0.5.',
      tg: { q: 'Oru student σ(2) = 1 / (1 + e²) = 0.1192 nu ezhudhuraanga. Enna thappu?', why: 'σ(z) = 1/(1 + e^(−z)). z = 2-ku exponent −2: 1/(1 + 0.1353) = 0.8808. e^(+2) use panna σ(−2) = 0.1192 varum.', hint: 'Positive z-ku output 0.5-ku mela varanum.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace the stable softmax line by line', b: `
    <p>${L2s('The program below is the safe softmax: find the largest logit m, take exp of every z − m, add them up, and divide. Watch the values on the right: they are the same numbers as the hand working (1, 0.3679, 0.1496 → sum 1.5174 → 0.659, 0.2424, 0.0986).', 'Keezha irukura program safe softmax: periya logit m kandupidi, ovvoru z − m-kkum exp edu, add pannu, divide pannu. Right-la values paarunga: kaila panna adhe numbers (1, 0.3679, 0.1496 → sum 1.5174 → 0.659, 0.2424, 0.0986).')}</p>
    <pre class="cb">${PY_SOFTMAX}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Each line of the function is one step of the formula: max, shift and exp, sum, divide.',
      steps: [['m = max(z).', R`m = 2.0`], ['e = exp(v − m) for each v.', R`e = [e^{0},\ e^{-1},\ e^{-1.9}] = [1,\ 0.3679,\ 0.1496]`], ['s = sum(e).', R`s = 1.5174`], ['Divide.', R`[1/1.5174,\ 0.3679/1.5174,\ 0.1496/1.5174] = [0.659,\ 0.2424,\ 0.0986]`]],
      answer: 'Output: [0.659, 0.2424, 0.0986] — the same numbers as the hand working.',
      tg: { say: 'Function-oda ovvoru line-um formula-oda oru step: max, shift + exp, sum, divide.',
        steps: ['m = max(z).', 'Ovvoru v-kkum e = exp(v − m).', 's = sum(e).', 'Divide.'],
        answer: 'Output: [0.659, 0.2424, 0.0986] — kaila panna adhe numbers.' } },
    check: { q: 'In the trace, what is <code>e</code> just after the list comprehension runs?', opts: ['[7.3891, 2.7183, 1.1052]', '[1.0, 0.3679, 0.1496]', '[0.659, 0.2424, 0.0986]'], ans: 1,
      why: 'Each value is exp(v − m) with m = 2: e⁰ = 1, e⁻¹ = 0.3679, e⁻¹·⁹ = 0.1496. The first option is without the shift; the third is the final p.', hint: 'The shift by m = 2 happens inside the exp.',
      tg: { q: 'Trace-la list comprehension odi mudinja udane <code>e</code> enna?', why: 'Ovvonnum m = 2-oda exp(v − m): e⁰ = 1, e⁻¹ = 0.3679, e⁻¹·⁹ = 0.1496. Modhal option shift illaama; moonaavadhu final p.', hint: 'm = 2 shift exp-kulla nadakkudhu.' } } },

  { k: 'Looking ahead', t: 'Where activations go next: topology, perceptron, backpropagation', b: `
    <ul class="pts">
      <li><b>Topic 34 (network topology)</b>: layers of neurons; every hidden layer uses an activation like ReLU, the output layer one that fits the task.</li>
      <li><b>Topics 35–37</b>: the perceptron uses the step / sign function; the delta rule replaces it with a differentiable (linear or sigmoid) output so that gradients exist.</li>
      <li><b>Topic 42 (backpropagation)</b>: the error signal of layer l is multiplied by ${T(R`f'(z_l)`)}. That is where σ(1 − σ), 1 − tanh² and the ReLU slope are used, and where the vanishing gradient appears.</li>
    </ul>
    <p>For your own laptop, not run here (Keras code: the activation is just a word):</p>
    <pre class="cb">from tensorflow import keras
model = keras.Sequential([
    keras.layers.Dense(64, activation="relu"),
    keras.layers.Dense(64, activation="relu"),
    keras.layers.Dense(10, activation="softmax"),
])</pre>
    <div class="remember">In this lab we use scikit-learn's <code>MLPClassifier(activation="relu")</code> instead; its choices are "identity", "logistic", "tanh" and "relu" (Run and trace, example 5).</div>`,
    tb: `
    <ul class="pts">
      <li><b>Topic 34 (network topology)</b>: neurons-oda layers; ovvoru hidden layer-um ReLU maadhiri activation use pannum, output layer vela-ku porundhura onnu.</li>
      <li><b>Topics 35–37</b>: perceptron step / sign function use pannum; delta rule adha differentiable (linear illa sigmoid) output-aa maathum, appo gradients irukkum.</li>
      <li><b>Topic 42 (backpropagation)</b>: layer l-oda error signal ${T(R`f'(z_l)`)}-aal multiply aagum. Anga dhaan σ(1 − σ), 1 − tanh², ReLU slope use aagum, anga dhaan vanishing gradient varum.</li>
    </ul>
    <p>Unga laptop-ku, inga run aagaadhu (Keras code: activation oru word mattum):</p>
    <pre class="cb">from tensorflow import keras
model = keras.Sequential([
    keras.layers.Dense(64, activation="relu"),
    keras.layers.Dense(64, activation="relu"),
    keras.layers.Dense(10, activation="softmax"),
])</pre>
    <div class="remember">Indha lab-la scikit-learn <code>MLPClassifier(activation="relu")</code> use pannrom; adhoda choices "identity", "logistic", "tanh", "relu" (Run and trace, example 5).</div>`,
    help: { say: 'Activations appear in every later topic of Units IV and V. Backpropagation uses their slopes layer by layer.',
      formula: [[R`\delta_l = (\text{error from layer } l+1)\cdot f'(z_l)`, L2s('backprop multiplies by the activation slope', 'backprop activation slope-aal multiply pannum')]],
      steps: [['Output neuron, sigmoid, a = 0.8, target 1, error derivative a − y.', R`a - y = -0.2`], ['Multiply by the slope.', R`\delta = -0.2 \times 0.8(1 - 0.8) = -0.2 \times 0.16 = -0.032`], ['Same with a linear output (slope 1).', R`\delta = -0.2`]],
      answer: 'The activation slope scales the error signal: −0.032 with sigmoid, −0.2 with a linear output.',
      tg: { say: 'Units IV, V-oda ovvoru adutha topic-layum activations varum. Backpropagation avanga slopes-a layer by layer use pannum.',
        steps: ['Output neuron, sigmoid, a = 0.8, target 1, error derivative a − y.', 'Slope-aal multiply.', 'Linear output-oda (slope 1) adhe.'],
        answer: 'Activation slope error signal-a scale pannum: sigmoid-la −0.032, linear output-la −0.2.' } } },
];

/* ---------- Maths lab ---------- */
const fx = x => !Number.isFinite(x) ? String(x) : Math.abs(x) >= 1e5 ? x.toExponential(3).replace(/e\+?(-?\d+)/, '\\times 10^{$1}') : f4(x);
/* exam working of one activation at z: value v, slope d and the TeX lines */
const workOf = (k, z, a) => {
  const Z = nn(z), al = a === undefined ? (k === 'elu' ? 1 : 0.01) : a;
  if (k === 'identity') return { v: z, d: 1, lines: [`f(${Z}) = ${Z}`, `f'(z) = 1 \\ \\text{(everywhere)}`] };
  if (k === 'step'){ const v = z >= 0 ? 1 : 0; return { v, d: 0, lines: [`${Z} ${z >= 0 ? '\\ge' : '<'} 0 \\Rightarrow f(${Z}) = ${v}`, z === 0 ? `f'(0)\\ \\text{not defined (jump)}` : `f'(${Z}) = 0 \\ \\text{(flat)}`] }; }
  if (k === 'sign'){ const v = z >= 0 ? 1 : -1; return { v, d: 0, lines: [`${Z} ${z >= 0 ? '\\ge' : '<'} 0 \\Rightarrow f(${Z}) = ${v > 0 ? '+1' : '-1'}`, z === 0 ? `f'(0)\\ \\text{not defined (jump)}` : `f'(${Z}) = 0 \\ \\text{(flat)}`] }; }
  if (k === 'sigmoid'){ const e = Math.exp(-z), s = 1 / (1 + e); return { v: s, d: s * (1 - s), lines: [`e^{-z} = e^{${nn(-z)}} = ${fx(e)}`, `\\sigma(${Z}) = \\frac{1}{1 + ${fx(e)}} = ${f4(s)}`, `\\sigma'(${Z}) = ${f4(s)}\\,(1 - ${f4(s)}) = ${f4(s * (1 - s))}`] }; }
  if (k === 'tanh'){ const ep = Math.exp(z), em = Math.exp(-z), t = Math.tanh(z); return { v: t, d: 1 - t * t, lines: [`e^{${Z}} = ${fx(ep)},\\quad e^{${nn(-z)}} = ${fx(em)}`, `\\tanh(${Z}) = \\frac{${fx(ep)} - ${fx(em)}}{${fx(ep)} + ${fx(em)}} = ${f4(t)}`, `\\tanh'(${Z}) = 1 - (${f4(t)})^2 = ${f4(1 - t * t)}`] }; }
  if (k === 'relu'){ const v = Math.max(0, z); return { v, d: z > 0 ? 1 : 0, lines: [`\\max(0,\\ ${Z}) = ${nn(v)}`, `f'(${Z}) = ${z > 0 ? 1 : 0} \\quad (${z > 0 ? 'z > 0' : 'z \\le 0'})`] }; }
  if (k === 'leaky'){ const v = z > 0 ? z : al * z; return { v, d: z > 0 ? 1 : al, lines: [z > 0 ? `${Z} > 0 \\Rightarrow f = ${Z}` : `${Z} \\le 0 \\Rightarrow f = ${nn(al)} \\times (${Z}) = ${nn(v)}`, `f'(${Z}) = ${z > 0 ? 1 : nn(al)}`] }; }
  if (k === 'elu'){ const v = z > 0 ? z : al * (Math.exp(z) - 1), d = z > 0 ? 1 : al * Math.exp(z); return { v, d, lines: [z > 0 ? `${Z} > 0 \\Rightarrow f = ${Z}` : `${Z} \\le 0 \\Rightarrow f = ${nn(al)}\\,(e^{${Z}} - 1) = ${nn(al)}\\,(${fx(Math.exp(z))} - 1) = ${f4(v)}`, z > 0 ? `f'(${Z}) = 1` : `f'(${Z}) = ${nn(al)}\\,e^{${Z}} = ${f4(d)}`] }; }
  const ep = Math.exp(z), v = softplus(z);
  return { v, d: sig(z), lines: [`e^{${Z}} = ${fx(ep)}`, `\\ln(1 + ${fx(ep)}) = ${f4(v)}`, `f'(${Z}) = \\sigma(${Z}) = ${f4(sig(z))}`] };
};
const ZTXT = {
  ok: ['active: the slope is large, the weights behind this neuron learn well', 'active: slope periyadhu, indha neuron-ku pinnaadi weights nalla learn pannum'],
  mid: ['saturated / small slope: learning is slow here', 'saturated / chinna slope: inga learning slow'],
  bad: ['dead: slope ≈ 0, no gradient flows, the weights do not change', 'dead: slope ≈ 0, gradient pogaadhu, weights maaraadhu'],
};
const ZLEG = () => `<div class="zlegend"><span class="z-ok">✅ ${L2('active (slope ≥ 30 % of its best)', 'active (slope adhoda best-la ≥ 30 %)')}</span><span class="z-mid">⚠ ${L2('saturated / small slope', 'saturated / chinna slope')}</span><span class="z-bad">❌ ${L2('dead (slope ≈ 0)', 'dead (slope ≈ 0)')}</span></div>`;
const SEL = (cls, keys, cur) => `<label class="stepinfo">${L2('Function', 'Function')} <select class="${cls}">${keys.map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${ACT[k].name}</option>`).join('')}</select></label>`;
const yr = k => [Math.min(ACT[k].y[0], -0.3), Math.max(Math.min(ACT[k].y[1], 6), 1.3)];

const MATHLAB = [
  { t: 'Activation explorer', tag: 'Value and slope',
    intro: { word: 'Value, slope and zone of an activation', plain: 'Pick a function and slide z. The dot shows the output f(z); the orange line is the tangent, whose steepness is the slope f′(z). The colour behind tells you if a neuron sitting at this z would still learn.',
      maths: `${T(R`a = f(z)`)} and ${T(R`f'(z)`)}. Tangent at ${T('z_0')}: ${T(R`y = f(z_0) + f'(z_0)(z - z_0)`)}.`,
      ml: 'Gradient descent changes the weights in proportion to f′(z). Big slope: the neuron learns. Tiny slope (saturated sigmoid/tanh): it learns slowly. Zero slope (step, dead ReLU): it does not learn at all.',
      eg: 'Sigmoid at z = 2: value 0.8808, slope 0.1050 (active). At z = 6: 0.9975, slope 0.0025 (saturated). ReLU at z = −1: 0, slope 0 (dead).',
      tg: { plain: 'Oru function choose panni z-a nagatthunga. Dot output f(z)-a kaattum; orange line tangent, adhoda saivu = slope f′(z). Pinnaadi colour: indha z-la irukura neuron innum learn pannumaa nu sollum.',
        maths: `${T(R`a = f(z)`)}, ${T(R`f'(z)`)}. ${T('z_0')}-la tangent: ${T(R`y = f(z_0) + f'(z_0)(z - z_0)`)}.`,
        ml: 'Gradient descent weights-a f′(z)-ku proportional-aa maathum. Periya slope: neuron learn pannum. Romba chinna slope (saturated sigmoid/tanh): slow-aa learn. Zero slope (step, dead ReLU): learn-e pannaadhu.',
        eg: 'Sigmoid z = 2-la: value 0.8808, slope 0.1050 (active). z = 6-la: 0.9975, slope 0.0025 (saturated). ReLU z = −1-la: 0, slope 0 (dead).' } },
    say: 'Choose a <b>function</b>, then move <b>z</b>. Read the value, the slope and the zone. Try sigmoid at z = 0, 2, 5; ReLU at z = −1 and 1; Leaky ReLU at z = −1; the binary step anywhere.',
    say_tg: 'Oru <b>function</b> choose panni <b>z</b>-a nagatthunga. Value, slope, zone padinga. Sigmoid-a z = 0, 2, 5-la; ReLU-a z = −1, 1-la; Leaky ReLU-a z = −1-la; binary step-a enga venaalum try pannunga.',
    widget(el){
      let k = 'sigmoid', z = 2;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${ZLEG()}</div><div>${SEL('fsel', KEYS, k)}<div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Values and slopes at chosen z (impact table)', 'Choose panna z-la values, slopes (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-6, 6], y: yr(k), xlabel: 'z', ylabel: 'a = f(z)' });
      const go = () => {
        const A = ACT[k], w = workOf(k, z), zn = zoneOf(k, z);
        pl.draw({ y: yr(k), bands: bandsOf(k, -6, 6), fns: [{ f: A.f, color: '#2e44b8', width: 3, label: A.name }, { f: t => w.v + w.d * (t - z), color: '#d97706', width: 2 }], points: [{ x: z, y: w.v, label: `f = ${nn(w.v)}, slope ${nn(w.d)}`, left: z > 2 }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${L2(`z = ${nn(z)}: slope ${nn(w.d)} — ${ZTXT[zn][0]}.`, `z = ${nn(z)}: slope ${nn(w.d)} — ${ZTXT[zn][1]}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">f(${nn(z)}) = ${nn(w.v)}</div>${tex(A.tex)}${w.lines.map(l => tex(l)).join('')}<p class="stepinfo">${L2('Range', 'Range')}: ${A.range}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>z</th><th>f(z)</th><th>f′(z)</th><th>zone</th></tr>${[-4, -2, -1, 0, 1, 2, 4].map(v => `<tr class="${Math.abs(v - z) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${nn(A.f(v))}</td><td>${(k === 'step' || k === 'sign') && v === 0 ? 'jump' : nn(A.d(v))}</td><td>${ZI[zoneOf(k, v)]}</td></tr>`).join('')}</table>`;
      };
      const sel = el.querySelector('.fsel');
      sel.onchange = () => { k = sel.value; go(); };
      MK.slider(el.querySelector('.sl'), { label: 'z', min: -6, max: 6, step: 0.1, value: z, onInput: v => { z = v; go(); } });
      go();
    } },

  { t: 'Function and derivative overlay', tag: 'Derivatives',
    intro: { word: 'The derivative curve f′(z)', plain: 'Draw the function and, on the same axes, its slope at every z. Where the function is steep, the slope curve is high; where the function is flat, the slope curve is near 0.',
      maths: `${T(R`\sigma' = \sigma(1-\sigma)`)} (peak 0.25), ${T(R`\tanh' = 1 - \tanh^2`)} (peak 1), ${T(R`\text{ReLU}' \in \{0, 1\}`)}, ${T(R`\text{softplus}' = \sigma`)}.`,
      ml: 'Backpropagation multiplies by f′(z). The height of the purple curve is how much of the error signal the neuron lets through.',
      eg: 'At z = 0: σ′ = 0.25, tanh′ = 1, softplus′ = 0.5. At z = 3: σ′ = 0.0452, tanh′ = 0.0099, ReLU′ = 1.',
      tg: { plain: 'Function-ayum, adhe axes-la ovvoru z-layum adhoda slope-ayum varainga. Function saivaa irukura idathula slope curve uyaram; function flat-aa irukura idathula slope curve 0 kitta.',
        maths: `${T(R`\sigma' = \sigma(1-\sigma)`)} (peak 0.25), ${T(R`\tanh' = 1 - \tanh^2`)} (peak 1), ${T(R`\text{ReLU}' \in \{0, 1\}`)}, ${T(R`\text{softplus}' = \sigma`)}.`,
        ml: 'Backpropagation f′(z)-aal multiply pannum. Purple curve uyaram = error signal-la evlo alavu neuron pass pannum.',
        eg: 'z = 0-la: σ′ = 0.25, tanh′ = 1, softplus′ = 0.5. z = 3-la: σ′ = 0.0452, tanh′ = 0.0099, ReLU′ = 1.' } },
    say: 'Choose a function and move <b>z</b>: blue is f(z), purple dashed is f′(z). Then press <b>Start the tour</b> to see the derivatives worked out on the graph (sigmoid, tanh, ReLU, softplus).',
    say_tg: 'Function choose panni <b>z</b>-a nagatthunga: blue f(z), purple dashed f′(z). Appuram <b>Start the tour</b> press panni graph-la derivatives work out aagradha paarunga (sigmoid, tanh, ReLU, softplus).',
    widget(el){
      let k = 'sigmoid', z = 0;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${ZLEG()}</div><div>${SEL('fsel', KEYS, k)}<div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Largest slope of each function (impact table)', 'Ovvoru function-oda periya slope (impact table)')}</div><div class="imp"></div>`;
      const yo = k => [Math.min(ACT[k].y[0], -0.3), Math.max(Math.min(ACT[k].y[1], 6), 1.3)];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-6, 6], y: yo(k), xlabel: 'z', ylabel: "f(z), f′(z)" });
      const go = () => {
        const A = ACT[k], v = A.f(z), d = A.d(z), zn = zoneOf(k, z);
        pl.draw({ y: yo(k), bands: bandsOf(k, -6, 6), fns: [{ f: A.f, color: '#2e44b8', width: 3, label: 'f(z)' }, { f: A.d, color: '#6d4bc2', dash: true, label: "f′(z)" }], points: [{ x: z, y: v, label: `f = ${nn(v)}`, left: z > 2 }, { x: z, y: d, color: '#6d4bc2', label: `f′ = ${nn(d)}`, left: z > 2 }], texts: [], segs: [], vlines: [] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${L2(`f′(${nn(z)}) = ${nn(d)}: ${ZTXT[zn][0]}.`, `f′(${nn(z)}) = ${nn(d)}: ${ZTXT[zn][1]}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">f′(${nn(z)}) = ${nn(d)}</div>${tex(A.dtex)}${workOf(k, z).lines.map(l => tex(l)).join('')}`;
        const rows = [['identity', '1', L2('everywhere', 'ella idathulayum')], ['step', '0', '—'], ['sign', '0', '—'], ['sigmoid', '0.25', 'z = 0'], ['tanh', '1', 'z = 0'], ['relu', '1', 'z > 0'], ['leaky', '1', 'z > 0'], ['elu', '1', 'z > 0'], ['softplus', L2('→ 1', '→ 1'), L2('large z', 'periya z')]];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('function', 'function')}</th><th>${L2('largest slope', 'periya slope')}</th><th>${L2('where', 'enga')}</th><th>f′(−2)</th><th>f′(2)</th><th>${L2('zone at z = −2', 'z = −2-la zone')}</th></tr>${rows.map(([kk, m, wh]) => `<tr class="${kk === k ? 'cur' : ''}"><td>${ACT[kk].name}</td><td>${m}</td><td>${wh}</td><td>${nn(ACT[kk].d(-2))}</td><td>${nn(ACT[kk].d(2))}</td><td>${ZI[zoneOf(kk, -2)]}</td></tr>`).join('')}</table>`;
      };
      const sel = el.querySelector('.fsel');
      sel.onchange = () => { k = sel.value; go(); };
      MK.slider(el.querySelector('.sl'), { label: 'z', min: -6, max: 6, step: 0.1, value: z, onInput: v => { z = v; go(); } });
      go();
      const SG = { f: sig, color: '#2e44b8', width: 3, label: 'σ(z)' }, DSG = { f: ACT.sigmoid.d, color: '#6d4bc2', dash: true, label: "σ′(z)" };
      const tan = (f, d, z0, col) => ({ f: t => f(z0) + d(z0) * (t - z0), color: col || '#d97706', width: 2 });
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Sigmoid and its slope at z = 0.</b> σ(0) = 0.5 and the tangent (orange) is steepest here: slope 0.5 × 0.5 = 0.25, the top of the purple curve.', '<b>1 · z = 0-la sigmoid, adhoda slope.</b> σ(0) = 0.5, tangent (orange) inga dhaan romba saivu: slope 0.5 × 0.5 = 0.25, purple curve-oda uchi.'), tex: R`\sigma'(0) = \sigma(0)(1 - \sigma(0)) = 0.5 \times 0.5 = 0.25`,
          draw: { y: [-0.3, 1.3], bands: [], fns: [SG, DSG, tan(sig, ACT.sigmoid.d, 0)], points: [{ x: 0, y: 0.5, label: 'σ = 0.5' }, { x: 0, y: 0.25, color: '#6d4bc2', label: 'σ′ = 0.25' }] } },
        { t: L2('<b>2 · At z = 2.</b> σ = 0.8808 and 1 − σ = 0.1192. Their product is the slope: 0.1050. The tangent is flatter.', '<b>2 · z = 2-la.</b> σ = 0.8808, 1 − σ = 0.1192. Rendu-oda product = slope: 0.1050. Tangent konjam flat.'), tex: R`\sigma'(2) = 0.8808 \times 0.1192 = 0.1050`,
          draw: { y: [-0.3, 1.3], bands: [], fns: [SG, DSG, tan(sig, ACT.sigmoid.d, 2)], points: [{ x: 2, y: 0.8808, label: 'σ = 0.8808', left: true }, { x: 2, y: 0.105, color: '#6d4bc2', label: 'σ′ = 0.1050' }] } },
        { t: L2('<b>3 · At z = 4: saturated.</b> σ = 0.9820, slope only 0.0177. The purple curve has almost reached 0: this neuron hardly learns.', '<b>3 · z = 4-la: saturated.</b> σ = 0.9820, slope 0.0177 mattum. Purple curve kittatthatta 0: indha neuron kittatthatta learn pannaadhu.'), tex: R`\sigma'(4) = 0.9820 \times 0.0180 = 0.0177`,
          draw: { y: [-0.3, 1.3], bands: [{ x1: 4, x2: 6, color: '#c9403a', label: '❌' }, { x1: -6, x2: -4, color: '#c9403a', label: '❌' }], fns: [SG, DSG, tan(sig, ACT.sigmoid.d, 4)], points: [{ x: 4, y: 0.982, label: 'σ = 0.9820', left: true }, { x: 4, y: 0.0177, color: '#6d4bc2', label: 'σ′ = 0.0177', left: true }] } },
        { t: L2('<b>4 · Tanh = 2σ(2z) − 1.</b> The green dashed curve 2σ(2z) − 1 lies exactly on tanh (blue). Its slope 1 − tanh² peaks at <b>1</b>, four times the sigmoid peak.', '<b>4 · Tanh = 2σ(2z) − 1.</b> Green dashed curve 2σ(2z) − 1 sariyaa tanh (blue) mela irukku. Adhoda slope 1 − tanh² uchi <b>1</b>, sigmoid uchi-ya vida naalu madangu.'), tex: R`\tanh'(0) = 1 - 0^2 = 1,\qquad \tanh(1) = 2\sigma(2) - 1 = 0.7616`,
          draw: { y: [-1.3, 1.3], bands: [], fns: [{ f: Math.tanh, color: '#2e44b8', width: 4, label: 'tanh z' }, { f: t => 2 * sig(2 * t) - 1, color: '#0f766e', dash: true, label: '2σ(2z) − 1' }, { f: ACT.tanh.d, color: '#6d4bc2', dash: true, label: "tanh′" }], points: [{ x: 0, y: 1, color: '#6d4bc2', label: 'tanh′(0) = 1' }, { x: 1, y: 0.7616, label: 'tanh 1 = 0.7616' }] } },
        { t: L2('<b>5 · ReLU.</b> Slope 0 on the left, 1 on the right: the derivative is itself a step. No saturation for z &gt; 0, but no learning at all for z &lt; 0 (dead).', '<b>5 · ReLU.</b> Left-la slope 0, right-la 1: derivative-e oru step. z &gt; 0-ku saturation illa, aana z &lt; 0-ku learning-e illa (dead).'), tex: R`\text{ReLU}'(z) = \begin{cases}1 & z > 0\\0 & z \le 0\end{cases}`,
          draw: { y: [-1.5, 6], bands: bandsOf('relu', -6, 6), fns: [{ f: ACT.relu.f, color: '#2e44b8', width: 3, label: 'ReLU' }, { f: ACT.relu.d, color: '#6d4bc2', dash: true, label: "ReLU′" }], points: [{ x: 2, y: 1, color: '#6d4bc2', label: 'slope 1' }, { x: -2, y: 0, color: '#c9403a', label: 'slope 0', left: true }] } },
        { t: L2('<b>6 · Softplus′ = σ.</b> The slope of the smooth ReLU ln(1 + eᶻ) is exactly the sigmoid (purple lies on the green dashed σ).', '<b>6 · Softplus′ = σ.</b> Smooth ReLU ln(1 + eᶻ)-oda slope sariyaa sigmoid (purple, green dashed σ mela irukku).'), tex: R`\frac{d}{dz}\ln(1 + e^{z}) = \frac{e^{z}}{1 + e^{z}} = \frac{1}{1 + e^{-z}} = \sigma(z)`,
          draw: { y: [-0.5, 4], bands: [], fns: [{ f: softplus, color: '#2e44b8', width: 3, label: 'softplus' }, { f: sig, color: '#6d4bc2', width: 4, label: "softplus′" }, { f: sig, color: '#0f766e', dash: true, label: 'σ(z)' }], points: [{ x: 0, y: Math.log(2), label: 'ln 2 = 0.6931' }, { x: 0, y: 0.5, color: '#6d4bc2', label: '0.5', left: true }] } },
      ], { title: L2('The derivatives on this graph', 'Indha graph-la derivatives'), onEnd: go });
    } },

  { t: 'Vanishing-gradient depth lab', tag: 'Deep networks',
    intro: { word: 'Gradient factor through L layers', plain: 'The error signal is multiplied by one slope per layer on its way back. Choose the activation, a typical z and the depth L, and see how much of the signal reaches the first layer.',
      maths: `${T(R`g = \prod_{l=1}^{L} f'(z_l) = \big(f'(z)\big)^L`)} when every layer has the same z. Sigmoid best case: ${T(R`0.25^L`)}.`,
      ml: 'If g is tiny, the first layers get almost no update: training stalls. This is why deep networks use ReLU in hidden layers.',
      eg: 'Sigmoid, z = 0, L = 5: 0.25⁵ = 0.000977. ReLU, z = 1, L = 20: 1²⁰ = 1.',
      tg: { plain: 'Error signal pinnaadi pogum bodhu ovvoru layer-kkum oru slope-aal multiply aagum. Activation, typical z, depth L choose panni, modhal layer-ku signal-la evlo varudhu nu paarunga.',
        maths: `Ella layer-kkum adhe z-na ${T(R`g = \prod_{l=1}^{L} f'(z_l) = \big(f'(z)\big)^L`)}. Sigmoid best case: ${T(R`0.25^L`)}.`,
        ml: 'g romba chinnadha irundhaa modhal layers-ku kittatthatta update illa: training nindrudum. Adhanaala dhaan deep networks hidden layers-la ReLU use pannum.',
        eg: 'Sigmoid, z = 0, L = 5: 0.25⁵ = 0.000977. ReLU, z = 1, L = 20: 1²⁰ = 1.' } },
    say: 'Choose the activation, then move <b>L</b> (number of layers) and <b>z</b> (where the neurons sit). The graph shows log₁₀ g against L; the zones are on the gradient size.',
    say_tg: 'Activation choose panni, <b>L</b> (layers ennikkai), <b>z</b> (neurons enga irukku) nagatthunga. Graph L-ku ethira log₁₀ g kaattum; zones gradient size mela.',
    widget(el){
      let k = 'sigmoid', L = 5, z = 0;
      const KS = ['sigmoid', 'tanh', 'relu', 'leaky', 'elu'];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('g ≥ 0.1: signal arrives', 'g ≥ 0.1: signal varudhu')}</span><span class="z-mid">⚠ ${L2('0.001 ≤ g < 0.1: weak', '0.001 ≤ g < 0.1: balaveenam')}</span><span class="z-bad">❌ ${L2('g < 0.001: vanished (or dead)', 'g < 0.001: marainjiduchu (illa dead)')}</span></div></div><div>${SEL('fsel', KS, k)}<div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Gradient factor for each depth (impact table)', 'Ovvoru depth-kkum gradient factor (impact table)')}</div><div class="imp"></div>`;
      const HB = [{ y1: -1, y2: 1, color: '#0f766e', label: '✅' }, { y1: -3, y2: -1, color: '#d97706', label: '⚠' }, { y1: -14, y2: -3, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 20], y: [-14, 0.5], xlabel: 'number of layers L', ylabel: 'log10 g', hbands: HB });
      const zoneG = g => g >= 0.1 ? 'ok' : g >= 0.001 ? 'mid' : 'bad';
      const go = () => {
        const d = ACT[k].d(z), g = Math.pow(d, L), zn = zoneG(g), lg = d > 0 ? Math.log10(d) : -Infinity;
        pl.draw({ fns: [{ f: n => n * lg, color: '#2e44b8', width: 3, label: `log10 (${nn(d)})^L` }, { f: n => n * Math.log10(0.25), color: '#98a2b3', dash: true, label: 'sigmoid best 0.25^L' }], points: d > 0 ? [{ x: L, y: Math.max(L * lg, -14), label: `g = ${g < 1e-4 ? g.toExponential(2) : nn(g)}`, left: L > 12 }] : [], vlines: [{ x: L, label: `L = ${L}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${d === 0 ? L2(`❌ f′(${nn(z)}) = 0: the neurons are dead, nothing flows back at all (dying ReLU).`, `❌ f′(${nn(z)}) = 0: neurons dead, pinnaadi edhuvum pogaadhu (dying ReLU).`)
          : zn === 'ok' ? L2(`✅ g = ${nn(g)}: the first layer still gets a useful signal.`, `✅ g = ${nn(g)}: modhal layer-ku innum useful signal kidaikkudhu.`)
          : zn === 'mid' ? L2(`⚠ g = ${nn(g)}: the first layer learns about ${Math.round(1 / g)} times slower than the last.`, `⚠ g = ${nn(g)}: modhal layer kadaisi layer-a vida ${Math.round(1 / g)} madangu slow-aa learn pannum.`)
          : L2(`❌ g = ${g.toExponential(2)}: the gradient has vanished; the first layers practically stop learning.`, `❌ g = ${g.toExponential(2)}: gradient marainjiduchu; modhal layers kittatthatta learn panradha niruthidum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">g = ${g < 1e-4 && g > 0 ? g.toExponential(3) : nn(g)}</div>${tex(`f'(${nn(z)}) = ${f4(d)}`)}${tex(`g = (${f4(d)})^{${L}} = ${fx(g < 1e-4 && g > 0 ? g : r4(g))}`)}${tex(`\\log_{10} g = ${L} \\times ${d > 0 ? f4(lg) : '(-\\infty)'} = ${d > 0 ? f4(L * lg) : '-\\infty'}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>L</th><th>${L2('sigmoid z = 0', 'sigmoid z = 0')}</th><th>${L2('sigmoid z = 2', 'sigmoid z = 2')}</th><th>${L2('tanh z = 1', 'tanh z = 1')}</th><th>${L2('ReLU z > 0', 'ReLU z > 0')}</th><th>${L2('yours', 'ungaludhu')}</th><th>zone</th></tr>${[1, 2, 3, 5, 10, 20].map(n => { const gy = Math.pow(d, n), e = v => v < 1e-4 ? v.toExponential(2) : nn(v); return `<tr class="${n === L ? 'cur' : ''}"><td>${n}</td><td>${e(Math.pow(0.25, n))}</td><td>${e(Math.pow(ACT.sigmoid.d(2), n))}</td><td>${e(Math.pow(ACT.tanh.d(1), n))}</td><td>1</td><td>${d > 0 ? e(gy) : '0'}</td><td>${ZI[zoneG(gy)]}</td></tr>`; }).join('')}</table>`;
      };
      const sel = el.querySelector('.fsel');
      sel.onchange = () => { k = sel.value; go(); };
      MK.slider(el.querySelector('.sl'), { label: L2('layers L', 'layers L'), min: 1, max: 20, step: 1, value: L, fmt: v => String(v), onInput: v => { L = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'z', min: -2, max: 4, step: 0.1, value: z, onInput: v => { z = v; go(); } });
      go();
    } },

  { t: 'Softmax: logits and temperature', tag: 'Multi-class output',
    intro: { word: 'Softmax temperature T', plain: 'Softmax turns scores into shares that add to 1. Dividing the scores by a temperature T before softmax controls how sure the answer looks: small T makes the top class take almost everything, big T makes all classes nearly equal.',
      maths: `${T(R`p_i = \frac{e^{(z_i - m)/T}}{\sum_j e^{(z_j - m)/T}},\ m = \max z`)}. T = 1 is the ordinary softmax.`,
      ml: 'Language models and knowledge distillation use T. In a normal classifier T = 1; the logits come from the last layer.',
      eg: 'z = (2, 1, 0.1): T = 1 → (0.659, 0.2424, 0.0986); T = 0.5 → (0.8638, 0.1169, 0.0193); T = 5 → (0.3996, 0.3272, 0.2733).',
      tg: { plain: 'Softmax scores-a mottham 1 aagura shares-aa maathum. Softmax-ku munnaadi scores-a temperature T-aal divide panna answer evlo sure-aa theriyudhu nu control pannalaam: chinna T-la top class kittatthatta ellathaiyum edukkum, periya T-la ella classes-um kittatthatta samam.',
        maths: `${T(R`p_i = \frac{e^{(z_i - m)/T}}{\sum_j e^{(z_j - m)/T}},\ m = \max z`)}. T = 1 = saadhaarana softmax.`,
        ml: 'Language models, knowledge distillation T use pannum. Saadhaarana classifier-la T = 1; logits kadaisi layer-la irundhu varum.',
        eg: 'z = (2, 1, 0.1): T = 1 → (0.659, 0.2424, 0.0986); T = 0.5 → (0.8638, 0.1169, 0.0193); T = 5 → (0.3996, 0.3272, 0.2733).' } },
    say: 'Move the three <b>logits</b> and the <b>temperature T</b>. The graph shows each probability as T changes (dashed line = your T). The bars and the working use the max-subtraction trick.',
    say_tg: 'Moonu <b>logits</b>-um <b>temperature T</b>-um nagatthunga. T maarum bodhu ovvoru probability-um graph kaattum (dashed line = unga T). Bars-um working-um max-subtraction trick use pannum.',
    widget(el){
      let z = [2, 1, 0.1], Tm = 1;
      const COL = ['#2e44b8', '#d97706', '#0f766e'], NAME = ['India', 'Draw', 'Australia'];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('0.7 ≤ T ≤ 1.5: probabilities as trained', '0.7 ≤ T ≤ 1.5: train panna maadhiri probabilities')}</span><span class="z-mid">⚠ ${L2('0.3–0.7 sharp · 1.5–3 flat', '0.3–0.7 kooraanadhu · 1.5–3 flat')}</span><span class="z-bad">❌ ${L2('T < 0.3: one-hot (over-confident) · T > 3: almost uniform', 'T < 0.3: one-hot (over-confident) · T > 3: kittatthatta samam')}</span></div></div><div><div class="sl"></div><div class="bars"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Effect of T on these logits (impact table)', 'Indha logits-la T-oda effect (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0.1, x2: 0.3, color: '#c9403a', label: '❌' }, { x1: 0.3, x2: 0.7, color: '#d97706', label: '⚠' }, { x1: 0.7, x2: 1.5, color: '#0f766e', label: '✅' }, { x1: 1.5, x2: 3, color: '#d97706', label: '⚠' }, { x1: 3, x2: 5, color: '#c9403a', label: '❌' }];
      const zoneT = t => t < 0.3 || t > 3 ? 'bad' : t < 0.7 || t > 1.5 ? 'mid' : 'ok';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.1, 5], y: [0, 1], xlabel: 'temperature T', ylabel: 'p', bands: BANDS });
      const go = () => {
        const p = softmax(z, Tm), s = z.map(v => v / Tm), m = Math.max(...s), e = s.map(v => Math.exp(v - m)), S = e.reduce((a, b) => a + b, 0), zn = zoneT(Tm);
        pl.draw({ fns: [0, 1, 2].map(i => ({ f: t => softmax(z, t)[i], color: COL[i], width: 3, label: `p(${NAME[i]})` })), vlines: [{ x: Tm, label: `T = ${nn(Tm)}` }], points: p.map((v, i) => ({ x: Tm, y: v, color: COL[i], label: nn(v) })) });
        el.querySelector('.bars').innerHTML = p.map((v, i) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:76px">${NAME[i]}</span><span style="display:inline-block;height:14px;width:${Math.round(v * 180)}px;background:${COL[i]};border-radius:4px"></span><b>${f4(v)}</b></div>`).join('');
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ T = ${nn(Tm)}: the probabilities reflect the logits as trained. Top class ${NAME[p.indexOf(Math.max(...p))]} with ${f4(Math.max(...p))}.`, `✅ T = ${nn(Tm)}: probabilities train panna logits-a appadiye kaattum. Top class ${NAME[p.indexOf(Math.max(...p))]}, ${f4(Math.max(...p))}.`)
          : Tm < 0.7 ? L2(`${ZI[zn]} T = ${nn(Tm)}: small T sharpens the distribution: the top class gets ${f4(Math.max(...p))}. As T → 0 softmax becomes argmax (one-hot).`, `${ZI[zn]} T = ${nn(Tm)}: chinna T distribution-a koormaiyaakkum: top class ${f4(Math.max(...p))} edukkum. T → 0-la softmax argmax (one-hot) aagum.`)
          : L2(`${ZI[zn]} T = ${nn(Tm)}: big T flattens the distribution towards 1/3 each; the model looks unsure.`, `${ZI[zn]} T = ${nn(Tm)}: periya T distribution-a ovvonnum 1/3 pakkam flat aakkum; model sure illaama theriyum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`z/T = (${s.map(nn).join(',\\ ')}),\\quad m = ${nn(m)}`)}${tex(`e^{z/T - m} = (${e.map(f4).join(',\\ ')})`)}${tex(`\\sum = ${f4(S)}`)}${tex(`p = (${p.map(f4).join(',\\ ')})`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>T</th>${NAME.map(n => `<th>p(${n})</th>`).join('')}<th>${L2('largest p', 'periya p')}</th><th>zone</th></tr>${[0.25, 0.5, 1, 2, 5].map(t => { const q = softmax(z, t); return `<tr class="${Math.abs(t - Tm) < 1e-9 ? 'cur' : ''}"><td>${t}</td>${q.map(v => `<td>${f4(v)}</td>`).join('')}<td>${f4(Math.max(...q))}</td><td>${ZI[zoneT(t)]}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      [0, 1, 2].forEach(i => MK.slider(host, { label: `z (${NAME[i]})`, min: -5, max: 5, step: 0.1, value: z[i], onInput: v => { z[i] = v; go(); } }));
      MK.slider(host, { label: 'T', min: 0.1, max: 5, step: 0.05, value: Tm, onInput: v => { Tm = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'Evaluating every activation, the exam way', plain: 'An exam question gives a net input z (sometimes the weights and inputs to compute it) and asks for the outputs of several activations and their derivatives, or a softmax of a few scores. Type your numbers and every step appears.',
      maths: `${T(R`\sigma = \frac{1}{1+e^{-z}},\ \tanh = \frac{e^z - e^{-z}}{e^z + e^{-z}},\ \max(0, z),\ p_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}}`)} and their slopes.`,
      ml: 'This is the forward step of every neuron (value) and the backward step (slope) used in backpropagation.',
      eg: 'z = 2: σ = 0.8808 (slope 0.1050), tanh = 0.9640 (0.0707), ReLU = 2 (1), Leaky = 2 (1), ELU = 2 (1), softplus = 2.1269 (0.8808).',
      tg: { plain: 'Exam question oru net input z kudukkum (sila thadava adha compute panna weights, inputs), pala activations-oda outputs-um derivatives-um, illa sila scores-oda softmax kekkum. Unga numbers type pannunga, ovvoru step-um varum.',
        maths: `${T(R`\sigma = \frac{1}{1+e^{-z}},\ \tanh = \frac{e^z - e^{-z}}{e^z + e^{-z}},\ \max(0, z),\ p_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}}`)}, avanga slopes.`,
        ml: 'Idhu ovvoru neuron-oda forward step (value), backpropagation use pannura backward step (slope).',
        eg: 'z = 2: σ = 0.8808 (slope 0.1050), tanh = 0.9640 (0.0707), ReLU = 2 (1), Leaky = 2 (1), ELU = 2 (1), softplus = 2.1269 (0.8808).' } },
    say: 'Type z (between −30 and 30), the Leaky ReLU α, the ELU α and a list of logits for softmax (comma separated). Every exam step appears below.',
    say_tg: 'z (−30-ku 30-ku naduvula), Leaky ReLU α, ELU α, softmax-ku logits list (comma pottu) type pannunga. Ovvoru exam step-um keezha varum.',
    widget(el){
      const F = [['z', '2'], ['aL', '0.01'], ['aE', '1'], ['logits', '2, 1, 0.1']];
      const LAB = { z: 'z', aL: 'α (Leaky ReLU)', aE: 'α (ELU)', logits: L2('logits for softmax', 'softmax-ku logits') };
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${LAB[k]}<input type="${k === 'logits' ? 'text' : 'number'}" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const z = +g('z'), aL = +g('aL'), aE = +g('aE');
        const zs = String(g('logits') || '').split(/[,\s]+/).filter(s => s !== '').map(Number);
        if (![z, aL, aE].every(Number.isFinite) || Math.abs(z) > 30){ el.querySelector('.mlwork').innerHTML = `<p>${L2('Type numbers in every box (z between −30 and 30).', 'Ellaa box-layum numbers type pannunga (z −30-ku 30-ku naduvula).')}</p>`; return; }
        const order = ['identity', 'step', 'sign', 'sigmoid', 'tanh', 'relu', 'leaky', 'elu', 'softplus'];
        let h = '<ol class="mh-steps">';
        order.forEach(k => { const w = workOf(k, z, k === 'leaky' ? aL : k === 'elu' ? aE : undefined); h += `<li><div class="mh-st"><b>${ACT[k].name.replace(/ \(α = [\d.]+\)/, '')}</b> — ${L2('value', 'value')} ${nn(w.v)}, ${L2('slope', 'slope')} ${nn(w.d)} ${ZI[k === 'leaky' || k === 'elu' ? (z > 0 ? 'ok' : w.d === 0 ? 'bad' : w.d < 0.3 ? 'mid' : 'ok') : zoneOf(k, z)]}</div>${w.lines.map(l => `<div class="mh-sm">${tex(l)}</div>`).join('')}</li>`; });
        if (zs.length >= 2 && zs.every(Number.isFinite)){
          const m = Math.max(...zs), e = zs.map(v => Math.exp(v - m)), S = e.reduce((a, b) => a + b, 0), p = e.map(v => v / S);
          h += `<li><div class="mh-st"><b>Softmax</b> — ${L2('subtract the largest logit, exp, add, divide:', 'periya logit-a kazhi, exp, add, divide:')}</div><div class="mh-sm">${tex(`m = \\max(${zs.map(nn).join(',\\ ')}) = ${nn(m)}`)}</div><div class="mh-sm">${tex(`z - m = (${zs.map(v => nn(v - m)).join(',\\ ')})`)}</div><div class="mh-sm">${tex(`e^{z - m} = (${e.map(f4).join(',\\ ')}),\\quad \\sum = ${f4(S)}`)}</div><div class="mh-sm">${tex(`p = (${p.map(f4).join(',\\ ')}),\\quad \\sum p = ${f4(p.reduce((a, b) => a + b, 0))}`)}</div></li>`;
        } else h += `<li><div class="mh-st">${L2('Softmax: type at least two logits, e.g. 2, 1, 0.1.', 'Softmax: kuraindhadhu rendu logits type pannunga, e.g. 2, 1, 0.1.')}</div></li>`;
        h += '</ol>';
        const zn = zoneOf('sigmoid', z);
        h += `<div class="zverdict z-${zn}">${ZI[zn]} ${L2(`Sigmoid at z = ${nn(z)}: ${ZTXT[zn][0]}.`, `z = ${nn(z)}-la sigmoid: ${ZTXT[zn][1]}.`)}</div><div class="mh-ans">σ = ${f4(sig(z))}, tanh = ${f4(Math.tanh(z))}, ReLU = ${nn(Math.max(0, z))}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Every activation at z = −2, 0, 2 (plain Python)', kind: 'Data written in the code',
    say: 'The three test values z = −2, 0, 2 are <b>written into the code</b>. Small functions compute step, sign, ReLU, Leaky ReLU and sigmoid; tanh comes from <code>math.tanh</code>. The slopes use the "from the output" rules σ(1 − σ) and 1 − tanh². Press <b>Trace step by step</b> and compare with the exam table on the slides.',
    say_tg: 'Moonu test values z = −2, 0, 2 <b>code-laye ezhudhirukku</b>. Chinna functions step, sign, ReLU, Leaky ReLU, sigmoid kandupidikkum; tanh <code>math.tanh</code>-la irundhu. Slopes "output-la irundhu" rules σ(1 − σ), 1 − tanh² use pannum. <b>Trace step by step</b> press panni slides-la irukura exam table-oda compare pannunga.',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def relu(z):
    return max(0, z)

def leaky_relu(z, a=0.01):
    return z if z > 0 else a * z

def step(z):
    return 1 if z >= 0 else 0

def sign_step(z):
    return 1 if z >= 0 else -1

for z in [-2, 0, 2]:
    s = sigmoid(z)
    t = math.tanh(z)
    print("z =", z)
    print("  step", step(z), " sign", sign_step(z), " relu", relu(z), " leaky", leaky_relu(z))
    print("  sigmoid", round(s, 4), " slope", round(s * (1 - s), 4))
    print("  tanh   ", round(t, 4), " slope", round(1 - t * t, 4))`,
    vars: [['z', 'the net input being tested', 'the loop takes −2, 0, 2', 'z'], ['s', 'sigmoid output', '1 / (1 + math.exp(-z))', 'σ(z): 0.1192, 0.5, 0.8808'], ['s * (1 - s)', 'slope of the sigmoid', 'σ(1 − σ)', '0.105, 0.25, 0.105'], ['t', 'tanh output', 'math.tanh(z)', '−0.964, 0, 0.964'], ['1 - t * t', 'slope of tanh', '1 − tanh²', '0.0707, 1, 0.0707'], ['leaky_relu(z)', 'Leaky ReLU with a = 0.01', 'z if z > 0 else a * z', '−0.02, 0, 2']],
    vars_tg: [['test pannura net input', 'loop −2, 0, 2 edukkum'], ['sigmoid output', '1 / (1 + math.exp(-z))'], ['sigmoid slope', 'σ(1 − σ)'], ['tanh output', 'math.tanh(z)'], ['tanh slope', '1 − tanh²'], ['a = 0.01-oda Leaky ReLU', 'z if z > 0 else a * z']],
    help: { problem: 'Evaluate binary step, bipolar step, ReLU, Leaky ReLU (α = 0.01), sigmoid and tanh with their slopes at z = −2, 0 and 2.',
      formulas: [[R`\sigma = \frac{1}{1+e^{-z}},\ \sigma' = \sigma(1-\sigma),\ \tanh' = 1 - \tanh^2`, L2s('the smooth ones', 'smooth functions')]],
      steps: [['z = −2: steps and ReLUs.', R`0,\ -1,\ 0,\ -0.02`], ['z = −2: sigmoid and tanh.', R`\sigma = 0.1192\ (0.1050),\ \tanh = -0.9640\ (0.0707)`], ['z = 0.', R`1,\ 1,\ 0,\ 0;\ \sigma = 0.5\ (0.25),\ \tanh = 0\ (1)`], ['z = 2.', R`1,\ 1,\ 2,\ 2;\ \sigma = 0.8808\ (0.1050),\ \tanh = 0.9640\ (0.0707)`]],
      answer: 'The printed values match the exam table: e.g. at z = 2 sigmoid 0.8808 with slope 0.105.',
      tg: { problem: 'Binary step, bipolar step, ReLU, Leaky ReLU (α = 0.01), sigmoid, tanh-a slopes-oda z = −2, 0, 2-la evaluate pannunga.',
        steps: ['z = −2: steps, ReLUs.', 'z = −2: sigmoid, tanh.', 'z = 0.', 'z = 2.'], answer: 'Print aana values exam table-oda match: e.g. z = 2-la sigmoid 0.8808, slope 0.105.' } } },

  { t: 'Your neuron: inputs, weights, bias → every activation', kind: 'Data typed by the user',
    say: 'You <b>type</b> two inputs, two weights and a bias. The program computes z = w₁x₁ + w₂x₂ + b (Topic 32) and then the output a of eight activations, plus the sigmoid and tanh slopes. Try 2, 1, 1, −0.5, 0.5 first (z = 2), then change b to −3.5 (z = −2).',
    say_tg: 'Rendu inputs, rendu weights, oru bias <b>type</b> pannunga. Program z = w₁x₁ + w₂x₂ + b (Topic 32) kandupidichu, appuram ettu activations-oda output a, sigmoid, tanh slopes kudukkum. Modhalla 2, 1, 1, −0.5, 0.5 (z = 2), appuram b-a −3.5-aa maathunga (z = −2).',
    input: '2\n1\n1\n-0.5\n0.5',
    code: `import math

x1 = float(input("x1 = "))
x2 = float(input("x2 = "))
w1 = float(input("w1 = "))
w2 = float(input("w2 = "))
b = float(input("b = "))

z = w1 * x1 + w2 * x2 + b
print("net input z =", z)

s = 1 / (1 + math.exp(-z))
t = math.tanh(z)
outputs = {
    "identity": z,
    "binary step": 1 if z >= 0 else 0,
    "bipolar step": 1 if z >= 0 else -1,
    "sigmoid": s,
    "tanh": t,
    "relu": max(0.0, z),
    "leaky relu": z if z > 0 else 0.01 * z,
    "softplus": math.log(1 + math.exp(z)),
}
for name, a in outputs.items():
    print(f"{name:13s} a = {a:.4f}")
print("sigmoid slope =", round(s * (1 - s), 4), " tanh slope =", round(1 - t * t, 4))`,
    vars: [['x1, x2', 'the inputs you typed', 'input()', '2, 1'], ['w1, w2, b', 'weights and bias you typed', 'input()', '1, −0.5, 0.5'], ['z', 'net input', 'w1·x1 + w2·x2 + b', '2 − 0.5 + 0.5 = 2'], ['outputs', 'dictionary: activation name → output a', 'one formula per entry', 'sigmoid 0.8808, relu 2, …'], ['s * (1 - s)', 'sigmoid slope', 'σ(1 − σ)', '0.105']],
    vars_tg: [['type panna inputs', 'input()'], ['type panna weights, bias', 'input()'], ['net input', 'w1·x1 + w2·x2 + b'], ['dictionary: activation peru → output a', 'ovvoru entry-kkum oru formula'], ['sigmoid slope', 'σ(1 − σ)']],
    help: { problem: 'x = (2, 1), w = (1, −0.5), b = 0.5. Find z and the outputs of all activations.',
      formulas: [[R`z = w_1x_1 + w_2x_2 + b,\quad a = f(z)`, L2s('add, then decide', 'add, appuram decide')]],
      steps: [['Net input.', R`z = 1(2) + (-0.5)(1) + 0.5 = 2`], ['Identity, steps.', R`2,\ 1,\ 1`], ['Sigmoid, tanh.', R`0.8808,\ 0.9640`], ['ReLU, Leaky, softplus.', R`2,\ 2,\ \ln(1 + 7.3891) = 2.1269`], ['Slopes.', R`\sigma' = 0.1050,\ \tanh' = 0.0707`]],
      answer: 'z = 2; identity 2, step 1, sign 1, sigmoid 0.8808, tanh 0.9640, ReLU 2, Leaky 2, softplus 2.1269.',
      tg: { problem: 'x = (2, 1), w = (1, −0.5), b = 0.5. z-um ella activations-oda outputs-um kandupidinga.',
        steps: ['Net input.', 'Identity, steps.', 'Sigmoid, tanh.', 'ReLU, Leaky, softplus.', 'Slopes.'], answer: 'z = 2; identity 2, step 1, sign 1, sigmoid 0.8808, tanh 0.9640, ReLU 2, Leaky 2, softplus 2.1269.' } } },

  { t: 'numpy: all functions, derivatives, a numerical check and the graphs', kind: 'Library: numpy + matplotlib',
    say: 'Each activation is written <b>once</b> with numpy, so it works on a whole array of z values at once (<code>np.where</code> replaces <code>if … else</code>). The program checks every derivative formula against the <b>central difference</b> (f(z + h) − f(z − h)) / 2h and then draws all functions and all derivatives side by side. Press <b>Run</b> (too many array steps to trace).',
    say_tg: 'Ovvoru activation-um numpy-la <b>oru thadava</b> ezhudhirukku, so mottha z array-kkum ore nerathula work aagum (<code>if … else</code>-ku badhila <code>np.where</code>). Program ovvoru derivative formula-vaiyum <b>central difference</b> (f(z + h) − f(z − h)) / 2h-oda check panni, appuram ella functions-um ella derivatives-um pakkam pakkama varaiyum. <b>Run</b> press pannunga (trace panna romba array steps).',
    code: `import numpy as np
import matplotlib.pyplot as plt

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

acts = {
    "sigmoid":  (sigmoid,                       lambda z: sigmoid(z) * (1 - sigmoid(z))),
    "tanh":     (np.tanh,                       lambda z: 1 - np.tanh(z) ** 2),
    "relu":     (lambda z: np.maximum(0, z),    lambda z: np.where(z > 0, 1.0, 0.0)),
    "leaky":    (lambda z: np.where(z > 0, z, 0.01 * z), lambda z: np.where(z > 0, 1.0, 0.01)),
    "elu":      (lambda z: np.where(z > 0, z, np.exp(z) - 1), lambda z: np.where(z > 0, 1.0, np.exp(z))),
    "softplus": (lambda z: np.log1p(np.exp(z)), sigmoid),
}

z3 = np.array([-2.0, 0.0, 2.0])
h = 1e-5
for name, (f, df) in acts.items():
    zc = np.array([-2.0, 0.5, 2.0])            # avoid the corner at 0 for the check
    num = (f(zc + h) - f(zc - h)) / (2 * h)    # central difference
    err = np.max(np.abs(num - df(zc)))
    print(f"{name:8s} f = {np.round(f(z3), 4)}  f' = {np.round(df(z3), 4)}  check error = {err:.1e}")

z = np.linspace(-5, 5, 401)
fig, ax = plt.subplots(1, 2, figsize=(11, 4))
for name, (f, df) in acts.items():
    ax[0].plot(z, f(z), label=name)
    ax[1].plot(z, df(z), label=name)
ax[0].set_title("activation f(z)"); ax[0].set_ylim(-1.5, 3); ax[0].legend()
ax[1].set_title("derivative f'(z)"); ax[1].set_ylim(-0.1, 1.1); ax[1].legend()
for a in ax:
    a.axhline(0, color="gray", lw=0.5); a.axvline(0, color="gray", lw=0.5); a.set_xlabel("z")
plt.show()`,
    vars: [['acts', 'dictionary: name → (function, derivative)', 'lambdas built from numpy', '6 activations'], ['z3', 'the three exam values', 'np.array([-2, 0, 2])', '−2, 0, 2'], ['num', 'numerical slope', '(f(z + h) − f(z − h)) / (2h), h = 1e-5', '≈ formula slope'], ['err', 'largest gap between numerical and formula slopes', 'np.max(np.abs(num − df(zc)))', 'about 1e-11 (formulas are right)'], ['z', '401 points from −5 to 5 for the graphs', 'np.linspace(-5, 5, 401)', 'x-axis of the plots']],
    vars_tg: [['dictionary: peru → (function, derivative)', 'numpy-la lambdas'], ['moonu exam values', 'np.array([-2, 0, 2])'], ['numerical slope', '(f(z + h) − f(z − h)) / (2h), h = 1e-5'], ['numerical, formula slopes naduvula periya gap', 'np.max(np.abs(num − df(zc)))'], ['graph-ku −5-la irundhu 5 varaikkum 401 points', 'np.linspace(-5, 5, 401)']],
    help: { problem: 'Check σ′ = σ(1 − σ) at z = 2 with a central difference, h = 0.00001.',
      formulas: [[R`f'(z) \approx \frac{f(z+h) - f(z-h)}{2h}`, L2s('central difference: error about h²', 'central difference: error kittatthatta h²')]],
      steps: [['Values either side.', R`\sigma(2.00001) = 0.88079813,\ \sigma(1.99999) = 0.88079603`], ['Difference over 2h.', R`\frac{0.0000021}{0.00002} = 0.10499`], ['Formula.', R`0.8808 \times 0.1192 = 0.10499`], ['Gap.', R`\approx 10^{-11}`]],
      answer: 'Numerical and formula slopes agree to about 1e-11 for every activation, so the derivative formulas are correct.',
      tg: { problem: 'z = 2-la σ′ = σ(1 − σ)-a central difference-aal check pannunga, h = 0.00001.',
        steps: ['Rendu pakkamum values.', '2h-aal divide panna difference.', 'Formula.', 'Gap.'], answer: 'Ovvoru activation-kkum numerical, formula slopes 1e-11 alavu match aagudhu, so derivative formulas correct.' } } },

  { t: 'Softmax with and without the max trick, and the vanishing gradient', kind: 'Library: numpy',
    say: 'First softmax on small logits: both versions agree. Then on (1000, 1001, 1002): the naive version computes e¹⁰⁰⁰ = inf and returns <b>nan</b>; the stable version subtracts the max and gives (0.09, 0.2447, 0.6652). <code>math.exp(1000)</code> even raises an <b>OverflowError</b>. Finally a table of 0.25<sup>L</sup>: the best a sigmoid chain can pass back.',
    say_tg: 'Modhalla chinna logits-la softmax: rendu version-um same. Appuram (1000, 1001, 1002)-la: naive version e¹⁰⁰⁰ = inf kandupidichu <b>nan</b> return pannum; stable version max-a kazhichu (0.09, 0.2447, 0.6652) kudukkum. <code>math.exp(1000)</code> <b>OverflowError</b>-e kudukkum. Kadaisiya 0.25<sup>L</sup> table: sigmoid chain pinnaadi anuppa mudiyura best.',
    code: `import math
import numpy as np

def softmax_naive(z):
    e = np.exp(z)
    return e / e.sum()

def softmax_stable(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

small = np.array([2.0, 1.0, 0.1])
big = np.array([1000.0, 1001.0, 1002.0])
print("small, naive :", np.round(softmax_naive(small), 4))
print("small, stable:", np.round(softmax_stable(small), 4))
with np.errstate(over="ignore", invalid="ignore"):
    print("big, naive   :", softmax_naive(big))
print("big, stable  :", np.round(softmax_stable(big), 4))
try:
    math.exp(1000)
except OverflowError as e:
    print("math.exp(1000) ->", e)

print("Vanishing gradient: best sigmoid slope 0.25 per layer")
for L in [1, 2, 3, 5, 10]:
    print(f"  {L:2d} layers: 0.25^L = {0.25 ** L:.7f}")`,
    vars: [['small', 'ordinary logits', 'given', '(2, 1, 0.1)'], ['big', 'huge logits', 'given', '(1000, 1001, 1002)'], ['np.exp(z)', 'e to every logit', 'naive: overflows to inf for 1000', 'inf / inf = nan'], ['z - np.max(z)', 'shifted logits, all ≤ 0', 'subtract 1002', '(−2, −1, 0)'], ['0.25 ** L', 'best gradient factor through L sigmoid layers', 'power', '0.0009766 for L = 5']],
    vars_tg: [['saadhaarana logits', 'kuduthadhu'], ['romba periya logits', 'kuduthadhu'], ['ovvoru logit-kkum e', 'naive: 1000-ku inf-aa overflow'], ['shift panna logits, ellam ≤ 0', '1002-a kazhi'], ['L sigmoid layers vazhiya best gradient factor', 'power']],
    help: { problem: 'Compute softmax(1000, 1001, 1002) safely, and the gradient factor after 5 sigmoid layers.',
      formulas: [[R`p_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}},\qquad g = 0.25^L`, L2s('stable softmax and vanishing gradient', 'stable softmax, vanishing gradient')]],
      steps: [['Shift by m = 1002.', R`(-2, -1, 0)`], ['Exponentials and sum.', R`(0.1353,\ 0.3679,\ 1),\ \sum = 1.5032`], ['Probabilities.', R`(0.0900,\ 0.2447,\ 0.6652)`], ['Five sigmoid layers.', R`0.25^5 = 0.0009766`]],
      answer: 'Stable softmax: (0.09, 0.2447, 0.6652); naive gives nan. 0.25⁵ = 0.0009766.',
      tg: { problem: 'softmax(1000, 1001, 1002)-a safe-aa kandupidinga; 5 sigmoid layers-ku appuram gradient factor-um.',
        steps: ['m = 1002-aal shift.', 'Exponentials, sum.', 'Probabilities.', 'Anju sigmoid layers.'], answer: 'Stable softmax: (0.09, 0.2447, 0.6652); naive nan kudukkum. 0.25⁵ = 0.0009766.' } } },

  { t: 'Real-world: which activation learns a curved boundary? (scikit-learn MLP)', kind: 'Library: scikit-learn',
    say: 'Two crescent-shaped groups of customers ("buys" / "does not buy") cannot be split by a straight line. We train the same small network (two hidden layers of 10 neurons) four times, changing only <code>activation=</code>: "identity", "logistic" (sigmoid), "tanh" and "relu". The identity network is only a linear model, so it is the weakest. Press <b>Run</b> (training takes a few seconds; exact numbers may differ slightly between library versions).',
    say_tg: 'Rendu pirai-shape customers groups ("vaanguvaanga" / "vaanga maattaanga") straight line-aal pirikka mudiyaadhu. Adhe chinna network-a (10 neurons-oda rendu hidden layers) naalu thadava train pannrom, <code>activation=</code> mattum maathi: "identity", "logistic" (sigmoid), "tanh", "relu". Identity network oru linear model mattum dhaan, so adhu dhaan weak. <b>Run</b> press pannunga (training konjam seconds edukkum; library version-ku version numbers konjam maaralaam).',
    code: `import warnings
warnings.filterwarnings("ignore")
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

X, y = make_moons(n_samples=300, noise=0.2, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)

for act in ["identity", "logistic", "tanh", "relu"]:
    m = MLPClassifier(hidden_layer_sizes=(10, 10), activation=act,
                      max_iter=2000, random_state=1)
    m.fit(Xtr, ytr)
    print(f"{act:9s} test accuracy = {m.score(Xte, yte):.3f}  iterations = {m.n_iter_}")`,
    vars: [['X, y', '300 points in two crescents, labels 0/1', 'make_moons(noise=0.2)', '210 train, 90 test'], ['act', 'the hidden-layer activation being tried', 'loop over 4 names', 'identity, logistic, tanh, relu'], ['m', 'the neural network', 'MLPClassifier(hidden_layer_sizes=(10, 10))', 'same except activation'], ['m.score', 'fraction of test points classified correctly', 'accuracy', 'identity about 0.83, relu about 0.94'], ['m.n_iter_', 'training passes needed', 'set by fit()', 'sigmoid needs the most']],
    vars_tg: [['rendu pirai-la 300 points, labels 0/1', 'make_moons(noise=0.2)'], ['try pannura hidden-layer activation', '4 peyargal mela loop'], ['neural network', 'MLPClassifier(hidden_layer_sizes=(10, 10))'], ['correct-aa classify aana test points pangu', 'accuracy'], ['venum aana training passes', 'fit() set pannum']],
    help: { problem: 'Why does activation="identity" give the lowest accuracy, and which activation is best here?',
      formulas: [[R`W_3(W_2(W_1x)) = Wx`, L2s('identity layers collapse to one linear map', 'identity layers oru linear map-aa surungum')]],
      steps: [['Identity: the whole MLP is one linear boundary.', R`\text{accuracy} \approx 0.833`], ['Sigmoid (logistic): curved, but slow (saturation).', R`\approx 0.867,\ \text{most iterations}`], ['Tanh: curved, faster than sigmoid.', R`\approx 0.867`], ['ReLU: curved and easy to train.', R`\approx 0.944`]],
      answer: 'Identity ≈ 0.83 (a straight line cannot follow the moons); ReLU ≈ 0.94 is best. Non-linear activations are what make the network powerful.',
      tg: { problem: 'activation="identity" yen kammi accuracy kudukkudhu, inga endha activation best?',
        steps: ['Identity: mottha MLP oru linear boundary.', 'Sigmoid (logistic): valaiyum, aana slow (saturation).', 'Tanh: valaiyum, sigmoid-a vida fast.', 'ReLU: valaiyum, train panna easy.'], answer: 'Identity ≈ 0.83 (straight line moons-a follow panna mudiyaadhu); ReLU ≈ 0.94 best. Non-linear activations dhaan network-ku power kudukkudhu.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
print(round(1 / (1 + math.exp(0)), 2))`, opts: ['0.5', '1.0', '0.0'], ans: '0.5',
    why: 'math.exp(0) = 1, so 1 / (1 + 1) = 0.5: the sigmoid at z = 0.',
    why_tg: 'math.exp(0) = 1, so 1 / (1 + 1) = 0.5: z = 0-la sigmoid.' },
  { lv: 'b', code: `print([max(0, z) for z in [-3, 0, 2.5]])`, opts: ['[0, 0, 2.5]', '[-3, 0, 2.5]', '[3, 0, 2.5]'], ans: '[0, 0, 2.5]',
    why: 'ReLU keeps 2.5, and turns −3 into 0. max(0, 0) is 0. The 0 from max(0, −3) is the int 0.',
    why_tg: 'ReLU 2.5-a vechukkum, −3-a 0 aakkum. max(0, 0) = 0. max(0, −3)-la vara 0 int 0.' },
  { lv: 'a', code: `import numpy as np
print(np.sign(np.array([-2, 0, 3])))`, opts: ['[-1  0  1]', '[-1  1  1]', '[0 0 1]'], ans: '[-1  0  1]',
    why: 'np.sign gives −1, 0, +1. Careful: at z = 0 it gives 0, while our bipolar step uses +1 for z ≥ 0. numpy prints integer arrays with two spaces here because of the minus sign.',
    why_tg: 'np.sign −1, 0, +1 kudukkum. Gavanam: z = 0-la adhu 0 kudukkum, namma bipolar step z ≥ 0-ku +1. Minus sign-aala numpy inga rendu space-oda print pannum.' },
  { lv: 'b', code: `print(0.25 ** 3)`, opts: ['0.015625', '0.75', '0.0625'], ans: '0.015625',
    why: 'Three sigmoid layers at their best slope: 0.25 × 0.25 × 0.25 = 0.015625. Already only 1.6 % of the signal.',
    why_tg: 'Best slope-la moonu sigmoid layers: 0.25 × 0.25 × 0.25 = 0.015625. Ippove signal-la 1.6 % dhaan.' },
  { lv: 'a', code: `import math
z = [1, 1]
e = [math.exp(v - max(z)) for v in z]
print([x / sum(e) for x in e])`, opts: ['[0.5, 0.5]', '[1.0, 1.0]', '[0.7311, 0.7311]'], ans: '[0.5, 0.5]',
    why: 'Equal logits give equal shares: after the shift both are e⁰ = 1, the sum is 2, so each p = 0.5.',
    why_tg: 'Samamaana logits samamaana shares kudukkum: shift-ku appuram rendum e⁰ = 1, sum 2, so ovvoru p = 0.5.' },
];

const NUMERIC = [
  { lv: 'b', q: `Find the sigmoid output ${T(R`\sigma(1)`)}. Use ${T(R`e^{-1} = 0.3679`)}. Give 4 decimals.`, ans: 0.7311, tol: 0.0005, unit: '', hint: '1 ÷ (1 + 0.3679).',
    trap: v => Math.abs(v - 0.2689) < 0.001 ? 'That is σ(−1) = 1 − σ(1). You used e^(+1) in the denominator; the sigmoid has e^(−z).' : '',
    steps: [['Denominator.', R`1 + e^{-1} = 1.3679`], ['Divide.', R`\sigma(1) = \frac{1}{1.3679} = 0.7311`]], answer: 'σ(1) = 0.7311',
    tg: { q: `Sigmoid output ${T(R`\sigma(1)`)} kandupidinga. ${T(R`e^{-1} = 0.3679`)} use pannunga. 4 decimals.`, hint: '1 ÷ (1 + 0.3679).', steps: ['Denominator.', 'Divide.'], answer: 'σ(1) = 0.7311', trap: 'Adhu σ(−1) = 1 − σ(1). Denominator-la e^(+1) use pannirukeenga; sigmoid-la e^(−z).' } },
  { lv: 'b', q: 'A sigmoid neuron outputs σ(z) = 0.9. What is its slope σ′(z)?', ans: 0.09, tol: 0.0005, unit: '', hint: 'σ′ = σ(1 − σ).',
    trap: v => Math.abs(v - 0.19) < 0.001 ? 'That is 1 − 0.9² (the tanh rule). For sigmoid use σ(1 − σ).' : Math.abs(v - 0.1) < 0.001 ? 'That is only 1 − σ. Multiply by σ = 0.9 as well.' : '',
    steps: [['One minus σ.', R`1 - 0.9 = 0.1`], ['Multiply.', R`0.9 \times 0.1 = 0.09`]], answer: 'σ′ = 0.09',
    tg: { q: 'Oru sigmoid neuron σ(z) = 0.9 output kudukkudhu. Adhoda slope σ′(z) enna?', hint: 'σ′ = σ(1 − σ).', steps: ['Onnu minus σ.', 'Multiply.'], answer: 'σ′ = 0.09', trap: 'Adhu 1 − 0.9² (tanh rule). Sigmoid-ku σ(1 − σ). (0.1-na: σ = 0.9-aalum multiply pannunga.)' } },
  { lv: 'b', q: 'A tanh neuron outputs tanh(z) = 0.6. What is tanh′(z)?', ans: 0.64, tol: 0.0005, unit: '', hint: 'tanh′ = 1 − tanh².',
    trap: v => Math.abs(v - 0.24) < 0.001 ? 'That is 0.6 × 0.4, the sigmoid rule. For tanh use 1 − tanh².' : Math.abs(v - 0.4) < 0.001 ? 'You forgot to square: 1 − 0.6² = 1 − 0.36.' : '',
    steps: [['Square.', R`0.6^2 = 0.36`], ['Subtract from 1.', R`1 - 0.36 = 0.64`]], answer: "tanh′ = 0.64",
    tg: { q: 'Oru tanh neuron tanh(z) = 0.6 output kudukkudhu. tanh′(z) enna?', hint: 'tanh′ = 1 − tanh².', steps: ['Square.', '1-la irundhu kazhi.'], answer: 'tanh′ = 0.64', trap: 'Adhu 0.6 × 0.4, sigmoid rule. Tanh-ku 1 − tanh². (0.4-na square marandhuteenga.)' } },
  { lv: 'b', q: 'Leaky ReLU with α = 0.1. Find f(−3).', ans: -0.3, tol: 0.0005, unit: '', hint: 'For z ≤ 0, f(z) = αz.',
    trap: v => Math.abs(v) < 1e-9 ? 'That is the plain ReLU. Leaky ReLU keeps a small part: αz.' : Math.abs(v + 0.03) < 1e-6 ? 'You used α = 0.01; this question has α = 0.1.' : '',
    steps: [['z ≤ 0, so use the left formula.', R`f(z) = \alpha z`], ['Multiply.', R`0.1 \times (-3) = -0.3`]], answer: 'f(−3) = −0.3',
    tg: { q: 'α = 0.1 Leaky ReLU. f(−3) kandupidinga.', hint: 'z ≤ 0-ku f(z) = αz.', steps: ['z ≤ 0, so left formula.', 'Multiply.'], answer: 'f(−3) = −0.3', trap: 'Adhu plain ReLU. Leaky ReLU chinna part-a vechukkum: αz. (−0.03-na α = 0.01 use pannirukeenga; inga α = 0.1.)' } },
  { lv: 'a', q: `Logits ${T('z = (3,\\ 1,\\ 0)')}. Find the softmax probability of the first class. Use ${T(R`e^{-2} = 0.1353,\ e^{-3} = 0.0498`)}.`, ans: 0.8438, tol: 0.0005, unit: '', hint: 'Subtract the max 3: (0, −2, −3). Then 1 ÷ (1 + 0.1353 + 0.0498).',
    trap: v => Math.abs(v - 0.75) < 0.001 ? 'You divided 3 by the sum of the logits (4). Softmax uses exponentials.' : '',
    steps: [['Shift by the max.', R`z - 3 = (0,\ -2,\ -3)`], ['Exponentials.', R`(1,\ 0.1353,\ 0.0498)`], ['Sum.', R`1.1851`], ['First probability.', R`1 / 1.1851 = 0.8438`]], answer: 'p₁ = 0.8438',
    tg: { q: `Logits ${T('z = (3,\\ 1,\\ 0)')}. Modhal class-oda softmax probability kandupidinga. ${T(R`e^{-2} = 0.1353,\ e^{-3} = 0.0498`)} use pannunga.`, hint: 'Max 3-a kazhi: (0, −2, −3). Appuram 1 ÷ (1 + 0.1353 + 0.0498).', steps: ['Max-aal shift.', 'Exponentials.', 'Sum.', 'Modhal probability.'], answer: 'p₁ = 0.8438', trap: '3-a logits sum (4)-aal divide pannirukeenga. Softmax exponentials use pannum.' } },
  { lv: 'a', q: 'A network has 6 sigmoid layers, each working at its best slope. By what factor (at most) is the gradient multiplied on its way back to the first layer?', ans: 0.000244140625, tol: 0.000002, unit: '', hint: '0.25 per layer: 0.25⁶.',
    trap: v => Math.abs(v - 1.5) < 0.01 ? 'You added 0.25 six times. The slopes multiply (chain rule).' : Math.abs(v - 0.0009765625) < 1e-6 ? 'That is 0.25⁵ (5 layers). This question has 6.' : '',
    steps: [['Best sigmoid slope.', R`\sigma'(0) = 0.25`], ['Chain rule multiplies one per layer.', R`0.25^6`], ['Compute.', R`0.25^6 = 0.000244`]], answer: '0.25⁶ = 0.000244 (about 1/4096)',
    tg: { q: 'Oru network-la 6 sigmoid layers, ovvonnum adhoda best slope-la. Modhal layer-ku pinnaadi pogum bodhu gradient (adhigapatcham) endha factor-aal multiply aagum?', hint: 'Layer-ku 0.25: 0.25⁶.', steps: ['Best sigmoid slope.', 'Chain rule layer-ku onnu multiply pannum.', 'Compute.'], answer: '0.25⁶ = 0.000244 (kittatthatta 1/4096)', trap: '0.25-a 6 thadava add pannirukeenga. Slopes multiply aagum (chain rule). (0.000977-na adhu 5 layers.)' } },
];

const FILL = [
  { lv: 'b', t: 'Sigmoid and its slope at z = −1', q: 'Find σ(−1) and σ′(−1). Use e¹ = 2.7183.',
    steps: [{ l: 'e^(−z) for z = −1:', pre: R`e^{1} =`, ans: 2.7183, tol: 0.0005, hint: 'Minus times minus: e^(+1).' },
      { l: 'Denominator:', pre: R`1 + 2.7183 =`, ans: 3.7183, tol: 0.0005, hint: 'Add 1.' },
      { l: 'Sigmoid:', pre: R`\sigma(-1) = \tfrac{1}{3.7183} =`, ans: 0.2689, tol: 0.0005, hint: '1 ÷ 3.7183.' },
      { l: 'One minus sigma:', pre: R`1 - 0.2689 =`, ans: 0.7311, tol: 0.0005, hint: 'Also equals σ(+1).' },
      { l: 'Slope:', pre: R`\sigma'(-1) = 0.2689 \times 0.7311 =`, ans: 0.1966, tol: 0.0005, hint: 'σ(1 − σ).' }],
    answer: 'σ(−1) = 0.2689, σ′(−1) = 0.1966.',
    tg: { t: 'z = −1-la sigmoid, adhoda slope', q: 'σ(−1), σ′(−1) kandupidinga. e¹ = 2.7183 use pannunga.',
      steps: ['z = −1-ku e^(−z):', 'Denominator:', 'Sigmoid:', 'Onnu minus sigma:', 'Slope:'],
      hints: ['Minus × minus: e^(+1).', '1 add pannunga.', '1 ÷ 3.7183.', 'σ(+1)-kkum samam.', 'σ(1 − σ).'], answer: 'σ(−1) = 0.2689, σ′(−1) = 0.1966.' } },
  { lv: 'a', t: 'Stable softmax of large logits', q: 'Compute softmax(1000, 1001, 1002) with the max-subtraction trick. Use e⁻¹ = 0.3679, e⁻² = 0.1353.',
    steps: [{ l: 'Largest logit m:', pre: R`m =`, ans: 1002, tol: 0, hint: 'The biggest of the three.' },
      { l: 'Shifted first logit:', pre: R`1000 - 1002 =`, ans: -2, tol: 0, hint: 'z − m.' },
      { l: 'Sum of exponentials:', pre: R`e^{-2} + e^{-1} + e^{0} =`, ans: 1.5032, tol: 0.0005, hint: '0.1353 + 0.3679 + 1.' },
      { l: 'Probability of the last class:', pre: R`p_3 = \tfrac{1}{1.5032} =`, ans: 0.6652, tol: 0.0005, hint: 'e⁰ = 1 on top.' },
      { l: 'Probability of the first class:', pre: R`p_1 = \tfrac{0.1353}{1.5032} =`, ans: 0.09, tol: 0.0005, hint: 'Divide e⁻² by the sum.' }],
    answer: 'p = (0.0900, 0.2447, 0.6652): the same as softmax(1, 2, 3), with no overflow.',
    tg: { t: 'Periya logits-oda stable softmax', q: 'Max-subtraction trick-aal softmax(1000, 1001, 1002) kandupidinga. e⁻¹ = 0.3679, e⁻² = 0.1353 use pannunga.',
      steps: ['Periya logit m:', 'Shift panna modhal logit:', 'Exponentials sum:', 'Kadaisi class probability:', 'Modhal class probability:'],
      hints: ['Moonu-la periyadhu.', 'z − m.', '0.1353 + 0.3679 + 1.', 'Mela e⁰ = 1.', 'e⁻²-a sum-aal divide.'], answer: 'p = (0.0900, 0.2447, 0.6652): softmax(1, 2, 3)-kkum adhe, overflow illa.' } },
  { lv: 'a', t: 'Two linear layers collapse into one', q: 'W₁ = [[1, 2], [3, −1]], W₂ = [[2, 0], [1, 1]], x = (1, 1), identity activation. Show that W₂(W₁x) = (W₂W₁)x.',
    steps: [{ l: 'First entry of h = W₁x:', pre: R`h_1 = 1(1) + 2(1) =`, ans: 3, tol: 0, hint: 'Row 1 of W₁ times x.' },
      { l: 'Second entry of h:', pre: R`h_2 = 3(1) + (-1)(1) =`, ans: 2, tol: 0, hint: 'Row 2 of W₁ times x.' },
      { l: 'Second output y₂ = (W₂h)₂:', pre: R`y_2 = 1(3) + 1(2) =`, ans: 5, tol: 0, hint: 'Row 2 of W₂ times h.' },
      { l: 'Entry (1, 2) of W₂W₁:', pre: R`(W_2W_1)_{12} = 2(2) + 0(-1) =`, ans: 4, tol: 0, hint: 'Row 1 of W₂ · column 2 of W₁.' },
      { l: 'First output with the single matrix [[2, 4], [4, 1]]:', pre: R`y_1 = 2(1) + 4(1) =`, ans: 6, tol: 0, hint: 'Must equal 2 × 3 = 6 from the two-layer way.' }],
    answer: 'Both ways give y = (6, 5): two identity layers equal one layer with W = W₂W₁ = [[2, 4], [4, 1]].',
    tg: { t: 'Rendu linear layers onnaa surungum', q: 'W₁ = [[1, 2], [3, −1]], W₂ = [[2, 0], [1, 1]], x = (1, 1), identity activation. W₂(W₁x) = (W₂W₁)x nu kaattunga.',
      steps: ['h = W₁x-oda modhal entry:', 'h-oda rendaavadhu entry:', 'Rendaavadhu output y₂ = (W₂h)₂:', 'W₂W₁-oda (1, 2) entry:', 'Single matrix [[2, 4], [4, 1]]-oda modhal output:'],
      hints: ['W₁ row 1 × x.', 'W₁ row 2 × x.', 'W₂ row 2 × h.', 'W₂ row 1 · W₁ column 2.', 'Rendu-layer vazhi 2 × 3 = 6-kku samamaa irukkanum.'], answer: 'Rendu vazhiyum y = (6, 5): rendu identity layers = W = W₂W₁ = [[2, 4], [4, 1]] oru layer.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_TAIL = `
zs = [-2.0, 0.0, 2.0]
for name in ["sigmoid", "tanh", "relu", "leaky", "softplus"]:
    vals = [round(activate(name, z), 4) for z in zs]
    slopes = [round(derivative(name, z), 4) for z in zs]
    print(name, vals, slopes)
print("check error:", grad_check(["sigmoid", "tanh", "relu", "leaky", "softplus"], [-2.0, -0.5, 0.7, 2.0]))
for task in ["hidden", "binary", "multiclass", "regression"]:
    print(task, "->", choose(task))`;
const TRYIT = [
  { label: 'Basic', title: 'Sigmoid and its slope', story: 'The loan neuron of the bank needs a probability and, for training, the slope of that probability.',
    task: 'Complete <code>sigmoid(z)</code> = 1 / (1 + e<sup>−z</sup>) and <code>sigmoid_grad(z)</code> = σ(z)(1 − σ(z)). The program prints σ(2) and σ′(2). The checks call them with other z too.',
    starter: `import math

def sigmoid(z):
    # 1 / (1 + e^(-z))
    return 0

def sigmoid_grad(z):
    # use the output: s * (1 - s)
    return 0

print(round(sigmoid(2), 4), round(sigmoid_grad(2), 4))`, input: '',
    tests: [['σ(0) = 0.5', 'abs(sigmoid(0) - 0.5) < 1e-9'], ['σ(−2) = 0.1192 and σ(2) + σ(−2) = 1', 'abs(sigmoid(-2) - 0.119203) < 1e-5 and abs(sigmoid(2) + sigmoid(-2) - 1) < 1e-9'], ['σ′(0) = 0.25 (the maximum)', 'abs(sigmoid_grad(0) - 0.25) < 1e-9'], ['σ′(4) = 0.0177', 'abs(sigmoid_grad(4) - 0.017663) < 1e-5'], ['prints 0.8808 0.105', /0\.8808 0\.105/]],
    hint: 'return 1 / (1 + math.exp(-z)); then s = sigmoid(z); return s * (1 - s)',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    s = sigmoid(z)
    return s * (1 - s)

print(round(sigmoid(2), 4), round(sigmoid_grad(2), 4))`,
    tg: { story: 'Bank loan neuron-ku oru probability venum, training-ku andha probability-oda slope-um venum.', task: '<code>sigmoid(z)</code> = 1 / (1 + e<sup>−z</sup>), <code>sigmoid_grad(z)</code> = σ(z)(1 − σ(z)) complete pannunga. Program σ(2), σ′(2) print pannum. Checks vera z-oda-um call pannum.', plan: 'math.exp(-z) → 1 + adhu → 1 ÷ adhu. Slope: modhalla s = sigmoid(z), appuram s * (1 - s).', hint: 'return 1 / (1 + math.exp(-z)); appuram s = sigmoid(z); return s * (1 - s)' } },

  { label: 'Basic', title: 'Step, sign, ReLU and Leaky ReLU', story: 'Four simple activations, each one an if/else.',
    task: 'Complete <code>step(z)</code> (1 if z ≥ 0 else 0), <code>sign_step(z)</code> (+1 if z ≥ 0 else −1), <code>relu(z)</code> (max(0, z)) and <code>leaky_relu(z, a=0.01)</code> (z if z &gt; 0 else a·z).',
    starter: `def step(z):
    return 0

def sign_step(z):
    return 0

def relu(z):
    return 0

def leaky_relu(z, a=0.01):
    return 0

print([step(-2), sign_step(-2), relu(-2), leaky_relu(-2)])`, input: '',
    tests: [['step: step(0) = 1, step(−1) = 0, step(5) = 1', 'step(0) == 1 and step(-1) == 0 and step(5) == 1'], ['sign: −1 below 0, +1 at and above 0', 'sign_step(-2) == -1 and sign_step(0) == 1 and sign_step(3) == 1'], ['relu: relu(2.5) = 2.5, relu(−3) = 0', 'relu(2.5) == 2.5 and relu(-3) == 0'], ['leaky: −0.02 at −2, 3 at 3, a = 0.1 gives −0.5 at −5', 'abs(leaky_relu(-2) + 0.02) < 1e-9 and leaky_relu(3) == 3 and abs(leaky_relu(-5, 0.1) + 0.5) < 1e-9'], ['prints [0, -1, 0, -0.02]', /\[0, -1, 0(\.0)?, -0\.02\]/]],
    hint: 'return 1 if z >= 0 else 0 · return 1 if z >= 0 else -1 · return max(0, z) · return z if z > 0 else a * z',
    sol: `def step(z):
    return 1 if z >= 0 else 0

def sign_step(z):
    return 1 if z >= 0 else -1

def relu(z):
    return max(0, z)

def leaky_relu(z, a=0.01):
    return z if z > 0 else a * z

print([step(-2), sign_step(-2), relu(-2), leaky_relu(-2)])`,
    tg: { story: 'Naalu simple activations, ovvonnum oru if/else.', task: '<code>step(z)</code> (z ≥ 0-na 1, illaatti 0), <code>sign_step(z)</code> (z ≥ 0-na +1, illaatti −1), <code>relu(z)</code> (max(0, z)), <code>leaky_relu(z, a=0.01)</code> (z &gt; 0-na z, illaatti a·z) complete pannunga.', plan: 'Ovvonnukkum oru line: Python-oda "x if condition else y" use pannunga.', hint: 'return 1 if z >= 0 else 0 · return 1 if z >= 0 else -1 · return max(0, z) · return z if z > 0 else a * z' } },

  { label: 'Basic', title: 'Tanh from the sigmoid', story: 'Your calculator has only eˣ. Build tanh from the sigmoid identity and check it against math.tanh.',
    task: 'Complete <code>tanh_from_sigmoid(z)</code> = 2σ(2z) − 1 (the function <code>sigmoid</code> is given) and <code>tanh_grad(z)</code> = 1 − tanh²(z). Do not call <code>math.tanh</code> inside them.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def tanh_from_sigmoid(z):
    # 2 * sigmoid(2z) - 1
    return z

def tanh_grad(z):
    # 1 - tanh^2, using tanh_from_sigmoid
    return 1

print(round(tanh_from_sigmoid(1), 4), round(tanh_grad(1), 4))`, input: '',
    tests: [['tanh(1) = 0.7616', 'abs(tanh_from_sigmoid(1) - math.tanh(1)) < 1e-9'], ['matches math.tanh at −2, 0.3, 3', 'all(abs(tanh_from_sigmoid(v) - math.tanh(v)) < 1e-9 for v in [-2, 0.3, 3])'], ['tanh′(2) = 0.0707 and tanh′(0) = 1', 'abs(tanh_grad(2) - 0.070651) < 1e-5 and abs(tanh_grad(0) - 1) < 1e-9'], ['prints 0.7616 0.42', /0\.7616 0\.42/]],
    hint: 'return 2 * sigmoid(2 * z) - 1; then t = tanh_from_sigmoid(z); return 1 - t * t',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def tanh_from_sigmoid(z):
    return 2 * sigmoid(2 * z) - 1

def tanh_grad(z):
    t = tanh_from_sigmoid(z)
    return 1 - t * t

print(round(tanh_from_sigmoid(1), 4), round(tanh_grad(1), 4))`,
    tg: { story: 'Unga calculator-la eˣ mattum dhaan irukku. Sigmoid identity-la irundhu tanh build panni math.tanh-oda check pannunga.', task: '<code>tanh_from_sigmoid(z)</code> = 2σ(2z) − 1 (<code>sigmoid</code> kuduthirukku), <code>tanh_grad(z)</code> = 1 − tanh²(z) complete pannunga. Avangalukkulla <code>math.tanh</code> call pannaadheenga.', plan: 'sigmoid(2 * z) → 2 × adhu → − 1. Slope: t = tanh_from_sigmoid(z), 1 − t * t.', hint: 'return 2 * sigmoid(2 * z) - 1; appuram t = tanh_from_sigmoid(z); return 1 - t * t' } },

  { label: 'Challenge', title: 'A softmax that never overflows', story: 'A crop-disease app gives scores for 3 diseases. Sometimes the scores are huge (like 1000) and the naive softmax crashes.',
    task: 'Complete <code>softmax(z)</code> for a list of numbers: subtract the largest value, take <code>math.exp</code>, divide by the sum. Return a list. It must work for (1000, 1001, 1002).',
    starter: `import math

def softmax(z):
    # m = max(z); e = [exp(v - m)]; return [x / sum(e)]
    return z

print([round(p, 4) for p in softmax([2.0, 1.0, 0.1])])`, input: '',
    tests: [['softmax([2, 1, 0.1]) = [0.659, 0.2424, 0.0986]', 'isinstance(softmax([2.0, 1.0, 0.1]), list) and all(abs(a - b) < 1e-4 for a, b in zip(softmax([2.0, 1.0, 0.1]), [0.659, 0.2424, 0.0986]))'], ['large logits work: [1000, 1001, 1002] → [0.09, 0.2447, 0.6652]', 'all(abs(a - b) < 1e-4 for a, b in zip(softmax([1000.0, 1001.0, 1002.0]), [0.09, 0.2447, 0.6652]))'], ['outputs add up to 1 for 4 classes', 'abs(sum(softmax([5.0, -3.0, 0.0, 2.0])) - 1) < 1e-9 and len(softmax([5.0, -3.0, 0.0, 2.0])) == 4'], ['equal logits give equal shares', 'all(abs(p - 0.25) < 1e-9 for p in softmax([7.0, 7.0, 7.0, 7.0]))'], ['prints [0.659, 0.2424, 0.0986]', /\[0\.659, 0\.2424, 0\.0986\]/]],
    hint: 'm = max(z); e = [math.exp(v - m) for v in z]; s = sum(e); return [x / s for x in e]',
    sol: `import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    s = sum(e)
    return [x / s for x in e]

print([round(p, 4) for p in softmax([2.0, 1.0, 0.1])])`,
    tg: { story: 'Oru payir-noi app 3 noigalukku scores kudukkudhu. Sila nerams scores romba periyadhu (1000 maadhiri), naive softmax crash aagudhu.', task: 'Numbers list-ku <code>softmax(z)</code> complete pannunga: periya value-a kazhichu, <code>math.exp</code> eduthu, sum-aal divide. List return pannunga. (1000, 1001, 1002)-kkum work aaganum.', plan: '(1) m = max(z). (2) Ovvoru v-kkum math.exp(v - m). (3) s = sum. (4) Ovvonnaiyum s-aal divide panni list return.', hint: 'm = max(z); e = [math.exp(v - m) for v in z]; s = sum(e); return [x / s for x in e]' } },

  { label: 'Challenge', title: 'Check a derivative numerically', story: 'Before trusting a derivative formula in backpropagation, programmers compare it with a numerical slope ("gradient checking").',
    task: 'Complete <code>num_grad(f, z, h=1e-5)</code> = (f(z + h) − f(z − h)) / (2h) and <code>max_error(f, df, zs)</code> = the largest |num_grad(f, z) − df(z)| over the list zs.',
    starter: `import math

def num_grad(f, z, h=1e-5):
    # central difference
    return 0

def max_error(f, df, zs):
    # largest absolute gap between num_grad and df over zs
    return 1

sig = lambda z: 1 / (1 + math.exp(-z))
dsig = lambda z: sig(z) * (1 - sig(z))
print(round(num_grad(sig, 2), 4), max_error(sig, dsig, [-2, 0, 2]) < 1e-8)`, input: '',
    tests: [['num_grad of z² at 3 is 6', 'abs(num_grad(lambda t: t * t, 3) - 6) < 1e-6'], ['num_grad of tanh at 0 is 1', 'abs(num_grad(math.tanh, 0) - 1) < 1e-8'], ['correct σ′ gives a tiny error', 'max_error(sig, dsig, [-3, -1, 0.5, 2]) < 1e-8'], ['a wrong derivative (σ itself) gives a big error', 'max_error(sig, sig, [-3, -1, 0.5, 2]) > 0.1'], ['prints 0.105 True', /0\.105 True/]],
    hint: 'return (f(z + h) - f(z - h)) / (2 * h); max_error: return max(abs(num_grad(f, z) - df(z)) for z in zs)',
    sol: `import math

def num_grad(f, z, h=1e-5):
    return (f(z + h) - f(z - h)) / (2 * h)

def max_error(f, df, zs):
    return max(abs(num_grad(f, z) - df(z)) for z in zs)

sig = lambda z: 1 / (1 + math.exp(-z))
dsig = lambda z: sig(z) * (1 - sig(z))
print(round(num_grad(sig, 2), 4), max_error(sig, dsig, [-2, 0, 2]) < 1e-8)`,
    tg: { story: 'Backpropagation-la oru derivative formula-va nambura munnaadi, programmers adha numerical slope-oda compare pannuvaanga ("gradient checking").', task: '<code>num_grad(f, z, h=1e-5)</code> = (f(z + h) − f(z − h)) / (2h), <code>max_error(f, df, zs)</code> = zs list mela periya |num_grad(f, z) − df(z)| complete pannunga.', plan: 'num_grad: rendu pakkam f values, difference, 2h-aal divide. max_error: ovvoru z-kkum gap kandupidichu max.', hint: 'return (f(z + h) - f(z - h)) / (2 * h); max_error: return max(abs(num_grad(f, z) - df(z)) for z in zs)' } },

  { label: 'Real-world', title: 'How deep before the gradient vanishes?', story: 'An engineer at a Bengaluru start-up wants to stack many sigmoid layers. You must show her how fast the gradient dies, and that ReLU does not have this problem.',
    task: 'Complete <code>grad_through(L, slope)</code> = the product of the same slope over L layers (use a loop), and <code>layers_until(slope, limit)</code> = the smallest L with grad_through(L, slope) &lt; limit (return None if the slope is ≥ 1, because it never shrinks).',
    starter: `def grad_through(L, slope):
    # multiply slope by itself L times (start from 1.0)
    return 1.0

def layers_until(slope, limit):
    # smallest L with grad_through(L, slope) < limit; None if slope >= 1
    return 0

print(grad_through(5, 0.25))
print(layers_until(0.25, 0.001), layers_until(1.0, 0.001))`, input: '',
    tests: [['grad_through(5, 0.25) = 0.25⁵', 'abs(grad_through(5, 0.25) - 0.0009765625) < 1e-12'], ['grad_through(0, 0.3) = 1 and grad_through(3, 0.5) = 0.125', 'grad_through(0, 0.3) == 1 and abs(grad_through(3, 0.5) - 0.125) < 1e-12'], ['sigmoid: 5 layers to drop below 0.001, 4 below 0.01', 'layers_until(0.25, 0.001) == 5 and layers_until(0.25, 0.01) == 4'], ['ReLU slope 1 never vanishes: None', 'layers_until(1.0, 0.001) is None'], ['prints 0.0009765625 and 5 None', /0\.0009765625[\s\S]*5 None/]],
    hint: 'g = 1.0; for _ in range(L): g = g * slope. layers_until: if slope >= 1: return None; L = 0; while grad_through(L, slope) >= limit: L += 1; return L',
    sol: `def grad_through(L, slope):
    g = 1.0
    for _ in range(L):
        g = g * slope
    return g

def layers_until(slope, limit):
    if slope >= 1:
        return None
    L = 0
    while grad_through(L, slope) >= limit:
        L += 1
    return L

print(grad_through(5, 0.25))
print(layers_until(0.25, 0.001), layers_until(1.0, 0.001))`,
    tg: { story: 'Bengaluru start-up-la oru engineer pala sigmoid layers adukka ninaikkuraanga. Gradient evlo vegama saagudhu, ReLU-ku indha problem illa nu avangalukku kaattanum.', task: '<code>grad_through(L, slope)</code> = L layers mela adhe slope-oda product (loop use pannunga), <code>layers_until(slope, limit)</code> = grad_through(L, slope) &lt; limit aagura chinna L (slope ≥ 1-na None, yenna adhu surungave surungaadhu) complete pannunga.', plan: '(1) g = 1.0, L thadava slope-aal multiply. (2) slope ≥ 1-na None. (3) L = 0-la start, product limit-ku keezha pogura varaikkum L += 1.', hint: 'g = 1.0; for _ in range(L): g = g * slope. layers_until: slope >= 1-na None; L = 0; while grad_through(L, slope) >= limit: L += 1; return L' } },

  { label: 'Project', title: 'An activation toolkit with gradient checking', story: 'Put the whole topic together into one small library, like the activation module of a real deep-learning framework: every activation and its derivative by name, a numerical check of all derivatives, and a helper that picks the right activation for a layer.',
    task: 'Complete <code>ACTS</code> (a dict: name → (f, df) for "sigmoid", "tanh", "relu", "leaky" (α = 0.01) and "softplus"), <code>activate(name, z)</code>, <code>derivative(name, z)</code>, <code>grad_check(names, zs)</code> (largest |central difference − derivative| over all names and zs, h = 1e-5) and <code>choose(task)</code>: "hidden" → "relu", "binary" → "sigmoid", "multiclass" → "softmax", "regression" → "linear". The program prints a table, the check error and the choices.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

ACTS = {
    # "sigmoid": (sigmoid, lambda z: ...),
}

def activate(name, z):
    return 0.0

def derivative(name, z):
    return 0.0

def grad_check(names, zs, h=1e-5):
    return 1.0

def choose(task):
    return ""
${PROJ_TAIL}`,
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

ACTS = {
    "sigmoid":  (sigmoid, lambda z: sigmoid(z) * (1 - sigmoid(z))),
    "tanh":     (math.tanh, lambda z: 1 - math.tanh(z) ** 2),
    "relu":     (lambda z: max(0.0, z), lambda z: 1.0 if z > 0 else 0.0),
    "leaky":    (lambda z: z if z > 0 else 0.01 * z, lambda z: 1.0 if z > 0 else 0.01),
    "softplus": (lambda z: math.log(1 + math.exp(z)), sigmoid),
}

def activate(name, z):
    return ACTS[name][0](z)

def derivative(name, z):
    return ACTS[name][1](z)

def grad_check(names, zs, h=1e-5):
    worst = 0.0
    for name in names:
        f, df = ACTS[name]
        for z in zs:
            num = (f(z + h) - f(z - h)) / (2 * h)
            worst = max(worst, abs(num - df(z)))
    return worst

def choose(task):
    table = {"hidden": "relu", "binary": "sigmoid", "multiclass": "softmax", "regression": "linear"}
    return table.get(task, "relu")
${PROJ_TAIL}`, input: '',
    tests: [['ACTS has the 5 activations', 'isinstance(ACTS, dict) and sorted(ACTS) == ["leaky", "relu", "sigmoid", "softplus", "tanh"]'], ['values: tanh(2) = 0.9640, leaky(−2) = −0.02, softplus(0) = ln 2', 'abs(activate("tanh", 2) - 0.964028) < 1e-5 and abs(activate("leaky", -2) + 0.02) < 1e-9 and abs(activate("softplus", 0) - math.log(2)) < 1e-9'], ['slopes: σ′(0) = 0.25, ReLU′(−1) = 0, tanh′(0) = 1', 'abs(derivative("sigmoid", 0) - 0.25) < 1e-9 and derivative("relu", -1) == 0 and abs(derivative("tanh", 0) - 1) < 1e-9'], ['grad_check is tiny for correct formulas', 'grad_check(["sigmoid", "tanh", "softplus"], [-1.5, 0.3, 2.0]) < 1e-7'], ['choose() for all four tasks', 'choose("hidden") == "relu" and choose("binary") == "sigmoid" and choose("multiclass") == "softmax" and choose("regression") == "linear"'], ['prints the sigmoid row', /sigmoid \[0\.1192, 0\.5, 0\.8808\] \[0\.105, 0\.25, 0\.105\]/]],
    hint: 'Each ACTS entry is a pair of functions, e.g. "relu": (lambda z: max(0.0, z), lambda z: 1.0 if z > 0 else 0.0). activate returns ACTS[name][0](z). grad_check loops over names and zs and keeps the largest gap. choose uses a small dict.',
    tg: { story: 'Mottha topic-a oru chinna library-aa serungal, real deep-learning framework-oda activation module maadhiri: ovvoru activation-um adhoda derivative-um peyaraal, ella derivatives-kkum numerical check, oru layer-ku sariyaana activation-a choose pannura helper.', task: '<code>ACTS</code> (dict: peru → (f, df), "sigmoid", "tanh", "relu", "leaky" (α = 0.01), "softplus"-ku), <code>activate(name, z)</code>, <code>derivative(name, z)</code>, <code>grad_check(names, zs)</code> (ella names, zs mela periya |central difference − derivative|, h = 1e-5), <code>choose(task)</code>: "hidden" → "relu", "binary" → "sigmoid", "multiclass" → "softmax", "regression" → "linear" complete pannunga. Program table, check error, choices print pannum.',
      plan: '(1) ACTS-la ovvoru activation-kkum (function, derivative) lambdas. (2) activate / derivative: ACTS[name][0] / [1]-a call. (3) grad_check: rendu loops, central difference, max gap. (4) choose: oru chinna dict lookup.',
      hint: 'Ovvoru ACTS entry-um rendu functions pair, e.g. "relu": (lambda z: max(0.0, z), lambda z: 1.0 if z > 0 else 0.0). activate ACTS[name][0](z) return pannum. grad_check names, zs mela loop panni periya gap-a vechukkum. choose oru chinna dict use pannum.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /1\s*\/\s*\(\s*1\s*\+\s*(math|np)\.exp\(\s*z\s*\)\s*\)/, en: 'The sigmoid is <code>1 / (1 + math.exp(-z))</code>, with a <b>minus</b> before z. Without it the curve is flipped: σ(2) would be 0.1192 instead of 0.8808.', tg: 'Sigmoid = <code>1 / (1 + math.exp(-z))</code>, z-ku munnaadi <b>minus</b>. Adhu illaatti curve thalaikeezha: σ(2) 0.8808-ku badhila 0.1192 varum.' },
  { code: /def sigmoid_grad\(z\):\s*\n(\s*#.*\n)*\s*return\s+sigmoid\(z\)\s*(\n|$)/, en: '<code>sigmoid_grad</code> returns σ itself. The slope is <code>s * (1 - s)</code> with <code>s = sigmoid(z)</code>.', tg: '<code>sigmoid_grad</code> σ-avaye return pannudhu. Slope = <code>s * (1 - s)</code>, <code>s = sigmoid(z)</code>.' },
  { code: /return\s+1\s*-\s*t\s*(\n|$)|1\s*-\s*math\.tanh\(z\)\s*(\n|$)/, en: 'The tanh slope is <b>1 − tanh²</b>: square the output first, <code>1 - t * t</code>, not <code>1 - t</code>.', tg: 'Tanh slope <b>1 − tanh²</b>: output-a modhalla square pannunga, <code>1 - t * t</code>, <code>1 - t</code> illa.' },
  { err: /OverflowError|math range error/, en: '<b>exp overflowed</b>: e<sup>z</sup> for a big z (about 710 or more) is too large for a float. In softmax subtract the largest value first: <code>math.exp(v - max(z))</code>.', tg: '<b>exp overflow aachu</b>: periya z-ku (kittatthatta 710-ku mela) e<sup>z</sup> float-ku romba periyadhu. Softmax-la modhalla periya value-a kazhinga: <code>math.exp(v - max(z))</code>.' },
  { code: /def relu/, no: /max\s*\(\s*0|if\s+z\s*>\s*0|z\s*>\s*0/, en: 'ReLU keeps positive values and makes negatives 0: <code>max(0, z)</code>. (<code>min(0, z)</code> does the opposite.)', tg: 'ReLU positive values-a vechukkum, negatives-a 0 aakkum: <code>max(0, z)</code>. (<code>min(0, z)</code> ethirmarai.)' },
  { code: /def softmax/, no: /max\s*\(/, en: 'Your softmax does not subtract the maximum. It works for small logits but overflows for big ones like 1000. Use <code>m = max(z)</code> and <code>math.exp(v - m)</code>.', tg: 'Unga softmax maximum-a kazhikkala. Chinna logits-ku work aagum, 1000 maadhiri periyadhukku overflow. <code>m = max(z)</code>, <code>math.exp(v - m)</code> use pannunga.' },
  { code: /def softmax/, no: /sum\s*\(/, en: 'Softmax divides each exponential by the <b>sum</b> of all exponentials, so that the outputs add up to 1: <code>s = sum(e)</code>.', tg: 'Softmax ovvoru exponential-ayum ella exponentials-oda <b>sum</b>-aal divide pannum, appo outputs mottham 1: <code>s = sum(e)</code>.' },
  { code: /def leaky_relu/, no: /a\s*\*\s*z|z\s*\*\s*a/, en: 'Leaky ReLU on the negative side is <code>a * z</code> (a small slope), not 0 and not <code>a</code> alone.', tg: 'Negative pakkam Leaky ReLU = <code>a * z</code> (chinna slope), 0-um illa, <code>a</code> mattum-um illa.' },
];

/* ---------- Exam prep ---------- */
const CO = 'CO4';
const EXAM = {
  partA: [
    { q: 'What is an activation function? Why is it needed in a neural network?', co: CO, k: 'K1',
      a: `An activation function f maps the net input ${T(R`z = w\cdot x + b`)} of a neuron to its output ${T('a = f(z)')}. It is needed to introduce <b>non-linearity</b>: without it every layer is linear and the whole network reduces to a single linear map, so it could not learn curved decision boundaries (e.g. XOR).`,
      tg: { q: 'Activation function na enna? Neural network-la adhu yen venum?', a: 'a = f(z) nu define pannunga; non-linearity kudukkum, illaatti layers ellam oru linear map aagidum nu sollunga.' } },
    { q: 'Show that a two-layer network with linear (identity) activations is equivalent to a single-layer network.', co: CO, k: 'K2',
      a: `${T(R`y = W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2) = Wx + b`)} with ${T(R`W = W_2W_1`)}, ${T(R`b = W_2b_1 + b_2`)}. A product of matrices is a matrix, so the two layers act as one linear layer.`,
      tg: { q: 'Linear activation irukura rendu-layer network oru single layer-ku samam nu kaattunga.', a: 'W₂(W₁x + b₁) + b₂-a expand panni (W₂W₁)x + (W₂b₁ + b₂) = Wx + b nu ezhudhunga.' } },
    { q: 'Define the binary step and the bipolar step activation functions with their graphs.', co: CO, k: 'K1',
      a: `Binary step: ${T(R`f(z) = 1`)} if ${T(R`z \ge \theta`)}, 0 otherwise (range {0, 1}). Bipolar step: ${T(R`f(z) = +1`)} if ${T(R`z \ge \theta`)}, −1 otherwise (range {−1, +1}). Graphs: horizontal lines with a jump at θ (usually θ = 0).`,
      tg: { q: 'Binary step, bipolar step activation functions-a graph-oda define pannunga.', a: 'Rendu cases formula, range, θ-la jump irukura graph varainga.' } },
    { q: 'Write the sigmoid function and state its range. Find σ(0) and σ(2).', co: CO, k: 'K2',
      a: `${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, range (0, 1). ${T(R`\sigma(0) = \frac{1}{2} = 0.5`)}; ${T(R`\sigma(2) = \frac{1}{1 + 0.1353} = 0.8808`)}.`,
      tg: { q: 'Sigmoid function ezhudhi range sollunga. σ(0), σ(2) kandupidinga.', a: 'Formula, (0, 1), appuram e⁰ = 1, e⁻² = 0.1353 vechu compute.' } },
    { q: 'Prove that the derivative of the sigmoid is σ(z)(1 − σ(z)).', co: CO, k: 'K2',
      a: `${T(R`\sigma = (1 + e^{-z})^{-1} \Rightarrow \sigma' = \frac{e^{-z}}{(1 + e^{-z})^2} = \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}} = \sigma(1 - \sigma)`)}, since ${T(R`\frac{e^{-z}}{1+e^{-z}} = 1 - \sigma`)}.`,
      tg: { q: 'Sigmoid derivative σ(z)(1 − σ(z)) nu prove pannunga.', a: 'Chain rule, rendu factors-aa piri, rendaavadhu 1 − σ nu kaattunga.' } },
    { q: 'What is the maximum value of the derivative of the sigmoid? Where does it occur?', co: CO, k: 'K2',
      a: `${T(R`\sigma'(z) = \sigma(1-\sigma)`)} is largest when σ = 0.5, i.e. at z = 0: ${T(R`\sigma'(0) = 0.25`)}.`,
      tg: { q: 'Sigmoid derivative-oda maximum value enna? Enga varum?', a: 's(1 − s) s = 0.5-la max → z = 0-la 0.25.' } },
    { q: 'Write the tanh function, its range and its derivative.', co: CO, k: 'K1',
      a: `${T(R`\tanh z = \frac{e^z - e^{-z}}{e^z + e^{-z}}`)}, range (−1, 1), zero-centred; ${T(R`\tanh'(z) = 1 - \tanh^2 z`)}, maximum 1 at z = 0.`,
      tg: { q: 'Tanh function, range, derivative ezhudhunga.', a: 'Formula, (−1, 1), 1 − tanh², z = 0-la max 1.' } },
    { q: 'Show that tanh(z) = 2σ(2z) − 1.', co: CO, k: 'K2',
      a: `${T(R`2\sigma(2z) - 1 = \frac{2}{1 + e^{-2z}} - 1 = \frac{1 - e^{-2z}}{1 + e^{-2z}}`)}; multiplying numerator and denominator by ${T('e^z')} gives ${T(R`\frac{e^z - e^{-z}}{e^z + e^{-z}} = \tanh z`)}.`,
      tg: { q: 'tanh(z) = 2σ(2z) − 1 nu kaattunga.', a: 'Common denominator, appuram mel-keezh eᶻ-aal multiply.' } },
    { q: 'Define ReLU and give its derivative. What is its main advantage?', co: CO, k: 'K1',
      a: `${T(R`\text{ReLU}(z) = \max(0, z)`)}; ${T(R`\text{ReLU}'(z) = 1`)} for z &gt; 0 and 0 for z &lt; 0 (taken as 0 at z = 0). Advantage: slope 1 for active neurons, so no vanishing gradient through the activations, and very cheap to compute.`,
      tg: { q: 'ReLU define panni derivative kudunga. Adhoda mukkiya advantage enna?', a: 'max(0, z), slope 1/0, vanishing gradient illa, cheap.' } },
    { q: 'What is the dying ReLU problem? How is it overcome?', co: CO, k: 'K2',
      a: `If a ReLU neuron's net input is negative for every input, its output and slope are 0, so its weights never get updated: the neuron is "dead". Remedies: Leaky ReLU (slope α on the left), ELU, a smaller learning rate, proper weight initialisation.`,
      tg: { q: 'Dying ReLU problem na enna? Adha epdi sari pannuvom?', a: 'z eppovum negative → output, slope 0 → update illa; Leaky ReLU / ELU, chinna learning rate.' } },
    { q: 'Define Leaky ReLU. Evaluate it at z = −4 and z = 3 for α = 0.01.', co: CO, k: 'K2',
      a: `${T(R`f(z) = z`)} for z &gt; 0, ${T(R`\alpha z`)} for z ≤ 0. ${T(R`f(-4) = 0.01(-4) = -0.04`)}, ${T(R`f(3) = 3`)}. Derivative: 1 or α.`,
      tg: { q: 'Leaky ReLU define panni α = 0.01-ku z = −4, z = 3-la evaluate pannunga.', a: 'Rendu case formula; −0.04, 3.' } },
    { q: 'Write the softmax function. What are the properties of its outputs?', co: CO, k: 'K1',
      a: `${T(R`p_i = \frac{e^{z_i}}{\sum_{j=1}^K e^{z_j}}`)}. Every ${T('p_i')} is in (0, 1), ${T(R`\sum_i p_i = 1`)}, and the order of the logits is kept (largest logit → largest probability). Used in the output layer for multi-class classification.`,
      tg: { q: 'Softmax function ezhudhunga. Adhoda outputs-oda properties enna?', a: 'Formula; (0, 1), mottham 1, order maaraadhu; multi-class output.' } },
    { q: 'Compute softmax for the logits (2, 1, 0.1).', co: CO, k: 'K3',
      a: `${T(R`e^z = (7.3891,\ 2.7183,\ 1.1052)`)}, sum 11.2125; ${T(R`p = (0.6590,\ 0.2424,\ 0.0986)`)}.`,
      tg: { q: 'Logits (2, 1, 0.1)-ku softmax kandupidinga.', a: 'Exponentials, sum 11.2125, divide.' } },
    { q: 'Why is the maximum logit subtracted before computing softmax?', co: CO, k: 'K2',
      a: `To avoid overflow: ${T('e^{1000}')} is inf in floating point, giving nan. Since ${T(R`\frac{e^{z_i - m}}{\sum_j e^{z_j - m}} = \frac{e^{z_i}}{\sum_j e^{z_j}}`)} (the factor ${T('e^{-m}')} cancels), the result is unchanged, and all exponents are ≤ 0.`,
      tg: { q: 'Softmax compute pannura munnaadi maximum logit-a yen kazhikkurom?', a: 'Overflow thavirkka; e^(−m) cancel aagum, answer maaraadhu.' } },
    { q: 'What is the vanishing gradient problem?', co: CO, k: 'K2',
      a: `In backpropagation the gradient for an early layer is a product of activation slopes of all later layers. With sigmoid/tanh these are &lt; 1 (sigmoid ≤ 0.25), so the product shrinks exponentially with depth (${T(R`0.25^5 \approx 0.000977`)}); early layers learn extremely slowly.`,
      tg: { q: 'Vanishing gradient problem na enna?', a: 'Slopes product, sigmoid ≤ 0.25, depth-oda exponential-aa surungum; 0.25⁵ ≈ 0.001.' } },
    { q: 'Compute the gradient factor through 5 sigmoid layers in the best case.', co: CO, k: 'K3',
      a: `Best slope 0.25 per layer: ${T(R`0.25^5 = 0.0009765625 \approx 9.77 \times 10^{-4}`)}: less than 0.1 % of the signal reaches the first layer.`,
      tg: { q: 'Best case-la 5 sigmoid layers vazhiya gradient factor kandupidinga.', a: '0.25⁵ = 0.000977.' } },
    { q: 'Which activation would you use in the output layer for (a) binary classification, (b) multi-class classification, (c) regression?', co: CO, k: 'K2',
      a: `(a) sigmoid (one probability), (b) softmax (probabilities adding to 1), (c) linear / identity (any real value). Hidden layers: usually ReLU.`,
      tg: { q: 'Output layer-la (a) binary, (b) multi-class, (c) regression-ku endha activation?', a: 'Sigmoid, softmax, linear; hidden-ku ReLU.' } },
    { q: 'If a sigmoid neuron outputs 0.8, find its derivative. If a tanh neuron outputs 0.8, find its derivative.', co: CO, k: 'K3',
      a: `Sigmoid: ${T(R`0.8(1 - 0.8) = 0.16`)}. Tanh: ${T(R`1 - 0.8^2 = 0.36`)}.`,
      tg: { q: 'Sigmoid neuron 0.8 output-ku derivative; tanh neuron 0.8 output-ku derivative.', a: 'σ(1 − σ) = 0.16; 1 − t² = 0.36.' } },
    { q: 'Write the ELU and softplus functions.', co: CO, k: 'K1',
      a: `ELU: ${T(R`f(z) = z`)} for z &gt; 0, ${T(R`\alpha(e^z - 1)`)} for z ≤ 0 (ELU(−2) = −0.8647 for α = 1). Softplus: ${T(R`f(z) = \ln(1 + e^z)`)}, a smooth ReLU whose derivative is ${T(R`\sigma(z)`)}.`,
      tg: { q: 'ELU, softplus functions ezhudhunga.', a: 'ELU rendu case; softplus ln(1 + eᶻ), derivative σ.' } },
    { q: 'Why can a network of step-function neurons not be trained by gradient descent?', co: CO, k: 'K2',
      a: `The step function is flat everywhere except at the jump, where it is not differentiable. Its derivative is 0 wherever it exists, so every gradient that passes through it is 0 and the weights never change. Smooth activations (sigmoid, tanh, ReLU) are used instead.`,
      tg: { q: 'Step-function neurons network-a gradient descent-aal yen train panna mudiyaadhu?', a: 'Slope ella idathulayum 0, jump-la define aagala → gradient 0 → update illa.' } },
  ],
  partB: [
    { q: 'Explain the need for activation functions in neural networks. Prove that a multilayer network with linear activations collapses to a single layer, and verify with W₁ = [[1, 2], [3, −1]], W₂ = [[2, 0], [1, 1]], x = (1, 1). Show how a ReLU changes the result for x = (1, −1).', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Role</b> <span class="mk">3 marks</span> ${T('a = f(w\\cdot x + b)')}; non-linearity lets the network represent curved boundaries (XOR); bounded outputs; differentiable for training.</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> ${T(R`W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)`)}; by induction ${T(R`W_L\cdots W_1 = W`)}.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> ${T(R`W_1x = (3, 2),\ W_2(3, 2) = (6, 5)`)}; ${T(R`W_2W_1 = [[2, 4], [4, 1]],\ (W_2W_1)x = (6, 5)`)}.</li>
        <li><b>With ReLU</b> <span class="mk">2 marks</span> ${T(R`W_1(1, -1) = (-1, 4) \to (0, 4),\ W_2(0, 4) = (0, 4) \ne (W_2W_1)(1, -1) = (-2, 3)`)}.</li></ol>`,
      tg: { q: 'Activation functions yen venum nu explain panni, linear activations-oda multilayer network single layer-aa surungum nu prove panni, numbers-oda verify panni, x = (1, −1)-ku ReLU result-a epdi maathum nu kaattunga.', a: 'Plan: role (non-linearity) → proof (expand, group) → numbers (6, 5) rendu vazhiyum → ReLU-oda (0, 4) ≠ (−2, 3).' } },
    { q: 'Discuss the sigmoid activation function: formula, graph, range, derivative (with proof), properties, advantages and disadvantages. Evaluate σ and σ′ at z = −2, 0, 2.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Formula, graph, range</b> <span class="mk">3 marks</span> ${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, S-shaped, (0, 1), σ(0) = 0.5, ${T(R`\sigma(-z) = 1 - \sigma(z)`)}.</li>
        <li><b>Derivative proof</b> <span class="mk">4 marks</span> ${T(R`\sigma' = \frac{e^{-z}}{(1+e^{-z})^2} = \sigma(1-\sigma)`)}; max 0.25 at 0.</li>
        <li><b>Values</b> <span class="mk">3 marks</span> σ = 0.1192, 0.5, 0.8808; σ′ = 0.1050, 0.25, 0.1050.</li>
        <li><b>Pros / cons</b> <span class="mk">3 marks</span> smooth, probability output, easy derivative; saturates (vanishing gradient), not zero-centred, exp is costly. Used for binary output layers.</li></ol>`,
      tg: { q: 'Sigmoid activation: formula, graph, range, derivative (proof), properties, nalladhu-kettadhu. z = −2, 0, 2-la σ, σ′.', a: 'Plan: formula + S graph → chain rule proof → values table → pros/cons + enga use.' } },
    { q: 'Explain tanh. Derive tanh′(z) = 1 − tanh²(z) and show tanh(z) = 2σ(2z) − 1. Compare tanh with sigmoid and compute both at z = 1.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${T(R`\tanh z = \frac{e^z - e^{-z}}{e^z + e^{-z}}`)}, range (−1, 1), odd, zero-centred.</li>
        <li><b>Derivative</b> <span class="mk">4 marks</span> u = eᶻ − e⁻ᶻ, v = eᶻ + e⁻ᶻ, u′ = v, v′ = u: ${T(R`\frac{v^2 - u^2}{v^2} = 1 - \tanh^2 z`)}.</li>
        <li><b>Relation</b> <span class="mk">3 marks</span> ${T(R`2\sigma(2z) - 1 = \frac{1 - e^{-2z}}{1 + e^{-2z}} = \tanh z`)}.</li>
        <li><b>Comparison at z = 1</b> <span class="mk">4 marks</span> σ(1) = 0.7311, σ′ = 0.1966; tanh 1 = 2(0.8808) − 1 = 0.7616, tanh′ = 0.42. tanh: zero-centred, slope up to 1 (4× sigmoid); both saturate.</li></ol>`,
      tg: { q: 'Tanh explain panni tanh′ = 1 − tanh² derive panni, tanh(z) = 2σ(2z) − 1 kaatti, sigmoid-oda compare panni z = 1-la rendum compute pannunga.', a: 'Plan: definition → quotient rule → relation → z = 1 values + comparison table.' } },
    { q: 'Explain ReLU and its variants (Leaky ReLU, ELU, softplus) with formulas, graphs and derivatives. Discuss the dying ReLU problem. Evaluate all four at z = −2 and z = 2.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>ReLU</b> <span class="mk">3 marks</span> max(0, z), derivative 1/0, cheap, no saturation for z &gt; 0.</li>
        <li><b>Variants</b> <span class="mk">4 marks</span> Leaky: z or αz (slope 1 or α); ELU: z or α(eᶻ − 1) (slope 1 or αeᶻ); softplus: ln(1 + eᶻ) (slope σ(z)).</li>
        <li><b>Dying ReLU</b> <span class="mk">3 marks</span> z ≤ 0 for all inputs → output 0, slope 0 → weights frozen; fixes: Leaky / ELU, lower learning rate, initialisation.</li>
        <li><b>Values</b> <span class="mk">3 marks</span> z = −2: 0, −0.02, −0.8647, 0.1269; z = 2: 2, 2, 2, 2.1269.</li></ol>`,
      tg: { q: 'ReLU, adhoda variants (Leaky ReLU, ELU, softplus) formulas, graphs, derivatives-oda explain panni, dying ReLU discuss panni, z = −2, 2-la naalaiyum evaluate pannunga.', a: 'Plan: ReLU → moonu variants table → dying ReLU + fixes → values.' } },
    { q: 'Explain the softmax function. Show that subtracting the maximum logit does not change the output. Compute softmax for (2, 1, 0.1) and for (1000, 1001, 1002), and explain what happens without stabilisation.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definition and properties</b> <span class="mk">3 marks</span> ${T(R`p_i = e^{z_i}/\sum_j e^{z_j}`)}; p ∈ (0, 1), sum 1, multi-class output; K = 2 reduces to sigmoid.</li>
        <li><b>Shift invariance</b> <span class="mk">3 marks</span> ${T(R`\frac{e^{z_i - c}}{\sum_j e^{z_j - c}} = \frac{e^{-c}e^{z_i}}{e^{-c}\sum_j e^{z_j}}`)}.</li>
        <li><b>(2, 1, 0.1)</b> <span class="mk">3 marks</span> shifted (0, −1, −1.9) → (1, 0.3679, 0.1496), sum 1.5174 → (0.659, 0.2424, 0.0986).</li>
        <li><b>(1000, 1001, 1002)</b> <span class="mk">4 marks</span> naive: e¹⁰⁰⁰ = inf → inf/inf = nan (OverflowError with math.exp). Stable: (−2, −1, 0) → (0.1353, 0.3679, 1), sum 1.5032 → (0.0900, 0.2447, 0.6652).</li></ol>`,
      tg: { q: 'Softmax explain panni, max logit kazhichaa output maaraadhu nu kaatti, (2, 1, 0.1), (1000, 1001, 1002)-ku compute panni, stabilisation illaama enna aagum nu sollunga.', a: 'Plan: definition → e^(−c) cancel proof → rendu numeric examples → naive nan.' } },
    { q: 'What is the vanishing gradient problem? Explain why sigmoid and tanh suffer from it and ReLU does not. Compute the gradient factor through 3, 5 and 10 sigmoid layers (best case) and through 5 layers with every z = 2.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Cause</b> <span class="mk">4 marks</span> backprop: ${T(R`\frac{\partial E}{\partial w_1} \propto \prod_l f'(z_l)\,w_l`)}; factors &lt; 1 shrink exponentially.</li>
        <li><b>Sigmoid / tanh</b> <span class="mk">3 marks</span> σ′ ≤ 0.25, tanh′ ≤ 1 but tiny when saturated (tanh′(2) = 0.0707).</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> 0.25³ = 0.015625, 0.25⁵ = 0.000977, 0.25¹⁰ = 9.54 × 10⁻⁷; z = 2: 0.1050⁵ = 1.28 × 10⁻⁵.</li>
        <li><b>ReLU</b> <span class="mk">2 marks</span> slope 1 for active neurons → 1⁵ = 1; remaining issue: dying ReLU.</li></ol>`,
      tg: { q: 'Vanishing gradient problem enna? Sigmoid, tanh-ku yen varudhu, ReLU-ku yen varaadhu? 3, 5, 10 sigmoid layers (best case), ella z = 2-oda 5 layers-ku gradient factor.', a: 'Plan: slopes product → sigmoid/tanh max slopes → numbers → ReLU 1 + dying ReLU.' } },
    { q: 'Prepare a comparison table of activation functions (identity, binary step, bipolar step, sigmoid, tanh, ReLU, Leaky ReLU, softmax) with formula, range, derivative, advantages, disadvantages and typical use.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Formulas and ranges</b> <span class="mk">4 marks</span> z (ℝ); step {0, 1}; sign {−1, 1}; σ (0, 1); tanh (−1, 1); max(0, z) [0, ∞); Leaky (−∞, ∞); softmax each (0, 1), sum 1.</li>
        <li><b>Derivatives</b> <span class="mk">3 marks</span> 1; 0; 0; σ(1 − σ); 1 − tanh²; 1/0; 1/α; ${T(R`p_i(\delta_{ij} - p_j)`)}.</li>
        <li><b>Pros / cons</b> <span class="mk">4 marks</span> e.g. step: crisp but untrainable; σ: probability but vanishing; tanh: zero-centred but saturates; ReLU: cheap, no vanishing, but dying; Leaky: fixes dying.</li>
        <li><b>Use</b> <span class="mk">2 marks</span> regression output; perceptron; Hebbian; binary output; RNN hidden; hidden default; hidden; multi-class output.</li></ol>`,
      tg: { q: 'Activation functions comparison table (identity, binary step, bipolar step, sigmoid, tanh, ReLU, Leaky ReLU, softmax): formula, range, derivative, nalladhu, kettadhu, use.', a: 'Plan: slides-la irukura exam table-a appadiye column column-aa ezhudhunga.' } },
    { q: 'A neuron has inputs x = (2, 1), weights w = (1, −0.5) and bias b = 0.5. Find the net input and the output using identity, binary step, bipolar step, sigmoid, tanh, ReLU and softplus. Repeat with b = −3.5 and comment.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Net input</b> <span class="mk">2 marks</span> ${T(R`z = 2 - 0.5 + 0.5 = 2`)}; with b = −3.5, z = −2.</li>
        <li><b>z = 2</b> <span class="mk">4 marks</span> 2, 1, 1, 0.8808, 0.9640, 2, 2.1269.</li>
        <li><b>z = −2</b> <span class="mk">4 marks</span> −2, 0, −1, 0.1192, −0.9640, 0, 0.1269.</li>
        <li><b>Comment</b> <span class="mk">3 marks</span> the bias shifts the firing point; the activation sets the output shape; slopes at z = ±2: σ′ = 0.1050, tanh′ = 0.0707, ReLU′ = 1 or 0.</li></ol>`,
      tg: { q: 'x = (2, 1), w = (1, −0.5), b = 0.5 neuron-ku net input, ella activations output; b = −3.5-oda thirumba panni comment pannunga.', a: 'Plan: z = 2, z = −2 → rendu values table → bias, activation role comment.' } },
    { q: 'Explain how to choose activation functions for hidden and output layers of a neural network, with justification and examples (spam detection, digit recognition, house-price prediction, multi-label tagging).', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Hidden layers</b> <span class="mk">4 marks</span> ReLU (slope 1, cheap, sparse); Leaky ReLU / ELU when neurons die; tanh in small or recurrent nets; avoid sigmoid in deep hidden layers (vanishing).</li>
        <li><b>Output layer</b> <span class="mk">5 marks</span> spam: 1 sigmoid neuron (probability); digits: 10 softmax neurons; house price: linear; multi-label: one sigmoid per label.</li>
        <li><b>Loss pairing</b> <span class="mk">2 marks</span> sigmoid ↔ binary cross-entropy, softmax ↔ categorical cross-entropy, linear ↔ MSE (Topic 41).</li>
        <li><b>Demonstration</b> <span class="mk">2 marks</span> MLP on two moons: identity ≈ 0.83, sigmoid/tanh ≈ 0.87, ReLU ≈ 0.94 accuracy.</li></ol>`,
      tg: { q: 'Hidden, output layers-ku activation epdi choose pannanum nu justification, examples-oda (spam, digit, veettu vilai, multi-label) explain pannunga.', a: 'Plan: hidden → ReLU family; output → task-ku match; loss pairing; MLP demo numbers.' } },
    { q: 'Write Python (numpy) functions for sigmoid, tanh, ReLU, Leaky ReLU and a numerically stable softmax with their derivatives. Explain how you would verify the derivatives numerically, and show the result for the sigmoid at z = 2.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Functions</b> <span class="mk">4 marks</span> <code>1/(1+np.exp(-z))</code>, <code>np.tanh</code>, <code>np.maximum(0, z)</code>, <code>np.where(z &gt; 0, z, a*z)</code>, <code>e = np.exp(z - z.max()); e / e.sum()</code>.</li>
        <li><b>Derivatives</b> <span class="mk">4 marks</span> <code>s*(1-s)</code>, <code>1-t**2</code>, <code>np.where(z &gt; 0, 1, 0)</code>, <code>np.where(z &gt; 0, 1, a)</code>.</li>
        <li><b>Gradient check</b> <span class="mk">3 marks</span> ${T(R`\frac{f(z+h) - f(z-h)}{2h}`)}, h = 10⁻⁵; compare with the formula; error ~10⁻¹¹ means correct.</li>
        <li><b>Sigmoid at 2</b> <span class="mk">2 marks</span> numerical 0.104994, formula 0.8808 × 0.1192 = 0.104994.</li></ol>`,
      tg: { q: 'Sigmoid, tanh, ReLU, Leaky ReLU, stable softmax-ku derivatives-oda numpy functions ezhudhi, derivatives-a numerical-aa epdi verify pannuvom nu explain panni, z = 2-la sigmoid result kaattunga.', a: 'Plan: functions → derivatives → central difference check → 0.104994 rendu vazhiyum.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = title => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const box = (t, v, c, on) => `<div style="padding:8px 12px;border-radius:10px;border:2px solid ${c};background:${on ? c + '22' : '#fff'};text-align:center;min-width:84px"><div style="font-size:.8em;color:#667085">${t}</div><div style="font-family:var(--mono);font-weight:700">${v}</div></div>`;
const arr = t => `<div style="text-align:center;font-size:.8em;color:#b45309">${t || ''}<div style="font-size:1.4em">→</div></div>`;
const ANIMS = {
  /* NEW WORD: activation function. One neuron, the same z through different activations */
  neuron(el){
    const pic = (b, z, hi, out) => `<div class="pickrow" style="align-items:center;gap:6px;flex-wrap:wrap">${box('x', '(2, 1)', '#0f766e', hi === 0)}${arr('w = (1, −0.5)')}${box(L2s('add: z = w·x + b', 'add: z = w·x + b'), z === null ? '?' : `b = ${b} → z = ${z}`, '#2e44b8', hi === 1)}${arr('f')}${box(L2s('decide: a = f(z)', 'decide: a = f(z)'), out || '?', '#6d4bc2', hi === 2)}</div>${miniHost(L2s('the activations at this z', 'indha z-la activations'))}`;
    const mini = (keys, z) => host => MK.plot(host.querySelector('.mp'), { x: [-4, 4], y: [-2.5, 2.5], w: 440, h: 260, xlabel: 'z', ylabel: 'a = f(z)',
      fns: keys.map((k, i) => ({ f: ACT[k].f, color: ['#2e44b8', '#d97706', '#6d4bc2'][i], width: 2.5, label: ACT[k].name.split(' (')[0] })),
      vlines: z === null ? [] : [{ x: z, label: `z = ${z}` }], points: z === null ? [] : keys.map((k, i) => ({ x: z, y: ACT[k].f(z), color: ['#2e44b8', '#d97706', '#6d4bc2'][i], label: nn(ACT[k].f(z)), left: z > 0 })) });
    const lines = [T(R`x = (2, 1),\quad w = (1, -0.5)`), T(R`z = w\cdot x + b = 2 - 0.5 + b`), T(R`b = 0.5 \Rightarrow z = 2`), T(R`\text{identity } 2,\ \text{step } 1,\ \text{sign } +1`), T(R`\sigma(2) = 0.8808,\ \tanh 2 = 0.9640`), T(R`\text{ReLU}(2) = \max(0, 2) = 2`),
      T(R`b = -3.5 \Rightarrow z = -2`), T(R`\text{identity } -2,\ \text{step } 0,\ \text{sign } -1`), T(R`\sigma(-2) = 0.1192,\ \tanh(-2) = -0.9640`), T(R`\text{ReLU}(-2) = \max(0, -2) = 0`)];
    const Z = (v, c, hot) => lv('z', L2s('net input of the neuron', 'neuron-oda net input'), v, c, hot);
    const B = (v, hot) => lv('b', L2s('bias', 'bias'), v, L2s('given', 'kuduthadhu'), hot);
    const A = (k, v, c) => lv(ACT[k].name.split(' (')[0], L2s('output a', 'output a'), v, c, true);
    const frames = [
      { pic: pic('?', null, 0), upto: 2, on: [0, 1], vars: [lv('x', L2s('inputs', 'inputs'), '(2, 1)', L2s('given', 'kuduthadhu')), lv('w', L2s('weights', 'weights'), '(1, −0.5)', L2s('given', 'kuduthadhu'))], cap: ['A neuron with inputs x = (2, 1) and weights w = (1, −0.5). Step 1 is always the same: <b>add</b> (Topic 32).', 'x = (2, 1) inputs, w = (1, −0.5) weights irukura neuron. Step 1 eppovum same: <b>add</b> (Topic 32).'] },
      { pic: pic('0.5', 2, 1), upto: 3, on: 2, vars: [B('0.5', true), Z('2', '1(2) + (−0.5)(1) + 0.5', true)], cap: ['With b = 0.5 the net input is z = 2 − 0.5 + 0.5 = <b>2</b>. Now step 2: <b>decide</b> with an activation f.', 'b = 0.5-la net input z = 2 − 0.5 + 0.5 = <b>2</b>. Ippo step 2: activation f-aal <b>decide</b>.'] },
      { pic: pic('0.5', 2, 2, '2 / 1 / +1'), after: mini(['identity', 'step', 'sign'], 2), upto: 4, on: 3, vars: [Z('2', ''), A('identity', '2', 'f(z) = z'), A('step', '1', '2 ≥ 0'), A('sign', '+1', '2 ≥ 0')], cap: ['Identity passes z unchanged (2). The binary step and the bipolar step only look at the sign of z: 2 ≥ 0, so both give <b>1</b>.', 'Identity z-a appadiye anuppum (2). Binary step, bipolar step z-oda sign-a mattum paakkum: 2 ≥ 0, so rendum <b>1</b>.'] },
      { pic: pic('0.5', 2, 2, '0.8808 / 0.9640'), after: mini(['sigmoid', 'tanh'], 2), upto: 5, on: 4, vars: [Z('2', ''), A('sigmoid', '0.8808', '1 / (1 + 0.1353)'), A('tanh', '0.9640', '7.2538 / 7.5244')], cap: ['Sigmoid squashes 2 into <b>0.8808</b> (a probability). Tanh squashes it into <b>0.9640</b> (range −1 to 1).', 'Sigmoid 2-a <b>0.8808</b>-aa amukkum (probability). Tanh <b>0.9640</b>-aa amukkum (range −1 to 1).'] },
      { pic: pic('0.5', 2, 2, '2'), after: mini(['relu'], 2), upto: 6, on: 5, vars: [Z('2', ''), A('relu', '2', 'max(0, 2)')], cap: ['ReLU lets a positive z pass unchanged: <b>2</b>.', 'ReLU positive z-a appadiye pass pannum: <b>2</b>.'] },
      { pic: pic('−3.5', -2, 1), upto: 7, on: 6, vars: [B('−3.5', true), Z('−2', '2 − 0.5 − 3.5', true)], cap: ['Change only the bias to b = −3.5: now z = <b>−2</b>. Same neuron, new net input.', 'Bias-a mattum b = −3.5-aa maathunga: ippo z = <b>−2</b>. Adhe neuron, pudhu net input.'] },
      { pic: pic('−3.5', -2, 2, '−2 / 0 / −1'), after: mini(['identity', 'step', 'sign'], -2), upto: 8, on: 7, vars: [Z('−2', ''), A('identity', '−2', 'f(z) = z'), A('step', '0', '−2 < 0'), A('sign', '−1', '−2 < 0')], cap: ['Identity: −2. Binary step: <b>0</b> (OFF). Bipolar step: <b>−1</b>. The two steps differ only in what "OFF" means.', 'Identity: −2. Binary step: <b>0</b> (OFF). Bipolar step: <b>−1</b>. Rendu steps-um "OFF"-ku enna artham nu mattum dhaan vithyaasam.'] },
      { pic: pic('−3.5', -2, 2, '0.1192 / −0.9640'), after: mini(['sigmoid', 'tanh'], -2), upto: 9, on: 8, vars: [Z('−2', ''), A('sigmoid', '0.1192', '1 / (1 + 7.3891)'), A('tanh', '−0.9640', L2s('odd: −tanh 2', 'odd: −tanh 2'))], cap: ['Sigmoid gives <b>0.1192</b> = 1 − 0.8808 (symmetry). Tanh gives <b>−0.9640</b>: negative outputs are allowed (zero-centred).', 'Sigmoid <b>0.1192</b> = 1 − 0.8808 (symmetry). Tanh <b>−0.9640</b>: negative outputs varalaam (zero-centred).'] },
      { pic: pic('−3.5', -2, 2, '0'), after: mini(['relu', 'leaky'], -2), upto: 10, on: 9, vars: [Z('−2', ''), A('relu', '0', 'max(0, −2)'), A('leaky', '−0.02', '0.01 × (−2)')], cap: ['ReLU blocks the negative z: <b>0</b> (Leaky ReLU lets a little through: −0.02). Same z, different f, different output: <b>the activation decides</b>.', 'ReLU negative z-a block pannum: <b>0</b> (Leaky ReLU konjam vidum: −0.02). Adhe z, vera f, vera output: <b>activation dhaan mudivu pannum</b>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: the ReLU family, inside a tour of every activation: graph, values and slopes at −2, 0, 2 */
  family(el){
    const order = ['identity', 'step', 'sign', 'sigmoid', 'tanh', 'relu', 'leaky', 'elu', 'softplus'];
    const lines = order.map(k => `<b>${ACT[k].name}</b>: ${T(ACT[k].tex)}`);
    const NOTE = {
      identity: ['Identity: a straight line, slope 1 everywhere. No bend at all, so it is only used for regression outputs.', 'Identity: straight line, ella idathulayum slope 1. Bend-e illa, so regression output-ku mattum.'],
      step: ['Binary step: 0 then a jump to 1 at z = 0. Its slope (purple) is 0 everywhere: no gradient.', 'Binary step: 0, appuram z = 0-la 1-ku jump. Slope (purple) ella idathulayum 0: gradient illa.'],
      sign: ['Bipolar step: −1 or +1. Zero-centred, but again slope 0.', 'Bipolar step: −1 illa +1. Zero-centred, aana thirumba slope 0.'],
      sigmoid: ['Sigmoid: smooth S from 0 to 1. Slope hill with top 0.25 at z = 0.', 'Sigmoid: 0-la irundhu 1 varaikkum smooth S. Slope malai, uchi z = 0-la 0.25.'],
      tanh: ['Tanh: S from −1 to 1 through 0. Slope hill with top 1.', 'Tanh: 0 vazhiya −1-la irundhu 1 varaikkum S. Slope malai, uchi 1.'],
      relu: ['ReLU: 0 on the left, z on the right. Slope 0 or 1: no shrinking for active neurons, but dead on the left.', 'ReLU: left-la 0, right-la z. Slope 0 illa 1: active neurons-ku surukkam illa, aana left-la dead.'],
      leaky: ['Leaky ReLU: like ReLU, but slope 0.01 on the left, so the neuron never fully dies: f(−2) = −0.02.', 'Leaky ReLU: ReLU maadhiri, aana left-la slope 0.01, so neuron full-aa saagaadhu: f(−2) = −0.02.'],
      elu: ['ELU: z on the right, α(eᶻ − 1) on the left: a smooth bend down to −1. ELU(−2) = −0.8647.', 'ELU: right-la z, left-la α(eᶻ − 1): −1 varaikkum smooth bend. ELU(−2) = −0.8647.'],
      softplus: ['Softplus: ln(1 + eᶻ), a rounded ReLU. Its slope is exactly the sigmoid curve.', 'Softplus: ln(1 + eᶻ), round aana ReLU. Adhoda slope sariyaa sigmoid curve.'],
    };
    const frames = order.map((k, i) => {
      const A = ACT[k], v = [-2, 0, 2].map(z => nn(A.f(z))), d = [-2, 0, 2].map(z => (k === 'step' || k === 'sign') && z === 0 ? 'jump' : nn(A.d(z)));
      return { pic: miniHost(`${A.name}: f (blue), f′ (purple)`), on: i, upto: order.length,
        after: host => MK.plot(host.querySelector('.mp'), { x: [-4, 4], y: [Math.max(A.y[0], -2.2), Math.min(Math.max(A.y[1], 1.2), 4.2)], w: 440, h: 280, xlabel: 'z', ylabel: 'f(z), f′(z)', bands: bandsOf(k, -4, 4),
          fns: [{ f: A.f, color: '#2e44b8', width: 3, label: 'f' }, { f: A.d, color: '#6d4bc2', dash: true, label: 'f′' }], points: [-2, 0, 2].map(z => ({ x: z, y: A.f(z), label: nn(A.f(z)), left: z > 0 })) }),
        vars: [lv('f(−2), f(0), f(2)', L2s('values', 'values'), v.join(', '), '', true), lv("f′(−2), f′(0), f′(2)", L2s('slopes', 'slopes'), d.join(', '), ''), lv(L2s('range', 'range'), L2s('all possible outputs', 'ella possible outputs'), A.range, '')],
        cap: NOTE[k] };
    });
    return MK.linked(el, frames, { title: L2s('All the activations', 'Ella activations'), speed: 3400 });
  },

  /* NEW WORD: vanishing gradient. The error signal is multiplied by one slope per layer */
  vanish(el){
    const sig5 = [1, 0.25, 0.0625, 0.015625, 0.00390625, 0.0009765625];
    const pic = (gs, col, hi) => `<div class="pickrow" style="align-items:center;gap:4px;flex-wrap:wrap">${[5, 4, 3, 2, 1].map(l => box(`${L2s('layer', 'layer')} ${l}`, gs[5 - l + 1] === undefined ? '…' : (gs[5 - l + 1] < 0.001 ? gs[5 - l + 1].toExponential(2) : nn(gs[5 - l + 1])), col, hi === l) + (l > 1 ? arr('') : '')).join('')}</div><p class="stepinfo">${L2s('← the error signal travels backwards from the output (layer 5) to layer 1', '← error signal output (layer 5)-la irundhu layer 1-ku pinnaadi pogudhu')}</p>${miniHost(L2s('gradient that reaches each layer', 'ovvoru layer-kkum varra gradient'))}`;
    const bars = (gs, col) => host => MK.plot(host.querySelector('.mp'), { x: [-0.5, 5.5], y: [0, 1.1], w: 440, h: 240, xlabel: 'layers passed back (0 = output)', ylabel: 'gradient factor',
      segs: gs.map((g, i) => ({ x1: i, y1: 0, x2: i, y2: g, color: col, width: 18 })), points: gs.map((g, i) => ({ x: i, y: g, r: 3, color: col, label: g < 0.001 ? g.toExponential(1) : nn(g) })) });
    const lines = [T(R`g_0 = 1 \ (\text{at the output})`), T(R`g_1 = 1 \times 0.25 = 0.25`), T(R`g_2 = 0.25 \times 0.25 = 0.0625`), T(R`g_3 = 0.015625`), T(R`g_4 = 0.00390625`), T(R`g_5 = 0.25^5 = 0.0009766`), T(R`\text{ReLU (active)}: 1 \times 1 \times 1 \times 1 \times 1 = 1`), T(R`\text{dead ReLU } (z < 0): \times 0 \Rightarrow 0`)];
    const G = (v, c, hot) => lv('g', L2s('gradient factor so far', 'ippo varaikkum gradient factor'), v, c, hot);
    const S = lv("σ′", L2s('best sigmoid slope per layer', 'layer-ku best sigmoid slope'), '0.25', 'σ′(0)');
    const fr = (n, cap) => ({ pic: pic(sig5.slice(0, n + 1), '#c9403a', 5 - n + 1), after: bars(sig5.slice(0, n + 1), '#c9403a'), upto: n + 1, on: n, vars: [S, G(sig5[n] < 0.001 ? sig5[n].toExponential(3) : nn(sig5[n]), n ? `${nn(sig5[n - 1])} × 0.25` : L2s('start', 'start'), true), lv('L', L2s('layers passed', 'thaandina layers'), String(n), '')], cap });
    const frames = [
      fr(0, ['At the output the error signal has strength 1. Going back through each sigmoid layer it is multiplied by that layer\'s slope σ′(z) ≤ 0.25 (chain rule, Topic 5).', 'Output-la error signal strength 1. Ovvoru sigmoid layer vazhiya pinnaadi pogum bodhu andha layer slope σ′(z) ≤ 0.25-aal multiply aagum (chain rule, Topic 5).']),
      fr(1, ['After one layer: 1 × 0.25 = <b>0.25</b> (even in the best case, z = 0).', 'Oru layer-ku appuram: 1 × 0.25 = <b>0.25</b> (best case-laye, z = 0).']),
      fr(2, ['Two layers: <b>0.0625</b>.', 'Rendu layers: <b>0.0625</b>.']),
      fr(3, ['Three layers: <b>0.015625</b>, already under 2 %.', 'Moonu layers: <b>0.015625</b>, ippove 2 %-ku keezha.']),
      fr(4, ['Four layers: <b>0.0039</b>.', 'Naalu layers: <b>0.0039</b>.']),
      fr(5, ['Five layers: 0.25⁵ = <b>0.000977</b>. Layer 1 gets about 1/1000 of the signal: it practically stops learning. This is the <b>vanishing gradient</b>.', 'Anju layers: 0.25⁵ = <b>0.000977</b>. Layer 1-ku signal-la 1/1000 alavu dhaan: adhu kittatthatta learn panradha niruthum. Idhu dhaan <b>vanishing gradient</b>.']),
      { pic: pic([1, 1, 1, 1, 1, 1], '#0f766e', 0), after: bars([1, 1, 1, 1, 1, 1], '#0f766e'), upto: 7, on: 6, vars: [lv("ReLU′", L2s('slope of an active ReLU', 'active ReLU slope'), '1', 'z > 0'), G('1', '1⁵', true)], cap: ['With ReLU every active neuron has slope exactly 1, so the activations do not shrink the signal at all: 1⁵ = <b>1</b>. That is why ReLU is the default for hidden layers.', 'ReLU-la active aana ovvoru neuron-kkum slope sariyaa 1, so activations signal-a surukkave surukkaadhu: 1⁵ = <b>1</b>. Adhanaala dhaan hidden layers-ku ReLU default.'] },
      { pic: pic([1, 1, 1, 0, 0, 0], '#d97706', 3), after: bars([1, 1, 1, 0, 0, 0], '#d97706'), upto: 8, on: 7, vars: [lv("ReLU′", L2s('slope of a ReLU with z < 0', 'z < 0 ReLU slope'), '0', 'z ≤ 0', true), G('0', '× 0', true)], cap: ['But if a ReLU in layer 3 has z &lt; 0 for every input, its slope is 0 and nothing passes: the <b>dying ReLU</b>. Leaky ReLU (slope 0.01) keeps a little signal alive.', 'Aana layer 3-la oru ReLU-ku ella input-kkum z &lt; 0-na, slope 0, edhuvum pogaadhu: <b>dying ReLU</b>. Leaky ReLU (slope 0.01) konjam signal-a uyiroda vechukkum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* code trace: the stable softmax of PY_SOFTMAX */
  codetrace(el){
    const code = PY_SOFTMAX.split('\n').map(esc);
    const L = { imp: 0, def: 2, m: 3, e: 4, s: 5, ret: 6, call: 8, pr: 9 };
    const ex = [1, 0.3679, 0.1496], px = [0.659, 0.2424, 0.0986];
    const pic = (vals, title, out) => `<div class="pickrow" style="align-items:flex-start">${miniHost(title)}<div><div class="lhead">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div></div>`;
    const bars = (vals, col) => host => MK.plot(host.querySelector('.mp'), { x: [-0.5, 2.5], y: [0, 1.1], w: 340, h: 220, xlabel: 'class 0, 1, 2', ylabel: 'value',
      segs: vals.map((v, i) => ({ x1: i, y1: 0, x2: i, y2: v, color: col, width: 22 })), points: vals.map((v, i) => ({ x: i, y: v, r: 3, color: col, label: String(v) })) });
    const Zv = lv('z', L2s('the logits passed in', 'anuppuna logits'), '[2.0, 1.0, 0.1]', L2s('argument', 'argument'));
    const M = (hot) => lv('m', L2s('largest logit', 'periya logit'), '2.0', 'max(z)', hot);
    const E = (v, c, hot) => lv('e', L2s('exp of each shifted logit', 'ovvoru shift panna logit-oda exp'), v, c, hot);
    const out = '[0.659, 0.2424, 0.0986]';
    const f = (on, pv, vars, cap, o) => ({ on, pic: pic(pv ? pv[0] : null, pv ? pv[2] : L2s('values', 'values'), o), after: pv ? bars(pv[0], pv[1]) : undefined, vars, cap });
    const frames = [
      f(L.imp, null, [], ['<code>import math</code> gives us <code>math.exp</code>.', '<code>import math</code> namakku <code>math.exp</code> tharudhu.']),
      f(L.def, null, [], ['<code>def softmax(z)</code> only <b>defines</b> the function. Nothing runs yet.', '<code>def softmax(z)</code> function-a <b>define</b> mattum pannudhu. Innum edhuvum run aagala.']),
      f(L.call, [[2, 1, 0.1], '#98a2b3', 'z'], [Zv], ['The call <code>softmax([2.0, 1.0, 0.1])</code> jumps into the function with z = [2.0, 1.0, 0.1].', '<code>softmax([2.0, 1.0, 0.1])</code> call z = [2.0, 1.0, 0.1]-oda function-kulla pogudhu.']),
      f(L.m, [[2, 1, 0.1], '#98a2b3', 'z'], [Zv, M(true)], ['<code>m = max(z)</code> = <b>2.0</b>. Every logit will be shifted down by 2, so the largest becomes 0.', '<code>m = max(z)</code> = <b>2.0</b>. Ovvoru logit-um 2 kuraiyum, so periyadhu 0 aagum.']),
      f(L.e, [[1], '#2e44b8', 'e'], [Zv, M(), E('[1.0]', 'exp(2.0 − 2.0) = e⁰', true)], ['The list comprehension starts: v = 2.0 → exp(2.0 − 2.0) = e⁰ = <b>1.0</b>.', 'List comprehension start: v = 2.0 → exp(2.0 − 2.0) = e⁰ = <b>1.0</b>.']),
      f(L.e, [[1, 0.3679], '#2e44b8', 'e'], [Zv, M(), E('[1.0, 0.3679]', 'exp(1.0 − 2.0) = e⁻¹', true)], ['v = 1.0 → exp(−1) = <b>0.3679</b>.', 'v = 1.0 → exp(−1) = <b>0.3679</b>.']),
      f(L.e, [ex, '#2e44b8', 'e'], [Zv, M(), E('[1.0, 0.3679, 0.1496]', 'exp(0.1 − 2.0) = e⁻¹·⁹', true)], ['v = 0.1 → exp(−1.9) = <b>0.1496</b>. All values are ≤ 1: no overflow is possible.', 'v = 0.1 → exp(−1.9) = <b>0.1496</b>. Ella values-um ≤ 1: overflow vaaippe illa.']),
      f(L.s, [ex, '#2e44b8', 'e'], [M(), E('[1.0, 0.3679, 0.1496]', ''), lv('s', L2s('sum of the exponentials', 'exponentials sum'), '1.5174', '1 + 0.3679 + 0.1496', true)], ['<code>s = sum(e)</code> = 1 + 0.3679 + 0.1496 = <b>1.5174</b>.', '<code>s = sum(e)</code> = 1 + 0.3679 + 0.1496 = <b>1.5174</b>.']),
      f(L.ret, [px, '#0f766e', 'p'], [lv('s', L2s('sum', 'sum'), '1.5174', ''), lv(L2s('returned', 'return'), L2s('each e divided by s', 'ovvoru e-um s-aal divide'), '[0.659, 0.2424, 0.0986]', '1/1.5174, 0.3679/1.5174, 0.1496/1.5174', true)], ['<code>return [x / s for x in e]</code>: 1 ÷ 1.5174 = 0.659, 0.3679 ÷ 1.5174 = 0.2424, 0.1496 ÷ 1.5174 = 0.0986. They add up to 1.', '<code>return [x / s for x in e]</code>: 1 ÷ 1.5174 = 0.659, 0.3679 ÷ 1.5174 = 0.2424, 0.1496 ÷ 1.5174 = 0.0986. Mottham 1.']),
      f(L.call, [px, '#0f766e', 'p'], [lv('p', L2s('the probabilities', 'probabilities'), '[0.659, 0.2424, 0.0986]', 'softmax(...)', true)], ['Back at the call: <code>p</code> holds the three probabilities.', 'Thirumba call-ku: <code>p</code>-la moonu probabilities.']),
      f(L.pr, [px, '#0f766e', 'p'], [lv('p', L2s('the probabilities', 'probabilities'), '[0.659, 0.2424, 0.0986]', '')], ['Print, rounded to 4 places: <b>[0.659, 0.2424, 0.0986]</b>: India 65.9 %, Draw 24.2 %, Australia 9.9 %. The same numbers as the hand working.', '4 places-ku round panni print: <b>[0.659, 0.2424, 0.0986]</b>: India 65.9 %, Draw 24.2 %, Australia 9.9 %. Kaila panna adhe numbers.'], out),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Neuron', R`z = w \cdot x + b,\qquad a = f(z)`, 'Add, then decide: the activation f turns the net input into the output.'],
  ['Linear layers collapse', R`W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)`, 'Without a non-linear activation, many layers equal one linear layer.'],
  ['Step functions', R`\text{step}(z) = [z \ge 0],\qquad \text{sign}(z) = \pm 1,\qquad f' = 0`, 'Yes/no outputs; slope zero, so they cannot be trained by gradient descent.'],
  ['Sigmoid', R`\sigma(z) = \frac{1}{1+e^{-z}},\quad \sigma' = \sigma(1-\sigma) \le 0.25`, 'Range (0, 1); binary output layer; maximum slope 0.25 at z = 0.'],
  ['Tanh', R`\tanh z = 2\sigma(2z) - 1,\quad \tanh' = 1 - \tanh^2 z`, 'Range (−1, 1), zero-centred; maximum slope 1 at z = 0.'],
  ['ReLU family', R`\max(0, z);\ \ z \text{ or } \alpha z;\ \ z \text{ or } \alpha(e^z - 1);\ \ \ln(1 + e^z)`, 'ReLU, Leaky ReLU, ELU, softplus; ReLU slope is 1 or 0.'],
  ['Softmax (stable)', R`p_i = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}},\ m = \max_j z_j`, 'Probabilities that add to 1; subtracting the max prevents overflow.'],
  ['Vanishing gradient', R`g = \prod_{l=1}^{L} f'(z_l) \le 0.25^L\ \text{(sigmoid)}`, '0.25⁵ ≈ 0.000977: deep sigmoid nets stop learning; ReLU keeps slope 1.'],
];
const PH_TG = {
  'Add, then decide: the activation f turns the net input into the output.': `Add, appuram decide: activation f net input-a output-aa maathum.`,
  'Without a non-linear activation, many layers equal one linear layer.': `Non-linear activation illaama, pala layers = oru linear layer.`,
  'Yes/no outputs; slope zero, so they cannot be trained by gradient descent.': `Yes/no outputs; slope zero, so gradient descent-aal train panna mudiyaadhu.`,
  'Range (0, 1); binary output layer; maximum slope 0.25 at z = 0.': `Range (0, 1); binary output layer; z = 0-la maximum slope 0.25.`,
  'Range (−1, 1), zero-centred; maximum slope 1 at z = 0.': `Range (−1, 1), zero-centred; z = 0-la maximum slope 1.`,
  'ReLU, Leaky ReLU, ELU, softplus; ReLU slope is 1 or 0.': `ReLU, Leaky ReLU, ELU, softplus; ReLU slope 1 illa 0.`,
  'Probabilities that add to 1; subtracting the max prevents overflow.': `Mottham 1 aagura probabilities; max-a kazhicha overflow varaadhu.`,
  '0.25⁵ ≈ 0.000977: deep sigmoid nets stop learning; ReLU keeps slope 1.': `0.25⁵ ≈ 0.000977: deep sigmoid nets learn panradha niruthum; ReLU slope 1-a vechukkum.`,
};

LESSONS.push({
 num: 33, co: 'CO4', k: 'K2', title: 'Activation functions',
 sub: 'Know the formula, graph, range and derivative of every common activation, evaluate them by hand, choose the right one for each layer, and implement them in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
