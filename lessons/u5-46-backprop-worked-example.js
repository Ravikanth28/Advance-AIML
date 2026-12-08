/* Topic 46 · Backpropagation: a worked example (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── the classic 2-2-2 sigmoid network (Matt Mazur's example) and every number of one training step ── */
const sig = z => 1 / (1 + Math.exp(-z));
const f4 = x => (Math.round(x * 1e4) / 1e4).toFixed(4);
const f6 = x => (Math.round(x * 1e6) / 1e6).toFixed(6);
const f9 = x => (Math.round(x * 1e9) / 1e9).toFixed(9);
const p6 = x => x < 0 ? `(${f6(x)})` : f6(x);                   // bracket negatives inside products
const p9 = x => x < 0 ? `(${f9(x)})` : f9(x);
const ex = x => x.toExponential(3).replace(/e([+-])(\d+)/, (m, s, d) => ` × 10${s === '-' ? '⁻' : ''}${d.split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}`);
const BASE = { x1: 0.05, x2: 0.10, t1: 0.01, t2: 0.99, w: [0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.50, 0.55], b1: 0.35, b2: 0.60, eta: 0.5 };
/* one full step: forward pass, error, output deltas δ = (t − o)o(1 − o), hidden deltas with the OLD w5..w8, gradients ∂E/∂w, new weights */
const bp = P => {
  const { x1, x2, t1, t2, b1, b2, eta } = P, [w1, w2, w3, w4, w5, w6, w7, w8] = P.w;
  const nh1 = w1 * x1 + w2 * x2 + b1, h1 = sig(nh1), nh2 = w3 * x1 + w4 * x2 + b1, h2 = sig(nh2);
  const no1 = w5 * h1 + w6 * h2 + b2, o1 = sig(no1), no2 = w7 * h1 + w8 * h2 + b2, o2 = sig(no2);
  const E1 = 0.5 * (t1 - o1) ** 2, E2 = 0.5 * (t2 - o2) ** 2;
  const e1 = t1 - o1, e2 = t2 - o2, s1 = o1 * (1 - o1), s2 = o2 * (1 - o2), d1 = e1 * s1, d2 = e2 * s2;
  const S1 = w5 * d1 + w7 * d2, S2 = w6 * d1 + w8 * d2, r1 = h1 * (1 - h1), r2 = h2 * (1 - h2), dh1 = r1 * S1, dh2 = r2 * S2;
  const g = [-dh1 * x1, -dh1 * x2, -dh2 * x1, -dh2 * x2, -d1 * h1, -d1 * h2, -d2 * h1, -d2 * h2];
  const nw = P.w.map((w, i) => w - eta * g[i]);
  return { P, nh1, h1, nh2, h2, no1, o1, no2, o2, E1, E2, E: E1 + E2, e1, e2, s1, s2, d1, d2, S1, S2, r1, r2, dh1, dh2, g, nw };
};
const errAt = (P, w) => bp(Object.assign({}, P, { w })).E;
const M = bp(BASE);                                   // the worked example
const M1 = bp(Object.assign({}, BASE, { w: M.nw }));  // forward again after the update
/* error after k updates with learning rate eta (fast loop, no objects) */
const fastE = (P, eta, k) => {
  let [w1, w2, w3, w4, w5, w6, w7, w8] = P.w; const { x1, x2, t1, t2, b1, b2 } = P;
  for (let i = 0; ; i++){
    const h1 = sig(w1 * x1 + w2 * x2 + b1), h2 = sig(w3 * x1 + w4 * x2 + b1), o1 = sig(w5 * h1 + w6 * h2 + b2), o2 = sig(w7 * h1 + w8 * h2 + b2);
    if (i >= k) return 0.5 * (t1 - o1) ** 2 + 0.5 * (t2 - o2) ** 2;
    const d1 = (t1 - o1) * o1 * (1 - o1), d2 = (t2 - o2) * o2 * (1 - o2), dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2), dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2);
    w5 += eta * d1 * h1; w6 += eta * d1 * h2; w7 += eta * d2 * h1; w8 += eta * d2 * h2;
    w1 += eta * dh1 * x1; w2 += eta * dh1 * x2; w3 += eta * dh2 * x1; w4 += eta * dh2 * x2;
  }
};
/* 10 000 iterations with η = 0.5, computed once when first needed */
const CHK = [0, 1, 10, 100, 1000, 10000];
let HIST = null;
const hist = () => {
  if (HIST) return HIST;
  const E = [], O1 = [], O2 = [], W = {}; let w = BASE.w.slice();
  for (let k = 0; k <= 10000; k++){ const r = bp(Object.assign({}, BASE, { w })); E.push(r.E); O1.push(r.o1); O2.push(r.o2); if (CHK.includes(k)) W[k] = w.slice(); w = r.nw; }
  return (HIST = { E, O1, O2, W });
};
const E10K = 0.0000351019;                            // Python: error after 10 000 iterations = 3.510187782978859e-05

/* the 2-2-1 quick exam example (binary sigmoid, η = 0.25, biases also learn) */
const BASE1 = { x1: 0, x2: 1, t: 1, v11: 0.6, v21: -0.1, v01: 0.3, v12: -0.3, v22: 0.4, v02: 0.5, w1: 0.4, w2: 0.1, w0: -0.2, eta: 0.25 };
const bp1 = Q => {
  const zi1 = Q.v01 + Q.x1 * Q.v11 + Q.x2 * Q.v21, z1 = sig(zi1), zi2 = Q.v02 + Q.x1 * Q.v12 + Q.x2 * Q.v22, z2 = sig(zi2);
  const yi = Q.w0 + Q.w1 * z1 + Q.w2 * z2, y = sig(yi), E = 0.5 * (Q.t - y) ** 2;
  const dk = (Q.t - y) * y * (1 - y), d1 = dk * Q.w1 * z1 * (1 - z1), d2 = dk * Q.w2 * z2 * (1 - z2);
  const n = { v11: Q.v11 + Q.eta * d1 * Q.x1, v21: Q.v21 + Q.eta * d1 * Q.x2, v01: Q.v01 + Q.eta * d1, v12: Q.v12 + Q.eta * d2 * Q.x1, v22: Q.v22 + Q.eta * d2 * Q.x2, v02: Q.v02 + Q.eta * d2,
    w1: Q.w1 + Q.eta * dk * z1, w2: Q.w2 + Q.eta * dk * z2, w0: Q.w0 + Q.eta * dk };
  return { Q, zi1, z1, zi2, z2, yi, y, E, dk, d1, d2, n };
};
const X1 = bp1(BASE1), X1n = bp1(Object.assign({}, BASE1, X1.n));

/* the common mistakes, computed */
const MIS = (() => {
  const w5n = M.nw[4], w7n = M.nw[6], S = w5n * M.d1 + w7n * M.d2, dh = M.r1 * S;
  const only5 = (v) => errAt(BASE, [0.15, 0.20, 0.25, 0.30, v, 0.45, 0.50, 0.55]);
  return { S, dh, w1: 0.15 + 0.5 * dh * 0.05, noDer: M.e1, noDerG: -M.e1 * M.h1, noDerW: 0.40 + 0.5 * M.e1 * M.h1,
    signW: 0.40 + 0.5 * M.g[4], signE: only5(0.40 + 0.5 * M.g[4]), rightE: only5(M.nw[4]), netG: -M.d1 * M.nh1, oneOut: M.r1 * 0.40 * M.d1, noHalf: 2 * M.E };
})();

/* ── picture of the network: nodes, the 8 weights, biases and targets; hot = keys to light up ── */
const NODE = { x1: [70, 85], x2: [70, 215], h1: [275, 85], h2: [275, 215], o1: [480, 85], o2: [480, 215] };
const EDGES = [['x1', 'h1'], ['x2', 'h1'], ['x1', 'h2'], ['x2', 'h2'], ['h1', 'o1'], ['h2', 'o1'], ['h1', 'o2'], ['h2', 'o2']];
const NCOL = { x: '#0f766e', h: '#2e44b8', o: '#6d4bc2' };
const netSVG = (o = {}) => {
  const hot = new Set(o.hot || []), W = o.w || BASE.w.map(v => v.toFixed(2)), V = o.v || {};
  let lines = '', labs = '', nodes = '';
  EDGES.forEach(([a, b], i) => {
    const [xa, ya] = NODE[a], [xb, yb] = NODE[b], k = 'w' + (i + 1), on = hot.has(k), t = 0.3, lx = xa + (xb - xa) * t + 6, ly = ya + (yb - ya) * t - 5;
    lines += `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke="${on ? '#d97706' : '#c0c7d2'}" stroke-width="${on ? 4.5 : 2}"/>`;
    labs += `<text x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" font-size="12.5" text-anchor="middle" fill="${on ? '#b45309' : '#475467'}" style="paint-order:stroke;stroke:#fff;stroke-width:4px"><tspan font-weight="700">${k}</tspan> ${W[i]}</text>`;
  });
  Object.entries(NODE).forEach(([k, [x, y]]) => {
    const on = hot.has(k), c = NCOL[k[0]], v = [].concat(V[k] || []);
    nodes += `<circle cx="${x}" cy="${y}" r="33" fill="${on ? '#fff3e0' : '#fff'}" stroke="${on ? '#d97706' : c}" stroke-width="${on ? 4 : 2.5}"/><text x="${x}" y="${y - 40}" font-size="13" font-weight="700" text-anchor="middle" fill="${c}">${k}</text>`;
    v.forEach((s, j) => { nodes += `<text x="${x}" y="${y + (v.length === 1 ? 5 : j ? 13 : -3)}" font-size="11" text-anchor="middle" fill="#1d2939" font-family="monospace">${s}</text>`; });
  });
  const B = (x, y, t, on) => `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="${on ? '#b45309' : '#667085'}" font-weight="${on ? 700 : 400}">${t}</text>`;
  const extra = B(275, 272, `b1 = ${BASE.b1.toFixed(2)}`, hot.has('b1')) + B(480, 272, `b2 = ${BASE.b2.toFixed(2)}`, hot.has('b2')) + B(560, 90, 't1 = 0.01', hot.has('t1')) + B(560, 220, 't2 = 0.99', hot.has('t2'));
  return `<svg viewBox="0 0 610 285" style="width:100%;max-width:560px;display:block;margin:6px auto">${lines}${labs}${nodes}${o.noextra ? '' : extra}</svg>`;
};
const VALS0 = { x1: '0.05', x2: '0.10' };
const VALS_F = { x1: '0.05', x2: '0.10', h1: ['net 0.3775', `out ${f4(M.h1)}`], h2: ['net 0.3925', `out ${f4(M.h2)}`], o1: [`net ${f4(M.no1)}`, `out ${f4(M.o1)}`], o2: [`net ${f4(M.no2)}`, `out ${f4(M.o2)}`] };
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');

/* ── Python shared by the code-trace slide and the animation (no backslashes inside) ── */
const PY_TRACE = `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x1, x2, t1, t2 = 0.05, 0.10, 0.01, 0.99
w1, w2, w3, w4 = 0.15, 0.20, 0.25, 0.30
w5, w6, w7, w8 = 0.40, 0.45, 0.50, 0.55
b1, b2, eta = 0.35, 0.60, 0.5

h1 = sigmoid(w1 * x1 + w2 * x2 + b1)
h2 = sigmoid(w3 * x1 + w4 * x2 + b1)
o1 = sigmoid(w5 * h1 + w6 * h2 + b2)
o2 = sigmoid(w7 * h1 + w8 * h2 + b2)
E = 0.5 * (t1 - o1) ** 2 + 0.5 * (t2 - o2) ** 2

d1 = (t1 - o1) * o1 * (1 - o1)
d2 = (t2 - o2) * o2 * (1 - o2)
dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2)
dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2)

w5, w6 = w5 + eta * d1 * h1, w6 + eta * d1 * h2
w7, w8 = w7 + eta * d2 * h1, w8 + eta * d2 * h2
w1, w2 = w1 + eta * dh1 * x1, w2 + eta * dh1 * x2
w3, w4 = w3 + eta * dh2 * x1, w4 + eta * dh2 * x2
print(round(E, 6), round(w5, 6), round(w1, 6))`;
const PY_NUMPY = `h = sigmoid(W1 @ x + b1)            # forward, hidden layer
o = sigmoid(W2 @ h + b2)            # forward, output layer
d_o = (t - o) * o * (1 - o)         # output deltas
d_h = (W2.T @ d_o) * h * (1 - h)    # hidden deltas (old W2!)
W2 = W2 + eta * np.outer(d_o, h)    # = W2 - eta * dE/dW2
W1 = W1 + eta * np.outer(d_h, x)    # = W1 - eta * dE/dW1`;

/* ── tables used by the slides (en = true for English, false for Thanglish) ── */
const GIVEN_TABLE = en => `<table class="t"><tr><th>${en ? 'Given' : 'Kuduthadhu'}</th><th>${en ? 'Value' : 'Value'}</th><th>${en ? 'Meaning' : 'Artham'}</th></tr>
  <tr><td>x1, x2</td><td>0.05, 0.10</td><td>${en ? 'the two inputs' : 'rendu inputs'}</td></tr>
  <tr><td>w1, w2, w3, w4</td><td>0.15, 0.20, 0.25, 0.30</td><td>${en ? 'input → hidden weights (w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2)' : 'input → hidden weights (w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2)'}</td></tr>
  <tr><td>w5, w6, w7, w8</td><td>0.40, 0.45, 0.50, 0.55</td><td>${en ? 'hidden → output weights (w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2)' : 'hidden → output weights (w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2)'}</td></tr>
  <tr><td>b1, b2</td><td>0.35, 0.60</td><td>${en ? 'bias of the hidden layer, bias of the output layer (kept fixed here)' : 'hidden layer bias, output layer bias (inga maathala)'}</td></tr>
  <tr><td>t1, t2</td><td>0.01, 0.99</td><td>${en ? 'targets: what o1 and o2 should be' : 'targets: o1, o2 enna irukkanum'}</td></tr>
  <tr><td>η</td><td>0.5</td><td>${en ? 'learning rate (size of each correction)' : 'learning rate (ovvoru thiruthamum evlo periyadhu)'}</td></tr>
  <tr><td>f</td><td>σ(z) = 1/(1 + e<sup>−z</sup>)</td><td>${en ? 'sigmoid in every hidden and output neuron' : 'ovvoru hidden, output neuron-layum sigmoid'}</td></tr></table>`;
const FWD_ROWS = () => [
  ['net_h1', 'w1·x1 + w2·x2 + b1', '0.15×0.05 + 0.20×0.10 + 0.35', f9(M.nh1)],
  ['out_h1', 'σ(net_h1)', `1 / (1 + e^−${f4(M.nh1)})`, f9(M.h1)],
  ['net_h2', 'w3·x1 + w4·x2 + b1', '0.25×0.05 + 0.30×0.10 + 0.35', f9(M.nh2)],
  ['out_h2', 'σ(net_h2)', `1 / (1 + e^−${f4(M.nh2)})`, f9(M.h2)],
  ['net_o1', 'w5·out_h1 + w6·out_h2 + b2', `0.40×${f6(M.h1)} + 0.45×${f6(M.h2)} + 0.60`, f9(M.no1)],
  ['out_o1', 'σ(net_o1)', `1 / (1 + e^−${f6(M.no1)})`, f9(M.o1)],
  ['net_o2', 'w7·out_h1 + w8·out_h2 + b2', `0.50×${f6(M.h1)} + 0.55×${f6(M.h2)} + 0.60`, f9(M.no2)],
  ['out_o2', 'σ(net_o2)', `1 / (1 + e^−${f6(M.no2)})`, f9(M.o2)]];
const FWD_TABLE = en => `<table class="t"><tr><th>${en ? 'Quantity' : 'Alavu'}</th><th>${en ? 'Formula' : 'Formula'}</th><th>${en ? 'Substitute' : 'Podunga'}</th><th>${en ? 'Value' : 'Value'}</th></tr>${FWD_ROWS().map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td><b>${r[3]}</b></td></tr>`).join('')}</table>`;
const OUTW_TABLE = en => `<table class="t"><tr><th>${en ? 'Weight' : 'Weight'}</th><th>∂E/∂w = −δ × ${en ? 'input' : 'input'}</th><th>${en ? 'Value' : 'Value'}</th><th>w − η ∂E/∂w</th><th>${en ? 'New weight' : 'Pudhu weight'}</th></tr>${[[4, 'o1', 'h1'], [5, 'o1', 'h2'], [6, 'o2', 'h1'], [7, 'o2', 'h2']].map(([i, o, h]) => { const d = o === 'o1' ? M.d1 : M.d2, hv = h === 'h1' ? M.h1 : M.h2; return `<tr><td><b>w${i + 1}</b> (${h}→${o})</td><td>−(${f6(d)}) × ${f6(hv)}</td><td>${f9(M.g[i])}</td><td>${BASE.w[i].toFixed(2)} − 0.5 × ${p9(M.g[i])}</td><td><b>${f9(M.nw[i])}</b></td></tr>`; }).join('')}</table>`;
const HIDW_TABLE = en => `<table class="t"><tr><th>${en ? 'Weight' : 'Weight'}</th><th>∂E/∂w = −δ<sub>h</sub> × x</th><th>${en ? 'Value' : 'Value'}</th><th>w − η ∂E/∂w</th><th>${en ? 'New weight' : 'Pudhu weight'}</th></tr>${[[0, 'h1', 'x1'], [1, 'h1', 'x2'], [2, 'h2', 'x1'], [3, 'h2', 'x2']].map(([i, h, x]) => { const d = h === 'h1' ? M.dh1 : M.dh2, xv = x === 'x1' ? 0.05 : 0.10; return `<tr><td><b>w${i + 1}</b> (${x}→${h})</td><td>−(${f9(d)}) × ${xv.toFixed(2)}</td><td>${f9(M.g[i])}</td><td>${BASE.w[i].toFixed(2)} − 0.5 × ${f9(M.g[i])}</td><td><b>${f9(M.nw[i])}</b></td></tr>`; }).join('')}</table>`;
const SUM_TABLE = en => {
  const r = (a, b, c) => `<tr><td>${a}</td><td><b>${b}</b></td><td>${c || ''}</td></tr>`;
  return `<table class="t"><tr><th>${en ? 'Quantity' : 'Alavu'}</th><th>${en ? 'Value (9 decimals)' : 'Value (9 decimals)'}</th><th>${en ? 'Note' : 'Kurippu'}</th></tr>
  ${r('net_h1, out_h1', `${f9(M.nh1)}, ${f9(M.h1)}`, en ? 'forward, hidden' : 'forward, hidden')}${r('net_h2, out_h2', `${f9(M.nh2)}, ${f9(M.h2)}`, '')}
  ${r('net_o1, out_o1', `${f9(M.no1)}, ${f9(M.o1)}`, en ? 'forward, output' : 'forward, output')}${r('net_o2, out_o2', `${f9(M.no2)}, ${f9(M.o2)}`, '')}
  ${r('E_o1, E_o2, E', `${f9(M.E1)}, ${f9(M.E2)}, ${f9(M.E)}`, en ? 'E = ½Σ(t − o)²' : 'E = ½Σ(t − o)²')}
  ${r('δ_o1, δ_o2', `${f9(M.d1)}, ${f9(M.d2)}`, '(t − o)·o(1 − o)')}
  ${r('∂E/∂w5 … ∂E/∂w8', M.g.slice(4).map(f9).join(', '), '−δ_o × out_h')}
  ${r('new w5 … w8', M.nw.slice(4).map(f9).join(', '), 'w − 0.5 ∂E/∂w')}
  ${r('Σ for h1, Σ for h2', `${f9(M.S1)}, ${f9(M.S2)}`, en ? 'w5δ_o1 + w7δ_o2, w6δ_o1 + w8δ_o2 (old weights)' : 'w5δ_o1 + w7δ_o2, w6δ_o1 + w8δ_o2 (pazhaya weights)')}
  ${r('δ_h1, δ_h2', `${f9(M.dh1)}, ${f9(M.dh2)}`, 'out_h(1 − out_h)·Σ')}
  ${r('∂E/∂w1 … ∂E/∂w4', M.g.slice(0, 4).map(f9).join(', '), '−δ_h × x')}
  ${r('new w1 … w4', M.nw.slice(0, 4).map(f9).join(', '), 'w − 0.5 ∂E/∂w')}
  ${r(en ? 'E after the step' : 'Step-ku appuram E', f9(M1.E), en ? `down by ${f9(M.E - M1.E)}` : `${f9(M.E - M1.E)} kuraindhadhu`)}
  ${r(en ? 'E after 10 000 steps' : '10 000 steps-ku appuram E', '0.000035102', en ? 'outputs 0.015914, 0.984064' : 'outputs 0.015914, 0.984064')}</table>`;
};
const EX2_TABLE = en => { const X = X1, n = X.n, r = (a, b, c) => `<tr><td>${a}</td><td>${b}</td><td><b>${c}</b></td></tr>`;
  return `<table class="t"><tr><th>${en ? 'Step' : 'Step'}</th><th>${en ? 'Working' : 'Working'}</th><th>${en ? 'Value' : 'Value'}</th></tr>
  ${r('z_in1, z1', '0.3 + 0(0.6) + 1(−0.1); σ(0.2)', `${f4(X.zi1)}, ${f4(X.z1)}`)}${r('z_in2, z2', '0.5 + 0(−0.3) + 1(0.4); σ(0.9)', `${f4(X.zi2)}, ${f4(X.z2)}`)}
  ${r('y_in, y', `−0.2 + 0.4(${f4(X.z1)}) + 0.1(${f4(X.z2)}); σ(y_in)`, `${f4(X.yi)}, ${f4(X.y)}`)}${r('E', `½(1 − ${f4(X.y)})²`, f4(X.E))}
  ${r('δ_k', `(1 − ${f4(X.y)}) × ${f4(X.y)} × ${f4(1 - X.y)}`, f4(X.dk))}
  ${r('Δw1, Δw2, Δw0', `0.25 × ${f4(X.dk)} × (${f4(X.z1)}, ${f4(X.z2)}, 1)`, `${f4(n.w1 - 0.4)}, ${f4(n.w2 - 0.1)}, ${f4(n.w0 + 0.2)}`)}
  ${r('δ_1, δ_2', `${f4(X.dk)} × w × z(1 − z): ${f4(X.dk)}×0.4×${f4(X.z1 * (1 - X.z1))}, ${f4(X.dk)}×0.1×${f4(X.z2 * (1 - X.z2))}`, `${f4(X.d1)}, ${(Math.round(X.d2 * 1e5) / 1e5).toFixed(5)}`)}
  ${r('Δv21, Δv01 (x1 = 0 ⇒ Δv11 = 0)', `0.25 × ${f4(X.d1)} × (1, 1)`, `${(Math.round(0.25 * X.d1 * 1e5) / 1e5).toFixed(5)}, ${(Math.round(0.25 * X.d1 * 1e5) / 1e5).toFixed(5)}`)}
  ${r('Δv22, Δv02 (Δv12 = 0)', `0.25 × ${(Math.round(X.d2 * 1e5) / 1e5).toFixed(5)} × (1, 1)`, `${(Math.round(0.25 * X.d2 * 1e5) / 1e5).toFixed(5)}, ${(Math.round(0.25 * X.d2 * 1e5) / 1e5).toFixed(5)}`)}
  ${r(en ? 'new w1, w2, w0' : 'pudhu w1, w2, w0', '', `${f4(n.w1)}, ${f4(n.w2)}, ${f4(n.w0)}`)}${r(en ? 'new v21, v01, v22, v02' : 'pudhu v21, v01, v22, v02', '', `${f4(n.v21)}, ${f4(n.v01)}, ${f4(n.v22)}, ${f4(n.v02)}`)}
  ${r(en ? 'forward again' : 'thirumba forward', `y = ${f4(X1n.y)}`, `E = ${f4(X1n.E)}`)}</table>`; };
const MIS_TABLE = en => `<table class="t"><tr><th>${en ? 'Mistake' : 'Thappu'}</th><th>${en ? 'Wrong working' : 'Thappaana working'}</th><th>${en ? 'Wrong answer' : 'Thappu answer'}</th><th>${en ? 'Right answer' : 'Sari answer'}</th></tr>
  <tr><td>${en ? '1. Using the updated w5, w7 in δ_h1' : '1. δ_h1-la update aana w5, w7 use panradhu'}</td><td>${f6(M.nw[4])}×${p6(M.d1)} + ${f6(M.nw[6])}×${f6(M.d2)} = ${f6(MIS.S)}</td><td>δ_h1 = ${f6(MIS.dh)}, w1 = ${f6(MIS.w1)}</td><td>δ_h1 = ${f6(M.dh1)}, w1 = ${f6(M.nw[0])}</td></tr>
  <tr><td>${en ? '2. Forgetting the derivative o(1 − o)' : '2. Derivative o(1 − o)-a marakkuradhu'}</td><td>δ_o1 = t1 − o1 = ${f6(MIS.noDer)}</td><td>∂E/∂w5 = ${f6(MIS.noDerG)}, w5 = ${f6(MIS.noDerW)}</td><td>∂E/∂w5 = ${f6(M.g[4])}, w5 = ${f6(M.nw[4])}</td></tr>
  <tr><td>${en ? '3. Sign error in the update' : '3. Update-la sign thappu'}</td><td>w5 = 0.40 + 0.5 × ${f6(M.g[4])}</td><td>w5 = ${f6(MIS.signW)} (${en ? 'E rises to' : 'E yerudhu'} ${f6(MIS.signE)})</td><td>w5 = ${f6(M.nw[4])} (${en ? 'E falls to' : 'E kuraiyudhu'} ${f6(MIS.rightE)})</td></tr>
  <tr><td>${en ? '4. net_h1 instead of out_h1' : '4. out_h1-ku badhila net_h1'}</td><td>∂E/∂w5 = −δ_o1 × 0.3775</td><td>${f6(MIS.netG)}</td><td>${f6(M.g[4])}</td></tr>
  <tr><td>${en ? '5. Only one output path in δ_h1' : '5. δ_h1-la oru output path mattum'}</td><td>0.241301 × 0.40 × ${p6(M.d1)}</td><td>${f6(MIS.oneOut)}</td><td>${f6(M.dh1)}</td></tr>
  <tr><td>${en ? '6. Forgetting the ½ in E' : '6. E-la ½-a marakkuradhu'}</td><td>(t1 − o1)² + (t2 − o2)²</td><td>${f6(MIS.noHalf)}</td><td>${f6(M.E)}</td></tr></table>`;
const EXAM_LAYOUT = en => `<table class="t"><tr><th>${en ? 'Part' : 'Part'}</th><th>${en ? 'What to write' : 'Enna ezhudhanum'}</th><th>${en ? 'Marks' : 'Marks'}</th></tr>
  <tr><td>1</td><td>${en ? 'Neat network diagram with every given value; state σ(z), E = ½Σ(t − o)² and η' : 'Ella given values-oda neat network diagram; σ(z), E = ½Σ(t − o)², η-a ezhudhunga'}</td><td>1</td></tr>
  <tr><td>2</td><td>${en ? 'Forward pass: net and out of h1, h2, o1, o2 (formula → substitute → value)' : 'Forward pass: h1, h2, o1, o2-oda net, out (formula → substitute → value)'}</td><td>3</td></tr>
  <tr><td>3</td><td>${en ? 'Total error: E_o1, E_o2 and E' : 'Total error: E_o1, E_o2, E'}</td><td>1</td></tr>
  <tr><td>4</td><td>${en ? 'Output layer: chain rule for w5 (three factors), δ_o1, δ_o2, the four gradients and new w5…w8' : 'Output layer: w5-ku chain rule (moonu factors), δ_o1, δ_o2, naalu gradients, pudhu w5…w8'}</td><td>3</td></tr>
  <tr><td>5</td><td>${en ? 'Hidden layer: δ_h1, δ_h2 with the OLD w5…w8, the four gradients and new w1…w4' : 'Hidden layer: PAZHAYA w5…w8 vechu δ_h1, δ_h2, naalu gradients, pudhu w1…w4'}</td><td>3</td></tr>
  <tr><td>6</td><td>${en ? 'Table of new weights; forward pass again: E falls from 0.298371 to 0.291028; one-line conclusion' : 'Pudhu weights table; thirumba forward: E 0.298371-la irundhu 0.291028-ku kuraiyudhu; oru line mudivu'}</td><td>2</td></tr>
  <tr><td colspan="2"><b>${en ? 'Total' : 'Mottham'}</b></td><td><b>13</b></td></tr></table>`;

/* ---------- Real life first: tuning Amma's chutney in the mixer-grinder ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Fixing the chutney one taste at a time', b: `
    <p class="big">Priya is grinding coconut chutney in the mixer-grinder for Sunday breakfast. Amma's chutney is the <b>target</b>. Priya tastes hers: <b>too spicy and not tangy enough</b>. What should she change?</p>
    <table class="t"><tr><th>In the kitchen</th><th>In the neural network</th><th>In this topic</th></tr>
      <tr><td>Ingredients going in: coconut, chilli, salt, tamarind</td><td>inputs x and weights w</td><td>x1 = 0.05, x2 = 0.10; w1 … w8</td></tr>
      <tr><td>The mixer blends them into "spice" and "tang" impressions</td><td>hidden neurons h1, h2</td><td>out_h1 = 0.593, out_h2 = 0.597</td></tr>
      <tr><td>What the tongue says</td><td>outputs o1, o2</td><td>0.751 and 0.773</td></tr>
      <tr><td>Amma's chutney</td><td>targets t1, t2</td><td>0.01 and 0.99</td></tr>
      <tr><td>"How far from Amma's taste?"</td><td>error E = ½Σ(t − o)²</td><td>E = 0.298371</td></tr>
      <tr><td>"If I add a pinch more chilli, how much worse does it get?"</td><td>gradient ∂E/∂w</td><td>∂E/∂w5 = 0.082167</td></tr>
      <tr><td>Change each ingredient <b>in proportion to its effect</b>, a small spoon at a time</td><td>w ← w − η ∂E/∂w</td><td>η = 0.5, w5: 0.40 → 0.358916</td></tr></table>
    <ul class="pts">
      <li>She does not change everything at random. The ingredient with the <b>biggest effect</b> on the bad taste gets the <b>biggest correction</b>; one with almost no effect is hardly touched.</li>
      <li>Salt and chilli do not reach the tongue directly: they go through the blend first. To blame them she must pass the blame <b>backwards through the mixer</b>. That is exactly what <b>backpropagation</b> does: blame flows from the output back to the hidden layer (the chain rule, Topic 5).</li>
      <li>One tasting + one correction = one <b>training step</b>. The next batch is a little better (error 0.298 → 0.291). After many batches it tastes like Amma's (after 10 000 steps the error is only 0.000035).</li>
    </ul>
    <div class="remember"><b>This topic:</b> Topic 45 gave the formulas. Here we do <b>one full training step with real numbers</b>, exactly as you must write it in the exam: forward pass → error → output deltas → new w5…w8 → hidden deltas → new w1…w4 → error again. Then a smaller 2-2-1 example, the mark split, the usual mistakes, and Python that prints every number.</div>
    <div class="uses"><div>📱 <b>Face unlock</b>: trained by millions of such steps</div><div>💳 <b>UPI fraud alerts</b>: weights tuned by backprop</div><div>🌾 <b>Crop-disease apps</b>: a photo network learnt this way</div><div>🗣️ <b>Voice typing in Tamil</b>: same three moves</div></div>`,
  tb: `
    <p class="big">Sunday breakfast-ku Priya mixer-grinder-la thengai chutney araikkiraanga. Amma chutney dhaan <b>target</b>. Priya taste pannuraanga: <b>kaaram adhigam, pulippu kammi</b>. Enna maathanum?</p>
    <table class="t"><tr><th>Samayal-la</th><th>Neural network-la</th><th>Indha topic-la</th></tr>
      <tr><td>Ulla pogura porul: thengai, milagai, uppu, puli</td><td>inputs x, weights w</td><td>x1 = 0.05, x2 = 0.10; w1 … w8</td></tr>
      <tr><td>Mixer adha "kaaram", "pulippu" feel-aa kalakkum</td><td>hidden neurons h1, h2</td><td>out_h1 = 0.593, out_h2 = 0.597</td></tr>
      <tr><td>Naakku enna solludhu</td><td>outputs o1, o2</td><td>0.751, 0.773</td></tr>
      <tr><td>Amma chutney</td><td>targets t1, t2</td><td>0.01, 0.99</td></tr>
      <tr><td>"Amma taste-la irundhu evlo dhooram?"</td><td>error E = ½Σ(t − o)²</td><td>E = 0.298371</td></tr>
      <tr><td>"Konjam milagai adhigam pottaa evlo mosamaagum?"</td><td>gradient ∂E/∂w</td><td>∂E/∂w5 = 0.082167</td></tr>
      <tr><td>Ovvoru porulaiyum <b>adhoda effect-ku proportional-aa</b>, chinna spoon-aa maathunga</td><td>w ← w − η ∂E/∂w</td><td>η = 0.5, w5: 0.40 → 0.358916</td></tr></table>
    <ul class="pts">
      <li>Ellathaiyum random-aa maathala. Mosamaana taste-ku <b>periya effect</b> irukura porulukku <b>periya thirutham</b>; effect-e illaadha porul kittatthatta thodave maattaanga.</li>
      <li>Uppu, milagai nera naakku-ku pogala: modhalla blend vazhiya pogudhu. Avangala blame panna, blame-a <b>mixer vazhiya pinnaadi</b> anuppanum. Adhu dhaan <b>backpropagation</b>: blame output-la irundhu hidden layer-ku pinnaadi pogudhu (chain rule, Topic 5).</li>
      <li>Oru taste + oru thirutham = oru <b>training step</b>. Adutha batch konjam better (error 0.298 → 0.291). Pala batch-ku appuram Amma taste varum (10 000 steps-ku appuram error 0.000035 mattum).</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> Topic 45 formulas kuduthuchu. Inga <b>real numbers-oda oru full training step</b> pannrom, exam-la ezhudhura maadhiriye: forward pass → error → output deltas → pudhu w5…w8 → hidden deltas → pudhu w1…w4 → thirumba error. Appuram chinna 2-2-1 example, mark split, vazhakkamaana thappugal, ovvoru number-aiyum print pannura Python.</div>
    <div class="uses"><div>📱 <b>Face unlock</b>: ippadi kodi steps-aal train aanadhu</div><div>💳 <b>UPI fraud alerts</b>: backprop tune panna weights</div><div>🌾 <b>Crop-disease apps</b>: photo network ippadi learn pannuchu</div><div>🗣️ <b>Tamil voice typing</b>: adhe moonu moves</div></div>`,
  help: { say: 'Training a network is tasting and correcting. The error says how far we are from the target; the gradient of each weight says how much that weight is to blame; the update moves every weight against its gradient by η times the gradient.',
    words: [['Target', L2s('the correct answer we want the output to give', 'output kudukkanum nu naama ninaikkura sari answer')], ['Gradient ∂E/∂w', L2s('how much the error changes when this weight grows a tiny bit', 'indha weight konjam yerinaa error evlo maarum')], ['Learning rate η', L2s('the spoon size: how big each correction is', 'spoon size: ovvoru thiruthamum evlo periyadhu')]],
    formula: [[R`w_{\text{new}} = w - \eta\,\frac{\partial E}{\partial w}`, L2s('the one update rule used for every weight', 'ella weight-kkum ore update rule')]],
    steps: [['Taste: error of the first output.', R`E_{o1} = \tfrac12(0.01 - 0.751365)^2 = 0.274811`], ['Taste: error of the second output.', R`E_{o2} = \tfrac12(0.99 - 0.772928)^2 = 0.023560`], ['Total error.', R`E = 0.274811 + 0.023560 = 0.298371`], ['Blame of w5 (worked out later in this topic).', R`\frac{\partial E}{\partial w_5} = 0.082167`], ['Correct w5 with η = 0.5.', R`w_5 = 0.40 - 0.5(0.082167) = 0.358916`]],
    answer: 'One step lowers the error from 0.298371 to 0.291028; repeating the step 10 000 times brings it to about 0.000035.',
    tg: { say: 'Network train panradhu = taste panni thiruthuradhu. Error target-la irundhu evlo dhooram nu sollum; ovvoru weight-oda gradient andha weight evlo blame nu sollum; update ovvoru weight-aiyum gradient-ku ethir pakkam η × gradient alavu nagarthum.',
      steps: ['Taste: modhal output error.', 'Taste: rendaavadhu output error.', 'Total error.', 'w5-oda blame (indha topic-la appuram kandupidippom).', 'η = 0.5-oda w5-a thiruthunga.'],
      answer: 'Oru step error-a 0.298371-la irundhu 0.291028-ku kuraikkudhu; 10 000 thadava pannaa kittatthatta 0.000035.' } },
  check: { q: 'Priya changes each ingredient in proportion to how much it affects the bad taste. In the network, that "effect" is…', opts: [['the target t', 'target t'], ['the gradient ∂E/∂w', 'gradient ∂E/∂w'], ['the input x', 'input x']], ans: 1,
    why: 'The gradient ∂E/∂w measures how much the error changes when that weight changes. The update w − η∂E/∂w changes each weight in proportion to it.', hint: 'Which quantity has the error on top and the weight below?',
    tg: { q: 'Mosamaana taste-ku evlo effect nu paarththu Priya ovvoru porulaiyum maathuraanga. Network-la andha "effect" edhu?', why: 'Gradient ∂E/∂w = weight maarinaa error evlo maarum. Update w − η∂E/∂w ovvoru weight-aiyum adhukku proportional-aa maathum.', hint: 'Mela error, keezha weight irukura alavu edhu?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`net_{h1} = w_1x_1 + w_2x_2 + b_1`, 'w1 * x1 + w2 * x2 + b1', 'weighted sum coming into h1', 'h1-kulla varra weighted sum'],
  ['#2e44b8', R`out = \sigma(net) = \frac{1}{1 + e^{-net}}`, 'sigmoid(net) = 1 / (1 + math.exp(-net))', 'output of a neuron', 'oru neuron-oda output'],
  ['#c9403a', R`E = \tfrac12\sum (t - o)^2`, '0.5 * (t1 - o1) ** 2 + 0.5 * (t2 - o2) ** 2', 'total error of this example', 'indha example-oda total error'],
  ['#6d4bc2', R`\delta_{o1} = (t_1 - o_1)\,o_1(1 - o_1)`, 'd1 = (t1 - o1) * o1 * (1 - o1)', 'error signal of output neuron o1', 'output neuron o1-oda error signal'],
  ['#d97706', R`\frac{\partial E}{\partial w_5} = -\delta_{o1}\,out_{h1}`, 'g5 = -d1 * h1', 'gradient of a hidden → output weight', 'hidden → output weight-oda gradient'],
  ['#2e44b8', R`\delta_{h1} = out_{h1}(1 - out_{h1})(w_5\delta_{o1} + w_7\delta_{o2})`, 'dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2)', 'error signal of hidden neuron h1, using the OLD w5, w7', 'hidden neuron h1-oda error signal, PAZHAYA w5, w7 vechu'],
  ['#0f766e', R`w^{+} = w - \eta\frac{\partial E}{\partial w} = w + \eta\,\delta\cdot in`, 'w5 = w5 + eta * d1 * h1', 'the update (in = the input carried by that weight)', 'update (in = andha weight kondu varra input)'],
  ['#6d4bc2', R`\boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot \mathbf h(1 - \mathbf h)`, 'd_h = (W2.T @ d_o) * h * (1 - h)', 'all hidden deltas at once (numpy)', 'ella hidden deltas-um ore nerathula (numpy)'],
  ['#c9403a', R`\frac{\partial E}{\partial w} \approx \frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`, '(error(up) - error(dn)) / (2 * eps)', 'numerical gradient to check backprop', 'backprop-a check panna numerical gradient'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every line of the hand working is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula of the exam working with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, exam working-oda ovvoru formula-vaiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn the working into code:</b> one variable per number you write in the exam (net_h1, out_h1, …); σ is a small function <code>sigmoid</code>; ½(t − o)² is <code>0.5 * (t - o) ** 2</code>; compute <b>all deltas first</b>, then change the weights (Python\'s <code>a, b = …, …</code> updates both from the old values). In numpy the four output-weight gradients are one <code>np.outer(d_o, h)</code>.', '<b>Working-a code-aa maatha:</b> exam-la ezhudhura ovvoru number-kkum oru variable (net_h1, out_h1, …); σ oru chinna function <code>sigmoid</code>; ½(t − o)² = <code>0.5 * (t - o) ** 2</code>; <b>ella deltas-um modhalla</b> kandupidinga, appuram dhaan weights maathunga (Python <code>a, b = …, …</code> rendaiyum pazhaya values-la irundhu update pannum). numpy-la naalu output-weight gradients = oru <code>np.outer(d_o, h)</code>.')}</div>`,
  help: { say: 'Each number of the exam answer is one Python variable. The order of the lines matters: deltas (which use the old weights) before updates.',
    formula: [[R`\delta_{o1} = (t_1 - o_1)o_1(1 - o_1) \;\to\; \texttt{d1 = (t1 - o1) * o1 * (1 - o1)}`, L2s('formula to code', 'formula → code')]],
    steps: [['Output delta.', R`d1 = (0.01 - 0.751365)(0.751365)(0.248635) = -0.138499`], ['Gradient of w5.', R`g5 = -d1 \times h1 = 0.138499 \times 0.593270 = 0.082167`], ['Update.', R`w5 = 0.40 + 0.5(-0.138499)(0.593270) = 0.358916`], ['Hidden delta with the old w5, w7.', R`dh1 = 0.241301 \times (0.40(-0.138499) + 0.50(0.038098)) = -0.008771`]],
    answer: 'The code is the hand working, line for line: d1 = −0.138499, g5 = 0.082167, new w5 = 0.358916, dh1 = −0.008771.',
    tg: { say: 'Exam answer-oda ovvoru number-um oru Python variable. Lines order mukkiyam: deltas (pazhaya weights use pannum) modhalla, updates appuram.',
      steps: ['Output delta.', 'w5-oda gradient.', 'Update.', 'Pazhaya w5, w7 vechu hidden delta.'],
      answer: 'Code = kaila panna working, line by line: d1 = −0.138499, g5 = 0.082167, pudhu w5 = 0.358916, dh1 = −0.008771.' } },
  check: { q: 'Which Python line computes δ_h1 correctly?', opts: ['<code>h1 * (1 - h1) * (w5 * d1 + w7 * d2)</code>', '<code>h1 * (1 - h1) * (w5 * d1 + w6 * d2)</code>', '<code>(t1 - h1) * h1 * (1 - h1)</code>'], ans: 0,
    why: 'h1 sends its output through w5 to o1 and through w7 to o2, so its blame is w5·δ_o1 + w7·δ_o2, times its own slope h1(1 − h1). w6 starts at h2, and a hidden neuron has no target.', hint: 'Which two weights leave h1?',
    tg: { q: 'δ_h1-a sariyaa kandupidikkura Python line edhu?', why: 'h1 adhoda output-a w5 vazhiya o1-kkum, w7 vazhiya o2-kkum anuppudhu, so blame = w5·δ_o1 + w7·δ_o2, × adhoda slope h1(1 − h1). w6 h2-la start aagudhu; hidden neuron-ku target illa.', hint: 'h1-la irundhu endha rendu weights pogudhu?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'The network, the given numbers and the words we need', b: `
    <p class="big">The exam question: <i>"For the network below, perform one iteration of backpropagation (forward pass, error, weight updates) and find the error after the update."</i> Everything is given:</p>
    ${netSVG({ v: VALS0 })}
    ${GIVEN_TABLE(true)}
    <div class="glossary">
      <div><b>Forward pass</b>Push x through the network layer by layer to get the outputs.</div>
      <div><b>net</b>The weighted sum coming into a neuron: Σ w·input + b.</div>
      <div><b>out</b>The neuron's output after the sigmoid: out = σ(net).</div>
      <div><b>Error E</b>E = ½Σ(t − o)² over the two outputs (Topic 44).</div>
      <div><b>Gradient ∂E/∂w</b>How fast E changes when one weight changes (Topic 5).</div>
      <div><b>Delta δ</b>The error signal of one neuron: how much its net input is to blame.</div>
      <div><b>Backward pass</b>Compute the deltas from the output layer back to the hidden layer.</div>
      <div><b>Learning rate η</b>Step size of the update w ← w − η ∂E/∂w.</div>
      <div><b>Iteration</b>One forward pass + backward pass + update.</div>
      <div><b>Epoch</b>One pass over all training examples (here only one example, so iteration = epoch).</div>
    </div>
    <div class="remember"><b>Naming used in this topic (same as Topic 45):</b> δ = (t − o)·o(1 − o) for outputs, δ = out(1 − out)·Σ w δ for hidden neurons; then ∂E/∂w = −δ × (input of that weight) and w<sub>new</sub> = w − η∂E/∂w = w + η·δ·input. Some books write δ with the opposite sign; the new weights come out the same.</div>`,
    tb: `
    <p class="big">Exam question: <i>"Keezha irukura network-ku backpropagation-oda oru iteration (forward pass, error, weight updates) panni, update-ku appuram error kandupidi."</i> Ellame kuduthirukku:</p>
    ${netSVG({ v: VALS0 })}
    ${GIVEN_TABLE(false)}
    <div class="glossary">
      <div><b>Forward pass</b>x-a network vazhiya layer by layer anuppi outputs kandupidikkuradhu.</div>
      <div><b>net</b>Neuron-kulla varra weighted sum: Σ w·input + b.</div>
      <div><b>out</b>Sigmoid-ku appuram neuron output: out = σ(net).</div>
      <div><b>Error E</b>Rendu outputs mela E = ½Σ(t − o)² (Topic 44).</div>
      <div><b>Gradient ∂E/∂w</b>Oru weight maarinaa E evlo vegamaa maarum (Topic 5).</div>
      <div><b>Delta δ</b>Oru neuron-oda error signal: adhoda net input evlo blame.</div>
      <div><b>Backward pass</b>Deltas-a output layer-la irundhu hidden layer-ku pinnaadi kandupidikkuradhu.</div>
      <div><b>Learning rate η</b>Update w ← w − η ∂E/∂w-oda step size.</div>
      <div><b>Iteration</b>Oru forward pass + backward pass + update.</div>
      <div><b>Epoch</b>Ella training examples mela oru suthu (inga oru example dhaan, so iteration = epoch).</div>
    </div>
    <div class="remember"><b>Indha topic-la naming (Topic 45 maadhiriye):</b> outputs-ku δ = (t − o)·o(1 − o), hidden neurons-ku δ = out(1 − out)·Σ w δ; appuram ∂E/∂w = −δ × (andha weight-oda input), w<sub>new</sub> = w − η∂E/∂w = w + η·δ·input. Sila books δ-a ethir sign-la ezhudhum; pudhu weights adhe dhaan varum.</div>`,
    help: { say: 'Read the diagram carefully before any arithmetic: which weight joins which two neurons, which bias goes where, and which target belongs to which output.',
      words: [['Bias', L2s('a constant added to the weighted sum; b1 for both hidden neurons, b2 for both outputs', 'weighted sum-oda add aagura constant; rendu hidden-kkum b1, rendu outputs-kkum b2')], ['Iteration', L2s('one forward + backward + update', 'oru forward + backward + update')]],
      formula: [[R`net_j = \sum_i w_{ji}\,in_i + b,\qquad out_j = \sigma(net_j)`, L2s('every neuron of this network', 'indha network-oda ovvoru neuron-um')]],
      symbols: [[T('x_1, x_2'), L2s('inputs', 'inputs'), '0.05, 0.10'], [T('w_1 \\ldots w_4'), L2s('input → hidden weights', 'input → hidden weights'), '0.15, 0.20, 0.25, 0.30'], [T('w_5 \\ldots w_8'), L2s('hidden → output weights', 'hidden → output weights'), '0.40, 0.45, 0.50, 0.55'], [T('t_1, t_2'), L2s('targets', 'targets'), '0.01, 0.99'], [T('\\eta'), L2s('learning rate', 'learning rate'), '0.5']],
      steps: [['Weights into h1: from x1 and x2.', R`w_1 = 0.15,\ w_2 = 0.20`], ['Weights into h2.', R`w_3 = 0.25,\ w_4 = 0.30`], ['Weights into o1: from h1 and h2.', R`w_5 = 0.40,\ w_6 = 0.45`], ['Weights into o2.', R`w_7 = 0.50,\ w_8 = 0.55`], ['Biases and targets.', R`b_1 = 0.35,\ b_2 = 0.60;\ t = (0.01,\ 0.99)`]],
      answer: '10 numbers define the network (8 weights, 2 biases), plus 2 inputs, 2 targets and η. Write them all on the diagram first.',
      tg: { say: 'Arithmetic-ku munnaadi diagram-a gavanama padinga: endha weight endha rendu neurons-a inaikkudhu, endha bias enga, endha target endha output-ku.',
        steps: ['h1-kulla varra weights: x1, x2-la irundhu.', 'h2-kulla varra weights.', 'o1-kulla varra weights: h1, h2-la irundhu.', 'o2-kulla varra weights.', 'Biases, targets.'],
        answer: '10 numbers network-a define pannum (8 weights, 2 biases), kooda 2 inputs, 2 targets, η. Modhalla ellathaiyum diagram-la ezhudhunga.' } },
    check: { q: 'In this network, which weight joins h2 to o1?', opts: ['w5', 'w6', 'w7'], ans: 1,
      why: 'Into o1 come w5 (from h1) and w6 (from h2). w7 goes from h1 to o2.', hint: 'o1 receives w5 and w6; which of them starts at h2?',
      tg: { q: 'Indha network-la h2-a o1-oda inaikkura weight edhu?', why: 'o1-kulla w5 (h1-la irundhu), w6 (h2-la irundhu) varudhu. w7 h1-la irundhu o2-ku pogudhu.', hint: 'o1-ku w5, w6 varudhu; adhula h2-la start aagradhu edhu?' } } },

  { k: 'New word', t: 'Step 1 · The forward pass: from inputs to error', b: `
    ${wordBox('Forward pass', 'Send the inputs through the network one layer at a time: first the hidden neurons, then the outputs. Each neuron adds up (weights × inputs + bias) and squashes the sum with the sigmoid. Nothing is learnt yet; we only find out how wrong the network is.', `${T(R`net_j = \sum_i w_{ji}\,in_i + b`)}, ${T(R`out_j = \sigma(net_j) = \frac{1}{1 + e^{-net_j}}`)}, then ${T(R`E = \tfrac12\sum_k (t_k - o_k)^2`)}.`, 'Every prediction of a trained network is a forward pass. During training it is the first move of every iteration, and its values (out_h, out_o) are reused in the backward pass.', { plain: 'Inputs-a network vazhiya oru layer oru layer-aa anuppunga: modhalla hidden neurons, appuram outputs. Ovvoru neuron-um (weights × inputs + bias) add panni, sum-a sigmoid-aal amukkum. Innum edhuvum learn aagala; network evlo thappu nu mattum kandupidikkrom.', ml: 'Train aana network-oda ovvoru prediction-um oru forward pass. Training-la ovvoru iteration-oda modhal move idhu dhaan; adhoda values (out_h, out_o) backward pass-la thirumba use aagum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="forward"></div>
    <p>${L2s(`Watch the numbers appear on the network: net_h1 = 0.3775 → out_h1 = ${f6(M.h1)}, net_h2 = 0.3925 → out_h2 = ${f6(M.h2)}, then net_o1 = ${f6(M.no1)} → out_o1 = ${f6(M.o1)} and net_o2 = ${f6(M.no2)} → out_o2 = ${f6(M.o2)}. Both outputs are far from the targets 0.01 and 0.99, so E = <b>${f6(M.E)}</b>.`, `Network mela numbers varradha paarunga: net_h1 = 0.3775 → out_h1 = ${f6(M.h1)}, net_h2 = 0.3925 → out_h2 = ${f6(M.h2)}, appuram net_o1 = ${f6(M.no1)} → out_o1 = ${f6(M.o1)}, net_o2 = ${f6(M.no2)} → out_o2 = ${f6(M.o2)}. Rendu outputs-um targets 0.01, 0.99-la irundhu romba dhooram, so E = <b>${f6(M.E)}</b>.`)}</p>`,
    help: { say: 'The forward pass is just the neuron rule of Topic 42 applied four times, plus the error formula.',
      words: [['σ (sigmoid)', L2s('squashes any number into (0, 1): σ(z) = 1/(1 + e^(−z))', 'endha number-aiyum (0, 1)-kulla amukkum: σ(z) = 1/(1 + e^(−z))')]],
      formula: [[R`out = \frac{1}{1 + e^{-net}}`, L2s('the same sigmoid in all four neurons', 'naalu neurons-layum adhe sigmoid')]],
      steps: [['h1.', R`net_{h1} = 0.0075 + 0.02 + 0.35 = 0.3775,\ out_{h1} = ${f6(M.h1)}`], ['h2.', R`net_{h2} = 0.0125 + 0.03 + 0.35 = 0.3925,\ out_{h2} = ${f6(M.h2)}`], ['o1.', R`net_{o1} = ${f6(M.no1)},\ out_{o1} = ${f6(M.o1)}`], ['o2.', R`net_{o2} = ${f6(M.no2)},\ out_{o2} = ${f6(M.o2)}`], ['Error.', R`E = ${f6(M.E1)} + ${f6(M.E2)} = ${f6(M.E)}`]],
      answer: `out_o1 = ${f6(M.o1)}, out_o2 = ${f6(M.o2)}, E = ${f6(M.E)}.`,
      tg: { say: 'Forward pass = Topic 42 neuron rule naalu thadava, kooda error formula.', steps: ['h1.', 'h2.', 'o1.', 'o2.', 'Error.'], answer: `out_o1 = ${f6(M.o1)}, out_o2 = ${f6(M.o2)}, E = ${f6(M.E)}.` } },
    check: { q: 'In the forward pass, what do we feed into o1?', opts: [['net_h1 and net_h2', 'net_h1, net_h2'], ['out_h1 and out_h2', 'out_h1, out_h2'], ['x1 and x2', 'x1, x2']], ans: 1,
      why: 'A neuron passes on its output, not its net input. o1 receives out_h1 and out_h2 through w5 and w6: net_o1 = w5·out_h1 + w6·out_h2 + b2.', hint: 'What leaves a neuron: the sum or the squashed sum?',
      tg: { q: 'Forward pass-la o1-kulla enna anuppurom?', why: 'Neuron adhoda output-a dhaan anuppum, net input illa. o1-ku w5, w6 vazhiya out_h1, out_h2 varudhu: net_o1 = w5·out_h1 + w6·out_h2 + b2.', hint: 'Neuron-la irundhu veliya varradhu: sum-aa, amukkuna sum-aa?' } } },

  { k: 'Worked example', t: 'The forward pass, written the exam way', b: `
    <p class="big">Write each neuron in three moves: <b>formula → substitute → value</b>. Keep at least 6 decimals; rounding early changes the later digits.</p>
    ${FWD_TABLE(true)}
    <div class="fbox">${tex(R`out_{h1} = \frac{1}{1 + e^{-0.3775}} = \frac{1}{1 + 0.685573} = ${f9(M.h1)}`)}</div>
    <div class="fbox">${tex(R`net_{o1} = 0.40(${f6(M.h1)}) + 0.45(${f6(M.h2)}) + 0.60 = ${f6(M.no1)},\quad out_{o1} = \frac{1}{1 + e^{-${f6(M.no1)}}} = ${f6(M.o1)}`)}</div>
    <div class="remember"><b>Calculator tip:</b> e<sup>−0.3775</sup> = 0.685573 (press 0.3775, ±, e<sup>x</sup>). Then 1 ÷ (1 + 0.685573) = 0.593270. Store out_h1 and out_h2 in the calculator memory: they are used six more times.</div>`,
    tb: `
    <p class="big">Ovvoru neuron-aiyum moonu moves-la ezhudhunga: <b>formula → substitute → value</b>. Kuraindhadhu 6 decimals vechukkonga; seekiram round panna appuram varra digits maarum.</p>
    ${FWD_TABLE(false)}
    <div class="fbox">${tex(R`out_{h1} = \frac{1}{1 + e^{-0.3775}} = \frac{1}{1 + 0.685573} = ${f9(M.h1)}`)}</div>
    <div class="fbox">${tex(R`net_{o1} = 0.40(${f6(M.h1)}) + 0.45(${f6(M.h2)}) + 0.60 = ${f6(M.no1)},\quad out_{o1} = \frac{1}{1 + e^{-${f6(M.no1)}}} = ${f6(M.o1)}`)}</div>
    <div class="remember"><b>Calculator tip:</b> e<sup>−0.3775</sup> = 0.685573 (0.3775, ±, e<sup>x</sup> press pannunga). Appuram 1 ÷ (1 + 0.685573) = 0.593270. out_h1, out_h2-a calculator memory-la vechukkonga: innum aaru thadava use aagum.</div>`,
    help: { say: 'The hidden layer uses the inputs; the output layer uses the hidden outputs. Same two lines for every neuron.',
      formula: [[R`net = \sum w\cdot in + b,\quad out = \sigma(net)`, L2s('two lines per neuron', 'neuron-ku rendu lines')]],
      symbols: [[T('net_{h1}'), L2s('net input of h1', 'h1-oda net input'), '0.3775'], [T('out_{h1}'), L2s('output of h1', 'h1-oda output'), f6(M.h1)], [T('out_{o1}'), L2s('output of o1', 'o1-oda output'), f6(M.o1)]],
      steps: [['e to the power −net_h1.', R`e^{-0.3775} = 0.685573`], ['out_h1.', R`1/1.685573 = ${f6(M.h1)}`], ['e^{−net_h2}.', R`e^{-0.3925} = ${f6(Math.exp(-M.nh2))},\ out_{h2} = ${f6(M.h2)}`], ['net_o2.', R`0.50(${f6(M.h1)}) + 0.55(${f6(M.h2)}) + 0.60 = ${f6(M.no2)}`], ['out_o2.', R`1/(1 + e^{-${f6(M.no2)}}) = 1/(1 + ${f6(Math.exp(-M.no2))}) = ${f6(M.o2)}`]],
      answer: `Hidden: ${f6(M.h1)}, ${f6(M.h2)}. Outputs: ${f6(M.o1)}, ${f6(M.o2)}.`,
      tg: { say: 'Hidden layer inputs-a use pannum; output layer hidden outputs-a use pannum. Ovvoru neuron-kkum adhe rendu lines.', steps: ['−net_h1 power-ku e.', 'out_h1.', 'e^{−net_h2}.', 'net_o2.', 'out_o2.'], answer: `Hidden: ${f6(M.h1)}, ${f6(M.h2)}. Outputs: ${f6(M.o1)}, ${f6(M.o2)}.` } },
    check: { q: 'net_h2 = 0.25 × 0.05 + 0.30 × 0.10 + 0.35 = ?', opts: ['0.3775', '0.3925', '0.4250'], ans: 1,
      why: '0.0125 + 0.03 + 0.35 = 0.3925. (0.3775 is net_h1.)', hint: 'Multiply, add the two products, then add b1 = 0.35.',
      tg: { q: 'net_h2 = 0.25 × 0.05 + 0.30 × 0.10 + 0.35 = ?', why: '0.0125 + 0.03 + 0.35 = 0.3925. (0.3775 net_h1.)', hint: 'Multiply panni rendu products-a add panni, b1 = 0.35 add pannunga.' } } },

  { k: 'Worked example', t: 'The total error: how wrong is the network?', b: `
    <p class="big">The squared error of each output, halved, then added (Topic 44). The ½ is there so that the derivative of ½(t − o)² is simply −(t − o).</p>
    <div class="fbox">${tex(R`E_{o1} = \tfrac12(t_1 - out_{o1})^2 = \tfrac12(0.01 - ${f6(M.o1)})^2 = \tfrac12(${f6(M.e1)})^2 = ${f9(M.E1)}`)}</div>
    <div class="fbox">${tex(R`E_{o2} = \tfrac12(0.99 - ${f6(M.o2)})^2 = \tfrac12(${f6(M.e2)})^2 = ${f9(M.E2)}`)}</div>
    <div class="fbox">${tex(R`E_{total} = E_{o1} + E_{o2} = ${f9(M.E1)} + ${f9(M.E2)} = \boxed{${f9(M.E)}}`)}</div>
    <ul class="pts"><li>o1 should be 0.01 but is 0.751: a big miss, so E_o1 is 92 % of the total. Most of the correction will go to the weights into o1.</li>
      <li>o2 should be 0.99 and is 0.773: a smaller miss (E_o2 = 0.0236).</li></ul>`,
    tb: `
    <p class="big">Ovvoru output-oda squared error, paadhi, appuram add (Topic 44). ½ irukuradhaala ½(t − o)²-oda derivative simple-aa −(t − o).</p>
    <div class="fbox">${tex(R`E_{o1} = \tfrac12(t_1 - out_{o1})^2 = \tfrac12(0.01 - ${f6(M.o1)})^2 = \tfrac12(${f6(M.e1)})^2 = ${f9(M.E1)}`)}</div>
    <div class="fbox">${tex(R`E_{o2} = \tfrac12(0.99 - ${f6(M.o2)})^2 = \tfrac12(${f6(M.e2)})^2 = ${f9(M.E2)}`)}</div>
    <div class="fbox">${tex(R`E_{total} = E_{o1} + E_{o2} = ${f9(M.E1)} + ${f9(M.E2)} = \boxed{${f9(M.E)}}`)}</div>
    <ul class="pts"><li>o1 0.01 aaganum, aana 0.751: periya miss, so total-la E_o1 92 %. Thirutham-la perumbaalum o1-kulla varra weights-ku pogum.</li>
      <li>o2 0.99 aaganum, 0.773 irukku: chinna miss (E_o2 = 0.0236).</li></ul>`,
    help: { say: 'Subtract, square, halve, add. The sign inside the bracket does not matter for E (it is squared) but it matters a lot for δ.',
      formula: [[R`E = \tfrac12\sum_k (t_k - o_k)^2`, L2s('sum of squared errors, halved', 'squared errors sum, paadhi')]],
      steps: [['Difference for o1.', R`0.01 - ${f6(M.o1)} = ${f6(M.e1)}`], ['Square and halve.', R`\tfrac12(${f6(M.e1)})^2 = ${f6(M.E1)}`], ['Difference for o2.', R`0.99 - ${f6(M.o2)} = ${f6(M.e2)}`], ['Square and halve.', R`\tfrac12(${f6(M.e2)})^2 = ${f6(M.E2)}`], ['Add.', R`E = ${f6(M.E)}`]],
      answer: `E = ${f9(M.E)} ≈ 0.298371.`,
      tg: { say: 'Kazhi, square, paadhi, add. Bracket-kulla sign E-ku mukkiyam illa (square aagudhu), aana δ-ku romba mukkiyam.', steps: ['o1-ku difference.', 'Square panni paadhi.', 'o2-ku difference.', 'Square panni paadhi.', 'Add.'], answer: `E = ${f9(M.E)} ≈ 0.298371.` } },
    check: { q: 'A student forgets the ½ and writes E = (t1 − o1)² + (t2 − o2)². What does she get?', opts: ['0.298371', '0.596742', '0.149186'], ans: 1,
      why: 'Without the ½ the error doubles: 2 × 0.298371 = 0.596742. The book formula (and the deltas of Topic 45) use ½Σ(t − o)².', hint: 'Removing ½ multiplies by 2.',
      tg: { q: 'Oru student ½-a marandhu E = (t1 − o1)² + (t2 − o2)² ezhudhuraanga. Enna varum?', why: '½ illaama error double: 2 × 0.298371 = 0.596742. Book formula (Topic 45 deltas-um) ½Σ(t − o)² use pannum.', hint: '½-a eduthaa 2-aal multiply aagum.' } } },

  { k: 'New word', t: 'Step 2 · The delta δ and the chain rule for w5', b: `
    <p class="big">How much is w5 to blame? w5 does not touch E directly. It changes net_o1, which changes out_o1, which changes E. The <b>chain rule</b> (Topic 5) multiplies the three links:</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_5} = \underbrace{\frac{\partial E}{\partial out_{o1}}}_{-(t_1 - o_1)} \cdot \underbrace{\frac{\partial out_{o1}}{\partial net_{o1}}}_{o_1(1 - o_1)} \cdot \underbrace{\frac{\partial net_{o1}}{\partial w_5}}_{out_{h1}}`)}</div>
    <table class="t"><tr><th>Link</th><th>Why</th><th>Value</th></tr>
      <tr><td>∂E/∂out_o1</td><td>derivative of ½(t1 − o1)² is −(t1 − o1)</td><td>−(0.01 − ${f6(M.o1)}) = ${f6(-M.e1)}</td></tr>
      <tr><td>∂out_o1/∂net_o1</td><td>sigmoid slope σ′ = σ(1 − σ) (Topic 36)</td><td>${f6(M.o1)} × ${f6(1 - M.o1)} = ${f6(M.s1)}</td></tr>
      <tr><td>∂net_o1/∂w5</td><td>net_o1 = w5·out_h1 + …, so the slope is out_h1</td><td>${f6(M.h1)}</td></tr>
      <tr><td><b>product</b></td><td></td><td><b>${f6(-M.e1)} × ${f6(M.s1)} × ${f6(M.h1)} = ${f6(M.g[4])}</b></td></tr></table>
    <p>The first two links belong to the neuron o1, not to w5, so we give them a name: the <b>delta</b> of o1.</p>
    <div class="fbox">${tex(R`\delta_{o1} = (t_1 - o_1)\,o_1(1 - o_1) = (${f6(M.e1)})(${f6(M.s1)}) = ${f9(M.d1)},\qquad \frac{\partial E}{\partial w_5} = -\delta_{o1}\,out_{h1}`)}</div>
    <div class="remember"><b>Read the sign:</b> δ_o1 is negative because o1 is too <b>high</b> (0.751 &gt; 0.01). So ∂E/∂w5 is positive: increasing w5 would raise the error. The update therefore <b>lowers</b> w5.</div>`,
    tb: `
    <p class="big">w5 evlo blame? w5 E-a nera thodaadhu. Adhu net_o1-a maathum, adhu out_o1-a maathum, adhu E-a maathum. <b>Chain rule</b> (Topic 5) moonu links-aiyum multiply pannum:</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w_5} = \underbrace{\frac{\partial E}{\partial out_{o1}}}_{-(t_1 - o_1)} \cdot \underbrace{\frac{\partial out_{o1}}{\partial net_{o1}}}_{o_1(1 - o_1)} \cdot \underbrace{\frac{\partial net_{o1}}{\partial w_5}}_{out_{h1}}`)}</div>
    <table class="t"><tr><th>Link</th><th>Yen</th><th>Value</th></tr>
      <tr><td>∂E/∂out_o1</td><td>½(t1 − o1)²-oda derivative −(t1 − o1)</td><td>−(0.01 − ${f6(M.o1)}) = ${f6(-M.e1)}</td></tr>
      <tr><td>∂out_o1/∂net_o1</td><td>sigmoid slope σ′ = σ(1 − σ) (Topic 36)</td><td>${f6(M.o1)} × ${f6(1 - M.o1)} = ${f6(M.s1)}</td></tr>
      <tr><td>∂net_o1/∂w5</td><td>net_o1 = w5·out_h1 + …, so slope out_h1</td><td>${f6(M.h1)}</td></tr>
      <tr><td><b>product</b></td><td></td><td><b>${f6(-M.e1)} × ${f6(M.s1)} × ${f6(M.h1)} = ${f6(M.g[4])}</b></td></tr></table>
    <p>Modhal rendu links neuron o1-oda sondham, w5-oda illa, so adhukku oru peru: o1-oda <b>delta</b>.</p>
    <div class="fbox">${tex(R`\delta_{o1} = (t_1 - o_1)\,o_1(1 - o_1) = (${f6(M.e1)})(${f6(M.s1)}) = ${f9(M.d1)},\qquad \frac{\partial E}{\partial w_5} = -\delta_{o1}\,out_{h1}`)}</div>
    <div class="remember"><b>Sign-a padinga:</b> o1 romba <b>adhigam</b> (0.751 &gt; 0.01), adhanaala δ_o1 negative. So ∂E/∂w5 positive: w5-a yetthinaa error yerum. Adhanaala update w5-a <b>kuraikkum</b>.</div>`,
    derive: { title: 'Chain rule for a hidden → output weight', steps: [
      ['E depends on w5 only through net_o1 and out_o1.', R`E = \tfrac12(t_1 - out_{o1})^2 + \tfrac12(t_2 - out_{o2})^2`], ['First link: differentiate the square (E_o2 does not contain out_o1).', R`\frac{\partial E}{\partial out_{o1}} = -(t_1 - out_{o1})`],
      ['Second link: sigmoid slope.', R`\frac{\partial out_{o1}}{\partial net_{o1}} = out_{o1}(1 - out_{o1})`], ['Third link: net_o1 = w5 out_h1 + w6 out_h2 + b2.', R`\frac{\partial net_{o1}}{\partial w_5} = out_{h1}`],
      ['Multiply and name the first two links δ_o1.', R`\frac{\partial E}{\partial w_5} = -\underbrace{(t_1 - o_1)o_1(1 - o_1)}_{\delta_{o1}}\,out_{h1}`], ['Same pattern for w6, w7, w8: (minus) delta of the receiving neuron × output of the sending neuron.', R`\frac{\partial E}{\partial w_{kj}} = -\delta_k\,out_j`]],
      tg: { title: 'Hidden → output weight-ku chain rule', steps: ['E w5-a net_o1, out_o1 vazhiya mattum dhaan saarndhirukku.', 'Modhal link: square-a differentiate pannunga (E_o2-la out_o1 illa).', 'Rendaavadhu link: sigmoid slope.', 'Moonaavadhu link: net_o1 = w5 out_h1 + w6 out_h2 + b2.', 'Multiply panni modhal rendu links-ku δ_o1 nu peru vaiyunga.', 'w6, w7, w8-kkum adhe pattern: (minus) vaangura neuron delta × anuppura neuron output.'] } },
    help: { say: 'Three links, multiplied. The first two are the delta of the output neuron; the third is the input that the weight carries.',
      words: [['Delta δ', L2s('the error signal of a neuron: (how wrong) × (how sensitive its output is)', 'neuron-oda error signal: (evlo thappu) × (output evlo sensitive)')]],
      formula: [[R`\delta_k = (t_k - o_k)o_k(1 - o_k),\quad \frac{\partial E}{\partial w_{kj}} = -\delta_k\,out_j`, L2s('output layer rule', 'output layer rule')]],
      steps: [['Error part.', R`t_1 - o_1 = ${f6(M.e1)}`], ['Slope part.', R`o_1(1 - o_1) = ${f6(M.s1)}`], ['Delta.', R`\delta_{o1} = ${f6(M.e1)} \times ${f6(M.s1)} = ${f6(M.d1)}`], ['Gradient of w5.', R`-\delta_{o1}\,out_{h1} = ${f6(-M.d1)} \times ${f6(M.h1)} = ${f6(M.g[4])}`]],
      answer: `δ_o1 = ${f9(M.d1)}, ∂E/∂w5 = ${f9(M.g[4])}.`,
      tg: { say: 'Moonu links, multiply. Modhal rendu output neuron-oda delta; moonaavadhu weight kondu varra input.', steps: ['Error part.', 'Slope part.', 'Delta.', 'w5-oda gradient.'], answer: `δ_o1 = ${f9(M.d1)}, ∂E/∂w5 = ${f9(M.g[4])}.` } },
    check: { q: 'Which factor in ∂E/∂w5 comes from the sigmoid?', opts: ['−(t1 − o1)', 'o1(1 − o1)', 'out_h1'], ans: 1,
      why: 'σ′(net) = σ(1 − σ) = o1(1 − o1) = 0.186816. −(t1 − o1) comes from the squared error and out_h1 from net_o1 = w5·out_h1 + ….', hint: 'σ′ = σ(1 − σ).',
      tg: { q: '∂E/∂w5-la endha factor sigmoid-la irundhu varudhu?', why: 'σ′(net) = σ(1 − σ) = o1(1 − o1) = 0.186816. −(t1 − o1) squared error-la irundhu, out_h1 net_o1 = w5·out_h1 + …-la irundhu.', hint: 'σ′ = σ(1 − σ).' } } },

  { k: 'New word', t: 'Step 3 · The backward pass: new w5, w6, w7, w8', b: `
    ${wordBox('Backward pass (backpropagation)', 'After the forward pass we walk backwards: first find the delta of each output neuron, then use those deltas to find the delta of each hidden neuron. Every weight\'s gradient is (minus) the delta at its arrow head times the value at its tail.', `${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}, ${T(R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\delta_k`)}, ${T(R`\frac{\partial E}{\partial w} = -\delta_{head}\cdot out_{tail}`)}.`, 'It gives all 8 gradients in one sweep, reusing the forward values: that is why a network with millions of weights can be trained at all.', { plain: 'Forward pass-ku appuram pinnaadi nadakkrom: modhalla ovvoru output neuron-oda delta, appuram andha deltas vechu ovvoru hidden neuron-oda delta. Ovvoru weight-oda gradient = (minus) adhoda arrow head-la irukura delta × tail-la irukura value.', ml: 'Ore sweep-la 8 gradients-um kudukkum, forward values-a thirumba use panni: adhanaala dhaan kodi weights irukura network-aiyum train panna mudiyudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="backward"></div>
    <p>${L2s(`Output layer first. δ_o1 = (0.01 − ${f6(M.o1)}) × ${f6(M.s1)} = <b>${f6(M.d1)}</b> and δ_o2 = (0.99 − ${f6(M.o2)}) × ${f6(M.s2)} = <b>${f6(M.d2)}</b>. Each gradient is −δ × out_h; each new weight is w − 0.5 × gradient:`, `Modhalla output layer. δ_o1 = (0.01 − ${f6(M.o1)}) × ${f6(M.s1)} = <b>${f6(M.d1)}</b>, δ_o2 = (0.99 − ${f6(M.o2)}) × ${f6(M.s2)} = <b>${f6(M.d2)}</b>. Ovvoru gradient-um −δ × out_h; ovvoru pudhu weight-um w − 0.5 × gradient:`)}</p>
    ${OUTW_TABLE(true)}
    <p>${L2s('w5 and w6 go <b>down</b> (o1 was too high); w7 and w8 go <b>up</b> (o2 was too low). <b>Do not use these new values yet</b>: the hidden layer still needs the old w5…w8.', 'w5, w6 <b>kuraiyudhu</b> (o1 romba adhigam); w7, w8 <b>yerudhu</b> (o2 romba kammi). <b>Indha pudhu values-a ippove use pannaadheenga</b>: hidden layer-ku innum pazhaya w5…w8 venum.')}</p>`,
    help: { say: 'Two deltas, four gradients, four updates. The sign of δ tells the direction; the size of out_h tells how much.',
      formula: [[R`w_{kj}^{+} = w_{kj} - \eta\frac{\partial E}{\partial w_{kj}} = w_{kj} + \eta\,\delta_k\,out_j`, L2s('output layer update', 'output layer update')]],
      steps: [['δ_o2.', R`(0.99 - ${f6(M.o2)}) \times ${f6(M.o2)}(1 - ${f6(M.o2)}) = ${f6(M.e2)} \times ${f6(M.s2)} = ${f6(M.d2)}`], ['w5.', R`0.40 - 0.5(${f6(M.g[4])}) = ${f6(M.nw[4])}`], ['w6.', R`0.45 - 0.5(${f6(M.g[5])}) = ${f6(M.nw[5])}`], ['w7.', R`0.50 - 0.5(${f6(M.g[6])}) = ${f6(M.nw[6])}`], ['w8.', R`0.55 - 0.5(${f6(M.g[7])}) = ${f6(M.nw[7])}`]],
      answer: `New w5…w8 = ${M.nw.slice(4).map(f6).join(', ')} (kept aside until the hidden layer is done).`,
      tg: { say: 'Rendu deltas, naalu gradients, naalu updates. δ-oda sign direction-a sollum; out_h-oda size evlo nu sollum.', steps: ['δ_o2.', 'w5.', 'w6.', 'w7.', 'w8.'], answer: `Pudhu w5…w8 = ${M.nw.slice(4).map(f6).join(', ')} (hidden layer mudiyura varaikkum thaniyaa vechukkonga).` } },
    check: { q: 'Why does w7 increase while w5 decreases?', opts: [['w7 is larger than w5', 'w7, w5-a vida periyadhu'], ['o2 is below its target (δ_o2 > 0) while o1 is above its target (δ_o1 < 0)', 'o2 target-ku keezha (δ_o2 > 0), o1 target-ku mela (δ_o1 < 0)'], ['η is different for each weight', 'ovvoru weight-kkum η vera']], ans: 1,
      why: 'Δw = η·δ·out_h and out_h > 0, so the sign of Δw is the sign of δ. δ_o2 = +0.038098 (o2 = 0.773 < 0.99): push o2 up. δ_o1 = −0.138499 (o1 = 0.751 > 0.01): push o1 down.', hint: 'Look at the sign of each delta.',
      tg: { q: 'w5 kuraiyumbodhu w7 yen yerudhu?', why: 'Δw = η·δ·out_h, out_h > 0, so Δw sign = δ sign. δ_o2 = +0.038098 (o2 = 0.773 < 0.99): o2-a mela thallu. δ_o1 = −0.138499 (o1 = 0.751 > 0.01): o1-a keezha thallu.', hint: 'Ovvoru delta-oda sign-a paarunga.' } } },

  { k: 'Worked example', t: 'Step 4 · Hidden deltas: the blame flows back (with the OLD weights)', b: `
    <p class="big">h1 has no target, so we cannot write (t − out_h1). But h1 feeds <b>both</b> outputs: through w5 to o1 and through w7 to o2. Its blame is the sum of the blame it passed on, times its own sigmoid slope.</p>
    <div class="fbox">${tex(R`\delta_{h1} = out_{h1}(1 - out_{h1})\,\big(w_5\,\delta_{o1} + w_7\,\delta_{o2}\big)`)}</div>
    <table class="t"><tr><th>Piece</th><th>h1</th><th>h2</th></tr>
      <tr><td>Σ w·δ (OLD weights)</td><td>0.40 × ${p6(M.d1)} + 0.50 × ${f6(M.d2)} = ${f9(M.S1)}</td><td>0.45 × ${p6(M.d1)} + 0.55 × ${f6(M.d2)} = ${f9(M.S2)}</td></tr>
      <tr><td>out(1 − out)</td><td>${f6(M.h1)} × ${f6(1 - M.h1)} = ${f9(M.r1)}</td><td>${f6(M.h2)} × ${f6(1 - M.h2)} = ${f9(M.r2)}</td></tr>
      <tr><td><b>δ</b></td><td><b>${f9(M.dh1)}</b></td><td><b>${f9(M.dh2)}</b></td></tr></table>
    <ul class="pts">
      <li><b>Why the OLD w5…w8?</b> The gradient is the slope of E at the point where we did the forward pass. All 8 derivatives must be taken at that same point, so every delta uses the weights that produced o1 and o2. Updating first and then using the new w5, w7 mixes two different networks.</li>
      <li>Both hidden deltas are <b>negative</b>: the big negative δ_o1 (o1 far too high) wins over the small positive δ_o2.</li>
      <li>They are about 15 times smaller than δ_o1: the blame passed back is multiplied by a weight (&lt; 1) and by another sigmoid slope (≤ 0.25). This shrinking is the start of the vanishing gradient (Topic 36).</li>
    </ul>`,
    tb: `
    <p class="big">h1-ku target illa, so (t − out_h1) ezhudha mudiyaadhu. Aana h1 <b>rendu</b> outputs-kkum anuppudhu: w5 vazhiya o1-ku, w7 vazhiya o2-ku. Adhoda blame = adhu anuppuna blame-oda sum × adhoda sigmoid slope.</p>
    <div class="fbox">${tex(R`\delta_{h1} = out_{h1}(1 - out_{h1})\,\big(w_5\,\delta_{o1} + w_7\,\delta_{o2}\big)`)}</div>
    <table class="t"><tr><th>Piece</th><th>h1</th><th>h2</th></tr>
      <tr><td>Σ w·δ (PAZHAYA weights)</td><td>0.40 × ${p6(M.d1)} + 0.50 × ${f6(M.d2)} = ${f9(M.S1)}</td><td>0.45 × ${p6(M.d1)} + 0.55 × ${f6(M.d2)} = ${f9(M.S2)}</td></tr>
      <tr><td>out(1 − out)</td><td>${f6(M.h1)} × ${f6(1 - M.h1)} = ${f9(M.r1)}</td><td>${f6(M.h2)} × ${f6(1 - M.h2)} = ${f9(M.r2)}</td></tr>
      <tr><td><b>δ</b></td><td><b>${f9(M.dh1)}</b></td><td><b>${f9(M.dh2)}</b></td></tr></table>
    <ul class="pts">
      <li><b>Yen PAZHAYA w5…w8?</b> Gradient = forward pass panna point-la E-oda slope. 8 derivatives-um adhe point-la edukkanum, so ovvoru delta-vum o1, o2-a kudutha weights-a dhaan use pannanum. Modhalla update panni pudhu w5, w7 use panna rendu vera networks-a kalakkura maadhiri.</li>
      <li>Rendu hidden deltas-um <b>negative</b>: periya negative δ_o1 (o1 romba adhigam) chinna positive δ_o2-a jeyikkudhu.</li>
      <li>Ivai δ_o1-a vida kittatthatta 15 madangu chinnadhu: pinnaadi pogura blame oru weight (&lt; 1)-aalum innoru sigmoid slope (≤ 0.25)-aalum multiply aagudhu. Indha surukkam dhaan vanishing gradient-oda start (Topic 36).</li>
    </ul>`,
    derive: { title: 'Chain rule for an input → hidden weight (w1)', steps: [
      ['w1 changes net_h1, which changes out_h1, which changes BOTH outputs.', R`\frac{\partial E}{\partial w_1} = \frac{\partial E}{\partial out_{h1}}\cdot\frac{\partial out_{h1}}{\partial net_{h1}}\cdot\frac{\partial net_{h1}}{\partial w_1}`],
      ['E reaches out_h1 through o1 and through o2: add the two paths.', R`\frac{\partial E}{\partial out_{h1}} = \frac{\partial E}{\partial net_{o1}}\frac{\partial net_{o1}}{\partial out_{h1}} + \frac{\partial E}{\partial net_{o2}}\frac{\partial net_{o2}}{\partial out_{h1}}`],
      ['∂E/∂net_o = −δ_o, and net_o1 = w5 out_h1 + …, net_o2 = w7 out_h1 + ….', R`\frac{\partial E}{\partial out_{h1}} = -(\delta_{o1}w_5 + \delta_{o2}w_7)`],
      ['Sigmoid slope of h1 and the last link.', R`\frac{\partial out_{h1}}{\partial net_{h1}} = out_{h1}(1 - out_{h1}),\quad \frac{\partial net_{h1}}{\partial w_1} = x_1`],
      ['Name the hidden delta.', R`\delta_{h1} = out_{h1}(1 - out_{h1})(w_5\delta_{o1} + w_7\delta_{o2}),\quad \frac{\partial E}{\partial w_1} = -\delta_{h1}x_1`],
      ['Numbers.', R`\delta_{h1} = ${f6(M.r1)} \times ${p6(M.S1)} = ${f9(M.dh1)}`]],
      tg: { title: 'Input → hidden weight (w1)-ku chain rule', steps: ['w1 net_h1-a maathum, adhu out_h1-a maathum, adhu RENDU outputs-aiyum maathum.', 'E out_h1-a o1 vazhiyaavum o2 vazhiyaavum adaiyudhu: rendu paths-aiyum add pannunga.', '∂E/∂net_o = −δ_o, net_o1 = w5 out_h1 + …, net_o2 = w7 out_h1 + ….', 'h1-oda sigmoid slope, kadaisi link.', 'Hidden delta-ku peru vaiyunga.', 'Numbers.'] } },
    help: { say: 'A hidden neuron collects the deltas of the neurons it feeds, weighted by the (old) connecting weights, and multiplies by its own slope.',
      formula: [[R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\,\delta_k`, L2s('hidden delta (Topic 45)', 'hidden delta (Topic 45)')]],
      steps: [['Collected blame for h1.', R`0.40(${f6(M.d1)}) + 0.50(${f6(M.d2)}) = ${f6(M.S1)}`], ['Slope of h1.', R`${f6(M.h1)}(1 - ${f6(M.h1)}) = ${f6(M.r1)}`], ['δ_h1.', R`${f6(M.r1)} \times ${p6(M.S1)} = ${f9(M.dh1)}`], ['Collected blame for h2.', R`0.45(${f6(M.d1)}) + 0.55(${f6(M.d2)}) = ${f6(M.S2)}`], ['δ_h2.', R`${f6(M.r2)} \times ${p6(M.S2)} = ${f9(M.dh2)}`]],
      answer: `δ_h1 = ${f9(M.dh1)}, δ_h2 = ${f9(M.dh2)}.`,
      tg: { say: 'Hidden neuron adhu anuppura neurons-oda deltas-a (pazhaya) inaikkura weights-aal weight panni serththu, adhoda slope-aal multiply pannum.', steps: ['h1-ku serndha blame.', 'h1 slope.', 'δ_h1.', 'h2-ku serndha blame.', 'δ_h2.'], answer: `δ_h1 = ${f9(M.dh1)}, δ_h2 = ${f9(M.dh2)}.` } },
    check: { q: 'For δ_h2 we need Σ w·δ. Which weights?', opts: [['w5 and w7', 'w5, w7'], ['w6 and w8 (old values 0.45 and 0.55)', 'w6, w8 (pazhaya values 0.45, 0.55)'], ['w6 and w8 (new values 0.408666 and 0.561370)', 'w6, w8 (pudhu values 0.408666, 0.561370)']], ans: 1,
      why: 'h2 sends its output through w6 (to o1) and w8 (to o2). All deltas are taken at the same point, so we use the old values: 0.45(−0.138499) + 0.55(0.038098) = −0.041370.', hint: 'Which weights leave h2, and which network produced o1, o2?',
      tg: { q: 'δ_h2-ku Σ w·δ venum. Endha weights?', why: 'h2 w6 (o1-ku), w8 (o2-ku) vazhiya anuppudhu. Ella deltas-um adhe point-la, so pazhaya values: 0.45(−0.138499) + 0.55(0.038098) = −0.041370.', hint: 'h2-la irundhu endha weights pogudhu, o1, o2-a endha network kuduthuchu?' } } },

  { k: 'Worked example', t: 'Step 5 · New w1, w2, w3, w4', b: `
    <p class="big">Same rule as before: gradient = −(delta at the arrow head) × (value at the tail). For w1…w4 the tail is an <b>input</b> x1 or x2.</p>
    ${HIDW_TABLE(true)}
    <div class="fbox">${tex(R`w_1^{+} = 0.15 - 0.5\,(${f9(M.g[0])}) = ${f9(M.nw[0])}`)}</div>
    <ul class="pts">
      <li>All four hidden weights change only in the 4th decimal: δ_h is small and the inputs 0.05, 0.10 are small. w5…w8 changed in the 2nd decimal.</li>
      <li>w2 changes exactly twice as much as w1 because x2 = 2·x1 (same δ_h1). Likewise w4 = 2 × the change of w3. A quick check in the exam!</li>
      <li>Now, and only now, all 8 weights are replaced at once.</li>
    </ul>`,
    tb: `
    <p class="big">Munnaadi maadhiriye rule: gradient = −(arrow head-la delta) × (tail-la value). w1…w4-ku tail oru <b>input</b> x1 illa x2.</p>
    ${HIDW_TABLE(false)}
    <div class="fbox">${tex(R`w_1^{+} = 0.15 - 0.5\,(${f9(M.g[0])}) = ${f9(M.nw[0])}`)}</div>
    <ul class="pts">
      <li>Naalu hidden weights-um 4th decimal-la mattum maarudhu: δ_h chinnadhu, inputs 0.05, 0.10-um chinnadhu. w5…w8 2nd decimal-la maaruchu.</li>
      <li>x2 = 2·x1 (adhe δ_h1), so w2 sariyaa w1-a vida rendu madangu maarudhu. Adhe maadhiri w4 maatram = 2 × w3 maatram. Exam-la quick check!</li>
      <li>Ippo dhaan, 8 weights-um ore nerathula replace aagudhu.</li>
    </ul>`,
    help: { say: 'Multiply each hidden delta by the input on that weight, change the sign, then step against it.',
      formula: [[R`\frac{\partial E}{\partial w_{ji}} = -\delta_j\,x_i,\qquad w_{ji}^{+} = w_{ji} + \eta\,\delta_j\,x_i`, L2s('input → hidden update', 'input → hidden update')]],
      steps: [['w1.', R`0.15 + 0.5(${f9(M.dh1)})(0.05) = ${f9(M.nw[0])}`], ['w2.', R`0.20 + 0.5(${f9(M.dh1)})(0.10) = ${f9(M.nw[1])}`], ['w3.', R`0.25 + 0.5(${f9(M.dh2)})(0.05) = ${f9(M.nw[2])}`], ['w4.', R`0.30 + 0.5(${f9(M.dh2)})(0.10) = ${f9(M.nw[3])}`]],
      answer: `New w1…w4 = ${M.nw.slice(0, 4).map(f9).join(', ')}.`,
      tg: { say: 'Ovvoru hidden delta-vaiyum andha weight-la irukura input-aal multiply panni, sign maathi, adhukku ethira step pannunga.', steps: ['w1.', 'w2.', 'w3.', 'w4.'], answer: `Pudhu w1…w4 = ${M.nw.slice(0, 4).map(f9).join(', ')}.` } },
    check: { q: 'The change in w2 is exactly twice the change in w1. Why?', opts: [['w2 is larger than w1', 'w2, w1-a vida periyadhu'], ['both use δ_h1, and x2 = 0.10 is twice x1 = 0.05', 'rendum δ_h1 use pannum, x2 = 0.10 = 2 × x1'], ['η doubles for the second input', 'rendaavadhu input-ku η double']], ans: 1,
      why: 'Δw1 = η·δ_h1·x1 and Δw2 = η·δ_h1·x2. Same η and δ_h1, and x2 = 2x1, so Δw2 = 2Δw1 (the gradients are 0.000438568 and 0.000877135).', hint: 'Compare the two update formulas term by term.',
      tg: { q: 'w2 maatram sariyaa w1 maatram-oda rendu madangu. Yen?', why: 'Δw1 = η·δ_h1·x1, Δw2 = η·δ_h1·x2. Adhe η, δ_h1, x2 = 2x1, so Δw2 = 2Δw1 (gradients 0.000438568, 0.000877135).', hint: 'Rendu update formulas-aiyum term by term compare pannunga.' } } },

  { k: 'New word', t: 'Step 6 · Forward again: did the error fall?', b: `
    ${wordBox('Iteration (training step)', 'One forward pass, one backward pass and one update of all weights. Then the next iteration starts with the new weights. Training = doing this again and again until the error is small enough.', `${T(R`w^{(k+1)} = w^{(k)} - \eta\,\nabla E\big(w^{(k)}\big)`)}; with one training example, one iteration = one epoch.`, 'A real network does thousands of iterations over its whole data set (Topic 47 makes them faster with momentum and adaptive η).', { plain: 'Oru forward pass, oru backward pass, ella weights-kkum oru update. Appuram adutha iteration pudhu weights-oda start aagum. Training = error podhum alavu chinnadha aagura varaikkum idha thirumba thirumba panradhu.', ml: 'Real network adhoda mottha data mela aayirakkanakkaana iterations pannum (Topic 47 momentum, adaptive η vechu adha vegamaakkum).' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="errcurve"></div>
    <p>${L2s(`With the 8 new weights the forward pass gives out_o1 = ${f6(M1.o1)}, out_o2 = ${f6(M1.o2)} and E = <b>${f9(M1.E)}</b>, down from ${f9(M.E)} (a fall of ${f6(M.E - M1.E)}). Small, but in the right direction. Repeating the step: E = ${f6(fastE(BASE, 0.5, 10))} after 10 iterations, ${f6(fastE(BASE, 0.5, 100))} after 100, ${f6(fastE(BASE, 0.5, 1000))} after 1000, and <b>0.000035102</b> after 10 000 (our Python code: 3.510188 × 10⁻⁵), with outputs 0.015914 and 0.984064, very close to the targets 0.01 and 0.99.`, `8 pudhu weights-oda forward pass out_o1 = ${f6(M1.o1)}, out_o2 = ${f6(M1.o2)}, E = <b>${f9(M1.E)}</b> kudukkudhu, ${f9(M.E)}-la irundhu kuraindhadhu (${f6(M.E - M1.E)} kuraivu). Chinnadhu, aana sariyaana direction. Step-a thirumba thirumba pannaa: 10 iterations-ku appuram E = ${f6(fastE(BASE, 0.5, 10))}, 100-ku ${f6(fastE(BASE, 0.5, 100))}, 1000-ku ${f6(fastE(BASE, 0.5, 1000))}, 10 000-ku <b>0.000035102</b> (namma Python code: 3.510188 × 10⁻⁵), outputs 0.015914, 0.984064 — targets 0.01, 0.99-ku romba pakkam.`)}</p>`,
    help: { say: 'The last part of the exam answer: plug the new weights in, redo the forward pass and show that E decreased.',
      formula: [[R`E^{+} = \tfrac12(t_1 - o_1^{+})^2 + \tfrac12(t_2 - o_2^{+})^2`, L2s('error with the new weights', 'pudhu weights-oda error')]],
      steps: [['New hidden outputs.', R`out_{h1}^{+} = ${f6(M1.h1)},\ out_{h2}^{+} = ${f6(M1.h2)}`], ['New outputs.', R`o_1^{+} = ${f6(M1.o1)},\ o_2^{+} = ${f6(M1.o2)}`], ['New error.', R`E^{+} = ${f6(M1.E1)} + ${f6(M1.E2)} = ${f6(M1.E)}`], ['Change.', R`${f6(M.E)} - ${f6(M1.E)} = ${f6(M.E - M1.E)}`], ['After 10 000 iterations.', R`E \approx 0.000035102`]],
      answer: `E falls from ${f6(M.E)} to ${f6(M1.E)} in one iteration, and to 0.000035 after 10 000.`,
      tg: { say: 'Exam answer-oda kadaisi part: pudhu weights podunga, forward pass thirumba pannunga, E kuraindhadhu nu kaattunga.', steps: ['Pudhu hidden outputs.', 'Pudhu outputs.', 'Pudhu error.', 'Maatram.', '10 000 iterations-ku appuram.'], answer: `Oru iteration-la E ${f6(M.E)}-la irundhu ${f6(M1.E)}-ku, 10 000-ku appuram 0.000035-ku kuraiyudhu.` } },
    check: { q: 'After one iteration E went from 0.298371 to 0.291028. What does that tell you?', opts: [['The update was wrong: it should reach 0 at once', 'Update thappu: udane 0 aaganum'], ['The weights moved downhill on the error surface; many more iterations are needed', 'Weights error surface-la keezha nagarndhuchu; innum pala iterations venum'], ['η must be 0', 'η 0-aa irukkanum']], ans: 1,
      why: 'Gradient descent takes a small step downhill each time. One step lowers E a little (by 0.007343); 10 000 steps bring it to 0.000035.', hint: 'Each iteration is one small step.',
      tg: { q: 'Oru iteration-ku appuram E 0.298371-la irundhu 0.291028 aachu. Idhu enna solludhu?', why: 'Gradient descent ovvoru thadavaiyum keezha oru chinna step. Oru step E-a konjam kuraikkum (0.007343); 10 000 steps 0.000035-ku kondu varum.', hint: 'Ovvoru iteration-um oru chinna step.' } } },

  { k: 'Second example', t: 'A quick 2-2-1 exam question (with biases that learn)', b: `
    <p class="big">A shorter question that often comes for 8 or 13 marks (binary sigmoid, XOR-style input). Input <b>x = (0, 1)</b>, target <b>t = 1</b>, <b>η = 0.25</b>. Weights: to h1: v11 = 0.6, v21 = −0.1, bias v01 = 0.3; to h2: v12 = −0.3, v22 = 0.4, bias v02 = 0.5; to y: w1 = 0.4, w2 = 0.1, bias w0 = −0.2. Here the <b>biases are updated too</b>: a bias is a weight whose input is always 1.</p>
    ${EX2_TABLE(true)}
    <ul class="pts"><li>x1 = 0, so v11 and v12 do not change at all (Δv = η·δ·0 = 0).</li>
      <li>One output, so each hidden delta has only one term: δ_j = δ_k·w_j·z_j(1 − z_j).</li>
      <li>The error falls from ${f4(X1.E)} to ${f4(X1n.E)} after one step.</li></ul>`,
    tb: `
    <p class="big">8 illa 13 marks-ku adikkadi varra chinna question (binary sigmoid, XOR-style input). Input <b>x = (0, 1)</b>, target <b>t = 1</b>, <b>η = 0.25</b>. Weights: h1-ku: v11 = 0.6, v21 = −0.1, bias v01 = 0.3; h2-ku: v12 = −0.3, v22 = 0.4, bias v02 = 0.5; y-ku: w1 = 0.4, w2 = 0.1, bias w0 = −0.2. Inga <b>biases-um update aagum</b>: bias = input eppovum 1 aana oru weight.</p>
    ${EX2_TABLE(false)}
    <ul class="pts"><li>x1 = 0, so v11, v12 konjam kooda maaraadhu (Δv = η·δ·0 = 0).</li>
      <li>Oru output dhaan, so ovvoru hidden delta-vukkum oru term mattum: δ_j = δ_k·w_j·z_j(1 − z_j).</li>
      <li>Oru step-ku appuram error ${f4(X1.E)}-la irundhu ${f4(X1n.E)}-ku kuraiyudhu.</li></ul>`,
    help: { say: 'Same three moves on a smaller net. Treat each bias as a weight with input 1.',
      formula: [[R`\delta_k = (t - y)y(1 - y),\ \ \delta_j = \delta_k w_j z_j(1 - z_j),\ \ \Delta w_j = \eta\delta_k z_j,\ \ \Delta v_{ij} = \eta\delta_j x_i`, L2s('2-2-1 rules (bias: input 1)', '2-2-1 rules (bias: input 1)')]],
      steps: [['Hidden.', R`z_1 = \sigma(0.2) = ${f4(X1.z1)},\ z_2 = \sigma(0.9) = ${f4(X1.z2)}`], ['Output.', R`y_{in} = -0.2 + 0.4(${f4(X1.z1)}) + 0.1(${f4(X1.z2)}) = ${f4(X1.yi)},\ y = ${f4(X1.y)}`], ['Output delta.', R`\delta_k = (1 - ${f4(X1.y)})(${f4(X1.y)})(${f4(1 - X1.y)}) = ${f4(X1.dk)}`], ['Output weights.', R`w_1 = 0.4 + 0.25(${f4(X1.dk)})(${f4(X1.z1)}) = ${f4(X1.n.w1)},\ w_2 = ${f4(X1.n.w2)},\ w_0 = ${f4(X1.n.w0)}`], ['Hidden deltas.', R`\delta_1 = ${f4(X1.dk)}(0.4)(${f4(X1.z1 * (1 - X1.z1))}) = ${f4(X1.d1)},\ \delta_2 = ${(Math.round(X1.d2 * 1e5) / 1e5).toFixed(5)}`], ['Hidden weights.', R`v_{21} = -0.1 + 0.25(${f4(X1.d1)}) = ${f4(X1.n.v21)},\ v_{01} = ${f4(X1.n.v01)},\ v_{22} = ${f4(X1.n.v22)},\ v_{02} = ${f4(X1.n.v02)}`]],
      answer: `y = ${f4(X1.y)}, δ_k = ${f4(X1.dk)}; new w1 = ${f4(X1.n.w1)}, w2 = ${f4(X1.n.w2)}, w0 = ${f4(X1.n.w0)}; E: ${f4(X1.E)} → ${f4(X1n.E)}.`,
      tg: { say: 'Chinna net-la adhe moonu moves. Ovvoru bias-aiyum input 1 irukura weight-aa nenachukkonga.', steps: ['Hidden.', 'Output.', 'Output delta.', 'Output weights.', 'Hidden deltas.', 'Hidden weights.'], answer: `y = ${f4(X1.y)}, δ_k = ${f4(X1.dk)}; pudhu w1 = ${f4(X1.n.w1)}, w2 = ${f4(X1.n.w2)}, w0 = ${f4(X1.n.w0)}; E: ${f4(X1.E)} → ${f4(X1n.E)}.` } },
    check: { q: 'In this example x1 = 0. What is the change in v11?', opts: ['0', '0.0029', '0.0164'], ans: 0,
      why: 'Δv11 = η·δ_1·x1 = 0.25 × 0.0118 × 0 = 0. A weight whose input is 0 had no effect on the output, so it gets no blame.', hint: 'The input x1 is a factor of the update.',
      tg: { q: 'Indha example-la x1 = 0. v11-oda maatram enna?', why: 'Δv11 = η·δ_1·x1 = 0.25 × 0.0118 × 0 = 0. Input 0 aana weight output-a baadhikkala, so adhukku blame illa.', hint: 'Input x1 update-la oru factor.' } } },

  { k: 'Exam answer', t: 'How to write a 13-mark backpropagation answer', b: `
    <p class="big">Examiners give marks for <b>steps</b>, not just the final weights. Follow this layout and you collect marks even if one number slips.</p>
    ${EXAM_LAYOUT(true)}
    <ul class="pts">
      <li>For every quantity write: <b>formula → numbers substituted → value</b>. Example: ${T(R`\delta_{o1} = (t_1 - o_1)o_1(1 - o_1) = (0.01 - 0.751365)(0.751365)(0.248635) = -0.138499`)}.</li>
      <li>Write the chain rule for <b>one</b> weight of each layer in full (w5 and w1); for the others write "similarly" and give the table.</li>
      <li>Draw a box around the final table of new weights and the new error.</li>
      <li>Keep 6 decimals (or as many as the question uses) and do not round out_h1, out_h2 before the end.</li>
      <li>Time: about 20 minutes. Practise with the step-through calculator in the Maths lab.</li>
    </ul>`,
    tb: `
    <p class="big">Examiners final weights-ku mattum illa, <b>steps</b>-ku marks kudukkuvaanga. Indha layout follow pannunga; oru number thappinaalum marks kidaikkum.</p>
    ${EXAM_LAYOUT(false)}
    <ul class="pts">
      <li>Ovvoru alavukkum ezhudhunga: <b>formula → numbers podradhu → value</b>. Example: ${T(R`\delta_{o1} = (t_1 - o_1)o_1(1 - o_1) = (0.01 - 0.751365)(0.751365)(0.248635) = -0.138499`)}.</li>
      <li>Ovvoru layer-layum <b>oru</b> weight-ku (w5, w1) chain rule-a full-aa ezhudhunga; mathadhukku "similarly" nu ezhudhi table kudunga.</li>
      <li>Pudhu weights-oda final table, pudhu error-ku box podunga.</li>
      <li>6 decimals vechukkonga (illa question use pannura alavu), out_h1, out_h2-a kadaisi varaikkum round pannaadheenga.</li>
      <li>Time: kittatthatta 20 minutes. Maths lab-la step-through calculator-oda practise pannunga.</li>
    </ul>`,
    help: { say: 'Six blocks: diagram, forward, error, output layer, hidden layer, check. The mark split is 1 + 3 + 1 + 3 + 3 + 2 = 13.',
      steps: [['Blocks 1–3 (diagram, forward pass, error).', R`1 + 3 + 1 = 5\ \text{marks}`], ['Block 4 (output layer).', R`3\ \text{marks}`], ['Block 5 (hidden layer).', R`3\ \text{marks}`], ['Block 6 (new weights + new error).', R`2\ \text{marks}`]],
      answer: '13 marks = 1 + 3 + 1 + 3 + 3 + 2. The two backward blocks together carry 6 marks.',
      tg: { say: 'Aaru blocks: diagram, forward, error, output layer, hidden layer, check. Mark split 1 + 3 + 1 + 3 + 3 + 2 = 13.', steps: ['Blocks 1–3 (diagram, forward pass, error).', 'Block 4 (output layer).', 'Block 5 (hidden layer).', 'Block 6 (pudhu weights + pudhu error).'], answer: '13 marks = 1 + 3 + 1 + 3 + 3 + 2. Rendu backward blocks serndhu 6 marks.' } },
    check: { q: 'Which part of the answer is most often skipped, yet carries 2 marks?', opts: [['Drawing the network', 'Network varaiyuradhu'], ['The forward pass again with the new weights (showing E decreased)', 'Pudhu weights-oda thirumba forward pass (E kuraindhadhu nu kaattuvadhu)'], ['Writing the sigmoid formula', 'Sigmoid formula ezhudhuradhu']], ans: 1,
      why: 'The last block (new weights table + new error 0.291028 < 0.298371) proves the step worked. Many students stop after the updates and lose it.', hint: 'What shows that training improved the network?',
      tg: { q: 'Answer-la adikkadi skip aagura, aana 2 marks irukura part edhu?', why: 'Kadaisi block (pudhu weights table + pudhu error 0.291028 < 0.298371) step work aachu nu prove pannum. Neraya students updates-oda niruthi adha izhakkuraanga.', hint: 'Training network-a better aakkuchu nu edhu kaattum?' } } },

  { k: 'Watch out', t: 'Common arithmetic mistakes (and what they cost)', b: `
    <p class="big">Each row redoes one part of the example with a typical slip. Compare the wrong number with the right one: most slips change the answer in the 2nd or 3rd decimal, so the examiner spots them at once.</p>
    ${MIS_TABLE(true)}
    <ul class="pts">
      <li><b>Updated weights too early:</b> compute δ_h1, δ_h2 <b>before</b> you replace w5…w8 (or keep the old values in a separate column).</li>
      <li><b>Forgetting the derivative:</b> δ always has the slope factor o(1 − o) or out(1 − out). Without it every gradient is about 5 times too big.</li>
      <li><b>Sign errors:</b> with δ = (t − o)o(1 − o) the update is <b>w + ηδ·in</b>; with ∂E/∂w it is <b>w − η∂E/∂w</b>. Mixing them sends the weight uphill and the error <b>rises</b>.</li>
      <li><b>net vs out:</b> the tail value in a gradient is the <b>output</b> of the previous neuron (out_h1 = 0.593270), never its net input.</li>
    </ul>`,
    tb: `
    <p class="big">Ovvoru row-um example-oda oru part-a vazhakkamaana oru slip-oda thirumba pannudhu. Thappu number-a sari number-oda compare pannunga: perumbaalum slips answer-a 2nd illa 3rd decimal-la maathum, so examiner udane kandupidippaanga.</p>
    ${MIS_TABLE(false)}
    <ul class="pts">
      <li><b>Seekiram update aana weights:</b> w5…w8-a replace panradhukku <b>munnaadi</b> δ_h1, δ_h2 kandupidinga (illa pazhaya values-a thani column-la vechukkonga).</li>
      <li><b>Derivative-a marakkuradhu:</b> δ-la eppovum slope factor o(1 − o) illa out(1 − out) irukkum. Adhu illaama ovvoru gradient-um kittatthatta 5 madangu periyadhu.</li>
      <li><b>Sign thappu:</b> δ = (t − o)o(1 − o)-na update <b>w + ηδ·in</b>; ∂E/∂w-na <b>w − η∂E/∂w</b>. Rendaiyum kalakkinaa weight mela pogum, error <b>yerum</b>.</li>
      <li><b>net vs out:</b> gradient-la tail value = munnaadi neuron-oda <b>output</b> (out_h1 = 0.593270), adhoda net input eppovum illa.</li>
    </ul>`,
    help: { say: 'Three slips cause most lost marks: updated weights too early, a missing o(1 − o), and a flipped sign. Each one has a tell-tale wrong number.',
      steps: [['Updated w5, w7 in δ_h1.', R`${f6(M.nw[4])}(${f6(M.d1)}) + ${f6(M.nw[6])}(${f6(M.d2)}) = ${f6(MIS.S)} \ne ${f6(M.S1)}`], ['No derivative in δ_o1.', R`\delta_{o1} = ${f6(MIS.noDer)} \Rightarrow w_5 = ${f6(MIS.noDerW)}`], ['Sign flipped.', R`w_5 = 0.40 + 0.5(${f6(M.g[4])}) = ${f6(MIS.signW)},\ E \uparrow ${f6(MIS.signE)}`], ['Correct.', R`w_5 = ${f6(M.nw[4])},\ E \downarrow ${f6(MIS.rightE)}\ (\text{only } w_5 \text{ changed})`]],
      answer: 'If your w5 is not 0.358916, check these three things first.',
      tg: { say: 'Moonu slips dhaan perumbaalum marks-a izhakka vaikkudhu: seekiram update aana weights, o(1 − o) illaadhadhu, sign maarinadhu. Ovvonnukkum oru adayaala thappu number irukku.', steps: ['δ_h1-la update aana w5, w7.', 'δ_o1-la derivative illa.', 'Sign maaruchu.', 'Sari.'], answer: 'Unga w5 0.358916 illa-na, modhalla indha moonaiyum check pannunga.' } },
    check: { q: 'A student gets new w5 = 0.441084. Which mistake did he make?', opts: [['Forgot o(1 − o)', 'o(1 − o)-a marandhaar'], ['Added η·∂E/∂w instead of subtracting it (sign error)', 'η·∂E/∂w-a kazhikkaama add pannaar (sign thappu)'], ['Used the new w7', 'Pudhu w7 use pannaar']], ans: 1,
      why: '0.40 + 0.5 × 0.082167 = 0.441084. The correct step is 0.40 − 0.5 × 0.082167 = 0.358916. Moving w5 up raises the error (0.301736 instead of 0.294985 when only w5 changes).', hint: '0.441084 − 0.40 = +0.041084 = +η × 0.082167.',
      tg: { q: 'Oru student pudhu w5 = 0.441084 kandupidikkiraar. Enna thappu?', why: '0.40 + 0.5 × 0.082167 = 0.441084. Sari step 0.40 − 0.5 × 0.082167 = 0.358916. w5-a mela nagarthinaa error yerum (w5 mattum maarinaa 0.294985-ku badhila 0.301736).', hint: '0.441084 − 0.40 = +0.041084 = +η × 0.082167.' } } },

  { k: 'Summary', t: 'Every number of the worked example on one page', b: `
    <p class="big">Use this table to check your own working. All values were computed exactly in Python (no rounding in between) and shown to 9 decimals.</p>
    ${SUM_TABLE(true)}
    ${netSVG({ w: M.nw.map(f4), v: { x1: '0.05', x2: '0.10', h1: [`out ${f4(M1.h1)}`], h2: [`out ${f4(M1.h2)}`], o1: [`out ${f4(M1.o1)}`], o2: [`out ${f4(M1.o2)}`] }, hot: ['w5', 'w6', 'w7', 'w8'] })}
    <p class="stepinfo" style="text-align:center">The network after one iteration (new weights to 4 decimals, outputs of the new forward pass).</p>`,
    tb: `
    <p class="big">Unga working-a check panna indha table use pannunga. Ella values-um Python-la exact-aa (naduvula rounding illaama) compute panni 9 decimals-la kaattirukku.</p>
    ${SUM_TABLE(false)}
    ${netSVG({ w: M.nw.map(f4), v: { x1: '0.05', x2: '0.10', h1: [`out ${f4(M1.h1)}`], h2: [`out ${f4(M1.h2)}`], o1: [`out ${f4(M1.o1)}`], o2: [`out ${f4(M1.o2)}`] }, hot: ['w5', 'w6', 'w7', 'w8'] })}
    <p class="stepinfo" style="text-align:center">Oru iteration-ku appuram network (pudhu weights 4 decimals-la, pudhu forward pass outputs).</p>`,
    help: { say: 'The summary is the whole answer in one column. If your first wrong number is in row k, the slip is in step k.',
      steps: [['Forward.', R`out_{o1} = ${f6(M.o1)},\ out_{o2} = ${f6(M.o2)}`], ['Error.', R`E = ${f6(M.E)}`], ['Output layer.', R`w_5 \ldots w_8 = ${M.nw.slice(4).map(f6).join(',\\ ')}`], ['Hidden layer.', R`w_1 \ldots w_4 = ${M.nw.slice(0, 4).map(f6).join(',\\ ')}`], ['Check.', R`E^{+} = ${f6(M1.E)}`]],
      answer: `E: ${f6(M.E)} → ${f6(M1.E)} → (10 000 iterations) 0.000035.`,
      tg: { say: 'Summary = mottha answer oru column-la. Unga modhal thappu number row k-la irundhaa, slip step k-la.', steps: ['Forward.', 'Error.', 'Output layer.', 'Hidden layer.', 'Check.'], answer: `E: ${f6(M.E)} → ${f6(M1.E)} → (10 000 iterations) 0.000035.` } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace the whole step in Python, line by line', b: `
    <p>${L2s('The program below is the exam working with no rounding: forward pass, error, all four deltas (with the old weights), then the eight updates. Watch the values on the right: they are the same numbers as the summary table.', 'Keezha irukura program rounding illaadha exam working: forward pass, error, naalu deltas (pazhaya weights vechu), appuram ettu updates. Right-la values paarunga: summary table-la irukura adhe numbers.')}</p>
    <pre class="cb">${esc(PY_TRACE)}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The order of the lines is the order of the exam working. The deltas are computed while w5…w8 still hold the old values; the updates come last.',
      steps: [['Forward lines.', R`h1 = ${f6(M.h1)},\ h2 = ${f6(M.h2)},\ o1 = ${f6(M.o1)},\ o2 = ${f6(M.o2)}`], ['Error line.', R`E = ${f6(M.E)}`], ['Delta lines.', R`d1 = ${f6(M.d1)},\ d2 = ${f6(M.d2)},\ dh1 = ${f6(M.dh1)},\ dh2 = ${f6(M.dh2)}`], ['Update lines and print.', R`0.298371\ \ 0.358916\ \ 0.149781`]],
      answer: 'Output: 0.298371 0.358916 0.149781 — E, new w5 and new w1, the same as the hand working.',
      tg: { say: 'Lines order = exam working order. w5…w8-la innum pazhaya values irukkumbodhe deltas compute aagudhu; updates kadaisiya.', steps: ['Forward lines.', 'Error line.', 'Delta lines.', 'Update lines, print.'], answer: 'Output: 0.298371 0.358916 0.149781 — E, pudhu w5, pudhu w1, kaila panna adhe.' } },
    check: { q: 'What would go wrong if the lines <code>w5, w6 = …</code> and <code>w7, w8 = …</code> were moved above the line <code>dh1 = …</code>?', opts: [['Nothing, the answer is the same', 'Onnum illa, adhe answer'], [`dh1 would use the new w5, w7 and give ${f6(MIS.dh)} instead of ${f6(M.dh1)}`, `dh1 pudhu w5, w7 use panni ${f6(M.dh1)}-ku badhila ${f6(MIS.dh)} kudukkum`], ['Python would raise an error', 'Python error kudukkum']], ans: 1,
      why: `Python runs top to bottom. After those lines w5 = ${f6(M.nw[4])} and w7 = ${f6(M.nw[6])}, so dh1 = ${f6(M.r1)} × (${f6(M.nw[4])}(${f6(M.d1)}) + ${f6(M.nw[6])}(${f6(M.d2)})) = ${f6(MIS.dh)}: the "updated weights too early" mistake. No error message warns you, so the order of lines matters.`, hint: 'Which values do w5 and w7 hold when dh1 is computed?',
      tg: { q: '<code>w5, w6 = …</code>, <code>w7, w8 = …</code> lines-a <code>dh1 = …</code> line-ku mela nagarthinaa enna thappaagum?', why: `Python mela irundhu keezha odum. Andha lines-ku appuram w5 = ${f6(M.nw[4])}, w7 = ${f6(M.nw[6])}, so dh1 = ${f6(MIS.dh)}: "seekiram update aana weights" thappu. Error message edhuvum varaadhu, so lines order mukkiyam.`, hint: 'dh1 compute aagumbodhu w5, w7-la endha values irukku?' } } },

  { k: 'Vectorised', t: 'The same step with matrices (numpy) and a gradient check', b: `
    <p class="big">Put the weights in matrices: ${T(R`W_1 = \begin{bmatrix}w_1 & w_2\\ w_3 & w_4\end{bmatrix} = \begin{bmatrix}0.15 & 0.20\\ 0.25 & 0.30\end{bmatrix}`)}, ${T(R`W_2 = \begin{bmatrix}w_5 & w_6\\ w_7 & w_8\end{bmatrix} = \begin{bmatrix}0.40 & 0.45\\ 0.50 & 0.55\end{bmatrix}`)}. Row j holds the weights coming <b>into</b> neuron j. Then the whole step is six lines:</p>
    <div class="fbox">${tex(R`\mathbf h = \sigma(W_1\mathbf x + b_1),\ \ \mathbf o = \sigma(W_2\mathbf h + b_2),\ \ \boldsymbol\delta_o = (\mathbf t - \mathbf o)\odot\mathbf o\odot(1 - \mathbf o),\ \ \boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h\odot(1 - \mathbf h)`)}</div>
    <div class="fbox">${tex(R`W_2^{+} = W_2 + \eta\,\boldsymbol\delta_o\mathbf h^{\top},\qquad W_1^{+} = W_1 + \eta\,\boldsymbol\delta_h\mathbf x^{\top}`)}</div>
    <pre class="cb">${esc(PY_NUMPY)}</pre>
    <p>${T(R`W_2^{\top}\boldsymbol\delta_o = \begin{bmatrix}0.40 & 0.50\\ 0.45 & 0.55\end{bmatrix}\begin{bmatrix}${f6(M.d1)}\\ ${f6(M.d2)}\end{bmatrix} = \begin{bmatrix}${f6(M.S1)}\\ ${f6(M.S2)}\end{bmatrix}`)}: the transpose does the "sum over the outputs" for every hidden neuron at once. The outer product ${T(R`\boldsymbol\delta_o\mathbf h^{\top}`)} is the 2×2 table of −∂E/∂w5…w8.</p>
    <div class="remember"><b>Gradient check.</b> Nudge one weight by ε = 10⁻⁶ both ways and measure the slope of E: ${T(R`\frac{E(w_5 + \varepsilon) - E(w_5 - \varepsilon)}{2\varepsilon}`)}. For w5 this gives 0.082167041, the same as backprop to about 10⁻¹¹. With ε = 0.0001 you can even do it by calculator: E(0.4001) = 0.298379325, E(0.3999) = 0.298362892, slope = 0.082167. If a hand-coded backprop disagrees with this check, the code has a bug.</div>`,
    tb: `
    <p class="big">Weights-a matrices-la podunga: ${T(R`W_1 = \begin{bmatrix}w_1 & w_2\\ w_3 & w_4\end{bmatrix} = \begin{bmatrix}0.15 & 0.20\\ 0.25 & 0.30\end{bmatrix}`)}, ${T(R`W_2 = \begin{bmatrix}w_5 & w_6\\ w_7 & w_8\end{bmatrix} = \begin{bmatrix}0.40 & 0.45\\ 0.50 & 0.55\end{bmatrix}`)}. Row j-la neuron j-<b>kulla</b> varra weights. Appo mottha step aaru lines:</p>
    <div class="fbox">${tex(R`\mathbf h = \sigma(W_1\mathbf x + b_1),\ \ \mathbf o = \sigma(W_2\mathbf h + b_2),\ \ \boldsymbol\delta_o = (\mathbf t - \mathbf o)\odot\mathbf o\odot(1 - \mathbf o),\ \ \boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h\odot(1 - \mathbf h)`)}</div>
    <div class="fbox">${tex(R`W_2^{+} = W_2 + \eta\,\boldsymbol\delta_o\mathbf h^{\top},\qquad W_1^{+} = W_1 + \eta\,\boldsymbol\delta_h\mathbf x^{\top}`)}</div>
    <pre class="cb">${esc(PY_NUMPY)}</pre>
    <p>${T(R`W_2^{\top}\boldsymbol\delta_o = \begin{bmatrix}0.40 & 0.50\\ 0.45 & 0.55\end{bmatrix}\begin{bmatrix}${f6(M.d1)}\\ ${f6(M.d2)}\end{bmatrix} = \begin{bmatrix}${f6(M.S1)}\\ ${f6(M.S2)}\end{bmatrix}`)}: transpose ovvoru hidden neuron-kkum "outputs mela sum"-a ore nerathula pannum. Outer product ${T(R`\boldsymbol\delta_o\mathbf h^{\top}`)} = −∂E/∂w5…w8-oda 2×2 table.</p>
    <div class="remember"><b>Gradient check.</b> Oru weight-a ε = 10⁻⁶ rendu pakkamum nagarthi E-oda slope-a alangal: ${T(R`\frac{E(w_5 + \varepsilon) - E(w_5 - \varepsilon)}{2\varepsilon}`)}. w5-ku idhu 0.082167041 kudukkudhu, backprop-oda 10⁻¹¹ alavu match. ε = 0.0001-oda calculator-laye pannalaam: E(0.4001) = 0.298379325, E(0.3999) = 0.298362892, slope = 0.082167. Kaila ezhudhuna backprop indha check-oda match aagalaina, code-la bug irukku.</div>`,
    help: { say: 'Vectors and matrices do the four neurons at once. The transpose of W2 carries the output deltas back to the hidden layer; the outer products build every gradient.',
      formula: [[R`\boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h(1 - \mathbf h)`, L2s('hidden deltas in one line', 'hidden deltas oru line-la')], [R`\frac{\partial E}{\partial w} \approx \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`, L2s('central-difference check', 'central-difference check')]],
      steps: [['Back through the transpose.', R`W_2^{\top}\boldsymbol\delta_o = (${f6(M.S1)},\ ${f6(M.S2)})`], ['Times the hidden slopes.', R`(${f6(M.S1)} \times ${f6(M.r1)},\ ${f6(M.S2)} \times ${f6(M.r2)}) = (${f6(M.dh1)},\ ${f6(M.dh2)})`], ['Outer product for W2.', R`\boldsymbol\delta_o\mathbf h^{\top} = \begin{bmatrix}${f6(-M.g[4])} & ${f6(-M.g[5])}\\ ${f6(-M.g[6])} & ${f6(-M.g[7])}\end{bmatrix}`], ['Gradient check for w5 (ε = 0.0001).', R`\frac{0.298379325 - 0.298362892}{0.0002} = 0.082167`]],
      answer: 'The numpy version prints exactly the same numbers; the numerical gradients agree with backprop to about 1e-11.',
      tg: { say: 'Vectors, matrices naalu neurons-aiyum ore nerathula pannum. W2 transpose output deltas-a hidden layer-ku pinnaadi kondu pogum; outer products ovvoru gradient-aiyum kattum.', steps: ['Transpose vazhiya pinnaadi.', 'Hidden slopes-aal multiply.', 'W2-ku outer product.', 'w5-ku gradient check (ε = 0.0001).'], answer: 'numpy version adhe numbers print pannum; numerical gradients backprop-oda 1e-11 alavu match.' } },
    check: { q: 'Why do we use W2 transposed (W2ᵀ) when computing the hidden deltas?', opts: [['To make the matrix square', 'Matrix-a square aakka'], ['Row j of W2 holds the weights INTO output j; going backwards we need, for each hidden neuron, the weights LEAVING it, which is a column of W2', 'W2-oda row j output j-KULLA varra weights; pinnaadi pogumbodhu ovvoru hidden neuron-la irundhu VELIYA pogura weights venum, adhu W2-oda oru column'], ['Because σ′ needs it', 'σ′-ku adhu venum']], ans: 1,
      why: 'Column 1 of W2 is (w5, w7): the weights leaving h1. Row 1 of W2ᵀ is that column, so (W2ᵀδ_o)₁ = w5δ_o1 + w7δ_o2, exactly the sum in δ_h1.', hint: 'Which weights leave h1?',
      tg: { q: 'Hidden deltas kandupidikkumbodhu yen W2 transpose (W2ᵀ) use pannrom?', why: 'W2-oda column 1 = (w5, w7): h1-la irundhu veliya pogura weights. W2ᵀ-oda row 1 andha column, so (W2ᵀδ_o)₁ = w5δ_o1 + w7δ_o2, sariyaa δ_h1-la irukura sum.', hint: 'h1-la irundhu endha weights pogudhu?' } } },
];

/* ---------- Maths lab ---------- */
/* number for TeX: 6 decimals, 9 for tiny values, powers of ten for very tiny ones; HTML version too */
const nf = x => { const a = Math.abs(x); return a === 0 || a >= 0.001 ? f6(x) : a >= 1e-7 ? f9(x) : x.toExponential(3).replace(/e([+-]\d+)/, (m, e) => `\\times 10^{${+e}}`); };
const nh = x => { const a = Math.abs(x); return a === 0 || a >= 0.001 ? f6(x) : a >= 1e-7 ? f9(x) : x.toExponential(3).replace(/e([+-]\d+)/, (m, e) => ` × 10<sup>${+e}</sup>`); };
const pn = x => x < 0 ? `(${nf(x)})` : nf(x);
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZC = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
const zoneE = E => E < 0.01 ? 'ok' : E < 0.1 ? 'mid' : 'bad';
const ZLEG_E = () => `<div class="zlegend"><span class="z-ok">✅ ${L2('E < 0.01: outputs close to the targets', 'E < 0.01: outputs targets-ku pakkam')}</span><span class="z-mid">⚠ ${L2('0.01 ≤ E < 0.1: getting there', '0.01 ≤ E < 0.1: nerungudhu')}</span><span class="z-bad">❌ ${L2('E ≥ 0.1: far from the targets', 'E ≥ 0.1: targets-la irundhu dhooram')}</span></div>`;
const ZTXT_E = {
  ok: ['the outputs are already close to the targets; further steps only polish', 'outputs ippove targets-ku pakkam; innum steps polish mattum pannum'],
  mid: ['the network is learning but still visibly off', 'network learn pannudhu, aana innum theriyura alavu thappu'],
  bad: ['the outputs are far from the targets; many more iterations are needed', 'outputs targets-la irundhu romba dhooram; innum neraya iterations venum'],
};
/* fast run that also returns the final weights (for saturation checks) */
const fastRun = (P, eta, k) => {
  let [w1, w2, w3, w4, w5, w6, w7, w8] = P.w; const { x1, x2, t1, t2, b1, b2 } = P;
  for (let i = 0; ; i++){
    const h1 = sig(w1 * x1 + w2 * x2 + b1), h2 = sig(w3 * x1 + w4 * x2 + b1), o1 = sig(w5 * h1 + w6 * h2 + b2), o2 = sig(w7 * h1 + w8 * h2 + b2);
    if (i >= k) return { E: 0.5 * (t1 - o1) ** 2 + 0.5 * (t2 - o2) ** 2, w: [w1, w2, w3, w4, w5, w6, w7, w8], o1, o2, slope: Math.min(o1 * (1 - o1), o2 * (1 - o2)) };
    const d1 = (t1 - o1) * o1 * (1 - o1), d2 = (t2 - o2) * o2 * (1 - o2), dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2), dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2);
    w5 += eta * d1 * h1; w6 += eta * d1 * h2; w7 += eta * d2 * h1; w8 += eta * d2 * h2;
    w1 += eta * dh1 * x1; w2 += eta * dh1 * x2; w3 += eta * dh2 * x1; w4 += eta * dh2 * x2;
  }
};
/* the exam steps of one iteration, for any network state r = bp(P) */
const examSteps = r => {
  const P = r.P, w = P.w, W = i => w[i].toFixed(Math.abs(w[i] - Math.round(w[i] * 100) / 100) < 1e-12 ? 2 : 6), r2 = bp(Object.assign({}, P, { w: r.nw }));
  const X = v => String(+v.toFixed(6));
  return [
    { t: ['<b>Given.</b> Inputs, targets, weights, biases and η are written on the network.', '<b>Kuduthadhu.</b> Inputs, targets, weights, biases, η network mela ezhudhirukku.'], hot: [], rows: [],
      tex: [`x = (${X(P.x1)},\\ ${X(P.x2)}),\\ t = (${X(P.t1)},\\ ${X(P.t2)}),\\ b_1 = ${X(P.b1)},\\ b_2 = ${X(P.b2)},\\ \\eta = ${X(P.eta)}`, `w_1 \\ldots w_8 = ${w.map((v, i) => W(i)).join(',\\ ')}`] },
    { t: ['<b>Forward, h1.</b> Weighted sum of the inputs plus b1, then the sigmoid.', '<b>Forward, h1.</b> Inputs weighted sum plus b1, appuram sigmoid.'], hot: ['x1', 'x2', 'w1', 'w2', 'h1', 'b1'], rows: [],
      tex: [`net_{h1} = ${W(0)}(${X(P.x1)}) + ${W(1)}(${X(P.x2)}) + ${X(P.b1)} = ${nf(r.nh1)}`, `out_{h1} = \\frac{1}{1 + e^{-${nf(r.nh1)}}} = ${nf(r.h1)}`] },
    { t: ['<b>Forward, h2.</b>', '<b>Forward, h2.</b>'], hot: ['x1', 'x2', 'w3', 'w4', 'h2', 'b1'], rows: [],
      tex: [`net_{h2} = ${W(2)}(${X(P.x1)}) + ${W(3)}(${X(P.x2)}) + ${X(P.b1)} = ${nf(r.nh2)}`, `out_{h2} = \\sigma(${nf(r.nh2)}) = ${nf(r.h2)}`] },
    { t: ['<b>Forward, o1.</b> The inputs of o1 are the OUTPUTS of h1 and h2.', '<b>Forward, o1.</b> o1-oda inputs = h1, h2-oda OUTPUTS.'], hot: ['h1', 'h2', 'w5', 'w6', 'o1', 'b2'], rows: [],
      tex: [`net_{o1} = ${W(4)}(${nf(r.h1)}) + ${W(5)}(${nf(r.h2)}) + ${X(P.b2)} = ${nf(r.no1)}`, `out_{o1} = \\sigma(${nf(r.no1)}) = ${nf(r.o1)}`] },
    { t: ['<b>Forward, o2.</b>', '<b>Forward, o2.</b>'], hot: ['h1', 'h2', 'w7', 'w8', 'o2', 'b2'], rows: [],
      tex: [`net_{o2} = ${W(6)}(${nf(r.h1)}) + ${W(7)}(${nf(r.h2)}) + ${X(P.b2)} = ${nf(r.no2)}`, `out_{o2} = \\sigma(${nf(r.no2)}) = ${nf(r.o2)}`] },
    { t: ['<b>Total error.</b> Half the squared miss of each output, added.', '<b>Total error.</b> Ovvoru output miss-oda square paadhi, add.'], hot: ['o1', 'o2', 't1', 't2'], rows: [], E: r.E,
      tex: [`E = \\tfrac12(${X(P.t1)} - ${nf(r.o1)})^2 + \\tfrac12(${X(P.t2)} - ${nf(r.o2)})^2`, `E = ${nf(r.E1)} + ${nf(r.E2)} = ${nf(r.E)}`] },
    { t: ['<b>δ of o1</b> = (t1 − o1) × o1(1 − o1).', '<b>o1-oda δ</b> = (t1 − o1) × o1(1 − o1).'], hot: ['o1', 't1'], rows: [], E: r.E,
      tex: [`\\delta_{o1} = (${X(P.t1)} - ${nf(r.o1)})(${nf(r.o1)})(1 - ${nf(r.o1)}) = ${pn(r.e1)}(${nf(r.s1)}) = ${nf(r.d1)}`] },
    { t: ['<b>δ of o2.</b>', '<b>o2-oda δ.</b>'], hot: ['o2', 't2'], rows: [], E: r.E,
      tex: [`\\delta_{o2} = (${X(P.t2)} - ${nf(r.o2)})(${nf(r.o2)})(1 - ${nf(r.o2)}) = ${pn(r.e2)}(${nf(r.s2)}) = ${nf(r.d2)}`] },
    { t: ['<b>Gradients of w5, w6</b> = −δ_o1 × (output of h1, h2). New values are kept aside.', '<b>w5, w6 gradients</b> = −δ_o1 × (h1, h2 output). Pudhu values thaniyaa vechukkonga.'], hot: ['w5', 'w6', 'h1', 'h2', 'o1'], rows: [4, 5], E: r.E,
      tex: [`\\tfrac{\\partial E}{\\partial w_5} = -${pn(r.d1)}(${nf(r.h1)}) = ${nf(r.g[4])},\\quad w_5^{+} = ${W(4)} - ${X(P.eta)}\\,${pn(r.g[4])} = ${nf(r.nw[4])}`, `\\tfrac{\\partial E}{\\partial w_6} = -${pn(r.d1)}(${nf(r.h2)}) = ${nf(r.g[5])},\\quad w_6^{+} = ${nf(r.nw[5])}`] },
    { t: ['<b>Gradients of w7, w8</b> = −δ_o2 × (output of h1, h2).', '<b>w7, w8 gradients</b> = −δ_o2 × (h1, h2 output).'], hot: ['w7', 'w8', 'h1', 'h2', 'o2'], rows: [6, 7], E: r.E,
      tex: [`\\tfrac{\\partial E}{\\partial w_7} = -${pn(r.d2)}(${nf(r.h1)}) = ${nf(r.g[6])},\\quad w_7^{+} = ${W(6)} - ${X(P.eta)}\\,${pn(r.g[6])} = ${nf(r.nw[6])}`, `\\tfrac{\\partial E}{\\partial w_8} = -${pn(r.d2)}(${nf(r.h2)}) = ${nf(r.g[7])},\\quad w_8^{+} = ${nf(r.nw[7])}`] },
    { t: ['<b>δ of h1</b> with the OLD w5 and w7: h1 feeds both outputs.', '<b>h1-oda δ</b> PAZHAYA w5, w7 vechu: h1 rendu outputs-kkum anuppudhu.'], hot: ['h1', 'w5', 'w7', 'o1', 'o2'], rows: [], E: r.E,
      tex: [`\\Sigma_{h1} = ${W(4)}${pn(r.d1)} + ${W(6)}${pn(r.d2)} = ${nf(r.S1)}`, `\\delta_{h1} = ${nf(r.h1)}(1 - ${nf(r.h1)})\\,${pn(r.S1)} = ${nf(r.r1)} \\times ${pn(r.S1)} = ${nf(r.dh1)}`] },
    { t: ['<b>δ of h2</b> with the OLD w6 and w8.', '<b>h2-oda δ</b> PAZHAYA w6, w8 vechu.'], hot: ['h2', 'w6', 'w8', 'o1', 'o2'], rows: [], E: r.E,
      tex: [`\\Sigma_{h2} = ${W(5)}${pn(r.d1)} + ${W(7)}${pn(r.d2)} = ${nf(r.S2)}`, `\\delta_{h2} = ${nf(r.r2)} \\times ${pn(r.S2)} = ${nf(r.dh2)}`] },
    { t: ['<b>Gradients of w1, w2</b> = −δ_h1 × (x1, x2).', '<b>w1, w2 gradients</b> = −δ_h1 × (x1, x2).'], hot: ['w1', 'w2', 'x1', 'x2', 'h1'], rows: [0, 1], E: r.E,
      tex: [`\\tfrac{\\partial E}{\\partial w_1} = -${pn(r.dh1)}(${X(P.x1)}) = ${nf(r.g[0])},\\quad w_1^{+} = ${nf(r.nw[0])}`, `\\tfrac{\\partial E}{\\partial w_2} = -${pn(r.dh1)}(${X(P.x2)}) = ${nf(r.g[1])},\\quad w_2^{+} = ${nf(r.nw[1])}`] },
    { t: ['<b>Gradients of w3, w4</b> = −δ_h2 × (x1, x2).', '<b>w3, w4 gradients</b> = −δ_h2 × (x1, x2).'], hot: ['w3', 'w4', 'x1', 'x2', 'h2'], rows: [2, 3], E: r.E,
      tex: [`\\tfrac{\\partial E}{\\partial w_3} = -${pn(r.dh2)}(${X(P.x1)}) = ${nf(r.g[2])},\\quad w_3^{+} = ${nf(r.nw[2])}`, `\\tfrac{\\partial E}{\\partial w_4} = -${pn(r.dh2)}(${X(P.x2)}) = ${nf(r.g[3])},\\quad w_4^{+} = ${nf(r.nw[3])}`] },
    { t: ['<b>Update all 8 weights at once, then forward again.</b> The error should be lower.', '<b>8 weights-aiyum ore nerathula update panni, thirumba forward.</b> Error kammi aaganum.'], hot: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'o1', 'o2'], rows: [0, 1, 2, 3, 4, 5, 6, 7], E: r2.E, after: true,
      tex: [`o_1^{+} = ${nf(r2.o1)},\\quad o_2^{+} = ${nf(r2.o2)}`, `E^{+} = ${nf(r2.E)}\\quad(\\text{was } ${nf(r.E)},\\ \\text{change } ${nf(r2.E - r.E)})`] },
  ];
};
const nodeVals = (r, upto, after) => {
  const P = r.P, v = { x1: String(+P.x1.toFixed(4)), x2: String(+P.x2.toFixed(4)) };
  if (after){ const r2 = bp(Object.assign({}, P, { w: r.nw })); return Object.assign(v, { h1: [`out ${f4(r2.h1)}`], h2: [`out ${f4(r2.h2)}`], o1: [`out ${f4(r2.o1)}`], o2: [`out ${f4(r2.o2)}`] }); }
  if (upto >= 1) v.h1 = [`net ${f4(r.nh1)}`, `out ${f4(r.h1)}`];
  if (upto >= 2) v.h2 = [`net ${f4(r.nh2)}`, `out ${f4(r.h2)}`];
  if (upto >= 3) v.o1 = [`net ${f4(r.no1)}`, `out ${f4(r.o1)}`];
  if (upto >= 4) v.o2 = [`net ${f4(r.no2)}`, `out ${f4(r.o2)}`];
  if (upto >= 6) v.o1 = [`out ${f4(r.o1)}`, `δ ${f4(r.d1)}`];
  if (upto >= 7) v.o2 = [`out ${f4(r.o2)}`, `δ ${f4(r.d2)}`];
  if (upto >= 10) v.h1 = [`out ${f4(r.h1)}`, `δ ${r.dh1.toFixed(5)}`];
  if (upto >= 11) v.h2 = [`out ${f4(r.h2)}`, `δ ${r.dh2.toFixed(5)}`];
  return v;
};
const weightTable = (r, rows) => `<table class="impact"><tr><th>${L2('weight', 'weight')}</th><th>${L2('old', 'pazhaya')}</th><th>∂E/∂w</th><th>Δw = −η ∂E/∂w</th><th>${L2('new', 'pudhu')}</th><th>${L2('direction', 'direction')}</th></tr>${r.P.w.map((w, i) => `<tr class="${rows.includes(i) ? 'cur' : ''}"><td>w${i + 1}</td><td>${nh(w)}</td><td>${nh(r.g[i])}</td><td>${nh(-r.P.eta * r.g[i])}</td><td>${nh(r.nw[i])}</td><td>${r.g[i] > 0 ? L2('↓ down', '↓ keezha') : r.g[i] < 0 ? L2('↑ up', '↑ mela') : '—'}</td></tr>`).join('')}</table>`;

const MATHLAB = [
  { t: 'Step-through calculator: one full iteration', tag: 'Forward → backward → update',
    intro: { word: 'One iteration of backpropagation, step by step', plain: 'Press Next to walk through the 15 exam steps of the worked example. The network lights up the neurons and weights used in each step, the working shows the substituted numbers, and the table shows every weight\'s gradient and new value.',
      maths: `${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}, ${T(R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\delta_k`)}, ${T(R`w^{+} = w - \eta\frac{\partial E}{\partial w}`)}.`,
      ml: 'This is exactly what a deep-learning library does inside one call of "train on this example". Choose a later starting point to see the same steps after 10, 100 or 1000 iterations: the deltas shrink as the error shrinks.',
      eg: `From the start: E = ${f6(M.E)}, δ_o1 = ${f6(M.d1)}, new w5 = ${f6(M.nw[4])}, δ_h1 = ${f6(M.dh1)}, new w1 = ${f6(M.nw[0])}, E after = ${f6(M1.E)}.`,
      tg: { plain: 'Worked example-oda 15 exam steps-a paakka Next press pannunga. Ovvoru step-layum use aagura neurons, weights network-la light aagum, working-la numbers podradhu theriyum, table-la ovvoru weight-oda gradient-um pudhu value-um irukkum.',
        maths: `${T(R`\delta_k = (t_k - o_k)o_k(1 - o_k)`)}, ${T(R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\delta_k`)}, ${T(R`w^{+} = w - \eta\frac{\partial E}{\partial w}`)}.`,
        ml: 'Deep-learning library "indha example-la train pannu" nu oru call-kulla pannuradhu idhu dhaan. 10, 100, 1000 iterations-ku appuram adhe steps paakka vera starting point choose pannunga: error surungumbodhu deltas-um surungum.',
        eg: `Start-la irundhu: E = ${f6(M.E)}, δ_o1 = ${f6(M.d1)}, pudhu w5 = ${f6(M.nw[4])}, δ_h1 = ${f6(M.dh1)}, pudhu w1 = ${f6(M.nw[0])}, appuram E = ${f6(M1.E)}.` } },
    say: 'Press <b>Next step</b> to go forward and <b>Back</b> to go back. Use <b>Start from</b> to replay the same iteration after 1, 10, 100 or 1000 earlier iterations.',
    say_tg: 'Munnaadi poga <b>Next step</b>, pinnaadi poga <b>Back</b> press pannunga. 1, 10, 100, 1000 iterations-ku appuram adhe iteration-a thirumba paakka <b>Start from</b> use pannunga.',
    widget(el){
      let k0 = 0, s = 0;
      el.innerHTML = `<div class="mlgrid"><div><div class="nethost"></div>${ZLEG_E()}</div><div><label class="stepinfo">${L2('Start from', 'Start from')} <select class="ksel">${CHK.slice(0, 5).map(k => `<option value="${k}">${k === 0 ? L2('the given weights', 'kudutha weights') : L2(`after ${k} iterations`, `${k} iterations-ku appuram`)}</option>`).join('')}</select></label>
        <div class="actl"><button class="btn" data-a="prev">◀ ${L2('Back', 'Back')}</button><button class="btn pri" data-a="next">${L2('Next step', 'Next step')} ▶</button><button class="btn ghost" data-a="reset">↺ ${L2('Start again', 'Start again')}</button></div>
        <div class="stepinfo sinfo"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('All 8 weights: gradient and new value (impact table; lit rows = this step)', '8 weights: gradient, pudhu value (impact table; light rows = indha step)')}</div><div class="imp"></div>`;
      const q = c => el.querySelector(c);
      const go = () => {
        const r = bp(Object.assign({}, BASE, { w: hist().W[k0] })), S = examSteps(r), st = S[s];
        q('.nethost').innerHTML = netSVG({ hot: st.hot, v: nodeVals(r, s, st.after), w: (st.after ? r.nw : r.P.w).map(f4) });
        q('.sinfo').innerHTML = L2(`Step ${s + 1} of ${S.length}`, `Step ${s + 1} / ${S.length}`);
        const zn = st.E === undefined ? null : zoneE(st.E);
        q('.zv').innerHTML = zn ? `<div class="zverdict z-${zn}">${ZI[zn]} ${L2(`E = ${f6(st.E)}: ${ZTXT_E[zn][0]}.`, `E = ${f6(st.E)}: ${ZTXT_E[zn][1]}.`)}</div>` : `<div class="zverdict z-mid">⏳ ${L2('The error is not known yet: finish the forward pass first.', 'Error innum theriyaadhu: modhalla forward pass mudinga.')}</div>`;
        q('.mlwork').innerHTML = `<p>${L2(st.t[0], st.t[1])}</p>${st.tex.map(t => tex(t)).join('')}`;
        q('.imp').innerHTML = weightTable(r, st.rows);
        q('[data-a="prev"]').disabled = s === 0; q('[data-a="next"]').disabled = s === S.length - 1;
      };
      q('[data-a="next"]').onclick = () => { s = Math.min(s + 1, 14); go(); };
      q('[data-a="prev"]').onclick = () => { s = Math.max(s - 1, 0); go(); };
      q('[data-a="reset"]').onclick = () => { s = 0; go(); };
      q('.ksel').onchange = () => { k0 = +q('.ksel').value; s = 0; go(); };
      go();
    } },

  { t: 'Learning rate η: error after k iterations', tag: 'Choosing η',
    intro: { word: 'Learning rate η', plain: 'η is the spoon size of each correction: Δw = −η × gradient. Too small and the error hardly moves; in the usual range it falls steadily; very large steps make the weights jump and the sigmoid neurons saturate.',
      maths: `${T(R`w^{(k+1)} = w^{(k)} - \eta\,\nabla E(w^{(k)})`)}. The first step on w5: ${T(R`w_5^{+} = 0.40 - \eta(0.082167)`)}.`,
      ml: 'η is the most important setting of backpropagation. Here there is only one training example, so even a big η still lowers E; with a real data set a big η makes the error jump up and down (Topic 47 adds momentum and adaptive η).',
      eg: 'After 100 iterations: η = 0.1 → E = 0.149297; η = 0.5 → 0.020047; η = 1 → 0.008260; η = 5 → 0.001090.',
      tg: { plain: 'η = ovvoru thiruthathoda spoon size: Δw = −η × gradient. Romba chinnadhu-na error kittatthatta nagaraadhu; saadhaarana range-la seeraa kuraiyum; romba periya steps weights-a kudhikka vaikkum, sigmoid neurons saturate aagum.',
        maths: `${T(R`w^{(k+1)} = w^{(k)} - \eta\,\nabla E(w^{(k)})`)}. w5-la modhal step: ${T(R`w_5^{+} = 0.40 - \eta(0.082167)`)}.`,
        ml: 'η backpropagation-oda romba mukkiyamaana setting. Inga oru training example dhaan, so periya η-laiyum E kuraiyum; real data set-la periya η error-a mela keezha kudhikka vaikkum (Topic 47 momentum, adaptive η serkkum).',
        eg: '100 iterations-ku appuram: η = 0.1 → E = 0.149297; η = 0.5 → 0.020047; η = 1 → 0.008260; η = 5 → 0.001090.' } },
    say: 'Move <b>η</b> and <b>k</b>. The curve shows the error after k iterations for every η from 0 to 10; the dot is your η. The colours are zones for η.',
    say_tg: '<b>η</b>, <b>k</b>-a nagatthunga. Curve 0 muthal 10 varaikkum ovvoru η-kkum k iterations-ku appuram error-a kaattum; dot unga η. Colours η-ku zones.',
    widget(el){
      let eta = 0.5, ki = 6;
      const KS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
      const zoneEta = e => e < 0.05 || e > 5 ? 'bad' : e < 0.1 || e > 2 ? 'mid' : 'ok';
      const BANDS = [{ x1: 0, x2: 0.05, color: ZC.bad, label: '' }, { x1: 0.05, x2: 0.1, color: ZC.mid, label: '' }, { x1: 0.1, x2: 2, color: ZC.ok, label: '✅' }, { x1: 2, x2: 5, color: ZC.mid, label: '⚠' }, { x1: 5, x2: 10, color: ZC.bad, label: '❌' }];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('0.1 ≤ η ≤ 2: the usual range, steady fall', '0.1 ≤ η ≤ 2: saadhaarana range, seeraana kuraivu')}</span><span class="z-mid">⚠ ${L2('0.05–0.1 slow · 2–5 big steps', '0.05–0.1 slow · 2–5 periya steps')}</span><span class="z-bad">❌ ${L2('η < 0.05 crawls · η > 5 jumps and saturates', 'η < 0.05 oorndhu pogum · η > 5 kudhichu saturate aagum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Error after 1 and after k iterations for typical η (impact table)', 'Typical η-ku 1, k iterations-ku appuram error (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 10], y: [0, 0.32], xlabel: 'learning rate η', ylabel: 'E after k iterations', bands: BANDS });
      const go = () => {
        const K = KS[ki], R = fastRun(BASE, eta, K), E1 = fastE(BASE, eta, 1), zn = zoneEta(eta), big = Math.max(...R.w.map(Math.abs));
        pl.draw({ fns: [{ f: e => fastE(BASE, e, K), color: '#2e44b8', width: 3, label: `E after ${K}` }], hlines: [{ y: M.E, color: '#98a2b3', label: `start ${f6(M.E)}` }], vlines: [{ x: eta, label: `η = ${eta}` }], points: [{ x: eta, y: R.E, label: `E = ${nh(R.E).replace(/<\/?sup>/g, '')}`, left: eta > 6 }] });
        const msg = zn === 'ok' ? L2(`✅ η = ${eta}: a sensible step size. After ${K} iterations E = ${nh(R.E)} (from ${f6(M.E)}).`, `✅ η = ${eta}: sariyaana step size. ${K} iterations-ku appuram E = ${nh(R.E)} (${f6(M.E)}-la irundhu).`)
          : eta < 0.1 ? L2(`${ZI[zn]} η = ${eta}: very small steps. After ${K} iterations E is still ${nh(R.E)}; you would need many more iterations.`, `${ZI[zn]} η = ${eta}: romba chinna steps. ${K} iterations-ku appuram-um E ${nh(R.E)}; innum neraya iterations venum.`)
          : L2(`${ZI[zn]} η = ${eta}: big jumps. E = ${nh(R.E)} here (one example only), but the largest weight is already ${f4(big)} and the smallest output slope o(1 − o) is ${R.slope.toFixed(5)}: the neurons are saturating, and with many examples the error would jump up and down.`, `${ZI[zn]} η = ${eta}: periya jumps. Inga E = ${nh(R.E)} (oru example mattum), aana periya weight ippove ${f4(big)}, chinna output slope o(1 − o) = ${R.slope.toFixed(5)}: neurons saturate aagudhu; pala examples irundhaa error mela keezha kudhikkum.`);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${msg}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">E<sub>${K}</sub> = ${nh(R.E)}</div>${tex(`w_5^{+} = 0.40 - ${eta}\\,(0.082167) = ${f6(0.40 - eta * M.g[4])}`)}${tex(`E_1 = ${nf(E1)}\\ (\\text{after one step})`)}${tex(`E_{${K}} = ${nf(R.E)}`)}`;
        const ETAS = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10], near = ETAS.reduce((a, b) => Math.abs(b - eta) < Math.abs(a - eta) ? b : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('E after 1', '1-ku appuram E')}</th><th>${L2(`E after ${K}`, `${K}-ku appuram E`)}</th><th>${L2('fall', 'kuraivu')}</th><th>zone</th></tr>${ETAS.map(e => { const a = fastE(BASE, e, 1), b = fastE(BASE, e, K); return `<tr class="${e === near ? 'cur' : ''}"><td>${e}</td><td>${nh(a)}</td><td>${nh(b)}</td><td>${(100 * (1 - b / M.E)).toFixed(1)} %</td><td>${ZI[zoneEta(e)]}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'η', min: 0.01, max: 10, step: 0.01, value: eta, onInput: v => { eta = v; go(); } });
      MK.slider(host, { label: L2('k (iterations)', 'k (iterations)'), min: 0, max: KS.length - 1, step: 1, value: ki, fmt: i => String(KS[i]), onInput: v => { ki = v; go(); } });
      go();
    } },

  { t: 'Change one weight: sensitivity explorer', tag: 'What the gradient means',
    intro: { word: 'Sensitivity of E to one weight (the gradient as a slope)', plain: 'Keep seven weights fixed and slide one. The curve is the error as that weight changes; the orange line is the tangent, whose slope is exactly the backprop gradient ∂E/∂w. A steep tangent means this weight matters a lot.',
      maths: `${T(R`\frac{\partial E}{\partial w_i} \approx \frac{E(w_i + \varepsilon) - E(w_i - \varepsilon)}{2\varepsilon}`)}; first-order change: ${T(R`\Delta E \approx \frac{\partial E}{\partial w_i}\,\Delta w_i`)}.`,
      ml: 'Backprop computes all 8 slopes in one sweep. The update moves each weight down its own slope, so steep weights (w5, w6) change a lot and flat ones (w1…w4) hardly at all.',
      eg: `At the start: ∂E/∂w5 = ${f6(M.g[4])} (steep), ∂E/∂w7 = ${f6(M.g[6])} (downhill to the right), ∂E/∂w1 = ${f9(M.g[0])} (almost flat).`,
      tg: { plain: 'Ezhu weights-a fix panni, onna mattum nagatthunga. Curve = andha weight maarumbodhu error; orange line tangent, adhoda slope sariyaa backprop gradient ∂E/∂w. Saivaana tangent = indha weight romba mukkiyam.',
        maths: `${T(R`\frac{\partial E}{\partial w_i} \approx \frac{E(w_i + \varepsilon) - E(w_i - \varepsilon)}{2\varepsilon}`)}; first-order maatram: ${T(R`\Delta E \approx \frac{\partial E}{\partial w_i}\,\Delta w_i`)}.`,
        ml: 'Backprop 8 slopes-aiyum ore sweep-la kandupidikkum. Update ovvoru weight-aiyum adhoda slope-la keezha nagarthum, so saivaana weights (w5, w6) romba maarum, flat-aanavai (w1…w4) kittatthatta maaraadhu.',
        eg: `Start-la: ∂E/∂w5 = ${f6(M.g[4])} (saivu), ∂E/∂w7 = ${f6(M.g[6])} (right pakkam keezha), ∂E/∂w1 = ${f9(M.g[0])} (kittatthatta flat).` } },
    say: 'Choose a <b>weight</b> and slide its value. Compare the backprop slope with the numerical slope, and read how much the error would change.',
    say_tg: 'Oru <b>weight</b> choose panni adhoda value-a nagatthunga. Backprop slope-a numerical slope-oda compare panni, error evlo maarum nu padinga.',
    widget(el){
      let wi = 4, val = BASE.w[4];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('lower error than the given weights', 'kudutha weights-a vida kammi error')}</span><span class="z-mid">⚠ ${L2('up to 0.005 worse', '0.005 varaikkum mosam')}</span><span class="z-bad">❌ ${L2('more than 0.005 worse', '0.005-ku mela mosam')}</span></div></div><div><label class="stepinfo">${L2('Weight', 'Weight')} <select class="wsel">${BASE.w.map((w, i) => `<option value="${i}"${i === wi ? ' selected' : ''}>w${i + 1} (${w.toFixed(2)})</option>`).join('')}</select></label><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Gradient of every weight at the given values, and the effect of its own update (impact table)', 'Kudutha values-la ovvoru weight-oda gradient, adhoda sondha update-oda effect (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1.6, 2.4], y: [0.2, 0.4], xlabel: 'weight value', ylabel: 'total error E' });
      const Ew = v => { const w = BASE.w.slice(); w[wi] = v; return errAt(BASE, w); };
      const zoneW = v => { const e = Ew(v); return e < M.E - 1e-12 ? 'ok' : e < M.E + 0.005 ? 'mid' : 'bad'; };
      let sl = null;
      const build = () => {
        const c = BASE.w[wi], x0 = c - 2, x1 = c + 2; let lo = Infinity, hi = -Infinity; const bands = []; let cur = null;
        for (let v = x0; v <= x1 + 1e-9; v += 0.02){ const e = Ew(v); lo = Math.min(lo, e); hi = Math.max(hi, e); const z = zoneW(v); if (!cur || cur.z !== z){ if (cur) cur.x2 = v; cur = { z, x1: v, x2: x1 }; bands.push(cur); } }
        const pad = Math.max((hi - lo) * 0.15, 0.002);
        return { x: [x0, x1], y: [lo - pad, hi + pad], bands: bands.map(b => ({ x1: b.x1, x2: b.x2, color: ZC[b.z], label: ZI[b.z] })) };
      };
      let frame = build();
      const go = () => {
        const w = BASE.w.slice(); w[wi] = val; const r = bp(Object.assign({}, BASE, { w })), g = r.g[wi], num = (Ew(val + 1e-6) - Ew(val - 1e-6)) / 2e-6, zn = zoneW(val), dE = r.E - M.E, pred = M.g[wi] * (val - BASE.w[wi]);
        pl.draw(Object.assign({}, frame, { fns: [{ f: Ew, color: '#2e44b8', width: 3, label: `E as w${wi + 1} changes` }, { f: t => r.E + g * (t - val), color: '#d97706', width: 2 }], vlines: [{ x: BASE.w[wi], color: '#98a2b3', label: `given ${BASE.w[wi]}` }], points: [{ x: val, y: r.E, label: `E = ${f6(r.E)}`, left: val > BASE.w[wi] + 1 }] }));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${zn === 'ok' ? L2(`w${wi + 1} = ${val.toFixed(2)} lowers the error by ${nh(-dE)}. Backprop says: move w${wi + 1} ${M.g[wi] > 0 ? 'down' : 'up'} from ${BASE.w[wi]}.`, `w${wi + 1} = ${val.toFixed(2)} error-a ${nh(-dE)} kuraikkudhu. Backprop solludhu: w${wi + 1}-a ${BASE.w[wi]}-la irundhu ${M.g[wi] > 0 ? 'keezha' : 'mela'} nagatthu.`) : zn === 'mid' ? L2(`w${wi + 1} = ${val.toFixed(2)}: the error is ${dE >= 0 ? 'higher by' : 'lower by'} ${nh(Math.abs(dE))}, a small effect.`, `w${wi + 1} = ${val.toFixed(2)}: error ${nh(Math.abs(dE))} ${dE >= 0 ? 'adhigam' : 'kammi'}, chinna effect.`) : L2(`w${wi + 1} = ${val.toFixed(2)} raises the error by ${nh(dE)}: this is the uphill direction.`, `w${wi + 1} = ${val.toFixed(2)} error-a ${nh(dE)} yetthudhu: idhu mela pogura direction.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">∂E/∂w${wi + 1} = ${nh(g)}</div>${tex(`E(w_${wi + 1} = ${val.toFixed(2)}) = ${nf(r.E)}`)}${tex(`\\text{backprop: } \\tfrac{\\partial E}{\\partial w_${wi + 1}} = ${nf(g)}`)}${tex(`\\text{numeric: } \\tfrac{E(w + 10^{-6}) - E(w - 10^{-6})}{2 \\times 10^{-6}} = ${nf(num)}`)}${tex(`\\Delta E = ${nf(dE)},\\quad \\text{gradient} \\times \\Delta w = ${pn(M.g[wi])} \\times ${pn(val - BASE.w[wi])} = ${nf(pred)}`)}<p class="stepinfo">${L2('The prediction gradient × Δw is accurate for small changes and drifts for large ones (the curve bends).', 'gradient × Δw prediction chinna maatrangalukku correct, periya maatrangalukku vilagum (curve valaiyudhu).')}</p>`;
        const rows = BASE.w.map((w0, i) => { const nwv = w0 - 0.5 * M.g[i], ww = BASE.w.slice(); ww[i] = nwv; return { i, g: M.g[i], nwv, e: errAt(BASE, ww) }; });
        const rank = rows.slice().sort((a, b) => Math.abs(b.g) - Math.abs(a.g)).map(x => x.i);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('weight', 'weight')}</th><th>∂E/∂w</th><th>${L2('rank by |slope|', '|slope| rank')}</th><th>${L2('its own step (η = 0.5)', 'adhoda step (η = 0.5)')}</th><th>${L2('E if only this weight moves', 'idhu mattum nagarndhaa E')}</th><th>${L2('fall', 'kuraivu')}</th></tr>${rows.map(x => `<tr class="${x.i === wi ? 'cur' : ''}"><td>w${x.i + 1}</td><td>${nh(x.g)}</td><td>${rank.indexOf(x.i) + 1}</td><td>${BASE.w[x.i].toFixed(2)} → ${nh(x.nwv)}</td><td>${f9(x.e)}</td><td>${nh(M.E - x.e)}</td></tr>`).join('')}</table>`;
      };
      const sel = el.querySelector('.wsel');
      const mk = () => { el.querySelector('.sl').innerHTML = ''; sl = MK.slider(el.querySelector('.sl'), { label: `w${wi + 1}`, min: +(BASE.w[wi] - 2).toFixed(2), max: +(BASE.w[wi] + 2).toFixed(2), step: 0.01, value: val, onInput: v => { val = v; go(); } }); };
      sel.onchange = () => { wi = +sel.value; val = BASE.w[wi]; frame = build(); mk(); go(); };
      mk(); go();
    } },

  { t: 'Error vs iteration: 10 000 steps', tag: 'Training curve',
    intro: { word: 'Training curve (learning curve)', plain: 'Repeat the iteration again and again with η = 0.5 and record the error each time. The curve falls fast at first, then slowly. The two outputs creep towards their targets 0.01 and 0.99.',
      maths: `${T(R`E_k = \tfrac12(t_1 - o_1^{(k)})^2 + \tfrac12(t_2 - o_2^{(k)})^2`)}, plotted against ${T(R`\log_{10}(k + 1)`)} so that 1, 10, 100, 1000 and 10 000 are equally spaced.`,
      ml: 'Every training run prints a curve like this. A flat curve means the network has (almost) stopped learning; it never reaches exactly 0 because a sigmoid can never output exactly 0.01 → 0 error needs infinite weights.',
      eg: `E: ${f6(M.E)} (k = 0), ${f6(M1.E)} (1), ${f6(fastE(BASE, 0.5, 10))} (10), ${f6(fastE(BASE, 0.5, 100))} (100), ${f6(fastE(BASE, 0.5, 1000))} (1000), 0.000035 (10 000).`,
      tg: { plain: 'η = 0.5-oda iteration-a thirumba thirumba panni ovvoru thadavaiyum error-a note pannunga. Curve modhalla vegama, appuram mella kuraiyum. Rendu outputs-um targets 0.01, 0.99 pakkam mella nagarum.',
        maths: `${T(R`E_k = \tfrac12(t_1 - o_1^{(k)})^2 + \tfrac12(t_2 - o_2^{(k)})^2`)}, ${T(R`\log_{10}(k + 1)`)}-ku ethira plot, appo 1, 10, 100, 1000, 10 000 samamaana idaivelila irukkum.`,
        ml: 'Ovvoru training run-um idhu maadhiri curve print pannum. Flat curve = network (kittatthatta) learn panradha niruthiduchu; adhu sariyaa 0 aagaadhu, yenna sigmoid sariyaa 0.01 kudukka infinite weights venum.',
        eg: `E: ${f6(M.E)} (k = 0), ${f6(M1.E)} (1), ${f6(fastE(BASE, 0.5, 10))} (10), ${f6(fastE(BASE, 0.5, 100))} (100), ${f6(fastE(BASE, 0.5, 1000))} (1000), 0.000035 (10 000).` } },
    say: 'Slide <b>k</b> (the slider moves on a log scale). Blue = error E, purple = out_o1, green = out_o2; dashed lines are the targets.',
    say_tg: '<b>k</b>-a nagatthunga (slider log scale-la nagarum). Blue = error E, purple = out_o1, green = out_o2; dashed lines targets.',
    widget(el){
      const H = hist(), at = u => Math.min(10000, Math.max(0, Math.round(10 ** u - 1)));
      const kA = H.E.findIndex(e => e < 0.1), kB = H.E.findIndex(e => e < 0.01), uA = Math.log10(kA + 1), uB = Math.log10(kB + 1);
      let u = 2;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${ZLEG_E()}</div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Error and outputs at the checkpoints (impact table)', 'Checkpoints-la error, outputs (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 4.01], y: [0, 1.02], xlabel: 'log10(k + 1),  k = iterations', ylabel: 'E and outputs', bands: [{ x1: 0, x2: uA, color: ZC.bad, label: '❌' }, { x1: uA, x2: uB, color: ZC.mid, label: '⚠' }, { x1: uB, x2: 4.01, color: ZC.ok, label: '✅' }] });
      const go = () => {
        const k = at(u), E = H.E[k], zn = zoneE(E);
        pl.draw({ fns: [{ f: x => H.E[at(x)], color: '#2e44b8', width: 3, label: 'E' }, { f: x => H.O1[at(x)], color: '#6d4bc2', width: 2, label: 'out_o1' }, { f: x => H.O2[at(x)], color: '#0f766e', width: 2, label: 'out_o2' }], hlines: [{ y: 0.01, color: '#6d4bc2', label: 't1 = 0.01' }, { y: 0.99, color: '#0f766e', label: 't2 = 0.99' }], vlines: [{ x: u, label: `k = ${k}` }], points: [{ x: u, y: E, label: `E = ${nh(E).replace(/<\/?sup>/g, '')}`, left: u > 3 }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${L2(`After k = ${k} iterations E = ${nh(E)}: ${ZTXT_E[zn][0]}.`, `k = ${k} iterations-ku appuram E = ${nh(E)}: ${ZTXT_E[zn][1]}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">E<sub>${k}</sub> = ${nh(E)}</div>${tex(`o_1 = ${f6(H.O1[k])},\\quad o_2 = ${f6(H.O2[k])}`)}${tex(`E = \\tfrac12(0.01 - ${f6(H.O1[k])})^2 + \\tfrac12(0.99 - ${f6(H.O2[k])})^2 = ${nf(E)}`)}<p class="stepinfo">${L2(`E first drops below 0.1 at k = ${kA} and below 0.01 at k = ${kB}.`, `E modhal thadava k = ${kA}-la 0.1-ku keezha, k = ${kB}-la 0.01-ku keezha pogudhu.`)}</p>`;
        const near = CHK.reduce((a, b) => Math.abs(Math.log10(b + 1) - u) < Math.abs(Math.log10(a + 1) - u) ? b : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>E</th><th>out_o1</th><th>out_o2</th><th>zone</th></tr>${CHK.map(c => `<tr class="${c === near ? 'cur' : ''}"><td>${c}</td><td>${nh(H.E[c])}</td><td>${f6(H.O1[c])}</td><td>${f6(H.O2[c])}</td><td>${ZI[zoneE(H.E[c])]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k', min: 0, max: 4, step: 0.01, value: u, fmt: v => String(at(v)), onInput: v => { u = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your own 2-2-2 network', tag: 'Exam working',
    intro: { word: 'One backpropagation iteration, the exam way, for any numbers', plain: 'Type the inputs, targets, the 8 weights, the 2 biases and η of your question. Every exam step appears in order, with the numbers substituted, so you can check your answer line by line.',
      maths: `Forward: ${T(R`out = \sigma(\sum w\cdot in + b)`)}. Backward: ${T(R`\delta_o = (t - o)o(1 - o)`)}, ${T(R`\delta_h = out(1 - out)\sum w\delta_o`)}. Update: ${T(R`w^{+} = w + \eta\,\delta\cdot in`)}.`,
      ml: 'This is the same computation as the Python examples; use it to check a homework problem or a previous-year question.',
      eg: `The default numbers are the worked example: E = ${f6(M.E)} → ${f6(M1.E)}, new w5 = ${f6(M.nw[4])}, new w1 = ${f6(M.nw[0])}.`,
      tg: { plain: 'Unga question-oda inputs, targets, 8 weights, 2 biases, η type pannunga. Ovvoru exam step-um numbers pottu order-la varum, so unga answer-a line by line check pannalaam.',
        maths: `Forward: ${T(R`out = \sigma(\sum w\cdot in + b)`)}. Backward: ${T(R`\delta_o = (t - o)o(1 - o)`)}, ${T(R`\delta_h = out(1 - out)\sum w\delta_o`)}. Update: ${T(R`w^{+} = w + \eta\,\delta\cdot in`)}.`,
        ml: 'Python examples-la irukura adhe computation; homework problem illa previous-year question-a check panna use pannunga.',
        eg: `Default numbers worked example: E = ${f6(M.E)} → ${f6(M1.E)}, pudhu w5 = ${f6(M.nw[4])}, pudhu w1 = ${f6(M.nw[0])}.` } },
    say: 'Type your numbers (weights between −20 and 20, η between 0 and 10). w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2, w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2.',
    say_tg: 'Unga numbers type pannunga (weights −20 muthal 20, η 0 muthal 10). w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2, w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2.',
    widget(el){
      const F = [['x1', 0.05], ['x2', 0.10], ['t1', 0.01], ['t2', 0.99], ['w1', 0.15], ['w2', 0.20], ['w3', 0.25], ['w4', 0.30], ['w5', 0.40], ['w6', 0.45], ['w7', 0.50], ['w8', 0.55], ['b1', 0.35], ['b2', 0.60], ['eta', 0.5]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${k === 'eta' ? 'η' : k}<input type="number" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="outlab">${L2('Your 8 weights: gradient and new value (impact table; lit row = largest change)', 'Unga 8 weights: gradient, pudhu value (impact table; light row = periya maatram)')}</div><div class="imp"></div>`;
      const g = k => +el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const vals = F.map(([k]) => g(k)), ok = vals.every(v => Number.isFinite(v) && el.querySelector('[data-k="x1"]').value !== '') && F.slice(4, 14).every(([k]) => Math.abs(g(k)) <= 20) && g('eta') > 0 && g('eta') <= 10 && [g('x1'), g('x2')].every(v => Math.abs(v) <= 20);
        if (!ok || F.some(([k]) => el.querySelector(`[data-k="${k}"]`).value.trim() === '')){ el.querySelector('.mlwork').innerHTML = `<p>${L2('Type a number in every box (weights and inputs between −20 and 20, 0 < η ≤ 10).', 'Ella box-layum number type pannunga (weights, inputs −20 muthal 20, 0 < η ≤ 10).')}</p>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const P = { x1: g('x1'), x2: g('x2'), t1: g('t1'), t2: g('t2'), w: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8'].map(g), b1: g('b1'), b2: g('b2'), eta: g('eta') };
        const r = bp(P), r2 = bp(Object.assign({}, P, { w: r.nw })), S = examSteps(r);
        el.querySelector('.mlwork').innerHTML = `<ol class="mh-steps">${S.slice(1).map(st => `<li><div class="mh-st">${L2(st.t[0], st.t[1])}</div>${st.tex.map(t => `<div class="mh-sm">${tex(t)}</div>`).join('')}</li>`).join('')}</ol><div class="mh-ans">E: ${nh(r.E)} → ${nh(r2.E)}; new w5…w8 = ${r.nw.slice(4).map(nh).join(', ')}; new w1…w4 = ${r.nw.slice(0, 4).map(nh).join(', ')}</div>`;
        const dE = r2.E - r.E, zn = dE < -1e-9 ? (zoneE(r2.E) === 'bad' ? 'mid' : 'ok') : dE <= 1e-9 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${ZI[zn]} ${dE < -1e-9 ? L2(`The iteration lowered E by ${nh(-dE)} (to ${nh(r2.E)}). ${zoneE(r2.E) === 'bad' ? 'Still far from the targets: more iterations are needed.' : 'Good progress.'}`, `Iteration E-a ${nh(-dE)} kuraichudhu (${nh(r2.E)}-ku). ${zoneE(r2.E) === 'bad' ? 'Innum targets-la irundhu dhooram: innum iterations venum.' : 'Nalla munnetram.'}`) : dE <= 1e-9 ? L2('E hardly changed: the gradients are almost zero (outputs already at the targets, or the neurons are saturated).', 'E kittatthatta maaradhu: gradients kittatthatta zero (outputs ippove targets-la, illa neurons saturate).') : L2(`E went UP by ${nh(dE)}: η = ${P.eta} is too large for these numbers. Try a smaller η.`, `E ${nh(dE)} YERUCHU: indha numbers-ku η = ${P.eta} romba periyadhu. Chinna η try pannunga.`)}</div>`;
        const big = r.g.map(Math.abs).indexOf(Math.max(...r.g.map(Math.abs)));
        el.querySelector('.imp').innerHTML = weightTable(r, [big]);
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Every number of the worked example (plain Python, fully unrolled)', kind: 'Data written in the code',
    say: 'All the given numbers are <b>written into the code</b>. Every exam quantity is one variable and is printed with 9 decimals: forward pass, total error, output deltas, the four output gradients, the hidden deltas (computed with the OLD w5…w8), the four hidden gradients and the new weights. Press <b>Trace step by step</b> and compare each line with the summary table.',
    say_tg: 'Ella given numbers-um <b>code-laye ezhudhirukku</b>. Ovvoru exam alavum oru variable, 9 decimals-la print aagum: forward pass, total error, output deltas, naalu output gradients, hidden deltas (PAZHAYA w5…w8 vechu), naalu hidden gradients, pudhu weights. <b>Trace step by step</b> press panni ovvoru line-aiyum summary table-oda compare pannunga.',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x1, x2 = 0.05, 0.10
t1, t2 = 0.01, 0.99
w1, w2, w3, w4 = 0.15, 0.20, 0.25, 0.30
w5, w6, w7, w8 = 0.40, 0.45, 0.50, 0.55
b1, b2, eta = 0.35, 0.60, 0.5

print("--- forward pass ---")
net_h1 = w1 * x1 + w2 * x2 + b1
out_h1 = sigmoid(net_h1)
net_h2 = w3 * x1 + w4 * x2 + b1
out_h2 = sigmoid(net_h2)
print("net_h1 =", round(net_h1, 9), " out_h1 =", round(out_h1, 9))
print("net_h2 =", round(net_h2, 9), " out_h2 =", round(out_h2, 9))
net_o1 = w5 * out_h1 + w6 * out_h2 + b2
out_o1 = sigmoid(net_o1)
net_o2 = w7 * out_h1 + w8 * out_h2 + b2
out_o2 = sigmoid(net_o2)
print("net_o1 =", round(net_o1, 9), " out_o1 =", round(out_o1, 9))
print("net_o2 =", round(net_o2, 9), " out_o2 =", round(out_o2, 9))
E = 0.5 * (t1 - out_o1) ** 2 + 0.5 * (t2 - out_o2) ** 2
print("E_total =", round(E, 9))

print("--- output layer ---")
d_o1 = (t1 - out_o1) * out_o1 * (1 - out_o1)
d_o2 = (t2 - out_o2) * out_o2 * (1 - out_o2)
print("delta_o1 =", round(d_o1, 9), " delta_o2 =", round(d_o2, 9))
g5, g6 = -d_o1 * out_h1, -d_o1 * out_h2
g7, g8 = -d_o2 * out_h1, -d_o2 * out_h2
print("dE/dw5..w8 =", round(g5, 9), round(g6, 9), round(g7, 9), round(g8, 9))

print("--- hidden layer (old w5..w8) ---")
d_h1 = out_h1 * (1 - out_h1) * (w5 * d_o1 + w7 * d_o2)
d_h2 = out_h2 * (1 - out_h2) * (w6 * d_o1 + w8 * d_o2)
print("delta_h1 =", round(d_h1, 9), " delta_h2 =", round(d_h2, 9))
g1, g2 = -d_h1 * x1, -d_h1 * x2
g3, g4 = -d_h2 * x1, -d_h2 * x2
print("dE/dw1..w4 =", round(g1, 9), round(g2, 9), round(g3, 9), round(g4, 9))

print("--- update: w_new = w - eta * dE/dw ---")
w1, w2, w3, w4 = w1 - eta * g1, w2 - eta * g2, w3 - eta * g3, w4 - eta * g4
w5, w6, w7, w8 = w5 - eta * g5, w6 - eta * g6, w7 - eta * g7, w8 - eta * g8
print("new w1..w4 =", round(w1, 9), round(w2, 9), round(w3, 9), round(w4, 9))
print("new w5..w8 =", round(w5, 9), round(w6, 9), round(w7, 9), round(w8, 9))`,
    vars: [['net_h1, out_h1', 'net input and output of h1', 'w1·x1 + w2·x2 + b1, then sigmoid', '0.3775, 0.593269992'], ['out_o1, out_o2', 'the two network outputs', 'sigmoid of the output net inputs', '0.75136507, 0.772928465'], ['E', 'total error', '½(t1 − o1)² + ½(t2 − o2)²', '0.298371109'], ['d_o1, d_o2', 'output deltas', '(t − o)·o(1 − o)', '−0.138498562, 0.038098237'], ['g5 … g8', 'gradients of the hidden → output weights', '−δ_o × out_h', '0.082167041, …'], ['d_h1, d_h2', 'hidden deltas', 'out_h(1 − out_h)·Σ w δ_o with the old w5…w8', '−0.008771355, −0.009954255'], ['w1 … w8 (new)', 'weights after the update', 'w − η·g', 'w5 = 0.35891648, w1 = 0.149780716']],
    vars_tg: [['h1-oda net input, output', 'w1·x1 + w2·x2 + b1, appuram sigmoid'], ['rendu network outputs', 'output net inputs-oda sigmoid'], ['total error', '½(t1 − o1)² + ½(t2 − o2)²'], ['output deltas', '(t − o)·o(1 − o)'], ['hidden → output weights gradients', '−δ_o × out_h'], ['hidden deltas', 'pazhaya w5…w8 vechu out_h(1 − out_h)·Σ w δ_o'], ['update-ku appuram weights', 'w − η·g']],
    help: { problem: 'Do one full backpropagation iteration on the 2-2-2 network (x = (0.05, 0.10), t = (0.01, 0.99), η = 0.5) and print every intermediate value.',
      formulas: [[R`\delta_o = (t - o)o(1 - o),\ \ \delta_h = out_h(1 - out_h)\sum w\,\delta_o,\ \ w^{+} = w - \eta\frac{\partial E}{\partial w}`, L2s('the three backprop formulas', 'moonu backprop formulas')]],
      steps: [['Forward pass.', R`out_{h1} = ${f6(M.h1)},\ out_{h2} = ${f6(M.h2)},\ out_{o1} = ${f6(M.o1)},\ out_{o2} = ${f6(M.o2)}`], ['Error.', R`E = ${f9(M.E)}`], ['Output layer.', R`\delta_{o1} = ${f6(M.d1)},\ \delta_{o2} = ${f6(M.d2)},\ \frac{\partial E}{\partial w_5} = ${f6(M.g[4])}`], ['Hidden layer.', R`\delta_{h1} = ${f9(M.dh1)},\ \delta_{h2} = ${f9(M.dh2)}`], ['New weights.', R`w_5 = ${f6(M.nw[4])},\ w_1 = ${f6(M.nw[0])}`]],
      answer: 'The printed values are exactly the summary table: E = 0.298371109, new w5 … w8 = 0.35891648, 0.408666186, 0.51130127, 0.561370121, new w1 … w4 = 0.149780716, 0.199561432, 0.249751144, 0.299502287.',
      tg: { problem: '2-2-2 network-la (x = (0.05, 0.10), t = (0.01, 0.99), η = 0.5) oru full backpropagation iteration panni ovvoru naduvula value-vaiyum print pannunga.',
        steps: ['Forward pass.', 'Error.', 'Output layer.', 'Hidden layer.', 'Pudhu weights.'], answer: 'Print aana values sariyaa summary table: E = 0.298371109, pudhu w5 … w8 = 0.35891648, 0.408666186, 0.51130127, 0.561370121, pudhu w1 … w4 = 0.149780716, 0.199561432, 0.249751144, 0.299502287.' } } },

  { t: 'Your 2-2-1 exam question (typed numbers, biases learn too)', kind: 'Data typed by the user',
    say: 'You <b>type</b> the question: inputs and target, the three weights into h1 (from x1, x2, bias), into h2, into y, and η — each line comma-separated. The default is the second worked example (x = (0, 1), t = 1, η = 0.25). The program prints the forward pass, δ_k, δ_1, δ_2, all nine new weights and the error after the step.',
    say_tg: 'Question-a neenga <b>type</b> pannunga: inputs, target, h1-kulla varra moonu weights (x1, x2, bias-la irundhu), h2-ku, y-ku, η — ovvoru line-um comma pottu. Default rendaavadhu worked example (x = (0, 1), t = 1, η = 0.25). Program forward pass, δ_k, δ_1, δ_2, ombadhu pudhu weights, step-ku appuram error print pannum.',
    input: '0, 1, 1\n0.6, -0.1, 0.3\n-0.3, 0.4, 0.5\n0.4, 0.1, -0.2\n0.25',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x1, x2, t = [float(v) for v in input("x1, x2, target: ").split(",")]
v11, v21, v01 = [float(v) for v in input("to h1 (from x1, x2, bias): ").split(",")]
v12, v22, v02 = [float(v) for v in input("to h2 (from x1, x2, bias): ").split(",")]
w1, w2, w0 = [float(v) for v in input("to y (from h1, h2, bias): ").split(",")]
eta = float(input("eta: "))

z1 = sigmoid(v01 + x1 * v11 + x2 * v21)
z2 = sigmoid(v02 + x1 * v12 + x2 * v22)
y = sigmoid(w0 + w1 * z1 + w2 * z2)
print("hidden:", round(z1, 4), round(z2, 4), " output y =", round(y, 4))
print("error E =", round(0.5 * (t - y) ** 2, 4))

dk = (t - y) * y * (1 - y)
d1 = dk * w1 * z1 * (1 - z1)
d2 = dk * w2 * z2 * (1 - z2)
print("delta_k =", round(dk, 4), " delta_1 =", round(d1, 4), " delta_2 =", round(d2, 4))

w1, w2, w0 = w1 + eta * dk * z1, w2 + eta * dk * z2, w0 + eta * dk
v11, v21, v01 = v11 + eta * d1 * x1, v21 + eta * d1 * x2, v01 + eta * d1
v12, v22, v02 = v12 + eta * d2 * x1, v22 + eta * d2 * x2, v02 + eta * d2
print("new w1, w2, w0 =", round(w1, 4), round(w2, 4), round(w0, 4))
print("new v11, v21, v01 =", round(v11, 4), round(v21, 4), round(v01, 4))
print("new v12, v22, v02 =", round(v12, 4), round(v22, 4), round(v02, 4))

z1 = sigmoid(v01 + x1 * v11 + x2 * v21)
z2 = sigmoid(v02 + x1 * v12 + x2 * v22)
y = sigmoid(w0 + w1 * z1 + w2 * z2)
print("after the step: y =", round(y, 4), " E =", round(0.5 * (t - y) ** 2, 4))`,
    vars: [['x1, x2, t', 'inputs and target you typed', 'input().split(",")', '0, 1, 1'], ['z1, z2', 'hidden outputs', 'sigmoid(bias + x1·v1j + x2·v2j)', '0.5498, 0.7109'], ['y', 'network output', 'sigmoid(w0 + w1·z1 + w2·z2)', '0.5227'], ['dk', 'output delta', '(t − y)·y(1 − y)', '0.1191'], ['d1, d2', 'hidden deltas', 'dk·wj·zj(1 − zj) with the OLD w1, w2', '0.0118, 0.0024'], ['w1, w2, w0 (new)', 'updated output weights and bias', 'w + η·dk·z (bias: input 1)', '0.4164, 0.1212, −0.1702']],
    vars_tg: [['type panna inputs, target', 'input().split(",")'], ['hidden outputs', 'sigmoid(bias + x1·v1j + x2·v2j)'], ['network output', 'sigmoid(w0 + w1·z1 + w2·z2)'], ['output delta', '(t − y)·y(1 − y)'], ['hidden deltas', 'PAZHAYA w1, w2 vechu dk·wj·zj(1 − zj)'], ['update aana output weights, bias', 'w + η·dk·z (bias: input 1)']],
    help: { problem: 'x = (0, 1), t = 1, η = 0.25; v11 = 0.6, v21 = −0.1, v01 = 0.3; v12 = −0.3, v22 = 0.4, v02 = 0.5; w1 = 0.4, w2 = 0.1, w0 = −0.2. Do one iteration.',
      formulas: [[R`\delta_k = (t - y)y(1 - y),\ \ \delta_j = \delta_k w_j z_j(1 - z_j),\ \ \Delta w = \eta\,\delta\cdot in`, L2s('2-2-1 rules', '2-2-1 rules')]],
      steps: [['Hidden.', R`z_1 = \sigma(0.2) = ${f4(X1.z1)},\ z_2 = \sigma(0.9) = ${f4(X1.z2)}`], ['Output and error.', R`y = \sigma(${f4(X1.yi)}) = ${f4(X1.y)},\ E = ${f4(X1.E)}`], ['Deltas.', R`\delta_k = ${f4(X1.dk)},\ \delta_1 = ${f4(X1.d1)},\ \delta_2 = ${(Math.round(X1.d2 * 1e5) / 1e5).toFixed(5)}`], ['Output weights.', R`w_1 = ${f4(X1.n.w1)},\ w_2 = ${f4(X1.n.w2)},\ w_0 = ${f4(X1.n.w0)}`], ['Hidden weights (v11, v12 unchanged since x1 = 0).', R`v_{21} = ${f4(X1.n.v21)},\ v_{01} = ${f4(X1.n.v01)},\ v_{22} = ${f4(X1.n.v22)},\ v_{02} = ${f4(X1.n.v02)}`], ['After the step.', R`y = ${f4(X1n.y)},\ E = ${f4(X1n.E)}`]],
      answer: `y = 0.5227 → 0.5363 and E = 0.1139 → 0.1075 after one step.`,
      tg: { problem: 'x = (0, 1), t = 1, η = 0.25; v11 = 0.6, v21 = −0.1, v01 = 0.3; v12 = −0.3, v22 = 0.4, v02 = 0.5; w1 = 0.4, w2 = 0.1, w0 = −0.2. Oru iteration pannunga.',
        steps: ['Hidden.', 'Output, error.', 'Deltas.', 'Output weights.', 'Hidden weights (x1 = 0, so v11, v12 maaraadhu).', 'Step-ku appuram.'], answer: 'Oru step-ku appuram y = 0.5227 → 0.5363, E = 0.1139 → 0.1075.' } } },

  { t: 'numpy: the same step with matrices', kind: 'Library: numpy',
    say: 'The weights become two 2×2 matrices (row j = weights coming into neuron j). Six numpy lines do the whole iteration: <code>W1 @ x</code> for the forward pass, <code>W2.T @ d_o</code> to send the output deltas back, <code>np.outer</code> for all gradients of a layer at once. The printed numbers are identical to example 1.',
    say_tg: 'Weights rendu 2×2 matrices aagudhu (row j = neuron j-kulla varra weights). Aaru numpy lines mottha iteration-aiyum pannum: forward-ku <code>W1 @ x</code>, output deltas-a pinnaadi anuppa <code>W2.T @ d_o</code>, oru layer-oda ella gradients-kkum <code>np.outer</code>. Print aagura numbers example 1-oda sariyaa same.',
    code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

x = np.array([0.05, 0.10])
t = np.array([0.01, 0.99])
W1 = np.array([[0.15, 0.20],      # row 1: w1, w2 (into h1)
               [0.25, 0.30]])     # row 2: w3, w4 (into h2)
W2 = np.array([[0.40, 0.45],      # row 1: w5, w6 (into o1)
               [0.50, 0.55]])     # row 2: w7, w8 (into o2)
b1, b2, eta = 0.35, 0.60, 0.5

h = sigmoid(W1 @ x + b1)                  # forward: hidden layer
o = sigmoid(W2 @ h + b2)                  # forward: output layer
E = 0.5 * np.sum((t - o) ** 2)
d_o = (t - o) * o * (1 - o)               # output deltas
d_h = (W2.T @ d_o) * h * (1 - h)          # hidden deltas (old W2)
gW2 = -np.outer(d_o, h)                   # dE/dW2
gW1 = -np.outer(d_h, x)                   # dE/dW1
W2 = W2 - eta * gW2
W1 = W1 - eta * gW1

np.set_printoptions(precision=9, suppress=True)
print("h =", h, " o =", o)
print("E =", round(E, 9))
print("d_o =", d_o, " d_h =", d_h)
print("new W2 =", W2.ravel())
print("new W1 =", W1.ravel())
o_new = sigmoid(W2 @ sigmoid(W1 @ x + b1) + b2)
print("E after one step =", round(0.5 * np.sum((t - o_new) ** 2), 9))`,
    vars: [['W1, W2', 'weight matrices', 'row j holds the weights into neuron j', '[[0.15, 0.2], [0.25, 0.3]], [[0.4, 0.45], [0.5, 0.55]]'], ['h, o', 'hidden and output vectors', 'sigmoid(W1 @ x + b1), sigmoid(W2 @ h + b2)', '[0.593270, 0.596884], [0.751365, 0.772928]'], ['d_o', 'output deltas', '(t − o) * o * (1 − o) element-wise', '[−0.138499, 0.038098]'], ['d_h', 'hidden deltas', '(W2.T @ d_o) * h * (1 − h), old W2', '[−0.008771, −0.009954]'], ['gW2, gW1', 'gradient matrices', '−np.outer(delta, input)', '2×2 each'], ['E after one step', 'error with the new matrices', 'forward again', '0.291027774']],
    vars_tg: [['weight matrices', 'row j-la neuron j-kulla varra weights'], ['hidden, output vectors', 'sigmoid(W1 @ x + b1), sigmoid(W2 @ h + b2)'], ['output deltas', '(t − o) * o * (1 − o) element-wise'], ['hidden deltas', '(W2.T @ d_o) * h * (1 − h), pazhaya W2'], ['gradient matrices', '−np.outer(delta, input)'], ['pudhu matrices-oda error', 'thirumba forward']],
    help: { problem: 'Repeat the worked example in matrix form and check that every number matches.',
      formulas: [[R`\boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h(1 - \mathbf h),\quad \frac{\partial E}{\partial W_2} = -\boldsymbol\delta_o\mathbf h^{\top}`, L2s('matrix form of backprop', 'backprop matrix form')]],
      steps: [['Forward.', R`\mathbf h = (${f6(M.h1)},\ ${f6(M.h2)}),\ \mathbf o = (${f6(M.o1)},\ ${f6(M.o2)})`], ['Output deltas.', R`\boldsymbol\delta_o = (${f6(M.d1)},\ ${f6(M.d2)})`], ['Back through W2ᵀ.', R`W_2^{\top}\boldsymbol\delta_o = (${f6(M.S1)},\ ${f6(M.S2)}),\ \boldsymbol\delta_h = (${f6(M.dh1)},\ ${f6(M.dh2)})`], ['New matrices and error.', R`W_2^{+} = \begin{bmatrix}${f6(M.nw[4])} & ${f6(M.nw[5])}\\ ${f6(M.nw[6])} & ${f6(M.nw[7])}\end{bmatrix},\ E^{+} = ${f6(M1.E)}`]],
      answer: 'numpy prints the same values as the unrolled code: the matrix form is just a compact way of writing the same arithmetic.',
      tg: { problem: 'Worked example-a matrix form-la thirumba panni ovvoru number-um match aagudhaa nu check pannunga.', steps: ['Forward.', 'Output deltas.', 'W2ᵀ vazhiya pinnaadi.', 'Pudhu matrices, error.'], answer: 'numpy unrolled code-oda adhe values print pannum: matrix form adhe arithmetic-a surukkamaa ezhudhura vazhi.' } } },

  { t: 'Gradient check: numerical slopes vs backprop', kind: 'Library: math (numerical check)',
    say: 'How do you know your backprop code is right? Nudge each weight by ε = 10⁻⁶ up and down, recompute the error, and take the slope (E(w + ε) − E(w − ε)) / 2ε. If all eight numerical slopes agree with the backprop gradients (gap below 10⁻⁷), the code is correct. Press <b>Run</b> (or trace; it is a short loop).',
    say_tg: 'Unga backprop code correct-aa nu epdi theriyum? Ovvoru weight-aiyum ε = 10⁻⁶ mela keezha nagarthi, error-a thirumba kandupidichu, slope (E(w + ε) − E(w − ε)) / 2ε edunga. Ettu numerical slopes-um backprop gradients-oda match aanaa (gap 10⁻⁷-ku keezha), code correct. <b>Run</b> press pannunga (illa trace; chinna loop).',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

X, T, B = (0.05, 0.10), (0.01, 0.99), (0.35, 0.60)

def error(w):
    h1 = sigmoid(w[0] * X[0] + w[1] * X[1] + B[0])
    h2 = sigmoid(w[2] * X[0] + w[3] * X[1] + B[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + B[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + B[1])
    return 0.5 * (T[0] - o1) ** 2 + 0.5 * (T[1] - o2) ** 2

def backprop_grads(w):
    h1 = sigmoid(w[0] * X[0] + w[1] * X[1] + B[0])
    h2 = sigmoid(w[2] * X[0] + w[3] * X[1] + B[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + B[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + B[1])
    d1 = (T[0] - o1) * o1 * (1 - o1)
    d2 = (T[1] - o2) * o2 * (1 - o2)
    dh1 = h1 * (1 - h1) * (w[4] * d1 + w[6] * d2)
    dh2 = h2 * (1 - h2) * (w[5] * d1 + w[7] * d2)
    return [-dh1 * X[0], -dh1 * X[1], -dh2 * X[0], -dh2 * X[1],
            -d1 * h1, -d1 * h2, -d2 * h1, -d2 * h2]

w = [0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.50, 0.55]
eps = 1e-6
bp = backprop_grads(w)
worst = 0
for i in range(8):
    up = w.copy(); up[i] += eps
    dn = w.copy(); dn[i] -= eps
    num = (error(up) - error(dn)) / (2 * eps)
    gap = abs(num - bp[i])
    worst = max(worst, gap)
    print(f"w{i + 1}: backprop {bp[i]:+.9f}   numeric {num:+.9f}   gap {gap:.1e}")
print("largest gap:", f"{worst:.1e}", "-> backprop is correct" if worst < 1e-7 else "-> check the formulas")`,
    vars: [['error(w)', 'total error for a list of 8 weights', 'a full forward pass', '0.298371109 at the given weights'], ['backprop_grads(w)', 'the 8 gradients from the backprop formulas', 'deltas × inputs', '[0.000438568, …, −0.022740242]'], ['up, dn', 'copies of w with one weight nudged', 'w[i] ± eps', 'eps = 1e-6'], ['num', 'numerical slope', '(error(up) − error(dn)) / (2·eps)', 'same as backprop to ~1e-11'], ['worst', 'largest gap over the 8 weights', 'max(|num − bp|)', 'about 1e-10']],
    vars_tg: [['8 weights list-ku total error', 'oru full forward pass'], ['backprop formulas-la irundhu 8 gradients', 'deltas × inputs'], ['oru weight nagartthina w copies', 'w[i] ± eps'], ['numerical slope', '(error(up) − error(dn)) / (2·eps)'], ['8 weights mela periya gap', 'max(|num − bp|)']],
    help: { problem: 'Check ∂E/∂w5 = 0.082167 numerically. Use ε = 0.0001 so that it can be done by calculator.',
      formulas: [[R`\frac{\partial E}{\partial w} \approx \frac{E(w + \varepsilon) - E(w - \varepsilon)}{2\varepsilon}`, L2s('central difference: error about ε²', 'central difference: error kittatthatta ε²')]],
      steps: [['Error with w5 = 0.4001.', R`E = 0.298379325`], ['Error with w5 = 0.3999.', R`E = 0.298362892`], ['Slope.', R`\frac{0.298379325 - 0.298362892}{0.0002} = 0.082167`], ['Backprop.', R`-\delta_{o1}\,out_{h1} = 0.082167041`]],
      answer: 'All eight gaps are below 1e-10, so the backprop gradients are correct.',
      tg: { problem: '∂E/∂w5 = 0.082167-a numerical-aa check pannunga. Calculator-la panna mudiyura maadhiri ε = 0.0001.', steps: ['w5 = 0.4001-oda error.', 'w5 = 0.3999-oda error.', 'Slope.', 'Backprop.'], answer: 'Ettu gaps-um 1e-10-ku keezha, so backprop gradients correct.' } } },

  { t: 'Training for 10 000 iterations, with the error curve', kind: 'Library: matplotlib',
    say: 'The training step is wrapped in a function and repeated 10 001 times for η = 0.5 and η = 2. The program prints E and the outputs at the checkpoints and draws both error curves on a log scale. Press <b>Run</b> (too many steps to trace; it takes a few seconds).',
    say_tg: 'Training step oru function-kulla pottu η = 0.5, η = 2-ku 10 001 thadava repeat aagudhu. Program checkpoints-la E, outputs print panni rendu error curves-aiyum log scale-la varaiyum. <b>Run</b> press pannunga (trace panna romba steps; konjam seconds aagum).',
    code: `import math
import matplotlib.pyplot as plt

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_step(w, eta, x=(0.05, 0.10), t=(0.01, 0.99), b=(0.35, 0.60)):
    h1 = sigmoid(w[0] * x[0] + w[1] * x[1] + b[0])
    h2 = sigmoid(w[2] * x[0] + w[3] * x[1] + b[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + b[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + b[1])
    E = 0.5 * (t[0] - o1) ** 2 + 0.5 * (t[1] - o2) ** 2
    d1 = (t[0] - o1) * o1 * (1 - o1)
    d2 = (t[1] - o2) * o2 * (1 - o2)
    dh1 = h1 * (1 - h1) * (w[4] * d1 + w[6] * d2)
    dh2 = h2 * (1 - h2) * (w[5] * d1 + w[7] * d2)
    step = [dh1 * x[0], dh1 * x[1], dh2 * x[0], dh2 * x[1],
            d1 * h1, d1 * h2, d2 * h1, d2 * h2]
    new_w = [wi + eta * s for wi, s in zip(w, step)]
    return new_w, E, (o1, o2)

curves = {}
for eta in [0.5, 2.0]:
    w = [0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.50, 0.55]
    errors = []
    for it in range(10001):
        new_w, E, out = train_step(w, eta)
        errors.append(E)
        if eta == 0.5 and it in (0, 1, 10, 100, 1000, 10000):
            print(f"eta 0.5, after {it:5d} iterations: E = {E:.9f}  outputs = {out[0]:.6f}, {out[1]:.6f}")
        w = new_w
    curves[eta] = errors
print("eta 2.0, after 10000 iterations: E =", f"{curves[2.0][10000]:.9f}")

plt.figure(figsize=(8, 4))
for eta, errors in curves.items():
    plt.plot(range(1, 10002), errors, label=f"eta = {eta}")
plt.xscale("log")
plt.xlabel("iteration (log scale)")
plt.ylabel("total error E")
plt.title("Backpropagation on the 2-2-2 network")
plt.legend()
plt.show()`,
    vars: [['train_step(w, eta)', 'one forward + backward + update', 'returns new_w, E, outputs', 'E for the weights passed in'], ['errors', 'E before each update', 'list of 10 001 values', 'errors[0] = 0.298371109'], ['errors[1]', 'error after one update', 'second call', '0.291027774'], ['errors[10000]', 'error after 10 000 updates (η = 0.5)', 'last value', '0.000035102'], ['curves[2.0]', 'the same with η = 2', 'bigger steps', 'E = 0.000000965 at 10 000']],
    vars_tg: [['oru forward + backward + update', 'new_w, E, outputs return pannum'], ['ovvoru update-kkum munnaadi E', '10 001 values list'], ['oru update-ku appuram error', 'rendaavadhu call'], ['10 000 updates-ku appuram error (η = 0.5)', 'kadaisi value'], ['η = 2-oda adhe', 'periya steps']],
    help: { problem: 'How does E change over 10 000 iterations with η = 0.5, and what does a bigger η do?',
      formulas: [[R`w^{(k+1)} = w^{(k)} - \eta\nabla E(w^{(k)})`, L2s('repeated gradient descent', 'thirumba thirumba gradient descent')]],
      steps: [['k = 0, 1.', R`E = 0.298371,\ 0.291028`], ['k = 10, 100.', R`E = 0.220919,\ 0.020047`], ['k = 1000, 10 000.', R`E = 0.001114,\ 0.000035102`], ['Outputs at 10 000.', R`o_1 = 0.015914,\ o_2 = 0.984064`], ['η = 2 at 10 000.', R`E = 0.000000965`]],
      answer: 'With η = 0.5 the error falls to 0.000035102 after 10 000 iterations; η = 2 gets lower (0.000000965) because this problem has only one training example.',
      tg: { problem: 'η = 0.5-oda 10 000 iterations-la E epdi maarudhu, periya η enna pannum?', steps: ['k = 0, 1.', 'k = 10, 100.', 'k = 1000, 10 000.', '10 000-la outputs.', '10 000-la η = 2.'], answer: 'η = 0.5-la 10 000 iterations-ku appuram error 0.000035102; η = 2 innum kammi (0.000000965), yenna indha problem-la oru training example dhaan.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
print(round(1 / (1 + math.exp(-0.3775)), 4))`, opts: ['0.5933', '0.4067', '0.3775'], ans: '0.5933',
    why: 'This is out_h1 = σ(0.3775) = 1 / (1 + 0.685573) = 0.5933. (0.4067 = 1 − σ, 0.3775 is the net input itself.)',
    why_tg: 'Idhu out_h1 = σ(0.3775) = 1 / (1 + 0.685573) = 0.5933. (0.4067 = 1 − σ, 0.3775 net input-e.)' },
  { lv: 'b', code: `t, o = 0.01, 0.8
print(round((t - o) * o * (1 - o), 4))`, opts: ['-0.1264', '-0.79', '0.1264'], ans: '-0.1264',
    why: 'Output delta: (0.01 − 0.8) × 0.8 × 0.2 = −0.79 × 0.16 = −0.1264. −0.79 forgets the derivative; +0.1264 has the sign flipped.',
    why_tg: 'Output delta: (0.01 − 0.8) × 0.8 × 0.2 = −0.79 × 0.16 = −0.1264. −0.79 derivative-a marakkudhu; +0.1264 sign maarinadhu.' },
  { lv: 'b', code: `w, eta, grad = 0.40, 0.5, 0.08
print(round(w - eta * grad, 2))`, opts: ['0.36', '0.44', '0.32'], ans: '0.36',
    why: 'w − η·∂E/∂w = 0.40 − 0.5 × 0.08 = 0.40 − 0.04 = 0.36. A positive gradient lowers the weight.',
    why_tg: 'w − η·∂E/∂w = 0.40 − 0.5 × 0.08 = 0.40 − 0.04 = 0.36. Positive gradient weight-a kuraikkum.' },
  { lv: 'a', code: `h = 0.6
ws = [0.4, 0.5]
ds = [-0.1, 0.04]
print(round(h * (1 - h) * sum(w * d for w, d in zip(ws, ds)), 4))`, opts: ['-0.0048', '-0.02', '0.0048'], ans: '-0.0048',
    why: 'Hidden delta: Σ w·δ = 0.4(−0.1) + 0.5(0.04) = −0.04 + 0.02 = −0.02; times h(1 − h) = 0.24 → −0.0048. −0.02 forgets the slope.',
    why_tg: 'Hidden delta: Σ w·δ = 0.4(−0.1) + 0.5(0.04) = −0.02; × h(1 − h) = 0.24 → −0.0048. −0.02 slope-a marakkudhu.' },
  { lv: 'a', code: `import numpy as np
d = np.array([-0.1, 0.05])
h = np.array([0.5, 0.6])
print(np.outer(d, h).shape)`, opts: ['(2, 2)', '(2,)', '(4,)'], ans: '(2, 2)',
    why: 'np.outer of two length-2 vectors is a 2×2 matrix: entry (k, j) = δ_k·h_j, one for every hidden → output weight.',
    why_tg: 'Rendu length-2 vectors-oda np.outer oru 2×2 matrix: entry (k, j) = δ_k·h_j, ovvoru hidden → output weight-kkum onnu.' },
];

const NUMERIC = [
  { lv: 'b', q: `A hidden neuron has net input 0.3775. Find its output ${T(R`out = \sigma(0.3775)`)}. Use ${T(R`e^{-0.3775} = 0.685573`)}. Give 6 decimals.`, ans: 0.593270, tol: 0.0005, unit: '', hint: '1 ÷ (1 + 0.685573).',
    trap: v => Math.abs(v - 0.406730) < 0.001 ? 'That is 1 − σ(0.3775). The sigmoid is 1 / (1 + e^(−net)).' : '',
    steps: [['Denominator.', R`1 + 0.685573 = 1.685573`], ['Divide.', R`out_{h1} = 1/1.685573 = 0.593270`]], answer: 'out_h1 = 0.593270',
    tg: { q: `Oru hidden neuron-oda net input 0.3775. Adhoda output ${T(R`out = \sigma(0.3775)`)} kandupidinga. ${T(R`e^{-0.3775} = 0.685573`)} use pannunga. 6 decimals.`, hint: '1 ÷ (1 + 0.685573).', steps: ['Denominator.', 'Divide.'], answer: 'out_h1 = 0.593270', trap: 'Adhu 1 − σ(0.3775). Sigmoid = 1 / (1 + e^(−net)).' } },
  { lv: 'b', q: 'Outputs o1 = 0.751365 and o2 = 0.772928, targets 0.01 and 0.99. Find the total error E = ½Σ(t − o)².', ans: 0.298371, tol: 0.0005, unit: '', hint: 'Half of each squared difference, then add.',
    trap: v => Math.abs(v - 0.596742) < 0.001 ? 'You forgot the ½: that is 2E.' : '',
    steps: [['First output.', R`\tfrac12(0.01 - 0.751365)^2 = 0.274811`], ['Second output.', R`\tfrac12(0.99 - 0.772928)^2 = 0.023560`], ['Add.', R`E = 0.298371`]], answer: 'E = 0.298371',
    tg: { q: 'Outputs o1 = 0.751365, o2 = 0.772928, targets 0.01, 0.99. Total error E = ½Σ(t − o)² kandupidinga.', hint: 'Ovvoru squared difference-oda paadhi, appuram add.', steps: ['Modhal output.', 'Rendaavadhu output.', 'Add.'], answer: 'E = 0.298371', trap: '½-a marandhuteenga: adhu 2E.' } },
  { lv: 'b', q: 'Find the output delta δ_o1 = (t1 − o1)·o1(1 − o1) for t1 = 0.01, o1 = 0.751365.', ans: -0.138499, tol: 0.0005, unit: '', hint: '(0.01 − 0.751365) × 0.751365 × 0.248635.',
    trap: v => Math.abs(v + 0.741365) < 0.001 ? 'You forgot the sigmoid slope o1(1 − o1) = 0.186816.' : Math.abs(v - 0.138499) < 0.001 ? 'Sign error: t1 − o1 is negative because o1 is above the target.' : '',
    steps: [['Error part.', R`0.01 - 0.751365 = -0.741365`], ['Slope part.', R`0.751365 \times 0.248635 = 0.186816`], ['Multiply.', R`\delta_{o1} = -0.741365 \times 0.186816 = -0.138499`]], answer: 'δ_o1 = −0.138499',
    tg: { q: 't1 = 0.01, o1 = 0.751365-ku output delta δ_o1 = (t1 − o1)·o1(1 − o1) kandupidinga.', hint: '(0.01 − 0.751365) × 0.751365 × 0.248635.', steps: ['Error part.', 'Slope part.', 'Multiply.'], answer: 'δ_o1 = −0.138499', trap: 'Sigmoid slope o1(1 − o1) = 0.186816-a marandhuteenga. (+0.138499-na sign thappu: o1 target-ku mela, so t1 − o1 negative.)' } },
  { lv: 'b', q: 'With δ_o1 = −0.138499, out_h1 = 0.593270, w5 = 0.40 and η = 0.5, find the new w5.', ans: 0.358916, tol: 0.0005, unit: '', hint: '∂E/∂w5 = −δ_o1·out_h1; then w5 − η·∂E/∂w5.',
    trap: v => Math.abs(v - 0.441084) < 0.001 ? 'Sign error: you added η·∂E/∂w5. Subtract it (or add η·δ·out_h, with δ negative).' : '',
    steps: [['Gradient.', R`\frac{\partial E}{\partial w_5} = 0.138499 \times 0.593270 = 0.082167`], ['Step.', R`0.5 \times 0.082167 = 0.041084`], ['New weight.', R`w_5 = 0.40 - 0.041084 = 0.358916`]], answer: 'w5 = 0.358916',
    tg: { q: 'δ_o1 = −0.138499, out_h1 = 0.593270, w5 = 0.40, η = 0.5-ku pudhu w5 kandupidinga.', hint: '∂E/∂w5 = −δ_o1·out_h1; appuram w5 − η·∂E/∂w5.', steps: ['Gradient.', 'Step.', 'Pudhu weight.'], answer: 'w5 = 0.358916', trap: 'Sign thappu: η·∂E/∂w5-a add pannirukeenga. Kazhinga (illa δ negative-oda η·δ·out_h add pannunga).' } },
  { lv: 'a', q: 'Find the hidden delta δ_h1 = out_h1(1 − out_h1)(w5 δ_o1 + w7 δ_o2) with out_h1 = 0.593270, w5 = 0.40, w7 = 0.50, δ_o1 = −0.138499, δ_o2 = 0.038098 (old weights).', ans: -0.008771, tol: 0.00005, unit: '', hint: 'Σ = 0.40(−0.138499) + 0.50(0.038098); slope = 0.593270 × 0.406730.',
    trap: v => Math.abs(v + 0.007294) < 0.0002 ? 'You used the updated w5 = 0.358916 and w7 = 0.511301. Use the old 0.40 and 0.50.' : Math.abs(v + 0.036350) < 0.0005 ? 'You forgot to multiply by out_h1(1 − out_h1) = 0.241301.' : Math.abs(v + 0.013368) < 0.0002 ? 'You used only the path through o1. Add w7·δ_o2 as well.' : '',
    steps: [['Sum of w·δ.', R`0.40(-0.138499) + 0.50(0.038098) = -0.055400 + 0.019049 = -0.036350`], ['Slope of h1.', R`0.593270 \times 0.406730 = 0.241301`], ['Multiply.', R`\delta_{h1} = 0.241301 \times (-0.036350) = -0.008771`]], answer: 'δ_h1 = −0.008771',
    tg: { q: 'out_h1 = 0.593270, w5 = 0.40, w7 = 0.50, δ_o1 = −0.138499, δ_o2 = 0.038098 (pazhaya weights) vechu hidden delta δ_h1 = out_h1(1 − out_h1)(w5 δ_o1 + w7 δ_o2) kandupidinga.', hint: 'Σ = 0.40(−0.138499) + 0.50(0.038098); slope = 0.593270 × 0.406730.', steps: ['w·δ sum.', 'h1 slope.', 'Multiply.'], answer: 'δ_h1 = −0.008771', trap: 'Update aana w5 = 0.358916, w7 = 0.511301 use pannirukeenga; pazhaya 0.40, 0.50 use pannunga. (−0.036350-na slope 0.241301-aal multiply pannala; −0.013368-na o1 path mattum.)' } },
  { lv: 'a', q: 'In the 2-2-1 example: y = 0.5227, t = 1, z1 = 0.5498, w1 = 0.4, η = 0.25. Find δ_k and then the new w1. Give the new w1.', ans: 0.4164, tol: 0.0005, unit: '', hint: 'δ_k = (1 − 0.5227) × 0.5227 × 0.4773; Δw1 = 0.25 × δ_k × 0.5498.',
    trap: v => Math.abs(v - 0.3836) < 0.001 ? 'Sign error: with δ_k = (t − y)y(1 − y) the update is w + ηδz.' : Math.abs(v - 0.4656) < 0.002 ? 'You forgot the derivative y(1 − y) in δ_k.' : '',
    steps: [['Output delta.', R`\delta_k = 0.4773 \times 0.5227 \times 0.4773 = 0.1191`], ['Change.', R`\Delta w_1 = 0.25 \times 0.1191 \times 0.5498 = 0.0164`], ['New weight.', R`w_1 = 0.4 + 0.0164 = 0.4164`]], answer: 'δ_k = 0.1191, new w1 = 0.4164',
    tg: { q: '2-2-1 example-la: y = 0.5227, t = 1, z1 = 0.5498, w1 = 0.4, η = 0.25. δ_k, appuram pudhu w1 kandupidinga. Pudhu w1 kudunga.', hint: 'δ_k = (1 − 0.5227) × 0.5227 × 0.4773; Δw1 = 0.25 × δ_k × 0.5498.', steps: ['Output delta.', 'Maatram.', 'Pudhu weight.'], answer: 'δ_k = 0.1191, pudhu w1 = 0.4164', trap: 'Sign thappu: δ_k = (t − y)y(1 − y)-na update w + ηδz. (0.4656-na δ_k-la y(1 − y) marandhuteenga.)' } },
];

const FILL = [
  { lv: 'b', t: 'Forward pass through h2 and o2', q: 'Using the worked-example weights, find net_h2, out_h2, net_o2, out_o2 and E_o2 (out_h1 = 0.593270).',
    steps: [{ l: 'Net input of h2:', pre: R`net_{h2} = 0.25(0.05) + 0.30(0.10) + 0.35 =`, ans: 0.3925, tol: 0.0001, hint: '0.0125 + 0.03 + 0.35.' },
      { l: 'Output of h2:', pre: R`out_{h2} = \sigma(0.3925) =`, ans: 0.596884, tol: 0.0005, hint: 'e^(−0.3925) = 0.675366; 1 ÷ 1.675366.' },
      { l: 'Net input of o2:', pre: R`net_{o2} = 0.50(0.593270) + 0.55(0.596884) + 0.60 =`, ans: 1.224921, tol: 0.0005, hint: '0.296635 + 0.328286 + 0.60.' },
      { l: 'Output of o2:', pre: R`out_{o2} = \sigma(1.224921) =`, ans: 0.772928, tol: 0.0005, hint: 'e^(−1.224921) = 0.293781; 1 ÷ 1.293781.' },
      { l: 'Error of o2:', pre: R`E_{o2} = \tfrac12(0.99 - 0.772928)^2 =`, ans: 0.023560, tol: 0.0002, hint: '0.217072² = 0.047120; half of it.' }],
    answer: 'net_h2 = 0.3925, out_h2 = 0.596884, net_o2 = 1.224921, out_o2 = 0.772928, E_o2 = 0.023560.',
    tg: { t: 'h2, o2 vazhiya forward pass', q: 'Worked-example weights vechu net_h2, out_h2, net_o2, out_o2, E_o2 kandupidinga (out_h1 = 0.593270).',
      steps: ['h2-oda net input:', 'h2-oda output:', 'o2-oda net input:', 'o2-oda output:', 'o2-oda error:'],
      hints: ['0.0125 + 0.03 + 0.35.', 'e^(−0.3925) = 0.675366; 1 ÷ 1.675366.', '0.296635 + 0.328286 + 0.60.', 'e^(−1.224921) = 0.293781; 1 ÷ 1.293781.', '0.217072² = 0.047120; adhoda paadhi.'], answer: 'net_h2 = 0.3925, out_h2 = 0.596884, net_o2 = 1.224921, out_o2 = 0.772928, E_o2 = 0.023560.' } },
  { lv: 'b', t: 'Updating w7 (output layer)', q: 'With t2 = 0.99, out_o2 = 0.772928, out_h1 = 0.593270, w7 = 0.50, η = 0.5, find the new w7.',
    steps: [{ l: 'Error part:', pre: R`t_2 - o_2 =`, ans: 0.217072, tol: 0.0002, hint: '0.99 − 0.772928.' },
      { l: 'Sigmoid slope:', pre: R`o_2(1 - o_2) =`, ans: 0.175510, tol: 0.0002, hint: '0.772928 × 0.227072.' },
      { l: 'Delta:', pre: R`\delta_{o2} =`, ans: 0.038098, tol: 0.0002, hint: 'Multiply the two parts.' },
      { l: 'Gradient:', pre: R`\frac{\partial E}{\partial w_7} = -\delta_{o2}\,out_{h1} =`, ans: -0.022603, tol: 0.0002, hint: '−0.038098 × 0.593270.' },
      { l: 'New weight:', pre: R`w_7^{+} = 0.50 - 0.5\,(-0.022603) =`, ans: 0.511301, tol: 0.0002, hint: 'Minus a negative = plus.' }],
    answer: 'δ_o2 = 0.038098, ∂E/∂w7 = −0.022603, new w7 = 0.511301 (it goes up because o2 is below its target).',
    tg: { t: 'w7 update (output layer)', q: 't2 = 0.99, out_o2 = 0.772928, out_h1 = 0.593270, w7 = 0.50, η = 0.5 vechu pudhu w7 kandupidinga.',
      steps: ['Error part:', 'Sigmoid slope:', 'Delta:', 'Gradient:', 'Pudhu weight:'],
      hints: ['0.99 − 0.772928.', '0.772928 × 0.227072.', 'Rendu parts-aiyum multiply.', '−0.038098 × 0.593270.', 'Negative-a kazhichaa plus.'], answer: 'δ_o2 = 0.038098, ∂E/∂w7 = −0.022603, pudhu w7 = 0.511301 (o2 target-ku keezha irukuradhaala yerudhu).' } },
  { lv: 'a', t: 'Hidden delta δ_h2 and the new w4', q: 'With δ_o1 = −0.138499, δ_o2 = 0.038098, old w6 = 0.45, w8 = 0.55, out_h2 = 0.596884, x2 = 0.10, w4 = 0.30, η = 0.5, find the new w4.',
    steps: [{ l: 'Sum of w·δ (old weights):', pre: R`0.45(-0.138499) + 0.55(0.038098) =`, ans: -0.041370, tol: 0.0002, hint: '−0.062325 + 0.020954.' },
      { l: 'Slope of h2:', pre: R`out_{h2}(1 - out_{h2}) =`, ans: 0.240613, tol: 0.0002, hint: '0.596884 × 0.403116.' },
      { l: 'Hidden delta:', pre: R`\delta_{h2} =`, ans: -0.009954, tol: 0.00005, hint: '0.240613 × (−0.041370).' },
      { l: 'Gradient:', pre: R`\frac{\partial E}{\partial w_4} = -\delta_{h2}\,x_2 =`, ans: 0.000995, tol: 0.00002, hint: '0.009954 × 0.10.' },
      { l: 'New weight:', pre: R`w_4^{+} = 0.30 - 0.5(0.000995) =`, ans: 0.299502, tol: 0.00002, hint: '0.30 − 0.000498.' }],
    answer: 'Σ = −0.041370, δ_h2 = −0.009954, ∂E/∂w4 = 0.000995, new w4 = 0.299502.',
    tg: { t: 'Hidden delta δ_h2, pudhu w4', q: 'δ_o1 = −0.138499, δ_o2 = 0.038098, pazhaya w6 = 0.45, w8 = 0.55, out_h2 = 0.596884, x2 = 0.10, w4 = 0.30, η = 0.5 vechu pudhu w4 kandupidinga.',
      steps: ['w·δ sum (pazhaya weights):', 'h2 slope:', 'Hidden delta:', 'Gradient:', 'Pudhu weight:'],
      hints: ['−0.062325 + 0.020954.', '0.596884 × 0.403116.', '0.240613 × (−0.041370).', '0.009954 × 0.10.', '0.30 − 0.000498.'], answer: 'Σ = −0.041370, δ_h2 = −0.009954, ∂E/∂w4 = 0.000995, pudhu w4 = 0.299502.' } },
];

/* ---------- Try it yourself ---------- */
const PY_SIG = `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))
`;
const PY_W0 = `W = [0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.50, 0.55]`;
const PY_TRAIN_TAIL = `
W0 = [0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.50, 0.55]
w_final, errs = train(W0, 0.5, 1000)
for k in [0, 1, 10, 100, 1000]:
    if k < len(errs):
        print("iteration", k, "E =", round(errs[k], 6))
print("gradient check passed:", grad_check(W0) < 1e-7)
print("error went down:", len(errs) > 1 and errs[-1] < errs[0])`;
const TRYIT = [
  { label: 'Basic', title: 'The forward pass of the 2-2-2 network', story: 'Before any learning, the network must be able to make a prediction. Write the forward pass of the worked example.',
    task: 'Complete <code>forward(x, w, b)</code>: x = (x1, x2), w = [w1, …, w8], b = (b1, b2). Return <code>[out_h1, out_h2, out_o1, out_o2]</code> (w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2, w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2). The checks also use other weights.',
    starter: `${PY_SIG}
def forward(x, w, b):
    # net_h1 = w1*x1 + w2*x2 + b1, out_h1 = sigmoid(net_h1), ... same for h2
    # net_o1 = w5*out_h1 + w6*out_h2 + b2, ... same for o2
    return [0, 0, 0, 0]

${PY_W0}
print([round(v, 6) for v in forward((0.05, 0.10), W, (0.35, 0.60))])`,
    sol: `${PY_SIG}
def forward(x, w, b):
    h1 = sigmoid(w[0] * x[0] + w[1] * x[1] + b[0])
    h2 = sigmoid(w[2] * x[0] + w[3] * x[1] + b[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + b[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + b[1])
    return [h1, h2, o1, o2]

${PY_W0}
print([round(v, 6) for v in forward((0.05, 0.10), W, (0.35, 0.60))])`, input: '',
    tests: [['out_o1 = 0.751365 for the worked example', 'abs(forward((0.05, 0.10), W, (0.35, 0.60))[2] - 0.751365) < 1e-6'],
      ['all weights 0: hidden = σ(b1), outputs = σ(b2)', 'abs(forward((1, 2), [0] * 8, (0.0, 0.6))[0] - 0.5) < 1e-9 and abs(forward((1, 2), [0] * 8, (0.0, 0.6))[3] - 0.645656) < 1e-6'],
      ['other weights: x = (1, 0), w = [1, 0, 0, 1, 1, 0, 0, 1], b = (0, 0)', 'all(abs(a - b) < 1e-6 for a, b in zip(forward((1, 0), [1, 0, 0, 1, 1, 0, 0, 1], (0, 0)), [0.731059, 0.5, 0.675038, 0.622459]))'],
      ['prints the four outputs', /0\.59327, 0\.596884, 0\.751365, 0\.772928/]],
    hint: 'h1 = sigmoid(w[0] * x[0] + w[1] * x[1] + b[0]); h2 uses w[2], w[3]; o1 = sigmoid(w[4] * h1 + w[5] * h2 + b[1]); o2 uses w[6], w[7].',
    tg: { story: 'Edhaiyum learn panradhukku munnaadi network oru prediction pannanum. Worked example-oda forward pass ezhudhunga.', task: '<code>forward(x, w, b)</code> complete pannunga: x = (x1, x2), w = [w1, …, w8], b = (b1, b2). <code>[out_h1, out_h2, out_o1, out_o2]</code> return pannanum (w1: x1→h1, w2: x2→h1, w3: x1→h2, w4: x2→h2, w5: h1→o1, w6: h2→o1, w7: h1→o2, w8: h2→o2). Checks vera weights-um use pannum.',
      plan: '(1) h1, h2: inputs weighted sum + b1, sigmoid. (2) o1, o2: h1, h2-oda OUTPUTS weighted sum + b2, sigmoid. (3) Naalaiyum list-aa return.', hint: 'h1 = sigmoid(w[0] * x[0] + w[1] * x[1] + b[0]); h2-ku w[2], w[3]; o1 = sigmoid(w[4] * h1 + w[5] * h2 + b[1]); o2-ku w[6], w[7].' } },

  { label: 'Basic', title: 'Total error and output deltas', story: 'The exam always asks for E and the two output deltas. Two tiny functions do it.',
    task: 'Complete <code>total_error(t, o)</code> = ½Σ(t − o)² for lists t and o, and <code>output_delta(t, o)</code> = (t − o)·o(1 − o) for one output neuron.',
    starter: `def total_error(t, o):
    # half the sum of squared differences
    return 0

def output_delta(t, o):
    # (t - o) * slope of the sigmoid
    return 0

print(round(total_error([0.01, 0.99], [0.751365, 0.772928]), 6))
print(round(output_delta(0.01, 0.751365), 6), round(output_delta(0.99, 0.772928), 6))`,
    sol: `def total_error(t, o):
    return 0.5 * sum((ti - oi) ** 2 for ti, oi in zip(t, o))

def output_delta(t, o):
    return (t - o) * o * (1 - o)

print(round(total_error([0.01, 0.99], [0.751365, 0.772928]), 6))
print(round(output_delta(0.01, 0.751365), 6), round(output_delta(0.99, 0.772928), 6))`, input: '',
    tests: [['E = 0.298371 for the worked example', 'abs(total_error([0.01, 0.99], [0.751365, 0.772928]) - 0.298371) < 1e-5'], ['E for other numbers (with the ½)', 'abs(total_error([1, 0], [0.5, 0.5]) - 0.25) < 1e-12 and abs(total_error([1, 0, 1], [0.8, 0.1, 0.4]) - 0.205) < 1e-12'],
      ['δ_o1 = −0.138499 (negative: output too high)', 'abs(output_delta(0.01, 0.751365) + 0.138499) < 1e-6'], ['δ for t = 1, o = 0.5 is 0.125', 'abs(output_delta(1, 0.5) - 0.125) < 1e-12 and abs(output_delta(0, 0.9) + 0.081) < 1e-12'], ['prints 0.298371 and the two deltas', /0\.298371[\s\S]*-0\.138499 0\.038098/]],
    hint: 'return 0.5 * sum((ti - oi) ** 2 for ti, oi in zip(t, o)); output_delta: return (t - o) * o * (1 - o)',
    tg: { story: 'Exam eppovum E-um rendu output deltas-um kekkum. Rendu chinna functions adha pannum.', task: 'Lists t, o-ku <code>total_error(t, o)</code> = ½Σ(t − o)², oru output neuron-ku <code>output_delta(t, o)</code> = (t − o)·o(1 − o) complete pannunga.',
      plan: '(1) zip(t, o) vechu ovvoru (t − o)²-um, sum, × 0.5. (2) Delta: (t − o) × o × (1 − o).', hint: 'return 0.5 * sum((ti - oi) ** 2 for ti, oi in zip(t, o)); output_delta: return (t - o) * o * (1 - o)' } },

  { label: 'Basic', title: 'Update the four output weights', story: 'With the two output deltas known, the hidden → output weights can be updated: w + η·δ·out_h.',
    task: 'Complete <code>new_output_weights(w58, d_o, h, eta)</code>: w58 = [w5, w6, w7, w8], d_o = [δ_o1, δ_o2], h = [out_h1, out_h2]. Return the new [w5, w6, w7, w8] (w5, w6 go into o1; w7, w8 into o2; w5, w7 start at h1).',
    starter: `def new_output_weights(w58, d_o, h, eta):
    # w5 + eta * d_o1 * h1, w6 + eta * d_o1 * h2, w7 + eta * d_o2 * h1, w8 + eta * d_o2 * h2
    return list(w58)

new = new_output_weights([0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237], [0.593269992, 0.596884378], 0.5)
print([round(v, 6) for v in new])`,
    sol: `def new_output_weights(w58, d_o, h, eta):
    w5, w6, w7, w8 = w58
    d1, d2 = d_o
    h1, h2 = h
    return [w5 + eta * d1 * h1, w6 + eta * d1 * h2,
            w7 + eta * d2 * h1, w8 + eta * d2 * h2]

new = new_output_weights([0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237], [0.593269992, 0.596884378], 0.5)
print([round(v, 6) for v in new])`, input: '',
    tests: [['worked example: new w5 = 0.358916, w8 = 0.561370', 'abs(new_output_weights([0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237], [0.593269992, 0.596884378], 0.5)[0] - 0.358916) < 1e-6 and abs(new_output_weights([0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237], [0.593269992, 0.596884378], 0.5)[3] - 0.561370) < 1e-6'],
      ['other numbers: [1, 1, 1, 1], δ = [0.1, −0.2], h = [0.5, 1.0], η = 1', 'all(abs(a - b) < 1e-12 for a, b in zip(new_output_weights([1, 1, 1, 1], [0.1, -0.2], [0.5, 1.0], 1.0), [1.05, 1.1, 0.9, 0.8]))'],
      ['the right delta goes with the right weight (w6 uses δ_o1 and h2)', 'abs(new_output_weights([0, 0, 0, 0], [1.0, 0.0], [0.2, 0.7], 1.0)[1] - 0.7) < 1e-12 and new_output_weights([0, 0, 0, 0], [1.0, 0.0], [0.2, 0.7], 1.0)[2] == 0'],
      ['prints the four new weights', /0\.358916, 0\.408666, 0\.511301, 0\.56137/]],
    hint: 'Unpack: w5, w6, w7, w8 = w58; d1, d2 = d_o; h1, h2 = h. Then return [w5 + eta * d1 * h1, w6 + eta * d1 * h2, w7 + eta * d2 * h1, w8 + eta * d2 * h2].',
    tg: { story: 'Rendu output deltas therinjadhum hidden → output weights-a update pannalaam: w + η·δ·out_h.', task: '<code>new_output_weights(w58, d_o, h, eta)</code> complete pannunga: w58 = [w5, w6, w7, w8], d_o = [δ_o1, δ_o2], h = [out_h1, out_h2]. Pudhu [w5, w6, w7, w8] return (w5, w6 o1-kulla; w7, w8 o2-kulla; w5, w7 h1-la start).',
      plan: '(1) Lists-a unpack pannunga. (2) Ovvoru weight-kkum: andha weight vaangura neuron-oda δ × andha weight anuppura neuron-oda out. (3) η-aal multiply panni add.', hint: 'Unpack: w5, w6, w7, w8 = w58; d1, d2 = d_o; h1, h2 = h. Appuram return [w5 + eta * d1 * h1, w6 + eta * d1 * h2, w7 + eta * d2 * h1, w8 + eta * d2 * h2].' } },

  { label: 'Challenge', title: 'Hidden deltas with the OLD weights', story: 'The step students get wrong most often: the hidden deltas. Each hidden neuron collects the output deltas through the (old) weights that leave it.',
    task: 'Complete <code>hidden_deltas(h, w58, d_o)</code>: return [δ_h1, δ_h2] with δ_h1 = h1(1 − h1)(w5δ_o1 + w7δ_o2) and δ_h2 = h2(1 − h2)(w6δ_o1 + w8δ_o2). w58 are the OLD output weights.',
    starter: `def hidden_deltas(h, w58, d_o):
    # h = [out_h1, out_h2], w58 = [w5, w6, w7, w8] (old), d_o = [d_o1, d_o2]
    return [0, 0]

d = hidden_deltas([0.593269992, 0.596884378], [0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237])
print([round(v, 9) for v in d])`,
    sol: `def hidden_deltas(h, w58, d_o):
    h1, h2 = h
    w5, w6, w7, w8 = w58
    d1, d2 = d_o
    dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2)
    dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2)
    return [dh1, dh2]

d = hidden_deltas([0.593269992, 0.596884378], [0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237])
print([round(v, 9) for v in d])`, input: '',
    tests: [['worked example: δ_h1 = −0.008771355, δ_h2 = −0.009954255', 'all(abs(a - b) < 1e-9 for a, b in zip(hidden_deltas([0.593269992, 0.596884378], [0.40, 0.45, 0.50, 0.55], [-0.138498562, 0.038098237]), [-0.008771355, -0.009954255]))'],
      ['other numbers: h = [0.5, 0.5], w = [1, 2, 3, 4], δ = [0.1, 0.2]', 'all(abs(a - b) < 1e-12 for a, b in zip(hidden_deltas([0.5, 0.5], [1, 2, 3, 4], [0.1, 0.2]), [0.175, 0.25]))'],
      ['h1 uses w5 and w7 (not w6)', 'abs(hidden_deltas([0.5, 0.5], [0, 1, 0, 0], [1.0, 0.0])[0]) < 1e-12 and abs(hidden_deltas([0.5, 0.5], [0, 1, 0, 0], [1.0, 0.0])[1] - 0.25) < 1e-12'],
      ['prints the two hidden deltas', /-0\.008771355, -0\.009954255/]],
    hint: 'dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2); dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2). The weights leaving h1 are w5 and w7.',
    tg: { story: 'Students adhigama thappu pannura step: hidden deltas. Ovvoru hidden neuron-um adhula irundhu veliya pogura (pazhaya) weights vazhiya output deltas-a serkkum.', task: '<code>hidden_deltas(h, w58, d_o)</code> complete pannunga: [δ_h1, δ_h2] return, δ_h1 = h1(1 − h1)(w5δ_o1 + w7δ_o2), δ_h2 = h2(1 − h2)(w6δ_o1 + w8δ_o2). w58 PAZHAYA output weights.',
      plan: '(1) Unpack. (2) h1-la irundhu w5, w7 pogudhu; h2-la irundhu w6, w8. (3) Sum × sigmoid slope.', hint: 'dh1 = h1 * (1 - h1) * (w5 * d1 + w7 * d2); dh2 = h2 * (1 - h2) * (w6 * d1 + w8 * d2). h1-la irundhu pogura weights w5, w7.' } },

  { label: 'Challenge', title: 'One full training step', story: 'Put the pieces together: one function that does the whole exam answer and returns the new weights and the error.',
    task: 'Complete <code>train_step(w, x, t, b, eta)</code>: forward pass, E, output deltas, hidden deltas (old weights!), then all 8 updates. Return <code>(new_w, E)</code> where E is the error BEFORE the update.',
    starter: `${PY_SIG}
def train_step(w, x, t, b, eta):
    # 1 forward  2 E  3 output deltas  4 hidden deltas (old w5..w8)  5 update all 8
    return list(w), 0.0

${PY_W0}
x, t, b = (0.05, 0.10), (0.01, 0.99), (0.35, 0.60)
w1, E0 = train_step(W, x, t, b, 0.5)
w2, E1 = train_step(w1, x, t, b, 0.5)
print(round(E0, 9), round(E1, 9))
print([round(v, 6) for v in w1])`,
    sol: `${PY_SIG}
def train_step(w, x, t, b, eta):
    h1 = sigmoid(w[0] * x[0] + w[1] * x[1] + b[0])
    h2 = sigmoid(w[2] * x[0] + w[3] * x[1] + b[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + b[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + b[1])
    E = 0.5 * (t[0] - o1) ** 2 + 0.5 * (t[1] - o2) ** 2
    d1 = (t[0] - o1) * o1 * (1 - o1)
    d2 = (t[1] - o2) * o2 * (1 - o2)
    dh1 = h1 * (1 - h1) * (w[4] * d1 + w[6] * d2)
    dh2 = h2 * (1 - h2) * (w[5] * d1 + w[7] * d2)
    step = [dh1 * x[0], dh1 * x[1], dh2 * x[0], dh2 * x[1],
            d1 * h1, d1 * h2, d2 * h1, d2 * h2]
    return [wi + eta * s for wi, s in zip(w, step)], E

${PY_W0}
x, t, b = (0.05, 0.10), (0.01, 0.99), (0.35, 0.60)
w1, E0 = train_step(W, x, t, b, 0.5)
w2, E1 = train_step(w1, x, t, b, 0.5)
print(round(E0, 9), round(E1, 9))
print([round(v, 6) for v in w1])`, input: '',
    tests: [['E = 0.298371109 before the step', 'abs(train_step(W, x, t, b, 0.5)[1] - 0.298371109) < 1e-9'], ['new w5 = 0.358916480 and new w1 = 0.149780716', 'abs(train_step(W, x, t, b, 0.5)[0][4] - 0.358916480) < 1e-9 and abs(train_step(W, x, t, b, 0.5)[0][0] - 0.149780716) < 1e-9'],
      ['second step starts from E = 0.291027774', 'abs(train_step(train_step(W, x, t, b, 0.5)[0], x, t, b, 0.5)[1] - 0.291027774) < 1e-9'], ['η = 1 gives w5 = 0.317832959', 'abs(train_step(W, x, t, b, 1.0)[0][4] - 0.317832959) < 1e-9'],
      ['prints both errors', /0\.298371109 0\.291027774/]],
    hint: 'Compute d1, d2, dh1, dh2 first (dh uses w[4], w[6] and w[5], w[7] — still the old values). Then build the list of 8 steps [dh1*x1, dh1*x2, dh2*x1, dh2*x2, d1*h1, d1*h2, d2*h1, d2*h2] and add eta * step to each weight.',
    tg: { story: 'Ellathaiyum serungal: mottha exam answer-aiyum panni pudhu weights-um error-um return pannura oru function.', task: '<code>train_step(w, x, t, b, eta)</code> complete pannunga: forward pass, E, output deltas, hidden deltas (pazhaya weights!), appuram 8 updates. <code>(new_w, E)</code> return; E = update-ku MUNNAADI error.',
      plan: '(1) Forward: h1, h2, o1, o2. (2) E. (3) d1, d2. (4) dh1, dh2 — w-a innum maathala. (5) 8 steps list panni w + eta * step.', hint: 'Modhalla d1, d2, dh1, dh2 (dh w[4], w[6], w[5], w[7] use pannum — innum pazhaya values). Appuram 8 steps list [dh1*x1, dh1*x2, dh2*x1, dh2*x2, d1*h1, d1*h2, d2*h1, d2*h2], ovvoru weight-kkum eta * step add.' } },

  { label: 'Real-world', title: 'Answer-script checker for the 2-2-1 question', story: 'A lecturer in Coimbatore has 60 answer scripts for the 2-2-1 backpropagation question, each with different numbers. She wants a function that gives every intermediate value so she can mark the steps quickly.',
    task: 'Complete <code>step_221(x, t, V, w, eta)</code>. x = (x1, x2), V = [[v11, v21, v01], [v12, v22, v02]] (weights into h1 and h2: from x1, x2, bias), w = [w1, w2, w0] (into y: from h1, h2, bias). Return a dict with keys <code>"y"</code>, <code>"dk"</code>, <code>"d"</code> ([δ1, δ2]), <code>"w"</code> (new [w1, w2, w0]) and <code>"V"</code> (new V). Biases learn too (input 1). Use the OLD w1, w2 for the hidden deltas.',
    starter: `${PY_SIG}
def step_221(x, t, V, w, eta):
    # z_j = sigmoid(v0j + x1*v1j + x2*v2j); y = sigmoid(w0 + w1*z1 + w2*z2)
    # dk = (t - y) y (1 - y); d_j = dk * w_j * z_j (1 - z_j)
    return {}

r = step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25)
print(r.get("y"), r.get("dk"))
print(r.get("w"))`,
    sol: `${PY_SIG}
def step_221(x, t, V, w, eta):
    z = [sigmoid(V[j][2] + x[0] * V[j][0] + x[1] * V[j][1]) for j in range(2)]
    y = sigmoid(w[2] + w[0] * z[0] + w[1] * z[1])
    dk = (t - y) * y * (1 - y)
    d = [dk * w[j] * z[j] * (1 - z[j]) for j in range(2)]
    new_w = [w[0] + eta * dk * z[0], w[1] + eta * dk * z[1], w[2] + eta * dk]
    new_V = [[V[j][0] + eta * d[j] * x[0], V[j][1] + eta * d[j] * x[1], V[j][2] + eta * d[j]] for j in range(2)]
    return {"y": y, "dk": dk, "d": d, "w": new_w, "V": new_V}

r = step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25)
print(round(r["y"], 4), round(r["dk"], 4))
print([round(v, 4) for v in r["w"]])`, input: '',
    tests: [['textbook question: y = 0.5227, δ_k = 0.1191', 'isinstance(step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25), dict) and abs(step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25).get("y", 0) - 0.522741) < 1e-6 and abs(step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25).get("dk", 0) - 0.119068) < 1e-6'],
      ['new output weights 0.4164, 0.1212, −0.1702', 'all(abs(a - b) < 1e-5 for a, b in zip(step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25).get("w", [0, 0, 0]), [0.416367, 0.121163, -0.170233]))'],
      ['new V: v11 unchanged (x1 = 0), v21 = −0.097053, v01 = 0.302947', 'all(abs(a - b) < 1e-5 for a, b in zip(step_221((0, 1), 1, [[0.6, -0.1, 0.3], [-0.3, 0.4, 0.5]], [0.4, 0.1, -0.2], 0.25).get("V", [[0, 0, 0]])[0], [0.6, -0.097053, 0.302947]))'],
      ['another script: x = (1, 1), t = 0, η = 0.5', 'abs(step_221((1, 1), 0, [[0.1, 0.2, 0.0], [0.3, -0.1, 0.1]], [0.5, -0.5, 0.0], 0.5).get("dk", 0) + 0.125) < 1e-9 and abs(step_221((1, 1), 0, [[0.1, 0.2, 0.0], [0.3, -0.1, 0.1]], [0.5, -0.5, 0.0], 0.5).get("w", [0, 0, 0])[0] - 0.464097) < 1e-6'],
      ['prints y, δ_k and the new w', /0\.5227 0\.1191[\s\S]*0\.4164, 0\.1212, -0\.1702/]],
    hint: 'z = [sigmoid(V[j][2] + x[0] * V[j][0] + x[1] * V[j][1]) for j in range(2)]; y = sigmoid(w[2] + w[0] * z[0] + w[1] * z[1]); dk = (t - y) * y * (1 - y); d = [dk * w[j] * z[j] * (1 - z[j]) for j in range(2)]; then update w and V (bias input = 1).',
    tg: { story: 'Coimbatore-la oru lecturer-kitta 2-2-1 backpropagation question-ku 60 answer scripts irukku, ovvonnulayum vera numbers. Steps-a seekiram mark panna ovvoru naduvula value-vaiyum kudukkura function venum.', task: '<code>step_221(x, t, V, w, eta)</code> complete pannunga. x = (x1, x2), V = [[v11, v21, v01], [v12, v22, v02]] (h1, h2-kulla weights: x1, x2, bias-la irundhu), w = [w1, w2, w0] (y-kulla: h1, h2, bias-la irundhu). Keys <code>"y"</code>, <code>"dk"</code>, <code>"d"</code> ([δ1, δ2]), <code>"w"</code> (pudhu [w1, w2, w0]), <code>"V"</code> (pudhu V) irukura dict return. Biases-um learn pannum (input 1). Hidden deltas-ku PAZHAYA w1, w2.',
      plan: '(1) z1, z2. (2) y. (3) dk. (4) d1, d2 pazhaya w vechu. (5) Pudhu w, pudhu V (bias input 1). (6) Dict return.', hint: 'z = [sigmoid(V[j][2] + x[0] * V[j][0] + x[1] * V[j][1]) for j in range(2)]; y = sigmoid(w[2] + w[0] * z[0] + w[1] * z[1]); dk = (t - y) * y * (1 - y); d = [dk * w[j] * z[j] * (1 - z[j]) for j in range(2)]; appuram w, V update (bias input = 1).' } },

  { label: 'Project', title: 'Train the network, check the gradients, report the curve', story: 'Put the whole topic together, like the training loop of a real framework: an error function, backprop gradients, a numerical gradient check that proves the gradients are right, and a training loop that records the error after every update.',
    task: 'Complete <code>error(w)</code> (total error of the worked example for weights w), <code>gradients(w)</code> (the 8 backprop gradients ∂E/∂w1…∂E/∂w8), <code>train(w, eta, n)</code> (n iterations of w − η·gradient; return <code>(final_w, errors)</code> with <code>errors[k]</code> = E after k updates, so <code>len(errors) == n + 1</code>) and <code>grad_check(w)</code> (largest |central difference − backprop| over the 8 weights, ε = 1e-6). x, t, b are the worked-example values.',
    starter: `${PY_SIG}
X, T, B = (0.05, 0.10), (0.01, 0.99), (0.35, 0.60)

def error(w):
    # forward pass with X, T, B, return E
    return 0.0

def gradients(w):
    # backprop: return [dE/dw1, ..., dE/dw8]
    return [0.0] * 8

def train(w, eta, n):
    # errors[k] = E after k updates (k = 0 ... n)
    return list(w), []

def grad_check(w, eps=1e-6):
    # largest gap between numerical and backprop gradients
    return 1.0
${PY_TRAIN_TAIL}`,
    sol: `${PY_SIG}
X, T, B = (0.05, 0.10), (0.01, 0.99), (0.35, 0.60)

def forward(w):
    h1 = sigmoid(w[0] * X[0] + w[1] * X[1] + B[0])
    h2 = sigmoid(w[2] * X[0] + w[3] * X[1] + B[0])
    o1 = sigmoid(w[4] * h1 + w[5] * h2 + B[1])
    o2 = sigmoid(w[6] * h1 + w[7] * h2 + B[1])
    return h1, h2, o1, o2

def error(w):
    h1, h2, o1, o2 = forward(w)
    return 0.5 * (T[0] - o1) ** 2 + 0.5 * (T[1] - o2) ** 2

def gradients(w):
    h1, h2, o1, o2 = forward(w)
    d1 = (T[0] - o1) * o1 * (1 - o1)
    d2 = (T[1] - o2) * o2 * (1 - o2)
    dh1 = h1 * (1 - h1) * (w[4] * d1 + w[6] * d2)
    dh2 = h2 * (1 - h2) * (w[5] * d1 + w[7] * d2)
    return [-dh1 * X[0], -dh1 * X[1], -dh2 * X[0], -dh2 * X[1],
            -d1 * h1, -d1 * h2, -d2 * h1, -d2 * h2]

def train(w, eta, n):
    w = list(w)
    errors = [error(w)]
    for _ in range(n):
        g = gradients(w)
        w = [wi - eta * gi for wi, gi in zip(w, g)]
        errors.append(error(w))
    return w, errors

def grad_check(w, eps=1e-6):
    g = gradients(w)
    worst = 0.0
    for i in range(8):
        up = list(w); up[i] += eps
        dn = list(w); dn[i] -= eps
        num = (error(up) - error(dn)) / (2 * eps)
        worst = max(worst, abs(num - g[i]))
    return worst
${PY_TRAIN_TAIL}`, input: '',
    tests: [['error(W0) = 0.298371109', 'abs(error(W0) - 0.298371109) < 1e-9'], ['gradients: ∂E/∂w5 = 0.082167041, ∂E/∂w1 = 0.000438568', 'isinstance(gradients(W0), list) and len(gradients(W0)) == 8 and abs(gradients(W0)[4] - 0.082167041) < 1e-9 and abs(gradients(W0)[0] - 0.000438568) < 1e-9'],
      ['train returns n + 1 errors, errors[1] = 0.291027774', 'isinstance(train(W0, 0.5, 3)[1], list) and len(train(W0, 0.5, 3)[1]) == 4 and abs(train(W0, 0.5, 3)[1][1] - 0.291027774) < 1e-9'],
      ['another η: η = 1, 100 iterations → E = 0.008259851', 'len(train(W0, 1.0, 100)[1]) == 101 and abs(train(W0, 1.0, 100)[1][100] - 0.008259851) < 1e-8'],
      ['grad_check is tiny at two different weight vectors', 'grad_check(W0) < 1e-7 and grad_check([0.1, -0.2, 0.3, 0.4, -0.5, 0.6, 0.7, -0.8]) < 1e-7'],
      ['prints the error after 1000 iterations', /iteration 1000 E = 0\.001114/]],
    hint: 'Write a helper forward(w) that returns h1, h2, o1, o2. gradients(w) uses the deltas: [−dh1·x1, −dh1·x2, −dh2·x1, −dh2·x2, −d1·h1, −d1·h2, −d2·h1, −d2·h2]. train starts errors = [error(w)] and appends error(w) after each update. grad_check nudges each weight by ±eps.',
    tg: { story: 'Mottha topic-a serungal, real framework-oda training loop maadhiri: error function, backprop gradients, gradients correct nu prove pannura numerical gradient check, ovvoru update-kkum appuram error-a record pannura training loop.', task: '<code>error(w)</code> (w weights-ku worked example-oda total error), <code>gradients(w)</code> (8 backprop gradients ∂E/∂w1…∂E/∂w8), <code>train(w, eta, n)</code> (w − η·gradient-oda n iterations; <code>(final_w, errors)</code> return, <code>errors[k]</code> = k updates-ku appuram E, so <code>len(errors) == n + 1</code>), <code>grad_check(w)</code> (8 weights mela periya |central difference − backprop|, ε = 1e-6) complete pannunga. x, t, b worked-example values.',
      plan: '(1) forward(w) helper: h1, h2, o1, o2. (2) error: ½Σ(t − o)². (3) gradients: d1, d2, dh1, dh2, appuram −δ × input. (4) train: errors = [error(w)], loop-la update panni append. (5) grad_check: ovvoru weight-aiyum ±eps nagarthi slope, max gap.', hint: 'forward(w) helper h1, h2, o1, o2 return pannattum. gradients(w) deltas use pannum: [−dh1·x1, −dh1·x2, −dh2·x1, −dh2·x2, −d1·h1, −d1·h2, −d2·h1, −d2·h2]. train errors = [error(w)]-la start panni ovvoru update-kkum appuram error(w) append. grad_check ovvoru weight-aiyum ±eps nagarthum.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'The error grows at every update',
    story: 'Priya codes the last step of the worked example for output o1 only: she trains its two weights w5 = 0.40 and w6 = 0.45, with out_h1 = 0.593270, out_h2 = 0.596884 and b2 = 0.60 fixed, target t1 = 0.01 and η = 0.5. Gradient descent should make E smaller at every update, so the program should print <code>E: [0.274811, 0.267978, 0.260989, 0.253859, 0.246605]</code>. Run the code: E grows at every update, like adding more chilli to a chutney that is already too spicy.',
    task: 'Make <code>train_o1(w, h, t, eta, n)</code> correct: it does n gradient-descent updates of [w5, w6] and returns <code>(w, history)</code>, where history[k] is E = ½(t − o1)² just before update k + 1. Change only the line that is wrong.',
    starter: `import math

def train_o1(w, h, t, eta, n):
    history = []
    for _ in range(n):
        net = w[0] * h[0] + w[1] * h[1] + 0.60          # b2 = 0.60
        o = 1 / (1 + math.exp(-net))
        history.append(0.5 * (t - o) ** 2)
        grad = [-(t - o) * o * (1 - o) * hi for hi in h]
        w = [wi + eta * gi for wi, gi in zip(w, grad)]
    return w, history

h = [0.593269992, 0.596884378]                       # out_h1, out_h2
w, E = train_o1([0.40, 0.45], h, 0.01, 0.5, 5)
print("E:", [round(e, 6) for e in E])`, input: '',
    tests: [['worked example: E falls at every update, 0.274811 → 0.267978 → …', '(lambda r: isinstance(r, tuple) and len(r[1]) == 5 and abs(r[1][0] - 0.274811083) < 1e-8 and abs(r[1][1] - 0.267978024) < 1e-8 and all(a > c for a, c in zip(r[1], r[1][1:])))(train_o1([0.40, 0.45], [0.593269992, 0.596884378], 0.01, 0.5, 5))'],
      ['one update gives the worked-example weights w5 = 0.358916, w6 = 0.408666', '(lambda r: isinstance(r, tuple) and abs(r[0][0] - 0.35891648) < 1e-8 and abs(r[0][1] - 0.408666186) < 1e-8)(train_o1([0.40, 0.45], [0.593269992, 0.596884378], 0.01, 0.5, 1))'],
      ['other numbers: h = (1, 0.5), t = 0.9, η = 1, from (0, 0) → w = (0.058190, 0.029095)', '(lambda r: isinstance(r, tuple) and abs(r[0][0] - 0.058189829) < 1e-8 and abs(r[0][1] - 0.029094914) < 1e-8)(train_o1([0.0, 0.0], [1.0, 0.5], 0.9, 1.0, 1))'],
      ['other numbers: E falls at every one of 20 updates', '(lambda r: isinstance(r, tuple) and len(r[1]) == 20 and all(a > c for a, c in zip(r[1], r[1][1:])))(train_o1([0.0, 0.0], [1.0, 0.5], 0.9, 1.0, 20))']],
    hint: 'grad holds ∂E/∂w5 and ∂E/∂w6: the direction in which E grows. To go downhill, step against it: w = [wi - eta * gi for wi, gi in zip(w, grad)].',
    sol: `import math

def train_o1(w, h, t, eta, n):
    history = []
    for _ in range(n):
        net = w[0] * h[0] + w[1] * h[1] + 0.60          # b2 = 0.60
        o = 1 / (1 + math.exp(-net))
        history.append(0.5 * (t - o) ** 2)
        grad = [-(t - o) * o * (1 - o) * hi for hi in h]
        w = [wi - eta * gi for wi, gi in zip(w, grad)]  # downhill
    return w, history

h = [0.593269992, 0.596884378]                       # out_h1, out_h2
w, E = train_o1([0.40, 0.45], h, 0.01, 0.5, 5)
print("E:", [round(e, 6) for e in E])`,
    why: 'The gradient ∂E/∂w points <b>uphill</b>: it is the direction in which E grows fastest. The code added η × gradient, so every update pushed o1 further from the target 0.01 and E rose at every step (0.274811, 0.281561, …). Gradient <b>descent</b> steps against the gradient: w ← w − η ∂E/∂w. Be careful with the two ways of writing it: with δ = (t − o)·o(1 − o) the step is w + η·δ·h, because ∂E/∂w = −δ·h, so the two minus signs cancel. <b>Rule:</b> if the training loss rises from the very first update, check the sign of the update before you blame η.',
    tg: { story: 'Priya worked example-oda kadaisi step-a output o1-ku mattum code pannuraanga: adhoda rendu weights w5 = 0.40, w6 = 0.45-a train pannuraanga; out_h1 = 0.593270, out_h2 = 0.596884, b2 = 0.60 maaraadhu, target t1 = 0.01, η = 0.5. Gradient descent ovvoru update-kkum E-a kuraikkanum, so program <code>E: [0.274811, 0.267978, 0.260989, 0.253859, 0.246605]</code> print pannanum. Code-a run pannunga: ovvoru update-kkum E yerudhu, already kaaram adhigamaana chutney-la innum milagaai pottaa maadhiri.',
      task: '<code>train_o1(w, h, t, eta, n)</code>-a sariyaakkunga: [w5, w6]-ku n gradient-descent updates panni <code>(w, history)</code> return pannanum; history[k] = update k + 1-ku sariyaa munnaadi E = ½(t − o1)². Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → E yerudhaa irangudhaa nu paarunga → grad (∂E/∂w) endha direction-a kaattudhu nu yosinga → weights andha direction-la poganumaa, ethir direction-la poganumaa nu check pannunga.',
      hint: 'grad-la ∂E/∂w5, ∂E/∂w6 irukku: E yerura direction. Keezha poga, adhukku ethiraa step podunga: w = [wi - eta * gi for wi, gi in zip(w, grad)].',
      why: 'Gradient ∂E/∂w <b>mela</b> (uphill) kaattum: E romba vegamaa yerura direction. Code η × gradient-a add pannuchu, so ovvoru update-um o1-a target 0.01-la irundhu innum dhooram thalluchu, E ovvoru step-um yerichu (0.274811, 0.281561, …). Gradient <b>descent</b> gradient-ku ethiraa step podum: w ← w − η ∂E/∂w. Rendu ezhudhura vazhi-la gavanam: δ = (t − o)·o(1 − o)-na step w + η·δ·h, yenna ∂E/∂w = −δ·h, rendu minus-um cancel aagum. <b>Rule:</b> modhal update-la irundhe training loss yerinaa, η-a kurai solradhukku munnaadi update sign-a check pannunga.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /w\[?[4-7]\]?\s*=\s*w\[?[4-7]\]?\s*[+-][\s\S]*(dh1|dh2|d_h1|d_h2)\s*=/, en: 'You update w5…w8 <b>before</b> computing the hidden deltas, so δ_h uses the new weights (δ_h1 becomes −0.007294 instead of −0.008771). Compute all deltas first, then update.', tg: 'Hidden deltas kandupidikkura <b>munnaadi</b> w5…w8-a update pannureenga, so δ_h pudhu weights use pannudhu (δ_h1 −0.008771-ku badhila −0.007294). Modhalla ella deltas, appuram update.' },
  { code: /(d1|d2|d_o1|d_o2|dk)\s*=\s*\(?\s*t\w*(\[\d\])?\s*-\s*o\w*(\[\d\])?\s*\)?\s*(\n|$)/, en: 'The output delta needs the sigmoid slope: <code>(t - o) * o * (1 - o)</code>, not just <code>t - o</code>. Without it the gradients are about 5 times too big.', tg: 'Output delta-ku sigmoid slope venum: <code>(t - o) * o * (1 - o)</code>, <code>t - o</code> mattum illa. Adhu illaama gradients kittatthatta 5 madangu periyadhu.' },
  { code: /w\w*\s*-\s*eta\s*\*\s*(d1|d2|dh1|dh2|dk|d\[|d_o|d_h)/, en: 'Sign error: with δ = (t − o)·o(1 − o) the update is <b>w + η·δ·input</b> (equivalently w − η·∂E/∂w, because ∂E/∂w = −δ·input). Subtracting η·δ·input moves the weight uphill and the error rises.', tg: 'Sign thappu: δ = (t − o)·o(1 − o)-na update <b>w + η·δ·input</b> (∂E/∂w = −δ·input, so w − η·∂E/∂w-um adhe). η·δ·input-a kazhichaa weight mela pogum, error yerum.' },
  { code: /def total_error/, no: /0\.5|\/\s*2/, en: 'The error is <b>½</b>Σ(t − o)². Without the 0.5 you get 2E (0.596742 instead of 0.298371), and the deltas of Topic 45 no longer match.', tg: 'Error <b>½</b>Σ(t − o)². 0.5 illaama 2E varum (0.298371-ku badhila 0.596742), Topic 45 deltas match aagaadhu.' },
  { code: /net_h\d\s*\*\s*(d|eta)/, en: 'A gradient uses the <b>output</b> of the previous neuron (out_h1 = 0.593270), not its net input (0.3775).', tg: 'Gradient munnaadi neuron-oda <b>output</b> (out_h1 = 0.593270) use pannum, net input (0.3775) illa.' },
  { code: /def hidden_deltas/, no: /1\s*-\s*h/, en: 'A hidden delta also needs the slope of that hidden neuron: <code>h1 * (1 - h1) * (w5 * d1 + w7 * d2)</code>.', tg: 'Hidden delta-kkum andha hidden neuron-oda slope venum: <code>h1 * (1 - h1) * (w5 * d1 + w7 * d2)</code>.' },
  { code: /w5\s*\*\s*d1\s*\+\s*w6\s*\*\s*d2|w\[4\]\s*\*\s*d1\s*\+\s*w\[5\]\s*\*\s*d2/, en: 'Wrong weights in δ_h1: h1 feeds o1 through <b>w5</b> and o2 through <b>w7</b>, so the sum is w5·δ_o1 + w7·δ_o2 (w6 belongs to h2).', tg: 'δ_h1-la thappu weights: h1 o1-ku <b>w5</b> vazhiya, o2-ku <b>w7</b> vazhiya anuppudhu, so sum = w5·δ_o1 + w7·δ_o2 (w6 h2-oda sondham).' },
  { err: /OverflowError|math range error/, en: '<b>exp overflowed</b>: a weight has become huge (very large η?) and math.exp(−net) is too big. Use a smaller η, or compute the sigmoid as <code>1 / (1 + math.exp(-z))</code> only for z &gt; −700.', tg: '<b>exp overflow aachu</b>: oru weight romba periyadhaachu (romba periya η?), math.exp(−net) romba periyadhu. Chinna η use pannunga.' },
];

/* ---------- Exam prep ---------- */
const CO = 'CO5';
const EXAM = {
  partA: [
    { q: 'What is backpropagation? Name its three phases.', co: CO, k: 'K1',
      a: `Backpropagation is the algorithm that trains a multilayer network by gradient descent: it computes ${T(R`\partial E/\partial w`)} for every weight by applying the chain rule backwards from the output layer. Phases: (1) forward pass (compute outputs and error), (2) backward pass (output deltas, then hidden deltas), (3) weight update ${T(R`w \leftarrow w - \eta\,\partial E/\partial w`)}.`,
      tg: { q: 'Backpropagation na enna? Adhoda moonu phases sollunga.', a: 'Chain rule-a output-la irundhu pinnaadi apply panni ovvoru weight-kkum gradient kandupidichu gradient descent pannura algorithm; forward, backward, update.' } },
    { q: 'For the 2-2-2 network with x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35, find net_h1 and out_h1.', co: CO, k: 'K3',
      a: `${T(R`net_{h1} = 0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`)}; ${T(R`out_{h1} = \frac{1}{1 + e^{-0.3775}} = \frac{1}{1.685573} = ${f6(M.h1)}`)}.`,
      tg: { q: 'x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35 irukura 2-2-2 network-ku net_h1, out_h1 kandupidinga.', a: 'Weighted sum + bias = 0.3775, appuram sigmoid = 0.593270.' } },
    { q: 'The outputs are o1 = 0.751365, o2 = 0.772928 and the targets 0.01, 0.99. Compute the total error.', co: CO, k: 'K3',
      a: `${T(R`E = \tfrac12(0.01 - 0.751365)^2 + \tfrac12(0.99 - 0.772928)^2 = 0.274811 + 0.023560 = 0.298371`)}.`,
      tg: { q: 'Outputs o1 = 0.751365, o2 = 0.772928, targets 0.01, 0.99. Total error kandupidinga.', a: 'Ovvoru output-kkum ½(t − o)², add: 0.298371.' } },
    { q: 'Define the delta of an output neuron and compute δ_o1 for t1 = 0.01, o1 = 0.751365.', co: CO, k: 'K3',
      a: `${T(R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`)}: the error times the sigmoid slope. ${T(R`\delta_{o1} = (-0.741365)(0.186816) = -0.138499`)}.`,
      tg: { q: 'Output neuron delta define panni t1 = 0.01, o1 = 0.751365-ku δ_o1 kandupidinga.', a: 'Error × sigmoid slope; −0.741365 × 0.186816 = −0.138499.' } },
    { q: 'Write ∂E/∂w5 as a product of three partial derivatives and give the value of each factor.', co: CO, k: 'K2',
      a: `${T(R`\frac{\partial E}{\partial w_5} = \frac{\partial E}{\partial out_{o1}}\cdot\frac{\partial out_{o1}}{\partial net_{o1}}\cdot\frac{\partial net_{o1}}{\partial w_5} = (0.741365)(0.186816)(0.593270) = 0.082167`)}.`,
      tg: { q: '∂E/∂w5-a moonu partial derivatives-oda product-aa ezhudhi ovvoru factor value-um kudunga.', a: '−(t − o) = 0.741365, o(1 − o) = 0.186816, out_h1 = 0.593270; product 0.082167.' } },
    { q: 'Why is the sigmoid convenient for backpropagation?', co: CO, k: 'K2',
      a: `Its derivative can be written from its own output: ${T(R`\sigma'(net) = out(1 - out)`)}. The forward pass already gives out, so the backward pass needs no extra exponentials (e.g. ${T(R`0.751365 \times 0.248635 = 0.186816`)}).`,
      tg: { q: 'Backpropagation-ku sigmoid yen vasadhi?', a: 'Derivative adhoda output-laye: out(1 − out); forward values-a thirumba use pannalaam.' } },
    { q: 'With ∂E/∂w5 = 0.082167, w5 = 0.40 and η = 0.5, find the new w5. Why does w5 decrease?', co: CO, k: 'K3',
      a: `${T(R`w_5^{+} = 0.40 - 0.5(0.082167) = 0.358916`)}. The gradient is positive (o1 is above its target), so increasing w5 would raise E; gradient descent moves it down.`,
      tg: { q: '∂E/∂w5 = 0.082167, w5 = 0.40, η = 0.5-ku pudhu w5. w5 yen kuraiyudhu?', a: '0.40 − 0.041084 = 0.358916; gradient positive, so keezha.' } },
    { q: 'Write the formula for the delta of a hidden neuron. Why is there a sum in it?', co: CO, k: 'K2',
      a: `${T(R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\,\delta_k`)}. A hidden neuron feeds every output neuron, so its error reaches E along several paths; the chain rule adds the contributions of all paths.`,
      tg: { q: 'Hidden neuron delta formula ezhudhunga. Adhula yen sum irukku?', a: 'Hidden neuron ella outputs-kkum anuppudhu; ovvoru path-um add aagum.' } },
    { q: 'While computing δ_h1, should you use the old or the updated w5 and w7? Justify.', co: CO, k: 'K2',
      a: `The <b>old</b> values (0.40, 0.50). All derivatives are taken at the point where the forward pass was done. Using the updated weights gives ${f6(MIS.dh)} instead of the correct ${f6(M.dh1)}.`,
      tg: { q: 'δ_h1 kandupidikkumbodhu pazhaya w5, w7-aa pudhu-vaa? Kaaranam sollunga.', a: 'Pazhaya; ella derivatives-um forward pass panna point-la. Pudhu use panna −0.007294 (thappu).' } },
    { q: 'In the worked example the gradients of w1…w4 are about 100 times smaller than those of w5…w8. Give two reasons.', co: CO, k: 'K2',
      a: `(1) The hidden deltas (≈ −0.009) are smaller than the output deltas (−0.138, 0.038) because the blame is multiplied again by a weight and by another sigmoid slope ≤ 0.25. (2) The inputs x1 = 0.05, x2 = 0.10 are small, while out_h ≈ 0.59. So ${T(R`\partial E/\partial w_1 = 0.000439`)} vs ${T(R`\partial E/\partial w_5 = 0.082167`)}.`,
      tg: { q: 'Worked example-la w1…w4 gradients w5…w8-a vida kittatthatta 100 madangu chinnadhu. Rendu kaaranangal.', a: 'Hidden deltas chinnadhu (innoru slope × weight); inputs 0.05, 0.10 chinnadhu.' } },
    { q: 'What is the role of the learning rate η? What happens if it is too small or too large?', co: CO, k: 'K2',
      a: `η scales every update: ${T(R`\Delta w = -\eta\,\partial E/\partial w`)}. Too small: E falls very slowly (η = 0.05 gives E = 0.2208 after 100 iterations). Too large: steps overshoot, weights grow, neurons saturate and with many examples E oscillates.`,
      tg: { q: 'Learning rate η-oda role enna? Romba chinnadhu illa periyadhu-na enna aagum?', a: 'Update size; chinna η slow, periya η overshoot / saturation.' } },
    { q: 'After one iteration of the worked example, what is the new total error? What does it show?', co: CO, k: 'K3',
      a: `${T(R`E^{+} = ${f6(M1.E)}`)} (from 0.298371). The weights moved downhill on the error surface; one step reduces E slightly, so many iterations are needed (after 10 000, E ≈ 0.000035).`,
      tg: { q: 'Worked example-la oru iteration-ku appuram pudhu total error enna? Adhu enna kaattudhu?', a: '0.291028; keezha nagarndhuchu, innum pala iterations venum.' } },
    { q: 'Distinguish between an iteration and an epoch.', co: CO, k: 'K1',
      a: 'Iteration: one forward pass, backward pass and weight update (for one example or one mini-batch). Epoch: one complete pass over all training examples. With a single training example, as here, one iteration = one epoch.',
      tg: { q: 'Iteration, epoch vithyaasam sollunga.', a: 'Iteration = oru update; epoch = ella examples mela oru suthu.' } },
    { q: 'What is gradient checking? Write the central-difference formula.', co: CO, k: 'K1',
      a: `Comparing backprop gradients with numerical ones to detect bugs: ${T(R`\frac{\partial E}{\partial w} \approx \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`)} with ε ≈ 10⁻⁶. For w5 both give 0.082167.`,
      tg: { q: 'Gradient checking na enna? Central-difference formula ezhudhunga.', a: 'Backprop gradient-a numerical gradient-oda compare; (E(w+ε) − E(w−ε))/2ε.' } },
    { q: 'Write the hidden deltas of a layer in matrix form.', co: CO, k: 'K2',
      a: `${T(R`\boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h\odot(1 - \mathbf h)`)}, where row j of W2 holds the weights into output j. Here ${T(R`W_2^{\top}\boldsymbol\delta_o = (${f6(M.S1)},\ ${f6(M.S2)})`)}.`,
      tg: { q: 'Oru layer-oda hidden deltas-a matrix form-la ezhudhunga.', a: '(W2ᵀ δ_o) ⊙ h ⊙ (1 − h).' } },
    { q: 'δ_o1 is negative and δ_o2 is positive in the worked example. Interpret the signs.', co: CO, k: 'K2',
      a: 'δ_o1 = −0.138499 < 0: o1 (0.751) is above its target 0.01, so the weights into o1 are decreased. δ_o2 = +0.038098 > 0: o2 (0.773) is below 0.99, so the weights into o2 are increased.',
      tg: { q: 'Worked example-la δ_o1 negative, δ_o2 positive. Signs-a vilakkunga.', a: 'o1 target-ku mela → weights kuraiyum; o2 target-ku keezha → weights yerum.' } },
    { q: 'List the steps of one backpropagation iteration for a network with one hidden layer.', co: CO, k: 'K1',
      a: '1. Forward pass: hidden net and out, output net and out. 2. Error E = ½Σ(t − o)². 3. Output deltas δ_k = (t_k − o_k)o_k(1 − o_k). 4. Hidden deltas δ_j = out_j(1 − out_j)Σ w_kj δ_k (old weights). 5. Update w_kj += ηδ_k out_j and w_ji += ηδ_j x_i. 6. (Check) forward again.',
      tg: { q: 'Oru hidden layer network-ku oru backpropagation iteration-oda steps list pannunga.', a: 'Forward → E → output δ → hidden δ (pazhaya weights) → update → check.' } },
    { q: 'If the biases of the worked example were also trained, find ∂E/∂b2 and the new b2.', co: CO, k: 'K3',
      a: `A bias is a weight with input 1, shared here by o1 and o2: ${T(R`\frac{\partial E}{\partial b_2} = -(\delta_{o1} + \delta_{o2}) = -(-0.138499 + 0.038098) = 0.100400`)}; ${T(R`b_2^{+} = 0.60 - 0.5(0.100400) = 0.549800`)}. (Matt Mazur's example keeps the biases fixed.)`,
      tg: { q: 'Worked example-la biases-um train aanaa ∂E/∂b2, pudhu b2 kandupidinga.', a: 'Bias = input 1 weight; −(δ_o1 + δ_o2) = 0.100400; b2 = 0.549800.' } },
    { q: 'State two common arithmetic mistakes in backpropagation problems.', co: CO, k: 'K2',
      a: `(1) Using the updated w5…w8 to compute the hidden deltas (gives δ_h1 = ${f6(MIS.dh)} instead of ${f6(M.dh1)}). (2) Forgetting the sigmoid derivative o(1 − o) in δ (gives new w5 = ${f6(MIS.noDerW)} instead of 0.358916). Also: sign errors in the update.`,
      tg: { q: 'Backpropagation problems-la rendu vazhakkamaana arithmetic thappugal sollunga.', a: 'Pudhu weights seekiram use panradhu; o(1 − o) marakkuradhu (sign thappu-um).' } },
    { q: 'In a 2-2-1 network the output is y = 0.5227 and the target is t = 1. Find δ_k.', co: CO, k: 'K3',
      a: `${T(R`\delta_k = (t - y)y(1 - y) = (0.4773)(0.5227)(0.4773) = 0.1191`)}.`,
      tg: { q: '2-2-1 network-la output y = 0.5227, target t = 1. δ_k kandupidinga.', a: '(1 − 0.5227) × 0.5227 × 0.4773 = 0.1191.' } },
  ],
  partB: [
    { q: 'A 2-2-2 network with sigmoid neurons has inputs x1 = 0.05, x2 = 0.10, weights w1 = 0.15, w2 = 0.20, w3 = 0.25, w4 = 0.30 (input → hidden), w5 = 0.40, w6 = 0.45, w7 = 0.50, w8 = 0.55 (hidden → output), biases b1 = 0.35, b2 = 0.60 and targets 0.01, 0.99. With η = 0.5 perform the forward pass, compute the total error and update the hidden → output weights w5…w8.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Diagram and formulas</b> <span class="mk">2 marks</span> net = Σ w·in + b, out = σ(net), E = ½Σ(t − o)², δ_o = (t − o)o(1 − o), ∂E/∂w = −δ·in.</li>
        <li><b>Forward pass</b> <span class="mk">4 marks</span> net_h1 = 0.3775, out_h1 = ${f6(M.h1)}; net_h2 = 0.3925, out_h2 = ${f6(M.h2)}; net_o1 = ${f6(M.no1)}, out_o1 = ${f6(M.o1)}; net_o2 = ${f6(M.no2)}, out_o2 = ${f6(M.o2)}.</li>
        <li><b>Error</b> <span class="mk">2 marks</span> E = ${f6(M.E1)} + ${f6(M.E2)} = ${f6(M.E)}.</li>
        <li><b>Output deltas</b> <span class="mk">2 marks</span> δ_o1 = (−0.741365)(0.186816) = ${f6(M.d1)}; δ_o2 = (0.217072)(0.175510) = ${f6(M.d2)}.</li>
        <li><b>New weights</b> <span class="mk">3 marks</span> ∂E/∂w5…w8 = ${M.g.slice(4).map(f6).join(', ')}; new w5…w8 = ${M.nw.slice(4).map(f6).join(', ')}.</li></ol>`,
      tg: { q: '2-2-2 sigmoid network (worked example values), η = 0.5: forward pass, total error, hidden → output weights w5…w8 update.', a: 'Plan: diagram + formulas → naalu neurons forward → E → δ_o1, δ_o2 → naalu gradients, pudhu weights table.' } },
    { q: 'For the same network, continue the iteration: compute the hidden deltas, update w1…w4, and show by a second forward pass that the error decreases. Explain why the old w5…w8 must be used.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Hidden delta formula and reason</b> <span class="mk">3 marks</span> ${T(R`\delta_{h1} = out_{h1}(1 - out_{h1})(w_5\delta_{o1} + w_7\delta_{o2})`)}; all derivatives at the same point → old weights.</li>
        <li><b>Hidden deltas</b> <span class="mk">4 marks</span> Σ_h1 = ${f6(M.S1)}, δ_h1 = 0.241301 × Σ = ${f6(M.dh1)}; Σ_h2 = ${f6(M.S2)}, δ_h2 = ${f6(M.r2)} × Σ = ${f6(M.dh2)}.</li>
        <li><b>New w1…w4</b> <span class="mk">3 marks</span> gradients ${M.g.slice(0, 4).map(f9).join(', ')}; new ${M.nw.slice(0, 4).map(f6).join(', ')}.</li>
        <li><b>Check</b> <span class="mk">3 marks</span> forward with all new weights: out_o1 = ${f6(M1.o1)}, out_o2 = ${f6(M1.o2)}, E = ${f6(M1.E)} &lt; ${f6(M.E)}.</li></ol>`,
      tg: { q: 'Adhe network-ku iteration-a thodarungal: hidden deltas, w1…w4 update, rendaavadhu forward pass-la error kuraiyudhu nu kaattunga. Pazhaya w5…w8 yen nu explain.', a: 'Plan: formula + reason → δ_h1, δ_h2 → gradients, pudhu w1…w4 → thirumba forward, E 0.291028.' } },
    { q: 'Derive the weight-update rules of backpropagation for (a) a hidden → output weight and (b) an input → hidden weight of a network with sigmoid units and E = ½Σ(t − o)². Apply them to find the new w5 and w1 of the 2-2-2 worked example.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Output weight</b> <span class="mk">4 marks</span> ${T(R`\frac{\partial E}{\partial w_{kj}} = -(t_k - o_k)\,o_k(1 - o_k)\,out_j = -\delta_k\,out_j`)}.</li>
        <li><b>Hidden weight</b> <span class="mk">4 marks</span> ${T(R`\frac{\partial E}{\partial w_{ji}} = -\Big[\sum_k \delta_k w_{kj}\Big]out_j(1 - out_j)\,x_i = -\delta_j x_i`)}.</li>
        <li><b>Update rule</b> <span class="mk">1 mark</span> ${T(R`w \leftarrow w - \eta\,\partial E/\partial w = w + \eta\,\delta\cdot in`)}.</li>
        <li><b>w5</b> <span class="mk">2 marks</span> δ_o1 = −0.138499, ∂E/∂w5 = 0.082167, w5 = 0.358916.</li>
        <li><b>w1</b> <span class="mk">2 marks</span> δ_h1 = ${f6(M.dh1)}, ∂E/∂w1 = 0.000439, w1 = ${f6(M.nw[0])}.</li></ol>`,
      tg: { q: 'Sigmoid units, E = ½Σ(t − o)² irukura network-ku (a) hidden → output, (b) input → hidden weight update rules derive panni worked example-la pudhu w5, w1 kandupidinga.', a: 'Plan: moonu-link chain rule → paths sum → update rule → w5, w1 numbers.' } },
    { q: 'A 2-2-1 network with binary sigmoid activation is presented with x = (0, 1), target 1. Weights: v11 = 0.6, v21 = −0.1, v01 = 0.3, v12 = −0.3, v22 = 0.4, v02 = 0.5, w1 = 0.4, w2 = 0.1, w0 = −0.2; η = 0.25. Find all new weights (including biases) after one step and the error before and after.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Forward</b> <span class="mk">3 marks</span> z_in1 = 0.2, z1 = ${f4(X1.z1)}; z_in2 = 0.9, z2 = ${f4(X1.z2)}; y_in = ${f4(X1.yi)}, y = ${f4(X1.y)}; E = ${f4(X1.E)}.</li>
        <li><b>Output delta and weights</b> <span class="mk">3 marks</span> δ_k = ${f4(X1.dk)}; Δw1 = 0.0164, Δw2 = 0.0212, Δw0 = 0.0298 → w1 = ${f4(X1.n.w1)}, w2 = ${f4(X1.n.w2)}, w0 = ${f4(X1.n.w0)}.</li>
        <li><b>Hidden deltas</b> <span class="mk">3 marks</span> δ1 = ${f4(X1.dk)} × 0.4 × ${f4(X1.z1 * (1 - X1.z1))} = ${f4(X1.d1)}; δ2 = ${f4(X1.dk)} × 0.1 × ${f4(X1.z2 * (1 - X1.z2))} = ${(Math.round(X1.d2 * 1e5) / 1e5).toFixed(5)}.</li>
        <li><b>Hidden weights</b> <span class="mk">2 marks</span> v11 = 0.6, v12 = −0.3 (x1 = 0); v21 = ${f4(X1.n.v21)}, v01 = ${f4(X1.n.v01)}, v22 = ${f4(X1.n.v22)}, v02 = ${f4(X1.n.v02)}.</li>
        <li><b>Check</b> <span class="mk">2 marks</span> new y = ${f4(X1n.y)}, E = ${f4(X1n.E)} &lt; ${f4(X1.E)}.</li></ol>`,
      tg: { q: '2-2-1 binary sigmoid network, x = (0, 1), target 1, kudutha weights, η = 0.25: oru step-ku appuram ella pudhu weights (biases serththu), munnaadi-appuram error.', a: 'Plan: forward → δ_k, output weights → δ1, δ2 (pazhaya w) → hidden weights (x1 = 0 → maatram illa) → check.' } },
    { q: 'Explain the backpropagation training algorithm with a flowchart. Using the 2-2-2 worked example, show numerically how the error changes after 1, 10, 100, 1000 and 10 000 iterations and comment.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> initialise weights → for each example: forward, error, output deltas, hidden deltas, update → repeat until E small or epochs done.</li>
        <li><b>Flowchart</b> <span class="mk">3 marks</span> start → forward → compute E → E &lt; tolerance? (yes: stop) → backward → update → loop.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> E = 0.298371 (0), ${f6(M1.E)} (1), ${f6(fastE(BASE, 0.5, 10))} (10), ${f6(fastE(BASE, 0.5, 100))} (100), ${f6(fastE(BASE, 0.5, 1000))} (1000), 0.000035 (10 000); outputs reach 0.015914, 0.984064.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> fast fall at first, then slow; E never reaches 0 exactly because sigmoid outputs cannot reach 0.01 and 0.99 without very large weights.</li></ol>`,
      tg: { q: 'Backpropagation training algorithm-a flowchart-oda explain panni, worked example-la 1, 10, 100, 1000, 10 000 iterations-ku appuram error epdi maarudhu nu numbers-oda kaatti comment pannunga.', a: 'Plan: algorithm steps → flowchart → error table → comment (fast then slow).' } },
    { q: 'Write the matrix (vectorised) form of one backpropagation iteration for a network with one hidden layer, and give a numpy implementation. Verify it on the 2-2-2 worked example.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Equations</b> <span class="mk">4 marks</span> ${T(R`\mathbf h = \sigma(W_1\mathbf x + b_1),\ \mathbf o = \sigma(W_2\mathbf h + b_2),\ \boldsymbol\delta_o = (\mathbf t - \mathbf o)\odot\mathbf o\odot(1-\mathbf o),\ \boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h\odot(1-\mathbf h)`)}.</li>
        <li><b>Updates</b> <span class="mk">2 marks</span> ${T(R`W_2 \mathrel{+}= \eta\,\boldsymbol\delta_o\mathbf h^{\top},\ W_1 \mathrel{+}= \eta\,\boldsymbol\delta_h\mathbf x^{\top}`)}.</li>
        <li><b>Code</b> <span class="mk">4 marks</span> <code>h = sigmoid(W1 @ x + b1)</code>, <code>o = sigmoid(W2 @ h + b2)</code>, <code>d_o = (t - o) * o * (1 - o)</code>, <code>d_h = (W2.T @ d_o) * h * (1 - h)</code>, <code>W2 += eta * np.outer(d_o, h)</code>, <code>W1 += eta * np.outer(d_h, x)</code>.</li>
        <li><b>Verification</b> <span class="mk">3 marks</span> d_o = (${f6(M.d1)}, ${f6(M.d2)}), d_h = (${f6(M.dh1)}, ${f6(M.dh2)}), new W2 = [[${f6(M.nw[4])}, ${f6(M.nw[5])}], [${f6(M.nw[6])}, ${f6(M.nw[7])}]], E after = ${f6(M1.E)}.</li></ol>`,
      tg: { q: 'Oru hidden layer network-ku oru backpropagation iteration-oda matrix form ezhudhi numpy code kudunga. 2-2-2 worked example-la verify pannunga.', a: 'Plan: equations → outer-product updates → aaru line code → numbers match.' } },
    { q: 'Discuss the effect of the learning rate on backpropagation. For the 2-2-2 worked example compute the new w5 and the error after one iteration for η = 0.1, 0.5 and 1, and compare the errors after 1000 iterations.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Role of η</b> <span class="mk">3 marks</span> Δw = −η ∂E/∂w; step size on the error surface.</li>
        <li><b>New w5</b> <span class="mk">3 marks</span> 0.40 − η(0.082167): η = 0.1 → ${f6(0.4 - 0.1 * M.g[4])}; 0.5 → ${f6(M.nw[4])}; 1 → ${f6(0.4 - M.g[4])}.</li>
        <li><b>E after one iteration</b> <span class="mk">3 marks</span> ${f6(fastE(BASE, 0.1, 1))}, ${f6(fastE(BASE, 0.5, 1))}, ${f6(fastE(BASE, 1, 1))}.</li>
        <li><b>After 1000 iterations and discussion</b> <span class="mk">4 marks</span> ${f6(fastE(BASE, 0.1, 1000))}, ${f6(fastE(BASE, 0.5, 1000))}, ${f6(fastE(BASE, 1, 1000))}: larger η is faster here (one example); with many examples a too-large η overshoots and oscillates, a too-small η crawls; remedies: momentum, adaptive η (Topic 47).</li></ol>`,
      tg: { q: 'Backpropagation-la learning rate effect discuss panni, worked example-la η = 0.1, 0.5, 1-ku pudhu w5, oru iteration-ku appuram error, 1000 iterations error compare pannunga.', a: 'Plan: η role → w5 moonu values → E1 moonu → E1000 + discussion (overshoot, momentum).' } },
    { q: 'Using the 2-2-2 worked example, illustrate three common mistakes students make in backpropagation problems, showing the wrong and right numbers, and suggest how to avoid each.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Updated weights too early</b> <span class="mk">4 marks</span> Σ_h1 with new w5, w7 = ${f6(MIS.S)} → δ_h1 = ${f6(MIS.dh)}, w1 = ${f6(MIS.w1)}; right: ${f6(M.S1)}, ${f6(M.dh1)}, ${f6(M.nw[0])}. Avoid: compute all deltas before any update.</li>
        <li><b>Missing derivative</b> <span class="mk">4 marks</span> δ_o1 = t − o = ${f6(MIS.noDer)} → ∂E/∂w5 = ${f6(MIS.noDerG)}, w5 = ${f6(MIS.noDerW)}; right 0.082167, 0.358916. Avoid: write δ = (t − o)·o(1 − o) every time.</li>
        <li><b>Sign error</b> <span class="mk">3 marks</span> w5 = 0.40 + 0.041084 = ${f6(MIS.signW)}, E rises to ${f6(MIS.signE)} instead of falling to ${f6(MIS.rightE)}. Avoid: check that a weight into an output that is too high decreases.</li>
        <li><b>Other slips</b> <span class="mk">2 marks</span> net instead of out (${f6(MIS.netG)}), only one path in δ_h (${f6(MIS.oneOut)}), forgetting ½ (E = ${f6(MIS.noHalf)}).</li></ol>`,
      tg: { q: 'Worked example vechu backpropagation problems-la students pannura moonu vazhakkamaana thappugal-a thappu, sari numbers-oda kaatti, ovvonnaiyum epdi thavirkkalaam nu sollunga.', a: 'Plan: seekiram update → derivative illaadhadhu → sign thappu → matha slips; ovvonnukkum fix.' } },
    { q: 'What is gradient checking? Explain how it is used to verify a backpropagation implementation, and verify ∂E/∂w5 of the 2-2-2 worked example with ε = 0.0001. Write a Python function for the check.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">3 marks</span> a gradient is a slope; estimate it numerically and compare with backprop; agreement ⇒ code correct.</li>
        <li><b>Formula</b> <span class="mk">2 marks</span> ${T(R`\frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`)}, error O(ε²); one-sided difference is less accurate.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> E(w5 = 0.4001) = 0.298379325, E(w5 = 0.3999) = 0.298362892; slope = 0.0000164330 / 0.0002 = 0.082167 = backprop 0.082167041.</li>
        <li><b>Code</b> <span class="mk">4 marks</span> loop over weights: copy w, add/subtract eps, call error(), compute the slope, track the largest gap; gaps ≈ 10⁻¹¹ for all 8 weights.</li></ol>`,
      tg: { q: 'Gradient checking na enna? Backpropagation implementation-a verify panna epdi use pannuvom, ε = 0.0001-oda worked example ∂E/∂w5 verify panni Python function ezhudhunga.', a: 'Plan: idea → central difference → rendu E values, slope 0.082167 → code loop.' } },
    { q: 'Write a complete Python program (without libraries other than math) that performs one backpropagation iteration on the 2-2-2 worked example, printing every intermediate value, and then trains it for 10 000 iterations. State the output values you expect.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Forward code</b> <span class="mk">3 marks</span> sigmoid function; h1, h2, o1, o2 as in the hand working.</li>
        <li><b>Backward and update code</b> <span class="mk">4 marks</span> d1, d2, then dh1, dh2 (old weights), then the 8 updates with Python's simultaneous assignment.</li>
        <li><b>Loop</b> <span class="mk">2 marks</span> wrap the step in a function, call it 10 000 times, store E.</li>
        <li><b>Expected output</b> <span class="mk">4 marks</span> E = 0.298371109; d_o = −0.138498562, 0.038098237; d_h = −0.008771355, −0.009954255; new w5…w8 = 0.35891648, 0.408666186, 0.51130127, 0.561370121; new w1…w4 = 0.149780716, 0.199561432, 0.249751144, 0.299502287; E after 1 step 0.291027774; after 10 000 steps 0.000035102.</li></ol>`,
      tg: { q: 'math mattum use panni 2-2-2 worked example-la oru backpropagation iteration panni ovvoru naduvula value-vaiyum print panni, appuram 10 000 iterations train pannura full Python program ezhudhunga. Expected outputs sollunga.', a: 'Plan: forward code → deltas (pazhaya weights) → updates → loop → expected numbers list.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = title => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const G = L2s('given', 'kuduthadhu');
const ANIMS = {
  /* NEW WORD: forward pass. The numbers appear on the network neuron by neuron */
  forward(el){
    const lines = [T(R`net_{h1} = 0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`), T(R`out_{h1} = \sigma(0.3775) = ${f6(M.h1)}`), T(R`net_{h2} = 0.25(0.05) + 0.30(0.10) + 0.35 = 0.3925`), T(R`out_{h2} = \sigma(0.3925) = ${f6(M.h2)}`),
      T(R`net_{o1} = 0.40(${f6(M.h1)}) + 0.45(${f6(M.h2)}) + 0.60 = ${f6(M.no1)}`), T(R`out_{o1} = \sigma(${f6(M.no1)}) = ${f6(M.o1)}`), T(R`net_{o2} = 0.50(${f6(M.h1)}) + 0.55(${f6(M.h2)}) + 0.60 = ${f6(M.no2)}`), T(R`out_{o2} = \sigma(${f6(M.no2)}) = ${f6(M.o2)}`),
      T(R`E_{o1} = \tfrac12(0.01 - ${f6(M.o1)})^2 = ${f6(M.E1)}`), T(R`E_{o2} = \tfrac12(0.99 - ${f6(M.o2)})^2 = ${f6(M.E2)}`), T(R`E = ${f6(M.E1)} + ${f6(M.E2)} = ${f6(M.E)}`)];
    const VS = [VALS0, { h1: ['net 0.3775'] }, { h1: ['net 0.3775', `out ${f4(M.h1)}`] }, { h2: ['net 0.3925'] }, { h2: ['net 0.3925', `out ${f4(M.h2)}`] }, { o1: [`net ${f4(M.no1)}`] }, { o1: [`net ${f4(M.no1)}`, `out ${f4(M.o1)}`] }, { o2: [`net ${f4(M.no2)}`] }, { o2: [`net ${f4(M.no2)}`, `out ${f4(M.o2)}`] }];
    const vAt = n => Object.assign({}, ...VS.slice(0, Math.min(n, 8) + 1));
    const HOT = [[], ['x1', 'x2', 'w1', 'w2', 'h1', 'b1'], ['h1'], ['x1', 'x2', 'w3', 'w4', 'h2', 'b1'], ['h2'], ['h1', 'h2', 'w5', 'w6', 'o1', 'b2'], ['o1'], ['h1', 'h2', 'w7', 'w8', 'o2', 'b2'], ['o2'], ['o1', 't1'], ['o2', 't2'], ['o1', 'o2', 't1', 't2']];
    const V = (k, name, v, c, hot) => lv(k, name, v, c, hot);
    const VARS = [
      [V('x', L2s('inputs', 'inputs'), '(0.05, 0.10)', G), V('w1…w4', L2s('input → hidden weights', 'input → hidden weights'), '0.15, 0.20, 0.25, 0.30', G), V('w5…w8', L2s('hidden → output weights', 'hidden → output weights'), '0.40, 0.45, 0.50, 0.55', G), V('b1, b2', L2s('biases', 'biases'), '0.35, 0.60', G)],
      [V('net_h1', L2s('weighted sum into h1', 'h1-kulla weighted sum'), '0.3775', '0.0075 + 0.02 + 0.35', true)],
      [V('net_h1', '', '0.3775', ''), V('out_h1', L2s('output of h1', 'h1 output'), f6(M.h1), '1 / (1 + e^−0.3775) = 1 / 1.685573', true)],
      [V('out_h1', '', f6(M.h1), ''), V('net_h2', L2s('weighted sum into h2', 'h2-kulla weighted sum'), '0.3925', '0.0125 + 0.03 + 0.35', true)],
      [V('out_h1', '', f6(M.h1), ''), V('out_h2', L2s('output of h2', 'h2 output'), f6(M.h2), `1 / (1 + ${f6(Math.exp(-M.nh2))})`, true)],
      [V('out_h1, out_h2', L2s('inputs of the output layer', 'output layer inputs'), `${f6(M.h1)}, ${f6(M.h2)}`, ''), V('net_o1', L2s('weighted sum into o1', 'o1-kulla weighted sum'), f6(M.no1), `${f6(0.4 * M.h1)} + ${f6(0.45 * M.h2)} + 0.60`, true)],
      [V('net_o1', '', f6(M.no1), ''), V('out_o1', L2s('first output', 'modhal output'), f6(M.o1), `1 / (1 + ${f6(Math.exp(-M.no1))})`, true)],
      [V('out_o1', '', f6(M.o1), ''), V('net_o2', L2s('weighted sum into o2', 'o2-kulla weighted sum'), f6(M.no2), `${f6(0.5 * M.h1)} + ${f6(0.55 * M.h2)} + 0.60`, true)],
      [V('out_o1', '', f6(M.o1), ''), V('out_o2', L2s('second output', 'rendaavadhu output'), f6(M.o2), `1 / (1 + ${f6(Math.exp(-M.no2))})`, true)],
      [V('out_o1, t1', L2s('output and target', 'output, target'), `${f6(M.o1)}, 0.01`, ''), V('E_o1', L2s('error of o1', 'o1 error'), f6(M.E1), `½ × (${f6(M.e1)})²`, true)],
      [V('E_o1', '', f6(M.E1), ''), V('E_o2', L2s('error of o2', 'o2 error'), f6(M.E2), `½ × (${f6(M.e2)})²`, true)],
      [V('E_o1, E_o2', '', `${f6(M.E1)}, ${f6(M.E2)}`, ''), V('E', L2s('total error', 'total error'), f6(M.E), L2s('sum of the two', 'rendaiyum add'), true)]];
    const CAP = [
      ['The given network. Nothing is computed yet: the inputs 0.05 and 0.10 wait at the left.', 'Kudutha network. Innum edhuvum compute aagala: inputs 0.05, 0.10 left-la kaathirukku.'],
      ['h1 adds w1·x1 + w2·x2 + b1 = 0.0075 + 0.02 + 0.35 = <b>0.3775</b>.', 'h1 w1·x1 + w2·x2 + b1 = 0.0075 + 0.02 + 0.35 = <b>0.3775</b> add pannudhu.'],
      [`The sigmoid squashes it: out_h1 = 1 / (1 + e<sup>−0.3775</sup>) = <b>${f6(M.h1)}</b>.`, `Sigmoid adha amukkum: out_h1 = 1 / (1 + e<sup>−0.3775</sup>) = <b>${f6(M.h1)}</b>.`],
      ['h2 uses w3 and w4 with the same inputs and the same bias b1: <b>0.3925</b>.', 'h2 adhe inputs, adhe bias b1-oda w3, w4 use pannudhu: <b>0.3925</b>.'],
      [`out_h2 = σ(0.3925) = <b>${f6(M.h2)}</b>. The hidden layer is done.`, `out_h2 = σ(0.3925) = <b>${f6(M.h2)}</b>. Hidden layer mudinjiduchu.`],
      [`o1 takes the OUTPUTS of h1 and h2 through w5, w6, plus b2: <b>${f6(M.no1)}</b>.`, `o1 h1, h2-oda OUTPUTS-a w5, w6 vazhiya, plus b2: <b>${f6(M.no1)}</b>.`],
      [`out_o1 = <b>${f6(M.o1)}</b>, but the target is 0.01: far too high.`, `out_o1 = <b>${f6(M.o1)}</b>, aana target 0.01: romba adhigam.`],
      [`o2 uses w7, w8: net_o2 = <b>${f6(M.no2)}</b>.`, `o2 w7, w8 use pannudhu: net_o2 = <b>${f6(M.no2)}</b>.`],
      [`out_o2 = <b>${f6(M.o2)}</b>; target 0.99: too low.`, `out_o2 = <b>${f6(M.o2)}</b>; target 0.99: romba kammi.`],
      [`Error of o1: ½(0.01 − ${f6(M.o1)})² = <b>${f6(M.E1)}</b>: the big miss.`, `o1 error: ½(0.01 − ${f6(M.o1)})² = <b>${f6(M.E1)}</b>: periya miss.`],
      [`Error of o2: ½(0.99 − ${f6(M.o2)})² = <b>${f6(M.E2)}</b>.`, `o2 error: ½(0.99 − ${f6(M.o2)})² = <b>${f6(M.E2)}</b>.`],
      [`Total error E = <b>${f6(M.E)}</b>. The forward pass is complete; next, the backward pass finds who is to blame.`, `Total error E = <b>${f6(M.E)}</b>. Forward pass mudinjadhu; adutha backward pass yaar blame nu kandupidikkum.`]];
    const frames = CAP.map((cap, n) => ({ pic: netSVG({ hot: HOT[n], v: vAt(n) }), upto: n, on: n - 1, vars: VARS[n], cap }));
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* NEW WORD: backward pass. Output deltas → w5…w8 → hidden deltas (old weights) → w1…w4 */
  backward(el){
    const lines = [T(R`\delta_{o1} = (${f6(M.e1)})(${f6(M.s1)}) = ${f6(M.d1)}`), T(R`\delta_{o2} = (${f6(M.e2)})(${f6(M.s2)}) = ${f6(M.d2)}`),
      ...[4, 5, 6, 7].map(i => T(R`\tfrac{\partial E}{\partial w_${i + 1}} = ${f6(M.g[i])},\ \ w_${i + 1}^{+} = ${f6(M.nw[i])}`)),
      T(R`\Sigma_{h1} = 0.40${p6(M.d1)} + 0.50(${f6(M.d2)}) = ${f6(M.S1)}`), T(R`\delta_{h1} = ${f6(M.r1)} \times ${p6(M.S1)} = ${f6(M.dh1)}`), T(R`\delta_{h2} = ${f6(M.r2)} \times ${p6(M.S2)} = ${f6(M.dh2)}`),
      ...[0, 1, 2, 3].map(i => T(R`\tfrac{\partial E}{\partial w_${i + 1}} = ${f9(M.g[i])},\ \ w_${i + 1}^{+} = ${f6(M.nw[i])}`))];
    const wl = upto => BASE.w.map((w, i) => { const done = i >= 4 ? upto >= i - 1 : upto >= i + 10; return done ? `${w.toFixed(2)}→${M.nw[i].toFixed(4)}` : w.toFixed(2); });
    const vAt = n => Object.assign({}, VALS_F, n >= 1 ? { o1: [`out ${f4(M.o1)}`, `δ ${f4(M.d1)}`] } : {}, n >= 2 ? { o2: [`out ${f4(M.o2)}`, `δ ${f4(M.d2)}`] } : {}, n >= 8 ? { h1: [`out ${f4(M.h1)}`, `δ ${M.dh1.toFixed(5)}`] } : {}, n >= 9 ? { h2: [`out ${f4(M.h2)}`, `δ ${M.dh2.toFixed(5)}`] } : {});
    const HOT = [[], ['o1', 't1'], ['o2', 't2'], ['w5', 'h1', 'o1'], ['w6', 'h2', 'o1'], ['w7', 'h1', 'o2'], ['w8', 'h2', 'o2'], ['w5', 'w7', 'o1', 'o2', 'h1'], ['h1'], ['w6', 'w8', 'o1', 'o2', 'h2'], ['w1', 'x1', 'h1'], ['w2', 'x2', 'h1'], ['w3', 'x1', 'h2'], ['w4', 'x2', 'h2']];
    const D1 = hot => lv('δ_o1', L2s('delta of o1', 'o1 delta'), f6(M.d1), `(0.01 − ${f6(M.o1)}) × ${f6(M.s1)}`, hot), D2 = hot => lv('δ_o2', L2s('delta of o2', 'o2 delta'), f6(M.d2), `(0.99 − ${f6(M.o2)}) × ${f6(M.s2)}`, hot);
    const WV = (i, hot) => lv(`w${i + 1}`, L2s('gradient → new weight', 'gradient → pudhu weight'), `${nh(M.g[i])} → ${f6(M.nw[i])}`, `${BASE.w[i].toFixed(2)} − 0.5 × (${nh(M.g[i])})`, hot);
    const VARS = [[lv('E', L2s('total error from the forward pass', 'forward pass total error'), f6(M.E), ''), lv('η', L2s('learning rate', 'learning rate'), '0.5', G)],
      [D1(true)], [D1(), D2(true)], [D1(), WV(4, true)], [D1(), WV(5, true)], [D2(), WV(6, true)], [D2(), WV(7, true)],
      [D1(), D2(), lv('Σ_h1', L2s('blame collected by h1 (OLD w5, w7)', 'h1 serththa blame (PAZHAYA w5, w7)'), f6(M.S1), `0.40 × ${p6(M.d1)} + 0.50 × ${f6(M.d2)}`, true)],
      [lv('Σ_h1', '', f6(M.S1), ''), lv('δ_h1', L2s('delta of h1', 'h1 delta'), f9(M.dh1), `${f6(M.r1)} × ${p6(M.S1)}`, true)],
      [lv('Σ_h2', L2s('blame collected by h2 (OLD w6, w8)', 'h2 serththa blame (PAZHAYA w6, w8)'), f6(M.S2), `0.45 × ${p6(M.d1)} + 0.55 × ${f6(M.d2)}`), lv('δ_h2', L2s('delta of h2', 'h2 delta'), f9(M.dh2), `${f6(M.r2)} × ${p6(M.S2)}`, true)],
      [lv('δ_h1', '', f9(M.dh1), ''), WV(0, true)], [lv('δ_h1', '', f9(M.dh1), ''), WV(1, true)], [lv('δ_h2', '', f9(M.dh2), ''), WV(2, true)], [lv('δ_h2', '', f9(M.dh2), ''), WV(3, true)]];
    const CAP = [
      [`Start from the forward pass (E = ${f6(M.E)}). Walk backwards: output layer first.`, `Forward pass-la irundhu start (E = ${f6(M.E)}). Pinnaadi nadakkrom: modhalla output layer.`],
      [`δ_o1 = (t1 − o1)·o1(1 − o1) = <b>${f6(M.d1)}</b>: negative, o1 is too high.`, `δ_o1 = (t1 − o1)·o1(1 − o1) = <b>${f6(M.d1)}</b>: negative, o1 romba adhigam.`],
      [`δ_o2 = <b>${f6(M.d2)}</b>: positive, o2 is too low.`, `δ_o2 = <b>${f6(M.d2)}</b>: positive, o2 romba kammi.`],
      [`∂E/∂w5 = −δ_o1 × out_h1 = <b>${f6(M.g[4])}</b>, so w5 drops to ${f6(M.nw[4])} (kept aside).`, `∂E/∂w5 = −δ_o1 × out_h1 = <b>${f6(M.g[4])}</b>, so w5 ${f6(M.nw[4])}-ku kuraiyudhu (thaniyaa vechukkonga).`],
      [`w6: gradient ${f6(M.g[5])} → ${f6(M.nw[5])}.`, `w6: gradient ${f6(M.g[5])} → ${f6(M.nw[5])}.`],
      [`w7: gradient ${f6(M.g[6])} (negative) → w7 rises to ${f6(M.nw[6])}.`, `w7: gradient ${f6(M.g[6])} (negative) → w7 ${f6(M.nw[6])}-ku yerudhu.`],
      [`w8: gradient ${f6(M.g[7])} → ${f6(M.nw[7])}. Output layer done.`, `w8: gradient ${f6(M.g[7])} → ${f6(M.nw[7])}. Output layer mudinjadhu.`],
      [`h1 collects blame from both outputs through the OLD w5 = 0.40 and w7 = 0.50: Σ = <b>${f6(M.S1)}</b>.`, `h1 rendu outputs-la irundhum PAZHAYA w5 = 0.40, w7 = 0.50 vazhiya blame serkkudhu: Σ = <b>${f6(M.S1)}</b>.`],
      [`Times its own slope out_h1(1 − out_h1) = ${f6(M.r1)}: δ_h1 = <b>${f6(M.dh1)}</b>.`, `Adhoda slope out_h1(1 − out_h1) = ${f6(M.r1)}-aal multiply: δ_h1 = <b>${f6(M.dh1)}</b>.`],
      [`h2 the same way with w6, w8: δ_h2 = <b>${f6(M.dh2)}</b>.`, `h2-um adhe maadhiri w6, w8-oda: δ_h2 = <b>${f6(M.dh2)}</b>.`],
      [`w1: −δ_h1 × x1 = ${f9(M.g[0])} → ${f6(M.nw[0])}. Tiny, because δ_h1 and x1 are small.`, `w1: −δ_h1 × x1 = ${f9(M.g[0])} → ${f6(M.nw[0])}. Romba chinnadhu, yenna δ_h1, x1 chinnadhu.`],
      [`w2: twice w1's gradient (x2 = 2·x1) → ${f6(M.nw[1])}.`, `w2: w1 gradient-oda rendu madangu (x2 = 2·x1) → ${f6(M.nw[1])}.`],
      [`w3: −δ_h2 × x1 → ${f6(M.nw[2])}.`, `w3: −δ_h2 × x1 → ${f6(M.nw[2])}.`],
      [`w4 → ${f6(M.nw[3])}. Now all 8 weights are replaced at once: one iteration is complete.`, `w4 → ${f6(M.nw[3])}. Ippo 8 weights-um ore nerathula replace aagudhu: oru iteration mudinjadhu.`]];
    const frames = CAP.map((cap, n) => ({ pic: netSVG({ hot: HOT[n], v: vAt(n), w: wl(n) }), upto: n, on: n - 1, vars: VARS[n], cap }));
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: iteration. The error over 0, 1, 10, 100, 1000, 10 000 iterations */
  errcurve(el){
    const H = hist();
    const lines = CHK.map(k => T(`E_{${k}} = ${k === 10000 ? '0.000035102' : f6(H.E[k])}`));
    const at = u => Math.min(10000, Math.max(0, Math.round(10 ** u - 1)));
    const frames = CHK.map((k, n) => ({
      pic: miniHost(L2s('total error E against log10(k + 1)', 'log10(k + 1)-ku ethira total error E')), upto: n + 1, on: n,
      after: host => MK.plot(host.querySelector('.mp'), { x: [0, 4.01], y: [0, 1.02], w: 460, h: 280, xlabel: 'log10(k + 1)', ylabel: 'E, outputs',
        fns: [{ f: x => x <= Math.log10(k + 1) + 1e-9 ? H.E[at(x)] : NaN, color: '#2e44b8', width: 3, label: 'E' }, { f: x => x <= Math.log10(k + 1) + 1e-9 ? H.O1[at(x)] : NaN, color: '#6d4bc2', width: 2, label: 'out_o1' }, { f: x => x <= Math.log10(k + 1) + 1e-9 ? H.O2[at(x)] : NaN, color: '#0f766e', width: 2, label: 'out_o2' }],
        hlines: [{ y: 0.01, color: '#6d4bc2' }, { y: 0.99, color: '#0f766e' }], points: [{ x: Math.log10(k + 1), y: H.E[k], label: k === 10000 ? 'E = 0.000035' : `E = ${f4(H.E[k])}`, left: k >= 100 }] }),
      vars: [lv('k', L2s('iterations done', 'mudindha iterations'), String(k), ''), lv('E', L2s('total error', 'total error'), k === 10000 ? '0.000035102' : f6(H.E[k]), '', true), lv('out_o1, out_o2', L2s('outputs (targets 0.01, 0.99)', 'outputs (targets 0.01, 0.99)'), `${f6(H.O1[k])}, ${f6(H.O2[k])}`, '')],
      cap: [
        ['k = 0: the given weights, E = 0.298371. Outputs 0.751 and 0.773.', 'k = 0: kudutha weights, E = 0.298371. Outputs 0.751, 0.773.'],
        [`k = 1: after the iteration we worked by hand, E = ${f6(H.E[1])}: a little lower.`, `k = 1: kaila panna iteration-ku appuram E = ${f6(H.E[1])}: konjam kammi.`],
        [`k = 10: E = ${f6(H.E[10])}. Each step is still small.`, `k = 10: E = ${f6(H.E[10])}. Ovvoru step-um innum chinnadhu.`],
        [`k = 100: E = ${f6(H.E[100])}. out_o1 has fallen to ${f4(H.O1[100])}.`, `k = 100: E = ${f6(H.E[100])}. out_o1 ${f4(H.O1[100])}-ku irangiduchu.`],
        [`k = 1000: E = ${f6(H.E[1000])}. The curve is flattening.`, `k = 1000: E = ${f6(H.E[1000])}. Curve flat aagudhu.`],
        ['k = 10 000: E = 0.000035102 (Python: 3.510188 × 10⁻⁵); outputs 0.015914 and 0.984064, almost the targets. It never reaches exactly 0: a sigmoid cannot output exactly 0.01 and 0.99 without huge weights.', 'k = 10 000: E = 0.000035102 (Python: 3.510188 × 10⁻⁵); outputs 0.015914, 0.984064, kittatthatta targets. Sariyaa 0 aagaadhu: periya weights illaama sigmoid sariyaa 0.01, 0.99 kudukkaadhu.']][n] }));
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Error after k iterations', 'k iterations-ku appuram error'), speed: 3000 });
  },

  /* code trace: PY_TRACE line by line */
  codetrace(el){
    const code = PY_TRACE.split('\n').map(esc);
    const outBox = o => `<div class="lhead" style="margin-top:6px">Output</div><div class="out">${o ? esc(o) : '&nbsp;'}</div>`;
    const pic = (hot, v, w, o) => netSVG({ hot, v, w }) + outBox(o);
    const W0 = BASE.w.map(x => x.toFixed(2));
    const v1 = { x1: '0.05', x2: '0.10' }, vh1 = Object.assign({}, v1, { h1: [`${f4(M.h1)}`] }), vh2 = Object.assign({}, vh1, { h2: [`${f4(M.h2)}`] }), vo1 = Object.assign({}, vh2, { o1: [`${f4(M.o1)}`] }), vo2 = Object.assign({}, vo1, { o2: [`${f4(M.o2)}`] });
    const vd = Object.assign({}, vo2, { o1: [f4(M.o1), `d ${f4(M.d1)}`], o2: [f4(M.o2), `d ${f4(M.d2)}`] }), vdh = Object.assign({}, vd, { h1: [f4(M.h1), `d ${M.dh1.toFixed(5)}`], h2: [f4(M.h2), `d ${M.dh2.toFixed(5)}`] });
    const Wn = n => BASE.w.map((x, i) => (i >= 4 && i < 4 + n) || (n > 4 && i < n - 4) ? M.nw[i].toFixed(4) : x.toFixed(2));
    const out = `${f6(M.E)} ${f6(M.nw[4])} ${f6(M.nw[0])}`;
    const f = (on, hot, v, w, vars, cap, o) => ({ on, pic: pic(hot, v, w, o), vars, cap });
    const frames = [
      f(0, [], v1, W0, [], ['<code>import math</code> gives <code>math.exp</code> for the sigmoid.', '<code>import math</code> sigmoid-ku <code>math.exp</code> tharudhu.']),
      f(2, [], v1, W0, [], ['<code>def sigmoid(z)</code> only defines σ(z) = 1/(1 + e<sup>−z</sup>). Nothing runs yet.', '<code>def sigmoid(z)</code> σ(z) = 1/(1 + e<sup>−z</sup>)-a define mattum pannudhu. Innum edhuvum odala.']),
      f([5, 6, 7, 8], ['x1', 'x2', 't1', 't2', 'b1', 'b2'], v1, W0, [lv('x1, x2, t1, t2', L2s('inputs and targets', 'inputs, targets'), '0.05, 0.10, 0.01, 0.99', G), lv('w1…w8', L2s('the 8 weights', '8 weights'), '0.15 … 0.55', G), lv('b1, b2, eta', L2s('biases and learning rate', 'biases, learning rate'), '0.35, 0.60, 0.5', G)], ['Four lines store every given number in a variable, exactly as on the diagram.', 'Naalu lines ovvoru given number-aiyum oru variable-la vekkudhu, diagram-la irukura maadhiriye.']),
      f(10, ['w1', 'w2', 'h1'], vh1, W0, [lv('h1', 'out_h1', f6(M.h1), 'sigmoid(0.0075 + 0.02 + 0.35)', true)], [`h1 = sigmoid(0.3775) = <b>${f6(M.h1)}</b>.`, `h1 = sigmoid(0.3775) = <b>${f6(M.h1)}</b>.`]),
      f(11, ['w3', 'w4', 'h2'], vh2, W0, [lv('h1', 'out_h1', f6(M.h1), ''), lv('h2', 'out_h2', f6(M.h2), 'sigmoid(0.3925)', true)], [`h2 = sigmoid(0.3925) = <b>${f6(M.h2)}</b>.`, `h2 = sigmoid(0.3925) = <b>${f6(M.h2)}</b>.`]),
      f(12, ['w5', 'w6', 'o1'], vo1, W0, [lv('o1', 'out_o1', f6(M.o1), `sigmoid(${f6(M.no1)})`, true)], [`o1 uses h1 and h2 (outputs, not net inputs): <b>${f6(M.o1)}</b>.`, `o1 h1, h2 use pannudhu (outputs, net inputs illa): <b>${f6(M.o1)}</b>.`]),
      f(13, ['w7', 'w8', 'o2'], vo2, W0, [lv('o1', 'out_o1', f6(M.o1), ''), lv('o2', 'out_o2', f6(M.o2), `sigmoid(${f6(M.no2)})`, true)], [`o2 = <b>${f6(M.o2)}</b>. Forward pass done.`, `o2 = <b>${f6(M.o2)}</b>. Forward pass mudinjadhu.`]),
      f(14, ['o1', 'o2', 't1', 't2'], vo2, W0, [lv('E', L2s('total error', 'total error'), f6(M.E), `${f6(M.E1)} + ${f6(M.E2)}`, true)], [`E = 0.5·(0.01 − o1)² + 0.5·(0.99 − o2)² = <b>${f6(M.E)}</b>.`, `E = 0.5·(0.01 − o1)² + 0.5·(0.99 − o2)² = <b>${f6(M.E)}</b>.`]),
      f(16, ['o1', 't1'], Object.assign({}, vo2, { o1: [f4(M.o1), `d ${f4(M.d1)}`] }), W0, [lv('d1', 'δ_o1', f6(M.d1), `(0.01 − ${f6(M.o1)}) × ${f6(M.o1)} × ${f6(1 - M.o1)}`, true)], [`d1 = (t1 − o1)·o1·(1 − o1) = <b>${f6(M.d1)}</b>.`, `d1 = (t1 − o1)·o1·(1 − o1) = <b>${f6(M.d1)}</b>.`]),
      f(17, ['o2', 't2'], vd, W0, [lv('d1', 'δ_o1', f6(M.d1), ''), lv('d2', 'δ_o2', f6(M.d2), `${f6(M.e2)} × ${f6(M.s2)}`, true)], [`d2 = <b>${f6(M.d2)}</b>.`, `d2 = <b>${f6(M.d2)}</b>.`]),
      f(18, ['h1', 'w5', 'w7'], Object.assign({}, vd, { h1: [f4(M.h1), `d ${M.dh1.toFixed(5)}`] }), W0, [lv('w5, w7', L2s('still the OLD values', 'innum PAZHAYA values'), '0.40, 0.50', ''), lv('dh1', 'δ_h1', f6(M.dh1), `${f6(M.r1)} × ${p6(M.S1)}`, true)], [`dh1 = h1(1 − h1)(w5·d1 + w7·d2) = <b>${f6(M.dh1)}</b>. w5 and w7 have not been changed yet: correct.`, `dh1 = h1(1 − h1)(w5·d1 + w7·d2) = <b>${f6(M.dh1)}</b>. w5, w7 innum maaralai: sari.`]),
      f(19, ['h2', 'w6', 'w8'], vdh, W0, [lv('dh1', 'δ_h1', f6(M.dh1), ''), lv('dh2', 'δ_h2', f6(M.dh2), `${f6(M.r2)} × ${p6(M.S2)}`, true)], [`dh2 = <b>${f6(M.dh2)}</b>. All four deltas are known: now we may update.`, `dh2 = <b>${f6(M.dh2)}</b>. Naalu deltas-um therinjadhu: ippo update pannalaam.`]),
      f(21, ['w5', 'w6'], vdh, Wn(2), [lv('w5, w6', L2s('new values', 'pudhu values'), `${f6(M.nw[4])}, ${f6(M.nw[5])}`, 'w + 0.5 × d1 × (h1, h2)', true)], ['<code>w5, w6 = …</code> computes both right sides from the old values, then assigns.', '<code>w5, w6 = …</code> rendu right sides-aiyum pazhaya values-la irundhu kandupidichu, appuram assign pannum.']),
      f(22, ['w7', 'w8'], vdh, Wn(4), [lv('w7, w8', L2s('new values', 'pudhu values'), `${f6(M.nw[6])}, ${f6(M.nw[7])}`, 'w + 0.5 × d2 × (h1, h2)', true)], ['w7 and w8 go up (d2 &gt; 0).', 'w7, w8 yerudhu (d2 &gt; 0).']),
      f(23, ['w1', 'w2'], vdh, Wn(6), [lv('w1, w2', L2s('new values', 'pudhu values'), `${f6(M.nw[0])}, ${f6(M.nw[1])}`, 'w + 0.5 × dh1 × (x1, x2)', true)], ['w1, w2 change only in the 4th decimal.', 'w1, w2 4th decimal-la mattum maarudhu.']),
      f(24, ['w3', 'w4'], vdh, Wn(8), [lv('w3, w4', L2s('new values', 'pudhu values'), `${f6(M.nw[2])}, ${f6(M.nw[3])}`, 'w + 0.5 × dh2 × (x1, x2)', true)], ['All 8 weights now hold their new values.', '8 weights-um ippo pudhu values vechirukku.']),
      f(25, [], vdh, Wn(8), [lv(L2s('printed', 'print'), 'E, w5, w1', out, 'round(…, 6)', true)], [`Printed: <b>${out}</b>, the same as the hand working.`, `Print: <b>${out}</b>, kaila panna adhe.`], out),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Forward pass', R`net_j = \sum_i w_{ji}\,in_i + b,\qquad out_j = \sigma(net_j) = \frac{1}{1 + e^{-net_j}}`, 'Weighted sum plus bias, then the sigmoid, for every hidden and output neuron.'],
  ['Total error', R`E = \tfrac12\sum_k (t_k - o_k)^2`, 'Worked example: E = 0.298371 before the update.'],
  ['Output delta', R`\delta_k = (t_k - o_k)\,o_k(1 - o_k)`, 'Error times sigmoid slope; δ_o1 = −0.138499, δ_o2 = 0.038098.'],
  ['Hidden delta', R`\delta_j = out_j(1 - out_j)\sum_k w_{kj}\,\delta_k`, 'Uses the OLD hidden → output weights; δ_h1 = −0.008771.'],
  ['Gradient', R`\frac{\partial E}{\partial w} = -\delta_{\text{head}}\cdot out_{\text{tail}}`, 'Minus the delta at the arrow head times the value at the tail; ∂E/∂w5 = 0.082167.'],
  ['Update', R`w^{+} = w - \eta\frac{\partial E}{\partial w} = w + \eta\,\delta\cdot in`, 'η = 0.5: w5 = 0.358916, w1 = 0.149781; new E = 0.291028.'],
  ['Matrix form', R`\boldsymbol\delta_h = (W_2^{\top}\boldsymbol\delta_o)\odot\mathbf h(1-\mathbf h),\ \ \Delta W_2 = \eta\,\boldsymbol\delta_o\mathbf h^{\top}`, 'All neurons of a layer at once (numpy).'],
  ['Gradient check', R`\frac{\partial E}{\partial w} \approx \frac{E(w+\varepsilon) - E(w-\varepsilon)}{2\varepsilon}`, 'Numerical slope; must agree with backprop (gap about 1e-11).'],
];
const PH_TG = {
  'Weighted sum plus bias, then the sigmoid, for every hidden and output neuron.': `Weighted sum plus bias, appuram sigmoid, ovvoru hidden, output neuron-kkum.`,
  'Worked example: E = 0.298371 before the update.': `Worked example: update-ku munnaadi E = 0.298371.`,
  'Error times sigmoid slope; δ_o1 = −0.138499, δ_o2 = 0.038098.': `Error × sigmoid slope; δ_o1 = −0.138499, δ_o2 = 0.038098.`,
  'Uses the OLD hidden → output weights; δ_h1 = −0.008771.': `PAZHAYA hidden → output weights use pannum; δ_h1 = −0.008771.`,
  'Minus the delta at the arrow head times the value at the tail; ∂E/∂w5 = 0.082167.': `Arrow head-la delta × tail-la value, minus; ∂E/∂w5 = 0.082167.`,
  'η = 0.5: w5 = 0.358916, w1 = 0.149781; new E = 0.291028.': `η = 0.5: w5 = 0.358916, w1 = 0.149781; pudhu E = 0.291028.`,
  'All neurons of a layer at once (numpy).': `Oru layer-oda ella neurons-um ore nerathula (numpy).`,
  'Numerical slope; must agree with backprop (gap about 1e-11).': `Numerical slope; backprop-oda match aaganum (gap kittatthatta 1e-11).`,
};

LESSONS.push({
 num: 46, co: 'CO5', k: 'K3', title: 'Backpropagation: a worked example',
 sub: 'Carry out one full backpropagation iteration on a 2-2-2 sigmoid network by hand (forward pass, error, deltas, new weights, new error), lay it out for a 13-mark answer, avoid the usual slips, and reproduce every number in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
