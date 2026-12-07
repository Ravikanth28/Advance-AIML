/* Topic 32 · XGBoost (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* worked example: 6 students, hours studied → exam marks (out of 100) */
const HX = [1, 2, 3, 4, 5, 6];
const HY = [40, 45, 55, 60, 75, 85];
const ETA = 0.5, LAM = 1;
const sum = a => a.reduce((s, v) => s + v, 0);
const mean = a => a.length ? sum(a) / a.length : 0;
/* number formatting: at most d decimals, no trailing zeros, never "-0" */
const nf = (v, d = 2) => { if (!Number.isFinite(v)) return '—'; const p = Math.pow(10, d); let r = Math.round(v * p) / p; if (Object.is(r, -0) || r === 0) r = 0; return String(r); };
const f2 = v => nf(v, 2), f3 = v => nf(v, 3), f4 = v => nf(v, 4);
const sq = v => v * v;
/* thresholds = midpoints between sorted distinct x values */
const thresholds = x => { const u = [...new Set(x)].sort((a, b) => a - b); const t = []; for (let i = 0; i + 1 < u.length; i++) t.push((u[i] + u[i + 1]) / 2); return t; };
/* the best regression stump on residuals r (smallest SSE); returns every candidate too */
const stumpJS = (x, r) => {
  const rows = thresholds(x).map(t => {
    const L = r.filter((_, i) => x[i] <= t), R = r.filter((_, i) => x[i] > t);
    const mL = mean(L), mR = mean(R), sL = sum(L.map(v => sq(v - mL))), sR = sum(R.map(v => sq(v - mR)));
    return { t, mL, mR, sL, sR, sse: sL + sR, nL: L.length, nR: R.length };
  });
  let best = rows[0];
  rows.forEach(o => { if (o.sse < best.sse - 1e-9) best = o; });
  return { rows, best };
};
/* gradient boosting with stumps: F0 = mean, F_m = F_{m-1} + eta * h_m */
const gbJS = (x, y, rounds, eta) => {
  let F = y.map(() => mean(y));
  const hist = [{ m: 0, F: F.slice(), sse: sum(y.map((v, i) => sq(v - F[i]))) }];
  for (let m = 1; m <= rounds; m++){
    const r = y.map((v, i) => v - F[i]), st = stumpJS(x, r), b = st.best;
    const h = x.map(v => v <= b.t ? b.mL : b.mR);
    F = F.map((v, i) => v + eta * h[i]);
    hist.push({ m, r, st, b, h, F: F.slice(), sse: sum(y.map((v, i) => sq(v - F[i]))) });
  }
  return hist;
};
/* XGBoost formulas */
const simJS = (G, H, lam) => (H + lam) > 0 ? G * G / (H + lam) : 0;
const wJS = (G, H, lam) => (H + lam) > 0 ? -G / (H + lam) : 0;
const gainJS = (GL, HL, GR, HR, lam, gam) => 0.5 * (simJS(GL, HL, lam) + simJS(GR, HR, lam) - simJS(GL + GR, HL + HR, lam)) - gam;
const xgbSplits = (x, g, h, lam, gam) => {
  const G = sum(g), H = sum(h), S = simJS(G, H, lam);
  const rows = thresholds(x).map(t => {
    let GL = 0, HL = 0; x.forEach((v, i) => { if (v <= t){ GL += g[i]; HL += h[i]; } });
    const GR = G - GL, HR = H - HL, SL = simJS(GL, HL, lam), SR = simJS(GR, HR, lam);
    return { t, GL, HL, GR, HR, SL, SR, gain: 0.5 * (SL + SR - S) - gam, wl: wJS(GL, HL, lam), wr: wJS(GR, HR, lam) };
  });
  let best = rows[0];
  rows.forEach(o => { if (o.gain > best.gain + 1e-9) best = o; });
  return { G, H, S, rows, best };
};
const GB = gbJS(HX, HY, 3, ETA);                     // GB[0] … GB[3]
const G0 = HX.map((_, i) => 60 - HY[i]);              // g = ŷ − y with ŷ = 60: 20, 15, 5, 0, −15, −25
const H0 = HX.map(() => 1);
const XS = xgbSplits(HX, G0, H0, 1, 0);               // λ = 1, γ = 0
const XS0 = xgbSplits(HX, G0, H0, 0, 0);              // λ = 0 (same split as plain gradient boosting)
const LEFTX = [1, 2, 3, 4], LEFTG = [20, 15, 5, 0];
const XSL = xgbSplits(LEFTX, LEFTG, [1, 1, 1, 1], 1, 0); // second level, left child
const XSR = xgbSplits([5, 6], [-15, -25], [1, 1], 1, 0);  // second level, right child

/* small tables */
const DATA_TABLE = (h1, h2) => `<table class="t mini"><tr><th>${h1}</th>${HX.map((_, i) => `<td><b>S${i + 1}</b></td>`).join('')}</tr><tr><th>${h2}</th>${HX.map(v => `<td>${v}</td>`).join('')}</tr><tr><th>${L2s('marks y', 'marks y')}</th>${HY.map(v => `<td>${v}</td>`).join('')}</tr></table>`;
const ROUND_TABLE = (k, en) => {
  const a = GB[k - 1], b = GB[k];
  return `<table class="t mini"><tr><th>${en ? 'Student' : 'Student'}</th>${HX.map((_, i) => `<th>S${i + 1}</th>`).join('')}</tr>
    <tr><td>x (${en ? 'hours' : 'hours'})</td>${HX.map(v => `<td>${v}</td>`).join('')}</tr>
    <tr><td>y (marks)</td>${HY.map(v => `<td>${v}</td>`).join('')}</tr>
    <tr><td>F<sub>${k - 1}</sub></td>${a.F.map(v => `<td>${f3(v)}</td>`).join('')}</tr>
    <tr><td><b>r = y − F<sub>${k - 1}</sub></b></td>${b.r.map(v => `<td><b>${f3(v)}</b></td>`).join('')}</tr>
    <tr><td>h<sub>${k}</sub> (${en ? 'stump' : 'stump'})</td>${b.h.map(v => `<td>${f3(v)}</td>`).join('')}</tr>
    <tr><td><b>F<sub>${k}</sub> = F<sub>${k - 1}</sub> + 0.5 h<sub>${k}</sub></b></td>${b.F.map(v => `<td><b>${f3(v)}</b></td>`).join('')}</tr></table>`;
};
const SSE_TABLE = (k, en) => { const st = GB[k].st; return `<table class="t mini"><tr><th>${en ? 'Split' : 'Split'}</th><th>${en ? 'left mean' : 'left mean'}</th><th>${en ? 'right mean' : 'right mean'}</th><th>SSE</th></tr>${st.rows.map(o => `<tr${o === st.best ? ' style="background:#e6f4f1;font-weight:600"' : ''}><td>x ≤ ${o.t}</td><td>${f3(o.mL)}</td><td>${f3(o.mR)}</td><td>${f3(o.sse)}${o === st.best ? ' ✓' : ''}</td></tr>`).join('')}</table>`; };
const XGB_TABLE = (S, en) => `<table class="t mini"><tr><th>${en ? 'Split' : 'Split'}</th><th>G<sub>L</sub></th><th>H<sub>L</sub></th><th>G<sub>R</sub></th><th>H<sub>R</sub></th><th>Sim<sub>L</sub></th><th>Sim<sub>R</sub></th><th>Gain</th></tr>${S.rows.map(o => `<tr${o === S.best ? ' style="background:#e6f4f1;font-weight:600"' : ''}><td>x ≤ ${o.t}</td><td>${f2(o.GL)}</td><td>${f2(o.HL)}</td><td>${f2(o.GR)}</td><td>${f2(o.HR)}</td><td>${f2(o.SL)}</td><td>${f2(o.SR)}</td><td>${f2(o.gain)}${o === S.best ? ' ✓' : ''}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* a tiny SVG scatter + step-function picture (used by the animations and the rounds tool) */
const svgFit = (F, opt = {}) => {
  const W = 420, Hh = 230, L = 40, Rr = 12, Tt = 14, B = 30, x0 = 0.5, x1 = 6.5, y0 = opt.ymin ?? 30, y1 = opt.ymax ?? 95;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - Rr), Y = v => Tt + (y1 - v) / (y1 - y0) * (Hh - Tt - B);
  let s = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:440px;background:#fff;border:1px solid #e4e7ec;border-radius:8px">`;
  for (let v = Math.ceil(y0 / 10) * 10; v <= y1; v += 10) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - Rr}" y2="${Y(v)}" stroke="#eef0f3"/><text x="${L - 5}" y="${Y(v) + 4}" font-size="10" text-anchor="end" fill="#667085">${v}</text>`;
  HX.forEach(v => { s += `<text x="${X(v)}" y="${Hh - B + 14}" font-size="10" text-anchor="middle" fill="#667085">${v}</text>`; });
  s += `<text x="${(L + W) / 2}" y="${Hh - 3}" font-size="10" text-anchor="middle" fill="#344054">hours studied</text>`;
  if (opt.split !== undefined) s += `<line x1="${X(opt.split)}" y1="${Tt}" x2="${X(opt.split)}" y2="${Hh - B}" stroke="#6d4bc2" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${X(opt.split) + 4}" y="${Tt + 10}" font-size="10" fill="#6d4bc2">x ≤ ${opt.split}</text>`;
  if (F){
    HX.forEach((v, i) => { if (opt.res !== false) s += `<line x1="${X(v)}" y1="${Y(F[i])}" x2="${X(v)}" y2="${Y(HY[i])}" stroke="#c9403a" stroke-width="2" stroke-dasharray="3 3"/>`; });
    HX.forEach((v, i) => { s += `<line x1="${X(v - 0.5)}" y1="${Y(F[i])}" x2="${X(v + 0.5)}" y2="${Y(F[i])}" stroke="#2e44b8" stroke-width="3"/>`; });
    if (opt.old) HX.forEach((v, i) => { s += `<line x1="${X(v - 0.5)}" y1="${Y(opt.old[i])}" x2="${X(v + 0.5)}" y2="${Y(opt.old[i])}" stroke="#98a2b3" stroke-width="2" stroke-dasharray="4 3"/>`; });
  }
  HX.forEach((v, i) => { s += `<circle cx="${X(v)}" cy="${Y(HY[i])}" r="5" fill="#0f766e" stroke="#fff" stroke-width="1.5"/>`; });
  s += `<g font-size="10"><line x1="${L + 8}" y1="${Tt + 4}" x2="${L + 26}" y2="${Tt + 4}" stroke="#2e44b8" stroke-width="3"/><text x="${L + 30}" y="${Tt + 8}" fill="#344054">F (prediction)</text><circle cx="${L + 128}" cy="${Tt + 4}" r="4" fill="#0f766e"/><text x="${L + 136}" y="${Tt + 8}" fill="#344054">y (marks)</text><line x1="${L + 196}" y1="${Tt + 4}" x2="${L + 214}" y2="${Tt + 4}" stroke="#c9403a" stroke-width="2" stroke-dasharray="3 3"/><text x="${L + 218}" y="${Tt + 8}" fill="#344054">residual</text></g>`;
  return s + '</svg>';
};

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_DATA = `import numpy as np

hours = np.array([1, 2, 3, 4, 5, 6])
marks = np.array([40, 45, 55, 60, 75, 85])`;
const PY_STUMP = `def best_stump(x, r):
    best = None
    xs = np.unique(x)
    for t in (xs[:-1] + xs[1:]) / 2:           # midpoints between x values
        left, right = r[x <= t], r[x > t]
        sse = ((left - left.mean())**2).sum() + ((right - right.mean())**2).sum()
        if best is None or sse < best[0]:
            best = (sse, t, left.mean(), right.mean())
    return best`;
const PY_GB = `def gradient_boost(x, y, rounds, eta):
    F = np.full(len(y), y.mean())              # F0 = mean of y
    for m in range(rounds):
        r = y - F                              # residual = negative gradient
        sse, t, wl, wr = best_stump(x, r)      # fit a stump to r
        h = np.where(x <= t, wl, wr)
        F = F + eta * h                        # F_m = F_(m-1) + eta * h_m
    return F`;
const PY_SIM = `def similarity(G, H, lam):
    return G**2 / (H + lam)`;
const PY_SPLIT = `def best_split(x, g, h, lam, gamma):
    G, H = g.sum(), h.sum()
    best = None
    xs = np.unique(x)
    for t in (xs[:-1] + xs[1:]) / 2:
        L = x <= t
        GL, HL = g[L].sum(), h[L].sum()
        GR, HR = G - GL, H - HL
        gain = 0.5 * (similarity(GL, HL, lam) + similarity(GR, HR, lam)
                      - similarity(G, H, lam)) - gamma
        if best is None or gain > best[0]:
            best = (gain, t, -GL / (HL + lam), -GR / (HR + lam))
    return best`;

/* ---------- Real life first: the tuition teacher who learns from mistakes ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Correct the mistakes, one small step at a time', b: `
    <p class="big">Selvi Miss runs a tuition centre in Coimbatore. Before the board exam she must <b>guess each student's marks</b> to plan extra classes. Her first guess is simple: <b>everybody gets the class average, 60</b>.</p>
    <ul class="pts">
      <li>Then she looks at the <b>mistakes</b> of that guess (the mock-test marks minus 60). Students who studied less are below 60, students who studied more are above.</li>
      <li>She makes one simple rule for the mistakes: "<b>studied ≤ 4 hours a day → lower my guess; more → raise it</b>". She does not trust the rule fully, so she moves her guesses only <b>half way</b>.</li>
      <li>She looks at the new, smaller mistakes and makes another simple rule for them; and again. Each rule is weak alone, but <b>together</b> they give a sharp prediction.</li>
    </ul>
    <div class="remember"><b>This is gradient boosting</b>: start with a constant, then add many small trees, each one trained on the <b>mistakes (residuals)</b> of all the trees before it, each one added with a small <b>learning rate</b>. <b>XGBoost</b> (Chen and Guestrin, 2016) is gradient boosting with a cleverer maths (2nd derivatives), a built-in <b>penalty for complex trees</b>, and very fast engineering.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🛵 <b>Swiggy / Zomato</b>: delivery-time estimates</div><div>🏦 <b>Banks / NBFCs</b>: loan-default (credit) scoring</div><div>🛒 <b>Flipkart</b>: search ranking, fraud flags</div><div>🏆 <b>Kaggle</b>: winner of most table-data competitions</div></div>`,
  tb: `
    <p class="big">Selvi Miss Coimbatore-la oru tuition centre nadathuraanga. Board exam-ku munnaadi extra classes plan panna <b>ovvoru student-oda marks-a guess</b> pannanum. Avanga first guess simple: <b>ellarukkum class average, 60</b>.</p>
    <ul class="pts">
      <li>Appuram andha guess-oda <b>mistakes</b>-a paakuraanga (mock-test marks − 60). Kammiyaa padichavanga 60-ku keezha, adhigamaa padichavanga mela.</li>
      <li>Mistakes-ku oru simple rule podraanga: "<b>naal-ku ≤ 4 hours padichaa guess-a korai; adhigam-na yetthu</b>". Rule-a muzhusaa nambala, so guesses-a <b>paadhi dhooram</b> mattum nagathuraanga.</li>
      <li>Pudhu, chinna mistakes-a paathu innoru simple rule; marubadiyum. Ovvoru rule-um thaniyaa weak, aana <b>ellaam serndhu</b> sharp prediction kudukkum.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan gradient boosting</b>: oru constant-la start pannu, appuram neraya chinna trees add pannu; ovvoru tree-um munnaadi irukura ella trees-oda <b>mistakes (residuals)</b>-la train aagum, chinna <b>learning rate</b>-oda add aagum. <b>XGBoost</b> (Chen, Guestrin, 2016) = gradient boosting + smart-aana maths (2nd derivatives) + complex trees-ku <b>built-in penalty</b> + romba fast engineering.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🛵 <b>Swiggy / Zomato</b>: delivery-time estimate</div><div>🏦 <b>Banks / NBFCs</b>: loan-default (credit) scoring</div><div>🛒 <b>Flipkart</b>: search ranking, fraud flags</div><div>🏆 <b>Kaggle</b>: table-data competitions-la perumbaalum winner</div></div>`,
  help: { say: 'Start from the average, measure the mistakes, fit a simple rule to the mistakes, move only part of the way, repeat. Each round the mistakes shrink.',
    steps: [['First guess for all 6 students: the average of 40, 45, 55, 60, 75, 85.', R`F_0 = \tfrac{360}{6} = 60`], ['Mistakes (residuals) of that guess.', R`r = y - 60 = -20, -15, -5, 0, 15, 25`], ['A simple rule on the mistakes: average mistake on each side of 4.5 hours.', R`x \le 4.5:\ -10, \qquad x > 4.5:\ +20`], ['Move only half way (learning rate 0.5).', R`F_1 = 60 + 0.5 \times (-10) = 55 \ \text{or}\ 60 + 0.5 \times 20 = 70`], ['The total squared mistake drops.', R`\text{SSE}: 1500 \to 600`]],
    answer: 'Average 60 → rule on residuals → half step → SSE falls from 1500 to 600 in one round.',
    tg: { say: 'Average-la start pannu, mistakes-a alandhu, mistakes-ku oru simple rule fit pannu, konja dhooram mattum nagaru, repeat. Ovvoru round-layum mistakes chinnadhaagum.',
      steps: ['6 students-kkum first guess: 40, 45, 55, 60, 75, 85-oda average.', 'Andha guess-oda mistakes (residuals).', 'Mistakes-ku simple rule: 4.5 hours-ku rendu pakkamum average mistake.', 'Paadhi dhooram mattum (learning rate 0.5).', 'Mottha squared mistake korayudhu.'],
      answer: 'Average 60 → residuals-ku rule → paadhi step → oru round-la SSE 1500-la irundhu 600.' } },
  check: { q: 'After the first guess (60), the second simple rule is trained on what?', opts: [['The mistakes y − 60 of the first guess', 'First guess-oda mistakes y − 60'], ['The original marks y again', 'Marubadiyum original marks y'], ['A random half of the students', 'Random-aa paadhi students']], ans: 0,
    why: 'Boosting trains each new learner on what is still wrong: the residuals of the current prediction. Training again on y would just repeat the first model.', hint: 'The teacher looks at the mistakes before making the next rule.',
    tg: { q: 'First guess (60)-ku appuram, rendaavadhu simple rule edhula train aagum?', why: 'Boosting ovvoru pudhu learner-ayum innum thappaa irukuradhula train pannum: current prediction-oda residuals. Marubadiyum y-la train panna first model-a repeat pannuradhu dhaan.', hint: 'Adutha rule podradhukku munnaadi teacher mistakes-a paakuraanga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`F_0 = \bar{y}`, 'F = np.full(len(y), y.mean())', 'start: every prediction is the mean', 'start: ella prediction-um mean'],
  ['#0f766e', R`r_i = y_i - F_{m-1}(x_i) = -\frac{\partial L}{\partial F}`, 'r = y - F', 'residual = negative gradient of ½(y − F)²', 'residual = ½(y − F)²-oda negative gradient'],
  ['#d97706', R`h_m = \arg\min_h \sum (r_i - h(x_i))^2`, 'sse, t, wl, wr = best_stump(x, r)', 'fit a stump (smallest SSE) to the residuals', 'residuals-ku stump fit (chinna SSE)'],
  ['#6d4bc2', R`F_m = F_{m-1} + \eta\, h_m`, 'F = F + eta * h', 'add the new tree, shrunk by the learning rate', 'pudhu tree-a learning rate-aal shrink panni add'],
  ['#c9403a', R`g_i = \hat{y}_i - y_i,\ h_i = 1`, 'g = F - y;  h = np.ones(len(y))', 'gradient and hessian of squared loss', 'squared loss-oda gradient, hessian'],
  ['#2e44b8', R`G = \sum_{i \in I} g_i,\ H = \sum_{i \in I} h_i`, 'GL, HL = g[L].sum(), h[L].sum()', 'sum g and h over the rows in a leaf', 'leaf-la irukura rows-oda g, h sum'],
  ['#0f766e', R`\text{Sim} = \frac{G^2}{H + \lambda}`, 'G**2 / (H + lam)', 'similarity (quality) score of a leaf', 'leaf-oda similarity (quality) score'],
  ['#d97706', R`\text{Gain} = \tfrac12[\text{Sim}_L + \text{Sim}_R - \text{Sim}_{root}] - \gamma`, '0.5 * (similarity(GL, HL, lam) + ... ) - gamma', 'how much the split lowers the objective', 'split objective-a evlo koraikkudhu'],
  ['#6d4bc2', R`w^* = -\frac{G}{H + \lambda}`, '-GL / (HL + lam)', 'best leaf weight (output of the leaf)', 'best leaf weight (leaf-oda output)'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of boosting and XGBoost is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vayum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why numpy?</b> <code>r[x &lt;= t]</code> picks the residuals of the left side in one line (a boolean mask), <code>.sum()</code> and <code>.mean()</code> give G and the leaf mean, and <code>np.where(x &lt;= t, wl, wr)</code> gives the stump prediction for every row at once. The real <code>xgboost</code> library does exactly these sums, but in C++ on pre-sorted, cache-friendly blocks and in parallel. It is <b>not available in the browser</b>, so here we write the formulas ourselves and use scikit-learn as a stand-in.', '<b>Yen numpy?</b> <code>r[x &lt;= t]</code> left side residuals-a oru line-la edukkum (boolean mask), <code>.sum()</code>, <code>.mean()</code> G-um leaf mean-um kudukkum, <code>np.where(x &lt;= t, wl, wr)</code> ovvoru row-kkum stump prediction-a oru thadavaiyila kudukkum. Real <code>xgboost</code> library idhe sums-a dhaan pannum, aana C++-la, pre-sorted cache-friendly blocks-la, parallel-aa. Adhu <b>browser-la kidaiyaadhu</b>, so inga formulas-a naame ezhudhi scikit-learn-a stand-in-aa use pannrom.')}</div>`,
  help: { say: 'Gradient boosting in code is a loop: residual, fit a stump, add eta times the stump. XGBoost changes only how a split is scored and how a leaf value is chosen: with G, H and λ.',
    formula: [[R`F_m = F_{m-1} + \eta\, h_m,\quad w^* = -\tfrac{G}{H+\lambda}`, L2s('the two lines that matter', 'mukkiyamaana rendu lines')]],
    steps: [['Residual line for round 1.', R`r = y - 60 = [-20, -15, -5, 0, 15, 25]`], ['Gradients are the negative residuals.', R`g = F - y = [20, 15, 5, 0, -15, -25]`], ['Left of 4.5: sums.', R`G_L = 40,\ H_L = 4`], ['Leaf weight with λ = 1.', R`w_L = -\tfrac{40}{4 + 1} = -8`], ['Update with η = 0.5.', R`60 + 0.5 \times (-8) = 56`]],
    answer: 'r = y − F, g = F − y, G = g[L].sum(), w = −G/(H + λ), F = F + η·w.',
    tg: { say: 'Code-la gradient boosting oru loop: residual, stump fit, eta × stump add. XGBoost split-a epdi score pannudhu, leaf value-a epdi choose pannudhu nu mattum maathum: G, H, λ vechu.',
      steps: ['Round 1-ku residual line.', 'Gradients = negative residuals.', '4.5-ku left: sums.', 'λ = 1-oda leaf weight.', 'η = 0.5-oda update.'],
      answer: 'r = y − F, g = F − y, G = g[L].sum(), w = −G/(H + λ), F = F + η·w.' } },
  check: { q: 'Which Python line is the learning-rate (shrinkage) step?', opts: ['<code>r = y - F</code>', '<code>F = F + eta * h</code>', '<code>G**2 / (H + lam)</code>'], ans: 1,
    why: 'Shrinkage multiplies the new tree by η before adding it: F = F + eta * h. r = y − F is the residual, and G²/(H + λ) is the similarity score.', hint: 'Look for the line that multiplies by eta.',
    tg: { q: 'Endha Python line learning-rate (shrinkage) step?', why: 'Shrinkage pudhu tree-a add panradhukku munnaadi η-aal multiply pannum: F = F + eta * h. r = y − F residual, G²/(H + λ) similarity score.', hint: 'eta-aal multiply pannura line-a paarunga.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">GradientBoosting(data, M rounds, learning rate η)
 1  F0(x) ← mean of y                      // the best constant for squared loss
 2  for m = 1 … M:
 3      r_i ← y_i − F(m−1)(x_i)  for every row   // residual = negative gradient
 4      fit a small tree h_m to the pairs (x_i, r_i)
 5      F_m(x) ← F(m−1)(x) + η · h_m(x)          // shrinkage: take only a step
 6  return F_M(x) = F0 + η·h_1 + η·h_2 + … + η·h_M</pre>`;
const PSEUDO_TG = `<pre class="cb">GradientBoosting(data, M rounds, learning rate η)
 1  F0(x) ← y-oda mean                     // squared loss-ku best constant
 2  m = 1 … M varaikkum:
 3      ovvoru row-kkum r_i ← y_i − F(m−1)(x_i)   // residual = negative gradient
 4      (x_i, r_i) pairs-ku oru chinna tree h_m fit pannu
 5      F_m(x) ← F(m−1)(x) + η · h_m(x)          // shrinkage: oru step mattum
 6  F_M(x) = F0 + η·h_1 + η·h_2 + … + η·h_M return pannu</pre>`;
const LR_ROWS = [[0.1, 1272, 937.73, 354.52], [0.3, 888, 362.42, 20.96], [0.5, 600, 121.52, 0.57], [1.0, 300, 89.06, 5.9]];
const LR_TABLE = en => `<table class="t mini"><tr><th>η</th><th>${en ? 'SSE after 1 round' : '1 round-ku appuram SSE'}</th><th>${en ? 'after 3' : '3-ku appuram'}</th><th>${en ? 'after 10' : '10-ku appuram'}</th></tr>${LR_ROWS.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table>`;
const XGB_CODE = `<pre class="cb"># for your own laptop (pip install xgboost), NOT run in this lab
import xgboost as xgb
model = xgb.XGBRegressor(
    n_estimators=500,        # number of trees (rounds)
    learning_rate=0.1,       # η, shrinkage
    max_depth=4,             # depth of each tree
    reg_lambda=1.0,          # λ, L2 penalty on leaf weights
    gamma=0.0,               # γ, minimum gain to make a split
    subsample=0.8,           # rows sampled for each tree
    colsample_bytree=0.8,    # columns sampled for each tree
    early_stopping_rounds=30)
model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
print(model.best_iteration)</pre>`;
const HYP_TABLE = en => `<table class="t mini"><tr><th>${en ? 'Hyperparameter (xgboost)' : 'Hyperparameter (xgboost)'}</th><th>${en ? 'Default' : 'Default'}</th><th>${en ? 'Raise it →' : 'Yetthuna →'}</th><th>scikit-learn</th></tr>
  <tr><td><code>n_estimators</code></td><td>100</td><td>${en ? 'more trees: train error ↓; too many → overfit (use early stopping)' : 'adhiga trees: train error ↓; romba adhigam → overfit (early stopping use pannunga)'}</td><td><code>n_estimators</code> / <code>max_iter</code></td></tr>
  <tr><td><code>learning_rate</code> (η)</td><td>0.3</td><td>${en ? 'bigger steps: fewer trees needed but overfits sooner' : 'periya steps: kammi trees podhum, aana seekiram overfit'}</td><td><code>learning_rate</code></td></tr>
  <tr><td><code>max_depth</code></td><td>6</td><td>${en ? 'deeper trees: more interactions, more variance' : 'aazhamaana trees: adhiga interactions, adhiga variance'}</td><td><code>max_depth</code></td></tr>
  <tr><td><code>reg_lambda</code> (λ)</td><td>1</td><td>${en ? 'leaf weights shrink towards 0: smoother, can underfit' : 'leaf weights 0 pakkam shrink: smooth, underfit aagalaam'}</td><td><code>l2_regularization</code> (Hist)</td></tr>
  <tr><td><code>gamma</code> (γ)</td><td>0</td><td>${en ? 'a split must gain more than γ: fewer, safer splits' : 'split γ-a vida adhigam gain pannanum: kammi, safe splits'}</td><td>— (${en ? 'closest' : 'kittatthatta'}: <code>min_impurity_decrease</code>)</td></tr>
  <tr><td><code>subsample</code></td><td>1</td><td>${en ? 'lower (0.5–0.9): each tree sees a random part of the rows, less variance' : 'kammi (0.5–0.9): ovvoru tree-um random rows part mattum paakkum, kammi variance'}</td><td><code>subsample</code> (GB)</td></tr>
  <tr><td><code>colsample_bytree</code></td><td>1</td><td>${en ? 'lower: each tree uses a random part of the columns' : 'kammi: ovvoru tree-um random columns part use pannum'}</td><td><code>max_features</code></td></tr>
  <tr><td><code>min_child_weight</code></td><td>1</td><td>${en ? 'a leaf needs H ≥ this: blocks tiny leaves' : 'leaf-ku H ≥ idhu venum: romba chinna leaves-a thadukkum'}</td><td><code>min_samples_leaf</code></td></tr></table>`;
const MIST_EN = `<table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Fit the 2nd tree on <b>y</b> again</td><td>Every tree learns the same thing; nothing is corrected.</td><td>Fit on the residuals <code>r = y - F</code></td></tr>
    <tr><td><code>r = F - y</code> and then <code>F = F + eta * h</code></td><td>Moves the wrong way: the error grows every round.</td><td>Residual is <b>y − F</b> (or add −η·(tree on g))</td></tr>
    <tr><td>Leaf weight <code>G / (H + lam)</code></td><td>Sign flipped: over-predicted rows are raised further.</td><td><code>-G / (H + lam)</code></td></tr>
    <tr><td>Similarity <code>G / (H + lam)</code> (no square)</td><td>Positive and negative G cancel the meaning; gains can be negative for good splits.</td><td><code>G**2 / (H + lam)</code></td></tr>
    <tr><td>Forget the ½ or the − Sim<sub>root</sub> in the gain</td><td>Gains are not comparable with γ; wrong pruning.</td><td>½(Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub>) − γ</td></tr>
    <tr><td>Start round 1 from 0 instead of the mean</td><td>The first trees waste effort learning the average.</td><td><code>F = np.full(n, y.mean())</code></td></tr>
    <tr><td>η = 1 with many trees, no validation</td><td>Train error → 0, test error grows (overfitting).</td><td>η 0.05–0.3 and early stopping on a validation set</td></tr>
    <tr><td><code>import xgboost</code> in this lab</td><td><b>ModuleNotFoundError</b>: not in the browser.</td><td>Formulas with numpy, or scikit-learn GradientBoosting / HistGradientBoosting</td></tr></table>`;
const MIST_TG = `<table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>2nd tree-a marubadiyum <b>y</b>-la fit</td><td>Ella tree-um adhe vishayatha kathukkum; edhuvum correct aagaadhu.</td><td>Residuals <code>r = y - F</code>-la fit pannunga</td></tr>
    <tr><td><code>r = F - y</code>, appuram <code>F = F + eta * h</code></td><td>Thappaana pakkam nagarum: ovvoru round-um error valarum.</td><td>Residual = <b>y − F</b> (illa −η·(g-la tree) add)</td></tr>
    <tr><td>Leaf weight <code>G / (H + lam)</code></td><td>Sign thalaikeezh: over-predict aana rows innum yerum.</td><td><code>-G / (H + lam)</code></td></tr>
    <tr><td>Similarity <code>G / (H + lam)</code> (square illa)</td><td>Positive, negative G artham kettu pogum; nalla splits-kkum negative gain varalaam.</td><td><code>G**2 / (H + lam)</code></td></tr>
    <tr><td>Gain-la ½ illa − Sim<sub>root</sub> marandhudradhu</td><td>Gains γ-oda compare aagaadhu; thappaana pruning.</td><td>½(Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub>) − γ</td></tr>
    <tr><td>Round 1-a mean-ku badhila 0-la start</td><td>Modhal trees average-a kathukka vela waste pannum.</td><td><code>F = np.full(n, y.mean())</code></td></tr>
    <tr><td>Validation illaama η = 1, neraya trees</td><td>Train error → 0, test error valarum (overfitting).</td><td>η 0.05–0.3 + validation set-la early stopping</td></tr>
    <tr><td>Indha lab-la <code>import xgboost</code></td><td><b>ModuleNotFoundError</b>: browser-la illa.</td><td>numpy-la formulas, illa scikit-learn GradientBoosting / HistGradientBoosting</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The marks data, and the words of this topic', b: `
    <p class="big">Our worked example: <b>6 students</b>, hours studied per day (x) and board-exam marks (y). We predict y from x.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE('student', 'hours x')}</div>
    <div class="glossary">
      <div><b>Weak learner</b>A model only a little better than guessing; here a <b>stump</b> (a tree with one split).</div>
      <div><b>Boosting</b>Train weak learners <b>one after another</b>, each fixing the errors of the ones before (Topic 31 AdaBoost re-weights rows; gradient boosting fits residuals).</div>
      <div><b>Residual r</b>Actual − predicted: r = y − F(x).</div>
      <div><b>Learning rate η (shrinkage)</b>A number 0 &lt; η ≤ 1 that multiplies every new tree.</div>
      <div><b>Gradient g, hessian h</b>1st and 2nd derivative of the loss with respect to the prediction.</div>
      <div><b>Regularisation Ω</b>A penalty added to the loss for complex trees: γT + ½λΣw².</div>
      <div><b>Leaf weight w</b>The number a leaf outputs (added to the prediction).</div>
      <div><b>Similarity, gain</b>Score of a leaf G²/(H+λ); improvement of a split.</div>
      <div><b>λ, γ</b>L2 penalty on leaf weights; minimum gain needed for a split.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> do 3 rounds of gradient boosting on this table by hand, then score every split the XGBoost way (G, H, similarity, gain) with λ = 1, and finally do the same in Python.</div>`,
    tb: `
    <p class="big">Namma worked example: <b>6 students</b>, naal-ku padicha hours (x), board-exam marks (y). x-la irundhu y-a predict pannrom.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE('student', 'hours x')}</div>
    <div class="glossary">
      <div><b>Weak learner</b>Guess-a vida konjam dhaan better-aana model; inga oru <b>stump</b> (oru split mattum irukura tree).</div>
      <div><b>Boosting</b>Weak learners-a <b>onnu pinnaadi onnu</b> train pannu, ovvonnum munnaadi irukuravanga errors-a fix pannum (Topic 31 AdaBoost rows-a re-weight pannum; gradient boosting residuals-ku fit pannum).</div>
      <div><b>Residual r</b>Actual − predicted: r = y − F(x).</div>
      <div><b>Learning rate η (shrinkage)</b>Ovvoru pudhu tree-ayum multiply pannura 0 &lt; η ≤ 1 number.</div>
      <div><b>Gradient g, hessian h</b>Prediction-ai porutthu loss-oda 1st, 2nd derivative.</div>
      <div><b>Regularisation Ω</b>Complex trees-ku loss-oda serkkura penalty: γT + ½λΣw².</div>
      <div><b>Leaf weight w</b>Leaf output pannura number (prediction-oda add aagum).</div>
      <div><b>Similarity, gain</b>Leaf-oda score G²/(H+λ); split-oda improvement.</div>
      <div><b>λ, γ</b>Leaf weights mela L2 penalty; split-ku venum minimum gain.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> indha table-la 3 rounds gradient boosting kaila pannanum, appuram λ = 1 vechu ovvoru split-ayum XGBoost murai-la (G, H, similarity, gain) score pannanum, kadaisiya adhe Python-la.</div>`,
    help: { say: 'A residual is how far the prediction is from the truth. Positive residual: we predicted too low; negative: too high.',
      words: [['Residual', L2s('y − F(x): actual minus predicted', 'y − F(x): actual − predicted')], ['Stump', L2s('a decision tree with exactly one split and two leaves', 'oru split, rendu leaves mattum irukura decision tree')], ['SSE', L2s('sum of squared errors Σ(y − F)²', 'squared errors-oda sum Σ(y − F)²')]],
      symbols: [[T('x_i, y_i'), L2s('hours and marks of student i', 'student i-oda hours, marks'), 'S4: 4, 60'], [T(R`F_m(x)`), L2s('prediction after m rounds', 'm rounds-ku appuram prediction'), R`F_0 = 60`], [T(R`r_i`), L2s('residual of student i', 'student i-oda residual'), R`r_6 = 25`], [T(R`\eta`), L2s('learning rate', 'learning rate'), '0.5']],
      steps: [['Mean of the marks.', R`\bar{y} = \tfrac{40+45+55+60+75+85}{6} = \tfrac{360}{6} = 60`], ['Residual of S1 (studied 1 hour).', R`r_1 = 40 - 60 = -20 \ (\text{over-predicted})`], ['Residual of S6.', R`r_6 = 85 - 60 = 25 \ (\text{under-predicted})`], ['Starting SSE.', R`400 + 225 + 25 + 0 + 225 + 625 = 1500`]],
      answer: 'Mean 60; residuals −20, −15, −5, 0, 15, 25; SSE 1500.',
      tg: { say: 'Residual = prediction unmaiyila irundhu evlo dhooram. Positive residual: kammiyaa predict pannom; negative: adhigamaa.',
        steps: ['Marks-oda mean.', 'S1-oda residual (1 hour padichavan).', 'S6-oda residual.', 'Start SSE.'],
        answer: 'Mean 60; residuals −20, −15, −5, 0, 15, 25; SSE 1500.' } },
    check: { q: 'The prediction for S5 is 60 and the true mark is 75. What is the residual?', opts: ['15', '−15', '135'], ans: 0,
      why: 'Residual = actual − predicted = 75 − 60 = 15. Positive means we predicted too low.', hint: 'r = y − F.',
      tg: { q: 'S5-ku prediction 60, unmaiyaana mark 75. Residual enna?', why: 'Residual = actual − predicted = 75 − 60 = 15. Positive na kammiyaa predict pannom.', hint: 'r = y − F.' } } },

  { k: 'New word', t: 'Gradient boosting: each new tree fits the residuals', b: `
    ${wordBox('Gradient boosting', 'Start with a simple guess. Then, again and again, train a small tree on <b>what is still wrong</b> (the residuals) and add a <b>small part</b> of it to the guess.', `${T(R`F_0 = \bar{y},\quad r_i = y_i - F_{m-1}(x_i),\quad F_m = F_{m-1} + \eta\, h_m`)}`, 'Friedman (2001). Each tree h<sub>m</sub> is weak alone, but the sum F<sub>M</sub> = F<sub>0</sub> + η Σ h<sub>m</sub> is a strong model. XGBoost, LightGBM (Topic 33) and scikit-learn GradientBoosting all build this sum.', { plain: 'Simple guess-la start pannu. Appuram, thirumba thirumba, <b>innum thappaa irukuradhu</b> (residuals) mela oru chinna tree train panni, adhoda <b>chinna part</b>-a guess-oda add pannu.', ml: 'Friedman (2001). Ovvoru tree h<sub>m</sub>-um thaniyaa weak, aana sum F<sub>M</sub> = F<sub>0</sub> + η Σ h<sub>m</sub> strong model. XGBoost, LightGBM (Topic 33), scikit-learn GradientBoosting ellaam indha sum-a dhaan kattum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 6 students (green dots), the current prediction F (blue steps) and the residuals (red dashes). <b>Left:</b> the working. <b>Right:</b> every number and where it comes from. Watch the red dashes shrink round by round.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 6 students (green dots), current prediction F (blue steps), residuals (red dashes). <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu. Red dashes round by round chinnadhaagradha paarunga.')}</p>
    <div class="anim" data-anim="rounds"></div>`,
    help: { say: 'Every round has three moves: compute residuals, fit a stump to them, add half of the stump to the prediction. The SSE falls 1500 → 600 → 248.44 → 121.52.',
      words: [['Additive model', L2s('a model that is a sum of many simple functions', 'neraya simple functions-oda sum-aa irukura model')], ['Sequential', L2s('trees are built one after another, not in parallel (unlike bagging, Topic 29)', 'trees onnu pinnaadi onnu katta padum, parallel illa (bagging, Topic 29 maadhiri illa)')]],
      formula: [[R`F_M(x) = F_0 + \eta \sum_{m=1}^{M} h_m(x)`, L2s('the final boosted model', 'final boosted model')]],
      steps: [['Round 1: residuals of F0 = 60.', R`r = -20, -15, -5, 0, 15, 25`], ['Best stump on them: x ≤ 4.5 → −10, else 20.', R`F_1 = 55, 55, 55, 55, 70, 70,\ \text{SSE} = 600`], ['Round 2: new residuals; best stump x ≤ 2.5 → −12.5, else 6.25.', R`F_2 = 48.75, 48.75, 58.125, 58.125, 73.125, 73.125`], ['Round 3: best stump x ≤ 5.5 → −2.375, else 11.875.', R`F_3 = 47.5625, 47.5625, 56.9375, 56.9375, 71.9375, 79.0625`], ['SSE after each round.', R`1500 \to 600 \to 248.44 \to 121.52`]],
      answer: 'Three rounds with η = 0.5 cut the SSE from 1500 to 121.52.',
      tg: { say: 'Ovvoru round-layum moonu moves: residuals compute, avangalukku stump fit, stump-oda paadhiya prediction-oda add. SSE 1500 → 600 → 248.44 → 121.52-nu korayum.',
        steps: ['Round 1: F0 = 60-oda residuals.', 'Avangalukku best stump: x ≤ 4.5 → −10, illana 20.', 'Round 2: pudhu residuals; best stump x ≤ 2.5 → −12.5, illana 6.25.', 'Round 3: best stump x ≤ 5.5 → −2.375, illana 11.875.', 'Ovvoru round-kkum appuram SSE.'],
        answer: 'η = 0.5-oda moonu rounds SSE-a 1500-la irundhu 121.52-ku koraikkum.' } } },

  { k: 'Theory', t: 'Why "gradient"? The residual is the negative gradient', b: `
    <div class="fbox big">${T(R`L = \tfrac12 (y - F)^2 \;\Rightarrow\; \frac{\partial L}{\partial F} = -(y - F) \;\Rightarrow\; -\frac{\partial L}{\partial F} = y - F = r`)}</div>
    <p>In Topic 5 we did gradient descent on a number w: ${T(R`w \leftarrow w - \eta\, \frac{\partial L}{\partial w}`)}. Here the "number" we change is the <b>prediction F(x<sub>i</sub>) of every row</b>. Gradient descent says: move each F(x<sub>i</sub>) by ${T(R`-\eta \,\partial L/\partial F = \eta\, r_i`)}.</p>
    <table class="t"><tr><th>Loss</th><th>Negative gradient (pseudo-residual)</th><th>Meaning</th></tr>
      <tr><td>Squared ${T(R`\tfrac12(y-F)^2`)}</td><td>${T('y - F')}</td><td>the ordinary residual</td></tr>
      <tr><td>Absolute ${T(R`|y - F|`)}</td><td>${T(R`\text{sign}(y - F)`)}</td><td>only the direction (robust to outliers)</td></tr>
      <tr><td>Log loss (classification)</td><td>${T('y - p')}</td><td>label minus predicted probability</td></tr></table>
    <div class="remember"><b>Why fit a tree and not just move each point?</b> Moving the 6 training predictions directly would only memorise them; a new student would get nothing. A tree fitted to the negative gradients gives a <b>rule in x</b>, so it also moves predictions for new students. This is "gradient descent in function space".</div>`,
    tb: `
    <div class="fbox big">${T(R`L = \tfrac12 (y - F)^2 \;\Rightarrow\; \frac{\partial L}{\partial F} = -(y - F) \;\Rightarrow\; -\frac{\partial L}{\partial F} = y - F = r`)}</div>
    <p>Topic 5-la oru number w mela gradient descent pannom: ${T(R`w \leftarrow w - \eta\, \frac{\partial L}{\partial w}`)}. Inga naama maathura "number" <b>ovvoru row-oda prediction F(x<sub>i</sub>)</b>. Gradient descent sollum: ovvoru F(x<sub>i</sub>)-ayum ${T(R`-\eta \,\partial L/\partial F = \eta\, r_i`)} alavu nagathu.</p>
    <table class="t"><tr><th>Loss</th><th>Negative gradient (pseudo-residual)</th><th>Artham</th></tr>
      <tr><td>Squared ${T(R`\tfrac12(y-F)^2`)}</td><td>${T('y - F')}</td><td>saadhaarana residual</td></tr>
      <tr><td>Absolute ${T(R`|y - F|`)}</td><td>${T(R`\text{sign}(y - F)`)}</td><td>direction mattum (outliers-ku robust)</td></tr>
      <tr><td>Log loss (classification)</td><td>${T('y - p')}</td><td>label − predicted probability</td></tr></table>
    <div class="remember"><b>Yen tree fit pannanum, ovvoru point-ayum nagatthinaa podhaadhaa?</b> 6 training predictions-a nera nagatthinaa adhu memorise mattum pannum; pudhu student-ku onnum kidaikkaadhu. Negative gradients-ku fit panna tree <b>x-la oru rule</b> kudukkum, so pudhu students-kkum predictions nagarum. Idhu dhaan "function space-la gradient descent".</div>`,
    derive: { title: 'The residual is the negative gradient of squared loss', steps: [
      ['Squared loss for one row (the ½ makes the derivative clean).', R`L(y, F) = \tfrac12 (y - F)^2`],
      ['Chain rule (Topic 5): outer derivative times inner derivative.', R`\frac{\partial L}{\partial F} = \tfrac12 \cdot 2 (y - F) \cdot \frac{\partial (y - F)}{\partial F} = (y - F)(-1)`],
      ['So the gradient is prediction minus truth.', R`\frac{\partial L}{\partial F} = F - y`],
      ['Gradient descent moves against the gradient.', R`F \leftarrow F - \eta (F - y) = F + \eta (y - F) = F + \eta\, r`],
      ['We cannot move F freely at every x, so we fit a tree h ≈ r and step along it.', R`F_m(x) = F_{m-1}(x) + \eta\, h_m(x),\quad h_m \approx r`]],
      tg: { title: 'Residual = squared loss-oda negative gradient', steps: [
        'Oru row-ku squared loss (½ derivative-a clean aakkum).',
        'Chain rule (Topic 5): outer derivative × inner derivative.',
        'So gradient = prediction − unmai.',
        'Gradient descent gradient-ku ethir pakkam nagarum.',
        'Ovvoru x-layum F-a free-aa nagatha mudiyaadhu, so h ≈ r tree fit panni adhu vazhiya step podrom.'] } },
    help: { say: 'For squared loss the slope of the loss with respect to the prediction is F − y. Going downhill means adding y − F, which is exactly the residual.',
      steps: [['Loss of S6 when F = 60.', R`L = \tfrac12 (85 - 60)^2 = 312.5`], ['Gradient at F = 60.', R`\partial L / \partial F = 60 - 85 = -25`], ['Negative gradient = residual.', R`-(-25) = 25 = r_6`], ['A step with η = 0.5 (moving F of S6 alone).', R`60 + 0.5 \times 25 = 72.5`], ['New loss of S6.', R`\tfrac12 (85 - 72.5)^2 = 78.125 < 312.5`]],
      answer: 'g = F − y = −25, so the step direction is +25 (the residual); the loss of S6 drops from 312.5 to 78.125.',
      tg: { say: 'Squared loss-ku prediction-ai porutthu loss-oda slope F − y. Keezha poganum na y − F add pannanum; adhu sariyaa residual.',
        steps: ['F = 60-na S6-oda loss.', 'F = 60-la gradient.', 'Negative gradient = residual.', 'η = 0.5-oda oru step (S6-oda F-a mattum nagathi).', 'S6-oda pudhu loss.'],
        answer: 'g = F − y = −25, so step direction +25 (residual); S6-oda loss 312.5-la irundhu 78.125.' } },
    check: { q: 'For L = ½(y − F)², what is ∂L/∂F?', opts: ['F − y', 'y − F', '(y − F)²'], ans: 0,
      why: 'Chain rule: ½ · 2(y − F) · (−1) = F − y. Its negative, y − F, is the residual.', hint: 'Differentiate the inside (y − F) with respect to F: it gives −1.',
      tg: { q: 'L = ½(y − F)²-ku ∂L/∂F enna?', why: 'Chain rule: ½ · 2(y − F) · (−1) = F − y. Adhoda negative y − F = residual.', hint: 'Ulla irukura (y − F)-a F-ai porutthu differentiate pannunga: −1 varum.' } } },

  { k: 'The algorithm', t: 'Gradient boosting step by step, and the learning rate η', b: `
    ${PSEUDO_EN}
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Learning rate η (shrinkage).</b> Line 5 adds only η times the new tree. Our 6 rows, training SSE:</p>${LR_TABLE(true)}
    <p class="stepinfo">η = 1 jumps fast but bounces (round 3 is not much better than round 2); η = 0.1 is slow but steady. A small η needs <b>more trees</b>, and usually gives a <b>better test error</b> (Maths lab tool 1).</p></div>
    <table class="t mini"><tr><th></th><th>AdaBoost (Topic 31)</th><th>Gradient boosting</th></tr>
      <tr><td>What the next learner sees</td><td>re-weighted rows</td><td>residuals (negative gradients)</td></tr>
      <tr><td>Loss</td><td>exponential only</td><td>any differentiable loss</td></tr>
      <tr><td>Learner weight</td><td>α = ½ ln((1−ε)/ε)</td><td>η (same for all) × leaf values</td></tr>
      <tr><td>Task</td><td>classification</td><td>regression, classification, ranking</td></tr></table></div>`,
    tb: `
    ${PSEUDO_TG}
    <div class="pickrow" style="align-items:flex-start"><div>
    <p><b>Learning rate η (shrinkage).</b> Line 5 pudhu tree-oda η madangu mattum add pannum. Namma 6 rows, training SSE:</p>${LR_TABLE(false)}
    <p class="stepinfo">η = 1 vegamaa kudhikkum aana bounce aagum (round 3, round 2-a vida romba better illa); η = 0.1 slow aana steady. Chinna η-ku <b>adhiga trees</b> venum, perumbaalum <b>better test error</b> kudukkum (Maths lab tool 1).</p></div>
    <table class="t mini"><tr><th></th><th>AdaBoost (Topic 31)</th><th>Gradient boosting</th></tr>
      <tr><td>Adutha learner enna paakkum</td><td>re-weight aana rows</td><td>residuals (negative gradients)</td></tr>
      <tr><td>Loss</td><td>exponential mattum</td><td>endha differentiable loss-um</td></tr>
      <tr><td>Learner weight</td><td>α = ½ ln((1−ε)/ε)</td><td>η (ellarukkum same) × leaf values</td></tr>
      <tr><td>Task</td><td>classification</td><td>regression, classification, ranking</td></tr></table></div>`,
    help: { say: 'Shrinkage means every tree is trusted only partly. With η = 0.1, ten trees are needed to move as far as one tree with η = 1, but the path is smoother and generalises better.',
      words: [['Shrinkage', L2s('multiplying each new tree by η < 1', 'ovvoru pudhu tree-ayum η < 1-aal multiply pannuradhu')], ['n_estimators', L2s('the number of rounds M', 'rounds ennikkai M')]],
      formula: [[R`F_m = F_{m-1} + \eta\, h_m,\quad 0 < \eta \le 1`, L2s('the shrinkage step', 'shrinkage step')]],
      steps: [['Round 1 stump: −10 (left), 20 (right). With η = 1:', R`F_1 = 50 \text{ or } 80,\ \text{SSE} = 300`], ['With η = 0.5:', R`F_1 = 55 \text{ or } 70,\ \text{SSE} = 600`], ['With η = 0.1:', R`F_1 = 59 \text{ or } 62,\ \text{SSE} = 1272`], ['Rule of thumb: halve η, roughly double the number of trees.', R`\eta \times M \approx \text{constant}`]],
      answer: 'Larger η: faster training-error drop; smaller η: more trees, smoother fit, better test error.',
      tg: { say: 'Shrinkage na ovvoru tree-ayum konjam mattum nambradhu. η = 0.1-na, η = 1-oda oru tree pogura dhooram poga pathu trees venum, aana path smooth, nalla generalise aagum.',
        steps: ['Round 1 stump: −10 (left), 20 (right). η = 1-oda:', 'η = 0.5-oda:', 'η = 0.1-oda:', 'Rule of thumb: η-a paadhi panna, trees ennikkai kittatthatta double.'],
        answer: 'Periya η: training error vegamaa korayum; chinna η: adhiga trees, smooth fit, better test error.' } },
    check: { q: 'You lower the learning rate from 0.3 to 0.03. What should you usually do with n_estimators?', opts: [['Increase it (about 10 times)', 'Adhigam pannunga (kittatthatta 10 madangu)'], ['Decrease it', 'Kammi pannunga'], ['Keep it the same', 'Same-aa vechukkonga']], ans: 0,
      why: 'Each tree now moves the prediction only a tenth as far, so about ten times more trees are needed to reach the same fit.', hint: 'η × M is roughly constant.',
      tg: { q: 'Learning rate-a 0.3-la irundhu 0.03-ku koraikkureenga. n_estimators-a perumbaalum enna pannanum?', why: 'Ippo ovvoru tree-um prediction-a pathula oru pangu dhooram mattum nagathum, so adhe fit-ku kittatthatta 10 madangu trees venum.', hint: 'η × M kittatthatta constant.' } } },

  { k: 'Worked example', t: 'Round 1 by hand: mean, residuals, the best stump', b: `
    <p><b>Step 1.</b> ${T(R`F_0 = \bar y = 360/6 = 60`)}. <b>Step 2.</b> Residuals ${T(R`r = y - 60`)}. <b>Step 3.</b> Try every split between two x values; each side predicts the <b>mean residual</b> of its rows; keep the split with the smallest SSE.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${SSE_TABLE(1, true)}</div><div>${ROUND_TABLE(1, true)}</div></div>
    <div class="remember">Split x ≤ 4.5: left residuals −20, −15, −5, 0 (mean −10, SSE 100 + 25 + 25 + 100 = 250), right 15, 25 (mean 20, SSE 25 + 25 = 50). Total 300, the smallest. With η = 0.5: S1–S4 get 60 − 5 = <b>55</b>, S5–S6 get 60 + 10 = <b>70</b>. Training SSE falls from 1500 to <b>600</b>.</div>`,
    tb: `
    <p><b>Step 1.</b> ${T(R`F_0 = \bar y = 360/6 = 60`)}. <b>Step 2.</b> Residuals ${T(R`r = y - 60`)}. <b>Step 3.</b> Rendu x values naduvula ovvoru split-ayum try pannunga; ovvoru side-um adhoda rows-oda <b>mean residual</b>-a predict pannum; chinna SSE irukura split-a vechukkonga.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${SSE_TABLE(1, false)}</div><div>${ROUND_TABLE(1, false)}</div></div>
    <div class="remember">Split x ≤ 4.5: left residuals −20, −15, −5, 0 (mean −10, SSE 100 + 25 + 25 + 100 = 250), right 15, 25 (mean 20, SSE 25 + 25 = 50). Mottham 300, idhu dhaan chinnadhu. η = 0.5-oda: S1–S4-ku 60 − 5 = <b>55</b>, S5–S6-ku 60 + 10 = <b>70</b>. Training SSE 1500-la irundhu <b>600</b>.</div>`,
    help: { say: 'For each candidate split compute the two means of the residuals and the squared distances to them. The split with the smallest total wins; its two means are the stump\'s outputs.',
      formula: [[R`\text{SSE}(t) = \sum_{x_i \le t} (r_i - \bar r_L)^2 + \sum_{x_i > t} (r_i - \bar r_R)^2`, L2s('score of a split for a regression stump', 'regression stump-ku split score')]],
      steps: [['x ≤ 1.5: left {−20}, right {−15, −5, 0, 15, 25} mean 4.', R`0 + (361 + 81 + 16 + 121 + 441) = 1020`], ['x ≤ 2.5: means −17.5 and 8.75.', R`12.5 + 568.75 = 581.25`], ['x ≤ 3.5: means −13.33 and 13.33.', R`116.67 + 316.67 = 433.33`], ['x ≤ 4.5: means −10 and 20.', R`250 + 50 = 300 \ \leftarrow \text{smallest}`], ['x ≤ 5.5: means −5 and 25.', R`750 + 0 = 750`], ['Update with η = 0.5.', R`F_1 = 60 + 0.5(-10) = 55,\quad 60 + 0.5(20) = 70`]],
      answer: 'Best stump x ≤ 4.5 → −10 / 20; F1 = 55, 55, 55, 55, 70, 70; SSE 600.',
      tg: { say: 'Ovvoru candidate split-kkum residuals-oda rendu means-um, avanga kitta irundhu squared distances-um compute pannunga. Chinna total irukura split jeyikkum; adhoda rendu means stump-oda outputs.',
        steps: ['x ≤ 1.5: left {−20}, right {−15, −5, 0, 15, 25} mean 4.', 'x ≤ 2.5: means −17.5, 8.75.', 'x ≤ 3.5: means −13.33, 13.33.', 'x ≤ 4.5: means −10, 20.', 'x ≤ 5.5: means −5, 25.', 'η = 0.5-oda update.'],
        answer: 'Best stump x ≤ 4.5 → −10 / 20; F1 = 55, 55, 55, 55, 70, 70; SSE 600.' } },
    check: { q: 'In round 1 the stump says +20 for S5 and S6. With η = 0.5, what is the new prediction for S5?', opts: ['70', '80', '75'], ans: 0,
      why: 'F1 = F0 + η · h = 60 + 0.5 × 20 = 70. 80 would be η = 1; 75 is the true mark.', hint: 'Multiply the stump output by η before adding.',
      tg: { q: 'Round 1-la stump S5, S6-ku +20 sollum. η = 0.5-na S5-ku pudhu prediction enna?', why: 'F1 = F0 + η · h = 60 + 0.5 × 20 = 70. 80 = η = 1; 75 = unmaiyaana mark.', hint: 'Add panradhukku munnaadi stump output-a η-aal multiply pannunga.' } } },

  { k: 'Worked example', t: 'Rounds 2 and 3: the residuals keep shrinking', b: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Round 2</b> (residuals of F<sub>1</sub>)</p>${SSE_TABLE(2, true)}</div><div>${ROUND_TABLE(2, true)}</div></div>
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Round 3</b> (residuals of F<sub>2</sub>)</p>${SSE_TABLE(3, true)}</div><div>${ROUND_TABLE(3, true)}</div></div>
    <div class="remember">SSE after each round: <b>1500 → 600 → 248.44 → 121.52</b>. Each round picks a <b>different</b> split (4.5, then 2.5, then 5.5) because it looks at different mistakes. The final model is ${T(R`F_3(x) = 60 + 0.5\,h_1(x) + 0.5\,h_2(x) + 0.5\,h_3(x)`)}: for a new student with 3 hours, ${T(R`60 - 5 + 3.125 - 1.1875 = 56.94`)}.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Round 2</b> (F<sub>1</sub>-oda residuals)</p>${SSE_TABLE(2, false)}</div><div>${ROUND_TABLE(2, false)}</div></div>
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Round 3</b> (F<sub>2</sub>-oda residuals)</p>${SSE_TABLE(3, false)}</div><div>${ROUND_TABLE(3, false)}</div></div>
    <div class="remember">Ovvoru round-kkum appuram SSE: <b>1500 → 600 → 248.44 → 121.52</b>. Ovvoru round-um <b>vera</b> split edukkum (4.5, appuram 2.5, appuram 5.5), yenna adhu vera mistakes-a paakkudhu. Final model ${T(R`F_3(x) = 60 + 0.5\,h_1(x) + 0.5\,h_2(x) + 0.5\,h_3(x)`)}: 3 hours padikkura pudhu student-ku ${T(R`60 - 5 + 3.125 - 1.1875 = 56.94`)}.</div>`,
    help: { say: 'Same three moves every round. Note how the residual of S6 goes 25 → 15 → 11.875 → 5.94, and the split moves to where the biggest remaining mistakes are.',
      steps: [['Round 2 residuals (y − F1).', R`-15, -10, 0, 5, 5, 15`], ['Best split x ≤ 2.5: means −12.5 and 6.25, SSE 131.25.', R`F_2 = 55 - 6.25 = 48.75,\ \ 55 + 3.125 = 58.125,\ \ 70 + 3.125 = 73.125`], ['Round 3 residuals (y − F2).', R`-8.75, -3.75, -3.125, 1.875, 1.875, 11.875`], ['Best split x ≤ 5.5: means −2.375 and 11.875, SSE 79.22.', R`F_3 = F_2 - 1.1875 \ (\text{S1–S5}),\quad F_2 + 5.9375 \ (\text{S6})`], ['Final SSE.', R`121.52`]],
      answer: 'Round 2: split 2.5 (−12.5 / 6.25), SSE 248.44; round 3: split 5.5 (−2.375 / 11.875), SSE 121.52.',
      tg: { say: 'Ovvoru round-um adhe moonu moves. S6-oda residual 25 → 15 → 11.875 → 5.94-nu korayudhu paarunga; split periya mistakes irukura idathukku nagarudhu.',
        steps: ['Round 2 residuals (y − F1).', 'Best split x ≤ 2.5: means −12.5, 6.25, SSE 131.25.', 'Round 3 residuals (y − F2).', 'Best split x ≤ 5.5: means −2.375, 11.875, SSE 79.22.', 'Final SSE.'],
        answer: 'Round 2: split 2.5 (−12.5 / 6.25), SSE 248.44; round 3: split 5.5 (−2.375 / 11.875), SSE 121.52.' } },
    check: { q: 'In round 2 the residuals are −15, −10, 0, 5, 5, 15. What does the stump x ≤ 2.5 predict on the right side (S3–S6)?', opts: ['6.25', '−12.5', '5'], ans: 0,
      why: 'Right side residuals 0, 5, 5, 15: mean = 25 / 4 = 6.25. The left side mean is −12.5.', hint: 'A leaf predicts the mean residual of its rows.',
      tg: { q: 'Round 2 residuals −15, −10, 0, 5, 5, 15. x ≤ 2.5 stump right side (S3–S6)-ku enna predict pannum?', why: 'Right side residuals 0, 5, 5, 15: mean = 25 / 4 = 6.25. Left side mean −12.5.', hint: 'Leaf adhoda rows-oda mean residual-a predict pannum.' } } },

  { k: 'XGBoost', t: 'XGBoost adds a penalty for complex trees to the loss', b: `
    ${wordBox('Regularised objective', 'XGBoost does not only ask "how small is the error?" but also "how complicated are the trees?". A tree with many leaves or large leaf values pays a fine.', `${T(R`\text{Obj} = \sum_{i=1}^{n} l(y_i, \hat y_i) + \sum_{k=1}^{K} \Omega(f_k),\qquad \Omega(f) = \gamma T + \tfrac12 \lambda \sum_{j=1}^{T} w_j^2`)}`, 'T = number of leaves, w<sub>j</sub> = leaf weights. γ makes each extra leaf cost something (fewer splits); λ pulls leaf weights towards 0 (smaller steps). This is the "X" (extreme) of Chen and Guestrin, KDD 2016.', { plain: 'XGBoost "error evlo chinnadhu?" mattum kekkaadhu, "trees evlo complicated?" nu-um kekkum. Neraya leaves illa periya leaf values irukura tree-ku fine.', ml: 'T = leaves ennikkai, w<sub>j</sub> = leaf weights. γ ovvoru extra leaf-kkum vela vekkum (kammi splits); λ leaf weights-a 0 pakkam izhukkum (chinna steps). Idhu dhaan Chen, Guestrin KDD 2016-oda "X" (extreme).' })}
    <table class="t mini"><tr><th>${L2s('Piece', 'Piece')}</th><th>${L2s('Symbol', 'Symbol')}</th><th>${L2s('Our example', 'Namma example')}</th></tr>
      <tr><td>${L2s('training loss', 'training loss')}</td><td>${T(R`\sum \tfrac12 (y_i - \hat y_i)^2`)}</td><td>${L2s('½ × SSE = ½ × 1500 = 750 at ŷ = 60', 'ŷ = 60-la ½ × SSE = ½ × 1500 = 750')}</td></tr>
      <tr><td>${L2s('leaf count penalty', 'leaf count penalty')}</td><td>${T(R`\gamma T`)}</td><td>${L2s('a stump has T = 2', 'stump-ku T = 2')}</td></tr>
      <tr><td>${L2s('leaf size penalty', 'leaf size penalty')}</td><td>${T(R`\tfrac12 \lambda \sum w_j^2`)}</td><td>${L2s('λ = 1, w = −8, 13.33 → ½(64 + 177.78) = 120.89', 'λ = 1, w = −8, 13.33 → ½(64 + 177.78) = 120.89')}</td></tr></table>`,
    help: { say: 'The objective is error plus complexity. With γ = λ = 0 it is the plain loss and XGBoost becomes ordinary gradient boosting (with a Newton step).',
      words: [['Objective', L2s('the quantity the algorithm tries to make small', 'algorithm chinnadha panna try pannura alavu')], ['L2 penalty', L2s('a penalty proportional to the square of the weights', 'weights-oda square-ku proportional-aana penalty')], ['Additive training', L2s('at round t only the new tree f_t is chosen; the old trees stay fixed', 'round t-la pudhu tree f_t mattum choose aagum; pazhaya trees fixed')]],
      formula: [[R`\hat y_i^{(t)} = \hat y_i^{(t-1)} + f_t(x_i)`, L2s('one new tree per round', 'round-ku oru pudhu tree')]],
      steps: [['Objective at round t: only f_t is unknown.', R`\text{Obj}^{(t)} = \sum_i l\big(y_i, \hat y_i^{(t-1)} + f_t(x_i)\big) + \Omega(f_t) + \text{const}`], ['Penalty of our λ = 1 stump with weights −8 and 13.33, γ = 0.', R`\Omega = 0 \cdot 2 + \tfrac12 (1)(64 + 177.78) = 120.89`], ['With γ = 10 the same stump pays extra.', R`\gamma T = 10 \times 2 = 20`], ['γ = λ = 0 gives back plain gradient boosting.', R`\Omega = 0`]],
      answer: 'Obj = loss + γT + ½λΣw²; for our stump Ω = 120.89 (λ = 1, γ = 0).',
      tg: { say: 'Objective = error + complexity. γ = λ = 0-na adhu plain loss; XGBoost saadhaarana gradient boosting aagidum (Newton step-oda).',
        steps: ['Round t-la objective: f_t mattum theriyaadhu.', 'λ = 1, weights −8, 13.33, γ = 0 irukura namma stump-oda penalty.', 'γ = 10-na adhe stump extra kattum.', 'γ = λ = 0 plain gradient boosting-a thirumba kudukkum.'],
        answer: 'Obj = loss + γT + ½λΣw²; namma stump-ku Ω = 120.89 (λ = 1, γ = 0).' } },
    check: { q: 'Which part of Ω(f) = γT + ½λΣw² discourages trees with many leaves?', opts: ['γT', '½λΣw²', ['Neither', 'Rendum illa']], ans: 0,
      why: 'T is the number of leaves, so γT grows by γ for every extra leaf. ½λΣw² penalises large leaf values, not the count.', hint: 'Which symbol counts leaves?',
      tg: { q: 'Ω(f) = γT + ½λΣw²-la endha part neraya leaves irukura trees-a thadukkum?', why: 'T = leaves ennikkai, so ovvoru extra leaf-kkum γT γ alavu yerum. ½λΣw² periya leaf values-a penalise pannum, count-a illa.', hint: 'Endha symbol leaves-a count pannudhu?' } } },

  { k: 'Theory', t: 'Second-order Taylor expansion: gradient g and hessian h', b: `
    <div class="fbox big">${T(R`l(y_i, \hat y_i + f_i) \approx l(y_i, \hat y_i) + g_i f_i + \tfrac12 h_i f_i^2,\qquad g_i = \frac{\partial l}{\partial \hat y_i},\ \ h_i = \frac{\partial^2 l}{\partial \hat y_i^2}`)}</div>
    <p>Plain gradient boosting uses only the slope g (1st derivative). XGBoost also uses the <b>curvature h</b> (2nd derivative): a Newton step, like fitting a parabola to the loss and jumping to its bottom. It works the same way for <b>any</b> loss, because only g and h enter the formulas.</p>
    <table class="t"><tr><th>Loss</th><th>${T('g_i')}</th><th>${T('h_i')}</th><th>${L2s('Our numbers', 'Namma numbers')}</th></tr>
      <tr><td>Squared ${T(R`\tfrac12 (y - \hat y)^2`)}</td><td>${T(R`\hat y - y`)}</td><td>${T('1')}</td><td>ŷ = 60: g = 20, 15, 5, 0, −15, −25; h = 1</td></tr>
      <tr><td>Log loss, ${T(R`p = \sigma(\hat y)`)}</td><td>${T('p - y')}</td><td>${T('p(1 - p)')}</td><td>p = 0.5: g = ±0.5, h = 0.25</td></tr></table>
    <div class="remember">g is just the <b>negative residual</b> for squared loss. For log loss, h = p(1 − p) is large (0.25) when the model is unsure (p ≈ 0.5) and tiny when it is confident; so confident rows count less in a leaf.</div>`,
    tb: `
    <div class="fbox big">${T(R`l(y_i, \hat y_i + f_i) \approx l(y_i, \hat y_i) + g_i f_i + \tfrac12 h_i f_i^2,\qquad g_i = \frac{\partial l}{\partial \hat y_i},\ \ h_i = \frac{\partial^2 l}{\partial \hat y_i^2}`)}</div>
    <p>Plain gradient boosting slope g (1st derivative) mattum use pannum. XGBoost <b>curvature h</b> (2nd derivative)-um use pannum: Newton step, loss-ku oru parabola fit panni adhoda adiyila kudhikkura maadhiri. Formulas-la g, h mattum varudhu, so <b>endha</b> loss-kkum adhe maadhiri work aagum.</p>
    <table class="t"><tr><th>Loss</th><th>${T('g_i')}</th><th>${T('h_i')}</th><th>${L2s('Our numbers', 'Namma numbers')}</th></tr>
      <tr><td>Squared ${T(R`\tfrac12 (y - \hat y)^2`)}</td><td>${T(R`\hat y - y`)}</td><td>${T('1')}</td><td>ŷ = 60: g = 20, 15, 5, 0, −15, −25; h = 1</td></tr>
      <tr><td>Log loss, ${T(R`p = \sigma(\hat y)`)}</td><td>${T('p - y')}</td><td>${T('p(1 - p)')}</td><td>p = 0.5: g = ±0.5, h = 0.25</td></tr></table>
    <div class="remember">Squared loss-ku g = <b>negative residual</b> dhaan. Log loss-ku h = p(1 − p) model doubt-la irukkum bodhu (p ≈ 0.5) periyadhu (0.25), confident-aa irundhaa romba chinnadhu; so confident rows leaf-la kammiyaa count aagum.</div>`,
    derive: { title: 'g and h for squared loss and for log loss', steps: [
      ['Squared loss, first derivative (chain rule).', R`l = \tfrac12 (y - \hat y)^2 \Rightarrow g = \frac{\partial l}{\partial \hat y} = -(y - \hat y) = \hat y - y`],
      ['Second derivative: the derivative of ŷ − y is 1.', R`h = \frac{\partial g}{\partial \hat y} = 1`],
      ['Log loss with p = σ(ŷ) (ŷ is the log-odds).', R`l = -[\,y \ln p + (1 - y) \ln (1 - p)\,],\quad \frac{dp}{d\hat y} = p(1 - p)`],
      ['Chain rule: dl/dp times dp/dŷ.', R`g = \Big(-\frac{y}{p} + \frac{1 - y}{1 - p}\Big)\, p(1 - p) = -y(1 - p) + (1 - y)p = p - y`],
      ['Second derivative: only p depends on ŷ.', R`h = \frac{\partial (p - y)}{\partial \hat y} = p(1 - p)`]],
      tg: { title: 'Squared loss-kkum log loss-kkum g, h', steps: [
        'Squared loss, first derivative (chain rule).',
        'Second derivative: ŷ − y-oda derivative 1.',
        'p = σ(ŷ)-oda log loss (ŷ = log-odds).',
        'Chain rule: dl/dp × dp/dŷ.',
        'Second derivative: p mattum ŷ-a depend pannum.'] } },
    help: { say: 'g tells which way and how strongly the loss wants the prediction to move; h tells how curved the loss is, so how far to trust that direction.',
      words: [['Hessian', L2s('the second derivative (curvature) of the loss', 'loss-oda second derivative (curvature)')], ['Newton step', L2s('step = −g / h: jump to the bottom of the fitted parabola', 'step = −g / h: fit aana parabola-oda adiku kudhi')]],
      steps: [['S1 at ŷ = 60, y = 40.', R`g_1 = 60 - 40 = 20,\ h_1 = 1`], ['S6 at ŷ = 60, y = 85.', R`g_6 = 60 - 85 = -25,\ h_6 = 1`], ['A passing student (y = 1) at p = 0.5.', R`g = 0.5 - 1 = -0.5,\ h = 0.5 \times 0.5 = 0.25`], ['A confident correct row: y = 1, p = 0.9.', R`g = -0.1,\ h = 0.09`], ['Newton step for one row of squared loss.', R`-g/h = -(\hat y - y)/1 = y - \hat y`]],
      answer: 'Squared loss: g = ŷ − y, h = 1. Log loss: g = p − y, h = p(1 − p).',
      tg: { say: 'g sollum loss prediction-a endha pakkam, evlo strong-aa nagathanum nu; h loss evlo curve-aa irukku, so andha direction-a evlo nambalaam nu sollum.',
        steps: ['ŷ = 60, y = 40-la S1.', 'ŷ = 60, y = 85-la S6.', 'p = 0.5-la pass aana student (y = 1).', 'Confident correct row: y = 1, p = 0.9.', 'Squared loss oru row-ku Newton step.'],
        answer: 'Squared loss: g = ŷ − y, h = 1. Log loss: g = p − y, h = p(1 − p).' } },
    check: { q: 'Log loss, true label y = 0, current p = 0.8. What are g and h?', opts: ['g = 0.8, h = 0.16', 'g = −0.8, h = 0.16', 'g = 0.2, h = 0.8'], ans: 0,
      why: 'g = p − y = 0.8 − 0 = 0.8 (the model is too high, so the gradient is positive); h = p(1 − p) = 0.8 × 0.2 = 0.16.', hint: 'g = p − y, h = p(1 − p).',
      tg: { q: 'Log loss, unmaiyaana label y = 0, current p = 0.8. g, h enna?', why: 'g = p − y = 0.8 − 0 = 0.8 (model romba mela, so gradient positive); h = p(1 − p) = 0.8 × 0.2 = 0.16.', hint: 'g = p − y, h = p(1 − p).' } } },

  { k: 'Derivation', t: 'The best leaf weight w* = −G/(H + λ) and the similarity score', b: `
    <p>${L2s('Group the rows by the leaf they fall in. For leaf j let', 'Rows-a avanga vizhura leaf-padi group pannunga. Leaf j-ku')} ${T(R`G_j = \sum_{i \in I_j} g_i`)}, ${T(R`H_j = \sum_{i \in I_j} h_i`)}. ${L2s('Every row in the leaf gets the same value', 'Leaf-la irukura ovvoru row-kkum adhe value')} ${T('w_j')}, ${L2s('so (dropping constants)', 'so (constants-a vittu)')}</p>
    <div class="fbox">${T(R`\text{Obj} \approx \sum_{j=1}^{T}\Big[G_j w_j + \tfrac12 (H_j + \lambda) w_j^2\Big] + \gamma T \;\Rightarrow\; w_j^* = -\frac{G_j}{H_j + \lambda},\quad \text{Obj}^* = -\tfrac12 \sum_{j} \frac{G_j^2}{H_j + \lambda} + \gamma T`)}</div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. <b>Top:</b> the objective of the left leaf (S1–S4, G = 40, H = 4) as a parabola in w, for λ = 0 (grey) and λ = 1 (blue). <b>Left:</b> the working. <b>Right:</b> the numbers. The bottom of the parabola is w*.', '<b>Play</b> press pannunga. <b>Mela:</b> left leaf (S1–S4, G = 40, H = 4)-oda objective, w-la oru parabola, λ = 0 (grey), λ = 1 (blue). <b>Left:</b> working. <b>Right:</b> numbers. Parabola-oda adi = w*.')}</p>
    <div class="anim" data-anim="objective"></div>
    <div class="remember">${L2s('<b>Similarity score</b> Sim = G²/(H + λ): the bigger it is, the more the leaf lowers the objective (Obj* = −½ Sim + γ per leaf). For squared loss, w* = Σ residuals / (n + λ): the mean residual with λ added to the count, so λ <b>shrinks</b> the leaf value, most of all for small leaves.', '<b>Similarity score</b> Sim = G²/(H + λ): adhu periyadhaa irundhaa leaf objective-a adhigamaa koraikkum (leaf-ku Obj* = −½ Sim + γ). Squared loss-ku w* = Σ residuals / (n + λ): count-oda λ serththa mean residual, so λ leaf value-a <b>shrink</b> pannum, chinna leaves-a romba adhigamaa.')}</div>`,
    derive: { title: 'Optimal leaf weight and the best objective', steps: [
      ['Taylor objective at round t (constants dropped), f_t(x_i) = w of the leaf of row i.', R`\text{Obj} = \sum_i \big[g_i f_t(x_i) + \tfrac12 h_i f_t(x_i)^2\big] + \gamma T + \tfrac12 \lambda \sum_j w_j^2`],
      ['Collect the rows of each leaf j (all have value w_j).', R`= \sum_{j=1}^{T}\Big[\Big(\sum_{i \in I_j} g_i\Big) w_j + \tfrac12 \Big(\sum_{i \in I_j} h_i + \lambda\Big) w_j^2\Big] + \gamma T`],
      ['Write G_j and H_j for the sums: one parabola per leaf.', R`= \sum_j \big[G_j w_j + \tfrac12 (H_j + \lambda) w_j^2\big] + \gamma T`],
      ['Set the derivative with respect to w_j to zero (Topic 5).', R`G_j + (H_j + \lambda) w_j = 0 \Rightarrow w_j^* = -\frac{G_j}{H_j + \lambda}`],
      ['Put w_j* back: G(−G/(H+λ)) + ½(H+λ)G²/(H+λ)² = −½ G²/(H+λ).', R`\text{Obj}^* = -\tfrac12 \sum_j \frac{G_j^2}{H_j + \lambda} + \gamma T`],
      ['Left leaf S1–S4: G = 40, H = 4, λ = 1.', R`w^* = -\tfrac{40}{5} = -8,\quad \text{Sim} = \tfrac{1600}{5} = 320`]],
      tg: { title: 'Optimal leaf weight, best objective', steps: [
        'Round t-la Taylor objective (constants illaama), f_t(x_i) = row i-oda leaf-oda w.',
        'Ovvoru leaf j-oda rows-ayum serunga (ellarukkum value w_j).',
        'Sums-ku G_j, H_j ezhudhunga: leaf-ku oru parabola.',
        'w_j-ai porutthu derivative = 0 (Topic 5).',
        'w_j*-a thirumba podunga: G(−G/(H+λ)) + ½(H+λ)G²/(H+λ)² = −½ G²/(H+λ).',
        'Left leaf S1–S4: G = 40, H = 4, λ = 1.'] } },
    help: { say: 'Each leaf contributes a parabola Gw + ½(H + λ)w². Its lowest point is at w = −G/(H + λ), and the height there is −½G²/(H + λ). λ makes the parabola steeper, so the bottom moves towards 0.',
      words: [['Leaf weight w*', L2s('the value the leaf adds to the prediction', 'leaf prediction-oda add pannura value')], ['Similarity', L2s('G²/(H + λ), the quality of a leaf', 'G²/(H + λ), leaf-oda quality')], ['Cover', L2s('H of a leaf (number of rows for squared loss)', 'leaf-oda H (squared loss-ku rows ennikkai)')]],
      formula: [[R`w^* = -\frac{G}{H + \lambda},\qquad \text{Sim} = \frac{G^2}{H + \lambda}`, L2s('the two leaf formulas', 'rendu leaf formulas')]],
      steps: [['Left leaf S1–S4: g = 20, 15, 5, 0.', R`G_L = 40,\ H_L = 4`], ['λ = 0: the plain mean residual.', R`w^* = -40/4 = -10`], ['λ = 1: shrunk.', R`w^* = -40/5 = -8`], ['Right leaf S5–S6: g = −15, −25.', R`G_R = -40,\ H_R = 2,\ w^* = 40/3 = 13.33\ (\lambda = 1)`], ['Shrink factor H/(H + λ): big leaf 4/5 = 80%, small leaf 2/3 = 67%.', R`-10 \to -8,\quad 20 \to 13.33`]],
      answer: 'w*_L = −8, w*_R = 13.33 (λ = 1) instead of −10 and 20 (λ = 0); Sim_L = 320, Sim_R = 533.33.',
      tg: { say: 'Ovvoru leaf-um oru parabola Gw + ½(H + λ)w² kudukkum. Adhoda keezh point w = −G/(H + λ)-la, anga height −½G²/(H + λ). λ parabola-va steep aakkum, so adi 0 pakkam nagarum.',
        steps: ['Left leaf S1–S4: g = 20, 15, 5, 0.', 'λ = 0: plain mean residual.', 'λ = 1: shrink aanadhu.', 'Right leaf S5–S6: g = −15, −25.', 'Shrink factor H/(H + λ): periya leaf 4/5 = 80%, chinna leaf 2/3 = 67%.'],
        answer: 'w*_L = −8, w*_R = 13.33 (λ = 1), λ = 0-la −10, 20; Sim_L = 320, Sim_R = 533.33.' } } },

  { k: 'Derivation', t: 'The split gain: how much does one split lower the objective?', b: `
    <div class="fbox big">${T(R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\Big] - \gamma`)}</div>
    <p>In words: <b>Gain = ½ (Sim<sub>left</sub> + Sim<sub>right</sub> − Sim<sub>parent</sub>) − γ</b>. XGBoost tries every threshold of every feature, takes the largest gain, and splits only if it is positive. The ½ comes from Obj* = −½ Σ Sim; γ is the price of the one extra leaf.</p>
    <table class="t"><tr><th>Setting</th><th>Effect on the gain</th></tr>
      <tr><td>λ = 0, γ = 0, squared loss</td><td>Gain = ½ × (SSE drop of the split): exactly the plain gradient-boosting split.</td></tr>
      <tr><td>λ &gt; 0</td><td>Small leaves get smaller similarity: splits that isolate one or two rows look less attractive.</td></tr>
      <tr><td>γ &gt; 0</td><td>Every split must gain more than γ, otherwise it is pruned.</td></tr></table>
    <p class="stepinfo">Some textbooks and videos (e.g. StatQuest) drop the ½ and write Gain = Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub>, then compare it with γ. The best split is the same; only the scale of γ changes. In this lab we follow the paper (with ½).</p>`,
    tb: `
    <div class="fbox big">${T(R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\Big] - \gamma`)}</div>
    <p>Vaarthaiyila: <b>Gain = ½ (Sim<sub>left</sub> + Sim<sub>right</sub> − Sim<sub>parent</sub>) − γ</b>. XGBoost ovvoru feature-oda ovvoru threshold-ayum try panni, periya gain-a edukkum; adhu positive-aa irundhaa mattum split pannum. ½ Obj* = −½ Σ Sim-la irundhu varudhu; γ = oru extra leaf-oda vilai.</p>
    <table class="t"><tr><th>Setting</th><th>Gain mela effect</th></tr>
      <tr><td>λ = 0, γ = 0, squared loss</td><td>Gain = ½ × (split-oda SSE drop): sariyaa plain gradient-boosting split.</td></tr>
      <tr><td>λ &gt; 0</td><td>Chinna leaves-ku chinna similarity: oru rendu rows-a thaniya pirikkura splits kammi attractive.</td></tr>
      <tr><td>γ &gt; 0</td><td>Ovvoru split-um γ-a vida adhigam gain pannanum, illana prune.</td></tr></table>
    <p class="stepinfo">Sila textbooks, videos (e.g. StatQuest) ½-a vittu Gain = Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub> nu ezhudhi γ-oda compare pannuvaanga. Best split adhe; γ-oda scale mattum maarum. Indha lab-la paper-a follow pannrom (½-oda).</p>`,
    derive: { title: 'Gain = objective before the split − objective after', steps: [
      ['Before: one leaf with all rows I (G = G_L + G_R, H = H_L + H_R).', R`\text{Obj}_{\text{before}} = -\tfrac12 \frac{(G_L + G_R)^2}{H_L + H_R + \lambda} + \gamma`],
      ['After: two leaves, so two similarity terms and 2γ.', R`\text{Obj}_{\text{after}} = -\tfrac12 \frac{G_L^2}{H_L + \lambda} - \tfrac12 \frac{G_R^2}{H_R + \lambda} + 2\gamma`],
      ['Gain is the drop in the objective.', R`\text{Gain} = \text{Obj}_{\text{before}} - \text{Obj}_{\text{after}}`],
      ['Subtract term by term: the minus signs flip, γ − 2γ = −γ.', R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\Big] - \gamma`],
      ['Split only if it lowers the objective.', R`\text{Gain} > 0`]],
      tg: { title: 'Gain = split-ku munnaadi objective − appuram objective', steps: [
        'Munnaadi: ella rows I-um oru leaf-la (G = G_L + G_R, H = H_L + H_R).',
        'Appuram: rendu leaves, so rendu similarity terms, 2γ.',
        'Gain = objective-oda drop.',
        'Term by term kazhinga: minus signs thirumbum, γ − 2γ = −γ.',
        'Objective-a koraichaa mattum split.'] } },
    help: { say: 'A split replaces one leaf by two. The objective of a leaf is −½ Sim + γ, so the improvement is half the increase in similarity minus the price γ of the new leaf.',
      steps: [['Root (all 6 rows) at ŷ = 60, λ = 1.', R`G = 0,\ H = 6,\ \text{Sim}_{root} = 0/7 = 0`], ['Split x ≤ 4.5: left and right similarity.', R`\tfrac{40^2}{4 + 1} = 320,\quad \tfrac{(-40)^2}{2 + 1} = 533.33`], ['Gain with γ = 0.', R`\tfrac12 (320 + 533.33 - 0) = 426.67`], ['Same split with λ = 0: half the SSE drop 1500 − 300.', R`\tfrac12 (400 + 800 - 0) = 600 = \tfrac12 (1500 - 300)`], ['With γ = 500 this split would be pruned.', R`426.67 - 500 < 0`]],
      answer: 'Gain(x ≤ 4.5) = 426.67 for λ = 1, γ = 0 (600 for λ = 0).',
      tg: { say: 'Split oru leaf-a rendu leaves-aa maathum. Leaf-oda objective −½ Sim + γ, so improvement = similarity increase-oda paadhi − pudhu leaf-oda vilai γ.',
        steps: ['ŷ = 60, λ = 1-la root (ella 6 rows).', 'Split x ≤ 4.5: left, right similarity.', 'γ = 0-oda gain.', 'λ = 0-la adhe split: SSE drop 1500 − 300-oda paadhi.', 'γ = 500-na indha split prune aagum.'],
        answer: 'λ = 1, γ = 0-ku Gain(x ≤ 4.5) = 426.67 (λ = 0-ku 600).' } },
    check: { q: 'G_L = 6, H_L = 2, G_R = −6, H_R = 2, λ = 1, γ = 0. What is the gain?', opts: ['12', '24', '0'], ans: 0,
      why: 'Sim_L = 36/3 = 12, Sim_R = 36/3 = 12, Sim_root = 0²/5 = 0. Gain = ½(12 + 12 − 0) − 0 = 12. 24 forgets the ½.', hint: 'Compute the three similarities first, then take half of (left + right − root).',
      tg: { q: 'G_L = 6, H_L = 2, G_R = −6, H_R = 2, λ = 1, γ = 0. Gain enna?', why: 'Sim_L = 36/3 = 12, Sim_R = 12, Sim_root = 0. Gain = ½(12 + 12 − 0) = 12. 24 na ½ marandhuteenga.', hint: 'Modhalla moonu similarities, appuram (left + right − root)-oda paadhi.' } } },

  { k: 'Worked example', t: 'XGBoost split by hand on the marks data (λ = 1, γ = 0)', b: `
    <p>${L2s('Start from ŷ = 60 (the mean). Squared loss: g = ŷ − y = <b>20, 15, 5, 0, −15, −25</b>, h = <b>1</b> for every row. Root: G = 0, H = 6, Sim<sub>root</sub> = 0²/(6 + 1) = 0.', 'ŷ = 60 (mean)-la start. Squared loss: g = ŷ − y = <b>20, 15, 5, 0, −15, −25</b>, ovvoru row-kkum h = <b>1</b>. Root: G = 0, H = 6, Sim<sub>root</sub> = 0²/(6 + 1) = 0.')}</p>
    <div class="pickrow" style="align-items:flex-start"><div>${XGB_TABLE(XS, true)}</div><div><p class="stepinfo">${L2s('With λ = 0 the gains would be', 'λ = 0-na gains')} ${XS0.rows.map(o => f2(o.gain)).join(', ')} ${L2s('(half the SSE drops).', '(SSE drops-oda paadhi).')}</p><p>${L2s('Best: <b>x ≤ 4.5</b>, gain 426.67. Leaf weights', 'Best: <b>x ≤ 4.5</b>, gain 426.67. Leaf weights')} ${T(R`w_L = -\tfrac{40}{5} = -8,\ w_R = -\tfrac{-40}{3} = 13.33`)}. ${L2s('With η = 0.5: S1–S4 → 56, S5–S6 → 66.67.', 'η = 0.5-oda: S1–S4 → 56, S5–S6 → 66.67.')}</p></div></div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> to compute every G, H, similarity and gain, one split at a time.', 'Ovvoru G, H, similarity, gain-ayum oru split oru thadava compute panna <b>Play</b> press pannunga.')}</p>
    <div class="anim" data-anim="xgbsplit"></div>`,
    help: { say: 'For each threshold add up g and h on the left; the right side is the total minus the left. Then three similarities, then the gain. The biggest gain wins.',
      symbols: [[T('G_L'), L2s('sum of g on the left', 'left-la g-oda sum'), '40 (x ≤ 4.5)'], [T('H_L'), L2s('sum of h on the left (= count)', 'left-la h-oda sum (= count)'), '4'], [T(R`\lambda`), L2s('L2 penalty', 'L2 penalty'), '1'], [T(R`\gamma`), L2s('price of a split', 'split-oda vilai'), '0']],
      steps: [['x ≤ 1.5: G_L = 20, H_L = 1; G_R = −20, H_R = 5.', R`\tfrac12\big(\tfrac{400}{2} + \tfrac{400}{6}\big) = \tfrac12 (200 + 66.67) = 133.33`], ['x ≤ 2.5: G_L = 35, H_L = 2; G_R = −35, H_R = 4.', R`\tfrac12 (408.33 + 245) = 326.67`], ['x ≤ 3.5: G_L = 40, H_L = 3; G_R = −40, H_R = 3.', R`\tfrac12 (400 + 400) = 400`], ['x ≤ 4.5: G_L = 40, H_L = 4; G_R = −40, H_R = 2.', R`\tfrac12 (320 + 533.33) = 426.67 \leftarrow \text{best}`], ['x ≤ 5.5: G_L = 25, H_L = 5; G_R = −25, H_R = 1.', R`\tfrac12 (104.17 + 312.5) = 208.33`], ['Leaf weights and update (η = 0.5).', R`w = -8,\ 13.33;\quad F_1 = 56,\ 66.67`]],
      answer: 'Best split x ≤ 4.5 with gain 426.67; w_L = −8, w_R = 13.33; new predictions 56 and 66.67.',
      tg: { say: 'Ovvoru threshold-kkum left-la g, h-a add pannunga; right = total − left. Appuram moonu similarities, appuram gain. Periya gain jeyikkum.',
        steps: ['x ≤ 1.5: G_L = 20, H_L = 1; G_R = −20, H_R = 5.', 'x ≤ 2.5: G_L = 35, H_L = 2; G_R = −35, H_R = 4.', 'x ≤ 3.5: G_L = 40, H_L = 3; G_R = −40, H_R = 3.', 'x ≤ 4.5: G_L = 40, H_L = 4; G_R = −40, H_R = 2.', 'x ≤ 5.5: G_L = 25, H_L = 5; G_R = −25, H_R = 1.', 'Leaf weights, update (η = 0.5).'],
        answer: 'Best split x ≤ 4.5, gain 426.67; w_L = −8, w_R = 13.33; pudhu predictions 56, 66.67.' } },
    check: { q: 'For the split x ≤ 2.5 (λ = 1): G_L = 35, H_L = 2. What is the left similarity?', opts: ['408.33', '612.5', '−11.67'], ans: 0,
      why: 'Sim_L = G²/(H + λ) = 1225/3 = 408.33. 612.5 is with λ = 0 (1225/2); −11.67 is the leaf weight −35/3.', hint: 'Square G, divide by H + λ.',
      tg: { q: 'x ≤ 2.5 split-ku (λ = 1): G_L = 35, H_L = 2. Left similarity enna?', why: 'Sim_L = G²/(H + λ) = 1225/3 = 408.33. 612.5 = λ = 0 (1225/2); −11.67 = leaf weight −35/3.', hint: 'G-a square panni H + λ-aal divide pannunga.' } } },

  { k: 'Pruning', t: 'Growing the second level, and pruning with γ', b: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Left child</b> S1–S4: G = 40, H = 4, Sim = 320</p>${XGB_TABLE(XSL, true)}</div>
    <div><p><b>Right child</b> S5–S6: G = −40, H = 2, Sim = 533.33</p>${XGB_TABLE(XSR, true)}<p class="stepinfo">Both rows are under-predicted (g = −15, −25): splitting them apart <b>lowers</b> the similarity (112.5 + 312.5 = 425 &lt; 533.33), so the gain is negative even with γ = 0. λ alone stops this split.</p></div></div>
    <table class="t"><tr><th>γ</th><th>Root split x ≤ 4.5 (426.67)</th><th>Left child x ≤ 2.5 (48.33)</th><th>Final tree</th></tr>
      <tr><td>0</td><td>keep</td><td>keep</td><td>3 leaves: w = −11.67 (S1–S2), −1.67 (S3–S4), 13.33 (S5–S6)</td></tr>
      <tr><td>50</td><td>keep (376.67)</td><td><b style="color:var(--red)">prune</b> (48.33 − 50 = −1.67)</td><td>a stump: w = −8, 13.33</td></tr>
      <tr><td>500</td><td><b style="color:var(--red)">prune</b> (−73.33)</td><td>—</td><td>a single leaf: w = −0/7 = 0 (no change this round)</td></tr></table>
    <div class="remember"><b>How XGBoost prunes:</b> grow the tree down to <code>max_depth</code> first, then go <b>bottom-up</b> and remove every split whose gain (before subtracting γ) is below γ. Going bottom-up matters: a weak split high up is kept if a strong split lies below it (a plain "stop early" rule would never find that strong split).</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div><p><b>Left child</b> S1–S4: G = 40, H = 4, Sim = 320</p>${XGB_TABLE(XSL, false)}</div>
    <div><p><b>Right child</b> S5–S6: G = −40, H = 2, Sim = 533.33</p>${XGB_TABLE(XSR, false)}<p class="stepinfo">Rendu rows-um under-predict aagirukku (g = −15, −25): avangala pirichaa similarity <b>korayum</b> (112.5 + 312.5 = 425 &lt; 533.33), so γ = 0-laye gain negative. λ mattume indha split-a nirutthum.</p></div></div>
    <table class="t"><tr><th>γ</th><th>Root split x ≤ 4.5 (426.67)</th><th>Left child x ≤ 2.5 (48.33)</th><th>Final tree</th></tr>
      <tr><td>0</td><td>vechukko</td><td>vechukko</td><td>3 leaves: w = −11.67 (S1–S2), −1.67 (S3–S4), 13.33 (S5–S6)</td></tr>
      <tr><td>50</td><td>vechukko (376.67)</td><td><b style="color:var(--red)">prune</b> (48.33 − 50 = −1.67)</td><td>oru stump: w = −8, 13.33</td></tr>
      <tr><td>500</td><td><b style="color:var(--red)">prune</b> (−73.33)</td><td>—</td><td>oru single leaf: w = −0/7 = 0 (indha round maatram illa)</td></tr></table>
    <div class="remember"><b>XGBoost epdi prune pannum:</b> modhalla tree-a <code>max_depth</code> varaikkum valarkkum, appuram <b>bottom-up</b> poi, gain (γ kazhikkradhukku munnaadi) γ-ku keezha irukura ovvoru split-ayum remove pannum. Bottom-up mukkiyam: mela irukura weak split-ku keezha strong split irundhaa adhu vechukkapadum (plain "seekiram nirutthu" rule andha strong split-a kandupidikkave kandupidikkaadhu).</div>`,
    help: { say: 'Inside a child we repeat the same gain calculation using only that child\'s rows; the child\'s own similarity is now the "root" term. γ is then compared with each gain.',
      steps: [['Left child, x ≤ 1.5: G_L = 20, H_L = 1; G_R = 20, H_R = 3.', R`\tfrac12 (200 + 100 - 320) = -10`], ['Left child, x ≤ 2.5: G_L = 35, H_L = 2; G_R = 5, H_R = 2.', R`\tfrac12 (408.33 + 8.33 - 320) = 48.33`], ['Left child, x ≤ 3.5: G_L = 40, H_L = 3; G_R = 0, H_R = 1.', R`\tfrac12 (400 + 0 - 320) = 40`], ['Right child, x ≤ 5.5.', R`\tfrac12\big(\tfrac{225}{2} + \tfrac{625}{2} - 533.33\big) = \tfrac12 (425 - 533.33) = -54.17`], ['γ = 50 prunes the left child split.', R`48.33 < 50`], ['New leaf weights with γ = 0.', R`-\tfrac{35}{3} = -11.67,\quad -\tfrac{5}{3} = -1.67`]],
      answer: 'γ = 0: 3 leaves (−11.67, −1.67, 13.33). γ = 50: the left split (48.33) is pruned, leaving the stump.',
      tg: { say: 'Child-kulla adhe gain calculation-a andha child-oda rows-a mattum vechu repeat pannrom; child-oda similarity ippo "root" term. Appuram ovvoru gain-um γ-oda compare.',
        steps: ['Left child, x ≤ 1.5: G_L = 20, H_L = 1; G_R = 20, H_R = 3.', 'Left child, x ≤ 2.5: G_L = 35, H_L = 2; G_R = 5, H_R = 2.', 'Left child, x ≤ 3.5: G_L = 40, H_L = 3; G_R = 0, H_R = 1.', 'Right child, x ≤ 5.5.', 'γ = 50 left child split-a prune pannum.', 'γ = 0-oda pudhu leaf weights.'],
        answer: 'γ = 0: 3 leaves (−11.67, −1.67, 13.33). γ = 50: left split (48.33) prune, stump meedhi.' } },
    check: { q: 'A split has gain 30 before subtracting γ. With γ = 40, what happens?', opts: [['It is pruned', 'Prune aagum'], ['It is kept', 'Vechukkapadum'], ['λ is increased', 'λ yetthapadum']], ans: 0,
      why: '30 − 40 = −10 < 0: the split costs more (one extra leaf at price γ) than it gains, so XGBoost removes it, unless a child split below it is worth keeping.', hint: 'Compare the gain with γ.',
      tg: { q: 'Oru split-ku γ kazhikkradhukku munnaadi gain 30. γ = 40-na enna aagum?', why: '30 − 40 = −10 < 0: split gain-a vida vilai (oru extra leaf, vilai γ) adhigam, so XGBoost adha remove pannum, keezha vechukka vendiya child split illaana.', hint: 'Gain-a γ-oda compare pannunga.' } } },

  { k: 'Classification', t: 'XGBoost for pass / fail: log loss in log-odds', b: `
    <p>${L2s('4 students, hours 1, 2, 3, 4; result <b>fail, fail, pass, pass</b> (y = 0, 0, 1, 1). Start with p = 0.5 for everyone (log-odds ŷ = 0). λ = 1, γ = 0, η = 0.3.', '4 students, hours 1, 2, 3, 4; result <b>fail, fail, pass, pass</b> (y = 0, 0, 1, 1). Ellarukkum p = 0.5-la start (log-odds ŷ = 0). λ = 1, γ = 0, η = 0.3.')}</p>
    <table class="t mini"><tr><th>${L2s('student', 'student')}</th><th>x</th><th>y</th><th>p</th><th>g = p − y</th><th>h = p(1 − p)</th></tr><tr><td>A</td><td>1</td><td>0</td><td>0.5</td><td>0.5</td><td>0.25</td></tr><tr><td>B</td><td>2</td><td>0</td><td>0.5</td><td>0.5</td><td>0.25</td></tr><tr><td>C</td><td>3</td><td>1</td><td>0.5</td><td>−0.5</td><td>0.25</td></tr><tr><td>D</td><td>4</td><td>1</td><td>0.5</td><td>−0.5</td><td>0.25</td></tr></table>
    <div class="fbox">${T(R`x \le 2.5:\ G_L = 1,\ H_L = 0.5,\ \text{Sim}_L = \tfrac{1}{1.5} = 0.667;\quad G_R = -1,\ H_R = 0.5,\ \text{Sim}_R = 0.667;\quad \text{Gain} = \tfrac12 (0.667 + 0.667 - 0) = 0.667`)}</div>
    <p>${T(R`w_L = -\tfrac{1}{1.5} = -0.667,\ w_R = 0.667`)}. ${L2s('New log-odds = 0 + 0.3 × (±0.667) = ±0.2, so', 'Pudhu log-odds = 0 + 0.3 × (±0.667) = ±0.2, so')} ${T(R`p = \sigma(0.2) = \tfrac{1}{1 + e^{-0.2}} = 0.5498`)} ${L2s('for C, D and 0.4502 for A, B.', 'C, D-ku, A, B-ku 0.4502.')}</p>
    <div class="remember">${L2s('<b>Leaf values live in log-odds.</b> Add them to ŷ, then apply the sigmoid to get a probability. <b>min_child_weight</b> limits H (the "cover") of a leaf: here each leaf has H = 0.5, so with the xgboost default min_child_weight = 1 this split would be <b>refused</b>; on large data this rarely matters, but it stops leaves with a few very confident rows.', '<b>Leaf values log-odds-la irukku.</b> Avangala ŷ-oda add panni, sigmoid apply panna probability varum. <b>min_child_weight</b> leaf-oda H ("cover")-a limit pannum: inga ovvoru leaf-kkum H = 0.5, so xgboost default min_child_weight = 1-oda indha split <b>maruthudum</b>; periya data-la idhu perumbaalum prachanai illa, aana konjam romba confident rows irukura leaves-a thadukkum.')}</div>`,
    tb: `
    <p>4 students, hours 1, 2, 3, 4; result <b>fail, fail, pass, pass</b> (y = 0, 0, 1, 1). Ellarukkum p = 0.5-la start (log-odds ŷ = 0). λ = 1, γ = 0, η = 0.3.</p>
    <table class="t mini"><tr><th>student</th><th>x</th><th>y</th><th>p</th><th>g = p − y</th><th>h = p(1 − p)</th></tr><tr><td>A</td><td>1</td><td>0</td><td>0.5</td><td>0.5</td><td>0.25</td></tr><tr><td>B</td><td>2</td><td>0</td><td>0.5</td><td>0.5</td><td>0.25</td></tr><tr><td>C</td><td>3</td><td>1</td><td>0.5</td><td>−0.5</td><td>0.25</td></tr><tr><td>D</td><td>4</td><td>1</td><td>0.5</td><td>−0.5</td><td>0.25</td></tr></table>
    <div class="fbox">${T(R`x \le 2.5:\ G_L = 1,\ H_L = 0.5,\ \text{Sim}_L = \tfrac{1}{1.5} = 0.667;\quad G_R = -1,\ H_R = 0.5,\ \text{Sim}_R = 0.667;\quad \text{Gain} = \tfrac12 (0.667 + 0.667 - 0) = 0.667`)}</div>
    <p>${T(R`w_L = -\tfrac{1}{1.5} = -0.667,\ w_R = 0.667`)}. Pudhu log-odds = 0 + 0.3 × (±0.667) = ±0.2, so ${T(R`p = \sigma(0.2) = \tfrac{1}{1 + e^{-0.2}} = 0.5498`)} C, D-ku; A, B-ku 0.4502.</p>
    <div class="remember"><b>Leaf values log-odds-la irukku.</b> Avangala ŷ-oda add panni, sigmoid apply panna probability varum. <b>min_child_weight</b> leaf-oda H ("cover")-a limit pannum: inga ovvoru leaf-kkum H = 0.5, so xgboost default min_child_weight = 1-oda indha split <b>maruthudum</b>; periya data-la idhu perumbaalum prachanai illa, aana konjam romba confident rows irukura leaves-a thadukkum.</div>`,
    help: { say: 'Same formulas, only g and h change: g = p − y, h = p(1 − p). The leaf weight is a change in log-odds; the sigmoid turns the new log-odds into a probability.',
      words: [['Log-odds', L2s('ln(p / (1 − p)); 0 means p = 0.5', 'ln(p / (1 − p)); 0 na p = 0.5')], ['Sigmoid σ', L2s('σ(z) = 1 / (1 + e^(−z)), turns log-odds into a probability', 'σ(z) = 1 / (1 + e^(−z)), log-odds-a probability-aa maathum')], ['Cover', L2s('H of a leaf = Σ p(1 − p)', 'leaf-oda H = Σ p(1 − p)')]],
      steps: [['Gradients and hessians at p = 0.5.', R`g = 0.5, 0.5, -0.5, -0.5;\ h = 0.25 \text{ each}`], ['Left leaf (A, B).', R`G_L = 1,\ H_L = 0.5,\ \text{Sim}_L = \tfrac{1}{0.5 + 1} = 0.667`], ['Gain of x ≤ 2.5 (root G = 0).', R`\tfrac12 (0.667 + 0.667 - 0) - 0 = 0.667`], ['Leaf weights.', R`w_L = -\tfrac{1}{1.5} = -0.667,\ w_R = +0.667`], ['New probability for C (η = 0.3).', R`\sigma(0 + 0.3 \times 0.667) = \sigma(0.2) = 0.5498`]],
      answer: 'Gain 0.667; w = ∓0.667; p becomes 0.4502 for A, B and 0.5498 for C, D after one tree with η = 0.3.',
      tg: { say: 'Adhe formulas, g, h mattum maarum: g = p − y, h = p(1 − p). Leaf weight = log-odds-la maatram; sigmoid pudhu log-odds-a probability-aa maathum.',
        steps: ['p = 0.5-la gradients, hessians.', 'Left leaf (A, B).', 'x ≤ 2.5-oda gain (root G = 0).', 'Leaf weights.', 'C-ku pudhu probability (η = 0.3).'],
        answer: 'Gain 0.667; w = ∓0.667; η = 0.3-oda oru tree-ku appuram A, B-ku p 0.4502, C, D-ku 0.5498.' } },
    check: { q: 'A leaf output (log-odds) is +0.667 and η = 0.3. A row starts at log-odds 0. What is its new probability?', opts: ['σ(0.2) ≈ 0.55', '0.2', '0.5 + 0.667 = 1.167'], ans: 0,
      why: 'New log-odds = 0 + 0.3 × 0.667 = 0.2; probability = σ(0.2) = 1/(1 + e^(−0.2)) ≈ 0.5498. Leaf values are added in log-odds, not to the probability.', hint: 'Add in log-odds, then apply the sigmoid.',
      tg: { q: 'Oru leaf output (log-odds) +0.667, η = 0.3. Oru row log-odds 0-la start. Adhoda pudhu probability enna?', why: 'Pudhu log-odds = 0 + 0.3 × 0.667 = 0.2; probability = σ(0.2) ≈ 0.5498. Leaf values log-odds-la add aagum, probability-la illa.', hint: 'Log-odds-la add panni sigmoid apply pannunga.' } } },

  { k: 'XGBoost', t: 'What makes XGBoost "extreme": system tricks and hyperparameters', b: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <ul class="pts">
      <li><b>Shrinkage + column subsampling:</b> η on every tree, and each tree (or level) sees only a random part of the features (<code>colsample_bytree</code>), as in Random Forest (Topic 30).</li>
      <li><b>Row subsampling:</b> each tree is trained on a random fraction of the rows (<code>subsample</code>): stochastic gradient boosting, less variance, faster.</li>
      <li><b>Sparsity-aware split finding:</b> missing values go in a <b>default direction</b> in each node; XGBoost tries "all missing go left" and "all missing go right" and keeps the larger gain.</li>
      <li><b>Weighted quantile sketch:</b> instead of every value, try only about 1/ε candidate thresholds at quantiles of x, where each row is weighted by its h.</li>
      <li><b>Cache-aware column blocks:</b> data is sorted once into compressed column blocks, reused in every round; gradient statistics are prefetched into a buffer; features are scanned in parallel; blocks can live on disk (out-of-core).</li>
    </ul></div><div>${XGB_CODE}</div></div>
    ${HYP_TABLE(true)}`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <ul class="pts">
      <li><b>Shrinkage + column subsampling:</b> ovvoru tree-kkum η, ovvoru tree-um (illa level-um) features-oda random part mattum paakkum (<code>colsample_bytree</code>), Random Forest (Topic 30) maadhiri.</li>
      <li><b>Row subsampling:</b> ovvoru tree-um rows-oda random fraction-la train aagum (<code>subsample</code>): stochastic gradient boosting, kammi variance, fast.</li>
      <li><b>Sparsity-aware split finding:</b> missing values ovvoru node-layum oru <b>default direction</b>-la pogum; XGBoost "ella missing-um left" , "ella missing-um right" rendaiyum try panni periya gain-a vechukkum.</li>
      <li><b>Weighted quantile sketch:</b> ovvoru value-kkum badhila, x-oda quantiles-la kittatthatta 1/ε candidate thresholds mattum try pannum; ovvoru row-um adhoda h-aal weight aagum.</li>
      <li><b>Cache-aware column blocks:</b> data oru thadava sort panni compressed column blocks-aa vechu ovvoru round-um reuse; gradient statistics buffer-ku prefetch; features parallel-aa scan; blocks disk-la irukkalaam (out-of-core).</li>
    </ul></div><div>${XGB_CODE}</div></div>
    ${HYP_TABLE(false)}`,
    help: { say: 'XGBoost = regularised second-order boosting + engineering. The hyperparameters fall in three groups: how many and how big steps (n_estimators, learning_rate), how complex each tree is (max_depth, lambda, gamma, min_child_weight), and how much randomness (subsample, colsample_bytree).',
      words: [['Default direction', L2s('the side of a node that rows with a missing value go to', 'missing value irukura rows pogura node-oda side')], ['Quantile', L2s('a value below which a given fraction of the data lies', 'data-oda oru fraction keezha irukura value')], ['Early stopping', L2s('stop adding trees when the validation error has not improved for k rounds', 'k rounds validation error improve aagalana trees add panradha nirutthu')]],
      steps: [['Exact greedy: every distinct value of a feature is a candidate. For n = 10 lakh rows that is up to 10 lakh thresholds per feature.', R`n - 1 \text{ candidates}`], ['Quantile sketch with ε = 0.01: about 100 candidates.', R`1/\varepsilon = 100`], ['subsample = 0.8 on 10 lakh rows: rows per tree.', R`0.8 \times 10^6 = 8 \times 10^5`], ['colsample_bytree = 0.5 with 40 features.', R`20 \text{ features per tree}`]],
      answer: 'Speed: sketch, blocks, cache, parallel; accuracy and safety: shrinkage, subsampling, λ, γ, early stopping.',
      tg: { say: 'XGBoost = regularised second-order boosting + engineering. Hyperparameters moonu groups: evlo steps, evlo periya steps (n_estimators, learning_rate); ovvoru tree evlo complex (max_depth, lambda, gamma, min_child_weight); evlo randomness (subsample, colsample_bytree).',
        steps: ['Exact greedy: feature-oda ovvoru distinct value-um candidate. n = 10 lakh rows-ku feature-ku 10 lakh thresholds varaikkum.', 'ε = 0.01 quantile sketch: kittatthatta 100 candidates.', '10 lakh rows-la subsample = 0.8: tree-ku rows.', '40 features-oda colsample_bytree = 0.5.'],
        answer: 'Speed: sketch, blocks, cache, parallel; accuracy, safety: shrinkage, subsampling, λ, γ, early stopping.' } },
    check: { q: 'A column has many missing values. How does XGBoost handle them in a split?', opts: [['It learns a default direction (left or right) with the larger gain', 'Periya gain kudukkura default direction (left illa right) kathukkum'], ['It deletes those rows', 'Andha rows-a delete pannum'], ['It always fills them with the mean', 'Eppovum mean-aal fill pannum']], ans: 0,
      why: 'Sparsity-aware split finding tries sending all missing rows left and then right, computes the gain both ways, and stores the better side as the default direction of the node.', hint: 'Think of "sparsity-aware".',
      tg: { q: 'Oru column-la neraya missing values. Split-la XGBoost avangala epdi handle pannum?', why: 'Sparsity-aware split finding ella missing rows-ayum left, appuram right anuppi, rendu vazhiyilum gain compute panni, better side-a node-oda default direction-aa store pannum.', hint: '"Sparsity-aware" nu yosinga.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: MIST_EN, tb: MIST_TG,
    help: { say: 'Most bugs flip a sign (residual, leaf weight), forget the square or the ½, or start from 0 instead of the mean. Check one round by hand against the worked example.',
      steps: [['Wrong residual sign r = F − y on S6, then F + 0.5 h.', R`60 + 0.5 \times (-25) = 47.5 \ (\text{further from } 85)`], ['Wrong leaf weight sign: +G/(H+λ) for the left leaf.', R`+40/5 = +8 \ (\text{S1–S4 pushed up, but they were over-predicted})`], ['Missing square in the similarity: G/(H + λ) for the right leaf.', R`-40/3 = -13.33 < 0 \ (\text{a "negative quality"})`], ['Forgetting the ½: gain of x ≤ 4.5 would be 853.33 instead of 426.67.', R`320 + 533.33 = 853.33`]],
      answer: 'Residual y − F, weight −G/(H + λ), similarity G²/(H + λ), gain with ½ and − Sim_root − γ.',
      tg: { say: 'Perumbaalum bugs oru sign-a thirupum (residual, leaf weight), square illa ½-a marakkum, illa mean-ku badhila 0-la start pannum. Oru round-a kaila worked example-oda check pannunga.',
        steps: ['S6-la thappaana residual sign r = F − y, appuram F + 0.5 h.', 'Thappaana leaf weight sign: left leaf-ku +G/(H+λ).', 'Similarity-la square illa: right leaf-ku G/(H + λ).', '½ marandhaa: x ≤ 4.5-oda gain 426.67-ku badhila 853.33.'],
        answer: 'Residual y − F, weight −G/(H + λ), similarity G²/(H + λ), gain ½-oda, − Sim_root − γ.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace best_split, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>best_split(hours, g, h, 1, 0)</code> with g = F − y = [20, 15, 5, 0, −15, −25] and h = 1. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the rows with the current threshold. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'g = F − y = [20, 15, 5, 0, −15, −25], h = 1 vechu <code>best_split(hours, g, h, 1, 0)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> rows, current threshold-oda. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function sums g and h for the whole node once, then for each midpoint sums the left side, gets the right side by subtraction, scores the split and keeps the best one with its two leaf weights.',
      symbols: [['<code>G, H</code>', L2s('sums over the whole node', 'mottha node-oda sums'), '0, 6'], ['<code>t</code>', L2s('the current threshold (midpoint)', 'current threshold (midpoint)'), '1.5 … 5.5'], ['<code>L</code>', L2s('boolean mask of rows with x ≤ t', 'x ≤ t rows-oda boolean mask'), '[T, T, T, T, F, F]'], ['<code>gain</code>', L2s('½(Sim_L + Sim_R − Sim_root) − γ', '½(Sim_L + Sim_R − Sim_root) − γ'), '426.67'], ['<code>best</code>', L2s('(gain, t, w_L, w_R) of the best split so far', 'ippo varaikkum best split-oda (gain, t, w_L, w_R)'), '(426.67, 4.5, −8, 13.33)']],
      steps: [['5 thresholds are tried.', R`1.5,\ 2.5,\ 3.5,\ 4.5,\ 5.5`], ['Gains in order.', R`133.33,\ 326.67,\ 400,\ 426.67,\ 208.33`], ['best changes at t = 1.5, 2.5, 3.5, 4.5 (each gain is bigger than the last), not at 5.5.', R`4 \text{ updates}`], ['Returned.', R`(426.67,\ 4.5,\ -8,\ 13.33)`]],
      answer: 'best_split returns gain 426.67 at t = 4.5 with leaf weights −8 and 13.33.',
      tg: { say: 'Function mottha node-ku g, h-a oru thadava sum pannum, appuram ovvoru midpoint-kkum left side sum, right side kazhippu moolam, split score panni, best-a adhoda rendu leaf weights-oda vechukkum.',
        steps: ['5 thresholds try aagum.', 'Order-la gains.', 'best t = 1.5, 2.5, 3.5, 4.5-la maarum (ovvoru gain-um munnaadi-a vida periyadhu), 5.5-la illa.', 'Return aanadhu.'],
        answer: 'best_split t = 4.5-la gain 426.67, leaf weights −8, 13.33 return pannum.' } } },
];

/* ---------- Maths lab ---------- */
/* a noisy 1-D data set (seed 17): 40 training points and 60 test points around 50 + 20 sin(x / 1.6) */
const LR_D = {
  xtr: [0.4, 0.5, 0.6, 0.6, 0.7, 0.8, 1.2, 1.4, 1.5, 1.6, 1.9, 2.0, 2.8, 2.9, 2.9, 3.0, 3.6, 4.0, 4.2, 4.4, 4.8, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 6.0, 6.4, 6.5, 6.6, 6.8, 7.2, 7.9, 7.9, 8.3, 8.6, 8.8, 8.9, 9.5],
  ytr: [55.6, 58.0, 63.1, 62.5, 61.9, 62.4, 56.6, 53.1, 59.2, 86.9, 69.3, 64.8, 73.0, 70.0, 73.2, 73.3, 60.1, 57.3, 66.6, 51.7, 54.3, 43.1, 48.0, 49.0, 39.3, 48.9, 36.4, 33.9, 33.5, 34.8, 28.6, 14.3, 25.7, 32.2, 33.6, 32.7, 50.6, 39.6, 31.8, 43.2],
  xte: [0.4, 0.6, 1.2, 1.3, 1.6, 1.6, 1.6, 1.7, 1.9, 2.1, 2.3, 2.4, 2.4, 2.7, 3.1, 3.1, 3.4, 3.5, 3.6, 3.7, 4.1, 4.3, 4.5, 4.8, 4.8, 4.9, 4.9, 5.0, 5.1, 5.2, 5.4, 5.8, 5.9, 6.0, 6.4, 6.5, 6.6, 6.9, 7.0, 7.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.8, 7.8, 7.9, 7.9, 8.1, 8.2, 8.5, 8.6, 8.7, 8.9, 9.0, 9.3, 9.5, 9.5, 9.7],
  yte: [61.1, 55.4, 70.1, 64.7, 82.0, 65.8, 61.8, 67.9, 64.5, 67.4, 66.1, 63.6, 76.3, 69.9, 70.0, 58.5, 75.1, 54.5, 64.2, 65.0, 50.7, 68.4, 52.5, 49.3, 53.9, 56.4, 54.8, 45.4, 50.0, 47.3, 51.0, 47.8, 39.8, 40.4, 40.6, 34.0, 34.6, 39.0, 32.0, 32.5, 27.0, 28.0, 30.4, 35.7, 21.7, 28.3, 32.6, 35.0, 31.5, 27.5, 35.8, 34.6, 37.0, 30.7, 38.1, 36.4, 38.5, 36.1, 35.9, 35.6],
};
const LR_M = 200;
/* train / test MSE after every round of stump boosting (fast: prefix sums over the sorted x) */
const curveJS = eta => {
  const { xtr, ytr, xte, yte } = LR_D, n = xtr.length, base = mean(ytr);
  const F = ytr.map(() => base), Ft = yte.map(() => base);
  const mse = (a, b) => mean(a.map((v, i) => sq(v - b[i])));
  const tr = [mse(ytr, F)], te = [mse(yte, Ft)];
  for (let m = 1; m <= LR_M; m++){
    const r = ytr.map((v, i) => v - F[i]), tot = sum(r);
    let acc = 0, best = null;
    for (let k = 0; k < n - 1; k++){
      acc += r[k];
      if (xtr[k] === xtr[k + 1]) continue;
      const nL = k + 1, sc = acc * acc / nL + sq(tot - acc) / (n - nL);
      if (!best || sc > best.sc + 1e-12) best = { sc, t: (xtr[k] + xtr[k + 1]) / 2, wl: acc / nL, wr: (tot - acc) / (n - nL) };
    }
    xtr.forEach((v, i) => { F[i] += eta * (v <= best.t ? best.wl : best.wr); });
    xte.forEach((v, i) => { Ft[i] += eta * (v <= best.t ? best.wl : best.wr); });
    tr.push(mse(ytr, F)); te.push(mse(yte, Ft));
  }
  let bi = 1; for (let m = 1; m <= LR_M; m++) if (te[m] < te[bi]) bi = m;
  return { tr, te, bi, best: te[bi], end: te[LR_M], endTr: tr[LR_M] };
};
const zoneEta = e => e < 0.03 ? 'mid' : e <= 0.12 ? 'ok' : e <= 0.35 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const numIn = (k, label, v, w) => `<label><span>${label}</span><input data-k="${k}" type="text" value="${v}"${w ? ` style="width:${w}"` : ''}></label>`;

const MATHLAB = [
  { t: 'Learning rate η: train and test error', tag: 'Shrinkage',
    intro: { word: 'Learning rate (shrinkage) η', plain: 'The learning rate decides how much of each new tree we trust. Big η: the training error falls very fast, but the model soon starts to learn the noise. Small η: slow and careful, needs many trees.',
      maths: `${T(R`F_m = F_{m-1} + \eta\, h_m`)}; after M rounds ${T(R`F_M = F_0 + \eta \sum_{m=1}^{M} h_m`)}. Roughly ${T(R`\eta \times M`)} sets how far the model has moved.`,
      ml: 'In XGBoost <code>learning_rate</code> (alias <code>eta</code>, default 0.3); in scikit-learn <code>learning_rate</code> (default 0.1). In practice: pick a small η (0.05–0.1) and let early stopping choose the number of trees on a validation set.',
      eg: 'On the data below with 200 stumps: η = 0.01 is still underfitting (test MSE 39.8), η = 0.05 is best (28.7 at round 200), η = 1 reaches its best test MSE 44.1 at round 13 and ends at 76.7.',
      tg: { plain: 'Ovvoru pudhu tree-ayum evlo nambanum nu learning rate mudivu pannum. Periya η: training error romba vegamaa korayum, aana model seekiram noise-a kathukka aarambikkum. Chinna η: slow, careful, neraya trees venum.',
        maths: `${T(R`F_m = F_{m-1} + \eta\, h_m`)}; M rounds-ku appuram ${T(R`F_M = F_0 + \eta \sum h_m`)}. Kittatthatta ${T(R`\eta \times M`)} model evlo dhooram nagarndhuchu nu sollum.`,
        ml: 'XGBoost-la <code>learning_rate</code> (alias <code>eta</code>, default 0.3); scikit-learn-la <code>learning_rate</code> (default 0.1). Practice-la: chinna η (0.05–0.1) eduthu, validation set-la early stopping trees ennikkai-a choose panna vidunga.',
        eg: 'Keezha irukura data-la 200 stumps-oda: η = 0.01 innum underfit (test MSE 39.8), η = 0.05 best (round 200-la 28.7), η = 1 round 13-la adhoda best test MSE 44.1, kadaisiya 76.7.' } },
    say: 'Move <b>η</b>. The graph shows the training MSE (blue) and the test MSE (red) after every round of stump boosting on 40 noisy points (test: 60 new points). The dashed line marks the round with the lowest test error; after it the red curve rises: overfitting. Then take the tour.',
    say_tg: '<b>η</b>-a nagatthunga. 40 noisy points-la stump boosting-oda ovvoru round-kkum appuram training MSE (blue), test MSE (red) graph kaattum (test: 60 pudhu points). Dashed line chinna test error irukura round; adhukku appuram red curve yerum: overfitting. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('η 0.03 to 0.12: test error keeps low for all 200 trees', 'η 0.03–0.12: 200 trees varaikkum test error kammi')}</span><span class="z-mid">⚠ ${L2('η below 0.03: too slow (underfit) · 0.12 to 0.35: good only with early stopping', 'η 0.03-ku keezha: romba slow (underfit) · 0.12–0.35: early stopping irundhaa mattum nalladhu')}</span><span class="z-bad">❌ ${L2('η above 0.35: overfits within a few rounds', 'η 0.35-ku mela: sila rounds-laye overfit')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when η changes (impact table, 200 trees)', 'η maarum bodhu enna aagum (impact table, 200 trees)')}</div><div class="imp"></div>`;
      const ETAS = [0.01, 0.03, 0.05, 0.1, 0.2, 0.3, 0.5, 1.0], cache = {};
      const C = e => { const k = e.toFixed(2); return cache[k] || (cache[k] = curveJS(e)); };
      const top = Math.ceil(Math.max(C(0.1).tr[0], C(0.1).te[0]) / 50) * 50;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, LR_M], y: [0, top], xlabel: 'boosting round m', ylabel: 'mean squared error' });
      const fnsOf = c => [{ f: x => c.tr[Math.max(0, Math.min(LR_M, Math.round(x)))], color: '#2e44b8', label: 'train MSE' }, { f: x => c.te[Math.max(0, Math.min(LR_M, Math.round(x)))], color: '#c9403a', label: 'test MSE' }];
      const bandsOf = c => c.end > c.best + 3 ? [{ x1: 0, x2: c.bi, color: '#0f766e', label: '✅ learning' }, { x1: c.bi, x2: LR_M, color: '#c9403a', label: '❌ overfitting' }] : [{ x1: 0, x2: LR_M, color: c.bi >= LR_M - 5 ? '#d97706' : '#0f766e', label: c.bi >= LR_M - 5 ? '⚠ still improving at 200' : '✅ stable' }];
      let eta = 0.1;
      const go = () => {
        const c = C(eta), z = zoneEta(eta);
        pl.draw({ fns: fnsOf(c), bands: bandsOf(c), vlines: [{ x: c.bi, label: `best test: round ${c.bi}` }], points: [{ x: c.bi, y: c.best, color: '#c9403a', label: f2(c.best) }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>η = ${eta}</b>: the test error is lowest at round ${c.bi} (${f2(c.best)}) and is still ${f2(c.end)} at round 200. Safe even if you forget early stopping.`, `✅ <b>η = ${eta}</b>: test error round ${c.bi}-la kammi (${f2(c.best)}), round 200-la-um ${f2(c.end)}. Early stopping marandhaalum safe.`)
          : eta < 0.03 ? L2(`⚠ <b>η = ${eta}</b>: too slow. After 200 trees the test MSE is still ${f2(c.end)} and falling: you need many more trees (and more time).`, `⚠ <b>η = ${eta}</b>: romba slow. 200 trees-ku appuram-um test MSE ${f2(c.end)}, innum korayudhu: innum neraya trees (neraya time) venum.`)
          : z === 'mid' ? L2(`⚠ <b>η = ${eta}</b>: best test MSE ${f2(c.best)} at round ${c.bi}, but ${f2(c.end)} at round 200. Good only if early stopping stops near round ${c.bi}.`, `⚠ <b>η = ${eta}</b>: best test MSE round ${c.bi}-la ${f2(c.best)}, aana round 200-la ${f2(c.end)}. Early stopping round ${c.bi} pakkam nirutthinaa mattum nalladhu.`)
          : L2(`❌ <b>η = ${eta}</b>: the training MSE drops to ${f2(c.endTr)} but the test MSE climbs to ${f2(c.end)}. Each tree jumps too far and starts fitting noise after ${c.bi} rounds.`, `❌ <b>η = ${eta}</b>: training MSE ${f2(c.endTr)}-ku korayudhu, aana test MSE ${f2(c.end)}-ku yerudhu. Ovvoru tree-um romba dhooram kudhikkudhu, ${c.bi} rounds-ku appuram noise-a fit pannudhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('best test MSE', 'best test MSE')} ${f2(c.best)} @ ${c.bi}</div>${tex(`F_m = F_{m-1} + ${eta}\\,h_m`)}${tex(`\\text{MSE}_{\\text{test}}(200) = ${f2(c.end)},\\quad \\text{MSE}_{\\text{train}}(200) = ${f2(c.endTr)}`)}<p class="stepinfo">${L2(`η × rounds to the best point = ${f2(eta * c.bi)}`, `Best point varaikkum η × rounds = ${f2(eta * c.bi)}`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('best test MSE', 'best test MSE')}</th><th>${L2('at round', 'round')}</th><th>${L2('test MSE at 200', '200-la test MSE')}</th><th>${L2('train MSE at 200', '200-la train MSE')}</th><th>zone</th></tr>${ETAS.concat(ETAS.includes(eta) ? [] : [eta]).sort((a, b) => a - b).map(e => { const d = C(e); return `<tr class="${Math.abs(e - eta) < 1e-9 ? 'cur' : ''}"><td>${e}</td><td>${f2(d.best)}</td><td>${d.bi}</td><td>${f2(d.end)}</td><td>${f2(d.endTr)}</td><td>${ZI[zoneEta(e)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η (learning rate)', min: 0.01, max: 1, step: 0.01, value: eta, fmt: v => v.toFixed(2), onInput: v => { eta = Math.round(v * 100) / 100; go(); } });
      go();
      const step = (e, en, tg) => { const c = C(e); return { t: L2(en, tg), tex: `\\eta = ${e}:\\ \\min \\text{MSE}_{test} = ${f2(c.best)} \\text{ at } m = ${c.bi},\\ \\text{MSE}_{test}(200) = ${f2(c.end)}`, draw: { fns: fnsOf(c), bands: bandsOf(c), vlines: [{ x: c.bi, label: `round ${c.bi}` }], points: [] } }; };
      MK.tour(el.querySelector('.tourh'), pl, [
        step(0.01, '<b>1 · η = 0.01.</b> Each tree moves the prediction only 1% of the way. After 200 trees both curves are still falling: underfitting.', '<b>1 · η = 0.01.</b> Ovvoru tree-um prediction-a 1% dhooram mattum nagathum. 200 trees-ku appuram-um rendu curves-um korayudhu: underfitting.'),
        step(0.05, '<b>2 · η = 0.05.</b> The test curve reaches its floor near round 166 and stays there.', '<b>2 · η = 0.05.</b> Test curve round 166 pakkam adhoda floor-a thottu anga-ye irukku.'),
        step(0.3, '<b>3 · η = 0.3 (xgboost default).</b> Best test error comes early (round 24), then rises: here early stopping is essential.', '<b>3 · η = 0.3 (xgboost default).</b> Best test error seekiram varum (round 24), appuram yerum: inga early stopping kattaayam.'),
        step(1.0, '<b>4 · η = 1.</b> The training curve dives to almost 0, the test curve shoots up: the trees memorise the noise of 40 points.', '<b>4 · η = 1.</b> Training curve kittatthatta 0-ku vizhum, test curve mela pogum: trees 40 points-oda noise-a memorise pannum.'),
      ], { title: L2('How η works on this graph', 'η indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'λ: how leaf weights shrink', tag: 'Regularisation',
    intro: { word: 'L2 regularisation λ (reg_lambda)', plain: 'λ is added to the number of rows (H) in the denominator of the leaf weight. A leaf with many rows hardly changes; a leaf with one or two rows is pulled strongly towards 0. So the model does not trust tiny leaves.',
      maths: `${T(R`w^* = -\frac{G}{H + \lambda}`)}; shrink factor ${T(R`\frac{H}{H + \lambda}`)} compared with ${T(R`\lambda = 0`)}. Similarity ${T(R`\frac{G^2}{H + \lambda}`)} also falls, so gains fall.`,
      ml: 'XGBoost <code>reg_lambda</code> (default 1); scikit-learn HistGradientBoosting <code>l2_regularization</code> (default 0). Raise it when the trees overfit small groups of rows.',
      eg: 'Left leaf S1–S4 (G = 40, H = 4): w = −10 (λ = 0), −8 (λ = 1), −4.44 (λ = 5). A one-row leaf with S6 alone (G = −25, H = 1): 25, 12.5, 4.17.',
      tg: { plain: 'Leaf weight-oda denominator-la rows ennikkai (H)-oda λ serum. Neraya rows irukura leaf konjam dhaan maarum; oru rendu rows irukura leaf 0 pakkam strong-aa izhukkapadum. So model chinna leaves-a nambaadhu.',
        maths: `${T(R`w^* = -\frac{G}{H + \lambda}`)}; λ = 0-oda compare panna shrink factor ${T(R`\frac{H}{H + \lambda}`)}. Similarity ${T(R`\frac{G^2}{H + \lambda}`)}-um korayum, so gains korayum.`,
        ml: 'XGBoost <code>reg_lambda</code> (default 1); scikit-learn HistGradientBoosting <code>l2_regularization</code> (default 0). Trees chinna rows groups-a overfit pannaa idha yetthunga.',
        eg: 'Left leaf S1–S4 (G = 40, H = 4): w = −10 (λ = 0), −8 (λ = 1), −4.44 (λ = 5). S6 mattum irukura one-row leaf (G = −25, H = 1): 25, 12.5, 4.17.' } },
    say: 'Move <b>λ</b>. Blue: the weight of the 4-row leaf S1–S4 (G = 40, H = 4). Purple: the weight of a 1-row leaf with only S6 (G = −25, H = 1). The table shows the shrink and the gains of two splits of our data. Then take the tour.',
    say_tg: '<b>λ</b>-a nagatthunga. Blue: 4-row leaf S1–S4-oda weight (G = 40, H = 4). Purple: S6 mattum irukura 1-row leaf-oda weight (G = −25, H = 1). Table shrink-um namma data-voda rendu splits-oda gains-um kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('λ from 0.5 to 5: tiny leaves are tamed, big leaves barely change', 'λ 0.5–5: chinna leaves adangum, periya leaves konjam dhaan maarum')}</span><span class="z-mid">⚠ ${L2('λ = 0 (one row is trusted fully) · λ 5 to 10: heavy shrink', 'λ = 0 (oru row-a muzhusaa nambum) · λ 5–10: romba shrink')}</span><span class="z-bad">❌ ${L2('λ above 10: every leaf is near 0, the model learns very slowly (underfit)', 'λ 10-ku mela: ella leaf-um 0 pakkam, model romba slow-aa kathukkum (underfit)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when λ changes (impact table)', 'λ maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const zl = l => l < 0.5 ? 'mid' : l <= 5 ? 'ok' : l <= 10 ? 'mid' : 'bad';
      const BANDS = [{ x1: 0, x2: 0.5, color: '#d97706', label: '⚠' }, { x1: 0.5, x2: 5, color: '#0f766e', label: '✅' }, { x1: 5, x2: 10, color: '#d97706', label: '⚠' }, { x1: 10, x2: 20, color: '#c9403a', label: '❌' }];
      const FN = [{ f: l => wJS(40, 4, l), color: '#2e44b8', label: 'w (S1–S4: G=40, H=4)' }, { f: l => wJS(-25, 1, l), color: '#6d4bc2', label: 'w (S6 alone: G=−25, H=1)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 20], y: [-12, 26], xlabel: 'λ (reg_lambda)', ylabel: 'leaf weight w*', fns: FN, bands: BANDS });
      let lam = 1;
      const go = () => {
        const a = wJS(40, 4, lam), b = wJS(-25, 1, lam), z = zl(lam), S = xgbSplits(HX, G0, H0, lam, 0);
        pl.draw({ points: [{ x: lam, y: a, color: '#2e44b8', label: f2(a) }, { x: lam, y: b, color: '#6d4bc2', label: f2(b) }], vlines: [{ x: lam, label: `λ = ${lam}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>λ = ${lam}</b>: the 4-row leaf keeps ${Math.round(400 / (4 + lam))}% of its value, the 1-row leaf only ${Math.round(100 / (1 + lam))}%. Tiny leaves are no longer trusted blindly.`, `✅ <b>λ = ${lam}</b>: 4-row leaf adhoda value-la ${Math.round(400 / (4 + lam))}% vechukkum, 1-row leaf ${Math.round(100 / (1 + lam))}% mattum. Chinna leaves-a kanmoodi nambradhu illa.`)
          : lam < 0.5 ? L2(`⚠ <b>λ = ${lam}</b>: almost no shrinkage. A leaf with only S6 would jump by ${f2(b)} marks on the evidence of one student.`, `⚠ <b>λ = ${lam}</b>: kittatthatta shrink illa. S6 mattum irukura leaf oru student-oda aadhaarathula ${f2(b)} marks kudhikkum.`)
          : z === 'mid' ? L2(`⚠ <b>λ = ${lam}</b>: strong shrink: even the 4-row leaf keeps only ${Math.round(400 / (4 + lam))}%. You will need more trees or a larger η.`, `⚠ <b>λ = ${lam}</b>: strong shrink: 4-row leaf-um ${Math.round(400 / (4 + lam))}% mattum vechukkum. Adhiga trees illa periya η venum.`)
          : L2(`❌ <b>λ = ${lam}</b>: all leaf weights are close to 0 (${f2(a)}, ${f2(b)}). Each tree barely moves the prediction: underfitting.`, `❌ <b>λ = ${lam}</b>: ella leaf weights-um 0 pakkam (${f2(a)}, ${f2(b)}). Ovvoru tree-um prediction-a konjam kooda nagathaadhu: underfitting.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`w_{S1..S4} = -\\frac{40}{4 + ${lam}} = ${f2(a)}`)}${tex(`w_{S6} = -\\frac{-25}{1 + ${lam}} = ${f2(b)}`)}${tex(`\\text{Gain}(x \\le 4.5) = \\tfrac12\\Big(\\frac{1600}{${4 + lam}} + \\frac{1600}{${2 + lam}} - 0\\Big) = ${f2(S.rows[3].gain)}`)}<p class="stepinfo">${L2(`Best split at this λ: x ≤ ${S.best.t} (gain ${f2(S.best.gain)}).`, `Indha λ-la best split: x ≤ ${S.best.t} (gain ${f2(S.best.gain)}).`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>λ</th><th>w (S1–S4)</th><th>${L2('kept', 'meedhi')}</th><th>w (S6)</th><th>${L2('kept', 'meedhi')}</th><th>Gain x ≤ 4.5</th><th>Gain x ≤ 5.5</th><th>${L2('best split', 'best split')}</th><th>zone</th></tr>${[0, 0.5, 1, 2, 5, 10, 20].concat([0, 0.5, 1, 2, 5, 10, 20].includes(lam) ? [] : [lam]).sort((p, q) => p - q).map(l => { const s = xgbSplits(HX, G0, H0, l, 0); return `<tr class="${l === lam ? 'cur' : ''}"><td>${l}</td><td>${f2(wJS(40, 4, l))}</td><td>${Math.round(400 / (4 + l))}%</td><td>${f2(wJS(-25, 1, l))}</td><td>${Math.round(100 / (1 + l))}%</td><td>${f2(s.rows[3].gain)}</td><td>${f2(s.rows[4].gain)}</td><td>x ≤ ${s.best.t}</td><td>${ZI[zl(l)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'λ', min: 0, max: 20, step: 0.5, value: lam, fmt: v => String(v), onInput: v => { lam = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · λ = 0.</b> The leaf weight is the plain mean residual: −10 for S1–S4, +25 for S6 alone. This is ordinary gradient boosting.', '<b>1 · λ = 0.</b> Leaf weight = plain mean residual: S1–S4-ku −10, S6 mattum-ku +25. Idhu saadhaarana gradient boosting.'), tex: R`w = -\tfrac{40}{4} = -10,\quad -\tfrac{-25}{1} = 25`, draw: { points: [{ x: 0, y: -10, color: '#2e44b8', label: '−10' }, { x: 0, y: 25, color: '#6d4bc2', label: '25' }] } },
        { t: L2('<b>2 · λ = 1 (default).</b> The big leaf keeps 80%, the one-row leaf only 50%.', '<b>2 · λ = 1 (default).</b> Periya leaf 80% vechukkum, one-row leaf 50% mattum.'), tex: R`-\tfrac{40}{5} = -8,\quad \tfrac{25}{2} = 12.5`, draw: { points: [{ x: 1, y: -8, color: '#2e44b8', label: '−8' }, { x: 1, y: 12.5, color: '#6d4bc2', label: '12.5' }] } },
        { t: L2('<b>3 · λ = 5.</b> The one-row leaf is down to 17%: XGBoost now strongly prefers leaves with many rows.', '<b>3 · λ = 5.</b> One-row leaf 17%-ku vandhuduchu: XGBoost ippo neraya rows irukura leaves-a romba virumbum.'), tex: R`-\tfrac{40}{9} = -4.44,\quad \tfrac{25}{6} = 4.17`, draw: { points: [{ x: 5, y: -4.44, color: '#2e44b8', label: '−4.44' }, { x: 5, y: 4.17, color: '#6d4bc2', label: '4.17' }] } },
        { t: L2('<b>4 · λ = 20.</b> Both curves hug 0. Each tree adds almost nothing.', '<b>4 · λ = 20.</b> Rendu curves-um 0-ai otti irukku. Ovvoru tree-um kittatthatta onnum add pannaadhu.'), tex: R`-\tfrac{40}{24} = -1.67,\quad \tfrac{25}{21} = 1.19`, draw: { points: [{ x: 20, y: -1.67, color: '#2e44b8', label: '−1.67', left: true }, { x: 20, y: 1.19, color: '#6d4bc2', label: '1.19', left: true }] } },
      ], { title: L2('How λ works on this graph', 'λ indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Gain calculator: split or prune?', tag: 'Split gain',
    intro: { word: 'Split gain and γ (gamma, min_split_loss)', plain: 'Type the gradient sums and hessian sums of the two children. The calculator shows the three similarity scores, the gain and whether XGBoost would keep or prune the split for your γ.',
      maths: `${T(R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L+\lambda} + \frac{G_R^2}{H_R+\lambda} - \frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\Big] - \gamma`)}; keep the split only if Gain &gt; 0.`,
      ml: 'XGBoost <code>gamma</code> (alias <code>min_split_loss</code>, default 0). The graph shows the gain as γ grows: the split dies where the line crosses 0, at γ = the raw gain.',
      eg: 'Our root split: G_L = 40, H_L = 4, G_R = −40, H_R = 2, λ = 1 → gain 426.67; it survives any γ below 426.67.',
      tg: { plain: 'Rendu children-oda gradient sums, hessian sums type pannunga. Calculator moonu similarity scores, gain, unga γ-ku XGBoost split-a vechukkumaa prune pannumaa nu kaattum.',
        maths: `${T(R`\text{Gain} = \tfrac12[\text{Sim}_L + \text{Sim}_R - \text{Sim}_{root}] - \gamma`)}; Gain &gt; 0 irundhaa mattum split.`,
        ml: 'XGBoost <code>gamma</code> (alias <code>min_split_loss</code>, default 0). γ valarum bodhu gain-a graph kaattum: line 0-a cross pannura idathula (γ = raw gain) split saagum.',
        eg: 'Namma root split: G_L = 40, H_L = 4, G_R = −40, H_R = 2, λ = 1 → gain 426.67; 426.67-ku keezha irukura endha γ-kkum thappikkum.' } },
    say: 'Type G<sub>L</sub>, H<sub>L</sub>, G<sub>R</sub>, H<sub>R</sub>, λ and γ. Try the left-child split of slide 13 (35, 2, 5, 2) with γ = 50, and the right-child split (−15, 1, −25, 1) with γ = 0.',
    say_tg: 'G<sub>L</sub>, H<sub>L</sub>, G<sub>R</sub>, H<sub>R</sub>, λ, γ type pannunga. Slide 13-oda left-child split (35, 2, 5, 2)-a γ = 50-oda, right-child split (−15, 1, −25, 1)-a γ = 0-oda try pannunga.',
    widget(el){
      el.innerHTML = `<div class="calcin">${numIn('gl', 'G<sub>L</sub>', 40)}${numIn('hl', 'H<sub>L</sub>', 4)}${numIn('gr', 'G<sub>R</sub>', -40)}${numIn('hr', 'H<sub>R</sub>', 2)}${numIn('lam', 'λ', 1)}${numIn('gam', 'γ', 0)}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain clearly above 0: keep the split', 'gain 0-ku romba mela: split vechukko')}</span><span class="z-mid">⚠ ${L2('gain just above 0 (less than 20% of the raw gain left): a weak split', 'gain 0-ku konjam mela (raw gain-la 20%-ku kammi): weak split')}</span><span class="z-bad">❌ ${L2('gain ≤ 0: prune', 'gain ≤ 0: prune')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The same split for other λ (impact table, your γ)', 'Vera λ-ku adhe split (impact table, unga γ)')}</div><div class="imp"></div>`;
      const g = k => { const v = MK.readNum(el.querySelector(`[data-k="${k}"]`).value); return Number.isFinite(v) ? v : NaN; };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 100], y: [-50, 100], xlabel: 'γ (min_split_loss)', ylabel: 'gain − γ' });
      const go = () => {
        const GL = g('gl'), HL = g('hl'), GR = g('gr'), HR = g('hr'), lam = g('lam'), gam = g('gam');
        const box = el.querySelector('.mlwork');
        if (![GL, HL, GR, HR, lam, gam].every(Number.isFinite) || HL < 0 || HR < 0 || lam < 0 || gam < 0 || HL + lam <= 0 || HR + lam <= 0){
          box.innerHTML = `<div class="warn">${L2('Type numbers: H ≥ 0, λ ≥ 0, γ ≥ 0, and H + λ > 0 for both children.', 'Numbers type pannunga: H ≥ 0, λ ≥ 0, γ ≥ 0, rendu children-kkum H + λ > 0.')}</div>`;
          el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return;
        }
        const SL = simJS(GL, HL, lam), SR = simJS(GR, HR, lam), SP = simJS(GL + GR, HL + HR, lam), raw = 0.5 * (SL + SR - SP), gain = raw - gam;
        const z = gain <= 0 ? 'bad' : (raw > 0 && gain < 0.2 * raw) ? 'mid' : 'ok';
        const xmax = Math.max(10, Math.ceil(Math.max(raw, gam) * 1.6 / 10) * 10), ymax = Math.max(10, Math.abs(raw) * 1.15), ymin = Math.min(-0.5 * ymax, raw - xmax);
        pl.draw({ x: [0, xmax], y: [ymin, ymax], fns: [{ f: c => raw - c, color: '#2e44b8', label: 'gain − γ' }], bands: raw > 0 ? [{ x1: 0, x2: 0.8 * raw, color: '#0f766e', label: '✅' }, { x1: 0.8 * raw, x2: raw, color: '#d97706', label: '⚠' }, { x1: raw, x2: xmax, color: '#c9403a', label: '❌' }] : [{ x1: 0, x2: xmax, color: '#c9403a', label: '❌' }], hlines: [{ y: 0, color: '#667085' }], vlines: [{ x: Math.min(gam, xmax), label: `γ = ${nf(gam)}` }], points: [{ x: Math.min(gam, xmax), y: gain, color: z === 'ok' ? '#0f766e' : z === 'mid' ? '#d97706' : '#c9403a', label: f2(gain) }] });
        box.innerHTML = `<ol class="mh-steps">
          <li><div class="mh-st">${L2('Left similarity', 'Left similarity')}</div><div class="mh-sm">${tex(`\\text{Sim}_L = \\frac{(${nf(GL, 4)})^2}{${nf(HL, 4)} + ${nf(lam, 4)}} = ${f3(SL)}`)}</div></li>
          <li><div class="mh-st">${L2('Right similarity', 'Right similarity')}</div><div class="mh-sm">${tex(`\\text{Sim}_R = \\frac{(${nf(GR, 4)})^2}{${nf(HR, 4)} + ${nf(lam, 4)}} = ${f3(SR)}`)}</div></li>
          <li><div class="mh-st">${L2('Parent similarity', 'Parent similarity')}</div><div class="mh-sm">${tex(`\\text{Sim}_{root} = \\frac{(${nf(GL + GR, 4)})^2}{${nf(HL + HR, 4)} + ${nf(lam, 4)}} = ${f3(SP)}`)}</div></li>
          <li><div class="mh-st">${L2('Gain', 'Gain')}</div><div class="mh-sm">${tex(`\\tfrac12(${f3(SL)} + ${f3(SR)} - ${f3(SP)}) - ${nf(gam, 4)} = ${f3(gain)}`)}</div></li>
          <li><div class="mh-st">${L2('Leaf weights if the split is kept', 'Split vechukkapatta leaf weights')}</div><div class="mh-sm">${tex(`w_L = -\\frac{${nf(GL, 4)}}{${nf(HL + lam, 4)}} = ${f3(wJS(GL, HL, lam))},\\quad w_R = -\\frac{${nf(GR, 4)}}{${nf(HR + lam, 4)}} = ${f3(wJS(GR, HR, lam))}`)}</div></li></ol>
          <div class="mh-ans">${gain > 0 ? L2(`Gain ${f3(gain)} > 0: keep the split`, `Gain ${f3(gain)} > 0: split vechukko`) : L2(`Gain ${f3(gain)} ≤ 0: prune`, `Gain ${f3(gain)} ≤ 0: prune`)}</div>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ The split lowers the objective by ${f3(gain)} after paying γ. It would still survive any γ up to ${f3(raw)}.`, `✅ γ katti kooda split objective-a ${f3(gain)} koraikkudhu. γ = ${f3(raw)} varaikkum thappikkum.`) : z === 'mid' ? L2(`⚠ Only ${f3(gain)} of the raw gain ${f3(raw)} is left after γ. A slightly larger γ (above ${f3(raw)}) prunes it.`, `⚠ γ-ku appuram raw gain ${f3(raw)}-la ${f3(gain)} mattum meedhi. Konjam periya γ (${f3(raw)}-ku mela) idha prune pannum.`) : raw <= 0 ? L2(`❌ The raw gain is ${f3(raw)} ≤ 0: the children together are no better than the parent (with λ = ${nf(lam)}). Pruned for every γ.`, `❌ Raw gain ${f3(raw)} ≤ 0: children serndhum parent-a vida better illa (λ = ${nf(lam)}). Ella γ-kkum prune.`) : L2(`❌ γ = ${nf(gam)} is larger than the raw gain ${f3(raw)}: the extra leaf costs more than it gives. Pruned.`, `❌ γ = ${nf(gam)}, raw gain ${f3(raw)}-a vida periyadhu: extra leaf kudukkuradha vida vilai adhigam. Prune.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>λ</th><th>Sim<sub>L</sub></th><th>Sim<sub>R</sub></th><th>Sim<sub>root</sub></th><th>Gain (γ = ${nf(gam)})</th><th>w<sub>L</sub></th><th>w<sub>R</sub></th><th>${L2('decision', 'mudivu')}</th></tr>${[0, 1, 5, 10].concat([0, 1, 5, 10].includes(lam) ? [] : [lam]).sort((p, q) => p - q).map(l => { const gg = (HL + l > 0 && HR + l > 0) ? gainJS(GL, HL, GR, HR, l, gam) : NaN; return `<tr class="${l === lam ? 'cur' : ''}"><td>${nf(l)}</td><td>${f2(simJS(GL, HL, l))}</td><td>${f2(simJS(GR, HR, l))}</td><td>${f2(simJS(GL + GR, HL + HR, l))}</td><td>${f2(gg)}</td><td>${f2(wJS(GL, HL, l))}</td><td>${f2(wJS(GR, HR, l))}</td><td>${gg > 0 ? L2('keep', 'vechukko') : L2('prune', 'prune')}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Round by round: fitting the residuals', tag: 'Gradient boosting',
    intro: { word: 'Residual fitting, round by round', plain: 'See the 6 students and the boosted prediction after each round. The red dashes are what is still wrong; each new stump attacks them, and η decides how big the bite is.',
      maths: `${T(R`r^{(m)} = y - F_{m-1},\quad F_m = F_{m-1} + \eta\, h_m,\quad \text{SSE}_m = \sum (y_i - F_m(x_i))^2`)}`,
      ml: 'This is exactly <code>GradientBoostingRegressor(max_depth=1, learning_rate=η, n_estimators=m)</code>: its <code>staged_predict</code> gives these predictions round by round.',
      eg: 'η = 0.5: SSE 1500 → 600 → 248.44 → 121.52; after 10 rounds 0.57 (the 6 points are almost memorised).',
      tg: { plain: '6 students-um ovvoru round-kkum appuram boosted prediction-um paarunga. Red dashes = innum thappaa irukuradhu; ovvoru pudhu stump-um adha attack pannum, kadi evlo periyadhu nu η mudivu pannum.',
        maths: `${T(R`r^{(m)} = y - F_{m-1},\quad F_m = F_{m-1} + \eta\, h_m,\quad \text{SSE}_m = \sum (y_i - F_m(x_i))^2`)}`,
        ml: 'Idhu sariyaa <code>GradientBoostingRegressor(max_depth=1, learning_rate=η, n_estimators=m)</code>: adhoda <code>staged_predict</code> indha predictions-a round by round kudukkum.',
        eg: 'η = 0.5: SSE 1500 → 600 → 248.44 → 121.52; 10 rounds-ku appuram 0.57 (6 points kittatthatta memorise).' } },
    say: 'Move <b>m</b> (rounds) and <b>η</b>. Blue steps: F<sub>m</sub>; grey dashes: F<sub>m−1</sub>; purple line: the split of round m; red dashes: residuals. Then take the tour of rounds 0 to 3.',
    say_tg: '<b>m</b> (rounds), <b>η</b>-a nagatthunga. Blue steps: F<sub>m</sub>; grey dashes: F<sub>m−1</sub>; purple line: round m-oda split; red dashes: residuals. Appuram rounds 0–3 tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('SSE between 2% and 40% of the start: a good fit', 'SSE start-oda 2%–40%: nalla fit')}</span><span class="z-mid">⚠ ${L2('SSE above 40% of the start: still underfitting, add rounds', 'SSE start-oda 40%-ku mela: innum underfit, rounds serunga')}</span><span class="z-bad">❌ ${L2('SSE below 2% of the start: 6 points memorised (overfitting risk)', 'SSE start-oda 2%-ku keezha: 6 points memorise (overfitting risk)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('SSE round by round (impact table)', 'Round by round SSE (impact table)')}</div><div class="imp"></div>`;
      let m = 1, eta = 0.5, H = gbJS(HX, HY, 10, eta);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 6.5], y: [30, 95], xlabel: 'hours studied x', ylabel: 'marks' });
      const drawOf = (hist, k) => { const F = hist[k].F, segs = []; HX.forEach((v, i) => { segs.push({ x1: v - 0.45, y1: F[i], x2: v + 0.45, y2: F[i], color: '#2e44b8', width: 3 }); segs.push({ x1: v, y1: F[i], x2: v, y2: HY[i], color: '#c9403a', width: 2, dash: true }); if (k > 0) segs.push({ x1: v - 0.45, y1: hist[k - 1].F[i], x2: v + 0.45, y2: hist[k - 1].F[i], color: '#98a2b3', width: 2, dash: true }); }); return { segs, points: HX.map((v, i) => ({ x: v, y: HY[i], color: '#0f766e' })), vlines: k > 0 ? [{ x: hist[k].b.t, color: '#6d4bc2', label: `x ≤ ${hist[k].b.t}` }] : [] }; };
      const zr = (s, s0) => s / s0 > 0.4 ? 'mid' : s / s0 < 0.02 ? 'bad' : 'ok';
      const go = () => {
        const cur = H[m], s0 = H[0].sse, z = zr(cur.sse, s0);
        pl.draw(drawOf(H, m));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ After ${m} round(s) with η = ${eta}: SSE ${f3(cur.sse)} (${Math.round(100 * cur.sse / s0)}% of 1500). The big mistakes are fixed; the rest may be noise.`, `✅ η = ${eta}-oda ${m} round(s)-ku appuram: SSE ${f3(cur.sse)} (1500-la ${Math.round(100 * cur.sse / s0)}%). Periya mistakes fix aachu; meedhi noise-aa irukkalaam.`)
          : z === 'mid' ? L2(`⚠ After ${m} round(s) with η = ${eta}: SSE ${f3(cur.sse)} is still ${Math.round(100 * cur.sse / s0)}% of the start. Add rounds (or raise η).`, `⚠ η = ${eta}-oda ${m} round(s)-ku appuram: SSE ${f3(cur.sse)} innum start-oda ${Math.round(100 * cur.sse / s0)}%. Rounds serunga (illa η yetthunga).`)
          : L2(`❌ SSE ${f3(cur.sse)}: the model passes almost exactly through all 6 points. With real noisy data this is memorising, not learning.`, `❌ SSE ${f3(cur.sse)}: model 6 points vazhiyaavum kittatthatta sariyaa pogudhu. Real noisy data-la idhu memorise, kathukkuradhu illa.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = m === 0 ? `${tex('F_0 = \\bar y = 60,\\quad \\text{SSE}_0 = 1500')}` : `<div class="mlbig">SSE ${f3(cur.sse)}</div>${tex(`r = [${cur.r.map(f3).join(',\\ ')}]`)}${tex(`h_{${m}}: x \\le ${cur.b.t} \\to ${f3(cur.b.mL)},\\ \\text{else} \\to ${f3(cur.b.mR)}`)}${tex(`F_{${m}} = [${cur.F.map(f3).join(',\\ ')}]`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>m</th><th>${L2('split', 'split')}</th><th>${L2('left / right', 'left / right')}</th><th>SSE</th><th>${L2('% of start', 'start-la %')}</th><th>zone</th></tr>${H.map(o => `<tr class="${o.m === m ? 'cur' : ''}"><td>${o.m}</td><td>${o.m ? 'x ≤ ' + o.b.t : '—'}</td><td>${o.m ? f3(o.b.mL) + ' / ' + f3(o.b.mR) : 'F0 = 60'}</td><td>${f3(o.sse)}</td><td>${Math.round(100 * o.sse / s0)}%</td><td>${ZI[zr(o.sse, s0)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'm (rounds)', min: 0, max: 10, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'η', min: 0.1, max: 1, step: 0.1, value: eta, fmt: v => v.toFixed(1), onInput: v => { eta = Math.round(v * 10) / 10; H = gbJS(HX, HY, 10, eta); go(); } });
      go();
      const G5 = gbJS(HX, HY, 3, 0.5);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>Round 0.</b> Everybody gets the mean 60. The red dashes are the residuals −20 … 25.', '<b>Round 0.</b> Ellarukkum mean 60. Red dashes = residuals −20 … 25.'), tex: R`F_0 = 60,\ \text{SSE} = 1500`, draw: drawOf(G5, 0) },
        { t: L2('<b>Round 1.</b> Stump x ≤ 4.5 (−10 / +20), half step: 55 and 70.', '<b>Round 1.</b> Stump x ≤ 4.5 (−10 / +20), paadhi step: 55, 70.'), tex: R`F_1 = 55, 70,\ \text{SSE} = 600`, draw: drawOf(G5, 1) },
        { t: L2('<b>Round 2.</b> The biggest mistakes are now S1, S2 (too high): split x ≤ 2.5.', '<b>Round 2.</b> Ippo periya mistakes S1, S2 (romba mela): split x ≤ 2.5.'), tex: R`F_2 = 48.75, 58.125, 73.125,\ \text{SSE} = 248.44`, draw: drawOf(G5, 2) },
        { t: L2('<b>Round 3.</b> Now S6 is the worst (11.875 too low): split x ≤ 5.5 lifts it alone.', '<b>Round 3.</b> Ippo S6 dhaan mosam (11.875 kammi): split x ≤ 5.5 adha mattum thookkum.'), tex: R`F_3(6) = 73.125 + 0.5 \times 11.875 = 79.06,\ \text{SSE} = 121.52`, draw: drawOf(G5, 3) },
      ], { title: L2('Rounds 0 to 3 on this graph (η = 0.5)', 'Indha graph-la rounds 0–3 (η = 0.5)'), onEnd: go });
    } },

  { t: 'Solve it by hand: one XGBoost round', tag: 'By-hand calculator',
    intro: { word: 'One XGBoost round, every exam step', plain: 'Type your own x and y values (up to 10 rows), λ, γ and η. The calculator writes the full exam working: mean, gradients, hessians, every split with G, H, similarities and gain, the best split, the leaf weights and the new predictions.',
      maths: `${T(R`g_i = \hat y_i - y_i,\ h_i = 1,\ \text{Sim} = \tfrac{G^2}{H+\lambda},\ \text{Gain} = \tfrac12[\text{Sim}_L + \text{Sim}_R - \text{Sim}_{root}] - \gamma,\ w = -\tfrac{G}{H+\lambda}`)}`,
      ml: 'This is one depth-1 tree of XGBoost with squared loss, started from the mean (like scikit-learn HistGradientBoosting with <code>l2_regularization = λ</code>).',
      eg: 'Default numbers: our 6 students; best split x ≤ 4.5, gain 426.67, w = −8 and 13.33, new predictions 56 and 66.67.',
      tg: { plain: 'Unga sondha x, y values (10 rows varaikkum), λ, γ, η type pannunga. Calculator mottha exam working-a ezhudhum: mean, gradients, hessians, ovvoru split-um G, H, similarities, gain-oda, best split, leaf weights, pudhu predictions.',
        maths: `${T(R`g_i = \hat y_i - y_i,\ h_i = 1,\ \text{Sim} = \tfrac{G^2}{H+\lambda},\ \text{Gain} = \tfrac12[\text{Sim}_L + \text{Sim}_R - \text{Sim}_{root}] - \gamma,\ w = -\tfrac{G}{H+\lambda}`)}`,
        ml: 'Idhu squared loss-oda XGBoost-oda oru depth-1 tree, mean-la start (<code>l2_regularization = λ</code>-oda scikit-learn HistGradientBoosting maadhiri).',
        eg: 'Default numbers: namma 6 students; best split x ≤ 4.5, gain 426.67, w = −8, 13.33, pudhu predictions 56, 66.67.' } },
    say: 'Type the x values and the y values separated by commas or spaces, then λ, γ and η. Every line of the working updates as you type. Copy it into your notebook in the same order.',
    say_tg: 'x values, y values-a comma illa space vittu type pannunga, appuram λ, γ, η. Neenga type pannum bodhe working-oda ovvoru line-um update aagum. Adhe order-la notebook-la ezhudhunga.',
    widget(el){
      el.innerHTML = `<div class="calcin">${numIn('x', 'x', HX.join(', '), '14em')}${numIn('y', 'y', HY.join(', '), '14em')}${numIn('lam', 'λ', 1)}${numIn('gam', 'γ', 0)}${numIn('eta', 'η', 0.5)}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('best gain > 0: the tree splits', 'best gain > 0: tree split aagum')}</span><span class="z-mid">⚠ ${L2('best gain > 0 but under 5% of the root loss: a tiny improvement', 'best gain > 0, aana root loss-la 5%-ku kammi: romba chinna improvement')}</span><span class="z-bad">❌ ${L2('best gain ≤ 0: no split, the tree is one leaf', 'best gain ≤ 0: split illa, tree oru leaf')}</span></div><div class="outlab">${L2('Every candidate split (impact table)', 'Ovvoru candidate split (impact table)')}</div><div class="imp"></div>`;
      const val = k => el.querySelector(`[data-k="${k}"]`).value;
      const list = s => String(s || '').split(/[\s,;]+/).filter(Boolean).map(Number);
      const go = () => {
        const x = list(val('x')), y = list(val('y')), lam = MK.readNum(val('lam')), gam = MK.readNum(val('gam')), eta = MK.readNum(val('eta'));
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        const bad = msg => { box.innerHTML = `<div class="warn">${msg}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; };
        if (!x.length || !y.length || !x.concat(y).every(Number.isFinite)) return bad(L2('Type numbers for x and y.', 'x, y-ku numbers type pannunga.'));
        if (x.length !== y.length) return bad(L2(`x has ${x.length} values but y has ${y.length}. They must match.`, `x-la ${x.length} values, y-la ${y.length}. Rendum match aaganum.`));
        if (x.length < 2 || x.length > 10) return bad(L2('Use 2 to 10 rows for a hand calculation.', 'Kaila calculate panna 2–10 rows use pannunga.'));
        if (![lam, gam, eta].every(Number.isFinite) || lam < 0 || gam < 0 || eta <= 0 || eta > 1) return bad(L2('λ ≥ 0, γ ≥ 0 and 0 < η ≤ 1.', 'λ ≥ 0, γ ≥ 0, 0 < η ≤ 1.'));
        if (new Set(x).size < 2) return bad(L2('x needs at least two different values to split.', 'Split panna x-la kammiyaa rendu vera vera values venum.'));
        const n = x.length, base = mean(y), g = y.map(v => base - v), h = y.map(() => 1), S = xgbSplits(x, g, h, lam, gam), b = S.best;
        const keep = b.gain > 0, wl = keep ? b.wl : wJS(S.G, S.H, lam), wr = keep ? b.wr : wl;
        const Fn = x.map(v => base + eta * (keep ? (v <= b.t ? wl : wr) : wl)), sse0 = sum(y.map(v => sq(v - base))), sse1 = sum(y.map((v, i) => sq(v - Fn[i])));
        box.innerHTML = `<ol class="mh-steps">
          <li><div class="mh-st">${L2('Initial prediction = mean of y', 'Initial prediction = y-oda mean')}</div><div class="mh-sm">${tex(`\\hat y_0 = \\frac{${y.map(v => nf(v, 4)).join(' + ')}}{${n}} = ${f4(base)}`)}</div></li>
          <li><div class="mh-st">${L2('Gradients g = ŷ − y and hessians h = 1', 'Gradients g = ŷ − y, hessians h = 1')}</div><div class="mh-sm">${tex(`g = [${g.map(f3).join(',\\ ')}],\\quad h = [${h.join(',\\ ')}]`)}</div></li>
          <li><div class="mh-st">${L2('Root', 'Root')}</div><div class="mh-sm">${tex(`G = ${f3(S.G)},\\ H = ${n},\\ \\text{Sim}_{root} = \\frac{(${f3(S.G)})^2}{${n} + ${nf(lam, 4)}} = ${f3(S.S)}`)}</div></li>
          ${S.rows.map(o => `<li><div class="mh-st">${L2('Split', 'Split')} x ≤ ${nf(o.t, 4)}</div><div class="mh-sm">${tex(`G_L = ${f3(o.GL)},\\ H_L = ${nf(o.HL)},\\ G_R = ${f3(o.GR)},\\ H_R = ${nf(o.HR)}`)}${tex(`\\text{Gain} = \\tfrac12\\Big(\\frac{(${f3(o.GL)})^2}{${nf(o.HL + lam, 4)}} + \\frac{(${f3(o.GR)})^2}{${nf(o.HR + lam, 4)}} - ${f3(S.S)}\\Big) - ${nf(gam, 4)} = \\tfrac12(${f3(o.SL)} + ${f3(o.SR)} - ${f3(S.S)}) - ${nf(gam, 4)} = ${f3(o.gain)}`)}</div></li>`).join('')}
          <li><div class="mh-st">${keep ? L2(`Best split: x ≤ ${nf(b.t, 4)} (largest gain ${f3(b.gain)} > 0)`, `Best split: x ≤ ${nf(b.t, 4)} (periya gain ${f3(b.gain)} > 0)`) : L2(`Largest gain ${f3(b.gain)} ≤ 0: no split, one leaf`, `Periya gain ${f3(b.gain)} ≤ 0: split illa, oru leaf`)}</div><div class="mh-sm">${keep ? tex(`w_L = -\\frac{${f3(b.GL)}}{${nf(b.HL + lam, 4)}} = ${f3(wl)},\\quad w_R = -\\frac{${f3(b.GR)}}{${nf(b.HR + lam, 4)}} = ${f3(wr)}`) : tex(`w = -\\frac{${f3(S.G)}}{${nf(S.H + lam, 4)}} = ${f3(wl)}`)}</div></li>
          <li><div class="mh-st">${L2(`New predictions with η = ${nf(eta, 4)}`, `η = ${nf(eta, 4)}-oda pudhu predictions`)}</div><div class="mh-sm">${tex(`\\hat y_1 = ${f3(base)} + ${nf(eta, 4)} \\times w = [${Fn.map(f3).join(',\\ ')}]`)}${tex(`\\text{SSE}: ${f3(sse0)} \\to ${f3(sse1)}`)}</div></li></ol>
          <div class="mh-ans">${keep ? L2(`Split x ≤ ${nf(b.t, 4)}, gain ${f3(b.gain)}, leaf weights ${f3(wl)} and ${f3(wr)}`, `Split x ≤ ${nf(b.t, 4)}, gain ${f3(b.gain)}, leaf weights ${f3(wl)}, ${f3(wr)}`) : L2('No split this round', 'Indha round split illa')}</div>`;
        const z = !keep ? 'bad' : b.gain < 0.05 * (sse0 / 2) ? 'mid' : 'ok';
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ The best split x ≤ ${nf(b.t, 4)} lowers the objective by ${f3(b.gain)} (root loss ½·SSE = ${f3(sse0 / 2)}).`, `✅ Best split x ≤ ${nf(b.t, 4)} objective-a ${f3(b.gain)} koraikkum (root loss ½·SSE = ${f3(sse0 / 2)}).`) : z === 'mid' ? L2(`⚠ The best gain ${f3(b.gain)} is less than 5% of the root loss ${f3(sse0 / 2)}: XGBoost splits, but the tree adds little. A slightly bigger γ would prune it.`, `⚠ Best gain ${f3(b.gain)} root loss ${f3(sse0 / 2)}-la 5%-ku kammi: XGBoost split pannum, aana tree konjam dhaan serkkum. Konjam periya γ idha prune pannum.`) : L2(`❌ No split has positive gain (best ${f3(b.gain)}). With γ = ${nf(gam)} and λ = ${nf(lam)} the tree is a single leaf.`, `❌ Endha split-kkum positive gain illa (best ${f3(b.gain)}). γ = ${nf(gam)}, λ = ${nf(lam)}-oda tree oru single leaf.`)}</div>`;
        imp.innerHTML = `<table class="impact"><tr><th>${L2('split', 'split')}</th><th>G<sub>L</sub></th><th>H<sub>L</sub></th><th>G<sub>R</sub></th><th>H<sub>R</sub></th><th>Sim<sub>L</sub></th><th>Sim<sub>R</sub></th><th>Gain</th><th>w<sub>L</sub></th><th>w<sub>R</sub></th></tr>${S.rows.map(o => `<tr class="${o === b && keep ? 'cur' : ''}"><td>x ≤ ${nf(o.t, 4)}</td><td>${f2(o.GL)}</td><td>${nf(o.HL)}</td><td>${f2(o.GR)}</td><td>${nf(o.HR)}</td><td>${f2(o.SL)}</td><td>${f2(o.SR)}</td><td>${f2(o.gain)}</td><td>${f2(o.wl)}</td><td>${f2(o.wr)}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Gradient boosting from scratch: 3 rounds on the marks data', kind: 'Data written in the code',
    say: 'The 6 students are <b>written into the code</b>. The program starts from the mean, then 3 times: computes the residuals, finds the best stump with <code>best_stump</code>, and adds half of it. Press <b>Trace step by step</b> and compare every printed line with slides 6 and 7.',
    say_tg: '6 students <b>code-laye ezhudhirukku</b>. Program mean-la start aagi, 3 thadava: residuals compute panni, <code>best_stump</code>-aal best stump kandupidichu, adhoda paadhiya add pannum. <b>Trace step by step</b> press panni print aagura ovvoru line-ayum slides 6, 7-oda compare pannunga.',
    code: `${PY_DATA}

${PY_STUMP}

eta = 0.5
F = np.full(6, marks.mean())                   # F0 = 60
print("F0 =", F.tolist(), "SSE =", float(((marks - F)**2).sum()))
for m in range(3):
    r = marks - F                              # residuals
    sse, t, wl, wr = best_stump(hours, r)
    h = np.where(hours <= t, wl, wr)
    F = F + eta * h
    print(f"round {m + 1}: split x <= {t}, left {wl:.3f}, right {wr:.3f}")
    print("   F =", np.round(F, 4).tolist(), " SSE =", round(float(((marks - F)**2).sum()), 3))`,
    vars: [['F', 'the current prediction for every student', '<code>np.full(6, marks.mean())</code>, then <code>F + eta * h</code>', 'F<sub>0</sub> = 60, F<sub>1</sub> = 55 / 70'], ['r', 'residuals of the current prediction', '<code>marks - F</code>', 'r = y − F'], ['t', 'threshold of the best stump', 'midpoint with the smallest SSE', '4.5, 2.5, 5.5'], ['wl, wr', 'the two stump outputs (mean residual on each side)', '<code>left.mean()</code>, <code>right.mean()</code>', '−10 / 20 in round 1'], ['h', 'stump prediction for every student', '<code>np.where(hours &lt;= t, wl, wr)</code>', 'h<sub>m</sub>(x<sub>i</sub>)'], ['eta', 'learning rate', 'fixed 0.5', 'η']],
    vars_tg: [['ovvoru student-kkum current prediction', '<code>np.full(6, marks.mean())</code>, appuram <code>F + eta * h</code>'], ['current prediction-oda residuals', '<code>marks - F</code>'], ['best stump-oda threshold', 'chinna SSE irukura midpoint'], ['rendu stump outputs (ovvoru side mean residual)', '<code>left.mean()</code>, <code>right.mean()</code>'], ['ovvoru student-kkum stump prediction', '<code>np.where(hours &lt;= t, wl, wr)</code>'], ['learning rate', 'fixed 0.5']],
    help: { problem: 'Run 3 rounds of gradient boosting with regression stumps and η = 0.5 on hours → marks, starting from the mean.',
      formulas: [[R`F_m = F_{m-1} + \eta\, h_m,\quad h_m = \arg\min \text{SSE on } r = y - F_{m-1}`, L2s('one boosting round', 'oru boosting round')]],
      steps: [['Start.', R`F_0 = 60,\ \text{SSE} = 1500`], ['Round 1: split 4.5, −10 / 20.', R`F_1 = 55, 70;\ \text{SSE} = 600`], ['Round 2: split 2.5, −12.5 / 6.25.', R`F_2 = 48.75, 58.125, 73.125;\ \text{SSE} = 248.438`], ['Round 3: split 5.5, −2.375 / 11.875.', R`F_3 = 47.5625, 56.9375, 71.9375, 79.0625;\ \text{SSE} = 121.523`]],
      answer: 'SSE 1500 → 600 → 248.438 → 121.523; splits 4.5, 2.5, 5.5.',
      tg: { problem: 'Mean-la start panni hours → marks-la regression stumps, η = 0.5-oda 3 rounds gradient boosting run pannunga.',
        steps: ['Start.', 'Round 1: split 4.5, −10 / 20.', 'Round 2: split 2.5, −12.5 / 6.25.', 'Round 3: split 5.5, −2.375 / 11.875.'],
        answer: 'SSE 1500 → 600 → 248.438 → 121.523; splits 4.5, 2.5, 5.5.' } } },

  { t: 'The XGBoost split from scratch: G, H, similarity, gain', kind: 'Data written in the code',
    say: 'Same data. From the mean, the program computes g = ŷ − y and h = 1, then tries every threshold and prints G<sub>L</sub>, H<sub>L</sub>, G<sub>R</sub>, H<sub>R</sub> and the gain with λ = 1, γ = 0. Finally it prints the best split, the leaf weights −G/(H + λ) and the new predictions with η = 0.5. Compare with slide 12.',
    say_tg: 'Adhe data. Mean-la irundhu program g = ŷ − y, h = 1 compute panni, ovvoru threshold-ayum try panni G<sub>L</sub>, H<sub>L</sub>, G<sub>R</sub>, H<sub>R</sub>, gain-a λ = 1, γ = 0-oda print pannum. Kadaisiya best split, leaf weights −G/(H + λ), η = 0.5-oda pudhu predictions print pannum. Slide 12-oda compare pannunga.',
    code: `${PY_DATA}

${PY_SIM}

pred = np.full(6, marks.mean())        # start from the mean, 60
g = pred - marks                       # gradient of 1/2 (y - pred)^2
h = np.ones(6)                         # hessian = 1
lam, gamma = 1.0, 0.0
G, H = g.sum(), h.sum()
print("g =", g.tolist(), " G =", G, " H =", H)
best = None
for t in [1.5, 2.5, 3.5, 4.5, 5.5]:
    L = hours <= t
    GL, HL = g[L].sum(), h[L].sum()
    GR, HR = G - GL, H - HL
    gain = 0.5 * (similarity(GL, HL, lam) + similarity(GR, HR, lam) - similarity(G, H, lam)) - gamma
    print(f"x <= {t}: GL={GL:.0f} HL={HL:.0f} GR={GR:.0f} HR={HR:.0f} gain={gain:.2f}")
    if best is None or gain > best[0]:
        best = (gain, t, -GL / (HL + lam), -GR / (HR + lam))
gain, t, wl, wr = best
print(f"best split x <= {t}, gain {gain:.2f}, wL {wl:.3f}, wR {wr:.3f}")
new = pred + 0.5 * np.where(hours <= t, wl, wr)
print("new predictions:", np.round(new, 3).tolist())`,
    vars: [['g', 'gradients: prediction − truth', '<code>pred - marks</code>', '20, 15, 5, 0, −15, −25'], ['h', 'hessians (1 for squared loss)', '<code>np.ones(6)</code>', '1'], ['L', 'boolean mask of the left side', '<code>hours &lt;= t</code>', 'x ≤ t'], ['GL, HL', 'sums of g and h on the left', '<code>g[L].sum()</code>, <code>h[L].sum()</code>', 'G<sub>L</sub>, H<sub>L</sub>'], ['GR, HR', 'right side sums', 'total minus left', 'G<sub>R</sub>, H<sub>R</sub>'], ['gain', 'improvement of the split', '½(Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub>) − γ', '426.67 for 4.5'], ['best', '(gain, t, w<sub>L</sub>, w<sub>R</sub>) of the best split', 'replaced when a bigger gain appears', '(426.67, 4.5, −8, 13.33)']],
    vars_tg: [['gradients: prediction − unmai', '<code>pred - marks</code>'], ['hessians (squared loss-ku 1)', '<code>np.ones(6)</code>'], ['left side boolean mask', '<code>hours &lt;= t</code>'], ['left-la g, h sums', '<code>g[L].sum()</code>, <code>h[L].sum()</code>'], ['right side sums', 'total − left'], ['split-oda improvement', '½(Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>root</sub>) − γ'], ['best split-oda (gain, t, w<sub>L</sub>, w<sub>R</sub>)', 'periya gain vandhaa maathapadum']],
    help: { problem: 'Score every split of the marks data the XGBoost way (λ = 1, γ = 0) starting from the mean, and find the leaf weights.',
      formulas: [[R`\text{Gain} = \tfrac12\Big[\tfrac{G_L^2}{H_L+\lambda} + \tfrac{G_R^2}{H_R+\lambda} - \tfrac{G^2}{H+\lambda}\Big] - \gamma`, L2s('split gain', 'split gain')], [R`w^* = -\tfrac{G}{H+\lambda}`, L2s('leaf weight', 'leaf weight')]],
      steps: [['Gradients at ŷ = 60.', R`g = [20, 15, 5, 0, -15, -25],\ G = 0,\ H = 6`], ['Gains for 1.5 … 5.5.', R`133.33,\ 326.67,\ 400,\ 426.67,\ 208.33`], ['Best and weights.', R`x \le 4.5:\ w_L = -8,\ w_R = 13.333`], ['New predictions (η = 0.5).', R`56, 56, 56, 56, 66.667, 66.667`]],
      answer: 'Best split x ≤ 4.5, gain 426.67, w = −8 / 13.333, predictions 56 and 66.667.',
      tg: { problem: 'Mean-la start panni marks data-voda ovvoru split-ayum XGBoost murai-la (λ = 1, γ = 0) score panni leaf weights kandupidinga.',
        steps: ['ŷ = 60-la gradients.', '1.5 … 5.5-ku gains.', 'Best, weights.', 'Pudhu predictions (η = 0.5).'],
        answer: 'Best split x ≤ 4.5, gain 426.67, w = −8 / 13.333, predictions 56, 66.667.' } } },

  { t: 'XGBoost for pass / fail: log-loss gradients from scratch', kind: 'Data written in the code',
    say: '4 students (hours 1–4, fail, fail, pass, pass). Starting from log-odds 0 (p = 0.5), each round computes g = p − y and h = p(1 − p), sums them on both sides of the split x ≤ 2.5, gets the gain and the leaf weights −G/(H + λ), and adds η × weight to the <b>log-odds</b>. Watch h get smaller as the model becomes surer.',
    say_tg: '4 students (hours 1–4, fail, fail, pass, pass). Log-odds 0 (p = 0.5)-la start; ovvoru round-um g = p − y, h = p(1 − p) compute panni, split x ≤ 2.5-oda rendu pakkamum sum panni, gain, leaf weights −G/(H + λ) kandupidichu, η × weight-a <b>log-odds</b>-oda add pannum. Model confident aaga aaga h chinnadhaagradha paarunga.',
    code: `import numpy as np

hours = np.array([1, 2, 3, 4])
passed = np.array([0, 0, 1, 1])            # fail, fail, pass, pass
lam, eta = 1.0, 0.3

logodds = np.zeros(4)                      # start: p = 0.5 for everyone
for rnd in range(2):
    p = 1 / (1 + np.exp(-logodds))
    g = p - passed                         # gradient of log loss
    h = p * (1 - p)                        # hessian of log loss
    L = hours <= 2.5                       # the split found before
    GL, HL = g[L].sum(), h[L].sum()
    GR, HR = g[~L].sum(), h[~L].sum()
    G, H = GL + GR, HL + HR
    gain = 0.5 * (GL**2 / (HL + lam) + GR**2 / (HR + lam) - G**2 / (H + lam))
    wl, wr = -GL / (HL + lam), -GR / (HR + lam)
    logodds = logodds + eta * np.where(L, wl, wr)
    p_new = 1 / (1 + np.exp(-logodds))
    print(f"round {rnd + 1}: GL={GL:.4f} HL={HL:.4f} gain={gain:.4f} wL={wl:.4f} wR={wr:.4f}")
    print("   p =", np.round(p_new, 4).tolist())`,
    vars: [['logodds', 'current raw score ŷ (log-odds) of every student', 'starts at 0, then + η × leaf weight', 'ŷ'], ['p', 'predicted probability of passing', '<code>1 / (1 + np.exp(-logodds))</code>', 'σ(ŷ)'], ['g', 'gradient of log loss', '<code>p - passed</code>', 'p − y'], ['h', 'hessian of log loss', '<code>p * (1 - p)</code>', 'p(1 − p)'], ['GL, HL', 'sums on the left (A, B)', '<code>g[L].sum()</code>, <code>h[L].sum()</code>', '1, 0.5 in round 1'], ['wl, wr', 'leaf weights (change in log-odds)', '<code>-GL / (HL + lam)</code>', '∓0.6667']],
    vars_tg: [['ovvoru student-oda current raw score ŷ (log-odds)', '0-la start, appuram + η × leaf weight'], ['pass aagura predicted probability', '<code>1 / (1 + np.exp(-logodds))</code>'], ['log loss gradient', '<code>p - passed</code>'], ['log loss hessian', '<code>p * (1 - p)</code>'], ['left-la (A, B) sums', '<code>g[L].sum()</code>, <code>h[L].sum()</code>'], ['leaf weights (log-odds-la maatram)', '<code>-GL / (HL + lam)</code>']],
    help: { problem: 'Do two XGBoost rounds with log loss on 4 students (split x ≤ 2.5, λ = 1, η = 0.3), starting from p = 0.5.',
      formulas: [[R`g = p - y,\ h = p(1 - p),\ w = -\tfrac{G}{H + \lambda},\ \hat y \leftarrow \hat y + \eta w`, L2s('log-loss XGBoost step', 'log-loss XGBoost step')]],
      steps: [['Round 1 sums on the left.', R`G_L = 0.5 + 0.5 = 1,\ H_L = 0.25 + 0.25 = 0.5`], ['Gain and weights.', R`\tfrac12\big(\tfrac{1}{1.5} + \tfrac{1}{1.5} - 0\big) = 0.6667,\ w = \mp 0.6667`], ['New probabilities.', R`\sigma(\pm 0.2) = 0.5498,\ 0.4502`], ['Round 2: smaller gradients and hessians.', R`G_L = 0.9003,\ H_L = 0.4950,\ w = \mp 0.6022`], ['Probabilities after 2 rounds.', R`0.406,\ 0.594`]],
      answer: 'Round 1: gain 0.6667, p = 0.4502 / 0.5498. Round 2: gain 0.5422, p = 0.406 / 0.594.',
      tg: { problem: 'p = 0.5-la start panni 4 students-la log loss-oda rendu XGBoost rounds pannunga (split x ≤ 2.5, λ = 1, η = 0.3).',
        steps: ['Round 1 left sums.', 'Gain, weights.', 'Pudhu probabilities.', 'Round 2: chinna gradients, hessians.', '2 rounds-ku appuram probabilities.'],
        answer: 'Round 1: gain 0.6667, p = 0.4502 / 0.5498. Round 2: gain 0.5422, p = 0.406 / 0.594.' } } },

  { t: 'scikit-learn stand-ins give the same numbers', kind: 'Library: scikit-learn',
    say: '<code>xgboost</code> cannot run in the browser, so we use scikit-learn. <code>GradientBoostingRegressor(max_depth=1, learning_rate=0.5)</code> is exactly our hand-made gradient boosting: its <code>staged_predict</code> prints F<sub>1</sub>, F<sub>2</sub>, F<sub>3</sub>. <code>HistGradientBoostingRegressor</code> uses G, H and <code>l2_regularization</code> = λ, so one tree with λ = 1 gives the XGBoost numbers 56 and 66.667. (Press <b>Run</b>: scikit-learn takes a few seconds to load.)',
    say_tg: '<code>xgboost</code> browser-la run aagaadhu, so scikit-learn use pannrom. <code>GradientBoostingRegressor(max_depth=1, learning_rate=0.5)</code> sariyaa naama kaila panna gradient boosting: adhoda <code>staged_predict</code> F<sub>1</sub>, F<sub>2</sub>, F<sub>3</sub>-a print pannum. <code>HistGradientBoostingRegressor</code> G, H, <code>l2_regularization</code> = λ use pannum, so λ = 1-oda oru tree XGBoost numbers 56, 66.667 kudukkum. (<b>Run</b> press pannunga: scikit-learn load aaga konja seconds aagum.)',
    code: `import numpy as np
from sklearn.ensemble import GradientBoostingRegressor, HistGradientBoostingRegressor

X = np.array([[1], [2], [3], [4], [5], [6]])      # hours (one column)
y = np.array([40, 45, 55, 60, 75, 85])

gb = GradientBoostingRegressor(n_estimators=3, learning_rate=0.5, max_depth=1)
gb.fit(X, y)
for m, pred in enumerate(gb.staged_predict(X), start=1):
    print("GB round", m, np.round(pred, 4).tolist())

hgb = HistGradientBoostingRegressor(max_iter=1, learning_rate=0.5, max_depth=1,
                                    l2_regularization=1.0, min_samples_leaf=1)
hgb.fit(X, y)
print("Hist (lambda = 1), 1 tree:", np.round(hgb.predict(X), 3).tolist())
print("prediction for 3.5 hours:", round(float(gb.predict([[3.5]])[0]), 4))`,
    vars: [['X', 'the feature matrix: one column of hours', '2-D array, shape (6, 1)', 'x'], ['gb', 'scikit-learn gradient boosting with stumps', '<code>max_depth=1</code>, <code>learning_rate=0.5</code>, 3 trees', 'F<sub>3</sub>'], ['pred', 'predictions after m trees', '<code>gb.staged_predict(X)</code>', 'F<sub>m</sub>'], ['hgb', 'histogram gradient boosting with λ', '<code>l2_regularization=1.0</code>, <code>min_samples_leaf=1</code>', 'XGBoost-style leaf weights'], ['min_samples_leaf=1', 'allow leaves with few rows (default 20 is more than our 6 rows)', 'argument', '—']],
    vars_tg: [['feature matrix: hours oru column', '2-D array, shape (6, 1)'], ['stumps-oda scikit-learn gradient boosting', '<code>max_depth=1</code>, <code>learning_rate=0.5</code>, 3 trees'], ['m trees-ku appuram predictions', '<code>gb.staged_predict(X)</code>'], ['λ-oda histogram gradient boosting', '<code>l2_regularization=1.0</code>, <code>min_samples_leaf=1</code>'], ['konja rows irukura leaves-a allow (default 20 namma 6 rows-a vida adhigam)', 'argument']],
    help: { problem: 'Check the hand calculations with scikit-learn: GradientBoostingRegressor for plain boosting, HistGradientBoostingRegressor for the λ = 1 leaf weights.',
      formulas: [[R`\text{Hist leaf} = \eta \cdot \Big(-\tfrac{G}{H + \lambda}\Big)`, L2s('what HistGradientBoosting adds per leaf', 'HistGradientBoosting leaf-ku add pannuradhu')]],
      steps: [['GB staged predictions.', R`F_1 = 55, 70;\ F_2 = 48.75, 58.125, 73.125;\ F_3 = \dots, 79.0625`], ['Hist with λ = 1, one tree.', R`60 + 0.5(-8) = 56,\quad 60 + 0.5(13.33) = 66.667`], ['A new student with 3.5 hours (left of 4.5, right of 2.5, left of 5.5).', R`60 - 5 + 3.125 - 1.1875 = 56.9375`]],
      answer: 'scikit-learn reproduces 55/70 → … → 79.0625 and the XGBoost leaf values 56 / 66.667; 3.5 hours → 56.9375.',
      tg: { problem: 'scikit-learn vechu kaila panna calculations-a check pannunga: plain boosting-ku GradientBoostingRegressor, λ = 1 leaf weights-ku HistGradientBoostingRegressor.',
        steps: ['GB staged predictions.', 'λ = 1-oda Hist, oru tree.', '3.5 hours padikkura pudhu student (4.5-ku left, 2.5-ku right, 5.5-ku left).'],
        answer: 'scikit-learn 55/70 → … → 79.0625, XGBoost leaf values 56 / 66.667-a reproduce pannum; 3.5 hours → 56.9375.' } } },

  { t: 'Real world: diabetes progression, learning rate and early stopping', kind: 'Library: scikit-learn (real data)',
    say: 'A diabetes clinic wants to predict how much a patient\'s disease will progress in one year from 10 measurements (age, BMI, blood pressure, 6 blood tests). We use scikit-learn\'s built-in <code>load_diabetes</code> data (442 patients) and boost depth-2 trees with four learning rates, printing the best test MSE and the test MSE after 400 trees; then we let <b>early stopping</b> pick the number of trees. Press <b>Run</b> (about 10 seconds).',
    say_tg: 'Oru diabetes clinic 10 measurements-la irundhu (age, BMI, blood pressure, 6 blood tests) oru patient-oda disease oru varushathula evlo progress aagum nu predict panna virumbudhu. scikit-learn-oda built-in <code>load_diabetes</code> data (442 patients) eduthu, naalu learning rates-oda depth-2 trees boost panni, best test MSE-um 400 trees-ku appuram test MSE-um print pannrom; appuram <b>early stopping</b> trees ennikkai-a choose pannum. <b>Run</b> press pannunga (kittatthatta 10 seconds).',
    code: `import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_squared_error

X, y = load_diabetes(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=1)
for lr in [0.01, 0.05, 0.2, 1.0]:
    gb = GradientBoostingRegressor(n_estimators=400, learning_rate=lr, max_depth=2, random_state=0)
    gb.fit(X_tr, y_tr)
    test = [mean_squared_error(y_te, p) for p in gb.staged_predict(X_te)]
    best = int(np.argmin(test))
    print(f"lr={lr:<5} best test MSE {test[best]:7.1f} at tree {best + 1:3d}, after 400 trees {test[-1]:7.1f}")

es = GradientBoostingRegressor(n_estimators=1000, learning_rate=0.05, max_depth=2, validation_fraction=0.2,
                               n_iter_no_change=20, random_state=0)
es.fit(X_tr, y_tr)
print("early stopping kept", es.n_estimators_, "trees; test MSE", round(mean_squared_error(y_te, es.predict(X_te)), 1))`,
    vars: [['X, y', '442 patients × 10 measurements; disease progression after one year', '<code>load_diabetes(return_X_y=True)</code>', '—'], ['X_tr, X_te', '70% to train, 30% to test', '<code>train_test_split(..., random_state=1)</code>', '309 / 133 rows'], ['lr', 'the learning rate being tried', 'loop over 0.01, 0.05, 0.2, 1.0', 'η'], ['test', 'test MSE after 1, 2, …, 400 trees', '<code>staged_predict</code> + <code>mean_squared_error</code>', 'test curve'], ['best', 'tree count with the lowest test MSE', '<code>np.argmin(test)</code>', 'best round'], ['es', 'boosting with early stopping', 'stops when 20 trees in a row do not improve the validation score', 'n_estimators_']],
    vars_tg: [['442 patients × 10 measurements; oru varusham kazhichu disease progression', '<code>load_diabetes(return_X_y=True)</code>'], ['70% train, 30% test', '<code>train_test_split(..., random_state=1)</code>'], ['try aagura learning rate', '0.01, 0.05, 0.2, 1.0 mela loop'], ['1, 2, …, 400 trees-ku appuram test MSE', '<code>staged_predict</code> + <code>mean_squared_error</code>'], ['chinna test MSE irukura tree count', '<code>np.argmin(test)</code>'], ['early stopping-oda boosting', 'thodarndhu 20 trees validation score-a improve pannalana nirutthum']],
    help: { problem: 'Compare learning rates for gradient boosting on the diabetes data and use early stopping to choose the number of trees.',
      formulas: [[R`\text{MSE} = \tfrac1n \sum (y_i - F(x_i))^2`, L2s('test error', 'test error')]],
      steps: [['η = 0.01: still improving at tree 400 (underfit).', R`\approx 3216`], ['η = 0.05: best near tree 154, then slowly worse.', R`3187 \to 3423`], ['η = 0.2: best early (tree 37), then much worse.', R`3079 \to 4716`], ['η = 1: overfits after 3 trees.', R`4108 \to 6957`], ['Early stopping with η = 0.05 picks a tree count automatically.', R`\approx 37 \text{ trees},\ \text{MSE} \approx 3351`]],
      answer: 'Large η overfits fast, tiny η needs many trees; a moderate η with early stopping is the safe recipe. (Numbers can differ a little between scikit-learn versions.)',
      tg: { problem: 'Diabetes data-la gradient boosting-ku learning rates compare panni, trees ennikkai-a choose panna early stopping use pannunga.',
        steps: ['η = 0.01: tree 400-la-um innum improve (underfit).', 'η = 0.05: tree 154 pakkam best, appuram mella mosam.', 'η = 0.2: seekiram best (tree 37), appuram romba mosam.', 'η = 1: 3 trees-ku appuram overfit.', 'η = 0.05-oda early stopping thaane trees ennikkai-a edukkum.'],
        answer: 'Periya η vegamaa overfit, romba chinna η-ku neraya trees; moderate η + early stopping dhaan safe recipe. (scikit-learn versions-ku naduvula numbers konjam maaralaam.)' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
y = np.array([40, 45, 55, 60])
F = np.full(4, y.mean())
print((y - F).tolist())`, opts: ['[-10.0, -5.0, 5.0, 10.0]', '[10.0, 5.0, -5.0, -10.0]', '[-10, -5, 5, 10]'], ans: '[-10.0, -5.0, 5.0, 10.0]',
    why: 'The mean of 40, 45, 55, 60 is 50, so every starting prediction is 50.0 and the residuals y − F are −10, −5, 5, 10. They are floats because the mean is a float.',
    why_tg: '40, 45, 55, 60-oda mean 50, so ovvoru start prediction-um 50.0, residuals y − F = −10, −5, 5, 10. Mean float-aa irukradhaala ivanga floats.' },
  { lv: 'b', code: `G, H, lam = 40, 4, 1
print(-G / (H + lam), G**2 / (H + lam))`, opts: ['-8.0 320.0', '8.0 320.0', '-10.0 400.0'], ans: '-8.0 320.0',
    why: 'Leaf weight −G/(H + λ) = −40/5 = −8.0 and similarity G²/(H + λ) = 1600/5 = 320.0. −10 and 400 would be λ = 0.',
    why_tg: 'Leaf weight −G/(H + λ) = −40/5 = −8.0, similarity G²/(H + λ) = 1600/5 = 320.0. −10, 400 na λ = 0.' },
  { lv: 'b', code: `F = 60
for h in [20, -12.5]:
    F = F + 0.5 * h
print(F)`, opts: ['63.75', '67.5', '57.5'], ans: '63.75',
    why: 'Two boosting steps with η = 0.5: 60 + 10 = 70, then 70 − 6.25 = 63.75. 67.5 forgets the second η; 57.5 adds the full −12.5.',
    why_tg: 'η = 0.5-oda rendu boosting steps: 60 + 10 = 70, appuram 70 − 6.25 = 63.75. 67.5 rendaavadhu η-a marakkum; 57.5 muzhu −12.5-a add pannum.' },
  { lv: 'a', code: `def gain(GL, HL, GR, HR, lam=1, gamma=0):
    sim = lambda G, H: G**2 / (H + lam)
    return 0.5 * (sim(GL, HL) + sim(GR, HR) - sim(GL + GR, HL + HR)) - gamma

print(round(gain(-15, 1, -25, 1), 2), round(gain(35, 2, 5, 2, gamma=50), 2))`, opts: ['-54.17 -1.67', '54.17 1.67', '-54.17 48.33'], ans: '-54.17 -1.67',
    why: 'First: ½(225/2 + 625/2 − 1600/3) = ½(425 − 533.33) = −54.17 (splitting S5 and S6 hurts). Second: ½(1225/3 + 25/3 − 1600/5) − 50 = 48.33 − 50 = −1.67, so γ = 50 prunes it.',
    why_tg: 'First: ½(225/2 + 625/2 − 1600/3) = ½(425 − 533.33) = −54.17 (S5, S6-a pirikkuradhu nashtam). Second: ½(1225/3 + 25/3 − 1600/5) − 50 = 48.33 − 50 = −1.67, so γ = 50 adha prune pannum.' },
  { lv: 'a', code: `import numpy as np
p = np.array([0.5, 0.9])
y = np.array([1, 1])
print(np.round(p - y, 2).tolist(), np.round(p * (1 - p), 2).tolist())`, opts: ['[-0.5, -0.1] [0.25, 0.09]', '[0.5, 0.1] [0.25, 0.09]', '[-0.5, -0.1] [0.5, 0.9]'], ans: '[-0.5, -0.1] [0.25, 0.09]',
    why: 'Log loss: g = p − y = −0.5 and −0.1; h = p(1 − p) = 0.25 and 0.09. The confident row (p = 0.9) has a much smaller hessian, so it weighs less in a leaf.',
    why_tg: 'Log loss: g = p − y = −0.5, −0.1; h = p(1 − p) = 0.25, 0.09. Confident row (p = 0.9)-ku romba chinna hessian, so leaf-la kammiyaa weigh aagum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'Four plots of a Thanjavur paddy farm give yields (quintals) <b>20, 26, 30, 36</b>. Gradient boosting starts from the mean. What is the <b>residual</b> of the 36-quintal plot?', ans: 8, tol: 0.001, unit: 'quintals', hint: 'F0 = mean of the four yields; residual = y − F0.',
    trap: v => v === -8 ? 'Residual is actual − predicted: 36 − 28, not 28 − 36.' : v === 36 ? 'That is the yield itself. Subtract the mean 28.' : '',
    steps: [['Mean.', R`F_0 = \tfrac{20 + 26 + 30 + 36}{4} = \tfrac{112}{4} = 28`], ['Residual.', R`r = 36 - 28 = 8`]], answer: '8 quintals',
    tg: { q: 'Thanjavur nel vayal-oda naalu plots yields (quintals) <b>20, 26, 30, 36</b>. Gradient boosting mean-la start aagum. 36-quintal plot-oda <b>residual</b> enna?', hint: 'F0 = naalu yields-oda mean; residual = y − F0.', steps: ['Mean.', 'Residual.'], answer: '8 quintals', trap: 'Residual = actual − predicted: 36 − 28, 28 − 36 illa.' } },
  { lv: 'b', q: 'For that plot F<sub>0</sub> = 28 and the first stump outputs <b>+6</b> for it. With learning rate <b>η = 0.1</b>, what is F<sub>1</sub> for the plot?', ans: 28.6, tol: 0.001, unit: 'quintals', hint: 'F1 = F0 + η × h.',
    trap: v => Math.abs(v - 34) < 0.01 ? 'That is η = 1. Multiply the stump output by 0.1 first.' : Math.abs(v - 0.6) < 0.01 ? 'That is only the step. Add it to F0 = 28.' : '',
    steps: [['Shrunk step.', R`\eta h = 0.1 \times 6 = 0.6`], ['Update.', R`F_1 = 28 + 0.6 = 28.6`]], answer: '28.6 quintals',
    tg: { q: 'Andha plot-ku F<sub>0</sub> = 28, first stump adhukku <b>+6</b> output pannum. Learning rate <b>η = 0.1</b>-na plot-ku F<sub>1</sub> enna?', hint: 'F1 = F0 + η × h.', steps: ['Shrink aana step.', 'Update.'], answer: '28.6 quintals', trap: 'Adhu η = 1. Modhalla stump output-a 0.1-aal multiply pannunga.' } },
  { lv: 'b', q: 'A leaf has gradient sum <b>G = −30</b> and hessian sum <b>H = 5</b>. With <b>λ = 1</b>, what is the optimal leaf weight w*?', ans: 5, tol: 0.001, unit: '', hint: 'w* = −G / (H + λ).',
    trap: v => v === -5 ? 'Sign: w* = −G/(H + λ) = −(−30)/6 = +5.' : v === 6 ? 'λ goes into the denominator: 30/6, not 30/5.' : '',
    steps: [['Formula.', R`w^* = -\frac{G}{H + \lambda}`], ['Value.', R`-\frac{-30}{5 + 1} = 5`]], answer: 'w* = 5',
    tg: { q: 'Oru leaf-ku gradient sum <b>G = −30</b>, hessian sum <b>H = 5</b>. <b>λ = 1</b>-na optimal leaf weight w* enna?', hint: 'w* = −G / (H + λ).', steps: ['Formula.', 'Value.'], answer: 'w* = 5', trap: 'Sign: w* = −G/(H + λ) = −(−30)/6 = +5.' } },
  { lv: 'a', q: 'A split gives G<sub>L</sub> = 12, H<sub>L</sub> = 3, G<sub>R</sub> = −8, H<sub>R</sub> = 2, with <b>λ = 1, γ = 0</b>. Find the <b>gain</b>.', ans: 27.3333, tol: 0.01, unit: '', hint: 'Sim = G²/(H + λ) for left, right and parent (G = 4, H = 5); gain = ½(Sim_L + Sim_R − Sim_parent) − γ.',
    trap: v => Math.abs(v - 54.667) < 0.02 ? 'You forgot the ½.' : Math.abs(v - 30) < 0.02 ? 'Subtract the parent similarity (4²/6 = 2.667) too.' : '',
    steps: [['Left.', R`\text{Sim}_L = \tfrac{144}{4} = 36`], ['Right.', R`\text{Sim}_R = \tfrac{64}{3} = 21.333`], ['Parent: G = 4, H = 5.', R`\text{Sim}_P = \tfrac{16}{6} = 2.667`], ['Gain.', R`\tfrac12 (36 + 21.333 - 2.667) = 27.333`]], answer: 'Gain = 27.333',
    tg: { q: 'Oru split G<sub>L</sub> = 12, H<sub>L</sub> = 3, G<sub>R</sub> = −8, H<sub>R</sub> = 2 kudukkudhu, <b>λ = 1, γ = 0</b>. <b>Gain</b> kandupidinga.', hint: 'Left, right, parent (G = 4, H = 5)-ku Sim = G²/(H + λ); gain = ½(Sim_L + Sim_R − Sim_parent) − γ.', steps: ['Left.', 'Right.', 'Parent: G = 4, H = 5.', 'Gain.'], answer: 'Gain = 27.333', trap: '½ marandhuteenga.' } },
  { lv: 'a', q: 'Classification with log loss: a leaf holds <b>3 rows, all with y = 1 and current p = 0.2</b>. With <b>λ = 1</b>, find the leaf weight (in log-odds).', ans: 1.6216, tol: 0.002, unit: '', hint: 'g = p − y = −0.8 per row, h = p(1 − p) = 0.16 per row; sum them, then w = −G/(H + λ).',
    trap: v => Math.abs(v - 3) < 0.01 ? 'That uses h = 1 (squared loss). For log loss h = p(1 − p) = 0.16.' : Math.abs(v + 1.6216) < 0.003 ? 'Sign: G is negative, so w = −G/(H + λ) is positive.' : '',
    steps: [['Gradients.', R`G = 3 \times (0.2 - 1) = -2.4`], ['Hessians.', R`H = 3 \times 0.2 \times 0.8 = 0.48`], ['Weight.', R`w = \frac{2.4}{0.48 + 1} = 1.6216`]], answer: 'w ≈ 1.622 (log-odds)',
    tg: { q: 'Log loss classification: oru leaf-la <b>3 rows, ellam y = 1, current p = 0.2</b>. <b>λ = 1</b>-na leaf weight (log-odds-la) kandupidinga.', hint: 'Row-ku g = p − y = −0.8, h = p(1 − p) = 0.16; sum panni w = −G/(H + λ).', steps: ['Gradients.', 'Hessians.', 'Weight.'], answer: 'w ≈ 1.622 (log-odds)', trap: 'Adhu h = 1 (squared loss). Log loss-ku h = p(1 − p) = 0.16.' } },
  { lv: 'a', q: 'A split has G<sub>L</sub> = 10, H<sub>L</sub> = 4, G<sub>R</sub> = −10, H<sub>R</sub> = 4 and <b>λ = 2</b>. Above which value of <b>γ</b> is the split pruned?', ans: 16.6667, tol: 0.01, unit: '', hint: 'Find the gain with γ = 0; the split is pruned when γ is larger than that.',
    trap: v => Math.abs(v - 33.333) < 0.02 ? 'Do not forget the ½ in the gain.' : Math.abs(v - 25) < 0.02 ? 'λ = 2, not 0: each similarity is 100/6, not 100/4.' : '',
    steps: [['Similarities (parent G = 0).', R`\tfrac{100}{6} = 16.667,\ \tfrac{100}{6} = 16.667,\ 0`], ['Raw gain.', R`\tfrac12 (16.667 + 16.667 - 0) = 16.667`], ['Pruned when', R`\gamma > 16.667`]], answer: 'γ > 16.667',
    tg: { q: 'Oru split-ku G<sub>L</sub> = 10, H<sub>L</sub> = 4, G<sub>R</sub> = −10, H<sub>R</sub> = 4, <b>λ = 2</b>. <b>γ</b> endha value-ku mela pona split prune aagum?', hint: 'γ = 0-oda gain kandupidinga; γ adha vida periyadhaa irundhaa prune.', steps: ['Similarities (parent G = 0).', 'Raw gain.', 'Prune aagum bodhu'], answer: 'γ > 16.667', trap: 'Gain-la ½ marakkaadheenga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'One gradient-boosting round on the farm data', q: 'Plots x = 1, 2, 3, 4 with yields 20, 26, 30, 36. Start from the mean, fit the best stump to the residuals, η = 0.5.',
    steps: [{ l: 'Initial prediction F0 (the mean):', pre: R`F_0 =`, ans: 28, tol: 0.001, hint: '112 / 4.' },
      { l: 'Residual of plot 4:', pre: R`r_4 = 36 - F_0 =`, ans: 8, tol: 0.001, hint: 'Residuals are −8, −2, 2, 8.' },
      { l: 'SSE of the split x ≤ 2.5 (left {−8, −2}, right {2, 8}):', pre: R`\text{SSE} =`, ans: 36, tol: 0.01, hint: 'Means −5 and 5: (9 + 9) + (9 + 9).' },
      { l: 'Right leaf value of the best stump (x ≤ 2.5 wins; the others give 50.67):', pre: R`h_R =`, ans: 5, tol: 0.001, hint: 'Mean of 2 and 8.' },
      { l: 'New prediction F1 for plot 4:', pre: R`F_1 = 28 + 0.5 \times 5 =`, ans: 30.5, tol: 0.001, hint: 'F0 + η × h.' }],
    answer: 'F0 = 28, r = −8, −2, 2, 8, best split 2.5 (SSE 36), leaves −5 / 5, F1 = 25.5, 25.5, 30.5, 30.5.',
    tg: { t: 'Farm data-la oru gradient-boosting round', q: 'Plots x = 1, 2, 3, 4, yields 20, 26, 30, 36. Mean-la start panni, residuals-ku best stump fit pannunga, η = 0.5.',
      steps: ['Initial prediction F0 (mean):', 'Plot 4-oda residual:', 'x ≤ 2.5 split-oda SSE (left {−8, −2}, right {2, 8}):', 'Best stump-oda right leaf value (x ≤ 2.5 jeyikkum; mathadhu 50.67):', 'Plot 4-ku pudhu prediction F1:'],
      hints: ['112 / 4.', 'Residuals −8, −2, 2, 8.', 'Means −5, 5: (9 + 9) + (9 + 9).', '2, 8-oda mean.', 'F0 + η × h.'], answer: 'F0 = 28, r = −8, −2, 2, 8, best split 2.5 (SSE 36), leaves −5 / 5, F1 = 25.5, 25.5, 30.5, 30.5.' } },
  { lv: 'a', t: 'The same split, the XGBoost way', q: 'Same farm data, ŷ = 28 for all, squared loss (h = 1), λ = 1, γ = 0. Score the split x ≤ 2.5.',
    steps: [{ l: 'Left gradient sum (g = ŷ − y = 8, 2 on the left):', pre: R`G_L =`, ans: 10, tol: 0.001, hint: '8 + 2.' },
      { l: 'Left similarity:', pre: R`\text{Sim}_L = \tfrac{G_L^2}{H_L + \lambda} =`, ans: 33.3333, tol: 0.01, hint: '100 / (2 + 1).' },
      { l: 'Gain (Sim_R is also 33.333, Sim_root = 0):', pre: R`\text{Gain} =`, ans: 33.3333, tol: 0.01, hint: '½(33.333 + 33.333 − 0).' },
      { l: 'Right leaf weight (G_R = −10):', pre: R`w_R = -\tfrac{G_R}{H_R + \lambda} =`, ans: 3.3333, tol: 0.005, hint: '10 / 3.' }],
    answer: 'G_L = 10, Sim_L = 33.333, gain 33.333, w_L = −3.333, w_R = 3.333 (plain boosting would give −5 / 5).',
    tg: { t: 'Adhe split, XGBoost murai', q: 'Adhe farm data, ellarukkum ŷ = 28, squared loss (h = 1), λ = 1, γ = 0. x ≤ 2.5 split-a score pannunga.',
      steps: ['Left gradient sum (left-la g = ŷ − y = 8, 2):', 'Left similarity:', 'Gain (Sim_R-um 33.333, Sim_root = 0):', 'Right leaf weight (G_R = −10):'],
      hints: ['8 + 2.', '100 / (2 + 1).', '½(33.333 + 33.333 − 0).', '10 / 3.'], answer: 'G_L = 10, Sim_L = 33.333, gain 33.333, w_L = −3.333, w_R = 3.333 (plain boosting −5 / 5 kudukkum).' } },
  { lv: 'a', t: 'A log-loss leaf', q: 'A leaf holds 3 students with y = 1, 1, 0, all at p = 0.5 (log-odds 0). λ = 1, η = 0.3.',
    steps: [{ l: 'Gradient sum G = Σ(p − y):', pre: R`G =`, ans: -0.5, tol: 0.001, hint: '−0.5 − 0.5 + 0.5.' },
      { l: 'Hessian sum H = Σ p(1 − p):', pre: R`H =`, ans: 0.75, tol: 0.001, hint: '3 × 0.25.' },
      { l: 'Leaf weight:', pre: R`w = -\tfrac{G}{H + \lambda} =`, ans: 0.2857, tol: 0.002, hint: '0.5 / 1.75.' },
      { l: 'New probability σ(0 + 0.3 w):', pre: R`p_{new} =`, ans: 0.5214, tol: 0.002, hint: 'σ(0.0857) = 1 / (1 + e^(−0.0857)).' }],
    answer: 'G = −0.5, H = 0.75, w = 0.2857, new log-odds 0.0857, p = 0.5214.',
    tg: { t: 'Oru log-loss leaf', q: 'Oru leaf-la 3 students, y = 1, 1, 0, ellarum p = 0.5 (log-odds 0). λ = 1, η = 0.3.',
      steps: ['Gradient sum G = Σ(p − y):', 'Hessian sum H = Σ p(1 − p):', 'Leaf weight:', 'Pudhu probability σ(0 + 0.3 w):'],
      hints: ['−0.5 − 0.5 + 0.5.', '3 × 0.25.', '0.5 / 1.75.', 'σ(0.0857) = 1 / (1 + e^(−0.0857)).'], answer: 'G = −0.5, H = 0.75, w = 0.2857, pudhu log-odds 0.0857, p = 0.5214.' } },
];

/* ---------- Try it yourself ---------- */
const MARKS_NP = 'np.array([40, 45, 55, 60, 75, 85])';
const HOURS_NP = 'np.array([1, 2, 3, 4, 5, 6])';
const ALLC = (expr, vals, tol) => `bool(np.allclose(np.asarray(${expr}, dtype=float), [${vals}], atol=${tol || 1e-6}))`;
const PY_LRDATA = `import numpy as np
from sklearn.ensemble import GradientBoostingRegressor

rng = np.random.RandomState(17)          # the noisy data of Maths lab tool 1
x_tr = np.round(np.sort(rng.uniform(0, 10, 40)), 1)
y_tr = np.round(50 + 20 * np.sin(x_tr / 1.6) + rng.normal(0, 6, 40), 1)
x_te = np.round(np.sort(rng.uniform(0, 10, 60)), 1)
y_te = np.round(50 + 20 * np.sin(x_te / 1.6) + rng.normal(0, 6, 60), 1)`;
const PROJ_FUN = `def similarity(G, H, lam):
    return G**2 / (H + lam)

def best_split(x, g, h, lam, gamma):
    G, H = g.sum(), h.sum()
    best = None
    xs = np.unique(x)
    for t in (xs[:-1] + xs[1:]) / 2:
        L = x <= t
        GL, HL = g[L].sum(), h[L].sum()
        GR, HR = G - GL, H - HL
        gain = 0.5 * (similarity(GL, HL, lam) + similarity(GR, HR, lam) - similarity(G, H, lam)) - gamma
        if best is None or gain > best[0]:
            best = (gain, t, -GL / (HL + lam), -GR / (HR + lam))
    if best is None or best[0] <= 0:
        return None
    return best

def fit_xgb(x, y, rounds, eta, lam, gamma):
    base = y.mean()
    F = np.full(len(y), base)
    trees = []
    for m in range(rounds):
        g = F - y
        h = np.ones(len(y))
        split = best_split(x, g, h, lam, gamma)
        if split is None:
            break
        gain, t, wl, wr = split
        F = F + eta * np.where(x <= t, wl, wr)
        trees.append((t, wl, wr))
        print(f"round {m + 1}: split x <= {t}, gain {gain:.2f}, train MSE {np.mean((y - F)**2):.2f}")
    return base, trees

def predict_xgb(model, x, eta):
    base, trees = model
    F = np.full(len(x), base)
    for t, wl, wr in trees:
        F = F + eta * np.where(x <= t, wl, wr)
    return F`;
const PROJ_TAIL = `
model = fit_xgb(hours, marks, 2, 0.5, 1.0, 0.0)
print("trees:", len(model[1]))
print("predictions:", np.round(predict_xgb(model, hours, 0.5), 3).tolist())
print("3.5 hours ->", round(float(predict_xgb(model, np.array([3.5]), 0.5)[0]), 3))
print("gamma = 500 trees:", len(fit_xgb(hours, marks, 5, 0.5, 1.0, 500.0)[1]))`;
const PROJ_OK = "callable(globals().get('fit_xgb')) and callable(globals().get('predict_xgb')) and isinstance(fit_xgb(np.array([1, 2]), np.array([1.0, 3.0]), 1, 0.5, 1.0, 0.0), tuple)";

const TRYIT = [
  { label: 'Basic', title: 'Round 0: the mean and the residuals', task: 'Complete <code>first_residuals(y)</code>: return a tuple <code>(base, r)</code> where <code>base</code> is the mean of <code>y</code> (the starting prediction F<sub>0</sub>) and <code>r</code> is the numpy array of residuals <code>y − base</code>. The checks also use other data.',
    starter: `${PY_DATA}

def first_residuals(y):
    # base = mean of y; r = y - base
    return 0, y

base, r = first_residuals(marks)
print("F0 =", base)
print("residuals =", np.asarray(r, dtype=float).tolist())`, input: '',
    tests: [['F0 = 60 for the marks', `isinstance(first_residuals(${MARKS_NP}), tuple) and abs(float(first_residuals(${MARKS_NP})[0]) - 60) < 1e-9`], ['residuals −20, −15, −5, 0, 15, 25', `isinstance(first_residuals(${MARKS_NP}), tuple) and ${ALLC(`first_residuals(${MARKS_NP})[1]`, '-20, -15, -5, 0, 15, 25')}`], ['other data: yields 20, 26, 30, 36', `isinstance(first_residuals(np.array([20, 26, 30, 36])), tuple) and abs(float(first_residuals(np.array([20, 26, 30, 36]))[0]) - 28) < 1e-9 and ${ALLC('first_residuals(np.array([20, 26, 30, 36]))[1]', '-8, -2, 2, 8')}`], ['prints F0 = 60.0', /F0 = 60\.0/]],
    hint: 'base = y.mean(); return base, y - base',
    sol: `${PY_DATA}

def first_residuals(y):
    base = y.mean()
    return base, y - base

base, r = first_residuals(marks)
print("F0 =", base)
print("residuals =", np.asarray(r, dtype=float).tolist())`,
    tg: { task: '<code>first_residuals(y)</code>-a complete pannunga: <code>(base, r)</code> tuple return pannanum; <code>base</code> = <code>y</code>-oda mean (start prediction F<sub>0</sub>), <code>r</code> = residuals <code>y − base</code> numpy array. Checks vera data-um use pannum.', plan: 'y.mean() → base; y - base → r (numpy idha ovvoru element-kkum pannum) → return base, r.', hint: 'base = y.mean(); return base, y - base' } },

  { label: 'Basic', title: 'Leaf weight and similarity', task: 'Write <code>leaf_weight(G, H, lam)</code> = −G/(H + λ) and <code>similarity(G, H, lam)</code> = G²/(H + λ). The program prints both for the left leaf of our worked example (G = 40, H = 4, λ = 1).',
    starter: `def leaf_weight(G, H, lam):
    return 0

def similarity(G, H, lam):
    return 0

print("w =", leaf_weight(40, 4, 1))
print("sim =", similarity(40, 4, 1))`, input: '',
    tests: [['leaf_weight(40, 4, 1) = −8', 'abs(leaf_weight(40, 4, 1) + 8) < 1e-9'], ['leaf_weight(−30, 5, 1) = 5', 'abs(leaf_weight(-30, 5, 1) - 5) < 1e-9'], ['similarity(40, 4, 1) = 320', 'abs(similarity(40, 4, 1) - 320) < 1e-9'], ['similarity(−40, 2, 1) = 533.33 (always ≥ 0)', 'abs(similarity(-40, 2, 1) - 1600 / 3) < 1e-9'], ['λ = 0 gives the mean residual', 'abs(leaf_weight(40, 4, 0) + 10) < 1e-9'], ['prints w = -8.0', /w = -8\.0/]],
    hint: 'return -G / (H + lam)   and   return G**2 / (H + lam)',
    sol: `def leaf_weight(G, H, lam):
    return -G / (H + lam)

def similarity(G, H, lam):
    return G**2 / (H + lam)

print("w =", leaf_weight(40, 4, 1))
print("sim =", similarity(40, 4, 1))`,
    tg: { task: '<code>leaf_weight(G, H, lam)</code> = −G/(H + λ), <code>similarity(G, H, lam)</code> = G²/(H + λ) ezhudhunga. Program namma worked example-oda left leaf-ku (G = 40, H = 4, λ = 1) rendaiyum print pannum.', plan: 'Rendu one-line functions: minus sign-a marakkaadheenga (weight), square-a marakkaadheenga (similarity).', hint: 'return -G / (H + lam), return G**2 / (H + lam)' } },

  { label: 'Challenge', title: 'The split gain', task: 'Write <code>split_gain(GL, HL, GR, HR, lam, gamma)</code> = ½[G<sub>L</sub>²/(H<sub>L</sub>+λ) + G<sub>R</sub>²/(H<sub>R</sub>+λ) − (G<sub>L</sub>+G<sub>R</sub>)²/(H<sub>L</sub>+H<sub>R</sub>+λ)] − γ. The program prints the gain of our root split and decides "split" or "prune".',
    starter: `def split_gain(GL, HL, GR, HR, lam, gamma):
    # 1/2 * (left sim + right sim - parent sim) - gamma
    return 0

g = split_gain(40, 4, -40, 2, 1, 0)
print("gain =", round(g, 2))
print("split" if g > 0 else "prune")`, input: '',
    tests: [['root split 426.67', 'abs(split_gain(40, 4, -40, 2, 1, 0) - 1280 / 3) < 1e-6'], ['left child with γ = 50: −1.67 (prune)', 'abs(split_gain(35, 2, 5, 2, 1, 50) + 5 / 3) < 1e-6'], ['right child: −54.17 even with γ = 0', 'abs(split_gain(-15, 1, -25, 1, 1, 0) + 325 / 6) < 1e-6'], ['other numbers: 27.33', 'abs(split_gain(12, 3, -8, 2, 1, 0) - 82 / 3) < 1e-6'], ['prints gain = 426.67 and split', /gain = 426\.67\s+split/]],
    hint: 'sim = lambda G, H: G**2 / (H + lam); return 0.5 * (sim(GL, HL) + sim(GR, HR) - sim(GL + GR, HL + HR)) - gamma',
    sol: `def split_gain(GL, HL, GR, HR, lam, gamma):
    sim = lambda G, H: G**2 / (H + lam)
    return 0.5 * (sim(GL, HL) + sim(GR, HR) - sim(GL + GR, HL + HR)) - gamma

g = split_gain(40, 4, -40, 2, 1, 0)
print("gain =", round(g, 2))
print("split" if g > 0 else "prune")`,
    tg: { task: '<code>split_gain(GL, HL, GR, HR, lam, gamma)</code> = ½[G<sub>L</sub>²/(H<sub>L</sub>+λ) + G<sub>R</sub>²/(H<sub>R</sub>+λ) − (G<sub>L</sub>+G<sub>R</sub>)²/(H<sub>L</sub>+H<sub>R</sub>+λ)] − γ ezhudhunga. Program namma root split-oda gain print panni "split" illa "prune" nu mudivu pannum.', plan: 'Oru chinna sim function (G²/(H+λ)) → left, right, parent (G_L + G_R, H_L + H_R) → ½(L + R − P) − γ.', hint: 'sim = lambda G, H: G**2 / (H + lam); return 0.5 * (sim(GL, HL) + sim(GR, HR) - sim(GL + GR, HL + HR)) - gamma' } },

  { label: 'Challenge', title: 'Find the best regression stump', task: 'Write <code>fit_stump(x, r)</code>: try every midpoint t between sorted distinct x values, predict the mean of r on each side, and return <code>(t, left_mean, right_mean)</code> of the split with the <b>smallest SSE</b>. Checked on the residuals of rounds 1 and 2 and on other data.',
    starter: `${PY_DATA}

def fit_stump(x, r):
    best = None
    xs = np.unique(x)
    for t in (xs[:-1] + xs[1:]) / 2:
        pass        # left = r[x <= t], right = r[x > t]; compute the SSE; keep the smallest
    return (0, 0, 0)

r1 = marks - 60
print(fit_stump(hours, r1))`, input: '',
    tests: [['round 1: (4.5, −10, 20)', `${ALLC(`fit_stump(${HOURS_NP}, ${MARKS_NP} - 60)`, '4.5, -10, 20')}`], ['round 2: (2.5, −12.5, 6.25)', `${ALLC(`fit_stump(${HOURS_NP}, np.array([-15, -10, 0, 5, 5, 15]))`, '2.5, -12.5, 6.25')}`], ['farm data: (2.5, −5, 5)', `${ALLC('fit_stump(np.array([1, 2, 3, 4]), np.array([-8, -2, 2, 8]))', '2.5, -5, 5')}`], ['prints the round-1 stump', /4\.5/]],
    hint: 'sse = ((left - left.mean())**2).sum() + ((right - right.mean())**2).sum(); if best is None or sse < best[0]: best = (sse, t, left.mean(), right.mean()); finally return (float(best[1]), float(best[2]), float(best[3]))',
    sol: `${PY_DATA}

def fit_stump(x, r):
    best = None
    xs = np.unique(x)
    for t in (xs[:-1] + xs[1:]) / 2:
        left, right = r[x <= t], r[x > t]
        sse = ((left - left.mean())**2).sum() + ((right - right.mean())**2).sum()
        if best is None or sse < best[0]:
            best = (sse, t, left.mean(), right.mean())
    return (float(best[1]), float(best[2]), float(best[3]))

r1 = marks - 60
print(fit_stump(hours, r1))`,
    tg: { task: '<code>fit_stump(x, r)</code> ezhudhunga: sorted distinct x values naduvula ovvoru midpoint t-ayum try panni, ovvoru side-um r-oda mean-a predict panni, <b>chinna SSE</b> irukura split-oda <code>(t, left_mean, right_mean)</code> return pannunga. Rounds 1, 2 residuals-layum vera data-layum check aagum.', plan: 'Loop-kulla: left = r[x <= t], right = r[x > t] → SSE = rendu side squared deviations sum → chinna SSE-a best-la vechukko → (t, left mean, right mean) return.', hint: 'sse = ((left - left.mean())**2).sum() + ((right - right.mean())**2).sum(); chinnadhaa irundhaa best = (sse, t, left.mean(), right.mean())' } },

  { label: 'Real-world', title: 'Loan default: a log-loss leaf', story: 'An NBFC in Madurai predicts whether a borrower will default (y = 1) or repay (y = 0). Its boosted model gives each borrower a current probability p. One leaf of the next tree holds a few borrowers.', task: 'Complete <code>logloss_leaf(y, p, lam)</code>: compute g = p − y and h = p(1 − p) for every row, sum them to G and H, and return the leaf weight −G/(H + λ) (a change in log-odds). The starter wrongly uses h = 1, the squared-loss hessian.',
    starter: `import numpy as np

def logloss_leaf(y, p, lam):
    y, p = np.asarray(y, dtype=float), np.asarray(p, dtype=float)
    g = p - y
    h = np.ones(len(y))          # <- this is the squared-loss hessian
    return -g.sum() / (h.sum() + lam)

print("leaf weight:", round(logloss_leaf([1, 1, 1], [0.2, 0.2, 0.2], 1.0), 4))`, input: '',
    tests: [['three defaulters at p = 0.2: 1.6216', 'abs(logloss_leaf([1, 1, 1], [0.2, 0.2, 0.2], 1.0) - 2.4 / 1.48) < 1e-6'], ['y = 1, 1, 0 at p = 0.5: 0.2857', 'abs(logloss_leaf([1, 1, 0], [0.5, 0.5, 0.5], 1.0) - 0.5 / 1.75) < 1e-6'], ['two repayers at p = 0.5: −0.6667', 'abs(logloss_leaf([0, 0], [0.5, 0.5], 1.0) + 1 / 1.5) < 1e-6'], ['λ = 0, one row y = 1, p = 0.9: Newton step 1.1111', 'abs(logloss_leaf([1], [0.9], 0.0) - 0.1 / 0.09) < 1e-6'], ['prints 1.6216', /1\.6216/]],
    hint: 'h = p * (1 - p)',
    sol: `import numpy as np

def logloss_leaf(y, p, lam):
    y, p = np.asarray(y, dtype=float), np.asarray(p, dtype=float)
    g = p - y
    h = p * (1 - p)
    return -g.sum() / (h.sum() + lam)

print("leaf weight:", round(logloss_leaf([1, 1, 1], [0.2, 0.2, 0.2], 1.0), 4))`,
    tg: { story: 'Madurai-la oru NBFC oru borrower default pannuvaaraa (y = 1) illa thirumba kattuvaaraa (y = 0) nu predict pannudhu. Adhoda boosted model ovvoru borrower-kkum current probability p kudukkudhu. Adutha tree-oda oru leaf-la sila borrowers irukkaanga.', task: '<code>logloss_leaf(y, p, lam)</code>-a complete pannunga: ovvoru row-kkum g = p − y, h = p(1 − p) compute panni, G, H-aa sum panni, leaf weight −G/(H + λ) return pannunga (log-odds-la maatram). Starter thappaa h = 1 (squared-loss hessian) use pannudhu.', plan: 'g line sari; h line-a p * (1 - p)-aa maathunga; return line sari.', hint: 'h = p * (1 - p)' } },

  { label: 'Real-world', title: 'Gradient boosting from scratch', story: 'Selvi Miss wants a reusable tool: give it hours and marks, the number of rounds and the learning rate, and it returns the boosted predictions.', task: 'Complete <code>gradient_boost(x, y, rounds, eta)</code> using the given <code>best_stump</code>: start from the mean, and in every round compute the residuals, fit the stump, and add <code>eta</code> times its prediction. Return the final predictions (a numpy array).',
    starter: `${PY_DATA}

${PY_STUMP}

def gradient_boost(x, y, rounds, eta):
    F = np.full(len(y), y.mean())
    # repeat 'rounds' times: residuals -> best_stump -> F = F + eta * h
    return F

F = gradient_boost(hours, marks, 3, 0.5)
print("F3 =", np.round(F, 4).tolist())
print("SSE =", round(float(((marks - F)**2).sum()), 3))`, input: '',
    tests: [['3 rounds, η = 0.5 (slides 6–7)', ALLC(`gradient_boost(${HOURS_NP}, ${MARKS_NP}, 3, 0.5)`, '47.5625, 47.5625, 56.9375, 56.9375, 71.9375, 79.0625')], ['1 round, η = 1: 50, 50, 50, 50, 80, 80', ALLC(`gradient_boost(${HOURS_NP}, ${MARKS_NP}, 1, 1.0)`, '50, 50, 50, 50, 80, 80')], ['farm data, 1 round, η = 0.5', ALLC('gradient_boost(np.array([1, 2, 3, 4]), np.array([20, 26, 30, 36]), 1, 0.5)', '25.5, 25.5, 30.5, 30.5')], ['0 rounds = the mean', ALLC(`gradient_boost(${HOURS_NP}, ${MARKS_NP}, 0, 0.5)`, '60, 60, 60, 60, 60, 60')], ['prints SSE = 121.523', /SSE = 121\.523/]],
    hint: 'for m in range(rounds): r = y - F; sse, t, wl, wr = best_stump(x, r); F = F + eta * np.where(x <= t, wl, wr)',
    sol: `${PY_DATA}

${PY_STUMP}

${PY_GB}

F = gradient_boost(hours, marks, 3, 0.5)
print("F3 =", np.round(F, 4).tolist())
print("SSE =", round(float(((marks - F)**2).sum()), 3))`,
    tg: { story: 'Selvi Miss-ku thirumba thirumba use panna oru tool venum: hours, marks, rounds ennikkai, learning rate kuduthaa boosted predictions return pannanum.', task: 'Kudutha <code>best_stump</code> vechu <code>gradient_boost(x, y, rounds, eta)</code>-a complete pannunga: mean-la start panni, ovvoru round-layum residuals compute panni, stump fit panni, adhoda prediction-oda <code>eta</code> madangu add pannunga. Final predictions (numpy array) return pannunga.', plan: 'for loop rounds thadava → r = y - F → best_stump(x, r)-la irundhu t, wl, wr → h = np.where(x <= t, wl, wr) → F = F + eta * h → loop-ku appuram return F.', hint: 'for m in range(rounds): r = y - F; sse, t, wl, wr = best_stump(x, r); F = F + eta * np.where(x <= t, wl, wr)' } },

  { label: 'Real-world', title: 'Choose the learning rate with scikit-learn', story: 'On a noisy data set (40 training points, 60 test points), the analyst must choose η for 200 boosted stumps. xgboost is not available here, so she uses scikit-learn\'s GradientBoostingRegressor as the stand-in.', task: 'Complete <code>test_mse(lr)</code>: fit <code>GradientBoostingRegressor(n_estimators=200, learning_rate=lr, max_depth=1, random_state=0)</code> on (x_tr, y_tr) and return the test MSE on (x_te, y_te) as a float. Then the loop picks the η with the smallest test MSE. (Press <b>Run</b>; it takes a few seconds.)',
    starter: `${PY_LRDATA}

def test_mse(lr):
    # fit GradientBoostingRegressor(n_estimators=200, learning_rate=lr, max_depth=1, random_state=0)
    # on x_tr.reshape(-1, 1), y_tr and return the mean squared error on the test set
    return 0.0

rates = [0.01, 0.05, 0.1, 0.3, 1.0]
scores = {lr: test_mse(lr) for lr in rates}
for lr in rates:
    print(f"eta = {lr}: test MSE {scores[lr]:.2f}")
print("best eta:", min(scores, key=scores.get))`, input: '',
    tests: [['η = 0.05 gives about 31.8', 'abs(test_mse(0.05) - 31.82) < 1.0'], ['η = 1 overfits (test MSE above 70)', 'test_mse(1.0) > 70'], ['η = 0.01 underfits (worse than 0.05)', 'test_mse(0.01) > test_mse(0.05) + 5'], ['prints best eta: 0.05', /best eta: 0\.05/]],
    hint: 'gb = GradientBoostingRegressor(...).fit(x_tr.reshape(-1, 1), y_tr); return float(np.mean((gb.predict(x_te.reshape(-1, 1)) - y_te)**2))',
    sol: `${PY_LRDATA}

def test_mse(lr):
    gb = GradientBoostingRegressor(n_estimators=200, learning_rate=lr, max_depth=1, random_state=0)
    gb.fit(x_tr.reshape(-1, 1), y_tr)
    return float(np.mean((gb.predict(x_te.reshape(-1, 1)) - y_te)**2))

rates = [0.01, 0.05, 0.1, 0.3, 1.0]
scores = {lr: test_mse(lr) for lr in rates}
for lr in rates:
    print(f"eta = {lr}: test MSE {scores[lr]:.2f}")
print("best eta:", min(scores, key=scores.get))`,
    tg: { story: 'Oru noisy data set-la (40 training points, 60 test points), 200 boosted stumps-ku analyst η-a choose pannanum. Inga xgboost illa, so scikit-learn-oda GradientBoostingRegressor-a stand-in-aa use pannuraanga.', task: '<code>test_mse(lr)</code>-a complete pannunga: (x_tr, y_tr)-la <code>GradientBoostingRegressor(n_estimators=200, learning_rate=lr, max_depth=1, random_state=0)</code> fit panni (x_te, y_te)-la test MSE-a float-aa return pannunga. Appuram loop chinna test MSE irukura η-a edukkum. (<b>Run</b> press pannunga; konja seconds aagum.)', plan: 'Model create → x_tr.reshape(-1, 1) (2-D aaganum) vechu fit → x_te-la predict → (pred − y_te)² mean → float.', hint: 'gb = GradientBoostingRegressor(...).fit(x_tr.reshape(-1, 1), y_tr); return float(np.mean((gb.predict(x_te.reshape(-1, 1)) - y_te)**2))' } },

  { label: 'Project', title: 'Mini-XGBoost: a regressor built from the formulas', story: 'Put the whole topic together into one working program, like a tiny version of the xgboost library: <b>fit</b> depth-1 trees with the XGBoost gain (λ, γ) and leaf weights, <b>stop</b> when no split has positive gain (pruning), and <b>predict</b> for new students.', task: 'Complete <code>similarity</code>, <code>best_split(x, g, h, lam, gamma)</code> (return <code>(gain, t, w_L, w_R)</code> of the best split, or <b>None</b> if the best gain is ≤ 0), <code>fit_xgb(x, y, rounds, eta, lam, gamma)</code> (start from the mean; each round g = F − y, h = 1; stop early if best_split returns None; return <code>(base, trees)</code> with trees a list of <code>(t, w_L, w_R)</code>) and <code>predict_xgb(model, x, eta)</code>.',
    starter: `import numpy as np

hours = np.array([1, 2, 3, 4, 5, 6])
marks = np.array([40, 45, 55, 60, 75, 85])

def similarity(G, H, lam):
    return 0

def best_split(x, g, h, lam, gamma):
    # try every midpoint; gain = 0.5 * (sim L + sim R - sim parent) - gamma
    # return (gain, t, -GL / (HL + lam), -GR / (HR + lam)) of the best, or None if best gain <= 0
    return None

def fit_xgb(x, y, rounds, eta, lam, gamma):
    base = y.mean()
    trees = []
    # F = base for all; each round: g = F - y, h = 1, split = best_split(...); stop if None
    return base, trees

def predict_xgb(model, x, eta):
    base, trees = model
    return np.full(len(x), base)
${PROJ_TAIL}`, input: '',
    tests: [['1 round (λ = 1, η = 0.5): 56 and 66.667', `${PROJ_OK} and ${ALLC(`predict_xgb(fit_xgb(${HOURS_NP}, ${MARKS_NP}, 1, 0.5, 1.0, 0.0), ${HOURS_NP}, 0.5)`, '56, 56, 56, 56, 66.6666667, 66.6666667', 1e-4)}`], ['2 rounds: 52.5, 52.5, 52.5, 59.833, 70.5, 70.5', `${PROJ_OK} and ${ALLC(`predict_xgb(fit_xgb(${HOURS_NP}, ${MARKS_NP}, 2, 0.5, 1.0, 0.0), ${HOURS_NP}, 0.5)`, '52.5, 52.5, 52.5, 59.8333333, 70.5, 70.5', 1e-4)}`], ['round 2 splits at 3.5 with w = −7, 7.667', `${PROJ_OK} and len(fit_xgb(${HOURS_NP}, ${MARKS_NP}, 2, 0.5, 1.0, 0.0)[1]) == 2 and ${ALLC(`fit_xgb(${HOURS_NP}, ${MARKS_NP}, 2, 0.5, 1.0, 0.0)[1][1]`, '3.5, -7, 7.6666667', 1e-4)}`], ['γ = 500 prunes everything: no trees', `${PROJ_OK} and len(fit_xgb(${HOURS_NP}, ${MARKS_NP}, 5, 0.5, 1.0, 500.0)[1]) == 0`], ['farm data, 1 round: 26.333, 29.667', `${PROJ_OK} and ${ALLC('predict_xgb(fit_xgb(np.array([1, 2, 3, 4]), np.array([20, 26, 30, 36]), 1, 0.5, 1.0, 0.0), np.array([1, 4]), 0.5)', '26.3333333, 29.6666667', 1e-4)}`], ['prints 3.5 hours -> 52.5 and gamma = 500 trees: 0', /3\.5 hours -> 52\.5[\s\S]*gamma = 500 trees: 0/]],
    hint: 'best_split is the function of slide 18 plus "if best is None or best[0] <= 0: return None". fit_xgb: F = np.full(len(y), base); loop: g = F - y; h = np.ones(len(y)); split = best_split(...); if split is None: break; unpack, update F, append (t, wl, wr). predict_xgb: start from base, add eta * np.where(x <= t, wl, wr) for every tree.',
    sol: `import numpy as np

hours = np.array([1, 2, 3, 4, 5, 6])
marks = np.array([40, 45, 55, 60, 75, 85])

${PROJ_FUN}
${PROJ_TAIL}`,
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, xgboost library-oda chinna version maadhiri: XGBoost gain (λ, γ), leaf weights vechu depth-1 trees <b>fit</b> pannunga, endha split-kkum positive gain illa-na <b>nirutthunga</b> (pruning), pudhu students-ku <b>predict</b> pannunga.', task: '<code>similarity</code>, <code>best_split(x, g, h, lam, gamma)</code> (best split-oda <code>(gain, t, w_L, w_R)</code> return, best gain ≤ 0-na <b>None</b>), <code>fit_xgb(x, y, rounds, eta, lam, gamma)</code> (mean-la start; ovvoru round-um g = F − y, h = 1; best_split None return pannaa seekiram nirutthu; <code>(base, trees)</code> return, trees = <code>(t, w_L, w_R)</code> list), <code>predict_xgb(model, x, eta)</code> — naalaiyum complete pannunga.',
      plan: '(1) similarity: G²/(H + λ). (2) best_split: G, H sum → ovvoru midpoint-kkum GL, HL, GR, HR → gain → best vechukko → best gain ≤ 0-na None. (3) fit_xgb: F = mean; loop: g, h, split, None-na break, F update, tree append. (4) predict_xgb: base-la start, ovvoru tree-kkum eta × where add.', hint: 'best_split = slide 18 function + "best None illa best[0] <= 0-na return None". fit_xgb: F = np.full(len(y), base); loop-la g = F - y, h = np.ones(len(y)), split = best_split(...), None-na break, F update, (t, wl, wr) append. predict_xgb: base-la start panni ovvoru tree-kkum eta * np.where(x <= t, wl, wr) add.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /No module named '?(xgboost|lightgbm)/, en: '<b>xgboost is not available in the browser lab.</b> Use the formulas with numpy (as in the slides) or scikit-learn\'s <code>GradientBoostingRegressor</code> / <code>HistGradientBoostingRegressor</code> (<code>l2_regularization</code> = λ). Run real xgboost on your own laptop with <code>pip install xgboost</code>.', tg: '<b>xgboost browser lab-la kidaiyaadhu.</b> numpy-la formulas (slides maadhiri) illa scikit-learn <code>GradientBoostingRegressor</code> / <code>HistGradientBoostingRegressor</code> (<code>l2_regularization</code> = λ) use pannunga. Real xgboost-a unga laptop-la <code>pip install xgboost</code> panni run pannunga.' },
  { code: /\br\s*=\s*F\s*-\s*(y|marks)\b/, en: 'The residual is <b>y − F</b> (actual − predicted), the <b>negative</b> gradient. With <code>r = F - y</code> and <code>F = F + eta * h</code> every round moves the predictions the wrong way.', tg: 'Residual = <b>y − F</b> (actual − predicted), <b>negative</b> gradient. <code>r = F - y</code>, <code>F = F + eta * h</code>-oda ovvoru round-um predictions-a thappaana pakkam nagathum.' },
  { code: /return\s+G\s*\/\s*\(\s*H\s*\+\s*lam\s*\)/, en: '<code>G / (H + lam)</code> is neither formula. The leaf weight needs a minus sign: <code>-G / (H + lam)</code>. The similarity needs G squared: <code>G**2 / (H + lam)</code>.', tg: '<code>G / (H + lam)</code> rendu formula-vum illa. Leaf weight-ku minus sign venum: <code>-G / (H + lam)</code>. Similarity-ku G square venum: <code>G**2 / (H + lam)</code>.' },
  { code: /(gain\s*=|return)\s*\(?\s*(sim|similarity)\s*\(\s*GL/, en: 'The gain has a <b>½</b> in front: <code>0.5 * (sim_L + sim_R - sim_parent) - gamma</code>. Without it the gain is twice too big and is compared wrongly with γ.', tg: 'Gain-ku munnaadi <b>½</b> irukku: <code>0.5 * (sim_L + sim_R - sim_parent) - gamma</code>. Adhu illaama gain rendu madangu periyadhaa irukkum, γ-oda thappaa compare aagum.' },
  { code: /def logloss_leaf[\s\S]*h\s*=\s*np\.ones/, en: 'For log loss the hessian is <b>h = p(1 − p)</b>, not 1 (1 is the hessian of squared loss). Confident rows (p near 0 or 1) must count less.', tg: 'Log loss-ku hessian <b>h = p(1 − p)</b>, 1 illa (1 = squared loss hessian). Confident rows (p 0 illa 1 pakkam) kammiyaa count aaganum.' },
  { code: /\bF\s*=\s*np\.zeros/, en: 'Start the boosting from the <b>mean</b> of y (<code>np.full(len(y), y.mean())</code>), the best constant for squared loss. Starting from 0 wastes the first trees on learning the average.', tg: 'Boosting-a y-oda <b>mean</b>-la start pannunga (<code>np.full(len(y), y.mean())</code>), squared loss-ku best constant. 0-la start panna modhal trees average-a kathukka waste aagum.' },
  { code: /\bF\s*(\+=|=\s*F\s*\+)\s*(h\b|np\.where)/, en: 'Multiply the new tree by the learning rate: <code>F = F + eta * h</code>. Adding the full tree (η = 1) overfits quickly and does not match the expected numbers.', tg: 'Pudhu tree-a learning rate-aal multiply pannunga: <code>F = F + eta * h</code>. Muzhu tree add panna (η = 1) seekiram overfit aagum, expected numbers match aagaadhu.' },
  { code: /reshape\s*\(\s*1\s*,\s*-1\s*\)/, en: 'scikit-learn wants one row per sample: <code>x.reshape(-1, 1)</code> (n rows, 1 column), not <code>reshape(1, -1)</code>.', tg: 'scikit-learn-ku sample-ku oru row venum: <code>x.reshape(-1, 1)</code> (n rows, 1 column), <code>reshape(1, -1)</code> illa.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define boosting. How does it differ from bagging?', co: 'CO3', k: 'K1',
      a: '<b>Boosting</b> builds weak learners <b>sequentially</b>; each new learner concentrates on the errors of the ensemble so far (re-weighted rows in AdaBoost, residuals in gradient boosting), and the final model is a weighted sum. <b>Bagging</b> builds learners <b>independently and in parallel</b> on bootstrap samples and averages them. Boosting mainly reduces bias; bagging mainly reduces variance.',
      tg: { q: 'Boosting define panni bagging-la irundhu eppadi vera nu sollunga.', a: 'Boosting: onnu pinnaadi onnu, munnaadi errors-a fix pannum, weighted sum; bias korayum. Bagging: bootstrap samples-la parallel-aa, average; variance korayum.' } },
    { q: 'What is a residual in gradient boosting? Find the residuals of y = 40, 50, 60 when F₀ is the mean.', co: 'CO3', k: 'K2',
      a: 'A residual is actual minus predicted, r = y − F(x); the next tree is trained on it. F₀ = (40 + 50 + 60)/3 = 50, so the residuals are <b>−10, 0, 10</b>.',
      tg: { q: 'Gradient boosting-la residual na enna? F₀ = mean-na y = 40, 50, 60-oda residuals kandupidinga.', a: 'r = y − F. Mean 50, residuals −10, 0, 10.' } },
    { q: 'Show that the residual is the negative gradient of the squared loss.', co: 'CO3', k: 'K2',
      a: `${tex(R`L = \tfrac12 (y - F)^2 \Rightarrow \frac{\partial L}{\partial F} = -(y - F) = F - y \Rightarrow -\frac{\partial L}{\partial F} = y - F = r`)} So fitting a tree to the residuals is a gradient-descent step in function space.`,
      tg: { q: 'Residual = squared loss-oda negative gradient nu kaattunga.', a: 'Chain rule: ∂L/∂F = F − y; minus podu: y − F = residual. Oru line derivation ezhudhunga.' } },
    { q: 'What is the learning rate (shrinkage) in gradient boosting? What is its effect?', co: 'CO3', k: 'K1',
      a: 'A constant 0 &lt; η ≤ 1 that multiplies every new tree: F<sub>m</sub> = F<sub>m−1</sub> + η h<sub>m</sub>. A small η makes each step small, so more trees are needed, but the model usually generalises better; a large η fits fast and overfits sooner.',
      tg: { q: 'Learning rate (shrinkage) na enna? Adhoda effect?', a: 'Ovvoru pudhu tree-ayum multiply pannura η. Chinna η: adhiga trees, better generalise; periya η: vegam, seekiram overfit.' } },
    { q: 'Write the update rule of gradient boosting and explain the symbols.', co: 'CO3', k: 'K1',
      a: `${tex(R`F_m(x) = F_{m-1}(x) + \eta\, h_m(x)`)} F<sub>m</sub> is the model after m rounds, h<sub>m</sub> is the tree fitted to the residuals (negative gradients) of F<sub>m−1</sub>, η is the learning rate. F<sub>0</sub> is a constant (the mean for squared loss).`,
      tg: { q: 'Gradient boosting update rule ezhudhi symbols explain pannunga.', a: 'F_m = F_{m−1} + η h_m; h_m residuals-la fit aana tree; η learning rate; F_0 = mean.' } },
    { q: 'Why is the initial prediction F₀ the mean of y for squared loss?', co: 'CO3', k: 'K2',
      a: `F₀ is the constant c that minimises ${tex(R`\sum_i \tfrac12 (y_i - c)^2`, false)}. Setting the derivative ${tex(R`-\sum_i (y_i - c)`, false)} to 0 gives ${tex(R`c = \tfrac1n \sum_i y_i = \bar y`, false)}.`,
      tg: { q: 'Squared loss-ku F₀ yen y-oda mean?', a: 'Σ½(y − c)²-a minimise pannura constant c; derivative 0 aakkunaa c = mean.' } },
    { q: 'State the regularised objective of XGBoost.', co: 'CO3', k: 'K1',
      a: `${tex(R`\text{Obj} = \sum_{i} l(y_i, \hat y_i) + \sum_k \Omega(f_k),\quad \Omega(f) = \gamma T + \tfrac12 \lambda \sum_{j=1}^{T} w_j^2`)} l is a differentiable loss, T the number of leaves of tree f, w<sub>j</sub> its leaf weights.`,
      tg: { q: 'XGBoost regularised objective sollunga.', a: 'Loss sum + ovvoru tree-kkum Ω = γT + ½λΣw². T, w artham ezhudhunga.' } },
    { q: 'What do γ and λ control in XGBoost?', co: 'CO3', k: 'K2',
      a: '<b>γ</b> (min_split_loss) is the cost of each leaf: a split is kept only if its gain exceeds γ, so larger γ gives fewer splits. <b>λ</b> (reg_lambda) is an L2 penalty on leaf weights: w* = −G/(H + λ), so larger λ shrinks leaf values (most for leaves with few rows) and lowers gains.',
      tg: { q: 'XGBoost-la γ, λ enna control pannum?', a: 'γ: split-ku venum minimum gain, kammi splits. λ: leaf weights mela L2 penalty, w = −G/(H + λ), shrink.' } },
    { q: 'Write the gradient g and hessian h for squared loss and for log loss.', co: 'CO3', k: 'K1',
      a: 'Squared loss ½(y − ŷ)²: <b>g = ŷ − y, h = 1</b>. Log loss with p = σ(ŷ): <b>g = p − y, h = p(1 − p)</b>.',
      tg: { q: 'Squared loss, log loss-ku g, h ezhudhunga.', a: 'Squared: g = ŷ − y, h = 1. Log loss: g = p − y, h = p(1 − p).' } },
    { q: 'Write the optimal leaf weight of XGBoost and compute it for G = −30, H = 5, λ = 1.', co: 'CO3', k: 'K3',
      a: `${tex(R`w^* = -\frac{G}{H + \lambda} = -\frac{-30}{5 + 1} = 5`)} <span class="mk">1 mark formula, 1 mark value</span>`,
      tg: { q: 'XGBoost optimal leaf weight ezhudhi G = −30, H = 5, λ = 1-ku compute pannunga.', a: 'w* = −G/(H + λ) = 30/6 = 5.' } },
    { q: 'Define the similarity score of a leaf.', co: 'CO3', k: 'K1',
      a: `${tex(R`\text{Sim} = \frac{G^2}{H + \lambda}`)} where G and H are the sums of gradients and hessians of the rows in the leaf. The best objective of a leaf is −½ Sim + γ, so a higher similarity means a better leaf. For squared loss: (sum of residuals)² / (number of rows + λ).`,
      tg: { q: 'Leaf-oda similarity score define pannunga.', a: 'Sim = G²/(H + λ); leaf objective −½ Sim + γ, periya Sim = nalla leaf.' } },
    { q: 'Write the gain formula of an XGBoost split.', co: 'CO3', k: 'K1',
      a: `${tex(R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\Big] - \gamma`)}`,
      tg: { q: 'XGBoost split gain formula ezhudhunga.', a: '½(Sim_L + Sim_R − Sim_parent) − γ, full formula-vaa ezhudhunga.' } },
    { q: 'When does XGBoost prune a split?', co: 'CO3', k: 'K2',
      a: 'The tree is first grown to max_depth; then, bottom-up, any split whose gain is less than γ (i.e. Gain − γ &lt; 0) is removed and its children merged into one leaf. Example: a split with gain 48.33 is pruned when γ = 50.',
      tg: { q: 'XGBoost eppo oru split-a prune pannum?', a: 'max_depth varaikkum valarthu, bottom-up-aa gain < γ irukura splits remove. 48.33 < 50 example.' } },
    { q: 'Why does XGBoost use a second-order Taylor expansion of the loss?', co: 'CO3', k: 'K2',
      a: 'It turns any differentiable loss into a simple quadratic Σ[g<sub>i</sub>f + ½h<sub>i</sub>f²], so the best leaf weight (−G/(H + λ)) and the split gain have closed forms that depend only on g and h. Using the curvature h gives a Newton step, which converges faster than using the gradient alone.',
      tg: { q: 'XGBoost yen second-order Taylor expansion use pannudhu?', a: 'Endha loss-ayum quadratic aakkum → closed-form w*, gain (g, h mattum). h = curvature → Newton step, fast.' } },
    { q: 'What is sparsity-aware split finding?', co: 'CO3', k: 'K1',
      a: 'XGBoost handles missing (or zero) values by learning a <b>default direction</b> in every node: it computes the gain with all missing rows sent left and with all sent right, and keeps the better side. Only the non-missing entries are scanned, so it is fast on sparse data.',
      tg: { q: 'Sparsity-aware split finding na enna?', a: 'Missing values-ku ovvoru node-layum default direction: left, right rendaiyum try panni better gain. Non-missing mattum scan.' } },
    { q: 'What is the weighted quantile sketch in XGBoost?', co: 'CO3', k: 'K1',
      a: 'An approximate split-finding method: instead of trying every value of a feature, XGBoost proposes candidate thresholds at quantiles of the feature where each row is <b>weighted by its hessian h</b>, giving about 1/ε candidates. It works for large and weighted data with a guaranteed error bound.',
      tg: { q: 'XGBoost-la weighted quantile sketch na enna?', a: 'Ovvoru value-kkum badhila h-weighted quantiles-la candidate thresholds (~1/ε). Approximate, periya data-ku.' } },
    { q: 'List any four hyperparameters of XGBoost and their effect.', co: 'CO3', k: 'K1',
      a: '<b>n_estimators</b>: number of trees (more → lower training error, risk of overfitting). <b>learning_rate</b> η: step size (smaller → needs more trees, generalises better). <b>max_depth</b>: tree depth (deeper → more variance). <b>reg_lambda</b> λ / <b>gamma</b> γ: regularisation (larger → simpler model). Also subsample, colsample_bytree, min_child_weight.',
      tg: { q: 'XGBoost-oda naalu hyperparameters, avanga effect ezhudhunga.', a: 'n_estimators, learning_rate, max_depth, reg_lambda / gamma — ovvonnukkum oru line effect.' } },
    { q: 'Compare AdaBoost and gradient boosting (any two points).', co: 'CO3', k: 'K2',
      a: '(1) AdaBoost re-weights the training rows after each learner; gradient boosting fits the next learner to the residuals (negative gradients). (2) AdaBoost minimises the exponential loss and gives each learner a weight α = ½ln((1 − ε)/ε); gradient boosting works with any differentiable loss and uses a common learning rate η.',
      tg: { q: 'AdaBoost, gradient boosting compare pannunga (rendu points).', a: 'Row re-weighting vs residual fitting; exponential loss + α vs endha loss-um + η.' } },
    { q: 'What is early stopping in boosting?', co: 'CO3', k: 'K1',
      a: 'Training is monitored on a validation set and stopped when the validation error has not improved for a given number of rounds (e.g. early_stopping_rounds = 30); the model with the best validation score is kept. It chooses the number of trees automatically and prevents overfitting.',
      tg: { q: 'Boosting-la early stopping na enna?', a: 'Validation error k rounds improve aagalana training nirutthu, best model vechukko; trees ennikkai thaane choose aagum.' } },
    { q: 'Mention two system-level optimisations of XGBoost.', co: 'CO3', k: 'K1',
      a: '(1) <b>Column blocks</b>: data is sorted once and stored in compressed column blocks, reused in every iteration and scanned in parallel across features. (2) <b>Cache-aware access</b>: gradient statistics are prefetched into a buffer to avoid cache misses. (Also out-of-core computation with block compression and sharding.)',
      tg: { q: 'XGBoost-oda rendu system-level optimisations sollunga.', a: 'Column blocks (oru thadava sort, parallel scan), cache-aware prefetch; out-of-core-um sollalaam.' } },
  ],
  partB: [
    { q: 'Explain the gradient boosting algorithm for regression. Show why the trees are fitted to the residuals, and explain the role of the learning rate and the number of trees.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Additive model F<sub>M</sub> = F<sub>0</sub> + η Σ h<sub>m</sub> built sequentially; each weak tree corrects the current errors.</li>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> F<sub>0</sub> = ȳ; for m = 1 … M: r<sub>i</sub> = y<sub>i</sub> − F<sub>m−1</sub>(x<sub>i</sub>); fit a regression tree h<sub>m</sub> to (x<sub>i</sub>, r<sub>i</sub>); F<sub>m</sub> = F<sub>m−1</sub> + η h<sub>m</sub>. Output F<sub>M</sub>.</li>
        <li><b>Why residuals</b> <span class="mk">3 marks</span> ${tex(R`L = \tfrac12(y - F)^2,\ \partial L / \partial F = F - y,\ -\partial L/\partial F = y - F = r`)}: the tree approximates the negative gradient, i.e. gradient descent in function space; for other losses the pseudo-residual −∂L/∂F is used (e.g. sign(y − F), y − p).</li>
        <li><b>Learning rate</b> <span class="mk">2 marks</span> 0 &lt; η ≤ 1 shrinks each tree; small η → smoother path, better test error, more trees. Example: training SSE after 1 round 300 (η = 1), 600 (η = 0.5), 1272 (η = 0.1).</li>
        <li><b>Number of trees</b> <span class="mk">2 marks</span> Training error always falls with M, test error falls then rises (overfitting); choose M with a validation set / early stopping; η × M roughly constant.</li></ol>`,
      tg: { q: 'Regression-ku gradient boosting algorithm explain pannunga; trees yen residuals-la fit aagudhu, learning rate, trees ennikkai role.', a: 'Plan: additive idea → 4-line algorithm → ∂L/∂F derivation → η table → M vs test error, early stopping.' } },
    { q: 'For the data hours x = 1, 2, 3, 4, 5, 6 and marks y = 40, 45, 55, 60, 75, 85, perform three rounds of gradient boosting with regression stumps and learning rate 0.5. Show the residuals, the SSE of every candidate split and the predictions after each round.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Start</b> <span class="mk">1 mark</span> F<sub>0</sub> = 360/6 = 60; SSE = 1500.</li>
        <li><b>Round 1</b> <span class="mk">4 marks</span> r = −20, −15, −5, 0, 15, 25. Split SSEs: 1.5 → 1020, 2.5 → 581.25, 3.5 → 433.33, <b>4.5 → 300</b>, 5.5 → 750. Leaves −10 / 20. F<sub>1</sub> = 55, 55, 55, 55, 70, 70; SSE 600.</li>
        <li><b>Round 2</b> <span class="mk">4 marks</span> r = −15, −10, 0, 5, 5, 15. SSEs: 330, <b>131.25</b>, 183.33, 300, 330 → split 2.5, leaves −12.5 / 6.25. F<sub>2</sub> = 48.75, 48.75, 58.125, 58.125, 73.125, 73.125; SSE 248.44.</li>
        <li><b>Round 3</b> <span class="mk">3 marks</span> r = −8.75, −3.75, −3.125, 1.875, 1.875, 11.875. SSEs: 156.56, 131.25, 85.68, 106.64, <b>79.22</b> → split 5.5, leaves −2.375 / 11.875. F<sub>3</sub> = 47.5625, 47.5625, 56.9375, 56.9375, 71.9375, 79.0625; SSE 121.52.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> SSE 1500 → 600 → 248.44 → 121.52; each round picks the split where the largest errors remain.</li></ol>`,
      tg: { q: 'Hours 1–6, marks 40–85 data-la η = 0.5, stumps-oda moonu rounds gradient boosting pannunga.', a: 'Plan: mean 60 → ovvoru round-um residuals, 5 split SSEs, best split, leaf means, F update → SSE 1500 → 600 → 248.44 → 121.52.' } },
    { q: 'Starting from the regularised objective of XGBoost, use the second-order Taylor expansion to derive the optimal leaf weight and the optimal objective value (similarity score) of a tree with fixed structure.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Objective at round t</b> <span class="mk">2 marks</span> ${tex(R`\text{Obj}^{(t)} = \sum_i l(y_i, \hat y_i^{(t-1)} + f_t(x_i)) + \gamma T + \tfrac12 \lambda \sum_j w_j^2`)}</li>
        <li><b>Taylor expansion</b> <span class="mk">3 marks</span> ${tex(R`l(y, \hat y + f) \approx l(y, \hat y) + g f + \tfrac12 h f^2,\ g = \partial_{\hat y} l,\ h = \partial^2_{\hat y} l`)}; drop constants.</li>
        <li><b>Group by leaf</b> <span class="mk">3 marks</span> f<sub>t</sub>(x<sub>i</sub>) = w<sub>q(x<sub>i</sub>)</sub>, I<sub>j</sub> = rows in leaf j, G<sub>j</sub> = Σg, H<sub>j</sub> = Σh: ${tex(R`\text{Obj} = \sum_j [G_j w_j + \tfrac12 (H_j + \lambda) w_j^2] + \gamma T`)}</li>
        <li><b>Minimise</b> <span class="mk">3 marks</span> ${tex(R`G_j + (H_j + \lambda) w_j = 0 \Rightarrow w_j^* = -\frac{G_j}{H_j + \lambda},\quad \text{Obj}^* = -\tfrac12 \sum_j \frac{G_j^2}{H_j + \lambda} + \gamma T`)}</li>
        <li><b>Example</b> <span class="mk">2 marks</span> Leaf S1–S4 of the marks data at ŷ = 60: G = 40, H = 4, λ = 1 → w* = −8, Sim = 1600/5 = 320 (λ = 0 would give −10, the mean residual).</li></ol>`,
      tg: { q: 'XGBoost regularised objective-la irundhu Taylor expansion vechu optimal leaf weight, optimal objective (similarity) derive pannunga.', a: 'Plan: Obj(t) → Taylor (g, h) → leaf-padi group (G, H) → derivative 0 → w*, Obj* → oru number example.' } },
    { q: 'Derive the split-gain formula of XGBoost. Explain how λ and γ control the growth of the tree, and illustrate pruning with the second level of the marks example (left child G = 40, H = 4; right child G = −40, H = 2; λ = 1).', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">4 marks</span> Before: −½(G<sub>L</sub>+G<sub>R</sub>)²/(H<sub>L</sub>+H<sub>R</sub>+λ) + γ; after: −½G<sub>L</sub>²/(H<sub>L</sub>+λ) − ½G<sub>R</sub>²/(H<sub>R</sub>+λ) + 2γ. Gain = before − after = ½[Sim<sub>L</sub> + Sim<sub>R</sub> − Sim<sub>parent</sub>] − γ.</li>
        <li><b>Role of λ</b> <span class="mk">2 marks</span> Shrinks similarities of small leaves (rows few → H small) and leaf weights; can make a gain negative even with γ = 0.</li>
        <li><b>Role of γ</b> <span class="mk">2 marks</span> Minimum gain per split; bottom-up pruning removes splits with gain &lt; γ.</li>
        <li><b>Left child</b> <span class="mk">3 marks</span> splits 1.5: ½(200 + 100 − 320) = −10; 2.5: ½(408.33 + 8.33 − 320) = 48.33; 3.5: ½(400 + 0 − 320) = 40 → best 2.5 (48.33): kept for γ = 0, pruned for γ = 50.</li>
        <li><b>Right child</b> <span class="mk">2 marks</span> split 5.5: ½(112.5 + 312.5 − 533.33) = −54.17 &lt; 0 → no split even for γ = 0 (effect of λ).</li></ol>`,
      tg: { q: 'XGBoost split-gain formula derive panni λ, γ tree growth-a epdi control pannum nu marks example second level-oda explain pannunga.', a: 'Plan: before / after objective → gain → λ, γ role → left child 3 gains (best 48.33, γ = 50-la prune) → right child −54.17.' } },
    { q: 'Using the marks data (x = 1 … 6, y = 40, 45, 55, 60, 75, 85), λ = 1 and γ = 0, find the best first split of an XGBoost regression tree starting from ŷ = mean. Compute G, H, similarity and gain for every split, the leaf weights and the new predictions with η = 0.5. Compare with plain gradient boosting.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>g, h</b> <span class="mk">2 marks</span> ŷ = 60; g = ŷ − y = 20, 15, 5, 0, −15, −25; h = 1. Root G = 0, H = 6, Sim = 0.</li>
        <li><b>Splits</b> <span class="mk">5 marks</span> 1.5: (20, 1 | −20, 5) → ½(200 + 66.67) = 133.33; 2.5: (35, 2 | −35, 4) → ½(408.33 + 245) = 326.67; 3.5: (40, 3 | −40, 3) → 400; <b>4.5: (40, 4 | −40, 2) → ½(320 + 533.33) = 426.67</b>; 5.5: (25, 5 | −25, 1) → ½(104.17 + 312.5) = 208.33.</li>
        <li><b>Leaf weights</b> <span class="mk">2 marks</span> w<sub>L</sub> = −40/5 = −8; w<sub>R</sub> = 40/3 = 13.33.</li>
        <li><b>Predictions</b> <span class="mk">2 marks</span> 60 + 0.5(−8) = 56 for S1–S4; 60 + 0.5(13.33) = 66.67 for S5–S6.</li>
        <li><b>Comparison</b> <span class="mk">2 marks</span> With λ = 0 the gains are 240, 459.38, 533.33, 600, 375 (half of the SSE drops) and the leaves −10 / 20, exactly plain gradient boosting; λ = 1 keeps the same split but shrinks the leaves (80% and 67%).</li></ol>`,
      tg: { q: 'Marks data, λ = 1, γ = 0: ovvoru split-kkum G, H, similarity, gain; best split, leaf weights, η = 0.5 predictions; plain GB-oda compare.', a: 'Plan: g, h → 5 rows table → best 4.5 (426.67) → w = −8, 13.33 → 56, 66.67 → λ = 0 table, shrink.' } },
    { q: 'Explain how XGBoost is used for binary classification. Derive the gradient and hessian of the log loss in terms of the log-odds, and perform one boosting round for the data hours = 1, 2, 3, 4, result = fail, fail, pass, pass (λ = 1, γ = 0, η = 0.3, split x ≤ 2.5), starting from p = 0.5.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> Trees add to the log-odds ŷ; p = σ(ŷ) = 1/(1 + e<sup>−ŷ</sup>); loss l = −[y ln p + (1 − y) ln(1 − p)]; start ŷ = 0 (p = 0.5).</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> dp/dŷ = p(1 − p); dl/dp = −y/p + (1 − y)/(1 − p); g = (dl/dp)(dp/dŷ) = p − y; h = dg/dŷ = p(1 − p).</li>
        <li><b>g, h</b> <span class="mk">2 marks</span> g = 0.5, 0.5, −0.5, −0.5; h = 0.25 each.</li>
        <li><b>Split x ≤ 2.5</b> <span class="mk">3 marks</span> G<sub>L</sub> = 1, H<sub>L</sub> = 0.5, Sim<sub>L</sub> = 1/1.5 = 0.667; G<sub>R</sub> = −1, Sim<sub>R</sub> = 0.667; root 0; Gain = ½(1.333) = 0.667. w<sub>L</sub> = −0.667, w<sub>R</sub> = 0.667.</li>
        <li><b>Update</b> <span class="mk">2 marks</span> ŷ = 0 ± 0.3 × 0.667 = ±0.2; p = σ(0.2) = 0.5498 for the passers, 0.4502 for the failures.</li></ol>`,
      tg: { q: 'Binary classification-ku XGBoost: log loss g, h derive panni 4 students-la oru round pannunga.', a: 'Plan: log-odds, sigmoid → g = p − y, h = p(1 − p) derivation → g, h values → split gain 0.667, w ∓0.667 → p = 0.5498 / 0.4502.' } },
    { q: 'Describe the system design features that make XGBoost scalable: exact and approximate split finding, weighted quantile sketch, sparsity-aware split finding, column blocks, cache-aware access and out-of-core computation. Also explain shrinkage and column subsampling.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Exact greedy vs approximate</b> <span class="mk">2 marks</span> Exact: try every sorted value of every feature; approximate: propose candidate thresholds from quantiles, aggregate G, H per bucket.</li>
        <li><b>Weighted quantile sketch</b> <span class="mk">2 marks</span> Quantiles weighted by h (the Taylor objective is a weighted squared loss with weights h), ~1/ε candidates with error guarantees.</li>
        <li><b>Sparsity-aware</b> <span class="mk">2 marks</span> Default direction per node learned from data; only non-missing entries visited; large speed-up on sparse data.</li>
        <li><b>Column block</b> <span class="mk">2 marks</span> Data stored in CSC blocks sorted once; reused each iteration; parallel over features; enables linear-time split search.</li>
        <li><b>Cache-aware, out-of-core</b> <span class="mk">3 marks</span> Prefetch gradient statistics into thread buffers; choose block size to fit cache; blocks compressed and sharded across disks for data larger than memory.</li>
        <li><b>Shrinkage, column subsampling</b> <span class="mk">2 marks</span> η reduces the influence of each tree; random subsets of features per tree/level reduce overfitting and speed up training.</li></ol>`,
      tg: { q: 'XGBoost-a scalable aakkura system features explain pannunga; shrinkage, column subsampling-um.', a: 'Plan: exact vs approximate → h-weighted quantile sketch → default direction → column blocks → cache prefetch + out-of-core → η, colsample.' } },
    { q: 'Discuss the main hyperparameters of XGBoost (n_estimators, learning_rate, max_depth, reg_lambda, gamma, subsample, colsample_bytree, min_child_weight) and their effect on bias and variance. How would you tune them in practice? Illustrate with the effect of the learning rate on training and test error.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Steps</b> <span class="mk">3 marks</span> n_estimators ↑ → bias ↓, variance ↑; learning_rate ↓ → needs more trees, lower variance; η × M ≈ constant.</li>
        <li><b>Tree complexity</b> <span class="mk">3 marks</span> max_depth ↑ → more interactions, variance ↑; reg_lambda ↑ → leaf weights shrink; gamma ↑ → fewer splits; min_child_weight ↑ → no tiny leaves.</li>
        <li><b>Randomness</b> <span class="mk">2 marks</span> subsample, colsample_bytree &lt; 1 → decorrelated trees, variance ↓, faster.</li>
        <li><b>Learning-rate example</b> <span class="mk">3 marks</span> 200 stumps on noisy data: η = 0.01 underfits (test MSE still falling), η = 0.05 best and stable, η = 1 reaches its minimum after a few trees and then the test error climbs while training error → 0.</li>
        <li><b>Tuning recipe</b> <span class="mk">2 marks</span> Fix η = 0.05–0.1 and use early stopping on a validation set; tune max_depth / min_child_weight, then subsample / colsample, then λ, γ with cross-validation; finally lower η and raise n_estimators.</li></ol>`,
      tg: { q: 'XGBoost main hyperparameters, bias / variance effect, practice-la tune panra murai; learning rate effect-oda.', a: 'Plan: steps (M, η) → tree complexity (depth, λ, γ, min_child_weight) → randomness → η example → tuning recipe + early stopping.' } },
    { q: 'Compare AdaBoost, gradient boosting and XGBoost with respect to loss function, what each new learner fits, weighting of learners, regularisation, handling of missing values and speed. Also explain why boosting differs from bagging and Random Forest.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Loss</b> <span class="mk">2 marks</span> AdaBoost: exponential; GB: any differentiable loss (first order); XGBoost: any twice-differentiable loss (second order).</li>
        <li><b>What is fitted</b> <span class="mk">2 marks</span> AdaBoost: re-weighted rows; GB: residuals / negative gradients; XGBoost: Newton step using g and h, leaf weights −G/(H + λ).</li>
        <li><b>Learner weight</b> <span class="mk">2 marks</span> AdaBoost α = ½ln((1 − ε)/ε); GB and XGBoost: shrinkage η times leaf values.</li>
        <li><b>Regularisation</b> <span class="mk">2 marks</span> AdaBoost: none built in; GB: shrinkage, subsampling, depth; XGBoost: γT + ½λΣw², plus shrinkage, row and column subsampling.</li>
        <li><b>Missing values, speed</b> <span class="mk">2 marks</span> XGBoost: sparsity-aware default directions, parallel column blocks, cache-aware, out-of-core; the others need imputation and are slower.</li>
        <li><b>Boosting vs bagging / RF</b> <span class="mk">3 marks</span> Boosting: sequential, dependent learners, reduces bias, sensitive to noise and η; bagging / RF: independent learners on bootstrap samples (RF also random features), averaged, reduces variance, easy to parallelise.</li></ol>`,
      tg: { q: 'AdaBoost, gradient boosting, XGBoost compare pannunga; boosting, bagging / Random Forest-la irundhu epdi vera.', a: 'Plan: table format: loss, fit, weight, regularisation, missing / speed → boosting vs bagging (sequential vs parallel, bias vs variance).' } },
    { q: 'Write a Python program (numpy only) that implements gradient boosting with regression stumps and the XGBoost split finder (similarity, gain, leaf weights). Explain each function, show the output for the marks data, and state which scikit-learn classes can stand in for xgboost and how the real xgboost library is called.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>best_stump</b> <span class="mk">2 marks</span> For each midpoint t: left = r[x &lt;= t], right = r[x &gt; t]; SSE of both sides; keep (sse, t, left.mean(), right.mean()) with the smallest SSE.</li>
        <li><b>gradient_boost</b> <span class="mk">3 marks</span> <code>F = np.full(n, y.mean())</code>; loop: <code>r = y - F</code>; stump; <code>F = F + eta * np.where(x &lt;= t, wl, wr)</code>. Output for 3 rounds, η = 0.5: 47.5625, 47.5625, 56.9375, 56.9375, 71.9375, 79.0625 (SSE 121.52).</li>
        <li><b>similarity / best_split</b> <span class="mk">4 marks</span> <code>G**2 / (H + lam)</code>; for each t: GL, HL = g[L].sum(), h[L].sum(); GR = G − GL; gain = 0.5 * (sim L + sim R − sim parent) − gamma; keep the best with weights −GL/(HL + lam), −GR/(HR + lam). Output: (426.67, 4.5, −8, 13.33).</li>
        <li><b>Stand-ins</b> <span class="mk">2 marks</span> <code>GradientBoostingRegressor(max_depth=1, learning_rate=0.5)</code> reproduces the GB numbers; <code>HistGradientBoostingRegressor(l2_regularization=1)</code> gives the XGBoost leaf values 56 / 66.67.</li>
        <li><b>Real xgboost</b> <span class="mk">2 marks</span> <code>xgb.XGBRegressor(n_estimators, learning_rate, max_depth, reg_lambda, gamma, subsample, colsample_bytree)</code>, <code>.fit(X, y, eval_set=[(X_val, y_val)])</code> with early stopping, <code>.predict(X_new)</code>.</li></ol>`,
      tg: { q: 'numpy mattum vechu gradient boosting + XGBoost split finder Python program ezhudhi explain pannunga; scikit-learn stand-ins, real xgboost call.', a: 'Plan: best_stump → gradient_boost (output) → similarity + best_split (output 426.67, 4.5) → GBR / HistGBR → XGBRegressor code.' } },
  ],
};

/* ---------- Animations ---------- */
const arr = (a, d = 3) => '[' + a.map(v => nf(v, d)).join(', ') + ']';
/* a parabola picture for the leaf objective G w + ½ (H + λ) w² */
const svgParab = (curves, marks) => {
  const W = 420, Hh = 230, L = 46, Rr = 12, Tt = 14, B = 30, x0 = -14, x1 = 2, y0 = -220, y1 = 40;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - Rr), Y = v => Tt + (y1 - v) / (y1 - y0) * (Hh - Tt - B);
  let s = `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:440px;background:#fff;border:1px solid #e4e7ec;border-radius:8px">`;
  for (let v = -200; v <= 40; v += 40) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - Rr}" y2="${Y(v)}" stroke="#eef0f3"/><text x="${L - 5}" y="${Y(v) + 4}" font-size="10" text-anchor="end" fill="#667085">${v}</text>`;
  for (let v = -14; v <= 2; v += 2) s += `<text x="${X(v)}" y="${Hh - B + 14}" font-size="10" text-anchor="middle" fill="#667085">${v}</text>`;
  s += `<line x1="${L}" y1="${Y(0)}" x2="${W - Rr}" y2="${Y(0)}" stroke="#98a2b3"/><line x1="${X(0)}" y1="${Tt}" x2="${X(0)}" y2="${Hh - B}" stroke="#98a2b3"/><text x="${(L + W) / 2}" y="${Hh - 3}" font-size="10" text-anchor="middle" fill="#344054">leaf weight w</text>`;
  curves.forEach(c => { let d = ''; for (let i = 0; i <= 80; i++){ const w = x0 + (x1 - x0) * i / 80, v = c.G * w + 0.5 * (c.H + c.lam) * w * w; if (v > y1 + 40) continue; d += (d ? 'L' : 'M') + X(w).toFixed(1) + ' ' + Y(Math.min(v, y1 + 10)).toFixed(1); } s += `<path d="${d}" fill="none" stroke="${c.color}" stroke-width="${c.w || 2.5}" ${c.dash ? 'stroke-dasharray="5 4"' : ''}/>`; });
  (marks || []).forEach(m => { s += `<circle cx="${X(m.w)}" cy="${Y(m.v)}" r="5" fill="${m.color}" stroke="#fff" stroke-width="1.5"/><text x="${X(m.w) + 7}" y="${Y(m.v) + 14}" font-size="10" fill="${m.color}">${m.label}</text>`; });
  return s + '</svg>';
};
/* a small table of the 6 rows with the current threshold */
const rowsPic = (t, extra) => `<table class="t mini"><tr><th>row</th>${HX.map((_, i) => `<th>S${i + 1}</th>`).join('')}</tr><tr><td>x</td>${HX.map(v => `<td>${v}</td>`).join('')}</tr><tr><td>g</td>${G0.map((v, i) => `<td style="${t !== undefined ? (HX[i] <= t ? 'background:#e6f4f1' : 'background:#fff7e6') : ''}">${v}</td>`).join('')}</tr><tr><td>h</td>${H0.map(() => '<td>1</td>').join('')}</tr></table>${t !== undefined ? `<p class="stepinfo">${L2s(`green = left (x ≤ ${t}), amber = right`, `green = left (x ≤ ${t}), amber = right`)}</p>` : ''}${extra || ''}`;
const gainBars = upto => `<div style="margin-top:6px">${XS.rows.slice(0, upto).map(o => `<div style="display:flex;align-items:center;gap:6px;font-size:.8em"><span style="width:58px">x ≤ ${o.t}</span><span style="display:inline-block;height:12px;width:${Math.round(o.gain / 2.2)}px;background:${o === XS.best && upto === XS.rows.length ? '#0f766e' : '#2e44b8'};border-radius:3px"></span><b>${f2(o.gain)}</b></div>`).join('')}</div>`;

const ANIMS = {
  /* NEW WORD: gradient boosting, round by round */
  rounds(el){
    const [g0, g1, g2, g3] = GB;
    const lines = [
      L2s('F₀ = mean of y = 360 / 6 = 60', 'F₀ = y-oda mean = 360 / 6 = 60'),
      L2s('Round 1: r = y − F₀ = ', 'Round 1: r = y − F₀ = ') + arr(g1.r),
      L2s('stump on r: x ≤ 4.5 → −10, else 20 (SSE 300, the smallest)', 'r-ku stump: x ≤ 4.5 → −10, illana 20 (SSE 300, chinnadhu)'),
      L2s('F₁ = F₀ + 0.5 h₁ = 55 (S1–S4), 70 (S5–S6); SSE 1500 → 600', 'F₁ = F₀ + 0.5 h₁ = 55 (S1–S4), 70 (S5–S6); SSE 1500 → 600'),
      L2s('Round 2: r = ', 'Round 2: r = ') + arr(g2.r) + L2s('; stump x ≤ 2.5 → −12.5 / 6.25', '; stump x ≤ 2.5 → −12.5 / 6.25'),
      L2s('F₂ = ', 'F₂ = ') + arr(g2.F) + '; SSE 248.44',
      L2s('Round 3: r = ', 'Round 3: r = ') + arr(g3.r) + L2s('; stump x ≤ 5.5 → −2.375 / 11.875', '; stump x ≤ 5.5 → −2.375 / 11.875'),
      L2s('F₃ = ', 'F₃ = ') + arr(g3.F, 4) + '; SSE 121.52'];
    const frames = [
      { pic: svgFit(null), on: 0, upto: 1, vars: [lv('x, y', L2s('hours and marks of 6 students', '6 students-oda hours, marks'), '1…6 · 40…85', L2s('the data', 'data')), lv('F₀', L2s('first prediction for everyone', 'ellarukkum first prediction'), '60', '(40+45+55+60+75+85) / 6', true)],
        cap: ['Six students. Before any tree, the best constant guess for squared loss is the mean: 60 for everybody.', 'Aaru students. Endha tree-um illaama, squared loss-ku best constant guess mean: ellarukkum 60.'] },
      { pic: svgFit(g0.F), on: 1, upto: 2, vars: [lv('F₀', L2s('current prediction', 'current prediction'), '60', 'mean'), lv('r', L2s('residuals: what is still wrong', 'residuals: innum thappaa irukuradhu'), arr(g1.r), 'y − 60', true), lv('SSE₀', L2s('total squared mistake', 'mottha squared mistake'), '1500', '400+225+25+0+225+625')],
        cap: ['The red dashes are the residuals y − F₀. Students who studied little are below the line (negative), the others above (positive).', 'Red dashes = residuals y − F₀. Kammiyaa padichavanga line-ku keezha (negative), mathavanga mela (positive).'] },
      { pic: svgFit(g0.F, { split: 4.5 }), on: 2, upto: 3, vars: [lv('t', L2s('best threshold', 'best threshold'), '4.5', L2s('smallest SSE among 1.5 … 5.5', '1.5 … 5.5-la chinna SSE'), true), lv('h₁ left', L2s('mean residual of S1–S4', 'S1–S4-oda mean residual'), '−10', '(−20 − 15 − 5 + 0) / 4'), lv('h₁ right', L2s('mean residual of S5–S6', 'S5–S6-oda mean residual'), '20', '(15 + 25) / 2'), lv('SSE', L2s('of the stump on r', 'r-la stump-oda'), '300', '250 + 50')],
        cap: ['A stump is fitted to the residuals (not to y). The best split is x ≤ 4.5: its two leaves predict the mean residual of each side, −10 and 20.', 'Residuals-ku (y-ku illa) oru stump fit aagudhu. Best split x ≤ 4.5: adhoda rendu leaves ovvoru side-oda mean residual-a predict pannum, −10, 20.'] },
      { pic: svgFit(g1.F, { old: g0.F, split: 4.5 }), on: 3, upto: 4, vars: [lv('η', L2s('learning rate', 'learning rate'), '0.5', L2s('trust half of the tree', 'tree-la paadhi nambikkai')), lv('F₁', L2s('new predictions', 'pudhu predictions'), arr(g1.F), '60 + 0.5 × (−10 or 20)', true), lv('SSE₁', '', '600', '25+100+0+25+25+225', true)],
        cap: ['F₁ = F₀ + 0.5 · h₁. The grey dashes show the old prediction, the blue steps the new one. The red dashes are shorter: SSE falls from 1500 to 600.', 'F₁ = F₀ + 0.5 · h₁. Grey dashes pazhaya prediction, blue steps pudhusu. Red dashes chinnadhaachu: SSE 1500-la irundhu 600.'] },
      { pic: svgFit(g1.F, { split: 2.5 }), on: 4, upto: 5, vars: [lv('r', L2s('residuals of F₁', 'F₁-oda residuals'), arr(g2.r), 'y − F₁', true), lv('t', L2s('best threshold now', 'ippo best threshold'), '2.5', 'SSE 131.25'), lv('h₂', L2s('leaf values', 'leaf values'), '−12.5 / 6.25', '(−15 − 10)/2 · (0 + 5 + 5 + 15)/4')],
        cap: ['Round 2 looks at the new mistakes. Now S1 and S2 are the most over-predicted, so the best split moves to x ≤ 2.5.', 'Round 2 pudhu mistakes-a paakkum. Ippo S1, S2 romba over-predict aagirukku, so best split x ≤ 2.5-ku nagarudhu.'] },
      { pic: svgFit(g2.F, { old: g1.F, split: 2.5 }), on: 5, upto: 6, vars: [lv('F₂', L2s('predictions after 2 trees', '2 trees-ku appuram predictions'), arr(g2.F), 'F₁ + 0.5 h₂', true), lv('SSE₂', '', f2(g2.sse), '', true)],
        cap: ['F₂ = F₁ + 0.5 · h₂: S1, S2 go down by 6.25, everyone else up by 3.125. SSE 248.44.', 'F₂ = F₁ + 0.5 · h₂: S1, S2 6.25 keezha, mathavanga ellam 3.125 mela. SSE 248.44.'] },
      { pic: svgFit(g2.F, { split: 5.5 }), on: 6, upto: 7, vars: [lv('r', L2s('residuals of F₂', 'F₂-oda residuals'), arr(g3.r), 'y − F₂', true), lv('t', '', '5.5', 'SSE 79.22'), lv('h₃', '', '−2.375 / 11.875', L2s('S6 alone on the right', 'right-la S6 mattum'))],
        cap: ['Round 3: S6 is now the worst (11.875 too low), so the stump isolates S6 with the split x ≤ 5.5.', 'Round 3: ippo S6 dhaan mosam (11.875 kammi), so stump x ≤ 5.5 split-aal S6-a thaniyaa pirikkudhu.'] },
      { pic: svgFit(g3.F, { old: g2.F, split: 5.5 }), on: 7, upto: 8, vars: [lv('F₃', L2s('final predictions', 'final predictions'), arr(g3.F, 4), 'F₂ + 0.5 h₃', true), lv('SSE', L2s('after each round', 'ovvoru round-kkum appuram'), '1500 → 600 → 248.44 → 121.52', '', true), lv(L2s('model', 'model'), '', '60 + 0.5h₁ + 0.5h₂ + 0.5h₃', L2s('a sum of 3 stumps', '3 stumps-oda sum'))],
        cap: ['After 3 rounds the model is the mean plus half of three stumps. The red dashes keep shrinking; with more rounds they would vanish (and we would start fitting noise).', '3 rounds-ku appuram model = mean + moonu stumps-oda paadhi. Red dashes chinnadhaagite pogudhu; innum rounds-la maraiyum (appuram noise-a fit panna aarambippom).'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* DERIVATION: the leaf objective is a parabola; its bottom is w* */
  objective(el){
    const c0 = { G: 40, H: 4, lam: 0, color: '#98a2b3', dash: true }, c1 = { G: 40, H: 4, lam: 1, color: '#2e44b8' };
    const lines = [
      L2s('Left leaf S1–S4: g = 20, 15, 5, 0 → G = 40; h = 1 each → H = 4', 'Left leaf S1–S4: g = 20, 15, 5, 0 → G = 40; ovvonnum h = 1 → H = 4'),
      T(R`\text{Obj}(w) = G w + \tfrac12 (H + \lambda) w^2`),
      L2s('λ = 0: ', 'λ = 0: ') + T(R`\text{Obj} = 40w + 2w^2`) + L2s(', derivative 40 + 4w = 0 → w = −10', ', derivative 40 + 4w = 0 → w = −10'),
      L2s('λ = 1: ', 'λ = 1: ') + T(R`\text{Obj} = 40w + 2.5w^2`) + L2s(', derivative 40 + 5w = 0 → w* = −8', ', derivative 40 + 5w = 0 → w* = −8'),
      L2s('Bottom value: Obj* = −½ G²/(H + λ) = −½ × 320 = −160', 'Adi value: Obj* = −½ G²/(H + λ) = −½ × 320 = −160'),
      L2s('Similarity = G²/(H + λ) = 320 (bigger = deeper bottom = better leaf)', 'Similarity = G²/(H + λ) = 320 (periyadhu = aazhamaana adi = nalla leaf)')];
    const frames = [
      { pic: svgParab([]), on: 0, upto: 1, vars: [lv('G', L2s('sum of gradients in the leaf', 'leaf-la gradients sum'), '40', '20 + 15 + 5 + 0', true), lv('H', L2s('sum of hessians (rows)', 'hessians sum (rows)'), '4', '1 + 1 + 1 + 1')],
        cap: ['Take the left leaf of the root split: S1–S4. Their gradients add to G = 40 (they are over-predicted), their hessians to H = 4.', 'Root split-oda left leaf edunga: S1–S4. Avanga gradients sum G = 40 (over-predict aagirukku), hessians sum H = 4.'] },
      { pic: svgParab([c0]), on: 1, upto: 2, vars: [lv('Obj(w)', L2s('Taylor objective of this leaf', 'indha leaf-oda Taylor objective'), 'Gw + ½(H+λ)w²', L2s('one parabola per leaf', 'leaf-ku oru parabola'), true)],
        cap: ['Every row of the leaf gets the same value w, so the objective of the leaf is a parabola in w (grey: λ = 0).', 'Leaf-oda ovvoru row-kkum adhe value w, so leaf-oda objective w-la oru parabola (grey: λ = 0).'] },
      { pic: svgParab([c0], [{ w: -10, v: -200, color: '#667085', label: 'w = −10, Obj = −200' }]), on: 2, upto: 3, vars: [lv('w (λ = 0)', L2s('bottom of the grey parabola', 'grey parabola-oda adi'), '−10', '−40 / 4', true), lv(L2s('meaning', 'artham'), '', L2s('the mean residual of S1–S4', 'S1–S4-oda mean residual'), L2s('= plain gradient boosting', '= plain gradient boosting'))],
        cap: ['Set the derivative to zero (Topic 5): w = −G/H = −10. This is exactly the leaf value of plain gradient boosting.', 'Derivative = 0 (Topic 5): w = −G/H = −10. Idhu sariyaa plain gradient boosting-oda leaf value.'] },
      { pic: svgParab([c0, c1], [{ w: -10, v: -200, color: '#667085', label: '−10' }, { w: -8, v: -160, color: '#2e44b8', label: 'w* = −8, Obj* = −160' }]), on: 3, upto: 4, vars: [lv('λ', L2s('L2 penalty', 'L2 penalty'), '1', 'reg_lambda'), lv('w*', L2s('best leaf weight', 'best leaf weight'), '−8', '−40 / (4 + 1)', true), lv(L2s('shrink', 'shrink'), '', '80%', '4 / (4 + 1)')],
        cap: ['With λ = 1 the parabola is steeper (blue) and its bottom moves towards 0: w* = −40/5 = −8. λ shrinks the leaf value.', 'λ = 1-oda parabola steep aagum (blue), adhoda adi 0 pakkam nagarum: w* = −40/5 = −8. λ leaf value-a shrink pannum.'] },
      { pic: svgParab([c0, c1], [{ w: -8, v: -160, color: '#2e44b8', label: 'Obj* = −160' }]), on: 4, upto: 5, vars: [lv('Obj*', L2s('lowest objective of the leaf', 'leaf-oda chinna objective'), '−160', '40(−8) + 2.5(64)', true)],
        cap: ['Put w* back: Obj* = 40(−8) + 2.5(64) = −320 + 160 = −160 = −½ × 40²/5.', 'w*-a thirumba podunga: Obj* = 40(−8) + 2.5(64) = −320 + 160 = −160 = −½ × 40²/5.'] },
      { pic: svgParab([c1], [{ w: -8, v: -160, color: '#2e44b8', label: 'Sim = 320' }]), on: 5, upto: 6, vars: [lv('Sim', L2s('similarity score', 'similarity score'), '320', '1600 / 5', true), lv(L2s('use', 'use'), '', L2s('split gain = ½(Sim_L + Sim_R − Sim_root) − γ', 'split gain = ½(Sim_L + Sim_R − Sim_root) − γ'), '')],
        cap: ['G²/(H + λ) is the similarity score: the deeper the bottom, the better the leaf. Comparing similarities before and after a split gives the gain.', 'G²/(H + λ) = similarity score: adi evlo aazham-o, leaf avlo nalladhu. Split-ku munnaadi, appuram similarities compare panna gain kidaikkum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* WORKED EXAMPLE: every G, H, similarity and gain of the root split */
  xgbsplit(el){
    const lines = [
      L2s('ŷ = 60: g = ŷ − y = [20, 15, 5, 0, −15, −25], h = 1', 'ŷ = 60: g = ŷ − y = [20, 15, 5, 0, −15, −25], h = 1'),
      L2s('Root: G = 0, H = 6, Sim = 0² / (6 + 1) = 0', 'Root: G = 0, H = 6, Sim = 0² / (6 + 1) = 0')]
      .concat(XS.rows.map(o => `x ≤ ${o.t}: G<sub>L</sub> = ${f2(o.GL)}, H<sub>L</sub> = ${o.HL} | G<sub>R</sub> = ${f2(o.GR)}, H<sub>R</sub> = ${o.HR} → ½(${f2(o.SL)} + ${f2(o.SR)} − 0) = <b>${f2(o.gain)}</b>`))
      .concat([L2s('Best: x ≤ 4.5 (gain 426.67); w_L = −40/5 = −8, w_R = 40/3 = 13.33', 'Best: x ≤ 4.5 (gain 426.67); w_L = −40/5 = −8, w_R = 40/3 = 13.33'), L2s('New predictions (η = 0.5): 56 (S1–S4), 66.67 (S5–S6)', 'Pudhu predictions (η = 0.5): 56 (S1–S4), 66.67 (S5–S6)')]);
    const frames = [
      { pic: rowsPic(), on: 0, upto: 1, vars: [lv('g', L2s('gradients ŷ − y', 'gradients ŷ − y'), '[20, 15, 5, 0, −15, −25]', '60 − y', true), lv('h', L2s('hessians of squared loss', 'squared loss hessians'), '1', '∂²/∂ŷ² of ½(y − ŷ)²'), lv('λ, γ', '', '1, 0', '')],
        cap: ['Start from ŷ = 60. For squared loss g = ŷ − y (the negative residual) and h = 1 for every row.', 'ŷ = 60-la start. Squared loss-ku g = ŷ − y (negative residual), ovvoru row-kkum h = 1.'] },
      { pic: rowsPic(), on: 1, upto: 2, vars: [lv('G', L2s('sum of all g', 'ella g-oda sum'), '0', L2s('the mean makes residuals sum to 0', 'mean-aal residuals sum 0'), true), lv('H', L2s('sum of all h', 'ella h-oda sum'), '6', ''), lv('Sim_root', '', '0', '0² / 7', true)],
        cap: ['The root holds all 6 rows. Because we started from the mean, G = 0 and the root similarity is 0.', 'Root-la ella 6 rows. Mean-la start pannadhaala G = 0, root similarity 0.'] },
    ].concat(XS.rows.map((o, k) => ({ pic: rowsPic(o.t, gainBars(k + 1)), on: k + 2, upto: k + 3,
      vars: [lv('G_L, H_L', L2s('sums on the left (green)', 'left-la sums (green)'), `${f2(o.GL)}, ${o.HL}`, L2s('add g and h of the green cells', 'green cells-oda g, h add')), lv('G_R, H_R', L2s('right = total − left', 'right = total − left'), `${f2(o.GR)}, ${o.HR}`, `0 − ${f2(o.GL)}, 6 − ${o.HL}`), lv('Sim_L, Sim_R', 'G²/(H + λ)', `${f2(o.SL)}, ${f2(o.SR)}`, `${f2(o.GL * o.GL)}/${o.HL + 1}, ${f2(o.GR * o.GR)}/${o.HR + 1}`), lv('Gain', '½(Sim_L + Sim_R − Sim_root) − γ', f2(o.gain), '', true)],
      cap: [`Threshold x ≤ ${o.t}: left G = ${f2(o.GL)} over ${o.HL} row(s), right G = ${f2(o.GR)} over ${o.HR}. Gain = ½(${f2(o.SL)} + ${f2(o.SR)}) = ${f2(o.gain)}.`, `Threshold x ≤ ${o.t}: left G = ${f2(o.GL)}, ${o.HL} row(s); right G = ${f2(o.GR)}, ${o.HR} rows. Gain = ½(${f2(o.SL)} + ${f2(o.SR)}) = ${f2(o.gain)}.`] })))
    .concat([
      { pic: rowsPic(4.5, gainBars(5)), on: 7, upto: 8, vars: [lv(L2s('best', 'best'), L2s('largest gain', 'periya gain'), 'x ≤ 4.5', '426.67', true), lv('w_L', '−G_L/(H_L + λ)', '−8', '−40 / 5', true), lv('w_R', '−G_R/(H_R + λ)', '13.33', '40 / 3', true)],
        cap: ['x ≤ 4.5 has the largest gain, 426.67 > 0 = γ, so XGBoost splits there. Leaf weights −8 and 13.33 (plain boosting would use −10 and 20).', 'x ≤ 4.5-ku periya gain, 426.67 > 0 = γ, so XGBoost anga split pannum. Leaf weights −8, 13.33 (plain boosting −10, 20 use pannum).'] },
      { pic: rowsPic(4.5, svgFit([56, 56, 56, 56, 200 / 3, 200 / 3], { old: [60, 60, 60, 60, 60, 60], split: 4.5 })), on: 8, upto: 9, vars: [lv('ŷ₁', L2s('new predictions', 'pudhu predictions'), '56, 66.67', '60 + 0.5 × (−8 or 13.33)', true), lv(L2s('λ = 0 gains', 'λ = 0 gains'), L2s('for comparison', 'compare panna'), XS0.rows.map(o => f2(o.gain)).join(', '), L2s('½ × SSE drop', '½ × SSE drop'))],
        cap: ['With η = 0.5 the predictions become 56 and 66.67: a more cautious step than plain boosting (55 and 70), because λ shrank the leaves.', 'η = 0.5-oda predictions 56, 66.67 aagum: plain boosting (55, 70)-a vida careful step, yenna λ leaves-a shrink pannuchu.'] },
    ]);
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: best_split(hours, g, h, 1, 0) line by line */
  codetrace(el){
    const code = (PY_SIM + '\n\n' + PY_SPLIT + '\n\ng = np.array([20, 15, 5, 0, -15, -25])\nh = np.ones(6)\ngain, t, wl, wr = best_split(hours, g, h, 1, 0)\nprint(round(gain, 2), t, wl, round(wr, 2))').split('\n').map(esc);
    const pic = (t, best, out) => `${rowsPic(t)}<div class="lhead" style="margin-top:6px">best</div><div class="out">${best ? `(${best.map(v => typeof v === 'number' ? nf(v, 2) : v).join(', ')})` : 'None'}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const R0 = XS.rows, B = o => [o.gain, o.t, o.wl, o.wr];
    const V = {
      GH: hot => lv('G, H', L2s('sums over the whole node', 'mottha node-oda sums'), '0.0, 6.0', 'g.sum(), h.sum()', hot),
      t: (o, hot) => lv('t', L2s('current threshold (midpoint)', 'current threshold (midpoint)'), String(o.t), L2s('from (xs[:-1] + xs[1:]) / 2', '(xs[:-1] + xs[1:]) / 2-la irundhu'), hot),
      L: (o, hot) => lv('L', L2s('mask: rows with x ≤ t', 'mask: x ≤ t rows'), '[' + HX.map(v => v <= o.t ? 'T' : 'F').join(', ') + ']', 'x <= t', hot),
      GLHL: (o, hot) => lv('GL, HL', L2s('left sums', 'left sums'), `${f2(o.GL)}, ${o.HL}`, 'g[L].sum(), h[L].sum()', hot),
      GRHR: (o, hot) => lv('GR, HR', L2s('right sums', 'right sums'), `${f2(o.GR)}, ${o.HR}`, 'G − GL, H − HL', hot),
      gain: (o, hot) => lv('gain', L2s('½(sim L + sim R − sim root) − γ', '½(sim L + sim R − sim root) − γ'), f2(o.gain), `½(${f2(o.SL)} + ${f2(o.SR)} − 0) − 0`, hot),
      best: (o, hot) => lv('best', L2s('(gain, t, wL, wR) so far', 'ippo varaikkum (gain, t, wL, wR)'), `(${B(o).map(v => nf(v, 2)).join(', ')})`, L2s('replaced: bigger gain', 'maathapattadhu: periya gain'), hot),
    };
    const f = (on, t, best, vars, cap, out) => ({ on, pic: pic(t, best, out), vars, cap });
    const frames = [
      f([17, 18], undefined, null, [lv('g', L2s('gradients ŷ − y at ŷ = 60', 'ŷ = 60-la gradients ŷ − y'), '[20, 15, 5, 0, −15, −25]', '60 − marks', true), lv('h', L2s('hessians', 'hessians'), '[1, 1, 1, 1, 1, 1]', 'np.ones(6)')], ['g and h of the 6 students at ŷ = 60 (squared loss).', 'ŷ = 60-la 6 students-oda g, h (squared loss).']),
      f(19, undefined, null, [lv('lam, gamma', '', '1, 0', L2s('arguments', 'arguments'), true)], ['Call <code>best_split</code> with λ = 1 and γ = 0.', 'λ = 1, γ = 0-oda <code>best_split</code> call.']),
      f(4, undefined, null, [V.GH(true)], ['G and H of the whole node: 0 and 6.', 'Mottha node-oda G, H: 0, 6.']),
      f([5, 6], undefined, null, [lv('best', '', 'None', L2s('nothing tried yet', 'innum onnum try pannala'), true), lv('xs', L2s('sorted distinct x', 'sorted distinct x'), '[1, 2, 3, 4, 5, 6]', 'np.unique(x)')], ['best starts as None; xs holds the distinct hours.', 'best None-aa start; xs-la distinct hours.']),
      f(7, R0[0].t, null, [V.t(R0[0], true)], ['The midpoints are 1.5, 2.5, 3.5, 4.5, 5.5. First t = 1.5.', 'Midpoints 1.5, 2.5, 3.5, 4.5, 5.5. First t = 1.5.']),
      f(8, R0[0].t, null, [V.t(R0[0]), V.L(R0[0], true)], ['L marks the rows on the left: only S1.', 'L left rows-a mark pannum: S1 mattum.']),
      f([9, 10], R0[0].t, null, [V.GLHL(R0[0], true), V.GRHR(R0[0], true)], ['Left: G = 20 over 1 row. Right by subtraction: −20 over 5 rows.', 'Left: 1 row-la G = 20. Right kazhippu moolam: 5 rows-la −20.']),
      f([11, 12, 0, 1], R0[0].t, null, [V.gain(R0[0], true)], ['similarity is called three times: 400/2 = 200, 400/6 = 66.67, 0/7 = 0. Gain = ½(266.67) = 133.33.', 'similarity moonu thadava call: 400/2 = 200, 400/6 = 66.67, 0/7 = 0. Gain = ½(266.67) = 133.33.']),
      f([13, 14], R0[0].t, B(R0[0]), [V.best(R0[0], true)], ['best is None, so this split becomes the best: (133.33, 1.5, −10, 3.33).', 'best None, so indha split best aagum: (133.33, 1.5, −10, 3.33).']),
      f([7, 8, 9, 10, 11, 12, 13, 14], R0[1].t, B(R0[1]), [V.t(R0[1], true), V.GLHL(R0[1]), V.gain(R0[1], true), V.best(R0[1], true)], ['t = 2.5: G_L = 35 over 2 rows → gain 326.67 > 133.33: new best.', 't = 2.5: 2 rows-la G_L = 35 → gain 326.67 > 133.33: pudhu best.']),
      f([7, 8, 9, 10, 11, 12, 13, 14], R0[2].t, B(R0[2]), [V.t(R0[2], true), V.GLHL(R0[2]), V.gain(R0[2], true), V.best(R0[2], true)], ['t = 3.5: G_L = 40 over 3 rows → gain 400: new best.', 't = 3.5: 3 rows-la G_L = 40 → gain 400: pudhu best.']),
      f([7, 8, 9, 10], R0[3].t, B(R0[2]), [V.t(R0[3], true), V.L(R0[3]), V.GLHL(R0[3], true), V.GRHR(R0[3], true)], ['t = 4.5: the left side is S1–S4, G_L = 40, H_L = 4; right S5–S6, G_R = −40, H_R = 2.', 't = 4.5: left side S1–S4, G_L = 40, H_L = 4; right S5–S6, G_R = −40, H_R = 2.']),
      f([11, 12], R0[3].t, B(R0[2]), [V.gain(R0[3], true)], ['Gain = ½(1600/5 + 1600/3 − 0) = ½(320 + 533.33) = 426.67.', 'Gain = ½(1600/5 + 1600/3 − 0) = ½(320 + 533.33) = 426.67.']),
      f([13, 14], R0[3].t, B(R0[3]), [V.best(R0[3], true), lv('wL, wR', L2s('leaf weights', 'leaf weights'), '−8.0, 13.33', '−40/5, 40/3', true)], ['426.67 > 400: best becomes (426.67, 4.5, −8, 13.33).', '426.67 > 400: best = (426.67, 4.5, −8, 13.33).']),
      f([7, 8, 9, 10, 11, 12, 13], R0[4].t, B(R0[3]), [V.t(R0[4], true), V.gain(R0[4], true), lv('gain > best[0]', '', 'False', '208.33 < 426.67', true)], ['t = 5.5: gain 208.33 is smaller, so line 14 is skipped and best stays.', 't = 5.5: gain 208.33 chinnadhu, so line 14 skip, best maaradhu.']),
      f(15, undefined, B(R0[3]), [V.best(R0[3], true)], ['The loop is over: <code>return best</code>.', 'Loop mudinjudhu: <code>return best</code>.']),
      f(20, undefined, B(R0[3]), [lv(L2s('printed', 'print'), '', '426.67 4.5 -8.0 13.33', 'round(gain, 2), t, wl, round(wr, 2)', true)], ['Printed: the same split and leaf weights we found by hand on slide 12.', 'Print aanadhu: slide 12-la kaila kandupidicha adhe split, leaf weights.'], '426.67 4.5 -8.0 13.33'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Gradient boosting update', R`F_0 = \bar y,\quad r_i = y_i - F_{m-1}(x_i),\quad F_m = F_{m-1} + \eta\, h_m`, 'Fit each tree to the residuals (negative gradients) and add it shrunk by the learning rate.'],
  ['Residual = negative gradient', R`L = \tfrac12 (y - F)^2 \Rightarrow -\frac{\partial L}{\partial F} = y - F`, 'For squared loss the pseudo-residual is the ordinary residual.'],
  ['XGBoost objective', R`\text{Obj} = \sum_i l(y_i, \hat y_i) + \sum_k \Big(\gamma T_k + \tfrac12 \lambda \sum_j w_{kj}^2\Big)`, 'Loss plus a penalty on the number of leaves and on the size of leaf weights.'],
  ['Gradient and hessian', R`g = \hat y - y,\ h = 1\ \text{(squared)};\qquad g = p - y,\ h = p(1 - p)\ \text{(log loss)}`, 'First and second derivative of the loss with respect to the prediction.'],
  ['Leaf weight and similarity', R`w^* = -\frac{G}{H + \lambda},\qquad \text{Sim} = \frac{G^2}{H + \lambda}`, 'G, H = sums of g and h over the rows in the leaf.'],
  ['Split gain', R`\text{Gain} = \tfrac12\Big[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\Big] - \gamma`, 'Keep the split only if the gain is positive; otherwise prune.'],
];
const PH_TG = {
  'Fit each tree to the residuals (negative gradients) and add it shrunk by the learning rate.': `Ovvoru tree-ayum residuals (negative gradients)-ku fit panni, learning rate-aal shrink panni add pannu.`,
  'For squared loss the pseudo-residual is the ordinary residual.': `Squared loss-ku pseudo-residual = saadhaarana residual.`,
  'Loss plus a penalty on the number of leaves and on the size of leaf weights.': `Loss + leaves ennikkai mela, leaf weights size mela penalty.`,
  'First and second derivative of the loss with respect to the prediction.': `Prediction-ai porutthu loss-oda first, second derivative.`,
  'G, H = sums of g and h over the rows in the leaf.': `G, H = leaf-la irukura rows-oda g, h sums.`,
  'Keep the split only if the gain is positive; otherwise prune.': `Gain positive-aa irundhaa mattum split vechukko; illana prune.`,
};

LESSONS.push({
 num: 32, co: 'CO3', k: 'K2', title: 'XGBoost',
 sub: 'Boost trees on the residuals by hand, derive the XGBoost leaf weight and split gain from g, h, λ and γ, and implement both in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
