/* Topic 39 · Multi-layer feed-forward network (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── maths helpers (JS versions of the formulas; used by slides, Maths lab and animations) ── */
const sig = z => 1 / (1 + Math.exp(-z));
const relu = z => Math.max(0, z);
const ACT = { sigmoid: sig, tanh: Math.tanh, relu };
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const f4 = x => (Math.round(x * 1e4) / 1e4).toFixed(4), f6 = x => (Math.round(x * 1e6) / 1e6).toFixed(6);
const matvec = (W, a) => W.map(r => r.reduce((s, w, j) => s + w * a[j], 0));
/* forward pass through a list of [W, b] layers; returns every z and every a (a[0] = x) */
const fwd = (layers, x, f = sig) => { const zs = [], as = [x.slice()]; let a = x.slice(); layers.forEach(([W, b]) => { const z = matvec(W, a).map((v, i) => v + b[i]); a = z.map(f); zs.push(z); as.push(a); }); return { zs, as }; };
const nParams = sizes => sizes.slice(1).reduce((s, n, i) => s + n * (sizes[i] + 1), 0);

/* the worked 2-2-2 network (M. Mazur's well-known example; Topic 43 reuses it for backpropagation) */
const MZ = { x: [0.05, 0.10], W1: [[0.15, 0.20], [0.25, 0.30]], b1: [0.35, 0.35], W2: [[0.40, 0.45], [0.50, 0.55]], b2: [0.60, 0.60], t: [0.01, 0.99] };
const MZR = fwd([[MZ.W1, MZ.b1], [MZ.W2, MZ.b2]], MZ.x);
const [ZH, ZO] = MZR.zs, AH = MZR.as[1], AO = MZR.as[2];
const EO = AO.map((a, i) => 0.5 * (MZ.t[i] - a) ** 2), ETOT = EO[0] + EO[1];
/* z_h1 = 0.3775, a_h1 = 0.593270, z_h2 = 0.3925, a_h2 = 0.596884, z_o1 = 1.105906, a_o1 = 0.751365, z_o2 = 1.224921, a_o2 = 0.772928, E = 0.298371 */

/* XOR with two hidden step units: h1 = OR (b = −0.5), h2 = AND (b = −1.5), y = h1 AND NOT h2 */
const XOR_X = [[0, 0], [0, 1], [1, 0], [1, 1]], XOR_Y = [0, 1, 1, 0];
const step = z => (z > 0 ? 1 : 0);

/* make_moons (60 points, noise 0.25, seed 2) and one MLPClassifier per hidden-unit count
   (tanh, lbfgs, alpha 1e-6, seed 1), weights exported from scikit-learn; tr = train accuracy, te = accuracy on 400 new points */
const MOONS = { X: [[0.2,0.03],[0.92,0.19],[0.8,-0.03],[2.27,-0.0],[-0.64,0.62],[0.95,-0.46],[0.39,-0.11],[-1.09,0.09],[1.58,-0.06],[-0.14,0.41],[1.05,-0.36],[-0.1,0.47],[0.94,-0.42],[-1.49,0.23],[0.39,0.47],[0.6,1.07],[-0.0,1.2],[1.85,0.2],[-1.27,0.4],[0.9,-0.35],[-0.09,0.46],[1.95,0.37],[0.94,-0.15],[1.7,-0.45],[0.61,1.27],[-0.06,1.09],[1.95,0.13],[-0.11,1.34],[0.54,0.48],[-0.81,0.37],[-0.18,0.3],[2.27,0.38],[0.51,0.71],[0.55,0.22],[-0.4,0.63],[0.68,0.37],[1.57,-0.4],[-0.17,0.03],[0.84,0.29],[0.18,-0.49],[1.59,-0.05],[0.18,-0.22],[0.19,-0.08],[-0.36,1.14],[-0.76,0.07],[1.65,-0.87],[-0.68,0.64],[1.46,-0.04],[-0.04,0.65],[-0.28,0.29],[0.85,0.72],[1.65,0.44],[-0.02,0.41],[0.45,1.17],[1.29,-0.59],[-0.55,0.86],[0.8,0.76],[1.0,-1.02],[0.1,1.1],[0.81,-0.45]],
  y: [1,0,1,1,0,1,1,0,1,1,0,1,1,0,0,0,0,1,0,1,0,1,1,1,0,0,1,0,0,0,0,1,0,1,0,0,1,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1,0,0,1,0,0,1,0,1] };
const NETS = [
  {"h":1,"W1":[[-0.1116,0.424]],"b1":[-1.4273],"W2":[-39.3276],"b2":-34.3043,"tr":0.85,"te":0.86},
  {"h":2,"W1":[[-55.797,37.0788],[0.0039,-0.0504]],"b1":[-36.0712,-0.1144],"W2":[-12.973,75.5721],"b2":-3.133,"tr":0.85,"te":0.8575},
  {"h":3,"W1":[[18.649,-13.3939],[0.2378,-0.0776],[-5.1887,-3.148]],"b1":[14.0873,-0.5498,3.8203],"W2":[12.2051,30.4448,5.1644],"b2":-0.1855,"tr":0.917,"te":0.93},
  {"h":4,"W1":[[-71.8894,-44.2119],[4.8334,-8.3461],[-139.2038,97.7314],[-128.9942,-27.3637]],"b1":[44.8665,-1.0106,-92.731,115.7237],"W2":[35.7782,120.6383,-60.2414,84.0977],"b2":-59.1953,"tr":0.917,"te":0.9},
  {"h":6,"W1":[[-68.1757,19.8332],[0.2173,0.4494],[2.2614,1.1198],[-3.4876,-10.5353],[9.3788,3.8309],[3.3773,15.5161]],"b1":[-40.3595,-1.4238,-5.3896,36.2056,-42.3742,-22.7338],"W2":[-58.0314,-53.0226,61.4221,9.7647,-0.5303,-6.3836],"b2":-57.7855,"tr":0.883,"te":0.9325},
  {"h":8,"W1":[[17.5177,4.5123],[11.9154,-29.1573],[-14.263,15.7873],[-57.2187,38.1669],[26.8546,8.4815],[34.8341,9.8504],[-45.1149,-28.9881],[-13.4893,21.5935]],"b1":[-10.8357,2.4019,-69.0472,-41.5447,21.5129,19.5104,32.7844,7.7142],"W2":[20.2965,31.5074,-3.1708,-39.2164,-13.8126,19.6356,82.2169,-31.2193],"b2":-47.1177,"tr":0.917,"te":0.915},
  {"h":16,"W1":[[-18.1215,8.593],[-42.2299,23.0171],[14.8337,31.158],[19.9605,6.0791],[-49.6833,66.943],[-22.2837,18.9598],[-21.7869,0.7335],[-64.5497,76.9478],[-18.9156,2.8395],[-54.6464,-10.7912],[19.6803,0.6571],[118.0644,-10.7524],[-49.5083,20.1258],[101.2676,77.7816],[-155.2626,-33.8628],[15.0745,-10.199]],"b1":[33.295,16.1933,-1.8192,-0.0033,7.7025,-32.2855,10.4688,9.6469,19.8185,-72.6438,-9.3909,49.7831,-14.589,-73.1739,141.2924,-10.8966],"W2":[-51.5479,-5.2738,-28.2183,18.8761,-58.6907,-45.8523,17.8206,-69.4342,-62.9403,-44.9549,23.752,57.528,26.9694,-136.2796,101.4619,40.7717],"b2":-64.688,"tr":0.983,"te":0.8825},
  {"h":32,"W1":[[6.8658,-2.7475],[10.8832,-3.8424],[-35.0529,19.772],[9.1024,-4.575],[-12.6345,4.2935],[-16.8956,12.6011],[-85.7209,-34.5017],[-13.3325,-2.2212],[-5.6051,-3.0368],[-12.2498,2.4044],[-14.9243,6.1399],[10.2549,-2.6665],[-73.5796,-14.3139],[32.9754,-13.4541],[-43.3962,9.2898],[-12.1178,4.2037],[16.3883,-21.9942],[1.2644,3.3181],[21.422,13.9658],[-8.3011,6.5062],[26.3727,-21.8919],[32.7396,-46.4274],[10.5792,-2.659],[11.1977,0.9121],[44.8423,6.5934],[12.2709,-3.5246],[-32.4584,43.3629],[10.2183,7.4683],[-57.6577,4.5527],[9.3216,-5.0584],[-9.1591,5.7573],[17.5488,-1.8942]],"b1":[-4.0155,-4.2674,-12.0677,-5.8995,13.0622,14.1498,71.7427,-12.6963,-4.7203,1.4626,14.8203,-11.3804,24.7418,-14.8012,-2.2294,8.4358,19.1075,17.7161,5.6945,2.6182,-15.2615,9.4604,-5.5863,2.6573,-26.6548,8.5869,1.6358,15.009,58.4579,-5.9836,4.6524,-11.8758],"W2":[10.8715,16.6266,29.0729,-4.5302,-17.6494,-15.7969,113.5291,-19.3665,-0.4298,-16.7892,-13.2836,13.3379,61.641,-8.5388,16.0084,-10.0145,14.7714,8.2695,-8.1769,-17.5526,25.4778,37.4657,2.3026,6.9192,-17.7628,24.425,-29.9777,2.5449,44.1542,13.2498,-16.1627,31.2663],"b2":-58.6472,"tr":0.983,"te":0.8725},
  {"h":64,"W1":[[14.0795,31.2011],[-8.8212,3.2918],[-33.6412,0.3136],[28.0378,10.2018],[-21.7848,-6.824],[-23.3622,27.8101],[-8.3358,-9.9161],[21.71,35.2922],[93.5399,16.0278],[-10.552,-5.2988],[48.036,0.3476],[32.777,5.6641],[-16.4917,-13.6914],[-14.4985,3.3532],[-9.1488,2.7393],[13.8697,4.2184],[8.4462,2.4104],[8.7038,14.1922],[-28.8212,17.925],[-6.5558,6.5454],[3.8369,1.3055],[132.5535,-21.8975],[-17.9894,19.4463],[0.7185,-7.7486],[30.8863,-12.219],[-84.0782,-2.7211],[-50.6806,20.0588],[59.6231,-13.4496],[19.1357,15.1494],[10.7758,-0.3023],[68.7721,-4.52],[52.3324,1.3277],[93.5844,-6.8437],[3.2888,-2.3121],[42.234,16.7168],[23.6827,8.473],[3.6082,24.4351],[-56.1952,16.244],[-23.6826,23.9308],[11.4049,3.1156],[-41.7588,-3.9215],[0.9572,-3.4778],[-8.6485,8.3927],[-0.626,-0.9821],[65.4764,8.293],[-22.4554,-7.3562],[-7.9455,-1.7649],[24.9976,27.0412],[-24.1669,-21.5719],[-0.7286,-1.7043],[-19.3623,1.3639],[-28.4706,-19.0132],[-9.7577,-1.5144],[-18.576,3.1061],[-29.8863,-25.7007],[1.8597,-0.0209],[29.4266,28.3011],[-44.7657,38.3954],[-8.7094,-4.7192],[45.5777,8.1557],[18.0393,-4.4364],[39.1104,0.0167],[16.6362,6.9274],[11.4808,3.4504]],"b1":[-20.5962,-6.7061,2.8384,-24.5854,-66.1934,9.6508,3.3911,0.9127,15.6218,-0.8678,0.0037,2.8966,-17.6885,-3.2099,-3.9422,0.9309,-14.2541,-21.2008,5.6002,-19.0648,3.9447,-6.2594,8.5263,6.3773,16.415,9.0927,4.7581,-71.0843,5.2922,1.9077,5.5007,4.4281,-32.0842,-13.1108,26.2246,-12.5055,-14.9148,-10.2215,11.9825,-3.911,-27.5434,7.9628,-7.8671,1.4124,-57.7823,1.2237,-2.2762,-20.2637,-17.3125,-4.8315,19.7328,16.4021,-1.6797,1.9588,-9.3213,-2.0617,5.4302,26.4728,7.778,43.4862,-3.9735,-8.7388,-3.3168,-5.9152],"W2":[-35.1168,8.1119,1.112,-24.3784,-9.2319,-6.5387,-9.5744,-20.0823,-17.5,9.3629,-10.6221,-1.333,-10.1638,7.1837,-4.6694,24.6822,27.5806,24.2043,-14.4703,-19.0041,7.466,8.4561,-11.8187,4.9006,15.5156,-14.9156,-6.7332,51.6604,-3.0534,4.1812,-0.7842,-17.8177,0.8865,7.4998,6.7454,-17.1477,12.7813,9.9075,-11.9267,11.0102,-18.189,11.693,-14.7069,0.3444,-53.4612,13.0773,3.6627,-31.1989,-8.5851,-5.6297,11.2814,27.0135,-11.961,-2.795,1.3575,6.2038,-5.0567,-32.6148,-1.2899,19.7515,3.2953,-8.4192,16.2638,22.0409],"b2":-59.3806,"tr":1.0,"te":0.885}
];
const moonNet = (n, x1, x2) => n.W1.reduce((s, w, j) => s + n.W2[j] * Math.tanh(w[0] * x1 + w[1] * x2 + n.b1[j]), n.b2);

/* ── pictures ── */
const COLS = ['#2e44b8', '#6d4bc2', '#0f766e'];
const layerCol = (l, L) => l === 0 ? COLS[0] : l === L - 1 ? COLS[2] : COLS[1];
/* netPic: SVG drawing of a fully connected feed-forward network.
   o = { sizes, vals: [[text per node]], names: [[text]], hiL: layer to light, hiN: {'l-i': 1}, hiE: {'l-i-j': 1} (edge into layer l, node i, from j),
         ew: {'l-i-j': label}, bias: [label per layer], heads: [title per layer], w, h } */
const netPic = o => {
  const sizes = o.sizes, L = sizes.length, W = o.w || 560, H = o.h || 250, R = 21;
  const shown = sizes.map(n => Math.min(n, 6));
  const X = l => 50 + l * (W - 100) / Math.max(1, L - 1);
  const gap = l => Math.min(78, (H - 70) / Math.max(1, shown[l] - 1));
  const Y = (l, i) => (H + 14) / 2 + (i - (shown[l] - 1) / 2) * gap(l);
  const lab = (l, i) => sizes[l] > 6 && i === 4 ? '⋮' : '';
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="network">`;
  (o.heads || sizes.map((n, l) => l === 0 ? 'input' : l === L - 1 ? 'output' : 'hidden ' + l)).forEach((t, l) => { s += `<text x="${X(l)}" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="${layerCol(l, L)}">${t}</text>`; });
  for (let l = 1; l < L; l++) for (let i = 0; i < shown[l]; i++) for (let j = 0; j < shown[l - 1]; j++){
    if (lab(l, i) || lab(l - 1, j)) continue;
    const k = `${l}-${i}-${j}`, hot = o.hiE && o.hiE[k];
    s += `<line x1="${X(l - 1) + R}" y1="${Y(l - 1, j)}" x2="${X(l) - R}" y2="${Y(l, i)}" stroke="${hot ? '#d97706' : '#c4c9d4'}" stroke-width="${hot ? 3 : 1.4}"/>`;
    if (o.ew && o.ew[k] !== undefined){ const tt = 0.27, ex = X(l - 1) + R + tt * (X(l) - X(l - 1) - 2 * R), ey = Y(l - 1, j) + tt * (Y(l, i) - Y(l - 1, j)); s += `<text x="${ex}" y="${ey - 3}" text-anchor="middle" font-size="11" fill="${hot ? '#b45309' : '#475467'}" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${o.ew[k]}</text>`; }
  }
  for (let l = 0; l < L; l++) for (let i = 0; i < shown[l]; i++){
    if (lab(l, i)){ s += `<text x="${X(l)}" y="${Y(l, i) + 5}" text-anchor="middle" font-size="20" fill="#667085">⋮</text>`; continue; }
    const k = `${l}-${i}`, hot = (o.hiN && o.hiN[k]) || o.hiL === l, c = layerCol(l, L);
    const v = o.vals && o.vals[l] && o.vals[l][i] !== undefined ? o.vals[l][i] : '';
    const nm = o.names && o.names[l] ? o.names[l][i] : '';
    s += `<circle cx="${X(l)}" cy="${Y(l, i)}" r="${R}" fill="${hot ? '#fff3dc' : '#fff'}" stroke="${hot ? '#d97706' : c}" stroke-width="${hot ? 3.2 : 2.2}"/>`;
    if (nm) s += `<text x="${X(l)}" y="${Y(l, i) - R - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${c}">${nm}</text>`;
    if (v !== '') s += `<text x="${X(l)}" y="${Y(l, i) + 4}" text-anchor="middle" font-size="${String(v).length > 5 ? 9.5 : 11.5}" fill="#101828">${v}</text>`;
  }
  (o.bias || []).forEach((b, l) => { if (b) s += `<text x="${X(l)}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#667085">${b}</text>`; });
  sizes.forEach((n, l) => { if (n > 6) s += `<text x="${X(l)}" y="${H - 18}" text-anchor="middle" font-size="11" fill="#667085">(${n})</text>`; });
  return s + '</svg>';
};
/* the 2-2-2 worked network with w1 … w8 on the edges; vals optional */
const MZ_EW = { '1-0-0': 'w1=.15', '1-0-1': 'w2=.20', '1-1-0': 'w3=.25', '1-1-1': 'w4=.30', '2-0-0': 'w5=.40', '2-0-1': 'w6=.45', '2-1-0': 'w7=.50', '2-1-1': 'w8=.55' };
const mzPic = (vals, hiN, hiE) => netPic({ sizes: [2, 2, 2], names: [['x1', 'x2'], ['h1', 'h2'], ['o1', 'o2']], vals: vals || [['0.05', '0.10'], [], []], ew: MZ_EW, hiN, hiE, bias: ['', 'b1 = 0.35', 'b2 = 0.60'], heads: ['input', 'hidden (sigmoid)', 'output (sigmoid)'], w: 560, h: 270 });

/* xorPic: unit square, the four XOR points and the lines w·x + b = 0 of some units. space 'x' (inputs) or 'h' (hidden outputs) */
const xorPic = o => {
  const S = o.size || 230, lo = -0.35, hi = 1.35, P = v => (v - lo) / (hi - lo) * S, Q = v => S - P(v);
  let s = `<svg viewBox="0 0 ${S} ${S}" style="width:${S}px;max-width:100%;border:1px solid #e4e7ec;border-radius:8px;background:#fff">`;
  (o.shade || []).forEach(sh => { /* shade the cells where fn(x, y) is true */
    for (let i = 0; i < 34; i++) for (let j = 0; j < 34; j++){ const x = lo + (i + 0.5) * (hi - lo) / 34, y = lo + (j + 0.5) * (hi - lo) / 34; if (sh.f(x, y)) s += `<rect x="${P(x) - S / 68}" y="${Q(y) - S / 68}" width="${S / 34 + 0.5}" height="${S / 34 + 0.5}" fill="${sh.color}" opacity="0.16"/>`; }
  });
  s += `<line x1="${P(0)}" y1="0" x2="${P(0)}" y2="${S}" stroke="#98a2b3"/><line x1="0" y1="${Q(0)}" x2="${S}" y2="${Q(0)}" stroke="#98a2b3"/>`;
  s += `<text x="${S - 4}" y="${Q(0) - 4}" text-anchor="end" font-size="11" fill="#475467">${o.space === 'h' ? 'h1' : 'x1'}</text><text x="${P(0) + 4}" y="12" font-size="11" fill="#475467">${o.space === 'h' ? 'h2' : 'x2'}</text>`;
  (o.lines || []).forEach(ln => {
    const [w1, w2] = ln.w, b = ln.b; let pts;
    if (Math.abs(w2) > 1e-9) pts = [[lo, -(w1 * lo + b) / w2], [hi, -(w1 * hi + b) / w2]]; else pts = [[-b / w1, lo], [-b / w1, hi]];
    s += `<line x1="${P(pts[0][0])}" y1="${Q(pts[0][1])}" x2="${P(pts[1][0])}" y2="${Q(pts[1][1])}" stroke="${ln.color}" stroke-width="2.6" ${ln.dash ? 'stroke-dasharray="6 4"' : ''}/>`;
    if (ln.label){ const lx = ln.lx !== undefined ? ln.lx : 1.2, ly = Math.abs(w2) > 1e-9 ? -(w1 * lx + b) / w2 : hi - 0.1; s += `<text x="${P(Math.abs(w2) > 1e-9 ? lx : -b / w1) + 3}" y="${Q(Math.min(hi - 0.05, Math.max(lo + 0.1, ly))) - 4}" font-size="11" font-weight="700" fill="${ln.color}" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${ln.label}</text>`; }
  });
  (o.pts || XOR_X.map((p, i) => ({ x: p[0], y: p[1], c: XOR_Y[i], t: `(${p[0]},${p[1]})` }))).forEach(p => {
    s += `<circle cx="${P(p.x)}" cy="${Q(p.y)}" r="8" fill="${p.c ? '#0f766e' : '#c9403a'}" stroke="#fff" stroke-width="2"/>${p.t ? `<text x="${P(p.x) + 10}" y="${Q(p.y) + 16}" font-size="10.5" fill="#344054">${p.t}</text>` : ''}`;
  });
  return s + '</svg>';
};

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python used in several places ── */
const PY_SIG = `def sigmoid(z):
    return 1 / (1 + np.exp(-z))`;
const PY_FWD = `def forward(network, x):
    a = x
    activations = [a]
    for W, b in network:
        z = W @ a + b
        a = sigmoid(z)
        activations.append(a)
    return activations`;
const PY_MZ = `W1 = np.array([[0.15, 0.20], [0.25, 0.30]])
b1 = np.array([0.35, 0.35])
W2 = np.array([[0.40, 0.45], [0.50, 0.55]])
b2 = np.array([0.60, 0.60])
network = [(W1, b1), (W2, b2)]
x = np.array([0.05, 0.10])`;
const PY_TRACE = `import numpy as np

${PY_SIG}

${PY_FWD}

${PY_MZ}
acts = forward(network, x)
print(acts[1].round(6))
print(acts[2].round(6))`;
const PY_XORNET = `W1 = np.array([[20.0, 20.0], [20.0, 20.0]])
b1 = np.array([-10.0, -30.0])
W2 = np.array([[20.0, -20.0]])
b2 = np.array([-10.0])
network = [(W1, b1), (W2, b2)]`;

/* ---------- Real life first: the admission office ---------- */
const OFFICE_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'Applicant' : 'Applicant'}</th><th>Maths</th><th>Physics</th><th>${en ? 'Clerk A' : 'Clerk A'}<br><span class="stepinfo">M + P ≥ 100?</span></th><th>${en ? 'Clerk B' : 'Clerk B'}<br><span class="stepinfo">M − P ≤ 40?</span></th><th>${en ? 'Clerk C' : 'Clerk C'}<br><span class="stepinfo">P − M ≤ 40?</span></th><th>${en ? 'Principal' : 'Principal'}<br><span class="stepinfo">${en ? 'all 3 yes?' : 'moonum yes-aa?'}</span></th></tr>
  <tr><td>Kavya</td><td>70</td><td>50</td><td>✓ (120)</td><td>✓ (20)</td><td>✓ (−20)</td><td><b style="color:var(--acc)">${en ? 'Admit' : 'Admit'}</b></td></tr>
  <tr><td>Arjun</td><td>95</td><td>20</td><td>✓ (115)</td><td>✗ (75)</td><td>✓ (−75)</td><td><b style="color:var(--red)">${en ? 'Reject' : 'Reject'}</b></td></tr>
  <tr><td>Meena</td><td>40</td><td>45</td><td>✗ (85)</td><td>✓ (−5)</td><td>✓ (5)</td><td><b style="color:var(--red)">${en ? 'Reject' : 'Reject'}</b></td></tr></table>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? One officer cannot draw the admission rule', b: `
    <p class="big">The admission office of an engineering college in Coimbatore receives 3000 forms. Each form has two numbers: the <b>Maths</b> mark and the <b>Physics</b> mark (out of 100). The college wants students who are <b>good overall</b> and <b>balanced</b> (not 95 in one subject and 20 in the other).</p>
    <ul class="pts">
      <li>In Unit IV (Topics 35–38) one perceptron = one officer who adds weighted marks and compares with a cut-off. On the (Maths, Physics) plane that is <b>one straight line</b>. "Good overall <i>and</i> balanced" is a <b>triangle-shaped</b> region: no single line can cut it out.</li>
      <li>So the office uses a team. Three <b>clerks</b> each check <b>one combination</b> of the marks (one line each). The <b>principal</b> never sees the marks; he only sees the three ticks and admits when all three say yes.</li>
      <li>The form moves <b>forward only</b>: form → clerks → principal. Nobody sends it back during the decision.</li>
    </ul>
    ${OFFICE_TABLE(true)}
    <div class="remember"><b>This is a multi-layer feed-forward network.</b> The marks are the <b>input layer</b>, the clerks are a <b>hidden layer</b> (nobody outside sees their ticks), the principal is the <b>output layer</b>. Each clerk is a neuron that draws one line; the output neuron combines the lines into a shape no single neuron could make.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: loan approval from income, EMI, age, history</div><div>📷 <b>Phone camera</b>: face unlock (many hidden layers)</div><div>🩺 <b>Hospitals</b>: risk of diabetes from test values</div><div>🌾 <b>Agriculture apps</b>: crop disease from leaf photos</div></div>`,
  tb: `
    <p class="big">Coimbatore-la oru engineering college admission office-ku 3000 forms varudhu. Ovvoru form-layum rendu numbers: <b>Maths</b> mark, <b>Physics</b> mark (100-ku). College-ku <b>overall-aa nalla</b>, <b>balanced</b>-aa irukura students venum (oru subject 95, innonnu 20 maadhiri illaama).</p>
    <ul class="pts">
      <li>Unit IV-la (Topics 35–38) oru perceptron = oru officer: weighted marks-a add panni oru cut-off-oda compare pannuvaaru. (Maths, Physics) plane-la adhu <b>oru straight line</b>. "Overall nalla <i>and</i> balanced" oru <b>triangle maadhiri</b> region: endha single line-um adha vetti edukka mudiyaadhu.</li>
      <li>Adhanaala office oru team use pannudhu. Moonu <b>clerks</b> ovvorutharum marks-oda <b>oru combination</b>-a check pannuvaanga (ovvorutharukkum oru line). <b>Principal</b> marks-a paakkave maattaaru; moonu ticks-a mattum paaththu, moonum yes-na admit pannuvaaru.</li>
      <li>Form <b>munnaadi mattum</b> pogum: form → clerks → principal. Decision nadakkum bodhu yaarum adha thirumbi anuppa maattaanga.</li>
    </ul>
    ${OFFICE_TABLE(false)}
    <div class="remember"><b>Idhu dhaan multi-layer feed-forward network.</b> Marks = <b>input layer</b>, clerks = <b>hidden layer</b> (avanga ticks veliya yaarukkum theriyaadhu), principal = <b>output layer</b>. Ovvoru clerk-um oru line podura neuron; output neuron andha lines-a serthu, oru single neuron-aal panna mudiyaadha shape-a pannum.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: income, EMI, age, history vechu loan approval</div><div>📷 <b>Phone camera</b>: face unlock (niraiya hidden layers)</div><div>🩺 <b>Hospitals</b>: test values vechu diabetes risk</div><div>🌾 <b>Agriculture apps</b>: leaf photo vechu crop disease</div></div>`,
  help: { say: 'Each clerk is one neuron: weighted sum of the marks plus a bias, then a yes/no step. The principal is another neuron whose inputs are the clerks\' answers.',
    words: [['Hidden layer', L2s('neurons between the input and the output; their outputs are not seen outside', 'input-kkum output-kkum naduvula irukura neurons; avanga outputs veliya theriyaadhu')], ['Feed-forward', L2s('information flows from input to output only, no loops', 'information input-la irundhu output-ku mattum pogum, loop illa')]],
    formula: [[R`h_k = \text{step}(w_{k1} M + w_{k2} P + b_k),\quad y = \text{step}(h_A + h_B + h_C - 2.5)`, L2s('three clerks, then the principal', 'moonu clerks, appuram principal')]],
    steps: [['Clerk A for Arjun (M = 95, P = 20): weights (1, 1), bias −100.', R`95 + 20 - 100 = 15 \ge 0 \Rightarrow h_A = 1`], ['Clerk B: weights (−1, 1), bias 40.', R`-95 + 20 + 40 = -35 < 0 \Rightarrow h_B = 0`], ['Clerk C: weights (1, −1), bias 40.', R`95 - 20 + 40 = 115 \ge 0 \Rightarrow h_C = 1`], ['Principal: weights (1, 1, 1), bias −2.5.', R`1 + 0 + 1 - 2.5 = -0.5 < 0 \Rightarrow y = 0 \ (\text{Reject})`]],
    answer: 'Arjun is rejected because clerk B (balance check) says no. Kavya gets 1 + 1 + 1 − 2.5 = 0.5 ≥ 0: admitted.',
    tg: { say: 'Ovvoru clerk-um oru neuron: marks-oda weighted sum + bias, appuram yes/no step. Principal innoru neuron; avaroda inputs clerks-oda answers.',
      steps: ['Arjun-ku (M = 95, P = 20) clerk A: weights (1, 1), bias −100.', 'Clerk B: weights (−1, 1), bias 40.', 'Clerk C: weights (1, −1), bias 40.', 'Principal: weights (1, 1, 1), bias −2.5.'],
      answer: 'Clerk B (balance check) no sonnadhaala Arjun reject. Kavya-ku 1 + 1 + 1 − 2.5 = 0.5 ≥ 0: admit.' } },
  check: { q: 'Meena has Maths 40, Physics 45. Which clerk says no, and what does the principal decide?', opts: [['Clerk A says no; Reject', 'Clerk A no; Reject'], ['Clerk B says no; Reject', 'Clerk B no; Reject'], ['Nobody says no; Admit', 'Yaarum no sollala; Admit']], ans: 0,
    why: 'M + P = 85 < 100, so clerk A says no. The principal needs all three yes, so Meena is rejected.', hint: 'Add her two marks and compare with 100.',
    tg: { q: 'Meena: Maths 40, Physics 45. Endha clerk no solluvaar, principal enna mudivu pannuvaar?', why: 'M + P = 85 < 100, so clerk A no. Principal-ku moonu yes venum, so Meena reject.', hint: 'Rendu marks-ayum add panni 100-oda compare pannunga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`a^{(0)} = x`, 'a = x', 'the input layer just holds the input vector', 'input layer-la input vector mattum dhaan irukkum'],
  ['#6d4bc2', R`l = 1, \dots, L`, 'for W, b in network:', 'visit the layers in order, input side to output side', 'layers-a order-la, input pakkam irundhu output pakkam'],
  ['#d97706', R`W^{(l)} \in \mathbb{R}^{n_l \times n_{l-1}}`, 'W.shape == (n_out, n_in)', 'one row per neuron of layer l, one column per input from layer l−1', 'layer l-oda ovvoru neuron-ukkum oru row, layer l−1-oda ovvoru input-ukkum oru column'],
  ['#c9403a', R`z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}`, 'z = W @ a + b', 'net input of every neuron of the layer at once (matrix × vector)', 'layer-oda ella neurons-oda net input-um orey thadava (matrix × vector)'],
  ['#0f766e', R`a^{(l)} = f(z^{(l)}),\ f(z) = \frac{1}{1 + e^{-z}}`, 'a = 1 / (1 + np.exp(-z))', 'activation applied to every entry (element-wise)', 'ovvoru entry-kkum activation (element-wise)'],
  ['#2e44b8', R`\hat y = a^{(L)}`, 'return activations[-1]', 'the output of the network is the activation of the last layer', 'network output = kadaisi layer-oda activation'],
  ['#6d4bc2', R`Z^{(l)} = A^{(l-1)} W^{(l)\top} + b^{(l)}`, 'Z = A @ W.T + b', 'a whole batch at once: one row per example', 'mottha batch orey thadava: example-ku oru row'],
  ['#c9403a', R`E = \tfrac12 \sum_k (t_k - a_k)^2`, 'E = 0.5 * np.sum((t - a) ** 2)', 'how far the output is from the target', 'output target-la irundhu evlo dhooram'],
  ['#d97706', R`\#\theta = \sum_l n_l (n_{l-1} + 1)`, 'sum(W.size + b.size for W, b in network)', 'number of numbers training must learn', 'training kathukka vendiya numbers ennikkai'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the forward pass is one line of numpy', b: `
    <p>${L2s('Before we trace the code, match each piece of the notation with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, notation-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Two conventions, same maths.</b> For <b>one</b> example we keep x as a column vector and write <code>W @ a + b</code> with W of shape (n<sub>l</sub>, n<sub>l−1</sub>). For a <b>batch</b>, numpy and scikit-learn keep one example per <b>row</b> (shape (m, n)), so the same layer is <code>A @ W.T + b</code>. scikit-learn even stores the transposed matrix: <code>coefs_[0]</code> has shape (n<sub>0</sub>, n<sub>1</sub>). Always print <code>.shape</code> when you are unsure.', '<b>Rendu conventions, adhe maths.</b> <b>Oru</b> example-ku x-a column vector-aa vechu <code>W @ a + b</code> ezhudhrom, W shape (n<sub>l</sub>, n<sub>l−1</sub>). Oru <b>batch</b>-ku numpy, scikit-learn ovvoru example-ayum oru <b>row</b>-aa vechukkum (shape (m, n)), so adhe layer <code>A @ W.T + b</code>. scikit-learn transposed matrix-aave store pannum: <code>coefs_[0]</code> shape (n<sub>0</sub>, n<sub>1</sub>). Doubt-na eppovum <code>.shape</code> print pannunga.')}</div>`,
  help: { say: 'The whole forward pass is a loop over the layers. Inside the loop there are only two lines: the net input z = W a + b and the activation a = f(z).',
    formula: [[R`a^{(l)} = f\!\left(W^{(l)} a^{(l-1)} + b^{(l)}\right),\quad l = 1, \dots, L`, L2s('the forward pass in one line', 'forward pass oru line-la')]],
    steps: [['Start with the input.', R`a^{(0)} = x = (0.05, 0.10)`], ['Layer 1: W1 is 2 × 2, a is 2 × 1, so z is 2 × 1.', R`z^{(1)} = (0.3775,\ 0.3925)`], ['Apply sigmoid to each entry.', R`a^{(1)} = (0.593270,\ 0.596884)`], ['Layer 2 uses a^{(1)} as its input.', R`a^{(2)} = (0.751365,\ 0.772928)`]],
    answer: 'forward(network, x) returns [x, a(1), a(2)]; the last one is the network output.',
    tg: { say: 'Mottha forward pass layers mela oru loop. Loop-kulla rendu lines mattum: net input z = W a + b, activation a = f(z).',
      steps: ['Input-la start.', 'Layer 1: W1 2 × 2, a 2 × 1, so z 2 × 1.', 'Ovvoru entry-kkum sigmoid.', 'Layer 2, a^{(1)}-a input-aa use pannum.'],
      answer: 'forward(network, x) [x, a(1), a(2)] return pannum; kadaisi onnu dhaan network output.' } },
  check: { q: 'A batch X has shape (100, 2) and the first layer has W1 of shape (3, 2). Which line gives the hidden net inputs for all 100 examples?', opts: ['<code>W1 @ X + b1</code>', '<code>X @ W1.T + b1</code>', '<code>X @ W1 + b1</code>'], ans: 1,
    why: 'X @ W1.T is (100, 2) × (2, 3) = (100, 3): one row of 3 hidden net inputs per example. W1 @ X needs X to have 2 rows, and X @ W1 is (100, 2) × (3, 2), which does not match.', hint: 'The inner sizes of a matrix product must be equal.',
    tg: { q: 'Batch X shape (100, 2), first layer W1 shape (3, 2). 100 examples-kkum hidden net inputs endha line kudukkum?', why: 'X @ W1.T = (100, 2) × (2, 3) = (100, 3): example-ku 3 hidden net inputs irukura oru row. W1 @ X-ku X-la 2 rows venum; X @ W1 = (100, 2) × (3, 2) match aagaadhu.', hint: 'Matrix product-la ulla irukura sizes equal-aa irukkanum.' } } };

/* ---------- the slides ---------- */
const SHAPE_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'Layer l' : 'Layer l'}</th><th>n<sub>l−1</sub> → n<sub>l</sub></th><th>W<sup>(l)</sup></th><th>b<sup>(l)</sup>, z<sup>(l)</sup>, a<sup>(l)</sup></th><th>${en ? 'numbers to learn' : 'kathukka vendiya numbers'}</th></tr>
  <tr><td>1 (${en ? 'hidden' : 'hidden'})</td><td>2 → 3</td><td>3 × 2</td><td>3 × 1</td><td>3·2 + 3 = 9</td></tr>
  <tr><td>2 (${en ? 'output' : 'output'})</td><td>3 → 1</td><td>1 × 3</td><td>1 × 1</td><td>1·3 + 1 = 4</td></tr>
  <tr><td colspan="4"><b>${en ? 'Total for 2-3-1' : '2-3-1-ku mottham'}</b></td><td><b>13</b></td></tr></table>`;
const MZ_TABLE = (en) => `<table class="t mini"><tr><th>${en ? 'What' : 'Enna'}</th><th>${en ? 'Values' : 'Values'}</th></tr>
  <tr><td>${en ? 'input' : 'input'} x</td><td>x1 = 0.05, x2 = 0.10</td></tr>
  <tr><td>W<sup>(1)</sup> (${en ? 'row = hidden neuron' : 'row = hidden neuron'})</td><td>[[w1, w2], [w3, w4]] = [[0.15, 0.20], [0.25, 0.30]]</td></tr>
  <tr><td>b<sup>(1)</sup></td><td>(0.35, 0.35) ${en ? '(one bias b1 shared by h1, h2)' : '(h1, h2 rendukkum orey bias b1)'}</td></tr>
  <tr><td>W<sup>(2)</sup> (${en ? 'row = output neuron' : 'row = output neuron'})</td><td>[[w5, w6], [w7, w8]] = [[0.40, 0.45], [0.50, 0.55]]</td></tr>
  <tr><td>b<sup>(2)</sup></td><td>(0.60, 0.60)</td></tr>
  <tr><td>${en ? 'targets' : 'targets'} t</td><td>t1 = 0.01, t2 = 0.99</td></tr>
  <tr><td>${en ? 'activation' : 'activation'}</td><td>sigmoid ${T(R`f(z) = 1/(1 + e^{-z})`)} ${en ? 'in both layers' : 'rendu layers-layum'}</td></tr></table>`;
const PEEK_W5 = (AO[0] - MZ.t[0]) * AO[0] * (1 - AO[0]) * AH[0];

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of this topic', b: `
    <p class="big">Unit V is about networks with <b>hidden layers</b>. These words are used in every topic from here to Topic 45.</p>
    <div class="glossary">
      <div><b>Layer</b>A group of neurons that all get the same inputs and work at the same time.</div>
      <div><b>Input layer (layer 0)</b>Just holds the input numbers x. It does no computing, so it is usually <b>not counted</b>.</div>
      <div><b>Hidden layer</b>A layer between input and output. Its outputs are internal; the data never tells us what they should be.</div>
      <div><b>Output layer (layer L)</b>The last layer; its activations are the network's answer ŷ.</div>
      <div><b>Feed-forward</b>Signals go from layer l − 1 to layer l only: no loops, no going back, no links inside a layer.</div>
      <div><b>Fully connected (dense)</b>Every neuron of layer l gets every output of layer l − 1.</div>
      <div><b>Weight matrix W<sup>(l)</sup></b>All weights into layer l: n<sub>l</sub> rows (neurons) × n<sub>l−1</sub> columns (inputs).</div>
      <div><b>Bias vector b<sup>(l)</sup></b>One bias per neuron of layer l.</div>
      <div><b>Net input z<sup>(l)</sup></b>Weighted sum + bias of every neuron of layer l, before the activation.</div>
      <div><b>Activation a<sup>(l)</sup></b>f(z<sup>(l)</sup>): what layer l sends to the next layer.</div>
      <div><b>Forward pass</b>Computing a<sup>(1)</sup>, a<sup>(2)</sup>, …, a<sup>(L)</sup> one layer after another.</div>
      <div><b>Depth / width</b>Number of layers with weights / number of neurons in a layer. "2-3-1" = 2 inputs, 3 hidden, 1 output.</div>
    </div>
    <div class="remember"><b>Our goal:</b> write any feed-forward network in matrix notation, do a full forward pass by hand (every z and a), explain why hidden units make non-linear boundaries, and code the forward pass in numpy for any list of layers.</div>`,
    tb: `
    <p class="big">Unit V <b>hidden layers</b> irukura networks pathi. Inga irundhu Topic 45 varaikkum ovvoru topic-layum indha words varum.</p>
    <div class="glossary">
      <div><b>Layer</b>Orey inputs vaangi, orey nerathula work pannura neurons group.</div>
      <div><b>Input layer (layer 0)</b>Input numbers x-a vechirukkum, avlo dhaan. Compute pannaadhu, adhanaala perumbaalum <b>count panna maattom</b>.</div>
      <div><b>Hidden layer</b>Input-kkum output-kkum naduvula irukura layer. Adhoda outputs ulla mattum; data adhu enna irukkanum nu sollaadhu.</div>
      <div><b>Output layer (layer L)</b>Kadaisi layer; adhoda activations dhaan network-oda answer ŷ.</div>
      <div><b>Feed-forward</b>Signals layer l − 1-la irundhu layer l-ku mattum pogum: loop illa, thirumbi pogaradhu illa, layer-kulla links illa.</div>
      <div><b>Fully connected (dense)</b>Layer l-oda ovvoru neuron-um layer l − 1-oda ella outputs-ayum vaangum.</div>
      <div><b>Weight matrix W<sup>(l)</sup></b>Layer l-ku varra ella weights: n<sub>l</sub> rows (neurons) × n<sub>l−1</sub> columns (inputs).</div>
      <div><b>Bias vector b<sup>(l)</sup></b>Layer l-oda ovvoru neuron-ukkum oru bias.</div>
      <div><b>Net input z<sup>(l)</sup></b>Activation-ku munnaadi, layer l-oda ovvoru neuron-oda weighted sum + bias.</div>
      <div><b>Activation a<sup>(l)</sup></b>f(z<sup>(l)</sup>): layer l adutha layer-ku anuppuradhu.</div>
      <div><b>Forward pass</b>a<sup>(1)</sup>, a<sup>(2)</sup>, …, a<sup>(L)</sup>-a oru layer appuram oru layer-aa kandupidikkuradhu.</div>
      <div><b>Depth / width</b>Weights irukura layers ennikkai / oru layer-la neurons ennikkai. "2-3-1" = 2 inputs, 3 hidden, 1 output.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> endha feed-forward network-ayum matrix notation-la ezhudhanum, full forward pass-a kaila pannanum (ovvoru z, a), hidden units yen non-linear boundaries pannudhu nu explain pannanum, endha layers list-ukkum numpy-la forward pass code pannanum.</div>`,
    help: { say: 'A network is described by its layer sizes. From the sizes you already know the shape of every matrix and vector.',
      words: [['n_l', L2s('number of neurons in layer l (n_0 = number of inputs)', 'layer l-la neurons ennikkai (n_0 = inputs ennikkai)')], ['L', L2s('number of layers with weights (hidden + output)', 'weights irukura layers ennikkai (hidden + output)')]],
      symbols: [[T('n_0, n_1, n_2'), L2s('layer sizes of a 2-3-1 network', '2-3-1 network-oda layer sizes'), '2, 3, 1'], [T('L'), L2s('layers with weights', 'weights irukura layers'), '2'], [T(R`W^{(1)}`), L2s('weights into the hidden layer', 'hidden layer-ku varra weights'), '3 × 2']],
      steps: [['Read the sizes of "2-3-1".', R`n_0 = 2,\ n_1 = 3,\ n_2 = 1`], ['Layers with weights.', R`L = 2 \ (\text{1 hidden} + \text{1 output})`], ['Shape of each weight matrix.', R`W^{(1)}: 3 \times 2,\quad W^{(2)}: 1 \times 3`], ['Biases.', R`b^{(1)}: 3,\quad b^{(2)}: 1`]],
      answer: 'A 2-3-1 network has W(1) of shape 3 × 2 and W(2) of shape 1 × 3: 13 numbers in all with the biases.',
      tg: { say: 'Oru network-a adhoda layer sizes vechu describe pannrom. Sizes therinjaale ovvoru matrix, vector-oda shape-um therinjidum.',
        steps: ['"2-3-1"-oda sizes-a padinga.', 'Weights irukura layers.', 'Ovvoru weight matrix-oda shape.', 'Biases.'],
        answer: '2-3-1 network-la W(1) shape 3 × 2, W(2) shape 1 × 3: biases-oda serthu mottham 13 numbers.' } },
    check: { q: 'A network is written 4-5-3. How many neurons are in the hidden layer, and how many layers have weights?', opts: [['5 hidden neurons; 2 layers with weights', '5 hidden neurons; 2 weight layers'], ['4 hidden neurons; 3 layers with weights', '4 hidden neurons; 3 weight layers'], ['12 hidden neurons; 1 layer with weights', '12 hidden neurons; 1 weight layer']], ans: 0,
      why: '4 is the input size, 5 the hidden layer, 3 the output layer. Weights sit between 4→5 and 5→3: two layers with weights.', hint: 'The first number is the input, the last is the output.',
      tg: { q: 'Oru network 4-5-3 nu ezhudhirukku. Hidden layer-la evlo neurons, evlo layers-ku weights irukku?', why: '4 = input size, 5 = hidden layer, 3 = output layer. Weights 4→5, 5→3 naduvula: rendu weight layers.', hint: 'Mudhal number input, kadaisi number output.' } } },

  { k: 'Recap', t: 'Why one layer is not enough: the XOR wall', b: `
    <p>${'In Topics 35–38 a single layer of perceptrons computed'} ${T(R`y = \text{step}(w_1 x_1 + w_2 x_2 + b)`)}. The set of points where it says 1 is a <b>half-plane</b>: one side of the straight line ${T(R`w_1 x_1 + w_2 x_2 + b = 0`)}. AND and OR can be cut by one line. <b>XOR</b> cannot:</p>
    <div class="pickrow" style="align-items:flex-start"><table class="t mini"><tr><th>x1</th><th>x2</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td><b style="color:var(--acc)">1</b></td></tr><tr><td>1</td><td>0</td><td><b style="color:var(--acc)">1</b></td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>
    <div>${xorPic({ size: 200 })}</div></div>
    <p>The two green points sit on one diagonal and the two red points on the other. Any line that puts both greens on one side puts at least one red with them. The proof takes four lines (press <b>Explain the maths</b>). The same wall stops a single layer on every "curved" problem: rings, moons, the admission triangle.</p>
    <div class="remember"><b>The fix (Minsky and Papert pointed at it in 1969, Rumelhart, Hinton and Williams made it trainable in 1986):</b> put a layer of neurons <b>between</b> input and output. Each hidden neuron draws its own line; the output neuron combines them.</div>`,
    tb: `
    <p>Topics 35–38-la single layer perceptrons ${T(R`y = \text{step}(w_1 x_1 + w_2 x_2 + b)`)} kandupidichudhu. Adhu 1 sollura points ellam oru <b>half-plane</b>: ${T(R`w_1 x_1 + w_2 x_2 + b = 0`)} straight line-oda oru pakkam. AND, OR-a oru line-aal vettalaam. <b>XOR</b>-a mudiyaadhu:</p>
    <div class="pickrow" style="align-items:flex-start"><table class="t mini"><tr><th>x1</th><th>x2</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td><b style="color:var(--acc)">1</b></td></tr><tr><td>1</td><td>0</td><td><b style="color:var(--acc)">1</b></td></tr><tr><td>1</td><td>1</td><td>0</td></tr></table>
    <div>${xorPic({ size: 200 })}</div></div>
    <p>Rendu green points oru diagonal-la, rendu red points innoru diagonal-la. Rendu green-ayum oru pakkam podura endha line-um kooda oru red-aavadhu serthu podum. Proof naalu lines dhaan (<b>Explain the maths</b> press pannunga). Ovvoru "curved" problem-layum (rings, moons, admission triangle) single layer-a idhe suvar thadukkum.</p>
    <div class="remember"><b>Theervu (1969-la Minsky, Papert idha kaattinaanga; 1986-la Rumelhart, Hinton, Williams adha train panna vechaanga):</b> input-kkum output-kkum <b>naduvula</b> oru layer neurons podunga. Ovvoru hidden neuron-um thanakku oru line podum; output neuron andha lines-a serkkum.</div>`,
    derive: { title: 'Proof: no single line computes XOR', steps: [
      ['Output 1 means the net input is positive. (0,0) must give 0:', R`b \le 0`],
      ['(1,1) must give 0:', R`w_1 + w_2 + b \le 0`],
      ['(0,1) and (1,0) must give 1:', R`w_2 + b > 0,\quad w_1 + b > 0`],
      ['Add the last two:', R`w_1 + w_2 + 2b > 0 \;\Rightarrow\; w_1 + w_2 + b > -b \ge 0`],
      ['This contradicts the second line. So no w1, w2, b exist.', R`w_1 + w_2 + b > 0 \text{ and } \le 0 \;\Rightarrow\; \text{impossible}`]],
      tg: { title: 'Proof: endha single line-um XOR pannaadhu', steps: ['Output 1 na net input positive. (0,0) 0 kudukkanum:', '(1,1) 0 kudukkanum:', '(0,1), (1,0) 1 kudukkanum:', 'Kadaisi rendaiyum add pannunga:', 'Idhu rendaavadhu line-oda contradict aagudhu. So w1, w2, b kidaiyaadhu.'] } },
    help: { say: 'A single neuron can only say yes on one side of a straight line. XOR needs yes on two opposite corners, which no straight line can separate from the other two corners.',
      formula: [[R`\{x : w^\top x + b > 0\}`, L2s('the yes-region of one neuron: a half-plane', 'oru neuron-oda yes-region: half-plane')]],
      steps: [['(0,0) → 0.', R`b \le 0`], ['(1,1) → 0.', R`w_1 + w_2 + b \le 0`], ['(0,1), (1,0) → 1.', R`w_1 + b > 0,\ w_2 + b > 0`], ['Add them and use b ≤ 0.', R`w_1 + w_2 + b > -b \ge 0`]],
      answer: 'The conditions contradict each other: XOR is not linearly separable, so a hidden layer is needed.',
      tg: { say: 'Oru single neuron oru straight line-oda oru pakkam mattum dhaan yes sollum. XOR-ku edhir edhir corners-la yes venum; adha matha rendu corners-la irundhu endha straight line-um pirikka mudiyaadhu.',
        steps: ['(0,0) → 0.', '(1,1) → 0.', '(0,1), (1,0) → 1.', 'Add panni b ≤ 0 use pannunga.'],
        answer: 'Conditions onnukkonnu contradict pannudhu: XOR linearly separable illa, so hidden layer venum.' } },
    check: { q: 'Which of these can a single perceptron (one straight line) compute?', opts: [['AND of two bits', 'Rendu bits-oda AND'], ['XOR of two bits', 'Rendu bits-oda XOR'], ['"Inside a ring" for points in the plane', 'Plane-la "ring-kulla" points']], ans: 0,
      why: 'AND says 1 only at (1,1): the line x1 + x2 = 1.5 separates it. XOR and a ring need a curved or broken boundary.', hint: 'Can you draw one straight line with all the 1s on one side?',
      tg: { q: 'Idhula edha oru single perceptron (oru straight line) kandupidikkum?', why: 'AND (1,1)-la mattum 1: x1 + x2 = 1.5 line adha pirikkum. XOR-ku, ring-ku curved illa broken boundary venum.', hint: 'Ella 1s-um oru pakkam irukura maadhiri oru straight line poda mudiyumaa?' } } },

  { k: 'New word', t: 'The multi-layer feed-forward network', b: `
    ${wordBox('Multi-layer feed-forward network (MLFFN)', 'A chain of layers of neurons. The input goes into the first hidden layer, its outputs go into the next layer, and so on until the output layer. Nothing flows backwards and no neuron feeds itself.', `${T(R`a^{(0)} = x,\quad a^{(l)} = f\big(W^{(l)} a^{(l-1)} + b^{(l)}\big),\ l = 1, \dots, L,\quad \hat y = a^{(L)}`)}`, 'It is the basic deep-learning model (also called a multilayer perceptron, MLP). With one hidden layer it can already draw curved boundaries; training it needs backpropagation (Topics 42–43).', { plain: 'Neurons layers-oda oru chain. Input mudhal hidden layer-ku pogum, adhoda outputs adutha layer-ku, ippadiye output layer varaikkum. Edhuvum thirumbi pogaadhu, endha neuron-um thanakke feed pannaadhu.', ml: 'Idhu dhaan basic deep-learning model (multilayer perceptron, MLP nu-um solluvaanga). Oru hidden layer irundhaale curved boundaries podum; adha train panna backpropagation venum (Topics 42–43).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> a 2-3-1 network being built layer by layer, the lit part is the step being explained. <b>Left:</b> the working. <b>Right:</b> every symbol, its size, and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 2-3-1 network layer by layer build aagudhu, light aana part dhaan explain aagura step. <b>Left:</b> working. <b>Right:</b> ovvoru symbol, adhoda size, enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="layers"></div>
    <div class="remember">${L2s('<b>Feed-forward vs recurrent.</b> In a feed-forward network the connections form no cycle, so the output depends only on the current input. Networks with loops (recurrent networks, used for sequences) are outside this unit.', '<b>Feed-forward vs recurrent.</b> Feed-forward network-la connections cycle pannaadhu, so output ippo irukura input-a mattum depend pannum. Loops irukura networks (recurrent networks, sequences-ku) indha unit-la illa.')}</div>`,
    help: { say: 'Each layer does the same two things: a weighted sum with a bias (one matrix product), then an activation. The output of one layer is the input of the next.',
      words: [['MLP', L2s('multilayer perceptron: another name for a multi-layer feed-forward network', 'multilayer perceptron: multi-layer feed-forward network-oda innoru peyar')], ['Directed acyclic graph', L2s('arrows with no cycle: you can never come back to a neuron', 'cycle illaadha arrows: oru neuron-ku thirumbi vara mudiyaadhu')]],
      formula: [[R`\hat y = f^{(2)}\!\big(W^{(2)} f^{(1)}(W^{(1)} x + b^{(1)}) + b^{(2)}\big)`, L2s('a network with one hidden layer, written as one formula', 'oru hidden layer network, oru formula-va')]],
      steps: [['Input layer: the 2 numbers.', R`a^{(0)} = x \in \mathbb{R}^2`], ['Hidden layer: 3 neurons.', R`a^{(1)} = f(W^{(1)} x + b^{(1)}) \in \mathbb{R}^3`], ['Output layer: 1 neuron.', R`\hat y = a^{(2)} = f(W^{(2)} a^{(1)} + b^{(2)}) \in \mathbb{R}`], ['A network is a composition of functions.', R`\hat y = F(x) = f^{(2)} \circ g^{(2)} \circ f^{(1)} \circ g^{(1)}(x)`]],
      answer: 'A feed-forward network is a function built by nesting layers: ŷ = f(W(2) f(W(1) x + b(1)) + b(2)).',
      tg: { say: 'Ovvoru layer-um adhe rendu vela pannum: bias-oda weighted sum (oru matrix product), appuram activation. Oru layer-oda output adutha layer-oda input.',
        steps: ['Input layer: 2 numbers.', 'Hidden layer: 3 neurons.', 'Output layer: 1 neuron.', 'Network = functions-oda composition.'],
        answer: 'Feed-forward network = layers-a ulla ulla vechu katna function: ŷ = f(W(2) f(W(1) x + b(1)) + b(2)).' } },
    check: { q: 'Which connection is NOT allowed in a feed-forward network?', opts: [['Hidden neuron 2 sending its output back to the input layer', 'Hidden neuron 2 thannoda output-a input layer-ku thirumbi anuppuradhu'], ['Every input connected to every hidden neuron', 'Ovvoru input-um ovvoru hidden neuron-oda connect'], ['Hidden layer 1 feeding hidden layer 2', 'Hidden layer 1, hidden layer 2-ku feed pannuradhu']], ans: 0,
      why: 'Feed-forward means signals only go towards the output. A link back to an earlier layer makes a loop, which turns it into a recurrent network.', hint: 'Look for the arrow that points backwards.',
      tg: { q: 'Feed-forward network-la endha connection allowed illa?', why: 'Feed-forward na signals output pakkam mattum pogum. Munnaadi layer-ku thirumbi pora link loop pannum; appo adhu recurrent network aagidum.', hint: 'Pinnaadi point pannura arrow-a thedunga.' } } },

  { k: 'Notation', t: 'Layer l, W⁽ˡ⁾ of shape nₗ × nₗ₋₁, b⁽ˡ⁾, z⁽ˡ⁾ and a⁽ˡ⁾', b: `
    <p>We number the layers <b>0, 1, …, L</b>: layer 0 is the input, layer L is the output. Layer l has <b>n<sub>l</sub></b> neurons. Everything about layer l carries the superscript <b>(l)</b> (it is a label, not a power).</p>
    <div class="fbox">${T(R`z^{(l)} = W^{(l)}\, a^{(l-1)} + b^{(l)},\qquad a^{(l)} = f\big(z^{(l)}\big),\qquad a^{(0)} = x`)}</div>
    <ul class="pts">
      <li>${T(R`w^{(l)}_{ij}`)} = the weight <b>into</b> neuron i of layer l <b>from</b> neuron j of layer l − 1. Row index = where the signal goes, column index = where it comes from.</li>
      <li>So ${T(R`W^{(l)}`)} has <b>n<sub>l</sub> rows and n<sub>l−1</sub> columns</b>; ${T(R`b^{(l)}, z^{(l)}, a^{(l)}`)} each have n<sub>l</sub> entries.</li>
      <li>Neuron i alone: ${T(R`z^{(l)}_i = \sum_{j=1}^{n_{l-1}} w^{(l)}_{ij} a^{(l-1)}_j + b^{(l)}_i`)}: exactly the neuron of Topic 32. The matrix form just does all n<sub>l</sub> neurons in one line.</li>
    </ul>
    ${SHAPE_TABLE(true)}
    <div class="remember"><b>Size check you can do in the exam:</b> ${T(R`\underbrace{W^{(l)}}_{n_l \times n_{l-1}}\ \underbrace{a^{(l-1)}}_{n_{l-1} \times 1} = \underbrace{z^{(l)}}_{n_l \times 1}`)}. The inner sizes cancel. If they do not match, the matrix is written the wrong way round.</div>`,
    tb: `
    <p>Layers-a <b>0, 1, …, L</b> nu number pannrom: layer 0 = input, layer L = output. Layer l-la <b>n<sub>l</sub></b> neurons. Layer l pathi ellathukkum superscript <b>(l)</b> irukkum (adhu oru label, power illa).</p>
    <div class="fbox">${T(R`z^{(l)} = W^{(l)}\, a^{(l-1)} + b^{(l)},\qquad a^{(l)} = f\big(z^{(l)}\big),\qquad a^{(0)} = x`)}</div>
    <ul class="pts">
      <li>${T(R`w^{(l)}_{ij}`)} = layer l-oda neuron i-<b>ku</b>, layer l − 1-oda neuron j-<b>la irundhu</b> varra weight. Row index = signal enga pogudhu, column index = enga irundhu varudhu.</li>
      <li>So ${T(R`W^{(l)}`)}-ku <b>n<sub>l</sub> rows, n<sub>l−1</sub> columns</b>; ${T(R`b^{(l)}, z^{(l)}, a^{(l)}`)} ovvonnulayum n<sub>l</sub> entries.</li>
      <li>Neuron i mattum: ${T(R`z^{(l)}_i = \sum_{j=1}^{n_{l-1}} w^{(l)}_{ij} a^{(l-1)}_j + b^{(l)}_i`)}: Topic 32-oda adhe neuron. Matrix form n<sub>l</sub> neurons-ayum oru line-la pannidum.</li>
    </ul>
    ${SHAPE_TABLE(false)}
    <div class="remember"><b>Exam-la panna mudiyura size check:</b> ${T(R`\underbrace{W^{(l)}}_{n_l \times n_{l-1}}\ \underbrace{a^{(l-1)}}_{n_{l-1} \times 1} = \underbrace{z^{(l)}}_{n_l \times 1}`)}. Ulla irukura sizes cancel aagum. Match aagalana matrix thalaikeezha ezhudhirukeenga.</div>`,
    help: { say: 'Read w with two indices as "to i, from j". Then the shapes follow: rows count the neurons of this layer, columns count the inputs from the previous layer.',
      symbols: [[T('l'), L2s('layer number (0 = input, L = output)', 'layer number (0 = input, L = output)'), '0, 1, 2'], [T(R`n_l`), L2s('neurons in layer l', 'layer l-la neurons'), '2, 3, 1'], [T(R`W^{(l)}`), L2s('weights into layer l', 'layer l-ku varra weights'), R`n_l \times n_{l-1}`], [T(R`b^{(l)}`), L2s('biases of layer l', 'layer l-oda biases'), R`n_l`], [T(R`z^{(l)}`), L2s('net inputs of layer l', 'layer l-oda net inputs'), R`n_l`], [T(R`a^{(l)}`), L2s('outputs (activations) of layer l', 'layer l-oda outputs (activations)'), R`n_l`]],
      steps: [['2-3-1: weights into the hidden layer.', R`W^{(1)}: n_1 \times n_0 = 3 \times 2`], ['Size check for layer 1.', R`(3 \times 2)(2 \times 1) = 3 \times 1`], ['Weights into the output layer.', R`W^{(2)}: n_2 \times n_1 = 1 \times 3`], ['Size check for layer 2.', R`(1 \times 3)(3 \times 1) = 1 \times 1`], ['Count the numbers to learn.', R`(3 \cdot 2 + 3) + (1 \cdot 3 + 1) = 9 + 4 = 13`]],
      answer: 'W(1) is 3 × 2, W(2) is 1 × 3; 13 weights and biases in all.',
      tg: { say: 'Rendu index irukura w-a "i-ku, j-la irundhu" nu padinga. Appo shapes thaana varum: rows = indha layer neurons, columns = munnaadi layer inputs.',
        steps: ['2-3-1: hidden layer-ku varra weights.', 'Layer 1-ku size check.', 'Output layer-ku varra weights.', 'Layer 2-ku size check.', 'Kathukka vendiya numbers-a ennunga.'],
        answer: 'W(1) 3 × 2, W(2) 1 × 3; mottham 13 weights, biases.' } },
    check: { q: 'In a 3-4-2 network, what is the shape of W⁽²⁾?', opts: ['2 × 4', '4 × 2', '4 × 3'], ans: 0,
      why: 'W(2) goes into layer 2 (2 neurons) from layer 1 (4 neurons): n2 × n1 = 2 × 4.', hint: 'Rows = neurons of this layer, columns = neurons of the previous layer.',
      tg: { q: '3-4-2 network-la W⁽²⁾ shape enna?', why: 'W(2) layer 1 (4 neurons)-la irundhu layer 2 (2 neurons)-ku pogudhu: n2 × n1 = 2 × 4.', hint: 'Rows = indha layer neurons, columns = munnaadi layer neurons.' } } },

  { k: 'Why matrices', t: 'From one neuron to a whole layer, and to a whole batch', b: `
    <p>One neuron is a <b>dot product</b> (Topic 3): ${T(R`z_i = w_i \cdot a + b_i`)}. Stack the weight vectors of the n<sub>l</sub> neurons as the <b>rows</b> of a matrix and you get the whole layer as one matrix × vector product (Topic 4):</p>
    <div class="fbox">${T(R`\begin{pmatrix} z_1 \\ z_2 \end{pmatrix} = \begin{pmatrix} w_1 & w_2 \\ w_3 & w_4 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} + \begin{pmatrix} b_1 \\ b_1 \end{pmatrix} = \begin{pmatrix} w_1 x_1 + w_2 x_2 + b_1 \\ w_3 x_1 + w_4 x_2 + b_1 \end{pmatrix}`)}</div>
    <p>For <b>m examples at once</b> put them as the <b>rows</b> of ${T('X')} (shape m × n<sub>0</sub>). Then every example's net inputs come out as the rows of</p>
    <div class="fbox">${T(R`Z^{(l)} = A^{(l-1)} \, W^{(l)\top} + b^{(l)} \quad (m \times n_{l-1})(n_{l-1} \times n_l) = m \times n_l`)}</div>
    <p>The bias row is added to every row (numpy calls this <b>broadcasting</b>). This is why a GPU can push lakhs of images through a network quickly: it is one big matrix product per layer.</p>
    <div class="remember"><b>Same answer, three ways:</b> a loop over neurons (Topic 32 style), <code>W @ a + b</code> for one example, <code>A @ W.T + b</code> for a batch. Example 2 on the Run tab prints all of them for XOR.</div>`,
    tb: `
    <p>Oru neuron = oru <b>dot product</b> (Topic 3): ${T(R`z_i = w_i \cdot a + b_i`)}. n<sub>l</sub> neurons-oda weight vectors-a oru matrix-oda <b>rows</b>-aa adukkunga; mottha layer-um oru matrix × vector product aagidum (Topic 4):</p>
    <div class="fbox">${T(R`\begin{pmatrix} z_1 \\ z_2 \end{pmatrix} = \begin{pmatrix} w_1 & w_2 \\ w_3 & w_4 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} + \begin{pmatrix} b_1 \\ b_1 \end{pmatrix} = \begin{pmatrix} w_1 x_1 + w_2 x_2 + b_1 \\ w_3 x_1 + w_4 x_2 + b_1 \end{pmatrix}`)}</div>
    <p><b>m examples orey thadava</b>-ku avangala ${T('X')}-oda <b>rows</b>-aa vechunga (shape m × n<sub>0</sub>). Appo ovvoru example-oda net inputs-um indha matrix-oda rows-aa varum:</p>
    <div class="fbox">${T(R`Z^{(l)} = A^{(l-1)} \, W^{(l)\top} + b^{(l)} \quad (m \times n_{l-1})(n_{l-1} \times n_l) = m \times n_l`)}</div>
    <p>Bias row ovvoru row-kkum add aagum (numpy idha <b>broadcasting</b> nu sollum). Adhanaala dhaan GPU lakhs images-a network vazhiya vegama anuppudhu: layer-ku oru periya matrix product.</p>
    <div class="remember"><b>Adhe answer, moonu vazhi:</b> neurons mela loop (Topic 32 style), oru example-ku <code>W @ a + b</code>, batch-ku <code>A @ W.T + b</code>. Run tab-la Example 2 XOR-ku ellathaiyum print pannum.</div>`,
    help: { say: 'Row i of W times the input vector is exactly neuron i\'s weighted sum. A batch is many input vectors stacked as rows, so we multiply by W transposed.',
      steps: [['Row 1 of W(1) · x for the worked network.', R`0.15(0.05) + 0.20(0.10) = 0.0075 + 0.02 = 0.0275`], ['Add the bias.', R`z_1 = 0.0275 + 0.35 = 0.3775`], ['Row 2.', R`0.25(0.05) + 0.30(0.10) + 0.35 = 0.0125 + 0.03 + 0.35 = 0.3925`], ['Batch of 4 XOR inputs through W(1) of shape 2 × 2.', R`(4 \times 2)(2 \times 2) = 4 \times 2`]],
      answer: 'z(1) = (0.3775, 0.3925); a batch of 4 gives a 4 × 2 matrix of net inputs.',
      tg: { say: 'W-oda row i × input vector = sariyaa neuron i-oda weighted sum. Batch = niraiya input vectors rows-aa adukkinadhu, so W transpose-aal multiply pannrom.',
        steps: ['Worked network-ku W(1)-oda row 1 · x.', 'Bias add pannunga.', 'Row 2.', '4 XOR inputs batch, 2 × 2 W(1) vazhiya.'],
        answer: 'z(1) = (0.3775, 0.3925); 4 batch-ku 4 × 2 net inputs matrix.' } },
    check: { q: 'X has shape (32, 4) and the hidden layer has 10 neurons. What is the shape of Z⁽¹⁾ = X W⁽¹⁾ᵀ + b⁽¹⁾?', opts: ['(32, 10)', '(10, 32)', '(32, 4)'], ans: 0,
      why: 'W(1) is 10 × 4, so W(1)ᵀ is 4 × 10. (32 × 4)(4 × 10) = 32 × 10: one row of 10 net inputs per example.', hint: 'Rows stay = examples; columns become = neurons.',
      tg: { q: 'X shape (32, 4), hidden layer-la 10 neurons. Z⁽¹⁾ = X W⁽¹⁾ᵀ + b⁽¹⁾ shape enna?', why: 'W(1) 10 × 4, so W(1)ᵀ 4 × 10. (32 × 4)(4 × 10) = 32 × 10: example-ku 10 net inputs irukura oru row.', hint: 'Rows = examples-aave irukkum; columns = neurons aagum.' } } },

  { k: 'Worked network', t: 'The 2-2-2 network we will compute by hand', b: `
    <p>This small network (made famous by Matt Mazur's step-by-step tutorial) is the standard exam example. We do its <b>forward pass</b> now; Topic 43 uses the <b>same numbers</b> for backpropagation, so keep this page.</p>
    ${mzPic()}
    ${MZ_TABLE(true)}
    <p>Two inputs, two hidden neurons h1, h2, two output neurons o1, o2, sigmoid everywhere. Edge labels show which weight sits where: <b>w1</b> goes x1 → h1, <b>w2</b> goes x2 → h1, <b>w3</b> goes x1 → h2, <b>w4</b> goes x2 → h2; <b>w5, w6</b> go into o1, <b>w7, w8</b> into o2.</p>
    <div class="remember">The target is t = (0.01, 0.99): we want o1 almost 0 and o2 almost 1. Before training the network will be far from this; measuring <i>how far</i> is the job of the error E (Topic 41).</div>`,
    tb: `
    <p>Indha chinna network (Matt Mazur-oda step-by-step tutorial-aal famous aanadhu) standard exam example. Ippo adhoda <b>forward pass</b> pannrom; Topic 43 backpropagation-ku <b>adhe numbers</b>-a use pannum, so indha page-a vechukkonga.</p>
    ${mzPic()}
    ${MZ_TABLE(false)}
    <p>Rendu inputs, rendu hidden neurons h1, h2, rendu output neurons o1, o2, ella idathulayum sigmoid. Edge labels endha weight enga irukku nu kaattum: <b>w1</b> x1 → h1, <b>w2</b> x2 → h1, <b>w3</b> x1 → h2, <b>w4</b> x2 → h2; <b>w5, w6</b> o1-ku, <b>w7, w8</b> o2-ku.</p>
    <div class="remember">Target t = (0.01, 0.99): o1 kittatthatta 0, o2 kittatthatta 1 aaganum. Training-ku munnaadi network idhula irundhu romba dhooram irukkum; <i>evlo dhooram</i> nu measure pannradhu error E-oda vela (Topic 41).</div>`,
    help: { say: 'Write the weights as matrices with one row per receiving neuron. Then the forward pass is two matrix products and two sigmoids.',
      symbols: [[T('x'), L2s('input vector', 'input vector'), '(0.05, 0.10)'], [T(R`W^{(1)}`), L2s('hidden weights (row 1 → h1, row 2 → h2)', 'hidden weights (row 1 → h1, row 2 → h2)'), '[[0.15, 0.20], [0.25, 0.30]]'], [T(R`W^{(2)}`), L2s('output weights (row 1 → o1, row 2 → o2)', 'output weights (row 1 → o1, row 2 → o2)'), '[[0.40, 0.45], [0.50, 0.55]]'], [T('t'), L2s('target outputs', 'target outputs'), '(0.01, 0.99)']],
      steps: [['Hidden layer in matrix form.', R`z^{(1)} = \begin{pmatrix} 0.15 & 0.20 \\ 0.25 & 0.30 \end{pmatrix} \begin{pmatrix} 0.05 \\ 0.10 \end{pmatrix} + \begin{pmatrix} 0.35 \\ 0.35 \end{pmatrix}`], ['Output layer in matrix form.', R`z^{(2)} = \begin{pmatrix} 0.40 & 0.45 \\ 0.50 & 0.55 \end{pmatrix} a^{(1)} + \begin{pmatrix} 0.60 \\ 0.60 \end{pmatrix}`], ['Count the parameters.', R`(2 \cdot 2 + 2) + (2 \cdot 2 + 2) = 12 \ (\text{8 weights} + \text{4 bias entries})`]],
      answer: 'The network is fully described by W(1), b(1), W(2), b(2): 12 numbers.',
      tg: { say: 'Weights-a receiving neuron-ku oru row-aa matrices-aa ezhudhunga. Appo forward pass = rendu matrix products, rendu sigmoids.',
        steps: ['Hidden layer matrix form-la.', 'Output layer matrix form-la.', 'Parameters-a ennunga.'],
        answer: 'W(1), b(1), W(2), b(2) network-a muzhusaa describe pannum: 12 numbers.' } } },

  { k: 'Forward pass 1', t: 'Hidden layer by hand: z_h1, a_h1, z_h2, a_h2', b: `
    <p>Each hidden neuron does two steps: <b>net input</b> (weighted sum + bias), then <b>squash</b> with the sigmoid.</p>
    <table class="t"><tr><th>neuron</th><th>net input z</th><th>activation a = σ(z)</th></tr>
      <tr><td>h1</td><td>${T(R`0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`)}</td><td>${T(R`\frac{1}{1 + e^{-0.3775}} = \frac{1}{1.685573} = 0.593270`)}</td></tr>
      <tr><td>h2</td><td>${T(R`0.25(0.05) + 0.30(0.10) + 0.35 = 0.3925`)}</td><td>${T(R`\frac{1}{1 + e^{-0.3925}} = \frac{1}{1.675366} = 0.596884`)}</td></tr></table>
    <div class="remember"><b>Calculator tip:</b> work out ${T(R`e^{-z}`)} first (${T(R`e^{-0.3775} = 0.685573`)}), add 1, then take 1 ÷. Keep 6 decimals: the next layer multiplies these numbers again, and early rounding changes the 4th decimal of E.</div>
    <p>So the hidden layer turns the input (0.05, 0.10) into the new vector <b>a<sup>(1)</sup> = (0.593270, 0.596884)</b>. The output layer never sees x; it only sees these two numbers.</p>`,
    tb: `
    <p>Ovvoru hidden neuron-um rendu steps pannum: <b>net input</b> (weighted sum + bias), appuram sigmoid-aal <b>squash</b>.</p>
    <table class="t"><tr><th>neuron</th><th>net input z</th><th>activation a = σ(z)</th></tr>
      <tr><td>h1</td><td>${T(R`0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`)}</td><td>${T(R`\frac{1}{1 + e^{-0.3775}} = \frac{1}{1.685573} = 0.593270`)}</td></tr>
      <tr><td>h2</td><td>${T(R`0.25(0.05) + 0.30(0.10) + 0.35 = 0.3925`)}</td><td>${T(R`\frac{1}{1 + e^{-0.3925}} = \frac{1}{1.675366} = 0.596884`)}</td></tr></table>
    <div class="remember"><b>Calculator tip:</b> modhalla ${T(R`e^{-z}`)} kandupidinga (${T(R`e^{-0.3775} = 0.685573`)}), 1 add pannunga, appuram 1 ÷. 6 decimals vechukkonga: adutha layer indha numbers-a thirumba multiply pannum; seekiram round panna E-oda 4th decimal maarum.</div>
    <p>So hidden layer input (0.05, 0.10)-a pudhu vector <b>a<sup>(1)</sup> = (0.593270, 0.596884)</b>-aa maathudhu. Output layer x-a paakkave paakkaadhu; indha rendu numbers-a mattum dhaan paakkum.</p>`,
    derive: { title: 'Hidden layer, step by step', steps: [
      ['h1 net input: w1·x1 + w2·x2 + b1.', R`z_{h1} = 0.0075 + 0.0200 + 0.35 = 0.3775`],
      ['h1 output.', R`a_{h1} = \sigma(0.3775) = \frac{1}{1 + 0.685573} = 0.593270`],
      ['h2 net input: w3·x1 + w4·x2 + b1.', R`z_{h2} = 0.0125 + 0.0300 + 0.35 = 0.3925`],
      ['h2 output.', R`a_{h2} = \sigma(0.3925) = \frac{1}{1 + 0.675366} = 0.596884`]],
      tg: { title: 'Hidden layer, step by step', steps: ['h1 net input: w1·x1 + w2·x2 + b1.', 'h1 output.', 'h2 net input: w3·x1 + w4·x2 + b1.', 'h2 output.'] } },
    help: { say: 'Multiply each input by the weight on its edge, add the bias, then apply the sigmoid. Do h1 and h2 separately; they share the inputs and the bias, not the weights.',
      formula: [[R`z_{h1} = w_1 x_1 + w_2 x_2 + b_1,\quad a_{h1} = \frac{1}{1 + e^{-z_{h1}}}`, L2s('one hidden neuron', 'oru hidden neuron')]],
      steps: [['Products for h1.', R`0.15 \times 0.05 = 0.0075,\ 0.20 \times 0.10 = 0.02`], ['Net input of h1.', R`0.0075 + 0.02 + 0.35 = 0.3775`], ['Sigmoid of h1.', R`e^{-0.3775} = 0.685573 \Rightarrow a_{h1} = 0.593270`], ['Net input of h2.', R`0.0125 + 0.03 + 0.35 = 0.3925`], ['Sigmoid of h2.', R`e^{-0.3925} = 0.675366 \Rightarrow a_{h2} = 0.596884`]],
      answer: 'a(1) = (0.593270, 0.596884).',
      tg: { say: 'Ovvoru input-ayum adhoda edge weight-aal multiply panni, bias add panni, sigmoid podunga. h1, h2-a thani thaniyaa pannunga; inputs, bias share aagum, weights illa.',
        steps: ['h1-ku products.', 'h1 net input.', 'h1 sigmoid.', 'h2 net input.', 'h2 sigmoid.'],
        answer: 'a(1) = (0.593270, 0.596884).' } },
    check: { q: 'With the same weights, what would z_h1 be for the input x = (1, 0)?', opts: ['0.50', '0.55', '0.15'], ans: 0,
      why: 'z_h1 = 0.15 × 1 + 0.20 × 0 + 0.35 = 0.50. Do not forget the bias.', hint: 'w1·x1 + w2·x2 + b1.',
      tg: { q: 'Adhe weights-oda, x = (1, 0) input-ku z_h1 enna?', why: 'z_h1 = 0.15 × 1 + 0.20 × 0 + 0.35 = 0.50. Bias-a marakkaadheenga.', hint: 'w1·x1 + w2·x2 + b1.' } } },

  { k: 'Forward pass 2', t: 'Output layer and the error: the full forward pass', b: `
    <p>${L2s('The output neurons repeat the same two steps, but their inputs are the hidden outputs a<sub>h1</sub> = 0.593270 and a<sub>h2</sub> = 0.596884. Then we compare the outputs with the targets using the squared error (more error measures in Topic 41).', 'Output neurons adhe rendu steps-a thirumba pannum, aana avanga inputs hidden outputs a<sub>h1</sub> = 0.593270, a<sub>h2</sub> = 0.596884. Appuram outputs-a targets-oda squared error vechu compare pannrom (innum error measures Topic 41-la).')}</p>
    <table class="t"><tr><th>${L2s('quantity', 'quantity')}</th><th>${L2s('working', 'working')}</th><th>${L2s('value', 'value')}</th></tr>
      <tr><td>z<sub>o1</sub></td><td>${T(R`0.40(0.593270) + 0.45(0.596884) + 0.60`)}</td><td><b>1.105906</b></td></tr>
      <tr><td>a<sub>o1</sub></td><td>${T(R`1/(1 + e^{-1.105906}) = 1/1.330911`)}</td><td><b>0.751365</b></td></tr>
      <tr><td>z<sub>o2</sub></td><td>${T(R`0.50(0.593270) + 0.55(0.596884) + 0.60`)}</td><td><b>1.224921</b></td></tr>
      <tr><td>a<sub>o2</sub></td><td>${T(R`1/(1 + e^{-1.224921}) = 1/1.293781`)}</td><td><b>0.772928</b></td></tr>
      <tr><td>E<sub>o1</sub></td><td>${T(R`\tfrac12(0.01 - 0.751365)^2`)}</td><td>0.274811</td></tr>
      <tr><td>E<sub>o2</sub></td><td>${T(R`\tfrac12(0.99 - 0.772928)^2`)}</td><td>0.023560</td></tr>
      <tr><td><b>E<sub>total</sub></b></td><td>0.274811 + 0.023560</td><td><b>0.298371</b></td></tr></table>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: the animation lights each neuron as its value is computed, with the working on the left and every number on the right.', '<b>Play</b> press pannunga: ovvoru neuron-um value kandupidikkum bodhu light aagum; working left-la, ovvoru number-um right-la.')}</p>
    <div class="anim" data-anim="forward"></div>
    <div class="remember">${L2s('The network says (0.751, 0.773) but we wanted (0.01, 0.99). o1 is badly wrong (error 0.2748), o2 is closer (0.0236). Training will change the 8 weights and the biases to push E down; that is backpropagation (Topics 42–43).', 'Network (0.751, 0.773) solludhu, aana namakku (0.01, 0.99) venum. o1 romba thappu (error 0.2748), o2 konjam pakkam (0.0236). E-a korakka training 8 weights, biases-a maathum; adhu dhaan backpropagation (Topics 42–43).')}</div>`,
    help: { say: 'The output layer is just another layer whose input vector is a(1). The error compares each output with its target, squares the gap and halves it.',
      formula: [[R`E_{\text{total}} = \sum_k \tfrac12 (t_k - a_{ok})^2`, L2s('squared error over the output neurons', 'output neurons mela squared error')]],
      steps: [['o1 net input.', R`0.237308 + 0.268598 + 0.60 = 1.105906`], ['o1 output.', R`e^{-1.105906} = 0.330911 \Rightarrow a_{o1} = 0.751365`], ['o2 net input.', R`0.296635 + 0.328286 + 0.60 = 1.224921`], ['o2 output.', R`e^{-1.224921} = 0.293781 \Rightarrow a_{o2} = 0.772928`], ['Errors.', R`\tfrac12(0.741365)^2 = 0.274811,\ \tfrac12(0.217072)^2 = 0.023560`], ['Total.', R`E = 0.298371`]],
      answer: 'Output (0.751365, 0.772928), E_total = 0.298371.',
      tg: { say: 'Output layer innoru layer dhaan; adhoda input vector a(1). Error ovvoru output-ayum target-oda compare panni, gap-a square panni, paadhi pannum.',
        steps: ['o1 net input.', 'o1 output.', 'o2 net input.', 'o2 output.', 'Errors.', 'Mottham.'],
        answer: 'Output (0.751365, 0.772928), E_total = 0.298371.' } },
    check: { q: 'Why is a_o1 = 0.751 bigger than 0.5 even though every input is small?', opts: [['Its net input 1.106 is positive, and σ(z) > 0.5 for every z > 0', 'Adhoda net input 1.106 positive; z > 0-ku eppovum σ(z) > 0.5'], ['The sigmoid always gives about 0.75', 'Sigmoid eppovum kittatthatta 0.75 kudukkum'], ['Because the target t1 is 0.01', 'Target t1 = 0.01 nu']], ans: 0,
      why: 'All weights and biases are positive, so z_o1 = 1.106 > 0 and σ(1.106) = 0.751. The target plays no part in the forward pass.', hint: 'σ(0) = 0.5. Is z_o1 above or below 0?',
      tg: { q: 'Ella inputs-um chinnadhaa irundhaalum a_o1 = 0.751 yen 0.5-a vida periyadhu?', why: 'Ella weights, biases-um positive, so z_o1 = 1.106 > 0, σ(1.106) = 0.751. Forward pass-la target-ku edhuvum velai illa.', hint: 'σ(0) = 0.5. z_o1 0-ku mela-aa keezha-aa?' } } },

  { k: 'New word', t: 'Hidden units create new features: XOR with two hidden units', b: `
    ${wordBox('Hidden feature (learned representation)', 'Each hidden unit answers one yes/no question about the input (which side of its line the point is). The answers form a new description of the input, in which the hard problem becomes easy.', `${T(R`h_1 = \text{step}(x_1 + x_2 - 0.5)`)} (OR), ${T(R`h_2 = \text{step}(x_1 + x_2 - 1.5)`)} (AND), ${T(R`y = \text{step}(h_1 - h_2 - 0.5)`)}.`, 'A hidden layer maps the data into a new space where the classes are (more) linearly separable. Deep networks stack many such maps; training finds the lines by itself.', { plain: 'Ovvoru hidden unit-um input pathi oru yes/no question-ku answer pannum (point adhoda line-oda endha pakkam). Andha answers input-ku oru pudhu description; adhula kashtamaana problem easy aagidum.', ml: 'Hidden layer data-va oru pudhu space-ku maathum; anga classes (innum) linearly separable. Deep networks idha maadhiri niraiya maps-a adukkum; lines-a training thaane kandupidikkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. <b>Top:</b> the four XOR points with the lines of the hidden units, then the same points in the new (h1, h2) space. <b>Left:</b> the working. <b>Right:</b> what each hidden unit says for each point.', '<b>Play</b> press pannunga. <b>Mela:</b> naalu XOR points, hidden units-oda lines; appuram adhe points pudhu (h1, h2) space-la. <b>Left:</b> working. <b>Right:</b> ovvoru point-ukkum ovvoru hidden unit enna sollum.')}</p>
    <div class="anim" data-anim="xorlines"></div>
    <table class="t mini"><tr><th>x1</th><th>x2</th><th>h1 (OR)</th><th>h2 (AND)</th><th>y = h1 AND NOT h2</th><th>XOR</th></tr><tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr></table>
    <div class="remember">${L2s('In the (h1, h2) space the points (0,1) and (1,0) <b>land on the same spot</b> (1, 0). Now one line, h1 − h2 = 0.5, separates the classes. The hidden layer did not solve XOR; it <b>re-described</b> the points so that the output neuron could.', '(h1, h2) space-la (0,1), (1,0) points <b>orey idathula</b> (1, 0) vizhudhu. Ippo oru line, h1 − h2 = 0.5, classes-a pirikkum. Hidden layer XOR-a solve pannala; output neuron solve panna mudiyura maadhiri points-a <b>pudhusaa describe</b> pannuchu.')}</div>`,
    help: { say: 'Two lines cut the square into three strips. The middle strip holds exactly the two XOR-true points. The output neuron says yes only in the middle strip: inside line 1 but not past line 2.',
      steps: [['h1 line: x1 + x2 = 0.5. Only (0,0) is below it.', R`h_1 = 0,1,1,1`], ['h2 line: x1 + x2 = 1.5. Only (1,1) is above it.', R`h_2 = 0,0,0,1`], ['New coordinates (h1, h2) of the four points.', R`(0,0),\ (1,0),\ (1,0),\ (1,1)`], ['Output for (1, 0): h1 − h2 − 0.5.', R`1 - 0 - 0.5 = 0.5 > 0 \Rightarrow y = 1`], ['Output for (1, 1).', R`1 - 1 - 0.5 = -0.5 < 0 \Rightarrow y = 0`]],
      answer: 'With 2 hidden units (OR and AND) the output y = h1 AND NOT h2 equals XOR on all four inputs.',
      tg: { say: 'Rendu lines square-a moonu strips-aa vettum. Nadu strip-la sariyaa rendu XOR-true points. Output neuron nadu strip-la mattum yes sollum: line 1-ku ulla, aana line 2-a thaandaama.',
        steps: ['h1 line: x1 + x2 = 0.5. (0,0) mattum adhukku keezha.', 'h2 line: x1 + x2 = 1.5. (1,1) mattum adhukku mela.', 'Naalu points-oda pudhu coordinates (h1, h2).', '(1, 0)-ku output: h1 − h2 − 0.5.', '(1, 1)-ku output.'],
        answer: '2 hidden units (OR, AND)-oda output y = h1 AND NOT h2 naalu inputs-layum XOR-ku equal.' } },
    check: { q: 'In the hidden space (h1, h2), where does the input (0, 1) go?', opts: ['(1, 0)', '(0, 1)', '(1, 1)'], ans: 0,
      why: 'x1 + x2 = 1: above 0.5 so h1 = 1, below 1.5 so h2 = 0. The point lands at (1, 0), together with (1, 0) itself.', hint: 'Compute x1 + x2 and compare with 0.5 and 1.5.',
      tg: { q: 'Hidden space (h1, h2)-la input (0, 1) enga pogum?', why: 'x1 + x2 = 1: 0.5-ku mela so h1 = 1, 1.5-ku keezha so h2 = 0. Point (1, 0)-la vizhum, (1, 0) input-um anga dhaan.', hint: 'x1 + x2 kandupidichu 0.5, 1.5-oda compare pannunga.' } } },

  { k: 'Big idea', t: 'The universal approximation idea', b: `
    <p><b>Universal approximation theorem</b> (Cybenko 1989 for sigmoids, Hornik 1991 in general): a feed-forward network with <b>one hidden layer</b> of non-linear units and a linear output can approximate <b>any continuous function</b> on a bounded region as closely as we like, <b>if it has enough hidden units</b>.</p>
    <p><b>Why it is believable:</b> one steep sigmoid is a soft "step". Two steps make a <b>bump</b>:</p>
    <div class="fbox">${T(R`\text{bump}(x) = \sigma\big(10(x - 0.3)\big) - \sigma\big(10(x - 0.7)\big)`)}</div>
    <table class="t mini"><tr><th>x</th><td>0</td><td>0.1</td><td>0.3</td><td>0.5</td><td>0.7</td><td>0.9</td><td>1</td></tr><tr><th>bump</th><td>0.0465</td><td>0.1167</td><td>0.4820</td><td><b>0.7616</b></td><td>0.4820</td><td>0.1167</td><td>0.0465</td></tr></table>
    <p>That bump is made by <b>2 hidden units</b> and an output that subtracts them. Put many narrow bumps side by side with different heights and you can trace any curve, like a bar chart drawn under it. In 2-D, bumps become "towers".</p>
    <div class="remember"><b>What the theorem does NOT say:</b> (1) how many hidden units are needed (it can be huge), (2) how to find the weights (training may fail or be slow), (3) that the network will work well on new data (Topic 45). It says one hidden layer is <b>enough in principle</b>, not that it is the best design.</div>`,
    tb: `
    <p><b>Universal approximation theorem</b> (sigmoids-ku Cybenko 1989, podhuvaa Hornik 1991): non-linear units irukura <b>oru hidden layer</b> + linear output irukura feed-forward network, bounded region-la <b>endha continuous function</b>-ayum naama virumbura alavukku nerunga approximate pannum, <b>podhumaana hidden units irundhaa</b>.</p>
    <p><b>Yen nambalaam:</b> oru steep sigmoid oru soft "step". Rendu steps oru <b>bump</b> pannum:</p>
    <div class="fbox">${T(R`\text{bump}(x) = \sigma\big(10(x - 0.3)\big) - \sigma\big(10(x - 0.7)\big)`)}</div>
    <table class="t mini"><tr><th>x</th><td>0</td><td>0.1</td><td>0.3</td><td>0.5</td><td>0.7</td><td>0.9</td><td>1</td></tr><tr><th>bump</th><td>0.0465</td><td>0.1167</td><td>0.4820</td><td><b>0.7616</b></td><td>0.4820</td><td>0.1167</td><td>0.0465</td></tr></table>
    <p>Andha bump <b>2 hidden units</b>, avangala subtract pannura output-aal varudhu. Vera vera height-oda niraiya narrow bumps-a pakkathu pakkathu vechaa endha curve-ayum trace pannalaam, curve-ku keezha bar chart varanja maadhiri. 2-D-la bumps "towers" aagum.</p>
    <div class="remember"><b>Theorem SOLLAADHADHU:</b> (1) evlo hidden units venum (romba adhigamaa irukkalaam), (2) weights-a epdi kandupidikkuradhu (training fail aagalaam, slow-aa irukkalaam), (3) pudhu data-la nalla work aagum nu (Topic 45). Oru hidden layer <b>principle-la podhum</b> nu mattum sollum, adhu dhaan best design nu illa.</div>`,
    help: { say: 'Subtracting two shifted steep sigmoids gives a bump that is high between the two shifts and low outside. Many bumps added together approximate any continuous curve.',
      formula: [[R`F(x) = \sum_{k=1}^{N} v_k\, \sigma(w_k x + b_k) + c`, L2s('one hidden layer with N units and a linear output', 'N units irukura oru hidden layer + linear output')]],
      steps: [['First unit at x = 0.5.', R`\sigma(10(0.5 - 0.3)) = \sigma(2) = 0.880797`], ['Second unit at x = 0.5.', R`\sigma(10(0.5 - 0.7)) = \sigma(-2) = 0.119203`], ['Output = first − second.', R`0.880797 - 0.119203 = 0.761594`], ['At x = 0 both units are almost off.', R`\sigma(-3) - \sigma(-7) = 0.047426 - 0.000911 = 0.046515`]],
      answer: 'bump(0.5) = 0.7616 and bump(0) = 0.0465: high in the middle, low outside.',
      tg: { say: 'Rendu shift aana steep sigmoids-a subtract panna, rendu shifts naduvula uyaramaa, veliya thaazhvaa irukura bump varum. Niraiya bumps add panna endha continuous curve-ayum approximate pannalaam.',
        steps: ['x = 0.5-la first unit.', 'x = 0.5-la second unit.', 'Output = first − second.', 'x = 0-la rendu units-um kittatthatta off.'],
        answer: 'bump(0.5) = 0.7616, bump(0) = 0.0465: naduvula uyaram, veliya thaazhvu.' } },
    check: { q: 'The universal approximation theorem guarantees that…', opts: [['a wide enough one-hidden-layer network can represent the function closely', 'podhumaana agalamaana oru-hidden-layer network function-a nerunga represent pannum'], ['gradient descent will always find the right weights', 'gradient descent eppovum sariyaana weights-a kandupidikkum'], ['two hidden units are enough for any function', 'endha function-ukkum rendu hidden units podhum']], ans: 0,
      why: 'It is an existence result about representation. It says nothing about training or about how many units are needed.', hint: 'Does the theorem talk about learning, or only about what can be represented?',
      tg: { q: 'Universal approximation theorem enna guarantee pannudhu?', why: 'Idhu representation pathi oru existence result. Training pathiyo, evlo units venum nu-o edhuvum sollaadhu.', hint: 'Theorem learning pathi pesudhaa, illa represent panna mudiyuradha pathi mattumaa?' } } },

  { k: 'Depth', t: 'Representational power vs number of layers', b: `
    <table class="t"><tr><th>hidden layers</th><th>decision regions (step units)</th><th>example</th></tr>
      <tr><td>0 (single layer, Topics 35–38)</td><td>one half-plane: a straight line</td><td>AND, OR; not XOR</td></tr>
      <tr><td>1</td><td>intersections of half-planes: any <b>convex</b> region; with smooth units and enough of them, any continuous function</td><td>XOR, the admission triangle</td></tr>
      <tr><td>2</td><td>unions of convex regions: <b>any</b> region, even with holes</td><td>two separate islands, a ring</td></tr>
      <tr><td>many (deep)</td><td>the same functions, often with <b>far fewer units</b></td><td>images, speech, text</td></tr></table>
    <p><b>Why go deep if one layer is enough?</b> Some functions need exponentially many units in one layer but few when layers are stacked. Example (Telgarsky 2016): the "tent" ${T(R`g(x) = 2\,\text{ReLU}(x) - 4\,\text{ReLU}(x - 0.5)`)} uses 2 units; composing it k times (k layers of 2 units) gives a zig-zag with ${T('2^k')} straight pieces. A single hidden layer of m ReLU units makes at most m + 1 pieces, so it needs at least ${T(R`2^k - 1`)} units: for k = 10, 2 hidden units per layer × 10 layers = 20 units vs at least 1023.</p>
    <div class="fbox">${T(R`\#\text{parameters} = \sum_{l=1}^{L} n_l\,(n_{l-1} + 1)`)} &nbsp; e.g. 2-3-1: 13 · 2-8-1: 33 · 784-128-64-10 (digit images): 1,09,386</div>
    <div class="remember"><b>Trade-off:</b> more layers and units = more power but more parameters, more data needed and more risk of overfitting (Topic 45). Choosing the layer sizes is the topic of MLP architecture (Topic 40).</div>`,
    tb: `
    <table class="t"><tr><th>hidden layers</th><th>decision regions (step units)</th><th>example</th></tr>
      <tr><td>0 (single layer, Topics 35–38)</td><td>oru half-plane: oru straight line</td><td>AND, OR; XOR illa</td></tr>
      <tr><td>1</td><td>half-planes-oda intersection: endha <b>convex</b> region-um; smooth units podhumaana alavu irundhaa endha continuous function-um</td><td>XOR, admission triangle</td></tr>
      <tr><td>2</td><td>convex regions-oda union: <b>endha</b> region-um, ottai irundhaalum</td><td>rendu thani theevu, oru ring</td></tr>
      <tr><td>niraiya (deep)</td><td>adhe functions, perumbaalum <b>romba kammi units</b>-oda</td><td>images, speech, text</td></tr></table>
    <p><b>Oru layer podhum na yen deep?</b> Sila functions-ku oru layer-la exponential-aa niraiya units venum, layers adukkina kammi podhum. Example (Telgarsky 2016): "tent" ${T(R`g(x) = 2\,\text{ReLU}(x) - 4\,\text{ReLU}(x - 0.5)`)} 2 units use pannum; adha k thadava compose panna (2 units-oda k layers) ${T('2^k')} straight pieces irukura zig-zag varum. m ReLU units irukura oru hidden layer maximum m + 1 pieces dhaan pannum, so kammiyaa ${T(R`2^k - 1`)} units venum: k = 10-ku layer-ku 2 units × 10 layers = 20 units vs kammiyaa 1023.</p>
    <div class="fbox">${T(R`\#\text{parameters} = \sum_{l=1}^{L} n_l\,(n_{l-1} + 1)`)} &nbsp; e.g. 2-3-1: 13 · 2-8-1: 33 · 784-128-64-10 (digit images): 1,09,386</div>
    <div class="remember"><b>Trade-off:</b> adhiga layers, units = adhiga power, aana adhiga parameters, adhiga data venum, overfitting risk adhigam (Topic 45). Layer sizes choose pannradhu MLP architecture topic (Topic 40).</div>`,
    help: { say: 'Each extra layer lets the network combine the regions of the layer before: lines → convex regions → any regions. The price is more parameters.',
      formula: [[R`\#\theta = \sum_{l=1}^{L} n_l (n_{l-1} + 1)`, L2s('weights plus biases of every layer', 'ovvoru layer-oda weights + biases')]],
      steps: [['2-8-1.', R`8(2 + 1) + 1(8 + 1) = 24 + 9 = 33`], ['2-4-4-1.', R`4(3) + 4(5) + 1(5) = 12 + 20 + 5 = 37`], ['784-128-64-10, layer 1.', R`128 \times 785 = 100\,480`], ['Layers 2 and 3.', R`64 \times 129 = 8256,\quad 10 \times 65 = 650`], ['Total.', R`100\,480 + 8256 + 650 = 109\,386`]],
      answer: '2-8-1: 33 parameters; 784-128-64-10: 1,09,386 parameters.',
      tg: { say: 'Ovvoru extra layer-um munnaadi layer-oda regions-a serkka vidum: lines → convex regions → endha region-um. Vilai: adhiga parameters.',
        steps: ['2-8-1.', '2-4-4-1.', '784-128-64-10, layer 1.', 'Layers 2, 3.', 'Mottham.'],
        answer: '2-8-1: 33 parameters; 784-128-64-10: 1,09,386 parameters.' } },
    check: { q: 'How many parameters (weights + biases) does a 3-4-2 network have?', opts: ['26', '20', '24'], ans: 0,
      why: '4 × (3 + 1) = 16 for the hidden layer and 2 × (4 + 1) = 10 for the output layer: 26.', hint: 'Each neuron has one weight per input plus one bias.',
      tg: { q: '3-4-2 network-ku evlo parameters (weights + biases)?', why: 'Hidden layer-ku 4 × (3 + 1) = 16, output-ku 2 × (4 + 1) = 10: 26.', hint: 'Ovvoru neuron-ukkum input-ku oru weight + oru bias.' } } },

  { k: 'Careful', t: 'Common mistakes with multi-layer networks', b: `
    <ul class="pts">
      <li><b>Linear activations everywhere.</b> Without a non-linear f the layers collapse into one: ${T(R`W^{(2)}(W^{(1)} x + b^{(1)}) + b^{(2)} = (W^{(2)} W^{(1)}) x + (W^{(2)} b^{(1)} + b^{(2)})`)}: still a single straight line. E.g. ${T(R`W^{(1)} = \begin{pmatrix}1&2\\0&1\end{pmatrix}, W^{(2)} = (1\ \ {-1})`)} give ${T(R`W^{(2)}W^{(1)} = (1\ \ 1)`)}. The non-linearity is what makes depth useful.</li>
      <li><b>W written the wrong way round.</b> W<sup>(l)</sup> is n<sub>l</sub> × n<sub>l−1</sub> (to × from). Writing it n<sub>l−1</sub> × n<sub>l</sub> breaks the size check, or silently gives wrong numbers when the layer is square.</li>
      <li><b>Forgetting the bias</b>, or adding b<sub>1</sub> to the output layer. In the worked example the hidden layer uses 0.35 and the output layer 0.60.</li>
      <li><b>Using the input instead of the hidden output.</b> The output neurons get a<sub>h1</sub>, a<sub>h2</sub>, never x<sub>1</sub>, x<sub>2</sub>.</li>
      <li><b>Activation on the input layer.</b> Layer 0 just passes x on; there is no σ(x).</li>
      <li><b>Counting layers.</b> "2-3-1" has 3 layers of neurons but <b>2 layers of weights</b>; most books call it a two-layer network. Say which convention you use in the exam.</li>
      <li><b>Rounding too early.</b> Rounding a<sub>h1</sub> to 0.59 gives z<sub>o1</sub> = 1.1046 instead of 1.1059. Keep 6 decimals in the middle, round only the final answer.</li>
    </ul>`,
    tb: `
    <ul class="pts">
      <li><b>Ella idathulayum linear activation.</b> Non-linear f illaama layers ellam onnaa collapse aagum: ${T(R`W^{(2)}(W^{(1)} x + b^{(1)}) + b^{(2)} = (W^{(2)} W^{(1)}) x + (W^{(2)} b^{(1)} + b^{(2)})`)}: innum oru straight line dhaan. E.g. ${T(R`W^{(1)} = \begin{pmatrix}1&2\\0&1\end{pmatrix}, W^{(2)} = (1\ \ {-1})`)} ${T(R`W^{(2)}W^{(1)} = (1\ \ 1)`)} kudukkum. Depth-a useful aakkuradhu non-linearity dhaan.</li>
      <li><b>W thalaikeezha.</b> W<sup>(l)</sup> n<sub>l</sub> × n<sub>l−1</sub> (to × from). n<sub>l−1</sub> × n<sub>l</sub>-nu ezhudhinaa size check udaiyum, illa layer square-na sathama illaama thappu numbers varum.</li>
      <li><b>Bias-a marakkuradhu</b>, illa output layer-ku b<sub>1</sub> add pannuradhu. Worked example-la hidden layer 0.35, output layer 0.60.</li>
      <li><b>Hidden output-ku badhila input use pannuradhu.</b> Output neurons a<sub>h1</sub>, a<sub>h2</sub> vaangum, x<sub>1</sub>, x<sub>2</sub> eppovum illa.</li>
      <li><b>Input layer-ku activation.</b> Layer 0 x-a appadiye anuppum; σ(x) illa.</li>
      <li><b>Layers ennuradhu.</b> "2-3-1"-la 3 neuron layers, aana <b>2 weight layers</b>; perumbaalum books adha two-layer network nu sollum. Exam-la endha convention nu sollunga.</li>
      <li><b>Seekiram round pannuradhu.</b> a<sub>h1</sub>-a 0.59-nu round panna z<sub>o1</sub> = 1.1059-ku badhila 1.1046 varum. Naduvula 6 decimals vechukkonga, final answer mattum round pannunga.</li>
    </ul>`,
    help: { say: 'Most marks are lost by using the wrong inputs for a layer, dropping a bias, or rounding too soon. The linear-collapse fact is a favourite 2-mark question.',
      steps: [['Two linear layers multiply out to one.', R`W^{(2)}W^{(1)} = (1\ \ {-1})\begin{pmatrix}1&2\\0&1\end{pmatrix} = (1\ \ 1)`], ['The combined bias.', R`b = W^{(2)} b^{(1)} + b^{(2)}`], ['Early rounding in z_o1.', R`0.40(0.59) + 0.45(0.5969) + 0.60 = 1.1046 \ne 1.1059`]],
      answer: 'Without a non-linear activation a deep network is still one linear map; keep full precision until the end.',
      tg: { say: 'Layer-ku thappaana inputs use pannuradhu, bias vidradhu, seekiram round pannuradhu: idhula dhaan perumbaalum marks pogum. Linear-collapse fact oru favourite 2-mark question.',
        steps: ['Rendu linear layers multiply aagi onnaa aagum.', 'Serndha bias.', 'z_o1-la seekiram round.'],
        answer: 'Non-linear activation illaama deep network-um oru linear map dhaan; kadaisi varaikkum full precision vechukkonga.' } },
    check: { q: 'A 5-layer network uses f(z) = z (no activation) in every layer. What can it represent?', opts: [['Only linear functions, like a single layer', 'Linear functions mattum, single layer maadhiri'], ['Any continuous function', 'Endha continuous function-um'], ['XOR but not circles', 'XOR, aana circles illa']], ans: 0,
      why: 'A product of matrices is a matrix, so the 5 layers collapse into one linear layer: ŷ = W x + b.', hint: 'What is W5 W4 W3 W2 W1?',
      tg: { q: 'Oru 5-layer network ella layer-layum f(z) = z (activation illa) use pannudhu. Adhu enna represent pannum?', why: 'Matrices product oru matrix dhaan, so 5 layers onnaa collapse aagum: ŷ = W x + b.', hint: 'W5 W4 W3 W2 W1 enna?' } } },

  { k: 'Preview', t: 'Training preview: the hidden weights need backpropagation', b: `
    <p>We can now compute the output. To <b>train</b>, we must change every weight to make E smaller (gradient descent, Topic 5): ${T(R`w \leftarrow w - \eta\, \frac{\partial E}{\partial w}`)}.</p>
    <ul class="pts">
      <li><b>Output weights are easy.</b> w5 affects E only through o1. By the chain rule (Topic 5): ${T(R`\frac{\partial E}{\partial w_5} = (a_{o1} - t_1)\, a_{o1}(1 - a_{o1})\, a_{h1} = 0.741365 \times 0.186816 \times 0.593270 = 0.082167`)}. With ${T(R`\eta = 0.5`)}: ${T(R`w_5 \leftarrow 0.40 - 0.5(0.082167) = 0.358916`)}.</li>
      <li><b>Hidden weights are the problem.</b> The data gives targets for o1, o2 only. Nobody tells us what h1 "should" output. And w1 changes h1, which changes <b>both</b> o1 and o2, so its effect on E arrives along two paths.</li>
      <li>The delta rule of Topic 37 needs a target for every neuron, so it cannot train hidden units. <b>Backpropagation</b> sends the output errors backwards through W<sup>(2)</sup> to get an error signal for each hidden unit: derivation in Topic 42, full numbers for this network in Topic 43.</li>
    </ul>
    <div class="remember"><b>The forward pass is step 1 of every training step:</b> forward pass (this topic) → error (Topic 41) → backward pass (Topics 42–43) → update → repeat. That is why the step function is replaced by sigmoid, tanh or ReLU: they have useful derivatives.</div>`,
    tb: `
    <p>Ippo output kandupidikka theriyum. <b>Train</b> panna, E-a chinnadha aakka ovvoru weight-ayum maathanum (gradient descent, Topic 5): ${T(R`w \leftarrow w - \eta\, \frac{\partial E}{\partial w}`)}.</p>
    <ul class="pts">
      <li><b>Output weights easy.</b> w5 E-a o1 vazhiya mattum dhaan affect pannum. Chain rule-padi (Topic 5): ${T(R`\frac{\partial E}{\partial w_5} = (a_{o1} - t_1)\, a_{o1}(1 - a_{o1})\, a_{h1} = 0.741365 \times 0.186816 \times 0.593270 = 0.082167`)}. ${T(R`\eta = 0.5`)}-oda: ${T(R`w_5 \leftarrow 0.40 - 0.5(0.082167) = 0.358916`)}.</li>
      <li><b>Hidden weights dhaan problem.</b> Data o1, o2-ku mattum targets kudukkum. h1 enna output "kudukkanum" nu yaarum solla maattaanga. w1 h1-a maathum, h1 o1, o2 <b>rendaiyum</b> maathum, so E mela adhoda effect rendu paadhaigal-la varum.</li>
      <li>Topic 37-oda delta rule-ku ovvoru neuron-ukkum target venum, so hidden units-a train panna mudiyaadhu. <b>Backpropagation</b> output errors-a W<sup>(2)</sup> vazhiya pinnaadi anuppi ovvoru hidden unit-ukkum oru error signal kudukkum: derivation Topic 42-la, indha network-oda full numbers Topic 43-la.</li>
    </ul>
    <div class="remember"><b>Ovvoru training step-oda step 1 forward pass dhaan:</b> forward pass (indha topic) → error (Topic 41) → backward pass (Topics 42–43) → update → repeat. Adhanaala dhaan step function-ku badhila sigmoid, tanh, ReLU: avangalukku useful derivatives irukku.</div>`,
    help: { say: 'For an output weight the chain rule has three factors: how wrong the output is, the slope of the sigmoid, and the input that came along that weight.',
      formula: [[R`\frac{\partial E}{\partial w_5} = \frac{\partial E}{\partial a_{o1}} \cdot \frac{\partial a_{o1}}{\partial z_{o1}} \cdot \frac{\partial z_{o1}}{\partial w_5}`, L2s('chain rule along one path', 'oru paadhai vazhiya chain rule')]],
      steps: [['How wrong o1 is.', R`\frac{\partial E}{\partial a_{o1}} = a_{o1} - t_1 = 0.751365 - 0.01 = 0.741365`], ['Sigmoid slope at o1.', R`a_{o1}(1 - a_{o1}) = 0.751365 \times 0.248635 = 0.186816`], ['Input along w5.', R`\frac{\partial z_{o1}}{\partial w_5} = a_{h1} = 0.593270`], ['Multiply.', R`0.741365 \times 0.186816 \times 0.593270 = 0.082167`], ['Update with η = 0.5.', R`0.40 - 0.041084 = 0.358916`]],
      answer: '∂E/∂w5 = 0.082167, new w5 = 0.358916 (Topic 43 continues from here).',
      tg: { say: 'Output weight-ku chain rule-la moonu factors: output evlo thappu, sigmoid slope, andha weight vazhiya vandha input.',
        steps: ['o1 evlo thappu.', 'o1-la sigmoid slope.', 'w5 vazhiya input.', 'Multiply.', 'η = 0.5-oda update.'],
        answer: '∂E/∂w5 = 0.082167, pudhu w5 = 0.358916 (Topic 43 inga irundhu thodarum).' } },
    check: { q: 'Why can\'t the delta rule (Topic 37) directly update w1 in the 2-2-2 network?', opts: [['There is no target value for the hidden unit h1', 'Hidden unit h1-ku target value illa'], ['w1 is always zero', 'w1 eppovum zero'], ['The sigmoid has no derivative', 'Sigmoid-ku derivative illa']], ans: 0,
      why: 'The delta rule uses (target − output) of the neuron being trained. Hidden units have no target, so their error has to be passed back from the outputs: backpropagation.', hint: 'What does the delta rule compare?',
      tg: { q: '2-2-2 network-la w1-a delta rule (Topic 37) yen nerada update panna mudiyaadhu?', why: 'Delta rule train aagura neuron-oda (target − output) use pannum. Hidden units-ku target illa, so avanga error outputs-la irundhu pinnaadi anuppapadanum: backpropagation.', hint: 'Delta rule edha compare pannum?' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Tracing forward(network, x) line by line', b: `
    <p>${L2s('The network is a Python <b>list of (W, b) pairs</b>, one pair per layer. <code>forward</code> walks the list: for each layer it computes <code>z = W @ a + b</code>, squashes it, and stores the activation. The same 9 lines work for 2-2-2, 784-128-64-10 or any other list.', 'Network oru Python <b>(W, b) pairs list</b>, layer-ku oru pair. <code>forward</code> list-a nadandhu pogum: ovvoru layer-kkum <code>z = W @ a + b</code> kandupidichu, squash panni, activation-a store pannum. Adhe 9 lines 2-2-2, 784-128-64-10, endha list-ukkum work aagum.')}</p>
    <pre class="cb">${escH(PY_FWD)}</pre>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: the lit line is running now; the picture shows which layer is being computed; the right side shows every variable with its shape.', '<b>Play</b> press pannunga: light aana line ippo run aagudhu; picture endha layer compute aagudhu nu kaattum; right side ovvoru variable-um shape-oda kaattum.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop body runs once per layer. a always holds the output of the previous layer, so the same two lines work for every layer.',
      steps: [['Start.', R`a = x = (0.05,\ 0.10),\ \text{activations} = [x]`], ['Iteration 1 (W1, b1).', R`z = (0.3775,\ 0.3925),\ a = (0.593270,\ 0.596884)`], ['Iteration 2 (W2, b2).', R`z = (1.105906,\ 1.224921),\ a = (0.751365,\ 0.772928)`], ['Return.', R`[x,\ a^{(1)},\ a^{(2)}]`]],
      answer: 'acts[1] = [0.59327 0.596884], acts[2] = [0.751365 0.772928]: the same numbers as the hand working.',
      tg: { say: 'Loop body layer-ku oru thadava run aagum. a eppovum munnaadi layer-oda output-a vechirukkum, so adhe rendu lines ella layer-kkum work aagum.',
          steps: ['Start.', 'Iteration 1 (W1, b1).', 'Iteration 2 (W2, b2).', 'Return.'],
          answer: 'acts[1] = [0.59327 0.596884], acts[2] = [0.751365 0.772928]: hand working-la vandha adhe numbers.' } },
    check: { q: 'For a 784-128-64-10 network stored as a list, how many times does the body of <code>for W, b in network:</code> run for one input?', opts: ['3', '4', '784'], ans: 0,
      why: 'There is one (W, b) pair per layer with weights: 784→128, 128→64, 64→10. Three pairs, three iterations.', hint: 'Count the arrows between the sizes.',
      tg: { q: '784-128-64-10 network list-aa irundhaa, oru input-ku <code>for W, b in network:</code> body evlo thadava run aagum?', why: 'Weights irukura layer-ku oru (W, b) pair: 784→128, 128→64, 64→10. Moonu pairs, moonu iterations.', hint: 'Sizes naduvula irukura arrows-a ennunga.' } } },

  { k: 'Library', t: 'scikit-learn MLPClassifier: XOR and make_moons in a few lines', b: `
    <p>scikit-learn's <code>MLPClassifier</code> builds and trains a multi-layer feed-forward network. You choose the hidden sizes; the input and output sizes come from the data.</p>
<pre class="cb">from sklearn.neural_network import MLPClassifier
mlp = MLPClassifier(hidden_layer_sizes=(2,), activation="tanh",
                    solver="lbfgs", random_state=1, max_iter=2000)
mlp.fit(X, y)                    # X: XOR inputs (4, 2), y: [0, 1, 1, 0]
mlp.predict(X)                   # [0 1 1 0]
mlp.coefs_[0].shape              # (2, 2) = (n0, n1): transposed W(1)</pre>
    <table class="t mini"><tr><th>problem</th><th>single layer</th><th>with a hidden layer</th></tr><tr><td>XOR (4 points)</td><td>Perceptron: accuracy 0.5</td><td>MLP 2-2-1: accuracy 1.0</td></tr><tr><td>make_moons (200 points, noise 0.25)</td><td>LogisticRegression: 0.83</td><td>MLP 2-8-1: 0.96</td></tr></table>
    <p>With only 2 hidden units some random starts get stuck (with <code>random_state=3</code> the XOR net reaches only 0.5); more hidden units make training far more reliable. Example 4 on the Run tab draws both decision boundaries.</p>
    <p class="stepinfo"><b>For your own laptop, not run here</b> (TensorFlow is not available in this browser): the same 2-8-1 network in Keras.</p>
<pre class="cb">import tensorflow as tf      # laptop only
model = tf.keras.Sequential([
    tf.keras.layers.Dense(8, activation="tanh", input_shape=(2,)),
    tf.keras.layers.Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
model.fit(X, y, epochs=500, verbose=0)</pre>`,
    tb: `
    <p>scikit-learn-oda <code>MLPClassifier</code> oru multi-layer feed-forward network-a katti train pannum. Hidden sizes neenga choose pannunga; input, output sizes data-la irundhu varum.</p>
<pre class="cb">from sklearn.neural_network import MLPClassifier
mlp = MLPClassifier(hidden_layer_sizes=(2,), activation="tanh",
                    solver="lbfgs", random_state=1, max_iter=2000)
mlp.fit(X, y)                    # X: XOR inputs (4, 2), y: [0, 1, 1, 0]
mlp.predict(X)                   # [0 1 1 0]
mlp.coefs_[0].shape              # (2, 2) = (n0, n1): transposed W(1)</pre>
    <table class="t mini"><tr><th>problem</th><th>single layer</th><th>hidden layer-oda</th></tr><tr><td>XOR (4 points)</td><td>Perceptron: accuracy 0.5</td><td>MLP 2-2-1: accuracy 1.0</td></tr><tr><td>make_moons (200 points, noise 0.25)</td><td>LogisticRegression: 0.83</td><td>MLP 2-8-1: 0.96</td></tr></table>
    <p>2 hidden units mattum irundhaa sila random starts maatikkum (<code>random_state=3</code>-la XOR net 0.5 dhaan varum); adhiga hidden units training-a romba reliable aakkum. Run tab-la Example 4 rendu decision boundaries-ayum varaiyum.</p>
    <p class="stepinfo"><b>Unga laptop-ku mattum, inga run aagaadhu</b> (indha browser-la TensorFlow illa): adhe 2-8-1 network Keras-la.</p>
<pre class="cb">import tensorflow as tf      # laptop only
model = tf.keras.Sequential([
    tf.keras.layers.Dense(8, activation="tanh", input_shape=(2,)),
    tf.keras.layers.Dense(1, activation="sigmoid"),
])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
model.fit(X, y, epochs=500, verbose=0)</pre>`,
    help: { say: 'hidden_layer_sizes lists only the hidden layers. (2,) means one hidden layer with 2 units; (64, 32) means two hidden layers.',
      steps: [['XOR network size.', R`2\text{-}2\text{-}1:\ 2(3) + 1(3) = 9 \text{ parameters}`], ['Moons network size.', R`2\text{-}8\text{-}1:\ 8(3) + 1(9) = 33 \text{ parameters}`], ['Accuracy gain on moons.', R`0.96 - 0.83 = 0.13`]],
      answer: 'One hidden layer lifts XOR from 0.5 to 1.0 and moons from 0.83 to 0.96.',
      tg: { say: 'hidden_layer_sizes hidden layers-a mattum list pannum. (2,) na 2 units-oda oru hidden layer; (64, 32) na rendu hidden layers.',
        steps: ['XOR network size.', 'Moons network size.', 'Moons-la accuracy yetram.'],
        answer: 'Oru hidden layer XOR-a 0.5-la irundhu 1.0-ku, moons-a 0.83-la irundhu 0.96-ku yetthudhu.' } } },
];

/* ---------- Maths lab ---------- */
const BX = [-1.7, 2.5], BY = [-1.3, 1.6];
const boundarySVG = n => {
  const W = 420, H = 290, nx = 42, ny = 29, X = v => (v - BX[0]) / (BX[1] - BX[0]) * W, Y = v => H - (v - BY[0]) / (BY[1] - BY[0]) * H;
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;border:1px solid #e4e7ec;border-radius:8px;background:#fff" role="img" aria-label="decision boundary">`;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++){
    const cx = BX[0] + (i + 0.5) * (BX[1] - BX[0]) / nx, cy = BY[0] + (j + 0.5) * (BY[1] - BY[0]) / ny;
    s += `<rect x="${(i * W / nx).toFixed(1)}" y="${(H - (j + 1) * H / ny).toFixed(1)}" width="${(W / nx + 0.6).toFixed(1)}" height="${(H / ny + 0.6).toFixed(1)}" fill="${moonNet(n, cx, cy) > 0 ? '#0f766e' : '#c9403a'}" opacity="0.17"/>`;
  }
  MOONS.X.forEach(([a, b], k) => { const c = MOONS.y[k], wrong = (moonNet(n, a, b) > 0 ? 1 : 0) !== c; s += `<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="5" fill="${c ? '#0f766e' : '#c9403a'}" stroke="${wrong ? '#101828' : '#fff'}" stroke-width="${wrong ? 2.4 : 1.5}"/>`; });
  return s + '</svg>';
};
const hZone = h => h <= 2 ? 'bad' : h <= 8 ? 'ok' : 'mid';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const satZone = z => Math.abs(z) <= 2 ? 'ok' : Math.abs(z) <= 4 ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'Hidden units vs the decision boundary', tag: 'Width of the hidden layer',
    intro: { word: 'Number of hidden units (width)', plain: 'Each hidden unit can bend the boundary once more. Too few units: the boundary is too simple and misses the shape (underfit). A good number: it follows the moons. Too many: it starts to wrap around single noisy points (overfit risk).',
      maths: `${T(R`F(x) = \sum_{k=1}^{h} v_k \tanh(w_k \cdot x + b_k) + c`)}; class 1 when ${T(R`F(x) > 0`)}. Parameters: ${T(R`4h + 1`)} for a 2-h-1 network.`,
      ml: 'Width is a hyper-parameter chosen with a validation set (Topics 40 and 45). Training accuracy alone always says "more units", because a bigger network can memorise the training points.',
      eg: 'On these 60 noisy moon points: 1 unit → 85% train / 86% new data; 3 units → 92% / 93%; 64 units → 100% train but only 88.5% on new data.',
      tg: { plain: 'Ovvoru hidden unit-um boundary-a innum oru thadava valaikkum. Units kammi: boundary romba simple, shape-a miss pannum (underfit). Sariyaana ennikkai: moons-a follow pannum. Romba adhigam: thani noisy points-a sutthi valaiya aarambikkum (overfit risk).',
        maths: `${T(R`F(x) = \sum_{k=1}^{h} v_k \tanh(w_k \cdot x + b_k) + c`)}; ${T(R`F(x) > 0`)}-na class 1. 2-h-1 network-ku parameters ${T(R`4h + 1`)}.`,
        ml: 'Width oru hyper-parameter, validation set vechu choose pannuvom (Topics 40, 45). Training accuracy mattum paatha eppovum "innum units" nu sollum, yenna periya network training points-a mugappaadam pannidum.',
        eg: 'Indha 60 noisy moon points-la: 1 unit → 85% train / 86% pudhu data; 3 units → 92% / 93%; 64 units → 100% train, aana pudhu data-la 88.5% dhaan.' } },
    say: 'Move the slider to choose the number of hidden units h (each network was trained once by scikit-learn: tanh, lbfgs, seed 1). Left: the decision regions and the 60 training points (black ring = misclassified). Right: train and new-data accuracy for every h. Then take the tour.',
    say_tg: 'Slider-a nagatthi hidden units h ennikkai-a choose pannunga (ovvoru network-um scikit-learn-aal oru thadava train aanadhu: tanh, lbfgs, seed 1). Left: decision regions, 60 training points (black ring = thappaa classify). Right: ovvoru h-kkum train, pudhu-data accuracy. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="bnd"></div><div class="zlegend"><span class="z-ok">✅ ${L2('3 to 8 units: follows the moons, best on new data', '3–8 units: moons-a follow pannum, pudhu data-la best')}</span><span class="z-mid">⚠ ${L2('16 to 64 units: near 100% on training, worse on new data (overfit risk)', '16–64 units: training-la kittatthatta 100%, pudhu data-la mosam (overfit risk)')}</span><span class="z-bad">❌ ${L2('1 or 2 units: too simple (underfit)', '1, 2 units: romba simple (underfit)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="plothost"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when the width changes (impact table)', 'Width maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const lx = h => Math.log2(h);
      const BANDS = [{ x1: -0.4, x2: 1.3, color: '#c9403a', label: '❌' }, { x1: 1.3, x2: 3.4, color: '#0f766e', label: '✅' }, { x1: 3.4, x2: 6.4, color: '#d97706', label: '⚠' }];
      const pTr = NETS.map(n => ({ x: lx(n.h), y: n.tr, color: '#2e44b8', r: 4 })), pTe = NETS.map(n => ({ x: lx(n.h), y: n.te, color: '#0f766e', r: 4 }));
      const segs = NETS.slice(1).flatMap((n, i) => [{ x1: lx(NETS[i].h), y1: NETS[i].tr, x2: lx(n.h), y2: n.tr, color: '#2e44b8', dash: true }, { x1: lx(NETS[i].h), y1: NETS[i].te, x2: lx(n.h), y2: n.te, color: '#0f766e', width: 2.5 }]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.4, 6.4], y: [0.8, 1.02], xlabel: 'log2(hidden units)', ylabel: 'accuracy', bands: BANDS, segs, points: pTr.concat(pTe), h: 300 });
      let k = 2;
      const go = () => {
        const n = NETS[k], z = hZone(n.h), gap = n.tr - n.te;
        el.querySelector('.bnd').innerHTML = boundarySVG(n);
        pl.draw({ segs, points: pTr.concat(pTe).concat([{ x: lx(n.h), y: n.tr, r: 7, color: '#2e44b8', label: `train ${f3(n.tr)}`, left: k > 5 }, { x: lx(n.h), y: n.te, r: 7, color: '#0f766e', label: `new ${f3(n.te)}`, left: k > 5 }]), vlines: [{ x: lx(n.h), label: `h = ${n.h}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>h = ${n.h}</b>: train ${f3(n.tr)}, new data ${f3(n.te)}. The boundary bends with the moons without chasing single points.`, `✅ <b>h = ${n.h}</b>: train ${f3(n.tr)}, pudhu data ${f3(n.te)}. Boundary moons-oda valayudhu, thani points-a thuratthala.`)
          : z === 'bad' ? L2(`❌ <b>h = ${n.h}</b>: train ${f3(n.tr)}, new data ${f3(n.te)}. ${n.h === 1 ? 'One tanh unit gives one straight boundary, like logistic regression (0.85 / 0.858).' : 'Two units are not enough to wrap the two horns of the moons here.'} Underfit.`, `❌ <b>h = ${n.h}</b>: train ${f3(n.tr)}, pudhu data ${f3(n.te)}. ${n.h === 1 ? 'Oru tanh unit oru straight boundary dhaan, logistic regression maadhiri (0.85 / 0.858).' : 'Inga moons-oda rendu kombukalaiyum sutthi vara rendu units podhaadhu.'} Underfit.`)
          : L2(`⚠ <b>h = ${n.h}</b>: train ${f3(n.tr)} but new data ${f3(n.te)} (gap ${f3(gap)}). The boundary makes small islands around noisy points: memorising, not learning.`, `⚠ <b>h = ${n.h}</b>: train ${f3(n.tr)}, aana pudhu data ${f3(n.te)} (gap ${f3(gap)}). Noisy points-a sutthi chinna theevugal pannudhu: mugappaadam, kathukkala.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">2-${n.h}-1 · ${nParams([2, n.h, 1])} ${L2('parameters', 'parameters')}</div>${tex(`\\#\\theta = ${n.h}(2 + 1) + 1(${n.h} + 1) = ${nParams([2, n.h, 1])}`)}${tex(`\\text{train} = \\tfrac{${Math.round(n.tr * 60)}}{60} = ${f3(n.tr)},\\quad \\text{new} = \\tfrac{${Math.round(n.te * 400)}}{400} = ${f3(n.te)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>h</th><th>${L2('parameters', 'parameters')}</th><th>${L2('train accuracy (60)', 'train accuracy (60)')}</th><th>${L2('new-data accuracy (400)', 'pudhu-data accuracy (400)')}</th><th>${L2('gap', 'gap')}</th><th>zone</th></tr>${NETS.map((r, i) => `<tr class="${i === k ? 'cur' : ''}"><td>${r.h}</td><td>${nParams([2, r.h, 1])}</td><td>${f3(r.tr)}</td><td>${f3(r.te)}</td><td>${f3(r.tr - r.te)}</td><td>${ZI[hZone(r.h)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('hidden units (choice)', 'hidden units (choice)'), min: 0, max: NETS.length - 1, step: 1, value: k, fmt: v => 'h = ' + NETS[v].h, onInput: v => { k = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · h = 1.</b> One hidden unit = one line. Train 0.85, new 0.86: the same as logistic regression with no hidden layer.', '<b>1 · h = 1.</b> Oru hidden unit = oru line. Train 0.85, new 0.86: hidden layer illaadha logistic regression maadhiriye.'), tex: R`2\text{-}1\text{-}1:\ 5 \text{ parameters}`, draw: { segs: [], points: [pTr[0], pTe[0]] } },
        { t: L2('<b>2 · h = 3.</b> Three lines combined: the boundary curves between the moons. New-data accuracy jumps to 0.93.', '<b>2 · h = 3.</b> Moonu lines serndhu: boundary moons naduvula valayudhu. Pudhu-data accuracy 0.93-ku yerudhu.'), tex: R`0.86 \to 0.93`, draw: { segs: segs.slice(0, 4), points: pTr.slice(0, 3).concat(pTe.slice(0, 3)) } },
        { t: L2('<b>3 · h = 3 to 8.</b> The green band: train and new-data accuracy stay within 0.05 of each other and new-data accuracy is at its best (0.90 to 0.93). This is the sweet spot for 60 points.', '<b>3 · h = 3–8.</b> Green band: train, pudhu-data accuracy 0.05-kkulla pakkathu pakkathula, pudhu-data accuracy best (0.90–0.93). 60 points-ku idhu dhaan sweet spot.'), tex: R`|\text{train} - \text{new}| \le 0.05`, draw: { segs: segs.slice(0, 10), points: pTr.slice(0, 6).concat(pTe.slice(0, 6)) } },
        { t: L2('<b>4 · h = 16 to 64.</b> Training accuracy climbs to 1.0 (all 60 points right) while new-data accuracy falls to about 0.88: the classic overfitting gap.', '<b>4 · h = 16–64.</b> Training accuracy 1.0-ku yerudhu (60 points-um sari), pudhu-data accuracy kittatthatta 0.88-ku vizhudhu: classic overfitting gap.'), tex: R`h = 64:\ 1.000 - 0.885 = 0.115`, draw: { segs, points: pTr.concat(pTe) } },
      ], { title: L2('How width works on this graph', 'Width indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Forward-pass stepper (2-2-2 network)', tag: 'Step by step',
    intro: { word: 'Forward pass', plain: 'Computing the network\'s output from its input, one neuron at a time: net input, then activation, layer after layer, then the error.',
      maths: `${T(R`z_{h1} = w_1 x_1 + w_2 x_2 + b_1`)}, ${T(R`a = \sigma(z)`)}, …, ${T(R`E = \tfrac12\sum (t_k - a_{ok})^2`)}. The slope of the sigmoid is ${T(R`\sigma'(z) = a(1 - a)`)}, largest (0.25) at z = 0.`,
      ml: 'Every prediction is one forward pass; every training step starts with one. If net inputs become large (|z| > 4) the sigmoid saturates: its slope is almost 0 and learning through that neuron nearly stops (Topic 44).',
      eg: 'x = (0.05, 0.10): z_h1 = 0.3775, a_h1 = 0.593270, …, a_o2 = 0.772928, E = 0.298371.',
      tg: { plain: 'Input-la irundhu network output-a oru oru neuron-aa kandupidikkuradhu: net input, appuram activation, layer appuram layer, kadaisiya error.',
        maths: `${T(R`z_{h1} = w_1 x_1 + w_2 x_2 + b_1`)}, ${T(R`a = \sigma(z)`)}, …, ${T(R`E = \tfrac12\sum (t_k - a_{ok})^2`)}. Sigmoid slope ${T(R`\sigma'(z) = a(1 - a)`)}, z = 0-la maximum (0.25).`,
        ml: 'Ovvoru prediction-um oru forward pass; ovvoru training step-um oru forward pass-oda start aagum. Net inputs periyadha aanaa (|z| > 4) sigmoid saturate aagum: slope kittatthatta 0, andha neuron vazhiya learning kittatthatta nikkum (Topic 44).',
        eg: 'x = (0.05, 0.10): z_h1 = 0.3775, a_h1 = 0.593270, …, a_o2 = 0.772928, E = 0.298371.' } },
    say: 'Press <b>Next step</b> to compute one quantity at a time; the network fills in and the dot appears on the sigmoid curve. Move <b>x1</b>, <b>x2</b> to try other inputs: big inputs push z into the saturated (red) zone.',
    say_tg: '<b>Next step</b> press panni oru oru quantity-aa kandupidinga; network fill aagum, sigmoid curve-la dot varum. Vera inputs-ku <b>x1</b>, <b>x2</b>-a nagatthunga: periya inputs z-a saturated (red) zone-ku thallum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="netp"></div><div class="actl"><button class="btn" data-b="back">◀ ${L2('Back', 'Back')}</button><button class="btn pri" data-b="next">${L2('Next step', 'Next step')} ▶</button><button class="btn" data-b="all">${L2('Show all', 'Show all')}</button><button class="btn ghost" data-b="reset">↺</button></div><div class="mlwork"></div></div><div><div class="sl"></div><div class="zv"></div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|z| ≤ 2: sigmoid in its active part, slope ≥ 0.105', '|z| ≤ 2: sigmoid active part-la, slope ≥ 0.105')}</span><span class="z-mid">⚠ ${L2('2 < |z| ≤ 4: flattening, slope 0.018 to 0.105', '2 < |z| ≤ 4: thattaiyaagudhu, slope 0.018–0.105')}</span><span class="z-bad">❌ ${L2('|z| > 4: saturated, slope below 0.018', '|z| > 4: saturated, slope 0.018-ku keezha')}</span></div></div></div><div class="outlab">${L2('Every neuron (impact table)', 'Ovvoru neuron (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: -8, x2: -4, color: '#c9403a' }, { x1: -4, x2: -2, color: '#d97706' }, { x1: -2, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 4, color: '#d97706', label: '⚠' }, { x1: 4, x2: 8, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [0, 1], xlabel: 'net input z', ylabel: 'σ(z)', fns: [{ f: sig, color: '#2e44b8', label: 'σ(z)' }], bands: BANDS, h: 280 });
      let x1 = 0.05, x2 = 0.10, k = 0;
      const NAMES = ['h1', 'h2', 'o1', 'o2'];
      const go = () => {
        const r = fwd([[MZ.W1, MZ.b1], [MZ.W2, MZ.b2]], [x1, x2]), zz = [r.zs[0][0], r.zs[0][1], r.zs[1][0], r.zs[1][1]], aa = [r.as[1][0], r.as[1][1], r.as[2][0], r.as[2][1]];
        const E = r.as[2].reduce((s, a, i) => s + 0.5 * (MZ.t[i] - a) ** 2, 0);
        const zShown = i => k >= 2 * i + 1, aShown = i => k >= 2 * i + 2;
        const cell = i => aShown(i) ? f4(aa[i]) : zShown(i) ? 'z=' + f3(zz[i]) : '';
        const hiN = {}; if (k >= 1 && k <= 8){ const i = Math.floor((k - 1) / 2); hiN[(i < 2 ? '1-' : '2-') + (i % 2)] = 1; }
        el.querySelector('.netp').innerHTML = mzPic([[f2(x1), f2(x2)], [cell(0), cell(1)], [cell(2), cell(3)]], hiN);
        const L = [
          `z_{h1} = 0.15(${f2(x1)}) + 0.20(${f2(x2)}) + 0.35 = ${f6(zz[0])}`, `a_{h1} = \\sigma(${f6(zz[0])}) = ${f6(aa[0])}`,
          `z_{h2} = 0.25(${f2(x1)}) + 0.30(${f2(x2)}) + 0.35 = ${f6(zz[1])}`, `a_{h2} = \\sigma(${f6(zz[1])}) = ${f6(aa[1])}`,
          `z_{o1} = 0.40(${f6(aa[0])}) + 0.45(${f6(aa[1])}) + 0.60 = ${f6(zz[2])}`, `a_{o1} = \\sigma(${f6(zz[2])}) = ${f6(aa[2])}`,
          `z_{o2} = 0.50(${f6(aa[0])}) + 0.55(${f6(aa[1])}) + 0.60 = ${f6(zz[3])}`, `a_{o2} = \\sigma(${f6(zz[3])}) = ${f6(aa[3])}`,
          `E = \\tfrac12(0.01 - ${f6(aa[2])})^2 + \\tfrac12(0.99 - ${f6(aa[3])})^2 = ${f6(E)}`];
        el.querySelector('.mlwork').innerHTML = `<p class="stepinfo">${L2(`Step ${k} of 9`, `Step ${k} / 9`)}</p>` + (k ? L.slice(0, k).map(t => tex(t)).join('') : `<p>${L2('Press <b>Next step</b> to compute z for h1.', 'h1-ku z kandupidikka <b>Next step</b> press pannunga.')}</p>`) + (k >= 9 ? `<div class="mlbig">E = ${f6(E)}</div>` : '');
        const shownZ = [0, 1, 2, 3].filter(zShown);
        pl.draw({ points: shownZ.map(i => ({ x: Math.max(-7.9, Math.min(7.9, zz[i])), y: sig(zz[i]), label: NAMES[i], color: aShown(i) ? '#d97706' : '#98a2b3', left: i % 2 === 1 })) });
        const worst = shownZ.length ? shownZ.reduce((m, i) => Math.max(m, Math.abs(zz[i])), 0) : 0, z = satZone(worst);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${!shownZ.length ? L2('✅ Nothing computed yet. Inputs x = (' + f2(x1) + ', ' + f2(x2) + ').', '✅ Innum edhuvum kandupidikkala. Inputs x = (' + f2(x1) + ', ' + f2(x2) + ').') : z === 'ok' ? L2(`✅ Largest |z| so far = ${f3(worst)}: every neuron is in the active part of the sigmoid, so it can still learn well.`, `✅ Ippo varaikkum periya |z| = ${f3(worst)}: ella neurons-um sigmoid active part-la, so nalla kathukka mudiyum.`) : z === 'mid' ? L2(`⚠ Largest |z| = ${f3(worst)}: the curve is flattening (slope ${f3(sig(worst) * (1 - sig(worst)))}). Learning slows down.`, `⚠ Periya |z| = ${f3(worst)}: curve thattaiyaagudhu (slope ${f3(sig(worst) * (1 - sig(worst)))}). Learning slow aagum.`) : L2(`❌ Largest |z| = ${f3(worst)}: saturated, slope only ${f4(sig(worst) * (1 - sig(worst)))}. Big inputs need scaling (Topic 44).`, `❌ Periya |z| = ${f3(worst)}: saturated, slope ${f4(sig(worst) * (1 - sig(worst)))} mattum. Periya inputs-a scale pannanum (Topic 44).`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('neuron', 'neuron')}</th><th>z</th><th>a = σ(z)</th><th>${L2('slope a(1 − a)', 'slope a(1 − a)')}</th><th>zone</th></tr>${NAMES.map((nm, i) => `<tr class="${zShown(i) ? 'cur' : ''}"><td>${nm}</td><td>${zShown(i) ? f6(zz[i]) : '—'}</td><td>${aShown(i) ? f6(aa[i]) : '—'}</td><td>${aShown(i) ? f6(aa[i] * (1 - aa[i])) : '—'}</td><td>${zShown(i) ? ZI[satZone(zz[i])] : ''}</td></tr>`).join('')}<tr class="${k >= 9 ? 'cur' : ''}"><td>E</td><td colspan="3">${k >= 9 ? f6(E) : '—'}</td><td></td></tr></table>`;
        el.querySelector('[data-b="next"]').disabled = k >= 9; el.querySelector('[data-b="back"]').disabled = k <= 0;
      };
      const sl = el.querySelector('.sl');
      MK.slider(sl, { label: 'x1', min: -4, max: 4, step: 0.05, value: x1, fmt: v => f2(v), onInput: v => { x1 = v; go(); } });
      MK.slider(sl, { label: 'x2', min: -4, max: 4, step: 0.05, value: x2, fmt: v => f2(v), onInput: v => { x2 = v; go(); } });
      el.querySelector('[data-b="next"]').onclick = () => { if (k < 9) k++; go(); };
      el.querySelector('[data-b="back"]').onclick = () => { if (k > 0) k--; go(); };
      el.querySelector('[data-b="all"]').onclick = () => { k = 9; go(); };
      el.querySelector('[data-b="reset"]').onclick = () => { k = 0; go(); };
      go();
    } },

  { t: 'XOR hidden-line explorer', tag: 'Hidden features',
    intro: { word: 'Hidden unit as a line', plain: 'A hidden step unit says 1 on one side of its line and 0 on the other. Two such lines and one output unit that combines their answers can draw a strip, which is exactly what XOR needs.',
      maths: `${T(R`h_1 = \text{step}(x_1 + x_2 + b_1)`)}, ${T(R`h_2 = \text{step}(x_1 + x_2 + b_2)`)}: lines ${T(R`x_2 = -b - x_1`)}. Output rule e.g. ${T(R`y = \text{step}(h_1 - h_2 - 0.5)`)} (h1 AND NOT h2).`,
      ml: 'Training does exactly this search automatically: it moves the hidden lines (weights, biases) until the output can separate the classes.',
      eg: 'b1 = −0.5, b2 = −1.5 with "h1 AND NOT h2": all 4 XOR points correct. b2 = 0.2 puts every point on the yes-side of line 2, and 2 points go wrong.',
      tg: { plain: 'Oru hidden step unit adhoda line-oda oru pakkam 1, innoru pakkam 0 sollum. Ippadi rendu lines, avanga answers-a serkkura oru output unit oru strip varaiyalaam; XOR-ku venumnadhu sariyaa adhu dhaan.',
        maths: `${T(R`h_1 = \text{step}(x_1 + x_2 + b_1)`)}, ${T(R`h_2 = \text{step}(x_1 + x_2 + b_2)`)}: lines ${T(R`x_2 = -b - x_1`)}. Output rule e.g. ${T(R`y = \text{step}(h_1 - h_2 - 0.5)`)} (h1 AND NOT h2).`,
        ml: 'Training indha thedalai thaane pannum: output classes-a pirikkura varaikkum hidden lines-a (weights, biases) nagatthum.',
        eg: 'b1 = −0.5, b2 = −1.5, "h1 AND NOT h2": naalu XOR points-um sari. b2 = 0.2 ella points-ayum line 2-oda yes-side-la podum, 2 points thappaagum.' } },
    say: 'Move the biases <b>b1</b> and <b>b2</b>: each one slides a hidden line (purple = h1, amber = h2). Pick an output rule. The dots are coloured by the XOR target; the label shows what the network says. The table gives every hidden value. Then take the tour.',
    say_tg: 'Biases <b>b1</b>, <b>b2</b>-a nagatthunga: ovvonnum oru hidden line-a nagatthum (purple = h1, amber = h2). Oru output rule choose pannunga. Dots XOR target colour-la; label network enna solludhu nu kaattum. Table ovvoru hidden value-um kudukkum. Appuram tour edunga.',
    widget(el){
      const RULES = [{ n: 'h1 AND NOT h2', w: [1, -1], b: -0.5 }, { n: 'h1 OR h2', w: [1, 1], b: -0.5 }, { n: 'h1 AND h2', w: [1, 1], b: -1.5 }];
      el.innerHTML = `<div class="chips">${RULES.map((r, i) => `<button data-i="${i}">${r.n}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('4 of 4 XOR points right', '4-la 4 XOR points sari')}</span><span class="z-mid">⚠ ${L2('3 of 4 right', '4-la 3 sari')}</span><span class="z-bad">❌ ${L2('2 or fewer right (no better than one line)', '2 illa kammi sari (oru line-a vida nalladhu illa)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('The four inputs (impact table)', 'Naalu inputs (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 1.5], y: [-0.5, 1.5], xlabel: 'x1', ylabel: 'x2' });
      let b1 = -0.5, b2 = -1.5, ri = 0;
      const lineFns = (p, q) => [{ f: x => -p - x, color: '#6d4bc2', label: 'h1 line' }, { f: x => -q - x, color: '#d97706', label: 'h2 line' }];
      const run = (p, q, R) => XOR_X.map(([a, c], i) => { const z1 = a + c + p, z2 = a + c + q, h1 = step(z1), h2 = step(z2), zo = R.w[0] * h1 + R.w[1] * h2 + R.b, y = step(zo); return { a, c, z1, z2, h1, h2, zo, y, t: XOR_Y[i] }; });
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === ri));
        const R = RULES[ri], rows = run(b1, b2, R), ok = rows.filter(r => r.y === r.t).length, z = ok === 4 ? 'ok' : ok === 3 ? 'mid' : 'bad';
        pl.draw({ fns: lineFns(b1, b2), points: rows.map(r => ({ x: r.a, y: r.c, color: r.t ? '#0f766e' : '#c9403a', label: `y=${r.y}${r.y === r.t ? ' ✓' : ' ✗'}`, left: r.a === 1 })) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>4 of 4</b>: the two lines make a strip around (0,1) and (1,0), and "${R.n}" picks the strip. XOR solved.`, `✅ <b>4-la 4</b>: rendu lines (0,1), (1,0)-a sutthi oru strip pannudhu, "${R.n}" andha strip-a edukkudhu. XOR solve.`) : z === 'mid' ? L2(`⚠ <b>3 of 4</b> right. Move a line so that it falls between the points it should separate.`, `⚠ 4-la <b>3</b> sari. Pirikka vendiya points naduvula vizhura maadhiri oru line-a nagatthunga.`) : L2(`❌ <b>${ok} of 4</b> right. ${ri ? 'OR / AND of the hidden units cannot give XOR with these lines; try "h1 AND NOT h2".' : 'Put the h1 line between (0,0) and the middle points, and the h2 line between the middle points and (1,1).'}`, `❌ 4-la <b>${ok}</b> sari. ${ri ? 'Indha lines-oda hidden units-oda OR / AND XOR kudukkaadhu; "h1 AND NOT h2" try pannunga.' : 'h1 line-a (0,0)-kkum nadu points-kkum naduvula, h2 line-a nadu points-kkum (1,1)-kkum naduvula podunga.'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`h_1 = \\text{step}(x_1 + x_2 ${b1 < 0 ? '-' : '+'} ${f2(Math.abs(b1))}),\\quad h_2 = \\text{step}(x_1 + x_2 ${b2 < 0 ? '-' : '+'} ${f2(Math.abs(b2))})`)}${tex(`y = \\text{step}(${R.w[0]}\\,h_1 ${R.w[1] < 0 ? '-' : '+'} h_2 - ${f2(-R.b)})`)}<div class="mlbig">${ok} / 4 ${L2('correct', 'sari')}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x1</th><th>x2</th><th>z1</th><th>h1</th><th>z2</th><th>h2</th><th>z_out</th><th>y</th><th>XOR</th><th></th></tr>${rows.map(r => `<tr class="${r.y === r.t ? 'cur' : ''}"><td>${r.a}</td><td>${r.c}</td><td>${f2(r.z1)}</td><td>${r.h1}</td><td>${f2(r.z2)}</td><td>${r.h2}</td><td>${f2(r.zo)}</td><td><b>${r.y}</b></td><td>${r.t}</td><td>${r.y === r.t ? '✅' : '❌'}</td></tr>`).join('')}</table>`;
      };
      const sl = el.querySelector('.sl');
      MK.slider(sl, { label: 'b1 (h1)', min: -2.5, max: 0.5, step: 0.1, value: b1, fmt: v => f2(v), onInput: v => { b1 = Math.round(v * 10) / 10; go(); } });
      MK.slider(sl, { label: 'b2 (h2)', min: -2.5, max: 0.5, step: 0.1, value: b2, fmt: v => f2(v), onInput: v => { b2 = Math.round(v * 10) / 10; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { ri = +b.dataset.i; go(); });
      go();
      const XP = XOR_X.map(([a, c], i) => ({ x: a, y: c, color: XOR_Y[i] ? '#0f766e' : '#c9403a' }));
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The problem.</b> Green = XOR 1, red = XOR 0. Any single line leaves at least one point on the wrong side.', '<b>1 · Problem.</b> Green = XOR 1, red = XOR 0. Endha single line-um kammiyaa oru point-a thappaana pakkam vidum.'), tex: R`\text{one line: at most 3 of 4}`, draw: { fns: [{ f: x => 0.5 - x, color: '#98a2b3', dash: true }], points: XP } },
        { t: L2('<b>2 · Hidden unit 1 (OR).</b> Line x1 + x2 = 0.5: only (0,0) is below it, so h1 = 1 for the other three.', '<b>2 · Hidden unit 1 (OR).</b> Line x1 + x2 = 0.5: (0,0) mattum keezha, so matha moonukkum h1 = 1.'), tex: R`h_1 = 0, 1, 1, 1`, draw: { fns: [{ f: x => 0.5 - x, color: '#6d4bc2', label: 'h1 line' }], points: XP } },
        { t: L2('<b>3 · Hidden unit 2 (AND).</b> Line x1 + x2 = 1.5: only (1,1) is above it, so h2 = 1 only there.', '<b>3 · Hidden unit 2 (AND).</b> Line x1 + x2 = 1.5: (1,1) mattum mela, so anga mattum h2 = 1.'), tex: R`h_2 = 0, 0, 0, 1`, draw: { fns: lineFns(-0.5, -1.5), points: XP } },
        { t: L2('<b>4 · The output combines them.</b> "Above line 1 but not above line 2" is the strip between the lines: exactly the two green points.', '<b>4 · Output avangala serkkum.</b> "Line 1-ku mela, aana line 2-ku mela illa" = rendu lines naduvula irukura strip: sariyaa rendu green points.'), tex: R`y = \text{step}(h_1 - h_2 - 0.5) = 0, 1, 1, 0`, draw: { fns: lineFns(-0.5, -1.5), points: XP.map((p, i) => Object.assign({}, p, { label: 'y=' + XOR_Y[i] })) } },
      ], { title: L2('How two hidden lines solve XOR', 'Rendu hidden lines XOR-a epdi solve pannudhu'), onEnd: go });
    } },

  { t: 'Layer-shape checker', tag: 'Shapes and parameters',
    intro: { word: 'Shapes of W and b', plain: 'Type the layer sizes. The tool gives the shape of every weight matrix and bias vector, checks the matrix product sizes, and counts the parameters. You can also test your own guess of a shape.',
      maths: `${T(R`W^{(l)}: n_l \times n_{l-1}`)}, ${T(R`b^{(l)}: n_l`)}, ${T(R`\#\theta = \sum_l n_l(n_{l-1} + 1)`)}.`,
      ml: 'Shape errors are the most common bug in neural-network code. A rough rule of thumb: with far more parameters than training examples, the network can memorise the data (overfit risk, Topic 45).',
      eg: '2-3-1: W1 3 × 2, W2 1 × 3, 13 parameters. 784-128-64-10: 1,09,386 parameters.',
      tg: { plain: 'Layer sizes type pannunga. Tool ovvoru weight matrix, bias vector-oda shape kudukkum, matrix product sizes check pannum, parameters ennum. Unga shape guess-ayum test pannalaam.',
        maths: `${T(R`W^{(l)}: n_l \times n_{l-1}`)}, ${T(R`b^{(l)}: n_l`)}, ${T(R`\#\theta = \sum_l n_l(n_{l-1} + 1)`)}.`,
        ml: 'Neural-network code-la romba common bug shape errors dhaan. Rough rule: training examples-a vida romba adhiga parameters irundhaa network data-va mugappaadam pannidum (overfit risk, Topic 45).',
        eg: '2-3-1: W1 3 × 2, W2 1 × 3, 13 parameters. 784-128-64-10: 1,09,386 parameters.' } },
    say: 'Type the sizes from input to output (for example <code>2, 3, 1</code>) and the number of training examples. Then type your guess for the shape of one W (like <code>3x2</code>) to check it.',
    say_tg: 'Input-la irundhu output varaikkum sizes type pannunga (e.g. <code>2, 3, 1</code>), training examples ennikkai-um. Appuram oru W-oda shape guess (<code>3x2</code> maadhiri) type panni check pannunga.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>${L2('Layer sizes', 'Layer sizes')}<input type="text" data-k="sz" value="2, 3, 1"></label><label>${L2('Training examples m', 'Training examples m')}<input type="number" min="1" step="1" data-k="m" value="200"></label><label>${L2('Check layer l', 'Check layer l')}<input type="number" min="1" step="1" data-k="l" value="1"></label><label>${L2('My guess for W(l)', 'En guess W(l)')}<input type="text" data-k="g" value="2x3"></label></div><div class="netp"></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('parameters ≤ m/10: plenty of data per parameter', 'parameters ≤ m/10: parameter-ku niraiya data')}</span><span class="z-mid">⚠ ${L2('m/10 < parameters ≤ m: watch for overfitting', 'm/10 < parameters ≤ m: overfitting-a kavaninga')}</span><span class="z-bad">❌ ${L2('parameters > m: the network can memorise the data', 'parameters > m: network data-va mugappaadam pannidum')}</span></div><div class="outlab">${L2('Layer by layer (impact table)', 'Layer by layer (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const sizes = String(g('sz').value).split(/[\s,\-]+/).filter(Boolean).map(Number);
        const box = el.querySelector('.mlwork');
        if (sizes.length < 2 || sizes.some(n => !Number.isInteger(n) || n < 1 || n > 100000)){ box.innerHTML = `<div class="warn">${L2('Type at least two whole numbers (input size and output size), for example 2, 3, 1.', 'Kammiyaa rendu whole numbers type pannunga (input size, output size), e.g. 2, 3, 1.')}</div>`; el.querySelector('.netp').innerHTML = ''; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const m = Math.max(1, Math.floor(+g('m').value || 1)), P = nParams(sizes), L = sizes.length - 1;
        el.querySelector('.netp').innerHTML = netPic({ sizes, heads: sizes.map((n, l) => l === 0 ? 'input' : l === L ? 'output' : 'hidden ' + l), w: Math.min(640, 160 + 120 * L), h: 250 });
        const rows = sizes.slice(1).map((n, i) => ({ l: i + 1, a: sizes[i], n, p: n * (sizes[i] + 1) }));
        const ll = Math.floor(+g('l').value || 0), gm = String(g('g').value).replace(/\s/g, '').match(/^\(?(\d+)[x×*,](\d+)\)?$/i);
        let chk = '';
        if (ll >= 1 && ll <= L && gm){ const r = rows[ll - 1], gr = +gm[1], gc = +gm[2];
          chk = gr === r.n && gc === r.a ? `<p>✅ ${L2(`W(${ll}) = ${gr} × ${gc} is right: ${r.n} neurons in layer ${ll} (rows), ${r.a} inputs from layer ${ll - 1} (columns).`, `W(${ll}) = ${gr} × ${gc} sari: layer ${ll}-la ${r.n} neurons (rows), layer ${ll - 1}-la irundhu ${r.a} inputs (columns).`)}</p>`
            : gr === r.a && gc === r.n ? `<p>❌ ${L2(`${gr} × ${gc} is the transpose. W(${ll}) is (to × from) = ${r.n} × ${r.a}. In numpy batch code you would use W.T, which is ${r.a} × ${r.n}.`, `${gr} × ${gc} transpose. W(${ll}) (to × from) = ${r.n} × ${r.a}. numpy batch code-la W.T use pannuveenga, adhu ${r.a} × ${r.n}.`)}</p>`
            : `<p>❌ ${L2(`W(${ll}) should be ${r.n} × ${r.a} (neurons of layer ${ll} × neurons of layer ${ll - 1}).`, `W(${ll}) ${r.n} × ${r.a}-aa irukkanum (layer ${ll} neurons × layer ${ll - 1} neurons).`)}</p>`;
        } else chk = `<p class="stepinfo">${L2(`Type a layer number from 1 to ${L} and a shape like 3x2.`, `1 to ${L} layer number, 3x2 maadhiri shape type pannunga.`)}</p>`;
        box.innerHTML = rows.map(r => tex(`W^{(${r.l})}\\,a^{(${r.l - 1})}: (${r.n} \\times ${r.a})(${r.a} \\times 1) = ${r.n} \\times 1`)).join('') + tex(`\\#\\theta = ${rows.map(r => `${r.n}(${r.a} + 1)`).join(' + ')} = ${P}`) + chk + `<div class="mlbig">${P.toLocaleString('en-IN')} ${L2('parameters', 'parameters')} · ${L} ${L2('layers with weights', 'weight layers')}</div>`;
        const z = P <= m / 10 ? 'ok' : P <= m ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ${P} parameters for ${m} examples (${f2(m / P)} examples per parameter).`, `✅ ${m} examples-ku ${P} parameters (parameter-ku ${f2(m / P)} examples).`) : z === 'mid' ? L2(`⚠ ${P} parameters for ${m} examples: fine with care (validation set, early stopping, Topic 45).`, `⚠ ${m} examples-ku ${P} parameters: kavanamaa pannaa paravaa illa (validation set, early stopping, Topic 45).`) : L2(`❌ ${P} parameters but only ${m} examples: the network can fit every example exactly. Use fewer units or more data.`, `❌ ${P} parameters, aana ${m} examples mattum: network ovvoru example-ayum appadiye fit pannidum. Units-a korainga illa data-va koottunga.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>l</th><th>n<sub>l−1</sub> → n<sub>l</sub></th><th>W<sup>(l)</sup></th><th>b<sup>(l)</sup></th><th>${L2('numpy batch', 'numpy batch')}</th><th>${L2('parameters', 'parameters')}</th></tr>${rows.map(r => `<tr class="${r.l === ll ? 'cur' : ''}"><td>${r.l}</td><td>${r.a} → ${r.n}</td><td>${r.n} × ${r.a}</td><td>${r.n}</td><td>(m, ${r.a}) @ (${r.a}, ${r.n}) → (m, ${r.n})</td><td>${r.n}·${r.a} + ${r.n} = ${r.p}</td></tr>`).join('')}<tr><td colspan="5"><b>${L2('total', 'mottham')}</b></td><td><b>${P}</b></td></tr></table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Solve it by hand: forward-pass calculator', tag: 'Exam working',
    intro: { word: 'A full forward pass, the exam way', plain: 'An exam question gives a 2-2-2 network (inputs, 8 weights, biases, targets). You compute every net input and activation, then the error. Type the numbers of your question and get every step.',
      maths: `${T(R`z_{h1} = w_1 x_1 + w_2 x_2 + b_1,\ z_{h2} = w_3 x_1 + w_4 x_2 + b_1`)}, ${T(R`z_{o1} = w_5 a_{h1} + w_6 a_{h2} + b_2,\ z_{o2} = w_7 a_{h1} + w_8 a_{h2} + b_2`)}, ${T(R`E = \tfrac12\sum_k (t_k - a_{ok})^2`)}.`,
      ml: 'This is exactly what forward(network, x) does; the tool prints it in the order you should write it in the exam.',
      eg: 'The default numbers are the worked example: E = 0.298371.',
      tg: { plain: 'Exam question oru 2-2-2 network kudukkum (inputs, 8 weights, biases, targets). Ovvoru net input, activation, appuram error kandupidikkanum. Unga question numbers type panni ovvoru step-um paarunga.',
        maths: `${T(R`z_{h1} = w_1 x_1 + w_2 x_2 + b_1,\ z_{h2} = w_3 x_1 + w_4 x_2 + b_1`)}, ${T(R`z_{o1} = w_5 a_{h1} + w_6 a_{h2} + b_2,\ z_{o2} = w_7 a_{h1} + w_8 a_{h2} + b_2`)}, ${T(R`E = \tfrac12\sum_k (t_k - a_{ok})^2`)}.`,
        ml: 'forward(network, x) pannuradhu idhe dhaan; exam-la ezhudha vendiya order-laye tool print pannum.',
        eg: 'Default numbers worked example: E = 0.298371.' } },
    say: 'Type x1, x2, w1 … w8, b1 (hidden bias), b2 (output bias) and the targets, and choose the activation. Every exam step appears below with 6 decimals.',
    say_tg: 'x1, x2, w1 … w8, b1 (hidden bias), b2 (output bias), targets type panni activation choose pannunga. Ovvoru exam step-um 6 decimals-oda keezha varum.',
    widget(el){
      const F = [['x1', 0.05], ['x2', 0.10], ['w1', 0.15], ['w2', 0.20], ['w3', 0.25], ['w4', 0.30], ['w5', 0.40], ['w6', 0.45], ['w7', 0.50], ['w8', 0.55], ['b1', 0.35], ['b2', 0.60], ['t1', 0.01], ['t2', 0.99]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${k}<input type="number" step="0.01" data-k="${k}" value="${v}"></label>`).join('')}<label>${L2('activation', 'activation')}<select data-k="act"><option value="sigmoid">sigmoid</option><option value="tanh">tanh</option><option value="relu">ReLU</option></select></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('E ≤ 0.05: outputs close to the targets', 'E ≤ 0.05: outputs targets-ku pakkam')}</span><span class="z-mid">⚠ ${L2('0.05 < E ≤ 0.25: partly right', '0.05 < E ≤ 0.25: konjam sari')}</span><span class="z-bad">❌ ${L2('E > 0.25: far from the targets, training needed', 'E > 0.25: targets-la irundhu dhooram, training venum')}</span></div><div class="outlab">${L2('Every neuron (impact table)', 'Ovvoru neuron (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const v = {}; F.forEach(([k]) => { v[k] = +g(k).value; });
        const box = el.querySelector('.mlwork');
        if (F.some(([k]) => !Number.isFinite(v[k]))){ box.innerHTML = `<div class="warn">${L2('Fill every box with a number.', 'Ovvoru box-layum oru number podunga.')}</div>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const an = g('act').value, f = ACT[an] || sig;
        const fT = z => an === 'tanh' ? `\\tanh(${f6(z)})` : an === 'relu' ? `\\max(0,\\ ${f6(z)})` : `\\frac{1}{1 + e^{-${z < 0 ? '(' + f6(z) + ')' : f6(z)}}}`;
        const zh1 = v.w1 * v.x1 + v.w2 * v.x2 + v.b1, zh2 = v.w3 * v.x1 + v.w4 * v.x2 + v.b1, ah1 = f(zh1), ah2 = f(zh2);
        const zo1 = v.w5 * ah1 + v.w6 * ah2 + v.b2, zo2 = v.w7 * ah1 + v.w8 * ah2 + v.b2, ao1 = f(zo1), ao2 = f(zo2);
        const e1 = 0.5 * (v.t1 - ao1) ** 2, e2 = 0.5 * (v.t2 - ao2) ** 2, E = e1 + e2;
        const n = x => x < 0 ? `(${x})` : String(x);
        const st = [
          [L2('Hidden neuron h1: net input', 'Hidden neuron h1: net input'), `z_{h1} = ${n(v.w1)}\\cdot${n(v.x1)} + ${n(v.w2)}\\cdot${n(v.x2)} + ${n(v.b1)} = ${f6(zh1)}`],
          [L2('h1 output', 'h1 output'), `a_{h1} = ${fT(zh1)} = ${f6(ah1)}`],
          [L2('Hidden neuron h2: net input', 'Hidden neuron h2: net input'), `z_{h2} = ${n(v.w3)}\\cdot${n(v.x1)} + ${n(v.w4)}\\cdot${n(v.x2)} + ${n(v.b1)} = ${f6(zh2)}`],
          [L2('h2 output', 'h2 output'), `a_{h2} = ${fT(zh2)} = ${f6(ah2)}`],
          [L2('Output neuron o1: net input (uses the hidden outputs)', 'Output neuron o1: net input (hidden outputs use pannum)'), `z_{o1} = ${n(v.w5)}\\cdot${f6(ah1)} + ${n(v.w6)}\\cdot${f6(ah2)} + ${n(v.b2)} = ${f6(zo1)}`],
          [L2('o1 output', 'o1 output'), `a_{o1} = ${fT(zo1)} = ${f6(ao1)}`],
          [L2('Output neuron o2: net input', 'Output neuron o2: net input'), `z_{o2} = ${n(v.w7)}\\cdot${f6(ah1)} + ${n(v.w8)}\\cdot${f6(ah2)} + ${n(v.b2)} = ${f6(zo2)}`],
          [L2('o2 output', 'o2 output'), `a_{o2} = ${fT(zo2)} = ${f6(ao2)}`],
          [L2('Errors of the two outputs', 'Rendu outputs-oda errors'), `E_{o1} = \\tfrac12(${n(v.t1)} - ${f6(ao1)})^2 = ${f6(e1)},\\quad E_{o2} = \\tfrac12(${n(v.t2)} - ${f6(ao2)})^2 = ${f6(e2)}`],
          [L2('Total error', 'Mottha error'), `E_{\\text{total}} = ${f6(e1)} + ${f6(e2)} = ${f6(E)}`]];
        box.innerHTML = `<ol class="mh-steps">${st.map(([w, t]) => `<li><div class="mh-st">${w}</div><div class="mh-sm">${tex(t)}</div></li>`).join('')}</ol><div class="mh-ans">${L2(`Output (${f6(ao1)}, ${f6(ao2)}), E = ${f6(E)}`, `Output (${f6(ao1)}, ${f6(ao2)}), E = ${f6(E)}`)}</div>`;
        const z = E <= 0.05 ? 'ok' : E <= 0.25 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ E = ${f6(E)}: the outputs are close to the targets.`, `✅ E = ${f6(E)}: outputs targets-ku pakkam.`) : z === 'mid' ? L2(`⚠ E = ${f6(E)}: partly right; training would reduce it further.`, `⚠ E = ${f6(E)}: konjam sari; training innum korakkum.`) : L2(`❌ E = ${f6(E)}: the outputs are far from the targets. This is normal before training: backpropagation (Topics 42–43) fixes it.`, `❌ E = ${f6(E)}: outputs targets-la irundhu dhooram. Training-ku munnaadi idhu normal: backpropagation (Topics 42–43) sari pannum.`)}</div>`;
        const NR = [['h1', zh1, ah1, ''], ['h2', zh2, ah2, ''], ['o1', zo1, ao1, v.t1], ['o2', zo2, ao2, v.t2]];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('neuron', 'neuron')}</th><th>z</th><th>a</th><th>${L2('target', 'target')}</th><th>${L2('error ½(t − a)²', 'error ½(t − a)²')}</th></tr>${NR.map(([nm, zz, aa, t], i) => `<tr class="${i > 1 ? 'cur' : ''}"><td>${nm}</td><td>${f6(zz)}</td><td>${f6(aa)}</td><td>${t === '' ? '—' : t}</td><td>${t === '' ? '—' : f6(0.5 * (t - aa) ** 2)}</td></tr>`).join('')}<tr><td colspan="4"><b>E</b></td><td><b>${f6(E)}</b></td></tr></table>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(x => { x.oninput = go; x.onchange = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The 2-2-2 forward pass with plain Python', kind: 'Data written in the code',
    say: 'Every input, weight, bias and target of the worked network is <b>written into the code</b> as a plain number. The program computes the hidden layer, then the output layer, then the errors, exactly in the order of the hand working. Press <b>Trace step by step</b> and watch each z and a appear.',
    say_tg: 'Worked network-oda ovvoru input, weight, bias, target-um <b>code-laye</b> plain number-aa ezhudhirukku. Program hidden layer, appuram output layer, appuram errors kandupidikkum, hand working-oda adhe order-la. <b>Trace step by step</b> press panni ovvoru z, a-um varradha paarunga.',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x1, x2 = 0.05, 0.10
w1, w2, w3, w4 = 0.15, 0.20, 0.25, 0.30
w5, w6, w7, w8 = 0.40, 0.45, 0.50, 0.55
b1, b2 = 0.35, 0.60
t1, t2 = 0.01, 0.99

z_h1 = w1 * x1 + w2 * x2 + b1
a_h1 = sigmoid(z_h1)
z_h2 = w3 * x1 + w4 * x2 + b1
a_h2 = sigmoid(z_h2)
print("hidden:", round(z_h1, 6), round(a_h1, 6), round(z_h2, 6), round(a_h2, 6))

z_o1 = w5 * a_h1 + w6 * a_h2 + b2
a_o1 = sigmoid(z_o1)
z_o2 = w7 * a_h1 + w8 * a_h2 + b2
a_o2 = sigmoid(z_o2)
print("output:", round(z_o1, 6), round(a_o1, 6), round(z_o2, 6), round(a_o2, 6))

E1 = 0.5 * (t1 - a_o1) ** 2
E2 = 0.5 * (t2 - a_o2) ** 2
print("errors:", round(E1, 6), round(E2, 6), "total:", round(E1 + E2, 6))`,
    vars: [['x1, x2', 'the two inputs', 'given', 'x = (0.05, 0.10)'], ['w1 … w8', 'the eight weights (w1–w4 into the hidden layer, w5–w8 into the output layer)', 'given', 'W(1), W(2)'], ['b1, b2', 'hidden bias and output bias', 'given', '0.35, 0.60'], ['z_h1, z_h2', 'net inputs of the hidden neurons', 'weighted sum of x1, x2 plus b1', '0.3775, 0.3925'], ['a_h1, a_h2', 'outputs of the hidden neurons', '<code>sigmoid(z)</code>', '0.593270, 0.596884'], ['z_o1, z_o2', 'net inputs of the output neurons', 'weighted sum of a_h1, a_h2 plus b2', '1.105906, 1.224921'], ['a_o1, a_o2', 'the network outputs', '<code>sigmoid(z)</code>', '0.751365, 0.772928'], ['E1, E2', 'squared error of each output', '<code>0.5 * (t - a) ** 2</code>', '0.274811, 0.023560']],
    vars_tg: [['rendu inputs', 'kuduthadhu'], ['ettu weights (w1–w4 hidden layer-ku, w5–w8 output layer-ku)', 'kuduthadhu'], ['hidden bias, output bias', 'kuduthadhu'], ['hidden neurons-oda net inputs', 'x1, x2-oda weighted sum + b1'], ['hidden neurons-oda outputs', '<code>sigmoid(z)</code>'], ['output neurons-oda net inputs', 'a_h1, a_h2-oda weighted sum + b2'], ['network outputs', '<code>sigmoid(z)</code>'], ['ovvoru output-oda squared error', '<code>0.5 * (t - a) ** 2</code>']],
    help: { problem: 'Compute the full forward pass and the total squared error of the 2-2-2 network for x = (0.05, 0.10) and t = (0.01, 0.99).',
      formulas: [[R`z = \sum w\,a + b,\quad a = \sigma(z),\quad E = \tfrac12\sum (t - a)^2`, L2s('one neuron, then the error', 'oru neuron, appuram error')]],
      steps: [['Hidden net inputs.', R`z_{h1} = 0.3775,\ z_{h2} = 0.3925`], ['Hidden outputs.', R`a_{h1} = 0.593270,\ a_{h2} = 0.596884`], ['Output net inputs.', R`z_{o1} = 1.105906,\ z_{o2} = 1.224921`], ['Outputs.', R`a_{o1} = 0.751365,\ a_{o2} = 0.772928`], ['Errors.', R`0.274811 + 0.023560 = 0.298371`]],
      answer: 'hidden: 0.3775 0.59327 0.3925 0.596884 · output: 1.105906 0.751365 1.224921 0.772928 · total error 0.298371.',
      tg: { problem: 'x = (0.05, 0.10), t = (0.01, 0.99)-ku 2-2-2 network-oda full forward pass, total squared error kandupidinga.',
        steps: ['Hidden net inputs.', 'Hidden outputs.', 'Output net inputs.', 'Outputs.', 'Errors.'],
        answer: 'hidden: 0.3775 0.59327 0.3925 0.596884 · output: 1.105906 0.751365 1.224921 0.772928 · total error 0.298371.' } } },

  { t: 'numpy: a network as a list of (W, b), one example and a whole batch', kind: 'Library: numpy',
    say: 'The XOR network (hidden unit 1 ≈ OR, hidden unit 2 ≈ AND, output ≈ OR and not AND, with big weights so the sigmoids act almost like steps) is stored as a <b>list of (W, b) pairs</b>. <code>forward</code> handles one example (<code>W @ a + b</code>); <code>forward_batch</code> pushes all four inputs at once (<code>A @ W.T + b</code>). Both give the same answers.',
    say_tg: 'XOR network (hidden unit 1 ≈ OR, hidden unit 2 ≈ AND, output ≈ OR and not AND; periya weights-naala sigmoids kittatthatta steps maadhiri) oru <b>(W, b) pairs list</b>-aa store aagirukku. <code>forward</code> oru example-a handle pannum (<code>W @ a + b</code>); <code>forward_batch</code> naalu inputs-ayum orey thadava anuppum (<code>A @ W.T + b</code>). Rendum adhe answers kudukkum.',
    code: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(network, x):
    a = x
    for W, b in network:
        a = sigmoid(W @ a + b)
    return a

def forward_batch(network, X):
    A = X                       # shape (m, n0): one row per example
    for W, b in network:
        A = sigmoid(A @ W.T + b)
    return A

# XOR network: hidden unit 1 = OR, hidden unit 2 = AND, output = OR and not AND
${PY_XORNET}
for l, (W, b) in enumerate(network, start=1):
    print(f"layer {l}: W {W.shape}, b {b.shape}")

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
print("one at a time:", [round(float(forward(network, x)[0]), 4) for x in X])
Y = forward_batch(network, X)
print("batch shape:", Y.shape)
print("batch output:", Y.ravel().round(4))
print("XOR predicted:", (Y.ravel() > 0.5).astype(int))`,
    vars: [['network', 'the whole network: a list with one (W, b) pair per layer', 'built from W1, b1, W2, b2', '[(W(1), b(1)), (W(2), b(2))]'], ['W, b', 'the weights and biases of the layer handled now', '<code>for W, b in network</code> unpacks each pair', 'W(l), b(l)'], ['a', 'activation of the current layer for one example', '<code>sigmoid(W @ a + b)</code>', 'a(l)'], ['X', 'the 4 XOR inputs, one per row', 'shape (4, 2)', 'A(0)'], ['A', 'activations of the current layer for the whole batch', '<code>sigmoid(A @ W.T + b)</code>', 'A(l), shape (4, n_l)'], ['Y', 'network outputs for the batch', 'last A, shape (4, 1)', 'ŷ ≈ 0, 1, 1, 0']],
    vars_tg: [['mottha network: layer-ku oru (W, b) pair irukura list', 'W1, b1, W2, b2-la irundhu'], ['ippo handle panra layer-oda weights, biases', '<code>for W, b in network</code> ovvoru pair-ayum pirikkum'], ['oru example-ku ippo irukura layer-oda activation', '<code>sigmoid(W @ a + b)</code>'], ['4 XOR inputs, row-ku onnu', 'shape (4, 2)'], ['mottha batch-ku ippo irukura layer-oda activations', '<code>sigmoid(A @ W.T + b)</code>'], ['batch-ku network outputs', 'kadaisi A, shape (4, 1)']],
    help: { problem: 'Show that the 2-2-1 sigmoid network with weights (20, 20 | −10), (20, 20 | −30), (20, −20 | −10) computes XOR.',
      formulas: [[R`A^{(l)} = \sigma(A^{(l-1)} W^{(l)\top} + b^{(l)})`, L2s('a batch through one layer', 'oru layer vazhiya oru batch')]],
      steps: [['Hidden net inputs of the 4 inputs (rows).', R`Z^{(1)} = \begin{pmatrix} -10 & -30 \\ 10 & -10 \\ 10 & -10 \\ 30 & 10 \end{pmatrix}`], ['Sigmoids: σ(10) = 0.999955, σ(−10) = 0.000045.', R`A^{(1)} \approx \begin{pmatrix} 0 & 0 \\ 1 & 0 \\ 1 & 0 \\ 1 & 1 \end{pmatrix}`], ['Output net inputs 20h1 − 20h2 − 10.', R`z^{(2)} \approx (-10,\ 10,\ 10,\ -10)`], ['Outputs.', R`\hat y \approx (0.000045,\ 0.999955,\ 0.999955,\ 0.000045)`]],
      answer: 'Rounded to 4 decimals the outputs are 0, 1, 1, 0: XOR. W1 has shape (2, 2), W2 has shape (1, 2).',
      tg: { problem: '(20, 20 | −10), (20, 20 | −30), (20, −20 | −10) weights irukura 2-2-1 sigmoid network XOR kandupidikkudhu nu kaattunga.',
        steps: ['4 inputs-oda hidden net inputs (rows).', 'Sigmoids: σ(10) = 0.999955, σ(−10) = 0.000045.', 'Output net inputs 20h1 − 20h2 − 10.', 'Outputs.'],
        answer: '4 decimals-ku round panna outputs 0, 1, 1, 0: XOR. W1 shape (2, 2), W2 shape (1, 2).' } } },

  { t: 'Any layer list: shapes, parameters and a forward pass', kind: 'Data typed by the user',
    input: '2 3 1\n0.5 -1.0',
    say: 'You <b>type</b> the layer sizes (first line) and an input vector (second line). The program builds a network with random weights (seed 0, so the numbers repeat), prints every W and b shape with its parameter count, then runs the forward pass and prints z and a of every layer. Change the input box and run again (try <code>3 4 4 2</code> and three numbers).',
    say_tg: 'Layer sizes (first line), oru input vector (second line) neenga <b>type</b> pannunga. Program random weights-oda (seed 0, so numbers thirumba adhe varum) oru network katti, ovvoru W, b shape-um parameter count-oda print pannum, appuram forward pass run panni ovvoru layer-oda z, a print pannum. Input box-a maathi thirumba run pannunga (<code>3 4 4 2</code>, moonu numbers try pannunga).',
    code: `import numpy as np

sizes = [int(s) for s in input("Layer sizes (e.g. 2 3 1): ").split()]
x = np.array([float(v) for v in input("Input vector: ").split()])
if len(x) != sizes[0]:
    print("The input needs", sizes[0], "numbers")
else:
    rng = np.random.default_rng(0)
    network = []
    for n_in, n_out in zip(sizes[:-1], sizes[1:]):
        W = rng.normal(0, 1, size=(n_out, n_in)).round(2)
        b = np.zeros(n_out)
        network.append((W, b))
    total = 0
    for l, (W, b) in enumerate(network, start=1):
        total += W.size + b.size
        print(f"W{l} shape {W.shape}, b{l} shape {b.shape}, params {W.size + b.size}")
    print("total parameters:", total)
    a = x
    for l, (W, b) in enumerate(network, start=1):
        z = W @ a + b
        a = 1 / (1 + np.exp(-z))
        print(f"layer {l}: z = {z.round(4)}, a = {a.round(4)}")`,
    vars: [['sizes', 'the layer sizes typed by the user', '<code>int(s)</code> for each word of the first line', 'n_0, n_1, …, n_L'], ['x', 'the input vector', 'second line, converted to floats', 'a(0)'], ['n_in, n_out', 'sizes of two neighbouring layers', '<code>zip(sizes[:-1], sizes[1:])</code>', 'n_{l−1}, n_l'], ['W', 'random weights of one layer', '<code>rng.normal(0, 1, size=(n_out, n_in))</code>', 'W(l): n_l × n_{l−1}'], ['total', 'number of parameters', 'adds W.size + b.size for every layer', 'Σ n_l(n_{l−1} + 1)'], ['z, a', 'net input and activation of the current layer', '<code>W @ a + b</code>, then the sigmoid', 'z(l), a(l)']],
    vars_tg: [['user type panna layer sizes', 'first line-oda ovvoru word-kkum <code>int(s)</code>'], ['input vector', 'second line, floats-aa maathi'], ['pakkathu pakkathu irukura rendu layers-oda sizes', '<code>zip(sizes[:-1], sizes[1:])</code>'], ['oru layer-oda random weights', '<code>rng.normal(0, 1, size=(n_out, n_in))</code>'], ['parameters ennikkai', 'ovvoru layer-kkum W.size + b.size add pannum'], ['ippo irukura layer-oda net input, activation', '<code>W @ a + b</code>, appuram sigmoid']],
    help: { problem: 'For sizes 2 3 1 and x = (0.5, −1.0), list the shapes, count the parameters and run the forward pass with the printed weights.',
      formulas: [[R`\#\theta = \sum_l n_l(n_{l-1} + 1)`, L2s('parameters', 'parameters')]],
      steps: [['Shapes.', R`W^{(1)}: 3 \times 2,\ b^{(1)}: 3,\quad W^{(2)}: 1 \times 3,\ b^{(2)}: 1`], ['Parameters.', R`9 + 4 = 13`], ['Seed-0 weights: W(1) rows (0.13, −0.13), (0.64, 0.10), (−0.54, 0.36); biases 0.', R`z^{(1)} = (0.195,\ 0.22,\ -0.63)`], ['Sigmoids.', R`a^{(1)} = (0.5486,\ 0.5548,\ 0.3475)`], ['W(2) = (1.30, 0.95, −0.70).', R`z^{(2)} = 0.997,\ a^{(2)} = 0.7305`]],
      answer: '13 parameters; output a(2) = 0.7305.',
      tg: { problem: 'Sizes 2 3 1, x = (0.5, −1.0)-ku shapes list panni, parameters ennunga, print aana weights-oda forward pass run pannunga.',
        steps: ['Shapes.', 'Parameters.', 'Seed-0 weights: W(1) rows (0.13, −0.13), (0.64, 0.10), (−0.54, 0.36); biases 0.', 'Sigmoids.', 'W(2) = (1.30, 0.95, −0.70).'],
        answer: '13 parameters; output a(2) = 0.7305.' } } },

  { t: 'scikit-learn MLPClassifier: XOR and make_moons vs a single layer', kind: 'Library: scikit-learn, matplotlib',
    say: 'A <b>Perceptron</b> (single layer) and an <b>MLPClassifier</b> with one hidden layer of 2 units both try XOR. Then <b>LogisticRegression</b> (no hidden layer) and a 2-8-1 MLP are fitted on 200 noisy moon points, and both decision regions are drawn. This loads scikit-learn and matplotlib: press <b>Run</b> (a few seconds), not Trace.',
    say_tg: '<b>Perceptron</b> (single layer), 2 units-oda oru hidden layer irukura <b>MLPClassifier</b> rendum XOR try pannum. Appuram <b>LogisticRegression</b> (hidden layer illa), 2-8-1 MLP 200 noisy moon points-la fit aagi, rendu decision regions-um varaiyapadum. Idhu scikit-learn, matplotlib load pannum: Trace illa, <b>Run</b> press pannunga (konjam seconds).',
    code: `import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.linear_model import Perceptron, LogisticRegression
from sklearn.neural_network import MLPClassifier

# 1. XOR: a single layer fails, one hidden layer solves it
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([0, 1, 1, 0])
single = Perceptron(max_iter=1000, random_state=0).fit(X, y)
mlp = MLPClassifier(hidden_layer_sizes=(2,), activation="tanh", solver="lbfgs",
                    random_state=1, max_iter=2000).fit(X, y)
print("XOR single layer :", single.predict(X), "accuracy", single.score(X, y))
print("XOR one hidden(2):", mlp.predict(X), "accuracy", mlp.score(X, y))
print("hidden W shape   :", mlp.coefs_[0].T.shape, " output W shape:", mlp.coefs_[1].T.shape)

# 2. make_moons: compare the decision boundaries
Xm, ym = make_moons(n_samples=200, noise=0.25, random_state=0)
lin = LogisticRegression().fit(Xm, ym)
net = MLPClassifier(hidden_layer_sizes=(8,), activation="tanh", solver="lbfgs",
                    random_state=1, max_iter=5000).fit(Xm, ym)
print("moons logistic (no hidden layer):", round(lin.score(Xm, ym), 3))
print("moons MLP, 8 hidden units      :", round(net.score(Xm, ym), 3))

xx, yy = np.meshgrid(np.linspace(-2, 3, 200), np.linspace(-1.5, 2, 200))
grid = np.c_[xx.ravel(), yy.ravel()]
fig, axes = plt.subplots(1, 2, figsize=(10, 4))
for ax, model, name in [(axes[0], lin, "single layer: one straight line"),
                        (axes[1], net, "MLP 2-8-1: a curved boundary")]:
    zz = model.predict(grid).reshape(xx.shape)
    ax.contourf(xx, yy, zz, alpha=0.25, cmap="coolwarm")
    ax.scatter(Xm[:, 0], Xm[:, 1], c=ym, cmap="coolwarm", s=15, edgecolors="k")
    ax.set_title(name)
plt.tight_layout()
plt.show()`,
    vars: [['single', 'a single-layer Perceptron', '<code>Perceptron().fit(X, y)</code>', 'one line'], ['mlp', 'a 2-2-1 network', '<code>hidden_layer_sizes=(2,)</code>', 'two hidden lines'], ['mlp.coefs_[0]', 'hidden weights, stored as (n0, n1)', 'transpose to get W(1)', 'W(1)ᵀ'], ['lin', 'logistic regression: no hidden layer', '<code>LogisticRegression().fit</code>', 'linear boundary'], ['net', 'a 2-8-1 network on the moons', '<code>hidden_layer_sizes=(8,)</code>', 'curved boundary'], ['grid', 'every point of a 200 × 200 grid', '<code>np.c_[xx.ravel(), yy.ravel()]</code>', 'where to colour'], ['zz', 'predicted class at every grid point', '<code>model.predict(grid)</code>', 'decision regions']],
    vars_tg: [['single-layer Perceptron', '<code>Perceptron().fit(X, y)</code>'], ['2-2-1 network', '<code>hidden_layer_sizes=(2,)</code>'], ['hidden weights, (n0, n1)-aa store aagum', 'W(1) kidaikka transpose pannunga'], ['logistic regression: hidden layer illa', '<code>LogisticRegression().fit</code>'], ['moons-la 2-8-1 network', '<code>hidden_layer_sizes=(8,)</code>'], ['200 × 200 grid-oda ovvoru point', '<code>np.c_[xx.ravel(), yy.ravel()]</code>'], ['ovvoru grid point-layum predicted class', '<code>model.predict(grid)</code>']],
    help: { problem: 'Compare a single-layer model with a one-hidden-layer network on XOR and on make_moons.',
      formulas: [[R`\text{accuracy} = \frac{\#\text{correct}}{\#\text{examples}}`, L2s('fraction classified correctly', 'sariyaa classify aana fraction')]],
      steps: [['XOR, Perceptron: predicts [0 0 0 0].', R`2/4 = 0.5`], ['XOR, MLP 2-2-1: predicts [0 1 1 0].', R`4/4 = 1.0`], ['Shapes printed.', R`W^{(1)}: (2, 2),\ W^{(2)}: (1, 2)`], ['Moons, 200 points.', R`\text{logistic } 0.83 \ \text{vs MLP } 0.96`]],
      answer: 'The hidden layer lifts XOR from 0.5 to 1.0 and the moons from 0.83 to 0.96; the plot shows a straight boundary vs a curved one.',
      tg: { problem: 'XOR, make_moons-la single-layer model-a oru-hidden-layer network-oda compare pannunga.',
        steps: ['XOR, Perceptron: [0 0 0 0] predict pannum.', 'XOR, MLP 2-2-1: [0 1 1 0] predict pannum.', 'Print aana shapes.', 'Moons, 200 points.'],
        answer: 'Hidden layer XOR-a 0.5-la irundhu 1.0-ku, moons-a 0.83-la irundhu 0.96-ku yetthudhu; plot straight boundary vs curved boundary kaattum.' } } },

  { t: 'Real world: the admission office as a 2-3-1 network', kind: 'Real-world problem: numpy, scikit-learn',
    say: 'The story of slide 1 in code. First the office <b>by hand</b>: three clerks (step units) and the principal decide three applicants. Then 300 past applicants decided by the office are used to <b>train</b> two models on 200 of them: a single layer (logistic regression) and a 2-3-1 MLP. On the other 100 the single layer reaches only 0.75 because the admit region is a triangle; the network with 3 hidden units reaches 0.97. Press <b>Run</b>.',
    say_tg: 'Slide 1-oda kadhai code-la. Modhalla office <b>kaila</b>: moonu clerks (step units), principal moonu applicants-a decide pannuvaanga. Appuram office decide panna 300 pazhaya applicants-la 200-a vechu rendu models <b>train</b> aagum: single layer (logistic regression), 2-3-1 MLP. Matha 100-la admit region triangle-naala single layer 0.75 dhaan; 3 hidden units network 0.97. <b>Run</b> press pannunga.',
    code: `import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

def step(z):
    return (z >= 0).astype(int)

# the office by hand: 3 clerks (hidden units) and the principal (output unit)
W_clerk = np.array([[1, 1],     # A: maths + physics >= 100
                    [-1, 1],    # B: maths - physics <= 40
                    [1, -1]])   # C: physics - maths <= 40
b_clerk = np.array([-100, 40, 40])
w_prin = np.array([1, 1, 1])    # principal: all three clerks must say yes
b_prin = -2.5

def office(marks):
    h = step(marks @ W_clerk.T + b_clerk)
    return step(h @ w_prin + b_prin), h

for m in [[70, 50], [95, 20], [40, 45]]:
    y, h = office(np.array(m))
    print(m, "clerks:", h, "principal:", "Admit" if y == 1 else "Reject")

# 300 past applicants decided by the office
rng = np.random.default_rng(7)
marks = rng.integers(30, 101, size=(300, 2))
decision = office(marks)[0]
print("admitted:", decision.sum(), "of", len(decision))
Xs = (marks - 65) / 20                      # scale the marks
lin = LogisticRegression().fit(Xs[:200], decision[:200])
mlp = MLPClassifier(hidden_layer_sizes=(3,), activation="tanh", solver="lbfgs",
                    random_state=0, max_iter=5000).fit(Xs[:200], decision[:200])
print("single layer test accuracy:", round(lin.score(Xs[200:], decision[200:]), 2))
print("2-3-1 network test accuracy:", round(mlp.score(Xs[200:], decision[200:]), 2))`,
    vars: [['W_clerk', 'weights of the 3 clerks, one row each', 'written from the three rules', 'W(1): 3 × 2'], ['b_clerk', 'the cut-offs of the clerks', '−100, 40, 40', 'b(1)'], ['h', 'the three ticks (hidden outputs)', '<code>step(marks @ W_clerk.T + b_clerk)</code>', 'a(1)'], ['w_prin, b_prin', 'the principal: all three yes', '(1, 1, 1), −2.5', 'W(2), b(2)'], ['marks', '300 random applicants', '<code>rng.integers(30, 101, size=(300, 2))</code>', 'X'], ['decision', 'the office decision for each applicant', '<code>office(marks)[0]</code>', 'labels'], ['Xs', 'scaled marks (about −1.75 to 1.75)', '<code>(marks - 65) / 20</code>', 'inputs for training']],
    vars_tg: [['3 clerks-oda weights, ovvorutharukkum oru row', 'moonu rules-la irundhu ezhudhinadhu'], ['clerks-oda cut-offs', '−100, 40, 40'], ['moonu ticks (hidden outputs)', '<code>step(marks @ W_clerk.T + b_clerk)</code>'], ['principal: moonum yes', '(1, 1, 1), −2.5'], ['300 random applicants', '<code>rng.integers(30, 101, size=(300, 2))</code>'], ['ovvoru applicant-kkum office decision', '<code>office(marks)[0]</code>'], ['scale aana marks (kittatthatta −1.75 to 1.75)', '<code>(marks - 65) / 20</code>']],
    help: { problem: 'Decide Kavya (70, 50), Arjun (95, 20) and Meena (40, 45) with the clerk network, then compare a single layer and a 2-3-1 network trained on the office decisions.',
      formulas: [[R`h = \text{step}(W^{(1)} m + b^{(1)}),\quad y = \text{step}(h_A + h_B + h_C - 2.5)`, L2s('the office network', 'office network')]],
      steps: [['Kavya.', R`h = (1, 1, 1),\ 3 - 2.5 = 0.5 \ge 0 \Rightarrow \text{Admit}`], ['Arjun.', R`h = (1, 0, 1),\ 2 - 2.5 < 0 \Rightarrow \text{Reject}`], ['Meena.', R`h = (0, 1, 1),\ 2 - 2.5 < 0 \Rightarrow \text{Reject}`], ['Training data.', R`208 \text{ of } 300 \text{ admitted}`], ['Test accuracy on the last 100.', R`\text{single layer } 0.75,\quad 2\text{-}3\text{-}1 \ 0.97`]],
      answer: 'Admit, Reject, Reject; the single layer gets 0.75 and the 2-3-1 network 0.97 on new applicants.',
      tg: { problem: 'Clerk network vechu Kavya (70, 50), Arjun (95, 20), Meena (40, 45)-a decide panni, office decisions-la train aana single layer-um 2-3-1 network-um compare pannunga.',
        steps: ['Kavya.', 'Arjun.', 'Meena.', 'Training data.', 'Kadaisi 100-la test accuracy.'],
        answer: 'Admit, Reject, Reject; pudhu applicants-la single layer 0.75, 2-3-1 network 0.97.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
W = np.zeros((3, 2))
x = np.ones(2)
print((W @ x + 1).shape)`, opts: ['(3,)', '(2,)', '(3, 2)'], ans: '(3,)',
    why: 'W is 3 × 2 and x has 2 entries, so W @ x has 3 entries: one net input per neuron of the layer. Adding 1 keeps the shape.',
    why_tg: 'W 3 × 2, x-la 2 entries, so W @ x-la 3 entries: layer-oda neuron-ku oru net input. 1 add panna shape maaradhu.' },
  { lv: 'b', code: `import math
print(round(1 / (1 + math.exp(-0)), 2))`, opts: ['0.5', '0.0', '1.0'], ans: '0.5',
    why: 'e^0 = 1, so σ(0) = 1 / (1 + 1) = 0.5. A neuron with net input 0 sits exactly in the middle of the sigmoid.',
    why_tg: 'e^0 = 1, so σ(0) = 1 / (1 + 1) = 0.5. Net input 0 irukura neuron sigmoid-oda sariyaa naduvula irukkum.' },
  { lv: 'b', code: `sizes = [2, 3, 1]
print(sum(n * (m + 1) for m, n in zip(sizes, sizes[1:])))`, opts: ['13', '9', '6'], ans: '13',
    why: 'zip pairs (2, 3) and (3, 1): 3 × (2 + 1) = 9 and 1 × (3 + 1) = 4. Total 13 parameters (weights + biases).',
    why_tg: 'zip (2, 3), (3, 1) jodigal pannum: 3 × (2 + 1) = 9, 1 × (3 + 1) = 4. Mottham 13 parameters (weights + biases).' },
  { lv: 'a', code: `import numpy as np
X = np.ones((4, 2))
W = np.ones((3, 2))
print((X @ W.T).shape)`, opts: ['(4, 3)', '(3, 4)', '(4, 2)'], ans: '(4, 3)',
    why: 'A batch of 4 examples (rows) through a layer of 3 neurons: (4 × 2)(2 × 3) = 4 × 3, one row of 3 net inputs per example.',
    why_tg: '4 examples batch (rows) 3 neurons layer vazhiya: (4 × 2)(2 × 3) = 4 × 3, example-ku 3 net inputs irukura oru row.' },
  { lv: 'a', code: `import numpy as np
W1 = np.array([[1.0, -1.0], [-1.0, 1.0]])
x = np.array([3.0, 1.0])
print(np.maximum(0, W1 @ x))`, opts: ['[2. 0.]', '[ 2. -2.]', '[3. 1.]'], ans: '[2. 0.]',
    why: 'W1 @ x = (3 − 1, −3 + 1) = (2, −2). ReLU keeps positive values and turns negatives into 0: [2. 0.]. Each hidden unit answers "which side of my line?".',
    why_tg: 'W1 @ x = (3 − 1, −3 + 1) = (2, −2). ReLU positive values-a vechu negatives-a 0 aakkum: [2. 0.]. Ovvoru hidden unit-um "en line-oda endha pakkam?" nu answer pannum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'In the worked 2-2-2 network (x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35) find the <b>net input z<sub>h1</sub></b>.', ans: 0.3775, tol: 0.0005, unit: '', hint: 'w1·x1 + w2·x2 + b1.',
    trap: v => Math.abs(v - 0.0275) < 0.0006 ? 'You forgot the bias b1 = 0.35.' : Math.abs(v - 0.5933) < 0.001 ? 'That is a_h1 (after the sigmoid). The net input is before the sigmoid.' : '',
    steps: [['Weighted sum.', R`0.15 \times 0.05 + 0.20 \times 0.10 = 0.0275`], ['Add the bias.', R`0.0275 + 0.35 = 0.3775`]], answer: 'z_h1 = 0.3775',
    tg: { q: 'Worked 2-2-2 network-la (x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35) <b>net input z<sub>h1</sub></b> kandupidinga.', hint: 'w1·x1 + w2·x2 + b1.', steps: ['Weighted sum.', 'Bias add pannunga.'], answer: 'z_h1 = 0.3775', trap: 'Bias b1 = 0.35-a marandhuteenga.' } },
  { lv: 'b', q: 'Find the hidden output <b>a<sub>h1</sub> = σ(0.3775)</b> (4 decimals).', ans: 0.5933, tol: 0.0005, unit: '', hint: 'σ(z) = 1 / (1 + e^(−z)); e^(−0.3775) = 0.685573.',
    trap: v => Math.abs(v - 0.3775) < 0.0006 ? 'That is z itself. Apply the sigmoid.' : Math.abs(v - 0.4067) < 0.001 ? 'You computed σ(−z) = 1 − σ(z). Use e to the power −z in the denominator.' : '',
    steps: [['Exponential.', R`e^{-0.3775} = 0.685573`], ['Sigmoid.', R`\frac{1}{1.685573} = 0.593270`]], answer: 'a_h1 = 0.5933',
    tg: { q: 'Hidden output <b>a<sub>h1</sub> = σ(0.3775)</b> kandupidinga (4 decimals).', hint: 'σ(z) = 1 / (1 + e^(−z)); e^(−0.3775) = 0.685573.', steps: ['Exponential.', 'Sigmoid.'], answer: 'a_h1 = 0.5933', trap: 'Adhu z dhaan. Sigmoid podunga.' } },
  { lv: 'b', q: 'How many <b>parameters</b> (weights + biases) does a <b>3-4-2</b> network have?', ans: 26, tol: 0, unit: 'parameters', hint: 'Σ n_l (n_{l−1} + 1).',
    trap: v => v === 20 ? 'That counts only the weights (12 + 8). Add one bias per hidden and output neuron (4 + 2).' : v === 24 ? 'Count the biases of the neurons, not of the inputs: 4 × (3 + 1) + 2 × (4 + 1).' : '',
    steps: [['Hidden layer.', R`4 \times (3 + 1) = 16`], ['Output layer.', R`2 \times (4 + 1) = 10`], ['Total.', R`16 + 10 = 26`]], answer: '26 parameters',
    tg: { q: '<b>3-4-2</b> network-ku evlo <b>parameters</b> (weights + biases)?', hint: 'Σ n_l (n_{l−1} + 1).', steps: ['Hidden layer.', 'Output layer.', 'Mottham.'], answer: '26 parameters', trap: 'Weights mattum (12 + 8) ennirukeenga. Ovvoru hidden, output neuron-ukkum oru bias add pannunga (4 + 2).' } },
  { lv: 'a', q: 'With a<sub>h1</sub> = 0.593270, a<sub>h2</sub> = 0.596884, w5 = 0.40, w6 = 0.45, b2 = 0.60, find the output <b>a<sub>o1</sub></b> (4 decimals).', ans: 0.7514, tol: 0.0005, unit: '', hint: 'First z_o1 = w5·a_h1 + w6·a_h2 + b2, then the sigmoid.',
    trap: v => Math.abs(v - 1.1059) < 0.001 ? 'That is z_o1. Apply the sigmoid to get a_o1.' : Math.abs(v - 0.6604) < 0.002 ? 'You used the inputs x1, x2 instead of the hidden outputs.' : '',
    steps: [['Net input.', R`0.40(0.593270) + 0.45(0.596884) + 0.60 = 1.105906`], ['Sigmoid.', R`\frac{1}{1 + e^{-1.105906}} = \frac{1}{1.330911} = 0.751365`]], answer: 'a_o1 = 0.7514',
    tg: { q: 'a<sub>h1</sub> = 0.593270, a<sub>h2</sub> = 0.596884, w5 = 0.40, w6 = 0.45, b2 = 0.60-oda output <b>a<sub>o1</sub></b> kandupidinga (4 decimals).', hint: 'Modhalla z_o1 = w5·a_h1 + w6·a_h2 + b2, appuram sigmoid.', steps: ['Net input.', 'Sigmoid.'], answer: 'a_o1 = 0.7514', trap: 'Adhu z_o1. a_o1 kidaikka sigmoid podunga.' } },
  { lv: 'a', q: 'Outputs a<sub>o1</sub> = 0.751365, a<sub>o2</sub> = 0.772928; targets 0.01, 0.99. Find <b>E<sub>total</sub> = Σ ½(t − a)²</b>.', ans: 0.2984, tol: 0.0005, unit: '', hint: 'Square each gap, halve it, add.',
    trap: v => Math.abs(v - 0.5967) < 0.001 ? 'You forgot the ½.' : Math.abs(v - 0.2748) < 0.001 ? 'That is E_o1 only. Add E_o2 = 0.023560.' : '',
    steps: [['Output 1.', R`\tfrac12(0.01 - 0.751365)^2 = 0.274811`], ['Output 2.', R`\tfrac12(0.99 - 0.772928)^2 = 0.023560`], ['Total.', R`0.298371`]], answer: 'E_total = 0.2984',
    tg: { q: 'Outputs a<sub>o1</sub> = 0.751365, a<sub>o2</sub> = 0.772928; targets 0.01, 0.99. <b>E<sub>total</sub> = Σ ½(t − a)²</b> kandupidinga.', hint: 'Ovvoru gap-ayum square panni, paadhi panni, add pannunga.', steps: ['Output 1.', 'Output 2.', 'Mottham.'], answer: 'E_total = 0.2984', trap: '½-a marandhuteenga.' } },
  { lv: 'a', q: 'Two hidden sigmoid units and an output that subtracts them: bump(x) = σ(10(x − 0.3)) − σ(10(x − 0.7)). Find <b>bump(0.5)</b>.', ans: 0.7616, tol: 0.0005, unit: '', hint: 'σ(2) − σ(−2).',
    trap: v => Math.abs(v - 0.8808) < 0.001 ? 'That is the first unit only. Subtract σ(−2) = 0.119203.' : '',
    steps: [['First unit.', R`\sigma(2) = 0.880797`], ['Second unit.', R`\sigma(-2) = 0.119203`], ['Output.', R`0.880797 - 0.119203 = 0.761594`]], answer: 'bump(0.5) = 0.7616',
    tg: { q: 'Rendu hidden sigmoid units, avangala subtract pannura output: bump(x) = σ(10(x − 0.3)) − σ(10(x − 0.7)). <b>bump(0.5)</b> kandupidinga.', hint: 'σ(2) − σ(−2).', steps: ['First unit.', 'Second unit.', 'Output.'], answer: 'bump(0.5) = 0.7616', trap: 'Adhu first unit mattum. σ(−2) = 0.119203-a kazhinga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Hidden layer of the worked network', q: 'x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, w3 = 0.25, w4 = 0.30, b1 = 0.35, sigmoid. Fill the hidden layer, box by box (4 decimals are enough).',
    steps: [{ l: 'Net input of h1:', pre: R`z_{h1} =`, ans: 0.3775, tol: 0.0005, hint: '0.15(0.05) + 0.20(0.10) + 0.35.' },
      { l: 'Output of h1:', pre: R`a_{h1} = \sigma(z_{h1}) =`, ans: 0.59327, tol: 0.0005, hint: '1 / (1 + e^(−0.3775)).' },
      { l: 'Net input of h2:', pre: R`z_{h2} =`, ans: 0.3925, tol: 0.0005, hint: '0.25(0.05) + 0.30(0.10) + 0.35.' },
      { l: 'Output of h2:', pre: R`a_{h2} = \sigma(z_{h2}) =`, ans: 0.596884, tol: 0.0005, hint: '1 / (1 + e^(−0.3925)).' }],
    answer: 'z_h1 = 0.3775, a_h1 = 0.593270, z_h2 = 0.3925, a_h2 = 0.596884.',
    tg: { t: 'Worked network-oda hidden layer', q: 'x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, w3 = 0.25, w4 = 0.30, b1 = 0.35, sigmoid. Hidden layer-a box by box fill pannunga (4 decimals podhum).',
      steps: ['h1 net input:', 'h1 output:', 'h2 net input:', 'h2 output:'],
      hints: ['0.15(0.05) + 0.20(0.10) + 0.35.', '1 / (1 + e^(−0.3775)).', '0.25(0.05) + 0.30(0.10) + 0.35.', '1 / (1 + e^(−0.3925)).'], answer: 'z_h1 = 0.3775, a_h1 = 0.593270, z_h2 = 0.3925, a_h2 = 0.596884.' } },
  { lv: 'a', t: 'Output layer and error', q: 'a_h1 = 0.593270, a_h2 = 0.596884, w5 = 0.40, w6 = 0.45, w7 = 0.50, w8 = 0.55, b2 = 0.60, targets 0.01, 0.99, sigmoid.',
    steps: [{ l: 'Net input of o1:', pre: R`z_{o1} =`, ans: 1.105906, tol: 0.001, hint: '0.40(0.593270) + 0.45(0.596884) + 0.60.' },
      { l: 'Output of o1:', pre: R`a_{o1} =`, ans: 0.751365, tol: 0.0005, hint: '1 / (1 + e^(−1.105906)).' },
      { l: 'Net input of o2:', pre: R`z_{o2} =`, ans: 1.224921, tol: 0.001, hint: '0.50(0.593270) + 0.55(0.596884) + 0.60.' },
      { l: 'Output of o2:', pre: R`a_{o2} =`, ans: 0.772928, tol: 0.0005, hint: '1 / (1 + e^(−1.224921)).' },
      { l: 'Total error:', pre: R`E_{\text{total}} =`, ans: 0.298371, tol: 0.0005, hint: '½(0.01 − a_o1)² + ½(0.99 − a_o2)².' }],
    answer: 'z_o1 = 1.105906, a_o1 = 0.751365, z_o2 = 1.224921, a_o2 = 0.772928, E = 0.298371.',
    tg: { t: 'Output layer, error', q: 'a_h1 = 0.593270, a_h2 = 0.596884, w5 = 0.40, w6 = 0.45, w7 = 0.50, w8 = 0.55, b2 = 0.60, targets 0.01, 0.99, sigmoid.',
      steps: ['o1 net input:', 'o1 output:', 'o2 net input:', 'o2 output:', 'Mottha error:'],
      hints: ['0.40(0.593270) + 0.45(0.596884) + 0.60.', '1 / (1 + e^(−1.105906)).', '0.50(0.593270) + 0.55(0.596884) + 0.60.', '1 / (1 + e^(−1.224921)).', '½(0.01 − a_o1)² + ½(0.99 − a_o2)².'], answer: 'z_o1 = 1.105906, a_o1 = 0.751365, z_o2 = 1.224921, a_o2 = 0.772928, E = 0.298371.' } },
  { lv: 'a', t: 'The XOR step network for input (1, 1)', q: 'h1 = step(x1 + x2 − 0.5), h2 = step(x1 + x2 − 1.5), y = step(h1 − h2 − 0.5), with step(z) = 1 if z > 0 else 0. Input x = (1, 1).',
    steps: [{ l: 'Net input of h1:', pre: R`z_1 =`, ans: 1.5, tol: 0.001, hint: '1 + 1 − 0.5.' },
      { l: 'Output of h1:', pre: R`h_1 =`, ans: 1, tol: 0, hint: '1.5 > 0.' },
      { l: 'Net input of h2:', pre: R`z_2 =`, ans: 0.5, tol: 0.001, hint: '1 + 1 − 1.5.' },
      { l: 'Output of h2:', pre: R`h_2 =`, ans: 1, tol: 0, hint: '0.5 > 0.' },
      { l: 'Net input of the output:', pre: R`z_{\text{out}} =`, ans: -0.5, tol: 0.001, hint: 'h1 − h2 − 0.5 = 1 − 1 − 0.5.' },
      { l: 'Network output:', pre: R`y =`, ans: 0, tol: 0, hint: '−0.5 is not > 0. XOR(1, 1) = 0.' }],
    answer: 'z1 = 1.5, h1 = 1, z2 = 0.5, h2 = 1, z_out = −0.5, y = 0 = XOR(1, 1).',
    tg: { t: 'Input (1, 1)-ku XOR step network', q: 'h1 = step(x1 + x2 − 0.5), h2 = step(x1 + x2 − 1.5), y = step(h1 − h2 − 0.5); step(z) = z > 0-na 1, illa-na 0. Input x = (1, 1).',
      steps: ['h1 net input:', 'h1 output:', 'h2 net input:', 'h2 output:', 'Output net input:', 'Network output:'],
      hints: ['1 + 1 − 0.5.', '1.5 > 0.', '1 + 1 − 1.5.', '0.5 > 0.', 'h1 − h2 − 0.5 = 1 − 1 − 0.5.', '−0.5, 0-a vida periyadhu illa. XOR(1, 1) = 0.'], answer: 'z1 = 1.5, h1 = 1, z2 = 0.5, h2 = 1, z_out = −0.5, y = 0 = XOR(1, 1).' } },
];

/* ---------- Try it yourself ---------- */
const MZ_NET = `[(np.array([[0.15, 0.20], [0.25, 0.30]]), np.array([0.35, 0.35])), (np.array([[0.40, 0.45], [0.50, 0.55]]), np.array([0.60, 0.60]))]`;
const XOR_NET = `[(np.array([[20.0, 20.0], [20.0, 20.0]]), np.array([-10.0, -30.0])), (np.array([[20.0, -20.0]]), np.array([-10.0]))]`;
const XOR_XS = `np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)`;
const OFFICE_IN1 = `4
70 50
95 20
40 45
60 60`;
const OFFICE_IN2 = `3
50 50
90 49
30 65`;

const TRYIT = [
  { label: 'Basic', title: 'One neuron: weighted sum, bias, sigmoid', task: 'Complete <code>neuron(w, b, x)</code>: return σ(w·x + b) for Python lists <code>w</code> and <code>x</code> of the same length (use <code>math.exp</code>). The program prints a<sub>h1</sub> of the worked network. The checks also call it with other numbers.',
    starter: `import math

def neuron(w, b, x):
    # z = sum of w[i] * x[i], plus b; then return 1 / (1 + e^(-z))
    return 0

print("a_h1 =", round(neuron([0.15, 0.20], 0.35, [0.05, 0.10]), 4))`, input: '',
    tests: [['a_h1 of the worked network = 0.5933', "abs(neuron([0.15, 0.20], 0.35, [0.05, 0.10]) - 0.593270) < 1e-5"], ['other numbers: σ(1·0 + 1·0 − 1) = 0.2689', "abs(neuron([1, 1], -1, [0, 0]) - 0.268941) < 1e-5"], ['three inputs: σ(0.5·2 − 1·1 + 0.25·4 + 0) = σ(1) = 0.7311', "abs(neuron([0.5, -1, 0.25], 0, [2, 1, 4]) - 0.731059) < 1e-5"], ['prints a_h1 = 0.5933', /a_h1 = 0\.5933/]],
    hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; return 1 / (1 + math.exp(-z))',
    sol: `import math

def neuron(w, b, x):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 / (1 + math.exp(-z))

print("a_h1 =", round(neuron([0.15, 0.20], 0.35, [0.05, 0.10]), 4))`,
    tg: { task: '<code>neuron(w, b, x)</code>-a complete pannunga: orey length irukura Python lists <code>w</code>, <code>x</code>-ku σ(w·x + b) return pannanum (<code>math.exp</code> use pannunga). Program worked network-oda a<sub>h1</sub> print pannum. Checks vera numbers-oda-um call pannum.', plan: 'zip(w, x) vechu products-a add pannunga → b add → 1 / (1 + math.exp(-z)) return.', hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; return 1 / (1 + math.exp(-z))' } },

  { label: 'Basic', title: 'One whole layer with numpy', task: 'Write <code>layer_forward(W, b, a)</code> that returns the activation of a whole layer, σ(W a + b), using numpy (<code>@</code> and <code>np.exp</code>). It must work for any W of shape (n_out, n_in).',
    starter: `import numpy as np

def layer_forward(W, b, a):
    # z = W @ a + b, then the sigmoid of every entry
    return a

W1 = np.array([[0.15, 0.20], [0.25, 0.30]])
b1 = np.array([0.35, 0.35])
x = np.array([0.05, 0.10])
print("a1 =", layer_forward(W1, b1, x).round(6))`, input: '',
    tests: [['hidden layer of the worked network', "np.allclose(layer_forward(np.array([[0.15, 0.20], [0.25, 0.30]]), np.array([0.35, 0.35]), np.array([0.05, 0.10])), [0.593270, 0.596884], atol=1e-6)"], ['a 3 × 2 layer gives 3 outputs', "np.shape(layer_forward(np.ones((3, 2)), np.zeros(3), np.array([1.0, -1.0]))) == (3,)"], ['other numbers: W = [[2, 0], [0, -1]], b = [0, 1], a = [1, 3] → σ(2), σ(−2)', "np.allclose(layer_forward(np.array([[2.0, 0.0], [0.0, -1.0]]), np.array([0.0, 1.0]), np.array([1.0, 3.0])), [0.880797, 0.119203], atol=1e-6)"], ['prints a1 = [0.59327  0.596884]', /a1 = \[0\.59327\s+0\.596884\]/]],
    hint: 'z = W @ a + b; return 1 / (1 + np.exp(-z))',
    sol: `import numpy as np

def layer_forward(W, b, a):
    z = W @ a + b
    return 1 / (1 + np.exp(-z))

W1 = np.array([[0.15, 0.20], [0.25, 0.30]])
b1 = np.array([0.35, 0.35])
x = np.array([0.05, 0.10])
print("a1 =", layer_forward(W1, b1, x).round(6))`,
    tg: { task: 'Oru mottha layer-oda activation σ(W a + b)-a numpy-la (<code>@</code>, <code>np.exp</code>) return pannura <code>layer_forward(W, b, a)</code> ezhudhunga. Endha (n_out, n_in) shape W-kkum work aaganum.', plan: 'W @ a + b → z; 1 / (1 + np.exp(-z)) return. Loop venaam: numpy ella entries-kkum orey thadava pannum.', hint: 'z = W @ a + b; return 1 / (1 + np.exp(-z))' } },

  { label: 'Basic', title: 'Shapes and parameter count from the layer sizes', task: 'Write <code>shapes(sizes)</code> returning the list of W shapes as tuples <code>(n_out, n_in)</code>, and <code>count_params(sizes)</code> returning the total number of weights and biases. Example: <code>shapes([2, 3, 1]) == [(3, 2), (1, 3)]</code>, <code>count_params([2, 3, 1]) == 13</code>.',
    starter: `def shapes(sizes):
    # one tuple (n_out, n_in) for every pair of neighbouring layers
    return []

def count_params(sizes):
    # sum of n_out * (n_in + 1)
    return 0

print(shapes([2, 3, 1]), count_params([2, 3, 1]))
print(count_params([784, 128, 64, 10]))`, input: '',
    tests: [['shapes([2, 3, 1]) = [(3, 2), (1, 3)]', "shapes([2, 3, 1]) == [(3, 2), (1, 3)]"], ['shapes([4, 5, 3, 2])', "shapes([4, 5, 3, 2]) == [(5, 4), (3, 5), (2, 3)]"], ['count_params([2, 3, 1]) = 13', "count_params([2, 3, 1]) == 13"], ['count_params([784, 128, 64, 10]) = 109386', "count_params([784, 128, 64, 10]) == 109386"], ['count_params([3, 4, 2]) = 26', "count_params([3, 4, 2]) == 26"]],
    hint: 'pairs = zip(sizes[:-1], sizes[1:]) gives (n_in, n_out); shapes: [(n_out, n_in) ...]; params: sum(n_out * (n_in + 1) ...)',
    sol: `def shapes(sizes):
    return [(n_out, n_in) for n_in, n_out in zip(sizes[:-1], sizes[1:])]

def count_params(sizes):
    return sum(n_out * (n_in + 1) for n_in, n_out in zip(sizes[:-1], sizes[1:]))

print(shapes([2, 3, 1]), count_params([2, 3, 1]))
print(count_params([784, 128, 64, 10]))`,
    tg: { task: 'W shapes-a <code>(n_out, n_in)</code> tuples list-aa return pannura <code>shapes(sizes)</code>, mottha weights + biases ennikkai return pannura <code>count_params(sizes)</code> ezhudhunga. Example: <code>shapes([2, 3, 1]) == [(3, 2), (1, 3)]</code>, <code>count_params([2, 3, 1]) == 13</code>.', plan: 'zip(sizes[:-1], sizes[1:]) pakkathu layers jodigal (n_in, n_out) kudukkum → shape (n_out, n_in) → params n_out × (n_in + 1), sum.', hint: 'pairs = zip(sizes[:-1], sizes[1:]) (n_in, n_out) kudukkum; shapes: [(n_out, n_in) ...]; params: sum(n_out * (n_in + 1) ...)' } },

  { label: 'Challenge', title: 'Build a network for any list of layer sizes', task: 'Write <code>init_network(sizes, seed=0)</code>: return a list of <code>(W, b)</code> pairs, one per layer with weights, where W has shape <b>(n_out, n_in)</b> with small random numbers <code>rng.normal(0, 0.1, size=(n_out, n_in))</code> from <code>rng = np.random.default_rng(seed)</code>, and b is <code>np.zeros(n_out)</code>.',
    starter: `import numpy as np

def init_network(sizes, seed=0):
    rng = np.random.default_rng(seed)
    network = []
    # for every pair (n_in, n_out) of neighbouring sizes:
    #     W of shape (n_out, n_in), b of zeros, append (W, b)
    return network

net = init_network([2, 3, 1])
for W, b in net:
    print(W.shape, b.shape)`, input: '',
    tests: [['[2, 3, 1] gives 2 layers', "len(init_network([2, 3, 1])) == 2"], ['W shapes (3, 2) and (1, 3)', "[W.shape for W, b in init_network([2, 3, 1])] == [(3, 2), (1, 3)]"], ['biases are zeros of length n_out', "len(init_network([4, 5, 3])) == 2 and all(b.shape == (W.shape[0],) and not b.any() for W, b in init_network([4, 5, 3]))"], ['same seed → same weights', "len(init_network([2, 2])) == 1 and np.array_equal(init_network([2, 2], 5)[0][0], init_network([2, 2], 5)[0][0])"], ['small weights (|w| < 1)', "len(init_network([3, 4, 2])) == 2 and all(np.abs(W).max() < 1 for W, b in init_network([3, 4, 2]))"], ['prints (3, 2) (3,)', /\(3, 2\) \(3,\)/]],
    hint: 'for n_in, n_out in zip(sizes[:-1], sizes[1:]): W = rng.normal(0, 0.1, size=(n_out, n_in)); network.append((W, np.zeros(n_out)))',
    sol: `import numpy as np

def init_network(sizes, seed=0):
    rng = np.random.default_rng(seed)
    network = []
    for n_in, n_out in zip(sizes[:-1], sizes[1:]):
        W = rng.normal(0, 0.1, size=(n_out, n_in))
        b = np.zeros(n_out)
        network.append((W, b))
    return network

net = init_network([2, 3, 1])
for W, b in net:
    print(W.shape, b.shape)`,
    tg: { task: '<code>init_network(sizes, seed=0)</code> ezhudhunga: weights irukura layer-ku oru <code>(W, b)</code> pair list return pannanum; W shape <b>(n_out, n_in)</b>, <code>rng = np.random.default_rng(seed)</code>-la irundhu <code>rng.normal(0, 0.1, size=(n_out, n_in))</code> chinna random numbers; b = <code>np.zeros(n_out)</code>.', plan: 'zip(sizes[:-1], sizes[1:]) mela loop → ovvoru jodi-kkum W (n_out, n_in), b zeros → (W, b) append → list return.', hint: 'for n_in, n_out in zip(sizes[:-1], sizes[1:]): W = rng.normal(0, 0.1, size=(n_out, n_in)); network.append((W, np.zeros(n_out)))' } },

  { label: 'Challenge', title: 'The forward pass for any network', task: 'Write <code>forward(network, x)</code> for a network stored as a list of <code>(W, b)</code> pairs. Return the <b>list of all activations</b> <code>[x, a1, …, aL]</code> (sigmoid in every layer). The program prints the outputs of the worked 2-2-2 network.',
    starter: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(network, x):
    activations = [x]
    # for each (W, b): z = W @ a + b, a = sigmoid(z), append a
    return activations

${PY_MZ}
acts = forward(network, x)
print(len(acts), acts[-1].round(6))`, input: '',
    tests: [['3 activations for the 2-2-2 network', `len(forward(${MZ_NET}, np.array([0.05, 0.10]))) == 3`], ['hidden layer (0.593270, 0.596884)', `len(forward(${MZ_NET}, np.array([0.05, 0.10]))) == 3 and np.allclose(forward(${MZ_NET}, np.array([0.05, 0.10]))[1], [0.593270, 0.596884], atol=1e-6)`], ['output (0.751365, 0.772928)', `len(forward(${MZ_NET}, np.array([0.05, 0.10]))) == 3 and np.allclose(forward(${MZ_NET}, np.array([0.05, 0.10]))[2], [0.751365, 0.772928], atol=1e-6)`], ['XOR network at (0, 1) gives ≈ 1', `len(forward(${XOR_NET}, np.array([0.0, 1.0]))) == 3 and forward(${XOR_NET}, np.array([0.0, 1.0]))[-1][0] > 0.99`], ['prints 3 [0.751365 0.772928]', /3 \[0\.751365 0\.772928\]/]],
    hint: 'a = x; for W, b in network: a = sigmoid(W @ a + b); activations.append(a)',
    sol: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward(network, x):
    a = x
    activations = [a]
    for W, b in network:
        z = W @ a + b
        a = sigmoid(z)
        activations.append(a)
    return activations

${PY_MZ}
acts = forward(network, x)
print(len(acts), acts[-1].round(6))`,
    tg: { task: '<code>(W, b)</code> pairs list-aa store aana network-ku <code>forward(network, x)</code> ezhudhunga. <b>Ella activations list</b> <code>[x, a1, …, aL]</code> return pannanum (ella layer-layum sigmoid). Program worked 2-2-2 network-oda outputs print pannum.', plan: 'a = x → network mela loop: z = W @ a + b, a = sigmoid(z), activations-la append → list return.', hint: 'a = x; for W, b in network: a = sigmoid(W @ a + b); activations.append(a)' } },

  { label: 'Challenge', title: 'Vectorised: a whole batch at once', task: 'Write <code>forward_batch(network, X)</code> where X has <b>one example per row</b> (shape (m, n0)). Return the output matrix of shape (m, n_L) using <code>A @ W.T + b</code> in each layer, <b>without a loop over the examples</b>. The program runs the four XOR inputs.',
    starter: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward_batch(network, X):
    A = X
    # for each (W, b): A = sigmoid(A @ W.T + b)
    return A

${PY_XORNET}
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
Y = forward_batch(network, X)
print(Y.shape, (Y.ravel() > 0.5).astype(int))`, input: '',
    tests: [['XOR batch gives shape (4, 1)', `np.shape(forward_batch(${XOR_NET}, ${XOR_XS})) == (4, 1)`], ['XOR outputs ≈ 0, 1, 1, 0', `np.shape(forward_batch(${XOR_NET}, ${XOR_XS})) == (4, 1) and np.allclose(forward_batch(${XOR_NET}, ${XOR_XS}).ravel(), [0, 1, 1, 0], atol=1e-3)`], ['worked network, 2 rows: same as one at a time', `np.shape(forward_batch(${MZ_NET}, np.array([[0.05, 0.10], [0.05, 0.10]]))) == (2, 2) and np.allclose(forward_batch(${MZ_NET}, np.array([[0.05, 0.10], [0.05, 0.10]])), [[0.751365, 0.772928]] * 2, atol=1e-6)`], ['prints (4, 1) [0 1 1 0]', /\(4, 1\) \[0 1 1 0\]/]],
    hint: 'for W, b in network: A = sigmoid(A @ W.T + b)',
    sol: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def forward_batch(network, X):
    A = X
    for W, b in network:
        A = sigmoid(A @ W.T + b)
    return A

${PY_XORNET}
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
Y = forward_batch(network, X)
print(Y.shape, (Y.ravel() > 0.5).astype(int))`,
    tg: { task: 'X-la <b>row-ku oru example</b> (shape (m, n0)) irukura <code>forward_batch(network, X)</code> ezhudhunga. Ovvoru layer-layum <code>A @ W.T + b</code> use panni (m, n_L) shape output matrix return pannanum, <b>examples mela loop illaama</b>. Program naalu XOR inputs-a run pannum.', plan: 'A = X → layers mela mattum loop: A = sigmoid(A @ W.T + b) → A return. W.T yen-na rows examples, columns neurons.', hint: 'for W, b in network: A = sigmoid(A @ W.T + b)' } },

  { label: 'Real-world', title: 'The admission office decides', story: 'The Coimbatore college office from slide 1 wants a small program. The clerk types how many applicants, then one line per applicant with the Maths and Physics marks. Clerk A checks M + P ≥ 100, clerk B checks M − P ≤ 40, clerk C checks P − M ≤ 40; the principal admits only if all three say yes.',
    task: 'Complete <code>office(m, p)</code>: compute the three clerks as step units (<code>1 if z >= 0 else 0</code>) with weights/biases (1, 1, −100), (−1, 1, 40), (1, −1, 40), then the principal step(hA + hB + hC − 2.5); return 1 (admit) or 0. The program prints Admit / Reject per applicant and <code>Admitted: k of n</code>.',
    starter: `def step(z):
    return 1 if z >= 0 else 0

def office(m, p):
    # three clerks (hidden units), then the principal (output unit)
    return 1

n = int(input())
admitted = 0
for i in range(n):
    m, p = map(int, input().split())
    y = office(m, p)
    admitted += y
    print(m, p, "Admit" if y == 1 else "Reject")
print("Admitted:", admitted, "of", n)`, input: OFFICE_IN1,
    tests: [['Arjun (95, 20) is rejected', "office(95, 20) == 0"], ['Kavya (70, 50) is admitted', "office(70, 50) == 1"], ['Meena (40, 45) is rejected', "office(40, 45) == 0"], ['edge: (50, 50) → M + P = 100 is admitted', "office(50, 50) == 1 and office(30, 90) == 0"], ['4 applicants: Admitted: 2 of 4', /Admitted: 2 of 4/], ['other applicants: Admitted: 1 of 3', /90 49 Reject[\s\S]*Admitted: 1 of 3/, OFFICE_IN2]],
    hint: 'hA = step(m + p - 100); hB = step(-m + p + 40); hC = step(m - p + 40); return step(hA + hB + hC - 2.5)',
    sol: `def step(z):
    return 1 if z >= 0 else 0

def office(m, p):
    hA = step(1 * m + 1 * p - 100)
    hB = step(-1 * m + 1 * p + 40)
    hC = step(1 * m - 1 * p + 40)
    return step(hA + hB + hC - 2.5)

n = int(input())
admitted = 0
for i in range(n):
    m, p = map(int, input().split())
    y = office(m, p)
    admitted += y
    print(m, p, "Admit" if y == 1 else "Reject")
print("Admitted:", admitted, "of", n)`,
    tg: { story: 'Slide 1-oda Coimbatore college office oru chinna program kekkudhu. Clerk evlo applicants nu type pannuvaaru, appuram applicant-ku oru line-la Maths, Physics marks. Clerk A M + P ≥ 100, clerk B M − P ≤ 40, clerk C P − M ≤ 40 check pannuvaanga; moonum yes-na mattum principal admit pannuvaaru.',
      task: '<code>office(m, p)</code>-a complete pannunga: weights/biases (1, 1, −100), (−1, 1, 40), (1, −1, 40)-oda moonu clerks-a step units-aa (<code>1 if z >= 0 else 0</code>) kandupidichu, appuram principal step(hA + hB + hC − 2.5); 1 (admit) illa 0 return. Program applicant-ku Admit / Reject, <code>Admitted: k of n</code> print pannum.',
      plan: 'Ovvoru clerk-um: weighted sum + bias → step. Appuram principal: moonu ticks sum − 2.5 → step → return.', hint: 'hA = step(m + p - 100); hB = step(-m + p + 40); hC = step(m - p + 40); return step(hA + hB + hC - 2.5)' } },

  { label: 'Project', title: 'A tiny feed-forward network toolkit', story: 'Put the whole topic together into one small library, like the core of a real neural-network package: <b>build</b> a network from a list of sizes, <b>run</b> a batch forward, <b>predict</b> classes, <b>measure</b> the error and <b>count</b> the parameters. Then use it on the worked 2-2-2 network and on XOR.',
    task: 'Complete <code>init_network(sizes, seed)</code> (W of shape (n_out, n_in) from <code>rng.normal(0, 0.1, …)</code>, b zeros), <code>forward_batch(network, X)</code> (rows = examples, sigmoid in every layer), <code>predict(network, X)</code> (1 where the output &gt; 0.5, else 0, as int), <code>total_error(Y, T)</code> = ½ Σ (T − Y)² over all entries, and <code>count_params(network)</code> (sum of W.size + b.size). The report at the bottom is given.',
    starter: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def init_network(sizes, seed=0):
    rng = np.random.default_rng(seed)
    return []

def forward_batch(network, X):
    return X

def predict(network, X):
    return np.zeros(len(X), dtype=int)

def total_error(Y, T):
    return 0.0

def count_params(network):
    return 0

# report
${PY_MZ}
Y = forward_batch(network, np.array([x]))
print("2-2-2 output:", Y.round(6), "E =", round(total_error(Y, np.array([[0.01, 0.99]])), 6))
print("2-2-2 parameters:", count_params(network))
${PY_XORNET}
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
print("XOR predictions:", predict(network, X).ravel())
net = init_network([2, 8, 1], seed=1)
print("new 2-8-1 network, shapes:", [W.shape for W, b in net], "parameters:", count_params(net))`,
    sol: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def init_network(sizes, seed=0):
    rng = np.random.default_rng(seed)
    network = []
    for n_in, n_out in zip(sizes[:-1], sizes[1:]):
        network.append((rng.normal(0, 0.1, size=(n_out, n_in)), np.zeros(n_out)))
    return network

def forward_batch(network, X):
    A = X
    for W, b in network:
        A = sigmoid(A @ W.T + b)
    return A

def predict(network, X):
    return (forward_batch(network, X) > 0.5).astype(int)

def total_error(Y, T):
    return 0.5 * np.sum((T - Y) ** 2)

def count_params(network):
    return sum(W.size + b.size for W, b in network)

# report
${PY_MZ}
Y = forward_batch(network, np.array([x]))
print("2-2-2 output:", Y.round(6), "E =", round(total_error(Y, np.array([[0.01, 0.99]])), 6))
print("2-2-2 parameters:", count_params(network))
${PY_XORNET}
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
print("XOR predictions:", predict(network, X).ravel())
net = init_network([2, 8, 1], seed=1)
print("new 2-8-1 network, shapes:", [W.shape for W, b in net], "parameters:", count_params(net))`,
    input: '',
    tests: [['E of the worked network = 0.298371', `abs(float(total_error(forward_batch(${MZ_NET}, np.array([[0.05, 0.10]])), np.array([[0.01, 0.99]]))) - 0.298371) < 1e-5`], ['other error: Y = [[0.5]], T = [[1.0]] → 0.125', "abs(float(total_error(np.array([[0.5]]), np.array([[1.0]]))) - 0.125) < 1e-9"], ['XOR predictions 0, 1, 1, 0', `np.array_equal(np.ravel(predict(${XOR_NET}, ${XOR_XS})), [0, 1, 1, 0])`], ['init_network([2, 8, 1]) shapes (8, 2), (1, 8)', "[np.shape(W) for W, b in init_network([2, 8, 1], 1)] == [(8, 2), (1, 8)]"], ['count_params: 2-2-2 → 12, 2-8-1 → 33', `count_params(${MZ_NET}) == 12 and count_params(init_network([2, 8, 1], 1)) == 33`], ['batch shape: 3 examples through 2-8-1 → (3, 1)', "np.shape(forward_batch(init_network([2, 8, 1], 1), np.zeros((3, 2)))) == (3, 1)"], ['report: E = 0.298371', /E = 0\.298371/]],
    hint: 'init: loop over zip(sizes[:-1], sizes[1:]). forward_batch: A = sigmoid(A @ W.T + b). predict: (forward_batch(...) > 0.5).astype(int). total_error: 0.5 * np.sum((T - Y) ** 2). count_params: sum(W.size + b.size ...).',
    tg: { story: 'Mottha topic-ayum oru chinna library-aa serunga, real neural-network package-oda core maadhiri: sizes list-la irundhu network <b>build</b>, batch forward <b>run</b>, classes <b>predict</b>, error <b>measure</b>, parameters <b>count</b>. Appuram adha worked 2-2-2 network-layum XOR-layum use pannunga.',
      task: '<code>init_network(sizes, seed)</code> (W shape (n_out, n_in), <code>rng.normal(0, 0.1, …)</code>, b zeros), <code>forward_batch(network, X)</code> (rows = examples, ella layer-layum sigmoid), <code>predict(network, X)</code> (output &gt; 0.5-na 1, illa-na 0, int-aa), <code>total_error(Y, T)</code> = ella entries mela ½ Σ (T − Y)², <code>count_params(network)</code> (W.size + b.size sum) — ellathaiyum complete pannunga. Keezha report kuduthirukku.',
      plan: '(1) init: zip jodigal, W (n_out, n_in), b zeros. (2) forward_batch: layers mela loop, A @ W.T + b, sigmoid. (3) predict: forward_batch > 0.5 → int. (4) total_error: 0.5 × sum of squares. (5) count_params: W.size + b.size sum.', hint: 'init: zip(sizes[:-1], sizes[1:]) mela loop. forward_batch: A = sigmoid(A @ W.T + b). predict: (forward_batch(...) > 0.5).astype(int). total_error: 0.5 * np.sum((T - Y) ** 2). count_params: sum(W.size + b.size ...).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /shapes \(\d+,\s*\d*\) and \(\d+,\s*\d*\) not aligned|matmul: Input operand \d+ has a mismatch/, en: '<b>Shape mismatch in a matrix product.</b> For one example use <code>W @ a</code> with W of shape (n_out, n_in) and a of length n_in. For a batch with one example per row use <code>A @ W.T</code>. Print <code>W.shape</code> and <code>a.shape</code> to see which one is the wrong way round.', tg: '<b>Matrix product-la shape mismatch.</b> Oru example-ku <code>W @ a</code>, W shape (n_out, n_in), a length n_in. Row-ku oru example irukura batch-ku <code>A @ W.T</code>. Endha onnu thalaikeezha nu paakka <code>W.shape</code>, <code>a.shape</code> print pannunga.' },
  { code: /\bW\s*\*\s*(a|x|X|A)\b/, en: '<code>W * a</code> is <b>element-wise</b> multiplication (with broadcasting), not the weighted sum. The net input of a layer is the matrix product <code>W @ a</code> (or <code>np.dot(W, a)</code>).', tg: '<code>W * a</code> <b>element-wise</b> multiplication (broadcasting-oda), weighted sum illa. Layer-oda net input matrix product <code>W @ a</code> (illa <code>np.dot(W, a)</code>).' },
  { err: /only (length-1|size-1) arrays can be converted/, en: '<code>math.exp</code> works on one number only. For a numpy array of net inputs use <code>np.exp(-z)</code>, which works on every entry at once.', tg: '<code>math.exp</code> oru number-ku mattum dhaan. Net inputs numpy array-ku <code>np.exp(-z)</code> use pannunga; adhu ovvoru entry-kkum orey thadava work aagum.' },
  { code: /size\s*=\s*\(\s*n_in\s*,\s*n_out\s*\)/, en: 'W must have shape <b>(n_out, n_in)</b>: one row per neuron of the new layer, one column per input. <code>(n_in, n_out)</code> is the transposed (scikit-learn style) matrix.', tg: 'W shape <b>(n_out, n_in)</b>-aa irukkanum: pudhu layer-oda neuron-ku oru row, input-ku oru column. <code>(n_in, n_out)</code> transposed (scikit-learn style) matrix.' },
  { err: /too many values to unpack|not enough values to unpack|cannot unpack/, en: 'The network must be a <b>list of (W, b) pairs</b>, e.g. <code>[(W1, b1), (W2, b2)]</code>, so that <code>for W, b in network:</code> can unpack each layer.', tg: 'Network oru <b>(W, b) pairs list</b>-aa irukkanum, e.g. <code>[(W1, b1), (W2, b2)]</code>; appo dhaan <code>for W, b in network:</code> ovvoru layer-ayum pirikka mudiyum.' },
  { code: /1\s*\/\s*\(\s*1\s*\+\s*(np|math)\.exp\(\s*z\s*\)\s*\)/, en: 'The sigmoid is <code>1 / (1 + np.exp(-z))</code>, with a <b>minus</b> sign. <code>np.exp(z)</code> gives σ(−z) = 1 − σ(z): every output is flipped.', tg: 'Sigmoid <code>1 / (1 + np.exp(-z))</code>, <b>minus</b> sign-oda. <code>np.exp(z)</code> σ(−z) = 1 − σ(z) kudukkum: ella output-um thirumbidum.' },
  { code: /for\s+W\s*,\s*b\s+in[\s\S]*W\s*@\s*x\b/, en: 'Inside the layer loop the input of the next layer is the <b>previous activation</b> <code>a</code>, not <code>x</code>. Set <code>a = x</code> before the loop and use <code>z = W @ a + b</code> inside it.', tg: 'Layer loop-kulla adutha layer-oda input <b>munnaadi activation</b> <code>a</code>, <code>x</code> illa. Loop-ku munnaadi <code>a = x</code> vechu, ulla <code>z = W @ a + b</code> use pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a multi-layer feed-forward neural network.', co: 'CO5', k: 'K1',
      a: 'A <b>multi-layer feed-forward network</b> is a network of neurons arranged in layers: an input layer, one or more <b>hidden layers</b> and an output layer. Each neuron of layer l receives the outputs of layer l − 1, computes a weighted sum plus bias and applies an activation function. Signals flow only from input to output; there are no loops or backward connections.',
      tg: { q: 'Multi-layer feed-forward neural network define pannunga.', a: 'Layers (input, hidden, output), ovvoru neuron-um weighted sum + bias + activation, signals input → output mattum, loop illa: indha moonu points ezhudhunga.' } },
    { q: 'What is a hidden layer? Why is it called "hidden"?', co: 'CO5', k: 'K1',
      a: 'A hidden layer is a layer of neurons between the input and output layers. It is called hidden because its outputs are neither given as inputs nor compared with targets: the training data never says what a hidden unit should output. Hidden units learn intermediate features (e.g. each draws one line for XOR).',
      tg: { q: 'Hidden layer na enna? Yen "hidden" nu solraanga?', a: 'Input-output naduvula irukura layer; adhoda outputs-ku data-la target illa, veliya theriyaadhu. XOR-la ovvoru hidden unit-um oru line nu example kudunga.' } },
    { q: 'Why can a single-layer perceptron not realise the XOR function?', co: 'CO5', k: 'K2',
      a: 'A single perceptron outputs 1 on one side of a straight line w1x1 + w2x2 + b = 0. XOR needs 1 at (0,1) and (1,0) and 0 at (0,0) and (1,1). The conditions b ≤ 0, w1 + w2 + b ≤ 0, w1 + b > 0, w2 + b > 0 contradict (adding the last two gives w1 + w2 + b > −b ≥ 0). So XOR is not linearly separable.',
      tg: { q: 'Single-layer perceptron yen XOR-a pannaadhu?', a: 'Oru perceptron = oru straight line. Naalu inequalities ezhudhi contradiction kaattunga: XOR linearly separable illa.' } },
    { q: 'Write the forward-pass equations of layer l of a feed-forward network.', co: 'CO5', k: 'K1',
      a: `${tex(R`z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)},\qquad a^{(l)} = f(z^{(l)}),\qquad a^{(0)} = x,\ \hat y = a^{(L)}`)} where W<sup>(l)</sup> is the weight matrix, b<sup>(l)</sup> the bias vector, z<sup>(l)</sup> the net input and f the activation function.`,
      tg: { q: 'Layer l-oda forward-pass equations ezhudhunga.', a: 'z = W a + b, a = f(z), a(0) = x, ŷ = a(L); ovvoru symbol-um enna nu oru line.' } },
    { q: 'What is the shape of the weight matrix W⁽ˡ⁾? Justify.', co: 'CO5', k: 'K2',
      a: 'W<sup>(l)</sup> has shape <b>n<sub>l</sub> × n<sub>l−1</sub></b>. Entry w<sub>ij</sub> is the weight into neuron i of layer l from neuron j of layer l − 1, so there is one row per neuron of layer l and one column per input from layer l − 1. Size check: (n<sub>l</sub> × n<sub>l−1</sub>)(n<sub>l−1</sub> × 1) = n<sub>l</sub> × 1 = size of z<sup>(l)</sup>.',
      tg: { q: 'W⁽ˡ⁾ shape enna? Justify pannunga.', a: 'n_l × n_{l−1}: row = indha layer neuron, column = munnaadi layer input. Size check product ezhudhunga.' } },
    { q: 'How many weights and biases does a 4-5-3 network have?', co: 'CO5', k: 'K3',
      a: 'Hidden layer: 5 × 4 = 20 weights + 5 biases = 25. Output layer: 3 × 5 = 15 weights + 3 biases = 18. <b>Total 43 parameters</b> (35 weights, 8 biases).',
      tg: { q: '4-5-3 network-ku evlo weights, biases?', a: 'Ovvoru layer-kkum n_l(n_{l−1} + 1): 25 + 18 = 43.' } },
    { q: 'For x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35, find the net input and output of a sigmoid hidden neuron.', co: 'CO5', k: 'K3',
      a: `${tex(R`z = 0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`)}, ${tex(R`a = \frac{1}{1 + e^{-0.3775}} = \frac{1}{1.685573} = 0.593270`)}.`,
      tg: { q: 'x = (0.05, 0.10), w1 = 0.15, w2 = 0.20, b1 = 0.35-ku sigmoid hidden neuron-oda net input, output kandupidinga.', a: 'Weighted sum + bias = 0.3775; sigmoid = 0.593270. e^{−z} value-um ezhudhunga.' } },
    { q: 'Why must the hidden units use a non-linear activation function?', co: 'CO5', k: 'K2',
      a: 'With a linear activation, two layers collapse into one: W<sup>(2)</sup>(W<sup>(1)</sup>x + b<sup>(1)</sup>) + b<sup>(2)</sup> = (W<sup>(2)</sup>W<sup>(1)</sup>)x + (W<sup>(2)</sup>b<sup>(1)</sup> + b<sup>(2)</sup>), which is again a single linear layer. Any depth of linear layers can only draw a straight boundary, so XOR and other non-linear problems stay unsolved.',
      tg: { q: 'Hidden units yen non-linear activation use pannanum?', a: 'Linear layers multiply aagi oru linear layer aagidum: collapse equation ezhudhunga; appo straight boundary mattum.' } },
    { q: 'State the universal approximation theorem.', co: 'CO5', k: 'K1',
      a: 'A feed-forward network with a single hidden layer containing a finite but sufficient number of neurons with a non-linear (e.g. sigmoid) activation and a linear output can approximate any continuous function on a compact (closed, bounded) subset of ℝ<sup>n</sup> to any desired accuracy (Cybenko 1989, Hornik 1991). It does not say how many units are needed or how to train them.',
      tg: { q: 'Universal approximation theorem sollunga.', a: 'Oru hidden layer, podhumaana non-linear units, linear output → bounded region-la endha continuous function-um approximate. Evlo units, epdi train nu sollaadhu nu kooda ezhudhunga.' } },
    { q: 'Distinguish between feed-forward and recurrent networks.', co: 'CO5', k: 'K2',
      a: '<b>Feed-forward:</b> connections go only from one layer to the next, no cycles; the output depends only on the current input (e.g. MLP). <b>Recurrent:</b> connections form loops (outputs fed back as inputs), so the network has memory of earlier inputs (used for sequences such as speech or text).',
      tg: { q: 'Feed-forward, recurrent networks vithiyaasam sollunga.', a: 'Feed-forward: cycle illa, ippo input mattum. Recurrent: loop irukku, munnaadi inputs memory. Oru example ovvonnukkum.' } },
    { q: 'What does the notation "2-3-1 network" mean? How many layers does it have?', co: 'CO5', k: 'K2',
      a: '2 input units, 3 hidden neurons in one hidden layer, 1 output neuron. It has 3 layers of units but only <b>2 layers of weights</b> (W<sup>(1)</sup> 3 × 2 and W<sup>(2)</sup> 1 × 3), so it is usually called a two-layer network (the input layer does no computation).',
      tg: { q: '"2-3-1 network" na enna? Evlo layers?', a: '2 inputs, 3 hidden, 1 output; 3 unit layers, 2 weight layers (input layer compute pannaadhu). Shapes-um ezhudhunga.' } },
    { q: 'Write the sigmoid function and its derivative in terms of its output.', co: 'CO5', k: 'K1',
      a: `${tex(R`\sigma(z) = \frac{1}{1 + e^{-z}},\qquad \sigma'(z) = \sigma(z)\,(1 - \sigma(z)) = a(1 - a)`)}. Maximum slope 0.25 at z = 0; e.g. for a<sub>o1</sub> = 0.751365 the slope is 0.186816.`,
      tg: { q: 'Sigmoid function, adhoda derivative-a output vechu ezhudhunga.', a: 'σ = 1/(1 + e^{−z}), σ\' = a(1 − a); max 0.25 at z = 0; oru number example.' } },
    { q: 'What is a forward pass?', co: 'CO5', k: 'K1',
      a: 'The forward pass computes the network output from an input by evaluating the layers in order: for l = 1 … L, z<sup>(l)</sup> = W<sup>(l)</sup>a<sup>(l−1)</sup> + b<sup>(l)</sup> and a<sup>(l)</sup> = f(z<sup>(l)</sup>), starting from a<sup>(0)</sup> = x. It is used for prediction and is the first step of every training iteration (before the error and the backward pass).',
      tg: { q: 'Forward pass na enna?', a: 'Input-la irundhu layers order-la output kandupidikkuradhu; prediction-ku, training-oda first step-ku use aagum.' } },
    { q: 'Why is the delta rule not enough to train a multi-layer network?', co: 'CO5', k: 'K2',
      a: 'The delta rule updates a weight using (target − output) of the neuron it feeds. Hidden neurons have no target value, so their error is unknown. Backpropagation solves this by propagating the output errors backwards through the weights with the chain rule to obtain an error term for each hidden neuron.',
      tg: { q: 'Multi-layer network-a train panna delta rule yen podhaadhu?', a: 'Delta rule-ku neuron target venum; hidden units-ku target illa → backpropagation chain rule-aal errors-a pinnaadi anuppum.' } },
    { q: 'In a 2-2-1 step network for XOR, what do the two hidden units compute?', co: 'CO5', k: 'K2',
      a: 'h1 = step(x1 + x2 − 0.5) computes <b>OR</b> (the line x1 + x2 = 0.5); h2 = step(x1 + x2 − 1.5) computes <b>AND</b> (the line x1 + x2 = 1.5). The output y = step(h1 − h2 − 0.5) = h1 AND NOT h2 = XOR. In (h1, h2) space the four points become linearly separable.',
      tg: { q: 'XOR-ku 2-2-1 step network-la rendu hidden units enna kandupidikkum?', a: 'h1 = OR line, h2 = AND line, output = h1 AND NOT h2. Equations ezhudhunga.' } },
    { q: 'Write the vectorised (batch) form of one layer and give the shape of the result.', co: 'CO5', k: 'K2',
      a: `With one example per row, A<sup>(l−1)</sup> of shape m × n<sub>l−1</sub>: ${tex(R`Z^{(l)} = A^{(l-1)} W^{(l)\top} + b^{(l)},\quad A^{(l)} = f(Z^{(l)})`)}; shape (m × n<sub>l−1</sub>)(n<sub>l−1</sub> × n<sub>l</sub>) = <b>m × n<sub>l</sub></b>. The bias row is broadcast to every row.`,
      tg: { q: 'Oru layer-oda vectorised (batch) form ezhudhi result shape sollunga.', a: 'Z = A Wᵀ + b, shape m × n_l; bias ovvoru row-kkum broadcast.' } },
    { q: 'What kind of decision regions can be formed with 0, 1 and 2 hidden layers of threshold units?', co: 'CO5', k: 'K2',
      a: '<b>0 hidden layers:</b> a half-plane (straight-line boundary). <b>1 hidden layer:</b> intersections of half-planes, i.e. convex regions (open or closed). <b>2 hidden layers:</b> unions of convex regions, i.e. arbitrary regions (even non-convex or disconnected).',
      tg: { q: '0, 1, 2 hidden layers threshold units-aal enna maadhiri decision regions varum?', a: '0: half-plane; 1: convex region; 2: endha region-um (convex regions union).' } },
    { q: 'The outputs of a network are 0.751365 and 0.772928 and the targets are 0.01 and 0.99. Find the total squared error E = Σ ½(t − a)².', co: 'CO5', k: 'K3',
      a: `${tex(R`\tfrac12(0.01 - 0.751365)^2 = 0.274811,\quad \tfrac12(0.99 - 0.772928)^2 = 0.023560`)}; <b>E = 0.298371</b>.`,
      tg: { q: 'Outputs 0.751365, 0.772928, targets 0.01, 0.99. E = Σ ½(t − a)² kandupidinga.', a: 'Rendu terms thani thaniyaa, appuram add: 0.298371.' } },
    { q: 'What is meant by a fully connected (dense) layer?', co: 'CO5', k: 'K1',
      a: 'A layer in which every neuron is connected to every neuron (output) of the previous layer. Its weights form a full n<sub>l</sub> × n<sub>l−1</sub> matrix, giving n<sub>l</sub>(n<sub>l−1</sub> + 1) parameters with the biases. Example: a 3 → 4 dense layer has 4 × 3 = 12 weights and 4 biases.',
      tg: { q: 'Fully connected (dense) layer na enna?', a: 'Ovvoru neuron-um munnaadi layer-oda ella neurons-oda-um connect; full matrix; parameter count example.' } },
    { q: 'What is the role of the bias in a hidden neuron?', co: 'CO5', k: 'K2',
      a: 'The bias shifts the neuron\'s line (decision boundary) away from the origin: the neuron fires when w·x > −b. Without biases every hidden line would pass through the origin; e.g. the XOR hidden units need b = −0.5 and −1.5 to place their lines between the points.',
      tg: { q: 'Hidden neuron-la bias-oda vela enna?', a: 'Bias line-a origin-la irundhu nagatthum; illaama ella lines-um origin vazhiya pogum. XOR example (−0.5, −1.5).' } },
  ],
  partB: [
    { q: 'With a neat diagram explain the architecture of a multi-layer feed-forward neural network. Introduce the notation (layers, W⁽ˡ⁾, b⁽ˡ⁾, z⁽ˡ⁾, a⁽ˡ⁾) and write the forward-pass equations in scalar and matrix form.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Diagram</b> <span class="mk">3 marks</span> Input layer (x1 … xn), one or more hidden layers, output layer; every neuron of a layer connected to every neuron of the next; arrows only forward; biases shown.</li>
        <li><b>Description</b> <span class="mk">3 marks</span> Input layer only distributes x; hidden layers extract features; output layer gives ŷ. Feed-forward = no cycles, no intra-layer links. Depth = number of weight layers, width = neurons per layer.</li>
        <li><b>Notation</b> <span class="mk">3 marks</span> Layers 0 … L, n<sub>l</sub> neurons; w<sub>ij</sub><sup>(l)</sup> into neuron i of layer l from neuron j of layer l − 1; W<sup>(l)</sup> is n<sub>l</sub> × n<sub>l−1</sub>; b<sup>(l)</sup>, z<sup>(l)</sup>, a<sup>(l)</sup> are n<sub>l</sub>-vectors.</li>
        <li><b>Equations</b> <span class="mk">4 marks</span> Scalar: z<sub>i</sub><sup>(l)</sup> = Σ<sub>j</sub> w<sub>ij</sub><sup>(l)</sup> a<sub>j</sub><sup>(l−1)</sup> + b<sub>i</sub><sup>(l)</sup>, a<sub>i</sub><sup>(l)</sup> = f(z<sub>i</sub><sup>(l)</sup>). Matrix: z<sup>(l)</sup> = W<sup>(l)</sup>a<sup>(l−1)</sup> + b<sup>(l)</sup>, a<sup>(l)</sup> = f(z<sup>(l)</sup>), a<sup>(0)</sup> = x, ŷ = a<sup>(L)</sup>. Size check and parameter count Σ n<sub>l</sub>(n<sub>l−1</sub> + 1), e.g. 2-3-1 → 13.</li></ol>`,
      tg: { q: 'Neat diagram-oda multi-layer feed-forward network architecture explain pannunga; notation, scalar + matrix forward-pass equations ezhudhunga.', a: 'Plan: diagram (3) → layers description (3) → notation, shapes (3) → scalar, matrix equations + size check + parameter count (4).' } },
    { q: 'A 2-2-2 network has inputs x1 = 0.05, x2 = 0.10; weights w1 = 0.15, w2 = 0.20, w3 = 0.25, w4 = 0.30 (input → hidden), w5 = 0.40, w6 = 0.45, w7 = 0.50, w8 = 0.55 (hidden → output); biases b1 = 0.35 (hidden), b2 = 0.60 (output); sigmoid activation; targets 0.01 and 0.99. Perform the complete forward pass and find the total error.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Diagram and matrices</b> <span class="mk">2 marks</span> W<sup>(1)</sup> = [[0.15, 0.20], [0.25, 0.30]], W<sup>(2)</sup> = [[0.40, 0.45], [0.50, 0.55]].</li>
        <li><b>Hidden layer</b> <span class="mk">4 marks</span> z<sub>h1</sub> = 0.0075 + 0.02 + 0.35 = 0.3775, a<sub>h1</sub> = 1/(1 + 0.685573) = 0.593270; z<sub>h2</sub> = 0.0125 + 0.03 + 0.35 = 0.3925, a<sub>h2</sub> = 1/(1 + 0.675366) = 0.596884.</li>
        <li><b>Output layer</b> <span class="mk">4 marks</span> z<sub>o1</sub> = 0.40(0.593270) + 0.45(0.596884) + 0.60 = 1.105906, a<sub>o1</sub> = 0.751365; z<sub>o2</sub> = 0.50(0.593270) + 0.55(0.596884) + 0.60 = 1.224921, a<sub>o2</sub> = 0.772928.</li>
        <li><b>Error</b> <span class="mk">3 marks</span> E<sub>o1</sub> = ½(0.01 − 0.751365)² = 0.274811, E<sub>o2</sub> = ½(0.99 − 0.772928)² = 0.023560, <b>E<sub>total</sub> = 0.298371</b>. The output is far from the target: training (backpropagation) is needed.</li></ol>`,
      tg: { q: 'Kudutha 2-2-2 network-ku (Mazur numbers) complete forward pass panni total error kandupidinga.', a: 'Plan: matrices → h1, h2 (z, a) → o1, o2 (z, a) → E_o1, E_o2, E_total = 0.298371. 6 decimals vechukkonga.' } },
    { q: 'Prove that the XOR function cannot be realised by a single-layer perceptron. Design a two-layer network of threshold units that realises XOR, draw it, give its weights and verify it with a truth table. Explain the result geometrically.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Proof</b> <span class="mk">4 marks</span> y = step(w1x1 + w2x2 + b): (0,0) → 0 ⇒ b ≤ 0; (1,1) → 0 ⇒ w1 + w2 + b ≤ 0; (0,1), (1,0) → 1 ⇒ w2 + b > 0, w1 + b > 0. Adding: w1 + w2 + 2b > 0 ⇒ w1 + w2 + b > −b ≥ 0, contradiction.</li>
        <li><b>Network</b> <span class="mk">3 marks</span> h1 = step(x1 + x2 − 0.5) (OR), h2 = step(x1 + x2 − 1.5) (AND), y = step(h1 − h2 − 0.5). Diagram 2-2-1 with these weights.</li>
        <li><b>Truth table</b> <span class="mk">3 marks</span> (0,0): h = (0,0), z = −0.5, y = 0; (0,1): h = (1,0), z = 0.5, y = 1; (1,0): same, y = 1; (1,1): h = (1,1), z = −0.5, y = 0 = XOR.</li>
        <li><b>Geometry</b> <span class="mk">3 marks</span> Each hidden unit draws one line; together they cut out the strip 0.5 &lt; x1 + x2 &lt; 1.5. In (h1, h2) space the points map to (0,0), (1,0), (1,0), (1,1), which the output line h1 − h2 = 0.5 separates: the hidden layer re-represents the input.</li></ol>`,
      tg: { q: 'XOR single-layer perceptron-aal mudiyaadhu nu prove panni, adha pannura two-layer threshold network design pannunga; truth table, geometric explanation.', a: 'Plan: 4 inequalities → contradiction → OR/AND hidden units + output → truth table 4 rows → strip + hidden space-la separable.' } },
    { q: 'Explain how hidden units create new features. Discuss the representational power of networks with zero, one, two and many hidden layers, with examples and the formula for the number of parameters.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Hidden features</b> <span class="mk">4 marks</span> A hidden unit computes f(w·x + b): a soft yes/no about which side of its hyperplane x lies. The vector of hidden outputs is a new representation; classes that were not linearly separable in x can become separable in h (XOR example: (0,1) and (1,0) both map to (1,0)).</li>
        <li><b>0 / 1 / 2 hidden layers</b> <span class="mk">4 marks</span> 0: half-plane (AND, OR). 1: intersections of half-planes → convex regions (XOR strip, admission triangle); with smooth units any continuous function (universal approximation). 2: unions of convex regions → arbitrary regions (two islands, ring).</li>
        <li><b>Deep networks</b> <span class="mk">3 marks</span> Same functions with far fewer units: composing a 2-unit tent map k times gives 2<sup>k</sup> linear pieces, while one ReLU layer needs at least 2<sup>k</sup> − 1 units. Hierarchical features (edges → shapes → objects).</li>
        <li><b>Parameters</b> <span class="mk">2 marks</span> Σ n<sub>l</sub>(n<sub>l−1</sub> + 1): 2-3-1 → 13, 784-128-64-10 → 1,09,386. More capacity needs more data; overfitting risk.</li></ol>`,
      tg: { q: 'Hidden units pudhu features epdi pannudhu nu explain panni, 0, 1, 2, niraiya hidden layers representational power, parameter formula-oda discuss pannunga.', a: 'Plan: hidden feature + XOR → regions table → deep = kammi units (tent example) → parameter formula + 2 examples.' } },
    { q: 'State the universal approximation theorem. Show with a construction how a network with one hidden layer of sigmoid units can approximate a function (compute the "bump" σ(10(x − 0.3)) − σ(10(x − 0.7)) at x = 0, 0.3, 0.5). Discuss the limitations of the theorem.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">3 marks</span> One hidden layer with enough non-linear units and a linear output can approximate any continuous function on a compact set to any accuracy (Cybenko 1989, Hornik 1991). F(x) = Σ v<sub>k</sub> σ(w<sub>k</sub>x + b<sub>k</sub>) + c.</li>
        <li><b>Construction</b> <span class="mk">3 marks</span> A steep sigmoid ≈ a step; the difference of two shifted steps is a bump; a sum of bumps with heights f(x<sub>k</sub>) approximates f like a bar chart.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> x = 0: σ(−3) − σ(−7) = 0.047426 − 0.000911 = 0.0465; x = 0.3: σ(0) − σ(−4) = 0.5 − 0.017986 = 0.4820; x = 0.5: σ(2) − σ(−2) = 0.880797 − 0.119203 = 0.7616.</li>
        <li><b>Limitations</b> <span class="mk">3 marks</span> Number of units may be exponentially large; no method to find the weights is given (training may get stuck); says nothing about generalisation to new data; deeper networks are often more efficient.</li></ol>`,
      tg: { q: 'Universal approximation theorem sollunga; bump construction-oda (x = 0, 0.3, 0.5-la values) explain panni limitations discuss pannunga.', a: 'Plan: statement + F(x) formula → step → bump → bar chart idea → moonu numbers → 3–4 limitations.' } },
    { q: 'Explain the matrix formulation of the forward pass for a single example and for a batch of examples. Give the shapes of all quantities for a 784-128-64-10 network processing a batch of 32 images and compute the number of parameters.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Single example</b> <span class="mk">3 marks</span> z<sup>(l)</sup> = W<sup>(l)</sup>a<sup>(l−1)</sup> + b<sup>(l)</sup>; row i of W is neuron i's weight vector, so the product is all dot products at once.</li>
        <li><b>Batch</b> <span class="mk">3 marks</span> Rows = examples: Z<sup>(l)</sup> = A<sup>(l−1)</sup>W<sup>(l)ᵀ</sup> + b<sup>(l)</sup> (broadcast), A<sup>(l)</sup> = f(Z<sup>(l)</sup>); efficient on GPUs.</li>
        <li><b>Shapes</b> <span class="mk">4 marks</span> X: 32 × 784; W<sup>(1)</sup>: 128 × 784, Z<sup>(1)</sup>, A<sup>(1)</sup>: 32 × 128; W<sup>(2)</sup>: 64 × 128, A<sup>(2)</sup>: 32 × 64; W<sup>(3)</sup>: 10 × 64, A<sup>(3)</sup>: 32 × 10.</li>
        <li><b>Parameters</b> <span class="mk">3 marks</span> 128 × 785 = 1,00,480; 64 × 129 = 8,256; 10 × 65 = 650; total <b>1,09,386</b>.</li></ol>`,
      tg: { q: 'Oru example-ku, oru batch-ku forward pass matrix formulation explain pannunga; 32 images batch-oda 784-128-64-10 network-la ella shapes, parameters kandupidinga.', a: 'Plan: W a + b → A Wᵀ + b → shapes table (X, W, A ovvoru layer) → parameter sum 1,09,386.' } },
    { q: 'Write a Python (numpy) program that represents a feed-forward network as a list of (W, b) pairs, initialises it for any list of layer sizes and performs the forward pass. Explain each part and trace it for the 2-2-2 network with x = (0.05, 0.10).', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span> <code>sigmoid(z) = 1/(1 + np.exp(-z))</code>; <code>init_network(sizes)</code>: for (n_in, n_out) in zip(sizes[:-1], sizes[1:]) append (rng.normal(0, 0.1, (n_out, n_in)), np.zeros(n_out)); <code>forward(network, x)</code>: a = x, activations = [a]; for W, b in network: z = W @ a + b; a = sigmoid(z); append; return activations.</li>
        <li><b>Explanation</b> <span class="mk">4 marks</span> List of pairs = one entry per weight layer; W shape (n_out, n_in); @ is the matrix product (net inputs of the whole layer); np.exp works element-wise; the loop works for any depth; batch version A @ W.T + b.</li>
        <li><b>Trace</b> <span class="mk">4 marks</span> Iteration 1: z = (0.3775, 0.3925), a = (0.593270, 0.596884). Iteration 2: z = (1.105906, 1.224921), a = (0.751365, 0.772928). Returned list has 3 arrays; output = last.</li></ol>`,
      tg: { q: '(W, b) pairs list-aa network, endha sizes-kkum init, forward pass pannura numpy program ezhudhi, explain panni, 2-2-2 network-ku trace pannunga.', a: 'Plan: moonu functions code → ovvoru line artham → rendu iterations trace with numbers.' } },
    { q: 'Compare single-layer and multi-layer feed-forward networks (architecture, decision boundaries, problems solvable, training rule). Prove that a multi-layer network with linear activations is equivalent to a single-layer network.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Comparison table</b> <span class="mk">6 marks</span> Architecture: input → output vs input → hidden → output. Boundary: one hyperplane vs piecewise/curved boundaries. Problems: linearly separable only (AND, OR) vs XOR, moons, any continuous function. Training: perceptron / delta rule (targets for every unit) vs backpropagation (hidden errors from the chain rule). Parameters: n<sub>1</sub>(n<sub>0</sub> + 1) vs Σ n<sub>l</sub>(n<sub>l−1</sub> + 1). Risk: underfitting vs overfitting.</li>
        <li><b>Proof</b> <span class="mk">5 marks</span> With f(z) = z: a<sup>(2)</sup> = W<sup>(2)</sup>(W<sup>(1)</sup>x + b<sup>(1)</sup>) + b<sup>(2)</sup> = W'x + b' with W' = W<sup>(2)</sup>W<sup>(1)</sup>, b' = W<sup>(2)</sup>b<sup>(1)</sup> + b<sup>(2)</sup>. By induction any number of linear layers is one linear layer.</li>
        <li><b>Example</b> <span class="mk">2 marks</span> W<sup>(1)</sup> = [[1, 2], [0, 1]], W<sup>(2)</sup> = [1, −1] → W' = [1, 1]: still a single line, cannot solve XOR.</li></ol>`,
      tg: { q: 'Single-layer, multi-layer networks compare panni, linear activations-oda multi-layer = single layer nu prove pannunga.', a: 'Plan: 5–6 row table → collapse equation + induction → numeric example W\' = [1, 1].' } },
    { q: 'An admission office uses three clerks and a principal. Clerk A: step(M + P − 100), clerk B: step(−M + P + 40), clerk C: step(M − P + 40) (step(z) = 1 if z ≥ 0); principal: step(hA + hB + hC − 2.5). (a) Draw the network and give W⁽¹⁾, b⁽¹⁾, W⁽²⁾, b⁽²⁾. (b) Decide (70, 50), (95, 20), (40, 45), (60, 60). (c) Describe the admit region and explain why a single neuron could not make it.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>(a) Network</b> <span class="mk">4 marks</span> 2-3-1; W<sup>(1)</sup> = [[1, 1], [−1, 1], [1, −1]], b<sup>(1)</sup> = (−100, 40, 40); W<sup>(2)</sup> = [1, 1, 1], b<sup>(2)</sup> = −2.5.</li>
        <li><b>(b) Decisions</b> <span class="mk">5 marks</span> (70, 50): z = (20, 20, 60) → h = (1, 1, 1) → 0.5 ≥ 0 Admit. (95, 20): z = (15, −35, 115) → h = (1, 0, 1) → −0.5 Reject. (40, 45): z = (−15, 45, 35) → (0, 1, 1) → Reject. (60, 60): z = (20, 40, 40) → (1, 1, 1) → Admit.</li>
        <li><b>(c) Region</b> <span class="mk">4 marks</span> Admit ⇔ M + P ≥ 100, |M − P| ≤ 40: the intersection of three half-planes, a triangle-like convex region. A single neuron gives only one half-plane, so it cannot demand "good total AND balanced" at the same time; the hidden layer supplies one line per condition and the output ANDs them.</li></ol>`,
      tg: { q: 'Admission office (3 clerks + principal) network-a varanji weights kudunga, naalu applicants decide pannunga, admit region-a explain pannunga.', a: 'Plan: matrices → ovvoru applicant-kkum z, h, output → moonu half-planes intersection = convex region, oru neuron = oru line mattum.' } },
    { q: 'A 2-2-1 sigmoid network has x = (1, 0.5), W⁽¹⁾ = [[0.2, −0.3], [0.4, 0.1]], b⁽¹⁾ = (0.1, −0.1), W⁽²⁾ = [0.5, −0.6], b⁽²⁾ = 0.2 and target t = 1. (a) Perform the forward pass. (b) Find E = ½(t − a)². (c) Find ∂E/∂w for the output weight from the first hidden unit and its new value with η = 0.5. (d) Explain why the hidden weights need backpropagation.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>(a) Forward</b> <span class="mk">5 marks</span> z<sup>(1)</sup> = (0.2 − 0.15 + 0.1, 0.4 + 0.05 − 0.1) = (0.15, 0.35); a<sup>(1)</sup> = (0.537430, 0.586618). z<sup>(2)</sup> = 0.5(0.537430) − 0.6(0.586618) + 0.2 = 0.116744; a<sup>(2)</sup> = 0.529153.</li>
        <li><b>(b) Error</b> <span class="mk">2 marks</span> E = ½(1 − 0.529153)² = 0.110848.</li>
        <li><b>(c) Gradient</b> <span class="mk">4 marks</span> ∂E/∂w = (a − t)·a(1 − a)·a<sub>h1</sub> = (−0.470847)(0.249150)(0.537430) = −0.063047. New w = 0.5 − 0.5(−0.063047) = 0.531523 (it increases, pushing the output up towards 1).</li>
        <li><b>(d) Hidden weights</b> <span class="mk">2 marks</span> No target for hidden units; each hidden weight affects E through the output, so its gradient needs the output error passed back through W<sup>(2)</sup> (chain rule): backpropagation, Topics 42–43.</li></ol>`,
      tg: { q: 'Kudutha 2-2-1 network-ku forward pass, E, output weight gradient, update (η = 0.5) kandupidichu, hidden weights-ku yen backprop venum nu explain pannunga.', a: 'Plan: z1 = (0.15, 0.35) → a1 → z2 = 0.116744 → a2 = 0.529153 → E = 0.110848 → gradient −0.063047 → new w 0.531523 → hidden-ku target illa.' } },
  ],
};

/* ---------- Animations ---------- */
const edgesInto = (l, nTo, nFrom, only) => { const o = {}; for (let i = 0; i < nTo; i++) if (only === undefined || only === i) for (let j = 0; j < nFrom; j++) o[`${l}-${i}-${j}`] = 1; return o; };
const outBox = (t) => `<div class="lhead" style="margin-top:6px">${L2s('Output', 'Output')}</div><div class="out">${escH(t)}</div>`;

const ANIMS = {
  /* NEW WORD: building a 2-3-1 network layer by layer */
  layers(el){
    const S = [2, 3, 1], names = [['x1', 'x2'], ['h1', 'h2', 'h3'], ['ŷ']];
    const pic = o => netPic(Object.assign({ sizes: S, names, heads: ['input (layer 0)', 'hidden (layer 1)', 'output (layer 2)'], w: 520, h: 250 }, o));
    const lines = [
      L2s('Layer 0 (input): ', 'Layer 0 (input): ') + T(R`a^{(0)} = x = (x_1, x_2)`),
      L2s('Layer 1 net input: ', 'Layer 1 net input: ') + T(R`z^{(1)} = W^{(1)} a^{(0)} + b^{(1)},\ W^{(1)}: 3 \times 2`),
      L2s('Layer 1 output: ', 'Layer 1 output: ') + T(R`a^{(1)} = f(z^{(1)}),\ 3 \text{ numbers}`),
      L2s('Layer 2 net input: ', 'Layer 2 net input: ') + T(R`z^{(2)} = W^{(2)} a^{(1)} + b^{(2)},\ W^{(2)}: 1 \times 3`),
      L2s('Network output: ', 'Network output: ') + T(R`\hat y = a^{(2)} = f(z^{(2)})`),
      L2s('Numbers to learn: ', 'Kathukka vendiya numbers: ') + T(R`(3 \cdot 2 + 3) + (1 \cdot 3 + 1) = 13`)];
    const frames = [
      { pic: pic({ hiL: 0 }), upto: 1, on: 0, vars: [lv('x', L2s('the input vector (2 marks of an applicant, 2 pixels, …)', 'input vector (applicant-oda 2 marks, 2 pixels, …)'), '2 × 1', L2s('given by the data', 'data kudukkum'), true), lv('n₀', L2s('size of the input layer', 'input layer size'), '2', L2s('number of features', 'features ennikkai'))],
        cap: ['Layer 0 just holds the input numbers. It does no computing, so it is not counted when we say "two-layer network".', 'Layer 0 input numbers-a mattum vechirukkum. Compute pannaadhu, adhanaala "two-layer network" nu sollum bodhu adha count panna maattom.'] },
      { pic: pic({ hiL: 1, hiE: edgesInto(1, 3, 2) }), upto: 2, on: 1, vars: [lv('W⁽¹⁾', L2s('weights into the hidden layer: one row per hidden neuron', 'hidden layer-ku varra weights: hidden neuron-ku oru row'), '3 × 2', 'n₁ × n₀', true), lv('b⁽¹⁾', L2s('one bias per hidden neuron', 'hidden neuron-ku oru bias'), '3 × 1', 'n₁'), lv('z⁽¹⁾', L2s('net inputs of h1, h2, h3', 'h1, h2, h3-oda net inputs'), '3 × 1', '(3 × 2)(2 × 1)')],
        cap: ['Every input is wired to every hidden neuron (6 orange edges = the 6 entries of W(1)). Each hidden neuron computes its own weighted sum plus bias.', 'Ovvoru input-um ovvoru hidden neuron-oda inaikkapattirukku (6 orange edges = W(1)-oda 6 entries). Ovvoru hidden neuron-um thannoda weighted sum + bias kandupidikkum.'] },
      { pic: pic({ hiL: 1, vals: [[], ['f(z)', 'f(z)', 'f(z)'], []] }), upto: 3, on: 2, vars: [lv('a⁽¹⁾', L2s('hidden outputs: the new features', 'hidden outputs: pudhu features'), '3 × 1', 'f applied to each entry of z(1)', true), lv('f', L2s('a non-linear activation (sigmoid, tanh, ReLU)', 'non-linear activation (sigmoid, tanh, ReLU)'), 'σ', 'Topic 33')],
        cap: ['The activation squashes each net input. The three hidden outputs are a new description of the input; nobody outside sees them.', 'Activation ovvoru net input-ayum squash pannum. Moonu hidden outputs input-ku oru pudhu description; veliya yaarukkum theriyaadhu.'] },
      { pic: pic({ hiL: 2, hiE: edgesInto(2, 1, 3) }), upto: 4, on: 3, vars: [lv('W⁽²⁾', L2s('weights into the output neuron', 'output neuron-ku varra weights'), '1 × 3', 'n₂ × n₁', true), lv('b⁽²⁾', L2s('bias of the output neuron', 'output neuron bias'), '1 × 1', 'n₂'), lv('z⁽²⁾', L2s('net input of the output', 'output-oda net input'), '1 × 1', '(1 × 3)(3 × 1)')],
        cap: ['The output neuron never sees x. Its inputs are the three hidden outputs, combined with W(2).', 'Output neuron x-a paakkave paakkaadhu. Adhoda inputs moonu hidden outputs, W(2)-oda serthu.'] },
      { pic: pic({ hiL: 2, vals: [[], [], ['ŷ']] }), upto: 5, on: 4, vars: [lv('ŷ', L2s('the network\'s answer', 'network-oda answer'), '1 × 1', 'a(2) = f(z(2))', true), lv(L2s('direction', 'direction'), L2s('information flow', 'information flow'), 'input → hidden → output', L2s('no loops, no backward edges', 'loop illa, pinnaadi edge illa'))],
        cap: ['The answer comes out of the last layer. Information moved strictly forward: this is a feed-forward network.', 'Answer kadaisi layer-la varudhu. Information munnaadi mattum pochu: idhu dhaan feed-forward network.'] },
      { pic: pic({ hiE: Object.assign(edgesInto(1, 3, 2), edgesInto(2, 1, 3)) }), upto: 6, on: 5, vars: [lv('#W', L2s('weights (edges)', 'weights (edges)'), '9', '6 + 3'), lv('#b', L2s('biases (one per non-input neuron)', 'biases (input illaadha neuron-ku onnu)'), '4', '3 + 1'), lv('#θ', L2s('total numbers training must learn', 'training kathukka vendiya mottha numbers'), '13', 'Σ nₗ(nₗ₋₁ + 1)', true)],
        cap: ['A 2-3-1 network has 9 weights and 4 biases: 13 numbers. Training (Topics 42–43) will choose all of them.', '2-3-1 network-la 9 weights, 4 biases: 13 numbers. Training (Topics 42–43) ellathaiyum choose pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* the full numeric forward pass of the 2-2-2 network */
  forward(el){
    const v = (i) => [[['0.05', '0.10'], [], []], [['0.05', '0.10'], ['z=' + f4(ZH[0]), ''], []], [['0.05', '0.10'], [f4(AH[0]), ''], []], [['0.05', '0.10'], [f4(AH[0]), 'z=' + f4(ZH[1])], []], [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], []],
      [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], ['z=' + f3(ZO[0]), '']], [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], [f4(AO[0]), '']], [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], [f4(AO[0]), 'z=' + f3(ZO[1])]], [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], [f4(AO[0]), f4(AO[1])]]][i];
    const lines = [
      T(R`z_{h1} = 0.15(0.05) + 0.20(0.10) + 0.35 = 0.3775`), T(R`a_{h1} = \sigma(0.3775) = 0.593270`),
      T(R`z_{h2} = 0.25(0.05) + 0.30(0.10) + 0.35 = 0.3925`), T(R`a_{h2} = \sigma(0.3925) = 0.596884`),
      T(R`z_{o1} = 0.40(0.593270) + 0.45(0.596884) + 0.60 = 1.105906`), T(R`a_{o1} = \sigma(1.105906) = 0.751365`),
      T(R`z_{o2} = 0.50(0.593270) + 0.55(0.596884) + 0.60 = 1.224921`), T(R`a_{o2} = \sigma(1.224921) = 0.772928`),
      T(R`E = 0.274811 + 0.023560 = 0.298371`)];
    const F = (i, hiN, hiE, vars, cap) => ({ pic: mzPic(v(Math.min(i, 8)), hiN, hiE), upto: i, on: i - 1, vars, cap });
    const frames = [
      F(0, { '0-0': 1, '0-1': 1 }, null, [lv('x', L2s('input', 'input'), '(0.05, 0.10)', L2s('given', 'kuduthadhu'), true), lv('t', L2s('targets', 'targets'), '(0.01, 0.99)', L2s('given', 'kuduthadhu'))], ['The inputs enter the network. Nothing is computed yet.', 'Inputs network-kulla varudhu. Innum edhuvum compute aagala.']),
      F(1, { '1-0': 1 }, edgesInto(1, 2, 2, 0), [lv('w1·x1', L2s('first product', 'first product'), '0.0075', '0.15 × 0.05'), lv('w2·x2', L2s('second product', 'second product'), '0.02', '0.20 × 0.10'), lv('z_h1', L2s('net input of h1', 'h1 net input'), f6(ZH[0]), '0.0075 + 0.02 + 0.35', true)], ['h1 adds the weighted inputs along w1 and w2 and the bias 0.35.', 'h1 w1, w2 vazhiya varra weighted inputs-ayum bias 0.35-ayum add pannum.']),
      F(2, { '1-0': 1 }, null, [lv('e^(−z)', L2s('exponential', 'exponential'), '0.685573', 'e^(−0.3775)'), lv('a_h1', L2s('output of h1', 'h1 output'), f6(AH[0]), '1 ÷ 1.685573', true)], ['The sigmoid squashes 0.3775 into 0.593270.', 'Sigmoid 0.3775-a 0.593270-aa squash pannum.']),
      F(3, { '1-1': 1 }, edgesInto(1, 2, 2, 1), [lv('z_h2', L2s('net input of h2', 'h2 net input'), f6(ZH[1]), '0.0125 + 0.03 + 0.35', true)], ['h2 uses w3, w4 and the same bias 0.35.', 'h2 w3, w4, adhe bias 0.35 use pannum.']),
      F(4, { '1-1': 1 }, null, [lv('a_h2', L2s('output of h2', 'h2 output'), f6(AH[1]), '1 ÷ 1.675366', true), lv('a⁽¹⁾', L2s('the hidden layer vector', 'hidden layer vector'), `(${f6(AH[0])}, ${f6(AH[1])})`, L2s('input of the next layer', 'adutha layer input'))], ['Hidden layer done: a(1) = (0.593270, 0.596884). This vector is all the output layer will see.', 'Hidden layer mudinjudhu: a(1) = (0.593270, 0.596884). Output layer paakkuradhu indha vector mattum dhaan.']),
      F(5, { '2-0': 1 }, edgesInto(2, 2, 2, 0), [lv('w5·a_h1', '', '0.237308', '0.40 × 0.593270'), lv('w6·a_h2', '', '0.268598', '0.45 × 0.596884'), lv('z_o1', L2s('net input of o1', 'o1 net input'), f6(ZO[0]), '+ 0.60', true)], ['o1 multiplies the HIDDEN outputs (not x) by w5, w6 and adds b2 = 0.60.', 'o1 HIDDEN outputs-a (x illa) w5, w6-aal multiply panni b2 = 0.60 add pannum.']),
      F(6, { '2-0': 1 }, null, [lv('a_o1', L2s('output o1', 'output o1'), f6(AO[0]), '1 ÷ (1 + 0.330911)', true), lv('t1', L2s('target', 'target'), '0.01', L2s('far away', 'romba dhooram'))], ['o1 = 0.751365, but the target is 0.01: badly wrong.', 'o1 = 0.751365, aana target 0.01: romba thappu.']),
      F(7, { '2-1': 1 }, edgesInto(2, 2, 2, 1), [lv('z_o2', L2s('net input of o2', 'o2 net input'), f6(ZO[1]), '0.296635 + 0.328286 + 0.60', true)], ['o2 uses w7, w8 on the same hidden outputs.', 'o2 adhe hidden outputs mela w7, w8 use pannum.']),
      F(8, { '2-1': 1 }, null, [lv('a_o2', L2s('output o2', 'output o2'), f6(AO[1]), '1 ÷ (1 + 0.293781)', true), lv('t2', L2s('target', 'target'), '0.99', L2s('closer', 'konjam pakkam'))], ['o2 = 0.772928 against a target of 0.99.', 'o2 = 0.772928, target 0.99.']),
      F(9, { '2-0': 1, '2-1': 1 }, null, [lv('E_o1', '½(t1 − a_o1)²', f6(EO[0]), '½(0.741365)²'), lv('E_o2', '½(t2 − a_o2)²', f6(EO[1]), '½(0.217072)²'), lv('E', L2s('total error', 'mottha error'), f6(ETOT), 'E_o1 + E_o2', true)], ['Total error 0.298371. The forward pass is complete; Topic 43 will push this error back to update w1 … w8.', 'Mottha error 0.298371. Forward pass mudinjudhu; Topic 43 indha error-a pinnaadi anuppi w1 … w8-a update pannum.']),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* NEW WORD: hidden units as lines, XOR */
  xorlines(el){
    const L1 = { w: [1, 1], b: -0.5, color: '#6d4bc2', label: 'h1', lx: 1.15 }, L2_ = { w: [1, 1], b: -1.5, color: '#d97706', label: 'h2', lx: 1.25 };
    const both = (a, b) => `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${a}${b}</div>`;
    const HP = [{ x: 0, y: 0, c: 0, t: '(0,0)' }, { x: 1, y: 0, c: 1, t: '(0,1),(1,0)' }, { x: 1, y: 1, c: 0, t: '(1,1)' }];
    const lines = [
      L2s('XOR: green = 1 at (0,1), (1,0); red = 0 at (0,0), (1,1)', 'XOR: green = 1 (0,1), (1,0)-la; red = 0 (0,0), (1,1)-la'),
      L2s('Hidden unit 1: ', 'Hidden unit 1: ') + T(R`h_1 = \text{step}(x_1 + x_2 - 0.5)`) + ' (OR)',
      L2s('Hidden unit 2: ', 'Hidden unit 2: ') + T(R`h_2 = \text{step}(x_1 + x_2 - 1.5)`) + ' (AND)',
      L2s('Between the lines: h1 = 1 and h2 = 0', 'Lines naduvula: h1 = 1, h2 = 0'),
      L2s('New space (h1, h2): (0,0), (1,0), (1,0), (1,1)', 'Pudhu space (h1, h2): (0,0), (1,0), (1,0), (1,1)'),
      L2s('Output: ', 'Output: ') + T(R`y = \text{step}(h_1 - h_2 - 0.5)`) + ' = XOR'];
    const frames = [
      { pic: xorPic({ lines: [{ w: [1, 1], b: -1, color: '#98a2b3', dash: true, label: '?', lx: 1.2 }] }), upto: 1, on: 0, vars: [lv(L2s('one line', 'oru line'), L2s('best a single neuron can do', 'single neuron-aal mudinjadhu'), '3 of 4', L2s('proof on slide 3', 'slide 3-la proof'), true)],
        cap: ['Any single line (dashed) leaves at least one point on the wrong side. We need more than one line.', 'Endha single line-um (dashed) kammiyaa oru point-a thappaana pakkam vidum. Oru line-ku mela venum.'] },
      { pic: xorPic({ lines: [L1], shade: [{ f: (x, y) => x + y - 0.5 > 0, color: '#6d4bc2' }] }), upto: 2, on: 1, vars: [lv('h1', L2s('for (0,0), (0,1), (1,0), (1,1)', '(0,0), (0,1), (1,0), (1,1)-ku'), '0, 1, 1, 1', 'x1 + x2 > 0.5 ?', true)],
        cap: ['Hidden unit 1 draws the line x1 + x2 = 0.5 and says 1 above it (shaded): this is OR.', 'Hidden unit 1 x1 + x2 = 0.5 line pottu adhukku mela 1 sollum (shaded): idhu OR.'] },
      { pic: xorPic({ lines: [L1, L2_], shade: [{ f: (x, y) => x + y - 1.5 > 0, color: '#d97706' }] }), upto: 3, on: 2, vars: [lv('h1', '', '0, 1, 1, 1', 'OR'), lv('h2', L2s('for the same four points', 'adhe naalu points-ku'), '0, 0, 0, 1', 'x1 + x2 > 1.5 ?', true)],
        cap: ['Hidden unit 2 draws x1 + x2 = 1.5 and says 1 only above it: this is AND.', 'Hidden unit 2 x1 + x2 = 1.5 pottu adhukku mela mattum 1 sollum: idhu AND.'] },
      { pic: xorPic({ lines: [L1, L2_], shade: [{ f: (x, y) => x + y - 0.5 > 0 && x + y - 1.5 <= 0, color: '#0f766e' }] }), upto: 4, on: 3, vars: [lv(L2s('strip', 'strip'), L2s('h1 = 1 and h2 = 0', 'h1 = 1, h2 = 0'), '0.5 < x1 + x2 < 1.5', L2s('between the two lines', 'rendu lines naduvula'), true)],
        cap: ['The strip between the two lines holds exactly the two green points. Two lines did what one could not.', 'Rendu lines naduvula irukura strip-la sariyaa rendu green points. Oru line-aal mudiyaadhadha rendu lines pannuchu.'] },
      { pic: both(xorPic({ lines: [L1, L2_], size: 200 }), xorPic({ space: 'h', pts: HP, size: 200 })), upto: 5, on: 4, vars: [lv('(0,1) → ', L2s('hidden coordinates', 'hidden coordinates'), '(1, 0)', 'h1 = 1, h2 = 0'), lv('(1,0) → ', L2s('hidden coordinates', 'hidden coordinates'), '(1, 0)', L2s('same spot!', 'adhe idam!'), true), lv('(1,1) → ', '', '(1, 1)', 'h1 = h2 = 1')],
        cap: ['Right: the same four points described by (h1, h2). The two green points land on the same spot (1, 0).', 'Right: adhe naalu points (h1, h2)-aal describe. Rendu green points-um orey idathula (1, 0) vizhudhu.'] },
      { pic: both(xorPic({ lines: [L1, L2_], size: 200, shade: [{ f: (x, y) => x + y - 0.5 > 0 && x + y - 1.5 <= 0, color: '#0f766e' }] }), xorPic({ space: 'h', pts: HP, size: 200, lines: [{ w: [1, -1], b: -0.5, color: '#0f766e', label: 'out', lx: 1.2 }], shade: [{ f: (x, y) => x - y - 0.5 > 0, color: '#0f766e' }] })), upto: 6, on: 5, vars: [lv('z_out', L2s('h1 − h2 − 0.5 for the 4 inputs', '4 inputs-ku h1 − h2 − 0.5'), '−0.5, 0.5, 0.5, −0.5', ''), lv('y', L2s('network output', 'network output'), '0, 1, 1, 0', '= XOR', true)],
        cap: ['In the hidden space ONE line (h1 − h2 = 0.5) separates the classes. The hidden layer turned a non-linear problem into a linear one for the output neuron.', 'Hidden space-la ORU line (h1 − h2 = 0.5) classes-a pirikkum. Hidden layer output neuron-ku non-linear problem-a linear problem-aa maathiduchu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* code trace: forward(network, x) on the 2-2-2 network */
  codetrace(el){
    const code = PY_TRACE.split('\n').map(escH);
    const tup = a => '[' + a.map(f6).join(', ') + ']';
    const pic = (vals, hiN, hiE, out) => mzPic(vals, hiN, hiE) + (out ? outBox(out) : '');
    const V0 = [['0.05', '0.10'], [], []], V1 = [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], []], V2 = [['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], [f4(AO[0]), f4(AO[1])]];
    const net = lv('network', L2s('list of (W, b) pairs, one per layer', 'layer-ku oru (W, b) pair list'), '[(W1, b1), (W2, b2)]', L2s('2 layers with weights', '2 weight layers'));
    const A = (n, hot) => lv('activations', L2s('list of all activations so far', 'ippo varaikkum ella activations list'), n === 1 ? '[x]' : n === 2 ? '[x, a1]' : '[x, a1, a2]', `len = ${n}`, hot);
    const f = (on, p, vars, cap) => ({ on, pic: p, vars, cap });
    const frames = [
      f([14, 15, 16, 17], pic(V0), [lv('W1', L2s('hidden weights', 'hidden weights'), '[[0.15, 0.20], [0.25, 0.30]]', 'shape (2, 2)', true), lv('b1', '', '[0.35, 0.35]', 'shape (2,)'), lv('W2', L2s('output weights', 'output weights'), '[[0.40, 0.45], [0.50, 0.55]]', 'shape (2, 2)'), lv('b2', '', '[0.60, 0.60]', 'shape (2,)')], ['The weights of the worked example as numpy arrays. Row i of W1 = the weights into hidden neuron i.', 'Worked example weights numpy arrays-aa. W1-oda row i = hidden neuron i-ku varra weights.']),
      f(18, pic(V0), [Object.assign({}, net, { hot: true })], ['The whole network is just a Python list of (W, b) pairs.', 'Mottha network oru Python (W, b) pairs list dhaan.']),
      f(19, pic(V0, { '0-0': 1, '0-1': 1 }), [net, lv('x', L2s('the input vector', 'input vector'), '[0.05, 0.10]', 'shape (2,)', true)], ['The input vector x.', 'Input vector x.']),
      f([20, 5], pic(V0), [net, lv('x', '', '[0.05, 0.10]', L2s('argument', 'argument'))], ['Call forward(network, x): jump into the function.', 'forward(network, x) call: function-kulla pogum.']),
      f(6, pic(V0, { '0-0': 1, '0-1': 1 }), [lv('a', L2s('activation of the current layer', 'ippo irukura layer activation'), '[0.05, 0.10]', 'a(0) = x', true)], ['a starts as the input: a(0) = x.', 'a input-aa start aagum: a(0) = x.']),
      f(7, pic(V0), [A(1, true)], ['activations keeps every layer\'s output; it starts with x.', 'activations ovvoru layer output-ayum vechukkum; x-oda start aagum.']),
      f(8, pic(V0, null, edgesInto(1, 2, 2)), [lv('W, b', L2s('first pair of the list', 'list-oda first pair'), 'W1, b1', L2s('loop iteration 1', 'loop iteration 1'), true)], ['First iteration: W, b = W1, b1 (the hidden layer).', 'First iteration: W, b = W1, b1 (hidden layer).']),
      f(9, pic([['0.05', '0.10'], ['z=' + f4(ZH[0]), 'z=' + f4(ZH[1])], []], { '1-0': 1, '1-1': 1 }, edgesInto(1, 2, 2)), [lv('W @ a', L2s('both weighted sums at once', 'rendu weighted sums-um orey thadava'), '[0.0275, 0.0425]', '(2 × 2)(2,)'), lv('z', L2s('net inputs of h1, h2', 'h1, h2 net inputs'), tup(ZH), '+ b1', true)], ['z = W1 @ x + b1 = [0.3775, 0.3925]: both hidden neurons in one line.', 'z = W1 @ x + b1 = [0.3775, 0.3925]: rendu hidden neurons-um oru line-la.']),
      f([10, 2, 3], pic(V1, { '1-0': 1, '1-1': 1 }), [lv('a', L2s('hidden outputs', 'hidden outputs'), tup(AH), 'sigmoid(z), element-wise', true)], ['sigmoid works on every entry: a = [0.593270, 0.596884].', 'sigmoid ovvoru entry-kkum work aagum: a = [0.593270, 0.596884].']),
      f(11, pic(V1), [A(2, true)], ['Store a(1): activations = [x, a1].', 'a(1) store: activations = [x, a1].']),
      f(8, pic(V1, null, edgesInto(2, 2, 2)), [lv('W, b', L2s('second pair', 'second pair'), 'W2, b2', L2s('loop iteration 2', 'loop iteration 2'), true), lv('a', L2s('input of this layer = previous output', 'indha layer input = munnaadi output'), tup(AH), 'a(1)')], ['Second iteration: W, b = W2, b2. Note that a is now the hidden output, not x.', 'Second iteration: W, b = W2, b2. Ippo a hidden output, x illa.']),
      f(9, pic([['0.05', '0.10'], [f4(AH[0]), f4(AH[1])], ['z=' + f3(ZO[0]), 'z=' + f3(ZO[1])]], { '2-0': 1, '2-1': 1 }, edgesInto(2, 2, 2)), [lv('z', L2s('net inputs of o1, o2', 'o1, o2 net inputs'), tup(ZO), 'W2 @ a1 + b2', true)], ['z = W2 @ a1 + b2 = [1.105906, 1.224921].', 'z = W2 @ a1 + b2 = [1.105906, 1.224921].']),
      f(10, pic(V2, { '2-0': 1, '2-1': 1 }), [lv('a', L2s('network outputs', 'network outputs'), tup(AO), 'sigmoid(z)', true)], ['a = [0.751365, 0.772928]: the network output.', 'a = [0.751365, 0.772928]: network output.']),
      f(11, pic(V2), [A(3, true)], ['activations = [x, a1, a2].', 'activations = [x, a1, a2].']),
      f(8, pic(V2), [lv(L2s('pairs left', 'meedhi pairs'), '', '0', L2s('the loop ends', 'loop mudiyum'), true)], ['No more (W, b) pairs: the loop ends after 2 iterations, one per layer.', 'Innum (W, b) pairs illa: layer-ku onnaa 2 iterations-ku appuram loop mudiyum.']),
      f(12, pic(V2), [A(3, true)], ['return activations: 3 arrays.', 'return activations: 3 arrays.']),
      f([21, 22], pic(V2, null, null, '[0.59327  0.596884]\n[0.751365 0.772928]'), [lv('acts[1]', '', tup(AH), 'hidden'), lv('acts[2]', '', tup(AO), 'output', true)], ['Printed: the same numbers as the hand working (numpy drops the trailing 0 of 0.593270).', 'Print aanadhu: hand working-la vandha adhe numbers (numpy 0.593270-oda kadaisi 0-a vidum).']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Forward pass of layer l', R`z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)},\qquad a^{(l)} = f\big(z^{(l)}\big),\qquad a^{(0)} = x,\ \hat y = a^{(L)}`, 'Net input then activation, layer after layer, input side to output side.'],
  ['One neuron (scalar form)', R`z^{(l)}_i = \sum_{j=1}^{n_{l-1}} w^{(l)}_{ij}\, a^{(l-1)}_j + b^{(l)}_i`, 'w_ij goes into neuron i of layer l from neuron j of layer l − 1.'],
  ['Shapes', R`W^{(l)}: n_l \times n_{l-1},\qquad b^{(l)}, z^{(l)}, a^{(l)}: n_l`, 'Rows = neurons of this layer, columns = inputs from the previous layer.'],
  ['Batch form (rows = examples)', R`Z^{(l)} = A^{(l-1)} W^{(l)\top} + b^{(l)}:\ (m \times n_{l-1})(n_{l-1} \times n_l) = m \times n_l`, 'The bias row is broadcast to every example.'],
  ['Sigmoid and its slope', R`\sigma(z) = \frac{1}{1 + e^{-z}},\qquad \sigma'(z) = a(1 - a)`, 'Slope is largest (0.25) at z = 0 and almost 0 when |z| > 4.'],
  ['Squared error', R`E = \tfrac12 \sum_k (t_k - a^{(L)}_k)^2`, 'Worked 2-2-2 example: E = 0.274811 + 0.023560 = 0.298371.'],
  ['Number of parameters', R`\#\theta = \sum_{l=1}^{L} n_l\,(n_{l-1} + 1)`, '2-3-1 → 13, 3-4-2 → 26, 784-128-64-10 → 1,09,386.'],
  ['Linear layers collapse', R`W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = (W^{(2)}W^{(1)})x + (W^{(2)}b^{(1)} + b^{(2)})`, 'Without a non-linear activation, depth adds no power.'],
];
const PH_TG = {
  'Net input then activation, layer after layer, input side to output side.': `Net input, appuram activation, layer appuram layer, input pakkam irundhu output pakkam.`,
  'w_ij goes into neuron i of layer l from neuron j of layer l − 1.': `w_ij layer l-oda neuron i-ku, layer l − 1-oda neuron j-la irundhu pogum.`,
  'Rows = neurons of this layer, columns = inputs from the previous layer.': `Rows = indha layer neurons, columns = munnaadi layer inputs.`,
  'The bias row is broadcast to every example.': `Bias row ovvoru example-kkum broadcast aagum.`,
  'Slope is largest (0.25) at z = 0 and almost 0 when |z| > 4.': `z = 0-la slope maximum (0.25), |z| > 4-na kittatthatta 0.`,
  'Worked 2-2-2 example: E = 0.274811 + 0.023560 = 0.298371.': `Worked 2-2-2 example: E = 0.274811 + 0.023560 = 0.298371.`,
  '2-3-1 → 13, 3-4-2 → 26, 784-128-64-10 → 1,09,386.': `2-3-1 → 13, 3-4-2 → 26, 784-128-64-10 → 1,09,386.`,
  'Without a non-linear activation, depth adds no power.': `Non-linear activation illaama depth edhuvum power serkkaadhu.`,
};

LESSONS.push({
 num: 39, co: 'CO5', k: 'K3', title: 'Multi-layer feed-forward network',
 sub: 'Write any feed-forward network in matrix notation, do a full forward pass by hand, see why hidden units make curved boundaries, and code the forward pass in numpy',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
