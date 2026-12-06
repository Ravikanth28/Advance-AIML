/* Topic 44 · Enhancing backpropagation (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const r4 = x => Math.round(x * 10000) / 10000;
const f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const nn = x => { if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '—'; if (x !== 0 && Math.abs(x) < 1e-4) return x.toExponential(2); const v = r4(x); return Object.is(v, -0) ? '0' : String(v); };
const big = x => !Number.isFinite(x) ? '∞' : Math.abs(x) >= 1e5 ? x.toExponential(2) : nn(x);
/* the ravine f(x, y) = x² + 10y²: gradient (2x, 20y). Start (−4, 1), f = 26 */
const HV = [2, 20];
const fR = (x, y) => x * x + 10 * y * y;
const X0 = [-4, 1], F0 = fR(-4, 1);
const METH = {
  gd: { name: 'Plain GD', tg: 'Plain GD', col: '#c9403a' },
  mom: { name: 'Momentum', tg: 'Momentum', col: '#2e44b8' },
  nag: { name: 'Nesterov', tg: 'Nesterov', col: '#6d4bc2' },
  adagrad: { name: 'AdaGrad', tg: 'AdaGrad', col: '#b45309' },
  rms: { name: 'RMSProp', tg: 'RMSProp', col: '#0f766e' },
  adam: { name: 'Adam', tg: 'Adam', col: '#d97706' },
};
const MKEYS = Object.keys(METH);
/* one optimiser on the ravine. o: { lr, a (momentum α / RMSProp ρ / Adam β1), b2, n, sched(t) } */
function simulate(meth, o = {}){
  const lr0 = o.lr ?? 0.05, a = o.a ?? 0.9, b2 = o.b2 ?? 0.999, n = o.n ?? 50, eps = 1e-8;
  let p = [X0[0], X0[1]], v = [0, 0], m = [0, 0], s = [0, 0], G = [0, 0];
  const path = [[p[0], p[1]]], loss = [fR(p[0], p[1])];
  let flips = 0, blown = false;
  for (let t = 1; t <= n; t++){
    const lr = o.sched ? o.sched(t - 1) : lr0;
    const look = meth === 'nag' ? [p[0] + a * v[0], p[1] + a * v[1]] : p;
    const g = [HV[0] * look[0], HV[1] * look[1]];
    const y0 = p[1];
    for (let i = 0; i < 2; i++){
      if (meth === 'gd') p[i] -= lr * g[i];
      else if (meth === 'mom' || meth === 'nag'){ v[i] = a * v[i] - lr * g[i]; p[i] += v[i]; }
      else if (meth === 'adagrad'){ G[i] += g[i] * g[i]; p[i] -= lr * g[i] / (Math.sqrt(G[i]) + eps); }
      else if (meth === 'rms'){ s[i] = a * s[i] + (1 - a) * g[i] * g[i]; p[i] -= lr * g[i] / (Math.sqrt(s[i]) + eps); }
      else { m[i] = a * m[i] + (1 - a) * g[i]; s[i] = b2 * s[i] + (1 - b2) * g[i] * g[i]; const mh = m[i] / (1 - a ** t), vh = s[i] / (1 - b2 ** t); p[i] -= lr * mh / (Math.sqrt(vh) + eps); }
    }
    if (y0 * p[1] < 0) flips++;
    const L = fR(p[0], p[1]);
    if (!Number.isFinite(L) || L > 1e6){ blown = true; path.push([p[0], p[1]]); loss.push(Infinity); break; }
    path.push([p[0], p[1]]); loss.push(L);
  }
  const last = loss[loss.length - 1];
  const zone = blown || last > F0 ? 'bad' : flips >= 6 || last > 0.01 * F0 ? 'mid' : 'ok';
  const why = blown || last > F0 ? 'div' : flips >= 6 ? 'zig' : last > 0.01 * F0 ? 'slow' : 'smooth';
  return { path, loss, last, flips, zone, why };
}
/* contour lines of the ravine: y = ±sqrt((c − x²)/10) */
const CONT = [0.5, 2, 6, 12, 20, 30].flatMap(c => [1, -1].map(sg => ({ f: x => { const r = (c - x * x) / 10; return r >= 0 ? sg * Math.sqrt(r) : NaN; }, color: '#cbd5e1', width: 1.2 })));
const pathSegs = (path, col, w = 2.2) => path.slice(1).map((q, i) => ({ x1: path[i][0], y1: path[i][1], x2: q[0], y2: q[1], color: col, width: w })).filter(s => [s.x1, s.y1, s.x2, s.y2].every(v => Number.isFinite(v) && Math.abs(v) < 50));
/* learning-rate schedules */
const SCHED = {
  constant: { name: 'Constant', f: (e0, k, t) => e0, tex: R`\eta_t = \eta_0` },
  step: { name: 'Step decay (halve every 10)', f: (e0, k, t) => e0 * Math.pow(0.5, Math.floor(t / 10)), tex: R`\eta_t = \eta_0 \cdot 0.5^{\lfloor t/10 \rfloor}` },
  exp: { name: 'Exponential decay', f: (e0, k, t) => e0 * Math.exp(-k * t), tex: R`\eta_t = \eta_0\, e^{-kt}` },
  inv: { name: '1/t decay', f: (e0, k, t) => e0 / (1 + k * t), tex: R`\eta_t = \frac{\eta_0}{1 + kt}` },
};
/* the 1-D worked example used everywhere: E(w) = w², g = 2w, w0 = 1, η = 0.1 */
function steps1D(meth, o = {}){
  const c = o.c ?? 1, lr = o.lr ?? 0.1, a = o.a ?? 0.9, b1 = o.b1 ?? 0.9, b2 = o.b2 ?? 0.999, eps = o.eps ?? 1e-8, n = o.n ?? 2;
  let w = o.w0 ?? 1, v = 0, m = 0, s = 0; const rows = [];
  for (let t = 1; t <= n; t++){
    const r = { t, wOld: w };
    const G = x => (o.gs && Number.isFinite(o.gs[t - 1])) ? o.gs[t - 1] : 2 * c * x;
    if (meth === 'gd'){ r.g = G(w); r.step = -lr * r.g; w += r.step; }
    else if (meth === 'mom'){ r.g = G(w); r.vOld = v; v = -lr * r.g + a * v; r.v = v; w += v; r.step = v; }
    else if (meth === 'nag'){ r.look = w + a * v; r.g = G(r.look); r.vOld = v; v = a * v - lr * r.g; r.v = v; w += v; r.step = v; }
    else if (meth === 'rms'){ r.g = G(w); s = a * s + (1 - a) * r.g * r.g; r.s = s; r.step = -lr * r.g / (Math.sqrt(s) + eps); w += r.step; }
    else { r.g = G(w); m = b1 * m + (1 - b1) * r.g; s = b2 * s + (1 - b2) * r.g * r.g; r.m = m; r.v = s; r.c1 = 1 - b1 ** t; r.c2 = 1 - b2 ** t; r.mh = m / r.c1; r.vh = s / r.c2; r.step = -lr * r.mh / (Math.sqrt(r.vh) + eps); r.raw = -lr * m / (Math.sqrt(s) + eps); w += r.step; }
    r.w = w; rows.push(r);
  }
  return rows;
}
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');

/* ── Python shared by slides, examples and the code trace (no backslashes inside) ── */
const PY_ADAM = `import math

def adam_steps(w, steps, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):
    m, v = 0.0, 0.0
    for t in range(1, steps + 1):
        g = 2 * w
        m = b1 * m + (1 - b1) * g
        v = b2 * v + (1 - b2) * g * g
        m_hat = m / (1 - b1 ** t)
        v_hat = v / (1 - b2 ** t)
        w = w - lr * m_hat / (math.sqrt(v_hat) + eps)
        print(t, round(w, 4))
    return w

adam_steps(1.0, 2)`;

/* ---------- Real life first: walking down the Nilgiris in fog ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Walking down the Nilgiris in thick fog', b: `
    <p class="big">Kavya is at Doddabetta peak above Ooty. Thick fog: she cannot see the town, only <b>feel the slope under her feet</b>. Her plan: always step downhill. That is gradient descent, and plain backpropagation (Topics 42–43) walks exactly like this. But <b>how</b> she steps decides whether she reaches the bus stand by lunch, by midnight, or falls into the valley.</p>
    <table class="t"><tr><th>How she walks</th><th>What happens</th><th>In training</th></tr>
      <tr><td>🐢 Tiny steps of 10 cm</td><td>safe, but she reaches Ooty at midnight</td><td>η too small: slow convergence</td></tr>
      <tr><td>🦘 Huge leaps of 5 m</td><td>overshoots the path, lands on the other slope, higher each time</td><td>η too large: divergence</td></tr>
      <tr><td>↔️ Narrow ghat valley</td><td>bounces wall to wall, hardly moves forward</td><td>ravine: zig-zag oscillation</td></tr>
      <tr><td>🚲 On a cycle (no pedalling)</td><td>speed builds up downhill, rolls over small bumps, the side-to-side wobble cancels</td><td><b>momentum</b></td></tr>
      <tr><td>🥾 Short steps on steep rock, long strides on gentle grass</td><td>each kind of ground gets its own step size</td><td><b>adaptive rates</b>: RMSProp, Adam</td></tr>
      <tr><td>📏 Long strides at first, shorter near the bus stand</td><td>does not overshoot the stop</td><td><b>learning-rate schedule</b></td></tr></table>
    <ul class="pts">
      <li>On ${T(R`E(w) = w^2`)} from w = 1 with η = 0.1, plain steps give w = 0.8, 0.64, 0.512 … ; with momentum α = 0.9 we get 0.8, 0.46, 0.062: <b>much faster</b> (worked out on slide 5).</li>
      <li>Real networks have millions of weights, a hilly error surface, flat plateaus and narrow ravines. Every trick in this topic is a better way of walking down.</li>
    </ul>
    <div class="remember"><b>This topic:</b> the problems of plain backprop → momentum and Nesterov → learning-rate schedules → AdaGrad, RMSProp, Adam (with bias correction) → batch / mini-batch / stochastic → better starts (initialisation, normalisation, batch norm) → ReLU and gradient clipping → regularisation preview → which optimiser to use → Python.</div>
    <div class="uses"><div>📱 <b>Face unlock</b>: trained with Adam</div><div>🗣️ <b>Speech to text</b>: gradient clipping keeps training stable</div><div>🖼️ <b>Image classifiers</b>: SGD + momentum + step decay</div><div>🏦 <b>Fraud models</b>: mini-batches of 256 transactions</div></div>`,
  tb: `
    <p class="big">Kavya Ooty mela Doddabetta peak-la irukkaa. Romba fog: town theriyala, <b>kaal keezha slope-a mattum feel panna mudiyudhu</b>. Aval plan: eppovum keezha pakkam step vaikkanum. Adhu dhaan gradient descent; plain backpropagation (Topics 42–43) sariyaa ippadi dhaan nadakkudhu. Aana <b>epdi</b> step vaikkiraa nu dhaan mudivu pannum: lunch-ku bus stand reach aavaalaa, nalliravu aagumaa, illa valley-la vizhuvaalaa.</p>
    <table class="t"><tr><th>Epdi nadakkiraa</th><th>Enna aagudhu</th><th>Training-la</th></tr>
      <tr><td>🐢 10 cm chinna steps</td><td>safe, aana nalliravu dhaan Ooty reach</td><td>η romba chinnadhu: slow convergence</td></tr>
      <tr><td>🦘 5 m periya jumps</td><td>path-a thaandi, ethir slope-la vizhum, ovvoru thadavaiyum innum mela</td><td>η romba periyadhu: divergence</td></tr>
      <tr><td>↔️ Kurugalaana ghat valley</td><td>suvar-la irundhu suvar-ku bounce, munnaadi kammiyaa dhaan pogum</td><td>ravine: zig-zag oscillation</td></tr>
      <tr><td>🚲 Cycle-la (pedal illaama)</td><td>keezha pogum bodhu speed yerum, chinna bumps-a thaandum, pakkavaatu wobble cancel aagum</td><td><b>momentum</b></td></tr>
      <tr><td>🥾 Saivaana paarai-la chinna steps, smooth pul-la periya steps</td><td>ovvoru vagai tharaikkum thani step size</td><td><b>adaptive rates</b>: RMSProp, Adam</td></tr>
      <tr><td>📏 Modhalla periya steps, bus stand kitta chinna steps</td><td>stop-a thaandaadhu</td><td><b>learning-rate schedule</b></td></tr></table>
    <ul class="pts">
      <li>${T(R`E(w) = w^2`)}-la w = 1-la irundhu η = 0.1-oda plain steps: w = 0.8, 0.64, 0.512 … ; momentum α = 0.9-oda: 0.8, 0.46, 0.062: <b>romba fast</b> (slide 5-la work out pannirukkom).</li>
      <li>Real networks-la millions of weights, malai maadhiri error surface, flat plateaus, kurugalaana ravines irukku. Indha topic-oda ovvoru trick-um keezha iranga oru better vazhi.</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> plain backprop problems → momentum, Nesterov → learning-rate schedules → AdaGrad, RMSProp, Adam (bias correction-oda) → batch / mini-batch / stochastic → nalla start (initialisation, normalisation, batch norm) → ReLU, gradient clipping → regularisation preview → endha optimiser use pannanum → Python.</div>
    <div class="uses"><div>📱 <b>Face unlock</b>: Adam-aal train aanadhu</div><div>🗣️ <b>Speech to text</b>: gradient clipping training-a stable-aa vechukkum</div><div>🖼️ <b>Image classifiers</b>: SGD + momentum + step decay</div><div>🏦 <b>Fraud models</b>: 256 transactions mini-batches</div></div>`,
  help: { say: 'Gradient descent only knows the local slope. The size and direction of each step decide how fast and how safely it reaches the bottom. Momentum remembers past steps; adaptive methods choose a step size for each weight.',
    words: [['Gradient', L2s('the slope of the error with respect to a weight, ∂E/∂w', 'weight-ku ethira error-oda slope, ∂E/∂w')], ['Learning rate η', L2s('how big a step we take along the slope', 'slope vazhiya evlo periya step')], ['Converge', L2s('settle at the bottom (the minimum)', 'keezha (minimum-la) settle aagradhu')]],
    formula: [[R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`, L2s('plain gradient descent step', 'plain gradient descent step')]],
    steps: [['E(w) = w², so the slope is 2w. At w = 1 the slope is 2.', R`\frac{dE}{dw} = 2w = 2`], ['Plain step with η = 0.1.', R`w = 1 - 0.1 \times 2 = 0.8`], ['Next plain step: slope 1.6.', R`w = 0.8 - 0.1 \times 1.6 = 0.64`], ['Momentum adds 0.9 × the last step (−0.2) to the second step.', R`\Delta w = -0.16 + 0.9(-0.2) = -0.34,\quad w = 0.46`]],
    answer: 'After two steps plain GD is at 0.64, momentum is at 0.46: closer to the minimum w = 0.',
    tg: { say: 'Gradient descent-ku local slope mattum dhaan theriyum. Ovvoru step-oda size, direction dhaan evlo fast-aa, evlo safe-aa keezha reach aagum nu mudivu pannum. Momentum pazhaya steps-a nyaabagam vechukkum; adaptive methods ovvoru weight-kkum thani step size choose pannum.',
      steps: ['E(w) = w², so slope 2w. w = 1-la slope 2.', 'η = 0.1-oda plain step.', 'Adutha plain step: slope 1.6.', 'Momentum rendaavadhu step-la 0.9 × pona step (−0.2) serkkum.'],
      answer: 'Rendu steps-ku appuram plain GD 0.64-la, momentum 0.46-la: minimum w = 0-ku pakkam.' } },
  check: { q: 'Kavya bounces from one wall of a narrow valley to the other and hardly moves forward. Which training problem is this?', opts: ['Learning rate too small', 'Zig-zag oscillation in a ravine', 'Overfitting'], ans: 1,
    why: 'A narrow valley is steep across and gentle along. A step big enough for the gentle direction overshoots the steep one, so the path zig-zags. Momentum and adaptive rates fix it.', hint: 'Steep sides, gentle floor.',
    tg: { q: 'Kavya kurugalaana valley-oda oru suvar-la irundhu innoru suvar-ku bounce aagi, munnaadi kammiyaa pogiraa. Idhu endha training problem?', why: 'Kurugalaana valley kurukka saivu, neelatthula mella. Mella direction-ku podhumaana periya step saivaana direction-la thaandidum, so path zig-zag aagum. Momentum, adaptive rates idha fix pannum.', hint: 'Saivaana suvar, mella tharai.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#c9403a', R`w \leftarrow w - \eta g`, 'w = w - lr * g', 'plain gradient descent step', 'plain gradient descent step'],
  ['#2e44b8', R`\Delta w(t) = -\eta g + \alpha\,\Delta w(t-1)`, 'v = alpha * v - lr * g;  w = w + v', 'momentum: remember the last step', 'momentum: pona step-a nyaabagam vechukkum'],
  ['#6d4bc2', R`g = \nabla E(w + \alpha v)`, 'g = grad(w + alpha * v)', 'Nesterov: gradient at the look-ahead point', 'Nesterov: munnaadi paakkura point-la gradient'],
  ['#b45309', R`\eta_t = \eta_0 \cdot d^{\lfloor t/k \rfloor},\ \ \eta_0 e^{-kt},\ \ \frac{\eta_0}{1 + kt}`, 'lr0 * d ** (t // k);  lr0 * math.exp(-k * t);  lr0 / (1 + k * t)', 'step, exponential and 1/t schedules', 'step, exponential, 1/t schedules'],
  ['#0f766e', R`s \leftarrow \rho s + (1-\rho) g^2,\ \ w \leftarrow w - \frac{\eta g}{\sqrt{s} + \epsilon}`, 's = rho * s + (1 - rho) * g * g;  w -= lr * g / (math.sqrt(s) + eps)', 'RMSProp: divide by the typical size of g', 'RMSProp: g-oda typical size-aal divide'],
  ['#d97706', R`m \leftarrow \beta_1 m + (1-\beta_1) g,\ \ v \leftarrow \beta_2 v + (1-\beta_2) g^2`, 'm = b1 * m + (1 - b1) * g;  v = b2 * v + (1 - b2) * g * g', 'Adam: averages of g and g²', 'Adam: g, g²-oda averages'],
  ['#d97706', R`\hat m = \frac{m}{1 - \beta_1^t},\ \hat v = \frac{v}{1 - \beta_2^t}`, 'm_hat = m / (1 - b1 ** t);  v_hat = v / (1 - b2 ** t)', 'bias correction (t starts at 1)', 'bias correction (t 1-la start)'],
  ['#2e44b8', R`\text{if } \|g\| > c:\ g \leftarrow g\,\frac{c}{\|g\|}`, 'if norm > c: g = g * c / norm', 'gradient clipping by norm', 'norm vechu gradient clipping'],
  ['#6d4bc2', R`\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\ y = \gamma \hat x + \beta`, '(x - x.mean()) / np.sqrt(x.var() + eps)', 'batch normalisation', 'batch normalisation'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every update rule of this topic is one or two lines of Python', b: `
    <p>${L2s('Before we trace the code, match each update rule with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru update rule-aiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn the rules into code:</b> every optimiser keeps a little <b>state</b> between steps (v for momentum, s for RMSProp, m and v for Adam): create it as 0 <b>before</b> the loop and update it <b>inside</b> the loop. "←" is just "=". For Adam the step counter t must start at <b>1</b> (<code>range(1, steps + 1)</code>), otherwise 1 − β¹⁰ = 0 and you divide by zero. With numpy arrays the same lines work for all weights at once.', '<b>Rules-a code-aa maatha:</b> ovvoru optimiser-um steps naduvula konjam <b>state</b> vechukkum (momentum-ku v, RMSProp-ku s, Adam-ku m, v): adha loop-ku <b>munnaadi</b> 0-aa create panni, loop-<b>kulla</b> update pannunga. "←" na "=" dhaan. Adam-la step counter t <b>1</b>-la start aaganum (<code>range(1, steps + 1)</code>), illaatti 1 − β⁰ = 0, zero-aal divide aagum. Numpy arrays-oda adhe lines ella weights-kkum orey nerathula work aagum.')}</div>`,
  help: { say: 'Each optimiser is a few lines: compute g, update the state (v, s, m), then move w. The state starts at zero before the loop.',
    formula: [[R`v \leftarrow \alpha v - \eta g;\ \ w \leftarrow w + v`, L2s('momentum in two lines', 'rendu lines-la momentum')]],
    steps: [['Momentum, step 1 on E = w², w = 1: g = 2, v = 0.', R`v = 0.9(0) - 0.1(2) = -0.2,\ w = 0.8`], ['RMSProp, step 1 (ρ = 0.9, η = 0.1).', R`s = 0.1 \times 4 = 0.4,\ w = 1 - \frac{0.2}{0.6325} = 0.6838`], ['Adam, step 1: averages.', R`m = 0.2,\ v = 0.004`], ['Adam, step 1: bias correction and move.', R`\hat m = 2,\ \hat v = 4,\ w = 1 - 0.1 \times \frac{2}{2} = 0.9`]],
    answer: 'The code is the formula: state = 0 before the loop, update state, update w.',
    tg: { say: 'Ovvoru optimiser-um sila lines: g kandupidi, state (v, s, m) update pannu, appuram w-a nagatthu. State loop-ku munnaadi zero-la start.',
      steps: ['Momentum, E = w²-la step 1, w = 1: g = 2, v = 0.', 'RMSProp, step 1 (ρ = 0.9, η = 0.1).', 'Adam, step 1: averages.', 'Adam, step 1: bias correction, move.'],
      answer: 'Code = formula: loop-ku munnaadi state = 0, state update, w update.' } },
  check: { q: 'In Adam code, why must the loop be <code>for t in range(1, steps + 1)</code> and not <code>range(steps)</code>?', opts: ['Because Python lists start at 1', 'With t = 0, 1 − β₁⁰ = 0 and the bias correction divides by zero', 'Because Adam needs an odd number of steps'], ans: 1,
    why: 'm̂ = m / (1 − β₁ᵗ). At t = 0, β₁⁰ = 1, so the denominator is 0 → ZeroDivisionError. The first update is t = 1.', hint: 'What is any number to the power 0?',
    tg: { q: 'Adam code-la loop yen <code>for t in range(1, steps + 1)</code>-aa irukkanum, <code>range(steps)</code> illa?', why: 'm̂ = m / (1 − β₁ᵗ). t = 0-la β₁⁰ = 1, so denominator 0 → ZeroDivisionError. Modhal update t = 1.', hint: 'Endha number-um power 0-la enna?' } } };

/* ---------- tables used by the slides ---------- */
const SCHED_TABLE = en => `<table class="t"><tr><th>t</th><th>${en ? 'Step decay' : 'Step decay'} ${T(R`0.1 \cdot 0.5^{\lfloor t/10 \rfloor}`)}</th><th>${en ? 'Exponential' : 'Exponential'} ${T(R`0.1\,e^{-0.05t}`)}</th><th>1/t ${T(R`\frac{0.1}{1 + 0.1t}`)}</th></tr>
  ${[0, 10, 20, 50, 100].map(t => `<tr><td>${t}</td><td>${nn(SCHED.step.f(0.1, 0, t))}</td><td>${nn(SCHED.exp.f(0.1, 0.05, t))}</td><td>${nn(SCHED.inv.f(0.1, 0.1, t))}</td></tr>`).join('')}</table>`;
const OPT_ROWS = [
  ['Plain (S)GD', R`w \leftarrow w - \eta g`, '—', 'η ≈ 0.01–0.1', 'simple, cheap, little memory', 'simple, cheap, memory kammi', 'slow; zig-zags in ravines; one η for all weights', 'slow; ravine-la zig-zag; ella weights-kkum orey η', 'small convex problems, teaching', 'chinna convex problems, padippu'],
  ['Momentum', R`v \leftarrow \alpha v - \eta g,\ w \leftarrow w + v`, 'v', 'α = 0.9', 'faster along steady slopes (up to 1/(1 − α) = 10×); damps zig-zag; rolls past small bumps', 'steady slope-la fast (1/(1 − α) = 10× varaikkum); zig-zag kuraiyum; chinna bumps thaandum', 'can overshoot; one more setting', 'overshoot aagalaam; innoru setting', 'CNNs with SGD + step decay', 'SGD + step decay-oda CNNs'],
  ['Nesterov (NAG)', R`v \leftarrow \alpha v - \eta \nabla E(w + \alpha v)`, 'v', 'α = 0.9', 'looks ahead, so it brakes earlier; less overshoot than momentum', 'munnaadi paakkum, so seekiram brake podum; momentum-a vida overshoot kammi', 'gradient at a shifted point', 'nagarndha point-la gradient', 'same as momentum, usually a bit better', 'momentum maadhiri, konjam better'],
  ['AdaGrad', R`G \leftarrow G + g^2,\ w \leftarrow w - \frac{\eta g}{\sqrt G + \epsilon}`, 'G', 'η ≈ 0.01–0.5', 'per-weight rate; rare features get big steps', 'ovvoru weight-kkum thani rate; rare features-ku periya steps', 'G only grows, so the rate shrinks to 0 and learning stops', 'G yerikitte irukkum, rate 0 aagi learning nikkum', 'sparse data (text, NLP bag-of-words)', 'sparse data (text, NLP bag-of-words)'],
  ['RMSProp', R`s \leftarrow \rho s + (1-\rho) g^2,\ w \leftarrow w - \frac{\eta g}{\sqrt s + \epsilon}`, 's', 'η = 0.001, ρ = 0.9', 'per-weight rate that does not die (moving average)', 'saagaadha per-weight rate (moving average)', 'no momentum; η still matters', 'momentum illa; η innum mukkiyam', 'RNNs, non-stationary problems', 'RNNs, maarikitte irukura problems'],
  ['Adam', R`\hat m / (\sqrt{\hat v} + \epsilon)`, 'm, v', 'η = 0.001, β₁ = 0.9, β₂ = 0.999', 'momentum + per-weight rate + bias correction; works with little tuning', 'momentum + per-weight rate + bias correction; kammi tuning-laye work aagum', 'two extra numbers per weight; sometimes generalises a little worse than SGD + momentum', 'weight-ku rendu extra numbers; sila neram SGD + momentum-a vida konjam kammi generalise', 'default for most deep networks', 'perumbaalum deep networks-ku default'],
];
const OPT_TABLE = en => `<table class="t"><tr><th>${en ? 'Optimiser' : 'Optimiser'}</th><th>${en ? 'Update' : 'Update'}</th><th>${en ? 'Extra state per weight' : 'Weight-ku extra state'}</th><th>${en ? 'Typical settings' : 'Typical settings'}</th><th>${en ? 'Strength' : 'Nalladhu'}</th><th>${en ? 'Weakness' : 'Kettadhu'}</th><th>${en ? 'Use when' : 'Eppo use'}</th></tr>${OPT_ROWS.map(r => `<tr><td><b>${r[0]}</b></td><td>${T(r[1])}</td><td>${r[2]}</td><td>${r[3]}</td><td>${en ? r[4] : r[5]}</td><td>${en ? r[6] : r[7]}</td><td>${en ? r[8] : r[9]}</td></tr>`).join('')}</table>`;
const PROB_TABLE = en => `<table class="t"><tr><th>${en ? 'Problem' : 'Problem'}</th><th>${en ? 'What you see' : 'Enna theriyum'}</th><th>${en ? 'Number that shows it' : 'Kaattura number'}</th><th>${en ? 'Fix (this topic)' : 'Fix (indha topic)'}</th></tr>
  <tr><td>${en ? 'Slow convergence' : 'Slow convergence'}</td><td>${en ? 'loss falls very slowly' : 'loss romba mella kuraiyum'}</td><td>${en ? 'η = 0.01 on x² + 10y²: loss 26 → 2.12 after 50 steps' : 'x² + 10y²-la η = 0.01: 50 steps-ku appuram loss 26 → 2.12'}</td><td>${en ? 'momentum, Adam, normalised inputs' : 'momentum, Adam, normalise panna inputs'}</td></tr>
  <tr><td>${en ? 'Choosing η' : 'η choose panradhu'}</td><td>${en ? 'too small: crawl; too big: loss explodes' : 'romba chinnadhu: oorudhu; romba periyadhu: loss vedikkum'}</td><td>${en ? 'η = 0.105: loss 26 → 137 806 after 50 steps' : 'η = 0.105: 50 steps-ku appuram loss 26 → 137 806'}</td><td>${en ? 'schedules, adaptive methods' : 'schedules, adaptive methods'}</td></tr>
  <tr><td>${en ? 'Local minima, plateaus, saddle points' : 'Local minima, plateaus, saddle points'}</td><td>${en ? 'loss stops falling, gradient ≈ 0' : 'loss kuraiyaradhu nikkum, gradient ≈ 0'}</td><td>${en ? 'at a saddle of x² − y², g = (0, 0)' : 'x² − y² saddle-la g = (0, 0)'}</td><td>${en ? 'momentum, mini-batch noise' : 'momentum, mini-batch noise'}</td></tr>
  <tr><td>${en ? 'Ravines' : 'Ravines'}</td><td>${en ? 'zig-zag across, slow along' : 'kurukka zig-zag, neelatthula slow'}</td><td>${en ? 'η = 0.09: y goes 1, −0.8, 0.64, −0.512' : 'η = 0.09: y 1, −0.8, 0.64, −0.512'}</td><td>${en ? 'momentum, RMSProp, Adam' : 'momentum, RMSProp, Adam'}</td></tr>
  <tr><td>${en ? 'Vanishing / exploding gradients' : 'Vanishing / exploding gradients'}</td><td>${en ? 'early layers do not learn / loss becomes NaN' : 'modhal layers learn pannaadhu / loss NaN aagum'}</td><td>${T(R`0.25^{10} = 9.5\times10^{-7}`)}, ${T(R`1.5^{10} = 57.7`)}</td><td>${en ? 'ReLU, Xavier/He init, batch norm, clipping' : 'ReLU, Xavier/He init, batch norm, clipping'}</td></tr>
  <tr><td>${en ? 'Overfitting' : 'Overfitting'}</td><td>${en ? 'training loss ↓, test loss ↑' : 'training loss ↓, test loss ↑'}</td><td>${en ? 'train 99 %, test 80 %' : 'train 99 %, test 80 %'}</td><td>${en ? 'weight decay, dropout, early stopping (Topic 45)' : 'weight decay, dropout, early stopping (Topic 45)'}</td></tr></table>`;

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use in this topic', b: `
    <p class="big">Backpropagation (Topics 42–43) gives the gradient ${T(R`g = \partial E/\partial w`)} of every weight. The <b>optimiser</b> decides how to use it. Plain gradient descent uses ${T(R`w \leftarrow w - \eta g`)}; this topic is about better rules.</p>
    <div class="glossary">
      <div><b>Epoch</b>One pass of the whole training set through the network.</div>
      <div><b>Batch / stochastic / mini-batch GD</b>Update after all N examples / after each single example / after a small group (e.g. 32).</div>
      <div><b>Learning rate η</b>The step size: how far we move along −g.</div>
      <div><b>Convergence</b>The weights settle and the loss stops falling.</div>
      <div><b>Plateau</b>A wide, almost flat region: g ≈ 0, so steps are tiny.</div>
      <div><b>Saddle point</b>A point that is a minimum in one direction and a maximum in another; g = 0 there too.</div>
      <div><b>Local minimum</b>A dip that is lower than its neighbours but not the lowest point.</div>
      <div><b>Ravine</b>A long narrow valley: very steep across, gentle along. GD zig-zags in it.</div>
      <div><b>Momentum α</b>The fraction of the last step that is added to the new step (usually 0.9).</div>
      <div><b>Schedule</b>A rule that lowers η as training goes on.</div>
      <div><b>Adaptive rate</b>A separate, automatically chosen step size for each weight (AdaGrad, RMSProp, Adam).</div>
      <div><b>Bias correction</b>Adam's fix for averages that start at 0 and are too small in the first steps.</div>
      <div><b>Normalisation</b>Rescaling inputs (or layer outputs) to mean 0 and spread 1.</div>
      <div><b>Gradient clipping</b>Shrinking a too-large gradient to a maximum length.</div>
    </div>
    <div class="remember"><b>Our goal:</b> name each problem of plain backprop, give the fix with its formula, compute one or two update steps by hand (exam), and implement the optimisers in Python.</div>`,
    tb: `
    <p class="big">Backpropagation (Topics 42–43) ovvoru weight-oda gradient ${T(R`g = \partial E/\partial w`)} kudukkum. Adha epdi use pannanum nu <b>optimiser</b> mudivu pannum. Plain gradient descent ${T(R`w \leftarrow w - \eta g`)} use pannum; indha topic better rules pathi.</p>
    <div class="glossary">
      <div><b>Epoch</b>Mottha training set network vazhiya oru thadava poradhu.</div>
      <div><b>Batch / stochastic / mini-batch GD</b>Ella N examples-ku appuram / ovvoru example-ku appuram / chinna group-ku appuram (e.g. 32) update.</div>
      <div><b>Learning rate η</b>Step size: −g vazhiya evlo dhooram nagaroam.</div>
      <div><b>Convergence</b>Weights settle aagi loss kuraiyaradhu nikkum.</div>
      <div><b>Plateau</b>Akalamaana, kittatthatta flat area: g ≈ 0, so steps romba chinnadhu.</div>
      <div><b>Saddle point</b>Oru direction-la minimum, innoru direction-la maximum aana point; angeyum g = 0.</div>
      <div><b>Local minimum</b>Pakkathula irukuradha vida thaazhvaana pallam, aana ellathaiyum vida thaazhvaanadhu illa.</div>
      <div><b>Ravine</b>Neelamaana kurugalaana valley: kurukka romba saivu, neelatthula mella. GD adhula zig-zag aagum.</div>
      <div><b>Momentum α</b>Pona step-la evlo pangu pudhu step-oda serudhu (usually 0.9).</div>
      <div><b>Schedule</b>Training poga poga η-a kuraikkura rule.</div>
      <div><b>Adaptive rate</b>Ovvoru weight-kkum thani-aa, automatic-aa choose aagura step size (AdaGrad, RMSProp, Adam).</div>
      <div><b>Bias correction</b>0-la start aagi modhal steps-la romba chinnadha irukura averages-ku Adam-oda fix.</div>
      <div><b>Normalisation</b>Inputs-a (illa layer outputs-a) mean 0, spread 1-ku rescale panradhu.</div>
      <div><b>Gradient clipping</b>Romba periya gradient-a oru maximum neelathukku surukkuradhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> plain backprop-oda ovvoru problem-kkum peru sollanum, fix-a formula-oda kudukkanum, oru rendu update steps kaila compute pannanum (exam), optimisers-a Python-la ezhudhanum.</div>`,
    help: { say: 'Backprop computes g; the optimiser turns g into a weight change. Different optimisers differ only in how they compute that change.',
      words: [['Optimiser', L2s('the rule that turns gradients into weight changes', 'gradients-a weight changes-aa maathura rule')], ['Hyper-parameter', L2s('a setting we choose (η, α, β), not learned', 'naama choose pannura setting (η, α, β), learn aagaadhu')]],
      steps: [['N = 1000 examples, batch GD: updates per epoch.', R`1`], ['Stochastic GD: one update per example.', R`1000`], ['Mini-batch of 32.', R`\lceil 1000/32 \rceil = 32`], ['Plain update with g = 0.4, η = 0.1, w = 0.5.', R`w = 0.5 - 0.1 \times 0.4 = 0.46`]],
      answer: 'The gradient is the same; the optimiser and the batch size decide how it is used.',
      tg: { say: 'Backprop g kandupidikkum; optimiser g-a weight change-aa maathum. Optimisers andha change-a epdi kandupidikkudhu nu mattum dhaan vithyaasam.',
        steps: ['N = 1000 examples, batch GD: epoch-ku updates.', 'Stochastic GD: example-ku oru update.', '32-oda mini-batch.', 'g = 0.4, η = 0.1, w = 0.5-oda plain update.'],
        answer: 'Gradient same; adha epdi use pannanum nu optimiser-um batch size-um mudivu pannum.' } } },

  { k: 'The problems', t: 'Six problems of plain backpropagation', b: `
    <p class="big">Plain backprop with a fixed η works on easy problems, but real error surfaces are not a smooth bowl. Six things go wrong:</p>
    ${PROB_TABLE(true)}
    <p><b>Saddle point.</b> For ${T(R`E = x^2 - y^2`)} the gradient ${T('(2x, -2y)')} is 0 at (0, 0), yet it is not a minimum: going along y lowers E. Plain GD that starts exactly on the x-axis stays stuck; any small push (noise from mini-batches, momentum) lets it escape.</p>
    <div class="remember"><b>Remember for the exam:</b> slow convergence, choice of η, local minima / plateaus / saddle points, ravines (oscillation), vanishing / exploding gradients, overfitting. Each has a named fix.</div>`,
    tb: `
    <p class="big">Fixed η-oda plain backprop easy problems-la work aagum, aana real error surfaces smooth bowl illa. Aaru vishayam thappaa pogum:</p>
    ${PROB_TABLE(false)}
    <p><b>Saddle point.</b> ${T(R`E = x^2 - y^2`)}-ku gradient ${T('(2x, -2y)')} (0, 0)-la 0, aana adhu minimum illa: y vazhiya pona E kuraiyum. Sariyaa x-axis mela start aana plain GD maattikkum; edhaavadhu chinna thalli (mini-batch noise, momentum) irundhaa thappikkum.</p>
    <div class="remember"><b>Exam-ku nyaabagam:</b> slow convergence, η choice, local minima / plateaus / saddle points, ravines (oscillation), vanishing / exploding gradients, overfitting. Ovvonnukkum oru peru irukura fix irukku.</div>`,
    help: { say: 'Each problem can be seen in a number: how the loss moves, how big the gradient is, how train and test accuracy differ.',
      words: [['Diverge', L2s('the loss grows instead of falling', 'loss kuraiyaama yerum')], ['Exploding gradient', L2s('gradients multiplied by numbers > 1 over many layers become huge', 'pala layers-la > 1 numbers-aal multiply aagi gradients romba periyadhaagum')]],
      formula: [[R`\prod_{l=1}^{L} f'(z_l)\ \text{(vanishing if each} < 1\text{, exploding if each} > 1)`, L2s('gradient factor through L layers (Topic 33)', 'L layers vazhiya gradient factor (Topic 33)')]],
      steps: [['Ten sigmoid layers at their best slope 0.25.', R`0.25^{10} = 9.54 \times 10^{-7}`], ['Ten layers each multiplying by 1.5.', R`1.5^{10} = 57.67`], ['Ravine x² + 10y², η = 0.09: y is multiplied by 1 − 20η each step.', R`1 - 1.8 = -0.8:\ 1,\ -0.8,\ 0.64,\ -0.512`], ['Saddle of x² − y² at (0, 0).', R`g = (0, 0)\ \text{but not a minimum}`]],
      answer: 'Vanishing 9.5 × 10⁻⁷, exploding 57.7, ravine factor −0.8 (zig-zag), saddle gradient 0.',
      tg: { say: 'Ovvoru problem-aiyum oru number-la paakkalaam: loss epdi nagarudhu, gradient evlo periyadhu, train-test accuracy evlo vithyaasam.',
        steps: ['Best slope 0.25-la pathu sigmoid layers.', 'Ovvonnum 1.5-aal multiply pannura pathu layers.', 'Ravine x² + 10y², η = 0.09: ovvoru step-um y 1 − 20η-aal multiply.', '(0, 0)-la x² − y² saddle.'],
        answer: 'Vanishing 9.5 × 10⁻⁷, exploding 57.7, ravine factor −0.8 (zig-zag), saddle gradient 0.' } },
    check: { q: 'Training loss keeps falling but test accuracy drops from 90 % to 80 %. Which problem is it?', opts: ['Vanishing gradient', 'Overfitting', 'Learning rate too small'], ans: 1,
      why: 'The network is memorising the training set. Fixes: weight decay, dropout, early stopping (previewed here, details in Topic 45).', hint: 'Good on training data, worse on new data.',
      tg: { q: 'Training loss kuraiyudhu, aana test accuracy 90 %-la irundhu 80 %-ku iranguthu. Endha problem?', why: 'Network training set-a mugappaadam pannudhu. Fixes: weight decay, dropout, early stopping (inga preview, details Topic 45).', hint: 'Training data-la nalla, pudhu data-la mosam.' } } },

  { k: 'New word', t: 'The ravine and the learning rate: why plain GD zig-zags', b: `
    ${wordBox('Ravine', 'A long, narrow valley in the error surface: steep walls across, a gentle floor along. A step that suits the floor is far too big for the walls.', `${T(R`f(x, y) = x^2 + 10y^2`)}: curvature 2 along x, 20 across y. GD: ${T(R`x \leftarrow (1 - 2\eta)x,\ \ y \leftarrow (1 - 20\eta)y`)}.`, 'Inputs on very different scales (age 20–60 vs salary 20 000–2 00 000) create ravines. Then plain backprop must use a tiny η and crawls along the floor.', { plain: 'Error surface-la neelamaana, kurugalaana valley: kurukka saivaana suvar, neelatthula mella tharai. Tharai-ku porundhura step suvar-ku romba periyadhu.', ml: 'Romba vera vera scale-la irukura inputs (vayasu 20–60 vs sambalam 20 000–2 00 000) ravines-a undaakkum. Appo plain backprop romba chinna η use panni tharai vazhiya oorum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="ravine"></div>
    <p>${L2s(`From (−4, 1): with η = 0.09 the y-factor is 1 − 20(0.09) = −0.8, so y flips sign every step: 1 → −0.8 → 0.64 → −0.512 (zig-zag), while x shrinks only by 0.82: −4 → −3.28 → −2.6896. With η = 0.05 the y-factor is 0 (y fixed in one step) and with η &gt; 0.1 it is below −1: the path <b>diverges</b>.`, `(−4, 1)-la irundhu: η = 0.09-la y-factor 1 − 20(0.09) = −0.8, so ovvoru step-um y sign maarum: 1 → −0.8 → 0.64 → −0.512 (zig-zag); x 0.82-aal mattum surungum: −4 → −3.28 → −2.6896. η = 0.05-la y-factor 0 (oru step-la y sari), η &gt; 0.1-la −1-ku keezha: path <b>diverge</b> aagum.`)}</p>`,
    derive: { title: 'The safe range of η on the ravine', steps: [
      ['Gradient of f = x² + 10y².', R`\nabla f = (2x,\ 20y)`], ['One GD step on y.', R`y_{new} = y - \eta(20y) = (1 - 20\eta)\,y`],
      ['y shrinks only if the factor has size below 1.', R`|1 - 20\eta| < 1 \iff 0 < \eta < 0.1`], ['The factor is negative (y changes sign: zig-zag) when', R`1 - 20\eta < 0 \iff \eta > 0.05`],
      ['The same for x (curvature 2).', R`|1 - 2\eta| < 1 \iff \eta < 1`], ['So the steep direction sets the limit, and the gentle direction then moves slowly.', R`\eta < 0.1 \Rightarrow x\text{-factor} \ge 0.8`]],
      tg: { title: 'Ravine-la η-oda safe range', steps: ['f = x² + 10y²-oda gradient.', 'y mela oru GD step.', 'Factor-oda size 1-ku keezha irundhaa mattum y surungum.', 'Factor negative (y sign maarum: zig-zag) eppo na', 'x-kkum adhe (curvature 2).', 'So saivaana direction limit-a set pannum, mella direction appo slow-aa nagarum.'] } },
    help: { say: 'GD multiplies each coordinate by (1 − η × curvature). Large curvature needs a small η; then the small-curvature direction moves slowly. That mismatch is the ravine problem.',
      words: [['Curvature', L2s('how fast the slope changes; here the number in front of x² and y², times 2', 'slope evlo vegamaa maarudhu; inga x², y² munnaadi irukura number × 2')], ['Zig-zag', L2s('the coordinate changes sign every step', 'ovvoru step-um coordinate sign maarum')]],
      formula: [[R`y \leftarrow (1 - 20\eta)\,y,\qquad x \leftarrow (1 - 2\eta)\,x`, L2s('GD on x² + 10y²', 'x² + 10y²-la GD')]],
      symbols: [[T(R`\eta`), L2s('learning rate', 'learning rate'), '0.09'], [T('(x_0, y_0)'), L2s('start', 'start'), '(−4, 1)']],
      steps: [['Factors for η = 0.09.', R`1 - 20(0.09) = -0.8,\quad 1 - 2(0.09) = 0.82`], ['Step 1.', R`(-4, 1) \to (-3.28,\ -0.8)`], ['Step 2.', R`(-3.28, -0.8) \to (-2.6896,\ 0.64)`], ['η = 0.105: y-factor −1.1, so |y| grows.', R`1 \to -1.1 \to 1.21 \to \dots`]],
      answer: 'η = 0.09 zig-zags (factor −0.8) but converges; η = 0.105 diverges (factor −1.1). Safe: η < 0.1; smooth: η ≤ 0.05.',
      tg: { say: 'GD ovvoru coordinate-aiyum (1 − η × curvature)-aal multiply pannum. Periya curvature-ku chinna η venum; appo chinna-curvature direction slow-aa nagarum. Andha mismatch dhaan ravine problem.',
        steps: ['η = 0.09-ku factors.', 'Step 1.', 'Step 2.', 'η = 0.105: y-factor −1.1, so |y| yerum.'],
        answer: 'η = 0.09 zig-zag (factor −0.8) aana converge; η = 0.105 diverge (factor −1.1). Safe: η < 0.1; smooth: η ≤ 0.05.' } },
    check: { q: 'On f = x² + 10y², plain GD uses η = 0.12. What happens to y?', opts: ['It shrinks smoothly', 'It zig-zags but shrinks', 'It zig-zags and grows: divergence'], ans: 2,
      why: '1 − 20(0.12) = −1.4. Its size is above 1, so |y| is multiplied by 1.4 every step and flips sign: 1, −1.4, 1.96, …', hint: 'Compute 1 − 20η.',
      tg: { q: 'f = x² + 10y²-la plain GD η = 0.12 use pannudhu. y-ku enna aagum?', why: '1 − 20(0.12) = −1.4. Size 1-a vida adhigam, so ovvoru step-um |y| 1.4-aal multiply aagi sign maarum: 1, −1.4, 1.96, …', hint: '1 − 20η compute pannunga.' } } },

  { k: 'New word', t: 'Momentum: a ball rolling downhill', b: `
    ${wordBox('Momentum', 'Do not forget the last step. Add a big part (α, e.g. 0.9) of the previous step to the new one, like a ball that keeps rolling.', `${T(R`\Delta w(t) = -\eta\,\frac{\partial E}{\partial w} + \alpha\,\Delta w(t-1),\qquad w(t+1) = w(t) + \Delta w(t)`)}`, 'Steps that point the same way add up (faster on long slopes, up to 1/(1 − α) = 10 times for α = 0.9). Steps that flip sign cancel (less zig-zag in ravines). It can roll over small bumps and plateaus.', { plain: 'Pona step-a marakkaadheenga. Pona step-la periya pangu (α, e.g. 0.9)-va pudhu step-oda serunga, urundu pogura ball maadhiri.', ml: 'Orey pakkam point pannura steps add aagum (neelamaana slope-la fast, α = 0.9-ku 1/(1 − α) = 10 madangu varaikkum). Sign maarura steps cancel aagum (ravine-la zig-zag kammi). Chinna bumps, plateaus-a thaandi urulum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="momentum"></div>
    <p>${L2s(`Worked on ${T(R`E(w) = w^2`)}, w(0) = 1, η = 0.1, α = 0.9. <b>Step 1:</b> g = 2, Δw = −0.1(2) + 0.9(0) = −0.2, w = 0.8. <b>Step 2:</b> g = 1.6, Δw = −0.16 + 0.9(−0.2) = −0.34, w = 0.46. Plain GD is only at 0.64. Step 3 gives 0.062, step 4 overshoots to −0.3086: a ball can roll past the bottom and come back.`, `${T(R`E(w) = w^2`)}-la work out, w(0) = 1, η = 0.1, α = 0.9. <b>Step 1:</b> g = 2, Δw = −0.1(2) + 0.9(0) = −0.2, w = 0.8. <b>Step 2:</b> g = 1.6, Δw = −0.16 + 0.9(−0.2) = −0.34, w = 0.46. Plain GD 0.64-la dhaan. Step 3 0.062, step 4 −0.3086-ku overshoot: ball adiyai thaandi urundu thirumba varalaam.`)}</p>`,
    help: { say: 'The new step = the usual gradient step + α times the old step. With α = 0 it is plain GD.',
      words: [['Velocity v', L2s('another name for Δw, the running step', 'Δw-ku innoru peru, odikitte irukura step')], ['α (momentum coefficient)', L2s('how much of the old step is kept: 0 = none, 0.9 = most', 'pazhaya step-la evlo vechukkurom: 0 = edhuvum illa, 0.9 = perumbaalum')]],
      formula: [[R`\Delta w(t) = -\eta g(t) + \alpha\,\Delta w(t-1)`, L2s('generalised delta rule with momentum (Rumelhart et al.)', 'momentum-oda generalised delta rule (Rumelhart et al.)')], [R`\text{steady } g:\ \Delta w \to \frac{-\eta g}{1-\alpha}`, L2s('terminal speed: 10 × the plain step when α = 0.9', 'terminal speed: α = 0.9-ku plain step × 10')]],
      symbols: [[T(R`\eta`), L2s('learning rate', 'learning rate'), '0.1'], [T(R`\alpha`), L2s('momentum', 'momentum'), '0.9'], [T('w(0)'), L2s('start weight', 'start weight'), '1']],
      steps: [['Step 1: gradient and step (no old step yet).', R`g = 2,\ \Delta w(1) = -0.2 + 0 = -0.2,\ w = 0.8`], ['Step 2: gradient.', R`g = 2(0.8) = 1.6`], ['Step 2: step.', R`\Delta w(2) = -0.1(1.6) + 0.9(-0.2) = -0.16 - 0.18 = -0.34`], ['Step 2: new weight.', R`w = 0.8 - 0.34 = 0.46`], ['Compare plain GD after two steps.', R`1 \to 0.8 \to 0.64`]],
      answer: 'Momentum: w = 0.8 then 0.46. Plain GD: 0.8 then 0.64.',
      tg: { say: 'Pudhu step = saadhaarana gradient step + α × pazhaya step. α = 0-na plain GD.',
        steps: ['Step 1: gradient, step (innum pazhaya step illa).', 'Step 2: gradient.', 'Step 2: step.', 'Step 2: pudhu weight.', 'Rendu steps-ku appuram plain GD-oda compare.'],
        answer: 'Momentum: w = 0.8, appuram 0.46. Plain GD: 0.8, appuram 0.64.' } },
    check: { q: 'η = 0.1, α = 0.9, previous step Δw = −0.2, current gradient g = 1.6. What is the new step Δw?', opts: ['−0.16', '−0.34', '−0.02'], ans: 1,
      why: 'Δw = −ηg + αΔw_old = −0.16 + 0.9 × (−0.2) = −0.16 − 0.18 = −0.34.', hint: 'Gradient part plus 0.9 times the old step.',
      tg: { q: 'η = 0.1, α = 0.9, pona step Δw = −0.2, ippo gradient g = 1.6. Pudhu step Δw enna?', why: 'Δw = −ηg + αΔw_old = −0.16 + 0.9 × (−0.2) = −0.16 − 0.18 = −0.34.', hint: 'Gradient part plus 0.9 × pazhaya step.' } } },

  { k: 'Momentum in a ravine', t: 'Why momentum damps the zig-zag, and Nesterov looks ahead', b: `
    <p class="big">In a ravine the across-the-valley gradient flips sign every step (+, −, +, −); the along-the-valley gradient keeps the same sign. Momentum adds up past steps, so the flipping parts <b>cancel</b> and the steady part <b>builds up</b>.</p>
    <table class="t"><tr><th>x² + 10y², start (−4, 1), 50 steps</th><th>η</th><th>${T(R`\alpha`)}</th><th>final loss</th></tr>
      <tr><td>Plain GD</td><td>0.01</td><td>—</td><td>2.12 (slow)</td></tr>
      <tr><td>Momentum</td><td>0.01</td><td>0.9</td><td>0.0968</td></tr>
      <tr><td>Momentum</td><td>0.04</td><td>0.9</td><td>0.0247</td></tr>
      <tr><td>Nesterov</td><td>0.04</td><td>0.9</td><td>0.0000607</td></tr></table>
    <p><b>Nesterov accelerated gradient (NAG)</b> first jumps to where momentum would carry it, ${T(R`w + \alpha v`)}, and takes the gradient <b>there</b>:</p>
    <div class="fbox">${tex(R`v(t) = \alpha\,v(t-1) - \eta\,\nabla E\big(w + \alpha\,v(t-1)\big),\qquad w \leftarrow w + v(t)`)}</div>
    <p>On ${T(R`E = w^2`)}, w = 1, η = 0.1, α = 0.9: step 1 is the same (w = 0.8, v = −0.2). Step 2: look-ahead ${T(R`0.8 + 0.9(-0.2) = 0.62`)}, gradient 1.24, ${T(R`v = -0.18 - 0.124 = -0.304`)}, w = <b>0.496</b>. It brakes a little earlier than momentum (0.46), so it overshoots less.</p>
    <div class="remember"><b>Typical:</b> α = 0.9. Too small (0–0.5): little help. Too big (0.99): the ball never settles and keeps swinging.</div>`,
    tb: `
    <p class="big">Ravine-la valley kurukka irukura gradient ovvoru step-um sign maarum (+, −, +, −); valley neelatthula irukura gradient orey sign-la irukkum. Momentum pazhaya steps-a add pannum, so maarura parts <b>cancel</b> aagum, steady part <b>yerum</b>.</p>
    <table class="t"><tr><th>x² + 10y², start (−4, 1), 50 steps</th><th>η</th><th>${T(R`\alpha`)}</th><th>final loss</th></tr>
      <tr><td>Plain GD</td><td>0.01</td><td>—</td><td>2.12 (slow)</td></tr>
      <tr><td>Momentum</td><td>0.01</td><td>0.9</td><td>0.0968</td></tr>
      <tr><td>Momentum</td><td>0.04</td><td>0.9</td><td>0.0247</td></tr>
      <tr><td>Nesterov</td><td>0.04</td><td>0.9</td><td>0.0000607</td></tr></table>
    <p><b>Nesterov accelerated gradient (NAG)</b> modhalla momentum kondu pogura idathukku ${T(R`w + \alpha v`)} jump panni, <b>anga</b> gradient edukkum:</p>
    <div class="fbox">${tex(R`v(t) = \alpha\,v(t-1) - \eta\,\nabla E\big(w + \alpha\,v(t-1)\big),\qquad w \leftarrow w + v(t)`)}</div>
    <p>${T(R`E = w^2`)}-la, w = 1, η = 0.1, α = 0.9: step 1 same (w = 0.8, v = −0.2). Step 2: look-ahead ${T(R`0.8 + 0.9(-0.2) = 0.62`)}, gradient 1.24, ${T(R`v = -0.18 - 0.124 = -0.304`)}, w = <b>0.496</b>. Momentum-a (0.46) vida konjam seekiram brake podum, so overshoot kammi.</p>
    <div class="remember"><b>Typical:</b> α = 0.9. Romba chinnadhu (0–0.5): kammi udhavi. Romba periyadhu (0.99): ball settle aagaama aadikitte irukkum.</div>`,
    derive: { title: 'Why the step grows to 1/(1 − α) times', steps: [
      ['Suppose the gradient g stays the same for many steps.', R`\Delta w(t) = -\eta g + \alpha\,\Delta w(t-1)`], ['Unroll the recursion.', R`\Delta w(t) = -\eta g\,(1 + \alpha + \alpha^2 + \dots + \alpha^{t-1})`],
      ['Geometric series as t grows.', R`1 + \alpha + \alpha^2 + \dots = \frac{1}{1 - \alpha}`], ['Terminal step.', R`\Delta w_\infty = \frac{-\eta g}{1 - \alpha}`],
      ['For α = 0.9.', R`\frac{1}{1 - 0.9} = 10`], ['If g flips sign (+g, −g, +g, …) the series alternates and stays small.', R`1 - \alpha + \alpha^2 - \dots = \frac{1}{1 + \alpha} = 0.526`]],
      tg: { title: 'Step yen 1/(1 − α) madangu aagudhu', steps: ['Gradient g pala steps-ku maaraama irukku nu vechukkonga.', 'Recursion-a viri.', 't periyadhaaga geometric series.', 'Terminal step.', 'α = 0.9-ku.', 'g sign maarinaa (+g, −g, +g, …) series maari maari chinnadhaave irukkum.'] } },
    help: { say: 'Same-sign gradients accumulate to 10× (α = 0.9); alternating gradients shrink to about half. That is exactly what a ravine needs.',
      words: [['Look-ahead point', L2s('w + αv: where momentum alone would take us', 'w + αv: momentum mattum kondu pogura idam')]],
      formula: [[R`v(t) = \alpha v(t-1) - \eta \nabla E(w + \alpha v(t-1))`, L2s('Nesterov', 'Nesterov')]],
      steps: [['Nesterov step 1 (v = 0, so look-ahead = w = 1).', R`g = 2,\ v = -0.2,\ w = 0.8`], ['Step 2 look-ahead.', R`0.8 + 0.9(-0.2) = 0.62`], ['Gradient there.', R`2(0.62) = 1.24`], ['Velocity and weight.', R`v = 0.9(-0.2) - 0.1(1.24) = -0.304,\ w = 0.496`]],
      answer: 'Nesterov after two steps: 0.496 (momentum 0.46, plain 0.64).',
      tg: { say: 'Orey sign gradients 10× varaikkum serum (α = 0.9); maari maari varra gradients paadhi alavukku surungum. Ravine-ku sariyaa adhu dhaan venum.',
        steps: ['Nesterov step 1 (v = 0, so look-ahead = w = 1).', 'Step 2 look-ahead.', 'Anga gradient.', 'Velocity, weight.'],
        answer: 'Rendu steps-ku appuram Nesterov: 0.496 (momentum 0.46, plain 0.64).' } },
    check: { q: 'With α = 0.9 and a gradient that stays the same, the momentum step becomes about how many times the plain step?', opts: ['0.9 times', '1.9 times', '10 times'], ans: 2,
      why: 'The steps form 1 + α + α² + … = 1/(1 − α) = 1/0.1 = 10.', hint: 'Geometric series 1/(1 − α).',
      tg: { q: 'α = 0.9, gradient maaraama irundhaa, momentum step plain step-a vida evlo madangu aagum?', why: 'Steps 1 + α + α² + … = 1/(1 − α) = 1/0.1 = 10.', hint: 'Geometric series 1/(1 − α).' } } },

  { k: 'Learning-rate schedules', t: 'Big steps first, small steps later', b: `
    <p class="big">Topic 37 showed with the delta rule that a small η crawls and a large η overshoots. A large η moves fast early but bounces around the minimum later. A schedule starts with ${T(R`\eta_0`)} and <b>lowers η with the epoch t</b>.</p>
    <div class="fbox">${tex(R`\text{step: } \eta_t = \eta_0\, d^{\lfloor t/k \rfloor}\qquad \text{exponential: } \eta_t = \eta_0\, e^{-kt}\qquad 1/t:\ \eta_t = \frac{\eta_0}{1 + kt}`)}</div>
    <p>With ${T(R`\eta_0 = 0.1`)}: step decay halves every 10 epochs (d = 0.5, k = 10), exponential uses k = 0.05, 1/t uses k = 0.1.</p>
    ${SCHED_TABLE(true)}
    <ul class="pts"><li><b>Step decay</b>: simple, used with SGD + momentum for image models (e.g. ÷10 at epochs 30, 60, 90).</li><li><b>Exponential</b>: smooth, falls fast: at t = 100 only 0.00067.</li><li><b>1/t</b>: falls slowly (0.00909 at t = 100); classical theory for SGD.</li><li>Also used: <b>warm-up</b> (start small, rise for a few epochs) and cosine decay.</li></ul>`,
    tb: `
    <p class="big">Topic 37-la delta rule-oda paathom: chinna η oorum, periya η thaandum. Periya η modhalla fast-aa nagarum, aana appuram minimum-a suthi bounce aagum. Schedule ${T(R`\eta_0`)}-la start panni <b>epoch t-oda η-a kuraikkum</b>.</p>
    <div class="fbox">${tex(R`\text{step: } \eta_t = \eta_0\, d^{\lfloor t/k \rfloor}\qquad \text{exponential: } \eta_t = \eta_0\, e^{-kt}\qquad 1/t:\ \eta_t = \frac{\eta_0}{1 + kt}`)}</div>
    <p>${T(R`\eta_0 = 0.1`)}-oda: step decay ovvoru 10 epochs-kkum paadhi aagum (d = 0.5, k = 10), exponential k = 0.05, 1/t k = 0.1.</p>
    ${SCHED_TABLE(false)}
    <ul class="pts"><li><b>Step decay</b>: simple, image models-la SGD + momentum-oda (e.g. epochs 30, 60, 90-la ÷10).</li><li><b>Exponential</b>: smooth, vegamaa kuraiyum: t = 100-la 0.00067 dhaan.</li><li><b>1/t</b>: mella kuraiyum (t = 100-la 0.00909); SGD-ku classical theory.</li><li>Innum use aagudhu: <b>warm-up</b> (chinnadha start panni sila epochs yerum), cosine decay.</li></ul>`,
    help: { say: 'Plug the epoch t into the formula. ⌊t/10⌋ means "how many full blocks of 10 have passed".',
      words: [['⌊ ⌋ (floor)', L2s('round down to a whole number: ⌊2.5⌋ = 2', 'keezha whole number-ku round: ⌊2.5⌋ = 2')], ['Decay rate k', L2s('how fast η falls', 'η evlo vegamaa kuraiyum')]],
      formula: [[R`\eta_t = \eta_0\,0.5^{\lfloor t/10 \rfloor}`, L2s('step decay', 'step decay')], [R`\eta_t = \eta_0 e^{-kt}`, L2s('exponential decay', 'exponential decay')], [R`\eta_t = \eta_0/(1 + kt)`, L2s('1/t decay', '1/t decay')]],
      steps: [['Step decay at t = 25.', R`\lfloor 25/10 \rfloor = 2:\ 0.1 \times 0.5^2 = 0.025`], ['Exponential at t = 20.', R`0.1\,e^{-1} = 0.1 \times 0.3679 = 0.03679`], ['1/t at t = 20.', R`0.1 / (1 + 2) = 0.03333`], ['Step decay at t = 50.', R`0.1 \times 0.5^5 = 0.003125`]],
      answer: 't = 20: step 0.025, exponential 0.0368, 1/t 0.0333.',
      tg: { say: 'Epoch t-a formula-la podunga. ⌊t/10⌋ na "evlo full 10-blocks mudinjirukku".',
        steps: ['t = 25-la step decay.', 't = 20-la exponential.', 't = 20-la 1/t.', 't = 50-la step decay.'],
        answer: 't = 20: step 0.025, exponential 0.0368, 1/t 0.0333.' } },
    check: { q: 'η₀ = 0.1 and the rate halves every 10 epochs. What is η at epoch 35?', opts: ['0.0125', '0.025', '0.05'], ans: 0,
      why: '⌊35/10⌋ = 3 halvings: 0.1 × 0.5³ = 0.1 × 0.125 = 0.0125.', hint: 'Count the full blocks of 10: 3.',
      tg: { q: 'η₀ = 0.1, ovvoru 10 epochs-kkum rate paadhi aagudhu. Epoch 35-la η enna?', why: '⌊35/10⌋ = 3 thadava paadhi: 0.1 × 0.5³ = 0.1 × 0.125 = 0.0125.', hint: 'Full 10-blocks ennunga: 3.' } } },

  { k: 'Adaptive rates', t: 'AdaGrad and RMSProp: a step size for each weight', b: `
    <p class="big">In a ravine one weight has a huge gradient and another a tiny one. <b>Adaptive</b> methods divide each weight's step by the typical size of <b>its own</b> gradient: big gradients get smaller steps, small gradients get bigger steps.</p>
    <div class="fbox">${tex(R`\textbf{AdaGrad: } G \leftarrow G + g^2,\qquad w \leftarrow w - \frac{\eta}{\sqrt{G} + \epsilon}\,g`)}</div>
    <div class="fbox">${tex(R`\textbf{RMSProp: } s \leftarrow \rho\,s + (1-\rho)\,g^2,\qquad w \leftarrow w - \frac{\eta}{\sqrt{s} + \epsilon}\,g`)}</div>
    <p>ε (about 10⁻⁸) only prevents division by 0. <b>AdaGrad</b> adds up every g², so G only grows and the step shrinks for ever (good for rare features, bad for long training). <b>RMSProp</b> keeps a <b>moving average</b> (ρ = 0.9) of g², so it forgets old gradients and the step stays alive.</p>
    <table class="t"><tr><th>E = w², w = 1, η = 0.1</th><th>step 1</th><th>step 2</th></tr>
      <tr><td>AdaGrad</td><td>g = 2, G = 4, √G = 2, step 0.1 → w = <b>0.9</b></td><td>g = 1.8, G = 7.24, √G = 2.6907, step 0.0669 → w = <b>0.8331</b></td></tr>
      <tr><td>RMSProp (ρ = 0.9)</td><td>g = 2, s = 0.4, √s = 0.6325, step 0.3162 → w = <b>0.6838</b></td><td>g = 1.3675, s = 0.547, √s = 0.7396, step 0.1849 → w = <b>0.4989</b></td></tr></table>
    <div class="remember">On the ravine both weights then move at a similar speed, because each is divided by its own gradient size: the zig-zag disappears (try it in the Maths lab).</div>`,
    tb: `
    <p class="big">Ravine-la oru weight-ku romba periya gradient, innonnukku romba chinna gradient. <b>Adaptive</b> methods ovvoru weight step-aiyum <b>adhoda sondha</b> gradient-oda typical size-aal divide pannum: periya gradients-ku chinna steps, chinna gradients-ku periya steps.</p>
    <div class="fbox">${tex(R`\textbf{AdaGrad: } G \leftarrow G + g^2,\qquad w \leftarrow w - \frac{\eta}{\sqrt{G} + \epsilon}\,g`)}</div>
    <div class="fbox">${tex(R`\textbf{RMSProp: } s \leftarrow \rho\,s + (1-\rho)\,g^2,\qquad w \leftarrow w - \frac{\eta}{\sqrt{s} + \epsilon}\,g`)}</div>
    <p>ε (kittatthatta 10⁻⁸) 0-aal divide aagaama mattum thadukkum. <b>AdaGrad</b> ella g²-um add pannum, so G yerikitte irukkum, step eppovum surungum (rare features-ku nalladhu, neenda training-ku kettadhu). <b>RMSProp</b> g²-oda <b>moving average</b> (ρ = 0.9) vechukkum, so pazhaya gradients-a marandhudum, step uyiroda irukkum.</p>
    <table class="t"><tr><th>E = w², w = 1, η = 0.1</th><th>step 1</th><th>step 2</th></tr>
      <tr><td>AdaGrad</td><td>g = 2, G = 4, √G = 2, step 0.1 → w = <b>0.9</b></td><td>g = 1.8, G = 7.24, √G = 2.6907, step 0.0669 → w = <b>0.8331</b></td></tr>
      <tr><td>RMSProp (ρ = 0.9)</td><td>g = 2, s = 0.4, √s = 0.6325, step 0.3162 → w = <b>0.6838</b></td><td>g = 1.3675, s = 0.547, √s = 0.7396, step 0.1849 → w = <b>0.4989</b></td></tr></table>
    <div class="remember">Ravine-la appo rendu weights-um kittatthatta orey speed-la nagarum, yen na ovvonnum adhoda sondha gradient size-aal divide aagudhu: zig-zag poyidum (Maths lab-la try pannunga).</div>`,
    help: { say: 'Keep a running record of g² for each weight. Divide the step by its square root. AdaGrad sums (never forgets), RMSProp averages (forgets slowly).',
      words: [['Moving average', L2s('new average = ρ × old average + (1 − ρ) × new value', 'pudhu average = ρ × pazhaya average + (1 − ρ) × pudhu value')], ['ε (epsilon)', L2s('a tiny number so we never divide by zero', 'zero-aal divide aagaama irukka oru romba chinna number')]],
      formula: [[R`s \leftarrow \rho s + (1-\rho) g^2,\quad w \leftarrow w - \frac{\eta g}{\sqrt s + \epsilon}`, L2s('RMSProp', 'RMSProp')]],
      symbols: [[T(R`\rho`), L2s('decay of the average', 'average-oda decay'), '0.9'], [T('s'), L2s('average of g²', 'g²-oda average'), L2s('starts at 0', '0-la start')]],
      steps: [['RMSProp step 1: average.', R`s = 0.9(0) + 0.1(2^2) = 0.4`], ['Step size.', R`\frac{0.1 \times 2}{\sqrt{0.4}} = \frac{0.2}{0.6325} = 0.3162`], ['New weight.', R`w = 1 - 0.3162 = 0.6838`], ['Step 2.', R`g = 1.3675,\ s = 0.36 + 0.187 = 0.547,\ w = 0.6838 - \frac{0.13675}{0.7396} = 0.4989`]],
      answer: 'RMSProp: 0.6838 then 0.4989. AdaGrad: 0.9 then 0.8331 (its step shrinks).',
      tg: { say: 'Ovvoru weight-kkum g²-oda odura record vechukkonga. Step-a adhoda square root-aal divide pannunga. AdaGrad sum pannum (marakkaadhu), RMSProp average pannum (mella marakkum).',
        steps: ['RMSProp step 1: average.', 'Step size.', 'Pudhu weight.', 'Step 2.'],
        answer: 'RMSProp: 0.6838, appuram 0.4989. AdaGrad: 0.9, appuram 0.8331 (step surungudhu).' } },
    check: { q: 'Why does AdaGrad\'s learning effectively stop in long training, while RMSProp\'s does not?', opts: ['AdaGrad has no ε', 'AdaGrad\'s sum G only grows, so η/√G → 0; RMSProp uses a moving average that forgets', 'RMSProp uses a bigger η'], ans: 1,
      why: 'G = Σg² never decreases, so the effective rate η/√G keeps shrinking. RMSProp\'s s = ρs + (1 − ρ)g² stays near the recent size of g².', hint: 'Sum vs moving average.',
      tg: { q: 'Neenda training-la AdaGrad learning yen nikkudhu, RMSProp yen nikkala?', why: 'G = Σg² kuraiyave kuraiyaadhu, so effective rate η/√G surungikitte irukkum. RMSProp s = ρs + (1 − ρ)g² recent g² size kitta irukkum.', hint: 'Sum vs moving average.' } } },

  { k: 'New word', t: 'Adam: momentum + RMSProp + bias correction', b: `
    ${wordBox('Adam (adaptive moment estimation)', 'Keep two running averages for every weight: the average gradient (direction, like momentum) and the average squared gradient (size, like RMSProp). Step = average direction ÷ typical size.', `${T(R`m_t = \beta_1 m_{t-1} + (1-\beta_1) g_t,\ \ v_t = \beta_2 v_{t-1} + (1-\beta_2) g_t^2,\ \ \hat m_t = \frac{m_t}{1-\beta_1^t},\ \ \hat v_t = \frac{v_t}{1-\beta_2^t},\ \ w \leftarrow w - \eta\frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}`)}`, 'The default optimiser of deep learning: η = 0.001, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸ work for most problems with little tuning. Each weight gets a step of size about η, whatever the scale of its gradient.', { plain: 'Ovvoru weight-kkum rendu odura averages: average gradient (direction, momentum maadhiri), average squared gradient (size, RMSProp maadhiri). Step = average direction ÷ typical size.', ml: 'Deep learning-oda default optimiser: η = 0.001, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸ kammi tuning-laye perumbaalum problems-ku work aagum. Gradient scale enna irundhaalum ovvoru weight-kkum kittatthatta η size step.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="adam"></div>
    <p>${L2s(`<b>Why bias correction?</b> m and v start at 0. After step 1, m = 0.1 g and v = 0.001 g²: both far too small (biased towards 0). Dividing by 1 − β₁ᵗ = 0.1 and 1 − β₂ᵗ = 0.001 restores the true size: m̂ = g, v̂ = g². Without it, step 1 on E = w² would be 0.1 × 0.2/√0.004 = <b>0.3162</b> instead of <b>0.1</b>. As t grows, βᵗ → 0 and the correction fades away.`, `<b>Bias correction yen?</b> m, v 0-la start aagum. Step 1-ku appuram m = 0.1 g, v = 0.001 g²: rendum romba chinnadhu (0 pakkam biased). 1 − β₁ᵗ = 0.1, 1 − β₂ᵗ = 0.001-aal divide panna sariyaana size thirumba varum: m̂ = g, v̂ = g². Adhu illaatti E = w²-la step 1 <b>0.1</b>-ku badhila 0.1 × 0.2/√0.004 = <b>0.3162</b> aagum. t yera yera βᵗ → 0, correction marainjidum.`)}</p>`,
    derive: { title: 'Adam, first two steps on E = w² (w = 1, η = 0.1, β₁ = 0.9, β₂ = 0.999)', steps: [
      ['Step 1: gradient.', R`g_1 = 2w = 2`], ['Step 1: averages (m₀ = v₀ = 0).', R`m_1 = 0.1 \times 2 = 0.2,\quad v_1 = 0.001 \times 4 = 0.004`],
      ['Step 1: bias correction.', R`\hat m_1 = \frac{0.2}{1 - 0.9} = 2,\quad \hat v_1 = \frac{0.004}{1 - 0.999} = 4`], ['Step 1: update.', R`w = 1 - 0.1 \times \frac{2}{\sqrt 4 + 10^{-8}} = 1 - 0.1 = 0.9`],
      ['Step 2: gradient and averages.', R`g_2 = 1.8,\ m_2 = 0.9(0.2) + 0.1(1.8) = 0.36,\ v_2 = 0.999(0.004) + 0.001(3.24) = 0.007236`],
      ['Step 2: bias correction.', R`\hat m_2 = \frac{0.36}{1 - 0.81} = \frac{0.36}{0.19} = 1.8947,\quad \hat v_2 = \frac{0.007236}{1 - 0.998001} = 3.6198`],
      ['Step 2: update.', R`w = 0.9 - 0.1 \times \frac{1.8947}{\sqrt{3.6198}} = 0.9 - 0.1 \times \frac{1.8947}{1.9026} = 0.9 - 0.0996 = 0.8004`]],
      tg: { title: 'E = w²-la Adam modhal rendu steps (w = 1, η = 0.1, β₁ = 0.9, β₂ = 0.999)', steps: ['Step 1: gradient.', 'Step 1: averages (m₀ = v₀ = 0).', 'Step 1: bias correction.', 'Step 1: update.', 'Step 2: gradient, averages.', 'Step 2: bias correction.', 'Step 2: update.'] } },
    help: { say: 'Four lines per step: average of g, average of g², correct both, then step = η × m̂ / √v̂. The step is about η in size, so Adam moves w by roughly 0.1 per step here.',
      words: [['First moment m', L2s('running average of the gradient (direction)', 'gradient-oda odura average (direction)')], ['Second moment v', L2s('running average of the squared gradient (size)', 'squared gradient-oda odura average (size)')], ['Bias', L2s('a systematic error: here, averages too close to 0 at the start', 'oru systematic thappu: inga, start-la averages 0-ku romba pakkam')]],
      formula: [[R`\hat m_t = \frac{m_t}{1 - \beta_1^t},\quad \hat v_t = \frac{v_t}{1 - \beta_2^t}`, L2s('bias correction', 'bias correction')], [R`w \leftarrow w - \eta \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}`, L2s('Adam update', 'Adam update')]],
      symbols: [[T(R`\beta_1`), L2s('decay of m', 'm-oda decay'), '0.9'], [T(R`\beta_2`), L2s('decay of v', 'v-oda decay'), '0.999'], [T(R`\eta`), L2s('learning rate', 'learning rate'), '0.1'], [T('t'), L2s('step number, from 1', 'step number, 1-la irundhu'), '1, 2']],
      steps: [['Step 1 averages.', R`m_1 = 0.2,\ v_1 = 0.004`], ['Step 1 corrected and update.', R`\hat m_1 = 2,\ \hat v_1 = 4,\ w = 0.9`], ['Step 2 averages.', R`m_2 = 0.36,\ v_2 = 0.007236`], ['Step 2 corrected and update.', R`\hat m_2 = 1.8947,\ \hat v_2 = 3.6198,\ w = 0.8004`]],
      answer: 'Adam: w = 0.9 after step 1 and 0.8004 after step 2.',
      tg: { say: 'Step-ku naalu lines: g-oda average, g²-oda average, rendaiyum correct pannu, appuram step = η × m̂ / √v̂. Step size kittatthatta η, so inga Adam ovvoru step-um w-a kittatthatta 0.1 nagarthum.',
        steps: ['Step 1 averages.', 'Step 1 correct, update.', 'Step 2 averages.', 'Step 2 correct, update.'],
        answer: 'Adam: step 1-ku appuram w = 0.9, step 2-ku appuram 0.8004.' } },
    check: { q: 'Adam, step t = 1, β₁ = 0.9, gradient g = 2, m₀ = 0. What is the bias-corrected m̂₁?', opts: ['0.2', '2', '1.8'], ans: 1,
      why: 'm₁ = 0.9 × 0 + 0.1 × 2 = 0.2, and m̂₁ = 0.2 / (1 − 0.9¹) = 0.2 / 0.1 = 2: exactly the gradient.', hint: 'Divide m₁ by 1 − β₁.',
      tg: { q: 'Adam, step t = 1, β₁ = 0.9, gradient g = 2, m₀ = 0. Bias-correct panna m̂₁ enna?', why: 'm₁ = 0.9 × 0 + 0.1 × 2 = 0.2, m̂₁ = 0.2 / (1 − 0.9¹) = 0.2 / 0.1 = 2: sariyaa gradient.', hint: 'm₁-a 1 − β₁-aal divide pannunga.' } } },

  { k: 'Batch size', t: 'Batch, stochastic and mini-batch gradient descent', b: `
    <p class="big">The true gradient is the average over all N training examples. We can compute it exactly (batch), estimate it from one example (stochastic) or from a small group (mini-batch).</p>
    <div class="fbox">${tex(R`g_{batch} = \frac{1}{N}\sum_{i=1}^{N} \nabla E_i,\qquad g_{SGD} = \nabla E_i,\qquad g_{mini} = \frac{1}{B}\sum_{i \in \text{batch}} \nabla E_i`)}</div>
    <table class="t"><tr><th></th><th>Batch GD</th><th>Stochastic GD</th><th>Mini-batch GD</th></tr>
      <tr><td>Examples per update</td><td>N (all)</td><td>1</td><td>B (32–256)</td></tr>
      <tr><td>Updates per epoch, N = 1000, B = 32</td><td>1</td><td>1000</td><td>⌈1000/32⌉ = 32</td></tr>
      <tr><td>Path</td><td>smooth, exact</td><td>very noisy</td><td>a little noisy</td></tr>
      <tr><td>Speed / memory</td><td>slow per update, needs all data in memory</td><td>fast updates, no vectorisation</td><td>fast on GPUs (vectorised), fits in memory</td></tr>
      <tr><td>Escapes saddles / shallow minima</td><td>no</td><td>yes (noise)</td><td>yes</td></tr></table>
    <div class="remember">In practice everyone uses <b>mini-batches</b>, and people often still call it "SGD". scikit-learn: <code>MLPClassifier(batch_size=32)</code>. Shuffle the data every epoch so batches differ.</div>`,
    tb: `
    <p class="big">Unmaiyaana gradient ella N training examples mela average. Adha exact-aa kandupidikkalaam (batch), oru example-la irundhu estimate pannalaam (stochastic), illa chinna group-la irundhu (mini-batch).</p>
    <div class="fbox">${tex(R`g_{batch} = \frac{1}{N}\sum_{i=1}^{N} \nabla E_i,\qquad g_{SGD} = \nabla E_i,\qquad g_{mini} = \frac{1}{B}\sum_{i \in \text{batch}} \nabla E_i`)}</div>
    <table class="t"><tr><th></th><th>Batch GD</th><th>Stochastic GD</th><th>Mini-batch GD</th></tr>
      <tr><td>Update-ku examples</td><td>N (ellam)</td><td>1</td><td>B (32–256)</td></tr>
      <tr><td>Epoch-ku updates, N = 1000, B = 32</td><td>1</td><td>1000</td><td>⌈1000/32⌉ = 32</td></tr>
      <tr><td>Path</td><td>smooth, exact</td><td>romba noisy</td><td>konjam noisy</td></tr>
      <tr><td>Speed / memory</td><td>update-ku slow, ella data-um memory-la venum</td><td>fast updates, vectorisation illa</td><td>GPU-la fast (vectorised), memory-la adangum</td></tr>
      <tr><td>Saddles / shallow minima-la irundhu thappikkum</td><td>illa</td><td>aam (noise)</td><td>aam</td></tr></table>
    <div class="remember">Practice-la ellarum <b>mini-batches</b> dhaan use pannuvaanga, aana adhaiyum "SGD" nu dhaan solluvaanga. scikit-learn: <code>MLPClassifier(batch_size=32)</code>. Ovvoru epoch-um data-va shuffle pannunga, appo batches maarum.</div>`,
    help: { say: 'Updates per epoch = ⌈N / B⌉. Bigger B: fewer, smoother updates; smaller B: more, noisier updates.',
      words: [['⌈ ⌉ (ceiling)', L2s('round up: ⌈31.25⌉ = 32 (the last batch is smaller)', 'mela round: ⌈31.25⌉ = 32 (kadaisi batch chinnadhu)')], ['Vectorised', L2s('done for many examples at once with matrix operations', 'matrix operations-aal pala examples-ku orey nerathula')]],
      formula: [[R`\text{updates per epoch} = \lceil N/B \rceil`, L2s('mini-batch count', 'mini-batch ennikkai')]],
      steps: [['N = 1000, B = 32.', R`1000/32 = 31.25 \Rightarrow 32`], ['Last batch size.', R`1000 - 31 \times 32 = 8`], ['N = 50 000, B = 100, 10 epochs.', R`500 \times 10 = 5000\ \text{updates}`], ['Batch GD for 10 epochs.', R`10\ \text{updates}`]],
      answer: '32 mini-batches per epoch (31 of 32 and one of 8); 5000 updates for 50 000 examples, B = 100, 10 epochs.',
      tg: { say: 'Epoch-ku updates = ⌈N / B⌉. Periya B: kammi, smooth updates; chinna B: adhigam, noisy updates.',
        steps: ['N = 1000, B = 32.', 'Kadaisi batch size.', 'N = 50 000, B = 100, 10 epochs.', '10 epochs-ku batch GD.'],
        answer: 'Epoch-ku 32 mini-batches (31 × 32, oru 8); 50 000 examples, B = 100, 10 epochs-ku 5000 updates.' } },
    check: { q: 'N = 640 training examples, mini-batch size B = 64. How many weight updates happen in one epoch?', opts: ['1', '10', '640'], ans: 1,
      why: '640 / 64 = 10 mini-batches, one update each. Batch GD would give 1, stochastic GD 640.', hint: 'N ÷ B.',
      tg: { q: 'N = 640 training examples, mini-batch size B = 64. Oru epoch-la evlo weight updates?', why: '640 / 64 = 10 mini-batches, ovvonnukkum oru update. Batch GD 1, stochastic GD 640.', hint: 'N ÷ B.' } } },

  { k: 'Better starts', t: 'Initialisation, input normalisation and batch normalisation', b: `
    <p class="big">Many problems vanish if training <b>starts</b> in a good place and the numbers flowing through the network keep a sensible size.</p>
    <p><b>1 · Weight initialisation (Topic 40).</b> Random weights with a variance matched to the layer size keep signals from shrinking or blowing up:</p>
    <div class="fbox">${tex(R`\text{Xavier (tanh, sigmoid): } \mathrm{Var}(w) = \frac{2}{n_{in} + n_{out}}\qquad \text{He (ReLU): } \mathrm{Var}(w) = \frac{2}{n_{in}}`)}</div>
    <p>A layer with ${T(R`n_{in} = 100,\ n_{out} = 50`)}: Xavier std ${T(R`\sqrt{2/150} = 0.1155`)}; He std ${T(R`\sqrt{2/100} = 0.1414`)}. All-zero weights are wrong: every neuron would learn the same thing.</p>
    <p><b>2 · Input normalisation.</b> Rescale each input to mean 0, standard deviation 1: ${T(R`x' = (x - \mu)/\sigma`)}. Height 185 cm with μ = 170, σ = 10 becomes 1.5. Features on similar scales turn a ravine into a round bowl, so one η suits every weight.</p>
    <p><b>3 · Batch normalisation (brief).</b> Do the same <b>inside</b> the network, for each mini-batch, then let the network rescale with two learned numbers γ, β:</p>
    <div class="fbox">${tex(R`\hat x_i = \frac{x_i - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y_i = \gamma\,\hat x_i + \beta`)}</div>
    <p>Batch (2, 4, 6): ${T(R`\mu_B = 4,\ \sigma_B^2 = \frac{4 + 0 + 4}{3} = 2.6667`)}, so ${T(R`\hat x = (-1.2247,\ 0,\ 1.2247)`)}. It allows larger η and reduces vanishing gradients.</p>`,
    tb: `
    <p class="big">Training nalla idathula <b>start</b> aagi, network vazhiya pogura numbers sariyaana size-la irundhaa, pala problems marainjidum.</p>
    <p><b>1 · Weight initialisation (Topic 40).</b> Layer size-ku match aagura variance-oda random weights signals surungaama, vedikkaama vechukkum:</p>
    <div class="fbox">${tex(R`\text{Xavier (tanh, sigmoid): } \mathrm{Var}(w) = \frac{2}{n_{in} + n_{out}}\qquad \text{He (ReLU): } \mathrm{Var}(w) = \frac{2}{n_{in}}`)}</div>
    <p>${T(R`n_{in} = 100,\ n_{out} = 50`)} layer: Xavier std ${T(R`\sqrt{2/150} = 0.1155`)}; He std ${T(R`\sqrt{2/100} = 0.1414`)}. Ellam-zero weights thappu: ovvoru neuron-um adhe vishayatha learn pannum.</p>
    <p><b>2 · Input normalisation.</b> Ovvoru input-aiyum mean 0, standard deviation 1-ku rescale: ${T(R`x' = (x - \mu)/\sigma`)}. μ = 170, σ = 10-oda 185 cm uyaram 1.5 aagum. Orey maadhiri scale features ravine-a round bowl-aa maathum, so orey η ella weights-kkum porundhum.</p>
    <p><b>3 · Batch normalisation (surukkamaa).</b> Adhe vishayatha network-<b>kulla</b>, ovvoru mini-batch-kkum pannunga, appuram rendu learn aagura numbers γ, β-aal network rescale pannikkalaam:</p>
    <div class="fbox">${tex(R`\hat x_i = \frac{x_i - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y_i = \gamma\,\hat x_i + \beta`)}</div>
    <p>Batch (2, 4, 6): ${T(R`\mu_B = 4,\ \sigma_B^2 = \frac{4 + 0 + 4}{3} = 2.6667`)}, so ${T(R`\hat x = (-1.2247,\ 0,\ 1.2247)`)}. Periya η allow pannum, vanishing gradients kuraiyum.</p>`,
    help: { say: 'Good starting weights (Xavier/He), inputs on the same scale, and normalised layer outputs keep every layer in its useful range.',
      words: [['Standard deviation σ', L2s('typical distance from the mean', 'mean-la irundhu typical dhooram')], ['n_in, n_out', L2s('number of inputs and outputs of the layer (fan-in, fan-out)', 'layer-oda inputs, outputs ennikkai (fan-in, fan-out)')]],
      formula: [[R`\sigma_{Xavier} = \sqrt{\tfrac{2}{n_{in} + n_{out}}},\ \sigma_{He} = \sqrt{\tfrac{2}{n_{in}}}`, L2s('initial weight spread', 'initial weight spread')], [R`\hat x = \frac{x - \mu}{\sqrt{\sigma^2 + \epsilon}}`, L2s('normalise', 'normalise')]],
      steps: [['Xavier for 100 → 50.', R`\sqrt{2/150} = \sqrt{0.01333} = 0.1155`], ['He for 100 inputs.', R`\sqrt{0.02} = 0.1414`], ['Normalise 185 cm.', R`(185 - 170)/10 = 1.5`], ['Batch norm of (2, 4, 6).', R`\mu = 4,\ \sigma^2 = 2.6667,\ \sqrt{\cdot} = 1.633,\ \hat x_1 = -2/1.633 = -1.2247`]],
      answer: 'Xavier 0.1155, He 0.1414; normalised height 1.5; batch norm (−1.2247, 0, 1.2247).',
      tg: { say: 'Nalla start weights (Xavier/He), orey scale inputs, normalise panna layer outputs ovvoru layer-aiyum adhoda useful range-la vechukkum.',
        steps: ['100 → 50-ku Xavier.', '100 inputs-ku He.', '185 cm-a normalise.', '(2, 4, 6)-oda batch norm.'],
        answer: 'Xavier 0.1155, He 0.1414; normalise panna uyaram 1.5; batch norm (−1.2247, 0, 1.2247).' } },
    check: { q: 'Why does normalising inputs (age in years, salary in rupees) speed up backprop?', opts: ['It removes the need for a bias', 'It turns a long narrow ravine into a rounder bowl, so one learning rate suits all weights', 'It makes every gradient exactly 1'], ans: 1,
      why: 'Salary in lakhs gives huge gradients for its weight, age tiny ones: a ravine. After z-scoring both have spread 1, the curvatures are similar, and GD can use a larger η without zig-zag.', hint: 'Think of the ravine slide.',
      tg: { q: 'Inputs-a (vayasu years-la, sambalam rupees-la) normalise panna backprop yen fast aagudhu?', why: 'Lakhs-la sambalam adhoda weight-ku romba periya gradients, vayasu chinna gradients: ravine. Z-score-ku appuram rendukkum spread 1, curvatures orey maadhiri, GD zig-zag illaama periya η use pannalaam.', hint: 'Ravine slide-a yosinga.' } } },

  { k: 'Stability', t: 'ReLU, gradient clipping and a preview of regularisation', b: `
    <p class="big">Three more tools keep the gradient a useful size and stop the network from memorising.</p>
    <p><b>ReLU against vanishing gradients (Topic 33).</b> The sigmoid slope is at most 0.25, so ten layers multiply the gradient by at most ${T(R`0.25^{10} = 9.5 \times 10^{-7}`)}. An active ReLU has slope exactly 1: ${T(R`1^{10} = 1`)}.</p>
    <p><b>Gradient clipping against exploding gradients.</b> If the gradient vector is longer than a threshold c, scale it down to length c (direction unchanged):</p>
    <div class="fbox">${tex(R`\text{if } \|g\| > c:\quad g \leftarrow g \cdot \frac{c}{\|g\|}`)}</div>
    <p>g = (3, 4), c = 1: ${T(R`\|g\| = 5`)}, so ${T(R`g \leftarrow (3, 4) \times 0.2 = (0.6,\ 0.8)`)}. Standard in RNNs and speech models.</p>
    <p><b>Regularisation (preview, details in Topic 45).</b></p>
    <ul class="pts">
      <li><b>Weight decay (L2):</b> ${T(R`w \leftarrow w - \eta(g + \lambda w)`)}. w = 0.5, g = 0.2, η = 0.1, λ = 0.01: w = 0.5 − 0.1(0.2 + 0.005) = <b>0.4795</b>. Small weights, smoother function.</li>
      <li><b>Dropout:</b> during training switch off each hidden neuron with probability p (e.g. 0.5), so no neuron can rely on another.</li>
      <li><b>Early stopping:</b> watch the validation loss; stop when it has not improved for a few epochs and keep the best weights.</li>
    </ul>`,
    tb: `
    <p class="big">Innum moonu tools gradient-a useful size-la vechu, network mugappaadam pannaama thadukkum.</p>
    <p><b>Vanishing gradients-ku ethira ReLU (Topic 33).</b> Sigmoid slope adhigapatcham 0.25, so pathu layers gradient-a adhigapatcham ${T(R`0.25^{10} = 9.5 \times 10^{-7}`)}-aal multiply pannum. Active ReLU slope sariyaa 1: ${T(R`1^{10} = 1`)}.</p>
    <p><b>Exploding gradients-ku ethira gradient clipping.</b> Gradient vector oru threshold c-a vida neelamaa irundhaa, adha c neelathukku surukkunga (direction maaraadhu):</p>
    <div class="fbox">${tex(R`\text{if } \|g\| > c:\quad g \leftarrow g \cdot \frac{c}{\|g\|}`)}</div>
    <p>g = (3, 4), c = 1: ${T(R`\|g\| = 5`)}, so ${T(R`g \leftarrow (3, 4) \times 0.2 = (0.6,\ 0.8)`)}. RNNs, speech models-la standard.</p>
    <p><b>Regularisation (preview, details Topic 45).</b></p>
    <ul class="pts">
      <li><b>Weight decay (L2):</b> ${T(R`w \leftarrow w - \eta(g + \lambda w)`)}. w = 0.5, g = 0.2, η = 0.1, λ = 0.01: w = 0.5 − 0.1(0.2 + 0.005) = <b>0.4795</b>. Chinna weights, smooth function.</li>
      <li><b>Dropout:</b> training-la ovvoru hidden neuron-aiyum probability p-la (e.g. 0.5) off pannunga, appo endha neuron-um innonna nambi irukka mudiyaadhu.</li>
      <li><b>Early stopping:</b> validation loss-a paarunga; sila epochs improve aagalaina nirutthi best weights-a vechukkonga.</li>
    </ul>`,
    help: { say: 'ReLU keeps the backward signal at full size, clipping caps it, and regularisation keeps the weights from fitting noise.',
      words: [['‖g‖ (norm)', L2s('the length of the gradient vector, √(g₁² + g₂² + …)', 'gradient vector-oda neelam, √(g₁² + g₂² + …)')], ['λ (lambda)', L2s('strength of weight decay', 'weight decay-oda balam')]],
      formula: [[R`g \leftarrow g \cdot \min\!\left(1, \frac{c}{\|g\|}\right)`, L2s('clipping in one line', 'oru line-la clipping')], [R`w \leftarrow w - \eta(g + \lambda w)`, L2s('weight decay', 'weight decay')]],
      steps: [['Norm of (3, 4).', R`\sqrt{9 + 16} = 5`], ['Scale factor with c = 1.', R`1/5 = 0.2`], ['Clipped gradient.', R`(0.6,\ 0.8),\ \text{length } 1`], ['Weight decay step.', R`0.5 - 0.1(0.2 + 0.01 \times 0.5) = 0.4795`]],
      answer: 'Clipped g = (0.6, 0.8); weight-decay update gives 0.4795 (plain would give 0.48).',
      tg: { say: 'ReLU pinnaadi pogura signal-a full size-la vechukkum, clipping adhukku oru cap podum, regularisation weights noise-a fit pannaama thadukkum.',
        steps: ['(3, 4)-oda norm.', 'c = 1-oda scale factor.', 'Clip panna gradient.', 'Weight decay step.'],
        answer: 'Clip panna g = (0.6, 0.8); weight-decay update 0.4795 (plain-na 0.48).' } },
    check: { q: 'Gradient g = (6, 8) and clipping threshold c = 5. What is the clipped gradient?', opts: ['(3, 4)', '(5, 5)', '(6, 8)'], ans: 0,
      why: '‖g‖ = √(36 + 64) = 10 > 5, so multiply by 5/10 = 0.5: (3, 4). Clipping keeps the direction and only shortens the vector. (5, 5) clips each entry separately and changes the direction.', hint: 'Length 10, scale to 5.',
      tg: { q: 'Gradient g = (6, 8), clipping threshold c = 5. Clip panna gradient enna?', why: '‖g‖ = √(36 + 64) = 10 > 5, so 5/10 = 0.5-aal multiply: (3, 4). Clipping direction-a maathaama neelatha mattum kuraikkum. (5, 5) ovvoru entry-aiyum thani-aa clip panni direction-a maathum.', hint: 'Neelam 10, 5-ku scale.' } } },

  { k: 'Exam table', t: 'Comparison of optimisers (write this table in the exam)', b: `
    <p>${L2s('One row per optimiser. In the exam, add the update rule, what extra it stores, the typical settings, one strength, one weakness and where it is used.', 'Optimiser-ku oru row. Exam-la update rule, extra-aa enna store pannudhu, typical settings, oru nalladhu, oru kettadhu, enga use aagudhu ezhudhunga.')}</p>
    ${OPT_TABLE(true)}
    <div class="remember"><b>Rule of thumb:</b> start with <b>Adam</b> (η = 0.001). For large image models, <b>SGD + momentum 0.9 + step decay</b> often generalises slightly better. Always normalise inputs, use ReLU/He init in deep nets, and clip gradients in RNNs.</div>`,
    tb: `
    <p>Optimiser-ku oru row. Exam-la update rule, extra-aa enna store pannudhu, typical settings, oru nalladhu, oru kettadhu, enga use aagudhu ezhudhunga.</p>
    ${OPT_TABLE(false)}
    <div class="remember"><b>Rule of thumb:</b> <b>Adam</b>-la start pannunga (η = 0.001). Periya image models-ku <b>SGD + momentum 0.9 + step decay</b> konjam better-aa generalise aagum. Eppovum inputs-a normalise pannunga, deep nets-la ReLU/He init, RNNs-la gradient clipping.</div>`,
    help: { say: 'All six rules on one function: compare where each one is after two steps on E = w² from w = 1 with η = 0.1.',
      formula: [[R`\text{GD: } 0.64,\ \text{Mom: } 0.46,\ \text{NAG: } 0.496,\ \text{AdaGrad: } 0.8331,\ \text{RMSProp: } 0.4989,\ \text{Adam: } 0.8004`, L2s('w after two steps', 'rendu steps-ku appuram w')]],
      steps: [['Plain GD.', R`1 \to 0.8 \to 0.64`], ['Momentum and Nesterov (α = 0.9).', R`0.8 \to 0.46;\quad 0.8 \to 0.496`], ['AdaGrad and RMSProp.', R`0.9 \to 0.8331;\quad 0.6838 \to 0.4989`], ['Adam: steps of about η = 0.1 each.', R`0.9 \to 0.8004`]],
      answer: 'Adam moves about η per step regardless of the gradient size; momentum accelerates; AdaGrad slows down.',
      tg: { say: 'Aaru rules-um orey function-la: E = w²-la w = 1-la irundhu η = 0.1-oda rendu steps-ku appuram ovvonnum enga irukku nu compare pannunga.',
        steps: ['Plain GD.', 'Momentum, Nesterov (α = 0.9).', 'AdaGrad, RMSProp.', 'Adam: ovvoru step-um kittatthatta η = 0.1.'],
        answer: 'Gradient size enna irundhaalum Adam step-ku kittatthatta η nagarum; momentum vegam yerum; AdaGrad mella aagum.' } } },

  { k: 'Watch out', t: 'Common mistakes when enhancing backprop', b: `
    <ul class="pts">
      <li><b>Sign of the momentum term.</b> ${T(R`\Delta w(t) = -\eta g + \alpha \Delta w(t-1)`)}: the old step is <b>added</b> with +α. Writing −α reverses the ball.</li>
      <li><b>Forgetting to keep the state.</b> v, s, m must be created once before the loop and carried over; resetting them inside the loop turns every optimiser back into plain GD.</li>
      <li><b>Adam without bias correction</b>, or with t starting at 0 (division by 1 − β⁰ = 0).</li>
      <li><b>Square root.</b> RMSProp and Adam divide by ${T(R`\sqrt{s}`)}, not by s. With s = 0.4: √s = 0.6325, not 0.4.</li>
      <li><b>ε in the wrong place.</b> It goes in the denominator next to the root: ${T(R`\sqrt{\hat v} + \epsilon`)}.</li>
      <li><b>Clipping each component separately</b> changes the direction; clip by the <b>norm</b>.</li>
      <li><b>Learning rate for Adam:</b> 0.001 is typical. Copying η = 0.1 from SGD into Adam often makes it wander.</li>
      <li><b>Normalising with test statistics.</b> Compute μ and σ on the training data only, then apply them to the test data.</li>
    </ul>
    <div class="remember"><b>Quick self-check:</b> E = w², w = 1, η = 0.1, α = 0.9 → momentum gives 0.8, 0.46; Adam gives 0.9, 0.8004. If your code prints these, it is right.</div>`,
    tb: `
    <ul class="pts">
      <li><b>Momentum term-oda sign.</b> ${T(R`\Delta w(t) = -\eta g + \alpha \Delta w(t-1)`)}: pazhaya step +α-oda <b>add</b> aagum. −α ezhudhinaa ball thirumbi pogum.</li>
      <li><b>State-a vechukka marakkuradhu.</b> v, s, m loop-ku munnaadi orey thadava create aagi thodaranum; loop-kulla reset panna ella optimiser-um plain GD aagidum.</li>
      <li><b>Bias correction illaadha Adam</b>, illa t 0-la start (1 − β⁰ = 0-aal divide).</li>
      <li><b>Square root.</b> RMSProp, Adam ${T(R`\sqrt{s}`)}-aal divide pannum, s-aal illa. s = 0.4-na: √s = 0.6325, 0.4 illa.</li>
      <li><b>ε thappaana idathula.</b> Adhu denominator-la root pakkathula: ${T(R`\sqrt{\hat v} + \epsilon`)}.</li>
      <li><b>Ovvoru component-aiyum thani-aa clip</b> panna direction maarum; <b>norm</b> vechu clip pannunga.</li>
      <li><b>Adam-ku learning rate:</b> 0.001 typical. SGD-la irundhu η = 0.1-a Adam-ku copy panna adhu suthikitte irukkum.</li>
      <li><b>Test statistics vechu normalise panradhu.</b> μ, σ-a training data-la mattum kandupidichu, appuram test data-ku apply pannunga.</li>
    </ul>
    <div class="remember"><b>Quick self-check:</b> E = w², w = 1, η = 0.1, α = 0.9 → momentum 0.8, 0.46; Adam 0.9, 0.8004. Unga code idha print pannaa, adhu correct.</div>`,
    help: { say: 'Most mistakes are a wrong sign, a missing square root, a missing bias correction, or state that is reset every step.',
      steps: [['Wrong sign: Δw = −ηg − αΔw_old at step 2.', R`-0.16 - 0.9(-0.2) = +0.02\ \text{(wrong)}`], ['Correct.', R`-0.16 + 0.9(-0.2) = -0.34`], ['RMSProp without the root, step 1.', R`0.1 \times 2 / 0.4 = 0.5\ \text{(wrong)}`], ['With the root.', R`0.1 \times 2 / 0.6325 = 0.3162`]],
      answer: 'Check against the known values 0.46 (momentum, step 2) and 0.6838 (RMSProp, step 1).',
      tg: { say: 'Perumbaalum thappugal: thappaana sign, square root illa, bias correction illa, illa ovvoru step-um reset aagura state.',
        steps: ['Thappaana sign: step 2-la Δw = −ηg − αΔw_old.', 'Correct.', 'Root illaama RMSProp, step 1.', 'Root-oda.'],
        answer: 'Therinja values 0.46 (momentum, step 2), 0.6838 (RMSProp, step 1)-oda check pannunga.' } },
    check: { q: 'A student\'s RMSProp gives w = 0.5 after step 1 on E = w² (w = 1, η = 0.1, ρ = 0.9). The correct value is 0.6838. What did they forget?', opts: ['The square root of s', 'The factor (1 − ρ)', 'Bias correction'], ans: 0,
      why: 's = 0.4. Without the root the step is 0.2/0.4 = 0.5, so w = 0.5. With the root: 0.2/0.6325 = 0.3162, w = 0.6838.', hint: 'Divide 0.2 by 0.4 and see.',
      tg: { q: 'Oru student-oda RMSProp E = w²-la (w = 1, η = 0.1, ρ = 0.9) step 1-ku appuram w = 0.5 kudukkudhu. Correct value 0.6838. Edha marandhaanga?', why: 's = 0.4. Root illaama step 0.2/0.4 = 0.5, so w = 0.5. Root-oda: 0.2/0.6325 = 0.3162, w = 0.6838.', hint: '0.2-a 0.4-aal divide panni paarunga.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace Adam line by line', b: `
    <p>${L2s('The program runs two Adam steps on E = w² from w = 1. Watch the values on the right: they are the same numbers as the hand working (m = 0.2, v = 0.004, m̂ = 2, v̂ = 4 → w = 0.9; then m = 0.36, v = 0.007236, m̂ = 1.8947, v̂ = 3.6198 → w = 0.8004).', 'Program E = w²-la w = 1-la irundhu rendu Adam steps odum. Right-la values paarunga: kaila panna adhe numbers (m = 0.2, v = 0.004, m̂ = 2, v̂ = 4 → w = 0.9; appuram m = 0.36, v = 0.007236, m̂ = 1.8947, v̂ = 3.6198 → w = 0.8004).')}</p>
    <pre class="cb">${PY_ADAM}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Each line of the loop is one line of the Adam formula: gradient, two averages, two corrections, update.',
      steps: [['t = 1: g, m, v.', R`g = 2,\ m = 0.2,\ v = 0.004`], ['t = 1: corrections and w.', R`\hat m = 2,\ \hat v = 4,\ w = 0.9`], ['t = 2: g, m, v.', R`g = 1.8,\ m = 0.36,\ v = 0.007236`], ['t = 2: corrections and w.', R`\hat m = 1.8947,\ \hat v = 3.6198,\ w = 0.8004`]],
      answer: 'Output: "1 0.9" and "2 0.8004".',
      tg: { say: 'Loop-oda ovvoru line-um Adam formula-oda oru line: gradient, rendu averages, rendu corrections, update.',
        steps: ['t = 1: g, m, v.', 't = 1: corrections, w.', 't = 2: g, m, v.', 't = 2: corrections, w.'],
        answer: 'Output: "1 0.9", "2 0.8004".' } },
    check: { q: 'In the trace, what is <code>v_hat</code> at t = 1?', opts: ['0.004', '4.0', '2.0'], ans: 1,
      why: 'v = 0.001 × 2² = 0.004 and v_hat = 0.004 / (1 − 0.999) = 0.004 / 0.001 = 4.0 = g². (2.0 is m_hat.)', hint: 'Divide v by 1 − β₂.',
      tg: { q: 'Trace-la t = 1-la <code>v_hat</code> enna?', why: 'v = 0.001 × 2² = 0.004, v_hat = 0.004 / (1 − 0.999) = 0.004 / 0.001 = 4.0 = g². (2.0 m_hat.)', hint: 'v-a 1 − β₂-aal divide.' } } },

  { k: 'Looking ahead', t: 'Where this goes next: generalisation and real frameworks', b: `
    <ul class="pts">
      <li><b>Topic 45 (generalisation)</b>: weight decay, dropout, early stopping, validation sets and the bias–variance trade-off in detail.</li>
      <li>All the optimisers here are one word in a framework. For your own laptop, not run here:</li>
    </ul>
    <pre class="cb">import torch
opt = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9, nesterov=True)
opt = torch.optim.Adam(model.parameters(), lr=0.001, betas=(0.9, 0.999))
sched = torch.optim.lr_scheduler.StepLR(opt, step_size=10, gamma=0.5)
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)</pre>
    <div class="remember">In this lab we use numpy (our own optimisers) and scikit-learn's <code>MLPClassifier(solver="sgd", momentum=0.9, nesterovs_momentum=True)</code> or <code>solver="adam"</code> (Run and trace, example 5).</div>`,
    tb: `
    <ul class="pts">
      <li><b>Topic 45 (generalisation)</b>: weight decay, dropout, early stopping, validation sets, bias–variance trade-off detail-aa.</li>
      <li>Inga irukura ella optimisers-um framework-la oru word dhaan. Unga laptop-ku, inga run aagaadhu:</li>
    </ul>
    <pre class="cb">import torch
opt = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9, nesterov=True)
opt = torch.optim.Adam(model.parameters(), lr=0.001, betas=(0.9, 0.999))
sched = torch.optim.lr_scheduler.StepLR(opt, step_size=10, gamma=0.5)
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)</pre>
    <div class="remember">Indha lab-la numpy (namma sondha optimisers), scikit-learn <code>MLPClassifier(solver="sgd", momentum=0.9, nesterovs_momentum=True)</code> illa <code>solver="adam"</code> use pannrom (Run and trace, example 5).</div>`,
    help: { say: 'Frameworks implement exactly the formulas of this topic; the settings (lr, momentum, betas, step_size, gamma, max_norm) are the symbols η, α, β₁, β₂, k, d, c.',
      formula: [[R`\texttt{StepLR(step\_size=10, gamma=0.5)} \;\equiv\; \eta_0 \cdot 0.5^{\lfloor t/10 \rfloor}`, L2s('framework setting = formula', 'framework setting = formula')]],
      steps: [['lr = 0.01, momentum = 0.9.', R`\eta = 0.01,\ \alpha = 0.9`], ['betas = (0.9, 0.999).', R`\beta_1 = 0.9,\ \beta_2 = 0.999`], ['max_norm = 1.0.', R`c = 1`]],
      answer: 'Every framework argument is a symbol from this topic.',
      tg: { say: 'Frameworks indha topic-oda formulas-a appadiye implement pannum; settings (lr, momentum, betas, step_size, gamma, max_norm) = symbols η, α, β₁, β₂, k, d, c.',
        steps: ['lr = 0.01, momentum = 0.9.', 'betas = (0.9, 0.999).', 'max_norm = 1.0.'],
        answer: 'Ovvoru framework argument-um indha topic-oda oru symbol.' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZC = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
const WHY = {
  div: ['diverging: the loss grows, the steps are too big for the steep direction', 'diverge: loss yerudhu, saivaana direction-ku steps romba periyadhu'],
  zig: ['zig-zag: the path keeps crossing the valley floor (careful)', 'zig-zag: path valley tharai-ya thirumba thirumba thaandudhu (gavanam)'],
  slow: ['too slow: still far from the minimum after these steps', 'romba slow: indha steps-ku appuram-um minimum-la irundhu dhooram'],
  smooth: ['smooth: reaches the bottom without bouncing', 'smooth: bounce illaama adiyai reach pannudhu'],
};
const RACE_LEG = () => `<div class="zlegend"><span class="z-ok">✅ ${L2('smooth', 'smooth')}</span><span class="z-mid">⚠ ${L2('zig-zag or too slow', 'zig-zag illa romba slow')}</span><span class="z-bad">❌ ${L2('diverging', 'diverge')}</span></div>`;
const MSEL = (cls, keys, cur) => `<label class="stepinfo">${L2('Method', 'Method')} <select class="${cls}">${keys.map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${METH[k].name}</option>`).join('')}</select></label>`;
/* merge zone samples along an axis into coloured bands */
const zoneBands = (x0, x1, nPts, zoneAt) => { const out = []; let cur = null; for (let i = 0; i <= nPts; i++){ const x = x0 + (x1 - x0) * i / nPts, z = zoneAt(x); if (!cur || cur.z !== z){ if (cur) cur.x2 = x; cur = { z, x1: x, x2: x1 }; out.push(cur); } } return out.map(b => ({ x1: b.x1, x2: b.x2, color: ZC[b.z], label: ZI[b.z] })); };
const clampL = v => Math.max(-8, Math.min(6, v));
const inBox = (s, bx, by) => [s.x1, s.x2].every(v => Math.abs(v) <= bx) && [s.y1, s.y2].every(v => Math.abs(v) <= by);
const stepsTo = (meth, o, tol = 1e-3, nMax = 400) => { const r = simulate(meth, Object.assign({}, o, { n: nMax })); const i = r.loss.findIndex(L => L < tol); return { steps: i < 0 ? null : i, blown: !Number.isFinite(r.last) || r.last > F0, r }; };
const P2 = p => `(${nn(p[0])},\\ ${nn(p[1])})`;
const AL = { gd: null, mom: ['α', 'momentum α'], nag: ['α', 'momentum α'], adagrad: null, rms: ['ρ', 'ρ (RMSProp)'], adam: ['β₁', 'β₁ (Adam)'] };
const RULE = {
  gd: R`p \leftarrow p - \eta \nabla f(p)`,
  mom: R`v \leftarrow \alpha v - \eta \nabla f(p),\ \ p \leftarrow p + v`,
  nag: R`v \leftarrow \alpha v - \eta \nabla f(p + \alpha v),\ \ p \leftarrow p + v`,
  adagrad: R`G \leftarrow G + g^2,\ \ p \leftarrow p - \frac{\eta g}{\sqrt G + \epsilon}`,
  rms: R`s \leftarrow \rho s + (1-\rho) g^2,\ \ p \leftarrow p - \frac{\eta g}{\sqrt s + \epsilon}`,
  adam: R`p \leftarrow p - \eta \frac{\hat m}{\sqrt{\hat v} + \epsilon}`,
};

const MATHLAB = [
  { t: 'Optimiser race on a ravine', tag: 'Paths',
    intro: { word: 'Optimiser path on f(x, y) = x² + 10y²', plain: 'The grey ellipses are contour lines (points of equal loss) of a long, narrow valley. Every optimiser starts at (−4, 1) and walks towards the minimum (0, 0). Pick a method and its settings and watch its path.',
      maths: `${T(R`\nabla f = (2x,\ 20y)`)}. Plain GD: ${T(R`x \leftarrow (1-2\eta)x,\ y \leftarrow (1-20\eta)y`)}, so it is smooth for η ≤ 0.05, zig-zags for 0.05 < η < 0.1 and diverges for η > 0.1.`,
      ml: 'Real error surfaces have such ravines (features on different scales). Momentum damps the zig-zag; RMSProp and Adam give each direction its own step size.',
      eg: 'Plain GD η = 0.09: (−4, 1) → (−3.28, −0.8) → (−2.6896, 0.64): zig-zag. Adam η = 0.1: (−4, 1) → (−3.9, 0.9) → (−3.8001, 0.8004): both coordinates move by about 0.1.',
      tg: { plain: 'Grey ellipses contour lines (orey loss irukura points), oru neelamaana kurugalaana valley-oda. Ovvoru optimiser-um (−4, 1)-la start panni minimum (0, 0)-ku nadakkum. Oru method, adhoda settings choose panni path-a paarunga.',
        maths: `${T(R`\nabla f = (2x,\ 20y)`)}. Plain GD: ${T(R`x \leftarrow (1-2\eta)x,\ y \leftarrow (1-20\eta)y`)}, so η ≤ 0.05-ku smooth, 0.05 < η < 0.1-ku zig-zag, η > 0.1-ku diverge.`,
        ml: 'Real error surfaces-la ippadi ravines irukku (vera vera scale features). Momentum zig-zag-a kuraikkum; RMSProp, Adam ovvoru direction-kkum thani step size kudukkum.',
        eg: 'Plain GD η = 0.09: (−4, 1) → (−3.28, −0.8) → (−2.6896, 0.64): zig-zag. Adam η = 0.1: (−4, 1) → (−3.9, 0.9) → (−3.8001, 0.8004): rendu coordinates-um kittatthatta 0.1 nagarum.' } },
    say: 'Choose a <b>method</b>, then move <b>log₁₀ η</b>, the momentum / decay setting and the number of <b>steps</b>. Top: the path on the contour map. Below: the final loss for every η (the coloured zones tell you which η are safe for this method). Try plain GD at η = 0.04, 0.09, 0.105; then momentum, RMSProp and Adam.',
    say_tg: 'Oru <b>method</b> choose panni, <b>log₁₀ η</b>, momentum / decay setting, <b>steps</b> ennikkai nagatthunga. Mela: contour map-la path. Keezha: ovvoru η-kkum final loss (colour zones indha method-ku endha η safe nu sollum). Plain GD-a η = 0.04, 0.09, 0.105-la; appuram momentum, RMSProp, Adam try pannunga.',
    widget(el){
      let meth = 'gd', lx = Math.log10(0.09), a = 0.9, n = 40;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${RACE_LEG()}</div><div>${MSEL('msel', MKEYS, meth)}<div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Final loss for every η with this method (zones from the same simulation)', 'Indha method-oda ovvoru η-kkum final loss (adhe simulation-la irundhu zones)')}</div><div class="scan"></div><div class="outlab">${L2('All methods with your η and setting (impact table)', 'Unga η, setting-oda ella methods (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-5, 5], y: [-2, 2], xlabel: 'x', ylabel: 'y', h: 340 });
      const ps = MK.plot(el.querySelector('.scan'), { x: [-3, -0.3], y: [-8, 6], xlabel: 'log10 η', ylabel: 'log10 final loss', h: 260 });
      const go = () => {
        const lr = Math.pow(10, lx), o = { lr, a, n }, r = simulate(meth, o), M = METH[meth];
        pl.draw({ fns: CONT, segs: pathSegs(r.path, M.col).filter(s => inBox(s, 5, 2)), points: [{ x: X0[0], y: X0[1], color: '#344054', label: 'start', r: 5 }, { x: 0, y: 0, color: '#0f766e', label: 'min', r: 5 }].concat(r.path.slice(1, 4).filter(p => Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 2).map((p, i) => ({ x: p[0], y: p[1], r: 4, color: M.col, label: String(i + 1) }))) });
        ps.draw({ bands: zoneBands(-3, -0.3, 54, x => simulate(meth, { lr: Math.pow(10, x), a, n }).zone), fns: [{ f: x => clampL(Math.log10(simulate(meth, { lr: Math.pow(10, x), a, n }).last)), color: M.col, width: 2.5, label: M.name }], vlines: [{ x: lx, label: `η = ${nn(lr)}` }], points: [{ x: lx, y: clampL(Math.log10(r.last)), color: M.col, label: big(r.last) }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${r.zone}">${ZI[r.zone]} ${L2(`${M.name}, η = ${nn(lr)}: loss 26 → ${big(r.last)} after ${r.loss.length - 1} steps; y changed sign ${r.flips} times. ${WHY[r.why][0]}.`, `${M.tg}, η = ${nn(lr)}: ${r.loss.length - 1} steps-ku appuram loss 26 → ${big(r.last)}; y ${r.flips} thadava sign maarichu. ${WHY[r.why][1]}.`)}</div>`;
        const p1 = r.path[1], p2 = r.path[2];
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">f = ${big(r.last)}</div>${tex(RULE[meth])}${tex(`p_0 = (-4,\\ 1),\\ f = 26`)}${p1 ? tex(`p_1 = ${P2(p1)},\\ f = ${big(fR(p1[0], p1[1]))}`) : ''}${p2 ? tex(`p_2 = ${P2(p2)},\\ f = ${big(fR(p2[0], p2[1]))}`) : ''}${meth === 'gd' ? tex(`y\\text{-factor } 1 - 20\\eta = ${nn(1 - 20 * lr)},\\ x\\text{-factor } 1 - 2\\eta = ${nn(1 - 2 * lr)}`) : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('method', 'method')}</th><th>${L2('final loss', 'final loss')}</th><th>${L2('y sign changes', 'y sign maatram')}</th><th>${L2('verdict', 'mudivu')}</th></tr>${MKEYS.map(k => { const q = simulate(k, o); return `<tr class="${k === meth ? 'cur' : ''}"><td>${METH[k].name}</td><td>${big(q.last)}</td><td>${q.flips}</td><td>${ZI[q.zone]} ${L2(WHY[q.why][0].split(':')[0], WHY[q.why][1].split(':')[0])}</td></tr>`; }).join('')}</table>`;
      };
      const sel = el.querySelector('.msel');
      sel.onchange = () => { meth = sel.value; go(); };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'log₁₀ η', min: -3, max: -0.3, step: 0.01, value: lx, fmt: v => `${v.toFixed(2)} (η = ${nn(Math.pow(10, v))})`, onInput: v => { lx = v; go(); } });
      MK.slider(host, { label: L2('α / ρ / β₁', 'α / ρ / β₁'), min: 0, max: 0.99, step: 0.01, value: a, onInput: v => { a = v; go(); } });
      MK.slider(host, { label: L2('steps', 'steps'), min: 10, max: 100, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
    } },

  { t: 'Momentum α explorer', tag: 'Momentum',
    intro: { word: 'The momentum coefficient α', plain: 'α says how much of the last step is carried into the next one. α = 0 is plain GD. A bigger α builds up speed, but if it is too big the ball swings past the bottom again and again.',
      maths: `${T(R`\Delta w(t) = -\eta g + \alpha\,\Delta w(t-1)`)}; steady speed ${T(R`\frac{1}{1-\alpha}`)} times the plain step (α = 0.9 → 10×).`,
      ml: 'α = 0.9 is the usual choice. Here we count how many steps the ravine needs to reach a loss below 0.001.',
      eg: 'η = 0.01: α = 0 needs 240 steps, α = 0.8 only 24, α = 0.9 needs 84 (it swings), α = 0.99 does not settle within 400 steps.',
      tg: { plain: 'Pona step-la evlo adutha step-ku pogudhu nu α sollum. α = 0 plain GD. Periya α speed yetthum, aana romba periyadha irundhaa ball adiyai thirumba thirumba thaandi aadum.',
        maths: `${T(R`\Delta w(t) = -\eta g + \alpha\,\Delta w(t-1)`)}; steady speed plain step-a vida ${T(R`\frac{1}{1-\alpha}`)} madangu (α = 0.9 → 10×).`,
        ml: 'α = 0.9 usual choice. Inga ravine loss 0.001-ku keezha vara evlo steps venum nu ennurom.',
        eg: 'η = 0.01: α = 0-ku 240 steps, α = 0.8-ku 24 mattum, α = 0.9-ku 84 (aadudhu), α = 0.99 400 steps-kulla settle aagala.' } },
    say: 'Move <b>α</b> and <b>η</b>. Top: steps needed to reach loss &lt; 0.001 for every α (zones). Bottom: the loss curves of plain GD and momentum. Right: the two-step hand working on E = w² with your α.',
    say_tg: '<b>α</b>, <b>η</b> nagatthunga. Mela: ovvoru α-kkum loss &lt; 0.001 vara venum aana steps (zones). Keezha: plain GD, momentum loss curves. Right: unga α-oda E = w²-la rendu-step kai working.',
    widget(el){
      let a = 0.8, lr = 0.01;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('≤ 100 steps', '≤ 100 steps')}</span><span class="z-mid">⚠ ${L2('101–400 steps (slow or swinging)', '101–400 steps (slow illa aadudhu)')}</span><span class="z-bad">❌ ${L2('not settled in 400 steps / diverges', '400 steps-la settle aagala / diverge')}</span></div><div class="curves"></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Effect of α (impact table)', 'α-oda effect (impact table)')}</div><div class="imp"></div>`;
      const zOf = s => s.blown || s.steps === null ? 'bad' : s.steps <= 100 ? 'ok' : 'mid';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.99], y: [0, 420], xlabel: 'momentum α', ylabel: 'steps to loss < 0.001', h: 280 });
      const pc = MK.plot(el.querySelector('.curves'), { x: [0, 150], y: [-6, 2], xlabel: 'step', ylabel: 'log10 loss', h: 240 });
      const go = () => {
        const S = x => stepsTo('mom', { lr, a: x }), cur = S(a), zn = zOf(cur), gd = stepsTo('gd', { lr });
        pl.draw({ bands: zoneBands(0, 0.99, 66, x => zOf(S(x))), fns: [{ f: x => { const s = S(x); return s.steps === null ? 410 : s.steps; }, color: '#2e44b8', width: 2.5, label: 'momentum' }], hlines: [{ y: gd.steps === null ? 410 : gd.steps, color: '#c9403a', label: `plain GD: ${gd.steps === null ? '> 400' : gd.steps}` }], vlines: [{ x: a, label: `α = ${nn(a)}` }], points: [{ x: a, y: cur.steps === null ? 410 : cur.steps, color: '#2e44b8', label: cur.steps === null ? '> 400' : String(cur.steps) }] });
        const rm = simulate('mom', { lr, a, n: 150 }), rg = simulate('gd', { lr, n: 150 });
        pc.draw({ fns: [{ f: t => clampL(Math.log10(rg.loss[Math.round(t)] ?? NaN)), color: '#c9403a', width: 2.2, label: 'plain GD' }, { f: t => clampL(Math.log10(rm.loss[Math.round(t)] ?? NaN)), color: '#2e44b8', width: 2.2, label: `momentum α = ${nn(a)}` }], hlines: [{ y: -3, label: '0.001' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${zn === 'ok' ? L2(`α = ${nn(a)}: ${cur.steps} steps instead of ${gd.steps === null ? 'more than 400' : gd.steps} for plain GD. The zig-zag cancels and the speed builds up.`, `α = ${nn(a)}: plain GD-oda ${gd.steps === null ? '400-ku mela' : gd.steps}-ku badhila ${cur.steps} steps. Zig-zag cancel aagi speed yerudhu.`)
          : zn === 'mid' ? L2(`α = ${nn(a)}: ${cur.steps} steps. ${a < 0.6 ? 'Too little memory: not much faster than plain GD.' : 'Too much memory: the ball swings past the bottom many times.'}`, `α = ${nn(a)}: ${cur.steps} steps. ${a < 0.6 ? 'Nyaabagam kammi: plain GD-a vida romba fast illa.' : 'Nyaabagam adhigam: ball adiyai pala thadava thaandi aadudhu.'}`)
          : L2(`α = ${nn(a)}: the ball never settles (or the loss blows up) within 400 steps. Lower α or η.`, `α = ${nn(a)}: 400 steps-kulla ball settle aagala (illa loss vedikkudhu). α illa η-a kuraiyunga.`)}</div>`;
        const h = steps1D('mom', { a, lr: 0.1, n: 2 });
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('E = w², w = 1, η = 0.1', 'E = w², w = 1, η = 0.1')}</div>${tex(`\\Delta w(1) = -0.1(2) + ${nn(a)}(0) = -0.2,\\ w = 0.8`)}${tex(`g = 2(0.8) = 1.6`)}${tex(`\\Delta w(2) = -0.16 + ${nn(a)}(-0.2) = ${nn(h[1].v)}`)}${tex(`w = 0.8 ${h[1].v < 0 ? '-' : '+'} ${nn(Math.abs(h[1].v))} = ${nn(h[1].w)}`)}${tex(`\\text{steady speed} = \\frac{1}{1 - ${nn(a)}} = ${nn(1 / (1 - a))}\\times`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>α</th><th>${L2('steps to 0.001', '0.001 vara steps')}</th><th>${L2('w after 2 steps (E = w²)', '2 steps-ku appuram w (E = w²)')}</th><th>1/(1 − α)</th><th>zone</th></tr>${[0, 0.5, 0.8, 0.9, 0.95, 0.99].map(x => { const s = S(x); return `<tr class="${Math.abs(x - a) < 1e-9 ? 'cur' : ''}"><td>${x}</td><td>${s.steps === null ? '> 400' : s.steps}</td><td>${nn(steps1D('mom', { a: x, lr: 0.1, n: 2 })[1].w)}</td><td>${nn(1 / (1 - x))}</td><td>${ZI[zOf(s)]}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'α', min: 0, max: 0.99, step: 0.01, value: a, onInput: v => { a = v; go(); } });
      MK.slider(host, { label: 'η', min: 0.002, max: 0.05, step: 0.001, value: lr, onInput: v => { lr = v; go(); } });
      go();
    } },

  { t: 'Learning-rate schedule explorer', tag: 'Schedules',
    intro: { word: 'Learning-rate schedule η(t)', plain: 'A rule that lowers the learning rate as the epochs go by. Start big to travel fast, end small to settle.',
      maths: `${T(R`\eta_0 \cdot 0.5^{\lfloor t/10 \rfloor}`)}, ${T(R`\eta_0 e^{-kt}`)}, ${T(R`\frac{\eta_0}{1 + kt}`)}.`,
      ml: 'The coloured zones are for plain GD on the ravine x² + 10y²: above 0.1 it diverges, between 0.05 and 0.1 it zig-zags. A schedule can start in the zig-zag zone and slide into the smooth zone.',
      eg: 'η₀ = 0.1: at t = 20 step decay gives 0.025, exponential (k = 0.05) 0.0368, 1/t (k = 0.1) 0.0333.',
      tg: { plain: 'Epochs poga poga learning rate-a kuraikkura rule. Fast-aa poga periya-dha start, settle aaga chinnadha mudi.',
        maths: `${T(R`\eta_0 \cdot 0.5^{\lfloor t/10 \rfloor}`)}, ${T(R`\eta_0 e^{-kt}`)}, ${T(R`\frac{\eta_0}{1 + kt}`)}.`,
        ml: 'Colour zones ravine x² + 10y²-la plain GD-ku: 0.1-ku mela diverge, 0.05-ku 0.1-ku naduvula zig-zag. Schedule zig-zag zone-la start aagi smooth zone-ku iranga mudiyum.',
        eg: 'η₀ = 0.1: t = 20-la step decay 0.025, exponential (k = 0.05) 0.0368, 1/t (k = 0.1) 0.0333.' } },
    say: 'Choose a <b>schedule</b>, then move <b>η₀</b> and the decay <b>k</b> (step decay always halves every 10 epochs). The curve shows η(t); the verdict runs plain GD on the ravine for 100 steps with this schedule.',
    say_tg: 'Oru <b>schedule</b> choose panni <b>η₀</b>, decay <b>k</b> nagatthunga (step decay eppovum 10 epochs-ku paadhi). Curve η(t) kaattum; verdict indha schedule-oda ravine-la plain GD-a 100 steps odavidum.',
    widget(el){
      let sk = 'exp', e0 = 0.1, k = 0.05;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('η ≤ 0.05: smooth on the ravine', 'η ≤ 0.05: ravine-la smooth')}</span><span class="z-mid">⚠ ${L2('0.05 < η < 0.1: zig-zag', '0.05 < η < 0.1: zig-zag')}</span><span class="z-bad">❌ ${L2('η ≥ 0.1: diverges', 'η ≥ 0.1: diverge')}</span></div></div><div><label class="stepinfo">${L2('Schedule', 'Schedule')} <select class="ssel">${Object.keys(SCHED).map(s => `<option value="${s}"${s === sk ? ' selected' : ''}>${SCHED[s].name}</option>`).join('')}</select></label><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('η at chosen epochs and the ravine result (impact table)', 'Choose panna epochs-la η, ravine result (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 100], y: [0, 0.2], xlabel: 'epoch t', ylabel: 'learning rate η', hbands: [{ y1: 0, y2: 0.05, color: '#0f766e', label: '✅' }, { y1: 0.05, y2: 0.1, color: '#d97706', label: '⚠' }, { y1: 0.1, y2: 0.2, color: '#c9403a', label: '❌' }] });
      const go = () => {
        const S = SCHED[sk], ef = t => S.f(e0, k, t), r = simulate('gd', { n: 100, sched: ef }), rc = simulate('gd', { n: 100, lr: e0 });
        pl.draw({ fns: Object.keys(SCHED).map(s => ({ f: t => SCHED[s].f(e0, k, t), color: s === sk ? '#2e44b8' : '#cbd5e1', width: s === sk ? 3 : 1.5, label: s === sk ? SCHED[s].name : undefined })), points: [0, 10, 20, 50].map(t => ({ x: t, y: Math.min(ef(t), 0.2), r: 4, color: '#2e44b8', label: nn(ef(t)) })) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${r.zone}">${ZI[r.zone]} ${L2(`Plain GD on the ravine with this schedule: loss 26 → ${big(r.last)} in 100 steps (${WHY[r.why][0]}). With constant η = ${nn(e0)}: ${big(rc.last)}.`, `Indha schedule-oda ravine-la plain GD: 100 steps-la loss 26 → ${big(r.last)} (${WHY[r.why][1]}). Constant η = ${nn(e0)}-oda: ${big(rc.last)}.`)}</div>`;
        const tt = 20, et = ef(tt);
        const line = sk === 'step' ? `\\eta_{20} = ${nn(e0)} \\times 0.5^{\\lfloor 20/10 \\rfloor} = ${nn(e0)} \\times 0.25 = ${nn(et)}` : sk === 'exp' ? `\\eta_{20} = ${nn(e0)}\\,e^{-${nn(k)} \\times 20} = ${nn(e0)} \\times ${f4(Math.exp(-k * 20))} = ${nn(et)}` : sk === 'inv' ? `\\eta_{20} = \\frac{${nn(e0)}}{1 + ${nn(k)} \\times 20} = \\frac{${nn(e0)}}{${nn(1 + k * 20)}} = ${nn(et)}` : `\\eta_{20} = ${nn(e0)}`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">η(20) = ${nn(et)}</div>${tex(S.tex)}${tex(line)}${tex(`\\eta_{100} = ${nn(ef(100))}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('schedule', 'schedule')}</th>${[0, 10, 20, 50, 100].map(t => `<th>η(${t})</th>`).join('')}<th>${L2('ravine loss after 100', '100-ku appuram ravine loss')}</th><th>zone</th></tr>${Object.keys(SCHED).map(s => { const q = simulate('gd', { n: 100, sched: t => SCHED[s].f(e0, k, t) }); return `<tr class="${s === sk ? 'cur' : ''}"><td>${SCHED[s].name}</td>${[0, 10, 20, 50, 100].map(t => `<td>${nn(SCHED[s].f(e0, k, t))}</td>`).join('')}<td>${big(q.last)}</td><td>${ZI[q.zone]}</td></tr>`; }).join('')}</table>`;
      };
      const sel = el.querySelector('.ssel');
      sel.onchange = () => { sk = sel.value; go(); };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'η₀', min: 0.01, max: 0.2, step: 0.005, value: e0, onInput: v => { e0 = v; go(); } });
      MK.slider(host, { label: L2('decay k', 'decay k'), min: 0.01, max: 0.3, step: 0.01, value: k, onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Adam bias-correction explorer', tag: 'Adam',
    intro: { word: 'Bias correction 1/(1 − βᵗ)', plain: 'Adam\'s averages m and v start at 0, so in the first steps they are much smaller than the real gradient. Dividing by 1 − βᵗ scales them back up. Here the gradient is the same every step, so the true average is just g.',
      maths: `${T(R`m_t = (1 - \beta_1^t)\,g,\ \ v_t = (1 - \beta_2^t)\,g^2`)} for a constant g, so ${T(R`\hat m_t = g,\ \hat v_t = g^2`)} exactly. Uncorrected step ratio: ${T(R`\frac{m_t}{\sqrt{v_t}} = \frac{1 - \beta_1^t}{\sqrt{1 - \beta_2^t}}`)}.`,
      ml: 'Without correction the first Adam steps have the wrong size: with β₂ = 0.999 the step is about 3 times too big at t = 1 and still wrong after hundreds of steps. With correction every step is about η.',
      eg: 'β₁ = 0.9, β₂ = 0.999, t = 1: m = 0.1g, v = 0.001g², ratio 0.1/√0.001 = 3.1623. t = 10: 0.6513/√0.00996 = 6.528. Corrected: 1 at every t.',
      tg: { plain: 'Adam-oda averages m, v 0-la start aagum, so modhal steps-la unmaiyaana gradient-a vida romba chinnadhu. 1 − βᵗ-aal divide panna thirumba sariyaana size varum. Inga gradient ovvoru step-um same, so unmaiyaana average g dhaan.',
        maths: `Constant g-ku ${T(R`m_t = (1 - \beta_1^t)\,g,\ \ v_t = (1 - \beta_2^t)\,g^2`)}, so ${T(R`\hat m_t = g,\ \hat v_t = g^2`)} sariyaa. Correct pannaadha step ratio: ${T(R`\frac{m_t}{\sqrt{v_t}} = \frac{1 - \beta_1^t}{\sqrt{1 - \beta_2^t}}`)}.`,
        ml: 'Correction illaama modhal Adam steps thappaana size: β₂ = 0.999-la t = 1-la step kittatthatta 3 madangu periyadhu, nooru steps-ku appuram-um thappu. Correction-oda ovvoru step-um kittatthatta η.',
        eg: 'β₁ = 0.9, β₂ = 0.999, t = 1: m = 0.1g, v = 0.001g², ratio 0.1/√0.001 = 3.1623. t = 10: 0.6513/√0.00996 = 6.528. Correct panna: ella t-kkum 1.' } },
    say: 'Move <b>β₁</b>, <b>β₂</b> and the gradient <b>g</b>. The x-axis is log₁₀ t (t = 1 to 3000). Blue dashed: m/g (uncorrected average); blue: m̂/g = 1; red: uncorrected step ÷ η; green: corrected step ÷ η. Zones: how big the β₂ correction factor still is.',
    say_tg: '<b>β₁</b>, <b>β₂</b>, gradient <b>g</b> nagatthunga. x-axis log₁₀ t (t = 1 to 3000). Blue dashed: m/g (correct pannaadha average); blue: m̂/g = 1; red: correct pannaadha step ÷ η; green: correct panna step ÷ η. Zones: β₂ correction factor innum evlo periyadhu.',
    widget(el){
      let b1 = 0.9, b2 = 0.999, g = 2;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('factor < 1.1: correction hardly matters', 'factor < 1.1: correction perusaa theva illa')}</span><span class="z-mid">⚠ ${L2('1.1–2: still noticeable', '1.1–2: innum theriyum')}</span><span class="z-bad">❌ ${L2('> 2: uncorrected step badly wrong', '> 2: correct pannaadha step romba thappu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Adam averages at chosen steps, constant gradient (impact table)', 'Choose panna steps-la Adam averages, constant gradient (impact table)')}</div><div class="imp"></div>`;
      const fac = t => 1 / (1 - Math.pow(b2, t));
      const zt = t => { const f = fac(t); return f > 2 ? 'bad' : f > 1.1 ? 'mid' : 'ok'; };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 3.5], y: [0, 8], xlabel: 'log10 t', ylabel: 'ratio' });
      const go = () => {
        const T_ = lt => Math.max(1, Math.round(Math.pow(10, lt)));
        const raw = t => (1 - Math.pow(b1, t)) / Math.sqrt(1 - Math.pow(b2, t));
        const ymax = Math.max(4, Math.min(30, Math.ceil(Math.max(...[1, 2, 5, 10, 20, 50, 100, 300, 1000].map(raw)) + 1)));
        pl.draw({ y: [0, ymax], bands: zoneBands(0, 3.5, 70, lt => zt(T_(lt))), fns: [{ f: lt => 1 - Math.pow(b1, T_(lt)), color: '#2e44b8', dash: true, label: 'm/g' }, { f: () => 1, color: '#2e44b8', width: 3, label: 'm̂/g' }, { f: lt => raw(T_(lt)), color: '#c9403a', width: 2.5, label: 'raw step/η' }, { f: () => 1, color: '#0f766e', dash: true, label: 'corrected step/η' }], points: [1, 10, 100].map(t => ({ x: Math.log10(t), y: Math.min(raw(t), ymax), r: 4, color: '#c9403a', label: f4(raw(t)) })) });
        const z1 = zt(1);
        const tHalf = Math.ceil(Math.log(0.5) / Math.log(b2)), t10 = Math.ceil(Math.log(1 - 1 / 1.1) / Math.log(b2));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z1}">${ZI[z1]} ${L2(`With β₂ = ${b2}, the v-correction factor is above 2 until t = ${tHalf} and above 1.1 until t = ${t10}. Without correction the step at t = 1 would be ${f4(raw(1))} η instead of η.`, `β₂ = ${b2}-la v-correction factor t = ${tHalf} varaikkum 2-ku mela, t = ${t10} varaikkum 1.1-ku mela. Correction illaama t = 1-la step η-ku badhila ${f4(raw(1))} η aagum.`)}</div>`;
        const m1 = (1 - b1) * g, v1 = (1 - b2) * g * g;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">t = 1</div>${tex(`m_1 = (1 - ${b1})(${nn(g)}) = ${nn(m1)}`)}${tex(`v_1 = (1 - ${b2})(${nn(g)})^2 = ${nn(v1)}`)}${tex(`\\hat m_1 = \\frac{${nn(m1)}}{1 - ${b1}} = ${nn(m1 / (1 - b1))},\\quad \\hat v_1 = \\frac{${nn(v1)}}{1 - ${b2}} = ${nn(v1 / (1 - b2))}`)}${tex(`\\text{raw: } \\frac{${nn(m1)}}{\\sqrt{${nn(v1)}}} = ${f4(m1 / Math.sqrt(v1))},\\quad \\text{corrected: } \\frac{${nn(m1 / (1 - b1))}}{\\sqrt{${nn(v1 / (1 - b2))}}} = 1`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>1 − β₁ᵗ</th><th>1 − β₂ᵗ</th><th>m</th><th>v</th><th>m̂</th><th>v̂</th><th>${L2('raw step ÷ η', 'raw step ÷ η')}</th><th>zone</th></tr>${[1, 2, 5, 10, 100, 1000].map(t => { const c1 = 1 - Math.pow(b1, t), c2 = 1 - Math.pow(b2, t); return `<tr class="${t === 1 ? 'cur' : ''}"><td>${t}</td><td>${f4(c1)}</td><td>${nn(c2)}</td><td>${nn(c1 * g)}</td><td>${nn(c2 * g * g)}</td><td>${nn(g)}</td><td>${nn(g * g)}</td><td>${f4(c1 / Math.sqrt(c2))}</td><td>${ZI[zt(t)]}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'β₁', min: 0.5, max: 0.99, step: 0.01, value: b1, onInput: v => { b1 = v; go(); } });
      MK.slider(host, { label: 'β₂', min: 0.9, max: 0.9999, step: 0.0001, value: b2, fmt: v => v.toFixed(4), onInput: v => { b2 = v; go(); } });
      MK.slider(host, { label: 'g', min: 0.1, max: 10, step: 0.1, value: g, onInput: v => { g = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: momentum, Nesterov, RMSProp and Adam', tag: 'Exam working',
    intro: { word: 'One weight, a few update steps, every method', plain: 'Exam questions give one weight, its error function (or its gradients) and the settings, and ask for one to three update steps. Type your numbers: every line of working appears, for every method.',
      maths: `E(w) = c·w², so ${T(R`g = 2cw`)}. Or type the gradients g₁, g₂, g₃ directly (then the look-ahead of Nesterov is not used).`,
      ml: 'This is exactly what the optimiser does for each of the millions of weights in a real network, at every step.',
      eg: 'w = 1, c = 1, η = 0.1, α = 0.9, ρ = 0.9, β₁ = 0.9, β₂ = 0.999, 2 steps: GD 0.64, momentum 0.46, Nesterov 0.496, RMSProp 0.4989, Adam 0.8004.',
      tg: { plain: 'Exam questions oru weight, adhoda error function (illa gradients), settings kuduthu, oru-moonu update steps kekkum. Unga numbers type pannunga: ovvoru method-kkum ovvoru line working-um varum.',
        maths: `E(w) = c·w², so ${T(R`g = 2cw`)}. Illa gradients g₁, g₂, g₃-a nera type pannunga (appo Nesterov look-ahead use aagaadhu).`,
        ml: 'Real network-la millions of weights ovvonnukkum ovvoru step-um optimiser sariyaa idha dhaan pannum.',
        eg: 'w = 1, c = 1, η = 0.1, α = 0.9, ρ = 0.9, β₁ = 0.9, β₂ = 0.999, 2 steps: GD 0.64, momentum 0.46, Nesterov 0.496, RMSProp 0.4989, Adam 0.8004.' } },
    say: 'Type the start weight w, c in E = c·w² (or leave c and type gradients), η, α, ρ, β₁, β₂ and the number of steps (1–3). Every exam step appears below.',
    say_tg: 'Start weight w, E = c·w²-la c (illa c-a vittuttu gradients type pannunga), η, α, ρ, β₁, β₂, steps ennikkai (1–3) type pannunga. Ovvoru exam step-um keezha varum.',
    widget(el){
      const F = [['w0', '1'], ['c', '1'], ['lr', '0.1'], ['a', '0.9'], ['rho', '0.9'], ['b1', '0.9'], ['b2', '0.999'], ['n', '2'], ['gs', '']];
      const LAB = { w0: 'w(0)', c: 'c (E = c·w²)', lr: 'η', a: 'α (momentum)', rho: 'ρ (RMSProp)', b1: 'β₁', b2: 'β₂', n: L2('steps (1–3)', 'steps (1–3)'), gs: L2('gradients (optional, e.g. 0.5, 0.3)', 'gradients (optional, e.g. 0.5, 0.3)') };
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${LAB[k]}<input type="${k === 'gs' ? 'text' : 'number'}" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const w0 = +g('w0'), c = +g('c'), lr = +g('lr'), a = +g('a'), rho = +g('rho'), b1 = +g('b1'), b2 = +g('b2'), n = Math.round(+g('n'));
        const gs = String(g('gs') || '').split(/[,\s]+/).filter(s => s !== '').map(Number);
        const out = el.querySelector('.mlwork');
        if (![w0, c, lr, a, rho, b1, b2, n].every(Number.isFinite) || n < 1 || n > 3 || b1 >= 1 || b2 >= 1 || rho >= 1 || lr <= 0){ out.innerHTML = `<p>${L2('Type numbers in every box: steps 1–3, η > 0, and α, ρ, β₁, β₂ below 1.', 'Ellaa box-layum numbers type pannunga: steps 1–3, η > 0, α, ρ, β₁, β₂ 1-ku keezha.')}</p>`; return; }
        const useG = gs.length > 0 && gs.every(Number.isFinite);
        const o = { w0, c, lr, a, b1, b2, n, gs: useG ? gs : undefined };
        const gtx = (r, x) => useG && Number.isFinite(gs[r.t - 1]) ? `g_${r.t} = ${nn(r.g)}\\ (\\text{given})` : `g_${r.t} = 2(${nn(c)})(${nn(x)}) = ${nn(r.g)}`;
        const zOf = rows => { const ws = [w0, ...rows.map(r => r.w)]; if (!ws.every(Number.isFinite) || Math.abs(ws[ws.length - 1]) > Math.abs(w0)) return 'bad'; return ws.some((x, i) => i && x * ws[i - 1] < 0) ? 'mid' : 'ok'; };
        const block = (title, rows, lines) => { const z = zOf(rows); return `<li><div class="mh-st"><b>${title}</b> — w = ${rows.map(r => nn(r.w)).join(' → ')} ${ZI[z]}</div>${rows.map(r => lines(r).map(l => `<div class="mh-sm">${tex(l)}</div>`).join('')).join('')}</li>`; };
        let h = '<ol class="mh-steps">';
        const GD = steps1D('gd', o), MO = steps1D('mom', o), NA = steps1D('nag', o), RM = steps1D('rms', Object.assign({}, o, { a: rho })), AD = steps1D('adam', o);
        h += block(L2('Plain GD', 'Plain GD'), GD, r => [gtx(r, r.wOld), `w_${r.t} = ${nn(r.wOld)} - ${nn(lr)}(${nn(r.g)}) = ${nn(r.w)}`]);
        h += block(L2('Momentum', 'Momentum'), MO, r => [gtx(r, r.wOld), `\\Delta w_${r.t} = -${nn(lr)}(${nn(r.g)}) + ${nn(a)}(${nn(r.vOld)}) = ${nn(r.v)}`, `w_${r.t} = ${nn(r.wOld)} + (${nn(r.v)}) = ${nn(r.w)}`]);
        h += block(L2('Nesterov', 'Nesterov'), NA, r => [useG ? `\\text{(gradients given: look-ahead not used)}` : `\\tilde w = ${nn(r.wOld)} + ${nn(a)}(${nn(r.vOld)}) = ${nn(r.look)}`, gtx(r, r.look), `v_${r.t} = ${nn(a)}(${nn(r.vOld)}) - ${nn(lr)}(${nn(r.g)}) = ${nn(r.v)}`, `w_${r.t} = ${nn(r.wOld)} + (${nn(r.v)}) = ${nn(r.w)}`]);
        h += block(L2('RMSProp', 'RMSProp'), RM, r => [gtx(r, r.wOld), `s_${r.t} = ${nn(rho)}\\,s_{${r.t - 1}} + ${nn(1 - rho)}(${nn(r.g)})^2 = ${nn(r.s)}`, `w_${r.t} = ${nn(r.wOld)} - \\frac{${nn(lr)}(${nn(r.g)})}{\\sqrt{${nn(r.s)}}} = ${nn(r.wOld)} - \\frac{${nn(lr * r.g)}}{${nn(Math.sqrt(r.s))}} = ${nn(r.w)}`]);
        h += block(L2('Adam', 'Adam'), AD, r => [gtx(r, r.wOld), `m_${r.t} = ${nn(b1)}\\,m_{${r.t - 1}} + ${nn(1 - b1)}(${nn(r.g)}) = ${nn(r.m)},\\quad v_${r.t} = ${nn(b2)}\\,v_{${r.t - 1}} + ${nn(1 - b2)}(${nn(r.g)})^2 = ${nn(r.v)}`, `\\hat m_${r.t} = \\frac{${nn(r.m)}}{${nn(r.c1)}} = ${nn(r.mh)},\\quad \\hat v_${r.t} = \\frac{${nn(r.v)}}{${nn(r.c2)}} = ${nn(r.vh)}`, `w_${r.t} = ${nn(r.wOld)} - ${nn(lr)}\\cdot\\frac{${nn(r.mh)}}{\\sqrt{${nn(r.vh)}}} = ${nn(r.wOld)} - ${nn(-r.step)} = ${nn(r.w)}`]);
        h += '</ol>';
        const zm = zOf(MO);
        h += `<div class="zverdict z-${zm}">${ZI[zm]} ${zm === 'ok' ? L2('Momentum moves steadily towards w = 0.', 'Momentum w = 0 pakkam steady-aa nagarudhu.') : zm === 'mid' ? L2('Momentum overshoots past w = 0 (sign change): it will swing back.', 'Momentum w = 0-a thaandi overshoot (sign maatram): thirumbi aadum.') : L2('Momentum moves away from the minimum: lower η or α.', 'Momentum minimum-la irundhu vilagudhu: η illa α-a kuraiyunga.')}</div><div class="mh-ans">${L2('After', 'Appuram')} ${n} ${L2('steps', 'steps')}: GD ${nn(GD[n - 1].w)}, ${L2('momentum', 'momentum')} ${nn(MO[n - 1].w)}, Nesterov ${nn(NA[n - 1].w)}, RMSProp ${nn(RM[n - 1].w)}, Adam ${nn(AD[n - 1].w)}</div>`;
        out.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Plain GD vs momentum on E = w² (plain Python)', kind: 'Data written in the code',
    say: 'The error function E = w², the start w = 1, η = 0.1 and α = 0.9 are <b>written into the code</b>. Two weights walk side by side: one with plain GD, one with momentum. Press <b>Trace step by step</b> and compare with slide 5: 0.8 / 0.8, then 0.64 / 0.46, then 0.512 / 0.062, and at step 4 momentum overshoots below 0.',
    say_tg: 'Error function E = w², start w = 1, η = 0.1, α = 0.9 <b>code-laye ezhudhirukku</b>. Rendu weights pakkathula pakkathula nadakkum: onnu plain GD, innonnu momentum. <b>Trace step by step</b> press panni slide 5-oda compare pannunga: 0.8 / 0.8, appuram 0.64 / 0.46, appuram 0.512 / 0.062, step 4-la momentum 0-ku keezha overshoot.',
    code: `def grad(w):
    return 2 * w

lr, alpha = 0.1, 0.9
w_gd, w_mom, v = 1.0, 1.0, 0.0
print("t  plain  momentum  step")
for t in range(1, 6):
    w_gd = w_gd - lr * grad(w_gd)
    v = alpha * v - lr * grad(w_mom)
    w_mom = w_mom + v
    print(t, round(w_gd, 4), round(w_mom, 4), round(v, 4))`,
    vars: [['grad(w)', 'slope of E = w²', '2 * w', 'dE/dw = 2w'], ['lr', 'learning rate η', 'given', '0.1'], ['alpha', 'momentum α', 'given', '0.9'], ['w_gd', 'weight walked by plain GD', 'w − η·2w = 0.8w', '1 → 0.8 → 0.64 → 0.512'], ['v', 'momentum step Δw', 'alpha * v − lr * grad', '−0.2, −0.34, −0.398'], ['w_mom', 'weight walked by momentum', 'w + v', '1 → 0.8 → 0.46 → 0.062']],
    vars_tg: [['E = w²-oda slope', '2 * w'], ['learning rate η', 'kuduthadhu'], ['momentum α', 'kuduthadhu'], ['plain GD nadakkura weight', 'w − η·2w = 0.8w'], ['momentum step Δw', 'alpha * v − lr * grad'], ['momentum nadakkura weight', 'w + v']],
    help: { problem: 'E(w) = w², w(0) = 1, η = 0.1, α = 0.9. Find w after each of 5 steps with plain GD and with momentum.',
      formulas: [[R`w \leftarrow w - \eta g;\qquad v \leftarrow \alpha v - \eta g,\ w \leftarrow w + v`, L2s('plain and momentum', 'plain, momentum')]],
      steps: [['Step 1: both move by −0.2.', R`0.8,\ 0.8`], ['Step 2.', R`0.8 - 0.16 = 0.64;\quad v = -0.16 - 0.18 = -0.34,\ 0.46`], ['Step 3.', R`0.512;\quad v = -0.092 - 0.306 = -0.398,\ 0.062`], ['Step 4: momentum overshoots.', R`0.4096;\quad v = -0.0124 - 0.3582 = -0.3706,\ -0.3086`]],
      answer: 'Plain: 0.8, 0.64, 0.512, 0.4096, 0.3277. Momentum: 0.8, 0.46, 0.062, −0.3086, −0.5804 (it swings past 0 and will come back).',
      tg: { problem: 'E(w) = w², w(0) = 1, η = 0.1, α = 0.9. Plain GD-oda-um momentum-oda-um 5 steps ovvonnukkum appuram w kandupidinga.',
        steps: ['Step 1: rendum −0.2 nagarum.', 'Step 2.', 'Step 3.', 'Step 4: momentum overshoot.'],
        answer: 'Plain: 0.8, 0.64, 0.512, 0.4096, 0.3277. Momentum: 0.8, 0.46, 0.062, −0.3086, −0.5804 (0-a thaandi aadi thirumbi varum).' } } },

  { t: 'Your numbers: momentum and Adam step by step', kind: 'Data typed by the user',
    say: 'You <b>type</b> the start weight, c in E = c·w², the learning rate and the number of steps. The program prints every momentum step (α = 0.9) and every Adam step (β₁ = 0.9, β₂ = 0.999) with the bias-corrected m̂ and v̂. Try 1, 1, 0.1, 3 first: Adam gives 0.9, 0.8004, 0.7016.',
    say_tg: 'Start weight, E = c·w²-la c, learning rate, steps ennikkai <b>type</b> pannunga. Program ovvoru momentum step (α = 0.9), ovvoru Adam step (β₁ = 0.9, β₂ = 0.999)-um bias-correct panna m̂, v̂-oda print pannum. Modhalla 1, 1, 0.1, 3 try pannunga: Adam 0.9, 0.8004, 0.7016.',
    input: '1\n1\n0.1\n3',
    code: `import math

w0 = float(input("start weight w0: "))
c = float(input("c in E = c*w^2: "))
lr = float(input("learning rate: "))
steps = int(input("number of steps: "))
alpha, b1, b2, eps = 0.9, 0.9, 0.999, 1e-8

w, v = w0, 0.0
print("Momentum")
for t in range(1, steps + 1):
    g = 2 * c * w
    v = alpha * v - lr * g
    w = w + v
    print("  step", t, "g =", round(g, 4), "dw =", round(v, 4), "w =", round(w, 4))

w, m, s = w0, 0.0, 0.0
print("Adam")
for t in range(1, steps + 1):
    g = 2 * c * w
    m = b1 * m + (1 - b1) * g
    s = b2 * s + (1 - b2) * g * g
    m_hat = m / (1 - b1 ** t)
    s_hat = s / (1 - b2 ** t)
    w = w - lr * m_hat / (math.sqrt(s_hat) + eps)
    print("  step", t, "m_hat =", round(m_hat, 4), "v_hat =", round(s_hat, 4), "w =", round(w, 4))`,
    vars: [['w0, c, lr, steps', 'your inputs', 'input()', '1, 1, 0.1, 3'], ['g', 'gradient of c·w²', '2 * c * w', '2, 1.6, 0.92 (momentum)'], ['v', 'momentum step', 'alpha * v − lr * g', '−0.2, −0.34, −0.398'], ['m, s', 'Adam averages of g and g²', 'moving averages', 'm = 0.2, s = 0.004 at t = 1'], ['m_hat, s_hat', 'bias-corrected averages', 'divide by 1 − βᵗ', '2 and 4 at t = 1'], ['w', 'the weight after each step', 'update rule', 'Adam: 0.9, 0.8004, 0.7016']],
    vars_tg: [['unga inputs', 'input()'], ['c·w²-oda gradient', '2 * c * w'], ['momentum step', 'alpha * v − lr * g'], ['g, g²-oda Adam averages', 'moving averages'], ['bias-correct panna averages', '1 − βᵗ-aal divide'], ['ovvoru step-ku appuram weight', 'update rule']],
    help: { problem: 'With w0 = 1, c = 1, η = 0.1: three momentum steps and three Adam steps.',
      formulas: [[R`\hat m_t = \frac{m_t}{1-\beta_1^t},\ \hat v_t = \frac{v_t}{1-\beta_2^t},\ w \leftarrow w - \eta\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`, L2s('Adam', 'Adam')]],
      steps: [['Momentum.', R`0.8,\ 0.46,\ 0.062`], ['Adam t = 1.', R`\hat m = 2,\ \hat v = 4,\ w = 0.9`], ['Adam t = 2.', R`\hat m = 1.8947,\ \hat v = 3.6198,\ w = 0.8004`], ['Adam t = 3.', R`\hat m = 1.7863,\ \hat v = 3.2671,\ w = 0.7016`]],
      answer: 'Momentum races ahead (0.062 after 3 steps); Adam moves almost exactly η = 0.1 per step (0.9, 0.8004, 0.7016).',
      tg: { problem: 'w0 = 1, c = 1, η = 0.1-oda: moonu momentum steps, moonu Adam steps.',
        steps: ['Momentum.', 'Adam t = 1.', 'Adam t = 2.', 'Adam t = 3.'],
        answer: 'Momentum vegamaa munnaadi pogum (3 steps-la 0.062); Adam ovvoru step-um kittatthatta sariyaa η = 0.1 nagarum (0.9, 0.8004, 0.7016).' } } },

  { t: 'Optimiser race on the ravine x² + 10y² (numpy + matplotlib)', kind: 'Library: numpy',
    say: 'Four optimisers written with numpy start at (−4, 1) on the ravine f = x² + 10y²: plain GD (η = 0.09, zig-zags), momentum (η = 0.01, α = 0.9), RMSProp (η = 0.1) and Adam (η = 0.1). The first plot draws their paths on the contour map, the second the loss per step on a log scale. Press <b>Run</b> (too many steps to trace line by line).',
    say_tg: 'Numpy-la ezhudhuna naalu optimisers ravine f = x² + 10y²-la (−4, 1)-la start aagum: plain GD (η = 0.09, zig-zag), momentum (η = 0.01, α = 0.9), RMSProp (η = 0.1), Adam (η = 0.1). Modhal plot contour map-la paths varaiyum, rendaavadhu log scale-la step-ku loss. <b>Run</b> press pannunga (line by line trace panna steps romba adhigam).',
    code: `import numpy as np
import matplotlib.pyplot as plt

H = np.array([2.0, 20.0])            # gradient of x^2 + 10y^2 is H * p

def f(p):
    return p[0] ** 2 + 10 * p[1] ** 2

def run(method, lr, steps=60, a=0.9, b2=0.999, eps=1e-8):
    p = np.array([-4.0, 1.0])
    v = np.zeros(2); m = np.zeros(2); s = np.zeros(2)
    path = [p.copy()]
    for t in range(1, steps + 1):
        g = H * p
        if method == "sgd":
            p = p - lr * g
        elif method == "momentum":
            v = a * v - lr * g
            p = p + v
        elif method == "rmsprop":
            s = a * s + (1 - a) * g * g
            p = p - lr * g / (np.sqrt(s) + eps)
        elif method == "adam":
            m = a * m + (1 - a) * g
            s = b2 * s + (1 - b2) * g * g
            m_hat = m / (1 - a ** t)
            s_hat = s / (1 - b2 ** t)
            p = p - lr * m_hat / (np.sqrt(s_hat) + eps)
        path.append(p.copy())
    return np.array(path)

runs = {"sgd (lr 0.09)": run("sgd", 0.09), "momentum (lr 0.01)": run("momentum", 0.01),
        "rmsprop (lr 0.1)": run("rmsprop", 0.1), "adam (lr 0.1)": run("adam", 0.1)}
for name, path in runs.items():
    print(f"{name:20s} step 1 {np.round(path[1], 4)}  loss after 60 steps = {f(path[-1]):.5f}")

xs, ys = np.meshgrid(np.linspace(-4.5, 4.5, 200), np.linspace(-1.5, 1.5, 200))
fig, ax = plt.subplots(1, 2, figsize=(11, 4))
ax[0].contour(xs, ys, xs ** 2 + 10 * ys ** 2, levels=[0.5, 2, 6, 12, 20, 30], colors="lightgrey")
for name, path in runs.items():
    ax[0].plot(path[:, 0], path[:, 1], marker=".", label=name)
    ax[1].semilogy([f(q) for q in path], label=name)
ax[0].set_title("paths on f = x^2 + 10y^2"); ax[0].legend(fontsize=8)
ax[1].set_xlabel("step"); ax[1].set_ylabel("loss (log scale)"); ax[1].legend(fontsize=8)
plt.tight_layout()
plt.show()`,
    vars: [['H', 'curvatures of the ravine', 'gradient is (2x, 20y)', '[2, 20]'], ['run(method, lr)', 'walks one optimiser for 60 steps', 'loop over t = 1 … 60', 'returns the path'], ['v, m, s', 'optimiser state, one number per coordinate', 'np.zeros(2)', 'start at 0'], ['path[1]', 'position after one step', 'first update', 'sgd (−3.28, −0.8), adam (−3.9, 0.9)'], ['f(path[-1])', 'loss at the end', 'x² + 10y²', 'sgd ≈ 0 (zig-zags but converges), rmsprop 0.0001, adam 0.012, momentum 0.013']],
    vars_tg: [['ravine-oda curvatures', 'gradient (2x, 20y)'], ['oru optimiser-a 60 steps nadakka vaikkum', 't = 1 … 60 loop'], ['optimiser state, coordinate-ku oru number', 'np.zeros(2)'], ['oru step-ku appuram position', 'modhal update'], ['kadaisi-la loss', 'x² + 10y²']],
    help: { problem: 'Compare plain GD, momentum, RMSProp and Adam on the ravine f = x² + 10y² from (−4, 1).',
      formulas: [[R`\nabla f = (2x,\ 20y)`, L2s('gradient of the ravine', 'ravine gradient')]],
      steps: [['Plain GD η = 0.09, step 1.', R`(-4, 1) - 0.09(-8, 20) = (-3.28,\ -0.8)`], ['Momentum η = 0.01, α = 0.9, step 1 (no old step).', R`(-4, 1) - 0.01(-8, 20) = (-3.92,\ 0.8)`], ['RMSProp η = 0.1, step 1: each coordinate moves η/√0.1 = 0.3162.', R`(-3.6838,\ 0.6838)`], ['Adam η = 0.1, step 1: each coordinate moves exactly η.', R`(-3.9,\ 0.9)`]],
      answer: 'Plain GD zig-zags in y (η = 0.09 is close to the limit 0.1, yet it still converges on this simple bowl); RMSProp and Adam move both coordinates by the same amount at the start, so their paths go straight towards the minimum. Losses after 60 steps: sgd ≈ 0, rmsprop 0.0001, adam 0.012, momentum 0.013 (momentum and Adam are still swinging gently).',
      tg: { problem: 'Ravine f = x² + 10y²-la (−4, 1)-la irundhu plain GD, momentum, RMSProp, Adam compare pannunga.',
        steps: ['Plain GD η = 0.09, step 1.', 'Momentum η = 0.01, α = 0.9, step 1 (pazhaya step illa).', 'RMSProp η = 0.1, step 1: ovvoru coordinate-um η/√0.1 = 0.3162 nagarum.', 'Adam η = 0.1, step 1: ovvoru coordinate-um sariyaa η nagarum.'],
        answer: 'Plain GD y-la zig-zag (η = 0.09 limit 0.1-ku pakkam, aana indha simple bowl-la converge aagudhu); RMSProp, Adam start-la rendu coordinates-aiyum orey alavu nagartthum, so avanga paths minimum-ku nera pogum. 60 steps-ku appuram losses: sgd ≈ 0, rmsprop 0.0001, adam 0.012, momentum 0.013 (momentum, Adam innum mella aadudhu).' } } },

  { t: 'Learning-rate schedules and Adam\'s bias correction (numpy)', kind: 'Library: numpy',
    say: 'Part 1 prints and plots step decay, exponential decay and 1/t decay for 100 epochs with η₀ = 0.1. Part 2 runs Adam\'s averages for a constant gradient g = 2 and prints m, v, the corrected m̂, v̂ and the step size with and without correction: the uncorrected step is wrong for hundreds of steps. Press <b>Run</b>.',
    say_tg: 'Part 1 η₀ = 0.1-oda 100 epochs-ku step decay, exponential decay, 1/t decay print panni plot pannum. Part 2 constant gradient g = 2-ku Adam averages odavittu m, v, correct panna m̂, v̂, correction-oda-um illaama-um step size print pannum: correct pannaadha step nooru steps varaikkum thappu. <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

lr0 = 0.1
t = np.arange(0, 101)
step_decay = lr0 * 0.5 ** (t // 10)
exp_decay = lr0 * np.exp(-0.05 * t)
inv_decay = lr0 / (1 + 0.1 * t)
for e in [0, 10, 20, 50, 100]:
    print(f"t = {e:3d}: step {step_decay[e]:.5f}  exp {exp_decay[e]:.5f}  1/t {inv_decay[e]:.5f}")

plt.plot(t, step_decay, label="step: 0.1 * 0.5^(t//10)")
plt.plot(t, exp_decay, label="exp: 0.1 * e^(-0.05 t)")
plt.plot(t, inv_decay, label="1/t: 0.1 / (1 + 0.1 t)")
plt.xlabel("epoch t"); plt.ylabel("learning rate"); plt.legend()
plt.show()

b1, b2, g = 0.9, 0.999, 2.0
m = v = 0.0
print("t    m       v         m_hat  v_hat  raw step/lr  corrected step/lr")
for k in range(1, 1001):
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * g * g
    if k in (1, 2, 5, 10, 100, 1000):
        mh, vh = m / (1 - b1 ** k), v / (1 - b2 ** k)
        print(f"{k:<4d} {m:.4f}  {v:.6f}  {mh:.3f}  {vh:.3f}  {m / np.sqrt(v):.4f}       {mh / np.sqrt(vh):.4f}")`,
    vars: [['t', 'epochs 0 … 100', 'np.arange(0, 101)', '101 numbers'], ['step_decay', 'halve every 10 epochs', 'lr0 * 0.5 ** (t // 10)', '0.025 at t = 20'], ['exp_decay', 'smooth exponential fall', 'lr0 * np.exp(-0.05 * t)', '0.03679 at t = 20'], ['inv_decay', '1/t decay', 'lr0 / (1 + 0.1 * t)', '0.03333 at t = 20'], ['m, v', 'Adam averages for constant g = 2', 'moving averages from 0', 'm = 0.2, v = 0.004 at k = 1'], ['m / np.sqrt(v)', 'uncorrected step ÷ lr', 'no bias correction', '3.1623 at k = 1, 6.528 at k = 10']],
    vars_tg: [['epochs 0 … 100', 'np.arange(0, 101)'], ['10 epochs-ku paadhi', 'lr0 * 0.5 ** (t // 10)'], ['smooth exponential irakkam', 'lr0 * np.exp(-0.05 * t)'], ['1/t decay', 'lr0 / (1 + 0.1 * t)'], ['constant g = 2-ku Adam averages', '0-la irundhu moving averages'], ['correct pannaadha step ÷ lr', 'bias correction illa']],
    help: { problem: 'Tabulate the three schedules at t = 0, 10, 20, 50, 100, and show why Adam needs bias correction.',
      formulas: [[R`\frac{m_t}{\sqrt{v_t}} = \frac{1-\beta_1^t}{\sqrt{1-\beta_2^t}}\ \text{(constant g)}`, L2s('uncorrected step ratio', 'correct pannaadha step ratio')]],
      steps: [['Schedules at t = 20.', R`0.025,\ 0.03679,\ 0.03333`], ['Schedules at t = 100.', R`0.0000977,\ 0.00067,\ 0.00909`], ['Adam k = 1.', R`m = 0.2,\ v = 0.004,\ \tfrac{0.2}{\sqrt{0.004}} = 3.1623`], ['Adam k = 10.', R`m = 2(1 - 0.9^{10}) = 1.3026,\ v = 4(1 - 0.999^{10}) = 0.03982,\ \tfrac{1.3026}{0.19955} = 6.528`]],
      answer: 'Exponential decay falls fastest late on; 1/t slowest. Without correction Adam\'s step is 3.16× (t = 1) to 6.5× (t = 10) too big; with correction it is exactly 1 × lr.',
      tg: { problem: 't = 0, 10, 20, 50, 100-la moonu schedules table pannunga; Adam-ku bias correction yen venum nu kaattunga.',
        steps: ['t = 20-la schedules.', 't = 100-la schedules.', 'Adam k = 1.', 'Adam k = 10.'],
        answer: 'Exponential decay late-aa vegamaa kuraiyum; 1/t mella. Correction illaama Adam step 3.16× (t = 1)-la irundhu 6.5× (t = 10) periyadhu; correction-oda sariyaa 1 × lr.' } } },

  { t: 'Real-world: SGD with momentum vs Adam on handwritten digits (scikit-learn)', kind: 'Library: scikit-learn',
    say: 'A post office wants to read handwritten PIN-code digits (8×8 images, 1797 samples). We train the same network (one hidden layer of 32 ReLU neurons, mini-batches of 32) with four optimisers: SGD without momentum, SGD + momentum 0.9, SGD + Nesterov 0.9, and Adam. The inputs are normalised with <code>StandardScaler</code>. We print the loss after 5 epochs (speed) and the test accuracy, and plot the loss curves. Press <b>Run</b> (a few seconds; numbers may differ slightly between library versions).',
    say_tg: 'Oru post office kaiyezhuthu PIN-code digits-a padikkanum (8×8 images, 1797 samples). Adhe network-a (32 ReLU neurons-oda oru hidden layer, 32-oda mini-batches) naalu optimisers-oda train pannrom: momentum illaadha SGD, SGD + momentum 0.9, SGD + Nesterov 0.9, Adam. Inputs <code>StandardScaler</code>-aal normalise aagudhu. 5 epochs-ku appuram loss (speed), test accuracy print panni, loss curves plot pannrom. <b>Run</b> press pannunga (sila seconds; library version-ku version numbers konjam maaralaam).',
    code: `import warnings
warnings.filterwarnings("ignore")
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
sc = StandardScaler().fit(Xtr)                 # statistics from the training set only
Xtr_s, Xte_s = sc.transform(Xtr), sc.transform(Xte)

setups = [("sgd, no momentum", dict(solver="sgd", momentum=0.0, learning_rate_init=0.01)),
          ("sgd, momentum 0.9", dict(solver="sgd", momentum=0.9, nesterovs_momentum=False, learning_rate_init=0.01)),
          ("sgd, Nesterov 0.9", dict(solver="sgd", momentum=0.9, nesterovs_momentum=True, learning_rate_init=0.01)),
          ("adam", dict(solver="adam", learning_rate_init=0.001))]
for name, kw in setups:
    m = MLPClassifier(hidden_layer_sizes=(32,), max_iter=40, batch_size=32, random_state=0, **kw)
    m.fit(Xtr_s, ytr)
    print(f"{name:18s} loss after 5 epochs = {m.loss_curve_[4]:.3f}  test accuracy = {m.score(Xte_s, yte):.3f}")
    plt.plot(m.loss_curve_, label=name)

raw = MLPClassifier(hidden_layer_sizes=(32,), max_iter=40, batch_size=32, random_state=0,
                    solver="sgd", momentum=0.9, learning_rate_init=0.01).fit(Xtr, ytr)
print(f"momentum, inputs NOT normalised: test accuracy = {raw.score(Xte, yte):.3f}")
plt.xlabel("epoch"); plt.ylabel("training loss"); plt.yscale("log"); plt.legend()
plt.show()`,
    vars: [['X, y', '1797 images of 64 pixels, labels 0–9', 'load_digits()', '1257 train, 540 test'], ['sc', 'input normaliser', 'StandardScaler fitted on the training set', 'mean 0, std 1 per pixel'], ['solver, momentum', 'the optimiser and α', 'MLPClassifier arguments', 'sgd 0 / 0.9 / Nesterov, adam'], ['m.loss_curve_', 'training loss after each epoch', 'set by fit()', 'after 5 epochs: about 1.14 without momentum, 0.15 with'], ['m.score', 'test accuracy', 'fraction correct', 'about 0.94 (no momentum) to 0.97 (momentum, Adam)']],
    vars_tg: [['64 pixels-oda 1797 images, labels 0–9', 'load_digits()'], ['input normaliser', 'training set-la fit aana StandardScaler'], ['optimiser, α', 'MLPClassifier arguments'], ['ovvoru epoch-ku appuram training loss', 'fit() set pannum'], ['test accuracy', 'correct pangu']],
    help: { problem: 'Does momentum (or Adam) make backprop faster and better on real data? Does input normalisation help?',
      formulas: [[R`v \leftarrow \alpha v - \eta g\ \ (\alpha = 0.9);\qquad \text{Adam } \eta = 0.001`, L2s('the two families', 'rendu families')]],
      steps: [['SGD without momentum.', R`\text{loss}_5 \approx 1.14,\ \text{acc} \approx 0.94`], ['SGD + momentum 0.9 (and Nesterov).', R`\text{loss}_5 \approx 0.15,\ \text{acc} \approx 0.97`], ['Adam.', R`\text{loss}_5 \approx 0.50,\ \text{acc} \approx 0.97`], ['Momentum without normalisation.', R`\text{acc} \approx 0.95`]],
      answer: 'Momentum cuts the loss after 5 epochs from about 1.14 to 0.15 and raises accuracy from 0.94 to 0.97; Adam reaches the same accuracy with its default η. Normalised inputs help as well.',
      tg: { problem: 'Real data-la momentum (illa Adam) backprop-a fast-aa, better-aa aakkumaa? Input normalisation udhavumaa?',
        steps: ['Momentum illaadha SGD.', 'SGD + momentum 0.9 (Nesterov-um).', 'Adam.', 'Normalisation illaama momentum.'],
        answer: 'Momentum 5 epochs-ku appuram loss-a kittatthatta 1.14-la irundhu 0.15-ku kuraikkum, accuracy 0.94-la irundhu 0.97; Adam adhoda default η-laye adhe accuracy. Normalise panna inputs-um udhavum.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `w, v = 1.0, 0.0
for t in range(2):
    v = 0.9 * v - 0.1 * 2 * w
    w = w + v
print(round(w, 2))`, opts: ['0.46', '0.64', '0.8'], ans: '0.46',
    why: 'Momentum on E = w²: step 1 v = −0.2, w = 0.8; step 2 v = 0.9(−0.2) − 0.16 = −0.34, w = 0.46. (0.64 would be plain GD.)',
    why_tg: 'E = w²-la momentum: step 1 v = −0.2, w = 0.8; step 2 v = 0.9(−0.2) − 0.16 = −0.34, w = 0.46. (0.64 plain GD.)' },
  { lv: 'b', code: `print(0.1 * 0.5 ** (25 // 10))`, opts: ['0.025', '0.0125', '0.05'], ans: '0.025',
    why: '25 // 10 = 2 (integer division), so 0.1 × 0.5² = 0.1 × 0.25 = 0.025: step decay at epoch 25.',
    why_tg: '25 // 10 = 2 (integer division), so 0.1 × 0.5² = 0.1 × 0.25 = 0.025: epoch 25-la step decay.' },
  { lv: 'a', code: `m = 0.9 * 0.0 + 0.1 * 2
print(round(m / (1 - 0.9 ** 1), 4))`, opts: ['2.0', '0.2', '0.1'], ans: '2.0',
    why: 'm = 0.2 is the raw average after one step; dividing by 1 − 0.9 = 0.1 gives the bias-corrected m̂ = 2.0, the true gradient.',
    why_tg: 'm = 0.2 oru step-ku appuram raw average; 1 − 0.9 = 0.1-aal divide panna bias-correct panna m̂ = 2.0, unmaiyaana gradient.' },
  { lv: 'a', code: `import math
g = [6.0, 8.0]
n = math.sqrt(g[0] ** 2 + g[1] ** 2)
print([x * 5 / n for x in g])`, opts: ['[3.0, 4.0]', '[5.0, 5.0]', '[6.0, 8.0]'], ans: '[3.0, 4.0]',
    why: 'The norm is 10. Clipping to length 5 multiplies by 5/10 = 0.5: [3.0, 4.0], same direction.',
    why_tg: 'Norm 10. Neelam 5-ku clip panna 5/10 = 0.5-aal multiply: [3.0, 4.0], adhe direction.' },
  { lv: 'b', code: `import math
print(math.ceil(1000 / 32))`, opts: ['32', '31', '31.25'], ans: '32',
    why: '1000 / 32 = 31.25 mini-batches; ceil rounds up to 32 because the last, smaller batch of 8 still gives an update.',
    why_tg: '1000 / 32 = 31.25 mini-batches; kadaisi chinna batch (8)-um oru update kudukkum, so ceil 32-ku round up pannum.' },
];

const NUMERIC = [
  { lv: 'b', q: 'Momentum update: η = 0.05, α = 0.9, previous step Δw(t − 1) = −0.1 and current gradient ∂E/∂w = 0.8. Find Δw(t).', ans: -0.13, tol: 0.0005, unit: '', hint: 'Δw = −η g + α Δw_old.',
    trap: v => Math.abs(v + 0.04) < 1e-4 ? 'That is only the gradient part. Add α × the old step: 0.9 × (−0.1).' : Math.abs(v - 0.05) < 1e-4 ? 'Sign error: the old step is added with +α, so 0.9 × (−0.1) = −0.09 makes the step more negative.' : '',
    steps: [['Gradient part.', R`-\eta g = -0.05 \times 0.8 = -0.04`], ['Momentum part.', R`\alpha\,\Delta w(t-1) = 0.9 \times (-0.1) = -0.09`], ['Add.', R`\Delta w(t) = -0.04 - 0.09 = -0.13`]], answer: 'Δw(t) = −0.13',
    tg: { q: 'Momentum update: η = 0.05, α = 0.9, pona step Δw(t − 1) = −0.1, ippo gradient ∂E/∂w = 0.8. Δw(t) kandupidinga.', hint: 'Δw = −η g + α Δw_old.', steps: ['Gradient part.', 'Momentum part.', 'Add.'], answer: 'Δw(t) = −0.13', trap: 'Adhu gradient part mattum. α × pazhaya step serunga: 0.9 × (−0.1). (0.05-na sign thappu: pazhaya step +α-oda add aagum.)' } },
  { lv: 'b', q: 'Step decay: η₀ = 0.2 and the learning rate is halved every 5 epochs. What is η at epoch 12?', ans: 0.05, tol: 0.0005, unit: '', hint: '⌊12/5⌋ = 2 halvings.',
    trap: v => Math.abs(v - 0.025) < 1e-4 ? 'You halved 3 times. Only full blocks of 5 count: ⌊12/5⌋ = 2.' : Math.abs(v - 0.1) < 1e-4 ? 'That is one halving. By epoch 12, two full blocks of 5 have passed.' : '',
    steps: [['Number of halvings.', R`\lfloor 12/5 \rfloor = 2`], ['Apply.', R`0.2 \times 0.5^2 = 0.2 \times 0.25 = 0.05`]], answer: 'η₁₂ = 0.05',
    tg: { q: 'Step decay: η₀ = 0.2, ovvoru 5 epochs-kkum learning rate paadhi aagudhu. Epoch 12-la η enna?', hint: '⌊12/5⌋ = 2 thadava paadhi.', steps: ['Evlo thadava paadhi.', 'Apply.'], answer: 'η₁₂ = 0.05', trap: '3 thadava paadhi pannirukeenga. Full 5-blocks mattum: ⌊12/5⌋ = 2. (0.1-na oru thadava mattum.)' } },
  { lv: 'b', q: `Exponential decay ${T(R`\eta_t = \eta_0 e^{-kt}`)} with η₀ = 0.1 and k = 0.1. Find η at t = 10. Use ${T(R`e^{-1} = 0.3679`)}.`, ans: 0.03679, tol: 0.0002, unit: '', hint: 'kt = 1.',
    trap: v => Math.abs(v - 0.05) < 1e-3 ? 'That is the 1/t schedule 0.1/(1 + 1). The exponential schedule uses e^(−kt).' : '',
    steps: [['Exponent.', R`kt = 0.1 \times 10 = 1`], ['Apply.', R`0.1 \times e^{-1} = 0.1 \times 0.3679 = 0.03679`]], answer: 'η₁₀ = 0.0368',
    tg: { q: `Exponential decay ${T(R`\eta_t = \eta_0 e^{-kt}`)}, η₀ = 0.1, k = 0.1. t = 10-la η kandupidinga. ${T(R`e^{-1} = 0.3679`)} use pannunga.`, hint: 'kt = 1.', steps: ['Exponent.', 'Apply.'], answer: 'η₁₀ = 0.0368', trap: 'Adhu 1/t schedule 0.1/(1 + 1). Exponential schedule e^(−kt) use pannum.' } },
  { lv: 'a', q: 'RMSProp: the running average is s = 0.5, ρ = 0.9, the new gradient is g = 1 and η = 0.01 (ignore ε). Find the size of the weight change η g / √s_new.', ans: 0.013484, tol: 0.00005, unit: '', hint: 's_new = 0.9 × 0.5 + 0.1 × 1² = 0.55.',
    trap: v => Math.abs(v - 0.018182) < 1e-4 ? 'You divided by s, not by √s. RMSProp uses the square root.' : Math.abs(v - 0.014142) < 1e-4 ? 'You used the old s = 0.5. Update s first: 0.55.' : '',
    steps: [['Update the average.', R`s = 0.9(0.5) + 0.1(1)^2 = 0.45 + 0.1 = 0.55`], ['Square root.', R`\sqrt{0.55} = 0.7416`], ['Step size.', R`\frac{0.01 \times 1}{0.7416} = 0.01348`]], answer: '|Δw| = 0.0135',
    tg: { q: 'RMSProp: odura average s = 0.5, ρ = 0.9, pudhu gradient g = 1, η = 0.01 (ε-a vidunga). Weight change size η g / √s_new kandupidinga.', hint: 's_new = 0.9 × 0.5 + 0.1 × 1² = 0.55.', steps: ['Average update.', 'Square root.', 'Step size.'], answer: '|Δw| = 0.0135', trap: 's-aal divide pannirukeenga, √s-aal illa. RMSProp square root use pannum. (0.014142-na pazhaya s = 0.5 use pannirukeenga; modhalla s-a 0.55-aa update pannunga.)' } },
  { lv: 'a', q: 'Adam with β₁ = 0.9, m₀ = 0. The gradients of the first two steps are g₁ = 1 and g₂ = 0.5. Find the bias-corrected first moment m̂₂.', ans: 0.736842, tol: 0.0005, unit: '', hint: 'm₁ = 0.1, m₂ = 0.9 × 0.1 + 0.1 × 0.5 = 0.14; divide by 1 − 0.9² = 0.19.',
    trap: v => Math.abs(v - 0.14) < 1e-3 ? 'That is the raw m₂. Divide by 1 − β₁² = 0.19.' : Math.abs(v - 1.4) < 1e-3 ? 'You divided by 1 − β₁ = 0.1. At step t = 2 the correction is 1 − β₁² = 0.19.' : '',
    steps: [['Step 1.', R`m_1 = 0.9(0) + 0.1(1) = 0.1`], ['Step 2.', R`m_2 = 0.9(0.1) + 0.1(0.5) = 0.09 + 0.05 = 0.14`], ['Correction factor.', R`1 - 0.9^2 = 1 - 0.81 = 0.19`], ['Corrected.', R`\hat m_2 = 0.14 / 0.19 = 0.7368`]], answer: 'm̂₂ = 0.7368',
    tg: { q: 'Adam β₁ = 0.9, m₀ = 0. Modhal rendu steps gradients g₁ = 1, g₂ = 0.5. Bias-correct panna first moment m̂₂ kandupidinga.', hint: 'm₁ = 0.1, m₂ = 0.9 × 0.1 + 0.1 × 0.5 = 0.14; 1 − 0.9² = 0.19-aal divide.', steps: ['Step 1.', 'Step 2.', 'Correction factor.', 'Correct panna value.'], answer: 'm̂₂ = 0.7368', trap: 'Adhu raw m₂. 1 − β₁² = 0.19-aal divide pannunga. (1.4-na 1 − β₁ = 0.1-aal divide pannirukeenga; t = 2-la correction 1 − β₁² = 0.19.)' } },
  { lv: 'a', q: 'The gradient vector is g = (2, −4, 4) and the clipping threshold is c = 3. After clipping by norm, what is the second component?', ans: -2, tol: 0.0005, unit: '', hint: '‖g‖ = √(4 + 16 + 16) = 6; scale by 3/6.',
    trap: v => Math.abs(v + 3) < 1e-4 ? 'That clips each component to ±3 separately. Clip by the norm: multiply every component by c/‖g‖ = 0.5.' : Math.abs(v + 4) < 1e-4 ? 'The norm 6 is above 3, so clipping is needed.' : '',
    steps: [['Norm.', R`\|g\| = \sqrt{2^2 + 4^2 + 4^2} = \sqrt{36} = 6`], ['Scale factor.', R`c/\|g\| = 3/6 = 0.5`], ['Clipped vector.', R`(1,\ -2,\ 2)`]], answer: 'Second component = −2',
    tg: { q: 'Gradient vector g = (2, −4, 4), clipping threshold c = 3. Norm vechu clip panna appuram rendaavadhu component enna?', hint: '‖g‖ = √(4 + 16 + 16) = 6; 3/6-aal scale.', steps: ['Norm.', 'Scale factor.', 'Clip panna vector.'], answer: 'Rendaavadhu component = −2', trap: 'Adhu ovvoru component-aiyum ±3-ku thani-aa clip pannudhu. Norm vechu clip: ellaa component-aiyum c/‖g‖ = 0.5-aal multiply. (−4-na: norm 6 > 3, clipping venum.)' } },
];

const FILL = [
  { lv: 'b', t: 'Two momentum steps', q: 'E(w) = w², w(0) = 2, η = 0.1, α = 0.5. Find w after two momentum steps.',
    steps: [{ l: 'Gradient at w = 2:', pre: R`g_1 = 2w =`, ans: 4, tol: 0.0005, hint: '2 × 2.' },
      { l: 'First step (no old step):', pre: R`\Delta w(1) = -0.1 \times 4 + 0.5 \times 0 =`, ans: -0.4, tol: 0.0005, hint: 'Only the gradient part.' },
      { l: 'New weight:', pre: R`w(1) = 2 - 0.4 =`, ans: 1.6, tol: 0.0005, hint: 'Add the step.' },
      { l: 'Second step:', pre: R`\Delta w(2) = -0.1 \times 3.2 + 0.5 \times (-0.4) =`, ans: -0.52, tol: 0.0005, hint: '−0.32 − 0.2.' },
      { l: 'Weight after two steps:', pre: R`w(2) = 1.6 - 0.52 =`, ans: 1.08, tol: 0.0005, hint: 'Plain GD would give 1.28.' }],
    answer: 'w = 1.6 then 1.08 (plain GD: 1.6 then 1.28).',
    tg: { t: 'Rendu momentum steps', q: 'E(w) = w², w(0) = 2, η = 0.1, α = 0.5. Rendu momentum steps-ku appuram w kandupidinga.',
      steps: ['w = 2-la gradient:', 'Modhal step (pazhaya step illa):', 'Pudhu weight:', 'Rendaavadhu step:', 'Rendu steps-ku appuram weight:'],
      hints: ['2 × 2.', 'Gradient part mattum.', 'Step-a add pannunga.', '−0.32 − 0.2.', 'Plain GD 1.28 kudukkum.'], answer: 'w = 1.6, appuram 1.08 (plain GD: 1.6, appuram 1.28).' } },
  { lv: 'a', t: 'Two Adam steps with bias correction', q: 'E(w) = w², w(0) = 1, η = 0.1, β₁ = 0.9, β₂ = 0.999, ε ≈ 0.',
    steps: [{ l: 'First moment after step 1 (g₁ = 2):', pre: R`m_1 = 0.1 \times 2 =`, ans: 0.2, tol: 0.0005, hint: '(1 − β₁) g.' },
      { l: 'Second moment after step 1:', pre: R`v_1 = 0.001 \times 2^2 =`, ans: 0.004, tol: 0.00005, hint: '(1 − β₂) g².' },
      { l: 'Weight after step 1 (m̂₁ = 2, v̂₁ = 4):', pre: R`w_1 = 1 - 0.1 \times \tfrac{2}{\sqrt 4} =`, ans: 0.9, tol: 0.0005, hint: 'The step is exactly η.' },
      { l: 'First moment after step 2 (g₂ = 1.8):', pre: R`m_2 = 0.9(0.2) + 0.1(1.8) =`, ans: 0.36, tol: 0.0005, hint: '0.18 + 0.18.' },
      { l: 'Corrected first moment:', pre: R`\hat m_2 = 0.36 / (1 - 0.9^2) =`, ans: 1.8947, tol: 0.0005, hint: '0.36 ÷ 0.19.' },
      { l: 'Weight after step 2 (v̂₂ = 3.6198):', pre: R`w_2 = 0.9 - 0.1 \times \tfrac{1.8947}{\sqrt{3.6198}} =`, ans: 0.8004, tol: 0.0005, hint: '√3.6198 = 1.9026.' }],
    answer: 'w₁ = 0.9, w₂ = 0.8004.',
    tg: { t: 'Bias correction-oda rendu Adam steps', q: 'E(w) = w², w(0) = 1, η = 0.1, β₁ = 0.9, β₂ = 0.999, ε ≈ 0.',
      steps: ['Step 1-ku appuram first moment (g₁ = 2):', 'Step 1-ku appuram second moment:', 'Step 1-ku appuram weight (m̂₁ = 2, v̂₁ = 4):', 'Step 2-ku appuram first moment (g₂ = 1.8):', 'Correct panna first moment:', 'Step 2-ku appuram weight (v̂₂ = 3.6198):'],
      hints: ['(1 − β₁) g.', '(1 − β₂) g².', 'Step sariyaa η.', '0.18 + 0.18.', '0.36 ÷ 0.19.', '√3.6198 = 1.9026.'], answer: 'w₁ = 0.9, w₂ = 0.8004.' } },
  { lv: 'a', t: 'Batch normalisation of one mini-batch', q: 'A neuron outputs (2, 4, 6, 8) for a mini-batch of four. Normalise them (ε ≈ 0) and apply γ = 2, β = 1. Find the first output.',
    steps: [{ l: 'Batch mean:', pre: R`\mu_B = \tfrac{2 + 4 + 6 + 8}{4} =`, ans: 5, tol: 0.0005, hint: '20 ÷ 4.' },
      { l: 'Batch variance:', pre: R`\sigma_B^2 = \tfrac{9 + 1 + 1 + 9}{4} =`, ans: 5, tol: 0.0005, hint: 'Average of squared distances from 5.' },
      { l: 'Standard deviation:', pre: R`\sqrt{5} =`, ans: 2.2361, tol: 0.0005, hint: 'Square root.' },
      { l: 'Normalised first value:', pre: R`\hat x_1 = \tfrac{2 - 5}{2.2361} =`, ans: -1.3416, tol: 0.0005, hint: '−3 ÷ 2.2361.' },
      { l: 'Scale and shift:', pre: R`y_1 = 2(-1.3416) + 1 =`, ans: -1.6833, tol: 0.0005, hint: 'γ x̂ + β.' }],
    answer: 'x̂ = (−1.3416, −0.4472, 0.4472, 1.3416); y₁ = −1.6833.',
    tg: { t: 'Oru mini-batch-oda batch normalisation', q: 'Naalu-oda mini-batch-ku oru neuron (2, 4, 6, 8) output kudukkudhu. Normalise panni (ε ≈ 0) γ = 2, β = 1 apply pannunga. Modhal output kandupidinga.',
      steps: ['Batch mean:', 'Batch variance:', 'Standard deviation:', 'Normalise panna modhal value:', 'Scale, shift:'],
      hints: ['20 ÷ 4.', '5-la irundhu squared distances-oda average.', 'Square root.', '−3 ÷ 2.2361.', 'γ x̂ + β.'], answer: 'x̂ = (−1.3416, −0.4472, 0.4472, 1.3416); y₁ = −1.6833.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_TAIL = `
start = [-4.0, 1.0]
print("loss at start:", loss(start))
for method, lr in [("sgd", 0.09), ("sgd", 0.105), ("momentum", 0.01), ("rmsprop", 0.1), ("adam", 0.1)]:
    p = optimise(method, lr, 50)
    print(method, lr, "->", [round(c, 4) for c in p], "loss", round(loss(p), 5))
print("best at lr 0.1:", best_method(0.1, 50))`;
const TRYIT = [
  { label: 'Basic', title: 'One momentum step', story: 'Kavya\'s cycle keeps 90 % of its last movement. Write the update that remembers the previous step.',
    task: 'Complete <code>momentum_step(w, v, g, lr=0.1, alpha=0.9)</code>: it returns the new weight and the new step <code>(w_new, v_new)</code> with v_new = α·v − lr·g and w_new = w + v_new. The program runs two steps on E = w² from w = 1 and must print 0.8 and then 0.46. The checks also use other numbers.',
    starter: `def momentum_step(w, v, g, lr=0.1, alpha=0.9):
    # v_new = alpha * v - lr * g ; w_new = w + v_new
    return w, v

w, v = 1.0, 0.0
for t in range(1, 3):
    w, v = momentum_step(w, v, 2 * w)
    print(t, round(w, 4), round(v, 4))`, input: '',
    tests: [['step 1 from w = 1: (0.8, −0.2)', 'all(abs(a - b) < 1e-9 for a, b in zip(momentum_step(1.0, 0.0, 2.0), (0.8, -0.2)))'], ['step 2: (0.46, −0.34)', 'all(abs(a - b) < 1e-9 for a, b in zip(momentum_step(0.8, -0.2, 1.6), (0.46, -0.34)))'], ['α = 0.5, lr = 0.1, w = 2, v = −0.4, g = 3.2 → (1.48, −0.52)', 'all(abs(a - b) < 1e-9 for a, b in zip(momentum_step(2.0, -0.4, 3.2, 0.1, 0.5), (1.48, -0.52)))'], ['α = 0 is plain GD', 'abs(momentum_step(1.0, 5.0, 2.0, 0.1, 0.0)[0] - 0.8) < 1e-9'], ['prints 2 0.46 -0.34', /2 0\.46 -0\.34/]],
    hint: 'v_new = alpha * v - lr * g; w_new = w + v_new; return w_new, v_new',
    sol: `def momentum_step(w, v, g, lr=0.1, alpha=0.9):
    v_new = alpha * v - lr * g
    w_new = w + v_new
    return w_new, v_new

w, v = 1.0, 0.0
for t in range(1, 3):
    w, v = momentum_step(w, v, 2 * w)
    print(t, round(w, 4), round(v, 4))`,
    tg: { story: 'Kavya cycle adhoda pona nagarvu-la 90 % vechukkum. Pona step-a nyaabagam vechukkura update ezhudhunga.', task: '<code>momentum_step(w, v, g, lr=0.1, alpha=0.9)</code> complete pannunga: pudhu weight, pudhu step <code>(w_new, v_new)</code> return pannanum, v_new = α·v − lr·g, w_new = w + v_new. Program E = w²-la w = 1-la irundhu rendu steps odum, 0.8, appuram 0.46 print aaganum. Checks vera numbers-um use pannum.', plan: 'Modhalla pudhu step v_new kandupidi (pazhaya v-a alpha-aal multiply, lr * g kazhi), appuram adha w-oda add pannu, rendaiyum return pannu.', hint: 'v_new = alpha * v - lr * g; w_new = w + v_new; return w_new, v_new' } },

  { label: 'Basic', title: 'Three learning-rate schedules', story: 'The training script must lower η as the epochs pass.',
    task: 'Complete <code>step_decay(lr0, t, drop=0.5, every=10)</code> = lr0·drop<sup>⌊t/every⌋</sup>, <code>exp_decay(lr0, t, k)</code> = lr0·e<sup>−kt</sup> and <code>inv_time(lr0, t, k)</code> = lr0 / (1 + kt). The program prints a small table.',
    starter: `import math

def step_decay(lr0, t, drop=0.5, every=10):
    return lr0

def exp_decay(lr0, t, k):
    return lr0

def inv_time(lr0, t, k):
    return lr0

for t in [0, 10, 20, 50]:
    print(t, round(step_decay(0.1, t), 5), round(exp_decay(0.1, t, 0.05), 5), round(inv_time(0.1, t, 0.1), 5))`, input: '',
    tests: [['step decay: 0.025 at t = 25', 'abs(step_decay(0.1, 25) - 0.025) < 1e-12'], ['step decay with every = 5: 0.05 at t = 12 (η₀ = 0.2)', 'abs(step_decay(0.2, 12, 0.5, 5) - 0.05) < 1e-12'], ['exponential: 0.036788 at t = 20, k = 0.05', 'abs(exp_decay(0.1, 20, 0.05) - 0.0367879) < 1e-6'], ['1/t: 0.033333 at t = 20, k = 0.1', 'abs(inv_time(0.1, 20, 0.1) - 0.0333333) < 1e-6'], ['prints the t = 20 row', /20 0\.025 0\.03679 0\.03333/]],
    hint: 'lr0 * drop ** (t // every) · lr0 * math.exp(-k * t) · lr0 / (1 + k * t)',
    sol: `import math

def step_decay(lr0, t, drop=0.5, every=10):
    return lr0 * drop ** (t // every)

def exp_decay(lr0, t, k):
    return lr0 * math.exp(-k * t)

def inv_time(lr0, t, k):
    return lr0 / (1 + k * t)

for t in [0, 10, 20, 50]:
    print(t, round(step_decay(0.1, t), 5), round(exp_decay(0.1, t, 0.05), 5), round(inv_time(0.1, t, 0.1), 5))`,
    tg: { story: 'Epochs poga poga training script η-a kuraikkanum.', task: '<code>step_decay(lr0, t, drop=0.5, every=10)</code> = lr0·drop<sup>⌊t/every⌋</sup>, <code>exp_decay(lr0, t, k)</code> = lr0·e<sup>−kt</sup>, <code>inv_time(lr0, t, k)</code> = lr0 / (1 + kt) complete pannunga. Program oru chinna table print pannum.', plan: 'Floor-ku integer division // use pannunga; e-ku math.exp; 1/t-ku nera divide.', hint: 'lr0 * drop ** (t // every) · lr0 * math.exp(-k * t) · lr0 / (1 + k * t)' } },

  { label: 'Basic', title: 'One RMSProp step', story: 'One weight gets huge gradients, another tiny ones. RMSProp gives each its own step size.',
    task: 'Complete <code>rmsprop_step(w, s, g, lr=0.1, rho=0.9, eps=1e-8)</code>: update s = ρ·s + (1 − ρ)·g², then w = w − lr·g / (√s + ε). Return <code>(w_new, s_new)</code>.',
    starter: `import math

def rmsprop_step(w, s, g, lr=0.1, rho=0.9, eps=1e-8):
    return w, s

w, s = 1.0, 0.0
for t in range(1, 3):
    w, s = rmsprop_step(w, s, 2 * w)
    print(t, round(w, 4), round(s, 4))`, input: '',
    tests: [['step 1 on E = w² from 1: w = 0.6838, s = 0.4', 'abs(rmsprop_step(1.0, 0.0, 2.0)[0] - 0.6837722) < 1e-6 and abs(rmsprop_step(1.0, 0.0, 2.0)[1] - 0.4) < 1e-12'], ['s = 0.5, g = 1, lr = 0.01: s = 0.55, w = 0.4865', 'abs(rmsprop_step(0.5, 0.5, 1.0, 0.01)[1] - 0.55) < 1e-12 and abs(rmsprop_step(0.5, 0.5, 1.0, 0.01)[0] - 0.4865160) < 1e-6'], ['a negative gradient moves w up', 'rmsprop_step(0.0, 0.0, -3.0)[0] > 0'], ['prints step 2: 0.4989', /2 0\.4989 0\.547/]],
    hint: 's_new = rho * s + (1 - rho) * g * g; w_new = w - lr * g / (math.sqrt(s_new) + eps)',
    sol: `import math

def rmsprop_step(w, s, g, lr=0.1, rho=0.9, eps=1e-8):
    s_new = rho * s + (1 - rho) * g * g
    w_new = w - lr * g / (math.sqrt(s_new) + eps)
    return w_new, s_new

w, s = 1.0, 0.0
for t in range(1, 3):
    w, s = rmsprop_step(w, s, 2 * w)
    print(t, round(w, 4), round(s, 4))`,
    tg: { story: 'Oru weight-ku romba periya gradients, innonnukku chinnadhu. RMSProp ovvonnukkum thani step size kudukkum.', task: '<code>rmsprop_step(w, s, g, lr=0.1, rho=0.9, eps=1e-8)</code> complete pannunga: s = ρ·s + (1 − ρ)·g² update panni, appuram w = w − lr·g / (√s + ε). <code>(w_new, s_new)</code> return pannunga.', plan: 'Modhalla pudhu s (moving average), appuram adhoda square root vechu w update. Pudhu s-a dhaan use pannanum.', hint: 's_new = rho * s + (1 - rho) * g * g; w_new = w - lr * g / (math.sqrt(s_new) + eps)' } },

  { label: 'Challenge', title: 'Adam with bias correction', story: 'Write the optimiser that trains most deep networks today.',
    task: 'Complete <code>adam_step(w, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8)</code>. Update m and v, compute m̂ = m/(1 − β₁ᵗ) and v̂ = v/(1 − β₂ᵗ), move w = w − lr·m̂/(√v̂ + ε) and return <code>(w_new, m_new, v_new)</code>. t starts at 1. The program must print 0.9 and 0.8004.',
    starter: `import math

def adam_step(w, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):
    return w, m, v

w, m, v = 1.0, 0.0, 0.0
for t in range(1, 3):
    w, m, v = adam_step(w, m, v, 2 * w, t)
    print(t, round(w, 4))`, input: '',
    tests: [['step 1: w = 0.9, m = 0.2, v = 0.004', 'all(abs(a - b) < 1e-9 for a, b in zip(adam_step(1.0, 0.0, 0.0, 2.0, 1), (0.9, 0.2, 0.004)))'], ['step 2: w = 0.800412', 'abs(adam_step(0.9, 0.2, 0.004, 1.8, 2)[0] - 0.8004124) < 1e-6'], ['first step is exactly lr in size, any gradient', 'abs(adam_step(0.0, 0.0, 0.0, -30.0, 1, lr=0.01)[0] - 0.01) < 1e-8'], ['bias correction is used (t = 1 must not give a 3.16 × lr step)', 'abs(adam_step(1.0, 0.0, 0.0, 2.0, 1)[0] - 0.6838) > 0.01'], ['prints 2 0.8004', /2 0\.8004/]],
    hint: 'm = b1*m + (1-b1)*g; v = b2*v + (1-b2)*g*g; mh = m/(1 - b1**t); vh = v/(1 - b2**t); w = w - lr*mh/(math.sqrt(vh) + eps)',
    sol: `import math

def adam_step(w, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * g * g
    m_hat = m / (1 - b1 ** t)
    v_hat = v / (1 - b2 ** t)
    w = w - lr * m_hat / (math.sqrt(v_hat) + eps)
    return w, m, v

w, m, v = 1.0, 0.0, 0.0
for t in range(1, 3):
    w, m, v = adam_step(w, m, v, 2 * w, t)
    print(t, round(w, 4))`,
    tg: { story: 'Inniku perumbaalum deep networks-a train pannura optimiser-a ezhudhunga.', task: '<code>adam_step(w, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8)</code> complete pannunga. m, v update panni, m̂ = m/(1 − β₁ᵗ), v̂ = v/(1 − β₂ᵗ) kandupidichu, w = w − lr·m̂/(√v̂ + ε) nagatthi <code>(w_new, m_new, v_new)</code> return pannunga. t 1-la start. Program 0.9, 0.8004 print pannanum.', plan: 'Naalu lines: m average, v average, rendu corrections (power t), appuram w update. Return-la correct pannaadha m, v-a dhaan anuppanum (adutha step-ku).', hint: 'm = b1*m + (1-b1)*g; v = b2*v + (1-b2)*g*g; mh = m/(1 - b1**t); vh = v/(1 - b2**t); w = w - lr*mh/(math.sqrt(vh) + eps)' } },

  { label: 'Challenge', title: 'Gradient clipping by norm', story: 'A speech model\'s gradient sometimes jumps to 1000 and wrecks the weights. Clip it.',
    task: 'Complete <code>clip_by_norm(g, c)</code>: g is a list of numbers. If its length √(Σgᵢ²) is above c, return the list multiplied by c / length; otherwise return it unchanged (as a list).',
    starter: `import math

def clip_by_norm(g, c):
    return g

print(clip_by_norm([6.0, 8.0], 5.0))
print(clip_by_norm([0.3, 0.4], 1.0))`, input: '',
    tests: [['(6, 8) with c = 5 → (3, 4)', 'all(abs(a - b) < 1e-9 for a, b in zip(clip_by_norm([6.0, 8.0], 5.0), [3.0, 4.0]))'], ['(2, −4, 4) with c = 3 → (1, −2, 2)', 'all(abs(a - b) < 1e-9 for a, b in zip(clip_by_norm([2.0, -4.0, 4.0], 3.0), [1.0, -2.0, 2.0]))'], ['short vectors are not changed', 'all(abs(a - b) < 1e-12 for a, b in zip(clip_by_norm([0.3, 0.4], 1.0), [0.3, 0.4]))'], ['the direction is kept (ratio 3 : 4)', 'abs(clip_by_norm([30.0, 40.0], 1.0)[1] / clip_by_norm([30.0, 40.0], 1.0)[0] - 4 / 3) < 1e-9 and abs(math.hypot(*clip_by_norm([30.0, 40.0], 1.0)) - 1) < 1e-9'], ['prints [3.0, 4.0]', /\[3\.0, 4\.0\]/]],
    hint: 'n = math.sqrt(sum(x * x for x in g)); if n > c: return [x * c / n for x in g]; return list(g)',
    sol: `import math

def clip_by_norm(g, c):
    n = math.sqrt(sum(x * x for x in g))
    if n > c:
        return [x * c / n for x in g]
    return list(g)

print(clip_by_norm([6.0, 8.0], 5.0))
print(clip_by_norm([0.3, 0.4], 1.0))`,
    tg: { story: 'Oru speech model gradient sila neram 1000-ku jump aagi weights-a kedukkudhu. Adha clip pannunga.', task: '<code>clip_by_norm(g, c)</code> complete pannunga: g numbers list. Adhoda neelam √(Σgᵢ²) c-a vida adhigam-na, list-a c / neelam-aal multiply panni return pannunga; illaatti maathaama (list-aa) return pannunga.', plan: 'Modhalla norm kandupidi (squares sum, appuram sqrt). Adhu c-a vida periyadhu-na ovvoru element-aiyum c/norm-aal multiply.', hint: 'n = math.sqrt(sum(x * x for x in g)); if n > c: return [x * c / n for x in g]; return list(g)' } },

  { label: 'Real-world', title: 'Batch normalisation for a factory sensor layer', story: 'A quality-control network in a Hosur factory reads temperature sensors. One hidden neuron\'s outputs for a mini-batch must be normalised before the next layer.',
    task: 'Complete <code>batch_norm(xs, gamma=1.0, beta=0.0, eps=1e-5)</code>: compute the batch mean μ and variance σ² (divide by n), then return [γ·(x − μ)/√(σ² + ε) + β for each x].',
    starter: `import math

def batch_norm(xs, gamma=1.0, beta=0.0, eps=1e-5):
    return xs

print([round(y, 4) for y in batch_norm([2.0, 4.0, 6.0])])
print([round(y, 4) for y in batch_norm([2.0, 4.0, 6.0, 8.0], 2.0, 1.0)])`, input: '',
    tests: [['(2, 4, 6) → (−1.2247, 0, 1.2247)', 'all(abs(a - b) < 1e-3 for a, b in zip(batch_norm([2.0, 4.0, 6.0]), [-1.2247, 0.0, 1.2247]))'], ['γ = 2, β = 1 on (2, 4, 6, 8): first value −1.6833', 'abs(batch_norm([2.0, 4.0, 6.0, 8.0], 2.0, 1.0)[0] + 1.6833) < 1e-3'], ['the output mean equals β', 'abs(sum(batch_norm([10.0, 13.0, 19.0, 30.0], 1.5, 0.7)) / 4 - 0.7) < 1e-9'], ['the output spread equals γ', 'abs(math.sqrt(sum((y - 0.7) ** 2 for y in batch_norm([10.0, 13.0, 19.0, 30.0], 1.5, 0.7, 0.0)) / 4) - 1.5) < 1e-9'], ['prints the first line', /\[-1\.2247, 0\.0, 1\.2247\]/]],
    hint: 'mu = sum(xs) / len(xs); var = sum((x - mu) ** 2 for x in xs) / len(xs); return [gamma * (x - mu) / math.sqrt(var + eps) + beta for x in xs]',
    sol: `import math

def batch_norm(xs, gamma=1.0, beta=0.0, eps=1e-5):
    n = len(xs)
    mu = sum(xs) / n
    var = sum((x - mu) ** 2 for x in xs) / n
    return [gamma * (x - mu) / math.sqrt(var + eps) + beta for x in xs]

print([round(y, 4) for y in batch_norm([2.0, 4.0, 6.0])])
print([round(y, 4) for y in batch_norm([2.0, 4.0, 6.0, 8.0], 2.0, 1.0)])`,
    tg: { story: 'Hosur factory-la oru quality-control network temperature sensors-a padikkudhu. Oru hidden neuron-oda mini-batch outputs adutha layer-ku munnaadi normalise aaganum.', task: '<code>batch_norm(xs, gamma=1.0, beta=0.0, eps=1e-5)</code> complete pannunga: batch mean μ, variance σ² (n-aal divide) kandupidichu, ovvoru x-kkum [γ·(x − μ)/√(σ² + ε) + β] return pannunga.', plan: 'Mean → variance (squared distances average) → ovvoru x-aiyum normalise → γ-aal scale, β add.', hint: 'mu = sum(xs) / len(xs); var = sum((x - mu) ** 2 for x in xs) / len(xs); return [gamma * (x - mu) / math.sqrt(var + eps) + beta for x in xs]' } },

  { label: 'Project', title: 'Project: your own optimiser library on the ravine', story: 'Put the whole topic together: four optimisers, one ravine, one verdict. This is the heart of every deep-learning framework.',
    task: 'Complete <code>optimise(method, lr, steps, a=0.9, b2=0.999)</code> for f(x, y) = x² + 10y² from (−4, 1). <code>method</code> is "sgd", "momentum" (α = a), "rmsprop" (ρ = a) or "adam" (β₁ = a, β₂ = b2, ε = 1e-8). Return the final point as a list [x, y]. Then complete <code>best_method(lr, steps)</code>: run all four with the same lr and return the name with the lowest final loss. <code>grad</code> and <code>loss</code> are given.',
    starter: `import math

def grad(p):
    return [2 * p[0], 20 * p[1]]

def loss(p):
    return p[0] ** 2 + 10 * p[1] ** 2

def optimise(method, lr, steps, a=0.9, b2=0.999):
    p = [-4.0, 1.0]
    # keep v, s, m for both coordinates; loop t = 1 .. steps
    return p

def best_method(lr, steps):
    return "sgd"
` + PROJ_TAIL, input: '',
    tests: [['sgd, lr 0.09, 2 steps → (−2.6896, 0.64)', 'all(abs(a - b) < 1e-9 for a, b in zip(optimise("sgd", 0.09, 2), [-2.6896, 0.64]))'], ['momentum, lr 0.01, 2 steps → (−3.7696, 0.46)', 'all(abs(a - b) < 1e-9 for a, b in zip(optimise("momentum", 0.01, 2), [-3.7696, 0.46]))'], ['rmsprop, lr 0.1, 1 step → (−3.6838, 0.6838)', 'all(abs(a - b) < 1e-4 for a, b in zip(optimise("rmsprop", 0.1, 1), [-3.6838, 0.6838]))'], ['adam, lr 0.1, 2 steps → (−3.8001, 0.8004)', 'all(abs(a - b) < 1e-4 for a, b in zip(optimise("adam", 0.1, 2), [-3.8001, 0.8004]))'], ['sgd with lr 0.105 diverges (loss > 26 after 50 steps)', 'loss(optimise("sgd", 0.105, 50)) > 26'], ['best_method: momentum at lr 0.02, rmsprop at lr 0.1', 'best_method(0.02, 50) == "momentum" and best_method(0.1, 50) == "rmsprop"'], ['prints the best method at lr 0.1', /best at lr 0\.1: rmsprop/]],
    hint: 'Loop t = 1..steps; g = grad(p); for i in 0, 1 update p[i] with the chosen rule. For adam keep m and s lists and divide by (1 - a ** t) and (1 - b2 ** t). best_method: min(names, key=lambda n: loss(optimise(n, lr, steps))).',
    sol: `import math

def grad(p):
    return [2 * p[0], 20 * p[1]]

def loss(p):
    return p[0] ** 2 + 10 * p[1] ** 2

def optimise(method, lr, steps, a=0.9, b2=0.999):
    p = [-4.0, 1.0]
    v = [0.0, 0.0]
    m = [0.0, 0.0]
    s = [0.0, 0.0]
    eps = 1e-8
    for t in range(1, steps + 1):
        g = grad(p)
        for i in range(2):
            if method == "sgd":
                p[i] = p[i] - lr * g[i]
            elif method == "momentum":
                v[i] = a * v[i] - lr * g[i]
                p[i] = p[i] + v[i]
            elif method == "rmsprop":
                s[i] = a * s[i] + (1 - a) * g[i] ** 2
                p[i] = p[i] - lr * g[i] / (math.sqrt(s[i]) + eps)
            elif method == "adam":
                m[i] = a * m[i] + (1 - a) * g[i]
                s[i] = b2 * s[i] + (1 - b2) * g[i] ** 2
                m_hat = m[i] / (1 - a ** t)
                s_hat = s[i] / (1 - b2 ** t)
                p[i] = p[i] - lr * m_hat / (math.sqrt(s_hat) + eps)
    return p

def best_method(lr, steps):
    names = ["sgd", "momentum", "rmsprop", "adam"]
    return min(names, key=lambda n: loss(optimise(n, lr, steps)))
` + PROJ_TAIL,
    tg: { story: 'Mottha topic-aiyum serthu podunga: naalu optimisers, oru ravine, oru mudivu. Idhu dhaan ovvoru deep-learning framework-oda idhayam.', task: 'f(x, y) = x² + 10y²-ku (−4, 1)-la irundhu <code>optimise(method, lr, steps, a=0.9, b2=0.999)</code> complete pannunga. <code>method</code> "sgd", "momentum" (α = a), "rmsprop" (ρ = a) illa "adam" (β₁ = a, β₂ = b2, ε = 1e-8). Final point-a list [x, y]-aa return pannunga. Appuram <code>best_method(lr, steps)</code>: naalaiyum orey lr-oda odavittu, kammi final loss irukura peyar-a return pannunga. <code>grad</code>, <code>loss</code> kuduthirukku.', plan: '1) v, m, s rendu coordinates-kkum [0, 0]. 2) t = 1 … steps loop; g = grad(p). 3) i = 0, 1-ku method-ku etha rule. 4) Adam-la (1 - a ** t), (1 - b2 ** t)-aal divide. 5) best_method: min(..., key=...) use pannunga.', hint: 't = 1..steps loop; g = grad(p); i = 0, 1-ku p[i] update. Adam-ku m, s lists vechu (1 - a ** t), (1 - b2 ** t)-aal divide. best_method: min(names, key=lambda n: loss(optimise(n, lr, steps))).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /v(_new)?\s*=\s*alpha\s*\*\s*v\s*\+\s*lr\s*\*\s*g/, en: 'Momentum moves <b>downhill</b>: <code>v = alpha * v - lr * g</code>. With <code>+ lr * g</code> the ball rolls uphill and the loss grows.', tg: 'Momentum <b>keezha</b> nagarum: <code>v = alpha * v - lr * g</code>. <code>+ lr * g</code>-na ball mela urundu loss yerum.' },
  { code: /v(_new)?\s*=\s*-?\s*lr\s*\*\s*g\s*-\s*alpha\s*\*\s*v/, en: 'The old step is <b>added</b>: Δw = −η g <b>+</b> α Δw<sub>old</sub>. Subtracting α·v reverses the memory.', tg: 'Pazhaya step <b>add</b> aagum: Δw = −η g <b>+</b> α Δw<sub>old</sub>. α·v-a kazhicha nyaabagam thalaikeezha aagum.' },
  { code: /def (adam_step|optimise)/, no: /\*\*\s*t/, en: 'Adam needs <b>bias correction</b>: <code>m_hat = m / (1 - b1 ** t)</code> and <code>v_hat = v / (1 - b2 ** t)</code>. Without it the first steps are about 3 times too big.', tg: 'Adam-ku <b>bias correction</b> venum: <code>m_hat = m / (1 - b1 ** t)</code>, <code>v_hat = v / (1 - b2 ** t)</code>. Adhu illaatti modhal steps kittatthatta 3 madangu periyadhu.' },
  { code: /\*\*\s*t/, err: /ZeroDivisionError/, en: 'Division by zero in the bias correction: t must start at <b>1</b>, because 1 − β⁰ = 0. Use <code>range(1, steps + 1)</code>.', tg: 'Bias correction-la zero-aal divide: t <b>1</b>-la start aaganum, yen na 1 − β⁰ = 0. <code>range(1, steps + 1)</code> use pannunga.' },
  { code: /def rmsprop_step|def batch_norm/, no: /sqrt/, en: 'Divide by the <b>square root</b>: RMSProp uses √s and batch norm uses √(σ² + ε). Dividing by s (or σ²) gives the wrong size.', tg: '<b>Square root</b>-aal divide pannunga: RMSProp √s, batch norm √(σ² + ε) use pannum. s (illa σ²)-aal divide panna thappaana size.' },
  { code: /def clip_by_norm/, no: /sqrt|hypot|norm\(/, en: 'Clip by the <b>length</b> of the whole vector: <code>n = math.sqrt(sum(x * x for x in g))</code>, then multiply every component by c / n. Clipping each number separately changes the direction.', tg: 'Mottha vector-oda <b>neelam</b> vechu clip pannunga: <code>n = math.sqrt(sum(x * x for x in g))</code>, appuram ovvoru component-aiyum c / n-aal multiply. Ovvoru number-aiyum thani-aa clip panna direction maarum.' },
  { code: /\*\*\s*\(\s*t\s*\/\s*every\s*\)/, en: 'Step decay drops in whole blocks: use integer division <code>t // every</code>. With <code>t / every</code> it becomes a smooth exponential curve.', tg: 'Step decay full blocks-aa dhaan iranguthu: integer division <code>t // every</code> use pannunga. <code>t / every</code>-na adhu smooth exponential curve aagidum.' },
];

/* ---------- Exam prep ---------- */
const CO = 'CO5';
const EXAM = {
  partA: [
    { q: 'List any four limitations of the standard backpropagation algorithm.', co: CO, k: 'K1',
      a: `(1) Slow convergence; (2) the learning rate η is hard to choose (too small: slow, too large: divergence); (3) it can get stuck in local minima, plateaus or saddle points; (4) it oscillates in ravines; (5) vanishing / exploding gradients in deep networks; (6) overfitting. <span class="mk">½ mark each, any four</span>`,
      tg: { q: 'Standard backpropagation-oda naalu limitations sollunga.', a: 'Slow, η choice, local minima/saddle, ravine oscillation, vanishing/exploding, overfitting: idhula naalu.' } },
    { q: 'Write the weight-update rule of backpropagation with momentum and name each term.', co: CO, k: 'K1',
      a: `${T(R`\Delta w(t) = -\eta\,\frac{\partial E}{\partial w} + \alpha\,\Delta w(t-1)`)}, ${T(R`w(t+1) = w(t) + \Delta w(t)`)}. η: learning rate; ∂E/∂w: gradient from backprop; α (0 ≤ α < 1, usually 0.9): momentum coefficient; Δw(t − 1): previous weight change.`,
      tg: { q: 'Momentum-oda backpropagation weight-update rule ezhudhi ovvoru term-kkum peru sollunga.', a: 'Formula ezhudhi η, gradient, α, pazhaya Δw ellathukkum artham.' } },
    { q: 'Why does momentum speed up training? Give the intuition.', co: CO, k: 'K2',
      a: `Like a ball rolling downhill, it accumulates past steps. Gradients pointing the same way add up (terminal step ${T(R`\eta g/(1-\alpha)`)}, 10× for α = 0.9); gradients that flip sign (ravine walls) cancel, so oscillation is damped; it can roll over small bumps and plateaus.`,
      tg: { q: 'Momentum training-a yen fast aakkudhu? Intuition kudunga.', a: 'Urulura ball; orey direction steps serum (10×), maarura steps cancel, chinna bumps thaandum.' } },
    { q: 'E(w) = w², w(0) = 1, η = 0.1, α = 0.9. Compute w after two momentum steps.', co: CO, k: 'K3',
      a: `Step 1: g = 2, Δw = −0.2, w = 0.8. Step 2: g = 1.6, Δw = −0.16 + 0.9(−0.2) = −0.34, w = <b>0.46</b>. (Plain GD: 0.64.)`,
      tg: { q: 'E(w) = w², w(0) = 1, η = 0.1, α = 0.9. Rendu momentum steps-ku appuram w kandupidinga.', a: 'g = 2 → −0.2 → 0.8; g = 1.6 → −0.34 → 0.46.' } },
    { q: 'What is Nesterov accelerated gradient? How does it differ from classical momentum?', co: CO, k: 'K2',
      a: `${T(R`v(t) = \alpha v(t-1) - \eta\nabla E(w + \alpha v(t-1))`)}, ${T(R`w \leftarrow w + v(t)`)}. Classical momentum takes the gradient at the current w; Nesterov takes it at the look-ahead point w + αv, so it corrects (brakes) earlier and overshoots less.`,
      tg: { q: 'Nesterov accelerated gradient na enna? Classical momentum-la irundhu epdi vithyaasam?', a: 'Look-ahead point w + αv-la gradient; seekiram brake, overshoot kammi.' } },
    { q: 'Define step decay, exponential decay and 1/t decay of the learning rate.', co: CO, k: 'K1',
      a: `Step: ${T(R`\eta_t = \eta_0 d^{\lfloor t/k \rfloor}`)} (e.g. halve every 10 epochs). Exponential: ${T(R`\eta_t = \eta_0 e^{-kt}`)}. 1/t: ${T(R`\eta_t = \eta_0/(1 + kt)`)}.`,
      tg: { q: 'Learning rate-oda step decay, exponential decay, 1/t decay define pannunga.', a: 'Moonu formulas.' } },
    { q: 'η₀ = 0.1 is halved every 10 epochs. Find η at epochs 25 and 50.', co: CO, k: 'K3',
      a: `t = 25: ${T(R`0.1 \times 0.5^{2} = 0.025`)}. t = 50: ${T(R`0.1 \times 0.5^{5} = 0.003125`)}.`,
      tg: { q: 'η₀ = 0.1 ovvoru 10 epochs-kkum paadhi. Epochs 25, 50-la η kandupidinga.', a: '⌊25/10⌋ = 2 → 0.025; ⌊50/10⌋ = 5 → 0.003125.' } },
    { q: 'Write the AdaGrad update and state its main drawback.', co: CO, k: 'K2',
      a: `${T(R`G \leftarrow G + g^2,\ w \leftarrow w - \frac{\eta}{\sqrt{G} + \epsilon} g`)}. Drawback: G only grows, so the effective rate η/√G shrinks to zero and learning stops in long training.`,
      tg: { q: 'AdaGrad update ezhudhi adhoda mukkiya kurai sollunga.', a: 'Formula; G yerikitte irukkum, rate 0 aagum.' } },
    { q: 'How does RMSProp overcome the drawback of AdaGrad?', co: CO, k: 'K2',
      a: `It replaces the sum by an exponential moving average ${T(R`s \leftarrow \rho s + (1-\rho) g^2`)} (ρ ≈ 0.9), so old gradients are forgotten and the effective rate ${T(R`\eta/\sqrt{s}`)} does not decay to zero.`,
      tg: { q: 'AdaGrad kurai-ya RMSProp epdi sari pannudhu?', a: 'Sum-ku badhila moving average; pazhaya gradients marakkum.' } },
    { q: 'RMSProp: w = 1, s = 0, g = 2, η = 0.1, ρ = 0.9. Find the new w.', co: CO, k: 'K3',
      a: `${T(R`s = 0.1 \times 4 = 0.4`)}; ${T(R`w = 1 - \frac{0.1 \times 2}{\sqrt{0.4}} = 1 - \frac{0.2}{0.6325} = 0.6838`)}.`,
      tg: { q: 'RMSProp: w = 1, s = 0, g = 2, η = 0.1, ρ = 0.9. Pudhu w kandupidinga.', a: 's = 0.4, √ = 0.6325, w = 0.6838.' } },
    { q: 'Write the update equations of the Adam optimiser.', co: CO, k: 'K1',
      a: `${T(R`m_t = \beta_1 m_{t-1} + (1-\beta_1)g_t`)}, ${T(R`v_t = \beta_2 v_{t-1} + (1-\beta_2)g_t^2`)}, ${T(R`\hat m_t = \frac{m_t}{1-\beta_1^t}`)}, ${T(R`\hat v_t = \frac{v_t}{1-\beta_2^t}`)}, ${T(R`w \leftarrow w - \eta\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`)}. Defaults η = 0.001, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸.`,
      tg: { q: 'Adam optimiser update equations ezhudhunga.', a: 'Anju lines + defaults.' } },
    { q: 'Why is bias correction needed in Adam?', co: CO, k: 'K2',
      a: `m and v start at 0, so in early steps they are biased towards 0 (after step 1: m = 0.1g, v = 0.001g²). Dividing by ${T(R`1-\beta^t`)} gives unbiased estimates (m̂₁ = g, v̂₁ = g²). Without it the first steps have the wrong size (e.g. 3.16 η instead of η at t = 1).`,
      tg: { q: 'Adam-la bias correction yen venum?', a: 'm, v 0-la start → modhal steps-la chinnadhu; 1 − βᵗ-aal divide panna sari.' } },
    { q: 'Adam: g₁ = 2, β₁ = 0.9, β₂ = 0.999, η = 0.1, w₀ = 1. Find m₁, v₁, m̂₁, v̂₁ and w₁.', co: CO, k: 'K3',
      a: `m₁ = 0.2, v₁ = 0.004, m̂₁ = 0.2/0.1 = 2, v̂₁ = 0.004/0.001 = 4, ${T(R`w_1 = 1 - 0.1 \times 2/\sqrt{4} = 0.9`)}.`,
      tg: { q: 'Adam: g₁ = 2, β₁ = 0.9, β₂ = 0.999, η = 0.1, w₀ = 1. m₁, v₁, m̂₁, v̂₁, w₁ kandupidinga.', a: '0.2, 0.004, 2, 4, 0.9.' } },
    { q: 'Differentiate batch, stochastic and mini-batch gradient descent.', co: CO, k: 'K2',
      a: `Batch: gradient over all N examples, 1 update per epoch, smooth but slow and memory-hungry. Stochastic: 1 example per update, N updates per epoch, noisy but escapes saddles. Mini-batch: B examples (32–256), ⌈N/B⌉ updates per epoch, vectorised and moderately noisy: the standard choice.`,
      tg: { q: 'Batch, stochastic, mini-batch gradient descent vithyaasam sollunga.', a: 'Update-ku examples, epoch-ku updates, noise, speed.' } },
    { q: 'N = 1000 training examples and mini-batch size 32. How many weight updates are made in 5 epochs?', co: CO, k: 'K3',
      a: `${T(R`\lceil 1000/32 \rceil = 32`)} updates per epoch (31 full batches and one of 8), so ${T(R`32 \times 5 = 160`)} updates.`,
      tg: { q: 'N = 1000, mini-batch 32. 5 epochs-la evlo weight updates?', a: 'Epoch-ku 32 → 160.' } },
    { q: 'What is input normalisation and why does it help backpropagation?', co: CO, k: 'K2',
      a: `Rescale each input to mean 0 and standard deviation 1: ${T(R`x' = (x-\mu)/\sigma`)} (statistics from the training set). Features on similar scales make the error surface rounder (no ravine), so one learning rate suits all weights and convergence is faster.`,
      tg: { q: 'Input normalisation na enna, backprop-ku yen udhavum?', a: 'z-score; ravine poyi round bowl, orey η podhum.' } },
    { q: 'Write the batch-normalisation transform.', co: CO, k: 'K1',
      a: `${T(R`\mu_B = \frac{1}{m}\sum x_i,\ \sigma_B^2 = \frac{1}{m}\sum (x_i - \mu_B)^2,\ \hat x_i = \frac{x_i - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\ y_i = \gamma\hat x_i + \beta`)}; γ, β are learned.`,
      tg: { q: 'Batch-normalisation transform ezhudhunga.', a: 'Mean, variance, normalise, γ, β.' } },
    { q: 'What is gradient clipping? Clip g = (3, 4) to a maximum norm of 1.', co: CO, k: 'K3',
      a: `If ${T(R`\|g\| > c`)}, replace g by ${T(R`g\,c/\|g\|`)} (same direction, length c); it prevents exploding gradients. ‖(3, 4)‖ = 5 > 1, so g becomes (0.6, 0.8).`,
      tg: { q: 'Gradient clipping na enna? g = (3, 4)-a max norm 1-ku clip pannunga.', a: 'Norm 5, × 0.2 → (0.6, 0.8).' } },
    { q: 'How do ReLU activation and Xavier/He initialisation reduce the vanishing-gradient problem?', co: CO, k: 'K2',
      a: `ReLU has slope 1 for z > 0, so the backward signal is not shrunk (sigmoid ≤ 0.25 per layer: ${T(R`0.25^{10} \approx 10^{-6}`)}). Xavier (${T(R`\mathrm{Var} = 2/(n_{in}+n_{out})`)}) and He (${T(R`2/n_{in}`)}) initialisation keep the variance of signals and gradients the same from layer to layer (Topic 40).`,
      tg: { q: 'ReLU, Xavier/He initialisation vanishing gradient-a epdi kuraikkudhu?', a: 'ReLU slope 1; init variance layer-ku layer same.' } },
    { q: 'Name three regularisation techniques used with backpropagation.', co: CO, k: 'K1',
      a: `Weight decay (L2): ${T(R`w \leftarrow w - \eta(g + \lambda w)`)}; dropout: randomly switch off hidden neurons with probability p during training; early stopping: stop when the validation error starts rising (details in Topic 45).`,
      tg: { q: 'Backprop-oda use aagura moonu regularisation techniques sollunga.', a: 'Weight decay, dropout, early stopping.' } },
  ],
  partB: [
    { q: 'Discuss the limitations of the standard backpropagation algorithm and explain the techniques used to overcome each of them.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Slow convergence and choice of η</b> <span class="mk">3 marks</span> fixed η: small → crawl, large → divergence (x² + 10y²: η > 0.1 diverges). Fixes: momentum, learning-rate schedules, adaptive rates (AdaGrad, RMSProp, Adam).</li>
        <li><b>Local minima, plateaus, saddle points</b> <span class="mk">2 marks</span> g ≈ 0; fixes: momentum, mini-batch noise, random restarts.</li>
        <li><b>Ravines / oscillation</b> <span class="mk">2 marks</span> steep across, gentle along; fixes: momentum (cancels alternating steps), input normalisation, RMSProp/Adam.</li>
        <li><b>Vanishing / exploding gradients</b> <span class="mk">3 marks</span> ${T(R`0.25^{10} \approx 10^{-6}`)}, ${T(R`1.5^{10} \approx 58`)}; fixes: ReLU, Xavier/He initialisation, batch normalisation, gradient clipping.</li>
        <li><b>Overfitting</b> <span class="mk">2 marks</span> weight decay, dropout, early stopping (Topic 45).</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> modern training = mini-batch + Adam (or SGD + momentum + schedule) + normalisation + ReLU/He + regularisation.</li></ol>`,
      tg: { q: 'Standard backpropagation limitations-um ovvonnayum sari pannura techniques-um explain pannunga.', a: 'Plan: aaru problems → ovvonnukkum oru number + fix → mudivu.' } },
    { q: 'Explain backpropagation with momentum. Derive the effective step for a constant gradient and show, with E(w) = w², w(0) = 1, η = 0.1, α = 0.9, four update steps compared with plain gradient descent.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Rule and intuition</b> <span class="mk">3 marks</span> ${T(R`\Delta w(t) = -\eta g + \alpha\Delta w(t-1)`)}; ball rolling; damps oscillation.</li>
        <li><b>Constant gradient</b> <span class="mk">3 marks</span> ${T(R`\Delta w = -\eta g(1 + \alpha + \alpha^2 + \dots) = \frac{-\eta g}{1-\alpha}`)} = 10× for α = 0.9; alternating gradients: factor ${T(R`1/(1+\alpha)`)}.</li>
        <li><b>Steps</b> <span class="mk">5 marks</span> momentum: Δw = −0.2, −0.34, −0.398, −0.3706 → w = 0.8, 0.46, 0.062, −0.3086. Plain: 0.8, 0.64, 0.512, 0.4096.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> momentum reaches the minimum region much faster but overshoots (step 4); Nesterov or a smaller α reduces the overshoot.</li></ol>`,
      tg: { q: 'Momentum-oda backpropagation explain panni, constant gradient-ku effective step derive panni, E(w) = w² example-la naalu steps plain GD-oda compare pannunga.', a: 'Plan: rule → geometric series → table of 4 steps → comment.' } },
    { q: 'Explain the Adam optimiser. Why is bias correction required? Compute the first two Adam updates for E(w) = w² with w₀ = 1, η = 0.1, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Equations</b> <span class="mk">3 marks</span> m, v moving averages; m̂, v̂; update.</li>
        <li><b>Bias correction</b> <span class="mk">3 marks</span> m₀ = v₀ = 0 ⇒ ${T(R`E[m_t] = (1-\beta_1^t)E[g]`)}; dividing by ${T(R`1-\beta_1^t`)} removes the bias. Without it step 1 = 0.1 × 0.2/√0.004 = 0.3162 instead of 0.1.</li>
        <li><b>Step 1</b> <span class="mk">3 marks</span> g = 2, m = 0.2, v = 0.004, m̂ = 2, v̂ = 4, w = 0.9.</li>
        <li><b>Step 2</b> <span class="mk">3 marks</span> g = 1.8, m = 0.36, v = 0.007236, m̂ = 0.36/0.19 = 1.8947, v̂ = 0.007236/0.001999 = 3.6198, w = 0.9 − 0.1 × 1.8947/1.9026 = 0.8004.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> each step ≈ η, independent of the gradient scale.</li></ol>`,
      tg: { q: 'Adam optimiser explain panni, bias correction yen venum nu solli, E(w) = w²-ku modhal rendu Adam updates compute pannunga.', a: 'Plan: equations → bias reason → step 1 → step 2 → comment.' } },
    { q: 'Compare gradient descent, momentum, Nesterov, AdaGrad, RMSProp and Adam (update rule, memory, hyper-parameters, merits, demerits, applications).', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Update rules</b> <span class="mk">4 marks</span> as in the exam table (slide 13).</li>
        <li><b>Memory / hyper-parameters</b> <span class="mk">2 marks</span> none; v (α); v (α); G (η); s (η, ρ); m, v (η, β₁, β₂, ε).</li>
        <li><b>Merits / demerits</b> <span class="mk">5 marks</span> GD simple but slow; momentum faster, may overshoot; NAG less overshoot; AdaGrad good for sparse data but rate dies; RMSProp non-dying rate; Adam robust default, extra memory.</li>
        <li><b>Applications</b> <span class="mk">2 marks</span> CNNs (SGD + momentum), NLP sparse (AdaGrad), RNNs (RMSProp), most deep nets (Adam).</li></ol>`,
      tg: { q: 'GD, momentum, Nesterov, AdaGrad, RMSProp, Adam compare pannunga.', a: 'Plan: exam table-a column column-aa ezhudhunga.' } },
    { q: 'On f(x, y) = x² + 10y², derive the range of learning rates for which gradient descent converges and the range in which it oscillates. Starting from (−4, 1), compute two steps for η = 0.09 and η = 0.105 and explain how momentum and RMSProp help.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Update</b> <span class="mk">3 marks</span> ${T(R`x \leftarrow (1-2\eta)x,\ y \leftarrow (1-20\eta)y`)}.</li>
        <li><b>Ranges</b> <span class="mk">3 marks</span> converge iff ${T(R`|1-20\eta| < 1 \iff \eta < 0.1`)}; oscillate (y changes sign) when η > 0.05.</li>
        <li><b>η = 0.09</b> <span class="mk">2 marks</span> (−3.28, −0.8), (−2.6896, 0.64): zig-zag but shrinking.</li>
        <li><b>η = 0.105</b> <span class="mk">2 marks</span> (−3.16, −1.1), (−2.4964, 1.21): |y| grows: divergence.</li>
        <li><b>Fixes</b> <span class="mk">3 marks</span> momentum cancels the alternating y-steps and accumulates the steady x-steps; RMSProp divides each coordinate by its own √s so both move at a similar rate (step 1: (−3.6838, 0.6838)).</li></ol>`,
      tg: { q: 'f = x² + 10y²-la GD converge aagura η range, oscillate aagura range derive panni, (−4, 1)-la irundhu η = 0.09, 0.105-ku rendu steps panni, momentum, RMSProp epdi udhavum nu sollunga.', a: 'Plan: factors → ranges → rendu η-kkum steps → fixes.' } },
    { q: 'Explain learning-rate schedules (step, exponential, 1/t). Tabulate η at epochs 0, 10, 20, 50 and 100 for η₀ = 0.1 (step: halve every 10; exponential k = 0.05; 1/t k = 0.1) and discuss their merits.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> big steps early, small steps near the minimum.</li>
        <li><b>Formulas</b> <span class="mk">3 marks</span> ${T(R`\eta_0 d^{\lfloor t/k \rfloor},\ \eta_0 e^{-kt},\ \eta_0/(1+kt)`)}.</li>
        <li><b>Table</b> <span class="mk">5 marks</span> step: 0.1, 0.05, 0.025, 0.003125, 0.0000977; exp: 0.1, 0.06065, 0.03679, 0.00821, 0.00067; 1/t: 0.1, 0.05, 0.03333, 0.01667, 0.00909.</li>
        <li><b>Discussion</b> <span class="mk">3 marks</span> step simple, used with SGD + momentum; exponential smooth but may decay too fast; 1/t slow decay, theoretical guarantees; warm-up and cosine in practice.</li></ol>`,
      tg: { q: 'Learning-rate schedules explain panni η table pottu merits discuss pannunga.', a: 'Plan: idea → formulas → 5 × 3 table → discussion.' } },
    { q: 'Explain batch, stochastic and mini-batch gradient descent with their update equations, and discuss the effect of batch size on speed, memory, noise and generalisation.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Equations</b> <span class="mk">3 marks</span> ${T(R`\frac{1}{N}\sum_i \nabla E_i`)}, ${T(R`\nabla E_i`)}, ${T(R`\frac{1}{B}\sum_{i \in B}\nabla E_i`)}.</li>
        <li><b>Updates per epoch</b> <span class="mk">2 marks</span> 1, N, ⌈N/B⌉ (N = 1000, B = 32: 1, 1000, 32).</li>
        <li><b>Speed and memory</b> <span class="mk">3 marks</span> batch needs all data; SGD cannot vectorise; mini-batch uses GPUs well.</li>
        <li><b>Noise and generalisation</b> <span class="mk">3 marks</span> noise helps escape saddles and shallow minima; very large batches can generalise worse.</li>
        <li><b>Practice</b> <span class="mk">2 marks</span> B = 32–256, shuffle each epoch; sklearn <code>batch_size</code>.</li></ol>`,
      tg: { q: 'Batch, stochastic, mini-batch GD equations-oda explain panni batch size-oda effect discuss pannunga.', a: 'Plan: equations → epoch-ku updates → speed/memory → noise → practice.' } },
    { q: 'Explain weight initialisation (Xavier, He), input normalisation and batch normalisation as ways to improve backpropagation. Normalise the mini-batch (2, 4, 6, 8) with γ = 2, β = 1.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Initialisation</b> <span class="mk">3 marks</span> zero weights → symmetry; Xavier ${T(R`2/(n_{in}+n_{out})`)}, He ${T(R`2/n_{in}`)}; 100 → 50: std 0.1155 / 0.1414.</li>
        <li><b>Input normalisation</b> <span class="mk">3 marks</span> z-score with training statistics; rounder error surface.</li>
        <li><b>Batch norm</b> <span class="mk">3 marks</span> formula; allows larger η, reduces sensitivity to init, slight regularisation.</li>
        <li><b>Numeric</b> <span class="mk">4 marks</span> μ = 5, σ² = 5, σ = 2.2361; x̂ = (−1.3416, −0.4472, 0.4472, 1.3416); y = (−1.6833, 0.1056, 1.8944, 3.6833).</li></ol>`,
      tg: { q: 'Xavier/He init, input normalisation, batch normalisation explain panni (2, 4, 6, 8)-a γ = 2, β = 1-oda normalise pannunga.', a: 'Plan: moonu techniques → numeric.' } },
    { q: 'Explain the vanishing and exploding gradient problems in deep networks and the remedies: ReLU, careful initialisation, batch normalisation and gradient clipping. Illustrate clipping of g = (6, 8) with threshold 5.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Cause</b> <span class="mk">3 marks</span> chain rule multiplies one factor per layer: ${T(R`\prod f'(z_l)\,w_l`)}; < 1 → vanishing (${T(R`0.25^{10} = 9.5\times10^{-7}`)}), > 1 → exploding (${T(R`1.5^{10} = 57.7`)}).</li>
        <li><b>Effects</b> <span class="mk">2 marks</span> early layers stop learning / NaN losses.</li>
        <li><b>Remedies</b> <span class="mk">5 marks</span> ReLU (slope 1); Xavier/He init; batch norm; residual connections (mention); clipping.</li>
        <li><b>Clipping</b> <span class="mk">3 marks</span> ‖g‖ = 10 > 5 ⇒ g × 0.5 = (3, 4).</li></ol>`,
      tg: { q: 'Vanishing, exploding gradients-um remedies-um explain panni g = (6, 8)-a threshold 5-ku clip pannunga.', a: 'Plan: cause (product) → effects → remedies → clipping numeric.' } },
    { q: 'Write a Python (numpy) program that minimises f(x, y) = x² + 10y² with SGD, momentum, RMSProp and Adam, and explain how you would compare them. Using scikit-learn, how would you compare solver="sgd" with momentum against solver="adam"?', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Gradient and loop</b> <span class="mk">3 marks</span> <code>g = H * p</code> with H = [2, 20]; loop t = 1 … T.</li>
        <li><b>Four update blocks</b> <span class="mk">5 marks</span> <code>p -= lr*g</code>; <code>v = a*v - lr*g; p += v</code>; <code>s = r*s + (1-r)*g*g; p -= lr*g/(np.sqrt(s)+eps)</code>; Adam with <code>m_hat = m/(1-b1**t)</code>, <code>v_hat = v/(1-b2**t)</code>.</li>
        <li><b>Comparison</b> <span class="mk">2 marks</span> record the path and loss; plot contour paths and loss vs step (log scale).</li>
        <li><b>scikit-learn</b> <span class="mk">3 marks</span> <code>MLPClassifier(solver="sgd", momentum=0.9, nesterovs_momentum=True, learning_rate_init=0.01)</code> vs <code>solver="adam"</code>; compare <code>loss_curve_</code> and test accuracy (digits: ≈ 0.97 both, momentum 0 ≈ 0.94).</li></ol>`,
      tg: { q: 'x² + 10y²-a SGD, momentum, RMSProp, Adam-aal minimise pannura numpy program ezhudhi compare epdi nu sollunga; sklearn-la sgd+momentum vs adam epdi compare pannuvom?', a: 'Plan: gradient → naalu update blocks → plots → MLPClassifier.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = title => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const box = (t, v, c, on) => `<div style="padding:8px 12px;border-radius:10px;border:2px solid ${c};background:${on ? c + '22' : '#fff'};text-align:center;min-width:84px"><div style="font-size:.8em;color:#667085">${t}</div><div style="font-family:var(--mono);font-weight:700">${v}</div></div>`;
const contourMini = (paths, opts = {}) => host => MK.plot(host.querySelector('.mp'), { x: [-5, 5], y: [-2, 2], w: 460, h: 260, xlabel: 'x', ylabel: 'y', fns: CONT,
  segs: paths.flatMap(([pth, col]) => pathSegs(pth, col).filter(s => inBox(s, 5, 2))),
  points: [{ x: -4, y: 1, r: 4, color: '#344054', label: 'start' }, { x: 0, y: 0, r: 4, color: '#0f766e', label: 'min' }].concat(opts.pts || []) });
const ANIMS = {
  /* NEW WORD: ravine. Plain GD zig-zags (η = 0.09), diverges (η = 0.105); momentum and Adam fix it */
  ravine(el){
    const g9 = simulate('gd', { lr: 0.09, n: 4 }).path, g105 = simulate('gd', { lr: 0.105, n: 4 }).path;
    const mo = simulate('mom', { lr: 0.01, a: 0.9, n: 50 }), ad = simulate('adam', { lr: 0.1, n: 50 });
    const lines = [T(R`f = x^2 + 10y^2,\quad \nabla f = (2x,\ 20y)`), T(R`\eta = 0.09:\ x \leftarrow 0.82x,\ \ y \leftarrow -0.8y`), T(R`p_1 = (-3.28,\ -0.8)`), T(R`p_2 = (-2.6896,\ 0.64)`), T(R`p_3 = (-2.2055,\ -0.512),\ p_4 = (-1.8085,\ 0.4096)`),
      T(R`\eta = 0.105:\ y \leftarrow -1.1y:\ 1,\ -1.1,\ 1.21,\ -1.331`), T(R`\text{momentum } \eta = 0.01,\ \alpha = 0.9:\ (-3.92, 0.8),\ (-3.7696, 0.46)`), T(R`\text{Adam } \eta = 0.1:\ (-3.9, 0.9),\ (-3.8001, 0.8004)`)];
    const P = (i, pth) => lv(`p${i}`, L2s('position after step ' + i, 'step ' + i + '-ku appuram position'), `(${nn(pth[i][0])}, ${nn(pth[i][1])})`, '', true);
    const Fv = (v, c) => lv('f', L2s('loss x² + 10y²', 'loss x² + 10y²'), big(v), c);
    const pic = t => miniHost(t);
    const frames = [
      { pic: pic(L2s('the ravine: steep in y, gentle in x', 'ravine: y-la saivu, x-la mella')), after: contourMini([]), upto: 1, on: 0, vars: [lv('p₀', L2s('start', 'start'), '(−4, 1)', ''), Fv(26, '16 + 10'), lv('∇f', L2s('gradient at start', 'start-la gradient'), '(−8, 20)', '(2·(−4), 20·1)')], cap: ['The ellipses are contour lines of f = x² + 10y². Across the valley (y) the slope is 10 times steeper than along it (x). The gradient at the start is (−8, 20): it points mostly <b>across</b> the valley, not towards the minimum.', 'Ellipses f = x² + 10y²-oda contour lines. Valley kurukka (y) slope neelatthula (x)-a vida 10 madangu saivu. Start-la gradient (−8, 20): perumbaalum valley <b>kurukka</b> point pannudhu, minimum pakkam illa.'] },
      { pic: pic('plain GD, η = 0.09'), after: contourMini([[g9.slice(0, 2), '#c9403a']]), upto: 3, on: [1, 2], vars: [lv('η', L2s('learning rate', 'learning rate'), '0.09', ''), lv(L2s('factors', 'factors'), L2s('multipliers per step', 'step-ku multipliers'), 'x × 0.82, y × −0.8', '1 − 2η, 1 − 20η'), P(1, g9), Fv(fR(g9[1][0], g9[1][1]), '')], cap: ['Plain GD with η = 0.09 multiplies y by 1 − 20(0.09) = <b>−0.8</b>: y jumps from 1 to −0.8, to the other wall. x moves only from −4 to −3.28.', 'η = 0.09-oda plain GD y-a 1 − 20(0.09) = <b>−0.8</b>-aal multiply pannum: y 1-la irundhu −0.8-ku, ethir suvar-ku jump. x −4-la irundhu −3.28 mattum.'] },
      { pic: pic('plain GD, η = 0.09'), after: contourMini([[g9, '#c9403a']]), upto: 5, on: [3, 4], vars: [P(2, g9), P(4, g9), Fv(fR(g9[4][0], g9[4][1]), L2s('after 4 steps', '4 steps-ku appuram'))], cap: ['y: 1 → −0.8 → 0.64 → −0.512 → 0.4096: a <b>zig-zag</b> from wall to wall. It does shrink (|−0.8| &lt; 1), but most of the effort goes sideways.', 'y: 1 → −0.8 → 0.64 → −0.512 → 0.4096: suvar-la irundhu suvar-ku <b>zig-zag</b>. Surungudhu (|−0.8| &lt; 1), aana muyarchi perumbaalum pakkavaatula pogudhu.'] },
      { pic: pic('plain GD, η = 0.105'), after: contourMini([[g105, '#c9403a']]), upto: 6, on: 5, vars: [lv('η', L2s('learning rate', 'learning rate'), '0.105', ''), lv(L2s('y-factor', 'y-factor'), '1 − 20η', '−1.1', L2s('size above 1', 'size 1-ku mela'), true), P(4, g105)], cap: ['A tiny increase to η = 0.105 makes the y-factor <b>−1.1</b>. Each bounce is higher than the last: 1, −1.1, 1.21, −1.331 … the loss explodes (<b>divergence</b>). The steep direction sets the limit η &lt; 0.1.', 'η = 0.105-ku konjam yetthinaa y-factor <b>−1.1</b>. Ovvoru bounce-um munnaadhi-ya vida uyaram: 1, −1.1, 1.21, −1.331 … loss vedikkum (<b>divergence</b>). Saivaana direction limit η &lt; 0.1 set pannum.'] },
      { pic: pic('momentum, η = 0.01, α = 0.9'), after: contourMini([[mo.path, '#2e44b8']]), upto: 7, on: 6, vars: [lv('η, α', L2s('settings', 'settings'), '0.01, 0.9', ''), P(1, mo.path), P(2, mo.path), Fv(mo.last, L2s('after 50 steps', '50 steps-ku appuram'))], cap: [`Momentum with a small η = 0.01: the sideways steps alternate in sign and partly cancel, while the steps along x keep the same sign and add up. After 50 steps the loss is <b>${big(mo.last)}</b> (plain GD with η = 0.01: 2.12).`, `Chinna η = 0.01-oda momentum: pakkavaatu steps sign maari maari konjam cancel aagum, x vazhiya steps orey sign-la serum. 50 steps-ku appuram loss <b>${big(mo.last)}</b> (η = 0.01 plain GD: 2.12).`] },
      { pic: pic('Adam, η = 0.1'), after: contourMini([[ad.path, '#d97706'], [mo.path, '#2e44b8']]), upto: 8, on: 7, vars: [P(1, ad.path), P(2, ad.path), Fv(ad.last, L2s('after 50 steps', '50 steps-ku appuram'))], cap: [`Adam divides each coordinate's step by the size of its own gradient: the first step moves x and y by exactly η = 0.1 each, (−3.9, 0.9). No zig-zag. Loss after 50 steps: <b>${big(ad.last)}</b>. Orange = Adam, blue = momentum.`, `Adam ovvoru coordinate step-aiyum adhoda sondha gradient size-aal divide pannum: modhal step x, y rendaiyum sariyaa η = 0.1 nagartthum, (−3.9, 0.9). Zig-zag illa. 50 steps-ku appuram loss: <b>${big(ad.last)}</b>. Orange = Adam, blue = momentum.`] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: momentum. E = w², plain GD vs momentum, step by step */
  momentum(el){
    const gd = steps1D('gd', { n: 4 }), mo = steps1D('mom', { n: 4 });
    const lines = [T(R`E = w^2,\ g = 2w,\ w_0 = 1,\ \eta = 0.1,\ \alpha = 0.9`), T(R`\text{GD: } w_1 = 1 - 0.1(2) = 0.8`), T(R`\text{GD: } w_2 = 0.8 - 0.1(1.6) = 0.64`), T(R`\text{Mom 1: } \Delta w = -0.2 + 0.9(0) = -0.2,\ w = 0.8`), T(R`\text{Mom 2: } \Delta w = -0.16 + 0.9(-0.2) = -0.34,\ w = 0.46`), T(R`\text{Mom 3: } \Delta w = -0.092 + 0.9(-0.34) = -0.398,\ w = 0.062`), T(R`\text{Mom 4: } \Delta w = -0.0124 + 0.9(-0.398) = -0.3706,\ w = -0.3086`)];
    const bowl = (pts, segs) => host => MK.plot(host.querySelector('.mp'), { x: [-1.2, 1.2], y: [-0.1, 1.3], w: 440, h: 250, xlabel: 'w', ylabel: 'E = w²', fns: [{ f: x => x * x, color: '#98a2b3', width: 2.5 }], points: pts, segs });
    const ball = (w, col, lab, left) => ({ x: w, y: w * w, color: col, r: 7, label: lab, left });
    const arrow = (a, b, col) => ({ x1: a, y1: a * a, x2: b, y2: b * b, color: col, width: 3 });
    const pic = t => miniHost(t);
    const R_ = '#c9403a', B_ = '#2e44b8';
    const frames = [
      { pic: pic(L2s('the error bowl E = w²', 'error bowl E = w²')), after: bowl([ball(1, '#344054', 'w = 1', true)], []), upto: 1, on: 0, vars: [lv('w₀', L2s('start weight', 'start weight'), '1', ''), lv('g', L2s('slope at w = 1', 'w = 1-la slope'), '2', '2w')], cap: ['A single weight on the bowl E = w². The minimum is at w = 0. The slope at w = 1 is g = 2w = 2.', 'E = w² bowl mela oru weight. Minimum w = 0-la. w = 1-la slope g = 2w = 2.'] },
      { pic: pic('plain GD'), after: bowl([ball(1, '#98a2b3', ''), ball(0.8, R_, 'w₁ = 0.8')], [arrow(1, 0.8, R_)]), upto: 2, on: 1, vars: [lv('Δw', L2s('plain step', 'plain step'), '−0.2', '−0.1 × 2'), lv('w₁', L2s('weight', 'weight'), '0.8', '1 − 0.2', true)], cap: ['Plain GD: step = −η g = −0.1 × 2 = −0.2, so w = 0.8.', 'Plain GD: step = −η g = −0.1 × 2 = −0.2, so w = 0.8.'] },
      { pic: pic('plain GD'), after: bowl([ball(1, '#98a2b3', ''), ball(0.8, '#98a2b3', ''), ball(gd[1].w, R_, 'w₂ = 0.64')], [arrow(1, 0.8, R_), arrow(0.8, gd[1].w, R_)]), upto: 3, on: 2, vars: [lv('g', L2s('slope at 0.8', '0.8-la slope'), '1.6', '2 × 0.8'), lv('w₂', L2s('weight', 'weight'), '0.64', '0.8 − 0.16', true)], cap: ['The slope is smaller now (1.6), so the plain step is smaller too (−0.16): w = 0.64. Near the bottom plain GD keeps slowing down.', 'Ippo slope chinnadhu (1.6), so plain step-um chinnadhu (−0.16): w = 0.64. Adiyai nerunga nerunga plain GD slow aagikitte irukkum.'] },
      { pic: pic('momentum'), after: bowl([ball(1, '#98a2b3', ''), ball(0.8, B_, 'w₁ = 0.8')], [arrow(1, 0.8, B_)]), upto: 4, on: 3, vars: [lv('Δw(1)', L2s('momentum step', 'momentum step'), '−0.2', '−0.1(2) + 0.9(0)', true), lv('w₁', L2s('weight', 'weight'), '0.8', '')], cap: ['Momentum, step 1: there is no old step yet, so it equals plain GD: Δw = −0.2, w = 0.8.', 'Momentum, step 1: innum pazhaya step illa, so plain GD maadhiriye: Δw = −0.2, w = 0.8.'] },
      { pic: pic('momentum'), after: bowl([ball(1, '#98a2b3', ''), ball(0.8, '#98a2b3', ''), ball(mo[1].w, B_, 'w₂ = 0.46')], [arrow(1, 0.8, B_), arrow(0.8, mo[1].w, B_)]), upto: 5, on: 4, vars: [lv('−ηg', L2s('gradient part', 'gradient part'), '−0.16', '−0.1 × 1.6'), lv('αΔw(1)', L2s('memory part', 'memory part'), '−0.18', '0.9 × (−0.2)'), lv('Δw(2)', L2s('momentum step', 'momentum step'), '−0.34', '−0.16 − 0.18', true), lv('w₂', L2s('weight', 'weight'), '0.46', '0.8 − 0.34')], cap: ['Step 2: the gradient part is −0.16 (as in plain GD) but 0.9 of the old step (−0.18) is added: Δw = −0.34, w = <b>0.46</b>, while plain GD is at 0.64.', 'Step 2: gradient part −0.16 (plain GD maadhiri), aana pazhaya step-la 0.9 (−0.18) serudhu: Δw = −0.34, w = <b>0.46</b>; plain GD 0.64-la.'] },
      { pic: pic('momentum'), after: bowl([ball(mo[1].w, '#98a2b3', ''), ball(mo[2].w, B_, 'w₃ = 0.062')], [arrow(1, 0.8, B_), arrow(0.8, mo[1].w, B_), arrow(mo[1].w, mo[2].w, B_)]), upto: 6, on: 5, vars: [lv('Δw(3)', L2s('momentum step', 'momentum step'), '−0.398', '−0.092 + 0.9(−0.34)', true), lv('w₃', L2s('weight', 'weight'), '0.062', ''), lv(L2s('plain w₃', 'plain w₃'), L2s('for comparison', 'compare panna'), '0.512', '')], cap: ['Step 3: the ball is still speeding up (Δw = −0.398) although the slope is small: w = 0.062, almost at the bottom. Plain GD: 0.512.', 'Step 3: slope chinnadha irundhaalum ball innum vegam yerudhu (Δw = −0.398): w = 0.062, kittatthatta adiyila. Plain GD: 0.512.'] },
      { pic: pic('momentum'), after: bowl([ball(mo[2].w, '#98a2b3', ''), ball(mo[3].w, B_, 'w₄ = −0.3086', true)], [arrow(mo[2].w, mo[3].w, B_)]), upto: 7, on: 6, vars: [lv('Δw(4)', L2s('momentum step', 'momentum step'), '−0.3706', '−0.0124 + 0.9(−0.398)', true), lv('w₄', L2s('weight', 'weight'), '−0.3086', L2s('past the bottom', 'adiyai thaandi'))], cap: ['Step 4: the ball <b>overshoots</b> to w = −0.3086 and will roll back. Momentum is fast but can swing; Nesterov or a smaller α brakes earlier.', 'Step 4: ball w = −0.3086-ku <b>overshoot</b> aagi thirumbi urulum. Momentum fast, aana aadalaam; Nesterov illa chinna α seekiram brake podum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: Adam. Two steps with bias correction, and the step size with / without it */
  adam(el){
    const A = steps1D('adam', { n: 2 });
    const lines = [T(R`g_1 = 2`), T(R`m_1 = 0.1(2) = 0.2,\ v_1 = 0.001(4) = 0.004`), T(R`\hat m_1 = 0.2/0.1 = 2,\ \hat v_1 = 0.004/0.001 = 4`), T(R`w_1 = 1 - 0.1 \times 2/2 = 0.9`), T(R`g_2 = 1.8,\ m_2 = 0.36,\ v_2 = 0.007236`), T(R`\hat m_2 = 0.36/0.19 = 1.8947,\ \hat v_2 = 0.007236/0.001999 = 3.6198`), T(R`w_2 = 0.9 - 0.1 \times 1.8947/1.9026 = 0.8004`)];
    const bars = (vals, labels, cols, ttl) => host => MK.plot(host.querySelector('.mp'), { x: [-0.6, vals.length - 0.4], y: [0, Math.max(...vals) * 1.25], w: 420, h: 230, xlabel: labels.join('  |  '), ylabel: ttl,
      segs: vals.map((v, i) => ({ x1: i, y1: 0, x2: i, y2: v, color: cols[i], width: 26 })), points: vals.map((v, i) => ({ x: i, y: v, r: 3, color: cols[i], label: nn(v) })) });
    const row = (items) => `<div class="pickrow" style="gap:6px;flex-wrap:wrap;align-items:center">${items.join('')}</div>`;
    const frames = [
      { pic: row([box('g₁', '2', '#344054', true), box('m₀', '0', '#2e44b8'), box('v₀', '0', '#0f766e')]) + miniHost(L2s('averages start at zero', 'averages zero-la start')), upto: 1, on: 0, vars: [lv('w₀', L2s('start weight', 'start weight'), '1', ''), lv('g₁', L2s('gradient', 'gradient'), '2', '2w')], cap: ['Adam keeps two averages per weight, m (of g) and v (of g²). Both start at <b>0</b>. First gradient: g₁ = 2.', 'Adam weight-ku rendu averages vechukkum, m (g-oda), v (g²-oda). Rendum <b>0</b>-la start. Modhal gradient: g₁ = 2.'] },
      { pic: row([box('m₁', '0.2', '#2e44b8', true), box('v₁', '0.004', '#0f766e', true)]) + miniHost(L2s('raw averages vs the truth', 'raw averages vs unmai')), after: bars([0.2, 2, 0.004, 4], ['m₁', 'g', 'v₁', 'g²'], ['#2e44b8', '#98a2b3', '#0f766e', '#98a2b3'], 'value'), upto: 2, on: 1, vars: [lv('m₁', L2s('average of g', 'g-oda average'), '0.2', '0.9(0) + 0.1(2)', true), lv('v₁', L2s('average of g²', 'g²-oda average'), '0.004', '0.999(0) + 0.001(4)', true)], cap: ['After one step m₁ = 0.2 (the true gradient is 2) and v₁ = 0.004 (the true g² is 4): both are far too small because they started at 0. This is the <b>bias</b>.', 'Oru step-ku appuram m₁ = 0.2 (unmaiyaana gradient 2), v₁ = 0.004 (unmaiyaana g² 4): 0-la start aanadhaala rendum romba chinnadhu. Idhu dhaan <b>bias</b>.'] },
      { pic: row([box('m̂₁', '2', '#2e44b8', true), box('v̂₁', '4', '#0f766e', true)]) + miniHost(L2s('after bias correction', 'bias correction-ku appuram')), after: bars([2, 2, 4, 4], ['m̂₁', 'g', 'v̂₁', 'g²'], ['#2e44b8', '#98a2b3', '#0f766e', '#98a2b3'], 'value'), upto: 3, on: 2, vars: [lv('1 − β₁', L2s('correction for m', 'm-ku correction'), '0.1', ''), lv('1 − β₂', L2s('correction for v', 'v-ku correction'), '0.001', ''), lv('m̂₁', L2s('corrected m', 'correct panna m'), '2', '0.2 / 0.1', true), lv('v̂₁', L2s('corrected v', 'correct panna v'), '4', '0.004 / 0.001', true)], cap: ['Divide by 1 − β₁¹ = 0.1 and 1 − β₂¹ = 0.001: m̂₁ = 2 = g and v̂₁ = 4 = g². Exactly right.', '1 − β₁¹ = 0.1, 1 − β₂¹ = 0.001-aal divide: m̂₁ = 2 = g, v̂₁ = 4 = g². Sariyaa correct.'] },
      { pic: row([box('w₁', '0.9', '#d97706', true)]) + miniHost(L2s('step size at t = 1', 't = 1-la step size')), after: bars([0.1, 0.3162], [L2s('corrected', 'correct'), L2s('raw', 'raw')], ['#0f766e', '#c9403a'], 'step'), upto: 4, on: 3, vars: [lv(L2s('step', 'step'), L2s('corrected', 'correct panna'), '0.1', '0.1 × 2 / √4', true), lv(L2s('raw step', 'raw step'), L2s('without correction', 'correction illaama'), '0.3162', '0.1 × 0.2 / √0.004'), lv('w₁', L2s('weight', 'weight'), '0.9', '1 − 0.1')], cap: ['Update: w₁ = 1 − 0.1 × 2/√4 = <b>0.9</b>: a step of exactly η. Without correction the step would be 0.1 × 0.2/0.0632 = 0.3162, more than 3 times too big.', 'Update: w₁ = 1 − 0.1 × 2/√4 = <b>0.9</b>: sariyaa η step. Correction illaama step 0.1 × 0.2/0.0632 = 0.3162, 3 madangukku mela periyadhu.'] },
      { pic: row([box('g₂', '1.8', '#344054', true), box('m₂', '0.36', '#2e44b8', true), box('v₂', '0.007236', '#0f766e', true)]) + miniHost(L2s('step 2 averages', 'step 2 averages')), after: bars([0.36, 1.8947], ['m₂', 'm̂₂'], ['#2e44b8', '#2e44b8'], 'value'), upto: 5, on: 4, vars: [lv('g₂', L2s('gradient at 0.9', '0.9-la gradient'), '1.8', '2 × 0.9'), lv('m₂', L2s('average of g', 'g-oda average'), '0.36', '0.9(0.2) + 0.1(1.8)', true), lv('v₂', L2s('average of g²', 'g²-oda average'), '0.007236', '0.999(0.004) + 0.001(3.24)', true)], cap: ['Step 2: g₂ = 1.8. m₂ = 0.18 + 0.18 = 0.36, v₂ = 0.003996 + 0.00324 = 0.007236.', 'Step 2: g₂ = 1.8. m₂ = 0.18 + 0.18 = 0.36, v₂ = 0.003996 + 0.00324 = 0.007236.'] },
      { pic: row([box('m̂₂', '1.8947', '#2e44b8', true), box('v̂₂', '3.6198', '#0f766e', true), box('w₂', nn(A[1].w), '#d97706', true)]) + miniHost(L2s('step size at t = 2', 't = 2-la step size')), after: bars([-A[1].step, -A[1].raw], [L2s('corrected', 'correct'), L2s('raw', 'raw')], ['#0f766e', '#c9403a'], 'step'), upto: 7, on: [5, 6], vars: [lv('1 − β₁²', '', '0.19', '1 − 0.81'), lv('1 − β₂²', '', '0.001999', '1 − 0.998001'), lv('m̂₂, v̂₂', L2s('corrected', 'correct panna'), '1.8947, 3.6198', '0.36/0.19, 0.007236/0.001999'), lv('w₂', L2s('weight', 'weight'), nn(A[1].w), '0.9 − 0.1 × 1.8947/1.9026', true)], cap: [`Corrections 0.19 and 0.001999 give m̂₂ = 1.8947, v̂₂ = 3.6198, so w₂ = 0.9 − 0.0996 = <b>${nn(A[1].w)}</b>. Again a step of about η (raw would be ${f4(-A[1].raw)}).`, `Corrections 0.19, 0.001999 → m̂₂ = 1.8947, v̂₂ = 3.6198, so w₂ = 0.9 − 0.0996 = <b>${nn(A[1].w)}</b>. Thirumba kittatthatta η step (raw-na ${f4(-A[1].raw)}).`] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: PY_ADAM line by line */
  codetrace(el){
    const code = PY_ADAM.split('\n').map(esc);
    const L = { imp: 0, def: 2, init: 3, loop: 4, g: 5, m: 6, v: 7, mh: 8, vh: 9, w: 10, pr: 11, ret: 12, call: 14 };
    const A = steps1D('adam', { n: 2 });
    const pic = (w, out) => `<div class="pickrow" style="align-items:flex-start">${miniHost(L2s('w on the bowl E = w²', 'E = w² bowl-la w'))}<div><div class="lhead">Output</div><div class="out">${out ? esc(out).replace(/\n/g, '<br>') : '&nbsp;'}</div></div></div>`;
    const bowl = w => host => MK.plot(host.querySelector('.mp'), { x: [-0.2, 1.2], y: [-0.05, 1.3], w: 320, h: 210, xlabel: 'w', ylabel: 'E', fns: [{ f: x => x * x, color: '#98a2b3' }], points: w === null ? [] : [{ x: w, y: w * w, color: '#d97706', label: `w = ${nn(w)}` }] });
    const V = (k, name, v, c, hot) => lv(k, name, v, c, hot);
    const f = (on, w, vars, cap, out) => ({ on, pic: pic(w, out), after: bowl(w), vars, cap });
    const o1 = '1 0.9', o2 = '1 0.9\n2 0.8004';
    const frames = [
      f(L.imp, null, [], ['<code>import math</code> gives us <code>math.sqrt</code>.', '<code>import math</code> namakku <code>math.sqrt</code> tharudhu.']),
      f(L.def, null, [], ['<code>def adam_steps(...)</code> only <b>defines</b> the function, with defaults lr = 0.1, b1 = 0.9, b2 = 0.999, eps = 1e-8.', '<code>def adam_steps(...)</code> function-a <b>define</b> mattum pannudhu, defaults lr = 0.1, b1 = 0.9, b2 = 0.999, eps = 1e-8.']),
      f(L.call, 1, [V('w', L2s('start weight', 'start weight'), '1.0', L2s('argument', 'argument')), V('steps', L2s('how many updates', 'evlo updates'), '2', '')], ['The call <code>adam_steps(1.0, 2)</code> jumps into the function with w = 1.0 and steps = 2.', '<code>adam_steps(1.0, 2)</code> call w = 1.0, steps = 2-oda function-kulla pogudhu.']),
      f(L.init, 1, [V('m, v', L2s('Adam state', 'Adam state'), '0.0, 0.0', L2s('start at zero', 'zero-la start'), true)], ['<code>m, v = 0.0, 0.0</code>: the two averages start at zero, created once <b>before</b> the loop.', '<code>m, v = 0.0, 0.0</code>: rendu averages zero-la start, loop-ku <b>munnaadi</b> orey thadava.']),
      f(L.loop, 1, [V('t', L2s('step number', 'step number'), '1', 'range(1, 3)', true)], ['<code>for t in range(1, steps + 1)</code>: t = <b>1</b> first (not 0, so 1 − β¹ ≠ 0).', '<code>for t in range(1, steps + 1)</code>: modhalla t = <b>1</b> (0 illa, so 1 − β¹ ≠ 0).']),
      f(L.g, 1, [V('t', '', '1', ''), V('g', L2s('gradient of w²', 'w²-oda gradient'), '2.0', '2 × 1.0', true)], ['<code>g = 2 * w</code> = <b>2.0</b>.', '<code>g = 2 * w</code> = <b>2.0</b>.']),
      f(L.m, 1, [V('g', '', '2.0', ''), V('m', L2s('average of g', 'g-oda average'), '0.2', '0.9 × 0 + 0.1 × 2', true)], ['<code>m = b1 * m + (1 - b1) * g</code> = 0 + 0.1 × 2 = <b>0.2</b>.', '<code>m = b1 * m + (1 - b1) * g</code> = 0 + 0.1 × 2 = <b>0.2</b>.']),
      f(L.v, 1, [V('m', '', '0.2', ''), V('v', L2s('average of g²', 'g²-oda average'), '0.004', '0.999 × 0 + 0.001 × 4', true)], ['<code>v = b2 * v + (1 - b2) * g * g</code> = 0.001 × 4 = <b>0.004</b>.', '<code>v = b2 * v + (1 - b2) * g * g</code> = 0.001 × 4 = <b>0.004</b>.']),
      f(L.mh, 1, [V('m', '', '0.2', ''), V('m_hat', L2s('corrected m', 'correct panna m'), '2.0', '0.2 / (1 − 0.9¹)', true)], ['<code>m_hat = m / (1 - b1 ** t)</code> = 0.2 / 0.1 = <b>2.0</b>.', '<code>m_hat = m / (1 - b1 ** t)</code> = 0.2 / 0.1 = <b>2.0</b>.']),
      f(L.vh, 1, [V('m_hat', '', '2.0', ''), V('v_hat', L2s('corrected v', 'correct panna v'), '4.0', '0.004 / (1 − 0.999¹)', true)], ['<code>v_hat = v / (1 - b2 ** t)</code> = 0.004 / 0.001 = <b>4.0</b>.', '<code>v_hat = v / (1 - b2 ** t)</code> = 0.004 / 0.001 = <b>4.0</b>.']),
      f(L.w, 0.9, [V('w', L2s('new weight', 'pudhu weight'), '0.9', '1.0 − 0.1 × 2.0 / (2.0 + 1e-8)', true)], ['<code>w = w - lr * m_hat / (math.sqrt(v_hat) + eps)</code> = 1 − 0.1 × 2/2 = <b>0.9</b>.', '<code>w = w - lr * m_hat / (math.sqrt(v_hat) + eps)</code> = 1 − 0.1 × 2/2 = <b>0.9</b>.']),
      f(L.pr, 0.9, [V('w', '', '0.9', '')], ['<code>print(t, round(w, 4))</code> prints <b>1 0.9</b>.', '<code>print(t, round(w, 4))</code> <b>1 0.9</b> print pannum.'], o1),
      f(L.loop, 0.9, [V('t', L2s('step number', 'step number'), '2', '', true), V('m, v', L2s('state carried over', 'thodarura state'), '0.2, 0.004', '')], ['Back to the loop: t = <b>2</b>. m and v keep their values from step 1.', 'Thirumba loop: t = <b>2</b>. m, v step 1 values-a vechukkum.'], o1),
      f(L.g, 0.9, [V('g', '', '1.8', '2 × 0.9', true)], ['<code>g = 2 * w</code> = <b>1.8</b>.', '<code>g = 2 * w</code> = <b>1.8</b>.'], o1),
      f(L.m, 0.9, [V('m', L2s('average of g', 'g-oda average'), '0.36', '0.9 × 0.2 + 0.1 × 1.8', true)], ['m = 0.18 + 0.18 = <b>0.36</b>.', 'm = 0.18 + 0.18 = <b>0.36</b>.'], o1),
      f(L.v, 0.9, [V('v', L2s('average of g²', 'g²-oda average'), '0.007236', '0.999 × 0.004 + 0.001 × 3.24', true)], ['v = 0.003996 + 0.00324 = <b>0.007236</b>.', 'v = 0.003996 + 0.00324 = <b>0.007236</b>.'], o1),
      f(L.mh, 0.9, [V('m_hat', L2s('corrected m', 'correct panna m'), '1.8947', '0.36 / (1 − 0.81)', true)], ['m_hat = 0.36 / 0.19 = <b>1.8947</b>.', 'm_hat = 0.36 / 0.19 = <b>1.8947</b>.'], o1),
      f(L.vh, 0.9, [V('v_hat', L2s('corrected v', 'correct panna v'), '3.6198', '0.007236 / 0.001999', true)], ['v_hat = 0.007236 / 0.001999 = <b>3.6198</b>.', 'v_hat = 0.007236 / 0.001999 = <b>3.6198</b>.'], o1),
      f(L.w, A[1].w, [V('w', L2s('new weight', 'pudhu weight'), nn(A[1].w), '0.9 − 0.1 × 1.8947 / 1.9026', true)], [`w = 0.9 − 0.0996 = <b>${nn(A[1].w)}</b>.`, `w = 0.9 − 0.0996 = <b>${nn(A[1].w)}</b>.`], o1),
      f(L.pr, A[1].w, [V('w', '', nn(A[1].w), '')], ['Prints <b>2 0.8004</b>. The loop ends (t would be 3 > steps).', '<b>2 0.8004</b> print aagum. Loop mudiyudhu (t = 3 > steps).'], o2),
      f(L.ret, A[1].w, [V(L2s('returned', 'return'), L2s('final weight', 'final weight'), String(A[1].w.toFixed(6)), '', true)], ['<code>return w</code>: 0.800412. The same numbers as the hand working on the Adam slide.', '<code>return w</code>: 0.800412. Adam slide-la kaila panna adhe numbers.'], o2),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Plain gradient descent', R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`, 'Fixed step along the negative gradient; on x² + 10y² it needs η < 0.1.'],
  ['Momentum', R`\Delta w(t) = -\eta\,\frac{\partial E}{\partial w} + \alpha\,\Delta w(t-1)`, 'Ball rolling: steady slopes accelerate up to 1/(1 − α); zig-zag cancels.'],
  ['Nesterov', R`v(t) = \alpha v(t-1) - \eta \nabla E\big(w + \alpha v(t-1)\big)`, 'Gradient at the look-ahead point: brakes earlier than momentum.'],
  ['Schedules', R`\eta_0 d^{\lfloor t/k \rfloor},\quad \eta_0 e^{-kt},\quad \frac{\eta_0}{1 + kt}`, 'Step, exponential and 1/t decay: big steps early, small later.'],
  ['AdaGrad / RMSProp', R`G \mathrel{+}= g^2;\ \ s \leftarrow \rho s + (1-\rho) g^2;\ \ w \leftarrow w - \frac{\eta g}{\sqrt{\cdot} + \epsilon}`, 'Per-weight step size; RMSProp forgets old gradients so the rate does not die.'],
  ['Adam', R`\hat m_t = \frac{m_t}{1-\beta_1^t},\ \hat v_t = \frac{v_t}{1-\beta_2^t},\ w \leftarrow w - \eta\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`, 'Momentum + RMSProp + bias correction; defaults 0.001, 0.9, 0.999, 1e-8.'],
  ['Batch norm', R`\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\quad y = \gamma \hat x + \beta`, 'Normalise each mini-batch inside the network; γ, β are learned.'],
  ['Clipping and weight decay', R`g \leftarrow g\,\frac{c}{\|g\|}\ (\|g\| > c);\qquad w \leftarrow w - \eta(g + \lambda w)`, 'Clip by norm against exploding gradients; L2 weight decay against overfitting.'],
];
const PH_TG = {
  'Fixed step along the negative gradient; on x² + 10y² it needs η < 0.1.': `Negative gradient vazhiya fixed step; x² + 10y²-la η < 0.1 venum.`,
  'Ball rolling: steady slopes accelerate up to 1/(1 − α); zig-zag cancels.': `Urulura ball: steady slopes-la 1/(1 − α) varaikkum vegam; zig-zag cancel aagum.`,
  'Gradient at the look-ahead point: brakes earlier than momentum.': `Look-ahead point-la gradient: momentum-a vida seekiram brake.`,
  'Step, exponential and 1/t decay: big steps early, small later.': `Step, exponential, 1/t decay: modhalla periya steps, appuram chinnadhu.`,
  'Per-weight step size; RMSProp forgets old gradients so the rate does not die.': `Weight-ku thani step size; RMSProp pazhaya gradients-a marakkum, so rate saagaadhu.`,
  'Momentum + RMSProp + bias correction; defaults 0.001, 0.9, 0.999, 1e-8.': `Momentum + RMSProp + bias correction; defaults 0.001, 0.9, 0.999, 1e-8.`,
  'Normalise each mini-batch inside the network; γ, β are learned.': `Network-kulla ovvoru mini-batch-aiyum normalise; γ, β learn aagum.`,
  'Clip by norm against exploding gradients; L2 weight decay against overfitting.': `Exploding gradients-ku ethira norm clip; overfitting-ku ethira L2 weight decay.`,
};

LESSONS.push({
 num: 44, co: 'CO5', k: 'K3', title: 'Enhancing backpropagation',
 sub: 'Name the problems of plain backpropagation, apply momentum, Nesterov, learning-rate schedules, AdaGrad, RMSProp and Adam by hand, choose batch size, initialisation, normalisation and clipping, and implement the optimisers in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
