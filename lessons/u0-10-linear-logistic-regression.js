/* Topic 10 · Linear and logistic regression (Unit 0 · ML basics: learning = reducing a loss) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sq = x => x * x;
const sig = z => 1 / (1 + Math.exp(-z));
const r4 = x => Math.round(x * 10000) / 10000;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const nn = x => String(r4(x));                                 // short number: 1.85, 0.22, 3.016
const big = x => !Number.isFinite(x) ? '∞' : Math.abs(x) >= 1e5 ? x.toExponential(2) : nn(x);
const RX = [4, 6, 8, 10, 12], RY = [10, 13, 17, 20, 25];       // flat area (hundreds of sq ft) and rent (thousand Rs)
const HX = [1, 2, 3, 4, 5, 6], HY = [0, 0, 1, 0, 1, 1];        // daily study hours and pass (1) / fail (0)
const LW = 1.214, LB = -4.249;                                 // the trained logistic model on the six students
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const mseOf = (w, b, xs = RX, ys = RY) => mean(xs.map((x, i) => sq(w * x + b - ys[i])));
const fitLS = (xs, ys) => { const xm = mean(xs), ym = mean(ys); let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - xm) * (ys[i] - ym); sxx += sq(x - xm); }); const w = sxy / sxx; return { w, b: ym - w * xm, xm, ym, sxy, sxx }; };
const gdStep = (w, b, xs, ys, eta) => { const n = xs.length; let dw = 0, db = 0; xs.forEach((x, i) => { const e = w * x + b - ys[i]; dw += 2 * e * x / n; db += 2 * e / n; }); return { w: w - eta * dw, b: b - eta * db, dw, db }; };
const clampP = p => Math.min(Math.max(p, 1e-12), 1 - 1e-12);
const lossOne = (y, p) => -(y * Math.log(clampP(p)) + (1 - y) * Math.log(1 - clampP(p)));
const logLoss = (w, b, xs = HX, ys = HY) => mean(xs.map((x, i) => lossOne(ys[i], sig(w * x + b))));
const logAcc = (w, b, xs = HX, ys = HY) => mean(xs.map((x, i) => ((sig(w * x + b) >= 0.5 ? 1 : 0) === ys[i]) ? 1 : 0));
/* residual squares: a square on each residual, drawn with three segments; ratio = (pixels per y unit) ÷ (pixels per x unit) */
const sqSegs = (xs, ys, w, b, ratio, color) => { const out = []; const xm = mean(xs);
  xs.forEach((x, i) => { const yh = w * x + b, e = yh - ys[i], s = Math.abs(e) * ratio * (x < xm ? 1 : -1); if (Math.abs(e) < 1e-9) return;
    out.push({ x1: x, y1: ys[i], x2: x, y2: yh, color: '#c9403a', width: 2.5 }, { x1: x, y1: ys[i], x2: x + s, y2: ys[i], color, width: 1.5, dash: true }, { x1: x + s, y1: ys[i], x2: x + s, y2: yh, color, width: 1.5, dash: true }, { x1: x + s, y1: yh, x2: x, y2: yh, color, width: 1.5, dash: true }); });
  return out; };
const pxRatio = (xr, yr, w = 640, h = 380) => ((h - 74) / (yr[1] - yr[0])) / ((w - 74) / (xr[1] - xr[0]));
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── Python shared by slides, animations and tasks (no backslashes inside) ── */
const PY_FIT = `def fit_line(xs, ys):
    n = len(xs)
    xm = sum(xs) / n
    ym = sum(ys) / n
    sxy = 0
    sxx = 0
    for x, y in zip(xs, ys):
        sxy = sxy + (x - xm) * (y - ym)
        sxx = sxx + (x - xm) ** 2
    w = sxy / sxx
    b = ym - w * xm
    return w, b

w, b = fit_line([4, 6, 8, 10, 12], [10, 13, 17, 20, 25])
print(round(w, 2), round(b, 2))`;
const PY_LOG = `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def logistic_step(w, b, xs, ys, eta):
    n = len(xs)
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        p = sigmoid(w * x + b)
        dw = dw + (p - y) * x / n
        db = db + (p - y) / n
    return w - eta * dw, b - eta * db

w, b = logistic_step(0, 0, [1, 2, 3, 4, 5, 6], [0, 0, 1, 0, 1, 1], 0.1)
print(round(w, 4), round(b, 4))`;
const PY_SK = `from sklearn.linear_model import LinearRegression, LogisticRegression
X = [[4], [6], [8], [10], [12]]      # one column: area in hundreds of sq ft
y = [10, 13, 17, 20, 25]             # rent in thousand Rs
lin = LinearRegression().fit(X, y)
print(lin.coef_, lin.intercept_)     # about [1.85] 2.2
print(lin.predict([[9]]))            # about [18.85]
H = [[1], [2], [3], [4], [5], [6]]   # hours studied
p = [0, 0, 1, 0, 1, 1]               # pass = 1
log = LogisticRegression(C=1e6, max_iter=1000).fit(H, p)
print(log.coef_, log.intercept_)     # about [[1.214]] [-4.249]
print(log.predict_proba([[4.5]]))    # about [[0.229 0.771]]
print(log.predict([[4.5]]), log.score(H, p))   # [1] 0.667`;

/* ---------- Real life first: a flat in Velachery and results day ---------- */
const RENT_TABLE = en => `<table class="t"><tr><th>${en ? 'Area (sq ft)' : 'Area (sq ft)'}</th><td>400</td><td>600</td><td>800</td><td>1000</td><td>1200</td><td><b>900</b></td></tr><tr><th>${en ? 'Rent (Rs / month)' : 'Vaadagai (Rs / maasam)'}</th><td>10,000</td><td>13,000</td><td>17,000</td><td>20,000</td><td>25,000</td><td><b>${en ? '24,000 asked. Fair?' : '24,000 kekkuraanga. Sariyaa?'}</b></td></tr></table>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The rent of a flat, and pass or fail', b: `
    <p class="big">Priya got her first job in Chennai and needs a flat in Velachery. The broker shows five flats. A sixth flat of <b>900 sq ft</b> is offered at <b>Rs 24,000</b> a month. Is that a fair rent?</p>
    ${RENT_TABLE(true)}
    <ul class="pts">
      <li>A bigger flat has a higher rent, almost along a <b>straight line</b>. Draw the one line that passes closest to all five points: ${T(R`\text{rent} \approx 1.85 \times (\text{area in hundreds of sq ft}) + 2.2`)} thousand rupees.</li>
      <li>For 900 sq ft: ${T(R`1.85 \times 9 + 2.2 = 18.85`)}, about <b>Rs 18,850</b>. Rs 24,000 is far above the line: Priya should bargain. Predicting a <b>number</b> from data with one straight line is <b>linear regression</b>.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>Results day.</b> A class teacher wrote down the daily study hours of six students and whether each one passed: 1 h fail, 2 h fail, 3 h pass, 4 h fail, 5 h pass, 6 h pass. A new student studies <b>4.5 hours</b> a day. Pass or fail?</p>
    <ul class="pts">
      <li>The answer is <b>yes / no</b>, so a straight line is the wrong tool: a line through these points says "1.4 passes" for 8 hours. We need an <b>S-shaped curve</b> that stays between 0 and 1, so that its height is a <b>probability</b>.</li>
      <li>The S-curve learnt from the six students gives P(pass | 4.5 h) ≈ <b>0.77</b>. That is above 0.5, so we predict <b>pass</b>. This is <b>logistic regression</b>.</li>
    </ul>
    <div class="remember"><b>This topic:</b> the line ${T(R`\hat y = wx + b`)} (linear regression) → how wrong it is (the loss MSE) → the best w and b by calculus (least squares) and by gradient descent (Topic 5) → the S-curve ${T(R`\sigma(wx + b)`)} for yes / no (logistic regression) → its loss (log-loss) and gradient → scikit-learn. In both models, <b>learning = making a loss small</b>.</div>
    <div class="uses"><div>🏠 <b>Rent / house price</b>: from area, location, age</div><div>🛵 <b>Delivery time</b>: from distance and traffic</div><div>🏦 <b>Bank loan</b>: will it be repaid? yes / no with a probability</div><div>🩺 <b>Diabetes check</b>: sugar level → probability of diabetes</div></div>`,
  tb: `
    <p class="big">Priya-ku Chennai-la first job kidaichirukku, Velachery-la oru flat venum. Broker anju flats kaatturaar. Aaraavadhu flat <b>900 sq ft</b>, maasam <b>Rs 24,000</b> kekkuraanga. Idhu sariyaana vaadagaiyaa?</p>
    ${RENT_TABLE(false)}
    <ul class="pts">
      <li>Periya flat-ku vaadagai adhigam, kittatthatta oru <b>straight line</b> maadhiri. Anju points-kkum romba kitta pogura ore line-a varainga: ${T(R`\text{rent} \approx 1.85 \times (\text{area in hundreds of sq ft}) + 2.2`)} aayiram rupees.</li>
      <li>900 sq ft-ku: ${T(R`1.85 \times 9 + 2.2 = 18.85`)}, kittatthatta <b>Rs 18,850</b>. Rs 24,000 line-ku romba mela: Priya bargain pannanum. Data-la irundhu ore straight line vechu oru <b>number</b>-a predict panradhu dhaan <b>linear regression</b>.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>Results day.</b> Oru class teacher aaru students-oda daily study hours-um, ovvoruthar pass-aa fail-aa nu-um ezhudhi vechirukaanga: 1 h fail, 2 h fail, 3 h pass, 4 h fail, 5 h pass, 6 h pass. Pudhu student daily <b>4.5 hours</b> padikkiraan. Pass-aa fail-aa?</p>
    <ul class="pts">
      <li>Answer <b>yes / no</b>, so straight line thappaana tool: indha points vazhiya pogura line 8 hours-ku "1.4 pass" nu sollum. 0-kkum 1-kkum naduvula irukura <b>S-shape curve</b> venum, appo adhoda uyaram oru <b>probability</b>.</li>
      <li>Aaru students-la irundhu learn panna S-curve P(pass | 4.5 h) ≈ <b>0.77</b> kudukkudhu. Adhu 0.5-ku mela, so <b>pass</b> nu predict pannrom. Idhu dhaan <b>logistic regression</b>.</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> line ${T(R`\hat y = wx + b`)} (linear regression) → adhu evlo thappu (loss MSE) → best w, b calculus-aal (least squares), gradient descent-aal (Topic 5) → yes / no-ku S-curve ${T(R`\sigma(wx + b)`)} (logistic regression) → adhoda loss (log-loss), gradient → scikit-learn. Rendu model-layum <b>learning = oru loss-a chinnadha aakkuradhu</b>.</div>
    <div class="uses"><div>🏠 <b>Vaadagai / veedu vilai</b>: area, location, vayasu-la irundhu</div><div>🛵 <b>Delivery time</b>: dooram, traffic-la irundhu</div><div>🏦 <b>Bank loan</b>: thirumba kattuvaangalaa? yes / no + probability</div><div>🩺 <b>Diabetes check</b>: sugar level → diabetes probability</div></div>`,
  help: { say: 'A line turns the area into a rent; an S-curve turns study hours into a probability of passing. Both are learnt from data by making their mistakes (the loss) small.',
    words: [['Linear regression', L2s('predict a number with a straight line ŷ = wx + b', 'straight line ŷ = wx + b vechu oru number predict panradhu')], ['Logistic regression', L2s('predict yes / no with an S-curve that gives a probability', 'probability kudukkura S-curve vechu yes / no predict panradhu')], ['Prediction ŷ', L2s('the answer the model gives ("y-hat")', 'model kudukkura answer ("y-hat")')]],
    formula: [[R`\hat y = 1.85\,x + 2.2`, L2s('the rent line (x in hundreds of sq ft, ŷ in thousand Rs)', 'rent line (x = nooru sq ft-la, ŷ = aayiram Rs-la)')], [R`p = \sigma(1.214\,x - 4.249)`, L2s('the pass curve (x in hours)', 'pass curve (x = hours)')]],
    steps: [['Turn the area into hundreds of sq ft.', R`900 \text{ sq ft} \Rightarrow x = 9`], ['Put x into the line.', R`\hat y = 1.85(9) + 2.2 = 16.65 + 2.2 = 18.85`], ['Back to rupees and compare.', R`18.85 \times 1000 = \text{Rs } 18{,}850 < \text{Rs } 24{,}000`], ['Score of the S-curve for 4.5 hours (w = 1.214, b = −4.249).', R`z = 1.214(4.5) - 4.249 = 5.463 - 4.249 = 1.214`], ['Squash the score into a probability.', R`p = \frac{1}{1 + e^{-1.214}} = \frac{1}{1 + 0.297} = 0.771 \ge 0.5 \Rightarrow \text{pass}`]],
    answer: 'Fair rent ≈ Rs 18,850 (so Rs 24,000 is too high); P(pass | 4.5 h) ≈ 0.77, so predict pass.',
    tg: { say: 'Line area-va rent-aa maathum; S-curve study hours-a pass aagura probability-aa maathum. Rendum data-la irundhu, thangaloda thappu (loss)-a chinnadha aakki learn pannum.',
      steps: ['Area-va nooru sq ft-aa maathunga.', 'x-a line-la podunga.', 'Thirumba rupees-ku maathi compare pannunga.', '4.5 hours-ku S-curve score (w = 1.214, b = −4.249).', 'Score-a probability-aa squash pannunga.'],
      answer: 'Sariyaana rent ≈ Rs 18,850 (so Rs 24,000 romba adhigam); P(pass | 4.5 h) ≈ 0.77, so pass nu predict.' } },
  check: { q: 'With the line rent = 1.85 × (area in hundreds of sq ft) + 2.2 thousand Rs, what is the rent of a 1000 sq ft flat?', opts: ['Rs 18,500', 'Rs 20,700', 'Rs 22,000'], ans: 1,
    why: '1000 sq ft is x = 10. ŷ = 1.85 × 10 + 2.2 = 18.5 + 2.2 = 20.7 thousand = Rs 20,700. (Rs 18,500 forgets the + 2.2.)', hint: 'First change 1000 sq ft into hundreds: x = 10.',
    tg: { q: 'rent = 1.85 × (area, nooru sq ft-la) + 2.2 aayiram Rs line-la, 1000 sq ft flat-oda rent enna?', why: '1000 sq ft = x = 10. ŷ = 1.85 × 10 + 2.2 = 18.5 + 2.2 = 20.7 aayiram = Rs 20,700. (Rs 18,500 + 2.2-a marandhudhu.)', hint: 'Modhalla 1000 sq ft-a nooru-la maathunga: x = 10.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`\hat y = w\,x + b`, 'y_hat = w * x + b', 'prediction of the line', 'line-oda prediction'],
  ['#2e44b8', R`e_i = \hat y_i - y_i`, 'e = w * x + b - y', 'residual: prediction minus the truth', 'residual: prediction − unmai'],
  ['#6d4bc2', R`J = \frac1n\sum e_i^2`, 'sum(e ** 2 for e in errors) / n', 'mean squared error (the loss)', 'mean squared error (loss)'],
  ['#d97706', R`w = \frac{\sum (x_i-\bar x)(y_i-\bar y)}{\sum (x_i-\bar x)^2}`, 'w = sxy / sxx', 'least-squares slope', 'least-squares slope'],
  ['#c9403a', R`b = \bar y - w\,\bar x`, 'b = ym - w * xm', 'the line passes through the mean point', 'line mean point vazhiya pogum'],
  ['#2e44b8', R`\frac{\partial J}{\partial w} = \frac2n\sum e_i x_i`, 'dw = dw + 2 * e * x / n', 'gradient of the MSE in w (add up every point)', 'w-la MSE gradient (ella points-um add)'],
  ['#0f766e', R`w \leftarrow w - \eta\,\frac{\partial J}{\partial w}`, 'w = w - eta * dw', 'one gradient-descent step (Topic 5)', 'oru gradient-descent step (Topic 5)'],
  ['#6d4bc2', R`p = \sigma(wx + b) = \frac{1}{1 + e^{-(wx+b)}}`, 'p = 1 / (1 + math.exp(-(w * x + b)))', 'logistic regression: probability of class 1', 'logistic regression: class 1 probability'],
  ['#c9403a', R`L = -[\,y\ln p + (1-y)\ln(1-p)\,]`, '-(y * math.log(p) + (1 - y) * math.log(1 - p))', 'log-loss of one example (natural log)', 'oru example-oda log-loss (natural log)'],
  ['#d97706', R`\frac{\partial L}{\partial w} = (p - y)\,x`, 'dw = dw + (p - y) * x / n', 'gradient of the log-loss: same shape as for the line', 'log-loss gradient: line-oda adhe shape'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn the maths into code:</b> a sum Σ becomes a <code>for</code> loop that adds (<code>sxy = sxy + …</code>); a bar (x̄) becomes <code>sum(xs) / n</code>; "∂J/∂w" is just a variable <code>dw</code>; σ and ln become <code>math.exp</code> and <code>math.log</code> (natural log); and "repeat until the loss is small" becomes a loop over epochs that does <code>w = w - eta * dw</code>.', '<b>Maths-a code-aa maatha:</b> sum Σ = add pannura <code>for</code> loop (<code>sxy = sxy + …</code>); bar (x̄) = <code>sum(xs) / n</code>; "∂J/∂w" = oru variable <code>dw</code>; σ, ln = <code>math.exp</code>, <code>math.log</code> (natural log); "loss chinnadha aagura varaikkum repeat" = epochs mela <code>w = w - eta * dw</code> pannura loop.')}</div>`,
  help: { say: 'Each piece of maths has a direct Python twin. Linear and logistic regression share the same update; only the prediction (line or sigmoid) and the loss change.',
    formula: [[R`\frac{\partial J}{\partial w} = \frac2n\sum (\hat y_i - y_i)x_i \quad\text{vs}\quad \frac{\partial J}{\partial w} = \frac1n\sum (p_i - y_i)x_i`, L2s('linear (MSE) and logistic (log-loss): the same pattern', 'linear (MSE), logistic (log-loss): adhe pattern')]],
    steps: [['Residual of the 1000 sq ft flat on the best line.', R`e = 1.85(10) + 2.2 - 20 = 0.7`], ['Its share of dw for the MSE (n = 5).', R`2(0.7)(10)/5 = 2.8`], ['A student with x = 2, y = 1 and p = 0.5.', R`(p - y)\,x = (0.5 - 1)(2) = -1`], ['One update with η = 0.5 from w = 0.5.', R`w = 0.5 - 0.5(-1) = 1.0`]],
    answer: 'The code is the formula: Σ → loop that adds, x̄ → sum / n, ∂J/∂w → dw, update → w = w − eta·dw.',
    tg: { say: 'Ovvoru maths piece-kkum nera Python twin irukku. Linear, logistic regression rendukkum adhe update; prediction (line illa sigmoid), loss mattum maarum.',
      steps: ['Best line-la 1000 sq ft flat-oda residual.', 'MSE-ku dw-la adhoda pangu (n = 5).', 'x = 2, y = 1, p = 0.5 irukura student.', 'w = 0.5-la irundhu η = 0.5-oda oru update.'],
      answer: 'Code = formula: Σ → add pannura loop, x̄ → sum / n, ∂J/∂w → dw, update → w = w − eta·dw.' } },
  check: { q: 'Which Python line is the log-loss gradient in w for one example?', opts: ['<code>dw = (p - y) * x</code>', '<code>dw = (p - y) * p * (1 - p) * x</code>', '<code>dw = 2 * (p - y)</code>'], ans: 0,
    why: 'For the log-loss the sigmoid slope p(1 − p) cancels, so ∂L/∂w = (p − y)·x. The second line is the gradient of the squared error through a sigmoid; the third has no x.', hint: 'Look at the last row of the table.',
    tg: { q: 'Oru example-ku w-la log-loss gradient endha Python line?', why: 'Log-loss-la sigmoid slope p(1 − p) cancel aagidum, so ∂L/∂w = (p − y)·x. Rendaavadhu line sigmoid vazhiya squared error gradient; moonaavadhu-la x illa.', hint: 'Table-oda kadaisi row-a paarunga.' } } };

/* ---------- tables used by the slides ---------- */
const mn = v => String(v).replace(/^-/, '−');
const DATA_TABLE = en => `<table class="t"><tr><th>${en ? 'Flat' : 'Flat'}</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr><tr><th>${en ? 'area (sq ft)' : 'area (sq ft)'}</th><td>400</td><td>600</td><td>800</td><td>1000</td><td>1200</td></tr><tr><th>${en ? 'x = area in hundreds of sq ft' : 'x = area, nooru sq ft-la'}</th><td>4</td><td>6</td><td>8</td><td>10</td><td>12</td></tr><tr><th>${en ? 'y = rent in thousand Rs' : 'y = rent, aayiram Rs-la'}</th><td>10</td><td>13</td><td>17</td><td>20</td><td>25</td></tr></table>`;
const LS_ROWS = [[4, 10, -4, -7, 28, 16, '9.6', '-0.4', '0.16'], [6, 13, -2, -4, 8, 4, '13.3', '0.3', '0.09'], [8, 17, 0, 0, 0, 0, '17.0', '0', '0'], [10, 20, 2, 3, 6, 4, '20.7', '0.7', '0.49'], [12, 25, 4, 8, 32, 16, '24.4', '-0.6', '0.36']];
const LS_TABLE = () => `<table class="t"><tr><th>x</th><th>y</th><th>${T(R`x - \bar x`)}</th><th>${T(R`y - \bar y`)}</th><th>${T(R`(x-\bar x)(y-\bar y)`)}</th><th>${T(R`(x-\bar x)^2`)}</th><th>${T(R`\hat y = 1.85x + 2.2`)}</th><th>${T(R`e = \hat y - y`)}</th><th>${T('e^2')}</th></tr>${LS_ROWS.map(r => `<tr>${r.map(v => `<td>${mn(v)}</td>`).join('')}</tr>`).join('')}<tr><th>Σ 40</th><th>Σ 85</th><th>0</th><th>0</th><th>74</th><th>40</th><th>85</th><th>0</th><th>1.10</th></tr></table>`;
const FOUR_TABLE = `<table class="t"><tr><th>${L2s('line', 'line')}</th><th>${L2s('residuals e = ŷ − y', 'residuals e = ŷ − y')}</th><th>Σe</th><th>Σe²</th><th>MSE</th></tr>
      <tr><td>${L2s('flat ŷ = 17 (the mean)', 'flat ŷ = 17 (mean)')}</td><td>7, 4, 0, −3, −8</td><td>0</td><td>138</td><td>27.6 ❌</td></tr>
      <tr><td>ŷ = 2x</td><td>−2, −1, −1, 0, −1</td><td>−5</td><td>7</td><td>1.4 ⚠</td></tr>
      <tr><td>ŷ = 1.5x + 5</td><td>1, 1, 0, 0, −2</td><td>0</td><td>6</td><td>1.2 ⚠</td></tr>
      <tr><td><b>ŷ = 1.85x + 2.2</b></td><td>−0.4, 0.3, 0, 0.7, −0.6</td><td>0</td><td>1.1</td><td><b>0.22</b> ✅</td></tr></table>`;
const RAW_TABLE = en => `<table class="t"><tr><th>${T(R`\eta`)}</th><th>${en ? 'after 1 step: w, b, MSE' : '1 step-ku appuram: w, b, MSE'}</th><th>${en ? 'after 1000 epochs: w, b, MSE' : '1000 epochs-ku appuram: w, b, MSE'}</th><th>verdict</th></tr>
      <tr><td>0.001</td><td>0.302, 0.034, 231.2</td><td>2.026, 0.619, 0.498</td><td>⚠ ${en ? 'too slow' : 'romba slow'}</td></tr>
      <tr><td>0.005</td><td>1.508, 0.170, 23.87</td><td>1.923, 1.543, 0.268</td><td>⚠ ${en ? 'slow' : 'slow'}</td></tr>
      <tr><td>0.01</td><td>3.016, 0.340, 66.87</td><td>1.874, 1.981, 0.2253</td><td>⚠ ${en ? 'zig-zag first, then slow' : 'modhalla zig-zag, appuram slow'}</td></tr>
      <tr><td>0.013</td><td>3.921, 0.442, 253.8</td><td>1.863, 2.087, 0.2214</td><td>⚠ ${en ? 'big zig-zag, close' : 'periya zig-zag, kitta'}</td></tr>
      <tr><td>0.014</td><td>4.222, 0.476, 343.0</td><td>MSE 2.2 × 10³⁷</td><td>❌ ${en ? 'diverges' : 'diverge'}</td></tr></table>`;
const SCALED_TABLE = en => `<table class="t"><tr><th>${T(R`\eta`)}</th><th>${en ? 'MSE after 1, 10 epochs' : '1, 10 epochs-ku appuram MSE'}</th><th>${en ? 'after 50 epochs: w, b (converted back), MSE' : '50 epochs-ku appuram: w, b (thirumba maathinadhu), MSE'}</th><th>verdict</th></tr>
      <tr><td>0.01</td><td>304.1, 211.4</td><td>1.176, 1.399, 42.18</td><td>⚠ ${en ? 'too small' : 'romba chinnadhu'}</td></tr>
      <tr><td>0.1</td><td>202.7, 3.868</td><td>1.85, 2.2, 0.22</td><td>✅ ${en ? 'good' : 'nalladhu'}</td></tr>
      <tr><td>0.5</td><td>0.22, 0.22</td><td>1.85, 2.2, 0.22</td><td>✅ ${en ? 'one step (special to this data)' : 'ore step (indha data-ku mattum)'}</td></tr>
      <tr><td>0.8</td><td>114.1, 0.2316</td><td>1.85, 2.2, 0.22</td><td>⚠ ${en ? 'zig-zags, still settles' : 'zig-zag, aanaa settle aagum'}</td></tr>
      <tr><td>1.0</td><td>316.6, 316.6</td><td>${en ? 'stuck' : 'maattikkichu'}</td><td>❌ ${en ? 'bounces for ever' : 'eppovum kudhikkum'}</td></tr>
      <tr><td>1.1</td><td>455.8, 12129</td><td>${en ? 'blows up' : 'vedikkum'}</td><td>❌ ${en ? 'diverges' : 'diverge'}</td></tr></table>`;
const LOSS_TABLE = en => `<table class="t"><tr><th>${en ? 'p given to the true class (y = 1)' : 'unmai class-ku (y = 1) kudutha p'}</th><th>0.99</th><th>0.9</th><th>0.7</th><th>0.5</th><th>0.3</th><th>0.1</th><th>0.01</th></tr>
      <tr><th>${en ? 'log-loss −ln p' : 'log-loss −ln p'}</th><td>0.0101</td><td>0.1054</td><td>0.3567</td><td>0.6931</td><td>1.2040</td><td>2.3026</td><td><b>4.6052</b></td></tr>
      <tr><th>${en ? 'squared error (1 − p)²' : 'squared error (1 − p)²'}</th><td>0.0001</td><td>0.01</td><td>0.09</td><td>0.25</td><td>0.49</td><td>0.81</td><td>0.9801</td></tr></table>`;
const STU_TABLE = en => `<table class="t"><tr><th>${en ? 'hours x' : 'hours x'}</th><th>${en ? 'true y' : 'unmai y'}</th><th>${T(R`z = 1.214x - 4.249`)}</th><th>${T(R`p = \sigma(z)`)}</th><th>${en ? 'predicted' : 'predict'}</th><th>${en ? 'cell' : 'cell'}</th><th>${en ? 'log-loss' : 'log-loss'}</th></tr>
      <tr><td>1</td><td>0</td><td>−3.035</td><td>0.046</td><td>0</td><td>TN ✓</td><td>0.047</td></tr>
      <tr><td>2</td><td>0</td><td>−1.821</td><td>0.139</td><td>0</td><td>TN ✓</td><td>0.150</td></tr>
      <tr><td>3</td><td>1</td><td>−0.607</td><td>0.353</td><td>0</td><td>FN ✗</td><td>1.042</td></tr>
      <tr><td>4</td><td>0</td><td>0.607</td><td>0.647</td><td>1</td><td>FP ✗</td><td>1.042</td></tr>
      <tr><td>5</td><td>1</td><td>1.821</td><td>0.861</td><td>1</td><td>TP ✓</td><td>0.150</td></tr>
      <tr><td>6</td><td>1</td><td>3.035</td><td>0.954</td><td>1</td><td>TP ✓</td><td>0.047</td></tr>
      <tr><th colspan="6">${en ? 'mean log-loss' : 'mean log-loss'}</th><th>0.413</th></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use in this topic', b: `
    <p class="big">Topic 8 said a model learns from examples (features x, labels y); Topic 9 said how to <b>measure</b> it. Now we see <b>how a model learns</b>: it has numbers (w and b), a <b>loss</b> says how wrong those numbers are, and learning changes them until the loss is <b>smallest</b>.</p>
    <div class="glossary">
      <div><b>Regression</b>Predicting a number (rent, marks). Classification predicts a class (pass / fail).</div>
      <div><b>Linear regression</b>The model ŷ = wx + b: a straight line through the data.</div>
      <div><b>Weight w (slope)</b>How much ŷ goes up when x goes up by 1.</div>
      <div><b>Bias b (intercept)</b>The height of the line at x = 0; it moves the line up or down.</div>
      <div><b>Prediction ŷ ("y-hat")</b>The model's answer; y is the true answer.</div>
      <div><b>Residual e = ŷ − y</b>How far the prediction misses one point (signed).</div>
      <div><b>Loss (cost) J</b>One number that says how wrong the model is on all the data.</div>
      <div><b>MSE</b>Mean squared error: the average of e². The loss of linear regression.</div>
      <div><b>Least squares</b>The w and b with the smallest MSE, found by setting the partial derivatives to 0.</div>
      <div><b>Gradient descent</b>Repeat w ← w − η·∂J/∂w (Topic 5) until the loss stops falling.</div>
      <div><b>Feature scaling</b>Change x to z = (x − μ)/σ so gradient descent works with one learning rate.</div>
      <div><b>Logistic regression</b>p = σ(wx + b): a probability for yes / no.</div>
      <div><b>Sigmoid σ(z)</b>1 / (1 + e^(−z)): squashes any score z into (0, 1).</div>
      <div><b>Decision boundary</b>Where p = 0.5 (z = 0): one side is "yes", the other "no".</div>
      <div><b>Log-loss</b>Binary cross-entropy −[y ln p + (1 − y) ln(1 − p)]: the loss of logistic regression.</div>
    </div>
    <div class="remember"><b>Our goal:</b> fit a line by hand (least squares) and by gradient descent, do one or two training steps of logistic regression by hand in the exam, and write both models in Python, from scratch and with scikit-learn.</div>`,
    tb: `
    <p class="big">Topic 8: model examples-la irundhu learn pannum (features x, labels y); Topic 9: adha epdi <b>measure</b> panradhu. Ippo <b>model epdi learn pannudhu</b> nu paapom: adhukku numbers (w, b) irukku, <b>loss</b> andha numbers evlo thappu nu sollum, learning loss <b>romba kammi</b> aagura varaikkum avangala maathum.</p>
    <div class="glossary">
      <div><b>Regression</b>Oru number predict panradhu (rent, marks). Classification oru class predict pannum (pass / fail).</div>
      <div><b>Linear regression</b>ŷ = wx + b model: data vazhiya oru straight line.</div>
      <div><b>Weight w (slope)</b>x 1 yerunaa ŷ evlo yerum.</div>
      <div><b>Bias b (intercept)</b>x = 0-la line uyaram; line-a mela keezha nagatthum.</div>
      <div><b>Prediction ŷ ("y-hat")</b>Model-oda answer; y = unmaiyaana answer.</div>
      <div><b>Residual e = ŷ − y</b>Oru point-la prediction evlo miss pannudhu (sign-oda).</div>
      <div><b>Loss (cost) J</b>Mottha data-la model evlo thappu nu sollura ore number.</div>
      <div><b>MSE</b>Mean squared error: e²-oda average. Linear regression-oda loss.</div>
      <div><b>Least squares</b>MSE romba kammi aagura w, b; partial derivatives-a 0 aakki kandupidippom.</div>
      <div><b>Gradient descent</b>Loss kuraiyaradhu nikkura varaikkum w ← w − η·∂J/∂w (Topic 5) repeat.</div>
      <div><b>Feature scaling</b>x-a z = (x − μ)/σ-aa maathunaa ore learning rate-la gradient descent work aagum.</div>
      <div><b>Logistic regression</b>p = σ(wx + b): yes / no-ku oru probability.</div>
      <div><b>Sigmoid σ(z)</b>1 / (1 + e^(−z)): endha score z-ayum (0, 1)-kulla squash pannum.</div>
      <div><b>Decision boundary</b>p = 0.5 (z = 0) aagura idam: oru pakkam "yes", innoru pakkam "no".</div>
      <div><b>Log-loss</b>Binary cross-entropy −[y ln p + (1 − y) ln(1 − p)]: logistic regression-oda loss.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> line-a kaila fit pannanum (least squares), gradient descent-aalum; exam-la logistic regression-oda oru rendu training steps kaila pannanum; rendu model-ayum Python-la ezhudhanum, scratch-la irundhum scikit-learn-aalum.</div>`,
    help: { say: 'Learning = making the loss small. For the rent line the loss is the mean of the squared misses. Every word on this slide is explained again, with a picture, before it is used.',
      words: [['Residual', L2s('the miss of one point: prediction minus truth', 'oru point-oda miss: prediction − unmai')], ['Loss', L2s('one number for how wrong the whole model is', 'mottha model evlo thappu nu ore number')], ['Weight and bias', L2s('the two numbers the line learns', 'line learn pannura rendu numbers')]],
      steps: [['Prediction of the best line for the 1000 sq ft flat (x = 10).', R`\hat y = 1.85(10) + 2.2 = 20.7`], ['The true rent is 20, so the residual is', R`e = \hat y - y = 20.7 - 20 = 0.7`], ['Its square.', R`e^2 = 0.49`], ['The loss averages the squares of all five flats.', R`J = \tfrac{1}{5}(0.16 + 0.09 + 0 + 0.49 + 0.36) = 0.22`]],
      answer: 'Residual 0.7 for flat D; the loss (MSE) of the best line is 0.22.',
      tg: { say: 'Learning = loss-a chinnadha aakkuradhu. Rent line-ku loss = squared miss-oda average. Indha slide-la irukura ovvoru word-um use panradhukku munnaadi picture-oda thirumba explain pannuvom.',
        steps: ['1000 sq ft flat-ku (x = 10) best line prediction.', 'Unmai rent 20, so residual', 'Adhoda square.', 'Loss anju flats-oda squares-a average pannum.'],
        answer: 'Flat D-ku residual 0.7; best line-oda loss (MSE) 0.22.' } },
    check: { q: 'A model predicts a rent of 19 (thousand) for a flat whose true rent is 20. What is the residual e = ŷ − y?', opts: ['1', '−1', '39'], ans: 1,
      why: 'e = ŷ − y = 19 − 20 = −1. A negative residual means the prediction is below the true value.', hint: 'Prediction minus the truth, in that order.',
      tg: { q: 'Unmai rent 20 (aayiram) irukura flat-ku model 19 nu predict pannudhu. Residual e = ŷ − y enna?', why: 'e = ŷ − y = 19 − 20 = −1. Negative residual = prediction unmai value-ku keezha.', hint: 'Prediction − unmai, indha order-la.' } } },

  { k: 'Step 1 of the theory', t: 'The model: one straight line ŷ = w x + b', b: `
    <div class="fbox">${tex(R`\hat y = w\,x + b`)}</div>
    ${DATA_TABLE(true)}
    <ul class="pts">
      <li><b>x</b> is the input (feature): the area. <b>y</b> is the true output (label): the rent. <b>ŷ</b> is the model's prediction. To keep the numbers small we write the area in <b>hundreds of sq ft</b> and the rent in <b>thousand rupees</b>.</li>
      <li><b>w</b> (weight, slope): the rent goes up by w thousand for every extra 100 sq ft. <b>b</b> (bias, intercept): the height of the line at x = 0; it slides the line up or down.</li>
      <li>Example: the line ${T(R`\hat y = 2x + 1`)} predicts ${T(R`2(10) + 1 = 21`)} for flat D. The true rent is 20, so this line misses by 1.</li>
    </ul>
    <p><b>Many features.</b> With d features the line becomes a <b>dot product</b> (Topic 3):</p>
    <div class="fbox">${tex(R`\hat y = \mathbf{w}\cdot\mathbf{x} + b = w_1x_1 + w_2x_2 + \dots + w_dx_d + b`)}</div>
    <p>Example from eight Velachery flats (Run and trace, example 5): ${T(R`\text{rent} = 17.50 \times \text{area} - 1387.66 \times \text{km to metro} + 4200.43`)}. Each extra sq ft adds Rs 17.50; each extra km from the metro takes off about Rs 1,388.</p>
    <div class="remember"><b>Training</b> = choosing w and b from data. Next: what "best" means (a small loss), then how to find it.</div>`,
    tb: `
    <div class="fbox">${tex(R`\hat y = w\,x + b`)}</div>
    ${DATA_TABLE(false)}
    <ul class="pts">
      <li><b>x</b> = input (feature): area. <b>y</b> = unmai output (label): rent. <b>ŷ</b> = model prediction. Numbers chinnadha irukka area-va <b>nooru sq ft</b>-laiyum rent-a <b>aayiram rupees</b>-laiyum ezhudhrom.</li>
      <li><b>w</b> (weight, slope): ovvoru extra 100 sq ft-kkum rent w aayiram yerum. <b>b</b> (bias, intercept): x = 0-la line uyaram; line-a mela keezha nagatthum.</li>
      <li>Udhaaranam: ${T(R`\hat y = 2x + 1`)} line flat D-ku ${T(R`2(10) + 1 = 21`)} predict pannum. Unmai rent 20, so indha line 1 miss pannudhu.</li>
    </ul>
    <p><b>Pala features.</b> d features irundhaa line oru <b>dot product</b> aagum (Topic 3):</p>
    <div class="fbox">${tex(R`\hat y = \mathbf{w}\cdot\mathbf{x} + b = w_1x_1 + w_2x_2 + \dots + w_dx_d + b`)}</div>
    <p>Ettu Velachery flats-la irundhu (Run and trace, example 5): ${T(R`\text{rent} = 17.50 \times \text{area} - 1387.66 \times \text{km to metro} + 4200.43`)}. Ovvoru extra sq ft-um Rs 17.50 serkkum; metro-la irundhu ovvoru extra km-um kittatthatta Rs 1,388 kuraikkum.</p>
    <div class="remember"><b>Training</b> = data-la irundhu w, b choose panradhu. Adutthu: "best" na enna (chinna loss), appuram adha epdi kandupidikkuradhu.</div>`,
    help: { say: 'A line needs two numbers: the slope w and the intercept b. With many inputs, each input gets its own weight and the prediction is a dot product plus b.',
      words: [['Feature x', L2s('an input column (area, distance)', 'oru input column (area, dooram)')], ['Label y', L2s('the true answer we want to predict (rent)', 'predict panna vendiya unmai answer (rent)')], ['Dot product', L2s('multiply matching entries and add (Topic 3)', 'match aagura entries-a multiply panni add (Topic 3)')]],
      formula: [[R`\hat y = w\,x + b`, L2s('one feature', 'ore feature')], [R`\hat y = \mathbf{w}\cdot\mathbf{x} + b`, L2s('many features', 'pala features')]],
      symbols: [[T('w'), L2s('slope: change in ŷ per unit of x', 'slope: x-oda ovvoru unit-kkum ŷ maatram'), '2'], [T('b'), L2s('intercept: ŷ at x = 0', 'intercept: x = 0-la ŷ'), '1'], [T('x'), L2s('area in hundreds of sq ft', 'area, nooru sq ft-la'), '10']],
      steps: [['One feature: the line ŷ = 2x + 1 at x = 10.', R`\hat y = 2(10) + 1 = 21`], ['Its miss on flat D (y = 20).', R`e = 21 - 20 = 1`], ['Two features: w = (2, −1), x = (3, 4), b = 5.', R`\hat y = 2(3) + (-1)(4) + 5 = 6 - 4 + 5 = 7`], ['Real flat: 900 sq ft, 1 km from the metro.', R`17.50(900) - 1387.66(1) + 4200.43 \approx 18{,}563`]],
      answer: 'ŷ = 21 (miss 1) for the line 2x + 1; ŷ = 7 for the dot-product example; about Rs 18,563 for the real flat.',
      tg: { say: 'Line-ku rendu numbers venum: slope w, intercept b. Pala inputs irundhaa ovvoru input-kkum thani weight, prediction = dot product + b.',
        steps: ['Ore feature: x = 10-la ŷ = 2x + 1 line.', 'Flat D-la (y = 20) adhoda miss.', 'Rendu features: w = (2, −1), x = (3, 4), b = 5.', 'Real flat: 900 sq ft, metro-la irundhu 1 km.'],
        answer: '2x + 1 line-ku ŷ = 21 (miss 1); dot-product example-ku ŷ = 7; real flat-ku kittatthatta Rs 18,563.' } },
    check: { q: 'In ŷ = w · x + b with w = (2, −1), x = (3, 4) and b = 5, what is ŷ?', opts: ['7', '15', '3'], ans: 0,
      why: 'w · x = 2·3 + (−1)·4 = 6 − 4 = 2, then + b = 5 gives 7.', hint: 'Multiply matching entries, add them, then add b.',
      tg: { q: 'ŷ = w · x + b-la w = (2, −1), x = (3, 4), b = 5-na ŷ enna?', why: 'w · x = 2·3 + (−1)·4 = 6 − 4 = 2, appuram + b = 5 → 7.', hint: 'Match aagura entries-a multiply panni add, appuram b serunga.' } } },

  { k: 'New word', t: 'Residuals and the loss: mean squared error (MSE)', b: `
    ${wordBox('Mean squared error (MSE)', 'For each flat, the <b>residual</b> is the miss: prediction minus true rent. Square every miss, then take the average. One number for "how wrong is this line".', `${T(R`e_i = \hat y_i - y_i,\qquad J(w, b) = \text{MSE} = \frac{1}{n}\sum_{i=1}^{n} e_i^2 = \frac1n\sum_{i=1}^{n}(w x_i + b - y_i)^2`)}`, 'The loss of linear regression. Training = finding the w and b with the smallest MSE. Topic 9 used MSE to <b>measure</b> a model; here we <b>minimise</b> it.', { plain: 'Ovvoru flat-kkum <b>residual</b> = miss: prediction − unmai rent. Ovvoru miss-ayum square panni average edunga. "Indha line evlo thappu" nu ore number.', ml: 'Linear regression-oda loss. Training = MSE romba kammi aagura w, b-a kandupidikkuradhu. Topic 9-la MSE model-a <b>measure</b> panna use aachu; inga adha <b>minimise</b> pannrom.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="residuals"></div>
    ${FOUR_TABLE}
    <p>${L2s(`<b>Why square the misses?</b> (1) Plus and minus misses must not cancel: the flat line and ${T(R`1.5x + 5`)} both have ${T(R`\sum e = 0`)}, yet they are wrong. (2) A big miss should count much more: one miss of 8 counts 64, but four misses of 2 count only 16. (3) ${T('e^2')} is smooth, so we can differentiate it (Topic 5) and find the minimum. (The absolute miss ${T('|e|')} gives MAE, Topic 9; it has a corner at 0.)`, `<b>Miss-a yen square pannrom?</b> (1) Plus, minus miss cancel aaga koodadhu: flat line, ${T(R`1.5x + 5`)} rendukkum ${T(R`\sum e = 0`)}, aanaa rendum thappu. (2) Periya miss romba adhigama count aaganum: 8 miss ore onnu 64 count; 2 miss naalu sendhaalum 16 dhaan. (3) ${T('e^2')} smooth, so differentiate panni (Topic 5) minimum kandupidikkalaam. (Absolute miss ${T('|e|')} = MAE, Topic 9; adhukku 0-la oru corner irukku.)`)}</p>`,
    help: { say: 'Draw the vertical gap from each point to the line (the residual), square it, add, divide by n. The line with the smallest average square wins.',
      words: [['Residual', L2s('vertical gap between the point and the line', 'point-kkum line-kkum naduvula vertical gap')], ['SSE', L2s('sum of squared errors Σe²', 'squared errors sum Σe²')], ['MSE', L2s('SSE ÷ n', 'SSE ÷ n')]],
      formula: [[R`J = \frac1n\sum (\hat y_i - y_i)^2`, L2s('mean squared error', 'mean squared error')]],
      symbols: [[T(R`\hat y_i`), L2s('prediction for point i', 'point i-ku prediction'), '2x: 8, 12, 16, 20, 24'], [T('y_i'), L2s('true value', 'unmai value'), '10, 13, 17, 20, 25'], [T('n'), L2s('number of points', 'points ennikkai'), '5']],
      steps: [['Predictions of ŷ = 2x.', R`8,\ 12,\ 16,\ 20,\ 24`], ['Residuals e = ŷ − y.', R`-2,\ -1,\ -1,\ 0,\ -1`], ['Squares.', R`4,\ 1,\ 1,\ 0,\ 1`], ['Sum and mean.', R`\text{SSE} = 7,\quad \text{MSE} = 7/5 = 1.4`], ['The same for the best line 1.85x + 2.2.', R`\text{SSE} = 1.10,\quad \text{MSE} = 0.22`]],
      answer: 'MSE: flat line 27.6, 2x gives 1.4, 1.5x + 5 gives 1.2, best line 0.22.',
      tg: { say: 'Ovvoru point-la irundhu line-ku vertical gap (residual) varainju, square panni, add panni, n-aal divide pannunga. Average square romba kammiyaana line jeyikkum.',
        steps: ['ŷ = 2x-oda predictions.', 'Residuals e = ŷ − y.', 'Squares.', 'Sum, mean.', 'Best line 1.85x + 2.2-kkum adhe.'],
        answer: 'MSE: flat line 27.6, 2x 1.4, 1.5x + 5 1.2, best line 0.22.' } },
    check: { q: 'The residuals of a line on 4 points are 2, −2, 1, −1. What is its MSE?', opts: ['0', '2.5', '1.5'], ans: 1,
      why: 'Squares: 4, 4, 1, 1. Sum 10, divided by 4 = 2.5. (The plain mean of the residuals is 0: that is why we square.)', hint: 'Square first, then average.',
      tg: { q: '4 points-la oru line-oda residuals 2, −2, 1, −1. Adhoda MSE enna?', why: 'Squares: 4, 4, 1, 1. Sum 10, 4-aal divide = 2.5. (Residuals-oda plain mean 0: adhanaala dhaan square pannrom.)', hint: 'Modhalla square, appuram average.' } } },

  { k: 'Step 2 of the theory', t: 'Least squares: the best w and b by calculus', b: `
    <p>The MSE ${T(R`J(w, b)`)} is a <b>bowl</b> over the (w, b) plane. At the bottom of a bowl the slope is 0 in every direction (Topic 5), so we set <b>both partial derivatives to 0</b> and solve. Press the derivation below.</p>
    <div class="fbox">${tex(R`w = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} = \frac{S_{xy}}{S_{xx}},\qquad b = \bar y - w\,\bar x`)}</div>
    <ul class="pts">
      <li>${T(R`\bar x, \bar y`)} are the means. ${T(R`S_{xy}`)} says how x and y move <b>together</b> (positive: both above or both below their means); ${T(R`S_{xx}`)} says how spread out x is.</li>
      <li>From ${T(R`b = \bar y - w\bar x`)}: the best line always passes through the <b>mean point</b> ${T(R`(\bar x, \bar y)`)}.</li>
      <li>From ${T(R`\partial J/\partial b = 0`)}: the residuals of the best line <b>add up to 0</b>.</li>
      <li>This works for one feature in one step, with no learning rate. For many features the same idea gives the <b>normal equation</b> ${T(R`\mathbf w = (X^TX)^{-1}X^T\mathbf y`)} (Topic 4 matrices).</li>
    </ul>`,
    tb: `
    <p>MSE ${T(R`J(w, b)`)} (w, b) plane mela oru <b>kinnam (bowl)</b> maadhiri. Kinnatthoda adiyila ella direction-layum slope 0 (Topic 5), so <b>rendu partial derivatives-ayum 0</b> aakki solve pannrom. Keezha derivation-a press pannunga.</p>
    <div class="fbox">${tex(R`w = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} = \frac{S_{xy}}{S_{xx}},\qquad b = \bar y - w\,\bar x`)}</div>
    <ul class="pts">
      <li>${T(R`\bar x, \bar y`)} = means. ${T(R`S_{xy}`)}: x, y <b>serndhu</b> evlo nagarudhu (positive: rendum mean-ku mela illa rendum keezha); ${T(R`S_{xx}`)}: x evlo spread.</li>
      <li>${T(R`b = \bar y - w\bar x`)}-la irundhu: best line eppovum <b>mean point</b> ${T(R`(\bar x, \bar y)`)} vazhiya pogum.</li>
      <li>${T(R`\partial J/\partial b = 0`)}-la irundhu: best line-oda residuals <b>sum 0</b>.</li>
      <li>Ore feature-ku idhu ore step-la, learning rate illaama work aagum. Pala features-ku adhe idea <b>normal equation</b> ${T(R`\mathbf w = (X^TX)^{-1}X^T\mathbf y`)} kudukkum (Topic 4 matrices).</li>
    </ul>`,
    derive: { title: 'Least squares from ∂J/∂w = 0 and ∂J/∂b = 0', steps: [
      ['Write the loss with ŷ = wx + b.', R`J(w, b) = \frac1n\sum_{i=1}^n (w x_i + b - y_i)^2`],
      ['Partial derivative in b (chain rule: the inside changes by 1 when b grows by 1). Set it to 0.', R`\frac{\partial J}{\partial b} = \frac2n\sum (w x_i + b - y_i) = 0`],
      ['Split the sum and divide by n.', R`w\,\bar x + b - \bar y = 0 \;\Rightarrow\; b = \bar y - w\,\bar x`],
      ['Partial derivative in w (the inside changes by xᵢ when w grows by 1). Set it to 0.', R`\frac{\partial J}{\partial w} = \frac2n\sum (w x_i + b - y_i)\,x_i = 0`],
      ['Put b = ȳ − w x̄ inside.', R`\sum \big(w(x_i - \bar x) - (y_i - \bar y)\big)\,x_i = 0`],
      ['Because Σ(xᵢ − x̄) = 0, we may write (xᵢ − x̄) in place of xᵢ at the end.', R`w\sum (x_i - \bar x)^2 = \sum (x_i - \bar x)(y_i - \bar y)`],
      ['Divide.', R`w = \frac{S_{xy}}{S_{xx}},\qquad b = \bar y - w\,\bar x`]],
      tg: { title: '∂J/∂w = 0, ∂J/∂b = 0-la irundhu least squares', steps: [
        'ŷ = wx + b vechu loss ezhudhunga.',
        'b-la partial derivative (chain rule: b 1 yerunaa ulla irukuradhu 1 maarum). Adha 0 aakkunga.',
        'Sum-a pirichu n-aal divide pannunga.',
        'w-la partial derivative (w 1 yerunaa ulla irukuradhu xᵢ maarum). Adha 0 aakkunga.',
        'b = ȳ − w x̄-a ulla podunga.',
        'Σ(xᵢ − x̄) = 0 nadhaala, kadaisi xᵢ-ku badhila (xᵢ − x̄) ezhudhalaam.',
        'Divide pannunga.'] } },
    help: { say: 'Two unknowns, two equations: ∂J/∂b = 0 gives b once w is known; ∂J/∂w = 0 gives w. The result uses only means and two sums.',
      words: [['Normal equations', L2s('the two equations ∂J/∂w = 0 and ∂J/∂b = 0', '∂J/∂w = 0, ∂J/∂b = 0 rendu equations')], ['Mean point', L2s('(x̄, ȳ): the best line always passes through it', '(x̄, ȳ): best line eppovum idha vazhiya pogum')]],
      formula: [[R`S_{xy} = \sum (x_i - \bar x)(y_i - \bar y),\quad S_{xx} = \sum (x_i - \bar x)^2`, L2s('the two sums', 'rendu sums')]],
      symbols: [[T(R`\bar x`), L2s('mean of x', 'x-oda mean'), '8'], [T(R`\bar y`), L2s('mean of y', 'y-oda mean'), '17'], [T(R`S_{xy}`), L2s('co-variation of x and y', 'x, y serndha maatram'), '74'], [T(R`S_{xx}`), L2s('spread of x', 'x spread'), '40']],
      steps: [['Means of the rent table.', R`\bar x = 40/5 = 8,\quad \bar y = 85/5 = 17`], ['The two sums (next slide has the table).', R`S_{xy} = 74,\quad S_{xx} = 40`], ['Slope.', R`w = 74/40 = 1.85`], ['Intercept.', R`b = 17 - 1.85(8) = 17 - 14.8 = 2.2`], ['Check: the line passes through (8, 17).', R`1.85(8) + 2.2 = 17`]],
      answer: 'w = Sxy / Sxx = 1.85, b = ȳ − w x̄ = 2.2.',
      tg: { say: 'Rendu unknowns, rendu equations: ∂J/∂b = 0 w theriyum bodhu b kudukkum; ∂J/∂w = 0 w kudukkum. Result means-um rendu sums-um mattum use pannum.',
        steps: ['Rent table-oda means.', 'Rendu sums (adutha slide-la table).', 'Slope.', 'Intercept.', 'Check: line (8, 17) vazhiya pogudhu.'],
        answer: 'w = Sxy / Sxx = 1.85, b = ȳ − w x̄ = 2.2.' } },
    check: { q: 'The least-squares line always passes through which point?', opts: [['the origin (0, 0)', 'origin (0, 0)'], ['the mean point (x̄, ȳ)', 'mean point (x̄, ȳ)'], ['the first data point', 'first data point']], ans: 1,
      why: 'From ∂J/∂b = 0 we get b = ȳ − w x̄, i.e. ȳ = w x̄ + b: the point (x̄, ȳ) is on the line.', hint: 'Look at the formula for b.',
      tg: { q: 'Least-squares line eppovum endha point vazhiya pogum?', why: '∂J/∂b = 0-la irundhu b = ȳ − w x̄, adhaavadhu ȳ = w x̄ + b: (x̄, ȳ) line mela irukku.', hint: 'b-oda formula-va paarunga.' } } },

  { k: 'Worked example', t: 'Least squares by hand: the Chennai rent table', b: `
    <p>Exam style: make one row per flat and one column per quantity. Then the formulas only need the column sums.</p>
    ${LS_TABLE()}
    <ol class="pts">
      <li>Means: ${T(R`\bar x = \tfrac{40}{5} = 8,\ \ \bar y = \tfrac{85}{5} = 17`)}.</li>
      <li>Slope: ${T(R`w = \tfrac{S_{xy}}{S_{xx}} = \tfrac{74}{40} = 1.85`)} (Rs 1,850 more for every extra 100 sq ft).</li>
      <li>Intercept: ${T(R`b = 17 - 1.85 \times 8 = 17 - 14.8 = 2.2`)}. The line: ${T(R`\hat y = 1.85x + 2.2`)}.</li>
      <li>Predictions and residuals (last three columns): ${T(R`\sum e = 0`)} ✓, ${T(R`\text{SSE} = 1.10`)}, ${T(R`\text{MSE} = 1.10 / 5 = 0.22`)}.</li>
      <li>Goodness of fit (Topic 9, the <code>score</code> of a regressor): ${T(R`R^2 = 1 - \tfrac{\text{SSE}}{\sum (y - \bar y)^2} = 1 - \tfrac{1.10}{138} = 0.992`)}.</li>
      <li>Prediction for 900 sq ft: ${T(R`1.85 \times 9 + 2.2 = 18.85`)} → <b>Rs 18,850</b>. The broker's Rs 24,000 is about Rs 5,000 too high.</li>
    </ol>`,
    tb: `
    <p>Exam style: ovvoru flat-kkum oru row, ovvoru quantity-kkum oru column. Appuram formulas-ku column sums mattum podhum.</p>
    ${LS_TABLE()}
    <ol class="pts">
      <li>Means: ${T(R`\bar x = \tfrac{40}{5} = 8,\ \ \bar y = \tfrac{85}{5} = 17`)}.</li>
      <li>Slope: ${T(R`w = \tfrac{S_{xy}}{S_{xx}} = \tfrac{74}{40} = 1.85`)} (ovvoru extra 100 sq ft-kkum Rs 1,850 adhigam).</li>
      <li>Intercept: ${T(R`b = 17 - 1.85 \times 8 = 17 - 14.8 = 2.2`)}. Line: ${T(R`\hat y = 1.85x + 2.2`)}.</li>
      <li>Predictions, residuals (kadaisi moonu columns): ${T(R`\sum e = 0`)} ✓, ${T(R`\text{SSE} = 1.10`)}, ${T(R`\text{MSE} = 1.10 / 5 = 0.22`)}.</li>
      <li>Fit evlo nalladhu (Topic 9, regressor-oda <code>score</code>): ${T(R`R^2 = 1 - \tfrac{\text{SSE}}{\sum (y - \bar y)^2} = 1 - \tfrac{1.10}{138} = 0.992`)}.</li>
      <li>900 sq ft-ku prediction: ${T(R`1.85 \times 9 + 2.2 = 18.85`)} → <b>Rs 18,850</b>. Broker-oda Rs 24,000 kittatthatta Rs 5,000 adhigam.</li>
    </ol>`,
    help: { say: 'Fill the table column by column: deviations, their products and squares, sum each column, then divide.',
      formula: [[R`w = \frac{S_{xy}}{S_{xx}},\ b = \bar y - w\bar x`, L2s('least squares', 'least squares')], [R`R^2 = 1 - \frac{\text{SSE}}{\text{SST}}`, L2s('share of the spread of y explained by the line', 'line explain pannura y spread-oda pangu')]],
      symbols: [[T('SSE'), L2s('sum of squared residuals', 'squared residuals sum'), '1.10'], [T('SST'), L2s('Σ(y − ȳ)²: spread of y around its mean', 'Σ(y − ȳ)²: mean-a sutthi y spread'), '49 + 16 + 0 + 9 + 64 = 138']],
      steps: [['Deviations from the means (8, 17).', R`x - \bar x = -4, -2, 0, 2, 4;\quad y - \bar y = -7, -4, 0, 3, 8`], ['Products and squares.', R`28, 8, 0, 6, 32 \Rightarrow 74;\qquad 16, 4, 0, 4, 16 \Rightarrow 40`], ['w and b.', R`w = 1.85,\quad b = 2.2`], ['Residuals and MSE.', R`e = -0.4, 0.3, 0, 0.7, -0.6;\quad \text{MSE} = 1.10/5 = 0.22`], ['R² and the prediction.', R`R^2 = 1 - 1.10/138 = 0.992;\quad \hat y(9) = 18.85`]],
      answer: 'ŷ = 1.85x + 2.2, MSE = 0.22, R² = 0.992, rent for 900 sq ft ≈ Rs 18,850.',
      tg: { say: 'Table-a column column-aa fill pannunga: deviations, avanga products, squares, ovvoru column-um sum, appuram divide.',
        steps: ['Means (8, 17)-la irundhu deviations.', 'Products, squares.', 'w, b.', 'Residuals, MSE.', 'R², prediction.'],
        answer: 'ŷ = 1.85x + 2.2, MSE = 0.22, R² = 0.992, 900 sq ft-ku rent ≈ Rs 18,850.' } },
    check: { q: 'Marks vs study hours: x̄ = 3, ȳ = 64, Σ(x − x̄)(y − ȳ) = 75, Σ(x − x̄)² = 10. What is the slope w?', opts: ['7.5', '0.133', '64'], ans: 0,
      why: 'w = Sxy / Sxx = 75 / 10 = 7.5 marks per extra hour. (0.133 is 10/75, the formula upside down.) Then b = 64 − 7.5 × 3 = 41.5.', hint: 'Sxy on top, Sxx at the bottom.',
      tg: { q: 'Marks vs study hours: x̄ = 3, ȳ = 64, Σ(x − x̄)(y − ȳ) = 75, Σ(x − x̄)² = 10. Slope w enna?', why: 'w = Sxy / Sxx = 75 / 10 = 7.5 marks, ovvoru extra hour-kkum. (0.133 = 10/75, formula thalaikeezha.) Appuram b = 64 − 7.5 × 3 = 41.5.', hint: 'Mela Sxy, keezha Sxx.' } } },

  { k: 'New word', t: 'Gradient descent for linear regression', b: `
    ${wordBox('Gradient of the MSE', 'Least squares gives the answer in one formula, but only for a line. Logistic regression and neural networks have <b>no such formula</b>. So we start from any w and b and walk <b>downhill</b> on the loss, step by step (Topic 5).', `${T(R`\frac{\partial J}{\partial w} = \frac2n\sum_{i} e_i\,x_i,\qquad \frac{\partial J}{\partial b} = \frac2n\sum_i e_i,\qquad e_i = w x_i + b - y_i`)}`, 'The same loop as <code>train_line</code> in Topic 5 (the auto fare). Each pass over all the data is one <b>epoch</b>.', { plain: 'Least squares ore formula-la answer kudukkum, aanaa line-ku mattum. Logistic regression, neural networks-ku <b>appadi formula illa</b>. So endha w, b-layum start panni loss-la step by step <b>keezha</b> nadakkurom (Topic 5).', ml: 'Topic 5-la <code>train_line</code> (auto fare) adhe loop. Mottha data mela oru suthu = oru <b>epoch</b>.' })}
    <p>${L2s(`<b>Chain rule:</b> J is an average of ${T('e_i^2')}, and ${T('e_i = wx_i + b - y_i')} changes by ${T('x_i')} when w grows by 1 and by 1 when b grows by 1. So ${T(R`\partial (e_i^2)/\partial w = 2e_i x_i`)} and ${T(R`\partial (e_i^2)/\partial b = 2e_i`)}. Then update: ${T(R`w \leftarrow w - \eta\,\partial J/\partial w,\ \ b \leftarrow b - \eta\,\partial J/\partial b`)}.`, `<b>Chain rule:</b> J = ${T('e_i^2')}-oda average; w 1 yerunaa ${T('e_i = wx_i + b - y_i')} ${T('x_i')} maarum, b 1 yerunaa 1 maarum. So ${T(R`\partial (e_i^2)/\partial w = 2e_i x_i`)}, ${T(R`\partial (e_i^2)/\partial b = 2e_i`)}. Appuram update: ${T(R`w \leftarrow w - \eta\,\partial J/\partial w,\ \ b \leftarrow b - \eta\,\partial J/\partial b`)}.`)}</p>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="gdline"></div>
    <p>${L2s(`From w = b = 0 with η = 0.01 the MSE falls 316.6 → 66.87 → 14.53 → 3.554 in three steps. w zig-zags (3.016, 1.635, 2.266) while b creeps up slowly; after 1000 epochs w = 1.874, b = 1.981 (MSE 0.2253), and only after about 5000 epochs do we reach the least-squares answer 1.85 and 2.2. The next slide shows why, and the fix.`, `w = b = 0-la irundhu η = 0.01-la MSE moonu steps-la 316.6 → 66.87 → 14.53 → 3.554 kuraiyudhu. w zig-zag pannudhu (3.016, 1.635, 2.266), b mella mella yerudhu; 1000 epochs-ku appuram w = 1.874, b = 1.981 (MSE 0.2253); kittatthatta 5000 epochs-ku appuram dhaan least-squares answer 1.85, 2.2 varudhu. Yen, adhukku fix enna nu adutha slide.`)}</p>`,
    help: { say: 'Gradient descent needs only the two partial derivatives. They are averages over the data of 2e·x and 2e. The update moves against them.',
      words: [['Epoch', L2s('one pass over all the training data', 'mottha training data mela oru suthu')], ['Batch gradient descent', L2s('use all n points for every step', 'ovvoru step-kkum ella n points-um use')]],
      formula: [[R`\frac{\partial J}{\partial w} = \frac2n\sum e_i x_i,\ \ \frac{\partial J}{\partial b} = \frac2n\sum e_i`, L2s('gradients of the MSE', 'MSE gradients')], [R`w \leftarrow w - \eta\frac{\partial J}{\partial w}`, L2s('update', 'update')]],
      steps: [['Residuals at w = b = 0: every prediction is 0.', R`e = -10, -13, -17, -20, -25`], ['Sum of e·x and of e.', R`\sum e x = -40 - 78 - 136 - 200 - 300 = -754,\quad \sum e = -85`], ['Gradients (n = 5).', R`\frac{\partial J}{\partial w} = \tfrac25(-754) = -301.6,\quad \frac{\partial J}{\partial b} = \tfrac25(-85) = -34`], ['Update with η = 0.01.', R`w = 0 + 3.016 = 3.016,\quad b = 0 + 0.34 = 0.34`], ['New loss.', R`J = 66.87\ (\text{was } 316.6)`]],
      answer: 'After one step: w = 3.016, b = 0.34; the MSE falls from 316.6 to 66.87.',
      tg: { say: 'Gradient descent-ku rendu partial derivatives mattum podhum. Avai data mela 2e·x, 2e-oda averages. Update avangalukku ethira nagarum.',
        steps: ['w = b = 0-la residuals: ella prediction-um 0.', 'e·x sum, e sum.', 'Gradients (n = 5).', 'η = 0.01-oda update.', 'Pudhu loss.'],
        answer: 'Oru step-ku appuram: w = 3.016, b = 0.34; MSE 316.6-la irundhu 66.87.' } },
    check: { q: 'At w = b = 0 every residual on the rent data is negative (the line is below all points). What is the sign of ∂J/∂b = (2/n)Σe, and what happens to b?', opts: [['positive, so b goes down', 'positive, so b kuraiyum'], ['negative, so b goes up', 'negative, so b yerum'], ['zero, so b stays', 'zero, so b appadiye']], ans: 1,
      why: 'All e < 0, so their sum is negative: ∂J/∂b = −34. b ← b − η(−34) = b + 0.34: the line moves up towards the points.', hint: 'Minus a negative number is a plus.',
      tg: { q: 'w = b = 0-la rent data-la ella residual-um negative (line ella points-kkum keezha). ∂J/∂b = (2/n)Σe-oda sign enna, b-ku enna aagum?', why: 'Ella e < 0, so sum negative: ∂J/∂b = −34. b ← b − η(−34) = b + 0.34: line points pakkam mela nagarudhu.', hint: 'Negative-a kazhichaa plus.' } } },

  { k: 'Step 3 of the theory', t: 'The learning rate and feature scaling', b: `
    <p><b>Raw x (hundreds of sq ft), 1000 epochs from w = b = 0:</b></p>
    ${RAW_TABLE(true)}
    <ul class="pts">
      <li>The loss is a <b>long thin valley</b>: very steep in the w direction (x is around 8, so ${T(R`\partial J/\partial w`)} is big) and almost flat in the b direction. A learning rate big enough for b is too big for w. Above ${T(R`\eta \approx 0.0137`)} it diverges; below it, b crawls.</li>
      <li>With the area in <b>plain sq ft</b> (400 … 1200) it is far worse: η = 0.01 gives MSE ${T(R`6.5 \times 10^{10}`)} after one step (OverflowError soon after).</li>
    </ul>
    <p><b>The fix: standardise the feature</b> ${T(R`z = \frac{x - \mu}{\sigma}`)}, here ${T(R`\mu = 8,\ \sigma = \sqrt{40/5} = 2.828`)}, so z = −1.414, −0.707, 0, 0.707, 1.414 (mean 0, spread 1). Train on z, then convert back: ${T(R`w = \frac{w_s}{\sigma},\ b = b_s - \frac{w_s\,\mu}{\sigma}`)}.</p>
    ${SCALED_TABLE(true)}
    <div class="remember">On the scaled data each weight moves towards its best value by the factor ${T(R`(1 - 2\eta)`)} per epoch: <b>exactly</b> Topic 5's ${T(R`(w-3)^2`)} picture, with the same safe range ${T(R`0 < \eta < 1`)}. About <b>50 epochs instead of 5000</b>. Always scale features before gradient descent (scikit-learn: <code>StandardScaler</code>).</div>`,
    tb: `
    <p><b>Raw x (nooru sq ft), w = b = 0-la irundhu 1000 epochs:</b></p>
    ${RAW_TABLE(false)}
    <ul class="pts">
      <li>Loss oru <b>neelamaana olliyaana pallatthaakku (valley)</b>: w direction-la romba saivu (x kittatthatta 8, so ${T(R`\partial J/\partial w`)} periyadhu), b direction-la kittatthatta flat. b-ku podhumaana periya learning rate w-ku romba periyadhu. ${T(R`\eta \approx 0.0137`)}-ku mela diverge; keezha b oorndhu pogum.</li>
      <li>Area-va <b>plain sq ft</b>-la (400 … 1200) vechaa innum mosam: η = 0.01 oru step-laye MSE ${T(R`6.5 \times 10^{10}`)} (konja neratthula OverflowError).</li>
    </ul>
    <p><b>Fix: feature-a standardise pannunga</b> ${T(R`z = \frac{x - \mu}{\sigma}`)}, inga ${T(R`\mu = 8,\ \sigma = \sqrt{40/5} = 2.828`)}, so z = −1.414, −0.707, 0, 0.707, 1.414 (mean 0, spread 1). z-la train panni thirumba maathunga: ${T(R`w = \frac{w_s}{\sigma},\ b = b_s - \frac{w_s\,\mu}{\sigma}`)}.</p>
    ${SCALED_TABLE(false)}
    <div class="remember">Scaled data-la ovvoru weight-um ovvoru epoch-um ${T(R`(1 - 2\eta)`)} factor-aal best value pakkam nagarum: Topic 5-oda ${T(R`(w-3)^2`)} picture <b>sariyaa adhe</b>, adhe safe range ${T(R`0 < \eta < 1`)}. <b>5000-ku badhila kittatthatta 50 epochs</b>. Gradient descent-ku munnaadi eppovum features-a scale pannunga (scikit-learn: <code>StandardScaler</code>).</div>`,
    help: { say: 'One learning rate must suit every weight. If the features have very different sizes, no single η works well. Scaling makes every direction of the bowl equally steep.',
      words: [['Standardise', L2s('subtract the mean, divide by the standard deviation', 'mean-a kazhichu standard deviation-aal divide')], ['Diverge', L2s('every step overshoots more; the loss grows', 'ovvoru step-um innum adhigama thaandum; loss yerum')]],
      formula: [[R`z = \frac{x - \mu}{\sigma}`, L2s('standardisation', 'standardisation')], [R`w = \frac{w_s}{\sigma},\quad b = b_s - \frac{w_s\mu}{\sigma}`, L2s('back to the original units', 'original units-ku thirumba')]],
      symbols: [[T(R`\mu`), L2s('mean of x', 'x mean'), '8'], [T(R`\sigma`), L2s('standard deviation of x (divide by n)', 'x-oda standard deviation (n-aal divide)'), '2.828'], [T('w_s, b_s'), L2s('weights learnt on z', 'z-la learn aana weights'), '5.233, 17']],
      steps: [['Scale x.', R`z = \tfrac{x - 8}{2.828} = -1.414, -0.707, 0, 0.707, 1.414`], ['One step from 0 with η = 0.1: residuals are −y.', R`\frac{\partial J}{\partial w_s} = -\tfrac25\sum y z = -\tfrac25(26.163) = -10.465,\quad \frac{\partial J}{\partial b_s} = -34`], ['Update.', R`w_s = 1.0465,\quad b_s = 3.4\quad (\text{MSE } 202.7)`], ['After 50 epochs.', R`w_s = 5.233,\quad b_s = 17`], ['Convert back.', R`w = \tfrac{5.233}{2.828} = 1.85,\quad b = 17 - 1.85 \times 8 = 2.2`]],
      answer: 'Scaled: η = 0.1 reaches w = 1.85, b = 2.2 in about 50 epochs; raw needs about 5000, and plain sq ft diverges.',
      tg: { say: 'Ore learning rate ella weights-kkum suit aaganum. Features size romba vera verayaa irundhaa endha ore η-um nallaa work aagaadhu. Scaling kinnatthoda ella direction-ayum same saivu aakkum.',
        steps: ['x-a scale pannunga.', 'η = 0.1-la 0-la irundhu oru step: residuals = −y.', 'Update.', '50 epochs-ku appuram.', 'Thirumba maathunga.'],
        answer: 'Scaled: η = 0.1 kittatthatta 50 epochs-la w = 1.85, b = 2.2 varum; raw-ku kittatthatta 5000 venum, plain sq ft diverge aagum.' } },
    check: { q: 'The area is in plain sq ft (400 to 1200) and gradient descent with η = 0.01 gives OverflowError. What is the best fix?', opts: [['run more epochs', 'innum adhiga epochs'], ['standardise the feature (or use a much smaller η)', 'feature-a standardise pannunga (illa romba chinna η)'], ['remove the bias b', 'bias b-a eduthudunga']], ans: 1,
      why: 'Big x values make ∂J/∂w huge, so every step overshoots. Scaling x to mean 0 and spread 1 lets η = 0.1 work; more epochs only make the explosion bigger.', hint: 'The size of x multiplies the gradient in w.',
      tg: { q: 'Area plain sq ft-la (400 to 1200), η = 0.01 gradient descent OverflowError kudukkudhu. Best fix enna?', why: 'Periya x values ∂J/∂w-a romba periyadha aakkum, so ovvoru step-um thaandum. x-a mean 0, spread 1-ku scale panna η = 0.1 work aagum; adhiga epochs explosion-a innum periyadha aakkum.', hint: 'x-oda size w gradient-a multiply pannum.' } } },

  { k: 'New word', t: 'Logistic regression: an S-curve for yes / no', b: `
    ${wordBox('Logistic regression', 'For a yes / no answer we want a <b>probability</b> between 0 and 1. Compute the same score as before, z = wx + b, then squash it with the <b>sigmoid</b> (Topic 5). If the probability is at least 0.5, answer "yes" (1); otherwise "no" (0).', `${T(R`p = P(y = 1 \mid x) = \sigma(wx + b) = \frac{1}{1 + e^{-(wx + b)}}`)}. Predict 1 when ${T(R`p \ge 0.5 \iff z \ge 0 \iff x \ge -b/w`)} (for w &gt; 0): the <b>decision boundary</b>.`, 'A classifier (Topic 8) that also says how sure it is. It is one artificial neuron with a sigmoid activation (Topics 35–36).', { plain: 'Yes / no answer-ku 0-kkum 1-kkum naduvula oru <b>probability</b> venum. Munnaadi maadhiriye score z = wx + b kandupidichu, adha <b>sigmoid</b>-aal (Topic 5) squash pannunga. Probability 0.5 illa adhukku mela-na "yes" (1); illaatti "no" (0).', ml: 'Evlo sure nu-um sollura oru classifier (Topic 8). Idhu sigmoid activation irukura oru artificial neuron (Topics 35–36).' })}
    <p>${L2s(`<b>Why not a straight line?</b> Least squares on the pass (1) / fail (0) data gives ${T(R`\hat y = 0.2x - 0.2`)}: −0.2 for 0 hours and 1.4 for 8 hours. These are not probabilities, and one student who studies 15 hours would tilt the whole line. The sigmoid stays inside (0, 1) whatever z is.`, `<b>Yen straight line illa?</b> Pass (1) / fail (0) data-la least squares ${T(R`\hat y = 0.2x - 0.2`)} kudukkum: 0 hours-ku −0.2, 8 hours-ku 1.4. Idhu probabilities illa; 15 hours padikkura oru student mottha line-ayum saaichidum. z enna irundhaalum sigmoid (0, 1)-kulla dhaan irukkum.`)}</p>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="sigmoid"></div>
    <table class="t"><tr><th>z</th><th>−4</th><th>−2</th><th>−1</th><th>0</th><th>1</th><th>2</th><th>4</th></tr><tr><th>σ(z)</th><td>0.018</td><td>0.119</td><td>0.269</td><td><b>0.5</b></td><td>0.731</td><td>0.881</td><td>0.982</td></tr></table>
    <p>${L2s(`Trained on the six students (next slides): ${T(R`w = 1.214,\ b = -4.249`)}. Boundary ${T(R`x = 4.249 / 1.214 = 3.5`)} hours: study 3.5 hours or more and the model says pass.`, `Aaru students-la train panna (adutha slides): ${T(R`w = 1.214,\ b = -4.249`)}. Boundary ${T(R`x = 4.249 / 1.214 = 3.5`)} hours: 3.5 hours illa adhukku mela padichaa model pass nu sollum.`)}</p>`,
    help: { say: 'Same score z = wx + b as the line, then σ turns it into a probability. z = 0 gives exactly 0.5: that x is the decision boundary.',
      words: [['Sigmoid', L2s('1 / (1 + e^(−z)): an S-curve from 0 to 1', '1 / (1 + e^(−z)): 0-la irundhu 1 varaikkum S-curve')], ['Probability p', L2s('the model\'s belief that the answer is 1', 'answer 1 nu model-oda nambikkai')], ['Decision boundary', L2s('where p = 0.5, i.e. z = 0', 'p = 0.5, adhaavadhu z = 0 aagura idam')]],
      formula: [[R`p = \sigma(wx + b)`, L2s('logistic regression', 'logistic regression')], [R`x^* = -b / w`, L2s('decision boundary (one feature)', 'decision boundary (ore feature)')]],
      symbols: [[T('w'), L2s('weight', 'weight'), '1.214'], [T('b'), L2s('bias', 'bias'), '−4.249'], [T('x'), L2s('hours studied', 'padicha hours'), '4.5']],
      steps: [['Score for 4.5 hours.', R`z = 1.214(4.5) - 4.249 = 1.214`], ['Exponential.', R`e^{-1.214} = 0.297`], ['Probability.', R`p = 1/1.297 = 0.771`], ['Class.', R`0.771 \ge 0.5 \Rightarrow \text{pass}`], ['Boundary.', R`z = 0 \iff x = 4.249/1.214 = 3.5`]],
      answer: 'P(pass | 4.5 h) = 0.771 → pass; the boundary is 3.5 hours.',
      tg: { say: 'Line-oda adhe score z = wx + b, appuram σ adha probability-aa maathum. z = 0 sariyaa 0.5 kudukkum: andha x dhaan decision boundary.',
        steps: ['4.5 hours-ku score.', 'Exponential.', 'Probability.', 'Class.', 'Boundary.'],
        answer: 'P(pass | 4.5 h) = 0.771 → pass; boundary 3.5 hours.' } },
    check: { q: 'A logistic model has w = 2 and b = −6. Where is its decision boundary (p = 0.5)?', opts: ['x = 3', 'x = −3', 'x = 0.5'], ans: 0,
      why: 'p = 0.5 exactly when z = 0: 2x − 6 = 0, so x = 3. Students above 3 hours get p > 0.5.', hint: 'Set z = wx + b = 0 and solve for x.',
      tg: { q: 'Oru logistic model-ku w = 2, b = −6. Adhoda decision boundary (p = 0.5) enga?', why: 'z = 0 aanaa sariyaa p = 0.5: 2x − 6 = 0, so x = 3. 3 hours-ku mela p > 0.5.', hint: 'z = wx + b = 0 vechu x-a solve pannunga.' } } },

  { k: 'Step 4 of the theory', t: 'Log-loss and its gradient (p − y)·x', b: `
    <div class="fbox">${tex(R`L(y, p) = -\big[\,y\ln p + (1 - y)\ln(1 - p)\,\big] = \begin{cases} -\ln p & y = 1 \\ -\ln(1 - p) & y = 0 \end{cases}`)}</div>
    ${LOSS_TABLE(true)}
    <ul class="pts">
      <li>The <b>log-loss</b> (binary cross-entropy) is small when the model gives a high probability to the <b>true</b> class, and very large when it is <b>confidently wrong</b> (p = 0.01 for a student who passed: 4.61). Squared error would give only 0.98 there.</li>
      <li>Why not MSE? With the sigmoid inside, the MSE is not a nice bowl, and its gradient carries the factor ${T(R`p(1-p)`)}, which is almost 0 when the model is confidently wrong, so learning stalls exactly when it is needed. The log-loss is a bowl (convex) and that factor cancels.</li>
      <li>We use the <b>natural log</b> ln (Python <code>math.log</code>), as scikit-learn does. The loss of the data set is the mean ${T(R`J = \frac1n\sum L(y_i, p_i)`)}.</li>
    </ul>
    <div class="fbox">${tex(R`\frac{\partial J}{\partial w} = \frac1n\sum_i (p_i - y_i)\,x_i,\qquad \frac{\partial J}{\partial b} = \frac1n\sum_i (p_i - y_i)`)}</div>
    <p>The <b>same shape</b> as linear regression (error × input), with the error now ${T(R`p - y`)}. Press the derivation below.</p>`,
    tb: `
    <div class="fbox">${tex(R`L(y, p) = -\big[\,y\ln p + (1 - y)\ln(1 - p)\,\big] = \begin{cases} -\ln p & y = 1 \\ -\ln(1 - p) & y = 0 \end{cases}`)}</div>
    ${LOSS_TABLE(false)}
    <ul class="pts">
      <li><b>Log-loss</b> (binary cross-entropy): <b>unmai</b> class-ku model adhiga probability kudutthaa chinnadhu; <b>romba confident-aa thappu</b> sonnaa romba periyadhu (pass aana student-ku p = 0.01: 4.61). Squared error anga 0.98 dhaan kudukkum.</li>
      <li>Yen MSE illa? Sigmoid ulla irundhaa MSE nalla kinnam illa, adhoda gradient-la ${T(R`p(1-p)`)} factor irukku; model confident-aa thappu sollum bodhu adhu kittatthatta 0, so learning venum-ngura neratthula nikkidum. Log-loss oru kinnam (convex), andha factor cancel aagidum.</li>
      <li>Scikit-learn maadhiriye <b>natural log</b> ln (Python <code>math.log</code>) use pannrom. Data set-oda loss = mean ${T(R`J = \frac1n\sum L(y_i, p_i)`)}.</li>
    </ul>
    <div class="fbox">${tex(R`\frac{\partial J}{\partial w} = \frac1n\sum_i (p_i - y_i)\,x_i,\qquad \frac{\partial J}{\partial b} = \frac1n\sum_i (p_i - y_i)`)}</div>
    <p>Linear regression-oda <b>adhe shape</b> (error × input); ippo error = ${T(R`p - y`)}. Keezha derivation-a press pannunga.</p>`,
    derive: { title: 'Gradient of the log-loss (chain rule)', steps: [
      ['Three links: z = wx + b, then p = σ(z), then L(p). Chain rule.', R`\frac{\partial L}{\partial w} = \frac{\partial L}{\partial p}\cdot\frac{\partial p}{\partial z}\cdot\frac{\partial z}{\partial w}`],
      ['Outer link: differentiate L = −y ln p − (1 − y) ln(1 − p) in p.', R`\frac{\partial L}{\partial p} = -\frac{y}{p} + \frac{1 - y}{1 - p}`],
      ['Middle link: slope of the sigmoid (Topic 5).', R`\frac{\partial p}{\partial z} = p\,(1 - p)`],
      ['Multiply the two: the p(1 − p) cancels the fractions.', R`\Big(-\frac{y}{p} + \frac{1-y}{1-p}\Big)p(1-p) = -y(1 - p) + (1 - y)p = p - y`],
      ['Inner link: z = wx + b.', R`\frac{\partial z}{\partial w} = x,\qquad \frac{\partial z}{\partial b} = 1`],
      ['One example.', R`\frac{\partial L}{\partial w} = (p - y)\,x,\qquad \frac{\partial L}{\partial b} = p - y`],
      ['Average over n examples and step downhill.', R`w \leftarrow w - \frac{\eta}{n}\sum (p_i - y_i)x_i,\quad b \leftarrow b - \frac{\eta}{n}\sum (p_i - y_i)`]],
      tg: { title: 'Log-loss gradient (chain rule)', steps: [
        'Moonu links: z = wx + b, appuram p = σ(z), appuram L(p). Chain rule.',
        'Outer link: L = −y ln p − (1 − y) ln(1 − p)-a p-la differentiate pannunga.',
        'Middle link: sigmoid slope (Topic 5).',
        'Rendaiyum multiply: p(1 − p) fractions-a cancel pannidum.',
        'Inner link: z = wx + b.',
        'Oru example.',
        'n examples mela average panni keezha step.'] } },
    help: { say: 'Log-loss punishes confident wrong answers hard. Its gradient is simply (p − y) times the input: the sigmoid slope cancels.',
      words: [['Log-loss / binary cross-entropy', L2s('−ln of the probability given to the true class', 'unmai class-ku kudutha probability-oda −ln')], ['Convex', L2s('bowl-shaped: one bottom, no traps', 'kinnam shape: ore adi, trap illa')]],
      formula: [[R`L = -[y\ln p + (1-y)\ln(1-p)]`, L2s('log-loss of one example', 'oru example log-loss')], [R`\frac{\partial L}{\partial w} = (p - y)x`, L2s('its gradient', 'adhoda gradient')]],
      symbols: [[T('y'), L2s('true class, 0 or 1', 'unmai class, 0 illa 1'), '1'], [T('p'), L2s('predicted probability of class 1', 'class 1-oda predict panna probability'), '0.1'], [T(R`\ln`), L2s('natural log (base e)', 'natural log (base e)'), 'math.log']],
      steps: [['y = 1, p = 0.9 (confident and right).', R`L = -\ln 0.9 = 0.105`], ['y = 1, p = 0.1 (confident and wrong).', R`L = -\ln 0.1 = 2.303`], ['y = 0, p = 0.1 (right: p is the chance of class 1).', R`L = -\ln(1 - 0.1) = 0.105`], ['Gradient for x = 2, y = 1, p = 0.5.', R`(p - y)x = (0.5 - 1)(2) = -1,\quad p - y = -0.5`]],
      answer: 'Right and sure: small loss (0.105); wrong and sure: big loss (2.303); gradient = (p − y)·x.',
      tg: { say: 'Log-loss confident-aana thappu answers-a kadumaiyaa thandikkum. Adhoda gradient simple-aa (p − y) × input: sigmoid slope cancel aagidum.',
        steps: ['y = 1, p = 0.9 (confident, sari).', 'y = 1, p = 0.1 (confident, thappu).', 'y = 0, p = 0.1 (sari: p = class 1-oda chance).', 'x = 2, y = 1, p = 0.5-ku gradient.'],
        answer: 'Sari, sure: chinna loss (0.105); thappu, sure: periya loss (2.303); gradient = (p − y)·x.' } },
    check: { q: 'The true answer is y = 1. Which prediction gets the biggest log-loss?', opts: ['p = 0.9', 'p = 0.5', 'p = 0.01'], ans: 2,
      why: '−ln 0.9 = 0.105, −ln 0.5 = 0.693, −ln 0.01 = 4.605. Being sure of the wrong answer is punished most.', hint: 'Loss = −ln p when y = 1; ln of a tiny number is very negative.',
      tg: { q: 'Unmai answer y = 1. Endha prediction-ku romba periya log-loss?', why: '−ln 0.9 = 0.105, −ln 0.5 = 0.693, −ln 0.01 = 4.605. Thappaana answer-la sure-aa irundhaa dhaan adhiga thandanai.', hint: 'y = 1-na loss = −ln p; romba chinna number-oda ln romba negative.' } } },

  { k: 'Worked example', t: 'Logistic regression by hand: one step, then the confusion matrix', b: `
    <p><b>A. One training step on one student</b> (exam style): x = 2 hours, passed (y = 1). Start w = 0.5, b = −1, learning rate η = 0.5.</p>
    <ol class="pts">
      <li>Score and probability: ${T(R`z = 0.5(2) - 1 = 0,\ \ p = \sigma(0) = 0.5`)}; loss ${T(R`-\ln 0.5 = 0.6931`)}.</li>
      <li>Gradients: ${T(R`\partial L/\partial w = (p - y)x = (0.5 - 1)(2) = -1,\ \ \partial L/\partial b = p - y = -0.5`)}.</li>
      <li>Update: ${T(R`w = 0.5 - 0.5(-1) = 1.0,\ \ b = -1 - 0.5(-0.5) = -0.75`)}.</li>
      <li>Check: ${T(R`z = 1.0(2) - 0.75 = 1.25,\ p = 0.7773`)}, loss ${T(R`-\ln 0.7773 = 0.2519`)}: down from 0.6931 ✓.</li>
    </ol>
    <p><b>B. The trained model on all six students</b> (w = 1.214, b = −4.249, from 2000 epochs of gradient descent with η = 0.5):</p>
    ${STU_TABLE(true)}
    <table class="t" style="max-width:420px"><tr><th></th><th>predicted pass (1)</th><th>predicted fail (0)</th></tr><tr><th>actually pass</th><td>TP = 2</td><td>FN = 1</td></tr><tr><th>actually fail</th><td>FP = 1</td><td>TN = 2</td></tr></table>
    <p>Topic 9's measures: accuracy ${T(R`\tfrac{2 + 2}{6} = 0.667`)}, precision ${T(R`\tfrac{2}{2 + 1} = 0.667`)}, recall ${T(R`\tfrac{2}{2 + 1} = 0.667`)}, F1 = 0.667. The two mistakes are the students nearest the boundary (3 and 4 hours): no S-curve in one variable can get both right, because the student with 3 hours passed and the one with 4 hours failed.</p>`,
    tb: `
    <p><b>A. Oru student mela oru training step</b> (exam style): x = 2 hours, pass (y = 1). Start w = 0.5, b = −1, learning rate η = 0.5.</p>
    <ol class="pts">
      <li>Score, probability: ${T(R`z = 0.5(2) - 1 = 0,\ \ p = \sigma(0) = 0.5`)}; loss ${T(R`-\ln 0.5 = 0.6931`)}.</li>
      <li>Gradients: ${T(R`\partial L/\partial w = (p - y)x = (0.5 - 1)(2) = -1,\ \ \partial L/\partial b = p - y = -0.5`)}.</li>
      <li>Update: ${T(R`w = 0.5 - 0.5(-1) = 1.0,\ \ b = -1 - 0.5(-0.5) = -0.75`)}.</li>
      <li>Check: ${T(R`z = 1.0(2) - 0.75 = 1.25,\ p = 0.7773`)}, loss ${T(R`-\ln 0.7773 = 0.2519`)}: 0.6931-la irundhu kuraindhadhu ✓.</li>
    </ol>
    <p><b>B. Aaru students mela train aana model</b> (w = 1.214, b = −4.249; η = 0.5-la 2000 epochs gradient descent):</p>
    ${STU_TABLE(false)}
    <table class="t" style="max-width:420px"><tr><th></th><th>predict pass (1)</th><th>predict fail (0)</th></tr><tr><th>unmaiyila pass</th><td>TP = 2</td><td>FN = 1</td></tr><tr><th>unmaiyila fail</th><td>FP = 1</td><td>TN = 2</td></tr></table>
    <p>Topic 9 measures: accuracy ${T(R`\tfrac{2 + 2}{6} = 0.667`)}, precision ${T(R`\tfrac{2}{2 + 1} = 0.667`)}, recall ${T(R`\tfrac{2}{2 + 1} = 0.667`)}, F1 = 0.667. Rendu thappugalum boundary-ku romba kitta irukura students (3, 4 hours): ore variable-la endha S-curve-um rendaiyum sari pannaadhu, yenna 3 hours student pass, 4 hours student fail.</p>`,
    help: { say: 'Exam recipe for one step: z → p → loss → gradients (p − y)x and p − y → update → new p and loss. To evaluate, turn every p into a class with 0.5 and fill the confusion matrix.',
      formula: [[R`w \leftarrow w - \eta(p - y)x,\quad b \leftarrow b - \eta(p - y)`, L2s('one-example update', 'oru example update')], [R`\text{accuracy} = \frac{TP + TN}{n}`, L2s('Topic 9', 'Topic 9')]],
      symbols: [[T('TP, TN'), L2s('right predictions of pass / fail', 'pass / fail sari prediction'), '2, 2'], [T('FP, FN'), L2s('fail called pass / pass called fail', 'fail-a pass nu / pass-a fail nu'), '1, 1']],
      steps: [['Forward pass.', R`z = 0,\ p = 0.5,\ L = 0.6931`], ['Gradients.', R`(0.5 - 1)(2) = -1,\quad 0.5 - 1 = -0.5`], ['Update (η = 0.5).', R`w = 1.0,\quad b = -0.75`], ['New loss.', R`z = 1.25,\ p = 0.7773,\ L = 0.2519`], ['Trained model: classes with p ≥ 0.5.', R`\hat y = 0, 0, 0, 1, 1, 1\ \text{vs}\ y = 0, 0, 1, 0, 1, 1`], ['Confusion matrix and accuracy.', R`TP = 2,\ TN = 2,\ FP = 1,\ FN = 1;\ \text{acc} = 4/6 = 0.667`]],
      answer: 'One step: w = 1.0, b = −0.75, loss 0.6931 → 0.2519. Trained model: accuracy 0.667, mean log-loss 0.413.',
      tg: { say: 'Oru step-ku exam recipe: z → p → loss → gradients (p − y)x, p − y → update → pudhu p, loss. Evaluate panna ovvoru p-ayum 0.5 vechu class-aa maathi confusion matrix fill pannunga.',
        steps: ['Forward pass.', 'Gradients.', 'Update (η = 0.5).', 'Pudhu loss.', 'Train aana model: p ≥ 0.5 vechu classes.', 'Confusion matrix, accuracy.'],
        answer: 'Oru step: w = 1.0, b = −0.75, loss 0.6931 → 0.2519. Train aana model: accuracy 0.667, mean log-loss 0.413.' } },
    check: { q: 'Student 4 (4 hours) failed, but the model says pass (p = 0.647). Which cell of the confusion matrix is this?', opts: [['true positive', 'true positive'], ['false positive', 'false positive'], ['false negative', 'false negative']], ans: 1,
      why: 'The model said "positive" (pass) and it is false: a false positive. Student 3 is the false negative.', hint: 'The second word is what the model said; the first says whether it was right.',
      tg: { q: 'Student 4 (4 hours) fail, aanaa model pass nu solludhu (p = 0.647). Idhu confusion matrix-la endha cell?', why: 'Model "positive" (pass) nu sonnadhu, adhu thappu: false positive. Student 3 false negative.', hint: 'Rendaavadhu word model sonnadhu; modhal word adhu sariyaa nu sollum.' } } },

  { k: 'In Python', t: 'scikit-learn: the same numbers in a few lines', b: `
    <pre class="cb">${escC(PY_SK)}</pre>
    <table class="t"><tr><th></th><th>from scratch (this topic)</th><th>scikit-learn</th></tr>
      <tr><td>line w, b</td><td>1.85, 2.2 (least squares)</td><td><code>coef_</code> [1.85], <code>intercept_</code> 2.2</td></tr>
      <tr><td>fit of the line</td><td>R² = 0.992</td><td><code>lin.score(X, y)</code> = 0.992 (R² for a regressor)</td></tr>
      <tr><td>logistic w, b</td><td>1.214, −4.249 (gradient descent)</td><td><code>coef_</code> [[1.214]], <code>intercept_</code> [−4.249]</td></tr>
      <tr><td>P(pass | 4.5 h)</td><td>0.771</td><td><code>predict_proba</code> → [0.229, 0.771] (columns: class 0, class 1)</td></tr>
      <tr><td>accuracy</td><td>4 / 6 = 0.667</td><td><code>log.score(H, p)</code> = 0.667 (accuracy for a classifier)</td></tr></table>
    <ul class="pts">
      <li><b>X must be 2-D</b>: one row per example, one column per feature, so <code>[[4], [6], …]</code>, not <code>[4, 6, …]</code>.</li>
      <li><code>LogisticRegression</code> adds a <b>penalty</b> on big weights by default (C = 1.0), which gives w = 0.767, b = −2.685 here. A very large C (1e6) switches it almost off, so the numbers match our gradient descent. (Penalties come later in the course.)</li>
      <li><code>LinearRegression</code> solves least squares exactly (no learning rate). For gradient descent on big data, scikit-learn has <code>SGDRegressor</code> / <code>SGDClassifier</code>.</li>
    </ul>`,
    tb: `
    <pre class="cb">${escC(PY_SK)}</pre>
    <table class="t"><tr><th></th><th>scratch-la irundhu (indha topic)</th><th>scikit-learn</th></tr>
      <tr><td>line w, b</td><td>1.85, 2.2 (least squares)</td><td><code>coef_</code> [1.85], <code>intercept_</code> 2.2</td></tr>
      <tr><td>line fit</td><td>R² = 0.992</td><td><code>lin.score(X, y)</code> = 0.992 (regressor-ku R²)</td></tr>
      <tr><td>logistic w, b</td><td>1.214, −4.249 (gradient descent)</td><td><code>coef_</code> [[1.214]], <code>intercept_</code> [−4.249]</td></tr>
      <tr><td>P(pass | 4.5 h)</td><td>0.771</td><td><code>predict_proba</code> → [0.229, 0.771] (columns: class 0, class 1)</td></tr>
      <tr><td>accuracy</td><td>4 / 6 = 0.667</td><td><code>log.score(H, p)</code> = 0.667 (classifier-ku accuracy)</td></tr></table>
    <ul class="pts">
      <li><b>X 2-D-aa irukkanum</b>: ovvoru example-kkum oru row, ovvoru feature-kkum oru column, so <code>[[4], [6], …]</code>, <code>[4, 6, …]</code> illa.</li>
      <li><code>LogisticRegression</code> default-aa periya weights mela oru <b>penalty</b> podum (C = 1.0); inga adhu w = 0.767, b = −2.685 kudukkum. Romba periya C (1e6) adha kittatthatta off pannum, appo namma gradient descent numbers match aagum. (Penalties course-la appuram varum.)</li>
      <li><code>LinearRegression</code> least squares-a exact-aa solve pannum (learning rate illa). Periya data-la gradient descent-ku scikit-learn-la <code>SGDRegressor</code> / <code>SGDClassifier</code> irukku.</li>
    </ul>`,
    help: { say: 'fit learns w and b; coef_ and intercept_ show them; predict gives ŷ or a class; predict_proba gives the probabilities; score gives R² (regressor) or accuracy (classifier).',
      words: [['coef_', L2s('the learnt weights w', 'learn aana weights w')], ['intercept_', L2s('the learnt bias b', 'learn aana bias b')], ['predict_proba', L2s('probability of each class, one column per class', 'ovvoru class-oda probability, class-ku oru column')], ['C', L2s('inverse strength of the penalty: big C = weak penalty', 'penalty strength-oda inverse: periya C = weak penalty')]],
      steps: [['Fit the line and read it.', R`\texttt{coef\_} = 1.85,\ \texttt{intercept\_} = 2.2`], ['Predict 900 sq ft.', R`1.85(9) + 2.2 = 18.85`], ['Fit the logistic model with C = 1e6.', R`w \approx 1.214,\ b \approx -4.249`], ['Probabilities for 4.5 hours.', R`[1 - 0.771,\ 0.771] = [0.229,\ 0.771]`]],
      answer: 'scikit-learn reproduces the hand numbers: 1.85, 2.2, R² 0.992; 1.214, −4.249, P(pass) 0.771, accuracy 0.667.',
      tg: { say: 'fit w, b-a learn pannum; coef_, intercept_ avangala kaattum; predict ŷ illa class kudukkum; predict_proba probabilities kudukkum; score R² (regressor) illa accuracy (classifier) kudukkum.',
        steps: ['Line-a fit panni padinga.', '900 sq ft predict.', 'C = 1e6-oda logistic model fit.', '4.5 hours-ku probabilities.'],
        answer: 'Scikit-learn kai numbers-aye kudukkudhu: 1.85, 2.2, R² 0.992; 1.214, −4.249, P(pass) 0.771, accuracy 0.667.' } },
    check: { q: 'Why do we write X = [[4], [6], [8], [10], [12]] and not [4, 6, 8, 10, 12] for scikit-learn?', opts: [['X must be 2-D: one row per example, one column per feature', 'X 2-D-aa irukkanum: example-ku oru row, feature-ku oru column'], ['scikit-learn cannot read integers', 'scikit-learn-aal integers padikka mudiyaadhu'], ['it makes the model faster', 'model fast aagum']], ans: 0,
      why: 'Every scikit-learn model expects a table: rows = examples, columns = features. With one feature that is a single column.', hint: 'Think of a pandas table with one column (Topic 7).',
      tg: { q: 'Scikit-learn-ku yen X = [[4], [6], [8], [10], [12]] nu ezhudhrom, [4, 6, 8, 10, 12] illa?', why: 'Ella scikit-learn model-um oru table ethirpaarkkum: rows = examples, columns = features. Ore feature-na ore column.', hint: 'Ore column irukura oru pandas table-a ninainga (Topic 7).' } } },

  { k: 'Watch out', t: 'Common mistakes', b: `
    <table class="t"><tr><th>Mistake</th><th>What goes wrong</th><th>Fix</th></tr>
      <tr><td><code>w = w + eta * dw</code></td><td>walks uphill: the loss grows</td><td>subtract: <code>w = w - eta * dw</code></td></tr>
      <tr><td><code>w = sxx / sxy</code></td><td>slope upside down (10/75 = 0.133 instead of 7.5)</td><td>${T(R`w = S_{xy}/S_{xx}`)}</td></tr>
      <tr><td>no feature scaling</td><td>slow, or OverflowError with sq ft</td><td>standardise, train, convert back</td></tr>
      <tr><td>η too big</td><td>MSE grows every epoch (diverges)</td><td>smaller η; watch the loss history</td></tr>
      <tr><td>a straight line for pass / fail</td><td>"probabilities" below 0 and above 1</td><td>logistic regression</td></tr>
      <tr><td>MSE as the loss of logistic regression</td><td>tiny gradient when confidently wrong</td><td>log-loss; gradient (p − y)·x</td></tr>
      <tr><td><code>math.log10</code> or <code>log2</code> in the log-loss</td><td>a different number (1.0 or 3.32 instead of 2.303 for p = 0.1)</td><td>natural log <code>math.log</code></td></tr>
      <tr><td><code>1 / (1 + math.exp(z))</code></td><td>the S-curve is flipped</td><td><code>math.exp(-z)</code></td></tr>
      <tr><td>using Σe = 0 as "perfect fit"</td><td>+ and − misses cancel</td><td>look at MSE (squares)</td></tr>
      <tr><td>predicting far outside the data</td><td>a 10,000 sq ft flat: the line was never checked there</td><td>trust the line only inside the range of x</td></tr>
      <tr><td>default <code>LogisticRegression()</code> vs hand numbers</td><td>w = 0.767, not 1.214 (penalty C = 1)</td><td><code>C=1e6</code> to compare</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td><code>w = w + eta * dw</code></td><td>mela yerum: loss adhigamaagum</td><td>kazhinga: <code>w = w - eta * dw</code></td></tr>
      <tr><td><code>w = sxx / sxy</code></td><td>slope thalaikeezha (7.5-ku badhila 10/75 = 0.133)</td><td>${T(R`w = S_{xy}/S_{xx}`)}</td></tr>
      <tr><td>feature scaling illa</td><td>slow, illa sq ft-la OverflowError</td><td>standardise, train, thirumba maathu</td></tr>
      <tr><td>η romba periyadhu</td><td>ovvoru epoch-um MSE yerum (diverge)</td><td>chinna η; loss history-a paarunga</td></tr>
      <tr><td>pass / fail-ku straight line</td><td>0-ku keezha, 1-ku mela "probabilities"</td><td>logistic regression</td></tr>
      <tr><td>logistic regression-ku MSE loss</td><td>confident-aa thappu sollum bodhu gradient romba chinnadhu</td><td>log-loss; gradient (p − y)·x</td></tr>
      <tr><td>log-loss-la <code>math.log10</code> illa <code>log2</code></td><td>vera number (p = 0.1-ku 2.303-ku badhila 1.0 illa 3.32)</td><td>natural log <code>math.log</code></td></tr>
      <tr><td><code>1 / (1 + math.exp(z))</code></td><td>S-curve thalaikeezha</td><td><code>math.exp(-z)</code></td></tr>
      <tr><td>Σe = 0-na "perfect fit" nu ninaikkuradhu</td><td>+, − miss cancel aagudhu</td><td>MSE (squares) paarunga</td></tr>
      <tr><td>data range-ku romba veliya predict</td><td>10,000 sq ft flat: line anga check aagave illa</td><td>x range-kulla mattum line-a nambunga</td></tr>
      <tr><td>default <code>LogisticRegression()</code> vs kai numbers</td><td>w = 0.767, 1.214 illa (penalty C = 1)</td><td>compare panna <code>C=1e6</code></td></tr></table>`,
    help: { say: 'Most bugs are a wrong sign, a formula upside down, a wrong log, or unscaled features. Each one shows a typical number you can recognise.',
      steps: [['Wrong sign: from w = 0 with dw = −301.6, η = 0.01.', R`w = 0 + 0.01(-301.6) = -3.016\ (\text{wrong way})`], ['Upside-down slope (marks table).', R`S_{xx}/S_{xy} = 10/75 = 0.133\ \text{vs}\ 75/10 = 7.5`], ['Wrong log for y = 1, p = 0.1.', R`-\log_{10} 0.1 = 1,\ \ -\log_2 0.1 = 3.32,\ \ -\ln 0.1 = 2.303`], ['Default penalty in scikit-learn.', R`C = 1:\ w = 0.767;\quad C = 10^6:\ w = 1.214`]],
      answer: 'Check signs, check which sum is on top, use ln, scale features, and set C large when you compare with hand numbers.',
      tg: { say: 'Perumbaalum bugs: thappaana sign, thalaikeezha formula, thappaana log, scale pannaadha features. Ovvonnum adayaalam kaana oru typical number kaattum.',
        steps: ['Thappu sign: w = 0, dw = −301.6, η = 0.01-la irundhu.', 'Thalaikeezha slope (marks table).', 'y = 1, p = 0.1-ku thappu log.', 'Scikit-learn-la default penalty.'],
        answer: 'Signs check pannunga, endha sum mela nu check pannunga, ln use pannunga, features scale pannunga, kai numbers-oda compare panna C periyadha vainga.' } },
    check: { q: 'A student computes the log-loss with math.log10. For y = 1 and p = 0.1 he gets 1.0. What is the correct log-loss?', opts: ['1.0', '2.303', '3.32'], ans: 1,
      why: 'The log-loss uses the natural log: −ln 0.1 = 2.303. log10 gives 1.0 and log2 gives 3.32.', hint: 'In Python, math.log(x) is the natural log.',
      tg: { q: 'Oru student math.log10 vechu log-loss kandupidikkiraan. y = 1, p = 0.1-ku 1.0 varudhu. Sariyaana log-loss enna?', why: 'Log-loss natural log use pannum: −ln 0.1 = 2.303. log10 1.0, log2 3.32 kudukkum.', hint: 'Python-la math.log(x) = natural log.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace fit_line: least squares line by line', b: `
    <p>${L2s('The function below is the least-squares formula in code. The loop builds the two sums S<sub>xy</sub> and S<sub>xx</sub> row by row; the table in the picture fills up exactly like the hand working.', 'Keezha irukura function = code-la least-squares formula. Loop S<sub>xy</sub>, S<sub>xx</sub> rendu sums-ayum row row-aa kattum; picture-la table kai working maadhiriye fill aagum.')}</p>
    <pre class="cb">${escC(PY_FIT)}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Two passes of thinking: first the means, then one loop that adds the products and the squares of the deviations. Two lines finish w and b.',
      steps: [['Means.', R`xm = 40/5 = 8.0,\quad ym = 85/5 = 17.0`], ['Loop, row by row (sxy).', R`28 \to 36 \to 36 \to 42 \to 74`], ['Loop, row by row (sxx).', R`16 \to 20 \to 20 \to 24 \to 40`], ['Slope and intercept.', R`w = 74/40 = 1.85,\quad b = 17 - 14.8 = 2.2`], ['Printed (rounded to 2 places).', R`\texttt{1.85 2.2}`]],
      answer: 'fit_line returns (1.85, 2.2); the print shows 1.85 2.2.',
      tg: { say: 'Rendu kattam: modhalla means, appuram deviations-oda products, squares-a add pannura oru loop. Rendu lines w, b-a mudikkum.',
        steps: ['Means.', 'Loop, row row-aa (sxy).', 'Loop, row row-aa (sxx).', 'Slope, intercept.', 'Print (2 places round).'],
        answer: 'fit_line (1.85, 2.2) return pannum; print 1.85 2.2 kaattum.' } },
    check: { q: 'In fit_line, after the loop has processed the first two flats (x = 4 and x = 6), what is sxy?', opts: ['28', '36', '74'], ans: 1,
      why: 'Row 1 adds (4 − 8)(10 − 17) = 28; row 2 adds (6 − 8)(13 − 17) = 8. 28 + 8 = 36.', hint: 'Add the products of the deviations for the first two rows.',
      tg: { q: 'fit_line-la loop first rendu flats-a (x = 4, x = 6) mudichadhum sxy enna?', why: 'Row 1 (4 − 8)(10 − 17) = 28 serkkum; row 2 (6 − 8)(13 − 17) = 8 serkkum. 28 + 8 = 36.', hint: 'First rendu rows-oda deviation products-a add pannunga.' } } },

  { k: 'Code trace', t: 'Trace logistic_step: one epoch of logistic regression', b: `
    <p>${L2s('One epoch of batch gradient descent on the six students, starting from w = b = 0 with η = 0.1. Every student gets p = 0.5 at the start; the loop adds each (p − y)·x / n into dw and (p − y) / n into db.', 'Aaru students mela batch gradient descent-oda oru epoch, w = b = 0, η = 0.1-la start. Start-la ella student-kkum p = 0.5; loop ovvoru (p − y)·x / n-a dw-laiyum (p − y) / n-a db-laiyum serkkum.')}</p>
    <pre class="cb">${escC(PY_LOG)}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="logtrace"></div>`,
    help: { say: 'At w = b = 0 every probability is 0.5. Failed students push w down (p − y = +0.5), passed students push it up (−0.5); the bigger x, the bigger the push.',
      steps: [['All probabilities at the start.', R`p = \sigma(0) = 0.5`], ['Errors p − y.', R`0.5,\ 0.5,\ -0.5,\ 0.5,\ -0.5,\ -0.5`], ['Sum of (p − y)x and of p − y.', R`0.5 + 1 - 1.5 + 2 - 2.5 - 3 = -3.5,\qquad \textstyle\sum (p - y) = 0`], ['Averages (n = 6).', R`dw = -3.5/6 = -0.5833,\quad db = 0`], ['Update with η = 0.1.', R`w = 0 + 0.0583 = 0.0583,\quad b = 0`]],
      answer: 'After one epoch: w = 0.0583, b = 0.0; the print shows 0.0583 0.0.',
      tg: { say: 'w = b = 0-la ella probability-um 0.5. Fail aana students w-a keezha thallum (p − y = +0.5), pass aanavanga mela thallum (−0.5); x periyadhaa thallu-um periyadhu.',
        steps: ['Start-la ella probabilities.', 'Errors p − y.', '(p − y)x sum, p − y sum.', 'Averages (n = 6).', 'η = 0.1-oda update.'],
        answer: 'Oru epoch-ku appuram: w = 0.0583, b = 0.0; print 0.0583 0.0 kaattum.' } },
    check: { q: 'After the loop has processed the first three students (x = 1, 2, 3 with y = 0, 0, 1), what is dw?', opts: ['0.25', '0.0', '−0.25'], ans: 1,
      why: '(0.5)(1)/6 + (0.5)(2)/6 + (−0.5)(3)/6 = 0.0833 + 0.1667 − 0.25 = 0. The passed student cancels the two failed ones.', hint: 'Add (p − y)·x / 6 for the three students, with p = 0.5.',
      tg: { q: 'Loop first moonu students-a (x = 1, 2, 3, y = 0, 0, 1) mudichadhum dw enna?', why: '(0.5)(1)/6 + (0.5)(2)/6 + (−0.5)(3)/6 = 0.0833 + 0.1667 − 0.25 = 0. Pass aana student rendu fail students-a cancel pannudhu.', hint: 'p = 0.5 vechu moonu students-kkum (p − y)·x / 6 add pannunga.' } } },

  { k: 'Looking ahead', t: 'Logistic regression is one neuron; training it is the delta rule', b: `
    <div class="fbox">${tex(R`x_1, x_2, \dots, x_d \;\xrightarrow{\ \times\, w_j\ }\; z = \mathbf w\cdot\mathbf x + b \;\xrightarrow{\ \sigma\ }\; p = \sigma(z) \;\xrightarrow{\ \text{loss}\ }\; L(y, p)`)}</div>
    <ul class="pts">
      <li><b>Topics 35–36 (artificial neuron, activation functions):</b> a neuron computes ${T(R`z = \mathbf w\cdot\mathbf x + b`)} and ${T(R`a = f(z)`)}. With ${T(R`f = \sigma`)} it <b>is</b> logistic regression; with no activation (f(z) = z) it is linear regression.</li>
      <li><b>Topic 40 (delta rule):</b> for a linear unit with ${T(R`E = \tfrac12(t - o)^2`)} the rule ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)} is our gradient-descent step on one example (the ½ removes the 2; ${T(R`t - o = -e`)}).</li>
      <li><b>Topic 44 (error metrics):</b> MSE vs cross-entropy in depth; with a sigmoid output and cross-entropy the output error is ${T(R`\delta = y - t`)}: our ${T(R`p - y`)}.</li>
      <li><b>Topics 45–46 (backpropagation):</b> a network is many neurons in layers; backpropagation uses the chain rule to send this same ${T(R`(p - y)`)} error backwards to every weight.</li>
    </ul>
    <p><b>Two features.</b> Hours ${T('x_1 = 3')}, attendance ${T('x_2 = 0.9')}, weights ${T(R`\mathbf w = (1.2, 2)`)}, ${T('b = -5')}: ${T(R`z = 3.6 + 1.8 - 5 = 0.4,\ p = \sigma(0.4) = 0.599`)}. If the student passed (y = 1): gradient ${T(R`(p - y)\mathbf x = -0.401 \times (3, 0.9) = (-1.204, -0.361)`)}, ${T(R`\partial L/\partial b = -0.401`)}. Both weights will go up.</p>`,
    tb: `
    <div class="fbox">${tex(R`x_1, x_2, \dots, x_d \;\xrightarrow{\ \times\, w_j\ }\; z = \mathbf w\cdot\mathbf x + b \;\xrightarrow{\ \sigma\ }\; p = \sigma(z) \;\xrightarrow{\ \text{loss}\ }\; L(y, p)`)}</div>
    <ul class="pts">
      <li><b>Topics 35–36 (artificial neuron, activation functions):</b> neuron ${T(R`z = \mathbf w\cdot\mathbf x + b`)}, ${T(R`a = f(z)`)} kandupidikkum. ${T(R`f = \sigma`)}-na adhu logistic regression <b>dhaan</b>; activation illaama (f(z) = z) linear regression.</li>
      <li><b>Topic 40 (delta rule):</b> ${T(R`E = \tfrac12(t - o)^2`)} irukura linear unit-ku ${T(R`\Delta w_i = \eta\,(t - o)\,x_i`)} rule = oru example mela namma gradient-descent step (½ 2-a eduthudum; ${T(R`t - o = -e`)}).</li>
      <li><b>Topic 44 (error metrics):</b> MSE vs cross-entropy detail-aa; sigmoid output + cross-entropy-la output error ${T(R`\delta = y - t`)}: namma ${T(R`p - y`)}.</li>
      <li><b>Topics 45–46 (backpropagation):</b> network = layers-la pala neurons; backpropagation chain rule vechu idhe ${T(R`(p - y)`)} error-a ovvoru weight-kkum pinnaadi anuppum.</li>
    </ul>
    <p><b>Rendu features.</b> Hours ${T('x_1 = 3')}, attendance ${T('x_2 = 0.9')}, weights ${T(R`\mathbf w = (1.2, 2)`)}, ${T('b = -5')}: ${T(R`z = 3.6 + 1.8 - 5 = 0.4,\ p = \sigma(0.4) = 0.599`)}. Student pass (y = 1)-na: gradient ${T(R`(p - y)\mathbf x = -0.401 \times (3, 0.9) = (-1.204, -0.361)`)}, ${T(R`\partial L/\partial b = -0.401`)}. Rendu weights-um yerum.</p>`,
    help: { say: 'Weighted sum, then activation, then loss: that is one neuron. Logistic regression is the one with a sigmoid and the log-loss; its training step is the delta rule with error p − y.',
      words: [['Neuron', L2s('weighted sum of inputs plus bias, then an activation', 'inputs-oda weighted sum + bias, appuram activation')], ['Delta rule', L2s('Δw = η × error × input (Topic 40)', 'Δw = η × error × input (Topic 40)')], ['Backpropagation', L2s('the chain rule through many layers (Topics 45–46)', 'pala layers vazhiya chain rule (Topics 45–46)')]],
      steps: [['Weighted sum.', R`z = 1.2(3) + 2(0.9) - 5 = 0.4`], ['Activation.', R`p = \sigma(0.4) = 0.599`], ['Loss (y = 1).', R`L = -\ln 0.599 = 0.513`], ['Gradient.', R`(p - y)\mathbf x = (-1.204,\ -0.361),\quad p - y = -0.401`]],
      answer: 'p = 0.599, loss 0.513, gradient (−1.204, −0.361) and −0.401 for b.',
      tg: { say: 'Weighted sum, appuram activation, appuram loss: idhu dhaan oru neuron. Sigmoid, log-loss irundhaa adhu logistic regression; adhoda training step = error p − y-oda delta rule.',
        steps: ['Weighted sum.', 'Activation.', 'Loss (y = 1).', 'Gradient.'],
        answer: 'p = 0.599, loss 0.513, gradient (−1.204, −0.361), b-ku −0.401.' } },
    check: { q: 'A logistic-regression model is the same as…', opts: [['a decision tree with one split', 'ore split irukura decision tree'], ['one artificial neuron with a sigmoid activation', 'sigmoid activation irukura oru artificial neuron'], ['k-nearest neighbours with k = 1', 'k = 1 irukura k-nearest neighbours']], ans: 1,
      why: 'Weighted sum z = w·x + b followed by σ(z): exactly one neuron with a sigmoid. Training it by gradient descent on the log-loss is the delta rule with error p − y.', hint: 'Weighted sum, then an S-shaped activation.',
      tg: { q: 'Oru logistic-regression model idhukku samam…', why: 'Weighted sum z = w·x + b, appuram σ(z): sariyaa sigmoid irukura oru neuron. Log-loss-la gradient descent-aal train panradhu error p − y-oda delta rule.', hint: 'Weighted sum, appuram S-shape activation.' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const zoneM = m => !Number.isFinite(m) ? 'bad' : m <= 0.5 ? 'ok' : m <= 3 ? 'mid' : 'bad';
const zoneL = m => m <= 0.45 ? 'ok' : m <= 0.6932 ? 'mid' : 'bad';
const lineTex = (w, b) => `${nn(w)}x ${b < 0 ? '-' : '+'} ${nn(Math.abs(b))}`;
const CAND = [[0, 17, 'flat ŷ = 17 (mean)'], [2, 0, 'ŷ = 2x'], [1.5, 5, 'ŷ = 1.5x + 5'], [1, 8, 'ŷ = x + 8'], [2, 1, 'ŷ = 2x + 1'], [1.85, 2.2, 'least squares 1.85x + 2.2']];
const MATHLAB = [
  { t: 'Fit the line yourself: residual squares and MSE', tag: 'Loss',
    intro: { word: 'Residual squares and the MSE', plain: 'Move the line with w (tilt) and b (up / down). Each red bar is a residual; the dashed square on it has area e². The MSE is the average area of the squares: make the squares as small as you can.',
      maths: `${T(R`J(w, b) = \frac15\sum_{i=1}^{5}(w x_i + b - y_i)^2`)}; its smallest value is 0.22 at ${T(R`w = 1.85,\ b = 2.2`)}. With the best b for each w (${T(R`b = 17 - 8w`)}) it is the parabola ${T(R`8w^2 - 29.6w + 27.6`)}.`,
      ml: 'This is what training does automatically: search for the w and b with the smallest loss.',
      eg: 'ŷ = 2x: residuals −2, −1, −1, 0, −1, MSE 1.4. ŷ = 1.85x + 2.2: MSE 0.22.',
      tg: { plain: 'w (saivu), b (mela / keezha) vechu line-a nagatthunga. Ovvoru red bar-um oru residual; adhu mela dashed square-oda area e². MSE = squares-oda average area: squares-a mudinja alavu chinnadha aakkunga.',
        maths: `${T(R`J(w, b) = \frac15\sum_{i=1}^{5}(w x_i + b - y_i)^2`)}; adhoda romba chinna value 0.22, ${T(R`w = 1.85,\ b = 2.2`)}-la. Ovvoru w-kkum best b (${T(R`b = 17 - 8w`)}) vechaa adhu parabola ${T(R`8w^2 - 29.6w + 27.6`)}.`,
        ml: 'Training thaanaave idha dhaan pannum: loss romba kammi aagura w, b-a thedum.',
        eg: 'ŷ = 2x: residuals −2, −1, −1, 0, −1, MSE 1.4. ŷ = 1.85x + 2.2: MSE 0.22.' } },
    say: 'Move <b>w</b> and <b>b</b>. Top: the five flats, your line, the residuals (red) and their squares (dashed). Bottom: the MSE (purple curve = the best you can do for each w; the dot = your line) with the zones. Then press <b>Start the tour</b> for the least-squares ideas on the graph.',
    say_tg: '<b>w</b>, <b>b</b>-a nagatthunga. Mela: anju flats, unga line, residuals (red), avanga squares (dashed). Keezha: MSE (purple curve = ovvoru w-kkum mudinja best; dot = unga line) zones-oda. Appuram <b>Start the tour</b> press panni graph-la least-squares ideas paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plothost2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('MSE ≤ 0.5: a good fit (best possible 0.22)', 'MSE ≤ 0.5: nalla fit (best 0.22)')}</span><span class="z-mid">⚠ ${L2('0.5 < MSE ≤ 3: close, but the line is off', '0.5 < MSE ≤ 3: kitta, aanaa line konjam vilagi irukku')}</span><span class="z-bad">❌ ${L2('MSE > 3: a poor line', 'MSE > 3: mosamaana line')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Some lines compared (impact table)', 'Sila lines compare (impact table)')}</div><div class="imp"></div>`;
      const XR = [0, 14], YR = [0, 32], ratio = pxRatio(XR, YR);
      const pl = MK.plot(el.querySelector('.plothost'), { x: XR, y: YR, xlabel: 'x = area (hundreds of sq ft)', ylabel: 'y = rent (thousand Rs)' });
      const JW = v => 8 * v * v - 29.6 * v + 27.6;
      const pl2 = MK.plot(el.querySelector('.plothost2'), { x: [0, 3], y: [0, 12], h: 260, xlabel: 'w', ylabel: 'MSE', hbands: [{ y1: 0, y2: 0.5, color: '#0f766e', label: '✅' }, { y1: 0.5, y2: 3, color: '#d97706', label: '⚠' }, { y1: 3, y2: 12, color: '#c9403a', label: '❌' }], fns: [{ f: JW, color: '#6d4bc2', label: 'best b for each w' }] });
      let w = 2, b = 0;
      const pts = RX.map((x, i) => ({ x, y: RY[i], color: '#d97706' }));
      const lineDraw = (w, b, extra) => Object.assign({ fns: [{ f: x => w * x + b, color: '#2e44b8' }], segs: sqSegs(RX, RY, w, b, ratio, '#c9403a'), points: pts, vlines: [], hlines: [], texts: [] }, extra || {});
      const go = () => {
        const e = RX.map((x, i) => w * x + b - RY[i]), sse = e.reduce((s, v) => s + v * v, 0), m = sse / 5, se = e.reduce((s, v) => s + v, 0), z = zoneM(m);
        pl.draw(lineDraw(w, b));
        pl2.draw({ points: [{ x: w, y: Math.min(m, 12), label: `MSE ${nn(m)}` }], vlines: [{ x: 1.85, color: '#0f766e', label: 'w = 1.85' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ MSE ${nn(m)}: a good line. ${m < 0.2201 ? 'This is the least-squares line: no line does better.' : `The best possible is 0.22 (w = 1.85, b = 2.2).`}`, `✅ MSE ${nn(m)}: nalla line. ${m < 0.2201 ? 'Idhu least-squares line: idhai vida nalla line illa.' : `Mudinja best 0.22 (w = 1.85, b = 2.2).`}`)
          : z === 'mid' ? L2(`⚠ MSE ${nn(m)}: close. ${Math.abs(se) > 0.5 ? (se > 0 ? 'Most points are below the line: lower b.' : 'Most points are above the line: raise b.') : 'The misses balance (Σe ≈ 0), so change the tilt w.'}`, `⚠ MSE ${nn(m)}: kitta. ${Math.abs(se) > 0.5 ? (se > 0 ? 'Perumbaalum points line-ku keezha: b-a kuraiyunga.' : 'Perumbaalum points line-ku mela: b-a yetthunga.') : 'Miss balance aagudhu (Σe ≈ 0), so saivu w-a maathunga.'}`)
          : L2(`❌ MSE ${nn(m)}: the squares are big. ${se > 0 ? 'The line is mostly above the points.' : 'The line is mostly below the points.'}`, `❌ MSE ${nn(m)}: squares periyadhu. ${se > 0 ? 'Line perumbaalum points-ku mela.' : 'Line perumbaalum points-ku keezha.'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">MSE = ${nn(m)}</div>${tex(`\\hat y = ${lineTex(w, b)}`)}${tex(`e = \\hat y - y = ${e.map(nn).join(',\\ ')}`)}${tex(`\\textstyle\\sum e = ${nn(se)},\\qquad \\sum e^2 = ${e.map(v => nn(v * v)).join(' + ')} = ${nn(sse)}`)}${tex(`\\text{MSE} = ${nn(sse)} / 5 = ${nn(m)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('line', 'line')}</th><th>w</th><th>b</th><th>Σe</th><th>Σe²</th><th>MSE</th><th>zone</th></tr>${CAND.map(([cw, cb, lab]) => { const ee = RX.map((x, i) => cw * x + cb - RY[i]), s2 = ee.reduce((s, v) => s + v * v, 0); return `<tr class="${Math.abs(cw - w) < 1e-6 && Math.abs(cb - b) < 1e-6 ? 'cur' : ''}"><td>${lab}</td><td>${cw}</td><td>${cb}</td><td>${nn(ee.reduce((s, v) => s + v, 0))}</td><td>${nn(s2)}</td><td>${nn(s2 / 5)}</td><td>${ZI[zoneM(s2 / 5)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'w (slope)', min: 0, max: 3, step: 0.05, value: w, onInput: v => { w = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'b (intercept)', min: -6, max: 18, step: 0.1, value: b, onInput: v => { b = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The data and its mean point.</b> x̄ = 40/5 = 8, ȳ = 85/5 = 17. The best line will pass through (8, 17).', '<b>1 · Data, adhoda mean point.</b> x̄ = 40/5 = 8, ȳ = 85/5 = 17. Best line (8, 17) vazhiya pogum.'), tex: R`\bar x = 8,\quad \bar y = 17`,
          draw: { fns: [], segs: [], points: pts.concat([{ x: 8, y: 17, color: '#6d4bc2', label: '(x̄, ȳ) = (8, 17)', r: 8 }]), vlines: [], hlines: [], texts: [] } },
        { t: L2('<b>2 · A flat line through the mean.</b> ŷ = 17 ignores the area. Its squares are huge.', '<b>2 · Mean vazhiya flat line.</b> ŷ = 17 area-va kandukkala. Squares romba periyadhu.'), tex: R`\text{MSE} = \tfrac15(49 + 16 + 0 + 9 + 64) = 27.6`, draw: lineDraw(0, 17) },
        { t: L2('<b>3 · Tilt it around (8, 17).</b> ŷ = 1.5x + 5 still passes through the mean. Σe = 0, but the squares are not the smallest.', '<b>3 · (8, 17)-a sutthi saaynga.</b> ŷ = 1.5x + 5 innum mean vazhiya pogudhu. Σe = 0, aanaa squares romba chinnadhu illa.'), tex: R`e = 1, 1, 0, 0, -2,\quad \text{MSE} = 6/5 = 1.2`, draw: lineDraw(1.5, 5) },
        { t: L2('<b>4 · The least-squares tilt.</b> w = Sxy / Sxx = 74 / 40 = 1.85, b = 17 − 1.85 × 8 = 2.2. The squares are now as small as they can be.', '<b>4 · Least-squares saivu.</b> w = Sxy / Sxx = 74 / 40 = 1.85, b = 17 − 1.85 × 8 = 2.2. Ippo squares mudinja alavu chinnadhu.'), tex: R`w = \tfrac{74}{40} = 1.85,\quad b = 2.2,\quad \text{MSE} = 0.22`, draw: lineDraw(1.85, 2.2) },
        { t: L2('<b>5 · Residuals add to 0.</b> −0.4 + 0.3 + 0 + 0.7 − 0.6 = 0: this is ∂J/∂b = 0 from the derivation.', '<b>5 · Residuals sum 0.</b> −0.4 + 0.3 + 0 + 0.7 − 0.6 = 0: derivation-la ∂J/∂b = 0 idhu dhaan.'), tex: R`\textstyle\sum e = 0,\quad \sum e^2 = 1.10`, draw: lineDraw(1.85, 2.2, { points: pts.concat([{ x: 8, y: 17, color: '#6d4bc2', label: '(8, 17)', r: 7 }]) }) },
      ], { title: L2('Least squares on this graph', 'Indha graph-la least squares'), onEnd: go });
    } },

  { t: 'Gradient-descent stepper: learning rate and scaling', tag: 'Gradient descent',
    intro: { word: 'Learning rate η and feature scaling', plain: 'Gradient descent starts at w = b = 0 and moves the line a little every epoch. Choose raw x or standardised x, the learning rate and the number of epochs, and watch where the line ends up.',
      maths: `${T(R`w \leftarrow w - \eta\,\tfrac25\sum e_i x_i,\ \ b \leftarrow b - \eta\,\tfrac25\sum e_i`)}. Raw x: converges only for ${T(R`\eta < 0.0137`)}. Standardised x: converges for ${T(R`0 < \eta < 1`)}, factor ${T(R`(1 - 2\eta)`)} per epoch.`,
      ml: 'The same choice appears in every neural network: the learning rate and input normalisation decide whether training is fast, slow, or blows up.',
      eg: 'Raw, η = 0.01: MSE 0.2253 after 1000 epochs. Scaled, η = 0.1: MSE 0.22 after 50 epochs.',
      tg: { plain: 'Gradient descent w = b = 0-la start panni ovvoru epoch-um line-a konjam nagatthum. Raw x illa standardised x, learning rate, epochs ennikkai choose panni line enga mudiyudhu nu paarunga.',
        maths: `${T(R`w \leftarrow w - \eta\,\tfrac25\sum e_i x_i,\ \ b \leftarrow b - \eta\,\tfrac25\sum e_i`)}. Raw x: ${T(R`\eta < 0.0137`)}-ku mattum converge. Standardised x: ${T(R`0 < \eta < 1`)}-ku converge, ovvoru epoch-um ${T(R`(1 - 2\eta)`)} factor.`,
        ml: 'Ella neural network-layum idhe choice varum: learning rate, input normalisation training fast-aa, slow-aa, illa vedikkumaa nu mudivu pannum.',
        eg: 'Raw, η = 0.01: 1000 epochs-ku appuram MSE 0.2253. Scaled, η = 0.1: 50 epochs-ku appuram MSE 0.22.' } },
    say: 'Pick <b>raw</b> or <b>scaled</b> x, then move <b>η</b> and <b>epochs</b>. Top: the line after epochs 1, 2, 3 (faint) and after your number of epochs (bold). Bottom: log₁₀ of the MSE after your epochs for every η, with the zones; the dashed line is your η.',
    say_tg: '<b>Raw</b> illa <b>scaled</b> x choose panni, <b>η</b>, <b>epochs</b> nagatthunga. Mela: epochs 1, 2, 3-ku appuram line (faint), unga epochs-ku appuram line (bold). Keezha: ovvoru η-kkum unga epochs-ku appuram MSE-oda log₁₀, zones-oda; dashed line = unga η.',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-m="0">${L2('raw x (hundreds of sq ft)', 'raw x (nooru sq ft)')}</button><button data-m="1">${L2('standardised x (scaled)', 'standardised x (scaled)')}</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="plothost2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('MSE ≤ 0.25: reached the best line', 'MSE ≤ 0.25: best line vandhaachu')}</span><span class="z-mid">⚠ ${L2('0.25 < MSE ≤ 3: still on the way', '0.25 < MSE ≤ 3: innum vazhiyila')}</span><span class="z-bad">❌ ${L2('MSE > 3 or diverged', 'MSE > 3 illa diverge')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Learning rates compared after the same epochs (impact table)', 'Adhe epochs-ku appuram learning rates compare (impact table)')}</div><div class="imp"></div>`;
      const EP = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
      const MU = 8, SD = Math.sqrt(8), ZX = RX.map(x => (x - MU) / SD);
      const MODES = [{ xs: RX, lo: 0.0005, hi: 0.016, st: 0.0005, eta: 0.01, ei: 10, list: [0.001, 0.005, 0.01, 0.013, 0.014], fmt: v => v.toFixed(4) },
        { xs: ZX, lo: 0.01, hi: 1.2, st: 0.01, eta: 0.1, ei: 6, list: [0.01, 0.1, 0.5, 0.8, 1, 1.1], fmt: v => v.toFixed(2) }];
      let mode = 0, eta = 0.01, ei = 10;
      const back = (ws, bs) => mode ? [ws / SD, bs - ws * MU / SD] : [ws, bs];
      const run = (e, n) => { const xs = MODES[mode].xs; let w = 0, b = 0; const path = []; for (let i = 0; i < n; i++){ const s = gdStep(w, b, xs, RY, e); w = s.w; b = s.b; if (!Number.isFinite(w) || Math.abs(w) > 1e9) return { bad: true, at: i + 1, path }; if (i < 3) path.push(back(w, b)); } const [W, B] = back(w, b); return { w: W, b: B, m: mseOf(W, B), path }; };
      const cache = {};
      const curve = () => { const key = mode + '-' + EP[ei]; if (cache[key]) return cache[key]; const M = MODES[mode], pts = [];
        for (let k = 0; k <= 100; k++){ const e = M.lo + (M.hi - M.lo) * k / 100, r = run(e, EP[ei]); pts.push([e, r.bad ? 6 : Math.min(6, Math.max(-1, Math.log10(r.m)))]); }
        return (cache[key] = pts.slice(1).map((p, i) => ({ x1: pts[i][0], y1: pts[i][1], x2: p[0], y2: p[1], color: '#6d4bc2', width: 2.5 }))); };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 14], y: [0, 32], xlabel: 'x = area (hundreds of sq ft)', ylabel: 'y = rent (thousand Rs)' });
      const HB = [{ y1: -1, y2: Math.log10(0.25), color: '#0f766e', label: '✅' }, { y1: Math.log10(0.25), y2: Math.log10(3), color: '#d97706', label: '⚠' }, { y1: Math.log10(3), y2: 6, color: '#c9403a', label: '❌' }];
      let pl2 = null;
      const go = () => {
        const M = MODES[mode], n = EP[ei], r = run(eta, n);
        const faint = r.path.map(([w, b], i) => ({ f: x => w * x + b, color: '#98a2b3', width: 1.5, dash: i < 2 }));
        pl.draw({ fns: faint.concat(r.bad ? [] : [{ f: x => r.w * x + r.b, color: '#2e44b8', width: 3 }], [{ f: x => 1.85 * x + 2.2, color: '#0f766e', width: 1.5, dash: true }]), points: RX.map((x, i) => ({ x, y: RY[i], color: '#d97706' })) });
        pl2.draw({ x: [M.lo, M.hi], segs: curve(), vlines: [{ x: eta, label: `η = ${M.fmt(eta)}` }], points: [{ x: eta, y: r.bad ? 6 : Math.min(6, Math.max(-1, Math.log10(r.m))), label: r.bad ? 'diverged' : `MSE ${nn(r.m)}` }] });
        const z = r.bad ? 'bad' : r.m <= 0.25 ? 'ok' : r.m <= 3 ? 'mid' : 'bad', lim = mode ? 1 : 0.0137;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${r.bad ? L2(`❌ η = ${M.fmt(eta)} diverges (blew up at epoch ${r.at}). ${mode ? 'On scaled x the limit is η < 1.' : 'On raw x the limit is η < 0.0137: the steep w direction overshoots.'}`, `❌ η = ${M.fmt(eta)} diverge aagudhu (epoch ${r.at}-la vedichadhu). ${mode ? 'Scaled x-la limit η < 1.' : 'Raw x-la limit η < 0.0137: saivaana w direction thaandudhu.'}`)
          : z === 'ok' ? L2(`✅ After ${n} epochs: w = ${nn(r.w)}, b = ${nn(r.b)}, MSE ${nn(r.m)}: the least-squares line (1.85, 2.2).`, `✅ ${n} epochs-ku appuram: w = ${nn(r.w)}, b = ${nn(r.b)}, MSE ${nn(r.m)}: least-squares line (1.85, 2.2).`)
          : eta > lim * 0.5 && r.m > 3 ? L2(`${z === 'bad' ? '❌' : '⚠'} η = ${M.fmt(eta)} is near the limit: the line zig-zags. MSE ${nn(r.m)} after ${n} epochs.`, `${z === 'bad' ? '❌' : '⚠'} η = ${M.fmt(eta)} limit-ku kitta: line zig-zag pannudhu. ${n} epochs-ku appuram MSE ${nn(r.m)}.`)
          : L2(`${z === 'bad' ? '❌' : '⚠'} Still on the way after ${n} epochs: MSE ${nn(r.m)}. ${mode ? 'Use more epochs or a bigger η (up to 0.5).' : 'On raw x, b crawls: try scaled x.'}`, `${z === 'bad' ? '❌' : '⚠'} ${n} epochs-ku appuram-um innum vazhiyila: MSE ${nn(r.m)}. ${mode ? 'Adhiga epochs illa periya η (0.5 varaikkum) try pannunga.' : 'Raw x-la b oorndhu pogudhu: scaled x try pannunga.'}`)}</div>`;
        const xs = M.xs; let w = 0, b = 0, h = '';
        for (let s = 1; s <= 2; s++){ const st = gdStep(w, b, xs, RY, eta); h += tex(`\\text{epoch ${s}: } \\tfrac{\\partial J}{\\partial ${mode ? 'w_s' : 'w'}} = ${big(st.dw)},\\ \\tfrac{\\partial J}{\\partial ${mode ? 'b_s' : 'b'}} = ${big(st.db)} \\Rightarrow ${mode ? 'w_s' : 'w'} = ${big(st.w)},\\ ${mode ? 'b_s' : 'b'} = ${big(st.b)}`); w = st.w; b = st.b; }
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${r.bad ? L2s('diverged', 'diverge') : `MSE = ${nn(r.m)}`}</div>${mode ? tex(R`z = \frac{x - 8}{2.828}`) : ''}${h}${r.bad ? '' : tex(`\\text{after ${n} epochs: } w = ${nn(r.w)},\\ b = ${nn(r.b)}${mode ? '\\ (w = w_s/\\sigma,\\ b = b_s - w_s\\mu/\\sigma)' : ''}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('w after', 'appuram w')} ${n}</th><th>${L2('b after', 'appuram b')} ${n}</th><th>MSE</th><th>zone</th></tr>${M.list.map(e => { const q = run(e, n), zz = q.bad ? 'bad' : q.m <= 0.25 ? 'ok' : q.m <= 3 ? 'mid' : 'bad'; return `<tr class="${Math.abs(e - eta) < 1e-9 ? 'cur' : ''}"><td>${e}</td><td>${q.bad ? '—' : nn(q.w)}</td><td>${q.bad ? '—' : nn(q.b)}</td><td>${q.bad ? L2('diverged', 'diverge') : nn(q.m)}</td><td>${ZI[zz]}</td></tr>`; }).join('')}</table>`;
      };
      const setMode = m => {
        mode = m; const M = MODES[m]; eta = M.eta; ei = M.ei;
        el.querySelectorAll('.chips button').forEach(bt => bt.classList.toggle('on', +bt.dataset.m === m));
        pl2 = MK.plot(el.querySelector('.plothost2'), { x: [M.lo, M.hi], y: [-1, 6], h: 260, xlabel: 'η', ylabel: 'log10 MSE after the epochs', hbands: HB });
        const sl = el.querySelector('.sl'); sl.innerHTML = '';
        MK.slider(sl, { label: 'η (learning rate)', min: M.lo, max: M.hi, step: M.st, value: eta, fmt: M.fmt, onInput: v => { eta = v; go(); } });
        MK.slider(sl, { label: L2('epochs', 'epochs'), min: 0, max: EP.length - 1, step: 1, value: ei, fmt: v => String(EP[v]), onInput: v => { ei = v; go(); } });
        go();
      };
      el.querySelectorAll('.chips button').forEach(bt => bt.onclick = () => setMode(+bt.dataset.m));
      setMode(0);
    } },

  { t: 'Sigmoid and decision-boundary explorer', tag: 'Logistic regression',
    intro: { word: 'Probability, decision boundary and log-loss', plain: 'Move w and b. The blue S-curve gives each student a probability of passing. The purple line is where the probability is 0.5 (the boundary). Each student\'s label shows its log-loss: small when the curve is near the student\'s dot, big when it is far.',
      maths: `${T(R`p_i = \sigma(w x_i + b),\ \ L_i = -[y_i\ln p_i + (1-y_i)\ln(1-p_i)],\ \ J = \tfrac16\sum L_i`)}; boundary ${T(R`x^* = -b/w`)}.`,
      ml: 'Gradient descent on J finds w = 1.214, b = −4.249 (mean log-loss 0.413). A steeper curve with the same boundary is more confident, and is punished for its two mistakes.',
      eg: 'w = 0, b = 0: p = 0.5 for all, J = ln 2 = 0.693. w = 1.214, b = −4.249: J = 0.413, accuracy 4/6.',
      tg: { plain: 'w, b-a nagatthunga. Blue S-curve ovvoru student-kkum pass aagura probability kudukkum. Purple line = probability 0.5 aagura idam (boundary). Ovvoru student label-um adhoda log-loss kaattum: curve student dot-ku kitta irundhaa chinnadhu, dooram-na periyadhu.',
        maths: `${T(R`p_i = \sigma(w x_i + b),\ \ L_i = -[y_i\ln p_i + (1-y_i)\ln(1-p_i)],\ \ J = \tfrac16\sum L_i`)}; boundary ${T(R`x^* = -b/w`)}.`,
        ml: 'J-la gradient descent w = 1.214, b = −4.249 kandupidikkum (mean log-loss 0.413). Adhe boundary-oda innum saivaana curve adhiga confident, adhoda rendu thappugalukku thandanai kidaikkum.',
        eg: 'w = 0, b = 0: ellarukkum p = 0.5, J = ln 2 = 0.693. w = 1.214, b = −4.249: J = 0.413, accuracy 4/6.' } },
    say: 'Move <b>w</b> (steepness) and <b>b</b> (shift). Green dots passed (y = 1), red dots failed (y = 0); the grey dashes show how far each probability is from the truth. Then take the tour: one gradient-descent step by hand.',
    say_tg: '<b>w</b> (saivu), <b>b</b> (nagarvu)-a nagatthunga. Green dots pass (y = 1), red dots fail (y = 0); grey dashes ovvoru probability-um unmai-la irundhu evlo dooram nu kaattum. Appuram tour edunga: kaila oru gradient-descent step.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('mean log-loss ≤ 0.45: a good model for this data', 'mean log-loss ≤ 0.45: indha data-ku nalla model')}</span><span class="z-mid">⚠ ${L2('0.45 to 0.693: better than guessing, not yet good', '0.45 to 0.693: guess-a vida better, innum nalla illa')}</span><span class="z-bad">❌ ${L2('> 0.693: worse than saying 0.5 for everyone', '> 0.693: ellarukkum 0.5 solradhai vida mosam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Some models compared (impact table)', 'Sila models compare (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 7.5], y: [-0.15, 1.15], xlabel: 'x = hours studied', ylabel: 'p = P(pass)' });
      let w = LW, b = LB;
      const view = (w, b) => ({ fns: [{ f: x => sig(w * x + b), color: '#2e44b8', width: 3 }], hlines: [{ y: 0.5, color: '#667085', label: 'p = 0.5' }],
        vlines: (w !== 0 && -b / w > 0 && -b / w < 7.5) ? [{ x: -b / w, color: '#6d4bc2', label: `x* = ${nn(-b / w)}` }] : [],
        segs: HX.map((x, i) => ({ x1: x, y1: HY[i], x2: x, y2: sig(w * x + b), color: '#98a2b3', width: 1.5, dash: true })),
        points: HX.map((x, i) => ({ x, y: HY[i], color: HY[i] ? '#0f766e' : '#c9403a', label: f2(lossOne(HY[i], sig(w * x + b))), left: i >= 3 })), texts: [] });
      const PRE = [[0, 0], [1, -3.5], [LW, LB], [2, -7], [3, -10.5], [0.5, -1], [-1, 3.5]];
      const go = () => {
        const J = logLoss(w, b), acc = logAcc(w, b), z = zoneL(J);
        pl.draw(view(w, b));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Mean log-loss ${f4(J)}, accuracy ${nn(acc)}. ${J < 0.4131 ? 'This is the best possible for these six students.' : 'Close to the best (0.413).'}`, `✅ Mean log-loss ${f4(J)}, accuracy ${nn(acc)}. ${J < 0.4131 ? 'Indha aaru students-ku idhu dhaan best.' : 'Best-ku (0.413) kitta.'}`)
          : z === 'mid' ? L2(`⚠ Mean log-loss ${f4(J)}, accuracy ${nn(acc)}. ${Math.abs(w) < 0.8 ? 'The curve is too flat: the model is unsure about everyone.' : 'The curve is too steep or in the wrong place: confident mistakes cost a lot.'}`, `⚠ Mean log-loss ${f4(J)}, accuracy ${nn(acc)}. ${Math.abs(w) < 0.8 ? 'Curve romba flat: model yaaraiyum pathi sure illa.' : 'Curve romba saivu illa thappaana idathula: confident thappugal romba cost.'}`)
          : L2(`❌ Mean log-loss ${f4(J)}: worse than saying 0.5 for everyone (0.693). ${w < 0 ? 'w is negative: the curve says more study means fail!' : 'Move the boundary between the failed and passed students.'}`, `❌ Mean log-loss ${f4(J)}: ellarukkum 0.5 solradhai vida (0.693) mosam. ${w < 0 ? 'w negative: adhiga padippu = fail nu curve solludhu!' : 'Boundary-a fail, pass students naduvula nagatthunga.'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">J = ${f4(J)}</div><table class="t"><tr><th>x</th><th>y</th><th>z</th><th>p</th><th>${L2('class', 'class')}</th><th>L</th></tr>${HX.map((x, i) => { const zz = w * x + b, p = sig(zz), c = p >= 0.5 ? 1 : 0; return `<tr><td>${x}</td><td>${HY[i]}</td><td>${f3(zz)}</td><td>${f3(p)}</td><td>${c} ${c === HY[i] ? '✓' : '✗'}</td><td>${f3(lossOne(HY[i], p))}</td></tr>`; }).join('')}</table>${tex(`J = \\tfrac16\\textstyle\\sum L_i = ${f4(J)},\\quad \\text{accuracy} = ${Math.round(acc * 6)}/6`)}${w !== 0 ? tex(`x^* = -b/w = ${nn(-b)}/${nn(w)} = ${nn(-b / w)}`) : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>w</th><th>b</th><th>${L2('boundary', 'boundary')}</th><th>${L2('mean log-loss', 'mean log-loss')}</th><th>${L2('accuracy', 'accuracy')}</th><th>zone</th></tr>${PRE.map(([pw, pb]) => `<tr class="${Math.abs(pw - w) < 1e-6 && Math.abs(pb - b) < 1e-6 ? 'cur' : ''}"><td>${pw}</td><td>${pb}</td><td>${pw ? nn(-pb / pw) : '—'}</td><td>${f4(logLoss(pw, pb))}</td><td>${nn(logAcc(pw, pb))}</td><td>${ZI[zoneL(logLoss(pw, pb))]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'w', min: -2, max: 4, step: 0.001, value: w, onInput: v => { w = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'b', min: -12, max: 4, step: 0.001, value: b, onInput: v => { b = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Start at w = b = 0.</b> The "curve" is flat at 0.5: every student gets p = 0.5 and loss ln 2.', '<b>1 · w = b = 0-la start.</b> "Curve" 0.5-la flat: ellarukkum p = 0.5, loss ln 2.'), tex: R`J = -\ln 0.5 = 0.6931`, draw: view(0, 0) },
        { t: L2('<b>2 · Errors p − y.</b> Failed students: +0.5; passed students: −0.5. Multiply by x and average.', '<b>2 · Errors p − y.</b> Fail students: +0.5; pass students: −0.5. x-aal multiply panni average.'), tex: R`\frac{\partial J}{\partial w} = \tfrac16(0.5 + 1 - 1.5 + 2 - 2.5 - 3) = -0.5833,\quad \frac{\partial J}{\partial b} = 0`, draw: view(0, 0) },
        { t: L2('<b>3 · One step, η = 0.5.</b> w goes up; the curve starts to rise to the right.', '<b>3 · Oru step, η = 0.5.</b> w yerudhu; curve right pakkam yera aarambikkudhu.'), tex: R`w = 0 - 0.5(-0.5833) = 0.2917,\ b = 0,\ J = 0.6720`, draw: view(0.2917, 0) },
        { t: L2('<b>4 · After 2000 epochs.</b> w = 1.214, b = −4.249: boundary 3.5 hours, mean log-loss 0.413, accuracy 4/6.', '<b>4 · 2000 epochs-ku appuram.</b> w = 1.214, b = −4.249: boundary 3.5 hours, mean log-loss 0.413, accuracy 4/6.'), tex: R`x^* = 4.249/1.214 = 3.5,\quad J = 0.413`, draw: view(LW, LB) },
        { t: L2('<b>5 · Too sure.</b> w = 3, b = −10.5 has the same boundary but is very confident; its two mistakes cost more: J = 0.571.', '<b>5 · Romba sure.</b> w = 3, b = −10.5-ku adhe boundary, aanaa romba confident; adhoda rendu thappugal adhiga cost: J = 0.571.'), tex: R`J(3, -10.5) = 0.571 > 0.413`, draw: view(3, -10.5) },
      ], { title: L2('One gradient-descent step on this graph', 'Indha graph-la oru gradient-descent step'), onEnd: go });
    } },

  { t: 'Log-loss against squared error', tag: 'Loss',
    intro: { word: 'Why log-loss for probabilities', plain: 'Pick the true class and the probability p the model gives to class 1. The log-loss (blue) grows without limit as the model becomes sure of the wrong answer; the squared error (dashed) never goes above 1.',
      maths: `${T(R`y = 1:\ L = -\ln p,\ \ (1-p)^2;\qquad y = 0:\ L = -\ln(1-p),\ \ p^2`)}. Gradients with respect to the score z: log-loss ${T(R`p - y`)}; squared error through σ: ${T(R`2(p - y)\,p(1-p)`)}.`,
      ml: 'The gradient decides how hard the model is pushed. Log-loss pushes hardest when the model is confidently wrong; squared error through a sigmoid hardly pushes there.',
      eg: 'y = 1, p = 0.01: log-loss 4.605, gradient −0.99; squared error 0.98, gradient −0.0196.',
      tg: { plain: 'Unmai class, model class 1-ku kudukkura probability p choose pannunga. Model thappaana answer-la sure aaga aaga log-loss (blue) limit illaama yerum; squared error (dashed) 1-ku mela poga maattadhu.',
        maths: `${T(R`y = 1:\ L = -\ln p,\ \ (1-p)^2;\qquad y = 0:\ L = -\ln(1-p),\ \ p^2`)}. Score z-la gradients: log-loss ${T(R`p - y`)}; σ vazhiya squared error: ${T(R`2(p - y)\,p(1-p)`)}.`,
        ml: 'Model-a evlo balama thallanum nu gradient mudivu pannum. Confident-aa thappu sollum bodhu log-loss romba balama thallum; sigmoid vazhiya squared error anga kittatthatta thallaadhu.',
        eg: 'y = 1, p = 0.01: log-loss 4.605, gradient −0.99; squared error 0.98, gradient −0.0196.' } },
    say: 'Choose <b>y = 1</b> or <b>y = 0</b>, then move <b>p</b>. Compare the two losses and, more important, their gradients (the push that training gives).',
    say_tg: '<b>y = 1</b> illa <b>y = 0</b> choose panni <b>p</b>-a nagatthunga. Rendu losses-ayum, adhai vida mukkiyamaa avanga gradients-ayum (training kudukkura thallu) compare pannunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-y="1">${L2('true class y = 1 (passed)', 'unmai class y = 1 (pass)')}</button><button data-y="0">${L2('true class y = 0 (failed)', 'unmai class y = 0 (fail)')}</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('p for the true class ≥ 0.7: loss ≤ 0.357', 'unmai class-ku p ≥ 0.7: loss ≤ 0.357')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.7: right side, but unsure', '0.5 to 0.7: sari pakkam, aanaa sure illa')}</span><span class="z-bad">❌ ${L2('below 0.5: the wrong class is predicted', '0.5-ku keezha: thappaana class predict')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Loss and push for several p (impact table)', 'Pala p-ku loss, thallu (impact table)')}</div><div class="imp"></div>`;
      let y = 1, p = 0.1;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 5], xlabel: 'p = predicted P(class 1)', ylabel: 'loss' });
      const LL = q => lossOne(y, q), SE = q => sq(y - q), pT = q => y ? q : 1 - q;
      const zn = q => pT(q) >= 0.7 ? 'ok' : pT(q) >= 0.5 ? 'mid' : 'bad';
      const go = () => {
        const L = LL(p), S = SE(p), gl = p - y, gs = 2 * (p - y) * p * (1 - p), z = zn(p);
        const BANDS = y ? [{ x1: 0, x2: 0.5, color: '#c9403a', label: '❌' }, { x1: 0.5, x2: 0.7, color: '#d97706', label: '⚠' }, { x1: 0.7, x2: 1, color: '#0f766e', label: '✅' }] : [{ x1: 0, x2: 0.3, color: '#0f766e', label: '✅' }, { x1: 0.3, x2: 0.5, color: '#d97706', label: '⚠' }, { x1: 0.5, x2: 1, color: '#c9403a', label: '❌' }];
        pl.draw({ bands: BANDS, fns: [{ f: LL, color: '#2e44b8', width: 3, label: 'log-loss' }, { f: SE, color: '#6d4bc2', dash: true, label: 'squared error' }], points: [{ x: p, y: Math.min(L, 5), label: `L = ${f3(L)}` }, { x: p, y: S, color: '#6d4bc2', label: `SE = ${f3(S)}`, left: true }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ The model gives ${f2(pT(p))} to the true class: small loss ${f3(L)}, small push ${f3(gl)}.`, `✅ Model unmai class-ku ${f2(pT(p))} kudukkudhu: chinna loss ${f3(L)}, chinna thallu ${f3(gl)}.`)
          : z === 'mid' ? L2(`⚠ Right side of 0.5 but unsure: loss ${f3(L)}.`, `⚠ 0.5-oda sari pakkam, aanaa sure illa: loss ${f3(L)}.`)
          : L2(`❌ Wrong class predicted. Log-loss ${f3(L)} pushes with ${f3(gl)}; squared error through σ pushes with only ${f4(gs)}.`, `❌ Thappaana class. Log-loss ${f3(L)} ${f3(gl)}-oda thallum; σ vazhiya squared error ${f4(gs)} mattum thallum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">L = ${f4(L)}</div>${tex(y ? `L = -\\ln ${nn(p)} = ${f4(L)}` : `L = -\\ln(1 - ${nn(p)}) = ${f4(L)}`)}${tex(`\\text{SE} = (${y} - ${nn(p)})^2 = ${f4(S)}`)}${tex(`\\frac{\\partial L}{\\partial z} = p - y = ${f4(gl)}`)}${tex(`\\frac{\\partial\\,\\text{SE}}{\\partial z} = 2(p - y)\\,p(1-p) = ${f4(gs)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>log-loss</th><th>${L2('squared error', 'squared error')}</th><th>${L2('push p − y', 'thallu p − y')}</th><th>${L2('push of SE', 'SE thallu')}</th><th>zone</th></tr>${[0.01, 0.1, 0.3, 0.5, 0.7, 0.9, 0.99].map(q => `<tr class="${Math.abs(q - p) < 1e-9 ? 'cur' : ''}"><td>${q}</td><td>${f4(LL(q))}</td><td>${f4(SE(q))}</td><td>${f4(q - y)}</td><td>${f4(2 * (q - y) * q * (1 - q))}</td><td>${ZI[zn(q)]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(bt => bt.onclick = () => { y = +bt.dataset.y; el.querySelectorAll('.chips button').forEach(c => c.classList.toggle('on', c === bt)); go(); });
      el.querySelector('.chips button').classList.add('on');
      MK.slider(el.querySelector('.sl'), { label: 'p', min: 0.01, max: 0.99, step: 0.01, value: p, onInput: v => { p = v; go(); } });
      go();
    } },

  { t: 'Solve least squares by hand: type your table', tag: 'Exam working',
    intro: { word: 'Least squares, the exam way', plain: 'An exam question gives a small table of x and y. You find the means, fill the deviation table, compute w and b, then the predictions, residuals, MSE and R², and predict a new value.',
      maths: `${T(R`w = \frac{\sum (x-\bar x)(y-\bar y)}{\sum (x-\bar x)^2},\ b = \bar y - w\bar x,\ \text{MSE} = \tfrac1n\sum e^2,\ R^2 = 1 - \tfrac{\sum e^2}{\sum (y-\bar y)^2}`)}`,
      ml: 'This is exactly what <code>LinearRegression().fit</code> computes for one feature.',
      eg: 'x = 1, 2, 3, 4, 5 and y = 50, 55, 65, 70, 80: w = 7.5, b = 41.5, MSE 1.5, R² 0.987; 6 hours → 86.5.',
      tg: { plain: 'Exam question x, y-oda oru chinna table kudukkum. Means kandupidichu, deviation table fill panni, w, b, appuram predictions, residuals, MSE, R² kandupidichu, pudhu value predict pannanum.',
        maths: `${T(R`w = \frac{\sum (x-\bar x)(y-\bar y)}{\sum (x-\bar x)^2},\ b = \bar y - w\bar x,\ \text{MSE} = \tfrac1n\sum e^2,\ R^2 = 1 - \tfrac{\sum e^2}{\sum (y-\bar y)^2}`)}`,
        ml: 'Ore feature-ku <code>LinearRegression().fit</code> sariyaa idha dhaan compute pannum.',
        eg: 'x = 1, 2, 3, 4, 5, y = 50, 55, 65, 70, 80: w = 7.5, b = 41.5, MSE 1.5, R² 0.987; 6 hours → 86.5.' } },
    say: 'Type the x values, the y values (same count, separated by commas) and a new x. Every exam step appears below with your numbers put in.',
    say_tg: 'x values, y values (adhe ennikkai, commas vechu pirichu), oru pudhu x type pannunga. Ovvoru exam step-um unga numbers pottu keezha varum.',
    widget(el){
      const F = [['xs', '4, 6, 8, 10, 12', 'x values'], ['ys', '10, 13, 17, 20, 25', 'y values'], ['xn', '9', 'new x']];
      el.innerHTML = `<div class="calcin">${F.map(([k, v, l]) => `<label>${L2(l, l)}<input type="text" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`).value;
      const nums = s => s.split(/[\s,;]+/).filter(Boolean).map(Number);
      const go = () => {
        const xs = nums(g('xs')), ys = nums(g('ys')), xn = +g('xn'), out = el.querySelector('.mlwork');
        if (xs.length < 2 || xs.length !== ys.length || ![...xs, ...ys, xn].every(Number.isFinite)){ out.innerHTML = `<p class="warn">${L2('Type at least two x values, the same number of y values, and a new x.', 'Kuraindhadhu rendu x values, adhe ennikkai y values, oru pudhu x type pannunga.')}</p>`; return; }
        const n = xs.length, f = fitLS(xs, ys);
        if (Math.abs(f.sxx) < 1e-12){ out.innerHTML = `<p class="warn">${L2('All x values are equal, so Σ(x − x̄)² = 0: no slope can be found.', 'Ella x values-um same, so Σ(x − x̄)² = 0: slope kandupidikka mudiyaadhu.')}</p>`; return; }
        const dx = xs.map(x => x - f.xm), dy = ys.map(y => y - f.ym), yh = xs.map(x => f.w * x + f.b), e = yh.map((v, i) => v - ys[i]);
        const sse = e.reduce((s, v) => s + v * v, 0), sst = dy.reduce((s, v) => s + v * v, 0), r2 = sst > 0 ? 1 - sse / sst : 1, z = r2 >= 0.9 ? 'ok' : r2 >= 0.5 ? 'mid' : 'bad';
        const row = (lab, a) => `<tr><th>${lab}</th>${a.map(v => `<td>${nn(v)}</td>`).join('')}</tr>`;
        let h = '<ol class="mh-steps">';
        h += `<li><div class="mh-st">${L2('Means:', 'Means:')}</div><div class="mh-sm">${tex(`n = ${n},\\quad \\bar x = \\tfrac{${nn(xs.reduce((s, v) => s + v, 0))}}{${n}} = ${nn(f.xm)},\\quad \\bar y = \\tfrac{${nn(ys.reduce((s, v) => s + v, 0))}}{${n}} = ${nn(f.ym)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Deviation table:', 'Deviation table:')}</div><table class="t">${row('x', xs)}${row('y', ys)}${row('x − x̄', dx)}${row('y − ȳ', dy)}${row('(x − x̄)(y − ȳ)', dx.map((v, i) => v * dy[i]))}${row('(x − x̄)²', dx.map(v => v * v))}</table><div class="mh-sm">${tex(`S_{xy} = ${nn(f.sxy)},\\qquad S_{xx} = ${nn(f.sxx)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Slope and intercept:', 'Slope, intercept:')}</div><div class="mh-sm">${tex(`w = \\frac{S_{xy}}{S_{xx}} = \\frac{${nn(f.sxy)}}{${nn(f.sxx)}} = ${nn(f.w)},\\qquad b = \\bar y - w\\bar x = ${nn(f.ym)} - ${nn(f.w)}(${nn(f.xm)}) = ${nn(f.b)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Predictions, residuals and squares:', 'Predictions, residuals, squares:')}</div><table class="t">${row('ŷ', yh)}${row('e = ŷ − y', e)}${row('e²', e.map(v => v * v))}</table><div class="mh-sm">${tex(`\\textstyle\\sum e = ${nn(e.reduce((s, v) => s + v, 0))},\\quad \\text{SSE} = ${nn(sse)},\\quad \\text{MSE} = \\tfrac{${nn(sse)}}{${n}} = ${nn(sse / n)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Goodness of fit:', 'Fit evlo nalladhu:')}</div><div class="mh-sm">${tex(`R^2 = 1 - \\frac{\\text{SSE}}{\\sum (y - \\bar y)^2} = 1 - \\frac{${nn(sse)}}{${nn(sst)}} = ${nn(r2)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Prediction for the new x:', 'Pudhu x-ku prediction:')}</div><div class="mh-sm">${tex(`\\hat y(${nn(xn)}) = ${nn(f.w)}(${nn(xn)}) ${f.b < 0 ? '-' : '+'} ${nn(Math.abs(f.b))} = ${nn(f.w * xn + f.b)}`)}</div></li></ol>`;
        const inside = xn >= Math.min(...xs) && xn <= Math.max(...xs);
        h += `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ R² = ${nn(r2)}: the line explains almost all the spread of y.`, `✅ R² = ${nn(r2)}: y spread-a kittatthatta muzhusaa line explain pannudhu.`) : z === 'mid' ? L2(`⚠ R² = ${nn(r2)}: a rough trend only.`, `⚠ R² = ${nn(r2)}: rough trend mattum.`) : L2(`❌ R² = ${nn(r2)}: a straight line does not describe this data.`, `❌ R² = ${nn(r2)}: straight line indha data-va describe pannala.`)}${inside ? '' : L2(' The new x is outside the data range: be careful (extrapolation).', ' Pudhu x data range-ku veliya: jaakradhai (extrapolation).')}</div><div class="mh-ans">ŷ = ${lineTex(f.w, f.b)}, MSE = ${nn(sse / n)}, ŷ(${nn(xn)}) = ${nn(f.w * xn + f.b)}</div>`;
        out.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Least squares from scratch: the rent line', kind: 'Data written in the code',
    say: 'The five Velachery flats, the least-squares formulas written as loops, then the MSE and the rent of a 900 sq ft flat. Every number matches the worked example on the slides. Trace it step by step.',
    say_tg: 'Anju Velachery flats, loops-aa ezhudhuna least-squares formulas, appuram MSE, 900 sq ft flat-oda rent. Ovvoru number-um slides-la irukura worked example-oda match aagum. Step by step trace pannunga.',
    code: `area = [4, 6, 8, 10, 12]        # hundreds of sq ft
rent = [10, 13, 17, 20, 25]     # thousand Rs per month
n = len(area)
xm = sum(area) / n
ym = sum(rent) / n
sxy = 0
sxx = 0
for x, y in zip(area, rent):
    sxy = sxy + (x - xm) * (y - ym)
    sxx = sxx + (x - xm) ** 2
w = sxy / sxx
b = ym - w * xm
print("means:", xm, ym)
print("Sxy =", sxy, " Sxx =", sxx)
print("w =", round(w, 2), " b =", round(b, 2))
sse = 0
for x, y in zip(area, rent):
    e = w * x + b - y
    sse = sse + e ** 2
print("MSE =", round(sse / n, 2))
print("Rent for 900 sq ft: Rs", round((w * 9 + b) * 1000))`,
    vars: [['area, rent', 'the five flats', 'written in the code', 'x, y'], ['xm, ym', 'the means of x and y', 'sum ÷ n', 'x̄ = 8, ȳ = 17'], ['sxy', 'sum of the products of the deviations', 'adds (x − xm)(y − ym) for every flat', 'Sxy = 74'], ['sxx', 'sum of the squared x deviations', 'adds (x − xm)² for every flat', 'Sxx = 40'], ['w, b', 'slope and intercept of the best line', 'sxy / sxx and ym − w·xm', '1.85 and 2.2'], ['e', 'residual of one flat', 'w·x + b − y', '−0.4, 0.3, 0, 0.7, −0.6'], ['sse', 'sum of squared residuals', 'adds e² for every flat', '1.10, so MSE = 0.22']],
    vars_tg: [['anju flats', 'code-la ezhudhirukku'], ['x, y-oda means', 'sum ÷ n'], ['deviations products-oda sum', 'ovvoru flat-kkum (x − xm)(y − ym) add'], ['x deviations squares-oda sum', 'ovvoru flat-kkum (x − xm)² add'], ['best line-oda slope, intercept', 'sxy / sxx, ym − w·xm'], ['oru flat-oda residual', 'w·x + b − y'], ['squared residuals sum', 'ovvoru flat-kkum e² add']],
    help: { problem: 'Fit ŷ = wx + b by least squares to x = 4, 6, 8, 10, 12 and y = 10, 13, 17, 20, 25; find the MSE and predict x = 9.',
      formulas: [[R`w = \frac{\sum (x-\bar x)(y-\bar y)}{\sum (x-\bar x)^2},\quad b = \bar y - w\bar x`, L2s('least squares', 'least squares')], [R`\text{MSE} = \frac1n\sum (wx_i + b - y_i)^2`, L2s('loss', 'loss')]],
      steps: [['Means.', R`\bar x = 8,\ \bar y = 17`], ['Sums from the loop.', R`S_{xy} = 28 + 8 + 0 + 6 + 32 = 74,\quad S_{xx} = 16 + 4 + 0 + 4 + 16 = 40`], ['Line.', R`w = 1.85,\quad b = 17 - 14.8 = 2.2`], ['Residuals and MSE.', R`\text{SSE} = 0.16 + 0.09 + 0 + 0.49 + 0.36 = 1.10,\quad \text{MSE} = 0.22`], ['Prediction.', R`(1.85 \times 9 + 2.2) \times 1000 = 18{,}850`]],
      answer: 'w = 1.85, b = 2.2, MSE = 0.22, Rs 18,850 for 900 sq ft.',
      tg: { problem: 'x = 4, 6, 8, 10, 12, y = 10, 13, 17, 20, 25-ku least squares-aal ŷ = wx + b fit panni, MSE kandupidichu x = 9 predict pannunga.',
        steps: ['Means.', 'Loop-la irundhu sums.', 'Line.', 'Residuals, MSE.', 'Prediction.'], answer: 'w = 1.85, b = 2.2, MSE = 0.22, 900 sq ft-ku Rs 18,850.' } } },

  { t: 'Gradient descent with numpy: raw x against scaled x', kind: 'Library: numpy + matplotlib',
    say: 'One function trains the line by gradient descent using numpy arrays (all residuals at once). It runs twice: on raw x with η = 0.01 for 1000 epochs, and on standardised x with η = 0.1 for only 50 epochs. The plot shows the MSE per epoch on a log scale. (Use <b>Run</b>: 1000 epochs is too long for the step tracer.)',
    say_tg: 'Oru function numpy arrays vechu (ella residuals-um ore thadava) gradient descent-aal line-a train pannum. Rendu thadava odum: raw x-la η = 0.01, 1000 epochs; standardised x-la η = 0.1, 50 epochs mattum. Plot ovvoru epoch-um MSE-a log scale-la kaattum. (<b>Run</b> use pannunga: 1000 epochs step tracer-ku romba neelam.)',
    code: `import numpy as np
import matplotlib.pyplot as plt

x = np.array([4, 6, 8, 10, 12], dtype=float)
y = np.array([10, 13, 17, 20, 25], dtype=float)

def train(x, y, eta, epochs):
    w, b = 0.0, 0.0
    hist = []
    for epoch in range(epochs):
        e = w * x + b - y              # all five residuals at once
        dw = 2 * np.mean(e * x)
        db = 2 * np.mean(e)
        w = w - eta * dw
        b = b - eta * db
        hist.append(np.mean((w * x + b - y) ** 2))
    return w, b, hist

w1, b1, h1 = train(x, y, 0.01, 1000)
print("raw x, eta 0.01, 1000 epochs:", round(w1, 3), round(b1, 3), " MSE", round(h1[-1], 4))

mu, sd = x.mean(), x.std()
z = (x - mu) / sd
ws, bs, h2 = train(z, y, 0.1, 50)
w2 = ws / sd
b2 = bs - ws * mu / sd
print("scaled x, eta 0.1, 50 epochs:", round(w2, 3), round(b2, 3), " MSE", round(h2[-1], 4))

plt.plot(h1[:50], label="raw x, eta 0.01")
plt.plot(h2, label="scaled x, eta 0.1")
plt.yscale("log")
plt.xlabel("epoch")
plt.ylabel("MSE")
plt.legend()
plt.show()`,
    vars: [['x, y', 'numpy arrays of the five flats', 'np.array(..., dtype=float)', 'x, y'], ['e', 'all residuals at once (an array)', 'w * x + b - y', 'e = ŷ − y'], ['dw, db', 'gradients of the MSE', '2 * np.mean(e * x), 2 * np.mean(e)', '−301.6, −34 in epoch 1 (raw)'], ['hist', 'MSE after every epoch', 'append np.mean(e²)', '66.87, 14.53, 3.554, …'], ['mu, sd', 'mean and standard deviation of x', 'x.mean(), x.std()', 'μ = 8, σ = 2.828'], ['z', 'standardised x', '(x − mu) / sd', '−1.414 … 1.414'], ['w2, b2', 'scaled weights converted back', 'ws / sd, bs − ws·mu / sd', '1.85, 2.2']],
    vars_tg: [['anju flats-oda numpy arrays', 'np.array(..., dtype=float)'], ['ella residuals-um ore thadava (array)', 'w * x + b - y'], ['MSE gradients', '2 * np.mean(e * x), 2 * np.mean(e)'], ['ovvoru epoch-um MSE', 'np.mean(e²) append'], ['x-oda mean, standard deviation', 'x.mean(), x.std()'], ['standardised x', '(x − mu) / sd'], ['scaled weights thirumba maathinadhu', 'ws / sd, bs − ws·mu / sd']],
    help: { problem: 'Compare gradient descent on raw x (η = 0.01, 1000 epochs) and on standardised x (η = 0.1, 50 epochs) for the rent data.',
      formulas: [[R`\frac{\partial J}{\partial w} = 2\,\overline{e\,x},\quad \frac{\partial J}{\partial b} = 2\,\bar e`, L2s('MSE gradients as means', 'means-aa MSE gradients')], [R`z = \frac{x - \mu}{\sigma},\quad w = \frac{w_s}{\sigma},\ b = b_s - \frac{w_s\mu}{\sigma}`, L2s('scaling and converting back', 'scaling, thirumba maathradhu')]],
      steps: [['Raw epoch 1 from 0, 0.', R`dw = -301.6,\ db = -34 \Rightarrow w = 3.016,\ b = 0.34`], ['Raw after 1000 epochs: b is still behind.', R`w = 1.874,\ b = 1.981,\ \text{MSE} = 0.2253`], ['Scaled data: μ = 8, σ = √8.', R`z = -1.414, -0.707, 0, 0.707, 1.414`], ['Scaled after 50 epochs (factor 0.8 per epoch).', R`w_s = 5.233,\ b_s = 17`], ['Convert back.', R`w = 1.85,\ b = 2.2,\ \text{MSE} = 0.22`]],
      answer: 'Raw: 1.874, 1.981 (MSE 0.2253) after 1000 epochs. Scaled: 1.85, 2.2 (MSE 0.22) after 50 epochs.',
      tg: { problem: 'Rent data-la raw x (η = 0.01, 1000 epochs), standardised x (η = 0.1, 50 epochs) gradient descent compare pannunga.',
        steps: ['0, 0-la irundhu raw epoch 1.', '1000 epochs-ku appuram raw: b innum pinnaadi.', 'Scaled data: μ = 8, σ = √8.', '50 epochs-ku appuram scaled (ovvoru epoch-um factor 0.8).', 'Thirumba maathunga.'],
        answer: 'Raw: 1000 epochs-ku appuram 1.874, 1.981 (MSE 0.2253). Scaled: 50 epochs-ku appuram 1.85, 2.2 (MSE 0.22).' } } },

  { t: 'Logistic regression from scratch: pass or fail', kind: 'Library: numpy + matplotlib',
    say: 'Gradient descent on the log-loss for the six students (η = 0.5, 2000 epochs), then the probabilities, the boundary, the confusion matrix (Topic 9) and the S-curve plot. (Use <b>Run</b>.)',
    say_tg: 'Aaru students-ku log-loss-la gradient descent (η = 0.5, 2000 epochs), appuram probabilities, boundary, confusion matrix (Topic 9), S-curve plot. (<b>Run</b> use pannunga.)',
    code: `import numpy as np
import matplotlib.pyplot as plt

hours = np.array([1, 2, 3, 4, 5, 6], dtype=float)
passed = np.array([0, 0, 1, 0, 1, 1])

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

w, b, eta = 0.0, 0.0, 0.5
for epoch in range(2000):
    p = sigmoid(w * hours + b)
    w = w - eta * np.mean((p - passed) * hours)
    b = b - eta * np.mean(p - passed)

p = sigmoid(w * hours + b)
loss = -np.mean(passed * np.log(p) + (1 - passed) * np.log(1 - p))
pred = (p >= 0.5).astype(int)
print("w =", round(w, 3), " b =", round(b, 3), " boundary =", round(-b / w, 2), "hours")
print("probabilities:", np.round(p, 3))
print("predicted:", pred, " true:", passed)
tp = np.sum((pred == 1) & (passed == 1))
tn = np.sum((pred == 0) & (passed == 0))
fp = np.sum((pred == 1) & (passed == 0))
fn = np.sum((pred == 0) & (passed == 1))
print("TP TN FP FN:", tp, tn, fp, fn, " accuracy =", round((tp + tn) / 6, 3))
print("mean log-loss =", round(loss, 3))
print("P(pass | 4.5 hours) =", round(sigmoid(w * 4.5 + b), 3))

xs = np.linspace(0, 7, 100)
plt.plot(xs, sigmoid(w * xs + b), label="P(pass)")
plt.scatter(hours, passed, c=passed, cmap="RdYlGn", s=80)
plt.axhline(0.5, linestyle="--", color="gray")
plt.axvline(-b / w, linestyle=":", color="purple")
plt.xlabel("hours studied")
plt.ylabel("probability of passing")
plt.legend()
plt.show()`,
    vars: [['hours, passed', 'the six students: x and the label y', 'written in the code', 'x, y'], ['p', 'probability of passing for every student', 'sigmoid(w * hours + b)', '0.5 each at the start'], ['w, b', 'weight and bias being learnt', 'w − η·mean((p − y)x), b − η·mean(p − y)', '→ 1.214, −4.249'], ['loss', 'mean log-loss', '−mean(y ln p + (1 − y) ln(1 − p))', '0.413'], ['pred', 'predicted class', 'p ≥ 0.5', '0 0 0 1 1 1'], ['tp, tn, fp, fn', 'cells of the confusion matrix', 'count matching pairs', '2, 2, 1, 1']],
    vars_tg: [['aaru students: x, label y', 'code-la ezhudhirukku'], ['ovvoru student-kkum pass probability', 'sigmoid(w * hours + b)'], ['learn aagura weight, bias', 'w − η·mean((p − y)x), b − η·mean(p − y)'], ['mean log-loss', '−mean(y ln p + (1 − y) ln(1 − p))'], ['predict panna class', 'p ≥ 0.5'], ['confusion matrix cells', 'match aagura pairs count']],
    help: { problem: 'Train p = σ(wx + b) on hours 1–6 with pass = 0, 0, 1, 0, 1, 1 by gradient descent on the log-loss; evaluate it.',
      formulas: [[R`w \leftarrow w - \eta\,\overline{(p - y)x},\quad b \leftarrow b - \eta\,\overline{(p - y)}`, L2s('log-loss gradient step', 'log-loss gradient step')], [R`J = -\overline{y\ln p + (1-y)\ln(1-p)}`, L2s('mean log-loss', 'mean log-loss')]],
      steps: [['Epoch 1 from 0, 0: p = 0.5 for all.', R`\overline{(p - y)x} = -3.5/6 = -0.5833,\quad \overline{p - y} = 0`], ['Update.', R`w = 0.2917,\ b = 0`], ['After 2000 epochs.', R`w = 1.214,\ b = -4.249,\ x^* = 3.5`], ['Probabilities and classes.', R`p = 0.046, 0.139, 0.353, 0.647, 0.861, 0.954 \Rightarrow 0, 0, 0, 1, 1, 1`], ['Evaluation.', R`TP = 2,\ TN = 2,\ FP = 1,\ FN = 1,\ \text{acc} = 0.667,\ J = 0.413`]],
      answer: 'w = 1.214, b = −4.249, boundary 3.5 h, accuracy 0.667, mean log-loss 0.413, P(pass | 4.5 h) = 0.771.',
      tg: { problem: 'Hours 1–6, pass = 0, 0, 1, 0, 1, 1-la p = σ(wx + b)-a log-loss gradient descent-aal train panni evaluate pannunga.',
        steps: ['0, 0-la irundhu epoch 1: ellarukkum p = 0.5.', 'Update.', '2000 epochs-ku appuram.', 'Probabilities, classes.', 'Evaluation.'],
        answer: 'w = 1.214, b = −4.249, boundary 3.5 h, accuracy 0.667, mean log-loss 0.413, P(pass | 4.5 h) = 0.771.' } } },

  { t: 'scikit-learn: both models in a few lines', kind: 'Library: scikit-learn',
    say: '<code>LinearRegression</code> and <code>LogisticRegression</code> on the same two data sets. The numbers match the hand working and our gradient descent. The last line shows what the default penalty (C = 1) does.',
    say_tg: 'Adhe rendu data sets-la <code>LinearRegression</code>, <code>LogisticRegression</code>. Numbers kai working-oda-um namma gradient descent-oda-um match aagum. Kadaisi line default penalty (C = 1) enna pannum nu kaattum.',
    code: `from sklearn.linear_model import LinearRegression, LogisticRegression

X = [[4], [6], [8], [10], [12]]       # area in hundreds of sq ft: one column
y = [10, 13, 17, 20, 25]              # rent in thousand Rs
lin = LinearRegression().fit(X, y)
print("w =", round(lin.coef_[0], 3), " b =", round(lin.intercept_, 3))
print("rent for 900 sq ft:", round(lin.predict([[9]])[0], 2), "thousand")
print("R^2 =", round(lin.score(X, y), 4))

H = [[1], [2], [3], [4], [5], [6]]    # hours studied
p = [0, 0, 1, 0, 1, 1]                # pass = 1
log = LogisticRegression(C=1e6, max_iter=1000).fit(H, p)
print("w =", round(log.coef_[0][0], 3), " b =", round(log.intercept_[0], 3))
print("P(fail), P(pass) for 4.5 hours:", log.predict_proba([[4.5]]).round(3))
print("classes for 2 and 4.5 hours:", log.predict([[2], [4.5]]))
print("accuracy =", round(log.score(H, p), 3))
default = LogisticRegression().fit(H, p)
print("default C = 1: w =", round(default.coef_[0][0], 3), " b =", round(default.intercept_[0], 3))`,
    vars: [['X, H', 'the inputs as 2-D tables (one column)', 'lists of one-item lists', '[[4], [6], …]'], ['lin', 'the fitted linear model', 'LinearRegression().fit(X, y)', 'least squares'], ['lin.coef_, lin.intercept_', 'learnt w and b', 'attributes after fit', '1.85, 2.2'], ['lin.score', 'R² on the data', 'score(X, y)', '0.992'], ['log', 'the fitted logistic model', 'LogisticRegression(C=1e6).fit(H, p)', 'gradient-descent answer'], ['predict_proba', 'probabilities of class 0 and class 1', 'one column per class', '[0.229, 0.771]'], ['default', 'logistic model with the default penalty', 'LogisticRegression() (C = 1)', 'w = 0.767']],
    vars_tg: [['inputs 2-D tables-aa (ore column)', 'ore item lists-oda list'], ['fit aana linear model', 'LinearRegression().fit(X, y)'], ['learn aana w, b', 'fit-ku appuram attributes'], ['data-la R²', 'score(X, y)'], ['fit aana logistic model', 'LogisticRegression(C=1e6).fit(H, p)'], ['class 0, class 1 probabilities', 'class-ku oru column'], ['default penalty-oda logistic model', 'LogisticRegression() (C = 1)']],
    help: { problem: 'Fit both models with scikit-learn and compare with the hand numbers.',
      formulas: [[R`\hat y = \texttt{coef\_}\cdot x + \texttt{intercept\_}`, L2s('what the attributes mean', 'attributes artham')], [R`\texttt{predict\_proba} = [1 - p,\ p]`, L2s('two columns: class 0, class 1', 'rendu columns: class 0, class 1')]],
      steps: [['Linear model.', R`w = 1.85,\ b = 2.2,\ R^2 = 0.992`], ['Prediction for x = 9.', R`18.85`], ['Logistic model with C = 1e6.', R`w = 1.214,\ b = -4.249`], ['Probabilities for 4.5 hours.', R`[0.229,\ 0.771]`], ['Default C = 1 shrinks the weight.', R`w = 0.767,\ b = -2.685`]],
      answer: 'scikit-learn gives the same numbers as the hand working, once the default penalty is switched almost off (C = 1e6).',
      tg: { problem: 'Scikit-learn-la rendu models-ayum fit panni kai numbers-oda compare pannunga.',
        steps: ['Linear model.', 'x = 9-ku prediction.', 'C = 1e6-oda logistic model.', '4.5 hours-ku probabilities.', 'Default C = 1 weight-a sinnadhaakkum.'],
        answer: 'Default penalty-a kittatthatta off panna (C = 1e6) scikit-learn kai working-oda adhe numbers kudukkum.' } } },

  { t: 'Real world: a fair rent from area and metro distance', kind: 'Data typed by the user',
    input: '900\n1.0',
    say: 'Eight Velachery flats with two features: area and distance to the metro. <code>LinearRegression</code> learns one weight per feature (ŷ = w · x + b, Topic 3). Type your flat\'s area and distance; the program prints a fair rent. Try 900 sq ft at 1 km and then at 3 km.',
    say_tg: 'Rendu features-oda ettu Velachery flats: area, metro-ku dooram. <code>LinearRegression</code> ovvoru feature-kkum oru weight learn pannum (ŷ = w · x + b, Topic 3). Unga flat area, dooram type pannunga; program oru sariyaana rent print pannum. 900 sq ft, 1 km, appuram 3 km try pannunga.',
    code: `from sklearn.linear_model import LinearRegression
import numpy as np

# Velachery flats: area (sq ft), distance to the metro (km), rent (Rs per month)
area = [450, 600, 750, 900, 1000, 1100, 1200, 1350]
dist = [0.5, 2.0, 1.0, 3.0, 0.8, 2.5, 1.5, 4.0]
rent = [11000, 12500, 16000, 15500, 21000, 19500, 23000, 22500]
X = np.column_stack([area, dist])         # 8 rows, 2 columns
model = LinearRegression().fit(X, rent)
w1, w2 = model.coef_
print(f"rent = {w1:.2f} * area + ({w2:.2f}) * km + {model.intercept_:.2f}")
print(f"R^2 = {model.score(X, rent):.4f}")
a = float(input("Area of your flat (sq ft): "))
d = float(input("Distance to the metro (km): "))
guess = model.predict([[a, d]])[0]
print(f"Fair rent for {a:.0f} sq ft, {d} km from the metro: Rs {guess:.0f}")`,
    vars: [['area, dist, rent', 'eight flats: two features and the label', 'written in the code', 'x₁, x₂, y'], ['X', '8 × 2 table of features', 'np.column_stack', 'one row per flat'], ['model.coef_', 'one weight per feature', 'learnt by fit', 'w₁ = 17.50, w₂ = −1387.66'], ['model.intercept_', 'the bias b', 'learnt by fit', '4200.43'], ['a, d', 'your flat', 'typed by you', '900, 1.0'], ['guess', 'predicted rent', 'w₁·a + w₂·d + b', 'Rs 18,563']],
    vars_tg: [['ettu flats: rendu features, label', 'code-la ezhudhirukku'], ['8 × 2 features table', 'np.column_stack'], ['feature-ku oru weight', 'fit learn pannum'], ['bias b', 'fit learn pannum'], ['unga flat', 'neenga type pannadhu'], ['predict panna rent', 'w₁·a + w₂·d + b']],
    help: { problem: 'Fit rent = w₁·area + w₂·km + b to eight flats and predict a 900 sq ft flat 1 km (and 3 km) from the metro.',
      formulas: [[R`\hat y = w_1x_1 + w_2x_2 + b = \mathbf w\cdot\mathbf x + b`, L2s('two features (Topic 3)', 'rendu features (Topic 3)')]],
      steps: [['Learnt weights.', R`w_1 = 17.50,\ w_2 = -1387.66,\ b = 4200.43`], ['Fit.', R`R^2 = 0.9929\ (\text{area alone: } 0.9082)`], ['900 sq ft, 1 km.', R`17.50(900) - 1387.66(1) + 4200.43 \approx 18{,}563`], ['900 sq ft, 3 km: two more km.', R`18{,}563 - 2(1387.66) \approx 15{,}788`]],
      answer: 'rent ≈ 17.50·area − 1387.66·km + 4200; a 900 sq ft flat costs about Rs 18,563 at 1 km and Rs 15,788 at 3 km.',
      tg: { problem: 'Ettu flats-ku rent = w₁·area + w₂·km + b fit panni, metro-la irundhu 1 km (appuram 3 km) dooratthula 900 sq ft flat predict pannunga.',
        steps: ['Learn aana weights.', 'Fit.', '900 sq ft, 1 km.', '900 sq ft, 3 km: innum rendu km.'],
        answer: 'rent ≈ 17.50·area − 1387.66·km + 4200; 900 sq ft flat 1 km-la kittatthatta Rs 18,563, 3 km-la Rs 15,788.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `xs = [4, 6, 8, 10, 12]
ys = [10, 13, 17, 20, 25]
xm = sum(xs) / len(xs)
ym = sum(ys) / len(ys)
w = 1.85
b = ym - w * xm
print(round(b, 1))`, opts: ['2.2', '14.8', '31.8'], ans: '2.2',
    why: 'xm = 8.0, ym = 17.0, so b = 17 − 1.85 × 8 = 17 − 14.8 = 2.2 (printed after rounding, because the computer stores 2.1999999999999993).',
    why_tg: 'xm = 8.0, ym = 17.0, so b = 17 − 1.85 × 8 = 17 − 14.8 = 2.2 (computer 2.1999999999999993 nu store pannum, round panni 2.2 print aagum).' },
  { lv: 'b', code: `errors = [2, -2, 1, -1]
print(sum(errors) / len(errors), sum(e ** 2 for e in errors) / len(errors))`, opts: ['0.0 2.5', '2.5 2.5', '0.0 0.0'], ans: '0.0 2.5',
    why: 'The plain mean of the errors is (2 − 2 + 1 − 1) / 4 = 0.0: the misses cancel. The mean of the squares is (4 + 4 + 1 + 1) / 4 = 2.5: that is the MSE.',
    why_tg: 'Errors-oda plain mean (2 − 2 + 1 − 1) / 4 = 0.0: miss cancel aagudhu. Squares-oda mean (4 + 4 + 1 + 1) / 4 = 2.5: adhu dhaan MSE.' },
  { lv: 'a', code: `xs = [4, 6, 8, 10, 12]
ys = [10, 13, 17, 20, 25]
w, b, eta, n = 0, 0, 0.01, 5
dw = sum(2 * (w * x + b - y) * x for x, y in zip(xs, ys)) / n
db = sum(2 * (w * x + b - y) for x, y in zip(xs, ys)) / n
w, b = w - eta * dw, b - eta * db
print(round(w, 3), round(b, 2))`, opts: ['3.016 0.34', '-3.016 -0.34', '301.6 34.0'], ans: '3.016 0.34',
    why: 'At w = b = 0 the residuals are −y, so dw = 2(−754)/5 = −301.6 and db = 2(−85)/5 = −34. Minus η times a negative: w = 3.016, b = 0.34.',
    why_tg: 'w = b = 0-la residuals = −y, so dw = 2(−754)/5 = −301.6, db = 2(−85)/5 = −34. Negative-a η-aal kazhicha: w = 3.016, b = 0.34.' },
  { lv: 'a', code: `import math
w, b = 1.2, -4.2
x = 3.5
z = w * x + b
p = 1 / (1 + math.exp(-z))
print(round(p, 2))`, opts: ['0.5', '0.0', '1.0'], ans: '0.5',
    why: 'z = 1.2 × 3.5 − 4.2 = 0: x = 3.5 is exactly on the decision boundary, and σ(0) = 1 / (1 + 1) = 0.5.',
    why_tg: 'z = 1.2 × 3.5 − 4.2 = 0: x = 3.5 sariyaa decision boundary mela, σ(0) = 1 / (1 + 1) = 0.5.' },
  { lv: 'a', code: `import math
y, p = 1, 0.01
loss = -(y * math.log(p) + (1 - y) * math.log(1 - p))
print(round(loss, 2))`, opts: ['4.61', '0.01', '0.98'], ans: '4.61',
    why: 'y = 1 keeps only −ln p = −ln 0.01 = 4.605 → 4.61. The model was 99 % sure of the wrong answer, so the loss is big. (0.98 is the squared error (1 − 0.01)².)',
    why_tg: 'y = 1 −ln p-a mattum vechukkum = −ln 0.01 = 4.605 → 4.61. Model thappaana answer-la 99 % sure, so loss periyadhu. (0.98 = squared error (1 − 0.01)².)' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'The least-squares line for the Velachery flats is ŷ = 1.85x + 2.2 (x in hundreds of sq ft, ŷ in thousand Rs). Predict the rent of a 900 sq ft flat, in thousand Rs.', ans: 18.85, tol: 0.01, unit: 'thousand Rs', hint: '900 sq ft is x = 9.',
    trap: v => Math.abs(v - 16.65) < 0.01 ? 'You forgot to add b = 2.2.' : Math.abs(v - 1667.2) < 0.5 ? 'x is in hundreds of sq ft: use x = 9, not 900.' : '',
    steps: [['Change the units.', R`900 \text{ sq ft} \Rightarrow x = 9`], ['Slope part.', R`1.85 \times 9 = 16.65`], ['Add the intercept.', R`16.65 + 2.2 = 18.85`]], answer: 'ŷ = 18.85 thousand = Rs 18,850',
    tg: { q: 'Velachery flats-ku least-squares line ŷ = 1.85x + 2.2 (x nooru sq ft-la, ŷ aayiram Rs-la). 900 sq ft flat-oda rent-a aayiram Rs-la predict pannunga.', hint: '900 sq ft = x = 9.', steps: ['Units maathunga.', 'Slope part.', 'Intercept serunga.'], answer: 'ŷ = 18.85 aayiram = Rs 18,850', trap: 'b = 2.2 serkka marandhuteenga.' } },
  { lv: 'b', q: 'The residuals of the line ŷ = 1.85x + 2.2 on the five flats are −0.4, 0.3, 0, 0.7, −0.6. Find its MSE.', ans: 0.22, tol: 0.001, unit: '', hint: 'Square each residual, add, divide by 5.',
    trap: v => Math.abs(v - 1.1) < 0.001 ? 'That is the sum of squares (SSE). Divide by n = 5.' : Math.abs(v) < 0.001 ? 'That is the plain sum of the residuals. Square them first.' : '',
    steps: [['Squares.', R`0.16,\ 0.09,\ 0,\ 0.49,\ 0.36`], ['Sum.', R`\text{SSE} = 1.10`], ['Mean.', R`\text{MSE} = 1.10 / 5 = 0.22`]], answer: 'MSE = 0.22',
    tg: { q: 'ŷ = 1.85x + 2.2 line-oda anju flats residuals −0.4, 0.3, 0, 0.7, −0.6. Adhoda MSE kandupidinga.', hint: 'Ovvoru residual-ayum square panni, add panni, 5-aal divide.', steps: ['Squares.', 'Sum.', 'Mean.'], answer: 'MSE = 0.22', trap: 'Adhu squares sum (SSE). n = 5-aal divide pannunga.' } },
  { lv: 'a', q: 'Study hours x = 1, 2, 3, 4, 5 and marks y = 50, 55, 65, 70, 80. Find the least-squares slope w.', ans: 7.5, tol: 0.001, unit: 'marks per hour', hint: 'x̄ = 3, ȳ = 64. Products of deviations: 28, 9, 0, 6, 32.',
    trap: v => Math.abs(v - 0.1333) < 0.001 ? 'You divided Sxx by Sxy. w = Sxy / Sxx = 75 / 10.' : Math.abs(v - 41.5) < 0.01 ? 'That is the intercept b. The question asks for the slope w.' : '',
    steps: [['Means.', R`\bar x = 3,\ \bar y = 64`], ['Sums.', R`S_{xy} = 28 + 9 + 0 + 6 + 32 = 75,\quad S_{xx} = 4 + 1 + 0 + 1 + 4 = 10`], ['Slope.', R`w = 75/10 = 7.5`], ['(Intercept, for completeness.)', R`b = 64 - 7.5(3) = 41.5`]], answer: 'w = 7.5 (and b = 41.5)',
    tg: { q: 'Study hours x = 1, 2, 3, 4, 5, marks y = 50, 55, 65, 70, 80. Least-squares slope w kandupidinga.', hint: 'x̄ = 3, ȳ = 64. Deviation products: 28, 9, 0, 6, 32.', steps: ['Means.', 'Sums.', 'Slope.', '(Intercept, muzhumaikku.)'], answer: 'w = 7.5 (b = 41.5)', trap: 'Sxx-a Sxy-aal divide pannirukeenga. w = Sxy / Sxx = 75 / 10.' } },
  { lv: 'a', q: 'Data x = 1, 2, 3 and y = 3, 5, 7. Start w = b = 0, learning rate η = 0.05. Do one gradient-descent step on the MSE. What is the new w? (4 decimal places)', ans: 1.1333, tol: 0.001, unit: '', hint: 'Residuals −3, −5, −7. ∂J/∂w = (2/3)Σe·x.',
    trap: v => Math.abs(v + 1.1333) < 0.002 ? 'Sign: w = w − η·dw, and dw is negative, so w goes up.' : Math.abs(v - 1.7) < 0.002 ? 'You used Σe·x = −34 without the factor 2/n = 2/3.' : '',
    steps: [['Residuals e = ŷ − y at w = b = 0.', R`e = -3,\ -5,\ -7`], ['Sum of e·x.', R`-3 - 10 - 21 = -34`], ['Gradient in w.', R`\tfrac23(-34) = -22.667`], ['Update.', R`w = 0 - 0.05(-22.667) = 1.1333`]], answer: 'w = 1.1333 (and b = 0 − 0.05 × (−10) = 0.5)',
    tg: { q: 'Data x = 1, 2, 3, y = 3, 5, 7. Start w = b = 0, learning rate η = 0.05. MSE-la oru gradient-descent step pannunga. Pudhu w enna? (4 decimal places)', hint: 'Residuals −3, −5, −7. ∂J/∂w = (2/3)Σe·x.', steps: ['w = b = 0-la residuals e = ŷ − y.', 'e·x sum.', 'w-la gradient.', 'Update.'], answer: 'w = 1.1333 (b = 0 − 0.05 × (−10) = 0.5)', trap: 'Sign: w = w − η·dw, dw negative, so w yerum.' } },
  { lv: 'b', q: `A logistic model has w = 1.2 and b = −4.2. Find P(pass) for a student who studies x = 5 hours (4 decimal places). Use ${T(R`e^{-1.8} = 0.1653`)}.`, ans: 0.8581, tol: 0.001, unit: '', hint: 'z = 1.2 × 5 − 4.2 = 1.8, then p = 1 / (1 + e^(−z)).',
    trap: v => Math.abs(v - 1.8) < 0.001 ? 'That is the score z. Put it through the sigmoid.' : Math.abs(v - 0.1419) < 0.002 ? 'That is 1 − p, the probability of failing.' : '',
    steps: [['Score.', R`z = 1.2(5) - 4.2 = 1.8`], ['Exponential.', R`e^{-1.8} = 0.1653`], ['Sigmoid.', R`p = \tfrac{1}{1.1653} = 0.8581`]], answer: 'P(pass) = 0.8581',
    tg: { q: `Oru logistic model-ku w = 1.2, b = −4.2. x = 5 hours padikkura student-ku P(pass) kandupidinga (4 decimal places). ${T(R`e^{-1.8} = 0.1653`)} use pannunga.`, hint: 'z = 1.2 × 5 − 4.2 = 1.8, appuram p = 1 / (1 + e^(−z)).', steps: ['Score.', 'Exponential.', 'Sigmoid.'], answer: 'P(pass) = 0.8581', trap: 'Adhu score z. Adha sigmoid vazhiya anuppunga.' } },
  { lv: 'a', q: 'A student passed (y = 1) but the model gave p = 0.1. Find the log-loss (natural log, 4 decimal places).', ans: 2.3026, tol: 0.001, unit: '', hint: 'y = 1, so L = −ln p.',
    trap: v => Math.abs(v - 1) < 0.001 ? 'That uses log₁₀. The log-loss uses the natural log ln.' : Math.abs(v - 3.3219) < 0.002 ? 'That uses log₂. The log-loss uses the natural log ln.' : Math.abs(v - 0.81) < 0.001 ? 'That is the squared error (1 − p)², not the log-loss.' : '',
    steps: [['Which term survives.', R`y = 1:\ L = -\ln p`], ['Put in p.', R`L = -\ln 0.1`], ['Value.', R`L = 2.3026`]], answer: 'L = 2.3026',
    tg: { q: 'Student pass (y = 1), aanaa model p = 0.1 kuduthadhu. Log-loss kandupidinga (natural log, 4 decimal places).', hint: 'y = 1, so L = −ln p.', steps: ['Endha term irukkum.', 'p podunga.', 'Value.'], answer: 'L = 2.3026', trap: 'Adhu log₁₀. Log-loss natural log ln use pannum.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Least squares by hand: marks and study hours', q: 'x = study hours 1, 2, 3, 4, 5; y = marks 50, 55, 65, 70, 80. Fit ŷ = wx + b by least squares and predict the marks for 6 hours.',
    steps: [{ l: 'Mean of x:', pre: R`\bar x =`, ans: 3, tol: 0, hint: '15 ÷ 5.' },
      { l: 'Mean of y:', pre: R`\bar y =`, ans: 64, tol: 0, hint: '320 ÷ 5.' },
      { l: 'Sum of products of deviations:', pre: R`S_{xy} = \sum (x-\bar x)(y-\bar y) =`, ans: 75, tol: 0, hint: '(−2)(−14) + (−1)(−9) + 0 + (1)(6) + (2)(16).' },
      { l: 'Sum of squared x deviations:', pre: R`S_{xx} =`, ans: 10, tol: 0, hint: '4 + 1 + 0 + 1 + 4.' },
      { l: 'Slope:', pre: R`w = S_{xy}/S_{xx} =`, ans: 7.5, hint: '75 ÷ 10.' },
      { l: 'Intercept:', pre: R`b = \bar y - w\bar x =`, ans: 41.5, hint: '64 − 7.5 × 3.' },
      { l: 'Prediction for 6 hours:', pre: R`\hat y(6) =`, ans: 86.5, hint: '7.5 × 6 + 41.5.' }],
    answer: 'ŷ = 7.5x + 41.5; 6 hours → 86.5 marks.',
    tg: { t: 'Kaila least squares: marks, study hours', q: 'x = study hours 1, 2, 3, 4, 5; y = marks 50, 55, 65, 70, 80. Least squares-aal ŷ = wx + b fit panni 6 hours-ku marks predict pannunga.',
      steps: ['x mean:', 'y mean:', 'Deviation products sum:', 'x deviation squares sum:', 'Slope:', 'Intercept:', '6 hours-ku prediction:'],
      hints: ['15 ÷ 5.', '320 ÷ 5.', '(−2)(−14) + (−1)(−9) + 0 + (1)(6) + (2)(16).', '4 + 1 + 0 + 1 + 4.', '75 ÷ 10.', '64 − 7.5 × 3.', '7.5 × 6 + 41.5.'], answer: 'ŷ = 7.5x + 41.5; 6 hours → 86.5 marks.' } },
  { lv: 'a', t: 'One gradient-descent step for linear regression', q: 'Data x = 1, 2, 3 and y = 2, 3, 5. Start w = 1, b = 0, learning rate η = 0.1. Loss J = MSE. Do one step.',
    steps: [{ l: 'MSE before (residuals −1, −1, −2):', pre: R`J =`, ans: 2, tol: 0.001, hint: '(1 + 1 + 4) ÷ 3.' },
      { l: 'Gradient in w:', pre: R`\tfrac{\partial J}{\partial w} = \tfrac23\sum e\,x =`, ans: -6, tol: 0.001, hint: 'Σe·x = −1 − 2 − 6 = −9; times 2/3.' },
      { l: 'Gradient in b:', pre: R`\tfrac{\partial J}{\partial b} = \tfrac23\sum e =`, ans: -2.6667, tol: 0.001, hint: 'Σe = −4; times 2/3.' },
      { l: 'New w:', pre: R`w = 1 - 0.1(-6) =`, ans: 1.6, tol: 0.001, hint: '1 + 0.6.' },
      { l: 'New b:', pre: R`b = 0 - 0.1(-2.6667) =`, ans: 0.2667, tol: 0.001, hint: '0 + 0.26667.' },
      { l: 'MSE after (residuals −0.1333, 0.4667, 0.0667):', pre: R`J =`, ans: 0.08, tol: 0.001, hint: '(0.0178 + 0.2178 + 0.0044) ÷ 3.' }],
    answer: 'w = 1.6, b = 0.2667; the MSE falls from 2 to 0.08.',
    tg: { t: 'Linear regression-ku oru gradient-descent step', q: 'Data x = 1, 2, 3, y = 2, 3, 5. Start w = 1, b = 0, learning rate η = 0.1. Loss J = MSE. Oru step pannunga.',
      steps: ['Munnaadi MSE (residuals −1, −1, −2):', 'w-la gradient:', 'b-la gradient:', 'Pudhu w:', 'Pudhu b:', 'Appuram MSE (residuals −0.1333, 0.4667, 0.0667):'],
      hints: ['(1 + 1 + 4) ÷ 3.', 'Σe·x = −1 − 2 − 6 = −9; × 2/3.', 'Σe = −4; × 2/3.', '1 + 0.6.', '0 + 0.26667.', '(0.0178 + 0.2178 + 0.0044) ÷ 3.'], answer: 'w = 1.6, b = 0.2667; MSE 2-la irundhu 0.08.' } },
  { lv: 'a', t: 'One step of logistic regression', q: 'One student: x = 3 hours, failed (y = 0). Start w = 0.5, b = −0.5, learning rate η = 0.2. Use the log-loss. Do one step and check the new loss.',
    steps: [{ l: 'Score:', pre: R`z = 0.5(3) - 0.5 =`, ans: 1, tol: 0, hint: 'w·x + b.' },
      { l: 'Probability of passing:', pre: R`p = \sigma(1) =`, ans: 0.7311, tol: 0.0005, hint: '1 ÷ (1 + 0.3679).' },
      { l: 'Log-loss (y = 0):', pre: R`L = -\ln(1 - p) =`, ans: 1.3133, tol: 0.002, hint: '−ln 0.2689.' },
      { l: 'Gradient in w:', pre: R`(p - y)\,x =`, ans: 2.1932, tol: 0.002, hint: '0.7311 × 3.' },
      { l: 'New w:', pre: R`w = 0.5 - 0.2(2.1932) =`, ans: 0.0614, tol: 0.001, hint: '0.5 − 0.4386.' },
      { l: 'New b:', pre: R`b = -0.5 - 0.2(0.7311) =`, ans: -0.6462, tol: 0.001, hint: '−0.5 − 0.1462.' },
      { l: 'New probability:', pre: R`p = \sigma(0.0614 \times 3 - 0.6462) = \sigma(-0.4621) =`, ans: 0.3865, tol: 0.002, hint: '1 ÷ (1 + e^0.4621) = 1 ÷ 2.5874.' },
      { l: 'New log-loss:', pre: R`L = -\ln(1 - 0.3865) =`, ans: 0.4885, tol: 0.003, hint: '−ln 0.6135.' }],
    answer: 'w = 0.0614, b = −0.6462; P(pass) falls from 0.731 to 0.386 and the loss from 1.313 to 0.489.',
    tg: { t: 'Logistic regression-oda oru step', q: 'Oru student: x = 3 hours, fail (y = 0). Start w = 0.5, b = −0.5, learning rate η = 0.2. Log-loss use pannunga. Oru step panni pudhu loss check pannunga.',
      steps: ['Score:', 'Pass probability:', 'Log-loss (y = 0):', 'w-la gradient:', 'Pudhu w:', 'Pudhu b:', 'Pudhu probability:', 'Pudhu log-loss:'],
      hints: ['w·x + b.', '1 ÷ (1 + 0.3679).', '−ln 0.2689.', '0.7311 × 3.', '0.5 − 0.4386.', '−0.5 − 0.1462.', '1 ÷ (1 + e^0.4621) = 1 ÷ 2.5874.', '−ln 0.6135.'], answer: 'w = 0.0614, b = −0.6462; P(pass) 0.731-la irundhu 0.386, loss 1.313-la irundhu 0.489.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_HEAD = `import math

def standardise(X):
    n, d = len(X), len(X[0])
    mu = [sum(row[j] for row in X) / n for j in range(d)]
    sd = [(sum((row[j] - mu[j]) ** 2 for row in X) / n) ** 0.5 for j in range(d)]
    Z = [[(row[j] - mu[j]) / sd[j] for j in range(d)] for row in X]
    return Z, mu, sd

def dot(w, x):
    return sum(wj * xj for wj, xj in zip(w, x))

def sigmoid(z):
    return 1 / (1 + math.exp(-z))
`;
const PROJ_TAIL = `
from sklearn.linear_model import LinearRegression, LogisticRegression

area = [[4], [6], [8], [10], [12]]
rent = [10, 13, 17, 20, 25]
lin = LinearRegressionGD(0.1, 500).fit(area, rent)
sk_lin = LinearRegression().fit(area, rent)
print(f"Linear    ours:    w = {lin.coef_[0]:.3f}, b = {lin.intercept_:.3f}")
print(f"Linear    sklearn: w = {sk_lin.coef_[0]:.3f}, b = {sk_lin.intercept_:.3f}")
print(f"Rent for 900 sq ft: {lin.predict([[9]])[0]:.2f} thousand Rs")

hours = [[1], [2], [3], [4], [5], [6]]
passed = [0, 0, 1, 0, 1, 1]
log = LogisticRegressionGD(0.5, 2000).fit(hours, passed)
sk_log = LogisticRegression(C=1e6, max_iter=1000).fit(hours, passed)
print(f"Logistic  ours:    w = {log.coef_[0]:.3f}, b = {log.intercept_:.3f}")
print(f"Logistic  sklearn: w = {sk_log.coef_[0][0]:.3f}, b = {sk_log.intercept_[0]:.3f}")
print(f"P(pass | 4.5 hours) = {log.predict_proba([[4.5]])[0]:.3f}")
print("Classes for 2 and 4.5 hours:", log.predict([[2], [4.5]]))`;
const PROJ_PRED = `
    def predict(self, X):
        return [dot(self.coef_, x) + self.intercept_ for x in X]
`;
const PROJ_PROBA = `
    def predict_proba(self, X):
        return [sigmoid(dot(self.coef_, x) + self.intercept_) for x in X]

    def predict(self, X):
        return [1 if p >= 0.5 else 0 for p in self.predict_proba(X)]
`;
const PROJ_INIT = (eta, ep) => `    def __init__(self, eta=${eta}, epochs=${ep}):
        self.eta = eta
        self.epochs = epochs
`;
const PROJ_BACK = `        self.coef_ = [w[j] / sd[j] for j in range(d)]
        self.intercept_ = b - sum(w[j] * mu[j] / sd[j] for j in range(d))
        return self
`;
const PROJ_START = `        Z, mu, sd = standardise(X)
        n, d = len(Z), len(Z[0])
        w, b = [0.0] * d, 0.0
`;
const PROJ_LOOP = (err, two) => `        for epoch in range(self.epochs):
            dw, db = [0.0] * d, 0.0
            for z, t in zip(Z, y):
                ${err}
                for j in range(d):
                    dw[j] += ${two}e * z[j] / n
                db += ${two}e / n
            w = [wj - self.eta * gj for wj, gj in zip(w, dw)]
            b = b - self.eta * db
`;
const TRYIT = [
  { label: 'Basic', title: 'Prediction and MSE', task: 'Complete <code>mse(w, b, xs, ys)</code>: the average of (w·x + b − y)² over all the points. <code>predict</code> is given. The checks also use other lines and other data.',
    starter: `def predict(w, b, x):
    return w * x + b

def mse(w, b, xs, ys):
    # average of (prediction - truth) squared
    return 0

area = [4, 6, 8, 10, 12]
rent = [10, 13, 17, 20, 25]
print(round(mse(1.85, 2.2, area, rent), 2))
print(round(mse(2, 0, area, rent), 2))`, input: '',
    tests: [['best line: MSE 0.22', 'abs(mse(1.85, 2.2, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25]) - 0.22) < 1e-9'], ['line 2x: MSE 1.4', 'abs(mse(2, 0, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25]) - 1.4) < 1e-9'], ['other data: mse(1, 1, [1, 2], [3, 3]) = 0.5', 'abs(mse(1, 1, [1, 2], [3, 3]) - 0.5) < 1e-9'], ['prints 0.22 then 1.4', /^0\.22\s+1\.4\s*$/]],
    hint: 'return sum((predict(w, b, x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)',
    sol: `def predict(w, b, x):
    return w * x + b

def mse(w, b, xs, ys):
    total = 0
    for x, y in zip(xs, ys):
        e = predict(w, b, x) - y
        total = total + e ** 2
    return total / len(xs)

area = [4, 6, 8, 10, 12]
rent = [10, 13, 17, 20, 25]
print(round(mse(1.85, 2.2, area, rent), 2))
print(round(mse(2, 0, area, rent), 2))`,
    tg: { task: '<code>mse(w, b, xs, ys)</code>-a complete pannunga: ella points mela (w·x + b − y)²-oda average. <code>predict</code> kuduthirukku. Checks vera lines, vera data-vum use pannum.', plan: 'total = 0 → ovvoru (x, y)-kkum e = predict − y, total-la e² add → total / len(xs) return.', hint: 'return sum((predict(w, b, x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)' } },

  { label: 'Basic', title: 'Least squares: fit_line', task: 'Complete <code>fit_line(xs, ys)</code> so that it returns the least-squares <code>(w, b)</code>: w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², b = ȳ − w·x̄. The checks use the rent table, the marks table and other data.',
    starter: `def fit_line(xs, ys):
    n = len(xs)
    xm = sum(xs) / n
    ym = sum(ys) / n
    # add up sxy and sxx in a loop, then w = sxy / sxx and b = ym - w * xm
    return 0, 0

w, b = fit_line([4, 6, 8, 10, 12], [10, 13, 17, 20, 25])
print(round(w, 2), round(b, 2))`, input: '',
    tests: [['rent table → (1.85, 2.2)', 'isinstance(fit_line([4, 6, 8, 10, 12], [10, 13, 17, 20, 25]), tuple) and all(abs(a - c) < 1e-9 for a, c in zip(fit_line([4, 6, 8, 10, 12], [10, 13, 17, 20, 25]), (1.85, 2.2)))'], ['marks table → (7.5, 41.5)', 'all(abs(a - c) < 1e-9 for a, c in zip(fit_line([1, 2, 3, 4, 5], [50, 55, 65, 70, 80]), (7.5, 41.5)))'], ['(0, 1), (1, 3), (2, 5) → (2, 1)', 'all(abs(a - c) < 1e-9 for a, c in zip(fit_line([0, 1, 2], [1, 3, 5]), (2, 1)))'], ['prints 1.85 2.2', /^1\.85 2\.2$/m]],
    hint: 'Inside a loop over zip(xs, ys): sxy = sxy + (x - xm) * (y - ym) and sxx = sxx + (x - xm) ** 2. After the loop: w = sxy / sxx, b = ym - w * xm, return w, b.',
    sol: PY_FIT,
    tg: { task: '<code>fit_line(xs, ys)</code>-a complete pannunga, least-squares <code>(w, b)</code> return pannanum: w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², b = ȳ − w·x̄. Checks rent table, marks table, vera data use pannum.', plan: 'sxy = sxx = 0 → zip(xs, ys) mela loop: rendu sums-ayum add → w = sxy / sxx → b = ym − w·xm → return w, b.', hint: 'zip(xs, ys) loop-kulla: sxy = sxy + (x - xm) * (y - ym), sxx = sxx + (x - xm) ** 2. Loop-ku appuram: w = sxy / sxx, b = ym - w * xm, return w, b.' } },

  { label: 'Basic', title: 'One gradient-descent step', task: 'Complete <code>gd_step(w, b, xs, ys, eta)</code>: compute ∂J/∂w = (2/n)Σe·x and ∂J/∂b = (2/n)Σe with e = w·x + b − y, and return the new <code>(w, b)</code>. The checks start from other weights and data too.',
    starter: `def gd_step(w, b, xs, ys, eta):
    n = len(xs)
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        e = w * x + b - y
        # add this point's share of dJ/dw and dJ/db
    return w - eta * dw, b - eta * db

w, b = gd_step(0, 0, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.01)
print(round(w, 3), round(b, 2))`, input: '',
    tests: [['rent from (0, 0), η = 0.01 → (3.016, 0.34)', 'all(abs(a - c) < 1e-9 for a, c in zip(gd_step(0, 0, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.01), (3.016, 0.34)))'], ['other data from (1, 0), η = 0.1 → (1.6, 0.2667)', 'all(abs(a - c) < 1e-4 for a, c in zip(gd_step(1, 0, [1, 2, 3], [2, 3, 5], 0.1), (1.6, 0.266667)))'], ['at the least-squares line nothing moves', 'all(abs(a - c) < 1e-9 for a, c in zip(gd_step(1.85, 2.2, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.01), (1.85, 2.2)))'], ['prints 3.016 0.34', /^3\.016 0\.34$/m]],
    hint: 'In the loop: dw = dw + 2 * e * x / n and db = db + 2 * e / n.',
    sol: `def gd_step(w, b, xs, ys, eta):
    n = len(xs)
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        e = w * x + b - y
        dw = dw + 2 * e * x / n
        db = db + 2 * e / n
    return w - eta * dw, b - eta * db

w, b = gd_step(0, 0, [4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.01)
print(round(w, 3), round(b, 2))`,
    tg: { task: '<code>gd_step(w, b, xs, ys, eta)</code>-a complete pannunga: e = w·x + b − y vechu ∂J/∂w = (2/n)Σe·x, ∂J/∂b = (2/n)Σe kandupidichu pudhu <code>(w, b)</code> return pannunga. Checks vera weights, vera data-la irundhum start pannum.', plan: 'Loop-la ovvoru point-oda e → dw-la 2·e·x/n, db-la 2·e/n add → w − eta·dw, b − eta·db return.', hint: 'Loop-la: dw = dw + 2 * e * x / n, db = db + 2 * e / n.' } },

  { label: 'Challenge', title: 'Scale, train, convert back', task: 'Complete <code>train_scaled(xs, ys, eta, epochs)</code>: the data is already standardised to <code>zs</code>; run gradient descent on (zs, ys) from ws = bs = 0, then convert back with w = ws / sd and b = bs − ws·mu / sd. With the area in plain sq ft (400 … 1200) and η = 0.1 it must give w = 0.0185 per sq ft and b = 2.2.',
    starter: `def train_scaled(xs, ys, eta, epochs):
    n = len(xs)
    mu = sum(xs) / n
    sd = (sum((x - mu) ** 2 for x in xs) / n) ** 0.5
    zs = [(x - mu) / sd for x in xs]
    ws, bs = 0.0, 0.0
    # TODO 1: gradient descent on (zs, ys) for 'epochs' epochs
    # TODO 2: convert back: w = ws / sd, b = bs - ws * mu / sd
    return 0.0, 0.0

w, b = train_scaled([400, 600, 800, 1000, 1200], [10, 13, 17, 20, 25], 0.1, 200)
print(round(w, 4), round(b, 2))`, input: '',
    tests: [['plain sq ft → w = 0.0185, b = 2.2', 'all(abs(a - c) < 1e-6 for a, c in zip(train_scaled([400, 600, 800, 1000, 1200], [10, 13, 17, 20, 25], 0.1, 200), (0.0185, 2.2)))'], ['hundreds of sq ft → (1.85, 2.2)', 'all(abs(a - c) < 1e-6 for a, c in zip(train_scaled([4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.1, 200), (1.85, 2.2)))'], ['marks table → (7.5, 41.5)', 'all(abs(a - c) < 1e-6 for a, c in zip(train_scaled([1, 2, 3, 4, 5], [50, 55, 65, 70, 80], 0.1, 200), (7.5, 41.5)))'], ['prints 0.0185 2.2', /^0\.0185 2\.2$/m]],
    hint: 'Copy the loop of gd_step with z in place of x (ws, bs in place of w, b), repeat it epochs times, then w = ws / sd and b = bs - ws * mu / sd.',
    sol: `def train_scaled(xs, ys, eta, epochs):
    n = len(xs)
    mu = sum(xs) / n
    sd = (sum((x - mu) ** 2 for x in xs) / n) ** 0.5
    zs = [(x - mu) / sd for x in xs]
    ws, bs = 0.0, 0.0
    for epoch in range(epochs):
        dw = 0
        db = 0
        for z, y in zip(zs, ys):
            e = ws * z + bs - y
            dw = dw + 2 * e * z / n
            db = db + 2 * e / n
        ws = ws - eta * dw
        bs = bs - eta * db
    w = ws / sd
    b = bs - ws * mu / sd
    return w, b

w, b = train_scaled([400, 600, 800, 1000, 1200], [10, 13, 17, 20, 25], 0.1, 200)
print(round(w, 4), round(b, 2))`,
    tg: { task: '<code>train_scaled(xs, ys, eta, epochs)</code>-a complete pannunga: data already <code>zs</code>-aa standardise aagirukku; ws = bs = 0-la irundhu (zs, ys)-la gradient descent panni, w = ws / sd, b = bs − ws·mu / sd vechu thirumba maathunga. Plain sq ft-la (400 … 1200) η = 0.1-oda w = 0.0185 (sq ft-ku), b = 2.2 varanum.', plan: 'epochs thadava: dw = db = 0, ovvoru (z, y)-kkum e = ws·z + bs − y, 2·e·z/n, 2·e/n add, ws, bs update → loop-ku appuram w, b-a thirumba maathi return.', hint: 'gd_step loop-a x-ku badhila z (w, b-ku badhila ws, bs) vechu copy panni epochs thadava repeat, appuram w = ws / sd, b = bs - ws * mu / sd.' } },

  { label: 'Basic', title: 'Sigmoid and log-loss', task: 'Complete <code>log_loss(y, p)</code> = −[y·ln p + (1 − y)·ln(1 − p)] with the natural log <code>math.log</code>. <code>sigmoid</code> is given. The checks use both classes and several probabilities.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def log_loss(y, p):
    # -[y ln p + (1 - y) ln(1 - p)], natural log
    return 0

print(round(log_loss(1, 0.1), 4), sigmoid(0))`, input: '',
    tests: [['y = 1, p = 0.1 → 2.3026', 'abs(log_loss(1, 0.1) - 2.302585) < 1e-5'], ['y = 0, p = 0.9 → 2.3026 (sure and wrong)', 'abs(log_loss(0, 0.9) - 2.302585) < 1e-5'], ['y = 1, p = 0.99 → 0.0101', 'abs(log_loss(1, 0.99) - 0.0100503) < 1e-6'], ['y = 0, p = 0.2 → 0.2231', 'abs(log_loss(0, 0.2) - 0.2231436) < 1e-6'], ['prints 2.3026 0.5', /^2\.3026 0\.5$/m]],
    hint: 'return -(y * math.log(p) + (1 - y) * math.log(1 - p))',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def log_loss(y, p):
    return -(y * math.log(p) + (1 - y) * math.log(1 - p))

print(round(log_loss(1, 0.1), 4), sigmoid(0))`,
    tg: { task: '<code>log_loss(y, p)</code> = −[y·ln p + (1 − y)·ln(1 − p)]-a natural log <code>math.log</code> vechu complete pannunga. <code>sigmoid</code> kuduthirukku. Checks rendu classes-um pala probabilities-um use pannum.', plan: 'y·math.log(p) + (1 − y)·math.log(1 − p) kandupidichu minus pottu return.', hint: 'return -(y * math.log(p) + (1 - y) * math.log(1 - p))' } },

  { label: 'Challenge', title: 'Train logistic regression', task: 'Complete the epoch loop of <code>train_logistic(xs, ys, eta, epochs)</code>: for every (x, y) compute p = σ(w·x + b) and add (p − y)·x / n to dw and (p − y) / n to db; then update w and b. Return <code>(w, b)</code>. The checks use the six students, one single epoch, and another class.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, eta, epochs):
    w, b = 0.0, 0.0
    n = len(xs)
    for epoch in range(epochs):
        dw = 0
        db = 0
        # for every (x, y): p = sigmoid(w * x + b); add (p - y) * x / n and (p - y) / n
        w = w - eta * dw
        b = b - eta * db
    return w, b

hours = [1, 2, 3, 4, 5, 6]
passed = [0, 0, 1, 0, 1, 1]
w, b = train_logistic(hours, passed, 0.5, 2000)
print("w =", round(w, 3), " b =", round(b, 3))
print("P(pass | 4.5 hours) =", round(sigmoid(w * 4.5 + b), 3))`, input: '',
    tests: [['six students, η = 0.5, 2000 epochs → (1.214, −4.249)', 'all(abs(a - c) < 0.001 for a, c in zip(train_logistic([1, 2, 3, 4, 5, 6], [0, 0, 1, 0, 1, 1], 0.5, 2000), (1.214, -4.249)))'], ['one epoch with η = 0.1 → (0.0583, 0)', 'all(abs(a - c) < 1e-4 for a, c in zip(train_logistic([1, 2, 3, 4, 5, 6], [0, 0, 1, 0, 1, 1], 0.1, 1), (0.058333, 0.0)))'], ['another class: (1.090, −2.649)', 'all(abs(a - c) < 0.001 for a, c in zip(train_logistic([1, 2, 3, 4, 5], [0, 1, 0, 1, 1], 0.5, 3000), (1.0904, -2.6486)))'], ['prints P(pass | 4.5 hours) = 0.771', /P\(pass \| 4\.5 hours\) = 0\.771/]],
    hint: 'Inside the epoch loop, before the update: for x, y in zip(xs, ys): p = sigmoid(w * x + b); dw = dw + (p - y) * x / n; db = db + (p - y) / n.',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, eta, epochs):
    w, b = 0.0, 0.0
    n = len(xs)
    for epoch in range(epochs):
        dw = 0
        db = 0
        for x, y in zip(xs, ys):
            p = sigmoid(w * x + b)
            dw = dw + (p - y) * x / n
            db = db + (p - y) / n
        w = w - eta * dw
        b = b - eta * db
    return w, b

hours = [1, 2, 3, 4, 5, 6]
passed = [0, 0, 1, 0, 1, 1]
w, b = train_logistic(hours, passed, 0.5, 2000)
print("w =", round(w, 3), " b =", round(b, 3))
print("P(pass | 4.5 hours) =", round(sigmoid(w * 4.5 + b), 3))`,
    tg: { task: '<code>train_logistic(xs, ys, eta, epochs)</code>-oda epoch loop-a complete pannunga: ovvoru (x, y)-kkum p = σ(w·x + b) kandupidichu dw-la (p − y)·x / n, db-la (p − y) / n add; appuram w, b update. <code>(w, b)</code> return. Checks aaru students, ore oru epoch, innoru class use pannum.', plan: 'Epoch loop-kulla, update-ku munnaadi: zip(xs, ys) mela loop → p → rendu gradients add → appuram update (already irukku).', hint: 'Epoch loop-kulla, update-ku munnaadi: for x, y in zip(xs, ys): p = sigmoid(w * x + b); dw = dw + (p - y) * x / n; db = db + (p - y) / n.' } },

  { label: 'Real-world', title: 'Is the broker\'s rent fair?', story: 'Priya (slide 1) wants a quick check for every flat the broker shows. She types the area and the asking rent; the program fits the line to the five known flats and says whether the asking rent is fair.',
    task: 'Read the area in sq ft and the asking rent in Rs with <code>input()</code>. Fit the least-squares line to the five flats (x in hundreds of sq ft, rent in thousand Rs), and print <code>Fair rent: Rs N</code> (N rounded). Then print <code>Verdict: too high</code> if the asking rent is more than 10% above the fair rent, <code>Verdict: good deal</code> if it is more than 10% below, otherwise <code>Verdict: fair</code>. The checks also type other flats.',
    starter: `area = [4, 6, 8, 10, 12]        # hundreds of sq ft
rent = [10, 13, 17, 20, 25]     # thousand Rs
a = float(input("Area (sq ft): "))
ask = float(input("Asking rent (Rs): "))
# 1. least-squares w and b from the five flats
# 2. fair rent in Rs for this area (careful with the units)
# 3. the verdict
fair = 0
print("Fair rent: Rs", round(fair))`, input: '900\n24000',
    tests: [['900 sq ft → Fair rent: Rs 18850', /Fair rent: Rs 18850/], ['Rs 24,000 for it is too high', /Verdict: too high/], ['1100 sq ft at Rs 23,000 → Rs 22550, fair', /Fair rent: Rs 22550[\s\S]*Verdict: fair/, '1100\n23000'], ['600 sq ft at Rs 11,000 → Rs 13300, a good deal', /Fair rent: Rs 13300[\s\S]*Verdict: good deal/, '600\n11000']],
    hint: 'x = a / 100 (hundreds of sq ft); fair = (w * x + b) * 1000 rupees. Too high: ask > 1.1 * fair; good deal: ask < 0.9 * fair.',
    sol: `area = [4, 6, 8, 10, 12]        # hundreds of sq ft
rent = [10, 13, 17, 20, 25]     # thousand Rs
a = float(input("Area (sq ft): "))
ask = float(input("Asking rent (Rs): "))
n = len(area)
xm = sum(area) / n
ym = sum(rent) / n
sxy = sum((x - xm) * (y - ym) for x, y in zip(area, rent))
sxx = sum((x - xm) ** 2 for x in area)
w = sxy / sxx
b = ym - w * xm
fair = (w * a / 100 + b) * 1000
print("Fair rent: Rs", round(fair))
if ask > 1.1 * fair:
    print("Verdict: too high")
elif ask < 0.9 * fair:
    print("Verdict: good deal")
else:
    print("Verdict: fair")`,
    tg: { story: 'Broker kaattura ovvoru flat-kkum Priya (slide 1) oru quick check venum. Area, kekkura rent type pannaa, program therinja anju flats-ku line fit panni andha rent sariyaa nu sollum.',
      task: '<code>input()</code> vechu area (sq ft), kekkura rent (Rs) padinga. Anju flats-ku least-squares line fit panni (x nooru sq ft-la, rent aayiram Rs-la), <code>Fair rent: Rs N</code> print pannunga (N round). Appuram kekkura rent fair rent-a vida 10%-ku mela adhigam-na <code>Verdict: too high</code>, 10%-ku mela kammi-na <code>Verdict: good deal</code>, illaatti <code>Verdict: fair</code>. Checks vera flats-um type pannum.',
      plan: 'Least squares w, b → x = a / 100 → fair = (w·x + b) × 1000 → print → if / elif / else verdict.', hint: 'x = a / 100 (nooru sq ft); fair = (w * x + b) * 1000 rupees. Too high: ask > 1.1 * fair; good deal: ask < 0.9 * fair.' } },

  { label: 'Project', title: 'Two models from scratch: LinearRegressionGD and LogisticRegressionGD', story: 'Put the whole topic together in two small classes that work like scikit-learn: <code>fit</code> learns, <code>coef_</code> and <code>intercept_</code> hold the weights in the original units, <code>predict</code> (and <code>predict_proba</code>) use them. Both standardise the features first, so one learning rate works for any feature sizes, and both accept many features (a dot product, Topic 3). The helpers <code>standardise</code>, <code>dot</code> and <code>sigmoid</code> are given; the last lines compare your numbers with scikit-learn.',
    task: 'Complete <code>fit</code> in both classes. Linear: repeat <code>self.epochs</code> times: for every scaled row z and target t, e = dot(w, z) + b − t; add 2·e·z[j] / n to dw[j] and 2·e / n to db; then update w and b. Logistic: the same, with e = sigmoid(dot(w, z) + b) − t and without the 2. The lines that convert the weights back are given.',
    starter: `${PROJ_HEAD}
class LinearRegressionGD:
${PROJ_INIT(0.1, 1000)}
    def fit(self, X, y):
${PROJ_START}        # TODO: self.epochs times: dw[j] = average of 2 * e * z[j], db = average of 2 * e, then update w and b
${PROJ_BACK}${PROJ_PRED}

class LogisticRegressionGD:
${PROJ_INIT(0.5, 2000)}
    def fit(self, X, y):
${PROJ_START}        # TODO: the same loop with e = sigmoid(dot(w, z) + b) - t and no factor 2
${PROJ_BACK}${PROJ_PROBA}
${PROJ_TAIL}`,
    sol: `${PROJ_HEAD}
class LinearRegressionGD:
${PROJ_INIT(0.1, 1000)}
    def fit(self, X, y):
${PROJ_START}${PROJ_LOOP('e = dot(w, z) + b - t', '2 * ')}${PROJ_BACK}${PROJ_PRED}

class LogisticRegressionGD:
${PROJ_INIT(0.5, 2000)}
    def fit(self, X, y):
${PROJ_START}${PROJ_LOOP('e = sigmoid(dot(w, z) + b) - t', '')}${PROJ_BACK}${PROJ_PROBA}
${PROJ_TAIL}`,
    input: '',
    tests: [['linear: coef_ ≈ 1.85, intercept_ ≈ 2.2', "isinstance(getattr(lin, 'coef_', None), list) and abs(lin.coef_[0] - 1.85) < 1e-3 and abs(lin.intercept_ - 2.2) < 1e-3"], ['linear, two features (area, km): w₂ ≈ −1387.66 like scikit-learn', 'abs(LinearRegressionGD(0.1, 1000).fit([[450, 0.5], [600, 2.0], [750, 1.0], [900, 3.0], [1000, 0.8], [1100, 2.5], [1200, 1.5], [1350, 4.0]], [11000, 12500, 16000, 15500, 21000, 19500, 23000, 22500]).coef_[1] + 1387.66) < 0.5'], ['logistic: coef_ ≈ 1.214, intercept_ ≈ −4.249', 'abs(log.coef_[0] - 1.214) < 0.002 and abs(log.intercept_ + 4.249) < 0.002'], ['logistic: P(pass | 4.5 h) ≈ 0.771 and classes [0, 1] for 2 and 4.5 hours', 'abs(log.predict_proba([[4.5]])[0] - 0.771) < 0.002 and list(log.predict([[2], [4.5]])) == [0, 1]'], ['prints the comparison with scikit-learn', /Logistic\s+sklearn: w = 1\.214/]],
    hint: 'Linear loop: for epoch in range(self.epochs): dw, db = [0.0] * d, 0.0; for z, t in zip(Z, y): e = dot(w, z) + b - t; for j in range(d): dw[j] += 2 * e * z[j] / n; db += 2 * e / n; then w = [wj - self.eta * gj for wj, gj in zip(w, dw)] and b = b - self.eta * db. Logistic: e = sigmoid(dot(w, z) + b) - t and no 2.',
    tg: { story: 'Mottha topic-ayum scikit-learn maadhiri work aagura rendu chinna classes-la serunga: <code>fit</code> learn pannum, <code>coef_</code>, <code>intercept_</code> original units-la weights vechirukkum, <code>predict</code> (<code>predict_proba</code>) avangala use pannum. Rendum modhalla features-a standardise pannum, so endha feature size-kkum ore learning rate work aagum; rendum pala features accept pannum (dot product, Topic 3). <code>standardise</code>, <code>dot</code>, <code>sigmoid</code> helpers kuduthirukku; kadaisi lines unga numbers-a scikit-learn-oda compare pannum.',
      task: 'Rendu classes-layum <code>fit</code>-a complete pannunga. Linear: <code>self.epochs</code> thadava: ovvoru scaled row z, target t-kkum e = dot(w, z) + b − t; dw[j]-la 2·e·z[j] / n, db-la 2·e / n add; appuram w, b update. Logistic: adhe, e = sigmoid(dot(w, z) + b) − t, 2 illaama. Weights-a thirumba maathura lines kuduthirukku.',
      plan: '(1) epoch loop. (2) Ovvoru epoch: dw = [0.0] * d, db = 0.0. (3) zip(Z, y) mela: e kandupidichu ovvoru j-kkum dw[j] add, db add. (4) w list, b update. (5) Logistic-ku e = sigmoid(...) − t, 2 venaam. (6) Run panni scikit-learn numbers-oda compare.',
      hint: 'Linear loop: for epoch in range(self.epochs): dw, db = [0.0] * d, 0.0; for z, t in zip(Z, y): e = dot(w, z) + b - t; for j in range(d): dw[j] += 2 * e * z[j] / n; db += 2 * e / n; appuram w = [wj - self.eta * gj for wj, gj in zip(w, dw)], b = b - self.eta * db. Logistic: e = sigmoid(dot(w, z) + b) - t, 2 illa.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Gradient descent settles on another line',
    story: 'Priya wants the rent line of the five Velachery flats from gradient descent instead of the formula: start at w = b = 0 and take 10,000 small steps (η = 0.01) downhill on the MSE. The least-squares formula gives w = 1.85 and b = 2.2 (MSE 0.22), so gradient descent must end there too. Run the code: it settles at w = 1.885 and b = 1.885, and more steps do not move it.',
    task: 'Make <code>train_gd(xs, ys, eta, epochs)</code> correct: it starts at w = b = 0, runs <code>epochs</code> steps of gradient descent on the MSE and returns <code>(w, b)</code>. Change only the line that is wrong.',
    starter: `def train_gd(xs, ys, eta, epochs):
    n, w, b = len(xs), 0.0, 0.0
    for epoch in range(epochs):
        dw, db = 0.0, 0.0
        for x, y in zip(xs, ys):
            e = w * x + b - y
            dw += 2 * e * x / n
            db += 2 * e * x / n
        w, b = w - eta * dw, b - eta * db
    return w, b

area = [4, 6, 8, 10, 12]        # hundreds of sq ft
rent = [10, 13, 17, 20, 25]     # thousand Rs
w, b = train_gd(area, rent, 0.01, 10000)
print("w =", round(w, 3), " b =", round(b, 3))`, input: '',
    tests: [['rent table: w → 1.85, b → 2.2', "(lambda r: isinstance(r, tuple) and abs(r[0] - 1.85) < 1e-6 and abs(r[1] - 2.2) < 1e-6)(train_gd([4, 6, 8, 10, 12], [10, 13, 17, 20, 25], 0.01, 10000))"],
      ['other data: (0, 1), (1, 3), (2, 5) → w = 2, b = 1', "(lambda r: isinstance(r, tuple) and abs(r[0] - 2) < 1e-6 and abs(r[1] - 1) < 1e-6)(train_gd([0, 1, 2], [1, 3, 5], 0.1, 2000))"],
      ['marks table, η = 0.05, 5000 steps → w = 7.5, b = 41.5', "(lambda r: isinstance(r, tuple) and abs(r[0] - 7.5) < 1e-6 and abs(r[1] - 41.5) < 1e-6)(train_gd([1, 2, 3, 4, 5], [50, 55, 65, 70, 80], 0.05, 5000))"],
      ['prints w = 1.85  b = 2.2', /w = 1\.85\s+b = 2\.2\b/]],
    hint: 'Take the derivative of the MSE for each weight on its own. In ŷ = w·x + b, b is not multiplied by x, so ∂J/∂b = (2/n)Σe, with no x: <code>db += 2 * e / n</code>.',
    sol: `def train_gd(xs, ys, eta, epochs):
    n, w, b = len(xs), 0.0, 0.0
    for epoch in range(epochs):
        dw, db = 0.0, 0.0
        for x, y in zip(xs, ys):
            e = w * x + b - y
            dw += 2 * e * x / n
            db += 2 * e / n             # b is not multiplied by x
        w, b = w - eta * dw, b - eta * db
    return w, b

area = [4, 6, 8, 10, 12]        # hundreds of sq ft
rent = [10, 13, 17, 20, 25]     # thousand Rs
w, b = train_gd(area, rent, 0.01, 10000)
print("w =", round(w, 3), " b =", round(b, 3))`,
    why: 'The gradient for b was copied from the gradient for w and kept the extra <code>* x</code>. In ŷ = w·x + b, b is not multiplied by x, so ∂J/∂b = (2/n)Σe, with no x. With the same gradient for both, w and b always took the same step and stayed equal (1.885 and 1.885), so the loop stopped on a line with MSE 0.231 instead of the best 0.22. Nothing crashed and the loss still went down, which is why such slips survive. <b>Rule:</b> derive the gradient of every parameter on its own, and test a training loop on data whose answer you already know (here, the least-squares formula).',
    tg: { story: 'Priya anju Velachery flats-oda rent line-a formula-ku badhila gradient descent vechu kandupidikka ninaikkuraa: w = b = 0-la start panni, MSE-la 10,000 chinna steps (η = 0.01) keezha irangum. Least-squares formula w = 1.85, b = 2.2 (MSE 0.22) kudukkudhu, so gradient descent-um anga dhaan mudiyanum. Code-a run pannunga: adhu w = 1.885, b = 1.885-la nikkudhu, innum steps pottaalum nagaradhu illa.',
      task: '<code>train_gd(xs, ys, eta, epochs)</code>-a sariyaakkunga: w = b = 0-la start panni, MSE-la <code>epochs</code> gradient descent steps panni <code>(w, b)</code> return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → w, b rendum ore number-aa irukku nu paarunga → loop-la dw, db lines-a pakkam pakkam compare pannunga → ovvoru weight-kkum derivative-a thaniya edunga.',
      hint: 'Ovvoru weight-kkum MSE derivative-a thaniya edunga. ŷ = w·x + b-la b x-aal multiply aagala, so ∂J/∂b = (2/n)Σe, x illa: <code>db += 2 * e / n</code>.',
      why: 'b-oda gradient w-oda gradient-la irundhu copy aagi extra <code>* x</code>-oda irundhuchu. ŷ = w·x + b-la b x-aal multiply aagala, so ∂J/∂b = (2/n)Σe, x illa. Rendukkum ore gradient-naala w, b eppovum ore step eduthu ore number-aave irundhuchu (1.885, 1.885), so loop best MSE 0.22-ku badhila MSE 0.231 irukura line-la nindhuchu. Edhuvum crash aagala, loss-um kuranjudhu, adhanaala dhaan indha maadhiri slips kannula padaadhu. <b>Rule:</b> ovvoru parameter-oda gradient-ayum thaniya derive pannunga, training loop-a answer munnaadiye theriyura data-la test pannunga (inga least-squares formula).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\b(w|b|ws|bs)\s*=\s*\1\s*\+\s*eta\s*\*/, en: 'Your update <b>adds</b> η × gradient, which walks <b>uphill</b>: the loss grows. Gradient descent subtracts: <code>w = w - eta * dw</code>.', tg: 'Unga update η × gradient-a <b>add</b> pannudhu, adhu <b>mela</b> yerum: loss adhigamaagum. Gradient descent kazhikkum: <code>w = w - eta * dw</code>.' },
  { code: /sxx\s*\/\s*sxy/, en: 'The slope is <code>sxy / sxx</code> (products on top, squares at the bottom). <code>sxx / sxy</code> turns it upside down (0.133 instead of 7.5).', tg: 'Slope = <code>sxy / sxx</code> (mela products, keezha squares). <code>sxx / sxy</code> adha thalaikeezha aakkum (7.5-ku badhila 0.133).' },
  { code: /(math|np)\.log(10|2)\s*\(/, en: 'The log-loss uses the <b>natural log</b>: <code>math.log(p)</code>. log10 or log2 give different numbers (1.0 or 3.32 instead of 2.303 for p = 0.1).', tg: 'Log-loss <b>natural log</b> use pannum: <code>math.log(p)</code>. log10 illa log2 vera numbers kudukkum (p = 0.1-ku 2.303-ku badhila 1.0 illa 3.32).' },
  { code: /1\s*\/\s*\(\s*1\s*\+\s*(math|np)\.exp\(\s*z\s*\)\s*\)/, en: 'The sigmoid is <code>1 / (1 + math.exp(-z))</code>, with a <b>minus</b> before z. Without it the S-curve is flipped and the model learns backwards.', tg: 'Sigmoid = <code>1 / (1 + math.exp(-z))</code>, z-ku munnaadi <b>minus</b>. Adhu illaatti S-curve thalaikeezha, model thalaikeezha learn pannum.' },
  { code: /\(\s*p\s*-\s*y\s*\)\s*\*\s*p\s*\*\s*\(\s*1\s*-\s*p\s*\)/, en: 'With the log-loss the sigmoid slope p(1 − p) <b>cancels</b>: the gradient is just <code>(p - y) * x</code>. The extra factor belongs to squared error and makes learning stall.', tg: 'Log-loss-la sigmoid slope p(1 − p) <b>cancel</b> aagidum: gradient verum <code>(p - y) * x</code>. Andha extra factor squared error-oda; adhu learning-a nirutthidum.' },
  { err: /OverflowError|math range error|Result too large/, en: '<b>The numbers exploded</b>: the learning rate is too big for the size of x, so every step overshoots more. Use a smaller η or standardise the feature first.', tg: '<b>Numbers vedichiduchu</b>: x size-ku learning rate romba periyadhu, ovvoru step-um innum adhigama thaandudhu. Chinna η use pannunga illa modhalla feature-a standardise pannunga.' },
  { err: /cannot unpack non-iterable NoneType|'NoneType' object is not (iterable|subscriptable)/, en: 'Your function returns <b>nothing</b> (None). End it with <code>return w, b</code> so that <code>w, b = …</code> can unpack the two numbers.', tg: 'Unga function <b>edhuvum</b> return pannala (None). <code>w, b = …</code> rendu numbers-a pirikka <code>return w, b</code>-oda mudinga.' },
  { code: /def train_scaled/, no: /\/\s*sd\b/, en: 'The weights learnt on z are in <b>scaled units</b>. Convert them back: <code>w = ws / sd</code> and <code>b = bs - ws * mu / sd</code>.', tg: 'z-la learn aana weights <b>scaled units</b>-la irukku. Thirumba maathunga: <code>w = ws / sd</code>, <code>b = bs - ws * mu / sd</code>.' },
];

/* ---------- Exam prep ---------- */
const CO = '—';
const EXAM = {
  partA: [
    { q: 'Distinguish between regression and classification with one example each.', co: CO, k: 'K2',
      a: 'Regression predicts a continuous number (e.g. the monthly rent of a flat from its area); classification predicts a class label (e.g. pass / fail from study hours). Linear regression is a regression model; logistic regression, despite its name, is a classification model that outputs a probability.',
      tg: { q: 'Regression, classification vidhyaasam, ovvonnukkum oru example.', a: 'Regression = number (rent); classification = class (pass / fail). Logistic regression peru-la regression irundhaalum adhu classification nu sollunga.' } },
    { q: 'Write the linear regression model for one feature and for d features. What do w and b mean?', co: CO, k: 'K1',
      a: `${T(R`\hat y = wx + b`)}; ${T(R`\hat y = \mathbf w\cdot\mathbf x + b = \sum_{j=1}^d w_jx_j + b`)}. w (weight / slope): change in ŷ when x increases by 1; b (bias / intercept): the value of ŷ when x = 0 (it shifts the line).`,
      tg: { q: 'Ore feature, d features-ku linear regression model ezhudhunga. w, b artham?', a: 'ŷ = wx + b, dot product form; w = slope, b = intercept nu sollunga.' } },
    { q: 'Define a residual. For the line ŷ = 1.85x + 2.2 and the point (10, 20), compute it.', co: CO, k: 'K3',
      a: `Residual = prediction − true value, ${T(R`e_i = \hat y_i - y_i`)} (some books use ${T(R`y_i - \hat y_i`)}). ${T(R`\hat y = 1.85(10) + 2.2 = 20.7,\ e = 20.7 - 20 = 0.7`)}.`,
      tg: { q: 'Residual define panni (10, 20)-ku ŷ = 1.85x + 2.2-la kandupidinga.', a: 'e = ŷ − y; ŷ = 20.7, e = 0.7.' } },
    { q: 'Define the mean squared error. Why are the residuals squared?', co: CO, k: 'K2',
      a: `${T(R`\text{MSE} = \frac1n\sum (\hat y_i - y_i)^2`)}. Squaring (i) stops positive and negative residuals from cancelling, (ii) penalises large errors more, and (iii) gives a smooth function that can be differentiated to find the minimum.`,
      tg: { q: 'MSE define pannunga. Residuals-a yen square pannrom?', a: 'Formula; cancel aagaadhu, periya error-ku adhiga thandanai, differentiate panna mudiyum: moonu reasons.' } },
    { q: 'The residuals of a line on four points are 2, −2, 1, −1. Find the mean of the residuals and the MSE. What does this show?', co: CO, k: 'K3',
      a: `Mean residual = (2 − 2 + 1 − 1)/4 = 0; MSE = (4 + 4 + 1 + 1)/4 = 2.5. A zero mean residual does not mean a perfect fit, because the misses cancel; the MSE shows the real error.`,
      tg: { q: '2, −2, 1, −1 residuals-ku mean, MSE kandupidinga. Idhu enna kaattudhu?', a: 'Mean 0, MSE 2.5: miss cancel aagudhu, so MSE dhaan unmaiyaana error.' } },
    { q: 'State the least-squares formulas for the slope and intercept of a simple linear regression line.', co: CO, k: 'K1',
      a: `${T(R`w = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2}`)}, ${T(R`b = \bar y - w\bar x`)}. They minimise ${T(R`\sum (wx_i + b - y_i)^2`)}.`,
      tg: { q: 'Simple linear regression-ku least-squares slope, intercept formulas.', a: 'w = Sxy / Sxx, b = ȳ − w x̄.' } },
    { q: 'Show that the least-squares line passes through (x̄, ȳ) and that its residuals sum to zero.', co: CO, k: 'K2',
      a: `Setting ${T(R`\partial J/\partial b = \frac2n\sum (wx_i + b - y_i) = 0`)} gives ${T(R`\sum e_i = 0`)}; dividing by n, ${T(R`w\bar x + b - \bar y = 0`)}, i.e. ${T(R`\bar y = w\bar x + b`)}: the point (x̄, ȳ) lies on the line.`,
      tg: { q: 'Least-squares line (x̄, ȳ) vazhiya pogudhu, residuals sum 0 nu kaattunga.', a: '∂J/∂b = 0 → Σe = 0 → n-aal divide → ȳ = w x̄ + b.' } },
    { q: 'For study hours and marks, x̄ = 3, ȳ = 64, Σ(x − x̄)(y − ȳ) = 75 and Σ(x − x̄)² = 10. Find the regression line and predict the marks for 6 hours.', co: CO, k: 'K3',
      a: `${T(R`w = 75/10 = 7.5`)}, ${T(R`b = 64 - 7.5(3) = 41.5`)}; ${T(R`\hat y = 7.5x + 41.5`)}; ${T(R`\hat y(6) = 45 + 41.5 = 86.5`)} marks.`,
      tg: { q: 'x̄ = 3, ȳ = 64, Sxy = 75, Sxx = 10: line, 6 hours-ku marks.', a: 'w = 7.5, b = 41.5, ŷ(6) = 86.5.' } },
    { q: 'Write the gradient-descent update rules for linear regression with the MSE loss.', co: CO, k: 'K2',
      a: `With ${T(R`e_i = wx_i + b - y_i`)}: ${T(R`w \leftarrow w - \eta\,\frac2n\sum e_ix_i`)}, ${T(R`b \leftarrow b - \eta\,\frac2n\sum e_i`)}, repeated for many epochs; η is the learning rate.`,
      tg: { q: 'MSE loss-oda linear regression-ku gradient-descent update rules.', a: 'Rendu gradients ezhudhi w ← w − η·∂J/∂w, b ← b − η·∂J/∂b.' } },
    { q: 'What happens in gradient descent if the learning rate is too small or too large?', co: CO, k: 'K2',
      a: 'Too small: the loss decreases very slowly and many epochs are needed. Too large: each step overshoots the minimum; the loss zig-zags or grows without bound (divergence, e.g. OverflowError). A good η reduces the loss steadily and quickly.',
      tg: { q: 'Learning rate romba chinnadhu / romba periyadhu-na enna aagum?', a: 'Chinnadhu: slow; periyadhu: thaandi zig-zag illa diverge; nalla η: steady-aa fast.' } },
    { q: 'Why is feature scaling needed before gradient descent? Write the standardisation formula.', co: CO, k: 'K2',
      a: `If features have very different sizes, the loss surface is a long narrow valley: one learning rate is too big for the steep direction and too small for the flat one, so training is slow or diverges. Standardise: ${T(R`z = \frac{x - \mu}{\sigma}`)} (mean 0, standard deviation 1).`,
      tg: { q: 'Gradient descent-ku munnaadi feature scaling yen? Standardisation formula.', a: 'Size vidhyaasam → neelamaana valley → ore η work aagaadhu; z = (x − μ)/σ.' } },
    { q: 'Why is linear regression not suitable for a yes / no classification problem?', co: CO, k: 'K2',
      a: 'Its output is unbounded: it can be below 0 or above 1 (e.g. ŷ = 0.2x − 0.2 gives 1.4 at x = 8), so it cannot be read as a probability; it is also pulled strongly by extreme points, which moves the threshold. Logistic regression squashes the score into (0, 1).',
      tg: { q: 'Yes / no problem-ku linear regression yen sari illa?', a: 'Output 0-1-ku veliya pogum (1.4), probability illa; extreme points line-a saaikkum.' } },
    { q: 'Define the sigmoid function. State its range and its value at z = 0.', co: CO, k: 'K1',
      a: `${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}; range (0, 1); ${T(R`\sigma(0) = 0.5`)}. It is increasing, ${T(R`\sigma(-z) = 1 - \sigma(z)`)}, and ${T(R`\sigma'(z) = \sigma(z)(1 - \sigma(z))`)}.`,
      tg: { q: 'Sigmoid define panni range, σ(0) sollunga.', a: 'Formula, (0, 1), σ(0) = 0.5.' } },
    { q: 'What is the decision boundary of logistic regression? Find it for w = 2, b = −6.', co: CO, k: 'K3',
      a: `Predict 1 when ${T(R`p = \sigma(wx + b) \ge 0.5`)}, i.e. when ${T(R`wx + b \ge 0`)}. The boundary is ${T(R`wx + b = 0`)}: ${T(R`2x - 6 = 0 \Rightarrow x = 3`)}.`,
      tg: { q: 'Logistic regression decision boundary enna? w = 2, b = −6-ku kandupidinga.', a: 'p = 0.5 ⇔ z = 0; 2x − 6 = 0 → x = 3.' } },
    { q: 'Write the log-loss (binary cross-entropy) for one example and explain its behaviour.', co: CO, k: 'K2',
      a: `${T(R`L = -[y\ln p + (1 - y)\ln(1 - p)]`)}. For y = 1 it is −ln p, for y = 0 it is −ln(1 − p). It is near 0 when the model gives a high probability to the true class and grows without bound when the model is confidently wrong.`,
      tg: { q: 'Oru example-ku log-loss ezhudhi adhoda behaviour explain pannunga.', a: 'Formula; y = 1 → −ln p; sari-na 0 kitta, confident thappu-na romba periyadhu.' } },
    { q: 'Compute the log-loss for a positive example (y = 1) when p = 0.9 and when p = 0.1.', co: CO, k: 'K3',
      a: `${T(R`-\ln 0.9 = 0.105`)}; ${T(R`-\ln 0.1 = 2.303`)}. The confident wrong prediction costs about 22 times more.`,
      tg: { q: 'y = 1-ku p = 0.9, p = 0.1-la log-loss.', a: '0.105, 2.303: confident thappu romba cost.' } },
    { q: 'State the gradient of the log-loss with respect to w and b for logistic regression.', co: CO, k: 'K1',
      a: `For one example: ${T(R`\frac{\partial L}{\partial w} = (p - y)x`)}, ${T(R`\frac{\partial L}{\partial b} = p - y`)}; over n examples, the averages ${T(R`\frac1n\sum (p_i - y_i)x_i`)} and ${T(R`\frac1n\sum (p_i - y_i)`)}.`,
      tg: { q: 'Logistic regression-ku w, b-la log-loss gradient.', a: '(p − y)x, p − y; n examples-ku average.' } },
    { q: 'Why is the log-loss preferred to the MSE for training logistic regression?', co: CO, k: 'K2',
      a: 'With a sigmoid output the MSE is non-convex and its gradient contains σ′ = p(1 − p), which is nearly 0 when the model is confidently wrong, so learning stalls. The log-loss is convex in w and b, the σ′ factor cancels (gradient (p − y)x), and it is the maximum-likelihood loss for a Bernoulli output.',
      tg: { q: 'Logistic regression-ku MSE-a vida log-loss yen?', a: 'MSE non-convex, p(1 − p) factor-aal confident thappu-la gradient 0; log-loss convex, factor cancel.' } },
    { q: 'How is logistic regression related to a single artificial neuron?', co: CO, k: 'K2',
      a: `A neuron computes ${T(R`z = \mathbf w\cdot\mathbf x + b`)} and an activation ${T(R`a = f(z)`)}. With the sigmoid activation and the cross-entropy loss, the neuron is exactly logistic regression; its gradient-descent update ${T(R`\Delta w = -\eta(p - y)\mathbf x`)} is the delta rule.`,
      tg: { q: 'Logistic regression-kkum oru artificial neuron-kkum enna sambandham?', a: 'Weighted sum + sigmoid = neuron; update = delta rule.' } },
    { q: 'In scikit-learn, name the attributes that hold the learnt weights and the method that returns class probabilities. What does score() return for LinearRegression and for LogisticRegression?', co: CO, k: 'K1',
      a: '<code>coef_</code> (weights) and <code>intercept_</code> (bias); <code>predict_proba</code> gives one column per class. <code>score</code> returns R² for <code>LinearRegression</code> and accuracy for <code>LogisticRegression</code>.',
      tg: { q: 'Scikit-learn-la learn aana weights attributes, probabilities method, score() enna return pannum?', a: 'coef_, intercept_, predict_proba; score: R² (linear), accuracy (logistic).' } },
  ],
  partB: [
    { q: 'Derive the normal equations of simple linear regression by minimising the mean squared error, and obtain the least-squares estimates of the slope and the intercept. State two properties of the fitted line.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Model and loss</b> <span class="mk">2 marks</span> ${T(R`\hat y_i = wx_i + b`)}, ${T(R`J(w, b) = \frac1n\sum (wx_i + b - y_i)^2`)}; J is a convex bowl, so its minimum is where both partial derivatives are 0.</li>
        <li><b>∂J/∂b</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial J}{\partial b} = \frac2n\sum (wx_i + b - y_i) = 0 \Rightarrow w\sum x_i + nb = \sum y_i \Rightarrow b = \bar y - w\bar x`)}.</li>
        <li><b>∂J/∂w</b> <span class="mk">3 marks</span> ${T(R`\frac{\partial J}{\partial w} = \frac2n\sum (wx_i + b - y_i)x_i = 0 \Rightarrow w\sum x_i^2 + b\sum x_i = \sum x_iy_i`)}.</li>
        <li><b>Solve</b> <span class="mk">4 marks</span> Substitute b: ${T(R`w\big(\sum x_i^2 - n\bar x^2\big) = \sum x_iy_i - n\bar x\bar y`)}, i.e. ${T(R`w = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} = \frac{S_{xy}}{S_{xx}}`)}, ${T(R`b = \bar y - w\bar x`)}.</li>
        <li><b>Properties</b> <span class="mk">3 marks</span> (i) the line passes through ${T(R`(\bar x, \bar y)`)}; (ii) ${T(R`\sum e_i = 0`)}; (iii) ${T(R`\sum e_ix_i = 0`)} (residuals uncorrelated with x). For many features the same steps give ${T(R`\mathbf w = (X^TX)^{-1}X^T\mathbf y`)}.</li></ol>`,
      tg: { q: 'MSE-a minimise panni simple linear regression normal equations derive panni w, b kandupidinga; fitted line-oda rendu properties.', a: 'Plan: model, loss → ∂J/∂b = 0 → b = ȳ − w x̄ → ∂J/∂w = 0 → substitute → w = Sxy/Sxx → properties: mean point, Σe = 0, Σex = 0.' } },
    { q: 'The monthly rents of five flats are: area (hundreds of sq ft) x = 4, 6, 8, 10, 12 and rent (thousand Rs) y = 10, 13, 17, 20, 25. Fit a least-squares line. Find the predictions, residuals, MSE and R². Predict the rent of a 900 sq ft flat and comment on an asking rent of Rs 24,000.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Means</b> <span class="mk">1 mark</span> ${T(R`\bar x = 8,\ \bar y = 17`)}.</li>
        <li><b>Table</b> <span class="mk">4 marks</span> x − x̄ = −4, −2, 0, 2, 4; y − ȳ = −7, −4, 0, 3, 8; products 28, 8, 0, 6, 32 (Σ = 74); squares 16, 4, 0, 4, 16 (Σ = 40).</li>
        <li><b>Line</b> <span class="mk">2 marks</span> ${T(R`w = 74/40 = 1.85,\ b = 17 - 14.8 = 2.2`)}; ${T(R`\hat y = 1.85x + 2.2`)}.</li>
        <li><b>Residuals</b> <span class="mk">3 marks</span> ŷ = 9.6, 13.3, 17.0, 20.7, 24.4; e = −0.4, 0.3, 0, 0.7, −0.6 (Σe = 0); SSE = 1.10; ${T(R`\text{MSE} = 0.22`)}; SST = 138, ${T(R`R^2 = 1 - 1.10/138 = 0.992`)}.</li>
        <li><b>Prediction</b> <span class="mk">3 marks</span> ${T(R`\hat y(9) = 1.85(9) + 2.2 = 18.85`)} → Rs 18,850. Rs 24,000 is about Rs 5,150 (27 %) above the fitted value, so it is too high; the fit is very good (R² = 0.992), and x = 9 lies inside the data range, so the prediction is reliable.</li></ol>`,
      tg: { q: 'Anju flats data-ku least-squares line fit panni predictions, residuals, MSE, R², 900 sq ft rent, Rs 24,000 pathi comment.', a: 'Plan: means 8, 17 → table Sxy 74, Sxx 40 → w 1.85, b 2.2 → residuals, MSE 0.22, R² 0.992 → 18.85 → Rs 24,000 romba adhigam.' } },
    { q: 'Explain gradient descent for linear regression. Derive the partial derivatives of the MSE with respect to w and b. For x = 1, 2, 3 and y = 2, 3, 5, starting from w = 1, b = 0 with η = 0.1, perform two iterations and show that the loss decreases.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Start from initial weights; repeatedly move them a small step against the gradient of the loss until the loss stops decreasing.</li>
        <li><b>Derivatives</b> <span class="mk">3 marks</span> ${T(R`J = \frac1n\sum e_i^2,\ e_i = wx_i + b - y_i`)}; chain rule: ${T(R`\frac{\partial J}{\partial w} = \frac2n\sum e_ix_i`)}, ${T(R`\frac{\partial J}{\partial b} = \frac2n\sum e_i`)}; update ${T(R`w \leftarrow w - \eta\,\partial J/\partial w`)}, ${T(R`b \leftarrow b - \eta\,\partial J/\partial b`)}.</li>
        <li><b>Iteration 1</b> <span class="mk">4 marks</span> ŷ = 1, 2, 3; e = −1, −1, −2; J = 6/3 = 2. ${T(R`\partial J/\partial w = \tfrac23(-9) = -6`)}, ${T(R`\partial J/\partial b = \tfrac23(-4) = -2.667`)}. ${T(R`w = 1.6,\ b = 0.2667`)}.</li>
        <li><b>Iteration 2</b> <span class="mk">4 marks</span> e = −0.1333, 0.4667, 0.0667; J = 0.08. ${T(R`\partial J/\partial w = \tfrac23(1.0) = 0.6667`)}, ${T(R`\partial J/\partial b = \tfrac23(0.4) = 0.2667`)}. ${T(R`w = 1.5333,\ b = 0.24`)}; J = 0.0570.</li>
        <li><b>Conclusion</b> <span class="mk">2 marks</span> J: 2 → 0.08 → 0.057, approaching the least-squares minimum 0.0556 at w = 1.5, b = 0.333. The first step overshot w (1.6 &gt; 1.5); the second step corrected it.</li></ol>`,
      tg: { q: 'Linear regression-ku gradient descent explain panni MSE partial derivatives derive pannunga; x = 1, 2, 3, y = 2, 3, 5, w = 1, b = 0, η = 0.1-la rendu iterations.', a: 'Plan: idea → chain rule gradients → it. 1: e, J = 2, (−6, −2.667) → (1.6, 0.2667) → it. 2: J = 0.08, (0.6667, 0.2667) → (1.5333, 0.24), J = 0.057 → minimum 0.0556-ku kitta.' } },
    { q: 'Discuss the effect of the learning rate and of feature scaling on gradient descent, using the rent data (x = 4, 6, 8, 10, 12; y = 10, 13, 17, 20, 25) as an example. Show how to convert weights learnt on standardised data back to the original units.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Learning rate</b> <span class="mk">3 marks</span> On raw x from (0, 0): η = 0.001 reaches only MSE 0.498 after 1000 epochs; η = 0.01 gives MSE 0.2253 (w = 1.874, b = 1.981); η = 0.014 diverges (MSE ≈ 10³⁷). Too small is slow, too big diverges.</li>
        <li><b>Why raw x is slow</b> <span class="mk">3 marks</span> x ≈ 8 makes ∂J/∂w much larger than ∂J/∂b: the loss is a long narrow valley (Hessian eigenvalues 145.8 and 0.22), so η must stay below 2/145.8 ≈ 0.0137 while b needs a large η: about 5000 epochs to converge. In plain sq ft (400–1200), η = 0.01 overflows at once.</li>
        <li><b>Standardisation</b> <span class="mk">3 marks</span> ${T(R`z = (x - 8)/2.828`)} = −1.414 … 1.414. Now each weight approaches its optimum by the factor ${T(R`1 - 2\eta`)} per epoch: η = 0.1 converges in about 50 epochs; η = 0.5 in one; η ≥ 1 never settles.</li>
        <li><b>Converting back</b> <span class="mk">3 marks</span> ${T(R`\hat y = w_sz + b_s = \frac{w_s}{\sigma}x + \Big(b_s - \frac{w_s\mu}{\sigma}\Big)`)}; with ${T(R`w_s = 5.233,\ b_s = 17`)}: ${T(R`w = 5.233/2.828 = 1.85,\ b = 17 - 1.85(8) = 2.2`)}.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> Scale features, then choose η by watching the loss history.</li></ol>`,
      tg: { q: 'Rent data vechu learning rate, feature scaling-oda effect; standardised weights-a original units-ku maathradhu.', a: 'Plan: η table (0.001 slow, 0.01 OK, 0.014 diverge) → valley reason → z = (x − 8)/2.828, factor 1 − 2η → convert back 1.85, 2.2 → conclusion.' } },
    { q: 'Explain the logistic regression model: the sigmoid, the probability interpretation and the decision boundary. A model trained on study hours has w = 1.214 and b = −4.249. Find the probability of passing for 2, 3.5 and 4.5 hours, and the decision boundary.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Model</b> <span class="mk">3 marks</span> ${T(R`z = wx + b`)}, ${T(R`p = P(y = 1\mid x) = \sigma(z) = \frac{1}{1 + e^{-z}} \in (0, 1)`)}; predict class 1 when p ≥ 0.5.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> z is the log-odds: ${T(R`\ln\frac{p}{1 - p} = wx + b`)}; each extra hour multiplies the odds of passing by ${T(R`e^{w} = e^{1.214} = 3.37`)}.</li>
        <li><b>Boundary</b> <span class="mk">2 marks</span> ${T(R`p = 0.5 \iff z = 0 \iff x^* = -b/w = 4.249/1.214 = 3.5`)} hours.</li>
        <li><b>Probabilities</b> <span class="mk">4 marks</span> x = 2: ${T(R`z = -1.821,\ p = 0.139`)} (fail); x = 3.5: ${T(R`z = 0,\ p = 0.5`)} (boundary); x = 4.5: ${T(R`z = 1.214,\ p = 0.771`)} (pass).</li>
        <li><b>Sketch</b> <span class="mk">2 marks</span> S-curve from 0 to 1 crossing 0.5 at x = 3.5, with the training points at heights 0 and 1.</li></ol>`,
      tg: { q: 'Logistic regression model, sigmoid, probability, decision boundary explain panni w = 1.214, b = −4.249-ku 2, 3.5, 4.5 hours probabilities, boundary.', a: 'Plan: model → log-odds, e^w = 3.37 → boundary 3.5 → 0.139, 0.5, 0.771 → S-curve sketch.' } },
    { q: 'Define the log-loss (binary cross-entropy). Using the chain rule, derive its gradient with respect to the weight and the bias of a logistic-regression model, and show that the sigmoid derivative cancels. Compare with the gradient of the squared error.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">3 marks</span> ${T(R`L = -[y\ln p + (1-y)\ln(1-p)]`)}, ${T(R`p = \sigma(wx + b)`)}; J = mean over the data. It is the negative log-likelihood of a Bernoulli outcome.</li>
        <li><b>Chain</b> <span class="mk">2 marks</span> ${T(R`\frac{\partial L}{\partial w} = \frac{\partial L}{\partial p}\frac{\partial p}{\partial z}\frac{\partial z}{\partial w}`)}.</li>
        <li><b>Links</b> <span class="mk">4 marks</span> ${T(R`\frac{\partial L}{\partial p} = -\frac yp + \frac{1-y}{1-p}`)}; ${T(R`\frac{\partial p}{\partial z} = p(1-p)`)}; ${T(R`\frac{\partial z}{\partial w} = x,\ \frac{\partial z}{\partial b} = 1`)}.</li>
        <li><b>Cancel</b> <span class="mk">3 marks</span> ${T(R`\Big(-\frac yp + \frac{1-y}{1-p}\Big)p(1-p) = -y(1-p) + (1-y)p = p - y`)}, so ${T(R`\frac{\partial L}{\partial w} = (p - y)x,\ \frac{\partial L}{\partial b} = p - y`)}.</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> For ${T(R`E = (p - y)^2`)}: ${T(R`\frac{\partial E}{\partial w} = 2(p - y)\,p(1-p)\,x`)}. For y = 1, p = 0.01: log-loss gradient (in z) −0.99, squared-error gradient −0.0196: the squared error hardly corrects a confident mistake.</li></ol>`,
      tg: { q: 'Log-loss define panni chain rule-aal w, b gradient derive pannunga; sigmoid derivative cancel aagradhu kaattunga; squared error gradient-oda compare.', a: 'Plan: definition → moonu links → multiply, p − y → (p − y)x, p − y → squared error 2(p − y)p(1 − p)x, −0.99 vs −0.0196.' } },
    { q: 'A single training example has x = 3 and y = 0. A logistic-regression model starts at w = 0.5, b = −0.5. Using the log-loss and η = 0.2, perform two iterations of gradient descent, giving z, p, the loss, the gradients and the new weights in each.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Forward 1</b> <span class="mk">3 marks</span> ${T(R`z = 0.5(3) - 0.5 = 1,\ p = \sigma(1) = 0.7311,\ L = -\ln(0.2689) = 1.3133`)}.</li>
        <li><b>Update 1</b> <span class="mk">3 marks</span> ${T(R`\partial L/\partial w = (0.7311)(3) = 2.1932,\ \partial L/\partial b = 0.7311`)}; ${T(R`w = 0.5 - 0.4386 = 0.0614,\ b = -0.5 - 0.1462 = -0.6462`)}.</li>
        <li><b>Forward 2</b> <span class="mk">2 marks</span> ${T(R`z = -0.4621,\ p = 0.3865,\ L = 0.4885`)}.</li>
        <li><b>Update 2</b> <span class="mk">3 marks</span> ${T(R`\partial L/\partial w = 1.1595,\ \partial L/\partial b = 0.3865`)}; ${T(R`w = -0.1705,\ b = -0.7235`)}; then ${T(R`z = -1.2351,\ p = 0.2253,\ L = 0.2553`)}.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> The loss falls 1.313 → 0.489 → 0.255; the steps shrink because p − y shrinks as the prediction approaches the true class 0.</li></ol>`,
      tg: { q: 'x = 3, y = 0, w = 0.5, b = −0.5, η = 0.2: log-loss-oda rendu gradient-descent iterations.', a: 'Plan: z = 1, p = 0.7311, L = 1.313 → (0.0614, −0.6462) → p = 0.3865, L = 0.489 → (−0.1705, −0.7235) → L = 0.255; steps chinnadhaagum.' } },
    { q: 'Compare linear regression and logistic regression under the headings: type of output, model, loss function, gradient, training, evaluation, scikit-learn class and typical applications.', marks: 13, co: CO, k: 'K2',
      a: `<table class="t"><tr><th></th><th>Linear regression</th><th>Logistic regression</th></tr>
        <tr><td>Output <span class="mk">1 mark</span></td><td>a real number</td><td>probability of class 1, then a class</td></tr>
        <tr><td>Model <span class="mk">2 marks</span></td><td>${T(R`\hat y = \mathbf w\cdot\mathbf x + b`)}</td><td>${T(R`p = \sigma(\mathbf w\cdot\mathbf x + b)`)}</td></tr>
        <tr><td>Loss <span class="mk">2 marks</span></td><td>MSE ${T(R`\frac1n\sum (\hat y - y)^2`)}</td><td>log-loss ${T(R`-\frac1n\sum [y\ln p + (1-y)\ln(1-p)]`)}</td></tr>
        <tr><td>Gradient <span class="mk">2 marks</span></td><td>${T(R`\frac2n\sum (\hat y_i - y_i)\mathbf x_i`)}</td><td>${T(R`\frac1n\sum (p_i - y_i)\mathbf x_i`)}</td></tr>
        <tr><td>Training <span class="mk">2 marks</span></td><td>closed form (least squares) or gradient descent</td><td>no closed form: gradient descent / Newton methods</td></tr>
        <tr><td>Evaluation <span class="mk">2 marks</span></td><td>MSE, RMSE, MAE, R²</td><td>accuracy, confusion matrix, precision, recall, F1, log-loss</td></tr>
        <tr><td>scikit-learn and uses <span class="mk">2 marks</span></td><td><code>LinearRegression</code>; rent, price, delivery time</td><td><code>LogisticRegression</code>; pass / fail, spam, loan default, disease</td></tr></table>`,
      tg: { q: 'Linear, logistic regression-a output, model, loss, gradient, training, evaluation, sklearn class, uses headings-la compare pannunga.', a: 'Plan: rendu column table; ovvoru row-kkum formula illa example; gradient shape ore maadhiri nu highlight.' } },
    { q: 'A logistic-regression model with w = 1.214 and b = −4.249 is applied to six students with study hours 1, 2, 3, 4, 5, 6 and results 0, 0, 1, 0, 1, 1. Compute the probabilities, predicted classes, the confusion matrix, accuracy, precision, recall, F1 score and the mean log-loss. Comment on the errors.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Probabilities</b> <span class="mk">3 marks</span> z = −3.035, −1.821, −0.607, 0.607, 1.821, 3.035; p = 0.046, 0.139, 0.353, 0.647, 0.861, 0.954.</li>
        <li><b>Classes</b> <span class="mk">1 mark</span> p ≥ 0.5 → 0, 0, 0, 1, 1, 1.</li>
        <li><b>Confusion matrix</b> <span class="mk">2 marks</span> TP = 2 (5 h, 6 h), TN = 2 (1 h, 2 h), FP = 1 (4 h), FN = 1 (3 h).</li>
        <li><b>Measures</b> <span class="mk">3 marks</span> accuracy = 4/6 = 0.667; precision = 2/3 = 0.667; recall = 2/3 = 0.667; F1 = 0.667.</li>
        <li><b>Log-loss</b> <span class="mk">2 marks</span> 0.047, 0.150, 1.042, 1.042, 0.150, 0.047; mean = 2.478/6 = 0.413.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> Both errors are next to the boundary (3.5 h) and carry most of the loss; with one feature no threshold can separate a 3-hour pass from a 4-hour fail. More features (attendance, internal marks) could help.</li></ol>`,
      tg: { q: 'w = 1.214, b = −4.249 model-a aaru students-ku apply panni probabilities, classes, confusion matrix, accuracy, precision, recall, F1, mean log-loss; errors pathi comment.', a: 'Plan: z, p table → classes → TP 2, TN 2, FP 1, FN 1 → ellaam 0.667 → losses, mean 0.413 → boundary kitta errors, innum features venum.' } },
    { q: 'Show that a logistic-regression model is a single artificial neuron. Write the algorithm (pseudo-code) for training it by batch gradient descent on the log-loss, and explain how the same update leads to the delta rule and to backpropagation in multilayer networks.', marks: 15, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Neuron</b> <span class="mk">3 marks</span> Inputs ${T(R`x_1, \dots, x_d`)}, weights ${T(R`w_j`)}, bias b: ${T(R`z = \sum_j w_jx_j + b`)}, activation ${T(R`a = \sigma(z)`)}. That is exactly ${T(R`p = \sigma(\mathbf w\cdot\mathbf x + b)`)}. (Diagram: inputs → Σ → σ → output.)</li>
        <li><b>Algorithm</b> <span class="mk">5 marks</span> Standardise the features; set w = 0, b = 0; for epoch = 1 … E: dw = 0, db = 0; for each (x, y): p = σ(w·x + b); dw += (p − y)x / n; db += (p − y) / n; then w ← w − η·dw, b ← b − η·db; record the mean log-loss; stop when it no longer decreases. Predict 1 if p ≥ 0.5.</li>
        <li><b>Delta rule</b> <span class="mk">3 marks</span> For one example the update is ${T(R`\Delta w_j = \eta\,(y - p)\,x_j`)}: learning rate × error × input. For a linear unit with ${T(R`E = \tfrac12(t - o)^2`)} the same form ${T(R`\Delta w_j = \eta(t - o)x_j`)} is the Widrow–Hoff delta rule.</li>
        <li><b>Backpropagation</b> <span class="mk">4 marks</span> In a multilayer network the output neuron has error ${T(R`\delta = p - y`)} (sigmoid + cross-entropy); the chain rule passes ${T(R`\delta`)} backwards, multiplying by weights and activation slopes, to get every hidden weight's gradient; each weight is then updated by the same rule w ← w − η·δ·input.</li></ol>`,
      tg: { q: 'Logistic regression = oru artificial neuron nu kaattunga; batch gradient descent pseudo-code; adhe update delta rule, backpropagation-ku epdi pogudhu.', a: 'Plan: neuron diagram, z, σ → pseudo-code (scale, init, epochs, p, gradients, update, loss) → Δw = η(y − p)x = delta rule → backprop: δ = p − y-a chain rule-aal pinnaadi anuppudhu.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = (title) => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const ANIMS = {
  /* NEW WORD: residuals and MSE. Four lines on the rent data; residual squares shrink to the least-squares line */
  residuals(el){
    const XR = [2, 14], YR = [4, 30], ratio = pxRatio(XR, YR, 440, 290);
    const lines = [T(R`e_i = \hat y_i - y_i,\qquad \text{MSE} = \tfrac15\textstyle\sum e_i^2`), T(R`\hat y = 17:\ e = 7, 4, 0, -3, -8;\ \text{MSE} = 138/5 = 27.6`), T(R`\hat y = 2x:\ e = -2, -1, -1, 0, -1;\ \text{MSE} = 7/5 = 1.4`),
      T(R`\hat y = 1.5x + 5:\ e = 1, 1, 0, 0, -2;\ \textstyle\sum e = 0,\ \text{MSE} = 6/5 = 1.2`), T(R`\hat y = 1.85x + 2.2:\ e = -0.4, 0.3, 0, 0.7, -0.6;\ \text{MSE} = 1.1/5 = 0.22`), T(R`\text{no other line has a smaller MSE: the least-squares line}`)];
    const mini = (w, b) => host => MK.plot(host.querySelector('.mp'), { x: XR, y: YR, w: 440, h: 290, xlabel: 'x (hundreds of sq ft)', ylabel: 'rent (thousand Rs)',
      fns: w === null ? [] : [{ f: x => w * x + b, color: '#2e44b8', width: 3 }], segs: w === null ? [] : sqSegs(RX, RY, w, b, ratio, '#c9403a'),
      points: RX.map((x, i) => ({ x, y: RY[i], color: '#d97706' })).concat(w === null ? [{ x: 8, y: 17, color: '#6d4bc2', label: '(x̄, ȳ) = (8, 17)', r: 7 }] : []) });
    const pic = miniHost(L2s('The five flats, a line and its residual squares', 'Anju flats, oru line, adhoda residual squares'));
    const W = (v, hot) => lv('w, b', L2s('slope and intercept of this line', 'indha line-oda slope, intercept'), v, L2s('a line to try', 'try panna oru line'), hot);
    const E = (v, c, hot) => lv('Σe', L2s('plain sum of the misses', 'miss-oda plain sum'), v, c, hot);
    const S = (v, c) => lv('Σe²', L2s('total area of the squares (SSE)', 'squares mottha area (SSE)'), v, c);
    const M = (v, c, hot) => lv('MSE', L2s('average square: the loss', 'average square: loss'), v, c, hot);
    const frames = [
      { pic, after: mini(null), on: 0, upto: 1, vars: [lv('n', L2s('number of flats', 'flats ennikkai'), '5', L2s('count', 'count')), lv('x̄, ȳ', L2s('means', 'means'), '8, 17', '40/5, 85/5')], cap: ['Five flats: area x (hundreds of sq ft) and rent y (thousand Rs). For any line, the <b>residual</b> of a flat is its miss e = ŷ − y; the loss is the mean of e².', 'Anju flats: area x (nooru sq ft), rent y (aayiram Rs). Endha line-kkum, oru flat-oda <b>residual</b> = adhoda miss e = ŷ − y; loss = e²-oda mean.'] },
      { pic, after: mini(0, 17), on: 1, upto: 2, vars: [W('0, 17', true), E('0', '7 + 4 + 0 − 3 − 8'), S('138', '49 + 16 + 0 + 9 + 64'), M('27.6', '138 ÷ 5', true)], cap: ['A flat line at the mean rent 17 ignores the area. The misses add to 0, but the squares are huge: <b>MSE 27.6</b>.', 'Mean rent 17-la flat line area-va kandukkala. Miss sum 0, aanaa squares romba periyadhu: <b>MSE 27.6</b>.'] },
      { pic, after: mini(2, 0), on: 2, upto: 3, vars: [W('2, 0', true), E('−5', '−2 − 1 − 1 + 0 − 1'), S('7', '4 + 1 + 1 + 0 + 1'), M('1.4', '7 ÷ 5', true)], cap: ['ŷ = 2x follows the trend but sits below most flats: every square is small, <b>MSE 1.4</b>.', 'ŷ = 2x trend-a follow pannudhu, aanaa perumbaalum flats-ku keezha: squares chinnadhu, <b>MSE 1.4</b>.'] },
      { pic, after: mini(1.5, 5), on: 3, upto: 4, vars: [W('1.5, 5', true), E('0', '1 + 1 + 0 + 0 − 2', true), S('6', '1 + 1 + 0 + 0 + 4'), M('1.2', '6 ÷ 5', true)], cap: ['ŷ = 1.5x + 5: the misses again add to <b>0</b>, yet flat E misses by 2 (square 4). Σe = 0 does not mean a good line; the squares tell the truth: <b>MSE 1.2</b>.', 'ŷ = 1.5x + 5: miss thirumba sum <b>0</b>, aanaa flat E 2 miss pannudhu (square 4). Σe = 0 na nalla line illa; squares dhaan unmai sollum: <b>MSE 1.2</b>.'] },
      { pic, after: mini(1.85, 2.2), on: 4, upto: 5, vars: [W('1.85, 2.2', true), E('0', '−0.4 + 0.3 + 0 + 0.7 − 0.6'), S('1.10', '0.16 + 0.09 + 0 + 0.49 + 0.36'), M('0.22', '1.10 ÷ 5', true)], cap: ['ŷ = 1.85x + 2.2: the squares are tiny, <b>MSE 0.22</b>.', 'ŷ = 1.85x + 2.2: squares romba chinnadhu, <b>MSE 0.22</b>.'] },
      { pic, after: mini(1.85, 2.2), on: 5, upto: 6, vars: [M('0.22', L2s('the smallest possible', 'mudinja alavu chinnadhu'), true), lv('w, b', L2s('least-squares line', 'least-squares line'), '1.85, 2.2', 'Sxy/Sxx, ȳ − w·x̄', true)], cap: ['No other line has a smaller MSE: this is the <b>least-squares line</b>. Next we find it with calculus, then with gradient descent.', 'Idhai vida chinna MSE vera endha line-kkum illa: idhu <b>least-squares line</b>. Adutthu calculus-aal, appuram gradient descent-aal idha kandupidippom.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: gradient descent for linear regression. The line moves step by step towards the least-squares line */
  gdline(el){
    const lines = [T(R`J = \tfrac15\textstyle\sum (wx + b - y)^2,\ \eta = 0.01,\ w = b = 0:\ J = 316.6`), T(R`\text{epoch 1: } \tfrac{\partial J}{\partial w} = -301.6,\ \tfrac{\partial J}{\partial b} = -34 \Rightarrow w = 3.016,\ b = 0.34,\ J = 66.87`),
      T(R`\text{epoch 2: } \tfrac{\partial J}{\partial w} = 138.1,\ \tfrac{\partial J}{\partial b} = 14.94 \Rightarrow w = 1.635,\ b = 0.191,\ J = 14.53`), T(R`\text{epoch 3: } \tfrac{\partial J}{\partial w} = -63.17,\ \tfrac{\partial J}{\partial b} = -7.466 \Rightarrow w = 2.266,\ b = 0.265,\ J = 3.554`),
      T(R`\text{epoch 100: } w = 2.026,\ b = 0.619,\ J = 0.4978`), T(R`\text{epoch 1000: } w = 1.874,\ b = 1.981,\ J = 0.2253`), T(R`\text{least squares: } w = 1.85,\ b = 2.2,\ J = 0.22\ (\approx 5000\ \text{epochs})`)];
    const mini = (ws) => host => MK.plot(host.querySelector('.mp'), { x: [0, 14], y: [0, 40], w: 440, h: 290, xlabel: 'x (hundreds of sq ft)', ylabel: 'rent (thousand Rs)',
      fns: ws.map(([w, b], i) => ({ f: x => w * x + b, color: i === ws.length - 1 ? '#2e44b8' : '#c8cdd6', width: i === ws.length - 1 ? 3 : 1.5 })),
      points: RX.map((x, i) => ({ x, y: RY[i], color: '#d97706' })) });
    const P = [[0, 0], [3.016, 0.34], [1.6346, 0.1906], [2.2663, 0.2653], [2.026, 0.6189], [1.8743, 1.9812], [1.85, 2.2]];
    const pic = miniHost(L2s('The line after each epoch (grey = earlier)', 'Ovvoru epoch-ku appuram line (grey = munnaadi)'));
    const W = (v, c, hot) => lv('w', L2s('slope now', 'ippo slope'), v, c, hot), B = (v, c, hot) => lv('b', L2s('intercept now', 'ippo intercept'), v, c, hot);
    const G = (v, c) => lv('∂J/∂w, ∂J/∂b', L2s('the two gradients', 'rendu gradients'), v, c), J = (v, c, hot) => lv('J', L2s('MSE (the loss)', 'MSE (loss)'), v, c, hot);
    const frames = [
      { pic, after: mini(P.slice(0, 1)), on: 0, upto: 1, vars: [W('0', L2s('start', 'start')), B('0', L2s('start', 'start')), lv('η', L2s('learning rate', 'learning rate'), '0.01', L2s('chosen', 'choose pannadhu')), J('316.6', '(100 + 169 + 289 + 400 + 625) ÷ 5', true)], cap: ['Start with the flat line ŷ = 0: every flat is missed by its whole rent. Loss <b>316.6</b>.', 'ŷ = 0 flat line-la start: ovvoru flat-um muzhu rent-um miss. Loss <b>316.6</b>.'] },
      { pic, after: mini(P.slice(0, 2)), on: 1, upto: 2, vars: [G('−301.6, −34', '(2/5)Σe·x, (2/5)Σe'), W('3.016', '0 − 0.01 × (−301.6)', true), B('0.34', '0 − 0.01 × (−34)', true), J('66.87', L2s('new MSE', 'pudhu MSE'), true)], cap: ['Both gradients are negative (the line is below every flat), so w and b go up. w jumps to <b>3.016</b>: too steep.', 'Rendu gradients-um negative (line ella flats-kkum keezha), so w, b yerudhu. w <b>3.016</b>-ku kudhikkudhu: romba saivu.'] },
      { pic, after: mini(P.slice(0, 3)), on: 2, upto: 3, vars: [G('138.1, 14.94', L2s('now positive', 'ippo positive')), W('1.635', '3.016 − 1.381', true), B('0.191', '0.34 − 0.149', true), J('14.53', L2s('new MSE', 'pudhu MSE'), true)], cap: ['Now the line is too high on the right: the gradients turn positive and w comes back to <b>1.635</b>.', 'Ippo right pakkam line romba mela: gradients positive aagi w <b>1.635</b>-ku thirumbudhu.'] },
      { pic, after: mini(P.slice(0, 4)), on: 3, upto: 4, vars: [G('−63.17, −7.466', ''), W('2.266', '1.635 + 0.632', true), B('0.265', '0.191 + 0.075', true), J('3.554', L2s('new MSE', 'pudhu MSE'), true)], cap: ['w zig-zags around 1.85 with smaller and smaller swings; the loss is already <b>3.554</b>.', 'w 1.85-a sutthi zig-zag, ovvoru thadavaiyum chinna aattam; loss already <b>3.554</b>.'] },
      { pic, after: mini(P.slice(0, 5)), on: 4, upto: 5, vars: [W('2.026', L2s('after 100 epochs', '100 epochs-ku appuram'), true), B('0.619', L2s('creeping up', 'mella yerudhu'), true), J('0.4978', '', true)], cap: ['After 100 epochs w has settled near 2, but b is only <b>0.62</b>: the loss is almost flat in the b direction, so b crawls.', '100 epochs-ku appuram w 2 kitta settle, aanaa b <b>0.62</b> dhaan: b direction-la loss kittatthatta flat, so b oorndhu pogudhu.'] },
      { pic, after: mini(P.slice(0, 6)), on: 5, upto: 6, vars: [W('1.874', L2s('after 1000 epochs', '1000 epochs-ku appuram'), true), B('1.981', '', true), J('0.2253', '', true)], cap: ['After 1000 epochs: w = 1.874, b = 1.981, loss <b>0.2253</b>. Close, but slow; feature scaling fixes this (next slide).', '1000 epochs-ku appuram: w = 1.874, b = 1.981, loss <b>0.2253</b>. Kitta, aanaa slow; feature scaling idha sari pannum (adutha slide).'] },
      { pic, after: mini(P), on: 6, upto: 7, vars: [W('1.85', 'Sxy / Sxx', true), B('2.2', 'ȳ − w·x̄', true), J('0.22', L2s('the minimum', 'minimum'), true)], cap: ['Gradient descent ends at the same line as least squares: <b>1.85x + 2.2</b>. The same loop works for models that have no formula.', 'Gradient descent least squares-oda adhe line-la mudiyudhu: <b>1.85x + 2.2</b>. Formula illaadha models-kkum idhe loop work aagum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: logistic regression. A line fails on 0/1 data; the sigmoid squashes z = wx + b into a probability */
  sigmoid(el){
    const lines = [T(R`\text{line on 0/1 data: } \hat y = 0.2x - 0.2,\ \ \hat y(8) = 1.4\ (\text{not a probability})`), T(R`z = wx + b,\quad p = \sigma(z) = \frac{1}{1 + e^{-z}},\quad w = 1.214,\ b = -4.249`),
      T(R`x = 1:\ z = -3.035,\ p = 0.046 \Rightarrow \text{fail (0)}`), T(R`x = 3:\ z = -0.607,\ p = 0.353 \Rightarrow \text{fail (0)}`), T(R`x = 3.5:\ z = 0,\ p = 0.5 \Rightarrow \text{boundary}`),
      T(R`x = 4.5:\ z = 1.214,\ p = 0.771 \Rightarrow \text{pass (1)}`), T(R`x = 6:\ z = 3.035,\ p = 0.954 \Rightarrow \text{pass (1)}`), T(R`\text{pass} \iff p \ge 0.5 \iff z \ge 0 \iff x \ge 3.5`)];
    const S = x => sig(LW * x + LB);
    const mini = (mode, x) => host => MK.plot(host.querySelector('.mp'), { x: [0, 8.5], y: [-0.4, 1.6], w: 440, h: 290, xlabel: 'hours studied x', ylabel: 'P(pass)',
      fns: mode === 'line' ? [{ f: t => 0.2 * t - 0.2, color: '#c9403a', width: 3 }] : [{ f: S, color: '#2e44b8', width: 3 }],
      hlines: mode === 'line' ? [{ y: 0, color: '#667085', label: '0' }, { y: 1, color: '#667085', label: '1' }] : [{ y: 0.5, color: '#667085', label: 'p = 0.5' }],
      vlines: x === null ? [] : [{ x, color: '#6d4bc2', label: `x = ${x}` }],
      points: HX.map((h, i) => ({ x: h, y: HY[i], color: HY[i] ? '#0f766e' : '#c9403a', r: 5 })).concat(mode === 'line' ? [{ x: 8, y: 1.4, color: '#c9403a', label: 'ŷ(8) = 1.4', left: true }] : x === null ? [] : [{ x, y: S(x), color: '#6d4bc2', label: `p = ${f3(S(x))}` }]) });
    const pic = miniHost(L2s('Six students: green passed, red failed', 'Aaru students: green pass, red fail'));
    const Z = (v, c, hot) => lv('z', L2s('score wx + b', 'score wx + b'), v, c, hot), Pp = (v, c, hot) => lv('p', L2s('probability of passing', 'pass probability'), v, c, hot), C = (v, hot) => lv(L2s('class', 'class'), L2s('1 if p ≥ 0.5', 'p ≥ 0.5-na 1'), v, '', hot);
    const frames = [
      { pic, after: mini('line', null), on: 0, upto: 1, vars: [lv('ŷ(0), ŷ(8)', L2s('line values at 0 and 8 hours', '0, 8 hours-la line values'), '−0.2, 1.4', '0.2·0 − 0.2, 0.2·8 − 0.2', true)], cap: ['A least-squares line through pass (1) / fail (0) points goes below 0 and above 1: "1.4 passes" for 8 hours makes no sense.', 'Pass (1) / fail (0) points vazhiya least-squares line 0-ku keezha, 1-ku mela pogudhu: 8 hours-ku "1.4 pass" artham illa.'] },
      { pic, after: mini('s', null), on: 1, upto: 2, vars: [lv('w, b', L2s('trained weight and bias', 'train aana weight, bias'), '1.214, −4.249', L2s('gradient descent (next slides)', 'gradient descent (adutha slides)'), true)], cap: ['Keep the score z = wx + b but squash it with the <b>sigmoid</b>: the S-curve always stays between 0 and 1.', 'Score z = wx + b-a vechukkonga, aanaa <b>sigmoid</b>-aal squash pannunga: S-curve eppovum 0-kkum 1-kkum naduvula.'] },
      { pic, after: mini('s', 1), on: 2, upto: 3, vars: [Z('−3.035', '1.214 × 1 − 4.249', true), Pp('0.046', '1 / (1 + e^3.035)', true), C('0 ✓')], cap: ['1 hour: very negative score, p = <b>0.046</b>: almost surely fail. Correct.', '1 hour: romba negative score, p = <b>0.046</b>: kittatthatta nichayam fail. Sari.'] },
      { pic, after: mini('s', 3), on: 3, upto: 4, vars: [Z('−0.607', '3.642 − 4.249', true), Pp('0.353', '1 / (1 + e^0.607)', true), C('0 ✗ (passed)')], cap: ['3 hours: p = <b>0.353</b>, so the model says fail, but this student passed: a mistake near the boundary.', '3 hours: p = <b>0.353</b>, model fail nu solludhu, aanaa indha student pass: boundary kitta oru thappu.'] },
      { pic, after: mini('s', 3.5), on: 4, upto: 5, vars: [Z('0', '4.249 − 4.249', true), Pp('0.5', 'σ(0)', true)], cap: ['3.5 hours: z = 0 and p = <b>0.5</b> exactly: the <b>decision boundary</b>, x = −b/w.', '3.5 hours: z = 0, p sariyaa <b>0.5</b>: <b>decision boundary</b>, x = −b/w.'] },
      { pic, after: mini('s', 4.5), on: 5, upto: 6, vars: [Z('1.214', '5.463 − 4.249', true), Pp('0.771', '1 / (1 + e^−1.214)', true), C('1')], cap: ['4.5 hours (the new student): p = <b>0.771</b>, above 0.5: predict pass.', '4.5 hours (pudhu student): p = <b>0.771</b>, 0.5-ku mela: pass nu predict.'] },
      { pic, after: mini('s', 6), on: 6, upto: 7, vars: [Z('3.035', '7.284 − 4.249', true), Pp('0.954', '1 / (1 + e^−3.035)', true), C('1 ✓')], cap: ['6 hours: p = <b>0.954</b>, almost surely pass. Correct.', '6 hours: p = <b>0.954</b>, kittatthatta nichayam pass. Sari.'] },
      { pic, after: mini('s', 3.5), on: 7, upto: 8, vars: [lv('x*', L2s('decision boundary', 'decision boundary'), '3.5', '4.249 ÷ 1.214', true)], cap: ['The rule: pass when p ≥ 0.5, which is when z ≥ 0, which is when x ≥ <b>3.5</b> hours.', 'Rule: p ≥ 0.5-na pass, adhaavadhu z ≥ 0, adhaavadhu x ≥ <b>3.5</b> hours.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: fit_line of PY_FIT */
  codetrace(el){
    const code = PY_FIT.split('\n').map(esc);
    const ROWS = [[4, 10, -4, -7, 28, 16], [6, 13, -2, -4, 8, 4], [8, 17, 0, 0, 0, 0], [10, 20, 2, 3, 6, 4], [12, 25, 4, 8, 32, 16]];
    const pic = (k, out) => `<div class="pickrow" style="align-items:flex-start"><table class="t"><tr><th>x</th><th>y</th><th>x − xm</th><th>y − ym</th><th>${L2s('adds to sxy', 'sxy-la add')}</th><th>${L2s('adds to sxx', 'sxx-la add')}</th></tr>${ROWS.map((r, i) => `<tr style="${i === k - 1 ? 'background:#fef3c7' : ''}">${r.map((v, j) => `<td>${j < 2 || i < k ? mn(v) : ''}</td>`).join('')}</tr>`).join('')}</table><div><div class="lhead">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div></div>`;
    const N = lv('n', L2s('number of points', 'points ennikkai'), '5', 'len(xs)');
    const XM = lv('xm, ym', L2s('the means', 'means'), '8.0, 17.0', '40 / 5, 85 / 5');
    const SXY = (v, c, hot) => lv('sxy', L2s('running sum of products', 'products-oda running sum'), v, c, hot), SXX = (v, c, hot) => lv('sxx', L2s('running sum of squares', 'squares-oda running sum'), v, c, hot);
    const XY = (x, y) => lv('x, y', L2s('the current flat', 'ippo flat'), `${x}, ${y}`, 'zip(xs, ys)', true);
    const f = (on, k, out, vars, cap) => ({ on, pic: pic(k, out), vars, cap });
    const frames = [
      f(0, 0, '', [], ['<code>def fit_line</code> only <b>defines</b> the function. Nothing runs yet.', '<code>def fit_line</code> function-a <b>define</b> mattum pannudhu. Innum edhuvum run aagala.']),
      f(13, 0, '', [lv('xs, ys', L2s('the five flats', 'anju flats'), '[4, …, 12], [10, …, 25]', L2s('arguments', 'arguments'), true)], ['The program calls <code>fit_line</code> with the rent table. Python jumps into the function.', 'Program rent table-oda <code>fit_line</code>-a call pannudhu. Python function-kulla pogudhu.']),
      f(1, 0, '', [Object.assign({}, N, { hot: true })], ['<code>n = len(xs)</code> = <b>5</b> flats.', '<code>n = len(xs)</code> = <b>5</b> flats.']),
      f([2, 3], 0, '', [N, Object.assign({}, XM, { hot: true })], ['The means: xm = 40 / 5 = <b>8.0</b>, ym = 85 / 5 = <b>17.0</b>.', 'Means: xm = 40 / 5 = <b>8.0</b>, ym = 85 / 5 = <b>17.0</b>.']),
      f([4, 5], 0, '', [XM, SXY('0', L2s('start', 'start'), true), SXX('0', L2s('start', 'start'), true)], ['Both sums start at 0.', 'Rendu sums-um 0-la start.']),
      f(6, 0, '', [XM, XY(4, 10), SXY('0', ''), SXX('0', '')], ['The loop takes the first flat: x = 4, y = 10.', 'Loop first flat edukkudhu: x = 4, y = 10.']),
      f([7, 8], 1, '', [XY(4, 10), SXY('28', '0 + (−4)(−7)', true), SXX('16', '0 + (−4)²', true)], ['(4 − 8)(10 − 17) = 28 goes into sxy; (4 − 8)² = 16 goes into sxx. Both deviations are negative, so the product is positive.', '(4 − 8)(10 − 17) = 28 sxy-la; (4 − 8)² = 16 sxx-la. Rendu deviations-um negative, so product positive.']),
      f([6, 7, 8], 2, '', [XY(6, 13), SXY('36', '28 + (−2)(−4)', true), SXX('20', '16 + (−2)²', true)], ['Second flat: adds 8 and 4. sxy = <b>36</b>, sxx = <b>20</b>.', 'Rendaavadhu flat: 8, 4 add. sxy = <b>36</b>, sxx = <b>20</b>.']),
      f([6, 7, 8], 3, '', [XY(8, 17), SXY('36', '36 + 0', true), SXX('20', '20 + 0', true)], ['Third flat is exactly the mean point (8, 17): it adds 0 to both.', 'Moonaavadhu flat sariyaa mean point (8, 17): rendukkum 0 add.']),
      f([6, 7, 8], 4, '', [XY(10, 20), SXY('42', '36 + (2)(3)', true), SXX('24', '20 + 2²', true)], ['Fourth flat: adds 6 and 4. sxy = <b>42</b>, sxx = <b>24</b>.', 'Naalaavadhu flat: 6, 4 add. sxy = <b>42</b>, sxx = <b>24</b>.']),
      f([6, 7, 8], 5, '', [XY(12, 25), SXY('74', '42 + (4)(8)', true), SXX('40', '24 + 4²', true)], ['Last flat: adds 32 and 16. Final sums S<sub>xy</sub> = <b>74</b>, S<sub>xx</sub> = <b>40</b>, as in the hand table.', 'Kadaisi flat: 32, 16 add. Final sums S<sub>xy</sub> = <b>74</b>, S<sub>xx</sub> = <b>40</b>, kai table maadhiriye.']),
      f(9, 5, '', [SXY('74', ''), SXX('40', ''), lv('w', L2s('slope', 'slope'), '1.85', '74 / 40', true)], ['<code>w = sxy / sxx</code> = 74 / 40 = <b>1.85</b>.', '<code>w = sxy / sxx</code> = 74 / 40 = <b>1.85</b>.']),
      f(10, 5, '', [lv('w', L2s('slope', 'slope'), '1.85', '74 / 40'), lv('b', L2s('intercept', 'intercept'), '2.1999999999999993', '17.0 − 1.85 × 8.0', true)], ['<code>b = ym - w * xm</code> = 17 − 14.8 = 2.2. The computer stores 2.1999999999999993 (a tiny rounding error), so we print with <code>round</code>.', '<code>b = ym - w * xm</code> = 17 − 14.8 = 2.2. Computer 2.1999999999999993 nu store pannum (chinna rounding error), so <code>round</code>-oda print pannrom.']),
      f([11, 13], 5, '', [lv('w, b', L2s('returned pair', 'return aana pair'), '1.85, 2.2', 'return w, b', true)], ['<code>return w, b</code> sends both numbers back; line 14 unpacks them into w and b.', '<code>return w, b</code> rendu numbers-ayum thirumba anuppum; line 14 avangala w, b-la pirikkudhu.']),
      f(14, 5, '1.85 2.2', [lv(L2s('output', 'output'), L2s('rounded to 2 places', '2 places round'), '1.85 2.2', 'round(w, 2), round(b, 2)', true)], ['Prints <b>1.85 2.2</b>: the least-squares line ŷ = 1.85x + 2.2.', '<b>1.85 2.2</b> print aagudhu: least-squares line ŷ = 1.85x + 2.2.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },

  /* code trace: one epoch of logistic regression (PY_LOG) */
  logtrace(el){
    const code = PY_LOG.split('\n').map(esc);
    const R6 = [[1, 0, '0.5', '0.5', '0.0833', '0.0833', '0.0833'], [2, 0, '0.5', '0.5', '0.1667', '0.25', '0.1667'], [3, 1, '0.5', '-0.5', '-0.25', '0', '0.0833'], [4, 0, '0.5', '0.5', '0.3333', '0.3333', '0.1667'], [5, 1, '0.5', '-0.5', '-0.4167', '-0.0833', '0.0833'], [6, 1, '0.5', '-0.5', '-0.5', '-0.5833', '0']];
    const pic = (k, out) => `<div class="pickrow" style="align-items:flex-start"><table class="t"><tr><th>x</th><th>y</th><th>p</th><th>p − y</th><th>(p − y)x / n</th><th>dw</th><th>db</th></tr>${R6.map((r, i) => `<tr style="${i === k - 1 ? 'background:#fef3c7' : ''}">${r.map((v, j) => `<td>${j < 2 || i < k ? mn(v) : ''}</td>`).join('')}</tr>`).join('')}</table><div><div class="lhead">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div></div>`;
    const DW = (v, c, hot) => lv('dw', L2s('running average of (p − y)·x', '(p − y)·x running average'), v, c, hot), DB = (v, c, hot) => lv('db', L2s('running average of p − y', 'p − y running average'), v, c, hot);
    const XY = (x, y) => lv('x, y', L2s('the current student', 'ippo student'), `${x}, ${y}`, 'zip(xs, ys)', true);
    const P = lv('p', L2s('probability of passing', 'pass probability'), '0.5', 'sigmoid(0 · x + 0)');
    const f = (on, k, out, vars, cap) => ({ on, pic: pic(k, out), vars, cap });
    const frames = [
      f(0, 0, '', [], ['<code>import math</code> gives us <code>math.exp</code>.', '<code>import math</code> <code>math.exp</code> tharum.']),
      f([2, 3], 0, '', [], ['<code>sigmoid(z)</code> = 1 / (1 + e^(−z)) is defined (Topic 5).', '<code>sigmoid(z)</code> = 1 / (1 + e^(−z)) define aagudhu (Topic 5).']),
      f(5, 0, '', [], ['<code>logistic_step</code> is defined: one epoch of batch gradient descent on the log-loss.', '<code>logistic_step</code> define aagudhu: log-loss-la batch gradient descent-oda oru epoch.']),
      f(15, 0, '', [lv('w, b, eta', L2s('start values and learning rate', 'start values, learning rate'), '0, 0, 0.1', L2s('arguments', 'arguments'), true)], ['The call: w = b = 0, the six students, η = 0.1.', 'Call: w = b = 0, aaru students, η = 0.1.']),
      f([6, 7, 8], 0, '', [lv('n', L2s('number of students', 'students ennikkai'), '6', 'len(xs)', true), DW('0', L2s('start', 'start')), DB('0', L2s('start', 'start'))], ['n = 6; both gradient sums start at 0.', 'n = 6; rendu gradient sums-um 0-la start.']),
      f([9, 10], 0, '', [XY(1, 0), Object.assign({}, P, { hot: true })], ['First student: x = 1, y = 0 (failed). With w = b = 0, z = 0 so p = σ(0) = <b>0.5</b>.', 'First student: x = 1, y = 0 (fail). w = b = 0-la z = 0, so p = σ(0) = <b>0.5</b>.']),
      f([11, 12], 1, '', [XY(1, 0), DW('0.0833', '0 + (0.5)(1)/6', true), DB('0.0833', '0 + 0.5/6', true)], ['p − y = 0.5: the model is too hopeful for a failed student. It adds 0.5 × 1 / 6 = <b>0.0833</b> to dw and 0.5 / 6 to db.', 'p − y = 0.5: fail aana student-ku model romba nambikkai. dw-la 0.5 × 1 / 6 = <b>0.0833</b>, db-la 0.5 / 6 add.']),
      f([9, 10, 11, 12], 2, '', [XY(2, 0), P, DW('0.25', '0.0833 + (0.5)(2)/6', true), DB('0.1667', '0.0833 + 0.0833', true)], ['Student 2 (2 h, failed): adds 0.1667 to dw. dw = <b>0.25</b>.', 'Student 2 (2 h, fail): dw-la 0.1667 add. dw = <b>0.25</b>.']),
      f([9, 10, 11, 12], 3, '', [XY(3, 1), P, DW('0', '0.25 + (−0.5)(3)/6', true), DB('0.0833', '0.1667 − 0.0833', true)], ['Student 3 (3 h, passed): p − y = −0.5, adds −0.25. dw back to <b>0</b>.', 'Student 3 (3 h, pass): p − y = −0.5, −0.25 add. dw thirumba <b>0</b>.']),
      f([9, 10, 11, 12], 4, '', [XY(4, 0), P, DW('0.3333', '0 + (0.5)(4)/6', true), DB('0.1667', '0.0833 + 0.0833', true)], ['Student 4 (4 h, failed): adds 0.3333. dw = <b>0.3333</b>.', 'Student 4 (4 h, fail): 0.3333 add. dw = <b>0.3333</b>.']),
      f([9, 10, 11, 12], 5, '', [XY(5, 1), P, DW('−0.0833', '0.3333 + (−0.5)(5)/6', true), DB('0.0833', '0.1667 − 0.0833', true)], ['Student 5 (5 h, passed): adds −0.4167. dw = <b>−0.0833</b>.', 'Student 5 (5 h, pass): −0.4167 add. dw = <b>−0.0833</b>.']),
      f([9, 10, 11, 12], 6, '', [XY(6, 1), P, DW('−0.5833', '−0.0833 + (−0.5)(6)/6', true), DB('0', '0.0833 − 0.0833', true)], ['Student 6 (6 h, passed): adds −0.5. Final dw = <b>−0.5833</b>, db = <b>0</b> (three passes and three fails cancel).', 'Student 6 (6 h, pass): −0.5 add. Final dw = <b>−0.5833</b>, db = <b>0</b> (moonu pass, moonu fail cancel).']),
      f(13, 6, '', [DW('−0.5833', ''), DB('0', ''), lv('w, b', L2s('new weights', 'pudhu weights'), '0.0583, 0.0', '0 − 0.1 × (−0.5833), 0 − 0.1 × 0', true)], ['<code>return w - eta * dw, b - eta * db</code>: w = 0 + 0.0583 = <b>0.0583</b>, b stays <b>0</b>. Longer study now raises the probability.', '<code>return w - eta * dw, b - eta * db</code>: w = 0 + 0.0583 = <b>0.0583</b>, b <b>0</b>-laye. Ippo adhiga padippu probability-a yetthum.']),
      f(16, 6, '0.0583 0.0', [lv(L2s('output', 'output'), L2s('rounded to 4 places', '4 places round'), '0.0583 0.0', 'round(w, 4), round(b, 4)', true)], ['Prints <b>0.0583 0.0</b>. Repeating this epoch 2000 times (with η = 0.5) gives w = 1.214, b = −4.249.', '<b>0.0583 0.0</b> print aagudhu. Indha epoch-a 2000 thadava (η = 0.5) repeat panna w = 1.214, b = −4.249.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Linear model', R`\hat y = w\,x + b,\qquad \hat y = \mathbf w\cdot\mathbf x + b`, 'One feature: a straight line; many features: a dot product plus the bias.'],
  ['Mean squared error', R`J(w, b) = \frac1n\sum_{i=1}^n (\hat y_i - y_i)^2`, 'Average squared residual: the loss of linear regression.'],
  ['Least squares', R`w = \frac{\sum (x_i-\bar x)(y_i-\bar y)}{\sum (x_i-\bar x)^2},\quad b = \bar y - w\,\bar x`, 'Both partial derivatives of the MSE set to 0; the line passes through the mean point.'],
  ['MSE gradients', R`\frac{\partial J}{\partial w} = \frac2n\sum e_i x_i,\quad \frac{\partial J}{\partial b} = \frac2n\sum e_i,\quad e_i = \hat y_i - y_i`, 'Chain rule: the inside changes by x for w and by 1 for b.'],
  ['Gradient-descent update', R`w \leftarrow w - \eta\,\frac{\partial J}{\partial w},\quad b \leftarrow b - \eta\,\frac{\partial J}{\partial b}`, 'Step against the gradient; too big a learning rate diverges.'],
  ['Standardisation', R`z = \frac{x - \mu}{\sigma};\qquad w = \frac{w_s}{\sigma},\ \ b = b_s - \frac{w_s\,\mu}{\sigma}`, 'Scale the feature before gradient descent, then convert the weights back.'],
  ['Logistic regression', R`p = \sigma(wx + b) = \frac{1}{1 + e^{-(wx+b)}};\quad \hat y = 1 \iff p \ge 0.5 \iff wx + b \ge 0`, 'A probability for class 1; the decision boundary is where z = 0.'],
  ['Log-loss and its gradient', R`L = -[\,y\ln p + (1-y)\ln(1-p)\,],\quad \frac{\partial L}{\partial w} = (p - y)\,x,\ \ \frac{\partial L}{\partial b} = p - y`, 'Natural log; confident wrong answers cost most; the sigmoid slope cancels.'],
];
const PH_TG = {
  'One feature: a straight line; many features: a dot product plus the bias.': `Ore feature: straight line; pala features: dot product + bias.`,
  'Average squared residual: the loss of linear regression.': `Squared residual-oda average: linear regression-oda loss.`,
  'Both partial derivatives of the MSE set to 0; the line passes through the mean point.': `MSE-oda rendu partial derivatives-um 0; line mean point vazhiya pogum.`,
  'Chain rule: the inside changes by x for w and by 1 for b.': `Chain rule: w-ku ulla irukuradhu x maarum, b-ku 1 maarum.`,
  'Step against the gradient; too big a learning rate diverges.': `Gradient-ku ethira step; romba periya learning rate diverge aagum.`,
  'Scale the feature before gradient descent, then convert the weights back.': `Gradient descent-ku munnaadi feature-a scale pannunga, appuram weights-a thirumba maathunga.`,
  'A probability for class 1; the decision boundary is where z = 0.': `Class 1-ku oru probability; z = 0 aagura idam decision boundary.`,
  'Natural log; confident wrong answers cost most; the sigmoid slope cancels.': `Natural log; confident thappu answers-ku adhiga cost; sigmoid slope cancel aagum.`,
};

LESSONS.push({
 num: 10, co: '—', k: 'K2', title: 'Linear and logistic regression',
 sub: 'Fit a line by least squares and by gradient descent, train logistic regression with the log-loss, by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
