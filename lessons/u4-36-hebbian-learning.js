/* Topic 36 · Hebbian learning (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const BIP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];          // bipolar inputs, the usual truth-table order
const BIN = [[1, 1], [1, 0], [0, 1], [0, 0]];              // the same rows in binary
const GATES = { AND: [1, -1, -1, -1], OR: [1, 1, 1, -1], XOR: [-1, 1, 1, -1] };   // bipolar targets
const toBin = v => v > 0 ? 1 : 0;
const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
const nf = x => { const r = Math.round(x * 1000) / 1000; return String(Object.is(r, -0) ? 0 : r); };
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const sg = v => (v > 0 ? '+' : '') + nf(v);                // signed number for tables: +1, −1, 0
/* one pass of the Hebb rule: Δw_i = η x_i t, Δb = η t, starting from w0 (default zeros) */
const hebbRun = (X, Tt, eta = 1, w0, b0) => {
  let w = w0 ? w0.slice() : X[0].map(() => 0), b = b0 || 0; const rows = [];
  X.forEach((x, i) => { const t = Tt[i], dw = x.map(v => eta * v * t), db = eta * t; w = w.map((v, j) => v + dw[j]); b = b + db; rows.push({ x, t, dw, db, w: w.slice(), b }); });
  return { w, b, rows };
};
const netOf = (w, b, x) => x.reduce((s, v, j) => s + v * w[j], b);
const act = (net, bipolar) => net >= 0 ? 1 : (bipolar ? -1 : 0);   // threshold 0: net ≥ 0 → 1
/* Hebb table as HTML (exam layout) */
const hebbTable = (X, Tt, eta = 1, en = true) => { const r = hebbRun(X, Tt, eta); const n = X[0].length;
  return `<table class="t mini"><tr>${X[0].map((_, j) => `<th>x${j + 1}</th>`).join('')}<th>t</th>${X[0].map((_, j) => `<th>Δw${j + 1}</th>`).join('')}<th>Δb</th>${X[0].map((_, j) => `<th>w${j + 1}</th>`).join('')}<th>b</th></tr>
  <tr><td colspan="${2 * n + 2}" class="stepinfo">${en ? 'start' : 'aarambam'}</td>${X[0].map(() => '<td>0</td>').join('')}<td>0</td></tr>
  ${r.rows.map(o => `<tr>${o.x.map(v => `<td>${sg(v)}</td>`).join('')}<td>${sg(o.t)}</td>${o.dw.map(v => `<td>${sg(v)}</td>`).join('')}<td>${sg(o.db)}</td>${o.w.map(v => `<td><b>${nf(v)}</b></td>`).join('')}<td><b>${nf(o.b)}</b></td></tr>`).join('')}</table>`; };
const verifyTable = (X, Tt, w, b, bipolar, en = true) => `<table class="t mini"><tr>${X[0].map((_, j) => `<th>x${j + 1}</th>`).join('')}<th>net = ${w.map((v, j) => `${nf(v)}x${j + 1}`).join(' + ').replace(/\+ -/g, '− ')} ${b < 0 ? '− ' + nf(-b) : '+ ' + nf(b)}</th><th>y</th><th>t</th><th>${en ? 'ok?' : 'sari?'}</th></tr>${X.map((x, i) => { const n = netOf(w, b, x), y = act(n, bipolar); return `<tr>${x.map(v => `<td>${sg(v)}</td>`).join('')}<td>${nf(n)}</td><td>${sg(y)}</td><td>${sg(Tt[i])}</td><td>${y === Tt[i] ? '<b style="color:var(--acc)">✓</b>' : '<b style="color:var(--red)">✗</b>'}</td></tr>`; }).join('')}</table>`;
/* associative memory helpers: W = Σ s^T t (outer products), recall y = sign(x W) */
const outer = (s, t) => s.map(a => t.map(b => a * b));
const madd = (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j]));
const storeW = (S, Tt) => S.reduce((W, s, p) => madd(W, outer(s, Tt[p])), S[0].map(() => Tt[0].map(() => 0)));
const vecMat = (x, W) => W[0].map((_, j) => x.reduce((s, v, i) => s + v * W[i][j], 0));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const matTex = W => `\\begin{bmatrix}${W.map(r => r.map(nf).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
const vecTex = v => `(${v.map(nf).join(',\\ ')})`;
/* seeded random numbers (mulberry32), so the Maths lab gives the same noisy patterns every time */
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffled = (n, r) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 5 × 5 letters for the memory lab (# = +1, . = −1) */
const LETTERS = {
  T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  L: ['#....', '#....', '#....', '#....', '#####'],
  H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
};
const letterVec = k => LETTERS[k].join('').split('').map(c => c === '#' ? 1 : -1);
const gridHTML = (v, n, opt = {}) => `<div style="display:inline-grid;grid-template-columns:repeat(${n},${opt.sz || 16}px);gap:2px;vertical-align:middle">${v.map((x, i) => `<span${opt.click ? ` class="pcell" data-i="${i}"` : ''} style="width:${opt.sz || 16}px;height:${opt.sz || 16}px;border-radius:3px;${opt.click ? 'cursor:pointer;' : ''}background:${x > 0 ? (opt.diff && opt.diff[i] ? '#c9403a' : '#1f2a44') : x < 0 ? (opt.diff && opt.diff[i] ? '#f4c7c3' : '#e8ecf3') : '#f2c94c'};border:1px solid #c5ccd8"></span>`).join('')}</div>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const AND_RUN = hebbRun(BIP, GATES.AND), OR_RUN = hebbRun(BIP, GATES.OR), XOR_RUN = hebbRun(BIP, GATES.XOR);

/* ── Python shared by the examples, the code trace and the tasks (no backslashes inside) ── */
const PY_LOOP = `X = [[1, 1], [1, -1], [-1, 1], [-1, -1]]   # bipolar inputs
T = [1, -1, -1, -1]                        # AND targets (bipolar)
w1, w2, b = 0, 0, 0
eta = 1
for (x1, x2), t in zip(X, T):
    w1 = w1 + eta * x1 * t
    w2 = w2 + eta * x2 * t
    b = b + eta * t
    print(x1, x2, t, "->", w1, w2, b)`;
const PY_HEBB = `def train_hebb(X, T, eta=1):
    w = [0] * len(X[0])
    b = 0
    for x, t in zip(X, T):
        for i in range(len(w)):
            w[i] = w[i] + eta * x[i] * t
        b = b + eta * t
    return w, b

def predict(w, b, x, bipolar=True):
    net = b + sum(wi * xi for wi, xi in zip(w, x))
    if net >= 0:
        return 1
    return -1 if bipolar else 0`;

/* ---------- Real life first: the school bell and lunch ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why does the stomach rumble when the lunch bell rings?', b: `
    <p class="big">In a Coimbatore school the <b>12:30 bell</b> rings every day exactly when the tiffin boxes open. After a few weeks, Kavin's stomach rumbles <b>the moment the bell rings</b>, even on a day when lunch is late. Nobody taught him this rule. His brain <b>learnt it by itself</b>, because "bell" and "food" kept happening <b>together</b>.</p>
    <table class="t mini"><tr><th>Day</th><th>Bell neuron x</th><th>Hunger neuron y</th><th>Δw = 0.25 · x · y</th><th>Link w (bell → hunger)</th><th>Bell alone fires hunger? (w ≥ 1)</th></tr>
      <tr><td>0</td><td>–</td><td>–</td><td>–</td><td>0</td><td>✗</td></tr>
      <tr><td>1</td><td>1</td><td>1</td><td>0.25</td><td>0.25</td><td>✗</td></tr>
      <tr><td>2</td><td>1</td><td>1</td><td>0.25</td><td>0.50</td><td>✗</td></tr>
      <tr><td>3</td><td>1</td><td>1</td><td>0.25</td><td>0.75</td><td>✗</td></tr>
      <tr><td>4</td><td>1</td><td>1</td><td>0.25</td><td><b>1.00</b></td><td><b style="color:var(--acc)">✓ yes</b></td></tr></table>
    <div class="remember"><b>This is Hebbian learning</b> (Donald Hebb, 1949): when two neurons are active <b>at the same time</b>, the connection between them gets <b>stronger</b>. Pavlov saw the same thing with his dog in the 1890s: bell + food many times → the bell alone makes the dog's mouth water. There is <b>no teacher and no error</b> in this rule, only "fired together → wire together".</div>
    <p style="margin:12px 0 4px"><b>Where the idea is used:</b></p>
    <div class="uses"><div>🧠 <b>Neuroscience</b>: how synapses strengthen (long-term potentiation)</div><div>🖼 <b>Associative memory</b>: recall a full picture from a noisy one</div><div>📊 <b>Unsupervised learning</b>: Oja's rule finds the main direction of data (PCA)</div><div>🤖 <b>Neural nets history</b>: the first learning rule, before the perceptron rule (Topic 35)</div></div>`,
  tb: `
    <p class="big">Coimbatore-la oru school-la dhinamum <b>12:30 bell</b> adikkum bodhe tiffin box open aagum. Konja vaarathula, bell adichadhum Kavin vayiru "gurr" nu sound pannudhu — lunch late-aa vandha naal-la kooda. Yaarum indha rule-a solli kudukkala. Avan brain <b>thaane kathukittudhu</b>, yenna "bell"-um "saapadu"-um <b>serndhe</b> nadandhuchu.</p>
    <table class="t mini"><tr><th>Naal</th><th>Bell neuron x</th><th>Pasi neuron y</th><th>Δw = 0.25 · x · y</th><th>Link w (bell → pasi)</th><th>Bell mattum pasi-a fire pannumaa? (w ≥ 1)</th></tr>
      <tr><td>0</td><td>–</td><td>–</td><td>–</td><td>0</td><td>✗</td></tr>
      <tr><td>1</td><td>1</td><td>1</td><td>0.25</td><td>0.25</td><td>✗</td></tr>
      <tr><td>2</td><td>1</td><td>1</td><td>0.25</td><td>0.50</td><td>✗</td></tr>
      <tr><td>3</td><td>1</td><td>1</td><td>0.25</td><td>0.75</td><td>✗</td></tr>
      <tr><td>4</td><td>1</td><td>1</td><td>0.25</td><td><b>1.00</b></td><td><b style="color:var(--acc)">✓ aamaa</b></td></tr></table>
    <div class="remember"><b>Idhu dhaan Hebbian learning</b> (Donald Hebb, 1949): rendu neurons <b>ore nerathula</b> active-aa irundha, avanga naduvula irukura connection <b>strong</b> aagum. Pavlov 1890s-la avaroda naai-kitta idhe paarthaar: bell + saapadu niraiya thadava → bell mattume naai vaayila jollu varavaikkum. Indha rule-la <b>teacher-um illa, error-um illa</b>, "serndhu fire aana → serndhu wire aagum" mattum dhaan.</div>
    <p style="margin:12px 0 4px"><b>Indha idea enga use aagudhu:</b></p>
    <div class="uses"><div>🧠 <b>Neuroscience</b>: synapses epdi strong aagudhu (long-term potentiation)</div><div>🖼 <b>Associative memory</b>: noisy picture-la irundhu full picture-a nyaabagam</div><div>📊 <b>Unsupervised learning</b>: Oja's rule data-voda main direction kandupidikkum (PCA)</div><div>🤖 <b>Neural nets history</b>: modhal learning rule, perceptron rule-ku (Topic 35) munnaadi</div></div>`,
  help: { say: 'Each day both neurons are active (x = 1, y = 1), so the link grows by η · x · y = 0.25. After 4 days the link alone is strong enough (w ≥ 1) to fire the hunger neuron from the bell.',
    steps: [['The Hebb change for one day:', R`\Delta w = \eta\, x\, y = 0.25 \times 1 \times 1 = 0.25`], ['Running total after d days (starting at 0):', R`w_d = 0.25\,d`], ['After 4 days:', R`w_4 = 0.25 \times 4 = 1.00`], ['Bell alone: net input to the hunger neuron.', R`\text{net} = w \cdot x_{\text{bell}} = 1.00 \times 1 = 1.00 \ge 1 \Rightarrow \text{fires}`]],
    answer: 'After 4 days, w = 1.00 and the bell alone fires the hunger neuron.',
    tg: { say: 'Dhinamum rendu neurons-um active (x = 1, y = 1), so link η · x · y = 0.25 alavu valarudhu. 4 naal-ku appuram link mattume (w ≥ 1) bell-la irundhu pasi neuron-a fire panna podhum.',
      steps: ['Oru naal-oda Hebb change:', 'd naal-ku appuram running total (0-la start):', '4 naal-ku appuram:', 'Bell mattum: pasi neuron-ku net input.'],
      answer: '4 naal-ku appuram w = 1.00, bell mattume pasi neuron-a fire pannum.' } },
  check: { q: 'With η = 0.25 and both neurons active every day, after how many days does w first reach 1?', opts: ['2 days', '4 days', '8 days'], ans: 1,
    why: 'Each day adds 0.25, so 0.25 × 4 = 1.00.', hint: 'w after d days = 0.25 × d. Set it equal to 1.',
    tg: { q: 'η = 0.25, dhinamum rendu neurons-um active-na, evlo naal-la w modhal thadava 1-a thodum?', why: 'Dhinamum 0.25 add aagum, so 0.25 × 4 = 1.00.', hint: 'd naal-ku appuram w = 0.25 × d. Adha 1-ku equal pannunga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#6d4bc2', R`w_i(0) = 0,\ b(0) = 0`, 'w1, w2, b = 0, 0, 0', 'start with all weights and the bias at zero', 'ella weights, bias-um zero-la start'],
  ['#2e44b8', R`\text{for each pair } s : t`, 'for (x1, x2), t in zip(X, T):', 'one pass over the training pairs; x = s, y = t', 'training pairs mela oru pass; x = s, y = t'],
  ['#0f766e', R`\Delta w_i = \eta\, x_i\, y`, 'w1 = w1 + eta * x1 * t', 'Hebb rule: input × output, added to the weight', 'Hebb rule: input × output, weight-la add'],
  ['#0f766e', R`\Delta b = \eta\, y`, 'b = b + eta * t', 'the bias is a weight whose input is always 1', 'bias = input eppovum 1 irukura oru weight'],
  ['#d97706', R`\text{net} = b + \sum_i x_i w_i`, 'net = b + sum(wi * xi for wi, xi in zip(w, x))', 'net input of the output neuron', 'output neuron-oda net input'],
  ['#d97706', R`y = \begin{cases} 1 & \text{net} \ge 0 \\ -1 & \text{net} < 0 \end{cases}`, 'return 1 if net >= 0 else -1', 'bipolar step activation (threshold 0)', 'bipolar step activation (threshold 0)'],
  ['#2e44b8', R`W = \sum_p s(p)^{T}\, t(p)`, 'W = W + np.outer(s, t)', 'outer-product rule: store every pair in one matrix', 'outer-product rule: ella pairs-ayum oru matrix-la store'],
  ['#c9403a', R`y = \operatorname{sign}(x\,W)`, 'y = np.sign(x @ W)', 'recall: multiply the (noisy) input by W, keep the signs', 'recall: (noisy) input-a W-aal multiply, signs mattum vechukko'],
  ['#6d4bc2', R`\Delta w_i = \eta\, x_i\, y - \gamma\, w_i`, 'w[i] = w[i] + eta * x[i] * t - gamma * w[i]', 'weight decay: a small leak stops endless growth', 'weight decay: chinna leak, mudivillaadha growth-a nirutthum'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the Hebb rule is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Notice what is missing:</b> there is no <code>t - y</code> anywhere. The perceptron rule (Topic 35) changes weights only when the output is <b>wrong</b>; the Hebb rule changes them on <b>every</b> pair, wrong or right. That is why one pass is enough, and also why it can fail.', '<b>Enna illa nu gavaninga:</b> engayum <code>t - y</code> illa. Perceptron rule (Topic 35) output <b>thappa</b> irundha mattum weights-a maathum; Hebb rule <b>ovvoru</b> pair-kkum maathum, sari-yo thappo. Adhanaala oru pass podhum, adhanaala dhaan sila neram fail-um aagum.')}</div>`,
  help: { say: 'The whole Hebb net is three lines inside one loop: add η·x·t to each weight and η·t to the bias. Testing is a dot product plus the bias, followed by a step.',
    formula: [[R`w_i^{\text{new}} = w_i^{\text{old}} + \eta\, x_i\, t`, 'the update line of the loop']],
    steps: [['Start.', R`w_1 = w_2 = b = 0`], ['Loop over the 4 AND rows; each line adds one term.', R`w_1 = \sum_p \eta\, x_1(p)\, t(p)`], ['After the loop (AND).', R`w_1 = 1 - 1 + 1 + 1 = 2,\ \ w_2 = 1 + 1 - 1 + 1 = 2,\ \ b = 1 - 1 - 1 - 1 = -2`], ['Test: net and step.', R`\text{net}(1,1) = 2 + 2 - 2 = 2 \ge 0 \Rightarrow y = 1`]],
    answer: 'After the loop: w1 = 2, w2 = 2, b = −2: the Hebb net for AND.',
    tg: { say: 'Mottha Hebb net oru loop-kulla moonu lines: ovvoru weight-layum η·x·t, bias-la η·t add pannu. Testing = dot product + bias, appuram step.',
      steps: ['Start.', '4 AND rows mela loop; ovvoru line-um oru term add pannum.', 'Loop-ku appuram (AND).', 'Test: net, step.'],
      answer: 'Loop-ku appuram: w1 = 2, w2 = 2, b = −2: AND-kkaana Hebb net.' } },
  check: { q: 'Which Python line is the Hebb rule for the first weight?', opts: ['<code>b = b + eta * t</code>', '<code>w1 = w1 + eta * x1 * t</code>', '<code>w1 = w1 + eta * (t - y) * x1</code>'], ans: 1,
    why: 'Δw1 = η x1 t, added to the old w1. The (t − y) version is the perceptron rule of Topic 35.', hint: 'The Hebb rule multiplies input by target. No error term.',
    tg: { q: 'Endha Python line first weight-kkaana Hebb rule?', why: 'Δw1 = η x1 t, pazhaya w1-la add. (t − y) version Topic 35 perceptron rule.', hint: 'Hebb rule input-a target-aal multiply pannum. Error term illa.' } } };

/* ---------- the slides ---------- */
const BINBIP_EN = `<table class="t mini"><tr><th>Coding</th><th>Rows that change the weights</th><th>Learned w1, w2, b</th><th>Outputs y (net ≥ 0 → 1)</th><th>Correct</th></tr>
  <tr><td>binary x, binary t (0/1)</td><td>only row (1, 1, t = 1); the other three have t = 0 → Δ = 0</td><td>1, 1, 1</td><td>1, 1, 1, 1</td><td><b style="color:var(--red)">1 of 4</b></td></tr>
  <tr><td>binary x, bipolar t</td><td>all rows change b, but x = 0 never changes its weight</td><td>0, 0, −2</td><td>−1, −1, −1, −1</td><td><b style="color:#d97706">3 of 4</b></td></tr>
  <tr><td>bipolar x, bipolar t (±1)</td><td>every row changes every weight</td><td>2, 2, −2</td><td>1, −1, −1, −1</td><td><b style="color:var(--acc)">4 of 4</b></td></tr></table>`;
const BINBIP_TG = BINBIP_EN.replace('Coding', 'Coding').replace('Rows that change the weights', 'Weights-a maathura rows').replace('Learned w1, w2, b', 'Kathukitta w1, w2, b').replace('only row (1, 1, t = 1); the other three have t = 0 → Δ = 0', 'row (1, 1, t = 1) mattum; meedhi moonu-la t = 0 → Δ = 0').replace('all rows change b, but x = 0 never changes its weight', 'ella rows-um b-a maathum, aana x = 0 adhoda weight-a maathave maattaadhu').replace('every row changes every weight', 'ovvoru row-um ovvoru weight-ayum maathum').replace(/ of 4/g, ' / 4');
const COMPARE_EN = `<table class="t"><tr><th></th><th>Hebb rule (this topic)</th><th>Perceptron rule (Topic 35)</th><th>Delta rule (Topic 37)</th></tr>
  <tr><td>Update</td><td>${T(R`\Delta w_i = \eta\, x_i\, t`)}</td><td>${T(R`\Delta w_i = \eta\,(t - y)\, x_i`)}</td><td>${T(R`\Delta w_i = \eta\,(t - y_{in})\, x_i`)}</td></tr>
  <tr><td>Uses an error?</td><td><b>No</b>: input × output only</td><td>Yes: t − y (step output)</td><td>Yes: t − y<sub>in</sub> (linear output)</td></tr>
  <tr><td>When does it change w?</td><td>On every pair</td><td>Only when the output is wrong</td><td>Always, in proportion to the error</td></tr>
  <tr><td>Epochs</td><td>One pass</td><td>Repeat until no mistakes</td><td>Repeat until the squared error is small</td></tr>
  <tr><td>Guarantee</td><td>Works for orthogonal patterns; may fail even on separable data</td><td>Converges if the data are linearly separable</td><td>Minimises mean squared error (gradient descent)</td></tr>
  <tr><td>Supervision</td><td>Can be unsupervised (y = actual output)</td><td>Supervised</td><td>Supervised</td></tr></table>`;
const COMPARE_TG = `<table class="t"><tr><th></th><th>Hebb rule (indha topic)</th><th>Perceptron rule (Topic 35)</th><th>Delta rule (Topic 37)</th></tr>
  <tr><td>Update</td><td>${T(R`\Delta w_i = \eta\, x_i\, t`)}</td><td>${T(R`\Delta w_i = \eta\,(t - y)\, x_i`)}</td><td>${T(R`\Delta w_i = \eta\,(t - y_{in})\, x_i`)}</td></tr>
  <tr><td>Error use pannudhaa?</td><td><b>Illa</b>: input × output mattum</td><td>Aamaa: t − y (step output)</td><td>Aamaa: t − y<sub>in</sub> (linear output)</td></tr>
  <tr><td>Eppo w maarum?</td><td>Ovvoru pair-kkum</td><td>Output thappa irundha mattum</td><td>Eppovum, error alavukku</td></tr>
  <tr><td>Epochs</td><td>Oru pass</td><td>Mistakes illaadha varaikkum repeat</td><td>Squared error chinnadha aagura varaikkum repeat</td></tr>
  <tr><td>Guarantee</td><td>Orthogonal patterns-ku work aagum; separable data-laye fail aagalaam</td><td>Data linearly separable-na converge aagum</td><td>Mean squared error-a minimise pannum (gradient descent)</td></tr>
  <tr><td>Supervision</td><td>Unsupervised-aa-um irukkalaam (y = actual output)</td><td>Supervised</td><td>Supervised</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of this topic', b: `
    <div class="glossary">
      <div><b>Neuron, synapse, weight</b>A neuron adds its weighted inputs (Topic 32). The synapse is the link between two neurons; its strength is the weight w.</div>
      <div><b>Pre- and post-synaptic</b>The neuron that sends the signal (input x) and the neuron that receives it (output y).</div>
      <div><b>Hebb's postulate</b>"Cells that fire together wire together": if x and y are active together, w grows.</div>
      <div><b>Hebb rule</b>${T(R`\Delta w_i = \eta\, x_i\, y`)}, ${T(R`\Delta b = \eta\, y`)}. No error term.</div>
      <div><b>Learning rate η</b>How big each change is (η = 1 in most exam problems).</div>
      <div><b>Bipolar / binary</b>Values coded as +1/−1 (bipolar) or 1/0 (binary).</div>
      <div><b>Hebb net</b>One output neuron trained by one pass of the Hebb rule (supervised: y = target t).</div>
      <div><b>Outer product</b>${T(R`s^{T} t`)}: a column times a row gives a matrix of all products ${T('s_i t_j')}.</div>
      <div><b>Auto- / hetero-associative memory</b>Stores patterns so that an input recalls itself (auto) or a different paired pattern (hetero).</div>
      <div><b>Orthogonal</b>Two patterns whose dot product is 0: they do not disturb each other in memory.</div>
      <div><b>Weight decay, Oja's rule</b>Fixes that stop Hebb weights growing without bound.</div>
    </div>
    <div class="remember"><b>Our goal:</b> train a Hebb net for AND and OR by hand (every Δw), see why bipolar coding is needed and where Hebb fails, build an associative memory with outer products, and code all of it in Python.</div>`,
    tb: `
    <div class="glossary">
      <div><b>Neuron, synapse, weight</b>Neuron weighted inputs-a add pannum (Topic 32). Synapse = rendu neurons naduvula link; adhoda strength = weight w.</div>
      <div><b>Pre-, post-synaptic</b>Signal anuppura neuron (input x), vaangura neuron (output y).</div>
      <div><b>Hebb's postulate</b>"Serndhu fire aana cells serndhu wire aagum": x, y serndhu active-na w valarum.</div>
      <div><b>Hebb rule</b>${T(R`\Delta w_i = \eta\, x_i\, y`)}, ${T(R`\Delta b = \eta\, y`)}. Error term illa.</div>
      <div><b>Learning rate η</b>Ovvoru change evlo periyadhu (perumbaalum exam problems-la η = 1).</div>
      <div><b>Bipolar / binary</b>Values +1/−1 (bipolar) illa 1/0 (binary)-aa code pannuradhu.</div>
      <div><b>Hebb net</b>Hebb rule-oda oru pass-la train aana oru output neuron (supervised: y = target t).</div>
      <div><b>Outer product</b>${T(R`s^{T} t`)}: column × row = ella ${T('s_i t_j')} products irukura matrix.</div>
      <div><b>Auto- / hetero-associative memory</b>Patterns-a store pannum; input thannaiye (auto) illa jodi pattern-a (hetero) nyaabagam pannum.</div>
      <div><b>Orthogonal</b>Dot product 0 irukura rendu patterns: memory-la onnukkonnu disturb pannaadhu.</div>
      <div><b>Weight decay, Oja's rule</b>Hebb weights mudivillaama valarradha nirutthura fixes.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> AND, OR-kku Hebb net-a kaila train pannanum (ovvoru Δw-um), bipolar coding yen venum, Hebb enga fail aagudhu nu paakkanum, outer products vechu associative memory katta-num, idha ellam Python-la code pannanum.</div>`,
    help: { say: 'Hebb learning has only two ingredients: the input x and the output y. Their product decides how the weight changes.',
      words: [['Pre-synaptic activity x', L2s('how active the sending neuron is', 'anuppura neuron evlo active')], ['Post-synaptic activity y', L2s('how active the receiving neuron is', 'vaangura neuron evlo active')], ['Bipolar', L2s('+1 means active, −1 means inactive', '+1 = active, −1 = inactive')]],
      symbols: [[T('x_i'), L2s('input i (from the sending neuron)', 'input i (anuppura neuron-la irundhu)'), '+1 or −1'], [T('y'), L2s('output of the receiving neuron (target t when supervised)', 'vaangura neuron output (supervised-na target t)'), '+1 or −1'], [T(R`\eta`), L2s('learning rate', 'learning rate'), '1'], [T('w_i, b'), L2s('weights and bias', 'weights, bias'), 'start at 0']],
      steps: [['Both active:', R`x = +1,\ y = +1 \Rightarrow \Delta w = +1`], ['Both inactive (bipolar):', R`x = -1,\ y = -1 \Rightarrow \Delta w = +1`], ['One active, one not:', R`x = +1,\ y = -1 \Rightarrow \Delta w = -1`]],
      answer: 'Same sign → the weight grows; opposite signs → it shrinks.',
      tg: { say: 'Hebb learning-ku rendu ingredients mattum: input x, output y. Avanga product weight epdi maarum nu mudivu pannum.',
        steps: ['Rendum active:', 'Rendum inactive (bipolar):', 'Onnu active, onnu illa:'],
        answer: 'Same sign → weight valarum; opposite sign → kora-yum.' } } },

  { k: 'New word', t: "Hebb's postulate: fire together, wire together", b: `
    ${wordBox("Hebb's postulate (1949)", 'When neuron A keeps helping neuron B to fire, the link from A to B becomes stronger. Neurons that are active together get connected more strongly.',
      `${T(R`\Delta w_{AB} \propto x_A \cdot y_B`)}: the change is proportional to the <b>product</b> of the two activities.`,
      'The oldest learning rule for artificial neurons. It needs no teacher signal and no error: only the activity on both sides of the weight.',
      { plain: 'Neuron A thirumba thirumba neuron B fire aaga help pannina, A → B link strong aagum. Serndhu active aagura neurons-ku connection adhigam aagum.',
        ml: 'Artificial neurons-kkaana pazhaya learning rule. Teacher signal-um venaam, error-um venaam: weight-oda rendu pakkam activity mattum podhum.' })}
    <p>${L2s('In bipolar coding the product x·y gives four cases. Watch the weight between the two neurons in the animation:', 'Bipolar coding-la x·y product naalu cases kudukkum. Animation-la rendu neurons naduvula weight-a paarunga:')}</p>
    <div class="anim" data-anim="fire"></div>`,
    help: { say: 'The sign of x · y tells the direction of the change: agreement strengthens the link, disagreement weakens it.',
      formula: [[R`\Delta w = \eta\, x\, y`, 'Hebb rule for one weight']],
      steps: [['x = +1, y = +1 (both fire):', R`\Delta w = 1 \cdot (+1)(+1) = +1`], ['x = −1, y = −1 (both silent):', R`\Delta w = (-1)(-1) = +1`], ['x = +1, y = −1:', R`\Delta w = (+1)(-1) = -1`], ['x = −1, y = +1:', R`\Delta w = (-1)(+1) = -1`], ['Five days of bell + food (x = y = 1) with η = 1:', R`w = 0 + 5 \times 1 = 5`]],
      answer: 'Δw = +1 when x and y agree, −1 when they disagree.',
      tg: { say: 'x · y-oda sign change-oda direction-a sollum: ottu pona link strong, ottaadha link weak.',
        steps: ['x = +1, y = +1 (rendum fire):', 'x = −1, y = −1 (rendum silent):', 'x = +1, y = −1:', 'x = −1, y = +1:', 'Anju naal bell + saapadu (x = y = 1), η = 1:'],
        answer: 'x, y ottu pona Δw = +1, ottaadha −1.' } },
    check: { q: 'In bipolar Hebb learning, x = −1 and y = −1. What is Δw (η = 1)?', opts: ['−1', '0', '+1'], ans: 2,
      why: '(−1) × (−1) = +1: both neurons are "off" together, which also counts as agreement.', hint: 'Multiply the two values.',
      tg: { q: 'Bipolar Hebb learning-la x = −1, y = −1. Δw enna (η = 1)?', why: '(−1) × (−1) = +1: rendu neurons-um serndhu "off", adhuvum agreement dhaan.', hint: 'Rendu values-ayum multiply pannunga.' } } },

  { k: 'The rule', t: 'The Hebb rule and the Hebb net algorithm', b: `
    <div class="fbox">${T(R`w_i^{\text{new}} = w_i^{\text{old}} + \eta\, x_i\, y \qquad b^{\text{new}} = b^{\text{old}} + \eta\, y`)}</div>
    <ol class="pts">
      <li><b>Step 0.</b> Set every weight and the bias to 0: ${T(R`w_i = 0,\ b = 0`)}.</li>
      <li><b>Step 1.</b> For each training pair ${T('s : t')}:</li>
      <li style="margin-left:24px">set the inputs ${T(R`x_i = s_i`)} and the output ${T(R`y = t`)} (we clamp the output to the target),</li>
      <li style="margin-left:24px">update ${T(R`w_i \leftarrow w_i + \eta\, x_i\, y`)} for every i, and ${T(R`b \leftarrow b + \eta\, y`)}.</li>
      <li><b>Step 2.</b> Stop after <b>one pass</b>. The final weights are simply ${T(R`w_i = \eta \sum_p s_i(p)\, t(p)`)}, ${T(R`b = \eta \sum_p t(p)`)}.</li>
      <li><b>Test:</b> ${T(R`\text{net} = b + \sum_i x_i w_i`)}, ${T(R`y = 1 \text{ if net} \ge 0, \text{ else } -1`)}.</li>
    </ol>
    <div class="remember">The bias is just a weight on an extra input that is always 1, so ${T(R`\Delta b = \eta \cdot 1 \cdot y`)}.</div>`,
    tb: `
    <div class="fbox">${T(R`w_i^{\text{new}} = w_i^{\text{old}} + \eta\, x_i\, y \qquad b^{\text{new}} = b^{\text{old}} + \eta\, y`)}</div>
    <ol class="pts">
      <li><b>Step 0.</b> Ella weights, bias-um 0: ${T(R`w_i = 0,\ b = 0`)}.</li>
      <li><b>Step 1.</b> Ovvoru training pair ${T('s : t')}-kkum:</li>
      <li style="margin-left:24px">inputs ${T(R`x_i = s_i`)}, output ${T(R`y = t`)} (output-a target-ku clamp pannrom),</li>
      <li style="margin-left:24px">ovvoru i-kkum ${T(R`w_i \leftarrow w_i + \eta\, x_i\, y`)}, appuram ${T(R`b \leftarrow b + \eta\, y`)}.</li>
      <li><b>Step 2.</b> <b>Oru pass</b>-la nirutthunga. Final weights simple-aa ${T(R`w_i = \eta \sum_p s_i(p)\, t(p)`)}, ${T(R`b = \eta \sum_p t(p)`)}.</li>
      <li><b>Test:</b> ${T(R`\text{net} = b + \sum_i x_i w_i`)}, ${T(R`y = 1 \text{ if net} \ge 0, \text{ illa-na } -1`)}.</li>
    </ol>
    <div class="remember">Bias = eppovum 1 irukura extra input-oda weight, so ${T(R`\Delta b = \eta \cdot 1 \cdot y`)}.</div>`,
    derive: { title: 'Why the final weight is a sum of products', steps: [
      ['Start from zero.', R`w_i(0) = 0`],
      ['After pair 1.', R`w_i(1) = 0 + \eta\, s_i(1)\, t(1)`],
      ['After pair 2.', R`w_i(2) = \eta\, s_i(1)\, t(1) + \eta\, s_i(2)\, t(2)`],
      ['After all P pairs.', R`w_i(P) = \eta \sum_{p=1}^{P} s_i(p)\, t(p)`],
      ['The order of the pairs does not matter (addition is commutative), and one pass is all there is.', R`b = \eta \sum_{p=1}^{P} t(p)`]],
      tg: { title: 'Final weight yen products-oda sum', steps: ['Zero-la start.', 'Pair 1-ku appuram.', 'Pair 2-ku appuram.', 'Ella P pairs-ku appuram.', 'Pairs order mukkiyam illa (addition commutative), oru pass dhaan.'] } },
    help: { say: 'The Hebb net clamps the output to the target and adds η · input · target to each weight, once per training pair.',
      symbols: [[T('s(p)'), L2s('input vector of training pair p', 'training pair p-oda input vector'), '(1, −1)'], [T('t(p)'), L2s('target of pair p', 'pair p-oda target'), '−1'], [T('P'), L2s('number of training pairs', 'training pairs ennikkai'), '4']],
      steps: [['AND, weight 1: products x1·t over the 4 rows.', R`(1)(1) + (1)(-1) + (-1)(-1) + (-1)(-1) = 1 - 1 + 1 + 1 = 2`], ['AND, weight 2.', R`(1)(1) + (-1)(-1) + (1)(-1) + (-1)(-1) = 2`], ['AND, bias: sum of targets.', R`1 - 1 - 1 - 1 = -2`]],
      answer: 'w1 = 2, w2 = 2, b = −2 straight from the sums.',
      tg: { say: 'Hebb net output-a target-ku clamp panni, ovvoru training pair-kkum oru thadava ovvoru weight-layum η · input · target add pannum.',
        steps: ['AND, weight 1: 4 rows-la x1·t products.', 'AND, weight 2.', 'AND, bias: targets-oda sum.'],
        answer: 'Sums-la irundhe w1 = 2, w2 = 2, b = −2.' } },
    check: { q: 'A Hebb net is trained on 4 pairs with targets 1, 1, 1, −1 (η = 1). What is the final bias?', opts: ['−1', '2', '4'], ans: 1,
      why: 'b = η Σ t = 1 + 1 + 1 − 1 = 2.', hint: 'The bias adds η·t for every pair.',
      tg: { q: 'Hebb net 4 pairs-la train aagudhu, targets 1, 1, 1, −1 (η = 1). Final bias enna?', why: 'b = η Σ t = 1 + 1 + 1 − 1 = 2.', hint: 'Ovvoru pair-kkum bias-la η·t add aagum.' } } },

  { k: 'Why bipolar', t: 'Why 0/1 coding learns (almost) nothing', b: `
    <p>${T(R`\Delta w_i = \eta\, x_i\, t`)}: <b>if x<sub>i</sub> = 0 or t = 0 the product is 0, so nothing is learned from that row.</b> With binary AND, three of the four targets are 0:</p>
    ${BINBIP_EN}
    <ul class="pts">
      <li><b>Binary targets:</b> a "no" (t = 0) never teaches anything. The net only ever hears "yes" examples, so it says "yes" to everything.</li>
      <li><b>Binary inputs:</b> an input that is 0 cannot tell the weight "this input was off when the answer was no". In bipolar, −1 × −1 = +1 carries that information.</li>
      <li>Bipolar coding makes <b>every row count</b>. That is why Hebb nets use ±1.</li>
    </ul>`,
    tb: `
    <p>${T(R`\Delta w_i = \eta\, x_i\, t`)}: <b>x<sub>i</sub> = 0 illa t = 0-na product 0, so andha row-la irundhu onnum kathukkala.</b> Binary AND-la naalu targets-la moonu 0:</p>
    ${BINBIP_TG}
    <ul class="pts">
      <li><b>Binary targets:</b> "illa" (t = 0) edhuvum solli kudukkaadhu. Net "aamaa" examples mattum dhaan kekkum, so ellathukkum "aamaa" sollum.</li>
      <li><b>Binary inputs:</b> 0 aana input, "answer illa-nu irundhappo indha input off" nu weight-ku solla mudiyaadhu. Bipolar-la −1 × −1 = +1 andha information-a kondu pogum.</li>
      <li>Bipolar coding <b>ovvoru row-ayum count</b> aakkum. Adhanaala dhaan Hebb nets ±1 use pannum.</li>
    </ul>`,
    help: { say: 'Multiply input by target for each row. Any zero kills the product, so in binary most rows add nothing.',
      steps: [['Binary AND, row (1, 0, t = 0):', R`\Delta w_1 = 1 \cdot 0 = 0,\ \Delta w_2 = 0 \cdot 0 = 0,\ \Delta b = 0`], ['Only row (1, 1, t = 1) learns:', R`w = (1, 1),\ b = 1`], ['Test (0, 0):', R`\text{net} = 0 + 0 + 1 = 1 \ge 0 \Rightarrow y = 1 \ (\text{should be } 0)`], ['Bipolar row (1, −1, t = −1):', R`\Delta w_1 = (1)(-1) = -1,\ \Delta w_2 = (-1)(-1) = +1,\ \Delta b = -1`]],
      answer: 'Binary: w = (1, 1), b = 1, only 1 of 4 correct. Bipolar: w = (2, 2), b = −2, 4 of 4 correct.',
      tg: { say: 'Ovvoru row-kkum input × target. Edhaavadhu zero irundha product 0, so binary-la perumbaalum rows edhuvum add pannaadhu.',
        steps: ['Binary AND, row (1, 0, t = 0):', 'Row (1, 1, t = 1) mattum kathukkum:', 'Test (0, 0):', 'Bipolar row (1, −1, t = −1):'],
        answer: 'Binary: w = (1, 1), b = 1, 4-la 1 mattum sari. Bipolar: w = (2, 2), b = −2, 4-um sari.' } },
    check: { q: 'With binary inputs and binary targets, how many of the 4 AND rows change any weight?', opts: ['1', '2', '4'], ans: 0,
      why: 'Only (1, 1) has t = 1; the other three have t = 0, so η·x·t = 0 and Δb = 0.', hint: 'Look for rows where the target is not 0.',
      tg: { q: 'Binary inputs, binary targets-oda AND-la 4 rows-la evlo rows edhaavadhu weight-a maathum?', why: '(1, 1)-ku mattum t = 1; meedhi moonu-la t = 0, so η·x·t = 0, Δb = 0.', hint: 'Target 0 illaadha rows-a paarunga.' } } },

  { k: 'Worked example', t: 'Hebb net for AND (bipolar), row by row', b: `
    <p>${L2s('Inputs and targets are bipolar, η = 1, start at w1 = w2 = b = 0. For each row: Δw1 = x1·t, Δw2 = x2·t, Δb = t, then add. The dashed line is the decision line w1·x1 + w2·x2 + b = 0 after each row.', 'Inputs, targets bipolar, η = 1, w1 = w2 = b = 0-la start. Ovvoru row-kkum: Δw1 = x1·t, Δw2 = x2·t, Δb = t, appuram add. Dashed line = ovvoru row-ku appuram decision line w1·x1 + w2·x2 + b = 0.')}</p>
    <div class="anim" data-anim="andnet"></div>
    ${hebbTable(BIP, GATES.AND)}`,
    help: { say: 'Write the table with columns x1, x2, t, Δw1, Δw2, Δb, w1, w2, b. Each Δ is the input times the target; each new weight is the old weight plus the Δ.',
      steps: [['Row 1: (1, 1), t = 1.', R`\Delta = (1, 1, 1) \Rightarrow (w_1, w_2, b) = (1, 1, 1)`], ['Row 2: (1, −1), t = −1.', R`\Delta = (-1, 1, -1) \Rightarrow (0, 2, 0)`], ['Row 3: (−1, 1), t = −1.', R`\Delta = (1, -1, -1) \Rightarrow (1, 1, -1)`], ['Row 4: (−1, −1), t = −1.', R`\Delta = (1, 1, -1) \Rightarrow (2, 2, -2)`]],
      answer: 'Final weights: w1 = 2, w2 = 2, b = −2.',
      tg: { say: 'x1, x2, t, Δw1, Δw2, Δb, w1, w2, b columns-oda table podunga. Ovvoru Δ = input × target; pudhu weight = pazhaya weight + Δ.',
        steps: ['Row 1: (1, 1), t = 1.', 'Row 2: (1, −1), t = −1.', 'Row 3: (−1, 1), t = −1.', 'Row 4: (−1, −1), t = −1.'],
        answer: 'Final weights: w1 = 2, w2 = 2, b = −2.' } },
    check: { q: 'After row 2 of the AND table the weights are…', opts: ['(1, 1, 1)', '(0, 2, 0)', '(2, 0, 0)'], ans: 1,
      why: 'Row 2 adds Δ = (1·(−1), (−1)(−1), −1) = (−1, 1, −1) to (1, 1, 1), giving (0, 2, 0).', hint: 'Old (1, 1, 1) plus the row-2 Δ.',
      tg: { q: 'AND table row 2-ku appuram weights…', why: 'Row 2, (1, 1, 1)-la Δ = (−1, 1, −1) add pannum: (0, 2, 0).', hint: 'Pazhaya (1, 1, 1) + row-2 Δ.' } } },

  { k: 'Worked example', t: 'Test the AND net: all four rows, and the decision line', b: `
    ${verifyTable(BIP, GATES.AND, AND_RUN.w, AND_RUN.b, true)}
    <p>All four outputs equal the targets. The decision line is ${T(R`2x_1 + 2x_2 - 2 = 0 \iff x_2 = 1 - x_1`)}: it cuts the square so that only the corner (1, 1) is on the positive side.</p>
    <div class="remember"><b>Exam tip:</b> always finish a Hebb problem with this verification table. Writing "net = 2x1 + 2x2 − 2" and the four outputs is worth marks.</div>`,
    tb: `
    ${verifyTable(BIP, GATES.AND, AND_RUN.w, AND_RUN.b, true, false)}
    <p>Naalu outputs-um targets-ku equal. Decision line ${T(R`2x_1 + 2x_2 - 2 = 0 \iff x_2 = 1 - x_1`)}: square-a cut panni (1, 1) corner mattum positive side-la irukura maadhiri pannum.</p>
    <div class="remember"><b>Exam tip:</b> Hebb problem-a eppovum indha verification table-oda mudinga. "net = 2x1 + 2x2 − 2", naalu outputs ezhudhuradhukku marks undu.</div>`,
    help: { say: 'Put each input into net = 2x1 + 2x2 − 2, apply the step (net ≥ 0 → 1, else −1), and compare with the target.',
      steps: [['(1, 1):', R`2 + 2 - 2 = 2 \Rightarrow y = 1 = t`], ['(1, −1):', R`2 - 2 - 2 = -2 \Rightarrow y = -1 = t`], ['(−1, 1):', R`-2 + 2 - 2 = -2 \Rightarrow y = -1 = t`], ['(−1, −1):', R`-2 - 2 - 2 = -6 \Rightarrow y = -1 = t`], ['Decision line: set net = 0.', R`2x_1 + 2x_2 - 2 = 0 \Rightarrow x_2 = 1 - x_1`]],
      answer: 'All 4 correct; boundary x2 = 1 − x1.',
      tg: { say: 'Ovvoru input-ayum net = 2x1 + 2x2 − 2-la podunga, step apply pannunga (net ≥ 0 → 1, illa-na −1), target-oda compare pannunga.',
        steps: ['(1, 1):', '(1, −1):', '(−1, 1):', '(−1, −1):', 'Decision line: net = 0 vechu.'],
        answer: '4-um sari; boundary x2 = 1 − x1.' } },
    check: { q: 'For the AND Hebb net (w1 = w2 = 2, b = −2), what is the net input for (−1, −1)?', opts: ['−2', '−6', '2'], ans: 1,
      why: '2(−1) + 2(−1) − 2 = −6.', hint: 'net = 2x1 + 2x2 − 2.',
      tg: { q: 'AND Hebb net (w1 = w2 = 2, b = −2)-la (−1, −1)-oda net input enna?', why: '2(−1) + 2(−1) − 2 = −6.', hint: 'net = 2x1 + 2x2 − 2.' } } },

  { k: 'Worked example', t: 'Hebb net for OR (bipolar)', b: `
    <p>Same method, targets t = (1, 1, 1, −1):</p>
    <div class="pickrow" style="align-items:flex-start">${hebbTable(BIP, GATES.OR)}${verifyTable(BIP, GATES.OR, OR_RUN.w, OR_RUN.b, true)}</div>
    <p>Final ${T(R`w_1 = 2,\ w_2 = 2,\ b = 2`)}. The weights are the same as AND, only the bias changed sign: the line ${T(R`x_2 = -1 - x_1`)} now leaves only (−1, −1) on the negative side.</p>`,
    tb: `
    <p>Adhe method, targets t = (1, 1, 1, −1):</p>
    <div class="pickrow" style="align-items:flex-start">${hebbTable(BIP, GATES.OR, 1, false)}${verifyTable(BIP, GATES.OR, OR_RUN.w, OR_RUN.b, true, false)}</div>
    <p>Final ${T(R`w_1 = 2,\ w_2 = 2,\ b = 2`)}. Weights AND maadhiriye, bias sign mattum maarudhu: line ${T(R`x_2 = -1 - x_1`)} ippo (−1, −1)-a mattum negative side-la vidum.</p>`,
    help: { say: 'For OR, three targets are +1 and one is −1, so the bias ends at +2 instead of −2.',
      steps: [['Row 1: (1, 1), t = 1.', R`\Delta = (1, 1, 1) \Rightarrow (1, 1, 1)`], ['Row 2: (1, −1), t = 1.', R`\Delta = (1, -1, 1) \Rightarrow (2, 0, 2)`], ['Row 3: (−1, 1), t = 1.', R`\Delta = (-1, 1, 1) \Rightarrow (1, 1, 3)`], ['Row 4: (−1, −1), t = −1.', R`\Delta = (1, 1, -1) \Rightarrow (2, 2, 2)`], ['Test nets.', R`6,\ 2,\ 2,\ -2 \Rightarrow y = 1, 1, 1, -1`]],
      answer: 'OR: w1 = 2, w2 = 2, b = 2; all 4 correct.',
      tg: { say: 'OR-la moonu targets +1, onnu −1, so bias −2-ku badhila +2-la mudiyum.',
        steps: ['Row 1: (1, 1), t = 1.', 'Row 2: (1, −1), t = 1.', 'Row 3: (−1, 1), t = 1.', 'Row 4: (−1, −1), t = −1.', 'Test nets.'],
        answer: 'OR: w1 = 2, w2 = 2, b = 2; 4-um sari.' } },
    check: { q: 'In the OR table, what are (w1, w2, b) after row 3?', opts: ['(2, 0, 2)', '(1, 1, 3)', '(2, 2, 2)'], ans: 1,
      why: '(2, 0, 2) + Δ(−1, 1, 1) = (1, 1, 3).', hint: 'Row 3 is x = (−1, 1), t = 1.',
      tg: { q: 'OR table-la row 3-ku appuram (w1, w2, b) enna?', why: '(2, 0, 2) + Δ(−1, 1, 1) = (1, 1, 3).', hint: 'Row 3: x = (−1, 1), t = 1.' } } },

  { k: 'Limits', t: 'Where the Hebb net fails', b: `
    <p><b>1 · XOR (not linearly separable).</b> Targets (−1, 1, 1, −1):</p>
    ${hebbTable(BIP, GATES.XOR)}
    <p>Every change is cancelled: ${T(R`w_1 = w_2 = b = 0`)}, so net = 0 for every input and the net says +1 to all four (2 of 4 correct). No single neuron can do XOR (Topic 35); Hebb is no exception.</p>
    <p><b>2 · Separable, but Hebb still fails.</b> Three inputs, four rows: (1, 1, 1) → 1, (1, 1, −1) → −1, (1, −1, 1) → −1, (−1, 1, 1) → −1.</p>
    <p>${T(R`w = (1,1,1) - (1,1,-1) - (1,-1,1) - (-1,1,1) = (0, 0, 0),\ \ b = 1 - 3 = -2`)}: net = −2 for every row, so row 1 is wrong. Yet ${T(R`w = (1,1,1),\ b = -2`)} solves it (nets 1, −1, −1, −1). Hebb has no error signal, so it cannot correct itself; the input patterns are <b>not orthogonal</b> and their effects cancel.</p>`,
    tb: `
    <p><b>1 · XOR (linearly separable illa).</b> Targets (−1, 1, 1, −1):</p>
    ${hebbTable(BIP, GATES.XOR, 1, false)}
    <p>Ovvoru change-um cancel aagudhu: ${T(R`w_1 = w_2 = b = 0`)}, so ella input-kkum net = 0, net naalukkum +1 sollum (4-la 2 sari). Oru single neuron XOR panna mudiyaadhu (Topic 35); Hebb-um vidhivilakku illa.</p>
    <p><b>2 · Separable, aanaalum Hebb fail.</b> Moonu inputs, naalu rows: (1, 1, 1) → 1, (1, 1, −1) → −1, (1, −1, 1) → −1, (−1, 1, 1) → −1.</p>
    <p>${T(R`w = (1,1,1) - (1,1,-1) - (1,-1,1) - (-1,1,1) = (0, 0, 0),\ \ b = 1 - 3 = -2`)}: ella row-kkum net = −2, so row 1 thappu. Aanaa ${T(R`w = (1,1,1),\ b = -2`)} idha solve pannum (nets 1, −1, −1, −1). Hebb-ku error signal illa, so thannaiye correct panna mudiyaadhu; input patterns <b>orthogonal illa</b>, avanga effects cancel aagudhu.</p>`,
    help: { say: 'Hebb adds input × target for every row. When rows push the weights in opposite directions they cancel, and with no error signal nothing repairs the damage.',
      steps: [['XOR weight 1:', R`(1)(-1) + (1)(1) + (-1)(1) + (-1)(-1) = -1 + 1 - 1 + 1 = 0`], ['XOR bias:', R`-1 + 1 + 1 - 1 = 0`], ['3-input example, weight 1:', R`(1)(1) + (1)(-1) + (1)(-1) + (-1)(-1) = 0`], ['3-input bias and test of row 1:', R`b = -2,\ \text{net}(1,1,1) = 0 + 0 + 0 - 2 = -2 \Rightarrow y = -1 \ne 1`], ['A working solution exists:', R`w = (1,1,1),\ b = -2:\ \text{net} = 1, -1, -1, -1`]],
      answer: 'XOR → all weights 0. The 3-input data are separable, yet Hebb gives w = 0, b = −2 and gets row 1 wrong.',
      tg: { say: 'Hebb ovvoru row-kkum input × target add pannum. Rows weights-a opposite direction-la thallina cancel aagum; error signal illaadhadhaala adha yaarum sari pannaadhu.',
        steps: ['XOR weight 1:', 'XOR bias:', '3-input example, weight 1:', '3-input bias, row 1 test:', 'Work aagura solution irukku:'],
        answer: 'XOR → ella weights 0. 3-input data separable, aanaalum Hebb w = 0, b = −2 kuduthu row 1-a thappa sollum.' } },
    check: { q: 'Why can the Hebb net fail even on linearly separable data?', opts: [['Because it uses bipolar values', 'Bipolar values use pannradhaala'], ['Because it has no error term to correct wrong outputs', 'Thappaana outputs-a correct panna error term illa'], ['Because η is too small', 'η romba chinnadhu']], ans: 1,
      why: 'Hebb adds x·t on every row whether the output is right or wrong; overlapping (non-orthogonal) patterns can cancel and nothing corrects it. The perceptron rule uses t − y and would fix it.', hint: 'Compare with the perceptron rule of Topic 35.',
      tg: { q: 'Linearly separable data-laye Hebb net yen fail aagalaam?', why: 'Output sari-yo thappo, Hebb ovvoru row-kkum x·t add pannum; overlap aagura (non-orthogonal) patterns cancel aagalaam, adha yaarum correct pannala. Perceptron rule t − y use panni fix pannum.', hint: 'Topic 35 perceptron rule-oda compare pannunga.' } } },

  { k: 'New word', t: 'Pattern association: the outer-product rule', b: `
    ${wordBox('Outer-product (Hebb) rule for memory', 'To store "pattern s goes with pattern t", strengthen the link between every active input unit and every active output unit at the same time.',
      `${T(R`W = \sum_p s(p)^{T}\, t(p)`)}, i.e. ${T(R`w_{ij} = \sum_p s_i(p)\, t_j(p)`)}: the Hebb rule for every pair of units. Recall: ${T(R`y = \operatorname{sign}(x\,W)`)}.`,
      'A one-layer associative memory: it stores pairs in one weight matrix and recalls t from s, even when s is a little wrong.',
      { plain: '"Pattern s-um pattern t-um jodi" nu store panna, ovvoru active input unit-ukkum ovvoru active output unit-ukkum naduvula link-a ore nerathula strong pannunga.',
        ml: 'Oru layer associative memory: pairs-a oru weight matrix-la store panni, s konjam thappa irundhaalum s-la irundhu t-a nyaabagam pannum.' })}
    <p><b>${L2s('Hetero-associative example', 'Hetero-associative example')}</b>: ${L2s('fruit features (yellow, long, round, sour) → name code. Banana s<sub>1</sub> = (1, 1, −1, −1) → t<sub>1</sub> = (1, −1); lemon s<sub>2</sub> = (1, −1, 1, −1) → t<sub>2</sub> = (−1, 1).', 'pazham features (yellow, long, round, pulippu) → name code. Banana s<sub>1</sub> = (1, 1, −1, −1) → t<sub>1</sub> = (1, −1); lemon s<sub>2</sub> = (1, −1, 1, −1) → t<sub>2</sub> = (−1, 1).')}</p>
    <div class="fbox">${T(`W = s_1^{T} t_1 + s_2^{T} t_2 = ${matTex(outer([1, 1, -1, -1], [1, -1]))} + ${matTex(outer([1, -1, 1, -1], [-1, 1]))} = ${matTex(storeW([[1, 1, -1, -1], [1, -1, 1, -1]], [[1, -1], [-1, 1]]))}`)}</div>
    <p>${L2s('Recall: s<sub>1</sub>W = (4, −4) → (1, −1) banana ✓; s<sub>2</sub>W = (−4, 4) → (−1, 1) lemon ✓. A banana wrongly marked "sour", x = (1, 1, −1, 1): xW = (4, −4) → still banana.', 'Recall: s<sub>1</sub>W = (4, −4) → (1, −1) banana ✓; s<sub>2</sub>W = (−4, 4) → (−1, 1) lemon ✓. Thappa "pulippu" nu mark aana banana, x = (1, 1, −1, 1): xW = (4, −4) → innum banana.')}</p>`,
    help: { say: 'Each outer product is a column (the input pattern) times a row (the output pattern). Add the matrices for all pairs; recall is the input row times W, then signs.',
      formula: [[R`w_{ij} = \sum_p s_i(p)\, t_j(p)`, 'one Hebb update for every input–output pair of units']],
      steps: [['Row i of s₁ᵀt₁ is s₁ᵢ · (1, −1).', R`s_1^T t_1 = [(1,-1); (1,-1); (-1,1); (-1,1)]`], ['Row i of s₂ᵀt₂ is s₂ᵢ · (−1, 1).', R`s_2^T t_2 = [(-1,1); (1,-1); (-1,1); (1,-1)]`], ['Add.', R`W = [(0,0); (2,-2); (-2,2); (0,0)]`], ['Recall s₁: (1)(row 1) + (1)(row 2) + (−1)(row 3) + (−1)(row 4).', R`(0,0) + (2,-2) + (2,-2) + (0,0) = (4,-4) \to (1,-1)`], ['Why it is clean: s₁ and s₂ are orthogonal.', R`s_1 \cdot s_2 = 1 - 1 - 1 + 1 = 0`]],
      answer: 'W = [[0, 0], [2, −2], [−2, 2], [0, 0]]; both pairs and the noisy banana are recalled.',
      tg: { say: 'Ovvoru outer product-um oru column (input pattern) × oru row (output pattern). Ella pairs-oda matrices-ayum add pannunga; recall = input row × W, appuram signs.',
        steps: ['s₁ᵀt₁-oda row i = s₁ᵢ · (1, −1).', 's₂ᵀt₂-oda row i = s₂ᵢ · (−1, 1).', 'Add.', 's₁ recall: (1)(row 1) + (1)(row 2) + (−1)(row 3) + (−1)(row 4).', 'Yen clean-aa irukku: s₁, s₂ orthogonal.'],
        answer: 'W = [[0, 0], [2, −2], [−2, 2], [0, 0]]; rendu pairs-um noisy banana-vum recall aagudhu.' } },
    check: { q: 'For s = (1, −1) and t = (1, 1, −1), what is the size of the outer product sᵀt?', opts: ['2 × 3', '3 × 2', '1 × 1'], ans: 0,
      why: 'sᵀ is a 2 × 1 column and t a 1 × 3 row: the product is 2 × 3 (one weight from every input unit to every output unit).', hint: 'Rows = length of s, columns = length of t.',
      tg: { q: 's = (1, −1), t = (1, 1, −1)-ku outer product sᵀt-oda size enna?', why: 'sᵀ 2 × 1 column, t 1 × 3 row: product 2 × 3 (ovvoru input unit-la irundhu ovvoru output unit-ku oru weight).', hint: 'Rows = s length, columns = t length.' } } },

  { k: 'New word', t: 'Auto-associative memory: recall a pattern from a noisy copy', b: `
    <p>${L2s('Store one pattern with itself: s = (1, 1, 1, −1), W = sᵀs. Then give the memory a damaged copy and let it repair it.', 'Oru pattern-a thannoda store pannunga: s = (1, 1, 1, −1), W = sᵀs. Appuram memory-ku damage aana copy kudunga, adhu sari pannum.')}</p>
    <div class="anim" data-anim="recall"></div>
    <div class="remember">${L2s('Because W = sᵀs, the recall is x·W = (x·s) s: the stored pattern multiplied by how much x agrees with it. As long as x agrees with s on more places than it disagrees (x·s &gt; 0), the signs give back s exactly.', 'W = sᵀs aanadhaala, recall x·W = (x·s) s: stored pattern × x adhoda evlo ottu pogudhu. x, s-oda disagree aagura idangala vida adhiga idangal-la agree aana (x·s &gt; 0), signs sariyaa s-a thirumba kudukkum.')}</div>`,
    help: { say: 'Recall multiplies the noisy vector by W. With one stored pattern this is (x · s) times s, so the sign of x · s decides everything.',
      formula: [[R`x W = x\, s^{T} s = (x \cdot s)\, s`, 'recall with one stored pattern']],
      steps: [['W = sᵀs for s = (1, 1, 1, −1).', R`W = [(1,1,1,-1); (1,1,1,-1); (1,1,1,-1); (-1,-1,-1,1)]`], ['One wrong bit: x = (−1, 1, 1, −1).', R`x \cdot s = -1 + 1 + 1 + 1 = 2,\ \ xW = 2s = (2, 2, 2, -2) \to s \ \checkmark`], ['Two missing bits (0 = unknown): x = (0, 0, 1, −1).', R`x \cdot s = 2 \Rightarrow (2, 2, 2, -2) \to s \ \checkmark`], ['Two wrong bits: x = (−1, −1, 1, −1).', R`x \cdot s = 0 \Rightarrow xW = (0, 0, 0, 0) \ \text{fails}`]],
      answer: 'One mistake or two missing entries: recalled. Two mistakes out of four: x·s = 0, recall fails.',
      tg: { say: 'Recall noisy vector-a W-aal multiply pannum. Oru stored pattern irundha adhu (x · s) × s, so x · s-oda sign ellathaiyum mudivu pannum.',
        steps: ['s = (1, 1, 1, −1)-ku W = sᵀs.', 'Oru thappaana bit: x = (−1, 1, 1, −1).', 'Rendu missing bits (0 = theriyaadhu): x = (0, 0, 1, −1).', 'Rendu thappaana bits: x = (−1, −1, 1, −1).'],
        answer: 'Oru mistake illa rendu missing entries: recall aagum. Naalu-la rendu mistakes: x·s = 0, recall fail.' } },
    check: { q: 'One pattern of length 6 is stored with W = sᵀs. A test vector has 2 wrong bits. What is x·s?', opts: ['2', '4', '6'], ans: 0,
      why: '4 places agree (+4), 2 disagree (−2): x·s = 4 − 2 = 2 > 0, so it is still recalled.', hint: 'Each agreeing bit adds +1, each wrong bit −1.',
      tg: { q: 'Length 6 pattern onnu W = sᵀs-aa store aagirukku. Test vector-la 2 thappaana bits. x·s enna?', why: '4 idangal agree (+4), 2 disagree (−2): x·s = 4 − 2 = 2 > 0, so innum recall aagum.', hint: 'Agree aagura ovvoru bit-um +1, thappaana bit −1.' } } },

  { k: 'Limits', t: 'Orthogonal patterns, crosstalk, and a preview of Hopfield', b: `
    <p>${T(R`x W = \sum_q (x \cdot s_q)\, t_q`)}. When we recall a stored ${T('s_p')} the term ${T('q = p')} gives ${T(R`n\, t_p`)} (the answer we want) and every other pair adds <b>crosstalk</b> ${T(R`(s_p \cdot s_q)\, t_q`)}.</p>
    <ul class="pts">
      <li><b>Orthogonal patterns</b> (${T(R`s_p \cdot s_q = 0`)}): no crosstalk, perfect recall (the banana/lemon example).</li>
      <li><b>Not orthogonal</b>: store s<sub>1</sub> = (1, 1, 1, −1) → (1, −1), s<sub>2</sub> = (1, 1, −1, −1) → (−1, 1), s<sub>3</sub> = (1, 1, 1, 1) → (−1, 1). Then ${T(R`s_1 W = 4(1,-1) + 2(-1,1) + 2(-1,1) = (0, 0)`)}: s<sub>1</sub> cannot even recall its own partner.</li>
      <li>So a Hebb memory with n units can hold only a few patterns (roughly 0.14 n for a Hopfield net with random patterns), and they should be as different (orthogonal) as possible.</li>
      <li><b>Preview:</b> a <b>Hopfield network</b> is an auto-associative Hebb memory (W = Σ sᵀs with the diagonal set to 0) whose output is fed back as the next input until it stops changing. It is beyond this course, but it is built on exactly this rule.</li>
    </ul>`,
    tb: `
    <p>${T(R`x W = \sum_q (x \cdot s_q)\, t_q`)}. Store aana ${T('s_p')}-a recall pannum bodhu, ${T('q = p')} term ${T(R`n\, t_p`)} kudukkum (namma venum nu nenaikkura answer), matha ovvoru pair-um <b>crosstalk</b> ${T(R`(s_p \cdot s_q)\, t_q`)} add pannum.</p>
    <ul class="pts">
      <li><b>Orthogonal patterns</b> (${T(R`s_p \cdot s_q = 0`)}): crosstalk illa, perfect recall (banana/lemon example).</li>
      <li><b>Orthogonal illa</b>: s<sub>1</sub> = (1, 1, 1, −1) → (1, −1), s<sub>2</sub> = (1, 1, −1, −1) → (−1, 1), s<sub>3</sub> = (1, 1, 1, 1) → (−1, 1) store pannunga. Appo ${T(R`s_1 W = 4(1,-1) + 2(-1,1) + 2(-1,1) = (0, 0)`)}: s<sub>1</sub> thannoda jodi-yave recall panna mudiyaadhu.</li>
      <li>So n units irukura Hebb memory konjam patterns mattum dhaan vechukka mudiyum (random patterns-oda Hopfield net-ku kittatthatta 0.14 n), adhuvum mudinja alavu vera vera (orthogonal)-aa irukkanum.</li>
      <li><b>Preview:</b> <b>Hopfield network</b> = auto-associative Hebb memory (W = Σ sᵀs, diagonal 0), output-a thirumba input-aa kudukkum, maaradha varaikkum. Idhu indha course-ku veliya, aana idhe rule mela katnadhu.</li>
    </ul>`,
    help: { say: 'Recall of a stored pattern is the wanted term plus crosstalk from every other stored pair. Crosstalk is zero only for orthogonal inputs.',
      steps: [['Overlaps with s₁ = (1, 1, 1, −1).', R`s_1 \cdot s_1 = 4,\ \ s_1 \cdot s_2 = 1 + 1 - 1 + 1 = 2,\ \ s_1 \cdot s_3 = 1 + 1 + 1 - 1 = 2`], ['Recall s₁ through W = Σ sᵀt.', R`s_1 W = 4\,t_1 + 2\,t_2 + 2\,t_3`], ['Put in the targets.', R`4(1,-1) + 2(-1,1) + 2(-1,1) = (4-2-2,\ -4+2+2) = (0,0)`], ['Orthogonal case (banana/lemon) for comparison.', R`s_1 W = 4\,t_1 + 0\,t_2 = (4,-4)`]],
      answer: 'Non-orthogonal storage gives crosstalk; here s₁W = (0, 0) and the recall fails.',
      tg: { say: 'Store aana pattern-oda recall = venum nu nenaikkura term + matha ovvoru stored pair-la irundhu crosstalk. Orthogonal inputs-ku mattum crosstalk zero.',
        steps: ['s₁ = (1, 1, 1, −1)-oda overlaps.', 'W = Σ sᵀt vazhiyaa s₁ recall.', 'Targets-a podunga.', 'Compare panna orthogonal case (banana/lemon).'],
        answer: 'Non-orthogonal storage crosstalk kudukkum; inga s₁W = (0, 0), recall fail.' } },
    check: { q: 'Two stored input patterns have dot product 0. What does that mean for recall?', opts: [['They are identical', 'Rendum ore pattern'], ['No crosstalk: each is recalled perfectly', 'Crosstalk illa: ovvonnum perfect-aa recall aagum'], ['The memory is full', 'Memory full']], ans: 1,
      why: 'Crosstalk = (s_p · s_q) t_q = 0 for orthogonal patterns.', hint: 'Look at the crosstalk term.',
      tg: { q: 'Store aana rendu input patterns-oda dot product 0. Recall-ku adhu enna artham?', why: 'Orthogonal patterns-ku crosstalk = (s_p · s_q) t_q = 0.', hint: 'Crosstalk term-a paarunga.' } } },

  { k: 'Limits', t: 'Weights grow without bound: weight decay and Oja\'s rule', b: `
    <p>Repeat the AND pass again and again: every epoch adds the same (2, 2, −2), so after e epochs ${T(R`w = (2e, 2e),\ b = -2e`)} and ${T(R`\|(w, b)\| = 2\sqrt{3}\, e \approx 3.464\, e`)}. After 10 epochs the size is 34.64; it never stops. The classification does not change (only the direction of w matters), but in a real network the numbers explode, every neuron saturates, and in unsupervised Hebb (y = actual output) the growth feeds itself.</p>
    <div class="fbox">${T(R`\textbf{Weight decay: } \Delta w_i = \eta\, x_i\, y - \gamma\, w_i \qquad\qquad \textbf{Oja's rule: } \Delta w_i = \eta\, y\,(x_i - y\, w_i),\ \ y = \textstyle\sum_i w_i x_i`)}</div>
    <ul class="pts">
      <li><b>Weight decay</b> lets every weight "leak" a small fraction γ each step. Growth and leak balance: with η = 1, γ = 0.1 the AND weights level off near ${T(R`\|(w,b)\| \approx 9.2`)} instead of growing forever.</li>
      <li><b>Oja's rule</b> (1982) subtracts ${T(R`\eta\, y^2 w_i`)}: the weight vector settles at length 1 and points along the direction of greatest variance of the inputs (the first principal component). Hebb + normalisation = an unsupervised PCA neuron.</li>
    </ul>`,
    tb: `
    <p>AND pass-a thirumba thirumba pannunga: ovvoru epoch-um adhe (2, 2, −2)-a add pannum, so e epochs-ku appuram ${T(R`w = (2e, 2e),\ b = -2e`)}, ${T(R`\|(w, b)\| = 2\sqrt{3}\, e \approx 3.464\, e`)}. 10 epochs-ku appuram size 34.64; nikkave nikkaadhu. Classification maaradhu (w-oda direction mattum mukkiyam), aana real network-la numbers explode aagum, ovvoru neuron-um saturate aagum, unsupervised Hebb-la (y = actual output) growth thannaiye adhigam aakkum.</p>
    <div class="fbox">${T(R`\textbf{Weight decay: } \Delta w_i = \eta\, x_i\, y - \gamma\, w_i \qquad\qquad \textbf{Oja's rule: } \Delta w_i = \eta\, y\,(x_i - y\, w_i),\ \ y = \textstyle\sum_i w_i x_i`)}</div>
    <ul class="pts">
      <li><b>Weight decay</b>: ovvoru step-layum ovvoru weight-um chinna fraction γ "leak" aagum. Growth-um leak-um balance aagum: η = 1, γ = 0.1-la AND weights mudivillaama valaraama ${T(R`\|(w,b)\| \approx 9.2`)} kitta nikkum.</li>
      <li><b>Oja's rule</b> (1982) ${T(R`\eta\, y^2 w_i`)}-a kazhikkum: weight vector length 1-la settle aagi, inputs-oda adhiga variance direction-la (first principal component) point pannum. Hebb + normalisation = unsupervised PCA neuron.</li>
    </ul>`,
    help: { say: 'Plain Hebb only ever adds, so repeated presentation makes the weights grow linearly. A decay term subtracts a fraction of the weight and creates a balance point.',
      steps: [['One AND epoch adds:', R`\Delta(w_1, w_2, b) = (2, 2, -2)`], ['After e epochs:', R`(2e, 2e, -2e)`], ['Size after 10 epochs:', R`\sqrt{20^2 + 20^2 + 20^2} = 20\sqrt{3} = 34.64`], ['Decay balance for one weight that always gets +η·x·y = +a per step:', R`w^* = w^* + a - \gamma w^* \Rightarrow w^* = a/\gamma`], ['Oja: the extra term pulls back in proportion to y² w.', R`\Delta w = \eta\, y\, x - \eta\, y^2 w`]],
      answer: 'Without decay the size grows as 3.464 e (34.64 after 10 epochs); with decay it levels off.',
      tg: { say: 'Plain Hebb add mattum pannum, so thirumba thirumba kaattuna weights linear-aa valarum. Decay term weight-oda oru fraction-a kazhichu balance point uruvaakkum.',
        steps: ['Oru AND epoch add pannuradhu:', 'e epochs-ku appuram:', '10 epochs-ku appuram size:', 'Ovvoru step-um +a vaangura oru weight-ku decay balance:', 'Oja: extra term y² w alavukku pinnaadi izhukkum.'],
        answer: 'Decay illaama size 3.464 e-aa valarum (10 epochs-la 34.64); decay-oda nikkum.' } },
    check: { q: 'A weight gets +1 from the Hebb term every step and has decay γ = 0.2. Where does it settle?', opts: ['0.2', '1', '5'], ans: 2,
      why: 'At balance the growth equals the leak: 1 = 0.2 w*, so w* = 1 / 0.2 = 5.', hint: 'Set Δw = 0: a − γw = 0.',
      tg: { q: 'Oru weight ovvoru step-um Hebb term-la +1 vaangudhu, decay γ = 0.2. Adhu enga settle aagum?', why: 'Balance-la growth = leak: 1 = 0.2 w*, so w* = 1 / 0.2 = 5.', hint: 'Δw = 0 vechu: a − γw = 0.' } } },

  { k: 'Compare', t: 'Hebb vs perceptron vs delta rule, and the biology', b: `
    ${COMPARE_EN}
    <ul class="pts">
      <li><b>Biologically plausible:</b> a synapse only "sees" the activity of the two neurons it joins. Hebb uses exactly that local information; no error has to travel back from the output (unlike backpropagation in Unit V).</li>
      <li><b>Unsupervised flavour:</b> if y is the neuron's own output instead of a teacher's target, Hebb finds correlations in the data by itself (with Oja's fix it finds the principal component).</li>
      <li>Topic 37 develops the perceptron and delta rules in detail.</li>
    </ul>`,
    tb: `
    ${COMPARE_TG}
    <ul class="pts">
      <li><b>Biology-kku porundhum:</b> oru synapse adhu inaikkura rendu neurons-oda activity-a mattum dhaan "paakkum". Hebb andha local information-a mattum use pannum; output-la irundhu error pinnaadi poga vendiyadhilla (Unit V backpropagation maadhiri illa).</li>
      <li><b>Unsupervised flavour:</b> teacher target-ku badhila neuron-oda own output y-na, Hebb data-la correlations-a thaane kandupidikkum (Oja fix-oda principal component-a kandupidikkum).</li>
      <li>Topic 37 perceptron, delta rules-a detail-aa paakkum.</li>
    </ul>`,
    help: { say: 'All three rules have the form Δw = η × (something) × x. Hebb uses the target itself, the perceptron uses the error of the step output, the delta rule uses the error of the linear output.',
      steps: [['Row (1, −1), t = −1, current w = (1, 1), b = 1 (AND after row 1). Hebb:', R`\Delta w = t\,x = (-1, 1)`], ['Perceptron: net = 1 − 1 + 1 = 1 → y = 1 ≠ t.', R`\Delta w = (t - y)\, x = (-2)(1, -1) = (-2, 2)`], ['Delta rule (η = 1 for comparison): y_in = 1.', R`\Delta w = (t - y_{in})\, x = (-2)(1, -1) = (-2, 2)`], ['Row (1, 1), t = 1 with the same weights: net = 3, correct.', R`\text{Hebb } (1,1),\ \ \text{perceptron } (0,0),\ \ \text{delta } (1-3)(1,1) = (-2,-2)`]],
      answer: 'Hebb changes w even when the output is already right; the perceptron changes nothing when right; the delta rule moves y_in toward t.',
      tg: { say: 'Moonu rules-um Δw = η × (edho onnu) × x form. Hebb target-a appadiye use pannum, perceptron step output error-a, delta rule linear output error-a use pannum.',
        steps: ['Row (1, −1), t = −1, ippo w = (1, 1), b = 1 (row 1-ku appuram AND). Hebb:', 'Perceptron: net = 1 − 1 + 1 = 1 → y = 1 ≠ t.', 'Delta rule (compare-ku η = 1): y_in = 1.', 'Adhe weights-oda row (1, 1), t = 1: net = 3, sari.'],
        answer: 'Output already sari-aa irundhaalum Hebb w-a maathum; sari-na perceptron onnum maathaadhu; delta rule y_in-a t pakkam nagatthum.' } },
    check: { q: 'Which rule changes the weights even when the output is already correct?', opts: [['Hebb rule', 'Hebb rule'], ['Perceptron rule', 'Perceptron rule'], ['Neither', 'Rendum illa']], ans: 0,
      why: 'Hebb always adds η·x·t; it never looks at the output. The perceptron rule has t − y = 0 when correct.', hint: 'Which rule has no error term?',
      tg: { q: 'Output already sari-aa irundhaalum endha rule weights-a maathum?', why: 'Hebb eppovum η·x·t add pannum; output-a paakkave paakkaadhu. Sari-na perceptron-la t − y = 0.', hint: 'Endha rule-la error term illa?' } } },

  { k: 'Watch out', t: 'Common mistakes in Hebb problems', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Binary 0/1 inputs or targets</td><td>Rows with 0 add nothing; AND gives w = (1, 1), b = 1 and fails 3 rows.</td><td>Convert to bipolar: 0 → −1</td></tr>
    <tr><td>Forgetting the bias update</td><td>The line passes through the origin; AND cannot be separated.</td><td>Δb = η t on every row</td></tr>
    <tr><td>Using the computed output y = f(net) instead of t</td><td>That is unsupervised Hebb: the net learns from its own guesses, not from the targets.</td><td>Supervised Hebb net: y = t</td></tr>
    <tr><td>Using t − y (error)</td><td>That is the perceptron rule (Topic 35), not Hebb.</td><td>Δw = η x t, no error</td></tr>
    <tr><td>Running several epochs "to improve"</td><td>Weights only scale up (2e, 2e, −2e); no new information.</td><td>One pass is the Hebb net</td></tr>
    <tr><td>Outer product the wrong way round (t ᵀ s)</td><td>W has the wrong shape; x·W fails.</td><td>W is (input length) × (output length): sᵀt</td></tr>
    <tr><td>Skipping the test table</td><td>You cannot show the net works (or fails).</td><td>Compute net and y for every row</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Binary 0/1 inputs illa targets</td><td>0 irukura rows edhuvum add pannaadhu; AND w = (1, 1), b = 1 kuduthu 3 rows fail.</td><td>Bipolar-aa maathunga: 0 → −1</td></tr>
    <tr><td>Bias update marandhadhu</td><td>Line origin vazhiyaa pogum; AND-a pirikka mudiyaadhu.</td><td>Ovvoru row-layum Δb = η t</td></tr>
    <tr><td>t-ku badhila calculate panna output y = f(net)</td><td>Adhu unsupervised Hebb: net targets-la irundhu illa, adhoda own guesses-la irundhu kathukkum.</td><td>Supervised Hebb net: y = t</td></tr>
    <tr><td>t − y (error) use pannradhu</td><td>Adhu perceptron rule (Topic 35), Hebb illa.</td><td>Δw = η x t, error illa</td></tr>
    <tr><td>"Improve" panna niraiya epochs</td><td>Weights scale up mattum aagum (2e, 2e, −2e); pudhu information illa.</td><td>Oru pass dhaan Hebb net</td></tr>
    <tr><td>Outer product thalaikeezha (tᵀs)</td><td>W-oda shape thappu; x·W fail.</td><td>W = (input length) × (output length): sᵀt</td></tr>
    <tr><td>Test table skip pannradhu</td><td>Net work aagudhu (illa fail) nu kaatta mudiyaadhu.</td><td>Ovvoru row-kkum net, y kandupidinga</td></tr></table>`,
    help: { say: 'Most mistakes are coding (0/1 instead of ±1), forgetting the bias, or mixing up Hebb with the perceptron rule.',
      steps: [['Binary AND (mistake):', R`w = (1, 1),\ b = 1,\ \text{net}(0,0) = 1 \Rightarrow y = 1 \ne 0`], ['Bipolar AND (fixed):', R`w = (2, 2),\ b = -2`], ['No bias (mistake): weights alone.', R`w = (2, 2):\ \text{net}(1,-1) = 0 \Rightarrow y = 1 \ne -1`], ['Three epochs instead of one:', R`(6, 6, -6) = 3 \times (2, 2, -2)`]],
      answer: 'Use ±1, update the bias, use t (not an error), one pass, then verify.',
      tg: { say: 'Perumbaalum mistakes: coding (±1-ku badhila 0/1), bias marakkuradhu, illa Hebb-a perceptron rule-oda kuzhappuradhu.',
        steps: ['Binary AND (mistake):', 'Bipolar AND (fix):', 'Bias illaama (mistake): weights mattum.', 'Oru epoch-ku badhila moonu:'],
        answer: '±1 use pannunga, bias update pannunga, t use pannunga (error illa), oru pass, appuram verify.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the Hebb training loop, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run the AND training loop. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the current row and the table printed so far. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'AND training loop-a run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> ippo row, ippo varaikkum print aana table. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop visits the 4 rows; each visit adds x1·t, x2·t and t to w1, w2 and b, then prints the running weights. The last line printed is the trained net.',
      symbols: [['<code>(x1, x2), t</code>', L2s('one training row unpacked from zip(X, T)', 'zip(X, T)-la irundhu pirichu edutha oru training row'), '(1, −1), −1'], ['<code>w1, w2, b</code>', L2s('the running weights and bias', 'running weights, bias'), '0 → 2, 2, −2'], ['<code>eta</code>', L2s('learning rate', 'learning rate'), '1']],
      steps: [['Row 1.', R`(0,0,0) + (1,1,1) = (1,1,1)`], ['Row 2.', R`(1,1,1) + (-1,1,-1) = (0,2,0)`], ['Row 3.', R`(0,2,0) + (1,-1,-1) = (1,1,-1)`], ['Row 4.', R`(1,1,-1) + (1,1,-1) = (2,2,-2)`]],
      answer: 'The last printed line is "-1 -1 -1 -> 2 2 -2".',
      tg: { say: 'Loop 4 rows-ayum visit pannum; ovvoru visit-um w1, w2, b-la x1·t, x2·t, t add panni, running weights print pannum. Kadaisiya print aana line = train aana net.',
        steps: ['Row 1.', 'Row 2.', 'Row 3.', 'Row 4.'],
        answer: 'Kadaisi print line "-1 -1 -1 -> 2 2 -2".' } } },
];

/* ---------- Maths lab ---------- */
/* the part of the line w1·x + w2·y + b = 0 inside the square [lo, hi]², or null */
const clipLine = (w1, w2, b, lo = -1.6, hi = 1.6) => {
  const pts = [];
  if (Math.abs(w2) > 1e-9) [lo, hi].forEach(x => { const y = -(b + w1 * x) / w2; if (y >= lo - 1e-9 && y <= hi + 1e-9) pts.push([x, y]); });
  if (Math.abs(w1) > 1e-9) [lo, hi].forEach(y => { const x = -(b + w2 * y) / w1; if (x >= lo - 1e-9 && x <= hi + 1e-9) pts.push([x, y]); });
  if (pts.length < 2) return null;
  let best = [pts[0], pts[1]], d = -1;
  pts.forEach(p => pts.forEach(q => { const dd = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (dd > d){ d = dd; best = [p, q]; } }));
  return d > 1e-9 ? { x1: best[0][0], y1: best[0][1], x2: best[1][0], y2: best[1][1], color: '#d97706', width: 3, dash: true } : null;
};
/* size of (w, b) after each epoch of AND, with per-step decay γ */
const growth = (eta, gamma, E) => { let w = [0, 0], b = 0; const out = [0];
  for (let e = 0; e < E; e++){ BIP.forEach((x, i) => { const t = GATES.AND[i]; w = w.map((v, j) => v + eta * x[j] * t - gamma * v); b = b + eta * t - gamma * b; }); out.push(Math.sqrt(w[0] ** 2 + w[1] ** 2 + b ** 2)); }
  return out; };
/* recall with W = Σ s^T s (diagonal kept): y_in = Σ_q (x·s_q) s_q */
const recallVec = (S, x) => { const yin = x.map(() => 0); S.forEach(s => { const o = dot(x, s); s.forEach((v, i) => { yin[i] += o * v; }); }); return { yin, y: yin.map(sgn) }; };
const same = (a, b) => a.every((v, i) => v === b[i]);
const flipRate = (S, k, trials = 40, seed = 11) => { const r = rng(seed + 97 * k); let ok = 0; const n = S[0].length;
  for (let t = 0; t < trials; t++){ const idx = shuffled(n, r).slice(0, k), x = S[0].slice(); idx.forEach(i => { x[i] = -x[i]; }); if (same(recallVec(S, x).y, S[0])) ok++; }
  return 100 * ok / trials; };

const MATHLAB = [
  { t: 'Binary or bipolar? Watch what is learned', tag: 'Coding',
    intro: { word: 'Bipolar coding', plain: 'Writing "off / no" as −1 instead of 0. Then an "off" input or a "no" answer still multiplies into something, so every training row teaches the weights.',
      maths: `${T(R`\Delta w_i = \eta\, x_i\, t`)} is 0 whenever ${T('x_i = 0')} or ${T('t = 0')}. With ±1 the product is never 0.`,
      ml: 'Hebb nets, associative memories and Hopfield nets all use bipolar units. Modern nets often centre their inputs around 0 for a similar reason.',
      eg: 'AND with 0/1 everywhere: w = (1, 1), b = 1, 1 of 4 correct. AND with ±1: w = (2, 2), b = −2, 4 of 4.',
      tg: { plain: '"Off / illa"-va 0-ku badhila −1-aa ezhudhuradhu. Appo "off" input illa "illa" answer kooda edho onna multiply pannum, so ovvoru training row-um weights-ku solli kudukkum.',
        maths: `${T('x_i = 0')} illa ${T('t = 0')}-na ${T(R`\Delta w_i = \eta\, x_i\, t`)} = 0. ±1-la product eppovum 0 illa.`,
        ml: 'Hebb nets, associative memories, Hopfield nets ellam bipolar units use pannum. Modern nets-um idhe maadhiri reason-ukkaaga inputs-a 0-a sutthi centre pannum.',
        eg: 'Ellame 0/1-la AND: w = (1, 1), b = 1, 4-la 1 sari. ±1-la AND: w = (2, 2), b = −2, 4-um sari.' } },
    say: 'Pick a gate, then switch the <b>input coding</b> and the <b>target coding</b> between binary (0/1) and bipolar (±1). The table shows every Δ, the graph shows the learned line, and the verdict tells you how many rows the net gets right.',
    say_tg: 'Oru gate choose pannunga, appuram <b>input coding</b>, <b>target coding</b>-a binary (0/1), bipolar (±1)-ku maathunga. Table ovvoru Δ-vaiyum kaattum, graph kathukitta line-a kaattum, net evlo rows sari-aa sollum nu verdict sollum.',
    widget(el){
      el.innerHTML = `<div class="chips" data-grp="g">${['AND', 'OR', 'XOR'].map(g => `<button data-g="${g}">${g}</button>`).join('')}</div>
        <div class="chips" data-grp="ic"><span class="stepinfo">${L2('inputs:', 'inputs:')}</span><button data-ic="bin">0 / 1</button><button data-ic="bip">−1 / +1</button></div>
        <div class="chips" data-grp="tc"><span class="stepinfo">${L2('targets:', 'targets:')}</span><button data-tc="bin">0 / 1</button><button data-tc="bip">−1 / +1</button></div>
        <div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('4 of 4 correct: safe to use', '4-um sari: use pannalaam')}</span><span class="z-mid">⚠ ${L2('3 of 4: careful', '3 / 4: care-aa')}</span><span class="z-bad">❌ ${L2('2 or fewer: not safe', '2 illa kammi: safe illa')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div>
        <div class="outlab">${L2('All four codings for this gate (impact table)', 'Indha gate-ku naalu codings (impact table)')}</div><div class="imp"></div>`;
      let g = 'AND', ic = 'bin', tc = 'bin';
      const solve = (gate, inC, tC) => { const X = inC === 'bip' ? BIP : BIN, Tt = GATES[gate].map(t => tC === 'bip' ? t : toBin(t)), r = hebbRun(X, Tt); const ok = X.filter((x, i) => act(netOf(r.w, r.b, x), tC === 'bip') === Tt[i]).length; return { X, Tt, r, ok }; };
      const go = () => {
        el.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === g));
        el.querySelectorAll('[data-ic]').forEach(b => b.classList.toggle('on', b.dataset.ic === ic));
        el.querySelectorAll('[data-tc]').forEach(b => b.classList.toggle('on', b.dataset.tc === tc));
        const s = solve(g, ic, tc), { X, Tt, r, ok } = s;
        const line = clipLine(r.w[0], r.w[1], r.b);
        const pts = X.map((x, i) => ({ x: x[0], y: x[1], r: 9, color: Tt[i] > 0 ? '#0f766e' : '#c9403a', label: `t = ${Tt[i]}${act(netOf(r.w, r.b, x), tc === 'bip') === Tt[i] ? ' ✓' : ' ✗'}` }));
        pl.draw({ points: pts, segs: line ? [line] : [] });
        const z = ok === 4 ? 'ok' : ok === 3 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${ok} of 4 correct.</b> Every row taught the weights something: safe to use.`, `✅ <b>4-la ${ok} sari.</b> Ovvoru row-um weights-ku edho solli kuduthudhu: use pannalaam.`)
          : z === 'mid' ? L2(`⚠ <b>${ok} of 4 correct.</b> Some rows had a 0 and taught nothing; the net misses a row.`, `⚠ <b>4-la ${ok} sari.</b> Sila rows-la 0 irundhu edhuvum solli kudukkala; net oru row-a miss pannudhu.`)
          : L2(`❌ <b>${ok} of 4 correct.</b> ${g === 'XOR' ? 'XOR is not linearly separable: no single neuron can do it.' : 'Most rows were zeros and taught nothing: not safe.'}`, `❌ <b>4-la ${ok} sari.</b> ${g === 'XOR' ? 'XOR linearly separable illa: endha single neuron-um panna mudiyaadhu.' : 'Perumbaalum rows zeros, edhuvum solli kudukkala: safe illa.'}`)}</div>`;
        const zeroRows = r.rows.filter(o => o.dw.every(v => v === 0) && o.db === 0).length;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">w = (${r.w.map(nf).join(', ')}), b = ${nf(r.b)}</div>${tex(`w_1 = \\textstyle\\sum x_1 t = ${r.rows.map(o => `(${nf(o.x[0])})(${nf(o.t)})`).join(' + ')} = ${nf(r.w[0])}`)}${tex(`w_2 = \\textstyle\\sum x_2 t = ${r.rows.map(o => `(${nf(o.x[1])})(${nf(o.t)})`).join(' + ')} = ${nf(r.w[1])}`)}${tex(`b = \\textstyle\\sum t = ${r.rows.map(o => nf(o.t)).join(' + ').replace(/\+ -/g, '- ')} = ${nf(r.b)}`)}
          <p class="stepinfo">${L2(`Rows that changed nothing at all: <b>${zeroRows}</b>.`, `Edhuvum maathaadha rows: <b>${zeroRows}</b>.`)}</p>${hebbTable(X, Tt)}${verifyTable(X, Tt, r.w, r.b, tc === 'bip')}`;
        const combos = [['bin', 'bin'], ['bin', 'bip'], ['bip', 'bin'], ['bip', 'bip']];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('inputs', 'inputs')}</th><th>${L2('targets', 'targets')}</th><th>w1, w2, b</th><th>${L2('correct', 'sari')}</th><th>zone</th></tr>${combos.map(([a, c]) => { const q = solve(g, a, c); return `<tr class="${a === ic && c === tc ? 'cur' : ''}"><td>${a === 'bip' ? '±1' : '0/1'}</td><td>${c === 'bip' ? '±1' : '0/1'}</td><td>${q.r.w.map(nf).join(', ')}, ${nf(q.r.b)}</td><td>${q.ok} / 4</td><td>${q.ok === 4 ? '✅' : q.ok === 3 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1.6, 1.6], y: [-1.6, 1.6], xlabel: 'x1', ylabel: 'x2', w: 520, h: 420 });
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (GATES[b.dataset.g]) g = b.dataset.g; go(); });
      el.querySelectorAll('[data-ic]').forEach(b => b.onclick = () => { if (b.dataset.ic === 'bin' || b.dataset.ic === 'bip') ic = b.dataset.ic; go(); });
      el.querySelectorAll('[data-tc]').forEach(b => b.onclick = () => { if (b.dataset.tc === 'bin' || b.dataset.tc === 'bip') tc = b.dataset.tc; go(); });
      go();
    } },

  { t: 'Learning rate and weight growth', tag: 'Growth',
    intro: { word: 'Unbounded weight growth', plain: 'Plain Hebb only adds. Show the same data again and again and the weights keep getting bigger, like a savings account that never stops collecting interest.',
      maths: `One AND epoch adds ${T(R`\eta(2, 2, -2)`)}, so after e epochs ${T(R`\|(w,b)\| = 2\sqrt{3}\,\eta\, e`)}. With decay ${T(R`\Delta w = \eta x t - \gamma w`)} the size levels off.`,
      ml: 'Exploding weights saturate neurons and overflow numbers. Weight decay (L2 regularisation) is still used in every deep-learning optimiser today.',
      eg: 'η = 1: 34.64 after 10 epochs without decay; with γ = 0.1 it settles near 9.2.',
      tg: { plain: 'Plain Hebb add mattum pannum. Adhe data-va thirumba thirumba kaattuna weights periyadhaagite pogum, interest nikkaama yerura savings account maadhiri.',
        maths: `Oru AND epoch ${T(R`\eta(2, 2, -2)`)} add pannum, so e epochs-ku appuram ${T(R`\|(w,b)\| = 2\sqrt{3}\,\eta\, e`)}. Decay-oda ${T(R`\Delta w = \eta x t - \gamma w`)} size oru alavula nikkum.`,
        ml: 'Explode aagura weights neurons-a saturate panni numbers-a overflow pannum. Weight decay (L2 regularisation) innaikkum ella deep-learning optimiser-layum use aagudhu.',
        eg: 'η = 1: decay illaama 10 epochs-la 34.64; γ = 0.1-oda 9.2 kitta settle aagum.' } },
    say: 'Move <b>η</b>, the number of <b>epochs</b> and the decay <b>γ</b>. Blue = plain Hebb, green = Hebb with decay. The coloured bands are the zones for the size of the weights. Then take the tour.',
    say_tg: '<b>η</b>, <b>epochs</b> ennikkai, decay <b>γ</b>-a nagatthunga. Blue = plain Hebb, green = decay-oda Hebb. Colour bands = weights size-kkaana zones. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('size < 10: safe', 'size < 10: safe')}</span><span class="z-mid">⚠ ${L2('10 to 50: growing, careful', '10–50: valarudhu, care-aa')}</span><span class="z-bad">❌ ${L2('> 50: exploding, not safe', '> 50: explode, safe illa')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Size of (w, b) after some epochs (impact table)', 'Sila epochs-ku appuram (w, b) size (impact table)')}</div><div class="imp"></div>`;
      let eta = 1, gamma = 0.1, E = 10;
      const HB = ymax => [{ y1: 0, y2: 10, color: '#0f766e', label: '✅' }, { y1: 10, y2: 50, color: '#d97706', label: '⚠' }, { y1: 50, y2: ymax, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 50], y: [0, 120], xlabel: 'epochs', ylabel: 'size of (w, b)', hbands: HB(120) });
      const curves = () => { const p = growth(eta, 0, 50), d = growth(eta, gamma, 50), ymax = Math.max(60, Math.ceil(Math.max(...p) * 1.08 / 10) * 10);
        const toSegs = (a, c, dash) => a.slice(1).map((v, i) => ({ x1: i, y1: a[i], x2: i + 1, y2: v, color: c, width: 2.5, dash })); return { p, d, ymax, segs: toSegs(p, '#2e44b8').concat(toSegs(d, '#0f766e')) }; };
      const go = () => {
        const c = curves(), vp = c.p[E], vd = c.d[E], v = gamma > 0 ? vd : vp;
        pl.draw({ y: [0, c.ymax], hbands: HB(c.ymax), segs: c.segs, points: [{ x: E, y: vp, color: '#2e44b8', label: `Hebb ${f2(vp)}`, left: E > 35 }, { x: E, y: vd, color: '#0f766e', label: `decay ${f2(vd)}`, left: E > 35 }], vlines: [{ x: E, label: `e = ${E}` }] });
        const z = v < 10 ? 'ok' : v < 50 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Size ${f2(v)} after ${E} epochs: <b>safe</b>.`, `✅ ${E} epochs-ku appuram size ${f2(v)}: <b>safe</b>.`) : z === 'mid' ? L2(`⚠ Size ${f2(v)}: growing, <b>careful</b>. ${gamma > 0 ? 'Decay is slowing it.' : 'Without decay it never stops.'}`, `⚠ Size ${f2(v)}: valarudhu, <b>care-aa</b>. ${gamma > 0 ? 'Decay adha slow pannudhu.' : 'Decay illaama nikkave nikkaadhu.'}`) : L2(`❌ Size ${f2(v)}: <b>exploding</b>. Use a smaller η or add decay γ.`, `❌ Size ${f2(v)}: <b>explode</b> aagudhu. Chinna η illa decay γ podunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('plain', 'plain')} ${f2(vp)} · ${L2('decay', 'decay')} ${f2(vd)}</div>${tex(`\\|(w,b)\\| = 2\\sqrt{3}\\,\\eta\\,e = 3.464 \\times ${nf(eta)} \\times ${E} = ${f2(vp)}`)}<p class="stepinfo">${L2(`Decay γ = ${nf(gamma)} per step (curve computed step by step). The class of every input is the same for both: only the size differs.`, `Decay γ = ${nf(gamma)} ovvoru step-kkum (curve step by step calculate pannadhu). Rendulayum ovvoru input-oda class same: size mattum vera.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>epochs</th><th>${L2('plain Hebb', 'plain Hebb')}</th><th>${L2(`decay γ = ${nf(gamma)}`, `decay γ = ${nf(gamma)}`)}</th><th>zone (${gamma > 0 ? L2('decay', 'decay') : L2('plain', 'plain')})</th></tr>${[1, 5, 10, 20, 30, 50].map(e => { const a = c.p[e], d = c.d[e], vv = gamma > 0 ? d : a; return `<tr class="${e === E ? 'cur' : ''}"><td>${e}</td><td>${f2(a)}</td><td>${f2(d)}</td><td>${vv < 10 ? '✅' : vv < 50 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η (learning rate)', min: 0.1, max: 2, step: 0.1, value: eta, onInput: v => { eta = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'epochs e', min: 1, max: 50, step: 1, value: E, fmt: v => String(v), onInput: v => { E = Math.round(v); go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'decay γ', min: 0, max: 0.3, step: 0.01, value: gamma, onInput: v => { gamma = v; go(); } });
      go();
      const p1 = growth(1, 0, 50), d1 = growth(1, 0.1, 50), sg1 = a => a.slice(1).map((v, i) => ({ x1: i, y1: a[i], x2: i + 1, y2: v, color: a === p1 ? '#2e44b8' : '#0f766e', width: 2.5 }));
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One pass = the Hebb net.</b> After 1 epoch: w = (2, 2), b = −2, size 2√3 = 3.46.', '<b>1 · Oru pass = Hebb net.</b> 1 epoch-ku appuram: w = (2, 2), b = −2, size 2√3 = 3.46.'), tex: R`\|(2, 2, -2)\| = \sqrt{12} = 3.464`,
          draw: { y: [0, 180], hbands: HB(180), segs: [], points: [{ x: 1, y: p1[1], label: '3.46' }] } },
        { t: L2('<b>2 · More epochs, straight line up.</b> Each epoch adds the same 3.464: 34.64 after 10, 173.2 after 50.', '<b>2 · Adhiga epochs, straight-aa mela.</b> Ovvoru epoch-um adhe 3.464 add: 10-la 34.64, 50-la 173.2.'), tex: R`\|(w,b)\|_e = 3.464\, e`,
          draw: { y: [0, 180], hbands: HB(180), segs: sg1(p1), points: [{ x: 10, y: p1[10], label: '34.64' }, { x: 50, y: p1[50], label: '173.2', left: true }] } },
        { t: L2('<b>3 · Decay γ = 0.1 adds a leak.</b> The green curve bends and levels off near 9.2: growth and leak balance.', '<b>3 · Decay γ = 0.1 oru leak add pannum.</b> Green curve valanju 9.2 kitta nikkum: growth-um leak-um balance.'), tex: R`w \leftarrow w + \eta x t - \gamma w`,
          draw: { y: [0, 180], hbands: HB(180), segs: sg1(p1).concat(sg1(d1)), points: [{ x: 50, y: d1[50], color: '#0f766e', label: f2(d1[50]), left: true }] } },
        { t: L2('<b>4 · The decision does not change.</b> (2, 2, −2) and (20, 20, −20) give the same sign of net for every input: only the size grows. That is why one pass is enough for a Hebb net.', '<b>4 · Decision maaradhu.</b> (2, 2, −2), (20, 20, −20) ella input-kkum net-oda sign same: size mattum valarudhu. Adhanaala Hebb net-ku oru pass podhum.'), tex: R`\operatorname{sign}(10\,\text{net}) = \operatorname{sign}(\text{net})`,
          draw: { y: [0, 180], hbands: HB(180), segs: sg1(p1).concat(sg1(d1)), points: [{ x: 10, y: p1[10], label: '(20, 20, −20)' }, { x: 1, y: p1[1], label: '(2, 2, −2)' }] } },
      ], { title: L2('How the growth works on this graph', 'Indha graph-la growth epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Associative memory: how much noise can it repair?', tag: 'Recall',
    intro: { word: 'Noise tolerance of a Hebb memory', plain: 'Flip some pixels of a stored letter and ask the memory to give the letter back. A few flips are repaired; too many and the memory gives a wrong or mixed answer.',
      maths: `${T(R`W = \sum_q s_q^{T} s_q`)}, recall ${T(R`y = \operatorname{sign}(xW) = \operatorname{sign}\big(\sum_q (x \cdot s_q)\, s_q\big)`)}. Each stored letter votes with weight ${T(R`x \cdot s_q`)}.`,
      ml: 'This is content-addressable memory: you find a memory by a part of its content, not by an address. Hopfield networks use the same W.',
      eg: 'With only the letter T stored (25 pixels) the recall is perfect while fewer than half the pixels are flipped (x·s > 0).',
      tg: { plain: 'Store aana letter-oda sila pixels-a flip panni, memory-kitta letter-a thirumba kekkunga. Konjam flips sari aagum; romba adhigam-na memory thappaana illa kalandha answer kudukkum.',
        maths: `${T(R`W = \sum_q s_q^{T} s_q`)}, recall ${T(R`y = \operatorname{sign}\big(\sum_q (x \cdot s_q)\, s_q\big)`)}. Ovvoru stored letter-um ${T(R`x \cdot s_q`)} weight-oda vote pannum.`,
        ml: 'Idhu content-addressable memory: address vechu illa, content-oda oru part vechu memory-a kandupidikkalaam. Hopfield networks-um idhe W use pannum.',
        eg: 'T letter mattum store aana (25 pixels), paadhi pixels-ku kammi flip aagura varaikkum recall perfect (x·s > 0).' } },
    say: 'Choose how many letters are stored, then move <b>flips</b>. You see the noisy T, the recalled pattern (red = wrong pixel), and the success rate over 40 random noisy copies for every number of flips.',
    say_tg: 'Evlo letters store aagirukku nu choose panni, <b>flips</b>-a nagatthunga. Noisy T, recall aana pattern (red = thappaana pixel), ovvoru flips ennikkai-kkum 40 random noisy copies-la success rate — ellam theriyum.',
    widget(el){
      const SETS = [['T'], ['T', 'L'], ['T', 'L', 'H'], ['T', 'L', 'H', 'O']];
      el.innerHTML = `<div class="chips">${SETS.map((s, i) => `<button data-k="${i}">${L2('stored', 'store')}: ${s.join(' + ')}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('success ≥ 90%: safe', 'success ≥ 90%: safe')}</span><span class="z-mid">⚠ ${L2('50–90%: careful', '50–90%: care-aa')}</span><span class="z-bad">❌ ${L2('< 50%: not safe', '< 50%: safe illa')}</span></div></div><div><div class="sl"></div><div class="grids"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Success rate for each number of flips (impact table)', 'Ovvoru flips ennikkai-kkum success rate (impact table)')}</div><div class="imp"></div>`;
      let set = 1, k = 4;
      const HB = [{ y1: 90, y2: 105, color: '#0f766e', label: '✅' }, { y1: 50, y2: 90, color: '#d97706', label: '⚠' }, { y1: 0, y2: 50, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 13], y: [0, 105], xlabel: 'pixels flipped (of 25)', ylabel: 'recall success %', hbands: HB });
      const go = () => {
        el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === set));
        const names = SETS[set], S = names.map(letterVec), rates = [...Array(13).keys()].map(j => flipRate(S, j));
        const order = shuffled(25, rng(5)), x = S[0].slice(); order.slice(0, k).forEach(i => { x[i] = -x[i]; });
        const rc = recallVec(S, x), okk = same(rc.y, S[0]), wrong = rc.y.map((v, i) => v !== S[0][i]);
        pl.draw({ segs: rates.slice(1).map((v, j) => ({ x1: j, y1: rates[j], x2: j + 1, y2: v, color: '#2e44b8', width: 2.5 })), points: rates.map((v, j) => ({ x: j, y: v, r: j === k ? 8 : 4, color: j === k ? '#d97706' : '#2e44b8', label: j === k ? `${nf(v)}%` : '' })), vlines: [{ x: k, label: `${k} flips` }] });
        el.querySelector('.grids').innerHTML = `<div class="pickrow" style="gap:14px"><div><div class="lhead">${L2('stored T', 'store aana T')}</div>${gridHTML(S[0], 5)}</div><div><div class="lhead">${L2(`noisy (${k} flipped)`, `noisy (${k} flip)`)}</div>${gridHTML(x, 5, { diff: x.map((v, i) => v !== S[0][i]) })}</div><div><div class="lhead">${L2('recalled', 'recall')}</div>${gridHTML(rc.y, 5, { diff: wrong })}</div></div>`;
        const rate = rates[k], z = rate >= 90 ? 'ok' : rate >= 50 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${L2(`${okk ? '✓ This copy was repaired exactly.' : `✗ This copy came back with ${wrong.filter(Boolean).length} wrong pixel(s).`} Over 40 random copies with ${k} flips: <b>${nf(rate)}%</b> recalled.`, `${okk ? '✓ Indha copy sariyaa repair aachu.' : `✗ Indha copy ${wrong.filter(Boolean).length} thappaana pixel(s)-oda vandhuchu.`} ${k} flips-oda 40 random copies-la: <b>${nf(rate)}%</b> recall.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`x W = ${names.map((n, q) => `(${dot(x, S[q])})\\,s_{${n}}`).join(' + ')}`)}<p class="stepinfo">${L2('Overlaps of the stored letters with T (crosstalk):', 'Store aana letters-ku T-oda overlap (crosstalk):')} ${names.map((n, q) => `T·${n} = ${dot(S[0], S[q])}`).join(', ')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>flips</th>${[0, 2, 4, 6, 8, 10, 12].map(j => `<th>${j}</th>`).join('')}</tr><tr><td>${L2('success', 'success')}</td>${[0, 2, 4, 6, 8, 10, 12].map(j => `<td class="${j === k ? 'cur' : ''}" style="${j === k ? 'background:#fff3d6;font-weight:700' : ''}">${nf(rates[j])}% ${rates[j] >= 90 ? '✅' : rates[j] >= 50 ? '⚠' : '❌'}</td>`).join('')}</tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'flips', min: 0, max: 12, step: 1, value: k, fmt: v => String(v), onInput: v => { k = Math.round(v); go(); } });
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const v = +b.dataset.k; if (v >= 0 && v < SETS.length) set = v; go(); });
      go();
    } },

  { t: 'Pattern editor: store two patterns, test a third', tag: 'Orthogonality',
    intro: { word: 'Orthogonality and crosstalk', plain: 'Two stored patterns that share about half their pixels do not disturb each other. Patterns that are very alike blur together in memory.',
      maths: `${T(R`xW = (x \cdot A)\,A + (x \cdot B)\,B`)}. When ${T(R`A \cdot B = 0`)} the patterns are orthogonal and recalling A gets no crosstalk from B.`,
      ml: 'The same reason makes one-hot codes and well-spread embeddings easy to store and separate.',
      eg: '4 × 4 patterns (16 pixels): A·B = 0 is ideal; |A·B| = 12 means they differ in only 2 pixels and will be confused.',
      tg: { plain: 'Kittatthatta paadhi pixels share pannura rendu stored patterns onnukkonnu disturb pannaadhu. Romba similar-aana patterns memory-la kalandhu poidum.',
        maths: `${T(R`xW = (x \cdot A)\,A + (x \cdot B)\,B`)}. ${T(R`A \cdot B = 0`)}-na patterns orthogonal, A-va recall pannum bodhu B-la irundhu crosstalk illa.`,
        ml: 'Adhe reason-aala one-hot codes, nalla spread aana embeddings store panna, pirikka easy.',
        eg: '4 × 4 patterns (16 pixels): A·B = 0 best; |A·B| = 12 na 2 pixels-la mattum vera, kuzhambum.' } },
    say: 'Click the cells of <b>A</b>, <b>B</b> and the test pattern <b>x</b> to switch them between +1 (dark) and −1 (light). The memory stores A and B; you see A·B, the votes x·A and x·B, and what the memory recalls for x.',
    say_tg: '<b>A</b>, <b>B</b>, test pattern <b>x</b>-oda cells-a click panni +1 (dark), −1 (light)-ku maathunga. Memory A, B-a store pannum; A·B, votes x·A, x·B, x-ku memory enna recall pannudhu — ellam theriyum.',
    widget(el){
      const P = { A: [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, -1, 1, 1, 1, 1, 1], B: [1, 1, -1, -1, 1, 1, -1, -1, 1, 1, -1, -1, 1, 1, -1, -1] };
      P.X = P.A.slice(); P.X[0] = -1; P.X[5] = 1;
      el.innerHTML = `<div class="mlgrid"><div><div class="edit"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|A·B| ≤ 4: nearly orthogonal', '|A·B| ≤ 4: kittatthatta orthogonal')}</span><span class="z-mid">⚠ ${L2('|A·B| 6–8: some crosstalk', '|A·B| 6–8: konjam crosstalk')}</span><span class="z-bad">❌ ${L2('|A·B| ≥ 10: too alike, not safe', '|A·B| ≥ 10: romba similar, safe illa')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Flip more and more pixels of A: is A still recalled? (impact table)', 'A-voda pixels-a innum innum flip pannunga: A innum recall aagudhaa? (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        const S = [P.A, P.B], rc = recallVec(S, P.X), ab = dot(P.A, P.B), xa = dot(P.X, P.A), xb = dot(P.X, P.B);
        const which = same(rc.y, P.A) ? 'A' : same(rc.y, P.B) ? 'B' : null;
        el.querySelector('.edit').innerHTML = `<div class="pickrow" style="gap:16px">${['A', 'B', 'X'].map(g => `<div><div class="lhead">${g === 'X' ? L2('test x', 'test x') : g}</div><div data-grid="${g}">${gridHTML(P[g], 4, { click: true, sz: 26 }).replace(/data-i=/g, `data-g="${g}" data-i=`)}</div></div>`).join('')}<div><div class="lhead">${L2('recalled', 'recall')}</div>${gridHTML(rc.y, 4, { sz: 26 })}</div></div>`;
        el.querySelectorAll('.pcell').forEach(c => c.onclick = () => { const g = c.dataset.g, i = +c.dataset.i; if (!P[g] || !(i >= 0 && i < 16)) return; P[g][i] = -P[g][i]; go(); });
        const m = Math.abs(ab), z = m <= 4 ? 'ok' : m <= 8 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ A·B = ${ab}: nearly orthogonal, little crosstalk.`, `✅ A·B = ${ab}: kittatthatta orthogonal, crosstalk kammi.`) : z === 'mid' ? L2(`⚠ A·B = ${ab}: the patterns overlap; noisy inputs may be confused.`, `⚠ A·B = ${ab}: patterns overlap aagudhu; noisy inputs kuzhambalaam.`) : L2(`❌ A·B = ${ab}: A and B are too alike (or opposite); the memory cannot keep them apart.`, `❌ A·B = ${ab}: A, B romba similar (illa opposite); memory avangala pirichu vekka mudiyaadhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${which ? L2(`recalled ${which}`, `${which} recall`) : L2('recalled neither (a mixed pattern)', 'rendum illa (kalandha pattern)')}</div>${tex(`x W = (x\\cdot A)\\,A + (x \\cdot B)\\,B = (${xa})\\,A + (${xb})\\,B`)}<p class="stepinfo">${L2(`x·A = ${xa}, x·B = ${xb}, A·B = ${ab}. The larger vote wins where A and B disagree; where they agree both votes add.`, `x·A = ${xa}, x·B = ${xb}, A·B = ${ab}. A, B disagree aagura idathula periya vote jeyikkum; agree aagura idathula rendu votes-um add aagum.`)}</p>${rc.yin.some(v => v === 0) ? `<p class="stepinfo">${L2('Yellow cells: y_in = 0, the memory cannot decide.', 'Yellow cells: y_in = 0, memory mudivu panna mudiyala.')}</p>` : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('pixels of A flipped', 'A-la flip aana pixels')}</th><th>x·A</th><th>x·B</th><th>${L2('recall', 'recall')}</th></tr>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(d => { const x = P.A.map((v, i) => i < d ? -v : v), r = recallVec(S, x), w = same(r.y, P.A) ? 'A ✅' : same(r.y, P.B) ? 'B ❌' : L2('mixed ❌', 'kalandhadhu ❌'); return `<tr><td>${d}</td><td>${dot(x, P.A)}</td><td>${dot(x, P.B)}</td><td>${w}</td></tr>`; }).join('')}</table>`;
      };
      go();
    } },

  { t: 'Solve it by hand: the Hebb table', tag: 'Exam working',
    intro: { word: 'The exam method for a Hebb net', plain: 'Every Hebb net question is solved with one table: for each row write Δw = η·x·t and Δb = η·t, add them to the running weights, then test every row.',
      maths: `${T(R`w_i \leftarrow w_i + \eta\, x_i\, t,\ \ b \leftarrow b + \eta\, t`)}; test ${T(R`\text{net} = b + \sum x_i w_i`)}, ${T(R`y = 1 \text{ if net} \ge 0`)}.`,
      ml: 'A library would do exactly this loop; seeing every number is how you check your exam answer.',
      eg: 'AND bipolar → (2, 2, −2); OR bipolar → (2, 2, 2).',
      tg: { plain: 'Ella Hebb net question-um oru table-la solve aagum: ovvoru row-kkum Δw = η·x·t, Δb = η·t ezhudhi, running weights-la add panni, appuram ovvoru row-ayum test pannunga.',
        maths: `${T(R`w_i \leftarrow w_i + \eta\, x_i\, t,\ \ b \leftarrow b + \eta\, t`)}; test ${T(R`\text{net} = b + \sum x_i w_i`)}, ${T(R`y = 1 \text{ if net} \ge 0`)}.`,
        ml: 'Library-um idhe loop dhaan pannum; ovvoru number-ayum paakkuradhu dhaan unga exam answer-a check panra vazhi.',
        eg: 'AND bipolar → (2, 2, −2); OR bipolar → (2, 2, 2).' } },
    say: 'Type the four training rows (x1, x2, t), η and the starting weights. Every exam line appears below: each Δ, each running weight, then the test of every row. If any target is 0 the output uses the binary step (net ≥ 0 → 1, else 0).',
    say_tg: 'Naalu training rows (x1, x2, t), η, starting weights type pannunga. Ovvoru exam line-um keezha varum: ovvoru Δ, ovvoru running weight, appuram ovvoru row test. Edhaavadhu target 0-na output binary step use pannum (net ≥ 0 → 1, illa-na 0).',
    widget(el){
      const F = [['row 1: x1', 1], ['row 1: x2', 1], ['row 1: t', 1], ['row 2: x1', 1], ['row 2: x2', -1], ['row 2: t', -1], ['row 3: x1', -1], ['row 3: x2', 1], ['row 3: t', -1], ['row 4: x1', -1], ['row 4: x2', -1], ['row 4: t', -1], ['η', 1], ['start w1', 0], ['start w2', 0], ['start b', 0]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" step="any" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => { const n = parseFloat(x.value); return Number.isFinite(n) ? n : 0; });
        while (v.length < 16) v.push(F[v.length][1]);
        const X = [0, 1, 2, 3].map(r => [v[3 * r], v[3 * r + 1]]), Tt = [0, 1, 2, 3].map(r => v[3 * r + 2]), eta = v[12];
        const run = hebbRun(X, Tt, eta, [v[13], v[14]], v[15]), bip = !Tt.some(t => t === 0);
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Start', 'Start')}</div><div class="mh-sm">${tex(`w_1 = ${nf(v[13])},\\ w_2 = ${nf(v[14])},\\ b = ${nf(v[15])},\\ \\eta = ${nf(eta)}`)}</div></li>`;
        run.rows.forEach((o, r) => { const pw = r ? run.rows[r - 1] : { w: [v[13], v[14]], b: v[15] };
          h += `<li><div class="mh-st">${L2(`Row ${r + 1}: x = (${o.x.map(nf).join(', ')}), t = ${nf(o.t)}`, `Row ${r + 1}: x = (${o.x.map(nf).join(', ')}), t = ${nf(o.t)}`)}</div><div class="mh-sm">${tex(`\\Delta w_1 = ${nf(eta)}(${nf(o.x[0])})(${nf(o.t)}) = ${nf(o.dw[0])},\\ \\ \\Delta w_2 = ${nf(eta)}(${nf(o.x[1])})(${nf(o.t)}) = ${nf(o.dw[1])},\\ \\ \\Delta b = ${nf(eta)}(${nf(o.t)}) = ${nf(o.db)}`)}${tex(`(w_1, w_2, b) = (${nf(pw.w[0])}, ${nf(pw.w[1])}, ${nf(pw.b)}) + (${nf(o.dw[0])}, ${nf(o.dw[1])}, ${nf(o.db)}) = (${nf(o.w[0])}, ${nf(o.w[1])}, ${nf(o.b)})`)}</div></li>`; });
        const ok = X.filter((x, i) => act(netOf(run.w, run.b, x), bip) === Tt[i]).length;
        h += `<li><div class="mh-st">${L2('Test every row', 'Ovvoru row-um test')}</div><div class="mh-sm">${verifyTable(X, Tt, run.w, run.b, bip)}</div></li></ol><div class="mh-ans">w1 = ${nf(run.w[0])}, w2 = ${nf(run.w[1])}, b = ${nf(run.b)} · ${ok} / 4 ${L2('correct', 'sari')}</div>`;
        const z = ok === 4 ? 'ok' : ok === 3 ? 'mid' : 'bad';
        const odd = [...X.flat(), ...Tt].some(a => a !== 1 && a !== -1 && a !== 0);
        el.querySelector('.zv').innerHTML = `${odd ? `<div class="warn">${L2('Some values are not 1, −1 or 0. The rule still works, but exam Hebb nets use bipolar ±1.', 'Sila values 1, −1, 0 illa. Rule work aagum, aana exam Hebb nets bipolar ±1 use pannum.')}</div>` : ''}<div class="zverdict z-${z}">${z === 'ok' ? L2('✅ All 4 rows correct: the Hebb net works for this data.', '✅ 4 rows-um sari: indha data-ku Hebb net work aagudhu.') : z === 'mid' ? L2('⚠ 3 of 4 correct: check the coding (0/1 instead of ±1?).', '⚠ 4-la 3 sari: coding check pannunga (±1-ku badhila 0/1?).') : L2('❌ 2 or fewer correct: Hebb cannot learn this data (not separable, or 0/1 coding).', '❌ 2 illa kammi sari: Hebb indha data-va kathukka mudiyaadhu (separable illa, illa 0/1 coding).')}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Hebb net for AND, with a printed table', kind: 'Data written in the code',
    say: 'The four bipolar AND rows are <b>written into the code</b>. Each pass of the loop adds x1·t, x2·t and t to w1, w2 and b and prints one row of the exam table. Press <b>Trace step by step</b>: the printed lines are exactly the hand working (1 1 1 → 0 2 0 → 1 1 −1 → 2 2 −2).',
    say_tg: 'Naalu bipolar AND rows <b>code-laye ezhudhirukku</b>. Loop-oda ovvoru pass-um w1, w2, b-la x1·t, x2·t, t add panni exam table-oda oru row print pannum. <b>Trace step by step</b> press pannunga: print aagura lines sariyaa hand working (1 1 1 → 0 2 0 → 1 1 −1 → 2 2 −2).',
    code: `${PY_LOOP}

print("final: w1 =", w1, " w2 =", w2, " b =", b)
for (x1, x2), t in zip(X, T):
    net = b + x1 * w1 + x2 * w2
    y = 1 if net >= 0 else -1
    print("test", x1, x2, "net =", net, "y =", y, "target =", t)`,
    vars: [['X', 'the 4 bipolar input rows', 'written in the code', 'x = s'], ['T', 'the AND targets', 'written in the code', 't = (1, −1, −1, −1)'], ['x1, x2, t', 'one row, unpacked by zip', 'the loop takes the rows in order', 'one line of the table'], ['w1, w2, b', 'running weights and bias', 'start 0; += eta·x·t', '1 1 1 → 0 2 0 → 1 1 −1 → 2 2 −2'], ['net', 'net input in the test loop', 'b + x1·w1 + x2·w2', '2, −2, −2, −6'], ['y', 'output of the step', '1 if net ≥ 0 else −1', '1, −1, −1, −1']],
    vars_tg: [['4 bipolar input rows', 'code-la ezhudhiyadhu'], ['AND targets', 'code-la ezhudhiyadhu'], ['oru row, zip pirichu kudukkum', 'loop rows-a order-la edukkum'], ['running weights, bias', '0-la start; += eta·x·t'], ['test loop-la net input', 'b + x1·w1 + x2·w2'], ['step-oda output', 'net ≥ 0-na 1, illa-na −1']],
    help: { problem: 'Train a Hebb net for the AND function with bipolar inputs and targets (η = 1) and test it on all four rows.',
      formulas: [[R`w_i \leftarrow w_i + \eta\, x_i\, t,\ \ b \leftarrow b + \eta\, t`, 'the Hebb update'], [R`\text{net} = b + x_1 w_1 + x_2 w_2`, 'net input']],
      symbols: [['x1, x2', 'bipolar inputs', '±1'], ['t', 'target', '±1'], ['w1, w2, b', 'weights and bias', 'start at 0']],
      steps: [['Row 1.', R`(1, 1, 1)`], ['Row 2.', R`(0, 2, 0)`], ['Row 3.', R`(1, 1, -1)`], ['Row 4.', R`(2, 2, -2)`], ['Test.', R`\text{net} = 2, -2, -2, -6 \Rightarrow y = 1, -1, -1, -1`]],
      answer: 'w1 = 2, w2 = 2, b = −2; all four outputs equal the targets.',
      tg: { problem: 'Bipolar inputs, targets-oda (η = 1) AND function-ku Hebb net train panni, naalu rows-layum test pannunga.',
        steps: ['Row 1.', 'Row 2.', 'Row 3.', 'Row 4.', 'Test.'],
        answer: 'w1 = 2, w2 = 2, b = −2; naalu outputs-um targets-ku equal.' } } },

  { t: 'Binary vs bipolar: the same AND, three codings', kind: 'Functions written in the code',
    say: 'Two small functions: <code>train_hebb</code> (one pass of the Hebb rule for any number of inputs) and <code>predict</code> (net and step). We train AND with three codings and count the correct outputs: 1 of 4, 3 of 4, 4 of 4. Press <b>Run</b>.',
    say_tg: 'Rendu chinna functions: <code>train_hebb</code> (endha inputs ennikkai-kkum Hebb rule oru pass), <code>predict</code> (net, step). AND-a moonu codings-la train panni sari aana outputs-a count pannrom: 4-la 1, 4-la 3, 4-la 4. <b>Run</b> press pannunga.',
    code: `${PY_HEBB}

and_bin = [1, 0, 0, 0]
X_bin = [[1, 1], [1, 0], [0, 1], [0, 0]]
X_bip = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
T_bip = [1, -1, -1, -1]

for name, X, T, bip in [("binary x, binary t ", X_bin, and_bin, False),
                        ("binary x, bipolar t", X_bin, T_bip, True),
                        ("bipolar x, bipolar t", X_bip, T_bip, True)]:
    w, b = train_hebb(X, T)
    y = [predict(w, b, x, bip) for x in X]
    correct = sum(1 for yi, ti in zip(y, T) if yi == ti)
    print(name, "| w =", w, "b =", b, "| y =", y, "|", correct, "of 4")`,
    vars: [['train_hebb', 'one pass of the Hebb rule', 'w[i] += eta·x[i]·t, b += eta·t', 'Hebb net'], ['predict', 'net input and step output', 'net ≥ 0 → 1, else −1 (or 0 for binary)', 'test table'], ['X_bin, X_bip', 'the AND inputs coded 0/1 and ±1', 'written in the code', 'two codings'], ['w, b', 'learned weights for one coding', 'train_hebb(X, T)', '(1, 1, 1), (0, 0, −2), (2, 2, −2)'], ['correct', 'how many outputs equal the target', 'count yi == ti', '1, 3, 4']],
    vars_tg: [['Hebb rule oru pass', 'w[i] += eta·x[i]·t, b += eta·t'], ['net input, step output', 'net ≥ 0 → 1, illa-na −1 (binary-na 0)'], ['0/1, ±1-la code panna AND inputs', 'code-la ezhudhiyadhu'], ['oru coding-ku kathukitta weights', 'train_hebb(X, T)'], ['evlo outputs target-ku equal', 'yi == ti count']],
    help: { problem: 'Train a Hebb net for AND with (a) binary inputs and targets, (b) binary inputs and bipolar targets, (c) bipolar inputs and targets. How many rows does each get right?',
      formulas: [[R`w_i = \eta \sum_p x_i(p)\, t(p),\ \ b = \eta \sum_p t(p)`, 'weights after one pass']],
      symbols: [['t = 0', 'a binary "no"', 'gives Δ = 0'], ['x = 0', 'a binary "off" input', 'gives Δw = 0']],
      steps: [['(a) Only row (1, 1) has t ≠ 0.', R`w = (1, 1),\ b = 1 \Rightarrow \text{net} = 3, 2, 2, 1 \Rightarrow y = 1, 1, 1, 1`], ['(b) Weights: the x = 0 entries add nothing.', R`w_1 = 1 - 1 + 0 + 0 = 0,\ w_2 = 1 + 0 - 1 + 0 = 0,\ b = -2`], ['(b) Every net is −2.', R`y = -1, -1, -1, -1 \ (3 \text{ of } 4)`], ['(c) Bipolar.', R`w = (2, 2),\ b = -2,\ 4 \text{ of } 4`]],
      answer: '1 of 4, 3 of 4 and 4 of 4: only bipolar coding learns AND.',
      tg: { problem: 'AND-ku Hebb net-a (a) binary inputs, targets, (b) binary inputs, bipolar targets, (c) bipolar inputs, targets-oda train pannunga. Ovvonnum evlo rows sari?',
        steps: ['(a) Row (1, 1)-ku mattum t ≠ 0.', '(b) Weights: x = 0 entries edhuvum add pannaadhu.', '(b) Ella net-um −2.', '(c) Bipolar.'],
        answer: '4-la 1, 4-la 3, 4-la 4: bipolar coding mattum AND-a kathukkum.' } } },

  { t: 'Associative memory with NumPy outer products', kind: 'Library: numpy',
    say: '<code>np.outer(s, s)</code> builds sᵀs in one line. We store two orthogonal 6-element patterns, damage s<sub>1</sub> (flip its first bit) and recall it with <code>np.sign(noisy @ W)</code>. Then a hetero-associative memory (fruit features → name code) is built with one matrix product <code>S.T @ Tm</code> = Σ sᵀt.',
    say_tg: '<code>np.outer(s, s)</code> oru line-la sᵀs-a kattum. Rendu orthogonal 6-element patterns-a store panni, s<sub>1</sub>-a damage panni (first bit flip), <code>np.sign(noisy @ W)</code>-aal recall pannrom. Appuram hetero-associative memory (pazham features → name code) oru matrix product <code>S.T @ Tm</code> = Σ sᵀt-aal kattrom.',
    code: `import numpy as np

s1 = np.array([1, 1, 1, -1, -1, -1])
s2 = np.array([1, 1, -1, 1, 1, -1])
print("s1 . s2 =", s1 @ s2)

W = np.outer(s1, s1) + np.outer(s2, s2)
print("W =")
print(W)

noisy = s1.copy()
noisy[0] = -1
print("noisy  :", noisy, " x.s1 =", noisy @ s1, " x.s2 =", noisy @ s2)
y_in = noisy @ W
print("y_in   :", y_in)
y = np.sign(y_in)
print("recall :", y, " equals s1?", np.array_equal(y, s1))

S = np.array([[1, 1, -1, -1], [1, -1, 1, -1]])
Tm = np.array([[1, -1], [-1, 1]])
H = S.T @ Tm
print("hetero W =", H.tolist())
print("banana ->", np.sign(np.array([1, 1, -1, 1]) @ H))`,
    vars: [['s1, s2', 'the two stored bipolar patterns', 'written in the code; s1·s2 = 0 (orthogonal)', 's(1), s(2)'], ['W', '6 × 6 weight matrix', 'np.outer(s1, s1) + np.outer(s2, s2)', 'Σ sᵀs'], ['noisy', 's1 with its first bit flipped', 'copy, then noisy[0] = −1', 'x'], ['y_in', 'net input of the 6 output units', 'noisy @ W = 4·s1 − 2·s2', 'xW'], ['y', 'recalled pattern', 'np.sign(y_in)', 'sign(xW) = s1'], ['H', 'hetero-associative 4 × 2 matrix', 'S.T @ Tm = s1ᵀt1 + s2ᵀt2', '[[0,0],[2,−2],[−2,2],[0,0]]']],
    vars_tg: [['store aana rendu bipolar patterns', 'code-la; s1·s2 = 0 (orthogonal)'], ['6 × 6 weight matrix', 'np.outer(s1, s1) + np.outer(s2, s2)'], ['first bit flip aana s1', 'copy, appuram noisy[0] = −1'], ['6 output units-oda net input', 'noisy @ W = 4·s1 − 2·s2'], ['recall aana pattern', 'np.sign(y_in)'], ['hetero-associative 4 × 2 matrix', 'S.T @ Tm = s1ᵀt1 + s2ᵀt2']],
    help: { problem: 'Store s1 = (1, 1, 1, −1, −1, −1) and s2 = (1, 1, −1, 1, 1, −1) in an auto-associative Hebb memory and recall s1 from a copy with its first bit wrong. Also build the banana/lemon hetero memory.',
      formulas: [[R`W = s_1^T s_1 + s_2^T s_2`, 'outer-product storage'], [R`xW = (x\cdot s_1)\, s_1 + (x \cdot s_2)\, s_2`, 'recall as a sum of votes']],
      symbols: [['x·s1', 'agreement of the input with s1', '4'], ['x·s2', 'agreement with s2 (crosstalk)', '−2']],
      steps: [['Orthogonal?', R`s_1\cdot s_2 = 1 + 1 - 1 - 1 - 1 + 1 = 0`], ['Votes of the noisy copy.', R`x\cdot s_1 = 6 - 2 = 4,\ \ x\cdot s_2 = 0 - 2 = -2`], ['Net input.', R`4\,s_1 - 2\,s_2 = (2, 2, 6, -6, -6, -2)`], ['Signs.', R`(1, 1, 1, -1, -1, -1) = s_1 \ \checkmark`], ['Hetero recall of the "sour banana".', R`(1,1,-1,1)\,H = (4, -4) \to (1, -1)`]],
      answer: 'The noisy copy is recalled as s1; the hetero memory maps the noisy banana to (1, −1).',
      tg: { problem: 's1 = (1, 1, 1, −1, −1, −1), s2 = (1, 1, −1, 1, 1, −1)-a auto-associative Hebb memory-la store panni, first bit thappaana copy-la irundhu s1-a recall pannunga. Banana/lemon hetero memory-um kattunga.',
        steps: ['Orthogonal-aa?', 'Noisy copy-oda votes.', 'Net input.', 'Signs.', '"Pulippu banana" hetero recall.'],
        answer: 'Noisy copy s1-aa recall aagudhu; hetero memory noisy banana-va (1, −1)-ku map pannudhu.' } } },

  { t: 'Weight growth over many epochs, with and without decay', kind: 'Library: numpy + matplotlib',
    say: 'We repeat the AND pass for 30 epochs. Plain Hebb grows in a straight line (103.92 after 30 epochs); with decay γ = 0.1 the size settles near 9.16. Both nets still give the same sign for every input. Press <b>Run</b> to see the plot.',
    say_tg: 'AND pass-a 30 epochs repeat pannrom. Plain Hebb straight line-aa valarum (30 epochs-la 103.92); decay γ = 0.1-oda size 9.16 kitta settle aagum. Rendu nets-um ella input-kkum adhe sign kudukkum. Plot paakka <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

X = np.array([[1, 1], [1, -1], [-1, 1], [-1, -1]])
T = np.array([1, -1, -1, -1])

def run(eta, gamma, epochs):
    w = np.zeros(2)
    b = 0.0
    sizes = []
    for e in range(epochs):
        for x, t in zip(X, T):
            w = w + eta * x * t - gamma * w
            b = b + eta * t - gamma * b
        sizes.append(np.sqrt(w @ w + b * b))
    return w, b, sizes

w0, b0, plain = run(1, 0.0, 30)
w1, b1, decay = run(1, 0.1, 30)
print("plain Hebb : w =", w0, "b =", b0, "size =", round(plain[-1], 2))
print("with decay : w =", w1.round(3), "b =", round(b1, 3), "size =", round(decay[-1], 2))
print("size after 10 epochs:", round(plain[9], 2), "vs", round(decay[9], 2))
print("same signs?", np.array_equal(np.sign(X @ w0 + b0), np.sign(X @ w1 + b1)))

plt.plot(range(1, 31), plain, "o-", label="plain Hebb")
plt.plot(range(1, 31), decay, "s-", label="Hebb + decay (gamma = 0.1)")
plt.xlabel("epoch")
plt.ylabel("size of (w, b)")
plt.legend()
plt.title("Hebb weights grow without bound unless they decay")
plt.show()`,
    vars: [['eta, gamma', 'learning rate and decay', 'arguments of run', 'η = 1, γ = 0 or 0.1'], ['w, b', 'weights and bias, updated every step', 'w + eta·x·t − gamma·w', 'Δw = ηxt − γw'], ['sizes', 'length of (w, b) after each epoch', 'np.sqrt(w @ w + b * b)', '‖(w, b)‖'], ['plain', 'sizes without decay', 'run(1, 0.0, 30)', '3.464 e'], ['decay', 'sizes with decay', 'run(1, 0.1, 30)', 'levels off near 9.16']],
    vars_tg: [['learning rate, decay', 'run-oda arguments'], ['ovvoru step-um update aagura weights, bias', 'w + eta·x·t − gamma·w'], ['ovvoru epoch-kkum (w, b)-oda length', 'np.sqrt(w @ w + b * b)'], ['decay illaadha sizes', 'run(1, 0.0, 30)'], ['decay-oda sizes', 'run(1, 0.1, 30)']],
    help: { problem: 'Repeat the AND Hebb pass for 30 epochs with and without weight decay (γ = 0.1). Compare the sizes of (w, b) and the decisions.',
      formulas: [[R`\Delta w_i = \eta\, x_i\, t - \gamma\, w_i`, 'Hebb with weight decay'], [R`\|(w,b)\| = \sqrt{w_1^2 + w_2^2 + b^2}`, 'size of the weights']],
      symbols: [[T(R`\gamma`), 'decay rate per step', '0.1'], ['e', 'number of epochs', '30']],
      steps: [['Plain Hebb after e epochs.', R`(2e, 2e, -2e)`], ['After 30 epochs.', R`(60, 60, -60),\ \ \|\cdot\| = 60\sqrt3 = 103.92`], ['After 10 epochs.', R`20\sqrt3 = 34.64`], ['With decay (computed step by step).', R`\|\cdot\|_{10} = 9.02,\ \ \|\cdot\|_{30} = 9.16`], ['Same decisions.', R`\operatorname{sign}(\text{net}) = (1, -1, -1, -1) \text{ for both}`]],
      answer: 'Plain: 34.64 after 10 epochs, 103.92 after 30. Decay: 9.02 and 9.16. The decisions are identical.',
      tg: { problem: 'AND Hebb pass-a weight decay-oda-um (γ = 0.1) illaama-vum 30 epochs repeat pannunga. (w, b) sizes, decisions compare pannunga.',
        steps: ['e epochs-ku appuram plain Hebb.', '30 epochs-ku appuram.', '10 epochs-ku appuram.', 'Decay-oda (step by step calculate).', 'Adhe decisions.'],
        answer: 'Plain: 10 epochs-la 34.64, 30-la 103.92. Decay: 9.02, 9.16. Decisions same.' } } },

  { t: 'Real world: the lunch bell (classical conditioning)', kind: 'A real-world problem',
    say: 'The story slide as a program. The saliva neuron has an inborn link from food (weight 1) and a learned link from the bell (starts at 0). Each lunch time the bell and food come together, so Hebb strengthens the bell link by η·x·y = 0.25. From day 4 the bell alone is enough. Press <b>Trace step by step</b>.',
    say_tg: 'Story slide program-aa. Jollu neuron-ku saapadu-la irundhu inborn link (weight 1), bell-la irundhu kathukkura link (0-la start). Ovvoru lunch time-um bell-um saapadu-um serndhu varum, so Hebb bell link-a η·x·y = 0.25 alavu strong pannum. Day 4-la irundhu bell mattume podhum. <b>Trace step by step</b> press pannunga.',
    code: `eta = 0.25       # learning rate
w_food = 1.0     # food -> saliva link (inborn, fixed)
w_bell = 0.0     # bell -> saliva link (learned by Hebb)
threshold = 1.0

def saliva(bell, food):
    net = w_food * food + w_bell * bell
    return 1 if net >= threshold else 0

first = 0
print("day | bell food | saliva | w_bell | bell alone?")
for day in range(1, 7):              # lunch time: bell and food together
    y = saliva(1, 1)
    w_bell = w_bell + eta * 1 * y    # Hebb: dw = eta * x * y
    alone = saliva(1, 0)
    if alone == 1 and first == 0:
        first = day
    print(f"{day:3} |   1    1  |   {y}    |  {w_bell:.2f}  |  {alone}")

print("bell alone makes saliva from day", first)
print("no bell, no food ->", saliva(0, 0))`,
    vars: [['w_food', 'inborn link food → saliva', 'fixed at 1.0', 'unconditioned stimulus'], ['w_bell', 'learned link bell → saliva', '0 + 0.25 per day', 'w_d = 0.25 d'], ['y', 'saliva neuron output (post-synaptic)', 'saliva(1, 1): net = 1 + w_bell ≥ 1', 'always 1 during training'], ['alone', 'output for the bell alone', 'saliva(1, 0): net = w_bell', '0, 0, 0, 1, 1, 1'], ['first', 'first day the bell alone works', 'set when alone becomes 1', 'day 4']],
    vars_tg: [['inborn link saapadu → jollu', '1.0-la fixed'], ['kathukkura link bell → jollu', '0 + naal-ku 0.25'], ['jollu neuron output (post-synaptic)', 'saliva(1, 1): net = 1 + w_bell ≥ 1'], ['bell mattum-ku output', 'saliva(1, 0): net = w_bell'], ['bell mattum work aagura modhal naal', 'alone 1 aagum bodhu set']],
    help: { problem: 'A saliva neuron fires when net ≥ 1. Food has weight 1, the bell starts at 0 and learns by Hebb with η = 0.25. Bell and food come together every day. From which day does the bell alone make saliva?',
      formulas: [[R`\Delta w_{\text{bell}} = \eta\, x_{\text{bell}}\, y`, 'Hebb update of the bell link'], [R`\text{net} = w_{\text{food}}\, x_{\text{food}} + w_{\text{bell}}\, x_{\text{bell}}`, 'net input of the saliva neuron']],
      symbols: [['x_bell, x_food', 'bell / food present (1) or not (0)', '1, 1 at lunch'], ['y', 'saliva neuron output', '1']],
      steps: [['During training food alone gives net ≥ 1, so y = 1.', R`\text{net} = 1 + w_{\text{bell}} \ge 1`], ['Each day.', R`\Delta w_{\text{bell}} = 0.25 \times 1 \times 1 = 0.25`], ['After d days.', R`w_{\text{bell}} = 0.25\,d`], ['Bell alone.', R`\text{net} = 0.25\,d \ge 1 \iff d \ge 4`]],
      answer: 'From day 4 (w_bell = 1.00) the bell alone makes saliva.',
      tg: { problem: 'Net ≥ 1-na jollu neuron fire aagum. Saapadu weight 1, bell 0-la start aagi η = 0.25-oda Hebb-aal kathukkum. Dhinamum bell-um saapadu-um serndhu varum. Endha naal-la irundhu bell mattume jollu varavaikkum?',
        steps: ['Training-la saapadu mattume net ≥ 1 kudukkum, so y = 1.', 'Ovvoru naal-um.', 'd naal-ku appuram.', 'Bell mattum.'],
        answer: 'Day 4-la irundhu (w_bell = 1.00) bell mattume jollu varavaikkum.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `w = [0, 0]
b = 0
x, t = [1, -1], -1
w = [w[0] + x[0] * t, w[1] + x[1] * t]
b = b + t
print(w, b)`, opts: ['[-1, 1] -1', '[1, -1] -1', '[-1, -1] 1'], ans: '[-1, 1] -1',
    why: 'One Hebb step with η = 1: Δw = x·t = (1·(−1), (−1)(−1)) = (−1, 1) and Δb = t = −1. This is row 2 of the AND table if we started from zero.',
    why_tg: 'η = 1-oda oru Hebb step: Δw = x·t = (1·(−1), (−1)(−1)) = (−1, 1), Δb = t = −1. Zero-la start pannina AND table row 2 idhu.' },
  { lv: 'b', code: `w1 = 0
for x1, t in [(1, 0), (0, 1), (1, 1)]:
    w1 = w1 + x1 * t
print(w1)`, opts: ['1', '2', '3'], ans: '1',
    why: 'Binary values: (1)(0) = 0 and (0)(1) = 0 teach nothing; only (1)(1) = 1 counts. This is why Hebb nets use bipolar values.',
    why_tg: 'Binary values: (1)(0) = 0, (0)(1) = 0 edhuvum solli kudukkaadhu; (1)(1) = 1 mattum count. Adhanaala dhaan Hebb nets bipolar use pannum.' },
  { lv: 'b', code: `X = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
T = [1, 1, 1, -1]
print(sum(T), sum(x[0] * t for x, t in zip(X, T)))`, opts: ['2 2', '2 0', '4 2'], ans: '2 2',
    why: 'These are the final bias b = Σt = 2 and the final weight w1 = Σ x1·t = 1 + 1 − 1 + 1 = 2 of the OR Hebb net (η = 1).',
    why_tg: 'Idhu OR Hebb net-oda (η = 1) final bias b = Σt = 2, final weight w1 = Σ x1·t = 1 + 1 − 1 + 1 = 2.' },
  { lv: 'a', code: `import numpy as np
print(np.outer([1, -1], [1, 1, -1]).tolist())`, opts: ['[[1, 1, -1], [-1, -1, 1]]', '[[1, -1], [1, -1], [-1, 1]]', '[1, -1, -1]'], ans: '[[1, 1, -1], [-1, -1, 1]]',
    why: 'The outer product sᵀt is 2 × 3: row i is s_i times t. Row 1 = 1·(1, 1, −1), row 2 = −1·(1, 1, −1).',
    why_tg: 'Outer product sᵀt 2 × 3: row i = s_i × t. Row 1 = 1·(1, 1, −1), row 2 = −1·(1, 1, −1).' },
  { lv: 'a', code: `import numpy as np
s = np.array([1, 1, 1, -1])
W = np.outer(s, s)
x = np.array([-1, -1, 1, -1])
print((x @ W).tolist())`, opts: ['[0, 0, 0, 0]', '[2, 2, 2, -2]', '[1, 1, 1, -1]'], ans: '[0, 0, 0, 0]',
    why: 'xW = (x·s)s and x·s = −1 − 1 + 1 + 1 = 0: two of the four bits are wrong, so the memory gets no signal and recall fails.',
    why_tg: 'xW = (x·s)s, x·s = −1 − 1 + 1 + 1 = 0: naalu-la rendu bits thappu, so memory-ku signal illa, recall fail.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A Hebb net is trained on the bipolar AND function with <b>η = 0.5</b> (one pass, starting from 0). Find the final <b>w1</b>.', ans: 1, tol: 0.001, unit: '', hint: 'With η = 1 the answer is 2. Every Δ is multiplied by η.',
    trap: v => v === 2 ? 'That is the answer for η = 1. Multiply by η = 0.5.' : '',
    steps: [['Sum of x1·t over the 4 rows.', R`1 - 1 + 1 + 1 = 2`], ['Multiply by η.', R`w_1 = 0.5 \times 2 = 1`]], answer: 'w1 = 1',
    tg: { q: 'Bipolar AND function-la <b>η = 0.5</b>-oda (oru pass, 0-la start) Hebb net train aagudhu. Final <b>w1</b> kandupidinga.', hint: 'η = 1-na answer 2. Ovvoru Δ-vum η-aal multiply aagum.', steps: ['4 rows-la x1·t sum.', 'η-aal multiply.'], answer: 'w1 = 1', trap: 'Adhu η = 1-ku answer. η = 0.5-aal multiply pannunga.' } },
  { lv: 'b', q: 'The bipolar OR Hebb net has w1 = 2, w2 = 2, b = 2. Find the <b>net input</b> for x = (−1, −1).', ans: -2, tol: 0, unit: '', hint: 'net = b + x1·w1 + x2·w2.',
    trap: v => v === 2 ? 'Check the signs: (−1)(2) + (−1)(2) = −4, then add b = 2.' : v === -6 ? 'That is the AND net (b = −2). OR has b = +2.' : '',
    steps: [['Formula.', R`\text{net} = 2 + 2(-1) + 2(-1)`], ['Value.', R`2 - 2 - 2 = -2 \Rightarrow y = -1 = t`]], answer: 'net = −2 (output −1, correct)',
    tg: { q: 'Bipolar OR Hebb net: w1 = 2, w2 = 2, b = 2. x = (−1, −1)-ku <b>net input</b> kandupidinga.', hint: 'net = b + x1·w1 + x2·w2.', steps: ['Formula.', 'Value.'], answer: 'net = −2 (output −1, sari)', trap: 'Signs check pannunga: (−1)(2) + (−1)(2) = −4, appuram b = 2 add.' } },
  { lv: 'b', q: 'Input x = −1, target t = +1, learning rate η = 0.2. Find the Hebb weight change <b>Δw</b>.', ans: -0.2, tol: 0.0001, unit: '', hint: 'Δw = η · x · t.',
    trap: v => Math.abs(v - 0.2) < 1e-6 ? 'The sign: x and t disagree, so the weight decreases.' : '',
    steps: [['Formula.', R`\Delta w = \eta\, x\, t`], ['Value.', R`0.2 \times (-1) \times (+1) = -0.2`]], answer: 'Δw = −0.2',
    tg: { q: 'Input x = −1, target t = +1, learning rate η = 0.2. Hebb weight change <b>Δw</b> kandupidinga.', hint: 'Δw = η · x · t.', steps: ['Formula.', 'Value.'], answer: 'Δw = −0.2', trap: 'Sign: x, t ottaadhu, so weight kora-yum.' } },
  { lv: 'a', q: 'A bipolar pattern of <b>8</b> elements is stored with W = sᵀs. A test vector has <b>3 wrong bits</b>. Find x·s.', ans: 2, tol: 0, unit: '', hint: 'Agreeing bits add +1, wrong bits add −1.',
    trap: v => v === 5 ? '5 is the number of agreeing bits. Subtract the 3 wrong ones.' : v === -2 ? 'Agreements (5) minus disagreements (3), not the other way.' : '',
    steps: [['Agreeing bits.', R`8 - 3 = 5`], ['Dot product.', R`x\cdot s = 5 - 3 = 2 > 0 \Rightarrow \text{recalled}`]], answer: 'x·s = 2 (still recalled)',
    tg: { q: '<b>8</b> elements bipolar pattern W = sᵀs-aa store aagirukku. Test vector-la <b>3 thappaana bits</b>. x·s kandupidinga.', hint: 'Agree aagura bits +1, thappaana bits −1.', steps: ['Agree aagura bits.', 'Dot product.'], answer: 'x·s = 2 (innum recall aagum)', trap: '5 = agree aagura bits ennikkai. 3 thappaanadha kazhinga.' } },
  { lv: 'a', q: 'With weight decay Δw = a − γw, a weight receives a = 0.5 from the Hebb term every step and γ = 0.05. Find the value w* where it settles.', ans: 10, tol: 0.001, unit: '', hint: 'At the balance point Δw = 0.',
    trap: v => Math.abs(v - 0.025) < 1e-6 ? 'You multiplied a × γ. Divide: w* = a / γ.' : '',
    steps: [['Balance.', R`0 = a - \gamma w^*`], ['Solve.', R`w^* = \frac{a}{\gamma} = \frac{0.5}{0.05} = 10`]], answer: 'w* = 10',
    tg: { q: 'Weight decay Δw = a − γw-la, oru weight ovvoru step-um Hebb term-la a = 0.5 vaangudhu, γ = 0.05. Adhu settle aagura value w* kandupidinga.', hint: 'Balance point-la Δw = 0.', steps: ['Balance.', 'Solve.'], answer: 'w* = 10', trap: 'a × γ pannirukeenga. Divide: w* = a / γ.' } },
  { lv: 'a', q: 'The bipolar AND pass (η = 1) is repeated for <b>5 epochs</b> with no decay. Find the size ‖(w1, w2, b)‖ (2 decimals).', ans: 17.32, tol: 0.01, unit: '', hint: 'After e epochs (w1, w2, b) = (2e, 2e, −2e).',
    trap: v => Math.abs(v - 3.46) < 0.01 ? 'That is one epoch. Multiply by 5.' : Math.abs(v - 30) < 0.01 ? '10 + 10 + 10 adds the components; the size is a square root of squares.' : '',
    steps: [['Weights after 5 epochs.', R`(10, 10, -10)`], ['Size.', R`\sqrt{100 + 100 + 100} = 10\sqrt{3} = 17.32`]], answer: '17.32',
    tg: { q: 'Bipolar AND pass (η = 1) decay illaama <b>5 epochs</b> repeat aagudhu. ‖(w1, w2, b)‖ size kandupidinga (2 decimals).', hint: 'e epochs-ku appuram (w1, w2, b) = (2e, 2e, −2e).', steps: ['5 epochs-ku appuram weights.', 'Size.'], answer: '17.32', trap: 'Adhu oru epoch. 5-aal multiply pannunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'The OR Hebb table', q: 'Bipolar OR: rows (1, 1) → 1, (1, −1) → 1, (−1, 1) → 1, (−1, −1) → −1, η = 1, start at 0. Fill the table box by box.',
    steps: [{ l: 'w1 after row 2:', pre: R`w_1 = 1 + (1)(1) =`, ans: 2, tol: 0, hint: 'Row 2: x1 = 1, t = 1.' },
      { l: 'w2 after row 2:', pre: R`w_2 = 1 + (-1)(1) =`, ans: 0, tol: 0, hint: 'Row 2: x2 = −1, t = 1.' },
      { l: 'b after row 3:', pre: R`b = 1 + 1 + 1 =`, ans: 3, tol: 0, hint: 'The bias adds t: three targets of +1 so far.' },
      { l: 'Final b (after row 4):', pre: R`b = 3 + (-1) =`, ans: 2, tol: 0, hint: 'Row 4 has t = −1.' },
      { l: 'Test: net for (1, −1) with w = (2, 2), b = 2:', pre: R`\text{net} = 2 + 2 - 2 =`, ans: 2, tol: 0, hint: '2(1) + 2(−1) + 2.' }],
    answer: 'w1 = 2, w2 = 2, b = 2; net(1, −1) = 2 ≥ 0 → y = 1 = t.',
    tg: { t: 'OR Hebb table', q: 'Bipolar OR: rows (1, 1) → 1, (1, −1) → 1, (−1, 1) → 1, (−1, −1) → −1, η = 1, 0-la start. Table-a box by box fill pannunga.',
      steps: ['Row 2-ku appuram w1:', 'Row 2-ku appuram w2:', 'Row 3-ku appuram b:', 'Final b (row 4-ku appuram):', 'Test: w = (2, 2), b = 2-oda (1, −1)-ku net:'],
      hints: ['Row 2: x1 = 1, t = 1.', 'Row 2: x2 = −1, t = 1.', 'Bias t-a add pannum: ippo varaikkum moonu +1 targets.', 'Row 4-la t = −1.', '2(1) + 2(−1) + 2.'], answer: 'w1 = 2, w2 = 2, b = 2; net(1, −1) = 2 ≥ 0 → y = 1 = t.' } },
  { lv: 'a', t: 'A hetero-associative weight matrix', q: 's1 = (1, 1, −1, −1) → t1 = (1, −1); s2 = (1, −1, 1, −1) → t2 = (−1, 1). W = s1ᵀt1 + s2ᵀt2. Find the entries and recall s1.',
    steps: [{ l: 'w11 = s1₁t1₁ + s2₁t2₁:', pre: R`w_{11} = (1)(1) + (1)(-1) =`, ans: 0, tol: 0, hint: 'First elements of s1, s2 times first elements of t1, t2.' },
      { l: 'w21 = s1₂t1₁ + s2₂t2₁:', pre: R`w_{21} = (1)(1) + (-1)(-1) =`, ans: 2, tol: 0, hint: 's1₂ = 1, s2₂ = −1.' },
      { l: 'w31 = s1₃t1₁ + s2₃t2₁:', pre: R`w_{31} = (-1)(1) + (1)(-1) =`, ans: -2, tol: 0, hint: 's1₃ = −1, s2₃ = 1.' },
      { l: 'First component of s1W:', pre: R`(1)(0) + (1)(2) + (-1)(-2) + (-1)(0) =`, ans: 4, tol: 0, hint: 'Column 1 of W is (0, 2, −2, 0).' },
      { l: 'Second component of s1W:', pre: R`(1)(0) + (1)(-2) + (-1)(2) + (-1)(0) =`, ans: -4, tol: 0, hint: 'Column 2 of W is (0, −2, 2, 0).' }],
    answer: 'W = [[0, 0], [2, −2], [−2, 2], [0, 0]]; s1W = (4, −4) → (1, −1) = t1.',
    tg: { t: 'Hetero-associative weight matrix', q: 's1 = (1, 1, −1, −1) → t1 = (1, −1); s2 = (1, −1, 1, −1) → t2 = (−1, 1). W = s1ᵀt1 + s2ᵀt2. Entries kandupidichu s1-a recall pannunga.',
      steps: ['w11 = s1₁t1₁ + s2₁t2₁:', 'w21 = s1₂t1₁ + s2₂t2₁:', 'w31 = s1₃t1₁ + s2₃t2₁:', 's1W-oda first component:', 's1W-oda second component:'],
      hints: ['s1, s2-oda first elements × t1, t2-oda first elements.', 's1₂ = 1, s2₂ = −1.', 's1₃ = −1, s2₃ = 1.', 'W-oda column 1 = (0, 2, −2, 0).', 'W-oda column 2 = (0, −2, 2, 0).'], answer: 'W = [[0, 0], [2, −2], [−2, 2], [0, 0]]; s1W = (4, −4) → (1, −1) = t1.' } },
  { lv: 'a', t: 'Recall from a noisy pattern', q: 's = (1, −1, 1, −1, 1, −1) is stored with W = sᵀs. The test vector x = (1, 1, 1, −1, 1, −1) has one wrong bit. Work out the recall.',
    steps: [{ l: 'Number of places where x and s agree:', pre: R`\#\text{agree} =`, ans: 5, tol: 0, hint: 'Only position 2 differs.' },
      { l: 'Dot product x·s:', pre: R`x \cdot s = 5 - 1 =`, ans: 4, tol: 0, hint: 'Agreements minus disagreements.' },
      { l: 'First entry of xW = (x·s)·s₁:', pre: R`4 \times 1 =`, ans: 4, tol: 0, hint: 's₁ = 1.' },
      { l: 'Second entry of xW = (x·s)·s₂:', pre: R`4 \times (-1) =`, ans: -4, tol: 0, hint: 's₂ = −1.' },
      { l: 'How many of the 6 recalled bits equal s?', pre: R`\#\text{correct} =`, ans: 6, tol: 0, hint: 'sign(4s) = s.' }],
    answer: 'xW = 4s, so sign(xW) = s: the wrong bit is repaired.',
    tg: { t: 'Noisy pattern-la irundhu recall', q: 's = (1, −1, 1, −1, 1, −1) W = sᵀs-aa store aagirukku. Test vector x = (1, 1, 1, −1, 1, −1)-la oru thappaana bit. Recall-a work out pannunga.',
      steps: ['x, s agree aagura idangal ennikkai:', 'Dot product x·s:', 'xW-oda first entry = (x·s)·s₁:', 'xW-oda second entry = (x·s)·s₂:', 'Recall aana 6 bits-la evlo s-ku equal?'],
      hints: ['Position 2 mattum vera.', 'Agree − disagree.', 's₁ = 1.', 's₂ = −1.', 'sign(4s) = s.'], answer: 'xW = 4s, so sign(xW) = s: thappaana bit repair aagudhu.' } },
];

/* ---------- Try it yourself ---------- */
const AND_X = 'X = [[1, 1], [1, -1], [-1, 1], [-1, -1]]';
const TRYIT = [
  { label: 'Basic', title: 'One Hebb update', story: 'Every Hebb net is built from one tiny step: add η·x·t to each weight and η·t to the bias.',
    task: 'Complete <code>hebb_update(w, b, x, t, eta)</code> so it returns the <b>new</b> weight list and the new bias after one Hebb step. The checks also call it with other numbers.',
    starter: `def hebb_update(w, b, x, t, eta=1):
    # new w[i] = w[i] + eta * x[i] * t ;  new b = b + eta * t
    return w, b

print(hebb_update([1, 1], 1, [1, -1], -1))`,
    sol: `def hebb_update(w, b, x, t, eta=1):
    new_w = [w[i] + eta * x[i] * t for i in range(len(w))]
    return new_w, b + eta * t

print(hebb_update([1, 1], 1, [1, -1], -1))`, input: '',
    tests: [['AND row 2 from (1, 1, 1) gives ([0, 2], 0)', "hebb_update([1, 1], 1, [1, -1], -1) == ([0, 2], 0)"],
      ['from zero, x = (1, −1), t = −1 gives ([-1, 1], -1)', "hebb_update([0, 0], 0, [1, -1], -1) == ([-1, 1], -1)"],
      ['η = 0.5 and three inputs', "hebb_update([0, 0, 0], 0, [1, -1, 1], 1, 0.5) == ([0.5, -0.5, 0.5], 0.5)"],
      ['prints ([0, 2], 0)', /\(\[0, 2\], 0\)/]],
    hint: 'new_w = [w[i] + eta * x[i] * t for i in range(len(w))]; return new_w, b + eta * t',
    tg: { story: 'Ovvoru Hebb net-um oru chinna step-la irundhu katnadhu: ovvoru weight-layum η·x·t, bias-la η·t add pannu.',
      task: '<code>hebb_update(w, b, x, t, eta)</code>-a complete pannunga: oru Hebb step-ku appuram <b>pudhu</b> weight list, pudhu bias return pannanum. Checks vera numbers-oda-um call pannum.',
      plan: 'List comprehension-la ovvoru i-kkum w[i] + eta·x[i]·t → bias b + eta·t → rendaiyum return.',
      hint: 'new_w = [w[i] + eta * x[i] * t for i in range(len(w))]; return new_w, b + eta * t' } },

  { label: 'Basic', title: 'Train a Hebb net in one pass', story: 'The exam table in code: start at zero, visit every row once.',
    task: 'Write <code>train_hebb(X, T, eta=1)</code> that returns <code>(w, b)</code> after one pass of the Hebb rule over all rows. It must work for any number of inputs.',
    starter: `def train_hebb(X, T, eta=1):
    w = [0] * len(X[0])
    b = 0
    # for every row x with target t: update every w[i] and b
    return w, b

${AND_X}
print("AND:", train_hebb(X, [1, -1, -1, -1]))
print("OR :", train_hebb(X, [1, 1, 1, -1]))`,
    sol: `def train_hebb(X, T, eta=1):
    w = [0] * len(X[0])
    b = 0
    for x, t in zip(X, T):
        for i in range(len(w)):
            w[i] = w[i] + eta * x[i] * t
        b = b + eta * t
    return w, b

${AND_X}
print("AND:", train_hebb(X, [1, -1, -1, -1]))
print("OR :", train_hebb(X, [1, 1, 1, -1]))`, input: '',
    tests: [['AND → ([2, 2], -2)', "train_hebb([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, -1, -1, -1]) == ([2, 2], -2)"],
      ['OR → ([2, 2], 2)', "train_hebb([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, 1, 1, -1]) == ([2, 2], 2)"],
      ['3 inputs: the separable case that fails → ([0, 0, 0], -2)', "train_hebb([[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]], [1, -1, -1, -1]) == ([0, 0, 0], -2)"],
      ['η = 0.5 halves everything', "train_hebb([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, -1, -1, -1], 0.5) == ([1.0, 1.0], -1.0)"],
      ['prints the AND weights', /AND: \(\[2, 2\], -2\)/]],
    hint: 'for x, t in zip(X, T): for i in range(len(w)): w[i] = w[i] + eta * x[i] * t; then b = b + eta * t (inside the row loop).',
    tg: { story: 'Exam table code-la: zero-la start, ovvoru row-ayum oru thadava visit.',
      task: '<code>train_hebb(X, T, eta=1)</code> ezhudhunga: ella rows mela Hebb rule oru pass-ku appuram <code>(w, b)</code> return pannanum. Endha inputs ennikkai-kkum work aaganum.',
      plan: 'zip(X, T) mela loop → ulla range(len(w)) loop-la w[i] update → row loop-kulla b update → return.',
      hint: 'for x, t in zip(X, T): for i in range(len(w)): w[i] = w[i] + eta * x[i] * t; appuram b = b + eta * t (row loop-kulla).' } },

  { label: 'Challenge', title: 'Binary to bipolar', story: 'Data often arrive as 0/1. Before a Hebb net can learn from them, every 0 must become −1.',
    task: 'Write <code>to_bipolar(values)</code> that turns every 0 into −1 and every 1 into 1 (a new list). The program then trains AND on the binary data and on the converted data and prints both results.',
    starter: `${PY_HEBB}

def to_bipolar(values):
    # 0 -> -1, 1 -> 1
    return values

X_bin = [[1, 1], [1, 0], [0, 1], [0, 0]]
T_bin = [1, 0, 0, 0]
print("binary :", train_hebb(X_bin, T_bin))
X_bip = [to_bipolar(x) for x in X_bin]
T_bip = to_bipolar(T_bin)
print("bipolar:", train_hebb(X_bip, T_bip))`,
    sol: `${PY_HEBB}

def to_bipolar(values):
    return [2 * v - 1 for v in values]

X_bin = [[1, 1], [1, 0], [0, 1], [0, 0]]
T_bin = [1, 0, 0, 0]
print("binary :", train_hebb(X_bin, T_bin))
X_bip = [to_bipolar(x) for x in X_bin]
T_bip = to_bipolar(T_bin)
print("bipolar:", train_hebb(X_bip, T_bip))`, input: '',
    tests: [['to_bipolar([1, 0, 0, 1]) == [1, -1, -1, 1]', "to_bipolar([1, 0, 0, 1]) == [1, -1, -1, 1]"],
      ['to_bipolar([0, 0]) == [-1, -1]', "to_bipolar([0, 0]) == [-1, -1]"],
      ['binary AND learns ([1, 1], 1)', /binary : \(\[1, 1\], 1\)/],
      ['bipolar AND learns ([2, 2], -2)', /bipolar: \(\[2, 2\], -2\)/]],
    hint: 'return [2 * v - 1 for v in values]  (1 → 1, 0 → −1)',
    tg: { story: 'Data perumbaalum 0/1-aa varum. Hebb net adhula irundhu kathukka, ovvoru 0-um −1 aaganum.',
      task: '<code>to_bipolar(values)</code> ezhudhunga: ovvoru 0-vaiyum −1, ovvoru 1-ayum 1-aa (pudhu list). Appuram program binary data-laiyum convert aana data-laiyum AND-a train panni rendu results-um print pannum.',
      plan: 'Ovvoru v-kkum 2·v − 1 (1 → 1, 0 → −1) → list comprehension → return.',
      hint: 'return [2 * v - 1 for v in values]  (1 → 1, 0 → −1)' } },

  { label: 'Challenge', title: 'Store pairs with outer products (NumPy)', story: 'A hetero-associative memory is one matrix: the sum of the outer products of all the pairs.',
    task: 'Write <code>store(S, T)</code> that returns the NumPy matrix <code>W = Σ outer(S[p], T[p])</code>. The program stores the banana/lemon pairs and recalls both.',
    starter: `import numpy as np

def store(S, T):
    # W = sum of np.outer(s, t) over all pairs
    return np.zeros((len(S[0]), len(T[0])))

S = [[1, 1, -1, -1], [1, -1, 1, -1]]
T = [[1, -1], [-1, 1]]
W = store(S, T)
print(W.astype(int).tolist())
for s in S:
    print(s, "->", np.sign(np.array(s) @ W).astype(int).tolist())`,
    sol: `import numpy as np

def store(S, T):
    W = np.zeros((len(S[0]), len(T[0])))
    for s, t in zip(S, T):
        W = W + np.outer(s, t)
    return W

S = [[1, 1, -1, -1], [1, -1, 1, -1]]
T = [[1, -1], [-1, 1]]
W = store(S, T)
print(W.astype(int).tolist())
for s in S:
    print(s, "->", np.sign(np.array(s) @ W).astype(int).tolist())`, input: '',
    tests: [['banana/lemon W', "np.array_equal(store([[1, 1, -1, -1], [1, -1, 1, -1]], [[1, -1], [-1, 1]]), np.array([[0, 0], [2, -2], [-2, 2], [0, 0]]))"],
      ['one pair = one outer product', "np.array_equal(store([[1, -1]], [[1, 1, -1]]), np.array([[1, 1, -1], [-1, -1, 1]]))"],
      ['auto memory W = sᵀs', "np.array_equal(store([[1, 1, 1, -1]], [[1, 1, 1, -1]]), np.outer([1, 1, 1, -1], [1, 1, 1, -1]))"],
      ['recalls lemon', /\[1, -1, 1, -1\] -> \[-1, 1\]/]],
    hint: 'W = np.zeros(...); for s, t in zip(S, T): W = W + np.outer(s, t); return W',
    tg: { story: 'Hetero-associative memory = oru matrix: ella pairs-oda outer products-oda sum.',
      task: '<code>store(S, T)</code> ezhudhunga: NumPy matrix <code>W = Σ outer(S[p], T[p])</code> return pannanum. Program banana/lemon pairs-a store panni rendaiyum recall pannum.',
      plan: 'Zeros matrix (input length × output length) → zip(S, T) mela loop → np.outer(s, t) add → return.',
      hint: 'W = np.zeros(...); for s, t in zip(S, T): W = W + np.outer(s, t); return W' } },

  { label: 'Real-world', title: 'Repair a scanned pattern', story: 'A scanner reads a 6-pixel code but some pixels may be wrong. Two codes are stored; the memory must return the stored code closest to what was read.',
    task: 'The program reads 6 numbers (±1) from the input line. Complete <code>recall(W, x)</code>: return <code>np.sign(x @ W)</code> as a list of ints. Print the recalled code and which stored code it is ("code 1", "code 2" or "unknown").',
    starter: `import numpy as np

s1 = np.array([1, 1, 1, -1, -1, -1])
s2 = np.array([1, 1, -1, 1, 1, -1])
W = np.outer(s1, s1) + np.outer(s2, s2)

def recall(W, x):
    # y = sign(x W), as a list of ints
    return list(x)

x = np.array([int(v) for v in input("6 pixels: ").split()])
y = recall(W, x)
print("recalled:", y)
if y == s1.tolist():
    print("code 1")
elif y == s2.tolist():
    print("code 2")
else:
    print("unknown")`,
    sol: `import numpy as np

s1 = np.array([1, 1, 1, -1, -1, -1])
s2 = np.array([1, 1, -1, 1, 1, -1])
W = np.outer(s1, s1) + np.outer(s2, s2)

def recall(W, x):
    return np.sign(np.array(x) @ W).astype(int).tolist()

x = np.array([int(v) for v in input("6 pixels: ").split()])
y = recall(W, x)
print("recalled:", y)
if y == s1.tolist():
    print("code 1")
elif y == s2.tolist():
    print("code 2")
else:
    print("unknown")`, input: '-1 1 1 -1 -1 -1',
    tests: [['one wrong pixel of code 1 → code 1', /code 1/],
      ['recall returns a plain list of ints', "recall(W, [1, 1, -1, 1, 1, 1]) == [1, 1, -1, 1, 1, -1]"],
      ['other input: noisy code 2 → code 2', /code 2/, '1 1 -1 1 -1 -1'],
      ['other input: a clean code 2 is kept', /recalled: \[1, 1, -1, 1, 1, -1\]/, '1 1 -1 1 1 -1']],
    hint: 'return np.sign(np.array(x) @ W).astype(int).tolist()',
    tg: { story: 'Scanner 6-pixel code-a padikkum, aana sila pixels thappa irukkalaam. Rendu codes store aagirukku; padichadhukku kittatthatta irukura stored code-a memory return pannanum.',
      task: 'Program input line-la irundhu 6 numbers (±1) padikkum. <code>recall(W, x)</code>-a complete pannunga: <code>np.sign(x @ W)</code>-a ints list-aa return pannanum. Recall aana code-um, adhu endha stored code ("code 1", "code 2", "unknown") nu-um print aagum.',
      plan: 'x-a np.array aakkunga → @ W → np.sign → .astype(int).tolist() → return.',
      hint: 'return np.sign(np.array(x) @ W).astype(int).tolist()' } },

  { label: 'Challenge', title: 'Many epochs, with weight decay', story: 'Plain Hebb weights keep growing if you repeat the data. A small decay γ keeps them in check.',
    task: 'Write <code>train_epochs(X, T, eta, gamma, epochs)</code>: repeat the pass <code>epochs</code> times; at every row do <code>w[i] = w[i] + eta*x[i]*t - gamma*w[i]</code> and <code>b = b + eta*t - gamma*b</code>. Return <code>(w, b)</code>. The program prints the size of (w, b) without and with decay.',
    starter: `import math

def train_epochs(X, T, eta, gamma, epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    # repeat epochs times: for every row update w (with decay) and b
    return w, b

def size(w, b):
    return math.sqrt(sum(v * v for v in w) + b * b)

${AND_X}
T = [1, -1, -1, -1]
print("plain :", round(size(*train_epochs(X, T, 1, 0.0, 10)), 2))
print("decay :", round(size(*train_epochs(X, T, 1, 0.1, 10)), 2))`,
    sol: `import math

def train_epochs(X, T, eta, gamma, epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    for e in range(epochs):
        for x, t in zip(X, T):
            for i in range(len(w)):
                w[i] = w[i] + eta * x[i] * t - gamma * w[i]
            b = b + eta * t - gamma * b
    return w, b

def size(w, b):
    return math.sqrt(sum(v * v for v in w) + b * b)

${AND_X}
T = [1, -1, -1, -1]
print("plain :", round(size(*train_epochs(X, T, 1, 0.0, 10)), 2))
print("decay :", round(size(*train_epochs(X, T, 1, 0.1, 10)), 2))`, input: '',
    tests: [['3 plain epochs → ([6, 6], -6)', "train_epochs([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, -1, -1, -1], 1, 0.0, 3) == ([6.0, 6.0], -6.0)"],
      ['decay keeps the size near 9.16 after 30 epochs', "abs(size(*train_epochs([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, -1, -1, -1], 1, 0.1, 30)) - 9.158) < 0.01"],
      ['OR, 2 plain epochs, η = 0.5 → ([2, 2], 2)', "train_epochs([[1, 1], [1, -1], [-1, 1], [-1, -1]], [1, 1, 1, -1], 0.5, 0.0, 2) == ([2.0, 2.0], 2.0)"],
      ['prints plain 34.64', /plain : 34\.64/], ['prints decay 9.02', /decay : 9\.02/]],
    hint: 'Three loops: for e in range(epochs): for x, t in zip(X, T): for i in range(len(w)): w[i] = w[i] + eta * x[i] * t - gamma * w[i]; then b = b + eta * t - gamma * b.',
    tg: { story: 'Data-va repeat pannina plain Hebb weights valarndhe pogum. Chinna decay γ adha control-la vekkum.',
      task: '<code>train_epochs(X, T, eta, gamma, epochs)</code> ezhudhunga: pass-a <code>epochs</code> thadava repeat; ovvoru row-layum <code>w[i] = w[i] + eta*x[i]*t - gamma*w[i]</code>, <code>b = b + eta*t - gamma*b</code>. <code>(w, b)</code> return. Program decay illaama, decay-oda (w, b) size print pannum.',
      plan: 'Epochs loop → rows loop → weights loop (decay-oda update) → rows loop-kulla b update → return.',
      hint: 'Moonu loops: for e in range(epochs): for x, t in zip(X, T): for i in range(len(w)): w[i] = w[i] + eta * x[i] * t - gamma * w[i]; appuram b = b + eta * t - gamma * b.' } },

  { label: 'Project', title: 'A Hebb toolkit: gates and a memory', story: 'Put the whole topic together: train Hebb nets for AND, OR and XOR, report how many rows each gets right, and use an outer-product memory to repair a noisy pattern.',
    task: 'Complete the four functions marked TODO: <code>train_hebb</code>, <code>predict</code> (net ≥ 0 → 1 else −1), <code>accuracy</code> (number of rows where predict equals the target) and <code>recall</code> (sign of x·W with W = Σ sᵀs). The report at the bottom is already written.',
    starter: `import numpy as np

def train_hebb(X, T, eta=1):
    # TODO: one pass of the Hebb rule, return (w, b)
    return [0] * len(X[0]), 0

def predict(w, b, x):
    # TODO: net = b + sum of w[i] * x[i]; return 1 if net >= 0 else -1
    return 0

def accuracy(w, b, X, T):
    # TODO: how many rows have predict(w, b, x) == t
    return 0

def recall(patterns, x):
    # TODO: W = sum of np.outer(s, s); return np.sign(x @ W) as a list of ints
    return list(x)

${AND_X}
for name, T in [("AND", [1, -1, -1, -1]), ("OR", [1, 1, 1, -1]), ("XOR", [-1, 1, 1, -1])]:
    w, b = train_hebb(X, T)
    print(name, "w =", w, "b =", b, "correct =", accuracy(w, b, X, T), "of 4")

stored = [[1, 1, 1, -1, -1, -1], [1, 1, -1, 1, 1, -1]]
noisy = [-1, 1, 1, -1, -1, -1]
print("memory:", noisy, "->", recall(stored, noisy))`,
    sol: `import numpy as np

def train_hebb(X, T, eta=1):
    w = [0] * len(X[0])
    b = 0
    for x, t in zip(X, T):
        for i in range(len(w)):
            w[i] = w[i] + eta * x[i] * t
        b = b + eta * t
    return w, b

def predict(w, b, x):
    net = b + sum(w[i] * x[i] for i in range(len(w)))
    return 1 if net >= 0 else -1

def accuracy(w, b, X, T):
    return sum(1 for x, t in zip(X, T) if predict(w, b, x) == t)

def recall(patterns, x):
    W = sum(np.outer(s, s) for s in patterns)
    return np.sign(np.array(x) @ W).astype(int).tolist()

${AND_X}
for name, T in [("AND", [1, -1, -1, -1]), ("OR", [1, 1, 1, -1]), ("XOR", [-1, 1, 1, -1])]:
    w, b = train_hebb(X, T)
    print(name, "w =", w, "b =", b, "correct =", accuracy(w, b, X, T), "of 4")

stored = [[1, 1, 1, -1, -1, -1], [1, 1, -1, 1, 1, -1]]
noisy = [-1, 1, 1, -1, -1, -1]
print("memory:", noisy, "->", recall(stored, noisy))`, input: '',
    tests: [['AND: w = [2, 2], b = -2, 4 of 4', /AND w = \[2, 2\] b = -2 correct = 4 of 4/],
      ['XOR: all weights 0, only 2 of 4', /XOR w = \[0, 0\] b = 0 correct = 2 of 4/],
      ['predict with other weights', "predict([1, -1, 2], 0, [1, 1, -1]) == -1 and predict([1, 1], -1, [1, 0]) == 1"],
      ['accuracy on the 3-input case that Hebb gets wrong: 3 of 4', "accuracy([0, 0, 0], -2, [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]], [1, -1, -1, -1]) == 3"],
      ['recall repairs another pattern', "recall([[1, -1, 1, -1]], [1, 1, 1, -1]) == [1, -1, 1, -1]"],
      ['memory line', /memory: .* -> \[1, 1, 1, -1, -1, -1\]/]],
    hint: 'train_hebb: the loop from task 2. predict: net = b + sum(w[i] * x[i] for i in range(len(w))). accuracy: sum(1 for x, t in zip(X, T) if predict(w, b, x) == t). recall: W = sum(np.outer(s, s) for s in patterns); np.sign(np.array(x) @ W).astype(int).tolist().',
    tg: { story: 'Mottha topic-a serthu: AND, OR, XOR-ku Hebb nets train panni, ovvonnum evlo rows sari nu report pannunga, outer-product memory vechu noisy pattern-a repair pannunga.',
      task: 'TODO mark panna naalu functions-a complete pannunga: <code>train_hebb</code>, <code>predict</code> (net ≥ 0 → 1 illa-na −1), <code>accuracy</code> (predict target-ku equal aagura rows ennikkai), <code>recall</code> (W = Σ sᵀs-oda x·W sign). Keezha report already ezhudhiyaachu.',
      plan: '(1) train_hebb = task 2 loop. (2) predict = net, appuram step. (3) accuracy = predict == t count. (4) recall = outer products sum, x @ W, sign, list.',
      hint: 'train_hebb: task 2 loop. predict: net = b + sum(w[i] * x[i] for i in range(len(w))). accuracy: sum(1 for x, t in zip(X, T) if predict(w, b, x) == t). recall: W = sum(np.outer(s, s) for s in patterns); np.sign(np.array(x) @ W).astype(int).tolist().' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\(\s*t\s*-\s*y\s*\)|t\s*-\s*y_?in/, en: 'You used an <b>error term</b> (t − y). That is the perceptron / delta rule (Topics 35 and 37). The Hebb rule has no error: <code>w[i] = w[i] + eta * x[i] * t</code>.', tg: '<b>Error term</b> (t − y) use pannirukeenga. Adhu perceptron / delta rule (Topics 35, 37). Hebb rule-la error illa: <code>w[i] = w[i] + eta * x[i] * t</code>.' },
  { code: /def train_hebb|def train_epochs/, no: /b\s*=\s*b\s*\+|b\s*\+=/, en: 'The <b>bias is never updated</b>. Add <code>b = b + eta * t</code> for every row (the bias is a weight whose input is always 1).', tg: '<b>Bias update aagave illa</b>. Ovvoru row-kkum <code>b = b + eta * t</code> add pannunga (bias = input eppovum 1 irukura weight).' },
  { code: /np\.outer\(\s*t\s*,\s*s\s*\)/, en: '<code>np.outer(t, s)</code> is the wrong way round: W must be (input length) × (output length), so use <code>np.outer(s, t)</code>.', tg: '<code>np.outer(t, s)</code> thalaikeezha: W (input length) × (output length)-aa irukkanum, so <code>np.outer(s, t)</code> use pannunga.' },
  { code: /return values\s*\n|return list\(x\)\s*\n|return 0\s*\n/, en: 'The function still returns its input unchanged: fill in the step marked by the comment.', tg: 'Function innum input-a appadiye return pannudhu: comment-la sonna step-a fill pannunga.' },
  { code: /net\s*>\s*0/, en: 'With <code>net &gt; 0</code> an input with net exactly 0 gets −1. The Hebb nets in this topic use <code>net &gt;= 0</code> → 1 (for XOR every net is 0).', tg: '<code>net &gt; 0</code>-la sariyaa net 0 irukura input −1 vaangum. Indha topic Hebb nets <code>net &gt;= 0</code> → 1 use pannum (XOR-la ella net-um 0).' },
  { err: /shapes .* not aligned|matmul: Input operand/, en: '<b>Shape error</b> in <code>x @ W</code>: x must have as many entries as W has rows. Build W = Σ outer(s, t) with s the input pattern.', tg: '<code>x @ W</code>-la <b>shape error</b>: W-la evlo rows irukko, x-la avlo entries irukkanum. s = input pattern-aa vechu W = Σ outer(s, t) kattunga.' },
  { code: /\.astype\(int\)/, no: /np\.sign/, en: 'Recall needs the <b>sign</b> of x·W: <code>np.sign(x @ W)</code>, then <code>.astype(int)</code>.', tg: 'Recall-ku x·W-oda <b>sign</b> venum: <code>np.sign(x @ W)</code>, appuram <code>.astype(int)</code>.' },
];

/* ---------- Exam prep ---------- */
const A = (q, a, k, tq, ta) => ({ q, a, co: 'CO4', k, tg: { q: tq, a: ta } });
const EXAM = {
  partA: [
    A("State Hebb's postulate.", 'Hebb (1949): "When an axon of cell A is near enough to excite cell B and repeatedly or persistently takes part in firing it, some growth process takes place so that A\'s efficiency in firing B is increased." In short: neurons that fire together wire together; the weight between two neurons grows when both are active at the same time.', 'K1',
      "Hebb's postulate sollunga.", 'A thirumba thirumba B-a fire panna help pannina A → B link strong aagum. "Fire together, wire together" nu oru line-la-um ezhudhunga.'),
    A('Write the Hebb learning rule for the weights and the bias.', `${T(R`w_i^{new} = w_i^{old} + \eta\, x_i\, y`)} and ${T(R`b^{new} = b^{old} + \eta\, y`)}, where x<sub>i</sub> is the input, y the output (the target t in a supervised Hebb net) and η the learning rate.`, 'K1',
      'Weights, bias-ku Hebb learning rule ezhudhunga.', 'Rendu formulas-um, ovvoru symbol artham-um (x input, y output = t, η learning rate).'),
    A('Why is bipolar representation preferred to binary in a Hebb net?', 'Δw = η x t is zero whenever x = 0 or t = 0, so with binary data most rows teach nothing (binary AND learns only from row (1, 1): w = (1, 1), b = 1, which fails 3 rows). With ±1 every product is non-zero, so every row contributes; bipolar AND gives w = (2, 2), b = −2 and all rows correct.', 'K2',
      'Hebb net-la binary-ai vida bipolar yen nalladhu?', '0 irundha product 0, edhuvum kathukkala. Binary AND (1, 1, 1) vs bipolar (2, 2, −2) example kudunga.'),
    A('Compute the Hebb weight change for x = 1, t = −1, η = 0.5.', `${T(R`\Delta w = \eta\, x\, t = 0.5 \times 1 \times (-1) = -0.5`)}. The weight decreases because input and target disagree.`, 'K3',
      'x = 1, t = −1, η = 0.5-ku Hebb weight change kandupidinga.', 'Δw = 0.5 × 1 × (−1) = −0.5; ottaadha signs → kora-yum.'),
    A('Give the final weights of a Hebb net for the bipolar AND function.', `One pass with η = 1 from zero: ${T(R`w_1 = \sum x_1 t = 2,\ w_2 = \sum x_2 t = 2,\ b = \sum t = -2`)}. Test: net = 2, −2, −2, −6 → outputs 1, −1, −1, −1, all correct.`, 'K3',
      'Bipolar AND function-ku Hebb net final weights kudunga.', 'w1 = 2, w2 = 2, b = −2; test nets 2, −2, −2, −6.'),
    A('Give the final weights of a Hebb net for the bipolar OR function.', `${T(R`w_1 = 1 + 1 - 1 + 1 = 2,\ w_2 = 1 - 1 + 1 + 1 = 2,\ b = 1 + 1 + 1 - 1 = 2`)}. Nets 6, 2, 2, −2 → 1, 1, 1, −1.`, 'K3',
      'Bipolar OR-ku Hebb net final weights.', 'w = (2, 2), b = 2; nets 6, 2, 2, −2.'),
    A('Why does a Hebb net fail for XOR?', 'XOR is not linearly separable, so no single neuron can solve it. With the Hebb rule the contributions cancel exactly: w1 = −1 + 1 − 1 + 1 = 0, w2 = 0, b = 0, so net = 0 for every input and the net cannot distinguish the classes.', 'K2',
      'XOR-ku Hebb net yen fail aagudhu?', 'Linearly separable illa; contributions cancel → w = (0, 0), b = 0, ella net-um 0.'),
    A('Can a Hebb net fail on linearly separable data? Give a reason.', 'Yes. Hebb has no error term, so it never corrects a wrong output; when the training patterns are not orthogonal their contributions can cancel. Example: (1,1,1)→1, (1,1,−1)→−1, (1,−1,1)→−1, (−1,1,1)→−1 gives w = (0,0,0), b = −2 and row 1 is wrong, although w = (1,1,1), b = −2 separates the data.', 'K2',
      'Linearly separable data-la Hebb net fail aagumaa? Reason.', 'Aamaa; error term illa, non-orthogonal patterns cancel. 3-input example-um working solution-um ezhudhunga.'),
    A('Differentiate the Hebb rule and the perceptron rule.', `Hebb: ${T(R`\Delta w = \eta\, x\, t`)}, no error, changes w on every pair, one pass, may fail on separable data. Perceptron: ${T(R`\Delta w = \eta\,(t - y)\,x`)}, changes w only when the output is wrong, repeats epochs, converges for separable data.`, 'K2',
      'Hebb rule, perceptron rule vithiyaasam.', 'Formula, error use, eppo update, epochs, guarantee — 2 columns table.'),
    A('What is an outer product? Give the outer product of s = (1, −1) and t = (1, 1).', `${T(R`s^T t`)} is the matrix of all products s<sub>i</sub>t<sub>j</sub>: ${T(R`\begin{bmatrix} 1 & 1 \\ -1 & -1 \end{bmatrix}`)}. It is the Hebb rule applied to every input–output pair of units at once.`, 'K2',
      'Outer product na enna? s = (1, −1), t = (1, 1)-oda outer product.', 'Ovvoru s_i t_j product irukura matrix; [[1, 1], [−1, −1]].'),
    A('Define auto-associative and hetero-associative memory.', 'Both store patterns in a weight matrix W = Σ sᵀt built by the Hebb (outer-product) rule. In an <b>auto-associative</b> memory t = s, so an input (possibly noisy) recalls itself. In a <b>hetero-associative</b> memory each input s recalls a different paired pattern t.', 'K1',
      'Auto-associative, hetero-associative memory define pannunga.', 'Auto: t = s, thannaiye recall. Hetero: s vera t-a recall. Rendum W = Σ sᵀt.'),
    A('Write the weight matrix of a hetero-associative net using the outer-product rule.', `${T(R`W = \sum_{p=1}^{P} s(p)^T t(p)`)}, i.e. ${T(R`w_{ij} = \sum_p s_i(p)\, t_j(p)`)}. W has (input length) rows and (output length) columns. Recall: ${T(R`y = \operatorname{sign}(xW)`)}.`, 'K1',
      'Outer-product rule-la hetero-associative net weight matrix ezhudhunga.', 'W = Σ sᵀt, w_ij = Σ s_i t_j, size, recall formula.'),
    A('Store s = (1, 1, −1) in an auto-associative net. Write W.', `${T(R`W = s^T s = \begin{bmatrix} 1 & 1 & -1 \\ 1 & 1 & -1 \\ -1 & -1 & 1 \end{bmatrix}`)} (a Hopfield-type net would set the diagonal to 0).`, 'K3',
      's = (1, 1, −1)-a auto-associative net-la store pannunga. W ezhudhunga.', 'W[i][j] = s_i s_j; 3 × 3 matrix.'),
    A('Why are orthogonal patterns preferred in an associative memory?', `Recall of a stored s<sub>p</sub> gives ${T(R`s_p W = n\, t_p + \sum_{q \ne p} (s_p \cdot s_q)\, t_q`)}. For orthogonal patterns s<sub>p</sub>·s<sub>q</sub> = 0, so the crosstalk vanishes and every pair is recalled perfectly.`, 'K2',
      'Associative memory-la orthogonal patterns yen better?', 'Crosstalk term (s_p·s_q) t_q; orthogonal-na 0.'),
    A('What is crosstalk in a Hebbian associative memory?', 'The unwanted part of the recall that comes from the other stored pairs: (s<sub>p</sub>·s<sub>q</sub>) t<sub>q</sub>. When patterns overlap (non-orthogonal), it can cancel or overturn the wanted term; e.g. s<sub>1</sub>W = 4t<sub>1</sub> + 2t<sub>2</sub> + 2t<sub>3</sub> = (0, 0) when t<sub>2</sub> = t<sub>3</sub> = −t<sub>1</sub>.', 'K2',
      'Hebbian associative memory-la crosstalk na enna?', 'Matha pairs-la irundhu varra thevai illaadha part; example (0, 0).'),
    A('Why do Hebbian weights grow without bound?', 'The plain Hebb rule only adds η x y; there is no term that decreases a weight when the pattern repeats. Repeating the AND pass e times gives (2e, 2e, −2e), size 2√3 e, which grows forever.', 'K2',
      'Hebbian weights yen mudivillaama valarum?', 'Add mattum; kora-ykkura term illa; (2e, 2e, −2e) example.'),
    A("Write Oja's rule and state its purpose.", `${T(R`\Delta w_i = \eta\, y\,(x_i - y\, w_i)`)}, with ${T(R`y = \sum_i w_i x_i`)}. The extra term −ηy²w<sub>i</sub> normalises the weights: ‖w‖ tends to 1 and w points along the first principal component of the input data.`, 'K1',
      "Oja's rule ezhudhi adhoda purpose sollunga.", 'Formula; normalisation, ‖w‖ → 1, first principal component.'),
    A('Write the Hebb rule with weight decay and find its balance point for a constant Hebb term a.', `${T(R`\Delta w = \eta\, x\, y - \gamma\, w`)}. Setting Δw = 0 with ηxy = a gives ${T(R`w^* = a / \gamma`)}; e.g. a = 1, γ = 0.2 → w* = 5.`, 'K3',
      'Weight decay-oda Hebb rule ezhudhi, constant Hebb term a-ku balance point kandupidinga.', 'Δw = 0 → w* = a/γ; example 5.'),
    A('Why is Hebbian learning called biologically plausible?', 'The weight change uses only information available at the synapse: the activity of the two neurons it connects (x and y). No error signal has to be sent back from the output, unlike backpropagation.', 'K2',
      'Hebbian learning yen biologically plausible nu solraanga?', 'Local information mattum (x, y); error pinnaadi poga vendiyadhilla.'),
    A('Is Hebbian learning supervised or unsupervised? Explain.', 'It can be both. In a Hebb net the output is clamped to the target (y = t), which is supervised. In the original rule y is the neuron\'s own output, so the neuron strengthens correlations in the input with no teacher, which is unsupervised (e.g. Oja\'s PCA neuron).', 'K2',
      'Hebbian learning supervised-aa unsupervised-aa? Explain.', 'Rendum: y = t supervised; y = own output unsupervised (Oja).'),
  ],
  partB: [
    { q: 'Design a Hebb net to implement the logical AND function with bipolar inputs and targets. Show the weight changes for every training pair and test the net.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Data and rule</b> <span class="mk">2 marks</span> Rows (1,1)→1, (1,−1)→−1, (−1,1)→−1, (−1,−1)→−1; η = 1; ${T(R`\Delta w_i = x_i t,\ \Delta b = t`)}; start w1 = w2 = b = 0.</li>
        <li><b>Training table</b> <span class="mk">6 marks</span> ${hebbTable(BIP, GATES.AND)}</li>
        <li><b>Final net</b> <span class="mk">1 mark</span> w1 = 2, w2 = 2, b = −2; net = 2x1 + 2x2 − 2.</li>
        <li><b>Testing</b> <span class="mk">3 marks</span> ${verifyTable(BIP, GATES.AND, [2, 2], -2, true)}</li>
        <li><b>Decision line</b> <span class="mk">1 mark</span> x2 = 1 − x1 separates (1, 1) from the other three corners.</li></ol>`,
      tg: { q: 'Bipolar inputs, targets-oda logical AND-ku Hebb net design pannunga. Ovvoru training pair-kkum weight changes kaatti, net-a test pannunga.', a: 'Plan: data + rule → 4-row table (Δ, running weights) → (2, 2, −2) → test table (nets 2, −2, −2, −6) → decision line.' } },
    { q: 'Train a Hebb net for the OR function using (a) binary inputs and targets and (b) bipolar inputs and targets. Compare the results and explain why bipolar representation is better.', marks: 15, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>(a) Binary</b> <span class="mk">5 marks</span> Rows (1,1)→1, (1,0)→1, (0,1)→1, (0,0)→0. Δ = (1,1,1), (1,0,1), (0,1,1), (0,0,0): w = (2, 2), b = 3. Nets 7, 5, 5, 3 → all 1 (binary step): row (0, 0) wrong, 3 of 4.</li>
        <li><b>(b) Bipolar</b> <span class="mk">5 marks</span> ${hebbTable(BIP, GATES.OR)} w = (2, 2), b = 2; nets 6, 2, 2, −2 → 1, 1, 1, −1: 4 of 4.</li>
        <li><b>Comparison</b> <span class="mk">2 marks</span> Binary fails on (0, 0); bipolar is correct everywhere.</li>
        <li><b>Reason</b> <span class="mk">3 marks</span> Δw = η x t = 0 when x = 0 or t = 0: the row (0, 0, 0) teaches nothing, so the "no" case is never learned. In bipolar every row contributes (−1 × −1 = +1 carries the "both off" information).</li></ol>`,
      tg: { q: 'OR function-ku (a) binary, (b) bipolar inputs, targets-oda Hebb net train pannunga. Results compare panni bipolar yen better nu explain pannunga.', a: 'Plan: binary table → (2, 2, 3), (0, 0) thappu → bipolar table → (2, 2, 2), 4-um sari → zero product reason.' } },
    { q: "Explain Hebb's postulate and the Hebb learning rule. Write the Hebb net training algorithm and discuss its limitations.", marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Postulate</b> <span class="mk">2 marks</span> Repeated co-activation of neurons A and B strengthens the A→B synapse: "fire together, wire together".</li>
        <li><b>Rule</b> <span class="mk">2 marks</span> ${T(R`\Delta w_i = \eta\, x_i\, y,\ \ \Delta b = \eta\, y`)}; four bipolar cases: agree → +, disagree → −.</li>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> Step 0: w = 0, b = 0. Step 1: for each pair s:t set x = s, y = t; w<sub>i</sub> += η x<sub>i</sub> y; b += η y. Step 2: stop after one pass. Test: net = b + Σ x<sub>i</sub>w<sub>i</sub>, y = 1 if net ≥ 0 else −1.</li>
        <li><b>Limitations</b> <span class="mk">5 marks</span> (i) no error term, so it cannot correct mistakes and may fail even on separable data; (ii) fails for non-separable problems (XOR → w = 0); (iii) binary 0/1 data learn almost nothing; (iv) memory capacity limited, non-orthogonal patterns cause crosstalk; (v) weights grow without bound if training repeats (fix: weight decay, Oja's rule).</li></ol>`,
      tg: { q: "Hebb's postulate, Hebb learning rule explain pannunga. Hebb net training algorithm ezhudhi, limitations discuss pannunga.", a: 'Plan: postulate → rule + 4 cases → steps 0–2 + test → 5 limitations (error illa, XOR, binary, crosstalk, growth).' } },
    { q: 'Using the outer-product rule, construct a hetero-associative net that stores s(1) = (1, 1, −1, −1) → t(1) = (1, −1) and s(2) = (1, −1, 1, −1) → t(2) = (−1, 1). Test it with both training inputs and with the noisy input (1, 1, −1, 1).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Rule</b> <span class="mk">2 marks</span> ${T(R`W = s(1)^T t(1) + s(2)^T t(2)`)}, size 4 × 2.</li>
        <li><b>Outer products</b> <span class="mk">4 marks</span> ${T(`${matTex(outer([1, 1, -1, -1], [1, -1]))} + ${matTex(outer([1, -1, 1, -1], [-1, 1]))} = ${matTex(storeW([[1, 1, -1, -1], [1, -1, 1, -1]], [[1, -1], [-1, 1]]))}`)}</li>
        <li><b>Test s(1), s(2)</b> <span class="mk">4 marks</span> s(1)W = (0 + 2 + 2 + 0, 0 − 2 − 2 + 0) = (4, −4) → (1, −1) ✓; s(2)W = (0 − 2 − 2 + 0, 0 + 2 + 2 + 0) = (−4, 4) → (−1, 1) ✓.</li>
        <li><b>Noisy input</b> <span class="mk">2 marks</span> (1, 1, −1, 1)W = (4, −4) → (1, −1) = t(1): the error in the 4th component is tolerated (row 4 of W is zero).</li>
        <li><b>Why it works</b> <span class="mk">1 mark</span> s(1)·s(2) = 0 (orthogonal) → no crosstalk.</li></ol>`,
      tg: { q: 'Outer-product rule vechu s(1) = (1, 1, −1, −1) → t(1) = (1, −1), s(2) = (1, −1, 1, −1) → t(2) = (−1, 1) store pannura hetero-associative net kattunga. Training inputs, noisy input (1, 1, −1, 1)-la test pannunga.', a: 'Plan: W formula → rendu outer products → sum → s(1)W, s(2)W → noisy test → orthogonal reason.' } },
    { q: 'Explain auto-associative memory. Store s = (1, 1, 1, −1) with the Hebb rule and test the net with (i) one mistaken entry, (ii) two missing entries, (iii) two mistaken entries. Comment on the results.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Auto-associative: the pattern is stored with itself (t = s); a noisy or partial input should recall the stored pattern. W = Σ sᵀs, recall y = sign(xW).</li>
        <li><b>Weights</b> <span class="mk">3 marks</span> ${T(`W = s^T s = ${matTex(outer([1, 1, 1, -1], [1, 1, 1, -1]))}`)}</li>
        <li><b>(i)</b> <span class="mk">2 marks</span> x = (−1, 1, 1, −1): xW = (2, 2, 2, −2) → (1, 1, 1, −1) ✓.</li>
        <li><b>(ii)</b> <span class="mk">2 marks</span> x = (0, 0, 1, −1): xW = (2, 2, 2, −2) → recalled ✓.</li>
        <li><b>(iii)</b> <span class="mk">2 marks</span> x = (−1, −1, 1, −1): xW = (0, 0, 0, 0) → not recognised.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> xW = (x·s)s, so recall succeeds while x agrees with s on more places than it disagrees (x·s &gt; 0). Two mistakes out of four give x·s = 0.</li></ol>`,
      tg: { q: 'Auto-associative memory explain pannunga. s = (1, 1, 1, −1)-a Hebb rule-aal store panni (i) oru thappu, (ii) rendu missing, (iii) rendu thappu entries-oda test pannunga. Results pathi comment.', a: 'Plan: idea → W = sᵀs (4 × 4) → moonu tests (2s, 2s, 0) → x·s > 0 rule.' } },
    { q: 'Compare the Hebb rule, the perceptron learning rule and the delta rule with respect to the update formula, use of error, convergence and applications.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Update formulas</b> <span class="mk">3 marks</span> Hebb ${T(R`\Delta w = \eta x t`)}; perceptron ${T(R`\Delta w = \eta (t - y) x`)} with step output y; delta (LMS) ${T(R`\Delta w = \eta (t - y_{in}) x`)} with linear output.</li>
        <li><b>Error</b> <span class="mk">2 marks</span> Hebb: none, correlation only. Perceptron: discrete error, update only on mistakes. Delta: continuous error, update proportional to it.</li>
        <li><b>Training and convergence</b> <span class="mk">4 marks</span> Hebb: one pass, no guarantee except for orthogonal patterns, weights grow if repeated. Perceptron: epochs until no mistakes; converges in finitely many steps for linearly separable data. Delta: gradient descent on E = ½Σ(t − y<sub>in</sub>)²; converges to the least-squares weights for small η, even for non-separable data.</li>
        <li><b>Worked comparison</b> <span class="mk">2 marks</span> At w = (1, 1), b = 1 with row (1, 1), t = 1 (correct): Hebb Δw = (1, 1); perceptron (0, 0); delta (1 − 3)(1, 1) = (−2, −2).</li>
        <li><b>Applications</b> <span class="mk">2 marks</span> Hebb: associative memory, Hopfield nets, unsupervised feature learning (Oja/PCA). Perceptron: linear classifiers. Delta: Adaline, adaptive filters, basis of backpropagation (Unit V).</li></ol>`,
      tg: { q: 'Hebb rule, perceptron rule, delta rule-a update formula, error use, convergence, applications-la compare pannunga.', a: 'Plan: 3 formulas → error → epochs/convergence → oru numeric comparison → applications. Table-aa-vum ezhudhalaam.' } },
    { q: 'Show that a Hebb net cannot learn the XOR function, and give an example of linearly separable data on which the Hebb net also fails. Explain both failures.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>XOR table</b> <span class="mk">4 marks</span> ${hebbTable(BIP, GATES.XOR)}</li>
        <li><b>XOR result</b> <span class="mk">2 marks</span> w = (0, 0), b = 0 → net = 0 for all inputs; output +1 everywhere, 2 of 4 correct. XOR is not linearly separable, so no single-layer net can solve it.</li>
        <li><b>Separable example</b> <span class="mk">4 marks</span> (1,1,1)→1, (1,1,−1)→−1, (1,−1,1)→−1, (−1,1,1)→−1: w = (0, 0, 0), b = −2; net = −2 for every row; row 1 wrong. Yet w = (1, 1, 1), b = −2 gives nets 1, −1, −1, −1 (all correct).</li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> Hebb adds x·t blindly; the input patterns are not orthogonal, so their contributions cancel; there is no error term to repair the result. The perceptron rule (Topic 35) would converge here.</li></ol>`,
      tg: { q: 'Hebb net XOR-a kathukka mudiyaadhu nu kaattunga; Hebb net fail aagura linearly separable data example kudunga. Rendu failures-ayum explain pannunga.', a: 'Plan: XOR table → (0, 0, 0) → 3-input example → working solution → non-orthogonal + error illa reason.' } },
    { q: "Explain the problem of unbounded weight growth in Hebbian learning. Derive the effect of repeated training on the AND Hebb net and describe weight decay and Oja's rule as remedies.", marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Problem</b> <span class="mk">2 marks</span> Plain Hebb only adds η x y; correlated activity keeps increasing w, and in unsupervised Hebb a larger w makes y larger, which makes Δw larger (positive feedback).</li>
        <li><b>Derivation</b> <span class="mk">3 marks</span> One AND epoch adds (2, 2, −2); after e epochs (2e, 2e, −2e), ${T(R`\|(w,b)\| = 2\sqrt3\, e`)}: 34.64 after 10 epochs, 103.92 after 30. The decision is unchanged (sign of net is the same); only the scale grows.</li>
        <li><b>Weight decay</b> <span class="mk">4 marks</span> ${T(R`\Delta w_i = \eta x_i y - \gamma w_i`)}; balance where growth equals leak, ${T(R`w^* = \eta x y / \gamma`)} for a constant Hebb term. AND with η = 1, γ = 0.1 per step: size 9.02 after 10 epochs, settling near 9.16.</li>
        <li><b>Oja's rule</b> <span class="mk">4 marks</span> ${T(R`\Delta w_i = \eta y (x_i - y w_i),\ y = w^T x`)}. The term −ηy²w keeps ‖w‖ → 1, and w converges to the eigenvector of the input correlation matrix with the largest eigenvalue: the first principal component. It is Hebb + normalisation, still local.</li></ol>`,
      tg: { q: "Hebbian learning-la mudivillaadha weight growth problem explain pannunga. AND Hebb net-la repeated training effect derive panni, weight decay, Oja's rule remedies describe pannunga.", a: 'Plan: problem (positive feedback) → (2e, 2e, −2e), 3.464 e → decay formula + w* = a/γ + 9.16 → Oja formula + PCA.' } },
    { q: 'Write a Python program that trains a Hebb net for any two-input logic gate with bipolar data, prints the weight table row by row, and tests the net. Trace it for the AND gate.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">${PY_LOOP.replace(/</g, '&lt;')}
for (x1, x2), t in zip(X, T):
    net = b + x1 * w1 + x2 * w2
    print(x1, x2, net, 1 if net >= 0 else -1, t)</pre></li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> The weights start at 0; each loop pass applies Δw<sub>i</sub> = η x<sub>i</sub> t and Δb = η t; the test loop computes net and the bipolar step. Changing T gives any gate.</li>
        <li><b>Trace (AND)</b> <span class="mk">4 marks</span> printed lines: 1 1 1 → 1 1 1; 1 −1 −1 → 0 2 0; −1 1 −1 → 1 1 −1; −1 −1 −1 → 2 2 −2. Test nets 2, −2, −2, −6 → 1, −1, −1, −1.</li>
        <li><b>Output</b> <span class="mk">1 mark</span> w1 = 2, w2 = 2, b = −2: all four rows correct.</li></ol>`,
      tg: { q: 'Bipolar data-oda endha two-input logic gate-kkum Hebb net train panni, weight table row by row print panni, net-a test pannura Python program ezhudhunga. AND gate-ku trace pannunga.', a: 'Plan: code (loop + test) → explanation → 4 printed lines → final weights.' } },
    { q: 'Discuss the biological basis and the unsupervised nature of Hebbian learning. How is it used in associative memories and what limits the number of patterns that can be stored?', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Biology</b> <span class="mk">3 marks</span> Hebb (1949); long-term potentiation: synapses strengthen with correlated pre- and post-synaptic firing; the rule is local (only x and y). Classical conditioning (Pavlov: bell + food → bell alone) fits the rule.</li>
        <li><b>Unsupervised</b> <span class="mk">3 marks</span> With y = the neuron's own output the rule needs no teacher; it strengthens correlations present in the data; with normalisation (Oja) the neuron extracts the principal component. A supervised Hebb net simply clamps y = t.</li>
        <li><b>Associative memory</b> <span class="mk">4 marks</span> Store pairs with W = Σ sᵀt (outer products); recall y = sign(xW) = sign(Σ (x·s<sub>q</sub>) t<sub>q</sub>). Auto-associative (t = s) memories repair noisy patterns while x·s &gt; 0 for one stored pattern; Hopfield nets feed the output back.</li>
        <li><b>Capacity</b> <span class="mk">3 marks</span> Crosstalk (s<sub>p</sub>·s<sub>q</sub>)t<sub>q</sub> from non-orthogonal patterns; at most n mutually orthogonal patterns of length n; with random patterns about 0.14 n for a Hopfield net. Example of failure: s<sub>1</sub>W = 4t<sub>1</sub> + 2t<sub>2</sub> + 2t<sub>3</sub> = (0, 0).</li></ol>`,
      tg: { q: 'Hebbian learning-oda biological basis, unsupervised nature discuss pannunga. Associative memories-la epdi use aagudhu, store panna mudiyura patterns ennikkai-a edhu limit pannudhu?', a: 'Plan: biology + LTP + Pavlov → unsupervised + Oja → W = Σ sᵀt, recall → crosstalk, n orthogonal, 0.14 n, (0, 0) example.' } },
  ],
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Hebb rule', R`w_i^{new} = w_i^{old} + \eta\, x_i\, y,\qquad b^{new} = b^{old} + \eta\, y`, 'Change = learning rate × input × output. In a Hebb net y = t. No error term.'],
  ['Hebb net after one pass', R`w_i = \eta \sum_p s_i(p)\, t(p),\qquad b = \eta \sum_p t(p)`, 'Start at zero; the order of the pairs does not matter.'],
  ['Net input and output', R`\text{net} = b + \sum_i x_i w_i,\qquad y = \begin{cases} 1 & \text{net} \ge 0 \\ -1 & \text{net} < 0 \end{cases}`, 'Bipolar step activation with threshold 0.'],
  ['Outer-product (associative) memory', R`W = \sum_p s(p)^T\, t(p),\qquad w_{ij} = \sum_p s_i(p)\, t_j(p)`, 'Auto-associative: t = s. Hetero-associative: t different from s.'],
  ['Recall and crosstalk', R`y = \operatorname{sign}(xW),\qquad xW = \sum_q (x \cdot s_q)\, t_q`, 'Orthogonal patterns (s_p · s_q = 0) give no crosstalk.'],
  ['Weight decay and Oja', R`\Delta w_i = \eta x_i y - \gamma w_i,\qquad \Delta w_i = \eta\, y\,(x_i - y\, w_i)`, 'Stop unbounded growth; Oja keeps ‖w‖ → 1 (first principal component).'],
];

/* ---------- Animations ---------- */
const neuronPic = (x, y, w, note, labels = ['A (input x)', 'B (output y)']) => {
  const col = v => v > 0 ? '#0f766e' : v < 0 ? '#98a2b3' : '#e8ecf3';
  const node = (v, lab) => `<div style="text-align:center"><div style="width:74px;height:74px;border-radius:50%;margin:auto;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.3em;color:#fff;background:${col(v)};box-shadow:${v > 0 ? '0 0 14px #0f766e' : 'none'}">${v === null ? '?' : sg(v)}</div><div class="stepinfo">${lab}</div></div>`;
  const th = Math.max(1, Math.min(14, 2 + 3 * Math.abs(w)));
  return `<div class="pickrow" style="align-items:center;gap:6px">${node(x, labels[0])}<div style="text-align:center;min-width:170px"><div style="height:${th}px;background:${w >= 0 ? '#2e44b8' : '#c9403a'};border-radius:8px"></div><div class="stepinfo">w = <b>${nf(w)}</b></div></div>${node(y, labels[1])}</div>${note ? `<div class="fbox" style="margin-top:8px">${note}</div>` : ''}`;
};
const ANIMS = {
  /* NEW WORD: Hebb's postulate. Two neurons; the link grows when they agree and shrinks when they disagree */
  fire(el){
    const lines = ['<b>Hebb rule</b> for one weight: ' + T(R`\Delta w = \eta\, x\, y \quad (\eta = 1)`),
      T(R`x = +1,\ y = +1:\ \Delta w = +1`), T(R`x = -1,\ y = -1:\ \Delta w = +1`), T(R`x = +1,\ y = -1:\ \Delta w = -1`), T(R`x = -1,\ y = +1:\ \Delta w = -1`),
      '<b>Agree → stronger, disagree → weaker</b>', '<b>Lunch bell</b> (η = 0.25, x = y = 1 daily): ' + T(R`w_d = 0.25\,d`), T(R`w_4 = 1.00 \Rightarrow \text{bell alone fires}`)];
    const W = (v, c, h) => lv('w', L2s('strength of the link A → B', 'A → B link strength'), nf(v), c, h);
    const X = v => lv('x', L2s('activity of the sending neuron', 'anuppura neuron activity'), sg(v), L2s('+1 active, −1 silent', '+1 active, −1 silent'));
    const Y = v => lv('y', L2s('activity of the receiving neuron', 'vaangura neuron activity'), sg(v), L2s('+1 active, −1 silent', '+1 active, −1 silent'));
    const D = (v, c) => lv('Δw', L2s('change of the weight', 'weight change'), sg(v), c, true);
    const frames = [
      { pic: neuronPic(null, null, 0), upto: 1, on: 0, vars: [W(0, L2s('start', 'start'))], cap: ['Two neurons joined by a synapse of strength w = 0. The Hebb rule changes w by η · x · y: the product of the two activities.', 'Rendu neurons, w = 0 strength synapse-aal inaikkappattirukku. Hebb rule w-a η · x · y alavu maathum: rendu activities-oda product.'] },
      { pic: neuronPic(1, 1, 1, T(R`\Delta w = (+1)(+1) = +1`)), upto: 2, on: 1, vars: [X(1), Y(1), D(1, '(+1)(+1)'), W(1, '0 + 1', true)], cap: ['Both neurons fire together: Δw = +1. The link gets stronger (thicker line).', 'Rendu neurons-um serndhu fire: Δw = +1. Link strong aagudhu (line thadimaa).'] },
      { pic: neuronPic(-1, -1, 2, T(R`\Delta w = (-1)(-1) = +1`)), upto: 3, on: 2, vars: [X(-1), Y(-1), D(1, '(−1)(−1)'), W(2, '1 + 1', true)], cap: ['Both are silent together: in bipolar coding (−1)(−1) = +1, so this also strengthens the link. With 0/1 coding this case would teach nothing.', 'Rendum serndhu silent: bipolar coding-la (−1)(−1) = +1, so idhuvum link-a strong pannum. 0/1 coding-la indha case edhuvum solli kudukkaadhu.'] },
      { pic: neuronPic(1, -1, 1, T(R`\Delta w = (+1)(-1) = -1`)), upto: 4, on: 3, vars: [X(1), Y(-1), D(-1, '(+1)(−1)'), W(1, '2 − 1', true)], cap: ['A fires but B stays silent: they disagree, Δw = −1. The link weakens.', 'A fire aagudhu, B silent: ottu pogala, Δw = −1. Link weak aagudhu.'] },
      { pic: neuronPic(-1, 1, 0, T(R`\Delta w = (-1)(+1) = -1`)), upto: 5, on: 4, vars: [X(-1), Y(1), D(-1, '(−1)(+1)'), W(0, '1 − 1', true)], cap: ['A silent, B fires: again they disagree, Δw = −1. After the four cases the link is back at 0.', 'A silent, B fire: thirumba ottu pogala, Δw = −1. Naalu cases-ku appuram link thirumba 0.'] },
      { pic: `<table class="t mini"><tr><th>x</th><th>y</th><th>Δw = x·y</th><th>${L2s('meaning', 'artham')}</th></tr><tr><td>+1</td><td>+1</td><td><b style="color:var(--acc)">+1</b></td><td>${L2s('fire together → wire together', 'serndhu fire → serndhu wire')}</td></tr><tr><td>−1</td><td>−1</td><td><b style="color:var(--acc)">+1</b></td><td>${L2s('silent together → also agree', 'serndhu silent → adhuvum agree')}</td></tr><tr><td>+1</td><td>−1</td><td><b style="color:var(--red)">−1</b></td><td>${L2s('disagree → weaker', 'ottaadhu → weak')}</td></tr><tr><td>−1</td><td>+1</td><td><b style="color:var(--red)">−1</b></td><td>${L2s('disagree → weaker', 'ottaadhu → weak')}</td></tr></table>`, upto: 6, on: 5, vars: [], cap: ['<b>Rule of thumb:</b> same sign → the weight grows; opposite signs → it shrinks. No error, no teacher: only the two activities.', '<b>Easy rule:</b> same sign → weight valarum; opposite sign → kora-yum. Error-um illa, teacher-um illa: rendu activities mattum.'] },
      { pic: neuronPic(1, 1, 0.5, T(R`\text{day } 2:\ w = 0.25 + 0.25 = 0.50`), ['bell (x)', 'hunger (y)']), upto: 7, on: 6, vars: [lv('η', 'learning rate', '0.25', L2s('chosen', 'choose pannadhu')), W(0.5, '0.25 × 2 days', true)], cap: ['The lunch bell: every day the bell and hunger are active together, so the link grows by 0.25 a day.', 'Lunch bell: dhinamum bell-um pasi-yum serndhu active, so link naal-ku 0.25 valarudhu.'] },
      { pic: neuronPic(1, 1, 1, T(R`\text{day } 4:\ w = 1.00 \ge 1:\ \text{the bell alone fires hunger}`), ['bell (x)', 'hunger (y)']), upto: 8, on: 7, vars: [W(1, '0.25 × 4 days', true), lv('net', L2s('input to hunger from the bell alone', 'bell mattum-la irundhu pasi-ku input'), '1.00', 'w × 1')], cap: ['After 4 days w = 1.00: the bell alone pushes the hunger neuron over its threshold. The association was learned with no teacher.', '4 naal-ku appuram w = 1.00: bell mattume pasi neuron-a threshold-ku mela thallum. Teacher illaama association kathukittaachu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* worked example: the AND Hebb net, row by row, with the decision line moving on a graph */
  andnet(el){
    const R0 = AND_RUN.rows;
    const lines = [T(R`\text{start: } (w_1, w_2, b) = (0, 0, 0)`)].concat(R0.map((o, i) => T(`\\text{row ${i + 1}: } x = (${o.x.map(nf).join(', ')}),\\ t = ${nf(o.t)}:\\ \\Delta = (${nf(o.dw[0])}, ${nf(o.dw[1])}, ${nf(o.db)}) \\Rightarrow (${nf(o.w[0])}, ${nf(o.w[1])}, ${nf(o.b)})`)), [T(R`\text{net} = 2x_1 + 2x_2 - 2:\ \ 2, -2, -2, -6 \Rightarrow 1, -1, -1, -1\ \checkmark`)]);
    const mini = (w, b, hi) => host => { const line = clipLine(w[0], w[1], b); MK.plot(host.querySelector('.mp'), { x: [-1.6, 1.6], y: [-1.6, 1.6], w: 360, h: 300, xlabel: 'x1', ylabel: 'x2', segs: line ? [line] : [], points: BIP.map((x, i) => ({ x: x[0], y: x[1], r: i === hi ? 10 : 7, color: GATES.AND[i] > 0 ? '#0f766e' : '#c9403a', label: i === hi ? L2s('this row', 'indha row') : '' })) }); };
    const pic = (w, b, txt) => `<div class="pickrow" style="align-items:flex-start"><div class="miniplot"><div class="lhead">${L2s('decision line w1·x1 + w2·x2 + b = 0', 'decision line w1·x1 + w2·x2 + b = 0')}</div><div class="mp"></div></div><div class="fbox">${txt}</div></div>`;
    const frames = [{ pic: pic([0, 0], 0, L2s('w = (0, 0), b = 0: no line yet (net = 0 everywhere).', 'w = (0, 0), b = 0: innum line illa (ella idathulayum net = 0).')), after: mini([0, 0], 0, -1), upto: 1, on: 0,
      vars: [lv('w1, w2, b', L2s('weights and bias', 'weights, bias'), '0, 0, 0', L2s('Step 0', 'Step 0'), true)], cap: ['Start with every weight at zero. Green points have target +1, red points −1.', 'Ella weight-um zero-la start. Green points target +1, red points −1.'] }];
    R0.forEach((o, i) => { const prev = i ? R0[i - 1] : { w: [0, 0], b: 0 };
      frames.push({ pic: pic(o.w, o.b, `${T(`\\Delta w_1 = (${nf(o.x[0])})(${nf(o.t)}) = ${nf(o.dw[0])},\\ \\Delta w_2 = (${nf(o.x[1])})(${nf(o.t)}) = ${nf(o.dw[1])},\\ \\Delta b = ${nf(o.db)}`)}<br>${T(`(${nf(prev.w[0])}, ${nf(prev.w[1])}, ${nf(prev.b)}) + (${nf(o.dw[0])}, ${nf(o.dw[1])}, ${nf(o.db)}) = (${nf(o.w[0])}, ${nf(o.w[1])}, ${nf(o.b)})`)}`), after: mini(o.w, o.b, i), upto: i + 2, on: i + 1,
        vars: [lv('x', L2s('input of this row', 'indha row input'), `(${o.x.map(nf).join(', ')})`, `row ${i + 1}`), lv('t', L2s('target (the output is clamped to it)', 'target (output idhukku clamp)'), sg(o.t), 'AND'), lv('Δw1, Δw2, Δb', L2s('the Hebb changes', 'Hebb changes'), `${sg(o.dw[0])}, ${sg(o.dw[1])}, ${sg(o.db)}`, 'x1·t, x2·t, t'), lv('w1, w2, b', L2s('running weights', 'running weights'), `${nf(o.w[0])}, ${nf(o.w[1])}, ${nf(o.b)}`, L2s('old + Δ', 'pazhaya + Δ'), true)],
        cap: [[`Row 1: input (1, 1), target +1. Every Δ is +1, so (1, 1, 1). The line x2 = −1 − x1 appears.`, `Row 1: input (1, 1), target +1. Ovvoru Δ-um +1, so (1, 1, 1). x2 = −1 − x1 line varudhu.`], [`Row 2: (1, −1) with target −1. Δ = (−1, +1, −1): w1 goes down, w2 up, b down → (0, 2, 0). The line is now horizontal (x2 = 0).`, `Row 2: (1, −1), target −1. Δ = (−1, +1, −1): w1 kora-yum, w2 yerum, b kora-yum → (0, 2, 0). Line ippo horizontal (x2 = 0).`], [`Row 3: (−1, 1) with target −1. Δ = (+1, −1, −1) → (1, 1, −1). Line x2 = 1 − x1.`, `Row 3: (−1, 1), target −1. Δ = (+1, −1, −1) → (1, 1, −1). Line x2 = 1 − x1.`], [`Row 4: (−1, −1) with target −1. Δ = (+1, +1, −1) → <b>(2, 2, −2)</b>. Only the corner (1, 1) is on the positive side: AND is learned in one pass.`, `Row 4: (−1, −1), target −1. Δ = (+1, +1, −1) → <b>(2, 2, −2)</b>. (1, 1) corner mattum positive side-la: oru pass-la AND kathukittaachu.`]][i] }); });
    frames.push({ pic: pic([2, 2], -2, verifyTable(BIP, GATES.AND, [2, 2], -2, true)), after: mini([2, 2], -2, -1), upto: 6, on: 5, vars: [lv('net', L2s('net input of each row', 'ovvoru row net input'), '2, −2, −2, −6', '2x1 + 2x2 − 2', true), lv('y', L2s('outputs', 'outputs'), '1, −1, −1, −1', 'net ≥ 0 → 1')], cap: ['Test: every output equals its target. Finish every exam answer with this check.', 'Test: ovvoru output-um target-ku equal. Ovvoru exam answer-ayum indha check-oda mudinga.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The table, row by row', 'Table, row by row'), speed: 3400 });
  },

  /* auto-associative memory: store s, repair a noisy copy */
  recall(el){
    const s = [1, 1, 1, -1], W = outer(s, s);
    const lines = [T(R`s = (1, 1, 1, -1),\quad W = s^T s`), T(`W = ${matTex(W)}`), T(R`x W = (x \cdot s)\, s`), T(R`x = (-1, 1, 1, -1):\ x\cdot s = 2 \Rightarrow (2, 2, 2, -2) \to s\ \checkmark`), T(R`x = (0, 0, 1, -1):\ x\cdot s = 2 \Rightarrow s\ \checkmark`), T(R`x = (-1, -1, 1, -1):\ x\cdot s = 0 \Rightarrow (0,0,0,0)\ \times`)];
    const row = (lab, v, diff) => `<div style="margin:4px 0"><span class="stepinfo" style="display:inline-block;width:90px">${lab}</span>${gridHTML(v, 4, { sz: 26, diff })}</div>`;
    const test = (x, lab) => { const yin = vecMat(x, W), y = yin.map(sgn); return { yin, y, pic: row(L2s('stored s', 'store aana s'), s) + row(lab, x, x.map((v, i) => v !== s[i])) + row('xW', yin.map(sgn), null) + `<p class="stepinfo">xW = (${yin.join(', ')})</p>` }; };
    const t1 = test([-1, 1, 1, -1], L2s('noisy x', 'noisy x')), t2 = test([0, 0, 1, -1], L2s('partial x', 'partial x')), t3 = test([-1, -1, 1, -1], L2s('noisy x', 'noisy x'));
    const frames = [
      { pic: row(L2s('stored s', 'store aana s'), s), upto: 1, on: 0, vars: [lv('s', L2s('the pattern to remember', 'nyaabagam vekka vendiya pattern'), '(1, 1, 1, −1)', L2s('given', 'kuduthadhu'), true)], cap: ['We want the memory to remember s = (1, 1, 1, −1): dark = +1, light = −1.', 's = (1, 1, 1, −1)-a memory nyaabagam vechukkanum: dark = +1, light = −1.'] },
      { pic: row('s', s) + `<div class="fbox">${T(`W = s^T s = ${matTex(W)}`)}</div>`, upto: 2, on: 1, vars: [lv('W', L2s('weight matrix: w_ij = s_i s_j', 'weight matrix: w_ij = s_i s_j'), '4 × 4', 'outer product', true)], cap: ['Hebb storage: w<sub>ij</sub> = s<sub>i</sub>s<sub>j</sub>. Units that are +1 together get positive links; units with opposite signs get negative links.', 'Hebb storage: w<sub>ij</sub> = s<sub>i</sub>s<sub>j</sub>. Serndhu +1 aagura units-ku positive links; opposite sign units-ku negative links.'] },
      { pic: t1.pic, upto: 4, on: [2, 3], vars: [lv('x', L2s('test input with the first bit wrong', 'first bit thappaana test input'), '(−1, 1, 1, −1)', L2s('1 flip', '1 flip')), lv('x·s', L2s('agreement with s', 's-oda agreement'), '2', '3 agree − 1 wrong'), lv('xW', L2s('net input of the 4 units', '4 units net input'), `(${t1.yin.join(', ')})`, '2 · s', true), lv('y', L2s('recalled pattern', 'recall aana pattern'), `(${t1.y.join(', ')})`, 'sign(xW) = s ✓')], cap: ['One bit is wrong. xW = (x·s)s = 2s, and the signs give back s exactly: the wrong bit is repaired.', 'Oru bit thappu. xW = (x·s)s = 2s, signs sariyaa s-a thirumba kudukkum: thappaana bit repair aagudhu.'] },
      { pic: t2.pic, upto: 5, on: 4, vars: [lv('x', L2s('two entries unknown (0)', 'rendu entries theriyaadhu (0)'), '(0, 0, 1, −1)', L2s('2 missing', '2 missing')), lv('x·s', L2s('agreement with s', 's-oda agreement'), '2', '0 + 0 + 1 + 1'), lv('y', L2s('recalled pattern', 'recall aana pattern'), `(${t2.y.join(', ')})`, 'sign(2s) = s ✓', true)], cap: ['Two entries are missing (0 = unknown, shown yellow). The known half is enough: x·s = 2, recall = s.', 'Rendu entries missing (0 = theriyaadhu, yellow). Theriyura paadhi podhum: x·s = 2, recall = s.'] },
      { pic: t3.pic, upto: 6, on: 5, vars: [lv('x', L2s('two bits wrong', 'rendu bits thappu'), '(−1, −1, 1, −1)', L2s('2 flips', '2 flips')), lv('x·s', L2s('agreement with s', 's-oda agreement'), '0', '2 agree − 2 wrong', true), lv('y', L2s('recalled pattern', 'recall aana pattern'), '(0, 0, 0, 0)', L2s('no decision', 'mudivu illa'))], cap: ['Two of four bits wrong: x agrees and disagrees equally, x·s = 0, so xW = 0 and the memory cannot decide. Rule: recall works while x·s &gt; 0.', 'Naalu-la rendu bits thappu: x sama alavu agree, disagree, x·s = 0, so xW = 0, memory mudivu panna mudiyala. Rule: x·s &gt; 0 irukura varaikkum recall work aagum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: the Hebb training loop for AND */
  codetrace(el){
    const code = PY_LOOP.split('\n').map(esc);
    const out = [];
    const pic = (row, maths) => `<div class="lhead">${L2s('Rows of X (current one lit)', 'X rows (ippo irukuradhu light)')}</div><div>${BIP.map((x, i) => `<span style="display:inline-block;margin:2px 4px;padding:3px 8px;border-radius:8px;border:1px solid #c5ccd8;${i === row ? 'background:#fff3d6;font-weight:700' : ''}">(${x.join(', ')}) → ${GATES.AND[i]}</span>`).join('')}</div>${maths ? `<div class="lhead" style="margin-top:8px">${L2s('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>` : ''}${out.length ? `<div class="lhead">Output</div><div class="out">${out.join('<br>')}</div>` : ''}`;
    const Wv = (w1, w2, b, hot, calc) => lv('w1, w2, b', L2s('running weights and bias', 'running weights, bias'), `${w1}, ${w2}, ${b}`, calc || '', hot);
    const frames = [
      { on: 0, pic: pic(-1, T(R`s(1..4) = (1,1), (1,-1), (-1,1), (-1,-1)`)), vars: [lv('X', L2s('the 4 bipolar input rows', '4 bipolar input rows'), '4 rows', L2s('written in the code', 'code-la'), true)], cap: ['<code>X</code> holds the four bipolar input rows of the truth table.', '<code>X</code>-la truth table-oda naalu bipolar input rows.'] },
      { on: 1, pic: pic(-1, T(R`t = (1, -1, -1, -1)`)), vars: [lv('T', L2s('AND targets', 'AND targets'), '[1, −1, −1, −1]', L2s('written in the code', 'code-la'), true)], cap: ['<code>T</code> holds the AND targets in bipolar form.', '<code>T</code>-la bipolar form-la AND targets.'] },
      { on: 2, pic: pic(-1, T(R`w_1 = w_2 = b = 0`)), vars: [Wv(0, 0, 0, true, 'Step 0')], cap: ['Step 0 of the algorithm: every weight and the bias start at 0.', 'Algorithm Step 0: ella weight-um bias-um 0-la start.'] },
      { on: 3, pic: pic(-1, T(R`\eta = 1`)), vars: [Wv(0, 0, 0), lv('eta', 'learning rate', '1', L2s('chosen', 'choose pannadhu'), true)], cap: ['Learning rate η = 1, as in most exam problems.', 'Learning rate η = 1, perumbaalum exam problems maadhiri.'] },
    ];
    let w1 = 0, w2 = 0, b = 0;
    BIP.forEach((x, i) => { const t = GATES.AND[i], o = AND_RUN.rows[i];
      frames.push({ on: 4, pic: pic(i, T(`x = (${x.join(', ')}),\\ t = ${t}`)), vars: [Wv(w1, w2, b), lv('x1, x2, t', L2s('this row, unpacked by zip', 'indha row, zip pirichadhu'), `${x[0]}, ${x[1]}, ${t}`, `row ${i + 1}`, true)], cap: [`The loop takes row ${i + 1}: x1 = ${x[0]}, x2 = ${x[1]}, t = ${t}.`, `Loop row ${i + 1}-a edukkudhu: x1 = ${x[0]}, x2 = ${x[1]}, t = ${t}.`] });
      const n1 = o.w[0], n2 = o.w[1], nb = o.b;
      frames.push({ on: [5, 6, 7], pic: pic(i, T(`w_1 = ${w1} + (${x[0]})(${t}) = ${n1},\\ \\ w_2 = ${w2} + (${x[1]})(${t}) = ${n2},\\ \\ b = ${b} + (${t}) = ${nb}`)), vars: [lv('x1, x2, t', L2s('this row', 'indha row'), `${x[0]}, ${x[1]}, ${t}`, `row ${i + 1}`), Wv(n1, n2, nb, true, `${w1} + ${o.dw[0]}, ${w2} + ${o.dw[1]}, ${b} + ${o.db}`)], cap: [`The three update lines add x1·t = ${o.dw[0]}, x2·t = ${o.dw[1]} and t = ${o.db}: now (${n1}, ${n2}, ${nb}).`, `Moonu update lines x1·t = ${o.dw[0]}, x2·t = ${o.dw[1]}, t = ${o.db}-a add pannum: ippo (${n1}, ${n2}, ${nb}).`] });
      w1 = n1; w2 = n2; b = nb; out.push(`${x[0]} ${x[1]} ${t} -&gt; ${w1} ${w2} ${b}`);
      frames.push({ on: 8, pic: pic(i), vars: [Wv(w1, w2, b)], cap: [`<code>print</code> writes one row of the exam table: <b>${x[0]} ${x[1]} ${t} -> ${w1} ${w2} ${b}</b>.`, `<code>print</code> exam table-oda oru row ezhudhum: <b>${x[0]} ${x[1]} ${t} -> ${w1} ${w2} ${b}</b>.`] });
    });
    frames.push({ on: 4, pic: pic(-1, T(R`(w_1, w_2, b) = (2, 2, -2)`)), vars: [Wv(2, 2, -2, true, L2s('after one pass', 'oru pass-ku appuram'))], cap: ['No rows are left, so the loop stops. One pass gives the Hebb net for AND: w1 = 2, w2 = 2, b = −2, the same as the hand table.', 'Rows illa, so loop nikkudhu. Oru pass AND-kkaana Hebb net kudukkum: w1 = 2, w2 = 2, b = −2, hand table maadhiriye.'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

const PH_TG = {
  'Hebb rule for one weight': 'oru weight-kkaana Hebb rule',
  'one Hebb update for every input–output pair of units': 'ovvoru input–output units jodi-kkum oru Hebb update',
  'recall with one stored pattern': 'oru stored pattern-oda recall',
  'the update line of the loop': 'loop-oda update line',
  'the Hebb update': 'Hebb update',
  'net input': 'net input',
  'bipolar inputs': 'bipolar inputs',
  'target': 'target',
  'weights and bias': 'weights, bias',
  'start at 0': '0-la start',
  'weights after one pass': 'oru pass-ku appuram weights',
  'a binary "no"': 'binary "illa"',
  'a binary "off" input': 'binary "off" input',
  'gives Δ = 0': 'Δ = 0 kudukkum',
  'gives Δw = 0': 'Δw = 0 kudukkum',
  'outer-product storage': 'outer-product storage',
  'recall as a sum of votes': 'votes-oda sum-aa recall',
  'agreement of the input with s1': 'input s1-oda evlo agree aagudhu',
  'agreement with s2 (crosstalk)': 's2-oda agreement (crosstalk)',
  'Hebb with weight decay': 'weight decay-oda Hebb',
  'size of the weights': 'weights-oda size',
  'decay rate per step': 'ovvoru step-kkum decay rate',
  'number of epochs': 'epochs ennikkai',
  'Hebb update of the bell link': 'bell link-oda Hebb update',
  'net input of the saliva neuron': 'jollu neuron-oda net input',
  'bell / food present (1) or not (0)': 'bell / saapadu irukku (1) illa illa (0)',
  '1, 1 at lunch': 'lunch-la 1, 1',
  'saliva neuron output': 'jollu neuron output',
  'Change = learning rate × input × output. In a Hebb net y = t. No error term.': 'Change = learning rate × input × output. Hebb net-la y = t. Error term illa.',
  'Start at zero; the order of the pairs does not matter.': 'Zero-la start; pairs order mukkiyam illa.',
  'Bipolar step activation with threshold 0.': 'Threshold 0-oda bipolar step activation.',
  'Auto-associative: t = s. Hetero-associative: t different from s.': 'Auto-associative: t = s. Hetero-associative: t, s-la irundhu vera.',
  'Orthogonal patterns (s_p · s_q = 0) give no crosstalk.': 'Orthogonal patterns (s_p · s_q = 0) crosstalk kudukkaadhu.',
  'Stop unbounded growth; Oja keeps ‖w‖ → 1 (first principal component).': 'Mudivillaadha growth-a nirutthum; Oja ‖w‖ → 1-aa vekkum (first principal component).',
};

LESSONS.push({
 num: 36, co: 'CO4', k: 'K2', title: 'Hebbian learning',
 sub: 'Train a Hebb net by hand and in Python, see why bipolar coding matters and where Hebb fails, and build an outer-product associative memory',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
