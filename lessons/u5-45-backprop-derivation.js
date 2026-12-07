/* Topic 45 · Backpropagation: the derivation (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const sig = z => 1 / (1 + Math.exp(-z));
const r4 = x => Math.round(x * 10000) / 10000;
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4), f5 = x => (Math.round(x * 100000) / 100000).toFixed(5);
const nn = x => String(r4(x));
const ex = x => x === 0 ? '0' : Math.abs(x) >= 0.001 && Math.abs(x) < 1000 ? String(Math.round(x * 100000) / 100000) : x.toExponential(2);
const texExp = x => { const s = x.toExponential(2); const [m, e] = s.split('e'); return `${m}\\times 10^{${+e}}`; };
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');

/* the tiny 1-1-1 network of this topic: x → hidden h → output o, sigmoid units, E = ½(t − o)² */
const tiny = (x, t, w1, b1, w2, b2, eta) => {
  const n1 = w1 * x + b1, h = sig(n1), n2 = w2 * h + b2, o = sig(n2), E = 0.5 * (t - o) * (t - o);
  const dO = (t - o) * o * (1 - o), dH = h * (1 - h) * w2 * dO;
  const W1 = w1 + eta * dH * x, B1 = b1 + eta * dH, W2 = w2 + eta * dO * h, B2 = b2 + eta * dO;
  const h2 = sig(W1 * x + B1), o2 = sig(W2 * h2 + B2);
  return { n1, h, n2, o, E, dO, dH, gw2: -dO * h, gb2: -dO, gw1: -dH * x, gb1: -dH, W1, B1, W2, B2, o2, E2: 0.5 * (t - o2) * (t - o2) };
};
const TN = tiny(2, 1, 0.5, 0, 0.5, 0, 1);        // x = 2, t = 1, w1 = 0.5, b1 = 0, w2 = 0.5, b2 = 0, η = 1
const tinyE = (w1, x = 2, t = 1, b1 = 0, w2 = 0.5, b2 = 0) => { const o = sig(w2 * sig(w1 * x + b1) + b2); return 0.5 * (t - o) * (t - o); };

/* the 2-2-2 network used for paths and δ-flow: x = (1, 0.5), t = (1, 0) */
const X2 = [1.0, 0.5], T2 = [1, 0];
const P0 = { W1: [[0.2, 0.4], [-0.3, 0.1]], b1: [0.1, 0.2], W2: [[0.5, -0.4], [0.3, 0.6]], b2: [0.1, -0.1] };
const scaleP = s => ({ W1: P0.W1.map(r => r.map(v => v * s)), b1: P0.b1.map(v => v * s), W2: P0.W2.map(r => r.map(v => v * s)), b2: P0.b2.map(v => v * s) });
const copyP = P => ({ W1: P.W1.map(r => r.slice()), b1: P.b1.slice(), W2: P.W2.map(r => r.slice()), b2: P.b2.slice() });
const fwd2 = (P, t = T2) => {
  const n1 = P.W1.map((r, j) => r[0] * X2[0] + r[1] * X2[1] + P.b1[j]), h = n1.map(sig);
  const n2 = P.W2.map((r, k) => r[0] * h[0] + r[1] * h[1] + P.b2[k]), o = n2.map(sig);
  const E = 0.5 * ((t[0] - o[0]) ** 2 + (t[1] - o[1]) ** 2);
  const dk = o.map((v, k) => (t[k] - v) * v * (1 - v));
  const back = [0, 1].map(j => P.W2[0][j] * dk[0] + P.W2[1][j] * dk[1]);
  const dj = h.map((v, j) => v * (1 - v) * back[j]);
  return { n1, h, n2, o, E, dk, back, dj, gW2: dk.map(d => h.map(hv => -d * hv)), gW1: dj.map(d => X2.map(xv => -d * xv)) };
};
const N2 = fwd2(P0);
/* the 8 weights of the 2-2-2 network, for the path explorer */
const WL = [
  { n: 'w(h1←x1)', L: 1, j: 0, i: 0 }, { n: 'w(h1←x2)', L: 1, j: 0, i: 1 }, { n: 'w(h2←x1)', L: 1, j: 1, i: 0 }, { n: 'w(h2←x2)', L: 1, j: 1, i: 1 },
  { n: 'w(o1←h1)', L: 2, k: 0, j: 0 }, { n: 'w(o1←h2)', L: 2, k: 0, j: 1 }, { n: 'w(o2←h1)', L: 2, k: 1, j: 0 }, { n: 'w(o2←h2)', L: 2, k: 1, j: 1 }];
/* every path from a weight to E: a list of [name, value] factors; their products add up to ∂E/∂w */
const pathsOf = (wi, P) => {
  const R = fwd2(P), w = WL[wi], out = [];
  const outPart = k => [[`∂E/∂o${k + 1} = −(t${k + 1} − o${k + 1})`, -(T2[k] - R.o[k])], [`∂o${k + 1}/∂net = o${k + 1}(1 − o${k + 1})`, R.o[k] * (1 - R.o[k])]];
  if (w.L === 2) out.push(outPart(w.k).concat([[`∂net/∂w = h${w.j + 1}`, R.h[w.j]]]));
  else for (let k = 0; k < 2; k++) out.push(outPart(k).concat([[`∂net_o${k + 1}/∂h${w.j + 1} = w(o${k + 1}←h${w.j + 1})`, P.W2[k][w.j]], [`∂h${w.j + 1}/∂net = h${w.j + 1}(1 − h${w.j + 1})`, R.h[w.j] * (1 - R.h[w.j])], [`∂net/∂w = x${w.i + 1}`, X2[w.i]]]));
  return out;
};
const gradOf = (wi, P) => pathsOf(wi, P).reduce((s, p) => s + p.reduce((m, f) => m * f[1], 1), 0);
const fdOf = (wi, P, eps = 1e-5) => {
  const w = WL[wi], A = copyP(P), B = copyP(P);
  if (w.L === 1){ A.W1[w.j][w.i] += eps; B.W1[w.j][w.i] -= eps; } else { A.W2[w.k][w.j] += eps; B.W2[w.k][w.j] -= eps; }
  return (fwd2(A).E - fwd2(B).E) / (2 * eps);
};

/* a small SVG picture of the 2-2-2 network. o: { val: {x1, x2, h1, h2, o1, o2}, sub: {...}, col: {...}, edges: { 'h1←x1': {lab, col, w} }, back } */
const NODEPOS = { x1: [70, 70], x2: [70, 200], h1: [290, 70], h2: [290, 200], o1: [510, 70], o2: [510, 200] };
const netSVG = (o = {}) => {
  const val = o.val || {}, sub = o.sub || {}, col = o.col || {}, ed = o.edges || {};
  const E = [['h1', 'x1'], ['h1', 'x2'], ['h2', 'x1'], ['h2', 'x2'], ['o1', 'h1'], ['o1', 'h2'], ['o2', 'h1'], ['o2', 'h2']];
  let s = `<svg viewBox="0 0 600 270" style="width:100%;max-width:560px;font-family:var(--mono,monospace)">`;
  E.forEach(([b, a]) => {
    const [x1, y1] = NODEPOS[a], [x2, y2] = NODEPOS[b], e = ed[`${b}←${a}`] || {};
    const c = e.col || '#c8ced8', fx = x1 + (x2 - x1) * 0.3, fy = y1 + (y2 - y1) * 0.3 + (y1 === y2 ? -7 : (y2 > y1 ? -6 : 14));
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${e.w || 2}" ${o.back && e.col ? 'stroke-dasharray="7 4"' : ''}/>`;
    if (e.lab !== undefined) s += `<text x="${fx}" y="${fy}" font-size="12" text-anchor="middle" fill="${e.col && e.col !== '#c8ced8' ? e.col : '#475467'}">${e.lab}</text>`;
  });
  Object.entries(NODEPOS).forEach(([id, [x, y]]) => {
    const c = col[id] || '#98a2b3';
    s += `<circle cx="${x}" cy="${y}" r="30" fill="${c}22" stroke="${c}" stroke-width="2.5"/><text x="${x}" y="${y - 6}" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2939">${id}</text>`;
    if (val[id] !== undefined) s += `<text x="${x}" y="${y + 12}" font-size="12" text-anchor="middle" fill="#1d2939">${val[id]}</text>`;
    if (sub[id] !== undefined) s += `<text x="${x}" y="${y + 47}" font-size="12" text-anchor="middle" fill="${c}" font-weight="700">${sub[id]}</text>`;
  });
  if (o.right) s += `<text x="575" y="140" font-size="13" text-anchor="end" fill="#c9403a" font-weight="700">${o.right}</text>`;
  return s + '</svg>';
};
/* the 1-1-1 chain drawn as boxes: x → net_h → h → net_o → o → E */
const cbox = (t, v, c, on) => `<div style="padding:6px 9px;border-radius:10px;border:2px solid ${c};background:${on ? c + '22' : '#fff'};text-align:center;min-width:64px"><div style="font-size:.78em;color:#667085">${t}</div><div style="font-family:var(--mono);font-weight:700">${v}</div></div>`;
const carr = (t, back) => `<div style="text-align:center;font-size:.74em;color:${back ? '#c9403a' : '#b45309'};min-width:52px">${t || ''}<div style="font-size:1.3em">${back ? '←' : '→'}</div></div>`;

/* ── Python shared by slides, examples and tasks (no backslashes inside) ── */
const PY_BP = `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def backprop(x, t, w1, w2):
    h = sigmoid(w1 * x)
    o = sigmoid(w2 * h)
    d_o = (t - o) * o * (1 - o)
    d_h = h * (1 - h) * w2 * d_o
    g2 = -d_o * h
    g1 = -d_h * x
    return g1, g2

g1, g2 = backprop(2.0, 1.0, 0.5, 0.5)
print(round(g1, 5), round(g2, 5))`;
const PY_NP = `def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, W1, b1, W2, b2):
    h = sigmoid(W1 @ x + b1)
    o = sigmoid(W2 @ h + b2)
    return h, o

def backprop(x, t, W1, b1, W2, b2):
    h, o = forward(x, W1, b1, W2, b2)
    delta_k = (t - o) * o * (1 - o)
    delta_j = h * (1 - h) * (W2.T @ delta_k)
    gW2 = -np.outer(delta_k, h)
    gb2 = -delta_k
    gW1 = -np.outer(delta_j, x)
    gb1 = -delta_j
    return gW1, gb1, gW2, gb2`;

/* ---------- Real life first: the cricket coach traces the blame back ---------- */
const BLAME_TABLE = en => `<table class="t"><tr><th>${en ? 'Player' : 'Player'}</th><th>${en ? 'Role' : 'Role'}</th><th>${en ? 'Mistake' : 'Thappu'}</th><th>${en ? 'Effect reaches the result through' : 'Result-ku effect edhu vazhiya pogudhu'}</th><th>${en ? 'Runs it cost' : 'Evlo runs nashtam'}</th></tr>
      <tr><td>Arun</td><td>${en ? 'bowler, over 18' : 'bowler, over 18'}</td><td>${en ? 'two full tosses' : 'rendu full toss'}</td><td>${en ? 'directly: runs in his over' : 'nera: avan over-la runs'}</td><td>7</td></tr>
      <tr><td>Bala</td><td>${en ? 'bowler, over 20' : 'bowler, over 20'}</td><td>${en ? 'a wide and a no-ball' : 'oru wide, oru no-ball'}</td><td>${en ? 'directly: runs in his over' : 'nera: avan over-la runs'}</td><td>5</td></tr>
      <tr><td>Faiz</td><td>${en ? 'fielder' : 'fielder'}</td><td>${en ? 'dropped catch in over 18, misfield in over 20' : 'over 18-la catch drop, over 20-la misfield'}</td><td>${en ? '<b>through both</b> overs (two paths)' : '<b>rendu</b> over vazhiyavum (rendu paths)'}</td><td>6 + 4 = 10</td></tr></table>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The coach who traces the blame back', b: `
    <p class="big">A college team in Coimbatore loses a T20 match by <b>12 runs</b>. Only one number is known at the end: the <b>result</b>. The coach must decide who should practise what. Who is to blame, and <b>how much</b>?</p>
    ${BLAME_TABLE(true)}
    <ul class="pts">
      <li>The <b>bowlers</b> touch the result directly: every run in their over goes straight onto the score. Easy to blame.</li>
      <li>The <b>fielder</b> Faiz never bowled, yet he cost runs: his dropped catch made over 18 worse, his misfield made over 20 worse. His effect travels <b>through</b> the bowlers' overs, along <b>two paths</b>, and the coach <b>adds</b> them: 6 + 4 = 10.</li>
      <li>The coach asks one question for every player: <b>"if this player had done slightly better, how much would the result change?"</b> That is a <b>derivative</b>. Big effect → big share of the blame → more practice.</li>
      <li>He does not replay the whole match once for every player. He walks <b>backwards once</b>: result → overs → players. That is fast.</li>
    </ul>
    <div class="remember"><b>This topic:</b> a neural network has the same problem. Only the output has a target, so only the output error is known. <b>Backpropagation</b> sends the error backwards, layer by layer, and gives every weight its exact share of the blame, <b>∂E/∂w</b>, using the chain rule (Topic 5). Then each weight is corrected in proportion to its share.</div>
    <div class="uses"><div>🏏 <b>Result</b> = output error E</div><div>🎯 <b>Bowlers</b> = output units (direct effect)</div><div>🧤 <b>Fielders</b> = hidden units (effect through the outputs)</div><div>➕ <b>Adding the overs</b> = summing over paths</div></div>`,
  tb: `
    <p class="big">Coimbatore-la oru college team T20 match-la <b>12 runs</b>-la thoathuttaanga. Mudivula theriyuradhu oru number mattum: <b>result</b>. Yaaru edha practice pannanum nu coach mudivu pannanum. Yaaru mela thappu, <b>evlo</b> thappu?</p>
    ${BLAME_TABLE(false)}
    <ul class="pts">
      <li><b>Bowlers</b> result-a nera thoduvaanga: avanga over-la vara ovvoru run-um nera score-ku pogum. Thappu solla easy.</li>
      <li><b>Fielder</b> Faiz bowl-e pannala, aana runs nashtam aakkinaan: catch drop over 18-a mosam aakkuchu, misfield over 20-a mosam aakkuchu. Avan effect bowlers-oda overs <b>vazhiya</b>, <b>rendu paths</b>-la pogudhu; coach rendaiyum <b>add</b> pannuraar: 6 + 4 = 10.</li>
      <li>Ovvoru player-kkum coach oru kelvi kekkuraar: <b>"indha player konjam better-aa pannirundhaa, result evlo maarirukkum?"</b> Adhu dhaan <b>derivative</b>. Periya effect → periya pangu thappu → adhiga practice.</li>
      <li>Ovvoru player-kkum mottha match-a thirumba aada vekkala. Oru thadava <b>pinnaadi</b> nadakkuraar: result → overs → players. Adhu vegam.</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> neural network-kkum adhe problem. Output-ku mattum dhaan target irukku, so output error mattum dhaan theriyum. <b>Backpropagation</b> error-a layer layer-aa pinnaadi anuppi, ovvoru weight-kkum adhoda sariyaana pangu thappu <b>∂E/∂w</b>-a chain rule (Topic 5) vechu kudukkum. Appuram ovvoru weight-um adhoda pangukku yetha maadhiri correct aagum.</div>
    <div class="uses"><div>🏏 <b>Result</b> = output error E</div><div>🎯 <b>Bowlers</b> = output units (nera effect)</div><div>🧤 <b>Fielders</b> = hidden units (outputs vazhiya effect)</div><div>➕ <b>Overs-a add pannradhu</b> = paths mela sum</div></div>`,
  help: { say: 'Blame for a player = how much the result changes when that player changes a little. A fielder affects the result only through the overs he fielded in, so his blame is the sum over those overs. A network weight is the same: its blame is ∂E/∂w, added up over every path to the error.',
    words: [['Credit assignment', L2s('deciding how much each part of a system is responsible for the final result', 'final result-ku ovvoru part-um evlo poruppu nu mudivu pannradhu')], ['Direct effect', L2s('a change that reaches the result in one step (bowler → score)', 'oru step-la result-a thodura maatram (bowler → score)')], ['Indirect effect', L2s('a change that reaches the result through something else (fielder → over → score)', 'vera onnu vazhiya result-a thodura maatram (fielder → over → score)')]],
    steps: [['Total runs given away by mistakes.', R`7 + 5 + 10 = 22 \text{ runs}`], ['Arun and Bala: direct, one path each.', R`\text{Arun} = 7,\quad \text{Bala} = 5`], ['Faiz: two paths, one through each over.', R`\text{Faiz} = 6 + 4 = 10`], ['Shares of the blame.', R`\tfrac{7}{22} = 0.32,\quad \tfrac{5}{22} = 0.23,\quad \tfrac{10}{22} = 0.45`], ['Network version: blame of a weight.', R`\frac{\partial E}{\partial w} = \sum_{\text{paths}} \big(\text{product of the local effects along the path}\big)`]],
    answer: 'Faiz carries the largest share (10 of 22 runs), even though he never bowled, because his effect came through two paths. Backpropagation finds this kind of indirect blame for every hidden weight.',
    tg: { say: 'Oru player-oda thappu = andha player konjam maarinaa result evlo maarum. Fielder avan field panna overs vazhiya mattum result-a thoduvaan, so avan thappu andha overs mela sum. Network weight-um adhe: adhoda thappu ∂E/∂w, error-ku pogura ella paths mela add panninadhu.',
      steps: ['Thappugalaala pona mottha runs.', 'Arun, Bala: nera, ovvorutharukkum oru path.', 'Faiz: rendu paths, ovvoru over vazhiyavum onnu.', 'Thappu pangugal.', 'Network version: oru weight-oda thappu.'],
      answer: 'Faiz bowl pannaama irundhaalum romba periya pangu (22-la 10 runs), yenna avan effect rendu paths-la vandhuchu. Ovvoru hidden weight-kkum indha maadhiri indirect thappu-va backpropagation kandupidikkum.' } },
  check: { q: 'Faiz cost 6 runs through over 18 and 4 runs through over 20. What is his total effect on the result?', opts: ['6 (only the bigger path)', '10 (add the two paths)', '24 (multiply the two paths)'], ans: 1,
    why: 'Each path is a separate way his mistakes reached the score, so the effects add: 6 + 4 = 10. In a network the gradient of a hidden weight is also a sum over paths.', hint: 'Two separate routes to the same result: do their effects add or multiply?',
    tg: { q: 'Faiz over 18 vazhiya 6 runs, over 20 vazhiya 4 runs nashtam aakkinaan. Result mela avan mottha effect enna?', why: 'Ovvoru path-um avan thappu score-a thodura thani vazhi, so effects add aagum: 6 + 4 = 10. Network-la hidden weight-oda gradient-um paths mela sum dhaan.', hint: 'Ore result-ku rendu thani vazhigal: effects add aagumaa, multiply aagumaa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`o_k = \sigma\Big(\sum_j w_{kj}h_j + b_k\Big)`, 'o = sigmoid(W2 @ h + b2)', 'forward pass of the output layer (all k at once)', 'output layer forward pass (ella k-um oru thadava-la)'],
  ['#0f766e', R`E = \tfrac12\sum_k (t_k - o_k)^2`, 'E = 0.5 * np.sum((t - o) ** 2)', 'squared error of one example', 'oru example-oda squared error'],
  ['#c9403a', R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`, 'delta_k = (t - o) * o * (1 - o)', 'output deltas: error × sigmoid slope', 'output deltas: error × sigmoid slope'],
  ['#6d4bc2', R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`, 'delta_j = h * (1 - h) * (W2.T @ delta_k)', 'hidden deltas: W2.T @ adds w_kj δ_k over k', 'hidden deltas: W2.T @ k mela w_kj δ_k-a add pannum'],
  ['#d97706', R`\frac{\partial E}{\partial w_{kj}} = -\delta_k h_j`, 'gW2 = -np.outer(delta_k, h)', 'all output-layer gradients as one matrix', 'ella output-layer gradients oru matrix-aa'],
  ['#2e44b8', R`\Delta w_{ji} = \eta\,\delta_j x_i,\ \ \Delta b_j = \eta\,\delta_j`, 'W1 += eta * np.outer(delta_j, x); b1 += eta * delta_j', 'update: η × delta × input (input 1 for a bias)', 'update: η × delta × input (bias-ku input 1)'],
  ['#c9403a', R`\delta^{(L)} = \mathbf{o} - \mathbf{t}`, 'd_out = o - t', 'softmax + cross-entropy output delta (matrix sign)', 'softmax + cross-entropy output delta (matrix sign)'],
  ['#0f766e', R`\frac{\partial E}{\partial w} \approx \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`, '(E(w + eps) - E(w - eps)) / (2 * eps)', 'gradient check: centred finite difference', 'gradient check: centred finite difference'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every backprop formula is one line of numpy', b: `
    <p>${L2s('Before we trace the code, match each formula with the line that computes it. The colour of the maths is the colour of the code. A sum over k becomes a matrix product; "for every j and i" becomes <code>np.outer</code>.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha compute pannura line-oda match pannunga. Maths colour = code colour. k mela sum = matrix product; "ovvoru j, i-kkum" = <code>np.outer</code>.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why <code>W2.T</code>?</b> Row k of W2 holds the weights <i>into</i> output k. Column j holds the weights <i>out of</i> hidden unit j, which is exactly what δ_j needs. Transposing turns columns into rows, so <code>W2.T @ delta_k</code> gives Σ_k w_kj δ_k for every j at once.', '<b>Yen <code>W2.T</code>?</b> W2-oda row k = output k-<i>kku</i> varra weights. Column j = hidden unit j-<i>la irundhu</i> pogura weights, δ_j-ku venumnadhu idhu dhaan. Transpose columns-a rows aakkum, so <code>W2.T @ delta_k</code> ella j-kkum Σ_k w_kj δ_k-a oru thadava-la kudukkum.')}</div>`,
  help: { say: 'Each piece of the derivation has a numpy twin. Vectors replace the indices j and k; a matrix–vector product replaces the sum over k; an outer product replaces "for every j and i".',
    formula: [[R`\sum_k w_{kj}\delta_k = (W_2^{T}\delta)_j`, L2s('a sum over k is a transposed matrix product', 'k mela sum = transpose matrix product')]],
    steps: [['Output deltas of the 2-2-2 network.', R`\delta_k = (0.44615)(0.24710),\ (-0.59369)(0.24122) = (0.11024,\ -0.14321)`], ['W2 transposed times the deltas.', R`W_2^T\delta = \begin{pmatrix}0.5 & 0.3\\ -0.4 & 0.6\end{pmatrix}\begin{pmatrix}0.11024\\ -0.14321\end{pmatrix} = \begin{pmatrix}0.01216\\ -0.13002\end{pmatrix}`], ['Multiply by h(1 − h) element by element.', R`\delta_j = (0.23500 \times 0.01216,\ 0.24984 \times (-0.13002)) = (0.00286,\ -0.03249)`], ['Outer product gives all four hidden-layer gradients.', R`-\delta_j x^T = -\begin{pmatrix}0.00286\\ -0.03249\end{pmatrix}(1\ \ 0.5) = \begin{pmatrix}-0.00286 & -0.00143\\ 0.03249 & 0.01624\end{pmatrix}`]],
    answer: 'The code is the formula: delta_k, delta_j = h(1 − h)·(W2.T @ delta_k), gradients = −outer(delta, input).',
    tg: { say: 'Derivation-oda ovvoru piece-kkum numpy twin irukku. Indices j, k-ku badhila vectors; k mela sum-ku badhila matrix–vector product; "ovvoru j, i-kkum"-ku badhila outer product.',
      steps: ['2-2-2 network-oda output deltas.', 'W2 transpose × deltas.', 'h(1 − h)-aal element by element multiply.', 'Outer product naalu hidden-layer gradients-um kudukkum.'],
      answer: 'Code = formula: delta_k, delta_j = h(1 − h)·(W2.T @ delta_k), gradients = −outer(delta, input).' } },
  check: { q: 'Which line computes the hidden deltas δ_j = h_j(1 − h_j) Σ_k w_kj δ_k?', opts: ['<code>h * (1 - h) * (W2 @ delta_k)</code>', '<code>h * (1 - h) * (W2.T @ delta_k)</code>', '<code>(t - o) * o * (1 - o)</code>'], ans: 1,
    why: 'The sum runs over the outputs k for a fixed hidden unit j: that is column j of W2, so we need the transpose W2.T.', hint: 'Which index is summed: the row index k or the column index j?',
    tg: { q: 'δ_j = h_j(1 − h_j) Σ_k w_kj δ_k-a endha line compute pannum?', why: 'Fixed hidden unit j-ku outputs k mela sum: adhu W2-oda column j, so transpose W2.T venum.', hint: 'Endha index sum aagudhu: row index k-aa, column index j-aa?' } } };

/* ---------- the slides ---------- */
const NOTATION_TABLE = en => `<table class="t"><tr><th>${en ? 'Symbol (this topic, Mitchell)' : 'Symbol (indha topic, Mitchell)'}</th><th>${en ? 'Meaning' : 'Artham'}</th><th>${en ? 'Topic 42 notation' : 'Topic 42 notation'}</th></tr>
      <tr><td>${T('x_i')}</td><td>${en ? 'input i' : 'input i'}</td><td>${T('a^{(0)}_i')}</td></tr>
      <tr><td>${T(R`net_j = \sum_i w_{ji}x_i + b_j`)}</td><td>${en ? 'weighted sum into hidden unit j' : 'hidden unit j-kku pogura weighted sum'}</td><td>${T('z^{(1)}_j')}</td></tr>
      <tr><td>${T(R`h_j = \sigma(net_j)`)}</td><td>${en ? 'output of hidden unit j' : 'hidden unit j-oda output'}</td><td>${T('a^{(1)}_j')}</td></tr>
      <tr><td>${T(R`net_k = \sum_j w_{kj}h_j + b_k`)}</td><td>${en ? 'weighted sum into output unit k' : 'output unit k-kku pogura weighted sum'}</td><td>${T('z^{(2)}_k')}</td></tr>
      <tr><td>${T(R`o_k = \sigma(net_k)`)}</td><td>${en ? 'network output k' : 'network output k'}</td><td>${T('a^{(2)}_k')}</td></tr>
      <tr><td>${T('t_k')}</td><td>${en ? 'target (correct answer) for output k' : 'output k-oda target (sariyaana answer)'}</td><td>${T('y_k')}</td></tr>
      <tr><td>${T('w_{ji},\\ w_{kj}')}</td><td>${en ? 'weight <b>into</b> j from i; <b>into</b> k from j (first index = receiving unit)' : 'i-la irundhu j-<b>kku</b>; j-la irundhu k-<b>kku</b> weight (first index = vaangura unit)'}</td><td>${T('W^{(1)}_{ji},\\ W^{(2)}_{kj}')}</td></tr></table>`;
const RULES_TABLE = en => `<table class="t"><tr><th>${en ? 'What' : 'Enna'}</th><th>${en ? 'Delta' : 'Delta'}</th><th>${en ? 'Gradient' : 'Gradient'}</th><th>${en ? 'Update (gradient descent)' : 'Update (gradient descent)'}</th></tr>
      <tr><td>${en ? 'output weight' : 'output weight'} ${T('w_{kj}')}</td><td>${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}</td><td>${T(R`-\delta_k h_j`)}</td><td>${T(R`w_{kj} \leftarrow w_{kj} + \eta\,\delta_k h_j`)}</td></tr>
      <tr><td>${en ? 'output bias' : 'output bias'} ${T('b_k')}</td><td>${T(R`\delta_k`)}</td><td>${T(R`-\delta_k \cdot 1`)}</td><td>${T(R`b_k \leftarrow b_k + \eta\,\delta_k`)}</td></tr>
      <tr><td>${en ? 'hidden weight' : 'hidden weight'} ${T('w_{ji}')}</td><td>${T(R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)}</td><td>${T(R`-\delta_j x_i`)}</td><td>${T(R`w_{ji} \leftarrow w_{ji} + \eta\,\delta_j x_i`)}</td></tr>
      <tr><td>${en ? 'hidden bias' : 'hidden bias'} ${T('b_j')}</td><td>${T(R`\delta_j`)}</td><td>${T(R`-\delta_j \cdot 1`)}</td><td>${T(R`b_j \leftarrow b_j + \eta\,\delta_j`)}</td></tr></table>`;
const TINY_TABLE = en => `<table class="t"><tr><th>${en ? 'Step' : 'Step'}</th><th>${en ? 'Formula' : 'Formula'}</th><th>${en ? 'Numbers' : 'Numbers'}</th><th>${en ? 'Value' : 'Value'}</th></tr>
      <tr><td>1</td><td>${T('net_h = w_1x + b_1')}</td><td>0.5 × 2 + 0</td><td>1.0000</td></tr>
      <tr><td>2</td><td>${T(R`h = \sigma(net_h)`)}</td><td>1 / (1 + e<sup>−1</sup>)</td><td>0.7311</td></tr>
      <tr><td>3</td><td>${T('net_o = w_2h + b_2')}</td><td>0.5 × 0.7311 + 0</td><td>0.3655</td></tr>
      <tr><td>4</td><td>${T(R`o = \sigma(net_o)`)}</td><td>1 / (1 + e<sup>−0.3655</sup>)</td><td>0.5904</td></tr>
      <tr><td>5</td><td>${T(R`E = \tfrac12(t - o)^2`)}</td><td>½ (0.4096)²</td><td>0.0839</td></tr>
      <tr><td>6</td><td>${T(R`\delta_o = (t - o)o(1 - o)`)}</td><td>0.4096 × 0.5904 × 0.4096</td><td><b>0.0991</b></td></tr>
      <tr><td>7</td><td>${T(R`\delta_h = h(1 - h)\,w_2\,\delta_o`)}</td><td>0.7311 × 0.2689 × 0.5 × 0.0991</td><td><b>0.00974</b></td></tr>
      <tr><td>8</td><td>${T(R`\partial E/\partial w_2 = -\delta_o h`)}</td><td>−0.0991 × 0.7311</td><td>−0.0724</td></tr>
      <tr><td>9</td><td>${T(R`\partial E/\partial w_1 = -\delta_h x`)}</td><td>−0.00974 × 2</td><td>−0.0195</td></tr>
      <tr><td>10</td><td>${en ? 'updates (η = 1)' : 'updates (η = 1)'}</td><td>${T(R`w_2 = 0.5 + 0.0724,\ b_2 = 0 + 0.0991,\ w_1 = 0.5 + 0.0195,\ b_1 = 0 + 0.0097`)}</td><td>0.5724, 0.0991, 0.5195, 0.0097</td></tr>
      <tr><td>11</td><td>${en ? 'new forward pass' : 'pudhu forward pass'}</td><td>${T(R`o' = 0.6278`)}</td><td>${T(R`E' = 0.0693 < 0.0839`)} ✓</td></tr></table>`;
const MISTAKES = en => `<table class="t"><tr><th>${en ? 'Mistake' : 'Thappu'}</th><th>${en ? 'Wrong' : 'Thappaana vazhi'}</th><th>${en ? 'Right' : 'Sariyaana vazhi'}</th></tr>
      <tr><td>${en ? 'Dropping the sigmoid slope' : 'Sigmoid slope-a vittudradhu'}</td><td>${T(R`\delta_k = t_k - o_k`)}</td><td>${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)} ${en ? '(only softmax/sigmoid + cross-entropy drops it)' : '(softmax/sigmoid + cross-entropy-la mattum adhu poidum)'}</td></tr>
      <tr><td>${en ? 'Putting net into o(1 − o)' : 'o(1 − o)-la net-a podradhu'}</td><td>${T(R`net(1 - net) = 0.3655 \times 0.6345`)}</td><td>${T(R`o(1 - o) = 0.5904 \times 0.4096 = 0.2418`)}</td></tr>
      <tr><td>${en ? 'Updating W2 before computing the hidden deltas' : 'Hidden deltas-ku munnaadi W2-a update pannradhu'}</td><td>${en ? 'δ_j with the <b>new</b> w_kj' : '<b>pudhu</b> w_kj-oda δ_j'}</td><td>${en ? 'compute <b>all</b> deltas with the old weights, then update' : 'pazhaya weights-oda <b>ella</b> deltas-um kandupidichu, appuram update'}</td></tr>
      <tr><td>${en ? 'Wrong index in the back-sum' : 'Back-sum-la thappu index'}</td><td>${T(R`\sum_k w_{jk}\delta_k`)} ${en ? '(row of W2)' : '(W2 row)'}</td><td>${T(R`\sum_k w_{kj}\delta_k`)} ${en ? '(column j of W2: <code>W2.T @ d</code>)' : '(W2 column j: <code>W2.T @ d</code>)'}</td></tr>
      <tr><td>${en ? 'Mixing the two sign conventions' : 'Rendu sign conventions-a kalakkuradhu'}</td><td>${T(R`w \leftarrow w - \eta\,\delta x`)} ${en ? 'with δ = (t − o)…' : 'δ = (t − o)… vechu'}</td><td>${en ? 'Mitchell: δ = −∂E/∂net, so <b>+</b>η δ x; matrix form: δ = +∂E/∂z, so <b>−</b>η δ aᵀ' : 'Mitchell: δ = −∂E/∂net, so <b>+</b>η δ x; matrix form: δ = +∂E/∂z, so <b>−</b>η δ aᵀ'}</td></tr>
      <tr><td>${en ? 'Forgetting the biases' : 'Biases-a marandhudradhu'}</td><td>${en ? 'only the weights change' : 'weights mattum maarum'}</td><td>${T(R`\Delta b = \eta\,\delta \times 1`)}</td></tr>
      <tr><td>${en ? 'Gradient check with a bad step' : 'Thappaana step-oda gradient check'}</td><td>${en ? 'ε = 1 (truncation) or ε = 1e-14 (round-off)' : 'ε = 1 (truncation) illa ε = 1e-14 (round-off)'}</td><td>${en ? 'centred difference with ε ≈ 1e-3 to 1e-6' : 'ε ≈ 1e-3 to 1e-6-oda centred difference'}</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use, and the credit assignment problem', b: `
    <p class="big">In Topic 40 the <b>delta rule</b> trained one sigmoid unit: its error ${T('t - o')} is known, so ${T(R`\Delta w_i = \eta\,(t - o)\,o(1 - o)\,x_i`)}. In a multi-layer network (Topic 42) the <b>hidden units have no target</b>. Nobody tells us what ${T('h_j')} "should" be. So how much should a hidden weight change? That is the <b>credit assignment problem</b>.</p>
    <div class="glossary">
      <div><b>Credit assignment</b>Giving every weight its share of the blame for the output error.</div>
      <div><b>Computational graph</b>The network drawn as small steps (multiply, add, sigmoid, error), each feeding the next.</div>
      <div><b>Local derivative</b>The slope of one small step with respect to its own input (e.g. ${T(R`\partial o/\partial net = o(1-o)`)}).</div>
      <div><b>Path</b>A route through the graph from a weight to the error E.</div>
      <div><b>Forward pass</b>Compute all ${T('net')}, ${T('h')}, ${T('o')} and E, from the inputs to the output.</div>
      <div><b>Backward pass</b>Compute the deltas from the output back to the first layer.</div>
      <div><b>Delta δ</b>The error signal of a unit: ${T(R`\delta = -\partial E/\partial net`)} (Mitchell's sign).</div>
      <div><b>Gradient</b>All the ${T(R`\partial E/\partial w`)} values together; gradient descent steps against it.</div>
      <div><b>Gradient checking</b>Testing the backprop gradient against a slow finite-difference estimate.</div>
    </div>
    <div class="remember"><b>The answer of this topic:</b> ${T(R`\partial E/\partial w`)} for <b>any</b> weight = (delta of the unit the weight goes <b>into</b>) × (input that comes along the weight), with a minus sign. Output deltas come from the error; hidden deltas come from the deltas one layer above. Repeat backwards.</div>`,
    tb: `
    <p class="big">Topic 40-la <b>delta rule</b> oru sigmoid unit-a train pannuchu: adhoda error ${T('t - o')} theriyum, so ${T(R`\Delta w_i = \eta\,(t - o)\,o(1 - o)\,x_i`)}. Multi-layer network-la (Topic 42) <b>hidden units-ku target illa</b>. ${T('h_j')} enna-aa irukkanum nu yaarum solla maattaanga. Appo oru hidden weight evlo maaranum? Adhu dhaan <b>credit assignment problem</b>.</p>
    <div class="glossary">
      <div><b>Credit assignment</b>Output error-ku ovvoru weight-kkum adhoda pangu thappu kudukkuradhu.</div>
      <div><b>Computational graph</b>Network-a chinna steps-aa (multiply, add, sigmoid, error) varainjadhu; ovvonnum adutthadhukku feed pannum.</div>
      <div><b>Local derivative</b>Oru chinna step-oda slope, adhoda sondha input-ai poruthu (e.g. ${T(R`\partial o/\partial net = o(1-o)`)}).</div>
      <div><b>Path</b>Graph-la oru weight-la irundhu error E varaikkum oru vazhi.</div>
      <div><b>Forward pass</b>Inputs-la irundhu output varaikkum ella ${T('net')}, ${T('h')}, ${T('o')}, E-um kandupidikkuradhu.</div>
      <div><b>Backward pass</b>Output-la irundhu first layer varaikkum pinnaadi deltas kandupidikkuradhu.</div>
      <div><b>Delta δ</b>Oru unit-oda error signal: ${T(R`\delta = -\partial E/\partial net`)} (Mitchell sign).</div>
      <div><b>Gradient</b>Ella ${T(R`\partial E/\partial w`)} values-um serndhu; gradient descent adhukku ethira step edukkum.</div>
      <div><b>Gradient checking</b>Backprop gradient-a slow-aana finite-difference estimate-oda test pannradhu.</div>
    </div>
    <div class="remember"><b>Indha topic-oda answer:</b> <b>endha</b> weight-kkum ${T(R`\partial E/\partial w`)} = (weight <b>pogura</b> unit-oda delta) × (weight vazhiya varra input), minus sign-oda. Output deltas error-la irundhu varum; hidden deltas oru layer mela irukura deltas-la irundhu varum. Pinnaadi repeat.</div>`,
    help: { say: 'For an output unit the error is known, so the delta rule works. For a hidden unit there is no target. Backpropagation solves this by computing how E changes when the hidden unit\'s net input changes, using the chain rule through the outputs.',
      words: [['Target t', L2s('the correct answer we want the output to give', 'output kudukkanum nu naama ninaikkura sariyaana answer')], ['Hidden unit', L2s('a unit between the inputs and the outputs; we never see its correct value', 'inputs-kkum outputs-kkum naduvula irukura unit; adhoda sariyaana value theriyaadhu')], ['Delta rule (Topic 40)', L2s('Δw = η (t − o) o(1 − o) x for one sigmoid unit', 'oru sigmoid unit-ku Δw = η (t − o) o(1 − o) x')]],
      steps: [['Output unit: the error is known.', R`t - o \text{ is a number we can compute}`], ['So its weights follow the delta rule.', R`\Delta w = \eta\,(t - o)\,o(1 - o)\,h`], ['Hidden unit: no target, so "t − h" does not exist.', R`t_h = \;?`], ['Instead ask the chain rule: how does E change with net_j?', R`\frac{\partial E}{\partial net_j} = \sum_k \frac{\partial E}{\partial net_k}\frac{\partial net_k}{\partial net_j}`], ['That quantity (with a minus sign) is the hidden delta.', R`\delta_j = -\frac{\partial E}{\partial net_j}`]],
      answer: 'Hidden units get their "error" from the deltas of the units they feed: that is the whole idea of backpropagation.',
      tg: { say: 'Output unit-ku error theriyum, so delta rule work aagum. Hidden unit-ku target illa. Hidden unit-oda net input maarum bodhu E evlo maarum nu outputs vazhiya chain rule vechu kandupidichu backpropagation idha solve pannum.',
        steps: ['Output unit: error theriyum.', 'So adhoda weights delta rule-a follow pannum.', 'Hidden unit: target illa, so "t − h" kidaiyaadhu.', 'Badhila chain rule-a kelunga: net_j-oda E epdi maarum?', 'Andha quantity (minus sign-oda) = hidden delta.'],
        answer: 'Hidden units avanga feed panra units-oda deltas-la irundhu "error" vaangum: backpropagation-oda mottha idea idhu dhaan.' } },
    check: { q: 'Why can\'t we use the delta rule directly for a hidden unit?', opts: [['Its sigmoid has no derivative', 'Adhoda sigmoid-ku derivative illa'], ['It has no target value, so t − h is unknown', 'Adhukku target illa, so t − h theriyaadhu'], ['Hidden weights do not affect the error', 'Hidden weights error-a affect pannaadhu']], ans: 1,
      why: 'The training data gives targets only for the outputs. A hidden unit\'s error has to be worked out from how it affects the outputs: the hidden delta.', hint: 'What does the training data contain for each example?',
      tg: { q: 'Hidden unit-ku delta rule-a nera yen use panna mudiyaadhu?', why: 'Training data outputs-ku mattum dhaan targets kudukkum. Hidden unit-oda error-a adhu outputs-a epdi affect pannudhu nu vechu kandupidikkanum: hidden delta.', hint: 'Ovvoru example-kkum training data-la enna irukku?' } } },

  { k: 'New word', t: 'Computational graph: the chain rule along one path', b: `
    ${wordBox('Computational graph and path product', 'Break the network into tiny steps: multiply by a weight, add, squash with a sigmoid, compare with the target. Each step has an easy slope (local derivative). To see how a weight affects the error, <b>multiply the local slopes along the path</b> from the weight to E.', `For the 1-1-1 network ${T(R`x \xrightarrow{w_1} net_h \to h \xrightarrow{w_2} net_o \to o \to E`)}: ${T(R`\frac{\partial E}{\partial w_1} = \frac{\partial E}{\partial o}\cdot\frac{\partial o}{\partial net_o}\cdot\frac{\partial net_o}{\partial h}\cdot\frac{\partial h}{\partial net_h}\cdot\frac{\partial net_h}{\partial w_1}`)}`, 'Every deep-learning library (Keras, PyTorch) builds this graph during the forward pass and walks it backwards to get all the gradients ("autograd").', { plain: 'Network-a romba chinna steps-aa odainga: weight-aal multiply, add, sigmoid-aal squash, target-oda compare. Ovvoru step-kkum easy slope (local derivative) irukku. Oru weight error-a epdi affect pannudhu nu paakka, weight-la irundhu E varaikkum <b>path-la local slopes-a multiply pannunga</b>.', ml: 'Ella deep-learning library-um (Keras, PyTorch) forward pass-la indha graph-a build panni, pinnaadi nadandhu ella gradients-um kandupidikkum ("autograd").' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="chainpath"></div>
    <p>${L2s(`Tiny network: ${T('x = 2,\\ t = 1,\\ w_1 = w_2 = 0.5,\\ b_1 = b_2 = 0')}. The five local slopes are −0.4096, 0.2418, 0.5, 0.1966 and 2; their product is ${T(R`\partial E/\partial w_1 = -0.0195`)}. Stopping one step early (after 0.2418) gives ${T(R`\partial E/\partial net_o = -0.0991`)}: that number, with its sign flipped, is the output <b>delta</b>.`, `Tiny network: ${T('x = 2,\\ t = 1,\\ w_1 = w_2 = 0.5,\\ b_1 = b_2 = 0')}. Anju local slopes −0.4096, 0.2418, 0.5, 0.1966, 2; avanga product ${T(R`\partial E/\partial w_1 = -0.0195`)}. Oru step munnaadiye (0.2418-ku appuram) niruthinaa ${T(R`\partial E/\partial net_o = -0.0991`)}: andha number sign maathinaa output <b>delta</b>.`)}</p>`,
    help: { say: 'Write the network as a chain of simple steps. The derivative of E with respect to a weight is the product of the step-by-step slopes along the path from the weight to E.',
      formula: [[R`\frac{\partial E}{\partial w_1} = \frac{\partial E}{\partial o}\,\frac{\partial o}{\partial net_o}\,\frac{\partial net_o}{\partial h}\,\frac{\partial h}{\partial net_h}\,\frac{\partial net_h}{\partial w_1}`, L2s('chain rule with five links', 'anju links-oda chain rule')]],
      symbols: [[T(R`\partial E/\partial o`), L2s('slope of ½(t − o)² in o', 'o-la ½(t − o)²-oda slope'), '−(t − o) = −0.4096'], [T(R`\partial o/\partial net_o`), L2s('slope of the output sigmoid', 'output sigmoid slope'), 'o(1 − o) = 0.2418'], [T(R`\partial net_o/\partial h`), L2s('the weight on the path', 'path-la irukura weight'), 'w₂ = 0.5'], [T(R`\partial h/\partial net_h`), L2s('slope of the hidden sigmoid', 'hidden sigmoid slope'), 'h(1 − h) = 0.1966'], [T(R`\partial net_h/\partial w_1`), L2s('the input on the path', 'path-la varra input'), 'x = 2']],
      steps: [['Forward pass.', R`net_h = 1,\ h = 0.7311,\ net_o = 0.3655,\ o = 0.5904,\ E = 0.0839`], ['First two links (error and output sigmoid).', R`(-0.4096)(0.2418) = -0.0991 = -\delta_o`], ['Through w₂ to h.', R`-0.0991 \times 0.5 = -0.0495`], ['Through the hidden sigmoid.', R`-0.0495 \times 0.1966 = -0.00974 = -\delta_h`], ['Last link: the input.', R`-0.00974 \times 2 = -0.0195 = \partial E/\partial w_1`]],
      answer: '∂E/∂w₁ = −0.0195: negative, so increasing w₁ lowers the error.',
      tg: { say: 'Network-a simple steps-oda chain-aa ezhudhunga. Oru weight-a poruthu E-oda derivative = weight-la irundhu E varaikkum path-la ovvoru step slope-oda product.',
        steps: ['Forward pass.', 'Modhal rendu links (error, output sigmoid).', 'w₂ vazhiya h-ku.', 'Hidden sigmoid vazhiya.', 'Kadaisi link: input.'],
        answer: '∂E/∂w₁ = −0.0195: negative, so w₁-a adhigam panna error kuraiyum.' } },
    check: { q: 'Along the path to w₂ the local slopes are −0.4096, 0.2418 and h = 0.7311. What is ∂E/∂w₂?', opts: ['−0.0724', '−0.0991', '0.0724'], ans: 0,
      why: '(−0.4096)(0.2418)(0.7311) = −0.0991 × 0.7311 = −0.0724. The last link ∂net_o/∂w₂ is the input to that weight, h.', hint: 'Multiply all three; the sign comes from the first factor.',
      tg: { q: 'w₂-ku path-la local slopes −0.4096, 0.2418, h = 0.7311. ∂E/∂w₂ enna?', why: '(−0.4096)(0.2418)(0.7311) = −0.0991 × 0.7311 = −0.0724. Kadaisi link ∂net_o/∂w₂ = andha weight-oda input h.', hint: 'Moonaiyum multiply pannunga; sign first factor-la irundhu varum.' } } },

  { k: 'Step 1 of the theory', t: 'More than one path: add the path products', b: `
    <p>In a 2-2-2 network a hidden weight such as ${T(R`w(h_1 \leftarrow x_1)`)} changes ${T('h_1')}, and ${T('h_1')} feeds <b>both</b> outputs. So there are <b>two paths</b> to E. The <b>multivariable chain rule</b> says: multiply along each path, then <b>add</b> the paths.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{ji}} = \sum_{k} \underbrace{\frac{\partial E}{\partial o_k}\,\frac{\partial o_k}{\partial net_k}\,\frac{\partial net_k}{\partial h_j}}_{\text{path through output }k}\;\frac{\partial h_j}{\partial net_j}\,\frac{\partial net_j}{\partial w_{ji}}`)}</div>
    <p>Network: ${T(R`x = (1, 0.5),\ t = (1, 0)`)}, ${T(R`W_1 = \begin{pmatrix}0.2 & 0.4\\ -0.3 & 0.1\end{pmatrix},\ b_1 = (0.1, 0.2),\ W_2 = \begin{pmatrix}0.5 & -0.4\\ 0.3 & 0.6\end{pmatrix},\ b_2 = (0.1, -0.1)`)}. Forward pass: ${T(R`h = (0.62246, 0.48750),\ o = (0.55385, 0.59369)`)}.</p>
    <table class="t"><tr><th>Path</th><th>∂E/∂o</th><th>o(1 − o)</th><th>weight to h₁</th><th>h₁(1 − h₁)</th><th>x₁</th><th>product</th></tr>
      <tr><td>via o₁</td><td>−0.44615</td><td>0.24710</td><td>0.5</td><td>0.23500</td><td>1</td><td><b>−0.01295</b></td></tr>
      <tr><td>via o₂</td><td>+0.59369</td><td>0.24122</td><td>0.3</td><td>0.23500</td><td>1</td><td><b>+0.01010</b></td></tr>
      <tr><td colspan="6"><b>sum = ∂E/∂w(h₁←x₁)</b></td><td><b>−0.00286</b></td></tr></table>
    <div class="remember"><b>Look:</b> o₁ wants h₁ bigger (it is below its target 1), o₂ wants h₁ smaller (it is above its target 0). The two paths <b>almost cancel</b>, so this weight gets only a small push. A finite-difference check gives −0.00286 too.</div>`,
    tb: `
    <p>2-2-2 network-la ${T(R`w(h_1 \leftarrow x_1)`)} maadhiri oru hidden weight ${T('h_1')}-a maathum, ${T('h_1')} <b>rendu</b> outputs-kkum feed pannum. So E-ku <b>rendu paths</b>. <b>Multivariable chain rule</b>: ovvoru path-layum multiply pannunga, appuram paths-a <b>add</b> pannunga.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{ji}} = \sum_{k} \underbrace{\frac{\partial E}{\partial o_k}\,\frac{\partial o_k}{\partial net_k}\,\frac{\partial net_k}{\partial h_j}}_{\text{path through output }k}\;\frac{\partial h_j}{\partial net_j}\,\frac{\partial net_j}{\partial w_{ji}}`)}</div>
    <p>Network: ${T(R`x = (1, 0.5),\ t = (1, 0)`)}, ${T(R`W_1 = \begin{pmatrix}0.2 & 0.4\\ -0.3 & 0.1\end{pmatrix},\ b_1 = (0.1, 0.2),\ W_2 = \begin{pmatrix}0.5 & -0.4\\ 0.3 & 0.6\end{pmatrix},\ b_2 = (0.1, -0.1)`)}. Forward pass: ${T(R`h = (0.62246, 0.48750),\ o = (0.55385, 0.59369)`)}.</p>
    <table class="t"><tr><th>Path</th><th>∂E/∂o</th><th>o(1 − o)</th><th>h₁-ku weight</th><th>h₁(1 − h₁)</th><th>x₁</th><th>product</th></tr>
      <tr><td>o₁ vazhiya</td><td>−0.44615</td><td>0.24710</td><td>0.5</td><td>0.23500</td><td>1</td><td><b>−0.01295</b></td></tr>
      <tr><td>o₂ vazhiya</td><td>+0.59369</td><td>0.24122</td><td>0.3</td><td>0.23500</td><td>1</td><td><b>+0.01010</b></td></tr>
      <tr><td colspan="6"><b>sum = ∂E/∂w(h₁←x₁)</b></td><td><b>−0.00286</b></td></tr></table>
    <div class="remember"><b>Paarunga:</b> o₁ h₁ periyadhaaganum nu ninaikkudhu (target 1-ku keezha irukku), o₂ h₁ chinnadhaaganum nu ninaikkudhu (target 0-ku mela irukku). Rendu paths-um <b>kittatthatta cancel</b> aagudhu, so indha weight-ku chinna push mattum. Finite-difference check-um −0.00286 dhaan kudukkum.</div>`,
    help: { say: 'When a quantity reaches E through several routes, its total effect is the sum of the effects along each route. Each route\'s effect is a product of local slopes.',
      formula: [[R`\frac{\partial E}{\partial u} = \sum_{k}\frac{\partial E}{\partial v_k}\,\frac{\partial v_k}{\partial u}`, L2s('multivariable chain rule: u reaches E through v₁, v₂, …', 'multivariable chain rule: u, v₁, v₂, … vazhiya E-a thodum')]],
      steps: [['Hidden layer forward.', R`net_{h} = (0.2 + 0.2 + 0.1,\ -0.3 + 0.05 + 0.2) = (0.5, -0.05),\ h = (0.62246, 0.48750)`], ['Output layer forward.', R`net_{o} = (0.21623, 0.37924),\ o = (0.55385, 0.59369)`], ['Path via o₁.', R`(-0.44615)(0.24710)(0.5)(0.23500)(1) = -0.01295`], ['Path via o₂ (t₂ = 0, so ∂E/∂o₂ = o₂ − 0 > 0).', R`(0.59369)(0.24122)(0.3)(0.23500)(1) = 0.01010`], ['Add.', R`-0.01295 + 0.01010 = -0.00286`]],
      answer: '∂E/∂w(h₁←x₁) = −0.00286: the two paths pull in opposite directions and nearly cancel.',
      tg: { say: 'Oru quantity pala vazhigal-la E-a thottaa, adhoda mottha effect = ovvoru vazhi effect-oda sum. Ovvoru vazhi effect-um local slopes-oda product.',
        steps: ['Hidden layer forward.', 'Output layer forward.', 'o₁ vazhiya path.', 'o₂ vazhiya path (t₂ = 0, so ∂E/∂o₂ = o₂ − 0 > 0).', 'Add.'],
        answer: '∂E/∂w(h₁←x₁) = −0.00286: rendu paths ethir ethir pakkam izhukkudhu, kittatthatta cancel aagudhu.' } },
    check: { q: 'An output weight such as w(o₁←h₁) has how many paths to E in this 2-2-2 network?', opts: ['One', 'Two', 'Four'], ans: 0,
      why: 'w(o₁←h₁) changes only net₁ of the output layer, which changes only o₁. There is one path, so no sum is needed: ∂E/∂w = −δ₁ h₁.', hint: 'Which outputs does this weight feed?',
      tg: { q: 'Indha 2-2-2 network-la w(o₁←h₁) maadhiri output weight-ku E-ku evlo paths?', why: 'w(o₁←h₁) output layer-oda net₁-a mattum maathum, adhu o₁-a mattum maathum. Oru path dhaan, so sum thevai illa: ∂E/∂w = −δ₁ h₁.', hint: 'Indha weight endha outputs-ku feed pannudhu?' } } },

  { k: 'Step 2 of the theory', t: 'The network and its notation', b: `
    <p>We derive backpropagation for a <b>two-layer sigmoid network</b> (inputs → one hidden layer → output layer), exactly as in Mitchell's <i>Machine Learning</i>, Table 4.2, with the squared error of one training example:</p>
    <div class="fbox">${tex(R`net_j = \sum_i w_{ji}x_i + b_j,\quad h_j = \sigma(net_j),\quad net_k = \sum_j w_{kj}h_j + b_k,\quad o_k = \sigma(net_k),\quad E = \tfrac12\sum_k (t_k - o_k)^2`)}</div>
    ${NOTATION_TABLE(true)}
    <ul class="pts"><li>The ½ is there only to cancel the 2 that comes down when we differentiate the square.</li>
      <li>We need one fact from Topic 5: ${T(R`\sigma'(net) = \sigma(net)\,(1 - \sigma(net))`)}, so the slope of a sigmoid unit is ${T('o(1-o)')} or ${T('h(1-h)')}: computed from its <b>output</b>, no extra exponentials.</li>
      <li>Index rule: ${T('i')} = inputs, ${T('j')} = hidden units, ${T('k')} = outputs. The <b>first</b> index of a weight is the unit it goes <b>into</b>.</li></ul>`,
    tb: `
    <p>Backpropagation-a <b>two-layer sigmoid network</b>-ku (inputs → oru hidden layer → output layer) derive pannuvom, Mitchell <i>Machine Learning</i>, Table 4.2-la irukura maadhiriye, oru training example-oda squared error vechu:</p>
    <div class="fbox">${tex(R`net_j = \sum_i w_{ji}x_i + b_j,\quad h_j = \sigma(net_j),\quad net_k = \sum_j w_{kj}h_j + b_k,\quad o_k = \sigma(net_k),\quad E = \tfrac12\sum_k (t_k - o_k)^2`)}</div>
    ${NOTATION_TABLE(false)}
    <ul class="pts"><li>½ irukuradhu square-a differentiate pannum bodhu keezha varra 2-a cancel panna mattum dhaan.</li>
      <li>Topic 5-la irundhu oru fact venum: ${T(R`\sigma'(net) = \sigma(net)\,(1 - \sigma(net))`)}, so sigmoid unit-oda slope ${T('o(1-o)')} illa ${T('h(1-h)')}: adhoda <b>output</b>-la irundhe, extra exponentials illaama.</li>
      <li>Index rule: ${T('i')} = inputs, ${T('j')} = hidden units, ${T('k')} = outputs. Weight-oda <b>first</b> index = adhu <b>pogura</b> unit.</li></ul>`,
    help: { say: 'Three letters, three layers: i for inputs, j for hidden units, k for outputs. Each unit computes a weighted sum (net) and squashes it with a sigmoid. The error compares every output with its target.',
      symbols: [[T('x_i'), L2s('input i', 'input i'), 'x = (1, 0.5)'], [T('w_{ji}'), L2s('weight from input i into hidden j', 'input i-la irundhu hidden j-kku weight'), 'w₁₁ = 0.2'], [T('h_j'), L2s('hidden output', 'hidden output'), 'h₁ = 0.62246'], [T('w_{kj}'), L2s('weight from hidden j into output k', 'hidden j-la irundhu output k-kku weight'), 'w₁₁ = 0.5'], [T('o_k,\\ t_k'), L2s('output and its target', 'output, adhoda target'), 'o₁ = 0.55385, t₁ = 1']],
      steps: [['Hidden net inputs.', R`net_1 = 0.2(1) + 0.4(0.5) + 0.1 = 0.5,\quad net_2 = -0.3(1) + 0.1(0.5) + 0.2 = -0.05`], ['Hidden outputs.', R`h = (\sigma(0.5),\ \sigma(-0.05)) = (0.62246,\ 0.48750)`], ['Output net inputs.', R`net_1 = 0.5(0.62246) - 0.4(0.4875) + 0.1 = 0.21623,\quad net_2 = 0.37924`], ['Outputs.', R`o = (0.55385,\ 0.59369)`], ['Error.', R`E = \tfrac12\big(0.44615^2 + 0.59369^2\big) = 0.27576`]],
      answer: 'Forward pass of the 2-2-2 network: h = (0.62246, 0.48750), o = (0.55385, 0.59369), E = 0.27576.',
      tg: { say: 'Moonu letters, moonu layers: i inputs, j hidden units, k outputs. Ovvoru unit-um weighted sum (net) kandupidichu sigmoid-aal squash pannum. Error ovvoru output-ayum adhoda target-oda compare pannum.',
        steps: ['Hidden net inputs.', 'Hidden outputs.', 'Output net inputs.', 'Outputs.', 'Error.'],
        answer: '2-2-2 network forward pass: h = (0.62246, 0.48750), o = (0.55385, 0.59369), E = 0.27576.' } } },

  { k: 'Derivation', t: 'Output layer: ∂E/∂w_kj and the output delta δ_k', b: `
    <p>Press <b>Start the derivation</b> below and write each line in your notebook: this is a standard 13-mark answer.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{kj}} = -(t_k - o_k)\,o_k(1 - o_k)\,h_j = -\delta_k\,h_j,\qquad \delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}</div>
    <ul class="pts"><li>${T(R`(t_k - o_k)`)}: how wrong the output is. ${T(R`o_k(1 - o_k)`)}: how sensitive the output unit is right now. ${T('h_j')}: how much signal came along this weight.</li>
      <li>It is the <b>delta rule of Topic 40</b> with ${T('h_j')} as the input: the output layer of a network is just a layer of single sigmoid units.</li>
      <li>Update: ${T(R`\Delta w_{kj} = -\eta\,\partial E/\partial w_{kj} = \eta\,\delta_k h_j`)}.</li></ul>`,
    tb: `
    <p>Keezha <b>Start the derivation</b> press panni ovvoru line-ayum notebook-la ezhudhunga: idhu oru standard 13-mark answer.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{kj}} = -(t_k - o_k)\,o_k(1 - o_k)\,h_j = -\delta_k\,h_j,\qquad \delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}</div>
    <ul class="pts"><li>${T(R`(t_k - o_k)`)}: output evlo thappu. ${T(R`o_k(1 - o_k)`)}: output unit ippo evlo sensitive. ${T('h_j')}: indha weight vazhiya evlo signal vandhuchu.</li>
      <li>Idhu <b>Topic 40-oda delta rule</b>, input-aa ${T('h_j')}: network-oda output layer = single sigmoid units-oda oru layer dhaan.</li>
      <li>Update: ${T(R`\Delta w_{kj} = -\eta\,\partial E/\partial w_{kj} = \eta\,\delta_k h_j`)}.</li></ul>`,
    derive: { title: 'Derivation of the output-layer rule', steps: [
      ['The weight w_kj can affect E only through net_k (it appears nowhere else). Chain rule, first link:', R`\frac{\partial E}{\partial w_{kj}} = \frac{\partial E}{\partial net_k}\cdot\frac{\partial net_k}{\partial w_{kj}}`],
      ['In net_k = Σ_j′ w_kj′ h_j′ + b_k, only the term w_kj h_j contains w_kj; all others are constants:', R`\frac{\partial net_k}{\partial w_{kj}} = h_j`],
      ['net_k affects E only through o_k. Chain rule again:', R`\frac{\partial E}{\partial net_k} = \frac{\partial E}{\partial o_k}\cdot\frac{\partial o_k}{\partial net_k}`],
      ['In E = ½ Σ_m (t_m − o_m)², only the term m = k contains o_k. Differentiate it (inner derivative −1):', R`\frac{\partial E}{\partial o_k} = \tfrac12\cdot 2\,(t_k - o_k)\cdot(-1) = -(t_k - o_k)`],
      ['o_k = σ(net_k), and the sigmoid slope is σ(1 − σ) (Topic 5):', R`\frac{\partial o_k}{\partial net_k} = o_k(1 - o_k)`],
      ['Put the two pieces together:', R`\frac{\partial E}{\partial net_k} = -(t_k - o_k)\,o_k(1 - o_k)`],
      ['Name the bracket the output delta (error signal of unit k):', R`\delta_k \equiv -\frac{\partial E}{\partial net_k} = (t_k - o_k)\,o_k(1 - o_k)`],
      ['Substitute back into step 1:', R`\frac{\partial E}{\partial w_{kj}} = -\delta_k\,h_j`],
      ['Gradient descent moves against the gradient:', R`\Delta w_{kj} = -\eta\frac{\partial E}{\partial w_{kj}} = \eta\,\delta_k\,h_j`]],
      tg: { title: 'Output-layer rule-oda derivation', steps: [
        'w_kj E-a net_k vazhiya mattum dhaan affect pannum (vera engayum illa). Chain rule, first link:',
        'net_k = Σ_j′ w_kj′ h_j′ + b_k-la w_kj h_j term-la mattum dhaan w_kj irukku; matha ellam constants:',
        'net_k E-a o_k vazhiya mattum affect pannum. Thirumba chain rule:',
        'E = ½ Σ_m (t_m − o_m)²-la m = k term-la mattum o_k irukku. Adha differentiate pannunga (inner derivative −1):',
        'o_k = σ(net_k), sigmoid slope σ(1 − σ) (Topic 5):',
        'Rendu pieces-ayum serunga:',
        'Bracket-ku output delta nu peru vekkurom (unit k-oda error signal):',
        'Step 1-la thirumba podunga:',
        'Gradient descent gradient-ku ethira nagarum:'] } },
    help: { say: 'Two chain-rule links (through net_k and through o_k) and two easy derivatives (of ½(t − o)² and of the sigmoid) give the whole output-layer rule.',
      formula: [[R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`, L2s('output delta', 'output delta')], [R`\frac{\partial E}{\partial w_{kj}} = -\delta_k h_j,\quad \Delta w_{kj} = \eta\,\delta_k h_j`, L2s('gradient and update', 'gradient, update')]],
      steps: [['2-2-2 network, output 1.', R`\delta_1 = (1 - 0.55385)(0.55385)(0.44615) = 0.11024`], ['Output 2 (target 0).', R`\delta_2 = (0 - 0.59369)(0.59369)(0.40631) = -0.14321`], ['Gradient of w(o₁←h₁).', R`-\delta_1 h_1 = -0.11024 \times 0.62246 = -0.06862`], ['Gradient of w(o₂←h₂).', R`-\delta_2 h_2 = 0.14321 \times 0.48750 = 0.06982`], ['Update with η = 0.5.', R`w(o_1 \leftarrow h_1) = 0.5 + 0.5(0.06862) = 0.53431`]],
      answer: 'δ = (0.11024, −0.14321); w(o₁←h₁) grows (o₁ is too small), w(o₂←h₂) shrinks (o₂ is too big).',
      tg: { say: 'Rendu chain-rule links (net_k vazhiya, o_k vazhiya), rendu easy derivatives (½(t − o)², sigmoid) mottha output-layer rule-a kudukkum.',
        steps: ['2-2-2 network, output 1.', 'Output 2 (target 0).', 'w(o₁←h₁)-oda gradient.', 'w(o₂←h₂)-oda gradient.', 'η = 0.5-oda update.'],
        answer: 'δ = (0.11024, −0.14321); w(o₁←h₁) yerum (o₁ romba chinnadhu), w(o₂←h₂) kuraiyum (o₂ romba periyadhu).' } },
    check: { q: 'An output unit has t = 0 and o = 0.8. What is its delta δ_k?', opts: ['0.128', '−0.128', '−0.8'], ans: 1,
      why: 'δ = (0 − 0.8)(0.8)(0.2) = −0.128. Negative: the output is too big, so weights into it will be decreased (Δw = η δ h < 0 for h > 0).', hint: '(t − o) × o × (1 − o).',
      tg: { q: 'Oru output unit-ku t = 0, o = 0.8. Adhoda delta δ_k enna?', why: 'δ = (0 − 0.8)(0.8)(0.2) = −0.128. Negative: output romba periyadhu, so adhukku varra weights kuraiyum (h > 0-ku Δw = η δ h < 0).', hint: '(t − o) × o × (1 − o).' } } },

  { k: 'Derivation', t: 'Hidden layer: ∂E/∂w_ji and the hidden delta δ_j', b: `
    <p>The hidden weight ${T('w_{ji}')} changes ${T('net_j')}, which changes ${T('h_j')}, which changes <b>every</b> ${T('net_k')} downstream. This is where the <b>sum over paths</b> enters.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{ji}} = -\,h_j(1 - h_j)\Big(\sum_k \delta_k\,w_{kj}\Big)\,x_i = -\delta_j\,x_i,\qquad \delta_j = h_j(1 - h_j)\sum_k w_{kj}\,\delta_k`)}</div>
    <ul class="pts"><li>The hidden unit's "error" is the <b>weighted sum of the output deltas</b> it feeds, with the same weights ${T('w_{kj}')} that carried its signal forward. The error flows <b>backwards along the same wires</b>.</li>
      <li>Then multiply by its own slope ${T('h_j(1-h_j)')} and by the input ${T('x_i')}.</li>
      <li>For a deeper network repeat: the deltas of layer l come from the deltas of layer l + 1. That repetition is "back-propagation".</li></ul>`,
    tb: `
    <p>Hidden weight ${T('w_{ji}')} ${T('net_j')}-a maathum, adhu ${T('h_j')}-a maathum, adhu keezha irukura <b>ella</b> ${T('net_k')}-um maathum. Inga dhaan <b>paths mela sum</b> varudhu.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_{ji}} = -\,h_j(1 - h_j)\Big(\sum_k \delta_k\,w_{kj}\Big)\,x_i = -\delta_j\,x_i,\qquad \delta_j = h_j(1 - h_j)\sum_k w_{kj}\,\delta_k`)}</div>
    <ul class="pts"><li>Hidden unit-oda "error" = adhu feed panra <b>output deltas-oda weighted sum</b>, adhoda signal-a munnaadi konduponna adhe weights ${T('w_{kj}')}-oda. Error <b>adhe wires vazhiya pinnaadi</b> pogudhu.</li>
      <li>Appuram adhoda sondha slope ${T('h_j(1-h_j)')}-aalum input ${T('x_i')}-aalum multiply.</li>
      <li>Innum deep network-ku repeat: layer l-oda deltas layer l + 1-oda deltas-la irundhu varum. Andha repeat dhaan "back-propagation".</li></ul>`,
    derive: { title: 'Derivation of the hidden-layer rule', steps: [
      ['w_ji affects E only through net_j. Chain rule, first link:', R`\frac{\partial E}{\partial w_{ji}} = \frac{\partial E}{\partial net_j}\cdot\frac{\partial net_j}{\partial w_{ji}}`],
      ['Only the term w_ji x_i of net_j contains w_ji:', R`\frac{\partial net_j}{\partial w_{ji}} = x_i`],
      ['net_j reaches E through h_j, and h_j enters every net_k (k = all outputs). Multivariable chain rule: add over k:', R`\frac{\partial E}{\partial net_j} = \sum_{k}\frac{\partial E}{\partial net_k}\cdot\frac{\partial net_k}{\partial net_j}`],
      ['From the output derivation, ∂E/∂net_k = −δ_k:', R`\frac{\partial E}{\partial net_j} = \sum_{k} (-\delta_k)\,\frac{\partial net_k}{\partial net_j}`],
      ['net_k depends on net_j through h_j: ∂net_k/∂h_j = w_kj and ∂h_j/∂net_j = h_j(1 − h_j):', R`\frac{\partial net_k}{\partial net_j} = \frac{\partial net_k}{\partial h_j}\cdot\frac{\partial h_j}{\partial net_j} = w_{kj}\,h_j(1 - h_j)`],
      ['Substitute; h_j(1 − h_j) does not depend on k, so take it out of the sum:', R`\frac{\partial E}{\partial net_j} = -\,h_j(1 - h_j)\sum_{k} w_{kj}\,\delta_k`],
      ['Name it the hidden delta:', R`\delta_j \equiv -\frac{\partial E}{\partial net_j} = h_j(1 - h_j)\sum_{k} w_{kj}\,\delta_k`],
      ['Substitute back into step 1:', R`\frac{\partial E}{\partial w_{ji}} = -\,h_j(1 - h_j)\Big(\sum_k \delta_k w_{kj}\Big)\,x_i = -\delta_j\,x_i`],
      ['Gradient descent:', R`\Delta w_{ji} = -\eta\frac{\partial E}{\partial w_{ji}} = \eta\,\delta_j\,x_i`]],
      tg: { title: 'Hidden-layer rule-oda derivation', steps: [
        'w_ji E-a net_j vazhiya mattum affect pannum. Chain rule, first link:',
        'net_j-la w_ji x_i term-la mattum w_ji irukku:',
        'net_j h_j vazhiya E-a thodum, h_j ella net_k-layum (k = ella outputs) varum. Multivariable chain rule: k mela add:',
        'Output derivation-la irundhu, ∂E/∂net_k = −δ_k:',
        'net_k net_j-a h_j vazhiya depend pannum: ∂net_k/∂h_j = w_kj, ∂h_j/∂net_j = h_j(1 − h_j):',
        'Podunga; h_j(1 − h_j) k-a depend pannaadhu, so sum-ku veliya edunga:',
        'Idhukku hidden delta nu peru:',
        'Step 1-la thirumba podunga:',
        'Gradient descent:'] } },
    help: { say: 'The hidden unit has no target, but we know how each output\'s net input reacts to it (through the weight w_kj). So its delta is its own slope times the weighted sum of the deltas above it.',
      formula: [[R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`, L2s('hidden delta', 'hidden delta')], [R`\Delta w_{ji} = \eta\,\delta_j x_i`, L2s('hidden weight update', 'hidden weight update')]],
      steps: [['Back-sum for h₁ (column 1 of W₂).', R`\sum_k w_{k1}\delta_k = 0.5(0.11024) + 0.3(-0.14321) = 0.01216`], ['Hidden delta δ₁.', R`\delta_1 = 0.23500 \times 0.01216 = 0.00286`], ['Back-sum for h₂ (column 2).', R`-0.4(0.11024) + 0.6(-0.14321) = -0.13002`], ['Hidden delta δ₂.', R`\delta_2 = 0.24984 \times (-0.13002) = -0.03249`], ['Gradient of w(h₂←x₂), x₂ = 0.5.', R`-\delta_2 x_2 = 0.03249 \times 0.5 = 0.01624`]],
      answer: 'Hidden deltas (0.00286, −0.03249); ∂E/∂w(h₁←x₁) = −0.00286 — the same number we got by adding the two paths.',
      tg: { say: 'Hidden unit-ku target illa, aana ovvoru output-oda net input-um adhukku epdi react pannudhu nu theriyum (w_kj weight vazhiya). So adhoda delta = sondha slope × mela irukura deltas-oda weighted sum.',
        steps: ['h₁-ku back-sum (W₂ column 1).', 'Hidden delta δ₁.', 'h₂-ku back-sum (column 2).', 'Hidden delta δ₂.', 'w(h₂←x₂)-oda gradient, x₂ = 0.5.'],
        answer: 'Hidden deltas (0.00286, −0.03249); ∂E/∂w(h₁←x₁) = −0.00286 — rendu paths add panni vandha adhe number.' } },
    check: { q: 'A hidden unit has h = 0.5 and feeds two outputs with w₁ = 1, w₂ = 1 and deltas 0.1 and 0.2. What is its delta?', opts: ['0.3', '0.075', '0.15'], ans: 1,
      why: 'Back-sum = 1(0.1) + 1(0.2) = 0.3; slope h(1 − h) = 0.25; δ = 0.25 × 0.3 = 0.075.', hint: 'First the weighted sum of the deltas, then multiply by h(1 − h).',
      tg: { q: 'Oru hidden unit-ku h = 0.5, w₁ = 1, w₂ = 1 weights-oda rendu outputs-ku feed pannudhu, deltas 0.1, 0.2. Adhoda delta enna?', why: 'Back-sum = 1(0.1) + 1(0.2) = 0.3; slope h(1 − h) = 0.25; δ = 0.25 × 0.3 = 0.075.', hint: 'Modhalla deltas-oda weighted sum, appuram h(1 − h)-aal multiply.' } } },

  { k: 'New word', t: 'Delta δ: the error signal that flows backwards', b: `
    ${wordBox('Delta δ (error signal of a unit)', 'A number for every unit that says <b>how much and in which direction</b> its net input should move to reduce the error. Positive δ: "make my net bigger". Negative δ: "make it smaller". Output deltas come from the targets; hidden deltas are collected from the deltas above.', `${T(R`\delta = -\frac{\partial E}{\partial net}`)}. Output: ${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}. Hidden: ${T(R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)}. Every gradient: ${T(R`\partial E/\partial w = -\delta \times \text{input}`)}.`, 'Once every unit has its δ, all the weight gradients come for free: one multiplication each. That is why backprop is fast.', { plain: 'Ovvoru unit-kkum oru number: error kuraiya adhoda net input <b>evlo, endha pakkam</b> nagaranum nu sollum. Positive δ: "en net-a periyadhaakku". Negative δ: "chinnadhaakku". Output deltas targets-la irundhu varum; hidden deltas mela irukura deltas-la irundhu serthu varum.', ml: 'Ovvoru unit-kkum δ kidaichaa, ella weight gradients-um free-aa varum: ovvonnukkum oru multiplication. Adhaan backprop vegam.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="deltaflow"></div>
    <p>${L2s('The animation runs the 2-2-2 network: forward pass in blue, then the deltas travel backwards in red along the same wires. Notice that δ(h₁) is tiny (0.00286) because the two output deltas partly cancel, while δ(h₂) = −0.03249 is larger.', 'Animation 2-2-2 network-a odum: forward pass blue-la, appuram deltas adhe wires vazhiya red-la pinnaadi pogum. δ(h₁) romba chinnadhu (0.00286), yenna rendu output deltas konjam cancel aagudhu; δ(h₂) = −0.03249 periyadhu.')}</p>`,
    help: { say: 'Compute the output deltas first. Each hidden unit then collects the output deltas, weighted by the wires that connect it to them, and multiplies by its own sigmoid slope.',
      formula: [[R`\delta_k = (t_k - o_k)o_k(1 - o_k),\quad \delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`, L2s('the two delta rules', 'rendu delta rules')]],
      steps: [['Output deltas.', R`\delta_{o_1} = 0.11024,\quad \delta_{o_2} = -0.14321`], ['Signal arriving at h₁.', R`0.5(0.11024) + 0.3(-0.14321) = 0.01216`], ['Signal arriving at h₂.', R`-0.4(0.11024) + 0.6(-0.14321) = -0.13002`], ['Multiply by each hidden slope.', R`\delta_{h_1} = 0.235(0.01216) = 0.00286,\quad \delta_{h_2} = 0.24984(-0.13002) = -0.03249`]],
      answer: 'δ(h₁) = 0.00286, δ(h₂) = −0.03249: h₂ gets a much stronger correction signal than h₁.',
      tg: { say: 'Modhalla output deltas kandupidinga. Appuram ovvoru hidden unit-um output deltas-a, adha avangaloda connect pannura wires-aal weight panni serthu, adhoda sondha sigmoid slope-aal multiply pannum.',
        steps: ['Output deltas.', 'h₁-ku varra signal.', 'h₂-ku varra signal.', 'Ovvoru hidden slope-aalum multiply.'],
        answer: 'δ(h₁) = 0.00286, δ(h₂) = −0.03249: h₁-a vida h₂-ku romba strong correction signal.' } },
    check: { q: 'In which order are the deltas computed?', opts: [['Hidden deltas first, then output deltas', 'Modhalla hidden deltas, appuram output deltas'], ['Output deltas first, then hidden deltas', 'Modhalla output deltas, appuram hidden deltas'], ['All at the same time, from the inputs', 'Ellam ore neratthula, inputs-la irundhu']], ans: 1,
      why: 'Each hidden delta needs the deltas of the layer above it, so we start at the output and go backwards: that is the "back" in backpropagation.', hint: 'Look at what δ_j needs on the right-hand side.',
      tg: { q: 'Deltas endha order-la kandupidikkurom?', why: 'Ovvoru hidden delta-kkum adhukku mela irukura layer-oda deltas venum, so output-la start panni pinnaadi porom: backpropagation-la "back" adhu dhaan.', hint: 'δ_j-oda right-hand side-la enna venum nu paarunga.' } } },

  { k: 'Step 3 of the theory', t: 'Weight updates, biases and the algorithm (Mitchell Table 4.2)', b: `
    ${RULES_TABLE(true)}
    <p>A <b>bias</b> is a weight whose input is always <b>1</b>, so its gradient is ${T(R`-\delta`)} and its update is ${T(R`\eta\,\delta`)}.</p>
    <div class="fbox"><b>BACKPROPAGATION (stochastic version)</b><br>Initialise all weights to small random numbers (e.g. between −0.05 and 0.05).<br>Repeat until the error is small enough: for each training example ${T(R`(\mathbf{x}, \mathbf{t})`)}:
      <ol style="margin:4px 0 0 18px"><li><b>Forward:</b> compute ${T('h_j')} for every hidden unit and ${T('o_k')} for every output.</li>
      <li><b>Output deltas:</b> ${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}.</li>
      <li><b>Hidden deltas:</b> ${T(R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)} (use the <b>old</b> ${T('w_{kj}')}).</li>
      <li><b>Update every weight:</b> ${T(R`w \leftarrow w + \eta\,\delta_{\text{(receiving unit)}}\times\text{input}`)}.</li></ol></div>
    <div class="remember"><b>Stochastic vs batch:</b> updating after every example (above) is stochastic / online gradient descent. Adding up the gradients of all examples and updating once per epoch is batch gradient descent. Both use exactly the same deltas.</div>`,
    tb: `
    ${RULES_TABLE(false)}
    <p><b>Bias</b> = input eppovum <b>1</b>-aa irukura weight, so adhoda gradient ${T(R`-\delta`)}, update ${T(R`\eta\,\delta`)}.</p>
    <div class="fbox"><b>BACKPROPAGATION (stochastic version)</b><br>Ella weights-ayum chinna random numbers-aa initialise pannunga (e.g. −0.05-ku 0.05-ku naduvula).<br>Error podhumaana alavu chinnadhaagura varaikkum repeat: ovvoru training example ${T(R`(\mathbf{x}, \mathbf{t})`)}-kkum:
      <ol style="margin:4px 0 0 18px"><li><b>Forward:</b> ovvoru hidden unit-kkum ${T('h_j')}, ovvoru output-kkum ${T('o_k')}.</li>
      <li><b>Output deltas:</b> ${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}.</li>
      <li><b>Hidden deltas:</b> ${T(R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)} (<b>pazhaya</b> ${T('w_{kj}')} use pannunga).</li>
      <li><b>Ella weight-um update:</b> ${T(R`w \leftarrow w + \eta\,\delta_{\text{(receiving unit)}}\times\text{input}`)}.</li></ol></div>
    <div class="remember"><b>Stochastic vs batch:</b> ovvoru example-kkum appuram update (mela) = stochastic / online gradient descent. Ella examples-oda gradients-um add panni oru epoch-ku oru thadava update = batch gradient descent. Rendukkum adhe deltas dhaan.</div>`,
    help: { say: 'One rule fits every weight: change = η × (delta of the unit the weight goes into) × (what comes in along the weight). For a bias, what comes in is 1.',
      formula: [[R`\Delta w = \eta\,\delta_{\text{to}}\times\text{input}_{\text{from}}`, L2s('one update rule for every weight', 'ella weight-kkum ore update rule')]],
      steps: [['2-2-2 network, η = 0.5: output weight w(o₂←h₁).', R`\Delta = 0.5 \times (-0.14321) \times 0.62246 = -0.04457`], ['Output bias b₂ of o₂.', R`\Delta b = 0.5 \times (-0.14321) \times 1 = -0.07161`], ['Hidden weight w(h₂←x₁).', R`\Delta = 0.5 \times (-0.03249) \times 1 = -0.01624`], ['Hidden bias of h₁.', R`\Delta b = 0.5 \times 0.00286 = 0.00143`]],
      answer: 'All updates follow Δw = η δ × input; biases use input 1.',
      tg: { say: 'Ore rule ella weight-kkum: maatram = η × (weight pogura unit-oda delta) × (weight vazhiya ulla varradhu). Bias-ku ulla varradhu 1.',
        steps: ['2-2-2 network, η = 0.5: output weight w(o₂←h₁).', 'o₂-oda output bias b₂.', 'Hidden weight w(h₂←x₁).', 'h₁-oda hidden bias.'],
        answer: 'Ella updates-um Δw = η δ × input; biases input 1 use pannum.' } },
    check: { q: 'Output unit with δ = 0.1, η = 0.5. How much does its bias change?', opts: ['0.05', '0.1', '0'], ans: 0,
      why: 'Δb = η δ × 1 = 0.5 × 0.1 = 0.05. A bias is a weight whose input is always 1.', hint: 'What is the "input" of a bias?',
      tg: { q: 'Output unit-ku δ = 0.1, η = 0.5. Adhoda bias evlo maarum?', why: 'Δb = η δ × 1 = 0.5 × 0.1 = 0.05. Bias = input eppovum 1-aa irukura weight.', hint: 'Bias-oda "input" enna?' } } },

  { k: 'Worked example', t: 'A tiny 1-1-1 network: every value by hand', b: `
    <p>One input, one hidden sigmoid unit, one output sigmoid unit. ${T(R`x = 2,\ t = 1,\ w_1 = 0.5,\ b_1 = 0,\ w_2 = 0.5,\ b_2 = 0,\ \eta = 1`)}. With one unit per layer the sum over k has a single term, so ${T(R`\delta_h = h(1-h)\,w_2\,\delta_o`)}.</p>
    ${TINY_TABLE(true)}
    <div class="remember"><b>Check:</b> both weights went <b>up</b> because the output (0.59) was below its target (1). The output weight moved more (0.0724) than the hidden one (0.0195): the hidden signal was multiplied by one more small slope (0.1966) and by w₂ = 0.5 on its way back. (Topic 46 does a full 2-2-2 example by hand.)</div>`,
    tb: `
    <p>Oru input, oru hidden sigmoid unit, oru output sigmoid unit. ${T(R`x = 2,\ t = 1,\ w_1 = 0.5,\ b_1 = 0,\ w_2 = 0.5,\ b_2 = 0,\ \eta = 1`)}. Ovvoru layer-layum oru unit-na k mela sum-la oru term dhaan, so ${T(R`\delta_h = h(1-h)\,w_2\,\delta_o`)}.</p>
    ${TINY_TABLE(false)}
    <div class="remember"><b>Check:</b> output (0.59) target (1)-ku keezha irundhadhaala rendu weights-um <b>yerudhu</b>. Output weight hidden-a vida adhigama nagarndhuchu (0.0724 vs 0.0195): hidden signal pinnaadi varum bodhu innum oru chinna slope (0.1966)-aalum w₂ = 0.5-aalum multiply aachu. (Topic 46 full 2-2-2 example-a kaila pannum.)</div>`,
    help: { say: 'Forward pass, error, output delta, hidden delta, gradients, updates, new error: seven blocks, the same in every exam problem.',
      symbols: [[T('h'), L2s('hidden output', 'hidden output'), '0.7311'], [T('o'), L2s('network output', 'network output'), '0.5904'], [T(R`\delta_o`), L2s('output delta', 'output delta'), '0.0991'], [T(R`\delta_h`), L2s('hidden delta', 'hidden delta'), '0.00974']],
      steps: [['Forward pass.', R`net_h = 1,\ h = 0.7311;\ net_o = 0.3655,\ o = 0.5904`], ['Error.', R`E = \tfrac12(1 - 0.5904)^2 = 0.0839`], ['Output delta.', R`\delta_o = 0.4096 \times 0.5904 \times 0.4096 = 0.0991`], ['Hidden delta.', R`\delta_h = 0.7311 \times 0.2689 \times 0.5 \times 0.0991 = 0.00974`], ['Updates (η = 1).', R`w_2 = 0.5724,\ b_2 = 0.0991,\ w_1 = 0.5 + 0.00974 \times 2 = 0.5195,\ b_1 = 0.0097`], ['New error.', R`o' = 0.6278,\ E' = \tfrac12(0.3722)^2 = 0.0693`]],
      answer: 'After one backprop step the error falls from 0.0839 to 0.0693.',
      tg: { say: 'Forward pass, error, output delta, hidden delta, gradients, updates, pudhu error: ezhu blocks, ella exam problem-layum adhe.',
        steps: ['Forward pass.', 'Error.', 'Output delta.', 'Hidden delta.', 'Updates (η = 1).', 'Pudhu error.'],
        answer: 'Oru backprop step-ku appuram error 0.0839-la irundhu 0.0693-ku kuraiyudhu.' } },
    check: { q: 'In the tiny network, why is the change in w₁ (0.0195) smaller than the change in w₂ (0.0724)?', opts: [['Because w₁ is closer to the input', 'w₁ input-ku kitta irukuradhaala'], ['Because its signal is multiplied by the extra factors w₂ = 0.5 and h(1 − h) = 0.1966 on the way back, partly made up by x = 2', 'Pinnaadi varum bodhu adhoda signal extra factors w₂ = 0.5, h(1 − h) = 0.1966-aal multiply aagudhu, x = 2 konjam eedu kattudhu'], ['Because η is smaller for hidden weights', 'Hidden weights-ku η chinnadhu']], ans: 1,
      why: 'Δw₁ = η δ_o w₂ h(1 − h) x = 0.0991 × 0.5 × 0.1966 × 2 = 0.0195 versus Δw₂ = η δ_o h = 0.0991 × 0.7311 = 0.0724.', hint: 'Write both updates as products and compare the factors.',
      tg: { q: 'Tiny network-la w₁-oda maatram (0.0195) yen w₂-oda maatram (0.0724)-a vida chinnadhu?', why: 'Δw₁ = η δ_o w₂ h(1 − h) x = 0.0991 × 0.5 × 0.1966 × 2 = 0.0195; Δw₂ = η δ_o h = 0.0991 × 0.7311 = 0.0724.', hint: 'Rendu updates-ayum products-aa ezhudhi factors-a compare pannunga.' } } },

  { k: 'Step 4 of the theory', t: 'The general matrix form for L layers', b: `
    <p>With the notation of Topic 42 (${T(R`a^{(0)} = \mathbf{x},\ z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)},\ a^{(l)} = f(z^{(l)})`)}) and the <b>matrix sign</b> ${T(R`\delta^{(l)} = \partial E/\partial z^{(l)}`)} (this is <b>minus</b> Mitchell's δ):</p>
    <div class="fbox">${tex(R`\delta^{(L)} = \nabla_{a}E \odot f'(z^{(L)}),\qquad \delta^{(l)} = \big(W^{(l+1)}\big)^{T}\delta^{(l+1)} \odot f'(z^{(l)}),\qquad \frac{\partial E}{\partial W^{(l)}} = \delta^{(l)}\big(a^{(l-1)}\big)^{T},\quad \frac{\partial E}{\partial b^{(l)}} = \delta^{(l)}`)}</div>
    <table class="t"><tr><th>Object</th><th>Shape</th><th>2-2-2 example</th></tr>
      <tr><td>${T('W^{(l)}')}</td><td>${T(R`n_l \times n_{l-1}`)}</td><td>${T(R`W^{(2)}: 2 \times 2`)}</td></tr>
      <tr><td>${T(R`\delta^{(l)},\ z^{(l)},\ a^{(l)}`)}</td><td>${T(R`n_l \times 1`)}</td><td>${T(R`\delta^{(2)} = (a - t)\odot a(1-a) = (-0.11024,\ 0.14321)`)}</td></tr>
      <tr><td>${T(R`(W^{(2)})^T\delta^{(2)}`)}</td><td>${T(R`n_1 \times 1`)}</td><td>${T('(-0.01216,\\ 0.13002)')}</td></tr>
      <tr><td>${T(R`\delta^{(1)}`)}</td><td>${T(R`n_1 \times 1`)}</td><td>${T('(-0.00286,\\ 0.03249)')}</td></tr>
      <tr><td>${T(R`\delta^{(1)}(a^{(0)})^T`)}</td><td>${T(R`n_1 \times n_0`)}</td><td>${T(R`\begin{pmatrix}-0.00286 & -0.00143\\ 0.03249 & 0.01624\end{pmatrix}`)}</td></tr></table>
    <ul class="pts"><li>${T(R`\odot`)} = element-by-element product. For squared error ${T(R`\nabla_a E = a^{(L)} - t`)}; for sigmoid ${T(R`f'(z) = a(1 - a)`)}.</li>
      <li>Update: ${T(R`W^{(l)} \leftarrow W^{(l)} - \eta\,\delta^{(l)}(a^{(l-1)})^T`)} (minus, because this δ has the opposite sign). Same numbers as Mitchell's rule.</li></ul>`,
    tb: `
    <p>Topic 42 notation (${T(R`a^{(0)} = \mathbf{x},\ z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)},\ a^{(l)} = f(z^{(l)})`)}), <b>matrix sign</b> ${T(R`\delta^{(l)} = \partial E/\partial z^{(l)}`)} vechu (idhu Mitchell δ-oda <b>minus</b>):</p>
    <div class="fbox">${tex(R`\delta^{(L)} = \nabla_{a}E \odot f'(z^{(L)}),\qquad \delta^{(l)} = \big(W^{(l+1)}\big)^{T}\delta^{(l+1)} \odot f'(z^{(l)}),\qquad \frac{\partial E}{\partial W^{(l)}} = \delta^{(l)}\big(a^{(l-1)}\big)^{T},\quad \frac{\partial E}{\partial b^{(l)}} = \delta^{(l)}`)}</div>
    <table class="t"><tr><th>Object</th><th>Shape</th><th>2-2-2 example</th></tr>
      <tr><td>${T('W^{(l)}')}</td><td>${T(R`n_l \times n_{l-1}`)}</td><td>${T(R`W^{(2)}: 2 \times 2`)}</td></tr>
      <tr><td>${T(R`\delta^{(l)},\ z^{(l)},\ a^{(l)}`)}</td><td>${T(R`n_l \times 1`)}</td><td>${T(R`\delta^{(2)} = (a - t)\odot a(1-a) = (-0.11024,\ 0.14321)`)}</td></tr>
      <tr><td>${T(R`(W^{(2)})^T\delta^{(2)}`)}</td><td>${T(R`n_1 \times 1`)}</td><td>${T('(-0.01216,\\ 0.13002)')}</td></tr>
      <tr><td>${T(R`\delta^{(1)}`)}</td><td>${T(R`n_1 \times 1`)}</td><td>${T('(-0.00286,\\ 0.03249)')}</td></tr>
      <tr><td>${T(R`\delta^{(1)}(a^{(0)})^T`)}</td><td>${T(R`n_1 \times n_0`)}</td><td>${T(R`\begin{pmatrix}-0.00286 & -0.00143\\ 0.03249 & 0.01624\end{pmatrix}`)}</td></tr></table>
    <ul class="pts"><li>${T(R`\odot`)} = element-by-element product. Squared error-ku ${T(R`\nabla_a E = a^{(L)} - t`)}; sigmoid-ku ${T(R`f'(z) = a(1 - a)`)}.</li>
      <li>Update: ${T(R`W^{(l)} \leftarrow W^{(l)} - \eta\,\delta^{(l)}(a^{(l-1)})^T`)} (minus, yenna indha δ-ku opposite sign). Mitchell rule-oda adhe numbers.</li></ul>`,
    help: { say: 'The two-layer derivation repeats for every layer. In matrix form one line handles a whole layer: the deltas of layer l are W transposed times the deltas of layer l + 1, times the slopes.',
      formula: [[R`\delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)})`, L2s('the backward recursion', 'pinnaadi pogura recursion')], [R`\frac{\partial E}{\partial W^{(l)}} = \delta^{(l)}(a^{(l-1)})^T`, L2s('outer product gives the whole gradient matrix', 'outer product mottha gradient matrix-a kudukkum')]],
      steps: [['Output layer (L = 2): squared error, sigmoid.', R`\delta^{(2)} = (o - t)\odot o(1-o) = (-0.44615)(0.24710),\ (0.59369)(0.24122) = (-0.11024,\ 0.14321)`], ['Send back through W⁽²⁾ transposed.', R`(W^{(2)})^T\delta^{(2)} = (0.5(-0.11024) + 0.3(0.14321),\ -0.4(-0.11024) + 0.6(0.14321)) = (-0.01216,\ 0.13002)`], ['Multiply by the hidden slopes.', R`\delta^{(1)} = (0.235(-0.01216),\ 0.24984(0.13002)) = (-0.00286,\ 0.03249)`], ['Gradient of W⁽¹⁾.', R`\delta^{(1)}x^T,\ x = (1, 0.5)`], ['Shape check.', R`(2 \times 1)(1 \times 2) = 2 \times 2 = \text{shape of } W^{(1)}\ \checkmark`]],
      answer: 'Matrix form gives the same gradients as the index form, with the opposite sign convention for δ.',
      tg: { say: 'Two-layer derivation ovvoru layer-kkum repeat aagum. Matrix form-la oru line mottha layer-ayum handle pannum: layer l-oda deltas = W transpose × layer l + 1-oda deltas × slopes.',
        steps: ['Output layer (L = 2): squared error, sigmoid.', 'W⁽²⁾ transpose vazhiya pinnaadi anuppunga.', 'Hidden slopes-aal multiply.', 'W⁽¹⁾-oda gradient.', 'Shape check.'],
        answer: 'Matrix form index form-oda adhe gradients-a kudukkum, δ-ku opposite sign convention-oda.' } },
    check: { q: 'Layer l has 4 units and layer l − 1 has 3 units. What is the shape of δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ?', opts: ['3 × 4', '4 × 3', '4 × 1'], ans: 1,
      why: 'δ⁽ˡ⁾ is 4 × 1 and (a⁽ˡ⁻¹⁾)ᵀ is 1 × 3, so the outer product is 4 × 3 — the same shape as W⁽ˡ⁾, as a gradient must be.', hint: 'A gradient has the same shape as the weights it belongs to.',
      tg: { q: 'Layer l-la 4 units, layer l − 1-la 3 units. δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ-oda shape enna?', why: 'δ⁽ˡ⁾ 4 × 1, (a⁽ˡ⁻¹⁾)ᵀ 1 × 3, so outer product 4 × 3 — W⁽ˡ⁾-oda adhe shape, gradient-ku appadi dhaan irukkanum.', hint: 'Gradient-ku adhu belong panra weights-oda adhe shape.' } } },

  { k: 'Step 5 of the theory', t: 'The full algorithm, and why backprop is cheap', b: `
    <ol class="pts"><li><b>Forward pass:</b> for l = 1 … L compute ${T(R`z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)}`)} and ${T(R`a^{(l)} = f(z^{(l)})`)}. <b>Store</b> every ${T('a^{(l)}')}: the backward pass needs them.</li>
      <li><b>Output delta:</b> ${T(R`\delta^{(L)} = \nabla_a E \odot f'(z^{(L)})`)}.</li>
      <li><b>Backward pass:</b> for l = L − 1 … 1: ${T(R`\delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)})`)}.</li>
      <li><b>Gradients:</b> ${T(R`\partial E/\partial W^{(l)} = \delta^{(l)}(a^{(l-1)})^T,\ \partial E/\partial b^{(l)} = \delta^{(l)}`)}.</li>
      <li><b>Update:</b> ${T(R`W^{(l)} \leftarrow W^{(l)} - \eta\,\partial E/\partial W^{(l)}`)}; repeat for the next example or batch.</li></ol>
    <table class="t"><tr><th>Method</th><th>Work for one full gradient (n = number of weights)</th><th>784-100-10 network (n = 79 510)</th></tr>
      <tr><td>Finite differences (centred)</td><td>2 forward passes <b>per weight</b> ≈ ${T('2n')} passes ≈ ${T('O(n^2)')} operations</td><td>159 020 forward passes</td></tr>
      <tr><td>Backpropagation</td><td>1 forward + 1 backward; backward ≈ 1–2 × forward ≈ ${T('O(n)')}</td><td>about 3 forward passes</td></tr></table>
    <div class="remember"><b>Why so cheap?</b> The backward pass uses the same matrices as the forward pass (transposed): one multiply-add per weight to send δ back, one more to form the gradient. Every partial product (the δ of a unit) is computed <b>once</b> and <b>reused</b> by all the weights below it, instead of re-walking every path for every weight.</div>`,
    tb: `
    <ol class="pts"><li><b>Forward pass:</b> l = 1 … L-ku ${T(R`z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)}`)}, ${T(R`a^{(l)} = f(z^{(l)})`)}. Ovvoru ${T('a^{(l)}')}-ayum <b>store</b> pannunga: backward pass-ku venum.</li>
      <li><b>Output delta:</b> ${T(R`\delta^{(L)} = \nabla_a E \odot f'(z^{(L)})`)}.</li>
      <li><b>Backward pass:</b> l = L − 1 … 1: ${T(R`\delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)})`)}.</li>
      <li><b>Gradients:</b> ${T(R`\partial E/\partial W^{(l)} = \delta^{(l)}(a^{(l-1)})^T,\ \partial E/\partial b^{(l)} = \delta^{(l)}`)}.</li>
      <li><b>Update:</b> ${T(R`W^{(l)} \leftarrow W^{(l)} - \eta\,\partial E/\partial W^{(l)}`)}; adutha example illa batch-ku repeat.</li></ol>
    <table class="t"><tr><th>Method</th><th>Oru full gradient-ku vela (n = weights ennikkai)</th><th>784-100-10 network (n = 79 510)</th></tr>
      <tr><td>Finite differences (centred)</td><td><b>Ovvoru weight-kkum</b> 2 forward passes ≈ ${T('2n')} passes ≈ ${T('O(n^2)')} operations</td><td>159 020 forward passes</td></tr>
      <tr><td>Backpropagation</td><td>1 forward + 1 backward; backward ≈ 1–2 × forward ≈ ${T('O(n)')}</td><td>kittatthatta 3 forward passes</td></tr></table>
    <div class="remember"><b>Yen ivlo cheap?</b> Backward pass forward pass-oda adhe matrices-a (transpose panni) use pannum: δ-a pinnaadi anuppa oru weight-ku oru multiply-add, gradient-ku innum onnu. Ovvoru partial product-um (oru unit-oda δ) <b>oru thadava</b> kandupidichu, adhukku keezha irukura ella weights-um <b>reuse</b> pannum; ovvoru weight-kkum ovvoru path-ayum thirumba nadakka thevai illa.</div>`,
    help: { say: 'Backprop costs about the same as a couple of forward passes, whatever the number of weights. Finite differences need two forward passes for every single weight, which is hopeless for big networks.',
      steps: [['Parameters of a 784-100-10 network.', R`784 \times 100 + 100 + 100 \times 10 + 10 = 79\,510`], ['Centred finite differences: two passes per parameter.', R`2 \times 79\,510 = 159\,020 \text{ forward passes}`], ['Backprop: one forward, one backward (≈ 2 forwards).', R`\approx 3 \text{ forward-pass costs}`], ['Speed-up.', R`159\,020 / 3 \approx 53\,000\times`]],
      answer: 'For this network backprop is about 53 000 times cheaper than finite differences — that is why deep learning is possible at all.',
      tg: { say: 'Weights evlo irundhaalum backprop-oda cost kittatthatta rendu moonu forward passes alavu dhaan. Finite differences ovvoru weight-kkum rendu forward passes kekkum; periya networks-ku nadakkaadhu.',
        steps: ['784-100-10 network-oda parameters.', 'Centred finite differences: ovvoru parameter-kkum rendu passes.', 'Backprop: oru forward, oru backward (≈ 2 forwards).', 'Speed-up.'],
        answer: 'Indha network-ku finite differences-a vida backprop kittatthatta 53 000 madangu cheap — adhaala dhaan deep learning saathiyam.' } },
    check: { q: 'Why must the forward pass store the activations a⁽ˡ⁾?', opts: [['To print them for the user', 'User-ku print panna'], ['The backward pass needs them for f′(z⁽ˡ⁾) and for the gradients δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ', 'Backward pass-ku f′(z⁽ˡ⁾)-kkum gradients δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ-kkum venum'], ['They are the new weights', 'Avai dhaan pudhu weights']], ans: 1,
      why: 'For sigmoid units f′ = a(1 − a) uses the stored activation, and every weight gradient multiplies a delta by the stored activation that came along the weight.', hint: 'Look at the right-hand sides of the backward formulas.',
      tg: { q: 'Forward pass yen activations a⁽ˡ⁾-a store pannanum?', why: 'Sigmoid units-ku f′ = a(1 − a) store panna activation-a use pannum, ovvoru weight gradient-um oru delta-va weight vazhiya vandha store panna activation-aal multiply pannum.', hint: 'Backward formulas-oda right-hand sides-a paarunga.' } } },

  { k: 'Step 6 of the theory', t: 'Softmax + cross-entropy: the output delta becomes o − t', b: `
    <p>For classification (Topic 44) the output layer is <b>softmax</b> and the loss is <b>cross-entropy</b>: ${T(R`o_k = \frac{e^{z_k}}{\sum_m e^{z_m}},\quad E = -\sum_k t_k\ln o_k`)} with a one-hot target ${T('t')}.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial z_k} = o_k - t_k \qquad(\text{matrix sign; Mitchell's } \delta_k = t_k - o_k)`)}</div>
    <p>Example: scores ${T('z = (2, 1, 0)')}, true class 1 → ${T('t = (1, 0, 0)')}. Softmax ${T('o = (0.6652, 0.2447, 0.0900)')}, so ${T(R`\delta^{(L)} = o - t = (-0.3348,\ 0.2447,\ 0.0900)`)}. The deltas add up to 0.</p>
    <div class="remember"><b>Why this matters:</b> the factor ${T('o(1-o)')} has <b>disappeared</b>. With squared error a confidently wrong sigmoid output (o ≈ 0 when t = 1) has ${T('o(1-o) \\approx 0')}, so it learns very slowly. With cross-entropy the delta is simply "how wrong", so big mistakes give big corrections. The same happens for one sigmoid output with binary cross-entropy: ${T(R`\partial E/\partial z = o - t`)}.</div>`,
    tb: `
    <p>Classification-ku (Topic 44) output layer <b>softmax</b>, loss <b>cross-entropy</b>: ${T(R`o_k = \frac{e^{z_k}}{\sum_m e^{z_m}},\quad E = -\sum_k t_k\ln o_k`)}, one-hot target ${T('t')}.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial z_k} = o_k - t_k \qquad(\text{matrix sign; Mitchell's } \delta_k = t_k - o_k)`)}</div>
    <p>Udhaaranam: scores ${T('z = (2, 1, 0)')}, sariyaana class 1 → ${T('t = (1, 0, 0)')}. Softmax ${T('o = (0.6652, 0.2447, 0.0900)')}, so ${T(R`\delta^{(L)} = o - t = (-0.3348,\ 0.2447,\ 0.0900)`)}. Deltas add panna 0.</p>
    <div class="remember"><b>Idhu yen mukkiyam:</b> ${T('o(1-o)')} factor <b>poiduchu</b>. Squared error-la confident-aa thappaana sigmoid output-ku (t = 1 aana o ≈ 0) ${T('o(1-o) \\approx 0')}, so romba mella learn pannum. Cross-entropy-la delta just "evlo thappu", so periya thappu → periya correction. Oru sigmoid output + binary cross-entropy-kkum adhe: ${T(R`\partial E/\partial z = o - t`)}.</div>`,
    derive: { title: 'Why softmax + cross-entropy gives o − t', steps: [
      ['Slope of a softmax output with respect to a score (quotient rule; [m = k] is 1 when m = k, else 0):', R`\frac{\partial o_m}{\partial z_k} = o_m\big([m = k] - o_k\big)`],
      ['Chain rule over all outputs m (every o_m depends on z_k):', R`\frac{\partial E}{\partial z_k} = \sum_m \frac{\partial E}{\partial o_m}\frac{\partial o_m}{\partial z_k} = \sum_m \Big(-\frac{t_m}{o_m}\Big)\,o_m\big([m = k] - o_k\big)`],
      ['The o_m cancel:', R`= -\sum_m t_m\big([m = k] - o_k\big) = -t_k + o_k\sum_m t_m`],
      ['A one-hot target adds up to 1:', R`\frac{\partial E}{\partial z_k} = o_k - t_k`]],
      tg: { title: 'Softmax + cross-entropy yen o − t kudukkudhu', steps: [
        'Oru score-a poruthu softmax output-oda slope (quotient rule; m = k-na [m = k] = 1, illaatti 0):',
        'Ella outputs m mela chain rule (ovvoru o_m-um z_k-a depend pannum):',
        'o_m cancel aagum:',
        'One-hot target add panna 1:'] } },
    help: { say: 'The softmax slope and the derivative of −log combine so neatly that everything cancels except o − t. That is why classification networks pair softmax with cross-entropy.',
      formula: [[R`\delta^{(L)} = o - t`, L2s('output delta for softmax + cross-entropy', 'softmax + cross-entropy-ku output delta')]],
      steps: [['Exponentials of z = (2, 1, 0).', R`e^2 = 7.3891,\ e^1 = 2.7183,\ e^0 = 1;\ \text{sum} = 11.1073`], ['Softmax.', R`o = (0.6652,\ 0.2447,\ 0.0900)`], ['Output delta.', R`o - t = (0.6652 - 1,\ 0.2447,\ 0.0900) = (-0.3348,\ 0.2447,\ 0.0900)`], ['Check: the deltas add to zero.', R`-0.3348 + 0.2447 + 0.0900 \approx 0  (\text{exactly 0 before rounding})`]],
      answer: 'δ = (−0.3348, 0.2447, 0.0900): raise the score of the true class, lower the others.',
      tg: { say: 'Softmax slope-um −log-oda derivative-um romba azhaga serndhu, o − t thavira ellam cancel aagidum. Adhaala dhaan classification networks softmax-a cross-entropy-oda serthu use pannum.',
        steps: ['z = (2, 1, 0)-oda exponentials.', 'Softmax.', 'Output delta.', 'Check: deltas add panna zero.'],
        answer: 'δ = (−0.3348, 0.2447, 0.0900): sariyaana class score-a yetthu, matha scores-a kuraikku.' } },
    check: { q: 'Softmax output o = (0.7, 0.2, 0.1), true class 2 (t = (0, 1, 0)). What is ∂E/∂z₂ for cross-entropy?', opts: ['0.2', '−0.8', '−0.16'], ans: 1,
      why: '∂E/∂z₂ = o₂ − t₂ = 0.2 − 1 = −0.8: a big negative value, so gradient descent raises z₂ strongly.', hint: 'o − t, no extra o(1 − o) factor.',
      tg: { q: 'Softmax output o = (0.7, 0.2, 0.1), sariyaana class 2 (t = (0, 1, 0)). Cross-entropy-ku ∂E/∂z₂ enna?', why: '∂E/∂z₂ = o₂ − t₂ = 0.2 − 1 = −0.8: periya negative, so gradient descent z₂-a romba yetthum.', hint: 'o − t, extra o(1 − o) factor illa.' } } },

  { k: 'New word', t: 'Gradient checking with finite differences', b: `
    ${wordBox('Gradient checking', 'Backprop code is easy to get <b>almost</b> right: a missing factor or a wrong index still trains, just badly. So we test it: nudge one weight a tiny bit up and down, measure how E changes, and compare that slope with the backprop gradient.', `${T(R`\frac{\partial E}{\partial w} \approx \frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`)} (centred difference, error ${T(R`\propto \varepsilon^2`)}). Compare with ${T(R`\text{rel} = \frac{|g_{\text{num}} - g_{\text{bp}}|}{|g_{\text{num}}| + |g_{\text{bp}}|}`)}: below ${T('10^{-7}')} excellent, ${T('10^{-7}')}–${T('10^{-4}')} look carefully, above ${T('10^{-4}')} there is a bug.`, 'Done once, on a small network, before long training runs; then switched off, because it is far too slow to use for training.', { plain: 'Backprop code-a <b>kittatthatta</b> sariyaa ezhudhuradhu easy: oru factor missing, illa thappu index irundhaalum train aagum, mosamaa. So test pannrom: oru weight-a konjam mela, keezha nagatthi, E evlo maarudhu nu measure panni, andha slope-a backprop gradient-oda compare pannrom.', ml: 'Neelamaana training-ku munnaadi, chinna network-la oru thadava pannuvaanga; appuram off pannuvaanga, yenna training-ku use panna romba slow.' })}
    <p>Tiny network, weight ${T('w_1 = 0.5')}, ${T(R`\varepsilon = 0.001`)}: ${T(R`E(0.501) = 0.08387552,\ E(0.499) = 0.08391447`)}, so ${T(R`\frac{0.08387552 - 0.08391447}{0.002} = -0.019475`)}. Backprop gave ${T('-0.019476')}. With full precision the relative difference is ${T(R`2.5\times 10^{-8}`)}: ✅ the code is correct.</p>
    <div class="remember"><b>Choosing ε:</b> too big (ε = 1) and the secant is far from the tangent (truncation error); too small (ε = 1e-14) and ${T(R`E(w+\varepsilon) - E(w-\varepsilon)`)} loses its digits (round-off). For this network ε from 1e-3 to 1e-8 works. Use the <b>centred</b> difference: the forward difference ${T(R`(E(w+\varepsilon) - E(w))/\varepsilon`)} has error ${T(R`\propto \varepsilon`)} only.</div>`,
    tb: `
    ${wordBox('Gradient checking', 'Backprop code-a <b>kittatthatta</b> sariyaa ezhudhuradhu easy: oru factor missing, illa thappu index irundhaalum train aagum, mosamaa. So test pannrom: oru weight-a konjam mela, keezha nagatthi, E evlo maarudhu nu measure panni, andha slope-a backprop gradient-oda compare pannrom.', `${T(R`\frac{\partial E}{\partial w} \approx \frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`)} (centred difference, error ${T(R`\propto \varepsilon^2`)}). ${T(R`\text{rel} = \frac{|g_{\text{num}} - g_{\text{bp}}|}{|g_{\text{num}}| + |g_{\text{bp}}|}`)}-oda compare: ${T('10^{-7}')}-ku keezha excellent, ${T('10^{-7}')}–${T('10^{-4}')} kavanamaa paarunga, ${T('10^{-4}')}-ku mela bug irukku.`, 'Neelamaana training-ku munnaadi, chinna network-la oru thadava pannuvaanga; appuram off pannuvaanga, yenna training-ku use panna romba slow.')}
    <p>Tiny network, weight ${T('w_1 = 0.5')}, ${T(R`\varepsilon = 0.001`)}: ${T(R`E(0.501) = 0.08387552,\ E(0.499) = 0.08391447`)}, so ${T(R`\frac{0.08387552 - 0.08391447}{0.002} = -0.019475`)}. Backprop ${T('-0.019476')} kuduthuchu. Full precision-la relative difference ${T(R`2.5\times 10^{-8}`)}: ✅ code sari.</p>
    <div class="remember"><b>ε choose pannradhu:</b> romba periyadhu (ε = 1)-na secant tangent-la irundhu dooram (truncation error); romba chinnadhu (ε = 1e-14)-na ${T(R`E(w+\varepsilon) - E(w-\varepsilon)`)} digits-a izhakkum (round-off). Indha network-ku ε 1e-3-la irundhu 1e-8 varaikkum work aagum. <b>Centred</b> difference use pannunga: forward difference ${T(R`(E(w+\varepsilon) - E(w))/\varepsilon`)}-ku error ${T(R`\propto \varepsilon`)} mattum.</div>`,
    help: { say: 'A numerical slope needs only the error function, so it cannot share a bug with the backprop code. If the two agree to many digits for every weight, the backprop code is right.',
      formula: [[R`g_{\text{num}} = \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`, L2s('centred difference', 'centred difference')], [R`\text{rel} = \frac{|g_{\text{num}} - g_{\text{bp}}|}{|g_{\text{num}}| + |g_{\text{bp}}|}`, L2s('relative difference', 'relative difference')]],
      steps: [['Error a little above w₁.', R`E(0.501) = 0.08387552`], ['Error a little below w₁.', R`E(0.499) = 0.08391447`], ['Centred slope.', R`\frac{-0.00003895}{0.002} = -0.019475`], ['Backprop value.', R`-\delta_h x = -0.00974 \times 2 = -0.019476`], ['Verdict (full precision).', R`\text{rel} = 2.5\times 10^{-8} < 10^{-7}\ \checkmark`]],
      answer: 'The finite-difference slope −0.019475 matches the backprop gradient −0.019476: the backprop formula is correct.',
      tg: { say: 'Numerical slope-ku error function mattum podhum, so backprop code-oda bug adhukku varaadhu. Ella weight-kkum rendum neraiya digits-ku match aanaa, backprop code sari.',
        steps: ['w₁-ku konjam mela error.', 'w₁-ku konjam keezha error.', 'Centred slope.', 'Backprop value.', 'Verdict (full precision).'],
        answer: 'Finite-difference slope −0.019475 backprop gradient −0.019476-oda match aagudhu: backprop formula sari.' } },
    check: { q: 'A gradient check gives relative difference 0.3 for one weight and 1e-9 for all others. What does it mean?', opts: [['Everything is fine', 'Ellam sari'], ['There is a bug in the gradient code for that weight (or its layer)', 'Andha weight-ku (illa adhoda layer-ku) gradient code-la bug irukku'], ['The learning rate is too big', 'Learning rate romba periyadhu']], ans: 1,
      why: '0.3 is far above 1e-4, so the backprop formula for that weight is wrong (for example a missing factor or a wrong index). The learning rate plays no part in a gradient check.', hint: 'Compare 0.3 with the thresholds 1e-7 and 1e-4.',
      tg: { q: 'Gradient check oru weight-ku relative difference 0.3, matha ellaathukkum 1e-9 kudukkudhu. Enna artham?', why: '0.3, 1e-4-a vida romba adhigam, so andha weight-oda backprop formula thappu (e.g. missing factor illa thappu index). Gradient check-la learning rate-ku role illa.', hint: '0.3-a 1e-7, 1e-4 thresholds-oda compare pannunga.' } } },

  { k: 'Watch out', t: 'Common mistakes in backpropagation', b: `${MISTAKES(true)}`, tb: `${MISTAKES(false)}`,
    help: { say: 'Most backprop bugs come from four places: the sigmoid slope factor, the order of computing deltas and updating, the index in the back-sum, and the sign convention.',
      steps: [['Without the slope factor (tiny network).', R`\delta_o = t - o = 0.4096 \ne 0.0991`], ['net instead of o in the slope.', R`0.3655 \times 0.6345 = 0.2319 \ne 0.2418`], ['Hidden delta with the updated w₂ = 0.5724 (wrong).', R`0.1966 \times 0.5724 \times 0.0991 = 0.01115 \ne 0.00974`], ['Correct hidden delta (old w₂ = 0.5).', R`0.1966 \times 0.5 \times 0.0991 = 0.00974`]],
      answer: 'Keep o(1 − o) (unless the loss is cross-entropy with softmax/sigmoid), compute every delta with the old weights, sum over the column of W2, and keep one sign convention.',
      tg: { say: 'Neraiya backprop bugs naalu idathula irundhu varum: sigmoid slope factor, deltas kandupidikkura / update pannura order, back-sum-la index, sign convention.',
        steps: ['Slope factor illaama (tiny network).', 'Slope-la o-ku badhila net.', 'Update aana w₂ = 0.5724-oda hidden delta (thappu).', 'Sariyaana hidden delta (pazhaya w₂ = 0.5).'],
        answer: 'o(1 − o) vechukkonga (softmax/sigmoid-oda cross-entropy thavira), ella deltas-um pazhaya weights-oda, W2 column mela sum, ore sign convention.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace backprop on the tiny network, line by line', b: `
    <p>${L2s('The function below is the whole backward pass of the 1-1-1 network (biases 0): forward to h and o, the two deltas, the two gradients. Watch each variable get the value we found by hand.', 'Keezha irukura function = 1-1-1 network-oda (biases 0) mottha backward pass: h, o-ku forward, rendu deltas, rendu gradients. Ovvoru variable-um kaila kandupidicha value-va vaangradha paarunga.')}</p>
    <pre class="cb">${PY_BP}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Each line of backprop() is one formula: two forward lines, the output delta, the hidden delta, and two gradients (minus delta times input).',
      steps: [['Forward.', R`h = \sigma(0.5 \times 2) = 0.73106,\quad o = \sigma(0.5 \times 0.73106) = 0.59038`], ['Output delta.', R`d_o = 0.40962 \times 0.59038 \times 0.40962 = 0.09906`], ['Hidden delta.', R`d_h = 0.73106 \times 0.26894 \times 0.5 \times 0.09906 = 0.00974`], ['Gradients.', R`g_2 = -0.09906 \times 0.73106 = -0.07242,\quad g_1 = -0.00974 \times 2 = -0.01948`], ['Printed.', R`-0.01948\ \ -0.07242`]],
      answer: 'Output: -0.01948 -0.07242 — the same as the hand working and the path products.',
      tg: { say: 'backprop()-oda ovvoru line-um oru formula: rendu forward lines, output delta, hidden delta, rendu gradients (minus delta × input).',
        steps: ['Forward.', 'Output delta.', 'Hidden delta.', 'Gradients.', 'Print aanadhu.'],
        answer: 'Output: -0.01948 -0.07242 — kaila panna working-um path products-um adhe.' } },
    check: { q: 'In the trace, which value does the line <code>d_h = h * (1 - h) * w2 * d_o</code> produce?', opts: ['0.09906', '0.00974', '−0.01948'], ans: 1,
      why: '0.73106 × 0.26894 × 0.5 × 0.09906 = 0.00974. The next line multiplies it by −x = −2 to give g1 = −0.01948.', hint: 'Slope of the hidden unit × w2 × output delta.',
      tg: { q: 'Trace-la <code>d_h = h * (1 - h) * w2 * d_o</code> line endha value-va kudukkum?', why: '0.73106 × 0.26894 × 0.5 × 0.09906 = 0.00974. Adutha line adha −x = −2-aal multiply panni g1 = −0.01948 kudukkum.', hint: 'Hidden unit slope × w2 × output delta.' } } },
];

/* ---------- Maths lab ---------- */
const zoneG = g => Math.abs(g) >= 0.01 ? 'ok' : Math.abs(g) >= 0.001 ? 'mid' : 'bad';
const zoneK = k => k <= 1 ? 'bad' : k === 2 ? 'mid' : k <= 8 ? 'ok' : k <= 11 ? 'mid' : 'bad';
const zoneZ = z => Math.abs(z) <= 2 ? 'ok' : Math.abs(z) <= 4 ? 'mid' : 'bad';
const S_LIST = [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 2, 4, 6, 8, 10, 12, 16, 20, 30];
const lg10 = v => Math.log10(Math.max(Math.abs(v), 1e-16));
/* edges on the paths from weight wi to E, coloured */
const pathEdges = (wi, P, col) => {
  const w = WL[wi], e = {};
  const lab = (b, a, v) => { e[`${b}←${a}`] = Object.assign(e[`${b}←${a}`] || {}, { lab: nn(v) }); };
  [0, 1].forEach(j => [0, 1].forEach(i => lab(`h${j + 1}`, `x${i + 1}`, P.W1[j][i])));
  [0, 1].forEach(k => [0, 1].forEach(j => lab(`o${k + 1}`, `h${j + 1}`, P.W2[k][j])));
  if (w.L === 2) Object.assign(e[`o${w.k + 1}←h${w.j + 1}`], { col: col || '#d97706', w: 5 });
  else { Object.assign(e[`h${w.j + 1}←x${w.i + 1}`], { col: '#d97706', w: 5 }); Object.assign(e[`o1←h${w.j + 1}`], { col: '#2e44b8', w: 4 }); Object.assign(e[`o2←h${w.j + 1}`], { col: '#6d4bc2', w: 4 }); }
  return e;
};
const MATHLAB = [
  { t: 'Chain-rule path explorer', tag: 'Chain rule',
    intro: { word: 'Path product and sum over paths', plain: 'Pick a weight. The coloured wires are every route from that weight to the error. Along each route, multiply the local slopes; then add the routes. That total is ∂E/∂w, the weight\'s share of the blame.',
      maths: `${T(R`\frac{\partial E}{\partial w} = \sum_{\text{paths}}\ \prod_{\text{links}} (\text{local derivative})`)}. Output weight: one path, ${T(R`-\delta_k h_j`)}. Hidden weight: two paths here, ${T(R`-\delta_j x_i`)}.`,
      ml: 'This is exactly what backpropagation computes, but organised so that shared pieces (the deltas) are computed once.',
      eg: 'w(h1←x1) at scale 1: path via o1 = −0.01295, via o2 = +0.01010, sum = −0.00286.',
      tg: { plain: 'Oru weight choose pannunga. Colour wires = andha weight-la irundhu error varaikkum ella vazhigalum. Ovvoru vazhiyilum local slopes-a multiply pannunga; appuram vazhigalai add pannunga. Andha total = ∂E/∂w, weight-oda pangu thappu.',
        maths: `${T(R`\frac{\partial E}{\partial w} = \sum_{\text{paths}}\ \prod_{\text{links}} (\text{local derivative})`)}. Output weight: oru path, ${T(R`-\delta_k h_j`)}. Hidden weight: inga rendu paths, ${T(R`-\delta_j x_i`)}.`,
        ml: 'Backpropagation sariyaa idha dhaan kandupidikkum, aana share aagura pieces (deltas) oru thadava mattum kandupidikkura maadhiri arrange panni.',
        eg: 'Scale 1-la w(h1←x1): o1 vazhiya = −0.01295, o2 vazhiya = +0.01010, sum = −0.00286.' } },
    say: 'Move <b>weight</b> to choose one of the 8 weights, and <b>scale</b> to multiply every weight and bias of the network. The working shows each path\'s factors and product, the sum, and a finite-difference check. The graph shows log₁₀|∂E/∂w| for this weight at every scale, with the zones.',
    say_tg: '<b>weight</b> nagatthi 8 weights-la onnu choose pannunga, <b>scale</b> nagatthi network-oda ella weights, biases-ayum multiply pannunga. Working ovvoru path-oda factors, product, sum, finite-difference check kaattum. Graph indha weight-ku ovvoru scale-layum log₁₀|∂E/∂w|-a zones-oda kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="netpic"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|∂E/∂w| ≥ 0.01: a clear learning signal', '|∂E/∂w| ≥ 0.01: theliva learning signal')}</span><span class="z-mid">⚠ ${L2('0.001 to 0.01: weak (paths cancel or slopes small)', '0.001 to 0.01: balaveenam (paths cancel illa slopes chinnadhu)')}</span><span class="z-bad">❌ ${L2('below 0.001: this weight hardly learns', '0.001-ku keezha: indha weight kittatthatta learn pannaadhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('All 8 weights at this scale (impact table)', 'Indha scale-la 8 weights-um (impact table)')}</div><div class="imp"></div>`;
      const HB = [{ y1: -2, y2: 0.5, color: '#0f766e', label: '✅' }, { y1: -3, y2: -2, color: '#d97706', label: '⚠' }, { y1: -7, y2: -3, color: '#c9403a', label: '❌' }];
      let wi = 0, si = 6;
      const curve = () => S_LIST.map(s => ({ x: Math.log10(s), y: Math.max(lg10(gradOf(wi, scaleP(s))), -7) }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1.8, 1.6], y: [-7, 0.5], h: 260, xlabel: 'log10(scale)', ylabel: 'log10 |dE/dw|', hbands: HB });
      const go = () => {
        const s = S_LIST[si], P = scaleP(s), ps = pathsOf(wi, P), g = gradOf(wi, P), fd = fdOf(wi, P), z = zoneG(g), w = WL[wi];
        el.querySelector('.netpic').innerHTML = netSVG({ edges: pathEdges(wi, P), col: { x1: '#0f766e', x2: '#0f766e', h1: '#2e44b8', h2: '#2e44b8', o1: '#c9403a', o2: '#c9403a' } });
        const cv = curve();
        pl.draw({ segs: cv.slice(1).map((p, i) => ({ x1: cv[i].x, y1: cv[i].y, x2: p.x, y2: p.y, color: '#2e44b8', width: 2 })), points: cv.map((p, i) => ({ x: p.x, y: p.y, r: i === si ? 8 : 3, color: i === si ? '#d97706' : '#2e44b8', label: i === si ? `|dE/dw| = ${ex(Math.abs(g))}` : '' })) });
        const sig2 = ps.length === 2 && Math.sign(ps[0].reduce((m, f) => m * f[1], 1)) !== Math.sign(ps[1].reduce((m, f) => m * f[1], 1));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ∂E/∂${w.n} = ${ex(g)}: a clear signal. Gradient descent will ${g < 0 ? 'increase' : 'decrease'} this weight.`, `✅ ∂E/∂${w.n} = ${ex(g)}: theliva signal. Gradient descent indha weight-a ${g < 0 ? 'adhigam' : 'kammi'} pannum.`)
          : z === 'mid' ? L2(`⚠ ∂E/∂${w.n} = ${ex(g)}: weak. ${sig2 ? 'The two paths have opposite signs and partly cancel.' : 'The slopes along the path are small.'}`, `⚠ ∂E/∂${w.n} = ${ex(g)}: balaveenam. ${sig2 ? 'Rendu paths-um ethir signs, konjam cancel aagudhu.' : 'Path-la slopes chinnadhu.'}`)
          : L2(`❌ ∂E/∂${w.n} = ${ex(g)}: almost no signal. ${s >= 8 ? 'The units are saturated: o(1 − o) and h(1 − h) are nearly 0.' : s <= 0.1 ? 'The weights on the path are tiny, so the product is tiny.' : 'The paths cancel almost exactly.'}`, `❌ ∂E/∂${w.n} = ${ex(g)}: kittatthatta signal illa. ${s >= 8 ? 'Units saturate aagiduchu: o(1 − o), h(1 − h) kittatthatta 0.' : s <= 0.1 ? 'Path-la weights romba chinnadhu, so product-um chinnadhu.' : 'Paths kittatthatta muzhusaa cancel aagudhu.'}`)}</div>`;
        const ptex = ps.map((p, n) => `\\text{path ${n + 1}: } ${p.map(f => `(${ex(f[1])})`).join('')} = ${ex(p.reduce((m, f) => m * f[1], 1))}`);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">∂E/∂${w.n} = ${ex(g)}</div><p class="stepinfo">${ps[0].map(f => f[0]).join(' · ')}</p>${ptex.map(t => tex(t)).join('')}${ps.length > 1 ? tex(`\\text{sum} = ${ex(g)}`) : ''}${tex(`\\text{finite difference: } \\frac{E(w+10^{-5}) - E(w-10^{-5})}{2\\times 10^{-5}} = ${ex(fd)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('weight', 'weight')}</th><th>${L2('paths', 'paths')}</th><th>∂E/∂w</th><th>${L2('finite difference', 'finite difference')}</th><th>zone</th></tr>${WL.map((u, n) => { const gg = gradOf(n, P); return `<tr class="${n === wi ? 'cur' : ''}"><td>${u.n}</td><td>${u.L === 1 ? 2 : 1}</td><td>${ex(gg)}</td><td>${ex(fdOf(n, P))}</td><td>${ZI[zoneG(gg)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('weight', 'weight'), min: 0, max: 7, step: 1, value: wi, fmt: v => WL[v].n, onInput: v => { wi = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('scale of all weights', 'ella weights scale'), min: 0, max: S_LIST.length - 1, step: 1, value: si, fmt: v => '× ' + S_LIST[v], onInput: v => { si = v; go(); } });
      go();
    } },

  { t: 'δ-flow: the error signal travelling backwards', tag: 'Backward pass',
    intro: { word: 'Backward pass (δ-flow)', plain: 'First the forward pass fills every unit with a value. Then the output deltas are formed from the targets, sent back along the wires (multiplied by the weights), collected at each hidden unit and multiplied by its slope. Step through it and watch the numbers move backwards.',
      maths: `${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k) \;\Rightarrow\; \sum_k w_{kj}\delta_k \;\Rightarrow\; \delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k \;\Rightarrow\; \frac{\partial E}{\partial w} = -\delta \times \text{input}`)}`,
      ml: 'If the hidden deltas are tiny, the first layer cannot learn. That happens when the weights are too small (little signal comes back) or so big that the units saturate.',
      eg: 'Scale 1: output deltas (0.11024, −0.14321), hidden deltas (0.00286, −0.03249). Scale 20: hidden deltas ≈ 0.0017 at most.',
      tg: { plain: 'Modhalla forward pass ovvoru unit-layum oru value fill pannum. Appuram targets-la irundhu output deltas form aagi, wires vazhiya pinnaadi anuppi (weights-aal multiply aagi), ovvoru hidden unit-layum serthu adhoda slope-aal multiply aagum. Step by step paarunga, numbers pinnaadi nagaradhu theriyum.',
        maths: `${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k) \;\Rightarrow\; \sum_k w_{kj}\delta_k \;\Rightarrow\; \delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k \;\Rightarrow\; \frac{\partial E}{\partial w} = -\delta \times \text{input}`)}`,
        ml: 'Hidden deltas romba chinnadha irundhaa first layer learn panna mudiyaadhu. Weights romba chinnadha irundhaa (konjam signal dhaan thirumbi varum) illa units saturate aagura alavu periyadha irundhaa idhu nadakkum.',
        eg: 'Scale 1: output deltas (0.11024, −0.14321), hidden deltas (0.00286, −0.03249). Scale 20: hidden deltas adhigapatcham ≈ 0.0017.' } },
    say: 'Move <b>stage</b> from 0 (forward pass) to 4 (gradients) to watch the backward pass. Move <b>scale</b> to make all weights smaller or bigger and see what reaches the hidden layer. The graph shows the largest hidden |δ| at every scale.',
    say_tg: '<b>stage</b>-a 0 (forward pass)-la irundhu 4 (gradients) varaikkum nagatthi backward pass-a paarunga. <b>scale</b> nagatthi ella weights-ayum chinnadhaa illa periyadhaa aakki hidden layer-ku enna varudhu nu paarunga. Graph ovvoru scale-layum periya hidden |δ|-a kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="netpic"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('largest hidden |δ| ≥ 0.01: the first layer learns', 'periya hidden |δ| ≥ 0.01: first layer learn pannum')}</span><span class="z-mid">⚠ ${L2('0.001 to 0.01: slow learning in the first layer', '0.001 to 0.01: first layer mella learn pannum')}</span><span class="z-bad">❌ ${L2('below 0.001: almost nothing reaches the first layer', '0.001-ku keezha: first layer-ku kittatthatta edhuvum varaadhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Signal reaching the hidden layer at different scales (impact table)', 'Vera vera scales-la hidden layer-ku varra signal (impact table)')}</div><div class="imp"></div>`;
      const HB = [{ y1: -2, y2: 0, color: '#0f766e', label: '✅' }, { y1: -3, y2: -2, color: '#d97706', label: '⚠' }, { y1: -5, y2: -3, color: '#c9403a', label: '❌' }];
      const maxDj = s => { const R = fwd2(scaleP(s)); return Math.max(Math.abs(R.dj[0]), Math.abs(R.dj[1])); };
      const cv = S_LIST.map(s => ({ x: Math.log10(s), y: Math.max(lg10(maxDj(s)), -5) }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1.8, 1.6], y: [-5, 0], h: 240, xlabel: 'log10(scale)', ylabel: 'log10 max hidden |delta|', hbands: HB, segs: cv.slice(1).map((p, i) => ({ x1: cv[i].x, y1: cv[i].y, x2: p.x, y2: p.y, color: '#c9403a', width: 2 })) });
      let st = 3, si = 6;
      const STAGES = [L2('0 · forward pass', '0 · forward pass'), L2('1 · output deltas', '1 · output deltas'), L2('2 · send back along the wires', '2 · wires vazhiya pinnaadi'), L2('3 · hidden deltas', '3 · hidden deltas'), L2('4 · gradients −δ × input', '4 · gradients −δ × input')];
      const go = () => {
        const s = S_LIST[si], P = scaleP(s), R = fwd2(P), m = Math.max(Math.abs(R.dj[0]), Math.abs(R.dj[1])), z = zoneG(m);
        const val = { x1: nn(X2[0]), x2: nn(X2[1]), h1: f3(R.h[0]), h2: f3(R.h[1]), o1: f3(R.o[0]), o2: f3(R.o[1]) };
        const sub = {}, edges = {}, col = { x1: '#0f766e', x2: '#0f766e', h1: '#2e44b8', h2: '#2e44b8', o1: '#2e44b8', o2: '#2e44b8' };
        [0, 1].forEach(j => [0, 1].forEach(i => { edges[`h${j + 1}←x${i + 1}`] = { lab: nn(P.W1[j][i]) }; }));
        [0, 1].forEach(k => [0, 1].forEach(j => { edges[`o${k + 1}←h${j + 1}`] = { lab: nn(P.W2[k][j]) }; }));
        if (st >= 1){ col.o1 = col.o2 = '#c9403a'; sub.o1 = `δ=${ex(R.dk[0])}`; sub.o2 = `δ=${ex(R.dk[1])}`; }
        if (st >= 2){ [0, 1].forEach(k => [0, 1].forEach(j => { edges[`o${k + 1}←h${j + 1}`] = { lab: `${nn(P.W2[k][j])}·δ`, col: '#c9403a', w: 3 }; })); sub.h1 = `Σ=${ex(R.back[0])}`; sub.h2 = `Σ=${ex(R.back[1])}`; }
        if (st >= 3){ col.h1 = col.h2 = '#c9403a'; sub.h1 = `δ=${ex(R.dj[0])}`; sub.h2 = `δ=${ex(R.dj[1])}`; }
        if (st >= 4){ [0, 1].forEach(j => [0, 1].forEach(i => { edges[`h${j + 1}←x${i + 1}`] = { lab: ex(R.gW1[j][i]), col: '#d97706', w: 3 }; })); [0, 1].forEach(k => [0, 1].forEach(j => { edges[`o${k + 1}←h${j + 1}`] = { lab: ex(R.gW2[k][j]), col: '#d97706', w: 3 }; })); }
        el.querySelector('.netpic').innerHTML = `<div class="lhead">${STAGES[st]}</div>` + netSVG({ val, sub, col, edges, back: st >= 2, right: st >= 1 ? `E = ${f4(R.E)}` : '' });
        pl.draw({ points: cv.map((p, i) => ({ x: p.x, y: p.y, r: i === si ? 8 : 3, color: i === si ? '#d97706' : '#c9403a', label: i === si ? `max |δh| = ${ex(m)}` : '' })) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Scale × ${s}: the hidden deltas (${ex(R.dj[0])}, ${ex(R.dj[1])}) are big enough for the first layer to learn.`, `✅ Scale × ${s}: hidden deltas (${ex(R.dj[0])}, ${ex(R.dj[1])}) first layer learn panna podhum.`)
          : s < 1 ? L2(`${ZI[z]} Scale × ${s}: the weights are so small that little of the output delta is sent back (Σ w δ is small).`, `${ZI[z]} Scale × ${s}: weights romba chinnadhu, so output delta-la konjam dhaan pinnaadi pogudhu (Σ w δ chinnadhu).`)
          : L2(`${ZI[z]} Scale × ${s}: the units are saturated (o = ${f3(R.o[0])}, ${f3(R.o[1])}), so o(1 − o) is tiny even though o₂ is badly wrong.`, `${ZI[z]} Scale × ${s}: units saturate aagiduchu (o = ${f3(R.o[0])}, ${f3(R.o[1])}), so o₂ romba thappaa irundhaalum o(1 − o) romba chinnadhu.`)}</div>`;
        const lines = [tex(`h = (${f5(R.h[0])},\\ ${f5(R.h[1])}),\\quad o = (${f5(R.o[0])},\\ ${f5(R.o[1])}),\\quad E = ${f5(R.E)}`)];
        if (st >= 1) lines.push(tex(`\\delta_{o} = (t - o)\\,o(1 - o) = (${ex(R.dk[0])},\\ ${ex(R.dk[1])})`));
        if (st >= 2) lines.push(tex(`\\textstyle\\sum_k w_{kj}\\delta_k = (${nn(P.W2[0][0])}(${ex(R.dk[0])}) + ${nn(P.W2[1][0])}(${ex(R.dk[1])}),\\ ${nn(P.W2[0][1])}(${ex(R.dk[0])}) + ${nn(P.W2[1][1])}(${ex(R.dk[1])})) = (${ex(R.back[0])},\\ ${ex(R.back[1])})`));
        if (st >= 3) lines.push(tex(`\\delta_{h} = h(1 - h)\\textstyle\\sum = (${f5(R.h[0] * (1 - R.h[0]))}(${ex(R.back[0])}),\\ ${f5(R.h[1] * (1 - R.h[1]))}(${ex(R.back[1])})) = (${ex(R.dj[0])},\\ ${ex(R.dj[1])})`));
        if (st >= 4) lines.push(tex(`\\frac{\\partial E}{\\partial W_1} = -\\delta_h x^T = \\begin{pmatrix}${ex(R.gW1[0][0])} & ${ex(R.gW1[0][1])}\\\\ ${ex(R.gW1[1][0])} & ${ex(R.gW1[1][1])}\\end{pmatrix}`));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">max |δh| = ${ex(m)}</div>${lines.join('')}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('scale', 'scale')}</th><th>o₁, o₂</th><th>δo₁, δo₂</th><th>δh₁, δh₂</th><th>zone</th></tr>${[0.02, 0.1, 0.5, 1, 4, 10, 20].map(sv => { const Q = fwd2(scaleP(sv)), mm = Math.max(Math.abs(Q.dj[0]), Math.abs(Q.dj[1])); return `<tr class="${sv === s ? 'cur' : ''}"><td>× ${sv}</td><td>${f3(Q.o[0])}, ${f3(Q.o[1])}</td><td>${ex(Q.dk[0])}, ${ex(Q.dk[1])}</td><td>${ex(Q.dj[0])}, ${ex(Q.dj[1])}</td><td>${ZI[zoneG(mm)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('stage', 'stage'), min: 0, max: 4, step: 1, value: st, fmt: v => String(v), onInput: v => { st = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('scale of all weights', 'ella weights scale'), min: 0, max: S_LIST.length - 1, step: 1, value: si, fmt: v => '× ' + S_LIST[v], onInput: v => { si = v; go(); } });
      go();
    } },

  { t: 'How big should ε be? (gradient checking)', tag: 'Finite differences',
    intro: { word: 'Finite-difference step ε', plain: 'To check a gradient we nudge a weight by ε. If ε is big, we measure the slope of a long chord, not the tangent (truncation error). If ε is tiny, the two errors E(w ± ε) agree in almost all their digits and the difference is mostly rounding noise (round-off error). In between there is a sweet spot.',
      maths: `Forward: ${T(R`\frac{E(w+\varepsilon) - E(w)}{\varepsilon}`)}, error ${T(R`\propto\varepsilon`)}. Centred: ${T(R`\frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`)}, error ${T(R`\propto\varepsilon^2`)}. Round-off ${T(R`\propto 10^{-16}/\varepsilon`)}.`,
      ml: 'Gradient checking is how you trust your own backprop code before training a big model.',
      eg: 'Tiny network, w₁ = 0.5: ε = 1 → relative error 0.048; ε = 1e-5 → 2.7e-11; ε = 1e-15 → 1.0 (useless).',
      tg: { plain: 'Gradient check panna oru weight-a ε alavu nagatthurom. ε periyadhu-na, tangent illa, neelamaana chord-oda slope-a measure pannrom (truncation error). ε romba chinnadhu-na, E(w ± ε) rendum kittatthatta ella digits-layum same, so difference perumbaalum rounding noise (round-off error). Naduvula oru sweet spot irukku.',
        maths: `Forward: ${T(R`\frac{E(w+\varepsilon) - E(w)}{\varepsilon}`)}, error ${T(R`\propto\varepsilon`)}. Centred: ${T(R`\frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`)}, error ${T(R`\propto\varepsilon^2`)}. Round-off ${T(R`\propto 10^{-16}/\varepsilon`)}.`,
        ml: 'Periya model train panradhukku munnaadi unga sondha backprop code-a nambura vazhi gradient checking.',
        eg: 'Tiny network, w₁ = 0.5: ε = 1 → relative error 0.048; ε = 1e-5 → 2.7e-11; ε = 1e-15 → 1.0 (useless).' } },
    say: 'Move <b>k</b>; the step is ε = 10<sup>−k</sup>. Blue: relative error of the centred difference. Purple: the forward difference. Both are compared with the backprop gradient ∂E/∂w₁ = −0.019476 of the tiny network.',
    say_tg: '<b>k</b>-a nagatthunga; step ε = 10<sup>−k</sup>. Blue: centred difference-oda relative error. Purple: forward difference. Rendum tiny network-oda backprop gradient ∂E/∂w₁ = −0.019476-oda compare aagum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ε = 1e-3 … 1e-8: trustworthy check', 'ε = 1e-3 … 1e-8: nambakkoodiya check')}</span><span class="z-mid">⚠ ${L2('ε = 1e-2 or 1e-9 … 1e-11: only roughly right', 'ε = 1e-2 illa 1e-9 … 1e-11: thoraayamaa mattum sari')}</span><span class="z-bad">❌ ${L2('ε ≥ 0.1 (truncation) or ε ≤ 1e-12 (round-off)', 'ε ≥ 0.1 (truncation) illa ε ≤ 1e-12 (round-off)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every step size (impact table)', 'Ovvoru step size-um (impact table)')}</div><div class="imp"></div>`;
      const g = TN.gw1, w = 0.5;
      const D = Array.from({ length: 17 }, (_, k) => { const e = Math.pow(10, -k), c = (tinyE(w + e) - tinyE(w - e)) / (2 * e), f = (tinyE(w + e) - tinyE(w)) / e;
        const rc = Math.abs(c - g) / (Math.abs(c) + Math.abs(g)), rf = Math.abs(f - g) / (Math.abs(f) + Math.abs(g)); return { k, e, c, f, rc, rf }; });
      const BANDS = [{ x1: -0.5, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 2.5, color: '#d97706', label: '⚠' }, { x1: 2.5, x2: 8.5, color: '#0f766e', label: '✅' }, { x1: 8.5, x2: 11.5, color: '#d97706', label: '⚠' }, { x1: 11.5, x2: 16.5, color: '#c9403a', label: '❌' }];
      const Y = r => Math.max(lg10(r), -14);
      const segs = D.slice(1).map((o, i) => ({ x1: D[i].k, y1: Y(D[i].rc), x2: o.k, y2: Y(o.rc), color: '#2e44b8', width: 2 })).concat(D.slice(1).map((o, i) => ({ x1: D[i].k, y1: Y(D[i].rf), x2: o.k, y2: Y(o.rf), color: '#6d4bc2', width: 2, dash: true })));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 16.5], y: [-14, 0.5], xlabel: 'k  (epsilon = 10^-k)', ylabel: 'log10(relative error)', bands: BANDS, segs, hlines: [{ y: -7, color: '#0f766e', label: '1e-7' }, { y: -4, color: '#c9403a', label: '1e-4' }] });
      let k = 5;
      const go = () => {
        const o = D[k], z = zoneK(k);
        pl.draw({ points: D.map(p => ({ x: p.k, y: Y(p.rc), r: p.k === k ? 8 : 3, color: p.k === k ? '#d97706' : '#2e44b8', label: p.k === k ? `rel ${o.rc.toExponential(1)}` : '' })) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ε = 1e-${k}: centred estimate ${o.c.toPrecision(8)} agrees with backprop (relative error ${o.rc.toExponential(1)} < 1e-7).`, `✅ ε = 1e-${k}: centred estimate ${o.c.toPrecision(8)} backprop-oda match aagudhu (relative error ${o.rc.toExponential(1)} < 1e-7).`)
          : k <= 2 ? L2(`${ZI[z]} ε = ${o.e}: too big. The chord is not the tangent (truncation error, relative ${o.rc.toExponential(1)}).`, `${ZI[z]} ε = ${o.e}: romba periyadhu. Chord tangent illa (truncation error, relative ${o.rc.toExponential(1)}).`)
          : L2(`${ZI[z]} ε = 1e-${k}: too small. E(w + ε) and E(w − ε) share almost all their digits, so round-off dominates (relative ${o.rc.toExponential(1)}).`, `${ZI[z]} ε = 1e-${k}: romba chinnadhu. E(w + ε), E(w − ε) kittatthatta ella digits-um same, so round-off dhaan adhigam (relative ${o.rc.toExponential(1)}).`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">≈ ${o.c.toPrecision(8)}</div>${tex(`E(0.5 + \\varepsilon) = ${tinyE(w + o.e).toPrecision(12)},\\quad E(0.5 - \\varepsilon) = ${tinyE(w - o.e).toPrecision(12)}`)}${tex(`\\text{centred} = \\frac{E(w+\\varepsilon) - E(w-\\varepsilon)}{2\\varepsilon} = ${o.c.toPrecision(8)},\\quad \\text{forward} = ${o.f.toPrecision(8)}`)}${tex(`\\text{backprop} = -\\delta_h x = ${g.toPrecision(8)},\\quad \\text{rel} = ${texExp(o.rc || 1e-17)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>ε</th><th>${L2('centred', 'centred')}</th><th>${L2('rel. error (centred)', 'rel. error (centred)')}</th><th>${L2('rel. error (forward)', 'rel. error (forward)')}</th><th>zone</th></tr>${D.map(r => `<tr class="${r.k === k ? 'cur' : ''}"><td>${r.k}</td><td>1e-${r.k}</td><td>${r.c.toPrecision(8)}</td><td>${r.rc.toExponential(1)}</td><td>${r.rf.toExponential(1)}</td><td>${ZI[zoneK(r.k)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k', min: 0, max: 16, step: 1, value: k, fmt: v => `${v}  (ε = 1e-${v})`, onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Sigmoid saturation and the output delta', tag: 'Delta',
    intro: { word: 'Saturation', plain: 'A sigmoid unit whose net input is far from 0 is "saturated": its output is stuck near 0 or 1 and its slope o(1 − o) is almost 0. The delta multiplies by that slope, so a saturated unit gets almost no correction — even when its output is completely wrong.',
      maths: `${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}, ${T(R`o(1-o) \le 0.25`)}. Cross-entropy instead gives ${T(R`o - t`)} with no slope factor.`,
      ml: 'This is why squared error + sigmoid outputs learn slowly from confident mistakes, and why classifiers use cross-entropy. In hidden layers the same factor causes the vanishing-gradient problem (Topic 47).',
      eg: 't = 1, net = −6: o = 0.0025, error 0.9975 but δ = 0.0025. With cross-entropy the delta would be 0.9975.',
      tg: { plain: 'Net input 0-la irundhu romba dooratthula irukura sigmoid unit "saturate" aagiduchu: output 0 illa 1 kitta maatikittu, slope o(1 − o) kittatthatta 0. Delta andha slope-aal multiply aagum, so saturate aana unit-ku kittatthatta correction kidaiyaadhu — adhoda output muzhusaa thappaa irundhaalum.',
        maths: `${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}, ${T(R`o(1-o) \le 0.25`)}. Cross-entropy-la ${T(R`o - t`)}, slope factor illa.`,
        ml: 'Adhaala dhaan squared error + sigmoid outputs confident thappugal-la irundhu mella learn pannum, classifiers cross-entropy use pannum. Hidden layers-la adhe factor vanishing-gradient problem-a kondu varum (Topic 47).',
        eg: 't = 1, net = −6: o = 0.0025, error 0.9975 aana δ = 0.0025. Cross-entropy-la delta 0.9975.' } },
    say: 'Move <b>net</b> (the net input of an output unit) and choose the target <b>t</b> (0 or 1). Red: the squared-error delta δ = (t − o)o(1 − o). Purple dashed: the slope o(1 − o). Green: |t − o|, the size of the mistake. Take the tour for the key cases.',
    say_tg: '<b>net</b> (output unit-oda net input) nagatthi target <b>t</b> (0 illa 1) choose pannunga. Red: squared-error delta δ = (t − o)o(1 − o). Purple dashed: slope o(1 − o). Green: |t − o|, thappu-oda alavu. Mukkiyamaana cases-ku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|net| ≤ 2: slope ≥ 0.105, the delta reflects the error', '|net| ≤ 2: slope ≥ 0.105, delta error-a kaattum')}</span><span class="z-mid">⚠ ${L2('2 < |net| ≤ 4: slope down to 0.0177', '2 < |net| ≤ 4: slope 0.0177 varaikkum')}</span><span class="z-bad">❌ ${L2('|net| > 4: saturated, delta ≈ 0 whatever the error', '|net| > 4: saturate, error enna irundhaalum delta ≈ 0')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Delta at different net inputs (impact table)', 'Vera vera net inputs-la delta (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: -8, x2: -4, color: '#c9403a', label: '❌' }, { x1: -4, x2: -2, color: '#d97706', label: '⚠' }, { x1: -2, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 4, color: '#d97706', label: '⚠' }, { x1: 4, x2: 8, color: '#c9403a', label: '❌' }];
      let z = -3, t = 1;
      const fns = tt => [{ f: v => sig(v) * (1 - sig(v)), color: '#6d4bc2', dash: true, label: 'o(1 − o)' }, { f: v => (tt - sig(v)) * sig(v) * (1 - sig(v)), color: '#c9403a', label: 'δ (squared error)' }, { f: v => Math.abs(tt - sig(v)), color: '#0f766e', width: 1.5, label: '|t − o|' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [-0.3, 1.05], xlabel: 'net', ylabel: 'value', bands: BANDS, fns: fns(t) });
      const go = () => {
        const o = sig(z), sl = o * (1 - o), d = (t - o) * sl, zn = zoneZ(z);
        pl.draw({ fns: fns(t), points: [{ x: z, y: d, color: '#c9403a', label: `δ = ${ex(d)}` }, { x: z, y: Math.abs(t - o), color: '#0f766e', label: `|t − o| = ${f3(Math.abs(t - o))}`, left: true }] });
        const wrong = Math.abs(t - o) > 0.5;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ net = ${nn(z)}: slope ${f4(sl)}. The delta ${ex(d)} is a fair measure of the mistake ${f3(t - o)}.`, `✅ net = ${nn(z)}: slope ${f4(sl)}. Delta ${ex(d)} thappu ${f3(t - o)}-a sariyaa kaattudhu.`)
          : zn === 'mid' ? L2(`⚠ net = ${nn(z)}: slope only ${f4(sl)}, so the delta (${ex(d)}) is much smaller than the mistake (${f3(t - o)}).`, `⚠ net = ${nn(z)}: slope ${f4(sl)} dhaan, so delta (${ex(d)}) thappu (${f3(t - o)})-a vida romba chinnadhu.`)
          : wrong ? L2(`❌ net = ${nn(z)}: the output ${f4(o)} is completely wrong (target ${t}) but saturated: δ = ${ex(d)}. It will take very many steps to recover. Cross-entropy would give ${f4(o - t)}.`, `❌ net = ${nn(z)}: output ${f4(o)} muzhusaa thappu (target ${t}) aana saturate: δ = ${ex(d)}. Sari aaga romba steps aagum. Cross-entropy ${f4(o - t)} kudukkum.`)
          : L2(`❌ net = ${nn(z)}: saturated, but the output ${f4(o)} is already right, so a tiny delta (${ex(d)}) is harmless here.`, `❌ net = ${nn(z)}: saturate, aana output ${f4(o)} already sari, so chinna delta (${ex(d)}) inga prachanai illa.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">δ = ${ex(d)}</div>${tex(`o = \\sigma(${nn(z)}) = ${f4(o)},\\quad o(1 - o) = ${f4(sl)}`)}${tex(`\\delta = (t - o)\\,o(1 - o) = (${t} - ${f4(o)})(${f4(sl)}) = ${ex(d)}`)}${tex(`\\text{cross-entropy: } o - t = ${f4(o - t)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>net</th><th>o</th><th>o(1 − o)</th><th>t − o</th><th>δ (${L2('squared error', 'squared error')})</th><th>o − t (${L2('cross-entropy', 'cross-entropy')})</th><th>zone</th></tr>${[-6, -4, -2, 0, 2, 4, 6].map(v => { const q = sig(v); return `<tr class="${Math.abs(v - z) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${f4(q)}</td><td>${f4(q * (1 - q))}</td><td>${f4(t - q)}</td><td>${ex((t - q) * q * (1 - q))}</td><td>${f4(q - t)}</td><td>${ZI[zoneZ(v)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'net', min: -8, max: 8, step: 0.1, value: z, onInput: v => { z = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('target t', 'target t'), min: 0, max: 1, step: 1, value: t, fmt: v => String(v), onInput: v => { t = v; go(); } });
      go();
      const at = (zz, tt, lab) => ({ fns: fns(tt), points: [{ x: zz, y: (tt - sig(zz)) * sig(zz) * (1 - sig(zz)), color: '#c9403a', label: lab }] });
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Middle.</b> net = 0, t = 1: o = 0.5, slope 0.25 (its maximum), δ = 0.5 × 0.25 = 0.125.', '<b>1 · Naduvula.</b> net = 0, t = 1: o = 0.5, slope 0.25 (maximum), δ = 0.5 × 0.25 = 0.125.'), tex: R`\delta = (1 - 0.5)(0.5)(0.5) = 0.125`, draw: at(0, 1, 'δ = 0.125') },
        { t: L2('<b>2 · Wrong but saturated.</b> net = −6, t = 1: the output is almost 0, the mistake is almost 1, yet δ is only 0.0025.', '<b>2 · Thappu aana saturate.</b> net = −6, t = 1: output kittatthatta 0, thappu kittatthatta 1, aana δ 0.0025 dhaan.'), tex: R`o = 0.0025,\ \delta = (0.9975)(0.0025)(0.9975) = 0.0025`, draw: at(-6, 1, 'δ = 0.0025') },
        { t: L2('<b>3 · The biggest push.</b> For t = 1 the delta (1 − o)²·o is largest at o = 1/3, i.e. net = −ln 2 ≈ −0.69: wrong enough to have a big error, not yet saturated.', '<b>3 · Periya push.</b> t = 1-ku delta (1 − o)²·o, o = 1/3-la, adhaavadhu net = −ln 2 ≈ −0.69-la romba periyadhu: periya error irukura alavu thappu, innum saturate aagala.'), tex: R`\frac{d}{do}\big[(1-o)^2 o\big] = (1-o)(1-3o) = 0 \Rightarrow o = \tfrac13,\ \delta_{\max} = \tfrac{4}{27} = 0.148`, draw: at(-0.693, 1, 'δ = 0.148') },
        { t: L2('<b>4 · Right and saturated.</b> net = +6, t = 1: o = 0.9975, δ ≈ 0.000006. Nothing to fix: correct.', '<b>4 · Sari, saturate.</b> net = +6, t = 1: o = 0.9975, δ ≈ 0.000006. Sari-aa irukku, fix panna onnum illa.'), tex: R`\delta = (0.0025)(0.9975)(0.0025) \approx 6\times 10^{-6}`, draw: at(6, 1, 'δ ≈ 0') },
      ], { title: L2('Four cases of the output delta', 'Output delta-oda naalu cases'), onEnd: go });
    } },

  { t: 'Solve it by hand: your 1-1-1 network', tag: 'Exam working',
    intro: { word: 'One backprop step, the exam way', plain: 'An exam question gives the input, the target, the weights and the learning rate of a small network. You do the forward pass, the error, the output delta, the hidden delta, the gradients, the new weights and the new error, in that order.',
      maths: `${T(R`h = \sigma(w_1x + b_1),\ o = \sigma(w_2h + b_2),\ \delta_o = (t - o)o(1 - o),\ \delta_h = h(1 - h)w_2\delta_o,\ \Delta w = \eta\,\delta\times\text{input}`)}`,
      ml: 'Exactly what <code>backprop()</code> in the examples computes, one line per step.',
      eg: 'x = 2, t = 1, w₁ = w₂ = 0.5, b₁ = b₂ = 0, η = 1: δ_o = 0.0991, δ_h = 0.00974, E: 0.0839 → 0.0693.',
      tg: { plain: 'Exam question oru chinna network-oda input, target, weights, learning rate kudukkum. Forward pass, error, output delta, hidden delta, gradients, pudhu weights, pudhu error — indha order-la pannanum.',
        maths: `${T(R`h = \sigma(w_1x + b_1),\ o = \sigma(w_2h + b_2),\ \delta_o = (t - o)o(1 - o),\ \delta_h = h(1 - h)w_2\delta_o,\ \Delta w = \eta\,\delta\times\text{input}`)}`,
        ml: 'Examples-la irukura <code>backprop()</code> sariyaa idha dhaan, oru step-ku oru line-aa kandupidikkum.',
        eg: 'x = 2, t = 1, w₁ = w₂ = 0.5, b₁ = b₂ = 0, η = 1: δ_o = 0.0991, δ_h = 0.00974, E: 0.0839 → 0.0693.' } },
    say: 'Type x, t, the four parameters and η. Every exam step appears below with your numbers, followed by a finite-difference check of ∂E/∂w₁.',
    say_tg: 'x, t, naalu parameters, η type pannunga. Ovvoru exam step-um unga numbers-oda keezha varum, appuram ∂E/∂w₁-ku finite-difference check.',
    widget(el){
      const F = [['x', 2], ['t', 1], ['w1', 0.5], ['b1', 0], ['w2', 0.5], ['b2', 0], ['eta', 1]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${k === 'eta' ? 'η (eta)' : k}<input type="number" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => parseFloat(el.querySelector(`[data-k="${k}"]`).value);
      const go = () => {
        const v = F.map(([k]) => g(k));
        if (!v.every(Number.isFinite)){ el.querySelector('.mlwork').innerHTML = `<p>${L2('Type a number in every box.', 'Ellaa box-layum oru number type pannunga.')}</p>`; return; }
        const [x, t, w1, b1, w2, b2, eta] = v, R = tiny(x, t, w1, b1, w2, b2, eta);
        const fd = (tinyE(w1 + 1e-5, x, t, b1, w2, b2) - tinyE(w1 - 1e-5, x, t, b1, w2, b2)) / 2e-5;
        const S = (head, body) => `<li><div class="mh-st">${head}</div><div class="mh-sm">${tex(body)}</div></li>`;
        let h = '<ol class="mh-steps">';
        h += S(L2('<b>Forward pass</b> — hidden unit:', '<b>Forward pass</b> — hidden unit:'), `net_h = ${nn(w1)}(${nn(x)}) + ${nn(b1)} = ${f4(R.n1)},\\quad h = \\sigma(${f4(R.n1)}) = ${f4(R.h)}`);
        h += S(L2('Output unit:', 'Output unit:'), `net_o = ${nn(w2)}(${f4(R.h)}) + ${nn(b2)} = ${f4(R.n2)},\\quad o = \\sigma(${f4(R.n2)}) = ${f4(R.o)}`);
        h += S(L2('<b>Error:</b>', '<b>Error:</b>'), `E = \\tfrac12(${nn(t)} - ${f4(R.o)})^2 = ${f5(R.E)}`);
        h += S(L2('<b>Output delta</b> (error × output slope):', '<b>Output delta</b> (error × output slope):'), `\\delta_o = (${nn(t)} - ${f4(R.o)})(${f4(R.o)})(1 - ${f4(R.o)}) = ${f5(R.dO)}`);
        h += S(L2('<b>Hidden delta</b> (hidden slope × weight × output delta):', '<b>Hidden delta</b> (hidden slope × weight × output delta):'), `\\delta_h = ${f4(R.h)}(1 - ${f4(R.h)})(${nn(w2)})(${f5(R.dO)}) = ${f5(R.dH)}`);
        h += S(L2('<b>Gradients</b> (−δ × input; input of a bias = 1):', '<b>Gradients</b> (−δ × input; bias input = 1):'), `\\frac{\\partial E}{\\partial w_2} = ${f5(R.gw2)},\\ \\frac{\\partial E}{\\partial b_2} = ${f5(R.gb2)},\\ \\frac{\\partial E}{\\partial w_1} = ${f5(R.gw1)},\\ \\frac{\\partial E}{\\partial b_1} = ${f5(R.gb1)}`);
        h += S(L2('<b>Updates</b> (w ← w + η δ × input):', '<b>Updates</b> (w ← w + η δ × input):'), `w_2 = ${f5(R.W2)},\\ b_2 = ${f5(R.B2)},\\ w_1 = ${f5(R.W1)},\\ b_1 = ${f5(R.B1)}`);
        h += S(L2('<b>New error</b> with the new weights:', 'Pudhu weights-oda <b>pudhu error</b>:'), `o' = ${f4(R.o2)},\\quad E' = ${f5(R.E2)}`);
        h += S(L2('<b>Gradient check</b> for w₁ (centred, ε = 1e-5):', 'w₁-ku <b>gradient check</b> (centred, ε = 1e-5):'), `\\frac{E(w_1 + \\varepsilon) - E(w_1 - \\varepsilon)}{2\\varepsilon} = ${f5(fd)}\\ \\text{vs backprop } ${f5(R.gw1)}`);
        h += '</ol>';
        const ok = R.E2 < R.E - 1e-12, same = Math.abs(R.E2 - R.E) <= 1e-12;
        h += `<div class="zverdict z-${ok ? 'ok' : same ? 'mid' : 'bad'}">${ok ? L2(`✅ The error fell from ${f5(R.E)} to ${f5(R.E2)}: the step went downhill.`, `✅ Error ${f5(R.E)}-la irundhu ${f5(R.E2)}-ku kuraindhadhu: step keezha pochu.`) : same ? L2('⚠ The error did not change: the output already equals the target, or η = 0.', '⚠ Error maaradhu: output already target-ku equal, illa η = 0.') : L2(`❌ The error rose from ${f5(R.E)} to ${f5(R.E2)}: η is too big for this network — try a smaller one.`, `❌ Error ${f5(R.E)}-la irundhu ${f5(R.E2)}-ku yerudhu: indha network-ku η romba periyadhu — chinnadha try pannunga.`)}</div><div class="mh-ans">δ_o = ${f5(R.dO)}, δ_h = ${f5(R.dH)}, E: ${f5(R.E)} → ${f5(R.E2)}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'One backprop step on the tiny network', kind: 'Data written in the code',
    say: 'The tiny 1-1-1 network of the slides is <b>written into the code</b>: x = 2, t = 1, w₁ = w₂ = 0.5, biases 0, η = 1. The program does the forward pass, the two deltas, the gradients and the updates, then checks that the error went down. Press <b>Trace step by step</b> and compare every value with the table on the worked-example slide.',
    say_tg: 'Slides-la paatha tiny 1-1-1 network <b>code-laye ezhudhirukku</b>: x = 2, t = 1, w₁ = w₂ = 0.5, biases 0, η = 1. Program forward pass, rendu deltas, gradients, updates panni, error kuraindhadha check pannum. <b>Trace step by step</b> press panni ovvoru value-vaiyum worked-example slide table-oda compare pannunga.',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x, t = 2.0, 1.0
w1, b1 = 0.5, 0.0
w2, b2 = 0.5, 0.0
eta = 1.0

h = sigmoid(w1 * x + b1)
o = sigmoid(w2 * h + b2)
E = 0.5 * (t - o) ** 2
print("forward:  h =", round(h, 4), " o =", round(o, 4), " E =", round(E, 5))

delta_o = (t - o) * o * (1 - o)
delta_h = h * (1 - h) * w2 * delta_o
print("backward: delta_o =", round(delta_o, 5), " delta_h =", round(delta_h, 5))
print("gradients: dE/dw2 =", round(-delta_o * h, 5), " dE/dw1 =", round(-delta_h * x, 5))

w2 = w2 + eta * delta_o * h
b2 = b2 + eta * delta_o
w1 = w1 + eta * delta_h * x
b1 = b1 + eta * delta_h
print("new weights:", round(w1, 5), round(b1, 5), round(w2, 5), round(b2, 5))
o_new = sigmoid(w2 * sigmoid(w1 * x + b1) + b2)
print("new E =", round(0.5 * (t - o_new) ** 2, 5))`,
    vars: [['h', 'output of the hidden unit', 'sigmoid(w1 * x + b1)', 'σ(1) = 0.7311'], ['o', 'output of the network', 'sigmoid(w2 * h + b2)', 'σ(0.3655) = 0.5904'], ['E', 'squared error ½(t − o)²', '0.5 * (t - o) ** 2', '0.0839'], ['delta_o', 'output delta', '(t − o)·o·(1 − o)', '0.0991'], ['delta_h', 'hidden delta', 'h(1 − h)·w2·delta_o', '0.00974'], ['w1, b1, w2, b2', 'parameters after one step', 'w + eta × delta × input', '0.5195, 0.0097, 0.5724, 0.0991']],
    vars_tg: [['hidden unit-oda output', 'sigmoid(w1 * x + b1)'], ['network-oda output', 'sigmoid(w2 * h + b2)'], ['squared error ½(t − o)²', '0.5 * (t - o) ** 2'], ['output delta', '(t − o)·o·(1 − o)'], ['hidden delta', 'h(1 − h)·w2·delta_o'], ['oru step-ku appuram parameters', 'w + eta × delta × input']],
    help: { problem: 'For the 1-1-1 sigmoid network with x = 2, t = 1, w₁ = w₂ = 0.5, b₁ = b₂ = 0 and η = 1, perform one backpropagation step.',
      formulas: [[R`\delta_o = (t - o)o(1 - o),\quad \delta_h = h(1 - h)\,w_2\,\delta_o,\quad \Delta w = \eta\,\delta\times\text{input}`, L2s('the deltas and the update rule', 'deltas, update rule')]],
      steps: [['Forward.', R`h = \sigma(1) = 0.7311,\ o = \sigma(0.3655) = 0.5904,\ E = 0.0839`], ['Output delta.', R`\delta_o = 0.4096 \times 0.5904 \times 0.4096 = 0.0991`], ['Hidden delta.', R`\delta_h = 0.1966 \times 0.5 \times 0.0991 = 0.00974`], ['Updates.', R`w_2 = 0.5724,\ b_2 = 0.0991,\ w_1 = 0.5195,\ b_1 = 0.0097`], ['New error.', R`E' = 0.0693`]],
      answer: 'δ_o = 0.09906, δ_h = 0.00974; the error falls from 0.08389 to 0.06925.',
      tg: { problem: 'x = 2, t = 1, w₁ = w₂ = 0.5, b₁ = b₂ = 0, η = 1 irukura 1-1-1 sigmoid network-ku oru backpropagation step pannunga.',
        steps: ['Forward.', 'Output delta.', 'Hidden delta.', 'Updates.', 'Pudhu error.'], answer: 'δ_o = 0.09906, δ_h = 0.00974; error 0.08389-la irundhu 0.06925-ku kuraiyudhu.' } } },

  { t: 'Your numbers: several backprop steps', kind: 'Data typed by the user',
    say: 'You <b>type</b> the input x, the target t, the learning rate and the number of steps. The program starts from w₁ = w₂ = 0.5 and biases 0 and repeats the backprop step, printing the output, the error and both deltas each time. Try 2, 1, 1, 5 first; then a bigger η (5) or a target of 0.',
    say_tg: 'Input x, target t, learning rate, steps ennikkai <b>type</b> pannunga. Program w₁ = w₂ = 0.5, biases 0-la start panni backprop step-a repeat pannum; ovvoru thadavaiyum output, error, rendu deltas print pannum. Modhalla 2, 1, 1, 5 try pannunga; appuram periya η (5) illa target 0.',
    input: '2\n1\n1\n5',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x = float(input("input x = "))
t = float(input("target t = "))
eta = float(input("learning rate = "))
steps = int(input("steps = "))
w1, b1, w2, b2 = 0.5, 0.0, 0.5, 0.0

for step in range(1, steps + 1):
    h = sigmoid(w1 * x + b1)
    o = sigmoid(w2 * h + b2)
    E = 0.5 * (t - o) ** 2
    d_o = (t - o) * o * (1 - o)
    d_h = h * (1 - h) * w2 * d_o
    w2 = w2 + eta * d_o * h
    b2 = b2 + eta * d_o
    w1 = w1 + eta * d_h * x
    b1 = b1 + eta * d_h
    print(f"step {step}: o = {o:.4f}  E = {E:.5f}  d_o = {d_o:.5f}  d_h = {d_h:.5f}")
print(f"final weights: w1 = {w1:.4f}, b1 = {b1:.4f}, w2 = {w2:.4f}, b2 = {b2:.4f}")`,
    vars: [['x, t', 'the input and the target you typed', 'input()', '2, 1'], ['eta', 'learning rate', 'input()', '1'], ['o', 'output at the start of the step', 'forward pass', '0.5904 → 0.7109'], ['E', 'error at the start of the step', '½(t − o)²', '0.08389 → 0.04178'], ['d_o, d_h', 'output and hidden deltas', 'the two delta formulas', '0.09906, 0.00974 in step 1'], ['w1, b1, w2, b2', 'parameters being learned', 'w + eta × delta × input', 'all grow while o < t']],
    vars_tg: [['type panna input, target', 'input()'], ['learning rate', 'input()'], ['step start-la output', 'forward pass'], ['step start-la error', '½(t − o)²'], ['output, hidden deltas', 'rendu delta formulas'], ['learn aagura parameters', 'w + eta × delta × input']],
    help: { problem: 'Train the 1-1-1 network on (x, t) = (2, 1) for five steps with η = 1 and watch the error fall.',
      formulas: [[R`\delta_o = (t - o)o(1 - o),\ \ \delta_h = h(1 - h)w_2\delta_o`, L2s('the two deltas', 'rendu deltas')]],
      steps: [['Step 1.', R`o = 0.5904,\ E = 0.08389`], ['Step 2.', R`o = 0.6278,\ E = 0.06925`], ['Step 3.', R`o = 0.6600,\ E = 0.05779`], ['Step 5.', R`o = 0.7109,\ E = 0.04178`], ['The deltas shrink as o approaches t.', R`\delta_o: 0.09906 \to 0.05941`]],
      answer: 'Five steps take the output from 0.5904 to 0.7109 and halve the error (0.0839 → 0.0418).',
      tg: { problem: '(x, t) = (2, 1)-la 1-1-1 network-a η = 1-oda anju steps train panni error kuraiyuradha paarunga.',
        steps: ['Step 1.', 'Step 2.', 'Step 3.', 'Step 5.', 'o t-ku kitta vara vara deltas chinnadhaagum.'], answer: 'Anju steps output-a 0.5904-la irundhu 0.7109-ku konduvandhu error-a paadhi aakkum (0.0839 → 0.0418).' } } },

  { t: 'numpy backprop that mirrors the δ formulas, with a gradient check', kind: 'Library: numpy',
    say: 'The 2-2-2 network of the slides in <b>numpy</b>. <code>backprop</code> is the derivation line by line: <code>delta_k</code>, <code>delta_j = h * (1 - h) * (W2.T @ delta_k)</code>, gradients as outer products. Then every one of the 12 parameters is nudged by ±1e-5 and the centred finite difference is compared with backprop: the <b>max difference</b> must be tiny.',
    say_tg: 'Slides-la paatha 2-2-2 network <b>numpy</b>-la. <code>backprop</code> = derivation line by line: <code>delta_k</code>, <code>delta_j = h * (1 - h) * (W2.T @ delta_k)</code>, gradients outer products-aa. Appuram 12 parameters-ayum ±1e-5 nagatthi centred finite difference-a backprop-oda compare pannum: <b>max difference</b> romba chinnadha irukkanum.',
    code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, W1, b1, W2, b2):
    h = sigmoid(W1 @ x + b1)
    o = sigmoid(W2 @ h + b2)
    return h, o

def error(x, t, W1, b1, W2, b2):
    h, o = forward(x, W1, b1, W2, b2)
    return 0.5 * np.sum((t - o) ** 2)

def backprop(x, t, W1, b1, W2, b2):
    h, o = forward(x, W1, b1, W2, b2)
    delta_k = (t - o) * o * (1 - o)
    delta_j = h * (1 - h) * (W2.T @ delta_k)
    gW2 = -np.outer(delta_k, h)
    gb2 = -delta_k
    gW1 = -np.outer(delta_j, x)
    gb1 = -delta_j
    return gW1, gb1, gW2, gb2

x = np.array([1.0, 0.5])
t = np.array([1.0, 0.0])
W1 = np.array([[0.2, 0.4], [-0.3, 0.1]])
b1 = np.array([0.1, 0.2])
W2 = np.array([[0.5, -0.4], [0.3, 0.6]])
b2 = np.array([0.1, -0.1])

params = [W1, b1, W2, b2]
grads = backprop(x, t, *params)
print("E =", round(error(x, t, *params), 5))
print("dE/dW2 =", np.round(grads[2], 5).tolist())
print("dE/dW1 =", np.round(grads[0], 5).tolist())

eps = 1e-5
worst = 0.0
for P, G in zip(params, grads):
    for idx in np.ndindex(P.shape):
        old = P[idx]
        P[idx] = old + eps
        Ep = error(x, t, *params)
        P[idx] = old - eps
        Em = error(x, t, *params)
        P[idx] = old
        num = (Ep - Em) / (2 * eps)
        worst = max(worst, abs(num - G[idx]))
print(f"gradient check: max difference = {worst:.2e}")
print("PASS" if worst < 1e-7 else "FAIL")`,
    vars: [['h, o', 'hidden and output vectors', 'forward()', '(0.62246, 0.48750), (0.55385, 0.59369)'], ['delta_k', 'output deltas', '(t − o)·o·(1 − o) element-wise', '(0.11024, −0.14321)'], ['delta_j', 'hidden deltas', 'h(1 − h)·(W2.T @ delta_k)', '(0.00286, −0.03249)'], ['gW1, gW2', 'gradient matrices ∂E/∂W', '−np.outer(delta, input)', 'same shapes as W1, W2'], ['eps', 'finite-difference step', 'chosen 1e-5', 'ε'], ['worst', 'largest |numeric − backprop| over all 12 parameters', 'loop with np.ndindex', 'about 1e-12']],
    vars_tg: [['hidden, output vectors', 'forward()'], ['output deltas', '(t − o)·o·(1 − o) element-wise'], ['hidden deltas', 'h(1 − h)·(W2.T @ delta_k)'], ['gradient matrices ∂E/∂W', '−np.outer(delta, input)'], ['finite-difference step', '1e-5 choose pannadhu'], ['12 parameters mela periya |numeric − backprop|', 'np.ndindex loop']],
    help: { problem: 'Compute all gradients of the 2-2-2 network by backpropagation and verify them with centred finite differences.',
      formulas: [[R`\frac{\partial E}{\partial w} \approx \frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`, L2s('centred difference used for the check', 'check-ku use aagura centred difference')]],
      steps: [['Forward and error.', R`E = 0.27576`], ['Output-layer gradients.', R`\partial E/\partial W_2 = \begin{pmatrix}-0.06862 & -0.05374\\ 0.08914 & 0.06982\end{pmatrix}`], ['Hidden-layer gradients.', R`\partial E/\partial W_1 = \begin{pmatrix}-0.00286 & -0.00143\\ 0.03249 & 0.01624\end{pmatrix}`], ['Numeric check, 24 extra forward passes.', R`\max|\text{num} - \text{bp}| \approx 4\times 10^{-12}`]],
      answer: 'Backprop and finite differences agree to about 12 decimal places: the δ formulas are implemented correctly.',
      tg: { problem: '2-2-2 network-oda ella gradients-um backpropagation-aal kandupidichu centred finite differences-aal verify pannunga.',
        steps: ['Forward, error.', 'Output-layer gradients.', 'Hidden-layer gradients.', 'Numeric check, 24 extra forward passes.'], answer: 'Backprop-um finite differences-um kittatthatta 12 decimal places varaikkum match: δ formulas sariyaa implement aagirukku.' } } },

  { t: 'Train a network on XOR and plot the loss curve', kind: 'Library: numpy + matplotlib',
    say: 'XOR cannot be learned by a single unit (Topic 40) but a 2-3-1 sigmoid network can. Each epoch the program adds up <code>delta × input</code> from <code>backprop</code> over the 4 patterns and takes one batch step. Press <b>Run</b> (2000 epochs is too long for the tracer); the loss curve shows the long flat start and then the sudden drop.',
    say_tg: 'XOR-a oru single unit learn panna mudiyaadhu (Topic 40), aana 2-3-1 sigmoid network mudiyum. Ovvoru epoch-layum program 4 patterns mela <code>backprop</code>-la irundhu <code>delta × input</code>-a add panni oru batch step edukkum. <b>Run</b> press pannunga (2000 epochs tracer-ku romba neelam); loss curve neelamaana flat start-um appuram thideer drop-um kaattum.',
    code: `import numpy as np
import matplotlib.pyplot as plt

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def backprop(x, t, W1, b1, W2, b2):
    h = sigmoid(W1 @ x + b1)
    o = sigmoid(W2 @ h + b2)
    delta_k = (t - o) * o * (1 - o)
    delta_j = h * (1 - h) * (W2.T @ delta_k)
    E = 0.5 * np.sum((t - o) ** 2)
    return np.outer(delta_j, x), delta_j, np.outer(delta_k, h), delta_k, E

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
T = np.array([[0], [1], [1], [0]], dtype=float)

rng = np.random.default_rng(0)
W1 = rng.normal(0, 1, (3, 2))
b1 = np.zeros(3)
W2 = rng.normal(0, 1, (1, 3))
b2 = np.zeros(1)
eta = 1.0
losses = []

for epoch in range(2000):
    total = 0.0
    sW1, sb1 = np.zeros_like(W1), np.zeros_like(b1)
    sW2, sb2 = np.zeros_like(W2), np.zeros_like(b2)
    for x, t in zip(X, T):
        a, b, c, d, E = backprop(x, t, W1, b1, W2, b2)
        sW1 += a
        sb1 += b
        sW2 += c
        sb2 += d
        total += E
    W1 += eta * sW1
    b1 += eta * sb1
    W2 += eta * sW2
    b2 += eta * sb2
    losses.append(total)
    if epoch in (0, 99, 499, 999, 1999):
        print(f"epoch {epoch + 1:4d}: E = {total:.5f}")

for x, t in zip(X, T):
    o = sigmoid(W2 @ sigmoid(W1 @ x + b1) + b2)[0]
    print(x.astype(int), "target", int(t[0]), "output", round(float(o), 3))

plt.plot(losses)
plt.xlabel("epoch")
plt.ylabel("E (sum over the 4 patterns)")
plt.title("Backpropagation learning XOR")
plt.grid(True)
plt.show()`,
    vars: [['X, T', 'the four XOR patterns and targets', 'written in the code', '(0,0)→0, (0,1)→1, (1,0)→1, (1,1)→0'], ['W1, W2', 'weights, random start (seed 0)', 'rng.normal(0, 1, …)', '3 × 2 and 1 × 3'], ['delta_k, delta_j', 'output and hidden deltas of one pattern', 'the δ formulas', 'inside backprop()'], ['sW1 …', 'sum of delta × input over the 4 patterns', '+= in the pattern loop', '= −∂E/∂W'], ['total', 'error of the epoch, summed over patterns', 'adds E of each pattern', '0.58620 → 0.00167'], ['losses', 'one total per epoch, for the plot', 'append', '2000 values']],
    vars_tg: [['naalu XOR patterns, targets', 'code-la ezhudhirukku'], ['weights, random start (seed 0)', 'rng.normal(0, 1, …)'], ['oru pattern-oda output, hidden deltas', 'δ formulas'], ['4 patterns mela delta × input sum', 'pattern loop-la +='], ['epoch error, patterns mela sum', 'ovvoru pattern E-yum add'], ['plot-ku epoch-ku oru total', 'append']],
    help: { problem: 'Train a 2-3-1 sigmoid network on XOR with batch backpropagation (η = 1) and plot the error.',
      formulas: [[R`E = \tfrac12\sum_{d}\sum_k (t_{kd} - o_{kd})^2,\quad \Delta w = \eta\sum_d \delta_d\,x_d`, L2s('batch error and batch update', 'batch error, batch update')]],
      steps: [['Epoch 1.', R`E = 0.58620`], ['Epoch 100: almost no progress (a plateau).', R`E = 0.49865`], ['Epoch 500: the hidden units have found useful features.', R`E = 0.03125`], ['Epoch 2000.', R`E = 0.00167`], ['Outputs.', R`0.015,\ 0.971,\ 0.970,\ 0.038 \approx 0, 1, 1, 0`]],
      answer: 'The network learns XOR: outputs 0.015, 0.971, 0.970, 0.038 for targets 0, 1, 1, 0.',
      tg: { problem: '2-3-1 sigmoid network-a XOR-la batch backpropagation (η = 1)-oda train panni error-a plot pannunga.',
        steps: ['Epoch 1.', 'Epoch 100: kittatthatta progress illa (plateau).', 'Epoch 500: hidden units useful features kandupidichuduchu.', 'Epoch 2000.', 'Outputs.'], answer: 'Network XOR-a learn pannudhu: targets 0, 1, 1, 0-ku outputs 0.015, 0.971, 0.970, 0.038.' } } },

  { t: 'Real world: grading mangoes with softmax + cross-entropy', kind: 'Library: numpy',
    say: 'A fruit trader in Salem grades mangoes as raw, half-ripe or ripe from two scores: firmness and colour (both 0–1). A 2-4-3 network with a <b>softmax</b> output is trained with <b>cross-entropy</b>, so the output delta is just <code>o - t</code>. The program first checks that formula against finite differences, then trains and grades a new mango. Press <b>Run</b>.',
    say_tg: 'Salem-la oru pazha vyaabaari mangoes-a rendu scores vechu raw, half-ripe, ripe-nu grade pannuraar: firmness, colour (rendum 0–1). <b>Softmax</b> output irukura 2-4-3 network <b>cross-entropy</b>-oda train aagudhu, so output delta just <code>o - t</code>. Program modhalla andha formula-va finite differences-oda check panni, appuram train panni oru pudhu mango-va grade pannum. <b>Run</b> press pannunga.',
    code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

X = np.array([[0.9, 0.1], [0.8, 0.2], [0.95, 0.15], [0.85, 0.05],
              [0.5, 0.5], [0.6, 0.45], [0.45, 0.55], [0.55, 0.4],
              [0.2, 0.9], [0.1, 0.85], [0.25, 0.95], [0.15, 0.8]])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2])
names = ["raw", "half-ripe", "ripe"]
T = np.eye(3)[y]

rng = np.random.default_rng(1)
W1, b1 = rng.normal(0, 1, (4, 2)), np.zeros(4)
W2, b2 = rng.normal(0, 1, (3, 4)), np.zeros(3)

def forward(x):
    h = sigmoid(W1 @ x + b1)
    z = W2 @ h + b2
    return h, z, softmax(z)

h, z, o = forward(X[0])
E = lambda zz: -np.sum(T[0] * np.log(softmax(zz)))
num = np.array([(E(z + 1e-5 * e) - E(z - 1e-5 * e)) / 2e-5 for e in np.eye(3)])
print("o - t        =", np.round(o - T[0], 5))
print("numeric dE/dz=", np.round(num, 5))

eta = 0.5
for epoch in range(1500):
    loss = 0.0
    for x, t in zip(X, T):
        h, z, o = forward(x)
        loss -= np.sum(t * np.log(o))
        d_out = o - t
        d_hid = (W2.T @ d_out) * h * (1 - h)
        W2 -= eta * np.outer(d_out, h)
        b2 -= eta * d_out
        W1 -= eta * np.outer(d_hid, x)
        b1 -= eta * d_hid
    if epoch in (0, 499, 1499):
        print(f"epoch {epoch + 1:4d}: cross-entropy = {loss:.4f}")

pred = [int(np.argmax(forward(x)[2])) for x in X]
print("accuracy =", np.mean(np.array(pred) == y))
new = np.array([0.4, 0.6])
p = forward(new)[2]
print("new mango", new.tolist(), "->", names[int(np.argmax(p))], np.round(p, 3).tolist())`,
    vars: [['X, y', '12 mangoes: (firmness, colour) and grade 0/1/2', 'written in the code', '4 of each grade'], ['T', 'one-hot targets', 'np.eye(3)[y]', 'raw → (1, 0, 0)'], ['o', 'softmax probabilities', 'softmax(W2 @ h + b2)', 'add up to 1'], ['d_out', 'output delta (matrix sign)', 'o − t', '(−0.34871, 0.18791, 0.16081) for mango 1 at the start'], ['d_hid', 'hidden deltas', '(W2.T @ d_out) * h * (1 − h)', 'same rule as before'], ['loss', 'cross-entropy summed over the 12 mangoes', '−Σ t log o', '11.1150 → 0.0068']],
    vars_tg: [['12 mangoes: (firmness, colour), grade 0/1/2', 'code-la ezhudhirukku'], ['one-hot targets', 'np.eye(3)[y]'], ['softmax probabilities', 'softmax(W2 @ h + b2)'], ['output delta (matrix sign)', 'o − t'], ['hidden deltas', '(W2.T @ d_out) * h * (1 − h)'], ['12 mangoes mela cross-entropy sum', '−Σ t log o']],
    help: { problem: 'Train a softmax classifier with one sigmoid hidden layer on 12 graded mangoes using the output delta o − t, after checking that delta numerically.',
      formulas: [[R`o = \text{softmax}(z),\quad E = -\sum_k t_k\ln o_k,\quad \frac{\partial E}{\partial z} = o - t`, L2s('softmax, cross-entropy and its delta', 'softmax, cross-entropy, adhoda delta')]],
      steps: [['Check on mango 1 at the start.', R`o - t = (-0.34871,\ 0.18791,\ 0.16081) = \text{numeric } \partial E/\partial z`], ['Epoch 1 cross-entropy.', R`11.1150`], ['Epoch 1500.', R`0.0068`], ['Accuracy on the 12 mangoes.', R`12/12 = 1.0`], ['New mango (0.4, 0.6).', R`P = (0.000,\ 0.985,\ 0.015) \Rightarrow \text{half-ripe}`]],
      answer: 'The delta o − t matches the finite-difference slope; the trained network grades all 12 mangoes correctly and calls (0.4, 0.6) half-ripe.',
      tg: { problem: 'o − t delta-va numeric-aa check panni, appuram 12 grade panna mangoes-la oru sigmoid hidden layer-oda softmax classifier-a train pannunga.',
        steps: ['Start-la mango 1-la check.', 'Epoch 1 cross-entropy.', 'Epoch 1500.', '12 mangoes-la accuracy.', 'Pudhu mango (0.4, 0.6).'], answer: 'o − t delta finite-difference slope-oda match; train aana network 12 mangoes-ayum sariyaa grade panni (0.4, 0.6)-a half-ripe nu sollum.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `o = 0.8
print(round(o * (1 - o), 2))`, opts: ['0.16', '0.8', '0.2'], ans: '0.16',
    why: 'The sigmoid slope from the output: o(1 − o) = 0.8 × 0.2 = 0.16.',
    why_tg: 'Output-la irundhu sigmoid slope: o(1 − o) = 0.8 × 0.2 = 0.16.' },
  { lv: 'b', code: `t, o = 1, 0.5
delta = (t - o) * o * (1 - o)
print(delta)`, opts: ['0.125', '0.5', '0.25'], ans: '0.125',
    why: 'Output delta = (1 − 0.5) × 0.5 × 0.5 = 0.5 × 0.25 = 0.125.',
    why_tg: 'Output delta = (1 − 0.5) × 0.5 × 0.5 = 0.5 × 0.25 = 0.125.' },
  { lv: 'b', code: `w, eta, delta, x = 0.5, 1.0, 0.1, 2.0
w = w + eta * delta * x
print(w)`, opts: ['0.7', '0.3', '0.6'], ans: '0.7',
    why: 'Δw = η δ x = 1.0 × 0.1 × 2.0 = 0.2, so w = 0.5 + 0.2 = 0.7. A positive delta increases the weight.',
    why_tg: 'Δw = η δ x = 1.0 × 0.1 × 2.0 = 0.2, so w = 0.5 + 0.2 = 0.7. Positive delta weight-a yetthum.' },
  { lv: 'a', code: `import numpy as np
W2 = np.array([[1.0, 2.0], [3.0, 4.0]])
d_k = np.array([0.1, 0.2])
print(W2.T @ d_k)`, opts: ['[0.7 1. ]', '[0.5 1.1]', '[0.3 0.7]'], ans: '[0.7 1. ]',
    why: 'W2.T @ d sums down each column: column 1 = 1(0.1) + 3(0.2) = 0.7, column 2 = 2(0.1) + 4(0.2) = 1.0. numpy prints 1.0 as "1." with padding. (W2 @ d would give [0.5 1.1].)',
    why_tg: 'W2.T @ d ovvoru column-ayum keezha add pannum: column 1 = 1(0.1) + 3(0.2) = 0.7, column 2 = 2(0.1) + 4(0.2) = 1.0. numpy 1.0-a "1." nu padding-oda print pannum. (W2 @ d [0.5 1.1] kudukkum.)' },
  { lv: 'a', code: `import numpy as np
delta = np.zeros(3)
a_prev = np.zeros(4)
print(np.outer(delta, a_prev).shape)`, opts: ['(3, 4)', '(4, 3)', '(3,)'], ans: '(3, 4)',
    why: 'The gradient δ aᵀ of a layer with 3 units fed by 4 units is a 3 × 4 matrix, the same shape as its weight matrix.',
    why_tg: '4 units feed panra 3 units layer-oda gradient δ aᵀ oru 3 × 4 matrix, adhoda weight matrix-oda adhe shape.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `An output sigmoid unit has target ${T('t = 1')} and output ${T('o = 0.6')}. Find its delta ${T(R`\delta = (t - o)\,o(1 - o)`)}.`, ans: 0.096, tol: 0.0005, unit: '', hint: '(1 − 0.6) × 0.6 × 0.4.',
    trap: v => Math.abs(v - 0.4) < 0.001 ? 'That is only t − o. Multiply by the sigmoid slope o(1 − o) = 0.24.' : '',
    steps: [['Error.', R`t - o = 0.4`], ['Slope.', R`o(1 - o) = 0.6 \times 0.4 = 0.24`], ['Delta.', R`0.4 \times 0.24 = 0.096`]], answer: 'δ = 0.096',
    tg: { q: `Oru output sigmoid unit-ku target ${T('t = 1')}, output ${T('o = 0.6')}. Adhoda delta ${T(R`\delta = (t - o)\,o(1 - o)`)} kandupidinga.`, hint: '(1 − 0.6) × 0.6 × 0.4.', steps: ['Error.', 'Slope.', 'Delta.'], answer: 'δ = 0.096', trap: 'Adhu t − o mattum. Sigmoid slope o(1 − o) = 0.24-aal multiply pannunga.' } },
  { lv: 'b', q: `An output unit has ${T(R`\delta_k = 0.096`)} and the hidden unit feeding it has ${T('h_j = 0.5')}. Find the gradient ${T(R`\partial E/\partial w_{kj}`)}.`, ans: -0.048, tol: 0.0005, unit: '', hint: '∂E/∂w = −δ × input.',
    trap: v => Math.abs(v - 0.048) < 0.001 ? 'Check the sign: the gradient is −δ h. +δ h is the direction of the update (Δw / η).' : '',
    steps: [['Rule.', R`\frac{\partial E}{\partial w_{kj}} = -\delta_k h_j`], ['Numbers.', R`-0.096 \times 0.5 = -0.048`]], answer: '∂E/∂w = −0.048',
    tg: { q: `Oru output unit-ku ${T(R`\delta_k = 0.096`)}, adhukku feed panra hidden unit ${T('h_j = 0.5')}. Gradient ${T(R`\partial E/\partial w_{kj}`)} kandupidinga.`, hint: '∂E/∂w = −δ × input.', steps: ['Rule.', 'Numbers.'], answer: '∂E/∂w = −0.048', trap: 'Sign check pannunga: gradient = −δ h. +δ h update direction (Δw / η).' } },
  { lv: 'a', q: `A hidden unit has ${T('h_j = 0.6')}. It feeds two outputs through weights ${T('w_{1j} = 0.5')} and ${T('w_{2j} = -0.4')}, whose deltas are ${T(R`\delta_1 = 0.1`)} and ${T(R`\delta_2 = 0.05`)}. Find ${T(R`\delta_j`)}.`, ans: 0.0072, tol: 0.00005, unit: '', hint: 'Back-sum 0.5(0.1) + (−0.4)(0.05), then × 0.6 × 0.4.',
    trap: v => Math.abs(v - 0.03) < 0.0005 ? 'That is only the back-sum. Multiply by the hidden slope h(1 − h) = 0.24.' : Math.abs(v - 0.0168) < 0.0005 ? 'The second weight is negative: 0.05 − 0.02 = 0.03, not 0.07.' : '',
    steps: [['Back-sum.', R`\sum_k w_{kj}\delta_k = 0.05 - 0.02 = 0.03`], ['Hidden slope.', R`h(1 - h) = 0.6 \times 0.4 = 0.24`], ['Delta.', R`0.24 \times 0.03 = 0.0072`]], answer: 'δ_j = 0.0072',
    tg: { q: `Oru hidden unit-ku ${T('h_j = 0.6')}. Adhu ${T('w_{1j} = 0.5')}, ${T('w_{2j} = -0.4')} weights vazhiya rendu outputs-ku feed pannudhu; avanga deltas ${T(R`\delta_1 = 0.1`)}, ${T(R`\delta_2 = 0.05`)}. ${T(R`\delta_j`)} kandupidinga.`, hint: 'Back-sum 0.5(0.1) + (−0.4)(0.05), appuram × 0.6 × 0.4.', steps: ['Back-sum.', 'Hidden slope.', 'Delta.'], answer: 'δ_j = 0.0072', trap: 'Adhu back-sum mattum. Hidden slope h(1 − h) = 0.24-aal multiply pannunga.' } },
  { lv: 'a', q: `With the hidden delta ${T(R`\delta_j = 0.0072`)}, input ${T('x_i = 1')}, old weight ${T('w_{ji} = 0.3')} and ${T(R`\eta = 0.5`)}, find the new weight.`, ans: 0.3036, tol: 0.00005, unit: '', hint: 'w + η δ x.',
    trap: v => Math.abs(v - 0.2964) < 0.0001 ? 'Mitchell\'s delta already contains the minus sign of the gradient, so the update is w + η δ x.' : '',
    steps: [['Change.', R`\Delta w = 0.5 \times 0.0072 \times 1 = 0.0036`], ['New weight.', R`0.3 + 0.0036 = 0.3036`]], answer: 'w = 0.3036',
    tg: { q: `Hidden delta ${T(R`\delta_j = 0.0072`)}, input ${T('x_i = 1')}, pazhaya weight ${T('w_{ji} = 0.3')}, ${T(R`\eta = 0.5`)}-ku pudhu weight kandupidinga.`, hint: 'w + η δ x.', steps: ['Maatram.', 'Pudhu weight.'], answer: 'w = 0.3036', trap: 'Mitchell delta-la gradient-oda minus sign already irukku, so update w + η δ x.' } },
  { lv: 'a', q: `Gradient check on the tiny network: ${T(R`E(0.501) = 0.08387552`)} and ${T(R`E(0.499) = 0.08391447`)}. Find the centred finite-difference estimate of ${T(R`\partial E/\partial w_1`)} (ε = 0.001).`, ans: -0.019475, tol: 0.00001, unit: '', hint: '(E(w + ε) − E(w − ε)) / (2ε).',
    trap: v => Math.abs(v + 0.03895) < 0.0001 ? 'Divide by 2ε = 0.002, not by ε.' : Math.abs(v - 0.019475) < 0.00001 ? 'Order: E(w + ε) minus E(w − ε). The error goes down as w₁ grows, so the slope is negative.' : '',
    steps: [['Difference.', R`0.08387552 - 0.08391447 = -0.00003895`], ['Divide by 2ε.', R`-0.00003895 / 0.002 = -0.019475`], ['Compare with backprop.', R`-\delta_h x = -0.019476\ \checkmark`]], answer: '≈ −0.019475',
    tg: { q: `Tiny network-la gradient check: ${T(R`E(0.501) = 0.08387552`)}, ${T(R`E(0.499) = 0.08391447`)}. ${T(R`\partial E/\partial w_1`)}-oda centred finite-difference estimate kandupidinga (ε = 0.001).`, hint: '(E(w + ε) − E(w − ε)) / (2ε).', steps: ['Difference.', '2ε-aal divide.', 'Backprop-oda compare.'], answer: '≈ −0.019475', trap: 'ε illa, 2ε = 0.002-aal divide pannunga.' } },
  { lv: 'a', q: `A softmax output layer gets scores ${T('z = (2, 1, 0)')} and the true class is the first one. With cross-entropy loss, find the delta of the first output, ${T(R`\partial E/\partial z_1 = o_1 - t_1`)}.`, ans: -0.3348, tol: 0.0005, unit: '', hint: 'o₁ = e² / (e² + e + 1) = 7.389 / 11.107.',
    trap: v => Math.abs(v - 0.6652) < 0.001 ? 'That is o₁. Subtract the target t₁ = 1.' : '',
    steps: [['Exponentials.', R`e^2 = 7.3891,\ e = 2.7183,\ e^0 = 1`], ['Softmax.', R`o_1 = 7.3891 / 11.1073 = 0.6652`], ['Delta.', R`0.6652 - 1 = -0.3348`]], answer: '∂E/∂z₁ = −0.3348',
    tg: { q: `Oru softmax output layer-ku scores ${T('z = (2, 1, 0)')}, sariyaana class first onnu. Cross-entropy loss-oda first output-oda delta ${T(R`\partial E/\partial z_1 = o_1 - t_1`)} kandupidinga.`, hint: 'o₁ = e² / (e² + e + 1) = 7.389 / 11.107.', steps: ['Exponentials.', 'Softmax.', 'Delta.'], answer: '∂E/∂z₁ = −0.3348', trap: 'Adhu o₁. Target t₁ = 1-a kazhinga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Output layer of the tiny network', q: 'x = 2, t = 1, w₁ = w₂ = 0.5, biases 0, η = 1. The hidden output is h = 0.7311. Complete the output-layer working.',
    steps: [{ l: 'Net input of the output unit:', pre: R`net_o = 0.5 \times 0.7311 =`, ans: 0.3655, tol: 0.0005, hint: 'w₂ × h + b₂.' },
      { l: 'Output:', pre: R`o = \sigma(0.3655) =`, ans: 0.5904, tol: 0.0005, hint: '1 / (1 + e^(−0.3655)).' },
      { l: 'Output delta:', pre: R`\delta_o = (1 - 0.5904)(0.5904)(0.4096) =`, ans: 0.0991, tol: 0.0005, hint: '0.4096 × 0.2418.' },
      { l: 'Gradient of w₂:', pre: R`\partial E/\partial w_2 = -0.0991 \times 0.7311 =`, ans: -0.0724, tol: 0.0005, hint: '−δ_o × h.' },
      { l: 'New w₂:', pre: R`w_2 = 0.5 + 1 \times 0.0991 \times 0.7311 =`, ans: 0.5724, tol: 0.0005, hint: 'w + η δ h.' }],
    answer: 'net_o = 0.3655, o = 0.5904, δ_o = 0.0991, ∂E/∂w₂ = −0.0724, new w₂ = 0.5724.',
    tg: { t: 'Tiny network-oda output layer', q: 'x = 2, t = 1, w₁ = w₂ = 0.5, biases 0, η = 1. Hidden output h = 0.7311. Output-layer working-a complete pannunga.',
      steps: ['Output unit net input:', 'Output:', 'Output delta:', 'w₂-oda gradient:', 'Pudhu w₂:'],
      hints: ['w₂ × h + b₂.', '1 / (1 + e^(−0.3655)).', '0.4096 × 0.2418.', '−δ_o × h.', 'w + η δ h.'], answer: 'net_o = 0.3655, o = 0.5904, δ_o = 0.0991, ∂E/∂w₂ = −0.0724, pudhu w₂ = 0.5724.' } },
  { lv: 'a', t: 'Hidden layer of the tiny network', q: 'Same network: h = 0.7311, δ_o = 0.0991, w₂ = 0.5 (old value), x = 2, η = 1. Complete the hidden-layer working.',
    steps: [{ l: 'Hidden slope:', pre: R`h(1 - h) = 0.7311 \times 0.2689 =`, ans: 0.1966, tol: 0.0005, hint: 'h × (1 − h).' },
      { l: 'Hidden delta:', pre: R`\delta_h = 0.1966 \times 0.5 \times 0.0991 =`, ans: 0.00974, tol: 0.00005, hint: 'slope × w₂ × δ_o.' },
      { l: 'Gradient of w₁:', pre: R`\partial E/\partial w_1 = -0.00974 \times 2 =`, ans: -0.0195, tol: 0.0002, hint: '−δ_h × x.' },
      { l: 'New w₁:', pre: R`w_1 = 0.5 + 1 \times 0.00974 \times 2 =`, ans: 0.5195, tol: 0.0002, hint: 'w + η δ x.' },
      { l: 'New b₁:', pre: R`b_1 = 0 + 1 \times 0.00974 \times 1 =`, ans: 0.0097, tol: 0.0001, hint: 'The input of a bias is 1.' }],
    answer: 'h(1 − h) = 0.1966, δ_h = 0.00974, ∂E/∂w₁ = −0.0195, new w₁ = 0.5195, new b₁ = 0.0097.',
    tg: { t: 'Tiny network-oda hidden layer', q: 'Adhe network: h = 0.7311, δ_o = 0.0991, w₂ = 0.5 (pazhaya value), x = 2, η = 1. Hidden-layer working-a complete pannunga.',
      steps: ['Hidden slope:', 'Hidden delta:', 'w₁-oda gradient:', 'Pudhu w₁:', 'Pudhu b₁:'],
      hints: ['h × (1 − h).', 'slope × w₂ × δ_o.', '−δ_h × x.', 'w + η δ x.', 'Bias-oda input 1.'], answer: 'h(1 − h) = 0.1966, δ_h = 0.00974, ∂E/∂w₁ = −0.0195, pudhu w₁ = 0.5195, pudhu b₁ = 0.0097.' } },
  { lv: 'a', t: 'Hidden delta with two outputs (2-2-2 network)', q: 'Output deltas δ₁ = 0.11024, δ₂ = −0.14321. Hidden unit h₁ = 0.62246 feeds them through w(o₁←h₁) = 0.5 and w(o₂←h₁) = 0.3. Input x₁ = 1.',
    steps: [{ l: 'Path via o₁:', pre: R`0.5 \times 0.11024 =`, ans: 0.05512, tol: 0.00005, hint: 'weight × delta.' },
      { l: 'Path via o₂:', pre: R`0.3 \times (-0.14321) =`, ans: -0.04296, tol: 0.00005, hint: 'Keep the minus sign.' },
      { l: 'Back-sum:', pre: R`\sum_k w_{k1}\delta_k =`, ans: 0.01216, tol: 0.00005, hint: 'Add the two paths.' },
      { l: 'Hidden slope:', pre: R`h_1(1 - h_1) = 0.62246 \times 0.37754 =`, ans: 0.2350, tol: 0.0002, hint: 'h(1 − h).' },
      { l: 'Hidden delta:', pre: R`\delta_{h_1} = 0.2350 \times 0.01216 =`, ans: 0.00286, tol: 0.00002, hint: 'slope × back-sum.' },
      { l: 'Gradient of w(h₁←x₁):', pre: R`-\delta_{h_1} x_1 =`, ans: -0.00286, tol: 0.00002, hint: '−δ × input (x₁ = 1).' }],
    answer: 'Back-sum 0.01216, δ(h₁) = 0.00286, ∂E/∂w(h₁←x₁) = −0.00286: the two paths almost cancel.',
    tg: { t: 'Rendu outputs-oda hidden delta (2-2-2 network)', q: 'Output deltas δ₁ = 0.11024, δ₂ = −0.14321. Hidden unit h₁ = 0.62246 avangalukku w(o₁←h₁) = 0.5, w(o₂←h₁) = 0.3 vazhiya feed pannudhu. Input x₁ = 1.',
      steps: ['o₁ vazhiya path:', 'o₂ vazhiya path:', 'Back-sum:', 'Hidden slope:', 'Hidden delta:', 'w(h₁←x₁)-oda gradient:'],
      hints: ['weight × delta.', 'Minus sign vechukkonga.', 'Rendu paths-ayum add.', 'h(1 − h).', 'slope × back-sum.', '−δ × input (x₁ = 1).'], answer: 'Back-sum 0.01216, δ(h₁) = 0.00286, ∂E/∂w(h₁←x₁) = −0.00286: rendu paths kittatthatta cancel aagudhu.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_HEAD = `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(x, W1, b1, W2, b2):
    h = sigmoid(W1 @ x + b1)
    o = sigmoid(W2 @ h + b2)
    return h, o

def error(x, t, W1, b1, W2, b2):
    return 0.5 * np.sum((t - forward(x, W1, b1, W2, b2)[1]) ** 2)
`;
const PROJ_TRAIN = `
def train(X, T, n_hidden, eta, epochs, seed=0):
    rng = np.random.default_rng(seed)
    W1 = rng.normal(0, 1, (n_hidden, X.shape[1]))
    b1 = np.zeros(n_hidden)
    W2 = rng.normal(0, 1, (T.shape[1], n_hidden))
    b2 = np.zeros(T.shape[1])
    losses = []
    for epoch in range(epochs):
        for x, t in zip(X, T):
            gW1, gb1, gW2, gb2 = backprop(x, t, W1, b1, W2, b2)
            W1 -= eta * gW1
            b1 -= eta * gb1
            W2 -= eta * gW2
            b2 -= eta * gb2
        losses.append(sum(error(x, t, W1, b1, W2, b2) for x, t in zip(X, T)))
    return (W1, b1, W2, b2), losses
`;
const PROJ_TAIL = `
x0 = np.array([1.0, 0.5])
t0 = np.array([1.0, 0.0])
P0 = [np.array([[0.2, 0.4], [-0.3, 0.1]]), np.array([0.1, 0.2]),
      np.array([[0.5, -0.4], [0.3, 0.6]]), np.array([0.1, -0.1])]
g = backprop(x0, t0, *P0)
print("dE/dW2 =", np.round(g[2], 5).tolist())
worst = grad_check(x0, t0, P0)
print(f"gradient check: max difference = {worst:.1e}")

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
T = np.array([[0], [1], [1], [0]], dtype=float)
params, losses = train(X, T, 3, 1.0, 2000)
outs = [int(round(float(forward(x, *params)[1][0]))) for x in X]
print(f"XOR loss: start {losses[0]:.4f}, end {losses[-1]:.5f}")
print("XOR outputs:", outs)`;
const TRYIT = [
  { label: 'Basic', title: 'The sigmoid slope from the output', task: 'Complete <code>sig_slope(o)</code> so it returns the slope of a sigmoid unit computed from its <b>output</b> o: o(1 − o). The checks also use other outputs.',
    starter: `def sig_slope(o):
    # slope of a sigmoid unit, computed from its output o
    return o

print(sig_slope(0.5))`, input: '',
    tests: [['sig_slope(0.5) = 0.25', 'abs(sig_slope(0.5) - 0.25) < 1e-9'], ['sig_slope(0.9) = 0.09', 'abs(sig_slope(0.9) - 0.09) < 1e-9'], ['sig_slope(0.7311) ≈ 0.1966 (the hidden unit of the tiny network)', 'abs(sig_slope(0.7311) - 0.19661) < 1e-4'], ['prints 0.25', /(^|\n)0\.25(\n|$)/]],
    hint: 'return o * (1 - o)',
    sol: `def sig_slope(o):
    return o * (1 - o)

print(sig_slope(0.5))`,
    tg: { task: '<code>sig_slope(o)</code>-a complete pannunga: sigmoid unit-oda slope-a adhoda <b>output</b> o-la irundhu return pannanum: o(1 − o). Checks vera outputs-um use pannum.', plan: 'Formula-va appadiye ezhudhunga: o × (1 − o).', hint: 'return o * (1 - o)' } },

  { label: 'Basic', title: 'Output delta', task: 'Write <code>delta_out(t, o)</code> that returns the output delta of a sigmoid unit with squared error: (t − o)·o·(1 − o).',
    starter: `def delta_out(t, o):
    # error times the sigmoid slope
    return t - o

print(delta_out(1, 0.5))`, input: '',
    tests: [['delta_out(1, 0.5) = 0.125', 'abs(delta_out(1, 0.5) - 0.125) < 1e-9'], ['delta_out(0, 0.8) = −0.128', 'abs(delta_out(0, 0.8) + 0.128) < 1e-9'], ['tiny network: delta_out(1, 0.5904) ≈ 0.09905', 'abs(delta_out(1, 0.5904) - 0.0990527) < 1e-6'], ['prints 0.125', /(^|\n)0\.125(\n|$)/]],
    hint: 'return (t - o) * o * (1 - o)',
    sol: `def delta_out(t, o):
    return (t - o) * o * (1 - o)

print(delta_out(1, 0.5))`,
    tg: { task: 'Squared error-oda sigmoid unit-ku output delta return pannura <code>delta_out(t, o)</code> ezhudhunga: (t − o)·o·(1 − o).', plan: 'Error (t − o) → sigmoid slope o(1 − o) → rendaiyum multiply.', hint: 'return (t - o) * o * (1 - o)' } },

  { label: 'Challenge', title: 'Hidden delta from the deltas above', task: 'Complete <code>delta_hidden(h, w_out, d_out)</code>: <code>h</code> is the hidden output, <code>w_out[k]</code> the weight from this hidden unit to output k, <code>d_out[k]</code> the delta of output k. Return h(1 − h)·Σ_k w_out[k]·d_out[k].',
    starter: `def delta_hidden(h, w_out, d_out):
    back = 0
    for w, d in zip(w_out, d_out):
        back = back + w * d
    return back

print(round(delta_hidden(0.5, [1, 1], [0.1, 0.2]), 4))`, input: '',
    tests: [['delta_hidden(0.5, [1, 1], [0.1, 0.2]) = 0.075', 'abs(delta_hidden(0.5, [1, 1], [0.1, 0.2]) - 0.075) < 1e-9'], ['2-2-2 network, h₁: 0.00286', 'abs(delta_hidden(0.62246, [0.5, 0.3], [0.11024, -0.14321]) - 0.0028569) < 1e-6'], ['tiny network (one output): 0.00974', 'abs(delta_hidden(0.7311, [0.5], [0.09906]) - 0.0097372) < 1e-6'], ['prints 0.075', /(^|\n)0\.075(\n|$)/]],
    hint: 'The loop already gives the back-sum. Return h * (1 - h) * back.',
    sol: `def delta_hidden(h, w_out, d_out):
    back = 0
    for w, d in zip(w_out, d_out):
        back = back + w * d
    return h * (1 - h) * back

print(round(delta_hidden(0.5, [1, 1], [0.1, 0.2]), 4))`,
    tg: { task: '<code>delta_hidden(h, w_out, d_out)</code> complete pannunga: <code>h</code> = hidden output, <code>w_out[k]</code> = indha hidden unit-la irundhu output k-ku weight, <code>d_out[k]</code> = output k-oda delta. h(1 − h)·Σ_k w_out[k]·d_out[k] return pannunga.', plan: 'Loop back-sum-a already kudukkudhu → adha hidden slope h(1 − h)-aal multiply panni return.', hint: 'Loop back-sum kudukkudhu. return h * (1 - h) * back.' } },

  { label: 'Challenge', title: 'Centred finite difference', task: 'Write <code>numeric_grad(f, w, eps=1e-5)</code> that returns the centred finite-difference slope (f(w + eps) − f(w − eps)) / (2·eps). It is the tool for gradient checking.',
    starter: `def numeric_grad(f, w, eps=1e-5):
    # centred difference
    return 0

print(round(numeric_grad(lambda w: w ** 3, 2.0), 4))`, input: '',
    tests: [['w³ at 2 ≈ 12', 'abs(numeric_grad(lambda w: w ** 3, 2.0) - 12) < 1e-6'], ['w² at 3 with eps = 0.5 gives exactly 6 (a forward difference would give 6.5)', 'abs(numeric_grad(lambda w: w ** 2, 3.0, 0.5) - 6.0) < 1e-12'], ['w³ − 2w at 1 ≈ 1', 'abs(numeric_grad(lambda w: w ** 3 - 2 * w, 1.0) - 1) < 1e-6'], ['prints 12.0', /(^|\n)12\.0(\n|$)/]],
    hint: 'return (f(w + eps) - f(w - eps)) / (2 * eps)',
    sol: `def numeric_grad(f, w, eps=1e-5):
    return (f(w + eps) - f(w - eps)) / (2 * eps)

print(round(numeric_grad(lambda w: w ** 3, 2.0), 4))`,
    tg: { task: 'Centred finite-difference slope (f(w + eps) − f(w − eps)) / (2·eps)-a return pannura <code>numeric_grad(f, w, eps=1e-5)</code> ezhudhunga. Gradient checking-ku idhu dhaan tool.', plan: 'f-a w + eps-la, w − eps-la evaluate → difference → 2·eps-aal divide.', hint: 'return (f(w + eps) - f(w - eps)) / (2 * eps)' } },

  { label: 'Challenge', title: 'All four gradients of the 1-1-1 network', task: 'Complete <code>grads_111(x, t, w1, b1, w2, b2)</code> for the network h = σ(w1·x + b1), o = σ(w2·h + b2), E = ½(t − o)². Return the tuple <code>(dE/dw1, dE/db1, dE/dw2, dE/db2)</code>. The checks use the tiny network of the slides and two other networks.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def grads_111(x, t, w1, b1, w2, b2):
    h = sigmoid(w1 * x + b1)
    o = sigmoid(w2 * h + b2)
    # output delta, hidden delta, then gradient = -delta * input
    return (0.0, 0.0, 0.0, 0.0)

print(tuple(round(g, 5) for g in grads_111(2, 1, 0.5, 0, 0.5, 0)))`, input: '',
    tests: [['tiny network: (−0.01948, −0.00974, −0.07242, −0.09906)', "isinstance(grads_111(2, 1, 0.5, 0, 0.5, 0), tuple) and all(abs(a - b) < 1e-5 for a, b in zip(grads_111(2, 1, 0.5, 0, 0.5, 0), (-0.019476, -0.009738, -0.072418, -0.099060)))"], ['x = 1, t = 1, (0.6, 0.4, 0.8, 0.2): dE/dw1 = −0.01060, dE/dw2 = −0.04927', "isinstance(grads_111(1, 1, 0.6, 0.4, 0.8, 0.2), tuple) and abs(grads_111(1, 1, 0.6, 0.4, 0.8, 0.2)[0] + 0.010601) < 1e-5 and abs(grads_111(1, 1, 0.6, 0.4, 0.8, 0.2)[2] + 0.049271) < 1e-5"], ['negative input and target 0: (0.02035, −0.02035, 0.05286, 0.11742)', "isinstance(grads_111(-1, 0, 0.3, 0.1, -0.7, 0.2), tuple) and all(abs(a - b) < 1e-5 for a, b in zip(grads_111(-1, 0, 0.3, 0.1, -0.7, 0.2), (0.020345, -0.020345, 0.052860, 0.117424)))"], ['prints the tiny-network gradients', /\(-0\.01948, -0\.00974, -0\.07242, -0\.09906\)/]],
    hint: 'd_o = (t - o) * o * (1 - o); d_h = h * (1 - h) * w2 * d_o; return (-d_h * x, -d_h, -d_o * h, -d_o)',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def grads_111(x, t, w1, b1, w2, b2):
    h = sigmoid(w1 * x + b1)
    o = sigmoid(w2 * h + b2)
    d_o = (t - o) * o * (1 - o)
    d_h = h * (1 - h) * w2 * d_o
    return (-d_h * x, -d_h, -d_o * h, -d_o)

print(tuple(round(g, 5) for g in grads_111(2, 1, 0.5, 0, 0.5, 0)))`,
    tg: { task: 'h = σ(w1·x + b1), o = σ(w2·h + b2), E = ½(t − o)² network-ku <code>grads_111(x, t, w1, b1, w2, b2)</code> complete pannunga. <code>(dE/dw1, dE/db1, dE/dw2, dE/db2)</code> tuple return pannunga. Checks slides-la paatha tiny network-um innum rendu networks-um use pannum.', plan: 'Forward already irukku → d_o = (t − o)o(1 − o) → d_h = h(1 − h)·w2·d_o → gradients = −delta × input (bias input 1).', hint: 'd_o = (t - o) * o * (1 - o); d_h = h * (1 - h) * w2 * d_o; return (-d_h * x, -d_h, -d_o * h, -d_o)' } },

  { label: 'Real-world', title: 'Leaf-disease app: the softmax + cross-entropy delta', story: 'A farming app in Thanjavur looks at a photo of a paddy leaf and gives three scores: healthy, blast, brown spot. During training, the output layer is softmax with cross-entropy loss, so the output delta is simply probabilities minus the one-hot target.',
    task: 'Write <code>ce_output_delta(scores, target)</code>: turn the list of scores into softmax probabilities (subtract the largest score before <code>math.exp</code> for safety) and return the list o − t, where t is 1 at position <code>target</code> and 0 elsewhere.',
    starter: `import math

def ce_output_delta(scores, target):
    m = max(scores)
    e = [math.exp(s - m) for s in scores]
    total = sum(e)
    probs = [v / total for v in e]
    # subtract the one-hot target
    return probs

print([round(v, 4) for v in ce_output_delta([2.0, 1.0, 0.1], 0)])`, input: '',
    tests: [['scores (2, 1, 0.1), class 0 → (−0.34100, 0.24243, 0.09857)', "isinstance(ce_output_delta([2.0, 1.0, 0.1], 0), list) and all(abs(a - b) < 1e-5 for a, b in zip(ce_output_delta([2.0, 1.0, 0.1], 0), [-0.341, 0.24243, 0.09857]))"], ['the deltas add up to 0', 'abs(sum(ce_output_delta([0.3, -1.2, 2.5, 0.0], 1))) < 1e-12'], ['equal scores, class 2 of 4 → (0.25, 0.25, −0.75, 0.25)', "isinstance(ce_output_delta([0.5, 0.5, 0.5, 0.5], 2), list) and all(abs(a - b) < 1e-12 for a, b in zip(ce_output_delta([0.5, 0.5, 0.5, 0.5], 2), [0.25, 0.25, -0.75, 0.25]))"], ['prints [−0.341, 0.2424, 0.0986]', /\[-0\.341, 0\.2424, 0\.0986\]/]],
    hint: 'After computing probs: probs[target] = probs[target] - 1; return probs',
    sol: `import math

def ce_output_delta(scores, target):
    m = max(scores)
    e = [math.exp(s - m) for s in scores]
    total = sum(e)
    probs = [v / total for v in e]
    probs[target] = probs[target] - 1
    return probs

print([round(v, 4) for v in ce_output_delta([2.0, 1.0, 0.1], 0)])`,
    tg: { story: 'Thanjavur-la oru farming app paddy leaf photo-va paathu moonu scores kudukkum: healthy, blast, brown spot. Training-la output layer softmax, loss cross-entropy, so output delta just probabilities − one-hot target.',
      task: '<code>ce_output_delta(scores, target)</code> ezhudhunga: scores list-a softmax probabilities-aa maathunga (safety-ku <code>math.exp</code>-ku munnaadi periya score-a kazhinga), o − t list return pannunga; t <code>target</code> position-la 1, matha idathula 0.',
      plan: 'Softmax already irukku → target position-la mattum 1 kazhinga → list return.', hint: 'probs kandupidicha appuram: probs[target] = probs[target] - 1; return probs' } },

  { label: 'Project', title: 'Your own backprop: numpy network, gradient check and XOR',
    story: 'Put the whole topic together, the way every deep-learning library works inside: a numpy backward pass that mirrors the δ formulas, a gradient check against finite differences, and training on XOR. <code>sigmoid</code>, <code>forward</code>, <code>error</code> and <code>train</code> are given.',
    task: 'Complete <code>backprop(x, t, W1, b1, W2, b2)</code>: return the gradients <code>(dE/dW1, dE/db1, dE/dW2, dE/db2)</code> with delta_k = (t − o)·o·(1 − o), delta_j = h·(1 − h)·(W2.T @ delta_k), dE/dW = −outer(delta, input). Complete <code>grad_check(x, t, params, eps)</code>: for every entry of every array in <code>params</code>, compare the centred finite difference of <code>error</code> with your backprop gradient and return the largest absolute difference.',
    starter: `${PROJ_HEAD}
def backprop(x, t, W1, b1, W2, b2):
    # 1. forward pass  2. delta_k  3. delta_j  4. gradients = -outer(delta, input)
    return np.zeros_like(W1), np.zeros_like(b1), np.zeros_like(W2), np.zeros_like(b2)

def grad_check(x, t, params, eps=1e-5):
    # params = [W1, b1, W2, b2]: nudge each entry by +eps and -eps,
    # compare (E+ - E-) / (2 eps) with backprop, return the largest difference
    return 1.0
${PROJ_TRAIN}${PROJ_TAIL}`,
    sol: `${PROJ_HEAD}
def backprop(x, t, W1, b1, W2, b2):
    h, o = forward(x, W1, b1, W2, b2)
    delta_k = (t - o) * o * (1 - o)
    delta_j = h * (1 - h) * (W2.T @ delta_k)
    return -np.outer(delta_j, x), -delta_j, -np.outer(delta_k, h), -delta_k

def grad_check(x, t, params, eps=1e-5):
    grads = backprop(x, t, *params)
    worst = 0.0
    for P, G in zip(params, grads):
        for idx in np.ndindex(P.shape):
            old = P[idx]
            P[idx] = old + eps
            Ep = error(x, t, *params)
            P[idx] = old - eps
            Em = error(x, t, *params)
            P[idx] = old
            worst = max(worst, abs((Ep - Em) / (2 * eps) - G[idx]))
    return float(worst)
${PROJ_TRAIN}${PROJ_TAIL}`,
    input: '',
    tests: [['backprop on the slide network: dE/dW2[0][0] = −0.06862', 'abs(float(backprop(x0, t0, *P0)[2][0][0]) + 0.068621) < 1e-5'], ['backprop: dE/dW1[1][0] = 0.03249', 'abs(float(backprop(x0, t0, *P0)[0][1][0]) - 0.032486) < 1e-5'], ['bias gradients: dE/db1[1] = 0.03249, dE/db2[0] = −0.11024', 'abs(float(backprop(x0, t0, *P0)[1][1]) - 0.032486) < 1e-5 and abs(float(backprop(x0, t0, *P0)[3][0]) + 0.110244) < 1e-5'], ['grad_check gives a tiny (but measured, non-zero) difference', 'isinstance(worst, float) and 0 < worst < 1e-7'], ['XOR: 2000 losses, the last one below 0.01', 'isinstance(losses, list) and len(losses) == 2000 and losses[-1] < 0.01'], ['prints XOR outputs [0, 1, 1, 0]', /XOR outputs: \[0, 1, 1, 0\]/]],
    hint: 'backprop: h, o = forward(...); delta_k = (t - o) * o * (1 - o); delta_j = h * (1 - h) * (W2.T @ delta_k); return -np.outer(delta_j, x), -delta_j, -np.outer(delta_k, h), -delta_k. grad_check: loop over zip(params, grads) and np.ndindex(P.shape); change P[idx], call error(x, t, *params), put the old value back.',
    tg: { story: 'Mottha topic-ayum ella deep-learning library-kkullayum irukura maadhiri serunga: δ formulas-a appadiye follow pannura numpy backward pass, finite differences-oda gradient check, XOR-la training. <code>sigmoid</code>, <code>forward</code>, <code>error</code>, <code>train</code> kuduthirukku.',
      task: '<code>backprop(x, t, W1, b1, W2, b2)</code> complete pannunga: delta_k = (t − o)·o·(1 − o), delta_j = h·(1 − h)·(W2.T @ delta_k), dE/dW = −outer(delta, input) vechu <code>(dE/dW1, dE/db1, dE/dW2, dE/db2)</code> return pannunga. <code>grad_check(x, t, params, eps)</code>-um complete pannunga: <code>params</code>-la ovvoru array-oda ovvoru entry-kkum <code>error</code>-oda centred finite difference-a unga backprop gradient-oda compare panni periya absolute difference return pannunga.',
      plan: '(1) backprop: forward → delta_k → delta_j (W2.T) → nalu gradients (minus outer). (2) grad_check: grads = backprop(...); ovvoru P, G-kkum np.ndindex loop; P[idx]-a +eps, −eps aakki error kandupidi, pazhaya value thirumba vei; worst = max(...). (3) Run: XOR loss 0.01-ku keezha, outputs [0, 1, 1, 0].',
      hint: 'backprop: h, o = forward(...); delta_k = (t - o) * o * (1 - o); delta_j = h * (1 - h) * (W2.T @ delta_k); return -np.outer(delta_j, x), -delta_j, -np.outer(delta_k, h), -delta_k. grad_check: zip(params, grads), np.ndindex(P.shape) mela loop; P[idx] maathi error(x, t, *params) call panni, pazhaya value thirumba vechudunga.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /delta_?(k|o|out)?\s*=\s*\(?\s*t\s*-\s*o\s*\)?\s*(#.*)?(\n|$)/, en: 'Your output delta is only <code>t - o</code>. For a sigmoid unit with squared error multiply by the slope: <code>(t - o) * o * (1 - o)</code>.', tg: 'Unga output delta <code>t - o</code> mattum. Squared error-oda sigmoid unit-ku slope-aal multiply pannunga: <code>(t - o) * o * (1 - o)</code>.' },
  { code: /W2\s*@\s*delta_k/, en: 'The back-sum Σ_k w_kj δ_k runs down a <b>column</b> of W2, so use the transpose: <code>W2.T @ delta_k</code>.', tg: 'Back-sum Σ_k w_kj δ_k W2-oda <b>column</b> mela pogum, so transpose use pannunga: <code>W2.T @ delta_k</code>.' },
  { code: /def delta_hidden/, no: /1\s*-\s*h/, en: 'The hidden delta needs the hidden unit\'s own slope: multiply the back-sum by <code>h * (1 - h)</code>.', tg: 'Hidden delta-ku hidden unit-oda sondha slope venum: back-sum-a <code>h * (1 - h)</code>-aal multiply pannunga.' },
  { code: /def numeric_grad/, no: /2\s*\*\s*eps/, en: 'Use the <b>centred</b> difference: <code>(f(w + eps) - f(w - eps)) / (2 * eps)</code>. The forward difference is less accurate.', tg: '<b>Centred</b> difference use pannunga: <code>(f(w + eps) - f(w - eps)) / (2 * eps)</code>. Forward difference accuracy kammi.' },
  { code: /def ce_output_delta/, no: /\[\s*target\s*\][^\n]*-\s*1/, en: 'With softmax + cross-entropy the delta is <b>probabilities minus the one-hot target</b>: subtract 1 at the position of the true class.', tg: 'Softmax + cross-entropy-la delta = <b>probabilities − one-hot target</b>: sariyaana class position-la 1 kazhinga.' },
  { code: /return\s+np\.outer\(\s*delta_j\s*,\s*x\s*\)\s*,\s*delta_j/, en: 'These are <code>delta × input</code>, i.e. <b>minus</b> the gradient. <code>train</code> does <code>W -= eta * grad</code>, so return <code>-np.outer(delta_j, x)</code>, <code>-delta_j</code>, and so on.', tg: 'Idhu <code>delta × input</code>, adhaavadhu gradient-oda <b>minus</b>. <code>train</code> <code>W -= eta * grad</code> pannum, so <code>-np.outer(delta_j, x)</code>, <code>-delta_j</code>, … return pannunga.' },
  { err: /not aligned|matmul: Input operand|operands could not be broadcast/, en: '<b>Shape mismatch.</b> A gradient matrix is an outer product: <code>np.outer(delta, input)</code> (shape n_out × n_in). A back-sum uses the transpose: <code>W2.T @ delta_k</code>.', tg: '<b>Shape mismatch.</b> Gradient matrix oru outer product: <code>np.outer(delta, input)</code> (shape n_out × n_in). Back-sum transpose use pannum: <code>W2.T @ delta_k</code>.' },
];

/* ---------- Exam prep ---------- */
const CO = 'CO5';
const EXAM = {
  partA: [
    { q: 'Define backpropagation.', co: CO, k: 'K1',
      a: 'Backpropagation is the algorithm that computes the gradient ∂E/∂w of the network error with respect to every weight of a multi-layer network by applying the chain rule from the output layer backwards (output deltas first, then hidden deltas), and uses it for gradient-descent weight updates.',
      tg: { q: 'Backpropagation-a define pannunga.', a: 'Chain rule-a output-la irundhu pinnaadi apply panni ella weights-kkum ∂E/∂w kandupidichu gradient descent-ku use pannura algorithm nu sollunga.' } },
    { q: 'What is the credit assignment problem in a multi-layer network?', co: CO, k: 'K2',
      a: 'Only the output units have targets, so only their errors are known. The problem is to decide how much each <b>hidden</b> weight is responsible for the output error. Backpropagation solves it by computing hidden deltas δ_j = h_j(1 − h_j) Σ_k w_kj δ_k from the output deltas.',
      tg: { q: 'Multi-layer network-la credit assignment problem enna?', a: 'Outputs-ku mattum target; hidden weight-oda pangu thappu enna nu kandupidikkuradhu; hidden delta formula-vaal theerkkappadudhu.' } },
    { q: 'Write the forward-pass equations of a two-layer sigmoid network.', co: CO, k: 'K1',
      a: `${T(R`net_j = \sum_i w_{ji}x_i + b_j,\ h_j = \sigma(net_j),\ net_k = \sum_j w_{kj}h_j + b_k,\ o_k = \sigma(net_k)`)}, with ${T(R`\sigma(z) = 1/(1 + e^{-z})`)}.`,
      tg: { q: 'Two-layer sigmoid network-oda forward-pass equations ezhudhunga.', a: 'net_j, h_j, net_k, o_k — naalu equations, sigmoid definition-oda.' } },
    { q: 'Write the error function used to derive backpropagation. Why is the factor ½ used?', co: CO, k: 'K1',
      a: `${T(R`E = \tfrac12\sum_k (t_k - o_k)^2`)} for one training example. The ½ cancels the 2 produced when the square is differentiated, so ${T(R`\partial E/\partial o_k = -(t_k - o_k)`)}.`,
      tg: { q: 'Backpropagation derive panna use aagura error function; ½ yen?', a: 'E = ½ Σ (t − o)²; differentiate pannum bodhu varra 2-a cancel panna.' } },
    { q: 'State the output-layer delta and the weight-update rule of backpropagation.', co: CO, k: 'K1',
      a: `${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}; ${T(R`\Delta w_{kj} = \eta\,\delta_k\,h_j`)} (and ${T(R`\Delta b_k = \eta\,\delta_k`)}).`,
      tg: { q: 'Output-layer delta, weight-update rule sollunga.', a: 'δ_k = (t − o)o(1 − o); Δw = η δ_k h_j.' } },
    { q: 'State the hidden-layer delta of backpropagation.', co: CO, k: 'K1',
      a: `${T(R`\delta_j = h_j(1 - h_j)\sum_{k \in \text{outputs}} w_{kj}\,\delta_k`)}; update ${T(R`\Delta w_{ji} = \eta\,\delta_j\,x_i`)}.`,
      tg: { q: 'Hidden-layer delta sollunga.', a: 'Sondha slope × output deltas-oda weighted sum; update η δ_j x_i.' } },
    { q: 'Show that the derivative of the sigmoid can be written as σ(z)(1 − σ(z)).', co: CO, k: 'K2',
      a: `${T(R`\sigma' = \frac{e^{-z}}{(1 + e^{-z})^2} = \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}} = \sigma(1 - \sigma)`)}, because ${T(R`\frac{e^{-z}}{1 + e^{-z}} = 1 - \sigma`)}. So the slope of a unit is ${T('o(1-o)')}, computed from its output.`,
      tg: { q: 'Sigmoid derivative σ(1 − σ) nu kaattunga.', a: 'Chain rule-aal e^(−z)/(1 + e^(−z))², adha rendu fractions-aa pirichu 1 − σ kaattunga.' } },
    { q: 'An output sigmoid unit has t = 1 and o = 0.6. Compute its delta.', co: CO, k: 'K3',
      a: `${T(R`\delta = (1 - 0.6)(0.6)(0.4) = 0.4 \times 0.24 = 0.096`)}.`,
      tg: { q: 't = 1, o = 0.6 output unit-oda delta.', a: '0.4 × 0.24 = 0.096.' } },
    { q: 'A hidden unit with h = 0.5 feeds two outputs through weights 1 and 1, whose deltas are 0.1 and 0.2. Compute its delta.', co: CO, k: 'K3',
      a: `Back-sum ${T(R`= 1(0.1) + 1(0.2) = 0.3`)}; slope ${T(R`h(1-h) = 0.25`)}; ${T(R`\delta_j = 0.25 \times 0.3 = 0.075`)}.`,
      tg: { q: 'h = 0.5, weights 1, 1, deltas 0.1, 0.2: hidden delta.', a: 'Back-sum 0.3 × slope 0.25 = 0.075.' } },
    { q: 'How are bias weights updated in backpropagation?', co: CO, k: 'K2',
      a: `A bias is a weight whose input is always 1, so ${T(R`\partial E/\partial b = -\delta`)} and ${T(R`\Delta b = \eta\,\delta`)} (δ of the unit the bias belongs to).`,
      tg: { q: 'Bias weights epdi update aagum?', a: 'Input 1 irukura weight; Δb = η δ.' } },
    { q: 'What is a computational graph? How is it used to find a gradient?', co: CO, k: 'K1',
      a: 'A computational graph writes a function as a network of elementary operations (multiply, add, sigmoid, loss). The gradient of the output with respect to a variable is the sum over all paths from the variable to the output of the product of the local derivatives along each path (chain rule).',
      tg: { q: 'Computational graph enna? Gradient-ku epdi use aagum?', a: 'Elementary operations network; paths mela local derivatives product-oda sum.' } },
    { q: 'State the multivariable chain rule used to derive the hidden delta.', co: CO, k: 'K2',
      a: `If net_j affects E through every net_k: ${T(R`\frac{\partial E}{\partial net_j} = \sum_k \frac{\partial E}{\partial net_k}\,\frac{\partial net_k}{\partial net_j}`)}, with ${T(R`\frac{\partial net_k}{\partial net_j} = w_{kj}\,h_j(1 - h_j)`)}.`,
      tg: { q: 'Hidden delta-ku use aagura multivariable chain rule.', a: 'k mela sum, ovvoru term-um ∂E/∂net_k × ∂net_k/∂net_j.' } },
    { q: 'Distinguish stochastic (online) and batch backpropagation.', co: CO, k: 'K2',
      a: 'Stochastic: the weights are updated after every training example using that example\'s gradient. Batch: the gradients of all examples are added and the weights are updated once per epoch. Both use the same delta formulas; stochastic is noisier but often faster and can escape shallow local minima.',
      tg: { q: 'Stochastic, batch backpropagation vidhyaasam.', a: 'Ovvoru example-kkum update vs epoch-ku oru update (gradients sum).' } },
    { q: 'Write the backward recursion of backpropagation in matrix form.', co: CO, k: 'K1',
      a: `${T(R`\delta^{(L)} = \nabla_a E \odot f'(z^{(L)}),\ \ \delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)}),\ \ \partial E/\partial W^{(l)} = \delta^{(l)}(a^{(l-1)})^T`)}.`,
      tg: { q: 'Matrix form backward recursion ezhudhunga.', a: 'Moonu formulas: output delta, recursion with Wᵀ, gradient = δ aᵀ.' } },
    { q: 'Layer l has 4 units and layer l − 1 has 3 units. What are the shapes of δ⁽ˡ⁾, a⁽ˡ⁻¹⁾ and ∂E/∂W⁽ˡ⁾?', co: CO, k: 'K3',
      a: 'δ⁽ˡ⁾: 4 × 1; a⁽ˡ⁻¹⁾: 3 × 1; ∂E/∂W⁽ˡ⁾ = δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ: 4 × 3, the same as W⁽ˡ⁾.',
      tg: { q: '4 units, 3 units layers-ku shapes.', a: '4 × 1, 3 × 1, outer product 4 × 3.' } },
    { q: 'What is the output delta for a softmax output layer with cross-entropy loss? Why is it useful?', co: CO, k: 'K2',
      a: `${T(R`\partial E/\partial z_k = o_k - t_k`)}. The factor o(1 − o) disappears, so a confidently wrong output still receives a large correction (no saturation slowdown at the output).`,
      tg: { q: 'Softmax + cross-entropy output delta; adhu yen useful?', a: 'o − t; o(1 − o) illa, so periya thappu-ku periya correction.' } },
    { q: 'What is gradient checking? Write the formula used.', co: CO, k: 'K2',
      a: `Comparing the backprop gradient with a numerical estimate ${T(R`\frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`)} for each weight; a relative difference below about 1e-7 indicates correct backprop code.`,
      tg: { q: 'Gradient checking enna? Formula.', a: 'Backprop vs centred finite difference; rel < 1e-7 sari.' } },
    { q: 'Why is the centred difference preferred to the forward difference for gradient checking?', co: CO, k: 'K2',
      a: 'The forward difference (E(w + ε) − E(w))/ε has truncation error proportional to ε; the centred difference has error proportional to ε², so it is far more accurate for the same ε (tiny network: 1.0e-12 vs 1.0e-7 absolute error at ε = 1e-5).',
      tg: { q: 'Centred difference yen better?', a: 'Error ε² vs ε; same ε-ku romba accurate.' } },
    { q: 'Compare the computational cost of backpropagation with that of finite differences.', co: CO, k: 'K2',
      a: 'For n weights, finite differences need about 2n forward passes (O(n²) operations). Backpropagation needs one forward and one backward pass, the backward costing about the same as one or two forward passes, i.e. O(n). For a 784-100-10 network: 159 020 passes versus about 3.',
      tg: { q: 'Backprop vs finite differences cost.', a: '2n forward passes vs ~3 forward-pass cost; example numbers.' } },
    { q: 'Why must all deltas be computed before any weight is updated?', co: CO, k: 'K2',
      a: 'The hidden delta δ_j uses the output weights w_kj. If those weights were updated first, δ_j would be computed with the wrong (new) weights and would no longer be the gradient of E at the current point.',
      tg: { q: 'Ella deltas-um update-ku munnaadi yen kandupidikkanum?', a: 'δ_j pazhaya w_kj use pannanum; illaatti thappaana gradient.' } },
  ],
  partB: [
    { q: 'Derive the backpropagation weight-update rule for the output-layer weights of a two-layer sigmoid network with error E = ½ Σ_k (t_k − o_k)². Interpret each factor and relate the result to the delta rule.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Setup</b> <span class="mk">2 marks</span> ${T(R`net_k = \sum_j w_{kj}h_j + b_k,\ o_k = \sigma(net_k),\ E = \tfrac12\sum_k (t_k - o_k)^2`)}.</li>
        <li><b>Chain rule</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial E}{\partial w_{kj}} = \frac{\partial E}{\partial o_k}\frac{\partial o_k}{\partial net_k}\frac{\partial net_k}{\partial w_{kj}}`)}; ${T(R`\frac{\partial net_k}{\partial w_{kj}} = h_j`)}.</li>
        <li><b>Pieces</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial E}{\partial o_k} = -(t_k - o_k)`)} (only the k-th term contains o_k); ${T(R`\frac{\partial o_k}{\partial net_k} = o_k(1 - o_k)`)}.</li>
        <li><b>Result</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial E}{\partial w_{kj}} = -(t_k - o_k)o_k(1 - o_k)h_j = -\delta_k h_j`)}; ${T(R`\Delta w_{kj} = -\eta\frac{\partial E}{\partial w_{kj}} = \eta\,\delta_k h_j`)}.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> error × sensitivity of the unit × incoming signal; identical to the delta rule for one sigmoid unit (Topic 40) with h_j as its input.</li></ol>`,
      tg: { q: 'Output-layer weights-ku update rule derive panni factors-a explain pannunga; delta rule-oda sambandham.', a: 'Plan: setup → 3-link chain rule → ∂E/∂o = −(t − o), σ′ = o(1 − o), ∂net/∂w = h → δ_k define → Δw = η δ h → interpretation.' } },
    { q: 'Derive the backpropagation rule for the hidden-layer weights of a two-layer sigmoid network. Explain why a sum over the output units appears.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>First link</b> <span class="mk">2 marks</span> ${T(R`\frac{\partial E}{\partial w_{ji}} = \frac{\partial E}{\partial net_j}\,x_i`)}.</li>
        <li><b>Sum over paths</b> <span class="mk">4 marks</span> net_j affects E through h_j, which enters every net_k: ${T(R`\frac{\partial E}{\partial net_j} = \sum_k \frac{\partial E}{\partial net_k}\frac{\partial net_k}{\partial h_j}\frac{\partial h_j}{\partial net_j}`)}.</li>
        <li><b>Pieces</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial E}{\partial net_k} = -\delta_k,\ \frac{\partial net_k}{\partial h_j} = w_{kj},\ \frac{\partial h_j}{\partial net_j} = h_j(1 - h_j)`)}.</li>
        <li><b>Hidden delta</b> <span class="mk">2 marks</span> ${T(R`\delta_j = -\frac{\partial E}{\partial net_j} = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)}.</li>
        <li><b>Rule</b> <span class="mk">2 marks</span> ${T(R`\frac{\partial E}{\partial w_{ji}} = -\delta_j x_i,\ \Delta w_{ji} = \eta\,\delta_j x_i`)}. The sum appears because a hidden unit influences every output; the error flows back along the same weights.</li></ol>`,
      tg: { q: 'Hidden-layer weights-ku rule derive pannunga; outputs mela sum yen varudhu?', a: 'Plan: ∂E/∂net_j × x_i → multivariable chain rule (k mela sum) → −δ_k, w_kj, h(1 − h) → δ_j → Δw = η δ_j x_i → hidden unit ella outputs-ayum affect pannum.' } },
    { q: 'Write the backpropagation algorithm for a feed-forward network of sigmoid units (stochastic gradient-descent version). Explain the forward pass, the backward pass, the weight update, initialisation and termination.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Initialise</b> <span class="mk">2 marks</span> small random weights (e.g. ±0.05), learning rate η.</li>
        <li><b>Forward pass</b> <span class="mk">2 marks</span> for each example (x, t): compute h_j = σ(Σ w_ji x_i + b_j), o_k = σ(Σ w_kj h_j + b_k).</li>
        <li><b>Output deltas</b> <span class="mk">2 marks</span> ${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}.</li>
        <li><b>Hidden deltas</b> <span class="mk">2 marks</span> ${T(R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\delta_k`)} (with the old weights).</li>
        <li><b>Update</b> <span class="mk">2 marks</span> ${T(R`w_{kj} \mathrel{+}= \eta\,\delta_k h_j,\ w_{ji} \mathrel{+}= \eta\,\delta_j x_i`)}, biases with input 1.</li>
        <li><b>Termination and variants</b> <span class="mk">3 marks</span> repeat over epochs until the error on training (or validation) data is small or stops improving / a fixed number of epochs. Batch version: sum the gradients over all examples, update once per epoch. Deeper networks: repeat the hidden-delta step layer by layer.</li></ol>`,
      tg: { q: 'Sigmoid feed-forward network-ku backpropagation algorithm (stochastic) ezhudhi steps explain pannunga.', a: 'Plan: initialise → forward → output deltas → hidden deltas (pazhaya weights) → update (bias input 1) → stop condition, batch version, deep networks.' } },
    { q: 'A 1-1-1 network of sigmoid units has x = 2, target t = 1, w₁ = 0.5, b₁ = 0 (input → hidden), w₂ = 0.5, b₂ = 0 (hidden → output) and η = 1. Perform one complete backpropagation step: forward pass, error, deltas, gradients, updated weights and the new error. Verify ∂E/∂w₁ with a finite difference.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Forward</b> <span class="mk">3 marks</span> ${T(R`net_h = 1,\ h = 0.7311;\ net_o = 0.3655,\ o = 0.5904`)}.</li>
        <li><b>Error</b> <span class="mk">1 mark</span> ${T(R`E = \tfrac12(0.4096)^2 = 0.0839`)}.</li>
        <li><b>Output delta</b> <span class="mk">2 marks</span> ${T(R`\delta_o = 0.4096 \times 0.5904 \times 0.4096 = 0.0991`)}.</li>
        <li><b>Hidden delta</b> <span class="mk">2 marks</span> ${T(R`\delta_h = 0.7311 \times 0.2689 \times 0.5 \times 0.0991 = 0.00974`)}.</li>
        <li><b>Gradients</b> <span class="mk">2 marks</span> ${T(R`\partial E/\partial w_2 = -0.0724,\ \partial E/\partial b_2 = -0.0991,\ \partial E/\partial w_1 = -0.0195,\ \partial E/\partial b_1 = -0.0097`)}.</li>
        <li><b>Updates</b> <span class="mk">2 marks</span> ${T(R`w_2 = 0.5724,\ b_2 = 0.0991,\ w_1 = 0.5195,\ b_1 = 0.0097`)}.</li>
        <li><b>New error</b> <span class="mk">1 mark</span> ${T(R`o' = 0.6278,\ E' = 0.0693 < 0.0839`)}.</li>
        <li><b>Check</b> <span class="mk">2 marks</span> ${T(R`\frac{E(0.501) - E(0.499)}{0.002} = \frac{0.08387552 - 0.08391447}{0.002} = -0.019475 \approx -0.019476`)}.</li></ol>`,
      tg: { q: '1-1-1 network-la oru full backpropagation step, finite-difference check-oda.', a: 'Plan: forward (0.7311, 0.5904) → E 0.0839 → δ_o 0.0991 → δ_h 0.00974 → gradients → updates → E′ 0.0693 → centred difference −0.019475.' } },
    { q: 'For the 2-2-2 sigmoid network with x = (1, 0.5), t = (1, 0), W₁ = [[0.2, 0.4], [−0.3, 0.1]], b₁ = (0.1, 0.2), W₂ = [[0.5, −0.4], [0.3, 0.6]], b₂ = (0.1, −0.1), compute the forward pass, the output and hidden deltas and all weight gradients. Explain why ∂E/∂w(h₁←x₁) is small.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Hidden</b> <span class="mk">3 marks</span> ${T(R`net = (0.5, -0.05),\ h = (0.62246, 0.48750)`)}.</li>
        <li><b>Output</b> <span class="mk">3 marks</span> ${T(R`net = (0.21623, 0.37924),\ o = (0.55385, 0.59369),\ E = 0.27576`)}.</li>
        <li><b>Output deltas</b> <span class="mk">2 marks</span> ${T(R`\delta_1 = 0.44615 \times 0.24710 = 0.11024,\ \delta_2 = -0.59369 \times 0.24122 = -0.14321`)}.</li>
        <li><b>Hidden deltas</b> <span class="mk">3 marks</span> back-sums ${T(R`0.01216,\ -0.13002`)}; ${T(R`\delta_{h} = (0.23500 \times 0.01216,\ 0.24984 \times (-0.13002)) = (0.00286,\ -0.03249)`)}.</li>
        <li><b>Gradients</b> <span class="mk">2 marks</span> ${T(R`\partial E/\partial W_2 = \begin{pmatrix}-0.06862 & -0.05374\\ 0.08914 & 0.06982\end{pmatrix},\ \partial E/\partial W_1 = \begin{pmatrix}-0.00286 & -0.00143\\ 0.03249 & 0.01624\end{pmatrix}`)}.</li>
        <li><b>Explanation</b> <span class="mk">2 marks</span> path via o₁ = −0.01295, via o₂ = +0.01010: o₁ wants h₁ larger, o₂ wants it smaller, so the two paths nearly cancel.</li></ol>`,
      tg: { q: '2-2-2 network-ku forward pass, deltas, gradients; ∂E/∂w(h₁←x₁) yen chinnadhu?', a: 'Plan: h → o, E → δ_o → back-sums → δ_h → gradient matrices → rendu paths ethir signs, cancel.' } },
    { q: 'Derive the matrix form of backpropagation for an L-layer network with z⁽ˡ⁾ = W⁽ˡ⁾a⁽ˡ⁻¹⁾ + b⁽ˡ⁾ and a⁽ˡ⁾ = f(z⁽ˡ⁾). State the dimensions of every quantity and relate the sign convention to Mitchell\'s δ.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${T(R`\delta^{(l)} = \partial E/\partial z^{(l)}`)} (an n_l × 1 vector) = −(Mitchell δ).</li>
        <li><b>Output layer</b> <span class="mk">2 marks</span> ${T(R`\delta^{(L)}_k = \frac{\partial E}{\partial a_k}f'(z_k) \Rightarrow \delta^{(L)} = \nabla_a E \odot f'(z^{(L)})`)}.</li>
        <li><b>Recursion</b> <span class="mk">4 marks</span> ${T(R`\delta^{(l)}_j = \sum_k \frac{\partial E}{\partial z^{(l+1)}_k}\frac{\partial z^{(l+1)}_k}{\partial z^{(l)}_j} = \sum_k \delta^{(l+1)}_k W^{(l+1)}_{kj} f'(z^{(l)}_j)`)} ⇒ ${T(R`\delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)})`)}.</li>
        <li><b>Gradients</b> <span class="mk">2 marks</span> ${T(R`\partial z^{(l)}_j/\partial W^{(l)}_{ji} = a^{(l-1)}_i \Rightarrow \partial E/\partial W^{(l)} = \delta^{(l)}(a^{(l-1)})^T,\ \partial E/\partial b^{(l)} = \delta^{(l)}`)}.</li>
        <li><b>Dimensions and update</b> <span class="mk">3 marks</span> W⁽ˡ⁾: n_l × n_(l−1); (W⁽ˡ⁺¹⁾)ᵀδ⁽ˡ⁺¹⁾: n_l × 1; outer product n_l × n_(l−1). Update ${T(R`W^{(l)} \leftarrow W^{(l)} - \eta\,\delta^{(l)}(a^{(l-1)})^T`)}, the same numbers as w += η δ x with Mitchell's sign.</li></ol>`,
      tg: { q: 'L-layer network-ku matrix form derive panni dimensions, sign convention sollunga.', a: 'Plan: δ = ∂E/∂z define → output δ → recursion with Wᵀ (chain rule) → gradient δ aᵀ → shapes → update minus sign, Mitchell-oda opposite.' } },
    { q: 'Show that for a softmax output layer with cross-entropy loss the output delta is o − t. Compare with a sigmoid output trained with squared error, using t = 1 and net = −6 as an example.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Softmax slope</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial o_m}{\partial z_k} = o_m([m = k] - o_k)`)}.</li>
        <li><b>Chain rule</b> <span class="mk">4 marks</span> ${T(R`\frac{\partial E}{\partial z_k} = \sum_m -\frac{t_m}{o_m}o_m([m = k] - o_k) = -t_k + o_k\sum_m t_m = o_k - t_k`)}.</li>
        <li><b>Example</b> <span class="mk">2 marks</span> z = (2, 1, 0), t = (1, 0, 0): o = (0.6652, 0.2447, 0.0900), δ = (−0.3348, 0.2447, 0.0900).</li>
        <li><b>Comparison</b> <span class="mk">4 marks</span> squared error, sigmoid: net = −6 → o = 0.0025, ${T(R`\delta = (0.9975)(0.0025)(0.9975) = 0.0025`)}: a confidently wrong unit hardly learns (saturation). With cross-entropy the delta is o − t = −0.9975: full correction. Hence classifiers use cross-entropy.</li></ol>`,
      tg: { q: 'Softmax + cross-entropy-ku output delta o − t nu kaattunga; sigmoid + squared error-oda compare (t = 1, net = −6).', a: 'Plan: softmax slope → chain rule, t sum = 1 → o − t → example → net = −6-la 0.0025 vs 0.9975 → saturation explanation.' } },
    { q: 'Explain gradient checking. Derive the truncation errors of the forward and centred differences, discuss round-off error and the choice of ε, and write a Python function that checks every weight of a network.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> compare backprop gradients with numerical slopes of E; a relative difference ${T(R`\frac{|g_n - g_b|}{|g_n| + |g_b|}`)} below 1e-7 means correct code, above 1e-4 means a bug.</li>
        <li><b>Truncation</b> <span class="mk">4 marks</span> Taylor: ${T(R`E(w \pm \varepsilon) = E \pm \varepsilon E' + \tfrac{\varepsilon^2}{2}E'' \pm \tfrac{\varepsilon^3}{6}E''' + \dots`)}; forward difference ${T(R`= E' + \tfrac{\varepsilon}{2}E'' + \dots`)} (error ∝ ε); centred ${T(R`= E' + \tfrac{\varepsilon^2}{6}E''' + \dots`)} (error ∝ ε²).</li>
        <li><b>Round-off and ε</b> <span class="mk">3 marks</span> E(w ± ε) are known to about 16 digits; their difference loses accuracy as ε → 0 (error ∝ 1e-16/ε). Tiny network: ε = 1 → rel 0.048, ε = 1e-5 → 2.7e-11, ε = 1e-15 → 1.0. Use ε ≈ 1e-3 to 1e-6.</li>
        <li><b>Python</b> <span class="mk">4 marks</span> <code>for P, G in zip(params, grads): for idx in np.ndindex(P.shape): old = P[idx]; P[idx] = old + eps; Ep = error(...); P[idx] = old - eps; Em = error(...); P[idx] = old; worst = max(worst, abs((Ep - Em) / (2*eps) - G[idx]))</code>; return worst. Use it on a small network, then switch it off for training.</li></ol>`,
      tg: { q: 'Gradient checking explain; forward, centred truncation errors derive; round-off, ε choice; Python function.', a: 'Plan: idea + thresholds → Taylor expansion → ε vs ε² → round-off example numbers → np.ndindex loop code.' } },
    { q: 'Explain backpropagation using a computational graph. Show how the chain rule along a path and the sum over paths give ∂E/∂w for an output weight and for a hidden weight of a 2-2-2 network, and explain why backpropagation is much cheaper than computing each path separately or using finite differences.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Graph</b> <span class="mk">2 marks</span> nodes for each net, activation and the error; edges labelled by local derivatives (w, σ′ = o(1 − o), −(t − o)).</li>
        <li><b>One path</b> <span class="mk">3 marks</span> output weight: ${T(R`\frac{\partial E}{\partial w_{kj}} = -(t_k - o_k)\cdot o_k(1 - o_k)\cdot h_j`)}; example w(o₁←h₁): −0.44615 × 0.24710 × 0.62246 = −0.06862.</li>
        <li><b>Sum over paths</b> <span class="mk">3 marks</span> hidden weight w(h₁←x₁): via o₁ −0.01295, via o₂ +0.01010, total −0.00286.</li>
        <li><b>Reuse</b> <span class="mk">3 marks</span> the common part of all paths through a unit is its δ; computing δ once per unit and reusing it for every weight below avoids the exponential number of paths in deep networks.</li>
        <li><b>Cost</b> <span class="mk">2 marks</span> backprop ≈ 1 forward + 1 backward pass (O(n)); finite differences ≈ 2n forward passes (O(n²)): 159 020 passes for a 784-100-10 network.</li></ol>`,
      tg: { q: 'Computational graph vechu backpropagation explain; path product, paths sum; yen cheap?', a: 'Plan: graph → output weight oru path (−0.06862) → hidden weight rendu paths (−0.00286) → δ reuse → cost comparison.' } },
    { q: 'Write a Python (numpy) program that implements backpropagation for a two-layer sigmoid network, checks the gradients numerically and trains the network on XOR. Explain how each line corresponds to the δ formulas and describe the expected loss curve.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Forward</b> <span class="mk">2 marks</span> <code>h = sigmoid(W1 @ x + b1); o = sigmoid(W2 @ h + b2)</code>.</li>
        <li><b>Deltas</b> <span class="mk">4 marks</span> <code>delta_k = (t - o) * o * (1 - o)</code> ↔ δ_k; <code>delta_j = h * (1 - h) * (W2.T @ delta_k)</code> ↔ δ_j (W2.T sums over k).</li>
        <li><b>Gradients and update</b> <span class="mk">3 marks</span> <code>gW2 = -np.outer(delta_k, h)</code>, <code>gW1 = -np.outer(delta_j, x)</code>, <code>gb = -delta</code>; <code>W -= eta * gW</code>.</li>
        <li><b>Gradient check</b> <span class="mk">3 marks</span> nudge every entry by ±1e-5, compare (E⁺ − E⁻)/(2ε) with the gradient; max difference ≈ 4e-12 for the 2-2-2 network.</li>
        <li><b>XOR training and curve</b> <span class="mk">3 marks</span> 2-3-1 network, η = 1, 2000 batch epochs: E = 0.586 → 0.499 (epoch 100, plateau) → 0.031 (500) → 0.0017 (2000); outputs 0.015, 0.971, 0.970, 0.038. The curve is flat at first, then drops sharply once the hidden units learn useful features, then flattens near 0.</li></ol>`,
      tg: { q: 'numpy backprop program, gradient check, XOR training; lines-a δ formulas-oda match panni loss curve describe pannunga.', a: 'Plan: forward → delta_k, delta_j (W2.T) → outer-product gradients → ±eps check → XOR numbers → flat, drop, flat curve.' } },
  ],
};

/* ---------- Animations ---------- */
const chainPic = (stage, labs) => {
  const v = stage >= 1;
  const top = `<div class="pickrow" style="align-items:center;gap:4px;flex-wrap:wrap">${cbox('x', '2', '#0f766e')}${carr('×w₁ = 0.5')}${cbox('net_h', v ? '1.0000' : '?', '#2e44b8')}${carr('σ')}${cbox('h', v ? '0.7311' : '?', '#2e44b8')}${carr('×w₂ = 0.5')}${cbox('net_o', v ? '0.3655' : '?', '#6d4bc2')}${carr('σ')}${cbox('o', v ? '0.5904' : '?', '#6d4bc2')}${carr('½(t − o)²')}${cbox('E', v ? '0.0839' : '?', '#c9403a')}</div>`;
  const L = labs || [];
  const bot = stage >= 2 ? `<div class="pickrow" style="align-items:center;gap:4px;flex-wrap:wrap;margin-top:8px">${cbox('∂E/∂w₁', L[5] || '…', '#d97706', !!L[5])}${carr(stage >= 6 ? '×x = 2' : '', true)}${cbox('∂E/∂net_h', L[4] || '…', '#c9403a', !!L[4])}${carr(stage >= 5 ? '×h(1−h) = 0.1966' : '', true)}${cbox('∂E/∂h', L[3] || '…', '#c9403a', !!L[3])}${carr(stage >= 4 ? '×w₂ = 0.5' : '', true)}${cbox('∂E/∂net_o', L[2] || '…', '#c9403a', !!L[2])}${carr(stage >= 3 ? '×o(1−o) = 0.2418' : '', true)}${cbox('∂E/∂o', L[1] || '…', '#c9403a', !!L[1])}${carr('', true)}${cbox('E', '1', '#c9403a')}</div>` : '';
  return `<div><div class="lhead">${L2s('Forward (top) and backward (bottom) along the chain', 'Chain-la forward (mela), backward (keezha)')}</div>${top}${bot}</div>`;
};
const ANIMS = {
  /* NEW WORD: computational graph. Local slopes multiplied backwards along the 1-1-1 chain */
  chainpath(el){
    const lines = [T(R`x = 2,\ t = 1,\ w_1 = w_2 = 0.5,\ b_1 = b_2 = 0`), T(R`\text{forward: } h = \sigma(1) = 0.7311,\ o = \sigma(0.3655) = 0.5904,\ E = 0.0839`),
      T(R`\frac{\partial E}{\partial o} = -(t - o) = -0.4096`), T(R`\times\ \frac{\partial o}{\partial net_o} = o(1 - o) = 0.2418\ \Rightarrow\ -0.0991 = -\delta_o`),
      T(R`\times\ \frac{\partial net_o}{\partial h} = w_2 = 0.5\ \Rightarrow\ -0.0495`), T(R`\times\ \frac{\partial h}{\partial net_h} = h(1 - h) = 0.1966\ \Rightarrow\ -0.00974 = -\delta_h`),
      T(R`\times\ \frac{\partial net_h}{\partial w_1} = x = 2\ \Rightarrow\ \frac{\partial E}{\partial w_1} = -0.0195`), T(R`\text{branch: } \frac{\partial E}{\partial w_2} = -\delta_o \cdot h = -0.0991 \times 0.7311 = -0.0724`),
      T(R`\text{check: } \frac{E(0.501) - E(0.499)}{0.002} = -0.019475\ \checkmark`)];
    const P = (lab, v, c, hot) => lv(lab, L2s('running product so far', 'ippo varaikkum product'), v, c, hot);
    const fr = (stage, on, labs, vars, cap) => ({ pic: chainPic(stage, labs), on, upto: on + 1, vars, cap });
    const frames = [
      fr(0, 0, [], [lv('x', L2s('input', 'input'), '2', L2s('given', 'kuduthadhu')), lv('t', L2s('target', 'target'), '1', L2s('given', 'kuduthadhu')), lv('w₁, w₂', L2s('the two weights', 'rendu weights'), '0.5, 0.5', L2s('given', 'kuduthadhu'))],
        ['The network as a chain of small steps: multiply by w₁, sigmoid, multiply by w₂, sigmoid, compare with t. We want ∂E/∂w₁: how E reacts to a nudge of the first weight.', 'Network chinna steps-oda chain-aa: w₁-aal multiply, sigmoid, w₂-aal multiply, sigmoid, t-oda compare. ∂E/∂w₁ venum: first weight-a konjam nagatthinaa E epdi react pannum.']),
      fr(1, 1, [], [lv('h', L2s('hidden output', 'hidden output'), '0.7311', 'σ(0.5 × 2)'), lv('o', L2s('network output', 'network output'), '0.5904', 'σ(0.5 × 0.7311)'), lv('E', L2s('error', 'error'), '0.0839', '½(1 − 0.5904)²', true)],
        ['Forward pass first: every box gets its value. The backward pass needs these numbers (h, o) for the local slopes.', 'Modhalla forward pass: ovvoru box-kkum value varum. Local slopes-ku backward pass-ku indha numbers (h, o) venum.']),
      fr(2, 2, [null, '−0.4096'], [lv('∂E/∂o', L2s('slope of the error in o', 'o-la error slope'), '−0.4096', '−(1 − 0.5904)', true)],
        ['Start at the end. E = ½(t − o)², so ∂E/∂o = −(t − o) = <b>−0.4096</b>: increasing o would lower E.', 'Kadaisiyila start. E = ½(t − o)², so ∂E/∂o = −(t − o) = <b>−0.4096</b>: o-a yetthinaa E kuraiyum.']),
      fr(3, 3, [null, '−0.4096', '−0.0991'], [lv('o(1 − o)', L2s('local slope of the output sigmoid', 'output sigmoid local slope'), '0.2418', '0.5904 × 0.4096'), P('∂E/∂net_o', '−0.0991', '−0.4096 × 0.2418', true)],
        ['Multiply by the output sigmoid slope o(1 − o) = 0.2418: ∂E/∂net_o = <b>−0.0991</b>. Flip the sign and you have the output delta δ_o = 0.0991.', 'Output sigmoid slope o(1 − o) = 0.2418-aal multiply: ∂E/∂net_o = <b>−0.0991</b>. Sign maathinaa output delta δ_o = 0.0991.']),
      fr(4, 4, [null, '−0.4096', '−0.0991', '−0.0495'], [lv('w₂', L2s('local slope of net_o in h', 'h-la net_o local slope'), '0.5', L2s('the weight on the path', 'path-la weight')), P('∂E/∂h', '−0.0495', '−0.0991 × 0.5', true)],
        ['Step back over the weight w₂: net_o = w₂h, so the local slope is w₂ = 0.5. ∂E/∂h = <b>−0.0495</b>. The error signal travels back along the same wire.', 'w₂ weight-a thaandi pinnaadi: net_o = w₂h, so local slope w₂ = 0.5. ∂E/∂h = <b>−0.0495</b>. Error signal adhe wire vazhiya pinnaadi pogudhu.']),
      fr(5, 5, [null, '−0.4096', '−0.0991', '−0.0495', '−0.00974'], [lv('h(1 − h)', L2s('local slope of the hidden sigmoid', 'hidden sigmoid local slope'), '0.1966', '0.7311 × 0.2689'), P('∂E/∂net_h', '−0.00974', '−0.0495 × 0.1966', true)],
        ['Through the hidden sigmoid: × h(1 − h) = 0.1966 gives <b>−0.00974</b> = −δ_h. This is the hidden delta: the hidden unit got its "error" without having a target.', 'Hidden sigmoid vazhiya: × h(1 − h) = 0.1966 → <b>−0.00974</b> = −δ_h. Idhu hidden delta: target illaamale hidden unit-ku "error" kidaichudhu.']),
      fr(6, 6, [null, '−0.4096', '−0.0991', '−0.0495', '−0.00974', '−0.0195'], [lv('x', L2s('local slope of net_h in w₁', 'w₁-la net_h local slope'), '2', L2s('the input on the path', 'path-la input')), P('∂E/∂w₁', '−0.0195', '−0.00974 × 2', true)],
        ['Last link: net_h = w₁x, so × x = 2. <b>∂E/∂w₁ = −0.0195</b>. Five local slopes multiplied: (−0.4096)(0.2418)(0.5)(0.1966)(2).', 'Kadaisi link: net_h = w₁x, so × x = 2. <b>∂E/∂w₁ = −0.0195</b>. Anju local slopes multiply: (−0.4096)(0.2418)(0.5)(0.1966)(2).']),
      fr(6, 7, [null, '−0.4096', '−0.0991', '−0.0495', '−0.00974', '−0.0195'], [P('∂E/∂net_o', '−0.0991', L2s('reused, not recomputed', 'reuse, thirumba kandupidikkala')), lv('∂E/∂w₂', L2s('gradient of the output weight', 'output weight gradient'), '−0.0724', '−0.0991 × 0.7311', true)],
        ['For w₂ we <b>reuse</b> ∂E/∂net_o = −0.0991 and multiply by its input h = 0.7311: ∂E/∂w₂ = <b>−0.0724</b>. Reusing shared pieces is what makes backprop fast.', 'w₂-ku ∂E/∂net_o = −0.0991-a <b>reuse</b> panni adhoda input h = 0.7311-aal multiply: ∂E/∂w₂ = <b>−0.0724</b>. Share aagura pieces-a reuse pannradhu dhaan backprop-a vegamaakkudhu.']),
      fr(6, 8, [null, '−0.4096', '−0.0991', '−0.0495', '−0.00974', '−0.0195'], [lv('E(0.501)', L2s('error with w₁ a bit bigger', 'w₁ konjam periyadhaa irukkum bodhu error'), '0.08387552', L2s('forward pass', 'forward pass')), lv('E(0.499)', L2s('error with w₁ a bit smaller', 'w₁ konjam chinnadhaa irukkum bodhu error'), '0.08391447', L2s('forward pass', 'forward pass')), lv(L2s('numeric slope', 'numeric slope'), L2s('centred difference', 'centred difference'), '−0.019475', '(0.08387552 − 0.08391447) ÷ 0.002', true)],
        ['Check by brute force: nudge w₁ by ±0.001 and re-run the forward pass. The slope −0.019475 matches the path product −0.019476 ✓.', 'Brute force check: w₁-a ±0.001 nagatthi forward pass thirumba odunga. Slope −0.019475 path product −0.019476-oda match ✓.']),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: delta. Forward pass then deltas flowing backwards in the 2-2-2 network */
  deltaflow(el){
    const D = N2;
    const lines = [T(R`h = \sigma(W_1x + b_1) = (0.62246,\ 0.48750)`), T(R`o = \sigma(W_2h + b_2) = (0.55385,\ 0.59369),\ E = 0.27576`),
      T(R`\delta_o = (t - o)\,o(1 - o) = (0.11024,\ -0.14321)`), T(R`h_1:\ 0.5(0.11024) + 0.3(-0.14321) = 0.01216`), T(R`h_2:\ -0.4(0.11024) + 0.6(-0.14321) = -0.13002`),
      T(R`\delta_{h_1} = 0.23500 \times 0.01216 = 0.00286`), T(R`\delta_{h_2} = 0.24984 \times (-0.13002) = -0.03249`), T(R`\frac{\partial E}{\partial w} = -\delta_{\text{to}} \times \text{input}_{\text{from}}`)];
    const wl = { 'h1←x1': 0.2, 'h1←x2': 0.4, 'h2←x1': -0.3, 'h2←x2': 0.1, 'o1←h1': 0.5, 'o1←h2': -0.4, 'o2←h1': 0.3, 'o2←h2': 0.6 };
    const baseEdges = () => Object.fromEntries(Object.entries(wl).map(([k, v]) => [k, { lab: String(v) }]));
    const V5 = x => f5(x);
    const pic = (st) => {
      const val = { x1: '1', x2: '0.5' }, sub = {}, col = { x1: '#0f766e', x2: '#0f766e', h1: '#98a2b3', h2: '#98a2b3', o1: '#98a2b3', o2: '#98a2b3' }, edges = baseEdges();
      if (st >= 0){ val.h1 = f3(D.h[0]); val.h2 = f3(D.h[1]); col.h1 = col.h2 = '#2e44b8'; ['h1←x1', 'h1←x2', 'h2←x1', 'h2←x2'].forEach(k => { edges[k].col = '#2e44b8'; edges[k].w = 3; }); }
      if (st >= 1){ val.o1 = f3(D.o[0]); val.o2 = f3(D.o[1]); col.o1 = col.o2 = '#2e44b8'; ['o1←h1', 'o1←h2', 'o2←h1', 'o2←h2'].forEach(k => { edges[k].col = '#2e44b8'; edges[k].w = 3; }); }
      if (st >= 2){ col.o1 = col.o2 = '#c9403a'; sub.o1 = `δ=${V5(D.dk[0])}`; sub.o2 = `δ=${V5(D.dk[1])}`; }
      if (st >= 3){ edges['o1←h1'] = { lab: '0.5·δ', col: '#c9403a', w: 4 }; edges['o2←h1'] = { lab: '0.3·δ', col: '#c9403a', w: 4 }; sub.h1 = `Σ=${V5(D.back[0])}`; }
      if (st >= 4){ edges['o1←h2'] = { lab: '−0.4·δ', col: '#c9403a', w: 4 }; edges['o2←h2'] = { lab: '0.6·δ', col: '#c9403a', w: 4 }; sub.h2 = `Σ=${V5(D.back[1])}`; }
      if (st >= 5){ col.h1 = col.h2 = '#c9403a'; sub.h1 = `δ=${V5(D.dj[0])}`; sub.h2 = `δ=${V5(D.dj[1])}`; }
      if (st >= 6){ [0, 1].forEach(j => [0, 1].forEach(i => { edges[`h${j + 1}←x${i + 1}`] = { lab: V5(D.gW1[j][i]), col: '#d97706', w: 3 }; })); [0, 1].forEach(k => [0, 1].forEach(j => { edges[`o${k + 1}←h${j + 1}`] = { lab: V5(D.gW2[k][j]), col: '#d97706', w: 3 }; })); }
      return netSVG({ val, sub, col, edges, back: st >= 3 && st < 6, right: st >= 1 ? 'E = 0.27576' : '' });
    };
    const frames = [
      { pic: pic(0), on: 0, upto: 1, vars: [lv('x', L2s('inputs', 'inputs'), '(1, 0.5)', L2s('given', 'kuduthadhu')), lv('h', L2s('hidden outputs', 'hidden outputs'), '(0.62246, 0.48750)', 'σ(0.5), σ(−0.05)', true)], cap: ['Forward pass, layer 1 (blue): net = (0.2 + 0.2 + 0.1, −0.3 + 0.05 + 0.2) = (0.5, −0.05), so h = (0.62246, 0.48750).', 'Forward pass, layer 1 (blue): net = (0.2 + 0.2 + 0.1, −0.3 + 0.05 + 0.2) = (0.5, −0.05), so h = (0.62246, 0.48750).'] },
      { pic: pic(1), on: 1, upto: 2, vars: [lv('o', L2s('network outputs', 'network outputs'), '(0.55385, 0.59369)', 'σ(0.21623), σ(0.37924)', true), lv('t', L2s('targets', 'targets'), '(1, 0)', L2s('given', 'kuduthadhu')), lv('E', L2s('error', 'error'), '0.27576', '½(0.44615² + 0.59369²)')], cap: ['Forward pass, layer 2: o = (0.55385, 0.59369). o₁ is too small (target 1), o₂ is too big (target 0). E = 0.27576.', 'Forward pass, layer 2: o = (0.55385, 0.59369). o₁ romba chinnadhu (target 1), o₂ romba periyadhu (target 0). E = 0.27576.'] },
      { pic: pic(2), on: 2, upto: 3, vars: [lv('δo₁', L2s('output delta 1', 'output delta 1'), '0.11024', '0.44615 × 0.24710', true), lv('δo₂', L2s('output delta 2', 'output delta 2'), '−0.14321', '−0.59369 × 0.24122', true)], cap: ['Backward pass begins at the outputs (red): δ = (t − o)·o(1 − o). Positive δ₁: "raise o₁". Negative δ₂: "lower o₂".', 'Backward pass outputs-la start (red): δ = (t − o)·o(1 − o). Positive δ₁: "o₁-a yetthu". Negative δ₂: "o₂-a kuraikku".'] },
      { pic: pic(3), on: 3, upto: 4, vars: [lv('Σ at h₁', L2s('weighted sum of the output deltas reaching h₁', 'h₁-ku varra output deltas weighted sum'), '0.01216', '0.05512 − 0.04296', true)], cap: ['Each output delta travels back along its wire, multiplied by the weight. At h₁: 0.5 × 0.11024 + 0.3 × (−0.14321) = <b>0.01216</b>. The two signals nearly cancel.', 'Ovvoru output delta-vum adhoda wire vazhiya weight-aal multiply aagi pinnaadi pogum. h₁-la: 0.5 × 0.11024 + 0.3 × (−0.14321) = <b>0.01216</b>. Rendu signals kittatthatta cancel.'] },
      { pic: pic(4), on: 4, upto: 5, vars: [lv('Σ at h₁', L2s('back-sum of h₁', 'h₁ back-sum'), '0.01216', ''), lv('Σ at h₂', L2s('back-sum of h₂', 'h₂ back-sum'), '−0.13002', '−0.04410 − 0.08593', true)], cap: ['At h₂: −0.4 × 0.11024 + 0.6 × (−0.14321) = <b>−0.13002</b>. Here both signals push the same way, so the sum is large.', 'h₂-la: −0.4 × 0.11024 + 0.6 × (−0.14321) = <b>−0.13002</b>. Inga rendu signals-um ore pakkam push pannum, so sum periyadhu.'] },
      { pic: pic(5), on: [5, 6], upto: 7, vars: [lv('δh₁', L2s('hidden delta 1', 'hidden delta 1'), '0.00286', '0.23500 × 0.01216', true), lv('δh₂', L2s('hidden delta 2', 'hidden delta 2'), '−0.03249', '0.24984 × (−0.13002)', true)], cap: ['Multiply each back-sum by the unit\'s own slope h(1 − h): δ(h₁) = <b>0.00286</b>, δ(h₂) = <b>−0.03249</b>. Every unit now has its error signal.', 'Ovvoru back-sum-ayum unit-oda sondha slope h(1 − h)-aal multiply: δ(h₁) = <b>0.00286</b>, δ(h₂) = <b>−0.03249</b>. Ippo ovvoru unit-kkum error signal irukku.'] },
      { pic: pic(6), on: 7, upto: 8, vars: [lv('∂E/∂w(o₁←h₁)', L2s('output-layer gradient', 'output-layer gradient'), '−0.06862', '−0.11024 × 0.62246'), lv('∂E/∂w(h₂←x₂)', L2s('hidden-layer gradient', 'hidden-layer gradient'), '0.01624', '−(−0.03249) × 0.5', true)], cap: ['All 8 gradients (orange) are now one multiplication each: −δ of the receiving unit × the input along the wire. Gradient descent then moves every weight against its gradient.', 'Ella 8 gradients-um (orange) ippo ovvonnum oru multiplication: vaangura unit-oda −δ × wire vazhiya varra input. Appuram gradient descent ovvoru weight-ayum adhoda gradient-ku ethira nagatthum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: backprop() of PY_BP on the tiny network */
  codetrace(el){
    const code = PY_BP.split('\n').map(esc);
    const L = { defs: 2, defb: 5, h: 6, o: 7, dO: 8, dH: 9, g2: 10, g1: 11, ret: 12, call: 14, pr: 15 };
    const pic = (st, out) => `<div>${chainPic(st >= 2 ? 1 : 0)}<div class="lhead" style="margin-top:8px">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div>`;
    const A = lv('x, t, w1, w2', L2s('the arguments', 'arguments'), '2.0, 1.0, 0.5, 0.5', L2s('from the call', 'call-la irundhu'));
    const H = lv('h', L2s('hidden output', 'hidden output'), '0.73106', 'sigmoid(0.5 × 2.0)');
    const O = lv('o', L2s('network output', 'network output'), '0.59038', 'sigmoid(0.5 × 0.73106)');
    const DO = lv('d_o', L2s('output delta', 'output delta'), '0.09906', '0.40962 × 0.59038 × 0.40962');
    const DH = lv('d_h', L2s('hidden delta', 'hidden delta'), '0.00974', '0.73106 × 0.26894 × 0.5 × 0.09906');
    const G2 = lv('g2', L2s('∂E/∂w2', '∂E/∂w2'), '−0.07242', '−0.09906 × 0.73106');
    const G1 = lv('g1', L2s('∂E/∂w1', '∂E/∂w1'), '−0.01948', '−0.00974 × 2.0');
    const hot = o => Object.assign({}, o, { hot: true });
    const f = (on, st, out, vars, cap) => ({ on, pic: pic(st, out), vars, cap });
    const frames = [
      f(L.defs, 0, '', [], ['<code>def sigmoid</code> only defines the squashing function 1 / (1 + e^(−z)). Nothing runs yet.', '<code>def sigmoid</code> squashing function 1 / (1 + e^(−z))-a define mattum pannudhu. Innum edhuvum run aagala.']),
      f(L.defb, 0, '', [], ['<code>def backprop</code> defines the backward pass for the 1-1-1 network (biases 0).', '<code>def backprop</code> 1-1-1 network-ku (biases 0) backward pass-a define pannudhu.']),
      f(L.call, 0, '', [hot(A)], ['The call: x = 2.0, t = 1.0, w1 = 0.5, w2 = 0.5 — the tiny network of the slides.', 'Call: x = 2.0, t = 1.0, w1 = 0.5, w2 = 0.5 — slides-la paatha tiny network.']),
      f(L.h, 2, '', [A, hot(H)], ['Forward, hidden unit: <code>h = sigmoid(0.5 * 2.0)</code> = σ(1) = <b>0.73106</b>.', 'Forward, hidden unit: <code>h = sigmoid(0.5 * 2.0)</code> = σ(1) = <b>0.73106</b>.']),
      f(L.o, 2, '', [H, hot(O)], ['Forward, output unit: <code>o = sigmoid(0.5 * 0.73106)</code> = σ(0.36553) = <b>0.59038</b>.', 'Forward, output unit: <code>o = sigmoid(0.5 * 0.73106)</code> = σ(0.36553) = <b>0.59038</b>.']),
      f(L.dO, 2, '', [O, hot(DO)], ['Output delta: (t − o)·o·(1 − o) = 0.40962 × 0.59038 × 0.40962 = <b>0.09906</b>.', 'Output delta: (t − o)·o·(1 − o) = 0.40962 × 0.59038 × 0.40962 = <b>0.09906</b>.']),
      f(L.dH, 2, '', [H, DO, hot(DH)], ['Hidden delta: h(1 − h)·w2·d_o = 0.73106 × 0.26894 × 0.5 × 0.09906 = <b>0.00974</b>. One output, so the sum over k has one term.', 'Hidden delta: h(1 − h)·w2·d_o = 0.73106 × 0.26894 × 0.5 × 0.09906 = <b>0.00974</b>. Oru output, so k mela sum-la oru term.']),
      f(L.g2, 2, '', [DO, H, hot(G2)], ['Gradient of the output weight: −d_o × (its input h) = <b>−0.07242</b>.', 'Output weight gradient: −d_o × (adhoda input h) = <b>−0.07242</b>.']),
      f(L.g1, 2, '', [DH, A, G2, hot(G1)], ['Gradient of the hidden weight: −d_h × (its input x) = <b>−0.01948</b>.', 'Hidden weight gradient: −d_h × (adhoda input x) = <b>−0.01948</b>.']),
      f(L.ret, 2, '', [G1, G2], ['<code>return g1, g2</code> hands both gradients back to the caller.', '<code>return g1, g2</code> rendu gradients-ayum call pannavangalukku thirumba kudukkum.']),
      f(L.pr, 2, '-0.01948 -0.07242', [hot(G1), hot(G2)], ['Printed: <b>-0.01948 -0.07242</b> — the same numbers as the path products and the hand table. Both negative: increasing either weight lowers the error.', 'Print aanadhu: <b>-0.01948 -0.07242</b> — path products, hand table-oda adhe numbers. Rendum negative: endha weight-a yetthinaalum error kuraiyum.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Chain rule over paths', R`\frac{\partial E}{\partial w} = \sum_{\text{paths } w \to E}\ \prod_{\text{links}} \frac{\partial(\text{out})}{\partial(\text{in})}`, 'Multiply the local derivatives along each path from the weight to E, then add the paths.'],
  ['Output delta (sigmoid, squared error)', R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`, 'Error of the output times the slope of its sigmoid; δ = −∂E/∂net.'],
  ['Hidden delta', R`\delta_j = h_j(1 - h_j)\sum_k w_{kj}\,\delta_k`, 'Own slope times the weighted sum of the deltas of the units it feeds.'],
  ['Gradient and update', R`\frac{\partial E}{\partial w_{ji}} = -\delta_j x_i,\qquad \Delta w_{ji} = \eta\,\delta_j x_i,\qquad \Delta b_j = \eta\,\delta_j`, 'Delta of the receiving unit times the input along the weight; a bias has input 1.'],
  ['Matrix form (L layers)', R`\delta^{(L)} = \nabla_a E \odot f'(z^{(L)}),\ \ \delta^{(l)} = (W^{(l+1)})^T\delta^{(l+1)} \odot f'(z^{(l)}),\ \ \frac{\partial E}{\partial W^{(l)}} = \delta^{(l)}(a^{(l-1)})^T`, 'Here δ = +∂E/∂z (opposite sign to Mitchell); update W ← W − η δ aᵀ.'],
  ['Softmax + cross-entropy', R`E = -\sum_k t_k \ln o_k,\qquad \frac{\partial E}{\partial z_k} = o_k - t_k`, 'No o(1 − o) factor: big mistakes give big corrections.'],
  ['Gradient check', R`\frac{\partial E}{\partial w} \approx \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon},\qquad \text{rel} = \frac{|g_n - g_b|}{|g_n| + |g_b|} < 10^{-7}`, 'Centred difference with ε ≈ 1e-3 to 1e-6; above 1e-4 means a bug.'],
  ['Cost', R`\text{backprop} \approx 1 \text{ forward} + 1 \text{ backward} = O(n),\qquad \text{finite differences} \approx 2n \text{ forwards}`, 'Backprop reuses every delta, so a full gradient costs about three forward passes.'],
];
const PH_TG = {
  'Multiply the local derivatives along each path from the weight to E, then add the paths.': `Weight-la irundhu E varaikkum ovvoru path-layum local derivatives-a multiply panni, paths-a add pannunga.`,
  'Error of the output times the slope of its sigmoid; δ = −∂E/∂net.': `Output error × adhoda sigmoid slope; δ = −∂E/∂net.`,
  'Own slope times the weighted sum of the deltas of the units it feeds.': `Sondha slope × adhu feed panra units-oda deltas weighted sum.`,
  'Delta of the receiving unit times the input along the weight; a bias has input 1.': `Vaangura unit-oda delta × weight vazhiya varra input; bias-ku input 1.`,
  'Here δ = +∂E/∂z (opposite sign to Mitchell); update W ← W − η δ aᵀ.': `Inga δ = +∂E/∂z (Mitchell-ku opposite sign); update W ← W − η δ aᵀ.`,
  'No o(1 − o) factor: big mistakes give big corrections.': `o(1 − o) factor illa: periya thappu → periya correction.`,
  'Centred difference with ε ≈ 1e-3 to 1e-6; above 1e-4 means a bug.': `ε ≈ 1e-3 to 1e-6-oda centred difference; 1e-4-ku mela na bug.`,
  'Backprop reuses every delta, so a full gradient costs about three forward passes.': `Backprop ovvoru delta-vaiyum reuse pannum, so full gradient kittatthatta moonu forward passes cost.`,
};

LESSONS.push({
 num: 45, co: 'CO5', k: 'K3', title: 'Backpropagation: the derivation',
 sub: 'Derive the output and hidden deltas with the chain rule, do one backprop step by hand, and write and gradient-check backprop in numpy',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
