/* Topic 35 · The artificial neuron (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const num = x => { const r = Math.round(x * 1000) / 1000; return Object.is(r, -0) ? '0' : String(r); };
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const sgn = x => x < 0 ? '−' + num(-x) : num(x);                 // pretty minus sign for text
const step = z => z >= -1e-9 ? 1 : 0;                           // step activation: fires when z ≥ 0
const net = (x, w, b) => x.reduce((s, xi, i) => s + w[i] * xi, b);
const norm = w => Math.sqrt(sum(w.map(v => v * v)));
const ROWS2 = [[0, 0], [0, 1], [1, 0], [1, 1]];
const ROWS3 = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]];
/* target outputs, row order (0,0), (0,1), (1,0), (1,1) */
const GATES = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0], XOR: [0, 1, 1, 0] };
/* the cricket story: x1 = clear weather, x2 = money for the ticket, x3 = friends coming */
const CW = [2, 4, 1], CB = -5, CTH = 5;
const CNAMES = ['weather', 'money', 'friends'];
const CRICKET = ROWS3.map(x => ({ x, z: net(x, CW, CB), y: step(net(x, CW, CB)) }));
/* McCulloch–Pitts neuron: weights +1 (excitatory) / −1 (inhibitory), fires when the sum ≥ θ */
const mp = (x, w, th) => (sum(x.map((v, i) => v * w[i])) >= th ? 1 : 0);
const MPG = { AND: { w: [1, 1], th: 2 }, OR: { w: [1, 1], th: 1 }, NAND: { w: [-1, -1], th: -1 }, NOR: { w: [-1, -1], th: 0 }, NOT: { w: [-1], th: 0 } };

/* small coloured result chips */
const ok1 = v => `<b style="color:${v ? 'var(--acc)' : 'var(--red)'}">${v}</b>`;
const tick = b => b ? '<b style="color:var(--acc)">✓</b>' : '<b style="color:var(--red)">✗</b>';
/* truth table of a 2-input MP neuron (en = true for English headings) */
const mpTable = (g, en) => { const d = MPG[g], rows = g === 'NOT' ? [[0], [1]] : ROWS2, tgt = g === 'NOT' ? [1, 0] : GATES[g];
  return `<table class="t mini"><tr>${rows[0].map((_, i) => `<th>x${i + 1}</th>`).join('')}<th>${en ? 'sum' : 'sum'} ${d.w.length > 1 ? `= ${d.w.map((v, i) => `${v < 0 ? '−' : i ? '+' : ''}x${i + 1}`).join(' ')}` : '= −x1'}</th><th>≥ θ = ${sgn(d.th)}?</th><th>y</th><th>${g}</th></tr>${rows.map((x, r) => { const s = sum(x.map((v, i) => v * d.w[i])), y = mp(x, d.w, d.th); return `<tr><td>${x.join('</td><td>')}</td><td>${sgn(s)}</td><td>${s >= d.th ? (en ? 'yes' : 'aamaa') : (en ? 'no' : 'illa')}</td><td>${ok1(y)}</td><td>${tgt[r]} ${tick(y === tgt[r])}</td></tr>`; }).join('')}</table>`; };
const CRICKET_TABLE = en => `<table class="t mini"><tr><th>${en ? 'weather' : 'weather'} x1</th><th>${en ? 'money' : 'kaasu'} x2</th><th>${en ? 'friends' : 'friends'} x3</th><th>z = 2x1 + 4x2 + x3 − 5</th><th>y</th><th>${en ? 'decision' : 'mudivu'}</th></tr>${CRICKET.map(r => `<tr><td>${r.x[0]}</td><td>${r.x[1]}</td><td>${r.x[2]}</td><td>${sgn(r.z)}</td><td>${ok1(r.y)}</td><td>${r.y ? (en ? 'go 🏏' : 'ponga 🏏') : (en ? 'stay home' : 'veetla')}</td></tr>`).join('')}</table>`;

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── pictures (plain SVG) ── */
/* an artificial neuron: o = { xs, names, ws, b, prods, z, y, hi: 'in' | 'mul' | 'sum' | 'bias' | 'act' | 'out' } */
const neuronSVG = o => {
  const n = o.xs.length, H = Math.max(200, 50 + (n + 1) * 52), cy = i => 34 + i * 52, sy = H / 2, by = cy(n);
  const hot = k => o.hi === k || (Array.isArray(o.hi) && o.hi.includes(k));
  const C = k => hot(k) ? '#d97706' : '#667085';
  let s = `<svg viewBox="0 0 560 ${H}" style="width:100%;max-width:560px;font-family:var(--mono);font-size:13px">`;
  o.xs.forEach((x, i) => {
    s += `<line x1="96" y1="${cy(i)}" x2="300" y2="${sy}" stroke="${C('mul')}" stroke-width="${hot('mul') ? 3 : 2}"/>`;
    s += `<circle cx="78" cy="${cy(i)}" r="18" fill="${hot('in') ? '#fff7e6' : '#e6f4f1'}" stroke="${hot('in') ? '#d97706' : '#0f766e'}" stroke-width="2"/><text x="78" y="${cy(i) + 5}" text-anchor="middle" font-weight="700">${x}</text>`;
    s += `<text x="8" y="${cy(i) + 5}" fill="#344054">${o.names ? o.names[i] : 'x' + (i + 1)}</text>`;
    const mx = 96 + (300 - 96) * 0.42, my = cy(i) + (sy - cy(i)) * 0.42;
    s += `<rect x="${mx - 34}" y="${my - 12}" width="${o.prods ? 92 : 50}" height="22" rx="6" fill="#fff" stroke="${C('mul')}"/><text x="${mx - 30}" y="${my + 4}" fill="#2e44b8">w=${o.ws[i]}${o.prods ? `<tspan fill="#d97706"> → ${o.prods[i]}</tspan>` : ''}</text>`;
  });
  s += `<line x1="96" y1="${by}" x2="300" y2="${sy}" stroke="${C('bias')}" stroke-width="${hot('bias') ? 3 : 2}" stroke-dasharray="5 4"/><circle cx="78" cy="${by}" r="16" fill="#f2f4f7" stroke="#98a2b3" stroke-width="2"/><text x="78" y="${by + 5}" text-anchor="middle">1</text><text x="8" y="${by + 5}" fill="#667085">bias</text>`;
  s += `<rect x="150" y="${by - 30}" width="74" height="22" rx="6" fill="#fff" stroke="${C('bias')}"/><text x="155" y="${by - 14}" fill="#6d4bc2">b=${o.b}</text>`;
  s += `<circle cx="340" cy="${sy}" r="42" fill="${hot('sum') ? '#fff7e6' : '#fff'}" stroke="${C('sum')}" stroke-width="3"/><text x="340" y="${sy - 6}" text-anchor="middle" font-size="20">Σ</text><text x="340" y="${sy + 16}" text-anchor="middle" fill="#d97706" font-weight="700">${o.z !== undefined ? 'z=' + o.z : ''}</text>`;
  s += `<rect x="402" y="${sy - 24}" width="62" height="48" rx="8" fill="${hot('act') ? '#fff7e6' : '#fff'}" stroke="${C('act')}" stroke-width="3"/><polyline points="412,${sy + 12} 433,${sy + 12} 433,${sy - 12} 454,${sy - 12}" fill="none" stroke="#2e44b8" stroke-width="2.5"/><line x1="382" y1="${sy}" x2="402" y2="${sy}" stroke="#667085" stroke-width="2"/>`;
  s += `<line x1="464" y1="${sy}" x2="510" y2="${sy}" stroke="${C('out')}" stroke-width="3"/><polygon points="510,${sy - 6} 522,${sy} 510,${sy + 6}" fill="${C('out')}"/><text x="530" y="${sy + 6}" font-weight="700" font-size="17" fill="${o.y === undefined ? '#667085' : o.y ? '#0f766e' : '#c9403a'}">${o.y === undefined ? 'y' : 'y=' + o.y}</text>`;
  return s + '</svg>';
};
/* a biological neuron: st = { hi: part name, sig: [3 labels], sum, fire: true/false, pulse: 0..1 } */
const bioSVG = st => {
  const H = k => st.hi === k || (Array.isArray(st.hi) && st.hi.includes(k));
  const col = k => H(k) ? '#d97706' : '#6d4bc2';
  const sig = st.sig || ['', '', ''], ys = [46, 112, 178];
  let s = `<svg viewBox="0 0 600 230" style="width:100%;max-width:600px;font-family:var(--sans);font-size:13px">`;
  ys.forEach((y, i) => {
    s += `<path d="M 60 ${y} C 120 ${y}, 150 ${(y + 112) / 2}, 214 112" fill="none" stroke="${col('dend')}" stroke-width="${H('dend') ? 4 : 3}"/>`;
    s += `<path d="M 95 ${y} l -18 -14 M 95 ${y} l -16 14 M 130 ${y + (112 - y) * 0.25} l -10 -16" fill="none" stroke="${col('dend')}" stroke-width="2"/>`;
    s += `<circle cx="56" cy="${y}" r="7" fill="${H('syn') ? '#d97706' : '#2e44b8'}"/><text x="6" y="${y - 12}" fill="#344054">${sig[i]}</text>`;
  });
  s += `<circle cx="250" cy="112" r="40" fill="${H('soma') ? '#fff7e6' : '#f4f0ff'}" stroke="${col('soma')}" stroke-width="3"/><circle cx="250" cy="112" r="12" fill="${col('soma')}" opacity=".5"/>`;
  if (st.sum !== undefined) s += `<text x="250" y="168" text-anchor="middle" font-weight="700" fill="#d97706">${st.sum}</text>`;
  s += `<path d="M 288 104 L 302 112 L 288 120" fill="${H('hill') ? '#d97706' : '#b9a6ee'}"/>`;
  s += `<line x1="300" y1="112" x2="500" y2="112" stroke="${col('axon')}" stroke-width="${H('axon') ? 5 : 3}"/>`;
  [320, 370, 420].forEach(x => { s += `<rect x="${x}" y="104" width="38" height="16" rx="8" fill="#ede7fb" stroke="${col('axon')}"/>`; });
  s += `<path d="M 500 112 L 540 80 M 500 112 L 548 112 M 500 112 L 540 144" stroke="${col('term')}" stroke-width="3" fill="none"/>`;
  [[540, 80], [548, 112], [540, 144]].forEach(([x, y]) => { s += `<circle cx="${x + 6}" cy="${y}" r="6" fill="${H('term') ? '#d97706' : '#2e44b8'}"/>`; });
  if (st.fire) { const px = 300 + 200 * (st.pulse ?? 0.5); s += `<circle cx="${px}" cy="112" r="11" fill="#f59e0b" opacity=".9"/><text x="${px}" y="92" text-anchor="middle" fill="#b45309" font-weight="700">⚡ spike</text>`; }
  if (st.fire === false) s += `<text x="400" y="92" text-anchor="middle" fill="#c9403a" font-weight="700">✕ ${L2s('no spike', 'spike illa')}</text>`;
  s += `<text x="110" y="222" fill="#6d4bc2">${L2s('dendrites', 'dendrites')}</text><text x="226" y="222" fill="#6d4bc2">${L2s('soma', 'soma')}</text><text x="390" y="222" fill="#6d4bc2">${L2s('axon', 'axon')}</text><text x="486" y="222" fill="#6d4bc2">${L2s('synapses', 'synapses')}</text>`;
  return s + '</svg>';
};
/* the unit square with the four corners coloured by a target, and optional lines a·x1 + c·x2 + d = 0 */
const squareSVG = (tgt, lines = [], cap = '') => {
  const X = v => 50 + v * 150, Y = v => 200 - v * 150;
  let s = `<svg viewBox="0 0 280 250" style="width:100%;max-width:280px;font-family:var(--mono);font-size:12px"><rect x="20" y="20" width="240" height="210" fill="#fff" stroke="#e4e7ec"/>`;
  s += `<line x1="30" y1="${Y(0)}" x2="260" y2="${Y(0)}" stroke="#98a2b3"/><line x1="${X(0)}" y1="20" x2="${X(0)}" y2="230" stroke="#98a2b3"/><text x="245" y="${Y(0) + 16}">x1</text><text x="${X(0) + 6}" y="32">x2</text>`;
  lines.forEach(([a, c, d, color]) => { // a x1 + c x2 + d = 0, drawn across x1 in [−0.2, 1.5]
    if (Math.abs(c) > 1e-9){ const y1 = -(a * -0.2 + d) / c, y2 = -(a * 1.4 + d) / c; s += `<line x1="${X(-0.2)}" y1="${Y(y1)}" x2="${X(1.4)}" y2="${Y(y2)}" stroke="${color}" stroke-width="2.5" stroke-dasharray="6 4"/>`; }
    else { const xv = -d / a; s += `<line x1="${X(xv)}" y1="20" x2="${X(xv)}" y2="230" stroke="${color}" stroke-width="2.5" stroke-dasharray="6 4"/>`; }
  });
  ROWS2.forEach(([a, c], i) => { s += `<circle cx="${X(a)}" cy="${Y(c)}" r="10" fill="${tgt[i] ? '#0f766e' : '#fff'}" stroke="${tgt[i] ? '#0f766e' : '#c9403a'}" stroke-width="3"/><text x="${X(a) + 13}" y="${Y(c) - 10}">(${a},${c})</text>`; });
  return s + `<rect x="20" y="20" width="240" height="210" fill="none" clip-path="none"/></svg>${cap ? `<p class="stepinfo">${cap}</p>` : ''}`;
};

/* ── Python shared by the examples, the code trace and the tasks ── */
const PY_NEURON = `def neuron(x, w, b):
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    if z >= 0:
        return 1
    return 0`;
const PY_MP = `def mp_neuron(x, weights, theta):
    total = 0
    for xi, wi in zip(x, weights):
        total = total + wi * xi
    return 1 if total >= theta else 0`;

/* ---------- Real life first: going to the cricket match ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Should Arun go to the match?', b: `
    <p class="big">Arun, a second-year student in Chennai, wants to watch CSK play at <b>Chepauk</b> on Sunday. Before buying the ticket he asks himself three yes/no questions:</p>
    <ul class="pts">
      <li><b>x1 · Weather</b>: is the sky clear (1) or is rain forecast (0)?</li>
      <li><b>x2 · Money</b>: does he have ₹1,500 for the ticket (1) or not (0)?</li>
      <li><b>x3 · Friends</b>: are his friends coming (1) or not (0)?</li>
    </ul>
    <p>The three factors are <b>not equally important</b>. Money matters most (4 points), weather next (2 points), friends least (1 point). Arun adds the points of the factors that are "yes" and goes only if the total reaches <b>5</b>:</p>
    <div class="fbox">${T(R`z = 2x_1 + 4x_2 + 1x_3 - 5, \qquad \text{go if } z \ge 0`)}</div>
    <div style="max-height:250px;overflow:auto">${CRICKET_TABLE(true)}</div>
    <div class="remember"><b>This is an artificial neuron.</b> The yes/no answers are the <b>inputs</b> x, the points are the <b>weights</b> w, "−5" is the <b>bias</b> b (the threshold 5 moved to the left side), and "go if z ≥ 0" is the <b>activation</b>. In Topic 3 you met the dot product ${T(R`\mathbf{w}\cdot\mathbf{x} + b`)}; a neuron is that dot product followed by a yes/no rule. Thousands of such neurons joined together make a <b>neural network</b> (Unit IV and Unit V).</div>
    <p style="margin:12px 0 4px"><b>The same small unit inside real systems:</b></p>
    <div class="uses"><div>📧 <b>Gmail</b>: spam or not, from weighted word clues</div><div>🏦 <b>Bank</b>: approve a loan from income, CIBIL score, existing EMIs</div><div>📱 <b>Face unlock</b>: millions of neurons in layers</div><div>🏥 <b>Hospital alert</b>: fever + low oxygen + age → warn the doctor</div></div>`,
  tb: `
    <p class="big">Arun Chennai-la second-year student. Sunday <b>Chepauk</b>-la CSK match paakkanum nu aasai. Ticket vaangradhukku munnaadi moonu yes/no questions kettukuraan:</p>
    <ul class="pts">
      <li><b>x1 · Weather</b>: vaanam clear-aa (1) illa mazhai forecast-aa (0)?</li>
      <li><b>x2 · Kaasu</b>: ticket-ku ₹1,500 irukkaa (1) illaiyaa (0)?</li>
      <li><b>x3 · Friends</b>: friends varaangalaa (1) illaiyaa (0)?</li>
    </ul>
    <p>Moonu factors-um <b>ore alavu mukkiyam illa</b>. Kaasu romba mukkiyam (4 points), adutha weather (2 points), friends kammi (1 point). "Yes" aana factors-oda points-a Arun add pannuvaan; mottham <b>5</b>-a thottaa dhaan povaan:</p>
    <div class="fbox">${T(R`z = 2x_1 + 4x_2 + 1x_3 - 5, \qquad \text{go if } z \ge 0`)}</div>
    <div style="max-height:250px;overflow:auto">${CRICKET_TABLE(false)}</div>
    <div class="remember"><b>Idhu dhaan oru artificial neuron.</b> Yes/no answers = <b>inputs</b> x, points = <b>weights</b> w, "−5" = <b>bias</b> b (threshold 5-a left side-ku kondu vandhadhu), "z ≥ 0-na po" = <b>activation</b>. Topic 3-la dot product ${T(R`\mathbf{w}\cdot\mathbf{x} + b`)} paathom; neuron = andha dot product + oru yes/no rule. Ippadi aayiram neurons-a inaichaa <b>neural network</b> (Unit IV, Unit V).</div>
    <p style="margin:12px 0 4px"><b>Real systems-kulla idhe chinna unit:</b></p>
    <div class="uses"><div>📧 <b>Gmail</b>: weighted word clues vechu spam-aa illaiyaa</div><div>🏦 <b>Bank</b>: income, CIBIL score, EMIs vechu loan approve</div><div>📱 <b>Face unlock</b>: layers-la millions neurons</div><div>🏥 <b>Hospital alert</b>: fever + low oxygen + age → doctor-ku warning</div></div>`,
  help: { say: 'Each factor gets points (a weight). Add the points of the factors that are present, subtract the threshold, and go only when the result is zero or more.',
    formula: [[R`z = w_1x_1 + w_2x_2 + w_3x_3 + b`, L2s('weighted sum plus bias', 'weighted sum + bias')], [R`y = 1 \text{ if } z \ge 0, \text{ else } 0`, L2s('the yes/no rule (step activation)', 'yes/no rule (step activation)')]],
    steps: [['Clear sky, money, no friends: x = (1, 1, 0).', R`z = 2(1) + 4(1) + 1(0) - 5 = 1 \ge 0 \Rightarrow \text{go}`], ['Rain, money, friends: x = (0, 1, 1).', R`z = 0 + 4 + 1 - 5 = 0 \ge 0 \Rightarrow \text{go (just!)}`], ['Clear sky, no money, friends: x = (1, 0, 1).', R`z = 2 + 0 + 1 - 5 = -2 < 0 \Rightarrow \text{stay home}`], ['Count the "go" rows of the table.', R`(0,1,1),\ (1,1,0),\ (1,1,1) \Rightarrow 3 \text{ of } 8`]],
    answer: 'Arun goes in 3 of the 8 situations: he needs money and at least one of good weather or friends.',
    tg: { say: 'Ovvoru factor-kkum points (weight). Irukura factors-oda points-a add panni, threshold-a kazhichu, result zero illa adhukku mela irundhaa mattum po.',
      steps: ['Clear sky, kaasu irukku, friends illa: x = (1, 1, 0).', 'Mazhai, kaasu, friends: x = (0, 1, 1).', 'Clear sky, kaasu illa, friends: x = (1, 0, 1).', 'Table-la "go" rows-a ennunga.'],
      answer: '8-la 3 situations-la Arun povaan: kaasu venum, kooda weather illa friends-la onnu venum.' } },
  check: { q: 'Rain is forecast (x1 = 0), Arun has the money (x2 = 1) and his friends are coming (x3 = 1). What does the neuron decide?', opts: [['Go: z = 0, and 0 ≥ 0', 'Po: z = 0, 0 ≥ 0'], ['Stay home: z = 0 is not positive', 'Veetla: z = 0 positive illa'], ['Stay home: z = −1', 'Veetla: z = −1']], ans: 0,
    why: 'z = 2(0) + 4(1) + 1(1) − 5 = 0. The rule is "go if z ≥ 0", so a total exactly at the threshold still fires.', hint: 'Add 4 + 1, subtract 5, and remember the rule uses ≥.',
    tg: { q: 'Mazhai forecast (x1 = 0), Arun-kitta kaasu irukku (x2 = 1), friends varaanga (x3 = 1). Neuron enna mudivu pannum?', why: 'z = 2(0) + 4(1) + 1(1) − 5 = 0. Rule "z ≥ 0-na po", so sariyaa threshold-la irundhaalum fire aagum.', hint: '4 + 1 add panni 5 kazhinga; rule ≥ use pannudhu nu nyaabagam vechukkonga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`\mathbf{x} = (x_1, \ldots, x_n)`, 'x = [1, 1, 0]', 'the inputs: one number per feature', 'inputs: ovvoru feature-kkum oru number'],
  ['#2e44b8', R`\mathbf{w} = (w_1, \ldots, w_n)`, 'w = [2, 4, 1]', 'the weights: how much each input counts', 'weights: ovvoru input evlo count aagum'],
  ['#6d4bc2', R`b = -\theta`, 'z = b', 'start the sum at the bias (the threshold moved to the left)', 'sum-a bias-la start pannu (threshold left side-ku vandhadhu)'],
  ['#d97706', R`\sum_{i=1}^{n} w_i x_i`, 'for i in range(len(x)): z = z + w[i] * x[i]', 'add each input times its weight', 'ovvoru input × adhoda weight-a add pannu'],
  ['#d97706', R`z = \mathbf{w}\cdot\mathbf{x} + b`, 'z = np.dot(w, x) + b', 'the same net input with numpy, in one line', 'adhe net input numpy-la oru line-la'],
  ['#c9403a', R`y = f(z) = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`, 'return 1 if z >= 0 else 0', 'step activation: fire or not', 'step activation: fire illa illa'],
  ['#0f766e', R`\mathbf{z} = X\mathbf{w} + b`, 'z = X @ w + b', 'many inputs at once: one row of X per example', 'pala inputs ore neraththula: X-oda ovvoru row-um oru example'],
  ['#2e44b8', R`\sum_i x_i \ge \theta`, 'return 1 if total >= theta else 0', 'McCulloch–Pitts neuron: binary inputs, fixed threshold', 'McCulloch–Pitts neuron: binary inputs, fixed threshold'],
  ['#6d4bc2', R`w_1x_1 + w_2x_2 + b = 0`, 'x2 = -(w[0] * x1 + b) / w[1]', 'the decision line, to draw it with matplotlib', 'decision line, matplotlib-la varaiya'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the neuron is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Lists or numpy?</b> With plain lists you must loop (or use <code>zip</code>): <code>w * x</code> on two lists is an error. With numpy arrays <code>np.dot(w, x)</code> or <code>w @ x</code> does the whole sum, and <code>X @ w + b</code> computes the neuron for <b>every row</b> of a table at once. <code>(z &gt;= 0).astype(int)</code> turns True/False into 1/0.', '<b>Lists-aa numpy-aa?</b> Plain lists-la loop (illa <code>zip</code>) venum: rendu lists-la <code>w * x</code> error. Numpy arrays-la <code>np.dot(w, x)</code> illa <code>w @ x</code> mottha sum-ayum pannum, <code>X @ w + b</code> table-oda <b>ovvoru row-kkum</b> ore neraththula neuron kandupidikkum. <code>(z &gt;= 0).astype(int)</code> True/False-a 1/0 aakkum.')}</div>`,
  help: { say: 'The neuron in code is three steps: start the sum at the bias, add every input times its weight, then apply the step rule. numpy does the middle step with one dot product.',
    formula: [[R`y = \text{step}(\mathbf{w}\cdot\mathbf{x} + b)`, L2s('the whole neuron in one line', 'mottha neuron oru line-la')]],
    steps: [['Start at the bias.', R`z = -5`], ['Add each product (cricket, x = (1, 1, 0)).', R`z = -5 + 2 + 4 + 0 = 1`], ['Same with numpy.', R`\texttt{np.dot([2,4,1],[1,1,0])} - 5 = 6 - 5 = 1`], ['Step.', R`1 \ge 0 \Rightarrow y = 1`]],
    answer: 'neuron([1, 1, 0], [2, 4, 1], −5) returns 1.',
    tg: { say: 'Code-la neuron moonu steps: sum-a bias-la start pannu, ovvoru input × weight add pannu, step rule podu. Naduvula irukura step-a numpy oru dot product-la pannum.',
      steps: ['Bias-la start.', 'Ovvoru product-ayum add pannunga (cricket, x = (1, 1, 0)).', 'Numpy-la adhe.', 'Step.'],
      answer: 'neuron([1, 1, 0], [2, 4, 1], −5) 1 return pannum.' } },
  check: { q: 'Which Python line is the activation function?', opts: ['<code>return 1 if z &gt;= 0 else 0</code>', '<code>z = z + w[i] * x[i]</code>', '<code>z = b</code>'], ans: 0,
    why: 'The activation turns the net input z into the output y. The other two lines build z (start at the bias, add the products).', hint: 'Which line decides between 1 and 0?',
    tg: { q: 'Endha Python line activation function?', why: 'Activation net input z-a output y-aa maathum. Matha rendu lines z-a kattudhu (bias-la start, products add).', hint: '1-aa 0-aa nu mudivu pannura line edhu?' } } };

/* ---------- the slides ---------- */
const TIMELINE = en => `<table class="t mini"><tr><th>${en ? 'Year' : 'Varusham'}</th><th>${en ? 'Who' : 'Yaar'}</th><th>${en ? 'What happened' : 'Enna nadandhadhu'}</th><th>Topic</th></tr>
  <tr><td>1943</td><td>McCulloch &amp; Pitts</td><td>${en ? 'First mathematical neuron: binary inputs, threshold θ. Showed AND, OR, NOT can be built, so networks of them can compute logic.' : 'Mudhal mathematical neuron: binary inputs, threshold θ. AND, OR, NOT panna mudiyum nu kaattinaanga, so avanga network logic compute pannum.'}</td><td>32</td></tr>
  <tr><td>1949</td><td>Donald Hebb</td><td>${en ? '"Cells that fire together wire together": a rule to strengthen weights.' : '"Serndhu fire aagura cells serndhu wire aagum": weights-a strong aakkura rule.'}</td><td>36</td></tr>
  <tr><td>1958</td><td>Frank Rosenblatt</td><td>${en ? 'The perceptron: a neuron whose weights and bias are <b>learnt</b> from examples.' : 'Perceptron: weights, bias examples-la irundhu <b>kathukkura</b> neuron.'}</td><td>35</td></tr>
  <tr><td>1960</td><td>Widrow &amp; Hoff</td><td>${en ? 'ADALINE and the delta (LMS) rule: learn by reducing the error.' : 'ADALINE, delta (LMS) rule: error-a korachu kathukkum.'}</td><td>37</td></tr>
  <tr><td>1969</td><td>Minsky &amp; Papert</td><td>${en ? 'Book "Perceptrons": one neuron cannot compute XOR. Funding fell: the first "AI winter".' : '"Perceptrons" book: oru neuron XOR panna mudiyaadhu. Funding kora-ndhadhu: mudhal "AI winter".'}</td><td>32</td></tr>
  <tr><td>1986</td><td>Rumelhart, Hinton &amp; Williams</td><td>${en ? 'Backpropagation trains <b>multi-layer</b> networks, which solve XOR and much more.' : 'Backpropagation <b>multi-layer</b> networks-a train pannum; XOR-um adhukku mela-um solve aagum.'}</td><td>Unit V</td></tr>
  <tr><td>2012</td><td>Krizhevsky, Sutskever &amp; Hinton</td><td>${en ? 'AlexNet wins ImageNet: the deep-learning era begins.' : 'AlexNet ImageNet jeyikkudhu: deep learning kaalam start.'}</td><td>—</td></tr></table>`;
const ANALOGY = en => `<table class="t"><tr><th>${en ? 'Biological neuron' : 'Biological neuron'}</th><th>${en ? 'Job in the body' : 'Udambula velai'}</th><th>${en ? 'Artificial neuron' : 'Artificial neuron'}</th><th>${en ? 'Symbol' : 'Symbol'}</th></tr>
  <tr><td>${en ? 'Dendrites' : 'Dendrites'}</td><td>${en ? 'receive signals from other neurons' : 'matha neurons-la irundhu signals vaangum'}</td><td>${en ? 'inputs' : 'inputs'}</td><td>${T(R`x_1, \ldots, x_n`)}</td></tr>
  <tr><td>${en ? 'Synapse strength' : 'Synapse strength'}</td><td>${en ? 'how strongly a signal is passed on' : 'signal evlo balamaa pogudhu'}</td><td>${en ? 'weights' : 'weights'}</td><td>${T(R`w_1, \ldots, w_n`)}</td></tr>
  <tr><td>${en ? 'Excitatory / inhibitory synapse' : 'Excitatory / inhibitory synapse'}</td><td>${en ? 'pushes towards firing / holds it back' : 'fire panna thalludhu / thadukkudhu'}</td><td>${en ? 'positive / negative weight' : 'positive / negative weight'}</td><td>${T(R`w_i > 0,\ w_i < 0`)}</td></tr>
  <tr><td>${en ? 'Soma (cell body)' : 'Soma (cell body)'}</td><td>${en ? 'adds up all the incoming signals' : 'vara ella signals-ayum add pannum'}</td><td>${en ? 'summation (net input)' : 'summation (net input)'}</td><td>${T(R`z = \sum w_i x_i + b`)}</td></tr>
  <tr><td>${en ? 'Firing threshold (axon hillock)' : 'Firing threshold (axon hillock)'}</td><td>${en ? 'fires only if the total is high enough' : 'mottham podhumaana alavu irundhaa mattum fire'}</td><td>${en ? 'threshold / bias' : 'threshold / bias'}</td><td>${T(R`\theta = -b`)}</td></tr>
  <tr><td>${en ? 'All-or-none spike' : 'All-or-none spike'}</td><td>${en ? 'either a full spike or nothing' : 'full spike illa onnume illa'}</td><td>${en ? 'step activation' : 'step activation'}</td><td>${T(R`f(z) \in \{0, 1\}`)}</td></tr>
  <tr><td>${en ? 'Axon' : 'Axon'}</td><td>${en ? 'carries the spike to the next neurons' : 'spike-a adutha neurons-ku kondu pogum'}</td><td>${en ? 'output (input of the next layer)' : 'output (adutha layer-oda input)'}</td><td>${T('y')}</td></tr>
  <tr><td>${en ? 'Learning (synapses change)' : 'Learning (synapses maarum)'}</td><td>${en ? 'practice makes some connections stronger' : 'practice sila connections-a strong aakkum'}</td><td>${en ? 'training changes w and b' : 'training w, b-a maathum'}</td><td>${T(R`w \leftarrow w + \Delta w`)}</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of this topic', b: `
    <p class="big">A neuron is a tiny decision maker. Here are the words we will use; each one is explained again, with a picture, before we use it.</p>
    <div class="glossary">
      <div><b>Neuron</b>A unit that takes several numbers in and gives one number out. Biological (in the brain) or artificial (in a computer).</div>
      <div><b>Input x</b>The numbers given to the neuron, one per feature: x = (x1, …, xn).</div>
      <div><b>Weight w</b>How important each input is. Positive = pushes towards "yes", negative = pushes towards "no".</div>
      <div><b>Bias b</b>A fixed number added to the sum. It sets how easy it is to fire. b = −θ.</div>
      <div><b>Threshold θ</b>The level the weighted sum must reach to fire.</div>
      <div><b>Net input z</b>z = w1x1 + … + wnxn + b = w · x + b.</div>
      <div><b>Activation f</b>The rule that turns z into the output. Here: step, y = 1 if z ≥ 0 else 0.</div>
      <div><b>Output y</b>What the neuron says: 1 (fire / yes) or 0 (no fire / no).</div>
      <div><b>Excitatory / inhibitory</b>An input that helps firing / one that stops it.</div>
      <div><b>Decision boundary</b>Where z = 0: a line (2 inputs), a plane (3), a hyperplane (n).</div>
      <div><b>Linearly separable</b>Classes that one straight line (plane) can separate. AND, OR are; XOR is not.</div>
    </div>
    <div class="remember"><b>Our goal:</b> understand how a neuron decides, design neurons by hand for AND, OR, NOT, NAND, compute any neuron's output in the exam, see its decision line, prove why one neuron cannot do XOR, and write it in Python.</div>`,
    tb: `
    <p class="big">Neuron oru chinna decision maker. Indha topic-la use panra words idho; ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom.</p>
    <div class="glossary">
      <div><b>Neuron</b>Pala numbers vaangi oru number kudukkura unit. Biological (moolaiyila) illa artificial (computer-la).</div>
      <div><b>Input x</b>Neuron-ku kudukkura numbers, ovvoru feature-kkum onnu: x = (x1, …, xn).</div>
      <div><b>Weight w</b>Ovvoru input evlo mukkiyam. Positive = "yes" pakkam thallum, negative = "no" pakkam thallum.</div>
      <div><b>Bias b</b>Sum-oda add aagura fixed number. Fire panradhu evlo easy nu decide pannum. b = −θ.</div>
      <div><b>Threshold θ</b>Fire aaga weighted sum thoda vendiya level.</div>
      <div><b>Net input z</b>z = w1x1 + … + wnxn + b = w · x + b.</div>
      <div><b>Activation f</b>z-a output-aa maathura rule. Inga: step, z ≥ 0-na y = 1, illa-na 0.</div>
      <div><b>Output y</b>Neuron sollradhu: 1 (fire / yes) illa 0 (fire illa / no).</div>
      <div><b>Excitatory / inhibitory</b>Fire aaga help pannura input / thadukkura input.</div>
      <div><b>Decision boundary</b>z = 0 aagura idam: line (2 inputs), plane (3), hyperplane (n).</div>
      <div><b>Linearly separable</b>Oru straight line (plane) pirikka mudiyura classes. AND, OR mudiyum; XOR mudiyaadhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> neuron epdi decide pannudhu nu purinjukkanum, AND, OR, NOT, NAND-ku kaila neurons design pannanum, exam-la endha neuron output-um kandupidikkanum, adhoda decision line paakkanum, oru neuron XOR panna mudiyaadhu nu prove pannanum, Python-la ezhudhanum.</div>`,
    help: { say: 'Every neuron does the same three things: multiply each input by its weight, add them with the bias to get z, and pass z through the activation to get y.',
      words: [['Weight', L2s('importance of one input; can be negative', 'oru input-oda mukkiyathuvam; negative-aa-um irukkalaam')], ['Bias', L2s('a constant added to the sum; b = −θ', 'sum-oda add aagura constant; b = −θ')], ['Activation', L2s('the rule that turns z into y', 'z-a y-aa maathura rule')]],
      symbols: [[T(R`\mathbf{x}`), L2s('input vector', 'input vector'), '(1, 1, 0)'], [T(R`\mathbf{w}`), L2s('weight vector', 'weight vector'), '(2, 4, 1)'], [T('b'), L2s('bias', 'bias'), '−5'], [T('z'), L2s('net input', 'net input'), '1'], [T('y'), L2s('output', 'output'), '1']],
      steps: [['Multiply each input by its weight.', R`2 \cdot 1,\ 4 \cdot 1,\ 1 \cdot 0 = 2, 4, 0`], ['Add them and the bias.', R`z = 2 + 4 + 0 - 5 = 1`], ['Apply the step activation.', R`y = 1 \ (\text{since } 1 \ge 0)`]],
      answer: 'For x = (1, 1, 0): z = 1, y = 1.',
      tg: { say: 'Ella neuron-um ore moonu vela pannum: ovvoru input-ayum adhoda weight-aal multiply, bias-oda serthu add panni z, z-a activation-la anuppi y.',
        steps: ['Ovvoru input-ayum weight-aal multiply pannunga.', 'Avangala bias-oda add pannunga.', 'Step activation podunga.'],
        answer: 'x = (1, 1, 0)-ku: z = 1, y = 1.' } },
    check: { q: 'Which part of a neuron says how important one input is?', opts: [['Its weight', 'Adhoda weight'], ['The bias', 'Bias'], ['The output', 'Output']], ans: 0,
      why: 'Each input has its own weight: a big positive weight means the input pushes strongly towards firing. The bias is one number for the whole neuron.', hint: 'Money got 4 points, friends 1 point. What are these points called?',
      tg: { q: 'Oru input evlo mukkiyam nu neuron-la edhu sollum?', why: 'Ovvoru input-kkum thani weight. Periya positive weight na andha input fire pakkam balamaa thallum. Bias mottha neuron-kkum oru number.', hint: 'Kaasu-ku 4 points, friends-ku 1 point. Indha points-ku peru enna?' } } },

  { k: 'New word', t: 'The biological neuron: how a brain cell decides', b: `
    ${wordBox('Biological neuron', 'A brain cell that collects small electrical signals from other cells, adds them up, and sends out a spike of its own only when the total is strong enough.', `Signals arrive with strengths ${T(R`s_i`)} (positive = excitatory, negative = inhibitory). The cell fires when ${T(R`\sum_i s_i \ge \theta`)}; the spike is all-or-none (${T('1')} or ${T('0')}).`, 'Our human brain has about 86 billion neurons, each joined to thousands of others through synapses. The artificial neuron copies only this one idea: <b>weighted sum, then threshold</b>.', { plain: 'Matha cells-la irundhu chinna electrical signals-a sekarichu, add panni, mottham podhumaana balam irundhaa mattum thannoda spike-a anuppura moolai cell.', ml: 'Manidha moolaiyila kittatthatta 86 billion neurons, ovvonnum synapses vazhiya aayirakkanakkaana neurons-oda inaingirukku. Artificial neuron indha ore idea-va mattum copy pannum: <b>weighted sum, appuram threshold</b>.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> one neuron; the lit part is working now. Three neighbours send signals of strength +3 (strong excitatory), +1 (weak excitatory) and −2 (inhibitory); the threshold is 2. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> oru neuron; light aana part ippo vela seiyudhu. Moonu pakkathu neurons +3 (strong excitatory), +1 (weak excitatory), −2 (inhibitory) signals anuppudhu; threshold 2. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="bioneuron"></div>`,
    help: { say: 'Signals come in through the dendrites, the cell body adds them, and if the sum crosses the threshold the cell fires one full spike down the axon to the next cells.',
      words: [['Dendrites', L2s('branches that receive signals', 'signals vaangura kilaigal')], ['Soma', L2s('the cell body; adds the signals', 'cell body; signals-a add pannum')], ['Axon', L2s('the long cable that carries the spike out', 'spike-a veliya kondu pora neenda cable')], ['Synapse', L2s('the joint between two neurons; its strength can change', 'rendu neurons naduvula irukura joint; adhoda balam maaralaam')], ['All-or-none', L2s('a spike is either full size or absent', 'spike full size illa illave illa')]],
      steps: [['All three neighbours active: add the strengths.', R`3 + 1 + (-2) = 2`], ['Compare with the threshold.', R`2 \ge 2 \Rightarrow \text{fire}`], ['Only the weak excitatory and the inhibitory neighbour active.', R`1 + (-2) = -1 < 2 \Rightarrow \text{no spike}`], ['A stronger input does not make a bigger spike, only a "yes".', R`\text{output} \in \{0, 1\}`]],
      answer: 'All three active → sum 2 → fires. Weak + inhibitory → sum −1 → silent.',
      tg: { say: 'Signals dendrites vazhiya varum, cell body add pannum, sum threshold-a thaandinaa cell oru full spike-a axon vazhiya adutha cells-ku anuppum.',
        steps: ['Moonu pakkathu neurons-um active: strengths-a add pannunga.', 'Threshold-oda compare pannunga.', 'Weak excitatory, inhibitory neighbours mattum active.', 'Strong input periya spike kudukkaadhu, "yes" mattum.'],
        answer: 'Moonum active → sum 2 → fire. Weak + inhibitory → sum −1 → amaidhi.' } },
    check: { q: 'Which part of a biological neuron receives signals from other neurons?', opts: [['Dendrites', 'Dendrites'], ['Axon', 'Axon'], ['Axon terminals', 'Axon terminals']], ans: 0,
      why: 'Dendrites are the receiving branches (the inputs). The axon carries the neuron\'s own spike out, and its terminals pass it to the next neurons.', hint: 'In the artificial neuron they become the inputs x1 … xn.',
      tg: { q: 'Biological neuron-la matha neurons-la irundhu signals vaangura part edhu?', why: 'Dendrites dhaan vaangura kilaigal (inputs). Axon neuron-oda spike-a veliya kondu pogum, adhoda terminals adutha neurons-ku kudukkum.', hint: 'Artificial neuron-la avanga inputs x1 … xn aagudhu.' } } },

  { k: 'Theory', t: 'From biology to maths: the analogy, and 80 years of history', b: `
    ${ANALOGY(true)}
    <p style="margin:12px 0 4px"><b>A short history</b> (you should know the first four lines for the exam):</p>
    ${TIMELINE(true)}
    <div class="remember"><b>Important:</b> an artificial neuron is a <b>very simplified</b> copy. Real neurons send trains of spikes in time, use chemicals, and have far more complex dendrites. We keep only "weighted sum + threshold" because it is simple, easy to compute, and (when many are joined) powerful.</div>`,
    tb: `
    ${ANALOGY(false)}
    <p style="margin:12px 0 4px"><b>Chinna history</b> (exam-ku modhal naalu lines theriyanum):</p>
    ${TIMELINE(false)}
    <div class="remember"><b>Mukkiyam:</b> artificial neuron <b>romba simplify</b> panna copy. Unmaiyaana neurons time-la spikes series anuppum, chemicals use pannum, dendrites romba complex. Naama "weighted sum + threshold" mattum vechukkurom: simple, easy-aa compute pannalaam, niraiya serndhaa sakthi.</div>`,
    help: { say: 'Every part of the artificial neuron has a partner in the brain cell: dendrites are inputs, synapse strengths are weights, the soma is the sum, the firing threshold is θ, the spike is the step output, and the axon carries y onwards.',
      steps: [['Inputs and weights.', R`\text{dendrites} \to x_i,\quad \text{synapses} \to w_i`], ['Summation.', R`\text{soma} \to z = \sum_i w_i x_i + b`], ['Threshold and spike.', R`\text{hillock} \to \theta = -b,\quad \text{spike} \to y = \text{step}(z)`], ['Learning.', R`\text{synapses change} \to w, b \text{ change (Topics 38–40)}`], ['History in one line.', R`1943 \to 1958 \to 1969 \to 1986`]],
      answer: 'Dendrites → x, synapse → w, soma → Σ, threshold → θ (bias −θ), spike → step output y, axon → y to the next neurons.',
      tg: { say: 'Artificial neuron-oda ovvoru part-kkum moolai cell-la oru jodi irukku: dendrites = inputs, synapse strengths = weights, soma = sum, firing threshold = θ, spike = step output, axon y-a munnaadi kondu pogum.',
        steps: ['Inputs, weights.', 'Summation.', 'Threshold, spike.', 'Learning.', 'Oru line-la history.'],
        answer: 'Dendrites → x, synapse → w, soma → Σ, threshold → θ (bias −θ), spike → step output y, axon → y adutha neurons-ku.' } },
    check: { q: 'In the analogy, the strength of a synapse becomes …', opts: [['a weight w', 'oru weight w'], ['the output y', 'output y'], ['the input x', 'input x']], ans: 0,
      why: 'A synapse decides how strongly one neuron\'s signal affects the next: that is exactly what a weight does to its input. Training a network = changing these strengths.', hint: 'Strong synapse = the input counts a lot.',
      tg: { q: 'Analogy-la synapse-oda strength … aagudhu', why: 'Oru neuron-oda signal adutha neuron-a evlo balamaa affect pannum nu synapse decide pannum: weight adhoda input-ku sariyaa adhe dhaan pannum. Network train panradhu = indha strengths-a maathuradhu.', hint: 'Strong synapse = andha input romba count aagum.' } } },

  { k: 'New word', t: 'The McCulloch–Pitts neuron (1943)', b: `
    ${wordBox('McCulloch–Pitts (MP) neuron', 'The first maths model of a neuron. Inputs are 0 or 1. Some inputs help (excitatory), some block (inhibitory). The neuron fires when enough helping inputs are on.', `${T(R`x_i \in \{0, 1\}`)}, weights ${T(R`+1`)} (excitatory) or ${T(R`-1`)} (inhibitory), threshold ${T(R`\theta`)}: ${T(R`y = 1 \text{ if } \sum_i w_i x_i \ge \theta, \text{ else } 0`)}.`, 'It showed that networks of such units can compute any logic function. But its weights and θ are <b>fixed by hand</b>; it cannot learn. Learning arrives with the perceptron (Topic 38).', { plain: 'Neuron-oda mudhal maths model. Inputs 0 illa 1. Sila inputs help pannum (excitatory), sila thadukkum (inhibitory). Podhumaana help inputs on aanaa neuron fire aagum.', ml: 'Ippadi units-oda network endha logic function-ayum compute pannum nu kaattuchu. Aana adhoda weights, θ <b>kaila fix pannadhu</b>; adhu kathukkaadhu. Learning perceptron-oda varum (Topic 38).' })}
    <table class="t"><tr><th>Property</th><th>McCulloch–Pitts neuron</th></tr>
      <tr><td>Inputs and output</td><td>Binary: 0 or 1</td></tr>
      <tr><td>Weights</td><td>Fixed: +1 for excitatory, −1 for inhibitory (all excitatory weights equal)</td></tr>
      <tr><td>Threshold θ</td><td>Chosen by the designer; the neuron fires when the sum ≥ θ</td></tr>
      <tr><td>Absolute inhibition (original paper)</td><td>If <b>any</b> inhibitory input is 1, the output is 0, whatever the rest</td></tr>
      <tr><td>Learning</td><td>None: design by hand, then use</td></tr></table>
    <div class="remember"><b>Two versions in books.</b> The 1943 paper uses <b>absolute inhibition</b> (one active inhibitory input forces y = 0). Most textbooks use the simpler <b>weighted</b> form: inhibitory inputs just subtract 1 from the sum. We use the weighted form ${T(R`y = [\sum w_i x_i \ge \theta]`)}; for a single NOT both forms agree.</div>`,
    tb: `
    ${wordBox('McCulloch–Pitts (MP) neuron', 'The first maths model of a neuron. Inputs are 0 or 1. Some inputs help (excitatory), some block (inhibitory). The neuron fires when enough helping inputs are on.', `${T(R`x_i \in \{0, 1\}`)}, weights ${T(R`+1`)} (excitatory) illa ${T(R`-1`)} (inhibitory), threshold ${T(R`\theta`)}: ${T(R`y = 1 \text{ if } \sum_i w_i x_i \ge \theta, \text{ else } 0`)}.`, 'It showed that networks of such units can compute any logic function. But its weights and θ are <b>fixed by hand</b>; it cannot learn. Learning arrives with the perceptron (Topic 38).', { plain: 'Neuron-oda mudhal maths model. Inputs 0 illa 1. Sila inputs help pannum (excitatory), sila thadukkum (inhibitory). Podhumaana help inputs on aanaa neuron fire aagum.', ml: 'Ippadi units-oda network endha logic function-ayum compute pannum nu kaattuchu. Aana adhoda weights, θ <b>kaila fix pannadhu</b>; adhu kathukkaadhu. Learning perceptron-oda varum (Topic 38).' })}
    <table class="t"><tr><th>Property</th><th>McCulloch–Pitts neuron</th></tr>
      <tr><td>Inputs, output</td><td>Binary: 0 illa 1</td></tr>
      <tr><td>Weights</td><td>Fixed: excitatory-ku +1, inhibitory-ku −1 (ella excitatory weights-um equal)</td></tr>
      <tr><td>Threshold θ</td><td>Designer choose pannuvaanga; sum ≥ θ-na fire</td></tr>
      <tr><td>Absolute inhibition (original paper)</td><td><b>Edhaavadhu</b> oru inhibitory input 1-na, matha inputs enna irundhaalum output 0</td></tr>
      <tr><td>Learning</td><td>Illa: kaila design panni use pannunga</td></tr></table>
    <div class="remember"><b>Books-la rendu versions.</b> 1943 paper <b>absolute inhibition</b> use pannum (oru active inhibitory input y = 0 aakkidum). Perumbaalum textbooks simple-aana <b>weighted</b> form use pannum: inhibitory inputs sum-la irundhu 1 kazhikkum. Naama weighted form ${T(R`y = [\sum w_i x_i \ge \theta]`)} use pannrom; thani NOT-ku rendu form-um same answer.</div>`,
    help: { say: 'An MP neuron counts the excitatory inputs that are on, subtracts the inhibitory ones that are on, and fires if the count reaches θ.',
      words: [['Excitatory input', L2s('weight +1: helps the neuron fire', 'weight +1: fire aaga help pannum')], ['Inhibitory input', L2s('weight −1 (or absolute veto): stops firing', 'weight −1 (illa absolute veto): fire-a thadukkum')], ['Threshold θ', L2s('minimum count needed to fire', 'fire aaga venum minimum count')]],
      formula: [[R`y = \begin{cases}1 & \sum_i w_i x_i \ge \theta\\ 0 & \text{otherwise}\end{cases}`, L2s('the MP rule', 'MP rule')]],
      steps: [['Three excitatory inputs, θ = 2, input (1, 0, 1).', R`1 + 0 + 1 = 2`], ['Compare.', R`2 \ge 2 \Rightarrow y = 1`], ['Input (1, 0, 0).', R`1 < 2 \Rightarrow y = 0`], ['Add an inhibitory 4th input that is on: (1, 0, 1 | 1).', R`1 + 0 + 1 - 1 = 1 < 2 \Rightarrow y = 0`]],
      answer: 'With θ = 2 the neuron fires when at least two excitatory inputs are on (and no inhibitory input cancels one).',
      tg: { say: 'MP neuron on-aa irukura excitatory inputs-a count panni, on-aa irukura inhibitory inputs-a kazhichu, count θ-a thottaa fire aagum.',
        steps: ['Moonu excitatory inputs, θ = 2, input (1, 0, 1).', 'Compare.', 'Input (1, 0, 0).', 'On-aa irukura inhibitory 4th input serthaa: (1, 0, 1 | 1).'],
        answer: 'θ = 2-la kammiyaa rendu excitatory inputs on-aa irundhaa fire (inhibitory input onna cancel pannaama irundhaa).' } },
    check: { q: 'An MP neuron has 3 excitatory inputs and θ = 2. The input is (1, 0, 1). What is y?', opts: ['1', '0', ['Cannot tell without weights', 'Weights illaama sollamudiyaadhu']], ans: 0,
      why: 'Excitatory weights are all +1, so the sum is 1 + 0 + 1 = 2. Since 2 ≥ θ = 2, the neuron fires: y = 1.', hint: 'In an MP neuron every excitatory weight is +1.',
      tg: { q: 'MP neuron-ku 3 excitatory inputs, θ = 2. Input (1, 0, 1). y enna?', why: 'Excitatory weights ellam +1, so sum = 1 + 0 + 1 = 2. 2 ≥ θ = 2, so fire: y = 1.', hint: 'MP neuron-la ovvoru excitatory weight-um +1.' } } },

  { k: 'Worked example · MP gates', t: 'Designing McCulloch–Pitts neurons by hand: AND, OR, NOT, NAND', b: `
    <p>${L2s('<b>The design recipe:</b> (1) write the truth table; (2) make an input excitatory (+1) if turning it on should help the output become 1, inhibitory (−1) if it should stop it; (3) list the sums of the rows that must give 1 and of the rows that must give 0; (4) choose θ <b>above every "0" sum and at most the smallest "1" sum</b>; (5) check every row.', '<b>Design recipe:</b> (1) truth table ezhudhunga; (2) oru input on aanaa output 1 aaga help pannanum-na excitatory (+1), thadukkanum-na inhibitory (−1); (3) 1 kudukka vendiya rows-oda sums, 0 kudukka vendiya rows-oda sums list pannunga; (4) θ-a <b>ovvoru "0" sum-kkum mela, chinna "1" sum-a vida adhigam illaama</b> choose pannunga; (5) ovvoru row-um check pannunga.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: we test the AND neuron row by row, then NOT and NAND. <b>Top:</b> the neuron and its truth table, the current row lit. <b>Right:</b> the sum, the threshold and the output of that row.', '<b>Play</b> illa <b>Next step</b> press pannunga: AND neuron-a row by row test pannrom, appuram NOT, NAND. <b>Mela:</b> neuron, adhoda truth table, ippo irukura row light. <b>Right:</b> andha row-oda sum, threshold, output.')}</p>
    <div class="anim" data-anim="mpgate"></div>
    <div class="pickrow" style="align-items:flex-start;margin-top:12px"><div><b>AND</b> (w = +1, +1; θ = 2)${L2s(mpTable('AND', true), mpTable('AND', false))}</div><div><b>OR</b> (w = +1, +1; θ = 1)${L2s(mpTable('OR', true), mpTable('OR', false))}</div><div><b>NOT</b> (w = −1; θ = 0)${L2s(mpTable('NOT', true), mpTable('NOT', false))}</div><div><b>NAND</b> (w = −1, −1; θ = −1)${L2s(mpTable('NAND', true), mpTable('NAND', false))}</div></div>
    <div class="remember">${L2s('<b>Why these thresholds?</b> AND: "1" row sum = 2, "0" sums ≤ 1 → θ = 2 (only choice). OR: "1" sums ≥ 1, "0" sum = 0 → θ = 1. NOT: x = 0 gives sum 0 (must fire), x = 1 gives −1 (must not) → θ = 0. NAND: sums 0, −1, −1, −2; only −2 must give 0 → θ = −1. A threshold of 0 or below means "fire unless something stops you". For n inputs: AND needs θ = n, OR needs θ = 1.', '<b>Yen indha thresholds?</b> AND: "1" row sum = 2, "0" sums ≤ 1 → θ = 2 (ore choice). OR: "1" sums ≥ 1, "0" sum = 0 → θ = 1. NOT: x = 0 sum 0 (fire aaganum), x = 1 sum −1 (aagakoodaadhu) → θ = 0. NAND: sums 0, −1, −1, −2; −2 mattum 0 kudukkanum → θ = −1. θ 0 illa keezha na "edhuvum thadukkaadha varaikkum fire". n inputs-ku: AND-ku θ = n, OR-ku θ = 1.')}</div>`,
    help: { say: 'Write the sums for every row, then pick a threshold that lies between the largest sum of the "0" rows and the smallest sum of the "1" rows.',
      formula: [[R`\max_{\text{rows with } 0} \text{sum} < \theta \le \min_{\text{rows with } 1} \text{sum}`, L2s('the window for θ', 'θ-ku window')]],
      steps: [['AND: sums 0, 1, 1, 2; only the last must fire.', R`1 < \theta \le 2 \Rightarrow \theta = 2`], ['OR: sums 0, 1, 1, 2; only the first must not fire.', R`0 < \theta \le 1 \Rightarrow \theta = 1`], ['NOT (inhibitory): sums 0, −1.', R`-1 < \theta \le 0 \Rightarrow \theta = 0`], ['NAND (two inhibitory): sums 0, −1, −1, −2.', R`-2 < \theta \le -1 \Rightarrow \theta = -1`], ['3-input AND: sums 0 … 3, only 3 fires.', R`\theta = 3`]],
      answer: 'AND θ = 2, OR θ = 1, NOT θ = 0 (inhibitory), NAND θ = −1 (both inhibitory).',
      tg: { say: 'Ovvoru row-kkum sum ezhudhunga; appuram "0" rows-oda periya sum-kkum "1" rows-oda chinna sum-kkum naduvula irukura threshold-a choose pannunga.',
        steps: ['AND: sums 0, 1, 1, 2; kadaisi mattum fire.', 'OR: sums 0, 1, 1, 2; first mattum fire aagakoodaadhu.', 'NOT (inhibitory): sums 0, −1.', 'NAND (rendu inhibitory): sums 0, −1, −1, −2.', '3-input AND: sums 0 … 3, 3 mattum fire.'],
        answer: 'AND θ = 2, OR θ = 1, NOT θ = 0 (inhibitory), NAND θ = −1 (rendum inhibitory).' } },
    check: { q: 'What threshold makes a 3-input McCulloch–Pitts neuron (all excitatory) compute AND?', opts: ['3', '1', '2'], ans: 0,
      why: 'AND must fire only when all three inputs are 1: sum 3. Every other row has sum ≤ 2, so θ must be above 2 and at most 3: θ = 3. θ = 1 gives OR, θ = 2 gives majority.', hint: 'Which sum appears only in the row (1, 1, 1)?',
      tg: { q: '3-input McCulloch–Pitts neuron (ellam excitatory) AND panna endha threshold?', why: 'AND moonu inputs-um 1-aa irundhaa mattum fire aaganum: sum 3. Matha rows-ku sum ≤ 2, so θ 2-ku mela, 3-ku kammi illa: θ = 3. θ = 1 OR, θ = 2 majority.', hint: '(1, 1, 1) row-la mattum vara sum edhu?' } } },

  { k: 'New word', t: 'The modern artificial neuron: z = w · x + b, y = f(z)', b: `
    ${wordBox('Artificial neuron', 'Multiply every input by its weight, add everything up together with the bias, then let an activation function decide the output.', `${T(R`z = \sum_{i=1}^{n} w_i x_i + b = \mathbf{w}\cdot\mathbf{x} + b`)}, ${T(R`y = f(z)`)}. With the step activation ${T(R`f(z) = 1 \text{ if } z \ge 0, \text{ else } 0`)}.`, 'Inputs can be any real numbers (marks, income, pixel values), weights can be any real numbers, and they are <b>learnt</b> from data. One neuron = a linear classifier; many neurons = a neural network.', { plain: 'Ovvoru input-ayum adhoda weight-aal multiply panni, bias-oda serthu ellathaiyum add panni, appuram activation function output-a decide pannum.', ml: 'Inputs endha real number-aa-um irukkalaam (marks, income, pixel values), weights-um endha real number-um, avanga data-la irundhu <b>kathukkapadum</b>. Oru neuron = linear classifier; niraiya neurons = neural network.' })}
    <div class="fbox">${T(R`\underbrace{x_1, \ldots, x_n}_{\text{inputs}} \xrightarrow{\ \times\, w_i\ } \underbrace{z = \mathbf{w}\cdot\mathbf{x} + b}_{\text{net input}} \xrightarrow{\ f\ } \underbrace{y}_{\text{output}}`)}</div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. Arun\'s cricket neuron (w = 2, 4, 1; b = −5) works out three different Sundays. <b>Top:</b> the neuron; the orange part works now. <b>Left:</b> the working. <b>Right:</b> every value with its meaning.', '<b>Play</b> illa <b>Next step</b> press pannunga. Arun-oda cricket neuron (w = 2, 4, 1; b = −5) moonu vera vera Sundays-a calculate pannum. <b>Mela:</b> neuron; orange part ippo vela seiyudhu. <b>Left:</b> working. <b>Right:</b> ovvoru value-um adhoda artham.')}</p>
    <div class="anim" data-anim="neuron"></div>
    <p>${L2s('<b>McCulloch–Pitts vs modern neuron.</b> MP: inputs 0/1, weights ±1, fixed θ, no learning. Modern: real inputs, real weights and bias, any activation (step, sigmoid, ReLU …), weights learnt by training.', '<b>McCulloch–Pitts vs modern neuron.</b> MP: inputs 0/1, weights ±1, fixed θ, learning illa. Modern: real inputs, real weights, bias, endha activation-um (step, sigmoid, ReLU …), weights training-la kathukkapadum.')}</p>`,
    help: { say: 'The net input z is the dot product of the weights and inputs plus the bias. The activation turns z into the output; with the step it is 1 when z is zero or more.',
      symbols: [[T(R`x_i`), L2s('the i-th input', 'i-aavadhu input'), '1, 1, 0'], [T(R`w_i`), L2s('the weight of input i', 'input i-oda weight'), '2, 4, 1'], [T('b'), L2s('bias = −θ', 'bias = −θ'), '−5'], [T('z'), L2s('net input (weighted sum + bias)', 'net input (weighted sum + bias)'), '1'], [T('f'), L2s('activation function', 'activation function'), 'step'], [T('y'), L2s('output', 'output'), '1']],
      steps: [['Products for x = (1, 1, 0).', R`w_1x_1 = 2,\ w_2x_2 = 4,\ w_3x_3 = 0`], ['Weighted sum.', R`\mathbf{w}\cdot\mathbf{x} = 2 + 4 + 0 = 6`], ['Add the bias.', R`z = 6 + (-5) = 1`], ['Step.', R`y = f(1) = 1`], ['x = (1, 0, 1).', R`z = 2 + 0 + 1 - 5 = -2 \Rightarrow y = 0`]],
      answer: 'x = (1, 1, 0): z = 1, y = 1 (go). x = (1, 0, 1): z = −2, y = 0 (stay home).',
      tg: { say: 'Net input z = weights, inputs-oda dot product + bias. Activation z-a output-aa maathum; step-la z zero illa adhukku mela-na 1.',
        steps: ['x = (1, 1, 0)-ku products.', 'Weighted sum.', 'Bias add pannunga.', 'Step.', 'x = (1, 0, 1).'],
        answer: 'x = (1, 1, 0): z = 1, y = 1 (po). x = (1, 0, 1): z = −2, y = 0 (veetla).' } },
    check: { q: 'Cricket neuron (w = 2, 4, 1; b = −5). Clear sky, no money, friends coming: x = (1, 0, 1). What are z and y?', opts: [['z = −2, y = 0', 'z = −2, y = 0'], ['z = 3, y = 1', 'z = 3, y = 1'], ['z = 2, y = 1', 'z = 2, y = 1']], ans: 0,
      why: 'z = 2(1) + 4(0) + 1(1) − 5 = 3 − 5 = −2 < 0, so y = 0. "z = 3" forgot the bias.', hint: 'Do not forget to add b = −5.',
      tg: { q: 'Cricket neuron (w = 2, 4, 1; b = −5). Clear sky, kaasu illa, friends varaanga: x = (1, 0, 1). z, y enna?', why: 'z = 2(1) + 4(0) + 1(1) − 5 = 3 − 5 = −2 < 0, so y = 0. "z = 3" bias-a marandhuduchu.', hint: 'b = −5 add panna marakkaadheenga.' } } },

  { k: 'Theory', t: 'The bias: a weight on a constant input 1, and a moved threshold', b: `
    <p>Two ways to see the same number b:</p>
    <table class="t"><tr><th>View</th><th>Formula</th><th>Meaning</th></tr>
      <tr><td><b>Moved threshold</b></td><td>${T(R`\mathbf{w}\cdot\mathbf{x} \ge \theta \iff \mathbf{w}\cdot\mathbf{x} - \theta \ge 0 \iff \mathbf{w}\cdot\mathbf{x} + b \ge 0`)} with ${T(R`b = -\theta`)}</td><td>A big negative b = a high threshold = hard to fire. A positive b = fires even when all inputs are 0.</td></tr>
      <tr><td><b>Extra weight</b></td><td>${T(R`x_0 = 1,\ w_0 = b:\quad z = \sum_{i=0}^{n} w_i x_i = \tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}}`)}</td><td>Add an input that is always 1; its weight is the bias. Now the whole neuron is <b>one dot product</b>, and the bias is learnt like any weight.</td></tr></table>
    <p>Cricket neuron in the augmented form: ${T(R`\tilde{\mathbf{x}} = (1, x_1, x_2, x_3),\ \tilde{\mathbf{w}} = (-5, 2, 4, 1)`)}. For ${T(R`\mathbf{x} = (1, 1, 0)`)}: ${T(R`\tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}} = -5 + 2 + 4 + 0 = 1`)}, the same z.</p>
    <div class="remember"><b>Why we need a bias at all:</b> without it, z = w · x and the line w · x = 0 must pass through the <b>origin</b>. Then the input (0, 0) always gives z = 0, so y = 1 for every weight: AND (which needs y = 0 at (0, 0)) would be impossible. The bias lets the line move away from the origin.</div>`,
    tb: `
    <p>Ore number b-a paakka rendu vazhi:</p>
    <table class="t"><tr><th>Paarvai</th><th>Formula</th><th>Artham</th></tr>
      <tr><td><b>Nagarndha threshold</b></td><td>${T(R`\mathbf{w}\cdot\mathbf{x} \ge \theta \iff \mathbf{w}\cdot\mathbf{x} - \theta \ge 0 \iff \mathbf{w}\cdot\mathbf{x} + b \ge 0`)}, ${T(R`b = -\theta`)}</td><td>Periya negative b = uyarndha threshold = fire aaga kashtam. Positive b = ella inputs 0-aa irundhaalum fire.</td></tr>
      <tr><td><b>Extra weight</b></td><td>${T(R`x_0 = 1,\ w_0 = b:\quad z = \sum_{i=0}^{n} w_i x_i = \tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}}`)}</td><td>Eppovum 1-aa irukura oru input serunga; adhoda weight dhaan bias. Ippo mottha neuron-um <b>oru dot product</b>, bias-um matha weight maadhiriye kathukkapadum.</td></tr></table>
    <p>Augmented form-la cricket neuron: ${T(R`\tilde{\mathbf{x}} = (1, x_1, x_2, x_3),\ \tilde{\mathbf{w}} = (-5, 2, 4, 1)`)}. ${T(R`\mathbf{x} = (1, 1, 0)`)}-ku: ${T(R`\tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}} = -5 + 2 + 4 + 0 = 1`)}, adhe z.</p>
    <div class="remember"><b>Bias yen venum:</b> adhu illa-na z = w · x, line w · x = 0 <b>origin</b> vazhiya dhaan pogum. Appo input (0, 0) eppovum z = 0 kudukkum, so endha weight-kkum y = 1: AND ((0, 0)-la y = 0 venum) mudiyaadhu. Bias line-a origin-la irundhu nagatta vidum.</div>`,
    derive: { title: 'From a threshold to a bias, to one dot product', steps: [
      ['Start with the threshold rule.', R`y = 1 \iff w_1x_1 + \cdots + w_nx_n \ge \theta`],
      ['Move θ to the left side (subtract θ from both sides).', R`y = 1 \iff w_1x_1 + \cdots + w_nx_n - \theta \ge 0`],
      ['Give −θ a name: the bias.', R`b = -\theta \Rightarrow y = 1 \iff \mathbf{w}\cdot\mathbf{x} + b \ge 0`],
      ['Write b as a weight on an input that is always 1.', R`x_0 = 1,\ w_0 = b`],
      ['The neuron is now one dot product of (n + 1)-vectors.', R`z = \sum_{i=0}^{n} w_i x_i = \tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}}`]],
      tg: { title: 'Threshold-la irundhu bias, appuram oru dot product', steps: [
        'Threshold rule-la start pannunga.',
        'θ-a left side-ku kondu vaanga (rendu pakkamum θ kazhinga).',
        '−θ-ku oru peru: bias.',
        'b-a eppovum 1-aa irukura input-oda weight-aa ezhudhunga.',
        'Ippo neuron (n + 1)-vectors-oda oru dot product.'] } },
    help: { say: 'Subtracting the threshold from both sides turns "sum ≥ θ" into "sum + b ≥ 0" with b = −θ. Treating b as the weight of a constant input 1 makes the neuron a single dot product.',
      steps: [['Cricket threshold 5.', R`\theta = 5 \Rightarrow b = -5`], ['Augmented vectors.', R`\tilde{\mathbf{w}} = (-5, 2, 4, 1),\ \tilde{\mathbf{x}} = (1, 1, 1, 0)`], ['Dot product.', R`-5 + 2 + 4 + 0 = 1`], ['Without bias at x = (0, 0, 0).', R`z = 0 \Rightarrow y = 1 \text{ always}`]],
      answer: 'b = −θ; the bias is the weight w0 of a constant input x0 = 1.',
      tg: { say: 'Rendu pakkamum threshold kazhicha "sum ≥ θ", "sum + b ≥ 0" aagum, b = −θ. b-a constant input 1-oda weight-aa paatha neuron oru dot product.',
        steps: ['Cricket threshold 5.', 'Augmented vectors.', 'Dot product.', 'Bias illaama x = (0, 0, 0)-la.'],
        answer: 'b = −θ; bias = constant input x0 = 1-oda weight w0.' } },
    check: { q: 'A neuron fires when w · x ≥ 2.5. Written as w · x + b ≥ 0, what is b?', opts: ['−2.5', '2.5', '0'], ans: 0,
      why: 'Subtract 2.5 from both sides: w · x − 2.5 ≥ 0, so b = −θ = −2.5.', hint: 'b = −θ.',
      tg: { q: 'w · x ≥ 2.5-na oru neuron fire aagum. w · x + b ≥ 0-aa ezhudhuna b enna?', why: 'Rendu pakkamum 2.5 kazhinga: w · x − 2.5 ≥ 0, so b = −θ = −2.5.', hint: 'b = −θ.' } } },

  { k: 'Worked example · by hand', t: 'Two exam-style calculations: 2 inputs and 3 inputs', b: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Example A (2 inputs).</b> ${T(R`\mathbf{x} = (2, 1),\ \mathbf{w} = (0.6, -0.4),\ b = -0.5`)}, step activation.</p>
    <table class="t mini"><tr><th>i</th><th>x<sub>i</sub></th><th>w<sub>i</sub></th><th>w<sub>i</sub>x<sub>i</sub></th></tr><tr><td>1</td><td>2</td><td>0.6</td><td>1.2</td></tr><tr><td>2</td><td>1</td><td>−0.4</td><td>−0.4</td></tr><tr><td colspan="3">sum + b</td><td>1.2 − 0.4 − 0.5 = <b>0.3</b></td></tr></table>
    <p>${T(R`z = 0.3 \ge 0 \Rightarrow y = 1`)}.</p></div><div>
    <p><b>Example B (3 inputs).</b> ${T(R`\mathbf{x} = (0.5, -1, 2),\ \mathbf{w} = (0.4, 0.6, -0.2),\ b = 0.3`)}.</p>
    <table class="t mini"><tr><th>i</th><th>x<sub>i</sub></th><th>w<sub>i</sub></th><th>w<sub>i</sub>x<sub>i</sub></th></tr><tr><td>1</td><td>0.5</td><td>0.4</td><td>0.2</td></tr><tr><td>2</td><td>−1</td><td>0.6</td><td>−0.6</td></tr><tr><td>3</td><td>2</td><td>−0.2</td><td>−0.4</td></tr><tr><td colspan="3">sum + b</td><td>0.2 − 0.6 − 0.4 + 0.3 = <b>−0.5</b></td></tr></table>
    <p>${T(R`z = -0.5 < 0 \Rightarrow y = 0`)}.</p></div></div>
    <p><b>How far from changing its mind?</b> In B, z must rise by 0.5 to reach 0. Raising ${T(R`x_1`)} by 1 raises z by ${T(R`w_1 = 0.4`)}, so ${T(R`x_1`)} must grow by ${T(R`0.5 / 0.4 = 1.25`)} (to 1.75). Raising ${T(R`x_3`)} <b>lowers</b> z (its weight is negative): to fire, ${T(R`x_3`)} must <b>drop</b> by ${T(R`0.5 / 0.2 = 2.5`)} (to −0.5).</p>
    <div class="remember"><b>Exam layout (always the same):</b> (1) write w<sub>i</sub>x<sub>i</sub> for every input in a table; (2) add them; (3) add b (careful with the sign); (4) compare z with 0 (or the sum with θ); (5) write y. One mark is usually for the final y, so do not stop at z.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Example A (2 inputs).</b> ${T(R`\mathbf{x} = (2, 1),\ \mathbf{w} = (0.6, -0.4),\ b = -0.5`)}, step activation.</p>
    <table class="t mini"><tr><th>i</th><th>x<sub>i</sub></th><th>w<sub>i</sub></th><th>w<sub>i</sub>x<sub>i</sub></th></tr><tr><td>1</td><td>2</td><td>0.6</td><td>1.2</td></tr><tr><td>2</td><td>1</td><td>−0.4</td><td>−0.4</td></tr><tr><td colspan="3">sum + b</td><td>1.2 − 0.4 − 0.5 = <b>0.3</b></td></tr></table>
    <p>${T(R`z = 0.3 \ge 0 \Rightarrow y = 1`)}.</p></div><div>
    <p><b>Example B (3 inputs).</b> ${T(R`\mathbf{x} = (0.5, -1, 2),\ \mathbf{w} = (0.4, 0.6, -0.2),\ b = 0.3`)}.</p>
    <table class="t mini"><tr><th>i</th><th>x<sub>i</sub></th><th>w<sub>i</sub></th><th>w<sub>i</sub>x<sub>i</sub></th></tr><tr><td>1</td><td>0.5</td><td>0.4</td><td>0.2</td></tr><tr><td>2</td><td>−1</td><td>0.6</td><td>−0.6</td></tr><tr><td>3</td><td>2</td><td>−0.2</td><td>−0.4</td></tr><tr><td colspan="3">sum + b</td><td>0.2 − 0.6 − 0.4 + 0.3 = <b>−0.5</b></td></tr></table>
    <p>${T(R`z = -0.5 < 0 \Rightarrow y = 0`)}.</p></div></div>
    <p><b>Mudivu maara evlo dhooram?</b> B-la z 0-a thoda 0.5 yeranum. ${T(R`x_1`)}-a 1 yetthuna z ${T(R`w_1 = 0.4`)} yerum, so ${T(R`x_1`)} ${T(R`0.5 / 0.4 = 1.25`)} valaranum (1.75 varaikkum). ${T(R`x_3`)}-a yetthuna z <b>korayum</b> (weight negative): fire aaga ${T(R`x_3`)} ${T(R`0.5 / 0.2 = 2.5`)} <b>korayanum</b> (−0.5 varaikkum).</p>
    <div class="remember"><b>Exam layout (eppovum same):</b> (1) ovvoru input-kkum w<sub>i</sub>x<sub>i</sub> table-la ezhudhunga; (2) add pannunga; (3) b add pannunga (sign gavanam); (4) z-a 0-oda compare (illa sum-a θ-oda); (5) y ezhudhunga. Perumbaalum oru mark final y-ku, so z-la nikkaadheenga.</div>`,
    help: { say: 'Make a small table of inputs, weights and products, add the products, add the bias, and apply the step. The weight of an input tells how much z moves when that input grows by 1.',
      formula: [[R`\frac{\partial z}{\partial x_i} = w_i`, L2s('z changes by w_i when x_i grows by 1', 'x_i 1 valarndhaa z w_i maarum')], [R`\Delta x_i = \frac{-z}{w_i}`, L2s('change of x_i needed to reach z = 0', 'z = 0 thoda venum x_i maatram')]],
      steps: [['A: products.', R`0.6 \times 2 = 1.2,\quad -0.4 \times 1 = -0.4`], ['A: z and y.', R`z = 1.2 - 0.4 - 0.5 = 0.3 \Rightarrow y = 1`], ['B: products.', R`0.2,\ -0.6,\ -0.4`], ['B: z and y.', R`z = 0.2 - 0.6 - 0.4 + 0.3 = -0.5 \Rightarrow y = 0`], ['B: change of x1 needed to fire.', R`\Delta x_1 = 0.5 / 0.4 = 1.25`]],
      answer: 'A: z = 0.3, y = 1. B: z = −0.5, y = 0; x1 must reach 1.75 (or x3 drop to −0.5) for B to fire.',
      tg: { say: 'Inputs, weights, products-oda chinna table pottu, products add panni, bias add panni, step podunga. Oru input 1 valarndhaa z evlo nagarum nu adhoda weight sollum.',
        steps: ['A: products.', 'A: z, y.', 'B: products.', 'B: z, y.', 'B: fire aaga x1 evlo maaranum.'],
        answer: 'A: z = 0.3, y = 1. B: z = −0.5, y = 0; B fire aaga x1 1.75 aaganum (illa x3 −0.5-ku korayanum).' } },
    check: { q: 'In Example B, x3 drops from 2 to 0 (everything else the same). What happens?', opts: [['z = −0.1, still y = 0', 'z = −0.1, innum y = 0'], ['z = 0.3, y = 1', 'z = 0.3, y = 1'], ['z = −0.9, y = 0', 'z = −0.9, y = 0']], ans: 0,
      why: 'w3 = −0.2 and Δx3 = −2, so Δz = (−0.2)(−2) = +0.4. New z = −0.5 + 0.4 = −0.1, still below 0: y = 0.', hint: 'Change in z = w3 × change in x3.',
      tg: { q: 'Example B-la x3 2-la irundhu 0-ku korayudhu (matha ellam same). Enna aagum?', why: 'w3 = −0.2, Δx3 = −2, so Δz = (−0.2)(−2) = +0.4. Pudhu z = −0.5 + 0.4 = −0.1, innum 0-ku keezha: y = 0.', hint: 'z maatram = w3 × x3 maatram.' } } },

  { k: 'New word', t: 'The decision boundary: what one neuron looks like on a graph', b: `
    ${wordBox('Decision boundary', 'The border between the inputs that make the neuron say 1 and those that make it say 0. For a neuron it is always straight: a line, a flat plane, a flat hyperplane.', `${T(R`\{\mathbf{x} : \mathbf{w}\cdot\mathbf{x} + b = 0\}`)}. ${T(R`\mathbf{w}`)} is perpendicular to it and points to the side where ${T(R`z > 0`)} (y = 1). Signed distance of a point: ${T(R`d = \frac{\mathbf{w}\cdot\mathbf{x} + b}{\|\mathbf{w}\|}`)}.`, 'A single neuron is a <b>linear classifier</b>: it can only separate classes that a straight line (plane) can separate. This is the key to its power and to its limit (XOR).', { plain: 'Neuron 1 sollura inputs-kkum 0 sollura inputs-kkum naduvula irukura ellai. Neuron-ku adhu eppovum straight: line, flat plane, flat hyperplane.', ml: 'Oru neuron = <b>linear classifier</b>: straight line (plane) pirikka mudiyura classes-a mattum pirikkum. Idhu dhaan adhoda balam, adhoda limit-um (XOR).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. We draw the AND neuron w = (1, 1), b = −1.5 on the x1–x2 plane: the four inputs, the line z = 0, its intercepts, the weight arrow, the distances, and then we slide the line to get OR.', '<b>Play</b> illa <b>Next step</b> press pannunga. AND neuron w = (1, 1), b = −1.5-a x1–x2 plane-la varaiyurom: naalu inputs, line z = 0, intercepts, weight arrow, distances, appuram line-a nagatthi OR.')}</p>
    <div class="anim" data-anim="boundary"></div>
    <table class="t"><tr><th>${L2s('Fact', 'Fact')}</th><th>${L2s('Formula', 'Formula')}</th><th>AND (w = (1, 1), b = −1.5)</th></tr>
      <tr><td>${L2s('Intercepts', 'Intercepts')}</td><td>${T(R`x_1 = -b/w_1,\ x_2 = -b/w_2`)}</td><td>(1.5, 0), (0, 1.5)</td></tr>
      <tr><td>${L2s('Slope of the line', 'Line slope')}</td><td>${T(R`-w_1/w_2`)}</td><td>−1</td></tr>
      <tr><td>${L2s('Distance of the origin', 'Origin-oda distance')}</td><td>${T(R`|b| / \|\mathbf{w}\|`)}</td><td>1.5 / 1.414 = 1.061</td></tr>
      <tr><td>${L2s('Signed distance of (1, 1)', '(1, 1)-oda signed distance')}</td><td>${T(R`z / \|\mathbf{w}\|`)}</td><td>0.5 / 1.414 = +0.354 (${L2s('the 1 side', '1 side')})</td></tr>
      <tr><td>${L2s('With 3 inputs', '3 inputs-la')}</td><td>${T(R`w_1x_1 + w_2x_2 + w_3x_3 + b = 0`)}</td><td>${L2s('a plane in 3-D space', '3-D space-la oru plane')}</td></tr></table>`,
    help: { say: 'Set z = 0 and you get the equation of a straight line. Points where z is positive lie on the side the weight vector points to; how far they are is z divided by the length of w.',
      words: [['Normal vector', L2s('a vector perpendicular to a line or plane; here w', 'line illa plane-ku perpendicular aana vector; inga w')], ['Intercept', L2s('where the line crosses an axis', 'line axis-a vettura idam')], ['Hyperplane', L2s('the n-dimensional version of a line/plane: w · x + b = 0', 'line/plane-oda n-dimensional version: w · x + b = 0')]],
      steps: [['Boundary of AND.', R`x_1 + x_2 - 1.5 = 0 \iff x_2 = 1.5 - x_1`], ['w is perpendicular: take two points on the line, (1.5, 0) and (0, 1.5).', R`\mathbf{w}\cdot\big((0, 1.5) - (1.5, 0)\big) = (1,1)\cdot(-1.5, 1.5) = 0`], ['Which side is (1, 1)?', R`z = 1 + 1 - 1.5 = 0.5 > 0 \Rightarrow y = 1`], ['Distance of (1, 1) from the line.', R`d = 0.5 / \sqrt{2} = 0.354`], ['OR: same w, b = −0.5. The line moves parallel, closer to the origin.', R`x_1 + x_2 - 0.5 = 0,\quad |b| / \|\mathbf{w}\| = 0.354`]],
      answer: 'AND line x1 + x2 = 1.5, w = (1, 1) ⟂ line, (1, 1) on the 1 side at distance 0.354; OR line x1 + x2 = 0.5.',
      tg: { say: 'z = 0 vecha straight line equation kidaikkum. z positive aagura points weight vector kaattura pakkam irukkum; evlo dhooram = z ÷ w-oda length.',
        steps: ['AND-oda boundary.', 'w perpendicular: line mela rendu points (1.5, 0), (0, 1.5) edunga.', '(1, 1) endha pakkam?', '(1, 1)-ku line-la irundhu distance.', 'OR: adhe w, b = −0.5. Line parallel-aa origin pakkam nagarum.'],
        answer: 'AND line x1 + x2 = 1.5, w = (1, 1) ⟂ line, (1, 1) 1 side-la distance 0.354; OR line x1 + x2 = 0.5.' } },
    check: { q: 'A neuron has w = (3, 4), b = −12. Where does its decision line cut the x1-axis, and how far is the origin from the line?', opts: [['x1 = 4; distance 2.4', 'x1 = 4; distance 2.4'], ['x1 = 3; distance 12', 'x1 = 3; distance 12'], ['x1 = 4; distance 12', 'x1 = 4; distance 12']], ans: 0,
      why: 'Put x2 = 0: 3x1 − 12 = 0 → x1 = 4. ‖w‖ = √(9 + 16) = 5, so the distance is |b| / ‖w‖ = 12 / 5 = 2.4.', hint: 'Intercept: set the other input to 0. Distance: divide |b| by the length of w.',
      tg: { q: 'Oru neuron-ku w = (3, 4), b = −12. Decision line x1-axis-a enga vettum, origin line-la irundhu evlo dhooram?', why: 'x2 = 0 podunga: 3x1 − 12 = 0 → x1 = 4. ‖w‖ = √(9 + 16) = 5, so distance = |b| / ‖w‖ = 12 / 5 = 2.4.', hint: 'Intercept: matha input-a 0 aakkunga. Distance: |b|-a w length-aal divide pannunga.' } } },

  { k: 'Worked example · gates as lines', t: 'AND, OR, NAND, NOR, NOT with real weights and a bias', b: `
    <p>The modern neuron (step activation) computes the same gates; now each design is a <b>line</b> that puts the "1" corners on one side.</p>
    <table class="t"><tr><th>Gate</th><th>w</th><th>b</th><th>z at (0,0) (0,1) (1,0) (1,1)</th><th>y</th><th>smallest |z| / ‖w‖</th></tr>
      <tr><td><b>AND</b></td><td>(1, 1)</td><td>−1.5</td><td>−1.5, −0.5, −0.5, 0.5</td><td>0 0 0 1</td><td>0.354</td></tr>
      <tr><td><b>OR</b></td><td>(1, 1)</td><td>−0.5</td><td>−0.5, 0.5, 0.5, 1.5</td><td>0 1 1 1</td><td>0.354</td></tr>
      <tr><td><b>NAND</b></td><td>(−1, −1)</td><td>1.5</td><td>1.5, 0.5, 0.5, −0.5</td><td>1 1 1 0</td><td>0.354</td></tr>
      <tr><td><b>NOR</b></td><td>(−1, −1)</td><td>0.5</td><td>0.5, −0.5, −0.5, −1.5</td><td>1 0 0 0</td><td>0.354</td></tr>
      <tr><td><b>NOT</b> (1 input)</td><td>(−1)</td><td>0.5</td><td>x = 0: 0.5, x = 1: −0.5</td><td>1 0</td><td>0.5</td></tr></table>
    <div class="pickrow" style="justify-content:center">${squareSVG(GATES.AND, [[1, 1, -1.5, '#2e44b8']], 'AND: x1 + x2 − 1.5 = 0')}${squareSVG(GATES.OR, [[1, 1, -0.5, '#6d4bc2']], 'OR: x1 + x2 − 0.5 = 0')}</div>
    <div class="remember"><b>Three patterns to remember.</b> (1) <b>Negate</b> every weight and the bias → the opposite gate (AND ↔ NAND, OR ↔ NOR): the line stays, the sides swap. (2) <b>Same w, different b</b> → parallel lines (AND and OR). (3) Put the line <b>halfway</b> between the classes (b = −1.5, −0.5): the smallest distance (the <b>margin</b>) is as big as possible, so small noise in the inputs does not flip the answer. b = −2 would also give AND, but (1, 1) would sit exactly on the line (z = 0).</div>`,
    tb: `
    <p>Modern neuron (step activation) adhe gates-a compute pannum; ippo ovvoru design-um "1" corners-a oru pakkam vekkura oru <b>line</b>.</p>
    <table class="t"><tr><th>Gate</th><th>w</th><th>b</th><th>z at (0,0) (0,1) (1,0) (1,1)</th><th>y</th><th>chinna |z| / ‖w‖</th></tr>
      <tr><td><b>AND</b></td><td>(1, 1)</td><td>−1.5</td><td>−1.5, −0.5, −0.5, 0.5</td><td>0 0 0 1</td><td>0.354</td></tr>
      <tr><td><b>OR</b></td><td>(1, 1)</td><td>−0.5</td><td>−0.5, 0.5, 0.5, 1.5</td><td>0 1 1 1</td><td>0.354</td></tr>
      <tr><td><b>NAND</b></td><td>(−1, −1)</td><td>1.5</td><td>1.5, 0.5, 0.5, −0.5</td><td>1 1 1 0</td><td>0.354</td></tr>
      <tr><td><b>NOR</b></td><td>(−1, −1)</td><td>0.5</td><td>0.5, −0.5, −0.5, −1.5</td><td>1 0 0 0</td><td>0.354</td></tr>
      <tr><td><b>NOT</b> (1 input)</td><td>(−1)</td><td>0.5</td><td>x = 0: 0.5, x = 1: −0.5</td><td>1 0</td><td>0.5</td></tr></table>
    <div class="pickrow" style="justify-content:center">${squareSVG(GATES.AND, [[1, 1, -1.5, '#2e44b8']], 'AND: x1 + x2 − 1.5 = 0')}${squareSVG(GATES.OR, [[1, 1, -0.5, '#6d4bc2']], 'OR: x1 + x2 − 0.5 = 0')}</div>
    <div class="remember"><b>Nyaabagam vekka moonu patterns.</b> (1) Ella weights, bias-ayum <b>negate</b> pannunga → edhir gate (AND ↔ NAND, OR ↔ NOR): line same, sides maarum. (2) <b>Same w, vera b</b> → parallel lines (AND, OR). (3) Line-a classes-ku <b>naduvula</b> vecha (b = −1.5, −0.5) chinna distance (<b>margin</b>) mudinja alavu periyadhu, so inputs-la chinna noise answer-a maathaadhu. b = −2-um AND kudukkum, aana (1, 1) sariyaa line mela irukkum (z = 0).</div>`,
    help: { say: 'For each gate compute z at the four corners; the signs of z must match the truth table. Flipping all signs gives the complementary gate; changing only b slides the line.',
      steps: [['AND corners.', R`z = x_1 + x_2 - 1.5:\ -1.5,\ -0.5,\ -0.5,\ 0.5`], ['OR corners.', R`z = x_1 + x_2 - 0.5:\ -0.5,\ 0.5,\ 0.5,\ 1.5`], ['NAND = −(AND).', R`z = -x_1 - x_2 + 1.5:\ 1.5,\ 0.5,\ 0.5,\ -0.5`], ['Margin of AND.', R`\min |z| / \|\mathbf{w}\| = 0.5 / \sqrt{2} = 0.354`], ['b = −2 for AND: corner (1, 1) sits on the line.', R`z(1, 1) = 0 \Rightarrow \text{margin } 0`]],
      answer: 'AND (1, 1, −1.5), OR (1, 1, −0.5), NAND (−1, −1, 1.5), NOR (−1, −1, 0.5), NOT (−1, 0.5); margin 0.354 for the 2-input gates.',
      tg: { say: 'Ovvoru gate-kkum naalu corners-la z kandupidinga; z-oda signs truth table-oda match aaganum. Ella signs-ayum flip panna edhir gate; b mattum maathuna line nagarum.',
        steps: ['AND corners.', 'OR corners.', 'NAND = −(AND).', 'AND margin.', 'AND-ku b = −2: corner (1, 1) line mela.'],
        answer: 'AND (1, 1, −1.5), OR (1, 1, −0.5), NAND (−1, −1, 1.5), NOR (−1, −1, 0.5), NOT (−1, 0.5); 2-input gates-ku margin 0.354.' } },
    check: { q: 'With w = (1, 1), how do you change the AND neuron (b = −1.5) into an OR neuron?', opts: [['Change b to −0.5: the line slides parallel', 'b-a −0.5 aakkunga: line parallel-aa nagarum'], ['Change w to (−1, −1)', 'w-a (−1, −1) aakkunga'], ['It is impossible with one neuron', 'Oru neuron-la mudiyaadhu']], ans: 0,
      why: 'OR needs only (0, 0) on the 0 side. Raising b from −1.5 to −0.5 slides the same-direction line towards the origin so that (0, 1) and (1, 0) cross to the 1 side. Negating w gives NAND/NOR.', hint: 'Same w means same direction of the line; b moves it.',
      tg: { q: 'w = (1, 1)-oda AND neuron-a (b = −1.5) OR neuron-aa epdi maathuradhu?', why: 'OR-ku (0, 0) mattum 0 side-la venum. b-a −1.5-la irundhu −0.5-ku yetthuna, adhe direction line origin pakkam nagarum; (0, 1), (1, 0) 1 side-ku varum. w-a negate panna NAND/NOR.', hint: 'Same w = line-oda direction same; b adha nagattum.' } } },

  { k: 'Limits', t: 'Why one neuron cannot compute XOR', b: `
    <div class="pickrow" style="align-items:flex-start"><div>${squareSVG(GATES.XOR, [[1, 1, -1.5, '#2e44b8'], [1, 1, -0.5, '#6d4bc2'], [1, -1, 0, '#d97706']], 'XOR: the filled corners (0,1), (1,0) give 1. Every line tried leaves a corner on the wrong side.')}</div><div>
    <p><b>XOR</b> ("exclusive or") is 1 when exactly one input is 1: outputs 0, 1, 1, 0. The two "1" corners lie on one diagonal, the two "0" corners on the other. <b>No straight line</b> puts (0, 1) and (1, 0) on one side and (0, 0) and (1, 1) on the other: XOR is <b>not linearly separable</b>.</p>
    <p><b>Proof by algebra</b> (exam favourite): suppose some w1, w2, b worked. Then</p>
    <table class="t mini"><tr><th>row</th><th>needs</th><th>inequality</th></tr><tr><td>(0, 0) → 0</td><td>z &lt; 0</td><td>${T(R`b < 0`)}</td></tr><tr><td>(0, 1) → 1</td><td>z ≥ 0</td><td>${T(R`w_2 + b \ge 0`)}</td></tr><tr><td>(1, 0) → 1</td><td>z ≥ 0</td><td>${T(R`w_1 + b \ge 0`)}</td></tr><tr><td>(1, 1) → 0</td><td>z &lt; 0</td><td>${T(R`w_1 + w_2 + b < 0`)}</td></tr></table>
    <p>Add rows 2 and 3: ${T(R`w_1 + w_2 + 2b \ge 0`)}, so ${T(R`w_1 + w_2 + b \ge -b > 0`)} (because b &lt; 0). That contradicts row 4. <b>No weights exist.</b></p></div></div>
    <div class="remember"><b>The fix: use more than one neuron.</b> ${T(R`\text{XOR}(x_1, x_2) = \text{AND}\big(\text{OR}(x_1, x_2),\ \text{NAND}(x_1, x_2)\big)`)}. Two hidden neurons (OR, NAND) draw two lines; a third neuron (AND) keeps the strip between them. This is a <b>two-layer network</b>: how neurons are arranged is Topic 37 (network topology); how a neuron learns its weights is Topic 38 (perceptron); how multi-layer networks learn (backpropagation) is Unit V. Minsky and Papert's 1969 proof of this limit slowed neural-network research for over ten years.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>${squareSVG(GATES.XOR, [[1, 1, -1.5, '#2e44b8'], [1, 1, -0.5, '#6d4bc2'], [1, -1, 0, '#d97706']], 'XOR: fill aana corners (0,1), (1,0) 1 kudukkum. Try panna ovvoru line-um oru corner-a thappaana pakkam vidudhu.')}</div><div>
    <p><b>XOR</b> ("exclusive or") sariyaa oru input mattum 1-na 1: outputs 0, 1, 1, 0. Rendu "1" corners oru diagonal-la, rendu "0" corners innoru diagonal-la. (0, 1), (1, 0)-a oru pakkam, (0, 0), (1, 1)-a innoru pakkam vekka <b>endha straight line-um mudiyaadhu</b>: XOR <b>linearly separable illa</b>.</p>
    <p><b>Algebra proof</b> (exam favourite): edho w1, w2, b work aagudhu nu vechukkonga. Appo</p>
    <table class="t mini"><tr><th>row</th><th>venum</th><th>inequality</th></tr><tr><td>(0, 0) → 0</td><td>z &lt; 0</td><td>${T(R`b < 0`)}</td></tr><tr><td>(0, 1) → 1</td><td>z ≥ 0</td><td>${T(R`w_2 + b \ge 0`)}</td></tr><tr><td>(1, 0) → 1</td><td>z ≥ 0</td><td>${T(R`w_1 + b \ge 0`)}</td></tr><tr><td>(1, 1) → 0</td><td>z &lt; 0</td><td>${T(R`w_1 + w_2 + b < 0`)}</td></tr></table>
    <p>Rows 2, 3-a add pannunga: ${T(R`w_1 + w_2 + 2b \ge 0`)}, so ${T(R`w_1 + w_2 + b \ge -b > 0`)} (b &lt; 0 aanadhaala). Idhu row 4-oda mothudhu. <b>Appadi weights illave illa.</b></p></div></div>
    <div class="remember"><b>Theervu: oru neuron-ku mela use pannunga.</b> ${T(R`\text{XOR}(x_1, x_2) = \text{AND}\big(\text{OR}(x_1, x_2),\ \text{NAND}(x_1, x_2)\big)`)}. Rendu hidden neurons (OR, NAND) rendu lines varaiyum; moonaavadhu neuron (AND) naduvula irukura strip-a vechukkum. Idhu <b>two-layer network</b>: neurons epdi arrange aagudhu = Topic 37 (network topology); neuron weights-a epdi kathukkudhu = Topic 38 (perceptron); multi-layer networks epdi kathukkudhu (backpropagation) = Unit V. Minsky, Papert 1969-la indha limit-a prove pannadhu neural-network research-a pathu varushathukku mela slow pannuchu.</div>`,
    derive: { title: 'No line separates XOR: proof by contradiction', steps: [
      ['Assume one neuron computes XOR with weights w1, w2 and bias b (step activation).', R`y = 1 \iff w_1x_1 + w_2x_2 + b \ge 0`],
      ['Row (0, 0) must give 0.', R`b < 0`],
      ['Rows (0, 1) and (1, 0) must give 1.', R`w_2 + b \ge 0,\quad w_1 + b \ge 0`],
      ['Add these two.', R`w_1 + w_2 + 2b \ge 0 \;\Rightarrow\; w_1 + w_2 + b \ge -b`],
      ['Since b < 0, −b > 0.', R`w_1 + w_2 + b > 0`],
      ['But row (1, 1) must give 0: contradiction.', R`w_1 + w_2 + b < 0 \ \text{ and } \ > 0 \;\Rightarrow\; \text{impossible}`]],
      tg: { title: 'XOR-a endha line-um pirikkaadhu: contradiction proof', steps: [
        'Weights w1, w2, bias b (step activation) vechu oru neuron XOR compute pannudhu nu assume pannunga.',
        'Row (0, 0) 0 kudukkanum.',
        'Rows (0, 1), (1, 0) 1 kudukkanum.',
        'Indha rendaiyum add pannunga.',
        'b < 0, so −b > 0.',
        'Aana row (1, 1) 0 kudukkanum: contradiction.'] } },
    help: { say: 'The XOR "1" corners sit on one diagonal and the "0" corners on the other, so any straight line leaves at least one corner on the wrong side. Two hidden neurons fix it.',
      words: [['Linearly separable', L2s('one straight line (plane) can split the classes', 'oru straight line (plane) classes-a pirikkum')], ['Hidden neuron', L2s('a neuron between the inputs and the output neuron', 'inputs-kkum output neuron-kkum naduvula irukura neuron')]],
      steps: [['Hidden neuron 1 = OR (w = (1, 1), b = −0.5).', R`h_1 = 0, 1, 1, 1`], ['Hidden neuron 2 = NAND (w = (−1, −1), b = 1.5).', R`h_2 = 1, 1, 1, 0`], ['Output neuron = AND of h1, h2 (w = (1, 1), b = −1.5).', R`z = h_1 + h_2 - 1.5 = -0.5,\ 0.5,\ 0.5,\ -0.5`], ['Output.', R`y = 0, 1, 1, 0 = \text{XOR}`]],
      answer: 'XOR is not linearly separable, so one neuron fails; OR + NAND feeding an AND neuron computes it.',
      tg: { say: 'XOR "1" corners oru diagonal-la, "0" corners innoru diagonal-la; so endha straight line-um kammiyaa oru corner-a thappaana pakkam vidum. Rendu hidden neurons idha sari pannum.',
        steps: ['Hidden neuron 1 = OR (w = (1, 1), b = −0.5).', 'Hidden neuron 2 = NAND (w = (−1, −1), b = 1.5).', 'Output neuron = h1, h2-oda AND (w = (1, 1), b = −1.5).', 'Output.'],
        answer: 'XOR linearly separable illa, so oru neuron fail; OR + NAND, AND neuron-ku feed panna XOR varum.' } },
    check: { q: 'Which of these can a single neuron with a step activation NOT compute?', opts: ['XOR', 'NAND', ['3-input majority', '3-input majority']], ans: 0,
      why: 'NAND (w = (−1, −1), b = 1.5) and majority (w = (1, 1, 1), b = −2) are linearly separable. XOR is not: its classes lie on crossing diagonals.', hint: 'Which truth table has its 1s on one diagonal of the square?',
      tg: { q: 'Step activation-oda oru neuron idhula edha compute panna MUDIYAADHU?', why: 'NAND (w = (−1, −1), b = 1.5), majority (w = (1, 1, 1), b = −2) linearly separable. XOR illa: adhoda classes kurukku diagonals-la.', hint: 'Endha truth table-oda 1s square-oda oru diagonal-la irukku?' } } },

  { k: 'Preview · Topic 36', t: 'Other activation functions (next topic)', b: `
    <p>The step is not the only choice for f. The next topic studies these in detail; here is a first look at their values for three net inputs:</p>
    <table class="t"><tr><th>Activation</th><th>Formula</th><th>z = −0.5</th><th>z = 0</th><th>z = 0.3</th><th>Output range</th></tr>
      <tr><td>Step (binary)</td><td>${T(R`1 \text{ if } z \ge 0 \text{ else } 0`)}</td><td>0</td><td>1</td><td>1</td><td>{0, 1}</td></tr>
      <tr><td>Sign (bipolar)</td><td>${T(R`+1 \text{ if } z \ge 0 \text{ else } -1`)}</td><td>−1</td><td>+1</td><td>+1</td><td>{−1, +1}</td></tr>
      <tr><td>Linear (identity)</td><td>${T(R`z`)}</td><td>−0.5</td><td>0</td><td>0.3</td><td>all real numbers</td></tr>
      <tr><td>Sigmoid</td><td>${T(R`\frac{1}{1 + e^{-z}}`)}</td><td>0.3775</td><td>0.5</td><td>0.5744</td><td>(0, 1)</td></tr>
      <tr><td>tanh</td><td>${T(R`\frac{e^{z} - e^{-z}}{e^{z} + e^{-z}}`)}</td><td>−0.4621</td><td>0</td><td>0.2913</td><td>(−1, 1)</td></tr>
      <tr><td>ReLU</td><td>${T(R`\max(0, z)`)}</td><td>0</td><td>0</td><td>0.3</td><td>[0, ∞)</td></tr></table>
    <div class="remember"><b>Why change the step?</b> The step jumps from 0 to 1, so it has no useful slope: a tiny change of a weight either changes nothing or flips the answer. Smooth functions like the sigmoid change gradually, so we can use derivatives (Topic 5, the chain rule) to train many layers. The sigmoid also reads as a probability: 0.3775 = "37.75% sure it is a 1".</div>`,
    tb: `
    <p>f-ku step mattum choice illa. Adutha topic idhellam vivaramaa paarkkum; moonu net inputs-ku avanga values-oda mudhal paarvai:</p>
    <table class="t"><tr><th>Activation</th><th>Formula</th><th>z = −0.5</th><th>z = 0</th><th>z = 0.3</th><th>Output range</th></tr>
      <tr><td>Step (binary)</td><td>${T(R`1 \text{ if } z \ge 0 \text{ else } 0`)}</td><td>0</td><td>1</td><td>1</td><td>{0, 1}</td></tr>
      <tr><td>Sign (bipolar)</td><td>${T(R`+1 \text{ if } z \ge 0 \text{ else } -1`)}</td><td>−1</td><td>+1</td><td>+1</td><td>{−1, +1}</td></tr>
      <tr><td>Linear (identity)</td><td>${T(R`z`)}</td><td>−0.5</td><td>0</td><td>0.3</td><td>ella real numbers</td></tr>
      <tr><td>Sigmoid</td><td>${T(R`\frac{1}{1 + e^{-z}}`)}</td><td>0.3775</td><td>0.5</td><td>0.5744</td><td>(0, 1)</td></tr>
      <tr><td>tanh</td><td>${T(R`\frac{e^{z} - e^{-z}}{e^{z} + e^{-z}}`)}</td><td>−0.4621</td><td>0</td><td>0.2913</td><td>(−1, 1)</td></tr>
      <tr><td>ReLU</td><td>${T(R`\max(0, z)`)}</td><td>0</td><td>0</td><td>0.3</td><td>[0, ∞)</td></tr></table>
    <div class="remember"><b>Step-a yen maathanum?</b> Step 0-la irundhu 1-ku jump pannum, so useful slope illa: weight-la chinna maatram onnum maathaadhu illa answer-a flip pannum. Sigmoid maadhiri smooth functions mella maarum, so derivatives (Topic 5, chain rule) vechu pala layers-a train pannalaam. Sigmoid-a probability-aa-um padikkalaam: 0.3775 = "1-nu 37.75% nambikkai".</div>`,
    help: { say: 'The activation decides the shape of the output. Step and sign give hard yes/no answers; sigmoid and tanh give smooth values; ReLU passes positive z and blocks negative z.',
      formula: [[R`\sigma(z) = \frac{1}{1 + e^{-z}}`, L2s('sigmoid', 'sigmoid')], [R`\text{ReLU}(z) = \max(0, z)`, L2s('rectified linear unit', 'rectified linear unit')]],
      steps: [['Sigmoid at z = −0.5.', R`\frac{1}{1 + e^{0.5}} = \frac{1}{1 + 1.6487} = 0.3775`], ['Sigmoid at z = 0.', R`\frac{1}{1 + 1} = 0.5`], ['tanh at z = 0.3.', R`\tanh 0.3 = 0.2913`], ['ReLU at z = −0.5 and 0.3.', R`\max(0, -0.5) = 0,\quad \max(0, 0.3) = 0.3`]],
      answer: 'At z = −0.5: step 0, sign −1, sigmoid 0.3775, tanh −0.4621, ReLU 0.',
      tg: { say: 'Activation output-oda shape-a decide pannum. Step, sign hard yes/no; sigmoid, tanh smooth values; ReLU positive z-a anuppum, negative z-a thadukkum.',
        steps: ['z = −0.5-la sigmoid.', 'z = 0-la sigmoid.', 'z = 0.3-la tanh.', 'z = −0.5, 0.3-la ReLU.'],
        answer: 'z = −0.5-la: step 0, sign −1, sigmoid 0.3775, tanh −0.4621, ReLU 0.' } },
    check: { q: 'Which activation gives a smooth output between 0 and 1 that can be read as a probability?', opts: [['Sigmoid', 'Sigmoid'], ['Sign', 'Sign'], ['ReLU', 'ReLU']], ans: 0,
      why: 'σ(z) = 1/(1 + e^(−z)) is smooth and always between 0 and 1. Sign gives only −1 or +1; ReLU can be any number ≥ 0.', hint: 'Look at the "Output range" column.',
      tg: { q: '0-kkum 1-kkum naduvula smooth-aa, probability-aa padikka mudiyura output kudukkura activation edhu?', why: 'σ(z) = 1/(1 + e^(−z)) smooth, eppovum 0-kkum 1-kkum naduvula. Sign −1 illa +1 mattum; ReLU ≥ 0 endha number-um.', hint: '"Output range" column-a paarunga.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Forget the bias: z = w · x</td><td>Cricket (1, 0, 1): you get 3 → "go", correct is −2 → "stay"</td><td>Always finish with <b>+ b</b></td></tr>
    <tr><td><code>z &gt; 0</code> instead of <code>z &gt;= 0</code></td><td>Rows with z exactly 0 flip: cricket (0, 1, 1) becomes "stay"</td><td>Use the rule of the question; this course uses <b>z ≥ 0 → 1</b></td></tr>
    <tr><td>b = +θ</td><td>"Fire when sum ≥ 5" written as b = +5: fires for everything</td><td><b>b = −θ</b></td></tr>
    <tr><td><code>w * x</code> on two Python lists</td><td><b>TypeError: can't multiply sequence by non-int of type 'list'</b></td><td>Loop / <code>zip</code>, or use numpy arrays: <code>np.dot(w, x)</code></td></tr>
    <tr><td><code>np.dot</code> with the wrong lengths</td><td><b>ValueError: shapes (3,) and (2,) not aligned</b></td><td>One weight for every input: <code>len(w) == len(x)</code></td></tr>
    <tr><td>Printing <code>z &gt;= 0</code> from numpy</td><td>Prints <code>[False False False True]</code>, not 0/1</td><td><code>(z &gt;= 0).astype(int)</code></td></tr>
    <tr><td>MP neuron: choose θ = the largest "0" sum</td><td>That row fires too (sum ≥ θ): AND with θ = 1 is OR</td><td>θ must be <b>above</b> every "0" sum, at most the smallest "1" sum</td></tr>
    <tr><td>Trying weights for XOR "harder"</td><td>No single neuron can do it (proof on slide 12)</td><td>Use two layers: OR, NAND → AND</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Bias marandhudradhu: z = w · x</td><td>Cricket (1, 0, 1): 3 → "po" varum, correct −2 → "veetla"</td><td>Eppovum <b>+ b</b>-oda mudinga</td></tr>
    <tr><td><code>z &gt;= 0</code>-ku badhila <code>z &gt; 0</code></td><td>Sariyaa z = 0 rows flip aagum: cricket (0, 1, 1) "veetla" aagidum</td><td>Question-oda rule use pannunga; indha course <b>z ≥ 0 → 1</b></td></tr>
    <tr><td>b = +θ</td><td>"sum ≥ 5-na fire" b = +5-aa ezhudhuna: ellathukkum fire</td><td><b>b = −θ</b></td></tr>
    <tr><td>Rendu Python lists-la <code>w * x</code></td><td><b>TypeError: can't multiply sequence by non-int of type 'list'</b></td><td>Loop / <code>zip</code>, illa numpy arrays: <code>np.dot(w, x)</code></td></tr>
    <tr><td>Thappaana lengths-oda <code>np.dot</code></td><td><b>ValueError: shapes (3,) and (2,) not aligned</b></td><td>Ovvoru input-kkum oru weight: <code>len(w) == len(x)</code></td></tr>
    <tr><td>Numpy-la <code>z &gt;= 0</code>-a print panradhu</td><td><code>[False False False True]</code> print aagum, 0/1 illa</td><td><code>(z &gt;= 0).astype(int)</code></td></tr>
    <tr><td>MP neuron: θ = periya "0" sum</td><td>Andha row-um fire aagum (sum ≥ θ): θ = 1-oda AND = OR</td><td>θ ovvoru "0" sum-kkum <b>mela</b>, chinna "1" sum-a vida adhigam illaama</td></tr>
    <tr><td>XOR-ku "innum kashtapattu" weights try panradhu</td><td>Endha oru neuron-um panna mudiyaadhu (slide 12 proof)</td><td>Rendu layers: OR, NAND → AND</td></tr></table>`,
    help: { say: 'Most neuron mistakes are a missing or wrongly signed bias, the wrong comparison at z = 0, or Python lists used as if they were vectors.',
      steps: [['Cricket (1, 0, 1) without the bias.', R`2 + 0 + 1 = 3 \ (\text{wrong "go"})`], ['With the bias.', R`3 - 5 = -2 \Rightarrow y = 0`], ['Strict > at z = 0 (cricket (0, 1, 1)).', R`0 > 0 \text{ is false} \Rightarrow y = 0 \ (\text{should be } 1)`], ['b = +5 instead of −5 at x = (0, 0, 0).', R`z = 5 \ge 0 \Rightarrow \text{fires with no reason}`]],
      answer: 'Add b = −θ, use ≥ at 0, and use numpy (or a loop) for the dot product.',
      tg: { say: 'Perumbaalum neuron mistakes: bias illaama illa thappaana sign, z = 0-la thappaana comparison, illa Python lists-a vectors maadhiri use panradhu.',
        steps: ['Bias illaama cricket (1, 0, 1).', 'Bias-oda.', 'z = 0-la strict > (cricket (0, 1, 1)).', 'x = (0, 0, 0)-la −5-ku badhila b = +5.'],
        answer: 'b = −θ add pannunga, 0-la ≥ use pannunga, dot product-ku numpy (illa loop).' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace neuron(x, w, b), line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>neuron([1, 1, 0], [2, 4, 1], -5)</code>: Arun\'s Sunday with clear sky, money and no friends. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the neuron with the products filled in as the loop goes. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '<code>neuron([1, 1, 0], [2, 4, 1], -5)</code> run pannrom: clear sky, kaasu irukku, friends illaadha Arun-oda Sunday. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> loop pogum bodhu products fill aagura neuron. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function starts z at the bias, adds one product per loop round, and returns 1 because the final z is not negative.',
      symbols: [['<code>x</code>', L2s('the inputs (a list)', 'inputs (list)'), '[1, 1, 0]'], ['<code>w</code>', L2s('the weights (a list)', 'weights (list)'), '[2, 4, 1]'], ['<code>b</code>', L2s('the bias', 'bias'), '−5'], ['<code>i</code>', L2s('position of the input handled now', 'ippo handle panra input-oda position'), '0, 1, 2'], ['<code>z</code>', L2s('the running net input', 'odikittirukura net input'), '−5 → −3 → 1 → 1']],
      steps: [['z = b.', R`z = -5`], ['i = 0: add 2 × 1.', R`z = -5 + 2 = -3`], ['i = 1: add 4 × 1.', R`z = -3 + 4 = 1`], ['i = 2: add 1 × 0.', R`z = 1 + 0 = 1`], ['z ≥ 0, return 1.', R`1 \ge 0 \Rightarrow 1`]],
      answer: 'neuron([1, 1, 0], [2, 4, 1], −5) prints 1.',
      tg: { say: 'Function z-a bias-la start pannum, ovvoru loop round-um oru product add pannum, final z negative illa, so 1 return pannum.',
        steps: ['z = b.', 'i = 0: 2 × 1 add.', 'i = 1: 4 × 1 add.', 'i = 2: 1 × 0 add.', 'z ≥ 0, 1 return.'],
        answer: 'neuron([1, 1, 0], [2, 4, 1], −5) 1 print pannum.' } } },
];

/* ---------- Maths lab ---------- */
const MARGIN = 0.2;
/* everything the decision-line plot needs for weights (w1, w2), bias b and a target */
const scene = (w1, w2, b, tgt) => {
  const n = norm([w1, w2]);
  const rows = ROWS2.map((x, i) => { const z = net(x, [w1, w2], b), y = step(z), t = tgt[i], d = n > 1e-9 ? z / n : null;
    const zone = y !== t ? 'bad' : (d === null || Math.abs(d) >= MARGIN - 1e-9) ? 'ok' : 'mid'; return { x, z, y, t, d, zone }; });
  const col = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
  const points = rows.map(r => ({ x: r.x[0], y: r.x[1], r: 9, color: col[r.zone], label: `(${r.x.join(',')}) t=${r.t}`, left: r.x[0] === 1 }));
  let fns = [], vlines = [], segs = [];
  if (Math.abs(w2) > 1e-9){
    fns = [{ f: x => -(w1 * x + b) / w2, color: '#2e44b8', width: 3 }, { f: x => -(w1 * x + b - MARGIN * n) / w2, color: '#d97706', width: 1.5, dash: true }, { f: x => -(w1 * x + b + MARGIN * n) / w2, color: '#d97706', width: 1.5, dash: true }];
  } else if (Math.abs(w1) > 1e-9){
    const xv = -b / w1; vlines = [{ x: xv, color: '#2e44b8', label: 'z = 0' }, { x: xv + MARGIN * Math.sign(w1), color: '#d97706' }, { x: xv - MARGIN * Math.sign(w1), color: '#d97706' }];
  }
  if (n > 1e-9){ // weight arrow from the foot of the perpendicular from (0.5, 0.5)
    const c = (w1 * 0.5 + w2 * 0.5 + b) / (n * n), px = 0.5 - c * w1, py = 0.5 - c * w2, ux = w1 / n * 0.45, uy = w2 / n * 0.45;
    if (Math.abs(px) < 3 && Math.abs(py) < 3) segs = [{ x1: px, y1: py, x2: px + ux, y2: py + uy, color: '#6d4bc2', width: 3 }, { x1: px + ux, y1: py + uy, x2: px + ux * 0.8 - uy * 0.15, y2: py + uy * 0.8 + ux * 0.15, color: '#6d4bc2', width: 3 }, { x1: px + ux, y1: py + uy, x2: px + ux * 0.8 + uy * 0.15, y2: py + uy * 0.8 - ux * 0.15, color: '#6d4bc2', width: 3 }];
  }
  return { rows, n, opts: { fns, vlines, segs, points, texts: n > 1e-9 && segs.length ? [{ x: segs[0].x2 + 0.05, y: segs[0].y2 + 0.05, t: 'w', color: '#6d4bc2' }] : [] } };
};
const zoneIcon = z => ({ ok: '✅', mid: '⚠', bad: '❌' })[z];
const GATES3 = {
  Majority: ROWS3.map(x => (sum(x) >= 2 ? 1 : 0)),
  Unanimous: ROWS3.map(x => (sum(x) === 3 ? 1 : 0)),
  'Any one': ROWS3.map(x => (sum(x) >= 1 ? 1 : 0)),
  'Chair + one': ROWS3.map(x => (x[0] && (x[1] || x[2]) ? 1 : 0)),
};
const GATES_MP = { AND: GATES.AND, OR: GATES.OR, NAND: GATES.NAND, NOR: GATES.NOR, NOT: [1, 0], 'x1 AND NOT x2': [0, 0, 1, 0], XOR: GATES.XOR };
const goCount = th => CRICKET.filter(r => r.z - CB >= th - 1e-9).length;   // r.z − CB = weighted sum without bias
const zoneTh = th => th <= 0 ? 'bad' : th <= 3 ? 'mid' : th <= 6 ? 'ok' : th <= 7 ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'Move the decision line: AND, OR, NAND, NOR, XOR', tag: 'Step 1 · geometry',
    intro: { word: 'Decision line (boundary)', plain: 'The neuron splits the x1–x2 plane into two halves with a straight line. Corners on the side the weight arrow points to get y = 1, the others y = 0. A good line has every corner on its correct side and not too close to the line.',
      maths: `Line ${T(R`w_1x_1 + w_2x_2 + b = 0`)}; ${T(R`\mathbf{w} \perp`)} line; signed distance ${T(R`d = z / \|\mathbf{w}\|`)}. A corner is safe when it is on the correct side with ${T(R`|d| \ge 0.2`)}.`,
      ml: 'Training a perceptron (Topic 38) is exactly moving this line until every training point is on its correct side. A big distance (margin) makes the classifier robust to noise; this idea grows into support vector machines.',
      eg: 'AND: w = (1, 1), b = −1.5, every corner 0.354 from the line. Change only b to −0.5 and the line slides to OR.',
      tg: { plain: 'Neuron x1–x2 plane-a oru straight line-aal rendu paadhi-aa pirikkum. Weight arrow kaattura pakkam irukura corners-ku y = 1, matha corners-ku y = 0. Nalla line-la ovvoru corner-um sariyaana pakkam, line-ku romba pakkathula illaama irukkum.',
        maths: `Line ${T(R`w_1x_1 + w_2x_2 + b = 0`)}; ${T(R`\mathbf{w} \perp`)} line; signed distance ${T(R`d = z / \|\mathbf{w}\|`)}. Corner sariyaana pakkam ${T(R`|d| \ge 0.2`)}-oda irundhaa safe.`,
        ml: 'Perceptron train panradhu (Topic 38) sariyaa idhu dhaan: ovvoru training point-um sariyaana pakkam varum varaikkum indha line-a nagatthuradhu. Periya distance (margin) noise-ku robust; indha idea support vector machines-aa valarum.',
        eg: 'AND: w = (1, 1), b = −1.5, ovvoru corner-um line-la irundhu 0.354. b-a mattum −0.5 aakkuna line OR-ku nagarum.' } },
    say: 'Pick a gate (the target). Move <b>w1</b>, <b>w2</b> and <b>b</b>. The blue line is z = 0, the dashed lines are the 0.2 margin, the purple arrow is w. Corners turn green (correct and safe), amber (correct but inside the margin) or red (wrong side). Then take the tour.',
    say_tg: 'Oru gate (target) choose pannunga. <b>w1</b>, <b>w2</b>, <b>b</b>-a nagatthunga. Blue line = z = 0, dashed lines = 0.2 margin, purple arrow = w. Corners green (correct, safe), amber (correct aana margin-kulla), red (thappaana pakkam) aagum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="chips">${Object.keys(GATES).map(g => `<button data-g="${g}">${g}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('correct side, distance ≥ 0.2', 'sariyaana pakkam, distance ≥ 0.2')}</span><span class="z-mid">⚠ ${L2('correct side but closer than 0.2 (borderline)', 'sariyaana pakkam aana 0.2-ku pakkathula (borderline)')}</span><span class="z-bad">❌ ${L2('wrong side of the line', 'line-oda thappaana pakkam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('The four corners (impact table)', 'Naalu corners (impact table)')}</div><div class="imp"></div>`;
      let g = 'AND', w1 = 1, w2 = 1, b = -1.5;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 1.75], y: [-0.5, 1.75], xlabel: 'x1', ylabel: 'x2' });
      const go = () => {
        el.querySelectorAll('.chips button').forEach(bt => bt.classList.toggle('on', bt.dataset.g === g));
        const S = scene(w1, w2, b, GATES[g]); pl.draw(S.opts);
        const bad = S.rows.filter(r => r.zone === 'bad').length, mid = S.rows.filter(r => r.zone === 'mid').length;
        const z = bad ? 'bad' : mid ? 'mid' : 'ok', md = S.rows.filter(r => r.d !== null).map(r => Math.abs(r.d));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>This neuron computes ${g}.</b> Every corner is on its correct side; the closest is ${md.length ? f3(Math.min(...md)) : '—'} from the line.`, `✅ <b>Indha neuron ${g} compute pannudhu.</b> Ovvoru corner-um sariyaana pakkam; pakkathula irukuradhu line-la irundhu ${md.length ? f3(Math.min(...md)) : '—'}.`)
          : z === 'mid' ? L2(`⚠ <b>All four outputs are right</b>, but ${mid} corner${mid > 1 ? 's sit' : ' sits'} closer than 0.2 to the line. A little noise in the inputs could flip ${mid > 1 ? 'them' : 'it'}. Move the line towards the middle.`, `⚠ <b>Naalu outputs-um sari</b>, aana ${mid} corner line-ku 0.2-ku pakkathula. Inputs-la konjam noise vandhaa flip aagalaam. Line-a naduvukku nagatthunga.`)
          : g === 'XOR' ? L2(`❌ <b>${bad} corner${bad > 1 ? 's are' : ' is'} on the wrong side.</b> For XOR this never reaches 0: no straight line separates the diagonals (slide 12).`, `❌ <b>${bad} corner thappaana pakkam.</b> XOR-ku idhu 0 aagave aagaadhu: endha straight line-um diagonals-a pirikkaadhu (slide 12).`)
          : L2(`❌ <b>${bad} corner${bad > 1 ? 's are' : ' is'} on the wrong side</b>: this is not ${g} yet.`, `❌ <b>${bad} corner thappaana pakkam</b>: idhu innum ${g} illa.`)}</div>`;
        const ix1 = Math.abs(w1) > 1e-9 ? num(-b / w1) : '—', ix2 = Math.abs(w2) > 1e-9 ? num(-b / w2) : '—';
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">z = ${num(w1)}x1 ${w2 < 0 ? '−' : '+'} ${num(Math.abs(w2))}x2 ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}</div>${tex(`\\|\\mathbf{w}\\| = \\sqrt{${num(w1)}^2 + ${num(w2)}^2} = ${f3(S.n)}`)}<p class="stepinfo">${L2(`Intercepts: x1 = ${ix1}, x2 = ${ix2}. Distance of the origin: |b| / ‖w‖ = ${S.n > 1e-9 ? f3(Math.abs(b) / S.n) : '—'}.`, `Intercepts: x1 = ${ix1}, x2 = ${ix2}. Origin-oda distance: |b| / ‖w‖ = ${S.n > 1e-9 ? f3(Math.abs(b) / S.n) : '—'}.`)}${S.n <= 1e-9 ? '<br>' + L2('w = (0, 0): there is no line; every corner gets the same output.', 'w = (0, 0): line illa; ovvoru corner-kkum ore output.') : ''}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>(x1, x2)</th><th>z = w·x + b</th><th>y</th><th>${L2('target', 'target')}</th><th>d = z / ‖w‖</th><th>zone</th></tr>${S.rows.map(r => `<tr class="${r.zone === 'ok' ? '' : 'cur'}"><td>(${r.x.join(', ')})</td><td>${num(w1)}·${r.x[0]} + ${num(w2)}·${r.x[1]} + (${num(b)}) = ${num(r.z)}</td><td>${r.y}</td><td>${r.t}</td><td>${r.d === null ? '—' : f3(r.d)}</td><td>${zoneIcon(r.zone)}</td></tr>`).join('')}</table>`;
      };
      const s1 = MK.slider(el.querySelector('.sl'), { label: 'w1', min: -2, max: 2, step: 0.1, value: w1, onInput: v => { w1 = v; go(); } });
      const s2 = MK.slider(el.querySelector('.sl'), { label: 'w2', min: -2, max: 2, step: 0.1, value: w2, onInput: v => { w2 = v; go(); } });
      const s3 = MK.slider(el.querySelector('.sl'), { label: 'b', min: -3, max: 3, step: 0.1, value: b, onInput: v => { b = v; go(); } });
      el.querySelectorAll('.chips button').forEach(bt => bt.onclick = () => { if (GATES[bt.dataset.g]){ g = bt.dataset.g; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · AND.</b> w = (1, 1), b = −1.5. Only (1, 1) is above the line x1 + x2 = 1.5.', '<b>1 · AND.</b> w = (1, 1), b = −1.5. (1, 1) mattum line x1 + x2 = 1.5-ku mela.'), tex: R`z = x_1 + x_2 - 1.5:\ -1.5,\ -0.5,\ -0.5,\ 0.5`, draw: scene(1, 1, -1.5, GATES.AND).opts },
        { t: L2('<b>2 · The weight arrow.</b> w = (1, 1) is perpendicular to the line and points to the y = 1 side. Every corner is 0.354 away: a comfortable margin.', '<b>2 · Weight arrow.</b> w = (1, 1) line-ku perpendicular, y = 1 pakkam kaattum. Ovvoru corner-um 0.354 dhooram: nalla margin.'), tex: R`d = \frac{\pm 0.5}{\sqrt{2}} = \pm 0.354`, draw: scene(1, 1, -1.5, GATES.AND).opts },
        { t: L2('<b>3 · OR.</b> Keep w, raise b to −0.5. The line slides parallel towards the origin; now only (0, 0) is below it.', '<b>3 · OR.</b> w same, b-a −0.5-ku yetthunga. Line parallel-aa origin pakkam nagarum; ippo (0, 0) mattum keezha.'), tex: R`z = x_1 + x_2 - 0.5:\ -0.5,\ 0.5,\ 0.5,\ 1.5`, draw: scene(1, 1, -0.5, GATES.OR).opts },
        { t: L2('<b>4 · NAND.</b> Negate everything: w = (−1, −1), b = 1.5. Same line as AND, the arrow turns round, the sides swap.', '<b>4 · NAND.</b> Ellathaiyum negate: w = (−1, −1), b = 1.5. AND-oda adhe line, arrow thirumbum, sides maarum.'), tex: R`z = -x_1 - x_2 + 1.5:\ 1.5,\ 0.5,\ 0.5,\ -0.5`, draw: scene(-1, -1, 1.5, GATES.NAND).opts },
        { t: L2('<b>5 · XOR.</b> The OR line gets three corners right, but (1, 1) is on the wrong side. Any other line also fails somewhere: one neuron cannot do XOR.', '<b>5 · XOR.</b> OR line moonu corners sari, aana (1, 1) thappaana pakkam. Vera endha line-um edho oru idathula fail: oru neuron XOR panna mudiyaadhu.'), tex: R`w_1 + b \ge 0,\ w_2 + b \ge 0,\ b < 0 \Rightarrow w_1 + w_2 + b > 0`, draw: scene(1, 1, -0.5, GATES.XOR).opts },
      ], { title: L2('How the line works on this graph', 'Indha graph-la line epdi work aagudhu'), onEnd: go });
      void s1; void s2; void s3;
    } },

  { t: 'McCulloch–Pitts gate designer', tag: 'Step 2 · design by hand',
    intro: { word: 'Designing an MP neuron', plain: 'Choose for each input whether it helps (excitatory, +1), blocks (inhibitory, −1) or is not used (0), then choose the threshold θ. The tool checks every row of the truth table.',
      maths: `${T(R`y = 1 \iff \sum_i w_i x_i \ge \theta`)}, ${T(R`w_i \in \{+1, -1, 0\}`)}. A design works when ${T(R`\max_{y=0} \text{sum} < \theta \le \min_{y=1} \text{sum}`)}.`,
      ml: 'This is how McCulloch and Pitts built logic from neurons in 1943. Since NAND alone can build every logic circuit, networks of MP neurons can compute any Boolean function, but only when we design them by hand.',
      eg: 'AND: +1, +1, θ = 2. OR: +1, +1, θ = 1. NOT: −1, θ = 0. NAND: −1, −1, θ = −1. x1 AND NOT x2: +1, −1, θ = 1.',
      tg: { plain: 'Ovvoru input-kkum adhu help pannudhaa (excitatory, +1), thadukkudhaa (inhibitory, −1), use illaiyaa (0) nu choose panni, appuram threshold θ choose pannunga. Tool truth table-oda ovvoru row-ayum check pannum.',
        maths: `${T(R`y = 1 \iff \sum_i w_i x_i \ge \theta`)}, ${T(R`w_i \in \{+1, -1, 0\}`)}. ${T(R`\max_{y=0} \text{sum} < \theta \le \min_{y=1} \text{sum}`)}-na design work aagum.`,
        ml: '1943-la McCulloch, Pitts neurons-la irundhu logic idhu maadhiri dhaan kattinaanga. NAND mattume ella logic circuits-ayum kattum, so MP neurons network endha Boolean function-ayum compute pannum, aana kaila design panna mattum.',
        eg: 'AND: +1, +1, θ = 2. OR: +1, +1, θ = 1. NOT: −1, θ = 0. NAND: −1, −1, θ = −1. x1 AND NOT x2: +1, −1, θ = 1.' } },
    say: 'Pick the gate you want. Click <b>+1</b>, <b>−1</b> or <b>0</b> for each input and move <b>θ</b>. The table shows every row, its sum, the output and ✓/✗. The impact table shows, for your weights, which thresholds would work.',
    say_tg: 'Venum-ngira gate choose pannunga. Ovvoru input-kkum <b>+1</b>, <b>−1</b> illa <b>0</b> click panni <b>θ</b>-a nagatthunga. Table ovvoru row, adhoda sum, output, ✓/✗ kaattum. Unga weights-ku endha thresholds work aagum nu impact table kaattum.',
    widget(el){
      el.innerHTML = `<div class="chips gsel">${Object.keys(GATES_MP).map(g => `<button data-g="${g}">${g}</button>`).join('')}</div><div class="mlgrid"><div><div class="wsel">${[0, 1].map(i => `<div class="chips wchips" data-row="${i}"><b style="align-self:center">x${i + 1}:</b>${[1, -1, 0].map(v => `<button data-i="${i}" data-v="${v}">${v > 0 ? '+1 ' + L2('excitatory', 'excitatory') : v < 0 ? '−1 ' + L2('inhibitory', 'inhibitory') : '0 ' + L2('not used', 'use illa')}</button>`).join('')}</div>`).join('')}</div><div class="sl"></div><div class="mlwork"></div></div><div><div class="zv"></div><div class="zlegend"><span class="z-ok">✅ ${L2('every row correct', 'ella rows-um sari')}</span><span class="z-mid">⚠ ${L2('one row wrong: almost', 'oru row thappu: kittatthatta')}</span><span class="z-bad">❌ ${L2('two or more rows wrong', 'rendu illa adhukku mela rows thappu')}</span></div></div></div><div class="outlab">${L2('Which thresholds work for these weights? (impact table)', 'Indha weights-ku endha thresholds work aagum? (impact table)')}</div><div class="imp"></div>`;
      let g = 'AND', wt = [1, 1], th = 2;
      const rowsOf = gg => gg === 'NOT' ? [[0], [1]] : ROWS2;
      const check = (gg, w, t) => { const rows = rowsOf(gg), tgt = GATES_MP[gg]; return rows.map((x, r) => { const s = sum(x.map((v, i) => v * w[i])); const y = s >= t ? 1 : 0; return { x, s, y, t: tgt[r], ok: y === tgt[r] }; }); };
      const go = () => {
        el.querySelectorAll('.gsel button').forEach(bt => bt.classList.toggle('on', bt.dataset.g === g));
        const one = g === 'NOT';
        el.querySelectorAll('.wchips button').forEach(bt => bt.classList.toggle('on', +bt.dataset.v === wt[+bt.dataset.i]));
        const R_ = check(g, wt, th), wrong = R_.filter(r => !r.ok).length, z = !wrong ? 'ok' : wrong === 1 ? 'mid' : 'bad';
        const works = []; for (let t = -3; t <= 3; t++) if (check(g, wt, t).every(r => r.ok)) works.push(t);
        el.querySelector('.mlwork').innerHTML = `<table class="impact"><tr>${one ? '<th>x1</th>' : '<th>x1</th><th>x2</th>'}<th>sum = ${one ? `${wt[0] < 0 ? '−' : ''}${wt[0] ? 'x1' : '0'}` : `${wt[0]}·x1 + ${wt[1]}·x2`}</th><th>≥ ${th}?</th><th>y</th><th>${g}</th><th></th></tr>${R_.map(r => `<tr class="${r.ok ? '' : 'cur'}"><td>${r.x.join('</td><td>')}</td><td>${sgn(r.s)}</td><td>${r.s >= th ? L2('yes', 'aamaa') : L2('no', 'illa')}</td><td>${r.y}</td><td>${r.t}</td><td>${tick(r.ok)}</td></tr>`).join('')}</table>${one ? `<p class="stepinfo">${L2('NOT has one input: only the x1 setting is used.', 'NOT-ku oru input: x1 setting mattum use aagum.')}</p>` : ''}`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Your MP neuron computes ${g}.</b> ${works.length === 1 ? `θ = ${sgn(th)} is the only threshold that works for these weights.` : `Thresholds that work: ${works.map(sgn).join(', ')}.`}`, `✅ <b>Unga MP neuron ${g} compute pannudhu.</b> ${works.length === 1 ? `Indha weights-ku θ = ${sgn(th)} mattum dhaan work aagum.` : `Work aagura thresholds: ${works.map(sgn).join(', ')}.`}`)
          : z === 'mid' ? L2(`⚠ <b>One row is wrong.</b> ${works.length ? `Try θ = ${works.map(sgn).join(' or ')}.` : 'No threshold fixes it with these weights: change an input type.'}`, `⚠ <b>Oru row thappu.</b> ${works.length ? `θ = ${works.map(sgn).join(' illa ')} try pannunga.` : 'Indha weights-oda endha threshold-um sari pannaadhu: input type-a maathunga.'}`)
          : g === 'XOR' ? L2(`❌ <b>${wrong} rows wrong.</b> No choice of +1/−1/0 and θ gives XOR: it is not linearly separable. It needs two layers (OR, NAND → AND).`, `❌ <b>${wrong} rows thappu.</b> Endha +1/−1/0, θ choice-um XOR kudukkaadhu: linearly separable illa. Rendu layers venum (OR, NAND → AND).`)
          : L2(`❌ <b>${wrong} rows wrong.</b> ${works.length ? `With these weights θ = ${works.map(sgn).join(' or ')} would work.` : 'With these weights no threshold works: change an input type.'}`, `❌ <b>${wrong} rows thappu.</b> ${works.length ? `Indha weights-oda θ = ${works.map(sgn).join(' illa ')} work aagum.` : 'Indha weights-oda endha threshold-um work aagaadhu: input type-a maathunga.'}`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>θ</th><th>${L2('rows correct', 'sari aana rows')}</th><th>${L2('outputs', 'outputs')}</th><th>zone</th></tr>${[-2, -1, 0, 1, 2, 3].map(t => { const c = check(g, wt, t), k = c.filter(r => r.ok).length, n = c.length; return `<tr class="${t === th ? 'cur' : ''}"><td>${sgn(t)}</td><td>${k} / ${n}</td><td>${c.map(r => r.y).join(' ')}</td><td>${zoneIcon(k === n ? 'ok' : k === n - 1 ? 'mid' : 'bad')}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'θ (threshold)', min: -2, max: 3, step: 1, value: th, fmt: v => sgn(v), onInput: v => { th = v; go(); } });
      el.querySelectorAll('.gsel button').forEach(bt => bt.onclick = () => { if (GATES_MP[bt.dataset.g]){ g = bt.dataset.g; go(); } });
      el.querySelectorAll('.wchips button').forEach(bt => bt.onclick = () => { const i = +bt.dataset.i, v = +bt.dataset.v; if (!(i === 0 || i === 1) || !Number.isFinite(v)) return; wt[i] = v; go(); });
      go();
    } },

  { t: 'Threshold explorer: how picky is Arun?', tag: 'Step 3 · threshold and bias',
    intro: { word: 'Threshold θ (and bias b = −θ)', plain: 'With the weights fixed, the threshold decides how picky the neuron is. A low threshold fires for almost anything; a high one almost never fires.',
      maths: `${T(R`y = 1 \iff 2x_1 + 4x_2 + x_3 \ge \theta`)}, i.e. ${T(R`b = -\theta`)}. The 8 possible sums are 0, 1, …, 7, so θ in ${T(R`(k-1, k]`)} makes the neuron fire in exactly ${T(R`8 - k`)} situations.`,
      ml: 'Changing only the bias slides the decision boundary without turning it. In training, the bias is learnt together with the weights; in deployment it sets how many cases are flagged (e.g. how strict a spam filter is).',
      eg: 'θ = 5 (b = −5): Arun goes in 3 situations, always with money. θ = 3: he would go with good weather and friends but no money. θ = 7.5: never.',
      tg: { plain: 'Weights fix-aa irundhaa, neuron evlo picky nu threshold decide pannum. Kammi threshold kittatthatta ellathukkum fire; adhiga threshold kittatthatta eppovum fire aagaadhu.',
        maths: `${T(R`y = 1 \iff 2x_1 + 4x_2 + x_3 \ge \theta`)}, adhaavadhu ${T(R`b = -\theta`)}. 8 possible sums 0, 1, …, 7, so θ ${T(R`(k-1, k]`)}-la irundhaa sariyaa ${T(R`8 - k`)} situations-la fire.`,
        ml: 'Bias-a mattum maathuna decision boundary thirumbaama nagarum. Training-la bias weights-oda serndhu kathukkapadum; use pannum bodhu evlo cases flag aagum nu adhu set pannum (spam filter evlo strict nu).',
        eg: 'θ = 5 (b = −5): Arun 3 situations-la povaan, eppovum kaasu-oda. θ = 3: kaasu illaama weather, friends irundhaa-um povaan. θ = 7.5: eppovum illa.' } },
    say: 'Move <b>θ</b>. The curve counts in how many of the 8 Sundays Arun goes. The verdict says whether the rule is sensible, and the table lists the situations for every threshold. Then take the tour.',
    say_tg: '<b>θ</b>-a nagatthunga. 8 Sundays-la evlo-la Arun povaan nu curve count pannum. Rule sensible-aa nu verdict sollum; ovvoru threshold-kkum situations-a table list pannum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('3 < θ ≤ 6: money is required, a sensible rule', '3 < θ ≤ 6: kaasu kandippa venum, sensible rule')}</span><span class="z-mid">⚠ ${L2('0 < θ ≤ 3: goes without money · 6 < θ ≤ 7: only a perfect day', '0 < θ ≤ 3: kaasu illaama-um pogum · 6 < θ ≤ 7: perfect day mattum')}</span><span class="z-bad">❌ ${L2('θ ≤ 0: always goes · θ > 7: never goes', 'θ ≤ 0: eppovum pogum · θ > 7: eppovum illa')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every whole-number threshold (impact table)', 'Ovvoru muzhu-number threshold (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: -1, x2: 0, color: '#c9403a', label: '❌' }, { x1: 0, x2: 3, color: '#d97706', label: '⚠' }, { x1: 3, x2: 6, color: '#0f766e', label: '✅' }, { x1: 6, x2: 7, color: '#d97706', label: '⚠' }, { x1: 7, x2: 8, color: '#c9403a', label: '❌' }];
      const FN = [{ f: t => goCount(t), color: '#2e44b8', width: 3 }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1, 8], y: [0, 8.5], xlabel: 'threshold θ', ylabel: 'Sundays Arun goes (of 8)', fns: FN, bands: BANDS });
      let th = 5;
      const label = r => `(${r.x.join(',')})`;
      const go = () => {
        const n = goCount(th), z = zoneTh(th), goes = CRICKET.filter(r => r.z - CB >= th - 1e-9);
        pl.draw({ points: [{ x: th, y: n, r: 8, label: `${n} of 8` }], vlines: [{ x: th, label: `θ = ${num(th)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>θ = ${num(th)} (b = ${sgn(-th)})</b>: Arun goes in ${n} situations, and money is always one of them. A sensible rule.`, `✅ <b>θ = ${num(th)} (b = ${sgn(-th)})</b>: Arun ${n} situations-la povaan, ellathulayum kaasu irukku. Sensible rule.`)
          : th <= 0 ? L2(`❌ <b>θ = ${num(th)}</b>: even (0, 0, 0) gives a sum 0 ≥ θ, so the neuron fires for all 8 situations: it has stopped deciding.`, `❌ <b>θ = ${num(th)}</b>: (0, 0, 0)-ku kooda sum 0 ≥ θ, so 8 situations-kkum fire: adhu decide panradhe illa.`)
          : th > 7 ? L2(`❌ <b>θ = ${num(th)}</b>: the largest possible sum is 7, so the neuron never fires. Arun never goes.`, `❌ <b>θ = ${num(th)}</b>: periya possible sum 7, so neuron eppovum fire aagaadhu. Arun eppovum pogamaattaan.`)
          : th <= 3 ? L2(`⚠ <b>θ = ${num(th)}</b>: ${n} situations, including some <b>without money</b> (weather + friends = 3 ≥ θ). He cannot buy a ticket!`, `⚠ <b>θ = ${num(th)}</b>: ${n} situations, sila <b>kaasu illaama</b> (weather + friends = 3 ≥ θ). Ticket vaanga mudiyaadhu!`)
          : L2(`⚠ <b>θ = ${num(th)}</b>: only the perfect day (1, 1, 1) with sum 7. Very picky.`, `⚠ <b>θ = ${num(th)}</b>: perfect day (1, 1, 1), sum 7 mattum. Romba picky.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">b = −θ = ${sgn(-th)}</div>${tex(`z = 2x_1 + 4x_2 + x_3 ${th > 0 ? '-' : '+'} ${num(Math.abs(th))}`)}<p class="stepinfo">${L2('Goes when (weather, money, friends) =', 'Povaan (weather, money, friends) =')} ${goes.map(label).join(', ') || '—'}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>θ</th><th>b</th><th>${L2('goes in', 'povaan')}</th><th>${L2('situations', 'situations')}</th><th>zone</th></tr>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(t => `<tr class="${Math.abs(t - th) < 1e-9 ? 'cur' : ''}"><td>${t}</td><td>${sgn(-t)}</td><td>${goCount(t)}</td><td>${CRICKET.filter(r => r.z - CB >= t).map(label).join(' ') || '—'}</td><td>${zoneIcon(zoneTh(t))}</td></tr>`).join('')}${Number.isInteger(th) ? '' : `<tr class="cur"><td>${num(th)}</td><td>${sgn(-th)}</td><td>${n}</td><td>${goes.map(label).join(' ') || '—'}</td><td>${zoneIcon(z)}</td></tr>`}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'θ', min: -1, max: 8, step: 0.5, value: th, onInput: v => { th = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Our design θ = 5.</b> Sums 5, 6, 7 reach it: (0,1,1), (1,1,0), (1,1,1). Three Sundays, all with money.', '<b>1 · Namma design θ = 5.</b> Sums 5, 6, 7 thodum: (0,1,1), (1,1,0), (1,1,1). Moonu Sundays, ellam kaasu-oda.'), tex: R`2x_1 + 4x_2 + x_3 \ge 5`, draw: { points: [{ x: 5, y: 3, r: 8, label: '3 of 8' }], vlines: [{ x: 5, label: 'θ = 5' }] } },
        { t: L2('<b>2 · A staircase.</b> The 8 sums are all different (0 to 7), so every time θ passes a whole number one situation drops out.', '<b>2 · Padikattu.</b> 8 sums-um vera vera (0 to 7), so θ ovvoru muzhu number-a thaandum bodhum oru situation veliya pogum.'), tex: R`\theta \in (k-1, k] \Rightarrow 8 - k \text{ situations}`, draw: { points: [0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ x: k, y: 8 - k, r: 5 })) } },
        { t: L2('<b>3 · Too low (θ = 3).</b> Weather + friends = 3 is enough: he goes without money.', '<b>3 · Romba kammi (θ = 3).</b> Weather + friends = 3 podhum: kaasu illaama povaan.'), tex: R`2(1) + 4(0) + 1(1) = 3 \ge 3`, draw: { points: [{ x: 3, y: 5, r: 8, label: '5 of 8' }], vlines: [{ x: 3, label: 'θ = 3' }] } },
        { t: L2('<b>4 · Too high (θ = 7.5).</b> No sum reaches it. A neuron whose bias is too negative never fires ("dead").', '<b>4 · Romba adhigam (θ = 7.5).</b> Endha sum-um thodaadhu. Bias romba negative aana neuron eppovum fire aagaadhu ("dead").'), tex: R`\max(2x_1 + 4x_2 + x_3) = 7 < 7.5`, draw: { points: [{ x: 7.5, y: 0, r: 8, label: '0 of 8', left: true }], vlines: [{ x: 7.5, label: 'θ = 7.5' }] } },
      ], { title: L2('How the threshold works on this graph', 'Indha graph-la threshold epdi work aagudhu'), onEnd: go });
    } },

  { t: 'A 3-input voting neuron', tag: 'Step 4 · three inputs',
    intro: { word: 'Weighted voting (3 inputs, a plane)', plain: 'Three judges vote yes (1) or no (0) on a student\'s project. Each judge\'s vote has a weight; the project is selected when the weighted votes reach the threshold. Different weights and thresholds give majority, unanimous, any-one or "chair plus one" rules.',
      maths: `${T(R`y = 1 \iff w_1x_1 + w_2x_2 + w_3x_3 \ge \theta`)}. The boundary ${T(R`w_1x_1 + w_2x_2 + w_3x_3 - \theta = 0`)} is a <b>plane</b> cutting the cube of 8 corners.`,
      ml: 'Most real inputs have many features; the neuron then cuts n-dimensional space with a hyperplane. Each rule here is linearly separable, so one neuron is enough; "exactly two votes" would not be.',
      eg: 'Majority: w = (1, 1, 1), θ = 1.5. Unanimous: θ = 2.5. Any one: θ = 0.5. Chair + one: w = (2, 1, 1), θ = 2.5.',
      tg: { plain: 'Moonu judges oru student project-ku yes (1) illa no (0) vote podraanga. Ovvoru judge vote-kkum oru weight; weighted votes threshold-a thottaa project select. Vera vera weights, thresholds majority, unanimous, any-one, "chair + one" rules kudukkum.',
        maths: `${T(R`y = 1 \iff w_1x_1 + w_2x_2 + w_3x_3 \ge \theta`)}. Boundary ${T(R`w_1x_1 + w_2x_2 + w_3x_3 - \theta = 0`)} 8 corners cube-a vettura oru <b>plane</b>.`,
        ml: 'Perumbaalum real inputs-ku niraiya features; appo neuron n-dimensional space-a hyperplane-aal vettum. Inga ovvoru rule-um linearly separable, so oru neuron podhum; "sariyaa rendu votes" mudiyaadhu.',
        eg: 'Majority: w = (1, 1, 1), θ = 1.5. Unanimous: θ = 2.5. Any one: θ = 0.5. Chair + one: w = (2, 1, 1), θ = 2.5.' } },
    say: 'Pick the rule you want. Move the three weights and <b>θ</b>. The table shows all 8 vote patterns, the weighted sum, the output and ✓/✗. A row whose sum is within 0.25 of θ is borderline (a tiny change flips it).',
    say_tg: 'Venum-ngira rule choose pannunga. Moonu weights, <b>θ</b>-a nagatthunga. Table 8 vote patterns, weighted sum, output, ✓/✗ kaattum. Sum θ-ku 0.25-kulla irukura row borderline (chinna maatram flip pannum).',
    widget(el){
      el.innerHTML = `<div class="chips">${Object.keys(GATES3).map(g => `<button data-g="${g}">${g}</button>`).join('')}</div><div class="mlgrid"><div><div class="mlwork"></div></div><div><div class="sl"></div><div class="zv"></div><div class="zlegend"><span class="z-ok">✅ ${L2('all 8 right, every sum at least 0.25 from θ', '8-um sari, ovvoru sum-um θ-la irundhu 0.25 mela')}</span><span class="z-mid">⚠ ${L2('all right, but some sum sits within 0.25 of θ', 'ellam sari, aana sila sum θ-ku 0.25-kulla')}</span><span class="z-bad">❌ ${L2('at least one vote pattern decided wrongly', 'kammiyaa oru vote pattern thappaa decide')}</span></div></div></div><div class="outlab">${L2('All 8 vote patterns (impact table)', '8 vote patterns-um (impact table)')}</div><div class="imp"></div>`;
      let g = 'Majority', w = [1, 1, 1], th = 1.5;
      const go = () => {
        el.querySelectorAll('.chips button').forEach(bt => bt.classList.toggle('on', bt.dataset.g === g));
        const tgt = GATES3[g];
        const R_ = ROWS3.map((x, r) => { const s = sum(x.map((v, i) => v * w[i])), y = s >= th - 1e-9 ? 1 : 0; return { x, s, y, t: tgt[r], gap: Math.abs(s - th) }; });
        const wrong = R_.filter(r => r.y !== r.t).length, edge = R_.filter(r => r.gap < 0.25 - 1e-9).length;
        const z = wrong ? 'bad' : edge ? 'mid' : 'ok';
        const ys = R_.map(r => r.y).join(''), match = Object.keys(GATES3).filter(k => GATES3[k].join('') === ys);
        const named = match.length ? match.join(' / ') : ys === '00000000' ? L2('never selects', 'eppovum select illa') : ys === '11111111' ? L2('always selects', 'eppovum select') : ys === '00001111' ? L2('judge 1 alone decides', 'judge 1 mattum decide') : L2('none of the named rules', 'peru vecha rules edhuvum illa');
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Your neuron computes "${g}".</b> Every vote pattern is at least 0.25 away from the threshold.`, `✅ <b>Unga neuron "${g}" compute pannudhu.</b> Ovvoru vote pattern-um threshold-la irundhu kammiyaa 0.25 dhooram.`)
          : z === 'mid' ? L2(`⚠ <b>All 8 decisions are right</b>, but ${edge} pattern${edge > 1 ? 's sit' : ' sits'} right at the threshold. Put θ halfway between the sums (for example 1.5 instead of 2).`, `⚠ <b>8 decisions-um sari</b>, aana ${edge} pattern sariyaa threshold-la. θ-a sums-ku naduvula vechunga (2-ku badhila 1.5 maadhiri).`)
          : L2(`❌ <b>${wrong} pattern${wrong > 1 ? 's are' : ' is'} wrong for "${g}".</b> Right now the neuron computes: ${named}.`, `❌ <b>"${g}"-ku ${wrong} pattern thappu.</b> Ippo neuron compute pannuradhu: ${named}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('selected if', 'select if')} ${num(w[0])}x1 + ${num(w[1])}x2 + ${num(w[2])}x3 ≥ ${num(th)}</div>${tex(`b = -\\theta = ${num(-th)}`)}<p class="stepinfo">${L2('Outputs for the 8 patterns 000 … 111:', '8 patterns 000 … 111-ku outputs:')} <b>${ys.split('').join(' ')}</b> → ${named}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x1 x2 x3</th><th>${L2('weighted sum', 'weighted sum')}</th><th>≥ ${num(th)}?</th><th>y</th><th>${g}</th><th>zone</th></tr>${R_.map(r => { const zz = r.y !== r.t ? 'bad' : r.gap < 0.25 - 1e-9 ? 'mid' : 'ok'; return `<tr class="${zz === 'ok' ? '' : 'cur'}"><td>${r.x.join(' ')}</td><td>${num(r.s)}</td><td>${r.y ? L2('yes', 'aamaa') : L2('no', 'illa')}</td><td>${r.y}</td><td>${r.t}</td><td>${zoneIcon(zz)}</td></tr>`; }).join('')}</table>`;
      };
      [0, 1, 2].forEach(i => MK.slider(el.querySelector('.sl'), { label: `w${i + 1} (judge ${i + 1})`, min: -1, max: 3, step: 0.5, value: w[i], onInput: v => { w[i] = v; go(); } }));
      MK.slider(el.querySelector('.sl'), { label: 'θ', min: 0, max: 5, step: 0.25, value: th, onInput: v => { th = v; go(); } });
      el.querySelectorAll('.chips button').forEach(bt => bt.onclick = () => { if (GATES3[bt.dataset.g]){ g = bt.dataset.g; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your neuron', tag: 'Exam working',
    intro: { word: 'Computing a neuron\'s output, the exam way', plain: 'An exam question gives the inputs, the weights and the bias (or threshold). You multiply, add, add the bias, compare with 0, and write the output. This tool writes every step for your numbers.',
      maths: `${T(R`z = \sum_i w_i x_i + b`)}, ${T(R`y = 1 \text{ if } z \ge 0 \text{ else } 0`)}; distance from the boundary ${T(R`|z| / \|\mathbf{w}\|`)}; sigmoid preview ${T(R`\sigma(z) = 1/(1 + e^{-z})`)}.`,
      ml: 'This is exactly <code>neuron(x, w, b)</code> from the examples. The impact table shows the effect of each input: raising x<sub>i</sub> by 1 changes z by w<sub>i</sub>.',
      eg: 'Default: x = (2, 1), w = (0.6, −0.4), b = −0.5 → z = 0.3, y = 1, distance 0.416 from the line.',
      tg: { plain: 'Exam question inputs, weights, bias (illa threshold) kudukkum. Multiply panni, add panni, bias add panni, 0-oda compare panni, output ezhudhanum. Unga numbers-ku ovvoru step-um indha tool ezhudhum.',
        maths: `${T(R`z = \sum_i w_i x_i + b`)}, ${T(R`y = 1 \text{ if } z \ge 0 \text{ else } 0`)}; boundary-la irundhu distance ${T(R`|z| / \|\mathbf{w}\|`)}; sigmoid preview ${T(R`\sigma(z) = 1/(1 + e^{-z})`)}.`,
        ml: 'Examples-la irukura <code>neuron(x, w, b)</code> sariyaa idhu dhaan. Impact table ovvoru input-oda effect-a kaattum: x<sub>i</sub>-a 1 yetthuna z w<sub>i</sub> maarum.',
        eg: 'Default: x = (2, 1), w = (0.6, −0.4), b = −0.5 → z = 0.3, y = 1, line-la irundhu distance 0.416.' } },
    say: 'Type the inputs and the weights (separated by commas or spaces, the same count) and the bias. Every exam step appears below, with the final output and how close the decision is.',
    say_tg: 'Inputs, weights (comma illa space vittu, same count), bias type pannunga. Ovvoru exam step-um keezha varum, final output, decision evlo close nu kooda.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>x (${L2('inputs', 'inputs')})<input data-k="x" value="2, 1"></label><label>w (${L2('weights', 'weights')})<input data-k="w" value="0.6, -0.4"></label><label>b (${L2('bias', 'bias')})<input data-k="b" type="number" step="0.1" value="-0.5"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('clear decision: |z| / ‖w‖ ≥ 0.25', 'clear decision: |z| / ‖w‖ ≥ 0.25')}</span><span class="z-mid">⚠ ${L2('borderline: the input is very close to the boundary', 'borderline: input boundary-ku romba pakkam')}</span><span class="z-bad">❌ ${L2('cannot compute: check the numbers and the counts', 'calculate panna mudiyaadhu: numbers, counts check pannunga')}</span></div><div class="outlab">${L2('What if one input grows by 1? (impact table)', 'Oru input 1 valarndhaa? (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const list = s => { const parts = String(s ?? '').split(/[\s,]+/).filter(Boolean); const v = parts.map(Number); return parts.length && v.every(Number.isFinite) ? v : null; };
      const go = () => {
        const x = list(g('x').value), w = list(g('w').value), bRaw = String(g('b').value ?? '').trim(), b = bRaw === '' ? 0 : Number(bRaw);
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        if (!x || !w || !Number.isFinite(b) || x.length !== w.length || x.length > 10){
          zv.innerHTML = `<div class="zverdict z-bad">${L2('❌ Type the same number of inputs and weights (1 to 10 numbers each, separated by commas) and a number for b.', '❌ Inputs, weights same count-la type pannunga (ovvonnulayum 1 to 10 numbers, comma vittu), b-ku oru number.')}</div>`;
          box.innerHTML = x && w && x.length !== w.length ? `<div class="warn">${L2(`${x.length} inputs but ${w.length} weights: every input needs exactly one weight.`, `${x.length} inputs aana ${w.length} weights: ovvoru input-kkum sariyaa oru weight venum.`)}</div>` : '';
          imp.innerHTML = ''; return;
        }
        const prods = x.map((v, i) => v * w[i]), s = sum(prods), z = s + b, y = step(z), n = norm(w), d = n > 1e-12 ? Math.abs(z) / n : null, sg = 1 / (1 + Math.exp(-z));
        const zone = d === null ? 'mid' : d >= 0.25 ? 'ok' : 'mid';
        box.innerHTML = `<ol class="mh-steps">
          <li><div class="mh-st">${L2('Multiply each input by its weight.', 'Ovvoru input-ayum adhoda weight-aal multiply pannunga.')}</div><div class="mh-sm">${prods.map((p, i) => `w${i + 1}x${i + 1} = ${num(w[i])} × ${num(x[i])} = ${num(p)}`).join('<br>')}</div></li>
          <li><div class="mh-st">${L2('Add the products.', 'Products-a add pannunga.')}</div><div class="mh-sm">${prods.map(num).join(' + ').replace(/\+ -/g, '− ')} = ${num(s)}</div></li>
          <li><div class="mh-st">${L2('Add the bias.', 'Bias add pannunga.')}</div><div class="mh-sm">z = ${num(s)} + (${num(b)}) = <b>${num(z)}</b></div></li>
          <li><div class="mh-st">${L2('Step activation: compare z with 0.', 'Step activation: z-a 0-oda compare pannunga.')}</div><div class="mh-sm">${num(z)} ${z >= -1e-9 ? '≥' : '<'} 0 ⇒ y = <b>${y}</b> ${L2(`(threshold form: ${num(s)} ${y ? '≥' : '<'} θ = ${num(-b)})`, `(threshold form: ${num(s)} ${y ? '≥' : '<'} θ = ${num(-b)})`)}</div></li>
          <li><div class="mh-st">${L2('How sure? Distance from the boundary.', 'Evlo uruthi? Boundary-la irundhu distance.')}</div><div class="mh-sm">‖w‖ = ${f3(n)}; |z| / ‖w‖ = ${d === null ? '—' : f3(d)}. ${L2('Sigmoid preview (Topic 36):', 'Sigmoid preview (Topic 36):')} σ(${num(z)}) = ${f3(sg)}</div></li></ol><div class="mh-ans">z = ${num(z)}, y = ${y}</div>`;
        zv.innerHTML = `<div class="zverdict z-${zone}">${zone === 'ok' ? L2(`✅ <b>y = ${y}</b>, a clear decision: the input is ${f3(d)} from the boundary.`, `✅ <b>y = ${y}</b>, clear decision: input boundary-la irundhu ${f3(d)} dhooram.`) : d === null ? L2(`⚠ <b>All weights are 0</b>: z = b for every input, so the output never depends on x.`, `⚠ <b>Ella weights-um 0</b>: ovvoru input-kkum z = b, so output x-a depend pannaadhu.`) : L2(`⚠ <b>y = ${y}</b>, but only ${f3(d)} from the boundary: a small change of an input could flip the answer.`, `⚠ <b>y = ${y}</b>, aana boundary-la irundhu ${f3(d)} mattum: input-la chinna maatram answer-a flip pannalaam.`)}</div>`;
        imp.innerHTML = `<table class="impact"><tr><th>${L2('change', 'maatram')}</th><th>${L2('new z = z + w_i', 'pudhu z = z + w_i')}</th><th>${L2('new y', 'pudhu y')}</th><th>${L2('to reach z = 0, x_i must change by', 'z = 0 thoda x_i maara vendiyadhu')}</th></tr><tr class="cur"><td>${L2('now', 'ippo')}</td><td>${num(z)}</td><td>${y}</td><td>—</td></tr>${w.map((wi, i) => `<tr><td>x${i + 1} + 1</td><td>${num(z)} + (${num(wi)}) = ${num(z + wi)}</td><td>${step(z + wi)}${step(z + wi) !== y ? ' ⚡' : ''}</td><td>${Math.abs(wi) > 1e-12 ? num(-z / wi) : L2('never (w = 0)', 'eppovum illa (w = 0)')}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const SCHOL_IN = `1.0 -0.8 4.0
-10
4
Priya 8.5 2 0.9
Karthik 7.0 3 0.8
Divya 9.2 5 0.95
Rahul 8.0 1.5 0.85`;
const EXAMPLES = [
  { t: 'A neuron with plain Python lists', kind: 'Data written in the code',
    say: 'Arun\'s cricket neuron, <b>written into the code</b>: weights [2, 4, 1] and bias −5. The function <code>neuron</code> starts z at the bias, adds every input times its weight, and applies the step. Press <b>Trace step by step</b> and watch <code>z</code> go −5 → −3 → 1 → 1 for the first Sunday.',
    say_tg: 'Arun-oda cricket neuron <b>code-laye ezhudhirukku</b>: weights [2, 4, 1], bias −5. <code>neuron</code> function z-a bias-la start panni, ovvoru input × weight add panni, step podum. <b>Trace step by step</b> press panni first Sunday-ku <code>z</code> −5 → −3 → 1 → 1 aagaradha paarunga.',
    code: `${PY_NEURON}

w = [2, 4, 1]          # weather, money, friends
b = -5                 # threshold 5, moved to the left side
sundays = [[1, 1, 0], [0, 1, 1], [1, 0, 1]]
for x in sundays:
    print(x, "->", "go" if neuron(x, w, b) == 1 else "stay home")`,
    vars: [['w', 'the weights, one per input', 'written in the code', 'w = (2, 4, 1)'], ['b', 'the bias = −threshold', 'written in the code: θ = 5', 'b = −5'], ['x', 'the inputs of one Sunday (weather, money, friends)', 'the for loop takes each list of <code>sundays</code>', 'x'], ['i', 'position of the input being added', '<code>range(len(x))</code>: 0, 1, 2', 'i'], ['z', 'the net input, built up one product at a time', 'starts at b, then <code>z + w[i] * x[i]</code>', 'z = w · x + b']],
    vars_tg: [['weights, ovvoru input-kkum onnu', 'code-la ezhudhirukku'], ['bias = −threshold', 'code-la ezhudhirukku: θ = 5'], ['oru Sunday-oda inputs (weather, money, friends)', 'for loop <code>sundays</code>-oda ovvoru list-ayum edukkum'], ['add aagura input-oda position', '<code>range(len(x))</code>: 0, 1, 2'], ['net input, oru oru product-aa valarudhu', 'b-la start, appuram <code>z + w[i] * x[i]</code>']],
    help: { problem: 'For the cricket neuron (w = 2, 4, 1; b = −5) find the decision on three Sundays: (1, 1, 0), (0, 1, 1), (1, 0, 1).',
      formulas: [[R`z = \sum_i w_i x_i + b,\quad y = [z \ge 0]`, L2s('net input and step', 'net input, step')]],
      steps: [['(1, 1, 0).', R`z = 2 + 4 + 0 - 5 = 1 \Rightarrow \text{go}`], ['(0, 1, 1).', R`z = 0 + 4 + 1 - 5 = 0 \Rightarrow \text{go}`], ['(1, 0, 1).', R`z = 2 + 0 + 1 - 5 = -2 \Rightarrow \text{stay home}`]],
      answer: 'go, go, stay home.',
      tg: { problem: 'Cricket neuron (w = 2, 4, 1; b = −5)-ku moonu Sundays (1, 1, 0), (0, 1, 1), (1, 0, 1)-oda mudivu kandupidinga.',
        steps: ['(1, 1, 0).', '(0, 1, 1).', '(1, 0, 1).'], answer: 'po, po, veetla.' } } },

  { t: 'McCulloch–Pitts gates and their truth tables', kind: 'Data written in the code',
    say: 'Three MP neurons are <b>written into the code</b> as (weights, θ): AND, OR and NAND, plus a NOT. The program prints the full truth table of each. Compare every line with the tables on slide 6.',
    say_tg: 'Moonu MP neurons <b>code-laye</b> (weights, θ)-aa ezhudhirukku: AND, OR, NAND, kooda oru NOT. Program ovvonnoda full truth table-um print pannum. Ovvoru line-ayum slide 6 tables-oda compare pannunga.',
    code: `${PY_MP}

gates = {
    "AND":  ([1, 1], 2),
    "OR":   ([1, 1], 1),
    "NAND": ([-1, -1], -1),
}
for name, (weights, theta) in gates.items():
    print(name, "weights", weights, "theta", theta)
    for x1 in [0, 1]:
        for x2 in [0, 1]:
            print("  ", x1, x2, "->", mp_neuron([x1, x2], weights, theta))
print("NOT weights [-1] theta 0")
for x1 in [0, 1]:
    print("  ", x1, "->", mp_neuron([x1], [-1], 0))`,
    vars: [['gates', 'dictionary: gate name → (weights, θ)', 'written in the code', 'the designs'], ['weights', '+1 = excitatory, −1 = inhibitory', 'unpacked from the dictionary value', 'w'], ['theta', 'the threshold of this gate', 'unpacked from the dictionary value', 'θ'], ['x1, x2', 'one row of the truth table', 'two nested loops over [0, 1]', 'x'], ['total', 'the weighted count of active inputs', '<code>total + wi * xi</code> inside mp_neuron', 'Σ wᵢxᵢ']],
    vars_tg: [['dictionary: gate peru → (weights, θ)', 'code-la ezhudhirukku'], ['+1 = excitatory, −1 = inhibitory', 'dictionary value-la irundhu pirichadhu'], ['indha gate-oda threshold', 'dictionary value-la irundhu pirichadhu'], ['truth table-oda oru row', '[0, 1] mela rendu nested loops'], ['active inputs-oda weighted count', 'mp_neuron-kulla <code>total + wi * xi</code>']],
    help: { problem: 'Build the truth tables of the MP neurons AND (1, 1; θ = 2), OR (1, 1; θ = 1), NAND (−1, −1; θ = −1) and NOT (−1; θ = 0).',
      formulas: [[R`y = [\sum_i w_i x_i \ge \theta]`, L2s('MP rule', 'MP rule')]],
      steps: [['AND sums 0, 1, 1, 2 vs θ = 2.', R`y = 0, 0, 0, 1`], ['OR sums 0, 1, 1, 2 vs θ = 1.', R`y = 0, 1, 1, 1`], ['NAND sums 0, −1, −1, −2 vs θ = −1.', R`y = 1, 1, 1, 0`], ['NOT sums 0, −1 vs θ = 0.', R`y = 1, 0`]],
      answer: 'AND 0001, OR 0111, NAND 1110, NOT 10.',
      tg: { problem: 'MP neurons AND (1, 1; θ = 2), OR (1, 1; θ = 1), NAND (−1, −1; θ = −1), NOT (−1; θ = 0)-oda truth tables kattunga.',
        steps: ['AND sums 0, 1, 1, 2 vs θ = 2.', 'OR sums 0, 1, 1, 2 vs θ = 1.', 'NAND sums 0, −1, −1, −2 vs θ = −1.', 'NOT sums 0, −1 vs θ = 0.'], answer: 'AND 0001, OR 0111, NAND 1110, NOT 10.' } } },

  { t: 'One neuron, many inputs at once', kind: 'Library: numpy',
    say: 'With <b>numpy</b> one line <code>X @ w + b</code> computes the neuron for <b>every row</b> of the input table at once (one row = one example). First the four corners for AND and OR, then all 8 Sundays of the cricket neuron, made with <code>itertools.product</code>. <code>(z &gt;= 0).astype(int)</code> turns True/False into 1/0.',
    say_tg: '<b>Numpy</b>-la <code>X @ w + b</code> oru line input table-oda <b>ovvoru row-kkum</b> ore neraththula neuron kandupidikkum (oru row = oru example). Modhalla AND, OR-ku naalu corners, appuram <code>itertools.product</code>-aal panna cricket neuron-oda 8 Sundays-um. <code>(z &gt;= 0).astype(int)</code> True/False-a 1/0 aakkum.',
    code: `import numpy as np
from itertools import product

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])   # one row per input pair
w = np.array([1.0, 1.0])
for name, b in [("AND", -1.5), ("OR", -0.5)]:
    z = X @ w + b
    y = (z >= 0).astype(int)
    print(name, "z =", z, "y =", y)

# the cricket neuron on all 8 Sundays at once
X3 = np.array(list(product([0, 1], repeat=3)))
z3 = X3 @ np.array([2, 4, 1]) - 5
print(X3[z3 >= 0])
print("goes on", int((z3 >= 0).sum()), "of", len(X3), "Sundays")`,
    vars: [['X', 'the 4 input pairs as a 4 × 2 matrix', '<code>np.array</code> of the corners', 'rows (x1, x2)'], ['w', 'the weight vector', '<code>np.array([1.0, 1.0])</code>', 'w = (1, 1)'], ['z', 'the net input of all 4 rows', '<code>X @ w + b</code>: matrix times vector, plus b to every entry', 'Xw + b'], ['y', 'the outputs 0/1', '<code>(z &gt;= 0).astype(int)</code>', 'step(z)'], ['X3', 'all 8 combinations of 3 yes/no inputs', '<code>product([0, 1], repeat=3)</code>', '8 Sundays'], ['z3', 'the cricket net input of all 8 Sundays', '<code>X3 @ [2, 4, 1] - 5</code>', '2x1 + 4x2 + x3 − 5']],
    vars_tg: [['4 input pairs, 4 × 2 matrix-aa', 'corners-oda <code>np.array</code>'], ['weight vector', '<code>np.array([1.0, 1.0])</code>'], ['4 rows-oda net input', '<code>X @ w + b</code>: matrix × vector, ovvoru entry-kkum + b'], ['outputs 0/1', '<code>(z &gt;= 0).astype(int)</code>'], ['3 yes/no inputs-oda 8 combinations', '<code>product([0, 1], repeat=3)</code>'], ['8 Sundays-oda cricket net input', '<code>X3 @ [2, 4, 1] - 5</code>']],
    help: { problem: 'Compute the AND and OR neurons (w = (1, 1), b = −1.5 and −0.5) on all four corners, and the cricket neuron on all 8 Sundays, with matrix products.',
      formulas: [[R`\mathbf{z} = X\mathbf{w} + b\mathbf{1}`, L2s('all rows in one product', 'ella rows-um oru product-la')]],
      steps: [['Xw for w = (1, 1): the row sums.', R`X\mathbf{w} = (0, 1, 1, 2)`], ['AND: add −1.5.', R`\mathbf{z} = (-1.5, -0.5, -0.5, 0.5) \Rightarrow \mathbf{y} = (0, 0, 0, 1)`], ['OR: add −0.5.', R`\mathbf{z} = (-0.5, 0.5, 0.5, 1.5) \Rightarrow \mathbf{y} = (0, 1, 1, 1)`], ['Cricket: rows with z ≥ 0.', R`(0,1,1),\ (1,1,0),\ (1,1,1)`]],
      answer: 'AND y = [0 0 0 1], OR y = [0 1 1 1]; Arun goes on 3 of 8 Sundays.',
      tg: { problem: 'AND, OR neurons (w = (1, 1), b = −1.5, −0.5)-a naalu corners-layum, cricket neuron-a 8 Sundays-layum matrix products vechu kandupidinga.',
        steps: ['w = (1, 1)-ku Xw: row sums.', 'AND: −1.5 add.', 'OR: −0.5 add.', 'Cricket: z ≥ 0 aana rows.'], answer: 'AND y = [0 0 0 1], OR y = [0 1 1 1]; 8-la 3 Sundays Arun povaan.' } } },

  { t: 'Draw the decision line', kind: 'Library: matplotlib',
    say: 'The AND neuron as a <b>picture</b>: the four corners (green = 1, red = 0), the line x1 + x2 − 1.5 = 0 computed from <code>x2 = -(w[0] * x1 + b) / w[1]</code>, and the weight arrow pointing to the "1" side. Press <b>Run</b> (matplotlib takes a few seconds to load the first time).',
    say_tg: 'AND neuron oru <b>picture</b>-aa: naalu corners (green = 1, red = 0), <code>x2 = -(w[0] * x1 + b) / w[1]</code>-la irundhu vara line x1 + x2 − 1.5 = 0, "1" pakkam kaattura weight arrow. <b>Run</b> press pannunga (first time matplotlib load aaga konjam seconds aagum).',
    code: `import numpy as np
import matplotlib.pyplot as plt

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
t = np.array([0, 0, 0, 1])            # AND
w = np.array([1.0, 1.0])
b = -1.5

y = (X @ w + b >= 0).astype(int)
print("outputs:", y, " all correct:", bool((y == t).all()))

x1 = np.linspace(-0.5, 2, 50)
x2 = -(w[0] * x1 + b) / w[1]          # the line w1*x1 + w2*x2 + b = 0
plt.plot(x1, x2, label="x1 + x2 - 1.5 = 0")
plt.scatter(X[t == 1, 0], X[t == 1, 1], s=120, c="green", label="AND = 1")
plt.scatter(X[t == 0, 0], X[t == 0, 1], s=120, c="red", label="AND = 0")
plt.arrow(0.75, 0.75, 0.3, 0.3, head_width=0.06, color="purple")   # w points to the 1 side
plt.xlim(-0.5, 2)
plt.ylim(-0.5, 2)
plt.xlabel("x1")
plt.ylabel("x2")
plt.legend()
plt.grid(True)
plt.title("One neuron = one straight line")
plt.show()
print("distance of (1, 1) from the line:", round((w @ X[3] + b) / np.linalg.norm(w), 3))`,
    vars: [['t', 'the target outputs of AND', 'written in the code', 'truth table'], ['y', 'what the neuron outputs', '<code>(X @ w + b &gt;= 0).astype(int)</code>', 'step(Xw + b)'], ['x1', '50 points along the x1 axis', '<code>np.linspace(-0.5, 2, 50)</code>', 'x₁'], ['x2', 'the height of the line above each x1', 'solve w1x1 + w2x2 + b = 0 for x2', 'x₂ = −(w₁x₁ + b) / w₂'], ['distance', 'how far (1, 1) is from the line', '<code>(w @ X[3] + b) / np.linalg.norm(w)</code>', 'z / ‖w‖ = 0.354']],
    vars_tg: [['AND-oda target outputs', 'code-la ezhudhirukku'], ['neuron kudukkura output', '<code>(X @ w + b &gt;= 0).astype(int)</code>'], ['x1 axis-la 50 points', '<code>np.linspace(-0.5, 2, 50)</code>'], ['ovvoru x1-kkum mela line-oda uyaram', 'w1x1 + w2x2 + b = 0-a x2-ku solve'], ['(1, 1) line-la irundhu evlo dhooram', '<code>(w @ X[3] + b) / np.linalg.norm(w)</code>']],
    help: { problem: 'Draw the AND points and the decision line of w = (1, 1), b = −1.5, and find the distance of (1, 1) from the line.',
      formulas: [[R`x_2 = -\frac{w_1x_1 + b}{w_2}`, L2s('the line solved for x2', 'x2-ku solve panna line')], [R`d = \frac{\mathbf{w}\cdot\mathbf{x} + b}{\|\mathbf{w}\|}`, L2s('signed distance', 'signed distance')]],
      steps: [['Line.', R`x_2 = 1.5 - x_1`], ['Intercepts.', R`(1.5, 0),\ (0, 1.5)`], ['Outputs.', R`y = (0, 0, 0, 1) = t`], ['Distance of (1, 1).', R`\frac{0.5}{\sqrt 2} = 0.354`]],
      answer: 'The line x2 = 1.5 − x1 separates AND; (1, 1) is 0.354 from it on the positive side.',
      tg: { problem: 'AND points, w = (1, 1), b = −1.5-oda decision line varainji, (1, 1) line-la irundhu evlo dhooram nu kandupidinga.',
        steps: ['Line.', 'Intercepts.', 'Outputs.', '(1, 1)-oda distance.'], answer: 'x2 = 1.5 − x1 line AND-a pirikkum; (1, 1) positive pakkam 0.354 dhooram.' } } },

  { t: 'Real world: a scholarship screening neuron', kind: 'Data typed by the user',
    say: 'A college screens scholarship applications with one neuron: <b>CGPA</b> (weight +1.0), <b>family income in lakh ₹</b> (weight −0.8: more income, less need) and <b>attendance</b> as a fraction (weight +4.0), bias −10. The program reads the weights, the bias and the applicants with <code>input()</code>. Change a number in the input box and run again.',
    say_tg: 'Oru college oru neuron vechu scholarship applications screen pannudhu: <b>CGPA</b> (weight +1.0), <b>family income lakh ₹-la</b> (weight −0.8: income adhigam, thevai kammi), <b>attendance</b> fraction-aa (weight +4.0), bias −10. Program weights, bias, applicants-a <code>input()</code>-la padikkum. Input box-la oru number maathi thirumba run pannunga.',
    input: SCHOL_IN,
    code: `w = [float(v) for v in input().split()]     # weights: CGPA, income, attendance
b = float(input())                           # bias
n = int(input())                             # number of applicants
for k in range(n):
    name, *vals = input().split()
    x = [float(v) for v in vals]
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    print(f"{name}: z = {z:.2f} ->", "scholarship" if z >= 0 else "not this time")`,
    vars: [['w', 'the three weights', 'first input line, split and converted to float', '(1.0, −0.8, 4.0)'], ['b', 'the bias', 'second input line', 'b = −10'], ['n', 'number of applicants', 'third input line', '4'], ['name, vals', 'the applicant\'s name and the three numbers', '<code>name, *vals = input().split()</code>: first word, then the rest', ''], ['x', 'the applicant\'s inputs as floats', 'list comprehension over vals', '(CGPA, income, attendance)'], ['z', 'the applicant\'s net input', 'start at b, add w[i] * x[i]', 'w · x + b']],
    vars_tg: [['moonu weights', 'first input line, split panni float-aa maathunadhu'], ['bias', 'rendaavadhu input line'], ['applicants ennikkai', 'moonaavadhu input line'], ['applicant peru, moonu numbers', '<code>name, *vals = input().split()</code>: first word, appuram meedhi'], ['applicant-oda inputs floats-aa', 'vals mela list comprehension'], ['applicant-oda net input', 'b-la start, w[i] * x[i] add']],
    help: { problem: 'w = (1.0, −0.8, 4.0), b = −10. Decide for Priya (8.5, 2, 0.9), Karthik (7.0, 3, 0.8), Divya (9.2, 5, 0.95), Rahul (8.0, 1.5, 0.85).',
      formulas: [[R`z = 1.0\,\text{CGPA} - 0.8\,\text{income} + 4.0\,\text{attendance} - 10`, L2s('the screening neuron', 'screening neuron')]],
      steps: [['Priya.', R`8.5 - 1.6 + 3.6 - 10 = 0.5 \Rightarrow \text{yes}`], ['Karthik.', R`7.0 - 2.4 + 3.2 - 10 = -2.2 \Rightarrow \text{no}`], ['Divya (high CGPA, high income).', R`9.2 - 4.0 + 3.8 - 10 = -1.0 \Rightarrow \text{no}`], ['Rahul.', R`8.0 - 1.2 + 3.4 - 10 = 0.2 \Rightarrow \text{yes}`]],
      answer: 'Priya and Rahul get the scholarship; Divya\'s high income outweighs her CGPA.',
      tg: { problem: 'w = (1.0, −0.8, 4.0), b = −10. Priya (8.5, 2, 0.9), Karthik (7.0, 3, 0.8), Divya (9.2, 5, 0.95), Rahul (8.0, 1.5, 0.85)-ku mudivu pannunga.',
        steps: ['Priya.', 'Karthik.', 'Divya (high CGPA, high income).', 'Rahul.'], answer: 'Priya, Rahul-ku scholarship; Divya-voda adhiga income avanga CGPA-va vida adhigam weigh pannudhu.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `w = [2, 4, 1]
x = [1, 0, 1]
print(sum(wi * xi for wi, xi in zip(w, x)) - 5)`, opts: ['-2', '3', '2'], ans: '-2',
    why: 'zip pairs the weights with the inputs: 2·1 + 4·0 + 1·1 = 3. Subtracting the threshold 5 (adding b = −5) gives −2: the cricket neuron says "stay home".',
    why_tg: 'zip weights-a inputs-oda jodi serkkum: 2·1 + 4·0 + 1·1 = 3. Threshold 5-a kazhicha (b = −5 add) −2: cricket neuron "veetla" sollum.' },
  { lv: 'b', code: `def step(z):
    return 1 if z >= 0 else 0
print(step(0), step(-0.1), step(2.5))`, opts: ['1 0 1', '0 0 1', '1 1 1'], ans: '1 0 1',
    why: 'The step fires when z ≥ 0, so z = 0 gives 1 (exactly at the threshold still fires). −0.1 is below 0 → 0; 2.5 → 1.',
    why_tg: 'z ≥ 0-na step fire aagum, so z = 0 → 1 (sariyaa threshold-la irundhaalum fire). −0.1 0-ku keezha → 0; 2.5 → 1.' },
  { lv: 'a', code: `import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
print((X @ np.array([1, 1]) - 0.5 >= 0).astype(int))`, opts: ['[0 1 1 1]', '[0 0 0 1]', '[False  True  True  True]'], ans: '[0 1 1 1]',
    why: 'X @ [1, 1] gives the row sums 0, 1, 1, 2. Subtracting 0.5 gives −0.5, 0.5, 0.5, 1.5, so only the first is negative: this is the OR neuron. astype(int) prints 0/1, not True/False.',
    why_tg: 'X @ [1, 1] row sums 0, 1, 1, 2 kudukkum. 0.5 kazhicha −0.5, 0.5, 0.5, 1.5, first mattum negative: idhu OR neuron. astype(int) 0/1 print pannum, True/False illa.' },
  { lv: 'b', code: `def mp(x, weights, theta):
    return 1 if sum(w * v for w, v in zip(weights, x)) >= theta else 0
print([mp([a, b], [-1, -1], -1) for a in (0, 1) for b in (0, 1)])`, opts: ['[1, 1, 1, 0]', '[0, 0, 0, 1]', '[1, 0, 0, 0]'], ans: '[1, 1, 1, 0]',
    why: 'Both inputs are inhibitory. The sums are 0, −1, −1, −2 for (0,0), (0,1), (1,0), (1,1). Only −2 is below θ = −1, so the output is 1, 1, 1, 0: NAND.',
    why_tg: 'Rendu inputs-um inhibitory. (0,0), (0,1), (1,0), (1,1)-ku sums 0, −1, −1, −2. −2 mattum θ = −1-ku keezha, so output 1, 1, 1, 0: NAND.' },
  { lv: 'a', code: `import numpy as np
w_aug = np.array([-1.0, 2.0, 0.5])    # (b, w1, w2)
x = np.array([0.5, 2.0])
x_aug = np.concatenate(([1.0], x))    # (1, x1, x2)
z = w_aug @ x_aug
print(z, int(z >= 0))`, opts: ['1.0 1', '2.0 1', '0.0 1'], ans: '1.0 1',
    why: 'The bias is the weight of the constant input 1: z = (−1)(1) + (2)(0.5) + (0.5)(2) = −1 + 1 + 1 = 1.0, and 1.0 ≥ 0 gives 1.',
    why_tg: 'Bias = constant input 1-oda weight: z = (−1)(1) + (2)(0.5) + (0.5)(2) = −1 + 1 + 1 = 1.0, 1.0 ≥ 0 so 1.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `A neuron has inputs ${T(R`\mathbf{x} = (2, 1)`)}, weights ${T(R`\mathbf{w} = (0.6, -0.4)`)} and bias ${T(R`b = -0.5`)}. Find the net input <b>z</b>.`, ans: 0.3, tol: 0.001, unit: '', hint: 'Multiply each input by its weight, add the products, then add b.',
    trap: v => Math.abs(v - 0.8) < 0.002 ? 'You forgot the bias: 1.2 − 0.4 = 0.8, then add b = −0.5.' : Math.abs(v - 1.1) < 0.002 ? 'Careful with the sign: w2 = −0.4, so w2x2 = −0.4, not +0.4.' : '',
    steps: [['Products.', R`0.6 \times 2 = 1.2,\quad -0.4 \times 1 = -0.4`], ['Add them and the bias.', R`z = 1.2 - 0.4 - 0.5 = 0.3`]], answer: 'z = 0.3 (so y = 1 with the step)',
    tg: { q: `Oru neuron-ku inputs ${T(R`\mathbf{x} = (2, 1)`)}, weights ${T(R`\mathbf{w} = (0.6, -0.4)`)}, bias ${T(R`b = -0.5`)}. Net input <b>z</b> kandupidinga.`, hint: 'Ovvoru input-ayum weight-aal multiply panni, products add panni, appuram b add pannunga.', steps: ['Products.', 'Avangala bias-oda add pannunga.'], answer: 'z = 0.3 (step-la y = 1)', trap: 'Bias marandhutteenga: 1.2 − 0.4 = 0.8, appuram b = −0.5 add pannunga.' } },
  { lv: 'b', q: 'A McCulloch–Pitts neuron has <b>4 excitatory inputs</b>. What threshold θ makes it compute the 4-input <b>AND</b>?', ans: 4, tol: 0, unit: '', hint: 'AND fires only when every input is 1. What is the sum then, and what is the largest sum of a "0" row?',
    trap: v => v === 1 ? 'θ = 1 fires when any one input is on: that is OR.' : v === 3 ? 'θ = 3 also fires when only three inputs are on.' : '',
    steps: [['Sum when all four are 1; largest other sum.', R`4,\quad 3`], ['θ must be above 3 and at most 4.', R`\theta = 4`]], answer: 'θ = 4',
    tg: { q: 'Oru McCulloch–Pitts neuron-ku <b>4 excitatory inputs</b>. 4-input <b>AND</b> compute panna endha threshold θ?', hint: 'Ella input-um 1-aa irundhaa mattum AND fire aagum. Appo sum enna, "0" row-oda periya sum enna?', steps: ['Naalum 1-aa irundhaa sum; matha periya sum.', 'θ 3-ku mela, 4-ku kammi illaama.'], answer: 'θ = 4', trap: 'θ = 1 edhaavadhu oru input on-aanaale fire: adhu OR.' } },
  { lv: 'b', q: `A neuron fires when ${T(R`\mathbf{w}\cdot\mathbf{x} \ge 3.5`)}. Written as ${T(R`\mathbf{w}\cdot\mathbf{x} + b \ge 0`)}, what is <b>b</b>?`, ans: -3.5, tol: 0.001, unit: '', hint: 'Move the threshold to the left side: b = −θ.',
    trap: v => Math.abs(v - 3.5) < 0.002 ? 'The sign is wrong: subtracting 3.5 from both sides gives b = −3.5.' : '',
    steps: [['Subtract θ from both sides.', R`\mathbf{w}\cdot\mathbf{x} - 3.5 \ge 0`], ['Read b.', R`b = -3.5`]], answer: 'b = −3.5',
    tg: { q: `${T(R`\mathbf{w}\cdot\mathbf{x} \ge 3.5`)}-na oru neuron fire aagum. ${T(R`\mathbf{w}\cdot\mathbf{x} + b \ge 0`)}-aa ezhudhuna <b>b</b> enna?`, hint: 'Threshold-a left side-ku kondu vaanga: b = −θ.', steps: ['Rendu pakkamum θ kazhinga.', 'b-a padinga.'], answer: 'b = −3.5', trap: 'Sign thappu: rendu pakkamum 3.5 kazhicha b = −3.5.' } },
  { lv: 'a', q: `A neuron has ${T(R`\mathbf{w} = (2, 4)`)} and ${T(R`b = -4`)}. How far is the <b>origin</b> from its decision line? (3 decimals)`, ans: 0.8944, tol: 0.002, unit: '', hint: 'Distance of the origin = |b| / ‖w‖, with ‖w‖ = √(w1² + w2²).',
    trap: v => Math.abs(v - 4) < 0.01 ? 'You did not divide by ‖w‖ = √20.' : Math.abs(v - 1) < 0.01 || Math.abs(v - 2) < 0.01 ? 'That is an intercept (where the line cuts an axis), not the perpendicular distance.' : Math.abs(v - 0.6667) < 0.01 ? 'Divide by the length √(2² + 4²), not by 2 + 4.' : '',
    steps: [['Length of w.', R`\|\mathbf{w}\| = \sqrt{4 + 16} = \sqrt{20} = 4.472`], ['Distance.', R`\frac{|b|}{\|\mathbf{w}\|} = \frac{4}{4.472} = 0.894`]], answer: '0.894',
    tg: { q: `Oru neuron-ku ${T(R`\mathbf{w} = (2, 4)`)}, ${T(R`b = -4`)}. Adhoda decision line-la irundhu <b>origin</b> evlo dhooram? (3 decimals)`, hint: 'Origin distance = |b| / ‖w‖, ‖w‖ = √(w1² + w2²).', steps: ['w-oda length.', 'Distance.'], answer: '0.894', trap: '‖w‖ = √20-aal divide pannala.' } },
  { lv: 'a', q: 'Arun\'s cricket neuron has weights (2, 4, 1). If he lowers his threshold from 5 to <b>θ = 3</b>, on how many of the 8 possible Sundays does he go?', ans: 5, tol: 0, unit: 'Sundays', hint: 'The 8 weighted sums are 0, 1, 2, …, 7 (all different). Count those ≥ 3.',
    trap: v => v === 3 ? '3 is the answer for θ = 5. With θ = 3 the sums 3 and 4 also fire.' : v === 4 ? 'Include the sum exactly equal to 3 (≥, not >).' : '',
    steps: [['Weighted sums of the 8 Sundays.', R`0, 1, 2, 3, 4, 5, 6, 7`], ['Those ≥ 3.', R`3, 4, 5, 6, 7 \Rightarrow 5`]], answer: '5 Sundays (including weather + friends with no money)',
    tg: { q: 'Arun-oda cricket neuron weights (2, 4, 1). Threshold-a 5-la irundhu <b>θ = 3</b>-ku korachaa, 8 possible Sundays-la evlo Sundays povaan?', hint: '8 weighted sums 0, 1, 2, …, 7 (ellam vera vera). ≥ 3 aanadha ennunga.', steps: ['8 Sundays-oda weighted sums.', '≥ 3 aanadhu.'], answer: '5 Sundays (kaasu illaama weather + friends-um serthu)', trap: '3 = θ = 5-ku answer. θ = 3-la sums 3, 4-um fire aagum.' } },
  { lv: 'a', q: `${T(R`\mathbf{x} = (0.5, -1, 2)`)}, ${T(R`\mathbf{w} = (0.4, 0.6, -0.2)`)}, ${T(R`b = 0.3`)}. Find <b>z</b>.`, ans: -0.5, tol: 0.001, unit: '', hint: 'Three products: 0.4 × 0.5, 0.6 × (−1), (−0.2) × 2. Add them and b.',
    trap: v => Math.abs(v + 0.8) < 0.002 ? 'You forgot to add b = 0.3.' : Math.abs(v - 0.3) < 0.002 ? 'Two products are negative: 0.6 × (−1) = −0.6 and (−0.2) × 2 = −0.4.' : '',
    steps: [['Products.', R`0.2,\ -0.6,\ -0.4`], ['Sum and bias.', R`z = 0.2 - 0.6 - 0.4 + 0.3 = -0.5`]], answer: 'z = −0.5 (so y = 0)',
    tg: { q: `${T(R`\mathbf{x} = (0.5, -1, 2)`)}, ${T(R`\mathbf{w} = (0.4, 0.6, -0.2)`)}, ${T(R`b = 0.3`)}. <b>z</b> kandupidinga.`, hint: 'Moonu products: 0.4 × 0.5, 0.6 × (−1), (−0.2) × 2. Avangala b-oda add pannunga.', steps: ['Products.', 'Sum, bias.'], answer: 'z = −0.5 (so y = 0)', trap: 'b = 0.3 add panna marandhutteenga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'The cricket neuron on one Sunday', q: 'w = (2, 4, 1), b = −5, step activation. Sunday: clear sky, no money, friends coming: x = (1, 0, 1).',
    steps: [{ l: 'Weather product:', pre: R`w_1x_1 =`, ans: 2, tol: 0, hint: '2 × 1.' },
      { l: 'Money product:', pre: R`w_2x_2 =`, ans: 0, tol: 0, hint: '4 × 0.' },
      { l: 'Friends product:', pre: R`w_3x_3 =`, ans: 1, tol: 0, hint: '1 × 1.' },
      { l: 'Net input:', pre: R`z = 2 + 0 + 1 - 5 =`, ans: -2, tol: 0, hint: 'Add the products and the bias −5.' },
      { l: 'Output:', pre: R`y =`, ans: 0, tol: 0, hint: 'z < 0, so the step gives 0.' }],
    answer: 'z = −2, y = 0: stay home.',
    tg: { t: 'Oru Sunday-la cricket neuron', q: 'w = (2, 4, 1), b = −5, step activation. Sunday: clear sky, kaasu illa, friends varaanga: x = (1, 0, 1).',
      steps: ['Weather product:', 'Money product:', 'Friends product:', 'Net input:', 'Output:'],
      hints: ['2 × 1.', '4 × 0.', '1 × 1.', 'Products-um bias −5-um add pannunga.', 'z < 0, so step 0 kudukkum.'], answer: 'z = −2, y = 0: veetla.' } },
  { lv: 'a', t: 'Check the AND design', q: 'w = (1, 1), b = −1.5. Find z at the corners, the length of w and the margin (smallest |z| / ‖w‖).',
    steps: [{ l: 'z at (0, 0):', pre: R`z(0,0) =`, ans: -1.5, tol: 0.001, hint: 'Only the bias.' },
      { l: 'z at (0, 1):', pre: R`z(0,1) =`, ans: -0.5, tol: 0.001, hint: '0 + 1 − 1.5.' },
      { l: 'z at (1, 1):', pre: R`z(1,1) =`, ans: 0.5, tol: 0.001, hint: '1 + 1 − 1.5.' },
      { l: 'Length of w:', pre: R`\|\mathbf{w}\| = \sqrt{2} =`, ans: 1.4142, tol: 0.002, hint: '√(1² + 1²).' },
      { l: 'Margin:', pre: R`\frac{0.5}{1.414} =`, ans: 0.3536, tol: 0.002, hint: 'The smallest |z| is 0.5.' }],
    answer: 'z = −1.5, −0.5, −0.5, 0.5 (signs match AND); ‖w‖ = 1.414; margin 0.354.',
    tg: { t: 'AND design-a check pannunga', q: 'w = (1, 1), b = −1.5. Corners-la z, w-oda length, margin (chinna |z| / ‖w‖) kandupidinga.',
      steps: ['(0, 0)-la z:', '(0, 1)-la z:', '(1, 1)-la z:', 'w-oda length:', 'Margin:'],
      hints: ['Bias mattum.', '0 + 1 − 1.5.', '1 + 1 − 1.5.', '√(1² + 1²).', 'Chinna |z| = 0.5.'], answer: 'z = −1.5, −0.5, −0.5, 0.5 (signs AND-oda match); ‖w‖ = 1.414; margin 0.354.' } },
  { lv: 'a', t: 'Geometry of a decision line', q: 'A neuron has w = (3, 4) and b = −12. Work out its decision line.',
    steps: [{ l: 'Where the line cuts the x1-axis (put x2 = 0):', pre: R`x_1 =`, ans: 4, tol: 0.001, hint: '3x1 − 12 = 0.' },
      { l: 'Where it cuts the x2-axis (put x1 = 0):', pre: R`x_2 =`, ans: 3, tol: 0.001, hint: '4x2 − 12 = 0.' },
      { l: 'Length of w:', pre: R`\|\mathbf{w}\| =`, ans: 5, tol: 0.001, hint: '√(9 + 16).' },
      { l: 'Distance of the origin from the line:', pre: R`|b| / \|\mathbf{w}\| =`, ans: 2.4, tol: 0.001, hint: '12 ÷ 5.' },
      { l: 'z at the point (1, 1):', pre: R`z(1, 1) =`, ans: -5, tol: 0.001, hint: '3 + 4 − 12.' },
      { l: 'Output at (1, 1):', pre: R`y =`, ans: 0, tol: 0, hint: 'z is negative.' }],
    answer: 'Intercepts (4, 0) and (0, 3); ‖w‖ = 5; the origin is 2.4 from the line; (1, 1) gives z = −5, y = 0.',
    tg: { t: 'Oru decision line-oda geometry', q: 'Oru neuron-ku w = (3, 4), b = −12. Adhoda decision line-a work out pannunga.',
      steps: ['Line x1-axis-a vettura idam (x2 = 0):', 'x2-axis-a vettura idam (x1 = 0):', 'w-oda length:', 'Line-la irundhu origin-oda distance:', '(1, 1) point-la z:', '(1, 1)-la output:'],
      hints: ['3x1 − 12 = 0.', '4x2 − 12 = 0.', '√(9 + 16).', '12 ÷ 5.', '3 + 4 − 12.', 'z negative.'], answer: 'Intercepts (4, 0), (0, 3); ‖w‖ = 5; origin line-la irundhu 2.4; (1, 1) z = −5, y = 0.' } },
];

/* ---------- Try it yourself ---------- */
const PUMP_IN = `3 1 -4
-4
4
0.9 3.4 0
0.2 3.0 0
0.8 3.6 1
0.5 2.6 0`;
const PUMP_IN2 = `1 1 1
-2
3
1 1 0
0 0 1
1 1 1`;
const ROWS_PY = "[(0, 0), (0, 1), (1, 0), (1, 1)]";
const TRYIT = [
  { label: 'Basic', title: 'The net input z', task: 'Complete <code>net_input(x, w, b)</code>: return z = w1·x1 + … + wn·xn + b for lists of any length. Use a loop (or <code>zip</code>). The checks also call it with other numbers.',
    starter: `def net_input(x, w, b):
    # start z at b, then add w[i] * x[i] for every input
    z = 0
    return z

print("z =", net_input([1, 1, 0], [2, 4, 1], -5))`, input: '',
    tests: [['cricket (1, 1, 0) → z = 1', 'net_input([1, 1, 0], [2, 4, 1], -5) == 1'], ['2 inputs: z = 0.3', "isinstance(net_input([2, 1], [0.6, -0.4], -0.5), (int, float)) and abs(net_input([2, 1], [0.6, -0.4], -0.5) - 0.3) < 1e-9"], ['3 inputs: z = −0.5', "isinstance(net_input([0.5, -1, 2], [0.4, 0.6, -0.2], 0.3), (int, float)) and abs(net_input([0.5, -1, 2], [0.4, 0.6, -0.2], 0.3) + 0.5) < 1e-9"], ['the bias is added (all inputs 0 → z = b)', 'net_input([0, 0, 0], [5, 5, 5], 2.5) == 2.5'], ['prints z = 1', /z = 1\s*$/]],
    hint: 'z = b → for i in range(len(x)): z = z + w[i] * x[i] → return z',
    sol: `def net_input(x, w, b):
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    return z

print("z =", net_input([1, 1, 0], [2, 4, 1], -5))`,
    tg: { task: '<code>net_input(x, w, b)</code>-a complete pannunga: endha length lists-kkum z = w1·x1 + … + wn·xn + b return pannanum. Loop (illa <code>zip</code>) use pannunga. Checks vera numbers-oda-um call pannum.', plan: 'z-a b-la start pannunga → ovvoru i-kkum w[i] * x[i] add → z return.', hint: 'z = b → for i in range(len(x)): z = z + w[i] * x[i] → return z' } },

  { label: 'Basic', title: 'Step activation and the full neuron', task: 'Write <code>step(z)</code> (1 if z ≥ 0, else 0) and <code>neuron(x, w, b)</code> that returns <code>step</code> of the net input. The program prints Arun\'s decision for the Sunday (0, 1, 1), where z is exactly 0.',
    starter: `def step(z):
    # 1 if z >= 0 else 0
    return None

def neuron(x, w, b):
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    # apply the activation
    return None

print("decision:", neuron([0, 1, 1], [2, 4, 1], -5))`, input: '',
    tests: [['step(0) is 1 (≥, not >)', 'step(0) == 1'], ['step(−0.1) is 0', 'step(-0.1) == 0 and step(-0.1) is not None'], ['step(3) is 1', 'step(3) == 1'], ['neuron: AND corners with w = (1, 1), b = −1.5', "[neuron(list(x), [1, 1], -1.5) for x in " + ROWS_PY + "] == [0, 0, 0, 1]"], ['prints decision: 1', /decision: 1\s*$/]],
    hint: 'def step(z): return 1 if z >= 0 else 0 · in neuron: return step(z)',
    sol: `def step(z):
    return 1 if z >= 0 else 0

def neuron(x, w, b):
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    return step(z)

print("decision:", neuron([0, 1, 1], [2, 4, 1], -5))`,
    tg: { task: '<code>step(z)</code> (z ≥ 0-na 1, illa-na 0), net input-oda <code>step</code>-a return pannura <code>neuron(x, w, b)</code> ezhudhunga. Program Sunday (0, 1, 1)-ku Arun-oda mudivu print pannum; anga z sariyaa 0.', plan: 'step: ≥ vechu oru line → neuron-la kadaisiya return step(z).', hint: 'def step(z): return 1 if z >= 0 else 0 · neuron-la: return step(z)' } },

  { label: 'Basic', title: 'A McCulloch–Pitts neuron', task: 'Complete <code>mp_neuron(x, weights, theta)</code>: inputs are 0/1, weights are +1 (excitatory) or −1 (inhibitory); return 1 if the weighted sum is <b>≥ theta</b>, else 0. The program prints the truth table of the OR neuron (+1, +1, θ = 1).',
    starter: `def mp_neuron(x, weights, theta):
    # total = sum of weights[i] * x[i]; fire if total >= theta
    return None

for x1 in [0, 1]:
    for x2 in [0, 1]:
        print(x1, x2, "->", mp_neuron([x1, x2], [1, 1], 1))`, input: '',
    tests: [['AND (1, 1; θ = 2)', "[mp_neuron(list(x), [1, 1], 2) for x in " + ROWS_PY + "] == [0, 0, 0, 1]"], ['NAND (−1, −1; θ = −1)', "[mp_neuron(list(x), [-1, -1], -1) for x in " + ROWS_PY + "] == [1, 1, 1, 0]"], ['NOT (−1; θ = 0)', '[mp_neuron([0], [-1], 0), mp_neuron([1], [-1], 0)] == [1, 0]'], ['3-input majority (θ = 2)', 'mp_neuron([1, 0, 1], [1, 1, 1], 2) == 1 and mp_neuron([1, 0, 0], [1, 1, 1], 2) == 0'], ['prints the OR table', /0 0 -> 0\s+0 1 -> 1\s+1 0 -> 1\s+1 1 -> 1/]],
    hint: 'total = 0 → for xi, wi in zip(x, weights): total = total + wi * xi → return 1 if total >= theta else 0',
    sol: `${PY_MP}

for x1 in [0, 1]:
    for x2 in [0, 1]:
        print(x1, x2, "->", mp_neuron([x1, x2], [1, 1], 1))`,
    tg: { task: '<code>mp_neuron(x, weights, theta)</code>-a complete pannunga: inputs 0/1, weights +1 (excitatory) illa −1 (inhibitory); weighted sum <b>≥ theta</b>-na 1, illa-na 0 return. Program OR neuron (+1, +1, θ = 1)-oda truth table print pannum.', plan: 'total = 0 → zip(x, weights)-la ovvoru jodikkum wi * xi add → total ≥ theta compare.', hint: 'total = 0 → for xi, wi in zip(x, weights): total = total + wi * xi → return 1 if total >= theta else 0' } },

  { label: 'Challenge', title: 'Design four gates by hand', task: 'The dictionary <code>DESIGNS</code> holds <code>(weights, bias)</code> for a step neuron. Replace the zeros so that the neurons compute <b>AND, OR, NAND and NOR</b>. Every corner must also be at least 0.1 away from z = 0 (no corner exactly on the line).',
    starter: `def neuron(x, w, b):
    z = b + sum(wi * xi for wi, xi in zip(w, x))
    return 1 if z >= 0 else 0

DESIGNS = {
    "AND":  ([0, 0], 0),
    "OR":   ([0, 0], 0),
    "NAND": ([0, 0], 0),
    "NOR":  ([0, 0], 0),
}
for name, (w, b) in DESIGNS.items():
    print(name, [neuron([x1, x2], w, b) for x1 in [0, 1] for x2 in [0, 1]])`, input: '',
    tests: [['AND gives 0 0 0 1', "[neuron(list(x), *DESIGNS['AND']) for x in " + ROWS_PY + "] == [0, 0, 0, 1]"], ['OR gives 0 1 1 1', "[neuron(list(x), *DESIGNS['OR']) for x in " + ROWS_PY + "] == [0, 1, 1, 1]"], ['NAND gives 1 1 1 0', "[neuron(list(x), *DESIGNS['NAND']) for x in " + ROWS_PY + "] == [1, 1, 1, 0]"], ['NOR gives 1 0 0 0', "[neuron(list(x), *DESIGNS['NOR']) for x in " + ROWS_PY + "] == [1, 0, 0, 0]"], ['no corner within 0.1 of z = 0', "all(abs(DESIGNS[g][1] + DESIGNS[g][0][0] * a + DESIGNS[g][0][1] * c) >= 0.1 for g in DESIGNS for a in (0, 1) for c in (0, 1))"]],
    hint: 'AND ([1, 1], -1.5), OR ([1, 1], -0.5); NAND and NOR: negate the weights and the bias of AND and OR.',
    sol: `def neuron(x, w, b):
    z = b + sum(wi * xi for wi, xi in zip(w, x))
    return 1 if z >= 0 else 0

DESIGNS = {
    "AND":  ([1, 1], -1.5),
    "OR":   ([1, 1], -0.5),
    "NAND": ([-1, -1], 1.5),
    "NOR":  ([-1, -1], 0.5),
}
for name, (w, b) in DESIGNS.items():
    print(name, [neuron([x1, x2], w, b) for x1 in [0, 1] for x2 in [0, 1]])`,
    tg: { task: '<code>DESIGNS</code> dictionary step neuron-ku <code>(weights, bias)</code> vechirukku. Zeros-a maathi neurons <b>AND, OR, NAND, NOR</b> compute panna vekkanum. Ovvoru corner-um z = 0-la irundhu kammiyaa 0.1 dhooram irukkanum (endha corner-um line mela koodaadhu).', plan: 'Modhalla AND: (1, 1) mattum fire → b = −1.5. OR: (0, 0) mattum fire illa → b = −0.5. NAND, NOR: AND, OR-oda weights, bias-a negate.', hint: 'AND ([1, 1], -1.5), OR ([1, 1], -0.5); NAND, NOR: AND, OR-oda weights, bias-a negate pannunga.' } },

  { label: 'Challenge', title: 'Vectorised neuron with numpy', task: 'Write <code>predict(X, w, b)</code>: <code>X</code> is a numpy array with one example per row. Return a numpy array of <b>integers</b> 0/1, one per row, with no Python loop (<code>X @ w + b</code>, then <code>.astype(int)</code>).',
    starter: `import numpy as np
from itertools import product

def predict(X, w, b):
    # z = X @ w + b, then 1 where z >= 0
    return np.zeros(len(X))

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
print(predict(X, np.array([1, 1]), -1.5))`, input: '',
    tests: [['AND corners → [0 0 0 1]', "predict(np.array(" + ROWS_PY.replace(/\(/g, '[').replace(/\)/g, ']') + "), np.array([1, 1]), -1.5).tolist() == [0, 0, 0, 1]"], ['returns integers, not floats or True/False', "predict(np.array([[0, 1], [1, 1]]), np.array([1, 1]), -0.5).dtype.kind == 'i'"], ['cricket: 3 of the 8 Sundays', "int(predict(np.array(list(product([0, 1], repeat=3))), np.array([2, 4, 1]), -5).sum()) == 3"], ['z = 0 counts as 1', "predict(np.array([[1, 1]]), np.array([1, -1]), 0).tolist() == [1]"], ['prints [0 0 0 1]', /\[0 0 0 1\]/]],
    hint: 'return (X @ w + b >= 0).astype(int)',
    sol: `import numpy as np
from itertools import product

def predict(X, w, b):
    return (X @ w + b >= 0).astype(int)

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
print(predict(X, np.array([1, 1]), -1.5))`,
    tg: { task: '<code>predict(X, w, b)</code> ezhudhunga: <code>X</code> numpy array, row-ku oru example. Ovvoru row-kkum oru 0/1 <b>integer</b>-aa numpy array return pannanum, Python loop illaama (<code>X @ w + b</code>, appuram <code>.astype(int)</code>).', plan: 'z = X @ w + b (ella rows-um ore neraththula) → z >= 0 (True/False array) → astype(int).', hint: 'return (X @ w + b >= 0).astype(int)' } },

  { label: 'Real-world', title: 'A smart irrigation pump', story: 'A farmer in Thanjavur wants the water pump to switch itself on. A small controller reads three numbers for each field: <b>soil dryness</b> (0 = wet, 1 = very dry), <b>temperature ÷ 10</b> (34 °C → 3.4) and <b>rain forecast</b> (1 = rain expected). One neuron decides: weights (3, 1, −4), bias −4.',
    task: 'Read the weights (line 1), the bias (line 2), the number of fields n (line 3) and n lines of three numbers. For each field print <code>Field k: ON</code> or <code>Field k: OFF</code> (ON when z ≥ 0), then <code>Pump ON in a of n fields</code>. The second check uses different weights.',
    starter: `w = [float(v) for v in input().split()]
b = float(input())
n = int(input())
on = 0
for k in range(n):
    x = [float(v) for v in input().split()]
    # compute z = w . x + b and decide
    print(f"Field {k + 1}: OFF")
print(f"Pump ON in {on} of {n} fields")`, input: PUMP_IN,
    tests: [['field 1 is ON (z = 2.1)', /Field 1: ON/], ['field 2 is OFF (z = −0.4)', /Field 2: OFF/], ['field 3 is OFF: rain expected (z = −2)', /Field 3: OFF/], ['field 4 is ON (z = 0.1)', /Field 4: ON/], ['summary 2 of 4', /Pump ON in 2 of 4 fields/], ['other weights: summary 2 of 3', /Field 1: ON[\s\S]*Field 2: OFF[\s\S]*Pump ON in 2 of 3 fields/, PUMP_IN2]],
    hint: 'z = b; for i in range(len(x)): z = z + w[i] * x[i]; if z >= 0: print ON and on = on + 1, else print OFF.',
    sol: `w = [float(v) for v in input().split()]
b = float(input())
n = int(input())
on = 0
for k in range(n):
    x = [float(v) for v in input().split()]
    z = b
    for i in range(len(x)):
        z = z + w[i] * x[i]
    if z >= 0:
        on = on + 1
        print(f"Field {k + 1}: ON")
    else:
        print(f"Field {k + 1}: OFF")
print(f"Pump ON in {on} of {n} fields")`,
    tg: { story: 'Thanjavur-la oru vivasaayi water pump thaanaa on aaganum nu virumburaaru. Oru chinna controller ovvoru field-kkum moonu numbers padikkum: <b>soil dryness</b> (0 = eeram, 1 = romba kaanju), <b>temperature ÷ 10</b> (34 °C → 3.4), <b>mazhai forecast</b> (1 = mazhai varum). Oru neuron decide pannum: weights (3, 1, −4), bias −4.',
      task: 'Weights (line 1), bias (line 2), fields ennikkai n (line 3), appuram moonu numbers irukura n lines padinga. Ovvoru field-kkum <code>Field k: ON</code> illa <code>Field k: OFF</code> print pannunga (z ≥ 0-na ON), kadaisiya <code>Pump ON in a of n fields</code>. Rendaavadhu check vera weights use pannum.',
      plan: 'Input padikkura lines already irukku → ovvoru field-kkum z = b + Σ w[i] x[i] → z ≥ 0-na ON print panni count + 1, illa-na OFF → kadaisiya summary.', hint: 'z = b; for i in range(len(x)): z = z + w[i] * x[i]; z >= 0-na ON print panni on = on + 1, illa-na OFF.' } },

  { label: 'Project', title: 'A neuron toolkit: truth tables, gate finder, margin and a weight search', story: 'Put the whole topic together in one program: compute a neuron, list its truth table for any number of binary inputs, recognise which 2-input gate it is, measure its margin, and search a grid of weights for a target gate. The search shows for itself that XOR has no single-neuron solution.',
    task: 'Complete five functions. <code>neuron(x, w, b)</code> → 0/1 (step, z ≥ 0). <code>truth_table(w, b)</code> → list of outputs for all binary inputs in the order of <code>itertools.product([0, 1], repeat=len(w))</code>. <code>which_gate(w, b)</code> → "AND", "OR", "NAND", "NOR" or "OTHER" (2 inputs). <code>margin(w, b)</code> → smallest |z| / ‖w‖ over all binary inputs, rounded to 3 decimals. <code>find_weights(target)</code> → the first <code>(w1, w2, b)</code> on the grid w1, w2 ∈ {−2, …, 2}, b ∈ {−2.5, −1.5, …, 2.5} (loops in that order) whose truth table equals <code>target</code>, or <code>None</code>.',
    starter: `import math
from itertools import product

GATES = {"AND": [0, 0, 0, 1], "OR": [0, 1, 1, 1], "NAND": [1, 1, 1, 0], "NOR": [1, 0, 0, 0]}

def neuron(x, w, b):
    return None

def truth_table(w, b):
    # one output per input in product([0, 1], repeat=len(w))
    return []

def which_gate(w, b):
    return "OTHER"

def margin(w, b):
    return 0

def find_weights(target):
    # for w1 in -2..2, for w2 in -2..2, for b in -2.5, -1.5, ..., 2.5
    return None

print("AND design:", truth_table([1, 1], -1.5), which_gate([1, 1], -1.5), "margin", margin([1, 1], -1.5))
print("Majority of 3:", truth_table([1, 1, 1], -2))
print("Found for OR:", find_weights([0, 1, 1, 1]))
print("XOR:", find_weights([0, 1, 1, 0]) or "no single neuron can do it")`, input: '',
    tests: [['truth_table AND', "truth_table([1, 1], -1.5) == [0, 0, 0, 1]"], ['truth_table with 3 inputs (majority)', "truth_table([1, 1, 1], -2) == [0, 0, 0, 1, 0, 1, 1, 1]"], ['which_gate NAND, OR and OTHER', "which_gate([-1, -1], 1.5) == 'NAND' and which_gate([1, 1], -0.5) == 'OR' and which_gate([1, -1], 0) == 'OTHER'"], ['margin of AND = 0.354', "margin([1, 1], -1.5) == 0.354 and margin([2, 4], -5) == round(1 / math.sqrt(20), 3)"], ['find_weights finds a NOR design', "isinstance(find_weights([1, 0, 0, 0]), tuple) and truth_table(list(find_weights([1, 0, 0, 0])[:2]), find_weights([1, 0, 0, 0])[2]) == [1, 0, 0, 0]"], ['find_weights gives None for XOR', "find_weights([0, 1, 1, 0]) is None and find_weights([0, 0, 0, 1]) is not None"], ['prints the XOR verdict', /XOR: no single neuron can do it/]],
    hint: 'neuron: z = b + Σ w·x. truth_table: [neuron(list(x), w, b) for x in product([0, 1], repeat=len(w))]. which_gate: compare the table with each GATES value. margin: min(abs(z)) / math.sqrt(Σ w²). find_weights: three nested loops, b = k + 0.5 for k in range(-3, 3).',
    sol: `import math
from itertools import product

GATES = {"AND": [0, 0, 0, 1], "OR": [0, 1, 1, 1], "NAND": [1, 1, 1, 0], "NOR": [1, 0, 0, 0]}

def neuron(x, w, b):
    z = b + sum(wi * xi for wi, xi in zip(w, x))
    return 1 if z >= 0 else 0

def truth_table(w, b):
    return [neuron(list(x), w, b) for x in product([0, 1], repeat=len(w))]

def which_gate(w, b):
    table = truth_table(w, b)
    for name, outs in GATES.items():
        if table == outs:
            return name
    return "OTHER"

def margin(w, b):
    length = math.sqrt(sum(wi * wi for wi in w))
    zs = [b + sum(wi * xi for wi, xi in zip(w, x)) for x in product([0, 1], repeat=len(w))]
    return round(min(abs(z) for z in zs) / length, 3)

def find_weights(target):
    for w1 in range(-2, 3):
        for w2 in range(-2, 3):
            for k in range(-3, 3):
                b = k + 0.5
                if truth_table([w1, w2], b) == target:
                    return (w1, w2, b)
    return None

print("AND design:", truth_table([1, 1], -1.5), which_gate([1, 1], -1.5), "margin", margin([1, 1], -1.5))
print("Majority of 3:", truth_table([1, 1, 1], -2))
print("Found for OR:", find_weights([0, 1, 1, 1]))
print("XOR:", find_weights([0, 1, 1, 0]) or "no single neuron can do it")`,
    tg: { story: 'Mottha topic-ayum oru program-aa serunga: neuron compute pannunga, endha number of binary inputs-kkum truth table list pannunga, adhu endha 2-input gate nu kandupidinga, margin measure pannunga, target gate-ku weights grid-la thedunga. XOR-ku oru neuron solution illa nu search thaane kaattum.',
      task: 'Anju functions complete pannunga. <code>neuron(x, w, b)</code> → 0/1 (step, z ≥ 0). <code>truth_table(w, b)</code> → <code>itertools.product([0, 1], repeat=len(w))</code> order-la ella binary inputs-kkum outputs list. <code>which_gate(w, b)</code> → "AND", "OR", "NAND", "NOR" illa "OTHER" (2 inputs). <code>margin(w, b)</code> → ella binary inputs-la chinna |z| / ‖w‖, 3 decimals round. <code>find_weights(target)</code> → grid w1, w2 ∈ {−2, …, 2}, b ∈ {−2.5, −1.5, …, 2.5} (andha order loops)-la truth table <code>target</code>-oda match aagura first <code>(w1, w2, b)</code>, illa-na <code>None</code>.',
      plan: '(1) neuron: z = b + Σ, step. (2) truth_table: product loop-la neuron. (3) which_gate: GATES-oda compare. (4) margin: ella corners z, |z| min ÷ length. (5) find_weights: moonu nested loops, match aanaa udane return, mudivula None.', hint: 'neuron: z = b + Σ w·x. truth_table: [neuron(list(x), w, b) for x in product([0, 1], repeat=len(w))]. which_gate: table-a ovvoru GATES value-oda compare. margin: min(abs(z)) / math.sqrt(Σ w²). find_weights: moonu nested loops, range(-3, 3)-la k-kku b = k + 0.5.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /can't multiply sequence by non-int/, en: '<b>can\'t multiply sequence by non-int</b>: <code>w * x</code> does not work on two Python <b>lists</b> (a list times a list is not defined). Multiply element by element in a loop / <code>zip</code>, or make them numpy arrays and use <code>np.dot(w, x)</code>.', tg: '<b>can\'t multiply sequence by non-int</b>: rendu Python <b>lists</b>-la <code>w * x</code> work aagaadhu (list × list define aagala). Loop / <code>zip</code>-la element by element multiply pannunga, illa numpy arrays-aa maathi <code>np.dot(w, x)</code> use pannunga.' },
  { err: /not aligned|mismatch in its core dimension/, en: '<b>Shapes do not match</b>: the neuron needs exactly <b>one weight per input</b>. Check <code>len(w)</code> against the number of columns of X (or <code>len(x)</code>).', tg: '<b>Shapes match aagala</b>: neuron-ku <b>ovvoru input-kkum sariyaa oru weight</b> venum. <code>len(w)</code>-a X-oda columns ennikkai (illa <code>len(x)</code>)-oda check pannunga.' },
  { err: /list index out of range/, en: '<b>list index out of range</b>: probably more inputs than weights. Every <code>x[i]</code> needs a <code>w[i]</code>.', tg: '<b>list index out of range</b>: weights-a vida adhiga inputs irukkalaam. Ovvoru <code>x[i]</code>-kkum oru <code>w[i]</code> venum.' },
  { code: /if\s+z\s*>\s*0\s*[:e]|z\s*>\s*0\s+else/, en: 'This course\'s step fires when <b>z ≥ 0</b>. With <code>z &gt; 0</code> a net input of exactly 0 gives 0 (for example Arun\'s Sunday (0, 1, 1)). Use <code>&gt;=</code>.', tg: 'Indha course-la step <b>z ≥ 0</b>-na fire aagum. <code>z &gt; 0</code> use panna sariyaa 0 net input 0 kudukkum (udhaaranam Arun-oda Sunday (0, 1, 1)). <code>&gt;=</code> use pannunga.' },
  { code: /\b(b|bias)\s*=\s*(theta|threshold)\b/, en: 'The bias is the threshold with the <b>opposite sign</b>: <code>b = -theta</code>. "Fire when sum ≥ 5" means z = sum − 5.', tg: 'Bias = threshold <b>edhir sign</b>-oda: <code>b = -theta</code>. "sum ≥ 5-na fire" na z = sum − 5.' },
  { code: /sum\(\s*w\s*\)\s*\*\s*sum\(\s*x\s*\)/, en: '<code>sum(w) * sum(x)</code> is not the weighted sum. Multiply <b>each</b> input by <b>its own</b> weight first, then add: <code>sum(wi * xi for wi, xi in zip(w, x))</code>.', tg: '<code>sum(w) * sum(x)</code> weighted sum illa. <b>Ovvoru</b> input-ayum <b>adhoda</b> weight-aal modhalla multiply panni appuram add: <code>sum(wi * xi for wi, xi in zip(w, x))</code>.' },
  { code: /return\s*\(?\s*X\s*@\s*w\s*\+\s*b\s*>=\s*0/, no: /astype/, en: 'The comparison gives a <b>True/False</b> array. Add <code>.astype(int)</code> to return 0/1 integers.', tg: 'Comparison <b>True/False</b> array kudukkum. 0/1 integers return panna <code>.astype(int)</code> serunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define an artificial neuron.', co: 'CO4', k: 'K1',
      a: 'An artificial neuron is a computing unit that takes inputs x<sub>1</sub>, …, x<sub>n</sub>, multiplies each by a weight w<sub>i</sub>, adds a bias b to get the net input ' + tex(R`z = \sum_i w_i x_i + b = \mathbf{w}\cdot\mathbf{x} + b`) + ' and produces the output y = f(z) through an activation function f (e.g. step: y = 1 if z ≥ 0, else 0). It is a simplified mathematical model of a biological neuron.',
      tg: { q: 'Artificial neuron define pannunga.', a: 'Inputs × weights + bias = z, appuram activation f(z) = y. Formula-vum step rule-um ezhudhunga, "biological neuron-oda simplified model" nu mudinga.' } },
    { q: 'Name the main parts of a biological neuron and state the function of each.', co: 'CO4', k: 'K1',
      a: '<b>Dendrites</b>: receive signals from other neurons. <b>Soma (cell body)</b>: adds up (integrates) the incoming signals. <b>Axon</b> (with the axon hillock where the threshold is checked): carries the output spike away. <b>Synapses / axon terminals</b>: junctions that pass the signal to the next neurons; their strength can change with learning.',
      tg: { q: 'Biological neuron-oda main parts, ovvonnoda velai sollunga.', a: 'Dendrites vaangum, soma add pannum, axon spike-a kondu pogum, synapse adutha neuron-ku kudukkum (strength maaralaam).' } },
    { q: 'Give any four points of analogy between a biological neuron and an artificial neuron.', co: 'CO4', k: 'K2',
      a: 'Dendrites ↔ inputs x<sub>i</sub>; synapse strength ↔ weight w<sub>i</sub> (excitatory ↔ positive, inhibitory ↔ negative); soma ↔ summation z = Σ w<sub>i</sub>x<sub>i</sub> + b; firing threshold ↔ θ (bias b = −θ); all-or-none spike ↔ step activation; axon ↔ output y.',
      tg: { q: 'Biological, artificial neuron naduvula naalu analogy points kudunga.', a: 'Dendrites ↔ x, synapse ↔ w, soma ↔ Σ, threshold ↔ θ, spike ↔ step, axon ↔ y. Naalu ezhudhunga.' } },
    { q: 'What is a McCulloch–Pitts neuron? State its firing rule.', co: 'CO4', k: 'K1',
      a: 'The first mathematical neuron model (McCulloch and Pitts, 1943). Inputs and output are binary (0/1); each input is excitatory (weight +1) or inhibitory (weight −1, or an absolute veto in the original model); there is a fixed threshold θ. Rule: ' + tex(R`y = 1 \text{ if } \sum_i w_i x_i \ge \theta, \text{ else } 0`) + '. Weights are fixed by hand; there is no learning.',
      tg: { q: 'McCulloch–Pitts neuron enna? Firing rule sollunga.', a: '1943 model; binary inputs/output; excitatory +1, inhibitory −1; threshold θ; Σ ≥ θ-na 1. Learning illa nu sollunga.' } },
    { q: 'Distinguish between excitatory and inhibitory inputs in the McCulloch–Pitts model.', co: 'CO4', k: 'K2',
      a: 'An <b>excitatory</b> input (weight +1) pushes the neuron towards firing: when it is 1 it adds 1 to the sum. An <b>inhibitory</b> input pushes it away: in the weighted form it subtracts 1; in the original 1943 model (absolute inhibition) any active inhibitory input forces y = 0 whatever the other inputs. Example: NOT uses one inhibitory input with θ = 0.',
      tg: { q: 'MP model-la excitatory, inhibitory inputs vithyaasam sollunga.', a: 'Excitatory +1, fire pakkam thallum; inhibitory −1 (illa absolute veto), thadukkum. NOT example kudunga.' } },
    { q: 'Design a McCulloch–Pitts neuron for the two-input AND function.', co: 'CO4', k: 'K3',
      a: 'Both inputs excitatory (w<sub>1</sub> = w<sub>2</sub> = 1). Sums for (0,0), (0,1), (1,0), (1,1): 0, 1, 1, 2. Only the last row must fire, so 1 &lt; θ ≤ 2 → <b>θ = 2</b>. <span class="mk">1 mark</span> Check: outputs 0, 0, 0, 1 = AND. <span class="mk">1 mark</span>',
      tg: { q: '2-input AND-ku MP neuron design pannunga.', a: 'w = 1, 1; sums 0, 1, 1, 2; θ = 2; truth table check pannunga.' } },
    { q: 'Design a McCulloch–Pitts neuron for the NOT function.', co: 'CO4', k: 'K3',
      a: 'One inhibitory input (w = −1). x = 0 → sum 0 must fire; x = 1 → sum −1 must not fire. So −1 &lt; θ ≤ 0 → <b>θ = 0</b>. <span class="mk">1 mark</span> Check: x = 0 → 0 ≥ 0 → y = 1; x = 1 → −1 &lt; 0 → y = 0. <span class="mk">1 mark</span>',
      tg: { q: 'NOT-ku MP neuron design pannunga.', a: 'Oru inhibitory input, θ = 0; x = 0 → 1, x = 1 → 0 check.' } },
    { q: 'Design a McCulloch–Pitts neuron for NAND and verify its truth table.', co: 'CO4', k: 'K3',
      a: 'Both inputs inhibitory (w = −1, −1). Sums: 0, −1, −1, −2. Only (1,1) (sum −2) must give 0, so −2 &lt; θ ≤ −1 → <b>θ = −1</b>. <span class="mk">1 mark</span> Outputs: 0 ≥ −1 → 1; −1 ≥ −1 → 1; −1 → 1; −2 &lt; −1 → 0: 1, 1, 1, 0 = NAND. <span class="mk">1 mark</span>',
      tg: { q: 'NAND-ku MP neuron design panni truth table verify pannunga.', a: 'w = −1, −1; sums 0, −1, −1, −2; θ = −1; outputs 1 1 1 0.' } },
    { q: 'State the limitations of the McCulloch–Pitts neuron.', co: 'CO4', k: 'K2',
      a: '(1) Weights and threshold are fixed by hand: it <b>cannot learn</b> from data. (2) Only binary inputs and outputs. (3) All excitatory weights are equal (+1), so inputs cannot have different importance. (4) A single unit can only realise linearly separable functions (no XOR). (5) Biologically very simplified (no timing, no graded signals).',
      tg: { q: 'MP neuron-oda limitations sollunga.', a: 'Kathukkaadhu, binary mattum, ella weights equal, XOR mudiyaadhu, biologically simple. Naalu ezhudhunga.' } },
    { q: 'Write the expression for the net input of a neuron and explain each term.', co: 'CO4', k: 'K1',
      a: tex(R`z = \sum_{i=1}^{n} w_i x_i + b = \mathbf{w}\cdot\mathbf{x} + b`) + ' — x<sub>i</sub>: i-th input (feature); w<sub>i</sub>: its weight (importance, sign = helps or hurts); b: bias (= −θ, sets how easily the neuron fires); z: net input, passed to the activation y = f(z).',
      tg: { q: 'Neuron net input expression ezhudhi ovvoru term-ayum explain pannunga.', a: 'z = Σ wᵢxᵢ + b; x input, w weight, b bias = −θ, z activation-ku pogum.' } },
    { q: 'What is the role of the bias in an artificial neuron?', co: 'CO4', k: 'K2',
      a: 'The bias shifts the firing threshold: w · x ≥ θ is the same as w · x + b ≥ 0 with b = −θ. Geometrically it moves the decision boundary away from the origin (distance |b| / ‖w‖). Without a bias the boundary must pass through the origin, so e.g. AND (which needs y = 0 at (0, 0)) would be impossible.',
      tg: { q: 'Artificial neuron-la bias-oda velai enna?', a: 'b = −θ, threshold-a nagattum; boundary-a origin-la irundhu nagattum; bias illa-na AND mudiyaadhu.' } },
    { q: 'Show that the bias can be treated as a weight on a constant input.', co: 'CO4', k: 'K2',
      a: 'Add an input x<sub>0</sub> = 1 with weight w<sub>0</sub> = b. Then ' + tex(R`z = w_0 \cdot 1 + \sum_{i=1}^{n} w_i x_i = \sum_{i=0}^{n} w_i x_i = \tilde{\mathbf{w}}\cdot\tilde{\mathbf{x}}`) + ' with augmented vectors x̃ = (1, x<sub>1</sub>, …, x<sub>n</sub>), w̃ = (b, w<sub>1</sub>, …, w<sub>n</sub>). Example: w̃ = (−5, 2, 4, 1), x̃ = (1, 1, 1, 0) → z = 1.',
      tg: { q: 'Bias-a constant input-oda weight-aa paakkalaam nu kaattunga.', a: 'x0 = 1, w0 = b; z = Σ (0 to n) wᵢxᵢ = augmented dot product. Cricket example.' } },
    { q: 'A neuron has x = (2, 1), w = (0.6, −0.4), b = −0.5 and a step activation. Find its output.', co: 'CO4', k: 'K3',
      a: tex(R`z = 0.6(2) + (-0.4)(1) - 0.5 = 1.2 - 0.4 - 0.5 = 0.3`) + ' <span class="mk">1 mark</span> z ≥ 0, so <b>y = 1</b>. <span class="mk">1 mark</span>',
      tg: { q: 'x = (2, 1), w = (0.6, −0.4), b = −0.5, step: output kandupidinga.', a: 'z = 1.2 − 0.4 − 0.5 = 0.3 → y = 1.' } },
    { q: 'Find the output of a neuron with x = (0.5, −1, 2), w = (0.4, 0.6, −0.2), b = 0.3 (step activation).', co: 'CO4', k: 'K3',
      a: tex(R`z = 0.2 - 0.6 - 0.4 + 0.3 = -0.5`) + ' <span class="mk">1 mark</span> z &lt; 0, so <b>y = 0</b>. (A sigmoid neuron would give σ(−0.5) = 0.3775.) <span class="mk">1 mark</span>',
      tg: { q: 'x = (0.5, −1, 2), w = (0.4, 0.6, −0.2), b = 0.3: output?', a: 'Products 0.2, −0.6, −0.4; z = −0.5 → y = 0.' } },
    { q: 'What is a decision boundary of a neuron?', co: 'CO4', k: 'K2',
      a: 'The set of inputs where the net input is zero: ' + tex(R`\mathbf{w}\cdot\mathbf{x} + b = 0`) + '. It separates the inputs classified 1 (z ≥ 0) from those classified 0. For 2 inputs it is a straight line, for 3 a plane, for n a hyperplane. Example: AND neuron x<sub>1</sub> + x<sub>2</sub> − 1.5 = 0.',
      tg: { q: 'Neuron-oda decision boundary enna?', a: 'w·x + b = 0 aagura inputs; 1, 0 classes-a pirikkum; line / plane / hyperplane. AND example.' } },
    { q: 'Show that the weight vector is perpendicular to the decision boundary.', co: 'CO4', k: 'K2',
      a: 'Take two points p, q on the boundary: w · p + b = 0 and w · q + b = 0. Subtracting, ' + tex(R`\mathbf{w}\cdot(\mathbf{p} - \mathbf{q}) = 0`) + ', so w is perpendicular to every direction p − q lying along the boundary. It points towards the side where z &gt; 0 (output 1).',
      tg: { q: 'Weight vector decision boundary-ku perpendicular nu kaattunga.', a: 'Boundary mela rendu points p, q; subtract panna w·(p − q) = 0 → perpendicular; w z > 0 pakkam kaattum.' } },
    { q: 'For w = (3, 4) and b = −12, find the intercepts of the decision line and its distance from the origin.', co: 'CO4', k: 'K3',
      a: 'x<sub>2</sub> = 0: 3x<sub>1</sub> = 12 → (4, 0); x<sub>1</sub> = 0: 4x<sub>2</sub> = 12 → (0, 3). <span class="mk">1 mark</span> ' + tex(R`\|\mathbf{w}\| = \sqrt{9 + 16} = 5,\quad d = \frac{|b|}{\|\mathbf{w}\|} = \frac{12}{5} = 2.4`) + ' <span class="mk">1 mark</span>',
      tg: { q: 'w = (3, 4), b = −12: decision line intercepts, origin-la irundhu distance?', a: '(4, 0), (0, 3); ‖w‖ = 5; distance 12/5 = 2.4.' } },
    { q: 'What is linear separability? Give one example of a linearly separable and one non-separable function.', co: 'CO4', k: 'K2',
      a: 'Two classes are <b>linearly separable</b> if a single straight line (plane / hyperplane) w · x + b = 0 puts all points of one class on one side and all of the other class on the other side. AND, OR, NAND are separable (e.g. AND: x<sub>1</sub> + x<sub>2</sub> − 1.5 = 0). <b>XOR</b> is not: its 1s lie on one diagonal of the square and its 0s on the other.',
      tg: { q: 'Linear separability enna? Separable, non-separable examples kudunga.', a: 'Oru line classes-a pirichaa separable; AND separable, XOR illa (diagonals).' } },
    { q: 'Why can a single neuron not realise the XOR function?', co: 'CO4', k: 'K2',
      a: 'XOR needs b &lt; 0 (row 00 → 0), w<sub>1</sub> + b ≥ 0 and w<sub>2</sub> + b ≥ 0 (rows 10, 01 → 1) and w<sub>1</sub> + w<sub>2</sub> + b &lt; 0 (row 11 → 0). Adding the middle two: w<sub>1</sub> + w<sub>2</sub> + b ≥ −b &gt; 0, contradicting the last. So no weights exist: XOR is not linearly separable. It needs two layers (e.g. AND(OR, NAND)).',
      tg: { q: 'Oru neuron XOR yen panna mudiyaadhu?', a: 'Naalu inequalities ezhudhi, naduvula rendaiyum add panni contradiction kaattunga; XOR linearly separable illa; rendu layers venum.' } },
    { q: 'List any four activation functions with their formulas.', co: 'CO4', k: 'K1',
      a: 'Step: f(z) = 1 if z ≥ 0 else 0. Sign: +1 if z ≥ 0 else −1. Sigmoid: ' + tex(R`\sigma(z) = \frac{1}{1 + e^{-z}}`) + ' (range 0 to 1). tanh: ' + tex(R`\frac{e^z - e^{-z}}{e^z + e^{-z}}`) + ' (−1 to 1). ReLU: max(0, z). Linear: f(z) = z.',
      tg: { q: 'Naalu activation functions formula-oda list pannunga.', a: 'Step, sign, sigmoid, tanh, ReLU, linear: naalu formula-oda (Topic 36 preview).' } },
  ],
  partB: [
    { q: 'Explain the structure and working of a biological neuron with a neat diagram. Bring out the analogy with an artificial neuron and outline the major milestones in the history of neural networks.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Diagram and parts</b> <span class="mk">4 marks</span> Dendrites (receive), soma with nucleus (integrate), axon hillock (threshold), axon with myelin (transmit), axon terminals and synapses (pass on). About 86 billion neurons, each with thousands of synapses.</li>
        <li><b>Working</b> <span class="mk">2 marks</span> Excitatory and inhibitory signals add up in the soma; if the total crosses the threshold the neuron fires an all-or-none spike down the axon; synapse strengths change with learning.</li>
        <li><b>Analogy table</b> <span class="mk">4 marks</span> dendrites ↔ x<sub>i</sub>; synapse ↔ w<sub>i</sub>; soma ↔ z = Σ w<sub>i</sub>x<sub>i</sub> + b; threshold ↔ θ = −b; spike ↔ step f(z); axon ↔ y; learning ↔ updating w, b. Draw the artificial neuron next to it.</li>
        <li><b>History</b> <span class="mk">3 marks</span> 1943 McCulloch–Pitts neuron; 1949 Hebb's rule; 1958 Rosenblatt's perceptron; 1960 Widrow–Hoff ADALINE; 1969 Minsky–Papert show XOR limit (AI winter); 1986 backpropagation (Rumelhart, Hinton, Williams); 2012 deep learning (AlexNet).</li></ol>`,
      tg: { q: 'Biological neuron structure, working diagram-oda; artificial neuron analogy; history milestones.', a: 'Plan: labelled diagram → signals add, threshold, spike → analogy table + artificial neuron diagram → 1943, 1949, 1958, 1960, 1969, 1986, 2012 timeline.' } },
    { q: 'Explain the McCulloch–Pitts neuron model. Design McCulloch–Pitts neurons for AND, OR, NOT and NAND, and verify each design with its truth table.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Model</b> <span class="mk">3 marks</span> Binary inputs and output; excitatory weight +1, inhibitory −1 (or absolute inhibition); threshold θ; y = 1 if Σ w<sub>i</sub>x<sub>i</sub> ≥ θ, else 0; fixed weights, no learning. Diagram.</li>
        <li><b>Design rule</b> <span class="mk">2 marks</span> max sum of rows with y = 0 &lt; θ ≤ min sum of rows with y = 1.</li>
        <li><b>AND</b> <span class="mk">2 marks</span> w = (1, 1); sums 0, 1, 1, 2; θ = 2 → 0, 0, 0, 1.</li>
        <li><b>OR</b> <span class="mk">2 marks</span> w = (1, 1); θ = 1 → 0, 1, 1, 1.</li>
        <li><b>NOT</b> <span class="mk">2 marks</span> w = −1; sums 0, −1; θ = 0 → 1, 0.</li>
        <li><b>NAND</b> <span class="mk">2 marks</span> w = (−1, −1); sums 0, −1, −1, −2; θ = −1 → 1, 1, 1, 0.</li></ol>`,
      tg: { q: 'MP neuron model explain panni AND, OR, NOT, NAND design panni truth tables-oda verify pannunga.', a: 'Plan: model + diagram + rule → θ window rule → ovvoru gate-kkum weights, sums table, θ, outputs.' } },
    { q: 'Explain the working of an artificial neuron (inputs, weights, bias, net input, activation) with a diagram. A student decides to go to a cricket match using x<sub>1</sub> = clear weather, x<sub>2</sub> = has money, x<sub>3</sub> = friends coming (each 0/1) with weights 2, 4, 1 and threshold 5. Find the decision for all 8 input combinations and interpret the weights.', marks: 15, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Diagram and terms</b> <span class="mk">4 marks</span> Inputs x<sub>i</sub>, weights w<sub>i</sub>, bias input 1 with weight b, summation z = Σ w<sub>i</sub>x<sub>i</sub> + b, activation f, output y.</li>
        <li><b>Bias</b> <span class="mk">2 marks</span> Threshold 5 → b = −5; z = 2x<sub>1</sub> + 4x<sub>2</sub> + x<sub>3</sub> − 5; y = 1 if z ≥ 0.</li>
        <li><b>Table</b> <span class="mk">6 marks</span> 000: −5 → 0; 001: −4 → 0; 010: −1 → 0; 011: 0 → 1; 100: −3 → 0; 101: −2 → 0; 110: 1 → 1; 111: 2 → 1.</li>
        <li><b>Interpretation</b> <span class="mk">3 marks</span> Goes in 3 of 8 cases; money is necessary (without it the maximum is 2 + 1 = 3 &lt; 5) but not sufficient alone (4 &lt; 5); money plus either other factor suffices. The largest weight marks the most important input; (0, 1, 1) is exactly on the threshold and still fires because of ≥.</li></ol>`,
      tg: { q: 'Artificial neuron working diagram-oda; cricket example 8 combinations-kkum mudivu, weights interpretation.', a: 'Plan: diagram + terms → b = −5, z formula → 8-row table (z, y) → kaasu kandippa venum, thaniyaa podhaadhu; (0, 1, 1) z = 0 fire.' } },
    { q: 'Explain the geometric interpretation of a single neuron. Show that the weight vector is normal to the decision boundary, derive the distance of a point from the boundary, and illustrate with the AND and OR neurons.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Boundary</b> <span class="mk">2 marks</span> w · x + b = 0: line (2-D), plane (3-D), hyperplane (n-D); z &gt; 0 side → 1, z &lt; 0 side → 0.</li>
        <li><b>Normal</b> <span class="mk">3 marks</span> For p, q on the boundary, w · (p − q) = 0 → w ⟂ boundary, pointing to z &gt; 0.</li>
        <li><b>Distance</b> <span class="mk">3 marks</span> Write x = x<sub>0</sub> + d w/‖w‖ with x<sub>0</sub> on the boundary: w · x + b = d‖w‖ → ${tex(R`d = \frac{\mathbf{w}\cdot\mathbf{x} + b}{\|\mathbf{w}\|}`)}; origin: |b| / ‖w‖.</li>
        <li><b>AND</b> <span class="mk">3 marks</span> w = (1, 1), b = −1.5: line x<sub>1</sub> + x<sub>2</sub> = 1.5, intercepts (1.5, 0), (0, 1.5); z = −1.5, −0.5, −0.5, 0.5; each corner 0.354 from the line; origin 1.061.</li>
        <li><b>OR</b> <span class="mk">2 marks</span> Same w, b = −0.5: parallel line x<sub>1</sub> + x<sub>2</sub> = 0.5; only (0, 0) on the 0 side. Changing b slides the line; changing w turns it.</li></ol>`,
      tg: { q: 'Oru neuron-oda geometric interpretation: w normal, point distance derive, AND, OR illustrate.', a: 'Plan: boundary definition → p, q proof → distance derivation → AND numbers + diagram → OR parallel line.' } },
    { q: 'Prove that the XOR function cannot be realised by a single neuron. Show how a network of three neurons realises XOR; give all weights and biases and verify with a truth table.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Picture</b> <span class="mk">2 marks</span> 1s at (0, 1), (1, 0), 0s at (0, 0), (1, 1): crossing diagonals, no single line separates them.</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> b &lt; 0; w<sub>2</sub> + b ≥ 0; w<sub>1</sub> + b ≥ 0; w<sub>1</sub> + w<sub>2</sub> + b &lt; 0. Adding the 2nd and 3rd: w<sub>1</sub> + w<sub>2</sub> + b ≥ −b &gt; 0, contradicting the 4th.</li>
        <li><b>Network</b> <span class="mk">3 marks</span> h<sub>1</sub> = OR: w = (1, 1), b = −0.5; h<sub>2</sub> = NAND: w = (−1, −1), b = 1.5; y = AND(h<sub>1</sub>, h<sub>2</sub>): w = (1, 1), b = −1.5. Diagram with a hidden layer.</li>
        <li><b>Verification</b> <span class="mk">3 marks</span> (0,0): h = (0, 1) → z = −0.5 → 0; (0,1): (1, 1) → 0.5 → 1; (1,0): (1, 1) → 1; (1,1): (1, 0) → −0.5 → 0.</li>
        <li><b>Significance</b> <span class="mk">1 mark</span> Minsky–Papert (1969); multi-layer networks trained by backpropagation (Unit V) overcome it.</li></ol>`,
      tg: { q: 'XOR oru neuron-la mudiyaadhu nu prove panni, moonu neurons network-la weights-oda XOR verify pannunga.', a: 'Plan: diagonals picture → naalu inequalities contradiction → OR, NAND hidden, AND output weights → 4-row table h1, h2, z, y → 1969, Unit V.' } },
    { q: 'Explain the role of the threshold and the bias in an artificial neuron. Derive the augmented (bias-as-weight) form. Show why a neuron without bias cannot compute AND, and explain with an example how changing only the bias changes the behaviour of a neuron.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Threshold to bias</b> <span class="mk">3 marks</span> w · x ≥ θ ⇔ w · x − θ ≥ 0 ⇔ w · x + b ≥ 0 with b = −θ.</li>
        <li><b>Augmented form</b> <span class="mk">3 marks</span> x<sub>0</sub> = 1, w<sub>0</sub> = b: z = Σ<sub>i=0</sub><sup>n</sup> w<sub>i</sub>x<sub>i</sub> = w̃ · x̃; the bias is learnt like any weight.</li>
        <li><b>No bias</b> <span class="mk">3 marks</span> z = w · x; at (0, 0) z = 0 ≥ 0 → y = 1 for every w, but AND needs 0; geometrically the line must pass through the origin.</li>
        <li><b>Changing the bias</b> <span class="mk">4 marks</span> Cricket neuron w = (2, 4, 1): the 8 weighted sums are 0 … 7; θ ≤ 0 → fires always; θ = 3 → 5 cases (even without money); θ = 5 → 3 cases (money needed); θ = 7 → 1 case; θ &gt; 7 → never. Also AND (b = −1.5) → OR (b = −0.5) with the same w: the line slides parallel.</li></ol>`,
      tg: { q: 'Threshold, bias role; augmented form derive; bias illaama AND yen mudiyaadhu; bias mattum maathuna enna aagum example.', a: 'Plan: b = −θ derivation → x0 = 1 form → (0, 0)-la z = 0 argument → cricket θ table (always / 5 / 3 / 1 / never) + AND → OR.' } },
    { q: 'Write Python programs to implement an artificial neuron (a) with plain lists and loops and (b) in vectorised form with numpy for many inputs at once. Trace program (a) for x = (1, 1, 0), w = (2, 4, 1), b = −5, and explain the advantage of (b).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>(a) Lists</b> <span class="mk">4 marks</span> <code>def neuron(x, w, b): z = b; for i in range(len(x)): z = z + w[i] * x[i]; return 1 if z &gt;= 0 else 0</code>.</li>
        <li><b>Trace</b> <span class="mk">3 marks</span> z = −5 → i = 0: −3 → i = 1: 1 → i = 2: 1; 1 ≥ 0 → returns 1.</li>
        <li><b>(b) numpy</b> <span class="mk">4 marks</span> <code>X = np.array([...]); y = (X @ w + b &gt;= 0).astype(int)</code>; for AND rows with w = (1, 1), b = −1.5: z = [−1.5, −0.5, −0.5, 0.5], y = [0 0 0 1].</li>
        <li><b>Advantage</b> <span class="mk">2 marks</span> One matrix product handles every example; no Python loop, much faster (optimised C code), shorter and closer to the maths z = Xw + b; the same form extends to layers of neurons (W x + b).</li></ol>`,
      tg: { q: 'Neuron-a lists-la, numpy vectorised-aa Python-la ezhudhi, (a)-va trace panni (b)-oda advantage sollunga.', a: 'Plan: neuron function code → z −5, −3, 1, 1 trace → X @ w + b, astype(int), AND output → speed, short, layer form.' } },
    { q: 'Compare the McCulloch–Pitts neuron with the modern artificial neuron. Design single neurons for (i) the 3-input majority function and (ii) a committee rule where the chairperson (x<sub>1</sub>) must agree and at least one of the other two members must agree. Verify both with truth tables.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Comparison</b> <span class="mk">4 marks</span> MP: binary inputs/outputs, weights ±1 fixed, threshold set by hand, no learning, only step. Modern: real inputs, real weights and bias, learnt from data (perceptron, delta rule), any activation (step, sigmoid, ReLU), forms layers.</li>
        <li><b>Majority</b> <span class="mk">4 marks</span> w = (1, 1, 1), θ = 2 (or b = −1.5 for a margin). Sums of the 8 rows 0, 1, 1, 2, 1, 2, 2, 3 → outputs 0, 0, 0, 1, 0, 1, 1, 1.</li>
        <li><b>Chair + one</b> <span class="mk">5 marks</span> w = (2, 1, 1), θ = 2.5 (b = −2.5). Sums for 000 … 111: 0, 1, 1, 2, 2, 3, 3, 4 → outputs 0, 0, 0, 0, 0, 1, 1, 1 = x<sub>1</sub> ∧ (x<sub>2</sub> ∨ x<sub>3</sub>). Chair alone (2) and the two members without the chair (2) both stay below 2.5.</li></ol>`,
      tg: { q: 'MP vs modern neuron compare; 3-input majority, chair + one rule-ku neurons design panni verify pannunga.', a: 'Plan: comparison table → majority w = 1, 1, 1, θ = 2, 8 rows → chair w = 2, 1, 1, θ = 2.5, 8 rows, chair thaniyaa / members thaniyaa fail.' } },
    { q: 'A college screens scholarship applicants with a neuron: inputs CGPA, family income (₹ lakh) and attendance (fraction), weights 1.0, −0.8, 4.0, bias −10, step activation. Decide for Priya (8.5, 2, 0.9), Karthik (7.0, 3, 0.8), Divya (9.2, 5, 0.95) and Rahul (8.0, 1.5, 0.85). Interpret each weight, find the CGPA Karthik would need to qualify, and find the decision boundary for applicants with income 2 lakh.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Decisions</b> <span class="mk">5 marks</span> Priya: 8.5 − 1.6 + 3.6 − 10 = 0.5 → 1. Karthik: 7.0 − 2.4 + 3.2 − 10 = −2.2 → 0. Divya: 9.2 − 4.0 + 3.8 − 10 = −1.0 → 0. Rahul: 8.0 − 1.2 + 3.4 − 10 = 0.2 → 1.</li>
        <li><b>Weights</b> <span class="mk">3 marks</span> +1.0: each CGPA point raises z by 1; −0.8: each lakh of income lowers it (need-based); +4.0 per unit attendance (10% attendance = 0.4). Bias −10 sets how strict the scheme is.</li>
        <li><b>Karthik</b> <span class="mk">2 marks</span> Needs Δz = +2.2; weight of CGPA is 1.0 → CGPA must rise by 2.2 → 9.2.</li>
        <li><b>Boundary at income 2</b> <span class="mk">3 marks</span> CGPA − 1.6 + 4A − 10 = 0 → CGPA = 11.6 − 4A: a straight line in the (attendance, CGPA) plane; e.g. A = 0.9 → CGPA ≥ 8.0, A = 0.75 → CGPA ≥ 8.6.</li></ol>`,
      tg: { q: 'Scholarship neuron: naalu applicants mudivu, weights artham, Karthik-ku venum CGPA, income 2 lakh-ku boundary.', a: 'Plan: naalu z calculations → weights interpretation → Δz = 2.2 → CGPA 9.2 → CGPA = 11.6 − 4A line, rendu points.' } },
    { q: 'Explain the common activation functions used in artificial neurons (step, sign, linear, sigmoid, tanh, ReLU) with their graphs and ranges. Compute their values for z = −0.5, 0 and 0.3, and explain why the step function is not suitable for training multi-layer networks.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Definitions and graphs</b> <span class="mk">5 marks</span> Step {0, 1}; sign {−1, +1}; linear (−∞, ∞); sigmoid 1/(1 + e<sup>−z</sup>) in (0, 1), S-shaped; tanh in (−1, 1), S-shaped through the origin; ReLU max(0, z) in [0, ∞).</li>
        <li><b>Values</b> <span class="mk">5 marks</span> z = −0.5: 0, −1, −0.5, 0.3775, −0.4621, 0. z = 0: 1, +1, 0, 0.5, 0, 0. z = 0.3: 1, +1, 0.3, 0.5744, 0.2913, 0.3.</li>
        <li><b>Why not step</b> <span class="mk">3 marks</span> Its derivative is 0 everywhere except at z = 0 (undefined), so gradient-based learning (chain rule, backpropagation) gets no signal about how to change the weights; smooth functions (sigmoid, tanh) or ReLU give useful gradients. Step and sign remain useful for single-layer perceptrons (Topics 38–40).</li></ol>`,
      tg: { q: 'Step, sign, linear, sigmoid, tanh, ReLU graphs, ranges; z = −0.5, 0, 0.3-ku values; step yen multi-layer-ku sari illa.', a: 'Plan: aaru formulas + sketches → values table → step derivative 0, gradient illa → sigmoid / ReLU (Topic 36 preview).' } },
  ],
};

/* ---------- Animations ---------- */
const mpHi = (g, hi) => { const d = MPG[g], rows = g === 'NOT' ? [[0], [1]] : ROWS2;
  return `<table class="t mini"><tr>${rows[0].map((_, i) => `<th>x${i + 1}</th>`).join('')}<th>sum</th><th>≥ θ = ${sgn(d.th)}?</th><th>y</th></tr>${rows.map((x, r) => { const s = sum(x.map((v, i) => v * d.w[i])), y = mp(x, d.w, d.th), on = r === hi; return `<tr style="${on ? 'background:#fff7e6;font-weight:700' : r > hi && hi >= 0 ? 'opacity:.35' : ''}"><td>${x.join('</td><td>')}</td><td>${sgn(s)}</td><td>${s >= d.th ? L2s('yes', 'aamaa') : L2s('no', 'illa')}</td><td>${ok1(y)}</td></tr>`; }).join('')}</table>`; };
const mpPic = (g, hi, note) => `<div class="pickrow" style="align-items:flex-start"><div><div class="lhead">${g}: w = (${MPG[g].w.map(v => v > 0 ? '+1' : '−1').join(', ')}), θ = ${sgn(MPG[g].th)}</div>${mpHi(g, hi)}</div><div style="max-width:260px"><p class="stepinfo">${note || ''}</p></div></div>`;
const bpic = (cap) => `<div class="mp" style="width:360px;max-width:100%"></div>${cap ? `<p class="stepinfo">${cap}</p>` : ''}`;
const bplot = extra => host => MK.plot(host.querySelector('.mp'), Object.assign({ x: [-0.5, 1.75], y: [-0.5, 1.75], w: 360, h: 300, xlabel: 'x1', ylabel: 'x2' }, extra));

const ANIMS = {
  /* NEW WORD: a biological neuron adds its signals and fires */
  bioneuron(el){
    const lines = [
      L2s('Signals arrive at the dendrites: +3, +1, −2', 'Dendrites-la signals varudhu: +3, +1, −2'),
      L2s('The soma adds them: 3 + 1 + (−2) = 2', 'Soma add pannum: 3 + 1 + (−2) = 2'),
      L2s('Axon hillock: is 2 ≥ threshold 2? Yes', 'Axon hillock: 2 ≥ threshold 2-aa? Aamaa'),
      L2s('Fire: one all-or-none spike runs down the axon', 'Fire: oru all-or-none spike axon vazhiya odum'),
      L2s('Synapses pass the spike on to the next neurons', 'Synapses spike-a adutha neurons-ku kudukkum'),
      L2s('Another moment: only +1 and −2 arrive → sum −1 < 2 → no spike', 'Innoru neram: +1, −2 mattum → sum −1 < 2 → spike illa'),
      L2s('Artificial neuron: inputs × weights → sum → threshold → output', 'Artificial neuron: inputs × weights → sum → threshold → output')];
    const S = ['+3 (strong)', '+1 (weak)', '−2 (inhibitory)'];
    const sigV = lv(L2s('signals', 'signals'), L2s('strengths arriving at the 3 dendrites', '3 dendrites-ku vara strengths'), '+3, +1, −2', L2s('excitatory +, inhibitory −', 'excitatory +, inhibitory −'));
    const thV = lv('θ', L2s('firing threshold of this neuron', 'indha neuron-oda firing threshold'), '2', L2s('fixed by the cell', 'cell fix pannadhu'));
    const frames = [
      { pic: bioSVG({ hi: ['dend', 'syn'], sig: S }), upto: 1, on: 0, vars: [Object.assign({}, sigV, { hot: true }), thV], cap: ['Three neighbours send signals to the dendrites: a strong excitatory (+3), a weak excitatory (+1) and an inhibitory one (−2).', 'Moonu pakkathu neurons dendrites-ku signals anuppudhu: strong excitatory (+3), weak excitatory (+1), inhibitory (−2).'] },
      { pic: bioSVG({ hi: 'soma', sig: S, sum: 'Σ = 2' }), upto: 2, on: 1, vars: [sigV, lv('Σ', L2s('total in the soma', 'soma-la mottham'), '2', '3 + 1 − 2', true), thV], cap: ['The cell body adds everything that arrives. The inhibitory signal subtracts: 3 + 1 − 2 = 2.', 'Cell body vara ellathaiyum add pannum. Inhibitory signal kazhikkum: 3 + 1 − 2 = 2.'] },
      { pic: bioSVG({ hi: 'hill', sig: S, sum: 'Σ = 2 ≥ 2' }), upto: 3, on: 2, vars: [lv('Σ', L2s('total in the soma', 'soma-la mottham'), '2', '3 + 1 − 2'), Object.assign({}, thV, { hot: true }), lv(L2s('fire?', 'fire?'), L2s('is the total at least θ?', 'mottham θ-a thodudhaa?'), L2s('yes', 'aamaa'), '2 ≥ 2', true)], cap: ['At the start of the axon the total is compared with the threshold. 2 ≥ 2, so the neuron will fire.', 'Axon start-la mottham threshold-oda compare aagum. 2 ≥ 2, so neuron fire aagum.'] },
      { pic: bioSVG({ hi: 'axon', sig: S, sum: 'Σ = 2', fire: true, pulse: 0.45 }), upto: 4, on: 3, vars: [lv('y', L2s('output: spike or not', 'output: spike-aa illaiyaa'), '1', L2s('all-or-none', 'all-or-none'), true)], cap: ['A spike runs along the axon. It is always the same size: a stronger total does not make a bigger spike, only a "yes" (1).', 'Spike axon vazhiya odudhu. Eppovum ore size: periya mottham periya spike kudukkaadhu, "yes" (1) mattum.'] },
      { pic: bioSVG({ hi: 'term', sig: S, sum: 'Σ = 2', fire: true, pulse: 1 }), upto: 5, on: 4, vars: [lv('y', L2s('output passed on', 'munnaadi pogura output'), '1', L2s('becomes an input of the next neurons', 'adutha neurons-oda input aagum'), true)], cap: ['At the axon terminals the spike crosses synapses into the next neurons. For them, this y is one of their inputs.', 'Axon terminals-la spike synapses thaandi adutha neurons-ku pogum. Avangalukku indha y oru input.'] },
      { pic: bioSVG({ hi: 'soma', sig: ['0 (silent)', '+1 (weak)', '−2 (inhibitory)'], sum: 'Σ = −1 < 2', fire: false }), upto: 6, on: 5, vars: [lv('Σ', L2s('new total', 'pudhu mottham'), '−1', '0 + 1 − 2', true), thV, lv('y', L2s('output', 'output'), '0', '−1 < 2', true)], cap: ['A moment later the strong neighbour is silent. Total 0 + 1 − 2 = −1, below 2: no spike at all.', 'Konja neram kazhichu strong neighbour amaidhi. Mottham 0 + 1 − 2 = −1, 2-ku keezha: spike-e illa.'] },
      { pic: neuronSVG({ xs: ['1', '1', '1'], names: ['in 1', 'in 2', 'in 3'], ws: ['3', '1', '−2'], b: '−2', prods: ['3', '1', '−2'], z: '0', y: 1, hi: ['sum', 'act'] }), upto: 7, on: 6, vars: [lv('w', L2s('synapse strengths become weights', 'synapse strengths weights aagum'), '(3, 1, −2)', ''), lv('b', L2s('threshold 2 becomes bias −2', 'threshold 2 bias −2 aagum'), '−2', 'b = −θ'), lv('z', L2s('net input for all three active', 'moonum active-na net input'), '0', '3 + 1 − 2 − 2', true), lv('y', L2s('step output', 'step output'), '1', '0 ≥ 0', true)], cap: ['The same decision as an artificial neuron: weights (3, 1, −2), bias −2. z = 0 ≥ 0, so y = 1, exactly like the first spike.', 'Adhe mudivu artificial neuron-aa: weights (3, 1, −2), bias −2. z = 0 ≥ 0, so y = 1, first spike maadhiriye.'] },
    ];
    return MK.linked(el, frames, { lines, title: L2s('What the cell does', 'Cell enna pannudhu'), speed: 3000 });
  },

  /* WORKED EXAMPLE: test MP gate designs row by row */
  mpgate(el){
    const lines = [
      L2s('AND: both inputs excitatory (+1), θ = 2', 'AND: rendu inputs-um excitatory (+1), θ = 2'),
      L2s('row (0, 0): sum 0 < 2 → y = 0', 'row (0, 0): sum 0 < 2 → y = 0'),
      L2s('row (0, 1): sum 1 < 2 → y = 0', 'row (0, 1): sum 1 < 2 → y = 0'),
      L2s('row (1, 0): sum 1 < 2 → y = 0', 'row (1, 0): sum 1 < 2 → y = 0'),
      L2s('row (1, 1): sum 2 ≥ 2 → y = 1   ✓ AND', 'row (1, 1): sum 2 ≥ 2 → y = 1   ✓ AND'),
      L2s('OR: same inputs, θ = 1 → 0, 1, 1, 1', 'OR: adhe inputs, θ = 1 → 0, 1, 1, 1'),
      L2s('NOT: one inhibitory input (−1), θ = 0 → 1, 0', 'NOT: oru inhibitory input (−1), θ = 0 → 1, 0'),
      L2s('NAND: both inhibitory, θ = −1 → 1, 1, 1, 0', 'NAND: rendum inhibitory, θ = −1 → 1, 1, 1, 0')];
    const W = lv('w', L2s('weights: +1 excitatory, −1 inhibitory', 'weights: +1 excitatory, −1 inhibitory'), '', '');
    const row = (r, s, y, why) => [lv('x', L2s('the row being tested', 'test aagura row'), `(${ROWS2[r].join(', ')})`, ''), lv('sum', L2s('x1 + x2 (both weights +1)', 'x1 + x2 (rendu weights-um +1)'), String(s), `${ROWS2[r][0]} + ${ROWS2[r][1]}`, true), lv('y', L2s('output', 'output'), String(y), why, true)];
    const frames = [
      { pic: mpPic('AND', -1, L2s('Recipe: sums of the "1" rows must reach θ, sums of the "0" rows must stay below it.', 'Recipe: "1" rows sums θ-a thodanum, "0" rows sums adhukku keezha irukkanum.')), upto: 1, on: 0, vars: [Object.assign({}, W, { v: '(+1, +1)', calc: L2s('both inputs help', 'rendum help pannum') }), lv('θ', L2s('threshold', 'threshold'), '2', L2s('only (1, 1) has sum 2', '(1, 1)-ku mattum sum 2'), true)], cap: ['AND must fire only when both inputs are 1. Both inputs are excitatory, and θ = 2 because only (1, 1) reaches a sum of 2.', 'Rendu inputs-um 1-aa irundhaa mattum AND fire aaganum. Rendum excitatory; (1, 1) mattum sum 2 thodum, so θ = 2.'] },
      { pic: mpPic('AND', 0), upto: 2, on: 1, vars: row(0, 0, 0, '0 < 2'), cap: ['Row (0, 0): sum 0, below 2 → y = 0. Correct.', 'Row (0, 0): sum 0, 2-ku keezha → y = 0. Sari.'] },
      { pic: mpPic('AND', 1), upto: 3, on: 2, vars: row(1, 1, 0, '1 < 2'), cap: ['Row (0, 1): sum 1, still below 2 → y = 0. Correct.', 'Row (0, 1): sum 1, innum 2-ku keezha → y = 0. Sari.'] },
      { pic: mpPic('AND', 2), upto: 4, on: 3, vars: row(2, 1, 0, '1 < 2'), cap: ['Row (1, 0): sum 1 → y = 0. Correct.', 'Row (1, 0): sum 1 → y = 0. Sari.'] },
      { pic: mpPic('AND', 3, L2s('All four rows match AND. θ = 1 would also fire at sum 1 (that is OR); θ = 3 would never fire.', 'Naalu rows-um AND-oda match. θ = 1 sum 1-layum fire (adhu OR); θ = 3 eppovum fire aagaadhu.')), upto: 5, on: 4, vars: row(3, 2, 1, '2 ≥ 2'), cap: ['Row (1, 1): sum 2 reaches θ = 2 → y = 1. The design is verified: outputs 0, 0, 0, 1.', 'Row (1, 1): sum 2 θ = 2-a thodum → y = 1. Design verify aachu: outputs 0, 0, 0, 1.'] },
      { pic: mpPic('OR', 3), upto: 6, on: 5, vars: [Object.assign({}, W, { v: '(+1, +1)' }), lv('θ', L2s('threshold', 'threshold'), '1', L2s('any one input on is enough', 'edhaavadhu oru input on podhum'), true), lv('y', L2s('outputs', 'outputs'), '0, 1, 1, 1', 'sums 0, 1, 1, 2 vs 1', true)], cap: ['OR: keep the weights, lower θ to 1. Now one active input is enough: 0, 1, 1, 1.', 'OR: weights same, θ-a 1-ku korainga. Ippo oru active input podhum: 0, 1, 1, 1.'] },
      { pic: mpPic('NOT', 1), upto: 7, on: 6, vars: [Object.assign({}, W, { v: '(−1)', calc: L2s('the input blocks firing', 'input fire-a thadukkum') }), lv('θ', L2s('threshold', 'threshold'), '0', '−1 < θ ≤ 0', true), lv('y', L2s('outputs', 'outputs'), '1, 0', 'sums 0, −1', true)], cap: ['NOT: one inhibitory input. x = 0 gives sum 0 ≥ 0 → fires; x = 1 gives −1 < 0 → silent. With θ = 0 the neuron "fires unless stopped".', 'NOT: oru inhibitory input. x = 0 → sum 0 ≥ 0 → fire; x = 1 → −1 < 0 → amaidhi. θ = 0-la neuron "thadukkaadha varaikkum fire".'] },
      { pic: mpPic('NAND', 3, L2s('NAND alone can build every logic circuit, so networks of MP neurons can compute any logic function.', 'NAND mattume ella logic circuit-ayum kattum, so MP neurons network endha logic function-ayum compute pannum.')), upto: 8, on: 7, vars: [Object.assign({}, W, { v: '(−1, −1)' }), lv('θ', L2s('threshold', 'threshold'), '−1', '−2 < θ ≤ −1', true), lv('y', L2s('outputs', 'outputs'), '1, 1, 1, 0', 'sums 0, −1, −1, −2', true)], cap: ['NAND: both inputs inhibitory. Sums 0, −1, −1, −2; only −2 must stay silent, so θ = −1. Outputs 1, 1, 1, 0.', 'NAND: rendu inputs-um inhibitory. Sums 0, −1, −1, −2; −2 mattum amaidhi-aa irukkanum, so θ = −1. Outputs 1, 1, 1, 0.'] },
    ];
    return MK.linked(el, frames, { lines, title: L2s('Testing the designs', 'Designs test'), speed: 2800 });
  },

  /* NEW WORD: the modern neuron computes three Sundays */
  neuron(el){
    const lines = [
      L2s('x = (1, 1, 0): clear sky, money, no friends', 'x = (1, 1, 0): clear sky, kaasu, friends illa'),
      L2s('products: 2×1 = 2, 4×1 = 4, 1×0 = 0', 'products: 2×1 = 2, 4×1 = 4, 1×0 = 0'),
      L2s('weighted sum w · x = 2 + 4 + 0 = 6', 'weighted sum w · x = 2 + 4 + 0 = 6'),
      L2s('add the bias: z = 6 + (−5) = 1', 'bias add: z = 6 + (−5) = 1'),
      L2s('step: 1 ≥ 0 → y = 1 (go)', 'step: 1 ≥ 0 → y = 1 (po)'),
      L2s('x = (0, 1, 1): z = 0 + 4 + 1 − 5 = 0 → y = 1', 'x = (0, 1, 1): z = 0 + 4 + 1 − 5 = 0 → y = 1'),
      L2s('x = (1, 0, 1): z = 2 + 0 + 1 − 5 = −2 → y = 0', 'x = (1, 0, 1): z = 2 + 0 + 1 − 5 = −2 → y = 0')];
    const base = { names: CNAMES, ws: ['2', '4', '1'], b: '−5' };
    const N = o => neuronSVG(Object.assign({}, base, o));
    const X = v => lv('x', L2s('inputs (weather, money, friends)', 'inputs (weather, money, friends)'), v, L2s('Arun\'s Sunday', 'Arun-oda Sunday'));
    const Wv = lv('w', L2s('weights', 'weights'), '(2, 4, 1)', L2s('importance of each factor', 'ovvoru factor-oda mukkiyathuvam'));
    const frames = [
      { pic: N({ xs: ['1', '1', '0'], hi: 'in' }), upto: 1, on: 0, vars: [Object.assign({}, X('(1, 1, 0)'), { hot: true }), Wv, lv('b', L2s('bias = −threshold', 'bias = −threshold'), '−5', 'θ = 5')], cap: ['The inputs enter: weather 1 (clear), money 1 (yes), friends 0 (no).', 'Inputs ulla varudhu: weather 1 (clear), kaasu 1 (irukku), friends 0 (illa).'] },
      { pic: N({ xs: ['1', '1', '0'], prods: ['2', '4', '0'], hi: 'mul' }), upto: 2, on: 1, vars: [X('(1, 1, 0)'), Wv, lv('wᵢxᵢ', L2s('each input times its weight', 'ovvoru input × adhoda weight'), '2, 4, 0', '2·1, 4·1, 1·0', true)], cap: ['Each connection multiplies its input by its weight: 2, 4 and 0. The missing friends contribute nothing.', 'Ovvoru connection-um input-a weight-aal multiply pannum: 2, 4, 0. Friends illaadhadhaala onnum add aagala.'] },
      { pic: N({ xs: ['1', '1', '0'], prods: ['2', '4', '0'], z: '6', hi: 'sum' }), upto: 3, on: 2, vars: [lv('w · x', L2s('weighted sum (dot product, Topic 3)', 'weighted sum (dot product, Topic 3)'), '6', '2 + 4 + 0', true)], cap: ['The summation adds the products: w · x = 6, the dot product of Topic 3.', 'Summation products-a add pannum: w · x = 6, Topic 3-oda dot product.'] },
      { pic: N({ xs: ['1', '1', '0'], prods: ['2', '4', '0'], z: '1', hi: ['bias', 'sum'] }), upto: 4, on: 3, vars: [lv('w · x', L2s('weighted sum', 'weighted sum'), '6', '2 + 4 + 0'), lv('b', L2s('bias', 'bias'), '−5', 'b = −θ'), lv('z', L2s('net input', 'net input'), '1', '6 + (−5)', true)], cap: ['The bias input is always 1 with weight −5. Adding it: z = 6 − 5 = 1.', 'Bias input eppovum 1, weight −5. Adha add panna: z = 6 − 5 = 1.'] },
      { pic: N({ xs: ['1', '1', '0'], prods: ['2', '4', '0'], z: '1', y: 1, hi: ['act', 'out'] }), upto: 5, on: 4, vars: [lv('z', L2s('net input', 'net input'), '1', ''), lv('y', L2s('output of the step', 'step output'), '1', '1 ≥ 0', true)], cap: ['The step activation fires because z = 1 ≥ 0: y = 1, Arun goes to the match.', 'z = 1 ≥ 0, so step activation fire aagum: y = 1, Arun match-ku povaan.'] },
      { pic: N({ xs: ['0', '1', '1'], prods: ['0', '4', '1'], z: '0', y: 1, hi: ['sum', 'out'] }), upto: 6, on: 5, vars: [X('(0, 1, 1)'), lv('z', L2s('net input', 'net input'), '0', '0 + 4 + 1 − 5', true), lv('y', L2s('output', 'output'), '1', L2s('0 ≥ 0: exactly at the threshold still fires', '0 ≥ 0: sariyaa threshold-la irundhaalum fire'), true)], cap: ['Rain, money, friends: z = 0. Because the rule is z ≥ 0, the neuron still fires: y = 1.', 'Mazhai, kaasu, friends: z = 0. Rule z ≥ 0, so neuron innum fire aagum: y = 1.'] },
      { pic: N({ xs: ['1', '0', '1'], prods: ['2', '0', '1'], z: '−2', y: 0, hi: ['sum', 'out'] }), upto: 7, on: 6, vars: [X('(1, 0, 1)'), lv('z', L2s('net input', 'net input'), '−2', '2 + 0 + 1 − 5', true), lv('y', L2s('output', 'output'), '0', '−2 < 0', true)], cap: ['Clear sky and friends, but no money: z = −2 < 0, y = 0. Money is the input that matters most.', 'Clear sky, friends irukku, aana kaasu illa: z = −2 < 0, y = 0. Kaasu dhaan romba mukkiyamaana input.'] },
    ];
    return MK.linked(el, frames, { lines, title: L2s('The working', 'Working'), speed: 2800 });
  },

  /* NEW WORD: the decision boundary of the AND neuron */
  boundary(el){
    const S = scene(1, 1, -1.5, GATES.AND).opts, O = scene(1, 1, -0.5, GATES.OR).opts;
    const lines = [
      L2s('Four inputs; only (1, 1) should give 1 (AND)', 'Naalu inputs; (1, 1) mattum 1 kudukkanum (AND)'),
      L2s('Boundary z = 0: x1 + x2 − 1.5 = 0, i.e. x2 = 1.5 − x1', 'Boundary z = 0: x1 + x2 − 1.5 = 0, adhaavadhu x2 = 1.5 − x1'),
      L2s('Intercepts: (1.5, 0) and (0, 1.5)', 'Intercepts: (1.5, 0), (0, 1.5)'),
      L2s('w = (1, 1) is perpendicular to the line, pointing to the 1 side', 'w = (1, 1) line-ku perpendicular, 1 pakkam kaattum'),
      L2s('(1, 1): z = 0.5 > 0 → y = 1; distance 0.5 / √2 = 0.354', '(1, 1): z = 0.5 > 0 → y = 1; distance 0.5 / √2 = 0.354'),
      L2s('(0, 1): z = −0.5 < 0 → y = 0; distance −0.354', '(0, 1): z = −0.5 < 0 → y = 0; distance −0.354'),
      L2s('origin: distance |b| / ‖w‖ = 1.5 / 1.414 = 1.061', 'origin: distance |b| / ‖w‖ = 1.5 / 1.414 = 1.061'),
      L2s('OR: same w, b = −0.5 → parallel line x1 + x2 = 0.5', 'OR: adhe w, b = −0.5 → parallel line x1 + x2 = 0.5')];
    const line = { fns: [S.fns[0]] };
    const frames = [
      { pic: bpic(L2s('green = should be 1, the others should be 0', 'green = 1 aaganum, matha ellam 0')), after: bplot({ points: ROWS2.map((x, i) => ({ x: x[0], y: x[1], r: 9, color: GATES.AND[i] ? '#0f766e' : '#c9403a', label: `(${x.join(',')})`, left: x[0] === 1 })) }), upto: 1, on: 0, vars: [lv(L2s('targets', 'targets'), 'AND', '0, 0, 0, 1', '(0,0) (0,1) (1,0) (1,1)', true)], cap: ['The four possible inputs of a 2-input gate are the corners of a unit square. For AND only (1, 1) is a "1".', '2-input gate-oda naalu inputs unit square-oda corners. AND-ku (1, 1) mattum "1".'] },
      { pic: bpic(), after: bplot(Object.assign({}, line, { points: S.points })), upto: 2, on: 1, vars: [lv('w, b', L2s('the AND neuron', 'AND neuron'), '(1, 1), −1.5', ''), lv(L2s('line', 'line'), L2s('where z = 0', 'z = 0 aagura idam'), 'x2 = 1.5 − x1', 'x1 + x2 − 1.5 = 0', true)], cap: ['Set z = 0: x1 + x2 − 1.5 = 0. Solving for x2 gives the straight line x2 = 1.5 − x1 (slope −w1/w2 = −1).', 'z = 0 vechu: x1 + x2 − 1.5 = 0. x2-ku solve panna straight line x2 = 1.5 − x1 (slope −w1/w2 = −1).'] },
      { pic: bpic(), after: bplot(Object.assign({}, line, { points: S.points.concat([{ x: 1.5, y: 0, r: 5, color: '#2e44b8', label: '(1.5, 0)' }, { x: 0, y: 1.5, r: 5, color: '#2e44b8', label: '(0, 1.5)' }]) })), upto: 3, on: 2, vars: [lv(L2s('x1-intercept', 'x1-intercept'), '−b / w1', '1.5', '1.5 / 1', true), lv(L2s('x2-intercept', 'x2-intercept'), '−b / w2', '1.5', '1.5 / 1', true)], cap: ['To draw the line by hand, find where it cuts the axes: put x2 = 0 → x1 = 1.5; put x1 = 0 → x2 = 1.5.', 'Kaila line varaiya, axes-a vettura idam kandupidinga: x2 = 0 → x1 = 1.5; x1 = 0 → x2 = 1.5.'] },
      { pic: bpic(), after: bplot(S), upto: 4, on: 3, vars: [lv('w', L2s('weight vector, the normal of the line', 'weight vector, line-oda normal'), '(1, 1)', L2s('w · (direction of line) = (1,1)·(−1,1) = 0', 'w · (line direction) = (1,1)·(−1,1) = 0'), true)], cap: ['The purple arrow is w = (1, 1). It is perpendicular to the line and points to the side where z > 0. The dashed lines mark 0.2 on each side.', 'Purple arrow w = (1, 1). Line-ku perpendicular, z > 0 pakkam kaattum. Dashed lines rendu pakkamum 0.2 mark pannum.'] },
      { pic: bpic(), after: bplot(Object.assign({}, S, { segs: S.segs.concat([{ x1: 1, y1: 1, x2: 0.75, y2: 0.75, color: '#0f766e', width: 3, dash: true }]) })), upto: 5, on: 4, vars: [lv('z(1, 1)', L2s('net input', 'net input'), '0.5', '1 + 1 − 1.5', true), lv('d', L2s('signed distance z / ‖w‖', 'signed distance z / ‖w‖'), '+0.354', '0.5 / 1.414', true)], cap: ['(1, 1) gives z = 0.5 > 0: the 1 side. Its distance from the line is z / ‖w‖ = 0.354 (the dashed green segment).', '(1, 1) z = 0.5 > 0 kudukkum: 1 side. Line-la irundhu distance z / ‖w‖ = 0.354 (dashed green segment).'] },
      { pic: bpic(), after: bplot(Object.assign({}, S, { segs: S.segs.concat([{ x1: 0, y1: 1, x2: 0.25, y2: 1.25, color: '#c9403a', width: 3, dash: true }]) })), upto: 6, on: 5, vars: [lv('z(0, 1)', L2s('net input', 'net input'), '−0.5', '0 + 1 − 1.5', true), lv('d', L2s('signed distance', 'signed distance'), '−0.354', '−0.5 / 1.414', true)], cap: ['(0, 1) gives z = −0.5 < 0: the 0 side, at the same distance on the other side. (1, 0) is the same by symmetry.', '(0, 1) z = −0.5 < 0: 0 side, innoru pakkam adhe distance. Symmetry-aal (1, 0)-um adhe.'] },
      { pic: bpic(), after: bplot(Object.assign({}, S, { segs: S.segs.concat([{ x1: 0, y1: 0, x2: 0.75, y2: 0.75, color: '#6d4bc2', width: 2, dash: true }]) })), upto: 7, on: 6, vars: [lv('‖w‖', L2s('length of w', 'w-oda length'), '1.414', '√(1² + 1²)'), lv(L2s('origin', 'origin'), '|b| / ‖w‖', '1.061', '1.5 / 1.414', true)], cap: ['The bias decides how far the line is from the origin: |b| / ‖w‖ = 1.061. With b = 0 the line would pass through (0, 0).', 'Line origin-la irundhu evlo dhooram nu bias decide pannum: |b| / ‖w‖ = 1.061. b = 0-na line (0, 0) vazhiya pogum.'] },
      { pic: bpic(L2s('same w, new b: the line moves, it does not turn', 'adhe w, pudhu b: line nagarum, thirumbaadhu')), after: bplot(O), upto: 8, on: 7, vars: [lv('b', L2s('new bias', 'pudhu bias'), '−0.5', L2s('was −1.5', 'munnaadi −1.5'), true), lv(L2s('outputs', 'outputs'), 'OR', '0, 1, 1, 1', 'z = −0.5, 0.5, 0.5, 1.5', true)], cap: ['Raise b to −0.5: the line slides parallel to x1 + x2 = 0.5 and now only (0, 0) is on the 0 side. The neuron has become OR.', 'b-a −0.5-ku yetthunga: line parallel-aa x1 + x2 = 0.5-ku nagarum, ippo (0, 0) mattum 0 side. Neuron OR aagiduchu.'] },
    ];
    return MK.linked(el, frames, { lines, title: L2s('The geometry', 'Geometry'), speed: 3000 });
  },

  /* code trace: neuron(x, w, b) line by line */
  codetrace(el){
    const code = PY_NEURON.split('\n').concat(['', 'x = [1, 1, 0]       # weather, money, friends', 'w = [2, 4, 1]', 'print(neuron(x, w, -5))']).map(esc);
    const base = { names: CNAMES, xs: ['1', '1', '0'], ws: ['2', '4', '1'], b: '−5' };
    const pic = (o, out) => neuronSVG(Object.assign({}, base, o)) + (out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : '');
    const P = n => ['2', '4', '0'].map((p, i) => (i < n ? p : '?'));
    const Xv = lv('x', L2s('the inputs (a list)', 'inputs (list)'), '[1, 1, 0]', L2s('set on line 9', 'line 9-la set')), Wv = lv('w', L2s('the weights (a list)', 'weights (list)'), '[2, 4, 1]', L2s('set on line 10', 'line 10-la set')), Bv = lv('b', L2s('the bias (argument)', 'bias (argument)'), '−5', L2s('third argument of the call', 'call-oda moonaavadhu argument'));
    const I = (i, hot) => lv('i', L2s('position of the input being added', 'add aagura input-oda position'), String(i), 'range(3) → 0, 1, 2', hot);
    const Z = (v, calc, hot) => lv('z', L2s('running net input', 'odikittirukura net input'), v, calc, hot);
    const f = (on, o, vars, cap, out) => ({ on, pic: pic(o, out), vars, cap });
    const frames = [
      f(8, { hi: 'in' }, [Object.assign({}, Xv, { hot: true })], ['x holds Arun\'s Sunday: clear sky (1), money (1), no friends (0).', 'x-la Arun-oda Sunday: clear sky (1), kaasu (1), friends illa (0).']),
      f(9, { hi: 'mul' }, [Xv, Object.assign({}, Wv, { hot: true })], ['w holds the importance of each factor: 2, 4, 1.', 'w-la ovvoru factor-oda mukkiyathuvam: 2, 4, 1.']),
      f(10, {}, [Xv, Wv, Object.assign({}, Bv, { hot: true })], ['<code>neuron(x, w, -5)</code> is called: inside the function x, w and b = −5 are the arguments.', '<code>neuron(x, w, -5)</code> call aagudhu: function-kulla x, w, b = −5 arguments.']),
      f(1, { hi: 'bias', z: '−5' }, [Bv, Z('−5', 'z = b', true)], ['The sum starts at the bias: z = −5 (the threshold 5, moved to the left side).', 'Sum bias-la start aagudhu: z = −5 (threshold 5 left side-ku vandhadhu).']),
      f(2, { hi: 'mul', z: '−5', prods: P(0) }, [I(0, true), Z('−5', '')], ['The loop starts with i = 0 (weather).', 'Loop i = 0 (weather)-la start aagudhu.']),
      f(3, { hi: 'mul', z: '−3', prods: P(1) }, [I(0), Z('−3', '−5 + w[0]·x[0] = −5 + 2·1', true)], ['z = z + w[0] * x[0] = −5 + 2 × 1 = −3.', 'z = z + w[0] * x[0] = −5 + 2 × 1 = −3.']),
      f(2, { hi: 'mul', z: '−3', prods: P(1) }, [I(1, true), Z('−3', '')], ['Next round: i = 1 (money).', 'Adutha round: i = 1 (money).']),
      f(3, { hi: 'mul', z: '1', prods: P(2) }, [I(1), Z('1', '−3 + w[1]·x[1] = −3 + 4·1', true)], ['z = −3 + 4 × 1 = 1. Money alone lifted z above 0.', 'z = −3 + 4 × 1 = 1. Kaasu mattume z-a 0-ku mela thookiduchu.']),
      f(2, { hi: 'mul', z: '1', prods: P(2) }, [I(2, true), Z('1', '')], ['Last round: i = 2 (friends).', 'Kadaisi round: i = 2 (friends).']),
      f(3, { hi: 'mul', z: '1', prods: P(3) }, [I(2), Z('1', '1 + w[2]·x[2] = 1 + 1·0', true)], ['z = 1 + 1 × 0 = 1: no friends, nothing added.', 'z = 1 + 1 × 0 = 1: friends illa, onnum add aagala.']),
      f(2, { hi: 'sum', z: '1', prods: P(3) }, [lv('i', L2s('loop finished', 'loop mudinjadhu'), '—', 'range(3) used up'), Z('1', 'w · x + b = 6 − 5', true)], ['range(3) is used up: the loop ends with z = w · x + b = 1.', 'range(3) mudinjadhu: loop z = w · x + b = 1-oda mudiyudhu.']),
      f(4, { hi: 'act', z: '1', prods: P(3) }, [Z('1', ''), lv('z >= 0', L2s('the step test', 'step test'), 'True', '1 ≥ 0', true)], ['The activation: is z ≥ 0? 1 ≥ 0 is True.', 'Activation: z ≥ 0-aa? 1 ≥ 0 True.']),
      f(5, { hi: 'out', z: '1', prods: P(3), y: 1 }, [lv('return', L2s('the value sent back', 'thirumba anuppura value'), '1', L2s('fire', 'fire'), true)], ['<code>return 1</code>: the neuron fires. Line 7 (<code>return 0</code>) is skipped.', '<code>return 1</code>: neuron fire aagudhu. Line 7 (<code>return 0</code>) skip.']),
      f(10, { hi: 'out', z: '1', prods: P(3), y: 1 }, [lv(L2s('printed', 'print'), L2s('the output', 'output'), '1', L2s('go to the match', 'match-ku po'), true)], ['print shows 1: go to the match. The same answer as the hand working: z = 2 + 4 + 0 − 5 = 1.', 'print 1 kaattum: match-ku po. Kaila panna adhe answer: z = 2 + 4 + 0 − 5 = 1.'], '1'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Net input', R`z = \sum_{i=1}^{n} w_i x_i + b = \mathbf{w}\cdot\mathbf{x} + b`, 'Weighted sum of the inputs plus the bias.'],
  ['Step activation', R`y = f(z) = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`, 'Fires when the net input is zero or more.'],
  ['McCulloch–Pitts neuron', R`x_i \in \{0,1\},\ w_i \in \{+1, -1\}:\quad y = 1 \iff \sum_i w_i x_i \ge \theta`, 'Binary inputs, excitatory +1 / inhibitory −1, fixed threshold, no learning.'],
  ['Bias and threshold', R`b = -\theta,\qquad z = \sum_{i=0}^{n} w_i x_i \ \text{ with } x_0 = 1,\ w_0 = b`, 'The bias is the threshold moved to the left side, or the weight of a constant input 1.'],
  ['Decision boundary', R`\mathbf{w}\cdot\mathbf{x} + b = 0,\qquad \mathbf{w} \perp \text{boundary}`, 'A line (2 inputs), plane (3) or hyperplane (n); w points to the side that gives 1.'],
  ['Distances', R`d(\mathbf{x}) = \frac{\mathbf{w}\cdot\mathbf{x} + b}{\|\mathbf{w}\|},\qquad d(\mathbf{0}) = \frac{|b|}{\|\mathbf{w}\|}`, 'Signed distance of a point from the boundary; distance of the origin.'],
  ['Gate designs (step neuron)', R`\text{AND}: (1, 1, -1.5)\quad \text{OR}: (1, 1, -0.5)\quad \text{NAND}: (-1, -1, 1.5)\quad \text{NOT}: (-1, 0.5)`, '(w1, w2, b). XOR has no single-neuron design: it is not linearly separable.'],
];
const PH_TG = {
  'Weighted sum of the inputs plus the bias.': `Inputs-oda weighted sum + bias.`,
  'Fires when the net input is zero or more.': `Net input zero illa adhukku mela-na fire.`,
  'Binary inputs, excitatory +1 / inhibitory −1, fixed threshold, no learning.': `Binary inputs, excitatory +1 / inhibitory −1, fixed threshold, learning illa.`,
  'The bias is the threshold moved to the left side, or the weight of a constant input 1.': `Bias = left side-ku vandha threshold, illa constant input 1-oda weight.`,
  'A line (2 inputs), plane (3) or hyperplane (n); w points to the side that gives 1.': `Line (2 inputs), plane (3) illa hyperplane (n); w 1 kudukkura pakkam kaattum.`,
  'Signed distance of a point from the boundary; distance of the origin.': `Boundary-la irundhu oru point-oda signed distance; origin-oda distance.`,
  '(w1, w2, b). XOR has no single-neuron design: it is not linearly separable.': `(w1, w2, b). XOR-ku oru neuron design illa: adhu linearly separable illa.`,
};

LESSONS.push({
 num: 35, co: 'CO4', k: 'K2', title: 'The artificial neuron',
 sub: 'Explain how a neuron turns weighted inputs and a bias into a decision, design McCulloch–Pitts and step neurons for logic gates by hand, read the decision line, and code a neuron in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
