/* Topic 43 · MLP architecture (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
/* parameters of one layer and of the whole network:  Σ (n_{l-1} + 1) n_l */
const layerP = sizes => sizes.slice(1).map((n, i) => ({ nin: sizes[i], nout: n, w: sizes[i] * n, b: n, p: (sizes[i] + 1) * n }));
const countP = sizes => sum(layerP(sizes).map(l => l.p));
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const parseSizes = s => String(s || '').split(/[\s,;\-x×]+/).map(t => t.trim()).filter(Boolean).map(Number).filter(n => Number.isFinite(n) && n > 0).map(n => Math.round(n));
/* a small seeded random generator (mulberry32) and a normal sampler, so every widget shows the same numbers each time */
const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const gaussOf = rnd => () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
/* init schemes: standard deviation of the weights for a layer with n_in inputs and n_out outputs */
const SCHEMES = {
  zeros:  { en: 'All zeros', tg: 'Ellam zero', sd: () => 0 },
  small:  { en: 'Small random N(0, 0.01²)', tg: 'Chinna random N(0, 0.01²)', sd: () => 0.01 },
  normal: { en: 'Standard normal N(0, 1)', tg: 'Standard normal N(0, 1)', sd: () => 1 },
  xavier: { en: 'Xavier / Glorot: 2/(n_in+n_out)', tg: 'Xavier / Glorot: 2/(n_in+n_out)', sd: (a, b) => Math.sqrt(2 / (a + b)) },
  he:     { en: 'He: 2/n_in', tg: 'He: 2/n_in', sd: a => Math.sqrt(2 / a) },
};
const ACTS = { tanh: z => Math.tanh(z), relu: z => z > 0 ? z : 0 };
/* push a batch of standard-normal inputs through `layers` square layers of width n; return the std of the activations of each layer */
const spreadSim = (scheme, act, n, layers, m = 48, seed = 1) => {
  const g = gaussOf(rngOf(seed)), sd = SCHEMES[scheme].sd(n, n), f = ACTS[act];
  let A = Array.from({ length: m }, () => Array.from({ length: n }, g));
  const out = [];
  for (let l = 0; l < layers; l++){
    const W = Array.from({ length: n }, () => Array.from({ length: n }, () => g() * sd));
    const B = A.map(row => { const z = new Array(n).fill(0); for (let i = 0; i < n; i++){ const x = row[i]; if (x === 0) continue; const Wi = W[i]; for (let j = 0; j < n; j++) z[j] += x * Wi[j]; } return z.map(f); });
    let s = 0, s2 = 0, sat = 0, cnt = 0;
    B.forEach(r => r.forEach(v => { s += v; s2 += v * v; cnt++; if (Math.abs(v) > 0.99) sat++; }));
    const mean = s / cnt; out.push({ std: Math.sqrt(Math.max(0, s2 / cnt - mean * mean)), sat: sat / cnt });
    A = B;
  }
  return out;
};
/* the zero-init symmetry demo: 2 inputs → 2 sigmoid hidden units → 1 sigmoid output, x = (1, 2), y = 1, MSE, η = 0.5 */
const sig = z => 1 / (1 + Math.exp(-z));
const symRun = (W1, b1, W2, b2, steps = 3, lr = 0.5) => {
  const x = [1, 2], y = 1, out = [];
  W1 = W1.map(r => r.slice()); b1 = b1.slice(); W2 = W2.slice();
  for (let s = 0; s <= steps; s++){
    const z1 = W1.map((r, j) => r[0] * x[0] + r[1] * x[1] + b1[j]), h = z1.map(sig), z2 = W2[0] * h[0] + W2[1] * h[1] + b2, yh = sig(z2);
    const d2 = (yh - y) * yh * (1 - yh), d1 = h.map((hj, j) => W2[j] * d2 * hj * (1 - hj));
    out.push({ s, W1: W1.map(r => r.slice()), b1: b1.slice(), W2: W2.slice(), b2, h, yh, loss: 0.5 * (y - yh) ** 2, d2, d1 });
    W2 = W2.map((w, j) => w - lr * d2 * h[j]); b2 = b2 - lr * d2;
    W1 = W1.map((r, j) => r.map((w, i) => w - lr * d1[j] * x[i])); b1 = b1.map((b, j) => b - lr * d1[j]);
  }
  return out;
};
const SYM_ZERO = symRun([[0, 0], [0, 0]], [0, 0], [0, 0], 0);
const SYM_RAND = symRun([[0.1, -0.2], [0.4, 0.3]], [0, 0], [0.5, -0.3], 0);
/* standardisation and min-max on a list */
const meanOf = a => sum(a) / a.length;
const stdOf = a => { const m = meanOf(a); return Math.sqrt(sum(a.map(v => (v - m) ** 2)) / a.length); };
const zOf = a => { const m = meanOf(a), s = stdOf(a); return a.map(v => s ? (v - m) / s : 0); };
const mmOf = a => { const lo = Math.min(...a), hi = Math.max(...a); return a.map(v => hi > lo ? (v - lo) / (hi - lo) : 0); };
const CGPA = [6.5, 7.0, 8.0, 8.5, 9.0];

/* a network diagram as SVG: sizes = [8, 16, 8, 1]; at most 7 circles per layer are drawn, the rest is "⋮" */
const netSVG = (sizes, o = {}) => {
  const W = o.w || 560, H = o.h || 250, L = sizes.length, top = 22, bot = 52;
  const xs = sizes.map((_, i) => L === 1 ? W / 2 : 50 + i * (W - 100) / (L - 1));
  const shown = n => n <= 7 ? Array.from({ length: n }, (_, k) => k) : [0, 1, 2, -1, n - 3, n - 2, n - 1];
  const ys = sizes.map(n => { const s = shown(n), g = Math.min(28, (H - top - bot) / Math.max(1, s.length - 1 || 1)); const h0 = top + (H - top - bot - g * (s.length - 1)) / 2; return s.map((k, r) => ({ k, y: h0 + r * g })); });
  const col = i => i === 0 ? '#2e44b8' : i === L - 1 ? '#6d4bc2' : '#0f766e';
  let s = '';
  const few = sum(sizes.slice(1).map((n, i) => Math.min(n, 7) * Math.min(sizes[i], 7))) <= 260;
  if (few) for (let i = 0; i < L - 1; i++) ys[i].forEach(a => { if (a.k < 0) return; ys[i + 1].forEach(b => { if (b.k < 0) return; s += `<line x1="${xs[i]}" y1="${a.y}" x2="${xs[i + 1]}" y2="${b.y}" stroke="${o.hi === i + 1 ? '#d97706' : '#cbd5e1'}" stroke-width="${o.hi === i + 1 ? 1.4 : 0.8}"/>`; }); });
  sizes.forEach((n, i) => {
    if (o.hi === i) s += `<rect x="${xs[i] - 26}" y="${top - 14}" width="52" height="${H - top - bot + 28}" rx="10" fill="#fef3c7" stroke="#d97706"/>`;
    ys[i].forEach(a => { s += a.k < 0 ? `<text x="${xs[i]}" y="${a.y + 5}" text-anchor="middle" font-size="16" fill="#667085">⋮</text>` : `<circle cx="${xs[i]}" cy="${a.y}" r="9" fill="${col(i)}" opacity="0.88"/>`; });
    const lab = i === 0 ? 'input' : i === L - 1 ? 'output' : 'hidden ' + i;
    s += `<text x="${xs[i]}" y="${H - bot + 22}" text-anchor="middle" font-size="12" font-weight="700" fill="${col(i)}">${lab}: ${n}</text>`;
    const act = o.acts && o.acts[i]; if (act) s += `<text x="${xs[i]}" y="${H - bot + 38}" text-anchor="middle" font-size="11" fill="#475467">${act}</text>`;
  });
  if (o.params) for (let i = 0; i < L - 1; i++){ const p = (sizes[i] + 1) * sizes[i + 1]; s += `<text x="${(xs[i] + xs[i + 1]) / 2}" y="${top - 6}" text-anchor="middle" font-size="11" fill="${o.hi === i + 1 ? '#b45309' : '#667085'}" font-weight="${o.hi === i + 1 ? 700 : 400}">(${sizes[i]}+1)×${sizes[i + 1]} = ${fmtN(p)}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:10px">${s}</svg>`;
};
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;

/* ── Python shared by the slides, the examples and the tasks (no backslashes inside) ── */
const PY_COUNT = `def count_params(sizes):
    total = 0
    for l in range(1, len(sizes)):
        n_in = sizes[l - 1]
        n_out = sizes[l]
        p = (n_in + 1) * n_out
        total = total + p
    return total`;
const PY_INIT = `def init_layer(n_in, n_out, scheme, rng):
    if scheme == "zeros":
        return np.zeros((n_in, n_out))
    if scheme == "xavier":
        std = np.sqrt(2 / (n_in + n_out))
    elif scheme == "he":
        std = np.sqrt(2 / n_in)
    else:
        std = 0.01
    return rng.normal(0, std, (n_in, n_out))`;

/* ── Thanglish for short phrases: word meanings, symbol meanings and formula notes (looked up by the app) ── */
const PH_TG = {
  /* formula sheet notes */
  'Weights (n_{l−1} n_l) plus one bias per unit (n_l), added over all layers.': 'Weights (n_{l−1} n_l) + ovvoru unit-kkum oru bias (n_l), ella layers-ukkum add pannunga.',
  'Input units = number of features after one-hot encoding.': 'Input units = one-hot encoding-ku appuram features ennikkai.',
  'Regression: 1 linear unit. Binary: 1 sigmoid unit. k classes: k softmax units.': 'Regression: 1 linear unit. Binary: 1 sigmoid unit. k classes: k softmax units.',
  'Keeps the variance of the signal the same forward and backward (tanh, sigmoid).': 'Signal variance-a forward-layum backward-layum same-aa vechukkum (tanh, sigmoid).',
  'ReLU zeroes half of its inputs, so the variance is doubled to make up for it (ReLU).': 'ReLU paadhi inputs-a zero aakkum, adha ida-katta variance-a double pannrom (ReLU).',
  'Every feature gets mean 0 and standard deviation 1 (fit on the training set only).': 'Ovvoru feature-um mean 0, standard deviation 1 aagum (training set-la mattum fit).',
  'Every feature is squeezed into [0, 1].': 'Ovvoru feature-um [0, 1]-kulla adakkappadum.',
  'One epoch = one full pass over the N training examples.': 'Oru epoch = N training examples mela oru full pass.',
  /* word meanings */
  'a network of fully connected layers: input → hidden → output': 'fully connected layers network: input → hidden → output',
  'one column of the data, such as CGPA': 'data-la oru column, CGPA maadhiri',
  'a 0/1 column for every category': 'ovvoru category-kkum oru 0/1 column',
  'a number the network learns: a weight or a bias': 'network kathukkura number: oru weight illa bias',
  'a setting you choose before training (layers, units, learning rate …)': 'training-ku munnaadi neenga choose panra setting (layers, units, learning rate …)',
  'the choice of the starting values of the weights': 'weights-oda starting values-a choose panradhu',
  'all units in a layer start equal, get equal updates and stay equal': 'layer-la ella units-um equal-aa start aagi, equal updates vaangi, equal-aave irukkum',
  'how spread out numbers are: the average squared distance from the mean': 'numbers evlo parandhirukku: mean-la irundhu average squared distance',
  'the signal shrinks layer after layer until it is almost 0': 'signal layer layer-aa korainju kittatthatta 0 aagidum',
  'the signal grows layer after layer until it is huge': 'signal layer layer-aa valarndhu romba periyadhaagidum',
  'shift and scale a feature to mean 0, standard deviation 1': 'feature-a mean 0, standard deviation 1-ku shift, scale pannuradhu',
  'shift and scale a feature into the range [0, 1]': 'feature-a [0, 1] range-kulla shift, scale pannuradhu',
  'the examples used for one weight update': 'oru weight update-ku use aagura examples',
  'one weight update (one batch)': 'oru weight update (oru batch)',
  'one pass over the whole training set': 'full training set mela oru pass',
  'turns k scores into k probabilities that add up to 1': 'k scores-a add panna 1 varra k probabilities-aa maatthum',
  'squashes any number into (0, 1): a probability': 'endha number-ayum (0, 1)-kulla adakkum: oru probability',
  'max(0, z): passes positive values, blocks negative ones': 'max(0, z): positive values-a vidum, negative-a thadukkum',
  'a ReLU unit whose input is always negative: it outputs 0 and never learns': 'input eppovum negative-aa irukura ReLU unit: 0 output, kathukkave kathukkaadhu',
  'when an S-shaped unit sits at its flat ends, its slope is almost 0': 'S-shape unit adhoda flat ends-la irundhaa, slope kittatthatta 0',
  'one hidden layer with enough units can approximate any continuous function': 'podhumaana units irukura oru hidden layer endha continuous function-ayum approximate pannum',
  'a model that remembers the training data but fails on new data': 'training data-va nyaabagam vechu, pudhu data-la fail aagura model',
  'information from the test set leaking into training': 'test set information training-kulla kasiyuradhu',
  /* symbol meanings */
  'number of units in layer l': 'layer l-la units ennikkai',
  'number of units in the layer before': 'munnaadi layer-la units ennikkai',
  'number of layers after the input (weight layers)': 'input-ku appuram layers ennikkai (weight layers)',
  'total number of parameters': 'mottha parameters ennikkai',
  'weight matrix of layer l': 'layer l-oda weight matrix',
  'bias vector of layer l': 'layer l-oda bias vector',
  'inputs into one unit (fan-in)': 'oru unit-kulla vara inputs (fan-in)',
  'outputs from one unit (fan-out)': 'oru unit-la irundhu poara outputs (fan-out)',
  'variance of one weight': 'oru weight-oda variance',
  'pre-activation: weighted sum plus bias': 'pre-activation: weighted sum + bias',
  'mean of the feature (training set)': 'feature-oda mean (training set)',
  'standard deviation of the feature (training set)': 'feature-oda standard deviation (training set)',
  'the scaled value': 'scale panna value',
  'smallest and largest value of the feature': 'feature-oda chinna, periya value',
  'number of training examples': 'training examples ennikkai',
  'batch size': 'batch size',
  'iterations (updates) per epoch': 'oru epoch-la iterations (updates)',
  'round up to the next whole number': 'adutha muzhu number-ku round up',
  'number of epochs': 'epochs ennikkai',
  'number of classes': 'classes ennikkai',
  'score of class j before softmax': 'softmax-ku munnaadi class j-oda score',
  'probability of class j': 'class j-oda probability',
  'learning rate: size of one step': 'learning rate: oru step-oda size',
  'output of the network': 'network-oda output',
  'activation of hidden unit j': 'hidden unit j-oda activation',
  'error signal of a unit (from backpropagation)': 'oru unit-oda error signal (backpropagation-la irundhu)',
  'layer sizes, input first': 'layer sizes, input modhalla',
  'parameters of one layer': 'oru layer-oda parameters',
  'running total of the parameters': 'parameters running total',
  'weight matrices of the trained model': 'train aana model-oda weight matrices',
  'bias vectors of the trained model': 'train aana model-oda bias vectors',
  'standard deviation of the activations in a layer': 'oru layer-la activations-oda standard deviation',
  'gradient factor of one sigmoid layer (at most 0.25)': 'oru sigmoid layer-oda gradient factor (max 0.25)',
};

/* ---------- Idea 1: real life first (a story slide before the theory) ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Staffing a new hospital ward', b: `
    <p class="big">The Government Hospital in Coimbatore is opening a new <b>emergency ward</b>. Before a single patient arrives, Dr. Kavitha must decide the <b>structure</b>: who receives what information, how many people work at each level, and who gives the final decision.</p>
    <div class="story2">
      <div class="sq good"><b>The ward</b>
        <p class="stepinfo"><b>Reception</b> writes down 8 facts about each patient (age, BP, pulse, sugar, temperature …). <b>16 nurses</b> each look at all 8 facts and write a short note. <b>8 doctors</b> each read all 16 notes. <b>1 consultant</b> reads the 8 doctors' opinions and says <b>admit</b> or <b>send home</b>.</p></div>
      <div class="sq bad"><b>What can go wrong</b>
        <p class="stepinfo"><b>Too few</b> staff: complex cases are missed. <b>Too many</b>: huge salary bill, and with few patients to learn from, everyone just memorises the old cases. Reception writes BP in mmHg but sugar in mg/dL: the <b>big numbers shout</b> louder. All 16 nurses trained in exactly the <b>same</b> way write the <b>same</b> note: 15 of them are wasted.</p></div>
    </div>
    <table class="t mini"><tr><th>Hospital ward</th><th>Neural network (MLP)</th></tr>
      <tr><td>8 facts written at reception</td><td><b>input layer</b>: 8 units = 8 features</td></tr>
      <tr><td>16 nurses, then 8 doctors</td><td><b>hidden layers</b>: 16 units, then 8 units</td></tr>
      <tr><td>1 consultant: admit or not</td><td><b>output layer</b>: 1 sigmoid unit (a probability)</td></tr>
      <tr><td>every nurse reads every fact</td><td>fully connected: (8 + 1) × 16 = 144 numbers to learn</td></tr>
      <tr><td>salary bill</td><td><b>parameter count</b>: 144 + 136 + 9 = 289</td></tr>
      <tr><td>train nurses differently</td><td><b>random initialisation</b> (never all equal)</td></tr>
      <tr><td>write all facts on one common scale</td><td><b>standardisation</b> of the inputs</td></tr></table>
    <div class="remember"><b>This is MLP architecture.</b> Before training a network we must <b>design</b> it: how many inputs and outputs, how many hidden layers and units, which activation, how many parameters, how to start the weights, how to scale the data and how to feed it in batches.</div>
    <div class="uses"><div>🎓 <b>Placement cell</b>: will a student be placed?</div><div>🏦 <b>Bank</b>: is a loan risky?</div><div>🌾 <b>Agriculture</b>: crop yield from soil and rain</div><div>✍️ <b>Postal sorting</b>: read a PIN-code digit (784 pixels → 10 digits)</div></div>`,
  tb: `
    <p class="big">Coimbatore Government Hospital-la oru pudhu <b>emergency ward</b> open aagudhu. Oru patient-um varradhukku munnaadiye Dr. Kavitha <b>structure</b>-a decide pannanum: yaaru enna information vaanguraanga, ovvoru level-layum evlo per, final decision yaaru solluraanga.</p>
    <div class="story2">
      <div class="sq good"><b>Ward</b>
        <p class="stepinfo"><b>Reception</b> ovvoru patient pathiyum 8 facts ezhudhum (age, BP, pulse, sugar, temperature …). <b>16 nurses</b> ovvoruthar-um 8 facts-ayum paathu oru chinna note ezhudhuvaanga. <b>8 doctors</b> ovvoruthar-um 16 notes-ayum padippaanga. <b>1 consultant</b> 8 doctors opinion-a padichu <b>admit</b> illa <b>veetuku anuppu</b> nu solluvaar.</p></div>
      <div class="sq bad"><b>Enna thappu aagalaam</b>
        <p class="stepinfo"><b>Romba kammi</b> staff: complex cases miss aagum. <b>Romba adhigam</b>: periya salary bill; kathukka konjam patients dhaan irundhaa, ellarum pazhaya cases-a nyaabagam vechukuvaanga. Reception BP-a mmHg-la, sugar-a mg/dL-la ezhudhuna: <b>periya numbers satham</b> adhigama podum. 16 nurses-um <b>ore</b> maadhiri train aana, ellarum <b>ore</b> note ezhudhuvaanga: 15 per waste.</p></div>
    </div>
    <table class="t mini"><tr><th>Hospital ward</th><th>Neural network (MLP)</th></tr>
      <tr><td>Reception-la ezhudhura 8 facts</td><td><b>input layer</b>: 8 units = 8 features</td></tr>
      <tr><td>16 nurses, appuram 8 doctors</td><td><b>hidden layers</b>: 16 units, appuram 8 units</td></tr>
      <tr><td>1 consultant: admit-aa illaiyaa</td><td><b>output layer</b>: 1 sigmoid unit (oru probability)</td></tr>
      <tr><td>ovvoru nurse-um ovvoru fact-ayum padikkum</td><td>fully connected: (8 + 1) × 16 = 144 numbers kathukkanum</td></tr>
      <tr><td>salary bill</td><td><b>parameter count</b>: 144 + 136 + 9 = 289</td></tr>
      <tr><td>nurses-a vera vera maadhiri train pannu</td><td><b>random initialisation</b> (eppovum ellam equal illa)</td></tr>
      <tr><td>ella facts-um oru common scale-la</td><td>inputs-oda <b>standardisation</b></td></tr></table>
    <div class="remember"><b>Idhu dhaan MLP architecture.</b> Network-a train panradhukku munnaadi adha <b>design</b> pannanum: evlo inputs, outputs, evlo hidden layers, units, endha activation, evlo parameters, weights-a epdi start pannuradhu, data-va epdi scale pannuradhu, batches-aa epdi kudukkuradhu.</div>
    <div class="uses"><div>🎓 <b>Placement cell</b>: student place aavaangalaa?</div><div>🏦 <b>Bank</b>: loan risky-aa?</div><div>🌾 <b>Agriculture</b>: mann, mazhai vechu crop yield</div><div>✍️ <b>Postal sorting</b>: PIN-code digit padikka (784 pixels → 10 digits)</div></div>`,
  help: { say: 'A network is designed like a ward: the number of facts fixes the inputs, the decision fixes the outputs, and the hidden levels in between are our choice. Every connection is a number to learn, so the "salary bill" is the parameter count.',
    steps: [['Inputs = facts per patient:', R`n_0 = 8`], ['Nurses: each reads 8 facts plus a bias:', R`(8+1)\times 16 = 144`], ['Doctors: each reads 16 notes plus a bias:', R`(16+1)\times 8 = 136`], ['Consultant: reads 8 opinions plus a bias:', R`(8+1)\times 1 = 9`], ['Total "salary bill":', R`144 + 136 + 9 = 289 \text{ parameters}`]],
    answer: 'The 8-16-8-1 ward (network) has 289 numbers to learn.',
    tg: { say: 'Network-a oru ward maadhiri design pannrom: facts ennikkai inputs-a fix pannum, decision outputs-a fix pannum, naduvula irukura hidden levels namma choice. Ovvoru connection-um kathukka vendiya oru number, so "salary bill" = parameter count.',
      steps: ['Inputs = patient-ku facts:', 'Nurses: ovvoruthar-um 8 facts + oru bias padippaanga:', 'Doctors: ovvoruthar-um 16 notes + oru bias:', 'Consultant: 8 opinions + oru bias:', 'Mottha "salary bill":'],
      answer: '8-16-8-1 ward (network)-la 289 numbers kathukkanum.' } },
  check: { q: 'All 16 nurses are trained in exactly the same way and read the same facts. What happens?', opts: [['They write 16 different useful notes', '16 vera vera useful notes ezhudhuvaanga'], ['They write the same note: 15 of them are wasted', 'Ore note ezhudhuvaanga: 15 per waste'], ['The consultant decides faster', 'Consultant seekiram decide pannuvaar']], ans: 1,
    why: 'Same training + same input = same output. In a network this is the symmetry problem: units that start with equal weights stay equal, so we start the weights randomly.', hint: 'If two people start identical and see identical facts, can their notes differ?',
    tg: { q: '16 nurses-um sariyaa ore maadhiri train aagi, ore facts padikkuraanga. Enna aagum?', why: 'Ore training + ore input = ore output. Network-la idhu symmetry problem: equal weights-oda start aagura units equal-aave irukkum, adhanaala weights-a random-aa start pannrom.', hint: 'Rendu per identical-aa start aagi identical facts paatha, avanga notes vera maadhiri irukkumaa?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`(n_{l-1} + 1)\, n_l`, 'p = (n_in + 1) * n_out', 'weights plus one bias per unit, for one layer', 'oru layer-ku weights + unit-ku oru bias'],
  ['#0f766e', R`P = \textstyle\sum_{l=1}^{L} (n_{l-1}+1)\,n_l`, 'total = total + p  (loop over layers)', 'add the layers up', 'layers-a add pannunga'],
  ['#6d4bc2', R`W^{[l]} \in \mathbb{R}^{n_{l-1}\times n_l}`, 'clf.coefs_[l].shape', 'scikit-learn stores layer l as an (inputs × units) matrix', 'scikit-learn layer l-a (inputs × units) matrix-aa store pannum'],
  ['#d97706', R`b^{[l]} \in \mathbb{R}^{n_l}`, 'clf.intercepts_[l].shape', 'one bias per unit', 'unit-ku oru bias'],
  ['#c9403a', R`w \sim \mathcal{N}\!\left(0, \tfrac{2}{n_{in}+n_{out}}\right)`, 'rng.normal(0, np.sqrt(2 / (n_in + n_out)), (n_in, n_out))', 'Xavier / Glorot initialisation', 'Xavier / Glorot initialisation'],
  ['#2e44b8', R`w \sim \mathcal{N}\!\left(0, \tfrac{2}{n_{in}}\right)`, 'rng.normal(0, np.sqrt(2 / n_in), (n_in, n_out))', 'He initialisation for ReLU layers', 'ReLU layers-ku He initialisation'],
  ['#0f766e', R`z = \frac{x - \mu}{\sigma}`, 'StandardScaler().fit(X_train).transform(X)', 'standardise with the training mean and std', 'training mean, std vechu standardise'],
  ['#6d4bc2', R`x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}}`, 'MinMaxScaler().fit(X_train).transform(X)', 'squeeze into [0, 1]', '[0, 1]-kulla adakku'],
  ['#d97706', R`\lceil N / B \rceil`, 'math.ceil(N / B)', 'iterations (weight updates) per epoch', 'oru epoch-la iterations (weight updates)'],
  ['#c9403a', R`\text{softmax}(z)_j = \frac{e^{z_j}}{\sum_k e^{z_k}}`, "clf.out_activation_  # 'softmax' or 'logistic'", 'the output activation chosen from the task', 'task-a vechu choose aana output activation'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every design formula is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula of this topic with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, indha topic-oda ovvoru formula-vayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Watch the shapes:</b> the textbook writes ' + T(R`z = W a + b`) + ' with ' + T(R`W`) + ' of shape ' + T(R`n_l \times n_{l-1}`) + '. scikit-learn and NumPy code write <code>a @ W + b</code>, so <code>coefs_[l]</code> has the transposed shape (n_in, n_out). Same numbers, same count.', '<b>Shapes-a gavaninga:</b> textbook ' + T(R`z = W a + b`) + ' nu ezhudhum, ' + T(R`W`) + ' shape ' + T(R`n_l \times n_{l-1}`) + '. scikit-learn, NumPy code <code>a @ W + b</code> nu ezhudhum, so <code>coefs_[l]</code> transposed shape (n_in, n_out). Adhe numbers, adhe count.')}</div>`,
  help: { say: 'The parameter formula is a loop that adds (n_in + 1) × n_out per layer. scikit-learn exposes the learned matrices as coefs_ and intercepts_, whose sizes add up to exactly the same total.',
    symbols: [['<code>sizes</code>', 'layer sizes, input first', '[4, 8, 3]'], ['<code>p</code>', 'parameters of one layer', '40, then 27'], ['<code>total</code>', 'running total of the parameters', '67'], ['<code>coefs_</code>', 'weight matrices of the trained model', 'shapes (4, 8), (8, 3)'], ['<code>intercepts_</code>', 'bias vectors of the trained model', 'sizes 8, 3']],
    steps: [['Layer 1 of 4-8-3:', R`(4+1)\times 8 = 40 \;\to\; \texttt{p = 40}`], ['Layer 2:', R`(8+1)\times 3 = 27 \;\to\; \texttt{p = 27}`], ['Sum:', R`40 + 27 = 67 \;\to\; \texttt{total = 67}`], ['From the trained model:', R`4\cdot 8 + 8 + 8\cdot 3 + 3 = 32 + 8 + 24 + 3 = 67`]],
    answer: 'count_params([4, 8, 3]) = 67 = the total size of coefs_ and intercepts_.',
    tg: { say: 'Parameter formula oru loop: ovvoru layer-kkum (n_in + 1) × n_out add pannum. scikit-learn kathukitta matrices-a coefs_, intercepts_-aa kaattum; avanga sizes add panna adhe total varum.',
      steps: ['4-8-3-oda layer 1:', 'Layer 2:', 'Sum:', 'Train aana model-la irundhu:'],
      answer: 'count_params([4, 8, 3]) = 67 = coefs_, intercepts_ mottha size.' } },
  check: { q: 'A trained MLPClassifier has <code>coefs_[0].shape == (30, 10)</code>. How many parameters does this first layer have?', opts: ['300', '310', '330'], ans: 1,
    why: '30 × 10 = 300 weights plus 10 biases (one per unit) = 310 = (30 + 1) × 10.', hint: 'Do not forget intercepts_[0], one bias per unit.',
    tg: { q: 'Train aana MLPClassifier-la <code>coefs_[0].shape == (30, 10)</code>. Indha first layer-la evlo parameters?', why: '30 × 10 = 300 weights + 10 biases (unit-ku onnu) = 310 = (30 + 1) × 10.', hint: 'intercepts_[0]-a marakkaadheenga, unit-ku oru bias.' } } };

/* ---------- tables used on the slides ---------- */
const ONEHOT_T = `<table class="t mini"><tr><th>${L2s('Student', 'Student')}</th><th>dept</th><th>is_CSE</th><th>is_ECE</th><th>is_MECH</th></tr>
  <tr><td>Anu</td><td>CSE</td><td><b>1</b></td><td>0</td><td>0</td></tr><tr><td>Bala</td><td>MECH</td><td>0</td><td>0</td><td><b>1</b></td></tr><tr><td>Chitra</td><td>ECE</td><td>0</td><td><b>1</b></td><td>0</td></tr></table>`;
const OUT_T = `<table class="t"><tr><th>Task</th><th>Example</th><th>Output units</th><th>Output activation</th><th>Output means</th></tr>
  <tr><td>Regression</td><td>salary package in LPA</td><td><b>1</b></td><td>linear (identity) ${T('\\hat y = z')}</td><td>any real number</td></tr>
  <tr><td>Binary classification</td><td>placed / not placed</td><td><b>1</b></td><td>sigmoid ${T('\\sigma(z) = 1/(1+e^{-z})')}</td><td>P(class 1)</td></tr>
  <tr><td>Multi-class (k classes)</td><td>CSE / ECE / MECH, digit 0–9</td><td><b>k</b></td><td>softmax ${T('e^{z_j}/\\sum_k e^{z_k}')}</td><td>k probabilities, sum = 1</td></tr>
  <tr><td>Multi-label (k yes/no)</td><td>tags of a photo</td><td><b>k</b></td><td>k separate sigmoids</td><td>k independent probabilities</td></tr></table>`;
const OUT_T_TG = `<table class="t"><tr><th>Task</th><th>Udharanam</th><th>Output units</th><th>Output activation</th><th>Output artham</th></tr>
  <tr><td>Regression</td><td>salary package (LPA)</td><td><b>1</b></td><td>linear (identity) ${T('\\hat y = z')}</td><td>endha real number-um</td></tr>
  <tr><td>Binary classification</td><td>placed / not placed</td><td><b>1</b></td><td>sigmoid ${T('\\sigma(z) = 1/(1+e^{-z})')}</td><td>P(class 1)</td></tr>
  <tr><td>Multi-class (k classes)</td><td>CSE / ECE / MECH, digit 0–9</td><td><b>k</b></td><td>softmax ${T('e^{z_j}/\\sum_k e^{z_k}')}</td><td>k probabilities, sum = 1</td></tr>
  <tr><td>Multi-label (k yes/no)</td><td>photo-oda tags</td><td><b>k</b></td><td>k thani sigmoids</td><td>k independent probabilities</td></tr></table>`;
const HYPER_ROWS = [
  ['Learning rate η', '0.001 (Adam), 0.01–0.1 (SGD)', 'size of one weight step', 'oru weight step-oda size'],
  ['Batch size B', '16, 32, 64, 128', 'examples per update', 'oru update-ku examples'],
  ['Epochs', '50–500, or early stopping', 'passes over the data', 'data mela passes'],
  ['Hidden layers', '1–3 for tabular data', 'depth', 'aazham'],
  ['Units per layer', '8–256, often a funnel', 'width', 'agalam'],
  ['Hidden activation', 'ReLU (default), tanh', 'non-linearity', 'non-linearity'],
  ['Initialisation', 'He (ReLU), Xavier (tanh/sigmoid)', 'starting weights', 'starting weights'],
  ['Regularisation', 'L2 α = 1e-4 … 1e-2, dropout, early stopping', 'fights overfitting (Topic 48)', 'overfitting-a thadukkum (Topic 48)'],
  ['Optimiser', 'SGD, momentum, Adam (Topic 47)', 'how the step is made', 'step epdi podradhu'],
];
const HYPER_T = (tg) => `<table class="t mini"><tr><th>${tg ? 'Hyperparameter' : 'Hyperparameter'}</th><th>${tg ? 'Vazhakkamaana values' : 'Typical values'}</th><th>${tg ? 'Edhai control pannum' : 'Controls'}</th></tr>${HYPER_ROWS.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${tg ? r[3] : r[2]}</td></tr>`).join('')}</table>`;

const SLIDES = [
  { k: 'The problem', t: 'Designing an MLP: the decisions before training', b: `
    <p class="big">In Topic 42 you met the multi-layer feed-forward network: layers of units, every unit connected to every unit of the next layer. Now we must <b>choose</b> its shape for a real problem. Nobody gives you the architecture; you design it.</p>
    <ol class="pts">
      <li><b>Input units</b>: how many features, after encoding?</li>
      <li><b>Output units and output activation</b>: what does the task need?</li>
      <li><b>Hidden layers and units</b>: how deep, how wide?</li>
      <li><b>Hidden activation</b>: ReLU, tanh or sigmoid?</li>
      <li><b>Parameter count</b>: is the network too big for the data?</li>
      <li><b>Weight initialisation</b>: how do the weights start?</li>
      <li><b>Input preprocessing</b>: scaling and one-hot encoding</li>
      <li><b>Batches and epochs</b>: how is the data fed in?</li>
    </ol>
    <div class="glossary">
      <div><b>MLP</b>Multi-layer perceptron: input layer → one or more hidden layers → output layer, fully connected.</div>
      <div><b>Feature</b>One column of the data (CGPA, backlogs …). One input unit per feature.</div>
      <div><b>One-hot encoding</b>A category with k values becomes k columns of 0/1.</div>
      <div><b>Parameter</b>A number the network learns: a weight or a bias.</div>
      <div><b>Hyperparameter</b>A setting you choose before training: layers, units, learning rate, batch size …</div>
      <div><b>Initialisation</b>The starting values of the weights (zeros, small random, Xavier, He).</div>
      <div><b>Standardisation</b>Rescale a feature to mean 0 and standard deviation 1.</div>
      <div><b>Batch, iteration, epoch</b>Examples per update; one update; one pass over all data.</div>
    </div>
    <div class="remember"><b>Our running problem:</b> predict whether a final-year student will be <b>placed</b>, from 6 facts: CGPA, aptitude score, internships, backlogs, certifications and department (CSE / ECE / MECH). 600 past students, 480 for training.</div>`,
    tb: `
    <p class="big">Topic 42-la multi-layer feed-forward network paartheenga: units-oda layers, ovvoru unit-um adutha layer-oda ovvoru unit-oda-um connect aagirukkum. Ippo oru real problem-ku adhoda shape-a <b>choose</b> pannanum. Yaarum architecture-a kudukka maattaanga; neenga dhaan design pannanum.</p>
    <ol class="pts">
      <li><b>Input units</b>: encoding-ku appuram evlo features?</li>
      <li><b>Output units, output activation</b>: task-ku enna venum?</li>
      <li><b>Hidden layers, units</b>: evlo aazham, evlo agalam?</li>
      <li><b>Hidden activation</b>: ReLU, tanh illa sigmoid?</li>
      <li><b>Parameter count</b>: data-ku network romba periyadhaa?</li>
      <li><b>Weight initialisation</b>: weights epdi start aagum?</li>
      <li><b>Input preprocessing</b>: scaling, one-hot encoding</li>
      <li><b>Batches, epochs</b>: data-va epdi ulla kudukkurom?</li>
    </ol>
    <div class="glossary">
      <div><b>MLP</b>Multi-layer perceptron: input layer → oru illa adhukku mela hidden layers → output layer, fully connected.</div>
      <div><b>Feature</b>Data-la oru column (CGPA, backlogs …). Feature-ku oru input unit.</div>
      <div><b>One-hot encoding</b>k values irukura oru category k columns of 0/1 aagum.</div>
      <div><b>Parameter</b>Network kathukkura number: oru weight illa bias.</div>
      <div><b>Hyperparameter</b>Training-ku munnaadi neenga choose panra setting: layers, units, learning rate, batch size …</div>
      <div><b>Initialisation</b>Weights-oda starting values (zeros, chinna random, Xavier, He).</div>
      <div><b>Standardisation</b>Feature-a mean 0, standard deviation 1-ku rescale pannuradhu.</div>
      <div><b>Batch, iteration, epoch</b>Update-ku examples; oru update; ella data mela oru pass.</div>
    </div>
    <div class="remember"><b>Namma running problem:</b> final-year student <b>place</b> aavaangalaa nu 6 facts vechu predict pannanum: CGPA, aptitude score, internships, backlogs, certifications, department (CSE / ECE / MECH). 600 pazhaya students, 480 training-ku.</div>`,
    help: { say: 'Designing a network means answering eight questions in order. The data fixes the input and output; the rest are choices we check with numbers.',
      words: [['MLP', 'a network of fully connected layers: input → hidden → output'], ['Feature', 'one column of the data, such as CGPA'], ['Parameter', 'a number the network learns: a weight or a bias'], ['Hyperparameter', 'a setting you choose before training (layers, units, learning rate …)']],
      steps: [['Facts per student:', R`6 \text{ facts: 5 numbers} + 1 \text{ category}`], ['Department has 3 values, so it becomes 3 columns:', R`5 + 3 = 8 \text{ input units}`], ['Placed or not: a yes/no answer:', R`1 \text{ sigmoid output unit}`], ['Training examples:', R`N = 0.8 \times 600 = 480`]],
      answer: 'The data already fixes 8 inputs and 1 sigmoid output; the hidden part, initialisation, scaling and batches are design choices.',
      tg: { say: 'Network design = ettu questions-ku order-la answer solradhu. Data input, output-a fix pannum; meedhi ellam numbers vechu check panra choices.',
        steps: ['Student-ku facts:', 'Department-ku 3 values, so adhu 3 columns aagum:', 'Placed-aa illaiyaa: yes/no answer:', 'Training examples:'],
        answer: 'Data already 8 inputs, 1 sigmoid output-a fix pannidum; hidden part, initialisation, scaling, batches design choices.' } } },

  { k: 'New word', t: 'Input layer: one unit per feature, after encoding', b: `
    ${wordBox('Input layer size', 'The input layer does no computing; it just holds the numbers of one example. So it has exactly one unit for every <b>numeric column</b> that goes into the network.', `${T(R`n_0 = d`)}, the number of features after encoding. A category with ${T('k')} values adds ${T('k')} columns (one-hot).`, 'Text categories (CSE, ECE, MECH) cannot be multiplied by weights. One-hot encoding turns each into 0/1 columns, so the input size grows.', { plain: 'Input layer edhuvum calculate pannaadhu; oru example-oda numbers-a hold pannum. So network-kulla poara ovvoru <b>numeric column</b>-kkum sariyaa oru unit.', ml: 'Text categories (CSE, ECE, MECH)-a weights-oda multiply panna mudiyaadhu. One-hot encoding ovvonnaiyum 0/1 columns-aa maatthum, so input size yerum.' })}
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;margin-top:10px">${ONEHOT_T}
      <table class="t mini"><tr><th>Fact</th><th>Type</th><th>Input units</th></tr><tr><td>CGPA</td><td>number</td><td>1</td></tr><tr><td>aptitude</td><td>number</td><td>1</td></tr><tr><td>internships</td><td>count</td><td>1</td></tr><tr><td>backlogs</td><td>count</td><td>1</td></tr><tr><td>certifications</td><td>count</td><td>1</td></tr><tr><td>department</td><td>3 categories</td><td>3</td></tr><tr><td colspan="2"><b>Total</b></td><td><b>8</b></td></tr></table></div>
    <div class="remember"><b>Why not code CSE = 1, ECE = 2, MECH = 3?</b> That tells the network MECH is "3 times" CSE and that ECE lies between them. One-hot gives every department its own independent weight. For a 28 × 28 image the input is 784 pixel values.</div>`,
    tb: `
    ${wordBox('Input layer size', 'The input layer does no computing; it just holds the numbers of one example. So it has exactly one unit for every <b>numeric column</b> that goes into the network.', `${T(R`n_0 = d`)}, encoding-ku appuram features ennikkai. ${T('k')} values irukura category ${T('k')} columns add pannum (one-hot).`, 'Text categories (CSE, ECE, MECH) cannot be multiplied by weights. One-hot encoding turns each into 0/1 columns, so the input size grows.', { plain: 'Input layer edhuvum calculate pannaadhu; oru example-oda numbers-a hold pannum. So network-kulla poara ovvoru <b>numeric column</b>-kkum sariyaa oru unit.', ml: 'Text categories (CSE, ECE, MECH)-a weights-oda multiply panna mudiyaadhu. One-hot encoding ovvonnaiyum 0/1 columns-aa maatthum, so input size yerum.' })}
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;margin-top:10px">${ONEHOT_T}
      <table class="t mini"><tr><th>Fact</th><th>Type</th><th>Input units</th></tr><tr><td>CGPA</td><td>number</td><td>1</td></tr><tr><td>aptitude</td><td>number</td><td>1</td></tr><tr><td>internships</td><td>count</td><td>1</td></tr><tr><td>backlogs</td><td>count</td><td>1</td></tr><tr><td>certifications</td><td>count</td><td>1</td></tr><tr><td>department</td><td>3 categories</td><td>3</td></tr><tr><td colspan="2"><b>Mottham</b></td><td><b>8</b></td></tr></table></div>
    <div class="remember"><b>CSE = 1, ECE = 2, MECH = 3 nu yen podakoodaadhu?</b> Appadi potta MECH CSE-oda "3 madangu" nu, ECE rendukkum naduvula nu network nenaikkum. One-hot ovvoru department-kkum thani independent weight kudukkum. 28 × 28 image-ku input 784 pixel values.</div>`,
    help: { say: 'Count the numeric columns as they enter the network. Every numeric fact is one unit; every category with k values becomes k units.',
      words: [['One-hot encoding', 'a 0/1 column for every category']],
      formula: [[R`n_0 = (\text{numeric features}) + \textstyle\sum_{\text{categories}} k_c`, 'Input units = number of features after one-hot encoding.']],
      symbols: [[T('n_0'), 'number of units in layer l', '8 (layer 0 = input)'], [T('k_c'), 'number of classes', '3 departments']],
      steps: [['Numeric facts:', R`\text{CGPA, aptitude, internships, backlogs, certifications} = 5`], ['Department, one-hot:', R`\text{CSE, ECE, MECH} \to 3 \text{ columns}`], ['Input units:', R`n_0 = 5 + 3 = 8`], ['An image of 28 × 28 pixels:', R`n_0 = 28 \times 28 = 784`]],
      answer: 'Placement network: 8 input units. MNIST digit network: 784 input units.',
      tg: { say: 'Network-kulla varra numeric columns-a ennunga. Ovvoru numeric fact-um oru unit; k values irukura ovvoru category-um k units.',
        steps: ['Numeric facts:', 'Department, one-hot:', 'Input units:', '28 × 28 pixels image:'],
        answer: 'Placement network: 8 input units. MNIST digit network: 784 input units.' } },
    check: { q: 'A dataset has 4 numeric columns and one column "city" with 5 values (Chennai, Madurai, Trichy, Salem, Coimbatore). How many input units after one-hot encoding?', opts: ['5', '9', '20'], ans: 1,
      why: '4 numeric + 5 one-hot columns for city = 9.', hint: 'A category with k values gives k columns.',
      tg: { q: 'Oru dataset-la 4 numeric columns, 5 values irukura "city" column (Chennai, Madurai, Trichy, Salem, Coimbatore). One-hot-ku appuram evlo input units?', why: '4 numeric + city-ku 5 one-hot columns = 9.', hint: 'k values irukura category k columns kudukkum.' } } },

  { k: 'New word', t: 'Output layer: the task decides the units and the activation', b: `
    ${wordBox('Softmax', 'Turns k raw scores into k probabilities that are all positive and add up to 1. The biggest score gets the biggest probability.', `${T(R`\text{softmax}(z)_j = \dfrac{e^{z_j}}{\sum_{i=1}^{k} e^{z_i}}`)}. For ${T('z = (2.0, 1.0, 0.1)')}: ${T('(0.659, 0.242, 0.099)')}.`, 'The output layer of a k-class classifier: one unit per class, softmax on top. scikit-learn picks it automatically when y has more than 2 classes.', { plain: 'k raw scores-a, ellam positive-aa, add panna 1 varra k probabilities-aa maatthum. Periya score-ku periya probability.', ml: 'k-class classifier-oda output layer: class-ku oru unit, mela softmax. y-la 2-ku mela classes irundhaa scikit-learn adha thaane choose pannum.' })}
    ${OUT_T}
    <div class="remember"><b>Binary needs only 1 unit:</b> if P(placed) = 0.69 then P(not placed) = 0.31 automatically. Two softmax units would also work, but one sigmoid unit is the usual choice and has fewer parameters. Never put ReLU on a probability output: it can exceed 1.</div>`,
    tb: `
    ${wordBox('Softmax', 'Turns k raw scores into k probabilities that are all positive and add up to 1. The biggest score gets the biggest probability.', `${T(R`\text{softmax}(z)_j = \dfrac{e^{z_j}}{\sum_{i=1}^{k} e^{z_i}}`)}. ${T('z = (2.0, 1.0, 0.1)')}-ku: ${T('(0.659, 0.242, 0.099)')}.`, 'The output layer of a k-class classifier: one unit per class, softmax on top. scikit-learn picks it automatically when y has more than 2 classes.', { plain: 'k raw scores-a, ellam positive-aa, add panna 1 varra k probabilities-aa maatthum. Periya score-ku periya probability.', ml: 'k-class classifier-oda output layer: class-ku oru unit, mela softmax. y-la 2-ku mela classes irundhaa scikit-learn adha thaane choose pannum.' })}
    ${OUT_T_TG}
    <div class="remember"><b>Binary-ku 1 unit podhum:</b> P(placed) = 0.69 na P(not placed) = 0.31 thaane varum. Rendu softmax units-um work aagum, aana oru sigmoid unit dhaan vazhakkam, parameters-um kammi. Probability output-la ReLU podaadheenga: 1-a thaandidum.</div>`,
    help: { say: 'The output layer must speak the language of the answer: any number for regression, one probability for yes/no, k probabilities for k classes.',
      words: [['Softmax', 'turns k scores into k probabilities that add up to 1'], ['Sigmoid', 'squashes any number into (0, 1): a probability']],
      formula: [[R`\hat y = z \;(\text{reg}),\quad \hat y = \sigma(z) \;(\text{binary}),\quad \hat y_j = \frac{e^{z_j}}{\sum_i e^{z_i}} \;(k \text{ classes})`, 'Regression: 1 linear unit. Binary: 1 sigmoid unit. k classes: k softmax units.']],
      symbols: [[T('z_j'), 'score of class j before softmax', '2.0, 1.0, 0.1'], [T('\\hat y_j'), 'probability of class j', '0.659, 0.242, 0.099'], [T('k'), 'number of classes', '3']],
      steps: [['Exponentials:', R`e^{2.0} = 7.389,\ e^{1.0} = 2.718,\ e^{0.1} = 1.105`], ['Sum:', R`7.389 + 2.718 + 1.105 = 11.212`], ['Divide:', R`\tfrac{7.389}{11.212} = 0.659,\ \tfrac{2.718}{11.212} = 0.242,\ \tfrac{1.105}{11.212} = 0.099`], ['Binary output with z = 0.8:', R`\sigma(0.8) = \tfrac{1}{1 + e^{-0.8}} = 0.690`]],
      answer: 'Softmax(2.0, 1.0, 0.1) = (0.659, 0.242, 0.099), sum 1. A sigmoid unit with z = 0.8 says P(placed) = 0.690.',
      tg: { say: 'Output layer answer-oda bhaashai-la pesanum: regression-ku endha number-um, yes/no-ku oru probability, k classes-ku k probabilities.',
        steps: ['Exponentials:', 'Sum:', 'Divide pannunga:', 'z = 0.8-oda binary output:'],
        answer: 'Softmax(2.0, 1.0, 0.1) = (0.659, 0.242, 0.099), sum 1. z = 0.8 sigmoid unit P(placed) = 0.690 nu sollum.' } },
    check: { q: 'You classify a leaf photo into one of 4 plant diseases. What output layer do you use?', opts: [['1 unit, sigmoid', '1 unit, sigmoid'], ['4 units, softmax', '4 units, softmax'], ['4 units, ReLU', '4 units, ReLU']], ans: 1,
      why: 'One of k = 4 classes: 4 units with softmax give 4 probabilities that add up to 1.', hint: 'How many classes, and must the probabilities add to 1?',
      tg: { q: 'Oru elai photo-va 4 plant diseases-la onnaa classify pannreenga. Endha output layer?', why: 'k = 4 classes-la onnu: softmax-oda 4 units, add panna 1 varra 4 probabilities kudukkum.', hint: 'Evlo classes? Probabilities add panna 1 varanumaa?' } } },

  { k: 'Design choice', t: 'Hidden layers and units: rules of thumb, and their limits', b: `
    <table class="t"><tr><th>Rule of thumb</th><th>Formula</th><th>Placement data (n₀ = 8, out = 1, N = 480)</th></tr>
      <tr><td>Start with <b>one</b> hidden layer; add a second only if the model underfits</td><td>—</td><td>1 hidden layer</td></tr>
      <tr><td>Units between the output size and the input size</td><td>${T(R`n_{out} \le n_h \le n_0`)}</td><td>1 to 8</td></tr>
      <tr><td>Two-thirds of the inputs plus the outputs</td><td>${T(R`n_h \approx \tfrac23 n_0 + n_{out}`)}</td><td>${T(R`\tfrac23 (8) + 1 = 6.3 \approx 6`)}</td></tr>
      <tr><td>From the data size (α = 2 … 10)</td><td>${T(R`n_h = \dfrac{N}{\alpha\,(n_0 + n_{out})}`)}</td><td>${T(R`\tfrac{480}{5 \times 9} = 10.7 \approx 11`)} (α = 5)</td></tr>
      <tr><td>Deeper layers narrower (a <b>funnel</b>), sizes as powers of 2</td><td>64 → 32 → 16</td><td>e.g. 16 → 8</td></tr>
      <tr><td>Keep data ≥ 10 × parameters (rough)</td><td>${T(R`N / P \ge 10`)}</td><td>P ≤ 48</td></tr></table>
    <ul class="pts">
      <li><b>Universal approximation theorem:</b> one hidden layer with <b>enough</b> units can approximate any continuous function. It does not say how many units, or that training will find the weights. Two narrower layers often need far fewer units than one huge layer.</li>
      <li><b>Limits of the rules:</b> they ignore how noisy and how complex the problem is. They give a <b>starting point</b> only. The real answer: try 2–3 sizes, compare on a validation set (Topic 48), keep the smallest that does well.</li>
      <li>Too small → <b>underfitting</b> (cannot learn the pattern). Too big for the data → <b>overfitting</b> (memorises the training set).</li>
    </ul>`,
    tb: `
    <table class="t"><tr><th>Rule of thumb</th><th>Formula</th><th>Placement data (n₀ = 8, out = 1, N = 480)</th></tr>
      <tr><td><b>Oru</b> hidden layer-la start; model underfit aanaa mattum rendaavadhu</td><td>—</td><td>1 hidden layer</td></tr>
      <tr><td>Units output size-kkum input size-kkum naduvula</td><td>${T(R`n_{out} \le n_h \le n_0`)}</td><td>1 to 8</td></tr>
      <tr><td>Inputs-la moonula rendu + outputs</td><td>${T(R`n_h \approx \tfrac23 n_0 + n_{out}`)}</td><td>${T(R`\tfrac23 (8) + 1 = 6.3 \approx 6`)}</td></tr>
      <tr><td>Data size-la irundhu (α = 2 … 10)</td><td>${T(R`n_h = \dfrac{N}{\alpha\,(n_0 + n_{out})}`)}</td><td>${T(R`\tfrac{480}{5 \times 9} = 10.7 \approx 11`)} (α = 5)</td></tr>
      <tr><td>Aazhamaana layers kurugalaa (<b>funnel</b>), sizes 2-oda powers</td><td>64 → 32 → 16</td><td>e.g. 16 → 8</td></tr>
      <tr><td>Data ≥ 10 × parameters (thorayamaa)</td><td>${T(R`N / P \ge 10`)}</td><td>P ≤ 48</td></tr></table>
    <ul class="pts">
      <li><b>Universal approximation theorem:</b> <b>podhumaana</b> units irukura oru hidden layer endha continuous function-ayum approximate pannum. Evlo units nu sollala, training weights-a kandupidikkum nu-um sollala. Rendu kurugalaana layers perumbaalum oru periya layer-a vida romba kammi units-la mudikkum.</li>
      <li><b>Rules-oda limits:</b> problem evlo noisy, evlo complex nu avai paakkaadhu. <b>Starting point</b> mattum dhaan. Unmaiyaana answer: 2–3 sizes try panni, validation set-la compare panni (Topic 48), nalla work aagura chinnadha vechukonga.</li>
      <li>Romba chinnadhu → <b>underfitting</b> (pattern-a kathukka mudiyaadhu). Data-ku romba periyadhu → <b>overfitting</b> (training set-a nyaabagam vechukkum).</li>
    </ul>`,
    help: { say: 'Rules of thumb give a first guess for the hidden size from the input size, output size and data size. They are not laws: the final choice is made by comparing a few sizes on validation data.',
      words: [['Universal approximation', 'one hidden layer with enough units can approximate any continuous function'], ['Overfitting', 'a model that remembers the training data but fails on new data']],
      symbols: [[T('n_h'), 'number of units in layer l', 'hidden units'], [T('n_0'), 'number of units in the layer before', '8 inputs'], [T('N'), 'number of training examples', '480'], [T('P'), 'total number of parameters', '81 for 8-8-1']],
      steps: [['Range rule:', R`1 \le n_h \le 8`], ['Two-thirds rule:', R`\tfrac23 \times 8 + 1 = 6.33`], ['Data rule with α = 5:', R`\tfrac{480}{5 \times (8+1)} = 10.67`], ['Parameters of 8-8-1:', R`(8+1)8 + (8+1)1 = 72 + 9 = 81,\quad N/P = 480/81 = 5.9`], ['Parameters of 8-16-8-1:', R`144 + 136 + 9 = 289,\quad N/P = 480/289 = 1.7`]],
      answer: 'The rules suggest about 6–11 units in one layer. 8-8-1 (81 parameters, N/P ≈ 5.9) is a sensible start; 8-16-8-1 (289 parameters, N/P ≈ 1.7) is big for 480 students.',
      tg: { say: 'Rules of thumb input size, output size, data size vechu hidden size-ku oru first guess kudukkum. Avai sattam illa: validation data-la sila sizes-a compare panni dhaan final choice.',
        steps: ['Range rule:', 'Moonula-rendu rule:', 'α = 5-oda data rule:', '8-8-1-oda parameters:', '8-16-8-1-oda parameters:'],
        answer: 'Rules oru layer-la 6–11 units kitta sollum. 8-8-1 (81 parameters, N/P ≈ 5.9) nalla start; 8-16-8-1 (289 parameters, N/P ≈ 1.7) 480 students-ku periyadhu.' } },
    check: { q: 'What does the universal approximation theorem NOT promise?', opts: [['That one hidden layer can represent any continuous function', 'Oru hidden layer endha continuous function-ayum represent pannum nu'], ['How many units are needed and that training will find the weights', 'Evlo units venum, training weights-a kandupidikkum nu'], ['That the network is non-linear', 'Network non-linear nu']], ans: 1,
      why: 'It only says suitable weights exist for some (maybe huge) width. It gives no size and no guarantee that gradient descent finds them.', hint: 'Existence is not the same as a recipe.',
      tg: { q: 'Universal approximation theorem edhai promise pannala?', why: 'Edho oru (periya-vaa irukkalaam) width-ku sariyaana weights irukku nu mattum sollum. Size sollaadhu, gradient descent kandupidikkum nu guarantee-um illa.', hint: 'Irukku nu solradhu recipe illa.' } } },

  { k: 'Design choice', t: 'Hidden activation: ReLU vs sigmoid and tanh', b: `
    <table class="t"><tr><th></th><th>sigmoid ${T(R`\sigma(z)`)}</th><th>tanh ${T(R`\tanh z`)}</th><th>ReLU ${T(R`\max(0, z)`)}</th></tr>
      <tr><td>Output range</td><td>(0, 1)</td><td>(−1, 1), zero-centred</td><td>[0, ∞)</td></tr>
      <tr><td>Largest slope</td><td><b>0.25</b> (at z = 0)</td><td><b>1</b> (at z = 0)</td><td><b>1</b> for every z &gt; 0</td></tr>
      <tr><td>Slope for large |z|</td><td>≈ 0 (saturates)</td><td>≈ 0 (saturates)</td><td>1 (z &gt; 0) or 0 (z &lt; 0)</td></tr>
      <tr><td>Cost</td><td>needs ${T('e^{-z}')}</td><td>needs ${T('e^{z}')}</td><td>one comparison: cheapest</td></tr>
      <tr><td>Problem</td><td>vanishing gradient</td><td>vanishing gradient (less)</td><td>"dead" units if z &lt; 0 always</td></tr>
      <tr><td>Use</td><td>output for binary only</td><td>small / older networks, RNNs</td><td><b>default for hidden layers</b></td></tr></table>
    <p style="margin-top:10px">Backpropagation (Topic 45) multiplies one slope per layer. With sigmoid each factor is at most 0.25, so through 5 layers the gradient shrinks to at most ${T(R`0.25^5 = 0.00098`)}: the first layers hardly learn. ReLU passes a factor of 1 for active units.</p>
    <div class="remember"><b>Choice:</b> ReLU in hidden layers (with He initialisation); tanh if you need zero-centred outputs (with Xavier); sigmoid only at a binary output. Recall the shapes from Topic 36.</div>`,
    tb: `
    <table class="t"><tr><th></th><th>sigmoid ${T(R`\sigma(z)`)}</th><th>tanh ${T(R`\tanh z`)}</th><th>ReLU ${T(R`\max(0, z)`)}</th></tr>
      <tr><td>Output range</td><td>(0, 1)</td><td>(−1, 1), zero-centred</td><td>[0, ∞)</td></tr>
      <tr><td>Periya slope</td><td><b>0.25</b> (z = 0-la)</td><td><b>1</b> (z = 0-la)</td><td>ovvoru z &gt; 0-kkum <b>1</b></td></tr>
      <tr><td>Periya |z|-ku slope</td><td>≈ 0 (saturate)</td><td>≈ 0 (saturate)</td><td>1 (z &gt; 0) illa 0 (z &lt; 0)</td></tr>
      <tr><td>Cost</td><td>${T('e^{-z}')} venum</td><td>${T('e^{z}')} venum</td><td>oru comparison: romba cheap</td></tr>
      <tr><td>Problem</td><td>vanishing gradient</td><td>vanishing gradient (kammi)</td><td>z eppovum &lt; 0 na "dead" units</td></tr>
      <tr><td>Use</td><td>binary output-ku mattum</td><td>chinna / pazhaya networks, RNNs</td><td><b>hidden layers-ku default</b></td></tr></table>
    <p style="margin-top:10px">Backpropagation (Topic 45) layer-ku oru slope-a multiply pannum. Sigmoid-la ovvoru factor-um max 0.25, so 5 layers-la gradient max ${T(R`0.25^5 = 0.00098`)} aagidum: first layers kittatthatta kathukkaadhu. ReLU active units-ku factor 1 anuppum.</p>
    <div class="remember"><b>Choice:</b> hidden layers-la ReLU (He initialisation-oda); zero-centred outputs venum-na tanh (Xavier-oda); sigmoid binary output-la mattum. Shapes-a Topic 36-la paatheenga.</div>`,
    help: { say: 'The gradient that reaches the first layer is a product of one slope per layer. Sigmoid slopes are at most 0.25, so the product vanishes; ReLU slopes are exactly 1 for active units.',
      words: [['ReLU', 'max(0, z): passes positive values, blocks negative ones'], ['Saturation', 'when an S-shaped unit sits at its flat ends, its slope is almost 0'], ['Dead ReLU', 'a ReLU unit whose input is always negative: it outputs 0 and never learns']],
      formula: [[R`\sigma'(z) = \sigma(z)(1-\sigma(z)) \le 0.25,\quad \tanh'(z) = 1 - \tanh^2 z \le 1,\quad \text{ReLU}'(z) = \begin{cases}1 & z>0\\ 0 & z<0\end{cases}`, 'gradient factor of one sigmoid layer (at most 0.25)']],
      symbols: [[T("\\sigma'(z)"), 'gradient factor of one sigmoid layer (at most 0.25)', '0.25 at z = 0']],
      steps: [['Sigmoid slope at z = 0:', R`\sigma(0)(1-\sigma(0)) = 0.5 \times 0.5 = 0.25`], ['Through 3 layers:', R`0.25^3 = 0.0156`], ['Through 5 layers:', R`0.25^5 = 0.000977`], ['ReLU, active units, 5 layers:', R`1^5 = 1`]],
      answer: 'Five sigmoid layers can shrink the gradient about 1000 times (0.25⁵ ≈ 0.001); five ReLU layers pass it unchanged for active units.',
      tg: { say: 'First layer-ku varra gradient = layer-ku oru slope-oda product. Sigmoid slopes max 0.25, so product kaanaama poagum; ReLU slopes active units-ku sariyaa 1.',
        steps: ['z = 0-la sigmoid slope:', '3 layers-la:', '5 layers-la:', 'ReLU, active units, 5 layers:'],
        answer: '5 sigmoid layers gradient-a kittatthatta 1000 madangu korachidum (0.25⁵ ≈ 0.001); 5 ReLU layers active units-ku maatthaama anuppum.' } },
    check: { q: 'Why is ReLU the default hidden activation in deep MLPs?', opts: [['Its output is always between 0 and 1', 'Adhoda output eppovum 0–1 naduvula'], ['Its slope is 1 for active units, so gradients do not shrink layer after layer', 'Active units-ku slope 1, so gradients layer layer-aa korayaadhu'], ['It never has dead units', 'Dead units eppovume varaadhu']], ans: 1,
      why: 'Slope 1 for z > 0 avoids the vanishing gradient of sigmoid (max slope 0.25), and it is cheap. It can have dead units, and its output is not bounded.', hint: 'Compare the largest slopes: 0.25, 1, 1.',
      tg: { q: 'Deep MLP-la ReLU yen default hidden activation?', why: 'z > 0-ku slope 1, so sigmoid-oda (max slope 0.25) vanishing gradient varaadhu, cheap-um kooda. Dead units varalaam, output bounded illa.', hint: 'Periya slopes compare pannunga: 0.25, 1, 1.' } } },

  { k: 'Step 1 of the theory', t: 'Counting parameters: Σ (n_{l−1} + 1) n_l', b: `
    <p>Layer ${T('l')} has ${T('n_l')} units. Each unit has one weight for every unit of the layer before (${T('n_{l-1}')} weights) and <b>one bias</b>. So layer ${T('l')} learns ${T(R`(n_{l-1}+1)\,n_l`)} numbers, and the whole network learns</p>
    <div class="fbox">${tex(R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`)}</div>
    <table class="t"><tr><th>Network</th><th>Layer by layer</th><th>Total P</th></tr>
      <tr><td>4-8-3 (iris)</td><td>(4+1)×8 = 40, (8+1)×3 = 27</td><td><b>67</b></td></tr>
      <tr><td>8-8-1 (placement)</td><td>(8+1)×8 = 72, (8+1)×1 = 9</td><td><b>81</b></td></tr>
      <tr><td>8-16-8-1 (the ward)</td><td>144, 136, 9</td><td><b>289</b></td></tr>
      <tr><td>30-30-1 (breast cancer)</td><td>(30+1)×30 = 930, (30+1)×1 = 31</td><td><b>961</b></td></tr>
      <tr><td>784-256-128-10 (digits)</td><td>785×256 = 200 960, 257×128 = 32 896, 129×10 = 1 290</td><td><b>235 146</b></td></tr></table>
    <p class="stepinfo">The input layer has no weights of its own, so the sum starts at ${T('l = 1')}. ${T('L')} counts the weight layers: 4-8-3 has ${T('L = 2')}. At 4 bytes per number, 235 146 parameters need about 0.94 MB.</p>`,
    tb: `
    <p>Layer ${T('l')}-la ${T('n_l')} units. Ovvoru unit-kkum munnaadi layer-oda ovvoru unit-kkum oru weight (${T('n_{l-1}')} weights), <b>oru bias</b>. So layer ${T('l')} ${T(R`(n_{l-1}+1)\,n_l`)} numbers kathukkum, full network kathukkuradhu</p>
    <div class="fbox">${tex(R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`)}</div>
    <table class="t"><tr><th>Network</th><th>Layer by layer</th><th>Mottham P</th></tr>
      <tr><td>4-8-3 (iris)</td><td>(4+1)×8 = 40, (8+1)×3 = 27</td><td><b>67</b></td></tr>
      <tr><td>8-8-1 (placement)</td><td>(8+1)×8 = 72, (8+1)×1 = 9</td><td><b>81</b></td></tr>
      <tr><td>8-16-8-1 (ward)</td><td>144, 136, 9</td><td><b>289</b></td></tr>
      <tr><td>30-30-1 (breast cancer)</td><td>(30+1)×30 = 930, (30+1)×1 = 31</td><td><b>961</b></td></tr>
      <tr><td>784-256-128-10 (digits)</td><td>785×256 = 200 960, 257×128 = 32 896, 129×10 = 1 290</td><td><b>235 146</b></td></tr></table>
    <p class="stepinfo">Input layer-ku sondha weights illa, so sum ${T('l = 1')}-la start aagum. ${T('L')} = weight layers ennikkai: 4-8-3-ku ${T('L = 2')}. Number-ku 4 bytes na, 235 146 parameters-ku kittatthatta 0.94 MB.</p>`,
    derive: { title: 'Derive the parameter count of a fully connected network', steps: [
      ['One unit j of layer l computes a weighted sum of all units of the layer before, plus a bias:', R`z_j = \sum_{i=1}^{n_{l-1}} w_{ij}\, a_i + b_j`],
      ['So one unit owns n_{l−1} weights and 1 bias:', R`n_{l-1} + 1 \text{ numbers per unit}`],
      ['Layer l has n_l such units:', R`P_l = (n_{l-1} + 1)\, n_l = \underbrace{n_{l-1} n_l}_{\text{weights}} + \underbrace{n_l}_{\text{biases}}`],
      ['Add over the L weight layers (the input layer has none):', R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`],
      ['Example 4-8-3:', R`P = 5 \cdot 8 + 9 \cdot 3 = 40 + 27 = 67`],
    ], tg: { title: 'Fully connected network-oda parameter count derive pannalaam', steps: [
      'Layer l-oda oru unit j munnaadi layer-oda ella units-oda weighted sum + oru bias kandupidikkum:',
      'So oru unit-kku n_{l−1} weights, 1 bias:',
      'Layer l-la n_l units:',
      'L weight layers-ukkum add pannunga (input layer-ku illa):',
      'Udharanam 4-8-3:'] } },
    help: { say: 'Every unit owns one weight per incoming connection plus a bias. Multiply by the units of the layer and add the layers.',
      formula: [[R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`, 'Weights (n_{l−1} n_l) plus one bias per unit (n_l), added over all layers.']],
      symbols: [[T('n_l'), 'number of units in layer l', '8, then 3'], [T('n_{l-1}'), 'number of units in the layer before', '4, then 8'], [T('L'), 'number of layers after the input (weight layers)', '2 for 4-8-3'], [T('P'), 'total number of parameters', '67']],
      steps: [['784 → 256:', R`(784+1)\times 256 = 200\,960`], ['256 → 128:', R`(256+1)\times 128 = 32\,896`], ['128 → 10:', R`(128+1)\times 10 = 1\,290`], ['Total:', R`200\,960 + 32\,896 + 1\,290 = 235\,146`], ['Of these, biases:', R`256 + 128 + 10 = 394`]],
      answer: 'The 784-256-128-10 digit network has 235 146 parameters (234 752 weights + 394 biases).',
      tg: { say: 'Ovvoru unit-kkum ulla varra ovvoru connection-kkum oru weight + oru bias. Layer units-aal multiply panni, layers-a add pannunga.',
        steps: ['784 → 256:', '256 → 128:', '128 → 10:', 'Mottham:', 'Idhula biases:'],
        answer: '784-256-128-10 digit network-la 235 146 parameters (234 752 weights + 394 biases).' } },
    check: { q: 'How many parameters does a 10-5-1 network have?', opts: ['50', '56', '61'], ans: 2,
      why: '(10+1)×5 = 55 and (5+1)×1 = 6, total 61. 50 + 5 = 55 forgets the last layer; 56 forgets the biases.', hint: 'Use (n_in + 1) × n_out for both layers.',
      tg: { q: '10-5-1 network-la evlo parameters?', why: '(10+1)×5 = 55, (5+1)×1 = 6, mottham 61. 55 last layer-a marandhadhu; 56 biases-a marandhadhu.', hint: 'Rendu layers-kkum (n_in + 1) × n_out use pannunga.' } } },

  { k: 'New word', real: true, t: 'Weight initialisation: why never all zeros', b: `
    ${wordBox('Symmetry problem', 'If two hidden units start with the same weights, they compute the same output, get the same error signal and the same update. They stay twins forever, so the layer behaves like one unit.', `If ${T(R`w_{1\cdot} = w_{2\cdot}`)} then ${T(R`h_1 = h_2`)}, ${T(R`\delta_1 = \delta_2`)} and ${T(R`\Delta w_{1\cdot} = \Delta w_{2\cdot}`)}: equality is kept at every step.`, 'Random initialisation breaks the symmetry: each unit starts at a different point and learns a different feature. Zeros are fine for <b>biases</b>, never for all the weights.', { plain: 'Rendu hidden units ore weights-oda start aanaa, ore output, ore error signal, ore update vaangum. Eppovum twins-aave irukkum, so layer oru unit maadhiri dhaan.', ml: 'Random initialisation symmetry-a udaikkum: ovvoru unit-um vera point-la start aagi vera feature kathukkum. <b>Biases</b>-ku zero ok, ella weights-kkum eppovum illa.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: a 2-2-1 network (sigmoid units, x = (1, 2), target 1, learning rate 0.5) trained for 3 steps, first from all zeros, then from random weights. Watch the two rows of W1.', '<b>Play</b> press pannunga: 2-2-1 network (sigmoid units, x = (1, 2), target 1, learning rate 0.5) 3 steps train aagudhu, modhalla ellam zero-la irundhu, appuram random weights-la irundhu. W1-oda rendu rows-a paarunga.')}</p>
    <div class="anim" data-anim="symmetry"></div>`,
    help: { say: 'Equal starting weights give equal outputs, equal error signals and equal updates. By induction the units stay equal forever. Random starting weights make them different from the first step.',
      words: [['Initialisation', 'the choice of the starting values of the weights'], ['Symmetry problem', 'all units in a layer start equal, get equal updates and stay equal']],
      symbols: [[T('h_j'), 'activation of hidden unit j', '0.5, 0.5 at the start'], [T('\\delta_j'), 'error signal of a unit (from backpropagation)', 'equal for both'], [T('\\eta'), 'learning rate: size of one step', '0.5']],
      steps: [['Step 0, all zeros: both hidden units see z = 0:', R`h_1 = h_2 = \sigma(0) = 0.5,\quad \hat y = 0.5`], ['Output error signal:', R`\delta_o = (\hat y - y)\,\hat y(1-\hat y) = (0.5-1)(0.25) = -0.125`], ['Hidden error signals use W2 = 0, so W1 does not move in step 1; W2 moves equally:', R`W2 = (0.0312,\ 0.0312)`], ['Step 2: now W2 ≠ 0, W1 moves, but both rows equally:', R`W1 = \begin{pmatrix}0.0005 & 0.0009\\ 0.0005 & 0.0009\end{pmatrix}`], ['Random start: rows differ and keep differing:', R`W1 \text{ after 3 steps} = \begin{pmatrix}0.1228 & -0.1543\\ 0.391 & 0.282\end{pmatrix}`]],
      answer: 'From zeros the two hidden units are identical after every step (h₁ = h₂ = 0.502 at step 3); from random weights they differ (0.459 and 0.720).',
      tg: { say: 'Equal starting weights → equal outputs, equal error signals, equal updates. Induction-aal units eppovum equal. Random starting weights first step-laye avangala vera aakkum.',
        steps: ['Step 0, ellam zero: rendu hidden units-um z = 0 paakkum:', 'Output error signal:', 'Hidden error signals W2 = 0 use pannum, so step 1-la W1 nagaraadhu; W2 equal-aa nagarum:', 'Step 2: ippo W2 ≠ 0, W1 nagarum, aana rendu rows-um equal-aa:', 'Random start: rows vera, vera-vaave irukkum:'],
        answer: 'Zero-la irundhu rendu hidden units ovvoru step-layum identical (step 3-la h₁ = h₂ = 0.502); random-la irundhu vera (0.459, 0.720).' } },
    check: { q: 'All weights of an MLP start at 0.5 (not zero). Is the symmetry problem solved?', opts: [['Yes, because the weights are not zero', 'Aamaa, weights zero illa'], ['No: all units of a layer are still equal, so they stay equal', 'Illa: layer-oda ella units-um innum equal, so equal-aave irukkum'], ['Only if the learning rate is large', 'Learning rate periya-vaa irundhaa mattum']], ans: 1,
      why: 'Any constant gives every unit the same weights. Equal units get equal updates. Only different (random) starting values break the symmetry.', hint: 'The problem is "equal", not "zero".',
      tg: { q: 'MLP-oda ella weights-um 0.5-la (zero illa) start aagudhu. Symmetry problem solve aagidumaa?', why: 'Endha constant-um ovvoru unit-kkum ore weights kudukkum. Equal units equal updates vaangum. Vera vera (random) starting values mattum dhaan symmetry-a udaikkum.', hint: 'Problem "equal", "zero" illa.' } } },

  { k: 'Step 2 of the theory', real: true, t: 'Xavier (Glorot) and He initialisation: keep the signal alive', b: `
    <p>${L2s('Random is not enough: the <b>size</b> of the random weights matters. Each unit adds ' + T('n_{in}') + ' terms, so the variance of its input grows with ' + T('n_{in}') + '. Too small weights → the signal <b>vanishes</b> layer after layer; too large → it <b>explodes</b> (ReLU) or <b>saturates</b> (tanh).', 'Random mattum podhaadhu: random weights-oda <b>size</b> mukkiyam. Ovvoru unit-um ' + T('n_{in}') + ' terms add pannum, so adhoda input variance ' + T('n_{in}') + '-oda valarum. Romba chinna weights → signal layer layer-aa <b>kaanaama poagum</b>; romba periya → <b>vedikkum</b> (ReLU) illa <b>saturate</b> (tanh).')}</p>
    <div class="fbox">${tex(R`\text{Xavier/Glorot: } \operatorname{Var}(w) = \frac{2}{n_{in} + n_{out}} \qquad \text{He: } \operatorname{Var}(w) = \frac{2}{n_{in}}`)}</div>
    <table class="t mini"><tr><th>${L2s('std of activations, 5 layers of 256 units', 'Activations std, 256 units-oda 5 layers')}</th><th>L1</th><th>L2</th><th>L3</th><th>L4</th><th>L5</th></tr>
      <tr><td>tanh, small 0.01</td><td>0.156</td><td>0.025</td><td>0.004</td><td>0.0006</td><td style="color:#c9403a"><b>0.0001</b></td></tr>
      <tr><td>tanh, N(0, 1)</td><td>0.975</td><td>0.974</td><td>0.974</td><td>0.974</td><td style="color:#c9403a"><b>0.974 (saturated ±1)</b></td></tr>
      <tr><td>tanh, Xavier</td><td>0.626</td><td>0.485</td><td>0.408</td><td>0.357</td><td style="color:#0f766e"><b>0.319</b></td></tr>
      <tr><td>ReLU, N(0, 1)</td><td>9.3</td><td>108</td><td>1 231</td><td>12 883</td><td style="color:#c9403a"><b>150 094</b></td></tr>
      <tr><td>ReLU, He</td><td>0.823</td><td>0.845</td><td>0.850</td><td>0.786</td><td style="color:#0f766e"><b>0.810</b></td></tr></table>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> to follow the signal through the 5 layers for each scheme (numbers from the NumPy example, seed 1).', 'Ovvoru scheme-kkum 5 layers vazhiyaa signal-a follow panna <b>Play</b> press pannunga (NumPy example numbers, seed 1).')}</p>
    <div class="anim" data-anim="spread"></div>`,
    derive: { title: 'Why Var(w) = 1/n_in, 2/(n_in + n_out) and 2/n_in', steps: [
      ['A unit adds n_in independent terms. With zero means, variances add:', R`z = \sum_{i=1}^{n_{in}} w_i x_i \;\Rightarrow\; \operatorname{Var}(z) = n_{in}\,\operatorname{Var}(w)\,\operatorname{Var}(x)`],
      ['To keep the forward signal the same size, ask Var(z) = Var(x):', R`n_{in}\operatorname{Var}(w) = 1 \Rightarrow \operatorname{Var}(w) = \frac{1}{n_{in}}`],
      ['The backward signal passes through n_out connections, which asks Var(w) = 1/n_out. Glorot takes the average of the two:', R`\operatorname{Var}(w) = \frac{2}{n_{in} + n_{out}}`],
      ['ReLU sets the negative half to 0, so it keeps only half of the second moment:', R`E[\text{ReLU}(z)^2] = \tfrac12 \operatorname{Var}(z)`],
      ['To make up for the lost half, He doubles the variance:', R`n_{in}\operatorname{Var}(w)\cdot\tfrac12 = 1 \Rightarrow \operatorname{Var}(w) = \frac{2}{n_{in}}`],
    ], tg: { title: 'Var(w) = 1/n_in, 2/(n_in + n_out), 2/n_in yen', steps: [
      'Oru unit n_in independent terms-a add pannum. Means zero na, variances add aagum:',
      'Forward signal same size-la irukka Var(z) = Var(x) nu kekkurom:',
      'Backward signal n_out connections vazhiyaa poagum, adhu Var(w) = 1/n_out kekkum. Glorot rendukkum average edukkum:',
      'ReLU negative paadhiya 0 aakkum, so second moment-la paadhi dhaan nikkum:',
      'Poana paadhiya ida-katta He variance-a double pannum:'] } },
    help: { say: 'The variance of a unit\'s input is n_in × Var(w) × Var(x). Choosing Var(w) near 1/n_in keeps it steady; He doubles it because ReLU throws away half.',
      words: [['Variance', 'how spread out numbers are: the average squared distance from the mean'], ['Vanishing signal', 'the signal shrinks layer after layer until it is almost 0'], ['Exploding signal', 'the signal grows layer after layer until it is huge']],
      formula: [[R`\operatorname{Var}(w) = \frac{2}{n_{in}+n_{out}}`, 'Keeps the variance of the signal the same forward and backward (tanh, sigmoid).'], [R`\operatorname{Var}(w) = \frac{2}{n_{in}}`, 'ReLU zeroes half of its inputs, so the variance is doubled to make up for it (ReLU).']],
      symbols: [[T('n_{in}'), 'inputs into one unit (fan-in)', '784'], [T('n_{out}'), 'outputs from one unit (fan-out)', '256'], [T(R`\operatorname{Var}(w)`), 'variance of one weight', '0.001923 (Xavier)'], [T('\\sigma_a'), 'standard deviation of the activations in a layer', 'see the table']],
      steps: [['Xavier for 784 → 256:', R`\operatorname{Var}(w) = \tfrac{2}{784+256} = \tfrac{2}{1040} = 0.001923,\ \ \text{std} = 0.0439`], ['He for 784 → 256:', R`\operatorname{Var}(w) = \tfrac{2}{784} = 0.002551,\ \ \text{std} = 0.0505`], ['N(0, 1) on 256 ReLU inputs: each layer multiplies the variance by about', R`256 \times 1 \times \tfrac12 = 128 \;(\text{std} \times 11.3)`], ['Small 0.01 on 256 tanh inputs: each layer multiplies the std by about', R`\sqrt{256}\times 0.01 = 0.16`]],
      answer: 'Xavier std 0.0439 and He std 0.0505 for a 784 → 256 layer. With them the activation spread stays near 0.3–0.9 through 5 layers instead of vanishing (0.0001) or exploding (150 094).',
      tg: { say: 'Oru unit-oda input variance = n_in × Var(w) × Var(x). Var(w)-a 1/n_in kitta vechaa adhu steady-aa irukkum; ReLU paadhiya thookki poaduradhaala He adha double pannum.',
        steps: ['784 → 256-ku Xavier:', '784 → 256-ku He:', '256 ReLU inputs-la N(0, 1): ovvoru layer-um variance-a kittatthatta ivlo madangu aakkum', '256 tanh inputs-la small 0.01: ovvoru layer-um std-a kittatthatta ivlo-aal multiply pannum'],
        answer: '784 → 256 layer-ku Xavier std 0.0439, He std 0.0505. Ivanga-oda activation spread 5 layers-um 0.3–0.9 kitta irukkum; kaanaama poagaadhu (0.0001), vedikkaadhu (150 094).' } },
    check: { q: 'A ReLU layer has 512 inputs. What standard deviation does He initialisation use?', opts: ['0.0442', '0.0625', '0.125'], ans: 1,
      why: 'Var = 2/512 = 0.0039, std = √0.0039 = 0.0625. (0.0442 = √(1/512) is LeCun; 0.125 would be √(8/512).)', hint: 'std = √(2 / n_in).',
      tg: { q: 'Oru ReLU layer-ku 512 inputs. He initialisation endha standard deviation use pannum?', why: 'Var = 2/512 = 0.0039, std = √0.0039 = 0.0625. (0.0442 = √(1/512) LeCun; 0.125 = √(8/512).)', hint: 'std = √(2 / n_in).' } } },

  { k: 'Step 3 of the theory', t: 'Input preprocessing: standardisation, min–max scaling, one-hot', b: `
    <p>CGPA lies between 5 and 10; aptitude between 30 and 100; family income can be in lakhs. Weights start at the same small size, so the feature with the biggest numbers dominates the weighted sum and the gradient. Put all features on one scale <b>before</b> training.</p>
    <div class="fbox">${tex(R`\text{Standardisation (z-score): } z = \frac{x - \mu}{\sigma} \qquad\quad \text{Min–max: } x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}}`)}</div>
    <table class="t mini"><tr><th>CGPA x</th><th>6.5</th><th>7.0</th><th>8.0</th><th>8.5</th><th>9.0</th><th></th></tr>
      <tr><td>z-score (μ = 7.8, σ = 0.927)</td><td>−1.402</td><td>−0.863</td><td>0.216</td><td>0.755</td><td>1.294</td><td>mean 0, std 1</td></tr>
      <tr><td>min–max (min 6.5, max 9.0)</td><td>0</td><td>0.2</td><td>0.6</td><td>0.8</td><td>1</td><td>range [0, 1]</td></tr></table>
    <ul class="pts">
      <li><b>Standardisation</b> is the usual choice for MLPs (works with ReLU and tanh, not upset much by one big value). σ here is the <b>population</b> std (divide by N), as in <code>StandardScaler</code>.</li>
      <li><b>Min–max</b> suits bounded data such as pixels (0–255 → 0–1). One outlier squeezes all other values together.</li>
      <li><b>One-hot</b> the categories (slide 3). Do not scale the 0/1 columns.</li>
      <li><b>Fit on the training set only</b>, then apply the same μ, σ to validation, test and new data. Fitting on all data lets test information leak into training.</li>
    </ul>`,
    tb: `
    <p>CGPA 5–10 naduvula; aptitude 30–100; family income lakhs-la irukkalaam. Weights ellam ore chinna size-la start aagum, so periya numbers irukura feature weighted sum-ayum gradient-ayum aakkiramikkum. Training-ku <b>munnaadi</b> ella features-ayum oru scale-ku kondu vaanga.</p>
    <div class="fbox">${tex(R`\text{Standardisation (z-score): } z = \frac{x - \mu}{\sigma} \qquad\quad \text{Min–max: } x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}}`)}</div>
    <table class="t mini"><tr><th>CGPA x</th><th>6.5</th><th>7.0</th><th>8.0</th><th>8.5</th><th>9.0</th><th></th></tr>
      <tr><td>z-score (μ = 7.8, σ = 0.927)</td><td>−1.402</td><td>−0.863</td><td>0.216</td><td>0.755</td><td>1.294</td><td>mean 0, std 1</td></tr>
      <tr><td>min–max (min 6.5, max 9.0)</td><td>0</td><td>0.2</td><td>0.6</td><td>0.8</td><td>1</td><td>range [0, 1]</td></tr></table>
    <ul class="pts">
      <li><b>Standardisation</b> MLP-ku vazhakkamaana choice (ReLU, tanh rendukkum ok, oru periya value-aal romba kozhambaadhu). Inga σ <b>population</b> std (N-aal divide), <code>StandardScaler</code> maadhiri.</li>
      <li><b>Min–max</b> bounded data-ku (pixels 0–255 → 0–1) podhum. Oru outlier meedhi ella values-ayum orey idathula nerukkidum.</li>
      <li>Categories-a <b>one-hot</b> pannunga (slide 3). 0/1 columns-a scale pannaadheenga.</li>
      <li><b>Training set-la mattum fit</b> panni, adhe μ, σ-a validation, test, pudhu data-ku apply pannunga. Ella data-layum fit panna test information training-kulla kasiyum.</li>
    </ul>`,
    help: { say: 'Subtract the mean and divide by the standard deviation (z-score), or subtract the minimum and divide by the range (min–max). Compute these numbers from the training data only.',
      words: [['Standardisation', 'shift and scale a feature to mean 0, standard deviation 1'], ['Min–max scaling', 'shift and scale a feature into the range [0, 1]'], ['Data leakage', 'information from the test set leaking into training']],
      formula: [[R`z = \frac{x - \mu}{\sigma}`, 'Every feature gets mean 0 and standard deviation 1 (fit on the training set only).'], [R`x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}}`, 'Every feature is squeezed into [0, 1].']],
      symbols: [[T('\\mu'), 'mean of the feature (training set)', '7.8'], [T('\\sigma'), 'standard deviation of the feature (training set)', '0.927'], [T('z'), 'the scaled value', '1.294 for 9.0'], [T(R`x_{\min}, x_{\max}`), 'smallest and largest value of the feature', '6.5, 9.0']],
      steps: [['Mean:', R`\mu = \tfrac{6.5 + 7.0 + 8.0 + 8.5 + 9.0}{5} = \tfrac{39}{5} = 7.8`], ['Squared distances:', R`1.69 + 0.64 + 0.04 + 0.49 + 1.44 = 4.30`], ['Std (divide by N = 5):', R`\sigma = \sqrt{4.30/5} = \sqrt{0.86} = 0.927`], ['z-score of 9.0:', R`z = \tfrac{9.0 - 7.8}{0.927} = 1.294`], ['Min–max of 8.0:', R`x' = \tfrac{8.0 - 6.5}{9.0 - 6.5} = \tfrac{1.5}{2.5} = 0.6`]],
      answer: 'μ = 7.8, σ = 0.927; CGPA 9.0 → z = 1.294; CGPA 8.0 → min–max 0.6.',
      tg: { say: 'Mean-a kazhichu standard deviation-aal divide pannunga (z-score), illa minimum-a kazhichu range-aal divide pannunga (min–max). Indha numbers-a training data-la irundhu mattum kandupidinga.',
        steps: ['Mean:', 'Squared distances:', 'Std (N = 5-aal divide):', '9.0-oda z-score:', '8.0-oda min–max:'],
        answer: 'μ = 7.8, σ = 0.927; CGPA 9.0 → z = 1.294; CGPA 8.0 → min–max 0.6.' } },
    check: { q: 'You standardise with <code>StandardScaler().fit(X)</code> on the whole dataset and then split into train and test. What is wrong?', opts: [['Nothing, the numbers are the same', 'Onnum illa, numbers same'], ['Test-set information (its mean and std) leaks into training', 'Test set information (adhoda mean, std) training-kulla kasiyudhu'], ['StandardScaler cannot be used with MLPs', 'MLP-oda StandardScaler use panna mudiyaadhu']], ans: 1,
      why: 'μ and σ must come from the training set only. Fit on X_train, then transform X_train and X_test with the same scaler.', hint: 'The test set must stay unseen until the end.',
      tg: { q: 'Full dataset-la <code>StandardScaler().fit(X)</code> panni appuram train, test-aa split pannreenga. Enna thappu?', why: 'μ, σ training set-la irundhu mattum varanum. X_train-la fit panni, adhe scaler-aal X_train, X_test rendaiyum transform pannunga.', hint: 'Test set kadaisi varaikkum paakkaadha-dhaa irukkanum.' } } },

  { k: 'New word', t: 'Batch, mini-batch, epoch and iteration', b: `
    ${wordBox('Epoch and iteration', 'An <b>iteration</b> is one weight update using one batch of examples. An <b>epoch</b> is one full pass over all the training examples. One epoch = several iterations.', `${T(R`\text{iterations per epoch} = \lceil N / B \rceil`)}; total updates = epochs × ${T(R`\lceil N/B \rceil`)}.`, 'Full-batch gradient descent uses B = N (1 update per epoch); stochastic gradient descent uses B = 1; mini-batch (B = 16 … 256) is the usual middle way.', { plain: '<b>Iteration</b> = oru batch examples vechu oru weight update. <b>Epoch</b> = ella training examples mela oru full pass. Oru epoch = pala iterations.', ml: 'Full-batch gradient descent B = N (epoch-ku 1 update); stochastic gradient descent B = 1; mini-batch (B = 16 … 256) vazhakkamaana naduvazhi.' })}
    <table class="t" style="margin-top:10px"><tr><th>N = 1000, B = 32</th><th>Working</th><th>Result</th></tr>
      <tr><td>Full batches</td><td>${T(R`\lfloor 1000/32 \rfloor`)}</td><td>31 batches of 32 = 992 examples</td></tr>
      <tr><td>Last batch</td><td>${T(R`1000 - 992`)}</td><td>8 examples</td></tr>
      <tr><td><b>Iterations per epoch</b></td><td>${T(R`\lceil 1000/32 \rceil = \lceil 31.25 \rceil`)}</td><td><b>32</b></td></tr>
      <tr><td>Updates in 50 epochs</td><td>${T(R`50 \times 32`)}</td><td>1 600</td></tr></table>
    <table class="t mini" style="margin-top:8px"><tr><th>Type</th><th>B</th><th>Updates per epoch (N = 1000)</th><th>Good</th><th>Bad</th></tr>
      <tr><td>Stochastic (SGD)</td><td>1</td><td>1000</td><td>many quick updates</td><td>very noisy, slow on hardware</td></tr>
      <tr><td>Mini-batch</td><td>32</td><td>32</td><td>balance of noise and speed</td><td>one more hyperparameter</td></tr>
      <tr><td>Full batch</td><td>1000</td><td>1</td><td>exact gradient</td><td>few updates, needs memory for all</td></tr></table>`,
    tb: `
    ${wordBox('Epoch and iteration', 'An <b>iteration</b> is one weight update using one batch of examples. An <b>epoch</b> is one full pass over all the training examples. One epoch = several iterations.', `${T(R`\text{iterations per epoch} = \lceil N / B \rceil`)}; mottha updates = epochs × ${T(R`\lceil N/B \rceil`)}.`, 'Full-batch gradient descent uses B = N (1 update per epoch); stochastic gradient descent uses B = 1; mini-batch (B = 16 … 256) is the usual middle way.', { plain: '<b>Iteration</b> = oru batch examples vechu oru weight update. <b>Epoch</b> = ella training examples mela oru full pass. Oru epoch = pala iterations.', ml: 'Full-batch gradient descent B = N (epoch-ku 1 update); stochastic gradient descent B = 1; mini-batch (B = 16 … 256) vazhakkamaana naduvazhi.' })}
    <table class="t" style="margin-top:10px"><tr><th>N = 1000, B = 32</th><th>Working</th><th>Result</th></tr>
      <tr><td>Full batches</td><td>${T(R`\lfloor 1000/32 \rfloor`)}</td><td>32-oda 31 batches = 992 examples</td></tr>
      <tr><td>Kadaisi batch</td><td>${T(R`1000 - 992`)}</td><td>8 examples</td></tr>
      <tr><td><b>Epoch-ku iterations</b></td><td>${T(R`\lceil 1000/32 \rceil = \lceil 31.25 \rceil`)}</td><td><b>32</b></td></tr>
      <tr><td>50 epochs-la updates</td><td>${T(R`50 \times 32`)}</td><td>1 600</td></tr></table>
    <table class="t mini" style="margin-top:8px"><tr><th>Type</th><th>B</th><th>Epoch-ku updates (N = 1000)</th><th>Nalladhu</th><th>Kettadhu</th></tr>
      <tr><td>Stochastic (SGD)</td><td>1</td><td>1000</td><td>niraiya seekiramaana updates</td><td>romba noisy, hardware-la slow</td></tr>
      <tr><td>Mini-batch</td><td>32</td><td>32</td><td>noise, speed balance</td><td>innoru hyperparameter</td></tr>
      <tr><td>Full batch</td><td>1000</td><td>1</td><td>exact gradient</td><td>konjam updates, ellathukkum memory venum</td></tr></table>`,
    help: { say: 'Cut the training set into batches of B examples; each batch gives one update (an iteration). When every example has been used once, one epoch is over. If N is not a multiple of B, the last batch is smaller, so round up.',
      words: [['Batch (mini-batch)', 'the examples used for one weight update'], ['Iteration', 'one weight update (one batch)'], ['Epoch', 'one pass over the whole training set']],
      formula: [[R`\text{iterations/epoch} = \left\lceil \frac{N}{B} \right\rceil,\qquad \text{total updates} = E \left\lceil \frac{N}{B} \right\rceil`, 'One epoch = one full pass over the N training examples.']],
      symbols: [[T('N'), 'number of training examples', '1000'], [T('B'), 'batch size', '32'], [T(R`\lceil\cdot\rceil`), 'round up to the next whole number', '⌈31.25⌉ = 32'], [T('E'), 'number of epochs', '50']],
      steps: [['Divide:', R`1000 / 32 = 31.25`], ['31 full batches use', R`31 \times 32 = 992 \text{ examples}`], ['The last batch holds the rest:', R`1000 - 992 = 8`], ['Iterations per epoch:', R`31 + 1 = 32 = \lceil 31.25 \rceil`], ['Over 50 epochs:', R`50 \times 32 = 1600 \text{ updates}`]],
      answer: 'N = 1000, B = 32: 32 iterations per epoch (31 of size 32 and one of size 8); 1 600 updates in 50 epochs.',
      tg: { say: 'Training set-a B examples batches-aa vettunga; ovvoru batch-um oru update (oru iteration). Ella example-um oru thadava use aana oru epoch mudinjudhu. N, B-oda multiple illa-na kadaisi batch chinnadhu, so round up.',
        steps: ['Divide:', '31 full batches use pannuradhu', 'Kadaisi batch-la meedhi:', 'Epoch-ku iterations:', '50 epochs-la:'],
        answer: 'N = 1000, B = 32: epoch-ku 32 iterations (32 size-la 31, 8 size-la onnu); 50 epochs-la 1 600 updates.' } },
    check: { q: 'N = 480 training students, batch size 32. How many iterations make one epoch?', opts: ['15', '16', '32'], ans: 0,
      why: '480 / 32 = 15 exactly, so 15 iterations and no smaller last batch.', hint: '⌈N / B⌉.',
      tg: { q: 'N = 480 training students, batch size 32. Oru epoch-ku evlo iterations?', why: '480 / 32 = sariyaa 15, so 15 iterations, chinna kadaisi batch illa.', hint: '⌈N / B⌉.' } } },

  { k: 'New word', t: 'Parameters vs hyperparameters', b: `
    <p><b>Parameters</b> (weights and biases) are <b>learned</b> by training: 81 of them in the 8-8-1 network. <b>Hyperparameters</b> are <b>chosen by you</b> before training; training never changes them. You pick them by trying values and comparing on a validation set.</p>
    ${HYPER_T(false)}
    <div class="remember"><b>scikit-learn names:</b> <code>MLPClassifier(hidden_layer_sizes=(16, 8), activation='relu', solver='adam', alpha=1e-4, batch_size=32, learning_rate_init=0.001, max_iter=200)</code>. Every argument is a hyperparameter; <code>coefs_</code> and <code>intercepts_</code> are the learned parameters.</div>`,
    tb: `
    <p><b>Parameters</b> (weights, biases) training-aal <b>kathukkappadum</b>: 8-8-1 network-la 81. <b>Hyperparameters</b> training-ku munnaadi <b>neenga choose pannuradhu</b>; training avangala maatthaadhu. Values try panni validation set-la compare panni choose pannunga.</p>
    ${HYPER_T(true)}
    <div class="remember"><b>scikit-learn names:</b> <code>MLPClassifier(hidden_layer_sizes=(16, 8), activation='relu', solver='adam', alpha=1e-4, batch_size=32, learning_rate_init=0.001, max_iter=200)</code>. Ovvoru argument-um oru hyperparameter; <code>coefs_</code>, <code>intercepts_</code> kathukitta parameters.</div>`,
    help: { say: 'If training changes it, it is a parameter. If you set it before training, it is a hyperparameter.',
      words: [['Parameter', 'a number the network learns: a weight or a bias'], ['Hyperparameter', 'a setting you choose before training (layers, units, learning rate …)']],
      steps: [['Learned by training (8-8-1):', R`72 + 9 = 81 \text{ parameters}`], ['Chosen before training:', R`\eta,\ B,\ E,\ \text{layers},\ \text{units},\ \text{activation},\ \alpha`], ['Iterations follow from N and B:', R`\lceil 480/32 \rceil = 15 \text{ per epoch}`]],
      answer: 'Weights and biases are parameters; learning rate, batch size, epochs, layers, units, activation, initialisation and regularisation are hyperparameters.',
      tg: { say: 'Training adha maatthinaa adhu parameter. Training-ku munnaadi neenga set panna adhu hyperparameter.',
        steps: ['Training kathukkuradhu (8-8-1):', 'Training-ku munnaadi choose pannuradhu:', 'Iterations N, B-la irundhu varum:'],
        answer: 'Weights, biases parameters; learning rate, batch size, epochs, layers, units, activation, initialisation, regularisation hyperparameters.' } },
    check: { q: 'Which of these is a parameter, not a hyperparameter?', opts: [['The learning rate', 'Learning rate'], ['The bias of hidden unit 3', 'Hidden unit 3-oda bias'], ['The number of hidden layers', 'Hidden layers ennikkai']], ans: 1,
      why: 'Biases (and weights) are changed by training; the learning rate and the number of layers are set by you.', hint: 'Does training update it?',
      tg: { q: 'Idhula edhu parameter, hyperparameter illa?', why: 'Biases (weights-um) training-aal maarum; learning rate, layers ennikkai neenga set pannuradhu.', hint: 'Training adha update pannumaa?' } } },

  { k: 'Worked example', real: true, t: 'Design walk-through: predicting placement from 6 student facts', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b>. The network is built one decision at a time: inputs, output, hidden layers, parameters, initialisation, scaling and batches. Every number on the right says where it comes from.', '<b>Play</b> press pannunga. Network oru decision oru decision-aa uruvaagum: inputs, output, hidden layers, parameters, initialisation, scaling, batches. Right-la ovvoru number-um enga irundhu vandhuchu nu sollum.')}</p>
    <div class="anim" data-anim="design"></div>
    <div class="remember">${L2s('<b>Final design:</b> 8 inputs (5 standardised numbers + 3 one-hot) → 8 ReLU units (He init) → 1 sigmoid unit (Xavier init); 81 parameters; batch 32 → 15 iterations per epoch; Adam, early stopping. The 8-16-8-1 "ward" (289 parameters) was tried first but is too big for 480 students.', '<b>Final design:</b> 8 inputs (5 standardise aana numbers + 3 one-hot) → 8 ReLU units (He init) → 1 sigmoid unit (Xavier init); 81 parameters; batch 32 → epoch-ku 15 iterations; Adam, early stopping. 8-16-8-1 "ward" (289 parameters) modhalla try pannom, aana 480 students-ku romba periyadhu.')}</div>`,
    help: { say: 'Go through the eight decisions in order and write a number for each. Check the parameter count against the data size before you train.',
      symbols: [[T('n_0'), 'number of units in layer l', '8'], [T('P'), 'total number of parameters', '81'], [T('N'), 'number of training examples', '480'], [T('B'), 'batch size', '32']],
      steps: [['Inputs: 5 numeric + department one-hot (3):', R`n_0 = 8`], ['Output: placed or not:', R`1 \text{ unit, sigmoid}`], ['First try 16-8 hidden:', R`P = 144 + 136 + 9 = 289,\ \ N/P = 1.66 \;(\text{too big})`], ['Second try 8 hidden:', R`P = (8+1)8 + (8+1)1 = 81,\ \ N/P = 5.9 \;(\text{careful, OK with early stopping})`], ['Init for ReLU hidden layer (n_in = 8):', R`\text{He: std} = \sqrt{2/8} = 0.5`], ['Init for the sigmoid output (n_in = 8, n_out = 1):', R`\text{Xavier: std} = \sqrt{2/9} = 0.471`], ['Batches:', R`\lceil 480/32 \rceil = 15 \text{ iterations per epoch}`]],
      answer: '8-8-1, ReLU + He, sigmoid + Xavier, standardised inputs, 81 parameters, 15 iterations per epoch.',
      tg: { say: 'Ettu decisions-ayum order-la poyi ovvonnukkum oru number ezhudhunga. Train panradhukku munnaadi parameter count-a data size-oda check pannunga.',
        steps: ['Inputs: 5 numeric + department one-hot (3):', 'Output: placed-aa illaiyaa:', 'Modhal try 16-8 hidden:', 'Rendaavadhu try 8 hidden:', 'ReLU hidden layer init (n_in = 8):', 'Sigmoid output init (n_in = 8, n_out = 1):', 'Batches:'],
        answer: '8-8-1, ReLU + He, sigmoid + Xavier, standardise aana inputs, 81 parameters, epoch-ku 15 iterations.' } },
    check: { q: 'In the placement design, why was 8-16-8-1 rejected?', opts: [['It has the wrong output activation', 'Thappaana output activation'], ['289 parameters for only 480 students (N/P ≈ 1.7): likely to overfit', 'Verum 480 students-ku 289 parameters (N/P ≈ 1.7): overfit aagum'], ['ReLU cannot be used twice', 'ReLU-a rendu thadava use panna mudiyaadhu']], ans: 1,
      why: 'With 1.7 examples per parameter the network can memorise the training set. 8-8-1 has 81 parameters (5.9 examples per parameter).', hint: 'Compare N with P.',
      tg: { q: 'Placement design-la 8-16-8-1 yen reject aachu?', why: 'Parameter-ku 1.7 examples dhaan, so network training set-a nyaabagam vechukkum. 8-8-1-la 81 parameters (parameter-ku 5.9 examples).', hint: 'N-a P-oda compare pannunga.' } } },

  { k: 'Compare', t: 'MLP for regression vs classification', b: `
    <table class="t"><tr><th></th><th>Regression</th><th>Binary classification</th><th>Multi-class (k)</th></tr>
      <tr><td>Example</td><td>salary package (LPA)</td><td>placed / not placed</td><td>department, digit</td></tr>
      <tr><td>Output units</td><td>1 (or one per target)</td><td>1</td><td>k</td></tr>
      <tr><td>Output activation</td><td>linear</td><td>sigmoid</td><td>softmax</td></tr>
      <tr><td>Loss (Topic 44)</td><td>mean squared error</td><td>binary cross-entropy</td><td>categorical cross-entropy</td></tr>
      <tr><td>Target y</td><td>a number (scale it too)</td><td>0 or 1</td><td>class label (one-hot inside)</td></tr>
      <tr><td>scikit-learn</td><td><code>MLPRegressor</code></td><td colspan="2"><code>MLPClassifier</code> (sigmoid or softmax chosen for you)</td></tr>
      <tr><td>Score</td><td>R², RMSE</td><td colspan="2">accuracy, precision, recall</td></tr></table>
    <ul class="pts">
      <li>The <b>hidden part</b> can be exactly the same; only the output layer and the loss change.</li>
      <li>For regression, scaling the <b>target</b> (e.g. salary in lakhs) also helps; transform the predictions back afterwards.</li>
      <li>Parameter count: a regression 8-8-1 and a binary 8-8-1 both have 81; a 3-class 8-8-3 has (8+1)×8 + (8+1)×3 = 72 + 27 = 99.</li>
    </ul>`,
    tb: `
    <table class="t"><tr><th></th><th>Regression</th><th>Binary classification</th><th>Multi-class (k)</th></tr>
      <tr><td>Udharanam</td><td>salary package (LPA)</td><td>placed / not placed</td><td>department, digit</td></tr>
      <tr><td>Output units</td><td>1 (illa target-ku onnu)</td><td>1</td><td>k</td></tr>
      <tr><td>Output activation</td><td>linear</td><td>sigmoid</td><td>softmax</td></tr>
      <tr><td>Loss (Topic 44)</td><td>mean squared error</td><td>binary cross-entropy</td><td>categorical cross-entropy</td></tr>
      <tr><td>Target y</td><td>oru number (adhaiyum scale pannunga)</td><td>0 illa 1</td><td>class label (ulla one-hot)</td></tr>
      <tr><td>scikit-learn</td><td><code>MLPRegressor</code></td><td colspan="2"><code>MLPClassifier</code> (sigmoid illa softmax thaane choose aagum)</td></tr>
      <tr><td>Score</td><td>R², RMSE</td><td colspan="2">accuracy, precision, recall</td></tr></table>
    <ul class="pts">
      <li><b>Hidden part</b> sariyaa same-aa irukkalaam; output layer, loss mattum maarum.</li>
      <li>Regression-ku <b>target</b>-ayum (e.g. salary lakhs-la) scale panna help aagum; appuram predictions-a thirumba maatthunga.</li>
      <li>Parameter count: regression 8-8-1, binary 8-8-1 rendukkum 81; 3-class 8-8-3-ku (8+1)×8 + (8+1)×3 = 72 + 27 = 99.</li>
    </ul>`,
    help: { say: 'Regression and classification MLPs share the hidden layers. They differ in the output activation (linear, sigmoid, softmax), the loss and the scikit-learn class.',
      steps: [['Regression 8-8-1:', R`72 + 9 = 81`], ['Binary 8-8-1:', R`72 + 9 = 81`], ['3-class 8-8-3:', R`72 + (8+1)\times 3 = 72 + 27 = 99`]],
      answer: 'Only the output layer differs: 1 linear, 1 sigmoid, or k softmax units; the 3-class version has 18 more parameters.',
      tg: { say: 'Regression, classification MLPs hidden layers-a share pannum. Output activation (linear, sigmoid, softmax), loss, scikit-learn class-la dhaan vidhyaasam.',
        steps: ['Regression 8-8-1:', 'Binary 8-8-1:', '3-class 8-8-3:'],
        answer: 'Output layer mattum dhaan vera: 1 linear, 1 sigmoid, illa k softmax units; 3-class version-la 18 parameters adhigam.' } },
    check: { q: 'You predict tomorrow\'s rainfall in mm. Which output layer?', opts: [['1 unit, sigmoid', '1 unit, sigmoid'], ['1 unit, linear', '1 unit, linear'], ['2 units, softmax', '2 units, softmax']], ans: 1,
      why: 'Rainfall is a real number (regression), so one linear unit; sigmoid would squash every prediction into (0, 1).', hint: 'Is the answer a class or a number?',
      tg: { q: 'Naalaiya mazhai alavu mm-la predict pannreenga. Endha output layer?', why: 'Mazhai alavu oru real number (regression), so oru linear unit; sigmoid ovvoru prediction-ayum (0, 1)-kulla adakkidum.', hint: 'Answer class-aa number-aa?' } } },

  { k: 'Common mistakes', t: 'What goes wrong when designing an MLP, and how to fix it', b: `
    <table class="t"><tr><th>You do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Count parameters as ${T(R`\sum n_{l-1} n_l`)}</td><td>Biases forgotten: 4-8-3 gives 56 instead of 67.</td><td>${T(R`(n_{l-1}+1)\,n_l`)}</td></tr>
    <tr><td>Count the input layer as a weight layer</td><td>Extra (wrong) term in the sum.</td><td>Sum starts at layer 1.</td></tr>
    <tr><td>Initialise all weights to 0 (or one constant)</td><td>Symmetry: all hidden units stay identical.</td><td>Random: He (ReLU), Xavier (tanh, sigmoid).</td></tr>
    <tr><td>Use N(0, 1) weights in a wide layer</td><td>ReLU explodes, tanh saturates.</td><td>Scale by ${T(R`\sqrt{2/n_{in}}`)} or ${T(R`\sqrt{2/(n_{in}+n_{out})}`)}.</td></tr>
    <tr><td>Train on raw features (CGPA 5–10, income in lakhs)</td><td>The big feature dominates; slow, unstable training.</td><td>StandardScaler, fitted on train only.</td></tr>
    <tr><td>Fit the scaler on all data</td><td>Data leakage: test score too optimistic.</td><td><code>fit</code> on X_train, <code>transform</code> both.</td></tr>
    <tr><td>Label-encode categories (CSE = 1, ECE = 2 …)</td><td>Fake order and distance between categories.</td><td>One-hot encoding.</td></tr>
    <tr><td>Sigmoid units for a 3-class output</td><td>Probabilities do not add up to 1.</td><td>3 softmax units.</td></tr>
    <tr><td>Iterations = N // B</td><td>Last smaller batch forgotten: 31 instead of 32.</td><td>${T(R`\lceil N/B \rceil`)} (<code>math.ceil</code>).</td></tr>
    <tr><td>Huge network for small data</td><td>Overfitting (8-16-8-1 on 480 students).</td><td>Smaller net, more data, regularisation.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga seyyuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Parameters-a ${T(R`\sum n_{l-1} n_l`)}-aa ennuradhu</td><td>Biases marandhaachu: 4-8-3-ku 67-ku badhila 56.</td><td>${T(R`(n_{l-1}+1)\,n_l`)}</td></tr>
    <tr><td>Input layer-a weight layer-aa ennuradhu</td><td>Sum-la extra (thappu) term.</td><td>Sum layer 1-la start.</td></tr>
    <tr><td>Ella weights-um 0 (illa oru constant)</td><td>Symmetry: ella hidden units-um identical-aave irukkum.</td><td>Random: He (ReLU), Xavier (tanh, sigmoid).</td></tr>
    <tr><td>Agalamaana layer-la N(0, 1) weights</td><td>ReLU vedikkum, tanh saturate aagum.</td><td>${T(R`\sqrt{2/n_{in}}`)} illa ${T(R`\sqrt{2/(n_{in}+n_{out})}`)}-aal scale.</td></tr>
    <tr><td>Raw features-la train (CGPA 5–10, income lakhs-la)</td><td>Periya feature aakkiramikkum; slow, unstable training.</td><td>StandardScaler, train-la mattum fit.</td></tr>
    <tr><td>Scaler-a ella data-layum fit</td><td>Data leakage: test score romba nambikkaiyaa theriyum.</td><td>X_train-la <code>fit</code>, rendaiyum <code>transform</code>.</td></tr>
    <tr><td>Categories-a label-encode (CSE = 1, ECE = 2 …)</td><td>Categories naduvula poi order, distance.</td><td>One-hot encoding.</td></tr>
    <tr><td>3-class output-ku sigmoid units</td><td>Probabilities add panna 1 varaadhu.</td><td>3 softmax units.</td></tr>
    <tr><td>Iterations = N // B</td><td>Kadaisi chinna batch marandhaachu: 32-ku badhila 31.</td><td>${T(R`\lceil N/B \rceil`)} (<code>math.ceil</code>).</td></tr>
    <tr><td>Chinna data-ku periya network</td><td>Overfitting (480 students-ku 8-16-8-1).</td><td>Chinna net, adhiga data, regularisation.</td></tr></table>`,
    help: { say: 'Most design errors are counting errors (biases, input layer, last batch), starting errors (zero or badly scaled weights) or data errors (no scaling, leakage, label encoding).',
      steps: [['Biases forgotten for 4-8-3:', R`4\cdot 8 + 8 \cdot 3 = 56 \;(\text{wrong})`], ['With biases:', R`(4+1)8 + (8+1)3 = 67`], ['Floor instead of ceiling:', R`1000 // 32 = 31 \;(\text{wrong}),\ \ \lceil 1000/32 \rceil = 32`], ['Sigmoid on 3 classes, scores 2.0, 1.0, 0.1:', R`0.881 + 0.731 + 0.525 = 2.137 \ne 1`]],
      answer: 'Always add the biases, round the iterations up, start the weights randomly with the right scale, and fit the scaler on the training data only.',
      tg: { say: 'Perumbaalum design thappugal counting thappugal (biases, input layer, kadaisi batch), starting thappugal (zero illa thappaa scale aana weights), illa data thappugal (scaling illa, leakage, label encoding).',
        steps: ['4-8-3-ku biases marandhaa:', 'Biases-oda:', 'Ceiling-ku badhila floor:', '3 classes-ku sigmoid, scores 2.0, 1.0, 0.1:'],
        answer: 'Eppovum biases add pannunga, iterations-a round up pannunga, weights-a sariyaana scale-la random-aa start pannunga, scaler-a training data-la mattum fit pannunga.' } } },

  { k: 'In Python (1)', real: true, t: 'Trace the parameter counter, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<code>count_params([4, 8, 3])</code>. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the network with the layer being counted. <b>Right:</b> every variable, what it means and how it got its value.', '<code>count_params([4, 8, 3])</code>. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> network, count aagura layer-oda. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop visits each weight layer once, from layer 1 to the output. For each it reads n_in and n_out, computes (n_in + 1) × n_out and adds it to the total.',
      symbols: [['<code>sizes</code>', 'layer sizes, input first', '[4, 8, 3]'], ['<code>n_in</code>', 'number of units in the layer before', '4, then 8'], ['<code>n_out</code>', 'number of units in layer l', '8, then 3'], ['<code>p</code>', 'parameters of one layer', '40, then 27'], ['<code>total</code>', 'running total of the parameters', '0 → 40 → 67']],
      steps: [['range(1, 3) gives l = 1, 2.', R`L = \texttt{len(sizes)} - 1 = 2`], ['l = 1:', R`n_{in} = 4,\ n_{out} = 8,\ p = 5 \times 8 = 40,\ \text{total} = 40`], ['l = 2:', R`n_{in} = 8,\ n_{out} = 3,\ p = 9 \times 3 = 27,\ \text{total} = 67`], ['return:', R`67`]],
      answer: 'count_params([4, 8, 3]) returns 67; count_params([784, 256, 128, 10]) returns 235 146.',
      tg: { say: 'Loop ovvoru weight layer-ayum oru thadava, layer 1-la irundhu output varaikkum paakkum. Ovvonnukkum n_in, n_out padichu, (n_in + 1) × n_out kandupidichu total-la add pannum.',
        steps: ['range(1, 3) l = 1, 2 kudukkum.', 'l = 1:', 'l = 2:', 'return:'],
        answer: 'count_params([4, 8, 3]) 67 return pannum; count_params([784, 256, 128, 10]) 235 146.' } },
    check: { q: 'In <code>count_params</code>, what would <code>range(len(sizes))</code> instead of <code>range(1, len(sizes))</code> do?', opts: [['Nothing changes', 'Onnum maaraadhu'], ['At l = 0 it reads sizes[-1], the output size: a wrong extra term', 'l = 0-la sizes[-1] (output size) padikkum: thappaana extra term'], ['It raises an error immediately', 'Udane error varum']], ans: 1,
      why: 'sizes[0 − 1] = sizes[-1] is the last layer in Python, so (3 + 1) × 4 = 16 would be added: 83 instead of 67.', hint: 'What is sizes[-1] in Python?',
      tg: { q: '<code>count_params</code>-la <code>range(1, len(sizes))</code>-ku badhila <code>range(len(sizes))</code> pottaa enna aagum?', why: 'Python-la sizes[0 − 1] = sizes[-1] = kadaisi layer, so (3 + 1) × 4 = 16 add aagum: 67-ku badhila 83.', hint: 'Python-la sizes[-1] enna?' } } },

  { k: 'In Python (2)', t: 'scikit-learn: StandardScaler + MLPClassifier, and the shapes of coefs_', b: `
    <pre class="cb">from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline

X, y = load_breast_cancer(return_X_y=True)          # 569 tumours, 30 features, 2 classes
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
model = make_pipeline(StandardScaler(),             # fit on X_tr only, inside the pipeline
                      MLPClassifier(hidden_layer_sizes=(30,), max_iter=1000, random_state=0))
model.fit(X_tr, y_tr)
mlp = model[-1]
print([w.shape for w in mlp.coefs_])      # [(30, 30), (30, 1)]
print([b.shape for b in mlp.intercepts_]) # [(30,), (1,)]
print(mlp.out_activation_)                # logistic  (binary → 1 sigmoid unit)</pre>
    <table class="t mini"><tr><th>hidden_layer_sizes</th><th>coefs_ shapes</th><th>parameters</th><th>${L2s('train acc.', 'train acc.')}</th><th>${L2s('test acc.', 'test acc.')}</th></tr>
      <tr><td>(5,)</td><td>(30, 5), (5, 1)</td><td>161</td><td>0.987</td><td>0.965</td></tr>
      <tr><td>(30,)</td><td>(30, 30), (30, 1)</td><td>961</td><td>0.993</td><td>0.974</td></tr>
      <tr><td>(100,)</td><td>(30, 100), (100, 1)</td><td>3 201</td><td>1.000</td><td>0.956</td></tr>
      <tr><td>(30, 10)</td><td>(30, 30), (30, 10), (10, 1)</td><td>1 251</td><td>0.998</td><td>0.965</td></tr>
      <tr><td>(30,) <b>without</b> scaling</td><td>(30, 30), (30, 1)</td><td>961</td><td>0.934</td><td>0.904</td></tr></table>
    <p class="stepinfo">${L2s('Accuracies from our run (scikit-learn 1.8); your numbers may differ in the last digit. The biggest network fits the training set perfectly but does worse on the test set; without scaling the same network loses about 7 points.', 'Accuracies namma run-la irundhu (scikit-learn 1.8); unga numbers kadaisi digit-la maaralaam. Periya network training set-a perfect-aa fit pannum, aana test set-la kammi; scaling illaama adhe network kittatthatta 7 points izhakkum.')}</p>`,
    tb: `
    <pre class="cb">from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline

X, y = load_breast_cancer(return_X_y=True)          # 569 tumours, 30 features, 2 classes
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
model = make_pipeline(StandardScaler(),             # pipeline-kulla X_tr-la mattum fit
                      MLPClassifier(hidden_layer_sizes=(30,), max_iter=1000, random_state=0))
model.fit(X_tr, y_tr)
mlp = model[-1]
print([w.shape for w in mlp.coefs_])      # [(30, 30), (30, 1)]
print([b.shape for b in mlp.intercepts_]) # [(30,), (1,)]
print(mlp.out_activation_)                # logistic  (binary → 1 sigmoid unit)</pre>
    <table class="t mini"><tr><th>hidden_layer_sizes</th><th>coefs_ shapes</th><th>parameters</th><th>train acc.</th><th>test acc.</th></tr>
      <tr><td>(5,)</td><td>(30, 5), (5, 1)</td><td>161</td><td>0.987</td><td>0.965</td></tr>
      <tr><td>(30,)</td><td>(30, 30), (30, 1)</td><td>961</td><td>0.993</td><td>0.974</td></tr>
      <tr><td>(100,)</td><td>(30, 100), (100, 1)</td><td>3 201</td><td>1.000</td><td>0.956</td></tr>
      <tr><td>(30, 10)</td><td>(30, 30), (30, 10), (10, 1)</td><td>1 251</td><td>0.998</td><td>0.965</td></tr>
      <tr><td>(30,) scaling <b>illaama</b></td><td>(30, 30), (30, 1)</td><td>961</td><td>0.934</td><td>0.904</td></tr></table>
    <p class="stepinfo">Accuracies namma run-la irundhu (scikit-learn 1.8); unga numbers kadaisi digit-la maaralaam. Periya network training set-a perfect-aa fit pannum, aana test set-la kammi; scaling illaama adhe network kittatthatta 7 points izhakkum.</p>`,
    help: { say: 'scikit-learn builds the input and output layers from the data: 30 features give 30 inputs; 2 classes give 1 logistic (sigmoid) output. You only choose hidden_layer_sizes. coefs_[l] has shape (n_in, n_out).',
      symbols: [['<code>coefs_</code>', 'weight matrices of the trained model', '(30, 30), (30, 1)'], ['<code>intercepts_</code>', 'bias vectors of the trained model', '(30,), (1,)'], ['<code>hidden_layer_sizes</code>', 'layer sizes, input first', '(30,) means one hidden layer of 30']],
      steps: [['Layer 1 shape (30 inputs, 30 units):', R`30 \times 30 + 30 = 930`], ['Layer 2 shape (30, 1):', R`30 \times 1 + 1 = 31`], ['Total:', R`930 + 31 = 961 = (30+1)30 + (30+1)1`], ['(100,):', R`(30+1)100 + (100+1)1 = 3100 + 101 = 3201`]],
      answer: 'hidden_layer_sizes=(30,) gives coefs_ shapes (30, 30) and (30, 1) and 961 parameters; (100,) gives 3 201 parameters and overfits a little.',
      tg: { say: 'scikit-learn input, output layers-a data-la irundhu kattum: 30 features → 30 inputs; 2 classes → 1 logistic (sigmoid) output. Neenga hidden_layer_sizes mattum choose pannuveenga. coefs_[l] shape (n_in, n_out).',
        steps: ['Layer 1 shape (30 inputs, 30 units):', 'Layer 2 shape (30, 1):', 'Mottham:', '(100,):'],
        answer: 'hidden_layer_sizes=(30,) coefs_ shapes (30, 30), (30, 1), 961 parameters kudukkum; (100,) 3 201 parameters, konjam overfit.' } },
    check: { q: 'iris has 4 features and 3 classes. With <code>hidden_layer_sizes=(10,)</code>, what are the shapes of <code>coefs_</code>?', opts: ['[(4, 10), (10, 1)]', '[(4, 10), (10, 3)]', '[(10, 4), (3, 10)]'], ans: 1,
      why: '4 inputs → 10 hidden: (4, 10). 3 classes → 3 softmax outputs: (10, 3). scikit-learn stores (n_in, n_out).', hint: 'How many output units does a 3-class problem need?',
      tg: { q: 'iris-la 4 features, 3 classes. <code>hidden_layer_sizes=(10,)</code>-ku <code>coefs_</code> shapes enna?', why: '4 inputs → 10 hidden: (4, 10). 3 classes → 3 softmax outputs: (10, 3). scikit-learn (n_in, n_out)-aa store pannum.', hint: '3-class problem-ku evlo output units venum?' } } },
];

/* ---------- Maths lab ---------- */
const ratioZone = r => r >= 10 ? 'ok' : r >= 2 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const MATHLAB = [
  { t: 'Architecture designer', tag: 'Steps 1–5',
    intro: { word: 'Network architecture', plain: 'The architecture is the list of layer sizes plus the activations. The data fixes the first and last numbers; you choose the hidden ones. Each choice changes how many numbers the network must learn.',
      maths: `${T(R`P = \sum_{l=1}^{L}(n_{l-1}+1)\,n_l`)}. Compare with the data: ${T(R`N/P \ge 10`)} safe, ${T(R`2 \le N/P < 10`)} careful, ${T(R`N/P < 2`)} not safe.`,
      ml: 'Too many parameters for the data → the network memorises (overfits). Too few → it cannot learn the pattern (underfits).',
      eg: 'Placement: 8 inputs, 1 sigmoid output, N = 480. Hidden 8 → P = 81 (N/P = 5.9, careful). Hidden 16, 8 → P = 289 (N/P = 1.7, not safe).',
      tg: { plain: 'Architecture = layer sizes list + activations. Data first, last numbers-a fix pannum; hidden-a neenga choose pannreenga. Ovvoru choice-um network kathukka vendiya numbers ennikkai-a maatthum.',
        maths: `${T(R`P = \sum_{l=1}^{L}(n_{l-1}+1)\,n_l`)}. Data-voda compare: ${T(R`N/P \ge 10`)} safe, ${T(R`2 \le N/P < 10`)} care-aa, ${T(R`N/P < 2`)} safe illa.`,
        ml: 'Data-ku romba adhiga parameters → network nyaabagam vechukkum (overfit). Romba kammi → pattern-a kathukkaadhu (underfit).',
        eg: 'Placement: 8 inputs, 1 sigmoid output, N = 480. Hidden 8 → P = 81 (N/P = 5.9, care-aa). Hidden 16, 8 → P = 289 (N/P = 1.7, safe illa).' } },
    say: 'Pick the <b>task</b>, type the number of <b>inputs</b>, the <b>hidden sizes</b> (e.g. <code>16, 8</code>), the number of <b>classes</b> (multi-class only) and the <b>training examples N</b>. Move the slider to change the width of hidden layer 1 and watch the parameter count cross the zones.',
    say_tg: '<b>Task</b>-a choose pannunga, <b>inputs</b> ennikkai, <b>hidden sizes</b> (e.g. <code>16, 8</code>), <b>classes</b> ennikkai (multi-class-ku mattum), <b>training examples N</b> type pannunga. Hidden layer 1 width-a maatha slider-a nagatthi, parameter count zones-a thaandradha paarunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">${L2('Task', 'Task')}:</b><button data-task="reg">${L2('Regression', 'Regression')}</button><button data-task="bin">${L2('Binary', 'Binary')}</button><button data-task="multi">${L2('Multi-class', 'Multi-class')}</button></div>
        <div class="calcin"><label>${L2('Inputs n₀', 'Inputs n₀')} <input data-f="nin" type="number" min="1" value="8"></label><label>${L2('Hidden sizes', 'Hidden sizes')} <input data-f="hid" type="text" value="8"></label><label>${L2('Classes k', 'Classes k')} <input data-f="k" type="number" min="2" value="3"></label><label>N <input data-f="n" type="number" min="1" value="480"></label></div>
        <div class="net"></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('N/P ≥ 10: enough data', 'N/P ≥ 10: podhumaana data')}</span><span class="z-mid">⚠ ${L2('2 ≤ N/P < 10: careful, regularise', '2 ≤ N/P < 10: care-aa, regularise')}</span><span class="z-bad">❌ ${L2('N/P < 2: not safe, will overfit', 'N/P < 2: safe illa, overfit aagum')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Width of hidden layer 1 vs parameters (impact table)', 'Hidden layer 1 width vs parameters (impact table)')}</div><div class="imp"></div>`;
      let task = 'bin';
      const q = s => el.querySelector(s), f = k => q(`[data-f="${k}"]`);
      const pl = MK.plot(q('.plothost'), { x: [1, 128], y: [0, 100], xlabel: 'width of hidden layer 1', ylabel: 'parameters P' });
      const outOf = () => task === 'multi' ? Math.max(2, Math.round(+f('k').value || 3)) : 1;
      const actOut = () => task === 'reg' ? 'linear' : task === 'bin' ? 'sigmoid' : 'softmax';
      let sl = null;
      const go = () => {
        el.querySelectorAll('[data-task]').forEach(b => b.classList.toggle('on', b.dataset.task === task));
        const n0 = Math.max(1, Math.round(+f('nin').value || 1)), N = Math.max(1, Math.round(+f('n').value || 1)), k = outOf();
        let hid = parseSizes(f('hid').value).slice(0, 6); if (!hid.length) hid = [8];
        const sizes = [n0].concat(hid, [k]), P = countP(sizes), r = N / P, z = ratioZone(r);
        const PW = w => countP([n0, w].concat(hid.slice(1), [k]));
        const a = PW(2) - PW(1), c = PW(1) - a, wAt = lim => (lim - c) / a;
        const w10 = wAt(N / 10), w2 = wAt(N / 2), ymax = Math.max(PW(128), P) * 1.08;
        const bands = [{ x1: 1, x2: Math.max(1, Math.min(128, w10)), color: '#0f766e', label: '✅' }, { x1: Math.max(1, Math.min(128, w10)), x2: Math.max(1, Math.min(128, w2)), color: '#d97706', label: '⚠' }, { x1: Math.max(1, Math.min(128, w2)), x2: 128, color: '#c9403a', label: '❌' }].filter(b => b.x2 - b.x1 > 0.01);
        pl.draw({ y: [0, ymax], bands, fns: [{ f: w => PW(w), color: '#2e44b8', width: 3 }], hlines: [{ y: N / 10, label: 'N/10', color: '#0f766e' }, { y: N / 2, label: 'N/2', color: '#c9403a' }], points: [{ x: Math.min(128, hid[0]), y: P, label: `P = ${fmtN(P)}`, color: '#d97706' }] });
        q('.net').innerHTML = netSVG(sizes, { params: true, acts: sizes.map((_, i) => i === 0 ? 'scaled inputs' : i === sizes.length - 1 ? actOut() : 'ReLU') });
        const msg = { ok: L2(`✅ <b>Enough data.</b> N/P = ${f2(r)} ≥ 10: about ${f2(r)} examples per parameter.`, `✅ <b>Podhumaana data.</b> N/P = ${f2(r)} ≥ 10: parameter-ku kittatthatta ${f2(r)} examples.`),
          mid: L2(`⚠ <b>Careful.</b> N/P = ${f2(r)}: use early stopping or L2 (alpha), and check on a validation set.`, `⚠ <b>Care-aa.</b> N/P = ${f2(r)}: early stopping illa L2 (alpha) use panni, validation set-la check pannunga.`),
          bad: L2(`❌ <b>Not safe.</b> N/P = ${f2(r)} &lt; 2: the network can memorise the ${fmtN(N)} examples. Shrink the hidden layers or collect more data.`, `❌ <b>Safe illa.</b> N/P = ${f2(r)} &lt; 2: network ${fmtN(N)} examples-a nyaabagam vechukkum. Hidden layers-a chinnadhaakkunga illa adhiga data sekkarunga.`) };
        q('.zv').innerHTML = `<div class="zverdict z-${z}">${msg[z]}</div><p class="stepinfo">${L2(`Output layer: <b>${k} ${actOut()}</b> unit${k > 1 ? 's' : ''} (${task === 'reg' ? 'any real number' : task === 'bin' ? 'one probability' : k + ' probabilities that add to 1'}).`, `Output layer: <b>${k} ${actOut()}</b> unit${k > 1 ? 's' : ''} (${task === 'reg' ? 'endha real number-um' : task === 'bin' ? 'oru probability' : 'add panna 1 varra ' + k + ' probabilities'}).`)}</p>`;
        q('.mlwork').innerHTML = `<div class="mlbig">P = ${fmtN(P)}</div>` + layerP(sizes).map((l, i) => tex(`\\text{layer } ${i + 1}: (${l.nin}+1)\\times ${l.nout} = ${l.p}`)).join('') + tex(`N/P = ${N}/${P} = ${f2(r)}`);
        const WS = [2, 4, 8, 16, 32, 64, 128];
        q('.imp').innerHTML = `<table class="impact"><tr><th>${L2('hidden 1 width', 'hidden 1 width')}</th><th>${L2('architecture', 'architecture')}</th><th>P</th><th>N/P</th><th>zone</th></tr>${WS.map(w => { const s = [n0, w].concat(hid.slice(1), [k]), p = countP(s); return `<tr class="${w === hid[0] ? 'cur' : ''}"><td>${w}</td><td>${s.join('-')}</td><td>${fmtN(p)}</td><td>${f2(N / p)}</td><td>${ZI[ratioZone(N / p)]}</td></tr>`; }).join('')}</table>`;
      };
      sl = MK.slider(q('.sl'), { label: 'hidden layer 1 width', min: 1, max: 128, step: 1, value: 8, fmt: v => String(v), onInput: v => { const h = parseSizes(f('hid').value); h[0] = v; f('hid').value = h.join(', '); go(); } });
      el.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { task = b.dataset.task; go(); });
      ['nin', 'hid', 'k', 'n'].forEach(k => { f(k).oninput = go; });
      go();
    } },

  { t: 'Init-scheme explorer', tag: 'Weight initialisation',
    intro: { word: 'Activation spread', plain: 'Send random inputs through many layers and measure how spread out the values are in each layer (their standard deviation). Healthy: about the same size in every layer. Vanishing: it shrinks to 0. Exploding: it blows up.',
      maths: `${T(R`\operatorname{Var}(z) = n_{in}\operatorname{Var}(w)\operatorname{Var}(a)`)}. Each layer multiplies the variance by ${T(R`n_{in}\operatorname{Var}(w)`)} (times ½ for ReLU). Xavier and He make this factor about 1.`,
      ml: 'If the forward signal vanishes, so does the gradient: the first layers stop learning. If it explodes, the loss becomes NaN.',
      eg: '256 units, 5 ReLU layers: N(0, 1) → std 150 094; He → 0.81. tanh with small 0.01 → 0.0001; with Xavier → 0.32.',
      tg: { plain: 'Random inputs-a pala layers vazhiyaa anuppi, ovvoru layer-layum values evlo parandhirukku (standard deviation) nu alanga. Healthy: ella layer-layum kittatthatta ore size. Vanishing: 0-ku korayum. Exploding: vedikkum.',
        maths: `${T(R`\operatorname{Var}(z) = n_{in}\operatorname{Var}(w)\operatorname{Var}(a)`)}. Ovvoru layer-um variance-a ${T(R`n_{in}\operatorname{Var}(w)`)}-aal multiply pannum (ReLU-ku × ½). Xavier, He indha factor-a kittatthatta 1 aakkum.`,
        ml: 'Forward signal kaanaama poanaa gradient-um poagum: first layers kathukkuradha niruthum. Vedichaa loss NaN aagum.',
        eg: '256 units, 5 ReLU layers: N(0, 1) → std 150 094; He → 0.81. tanh small 0.01-oda → 0.0001; Xavier-oda → 0.32.' } },
    say: 'Choose an <b>initialisation</b> and an <b>activation</b>, then move the <b>width</b> and the number of <b>layers</b>. The graph shows log₁₀ of the activation spread per layer (a seeded simulation with 12–24 random inputs). Try ReLU + N(0, 1), then ReLU + He; tanh + small, then tanh + Xavier.',
    say_tg: '<b>Initialisation</b>, <b>activation</b> choose panni, <b>width</b>, <b>layers</b> ennikkai-a nagatthunga. Graph ovvoru layer-oda activation spread-oda log₁₀-a kaattum (12–24 random inputs-oda seeded simulation). ReLU + N(0, 1), appuram ReLU + He; tanh + small, appuram tanh + Xavier try pannunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">init:</b>${Object.keys(SCHEMES).map(s => `<button data-s="${s}">${L2(SCHEMES[s].en, SCHEMES[s].tg)}</button>`).join('')}</div><div class="chips"><b style="margin-right:6px">${L2('activation', 'activation')}:</b><button data-a="tanh">tanh</button><button data-a="relu">ReLU</button></div>
        <div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('healthy: std 0.2 – 2', 'healthy: std 0.2 – 2')}</span><span class="z-mid">⚠ ${L2('careful: 0.05 – 0.2 or 2 – 10', 'care-aa: 0.05 – 0.2 illa 2 – 10')}</span><span class="z-bad">❌ ${L2('vanishing (< 0.05), exploding (> 10) or saturated', 'vanishing (< 0.05), exploding (> 10) illa saturated')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('All five schemes with this activation, width and depth (impact table)', 'Indha activation, width, depth-oda ella 5 schemes (impact table)')}</div><div class="imp"></div>`;
      let sch = 'he', act = 'relu', n = 128, L = 5;
      const cache = {};
      const sim = (s, a) => { const key = [s, a, n, L].join('|'); if (!cache[key]) cache[key] = s === 'zeros' ? Array.from({ length: L }, () => ({ std: a === 'relu' ? 0 : 0, sat: 0 })) : spreadSim(s, a, n, L, n > 128 ? 12 : 24, 1); return cache[key]; };
      const lg = v => Math.max(-5, Math.min(5, Math.log10(Math.max(v, 1e-6))));
      const zoneOf = (res, a) => { const last = res[res.length - 1]; if (a === 'tanh' && last.sat > 0.5) return 'bad'; const s = last.std; return s < 0.05 || s > 10 ? 'bad' : s < 0.2 || s > 2 ? 'mid' : 'ok'; };
      const HB = [{ y1: -5, y2: Math.log10(0.05), color: '#c9403a', label: '❌ vanishing' }, { y1: Math.log10(0.05), y2: Math.log10(0.2), color: '#d97706' }, { y1: Math.log10(0.2), y2: Math.log10(2), color: '#0f766e', label: '✅ healthy' }, { y1: Math.log10(2), y2: 1, color: '#d97706' }, { y1: 1, y2: 5, color: '#c9403a', label: '❌ exploding' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 10.5], y: [-5, 5], xlabel: 'layer', ylabel: 'log10( std of activations )', hbands: HB });
      const go = () => {
        el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === sch));
        el.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === act));
        const res = sim(sch, act), z = zoneOf(res, act), sd = SCHEMES[sch].sd(n, n), last = res[res.length - 1];
        const pts = res.map((r, i) => ({ x: i + 1, y: lg(r.std), color: '#2e44b8' }));
        pl.draw({ hbands: HB, points: pts.concat([{ x: L, y: lg(last.std), label: `std ${MK.nice(last.std)}`, color: '#d97706', r: 8 }]), segs: pts.slice(1).map((p, i) => ({ x1: pts[i].x, y1: pts[i].y, x2: p.x, y2: p.y, color: '#2e44b8', width: 2.5 })) });
        const factor = n * sd * sd * (act === 'relu' ? 0.5 : 1);
        const V = { ok: L2(`✅ <b>Healthy.</b> After ${L} layers the spread is ${MK.nice(last.std)}: the signal (and later the gradient) reaches every layer.`, `✅ <b>Healthy.</b> ${L} layers-ku appuram spread ${MK.nice(last.std)}: signal (appuram gradient-um) ovvoru layer-kkum poagum.`),
          mid: L2(`⚠ <b>Careful.</b> Spread ${MK.nice(last.std)} after ${L} layers: it is drifting away from 1; deeper networks will get worse.`, `⚠ <b>Care-aa.</b> ${L} layers-ku appuram spread ${MK.nice(last.std)}: 1-la irundhu vilagudhu; innum aazhamaana networks-la mosamaagum.`),
          bad: sch === 'zeros' ? L2('❌ <b>All zeros: not safe.</b> Every activation is ' + (act === 'tanh' ? 'tanh(0) = 0' : 'ReLU(0) = 0') + ' and all units are identical (symmetry). Nothing can learn.', '❌ <b>Ellam zero: safe illa.</b> Ovvoru activation-um ' + (act === 'tanh' ? 'tanh(0) = 0' : 'ReLU(0) = 0') + ', ella units-um identical (symmetry). Edhuvum kathukkaadhu.')
            : act === 'tanh' && last.sat > 0.5 ? L2(`❌ <b>Saturated.</b> ${Math.round(last.sat * 100)}% of the tanh outputs are beyond ±0.99: the slope there is about 0, so gradients vanish.`, `❌ <b>Saturated.</b> tanh outputs-la ${Math.round(last.sat * 100)}% ±0.99-ku appaal: anga slope kittatthatta 0, so gradients kaanaama poagum.`)
              : last.std < 0.05 ? L2(`❌ <b>Vanishing.</b> Spread ${MK.nice(last.std)}: the last layers see almost nothing.`, `❌ <b>Vanishing.</b> Spread ${MK.nice(last.std)}: kadaisi layers kittatthatta onnum paakkaadhu.`) : L2(`❌ <b>Exploding.</b> Spread ${MK.nice(last.std)}: the numbers overflow and the loss becomes NaN.`, `❌ <b>Exploding.</b> Spread ${MK.nice(last.std)}: numbers overflow aagi loss NaN aagum.`) };
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${V[z]}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">std(L${L}) = ${MK.nice(last.std)}</div>${tex(`\\sigma_w = ${MK.nice(sd)},\\quad n_{in}\\sigma_w^2${act === 'relu' ? '\\cdot\\tfrac12' : ''} = ${MK.nice(factor)}`)}<p class="stepinfo">${L2('Per-layer factor of the variance (about): 1 is ideal.', 'Layer-ku variance factor (thorayamaa): 1 dhaan ideal.')}</p><p class="stepinfo">${res.map((r, i) => `L${i + 1}: ${MK.nice(r.std)}`).join(' · ')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>init</th><th>σ_w</th><th>std L1</th><th>std L${L}</th><th>zone</th></tr>${Object.keys(SCHEMES).map(s => { const r = sim(s, act); return `<tr class="${s === sch ? 'cur' : ''}"><td>${L2(SCHEMES[s].en, SCHEMES[s].tg)}</td><td>${MK.nice(SCHEMES[s].sd(n, n))}</td><td>${MK.nice(r[0].std)}</td><td>${MK.nice(r[r.length - 1].std)}</td><td>${ZI[zoneOf(r, act)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sch = b.dataset.s; go(); });
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { act = b.dataset.a; go(); });
      MK.slider(el.querySelector('.sl'), { label: 'width n (units per layer)', min: 16, max: 256, step: 16, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'layers', min: 3, max: 10, step: 1, value: L, fmt: v => String(v), onInput: v => { L = v; go(); } });
      go();
    } },

  { t: 'Scaling demo: z-score and min–max', tag: 'Input preprocessing',
    intro: { word: 'Feature scaling', plain: 'Put every feature on a similar scale so that no feature wins just because its numbers are bigger. CGPA (5–10) and family income (lakhs) are the classic clash.',
      maths: `${T(R`z = (x-\mu)/\sigma`)} gives mean 0, std 1. ${T(R`x' = (x - x_{\min})/(x_{\max}-x_{\min})`)} gives [0, 1]. Compare the ranges of the features before and after.`,
      ml: 'Unscaled, the weighted sum is dominated by income and gradient descent zig-zags. After StandardScaler both features count equally at the start.',
      eg: 'CGPA 6.5, 7, 8, 8.5, 9: μ = 7.8, σ = 0.927, z(9.0) = 1.294; min–max(8.0) = 0.6.',
      tg: { plain: 'Ella features-ayum ore maadhiri scale-ku kondu vaanga, periya numbers irukradhaala mattum oru feature jeyikka koodaadhu. CGPA (5–10), family income (lakhs) dhaan classic modhal.',
        maths: `${T(R`z = (x-\mu)/\sigma`)} mean 0, std 1 kudukkum. ${T(R`x' = (x - x_{\min})/(x_{\max}-x_{\min})`)} [0, 1] kudukkum. Features-oda ranges-a munnaadi, appuram compare pannunga.`,
        ml: 'Scale pannaama weighted sum-a income aakkiramikkum, gradient descent zig-zag pogum. StandardScaler-ku appuram rendu features-um start-la equal-aa count aagum.',
        eg: 'CGPA 6.5, 7, 8, 8.5, 9: μ = 7.8, σ = 0.927, z(9.0) = 1.294; min–max(8.0) = 0.6.' } },
    say: 'Type the <b>CGPA</b> and the <b>family income (₹ per year)</b> of the same students (commas or spaces), choose <b>no scaling</b>, <b>min–max</b> or <b>z-score</b>. The graph puts both features on one number line; the zone compares their ranges.',
    say_tg: 'Ore students-oda <b>CGPA</b>, <b>family income (₹ per year)</b> type pannunga (commas illa spaces), <b>no scaling</b>, <b>min–max</b> illa <b>z-score</b> choose pannunga. Graph rendu features-ayum oru number line-la podum; zone avanga ranges-a compare pannum.',
    widget(el){
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">${L2('method', 'method')}:</b><button data-m="none">${L2('no scaling', 'scaling illa')}</button><button data-m="mm">min–max</button><button data-m="z">z-score</button></div>
        <div class="calcin"><label>CGPA <input data-f="a" type="text" value="6.5, 7.0, 8.0, 8.5, 9.0" style="min-width:220px"></label><label>${L2('income (₹)', 'income (₹)')} <input data-f="b" type="text" value="180000, 250000, 400000, 600000, 1200000" style="min-width:300px"></label></div>
        <div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ranges within 3×', 'ranges 3× kulla')}</span><span class="z-mid">⚠ ${L2('3× – 30×: careful', '3× – 30×: care-aa')}</span><span class="z-bad">❌ ${L2('more than 30×: one feature dominates', '30×-ku mela: oru feature aakkiramikkum')}</span></div></div>
        <div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The three methods side by side (impact table)', 'Moonu methods pakkathula pakkathula (impact table)')}</div><div class="imp"></div>`;
      let m = 'none';
      const q = s => el.querySelector(s), nums = k => String(q(`[data-f="${k}"]`).value || '').split(/[\s,;]+/).map(Number).filter(Number.isFinite);
      const pl = MK.plot(q('.plothost'), { x: [0, 1], y: [-0.5, 1.5], xlabel: 'value after scaling', ylabel: '' });
      const tf = (a, mm) => mm === 'mm' ? mmOf(a) : mm === 'z' ? zOf(a) : a.slice();
      const rng = a => Math.max(...a) - Math.min(...a);
      const zoneR = r => r <= 3 ? 'ok' : r <= 30 ? 'mid' : 'bad';
      const rat = (A, B) => { const ra = rng(A), rb = rng(B); return ra > 0 && rb > 0 ? Math.max(ra, rb) / Math.min(ra, rb) : 1; };
      const go = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
        let A = nums('a'), B = nums('b');
        if (A.length < 2 || B.length < 2){ q('.zv').innerHTML = `<div class="warn">${L2('Type at least two numbers in each box.', 'Ovvoru box-layum kuraindhadhu rendu numbers type pannunga.')}</div>`; q('.mlwork').innerHTML = ''; q('.imp').innerHTML = ''; return; }
        const SA = tf(A, m), SB = tf(B, m), all = SA.concat(SB), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 || 1;
        pl.draw({ x: [lo - pad, hi + pad], y: [-0.5, 1.5], points: SA.map((v, i) => ({ x: v, y: 1, color: '#2e44b8', label: i === 0 ? 'CGPA' : '' })).concat(SB.map((v, i) => ({ x: v, y: 0, color: '#c9403a', label: i === 0 ? 'income' : '' }))), hlines: [{ y: 1, color: '#2e44b8' }, { y: 0, color: '#c9403a' }] });
        const r = rat(SA, SB), z = zoneR(r);
        q('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Same scale.</b> The ranges differ by only ${f2(r)}×: both features start with equal influence.`, `✅ <b>Ore scale.</b> Ranges ${f2(r)}× dhaan vidhyaasam: rendu features-um equal influence-oda start aagum.`) : z === 'mid' ? L2(`⚠ <b>Careful.</b> One range is ${f2(r)}× the other.`, `⚠ <b>Care-aa.</b> Oru range innonnoda ${f2(r)}×.`) : L2(`❌ <b>Not safe.</b> The income range is ${fmtN(Math.round(r))}× the CGPA range: income will dominate the weighted sum and the gradient. Scale first.`, `❌ <b>Safe illa.</b> Income range CGPA range-oda ${fmtN(Math.round(r))}×: weighted sum-ayum gradient-ayum income aakkiramikkum. Modhalla scale pannunga.`)}</div>`;
        const mu = meanOf(A), sd = stdOf(A), mn = Math.min(...A), mx = Math.max(...A);
        q('.mlwork').innerHTML = `<div class="mlbig">${m === 'none' ? L2('raw values', 'raw values') : m === 'mm' ? 'min–max' : 'z-score'}</div>`
          + tex(`\\mu_{\\text{CGPA}} = ${f4(mu)},\\ \\sigma_{\\text{CGPA}} = ${f4(sd)}`)
          + (m === 'z' ? tex(`z(${A[A.length - 1]}) = \\frac{${A[A.length - 1]} - ${f4(mu)}}{${f4(sd)}} = ${f4(SA[SA.length - 1])}`) : m === 'mm' ? tex(`x'(${A[A.length - 1]}) = \\frac{${A[A.length - 1]} - ${mn}}{${mx} - ${mn}} = ${f4(SA[SA.length - 1])}`) : '')
          + `<table class="t mini"><tr><th>CGPA</th>${A.map(v => `<td>${v}</td>`).join('')}</tr><tr><th>${L2('scaled', 'scaled')}</th>${SA.map(v => `<td>${f3(v)}</td>`).join('')}</tr><tr><th>income</th>${B.map(v => `<td>${fmtN(v)}</td>`).join('')}</tr><tr><th>${L2('scaled', 'scaled')}</th>${SB.map(v => `<td>${m === 'none' ? fmtN(v) : f3(v)}</td>`).join('')}</tr></table>`;
        q('.imp').innerHTML = `<table class="impact"><tr><th>${L2('method', 'method')}</th><th>${L2('CGPA range', 'CGPA range')}</th><th>${L2('income range', 'income range')}</th><th>${L2('ratio', 'ratio')}</th><th>zone</th></tr>${['none', 'mm', 'z'].map(k => { const a = tf(A, k), b = tf(B, k), rr = rat(a, b); return `<tr class="${k === m ? 'cur' : ''}"><td>${k === 'none' ? L2('none', 'illa') : k === 'mm' ? 'min–max' : 'z-score'}</td><td>${MK.nice(rng(a))}</td><td>${MK.nice(rng(b))}</td><td>${MK.nice(rr)}</td><td>${ZI[zoneR(rr)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = b.dataset.m; go(); });
      q('[data-f="a"]').oninput = go; q('[data-f="b"]').oninput = go;
      go();
    } },

  { t: 'Batch and epoch calculator', tag: 'Batches',
    intro: { word: 'Iterations per epoch', plain: 'Training cuts the data into batches. Each batch gives one update. Small batches: many noisy updates. Big batches: few exact updates.',
      maths: `${T(R`\text{iterations/epoch} = \lceil N/B \rceil`)}, last batch ${T(R`= N - B\lfloor N/B \rfloor`)} (or B if that is 0), total updates ${T(R`= E\lceil N/B\rceil`)}.`,
      ml: 'Mini-batches of 16–256 use the hardware well and keep a little useful noise; B = 1 is very noisy, B = N gives only one update per epoch.',
      eg: 'N = 1000, B = 32: 31 full batches + one of 8 → 32 iterations per epoch; 50 epochs → 1 600 updates.',
      tg: { plain: 'Training data-va batches-aa vettum. Ovvoru batch-um oru update. Chinna batches: niraiya noisy updates. Periya batches: konjam exact updates.',
        maths: `${T(R`\text{iterations/epoch} = \lceil N/B \rceil`)}, kadaisi batch ${T(R`= N - B\lfloor N/B \rfloor`)} (adhu 0 na B), mottha updates ${T(R`= E\lceil N/B\rceil`)}.`,
        ml: '16–256 mini-batches hardware-a nalla use pannum, konjam useful noise-um vechukkum; B = 1 romba noisy, B = N epoch-ku oru update dhaan.',
        eg: 'N = 1000, B = 32: 31 full batches + 8-oda onnu → epoch-ku 32 iterations; 50 epochs → 1 600 updates.' } },
    say: 'Move <b>N</b>, the <b>batch size</b> (powers of 2) and the number of <b>epochs</b>. The graph shows the updates per epoch for every batch size (log scale); the dot is your choice.',
    say_tg: '<b>N</b>, <b>batch size</b> (2-oda powers), <b>epochs</b> ennikkai-a nagatthunga. Graph ovvoru batch size-kkum epoch-ku updates kaattum (log scale); dot unga choice.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('B = 8 … 512: mini-batch', 'B = 8 … 512: mini-batch')}</span><span class="z-mid">⚠ ${L2('B < 8 (very noisy) or B > 512 (few updates, much memory)', 'B < 8 (romba noisy) illa B > 512 (konjam updates, adhiga memory)')}</span><span class="z-bad">❌ ${L2('B larger than N: not a real choice', 'B N-a vida periyadhu: sariyaana choice illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Common batch sizes for this N (impact table)', 'Indha N-ku vazhakkamaana batch sizes (impact table)')}</div><div class="imp"></div>`;
      let N = 1000, e2 = 5, E = 50;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 12], y: [0, 5], xlabel: 'log2(batch size B)', ylabel: 'log10(updates per epoch)' });
      const zone = B => B > N ? 'bad' : B < 8 || B > 512 ? 'mid' : 'ok';
      const go = () => {
        const B = 2 ** e2, it = Math.ceil(N / B), full = Math.floor(N / B), last = N - full * B, z = zone(B);
        const ymax = Math.max(1, Math.ceil(Math.log10(N) + 0.2));
        pl.draw({ y: [0, ymax], bands: [{ x1: 0, x2: 3, color: '#d97706', label: '⚠' }, { x1: 3, x2: Math.min(9, Math.log2(N)), color: '#0f766e', label: '✅' }, { x1: Math.min(9, Math.log2(N)), x2: Math.log2(N), color: '#d97706' }, { x1: Math.log2(N), x2: 12, color: '#c9403a', label: '❌' }].filter(b => b.x2 > b.x1),
          fns: [{ f: x => Math.log10(Math.ceil(N / 2 ** x)), color: '#2e44b8', width: 3 }], points: [{ x: e2, y: Math.log10(it), label: `${it} / epoch`, color: '#d97706' }], vlines: [{ x: e2, label: `B = ${B}` }] });
        const V = { ok: L2(`✅ <b>Mini-batch.</b> ${it} updates per epoch, ${fmtN(it * E)} in ${E} epochs.`, `✅ <b>Mini-batch.</b> Epoch-ku ${it} updates, ${E} epochs-la ${fmtN(it * E)}.`),
          mid: B < 8 ? L2(`⚠ <b>Very small batch.</b> ${fmtN(it)} noisy updates per epoch; slow on real hardware.`, `⚠ <b>Romba chinna batch.</b> Epoch-ku ${fmtN(it)} noisy updates; real hardware-la slow.`) : L2(`⚠ <b>Very big batch.</b> Only ${it} update${it > 1 ? 's' : ''} per epoch and lots of memory; you may need more epochs.`, `⚠ <b>Romba periya batch.</b> Epoch-ku ${it} update${it > 1 ? 's' : ''} dhaan, adhiga memory; innum epochs venum.`),
          bad: L2(`❌ <b>B = ${B} &gt; N = ${N}.</b> The batch can never be full: this is just full-batch training with 1 update per epoch.`, `❌ <b>B = ${B} &gt; N = ${N}.</b> Batch eppovum full aagaadhu: idhu full-batch training, epoch-ku 1 update.`) };
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${V[z]}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${it} ${L2('iterations / epoch', 'iterations / epoch')}</div>${tex(`\\lceil ${N}/${B} \\rceil = \\lceil ${MK.nice(N / B)} \\rceil = ${it}`)}${tex(`${full} \\times ${B} = ${full * B},\\quad \\text{last batch} = ${last || B}`)}${tex(`\\text{updates} = ${E} \\times ${it} = ${it * E}`)}`;
        const BS = [1, 8, 32, 128, 512, N];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>B</th><th>${L2('iterations / epoch', 'iterations / epoch')}</th><th>${L2('last batch', 'kadaisi batch')}</th><th>${L2(`updates in ${E} epochs`, `${E} epochs-la updates`)}</th><th>zone</th></tr>${BS.map(b => { const i = Math.ceil(N / b), l = N - Math.floor(N / b) * b; return `<tr class="${b === B ? 'cur' : ''}"><td>${b}${b === N ? ' (= N)' : ''}</td><td>${fmtN(i)}</td><td>${l || b}</td><td>${fmtN(i * E)}</td><td>${ZI[zone(b)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'N (training examples)', min: 100, max: 60000, step: 100, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'batch size B = 2^k', min: 0, max: 12, step: 1, value: e2, fmt: v => String(2 ** v), onInput: v => { e2 = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'epochs E', min: 1, max: 200, step: 1, value: E, fmt: v => String(v), onInput: v => { E = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: count the parameters', tag: 'Exam working',
    intro: { word: 'The parameter-count method', plain: 'Every exam question on MLP size is solved the same way: write the layer sizes, then for each pair of neighbouring layers compute (inputs + 1) × units, and add.',
      maths: `${T(R`P_l = (n_{l-1}+1)\,n_l = n_{l-1}n_l + n_l`)}, ${T(R`P = \sum_l P_l`)}. Memory ≈ ${T('4P')} bytes for 32-bit floats.`,
      ml: 'Keras prints the same numbers in model.summary(); in scikit-learn they are the sizes of coefs_ and intercepts_.',
      eg: '784-256-128-10: 200 960 + 32 896 + 1 290 = 235 146 parameters ≈ 0.94 MB.',
      tg: { plain: 'MLP size pathina ella exam question-um ore maadhiri solve aagum: layer sizes ezhudhi, pakkathu pakkathu layers ovvoru pair-kkum (inputs + 1) × units kandupidichu add pannunga.',
        maths: `${T(R`P_l = (n_{l-1}+1)\,n_l = n_{l-1}n_l + n_l`)}, ${T(R`P = \sum_l P_l`)}. 32-bit floats-ku memory ≈ ${T('4P')} bytes.`,
        ml: 'Keras model.summary()-la adhe numbers print aagum; scikit-learn-la coefs_, intercepts_ sizes.',
        eg: '784-256-128-10: 200 960 + 32 896 + 1 290 = 235 146 parameters ≈ 0.94 MB.' } },
    say: 'Type the layer sizes from your question, input first (e.g. <code>784, 256, 128, 10</code>), and the number of training examples. Every step of the exam working appears below, with the zone for N/P.',
    say_tg: 'Unga question-la irukura layer sizes-a, input modhalla, type pannunga (e.g. <code>784, 256, 128, 10</code>), training examples ennikkai-um. Exam working-oda ovvoru step-um, N/P zone-oda keezha varum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>${L2('Layer sizes', 'Layer sizes')} <input data-f="s" type="text" value="784, 256, 128, 10" style="min-width:240px"></label><label>N <input data-f="n" type="number" min="1" value="60000"></label></div>
        <div class="zlegend"><span class="z-ok">✅ N/P ≥ 10</span><span class="z-mid">⚠ 2 ≤ N/P &lt; 10</span><span class="z-bad">❌ N/P &lt; 2</span></div><div class="net"></div><div class="mlwork"></div><div class="outlab">${L2('Share of each layer (impact table)', 'Ovvoru layer-oda pangu (impact table)')}</div><div class="imp"></div>`;
      const q = s => el.querySelector(s);
      const go = () => {
        const s = parseSizes(q('[data-f="s"]').value), N = Math.max(1, Math.round(+q('[data-f="n"]').value || 1)), box = q('.mlwork');
        if (s.length < 2){ box.innerHTML = `<div class="warn">${L2('Type at least two layer sizes, input first.', 'Kuraindhadhu rendu layer sizes type pannunga, input modhalla.')}</div>`; q('.imp').innerHTML = ''; q('.net').innerHTML = ''; return; }
        if (s.length > 12){ box.innerHTML = `<div class="warn">${L2('Keep it exam-sized: at most 12 layers.', 'Exam size-la vechukonga: max 12 layers.')}</div>`; q('.imp').innerHTML = ''; q('.net').innerHTML = ''; return; }
        const Ls = layerP(s), P = countP(s), W = sum(Ls.map(l => l.w)), Bs = sum(Ls.map(l => l.b)), r = N / P, z = ratioZone(r);
        q('.net').innerHTML = netSVG(s, { params: true });
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Layer sizes (input first):', 'Layer sizes (input modhalla):')}</div><div class="mh-sm">${tex(s.map((n, i) => `n_{${i}} = ${n}`).join(',\\ ') + `,\\quad L = ${s.length - 1}`)}</div></li>`;
        Ls.forEach((l, i) => { h += `<li><div class="mh-st">${L2(`Layer ${i + 1} (${l.nin} → ${l.nout}):`, `Layer ${i + 1} (${l.nin} → ${l.nout}):`)}</div><div class="mh-sm">${tex(`(${l.nin} + 1) \\times ${l.nout} = ${l.nin}\\times${l.nout} + ${l.nout} = ${l.w} + ${l.b} = ${l.p}`)}</div></li>`; });
        h += `<li><div class="mh-st">${L2('Add the layers:', 'Layers-a add pannunga:')}</div><div class="mh-sm">${tex(`P = ${Ls.map(l => l.p).join(' + ')} = ${P}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Check: weights + biases', 'Check: weights + biases')}</div><div class="mh-sm">${tex(`${W} + ${Bs} = ${P}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Memory (4 bytes each) and data ratio:', 'Memory (ovvonnum 4 bytes), data ratio:')}</div><div class="mh-sm">${tex(`4 \\times ${P} = ${4 * P} \\text{ bytes} \\approx ${MK.nice(4 * P / 1e6)} \\text{ MB},\\quad N/P = ${N}/${P} = ${f2(r)}`)}</div></li></ol>`;
        h += `<div class="mh-ans">P = ${fmtN(P)} ${L2('parameters', 'parameters')} · ${fmtN(W)} ${L2('weights', 'weights')} + ${fmtN(Bs)} ${L2('biases', 'biases')}</div><div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ N/P = ${f2(r)}: enough data for this size.`, `✅ N/P = ${f2(r)}: indha size-ku podhumaana data.`) : z === 'mid' ? L2(`⚠ N/P = ${f2(r)}: careful, use regularisation and a validation set.`, `⚠ N/P = ${f2(r)}: care-aa, regularisation, validation set use pannunga.`) : L2(`❌ N/P = ${f2(r)}: too many parameters for ${fmtN(N)} examples.`, `❌ N/P = ${f2(r)}: ${fmtN(N)} examples-ku romba adhiga parameters.`)}</div>`;
        box.innerHTML = h;
        const big = Ls.reduce((b, l, i) => l.p > Ls[b].p ? i : b, 0);
        q('.imp').innerHTML = `<table class="impact"><tr><th>layer</th><th>${L2('shape (n_in, n_out)', 'shape (n_in, n_out)')}</th><th>${L2('weights', 'weights')}</th><th>${L2('biases', 'biases')}</th><th>${L2('parameters', 'parameters')}</th><th>${L2('share', 'pangu')}</th></tr>${Ls.map((l, i) => `<tr class="${i === big ? 'cur' : ''}"><td>${i + 1}</td><td>(${l.nin}, ${l.nout})</td><td>${fmtN(l.w)}</td><td>${l.b}</td><td>${fmtN(l.p)}</td><td>${(100 * l.p / P).toFixed(1)}%</td></tr>`).join('')}</table>`;
      };
      q('[data-f="s"]').oninput = go; q('[data-f="n"]').oninput = go;
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const PY_PLACE_DATA = `rng = np.random.default_rng(7)
N = 600
cgpa = rng.uniform(5.5, 9.8, N).round(2)
aptitude = rng.integers(30, 101, N)
intern = rng.integers(0, 4, N)
backlogs = rng.integers(0, 5, N)
certs = rng.integers(0, 6, N)
dept = rng.choice(["CSE", "ECE", "MECH"], N)
score = (1.2 * (cgpa - 7.5) + 0.05 * (aptitude - 65) + 0.6 * intern
         - 0.8 * backlogs + 0.2 * certs
         + np.where(dept == "CSE", 0.5, np.where(dept == "ECE", 0.0, -0.5)))
placed = (rng.random(N) < 1 / (1 + np.exp(-score))).astype(int)`;
const EXAMPLES = [
  { t: 'Count the parameters of any MLP', kind: 'Data typed by the user', input: '8 16 8 1\n480',
    say: 'Type the layer sizes (input first) and the number of training examples. The loop visits each weight layer, prints <b>(n_in + 1) × n_out</b> split into weights and biases, adds them up and compares the total with N. Press <b>Trace step by step</b> to watch <code>total</code> grow.',
    say_tg: 'Layer sizes (input modhalla), training examples ennikkai type pannunga. Loop ovvoru weight layer-ayum paarthu, <b>(n_in + 1) × n_out</b>-a weights, biases-aa pirichu print panni, add panni, total-a N-oda compare pannum. <code>total</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    code: `sizes = [int(t) for t in input("Layer sizes (input first): ").split()]
N = int(input("Training examples N: "))
total = 0
for l in range(1, len(sizes)):
    n_in = sizes[l - 1]
    n_out = sizes[l]
    p = (n_in + 1) * n_out
    total = total + p
    print(f"layer {l}: ({n_in} + 1) x {n_out} = {n_in * n_out} weights + {n_out} biases = {p}")
print("total parameters =", total)
print("N / P =", round(N / total, 2))`,
    vars: [['sizes', 'layer sizes, input first', 'typed by the user, split and turned into ints', '[8, 16, 8, 1]'], ['N', 'number of training examples', 'typed by the user', '480'], ['l', 'index of the weight layer', '<code>range(1, len(sizes))</code>', '1, 2, 3'], ['n_in, n_out', 'units before and in layer l', '<code>sizes[l - 1]</code>, <code>sizes[l]</code>', '8→16, 16→8, 8→1'], ['p', 'parameters of one layer', '<code>(n_in + 1) * n_out</code>', '144, 136, 9'], ['total', 'running total of the parameters', '<code>total + p</code>', '289']],
    vars_tg: [['layer sizes, input modhalla', 'user type pannadhu, split panni int-aa maatthinadhu'], ['training examples ennikkai', 'user type pannadhu'], ['weight layer index', '<code>range(1, len(sizes))</code>'], ['layer l-ku munnaadi, layer l-la units', '<code>sizes[l - 1]</code>, <code>sizes[l]</code>'], ['oru layer-oda parameters', '<code>(n_in + 1) * n_out</code>'], ['parameters running total', '<code>total + p</code>']],
    help: { problem: 'Count the weights, biases and total parameters of the 8-16-8-1 network and compare with N = 480 training students.',
      formulas: [[R`P = \sum_{l=1}^{L} (n_{l-1}+1)\,n_l`, 'Weights (n_{l−1} n_l) plus one bias per unit (n_l), added over all layers.']],
      symbols: [['sizes', 'layer sizes, input first', '[8, 16, 8, 1]'], ['p', 'parameters of one layer', '144, 136, 9'], ['total', 'total number of parameters', '289']],
      steps: [['Layer 1:', R`(8+1)\times 16 = 128 + 16 = 144`], ['Layer 2:', R`(16+1)\times 8 = 128 + 8 = 136`], ['Layer 3:', R`(8+1)\times 1 = 8 + 1 = 9`], ['Total and ratio:', R`P = 289,\quad N/P = 480/289 = 1.66`]],
      answer: '289 parameters; N / P = 1.66 (too few examples per parameter).',
      tg: { problem: '8-16-8-1 network-oda weights, biases, mottha parameters ennunga; N = 480 training students-oda compare pannunga.',
        steps: ['Layer 1:', 'Layer 2:', 'Layer 3:', 'Total, ratio:'],
        answer: '289 parameters; N / P = 1.66 (parameter-ku romba kammi examples).' } } },

  { t: 'The zero-init symmetry problem, in NumPy', kind: 'Library: numpy',
    say: 'A 2-2-1 network (sigmoid units) is trained for 3 steps on one example x = (1, 2), y = 1 with plain gradient descent. We run it twice: starting from <b>all zeros</b> and from <b>random</b> weights. Look at the two rows of <code>W1</code> (one row per hidden unit).',
    say_tg: '2-2-1 network (sigmoid units) oru example x = (1, 2), y = 1 mela plain gradient descent-oda 3 steps train aagudhu. Rendu thadava run pannrom: <b>ellam zero</b>-la irundhu, <b>random</b> weights-la irundhu. <code>W1</code>-oda rendu rows-a paarunga (hidden unit-ku oru row).',
    code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def train(W1, b1, W2, b2, steps=3, lr=0.5):
    x = np.array([1.0, 2.0])
    y = 1.0
    for s in range(steps + 1):
        h = sigmoid(W1 @ x + b1)            # hidden activations
        y_hat = sigmoid(W2 @ h + b2)        # output
        print("step", s, "W1 rows:", np.round(W1, 4).tolist(), "h:", np.round(h, 4).tolist())
        d2 = (y_hat - y) * y_hat * (1 - y_hat)     # output error signal
        d1 = W2 * d2 * h * (1 - h)                 # hidden error signals
        W2 = W2 - lr * d2 * h
        b2 = b2 - lr * d2
        W1 = W1 - lr * np.outer(d1, x)
        b1 = b1 - lr * d1
    return W1

print("All zeros:")
W1 = train(np.zeros((2, 2)), np.zeros(2), np.zeros(2), 0.0)
print("rows equal?", np.allclose(W1[0], W1[1]))
print("Random start:")
W1 = train(np.array([[0.1, -0.2], [0.4, 0.3]]), np.zeros(2), np.array([0.5, -0.3]), 0.0)
print("rows equal?", np.allclose(W1[0], W1[1]))`,
    vars: [['W1', 'hidden weights, one row per hidden unit', 'zeros or the random start', '[[0,0],[0,0]] → rows stay equal'], ['h', 'activations of the 2 hidden units', '<code>sigmoid(W1 @ x + b1)</code>', '[0.5, 0.5] from zeros'], ['d2', 'error signal of the output unit', '<code>(y_hat − y) y_hat (1 − y_hat)</code>', '−0.125 at step 0'], ['d1', 'error signals of the hidden units', '<code>W2 * d2 * h * (1 − h)</code>', 'equal for both (0 at step 0)'], ['np.allclose', 'are the two rows equal?', 'compares W1[0] and W1[1]', 'True (zeros), False (random)']],
    vars_tg: [['hidden weights, hidden unit-ku oru row', 'zeros illa random start'], ['2 hidden units-oda activations', '<code>sigmoid(W1 @ x + b1)</code>'], ['output unit-oda error signal', '<code>(y_hat − y) y_hat (1 − y_hat)</code>'], ['hidden units-oda error signals', '<code>W2 * d2 * h * (1 − h)</code>'], ['rendu rows-um equal-aa?', 'W1[0], W1[1]-a compare pannum']],
    help: { problem: 'Show that two hidden units that start with equal (zero) weights stay equal under gradient descent, and that random starting weights do not.',
      formulas: [[R`\delta_j = w^{(2)}_j\,\delta_o\,h_j(1-h_j)`, 'error signal of a unit (from backpropagation)']],
      symbols: [['W1', 'weight matrix of layer l', '2 × 2'], ['h', 'activation of hidden unit j', '0.5, 0.5'], ['d1', 'error signal of a unit (from backpropagation)', 'equal for both units']],
      steps: [['Step 0 from zeros:', R`h = (0.5, 0.5),\ \hat y = 0.5,\ \delta_o = -0.125`], ['W2 = 0 so the hidden signals are 0; only W2 moves:', R`W2 = (0.0312, 0.0312)`], ['Step 2: W1 moves, both rows the same:', R`(0.0005, 0.0009) \text{ and } (0.0005, 0.0009)`], ['Step 3: still equal:', R`h = (0.502, 0.502)`], ['Random start, step 3:', R`h = (0.4593, 0.7203)`]],
      answer: 'All zeros: rows equal? True. Random start: rows equal? False.',
      tg: { problem: 'Equal (zero) weights-oda start aagura rendu hidden units gradient descent-la equal-aave irukkum, random starting weights-la illa nu kaattunga.',
        steps: ['Zero-la step 0:', 'W2 = 0 adhanaala hidden signals 0; W2 mattum nagarum:', 'Step 2: W1 nagarum, rendu rows-um same:', 'Step 3: innum equal:', 'Random start, step 3:'],
        answer: 'All zeros: rows equal? True. Random start: rows equal? False.' } } },

  { t: 'Init schemes: the spread of activations through 5 layers', kind: 'Library: numpy + matplotlib',
    say: '500 random inputs go through 5 layers of 256 units. For each scheme we record the standard deviation of the activations of every layer, for tanh and for ReLU, and plot them on a log scale. Press <b>Run</b> (about a second).',
    say_tg: '500 random inputs 256 units-oda 5 layers vazhiyaa poagum. Ovvoru scheme-kkum ovvoru layer activations-oda standard deviation-a tanh-kkum ReLU-kkum record panni, log scale-la plot pannrom. <b>Run</b> press pannunga (oru second).',
    code: `import numpy as np
import matplotlib.pyplot as plt

n = 256
X = np.random.default_rng(0).standard_normal((500, n))
schemes = {"small 0.01": lambda n_in, n_out: 0.01,
           "N(0,1)": lambda n_in, n_out: 1.0,
           "Xavier": lambda n_in, n_out: np.sqrt(2 / (n_in + n_out)),
           "He": lambda n_in, n_out: np.sqrt(2 / n_in)}
acts = {"tanh": np.tanh, "relu": lambda z: np.maximum(0, z)}

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
for ax, (act_name, act) in zip(axes, acts.items()):
    print(act_name)
    for name, sd in schemes.items():
        rng = np.random.default_rng(1)
        a = X
        stds = []
        for layer in range(5):
            W = rng.normal(0, sd(n, n), (n, n))
            a = act(a @ W)
            stds.append(a.std())
        print("  ", name.ljust(10), " ".join(f"{s:.4f}" for s in stds))
        ax.plot(range(1, 6), stds, marker="o", label=name)
    ax.set_yscale("log")
    ax.set_title(act_name)
    ax.set_xlabel("layer")
    ax.set_ylabel("std of activations")
    ax.legend()
plt.tight_layout()
plt.show()`,
    vars: [['X', '500 random inputs with 256 features', '<code>standard_normal((500, n))</code>', 'std 1'], ['sd(n, n)', 'standard deviation of the weights for one scheme', 'Xavier √(2/512) = 0.0625, He √(2/256) = 0.0884', ''], ['W', 'weight matrix of one layer (256 × 256)', '<code>rng.normal(0, sd, (n, n))</code>', 'new for every layer'], ['a', 'activations after this layer', '<code>act(a @ W)</code>', 'shape (500, 256)'], ['stds', 'std of the activations, layer by layer', '<code>a.std()</code>', 'He + ReLU: 0.82, 0.84, 0.85, 0.79, 0.81']],
    vars_tg: [['256 features-oda 500 random inputs', '<code>standard_normal((500, n))</code>'], ['oru scheme-kku weights standard deviation', 'Xavier √(2/512) = 0.0625, He √(2/256) = 0.0884'], ['oru layer-oda weight matrix (256 × 256)', '<code>rng.normal(0, sd, (n, n))</code>'], ['indha layer-ku appuram activations', '<code>act(a @ W)</code>'], ['layer layer-aa activations std', '<code>a.std()</code>']],
    help: { problem: 'Compare small random, N(0, 1), Xavier and He initialisation by the spread of the activations through 5 layers of 256 tanh or ReLU units.',
      formulas: [[R`\operatorname{Var}(w) = \frac{2}{n_{in}+n_{out}}`, 'Keeps the variance of the signal the same forward and backward (tanh, sigmoid).'], [R`\operatorname{Var}(w) = \frac{2}{n_{in}}`, 'ReLU zeroes half of its inputs, so the variance is doubled to make up for it (ReLU).']],
      symbols: [['n', 'inputs into one unit (fan-in)', '256'], ['stds', 'standard deviation of the activations in a layer', 'one number per layer']],
      steps: [['tanh, small 0.01: each layer multiplies the spread by about 0.16:', R`0.156,\ 0.025,\ 0.004,\ 0.0006,\ 0.0001`], ['tanh, N(0, 1): every unit saturates at ±1:', R`0.974 \text{ in every layer}`], ['tanh, Xavier: slowly shrinking but alive:', R`0.626 \to 0.319`], ['ReLU, N(0, 1): multiplied by about 11 per layer:', R`9.3 \to 150\,094`], ['ReLU, He: steady:', R`0.82,\ 0.84,\ 0.85,\ 0.79,\ 0.81`]],
      answer: 'Xavier keeps tanh alive (0.32 after 5 layers); He keeps ReLU steady (≈ 0.8); small weights vanish; N(0, 1) saturates tanh and explodes ReLU.',
      tg: { problem: 'Small random, N(0, 1), Xavier, He initialisation-a 256 tanh illa ReLU units-oda 5 layers-la activations spread vechu compare pannunga.',
        steps: ['tanh, small 0.01: ovvoru layer-um spread-a kittatthatta 0.16-aal multiply pannum:', 'tanh, N(0, 1): ovvoru unit-um ±1-la saturate:', 'tanh, Xavier: mella korayudhu aana uyiroda irukku:', 'ReLU, N(0, 1): layer-ku kittatthatta 11 madangu:', 'ReLU, He: steady:'],
        answer: 'Xavier tanh-a uyiroda vechukkum (5 layers-ku appuram 0.32); He ReLU-a steady-aa vechukkum (≈ 0.8); chinna weights kaanaama poagum; N(0, 1) tanh-a saturate, ReLU-a vedikka vekkum.' } } },

  { t: 'StandardScaler + MLPClassifier on breast cancer data', kind: 'Library: scikit-learn',
    say: '569 tumours with 30 measurements each: malignant or benign. A <b>pipeline</b> standardises the features (fitted on the training part only) and trains an MLP. We try four hidden_layer_sizes, print the <b>shapes of coefs_</b>, the parameter count and the accuracy, and then train once <b>without</b> scaling. Press <b>Run</b> (10–30 s in the browser).',
    say_tg: '569 tumours, ovvonnukkum 30 measurements: malignant illa benign. Oru <b>pipeline</b> features-a standardise panni (training part-la mattum fit) MLP-a train pannum. Naalu hidden_layer_sizes try panni, <b>coefs_ shapes</b>, parameter count, accuracy print panni, appuram scaling <b>illaama</b> oru thadava train pannrom. <b>Run</b> press pannunga (browser-la 10–30 s).',
    code: `import warnings
warnings.filterwarnings("ignore")
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
print("train", X_tr.shape, "test", X_te.shape)

for hidden in [(5,), (30,), (100,), (30, 10)]:
    model = make_pipeline(StandardScaler(),
                          MLPClassifier(hidden_layer_sizes=hidden, max_iter=1000, random_state=0))
    model.fit(X_tr, y_tr)
    mlp = model[-1]
    shapes = [w.shape for w in mlp.coefs_]
    n_params = sum(w.size for w in mlp.coefs_) + sum(b.size for b in mlp.intercepts_)
    print(hidden, shapes, "params", n_params,
          "train", round(model.score(X_tr, y_tr), 3), "test", round(model.score(X_te, y_te), 3))

raw = MLPClassifier(hidden_layer_sizes=(30,), max_iter=1000, random_state=0).fit(X_tr, y_tr)
print("(30,) without scaling: train", round(raw.score(X_tr, y_tr), 3), "test", round(raw.score(X_te, y_te), 3))
print("output activation:", mlp.out_activation_)`,
    vars: [['X_tr, X_te', 'training and test features', '<code>train_test_split</code>, 80 / 20', '(455, 30), (114, 30)'], ['model', 'StandardScaler followed by MLPClassifier', '<code>make_pipeline(...)</code>', 'the scaler is fitted on X_tr only'], ['mlp.coefs_', 'weight matrices of the trained model', '<code>model[-1].coefs_</code>', '(30, 30), (30, 1) for (30,)'], ['n_params', 'total number of parameters', 'sizes of coefs_ + intercepts_', '161, 961, 3201, 1251'], ['raw', 'the same MLP without scaling', '<code>MLPClassifier(...).fit(X_tr, y_tr)</code>', 'test about 0.90']],
    vars_tg: [['training, test features', '<code>train_test_split</code>, 80 / 20'], ['StandardScaler appuram MLPClassifier', '<code>make_pipeline(...)</code>'], ['train aana model-oda weight matrices', '<code>model[-1].coefs_</code>'], ['mottha parameters ennikkai', 'coefs_ + intercepts_ sizes'], ['scaling illaama adhe MLP', '<code>MLPClassifier(...).fit(X_tr, y_tr)</code>']],
    help: { problem: 'Train MLPs of different sizes on standardised breast-cancer data, check that the parameter counts match the formula, and see the effect of scaling.',
      formulas: [[R`P = \sum_{l} (n_{l-1}+1)\,n_l`, 'Weights (n_{l−1} n_l) plus one bias per unit (n_l), added over all layers.'], [R`z = \frac{x-\mu}{\sigma}`, 'Every feature gets mean 0 and standard deviation 1 (fit on the training set only).']],
      symbols: [['coefs_', 'weight matrices of the trained model', '(30, 30), (30, 1)'], ['intercepts_', 'bias vectors of the trained model', '(30,), (1,)']],
      steps: [['(5,):', R`(30+1)5 + (5+1)1 = 155 + 6 = 161`], ['(30,):', R`(30+1)30 + (30+1)1 = 930 + 31 = 961`], ['(100,):', R`3100 + 101 = 3201`], ['(30, 10):', R`930 + (30+1)10 + (10+1)1 = 930 + 310 + 11 = 1251`], ['Scaling: same (30,) network, raw features:', R`\text{test } 0.974 \to 0.904`]],
      answer: 'Parameter counts 161, 961, 3201, 1251 match the formula. (100,) reaches train 1.000 but test only about 0.956; without scaling (30,) drops to about 0.90 on the test set.',
      tg: { problem: 'Standardise aana breast-cancer data-la vera vera size MLPs train panni, parameter counts formula-oda match aagudhaa nu check panni, scaling-oda effect paarunga.',
        steps: ['(5,):', '(30,):', '(100,):', '(30, 10):', 'Scaling: adhe (30,) network, raw features:'],
        answer: 'Parameter counts 161, 961, 3201, 1251 formula-oda match. (100,) train 1.000, aana test kittatthatta 0.956 dhaan; scaling illaama (30,) test-la kittatthatta 0.90-ku irangum.' } } },

  { t: 'Real-world design: placement prediction from 6 student facts', kind: 'Real-world problem (scikit-learn)',
    say: 'The full design walk-through in code: make 600 students (a seeded simulation), <b>one-hot</b> the department, <b>standardise</b> the 5 numeric columns with the training mean and std, then compare the 8-16-8-1 "ward" with the smaller 8-8-1 network. We print the coefs_ shapes, parameter counts, N/P, iterations per epoch and accuracies. Press <b>Run</b>.',
    say_tg: 'Full design walk-through code-la: 600 students uruvaakki (seeded simulation), department-a <b>one-hot</b> panni, 5 numeric columns-a training mean, std vechu <b>standardise</b> panni, 8-16-8-1 "ward"-a chinna 8-8-1 network-oda compare pannrom. coefs_ shapes, parameter counts, N/P, epoch-ku iterations, accuracies print pannrom. <b>Run</b> press pannunga.',
    code: `import math
import warnings
warnings.filterwarnings("ignore")
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier

${PY_PLACE_DATA}

# step 1: one-hot the department, so 5 numbers + 3 columns = 8 inputs
onehot = np.column_stack([(dept == d).astype(int) for d in ["CSE", "ECE", "MECH"]])
X = np.column_stack([cgpa, aptitude, intern, backlogs, certs, onehot])
print("X shape:", X.shape, " placed:", placed.sum(), "of", N)

# step 2: split, then standardise the 5 numeric columns with the TRAINING mean and std
X_tr, X_te, y_tr, y_te = train_test_split(X, placed, test_size=0.2, random_state=0, stratify=placed)
scaler = StandardScaler().fit(X_tr[:, :5])
X_tr = np.column_stack([scaler.transform(X_tr[:, :5]), X_tr[:, 5:]])
X_te = np.column_stack([scaler.transform(X_te[:, :5]), X_te[:, 5:]])
print("training means:", scaler.mean_.round(2))

# step 3: compare two architectures (ReLU hidden, sigmoid output, batch 32)
print("iterations per epoch:", math.ceil(len(X_tr) / 32))
for hidden in [(16, 8), (8,)]:
    clf = MLPClassifier(hidden_layer_sizes=hidden, batch_size=32, alpha=1e-3,
                        max_iter=300, random_state=0).fit(X_tr, y_tr)
    P = sum(w.size for w in clf.coefs_) + sum(b.size for b in clf.intercepts_)
    print(hidden, [w.shape for w in clf.coefs_], "P =", P, "N/P =", round(len(X_tr) / P, 2),
          "train", round(clf.score(X_tr, y_tr), 3), "test", round(clf.score(X_te, y_te), 3))`,
    vars: [['onehot', 'department as three 0/1 columns', '<code>(dept == d).astype(int)</code>', 'CSE → 1 0 0'], ['X', 'the 8 input columns', '5 numbers + 3 one-hot', 'shape (600, 8)'], ['scaler', 'mean and std of the 5 numeric columns (training set)', '<code>StandardScaler().fit(X_tr[:, :5])</code>', 'CGPA mean ≈ 7.67'], ['P', 'total number of parameters', 'sizes of coefs_ + intercepts_', '289 and 81'], ['N/P', 'training examples per parameter', '<code>480 / P</code>', '1.66 and 5.93']],
    vars_tg: [['department moonu 0/1 columns-aa', '<code>(dept == d).astype(int)</code>'], ['8 input columns', '5 numbers + 3 one-hot'], ['5 numeric columns-oda mean, std (training set)', '<code>StandardScaler().fit(X_tr[:, :5])</code>'], ['mottha parameters ennikkai', 'coefs_ + intercepts_ sizes'], ['parameter-ku training examples', '<code>480 / P</code>']],
    help: { problem: 'Design and train an MLP that predicts placement from CGPA, aptitude, internships, backlogs, certifications and department, for 600 students (480 for training).',
      formulas: [[R`n_0 = 5 + 3 = 8`, 'Input units = number of features after one-hot encoding.'], [R`\lceil N/B \rceil`, 'One epoch = one full pass over the N training examples.']],
      symbols: [['X', 'the scaled value', '8 columns'], ['P', 'total number of parameters', '289 / 81'], ['N', 'number of training examples', '480']],
      steps: [['Inputs after one-hot:', R`5 + 3 = 8`], ['8-16-8-1:', R`144 + 136 + 9 = 289,\ N/P = 1.66`], ['8-8-1:', R`72 + 9 = 81,\ N/P = 5.93`], ['Iterations per epoch:', R`\lceil 480/32 \rceil = 15`], ['Compare train and test accuracy: the big network has a larger gap.', R`\text{train} - \text{test}`]],
      answer: 'X shape (600, 8); 8-16-8-1 has 289 parameters, 8-8-1 has 81; 15 iterations per epoch. In our run the bigger net scored higher on training data but not on the test set.',
      tg: { problem: 'CGPA, aptitude, internships, backlogs, certifications, department vechu placement predict panra MLP-a 600 students-ku (480 training) design panni train pannunga.',
        steps: ['One-hot-ku appuram inputs:', '8-16-8-1:', '8-8-1:', 'Epoch-ku iterations:', 'Train, test accuracy compare: periya network-ku gap adhigam.'],
        answer: 'X shape (600, 8); 8-16-8-1-la 289 parameters, 8-8-1-la 81; epoch-ku 15 iterations. Namma run-la periya net training data-la adhigam, aana test set-la illa.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `sizes = [4, 8, 3]
print(sum((a + 1) * b for a, b in zip(sizes[:-1], sizes[1:])))`, opts: ['56', '67', '83'], ans: '67',
    why: 'zip pairs (4, 8) and (8, 3): (4+1)·8 = 40 and (8+1)·3 = 27, total 67. 56 forgets the biases.',
    why_tg: 'zip (4, 8), (8, 3)-a pair pannum: (4+1)·8 = 40, (8+1)·3 = 27, mottham 67. 56 biases-a marandhadhu.' },
  { lv: 'b', code: `import math
N, B = 1000, 32
print(math.ceil(N / B), N // B, N % B)`, opts: ['32 31 8', '31 31 8', '32 32 0'], ans: '32 31 8',
    why: '1000 / 32 = 31.25: ceil gives 32 iterations, floor gives 31 full batches, and 8 examples are left for the last batch.',
    why_tg: '1000 / 32 = 31.25: ceil 32 iterations, floor 31 full batches, kadaisi batch-ku 8 examples meedhi.' },
  { lv: 'b', code: `import numpy as np
x = np.array([2.0, 4.0, 6.0])
z = (x - x.mean()) / x.std()
print(np.round(z, 2))`, opts: ['[-1.  0.  1.]', '[-1.22  0.    1.22]', '[-1.5  0.   1.5]'], ans: '[-1.22  0.    1.22]',
    why: 'Mean 4, population std √((4 + 0 + 4)/3) = √2.667 = 1.633, so z = ±2/1.633 = ±1.22. (Dividing by 2, the sample std, would give ±1.)',
    why_tg: 'Mean 4, population std √((4 + 0 + 4)/3) = √2.667 = 1.633, so z = ±2/1.633 = ±1.22. (Sample std 2-aal divide panna ±1 varum.)' },
  { lv: 'a', code: `import numpy as np
W1 = np.full((2, 2), 0.5)     # every weight starts at 0.5
x = np.array([1.0, 2.0])
print(x @ W1)`, opts: ['[1.5 1.5]', '[0.5 1. ]', '[1.  2. ]'], ans: '[1.5 1.5]',
    why: 'Each column (one hidden unit) gets 1·0.5 + 2·0.5 = 1.5. Equal weights give equal hidden values: the symmetry problem.',
    why_tg: 'Ovvoru column-um (oru hidden unit) 1·0.5 + 2·0.5 = 1.5 vaangum. Equal weights equal hidden values kudukkum: symmetry problem.' },
  { lv: 'a', code: `import warnings
warnings.filterwarnings("ignore")
from sklearn.datasets import load_iris
from sklearn.neural_network import MLPClassifier
X, y = load_iris(return_X_y=True)
clf = MLPClassifier(hidden_layer_sizes=(10,), max_iter=300, random_state=0).fit(X, y)
print([w.shape for w in clf.coefs_])`, opts: ['[(4, 10), (10, 3)]', '[(4, 10), (10, 1)]', '[(10, 4), (3, 10)]'], ans: '[(4, 10), (10, 3)]',
    why: '4 features → 10 hidden units: (4, 10). 3 classes → 3 softmax outputs: (10, 3). scikit-learn stores each matrix as (n_in, n_out).',
    why_tg: '4 features → 10 hidden units: (4, 10). 3 classes → 3 softmax outputs: (10, 3). scikit-learn ovvoru matrix-ayum (n_in, n_out)-aa store pannum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'How many parameters (weights + biases) does a <b>12-6-2</b> network have?', ans: 92, tol: 0, unit: 'parameters', hint: 'Use (n_in + 1) × n_out for each of the 2 weight layers.',
    trap: v => Math.abs(v - 84) < 1e-9 ? 'You forgot the biases: add one per unit (6 + 2).' : Math.abs(v - 78) < 1e-9 ? 'That is only the first layer. Add the output layer too.' : '',
    steps: [['Layer 1:', R`(12+1)\times 6 = 78`], ['Layer 2:', R`(6+1)\times 2 = 14`], ['Total:', R`78 + 14 = 92`]], answer: '92',
    tg: { q: '<b>12-6-2</b> network-la evlo parameters (weights + biases)?', hint: '2 weight layers-kkum (n_in + 1) × n_out use pannunga.', steps: ['Layer 1:', 'Layer 2:', 'Mottham:'], answer: '92', trap: 'Biases marandhuteenga: unit-ku onnu add pannunga (6 + 2).' } },
  { lv: 'b', q: 'A digit classifier is <b>784-256-128-10</b>. Find its total number of parameters.', ans: 235146, tol: 0, unit: 'parameters', hint: '785 × 256 + 257 × 128 + 129 × 10.',
    trap: v => Math.abs(v - 234752) < 1e-9 ? 'That counts only the weights. Add the 256 + 128 + 10 = 394 biases.' : '',
    steps: [['784 → 256:', R`785 \times 256 = 200\,960`], ['256 → 128:', R`257 \times 128 = 32\,896`], ['128 → 10:', R`129 \times 10 = 1\,290`], ['Total:', R`235\,146`]], answer: '235 146',
    tg: { q: 'Oru digit classifier <b>784-256-128-10</b>. Adhoda mottha parameters kandupidinga.', hint: '785 × 256 + 257 × 128 + 129 × 10.', steps: ['784 → 256:', '256 → 128:', '128 → 10:', 'Mottham:'], answer: '235 146', trap: 'Adhu weights mattum. 256 + 128 + 10 = 394 biases add pannunga.' } },
  { lv: 'b', q: 'N = 50 000 training images, batch size 128, 10 epochs. How many weight updates (iterations) in total?', ans: 3910, tol: 0, unit: 'updates', hint: 'Iterations per epoch = ⌈N / B⌉, then multiply by the epochs.',
    trap: v => Math.abs(v - 3900) < 1e-9 ? 'You used ⌊50000/128⌋ = 390. The last, smaller batch is also an update: ⌈390.6⌉ = 391.' : Math.abs(v - 3906.25) < 0.01 ? 'Iterations must be whole numbers: round N/B up to 391 first.' : '',
    steps: [['Divide:', R`50\,000 / 128 = 390.625`], ['Round up:', R`\lceil 390.625 \rceil = 391 \text{ per epoch}`], ['Times epochs:', R`391 \times 10 = 3910`]], answer: '3910',
    tg: { q: 'N = 50 000 training images, batch size 128, 10 epochs. Mottham evlo weight updates (iterations)?', hint: 'Epoch-ku iterations = ⌈N / B⌉, appuram epochs-aal multiply.', steps: ['Divide:', 'Round up:', 'Epochs-aal multiply:'], answer: '3910', trap: '⌊50000/128⌋ = 390 use pannuneenga. Kadaisi chinna batch-um oru update: ⌈390.6⌉ = 391.' } },
  { lv: 'a', q: 'A ReLU layer has <b>200 inputs</b>. What standard deviation does <b>He</b> initialisation use for its weights?', ans: 0.1, tol: 0.001, unit: '', hint: 'Var = 2 / n_in, std = √Var.',
    trap: v => Math.abs(v - 0.01) < 1e-6 ? '0.01 is the variance. The question asks for the standard deviation: take the square root.' : Math.abs(v - 0.0707) < 0.001 ? 'That is √(1/200) (LeCun). He uses 2/n_in.' : '',
    steps: [['Variance:', R`\operatorname{Var}(w) = 2/200 = 0.01`], ['Standard deviation:', R`\sqrt{0.01} = 0.1`]], answer: '0.1',
    tg: { q: 'Oru ReLU layer-ku <b>200 inputs</b>. <b>He</b> initialisation weights-ku endha standard deviation use pannum?', hint: 'Var = 2 / n_in, std = √Var.', steps: ['Variance:', 'Standard deviation:'], answer: '0.1', trap: '0.01 variance. Question standard deviation kekkudhu: square root edunga.' } },
  { lv: 'a', q: 'A tanh layer maps <b>300 inputs to 100 units</b>. What <b>variance</b> does Xavier / Glorot initialisation give each weight?', ans: 0.005, tol: 0.0001, unit: '', hint: 'Var = 2 / (n_in + n_out).',
    trap: v => Math.abs(v - 0.0707) < 0.001 ? 'That is the standard deviation √0.005. The question asks for the variance.' : Math.abs(v - 0.00667) < 0.0002 ? 'That is 2/300 (He). Xavier divides by n_in + n_out.' : '',
    steps: [['Add fan-in and fan-out:', R`300 + 100 = 400`], ['Variance:', R`2/400 = 0.005`]], answer: '0.005 (std 0.0707)',
    tg: { q: 'Oru tanh layer <b>300 inputs-a 100 units-ku</b> map pannudhu. Xavier / Glorot ovvoru weight-kkum endha <b>variance</b> kudukkum?', hint: 'Var = 2 / (n_in + n_out).', steps: ['Fan-in, fan-out add:', 'Variance:'], answer: '0.005 (std 0.0707)', trap: 'Adhu standard deviation √0.005. Question variance kekkudhu.' } },
  { lv: 'b', q: 'In the training set, CGPA has mean <b>7.5</b> and standard deviation <b>1.2</b>. What is the z-score of a student with CGPA <b>9.0</b>?', ans: 1.25, tol: 0.005, unit: '', hint: 'z = (x − μ) / σ.',
    trap: v => Math.abs(v - 1.5) < 1e-9 ? 'That is x − μ only. Divide by σ = 1.2.' : '',
    steps: [['Subtract the mean:', R`9.0 - 7.5 = 1.5`], ['Divide by the std:', R`1.5 / 1.2 = 1.25`]], answer: '1.25',
    tg: { q: 'Training set-la CGPA mean <b>7.5</b>, standard deviation <b>1.2</b>. CGPA <b>9.0</b> student-oda z-score enna?', hint: 'z = (x − μ) / σ.', steps: ['Mean-a kazhinga:', 'Std-aal divide:'], answer: '1.25', trap: 'Adhu x − μ mattum. σ = 1.2-aal divide pannunga.' } },
];

/* ---------- Practice C: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Parameters of the 4-8-3 iris network', q: 'An MLP for iris has 4 inputs, 8 hidden units and 3 outputs. Count its weights, biases and total parameters layer by layer.',
    steps: [{ l: 'Weights of layer 1 (4 → 8):', pre: R`4 \times 8 =`, ans: 32, hint: 'Every one of the 8 units has 4 weights.' },
      { l: 'Biases of layer 1:', pre: R`n_1 =`, ans: 8, hint: 'One bias per hidden unit.' },
      { l: 'Weights of layer 2 (8 → 3):', pre: R`8 \times 3 =`, ans: 24, hint: 'Every output unit has 8 weights.' },
      { l: 'Biases of layer 2:', pre: R`n_2 =`, ans: 3, hint: 'One bias per output unit.' },
      { l: 'Total parameters:', pre: R`P = 32 + 8 + 24 + 3 =`, ans: 67, hint: 'Add all four numbers; check with (4+1)·8 + (8+1)·3.' }],
    answer: '40 + 27 = 67 parameters (56 weights, 11 biases).',
    tg: { t: '4-8-3 iris network-oda parameters', q: 'Iris MLP-ku 4 inputs, 8 hidden units, 3 outputs. Layer layer-aa weights, biases, mottha parameters ennunga.',
      steps: ['Layer 1 weights (4 → 8):', 'Layer 1 biases:', 'Layer 2 weights (8 → 3):', 'Layer 2 biases:', 'Mottha parameters:'],
      hints: ['8 units-la ovvonnukkum 4 weights.', 'Hidden unit-ku oru bias.', 'Ovvoru output unit-kkum 8 weights.', 'Output unit-ku oru bias.', 'Naalaiyum add pannunga; (4+1)·8 + (8+1)·3-oda check pannunga.'], answer: '40 + 27 = 67 parameters (56 weights, 11 biases).' } },
  { lv: 'b', t: 'Standardise and min–max scale one feature', q: 'Five students have CGPA 6, 7, 8, 9, 10. Find the mean, the (population) standard deviation, the z-score of 10 and the min–max value of 7.',
    steps: [{ l: 'Mean:', pre: R`\mu = \tfrac{6+7+8+9+10}{5} =`, ans: 8, hint: '40 ÷ 5.' },
      { l: 'Variance (divide by N = 5):', pre: R`\tfrac{4+1+0+1+4}{5} =`, ans: 2, hint: 'Squared distances from 8: 4, 1, 0, 1, 4.' },
      { l: 'Standard deviation:', pre: R`\sigma = \sqrt{2} =`, ans: 1.4142, tol: 0.002, hint: '√2.' },
      { l: 'z-score of 10:', pre: R`z = \tfrac{10 - 8}{1.4142} =`, ans: 1.4142, tol: 0.002, hint: '2 ÷ 1.4142.' },
      { l: 'Min–max value of 7:', pre: R`\tfrac{7 - 6}{10 - 6} =`, ans: 0.25, tol: 0.001, hint: '1 ÷ 4.' }],
    answer: 'μ = 8, σ = 1.414, z(10) = 1.414, min–max(7) = 0.25.',
    tg: { t: 'Oru feature-a standardise, min–max scale pannunga', q: '5 students CGPA 6, 7, 8, 9, 10. Mean, (population) standard deviation, 10-oda z-score, 7-oda min–max value kandupidinga.',
      steps: ['Mean:', 'Variance (N = 5-aal divide):', 'Standard deviation:', '10-oda z-score:', '7-oda min–max value:'],
      hints: ['40 ÷ 5.', '8-la irundhu squared distances: 4, 1, 0, 1, 4.', '√2.', '2 ÷ 1.4142.', '1 ÷ 4.'], answer: 'μ = 8, σ = 1.414, z(10) = 1.414, min–max(7) = 0.25.' } },
  { lv: 'a', t: 'Batches, iterations and updates', q: 'N = 1000 training examples, batch size 32, trained for 25 epochs. Fill in the working.',
    steps: [{ l: 'Number of full batches:', pre: R`\lfloor 1000/32 \rfloor =`, ans: 31, hint: '1000 ÷ 32 = 31.25; drop the fraction.' },
      { l: 'Examples in the last batch:', pre: R`1000 - 31 \times 32 =`, ans: 8, hint: '1000 − 992.' },
      { l: 'Iterations per epoch:', pre: R`\lceil 1000/32 \rceil =`, ans: 32, hint: '31 full batches + 1 small one.' },
      { l: 'Total weight updates:', pre: R`25 \times 32 =`, ans: 800, hint: 'Epochs × iterations per epoch.' }],
    answer: '31 full batches + 1 batch of 8 = 32 iterations per epoch; 800 updates in 25 epochs.',
    tg: { t: 'Batches, iterations, updates', q: 'N = 1000 training examples, batch size 32, 25 epochs train. Working-a fill pannunga.',
      steps: ['Full batches ennikkai:', 'Kadaisi batch-la examples:', 'Epoch-ku iterations:', 'Mottha weight updates:'],
      hints: ['1000 ÷ 32 = 31.25; fraction-a vidunga.', '1000 − 992.', '31 full batches + 1 chinnadhu.', 'Epochs × epoch-ku iterations.'], answer: '31 full batches + 8-oda 1 batch = epoch-ku 32 iterations; 25 epochs-la 800 updates.' } },
];

/* ---------- Try it yourself ---------- */
const TRYIT = [
  { label: 'Basic', title: 'Count the parameters', story: 'The placement cell wants to know how big each proposed network is before anyone trains it.',
    task: 'Complete <code>count_params(sizes)</code>: it gets the layer sizes, input first, and returns the total number of weights and biases, ' + T(R`\sum (n_{l-1}+1)\,n_l`) + '. The checks also try other networks.',
    starter: `def count_params(sizes):
    total = 0
    # for every weight layer l = 1, 2, ...: add (n_in + 1) * n_out
    return total

print("4-8-3 has", count_params([4, 8, 3]), "parameters")`,
    sol: `def count_params(sizes):
    total = 0
    for l in range(1, len(sizes)):
        total = total + (sizes[l - 1] + 1) * sizes[l]
    return total

print("4-8-3 has", count_params([4, 8, 3]), "parameters")`, input: '',
    tests: [['4-8-3 has 67', 'count_params([4, 8, 3]) == 67'], ['10-5-1 has 61', 'count_params([10, 5, 1]) == 61'], ['784-256-128-10 has 235146', 'count_params([784, 256, 128, 10]) == 235146'], ['prints "4-8-3 has 67 parameters"', /4-8-3 has 67 parameters/]],
    hint: 'for l in range(1, len(sizes)): total = total + (sizes[l - 1] + 1) * sizes[l]',
    tg: { story: 'Yaarum train panradhukku munnaadi, ovvoru proposed network-um evlo periyadhu nu placement cell-ku theriyanum.', task: '<code>count_params(sizes)</code>-a complete pannunga: layer sizes (input modhalla) vaangi, mottha weights + biases ' + T(R`\sum (n_{l-1}+1)\,n_l`) + '-a return pannanum. Checks vera networks-um try pannum.', plan: 'total = 0 → l = 1 la irundhu len(sizes) − 1 varaikkum loop → (sizes[l − 1] + 1) * sizes[l]-a add → total return.', hint: 'for l in range(1, len(sizes)): total = total + (sizes[l - 1] + 1) * sizes[l]' } },

  { label: 'Basic', title: 'Choose the output layer', story: 'Three projects arrive: predict a salary (LPA), predict placed / not placed, and predict which of k companies a student joins.',
    task: 'Write <code>output_layer(task, k=2)</code> that returns a tuple <b>(units, activation)</b>: <code>"regression"</code> → (1, "linear"), <code>"binary"</code> → (1, "sigmoid"), <code>"multiclass"</code> → (k, "softmax").',
    starter: `def output_layer(task, k=2):
    # return (number of output units, output activation)
    return (0, "")

print(output_layer("binary"))`,
    sol: `def output_layer(task, k=2):
    if task == "regression":
        return (1, "linear")
    if task == "binary":
        return (1, "sigmoid")
    return (k, "softmax")

print(output_layer("binary"))`, input: '',
    tests: [['regression → (1, "linear")', "output_layer('regression') == (1, 'linear')"], ['binary → (1, "sigmoid")', "output_layer('binary') == (1, 'sigmoid')"], ['multiclass with k = 5 → (5, "softmax")', "output_layer('multiclass', 5) == (5, 'softmax')"], ['prints (1, \'sigmoid\')', /\(1, 'sigmoid'\)/]],
    hint: 'if task == "regression": return (1, "linear") · if task == "binary": return (1, "sigmoid") · otherwise return (k, "softmax")',
    tg: { story: 'Moonu projects varudhu: salary (LPA) predict, placed / not placed predict, k companies-la endha company-la student serruvaanga nu predict.', task: '<code>output_layer(task, k=2)</code> ezhudhunga, <b>(units, activation)</b> tuple return pannanum: <code>"regression"</code> → (1, "linear"), <code>"binary"</code> → (1, "sigmoid"), <code>"multiclass"</code> → (k, "softmax").', plan: 'task-a if-oda check panni sariyaana tuple return; multiclass-ku k units.', hint: 'if task == "regression": return (1, "linear") · if task == "binary": return (1, "sigmoid") · illaatti return (k, "softmax")' } },

  { label: 'Basic', title: 'Standardise and min–max scale by hand', story: 'Before NumPy, write the two scalers yourself so you know exactly what StandardScaler and MinMaxScaler do.',
    task: 'Write <code>standardise(xs)</code> → list of (x − mean) / std using the <b>population</b> std (divide by N), and <code>min_max(xs)</code> → list of (x − min) / (max − min). No libraries needed.',
    starter: `def standardise(xs):
    # mean, population std, then (x - mean) / std for every x
    return xs

def min_max(xs):
    # (x - min) / (max - min) for every x
    return xs

cgpa = [6, 7, 8, 9, 10]
print([round(z, 3) for z in standardise(cgpa)])
print(min_max(cgpa))`,
    sol: `def standardise(xs):
    n = len(xs)
    mean = sum(xs) / n
    std = (sum((x - mean) ** 2 for x in xs) / n) ** 0.5
    return [(x - mean) / std for x in xs]

def min_max(xs):
    lo, hi = min(xs), max(xs)
    return [(x - lo) / (hi - lo) for x in xs]

cgpa = [6, 7, 8, 9, 10]
print([round(z, 3) for z in standardise(cgpa)])
print(min_max(cgpa))`, input: '',
    tests: [['standardise([6..10]) ends with 1.414', 'abs(standardise([6, 7, 8, 9, 10])[-1] - 1.4142) < 0.001'], ['standardise of other data has mean 0', 'abs(sum(standardise([6.5, 7.0, 8.0, 8.5, 9.0]))) < 1e-9 and abs(standardise([6.5, 7.0, 8.0, 8.5, 9.0])[0] + 1.4018) < 0.001'], ['min_max([6..10])[1] is 0.25', 'abs(min_max([6, 7, 8, 9, 10])[1] - 0.25) < 1e-9'], ['min_max of other data', 'min_max([40, 70, 100]) == [0.0, 0.5, 1.0]']],
    hint: 'mean = sum(xs) / n · std = (sum((x - mean) ** 2 for x in xs) / n) ** 0.5 · lo, hi = min(xs), max(xs)',
    tg: { story: 'NumPy-ku munnaadi, rendu scalers-ayum neengale ezhudhunga; appo StandardScaler, MinMaxScaler sariyaa enna pannudhu nu theriyum.', task: '<code>standardise(xs)</code> → <b>population</b> std (N-aal divide) vechu (x − mean) / std list, <code>min_max(xs)</code> → (x − min) / (max − min) list ezhudhunga. Library vendaam.', plan: 'mean kandupidi → squared distances average-oda square root = std → ovvoru x-kkum formula; min_max-ku min, max edutthu formula.', hint: 'mean = sum(xs) / n · std = (sum((x - mean) ** 2 for x in xs) / n) ** 0.5 · lo, hi = min(xs), max(xs)' } },

  { label: 'Challenge', title: 'Batches and updates', story: 'A lab trains on N images with batch size B for E epochs and wants to know how many weight updates that is.',
    task: 'Write <code>batches(N, B)</code> → <b>(iterations per epoch, size of the last batch)</b> and <code>total_updates(N, B, E)</code>. Remember the last, smaller batch.',
    starter: `def batches(N, B):
    # iterations per epoch and the size of the last batch
    return N // B, N % B

def total_updates(N, B, E):
    return (N // B) * E

print(batches(1000, 32), total_updates(1000, 32, 50))`,
    sol: `import math

def batches(N, B):
    iters = math.ceil(N / B)
    last = N - (iters - 1) * B
    return iters, last

def total_updates(N, B, E):
    return math.ceil(N / B) * E

print(batches(1000, 32), total_updates(1000, 32, 50))`, input: '',
    tests: [['batches(1000, 32) is (32, 8)', 'batches(1000, 32) == (32, 8)'], ['batches(480, 32) is (15, 32): no smaller batch', 'batches(480, 32) == (15, 32)'], ['total_updates(50000, 128, 10) is 3910', 'total_updates(50000, 128, 10) == 3910'], ['prints (32, 8) 1600', /\(32, 8\) 1600/]],
    hint: 'iters = math.ceil(N / B) · last = N - (iters - 1) * B · total = math.ceil(N / B) * E',
    tg: { story: 'Oru lab N images-la batch size B-oda E epochs train pannudhu; adhu evlo weight updates nu theriyanum.', task: '<code>batches(N, B)</code> → <b>(epoch-ku iterations, kadaisi batch size)</b>, <code>total_updates(N, B, E)</code> ezhudhunga. Kadaisi chinna batch-a marakkaadheenga.', plan: 'math.ceil(N / B) = iterations → kadaisi batch = N − (iterations − 1) × B → total = iterations × E.', hint: 'iters = math.ceil(N / B) · last = N - (iters - 1) * B · total = math.ceil(N / B) * E' } },

  { label: 'Challenge', title: 'Xavier and He initialisation in NumPy', story: 'You are writing your own small neural-network library and need correct starting weights.',
    task: 'Complete <code>init_weights(n_in, n_out, scheme, seed=0)</code>: return an array of shape <b>(n_in, n_out)</b>. <code>"zeros"</code> → all zeros; <code>"xavier"</code> → normal with std √(2/(n_in+n_out)); <code>"he"</code> → normal with std √(2/n_in). Use <code>np.random.default_rng(seed)</code>.',
    starter: `import numpy as np

def init_weights(n_in, n_out, scheme, seed=0):
    rng = np.random.default_rng(seed)
    # choose the standard deviation from the scheme
    return np.ones((n_in, n_out))

W = init_weights(400, 300, "he")
print(W.shape, round(W.std(), 3))`,
    sol: `import numpy as np

def init_weights(n_in, n_out, scheme, seed=0):
    rng = np.random.default_rng(seed)
    if scheme == "zeros":
        return np.zeros((n_in, n_out))
    if scheme == "xavier":
        std = np.sqrt(2 / (n_in + n_out))
    else:
        std = np.sqrt(2 / n_in)
    return rng.normal(0, std, (n_in, n_out))

W = init_weights(400, 300, "he")
print(W.shape, round(W.std(), 3))`, input: '',
    tests: [['he: shape (400, 300), std ≈ 0.0707', "init_weights(400, 300, 'he').shape == (400, 300) and abs(init_weights(400, 300, 'he').std() - 0.0707) < 0.003"], ['xavier: std ≈ 0.0535', "abs(init_weights(400, 300, 'xavier').std() - 0.05345) < 0.003"], ['zeros: every weight 0', "init_weights(5, 3, 'zeros').shape == (5, 3) and not init_weights(5, 3, 'zeros').any()"], ['he on another layer (50 → 20): std ≈ 0.2', "abs(init_weights(50, 20, 'he', seed=3).std() - 0.2) < 0.03"]],
    hint: 'std = np.sqrt(2 / (n_in + n_out)) for xavier, np.sqrt(2 / n_in) for he · return rng.normal(0, std, (n_in, n_out))',
    tg: { story: 'Neenga oru chinna neural-network library ezhudhureenga; sariyaana starting weights venum.', task: '<code>init_weights(n_in, n_out, scheme, seed=0)</code>-a complete pannunga: <b>(n_in, n_out)</b> shape array return. <code>"zeros"</code> → ellam zero; <code>"xavier"</code> → std √(2/(n_in+n_out)) normal; <code>"he"</code> → std √(2/n_in) normal. <code>np.random.default_rng(seed)</code> use pannunga.', plan: 'zeros-ku udane np.zeros return → scheme-a vechu std → rng.normal(0, std, (n_in, n_out)).', hint: 'xavier-ku std = np.sqrt(2 / (n_in + n_out)), he-ku np.sqrt(2 / n_in) · return rng.normal(0, std, (n_in, n_out))' } },

  { label: 'Real-world', title: 'Design the placement network', story: 'The placement officer gives you: the number of numeric facts, the number of values of each category column, the task and the hidden sizes. You return the full architecture and its size.',
    task: 'Write <code>design(n_numeric, categories, task, hidden, k=2)</code> → <b>(sizes, P)</b>. Inputs = n_numeric + sum of the category counts (one-hot). Output = 1 for regression or binary, k for multiclass. P = total parameters.',
    table: `<table class="t mini"><tr><th>call</th><th>expected</th></tr><tr><td>design(5, [3], "binary", [8])</td><td>([8, 8, 1], 81)</td></tr><tr><td>design(5, [3], "binary", [16, 8])</td><td>([8, 16, 8, 1], 289)</td></tr><tr><td>design(4, [], "multiclass", [10], 3)</td><td>([4, 10, 3], 83)</td></tr></table>`,
    starter: `def design(n_numeric, categories, task, hidden, k=2):
    sizes = []
    # 1. inputs = numeric + one-hot columns
    # 2. outputs from the task
    # 3. count the parameters
    P = 0
    return sizes, P

print(design(5, [3], "binary", [8]))`,
    sol: `def design(n_numeric, categories, task, hidden, k=2):
    n_in = n_numeric + sum(categories)
    n_out = k if task == "multiclass" else 1
    sizes = [n_in] + list(hidden) + [n_out]
    P = 0
    for l in range(1, len(sizes)):
        P = P + (sizes[l - 1] + 1) * sizes[l]
    return sizes, P

print(design(5, [3], "binary", [8]))`, input: '',
    tests: [['placement 8-8-1 → 81', "design(5, [3], 'binary', [8]) == ([8, 8, 1], 81)"], ['the ward 8-16-8-1 → 289', "design(5, [3], 'binary', [16, 8]) == ([8, 16, 8, 1], 289)"], ['iris 4-10-3 → 83', "design(4, [], 'multiclass', [10], 3) == ([4, 10, 3], 83)"], ['two categories (4 and 3 values), regression', "design(2, [4, 3], 'regression', [6]) == ([9, 6, 1], 67)"]],
    hint: 'n_in = n_numeric + sum(categories) · n_out = k if task == "multiclass" else 1 · sizes = [n_in] + list(hidden) + [n_out]',
    tg: { story: 'Placement officer kudukkuraar: numeric facts ennikkai, ovvoru category column-oda values ennikkai, task, hidden sizes. Neenga full architecture-um adhoda size-um return pannanum.', task: '<code>design(n_numeric, categories, task, hidden, k=2)</code> → <b>(sizes, P)</b> ezhudhunga. Inputs = n_numeric + category counts sum (one-hot). Output = regression, binary-ku 1, multiclass-ku k. P = mottha parameters.', plan: 'n_in kandupidi → n_out task-la irundhu → sizes list kattu → count_params maadhiri loop-la P.', hint: 'n_in = n_numeric + sum(categories) · n_out = k if task == "multiclass" else 1 · sizes = [n_in] + list(hidden) + [n_out]' } },

  { label: 'Project', title: 'Project: design, scale and compare MLPs on iris', story: 'Put the whole topic together: a real dataset, a scaler fitted on the training data only, three architectures, parameter counts checked against the formula, and the best design chosen.',
    task: 'Using the iris data (4 features, 3 classes): split 70/30 with <code>random_state=0, stratify=y</code>; fit a <code>StandardScaler</code> on <b>X_tr only</b> and name it <code>scaler</code>; for hidden sizes (2,), (8,) and (32,) train <code>MLPClassifier(hidden_layer_sizes=h, max_iter=2000, random_state=0)</code>; store <code>results[h] = (P, test_accuracy)</code> where P is counted from <code>coefs_</code> and <code>intercepts_</code>; check P against <code>count_params</code>; print one line per model and finally <code>best: h</code> (highest test accuracy, fewer parameters on a tie).',
    starter: `import warnings
warnings.filterwarnings("ignore")
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier

def count_params(sizes):
    return 0

X, y = load_iris(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
# 1. scaler = StandardScaler fitted on X_tr only; transform X_tr and X_te
# 2. for h in [(2,), (8,), (32,)]: train, count P from coefs_ and intercepts_, store results[h]
results = {}
best = None
print("best:", best)`,
    sol: `import warnings
warnings.filterwarnings("ignore")
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier

def count_params(sizes):
    return sum((a + 1) * b for a, b in zip(sizes[:-1], sizes[1:]))

X, y = load_iris(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
scaler = StandardScaler().fit(X_tr)
X_tr_s = scaler.transform(X_tr)
X_te_s = scaler.transform(X_te)

results = {}
for h in [(2,), (8,), (32,)]:
    clf = MLPClassifier(hidden_layer_sizes=h, max_iter=2000, random_state=0).fit(X_tr_s, y_tr)
    P = sum(w.size for w in clf.coefs_) + sum(b.size for b in clf.intercepts_)
    assert P == count_params([4] + list(h) + [3])
    acc = clf.score(X_te_s, y_te)
    results[h] = (P, acc)
    print(h, [w.shape for w in clf.coefs_], "P =", P, "test accuracy =", round(acc, 3))

best = max(results, key=lambda h: (results[h][1], -results[h][0]))
print("best:", best)`, input: '',
    tests: [['count_params([4, 8, 3]) is 67', 'count_params([4, 8, 3]) == 67'], ['the scaler was fitted on X_tr only', "'scaler' in globals() and hasattr(globals()['scaler'], 'mean_') and abs(globals()['scaler'].mean_[0] - X_tr[:, 0].mean()) < 1e-9"], ['results has P = 19, 67, 259 for the three models', "isinstance(results, dict) and [results.get(h, (0, 0))[0] for h in [(2,), (8,), (32,)]] == [19, 67, 259]"], ['every test accuracy is between 0 and 1', 'isinstance(results, dict) and len(results) == 3 and all(0 <= v[1] <= 1 for v in results.values())'], ['prints the best design', /best: \(\d+,\)/]],
    hint: 'scaler = StandardScaler().fit(X_tr) · P = sum(w.size for w in clf.coefs_) + sum(b.size for b in clf.intercepts_) · best = max(results, key=lambda h: (results[h][1], -results[h][0]))',
    tg: { story: 'Full topic-a serthu podunga: oru real dataset, training data-la mattum fit aana scaler, moonu architectures, formula-oda check aana parameter counts, best design choose.', task: 'Iris data (4 features, 3 classes): <code>random_state=0, stratify=y</code>-oda 70/30 split; <b>X_tr-la mattum</b> <code>StandardScaler</code> fit panni adhukku <code>scaler</code> nu peru vechu; hidden sizes (2,), (8,), (32,)-ku <code>MLPClassifier(hidden_layer_sizes=h, max_iter=2000, random_state=0)</code> train panni; <code>coefs_</code>, <code>intercepts_</code>-la irundhu P count panni <code>results[h] = (P, test_accuracy)</code> store pannunga; P-a <code>count_params</code>-oda check pannunga; model-ku oru line, kadaisila <code>best: h</code> print (adhiga test accuracy, tie-na kammi parameters).',
      plan: 'count_params ezhudhu → scaler = StandardScaler().fit(X_tr), rendaiyum transform → moonu h-kkum loop: fit, P, assert, accuracy, results-la store, print → max(...)-la best.', hint: 'scaler = StandardScaler().fit(X_tr) · P = sum(w.size for w in clf.coefs_) + sum(b.size for b in clf.intercepts_) · best = max(results, key=lambda h: (results[h][1], -results[h][0]))' } },
];

const ALERTS = [
  { code: /np\.zeros\(\s*\(\s*n_in\s*,\s*n_out\s*\)\s*\)/, no: /scheme\s*==\s*["']zeros["']/, en: 'You start the weights with <code>np.zeros</code>. All hidden units then stay identical (the symmetry problem). Use random weights: He <code>√(2/n_in)</code> or Xavier <code>√(2/(n_in+n_out))</code>.', tg: 'Weights-a <code>np.zeros</code>-oda start pannreenga. Appo ella hidden units-um identical-aave irukkum (symmetry problem). Random weights use pannunga: He <code>√(2/n_in)</code> illa Xavier <code>√(2/(n_in+n_out))</code>.' },
  { code: /\]\s*\*\s*sizes\[\s*l\s*\]/, no: /\+\s*1\s*\)\s*\*\s*sizes/, en: 'It looks like you multiply <code>sizes[l - 1] * sizes[l]</code> without the bias. Each unit also has one bias: use <code>(sizes[l - 1] + 1) * sizes[l]</code>.', tg: 'Bias illaama <code>sizes[l - 1] * sizes[l]</code> multiply pannreenga pola. Ovvoru unit-kkum oru bias-um irukku: <code>(sizes[l - 1] + 1) * sizes[l]</code> use pannunga.' },
  { code: /fit(_transform)?\(\s*X\s*\)|fit(_transform)?\(\s*X_te/, en: 'The scaler is fitted on all the data (or on the test set). That leaks test information. Fit on <code>X_tr</code> only, then <code>transform</code> both X_tr and X_te.', tg: 'Scaler ella data-layum (illa test set-la) fit aagudhu. Adhu test information-a kasiya vidum. <code>X_tr</code>-la mattum fit panni, X_tr, X_te rendaiyum <code>transform</code> pannunga.' },
  { code: /N\s*\/\/\s*B/, no: /ceil/, en: '<code>N // B</code> drops the last, smaller batch: 1000 // 32 = 31, but there are 32 iterations. Use <code>math.ceil(N / B)</code>.', tg: '<code>N // B</code> kadaisi chinna batch-a vittudum: 1000 // 32 = 31, aana 32 iterations irukku. <code>math.ceil(N / B)</code> use pannunga.' },
  { code: /ddof\s*=\s*1|len\(\s*xs\s*\)\s*-\s*1/, en: 'You divide by N − 1 (the sample std). StandardScaler and the formula in this topic use the <b>population</b> std: divide by N.', tg: 'N − 1-aal divide pannreenga (sample std). StandardScaler-um indha topic formula-vum <b>population</b> std use pannum: N-aal divide pannunga.' },
  { code: /sqrt\(\s*2\s*\/\s*n_out\s*\)|sqrt\(\s*1\s*\/\s*n_in\s*\)/, en: 'Check the formula: He uses <code>√(2 / n_in)</code> (fan-in), Xavier uses <code>√(2 / (n_in + n_out))</code>.', tg: 'Formula-a check pannunga: He <code>√(2 / n_in)</code> (fan-in), Xavier <code>√(2 / (n_in + n_out))</code>.' },
  { err: /shapes .* not aligned|matmul: Input operand|size \d+ is different from \d+/, en: 'The matrix shapes do not fit. With row vectors (as in scikit-learn) use <code>a @ W</code> with W of shape (n_in, n_out); with column vectors use <code>W @ a</code> with W of shape (n_out, n_in).', tg: 'Matrix shapes porundhala. Row vectors-la (scikit-learn maadhiri) W shape (n_in, n_out)-oda <code>a @ W</code>; column vectors-la W shape (n_out, n_in)-oda <code>W @ a</code>.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a multi-layer perceptron (MLP).', co: 'CO5', k: 'K1',
      a: 'An MLP is a feed-forward neural network with an <b>input layer</b>, one or more <b>hidden layers</b> of non-linear units and an <b>output layer</b>. Every unit of a layer is connected to every unit of the next layer (fully connected); signals flow only forward. Each unit computes ' + T(R`a = g\left(\sum_i w_i x_i + b\right)`) + '.',
      tg: { q: 'MLP-a define pannunga.', a: 'Input layer, hidden layers (non-linear), output layer; fully connected, forward mattum; unit = g(Σ w x + b). Moonu layers-um, "fully connected"-um solli mudinga.' } },
    { q: 'How is the number of input units of an MLP decided? A dataset has 4 numeric columns and a "city" column with 5 values. Find the input size.', co: 'CO5', k: 'K3',
      a: 'Input units = number of numeric features after encoding. Each numeric column gives 1 unit; a categorical column with k values gives k one-hot units. Here ' + T('4 + 5 = 9') + ' input units.',
      tg: { q: 'Input units ennikkai epdi decide pannuvom? 4 numeric + 5 values city column: input size?', a: 'Numeric-ku 1, category-ku k (one-hot). 4 + 5 = 9.' } },
    { q: 'State the output layer (number of units and activation) for regression, binary classification and k-class classification.', co: 'CO5', k: 'K2',
      a: 'Regression: <b>1 linear</b> unit. Binary classification: <b>1 sigmoid</b> unit (gives P(class 1)). k-class classification: <b>k softmax</b> units (k probabilities that add up to 1).',
      tg: { q: 'Regression, binary, k-class-ku output layer (units, activation) sollunga.', a: '1 linear; 1 sigmoid; k softmax. Moonu-um table-aa ezhudhunga.' } },
    { q: 'Define the softmax function. Compute softmax(2.0, 1.0, 0.1).', co: 'CO5', k: 'K3',
      a: T(R`\text{softmax}(z)_j = e^{z_j} / \sum_i e^{z_i}`) + '. ' + T(R`e^{2} = 7.389,\ e^{1} = 2.718,\ e^{0.1} = 1.105`) + ', sum 11.212 → <b>(0.659, 0.242, 0.099)</b>, which add up to 1.',
      tg: { q: 'Softmax define panni softmax(2.0, 1.0, 0.1) kandupidinga.', a: 'Exponentials 7.389, 2.718, 1.105; sum 11.212; divide → 0.659, 0.242, 0.099.' } },
    { q: 'Write the formula for the number of parameters of a fully connected MLP and apply it to a 4-8-3 network.', co: 'CO5', k: 'K3',
      a: T(R`P = \sum_{l=1}^{L}(n_{l-1}+1)\,n_l`) + ' (weights plus one bias per unit). 4-8-3: ' + T(R`(4+1)8 + (8+1)3 = 40 + 27 = 67`) + '.',
      tg: { q: 'Parameter formula ezhudhi 4-8-3-ku apply pannunga.', a: 'Σ (n_{l−1} + 1) n_l; 40 + 27 = 67.' } },
    { q: 'Find the number of trainable parameters of a 784-256-128-10 network.', co: 'CO5', k: 'K3',
      a: T(R`785\times256 = 200\,960`) + ', ' + T(R`257\times128 = 32\,896`) + ', ' + T(R`129\times10 = 1\,290`) + '. Total <b>235 146</b> (234 752 weights + 394 biases).',
      tg: { q: '784-256-128-10 network-oda parameters?', a: '200 960 + 32 896 + 1 290 = 235 146.' } },
    { q: 'Why should the weights of an MLP not all be initialised to zero?', co: 'CO5', k: 'K2',
      a: 'If all weights are equal (zero or any constant), every hidden unit of a layer computes the same output, receives the same error signal and the same update, so the units stay identical forever (<b>symmetry problem</b>); the layer acts like one unit. Random initialisation breaks the symmetry. (Biases may start at 0.)',
      tg: { q: 'Weights ellam zero-la start panna koodaadhu yen?', a: 'Ore output → ore error → ore update → eppovum twins (symmetry). Random venum. Biases zero ok.' } },
    { q: 'State Xavier (Glorot) initialisation. Find the weight standard deviation for a 784 → 256 layer.', co: 'CO5', k: 'K3',
      a: T(R`w \sim \mathcal{N}\!\left(0, \tfrac{2}{n_{in}+n_{out}}\right)`) + ' (or uniform in ' + T(R`\pm\sqrt{6/(n_{in}+n_{out})}`) + '). For 784 → 256: Var = 2/1040 = 0.001923, <b>std = 0.0439</b>. Used with tanh / sigmoid.',
      tg: { q: 'Xavier initialisation sollunga; 784 → 256 layer-ku std?', a: 'Var = 2/(n_in + n_out) = 2/1040 = 0.001923; std 0.0439.' } },
    { q: 'State He initialisation and explain the factor 2.', co: 'CO5', k: 'K2',
      a: T(R`w \sim \mathcal{N}(0, 2/n_{in})`) + '. A ReLU unit outputs 0 for negative inputs, so it keeps only half of the second moment: ' + T(R`E[\text{ReLU}(z)^2] = \tfrac12\operatorname{Var}(z)`) + '. Doubling the variance (2 instead of 1) keeps the signal size the same from layer to layer.',
      tg: { q: 'He initialisation, factor 2 yen?', a: 'Var = 2/n_in; ReLU paadhiya 0 aakkum, so variance paadhi aagum; 2 adha ida-kattum.' } },
    { q: 'Define standardisation. Find the z-score of CGPA 9.0 when μ = 7.5 and σ = 1.2.', co: 'CO5', k: 'K3',
      a: 'Standardisation rescales a feature to mean 0 and standard deviation 1: ' + T(R`z = (x - \mu)/\sigma`) + ', with μ and σ from the training set. ' + T(R`z = (9.0 - 7.5)/1.2 = 1.25`) + '.',
      tg: { q: 'Standardisation define panni z-score kandupidinga.', a: 'z = (x − μ)/σ; (9.0 − 7.5)/1.2 = 1.25.' } },
    { q: 'Define min–max scaling. Scale an aptitude mark of 72 when the minimum is 40 and the maximum is 100.', co: 'CO5', k: 'K3',
      a: T(R`x' = (x - x_{\min})/(x_{\max} - x_{\min})`) + ' maps the feature into [0, 1]. ' + T(R`x' = (72 - 40)/(100 - 40) = 32/60 = 0.533`) + '.',
      tg: { q: 'Min–max scaling; 72, min 40, max 100.', a: '(72 − 40)/60 = 0.533.' } },
    { q: 'Why is one-hot encoding preferred to label encoding for categorical inputs of an MLP?', co: 'CO5', k: 'K2',
      a: 'Label encoding (CSE = 1, ECE = 2, MECH = 3) invents an order and distances between categories (MECH = 3 × CSE). One-hot encoding gives each category its own 0/1 column and its own weight, with no false order. A category with k values becomes k input units.',
      tg: { q: 'Label encoding-ku badhila one-hot yen?', a: 'Label encoding poi order, distance kudukkum; one-hot ovvoru category-kkum thani column, thani weight.' } },
    { q: 'Define batch, iteration and epoch.', co: 'CO5', k: 'K1',
      a: '<b>Batch</b>: the group of training examples used for one weight update. <b>Iteration</b>: one weight update (processing one batch). <b>Epoch</b>: one complete pass over all N training examples = ' + T(R`\lceil N/B \rceil`) + ' iterations.',
      tg: { q: 'Batch, iteration, epoch define pannunga.', a: 'Batch = update-ku examples; iteration = oru update; epoch = full data mela oru pass = ⌈N/B⌉ iterations.' } },
    { q: 'A training set has 1000 examples and the batch size is 32. How many iterations make one epoch? What is the size of the last batch?', co: 'CO5', k: 'K3',
      a: T(R`\lceil 1000/32 \rceil = \lceil 31.25 \rceil = 32`) + ' iterations per epoch: 31 full batches (992 examples) and a last batch of ' + T('1000 - 992 = 8') + ' examples.',
      tg: { q: 'N = 1000, B = 32: epoch-ku iterations, kadaisi batch?', a: '⌈31.25⌉ = 32; 31 full batches, kadaisi batch 8.' } },
    { q: 'Differentiate parameters and hyperparameters with two examples each.', co: 'CO5', k: 'K2',
      a: '<b>Parameters</b> are learned from data during training, e.g. weights and biases (81 in an 8-8-1 network). <b>Hyperparameters</b> are set before training and are not changed by it, e.g. learning rate, batch size, number of hidden layers and units, epochs.',
      tg: { q: 'Parameters, hyperparameters vidhyaasam, rendu udharanam.', a: 'Parameters = training kathukkuradhu (weights, biases). Hyperparameters = munnaadiye set (learning rate, batch size, layers).' } },
    { q: 'List any four hyperparameters of an MLP and give a typical value for each.', co: 'CO5', k: 'K1',
      a: 'Learning rate (0.001 for Adam); batch size (32); number of epochs (100–200 or early stopping); hidden layers and units (1–2 layers of 8–128 units); hidden activation (ReLU); L2 regularisation α (1e-4); initialisation (He / Xavier).',
      tg: { q: 'MLP-oda naalu hyperparameters, typical values.', a: 'Learning rate 0.001, batch 32, epochs 200, hidden (16, 8), ReLU, alpha 1e-4 — edhaavadhu naalu.' } },
    { q: 'Why is ReLU preferred over sigmoid in the hidden layers of a deep MLP?', co: 'CO5', k: 'K2',
      a: 'The slope of sigmoid is at most 0.25, so backpropagation through many layers multiplies small factors and the gradient vanishes (' + T(R`0.25^5 \approx 0.001`) + '). ReLU has slope 1 for positive inputs, so gradients pass through; it is also cheap to compute. (Drawback: dead units with always-negative input.)',
      tg: { q: 'Deep MLP hidden layers-la sigmoid-a vida ReLU yen?', a: 'Sigmoid slope ≤ 0.25 → vanishing; ReLU slope 1, cheap. Dead ReLU drawback.' } },
    { q: 'What is the vanishing gradient problem? Give a numerical illustration.', co: 'CO5', k: 'K2',
      a: 'In backpropagation the gradient reaching an early layer is a product of one derivative per layer. If each factor is small (sigmoid: at most 0.25), the product shrinks exponentially: after 5 layers at most ' + T(R`0.25^5 = 0.00098`) + ', so the first layers learn almost nothing.',
      tg: { q: 'Vanishing gradient problem enna? Number-oda kaattunga.', a: 'Layer-ku oru derivative multiply; sigmoid ≤ 0.25; 0.25⁵ = 0.00098; first layers kathukkaadhu.' } },
    { q: 'State the universal approximation theorem and one limitation.', co: 'CO5', k: 'K2',
      a: 'A feed-forward network with <b>one hidden layer</b> containing enough non-linear units can approximate any continuous function on a bounded region to any accuracy. Limitation: it does not say how many units are needed (possibly a huge number) or that training will find the right weights.',
      tg: { q: 'Universal approximation theorem, oru limitation.', a: 'Oru hidden layer, podhumaana units → endha continuous function-um. Limitation: evlo units, training kandupidikkumaa — sollaadhu.' } },
    { q: 'Why must the scaler be fitted on the training set only?', co: 'CO5', k: 'K2',
      a: 'The mean and standard deviation are learned quantities. Fitting them on all data lets information from the test set leak into training (<b>data leakage</b>), giving an over-optimistic test score. Fit on X_train, then use the same μ, σ to transform validation, test and new data.',
      tg: { q: 'Scaler-a training set-la mattum yen fit pannanum?', a: 'μ, σ learned values; ella data-la fit panna test info kasiyum (leakage). X_train-la fit, ellathaiyum transform.' } },
  ],
  partB: [
    { q: 'A placement cell wants an MLP to predict whether a student will be placed, from CGPA, aptitude score, internships, backlogs, certifications and department (CSE / ECE / MECH). 600 past records are available (80 % for training). Design the network completely: input layer, output layer, hidden layers, activations, parameter count, initialisation, preprocessing and batch settings. Justify each choice.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Input layer</b> <span class="mk">2 marks</span> 5 numeric facts + department one-hot (3 columns) = <b>8 input units</b>.</li>
        <li><b>Output layer</b> <span class="mk">2 marks</span> Binary task → <b>1 sigmoid unit</b> giving P(placed); loss: binary cross-entropy.</li>
        <li><b>Hidden layers</b> <span class="mk">3 marks</span> Rules: ${T(R`\tfrac23(8)+1 \approx 6`)}; ${T(R`N/(\alpha(n_0+n_{out})) = 480/(5\cdot 9) \approx 11`)}. First try 8-16-8-1: ${T(R`P = 144 + 136 + 9 = 289`)}, N/P = 1.66 → too big. Choose <b>8-8-1</b>: ${T(R`P = (8+1)8 + (8+1)1 = 81`)}, N/P = 5.9 (acceptable with early stopping / L2).</li>
        <li><b>Activations and initialisation</b> <span class="mk">2 marks</span> ReLU hidden units with He init ${T(R`\text{std} = \sqrt{2/8} = 0.5`)}; sigmoid output with Xavier ${T(R`\sqrt{2/9} = 0.471`)}. Never all zeros (symmetry).</li>
        <li><b>Preprocessing</b> <span class="mk">2 marks</span> Standardise the 5 numeric columns with ${T(R`z = (x-\mu)/\sigma`)} fitted on the 480 training records; one-hot department; no scaling of 0/1 columns.</li>
        <li><b>Training settings</b> <span class="mk">2 marks</span> Mini-batch B = 32 → ${T(R`\lceil 480/32\rceil = 15`)} iterations per epoch; Adam, learning rate 0.001, early stopping on a validation split; evaluate on the 120 test records.</li></ol>`,
      tg: { q: 'Placement prediction MLP-a full-aa design pannunga, ovvoru choice-kkum reason.', a: 'Plan: inputs 5 + 3 = 8 (2) → 1 sigmoid (2) → rules, 289 vs 81, N/P (3) → ReLU + He 0.5, sigmoid + Xavier 0.471 (2) → standardise train-la fit, one-hot (2) → B = 32, 15 iterations, Adam, early stopping (2).' } },
    { q: 'Derive the expression for the number of trainable parameters of a fully connected MLP. Use it to find the parameters of (i) 4-8-3, (ii) 30-50-20-1 and (iii) 784-256-128-10, and estimate the memory of (iii) in 32-bit floats.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">4 marks</span> Unit j of layer l computes ${T(R`z_j = \sum_{i=1}^{n_{l-1}} w_{ij} a_i + b_j`)}: it owns ${T('n_{l-1}')} weights and 1 bias. Layer l has ${T('n_l')} units: ${T(R`P_l = (n_{l-1}+1)n_l`)}. The input layer has no weights, so ${T(R`P = \sum_{l=1}^{L}(n_{l-1}+1)n_l`)}.</li>
        <li><b>(i) 4-8-3</b> <span class="mk">2 marks</span> ${T(R`5\cdot 8 + 9\cdot 3 = 40 + 27 = 67`)}.</li>
        <li><b>(ii) 30-50-20-1</b> <span class="mk">3 marks</span> ${T(R`31\cdot 50 + 51\cdot 20 + 21\cdot 1 = 1550 + 1020 + 21 = 2591`)}.</li>
        <li><b>(iii) 784-256-128-10</b> <span class="mk">3 marks</span> ${T(R`200\,960 + 32\,896 + 1\,290 = 235\,146`)} (234 752 weights, 394 biases).</li>
        <li><b>Memory</b> <span class="mk">1 mark</span> ${T(R`235\,146 \times 4 \text{ bytes} = 940\,584 \text{ bytes} \approx 0.94 \text{ MB}`)}.</li></ol>`,
      tg: { q: 'Parameter count formula derive panni moonu networks-ku kandupidichu, (iii)-oda memory estimate pannunga.', a: 'Plan: z_j formula → unit-ku n + 1 → layer-ku (n+1)n → sum (4) → 67 (2) → 2591 (3) → 235 146 (3) → × 4 bytes ≈ 0.94 MB (1).' } },
    { q: 'Explain weight initialisation in MLPs. Show with a 2-2-1 example why zero initialisation fails, and derive the Xavier and He initialisation rules.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Need</b> <span class="mk">2 marks</span> Starting weights decide whether units learn different features and whether signals keep a reasonable size through the layers.</li>
        <li><b>Zero init example</b> <span class="mk">4 marks</span> 2-2-1 sigmoid network, x = (1, 2), y = 1, η = 0.5, all weights 0: ${T(R`h_1 = h_2 = 0.5,\ \hat y = 0.5,\ \delta_o = (0.5-1)(0.25) = -0.125`)}. Hidden signals ${T(R`\delta_j = w_j\delta_o h_j(1-h_j) = 0`)}; W2 becomes (0.0312, 0.0312). Next step both rows of W1 become (0.0005, 0.0009): equal outputs → equal errors → equal updates, for ever (<b>symmetry</b>). Random init (e.g. W1 rows (0.1, −0.2), (0.4, 0.3)) gives different units.</li>
        <li><b>Variance argument</b> <span class="mk">3 marks</span> ${T(R`z = \sum_{i=1}^{n_{in}} w_i x_i \Rightarrow \operatorname{Var}(z) = n_{in}\operatorname{Var}(w)\operatorname{Var}(x)`)}. Keeping ${T(R`\operatorname{Var}(z) = \operatorname{Var}(x)`)} needs ${T(R`\operatorname{Var}(w) = 1/n_{in}`)}; the backward pass needs ${T(R`1/n_{out}`)}.</li>
        <li><b>Xavier</b> <span class="mk">2 marks</span> Compromise ${T(R`\operatorname{Var}(w) = 2/(n_{in}+n_{out})`)} for tanh / sigmoid; 784 → 256: std 0.0439.</li>
        <li><b>He</b> <span class="mk">2 marks</span> ReLU keeps half: ${T(R`n_{in}\operatorname{Var}(w)\cdot\tfrac12 = 1 \Rightarrow \operatorname{Var}(w) = 2/n_{in}`)}; 784 → 256: std 0.0505. Small (0.01) weights vanish; N(0, 1) weights explode (ReLU) or saturate (tanh).</li></ol>`,
      tg: { q: 'Weight initialisation explain pannunga; 2-2-1 example-la zero init fail aagradha kaatti, Xavier, He derive pannunga.', a: 'Plan: yen mukkiyam (2) → 2-2-1 numbers, symmetry (4) → Var(z) = n Var(w) Var(x) (3) → Xavier 2/(n_in + n_out) (2) → He 2/n_in, ReLU paadhi (2).' } },
    { q: 'Explain input preprocessing for MLPs: standardisation, min–max scaling and one-hot encoding. Standardise and min–max scale the CGPA values 6.5, 7.0, 8.0, 8.5, 9.0 and state the precautions.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Why scale</b> <span class="mk">2 marks</span> Features on large scales (income in lakhs) dominate the weighted sum and the gradient; training becomes slow and unstable. Scaling puts all features on one scale.</li>
        <li><b>Standardisation</b> <span class="mk">4 marks</span> ${T(R`\mu = 39/5 = 7.8`)}, squared distances 1.69 + 0.64 + 0.04 + 0.49 + 1.44 = 4.30, ${T(R`\sigma = \sqrt{4.30/5} = 0.927`)}. z = −1.402, −0.863, 0.216, 0.755, 1.294.</li>
        <li><b>Min–max</b> <span class="mk">3 marks</span> ${T(R`x' = (x - 6.5)/2.5`)}: 0, 0.2, 0.6, 0.8, 1.</li>
        <li><b>One-hot</b> <span class="mk">2 marks</span> Department (CSE, ECE, MECH) → 3 columns of 0/1; avoids the false order of label encoding; 0/1 columns are not scaled.</li>
        <li><b>Precautions</b> <span class="mk">2 marks</span> Fit μ, σ (or min, max) on the training set only and reuse them for test data (no leakage); population std (divide by N) as in StandardScaler; min–max is sensitive to outliers.</li></ol>`,
      tg: { q: 'Standardisation, min–max, one-hot explain panni CGPA values-a scale pannunga, precautions sollunga.', a: 'Plan: yen scale (2) → μ 7.8, σ 0.927, z values (4) → min–max 0 … 1 (3) → one-hot (2) → train-la fit, population std, outliers (2).' } },
    { q: 'Explain batch, mini-batch and stochastic training, and the terms epoch and iteration. (a) N = 1000, B = 32, 50 epochs; (b) N = 50 000, B = 128, 10 epochs: find the iterations per epoch, the last batch size and the total updates. Compare the three modes.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> Batch = examples per update; iteration = one update; epoch = one pass over all N examples = ${T(R`\lceil N/B\rceil`)} iterations.</li>
        <li><b>(a)</b> <span class="mk">3 marks</span> 1000/32 = 31.25 → 32 iterations (31 × 32 = 992, last batch 8); 50 × 32 = <b>1 600</b> updates.</li>
        <li><b>(b)</b> <span class="mk">3 marks</span> 50 000/128 = 390.625 → 391 iterations (390 × 128 = 49 920, last batch 80); 10 × 391 = <b>3 910</b> updates.</li>
        <li><b>Comparison</b> <span class="mk">4 marks</span> Full batch (B = N): exact gradient, 1 update per epoch, needs memory for all data. Stochastic (B = 1): N noisy updates per epoch, poor use of hardware. Mini-batch (16–256): balance of noise and speed, uses vectorised hardware; the standard choice.</li></ol>`,
      tg: { q: 'Batch, mini-batch, stochastic, epoch, iteration explain panni rendu cases-ku kandupidichu compare pannunga.', a: 'Plan: definitions (3) → 32, 8, 1600 (3) → 391, 80, 3910 (3) → moonu modes compare (4).' } },
    { q: 'How are the number of hidden layers and hidden units chosen? Explain the common rules of thumb and their limitations, the universal approximation theorem, and apply the rules to a dataset with 8 inputs, 1 output and 480 training examples.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Layers</b> <span class="mk">2 marks</span> Start with one hidden layer; add more only if the model underfits; tabular data rarely needs more than 2–3.</li>
        <li><b>Unit rules</b> <span class="mk">4 marks</span> Between output and input size (1 to 8); ${T(R`\tfrac23 n_0 + n_{out} = 6.3`)}; ${T(R`N/(\alpha(n_0+n_{out})) = 480/45 = 10.7`)} (α = 5); funnel shape, powers of 2; keep ${T(R`N/P \ge 10`)} as a rough guide.</li>
        <li><b>UAT</b> <span class="mk">2 marks</span> One hidden layer with enough units can approximate any continuous function; it gives no size and no training guarantee.</li>
        <li><b>Limitations</b> <span class="mk">2 marks</span> Rules ignore noise and the complexity of the target; they are starting points only; the final choice is by validation (Topic 48).</li>
        <li><b>Application</b> <span class="mk">3 marks</span> Try 8-8-1 (81 parameters, N/P = 5.9) and 8-16-8-1 (289, N/P = 1.66); the first is the safer choice; too few units underfit, too many overfit.</li></ol>`,
      tg: { q: 'Hidden layers, units epdi choose pannuvom? Rules, limitations, UAT, 8 inputs / 480 examples-ku apply.', a: 'Plan: layers (2) → 4 rules with numbers (4) → UAT (2) → limits (2) → 81 vs 289 (3).' } },
    { q: 'Compare sigmoid, tanh and ReLU as hidden activations. Explain the vanishing gradient problem with numbers, the dead-ReLU problem, and the choice of the output activation for different tasks with a softmax example.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Comparison table</b> <span class="mk">4 marks</span> Range (0, 1) / (−1, 1) / [0, ∞); maximum slope 0.25 / 1 / 1; saturate / saturate / no saturation for z &gt; 0; cost exp / exp / one comparison.</li>
        <li><b>Vanishing gradient</b> <span class="mk">3 marks</span> ${T(R`\sigma'(z) = \sigma(1-\sigma) \le 0.25`)}; 5 layers: ${T(R`0.25^5 = 0.00098`)}; early layers stop learning. ReLU passes 1 for active units.</li>
        <li><b>Dead ReLU</b> <span class="mk">2 marks</span> A unit whose input stays negative outputs 0 with slope 0 and never recovers; mitigated by He init, moderate learning rates, leaky ReLU.</li>
        <li><b>Output activation</b> <span class="mk">4 marks</span> Regression: linear; binary: sigmoid; k classes: softmax. Example ${T(R`z = (2.0, 1.0, 0.1) \to (0.659, 0.242, 0.099)`)}; 3 sigmoids would give 0.881, 0.731, 0.525 (sum 2.137 ≠ 1).</li></ol>`,
      tg: { q: 'Sigmoid, tanh, ReLU compare; vanishing gradient numbers-oda; dead ReLU; output activation, softmax example.', a: 'Plan: table (4) → 0.25⁵ (3) → dead ReLU (2) → linear / sigmoid / softmax + softmax numbers (4).' } },
    { q: 'Compare MLPs for regression and classification. For a student dataset with 8 input features, design (a) a network predicting the salary package and (b) a network predicting the department of the job offer (3 classes), both with one hidden layer of 8 ReLU units. Give the output layer, loss, parameter counts and scikit-learn class.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Comparison</b> <span class="mk">4 marks</span> Same hidden part; output: linear vs sigmoid / softmax; loss: MSE vs cross-entropy (Topic 44); target: number (scale it) vs class label; metric: RMSE / R² vs accuracy; MLPRegressor vs MLPClassifier.</li>
        <li><b>(a) Regression 8-8-1</b> <span class="mk">4 marks</span> 1 linear output, MSE loss, ${T(R`P = (8+1)8 + (8+1)1 = 81`)}, <code>MLPRegressor(hidden_layer_sizes=(8,))</code>; standardise the salary target too.</li>
        <li><b>(b) 3-class 8-8-3</b> <span class="mk">4 marks</span> 3 softmax outputs, categorical cross-entropy, ${T(R`P = 72 + (8+1)3 = 99`)}, <code>MLPClassifier(hidden_layer_sizes=(8,))</code> (softmax chosen automatically).</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> Only the output layer and the loss change; the 3-class network has 18 more parameters.</li></ol>`,
      tg: { q: 'Regression, classification MLPs compare; salary, 3-class department networks design.', a: 'Plan: comparison (4) → 8-8-1 linear MSE 81 (4) → 8-8-3 softmax CE 99 (4) → mudivu (1).' } },
    { q: 'What are hyperparameters? List and explain the main hyperparameters of an MLP with typical values, distinguish them from parameters, and explain how they are tuned. Relate them to the arguments of scikit-learn\'s MLPClassifier.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> Settings fixed before training that control the model and the training process; not learned from data. Parameters (weights, biases) are learned.</li>
        <li><b>List</b> <span class="mk">5 marks</span> Learning rate (0.001 Adam); batch size (32); epochs (or early stopping); number of hidden layers and units ((16, 8)); hidden activation (ReLU); initialisation (He / Xavier); regularisation α (1e-4), dropout; optimiser (SGD, momentum, Adam).</li>
        <li><b>Tuning</b> <span class="mk">3 marks</span> Split train / validation / test; try a grid or random set of values; pick the setting with the best validation score; report the test score once. Change one thing at a time when learning.</li>
        <li><b>scikit-learn</b> <span class="mk">3 marks</span> <code>hidden_layer_sizes</code>, <code>activation</code>, <code>solver</code>, <code>alpha</code>, <code>batch_size</code>, <code>learning_rate_init</code>, <code>max_iter</code>, <code>early_stopping</code> are hyperparameters; <code>coefs_</code>, <code>intercepts_</code> hold the learned parameters.</li></ol>`,
      tg: { q: 'Hyperparameters enna? List, typical values, parameters-oda vidhyaasam, tuning, scikit-learn arguments.', a: 'Plan: definition (2) → 8 hyperparameters values-oda (5) → validation tuning (3) → sklearn arguments vs coefs_ (3).' } },
    { q: 'Write a scikit-learn program that standardises the breast-cancer data and trains MLPClassifier models with hidden_layer_sizes (5,), (30,), (100,) and (30, 10). Give the shapes of coefs_ and the parameter count of each model, and interpret the results: train / test accuracies (0.987 / 0.965, 0.993 / 0.974, 1.000 / 0.956, 0.998 / 0.965) and (30,) without scaling 0.934 / 0.904.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">4 marks</span> load_breast_cancer → train_test_split(test_size=0.2, stratify=y) → <code>make_pipeline(StandardScaler(), MLPClassifier(hidden_layer_sizes=h, max_iter=1000, random_state=0))</code> → fit on X_tr → score on X_tr and X_te; count <code>sum(w.size for w in coefs_) + sum(b.size for b in intercepts_)</code>.</li>
        <li><b>Shapes and counts</b> <span class="mk">4 marks</span> (5,): (30, 5), (5, 1) → 161; (30,): (30, 30), (30, 1) → 961; (100,): (30, 100), (100, 1) → 3 201; (30, 10): (30, 30), (30, 10), (10, 1) → 930 + 310 + 11 = 1 251. Output: 1 logistic unit (binary).</li>
        <li><b>Interpretation</b> <span class="mk">4 marks</span> (30,) gives the best test accuracy; (100,) fits the training set perfectly but drops on the test set (overfitting, 3 201 parameters for 455 examples); deeper (30, 10) gives no gain; without scaling the same (30,) network loses about 7 points, showing why standardisation matters.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> Choose a moderate size and always scale inputs inside a pipeline (fit on training data only).</li></ol>`,
      tg: { q: 'Breast-cancer data-la StandardScaler + MLPClassifier program, coefs_ shapes, parameter counts, results interpret.', a: 'Plan: pipeline code (4) → shapes, 161 / 961 / 3201 / 1251 (4) → overfitting, scaling effect (4) → mudivu (1).' } },
  ],
};

/* ---------- Animations ---------- */
const matTab = (M, eq) => `<table class="t mini" style="display:inline-table;margin:4px"><tr><th></th><th>x₁</th><th>x₂</th></tr>${M.map((r, j) => `<tr style="background:${eq ? '#fee2e2' : j ? '#dbeafe' : '#dcfce7'}"><td><b>unit ${j + 1}</b></td>${r.map(v => `<td>${f4(v)}</td>`).join('')}</tr>`).join('')}</table>`;
const SPREAD = [
  { name: 'tanh + small 0.01', act: 'tanh', sd: '0.01', s: [0.1557, 0.0249, 0.0040, 0.0006, 0.0001], z: 'bad', en: 'Each layer multiplies the spread by about √256 × 0.01 = 0.16: the signal <b>vanishes</b> (0.0001 after 5 layers).', tg: 'Ovvoru layer-um spread-a kittatthatta √256 × 0.01 = 0.16-aal multiply pannum: signal <b>kaanaama poagudhu</b> (5 layers-ku appuram 0.0001).' },
  { name: 'tanh + N(0, 1)', act: 'tanh', sd: '1', s: [0.9745, 0.9742, 0.9739, 0.9739, 0.9740], z: 'bad', en: 'Inputs to each unit have std about 16, so tanh sits at ±1: the spread looks fine (0.974) but every unit is <b>saturated</b> and its slope is about 0.', tg: 'Ovvoru unit input std kittatthatta 16, so tanh ±1-la ukkaarum: spread nalladhaa theriyum (0.974), aana ovvoru unit-um <b>saturated</b>, slope kittatthatta 0.' },
  { name: 'tanh + Xavier', act: 'tanh', sd: '0.0625', s: [0.6264, 0.4851, 0.4083, 0.3568, 0.3188], z: 'ok', en: 'Xavier std √(2/512) = 0.0625: the spread shrinks slowly but stays <b>healthy</b> (0.32 after 5 layers).', tg: 'Xavier std √(2/512) = 0.0625: spread mella korayudhu, aana <b>healthy</b>-aa irukku (5 layers-ku appuram 0.32).' },
  { name: 'ReLU + N(0, 1)', act: 'relu', sd: '1', s: [9.3105, 108.1154, 1231.2941, 12882.9659, 150093.9576], z: 'bad', en: 'Variance factor per layer = 256 × 1 × ½ = 128 (std × 11.3): the signal <b>explodes</b> to 150 094.', tg: 'Layer-ku variance factor = 256 × 1 × ½ = 128 (std × 11.3): signal 150 094-ku <b>vedikkudhu</b>.' },
  { name: 'ReLU + He', act: 'relu', sd: '0.0884', s: [0.8229, 0.8447, 0.8503, 0.7863, 0.8097], z: 'ok', en: 'He std √(2/256) = 0.0884 makes the factor 256 × (2/256) × ½ = 1: the spread stays <b>steady</b> near 0.8.', tg: 'He std √(2/256) = 0.0884 factor-a 256 × (2/256) × ½ = 1 aakkum: spread 0.8 kitta <b>steady</b>-aa irukku.' },
];
const bars = (s, z) => {
  const pos = v => Math.max(2, Math.min(100, (Math.log10(Math.max(v, 1e-5)) + 5) / 11 * 100));
  const col = v => v < 0.05 || v > 10 ? '#c9403a' : v < 0.2 || v > 2 ? '#d97706' : '#0f766e';
  return `<div style="font-family:var(--mono);font-size:.85em">${s.map((v, i) => `<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><span style="width:28px">L${i + 1}</span><div style="flex:1;background:#f3f4f6;border-radius:6px;position:relative;height:18px"><div style="position:absolute;left:${pos(0.2)}%;width:${pos(2) - pos(0.2)}%;top:0;bottom:0;background:#0f766e22"></div><div style="width:${pos(v)}%;height:100%;background:${col(v)};border-radius:6px"></div></div><span style="width:90px;text-align:right">${MK.nice(v)}</span></div>`).join('')}<div class="stepinfo">${L2s('bar length = log scale from 0.00001 to 1 000 000; shaded band = healthy 0.2 – 2', 'bar length = 0.00001 la irundhu 1 000 000 varaikkum log scale; shade band = healthy 0.2 – 2')}</div></div>`;
};
const ANIMS = {
  /* the whole placement design, one decision per frame */
  design(el){
    const lines = ['inputs: ' + T('n_0') + ' = numeric + one-hot columns', 'output: task → units and activation', 'hidden: try sizes, ' + T(R`P = \sum (n_{l-1}+1)\,n_l`), 'check ' + T('N/P') + ' (≥ 10 safe, < 2 not safe)', 'init: He for ReLU, Xavier for sigmoid', 'scale: ' + T(R`z = (x-\mu)/\sigma`) + ' fitted on the training set', 'batches: ' + T(R`\lceil N/B \rceil`) + ' iterations per epoch'];
    const facts = `<table class="t mini"><tr><th>CGPA</th><th>aptitude</th><th>internships</th><th>backlogs</th><th>certifications</th><th>dept</th><th>placed?</th></tr><tr><td>8.4</td><td>78</td><td>2</td><td>0</td><td>3</td><td>CSE</td><td>1</td></tr><tr><td>6.1</td><td>52</td><td>0</td><td>3</td><td>1</td><td>MECH</td><td>0</td></tr><tr><td>7.3</td><td>66</td><td>1</td><td>1</td><td>2</td><td>ECE</td><td>?</td></tr></table>`;
    const frames = [
      { pic: facts, upto: 0, on: [], vars: [lv('N', L2s('student records', 'student records'), '600', L2s('past batches', 'pazhaya batches')), lv(L2s('train', 'train'), L2s('number of training examples', 'training examples ennikkai'), '480', '0.8 × 600', true), lv(L2s('facts', 'facts'), L2s('columns per student', 'student-ku columns'), '6', L2s('5 numbers + 1 category', '5 numbers + 1 category'))],
        cap: ['The data: 600 students with 6 facts each and the answer placed (1) or not (0). 480 records are kept for training, 120 for the final test.', 'Data: 600 students, ovvorutharukkum 6 facts, answer placed (1) illa illa (0). 480 records training-ku, 120 final test-ku.'] },
      { pic: netSVG([8], { acts: ['5 scaled + 3 one-hot'], h: 230 }), upto: 1, on: 0, vars: [lv(T('n_0'), L2s('input units', 'input units'), '8', '5 + 3', true), lv('dept', L2s('3 categories → 3 columns', '3 categories → 3 columns'), 'CSE → 1 0 0', 'one-hot')],
        cap: ['<b>Inputs:</b> CGPA, aptitude, internships, backlogs, certifications are numbers (5 units); department has 3 values, so one-hot gives 3 more units: n₀ = 8.', '<b>Inputs:</b> CGPA, aptitude, internships, backlogs, certifications numbers (5 units); department-ku 3 values, so one-hot innum 3 units: n₀ = 8.'] },
      { pic: netSVG([8, 1], { acts: ['inputs', 'sigmoid'], h: 230 }), upto: 2, on: 1, vars: [lv(L2s('task', 'task'), L2s('placed or not', 'placed-aa illaiyaa'), 'binary', ''), lv(L2s('output', 'output'), L2s('units and activation', 'units, activation'), '1 sigmoid', 'P(placed)', true)],
        cap: ['<b>Output:</b> a yes/no answer needs one sigmoid unit that gives P(placed). (Regression would be 1 linear unit; k classes would be k softmax units.)', '<b>Output:</b> yes/no answer-ku P(placed) kudukkura oru sigmoid unit podhum. (Regression-na 1 linear unit; k classes-na k softmax units.)'] },
      { pic: netSVG([8, 16, 8, 1], { params: true, acts: ['inputs', 'ReLU', 'ReLU', 'sigmoid'] }), upto: 4, on: [2, 3], vars: [lv(L2s('layer 1', 'layer 1'), '(8+1) × 16', '144', ''), lv(L2s('layer 2', 'layer 2'), '(16+1) × 8', '136', ''), lv(L2s('layer 3', 'layer 3'), '(8+1) × 1', '9', ''), lv('P', L2s('total number of parameters', 'mottha parameters ennikkai'), '289', '144 + 136 + 9', true), lv('N/P', L2s('examples per parameter', 'parameter-ku examples'), '1.66', '480 / 289 ❌', true)],
        cap: ['<b>First try</b>, the "ward" 8-16-8-1: 289 parameters but only 480 students, N/P = 1.66 &lt; 2. Not safe: the network can memorise the training set.', '<b>Modhal try</b>, "ward" 8-16-8-1: 289 parameters, aana 480 students dhaan, N/P = 1.66 &lt; 2. Safe illa: network training set-a nyaabagam vechukkum.'] },
      { pic: netSVG([8, 8, 1], { params: true, acts: ['inputs', 'ReLU', 'sigmoid'] }), upto: 4, on: [2, 3], vars: [lv(L2s('layer 1', 'layer 1'), '(8+1) × 8', '72', ''), lv(L2s('layer 2', 'layer 2'), '(8+1) × 1', '9', ''), lv('P', L2s('total number of parameters', 'mottha parameters ennikkai'), '81', '72 + 9', true), lv('N/P', L2s('examples per parameter', 'parameter-ku examples'), '5.93', '480 / 81 ⚠', true), lv(L2s('rules', 'rules'), L2s('rule-of-thumb hidden size', 'rule-of-thumb hidden size'), '6 – 11', '⅔·8 + 1; 480/(5·9)')],
        cap: ['<b>Second try</b>, 8-8-1: 81 parameters, N/P = 5.93 (careful zone: fine with early stopping or a little L2). 8 hidden units also sits inside the rules of thumb (6 to 11).', '<b>Rendaavadhu try</b>, 8-8-1: 81 parameters, N/P = 5.93 (care-aa zone: early stopping illa konjam L2-oda ok). 8 hidden units rules of thumb (6 to 11)-kkulla-um irukku.'] },
      { pic: netSVG([8, 8, 1], { params: true, hi: 1, acts: ['inputs', 'ReLU · He', 'sigmoid · Xavier'] }), upto: 5, on: 4, vars: [lv(L2s('He (layer 1)', 'He (layer 1)'), T(R`\sqrt{2/n_{in}}`), '0.5', '√(2/8)', true), lv(L2s('Xavier (layer 2)', 'Xavier (layer 2)'), T(R`\sqrt{2/(n_{in}+n_{out})}`), '0.471', '√(2/9)', true), lv(L2s('biases', 'biases'), L2s('start at', 'start'), '0', L2s('symmetry is broken by the weights', 'weights symmetry-a udaikkum'))],
        cap: ['<b>Initialisation:</b> random normal weights, std √(2/8) = 0.5 for the ReLU layer (He) and √(2/9) = 0.471 for the sigmoid output (Xavier). Never all zeros.', '<b>Initialisation:</b> random normal weights, ReLU layer-ku std √(2/8) = 0.5 (He), sigmoid output-ku √(2/9) = 0.471 (Xavier). Eppovum ellam zero illa.'] },
      { pic: `<table class="t mini"><tr><th></th><th>CGPA</th><th>aptitude</th><th>internships</th><th>backlogs</th><th>certifications</th></tr><tr><td>μ (train)</td><td>7.67</td><td>65.2</td><td>1.59</td><td>1.98</td><td>2.48</td></tr><tr><td>σ (train)</td><td>1.23</td><td>20.07</td><td>1.12</td><td>1.38</td><td>1.73</td></tr></table>`, upto: 6, on: 5, vars: [lv('μ', L2s('mean of the feature (training set)', 'feature-oda mean (training set)'), '7.67', 'CGPA'), lv('σ', L2s('standard deviation of the feature (training set)', 'feature-oda standard deviation (training set)'), '1.23', 'CGPA'), lv('z', L2s('CGPA 9.0 after scaling', 'scale aana CGPA 9.0'), '1.08', '(9.0 − 7.67) / 1.23', true)],
        cap: ['<b>Scaling:</b> the 5 numeric columns are standardised with the mean and std of the 480 training students only (aptitude has std 20, CGPA only 1.2). The 3 one-hot columns stay 0/1.', '<b>Scaling:</b> 5 numeric columns 480 training students-oda mean, std vechu mattum standardise aagum (aptitude std 20, CGPA 1.2 dhaan). 3 one-hot columns 0/1-aave irukkum.'] },
      { pic: netSVG([8, 8, 1], { params: true, acts: ['5 z-scores + 3 one-hot', 'ReLU · He', 'sigmoid · Xavier'] }), upto: 7, on: 6, vars: [lv('B', L2s('batch size', 'batch size'), '32', L2s('chosen', 'choose pannadhu')), lv(L2s('iterations', 'iterations'), L2s('iterations (updates) per epoch', 'oru epoch-la iterations (updates)'), '15', '⌈480 / 32⌉', true), lv(L2s('design', 'design'), L2s('final architecture', 'final architecture'), '8-8-1', '81 parameters', true)],
        cap: ['<b>Batches:</b> B = 32 gives ⌈480/32⌉ = 15 updates per epoch. Final design: 8 → 8 ReLU → 1 sigmoid, 81 parameters, Adam with early stopping.', '<b>Batches:</b> B = 32 epoch-ku ⌈480/32⌉ = 15 updates kudukkum. Final design: 8 → 8 ReLU → 1 sigmoid, 81 parameters, Adam, early stopping.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The design steps', 'Design steps'), speed: 3200 });
  },

  /* zero init vs random init on a 2-2-1 network: the two hidden units stay twins or become different */
  symmetry(el){
    el.innerHTML = `<div class="chips anim-chips"><button data-a="zero">${L2s('All zeros', 'Ellam zero')}</button><button data-a="rand">${L2s('Random start', 'Random start')}</button></div><div class="ihost"></div>`;
    const host = el.querySelector('.ihost');
    const lines = ['h = ' + T(R`\sigma(W_1 x + b_1)`) + ',  x = (1, 2)', T(R`\hat y = \sigma(W_2 \cdot h + b_2)`), T(R`\delta_o = (\hat y - y)\,\hat y\,(1-\hat y)`), T(R`\delta_j = W_{2,j}\,\delta_o\,h_j(1-h_j)`), T(R`W_2 \leftarrow W_2 - \eta\,\delta_o h,\quad W_1 \leftarrow W_1 - \eta\,\delta_j x`)];
    const framesFor = key => {
      const run = key === 'zero' ? SYM_ZERO : SYM_RAND, fr = [];
      run.forEach((r, k) => {
        const eq = Math.abs(r.W1[0][0] - r.W1[1][0]) < 1e-12 && Math.abs(r.W1[0][1] - r.W1[1][1]) < 1e-12;
        const pic = `<div><div class="lhead">W1 ${L2s('(one row per hidden unit)', '(hidden unit-ku oru row)')} · ${L2s('step', 'step')} ${r.s}</div>${matTab(r.W1, eq)}<div class="stepinfo">W2 = (${f4(r.W2[0])}, ${f4(r.W2[1])}) · ${eq ? L2s('<b style="color:#c9403a">rows identical</b>', '<b style="color:#c9403a">rows identical</b>') : L2s('<b style="color:#0f766e">rows different</b>', '<b style="color:#0f766e">rows vera vera</b>')}</div></div>`;
        fr.push({ pic, on: [0, 1], vars: [lv('h₁, h₂', L2s('activation of hidden unit j', 'hidden unit j-oda activation'), `${f4(r.h[0])}, ${f4(r.h[1])}`, 'σ(W1 x + b1)', true), lv('ŷ', L2s('output of the network', 'network-oda output'), f4(r.yh), 'σ(W2 · h + b2)'), lv(L2s('loss', 'loss'), '½ (y − ŷ)²', f4(r.loss), 'y = 1')],
          cap: [`<b>Step ${r.s}, forward.</b> h = (${f4(r.h[0])}, ${f4(r.h[1])}). ${eq ? 'The two hidden units compute exactly the same value.' : 'The two hidden units compute different values.'}`, `<b>Step ${r.s}, forward.</b> h = (${f4(r.h[0])}, ${f4(r.h[1])}). ${eq ? 'Rendu hidden units-um sariyaa ore value kandupidikkudhu.' : 'Rendu hidden units-um vera vera values kandupidikkudhu.'}`] });
        if (k < run.length - 1){
          const nx = run[k + 1];
          fr.push({ pic: pic + `<div class="stepinfo" style="margin-top:6px">${L2s('after the update', 'update-ku appuram')}:</div>${matTab(nx.W1, eq)}`, on: [2, 3, 4], vars: [lv('δ_o', L2s('error signal of a unit (from backpropagation)', 'oru unit-oda error signal (backpropagation-la irundhu)'), f4(r.d2), '(ŷ − 1) ŷ (1 − ŷ)'), lv('δ₁, δ₂', L2s('hidden error signals', 'hidden error signals'), `${f4(r.d1[0])}, ${f4(r.d1[1])}`, 'W2ⱼ δ_o hⱼ(1 − hⱼ)', true), lv('W2', L2s('new output weights', 'pudhu output weights'), `${f4(nx.W2[0])}, ${f4(nx.W2[1])}`, 'W2 − 0.5 δ_o h'), lv(L2s('W1 rows', 'W1 rows'), L2s('new hidden weights', 'pudhu hidden weights'), `(${f4(nx.W1[0][0])}, ${f4(nx.W1[0][1])}) / (${f4(nx.W1[1][0])}, ${f4(nx.W1[1][1])})`, 'W1 − 0.5 δ x', true)],
            cap: eq ? [`<b>Step ${r.s}, backward.</b> δ₁ = δ₂ = ${f4(r.d1[0])}${r.d1[0] === 0 ? ' (W2 is still 0, so W1 cannot move yet)' : ''}: both rows get the <b>same</b> update and stay identical.`, `<b>Step ${r.s}, backward.</b> δ₁ = δ₂ = ${f4(r.d1[0])}${r.d1[0] === 0 ? ' (W2 innum 0, so W1 ippo nagara mudiyaadhu)' : ''}: rendu rows-um <b>ore</b> update vaangi identical-aave irukkum.`]
              : [`<b>Step ${r.s}, backward.</b> δ₁ = ${f4(r.d1[0])}, δ₂ = ${f4(r.d1[1])}: different signals, different updates. Each unit learns its own feature.`, `<b>Step ${r.s}, backward.</b> δ₁ = ${f4(r.d1[0])}, δ₂ = ${f4(r.d1[1])}: vera signals, vera updates. Ovvoru unit-um thannoda feature-a kathukkum.`] });
        }
      });
      const L = run[run.length - 1];
      fr.push({ pic: matTab(L.W1, key === 'zero'), on: [], vars: [lv(L2s('loss', 'loss'), L2s('after 3 updates', '3 updates-ku appuram'), f4(L.loss), L2s(`from ${f4(run[0].loss)}`, `${f4(run[0].loss)}-la irundhu`), true), lv(L2s('rows equal?', 'rows equal?'), '', key === 'zero' ? 'True' : 'False', 'np.allclose(W1[0], W1[1])', true)],
        cap: key === 'zero' ? ['The loss falls (0.1250 → 0.0939), but the two hidden units are still <b>twins</b>: the layer works like a single unit. Press <b>Random start</b> to compare.', 'Loss korayudhu (0.1250 → 0.0939), aana rendu hidden units innum <b>twins</b>: layer oru unit maadhiri dhaan. Compare panna <b>Random start</b> press pannunga.']
          : ['From a random start the two rows stay different at every step (h = 0.4593 and 0.7203): two units, two different features. This is why weights start random.', 'Random start-la rendu rows-um ovvoru step-layum vera (h = 0.4593, 0.7203): rendu units, rendu vera features. Adhanaala dhaan weights random-aa start aagum.'] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    let stop = null;
    const pick = k => {
      el.querySelectorAll('.anim-chips button').forEach(b => b.classList.toggle('on', b.dataset.a === k));
      if (stop) stop();
      stop = MK.linked(host, framesFor(k), { title: L2s('Forward and backward', 'Forward, backward'), speed: 3000 });
    };
    el.querySelectorAll('.anim-chips button').forEach(b => b.onclick = () => pick(b.dataset.a));
    pick('zero');
    return () => { if (stop) stop(); };
  },

  /* the spread of the activations through 5 layers for five init schemes (numbers from the NumPy example) */
  spread(el){
    const lines = [T('a^{(0)} = x') + ' (500 inputs, std 1)', '<b>for</b> l = 1 … 5:', '&nbsp;&nbsp;W ~ N(0, ' + T('\\sigma_w^2') + '), 256 × 256', '&nbsp;&nbsp;' + T(R`a^{(l)} = g\big(a^{(l-1)} W\big)`), '&nbsp;&nbsp;record std(' + T('a^{(l)}') + ')'];
    const frames = [{ pic: bars([1, 1, 1, 1, 1]), upto: 1, on: 0, vars: [lv('n', L2s('inputs into one unit (fan-in)', 'oru unit-kulla vara inputs (fan-in)'), '256', ''), lv(L2s('goal', 'goal'), L2s('std in every layer', 'ovvoru layer-layum std'), '≈ 1', L2s('neither shrinking nor growing', 'korayavum koodaadhu, yeravum koodaadhu'), true)],
      cap: ['500 random inputs (std 1) go through 5 layers of 256 units. The ideal: the spread stays about the same in every layer.', '500 random inputs (std 1) 256 units-oda 5 layers vazhiyaa poagum. Ideal: ovvoru layer-layum spread kittatthatta same-aa irukkanum.'] }];
    SPREAD.forEach(c => {
      frames.push({ pic: `<div class="lhead">${c.name}</div>${bars(c.s, c.z)}`, on: [1, 2, 3, 4], vars: [lv('g', L2s('activation', 'activation'), c.act, ''), lv(T('\\sigma_w'), L2s('standard deviation of the weights', 'weights-oda standard deviation'), c.sd, c.name.split('+ ')[1])].concat(c.s.map((v, i) => lv(`std L${i + 1}`, L2s('standard deviation of the activations in a layer', 'oru layer-la activations-oda standard deviation'), MK.nice(v), '', i === 4))),
        cap: [`${c.z === 'ok' ? '✅' : '❌'} <b>${c.name}.</b> ${c.en}`, `${c.z === 'ok' ? '✅' : '❌'} <b>${c.name}.</b> ${c.tg}`] });
    });
    frames.push({ pic: `<table class="t mini"><tr><th>scheme</th><th>std L5</th><th>verdict</th></tr>${SPREAD.map(c => `<tr><td>${c.name}</td><td>${MK.nice(c.s[4])}</td><td>${c.z === 'ok' ? '✅ healthy' : c.s[4] < 0.05 ? '❌ vanishing' : c.s[4] > 10 ? '❌ exploding' : '❌ saturated'}</td></tr>`).join('')}</table>`, on: [], vars: [lv('tanh', L2s('use', 'use'), 'Xavier', '2 / (n_in + n_out)', true), lv('ReLU', L2s('use', 'use'), 'He', '2 / n_in', true)],
      cap: ['Rule: <b>Xavier</b> for tanh and sigmoid, <b>He</b> for ReLU. Both scale the weights by the fan-in so the per-layer variance factor is about 1.', 'Rule: tanh, sigmoid-ku <b>Xavier</b>, ReLU-ku <b>He</b>. Rendum weights-a fan-in-aal scale panni layer-ku variance factor-a kittatthatta 1 aakkum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The experiment', 'Experiment'), speed: 3200 });
  },

  /* code trace: count_params([4, 8, 3]) */
  codetrace(el){
    const code = PY_COUNT.split('\n').concat(['', 'print(count_params([4, 8, 3]))']).map(escH);
    const sizes = [4, 8, 3], frames = [];
    const pic = (hi, out) => netSVG(sizes, { params: true, hi, acts: ['input', 'hidden', 'output'], h: 230 }) + `<div class="lhead" style="margin-top:6px">Output</div><div class="out">${out || '&nbsp;'}</div>`;
    frames.push({ on: 9, pic: pic(-1), vars: [lv('sizes', L2s('layer sizes, input first', 'layer sizes, input modhalla'), '[4, 8, 3]', L2s('the argument', 'argument'), true)], cap: ['Call <code>count_params([4, 8, 3])</code>: 4 inputs, 8 hidden units, 3 outputs.', '<code>count_params([4, 8, 3])</code> call: 4 inputs, 8 hidden units, 3 outputs.'] });
    frames.push({ on: 1, pic: pic(-1), vars: [lv('total', L2s('running total of the parameters', 'parameters running total'), '0', L2s('start', 'start'), true)], cap: ['<code>total = 0</code>: nothing counted yet.', '<code>total = 0</code>: innum edhuvum count aagala.'] });
    let total = 0;
    [1, 2].forEach(l => {
      const nin = sizes[l - 1], nout = sizes[l], p = (nin + 1) * nout;
      frames.push({ on: 2, pic: pic(l), vars: [lv('l', L2s('index of the weight layer', 'weight layer index'), String(l), 'range(1, 3)', true), lv('total', L2s('running total of the parameters', 'parameters running total'), String(total), '')], cap: [`The loop takes <code>l = ${l}</code>: the weights between layer ${l - 1} and layer ${l}.`, `Loop <code>l = ${l}</code> edukkudhu: layer ${l - 1}, layer ${l} naduvula irukura weights.`] });
      frames.push({ on: 3, pic: pic(l), vars: [lv('n_in', L2s('number of units in the layer before', 'munnaadi layer-la units ennikkai'), String(nin), `sizes[${l - 1}]`, true)], cap: [`<code>n_in = sizes[${l - 1}] = ${nin}</code>: every unit of layer ${l} has ${nin} incoming weights.`, `<code>n_in = sizes[${l - 1}] = ${nin}</code>: layer ${l}-oda ovvoru unit-kkum ${nin} incoming weights.`] });
      frames.push({ on: 4, pic: pic(l), vars: [lv('n_in', L2s('number of units in the layer before', 'munnaadi layer-la units ennikkai'), String(nin), `sizes[${l - 1}]`), lv('n_out', L2s('number of units in layer l', 'layer l-la units ennikkai'), String(nout), `sizes[${l}]`, true)], cap: [`<code>n_out = sizes[${l}] = ${nout}</code> units in this layer.`, `Indha layer-la <code>n_out = sizes[${l}] = ${nout}</code> units.`] });
      frames.push({ on: 5, pic: pic(l), vars: [lv('p', L2s('parameters of one layer', 'oru layer-oda parameters'), String(p), `(${nin} + 1) × ${nout} = ${nin * nout} + ${nout}`, true)], cap: [`<code>p = (${nin} + 1) * ${nout} = ${p}</code>: ${nin * nout} weights plus ${nout} biases.`, `<code>p = (${nin} + 1) * ${nout} = ${p}</code>: ${nin * nout} weights + ${nout} biases.`] });
      total += p;
      frames.push({ on: 6, pic: pic(l), vars: [lv('p', L2s('parameters of one layer', 'oru layer-oda parameters'), String(p), ''), lv('total', L2s('running total of the parameters', 'parameters running total'), String(total), `${total - p} + ${p}`, true)], cap: [`<code>total = ${total - p} + ${p} = ${total}</code>.`, `<code>total = ${total - p} + ${p} = ${total}</code>.`] });
    });
    frames.push({ on: 2, pic: pic(-1), vars: [lv('l', L2s('index of the weight layer', 'weight layer index'), '—', L2s('range(1, 3) is finished', 'range(1, 3) mudinjudhu')), lv('total', L2s('running total of the parameters', 'parameters running total'), '67', '40 + 27', true)], cap: ['<code>range(1, 3)</code> has no more values: both weight layers are counted. The input layer itself has no weights.', '<code>range(1, 3)</code>-la innum values illa: rendu weight layers-um count aachu. Input layer-ku sondha weights illa.'] });
    frames.push({ on: 7, pic: pic(-1), vars: [lv('return', L2s('total number of parameters', 'mottha parameters ennikkai'), '67', 'total', true)], cap: ['<code>return total</code> gives 67.', '<code>return total</code> 67 kudukkum.'] });
    frames.push({ on: 9, pic: pic(-1, '67'), vars: [lv(L2s('printed', 'print aanadhu'), L2s('total number of parameters', 'mottha parameters ennikkai'), '67', '(4+1)·8 + (8+1)·3', true)], cap: ['Printed: <b>67</b>, the same as the hand working (4+1)·8 + (8+1)·3 = 40 + 27.', 'Print aanadhu: <b>67</b>, hand working (4+1)·8 + (8+1)·3 = 40 + 27 maadhiriye.'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

LESSONS.push({
 num: 43, co: 'CO5', k: 'K3', title: 'MLP architecture',
 sub: 'Design a multi-layer perceptron for a real problem: input and output layers, hidden size, activations, parameter count, weight initialisation, input scaling and batches, by hand and in Python',
 formulas: [
  ['Parameter count', R`P = \sum_{l=1}^{L} (n_{l-1} + 1)\, n_l`, 'Weights (n_{l−1} n_l) plus one bias per unit (n_l), added over all layers.'],
  ['Input units', R`n_0 = \#\text{numeric features} + \textstyle\sum_c k_c`, 'Input units = number of features after one-hot encoding.'],
  ['Output layer', R`\hat y = z,\quad \hat y = \sigma(z),\quad \hat y_j = \frac{e^{z_j}}{\sum_i e^{z_i}}`, 'Regression: 1 linear unit. Binary: 1 sigmoid unit. k classes: k softmax units.'],
  ['Xavier / Glorot initialisation', R`\operatorname{Var}(w) = \frac{2}{n_{in} + n_{out}}`, 'Keeps the variance of the signal the same forward and backward (tanh, sigmoid).'],
  ['He initialisation', R`\operatorname{Var}(w) = \frac{2}{n_{in}}`, 'ReLU zeroes half of its inputs, so the variance is doubled to make up for it (ReLU).'],
  ['Standardisation (z-score)', R`z = \frac{x - \mu}{\sigma}`, 'Every feature gets mean 0 and standard deviation 1 (fit on the training set only).'],
  ['Min–max scaling', R`x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}}`, 'Every feature is squeezed into [0, 1].'],
  ['Iterations per epoch', R`\left\lceil N / B \right\rceil`, 'One epoch = one full pass over the N training examples.'],
 ],
 slides: (() => { const s = SLIDES.slice(); s.splice(s.findIndex(x => x.k === 'In Python (1)'), 0, BRIDGE_SLIDE); s.unshift(STORY_SLIDE); return s; })(),
 mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
