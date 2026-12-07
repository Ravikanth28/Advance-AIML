/* Topic 40 · Perceptron and delta rules (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Selvi's tea stall: x = office groups booked that day (0, 1, 2), t = litres of milk actually used (1, 3, 4).
   The linear unit is o = w0 + w1·x (w0 = bias weight with input x0 = 1). */
const X3 = [0, 1, 2], T3 = [1, 3, 4], ETA = 0.1;
const Efn = (w0, w1) => 0.5 * X3.reduce((s, x, i) => s + Math.pow(T3[i] - w0 - w1 * x, 2), 0);
const WSTAR = [7 / 6, 1.5], EMIN = 1 / 12;
const LMAX = 4 + Math.sqrt(10), LMIN = 4 - Math.sqrt(10);       // eigenvalues of H = [[3, 3], [3, 5]]
const ETA_OSC = 1 / LMAX, ETA_DIV = 2 / LMAX;                     // 0.1396 and 0.2792
/* exact-looking numbers: at most 6 decimals, no trailing zeros */
const ex = (v, d = 6) => { const s = (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s; };
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
/* incremental (stochastic) delta rule on any 1-input data: one record per update */
const incSteps = (w, eta, epochs, X = X3, Tt = T3) => { const out = []; let a = w[0], b = w[1]; for (let ep = 1; ep <= epochs; ep++) X.forEach((x, i) => { const o = a + b * x, e = Tt[i] - o, d0 = eta * e, d1 = eta * e * x; out.push({ ep, i, x, t: Tt[i], o, e, d0, d1, a, b, w0: a + d0, w1: b + d1 }); a += d0; b += d1; }); return out; };
/* batch delta rule: one record per epoch */
const batchSteps = (w, eta, epochs, X = X3, Tt = T3) => { const out = []; let a = w[0], b = w[1]; for (let ep = 1; ep <= epochs; ep++){ const os = X.map(x => a + b * x), es = os.map((o, i) => Tt[i] - o), s0 = es.reduce((p, q) => p + q, 0), s1 = es.reduce((p, q, i) => p + q * X[i], 0); out.push({ ep, os, es, s0, s1, d0: eta * s0, d1: eta * s1, a, b, w0: a + eta * s0, w1: b + eta * s1 }); a += eta * s0; b += eta * s1; } return out; };
const INC = incSteps([0, 0], ETA, 2), BAT = batchSteps([0, 0], ETA, 2);
const E1 = Efn(INC[2].w0, INC[2].w1), E2 = Efn(INC[5].w0, INC[5].w1);          // 2.1902, 0.4503
const sig = z => 1 / (1 + Math.exp(-z));
/* sigmoid unit example: x = (1, 2), w = (0, 0.5), t = 1, eta = 0.5 */
const SG = (() => { const x = [1, 2], w = [0, 0.5], t = 1, eta = 0.5, net = w[0] * x[0] + w[1] * x[1], o = sig(net), d = (t - o) * o * (1 - o), nw = w.map((v, i) => v + eta * d * x[i]), o2 = sig(nw[0] * x[0] + nw[1] * x[1]); return { x, w, t, eta, net, o, d, nw, o2, E: 0.5 * (t - o) * (t - o), E2: 0.5 * (t - o2) * (t - o2) }; })();
/* contour of E: points of the ellipse E(w) = c around w* (eigen-directions of H) */
const EV = [LMAX, LMIN].map(l => { const v = [3, l - 3], n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; });
const ellipse = (c, n = 72) => { const r1 = Math.sqrt(Math.max(0, 2 * (c - EMIN) / LMAX)), r2 = Math.sqrt(Math.max(0, 2 * (c - EMIN) / LMIN)), pts = []; for (let k = 0; k <= n; k++){ const th = 2 * Math.PI * k / n, a = r1 * Math.cos(th), b = r2 * Math.sin(th); pts.push([WSTAR[0] + a * EV[0][0] + b * EV[1][0], WSTAR[1] + a * EV[0][1] + b * EV[1][1]]); } return pts; };
const LEVELS = [0.15, 0.5, 1.5, 4, 9, 16];
const inBox = p => p[0] >= -0.2 && p[0] <= 2 && p[1] >= -0.2 && p[1] <= 2.2;
const ellSegs = (lv = LEVELS, color = '#98a2b3') => lv.flatMap(c => { const p = ellipse(c, 160); return p.slice(1).map((q, k) => ({ x1: p[k][0], y1: p[k][1], x2: q[0], y2: q[1], color, width: 1.2 })).filter(g => inBox([g.x1, g.y1]) && inBox([g.x2, g.y2])); });

/* a small SVG plotter for the animations and slide pictures (no MK needed) */
const svgPlot = o => {
  const W = o.w || 380, H = o.h || 240, L = 40, R = 12, Tp = 14, B = 32, [x0, x1] = o.x, [y0, y1] = o.y;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => Tp + (y1 - v) / (y1 - y0) * (H - Tp - B);
  const tk = (a, b, st) => { const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(Math.round(v / st) * st); return out; };
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W + 40}px;background:#fff;border:1px solid #e4e7ec;border-radius:8px">`;
  tk(x0, x1, o.xs || 1).forEach(v => { s += `<line x1="${X(v)}" y1="${Tp}" x2="${X(v)}" y2="${H - B}" stroke="#eef0f3"/><text x="${X(v)}" y="${H - B + 14}" font-size="10" text-anchor="middle" fill="#667085">${+v.toFixed(2)}</text>`; });
  tk(y0, y1, o.ys || 1).forEach(v => { s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="#eef0f3"/><text x="${L - 5}" y="${Y(v) + 3}" font-size="10" text-anchor="end" fill="#667085">${+v.toFixed(2)}</text>`; });
  s += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="#98a2b3"/><line x1="${L}" y1="${Tp}" x2="${L}" y2="${H - B}" stroke="#98a2b3"/>`;
  if (o.xl) s += `<text x="${(L + W - R) / 2}" y="${H - 4}" font-size="11" text-anchor="middle" fill="#344054">${o.xl}</text>`;
  if (o.yl) s += `<text x="11" y="${(Tp + H - B) / 2}" font-size="11" text-anchor="middle" fill="#344054" transform="rotate(-90 11 ${(Tp + H - B) / 2})">${o.yl}</text>`;
  const clip = (v, a, b) => Math.min(Math.max(v, a), b);
  const inside = p => p[0] >= x0 - 1e-9 && p[0] <= x1 + 1e-9 && p[1] >= y0 - 1e-9 && p[1] <= y1 + 1e-9;
  (o.lines || []).forEach(l => { const runs = [[]]; l.pts.forEach(p => { if (inside(p)) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([]); }); runs.filter(r => r.length > 1).forEach(r => { s += `<polyline fill="none" stroke="${l.c || '#2e44b8'}" stroke-width="${l.w || 2}" ${l.dash ? 'stroke-dasharray="5 4"' : ''} points="${r.map(p => `${X(p[0]).toFixed(1)},${clip(Y(p[1]), Tp - 2, H - B + 2).toFixed(1)}`).join(' ')}"/>`; }); });
  (o.bars || []).forEach(b => { s += `<line x1="${X(b.x)}" y1="${Y(b.y1)}" x2="${X(b.x)}" y2="${Y(b.y2)}" stroke="${b.c || '#c9403a'}" stroke-width="3"/>${b.label ? `<text x="${X(b.x) + 6}" y="${(Y(b.y1) + Y(b.y2)) / 2 + 4}" font-size="10" fill="${b.c || '#c9403a'}">${b.label}</text>` : ''}`; });
  (o.dots || []).forEach(d => { s += `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="${d.r || 5}" fill="${d.c || '#d97706'}" stroke="#fff" stroke-width="1.5"/>${d.label ? `<text x="${X(d.x) + (d.left ? -7 : 7)}" y="${Y(d.y) - 7}" font-size="10" text-anchor="${d.left ? 'end' : 'start'}" fill="${d.c || '#344054'}">${d.label}</text>` : ''}`; });
  return s + '</svg>';
};
const contourSvg = (paths, extra = {}) => svgPlot(Object.assign({ x: [-0.2, 2], y: [-0.2, 2.2], xs: 0.5, ys: 0.5, xl: 'w0 (bias weight)', yl: 'w1 (weight of x)', lines: LEVELS.map(c => ({ pts: ellipse(c, 200), c: '#c5cad3', w: 1 })).concat(paths || []), dots: [{ x: WSTAR[0], y: WSTAR[1], c: '#0f766e', r: 5, label: 'w* (min)' }].concat(extra.dots || []) }, extra.opt || {}));
const INC_PATH = [[0, 0]].concat(INC.map(s => [s.w0, s.w1])), BAT_PATH = [[0, 0]].concat(BAT.map(s => [s.w0, s.w1]));

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* tables used on the slides */
const DATA_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'Day' : 'Naal'}</th><th>x<sub>0</sub> (bias)</th><th>x = ${en ? 'groups booked' : 'book aana groups'}</th><th>t = ${en ? 'litres used' : 'use aana litres'}</th></tr>${X3.map((x, i) => `<tr><td>${i + 1}</td><td>1</td><td>${x}</td><td>${T3[i]}</td></tr>`).join('')}</table>`;
const INC_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'epoch' : 'epoch'}</th><th>x</th><th>t</th><th>o = w0 + w1·x</th><th>t − o</th><th>Δw0 = η(t−o)·1</th><th>Δw1 = η(t−o)·x</th><th>${en ? 'new' : 'pudhu'} w0</th><th>${en ? 'new' : 'pudhu'} w1</th></tr>${INC.map(s => `<tr><td>${s.ep}</td><td>${s.x}</td><td>${s.t}</td><td>${ex(s.a)} + ${ex(s.b)}·${s.x} = <b>${ex(s.o)}</b></td><td>${ex(s.e)}</td><td>${ex(s.d0)}</td><td>${ex(s.d1)}</td><td><b>${ex(s.w0)}</b></td><td><b>${ex(s.w1)}</b></td></tr>${s.i === 2 ? `<tr><td colspan="9" style="background:#e6f4f1"><b>${en ? 'End of epoch' : 'Epoch mudivu'} ${s.ep}:</b> E(${ex(s.w0)}, ${ex(s.w1)}) = <b>${f4(s.ep === 1 ? E1 : E2)}</b></td></tr>` : ''}`).join('')}</table>`;
const BAT_TABLE = (en) => `<table class="t mini"><tr><th>epoch</th><th>${en ? 'outputs' : 'outputs'} o</th><th>${en ? 'errors' : 'errors'} t − o</th><th>Σ(t−o)·1</th><th>Σ(t−o)·x</th><th>${en ? 'new' : 'pudhu'} w0</th><th>${en ? 'new' : 'pudhu'} w1</th><th>E</th></tr>${BAT.map(s => `<tr><td>${s.ep}</td><td>${s.os.map(v => ex(v)).join(', ')}</td><td>${s.es.map(v => ex(v)).join(', ')}</td><td>${ex(s.s0)}</td><td>${ex(s.s1)}</td><td><b>${ex(s.w0)}</b></td><td><b>${ex(s.w1)}</b></td><td>${ex(Efn(s.w0, s.w1), 4)}</td></tr>`).join('')}</table>`;

/* ── Python shared by the examples, tasks and the code trace (no backslashes inside) ── */
const PY_TRAIN = `def train_incremental(w, X, T, eta, epochs):
    for epoch in range(epochs):
        for x, t in zip(X, T):
            o = sum(wi * xi for wi, xi in zip(w, x))
            err = t - o
            w = [wi + eta * err * xi for wi, xi in zip(w, x)]
    return w`;
const PY_DATA = `X = [[1, 0], [1, 1], [1, 2]]     # [bias input 1, groups booked]
T = [1, 3, 4]                    # litres of milk used`;

/* ---------- Real life first: Selvi's tea stall ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? How much milk should the tea stall order tomorrow?', b: `
    <p class="big">Selvi runs a tea stall near a bus stand in Coimbatore. Every evening she phones the milk vendor with tomorrow's order. Yesterday she ordered <b>20 litres</b> but <b>24 litres</b> were needed: a shortage of 4 litres. What should she order today?</p>
    <table class="t"><tr><th>Her rule</th><th>Today's order</th><th>What happens over many days</th></tr>
      <tr><td>Ignore the mistake</td><td>20</td><td>Short every day: she never learns.</td></tr>
      <tr><td>Correct by a <b>small part</b> of the error: 20 + 0.05 × 4</td><td>20.2</td><td>Learns, but very <b>slowly</b>.</td></tr>
      <tr><td>Correct by <b>half</b> the error: 20 + 0.5 × 4</td><td>22</td><td>Comes close in a few days and settles: <b>good</b>.</td></tr>
      <tr><td>Correct by <b>double</b> the error: 20 + 2 × 4</td><td>28</td><td>Now 4 litres excess; tomorrow she cuts too much: the order <b>swings</b> and can blow up.</td></tr></table>
    <div class="fbox">${T(R`\text{new order} = \text{old order} + \eta \times (\text{needed} - \text{ordered})`)}</div>
    <div class="remember">This is exactly the <b>delta rule</b> (also called the Widrow–Hoff rule, LMS rule or ADALINE rule): change each weight in proportion to the <b>error (t − o)</b>, scaled by a learning rate ${T(R`\eta`)}. In this topic we derive it from gradient descent (Topic 5), work it by hand on Selvi's data, and see why it works even when the perceptron rule of Topic 38 never settles.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🎧 <b>Noise-cancelling earphones</b>: LMS filters adjust weights thousands of times a second</div><div>📞 <b>Phone lines and modems</b>: echo cancellers (the first ADALINE use)</div><div>🏪 <b>Shops</b>: stock re-ordering from yesterday's shortage</div><div>🧠 <b>Neural networks</b>: backpropagation (Unit V) is the delta rule applied layer by layer</div></div>`,
  tb: `
    <p class="big">Selvi Coimbatore bus stand pakkathula oru tea kadai nadathuraanga. Daily saayangaalam milk vendor-ku phone panni naalaikku order kudupaanga. Nethu <b>20 litres</b> order pannaanga, aana <b>24 litres</b> thevai pattuchu: 4 litres shortage. Inniku evlo order pannanum?</p>
    <table class="t"><tr><th>Avanga rule</th><th>Inniku order</th><th>Pala naal-la enna aagum</th></tr>
      <tr><td>Thappa kandukaama vidradhu</td><td>20</td><td>Daily shortage: kathukkave maattaanga.</td></tr>
      <tr><td>Error-la <b>chinna pangu</b> correct: 20 + 0.05 × 4</td><td>20.2</td><td>Kathukkuvaanga, aana romba <b>slow</b>.</td></tr>
      <tr><td>Error-la <b>paadhi</b> correct: 20 + 0.5 × 4</td><td>22</td><td>Konja naal-la kitta vandhu settle aagum: <b>nalla</b>.</td></tr>
      <tr><td>Error-a <b>double</b> panni correct: 20 + 2 × 4</td><td>28</td><td>Ippo 4 litres excess; naalaikku romba kammi pannuvaanga: order <b>aadum</b>, blow up kooda aagalaam.</td></tr></table>
    <div class="fbox">${T(R`\text{new order} = \text{old order} + \eta \times (\text{needed} - \text{ordered})`)}</div>
    <div class="remember">Idhu sariyaa <b>delta rule</b> (Widrow–Hoff rule, LMS rule, ADALINE rule nu kooda solluvaanga): ovvoru weight-ayum <b>error (t − o)</b>-ku proportional-aa maathu, learning rate ${T(R`\eta`)}-aal scale pannu. Indha topic-la idha gradient descent-la (Topic 5) irundhu derive pannuvom, Selvi data-la kaila pannuvom, Topic 38 perceptron rule settle aagaadha idathula kooda idhu yen work aagudhu nu paarpom.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🎧 <b>Noise-cancelling earphones</b>: LMS filters second-ku aayiram thadava weights maathum</div><div>📞 <b>Phone lines, modems</b>: echo cancellers (ADALINE-oda first use)</div><div>🏪 <b>Kadaigal</b>: nethu shortage vechu stock re-order</div><div>🧠 <b>Neural networks</b>: backpropagation (Unit V) = layer by layer delta rule</div></div>`,
  help: { say: 'The new order is the old order plus a fraction η of yesterday\'s error. The size of η decides whether she learns slowly, well, or swings wildly.',
    steps: [['Error yesterday = needed − ordered.', R`24 - 20 = 4`], ['Small η = 0.05:', R`20 + 0.05 \times 4 = 20.2`], ['Medium η = 0.5:', R`20 + 0.5 \times 4 = 22`], ['Big η = 2 (over-correction):', R`20 + 2 \times 4 = 28 \;\Rightarrow\; \text{error} = 24 - 28 = -4`], ['With η = 2 the error keeps its size and flips sign every day: it never settles.', R`4,\ -4,\ 4,\ -4,\ \ldots`]],
    answer: 'Correct by a fraction η of the error: too small is slow, around half is good, 2 or more swings for ever.',
    tg: { say: 'Pudhu order = pazhaya order + nethu error-la η pangu. η size dhaan avanga slow-aa kathukkuraangalaa, nallaa kathukkuraangalaa, illa aaduraangalaa nu mudivu pannum.',
      steps: ['Nethu error = thevai − order.', 'Chinna η = 0.05:', 'Nadutthara η = 0.5:', 'Periya η = 2 (over-correction):', 'η = 2-la error adhe size-la irukkum, daily sign maarum: settle aagave aagaadhu.'],
      answer: 'Error-la η pangu correct pannunga: romba chinnadhu slow, paadhi alavu nalla, 2 illa adhukku mela eppovum aadum.' } },
  check: { q: 'Selvi ordered 30 litres but only 26 were used. With η = 0.5, what is today\'s order?', opts: ['28 litres', '32 litres', '26 litres'], ans: 0,
    why: 'Error = needed − ordered = 26 − 30 = −4. New order = 30 + 0.5 × (−4) = 28. A negative error lowers the order.', hint: 'Find the error first; it is negative here.',
    tg: { q: 'Selvi 30 litres order pannaanga, aana 26 dhaan use aachu. η = 0.5-la inniku order enna?', why: 'Error = thevai − order = 26 − 30 = −4. Pudhu order = 30 + 0.5 × (−4) = 28. Negative error order-a korakkum.', hint: 'Modhalla error kandupidinga; inga adhu negative.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`o = \sum_i w_i x_i`, 'o = sum(wi * xi for wi, xi in zip(w, x))', 'linear unit output (x0 = 1 carries the bias)', 'linear unit output (x0 = 1 bias-a kondu varum)'],
  ['#c9403a', R`t - o`, 'err = t - o', 'error of this training example', 'indha training example-oda error'],
  ['#0f766e', R`E = \tfrac12 \sum_d (t_d - o_d)^2`, 'E = 0.5 * sum((t - o) ** 2 for ...)', 'squared error over all examples', 'ella examples mela squared error'],
  ['#d97706', R`\Delta w_i = \eta\,(t - o)\,x_i`, 'w = [wi + eta * err * xi for wi, xi in zip(w, x)]', 'incremental delta rule: update after every example', 'incremental delta rule: ovvoru example-kkum appuram update'],
  ['#6d4bc2', R`\Delta w_i = \eta \sum_d (t_d - o_d)\,x_{id}`, 'w = w + eta * X.T @ (T - X @ w)', 'batch delta rule: one step with the summed gradient', 'batch delta rule: mottha gradient-oda oru step'],
  ['#2e44b8', R`\text{repeat for each epoch}`, 'for epoch in range(epochs):', 'one epoch = one pass over all examples', 'oru epoch = ella examples mela oru pass'],
  ['#c9403a', R`\delta = (t - o)\,o\,(1 - o)`, 'delta = (t - o) * o * (1 - o)', 'generalised delta for a sigmoid unit', 'sigmoid unit-ku generalised delta'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the delta rule is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why put a 1 in front of every x?</b> Writing x = [1, x1, x2, …] and w = [w0, w1, w2, …] makes the bias just another weight: the same line <code>wi + eta * err * xi</code> updates it, because its input is always 1. In numpy, <code>X @ w</code> gives the outputs of all rows at once and <code>X.T @ (T - o)</code> gives every Σ(t − o)x<sub>i</sub> in one go.', '<b>Ovvoru x munnaadiyum yen 1?</b> x = [1, x1, x2, …], w = [w0, w1, w2, …] nu ezhudhinaa bias-um innoru weight dhaan: adhe <code>wi + eta * err * xi</code> line adha update pannum, yenna adhoda input eppovum 1. numpy-la <code>X @ w</code> ella rows outputs-um orey thadava kudukkum, <code>X.T @ (T - o)</code> ella Σ(t − o)x<sub>i</sub>-um orey step-la kudukkum.')}</div>`,
  help: { say: 'The incremental delta rule in code is three lines inside two loops: compute o, compute the error, nudge every weight by eta × error × its input.',
    formula: [[R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i`, L2s('the whole rule in one line', 'mottha rule oru line-la')]],
    steps: [['Output: dot product of w and x.', R`o = w_0 \cdot 1 + w_1 x`], ['Error: target minus output.', R`\text{err} = t - o`], ['Update every weight with its own input.', R`w_i \leftarrow w_i + \eta \cdot \text{err} \cdot x_i`], ['Repeat over the rows, then over the epochs.', R`\text{epochs} \times \text{rows} \text{ updates}`]],
    answer: 'o = Σ wᵢxᵢ → err = t − o → wᵢ += η·err·xᵢ, for every row, for every epoch.',
    tg: { say: 'Code-la incremental delta rule rendu loops-kulla moonu lines: o kandupidi, error kandupidi, ovvoru weight-ayum eta × error × adhoda input alavu nagatthu.',
      steps: ['Output: w, x dot product.', 'Error: target − output.', 'Ovvoru weight-ayum adhoda input-oda update.', 'Rows mela, appuram epochs mela repeat.'],
      answer: 'o = Σ wᵢxᵢ → err = t − o → wᵢ += η·err·xᵢ, ovvoru row-kkum, ovvoru epoch-kkum.' } },
  check: { q: 'Which Python line is the incremental weight update?', opts: ['<code>err = t - o</code>', '<code>w = [wi + eta * err * xi for wi, xi in zip(w, x)]</code>', '<code>o = sum(wi * xi for wi, xi in zip(w, x))</code>'], ans: 1,
    why: 'The update adds η × error × input to every weight. The other two lines compute the error and the output that the update needs.', hint: 'Look for the line that uses eta.',
    tg: { q: 'Endha Python line incremental weight update?', why: 'Update ovvoru weight-kkum η × error × input add pannum. Matha rendu lines update-ku thevaiyaana error, output-a kandupidikkum.', hint: 'eta use pannura line-a thedunga.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">GRADIENT-DESCENT (batch)                 STOCHASTIC (incremental) DELTA RULE
 w ← small random values                   w ← small random values
 repeat (one epoch):                       repeat (one epoch):
   Δw_i ← 0 for every i                      for each example (x, t):
   for each example (x, t):                    o ← w · x
     o ← w · x                                 w_i ← w_i + η (t − o) x_i   for every i
     Δw_i ← Δw_i + η (t − o) x_i
   w_i ← w_i + Δw_i   for every i          until E is small enough
 until E is small enough</pre>`;
const PSEUDO_TG = `<pre class="cb">GRADIENT-DESCENT (batch)                 STOCHASTIC (incremental) DELTA RULE
 w ← chinna random values                  w ← chinna random values
 repeat (oru epoch):                       repeat (oru epoch):
   ovvoru i-kkum Δw_i ← 0                    ovvoru example (x, t)-kkum:
   ovvoru example (x, t)-kkum:                 o ← w · x
     o ← w · x                                 ovvoru i-kkum w_i ← w_i + η (t − o) x_i
     Δw_i ← Δw_i + η (t − o) x_i
   ovvoru i-kkum w_i ← w_i + Δw_i          E podhumaana alavu kammi aagum varaikkum
 E podhumaana alavu kammi aagum varaikkum</pre>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The tea-stall data, and the words of this topic', b: `
    <p class="big">Our worked example is Selvi's record for 3 days: <b>x</b> = office groups that booked tea, <b>t</b> = litres of milk actually used. We want weights w0, w1 so that the unit's output ${T(R`o = w_0 + w_1 x`)} predicts t.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div>
    <div class="glossary">
      <div><b>Linear unit</b>A neuron with no threshold: its output is just the weighted sum ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)}.</div>
      <div><b>Target t</b>The correct answer for a training example (litres used).</div>
      <div><b>Error t − o</b>How far the output is from the target, with a sign (+ = output too small).</div>
      <div><b>Squared error E</b>${T(R`E = \tfrac12\sum (t-o)^2`)}: one number that says how bad the weights are.</div>
      <div><b>Gradient</b>The slopes ∂E/∂w<sub>i</sub>; it points uphill on the error surface.</div>
      <div><b>Learning rate η</b>The step size: what fraction of the correction we apply.</div>
      <div><b>Epoch</b>One pass over all training examples.</div>
      <div><b>Batch / incremental</b>Update once per epoch with the summed gradient / update after every example.</div>
      <div><b>Delta rule (LMS, Widrow–Hoff)</b>${T(R`\Delta w_i = \eta\,(t-o)\,x_i`)}, gradient descent on E for a linear unit.</div>
      <div><b>ADALINE</b>ADAptive LINear Element: one linear unit trained by the delta rule (Widrow and Hoff, 1960).</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> derive the delta rule, apply it by hand for two epochs, compare batch and incremental updates, choose η safely, extend it to a sigmoid unit, and write it in Python.</div>`,
    tb: `
    <p class="big">Namma worked example Selvi-oda 3 naal record: <b>x</b> = tea book panna office groups, <b>t</b> = unmaiyaa use aana milk litres. Unit-oda output ${T(R`o = w_0 + w_1 x`)} t-a predict panra maadhiri w0, w1 weights venum.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div>
    <div class="glossary">
      <div><b>Linear unit</b>Threshold illaadha neuron: output weighted sum mattum dhaan ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)}.</div>
      <div><b>Target t</b>Oru training example-oda sariyaana answer (use aana litres).</div>
      <div><b>Error t − o</b>Output target-la irundhu evlo dhooram, sign-oda (+ = output romba chinnadhu).</div>
      <div><b>Squared error E</b>${T(R`E = \tfrac12\sum (t-o)^2`)}: weights evlo mosam nu sollura oru number.</div>
      <div><b>Gradient</b>Slopes ∂E/∂w<sub>i</sub>; error surface-la mela pogura direction-a kaattum.</div>
      <div><b>Learning rate η</b>Step size: correction-la evlo pangu apply pannrom.</div>
      <div><b>Epoch</b>Ella training examples mela oru pass.</div>
      <div><b>Batch / incremental</b>Epoch-ku oru thadava mottha gradient-oda update / ovvoru example-kkum appuram update.</div>
      <div><b>Delta rule (LMS, Widrow–Hoff)</b>${T(R`\Delta w_i = \eta\,(t-o)\,x_i`)}, linear unit-ku E mela gradient descent.</div>
      <div><b>ADALINE</b>ADAptive LINear Element: delta rule-aal train aagura oru linear unit (Widrow, Hoff, 1960).</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> delta rule-a derive pannanum, rendu epochs kaila apply pannanum, batch vs incremental compare pannanum, η-va safe-aa choose pannanum, sigmoid unit-ku extend pannanum, Python-la ezhudhanum.</div>`,
    help: { say: 'Each row gives one training example: input x (with the constant bias input 1) and target t. The output of the linear unit is the weighted sum; the error is t minus that.',
      words: [['Linear unit', L2s('output = weighted sum, no threshold', 'output = weighted sum, threshold illa')], ['Bias input x0', L2s('a constant 1, so that w0 acts as the bias', 'constant 1, appo w0 bias-aa work aagum')], ['Epoch', L2s('one pass over all training rows', 'ella training rows mela oru pass')]],
      symbols: [[T(R`x_0, x`), L2s('bias input (always 1) and the real input', 'bias input (eppovum 1), unmaiyaana input'), '1; 0, 1, 2'], [T('t'), L2s('target output', 'target output'), '1, 3, 4'], [T(R`w_0, w_1`), L2s('bias weight and input weight', 'bias weight, input weight'), L2s('start 0, 0', 'start 0, 0')], [T('o'), L2s('output of the unit', 'unit-oda output'), R`w_0 + w_1 x`]],
      steps: [['Take w0 = 0.5, w1 = 1. Output for day 3 (x = 2):', R`o = 0.5 + 1 \times 2 = 2.5`], ['Error for day 3:', R`t - o = 4 - 2.5 = 1.5`], ['Day 1 (x = 0): the output is just the bias.', R`o = 0.5 + 1 \times 0 = 0.5,\ \ t - o = 0.5`], ['Positive error means the output was too small: the weights must go up.', R`t - o > 0 \Rightarrow \text{increase } o`]],
      answer: 'With w = (0.5, 1): day-3 output 2.5, error +1.5 (output too small).',
      tg: { say: 'Ovvoru row-um oru training example: input x (constant bias input 1-oda), target t. Linear unit output = weighted sum; error = t − adhu.',
        steps: ['w0 = 0.5, w1 = 1 edunga. Day 3 (x = 2) output:', 'Day 3 error:', 'Day 1 (x = 0): output bias mattum dhaan.', 'Positive error na output romba chinnadhu: weights mela poganum.'],
        answer: 'w = (0.5, 1)-la: day-3 output 2.5, error +1.5 (output chinnadhu).' } },
    check: { q: 'With w0 = 1 and w1 = 2, what is the error t − o on day 2 (x = 1, t = 3)?', opts: ['0', '3', '−1'], ans: 0,
      why: 'o = 1 + 2 × 1 = 3 and t − o = 3 − 3 = 0: day 2 is predicted exactly.', hint: 'Compute o = w0 + w1·x first.',
      tg: { q: 'w0 = 1, w1 = 2-la day 2 (x = 1, t = 3)-oda error t − o enna?', why: 'o = 1 + 2 × 1 = 3, t − o = 3 − 3 = 0: day 2 sariyaa predict aagudhu.', hint: 'Modhalla o = w0 + w1·x kandupidinga.' } } },

  { k: 'Recap', t: 'Why is the perceptron rule not enough?', b: `
    <p>The perceptron rule of Topic 38 uses the <b>thresholded</b> output: ${T(R`o = \operatorname{sign}(\mathbf{w}\cdot\mathbf{x}) \in \{-1, +1\}`)} and ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}. It has two weak points:</p>
    <table class="t"><tr><th>Problem</th><th>What goes wrong</th><th>Example</th></tr>
      <tr><td><b>1. No convergence on non-separable data</b></td><td>It changes w only on a mistake. If no line separates the classes, there is <b>always</b> a mistake, so w keeps jumping for ever.</td><td>80 noisy points (Example 3): mistakes per epoch jump between 7 and 23 even after 30 epochs.</td></tr>
      <tr><td><b>2. The step function has no useful gradient</b></td><td>sign(net) is flat (slope 0) everywhere except at 0, where it jumps (no slope exists there). Gradient descent gets <b>no direction</b>: it cannot tell "slightly wrong" from "very wrong".</td><td>${T(R`\frac{d}{d\,net}\operatorname{sign}(net) = 0 \ (net \ne 0)`)}</td></tr></table>
    <div class="remember"><b>The fix (Widrow and Hoff, 1960):</b> during training, <b>drop the threshold</b>. Use the linear output ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)}, measure how wrong all the outputs are with one smooth number ${T(R`E(\mathbf{w}) = \tfrac12\sum_d (t_d - o_d)^2`)}, and walk downhill on E with gradient descent. The threshold is put back only when we use the trained unit to classify.</div>`,
    tb: `
    <p>Topic 38 perceptron rule <b>threshold</b> output use pannum: ${T(R`o = \operatorname{sign}(\mathbf{w}\cdot\mathbf{x}) \in \{-1, +1\}`)}, ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}. Adhula rendu weak points:</p>
    <table class="t"><tr><th>Problem</th><th>Enna thappu aagudhu</th><th>Example</th></tr>
      <tr><td><b>1. Non-separable data-la converge aagaadhu</b></td><td>Thappu nadandhaa mattum w maarum. Classes-a pirikka endha line-um illa-na <b>eppovum</b> oru thappu irukkum, so w eppovum jump pannikitte irukkum.</td><td>80 noisy points (Example 3): 30 epochs-ku appuram kooda mistakes 7-la irundhu 23 varaikkum jump.</td></tr>
      <tr><td><b>2. Step function-ku useful gradient illa</b></td><td>sign(net) 0 thavira ella idathulayum flat (slope 0), 0-la jump (anga slope-e illa). Gradient descent-ku <b>direction kidaikkaadhu</b>: "konjam thappu", "romba thappu" vithyaasam theriyaadhu.</td><td>${T(R`\frac{d}{d\,net}\operatorname{sign}(net) = 0 \ (net \ne 0)`)}</td></tr></table>
    <div class="remember"><b>Theervu (Widrow, Hoff, 1960):</b> training-la <b>threshold-a eduthudunga</b>. Linear output ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)} use panni, ella outputs-um evlo thappu nu oru smooth number ${T(R`E(\mathbf{w}) = \tfrac12\sum_d (t_d - o_d)^2`)}-aal measure panni, gradient descent-aal E-la keezha nadanga. Train aana unit-a classify panna use pannum bodhu mattum threshold thirumba varum.</div>`,
    help: { say: 'The perceptron sees only right or wrong, so on overlapping classes it never stops correcting. The delta rule sees how far off the real-valued output is, which gives a smooth error with a gradient.',
      steps: [['Perceptron output for net = 0.1 and net = 5 (both positive):', R`\operatorname{sign}(0.1) = \operatorname{sign}(5) = +1`], ['If t = −1, the perceptron error is the same in both cases:', R`t - o = -1 - 1 = -2`], ['Linear-unit errors are different, showing how wrong each is:', R`-1 - 0.1 = -1.1,\quad -1 - 5 = -6`], ['Squared error is smooth, so its slope exists everywhere:', R`\frac{d}{do}\tfrac12(t-o)^2 = -(t - o)`]],
      answer: 'The step output hides how wrong we are; the linear output and squared error give a slope to follow.',
      tg: { say: 'Perceptron sari / thappu mattum dhaan paakkum, so overlap aagura classes-la correct pannuradha niruthave niruthaadhu. Delta rule real-valued output evlo dhooram nu paakkum, adhanaala gradient irukura smooth error kidaikkum.',
        steps: ['net = 0.1, net = 5 (rendum positive)-ku perceptron output:', 't = −1-na rendu case-layum perceptron error same:', 'Linear-unit errors vera vera, ovvonnum evlo thappu nu kaattum:', 'Squared error smooth, so adhoda slope ella idathulayum irukku:'],
        answer: 'Step output evlo thappu nu maraikkum; linear output + squared error follow panna oru slope kudukkum.' } },
    check: { q: 'Why can gradient descent not be used directly with the step (sign) output?', opts: [['Its derivative is 0 almost everywhere, so the gradient gives no direction', 'Adhoda derivative kittatthatta ella idathulayum 0, so gradient direction kudukkaadhu'], ['It needs too much memory', 'Adhukku romba memory venum'], ['It only works for 2 inputs', '2 inputs-ku mattum dhaan work aagum']], ans: 0,
      why: 'sign(net) is flat on both sides of 0, so ∂E/∂w computed through it is 0 (and does not exist at 0). A zero gradient means "do not move".', hint: 'Draw the step function and look at its slope.',
      tg: { q: 'Step (sign) output-oda gradient descent-a yen direct-aa use panna mudiyaadhu?', why: 'sign(net) 0-oda rendu pakkamum flat, so adhu vazhiyaa kandupidikkura ∂E/∂w = 0 (0-la slope-e illa). Zero gradient na "nagaraadha".', hint: 'Step function-a varanju adhoda slope-a paarunga.' } } },

  { k: 'New word', t: 'Linear unit and the squared error E', b: `
    ${wordBox('Squared error E(w)', 'Add up, over all training rows, the square of (target − output), and halve it. Squaring makes every miss positive and punishes big misses much more. E = 0 only if every row is predicted exactly.', `${T(R`E(\mathbf{w}) = \tfrac12\sum_{d \in D}(t_d - o_d)^2,\quad o_d = \mathbf{w}\cdot\mathbf{x}_d = \sum_i w_i x_{id}`)}. The ½ only makes the derivative neat.`, 'E is the <b>loss</b> the delta rule minimises. The same "mean squared error" is the loss of linear regression and of regression networks in Unit V (Topic 44).', { plain: 'Ella training rows mela (target − output)-oda square-a add panni, paadhi pannunga. Square panradhaala ovvoru miss-um positive aagum, periya miss-ku romba adhiga thandanai. Ella row-um sariyaa predict aanaa mattum E = 0.', ml: 'Delta rule minimise pannura <b>loss</b> E dhaan. Idhe "mean squared error" linear regression-oda loss, Unit V (Topic 44) regression networks-oda loss kooda.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 3 days (orange dots) and the line o = w0 + w1·x; red bars are the errors. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 3 naal (orange dots), line o = w0 + w1·x; red bars = errors. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="residuals"></div>`,
    help: { say: 'For given weights, compute the output of every row, subtract from the target, square, add, halve. A smaller E means a better line.',
      words: [['Residual', L2s('the error t − o of one row (the red bar)', 'oru row-oda error t − o (red bar)')], ['Loss function', L2s('a number that measures how bad the weights are', 'weights evlo mosam nu measure pannura number')]],
      formula: [[R`E = \tfrac12\left[(t_1-o_1)^2 + (t_2-o_2)^2 + (t_3-o_3)^2\right]`, L2s('three rows', 'moonu rows')]],
      symbols: [[T('E'), L2s('squared error of all rows', 'ella rows-oda squared error'), '2.375 at w = (0.5, 1)'], [T(R`t_d - o_d`), L2s('error of row d', 'row d-oda error'), '0.5, 1.5, 1.5']],
      steps: [['Outputs with w0 = 0.5, w1 = 1:', R`o = 0.5,\ 1.5,\ 2.5`], ['Errors t − o:', R`1 - 0.5 = 0.5,\ \ 3 - 1.5 = 1.5,\ \ 4 - 2.5 = 1.5`], ['Squares:', R`0.25,\ 2.25,\ 2.25`], ['Add and halve:', R`E = \tfrac12(0.25 + 2.25 + 2.25) = \tfrac12(4.75) = 2.375`], ['Compare: at the start w = (0, 0), and at the best w* = (7/6, 1.5):', R`E(0,0) = \tfrac12(1 + 9 + 16) = 13,\qquad E(w^*) = \tfrac1{12} = 0.0833`]],
      answer: 'E(0.5, 1) = 2.375; E(0, 0) = 13; the best possible is 0.0833.',
      tg: { say: 'Kudutha weights-ku ovvoru row output kandupidichu, target-la irundhu kazhichu, square panni, add panni, paadhi pannunga. E chinnadhu-na line nalladhu.',
        steps: ['w0 = 0.5, w1 = 1-la outputs:', 'Errors t − o:', 'Squares:', 'Add panni paadhi:', 'Compare: start w = (0, 0)-la, best w* = (7/6, 1.5)-la:'],
        answer: 'E(0.5, 1) = 2.375; E(0, 0) = 13; mudinja best 0.0833.' } },
    check: { q: 'With w0 = 1, w1 = 1, the outputs are 1, 2, 3. What is E?', opts: ['1', '2', '0.5'], ans: 0,
      why: 'Errors: 1 − 1 = 0, 3 − 2 = 1, 4 − 3 = 1. Squares 0, 1, 1 add to 2, and half of 2 is E = 1.', hint: 'Do not forget the ½.',
      tg: { q: 'w0 = 1, w1 = 1-la outputs 1, 2, 3. E enna?', why: 'Errors: 1 − 1 = 0, 3 − 2 = 1, 4 − 3 = 1. Squares 0, 1, 1 add panna 2, adhula paadhi E = 1.', hint: '½-a marakkaadheenga.' } } },

  { k: 'Theory', t: 'The error surface of a linear unit is a bowl with one bottom', b: `
    <p>Put the three rows into E and expand. Every term is at most quadratic in w0 and w1:</p>
    <div class="fbox">${T(R`E(w_0, w_1) = \tfrac12\left[(1 - w_0)^2 + (3 - w_0 - w_1)^2 + (4 - w_0 - 2w_1)^2\right] = 1.5w_0^2 + 3w_0w_1 + 2.5w_1^2 - 8w_0 - 11w_1 + 13`)}</div>
    <div class="pickrow" style="align-items:flex-start"><div style="max-width:420px">${contourSvg([])}<p class="stepinfo">Each grey ring joins weights with the same E (0.15, 0.5, 1.5, 4, 9, 16). The rings are ellipses around one point w*.</p></div>
    <div><ul class="pts">
      <li><b>Bowl (paraboloid):</b> a quadratic with a positive-definite curvature matrix ${T(R`H = \begin{bmatrix}3 & 3\\ 3 & 5\end{bmatrix}`)} (det = 6 &gt; 0, trace = 8 &gt; 0).</li>
      <li><b>One global minimum</b>, no local minima: wherever you start, downhill leads to the same w*.</li>
      <li>Setting both slopes to 0 gives ${T(R`w^* = (7/6,\ 1.5) = (1.1667,\ 1.5)`)} and ${T(R`E_{\min} = 1/12 = 0.0833`)} (not 0: no straight line passes through all 3 points).</li>
      <li>The rings are long ellipses: the bowl is steep in one direction (curvature 7.16) and flat in another (0.84). This shape decides how big η can be (slide 10).</li></ul></div></div>
    <div class="remember">For a <b>linear</b> unit, E is always such a bowl, so gradient descent with a small enough η is guaranteed to reach the best weights. With hidden layers (Unit V) the surface gets many hills and valleys, and this guarantee is lost.</div>`,
    tb: `
    <p>Moonu rows-ayum E-la pottu expand pannunga. Ovvoru term-um w0, w1-la maximum quadratic:</p>
    <div class="fbox">${T(R`E(w_0, w_1) = \tfrac12\left[(1 - w_0)^2 + (3 - w_0 - w_1)^2 + (4 - w_0 - 2w_1)^2\right] = 1.5w_0^2 + 3w_0w_1 + 2.5w_1^2 - 8w_0 - 11w_1 + 13`)}</div>
    <div class="pickrow" style="align-items:flex-start"><div style="max-width:420px">${contourSvg([])}<p class="stepinfo">Ovvoru grey ring-um same E irukura weights-a inaikkum (0.15, 0.5, 1.5, 4, 9, 16). Rings ellam oru point w*-a suthi ellipses.</p></div>
    <div><ul class="pts">
      <li><b>Bowl (paraboloid):</b> positive-definite curvature matrix ${T(R`H = \begin{bmatrix}3 & 3\\ 3 & 5\end{bmatrix}`)} irukura quadratic (det = 6 &gt; 0, trace = 8 &gt; 0).</li>
      <li><b>Ore oru global minimum</b>, local minima illa: enga start pannaalum keezha pona adhe w*-ku dhaan varuvom.</li>
      <li>Rendu slopes-ayum 0 aakkinaa ${T(R`w^* = (7/6,\ 1.5) = (1.1667,\ 1.5)`)}, ${T(R`E_{\min} = 1/12 = 0.0833`)} (0 illa: moonu points vazhiyaavum pogura straight line illa).</li>
      <li>Rings neela ellipses: bowl oru direction-la steep (curvature 7.16), innoru direction-la flat (0.84). Indha shape dhaan η evlo periyadhaa irukkalaam nu mudivu pannum (slide 10).</li></ul></div></div>
    <div class="remember"><b>Linear</b> unit-ku E eppovum indha maadhiri bowl dhaan, so podhumaana chinna η-oda gradient descent best weights-a kandippaa reach pannum. Hidden layers (Unit V) vandhaa surface-la niraiya malai, pallam varum; indha guarantee pogum.</div>`,
    help: { say: 'E is a quadratic in the weights, so its graph is a bowl. The bottom is where both partial derivatives are zero; solving two linear equations gives it.',
      steps: [['Slope in the w0 direction:', R`\frac{\partial E}{\partial w_0} = 3w_0 + 3w_1 - 8`], ['Slope in the w1 direction:', R`\frac{\partial E}{\partial w_1} = 3w_0 + 5w_1 - 11`], ['Set both to 0 and subtract the first from the second:', R`2w_1 - 3 = 0 \Rightarrow w_1 = 1.5`], ['Back-substitute:', R`3w_0 + 4.5 = 8 \Rightarrow w_0 = \tfrac{3.5}{3} = 1.1667`], ['Error at the bottom (outputs 1.1667, 2.6667, 4.1667):', R`E_{\min} = \tfrac12(0.1667^2 + 0.3333^2 + 0.1667^2) = 0.0833`]],
      answer: 'w* = (1.1667, 1.5), E_min = 0.0833: the single bottom of the bowl.',
      tg: { say: 'E weights-la quadratic, so adhoda graph oru bowl. Rendu partial derivatives-um zero aagura idam dhaan adi; rendu linear equations solve panna kidaikkum.',
        steps: ['w0 direction-la slope:', 'w1 direction-la slope:', 'Rendaiyum 0 aakki, rendaavadhula irundhu modhaladha kazhinga:', 'Thirumba podunga:', 'Adiyila error (outputs 1.1667, 2.6667, 4.1667):'],
        answer: 'w* = (1.1667, 1.5), E_min = 0.0833: bowl-oda ore adi.' } },
    check: { q: 'Why can gradient descent on a linear unit not get stuck in a bad local minimum?', opts: [['E is a quadratic bowl with only one minimum', 'E oru quadratic bowl, ore oru minimum'], ['Because η is always small', 'Yenna η eppovum chinnadhu'], ['Because the targets are integers', 'Yenna targets integers']], ans: 0,
      why: 'For a linear unit E is quadratic in w with a positive (semi-)definite curvature: a bowl. A bowl has no local minima other than its bottom.', hint: 'Look at the shape of the contour rings.',
      tg: { q: 'Linear unit-la gradient descent yen mosamaana local minimum-la maattikkaadhu?', why: 'Linear unit-ku E, w-la quadratic, positive curvature: oru bowl. Bowl-ku adhoda adi thavira vera local minima illa.', hint: 'Contour rings shape-a paarunga.' } } },

  { k: 'Derivation', t: 'Deriving the delta rule with the chain rule', b: `
    <p>Gradient descent (Topic 5) moves every weight a small step <b>against</b> its slope: ${T(R`w_i \leftarrow w_i + \Delta w_i,\ \ \Delta w_i = -\eta\,\frac{\partial E}{\partial w_i}`)}. So we need ${T(R`\partial E/\partial w_i`)}.</p>
    <div class="fbox big">${T(R`\frac{\partial E}{\partial w_i} = -\sum_{d}(t_d - o_d)\,x_{id}\qquad\Longrightarrow\qquad \Delta w_i = \eta\sum_{d}(t_d - o_d)\,x_{id}`)}</div>
    <ul class="pts"><li>Each example pushes w<sub>i</sub> by <b>its error × its own input</b>. Big error → big push; input 0 → no push for that weight.</li>
      <li>The sign is automatic: output too small (t − o &gt; 0) and x<sub>i</sub> &gt; 0 → w<sub>i</sub> goes up → output goes up.</li>
      <li>On one example only (the incremental version): ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}. It looks exactly like the perceptron rule, but here <b>o is the real-valued linear output</b>, not the thresholded ±1.</li></ul>
    <p>Press <b>Start the derivation</b> below for every step.</p>`,
    tb: `
    <p>Gradient descent (Topic 5) ovvoru weight-ayum adhoda slope-ku <b>ethir</b> direction-la chinna step nagatthum: ${T(R`w_i \leftarrow w_i + \Delta w_i,\ \ \Delta w_i = -\eta\,\frac{\partial E}{\partial w_i}`)}. So namakku ${T(R`\partial E/\partial w_i`)} venum.</p>
    <div class="fbox big">${T(R`\frac{\partial E}{\partial w_i} = -\sum_{d}(t_d - o_d)\,x_{id}\qquad\Longrightarrow\qquad \Delta w_i = \eta\sum_{d}(t_d - o_d)\,x_{id}`)}</div>
    <ul class="pts"><li>Ovvoru example-um w<sub>i</sub>-a <b>adhoda error × adhoda input</b> alavu thallum. Periya error → periya thallu; input 0 → andha weight-ku thallu illa.</li>
      <li>Sign thaanaa varum: output chinnadhu (t − o &gt; 0), x<sub>i</sub> &gt; 0 → w<sub>i</sub> mela pogum → output mela pogum.</li>
      <li>Oru example mattum (incremental version): ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}. Perceptron rule maadhiriye theriyum, aana inga <b>o = real-valued linear output</b>, threshold panna ±1 illa.</li></ul>
    <p>Ovvoru step-um paakka keezha <b>Start the derivation</b> press pannunga.</p>`,
    derive: { title: 'Gradient of the squared error of a linear unit', steps: [
      ['Start from the error and the output of the linear unit.', R`E = \tfrac12\sum_d (t_d - o_d)^2,\qquad o_d = \sum_j w_j x_{jd}`],
      ['The derivative of a sum is the sum of the derivatives.', R`\frac{\partial E}{\partial w_i} = \tfrac12\sum_d \frac{\partial}{\partial w_i}(t_d - o_d)^2`],
      ['Chain rule: outer function u², inner function u = t_d − o_d.', R`= \tfrac12\sum_d 2\,(t_d - o_d)\,\frac{\partial}{\partial w_i}(t_d - o_d)`],
      ['t_d does not depend on w, and in o_d only the term w_i x_id contains w_i.', R`\frac{\partial}{\partial w_i}(t_d - o_d) = -\frac{\partial o_d}{\partial w_i} = -x_{id}`],
      ['Put it together; the 2 cancels the ½.', R`\frac{\partial E}{\partial w_i} = -\sum_d (t_d - o_d)\,x_{id}`],
      ['Gradient descent step (minus the slope times η): the batch delta rule.', R`\Delta w_i = -\eta\frac{\partial E}{\partial w_i} = \eta\sum_d (t_d - o_d)\,x_{id}`],
      ['Using one example at a time (E_d = ½(t_d − o_d)²): the incremental delta rule.', R`\Delta w_i = \eta\,(t - o)\,x_i`]],
      tg: { title: 'Linear unit squared error-oda gradient', steps: [
        'Error, linear unit output-la irundhu start pannunga.',
        'Sum-oda derivative = derivatives-oda sum.',
        'Chain rule: veliya function u², ulla function u = t_d − o_d.',
        't_d w-a depend pannaadhu; o_d-la w_i x_id term-la mattum dhaan w_i irukku.',
        'Ellathaiyum serunga; 2, ½-a cancel pannum.',
        'Gradient descent step (minus slope × η): batch delta rule.',
        'Orey thadava oru example (E_d = ½(t_d − o_d)²): incremental delta rule.'] } },
    help: { say: 'At the start w = (0, 0) every output is 0, so the errors are just the targets 1, 3, 4. The gradient for w_i is minus the sum of error × input.',
      formula: [[R`\frac{\partial E}{\partial w_i} = -\sum_d (t_d - o_d)x_{id}`, L2s('slope of E along w_i', 'w_i direction-la E-oda slope')]],
      steps: [['Errors at w = (0, 0):', R`t - o = 1,\ 3,\ 4`], ['Slope along w0 (inputs all 1):', R`\frac{\partial E}{\partial w_0} = -(1\cdot1 + 3\cdot1 + 4\cdot1) = -8`], ['Slope along w1 (inputs 0, 1, 2):', R`\frac{\partial E}{\partial w_1} = -(1\cdot0 + 3\cdot1 + 4\cdot2) = -11`], ['Batch step with η = 0.1:', R`\Delta w_0 = 0.1 \times 8 = 0.8,\quad \Delta w_1 = 0.1 \times 11 = 1.1`], ['Check with the expanded E of slide 5 at (0, 0):', R`3(0) + 3(0) - 8 = -8,\quad 3(0) + 5(0) - 11 = -11`]],
      answer: 'Gradient at (0, 0) = (−8, −11); one batch step with η = 0.1 moves w to (0.8, 1.1).',
      tg: { say: 'Start w = (0, 0)-la ella outputs-um 0, so errors = targets 1, 3, 4. w_i-oda gradient = −(error × input sum).',
        steps: ['w = (0, 0)-la errors:', 'w0 direction slope (inputs ellam 1):', 'w1 direction slope (inputs 0, 1, 2):', 'η = 0.1-oda batch step:', 'Slide 5 expanded E-oda (0, 0)-la check:'],
        answer: '(0, 0)-la gradient = (−8, −11); η = 0.1-oda oru batch step w-a (0.8, 1.1)-ku kondu pogum.' } },
    check: { q: 'In ∂E/∂wᵢ = −Σ(t − o)xᵢ, where does the minus sign come from?', opts: [['From ∂(t − o)/∂wᵢ = −xᵢ, because o increases with wᵢ', '∂(t − o)/∂wᵢ = −xᵢ-la irundhu, yenna wᵢ yeriyaa o yerum'], ['From the ½ in E', 'E-la irukura ½-la irundhu'], ['From the learning rate', 'Learning rate-la irundhu']], ans: 0,
      why: 'The error is t − o and o grows with wᵢ (slope xᵢ), so the error falls with slope −xᵢ. The ½ only cancels the 2 from the square.', hint: 'Differentiate the inner function t − o with respect to wᵢ.',
      tg: { q: '∂E/∂wᵢ = −Σ(t − o)xᵢ-la minus sign enga irundhu varudhu?', why: 'Error = t − o, o wᵢ-oda yerum (slope xᵢ), so error −xᵢ slope-la korayum. ½ square-la vara 2-a cancel mattum pannum.', hint: 'Ulla function t − o-va wᵢ-a poruthu differentiate pannunga.' } } },

  { k: 'New word', t: 'Batch (true gradient) versus stochastic (incremental) updates', b: `
    ${wordBox('Stochastic (incremental, online) gradient descent', 'Do not wait to see all the examples: after <b>each</b> example, nudge the weights a little using that example\'s error alone. Batch waits for the whole epoch and makes one carefully summed step.', `Batch: ${T(R`\Delta w_i = \eta\sum_d (t_d - o_d)x_{id}`)} once per epoch. Stochastic: ${T(R`\Delta w_i = \eta\,(t_d - o_d)x_{id}`)} after every d.`, 'Almost all neural networks are trained with the stochastic version or its middle ground, <b>mini-batches</b> (Unit V). With small η it follows the batch path closely; it can also escape shallow local minima.', { plain: 'Ella examples-ayum paakka wait pannaadheenga: <b>ovvoru</b> example-kkum appuram, andha example error-a mattum vechu weights-a konjam nagatthunga. Batch mottha epoch-kkum wait panni, kavanamaa sum panna oru step podum.', ml: 'Kittatthatta ella neural networks-um stochastic version illa adhoda nadu vazhi <b>mini-batches</b> (Unit V) vechu dhaan train aagudhu. Chinna η-la batch path-a kittaye follow pannum; shallow local minima-la irundhu thappikkavum mudiyum.' })}
    ${L2s(PSEUDO_EN, PSEUDO_TG)}
    <table class="t mini"><tr><th></th><th>Batch</th><th>${L2s('Stochastic / incremental', 'Stochastic / incremental')}</th></tr>
      <tr><td>${L2s('Updates per epoch', 'Epoch-ku updates')}</td><td>1</td><td>${L2s('one per example (3 here)', 'example-ku onnu (inga 3)')}</td></tr>
      <tr><td>${L2s('Direction', 'Direction')}</td><td>${L2s('true gradient of E', 'E-oda unmaiyaana gradient')}</td><td>${L2s('gradient of one example: noisy', 'oru example gradient: noisy')}</td></tr>
      <tr><td>${L2s('Path on the bowl', 'Bowl-la path')}</td><td>${L2s('smooth, straight towards the bottom', 'smooth, adi nokki nera')}</td><td>${L2s('zig-zag; with fixed η it hovers near w*', 'zig-zag; fixed η-la w* pakkathula sutthum')}</td></tr>
      <tr><td>${L2s('Good for', 'Edhukku nalladhu')}</td><td>${L2s('small data sets, exact analysis', 'chinna data, exact analysis')}</td><td>${L2s('big or streaming data (online learning)', 'periya / streaming data (online learning)')}</td></tr></table>
    <p class="stepinfo" style="margin:10px 0">${L2s('The animation draws both paths on the contour map of slide 5, starting at w = (0, 0) with η = 0.1.', 'Animation rendu paths-ayum slide 5 contour map-la, w = (0, 0)-la start panni η = 0.1-oda varaiyum.')}</p>
    <div class="anim" data-anim="bowl"></div>`,
    help: { say: 'Both versions use the same error × input terms. Batch adds them up over the epoch and applies the total once; stochastic applies each one immediately, so later rows already see the improved weights.',
      steps: [['Batch epoch 1 at w = (0, 0): errors 1, 3, 4.', R`\Delta w = 0.1\,(1+3+4,\ 0+3+8) = (0.8,\ 1.1)`], ['Stochastic, row 1 (x = 0): only the bias moves.', R`(0, 0) \to (0.1, 0)`], ['Row 2 (x = 1) uses the new weights: o = 0.1, error 2.9.', R`(0.1, 0) \to (0.39, 0.29)`], ['Row 3 (x = 2): o = 0.97, error 3.03.', R`(0.39, 0.29) \to (0.693, 0.896)`], ['After 2 epochs: batch E = 0.1685, stochastic E = 0.4503 (both fall from 13).', R`E_{batch} = 0.1685,\quad E_{stoch} = 0.4503`]],
      answer: 'Batch: (0, 0) → (0.8, 1.1) → (1.03, 1.41). Stochastic: 3 smaller steps per epoch, (0.693, 0.896) after epoch 1.',
      tg: { say: 'Rendu version-um adhe error × input terms use pannum. Batch epoch mela add panni total-a oru thadava apply pannum; stochastic ovvonnaiyum udane apply pannum, so adutha rows already improve aana weights-a paakkum.',
        steps: ['w = (0, 0)-la batch epoch 1: errors 1, 3, 4.', 'Stochastic, row 1 (x = 0): bias mattum nagarum.', 'Row 2 (x = 1) pudhu weights use pannum: o = 0.1, error 2.9.', 'Row 3 (x = 2): o = 0.97, error 3.03.', '2 epochs-ku appuram: batch E = 0.1685, stochastic E = 0.4503 (rendum 13-la irundhu korayudhu).'],
        answer: 'Batch: (0, 0) → (0.8, 1.1) → (1.03, 1.41). Stochastic: epoch-ku 3 chinna steps, epoch 1-ku appuram (0.693, 0.896).' } },
    check: { q: 'A data set has 1000 rows. How many weight updates do batch and stochastic gradient descent make in one epoch?', opts: [['Batch 1, stochastic 1000', 'Batch 1, stochastic 1000'], ['Batch 1000, stochastic 1', 'Batch 1000, stochastic 1'], ['Both 1000', 'Rendum 1000']], ans: 0,
      why: 'Batch sums the 1000 contributions and updates once; stochastic updates after every row.', hint: 'Batch = one step per epoch.',
      tg: { q: 'Oru data set-la 1000 rows. Oru epoch-la batch, stochastic evlo weight updates pannum?', why: 'Batch 1000 contributions-ayum add panni oru thadava update pannum; stochastic ovvoru row-kkum appuram update pannum.', hint: 'Batch = epoch-ku oru step.' } } },

  { k: 'Worked example', t: 'The incremental delta rule by hand, update by update', b: `
    <p>${L2s(`Start with ${T(R`w_0 = 0,\ w_1 = 0`)} and ${T(R`\eta = 0.1`)}. For each day in turn: compute ${T(R`o = w_0 + w_1x`)}, the error ${T(R`t - o`)}, then ${T(R`\Delta w_0 = \eta(t-o)\cdot 1`)} and ${T(R`\Delta w_1 = \eta(t-o)\cdot x`)}, and update before the next day. Two epochs = 6 updates.`, `${T(R`w_0 = 0,\ w_1 = 0`)}, ${T(R`\eta = 0.1`)}-la start pannunga. Ovvoru naalukkum varisaiyaa: ${T(R`o = w_0 + w_1x`)}, error ${T(R`t - o`)}, appuram ${T(R`\Delta w_0 = \eta(t-o)\cdot 1`)}, ${T(R`\Delta w_1 = \eta(t-o)\cdot x`)} kandupidichu, adutha naal-ku munnaadi update pannunga. Rendu epochs = 6 updates.`)}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('<b>Top:</b> the 3 days and the current line (it rotates up as w1 grows). <b>Left:</b> the 6 updates. <b>Right:</b> o, the error, both Δw and the new weights, with their working.', '<b>Mela:</b> 3 naal, current line (w1 valara valara mela thirumbum). <b>Left:</b> 6 updates. <b>Right:</b> o, error, rendu Δw, pudhu weights, working-oda.')}</p>
    <div class="anim" data-anim="handupdate"></div>`,
    help: { say: 'Each update uses the weights left by the previous update. A day with x = 0 changes only the bias weight, because Δw1 = η(t − o)·0 = 0.',
      steps: [['Epoch 1, day 1 (x = 0, t = 1): o = 0, error 1.', R`\Delta w = (0.1,\ 0) \Rightarrow w = (0.1,\ 0)`], ['Day 2 (x = 1, t = 3): o = 0.1, error 2.9.', R`\Delta w = (0.29,\ 0.29) \Rightarrow w = (0.39,\ 0.29)`], ['Day 3 (x = 2, t = 4): o = 0.39 + 0.58 = 0.97, error 3.03.', R`\Delta w = (0.303,\ 0.606) \Rightarrow w = (0.693,\ 0.896)`], ['Epoch 2, day 1: o = 0.693, error 0.307.', R`w = (0.7237,\ 0.896)`], ['Day 2: o = 1.6197, error 1.3803.', R`w = (0.86173,\ 1.03403)`], ['Day 3: o = 0.86173 + 2.06806 = 2.92979, error 1.07021.', R`w = (0.968751,\ 1.248072)`]],
      answer: 'After 2 epochs w = (0.968751, 1.248072), moving towards w* = (1.1667, 1.5).',
      tg: { say: 'Ovvoru update-um munnaadi update vitta weights-a use pannum. x = 0 naal bias weight-a mattum maathum, yenna Δw1 = η(t − o)·0 = 0.',
        steps: ['Epoch 1, day 1 (x = 0, t = 1): o = 0, error 1.', 'Day 2 (x = 1, t = 3): o = 0.1, error 2.9.', 'Day 3 (x = 2, t = 4): o = 0.39 + 0.58 = 0.97, error 3.03.', 'Epoch 2, day 1: o = 0.693, error 0.307.', 'Day 2: o = 1.6197, error 1.3803.', 'Day 3: o = 0.86173 + 2.06806 = 2.92979, error 1.07021.'],
        answer: '2 epochs-ku appuram w = (0.968751, 1.248072), w* = (1.1667, 1.5) nokki pogudhu.' } } },

  { k: 'Worked example', t: 'Both epochs in one table, E after each epoch, and the batch version', b: `
    <p><b>Incremental (stochastic)</b>, ${T(R`\eta = 0.1`)}, start ${T(R`w = (0, 0)`)}, ${T(R`E(0,0) = 13`)}:</p>
    <div style="overflow:auto">${INC_TABLE(true)}</div>
    <p style="margin-top:10px"><b>Batch</b> on the same data (all three errors with the <b>same</b> weights, one step per epoch):</p>
    <div style="overflow:auto">${BAT_TABLE(true)}</div>
    <div class="remember">E falls 13 → ${f4(E1)} → ${f4(E2)} (incremental) and 13 → 1.125 → 0.1685 (batch). Both head for ${T(R`w^* = (1.1667, 1.5)`)}, ${T(R`E_{\min} = 0.0833`)}. Here batch is faster per epoch because the x = 0 row wastes one incremental step on the bias alone; on big data sets the incremental version usually wins because it makes thousands of updates per epoch.</div>
    <p class="stepinfo">${L2s('Exam tip: write the table with the columns x, t, o, t − o, Δw0, Δw1, w0, w1, and compute E with the weights at the end of the epoch.', 'Exam tip: x, t, o, t − o, Δw0, Δw1, w0, w1 columns-oda table ezhudhunga; epoch mudivu weights-oda E kandupidinga.')}</p>`,
    tb: `
    <p><b>Incremental (stochastic)</b>, ${T(R`\eta = 0.1`)}, start ${T(R`w = (0, 0)`)}, ${T(R`E(0,0) = 13`)}:</p>
    <div style="overflow:auto">${INC_TABLE(false)}</div>
    <p style="margin-top:10px">Adhe data-la <b>Batch</b> (moonu errors-um <b>adhe</b> weights-oda, epoch-ku oru step):</p>
    <div style="overflow:auto">${BAT_TABLE(false)}</div>
    <div class="remember">E korayudhu 13 → ${f4(E1)} → ${f4(E2)} (incremental), 13 → 1.125 → 0.1685 (batch). Rendum ${T(R`w^* = (1.1667, 1.5)`)}, ${T(R`E_{\min} = 0.0833`)} nokki pogudhu. Inga batch epoch-ku fast, yenna x = 0 row oru incremental step-a bias-ku mattum waste pannudhu; periya data-la incremental dhaan perumbaalum jeyikkum, yenna epoch-ku aayiram updates pannum.</div>
    <p class="stepinfo">Exam tip: x, t, o, t − o, Δw0, Δw1, w0, w1 columns-oda table ezhudhunga; epoch mudivu weights-oda E kandupidinga.</p>`,
    help: { say: 'E is computed with the weights at the end of the epoch, over all three rows. For batch, all three outputs in an epoch use the same weights and the summed correction is applied once.',
      steps: [['Incremental, end of epoch 1, w = (0.693, 0.896): outputs.', R`o = 0.693,\ 1.589,\ 2.485`], ['Errors and E.', R`E = \tfrac12(0.307^2 + 1.411^2 + 1.515^2) = \tfrac12(0.094249 + 1.990921 + 2.295225) = 2.1902`], ['Batch epoch 2 at w = (0.8, 1.1): outputs and errors.', R`o = 0.8,\ 1.9,\ 3.0;\quad t - o = 0.2,\ 1.1,\ 1.0`], ['Sums and step.', R`\Delta w_0 = 0.1(2.3) = 0.23,\ \ \Delta w_1 = 0.1(0 + 1.1 + 2.0) = 0.31`], ['New batch weights and E.', R`w = (1.03,\ 1.41),\quad E = \tfrac12(0.03^2 + 0.56^2 + 0.15^2) = 0.1685`]],
      answer: 'Incremental: E = 2.1902 then 0.4503. Batch: w = (0.8, 1.1), (1.03, 1.41); E = 1.125, 0.1685.',
      tg: { say: 'Epoch mudivu weights-oda, moonu rows mela E kandupidikkanum. Batch-la oru epoch-la moonu outputs-um adhe weights use pannum, sum panna correction oru thadava apply aagum.',
        steps: ['Incremental, epoch 1 mudivu, w = (0.693, 0.896): outputs.', 'Errors, E.', 'w = (0.8, 1.1)-la batch epoch 2: outputs, errors.', 'Sums, step.', 'Pudhu batch weights, E.'],
        answer: 'Incremental: E = 2.1902, appuram 0.4503. Batch: w = (0.8, 1.1), (1.03, 1.41); E = 1.125, 0.1685.' } },
    check: { q: 'In epoch 1 of the incremental run, why is Δw1 = 0 for day 1?', opts: [['Because x = 0 on day 1', 'Day 1-la x = 0'], ['Because the error is 0', 'Error 0'], ['Because w1 starts at 0', 'w1 0-la start aagudhu']], ans: 0,
      why: 'Δw1 = η(t − o)x = 0.1 × 1 × 0 = 0. An input of 0 contributes nothing to its weight, however big the error.', hint: 'Look at the formula for Δw1.',
      tg: { q: 'Incremental run epoch 1-la day 1-ku Δw1 = 0 yen?', why: 'Δw1 = η(t − o)x = 0.1 × 1 × 0 = 0. Error evlo periyadhaa irundhaalum input 0-na adhoda weight-ku onnum kidaikkaadhu.', hint: 'Δw1 formula-va paarunga.' } } },

  { k: 'Theory', t: 'The learning rate η: slow, good, oscillating, diverging', b: `
    <p>Take one weight with a bowl ${T(R`E = \tfrac12 a\,(w - w^*)^2`)} (curvature a). One gradient step gives ${T(R`w - w^* \leftarrow (1 - \eta a)(w - w^*)`)}. The distance to the bottom is multiplied by ${T(R`1 - \eta a`)} every step:</p>
    <table class="t"><tr><th>η</th><th>${T(R`1 - \eta a`)}</th><th>Behaviour</th><th>Our data (batch, a<sub>max</sub> = 7.162)</th></tr>
      <tr><td>very small</td><td>just below 1</td><td>🐢 <b>slow</b>: tiny steps</td><td>η = 0.01: E after 20 epochs still 0.7456</td></tr>
      <tr><td>${T(R`\eta < 1/a`)}</td><td>between 0 and 1</td><td>✅ <b>good</b>: smooth, no overshoot</td><td>η = 0.1: E = 0.0834 after 20 epochs</td></tr>
      <tr><td>${T(R`1/a < \eta < 2/a`)}</td><td>between −1 and 0</td><td>⚠ <b>oscillating</b>: jumps across the valley, still converges</td><td>η = 0.2: E = 2.5 after epoch 1, then 0.0833</td></tr>
      <tr><td>${T(R`\eta > 2/a`)}</td><td>below −1</td><td>❌ <b>diverging</b>: every jump bigger, E explodes</td><td>η = 0.3: E = 3304.5 after 20 epochs</td></tr></table>
    <div class="fbox">${T(R`\text{batch converges} \iff 0 < \eta < \frac{2}{\lambda_{\max}} = \frac{2}{7.162} = 0.2792`)}</div>
    <div class="remember">With several weights, a is replaced by the eigenvalues λ of the curvature matrix H = Σ x xᵀ: the <b>steepest</b> direction (λ<sub>max</sub>) sets the upper limit, the <b>flattest</b> (λ<sub>min</sub> = 0.838) sets how slow the last part is. For the incremental rule a common rule of thumb is ${T(R`\eta < 2/\lVert\mathbf{x}\rVert^2`)} for every example; scaling the inputs (Topic 7) makes a safe η easy to find.</div>`,
    tb: `
    <p>Bowl ${T(R`E = \tfrac12 a\,(w - w^*)^2`)} (curvature a) irukura oru weight edunga. Oru gradient step ${T(R`w - w^* \leftarrow (1 - \eta a)(w - w^*)`)} kudukkum. Adi-ku dhooram ovvoru step-um ${T(R`1 - \eta a`)}-aal multiply aagum:</p>
    <table class="t"><tr><th>η</th><th>${T(R`1 - \eta a`)}</th><th>Nadavadikkai</th><th>Namma data (batch, a<sub>max</sub> = 7.162)</th></tr>
      <tr><td>romba chinnadhu</td><td>1-ku konjam keezha</td><td>🐢 <b>slow</b>: kutti steps</td><td>η = 0.01: 20 epochs-ku appuram kooda E 0.7456</td></tr>
      <tr><td>${T(R`\eta < 1/a`)}</td><td>0-ku 1-ku naduvula</td><td>✅ <b>good</b>: smooth, overshoot illa</td><td>η = 0.1: 20 epochs-la E = 0.0834</td></tr>
      <tr><td>${T(R`1/a < \eta < 2/a`)}</td><td>−1-ku 0-ku naduvula</td><td>⚠ <b>oscillating</b>: valley-a thaandi kudhikkum, aanaalum converge</td><td>η = 0.2: epoch 1-la E = 2.5, appuram 0.0833</td></tr>
      <tr><td>${T(R`\eta > 2/a`)}</td><td>−1-ku keezha</td><td>❌ <b>diverging</b>: ovvoru kudhippum periyadhu, E vedikkum</td><td>η = 0.3: 20 epochs-la E = 3304.5</td></tr></table>
    <div class="fbox">${T(R`\text{batch converges} \iff 0 < \eta < \frac{2}{\lambda_{\max}} = \frac{2}{7.162} = 0.2792`)}</div>
    <div class="remember">Pala weights irundhaa a-ku badhila curvature matrix H = Σ x xᵀ-oda eigenvalues λ: <b>romba steep</b> direction (λ<sub>max</sub>) upper limit-a fix pannum, <b>romba flat</b> direction (λ<sub>min</sub> = 0.838) kadaisi part evlo slow nu fix pannum. Incremental rule-ku ovvoru example-kkum ${T(R`\eta < 2/\lVert\mathbf{x}\rVert^2`)} nu oru rule of thumb; inputs-a scale panna (Topic 7) safe η easy-aa kidaikkum.</div>`,
    help: { say: 'Each step multiplies the distance to the bottom by (1 − ηa). Its size must be below 1 to shrink; if it is negative the weight jumps to the other side of the valley every step.',
      steps: [['One weight, a = 4, start 1 unit from the bottom, η = 0.1:', R`1 - 0.1 \times 4 = 0.6:\ \ 1 \to 0.6 \to 0.36`], ['η = 0.4:', R`1 - 1.6 = -0.6:\ \ 1 \to -0.6 \to 0.36 \ (\text{oscillates, converges})`], ['η = 0.6:', R`1 - 2.4 = -1.4:\ \ 1 \to -1.4 \to 1.96 \ (\text{diverges})`], ['Limits for a = 4:', R`1/a = 0.25,\quad 2/a = 0.5`], ['Our data: eigenvalues of H = [[3, 3], [3, 5]].', R`\lambda = 4 \pm \sqrt{10} = 7.162,\ 0.838 \Rightarrow \eta < 0.2792`]],
      answer: 'Good: η < 1/λmax = 0.1396; oscillating: 0.1396 to 0.2792; diverging: η > 0.2792.',
      tg: { say: 'Ovvoru step-um adi-ku dhooratha (1 − ηa)-aal multiply pannum. Adhu kuraiya adhoda size 1-ku keezha irukkanum; negative-na weight ovvoru step-um valley-oda maru pakkam kudhikkum.',
        steps: ['Oru weight, a = 4, adi-la irundhu 1 unit, η = 0.1:', 'η = 0.4:', 'η = 0.6:', 'a = 4-ku limits:', 'Namma data: H = [[3, 3], [3, 5]]-oda eigenvalues.'],
        answer: 'Good: η < 1/λmax = 0.1396; oscillating: 0.1396 to 0.2792; diverging: η > 0.2792.' } },
    check: { q: 'For a single weight with curvature a = 10, which η makes gradient descent diverge?', opts: ['0.25', '0.05', '0.15'], ans: 0,
      why: 'Divergence needs η > 2/a = 0.2. Only 0.25 is above it (1 − 2.5 = −1.5, size > 1). 0.15 oscillates but converges, 0.05 is smooth.', hint: 'Compare each η with 2/a.',
      tg: { q: 'Curvature a = 10 irukura oru weight-ku endha η gradient descent-a diverge panna vekkum?', why: 'Diverge aaga η > 2/a = 0.2 venum. 0.25 mattum dhaan adhukku mela (1 − 2.5 = −1.5, size > 1). 0.15 aadum aana converge aagum, 0.05 smooth.', hint: 'Ovvoru η-vaiyum 2/a-oda compare pannunga.' } } },

  { k: 'Derivation', t: 'The generalised delta rule for a sigmoid unit', b: `
    <p>A linear unit can only output straight lines. For a <b>sigmoid unit</b> (Topic 36) the output is squashed: ${T(R`net = \sum_i w_i x_i,\ \ o = \sigma(net) = \frac{1}{1 + e^{-net}}`)}. Its derivative is ${T(R`\sigma'(net) = o\,(1 - o)`)} (Topic 5). The chain rule now has one more link:</p>
    <div class="fbox big">${T(R`\frac{\partial E}{\partial w_i} = \underbrace{\frac{\partial E}{\partial o}}_{-(t-o)}\cdot\underbrace{\frac{\partial o}{\partial net}}_{o(1-o)}\cdot\underbrace{\frac{\partial net}{\partial w_i}}_{x_i}\qquad\Longrightarrow\qquad \Delta w_i = \eta\,\delta\,x_i,\quad \delta = (t - o)\,o\,(1 - o)`)}</div>
    <ul class="pts"><li>δ ("delta") is the <b>error signal</b> of the unit: the error, multiplied by how sensitive the output is.</li>
      <li>${T(R`o(1-o) \le 0.25`)} (largest at o = 0.5). When the unit is <b>saturated</b> (o near 0 or 1) the factor is tiny and learning almost stops, even if the error is big.</li>
      <li>For a linear unit ${T(R`\partial o/\partial net = 1`)}, so δ = t − o and we get back the plain delta rule. That is why this is called the <b>generalised</b> delta rule.</li></ul>`,
    tb: `
    <p>Linear unit straight lines mattum dhaan output pannum. <b>Sigmoid unit</b>-la (Topic 36) output squash aagum: ${T(R`net = \sum_i w_i x_i,\ \ o = \sigma(net) = \frac{1}{1 + e^{-net}}`)}. Adhoda derivative ${T(R`\sigma'(net) = o\,(1 - o)`)} (Topic 5). Ippo chain rule-la innoru link:</p>
    <div class="fbox big">${T(R`\frac{\partial E}{\partial w_i} = \underbrace{\frac{\partial E}{\partial o}}_{-(t-o)}\cdot\underbrace{\frac{\partial o}{\partial net}}_{o(1-o)}\cdot\underbrace{\frac{\partial net}{\partial w_i}}_{x_i}\qquad\Longrightarrow\qquad \Delta w_i = \eta\,\delta\,x_i,\quad \delta = (t - o)\,o\,(1 - o)`)}</div>
    <ul class="pts"><li>δ ("delta") = unit-oda <b>error signal</b>: error × output evlo sensitive.</li>
      <li>${T(R`o(1-o) \le 0.25`)} (o = 0.5-la maximum). Unit <b>saturate</b> aanaa (o 0 illa 1 pakkam) factor romba chinnadhu, error periyadhaa irundhaalum learning kittatthatta nikkum.</li>
      <li>Linear unit-ku ${T(R`\partial o/\partial net = 1`)}, so δ = t − o, plain delta rule thirumba varum. Adhanaala dhaan idhu <b>generalised</b> delta rule.</li></ul>`,
    derive: { title: 'Gradient for one sigmoid unit and one example', steps: [
      ['Error of one example, output of a sigmoid unit.', R`E = \tfrac12(t - o)^2,\quad o = \sigma(net),\quad net = \sum_j w_j x_j`],
      ['E depends on w_i only through net, and net through o: chain rule with three links.', R`\frac{\partial E}{\partial w_i} = \frac{\partial E}{\partial o}\,\frac{\partial o}{\partial net}\,\frac{\partial net}{\partial w_i}`],
      ['First link (outer square).', R`\frac{\partial E}{\partial o} = -(t - o)`],
      ['Second link: the derivative of the sigmoid.', R`\frac{\partial o}{\partial net} = \sigma(net)\,(1 - \sigma(net)) = o\,(1 - o)`],
      ['Third link: net is linear in the weights.', R`\frac{\partial net}{\partial w_i} = x_i`],
      ['Multiply and step downhill.', R`\Delta w_i = -\eta\frac{\partial E}{\partial w_i} = \eta\,(t - o)\,o\,(1 - o)\,x_i`],
      ['Name the error signal δ.', R`\delta = (t - o)\,o\,(1 - o),\qquad \Delta w_i = \eta\,\delta\,x_i`]],
      tg: { title: 'Oru sigmoid unit, oru example-ku gradient', steps: [
        'Oru example error, sigmoid unit output.',
        'E, w_i-a net vazhiyaa mattum depend pannum, net-a o vazhiyaa: moonu links chain rule.',
        'First link (veliya square).',
        'Second link: sigmoid-oda derivative.',
        'Third link: net weights-la linear.',
        'Multiply panni keezha step.',
        'Error signal-ku δ nu peru.'] } },
    help: { say: 'The sigmoid adds one factor, o(1 − o), to the plain delta rule. This factor is at most 0.25 and becomes tiny when the output is near 0 or 1.',
      steps: [['o = 0.5 (net = 0): the factor is largest.', R`o(1 - o) = 0.5 \times 0.5 = 0.25`], ['o = 0.9:', R`0.9 \times 0.1 = 0.09`], ['o = 0.99 (saturated):', R`0.99 \times 0.01 = 0.0099`], ['Same error t − o = −0.5 at o = 0.5: δ.', R`\delta = -0.5 \times 0.25 = -0.125`], ['Linear unit: ∂o/∂net = 1, so δ = t − o.', R`\delta_{linear} = t - o`]],
      answer: 'δ = (t − o)·o(1 − o); the factor o(1 − o) is 0.25 at o = 0.5 and 0.0099 at o = 0.99.',
      tg: { say: 'Sigmoid plain delta rule-ku o(1 − o) nu oru factor serkkum. Indha factor maximum 0.25, output 0 illa 1 pakkam pona romba chinnadhaagum.',
        steps: ['o = 0.5 (net = 0): factor maximum.', 'o = 0.9:', 'o = 0.99 (saturated):', 'o = 0.5-la adhe error t − o = −0.5: δ.', 'Linear unit: ∂o/∂net = 1, so δ = t − o.'],
        answer: 'δ = (t − o)·o(1 − o); o(1 − o) factor o = 0.5-la 0.25, o = 0.99-la 0.0099.' } },
    check: { q: 'A sigmoid unit outputs o = 0.98 but the target is t = 0. Why does it learn very slowly?', opts: [['o(1 − o) = 0.0196 is tiny, so δ is small although the error is big', 'o(1 − o) = 0.0196 romba chinnadhu, so error periyadhaa irundhaalum δ chinnadhu'], ['The error is small', 'Error chinnadhu'], ['The sigmoid has no derivative', 'Sigmoid-ku derivative illa']], ans: 0,
      why: 'Error t − o = −0.98 is large, but δ = −0.98 × 0.98 × 0.02 = −0.0192: the saturated sigmoid hides the error. This is the "saturation" problem.', hint: 'Compute o(1 − o) for o = 0.98.',
      tg: { q: 'Oru sigmoid unit o = 0.98 output pannudhu, aana target t = 0. Yen romba slow-aa kathukkudhu?', why: 'Error t − o = −0.98 periyadhu, aana δ = −0.98 × 0.98 × 0.02 = −0.0192: saturate aana sigmoid error-a maraikkudhu. Idhu "saturation" problem.', hint: 'o = 0.98-ku o(1 − o) kandupidinga.' } } },

  { k: 'Worked example', t: 'One generalised delta update by hand, and a look ahead to backpropagation', b: `
    <p>A sigmoid unit with bias input and one input: ${T(R`\mathbf{x} = (1, 2)`)}, ${T(R`\mathbf{w} = (0, 0.5)`)}, target ${T('t = 1')}, ${T(R`\eta = 0.5`)}.</p>
    <table class="t"><tr><th>Step</th><th>Working</th><th>Value</th></tr>
      <tr><td>net</td><td>0 × 1 + 0.5 × 2</td><td><b>1</b></td></tr>
      <tr><td>o = σ(net)</td><td>1 / (1 + e<sup>−1</sup>) = 1 / 1.3679</td><td><b>${f4(SG.o)}</b></td></tr>
      <tr><td>E</td><td>½ (1 − ${f4(SG.o)})²</td><td>${f4(SG.E)}</td></tr>
      <tr><td>δ = (t − o) o (1 − o)</td><td>${f4(1 - SG.o)} × ${f4(SG.o)} × ${f4(1 - SG.o)}</td><td><b>${f4(SG.d)}</b></td></tr>
      <tr><td>Δw0 = η δ x0</td><td>0.5 × ${f4(SG.d)} × 1</td><td>${f4(SG.eta * SG.d)}</td></tr>
      <tr><td>Δw1 = η δ x1</td><td>0.5 × ${f4(SG.d)} × 2</td><td>${f4(SG.eta * SG.d * 2)}</td></tr>
      <tr><td>new w</td><td>(0 + ${f4(SG.eta * SG.d)}, 0.5 + ${f4(SG.eta * SG.d * 2)})</td><td><b>(${f4(SG.nw[0])}, ${f4(SG.nw[1])})</b></td></tr>
      <tr><td>check</td><td>new net = ${f4(SG.nw[0] + 2 * SG.nw[1])}, new o = ${f4(SG.o2)}</td><td>E: ${f4(SG.E)} → ${f4(SG.E2)}</td></tr></table>
    <div class="remember"><b>Preview of Unit V (Topics 42–46).</b> In a network, an output unit k has a target, so ${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)} exactly as here. A <b>hidden</b> unit h has no target; backpropagation gives it the error signals of the units it feeds, sent back through the weights: ${T(R`\delta_h = o_h(1 - o_h)\sum_k w_{kh}\,\delta_k`)}. Every weight is then updated by the same rule ${T(R`\Delta w = \eta\,\delta\,x`)}.</div>`,
    tb: `
    <p>Bias input, oru input irukura sigmoid unit: ${T(R`\mathbf{x} = (1, 2)`)}, ${T(R`\mathbf{w} = (0, 0.5)`)}, target ${T('t = 1')}, ${T(R`\eta = 0.5`)}.</p>
    <table class="t"><tr><th>Step</th><th>Working</th><th>Value</th></tr>
      <tr><td>net</td><td>0 × 1 + 0.5 × 2</td><td><b>1</b></td></tr>
      <tr><td>o = σ(net)</td><td>1 / (1 + e<sup>−1</sup>) = 1 / 1.3679</td><td><b>${f4(SG.o)}</b></td></tr>
      <tr><td>E</td><td>½ (1 − ${f4(SG.o)})²</td><td>${f4(SG.E)}</td></tr>
      <tr><td>δ = (t − o) o (1 − o)</td><td>${f4(1 - SG.o)} × ${f4(SG.o)} × ${f4(1 - SG.o)}</td><td><b>${f4(SG.d)}</b></td></tr>
      <tr><td>Δw0 = η δ x0</td><td>0.5 × ${f4(SG.d)} × 1</td><td>${f4(SG.eta * SG.d)}</td></tr>
      <tr><td>Δw1 = η δ x1</td><td>0.5 × ${f4(SG.d)} × 2</td><td>${f4(SG.eta * SG.d * 2)}</td></tr>
      <tr><td>pudhu w</td><td>(0 + ${f4(SG.eta * SG.d)}, 0.5 + ${f4(SG.eta * SG.d * 2)})</td><td><b>(${f4(SG.nw[0])}, ${f4(SG.nw[1])})</b></td></tr>
      <tr><td>check</td><td>pudhu net = ${f4(SG.nw[0] + 2 * SG.nw[1])}, pudhu o = ${f4(SG.o2)}</td><td>E: ${f4(SG.E)} → ${f4(SG.E2)}</td></tr></table>
    <div class="remember"><b>Unit V preview (Topics 42–46).</b> Network-la output unit k-ku target irukku, so ${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)} inga maadhiriye. <b>Hidden</b> unit h-ku target illa; backpropagation adhu feed pannura units-oda error signals-a weights vazhiyaa thirumba anuppi kudukkum: ${T(R`\delta_h = o_h(1 - o_h)\sum_k w_{kh}\,\delta_k`)}. Appuram ovvoru weight-um adhe rule ${T(R`\Delta w = \eta\,\delta\,x`)}-aal update aagum.</div>`,
    help: { say: 'Compute net, squash it with the sigmoid, form δ from the error and the slope o(1 − o), then move each weight by η δ times its input.',
      formula: [[R`\Delta w_i = \eta\,(t - o)\,o\,(1 - o)\,x_i`, L2s('generalised delta rule', 'generalised delta rule')]],
      steps: [['Weighted sum.', R`net = 0(1) + 0.5(2) = 1`], ['Sigmoid.', R`o = \frac{1}{1 + e^{-1}} = \frac{1}{1.3679} = 0.7311`], ['Error signal.', R`\delta = (1 - 0.7311)(0.7311)(0.2689) = 0.0529`], ['Weight changes.', R`\Delta w_0 = 0.5(0.0529)(1) = 0.0264,\quad \Delta w_1 = 0.5(0.0529)(2) = 0.0529`], ['New weights and the check.', R`\mathbf{w} = (0.0264,\ 0.5529),\quad o_{new} = 0.7562 > 0.7311`]],
      answer: 'δ = 0.0529, w → (0.0264, 0.5529); the output rises 0.7311 → 0.7562 towards t = 1.',
      tg: { say: 'net kandupidichu, sigmoid-aal squash panni, error, slope o(1 − o)-la irundhu δ panni, ovvoru weight-ayum η δ × adhoda input alavu nagatthunga.',
        steps: ['Weighted sum.', 'Sigmoid.', 'Error signal.', 'Weight changes.', 'Pudhu weights, check.'],
        answer: 'δ = 0.0529, w → (0.0264, 0.5529); output 0.7311 → 0.7562, t = 1 nokki yerudhu.' } } },

  { k: 'Compare', t: 'Perceptron rule vs delta rule vs Hebb rule; ADALINE and MADALINE', b: `
    <table class="t"><tr><th></th><th>Perceptron rule (Topic 38)</th><th>Delta rule (this topic)</th><th>Hebb rule (Topic 39)</th></tr>
      <tr><td><b>Update</b></td><td>${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}, o = thresholded ±1</td><td>${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}, o = w·x (real value)</td><td>${T(R`\Delta w_i = \eta\,x_i\,y`)} (input × output)</td></tr>
      <tr><td><b>Output used for learning</b></td><td>step / sign</td><td>linear (sigmoid in the generalised rule)</td><td>any (often bipolar)</td></tr>
      <tr><td><b>Needs a target?</b></td><td>yes</td><td>yes</td><td>no (unsupervised; supervised Hebb puts y = t)</td></tr>
      <tr><td><b>When does it change w?</b></td><td>only on a misclassified example</td><td>on every example (unless o = t exactly)</td><td>every example; no error at all</td></tr>
      <tr><td><b>What it minimises</b></td><td>number of mistakes (no smooth loss)</td><td>squared error E</td><td>nothing; strengthens co-active links</td></tr>
      <tr><td><b>Converges?</b></td><td>in finite steps if data is linearly separable; otherwise never settles</td><td>to the minimum-E weights (for small η), separable or not</td><td>no guarantee; weights can grow without bound</td></tr></table>
    <div class="pickrow" style="align-items:flex-start"><div><b>ADALINE</b> (ADAptive LINear Element, Widrow and Hoff, 1960): one unit; trained on its <b>linear</b> output with the delta (LMS) rule; a threshold is applied only to give the class. Used in echo cancellers and adaptive filters.</div>
    <div><b>MADALINE</b> (Many ADALINEs): a layer of ADALINEs whose ±1 outputs feed a <b>fixed</b> logic unit (AND, OR or majority). Trained by MRI / MRII ("minimal disturbance": change the ADALINE whose net is closest to 0). Can solve XOR, which one ADALINE cannot: an early multi-layer network.</div></div>`,
    tb: `
    <table class="t"><tr><th></th><th>Perceptron rule (Topic 38)</th><th>Delta rule (indha topic)</th><th>Hebb rule (Topic 39)</th></tr>
      <tr><td><b>Update</b></td><td>${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}, o = threshold ±1</td><td>${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)}, o = w·x (real value)</td><td>${T(R`\Delta w_i = \eta\,x_i\,y`)} (input × output)</td></tr>
      <tr><td><b>Learning-ku use aagura output</b></td><td>step / sign</td><td>linear (generalised rule-la sigmoid)</td><td>edhuvum (perumbaalum bipolar)</td></tr>
      <tr><td><b>Target venumaa?</b></td><td>aamaa</td><td>aamaa</td><td>venaam (unsupervised; supervised Hebb-la y = t)</td></tr>
      <tr><td><b>Eppo w maarum?</b></td><td>thappaa classify aana example-la mattum</td><td>ovvoru example-layum (o = t exact-aa irundhaa thavira)</td><td>ovvoru example-um; error-e illa</td></tr>
      <tr><td><b>Edha minimise pannum</b></td><td>mistakes ennikkai (smooth loss illa)</td><td>squared error E</td><td>onnum illa; serndhu active aagura links-a strong pannum</td></tr>
      <tr><td><b>Converge aagumaa?</b></td><td>data linearly separable-na finite steps-la; illa-na settle aagaadhu</td><td>minimum-E weights-ku (chinna η-ku), separable-o illaiyo</td><td>guarantee illa; weights alavillaama valaralaam</td></tr></table>
    <div class="pickrow" style="align-items:flex-start"><div><b>ADALINE</b> (ADAptive LINear Element, Widrow, Hoff, 1960): oru unit; adhoda <b>linear</b> output-la delta (LMS) rule-aal train aagum; class kudukka mattum threshold. Echo cancellers, adaptive filters-la use aanadhu.</div>
    <div><b>MADALINE</b> (Many ADALINEs): ADALINEs layer, avanga ±1 outputs oru <b>fixed</b> logic unit-ku (AND, OR, majority) pogum. MRI / MRII ("minimal disturbance": net 0-ku romba kitta irukura ADALINE-a maathu) vechu train aagum. Oru ADALINE-aal mudiyaadha XOR-a solve pannum: aarambakaala multi-layer network.</div></div>`,
    help: { say: 'The perceptron and delta rules have the same formula but differ in which output they use. Hebb has no error term at all.',
      steps: [['Example x = (1, 2), w = (0, 0.5), t = −1, η = 0.1. net:', R`net = 0 + 1 = 1`], ['Perceptron: o = sign(1) = +1, error −2.', R`\Delta\mathbf{w} = 0.1(-2)(1, 2) = (-0.2,\ -0.4)`], ['Delta: o = 1 (linear), error −2 as well here.', R`\Delta\mathbf{w} = (-0.2,\ -0.4)`], ['Now net = 3: perceptron error still −2, delta error −4.', R`\Delta\mathbf{w}_{delta} = 0.1(-4)(1, 2) = (-0.4,\ -0.8)`], ['Hebb with y = o = 1 (no target used):', R`\Delta\mathbf{w} = 0.1(1)(1, 2) = (0.1,\ 0.2)`]],
      answer: 'Perceptron: fixed ±2 error; delta: error grows with how wrong net is; Hebb: no error, can even push the wrong way.',
      tg: { say: 'Perceptron, delta rules-ku same formula, aana endha output use pannudhu nu vithyaasam. Hebb-la error term-e illa.',
        steps: ['Example x = (1, 2), w = (0, 0.5), t = −1, η = 0.1. net:', 'Perceptron: o = sign(1) = +1, error −2.', 'Delta: o = 1 (linear), inga error-um −2.', 'Ippo net = 3: perceptron error innum −2, delta error −4.', 'y = o = 1 vechu Hebb (target use illa):'],
        answer: 'Perceptron: fixed ±2 error; delta: net evlo thappu-o adhukku error valarum; Hebb: error illa, thappaana direction-la kooda thallum.' } },
    check: { q: 'On data that is NOT linearly separable, which rule still settles to fixed weights for a small η?', opts: [['Delta rule', 'Delta rule'], ['Perceptron rule', 'Perceptron rule'], ['Neither', 'Rendum illa']], ans: 0,
      why: 'The delta rule minimises the smooth bowl-shaped E, which always has a minimum, so it settles near the least-squares weights. The perceptron rule keeps correcting the mistakes that can never all go away.', hint: 'Which rule has a loss with a bottom?',
      tg: { q: 'Linearly separable ILLAADHA data-la, chinna η-ku endha rule fixed weights-la settle aagum?', why: 'Delta rule smooth bowl-shape E-a minimise pannum, adhukku eppovum minimum irukku, so least-squares weights pakkathula settle aagum. Perceptron rule ellam poga mudiyaadha thappugal-a correct pannikitte irukkum.', hint: 'Endha rule-oda loss-ku adi irukku?' } } },

  { k: 'Watch out', t: 'Common mistakes with the delta rule', b: `
    <ol class="pts">
      <li><b>Using the thresholded output in the update.</b> ADALINE learns from the <b>linear</b> output ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)}; using sign(w·x) turns it back into the perceptron rule.</li>
      <li><b>Forgetting the bias input.</b> Without x<sub>0</sub> = 1 the line must pass through the origin: on our data the best you can then reach is w1 = 11/5 = 2.2 with E = 0.9, not 0.0833.</li>
      <li><b>Wrong sign.</b> ${T(R`w \leftarrow w + \eta\,(t - o)\,x`)}. Writing (o − t) walks <b>uphill</b>: E grows every step.</li>
      <li><b>Mixing batch and incremental.</b> In batch, compute all outputs with the <b>same</b> weights and update once at the end of the epoch; reset the accumulated Δw to 0 every epoch.</li>
      <li><b>η too large, or inputs not scaled.</b> Big inputs make the bowl steep (large λ<sub>max</sub>), so a "normal" η diverges. Scale inputs or lower η when E grows.</li>
      <li><b>Sigmoid unit without o(1 − o).</b> The generalised rule needs ${T(R`\delta = (t - o)\,o\,(1 - o)`)}; dropping the factor is not the gradient.</li>
      <li><b>Expecting E = 0.</b> If no line fits every row, E stops at E<sub>min</sub> &gt; 0 (here 0.0833). That is the best possible, not a bug.</li></ol>
    <div class="remember">Check list for an exam answer: ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)} (with x<sub>0</sub> = 1) → ${T(R`t - o`)} → ${T(R`\Delta w_i = \eta(t-o)x_i`)} for <b>every</b> weight → new w → next row; E at the end of the epoch.</div>`,
    tb: `
    <ol class="pts">
      <li><b>Update-la threshold output use panradhu.</b> ADALINE <b>linear</b> output ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)}-la irundhu kathukkum; sign(w·x) use panna adhu thirumba perceptron rule aagidum.</li>
      <li><b>Bias input-a marakkuradhu.</b> x<sub>0</sub> = 1 illa-na line origin vazhiyaa dhaan pogum: namma data-la appo best w1 = 11/5 = 2.2, E = 0.9; 0.0833 illa.</li>
      <li><b>Thappaana sign.</b> ${T(R`w \leftarrow w + \eta\,(t - o)\,x`)}. (o − t) ezhudhinaa <b>mela</b> nadappom: ovvoru step-um E yerum.</li>
      <li><b>Batch, incremental-a mix panradhu.</b> Batch-la ella outputs-um <b>adhe</b> weights-oda kandupidichu, epoch mudivula oru thadava update pannunga; ovvoru epoch-um accumulate panna Δw-a 0 aakkunga.</li>
      <li><b>η romba periyadhu, illa inputs scale pannala.</b> Periya inputs bowl-a steep aakkum (periya λ<sub>max</sub>), so "normal" η kooda diverge aagum. E yerudhu-na inputs scale pannunga illa η korainga.</li>
      <li><b>o(1 − o) illaama sigmoid unit.</b> Generalised rule-ku ${T(R`\delta = (t - o)\,o\,(1 - o)`)} venum; factor-a vittaa adhu gradient illa.</li>
      <li><b>E = 0 nu ethirpaakkuradhu.</b> Ella rows-kkum fit aagura line illa-na E, E<sub>min</sub> &gt; 0-la nikkum (inga 0.0833). Adhu mudinja best, bug illa.</li></ol>
    <div class="remember">Exam answer check list: ${T(R`o = \mathbf{w}\cdot\mathbf{x}`)} (x<sub>0</sub> = 1-oda) → ${T(R`t - o`)} → <b>ovvoru</b> weight-kkum ${T(R`\Delta w_i = \eta(t-o)x_i`)} → pudhu w → adutha row; epoch mudivula E.</div>`,
    help: { say: 'Most wrong answers come from the sign, the bias input, or mixing up which weights are used for which output.',
      steps: [['Wrong sign, first row of our data at w = (0, 0): (o − t) gives', R`\Delta w_0 = 0.1(0 - 1)(1) = -0.1 \ (\text{output moves away from } t)`], ['No bias: best w1 through the origin.', R`w_1 = \frac{\sum x t}{\sum x^2} = \frac{0 + 3 + 8}{0 + 1 + 4} = 2.2`], ['Its error.', R`E = \tfrac12\left[(1-0)^2 + (3-2.2)^2 + (4-4.4)^2\right] = \tfrac12(1 + 0.64 + 0.16) = 0.9`], ['With the bias the best is much lower.', R`E_{\min} = 0.0833`]],
      answer: 'Use + η(t − o)x, keep x0 = 1; without the bias E cannot go below 0.9 here.',
      tg: { say: 'Perumbaalum thappaana answers sign, bias input, illa endha output-ku endha weights nu kozhappam-la irundhu varum.',
        steps: ['Thappaana sign, w = (0, 0)-la namma first row: (o − t) kudukkum', 'Bias illa: origin vazhiyaa best w1.', 'Adhoda error.', 'Bias-oda best romba kammi.'],
        answer: '+ η(t − o)x use pannunga, x0 = 1 vechukkonga; bias illaama inga E 0.9-ku keezha poga mudiyaadhu.' } },
    check: { q: 'A student writes w ← w + η(o − t)x. What happens to E during training?', opts: [['It grows: the weights move uphill', 'Yerum: weights mela nagarum'], ['It falls faster', 'Innum vegama korayum'], ['Nothing changes', 'Onnum maaraadhu']], ans: 0,
      why: '(o − t)x = +∂E/∂w for one example, so adding η times it moves along the gradient, uphill. The correct rule subtracts the gradient.', hint: 'Compare with Δw = −η ∂E/∂w.',
      tg: { q: 'Oru student w ← w + η(o − t)x nu ezhudhuraar. Training-la E-ku enna aagum?', why: '(o − t)x = oru example-ku +∂E/∂w, so adhoda η madangu add panna gradient direction-la, mela nagarum. Sariyaana rule gradient-a kazhikkum.', hint: 'Δw = −η ∂E/∂w-oda compare pannunga.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Tracing train_incremental line by line', b: `
    <p>${L2s('The function below is the incremental delta rule for any number of inputs. Each x already starts with the bias input 1. We run it on the tea-stall data for 2 epochs with η = 0.1, so it must reproduce the hand table.', 'Keezha irukura function endha number of inputs-ukkum incremental delta rule. Ovvoru x-um already bias input 1-oda start aagudhu. Tea-stall data-la η = 0.1-oda 2 epochs run pannrom, so hand table-a appadiye kudukkanum.')}</p>
    <pre class="cb">${esc(PY_TRAIN)}</pre>
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch <code>o</code>, <code>err</code> and <code>w</code> change on every row; the picture shows the current weights.', 'Ovvoru row-layum <code>o</code>, <code>err</code>, <code>w</code> maaradha paarunga; picture current weights-a kaattum.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The outer loop counts epochs, the inner loop visits the rows. Each row computes o with a dot product, the error, and a new weight list.',
      steps: [['Epoch 1, row [1, 0], t = 1:', R`o = 0,\ \text{err} = 1,\ w = [0.1,\ 0]`], ['Row [1, 1], t = 3:', R`o = 0.1,\ \text{err} = 2.9,\ w = [0.39,\ 0.29]`], ['Row [1, 2], t = 4:', R`o = 0.97,\ \text{err} = 3.03,\ w = [0.693,\ 0.896]`], ['Epoch 2 ends with:', R`w = [0.968751,\ 1.248072]`], ['Printed after rounding to 4 places:', R`[0.9688,\ 1.2481]`]],
      answer: 'train_incremental([0, 0], X, T, 0.1, 2) returns [0.9688, 1.2481] (rounded), the same as the hand table.',
      tg: { say: 'Veliya loop epochs-a ennum, ulla loop rows-a visit pannum. Ovvoru row-um dot product-aal o, error, pudhu weight list kandupidikkum.',
        steps: ['Epoch 1, row [1, 0], t = 1:', 'Row [1, 1], t = 3:', 'Row [1, 2], t = 4:', 'Epoch 2 mudivula:', '4 places-ku round panni print:'],
        answer: 'train_incremental([0, 0], X, T, 0.1, 2) [0.9688, 1.2481] (round) return pannum, hand table maadhiriye.' } } },
];

/* ---------- Maths lab ---------- */
const batchHist = (eta, n) => { let a = 0, b = 0; const h = [Efn(a, b)]; for (let k = 0; k < n; k++){ const es = X3.map((x, i) => T3[i] - a - b * x); a += eta * (es[0] + es[1] + es[2]); b += eta * (es[1] + 2 * es[2]); h.push(Efn(a, b)); } return h; };
const zoneEta = e => e < 0.03 ? 'slow' : e < ETA_OSC ? 'ok' : e < ETA_DIV ? 'osc' : 'bad';
const ZCLS = { slow: 'mid', ok: 'ok', osc: 'mid', bad: 'bad' }, ZICON = { slow: '🐢', ok: '✅', osc: '⚠', bad: '❌' };
const lg = v => Math.log10(Math.max(v, 1e-6));
const fmtE = v => !Number.isFinite(v) ? '∞' : v >= 1e6 ? v.toExponential(2) : v >= 100 ? v.toFixed(1) : f4(v);
const clampPt = (p, X0 = [-0.2, 2], Y0 = [-0.2, 2.2]) => [Math.min(Math.max(p[0], X0[0]), X0[1]), Math.min(Math.max(p[1], Y0[0]), Y0[1])];
const pathSegs = (pts, color, width = 2.4, dash = false) => pts.slice(1).map((q, k) => { const a = clampPt(pts[k]), b = clampPt(q); return { x1: a[0], y1: a[1], x2: b[0], y2: b[1], color, width, dash }; });
const parseList = s => String(s == null ? '' : s).split(/[\s,]+/).filter(Boolean).map(Number);

const MATHLAB = [
  { t: 'Learning rate η: slow, good, oscillating, diverging', tag: 'Choosing η',
    intro: { word: 'Learning rate η', plain: 'η decides how big a step each update takes. Too small: you crawl to the answer. Just right: you get there in a few epochs. Too big: you overshoot the bottom of the bowl, swing to the other side, and if η is bigger still the swings grow until the numbers explode.',
      maths: `Batch step on our data: the distance to w* is multiplied, along each eigen-direction of ${T(R`H = \sum \mathbf{x}\mathbf{x}^\top`)}, by ${T(R`1 - \eta\lambda`)} with ${T(R`\lambda = 7.162,\ 0.838`)}. Converges iff ${T(R`\eta < 2/\lambda_{\max} = 0.2792`)}; no overshoot iff ${T(R`\eta < 1/\lambda_{\max} = 0.1396`)}.`,
      ml: 'η is the most important setting of every gradient-descent learner, from ADALINE to deep networks (sklearn calls it <code>eta0</code> or <code>learning_rate_init</code>). A quick test is to watch E for a few epochs: it must fall.',
      eg: 'Our data, batch, 20 epochs from w = (0, 0): η = 0.01 → E = 0.7456 (slow), 0.1 → 0.0834 (good), 0.25 → 0.0844 after big swings, 0.3 → 3304.5 (diverged).',
      tg: { plain: 'Ovvoru update-um evlo periya step podanum nu η mudivu pannum. Romba chinnadhu: answer-ku oorndhu poveenga. Sariyaa irundhaa: konja epochs-la reach aagum. Romba periyadhu: bowl adi-a thaandi maru pakkam aadum; innum periyadhu-na aattam valarndhu numbers vedikkum.',
        maths: `Namma data-la batch step: w*-ku dhooram, ${T(R`H = \sum \mathbf{x}\mathbf{x}^\top`)}-oda ovvoru eigen-direction-layum ${T(R`1 - \eta\lambda`)}-aal multiply aagum, ${T(R`\lambda = 7.162,\ 0.838`)}. ${T(R`\eta < 2/\lambda_{\max} = 0.2792`)}-na mattum converge; ${T(R`\eta < 1/\lambda_{\max} = 0.1396`)}-na overshoot illa.`,
        ml: 'ADALINE-la irundhu deep networks varaikkum ella gradient-descent learner-kkum η dhaan romba mukkiyamaana setting (sklearn-la <code>eta0</code> illa <code>learning_rate_init</code>). Quick test: konja epochs E-a paarunga: adhu korayanum.',
        eg: 'Namma data, batch, w = (0, 0)-la irundhu 20 epochs: η = 0.01 → E = 0.7456 (slow), 0.1 → 0.0834 (good), 0.25 → periya aattathukku appuram 0.0844, 0.3 → 3304.5 (diverge).' } },
    say: 'Move <b>η</b>. The top graph shows, for every η, the error left after 20 batch epochs (log scale) with the four zones; the lower graph shows E epoch by epoch for your η. The table compares typical values. Then take the tour.',
    say_tg: '<b>η</b>-va nagatthunga. Mela graph ovvoru η-kkum 20 batch epochs-ku appuram meedhi error-a (log scale) naalu zones-oda kaattum; keezha graph unga η-ku epoch by epoch E kaattum. Table typical values-a compare pannum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="curvehost"></div><div class="zlegend"><span class="z-mid">🐢 ${L2('η < 0.03: slow, still far from the bottom after 20 epochs', 'η < 0.03: slow, 20 epochs-ku appuram kooda adi-la irundhu dhooram')}</span><span class="z-ok">✅ ${L2('0.03 to 0.1396: good, smooth fall', '0.03–0.1396: good, smooth-aa korayudhu')}</span><span class="z-mid">⚠ ${L2('0.1396 to 0.2792: oscillating (overshoots, still converges)', '0.1396–0.2792: oscillating (thaandum, aanaalum converge)')}</span><span class="z-bad">❌ ${L2('η > 0.2792: diverging', 'η > 0.2792: diverge')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when η changes (impact table)', 'η maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.03, color: '#d97706', label: '🐢' }, { x1: 0.03, x2: ETA_OSC, color: '#0f766e', label: '✅' }, { x1: ETA_OSC, x2: ETA_DIV, color: '#d97706', label: '⚠' }, { x1: ETA_DIV, x2: 0.34, color: '#c9403a', label: '❌' }];
      const FN = [{ f: e => e <= 0 ? NaN : lg(batchHist(e, 20)[20]), color: '#2e44b8', width: 3, label: 'log10 E after 20 epochs' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.34], y: [-1.5, 4], xlabel: 'learning rate η (batch)', ylabel: 'log10 E after 20 epochs', fns: FN, bands: BANDS, hlines: [{ y: lg(EMIN), label: 'E_min = 0.0833', color: '#0f766e' }], h: 300 });
      const pc = MK.plot(el.querySelector('.curvehost'), { x: [0, 20], y: [-1.5, 4], xlabel: 'epoch', ylabel: 'log10 E', h: 240 });
      let eta = 0.1;
      const ROWS = [0.01, 0.03, 0.05, 0.1, 0.14, 0.2, 0.25, 0.28, 0.3];
      const go = () => {
        const h = batchHist(eta, 20), z = zoneEta(eta), r1 = 1 - eta * LMAX, r2 = 1 - eta * LMIN;
        pl.draw({ points: [{ x: eta, y: Math.min(3.9, lg(h[20])), r: 8, label: `E20 = ${fmtE(h[20])}` }], vlines: [{ x: eta, label: `η = ${f3(eta)}` }] });
        const pts = h.map((v, k) => ({ x: k, y: Math.max(-1.5, Math.min(3.95, lg(v))), color: '#2e44b8', r: 3.5 }));
        pc.draw({ points: pts, segs: pts.slice(1).map((p, k) => ({ x1: pts[k].x, y1: pts[k].y, x2: p.x, y2: p.y, color: '#2e44b8', width: 2 })), hlines: [{ y: lg(EMIN), label: 'E_min', color: '#0f766e' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${ZCLS[z]}">${z === 'slow' ? L2(`🐢 <b>η = ${f3(eta)}: slow.</b> Every step is tiny; after 20 epochs E is still ${fmtE(h[20])}, far above E_min = 0.0833.`, `🐢 <b>η = ${f3(eta)}: slow.</b> Ovvoru step-um kutti; 20 epochs-ku appuram kooda E ${fmtE(h[20])}, E_min = 0.0833-ku romba mela.`)
          : z === 'ok' ? L2(`✅ <b>η = ${f3(eta)}: good.</b> Both factors 1 − ηλ are between 0 and 1, so E falls smoothly with no overshoot: ${fmtE(h[1])} after 1 epoch, ${fmtE(h[20])} after 20.`, `✅ <b>η = ${f3(eta)}: good.</b> Rendu factors 1 − ηλ-um 0-ku 1-ku naduvula, so overshoot illaama E smooth-aa korayum: 1 epoch-la ${fmtE(h[1])}, 20-la ${fmtE(h[20])}.`)
          : z === 'osc' ? L2(`⚠ <b>η = ${f3(eta)}: oscillating.</b> 1 − ηλ<sub>max</sub> = ${f3(r1)} is negative: along the steep direction the weights jump across the valley every epoch. It still converges because |${f3(r1)}| &lt; 1.`, `⚠ <b>η = ${f3(eta)}: oscillating.</b> 1 − ηλ<sub>max</sub> = ${f3(r1)} negative: steep direction-la weights ovvoru epoch-um valley-a thaandi kudhikkum. |${f3(r1)}| &lt; 1, so aanaalum converge aagum.`)
          : L2(`❌ <b>η = ${f3(eta)}: diverging.</b> |1 − ηλ<sub>max</sub>| = ${f3(Math.abs(r1))} &gt; 1, so every jump is bigger than the last: E reaches ${fmtE(h[20])} after 20 epochs.`, `❌ <b>η = ${f3(eta)}: diverge.</b> |1 − ηλ<sub>max</sub>| = ${f3(Math.abs(r1))} &gt; 1, so ovvoru kudhippum munnaadi-a vida periyadhu: 20 epochs-la E ${fmtE(h[20])}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">E<sub>20</sub> = ${fmtE(h[20])}</div>${tex(`1 - \\eta\\lambda_{\\max} = 1 - ${f3(eta)} \\times 7.162 = ${f3(r1)}`)}${tex(`1 - \\eta\\lambda_{\\min} = 1 - ${f3(eta)} \\times 0.838 = ${f3(r2)}`)}${tex(`E_1 = ${fmtE(h[1])},\\ E_2 = ${fmtE(h[2])},\\ E_5 = ${fmtE(h[5])}`)}`;
        const near = ROWS.reduce((p, q) => Math.abs(q - eta) < Math.abs(p - eta) ? q : p, ROWS[0]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>E ${L2('after 1', '1-ku appuram')}</th><th>E ${L2('after 5', '5-ku appuram')}</th><th>E ${L2('after 20', '20-ku appuram')}</th><th>1 − ηλ<sub>max</sub></th><th>zone</th></tr>${ROWS.map(r => { const hh = batchHist(r, 20); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>${fmtE(hh[1])}</td><td>${fmtE(hh[5])}</td><td>${fmtE(hh[20])}</td><td>${f3(1 - r * LMAX)}</td><td>${ZICON[zoneEta(r)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η', min: 0.005, max: 0.33, step: 0.005, value: eta, fmt: v => v.toFixed(3), onInput: v => { eta = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Tiny η.</b> η = 0.01: the curve is high on the left: after 20 epochs E is still 0.7456.', '<b>1 · Kutti η.</b> η = 0.01: left-la curve uyaram: 20 epochs-ku appuram kooda E 0.7456.'), tex: R`E_{20}(0.01) = 0.7456`, draw: { points: [{ x: 0.01, y: lg(0.7456), label: '0.7456' }], vlines: [] } },
        { t: L2('<b>2 · The good zone.</b> From about 0.03 up to 1/λmax = 0.1396 the curve sits on the floor E_min: smooth convergence.', '<b>2 · Good zone.</b> Kittatthatta 0.03-la irundhu 1/λmax = 0.1396 varaikkum curve E_min floor-la: smooth convergence.'), tex: R`\eta < \frac{1}{\lambda_{\max}} = \frac{1}{7.162} = 0.1396`, draw: { points: [{ x: 0.1, y: lg(0.0834), label: 'η = 0.1' }], vlines: [{ x: ETA_OSC, label: '1/λmax' }] } },
        { t: L2('<b>3 · Oscillating.</b> Between 0.1396 and 0.2792 the steep direction overshoots every epoch (factor negative) but still shrinks. Near 0.2792 the swings shrink so slowly that E20 rises again.', '<b>3 · Oscillating.</b> 0.1396-ku 0.2792-ku naduvula steep direction ovvoru epoch-um thaandum (factor negative), aanaalum chinnadhaagum. 0.2792 pakkathula aattam romba slow-aa korayradhaala E20 thirumba yerum.'), tex: R`-1 < 1 - \eta\lambda_{\max} < 0`, draw: { points: [{ x: 0.25, y: lg(0.0844), label: 'η = 0.25' }], vlines: [{ x: ETA_OSC }, { x: ETA_DIV, label: '2/λmax' }] } },
        { t: L2('<b>4 · Diverging.</b> Past 2/λmax = 0.2792 the factor is below −1: E explodes (η = 0.3 gives 3304.5).', '<b>4 · Diverging.</b> 2/λmax = 0.2792-ku appuram factor −1-ku keezha: E vedikkum (η = 0.3 → 3304.5).'), tex: R`\eta > \frac{2}{\lambda_{\max}} = 0.2792`, draw: { points: [{ x: 0.3, y: lg(3304.5), label: '3304.5', left: true }], vlines: [{ x: ETA_DIV, label: '2/λmax' }] } },
      ], { title: L2('How η works on this graph', 'η indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Error surface and the weight path', tag: 'Error surface',
    intro: { word: 'Error surface (contour map)', plain: 'Imagine E as the height of the ground over the (w0, w1) floor. A contour ring joins points of equal height, like on a hill map. Gradient descent is a walk downhill, always across the rings, until it reaches the bottom w*.',
      maths: `${T(R`E(w_0, w_1) = 1.5w_0^2 + 3w_0w_1 + 2.5w_1^2 - 8w_0 - 11w_1 + 13`)}; rings ${T(R`E = c`)} are ellipses around ${T(R`w^* = (1.1667, 1.5)`)}. The step ${T(R`-\eta\nabla E`)} is perpendicular to the ring through the current point.`,
      ml: 'Plots like this (loss landscapes) are how researchers look at training. For a linear unit the landscape is one smooth bowl; for deep networks it is rugged.',
      eg: 'From (0, 0) the gradient is (−8, −11), so the first batch step with η = 0.1 goes to (0.8, 1.1).',
      tg: { plain: '(w0, w1) tharai mela E-a nilatthoda uyaram-aa nenachukkonga. Contour ring same uyaram irukura points-a inaikkum, malai map maadhiri. Gradient descent = keezha nadakkuradhu, eppovum rings-a cross panni, adi w* reach aagura varaikkum.',
        maths: `${T(R`E(w_0, w_1) = 1.5w_0^2 + 3w_0w_1 + 2.5w_1^2 - 8w_0 - 11w_1 + 13`)}; rings ${T(R`E = c`)}, ${T(R`w^* = (1.1667, 1.5)`)}-a suthi ellipses. Step ${T(R`-\eta\nabla E`)} current point vazhiyaa pogura ring-ku perpendicular.`,
        ml: 'Ippadi plots (loss landscapes) vechu dhaan researchers training-a paarpaanga. Linear unit-ku landscape oru smooth bowl; deep networks-ku karadumuradaa irukkum.',
        eg: '(0, 0)-la gradient (−8, −11), so η = 0.1-oda first batch step (0.8, 1.1)-ku pogum.' } },
    say: 'Choose <b>batch</b> or <b>stochastic</b>, then move <b>η</b> and the number of <b>epochs</b>. The path starts at (0, 0) (orange) and should end at w* (green). Watch the zig-zag when η is large. Then take the tour.',
    say_tg: '<b>batch</b> illa <b>stochastic</b> choose panni, <b>η</b>, <b>epochs</b>-a nagatthunga. Path (0, 0)-la start aagum (orange), w*-la (green) mudiyanum. η periyadhaa irundhaa zig-zag-a paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-m="batch" class="on">batch</button><button data-m="stoch">stochastic</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('reached the bottom: E within 0.01 of E_min', 'adi reach: E, E_min-la irundhu 0.01-kulla')}</span><span class="z-mid">⚠ ${L2('on the way (too few epochs, too small η, or zig-zagging)', 'vazhiyila (kammi epochs, chinna η, illa zig-zag)')}</span><span class="z-bad">❌ ${L2('moving away: diverging', 'dhooram pogudhu: diverge')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Where the walk ends (impact table)', 'Nadai enga mudiyudhu (impact table)')}</div><div class="imp"></div>`;
      const RINGS = ellSegs();
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.2, 2], y: [-0.2, 2.2], xlabel: 'w0 (bias weight)', ylabel: 'w1 (weight of x)', segs: RINGS, points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }], h: 380 });
      let mode = 'batch', eta = 0.1, ep = 5;
      const walk = (m, e, n) => m === 'batch' ? [[0, 0]].concat(batchSteps([0, 0], e, n).map(s => [s.w0, s.w1])) : [[0, 0]].concat(incSteps([0, 0], e, n).map(s => [s.w0, s.w1]));
      const ROWS = [0.02, 0.05, 0.1, 0.2, 0.25, 0.3];
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
        const P = walk(mode, eta, ep), last = P[P.length - 1], Ef = Efn(last[0], last[1]);
        const z = !Number.isFinite(Ef) || Ef > 13 ? 'bad' : Ef - EMIN < 0.01 ? 'ok' : 'mid';
        const col = mode === 'batch' ? '#6d4bc2' : '#d97706';
        pl.draw({ segs: RINGS.concat(pathSegs(P, col)), points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }].concat(P.length <= 40 ? P.slice(1).map(p => { const c = clampPt(p); return { x: c[0], y: c[1], r: 3, color: col }; }) : []).concat([{ x: 0, y: 0, color: '#d97706', label: 'start', r: 6 }, { x: clampPt(last)[0], y: clampPt(last)[1], r: 7, color: col, label: `E = ${fmtE(Ef)}`, left: last[0] > 1.2 }]) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ After ${ep} epoch${ep > 1 ? 's' : ''} (${mode === 'batch' ? ep : 3 * ep} updates) the weights are at the bottom: E = ${fmtE(Ef)} ≈ E_min = 0.0833.`, `✅ ${ep} epochs-ku appuram (${mode === 'batch' ? ep : 3 * ep} updates) weights adi-la: E = ${fmtE(Ef)} ≈ E_min = 0.0833.`)
          : z === 'mid' ? L2(`⚠ After ${ep} epoch${ep > 1 ? 's' : ''}: E = ${fmtE(Ef)}, still ${fmtE(Ef - EMIN)} above the bottom.${mode === 'stoch' ? ' With a fixed η the stochastic walk hovers near w* instead of landing on it exactly.' : ''}`, `⚠ ${ep} epochs-ku appuram: E = ${fmtE(Ef)}, adi-ku innum ${fmtE(Ef - EMIN)} mela.${mode === 'stoch' ? ' Fixed η-la stochastic nadai w*-la exact-aa irangaama pakkathula sutthum.' : ''}`)
          : L2(`❌ E = ${fmtE(Ef)}: the walk is leaving the bowl. η = ${f3(eta)} is too large for ${mode === 'batch' ? 'batch (limit 0.2792)' : 'these examples'}.`, `❌ E = ${fmtE(Ef)}: nadai bowl-a vittu pogudhu. ${mode === 'batch' ? 'batch-ku (limit 0.2792)' : 'indha examples-ku'} η = ${f3(eta)} romba periyadhu.`)}</div>`;
        const g0 = -(X3.reduce((s, x, i) => s + (T3[i] - P[0][0] - P[0][1] * x), 0)), g1 = -(X3.reduce((s, x, i) => s + (T3[i] - P[0][0] - P[0][1] * x) * x, 0));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">w = (${f4(last[0])}, ${f4(last[1])})</div>${tex(`\\nabla E(0, 0) = (${g0}, ${g1}),\\quad -\\eta\\nabla E = (${f3(-eta * g0)}, ${f3(-eta * g1)})`)}${tex(`E(w) = ${fmtE(Ef)},\\quad E_{\\min} = 0.0833`)}<p class="stepinfo">${L2(`Path points shown: ${Math.min(P.length - 1, 40)} of ${P.length - 1} updates.`, `Kaattura path points: ${P.length - 1} updates-la ${Math.min(P.length - 1, 40)}.`)}</p>`;
        const near = ROWS.reduce((p, q) => Math.abs(q - eta) < Math.abs(p - eta) ? q : p, ROWS[0]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('batch: final w', 'batch: kadaisi w')}</th><th>E</th><th>${L2('stochastic: final w', 'stochastic: kadaisi w')}</th><th>E</th></tr>${ROWS.map(r => { const a = walk('batch', r, ep).pop(), b = walk('stoch', r, ep).pop(); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>(${fmtE(a[0])}, ${fmtE(a[1])})</td><td>${fmtE(Efn(a[0], a[1]))}</td><td>(${fmtE(b[0])}, ${fmtE(b[1])})</td><td>${fmtE(Efn(b[0], b[1]))}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2(`All rows use ${ep} epoch${ep > 1 ? 's' : ''}.`, `Ella rows-um ${ep} epochs.`)}</p>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η', min: 0.01, max: 0.32, step: 0.01, value: eta, fmt: v => v.toFixed(2), onInput: v => { eta = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('epochs', 'epochs'), min: 1, max: 30, step: 1, value: ep, fmt: v => String(v), onInput: v => { ep = Math.round(v); go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { mode = b.dataset.m === 'stoch' ? 'stoch' : 'batch'; go(); });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The bowl from above.</b> Each grey ring has one value of E (0.15 … 16). The rings are ellipses around w* = (1.1667, 1.5), the only bottom.', '<b>1 · Mela irundhu bowl.</b> Ovvoru grey ring-kkum oru E value (0.15 … 16). Rings w* = (1.1667, 1.5)-a suthi ellipses; adhu dhaan ore adi.'), tex: R`E(w^*) = E_{\min} = 0.0833`, draw: { segs: RINGS, points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }] } },
        { t: L2('<b>2 · First step from (0, 0).</b> The gradient is (−8, −11); minus η times it points across the rings, downhill.', '<b>2 · (0, 0)-la irundhu first step.</b> Gradient (−8, −11); adhoda −η madangu rings-a cross panni keezha point pannum.'), tex: R`-0.1\,\nabla E(0,0) = (0.8,\ 1.1)`, draw: { segs: RINGS.concat(pathSegs(BAT_PATH.slice(0, 2), '#6d4bc2')), points: [{ x: 0, y: 0, label: 'E = 13' }, { x: 0.8, y: 1.1, color: '#6d4bc2', label: 'E = 1.125' }] } },
        { t: L2('<b>3 · Batch path, η = 0.1.</b> Smooth: (0, 0) → (0.8, 1.1) → (1.03, 1.41) → … → w*.', '<b>3 · Batch path, η = 0.1.</b> Smooth: (0, 0) → (0.8, 1.1) → (1.03, 1.41) → … → w*.'), tex: R`E:\ 13 \to 1.125 \to 0.1685 \to 0.0913`, draw: { segs: RINGS.concat(pathSegs(walk('batch', 0.1, 10), '#6d4bc2')), points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }] } },
        { t: L2('<b>4 · Stochastic path, η = 0.1.</b> Three small steps per epoch; the first moves only w0 because that day has x = 0. It ends hovering near w*.', '<b>4 · Stochastic path, η = 0.1.</b> Epoch-ku moonu chinna steps; x = 0 naal-naala first step w0-a mattum nagatthum. Kadaisila w* pakkathula sutthum.'), tex: R`(0,0) \to (0.1, 0) \to (0.39, 0.29) \to (0.693, 0.896)`, draw: { segs: RINGS.concat(pathSegs(walk('stoch', 0.1, 10), '#d97706')), points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }] } },
        { t: L2('<b>5 · Large η = 0.25 (batch).</b> The path zig-zags across the narrow direction of the valley: oscillating, but still reaching the bottom.', '<b>5 · Periya η = 0.25 (batch).</b> Valley-oda kurugalaana direction-la path zig-zag: oscillating, aanaalum adi reach aagum.'), tex: R`1 - 0.25 \times 7.162 = -0.79`, draw: { segs: RINGS.concat(pathSegs(walk('batch', 0.25, 12), '#c9403a')), points: [{ x: WSTAR[0], y: WSTAR[1], color: '#0f766e', label: 'w*' }] } },
      ], { title: L2('How the walk works on this map', 'Indha map-la nadai epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Batch vs stochastic stepper', tag: 'Update by update',
    intro: { word: 'One update at a time', plain: 'Press the button to make one stochastic update (one day). Every third press completes an epoch, and the batch learner, which waits for the full epoch, makes its one step. Compare the two weight vectors and their errors.',
      maths: `Stochastic: ${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta(t_d - o_d)\mathbf{x}_d`)} after each d. Batch: ${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta\sum_d (t_d - o_d)\mathbf{x}_d`)} after all three.`,
      ml: 'With small η the two give nearly the same result after each epoch; with large η or noisy data they differ more. Mini-batch gradient descent (Unit V) sits in between.',
      eg: 'After press 3: stochastic w = (0.693, 0.896), batch w = (0.8, 1.1).',
      tg: { plain: 'Button press panna oru stochastic update (oru naal). Moonaavadhu press-ku oru epoch mudiyum; mottha epoch-kkum wait pannura batch learner adhoda ore step-a podum. Rendu weight vectors-ayum avanga errors-ayum compare pannunga.',
        maths: `Stochastic: ovvoru d-kkum appuram ${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta(t_d - o_d)\mathbf{x}_d`)}. Batch: moonukkum appuram ${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta\sum_d (t_d - o_d)\mathbf{x}_d`)}.`,
        ml: 'Chinna η-la rendum ovvoru epoch-kkum appuram kittatthatta same result; periya η illa noisy data-la vithyaasam adhigam. Mini-batch gradient descent (Unit V) rendukkum naduvula.',
        eg: 'Press 3-ku appuram: stochastic w = (0.693, 0.896), batch w = (0.8, 1.1).' } },
    say: 'Press <b>Next update</b> (one day) or <b>Next epoch</b>. The graph shows E after every update for both learners; the table lists every update with its working. Change η to compare.',
    say_tg: '<b>Next update</b> (oru naal) illa <b>Next epoch</b> press pannunga. Rendu learners-kkum ovvoru update-kkum appuram E graph kaattum; table ovvoru update-ayum working-oda list pannum. Compare panna η-va maathunga.',
    widget(el){
      el.innerHTML = `<div class="actl"><button class="btn pri" data-b="one">${L2('Next update ▶', 'Next update ▶')}</button><button class="btn" data-b="ep">${L2('Next epoch ▶▶', 'Next epoch ▶▶')}</button><button class="btn ghost" data-b="reset">↺ ${L2('Reset', 'Reset')}</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('E within 0.05 of E_min', 'E, E_min-la irundhu 0.05-kulla')}</span><span class="z-mid">⚠ ${L2('E still falling', 'E innum korayudhu')}</span><span class="z-bad">❌ ${L2('E far away or growing', 'E romba dhooram illa yerudhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every update so far (impact table)', 'Ippo varaikkum ovvoru update (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 15], y: [0, 14], xlabel: 'update number (stochastic)', ylabel: 'E' });
      let eta = 0.1, k = 0;
      const MAXK = 15;
      const go = () => {
        const S = incSteps([0, 0], eta, 5).slice(0, k), B = batchSteps([0, 0], eta, 5).slice(0, Math.floor(k / 3));
        const ws = k ? [S[k - 1].w0, S[k - 1].w1] : [0, 0], wb = B.length ? [B[B.length - 1].w0, B[B.length - 1].w1] : [0, 0];
        const Es = Efn(ws[0], ws[1]), Eb = Efn(wb[0], wb[1]);
        const sp = [{ x: 0, y: 13 }].concat(S.map((s, i) => ({ x: i + 1, y: Math.min(14, Efn(s.w0, s.w1)) }))), bp = [{ x: 0, y: 13 }].concat(B.map((b, i) => ({ x: 3 * (i + 1), y: Math.min(14, Efn(b.w0, b.w1)) })));
        pl.draw({ points: sp.map(p => Object.assign({ color: '#d97706', r: 4 }, p)).concat(bp.map(p => Object.assign({ color: '#6d4bc2', r: 6 }, p))), segs: sp.slice(1).map((p, i) => ({ x1: sp[i].x, y1: sp[i].y, x2: p.x, y2: p.y, color: '#d97706', width: 2 })).concat(bp.slice(1).map((p, i) => ({ x1: bp[i].x, y1: bp[i].y, x2: p.x, y2: p.y, color: '#6d4bc2', width: 2, dash: true }))), hlines: [{ y: EMIN, label: 'E_min', color: '#0f766e' }] });
        const best = Math.min(Es, Eb), z = !Number.isFinite(best) || best > 13 ? 'bad' : best - EMIN < 0.05 ? 'ok' : k === 0 ? 'bad' : 'mid';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${k === 0 ? L2('❌ Start: w = (0, 0), E = 13 for both. Press <b>Next update</b>.', '❌ Start: w = (0, 0), rendukkum E = 13. <b>Next update</b> press pannunga.') : L2(`${z === 'ok' ? '✅' : z === 'mid' ? '⚠' : '❌'} After ${k} update${k > 1 ? 's' : ''} (epoch ${Math.ceil(k / 3)}, day ${((k - 1) % 3) + 1}): stochastic E = ${fmtE(Es)}, batch E = ${fmtE(Eb)} (${B.length} batch step${B.length === 1 ? '' : 's'}).`, `${z === 'ok' ? '✅' : z === 'mid' ? '⚠' : '❌'} ${k} updates-ku appuram (epoch ${Math.ceil(k / 3)}, day ${((k - 1) % 3) + 1}): stochastic E = ${fmtE(Es)}, batch E = ${fmtE(Eb)} (${B.length} batch steps).`)}</div>`;
        const s = k ? S[k - 1] : null;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('stochastic', 'stochastic')} w = (${ex(ws[0], 4)}, ${ex(ws[1], 4)}) · batch w = (${ex(wb[0], 4)}, ${ex(wb[1], 4)})</div>${s ? tex(`o = ${ex(s.a, 4)} + ${ex(s.b, 4)}\\times ${s.x} = ${ex(s.o, 4)},\\quad t - o = ${ex(s.e, 4)}`) + tex(`\\Delta w_0 = ${eta} \\times ${ex(s.e, 4)} = ${ex(s.d0, 4)},\\quad \\Delta w_1 = ${eta} \\times ${ex(s.e, 4)} \\times ${s.x} = ${ex(s.d1, 4)}`) : ''}${B.length && k % 3 === 0 ? tex(`\\text{batch: } \\Delta\\mathbf{w} = ${eta}\\,(${ex(B[B.length - 1].s0, 4)},\\ ${ex(B[B.length - 1].s1, 4)})`) : ''}`;
        el.querySelector('.imp').innerHTML = k ? `<table class="impact"><tr><th>#</th><th>epoch</th><th>x</th><th>t</th><th>o</th><th>t − o</th><th>w0</th><th>w1</th><th>E</th></tr>${S.map((r, i) => `<tr class="${i === k - 1 ? 'cur' : ''}"><td>${i + 1}</td><td>${r.ep}</td><td>${r.x}</td><td>${r.t}</td><td>${ex(r.o, 4)}</td><td>${ex(r.e, 4)}</td><td>${ex(r.w0, 4)}</td><td>${ex(r.w1, 4)}</td><td>${fmtE(Efn(r.w0, r.w1))}</td></tr>${(i + 1) % 3 === 0 && B[(i + 1) / 3 - 1] ? `<tr><td colspan="9" style="background:#f1edfb">${L2('batch step', 'batch step')} ${(i + 1) / 3}: w = (${ex(B[(i + 1) / 3 - 1].w0, 4)}, ${ex(B[(i + 1) / 3 - 1].w1, 4)}), E = ${fmtE(Efn(B[(i + 1) / 3 - 1].w0, B[(i + 1) / 3 - 1].w1))}</td></tr>` : ''}`).join('')}</table>` : `<p class="stepinfo">${L2('No update yet.', 'Innum update illa.')}</p>`;
      };
      el.querySelector('[data-b="one"]').onclick = () => { if (k < MAXK) k++; go(); };
      el.querySelector('[data-b="ep"]').onclick = () => { k = Math.min(MAXK, (Math.floor(k / 3) + 1) * 3); go(); };
      el.querySelector('[data-b="reset"]').onclick = () => { k = 0; go(); };
      MK.slider(el.querySelector('.sl'), { label: 'η', min: 0.02, max: 0.3, step: 0.02, value: eta, fmt: v => v.toFixed(2), onInput: v => { eta = Math.round(v * 100) / 100; go(); } });
      go();
    } },

  { t: 'Sigmoid unit: the generalised delta explorer', tag: 'Sigmoid unit',
    intro: { word: 'Generalised delta and saturation', plain: 'For a sigmoid unit the error signal is δ = (t − o)·o(1 − o). The second factor is the slope of the sigmoid: big in the middle, almost zero at the ends. A unit pushed far to either end hardly learns, even when it is badly wrong.',
      maths: `${T(R`o = \sigma(net),\ \ \sigma'(net) = o(1-o) \le 0.25,\ \ \delta = (t - o)\,o(1 - o),\ \ \Delta w_i = \eta\,\delta\,x_i`)}.`,
      ml: 'This "saturation" is why sigmoid networks start with small random weights, and why modern deep networks often use ReLU (Topic 36) in hidden layers.',
      eg: 'net = 0, t = 1: o = 0.5, δ = 0.5 × 0.25 = 0.125. net = −6, t = 1: o = 0.0025, δ = 0.0025 although the error is almost 1.',
      tg: { plain: 'Sigmoid unit-ku error signal δ = (t − o)·o(1 − o). Rendaavadhu factor sigmoid-oda slope: naduvula periyadhu, ends-la kittatthatta zero. Oru end-ku romba thalli irukura unit, romba thappaa irundhaalum, kittatthatta kathukkaadhu.',
        maths: `${T(R`o = \sigma(net),\ \ \sigma'(net) = o(1-o) \le 0.25,\ \ \delta = (t - o)\,o(1 - o),\ \ \Delta w_i = \eta\,\delta\,x_i`)}.`,
        ml: 'Indha "saturation" naala dhaan sigmoid networks chinna random weights-oda start aagum, modern deep networks hidden layers-la perumbaalum ReLU (Topic 36) use pannum.',
        eg: 'net = 0, t = 1: o = 0.5, δ = 0.5 × 0.25 = 0.125. net = −6, t = 1: o = 0.0025, error kittatthatta 1 aanaalum δ = 0.0025.' } },
    say: 'Move <b>net</b> (the weighted sum) and the target <b>t</b>. The blue curve is the slope o(1 − o), the purple curve is δ for your t. The zones show where the unit can still learn.',
    say_tg: '<b>net</b> (weighted sum), target <b>t</b>-a nagatthunga. Blue curve slope o(1 − o), purple curve unga t-ku δ. Unit innum kathukka mudiyura idam zones kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|net| < 2: slope ≥ 0.105, learns well', '|net| < 2: slope ≥ 0.105, nallaa kathukkum')}</span><span class="z-mid">⚠ ${L2('2 ≤ |net| < 4: slope 0.018 to 0.105, slow', '2 ≤ |net| < 4: slope 0.018–0.105, slow')}</span><span class="z-bad">❌ ${L2('|net| ≥ 4: saturated, slope < 0.018', '|net| ≥ 4: saturated, slope < 0.018')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('δ along the net axis (impact table)', 'net axis mela δ (impact table)')}</div><div class="imp"></div>`;
      let net = 1, t = 1;
      const BANDS = [{ x1: -8, x2: -4, color: '#c9403a', label: '❌' }, { x1: -4, x2: -2, color: '#d97706', label: '⚠' }, { x1: -2, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 4, color: '#d97706', label: '⚠' }, { x1: 4, x2: 8, color: '#c9403a', label: '❌' }];
      const fns = () => [{ f: z => sig(z) * (1 - sig(z)), color: '#2e44b8', width: 3, label: 'o(1 − o)' }, { f: z => (t - sig(z)) * sig(z) * (1 - sig(z)), color: '#6d4bc2', width: 2.5, dash: true, label: 'δ = (t − o)o(1 − o)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [-0.3, 0.3], xlabel: 'net = Σ wᵢxᵢ', ylabel: 'slope / delta', fns: fns(), bands: BANDS });
      const go = () => {
        const o = sig(net), s = o * (1 - o), d = (t - o) * s, a = Math.abs(net), z = a < 2 ? 'ok' : a < 4 ? 'mid' : 'bad';
        pl.draw({ fns: fns(), points: [{ x: net, y: s, color: '#2e44b8', label: `o(1−o) = ${f4(s)}` }, { x: net, y: d, color: '#6d4bc2', label: `δ = ${f4(d)}`, left: true }], vlines: [{ x: net, label: `net = ${f2(net)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ net = ${f2(net)}: o = ${f4(o)}, slope ${f4(s)}. The unit is in its sensitive middle part and passes the error on: δ = ${f4(d)}.`, `✅ net = ${f2(net)}: o = ${f4(o)}, slope ${f4(s)}. Unit sensitive nadu part-la irukku, error-a anuppum: δ = ${f4(d)}.`)
          : z === 'mid' ? L2(`⚠ net = ${f2(net)}: slope only ${f4(s)}. Learning is slower: δ = ${f4(d)} for an error of ${f4(t - o)}.`, `⚠ net = ${f2(net)}: slope ${f4(s)} mattum. Learning slow: ${f4(t - o)} error-ku δ = ${f4(d)}.`)
          : L2(`❌ net = ${f2(net)}: saturated (o = ${f4(o)}, slope ${f4(s)}). Even an error of ${f4(t - o)} gives only δ = ${f4(d)}: the weights hardly move.`, `❌ net = ${f2(net)}: saturated (o = ${f4(o)}, slope ${f4(s)}). ${f4(t - o)} error-kku kooda δ = ${f4(d)} mattum: weights kittatthatta nagaraadhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">δ = ${f4(d)}</div>${tex(`o = \\frac{1}{1 + e^{-(${f2(net)})}} = ${f4(o)}`)}${tex(`o(1 - o) = ${f4(o)} \\times ${f4(1 - o)} = ${f4(s)}`)}${tex(`\\delta = (${f2(t)} - ${f4(o)}) \\times ${f4(s)} = ${f4(d)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>net</th><th>o</th><th>o(1 − o)</th><th>t − o</th><th>δ</th><th>zone</th></tr>${[-6, -4, -2, 0, 2, 4, 6].map(n => { const oo = sig(n), ss = oo * (1 - oo); return `<tr class="${Math.abs(n - net) < 1 ? 'cur' : ''}"><td>${n}</td><td>${f4(oo)}</td><td>${f4(ss)}</td><td>${f4(t - oo)}</td><td>${f4((t - oo) * ss)}</td><td>${Math.abs(n) < 2 ? '✅' : Math.abs(n) < 4 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'net', min: -8, max: 8, step: 0.1, value: net, fmt: v => v.toFixed(1), onInput: v => { net = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('target t', 'target t'), min: 0, max: 1, step: 0.1, value: t, fmt: v => v.toFixed(1), onInput: v => { t = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The slope of the sigmoid.</b> The blue hill o(1 − o) peaks at net = 0 with height 0.25.', '<b>1 · Sigmoid slope.</b> Blue malai o(1 − o) net = 0-la 0.25 uyaram-la peak.'), tex: R`\sigma'(0) = 0.5 \times 0.5 = 0.25`, draw: { fns: fns().slice(0, 1), points: [{ x: 0, y: 0.25, label: '0.25' }] } },
        { t: L2('<b>2 · Our worked example.</b> net = 1, t = 1: o = 0.7311, δ = 0.0529.', '<b>2 · Namma worked example.</b> net = 1, t = 1: o = 0.7311, δ = 0.0529.'), tex: R`\delta = 0.2689 \times 0.7311 \times 0.2689 = 0.0529`, draw: { fns: fns(), points: [{ x: 1, y: SG.d, color: '#6d4bc2', label: 'δ = 0.0529' }] } },
        { t: L2('<b>3 · Saturation.</b> At net = −6 with t = 1 the error is 0.9975 but δ is only 0.0025.', '<b>3 · Saturation.</b> net = −6, t = 1-la error 0.9975, aana δ 0.0025 mattum.'), tex: R`\delta = 0.9975 \times 0.0025 \times 0.9975 = 0.0025`, draw: { fns: fns(), points: [{ x: -6, y: 0.0025, color: '#c9403a', label: 'δ ≈ 0.0025' }] } },
      ], { title: L2('How δ behaves on this graph', 'Indha graph-la δ epdi nadandhukkum'), onEnd: go });
    } },

  { t: 'Solve it by hand: one delta-rule update', tag: 'Exam working',
    intro: { word: 'One update, the exam way', plain: 'An exam question gives the inputs (with the bias input 1), the weights, the target and η, and asks for the new weights. Type them in: every line of the working appears in the order you should write it.',
      maths: `Linear: ${T(R`o = \sum w_ix_i,\ \Delta w_i = \eta(t - o)x_i`)}. Sigmoid: ${T(R`o = \sigma(\sum w_ix_i),\ \delta = (t-o)o(1-o),\ \Delta w_i = \eta\,\delta\,x_i`)}. For a linear unit the new error is exactly ${T(R`(1 - \eta\lVert\mathbf{x}\rVert^2)(t - o)`)}.`,
      ml: 'This is one step of what every training loop does millions of times.',
      eg: 'Default: x = (1, 2), w = (0.39, 0.29), t = 4, η = 0.1 (epoch 1, day 3 of the hand table): o = 0.97, new w = (0.693, 0.896).',
      tg: { plain: 'Exam question inputs (bias input 1-oda), weights, target, η kuduthu pudhu weights kekkum. Type pannunga: working-oda ovvoru line-um neenga ezhudha vendiya order-la varum.',
        maths: `Linear: ${T(R`o = \sum w_ix_i,\ \Delta w_i = \eta(t - o)x_i`)}. Sigmoid: ${T(R`o = \sigma(\sum w_ix_i),\ \delta = (t-o)o(1-o),\ \Delta w_i = \eta\,\delta\,x_i`)}. Linear unit-ku pudhu error sariyaa ${T(R`(1 - \eta\lVert\mathbf{x}\rVert^2)(t - o)`)}.`,
        ml: 'Ovvoru training loop-um million thadava pannura vishayathula idhu oru step.',
        eg: 'Default: x = (1, 2), w = (0.39, 0.29), t = 4, η = 0.1 (hand table epoch 1, day 3): o = 0.97, pudhu w = (0.693, 0.896).' } },
    say: 'Type the inputs x (first the bias 1), the weights w (same count), the target t and η, and choose the unit. The working, the new weights and a check of the new error appear below; the zone says whether this η over-corrects for this x.',
    say_tg: 'Inputs x (modhalla bias 1), weights w (adhe count), target t, η type panni unit-a choose pannunga. Working, pudhu weights, pudhu error check keezha varum; indha x-ku indha η over-correct pannudhaa nu zone sollum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>${L2('inputs x (bias first)', 'inputs x (bias modhalla)')}<input data-k="x" value="1, 2"></label><label>${L2('weights w', 'weights w')}<input data-k="w" value="0.39, 0.29"></label><label>${L2('target t', 'target t')}<input type="number" step="any" data-k="t" value="4"></label><label>η<input type="number" step="any" data-k="eta" value="0.1"></label><label>${L2('unit', 'unit')}<select data-k="unit"><option value="linear">linear (ADALINE)</option><option value="sigmoid">sigmoid</option></select></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('the error shrinks and keeps its sign', 'error korayum, sign maaraadhu')}</span><span class="z-mid">⚠ ${L2('overshoot: the error flips sign but shrinks', 'overshoot: error sign maarum aana korayum')}</span><span class="z-bad">❌ ${L2('the error grows: η too big for this x', 'error valarum: indha x-ku η romba periyadhu')}</span></div><div class="outlab">${L2('The same update with other η (impact table)', 'Vera η-oda adhe update (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const x = parseList(g('x').value), w = parseList(g('w').value), t = +g('t').value, eta = +g('eta').value, unit = g('unit').value === 'sigmoid' ? 'sigmoid' : 'linear';
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        if (!x.length || x.length !== w.length || x.some(v => !Number.isFinite(v)) || w.some(v => !Number.isFinite(v)) || !Number.isFinite(t) || !Number.isFinite(eta) || x.length > 8){ box.innerHTML = `<div class="warn">${L2('Type the same number (1 to 8) of inputs and weights, and numbers for t and η.', 'Adhe ennikkai (1–8) inputs, weights, t, η-ku numbers type pannunga.')}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; return; }
        const upd = e => { const net = w.reduce((s, v, i) => s + v * x[i], 0), o = unit === 'sigmoid' ? sig(net) : net, err = t - o, d = unit === 'sigmoid' ? err * o * (1 - o) : err, dw = x.map(v => e * d * v), nw = w.map((v, i) => v + dw[i]), net2 = nw.reduce((s, v, i) => s + v * x[i], 0), o2 = unit === 'sigmoid' ? sig(net2) : net2; return { net, o, err, d, dw, nw, net2, o2, err2: t - o2 }; };
        const r = upd(eta), nx = x.reduce((s, v) => s + v * v, 0);
        const sub = i => `x_{${i}}`, wsub = i => `w_{${i}}`;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Weighted sum', 'Weighted sum')}</div><div class="mh-sm">${tex(`net = ${w.map((v, i) => `${ex(v, 4)}(${ex(x[i], 4)})`).join(' + ')} = ${ex(r.net, 4)}`)}</div></li>`;
        h += unit === 'sigmoid' ? `<li><div class="mh-st">${L2('Output (sigmoid)', 'Output (sigmoid)')}</div><div class="mh-sm">${tex(`o = \\frac{1}{1 + e^{-(${ex(r.net, 4)})}} = ${f4(r.o)}`)}</div></li>` : `<li><div class="mh-st">${L2('Output (linear: o = net)', 'Output (linear: o = net)')}</div><div class="mh-sm">${tex(`o = ${ex(r.o, 4)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Error', 'Error')}</div><div class="mh-sm">${tex(`t - o = ${ex(t, 4)} - ${ex(r.o, 4)} = ${ex(r.err, 4)}`)}</div></li>`;
        if (unit === 'sigmoid') h += `<li><div class="mh-st">${L2('Error signal δ', 'Error signal δ')}</div><div class="mh-sm">${tex(`\\delta = (t - o)\\,o\\,(1 - o) = ${f4(r.err)} \\times ${f4(r.o)} \\times ${f4(1 - r.o)} = ${f4(r.d)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Weight changes', 'Weight changes')}</div>${x.map((v, i) => `<div class="mh-sm">${tex(`\\Delta ${wsub(i)} = ${ex(eta, 4)} \\times ${unit === 'sigmoid' ? f4(r.d) : ex(r.err, 4)} \\times ${ex(v, 4)} = ${ex(r.dw[i], 5)}`)}</div>`).join('')}</li>`;
        h += `<li><div class="mh-st">${L2('New weights', 'Pudhu weights')}</div>${x.map((v, i) => `<div class="mh-sm">${tex(`${wsub(i)} = ${ex(w[i], 4)} + (${ex(r.dw[i], 5)}) = ${ex(r.nw[i], 5)}`)}</div>`).join('')}</li>`;
        h += `<li><div class="mh-st">${L2('Check: output and error with the new weights', 'Check: pudhu weights-oda output, error')}</div><div class="mh-sm">${tex(`o_{new} = ${ex(r.o2, 4)},\\quad t - o_{new} = ${ex(r.err2, 4)}`)}</div>${unit === 'linear' ? `<div class="mh-sm">${tex(`(1 - \\eta\\lVert\\mathbf{x}\\rVert^2)(t - o) = (1 - ${ex(eta, 4)} \\times ${ex(nx, 4)}) \\times ${ex(r.err, 4)} = ${ex((1 - eta * nx) * r.err, 4)}`)}</div>` : ''}</li></ol><div class="mh-ans">w = (${r.nw.map(v => ex(v, 5)).join(', ')})</div>`;
        box.innerHTML = h;
        const ratio = r.err === 0 ? 0 : r.err2 / r.err, z = Math.abs(ratio) >= 1 ? 'bad' : ratio < 0 ? 'mid' : 'ok';
        zv.innerHTML = `<div class="zverdict z-${z}">${r.err === 0 ? L2('✅ The output already equals the target: no change.', '✅ Output already target-ku equal: maatram illa.') : z === 'ok' ? L2(`✅ The error goes ${ex(r.err, 4)} → ${ex(r.err2, 4)} (same sign, smaller).`, `✅ Error ${ex(r.err, 4)} → ${ex(r.err2, 4)} (adhe sign, chinnadhu).`) : z === 'mid' ? L2(`⚠ Overshoot: the error goes ${ex(r.err, 4)} → ${ex(r.err2, 4)}. It changed sign, but it is smaller.`, `⚠ Overshoot: error ${ex(r.err, 4)} → ${ex(r.err2, 4)}. Sign maaruchu, aana chinnadhu.`) : L2(`❌ The error grows: ${ex(r.err, 4)} → ${ex(r.err2, 4)}. ${unit === 'linear' ? `Here η‖x‖² = ${ex(eta * nx, 4)} ≥ 2.` : 'Lower η.'}`, `❌ Error valarudhu: ${ex(r.err, 4)} → ${ex(r.err2, 4)}. ${unit === 'linear' ? `Inga η‖x‖² = ${ex(eta * nx, 4)} ≥ 2.` : 'η-va korainga.'}`)}</div>`;
        const ETAS = [0.05, 0.1, 0.2, 0.5, 1];
        imp.innerHTML = `<table class="impact"><tr><th>η</th>${unit === 'linear' ? '<th>1 − η‖x‖²</th>' : ''}<th>${L2('new weights', 'pudhu weights')}</th><th>${L2('new error', 'pudhu error')}</th><th>zone</th></tr>${ETAS.concat(ETAS.includes(eta) ? [] : [eta]).map(e => { const q = upd(e), rr = r.err === 0 ? 0 : q.err2 / r.err; return `<tr class="${e === eta ? 'cur' : ''}"><td>${ex(e, 4)}</td>${unit === 'linear' ? `<td>${ex(1 - e * nx, 4)}</td>` : ''}<td>(${q.nw.map(v => ex(v, 4)).join(', ')})</td><td>${ex(q.err2, 4)}</td><td>${Math.abs(rr) >= 1 ? '❌' : rr < 0 ? '⚠' : '✅'}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(i => { i.oninput = go; i.onchange = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The incremental delta rule by hand, in plain Python', kind: 'Data written in the code',
    say: 'The tea-stall data is <b>written into the code</b>. Two loops: epochs outside, days inside. For every day the program computes the output, the error and both weight changes, exactly like the hand table on slide 9. Press <b>Trace step by step</b> and watch <code>o</code>, <code>err</code>, <code>w0</code>, <code>w1</code> change.',
    say_tg: 'Tea-stall data <b>code-laye ezhudhirukku</b>. Rendu loops: veliya epochs, ulla days. Ovvoru naalukkum program output, error, rendu weight changes kandupidikkum, slide 9 hand table maadhiriye. <b>Trace step by step</b> press panni <code>o</code>, <code>err</code>, <code>w0</code>, <code>w1</code> maaradha paarunga.',
    code: `X = [0, 1, 2]          # office groups booked that day
T = [1, 3, 4]          # litres of milk actually used
w0, w1 = 0.0, 0.0      # start: bias weight and input weight
eta = 0.1              # learning rate

def E(w0, w1):
    return 0.5 * sum((t - (w0 + w1 * x)) ** 2 for x, t in zip(X, T))

print(f"start: E = {E(w0, w1):.4f}")
for epoch in range(1, 3):
    for x, t in zip(X, T):
        o = w0 + w1 * x            # linear unit output
        err = t - o                # error of this row
        w0 = w0 + eta * err * 1    # bias input is always 1
        w1 = w1 + eta * err * x
        print(f"x={x} t={t} o={o:.4f} err={err:.4f} -> w0={w0:.4f} w1={w1:.4f}")
    print(f"epoch {epoch}: E = {E(w0, w1):.4f}")`,
    vars: [['X, T', 'the inputs and targets of the 3 days', 'written in the code', 'x = 0, 1, 2; t = 1, 3, 4'], ['w0, w1', 'bias weight and input weight', 'start 0, then +η·err·1 and +η·err·x', 'w<sub>0</sub>, w<sub>1</sub>'], ['eta', 'learning rate', 'written in the code', 'η = 0.1'], ['o', 'output of the linear unit for this day', '<code>w0 + w1 * x</code> with the current weights', 'o = w<sub>0</sub> + w<sub>1</sub>x'], ['err', 'error of this day', '<code>t - o</code>', 't − o'], ['E(w0, w1)', 'squared error over all 3 days', '½ Σ (t − o)²', 'E']],
    vars_tg: [['3 naal inputs, targets', 'code-la ezhudhirukku'], ['bias weight, input weight', '0-la start, appuram +η·err·1, +η·err·x'], ['learning rate', 'code-la ezhudhirukku'], ['indha naal linear unit output', 'current weights-oda <code>w0 + w1 * x</code>'], ['indha naal error', '<code>t - o</code>'], ['3 naal mela squared error', '½ Σ (t − o)²']],
    help: { problem: 'Apply the incremental delta rule with η = 0.1 from w = (0, 0) for two epochs on (x, t) = (0, 1), (1, 3), (2, 4), and give E after each epoch.',
      formulas: [[R`\Delta w_0 = \eta(t - o),\quad \Delta w_1 = \eta(t - o)x`, L2s('incremental delta rule with bias input 1', 'bias input 1-oda incremental delta rule')]],
      steps: [['Epoch 1, day 1: o = 0, err = 1.', R`w = (0.1,\ 0)`], ['Day 2: o = 0.1, err = 2.9.', R`w = (0.39,\ 0.29)`], ['Day 3: o = 0.97, err = 3.03.', R`w = (0.693,\ 0.896),\ E = 2.1902`], ['Epoch 2: errors 0.307, 1.3803, 1.07021.', R`w = (0.968751,\ 1.248072),\ E = 0.4503`]],
      answer: 'w = (0.9688, 1.2481) after 2 epochs; E: 13 → 2.1902 → 0.4503.',
      tg: { problem: '(x, t) = (0, 1), (1, 3), (2, 4)-la w = (0, 0)-la irundhu η = 0.1-oda rendu epochs incremental delta rule apply panni, ovvoru epoch-kkum appuram E kudunga.',
        steps: ['Epoch 1, day 1: o = 0, err = 1.', 'Day 2: o = 0.1, err = 2.9.', 'Day 3: o = 0.97, err = 3.03.', 'Epoch 2: errors 0.307, 1.3803, 1.07021.'],
        answer: '2 epochs-ku appuram w = (0.9688, 1.2481); E: 13 → 2.1902 → 0.4503.' } } },

  { t: 'Batch vs stochastic with numpy, and E for several η', kind: 'Library: numpy + matplotlib',
    say: 'The same data as a <b>numpy matrix</b> with a column of 1s for the bias. <code>X @ w</code> gives all outputs at once and <code>X.T @ (T - o)</code> gives the summed gradient for the batch step. The table prints E after each epoch for both versions; the plot shows batch E for five learning rates on a log scale (η = 0.28 grows: it is just past the limit 0.2792). Press <b>Run</b>.',
    say_tg: 'Adhe data bias-ku 1s column-oda oru <b>numpy matrix</b>. <code>X @ w</code> ella outputs-um orey thadava, <code>X.T @ (T - o)</code> batch step-ku mottha gradient kudukkum. Table rendu versions-kkum ovvoru epoch-kkum appuram E print pannum; plot anju learning rates-ku batch E-a log scale-la kaattum (η = 0.28 valarum: limit 0.2792-a thaandiduchu). <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

X = np.array([[1, 0], [1, 1], [1, 2]], dtype=float)   # column 0 = bias input 1
T = np.array([1, 3, 4], dtype=float)

def E(w):
    return 0.5 * np.sum((T - X @ w) ** 2)

def batch(eta, epochs):
    w = np.zeros(2)
    hist = [E(w)]
    for _ in range(epochs):
        o = X @ w                          # outputs of all rows
        w = w + eta * X.T @ (T - o)        # ONE step with the summed gradient
        hist.append(E(w))
    return w, hist

def stochastic(eta, epochs):
    w = np.zeros(2)
    hist = [E(w)]
    for _ in range(epochs):
        for x, t in zip(X, T):
            o = x @ w
            w = w + eta * (t - o) * x      # one step per row
        hist.append(E(w))
    return w, hist

wb, hb = batch(0.1, 5)
ws, hs = stochastic(0.1, 5)
print("epoch  E_batch  E_stochastic")
for i in range(6):
    print(f"{i:5d}  {hb[i]:7.4f}  {hs[i]:9.4f}")
print("batch w      =", np.round(wb, 4))
print("stochastic w =", np.round(ws, 4))
w_star = np.linalg.lstsq(X, T, rcond=None)[0]
print("best w*      =", np.round(w_star, 4), " E_min =", round(E(w_star), 4))

for eta in [0.01, 0.05, 0.1, 0.2, 0.28]:
    _, h = batch(eta, 20)
    plt.plot(h, marker=".", label=f"eta = {eta}")
plt.yscale("log")
plt.xlabel("epoch")
plt.ylabel("E (log scale)")
plt.title("Batch delta rule: error after each epoch")
plt.legend()
plt.show()`,
    vars: [['X', '3 × 2 input matrix, first column = bias input 1', 'np.array of the rows [1, x]', 'x<sub>d</sub> as rows'], ['w', 'weight vector (w0, w1)', 'np.zeros(2), then updated', 'w'], ['X @ w', 'outputs of all 3 rows at once', 'matrix × vector', 'o<sub>d</sub> = w·x<sub>d</sub>'], ['X.T @ (T - o)', 'summed gradient terms Σ(t − o)x<sub>i</sub>', 'transpose times the error vector', 'Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>)x<sub>id</sub>'], ['hist', 'E after each epoch', 'E(w) appended every epoch', 'E<sub>0</sub>, E<sub>1</sub>, …'], ['w_star', 'least-squares best weights', 'np.linalg.lstsq', 'w* = (1.1667, 1.5)']],
    vars_tg: [['3 × 2 input matrix, first column = bias input 1', '[1, x] rows-oda np.array'], ['weight vector (w0, w1)', 'np.zeros(2), appuram update'], ['3 rows outputs orey thadava', 'matrix × vector'], ['mottha gradient terms Σ(t − o)x<sub>i</sub>', 'transpose × error vector'], ['ovvoru epoch-kkum appuram E', 'ovvoru epoch-um E(w) append'], ['least-squares best weights', 'np.linalg.lstsq']],
    help: { problem: 'Run 5 epochs of batch and of stochastic delta rule with η = 0.1 and compare E; then compare batch E for η = 0.01, 0.05, 0.1, 0.2, 0.28.',
      formulas: [[R`\mathbf{w} \leftarrow \mathbf{w} + \eta X^\top(\mathbf{t} - X\mathbf{w})`, L2s('batch delta rule in matrix form', 'matrix form-la batch delta rule')]],
      steps: [['Batch epoch 1: X·w = 0, errors (1, 3, 4).', R`X^\top\mathbf{e} = (8,\ 11) \Rightarrow \mathbf{w} = (0.8,\ 1.1)`], ['E after 5 epochs.', R`E_{batch} = 0.0842,\quad E_{stoch} = 0.0910`], ['Best possible.', R`\mathbf{w}^* = (1.1667,\ 1.5),\ E_{\min} = 0.0833`], ['η = 0.28 is above 2/λmax = 0.2792.', R`|1 - 0.28 \times 7.162| = 1.005 > 1 \Rightarrow \text{slow divergence}`]],
      answer: 'Both approach w* = (1.1667, 1.5); η = 0.28 diverges slowly, η = 0.01 is slow.',
      tg: { problem: 'η = 0.1-oda 5 epochs batch, stochastic delta rule run panni E compare pannunga; appuram η = 0.01, 0.05, 0.1, 0.2, 0.28-ku batch E compare pannunga.',
        steps: ['Batch epoch 1: X·w = 0, errors (1, 3, 4).', '5 epochs-ku appuram E.', 'Mudinja best.', 'η = 0.28, 2/λmax = 0.2792-ku mela.'],
        answer: 'Rendum w* = (1.1667, 1.5) kitta varum; η = 0.28 slow-aa diverge, η = 0.01 slow.' } } },

  { t: 'Perceptron rule vs delta rule on noisy, non-separable data', kind: 'Library: numpy + matplotlib',
    say: 'Two overlapping clouds of 40 points each (fixed random seed), so <b>no line separates them</b>. The perceptron rule (thresholded output) and the delta rule (linear output) are trained for 40 epochs; after each epoch we count the training mistakes of sign(w·x). The perceptron count keeps jumping; the delta rule settles to a steady count because it minimises the smooth squared error. Press <b>Run</b>.',
    say_tg: 'Ovvonnulayum 40 points irukura rendu overlap aagura clouds (fixed random seed), so <b>endha line-um avangala pirikkaadhu</b>. Perceptron rule (threshold output), delta rule (linear output) 40 epochs train aagum; ovvoru epoch-kkum appuram sign(w·x)-oda training mistakes-a ennrom. Perceptron count jump pannikitte irukkum; delta rule smooth squared error-a minimise panradhaala steady count-la settle aagum. <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
n = 40
A = rng.normal([2, 2], 1.0, size=(n, 2))       # class +1
B = rng.normal([0, 0], 1.0, size=(n, 2))       # class -1 (the clouds overlap)
X = np.hstack([np.ones((2 * n, 1)), np.vstack([A, B])])   # column 0 = bias input
T = np.r_[np.ones(n), -np.ones(n)]

def mistakes(w):
    return int(np.sum(np.where(X @ w >= 0, 1, -1) != T))

def perceptron_rule(eta, epochs):
    w = np.zeros(3)
    hist = []
    for _ in range(epochs):
        for x, t in zip(X, T):
            o = 1.0 if x @ w >= 0 else -1.0    # thresholded output
            w = w + eta * (t - o) * x
        hist.append(mistakes(w))
    return w, hist

def delta_rule(eta, epochs):
    w = np.zeros(3)
    hist = []
    for _ in range(epochs):
        for x, t in zip(X, T):
            o = x @ w                           # linear output, no threshold
            w = w + eta * (t - o) * x
        hist.append(mistakes(w))
    return w, hist

wp, hp = perceptron_rule(0.1, 40)
wd, hd = delta_rule(0.01, 40)
print("perceptron rule, mistakes in the last 10 epochs:", hp[-10:])
print("delta rule,      mistakes in the last 10 epochs:", hd[-10:])
print("perceptron w =", np.round(wp, 3))
print("delta w      =", np.round(wd, 3))

plt.plot(range(1, 41), hp, marker=".", label="perceptron rule (eta 0.1)")
plt.plot(range(1, 41), hd, marker=".", label="delta rule (eta 0.01)")
plt.xlabel("epoch")
plt.ylabel("training mistakes (of 80)")
plt.title("Non-separable data: the perceptron keeps jumping, the delta rule settles")
plt.legend()
plt.show()`,
    vars: [['A, B', 'the two classes, 40 points each', 'rng.normal around (2, 2) and (0, 0)', 'overlapping clouds'], ['X', '80 × 3 inputs with a bias column', 'np.hstack of ones and the points', 'x = (1, x<sub>1</sub>, x<sub>2</sub>)'], ['T', 'targets +1 / −1', 'np.r_ of ones and minus ones', 't'], ['o (perceptron)', 'thresholded output ±1', '1 if x·w ≥ 0 else −1', 'sign(w·x)'], ['o (delta)', 'linear output', 'x @ w', 'w·x'], ['hp, hd', 'mistakes after each epoch', 'mistakes(w) appended', 'training errors']],
    vars_tg: [['rendu classes, ovvonnulayum 40 points', '(2, 2), (0, 0)-a suthi rng.normal'], ['bias column-oda 80 × 3 inputs', 'ones, points-oda np.hstack'], ['targets +1 / −1', 'ones, minus ones-oda np.r_'], ['threshold output ±1', 'x·w ≥ 0-na 1 illa-na −1'], ['linear output', 'x @ w'], ['ovvoru epoch-kkum appuram mistakes', 'mistakes(w) append']],
    help: { problem: 'Show that the perceptron rule does not settle on non-separable data while the delta rule converges to fixed weights.',
      formulas: [[R`\text{perceptron: } o = \operatorname{sign}(\mathbf{w}\cdot\mathbf{x});\quad \text{delta: } o = \mathbf{w}\cdot\mathbf{x}`, L2s('the only difference between the two updates', 'rendu updates-kkum ore vithyaasam')]],
      steps: [['Both use Δw = η(t − o)x.', R`\Delta\mathbf{w} = \eta(t - o)\mathbf{x}`], ['Perceptron: some point is always misclassified, so w never stops changing.', R`\text{mistakes: } 8, 9, 13, 9, 13, 23, 7, 8, 8, 9`], ['Delta: E(w) is a bowl, so w converges (small η).', R`\text{mistakes: } 11, 11, 11, \ldots`], ['The delta rule minimises squared error, not mistakes, so its count is not always the lowest; but it is stable.', R`\min E \ne \min \#\text{mistakes}`]],
      answer: 'Perceptron mistakes jump between 7 and 23; the delta rule stays at 11 with fixed weights.',
      tg: { problem: 'Non-separable data-la perceptron rule settle aagaadhu, delta rule fixed weights-ku converge aagum nu kaattunga.',
        steps: ['Rendum Δw = η(t − o)x use pannum.', 'Perceptron: edhaavadhu oru point eppovum thappaa classify aagum, so w maaradha niruthaadhu.', 'Delta: E(w) oru bowl, so w converge aagum (chinna η).', 'Delta rule squared error-a minimise pannum, mistakes-a illa, so adhoda count eppovum kammi illa; aana stable.'],
        answer: 'Perceptron mistakes 7-ku 23-ku naduvula jump; delta rule fixed weights-oda 11-la nikkum.' } } },

  { t: 'scikit-learn SGDRegressor: the delta rule in a library', kind: 'Library: scikit-learn',
    say: '<code>SGDRegressor</code> with <code>loss="squared_error"</code>, no penalty and a constant learning rate is exactly the <b>stochastic delta rule</b> (LMS) on a linear unit: <code>eta0</code> is η and <code>max_iter</code> the number of epochs. We compare it with the exact least-squares answer and use both to predict the milk for 3 groups. With a fixed η the SGD weights hover near, not exactly at, the best weights. Press <b>Run</b>.',
    say_tg: '<code>loss="squared_error"</code>, penalty illa, constant learning rate-oda <code>SGDRegressor</code> = linear unit-la sariyaana <b>stochastic delta rule</b> (LMS): <code>eta0</code> = η, <code>max_iter</code> = epochs ennikkai. Exact least-squares answer-oda compare panni, rendaiyum vechu 3 groups-ku milk predict pannrom. Fixed η-la SGD weights best weights pakkathula sutthum, exact-aa illa. <b>Run</b> press pannunga.',
    code: `import numpy as np
from sklearn.linear_model import SGDRegressor, LinearRegression

X = np.array([[0], [1], [2]], dtype=float)    # office groups booked
T = np.array([1, 3, 4], dtype=float)          # litres of milk used

sgd = SGDRegressor(loss="squared_error", penalty=None, learning_rate="constant",
                   eta0=0.05, max_iter=500, tol=None, shuffle=False, random_state=0)
sgd.fit(X, T)
print("SGDRegressor   : w0 =", round(float(sgd.intercept_[0]), 3), " w1 =", round(float(sgd.coef_[0]), 3))

ols = LinearRegression().fit(X, T)
print("Least squares  : w0 =", round(float(ols.intercept_), 3), " w1 =", round(float(ols.coef_[0]), 3))

x_new = np.array([[3.0]])
print("order for 3 groups:", round(float(sgd.predict(x_new)[0]), 2), "litres (SGD),",
      round(float(ols.predict(x_new)[0]), 2), "litres (exact)")`,
    vars: [['sgd', 'a linear unit trained by the stochastic delta rule', 'SGDRegressor(loss="squared_error", learning_rate="constant", eta0=0.05)', 'ADALINE / LMS'], ['intercept_, coef_', 'the learnt bias and input weight', 'after fit', 'w<sub>0</sub>, w<sub>1</sub>'], ['ols', 'exact least-squares fit', 'LinearRegression().fit', 'w* = (1.1667, 1.5)'], ['x_new', 'tomorrow: 3 groups booked', 'np.array([[3.0]])', 'x = 3']],
    vars_tg: [['stochastic delta rule-aal train aana linear unit', 'SGDRegressor(loss="squared_error", learning_rate="constant", eta0=0.05)'], ['kathukitta bias, input weight', 'fit-ku appuram'], ['exact least-squares fit', 'LinearRegression().fit'], ['naalaikku: 3 groups book', 'np.array([[3.0]])']],
    help: { problem: 'Fit the tea-stall data with SGDRegressor (constant η = 0.05, 500 epochs) and with least squares, and predict the milk for x = 3.',
      formulas: [[R`w_i \leftarrow w_i + \eta_0\,(t - o)\,x_i`, L2s('what SGDRegressor does for each sample', 'ovvoru sample-kkum SGDRegressor pannuradhu')]],
      steps: [['Least squares (exact bottom of the bowl).', R`w_0 = 1.167,\ w_1 = 1.5`], ['SGD with fixed η stops near it.', R`w_0 = 1.177,\ w_1 = 1.478`], ['Prediction with the exact weights.', R`1.1667 + 1.5 \times 3 = 5.67 \text{ litres}`], ['Prediction with the SGD weights.', R`\approx 5.61 \text{ litres}`]],
      answer: 'SGD w ≈ (1.177, 1.478), exact (1.167, 1.5); order about 5.6 to 5.7 litres for 3 groups.',
      tg: { problem: 'Tea-stall data-va SGDRegressor (constant η = 0.05, 500 epochs), least squares-aal fit panni x = 3-ku milk predict pannunga.',
        steps: ['Least squares (bowl-oda exact adi).', 'Fixed η-oda SGD adhu pakkathula nikkum.', 'Exact weights-oda prediction.', 'SGD weights-oda prediction.'],
        answer: 'SGD w ≈ (1.177, 1.478), exact (1.167, 1.5); 3 groups-ku kittatthatta 5.6–5.7 litres order.' } } },

  { t: 'Generalised delta rule for a sigmoid unit, your numbers', kind: 'Data typed by the user',
    say: 'The program <b>reads</b> the inputs x (first the bias 1), the start weights, the target, η and the number of updates, then applies the generalised delta rule δ = (t − o)·o(1 − o) again and again on that one example. The default input is the worked example of slide 12. Change the input box (try net far from 0, e.g. weights <code>0 -3</code>) and run again to see saturation.',
    say_tg: 'Program inputs x (modhalla bias 1), start weights, target, η, updates ennikkai-a <b>padikkum</b>, appuram andha oru example-la generalised delta rule δ = (t − o)·o(1 − o)-a thirumba thirumba apply pannum. Default input slide 12 worked example. Input box-a maathi (net 0-la irundhu dhooram, e.g. weights <code>0 -3</code> try pannunga) thirumba run panni saturation-a paarunga.',
    input: '1 2\n0 0.5\n1\n0.5\n3',
    code: `import math

x = [float(v) for v in input("inputs x (first is the bias 1): ").split()]
w = [float(v) for v in input("start weights w: ").split()]
t = float(input("target t: "))
eta = float(input("learning rate eta: "))
steps = int(input("number of updates: "))

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

print()
for k in range(1, steps + 1):
    net = sum(wi * xi for wi, xi in zip(w, x))
    o = sigmoid(net)
    delta = (t - o) * o * (1 - o)          # generalised delta
    w = [wi + eta * delta * xi for wi, xi in zip(w, x)]
    E = 0.5 * (t - o) ** 2
    print(f"step {k}: net={net:.4f} o={o:.4f} E={E:.4f} delta={delta:.4f} new w={[round(v, 4) for v in w]}")`,
    vars: [['x', 'inputs of the one example, bias first', 'first input line, split into floats', 'x = (1, 2)'], ['w', 'weights, updated every step', 'second line, then w + η δ x', 'w'], ['net', 'weighted sum', 'sum of wi × xi', 'net = Σ w<sub>i</sub>x<sub>i</sub>'], ['o', 'sigmoid output', 'sigmoid(net)', 'σ(net)'], ['delta', 'error signal of the unit', '(t − o) × o × (1 − o)', 'δ'], ['E', 'squared error before the update', '0.5 × (t − o)²', 'E']],
    vars_tg: [['oru example inputs, bias modhalla', 'first input line, floats-aa split'], ['weights, ovvoru step-um update', 'second line, appuram w + η δ x'], ['weighted sum', 'wi × xi sum'], ['sigmoid output', 'sigmoid(net)'], ['unit-oda error signal', '(t − o) × o × (1 − o)'], ['update-ku munnaadi squared error', '0.5 × (t − o)²']],
    help: { problem: 'For x = (1, 2), w = (0, 0.5), t = 1, η = 0.5, apply the generalised delta rule three times.',
      formulas: [[R`\delta = (t - o)\,o\,(1 - o),\quad \Delta w_i = \eta\,\delta\,x_i`, L2s('generalised delta rule', 'generalised delta rule')]],
      steps: [['Step 1: net = 1, o = 0.7311.', R`\delta = 0.0529,\ \mathbf{w} = (0.0264,\ 0.5529)`], ['Step 2: net = 1.1322, o = 0.7562.', R`\delta = 0.0449,\ \mathbf{w} = (0.0489,\ 0.5978)`], ['Step 3: net = 1.2445, o = 0.7764.', R`\delta = 0.0388,\ \mathbf{w} = (0.0683,\ 0.6366)`], ['E falls each step, and δ gets smaller as o nears t.', R`E:\ 0.0362 \to 0.0297 \to 0.0250`]],
      answer: 'After 3 updates w = (0.0683, 0.6366), o = 0.7764 before the last update.',
      tg: { problem: 'x = (1, 2), w = (0, 0.5), t = 1, η = 0.5-ku generalised delta rule-a moonu thadava apply pannunga.',
        steps: ['Step 1: net = 1, o = 0.7311.', 'Step 2: net = 1.1322, o = 0.7562.', 'Step 3: net = 1.2445, o = 0.7764.', 'Ovvoru step-um E korayum, o, t-a nerunga nerunga δ chinnadhaagum.'],
        answer: '3 updates-ku appuram w = (0.0683, 0.6366), kadaisi update-ku munnaadi o = 0.7764.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `w = [0.5, 1.0]
x = [1, 2]
print(sum(wi * xi for wi, xi in zip(w, x)))`, opts: ['2.5', '1.5', '3.0'], ans: '2.5',
    why: 'Linear output o = w0·x0 + w1·x1 = 0.5 × 1 + 1.0 × 2 = 2.5. The first input is the bias input 1.',
    why_tg: 'Linear output o = w0·x0 + w1·x1 = 0.5 × 1 + 1.0 × 2 = 2.5. First input bias input 1.' },
  { lv: 'b', code: `w = [0.1, 0.0]
x = [1, 1]
t = 3
eta = 0.1
o = sum(wi * xi for wi, xi in zip(w, x))
w = [wi + eta * (t - o) * xi for wi, xi in zip(w, x)]
print([round(v, 4) for v in w])`, opts: ['[0.39, 0.29]', '[0.3, 0.3]', '[0.4, 0.3]'], ans: '[0.39, 0.29]',
    why: 'o = 0.1, error = 2.9, Δw = 0.1 × 2.9 × (1, 1) = (0.29, 0.29). New w = (0.39, 0.29): day 2 of the hand table.',
    why_tg: 'o = 0.1, error = 2.9, Δw = 0.1 × 2.9 × (1, 1) = (0.29, 0.29). Pudhu w = (0.39, 0.29): hand table day 2.' },
  { lv: 'b', code: `X = [0, 1, 2]
T = [1, 3, 4]
print(0.5 * sum((t - (1 + 1 * x)) ** 2 for x, t in zip(X, T)))`, opts: ['1.0', '2.0', '0.5'], ans: '1.0',
    why: 'Outputs with w = (1, 1) are 1, 2, 3; errors 0, 1, 1; squares add to 2; half is 1.0.',
    why_tg: 'w = (1, 1)-la outputs 1, 2, 3; errors 0, 1, 1; squares add 2; paadhi 1.0.' },
  { lv: 'a', code: `w0, w1 = 0.5, 0.8
x, t = 0, 1
o = w0 + w1 * x
w1 = w1 + 0.1 * (t - o) * x
w0 = w0 + 0.1 * (t - o)
print(w0, w1)`, opts: ['0.55 0.8', '0.55 0.85', '0.5 0.8'], ans: '0.55 0.8',
    why: 'o = 0.5, error 0.5. Δw0 = 0.1 × 0.5 = 0.05, but Δw1 = 0.1 × 0.5 × 0 = 0: an input of 0 leaves its weight unchanged.',
    why_tg: 'o = 0.5, error 0.5. Δw0 = 0.1 × 0.5 = 0.05, aana Δw1 = 0.1 × 0.5 × 0 = 0: input 0-na adhoda weight maaraadhu.' },
  { lv: 'a', code: `o = 0.5
t = 1
print(round((t - o) * o * (1 - o), 4))`, opts: ['0.125', '0.5', '0.25'], ans: '0.125',
    why: 'Generalised delta: δ = (t − o)·o(1 − o) = 0.5 × 0.5 × 0.5 = 0.125. The slope factor o(1 − o) = 0.25 is its largest at o = 0.5.',
    why_tg: 'Generalised delta: δ = (t − o)·o(1 − o) = 0.5 × 0.5 × 0.5 = 0.125. Slope factor o(1 − o) = 0.25, o = 0.5-la adhu maximum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A linear unit has w0 = 0.5, w1 = 1 and sees one example x = 2 (bias input 1) with target t = 4. Find the squared error <b>E = ½(t − o)²</b> of this example.', ans: 1.125, tol: 0.001, unit: '', hint: 'o = 0.5 + 1 × 2. Then square the error and halve it.',
    trap: v => Math.abs(v - 2.25) < 0.01 ? 'You forgot the ½.' : Math.abs(v - 1.5) < 0.01 ? 'That is the error t − o. Square it and halve it.' : '',
    steps: [['Output.', R`o = 0.5 + 1 \times 2 = 2.5`], ['Error.', R`t - o = 4 - 2.5 = 1.5`], ['Squared error.', R`E = \tfrac12(1.5)^2 = 1.125`]], answer: 'E = 1.125',
    tg: { q: 'Oru linear unit-ku w0 = 0.5, w1 = 1; oru example x = 2 (bias input 1), target t = 4. Indha example-oda squared error <b>E = ½(t − o)²</b> kandupidinga.', hint: 'o = 0.5 + 1 × 2. Appuram error-a square panni paadhi pannunga.', steps: ['Output.', 'Error.', 'Squared error.'], answer: 'E = 1.125', trap: '½-a marandhuteenga.' } },
  { lv: 'b', q: 'Incremental delta rule, η = 0.1. Before day 3 the weights are w0 = 0.39, w1 = 0.29. Day 3 has x = 2, t = 4. Find the new <b>w1</b>.', ans: 0.896, tol: 0.001, unit: '', hint: 'o = 0.39 + 0.29 × 2. Δw1 = η(t − o)x.',
    trap: v => Math.abs(v - 0.593) < 0.002 ? 'You forgot to multiply by x = 2 in Δw1.' : Math.abs(v - 0.693) < 0.002 ? 'That is the new w0. For w1 multiply the change by x = 2.' : '',
    steps: [['Output.', R`o = 0.39 + 0.29 \times 2 = 0.97`], ['Error.', R`t - o = 4 - 0.97 = 3.03`], ['Change.', R`\Delta w_1 = 0.1 \times 3.03 \times 2 = 0.606`], ['New weight.', R`w_1 = 0.29 + 0.606 = 0.896`]], answer: 'w1 = 0.896',
    tg: { q: 'Incremental delta rule, η = 0.1. Day 3-ku munnaadi weights w0 = 0.39, w1 = 0.29. Day 3: x = 2, t = 4. Pudhu <b>w1</b> kandupidinga.', hint: 'o = 0.39 + 0.29 × 2. Δw1 = η(t − o)x.', steps: ['Output.', 'Error.', 'Change.', 'Pudhu weight.'], answer: 'w1 = 0.896', trap: 'Δw1-la x = 2-aal multiply panna marandhuteenga.' } },
  { lv: 'b', q: 'Tea-stall data (x, t) = (0, 1), (1, 3), (2, 4). At w = (0, 0), find the partial derivative <b>∂E/∂w1</b> of E = ½Σ(t − o)².', ans: -11, tol: 0.001, unit: '', hint: '∂E/∂w1 = −Σ(t − o)x; at w = 0 every o = 0.',
    trap: v => Math.abs(v - 11) < 0.01 ? 'Mind the sign: ∂E/∂w1 = −Σ(t − o)x is negative here (E falls when w1 grows).' : Math.abs(v + 8) < 0.01 ? 'That is ∂E/∂w0 (inputs all 1). For w1 multiply each error by x.' : '',
    steps: [['Errors at w = 0.', R`t - o = 1,\ 3,\ 4`], ['Formula.', R`\frac{\partial E}{\partial w_1} = -\sum (t - o)\,x`], ['Value.', R`-(1 \times 0 + 3 \times 1 + 4 \times 2) = -11`]], answer: '∂E/∂w1 = −11',
    tg: { q: 'Tea-stall data (x, t) = (0, 1), (1, 3), (2, 4). w = (0, 0)-la E = ½Σ(t − o)²-oda partial derivative <b>∂E/∂w1</b> kandupidinga.', hint: '∂E/∂w1 = −Σ(t − o)x; w = 0-la ella o = 0.', steps: ['w = 0-la errors.', 'Formula.', 'Value.'], answer: '∂E/∂w1 = −11', trap: 'Sign-a gavaninga: ∂E/∂w1 = −Σ(t − o)x inga negative (w1 yera E korayum).' } },
  { lv: 'a', q: 'After one batch epoch the weights are w = (0.8, 1.1). Find <b>E</b> on the tea-stall data.', ans: 1.125, tol: 0.001, unit: '', hint: 'Outputs 0.8, 1.9, 3.0. Errors, squares, add, halve.',
    trap: v => Math.abs(v - 2.25) < 0.01 ? 'You forgot the ½.' : '',
    steps: [['Outputs.', R`o = 0.8,\ 1.9,\ 3.0`], ['Errors.', R`t - o = 0.2,\ 1.1,\ 1.0`], ['Squares and E.', R`E = \tfrac12(0.04 + 1.21 + 1.00) = \tfrac12(2.25) = 1.125`]], answer: 'E = 1.125',
    tg: { q: 'Oru batch epoch-ku appuram weights w = (0.8, 1.1). Tea-stall data-la <b>E</b> kandupidinga.', hint: 'Outputs 0.8, 1.9, 3.0. Errors, squares, add, paadhi.', steps: ['Outputs.', 'Errors.', 'Squares, E.'], answer: 'E = 1.125', trap: '½-a marandhuteenga.' } },
  { lv: 'a', q: 'The curvature matrix of a batch problem has largest eigenvalue λ<sub>max</sub> = 7.162. Above which <b>η</b> does batch gradient descent diverge?', ans: 0.2792, tol: 0.001, unit: '', hint: 'Convergence needs |1 − ηλmax| < 1.',
    trap: v => Math.abs(v - 0.1396) < 0.001 ? 'That is 1/λmax, where oscillation starts. Divergence starts at 2/λmax.' : '',
    steps: [['Condition.', R`|1 - \eta\lambda_{\max}| < 1 \iff 0 < \eta < \frac{2}{\lambda_{\max}}`], ['Value.', R`\frac{2}{7.162} = 0.2792`]], answer: 'η > 0.2792 diverges',
    tg: { q: 'Oru batch problem-oda curvature matrix-ku periya eigenvalue λ<sub>max</sub> = 7.162. Endha <b>η</b>-ku mela batch gradient descent diverge aagum?', hint: 'Converge aaga |1 − ηλmax| < 1 venum.', steps: ['Condition.', 'Value.'], answer: 'η > 0.2792 diverge', trap: 'Adhu 1/λmax, oscillation start aagura idam. Divergence 2/λmax-la start.' } },
  { lv: 'a', q: 'A sigmoid unit outputs o = 0.7311 for an example with target t = 1. Find the error signal <b>δ = (t − o)·o(1 − o)</b>.', ans: 0.0529, tol: 0.0005, unit: '', hint: 't − o = 0.2689 and 1 − o = 0.2689.',
    trap: v => Math.abs(v - 0.2689) < 0.001 ? 'That is t − o only. Multiply by o(1 − o).' : Math.abs(v - 0.1966) < 0.001 ? 'That is o(1 − o). Multiply by the error t − o as well.' : '',
    steps: [['Error.', R`t - o = 0.2689`], ['Slope of the sigmoid.', R`o(1 - o) = 0.7311 \times 0.2689 = 0.1966`], ['Delta.', R`\delta = 0.2689 \times 0.1966 = 0.0529`]], answer: 'δ = 0.0529',
    tg: { q: 'Oru sigmoid unit target t = 1 irukura example-ku o = 0.7311 output pannudhu. Error signal <b>δ = (t − o)·o(1 − o)</b> kandupidinga.', hint: 't − o = 0.2689, 1 − o = 0.2689.', steps: ['Error.', 'Sigmoid slope.', 'Delta.'], answer: 'δ = 0.0529', trap: 'Adhu t − o mattum. o(1 − o)-aal multiply pannunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Epoch 2, day 2 of the incremental run', q: 'η = 0.1. Before the update w0 = 0.7237, w1 = 0.896. Day 2: x = 1, t = 3. Fill each box.',
    steps: [{ l: 'Output:', pre: R`o = 0.7237 + 0.896 \times 1 =`, ans: 1.6197, tol: 0.0005, hint: 'Add the two weights (x = 1).' },
      { l: 'Error:', pre: R`t - o =`, ans: 1.3803, tol: 0.0005, hint: '3 − 1.6197.' },
      { l: 'Change of w0:', pre: R`\Delta w_0 = 0.1 \times 1.3803 \times 1 =`, ans: 0.13803, tol: 0.0002, hint: 'η × error × 1.' },
      { l: 'New w0:', pre: R`w_0 =`, ans: 0.86173, tol: 0.0002, hint: '0.7237 + 0.13803.' },
      { l: 'New w1:', pre: R`w_1 =`, ans: 1.03403, tol: 0.0002, hint: 'Δw1 = 0.13803 too, because x = 1.' }],
    answer: 'o = 1.6197, error 1.3803, w = (0.86173, 1.03403).',
    tg: { t: 'Incremental run-oda epoch 2, day 2', q: 'η = 0.1. Update-ku munnaadi w0 = 0.7237, w1 = 0.896. Day 2: x = 1, t = 3. Ovvoru box-ayum fill pannunga.',
      steps: ['Output:', 'Error:', 'w0 change:', 'Pudhu w0:', 'Pudhu w1:'],
      hints: ['Rendu weights-ayum add pannunga (x = 1).', '3 − 1.6197.', 'η × error × 1.', '0.7237 + 0.13803.', 'x = 1, so Δw1-um 0.13803.'], answer: 'o = 1.6197, error 1.3803, w = (0.86173, 1.03403).' } },
  { lv: 'a', t: 'Batch epoch 2', q: 'Batch delta rule, η = 0.1, weights after epoch 1: w = (0.8, 1.1). Data (x, t) = (0, 1), (1, 3), (2, 4).',
    steps: [{ l: 'Sum of the errors (for w0):', pre: R`\sum (t - o) = 0.2 + 1.1 + 1.0 =`, ans: 2.3, tol: 0.001, hint: 'Outputs are 0.8, 1.9, 3.0.' },
      { l: 'Sum of error × x (for w1):', pre: R`\sum (t - o)x =`, ans: 3.1, tol: 0.001, hint: '0.2 × 0 + 1.1 × 1 + 1.0 × 2.' },
      { l: 'New w0:', pre: R`w_0 = 0.8 + 0.1 \times 2.3 =`, ans: 1.03, tol: 0.001, hint: 'Add η × the sum.' },
      { l: 'New w1:', pre: R`w_1 = 1.1 + 0.1 \times 3.1 =`, ans: 1.41, tol: 0.001, hint: 'Add η × the sum.' },
      { l: 'E with the new weights:', pre: R`E =`, ans: 0.1685, tol: 0.0005, hint: 'Errors −0.03, 0.56, 0.15; square, add, halve.' }],
    answer: 'Sums 2.3 and 3.1; w = (1.03, 1.41); E = 0.1685.',
    tg: { t: 'Batch epoch 2', q: 'Batch delta rule, η = 0.1, epoch 1-ku appuram weights: w = (0.8, 1.1). Data (x, t) = (0, 1), (1, 3), (2, 4).',
      steps: ['Errors sum (w0-ku):', 'Error × x sum (w1-ku):', 'Pudhu w0:', 'Pudhu w1:', 'Pudhu weights-oda E:'],
      hints: ['Outputs 0.8, 1.9, 3.0.', '0.2 × 0 + 1.1 × 1 + 1.0 × 2.', 'η × sum add pannunga.', 'η × sum add pannunga.', 'Errors −0.03, 0.56, 0.15; square, add, paadhi.'], answer: 'Sums 2.3, 3.1; w = (1.03, 1.41); E = 0.1685.' } },
  { lv: 'a', t: 'One generalised delta update', q: 'Sigmoid unit, x = (1, 2), w = (0, 0.5), t = 1, η = 0.5.',
    steps: [{ l: 'Weighted sum:', pre: R`net =`, ans: 1, tol: 0.001, hint: '0 × 1 + 0.5 × 2.' },
      { l: 'Output:', pre: R`o = \sigma(1) =`, ans: 0.7311, tol: 0.0005, hint: '1 / (1 + e^(−1)) = 1 / 1.3679.' },
      { l: 'Error signal:', pre: R`\delta = (t-o)\,o\,(1-o) =`, ans: 0.0529, tol: 0.0005, hint: '0.2689 × 0.7311 × 0.2689.' },
      { l: 'Change of w1:', pre: R`\Delta w_1 = 0.5 \times \delta \times 2 =`, ans: 0.0529, tol: 0.0005, hint: 'η δ x1 with x1 = 2.' },
      { l: 'New w1:', pre: R`w_1 =`, ans: 0.5529, tol: 0.0005, hint: '0.5 + 0.0529.' }],
    answer: 'net = 1, o = 0.7311, δ = 0.0529, w1 = 0.5529 (w0 = 0.0264).',
    tg: { t: 'Oru generalised delta update', q: 'Sigmoid unit, x = (1, 2), w = (0, 0.5), t = 1, η = 0.5.',
      steps: ['Weighted sum:', 'Output:', 'Error signal:', 'w1 change:', 'Pudhu w1:'],
      hints: ['0 × 1 + 0.5 × 2.', '1 / (1 + e^(−1)) = 1 / 1.3679.', '0.2689 × 0.7311 × 0.2689.', 'x1 = 2-oda η δ x1.', '0.5 + 0.0529.'], answer: 'net = 1, o = 0.7311, δ = 0.0529, w1 = 0.5529 (w0 = 0.0264).' } },
];

/* ---------- Try it yourself ---------- */
const CL = (call, want, tol = 1e-3) => `(lambda r: isinstance(r, (list, tuple)) and len(r) == ${want.length} and all(abs(a - b) < ${tol} for a, b in zip(r, [${want.join(', ')}])))(${call})`;
const TEA_IN = `3
0 1
1 3
2 4
0.1
200
3`;
const TEA_IN2 = `4
1 3
2 5
3 7
4 9
0.05
500
5`;
const AND_X = `X = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]]   # [bias, x1, x2] bipolar
T = [1, -1, -1, -1]                                    # AND`;

const TRYIT = [
  { label: 'Basic', title: 'Output of a linear unit', task: 'Complete <code>linear_output(w, x)</code>: return the weighted sum w0·x0 + w1·x1 + … for lists of any length (x0 = 1 is the bias input). The program then prints <code>o = 2.5</code> and the error for t = 4.',
    starter: `def linear_output(w, x):
    # o = w0*x0 + w1*x1 + ...   (x0 = 1 is the bias input)
    return 0

w = [0.5, 1.0]
x = [1, 2]
o = linear_output(w, x)
print("o =", o)
print("error =", 4 - o)`, input: '',
    tests: [['o for w = (0.5, 1), x = (1, 2) is 2.5', '(lambda r: isinstance(r, (int, float)) and abs(r - 2.5) < 1e-9)(linear_output([0.5, 1.0], [1, 2]))'], ['other numbers: 3 inputs give −3', '(lambda r: isinstance(r, (int, float)) and abs(r + 3.0) < 1e-9)(linear_output([1, -2, 0.5], [1, 3, 4]))'], ['prints o = 2.5', /o = 2\.5/], ['prints error = 1.5', /error = 1\.5/]],
    hint: 'return sum(wi * xi for wi, xi in zip(w, x))',
    sol: `def linear_output(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

w = [0.5, 1.0]
x = [1, 2]
o = linear_output(w, x)
print("o =", o)
print("error =", 4 - o)`,
    tg: { task: '<code>linear_output(w, x)</code>-a complete pannunga: endha length lists-kkum weighted sum w0·x0 + w1·x1 + … return pannanum (x0 = 1 bias input). Appuram program <code>o = 2.5</code>, t = 4-ku error print pannum.', plan: 'zip(w, x)-la jodi jodiyaa eduthu wi * xi multiply panni sum pannunga.', hint: 'return sum(wi * xi for wi, xi in zip(w, x))' } },

  { label: 'Basic', title: 'The squared error E', task: 'Write <code>squared_error(w, X, T)</code> = ½ Σ (t − o)² over all rows, where o = w · x for each row x of X (each row starts with the bias input 1). Check: E(0, 0) = 13 and E(0.5, 1) = 2.375 on the tea-stall data.',
    starter: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

def squared_error(w, X, T):
    # E = 0.5 * sum over the rows of (t - o) ** 2, with o = w . x
    return 0

print("E at (0, 0) =", squared_error([0, 0], X, T))
print("E at (0.5, 1) =", squared_error([0.5, 1], X, T))`, input: '',
    tests: [['E(0, 0) = 13', '(lambda r: isinstance(r, (int, float)) and abs(r - 13) < 1e-9)(squared_error([0, 0], [[1, 0], [1, 1], [1, 2]], [1, 3, 4]))'], ['E(0.5, 1) = 2.375', '(lambda r: isinstance(r, (int, float)) and abs(r - 2.375) < 1e-9)(squared_error([0.5, 1], [[1, 0], [1, 1], [1, 2]], [1, 3, 4]))'], ['other data: E = 2.0', '(lambda r: isinstance(r, (int, float)) and abs(r - 2.0) < 1e-9)(squared_error([1, 1], [[1, 1], [1, 2]], [2, 5]))'], ['prints E at (0, 0) = 13', /E at \(0, 0\) = 13/]],
    hint: 'total = 0 → for x, t in zip(X, T): o = sum(wi * xi for wi, xi in zip(w, x)); total += (t - o) ** 2 → return 0.5 * total',
    sol: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

def squared_error(w, X, T):
    total = 0
    for x, t in zip(X, T):
        o = sum(wi * xi for wi, xi in zip(w, x))
        total += (t - o) ** 2
    return 0.5 * total

print("E at (0, 0) =", squared_error([0, 0], X, T))
print("E at (0.5, 1) =", squared_error([0.5, 1], X, T))`,
    tg: { task: '<code>squared_error(w, X, T)</code> = ella rows mela ½ Σ (t − o)² ezhudhunga; X-oda ovvoru row x-kkum o = w · x (ovvoru row-um bias input 1-la start). Check: tea-stall data-la E(0, 0) = 13, E(0.5, 1) = 2.375.', plan: 'total = 0 → ovvoru row-kkum o kandupidichu (t − o)² add → kadaisila 0.5 × total.', hint: 'total = 0 → for x, t in zip(X, T): o = sum(wi * xi for wi, xi in zip(w, x)); total += (t - o) ** 2 → return 0.5 * total' } },

  { label: 'Basic', title: 'One delta-rule update', task: 'Write <code>delta_update(w, x, t, eta)</code> that returns the <b>new</b> weight list after one incremental delta-rule step: o = w · x, then wᵢ + η(t − o)xᵢ for every i. Check with day 2 of the hand table: (0.1, 0) → (0.39, 0.29).',
    starter: `def delta_update(w, x, t, eta):
    # 1. o = sum of wi * xi
    # 2. return [wi + eta * (t - o) * xi for every i]
    return w

print([round(v, 4) for v in delta_update([0.1, 0.0], [1, 1], 3, 0.1)])`, input: '',
    tests: [['day 2: (0.1, 0) → (0.39, 0.29)', CL('delta_update([0.1, 0.0], [1, 1], 3, 0.1)', [0.39, 0.29], 1e-6)], ['day 3: (0.39, 0.29) → (0.693, 0.896)', CL('delta_update([0.39, 0.29], [1, 2], 4, 0.1)', [0.693, 0.896], 1e-6)], ['input 0 leaves its weight: (0.5, 0.8) → (0.55, 0.8)', CL('delta_update([0.5, 0.8], [1, 0], 1, 0.1)', [0.55, 0.8], 1e-6)], ['prints [0.39, 0.29]', /\[0\.39, 0\.29\]/]],
    hint: 'o = sum(wi * xi for wi, xi in zip(w, x)) → return [wi + eta * (t - o) * xi for wi, xi in zip(w, x)]',
    sol: `def delta_update(w, x, t, eta):
    o = sum(wi * xi for wi, xi in zip(w, x))
    return [wi + eta * (t - o) * xi for wi, xi in zip(w, x)]

print([round(v, 4) for v in delta_update([0.1, 0.0], [1, 1], 3, 0.1)])`,
    tg: { task: 'Oru incremental delta-rule step-ku appuram <b>pudhu</b> weight list return pannura <code>delta_update(w, x, t, eta)</code> ezhudhunga: o = w · x, appuram ovvoru i-kkum wᵢ + η(t − o)xᵢ. Hand table day 2-oda check: (0.1, 0) → (0.39, 0.29).', plan: 'Modhalla o kandupidinga → list comprehension-la ovvoru weight-kkum η(t − o)xᵢ add pannunga.', hint: 'o = sum(wi * xi for wi, xi in zip(w, x)) → return [wi + eta * (t - o) * xi for wi, xi in zip(w, x)]' } },

  { label: 'Challenge', title: 'Train for several epochs (incremental)', task: 'Write <code>train_incremental(w, X, T, eta, epochs)</code>: for every epoch, for every row, apply one delta-rule update; return the final weights. On the tea-stall data from (0, 0) with η = 0.1 it must give (0.693, 0.896) after 1 epoch and (0.968751, 1.248072) after 2.',
    starter: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

def train_incremental(w, X, T, eta, epochs):
    # for each epoch: for each (x, t): o = w . x ; w = w + eta * (t - o) * x
    return w

print([round(v, 4) for v in train_incremental([0, 0], X, T, 0.1, 2)])`, input: '',
    tests: [['1 epoch → (0.693, 0.896)', CL('train_incremental([0, 0], [[1, 0], [1, 1], [1, 2]], [1, 3, 4], 0.1, 1)', [0.693, 0.896], 1e-6)], ['2 epochs → (0.968751, 1.248072)', CL('train_incremental([0, 0], [[1, 0], [1, 1], [1, 2]], [1, 3, 4], 0.1, 2)', [0.968751, 1.248072], 1e-6)], ['other data → (0, 1)', CL('train_incremental([0, 0], [[1, 1], [1, -1]], [1, -1], 0.5, 1)', [0, 1], 1e-6)], ['prints [0.9688, 1.2481]', /\[0\.9688, 1\.2481\]/]],
    hint: 'for epoch in range(epochs): for x, t in zip(X, T): o = sum(...); w = [wi + eta * (t - o) * xi for wi, xi in zip(w, x)] → return w',
    sol: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

${PY_TRAIN}

print([round(v, 4) for v in train_incremental([0, 0], X, T, 0.1, 2)])`,
    tg: { task: '<code>train_incremental(w, X, T, eta, epochs)</code> ezhudhunga: ovvoru epoch-kkum, ovvoru row-kkum oru delta-rule update; kadaisi weights return. Tea-stall data-la (0, 0)-la irundhu η = 0.1-oda 1 epoch-ku (0.693, 0.896), 2-ku (0.968751, 1.248072) varanum.', plan: 'Rendu loops: veliya epochs, ulla rows. Ulla: o, err, pudhu w list. Loop-kku veliya return.', hint: 'for epoch in range(epochs): for x, t in zip(X, T): o = sum(...); w = [wi + eta * (t - o) * xi for wi, xi in zip(w, x)] → return w' } },

  { label: 'Challenge', title: 'One batch epoch', task: 'Write <code>batch_epoch(w, X, T, eta)</code>: compute the outputs of <b>all</b> rows with the <b>same</b> weights, add up η(t − o)xᵢ for every weight, and only then update. From (0, 0) on the tea-stall data it must give (0.8, 1.1), and from (0.8, 1.1) it must give (1.03, 1.41).',
    starter: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

def batch_epoch(w, X, T, eta):
    # change = [0, 0, ...]; for every row add eta * (t - o) * xi (o with the OLD w)
    # then return [wi + ci]
    return w

w = batch_epoch([0, 0], X, T, 0.1)
print([round(v, 4) for v in w])
print([round(v, 4) for v in batch_epoch(w, X, T, 0.1)])`, input: '',
    tests: [['epoch 1 → (0.8, 1.1)', CL('batch_epoch([0, 0], [[1, 0], [1, 1], [1, 2]], [1, 3, 4], 0.1)', [0.8, 1.1], 1e-6)], ['epoch 2 → (1.03, 1.41)', CL('batch_epoch([0.8, 1.1], [[1, 0], [1, 1], [1, 2]], [1, 3, 4], 0.1)', [1.03, 1.41], 1e-6)], ['bipolar AND, 3 weights → (−0.14, 0.26, 0.26)', CL('batch_epoch([0.1, 0.1, 0.1], [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]], [1, -1, -1, -1], 0.1)', [-0.14, 0.26, 0.26], 1e-6)], ['prints [0.8, 1.1]', /\[0\.8, 1\.1\]/]],
    hint: 'change = [0.0] * len(w) → for x, t in zip(X, T): err = t - sum(...); change = [c + eta * err * xi for c, xi in zip(change, x)] → return [wi + c for wi, c in zip(w, change)]',
    sol: `X = [[1, 0], [1, 1], [1, 2]]
T = [1, 3, 4]

def batch_epoch(w, X, T, eta):
    change = [0.0] * len(w)
    for x, t in zip(X, T):
        err = t - sum(wi * xi for wi, xi in zip(w, x))
        change = [c + eta * err * xi for c, xi in zip(change, x)]
    return [wi + c for wi, c in zip(w, change)]

w = batch_epoch([0, 0], X, T, 0.1)
print([round(v, 4) for v in w])
print([round(v, 4) for v in batch_epoch(w, X, T, 0.1)])`,
    tg: { task: '<code>batch_epoch(w, X, T, eta)</code> ezhudhunga: <b>ella</b> rows outputs-ayum <b>adhe</b> weights-oda kandupidichu, ovvoru weight-kkum η(t − o)xᵢ add panni, appuram dhaan update. Tea-stall data-la (0, 0)-la irundhu (0.8, 1.1), (0.8, 1.1)-la irundhu (1.03, 1.41) varanum.', plan: 'change list-a zeros-la start pannunga → loop-la w-a maathaama change-la add → loop mudinja appuram w + change return.', hint: 'change = [0.0] * len(w) → for x, t in zip(X, T): err = t - sum(...); change = [c + eta * err * xi for c, xi in zip(change, x)] → return [wi + c for wi, c in zip(w, change)]' } },

  { label: 'Challenge', title: 'Sigmoid unit: one generalised delta step', task: 'Write <code>sigmoid_update(w, x, t, eta)</code> that returns a tuple <code>(new_w, delta)</code>: net = w · x, o = 1/(1 + e<sup>−net</sup>), δ = (t − o)·o(1 − o), new wᵢ = wᵢ + η δ xᵢ. The worked example x = (1, 2), w = (0, 0.5), t = 1, η = 0.5 gives δ = 0.0529 and w = (0.0264, 0.5529).',
    starter: `import math

def sigmoid_update(w, x, t, eta):
    # net, o = sigmoid(net), delta = (t - o) * o * (1 - o), new w
    return w, 0

new_w, delta = sigmoid_update([0, 0.5], [1, 2], 1, 0.5)
print("delta =", round(delta, 4))
print("new w =", [round(v, 4) for v in new_w])`, input: '',
    tests: [['δ = 0.0529 for the worked example', '(lambda r: isinstance(r, tuple) and len(r) == 2 and abs(r[1] - 0.052877) < 1e-4)(sigmoid_update([0, 0.5], [1, 2], 1, 0.5))'], ['new w = (0.0264, 0.5529)', '(lambda r: isinstance(r, tuple) and len(r) == 2 and len(r[0]) == 2 and abs(r[0][0] - 0.026439) < 1e-4 and abs(r[0][1] - 0.552877) < 1e-4)(sigmoid_update([0, 0.5], [1, 2], 1, 0.5))'], ['net = 0, t = 1, η = 1 → δ = 0.125, w = (0.125, 0.125)', '(lambda r: isinstance(r, tuple) and len(r) == 2 and abs(r[1] - 0.125) < 1e-9 and abs(r[0][0] - 0.125) < 1e-9 and abs(r[0][1] - 0.125) < 1e-9)(sigmoid_update([0, 0], [1, 1], 1, 1))'], ['prints delta = 0.0529', /delta = 0\.0529/]],
    hint: 'net = sum(...); o = 1 / (1 + math.exp(-net)); delta = (t - o) * o * (1 - o); return [wi + eta * delta * xi for wi, xi in zip(w, x)], delta',
    sol: `import math

def sigmoid_update(w, x, t, eta):
    net = sum(wi * xi for wi, xi in zip(w, x))
    o = 1 / (1 + math.exp(-net))
    delta = (t - o) * o * (1 - o)
    return [wi + eta * delta * xi for wi, xi in zip(w, x)], delta

new_w, delta = sigmoid_update([0, 0.5], [1, 2], 1, 0.5)
print("delta =", round(delta, 4))
print("new w =", [round(v, 4) for v in new_w])`,
    tg: { task: '<code>(new_w, delta)</code> tuple return pannura <code>sigmoid_update(w, x, t, eta)</code> ezhudhunga: net = w · x, o = 1/(1 + e<sup>−net</sup>), δ = (t − o)·o(1 − o), pudhu wᵢ = wᵢ + η δ xᵢ. Worked example x = (1, 2), w = (0, 0.5), t = 1, η = 0.5 → δ = 0.0529, w = (0.0264, 0.5529).', plan: 'net → math.exp vechu sigmoid → δ formula → pudhu w list → rendaiyum return.', hint: 'net = sum(...); o = 1 / (1 + math.exp(-net)); delta = (t - o) * o * (1 - o); return [wi + eta * delta * xi for wi, xi in zip(w, x)], delta' } },

  { label: 'Real-world', title: 'Selvi\'s milk order from her own records', story: 'Selvi wants a small program: she types how many days she has, then for each day the number of office groups x and the litres used t, then η, the number of epochs, and tomorrow\'s x. The program learns w0, w1 with the incremental delta rule from (0, 0) and tells her how much milk to order.',
    task: 'Read the input in that order, train, then print <code>w0 = … w1 = … E = …</code> (2, 2 and 4 decimals) and <code>Order for x = 3: 5.55 litres</code> (2 decimals; print x with <code>:g</code>). Second check: 4 days on the exact line t = 1 + 2x must give w0 = 1.00, w1 = 2.00 and 11.00 litres for x = 5.',
    table: `<table class="t mini"><tr><th>input line</th><th>meaning</th></tr><tr><td>3</td><td>number of days n</td></tr><tr><td>0 1 · 1 3 · 2 4</td><td>n lines "x t"</td></tr><tr><td>0.1</td><td>η</td></tr><tr><td>200</td><td>epochs</td></tr><tr><td>3</td><td>tomorrow's x</td></tr></table>`,
    starter: `n = int(input())
X, T = [], []
for _ in range(n):
    x, t = input().split()
    X.append(float(x))
    T.append(float(t))
eta = float(input())
epochs = int(input())
x_new = float(input())

w0, w1 = 0.0, 0.0
# TODO: incremental delta rule for 'epochs' epochs

E = 0.5 * sum((t - (w0 + w1 * x)) ** 2 for x, t in zip(X, T))
print(f"w0 = {w0:.2f}  w1 = {w1:.2f}  E = {E:.4f}")
print(f"Order for x = {x_new:g}: {w0 + w1 * x_new:.2f} litres")`, input: TEA_IN,
    tests: [['tea data: w0 = 1.19, w1 = 1.45', /w0 = 1\.19\s+w1 = 1\.45/], ['tea data: order 5.55 litres', /Order for x = 3: 5\.55 litres/], ['exact line: w0 = 1.00, w1 = 2.00', /w0 = 1\.00\s+w1 = 2\.00/, TEA_IN2], ['exact line: 11.00 litres for x = 5', /Order for x = 5: 11\.00 litres/, TEA_IN2]],
    hint: 'for epoch in range(epochs): for x, t in zip(X, T): o = w0 + w1 * x; err = t - o; w0 = w0 + eta * err; w1 = w1 + eta * err * x',
    sol: `n = int(input())
X, T = [], []
for _ in range(n):
    x, t = input().split()
    X.append(float(x))
    T.append(float(t))
eta = float(input())
epochs = int(input())
x_new = float(input())

w0, w1 = 0.0, 0.0
for epoch in range(epochs):
    for x, t in zip(X, T):
        o = w0 + w1 * x
        err = t - o
        w0 = w0 + eta * err
        w1 = w1 + eta * err * x

E = 0.5 * sum((t - (w0 + w1 * x)) ** 2 for x, t in zip(X, T))
print(f"w0 = {w0:.2f}  w1 = {w1:.2f}  E = {E:.4f}")
print(f"Order for x = {x_new:g}: {w0 + w1 * x_new:.2f} litres")`,
    tg: { story: 'Selvi-ku oru chinna program venum: evlo naal irukku nu type panni, appuram ovvoru naalukkum office groups x, use aana litres t, appuram η, epochs, naalaiya x. Program (0, 0)-la irundhu incremental delta rule-aal w0, w1 kathukittu evlo milk order pannanum nu sollanum.',
      task: 'Input-a adhe order-la padichu, train panni, <code>w0 = … w1 = … E = …</code> (2, 2, 4 decimals), <code>Order for x = 3: 5.55 litres</code> (2 decimals; x-a <code>:g</code>-oda) print pannunga. Rendaavadhu check: exact line t = 1 + 2x-la 4 naal → w0 = 1.00, w1 = 2.00, x = 5-ku 11.00 litres.',
      plan: 'Input reading already irukku → TODO idathula rendu loops (epochs, days) → ulla o, err, w0, w1 update. Fixed η-la tea data-la weights best (1.17, 1.5) pakkathula sutthum; exact line data-la sariyaa (1, 2)-ku pogum.',
      hint: 'for epoch in range(epochs): for x, t in zip(X, T): o = w0 + w1 * x; err = t - o; w0 = w0 + eta * err; w1 = w1 + eta * err * x' } },

  { label: 'Project', title: 'ADALINE trainer: batch and incremental, for the bipolar AND gate', story: 'Put the whole topic together into one small ADALINE library, the kind of thing Widrow and Hoff built in 1960: train a linear unit with the delta rule in either mode, track the squared error every epoch, and use the threshold only to classify. Test it on the classic exam problem: bipolar AND with all weights 0.1 and η = 0.1.',
    task: 'Complete <code>net(w, x)</code>, <code>sq_error(w, X, T)</code> (½ Σ (t − net)²), <code>train_adaline(X, T, w, eta, epochs, mode)</code> which returns <code>(weights, history)</code> with history = E after every epoch and mode <code>"incremental"</code> or <code>"batch"</code>, and <code>classify(w, x)</code> (1 if net ≥ 0, else −1). The program prints the weights after epoch 1 (−0.1341, 0.2401, 0.2167), after 50 epochs, and the class of each input.',
    starter: `def net(w, x):
    return 0

def sq_error(w, X, T):
    return 0

def train_adaline(X, T, w, eta, epochs, mode="incremental"):
    w = list(w)
    history = []
    # for each epoch: update w (incremental: after each row; batch: once with the summed change)
    #                 then history.append(sq_error(w, X, T))
    return w, history

def classify(w, x):
    return 1

${AND_X}
w, hist = train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 1)
print("after epoch 1:", [round(v, 4) for v in w])
w, hist = train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 50)
print("after 50 epochs:", [round(v, 4) for v in w])
for x, t in zip(X, T):
    print(x[1:], "target", t, "ADALINE says", classify(w, x))`, input: '',
    tests: [['net and sq_error: E(0.1, 0.1, 0.1) = 1.86', '(lambda r: isinstance(r, (int, float)) and abs(r - 1.86) < 1e-9)(sq_error([0.1, 0.1, 0.1], X, T))'], ['incremental, 1 epoch → (−0.1341, 0.2401, 0.2167)', CL('train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 1)[0]', [-0.13414, 0.24013, 0.21674], 1e-4)], ['batch, 1 epoch → (−0.14, 0.26, 0.26)', CL('train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 1, "batch")[0]', [-0.14, 0.26, 0.26], 1e-6)], ['batch history falls: 0.9896, 0.6763, …', '(lambda r: isinstance(r, tuple) and len(r[1]) == 3 and abs(r[1][0] - 0.9896) < 1e-4 and r[1][0] > r[1][1] > r[1][2])(train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 3, "batch"))'], ['after 50 epochs every AND case is classified right', '(lambda w: all(classify(w, x) == t for x, t in zip(X, T)))(train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 50)[0]) and classify([0.0, -1.0, 0.0], [1, 1, 1]) == -1'], ['prints the epoch-1 weights', /after epoch 1: \[-0\.1341, 0\.2401, 0\.2167\]/]],
    hint: 'net: sum of wi * xi. train_adaline: if mode == "batch": change = [0.0] * len(w), add eta * err * xi for every row, then w = w + change; else update w inside the row loop. After each epoch append sq_error. classify: 1 if net(w, x) >= 0 else -1.',
    sol: `def net(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

def sq_error(w, X, T):
    return 0.5 * sum((t - net(w, x)) ** 2 for x, t in zip(X, T))

def train_adaline(X, T, w, eta, epochs, mode="incremental"):
    w = list(w)
    history = []
    for _ in range(epochs):
        if mode == "batch":
            change = [0.0] * len(w)
            for x, t in zip(X, T):
                err = t - net(w, x)
                change = [c + eta * err * xi for c, xi in zip(change, x)]
            w = [wi + c for wi, c in zip(w, change)]
        else:
            for x, t in zip(X, T):
                err = t - net(w, x)
                w = [wi + eta * err * xi for wi, xi in zip(w, x)]
        history.append(sq_error(w, X, T))
    return w, history

def classify(w, x):
    return 1 if net(w, x) >= 0 else -1

${AND_X}
w, hist = train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 1)
print("after epoch 1:", [round(v, 4) for v in w])
w, hist = train_adaline(X, T, [0.1, 0.1, 0.1], 0.1, 50)
print("after 50 epochs:", [round(v, 4) for v in w])
for x, t in zip(X, T):
    print(x[1:], "target", t, "ADALINE says", classify(w, x))`,
    tg: { story: 'Mottha topic-ayum oru chinna ADALINE library-aa serunga, Widrow, Hoff 1960-la katna maadhiri: rendu mode-la edhaavadhu onnula delta rule-aal linear unit-a train pannunga, ovvoru epoch-um squared error-a track pannunga, classify panna mattum threshold. Classic exam problem-la test pannunga: ella weights 0.1, η = 0.1-oda bipolar AND.',
      task: '<code>net(w, x)</code>, <code>sq_error(w, X, T)</code> (½ Σ (t − net)²), <code>(weights, history)</code> return pannura <code>train_adaline(X, T, w, eta, epochs, mode)</code> (history = ovvoru epoch-kkum appuram E, mode <code>"incremental"</code> illa <code>"batch"</code>), <code>classify(w, x)</code> (net ≥ 0-na 1, illa-na −1) — naalaiyum complete pannunga. Program epoch 1-ku appuram weights (−0.1341, 0.2401, 0.2167), 50 epochs-ku appuram weights, ovvoru input class print pannum.',
      plan: '(1) net = dot product. (2) sq_error = 0.5 × sum (t − net)². (3) train_adaline: epochs loop; batch-na change list-la sum panni loop-ku appuram add; incremental-na row loop-kulla update; ovvoru epoch mudivula history.append. (4) classify = threshold.',
      hint: 'net: wi * xi sum. train_adaline: mode == "batch"-na change = [0.0] * len(w), ovvoru row-kkum eta * err * xi add, appuram w = w + change; illa-na row loop-kulla w update. Ovvoru epoch-kkum appuram sq_error append. classify: net(w, x) >= 0-na 1 illa-na -1.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Both weights always come out equal',
    story: 'Selvi\'s program learns her milk order from her 3 days of records (office groups x = 0, 1, 2; litres t = 1, 3, 4) with the incremental delta rule: η = 0.1, 200 epochs, starting from (0, 0). It should print <code>w0 = 1.19 w1 = 1.45</code> and an order of <b>5.55 litres</b> for 3 groups. Run the code: both weights are 1.34 and the order is 5.37 litres. The days have different numbers of groups, yet w0 and w1 stay exactly equal after every update.',
    task: 'Make <code>train_incremental(w, X, T, eta, epochs)</code> correct: it trains a linear unit with the incremental delta rule (one update after every row) and returns the final weights. Change only the line that is wrong.',
    starter: `def train_incremental(w, X, T, eta, epochs):
    w = list(w)
    for epoch in range(epochs):
        for x, t in zip(X, T):
            o = sum(wi * xi for wi, xi in zip(w, x))
            for i in range(len(w)):
                w[i] += eta * (t - o)
    return w

X = [[1, 0], [1, 1], [1, 2]]     # [bias input 1, groups booked]
T = [1, 3, 4]                    # litres of milk used
w = train_incremental([0, 0], X, T, 0.1, 200)
print("w0 =", round(w[0], 2), "w1 =", round(w[1], 2))
print("Order for x = 3:", round(w[0] + 3 * w[1], 2), "litres")`, input: '',
    tests: [['Selvi\'s data, 200 epochs → w0 = 1.1887, w1 = 1.4528', CL('train_incremental([0, 0], [[1, 0], [1, 1], [1, 2]], [1, 3, 4], 0.1, 200)', [1.188679, 1.45283], 1e-5)],
      ['other data: the exact line t = 1 + 2x, η = 0.05, 500 epochs → (1, 2)', CL('train_incremental([0, 0], [[1, 1], [1, 2], [1, 3], [1, 4]], [3, 5, 7, 9], 0.05, 500)', [1, 2], 1e-4)],
      ['an input of 0 leaves its weight alone: (0.5, 0.8) → (0.55, 0.8)', CL('train_incremental([0.5, 0.8], [[1, 0]], [1], 0.1, 1)', [0.55, 0.8], 1e-9)],
      ['other data, 1 epoch: (0, 0) → (0, 1)', CL('train_incremental([0, 0], [[1, 1], [1, -1]], [1, -1], 0.5, 1)', [0, 1], 1e-9)]],
    hint: 'Do day 1 by hand: x = [1, 0], so x1 = 0 groups. Should w1 change at all? Each weight moves in proportion to its own input: w[i] += eta * (t - o) * x[i].',
    sol: `def train_incremental(w, X, T, eta, epochs):
    w = list(w)
    for epoch in range(epochs):
        for x, t in zip(X, T):
            o = sum(wi * xi for wi, xi in zip(w, x))
            for i in range(len(w)):
                w[i] += eta * (t - o) * x[i]     # times its own input
    return w

X = [[1, 0], [1, 1], [1, 2]]     # [bias input 1, groups booked]
T = [1, 3, 4]                    # litres of milk used
w = train_incremental([0, 0], X, T, 0.1, 200)
print("w0 =", round(w[0], 2), "w1 =", round(w[1], 2))
print("Order for x = 3:", round(w[0] + 3 * w[1], 2), "litres")`,
    why: 'The update added η(t − o) to <b>every</b> weight and left out the factor x<sub>i</sub>. So both weights always moved by the same amount and stayed equal, and the model could not learn the base amount (w0) and the litres per group (w1) separately. The delta rule is gradient descent on E = ½Σ(t − o)², and ∂E/∂w<sub>i</sub> = −(t − o)x<sub>i</sub>: each weight changes in proportion to its own input. An input of 0 (a day with no groups) leaves w1 alone, and a big input moves its weight more. <b>Rule:</b> Δw<sub>i</sub> = η(t − o)x<sub>i</sub>: the error says how much to change, the input says which weight is responsible.',
    tg: { story: 'Selvi-oda program avanga 3 naal records-la irundhu (office groups x = 0, 1, 2; litres t = 1, 3, 4) incremental delta rule-aal milk order kathukkudhu: η = 0.1, 200 epochs, (0, 0)-la start. Adhu <code>w0 = 1.19 w1 = 1.45</code>, 3 groups-ku <b>5.55 litres</b> order print pannanum. Code-a run pannunga: rendu weights-um 1.34, order 5.37 litres. Ovvoru naalum groups ennikkai vera, aana ovvoru update-kkum appuram-um w0, w1 sariyaa same-aa irukku.',
      task: '<code>train_incremental(w, X, T, eta, epochs)</code>-a sariyaakkunga: incremental delta rule-aal (ovvoru row-kkum appuram oru update) linear unit-a train panni kadaisi weights return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → w0, w1 yen eppovum same nu yosinga → day 1 (x = [1, 0]) update-a kaila pannunga → x1 = 0-na w1 maaranumaa nu paarunga.',
      hint: 'Day 1-a kaila pannunga: x = [1, 0], so x1 = 0 groups. w1 maaranumaa? Ovvoru weight-um adhoda sondha input-ku proportional-aa nagarum: w[i] += eta * (t - o) * x[i].',
      why: 'Update ovvoru weight-kkum η(t − o) serthuchu, x<sub>i</sub> factor-a vittuduchu. So rendu weights-um eppovum same alavu nagarndhu same-aa irundhuchu; base amount (w0)-um group-ku litres (w1)-um thani thaniyaa kathukka mudiyala. Delta rule E = ½Σ(t − o)² mela gradient descent, ∂E/∂w<sub>i</sub> = −(t − o)x<sub>i</sub>: ovvoru weight-um adhoda sondha input-ku proportional-aa maarum. Input 0 (groups illaadha naal) w1-a thodaadhu, periya input adhoda weight-a adhigam nagarthum. <b>Rule:</b> Δw<sub>i</sub> = η(t − o)x<sub>i</sub>: evlo maathanum nu error sollum, endha weight responsible nu input sollum.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\(\s*o\s*-\s*t\s*\)/, en: 'The error is <b>t − o</b> (target minus output). With <code>(o - t)</code> and a plus sign the weights move <b>uphill</b> and E grows. Use <code>w + eta * (t - o) * x</code>.', tg: 'Error <b>t − o</b> (target − output). <code>(o - t)</code>-um plus sign-um serndhaa weights <b>mela</b> nagarum, E yerum. <code>w + eta * (t - o) * x</code> use pannunga.' },
  { code: /\bo\s*=\s*1(\.0)?\s+if\b/, en: 'You threshold the output before the update. That is the <b>perceptron</b> rule. The delta rule (ADALINE) learns from the <b>linear</b> output <code>o = sum(wi * xi ...)</code>; apply the threshold only in <code>classify</code>.', tg: 'Update-ku munnaadi output-a threshold pannureenga. Adhu <b>perceptron</b> rule. Delta rule (ADALINE) <b>linear</b> output <code>o = sum(wi * xi ...)</code>-la irundhu kathukkum; threshold <code>classify</code>-la mattum.' },
  { code: /\*\*\s*2/, no: /0\.5|\/\s*2/, en: 'E = <b>½</b> Σ (t − o)². Without the 0.5 your E is twice the expected value (26 instead of 13 at w = 0).', tg: 'E = <b>½</b> Σ (t − o)². 0.5 illaama unga E ethirpaartha value-a vida rendu madangu (w = 0-la 13-ku badhila 26).' },
  { code: /def\s+batch_epoch[\s\S]*\bw\s*=\s*\[\s*wi\s*\+/, en: 'Batch mode must not change <code>w</code> inside the row loop. Add every η(t − o)xᵢ into a separate <code>change</code> list using the <b>old</b> w, and update w once after the loop.', tg: 'Batch mode-la row loop-kulla <code>w</code>-a maathakoodaadhu. <b>Pazhaya</b> w vechu ovvoru η(t − o)xᵢ-ayum thani <code>change</code> list-la add panni, loop-ku appuram oru thadava w update pannunga.' },
  { code: /delta\s*=\s*\(\s*t\s*-\s*o\s*\)\s*(\n|$)/, no: /o\s*\*\s*\(\s*1\s*-\s*o\s*\)/, en: 'For a sigmoid unit δ = (t − o)·<b>o(1 − o)</b>. Without the slope factor it is not the gradient, and δ is about 5 times too big here (0.2689 instead of 0.0529).', tg: 'Sigmoid unit-ku δ = (t − o)·<b>o(1 − o)</b>. Slope factor illaama adhu gradient illa; inga δ kittatthatta 5 madangu periyadhu (0.0529-ku badhila 0.2689).' },
  { err: /OverflowError|math range error/, en: '<b>OverflowError</b>: the numbers exploded. Either η is too large (the weights diverge: lower η, e.g. 0.01) or the sign of the update is wrong.', tg: '<b>OverflowError</b>: numbers vedichuduchu. η romba periyadhu (weights diverge: η-va korainga, e.g. 0.01), illa update sign thappu.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'State the delta rule.', co: 'CO4', k: 'K1',
      a: 'For a linear unit o = Σ wᵢxᵢ trained to minimise E = ½ Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>)², each weight is changed by Δwᵢ = η Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>)x<sub>id</sub> (batch), or Δwᵢ = η(t − o)xᵢ after each example (incremental). η is the learning rate.',
      tg: { q: 'Delta rule-a sollunga.', a: 'Linear unit, E = ½Σ(t − o)², Δwᵢ = η(t − o)xᵢ — moonaiyum ezhudhunga; batch version-la Σ irukkum nu mention pannunga.' } },
    { q: 'Why is the delta rule also called the LMS or Widrow–Hoff rule?', co: 'CO4', k: 'K1',
      a: 'It was proposed by <b>Widrow and Hoff</b> (1960) for ADALINE, and it performs gradient descent on the mean squared error, so it finds the <b>Least Mean Square</b> (LMS) weights.',
      tg: { q: 'Delta rule-ku yen LMS / Widrow–Hoff rule nu peru?', a: 'Widrow, Hoff 1960 ADALINE-ku kudutha rule; mean squared error-a minimise pannum, adhanaala Least Mean Square.' } },
    { q: 'Give two limitations of the perceptron learning rule.', co: 'CO4', k: 'K2',
      a: '(1) It converges only if the training data is <b>linearly separable</b>; otherwise the weights keep changing for ever. (2) It uses the thresholded (step) output, whose derivative is 0 almost everywhere, so it is <b>not gradient descent</b> on any smooth error and cannot measure how wrong an output is.',
      tg: { q: 'Perceptron learning rule-oda rendu limitations sollunga.', a: 'Separable data-la mattum converge; step output-ku gradient illa. Rendaiyum oru line-la ezhudhunga.' } },
    { q: 'Write the error function minimised by the delta rule. Why is the factor ½ used?', co: 'CO4', k: 'K1',
      a: 'E(w) = ½ Σ<sub>d∈D</sub> (t<sub>d</sub> − o<sub>d</sub>)², summed over the training examples. The ½ cancels the 2 that comes from differentiating the square, so ∂E/∂wᵢ = −Σ(t<sub>d</sub> − o<sub>d</sub>)x<sub>id</sub>; it does not change where the minimum is.',
      tg: { q: 'Delta rule minimise pannura error function ezhudhunga. ½ yen?', a: 'E = ½Σ(t − o)²; derivative-la vara 2-a ½ cancel pannum; minimum idam maaraadhu.' } },
    { q: 'Distinguish batch and stochastic (incremental) gradient descent.', co: 'CO4', k: 'K2',
      a: '<b>Batch:</b> computes the error of all examples with the same weights, sums the gradient, and updates once per epoch; follows the true gradient. <b>Stochastic:</b> updates the weights after every example using that example\'s error; noisy but cheaper per update, suited to large or streaming data; with fixed η it hovers near the minimum.',
      tg: { q: 'Batch, stochastic gradient descent vithyaasam sollunga.', a: 'Batch = epoch-ku oru update, true gradient; stochastic = example-ku oru update, noisy, periya data-ku nalladhu.' } },
    { q: 'What is ADALINE?', co: 'CO4', k: 'K1',
      a: 'ADAptive LINear Element (Widrow and Hoff, 1960): a single neuron with bias whose weights are trained on its <b>linear</b> output net = Σ wᵢxᵢ using the delta (LMS) rule; a bipolar threshold is applied only to produce the class output.',
      tg: { q: 'ADALINE na enna?', a: 'Linear output-la LMS rule-aal train aagura oru neuron; class-ku mattum threshold. Widrow–Hoff 1960.' } },
    { q: 'What is MADALINE?', co: 'CO4', k: 'K1',
      a: 'Many ADALINEs: a layer of ADALINE units whose bipolar outputs are combined by a fixed logic unit (AND, OR or majority vote). Trained by the MRI/MRII (minimal disturbance) algorithm; it can realise non-linearly separable functions such as XOR.',
      tg: { q: 'MADALINE na enna?', a: 'Pala ADALINEs + fixed logic unit (AND/OR/majority); MRI/MRII training; XOR solve pannum.' } },
    { q: 'What is the learning rate? What happens if it is too small or too large?', co: 'CO4', k: 'K2',
      a: 'η is the step size of each weight update. <b>Too small:</b> training is very slow. <b>Too large:</b> the weights overshoot the minimum and oscillate; beyond a limit (η > 2/λ<sub>max</sub> for batch) the error grows without bound (divergence).',
      tg: { q: 'Learning rate na enna? Romba chinnadhu / periyadhu-na enna aagum?', a: 'Step size; chinnadhu = slow; periyadhu = oscillation, 2/λmax-ku mela diverge.' } },
    { q: 'A linear unit has w0 = 0.5, w1 = 1, bias input 1, x = 2, t = 4, η = 0.1. Find the new weights after one delta-rule update.', co: 'CO4', k: 'K3',
      a: 'o = 0.5 + 1 × 2 = 2.5; t − o = 1.5. Δw0 = 0.1 × 1.5 × 1 = 0.15, Δw1 = 0.1 × 1.5 × 2 = 0.3. New weights: <b>w0 = 0.65, w1 = 1.3</b>.',
      tg: { q: 'w0 = 0.5, w1 = 1, x = 2, t = 4, η = 0.1: oru update-ku appuram pudhu weights?', a: 'o = 2.5, error 1.5, Δw = (0.15, 0.3), w = (0.65, 1.3). Steps-a varisaiyaa ezhudhunga.' } },
    { q: 'Why does the error surface of a linear unit have a single global minimum?', co: 'CO4', k: 'K2',
      a: 'Because o is linear in w, E(w) = ½Σ(t − w·x)² is a <b>quadratic</b> function of w with a positive semi-definite curvature matrix H = Σ x xᵀ. Its graph is a bowl (paraboloid) with one minimum (a flat valley only if inputs are linearly dependent), so gradient descent with a small η reaches it from any start.',
      tg: { q: 'Linear unit error surface-ku yen ore global minimum?', a: 'E, w-la quadratic, H = Σxxᵀ positive (semi-)definite → bowl → ore minimum.' } },
    { q: 'Write the generalised delta rule for a sigmoid unit.', co: 'CO4', k: 'K1',
      a: 'For o = σ(net), net = Σ wᵢxᵢ: Δwᵢ = η δ xᵢ with <b>δ = (t − o) o (1 − o)</b>. The factor o(1 − o) is the derivative of the sigmoid.',
      tg: { q: 'Sigmoid unit-ku generalised delta rule ezhudhunga.', a: 'δ = (t − o)o(1 − o), Δwᵢ = ηδxᵢ; o(1 − o) = sigmoid derivative nu sollunga.' } },
    { q: 'Express the derivative of the sigmoid function in terms of its output.', co: 'CO4', k: 'K2',
      a: 'σ(z) = 1/(1 + e<sup>−z</sup>) ⇒ σ\'(z) = e<sup>−z</sup>/(1 + e<sup>−z</sup>)² = σ(z)(1 − σ(z)) = <b>o(1 − o)</b>. Maximum 0.25 at z = 0.',
      tg: { q: 'Sigmoid derivative-a adhoda output-la ezhudhunga.', a: 'σ\' = σ(1 − σ) = o(1 − o), z = 0-la max 0.25.' } },
    { q: 'Give two differences between the perceptron rule and the delta rule.', co: 'CO4', k: 'K2',
      a: '(1) Perceptron rule uses the <b>thresholded</b> output (±1) in t − o; the delta rule uses the <b>linear</b> output w·x. (2) Perceptron converges in finite steps only for linearly separable data; the delta rule converges asymptotically to the minimum-squared-error weights even for non-separable data (small η).',
      tg: { q: 'Perceptron rule, delta rule-ku rendu vithyaasam.', a: 'Threshold vs linear output; separable mattum vs eppovum least-squares-ku converge.' } },
    { q: 'What is an epoch?', co: 'CO4', k: 'K1',
      a: 'One complete pass of the learning algorithm over all the training examples. Batch gradient descent makes 1 update per epoch; incremental makes one update per example (n per epoch).',
      tg: { q: 'Epoch na enna?', a: 'Ella training examples mela oru full pass; batch-la 1 update, incremental-la n updates.' } },
    { q: 'Does the delta rule converge when the training data is not linearly separable? Justify.', co: 'CO4', k: 'K2',
      a: 'Yes (for a sufficiently small η). It minimises the smooth bowl-shaped E(w), which always has a minimum; the weights approach the least-squares solution even though some examples stay misclassified. (Incremental updates with fixed η hover close to it; a decreasing η makes them converge.)',
      tg: { q: 'Data linearly separable illa-na delta rule converge aagumaa? Justify.', a: 'Aamaa, chinna η-ku; E bowl-ku eppovum minimum irukku; least-squares weights-ku pogum.' } },
    { q: 'What is meant by saturation of a sigmoid unit?', co: 'CO4', k: 'K2',
      a: 'When |net| is large, o is close to 0 or 1 and the slope o(1 − o) is almost 0, so δ = (t − o)o(1 − o) is tiny even for a large error: the unit almost stops learning. E.g. o = 0.98, t = 0: δ = −0.0192.',
      tg: { q: 'Sigmoid unit saturation na enna?', a: '|net| periyadhu → o ≈ 0/1 → o(1 − o) ≈ 0 → δ chinnadhu → learning nikkum. Example kudunga.' } },
    { q: 'Write ∂E/∂wᵢ for a linear unit with E = ½Σ(t<sub>d</sub> − o<sub>d</sub>)².', co: 'CO4', k: 'K2',
      a: '∂E/∂wᵢ = ½ Σ 2(t<sub>d</sub> − o<sub>d</sub>)·∂(t<sub>d</sub> − o<sub>d</sub>)/∂wᵢ = <b>−Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>) x<sub>id</sub></b>, since ∂o<sub>d</sub>/∂wᵢ = x<sub>id</sub>.',
      tg: { q: 'Linear unit-ku ∂E/∂wᵢ ezhudhunga.', a: 'Chain rule: −Σ(t − o)xᵢ; ∂o/∂wᵢ = xᵢ nu kaattunga.' } },
    { q: 'A sigmoid unit gives o = 0.6 for target t = 1. Find δ.', co: 'CO4', k: 'K3',
      a: 'δ = (t − o) o (1 − o) = 0.4 × 0.6 × 0.4 = <b>0.096</b>.',
      tg: { q: 'o = 0.6, t = 1-ku δ kandupidinga.', a: '0.4 × 0.6 × 0.4 = 0.096.' } },
    { q: 'State the condition on η for batch gradient descent on a linear unit to converge.', co: 'CO4', k: 'K2',
      a: '0 &lt; η &lt; 2/λ<sub>max</sub>, where λ<sub>max</sub> is the largest eigenvalue of H = Σ<sub>d</sub> x<sub>d</sub>x<sub>d</sub>ᵀ (the curvature of E). For η &lt; 1/λ<sub>max</sub> there is no overshoot. Example: λ<sub>max</sub> = 7.162 ⇒ η &lt; 0.2792.',
      tg: { q: 'Batch gradient descent converge aaga η-ku condition?', a: '0 < η < 2/λmax; 1/λmax-ku keezha overshoot illa; 7.162 → 0.2792 example.' } },
    { q: 'How does the Hebb rule differ from the delta rule?', co: 'CO4', k: 'K2',
      a: 'Hebb: Δwᵢ = η xᵢ y (input × output), uses <b>no error</b> and needs no target (unsupervised); weights can grow without bound. Delta: Δwᵢ = η(t − o)xᵢ, <b>error-driven</b>, needs a target, minimises squared error and stops changing when outputs match targets.',
      tg: { q: 'Hebb rule delta rule-la irundhu epdi vithyaasam?', a: 'Hebb = input × output, error / target illa; delta = error-driven, target venum, E minimise.' } },
  ],
  partB: [
    { q: 'Derive the delta (gradient descent) training rule for a linear unit. Write the batch gradient-descent algorithm and its stochastic version, and explain the role of the learning rate.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> Linear unit o = Σ wᵢxᵢ (x₀ = 1 for the bias); training error E(w) = ½ Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>)²; gradient descent Δwᵢ = −η ∂E/∂wᵢ.</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> ∂E/∂wᵢ = ½ Σ 2(t<sub>d</sub> − o<sub>d</sub>) ∂(t<sub>d</sub> − o<sub>d</sub>)/∂wᵢ = Σ(t<sub>d</sub> − o<sub>d</sub>)(−x<sub>id</sub>) ⇒ Δwᵢ = η Σ<sub>d</sub>(t<sub>d</sub> − o<sub>d</sub>)x<sub>id</sub>.</li>
        <li><b>Batch algorithm</b> <span class="mk">3 marks</span> Initialise w small; repeat: Δwᵢ ← 0; for each (x, t): o = w·x, Δwᵢ ← Δwᵢ + η(t − o)xᵢ; then wᵢ ← wᵢ + Δwᵢ; until E is small.</li>
        <li><b>Stochastic version</b> <span class="mk">2 marks</span> For each (x, t): o = w·x; wᵢ ← wᵢ + η(t − o)xᵢ immediately (Widrow–Hoff / LMS rule).</li>
        <li><b>Learning rate</b> <span class="mk">2 marks</span> E is a bowl with one minimum; small η is slow, η &lt; 2/λ<sub>max</sub> converges, larger η diverges.</li></ol>`,
      tg: { q: 'Linear unit-ku delta rule derive panni, batch, stochastic algorithms ezhudhi, learning rate role explain pannunga.', a: 'Plan: o, E, Δw = −η∂E/∂w → chain rule derivation → batch pseudocode → stochastic pseudocode → η zones.' } },
    { q: 'A linear unit o = w₀ + w₁x is trained on (x, t) = (0, 1), (1, 3), (2, 4) by the incremental delta rule with η = 0.1, starting from w₀ = w₁ = 0. Show every update for two epochs and compute E after each epoch.', marks: 15, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Formulae</b> <span class="mk">2 marks</span> o = w₀ + w₁x; Δw₀ = η(t − o); Δw₁ = η(t − o)x; E = ½Σ(t − o)².</li>
        <li><b>Epoch 1</b> <span class="mk">5 marks</span> (x = 0): o = 0, err 1 → w = (0.1, 0). (x = 1): o = 0.1, err 2.9 → Δ = (0.29, 0.29), w = (0.39, 0.29). (x = 2): o = 0.97, err 3.03 → Δ = (0.303, 0.606), w = (0.693, 0.896).</li>
        <li><b>E after epoch 1</b> <span class="mk">2 marks</span> outputs 0.693, 1.589, 2.485; E = ½(0.307² + 1.411² + 1.515²) = 2.1902.</li>
        <li><b>Epoch 2</b> <span class="mk">4 marks</span> (x = 0): o = 0.693, err 0.307 → w = (0.7237, 0.896). (x = 1): o = 1.6197, err 1.3803 → w = (0.86173, 1.03403). (x = 2): o = 2.92979, err 1.07021 → w = (0.968751, 1.248072).</li>
        <li><b>E after epoch 2 and comment</b> <span class="mk">2 marks</span> E = 0.4503 (from 13 at the start); weights approach the least-squares w* = (1.1667, 1.5), E<sub>min</sub> = 0.0833.</li></ol>`,
      tg: { q: 'Tea-stall data-la η = 0.1, w = (0, 0)-la irundhu incremental delta rule-oda rendu epochs ovvoru update-um, ovvoru epoch-kkum appuram E-um kaattunga.', a: 'Plan: formulae → 3 rows table (epoch 1) → E = 2.1902 → 3 rows (epoch 2) → E = 0.4503 → w* comment.' } },
    { q: 'Train an ADALINE for the AND function with bipolar inputs and targets. Initial weights w₁ = w₂ = b = 0.1, η = 0.1. Show the calculations for one epoch and the total squared error of the epoch.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Data and rule</b> <span class="mk">2 marks</span> (x₁, x₂, t): (1, 1, 1), (1, −1, −1), (−1, 1, −1), (−1, −1, −1). net = b + w₁x₁ + w₂x₂; Δw = η(t − net)x, Δb = η(t − net).</li>
        <li><b>Pattern 1</b> <span class="mk">2 marks</span> net = 0.3, t − net = 0.7 → b = w₁ = w₂ = 0.17; error² = 0.49.</li>
        <li><b>Pattern 2</b> <span class="mk">2 marks</span> net = 0.17 + 0.17 − 0.17 = 0.17, err = −1.17 → b = 0.053, w₁ = 0.053, w₂ = 0.287; error² = 1.3689.</li>
        <li><b>Pattern 3</b> <span class="mk">2 marks</span> net = 0.053 − 0.053 + 0.287 = 0.287, err = −1.287 → b = −0.0757, w₁ = 0.1817, w₂ = 0.1583; error² = 1.6564.</li>
        <li><b>Pattern 4</b> <span class="mk">2 marks</span> net = −0.0757 − 0.1817 − 0.1583 = −0.4157, err = −0.5843 → b = −0.1341, w₁ = 0.2401, w₂ = 0.2167; error² = 0.3414.</li>
        <li><b>Total and comment</b> <span class="mk">3 marks</span> Σ error² = 0.49 + 1.3689 + 1.6564 + 0.3414 = 3.8567 (2.4074 in epoch 2). Training continues until the error stops falling; it tends to b = −0.5, w₁ = w₂ = 0.5, which classifies all four patterns correctly with the sign threshold.</li></ol>`,
      tg: { q: 'Bipolar AND-ku ADALINE train pannunga: w₁ = w₂ = b = 0.1, η = 0.1; oru epoch calculations, total squared error.', a: 'Plan: data + rule → 4 patterns (net, error, pudhu weights, error²) → total 3.8567 → final (−0.5, 0.5, 0.5) comment.' } },
    { q: 'Derive the generalised delta rule for a single sigmoid unit. For x = (1, 2) (bias first), w = (0, 0.5), t = 1, η = 0.5 compute one update. Explain saturation.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Model</b> <span class="mk">1 mark</span> net = Σ wᵢxᵢ, o = σ(net) = 1/(1 + e<sup>−net</sup>), E = ½(t − o)².</li>
        <li><b>Sigmoid derivative</b> <span class="mk">2 marks</span> σ'(net) = σ(1 − σ) = o(1 − o).</li>
        <li><b>Chain rule</b> <span class="mk">3 marks</span> ∂E/∂wᵢ = (∂E/∂o)(∂o/∂net)(∂net/∂wᵢ) = −(t − o)·o(1 − o)·xᵢ ⇒ Δwᵢ = η δ xᵢ, δ = (t − o)o(1 − o).</li>
        <li><b>Numerical</b> <span class="mk">5 marks</span> net = 1; o = 0.7311; δ = 0.2689 × 0.7311 × 0.2689 = 0.0529; Δw₀ = 0.0264, Δw₁ = 0.0529; w = (0.0264, 0.5529); new o = 0.7562 (E 0.0362 → 0.0297).</li>
        <li><b>Saturation</b> <span class="mk">2 marks</span> o(1 − o) ≤ 0.25 and → 0 as |net| grows; e.g. o = 0.98, t = 0 gives δ = −0.0192 despite error −0.98. Hence small initial weights; backprop uses the same δ (Unit V).</li></ol>`,
      tg: { q: 'Sigmoid unit-ku generalised delta rule derive panni, x = (1, 2), w = (0, 0.5), t = 1, η = 0.5-ku oru update, saturation explain.', a: 'Plan: model → σ\' = o(1 − o) → 3-link chain rule → numbers (0.7311, 0.0529, (0.0264, 0.5529)) → saturation example.' } },
    { q: 'Compare the perceptron rule, the delta rule and the Hebb rule (update, target, activation, convergence). Also distinguish ADALINE and MADALINE.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Perceptron rule</b> <span class="mk">3 marks</span> Δwᵢ = η(t − o)xᵢ with o = sign(w·x); supervised; updates only on errors; converges in finite steps iff linearly separable (perceptron convergence theorem), else oscillates.</li>
        <li><b>Delta rule</b> <span class="mk">3 marks</span> Same form but o = w·x (linear; sigmoid in the generalised rule); gradient descent on E = ½Σ(t − o)²; updates on every example; converges to least-squares weights for small η even if non-separable.</li>
        <li><b>Hebb rule</b> <span class="mk">2 marks</span> Δwᵢ = η xᵢ y; no error term; unsupervised (supervised Hebb puts y = t); no convergence guarantee, weights may grow without bound.</li>
        <li><b>Comparison table</b> <span class="mk">2 marks</span> rows: update, output used, target needed, what is minimised, convergence.</li>
        <li><b>ADALINE vs MADALINE</b> <span class="mk">3 marks</span> ADALINE: one linear unit + LMS, threshold only for output, linearly separable problems. MADALINE: several ADALINEs + fixed AND/OR/majority unit, trained by MRI/MRII, can solve XOR.</li></ol>`,
      tg: { q: 'Perceptron, delta, Hebb rules compare pannunga; ADALINE, MADALINE vithyaasam.', a: 'Plan: moonu rules ovvonnum (formula, target, convergence) → table → ADALINE vs MADALINE (XOR).' } },
    { q: 'Explain the error surface of a linear unit. For a single weight with E = ½a(w − w*)², show how the learning rate decides whether gradient descent is slow, smooth, oscillating or divergent. Apply to the tea-stall data where H = [[3, 3], [3, 5]].', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Error surface</b> <span class="mk">3 marks</span> E(w) quadratic in w ⇒ paraboloid bowl; contours are ellipses; single global minimum; e.g. E = 1.5w₀² + 3w₀w₁ + 2.5w₁² − 8w₀ − 11w₁ + 13, minimum w* = (7/6, 1.5), E<sub>min</sub> = 1/12.</li>
        <li><b>One-weight analysis</b> <span class="mk">4 marks</span> w ← w − ηa(w − w*) ⇒ (w − w*) ← (1 − ηa)(w − w*). Converges iff |1 − ηa| &lt; 1 ⇔ 0 &lt; η &lt; 2/a.</li>
        <li><b>Zones</b> <span class="mk">3 marks</span> very small η: slow; η &lt; 1/a: smooth; 1/a &lt; η &lt; 2/a: oscillating but converging; η &gt; 2/a: divergent.</li>
        <li><b>Application</b> <span class="mk">3 marks</span> eigenvalues of H: 4 ± √10 = 7.162, 0.838 ⇒ smooth for η &lt; 0.1396, divergent for η &gt; 0.2792; e.g. η = 0.3 gives E = 3304.5 after 20 epochs, η = 0.1 gives 0.0834.</li></ol>`,
      tg: { q: 'Linear unit error surface explain panni, oru weight-ku η slow / smooth / oscillating / diverge-a epdi mudivu pannudhu nu kaatti, tea-stall H-ku apply pannunga.', a: 'Plan: bowl + w* → (1 − ηa) factor → naalu zones → eigenvalues 7.162, 0.838 → 0.1396, 0.2792 limits.' } },
    { q: 'Explain batch and stochastic gradient descent for the delta rule with their advantages. Perform two batch epochs (η = 0.1, w = (0, 0)) on the data (0, 1), (1, 3), (2, 4) and compare with the incremental result.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Batch</b> <span class="mk">2 marks</span> true gradient, one update per epoch, smooth path; costly per update for large data.</li>
        <li><b>Stochastic</b> <span class="mk">2 marks</span> per-example updates, cheap, online, noisy path, can escape shallow local minima; with fixed η hovers near the minimum.</li>
        <li><b>Batch epoch 1</b> <span class="mk">3 marks</span> outputs 0, 0, 0; errors 1, 3, 4; Σerr = 8, Σerr·x = 11; w = (0.8, 1.1); E = 1.125.</li>
        <li><b>Batch epoch 2</b> <span class="mk">3 marks</span> outputs 0.8, 1.9, 3.0; errors 0.2, 1.1, 1.0; sums 2.3, 3.1; w = (1.03, 1.41); E = 0.1685.</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> incremental gives w = (0.693, 0.896), E = 2.1902 after epoch 1 and (0.968751, 1.248072), E = 0.4503 after epoch 2; both approach w* = (1.1667, 1.5). Mini-batch is the practical middle ground.</li></ol>`,
      tg: { q: 'Batch, stochastic gradient descent explain panni, tea data-la rendu batch epochs panni incremental-oda compare pannunga.', a: 'Plan: batch, stochastic advantages → epoch 1 (0.8, 1.1, E 1.125) → epoch 2 (1.03, 1.41, E 0.1685) → incremental numbers-oda compare.' } },
    { q: 'Explain why the perceptron rule fails to converge on non-linearly separable data and how the delta rule overcomes it. Describe an experiment (with Python) that shows the difference.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Perceptron behaviour</b> <span class="mk">3 marks</span> updates only on mistakes; with overlapping classes at least one point is always misclassified, so w changes in every epoch for ever (no fixed point).</li>
        <li><b>Why no gradient</b> <span class="mk">2 marks</span> the step output is piecewise constant: zero derivative, so no smooth loss is being reduced.</li>
        <li><b>Delta rule fix</b> <span class="mk">3 marks</span> trains on the linear output and minimises the convex E = ½Σ(t − w·x)², which has a minimum even when the data is not separable; the weights converge to the least-squares solution (small η).</li>
        <li><b>Experiment</b> <span class="mk">3 marks</span> two Gaussian clouds (40 points each, seed 0) with bias column; train both rules 40 epochs; count mistakes per epoch: perceptron jumps 7 to 23, delta rule settles at 11.</li>
        <li><b>Remark</b> <span class="mk">2 marks</span> the delta rule minimises squared error, not the number of mistakes, but gives a stable, reproducible boundary.</li></ol>`,
      tg: { q: 'Non-separable data-la perceptron rule yen converge aagaadhu, delta rule epdi theerkkum; Python experiment describe pannunga.', a: 'Plan: mistakes-la mattum update → step-ku gradient illa → delta rule convex E → experiment (7–23 vs 11) → remark.' } },
    { q: 'Write a Python program, from scratch, that trains an ADALINE in both batch and incremental modes, records the squared error after each epoch, and classifies with a threshold. Explain each part.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>net and error</b> <span class="mk">2 marks</span> <code>net(w, x) = sum(wi * xi)</code>; <code>sq_error = 0.5 * sum((t - net) ** 2)</code>.</li>
        <li><b>Incremental loop</b> <span class="mk">3 marks</span> for each epoch, for each (x, t): <code>err = t - net(w, x)</code>; <code>w = [wi + eta * err * xi ...]</code>.</li>
        <li><b>Batch loop</b> <span class="mk">3 marks</span> <code>change = [0] * len(w)</code>; accumulate <code>eta * err * xi</code> with the old w; after the row loop <code>w = [wi + ci]</code>.</li>
        <li><b>History and classify</b> <span class="mk">2 marks</span> append <code>sq_error(w, X, T)</code> each epoch; <code>classify = 1 if net ≥ 0 else -1</code>.</li>
        <li><b>Result</b> <span class="mk">3 marks</span> bipolar AND, w = 0.1, η = 0.1: after epoch 1 (−0.1341, 0.2401, 0.2167); after 50 epochs (−0.5, 0.4706, 0.4412) incremental, (−0.5, 0.5, 0.5) batch; all 4 patterns classified correctly.</li></ol>`,
      tg: { q: 'Batch, incremental rendu mode-layum ADALINE train panni, ovvoru epoch E record panni, threshold-aal classify pannura Python program ezhudhi explain pannunga.', a: 'Plan: net, sq_error → incremental loop → batch loop (change list) → history, classify → AND results.' } },
    { q: 'A sigmoid unit with x = (1, 2) (bias first), w = (0, 0.5), t = 1 and η = 0.5 is trained on this one example. Tabulate net, o, E, δ and the new weights for three updates. Explain how δ behaves and how the same δ is used in backpropagation.', marks: 15, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Rule</b> <span class="mk">2 marks</span> net = Σwᵢxᵢ, o = σ(net), δ = (t − o)o(1 − o), Δwᵢ = ηδxᵢ.</li>
        <li><b>Update 1</b> <span class="mk">3 marks</span> net = 1, o = 0.7311, E = 0.0362, δ = 0.0529, w = (0.0264, 0.5529).</li>
        <li><b>Update 2</b> <span class="mk">3 marks</span> net = 1.1322, o = 0.7562, E = 0.0297, δ = 0.0449, w = (0.0489, 0.5978).</li>
        <li><b>Update 3</b> <span class="mk">3 marks</span> net = 1.2445, o = 0.7764, E = 0.0250, δ = 0.0388, w = (0.0683, 0.6366).</li>
        <li><b>Behaviour of δ</b> <span class="mk">2 marks</span> δ shrinks as o approaches t (smaller error) and because o(1 − o) falls as o moves away from 0.5: learning slows down near the target.</li>
        <li><b>Backpropagation</b> <span class="mk">2 marks</span> output units: δ<sub>k</sub> = (t<sub>k</sub> − o<sub>k</sub>)o<sub>k</sub>(1 − o<sub>k</sub>); hidden units: δ<sub>h</sub> = o<sub>h</sub>(1 − o<sub>h</sub>)Σ<sub>k</sub> w<sub>kh</sub>δ<sub>k</sub>; every weight Δw = ηδx (Unit V).</li></ol>`,
      tg: { q: 'x = (1, 2), w = (0, 0.5), t = 1, η = 0.5 sigmoid unit-ku moonu updates table panni, δ behaviour, backprop-la use explain pannunga.', a: 'Plan: rule → 3 updates (0.0529, 0.0449, 0.0388) → δ yen korayudhu → output / hidden δ formulas.' } },
  ],
};

/* ---------- Animations ---------- */
const dataDots = () => X3.map((x, i) => ({ x, y: T3[i], c: '#d97706', r: 6, label: `(${x}, ${T3[i]})` }));
const lineOf = (a, b, c = '#2e44b8', dash = false) => ({ pts: [[-0.5, a - 0.5 * b], [2.5, a + 2.5 * b]], c, w: 2.5, dash });
const fitPic = (a, b, opt = {}) => svgPlot({ x: [-0.5, 2.5], y: [0, 5], xs: 0.5, ys: 1, xl: 'x = groups booked', yl: 't, o = litres', lines: (opt.prev ? [lineOf(opt.prev[0], opt.prev[1], '#98a2b3', true)] : []).concat([lineOf(a, b)]), bars: opt.bars || [], dots: dataDots().concat(opt.dots || []) });
const wTable = (rows, hi) => `<table class="t mini" style="margin-top:6px"><tr><th>#</th><th>x</th><th>t</th><th>o</th><th>t − o</th><th>w0</th><th>w1</th></tr>${rows.map((s, i) => `<tr style="${i === hi ? 'background:#fff7e6;font-weight:600' : ''}"><td>${i + 1}</td><td>${s.x}</td><td>${s.t}</td><td>${ex(s.o)}</td><td>${ex(s.e)}</td><td>${ex(s.w0)}</td><td>${ex(s.w1)}</td></tr>`).join('')}</table>`;

const ANIMS = {
  /* NEW WORD: the squared error of a linear unit, residual by residual */
  residuals(el){
    const a = 0.5, b = 1, os = X3.map(x => a + b * x), es = os.map((o, i) => T3[i] - o);
    const lines = [
      L2s('Take w0 = 0.5, w1 = 1: the line o = 0.5 + 1·x', 'w0 = 0.5, w1 = 1 edunga: line o = 0.5 + 1·x'),
      L2s('Day 1 (x = 0): o = 0.5, t − o = 0.5, square 0.25', 'Day 1 (x = 0): o = 0.5, t − o = 0.5, square 0.25'),
      L2s('Day 2 (x = 1): o = 1.5, t − o = 1.5, square 2.25', 'Day 2 (x = 1): o = 1.5, t − o = 1.5, square 2.25'),
      L2s('Day 3 (x = 2): o = 2.5, t − o = 1.5, square 2.25', 'Day 3 (x = 2): o = 2.5, t − o = 1.5, square 2.25'),
      'E = ½ (0.25 + 2.25 + 2.25) = 2.375',
      L2s('Best line w* = (1.1667, 1.5): E = 0.0833', 'Best line w* = (1.1667, 1.5): E = 0.0833')];
    const bar = i => ({ x: X3[i], y1: os[i], y2: T3[i], c: '#c9403a', label: `${ex(es[i])}` });
    const frames = [
      { pic: fitPic(a, b), on: 0, upto: 1, vars: [lv('w0, w1', L2s('the weights we test', 'test pannura weights'), '0.5, 1', L2s('chosen by hand', 'kaila choose'), true), lv('o', L2s('output line', 'output line'), 'o = 0.5 + x', 'w0 + w1·x')],
        cap: ['The orange dots are the 3 days. The blue line is what the unit predicts with w0 = 0.5, w1 = 1.', 'Orange dots 3 naal. Blue line w0 = 0.5, w1 = 1-la unit predict pannuradhu.'] },
      { pic: fitPic(a, b, { bars: [bar(0)] }), on: 1, upto: 2, vars: [lv('o₁', L2s('output on day 1', 'day 1 output'), '0.5', '0.5 + 1 × 0'), lv('t₁ − o₁', L2s('error on day 1 (red bar)', 'day 1 error (red bar)'), '0.5', '1 − 0.5', true), lv('(t₁ − o₁)²', L2s('squared error', 'squared error'), '0.25', '0.5²')],
        cap: ['Day 1: the line is at 0.5 but 1 litre was used. The red bar is the error 0.5; its square is 0.25.', 'Day 1: line 0.5-la, aana 1 litre use aachu. Red bar error 0.5; adhoda square 0.25.'] },
      { pic: fitPic(a, b, { bars: [bar(0), bar(1)] }), on: 2, upto: 3, vars: [lv('o₂', L2s('output on day 2', 'day 2 output'), '1.5', '0.5 + 1 × 1'), lv('t₂ − o₂', L2s('error on day 2', 'day 2 error'), '1.5', '3 − 1.5', true), lv('(t₂ − o₂)²', L2s('squared error', 'squared error'), '2.25', '1.5²')],
        cap: ['Day 2: error 1.5, square 2.25. Squaring makes this miss count 9 times more than the 0.5 miss.', 'Day 2: error 1.5, square 2.25. Square panradhaala indha miss 0.5 miss-a vida 9 madangu count aagum.'] },
      { pic: fitPic(a, b, { bars: [bar(0), bar(1), bar(2)] }), on: 3, upto: 4, vars: [lv('o₃', L2s('output on day 3', 'day 3 output'), '2.5', '0.5 + 1 × 2'), lv('t₃ − o₃', L2s('error on day 3', 'day 3 error'), '1.5', '4 − 2.5', true), lv('(t₃ − o₃)²', L2s('squared error', 'squared error'), '2.25', '1.5²')],
        cap: ['Day 3: error 1.5 again, square 2.25. All errors are positive: the line is too low everywhere.', 'Day 3: thirumba error 1.5, square 2.25. Ella errors-um positive: line ella idathulayum romba keezha.'] },
      { pic: fitPic(a, b, { bars: [bar(0), bar(1), bar(2)] }), on: 4, upto: 5, vars: [lv('Σ', L2s('sum of the squares', 'squares sum'), '4.75', '0.25 + 2.25 + 2.25'), lv('E', L2s('squared error of these weights', 'indha weights-oda squared error'), '2.375', '½ × 4.75', true)],
        cap: ['Add the three squares and halve: E(0.5, 1) = 2.375. This single number says how bad these weights are.', 'Moonu squares add panni paadhi: E(0.5, 1) = 2.375. Indha weights evlo mosam nu indha oru number sollum.'] },
      { pic: fitPic(WSTAR[0], WSTAR[1], { prev: [a, b], bars: X3.map((x, i) => ({ x, y1: WSTAR[0] + WSTAR[1] * x, y2: T3[i], c: '#c9403a' })) }), on: 5, upto: 6, vars: [lv('w*', L2s('best weights (bottom of the bowl)', 'best weights (bowl adi)'), '(1.1667, 1.5)', L2s('slide 5', 'slide 5'), true), lv('errors', '', '−0.1667, 0.3333, −0.1667', 't − (1.1667 + 1.5x)'), lv('E_min', L2s('smallest possible E', 'mudinja chinna E'), '0.0833', '½ (0.0278 + 0.1111 + 0.0278)', true)],
        cap: ['The best line (blue) leaves tiny errors: E = 0.0833. The delta rule will walk the weights from any start to this line.', 'Best line (blue) romba chinna errors mattum vidum: E = 0.0833. Delta rule endha start-la irundhum weights-a indha line-ku nadatthi kondu varum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* worked example: the 6 incremental updates */
  handupdate(el){
    const lines = [L2s('Start: w0 = 0, w1 = 0, η = 0.1, E = 13', 'Start: w0 = 0, w1 = 0, η = 0.1, E = 13')].concat(INC.map(s => `ep ${s.ep}, day ${s.i + 1}: o = ${ex(s.o)}, t − o = ${ex(s.e)} → w = (${ex(s.w0)}, ${ex(s.w1)})`)).concat([L2s(`E after epoch 1 = ${f4(E1)}, after epoch 2 = ${f4(E2)}`, `Epoch 1-ku appuram E = ${f4(E1)}, epoch 2-ku appuram = ${f4(E2)}`)]);
    const frames = [{ pic: fitPic(0, 0) + wTable([], -1), on: 0, upto: 1, vars: [lv('w0, w1', L2s('start weights', 'start weights'), '0, 0', L2s('given', 'kuduthadhu'), true), lv('η', L2s('learning rate', 'learning rate'), '0.1', ''), lv('E', L2s('error of the flat line o = 0', 'flat line o = 0-oda error'), '13', '½(1 + 9 + 16)')],
      cap: ['Start with both weights 0: the line is flat at o = 0 and E = 13.', 'Rendu weights-um 0-la start: line o = 0-la flat, E = 13.'] }];
    INC.forEach((s, k) => {
      const why = s.x === 0 ? ['x = 0, so Δw1 = 0: only the bias moves.', 'x = 0, so Δw1 = 0: bias mattum nagarum.'] : [`Δw1 is ${s.x === 2 ? 'twice' : 'equal to'} Δw0 because x = ${s.x}.`, `x = ${s.x}, so Δw1 = ${s.x === 2 ? 'Δw0-oda rendu madangu' : 'Δw0-ku equal'}.`];
      frames.push({ pic: fitPic(s.w0, s.w1, { prev: [s.a, s.b], bars: [{ x: s.x, y1: s.o, y2: s.t, c: '#c9403a', label: ex(s.e, 4) }] }) + wTable(INC.slice(0, k + 1), k), on: k + 1, upto: k + 2,
        vars: [lv('o', L2s('output with the old weights', 'pazhaya weights-oda output'), ex(s.o), `${ex(s.a)} + ${ex(s.b)} × ${s.x}`), lv('t − o', L2s('error of this day', 'indha naal error'), ex(s.e), `${s.t} − ${ex(s.o)}`, true), lv('Δw0', L2s('change of the bias weight', 'bias weight change'), ex(s.d0), `0.1 × ${ex(s.e)} × 1`), lv('Δw1', L2s('change of the input weight', 'input weight change'), ex(s.d1), `0.1 × ${ex(s.e)} × ${s.x}`), lv('w0, w1', L2s('new weights', 'pudhu weights'), `${ex(s.w0)}, ${ex(s.w1)}`, L2s('old + change', 'pazhaya + change'), true)],
        cap: [`Epoch ${s.ep}, day ${s.i + 1} (x = ${s.x}, t = ${s.t}): o = ${ex(s.o)}, error ${ex(s.e)}. ${why[0]} The grey dashed line is the old line, blue the new one.`, `Epoch ${s.ep}, day ${s.i + 1} (x = ${s.x}, t = ${s.t}): o = ${ex(s.o)}, error ${ex(s.e)}. ${why[1]} Grey dashed = pazhaya line, blue = pudhu line.`] });
    });
    frames.push({ pic: fitPic(INC[5].w0, INC[5].w1, { prev: [WSTAR[0], WSTAR[1]] }) + wTable(INC, -1), on: 7, upto: 8, vars: [lv('E₁', L2s('E after epoch 1', 'epoch 1-ku appuram E'), f4(E1), '½(0.307² + 1.411² + 1.515²)', true), lv('E₂', L2s('E after epoch 2', 'epoch 2-ku appuram E'), f4(E2), L2s('same, with w = (0.968751, 1.248072)', 'adhe, w = (0.968751, 1.248072)-oda'), true), lv('w*', L2s('where it is heading (grey dashed)', 'enga pogudhu (grey dashed)'), '(1.1667, 1.5)', 'E_min = 0.0833')],
      cap: ['After two epochs E has fallen from 13 to 0.4503 and the line (blue) is close to the best line (grey dashed).', 'Rendu epochs-ku appuram E 13-la irundhu 0.4503-ku korainjudhu; line (blue) best line (grey dashed)-ku kitta.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The 6 updates', '6 updates'), speed: 3600 });
  },

  /* NEW WORD: batch vs stochastic paths on the error surface */
  bowl(el){
    const B1 = BAT_PATH.slice(0, 2), B2 = BAT_PATH, S = INC_PATH;
    const pb = pts => ({ pts, c: '#6d4bc2', w: 2.5 }), ps = pts => ({ pts, c: '#d97706', w: 2.2 });
    const dot = (p, c, label, left) => ({ x: p[0], y: p[1], c, r: 4.5, label, left });
    const lines = [
      L2s('Contours of E; start w = (0, 0), E = 13', 'E contours; start w = (0, 0), E = 13'),
      L2s('Batch epoch 1: Δw = 0.1 × (8, 11) → (0.8, 1.1), E = 1.125', 'Batch epoch 1: Δw = 0.1 × (8, 11) → (0.8, 1.1), E = 1.125'),
      L2s('Batch epoch 2: Δw = 0.1 × (2.3, 3.1) → (1.03, 1.41), E = 0.1685', 'Batch epoch 2: Δw = 0.1 × (2.3, 3.1) → (1.03, 1.41), E = 0.1685'),
      L2s('Stochastic day 1 (x = 0): → (0.1, 0)', 'Stochastic day 1 (x = 0): → (0.1, 0)'),
      L2s('Stochastic day 2 (x = 1): → (0.39, 0.29)', 'Stochastic day 2 (x = 1): → (0.39, 0.29)'),
      L2s('Stochastic day 3 (x = 2): → (0.693, 0.896), E = 2.1902', 'Stochastic day 3 (x = 2): → (0.693, 0.896), E = 2.1902'),
      L2s('Stochastic epoch 2: → (0.968751, 1.248072), E = 0.4503', 'Stochastic epoch 2: → (0.968751, 1.248072), E = 0.4503'),
      L2s('Both head for w* = (1.1667, 1.5), E_min = 0.0833', 'Rendum w* = (1.1667, 1.5), E_min = 0.0833 nokki')];
    const frames = [
      { pic: contourSvg([], { dots: [dot([0, 0], '#d97706', 'start')] }), on: 0, upto: 1, vars: [lv('w', L2s('start weights', 'start weights'), '(0, 0)', ''), lv('E', '', '13', '½(1 + 9 + 16)', true), lv('∇E', L2s('gradient at the start', 'start-la gradient'), '(−8, −11)', '−(Σ err, Σ err·x)')],
        cap: ['The bowl seen from above. Every ring has one value of E. We start at (0, 0), far up the side.', 'Mela irundhu paakkura bowl. Ovvoru ring-kkum oru E value. (0, 0)-la, pakkavaatila romba mela start pannrom.'] },
      { pic: contourSvg([pb(B1)], { dots: [dot([0, 0], '#d97706', 'start'), dot([0.8, 1.1], '#6d4bc2', 'batch 1')] }), on: 1, upto: 2, vars: [lv('Δw', L2s('batch step = −η ∇E', 'batch step = −η ∇E'), '(0.8, 1.1)', '0.1 × (8, 11)', true), lv('E', '', '1.125', 'E(0.8, 1.1)')],
        cap: ['Batch looks at all 3 days with the same weights and makes one big step straight downhill.', 'Batch moonu naalaiyum adhe weights-oda paarthu, nera keezha oru periya step podum.'] },
      { pic: contourSvg([pb(B2)], { dots: [dot([0.8, 1.1], '#6d4bc2', ''), dot([1.03, 1.41], '#6d4bc2', 'batch 2')] }), on: 2, upto: 3, vars: [lv('Δw', L2s('second batch step', 'rendaavadhu batch step'), '(0.23, 0.31)', '0.1 × (2.3, 3.1)', true), lv('E', '', '0.1685', 'E(1.03, 1.41)')],
        cap: ['The second batch step is smaller because the slope is gentler near the bottom.', 'Adi pakkathula slope konjam dhaan, so rendaavadhu batch step chinnadhu.'] },
      { pic: contourSvg([pb(B2), ps(S.slice(0, 2))], { dots: [dot([0.1, 0], '#d97706', 'day 1')] }), on: 3, upto: 4, vars: [lv('Δw', L2s('stochastic step, day 1', 'stochastic step, day 1'), '(0.1, 0)', '0.1 × 1 × (1, 0)', true)],
        cap: ['Stochastic updates after day 1 alone. x = 0 there, so only w0 moves: a step sideways, not straight downhill.', 'Stochastic day 1-a mattum vechu update pannum. Anga x = 0, so w0 mattum nagarum: nera keezha illa, pakkavaatula step.'] },
      { pic: contourSvg([pb(B2), ps(S.slice(0, 3))], { dots: [dot([0.39, 0.29], '#d97706', 'day 2')] }), on: 4, upto: 5, vars: [lv('Δw', L2s('stochastic step, day 2', 'stochastic step, day 2'), '(0.29, 0.29)', '0.1 × 2.9 × (1, 1)', true)],
        cap: ['Day 2 uses the weights just changed by day 1: o = 0.1, error 2.9, step (0.29, 0.29).', 'Day 2, day 1 ippo dhaan maathina weights use pannum: o = 0.1, error 2.9, step (0.29, 0.29).'] },
      { pic: contourSvg([pb(B2), ps(S.slice(0, 4))], { dots: [dot([0.693, 0.896], '#d97706', 'epoch 1', true)] }), on: 5, upto: 6, vars: [lv('Δw', L2s('stochastic step, day 3', 'stochastic step, day 3'), '(0.303, 0.606)', '0.1 × 3.03 × (1, 2)', true), lv('E', L2s('after stochastic epoch 1', 'stochastic epoch 1-ku appuram'), f4(E1), '', true)],
        cap: ['Three small steps make one stochastic epoch: a bent path. E = 2.1902, while batch reached 1.125 in its one step.', 'Moonu chinna steps = oru stochastic epoch: valaindha path. E = 2.1902; batch oru step-la 1.125.'] },
      { pic: contourSvg([pb(B2), ps(S)], { dots: [dot([INC[5].w0, INC[5].w1], '#d97706', 'epoch 2', true)] }), on: 6, upto: 7, vars: [lv('w', L2s('stochastic, after epoch 2', 'stochastic, epoch 2-ku appuram'), '(0.968751, 1.248072)', L2s('3 more steps', 'innum 3 steps')), lv('E', '', f4(E2), '', true)],
        cap: ['Epoch 2 adds three more steps; the zig-zag continues towards the bottom.', 'Epoch 2 innum moonu steps serkkum; zig-zag adi nokki thodarum.'] },
      { pic: contourSvg([pb(batchSteps([0, 0], 0.1, 15).reduce((p, s) => p.concat([[s.w0, s.w1]]), [[0, 0]])), ps(incSteps([0, 0], 0.1, 15).reduce((p, s) => p.concat([[s.w0, s.w1]]), [[0, 0]]))]), on: 7, upto: 8, vars: [lv('w*', L2s('bottom of the bowl', 'bowl adi'), '(1.1667, 1.5)', '', true), lv(L2s('batch', 'batch'), L2s('after 15 epochs', '15 epochs-ku appuram'), f4(Efn(batchSteps([0, 0], 0.1, 15)[14].w0, batchSteps([0, 0], 0.1, 15)[14].w1)), 'E'), lv(L2s('stochastic', 'stochastic'), L2s('after 15 epochs', '15 epochs-ku appuram'), f4(Efn(incSteps([0, 0], 0.1, 15)[44].w0, incSteps([0, 0], 0.1, 15)[44].w1)), 'E')],
        cap: ['After 15 epochs both are at the bottom. Batch (purple) lands on w*; stochastic (orange) with a fixed η hovers just beside it.', '15 epochs-ku appuram rendum adi-la. Batch (purple) w*-la irangum; fixed η stochastic (orange) adhu pakkathula sutthum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Two ways down the bowl', 'Bowl-la keezha pogura rendu vazhi'), speed: 3600 });
  },

  /* code trace: train_incremental line by line */
  codetrace(el){
    const code = PY_TRAIN.split('\n').concat(['', 'X = [[1, 0], [1, 1], [1, 2]]', 'T = [1, 3, 4]', 'w = train_incremental([0, 0], X, T, 0.1, 2)', 'print([round(v, 4) for v in w])']).map(esc);
    const lst = v => '[' + v.map(q => ex(q)).join(', ') + ']';
    const pic = (w, rowI, out) => `${fitPic(w[0], w[1])}<div class="lhead" style="margin-top:6px">X, T</div><div>${X3.map((x, i) => `<span style="display:inline-block;margin:2px;padding:3px 7px;border:2px solid ${i === rowI ? '#d97706' : '#d0d5dd'};background:${i === rowI ? '#fff7e6' : '#fff'};border-radius:7px;font-family:var(--mono);font-size:.8em">x = [1, ${x}], t = ${T3[i]}</span>`).join('')}</div><div class="lhead">w</div><div class="out">${lst(w)}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const V = {
      w: (w, calc, hot) => lv('w', L2s('the weight list', 'weight list'), lst(w), calc, hot),
      ep: e => lv('epoch', L2s('outer loop counter (0, 1)', 'veliya loop counter (0, 1)'), String(e), 'range(2)'),
      xt: s => lv('x, t', L2s('the current row and its target', 'current row, adhoda target'), `[1, ${s.x}], ${s.t}`, 'zip(X, T)'),
      o: s => lv('o', L2s('linear output', 'linear output'), ex(s.o), `${ex(s.a)}×1 + ${ex(s.b)}×${s.x}`, true),
      err: s => lv('err', L2s('error', 'error'), ex(s.e), `${s.t} − ${ex(s.o)}`, true),
    };
    const frames = [
      { on: [8, 9], pic: pic([0, 0], -1), vars: [lv('X', L2s('rows with the bias input 1 first', 'bias input 1 modhalla irukura rows'), '[[1, 0], [1, 1], [1, 2]]', ''), lv('T', L2s('targets', 'targets'), '[1, 3, 4]', '', true)], cap: ['The data: each row of X starts with the bias input 1, then the number of groups.', 'Data: X-oda ovvoru row-um bias input 1-la start, appuram groups ennikkai.'] },
      { on: [10, 0], pic: pic([0, 0], -1), vars: [V.w([0, 0], L2s('argument', 'argument'), true), lv('eta, epochs', '', '0.1, 2', L2s('arguments', 'arguments'))], cap: ['Call <code>train_incremental([0, 0], X, T, 0.1, 2)</code>: start weights 0, η = 0.1, 2 epochs.', '<code>train_incremental([0, 0], X, T, 0.1, 2)</code> call: start weights 0, η = 0.1, 2 epochs.'] },
    ];
    INC.forEach((s, k) => {
      if (k < 3){
        frames.push({ on: k === 0 ? [1, 2] : 2, pic: pic([s.a, s.b], s.i), vars: [V.ep(s.ep - 1), V.xt(s), V.w([s.a, s.b], L2s('weights before this row', 'indha row-ku munnaadi weights'))], cap: [`${k === 0 ? 'Epoch 0 starts. ' : ''}Next row: x = [1, ${s.x}], t = ${s.t}.`, `${k === 0 ? 'Epoch 0 start. ' : ''}Adutha row: x = [1, ${s.x}], t = ${s.t}.`] });
        frames.push({ on: 3, pic: pic([s.a, s.b], s.i), vars: [V.xt(s), V.o(s)], cap: [`o = sum of wi × xi = ${ex(s.a)} × 1 + ${ex(s.b)} × ${s.x} = ${ex(s.o)}.`, `o = wi × xi sum = ${ex(s.a)} × 1 + ${ex(s.b)} × ${s.x} = ${ex(s.o)}.`] });
        frames.push({ on: 4, pic: pic([s.a, s.b], s.i), vars: [V.o(s), V.err(s)], cap: [`err = t − o = ${s.t} − ${ex(s.o)} = ${ex(s.e)}.`, `err = t − o = ${s.t} − ${ex(s.o)} = ${ex(s.e)}.`] });
        frames.push({ on: 5, pic: pic([s.w0, s.w1], s.i), vars: [V.err(s), V.w([s.w0, s.w1], `[${ex(s.a)} + 0.1×${ex(s.e)}×1, ${ex(s.b)} + 0.1×${ex(s.e)}×${s.x}]`, true)], cap: [`Every weight gets η × err × its own input: w = ${lst([s.w0, s.w1])}.${s.x === 0 ? ' The second input is 0, so w1 stays.' : ''}`, `Ovvoru weight-kkum η × err × adhoda input: w = ${lst([s.w0, s.w1])}.${s.x === 0 ? ' Rendaavadhu input 0, so w1 maaraadhu.' : ''}`] });
      } else {
        frames.push({ on: k === 3 ? [1, 2, 3, 4, 5] : [2, 3, 4, 5], pic: pic([s.w0, s.w1], s.i), vars: [V.ep(s.ep - 1), V.xt(s), V.o(s), V.err(s), V.w([s.w0, s.w1], L2s('after the update', 'update-ku appuram'), true)], cap: [`Epoch 1, x = [1, ${s.x}]: o = ${ex(s.o)}, err = ${ex(s.e)}, w = ${lst([s.w0, s.w1])}.`, `Epoch 1, x = [1, ${s.x}]: o = ${ex(s.o)}, err = ${ex(s.e)}, w = ${lst([s.w0, s.w1])}.`] });
      }
    });
    frames.push({ on: 6, pic: pic([INC[5].w0, INC[5].w1], -1), vars: [V.w([INC[5].w0, INC[5].w1], L2s('after 6 updates', '6 updates-ku appuram'), true)], cap: ['Both loops are done (2 epochs × 3 rows = 6 updates): <code>return w</code>.', 'Rendu loops-um mudinjudhu (2 epochs × 3 rows = 6 updates): <code>return w</code>.'] });
    frames.push({ on: 11, pic: pic([INC[5].w0, INC[5].w1], -1, '[0.9688, 1.2481]'), vars: [lv(L2s('printed', 'print'), L2s('rounded to 4 places', '4 places-ku round'), '[0.9688, 1.2481]', 'round(v, 4)', true)], cap: ['Printed: [0.9688, 1.2481], the same weights as the hand table of slide 9.', 'Print aanadhu: [0.9688, 1.2481], slide 9 hand table-la vandha adhe weights.'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Linear unit and squared error', R`o = \mathbf{w}\cdot\mathbf{x} = \sum_i w_i x_i,\qquad E(\mathbf{w}) = \tfrac12\sum_{d \in D}(t_d - o_d)^2`, 'Output with no threshold, and the error the delta rule minimises (x0 = 1 carries the bias).'],
  ['Gradient of E', R`\frac{\partial E}{\partial w_i} = -\sum_{d}(t_d - o_d)\,x_{id}`, 'Chain rule: the slope of E along w_i.'],
  ['Batch delta rule (gradient descent)', R`\Delta w_i = -\eta\frac{\partial E}{\partial w_i} = \eta\sum_{d}(t_d - o_d)\,x_{id}`, 'One update per epoch with the summed gradient.'],
  ['Incremental delta rule (LMS, Widrow–Hoff, ADALINE)', R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i`, 'Update after every training example.'],
  ['Learning-rate limit (batch)', R`0 < \eta < \frac{2}{\lambda_{\max}},\qquad H = \sum_d \mathbf{x}_d\mathbf{x}_d^\top`, 'Smooth for η below 1/λmax, oscillating between 1/λmax and 2/λmax, diverging above.'],
  ['Generalised delta rule (sigmoid unit)', R`\delta = (t - o)\,o\,(1 - o),\qquad \Delta w_i = \eta\,\delta\,x_i`, 'o(1 − o) is the derivative of the sigmoid; the same δ appears in backpropagation.'],
  ['Perceptron rule (for contrast)', R`\Delta w_i = \eta\,(t - o)\,x_i,\quad o = \operatorname{sign}(\mathbf{w}\cdot\mathbf{x})`, 'Same form, but o is the thresholded ±1 output; converges only for separable data.'],
];
const PH_TG = {
  'Output with no threshold, and the error the delta rule minimises (x0 = 1 carries the bias).': `Threshold illaadha output, delta rule minimise pannura error (x0 = 1 bias-a kondu varum).`,
  'Chain rule: the slope of E along w_i.': `Chain rule: w_i direction-la E-oda slope.`,
  'One update per epoch with the summed gradient.': `Mottha gradient-oda epoch-ku oru update.`,
  'Update after every training example.': `Ovvoru training example-kkum appuram update.`,
  'Smooth for η below 1/λmax, oscillating between 1/λmax and 2/λmax, diverging above.': `η 1/λmax-ku keezha smooth, 1/λmax-ku 2/λmax-ku naduvula oscillating, mela diverge.`,
  'o(1 − o) is the derivative of the sigmoid; the same δ appears in backpropagation.': `o(1 − o) sigmoid-oda derivative; adhe δ backpropagation-la varum.`,
  'Same form, but o is the thresholded ±1 output; converges only for separable data.': `Adhe form, aana o = threshold ±1 output; separable data-ku mattum converge.`,
};

LESSONS.push({
 num: 40, co: 'CO4', k: 'K2', title: 'Perceptron and delta rules',
 sub: 'Derive the delta (LMS) rule from gradient descent, apply it by hand in batch and incremental form, choose a safe learning rate, extend it to a sigmoid unit, and code ADALINE in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
