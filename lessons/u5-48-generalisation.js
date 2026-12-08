/* Topic 48 · Generalisation (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const r4 = x => Math.round(x * 10000) / 10000;
const nn = x => { if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '—'; if (x !== 0 && Math.abs(x) < 1e-4) return x.toExponential(2); const v = r4(x); return Object.is(v, -0) ? '0' : String(v); };
const n3 = x => (Math.abs(x) < 5e-4 ? 0 : Math.round(x * 1000) / 1000).toFixed(3);

/* the running data set: 10 training points and 9 validation points from y = sin(2πx) + fixed noise */
const NT = [0.12, -0.18, 0.05, 0.21, -0.09, -0.15, 0.08, -0.22, 0.17, 0.03];
const NV = [-0.06, 0.14, -0.11, 0.02, 0.19, -0.13, 0.07, -0.04, 0.10];
const truth = x => Math.sin(2 * Math.PI * x);
const XT = NT.map((_, k) => k / 10), XV = NV.map((_, k) => k / 10 + 0.05);
const YT = XT.map((x, i) => truth(x) + NT[i]), YV = XV.map((x, i) => truth(x) + NV[i]);
/* least squares polynomial fit (Householder QR, highest power first, like np.polyfit); lam > 0 adds the L2 penalty lam·Σc² */
function polyfit(x, y, d, lam = 0){
  const m = d + 1;
  let A = x.map(xi => Array.from({ length: m }, (_, j) => Math.pow(xi, d - j))), b = y.slice();
  if (lam > 0) for (let j = 0; j < m; j++){ const row = Array(m).fill(0); row[j] = Math.sqrt(lam); A.push(row); b.push(0); }
  const N = A.length;
  for (let k = 0; k < m; k++){
    let nr = 0; for (let i = k; i < N; i++) nr += A[i][k] ** 2; nr = Math.sqrt(nr);
    const s = A[k][k] > 0 ? -nr : nr, v = Array(N).fill(0);
    for (let i = k; i < N; i++) v[i] = A[i][k]; v[k] -= s;
    let vv = 0; for (let i = k; i < N; i++) vv += v[i] ** 2;
    if (!vv) continue;
    for (let j = k; j < m; j++){ let dt = 0; for (let i = k; i < N; i++) dt += v[i] * A[i][j]; const f = 2 * dt / vv; for (let i = k; i < N; i++) A[i][j] -= f * v[i]; }
    let dt = 0; for (let i = k; i < N; i++) dt += v[i] * b[i]; const f = 2 * dt / vv; for (let i = k; i < N; i++) b[i] -= f * v[i];
  }
  const c = Array(m).fill(0);
  for (let k = m - 1; k >= 0; k--){ let s = b[k]; for (let j = k + 1; j < m; j++) s -= A[k][j] * c[j]; c[k] = s / A[k][k]; }
  return c;
}
const polyval = (c, x) => c.reduce((a, ci) => a * x + ci, 0);
const mse = (c, xs, ys) => xs.reduce((s, x, i) => s + (polyval(c, x) - ys[i]) ** 2, 0) / xs.length;
const FIT = {}; const fitD = (d, lam = 0) => { const k = d + ':' + lam; if (!FIT[k]){ const c = polyfit(XT, YT, d, lam); FIT[k] = { c, tr: mse(c, XT, YT), va: mse(c, XV, YV) }; } return FIT[k]; };
const zoneDeg = d => { const f = fitD(d); return f.tr > 0.1 ? 'under' : f.va - f.tr > 0.02 ? 'over' : 'ok'; };

/* early stopping data: 12 epochs of training and validation loss */
const TRL = [0.90, 0.62, 0.45, 0.36, 0.30, 0.26, 0.23, 0.21, 0.19, 0.18, 0.17, 0.16];
const VAL = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65];
function earlyStop(val, patience){
  let best = Infinity, bestEpoch = 0, wait = 0; const rows = [];
  for (let e = 1; e <= val.length; e++){
    const l = val[e - 1];
    if (l < best){ best = l; bestEpoch = e; wait = 0; rows.push({ e, l, best: true, wait }); }
    else { wait++; rows.push({ e, l, best: false, wait }); if (wait === patience) return { stop: e, bestEpoch, best, rows }; }
  }
  return { stop: null, bestEpoch, best, rows };
}

/* bias–variance: five training sets, the prediction of each trained model at one input x0 (true y = 5, noise σ² = 0.25) */
const BV = [
  { name: 'simple', tg: 'simple', p: [3.8, 4.0, 4.2, 3.9, 4.1] },
  { name: 'medium', tg: 'medium', p: [4.7, 5.1, 4.8, 5.0, 4.9] },
  { name: 'complex', tg: 'complex', p: [6.5, 3.2, 5.9, 4.1, 5.3] },
];
const bvOf = (p, y, s2 = 0) => { const m = p.reduce((a, b) => a + b, 0) / p.length, b2 = (m - y) ** 2, v = p.reduce((a, x) => a + (x - m) ** 2, 0) / p.length; return { m, b2, v, tot: b2 + v + s2 }; };

/* dropout: one hidden layer of five neurons */
const DH = [2.0, 0.5, 1.5, 3.0, 1.0], DW = [0.5, -1.0, 0.2, 0.4, 1.0], DM = [1, 1, 0, 1, 1], DP = 0.8;

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── Python shared by the code-trace animation ── */
const PY_STOP = `def early_stop(val, patience):
    best, best_epoch, wait = 99.0, 0, 0
    for epoch, loss in enumerate(val, start=1):
        if loss < best:
            best, best_epoch, wait = loss, epoch, 0
        else:
            wait += 1
            if wait == patience:
                return epoch, best_epoch
    return len(val), best_epoch

print(early_stop([0.6, 0.5, 0.52, 0.55], 2))`;

/* ---------- Real life first: practice papers vs the real exam ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Good on practice papers, good in the exam?', b: `
    <p class="big">Three friends prepare for the semester exam with the last five years of question papers. <b>Priya</b> memorises every answer word by word. <b>Karthik</b> works out why each answer is right. <b>Ravi</b> only reads the headings. Their marks:</p>
    <table class="t"><tr><th>Student</th><th>Old papers they practised (training)</th><th>Model exam (validation)</th><th>Real exam, new questions (test)</th><th>Gap = practice − exam</th></tr>
      <tr><td>Priya: memorises</td><td>98</td><td>64</td><td>61</td><td><b style="color:var(--red)">37</b></td></tr>
      <tr><td>Karthik: understands</td><td>85</td><td>84</td><td>83</td><td><b style="color:var(--acc)">2</b></td></tr>
      <tr><td>Ravi: skims</td><td>52</td><td>50</td><td>49</td><td>3 (but low everywhere)</td></tr></table>
    <ul class="pts">
      <li>Priya is <b>overfitting</b>: perfect on what she has seen, poor on anything new. A neural network with too many weights does exactly this: training error 0, test error high.</li>
      <li>Ravi is <b>underfitting</b>: he has not learnt enough even for the papers he practised. A network that is too small (or trained too little) does this.</li>
      <li>Karthik <b>generalises</b>: his practice marks predict his exam marks. That is the only thing we really want from a trained network.</li>
    </ul>
    <div class="remember"><b>This topic:</b> what generalisation is → training, validation and test sets → underfitting and overfitting → the bias–variance trade-off → capacity and learning curves → the cures: early stopping, weight decay (L2 / L1), dropout, data augmentation, noise injection, ensembles → choosing settings with k-fold cross-validation → Python.</div>
    <div class="uses"><div>📱 <b>Face unlock</b> must work on your face in new light</div><div>📧 <b>Spam filter</b> must catch next month’s spam</div><div>🏦 <b>Loan model</b> must judge new customers</div><div>🌾 <b>Crop disease app</b> must work in a new village</div></div>`,
  tb: `
    <p class="big">Moonu friends semester exam-ku kadaisi anju varusha question papers vechu padikkuraanga. <b>Priya</b> ovvoru answer-aiyum word by word mugappaadam pannuraa. <b>Karthik</b> ovvoru answer-um yen sari nu purinjukkuraan. <b>Ravi</b> headings mattum padikkuraan. Avanga marks:</p>
    <table class="t"><tr><th>Student</th><th>Practice panna pazhaya papers (training)</th><th>Model exam (validation)</th><th>Real exam, pudhu questions (test)</th><th>Gap = practice − exam</th></tr>
      <tr><td>Priya: mugappaadam</td><td>98</td><td>64</td><td>61</td><td><b style="color:var(--red)">37</b></td></tr>
      <tr><td>Karthik: purinjukkuraan</td><td>85</td><td>84</td><td>83</td><td><b style="color:var(--acc)">2</b></td></tr>
      <tr><td>Ravi: mela mela</td><td>52</td><td>50</td><td>49</td><td>3 (aana ellaa idathilayum kammi)</td></tr></table>
    <ul class="pts">
      <li>Priya <b>overfitting</b>: paatha questions-la perfect, pudhu edhuvaanaalum mosam. Romba weights irukura neural network sariyaa idhe pannum: training error 0, test error adhigam.</li>
      <li>Ravi <b>underfitting</b>: practice panna papers-kku kooda podhumaana alavu learn pannala. Romba chinna network (illa kammiyaa train panna network) idha pannum.</li>
      <li>Karthik <b>generalise</b> pannuraan: avan practice marks exam marks-a predict pannudhu. Train panna network-kitta naama unmaiyaa ethirpaakkuradhu idhu mattum dhaan.</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> generalisation na enna → training, validation, test sets → underfitting, overfitting → bias–variance trade-off → capacity, learning curves → marundhu: early stopping, weight decay (L2 / L1), dropout, data augmentation, noise injection, ensembles → k-fold cross-validation-aal settings choose panradhu → Python.</div>
    <div class="uses"><div>📱 <b>Face unlock</b> pudhu light-la unga face-la work aaganum</div><div>📧 <b>Spam filter</b> adutha maasa spam-a pidikkanum</div><div>🏦 <b>Loan model</b> pudhu customers-a judge pannanum</div><div>🌾 <b>Crop disease app</b> pudhu ooru-la work aaganum</div></div>`,
  help: { say: 'A model is judged on data it has never seen. The difference between its score on the training data and on new data is the generalisation gap.',
    words: [['Generalise', L2s('do well on new examples, not only on the ones used for learning', 'learn panna examples mattum illa, pudhu examples-layum nallaa panradhu')], ['Gap', L2s('training score minus test score', 'training score − test score')]],
    formula: [[R`\text{gap} = \text{score}_{\text{train}} - \text{score}_{\text{test}}\ \ (\text{or } E_{\text{test}} - E_{\text{train}})`, L2s('generalisation gap', 'generalisation gap')]],
    steps: [['Priya’s gap.', R`98 - 61 = 37`], ['Karthik’s gap.', R`85 - 83 = 2`], ['Ravi’s gap is small too …', R`52 - 49 = 3`], ['… but his training score itself is low: that is underfitting, not good generalisation.', R`52 \ll 85`]],
    answer: 'Karthik generalises: high practice score and a gap of only 2.',
    tg: { say: 'Model-a adhu paakkadha data-la dhaan judge pannuvom. Training data score-kkum pudhu data score-kkum irukura vithyaasam dhaan generalisation gap.',
      steps: ['Priya gap.', 'Karthik gap.', 'Ravi gap-um chinnadhu …', '… aana avan training score-e kammi: adhu underfitting, nalla generalisation illa.'],
      answer: 'Karthik generalise pannuraan: practice score adhigam, gap 2 mattum.' } },
  check: { q: 'A network scores 99 % on its training images and 70 % on new images. Which student is it like?', opts: ['Priya (memorises)', 'Karthik (understands)', 'Ravi (skims)'], ans: 0,
    why: 'Very high on seen data, much lower on new data: a big gap (29 points). That is overfitting, like Priya.', hint: 'Look at the gap, not only the training score.',
    tg: { q: 'Oru network training images-la 99 %, pudhu images-la 70 % edukkudhu. Endha student maadhiri?', why: 'Paatha data-la romba adhigam, pudhu data-la romba kammi: periya gap (29 points). Adhu overfitting, Priya maadhiri.', hint: 'Training score mattum illa, gap-a paarunga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#c9403a', R`\text{gap} = E_{\text{val}} - E_{\text{train}}`, 'gap = val_err - train_err', 'how much worse the model is on new data', 'pudhu data-la model evlo mosam'],
  ['#2e44b8', R`\text{Bias}^2 = (\bar f - y)^2`, 'bias2 = (np.mean(p) - y) ** 2', 'how far the average prediction is from the truth', 'average prediction unmai-la irundhu evlo dhooram'],
  ['#6d4bc2', R`\text{Var} = \frac{1}{K}\sum_k (f_k - \bar f)^2`, 'var = np.var(p)', 'how much the prediction changes with the training set', 'training set maarinaa prediction evlo maarum'],
  ['#0f766e', R`\tilde E = E + \frac{\lambda}{2}\sum w^2`, 'E + lam / 2 * np.sum(w ** 2)', 'L2 penalty added to the error', 'error-oda serra L2 penalty'],
  ['#0f766e', R`w \leftarrow w - \eta\,(g + \lambda w)`, 'w = w - lr * (g + lam * w)', 'weight decay update', 'weight decay update'],
  ['#b45309', R`w \leftarrow w - \eta\,(g + \lambda\,\text{sign}(w))`, 'w = w - lr * (g + lam * np.sign(w))', 'L1 update: pushes small weights to 0', 'L1 update: chinna weights-a 0-ku thallum'],
  ['#d97706', R`\tilde h = \frac{h \odot m}{p}`, 'h * mask / p', 'inverted dropout in training', 'training-la inverted dropout'],
  ['#2e44b8', R`E_{\text{val}} < E^{*} ?\ \text{reset} : \text{wait}{+}{+}`, 'if loss < best: best, wait = loss, 0\nelse: wait += 1', 'early stopping with patience', 'patience-oda early stopping'],
  ['#6d4bc2', R`E_{CV} = \frac{1}{k}\sum_{i=1}^{k} E_i`, 'cv = np.mean(errors)', 'k-fold cross-validation error', 'k-fold cross-validation error'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py).replace(/\n/g, '<br>')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every cure for overfitting is one or two lines of Python', b: `
    <p>${L2s('Before we trace the code, match each formula of this topic with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, indha topic-oda ovvoru formula-vaiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn the rules into code:</b> weight decay changes only the gradient (<code>g + lam * w</code>); dropout changes only the forward pass in training (<code>h * mask / p</code>) and is switched <b>off</b> at test time; early stopping is a loop that keeps <code>best</code> and a <code>wait</code> counter; cross-validation is a loop over k folds that averages k errors. <code>np.var</code> divides by n (population variance), which is what the bias–variance formula uses.', '<b>Rules-a code-aa maatha:</b> weight decay gradient-a mattum maathum (<code>g + lam * w</code>); dropout training forward pass-a mattum maathum (<code>h * mask / p</code>), test nerathula <b>off</b>; early stopping <code>best</code>, <code>wait</code> counter vechukkura oru loop; cross-validation k folds mela oru loop, k errors-a average pannum. <code>np.var</code> n-aal divide pannum (population variance), bias–variance formula-ku adhu dhaan venum.')}</div>`,
  help: { say: 'Each cure touches one place: the loss (penalty), the update (decay), the forward pass (dropout), the training loop (early stopping) or the evaluation (cross-validation).',
    formula: [[R`w \leftarrow w(1 - \eta\lambda) - \eta g`, L2s('weight decay written as shrink, then step', 'weight decay: surukku, appuram step')]],
    steps: [['Weight decay, w = 2, g = 0.5, η = 0.1, λ = 0.01.', R`w = 2 - 0.1(0.5 + 0.02) = 1.948`], ['The same as shrink-then-step.', R`2(0.999) - 0.05 = 1.948`], ['Inverted dropout of h = 3.0 with p = 0.8 (kept).', R`3.0 / 0.8 = 3.75`], ['Variance of the predictions 3.8, 4.0, 4.2, 3.9, 4.1.', R`\frac{0.04 + 0 + 0.04 + 0.01 + 0.01}{5} = 0.02`]],
    answer: 'The code is the formula: one line for decay, one for dropout, one loop for early stopping, one loop for cross-validation.',
    tg: { say: 'Ovvoru marundhum oru idatha mattum thodum: loss (penalty), update (decay), forward pass (dropout), training loop (early stopping), illa evaluation (cross-validation).',
      steps: ['Weight decay, w = 2, g = 0.5, η = 0.1, λ = 0.01.', 'Surukku-appuram-step maadhiriye adhe answer.', 'h = 3.0-ku p = 0.8-oda inverted dropout (keep aanadhu).', '3.8, 4.0, 4.2, 3.9, 4.1 predictions-oda variance.'],
      answer: 'Code = formula: decay-ku oru line, dropout-ku oru line, early stopping-ku oru loop, cross-validation-ku oru loop.' } },
  check: { q: 'With inverted dropout, what does the network do with the hidden activations at <b>test</b> time?', opts: ['Drop 20 % of them at random', 'Use all of them, unchanged', 'Multiply them by p = 0.8'], ans: 1,
    why: 'Inverted dropout already divided by p during training, so the expected value is the same. At test time nothing is dropped and nothing is scaled.', hint: 'The scaling was done in training.',
    tg: { q: 'Inverted dropout-la <b>test</b> nerathula hidden activations-a network enna pannum?', why: 'Inverted dropout training-laye p-aal divide pannidichu, so expected value same. Test nerathula edhuvum drop illa, scale-um illa.', hint: 'Scaling training-laye mudinjidichu.' } } };

/* ---------- tables used by the slides ---------- */
const DEG_TABLE = en => `<table class="t"><tr><th>${en ? 'Polynomial degree' : 'Polynomial degree'}</th><th>${en ? 'Weights' : 'Weights'}</th><th>${en ? 'Training MSE' : 'Training MSE'}</th><th>${en ? 'Validation MSE' : 'Validation MSE'}</th><th>${en ? 'Verdict' : 'Mudivu'}</th></tr>
  ${[1, 3, 4, 9].map(d => { const f = fitD(d), z = zoneDeg(d); return `<tr><td>${d}</td><td>${d + 1}</td><td>${n3(f.tr)}</td><td>${n3(f.va)}</td><td>${z === 'under' ? (en ? '❌ underfit: too simple' : '❌ underfit: romba simple') : z === 'over' ? (en ? '❌ overfit: memorises the noise' : '❌ overfit: noise-a mugappaadam') : (en ? '✅ good fit' : '✅ nalla fit')}</td></tr>`; }).join('')}</table>`;
const BV_TABLE = en => `<table class="t"><tr><th>${en ? 'Model' : 'Model'}</th><th>${en ? 'Predictions at x₀ from 5 training sets' : '5 training sets-la irundhu x₀-la predictions'}</th><th>${en ? 'Mean f̄' : 'Mean f̄'}</th><th>Bias² = (f̄ − 5)²</th><th>Variance</th><th>${en ? 'Expected error (+ σ² = 0.25)' : 'Expected error (+ σ² = 0.25)'}</th></tr>
  ${BV.map(m => { const r = bvOf(m.p, 5, 0.25); return `<tr><td><b>${m.name}</b></td><td>${m.p.join(', ')}</td><td>${nn(r.m)}</td><td>${nn(r.b2)}</td><td>${nn(r.v)}</td><td><b>${nn(r.tot)}</b></td></tr>`; }).join('')}</table>`;
const STOP_TABLE = en => { const r = earlyStop(VAL, 3); return `<table class="t"><tr><th>Epoch</th>${TRL.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><td>${en ? 'Training loss' : 'Training loss'}</td>${TRL.map(v => `<td>${v}</td>`).join('')}</tr><tr><td>${en ? 'Validation loss' : 'Validation loss'}</td>${VAL.map((v, i) => `<td${i + 1 === r.bestEpoch ? ' style="background:#dcfce7;font-weight:700"' : i + 1 === r.stop ? ' style="background:#fee2e2;font-weight:700"' : ''}>${v}</td>`).join('')}</tr><tr><td>${en ? 'wait (patience 3)' : 'wait (patience 3)'}</td>${VAL.map((_, i) => { const row = r.rows[i]; return `<td>${row ? (row.best ? '★' : row.wait) : '—'}</td>`; }).join('')}</tr></table>`; };
const TOOL_TABLE = en => `<table class="t"><tr><th>${en ? 'Cure' : 'Marundhu'}</th><th>${en ? 'What it changes' : 'Edha maathum'}</th><th>${en ? 'Knob' : 'Knob'}</th><th>${en ? 'Mainly reduces' : 'Mukkiyamaa kuraikkum'}</th></tr>
  <tr><td>Early stopping</td><td>${en ? 'when training stops' : 'training eppo nikkum'}</td><td>patience</td><td>variance</td></tr>
  <tr><td>Weight decay (L2)</td><td>${en ? 'the loss: + (λ/2)Σw²' : 'loss: + (λ/2)Σw²'}</td><td>λ</td><td>variance</td></tr>
  <tr><td>L1</td><td>${en ? 'the loss: + λΣ|w| (many weights become 0)' : 'loss: + λΣ|w| (pala weights 0 aagum)'}</td><td>λ</td><td>variance</td></tr>
  <tr><td>Dropout</td><td>${en ? 'the forward pass in training' : 'training forward pass'}</td><td>${en ? 'keep prob p' : 'keep prob p'}</td><td>variance</td></tr>
  <tr><td>Data augmentation</td><td>${en ? 'the training data (more, varied copies)' : 'training data (neraya, vera vera copies)'}</td><td>${en ? 'which changes' : 'endha maatram'}</td><td>variance</td></tr>
  <tr><td>Noise injection</td><td>${en ? 'inputs / weights get small random noise' : 'inputs / weights-ku chinna random noise'}</td><td>σ</td><td>variance</td></tr>
  <tr><td>Ensemble</td><td>${en ? 'average several networks' : 'pala networks-a average'}</td><td>${en ? 'number of models' : 'models ennikkai'}</td><td>variance</td></tr>
  <tr><td>${en ? 'Bigger network / train longer' : 'Periya network / innum train'}</td><td>${en ? 'capacity' : 'capacity'}</td><td>${en ? 'hidden units, epochs' : 'hidden units, epochs'}</td><td><b>bias</b></td></tr></table>`;

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use in this topic', b: `
    <p class="big">Backpropagation (Topics 45–47) makes the <b>training</b> error small. This topic is about the error that matters: the error on <b>new</b> data.</p>
    <div class="glossary">
      <div><b>Generalisation</b>Doing well on new examples drawn from the same kind of data, not only on the training examples.</div>
      <div><b>Training set</b>The examples the weights are learnt from.</div>
      <div><b>Validation set</b>Examples kept aside to choose settings (hidden units, λ, when to stop). Never used to change the weights.</div>
      <div><b>Test set</b>Examples used once, at the very end, to report the final score.</div>
      <div><b>Generalisation gap</b>Test (or validation) error minus training error.</div>
      <div><b>Underfitting</b>Too simple: high error even on the training set.</div>
      <div><b>Overfitting</b>Too flexible: tiny training error, big test error; the model has learnt the noise.</div>
      <div><b>Capacity</b>How many different functions a network can represent; grows with the number of weights.</div>
      <div><b>Bias</b>Error from wrong assumptions: the average model is far from the truth.</div>
      <div><b>Variance</b>Error from sensitivity: a different training set gives a very different model.</div>
      <div><b>Regularisation</b>Any change that lowers the test error, often at a small cost in training error.</div>
      <div><b>Early stopping</b>Stop training when the validation error stops improving.</div>
      <div><b>Weight decay (L2)</b>Add (λ/2)Σw² to the error, so every update shrinks the weights a little.</div>
      <div><b>Dropout</b>In training, switch off each hidden neuron at random with probability 1 − p.</div>
      <div><b>Data augmentation</b>Make extra training examples by flipping, rotating, cropping, adding noise.</div>
      <div><b>k-fold cross-validation</b>Split the data into k parts; each part is the validation set once; average the k errors.</div>
      <div><b>Ensemble</b>Several networks whose predictions are averaged or voted.</div>
    </div>
    <div class="remember"><b>Our goal:</b> say whether a model underfits or overfits from its numbers, split the error into bias² + variance + noise, apply each cure by hand (exam), and implement them in Python.</div>`,
    tb: `
    <p class="big">Backpropagation (Topics 45–47) <b>training</b> error-a chinnadhaakkum. Indha topic unmaiyaa mukkiyamaana error pathi: <b>pudhu</b> data-la error.</p>
    <div class="glossary">
      <div><b>Generalisation</b>Training examples mattum illa, adhe maadhiri pudhu examples-layum nallaa panradhu.</div>
      <div><b>Training set</b>Weights learn pannura examples.</div>
      <div><b>Validation set</b>Settings choose panna (hidden units, λ, eppo nikkanum) thani-aa vechirukura examples. Weights-a maatha use aagaadhu.</div>
      <div><b>Test set</b>Kadaisila final score solla orey thadava use pannura examples.</div>
      <div><b>Generalisation gap</b>Test (illa validation) error − training error.</div>
      <div><b>Underfitting</b>Romba simple: training set-layum error adhigam.</div>
      <div><b>Overfitting</b>Romba flexible: training error romba chinnadhu, test error periyadhu; model noise-a learn pannidichu.</div>
      <div><b>Capacity</b>Network evlo vagai functions-a represent panna mudiyum; weights ennikkai yera yera capacity yerum.</div>
      <div><b>Bias</b>Thappaana assumptions-aal varra error: average model unmai-la irundhu dhooram.</div>
      <div><b>Variance</b>Sensitivity-aal varra error: vera training set kudutha romba vera model varum.</div>
      <div><b>Regularisation</b>Test error-a kuraikkura endha maatramum, sila neram training error konjam yerum.</div>
      <div><b>Early stopping</b>Validation error improve aagaradhu nikkumbodhu training-a nirutthu.</div>
      <div><b>Weight decay (L2)</b>Error-oda (λ/2)Σw² serthaa ovvoru update-um weights-a konjam surukkum.</div>
      <div><b>Dropout</b>Training-la ovvoru hidden neuron-aiyum 1 − p probability-la random-aa off pannu.</div>
      <div><b>Data augmentation</b>Flip, rotate, crop, noise serthu extra training examples undaakku.</div>
      <div><b>k-fold cross-validation</b>Data-va k parts-aa pirichu; ovvoru part-um orey thadava validation set; k errors-a average.</div>
      <div><b>Ensemble</b>Pala networks; avanga predictions-a average illa vote pannuvom.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> numbers-a paathu model underfit-aa overfit-aa nu sollanum, error-a bias² + variance + noise-aa pirikkanum, ovvoru marundhaiyum kaila apply pannanum (exam), Python-la ezhudhanum.</div>`,
    help: { say: 'Data is split once, at the start: the training set teaches, the validation set chooses, the test set judges.',
      words: [['Split', L2s('dividing the data into parts that are never mixed', 'data-va kalakkaadha parts-aa pirikkuradhu')], ['Hyper-parameter', L2s('a setting chosen by us with the validation set (h, λ, p, patience)', 'validation set vechu naama choose pannura setting (h, λ, p, patience)')]],
      steps: [['1000 labelled examples, split 70 / 15 / 15.', R`700,\ 150,\ 150`], ['Train error 2 %, validation error 15 %.', R`\text{gap} = 15 - 2 = 13\ \text{points}`], ['Train error 25 %, validation 27 %.', R`\text{both high} \Rightarrow \text{underfitting}`], ['Train error 4 %, validation 6 %.', R`\text{small gap, low error} \Rightarrow \text{good}`]],
      answer: '700 / 150 / 150; gap 13 points is overfitting; 25 % / 27 % is underfitting; 4 % / 6 % generalises.',
      tg: { say: 'Data-va start-laye orey thadava pirippom: training set kathu kudukkum, validation set choose pannum, test set judge pannum.',
        steps: ['1000 label irukura examples, 70 / 15 / 15-aa pirippu.', 'Train error 2 %, validation error 15 %.', 'Train error 25 %, validation 27 %.', 'Train error 4 %, validation 6 %.'],
        answer: '700 / 150 / 150; 13 points gap overfitting; 25 % / 27 % underfitting; 4 % / 6 % generalise pannudhu.' } } },

  { k: 'New word', t: 'Generalisation and the three data sets', b: `
    ${wordBox('Generalisation', 'Doing well on examples the network has never seen, because it learnt the rule and not the examples.', `${T(R`E_{\text{test}} \approx E_{\text{train}}`)} and both small. Gap ${T(R`= E_{\text{test}} - E_{\text{train}}`)}.`, 'We cannot measure the error on all future data, so we estimate it on a test set that was never used for training or for choosing settings.', { plain: 'Network paakkadha examples-la nallaa panradhu, yen na adhu examples-a illa, rule-a learn pannirukku.', ml: 'Ellaa future data-layum error-a measure panna mudiyaadhu, so training-kkum settings choose panradhukkum use aagaadha test set-la estimate pannuvom.' })}
    <table class="t"><tr><th>Set</th><th>Used for</th><th>Changes the weights?</th><th>Typical share</th><th>Analogy</th></tr>
      <tr><td>Training</td><td>learning the weights by backprop</td><td>yes</td><td>60–80 %</td><td>practice papers</td></tr>
      <tr><td>Validation</td><td>choosing h, λ, p, the stopping epoch</td><td>no</td><td>10–20 %</td><td>model exam</td></tr>
      <tr><td>Test</td><td>the final, honest score (used once)</td><td>no</td><td>10–20 %</td><td>the real exam</td></tr></table>
    <p>Example: a network gets training accuracy <b>0.99</b> and test accuracy <b>0.80</b>: gap = 0.19 → overfitting. Another gets 0.86 and 0.84: gap 0.02 → it generalises.</p>
    <div class="remember"><b>Golden rule:</b> never choose anything using the test set. If you try 20 settings and keep the one with the best <b>test</b> score, that score is too optimistic: the test set has become a second validation set.</div>`,
    tb: `
    ${wordBox('Generalisation', 'Network paakkadha examples-la nallaa panradhu, yen na adhu examples-a illa, rule-a learn pannirukku.', `${T(R`E_{\text{test}} \approx E_{\text{train}}`)}, rendum chinnadhu. Gap ${T(R`= E_{\text{test}} - E_{\text{train}}`)}.`, 'Ellaa future data-layum error-a measure panna mudiyaadhu, so training-kkum settings choose panradhukkum use aagaadha test set-la estimate pannuvom.')}
    <table class="t"><tr><th>Set</th><th>Edhukku</th><th>Weights-a maathumaa?</th><th>Usual pangu</th><th>Udhaaranam</th></tr>
      <tr><td>Training</td><td>backprop-aal weights learn panna</td><td>aamaa</td><td>60–80 %</td><td>practice papers</td></tr>
      <tr><td>Validation</td><td>h, λ, p, nikkura epoch choose panna</td><td>illa</td><td>10–20 %</td><td>model exam</td></tr>
      <tr><td>Test</td><td>final, nermaiyaana score (orey thadava)</td><td>illa</td><td>10–20 %</td><td>real exam</td></tr></table>
    <p>Udhaaranam: oru network training accuracy <b>0.99</b>, test accuracy <b>0.80</b>: gap = 0.19 → overfitting. Innonnu 0.86, 0.84: gap 0.02 → generalise pannudhu.</p>
    <div class="remember"><b>Golden rule:</b> test set vechu edhaiyum choose pannaadheenga. 20 settings try panni best <b>test</b> score-a vechukitta, andha score romba optimistic: test set innoru validation set aagidichu.</div>`,
    help: { say: 'The gap tells us how much we should not trust the training score.',
      words: [['Accuracy', L2s('fraction of correct answers', 'sariyaana answers pangu')], ['MSE', L2s('mean squared error, the average of (prediction − target)²', 'mean squared error, (prediction − target)²-oda average')]],
      formula: [[R`\text{gap} = E_{\text{test}} - E_{\text{train}} = \text{acc}_{\text{train}} - \text{acc}_{\text{test}}`, L2s('the same gap in error or in accuracy', 'error-laiyum accuracy-laiyum adhe gap')]],
      steps: [['Accuracies 0.99 and 0.80.', R`0.99 - 0.80 = 0.19`], ['The same in error: 0.01 and 0.20.', R`0.20 - 0.01 = 0.19`], ['Second network.', R`0.86 - 0.84 = 0.02`], ['Split of 2000 examples, 80 / 10 / 10.', R`1600,\ 200,\ 200`]],
      answer: 'Gap 0.19 (overfits) vs 0.02 (generalises). 2000 examples → 1600 / 200 / 200.',
      tg: { say: 'Training score-a evlo nambakkoodaadhu nu gap sollum.',
        steps: ['Accuracies 0.99, 0.80.', 'Error-la adhe: 0.01, 0.20.', 'Rendaavadhu network.', '2000 examples, 80 / 10 / 10 pirippu.'],
        answer: 'Gap 0.19 (overfit) vs 0.02 (generalise). 2000 examples → 1600 / 200 / 200.' } },
    check: { q: 'Kumar tries 30 different numbers of hidden units and keeps the one with the best <b>test</b> accuracy, 91 %. What is wrong?', opts: ['Nothing, 91 % is the true score', 'The test set was used for choosing, so 91 % is too optimistic', 'He should have used the training accuracy instead'], ans: 1,
      why: 'Choosing with the test set turns it into a validation set. He needs a fresh test set (or must choose with a validation set / cross-validation) to report an honest score.', hint: 'What is the test set for?',
      tg: { q: 'Kumar 30 vera vera hidden units ennikkai try panni best <b>test</b> accuracy 91 % irukuradha vechukkuraan. Enna thappu?', why: 'Test set vechu choose panna adhu validation set aagidum. Nermaiyaana score solla pudhu test set venum (illa validation set / cross-validation vechu choose pannanum).', hint: 'Test set edhukku?' } } },

  { k: 'New word', t: 'Underfitting and overfitting: one data set, three models', b: `
    ${wordBox('Overfitting', 'The model is so flexible that it learns the random noise of the training examples as if it were the rule.', `${T(R`E_{\text{train}} \to 0`)} while ${T(R`E_{\text{val}}`)} grows. Its opposite, <b>underfitting</b>: ${T(R`E_{\text{train}}`)} itself is high.`, 'A network with many more weights than training examples can memorise every example. Ten points can be fitted exactly by a polynomial with ten coefficients.', { plain: 'Model romba flexible-aa irundhu training examples-oda random noise-a rule maadhiri learn pannidum.', ml: 'Training examples-a vida romba adhiga weights irukura network ovvoru example-aiyum mugappaadam pannidum. Pathu points-a pathu coefficients irukura polynomial sariyaa fit pannidum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="fit"></div>
    <p>${L2s('Our data: 10 training points from y = sin(2πx) plus small noise, and 9 validation points in between. We fit polynomials of degree 1, 3 and 9 (2, 4 and 10 weights). A polynomial is the simplest "network": its degree plays the role of the number of hidden units.', 'Namma data: y = sin(2πx) + chinna noise-la irundhu 10 training points, naduvula 9 validation points. Degree 1, 3, 9 polynomials fit pannrom (2, 4, 10 weights). Polynomial dhaan simple "network": adhoda degree hidden units ennikkai maadhiri.')}</p>
    ${L2s(DEG_TABLE(true), DEG_TABLE(false))}`,
    help: { say: 'Read the two errors together: training error tells you about bias (too simple?), the gap tells you about variance (too flexible?).',
      words: [['Degree', L2s('the highest power of x in the polynomial', 'polynomial-la x-oda adhiga power')], ['Validation MSE', L2s('average squared error on the validation points', 'validation points-la average squared error')]],
      formula: [[R`\text{MSE} = \frac{1}{n}\sum_{i=1}^{n} \big(f(x_i) - y_i\big)^2`, L2s('mean squared error', 'mean squared error')]],
      steps: [['Degree 1: a straight line cannot bend like a sine wave.', R`E_{\text{train}} = 0.245,\ E_{\text{val}} = 0.194`], ['Degree 3: follows the wave.', R`E_{\text{train}} = 0.034,\ E_{\text{val}} = 0.019`], ['Degree 9: 10 weights for 10 points, passes through every point.', R`E_{\text{train}} = 0.000,\ E_{\text{val}} = 0.143`], ['Gap of degree 9.', R`0.143 - 0.000 = 0.143`]],
      answer: 'Degree 1 underfits, degree 3–4 fits well (lowest validation error 0.015 at degree 4), degree 9 overfits.',
      tg: { say: 'Rendu errors-aiyum serthu padinga: training error bias pathi sollum (romba simple-aa?), gap variance pathi sollum (romba flexible-aa?).',
        steps: ['Degree 1: neraana kodu sine wave maadhiri valaiyaadhu.', 'Degree 3: wave-a follow pannudhu.', 'Degree 9: 10 points-ku 10 weights, ovvoru point vazhiyaavum pogudhu.', 'Degree 9-oda gap.'],
        answer: 'Degree 1 underfit, degree 3–4 nalla fit (degree 4-la lowest validation error 0.015), degree 9 overfit.' } },
    check: { q: 'A model has training MSE 0.000 and validation MSE 0.143. What is happening?', opts: ['Underfitting', 'Overfitting', 'It generalises perfectly'], ans: 1,
      why: 'Zero training error with a much larger validation error: the model passes through every noisy training point and swings wildly in between.', hint: 'Compare the two errors.',
      tg: { q: 'Oru model training MSE 0.000, validation MSE 0.143. Enna nadakkudhu?', why: 'Training error zero, validation error romba adhigam: model ovvoru noisy training point vazhiyaavum pogi naduvula pichikitu aadudhu.', hint: 'Rendu errors-aiyum compare pannunga.' } } },

  { k: 'Theory', t: 'The bias–variance trade-off, with numbers', b: `
    <p class="big">Imagine collecting <b>five different training sets</b> and training the same kind of model on each. At one input x₀ (true value y = 5, noise variance σ² = 0.25) the five trained models predict:</p>
    ${BV_TABLE(true)}
    <div class="fbox">${tex(R`\underbrace{E\big[(y - \hat f(x_0))^2\big]}_{\text{expected test error}} = \underbrace{\big(\bar f(x_0) - f(x_0)\big)^2}_{\text{Bias}^2} + \underbrace{E\big[(\hat f(x_0) - \bar f(x_0))^2\big]}_{\text{Variance}} + \underbrace{\sigma^2}_{\text{noise}}`)}</div>
    <ul class="pts">
      <li><b>Simple</b> model: always about 4: steady (variance 0.02) but wrong (bias² 1). <b>High bias → underfitting.</b></li>
      <li><b>Complex</b> model: right on average (bias² 0) but jumps from 3.2 to 6.5 with the training set (variance 1.44). <b>High variance → overfitting.</b></li>
      <li><b>Medium</b> model: bias² 0.01, variance 0.02: the lowest total, 0.28. Increasing capacity lowers bias and raises variance; the best model sits in the middle.</li>
      <li>σ² = 0.25 is the noise in the labels themselves: no model can remove it.</li>
    </ul>`,
    tb: `
    <p class="big"><b>Anju vera vera training sets</b> collect panni, ovvonnulayum adhe vagai model-a train pannrom nu nenachukkonga. Oru input x₀-la (unmaiyaana value y = 5, noise variance σ² = 0.25) anju trained models predict pannuradhu:</p>
    ${BV_TABLE(false)}
    <div class="fbox">${tex(R`\underbrace{E\big[(y - \hat f(x_0))^2\big]}_{\text{expected test error}} = \underbrace{\big(\bar f(x_0) - f(x_0)\big)^2}_{\text{Bias}^2} + \underbrace{E\big[(\hat f(x_0) - \bar f(x_0))^2\big]}_{\text{Variance}} + \underbrace{\sigma^2}_{\text{noise}}`)}</div>
    <ul class="pts">
      <li><b>Simple</b> model: eppovum kittatthatta 4: steady (variance 0.02) aana thappu (bias² 1). <b>High bias → underfitting.</b></li>
      <li><b>Complex</b> model: average-la sari (bias² 0) aana training set maarinaa 3.2-la irundhu 6.5-ku jump (variance 1.44). <b>High variance → overfitting.</b></li>
      <li><b>Medium</b> model: bias² 0.01, variance 0.02: kammiyaana total, 0.28. Capacity yetthinaa bias kuraiyum, variance yerum; best model naduvula irukkum.</li>
      <li>σ² = 0.25 labels-laye irukura noise: endha model-um adha neekka mudiyaadhu.</li>
    </ul>`,
    derive: { title: 'Why the error splits into three parts', steps: [
      ['Write the label as truth plus noise, with E[ε] = 0 and E[ε²] = σ².', R`y = f(x_0) + \varepsilon`],
      ['Add and subtract the average prediction f̄.', R`y - \hat f = \varepsilon + (f - \bar f) + (\bar f - \hat f)`],
      ['Square and take the expectation. The cross terms vanish because ε is independent of the training set and E[f̄ − f̂] = 0.', R`E[(y - \hat f)^2] = E[\varepsilon^2] + (f - \bar f)^2 + E[(\bar f - \hat f)^2]`],
      ['Name the three parts.', R`= \sigma^2 + \text{Bias}^2 + \text{Var}`],
      ['Check with the simple model.', R`0.25 + (4 - 5)^2 + 0.02 = 1.27`]],
      tg: { title: 'Error yen moonu parts-aa pirikiradhu', steps: ['Label-a unmai + noise-aa ezhudhunga, E[ε] = 0, E[ε²] = σ².', 'Average prediction f̄-a koottu, kazhi.', 'Square panni expectation edunga. ε training set-la irundhu independent, E[f̄ − f̂] = 0, so cross terms poyidum.', 'Moonu parts-kkum peru.', 'Simple model-la check.'] } },
    help: { say: 'Bias is how wrong the average model is; variance is how much the model changes when the training set changes.',
      words: [['f̄ (f-bar)', L2s('the average prediction over many training sets', 'pala training sets mela average prediction')], ['σ²', L2s('noise in the labels; it cannot be learnt', 'labels-la noise; learn panna mudiyaadhu')]],
      formula: [[R`\text{Bias}^2 = (\bar f - y)^2,\quad \text{Var} = \frac{1}{K}\sum_{k=1}^{K}(f_k - \bar f)^2`, L2s('with K training sets', 'K training sets-oda')]],
      steps: [['Complex model: mean of 6.5, 3.2, 5.9, 4.1, 5.3.', R`\bar f = 25/5 = 5.0,\ \text{Bias}^2 = 0`], ['Squared distances from 5.', R`2.25,\ 3.24,\ 0.81,\ 0.81,\ 0.09`], ['Variance.', R`7.2 / 5 = 1.44`], ['Expected error.', R`0 + 1.44 + 0.25 = 1.69`]],
      answer: 'Simple 1.27, medium 0.28, complex 1.69: the medium model wins.',
      tg: { say: 'Bias = average model evlo thappu; variance = training set maarinaa model evlo maarum.',
        steps: ['Complex model: 6.5, 3.2, 5.9, 4.1, 5.3-oda mean.', '5-la irundhu squared distances.', 'Variance.', 'Expected error.'],
        answer: 'Simple 1.27, medium 0.28, complex 1.69: medium model jeyikkudhu.' } },
    check: { q: 'A model’s five predictions are 6.5, 3.2, 5.9, 4.1, 5.3 for a true value 5. Which part of the error is the problem?', opts: ['Bias', 'Variance', 'Noise σ²'], ans: 1,
      why: 'The average is exactly 5, so bias² = 0. But the predictions scatter widely: variance 1.44. Cures: more data, regularisation, dropout, ensembles.', hint: 'Is the average right? Are they close to each other?',
      tg: { q: 'Unmaiyaana value 5-ku oru model-oda anju predictions 6.5, 3.2, 5.9, 4.1, 5.3. Error-la endha part problem?', why: 'Average sariyaa 5, so bias² = 0. Aana predictions romba sidharudhu: variance 1.44. Marundhu: neraya data, regularisation, dropout, ensembles.', hint: 'Average sariyaa? Avanga onnukkonnu pakkathula irukkaa?' } } },

  { k: 'Theory', t: 'Capacity and learning curves', b: `
    <p class="big"><b>Capacity</b> grows with the number of weights. A network with 4 inputs, h hidden units and 1 output has ${T(R`(4 + 1)h + (h + 1) = 6h + 1`)} weights (biases included).</p>
    <table class="t"><tr><th>Hidden units h</th><th>Weights 6h + 1</th><th>With 50 training examples</th></tr>
      <tr><td>2</td><td>13</td><td>may be too simple (high bias)</td></tr>
      <tr><td>10</td><td>61</td><td>about as many weights as examples: watch the gap</td></tr>
      <tr><td>100</td><td>601</td><td>12 weights per example: can memorise everything (high variance)</td></tr></table>
    <p><b>Learning curves</b> plot the training and validation error against the number of training examples N. They tell you whether more data will help.</p>
    <table class="t"><tr><th>N</th><th>50</th><th>100</th><th>200</th><th>400</th><th>800</th></tr>
      <tr><td>Big network: train / val</td><td>0.01 / 0.40</td><td>0.03 / 0.30</td><td>0.05 / 0.20</td><td>0.07 / 0.14</td><td>0.08 / 0.11</td></tr>
      <tr><td>Tiny network: train / val</td><td>0.24 / 0.32</td><td>0.25 / 0.29</td><td>0.26 / 0.28</td><td>0.26 / 0.28</td><td>0.27 / 0.28</td></tr></table>
    <ul class="pts"><li><b>Big network (high variance):</b> the gap shrinks from 0.39 to 0.03 as N grows. More data helps a lot.</li>
      <li><b>Tiny network (high bias):</b> both curves are flat at about 0.27–0.28. More data does <b>not</b> help; add capacity (more hidden units, more features).</li></ul>`,
    tb: `
    <p class="big"><b>Capacity</b> weights ennikkai-oda yerum. 4 inputs, h hidden units, 1 output irukura network-ku ${T(R`(4 + 1)h + (h + 1) = 6h + 1`)} weights (biases serthu).</p>
    <table class="t"><tr><th>Hidden units h</th><th>Weights 6h + 1</th><th>50 training examples-oda</th></tr>
      <tr><td>2</td><td>13</td><td>romba simple-aa irukkalaam (high bias)</td></tr>
      <tr><td>10</td><td>61</td><td>examples alavukku weights: gap-a gavaninga</td></tr>
      <tr><td>100</td><td>601</td><td>example-ku 12 weights: ellathaiyum mugappaadam pannum (high variance)</td></tr></table>
    <p><b>Learning curves</b> training, validation error-a training examples ennikkai N-ku ethira plot pannum. Neraya data help pannumaa nu sollum.</p>
    <table class="t"><tr><th>N</th><th>50</th><th>100</th><th>200</th><th>400</th><th>800</th></tr>
      <tr><td>Periya network: train / val</td><td>0.01 / 0.40</td><td>0.03 / 0.30</td><td>0.05 / 0.20</td><td>0.07 / 0.14</td><td>0.08 / 0.11</td></tr>
      <tr><td>Chinna network: train / val</td><td>0.24 / 0.32</td><td>0.25 / 0.29</td><td>0.26 / 0.28</td><td>0.26 / 0.28</td><td>0.27 / 0.28</td></tr></table>
    <ul class="pts"><li><b>Periya network (high variance):</b> N yera yera gap 0.39-la irundhu 0.03-ku kuraiyudhu. Neraya data romba help pannum.</li>
      <li><b>Chinna network (high bias):</b> rendu curves-um 0.27–0.28-la flat. Neraya data help <b>pannaadhu</b>; capacity koottunga (neraya hidden units, features).</li></ul>`,
    help: { say: 'Count the weights, compare with the number of examples, then look at how the gap changes as you add data.',
      words: [['Capacity', L2s('flexibility of the model; more weights → more capacity', 'model-oda flexibility; neraya weights → neraya capacity')], ['Learning curve', L2s('error vs number of training examples', 'training examples ennikkai-ku ethira error')]],
      formula: [[R`\#w = (n_{\text{in}} + 1)\,h + (h + 1)\,n_{\text{out}}`, L2s('weights of a one-hidden-layer network with biases', 'biases-oda oru hidden layer network-oda weights')]],
      steps: [['4 inputs, 10 hidden, 1 output.', R`5 \times 10 + 11 \times 1 = 61`], ['10 inputs, 32 hidden, 3 outputs.', R`11 \times 32 + 33 \times 3 = 352 + 99 = 451`], ['Big network gap at N = 50 and N = 800.', R`0.40 - 0.01 = 0.39,\quad 0.11 - 0.08 = 0.03`], ['Tiny network: validation error hardly moves.', R`0.32 \to 0.28`]],
      answer: 'Weights 61 and 451. The big network needs more data (gap 0.39 → 0.03); the tiny one needs more capacity.',
      tg: { say: 'Weights-a ennunga, examples ennikkai-oda compare pannunga, appuram data serkka serkka gap epdi maarudhu nu paarunga.',
        steps: ['4 inputs, 10 hidden, 1 output.', '10 inputs, 32 hidden, 3 outputs.', 'N = 50, N = 800-la periya network gap.', 'Chinna network: validation error kittatthatta nagaradhu illa.'],
        answer: 'Weights 61, 451. Periya network-ku neraya data venum (gap 0.39 → 0.03); chinna network-ku neraya capacity venum.' } },
    check: { q: 'Training error 0.26 and validation error 0.28 stay the same from N = 200 to N = 800. What should you do?', opts: ['Collect more data', 'Add capacity (more hidden units or features)', 'Add more dropout'], ans: 1,
      why: 'Both errors are high and close: high bias. More data and more regularisation cannot fix a model that is too simple.', hint: 'Small gap, but is the training error small?',
      tg: { q: 'N = 200-la irundhu N = 800 varaikkum training error 0.26, validation error 0.28 maaradha irukku. Enna pannanum?', why: 'Rendu errors-um adhigam, pakkathula: high bias. Romba simple-aana model-a neraya data-vo regularisation-o sari pannaadhu.', hint: 'Gap chinnadhu, aana training error chinnadhaa?' } } },

  { k: 'Cure 1', t: 'Early stopping: stop when the validation error turns up', b: `
    ${wordBox('Early stopping', 'Keep checking the model exam after every epoch. When the score stops improving for a few epochs, stop and go back to the best version.', `Keep ${T(R`E^{*} = \min E_{\text{val}}`)} and a counter. If ${T(R`E_{\text{val}}(t) < E^{*}`)}: save the weights, wait = 0; else wait + 1; stop when wait = patience.`, 'Long training slowly fits the noise: training loss keeps falling, validation loss starts to rise. Early stopping picks the epoch in between.', { plain: 'Ovvoru epoch-kkum appuram model exam check pannunga. Sila epochs score improve aagalaana nirutthi best version-ku thirumbunga.', ml: 'Neraya neram train panna adhu mella noise-a fit pannum: training loss kuraiyum, validation loss yera aarambikkum. Early stopping naduvula irukura epoch-a edukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="earlystop"></div>
    ${L2s(STOP_TABLE(true), STOP_TABLE(false))}
    <p>${L2s('With patience 3: the best validation loss 0.44 is at epoch 6; epochs 7, 8, 9 are worse (wait = 1, 2, 3), so training stops at epoch 9 and the weights of epoch 6 are restored. Patience 2 would stop at epoch 8, with the same best epoch.', 'Patience 3-oda: best validation loss 0.44 epoch 6-la; epochs 7, 8, 9 mosam (wait = 1, 2, 3), so training epoch 9-la nikkum, epoch 6 weights thirumba varum. Patience 2-na epoch 8-la nikkum, best epoch adhe.')}</p>`,
    help: { say: 'Only the validation loss decides. The training loss always falls and cannot tell you when to stop.',
      words: [['Patience', L2s('how many epochs without improvement we tolerate', 'improve aagaama evlo epochs porukkalaam')], ['Checkpoint', L2s('a saved copy of the best weights', 'best weights-oda save panna copy')]],
      formula: [[R`\text{stop at the first } t \text{ with } t - t^{*} = \text{patience},\ \ t^{*} = \arg\min_{s \le t} E_{\text{val}}(s)`, L2s('early stopping rule', 'early stopping rule')]],
      steps: [['Best so far.', R`E_{\text{val}}(6) = 0.44 = E^{*}`], ['Epochs 7, 8, 9 are not better.', R`0.45,\ 0.47,\ 0.50 > 0.44 \Rightarrow \text{wait} = 1, 2, 3`], ['wait = patience = 3.', R`\text{stop at } t = 9,\ \text{restore } t^{*} = 6`], ['Training loss at the restored epoch.', R`E_{\text{train}}(6) = 0.26`]],
      answer: 'Stop at epoch 9, keep the weights of epoch 6 (validation loss 0.44).',
      tg: { say: 'Validation loss mattum dhaan mudivu pannum. Training loss eppovum kuraiyum, eppo nikkanum nu sollaadhu.',
        steps: ['Ippo varaikkum best.', 'Epochs 7, 8, 9 better illa.', 'wait = patience = 3.', 'Thirumba edutha epoch-la training loss.'],
        answer: 'Epoch 9-la nikkum, epoch 6 weights vechukkum (validation loss 0.44).' } },
    check: { q: 'Same validation losses, patience 2. Where does training stop, and which weights are kept?', opts: ['Stops at 8, keeps epoch 6', 'Stops at 9, keeps epoch 6', 'Stops at 8, keeps epoch 8'], ans: 0,
      why: 'Epoch 7: wait 1, epoch 8: wait 2 = patience → stop at 8. The best weights are still from epoch 6.', hint: 'Count the epochs after the best one.',
      tg: { q: 'Adhe validation losses, patience 2. Training enga nikkum, endha weights vechukkum?', why: 'Epoch 7: wait 1, epoch 8: wait 2 = patience → 8-la nikkum. Best weights innum epoch 6-la irundhu.', hint: 'Best-ku appuram vara epochs-a ennunga.' } } },

  { k: 'Cure 2', t: 'Weight decay (L2) and L1: punish big weights', b: `
    <p class="big">Overfitted networks have <b>huge</b> weights: the degree-9 polynomial needs coefficients in the tens of thousands to bend through every point. Regularisation adds a penalty for big weights to the error:</p>
    <div class="fbox">${tex(R`\tilde E(w) = E(w) + \frac{\lambda}{2}\sum_i w_i^2 \quad\Rightarrow\quad \frac{\partial \tilde E}{\partial w} = g + \lambda w \quad\Rightarrow\quad w \leftarrow w - \eta\,(g + \lambda w) = (1 - \eta\lambda)\,w - \eta g`)}</div>
    <ul class="pts">
      <li><b>Worked step:</b> w = 2, g = 0.5, η = 0.1, λ = 0.01: w ← 2 − 0.1(0.5 + 0.02) = <b>1.948</b> (plain GD: 1.95). Every step first shrinks w by the factor 1 − ηλ = 0.999: that is why it is called <b>weight decay</b>.</li>
      <li><b>Penalty value:</b> weights (2, −1, 0.5), λ = 0.1: (λ/2)Σw² = 0.05 × 5.25 = <b>0.2625</b>, added to the error.</li>
      <li><b>No gradient (g = 0):</b> with η = 0.1, λ = 0.5 the weight is multiplied by 0.95 each step: 2 → 2 × 0.95¹⁰ = 1.1975 after 10 steps.</li>
      <li><b>L1:</b> ${T(R`\tilde E = E + \lambda\sum|w_i|`)}, update ${T(R`w \leftarrow w - \eta\,(g + \lambda\,\text{sign}(w))`)}. It subtracts a fixed amount, so small weights reach exactly 0: a <b>sparse</b> network (feature selection). Penalty for (2, −1, 0.5), λ = 0.1: 0.35.</li>
      <li><b>Choose λ with the validation set:</b> on our degree-9 fit, λ = 0 gives validation MSE 0.143, λ = 10⁻⁴ gives <b>0.012</b>, λ = 0.1 gives 0.145 (too much: underfits). Biases are usually not decayed.</li>
    </ul>`,
    tb: `
    <p class="big">Overfit aana networks-la <b>romba periya</b> weights irukkum: degree-9 polynomial ovvoru point vazhiyaavum valaiya pathaayirakkanakkula coefficients venum. Regularisation periya weights-ku error-oda oru penalty serkkum:</p>
    <div class="fbox">${tex(R`\tilde E(w) = E(w) + \frac{\lambda}{2}\sum_i w_i^2 \quad\Rightarrow\quad \frac{\partial \tilde E}{\partial w} = g + \lambda w \quad\Rightarrow\quad w \leftarrow w - \eta\,(g + \lambda w) = (1 - \eta\lambda)\,w - \eta g`)}</div>
    <ul class="pts">
      <li><b>Worked step:</b> w = 2, g = 0.5, η = 0.1, λ = 0.01: w ← 2 − 0.1(0.5 + 0.02) = <b>1.948</b> (plain GD: 1.95). Ovvoru step-um modhalla w-a 1 − ηλ = 0.999 factor-aal surukkum: adhanaal dhaan <b>weight decay</b>.</li>
      <li><b>Penalty value:</b> weights (2, −1, 0.5), λ = 0.1: (λ/2)Σw² = 0.05 × 5.25 = <b>0.2625</b>, error-oda serum.</li>
      <li><b>Gradient illa (g = 0):</b> η = 0.1, λ = 0.5-la ovvoru step-um weight 0.95-aal multiply: 10 steps-ku appuram 2 → 2 × 0.95¹⁰ = 1.1975.</li>
      <li><b>L1:</b> ${T(R`\tilde E = E + \lambda\sum|w_i|`)}, update ${T(R`w \leftarrow w - \eta\,(g + \lambda\,\text{sign}(w))`)}. Oru fixed alavu kazhikkum, so chinna weights sariyaa 0 aagum: <b>sparse</b> network (feature selection). (2, −1, 0.5), λ = 0.1-ku penalty: 0.35.</li>
      <li><b>λ-a validation set vechu choose pannunga:</b> namma degree-9 fit-la λ = 0 → validation MSE 0.143, λ = 10⁻⁴ → <b>0.012</b>, λ = 0.1 → 0.145 (romba adhigam: underfit). Biases-ku usually decay illa.</li>
    </ul>`,
    derive: { title: 'From the penalty to the update rule', steps: [
      ['Add the penalty to the error.', R`\tilde E = E + \frac{\lambda}{2}\sum_i w_i^2`],
      ['Differentiate one weight: d/dw of (λ/2)w² is λw.', R`\frac{\partial \tilde E}{\partial w_i} = \frac{\partial E}{\partial w_i} + \lambda w_i = g_i + \lambda w_i`],
      ['Gradient descent on the new error.', R`w_i \leftarrow w_i - \eta\,(g_i + \lambda w_i)`],
      ['Group the w terms: shrink, then the usual step.', R`w_i \leftarrow (1 - \eta\lambda)\,w_i - \eta g_i`],
      ['Numbers: η = 0.1, λ = 0.01, w = 2, g = 0.5.', R`0.999 \times 2 - 0.05 = 1.948`]],
      tg: { title: 'Penalty-la irundhu update rule', steps: ['Error-oda penalty serunga.', 'Oru weight-ku differentiate: (λ/2)w²-oda d/dw λw.', 'Pudhu error mela gradient descent.', 'w terms-a serunga: surukku, appuram vazhakkamaana step.', 'Numbers: η = 0.1, λ = 0.01, w = 2, g = 0.5.'] } },
    help: { say: 'The penalty adds λw to every gradient, so each update pulls the weight towards zero; λ sets how hard.',
      words: [['λ (lambda)', L2s('regularisation strength, chosen on the validation set', 'regularisation strength, validation set vechu choose')], ['Sparse', L2s('many weights exactly zero', 'pala weights sariyaa zero')]],
      formula: [[R`w \leftarrow (1 - \eta\lambda)\,w - \eta g`, L2s('L2 weight decay', 'L2 weight decay')], [R`w \leftarrow w - \eta\,(g + \lambda\,\text{sign}(w))`, L2s('L1', 'L1')]],
      steps: [['Gradient with decay.', R`g + \lambda w = 0.5 + 0.01 \times 2 = 0.52`], ['Update.', R`w = 2 - 0.1 \times 0.52 = 1.948`], ['L2 penalty for (2, −1, 0.5), λ = 0.1.', R`0.05 \times (4 + 1 + 0.25) = 0.2625`], ['L1 penalty for the same weights.', R`0.1 \times (2 + 1 + 0.5) = 0.35`]],
      answer: 'w = 1.948; L2 penalty 0.2625; L1 penalty 0.35.',
      tg: { say: 'Penalty ovvoru gradient-oda λw serkkum, so ovvoru update-um weight-a zero pakkam izhukkum; evlo balamaa nu λ mudivu pannum.',
        steps: ['Decay-oda gradient.', 'Update.', '(2, −1, 0.5), λ = 0.1-ku L2 penalty.', 'Adhe weights-ku L1 penalty.'],
        answer: 'w = 1.948; L2 penalty 0.2625; L1 penalty 0.35.' } },
    check: { q: 'Which update correctly applies L2 weight decay?', opts: ['w = w - lr * (g + lam * w)', 'w = w - lr * (g - lam * w)', 'w = w - lr * (g + lam * g)'], ans: 0,
      why: 'The penalty (λ/2)w² has derivative +λw, added to the gradient. With − the weights grow; λ·g is not the derivative of any weight penalty.', hint: 'Differentiate (λ/2)w².',
      tg: { q: 'Endha update L2 weight decay-a sariyaa apply pannudhu?', why: '(λ/2)w² penalty-oda derivative +λw, gradient-oda serum. − pottaa weights valarum; λ·g endha weight penalty-oda derivative-um illa.', hint: '(λ/2)w²-a differentiate pannunga.' } } },

  { k: 'Cure 3', t: 'Dropout: train many thinned networks at once', b: `
    ${wordBox('Dropout', 'In every training step, each hidden neuron is switched off at random. The network cannot rely on any one neuron, so every neuron must learn something useful on its own.', `Mask ${T(R`m_j \sim \text{Bernoulli}(p)`)}; inverted dropout: ${T(R`\tilde h_j = h_j m_j / p`)}, so ${T(R`E[\tilde h_j] = h_j`)}. At test time: use all neurons, no scaling.`, 'p is the keep probability (0.5 for hidden layers, 0.8 for inputs are classic values). Each step trains a different thinned network; the full network at test time behaves like an average of all of them (an ensemble).', { plain: 'Ovvoru training step-layum ovvoru hidden neuron-um random-aa off aagum. Network endha oru neuron-aiyum nambi irukka mudiyaadhu, so ovvoru neuron-um thaniyaa useful-aa edhaavadhu learn pannanum.', ml: 'p keep probability (hidden layers-ku 0.5, inputs-ku 0.8 classic values). Ovvoru step-um vera oru thinned network train aagum; test nerathula full network ellaathoda average maadhiri (ensemble) nadakkum.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="dropout"></div>
    <p>${L2s('Worked example: h = (2.0, 0.5, 1.5, 3.0, 1.0), p = 0.8, mask (1, 1, 0, 1, 1), next-layer weights (0.5, −1, 0.2, 0.4, 1). Training: h̃ = (2.5, 0.625, 0, 3.75, 1.25) and z = 1.25 − 0.625 + 0 + 1.5 + 1.25 = <b>3.375</b>. Test: all neurons, z = 1 − 0.5 + 0.3 + 1.2 + 1 = <b>3.0</b>. On average over many masks the training z equals the test z.', 'Worked example: h = (2.0, 0.5, 1.5, 3.0, 1.0), p = 0.8, mask (1, 1, 0, 1, 1), adutha layer weights (0.5, −1, 0.2, 0.4, 1). Training: h̃ = (2.5, 0.625, 0, 3.75, 1.25), z = 1.25 − 0.625 + 0 + 1.5 + 1.25 = <b>3.375</b>. Test: ellaa neurons, z = 1 − 0.5 + 0.3 + 1.2 + 1 = <b>3.0</b>. Pala masks mela average panna training z = test z.')}</p>`,
    help: { say: 'Dividing by p during training keeps the expected activation the same, so nothing has to change at test time.',
      words: [['Keep probability p', L2s('chance that a neuron stays on', 'oru neuron on-aa irukura chance')], ['Mask', L2s('a random 0/1 vector: 0 = dropped', 'random 0/1 vector: 0 = drop')]],
      formula: [[R`E[\tilde h] = p \cdot \frac{h}{p} + (1 - p)\cdot 0 = h`, L2s('why inverted dropout is unbiased', 'inverted dropout yen unbiased')]],
      steps: [['Scale the kept values by 1/p = 1.25.', R`2.0 \to 2.5,\ 0.5 \to 0.625,\ 3.0 \to 3.75,\ 1.0 \to 1.25`], ['Training pre-activation.', R`0.5(2.5) - 1(0.625) + 0.2(0) + 0.4(3.75) + 1(1.25) = 3.375`], ['Test pre-activation (no mask, no scaling).', R`0.5(2) - 0.5 + 0.2(1.5) + 0.4(3) + 1 = 3.0`], ['Old (non-inverted) dropout instead scales at test time.', R`h \times p:\ \ \text{sum } 8 \times 0.8 = 6.4`]],
      answer: 'Training z = 3.375 for this mask; test z = 3.0; the expected training z equals 3.0.',
      tg: { say: 'Training-la p-aal divide panradhaala expected activation maaradhu, so test nerathula edhuvum maatha vendaam.',
        steps: ['Keep aana values-a 1/p = 1.25-aal scale.', 'Training pre-activation.', 'Test pre-activation (mask illa, scaling illa).', 'Pazhaya (non-inverted) dropout test nerathula scale pannum.'],
        answer: 'Indha mask-ku training z = 3.375; test z = 3.0; expected training z = 3.0.' } },
    check: { q: 'Keep probability p = 0.5. A kept neuron has output 1.4. With inverted dropout, what does the next layer receive in training?', opts: ['0.7', '1.4', '2.8'], ans: 2,
      why: 'Inverted dropout divides kept outputs by p: 1.4 / 0.5 = 2.8. Half the neurons are off, so the survivors are doubled to keep the same expected total.', hint: 'Divide by p.',
      tg: { q: 'Keep probability p = 0.5. Keep aana neuron output 1.4. Inverted dropout-la training-la adutha layer-ku enna pogum?', why: 'Inverted dropout keep aana outputs-a p-aal divide pannum: 1.4 / 0.5 = 2.8. Paadhi neurons off, so meedhi irukuradhu double aagi expected total adhe-vaa irukkum.', hint: 'p-aal divide.' } } },

  { k: 'Cure 4', t: 'Data augmentation and noise injection: more, varied data', b: `
    <p class="big">The best cure for high variance is <b>more data</b>. When collecting more is costly, we create it.</p>
    <table class="t"><tr><th>Data</th><th>Safe changes (label stays the same)</th><th>Careful</th></tr>
      <tr><td>Photos (leaf disease, faces)</td><td>flip left–right, rotate ±10°, crop, brightness, small zoom</td><td>do not flip a "6" upside down: it becomes a "9"</td></tr>
      <tr><td>Speech</td><td>speed ±10 %, background noise, pitch</td><td>too much noise hides the word</td></tr>
      <tr><td>Text</td><td>synonyms, back-translation</td><td>"not good" ≠ "good"</td></tr></table>
    <p><b>Example:</b> 1000 leaf photos × 5 versions (original, flip, +10°, −10°, brighter) = <b>5000</b> training images, at almost no cost.</p>
    <p><b>Noise injection:</b> add small random noise ${T(R`\varepsilon \sim N(0, \sigma^2)`)} to the inputs (or weights) at every step: x = (1.0, 2.0) with ε = (0.05, −0.12) becomes (1.05, 1.88). The network cannot memorise exact values. For a linear unit y = w·x, noise on the inputs adds on average ${T(R`\sigma^2 \sum w_i^2`)} to the squared error: with w = (2, −1), σ = 0.1 that is 0.01 × 5 = <b>0.05</b>. So training with input noise is the same as L2 weight decay (Bishop, 1995).</p>`,
    tb: `
    <p class="big">High variance-ku best marundhu <b>neraya data</b>. Innum collect panna selavu adhigam-na, naame undaakkuvom.</p>
    <table class="t"><tr><th>Data</th><th>Safe maatrangal (label maaradhu)</th><th>Gavanam</th></tr>
      <tr><td>Photos (ilai noi, faces)</td><td>idam–valam flip, ±10° rotate, crop, brightness, chinna zoom</td><td>"6"-a thalaikeezha flip pannaadheenga: "9" aagidum</td></tr>
      <tr><td>Speech</td><td>speed ±10 %, background noise, pitch</td><td>romba noise word-a maraichidum</td></tr>
      <tr><td>Text</td><td>synonyms, back-translation</td><td>"not good" ≠ "good"</td></tr></table>
    <p><b>Udhaaranam:</b> 1000 ilai photos × 5 versions (original, flip, +10°, −10°, brighter) = <b>5000</b> training images, kittatthatta selavu illaama.</p>
    <p><b>Noise injection:</b> ovvoru step-layum inputs-ku (illa weights-ku) chinna random noise ${T(R`\varepsilon \sim N(0, \sigma^2)`)} serunga: x = (1.0, 2.0), ε = (0.05, −0.12) → (1.05, 1.88). Network exact values-a mugappaadam panna mudiyaadhu. Linear unit y = w·x-ku inputs-la noise average-aa squared error-oda ${T(R`\sigma^2 \sum w_i^2`)} serkkum: w = (2, −1), σ = 0.1-ku adhu 0.01 × 5 = <b>0.05</b>. So input noise-oda training = L2 weight decay (Bishop, 1995).</p>`,
    help: { say: 'Augmentation and noise teach the network which changes do not matter, which is exactly the rule we want it to learn.',
      words: [['Augmentation', L2s('label-preserving changes to training examples', 'label maaraadha training examples maatrangal')], ['Invariance', L2s('the answer should not change when the input changes in that way', 'input andha maadhiri maarinaalum answer maarakkoodaadhu')]],
      formula: [[R`E\big[(w\cdot(x + \varepsilon) - t)^2\big] = (w\cdot x - t)^2 + \sigma^2 \sum_i w_i^2`, L2s('input noise = L2 penalty for a linear unit', 'linear unit-ku input noise = L2 penalty')]],
      steps: [['Five versions of 1000 photos.', R`1000 \times 5 = 5000`], ['Noisy input.', R`(1.0 + 0.05,\ 2.0 - 0.12) = (1.05,\ 1.88)`], ['Σw² for w = (2, −1).', R`4 + 1 = 5`], ['Extra expected error with σ = 0.1.', R`0.01 \times 5 = 0.05`]],
      answer: '5000 images; noisy input (1.05, 1.88); the noise acts like an L2 penalty of 0.05.',
      tg: { say: 'Endha maatrangal mukkiyam illa nu augmentation-um noise-um network-ku kathu kudukkum; adhu dhaan naama learn panna vaikka ninaikura rule.',
        steps: ['1000 photos-ku anju versions.', 'Noise serndha input.', 'w = (2, −1)-ku Σw².', 'σ = 0.1-la extra expected error.'],
        answer: '5000 images; noisy input (1.05, 1.88); noise 0.05 L2 penalty maadhiri nadakkum.' } },
    check: { q: 'Which augmentation is <b>wrong</b> for a handwritten-digit recogniser?', opts: ['Rotate by ±10°', 'Shift by 2 pixels', 'Turn the image upside down'], ans: 2,
      why: 'Upside down, a 6 looks like a 9 (and some 9s like 6s): the change alters the true label, so it teaches the network a wrong rule.', hint: 'Does the label stay the same?',
      tg: { q: 'Kaiyezhuthu digit recogniser-ku endha augmentation <b>thappu</b>?', why: 'Thalaikeezha-va 6, 9 maadhiri theriyum: maatram unmaiyaana label-a maathudhu, so network-ku thappaana rule kathu kudukkum.', hint: 'Label adhe-vaa irukkaa?' } } },

  { k: 'Choosing', t: 'k-fold cross-validation: a fair way to choose settings', b: `
    <p class="big">With little data, one validation set is small and noisy. <b>k-fold cross-validation</b> uses every example for validation exactly once.</p>
    <ol class="pts"><li>Split the N examples into k equal folds (N = 500, k = 5: folds of 100).</li>
      <li>For i = 1 … k: train on the other k − 1 folds (400 examples), measure the error on fold i (100 examples).</li>
      <li>Report the mean (and spread) of the k errors. Repeat for each setting; pick the best mean; finally retrain on all the data.</li></ol>
    <table class="t"><tr><th>Fold</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>Mean ± std</th></tr>
      <tr><td>Accuracy, h = 8</td><td>0.82</td><td>0.78</td><td>0.85</td><td>0.80</td><td>0.75</td><td><b>0.80 ± 0.034</b></td></tr></table>
    <p>Comparing settings: h = 2 → 0.74, h = 8 → <b>0.80</b>, h = 64 → 0.77. Choose h = 8. k = N is <b>leave-one-out</b> (N trainings, most data per training, slowest). k = 5 or 10 is the usual choice. For time series, never shuffle: validate on later dates only.</p>`,
    tb: `
    <p class="big">Data kammi-na, oru validation set chinnadhu, noise adhigam. <b>k-fold cross-validation</b> ovvoru example-aiyum validation-ku sariyaa orey thadava use pannum.</p>
    <ol class="pts"><li>N examples-a k samamaana folds-aa piringa (N = 500, k = 5: 100-oda folds).</li>
      <li>i = 1 … k: matha k − 1 folds-la (400 examples) train panni, fold i-la (100 examples) error measure pannunga.</li>
      <li>k errors-oda mean (spread-um) sollunga. Ovvoru setting-kkum repeat; best mean-a edunga; kadaisila ellaa data-layum thirumba train.</li></ol>
    <table class="t"><tr><th>Fold</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>Mean ± std</th></tr>
      <tr><td>Accuracy, h = 8</td><td>0.82</td><td>0.78</td><td>0.85</td><td>0.80</td><td>0.75</td><td><b>0.80 ± 0.034</b></td></tr></table>
    <p>Settings compare: h = 2 → 0.74, h = 8 → <b>0.80</b>, h = 64 → 0.77. h = 8 edunga. k = N na <b>leave-one-out</b> (N trainings, training-ku adhiga data, romba slow). k = 5 illa 10 usual choice. Time series-la shuffle pannaadheenga: pinnaadi vara dates-la mattum validate.</p>`,
    help: { say: 'Cross-validation trades computing time for a more reliable estimate of the test error.',
      words: [['Fold', L2s('one of the k equal parts', 'k samamaana parts-la onnu')], ['Leave-one-out', L2s('k = N: each fold is one example', 'k = N: ovvoru fold-um oru example')]],
      formula: [[R`E_{CV} = \frac{1}{k}\sum_{i=1}^{k} E_i,\quad s = \sqrt{\frac{1}{k}\sum_i (E_i - E_{CV})^2}`, L2s('mean and spread of the fold scores', 'fold scores-oda mean, spread')]],
      steps: [['Fold sizes for N = 500, k = 5.', R`500 / 5 = 100\ \text{val},\ 400\ \text{train}`], ['Mean accuracy.', R`(0.82 + 0.78 + 0.85 + 0.80 + 0.75)/5 = 4.00/5 = 0.80`], ['Squared deviations.', R`0.0004 + 0.0004 + 0.0025 + 0 + 0.0025 = 0.0058`], ['Standard deviation.', R`\sqrt{0.0058 / 5} = \sqrt{0.00116} = 0.0341`]],
      answer: 'CV accuracy 0.80 ± 0.034; every example is validated once and trained on k − 1 = 4 times.',
      tg: { say: 'Cross-validation computing neratha kuduthu test error-oda nambagamaana estimate vaangum.',
        steps: ['N = 500, k = 5-ku fold sizes.', 'Mean accuracy.', 'Squared deviations.', 'Standard deviation.'],
        answer: 'CV accuracy 0.80 ± 0.034; ovvoru example-um orey thadava validate, k − 1 = 4 thadava train.' } },
    check: { q: 'In 5-fold cross-validation, how many times is each example used for <b>validation</b>?', opts: ['Once', 'Four times', 'Five times'], ans: 0,
      why: 'Each example sits in exactly one fold, and each fold is the validation fold exactly once. It is in the training part the other 4 times.', hint: 'How many folds is one example in?',
      tg: { q: '5-fold cross-validation-la ovvoru example-um evlo thadava <b>validation</b>-ku use aagum?', why: 'Ovvoru example-um sariyaa oru fold-la irukkum, ovvoru fold-um sariyaa orey thadava validation fold. Matha 4 thadava training part-la irukkum.', hint: 'Oru example evlo folds-la irukkum?' } } },

  { k: 'Cure 5', t: 'Ensembles of networks and the whole toolbox', b: `
    <p class="big">Train several networks (different random starts, different data shuffles or dropout masks) and <b>average</b> their outputs. Their mistakes are partly independent, so they cancel.</p>
    <p><b>Example:</b> five networks give P(disease) = 0.9, 0.6, 0.4, 0.8, 0.7 for one patient. Average = 3.4 / 5 = <b>0.68 → disease</b>; majority vote: 4 of 5 above 0.5. If the five models were fully independent, each with variance 1.44, the average would have variance 1.44 / 5 = <b>0.288</b>. Bias does not change: averaging fights variance only (Topic 28).</p>
    ${TOOL_TABLE(true)}
    <div class="remember"><b>Recipe:</b> (1) start with a network big enough to overfit (low bias); (2) add cures for variance one at a time: more data / augmentation, weight decay, dropout, early stopping; (3) choose every knob (h, λ, p, patience) with the validation set or k-fold CV; (4) report the test score once.</div>`,
    tb: `
    <p class="big">Pala networks-a train pannunga (vera vera random starts, data shuffles, dropout masks), avanga outputs-a <b>average</b> pannunga. Avanga thappugal konjam independent, so cancel aagum.</p>
    <p><b>Udhaaranam:</b> oru patient-ku anju networks P(disease) = 0.9, 0.6, 0.4, 0.8, 0.7 kudukkudhu. Average = 3.4 / 5 = <b>0.68 → disease</b>; majority vote: 5-la 4 0.5-ku mela. Anju models-um muzhusaa independent, ovvonnum variance 1.44-na, average-oda variance 1.44 / 5 = <b>0.288</b>. Bias maaradhu: averaging variance-a mattum dhaan kuraikkum (Topic 28).</p>
    ${TOOL_TABLE(false)}
    <div class="remember"><b>Recipe:</b> (1) overfit pannura alavu periya network-la start (low bias); (2) variance-ku marundhu onnu onna serunga: neraya data / augmentation, weight decay, dropout, early stopping; (3) ovvoru knob-aiyum (h, λ, p, patience) validation set illa k-fold CV vechu choose; (4) test score-a orey thadava sollunga.</div>`,
    help: { say: 'Averaging K independent models divides the variance by K and leaves the bias unchanged.',
      words: [['Ensemble', L2s('a group of models whose outputs are combined', 'outputs serkkura models group')], ['Majority vote', L2s('the class chosen by most models', 'perumbaalum models choose pannura class')]],
      formula: [[R`\text{Var}\Big(\frac{1}{K}\sum_{k=1}^{K} f_k\Big) = \frac{\text{Var}(f)}{K}\ \ (\text{independent models})`, L2s('variance of an average', 'average-oda variance')]],
      steps: [['Average probability.', R`(0.9 + 0.6 + 0.4 + 0.8 + 0.7)/5 = 0.68`], ['Votes above 0.5.', R`4 \text{ of } 5`], ['Variance of the average of 5.', R`1.44 / 5 = 0.288`], ['Bias² of the average.', R`\text{unchanged}`]],
      answer: 'P = 0.68 (disease, 4 of 5 votes); variance 1.44 → 0.288.',
      tg: { say: 'K independent models-a average panna variance K-aal vagupadum, bias maaradhu.',
        steps: ['Average probability.', '0.5-ku mela votes.', '5-oda average-oda variance.', 'Average-oda bias².'],
        answer: 'P = 0.68 (disease, 5-la 4 votes); variance 1.44 → 0.288.' } },
    check: { q: 'Averaging 10 networks mainly reduces which part of the error?', opts: ['Bias', 'Variance', 'The label noise σ²'], ans: 1,
      why: 'Each network’s random part of the error is partly cancelled by the others; their shared (bias) part and the label noise stay.', hint: 'What changes from one network to the next?',
      tg: { q: '10 networks-a average panna error-la endha part mukkiyamaa kuraiyum?', why: 'Ovvoru network-oda random error part-um mathavangalaala konjam cancel aagum; pothuvaana (bias) part-um label noise-um irukkum.', hint: 'Oru network-la irundhu adutha network-ku enna maarudhu?' } } },

  { k: 'Careful', t: 'Common mistakes with generalisation', b: `
    <table class="t"><tr><th>Mistake</th><th>What goes wrong</th><th>Do this instead</th></tr>
      <tr><td>Choosing settings with the test set</td><td>the reported score is too optimistic</td><td>use a validation set or k-fold CV; touch the test set once</td></tr>
      <tr><td>Normalising with the mean and std of <b>all</b> the data</td><td>information from the test set leaks into training</td><td>compute mean and std on the training set only, then apply to the others</td></tr>
      <tr><td>Keeping dropout on at test time</td><td>random, noisy predictions</td><td>switch dropout off (<code>model.eval()</code>); with inverted dropout no scaling is needed</td></tr>
      <tr><td>Early stopping on the <b>training</b> loss</td><td>it never turns up, so training never stops</td><td>watch the validation loss and restore the best checkpoint</td></tr>
      <tr><td>λ too large</td><td>all weights near 0: underfitting (λ = 0.1 on our data: validation 0.145)</td><td>search λ on a log scale: 10⁻⁶ … 10⁻¹</td></tr>
      <tr><td>Using sample variance (÷ (n − 1)) in the bias–variance split</td><td>numbers do not add up to the formula</td><td>the decomposition uses ÷ n (np.var)</td></tr>
      <tr><td>Shuffling time-series data before splitting</td><td>the model "sees the future"</td><td>train on earlier dates, validate on later dates</td></tr></table>
    <div class="remember"><b>Remember:</b> a smaller training error is not the goal. A smaller <b>test</b> error is.</div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna thappaa pogum</th><th>Idha pannunga</th></tr>
      <tr><td>Test set vechu settings choose panradhu</td><td>sollura score romba optimistic</td><td>validation set illa k-fold CV; test set-a orey thadava</td></tr>
      <tr><td><b>Ellaa</b> data-voda mean, std vechu normalise</td><td>test set information training-kulla leak aagum</td><td>mean, std-a training set-la mattum kandupidichu mathavangalukku apply</td></tr>
      <tr><td>Test nerathula dropout on-aa vechirukradhu</td><td>random, noisy predictions</td><td>dropout off (<code>model.eval()</code>); inverted dropout-la scaling vendaam</td></tr>
      <tr><td><b>Training</b> loss vechu early stopping</td><td>adhu yeraadhu, so training nikkaadhu</td><td>validation loss-a paathu best checkpoint-a thirumba edunga</td></tr>
      <tr><td>λ romba periyadhu</td><td>ellaa weights-um 0 pakkam: underfitting (namma data-la λ = 0.1: validation 0.145)</td><td>λ-a log scale-la thedunga: 10⁻⁶ … 10⁻¹</td></tr>
      <tr><td>Bias–variance split-la sample variance (÷ (n − 1))</td><td>numbers formula-oda serala</td><td>decomposition ÷ n use pannum (np.var)</td></tr>
      <tr><td>Time-series data-va pirikkura munnaadi shuffle</td><td>model "future-a paakkudhu"</td><td>munnaadi dates-la train, pinnaadi dates-la validate</td></tr></table>
    <div class="remember"><b>Nyaabagam:</b> chinna training error goal illa. Chinna <b>test</b> error dhaan goal.</div>`,
    help: { say: 'Most generalisation bugs are leaks: information from the data you will be judged on reaches the training process.',
      words: [['Leakage', L2s('test or validation information used during training', 'training-la test illa validation information use aagradhu')], ['Checkpoint', L2s('saved weights you can restore', 'thirumba edukka mudiyura save panna weights')]],
      formula: [[R`\mu = \frac{1}{N_{\text{train}}}\sum_{i \in \text{train}} x_i`, L2s('statistics from the training set only', 'training set-la irundhu mattum statistics')]],
      steps: [['Training ages 20, 30, 40: mean.', R`\mu = 30`], ['A test age 50 is scaled with the training mean, not with a new mean.', R`50 - 30 = 20`], ['Sample vs population variance of 3.8, 4.0, 4.2, 3.9, 4.1.', R`0.1/4 = 0.025 \ne 0.1/5 = 0.02`], ['λ too large on our data.', R`E_{\text{val}}(\lambda = 0.1) = 0.145`]],
      answer: 'Statistics come from the training set; the decomposition uses ÷ n; λ is searched on a log scale.',
      tg: { say: 'Perumbaalum generalisation bugs leaks dhaan: judge pannura data-la irundhu information training-ku pogudhu.',
        steps: ['Training vayasu 20, 30, 40: mean.', 'Test vayasu 50-a training mean vechu scale pannunga, pudhu mean illa.', '3.8, 4.0, 4.2, 3.9, 4.1-oda sample vs population variance.', 'Namma data-la λ romba periyadhu.'],
        answer: 'Statistics training set-la irundhu; decomposition ÷ n; λ-a log scale-la thedunga.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace the early-stopping function line by line', b: `
    <p>${L2s('The heart of early stopping is a loop with a best value and a wait counter. Watch it on four validation losses with patience 2: it returns (stop epoch, best epoch) = (4, 2).', 'Early stopping-oda idhayam best value, wait counter irukura oru loop. Naalu validation losses-la patience 2-oda paarunga: (stop epoch, best epoch) = (4, 2) return pannum.')}</p>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>Watch for:</b> <code>enumerate(val, start=1)</code> numbers the epochs from 1; <code>best</code> starts larger than any loss (99.0) so epoch 1 is always the first best; <code>wait</code> is reset to 0 on every improvement; the test is <code>wait == patience</code>.', '<b>Gavaninga:</b> <code>enumerate(val, start=1)</code> epochs-a 1-la irundhu ennum; <code>best</code> endha loss-a vidavum periyadhaa (99.0) start, so epoch 1 eppovum modhal best; ovvoru improvement-kkum <code>wait</code> 0 aagum; test <code>wait == patience</code>.')}</div>`,
    help: { say: 'Follow two variables: best (with its epoch) and wait. Every line either resets wait or adds 1 to it.',
      words: [['enumerate', L2s('gives (number, item) pairs; start=1 numbers from 1', '(number, item) pairs kudukkum; start=1 na 1-la irundhu')], ['return', L2s('leaves the function at once with the values', 'values-oda udane function-a vittu veliya varum')]],
      steps: [['Epochs 1, 2 improve.', R`0.6 \to 0.5:\ \text{best} = 0.5,\ t^{*} = 2`], ['Epoch 3: 0.52 is not better.', R`\text{wait} = 1`], ['Epoch 4: 0.55 is not better.', R`\text{wait} = 2 = \text{patience}`], ['Return.', R`(4,\ 2)`]],
      answer: 'The function prints (4, 2).',
      tg: { say: 'Rendu variables-a follow pannunga: best (adhoda epoch-oda), wait. Ovvoru line-um wait-a reset pannum illa 1 serkkum.',
        steps: ['Epochs 1, 2 improve.', 'Epoch 3: 0.52 better illa.', 'Epoch 4: 0.55 better illa.', 'Return.'],
        answer: 'Function (4, 2) print pannum.' } },
    check: { q: 'In <code>early_stop([0.6, 0.5, 0.52, 0.55], 3)</code> (patience 3), what is returned?', opts: ['(4, 2)', '(3, 2)', '(4, 4)'], ans: 0,
      why: 'After epoch 4 wait is only 2, so the loop ends without stopping and the last line returns (len(val), best_epoch) = (4, 2).', hint: 'Does wait ever reach 3?',
      tg: { q: '<code>early_stop([0.6, 0.5, 0.52, 0.55], 3)</code>-la (patience 3) enna return aagum?', why: 'Epoch 4-ku appuram wait 2 mattum, so loop nikkaama mudiyum, kadaisi line (len(val), best_epoch) = (4, 2) return pannum.', hint: 'wait 3-a eppovaavadhu thodumaa?' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZC = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
const zoneBands = (x0, x1, nPts, zoneAt) => { const out = []; let cur = null; for (let i = 0; i <= nPts; i++){ const x = x0 + (x1 - x0) * i / nPts, z = zoneAt(x); if (!cur || cur.z !== z){ if (cur) cur.x2 = x; cur = { z, x1: x, x2: x1 }; out.push(cur); } } return out.map(b => ({ x1: b.x1, x2: b.x2, color: ZC[b.z], label: ZI[b.z] })); };
const FITLEG = () => `<div class="zlegend"><span class="z-ok">✅ ${L2('good fit', 'nalla fit')}</span><span class="z-bad">❌ ${L2('underfit (training error high) or overfit (big gap)', 'underfit (training error adhigam) illa overfit (periya gap)')}</span></div>`;
const zOfFit = f => f.tr > 0.1 ? 'under' : f.va - f.tr > 0.02 ? 'over' : 'ok';
const ZMAP = { under: 'bad', over: 'bad', ok: 'ok' };
const ZTXT = { under: ['underfit: too simple, even the training points are missed', 'underfit: romba simple, training points-aiye miss pannudhu'], over: ['overfit: it bends through the noise, the gap is big', 'overfit: noise vazhiya valaiyudhu, gap periyadhu'], ok: ['good fit: low error and a small gap', 'nalla fit: error kammi, gap chinnadhu'] };
const fitPlot = (pl, c, col) => pl.draw({ fns: [{ f: truth, color: '#98a2b3', width: 1.6, dash: true, label: 'true sin(2πx)' }, { f: x => polyval(c, x), color: col, width: 2.6, label: 'fitted' }],
  points: XT.map((x, i) => ({ x, y: YT[i], r: 5, color: '#2e44b8' })).concat(XV.map((x, i) => ({ x, y: YV[i], r: 4, color: '#d97706' }))) });
const PTLEG = () => `<p class="stepinfo">${L2('Blue dots: 10 training points. Orange dots: 9 validation points. Dashed grey: the true curve.', 'Blue dots: 10 training points. Orange dots: 9 validation points. Dashed grey: unmaiyaana curve.')}</p>`;
const wnorm = c => Math.sqrt(c.reduce((a, v) => a + v * v, 0));

const MATHLAB = [
  { t: 'Capacity explorer: polynomial degree', tag: 'Under / over',
    intro: { word: 'Model capacity (degree d)', plain: 'A degree-d polynomial has d + 1 weights. More weights let the curve bend more. Too few: it cannot follow the data. Too many: it follows the noise.',
      maths: `${T(R`f(x) = w_d x^d + \dots + w_1 x + w_0`)}, fitted by least squares on the 10 training points; ${T(R`E = \frac{1}{n}\sum (f(x_i) - y_i)^2`)} on each set.`,
      ml: 'The degree plays the role of the number of hidden units. The same U-shaped validation curve appears for networks.',
      eg: 'Degree 1: train 0.245, val 0.194 (underfit). Degree 4: 0.030, 0.015 (best). Degree 9: 0.000, 0.143 (overfit).',
      tg: { plain: 'Degree-d polynomial-ku d + 1 weights. Neraya weights curve-a innum valaiya vaikkum. Kammi-na data-va follow panna mudiyaadhu. Adhigam-na noise-a follow pannum.',
        maths: `${T(R`f(x) = w_d x^d + \dots + w_1 x + w_0`)}, 10 training points-la least squares fit; ovvoru set-layum ${T(R`E = \frac{1}{n}\sum (f(x_i) - y_i)^2`)}.`,
        ml: 'Degree hidden units ennikkai maadhiri. Networks-kkum adhe U-shape validation curve varum.',
        eg: 'Degree 1: train 0.245, val 0.194 (underfit). Degree 4: 0.030, 0.015 (best). Degree 9: 0.000, 0.143 (overfit).' } },
    say: 'Move the <b>degree</b> from 0 to 9. Top: the fitted curve through the training points. Below: training and validation error for every degree, with the zones. Find the degree with the lowest validation error.',
    say_tg: '<b>Degree</b>-a 0-la irundhu 9 varaikkum nagatthunga. Mela: training points vazhiya fit aana curve. Keezha: ovvoru degree-kkum training, validation error, zones-oda. Kammiyaana validation error irukura degree-a kandupidinga.',
    widget(el){
      let d = 3;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${PTLEG()}</div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Error against degree (zones from the same fits)', 'Degree-ku ethira error (adhe fits-la irundhu zones)')}</div><div class="scan"></div>${FITLEG()}<div class="outlab">${L2('Every degree (impact table)', 'Ellaa degrees (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [-2, 2], xlabel: 'x', ylabel: 'y', h: 320 });
      const ps = MK.plot(el.querySelector('.scan'), { x: [0, 9], y: [0, 0.6], xlabel: 'degree', ylabel: 'MSE', h: 250 });
      const DS = [...Array(10).keys()];
      const go = () => {
        const f = fitD(d), z = zOfFit(f);
        fitPlot(pl, f.c, ZC[ZMAP[z]]);
        ps.draw({ bands: DS.map(k => ({ x1: Math.max(0, k - 0.5), x2: Math.min(9, k + 0.5), color: ZC[ZMAP[zOfFit(fitD(k))]], op: 0.1 })),
          segs: DS.slice(1).flatMap(k => [{ x1: k - 1, y1: fitD(k - 1).tr, x2: k, y2: fitD(k).tr, color: '#2e44b8', width: 2.4 }, { x1: k - 1, y1: fitD(k - 1).va, x2: k, y2: fitD(k).va, color: '#d97706', width: 2.4 }]),
          points: [{ x: d, y: f.tr, r: 6, color: '#2e44b8', label: 'train ' + n3(f.tr) }, { x: d, y: f.va, r: 6, color: '#d97706', label: 'val ' + n3(f.va) }], vlines: [{ x: d, label: 'd = ' + d }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${ZMAP[z]}">${ZI[ZMAP[z]]} ${L2(`Degree ${d} (${d + 1} weights): ${ZTXT[z][0]}. Gap = ${n3(f.va)} − ${n3(f.tr)} = ${n3(f.va - f.tr)}.`, `Degree ${d} (${d + 1} weights): ${ZTXT[z][1]}. Gap = ${n3(f.va)} − ${n3(f.tr)} = ${n3(f.va - f.tr)}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">E<sub>val</sub> = ${n3(f.va)}</div>${tex(`E_{\\text{train}} = ${n3(f.tr)},\\quad E_{\\text{val}} = ${n3(f.va)}`)}${tex(`\\text{gap} = ${n3(f.va - f.tr)}`)}${tex(`\\text{weights} = d + 1 = ${d + 1},\\ \\ \\|w\\| = ${nn(wnorm(f.c))}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('degree', 'degree')}</th><th>${L2('weights', 'weights')}</th><th>${L2('train MSE', 'train MSE')}</th><th>${L2('val MSE', 'val MSE')}</th><th>gap</th><th>${L2('verdict', 'mudivu')}</th></tr>${DS.map(k => { const q = fitD(k), zz = zOfFit(q); return `<tr class="${k === d ? 'cur' : ''}"><td>${k}</td><td>${k + 1}</td><td>${n3(q.tr)}</td><td>${n3(q.va)}</td><td>${n3(q.va - q.tr)}</td><td>${ZI[ZMAP[zz]]} ${L2(zz, zz)}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('degree d', 'degree d'), min: 0, max: 9, step: 1, value: d, fmt: v => String(v), onInput: v => { d = v; go(); } });
      go();
    } },

  { t: 'Weight decay λ: taming the degree-9 fit', tag: 'L2',
    intro: { word: 'Regularisation strength λ', plain: 'Keep the flexible degree-9 polynomial, but punish big weights. A small λ lets it overfit, a huge λ flattens it to almost zero. In between, it generalises.',
      maths: `Minimise ${T(R`\sum_i (f(x_i) - y_i)^2 + \lambda \sum_j w_j^2`)} (ridge regression, the same penalty as weight decay).`,
      ml: 'In a network the same penalty is added to every weight and λ is chosen on the validation set, usually on a log scale.',
      eg: 'λ = 0: val 0.143, weights up to 1,18,896. λ = 10⁻⁴: val 0.012 (best region). λ = 0.1: val 0.145 (underfit).',
      tg: { plain: 'Flexible degree-9 polynomial-aiye vechukkonga, aana periya weights-ku thandanai. Chinna λ overfit-a vidum, romba periya λ adha kittatthatta zero-ku flat pannum. Naduvula generalise aagum.',
        maths: `${T(R`\sum_i (f(x_i) - y_i)^2 + \lambda \sum_j w_j^2`)} minimise (ridge regression, weight decay-oda adhe penalty).`,
        ml: 'Network-la ovvoru weight-kkum adhe penalty serum, λ-a validation set vechu, usually log scale-la choose pannuvom.',
        eg: 'λ = 0: val 0.143, weights 1,18,896 varaikkum. λ = 10⁻⁴: val 0.012 (best region). λ = 0.1: val 0.145 (underfit).' } },
    say: 'Move <b>log₁₀ λ</b>. Top: the degree-9 fit with that penalty. Below: training and validation error for every λ. Watch the size of the weights ‖w‖ fall as λ grows.',
    say_tg: '<b>log₁₀ λ</b>-a nagatthunga. Mela: andha penalty-oda degree-9 fit. Keezha: ovvoru λ-kkum training, validation error. λ yera yera weights size ‖w‖ kuraiyuradha paarunga.',
    widget(el){
      let le = -4;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${PTLEG()}</div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Error against log₁₀ λ (zones from the same fits)', 'log₁₀ λ-ku ethira error (adhe fits-la irundhu zones)')}</div><div class="scan"></div>${FITLEG()}<div class="outlab">${L2('Effect of λ (impact table)', 'λ-oda effect (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [-2, 2], xlabel: 'x', ylabel: 'y', h: 320 });
      const ps = MK.plot(el.querySelector('.scan'), { x: [-10, 0], y: [0, 0.3], xlabel: 'log10 λ', ylabel: 'MSE', h: 250 });
      const F = e => fitD(9, Math.pow(10, e));
      const go = () => {
        const f = F(le), z = zOfFit(f);
        fitPlot(pl, f.c, ZC[ZMAP[z]]);
        ps.draw({ bands: zoneBands(-10, 0, 40, x => ZMAP[zOfFit(F(x))]), fns: [{ f: x => F(x).tr, color: '#2e44b8', width: 2.2, label: 'train' }, { f: x => F(x).va, color: '#d97706', width: 2.2, label: 'validation' }], vlines: [{ x: le, label: 'λ = ' + nn(Math.pow(10, le)) }], points: [{ x: le, y: f.va, r: 6, color: '#d97706', label: n3(f.va) }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${ZMAP[z]}">${ZI[ZMAP[z]]} ${L2(`λ = ${nn(Math.pow(10, le))}: ${ZTXT[z][0]}. Validation MSE ${n3(f.va)} (λ = 0 gives ${n3(fitD(9).va)}).`, `λ = ${nn(Math.pow(10, le))}: ${ZTXT[z][1]}. Validation MSE ${n3(f.va)} (λ = 0-la ${n3(fitD(9).va)}).`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">‖w‖ = ${nn(wnorm(f.c))}</div>${tex(`\\lambda = 10^{${nn(le)}} = ${nn(Math.pow(10, le))}`)}${tex(`E_{\\text{train}} = ${n3(f.tr)},\\ E_{\\text{val}} = ${n3(f.va)}`)}${tex(`\\text{penalty } \\lambda\\textstyle\\sum w^2 = ${nn(Math.pow(10, le) * wnorm(f.c) ** 2)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>λ</th><th>‖w‖</th><th>${L2('train MSE', 'train MSE')}</th><th>${L2('val MSE', 'val MSE')}</th><th>${L2('verdict', 'mudivu')}</th></tr>${[-10, -8, -6, -4, -2, -1, 0].map(e => { const q = F(e), zz = zOfFit(q); return `<tr class="${Math.abs(e - le) < 0.26 ? 'cur' : ''}"><td>10<sup>${e}</sup></td><td>${nn(wnorm(q.c))}</td><td>${n3(q.tr)}</td><td>${n3(q.va)}</td><td>${ZI[ZMAP[zz]]} ${zz}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'log₁₀ λ', min: -10, max: 0, step: 0.25, value: le, fmt: v => `${v.toFixed(2)} (λ = ${nn(Math.pow(10, v))})`, onInput: v => { le = v; go(); } });
      go();
    } },

  { t: 'Early stopping: choose the patience', tag: 'Patience',
    intro: { word: 'Patience', plain: 'How many epochs in a row the validation loss may fail to improve before we stop. Too small: a short bump stops training too early. Too large: we waste epochs (but we still restore the best weights).',
      maths: `Stop at the first epoch t with ${T(R`t - t^{*} = P`)}, where ${T(R`t^{*}`)} is the epoch of the lowest validation loss so far. Keep the weights of ${T(R`t^{*}`)}.`,
      ml: 'Real validation curves are noisy. A patience of 5–10 epochs is common.',
      eg: 'Smooth curve, patience 3: stop at 9, keep 6. Noisy curve, patience 1: stop at 5 and keep epoch 4 (0.49), missing the true best 0.43 at epoch 9.',
      tg: { plain: 'Validation loss thodarndhu evlo epochs improve aagaama irukkalaam nu, nirutthuradhukku munnaadi. Romba chinnadhu: oru chinna bump training-a seekiram nirutthum. Romba periyadhu: epochs waste (aana best weights-a thirumba edupom).',
        maths: `${T(R`t - t^{*} = P`)} aagura modhal epoch t-la nikkum; ${T(R`t^{*}`)} = ippo varaikkum kammiyaana validation loss epoch. ${T(R`t^{*}`)} weights-a vechukkonga.`,
        ml: 'Real validation curves noisy. 5–10 epochs patience common.',
        eg: 'Smooth curve, patience 3: 9-la nikkum, 6 vechukkum. Noisy curve, patience 1: 5-la nikkum, epoch 4 (0.49) vechukkum, epoch 9-la unmaiyaana best 0.43-a miss pannum.' } },
    say: 'Pick the <b>smooth</b> or the <b>noisy</b> validation curve and move the <b>patience</b>. The plot shows where training stops (red line) and which epoch is kept (green dot).',
    say_tg: '<b>Smooth</b> illa <b>noisy</b> validation curve choose panni <b>patience</b>-a nagatthunga. Training enga nikkudhu (red line), endha epoch vechukkudhu (green dot) nu plot kaattum.',
    widget(el){
      const CUR = { smooth: VAL, noisy: [0.95, 0.71, 0.56, 0.49, 0.50, 0.47, 0.44, 0.45, 0.43, 0.46, 0.50, 0.55] };
      let which = 'smooth', P = 3;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('finds the true best epoch quickly', 'unmaiyaana best epoch-a seekiram kandupidikkum')}</span><span class="z-mid">⚠ ${L2('finds it, but wastes epochs', 'kandupidikkum, aana epochs waste')}</span><span class="z-bad">❌ ${L2('stops too early, misses the best', 'romba seekiram nikkum, best-a miss')}</span></div></div><div><label class="stepinfo">${L2('Validation curve', 'Validation curve')} <select class="csel"><option value="smooth">smooth</option><option value="noisy">noisy</option></select></label><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every patience on this curve (impact table)', 'Indha curve-la ellaa patience-um (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 12], y: [0, 1], xlabel: 'epoch', ylabel: 'loss', h: 300 });
      const judge = (v, p) => { const r = earlyStop(v, p), gmin = Math.min(...v), gEp = v.indexOf(gmin) + 1, used = r.stop || v.length; const z = r.best > gmin + 1e-12 ? 'bad' : used - gEp > 3 ? 'mid' : 'ok'; return { r, gmin, gEp, used, z }; };
      const go = () => {
        const v = CUR[which], J = judge(v, P), r = J.r;
        pl.draw({ fns: [], segs: v.slice(1).flatMap((y, i) => [{ x1: i + 1, y1: TRL[i], x2: i + 2, y2: TRL[i + 1], color: '#2e44b8', width: 2.2 }, { x1: i + 1, y1: v[i], x2: i + 2, y2: y, color: '#d97706', width: 2.4 }]),
          points: v.map((y, i) => ({ x: i + 1, y, r: 4, color: i + 1 > J.used ? '#cbd5e1' : '#d97706' })).concat([{ x: r.bestEpoch, y: r.best, r: 8, color: '#0f766e', label: `kept: epoch ${r.bestEpoch}` }]), vlines: r.stop ? [{ x: r.stop, color: '#c9403a', label: 'stop ' + r.stop }] : [], texts: [{ x: 1.2, y: 0.06, t: 'blue: training loss, orange: validation loss' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${J.z}">${ZI[J.z]} ${L2(`Patience ${P}: ${r.stop ? `stops at epoch ${r.stop}` : 'never stops (all 12 epochs)'}, keeps epoch ${r.bestEpoch} (val ${r.best}). The true best is epoch ${J.gEp} (${J.gmin}).`, `Patience ${P}: ${r.stop ? `epoch ${r.stop}-la nikkum` : 'nikkaadhu (12 epochs-um)'}, epoch ${r.bestEpoch} (val ${r.best}) vechukkum. Unmaiyaana best epoch ${J.gEp} (${J.gmin}).`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('stop', 'stop')} = ${r.stop || '—'}</div>${r.rows.map(q => tex(`t = ${q.e}:\\ ${q.l}\\ ${q.best ? '\\Rightarrow \\text{new best, wait} = 0' : `\\Rightarrow \\text{wait} = ${q.wait}`}`)).join('')}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>patience</th><th>${L2('stops at', 'nikkura epoch')}</th><th>${L2('kept epoch', 'vechukkura epoch')}</th><th>${L2('kept val loss', 'val loss')}</th><th>${L2('verdict', 'mudivu')}</th></tr>${[1, 2, 3, 4, 5, 6, 7].map(p => { const q = judge(v, p); return `<tr class="${p === P ? 'cur' : ''}"><td>${p}</td><td>${q.r.stop || '—'}</td><td>${q.r.bestEpoch}</td><td>${q.r.best}</td><td>${ZI[q.z]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelector('.csel').onchange = e => { which = e.target.value; go(); };
      MK.slider(el.querySelector('.sl'), { label: 'patience P', min: 1, max: 7, step: 1, value: P, fmt: v => String(v), onInput: v => { P = v; go(); } });
      go();
    } },

  { t: 'Dropout calculator', tag: 'Dropout',
    intro: { word: 'Keep probability p and the mask', plain: 'Tick which of the five hidden neurons survive this training step and choose p. The survivors are divided by p so that, on average, the next layer receives the same total as at test time.',
      maths: `${T(R`\tilde h_j = h_j m_j / p`)}, ${T(R`z_{\text{train}} = \sum_j w_j \tilde h_j`)}, ${T(R`z_{\text{test}} = \sum_j w_j h_j`)}, and ${T(R`E[z_{\text{train}}] = z_{\text{test}}`)}.`,
      ml: 'The average over all 2⁵ = 32 masks (weighted by their probability) equals the test value exactly; the tool checks this for you.',
      eg: 'p = 0.8, mask 1 1 0 1 1: h̃ = (2.5, 0.625, 0, 3.75, 1.25), z_train = 3.375, z_test = 3.0.',
      tg: { plain: 'Indha training step-la anju hidden neurons-la edhu thappikkudhu nu tick panni p choose pannunga. Thappichadhu p-aal divide aagum, so average-aa adutha layer test nerathula vara adhe total-a vaangum.',
        maths: `${T(R`\tilde h_j = h_j m_j / p`)}, ${T(R`z_{\text{train}} = \sum_j w_j \tilde h_j`)}, ${T(R`z_{\text{test}} = \sum_j w_j h_j`)}, ${T(R`E[z_{\text{train}}] = z_{\text{test}}`)}.`,
        ml: 'Ellaa 2⁵ = 32 masks mela average (avanga probability-aal weight) sariyaa test value-ku samam; tool adha check pannum.',
        eg: 'p = 0.8, mask 1 1 0 1 1: h̃ = (2.5, 0.625, 0, 3.75, 1.25), z_train = 3.375, z_test = 3.0.' } },
    say: 'Move <b>p</b> and tick or untick the neurons. Right: every number of the exam working. Bottom: how z changes for every number of dropped neurons.',
    say_tg: '<b>p</b>-a nagatthi neurons-a tick / untick pannunga. Right: exam working-oda ovvoru number-um. Keezha: drop aana neurons ennikkai-ku z epdi maarudhu.',
    widget(el){
      let p = DP; const m = DM.slice();
      el.innerHTML = `<div class="mlgrid"><div><div class="pickrow masks" style="gap:8px;flex-wrap:wrap"></div><div class="sl"></div><div class="zlegend"><span class="z-ok">✅ ${L2('p 0.5–0.9: usual', 'p 0.5–0.9: usual')}</span><span class="z-mid">⚠ ${L2('p = 1: no dropout', 'p = 1: dropout illa')}</span><span class="z-bad">❌ ${L2('p < 0.3: too much noise', 'p < 0.3: romba noise')}</span></div><div class="zv"></div></div><div><div class="mlwork"></div></div></div><div class="outlab">${L2('All 32 masks for this p (impact table, grouped by how many neurons are kept)', 'Indha p-ku ellaa 32 masks (impact table, keep aana neurons ennikkai vaariyaa)')}</div><div class="imp"></div>`;
      const go = () => {
        const ht = DH.map((h, j) => h * m[j] / p), zt = ht.reduce((a, h, j) => a + DW[j] * h, 0), zs = DH.reduce((a, h, j) => a + DW[j] * h, 0);
        let ez = 0; const byK = {};
        for (let s = 0; s < 32; s++){ const mk = [0, 1, 2, 3, 4].map(j => (s >> j) & 1), k = mk.reduce((a, b) => a + b, 0), pr = Math.pow(p, k) * Math.pow(1 - p, 5 - k), z = DH.reduce((a, h, j) => a + DW[j] * h * mk[j] / p, 0); ez += pr * z; (byK[k] = byK[k] || { pr: 0, n: 0, zs: [] }); byK[k].pr += pr; byK[k].n++; byK[k].zs.push(z); }
        el.querySelector('.masks').innerHTML = DH.map((h, j) => `<label style="border:2px solid ${m[j] ? '#0f766e' : '#c9403a'};border-radius:10px;padding:6px 10px;text-align:center;background:${m[j] ? '#f0fdf4' : '#fef2f2'}"><input type="checkbox" data-j="${j}" ${m[j] ? 'checked' : ''}> h${j + 1} = ${h}<br><b>${m[j] ? nn(ht[j]) : L2('off', 'off')}</b></label>`).join('');
        el.querySelectorAll('.masks input').forEach(c => c.onchange = () => { m[+c.dataset.j] = c.checked ? 1 : 0; go(); });
        const z = p < 0.3 ? 'bad' : p >= 0.999 ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${ZI[z]} ${z === 'ok' ? L2(`p = ${nn(p)}: each step drops about ${nn((1 - p) * 5)} of 5 neurons. On average z_train = ${nn(ez)} = z_test.`, `p = ${nn(p)}: ovvoru step-um 5-la kittatthatta ${nn((1 - p) * 5)} neurons drop. Average-aa z_train = ${nn(ez)} = z_test.`) : z === 'mid' ? L2('p = 1: nothing is dropped, so there is no regularisation.', 'p = 1: edhuvum drop illa, so regularisation illa.') : L2(`p = ${nn(p)}: most neurons are off; the scaled survivors (× ${nn(1 / p)}) make training very noisy.`, `p = ${nn(p)}: perumbaalum neurons off; scale aana meedhi (× ${nn(1 / p)}) training-a romba noisy aakkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">z<sub>train</sub> = ${nn(zt)}</div>${tex(`\\tilde h = h \\odot m / ${nn(p)} = (${ht.map(nn).join(',\\ ')})`)}${tex(`z_{\\text{train}} = ${DW.map((w, j) => `${nn(w)}(${nn(ht[j])})`).join(' + ').replace(/\+ -/g, '- ')} = ${nn(zt)}`)}${tex(`z_{\\text{test}} = ${DW.map((w, j) => `${nn(w)}(${DH[j]})`).join(' + ').replace(/\+ -/g, '- ')} = ${nn(zs)}`)}${tex(`E[z_{\\text{train}}] = \\sum_{\\text{32 masks}} P(m)\\,z(m) = ${nn(ez)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('neurons kept', 'keep aana neurons')}</th><th>${L2('masks', 'masks')}</th><th>${L2('total probability', 'mottha probability')}</th><th>${L2('z range', 'z range')}</th></tr>${[5, 4, 3, 2, 1, 0].map(k => { const b = byK[k]; return `<tr class="${k === m.reduce((a, c) => a + c, 0) ? 'cur' : ''}"><td>${k}</td><td>${b.n}</td><td>${nn(b.pr)}</td><td>${nn(Math.min(...b.zs))} … ${nn(Math.max(...b.zs))}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('keep probability p', 'keep probability p'), min: 0.1, max: 1, step: 0.05, value: p, onInput: v => { p = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: bias² + variance + noise', tag: 'Calculator',
    intro: { word: 'The bias–variance decomposition', plain: 'Type the true value, the label noise σ² and the predictions of the same model trained on different training sets. Every exam step appears below.',
      maths: `${T(R`\bar f = \frac{1}{K}\sum f_k`)}, ${T(R`\text{Bias}^2 = (\bar f - y)^2`)}, ${T(R`\text{Var} = \frac{1}{K}\sum (f_k - \bar f)^2`)}, ${T(R`E = \text{Bias}^2 + \text{Var} + \sigma^2`)}.`,
      ml: 'Comparing bias² and variance tells you which cure to use: more capacity for bias, regularisation or more data for variance.',
      eg: 'y = 5, σ² = 0.25, predictions 6.5, 3.2, 5.9, 4.1, 5.3: f̄ = 5, bias² = 0, variance 1.44, expected error 1.69.',
      tg: { plain: 'Unmaiyaana value, label noise σ², vera vera training sets-la train aana adhe model-oda predictions type pannunga. Ovvoru exam step-um keezha varum.',
        maths: `${T(R`\bar f = \frac{1}{K}\sum f_k`)}, ${T(R`\text{Bias}^2 = (\bar f - y)^2`)}, ${T(R`\text{Var} = \frac{1}{K}\sum (f_k - \bar f)^2`)}, ${T(R`E = \text{Bias}^2 + \text{Var} + \sigma^2`)}.`,
        ml: 'Bias², variance-a compare panna endha marundhu nu theriyum: bias-ku capacity, variance-ku regularisation illa neraya data.',
        eg: 'y = 5, σ² = 0.25, predictions 6.5, 3.2, 5.9, 4.1, 5.3: f̄ = 5, bias² = 0, variance 1.44, expected error 1.69.' } },
    say: 'Type the numbers (predictions separated by commas). Change one prediction and see which term moves.',
    say_tg: 'Numbers type pannunga (predictions comma pottu). Oru prediction-a maathi endha term nagarudhu nu paarunga.',
    widget(el){
      const F = [['y', '5'], ['s2', '0.25'], ['ps', '6.5, 3.2, 5.9, 4.1, 5.3']];
      const LAB = { y: L2('true value y', 'unmaiyaana value y'), s2: L2('noise σ²', 'noise σ²'), ps: L2('predictions f₁ … f_K', 'predictions f₁ … f_K') };
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${LAB[k]}<input type="${k === 'ps' ? 'text' : 'number'}" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const y = +g('y'), s2 = +g('s2'), ps = String(g('ps')).split(/[,\s]+/).filter(s => s !== '').map(Number), out = el.querySelector('.mlwork');
        if (!Number.isFinite(y) || !Number.isFinite(s2) || s2 < 0 || ps.length < 2 || !ps.every(Number.isFinite)){ out.innerHTML = `<p>${L2('Type a true value, σ² ≥ 0 and at least two predictions.', 'Unmaiyaana value, σ² ≥ 0, kuraindhadhu rendu predictions type pannunga.')}</p>`; return; }
        const r = bvOf(ps, y, s2), K = ps.length;
        const z = r.b2 > 2 * r.v ? 'bias' : r.v > 2 * r.b2 ? 'var' : 'both';
        out.innerHTML = `<ol class="mh-steps">
          <li><div class="mh-st">${L2('Average prediction', 'Average prediction')}</div><div class="mh-sm">${tex(`\\bar f = \\frac{${ps.map(nn).join(' + ')}}{${K}} = \\frac{${nn(ps.reduce((a, b) => a + b, 0))}}{${K}} = ${nn(r.m)}`)}</div></li>
          <li><div class="mh-st">Bias²</div><div class="mh-sm">${tex(`(${nn(r.m)} - ${nn(y)})^2 = (${nn(r.m - y)})^2 = ${nn(r.b2)}`)}</div></li>
          <li><div class="mh-st">${L2('Squared distances from the average', 'Average-la irundhu squared distances')}</div><div class="mh-sm">${tex(ps.map(v => `(${nn(v)} - ${nn(r.m)})^2 = ${nn((v - r.m) ** 2)}`).join(',\\ '))}</div></li>
          <li><div class="mh-st">Variance</div><div class="mh-sm">${tex(`\\frac{${ps.map(v => nn((v - r.m) ** 2)).join(' + ')}}{${K}} = ${nn(r.v)}`)}</div></li>
          <li><div class="mh-st">${L2('Expected test error', 'Expected test error')}</div><div class="mh-sm">${tex(`${nn(r.b2)} + ${nn(r.v)} + ${nn(s2)} = ${nn(r.tot)}`)}</div></li></ol>
          <div class="zverdict z-${z === 'both' ? 'mid' : 'bad'}">${z === 'bias' ? L2('Bias dominates: the model is too simple. Add capacity (hidden units, features) or train longer.', 'Bias adhigam: model romba simple. Capacity koottunga (hidden units, features) illa innum train pannunga.') : z === 'var' ? L2('Variance dominates: the model is too sensitive to the training set. Use more data, weight decay, dropout, early stopping or an ensemble.', 'Variance adhigam: model training set-ku romba sensitive. Neraya data, weight decay, dropout, early stopping illa ensemble use pannunga.') : L2('Bias² and variance are of similar size: balance capacity and regularisation, tune on the validation set.', 'Bias², variance kittatthatta same size: capacity-aiyum regularisation-aiyum balance panni validation set-la tune pannunga.')}</div>
          <div class="mh-ans">${L2('Answer', 'Answer')}: Bias² = ${nn(r.b2)}, Var = ${nn(r.v)}, σ² = ${nn(s2)}, E = ${nn(r.tot)}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace ---------- */
const EXAMPLES = [
  { t: 'Early stopping with patience (plain Python)', kind: 'Data written in the code',
    say: 'Twelve validation losses (one per epoch) are <b>written into the code</b>. The loop keeps the best loss and a wait counter, exactly as on slide 7. Press <b>Trace step by step</b>: epochs 1–6 improve, 7–9 do not, and with patience 3 training stops at epoch 9 and keeps epoch 6.',
    say_tg: 'Pannirendu validation losses (epoch-ku onnu) <b>code-laye ezhudhirukku</b>. Loop best loss-aiyum wait counter-aiyum vechukkum, slide 7 maadhiriye. <b>Trace step by step</b> press pannunga: epochs 1–6 improve, 7–9 illa, patience 3-oda epoch 9-la nikkum, epoch 6 vechukkum.',
    code: `val = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65]
patience = 3
best, best_epoch, wait = float("inf"), 0, 0
for epoch in range(1, len(val) + 1):
    loss = val[epoch - 1]
    if loss < best:
        best, best_epoch, wait = loss, epoch, 0
        print(epoch, loss, "new best")
    else:
        wait += 1
        print(epoch, loss, "wait", wait)
        if wait == patience:
            print("stop at epoch", epoch)
            break
print("best epoch", best_epoch, "val loss", best)`,
    vars: [['val', 'validation loss after each epoch', 'given', '0.95 … 0.65'], ['patience', 'epochs we accept without improvement', 'given', '3'], ['best', 'lowest validation loss so far', 'updated when loss < best', '0.95 → 0.71 → … → 0.44'], ['best_epoch', 'epoch of that loss (the weights we keep)', 'epoch at the last improvement', '6'], ['wait', 'epochs since the last improvement', '0 on improvement, else + 1', '1, 2, 3 at epochs 7, 8, 9'], ['epoch', 'current epoch', 'range(1, 13)', 'stops at 9']],
    vars_tg: [['ovvoru epoch-ku appuram validation loss', 'kuduthadhu'], ['improve aagaama porukkura epochs', 'kuduthadhu'], ['ippo varaikkum kammiyaana validation loss', 'loss < best-na update'], ['andha loss-oda epoch (vechukkura weights)', 'kadaisi improvement epoch'], ['kadaisi improvement-ku appuram epochs', 'improvement-na 0, illaati + 1'], ['ippo epoch', 'range(1, 13)']],
    help: { problem: 'Validation losses 0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65 and patience 3. Where does training stop and which epoch is kept?',
      formulas: [[R`\text{wait} = t - t^{*};\ \ \text{stop when wait} = P`, L2s('early stopping', 'early stopping')]],
      steps: [['Epochs 1–6: every loss is lower than the best so far.', R`E^{*} = 0.44,\ t^{*} = 6`], ['Epoch 7: 0.45 > 0.44.', R`\text{wait} = 1`], ['Epoch 8: 0.47.', R`\text{wait} = 2`], ['Epoch 9: 0.50, wait = 3 = patience.', R`\text{stop at } 9,\ \text{keep } 6`]],
      answer: 'Stop at epoch 9; keep the weights of epoch 6 (validation loss 0.44).',
      tg: { problem: 'Validation losses 0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65, patience 3. Training enga nikkum, endha epoch vechukkum?',
        steps: ['Epochs 1–6: ovvoru loss-um ippo varaikkum best-a vida kammi.', 'Epoch 7: 0.45 > 0.44.', 'Epoch 8: 0.47.', 'Epoch 9: 0.50, wait = 3 = patience.'],
        answer: 'Epoch 9-la nikkum; epoch 6 weights (validation loss 0.44) vechukkum.' } } },

  { t: 'Your numbers: gradient descent with and without weight decay', kind: 'Data typed by the user',
    say: 'You <b>type</b> the start weight, the learning rate, λ and the number of steps. The error is E = (w − 1)², whose best weight is 1. Plain gradient descent walks to 1; with weight decay the target becomes 2/(2 + λ), a little smaller: the weight is <b>shrunk</b> towards 0. Try 3, 0.1, 0.5, 3 first.',
    say_tg: 'Start weight, learning rate, λ, steps ennikkai <b>type</b> pannunga. Error E = (w − 1)², best weight 1. Plain gradient descent 1-ku nadakkum; weight decay-oda target 2/(2 + λ) aagum, konjam chinnadhu: weight 0 pakkam <b>surungudhu</b>. Modhalla 3, 0.1, 0.5, 3 try pannunga.',
    input: '3\n0.1\n0.5\n3',
    code: `w0 = float(input("start weight: "))
lr = float(input("learning rate: "))
lam = float(input("lambda: "))
steps = int(input("steps: "))
w_plain, w_decay = w0, w0
print("step  plain  decay")
for t in range(1, steps + 1):
    w_plain = w_plain - lr * 2 * (w_plain - 1)
    g = 2 * (w_decay - 1) + lam * w_decay
    w_decay = w_decay - lr * g
    print(t, round(w_plain, 4), round(w_decay, 4))
print("decay settles at", round(2 / (2 + lam), 4))`,
    vars: [['w0, lr, lam, steps', 'your inputs', 'input()', '3, 0.1, 0.5, 3'], ['w_plain', 'weight with plain gradient descent', 'w − lr·2(w − 1)', '2.6, 2.28, 2.024'], ['g', 'gradient of (w − 1)² + (λ/2)w²', '2(w − 1) + λw', '5.5, 4.125'], ['w_decay', 'weight with weight decay', 'w − lr·g', '2.45, 2.0375, 1.7281'], ['2 / (2 + lam)', 'where weight decay settles (g = 0)', 'solve 2(w − 1) + λw = 0', '0.8']],
    vars_tg: [['unga inputs', 'input()'], ['plain gradient descent weight', 'w − lr·2(w − 1)'], ['(w − 1)² + (λ/2)w²-oda gradient', '2(w − 1) + λw'], ['weight decay-oda weight', 'w − lr·g'], ['weight decay settle aagura idam (g = 0)', '2(w − 1) + λw = 0 solve']],
    help: { problem: 'E = (w − 1)² + (λ/2)w², w(0) = 3, η = 0.1, λ = 0.5. Find w after 3 steps, with and without decay, and where it settles.',
      formulas: [[R`w \leftarrow w - \eta\,\big(2(w - 1) + \lambda w\big)`, L2s('gradient descent with weight decay', 'weight decay-oda gradient descent')]],
      steps: [['Step 1.', R`g = 2(2) + 0.5(3) = 5.5,\ w = 3 - 0.55 = 2.45\ \ (\text{plain } 2.6)`], ['Step 2.', R`g = 2(1.45) + 0.5(2.45) = 4.125,\ w = 2.0375\ \ (2.28)`], ['Step 3.', R`g = 2(1.0375) + 0.5(2.0375) = 3.09375,\ w = 1.7281\ \ (2.024)`], ['Settling point: g = 0.', R`2(w - 1) + 0.5w = 0 \Rightarrow w = 2/2.5 = 0.8`]],
      answer: 'Decay: 2.45, 2.0375, 1.7281 → settles at 0.8. Plain: 2.6, 2.28, 2.024 → 1.',
      tg: { problem: 'E = (w − 1)² + (λ/2)w², w(0) = 3, η = 0.1, λ = 0.5. Decay-oda, illaama 3 steps-ku appuram w, settle aagura idam kandupidinga.',
        steps: ['Step 1.', 'Step 2.', 'Step 3.', 'Settle point: g = 0.'],
        answer: 'Decay: 2.45, 2.0375, 1.7281 → 0.8-la settle. Plain: 2.6, 2.28, 2.024 → 1.' } } },

  { t: 'Bias² and variance of three models (numpy)', kind: 'Library: numpy',
    say: 'The predictions of three models, each trained on five different training sets, at one input with true value 5. numpy gives the mean, <code>np.var</code> gives the variance (÷ n). The output is the table of slide 5: 1.27, 0.28, 1.69.',
    say_tg: 'Moonu models, ovvonnum anju vera vera training sets-la train aagi, unmaiyaana value 5 irukura oru input-la predictions. numpy mean kudukkum, <code>np.var</code> variance kudukkum (÷ n). Output slide 5 table: 1.27, 0.28, 1.69.',
    code: `import numpy as np

true_y, noise = 5.0, 0.25
models = {"simple": [3.8, 4.0, 4.2, 3.9, 4.1],
          "medium": [4.7, 5.1, 4.8, 5.0, 4.9],
          "complex": [6.5, 3.2, 5.9, 4.1, 5.3]}
print("model  bias2  var  total")
for name, preds in models.items():
    p = np.array(preds)
    bias2 = (p.mean() - true_y) ** 2
    var = p.var()
    total = bias2 + var + noise
    print(name, round(float(bias2), 4), round(float(var), 4), round(float(total), 4))`,
    vars: [['true_y, noise', 'true value and label noise σ²', 'given', '5.0, 0.25'], ['p', 'the five predictions as an array', 'np.array(preds)', 'e.g. [3.8 4.0 4.2 3.9 4.1]'], ['p.mean()', 'average prediction f̄', 'sum / 5', '4.0, 4.9, 5.0'], ['bias2', '(f̄ − y)²', '(p.mean() − true_y) ** 2', '1.0, 0.01, 0.0'], ['var', 'mean squared distance from f̄', 'p.var() (÷ n)', '0.02, 0.02, 1.44'], ['total', 'expected test error', 'bias2 + var + noise', '1.27, 0.28, 1.69']],
    vars_tg: [['unmaiyaana value, label noise σ²', 'kuduthadhu'], ['anju predictions array-aa', 'np.array(preds)'], ['average prediction f̄', 'sum / 5'], ['(f̄ − y)²', '(p.mean() − true_y) ** 2'], ['f̄-la irundhu mean squared distance', 'p.var() (÷ n)'], ['expected test error', 'bias2 + var + noise']],
    help: { problem: 'True value 5, σ² = 0.25. Predictions: simple 3.8, 4.0, 4.2, 3.9, 4.1; medium 4.7, 5.1, 4.8, 5.0, 4.9; complex 6.5, 3.2, 5.9, 4.1, 5.3. Decompose the error of each.',
      formulas: [[R`E = (\bar f - y)^2 + \frac{1}{K}\sum (f_k - \bar f)^2 + \sigma^2`, L2s('bias–variance decomposition', 'bias–variance decomposition')]],
      steps: [['Simple: f̄ = 4.0.', R`1 + 0.02 + 0.25 = 1.27`], ['Medium: f̄ = 4.9.', R`0.01 + 0.02 + 0.25 = 0.28`], ['Complex: f̄ = 5.0, squared distances sum to 7.2.', R`0 + 1.44 + 0.25 = 1.69`], ['Choose the smallest total.', R`\text{medium}`]],
      answer: 'simple 1.0 0.02 1.27; medium 0.01 0.02 0.28; complex 0.0 1.44 1.69.',
      tg: { problem: 'Unmaiyaana value 5, σ² = 0.25. Predictions: simple 3.8, 4.0, 4.2, 3.9, 4.1; medium 4.7, 5.1, 4.8, 5.0, 4.9; complex 6.5, 3.2, 5.9, 4.1, 5.3. Ovvonnoda error-aiyum piringa.',
        steps: ['Simple: f̄ = 4.0.', 'Medium: f̄ = 4.9.', 'Complex: f̄ = 5.0, squared distances sum 7.2.', 'Chinna total-a edunga.'],
        answer: 'simple 1.0 0.02 1.27; medium 0.01 0.02 0.28; complex 0.0 1.44 1.69.' } } },

  { t: '5-fold cross-validation of a baseline (numpy)', kind: 'Library: numpy',
    say: 'Ten exam scores, 5 folds of 2. The "model" is the simplest one: predict the mean of the training folds. For each fold we train on 8 scores, test on 2, and finally average the 5 errors. Every score is in a validation fold exactly once.',
    say_tg: 'Pathu exam scores, 2-oda 5 folds. "Model" romba simple: training folds-oda mean-a predict pannum. Ovvoru fold-kkum 8 scores-la train, 2-la test, kadaisila 5 errors-a average. Ovvoru score-um sariyaa orey thadava validation fold-la irukkum.',
    code: `import numpy as np

y = np.array([12, 15, 11, 18, 14, 16, 13, 17, 19, 15], dtype=float)
k = 5
folds = np.array_split(np.arange(len(y)), k)
errors = []
for i, val_idx in enumerate(folds):
    train_idx = np.setdiff1d(np.arange(len(y)), val_idx)
    pred = y[train_idx].mean()
    mse = float(((y[val_idx] - pred) ** 2).mean())
    errors.append(mse)
    print("fold", i + 1, "val rows", val_idx.tolist(), "pred", round(float(pred), 3), "mse", round(mse, 3))
print("CV error:", round(float(np.mean(errors)), 3))`,
    vars: [['y', 'ten exam scores', 'given', '12, 15, 11, …'], ['folds', 'five groups of row numbers', 'np.array_split(range, 5)', '[0, 1], [2, 3], …'], ['train_idx', 'the other 8 rows', 'np.setdiff1d', 'fold 1: rows 2–9'], ['pred', 'mean of the training scores', 'y[train_idx].mean()', '15.375 for fold 1'], ['mse', 'error on the 2 validation scores', 'mean of (y − pred)²', '5.766 for fold 1'], ['errors', 'the five fold errors', 'append', '5.766, 12.641, 1.0, 4.0, 10.25']],
    vars_tg: [['pathu exam scores', 'kuduthadhu'], ['anju row number groups', 'np.array_split(range, 5)'], ['matha 8 rows', 'np.setdiff1d'], ['training scores mean', 'y[train_idx].mean()'], ['2 validation scores-la error', '(y − pred)²-oda mean'], ['anju fold errors', 'append']],
    help: { problem: 'Scores 12, 15, 11, 18, 14, 16, 13, 17, 19, 15; 5 folds of 2 in order; model = mean of the training folds. Find the CV error.',
      formulas: [[R`E_{CV} = \frac{1}{5}\sum_{i=1}^{5} \frac{1}{2}\sum_{j \in \text{fold } i}(y_j - \bar y_{-i})^2`, L2s('5-fold CV of the mean predictor', 'mean predictor-oda 5-fold CV')]],
      steps: [['Fold 1: train mean of the other 8 scores (sum 123).', R`123/8 = 15.375`], ['Fold 1 error on 12 and 15.', R`\frac{3.375^2 + 0.375^2}{2} = 5.766`], ['The other folds.', R`12.641,\ 1.0,\ 4.0,\ 10.25`], ['Average.', R`33.656 / 5 = 6.731`]],
      answer: 'CV error 6.731 (fold errors 5.766, 12.641, 1.0, 4.0, 10.25).',
      tg: { problem: 'Scores 12, 15, 11, 18, 14, 16, 13, 17, 19, 15; order-la 2-oda 5 folds; model = training folds mean. CV error kandupidinga.',
        steps: ['Fold 1: matha 8 scores mean (sum 123).', '12, 15-la fold 1 error.', 'Matha folds.', 'Average.'],
        answer: 'CV error 6.731 (fold errors 5.766, 12.641, 1.0, 4.0, 10.25).' } } },

  { t: 'Underfit, good fit, overfit: polynomials on noisy data (numpy + matplotlib)', kind: 'Library: numpy, matplotlib',
    say: 'The data of slide 4: 10 training points and 9 validation points from sin(2πx) plus fixed noise. <code>np.polyfit</code> fits degree 1, 3 and 9; we print both errors and draw the three curves. Degree 9 has training error 0.0 but validation error 0.143.',
    say_tg: 'Slide 4 data: sin(2πx) + fixed noise-la irundhu 10 training points, 9 validation points. <code>np.polyfit</code> degree 1, 3, 9 fit pannum; rendu errors-um print panni moonu curves varaivom. Degree 9-ku training error 0.0, aana validation error 0.143.',
    code: `import numpy as np
import matplotlib.pyplot as plt

noise_t = [0.12, -0.18, 0.05, 0.21, -0.09, -0.15, 0.08, -0.22, 0.17, 0.03]
noise_v = [-0.06, 0.14, -0.11, 0.02, 0.19, -0.13, 0.07, -0.04, 0.10]
x_tr = np.arange(10) / 10
x_va = np.arange(9) / 10 + 0.05
y_tr = np.sin(2 * np.pi * x_tr) + noise_t
y_va = np.sin(2 * np.pi * x_va) + noise_v

xs = np.linspace(0, 0.9, 200)
plt.plot(x_tr, y_tr, "o", label="training")
plt.plot(x_va, y_va, "s", label="validation")
for d in [1, 3, 9]:
    c = np.polyfit(x_tr, y_tr, d)
    tr = np.mean((np.polyval(c, x_tr) - y_tr) ** 2)
    va = np.mean((np.polyval(c, x_va) - y_va) ** 2)
    print("degree", d, "train", round(float(tr), 3), "val", round(float(va), 3))
    plt.plot(xs, np.polyval(c, xs), label="degree " + str(d))
plt.ylim(-2, 2)
plt.legend()
plt.show()`,
    vars: [['x_tr, y_tr', '10 training points', 'sin(2πx) + noise', 'x = 0, 0.1, …, 0.9'], ['x_va, y_va', '9 validation points in between', 'sin(2πx) + other noise', 'x = 0.05, …, 0.85'], ['c', 'polynomial coefficients', 'np.polyfit(x, y, d)', 'd + 1 numbers'], ['tr', 'training MSE', 'mean of (f(x) − y)²', '0.245, 0.034, 0.0'], ['va', 'validation MSE', 'same on the validation points', '0.194, 0.019, 0.143']],
    vars_tg: [['10 training points', 'sin(2πx) + noise'], ['naduvula 9 validation points', 'sin(2πx) + vera noise'], ['polynomial coefficients', 'np.polyfit(x, y, d)'], ['training MSE', '(f(x) − y)²-oda mean'], ['validation MSE', 'validation points-la adhe']],
    help: { problem: 'Fit polynomials of degree 1, 3 and 9 to the 10 training points and compare training and validation MSE.',
      formulas: [[R`\min_{w} \sum_{i=1}^{10}\big(f_w(x_i) - y_i\big)^2,\quad E = \frac{1}{n}\sum (f(x_i) - y_i)^2`, L2s('least squares fit, then MSE on each set', 'least squares fit, appuram ovvoru set-layum MSE')]],
      steps: [['Degree 1 (2 weights).', R`0.245,\ 0.194\ \Rightarrow \text{underfit}`], ['Degree 3 (4 weights).', R`0.034,\ 0.019\ \Rightarrow \text{good}`], ['Degree 9 (10 weights = 10 points).', R`0.000,\ 0.143\ \Rightarrow \text{overfit}`], ['Gap of degree 9.', R`0.143`]],
      answer: 'degree 1 train 0.245 val 0.194; degree 3 train 0.034 val 0.019; degree 9 train 0.0 val 0.143.',
      tg: { problem: '10 training points-ku degree 1, 3, 9 polynomials fit panni training, validation MSE compare pannunga.',
        steps: ['Degree 1 (2 weights).', 'Degree 3 (4 weights).', 'Degree 9 (10 weights = 10 points).', 'Degree 9-oda gap.'],
        answer: 'degree 1 train 0.245 val 0.194; degree 3 train 0.034 val 0.019; degree 9 train 0.0 val 0.143.' } } },
];

/* ---------- Predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `h = [2.0, 3.0]
mask = [1, 0]
p = 0.5
print([h[i] * mask[i] / p for i in range(2)])`, opts: ['[4.0, 0.0]', '[1.0, 0.0]', '[2.0, 0.0]'], ans: '[4.0, 0.0]',
    why: 'Inverted dropout: a kept neuron is divided by p = 0.5, so 2.0 becomes 4.0; the dropped neuron becomes 0.0. ([1.0, 0.0] would be multiplying by p.)',
    why_tg: 'Inverted dropout: keep aana neuron p = 0.5-aal divide, so 2.0 → 4.0; drop aana neuron 0.0. ([1.0, 0.0] na p-aal multiply panniteenga.)' },
  { lv: 'b', code: `w, g = 2.0, 0.5
lr, lam = 0.1, 0.01
print(round(w - lr * (g + lam * w), 4))`, opts: ['1.948', '1.95', '1.998'], ans: '1.948',
    why: 'Weight decay adds λw = 0.02 to the gradient: 0.5 + 0.02 = 0.52, so w = 2 − 0.052 = 1.948. (1.95 is the step without decay.)',
    why_tg: 'Weight decay gradient-oda λw = 0.02 serkkum: 0.5 + 0.02 = 0.52, so w = 2 − 0.052 = 1.948. (1.95 decay illaama step.)' },
  { lv: 'b', code: `val = [0.5, 0.4, 0.42, 0.39, 0.41, 0.43, 0.44]
best, wait = 99.0, 0
for epoch, loss in enumerate(val, start=1):
    if loss < best:
        best, wait = loss, 0
    else:
        wait += 1
        if wait == 2:
            break
print(epoch, best)`, opts: ['6 0.39', '7 0.39', '3 0.4'], ans: '6 0.39',
    why: 'Epoch 3 (0.42) sets wait = 1, but epoch 4 (0.39) is a new best and resets wait to 0. Epochs 5 and 6 are worse (wait 1, 2), so the loop breaks at epoch 6 with best 0.39.',
    why_tg: 'Epoch 3 (0.42) wait = 1, aana epoch 4 (0.39) pudhu best, wait 0 aagum. Epochs 5, 6 mosam (wait 1, 2), so epoch 6-la break, best 0.39.' },
  { lv: 'a', code: `p = [4.0, 6.0, 5.0, 5.0]
m = sum(p) / len(p)
v = sum((x - m) ** 2 for x in p) / len(p)
print(m, v)`, opts: ['5.0 0.5', '5.0 0.667', '5.0 2.0'], ans: '5.0 0.5',
    why: 'Mean 20/4 = 5.0. Squared distances 1, 1, 0, 0 sum to 2, divided by n = 4 gives 0.5 (÷ 3 would give 0.667; forgetting to divide gives 2.0).',
    why_tg: 'Mean 20/4 = 5.0. Squared distances 1, 1, 0, 0 sum 2, n = 4-aal divide 0.5 (÷ 3-na 0.667; divide marandha 2.0).' },
  { lv: 'a', code: `n_in, h, n_out = 4, 10, 1
print((n_in + 1) * h + (h + 1) * n_out)`, opts: ['61', '50', '51'], ans: '61',
    why: 'Hidden layer: (4 + 1) × 10 = 50 weights and biases; output: (10 + 1) × 1 = 11. Total 61. More hidden units → more capacity.',
    why_tg: 'Hidden layer: (4 + 1) × 10 = 50 weights, biases; output: (10 + 1) × 1 = 11. Mottham 61. Neraya hidden units → adhiga capacity.' },
];

/* ---------- Numeric answers ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A network has training error 0.04 and validation error 0.17. What is the generalisation gap?', ans: 0.13, tol: 0.0005, unit: '', hint: 'Gap = validation (or test) error − training error.',
    trap: v => Math.abs(v + 0.13) < 1e-4 ? 'Subtract the other way: validation − training, so the gap is positive when the model does worse on new data.' : Math.abs(v - 0.21) < 1e-4 ? 'The gap is a difference, not a sum.' : '',
    steps: [['Write the gap.', R`\text{gap} = E_{\text{val}} - E_{\text{train}}`], ['Substitute.', R`0.17 - 0.04 = 0.13`]], answer: 'Gap = 0.13 (large compared with 0.04: overfitting).',
    tg: { q: 'Oru network-ku training error 0.04, validation error 0.17. Generalisation gap enna?', hint: 'Gap = validation (illa test) error − training error.', steps: ['Gap ezhudhunga.', 'Substitute.'], answer: 'Gap = 0.13 (0.04-oda compare panna periyadhu: overfitting).', trap: 'Validation − training kazhinga; sum illa, difference.' } },
  { lv: 'b', q: 'How many trainable parameters (weights and biases) does a 10-32-3 feed-forward network have?', ans: 451, tol: 0.5, unit: '', hint: 'Each layer: (inputs + 1) × outputs.',
    trap: v => Math.abs(v - 416) < 0.5 ? 'You counted only the weights. Each of the 32 hidden and 3 output neurons also has a bias: + 35.' : Math.abs(v - 45) < 0.5 ? 'That is the number of neurons, not of parameters.' : '',
    steps: [['Input → hidden.', R`(10 + 1) \times 32 = 352`], ['Hidden → output.', R`(32 + 1) \times 3 = 99`], ['Add.', R`352 + 99 = 451`]], answer: '451 parameters.',
    tg: { q: '10-32-3 feed-forward network-ku evlo trainable parameters (weights, biases)?', hint: 'Ovvoru layer-um: (inputs + 1) × outputs.', steps: ['Input → hidden.', 'Hidden → output.', 'Add.'], answer: '451 parameters.', trap: 'Weights mattum ennineenga. 32 hidden, 3 output neurons-kkum bias undu: + 35.' } },
  { lv: 'b', q: 'Weight decay: w = 1.5, gradient ∂E/∂w = 0.2, η = 0.1, λ = 0.05. Find the new weight using w ← w − η(g + λw).', ans: 1.4725, tol: 0.0005, unit: '', hint: 'First λw = 0.075, then add it to the gradient.',
    trap: v => Math.abs(v - 1.48) < 1e-4 ? 'That is plain gradient descent. Weight decay adds λw = 0.075 to the gradient.' : Math.abs(v - 1.4875) < 1e-4 ? 'The decay term is added to the gradient (it makes the step larger), not subtracted.' : '',
    steps: [['Decay term.', R`\lambda w = 0.05 \times 1.5 = 0.075`], ['Total gradient.', R`0.2 + 0.075 = 0.275`], ['Update.', R`1.5 - 0.1 \times 0.275 = 1.4725`]], answer: 'w = 1.4725 (plain GD: 1.48).',
    tg: { q: 'Weight decay: w = 1.5, gradient ∂E/∂w = 0.2, η = 0.1, λ = 0.05. w ← w − η(g + λw) use panni pudhu weight kandupidinga.', hint: 'Modhalla λw = 0.075, appuram gradient-oda serunga.', steps: ['Decay term.', 'Mottha gradient.', 'Update.'], answer: 'w = 1.4725 (plain GD: 1.48).', trap: 'Adhu plain gradient descent. Weight decay gradient-oda λw = 0.075 serkkum.' } },
  { lv: 'b', q: 'Inverted dropout with keep probability p = 0.6. A hidden neuron with activation 1.2 is kept in this training step. What value does it pass on?', ans: 2.0, tol: 0.0005, unit: '', hint: 'Kept neurons are divided by p.',
    trap: v => Math.abs(v - 0.72) < 1e-4 ? 'Multiplying by p is the old (non-inverted) test-time rule. During training, inverted dropout divides by p.' : Math.abs(v - 1.2) < 1e-4 ? 'The survivor must be scaled up by 1/p.' : '',
    steps: [['Scale factor.', R`1/p = 1/0.6 = 1.667`], ['Scaled activation.', R`1.2 / 0.6 = 2.0`]], answer: '2.0',
    tg: { q: 'Keep probability p = 0.6-oda inverted dropout. Activation 1.2 irukura hidden neuron indha training step-la keep aagudhu. Adhu enna value anuppum?', hint: 'Keep aana neurons p-aal divide.', steps: ['Scale factor.', 'Scale aana activation.'], answer: '2.0', trap: 'p-aal multiply pazhaya (non-inverted) test-time rule. Training-la inverted dropout p-aal divide pannum.' } },
  { lv: 'a', q: 'A model trained on four different training sets predicts 11, 13, 12, 12 at a point whose true value is 10. The label noise is σ² = 0.5. Find the expected squared error.', ans: 5.0, tol: 0.0005, unit: '', hint: 'Bias² + variance + noise, variance divided by n.',
    trap: v => Math.abs(v - 4.5) < 1e-4 ? 'Do not forget the irreducible noise σ² = 0.5.' : Math.abs(v - 4.6667) < 1e-3 || Math.abs(v - 5.1667) < 1e-3 ? 'The decomposition uses the variance with ÷ n = 4, not ÷ (n − 1).' : '',
    steps: [['Mean prediction.', R`\bar f = 48/4 = 12`], ['Bias².', R`(12 - 10)^2 = 4`], ['Variance.', R`\tfrac{1 + 1 + 0 + 0}{4} = 0.5`], ['Total.', R`4 + 0.5 + 0.5 = 5.0`]], answer: 'E = 5.0 (bias² 4, variance 0.5, noise 0.5): bias dominates.',
    tg: { q: 'Naalu vera training sets-la train aana model unmaiyaana value 10 irukura point-la 11, 13, 12, 12 predict pannudhu. Label noise σ² = 0.5. Expected squared error kandupidinga.', hint: 'Bias² + variance + noise, variance n-aal divide.', steps: ['Mean prediction.', 'Bias².', 'Variance.', 'Mottham.'], answer: 'E = 5.0 (bias² 4, variance 0.5, noise 0.5): bias adhigam.', trap: 'Irreducible noise σ² = 0.5-a marakkaadheenga; variance ÷ n = 4.' } },
  { lv: 'a', q: '5-fold cross-validation gives accuracies 0.82, 0.78, 0.85, 0.80, 0.75. Find the standard deviation of the five scores (divide by k = 5). Give 6 decimals.', ans: 0.034059, tol: 0.000005, unit: '', hint: 'Mean 0.8; squared deviations; divide by 5; square root.',
    trap: v => Math.abs(v - 0.038079) < 1e-5 ? 'That is the sample standard deviation (÷ 4). The question asks ÷ k = 5.' : Math.abs(v - 0.00116) < 1e-5 ? 'That is the variance. Take the square root.' : '',
    steps: [['Mean.', R`\bar a = 4.0/5 = 0.8`], ['Squared deviations.', R`0.0004,\ 0.0004,\ 0.0025,\ 0,\ 0.0025`], ['Variance.', R`0.0058/5 = 0.00116`], ['Standard deviation.', R`\sqrt{0.00116} = 0.034059`]], answer: 'CV accuracy 0.8 ± 0.034.',
    tg: { q: '5-fold cross-validation accuracies 0.82, 0.78, 0.85, 0.80, 0.75. Anju scores-oda standard deviation (k = 5-aal divide) kandupidinga. 6 decimals.', hint: 'Mean 0.8; squared deviations; 5-aal divide; square root.', steps: ['Mean.', 'Squared deviations.', 'Variance.', 'Standard deviation.'], answer: 'CV accuracy 0.8 ± 0.034.', trap: 'Adhu sample standard deviation (÷ 4). Kelvi ÷ k = 5 kekkudhu; variance-na square root edunga.' } },
];

/* ---------- Fill in the steps ---------- */
const FILL = [
  { lv: 'b', t: 'Bias–variance of the simple model', q: 'True value 5, noise σ² = 0.25. The simple model trained on five training sets predicts 3.8, 4.0, 4.2, 3.9, 4.1. Decompose its expected error.',
    steps: [{ l: 'Average prediction:', pre: R`\bar f = \tfrac{20}{5} =`, ans: 4, tol: 0.0005, hint: '3.8 + 4.0 + 4.2 + 3.9 + 4.1 = 20.' },
      { l: 'Bias²:', pre: R`(4 - 5)^2 =`, ans: 1, tol: 0.0005, hint: '(−1)².' },
      { l: 'Sum of squared distances from 4:', pre: R`0.04 + 0 + 0.04 + 0.01 + 0.01 =`, ans: 0.1, tol: 0.0005, hint: 'Add them.' },
      { l: 'Variance:', pre: R`0.1 / 5 =`, ans: 0.02, tol: 0.0005, hint: 'Divide by n = 5.' },
      { l: 'Expected error:', pre: R`1 + 0.02 + 0.25 =`, ans: 1.27, tol: 0.0005, hint: 'Bias² + variance + noise.' }],
    answer: 'Bias² 1, variance 0.02, E = 1.27: high bias, the model is too simple.',
    tg: { t: 'Simple model-oda bias–variance', q: 'Unmaiyaana value 5, noise σ² = 0.25. Anju training sets-la train aana simple model 3.8, 4.0, 4.2, 3.9, 4.1 predict pannudhu. Adhoda expected error-a piringa.',
      steps: ['Average prediction:', 'Bias²:', '4-la irundhu squared distances sum:', 'Variance:', 'Expected error:'],
      hints: ['3.8 + 4.0 + 4.2 + 3.9 + 4.1 = 20.', '(−1)².', 'Serunga.', 'n = 5-aal divide.', 'Bias² + variance + noise.'], answer: 'Bias² 1, variance 0.02, E = 1.27: bias adhigam, model romba simple.' } },
  { lv: 'b', t: 'One dropout forward pass', q: 'h = (2.0, 0.5, 1.5, 3.0, 1.0), keep probability p = 0.8, mask (1, 1, 0, 1, 1), next-layer weights (0.5, −1, 0.2, 0.4, 1). Find z in training and at test time.',
    steps: [{ l: 'Scaled first neuron:', pre: R`\tilde h_1 = 2.0 / 0.8 =`, ans: 2.5, tol: 0.0005, hint: 'Divide by p.' },
      { l: 'Third neuron (mask 0):', pre: R`\tilde h_3 =`, ans: 0, tol: 0.0005, hint: 'Dropped.' },
      { l: 'Scaled fourth neuron:', pre: R`\tilde h_4 = 3.0 / 0.8 =`, ans: 3.75, tol: 0.0005, hint: 'Divide by p.' },
      { l: 'Training output:', pre: R`z = 0.5(2.5) - 1(0.625) + 0.2(0) + 0.4(3.75) + 1(1.25) =`, ans: 3.375, tol: 0.0005, hint: '1.25 − 0.625 + 1.5 + 1.25.' },
      { l: 'Test output (all neurons, no scaling):', pre: R`z = 0.5(2) - 1(0.5) + 0.2(1.5) + 0.4(3) + 1(1) =`, ans: 3, tol: 0.0005, hint: '1 − 0.5 + 0.3 + 1.2 + 1.' }],
    answer: 'h̃ = (2.5, 0.625, 0, 3.75, 1.25); z_train = 3.375, z_test = 3.0.',
    tg: { t: 'Oru dropout forward pass', q: 'h = (2.0, 0.5, 1.5, 3.0, 1.0), keep probability p = 0.8, mask (1, 1, 0, 1, 1), adutha layer weights (0.5, −1, 0.2, 0.4, 1). Training-layum test-layum z kandupidinga.',
      steps: ['Scale aana modhal neuron:', 'Moonaavadhu neuron (mask 0):', 'Scale aana naalaavadhu neuron:', 'Training output:', 'Test output (ellaa neurons, scaling illa):'],
      hints: ['p-aal divide.', 'Drop aachu.', 'p-aal divide.', '1.25 − 0.625 + 1.5 + 1.25.', '1 − 0.5 + 0.3 + 1.2 + 1.'], answer: 'h̃ = (2.5, 0.625, 0, 3.75, 1.25); z_train = 3.375, z_test = 3.0.' } },
  { lv: 'a', t: 'Two steps of weight decay', q: 'E(w) = (w − 1)² + (λ/2)w² with λ = 0.5, w(0) = 3, η = 0.1. Find w after two gradient-descent steps.',
    steps: [{ l: 'Gradient at w = 3:', pre: R`g_1 = 2(3 - 1) + 0.5(3) =`, ans: 5.5, tol: 0.0005, hint: '4 + 1.5.' },
      { l: 'First update:', pre: R`w_1 = 3 - 0.1 \times 5.5 =`, ans: 2.45, tol: 0.0005, hint: '3 − 0.55.' },
      { l: 'Gradient at w₁:', pre: R`g_2 = 2(1.45) + 0.5(2.45) =`, ans: 4.125, tol: 0.0005, hint: '2.9 + 1.225.' },
      { l: 'Second update:', pre: R`w_2 = 2.45 - 0.1 \times 4.125 =`, ans: 2.0375, tol: 0.0005, hint: '2.45 − 0.4125.' },
      { l: 'Where it settles (g = 0):', pre: R`w^{*} = \tfrac{2}{2 + 0.5} =`, ans: 0.8, tol: 0.0005, hint: 'Solve 2(w − 1) + 0.5w = 0.' }],
    answer: 'w = 2.45, then 2.0375; it settles at 0.8 instead of 1.',
    tg: { t: 'Weight decay-oda rendu steps', q: 'E(w) = (w − 1)² + (λ/2)w², λ = 0.5, w(0) = 3, η = 0.1. Rendu gradient-descent steps-ku appuram w kandupidinga.',
      steps: ['w = 3-la gradient:', 'Modhal update:', 'w₁-la gradient:', 'Rendaavadhu update:', 'Settle aagura idam (g = 0):'],
      hints: ['4 + 1.5.', '3 − 0.55.', '2.9 + 1.225.', '2.45 − 0.4125.', '2(w − 1) + 0.5w = 0 solve.'], answer: 'w = 2.45, appuram 2.0375; 1-ku badhila 0.8-la settle aagum.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_DATA = `import numpy as np

noise_t = [0.12, -0.18, 0.05, 0.21, -0.09, -0.15, 0.08, -0.22, 0.17, 0.03]
noise_v = [-0.06, 0.14, -0.11, 0.02, 0.19, -0.13, 0.07, -0.04, 0.10]
x_tr = np.arange(10) / 10
x_va = np.arange(9) / 10 + 0.05
y_tr = np.sin(2 * np.pi * x_tr) + noise_t
y_va = np.sin(2 * np.pi * x_va) + noise_v
`;
const PROJ_TAIL = `
for d in range(1, 10):
    tr, va = errors(d)
    print(d, round(tr, 3), round(va, 3))
print("best degree:", pick_degree(range(1, 10)))`;
const TRYIT = [
  { label: 'Basic', title: 'Underfit, overfit or good?', story: 'Your friend sends you two numbers from their training run and asks: "Is my model OK?"',
    task: 'Complete <code>diagnose(train_err, val_err)</code>: return <code>"underfit"</code> if the training error is above 0.1, else <code>"overfit"</code> if the gap val_err − train_err is above 0.02, else <code>"good"</code>. The program checks the three polynomials of slide 4.',
    starter: `def diagnose(train_err, val_err):
    # underfit if train_err > 0.1, overfit if the gap > 0.02, else good
    return "good"

for tr, va in [(0.245, 0.194), (0.03, 0.015), (0.0, 0.143)]:
    print(tr, va, diagnose(tr, va))`, input: '',
    tests: [['degree 1 (0.245, 0.194) → underfit', 'diagnose(0.245, 0.194) == "underfit"'], ['degree 9 (0.0, 0.143) → overfit', 'diagnose(0.0, 0.143) == "overfit"'], ['degree 4 (0.03, 0.015) → good', 'diagnose(0.03, 0.015) == "good"'], ['a high training error is underfit even with a big gap', 'diagnose(0.2, 0.5) == "underfit"'], ['prints 0.0 0.143 overfit', /0\.0 0\.143 overfit/]],
    hint: 'Check underfit first: if train_err > 0.1: return "underfit"; then if val_err - train_err > 0.02: return "overfit"; else return "good".',
    sol: `def diagnose(train_err, val_err):
    if train_err > 0.1:
        return "underfit"
    if val_err - train_err > 0.02:
        return "overfit"
    return "good"

for tr, va in [(0.245, 0.194), (0.03, 0.015), (0.0, 0.143)]:
    print(tr, va, diagnose(tr, va))`,
    tg: { story: 'Unga friend avanga training run-la irundhu rendu numbers anuppi "En model OK-va?" nu kekkuraanga.', task: '<code>diagnose(train_err, val_err)</code> complete pannunga: training error 0.1-ku mela-na <code>"underfit"</code>, illaati gap val_err − train_err 0.02-ku mela-na <code>"overfit"</code>, illaati <code>"good"</code> return pannunga. Program slide 4-oda moonu polynomials-a check pannum.', plan: 'Modhalla training error paarunga (bias), appuram gap (variance), rendum ok-na good.', hint: 'Modhalla underfit: if train_err > 0.1: return "underfit"; appuram if val_err - train_err > 0.02: return "overfit"; illaati return "good".' } },

  { label: 'Basic', title: 'One weight-decay step', story: 'Big weights make a network wiggle. Pull every weight a little towards zero at every step.',
    task: 'Complete <code>l2_step(w, g, lr=0.1, lam=0.01)</code> that returns w − lr·(g + lam·w). The program applies three steps with gradient 0.5 from w = 2 and must print 1.948, 1.8961, 1.8442.',
    starter: `def l2_step(w, g, lr=0.1, lam=0.01):
    # add the decay term lam * w to the gradient
    return w - lr * g

w = 2.0
for t in range(1, 4):
    w = l2_step(w, 0.5)
    print(t, round(w, 4))`, input: '',
    tests: [['l2_step(2.0, 0.5) → 1.948', 'abs(l2_step(2.0, 0.5) - 1.948) < 1e-9'], ['pure decay: l2_step(3.0, 0.0, 0.1, 0.5) → 2.85', 'abs(l2_step(3.0, 0.0, 0.1, 0.5) - 2.85) < 1e-9'], ['λ = 0 is plain gradient descent', 'abs(l2_step(1.0, 2.0, 0.1, 0.0) - 0.8) < 1e-9'], ['prints 3 1.8442', /3 1\.8442/]],
    hint: 'return w - lr * (g + lam * w)',
    sol: `def l2_step(w, g, lr=0.1, lam=0.01):
    return w - lr * (g + lam * w)

w = 2.0
for t in range(1, 4):
    w = l2_step(w, 0.5)
    print(t, round(w, 4))`,
    tg: { story: 'Periya weights network-a aada vaikkum. Ovvoru step-layum ovvoru weight-aiyum konjam zero pakkam izhunga.', task: 'w − lr·(g + lam·w) return pannura <code>l2_step(w, g, lr=0.1, lam=0.01)</code> complete pannunga. Program w = 2-la irundhu gradient 0.5-oda moonu steps podum; 1.948, 1.8961, 1.8442 print aaganum.', plan: 'Gradient-oda lam * w serthu, adha lr-aal multiply panni w-la kazhinga.', hint: 'return w - lr * (g + lam * w)' } },

  { label: 'Basic', title: 'Inverted dropout forward pass', story: 'During training, switch off some hidden neurons at random and scale up the rest.',
    task: 'Complete <code>dropout_forward(h, mask, p)</code> that returns a new list with h[i]·mask[i]/p. The program uses the example of slide 9 and must print z_train 3.375 and z_test 3.0.',
    starter: `def dropout_forward(h, mask, p):
    # keep h[i] where mask[i] == 1, divide by p; 0 where mask[i] == 0
    return h

h = [2.0, 0.5, 1.5, 3.0, 1.0]
w = [0.5, -1.0, 0.2, 0.4, 1.0]
ht = dropout_forward(h, [1, 1, 0, 1, 1], 0.8)
print([round(x, 4) for x in ht])
print("z_train", round(sum(a * b for a, b in zip(w, ht)), 4))
print("z_test", round(sum(a * b for a, b in zip(w, h)), 4))`, input: '',
    tests: [['slide 9 example → [2.5, 0.625, 0, 3.75, 1.25]', 'all(abs(a - b) < 1e-9 for a, b in zip(dropout_forward([2.0, 0.5, 1.5, 3.0, 1.0], [1, 1, 0, 1, 1], 0.8), [2.5, 0.625, 0.0, 3.75, 1.25]))'], ['p = 0.5 doubles the survivors', 'dropout_forward([1.0, 3.0], [0, 1], 0.5) == [0.0, 6.0]'], ['p = 1 with every neuron kept changes nothing', 'dropout_forward([1.0, 2.0], [1, 1], 1.0) == [1.0, 2.0]'], ['prints z_train 3.375', /z_train 3\.375/]],
    hint: 'return [h[i] * mask[i] / p for i in range(len(h))]',
    sol: `def dropout_forward(h, mask, p):
    return [h[i] * mask[i] / p for i in range(len(h))]

h = [2.0, 0.5, 1.5, 3.0, 1.0]
w = [0.5, -1.0, 0.2, 0.4, 1.0]
ht = dropout_forward(h, [1, 1, 0, 1, 1], 0.8)
print([round(x, 4) for x in ht])
print("z_train", round(sum(a * b for a, b in zip(w, ht)), 4))
print("z_test", round(sum(a * b for a, b in zip(w, h)), 4))`,
    tg: { story: 'Training-la sila hidden neurons-a random-aa off panni, meedhiya scale up pannunga.', task: 'h[i]·mask[i]/p-oda pudhu list return pannura <code>dropout_forward(h, mask, p)</code> complete pannunga. Program slide 9 example use pannum; z_train 3.375, z_test 3.0 print aaganum.', plan: 'Ovvoru i-kkum h[i]-a mask[i]-aal multiply panni p-aal divide; list comprehension.', hint: 'return [h[i] * mask[i] / p for i in range(len(h))]' } },

  { label: 'Challenge', title: 'Early stopping with patience', story: 'Training costs money on a cloud GPU. Stop as soon as the validation loss has not improved for a while, and remember the best epoch.',
    task: 'Complete <code>early_stopping(val, patience)</code>: go through the validation losses (epochs numbered from 1), and return <code>(stop_epoch, best_epoch)</code>, where stop_epoch is the epoch at which the wait counter reaches <code>patience</code>, or <code>len(val)</code> if that never happens.',
    starter: `def early_stopping(val, patience):
    # keep best, best_epoch and wait; reset wait on every improvement
    return len(val), 0

val = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65]
print(early_stopping(val, 3))
print(early_stopping(val, 2))`, input: '',
    tests: [['slide 7, patience 3 → (9, 6)', 'early_stopping([0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65], 3) == (9, 6)'], ['a later best resets the wait → (6, 4)', 'early_stopping([0.5, 0.4, 0.42, 0.39, 0.41, 0.43, 0.44], 2) == (6, 4)'], ['never stops → (3, 3)', 'early_stopping([0.9, 0.8, 0.7], 2) == (3, 3)'], ['prints (8, 6) for patience 2', /\(8, 6\)/]],
    hint: 'best = float("inf"); for epoch, loss in enumerate(val, start=1): if loss < best: best, best_epoch, wait = loss, epoch, 0 else: wait += 1; if wait == patience: return epoch, best_epoch. After the loop: return len(val), best_epoch.',
    sol: `def early_stopping(val, patience):
    best, best_epoch, wait = float("inf"), 0, 0
    for epoch, loss in enumerate(val, start=1):
        if loss < best:
            best, best_epoch, wait = loss, epoch, 0
        else:
            wait += 1
            if wait == patience:
                return epoch, best_epoch
    return len(val), best_epoch

val = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65]
print(early_stopping(val, 3))
print(early_stopping(val, 2))`,
    tg: { story: 'Cloud GPU-la training-ku kaasu aagum. Validation loss konja neram improve aagalana udane nirutthi, best epoch-a nyaabagam vechukkonga.', task: '<code>early_stopping(val, patience)</code> complete pannunga: validation losses vazhiya ponga (epochs 1-la irundhu), <code>(stop_epoch, best_epoch)</code> return pannunga; stop_epoch = wait counter <code>patience</code>-a thodura epoch, illaati <code>len(val)</code>.', plan: '1) best = infinity, wait = 0. 2) enumerate(val, start=1). 3) Improve-na best, best_epoch update, wait = 0. 4) Illaati wait + 1; wait == patience-na return. 5) Loop mudinja return len(val), best_epoch.', hint: 'best = float("inf"); enumerate(val, start=1); improve-na wait = 0, illaati wait += 1, wait == patience-na return epoch, best_epoch.' } },

  { label: 'Challenge', title: 'Bias², variance and noise', story: 'You trained the same architecture on five resampled datasets. Which part of the error should you attack?',
    task: 'Complete <code>bias_variance(preds, y, noise)</code> that returns <code>(bias2, var, total)</code>: bias² = (mean − y)², var = mean squared distance from the mean (÷ n), total = bias2 + var + noise. The program prints the three models of slide 5.',
    starter: `def bias_variance(preds, y, noise):
    # mean, bias2 = (mean - y) ** 2, var = average of (p - mean) ** 2
    return 0.0, 0.0, noise

models = {"simple": [3.8, 4.0, 4.2, 3.9, 4.1],
          "medium": [4.7, 5.1, 4.8, 5.0, 4.9],
          "complex": [6.5, 3.2, 5.9, 4.1, 5.3]}
for name, preds in models.items():
    b2, v, tot = bias_variance(preds, 5.0, 0.25)
    print(name, round(b2, 4), round(v, 4), round(tot, 4))`, input: '',
    tests: [['predictions 11, 13, 12, 12 at y = 10, noise 0.5 → (4, 0.5, 5.0)', 'all(abs(a - b) < 1e-9 for a, b in zip(bias_variance([11, 13, 12, 12], 10, 0.5), (4.0, 0.5, 5.0)))'], ['complex model → (0, 1.44, 1.69)', 'all(abs(a - b) < 1e-9 for a, b in zip(bias_variance([6.5, 3.2, 5.9, 4.1, 5.3], 5.0, 0.25), (0.0, 1.44, 1.69)))'], ['equal predictions have no variance', 'abs(bias_variance([7, 7, 7], 5, 0)[1]) < 1e-12'], ['prints medium 0.01 0.02 0.28', /medium 0\.01 0\.02 0\.28/]],
    hint: 'm = sum(preds) / len(preds); bias2 = (m - y) ** 2; var = sum((p - m) ** 2 for p in preds) / len(preds); return bias2, var, bias2 + var + noise',
    sol: `def bias_variance(preds, y, noise):
    m = sum(preds) / len(preds)
    bias2 = (m - y) ** 2
    var = sum((p - m) ** 2 for p in preds) / len(preds)
    return bias2, var, bias2 + var + noise

models = {"simple": [3.8, 4.0, 4.2, 3.9, 4.1],
          "medium": [4.7, 5.1, 4.8, 5.0, 4.9],
          "complex": [6.5, 3.2, 5.9, 4.1, 5.3]}
for name, preds in models.items():
    b2, v, tot = bias_variance(preds, 5.0, 0.25)
    print(name, round(b2, 4), round(v, 4), round(tot, 4))`,
    tg: { story: 'Adhe architecture-a anju resample panna datasets-la train panneenga. Error-la endha paguthiya thaakkanum?', task: '<code>(bias2, var, total)</code> return pannura <code>bias_variance(preds, y, noise)</code> complete pannunga: bias² = (mean − y)², var = mean-la irundhu mean squared distance (÷ n), total = bias2 + var + noise. Program slide 5-oda moonu models print pannum.', plan: 'Mean kandupidi, bias² = (mean − y)², var = squared distances-oda average, moonaiyum serthu total.', hint: 'm = sum(preds) / len(preds); bias2 = (m - y) ** 2; var = sum((p - m) ** 2 for p in preds) / len(preds); return bias2, var, bias2 + var + noise' } },

  { label: 'Real-world', title: 'k-fold cross-validation from scratch', story: 'Your college has only ten exam scores to evaluate a predictor. Do not waste any of them: let every score be in the validation fold exactly once.',
    task: 'Complete <code>k_fold_splits(n, k)</code>: split row numbers 0 … n − 1 into k equal consecutive folds (n is a multiple of k) and return a list of <code>(train_idx, val_idx)</code> pairs of lists. Then <code>cv_error(y, k)</code>: for every fold, predict the mean of the training scores, compute the MSE on the validation scores, and return the average of the k errors.',
    starter: `def k_fold_splits(n, k):
    # fold i holds rows i*size ... (i+1)*size - 1; the rest are training rows
    return [(list(range(n)), []) for i in range(k)]

def cv_error(y, k):
    return 0.0

y = [12, 15, 11, 18, 14, 16, 13, 17, 19, 15]
print(k_fold_splits(10, 5)[1])
print("CV error:", round(cv_error(y, 5), 3))`, input: '',
    tests: [['fold 2 of 10 rows in 5 folds', 'k_fold_splits(10, 5)[1] == ([0, 1, 4, 5, 6, 7, 8, 9], [2, 3])'], ['5 folds are returned', 'len(k_fold_splits(10, 5)) == 5'], ['cv_error([1, 2, 3, 4], 2) → 4.25', 'abs(cv_error([1, 2, 3, 4], 2) - 4.25) < 1e-9'], ['prints CV error: 6.731', /CV error: 6\.731/]],
    hint: 'size = n // k; val = list(range(i * size, (i + 1) * size)); train = [j for j in range(n) if j not in val]. In cv_error: pred = sum(y[j] for j in tr) / len(tr); mse = sum((y[j] - pred) ** 2 for j in va) / len(va).',
    sol: `def k_fold_splits(n, k):
    size = n // k
    splits = []
    for i in range(k):
        val = list(range(i * size, (i + 1) * size))
        train = [j for j in range(n) if j not in val]
        splits.append((train, val))
    return splits

def cv_error(y, k):
    errors = []
    for tr, va in k_fold_splits(len(y), k):
        pred = sum(y[j] for j in tr) / len(tr)
        errors.append(sum((y[j] - pred) ** 2 for j in va) / len(va))
    return sum(errors) / k

y = [12, 15, 11, 18, 14, 16, 13, 17, 19, 15]
print(k_fold_splits(10, 5)[1])
print("CV error:", round(cv_error(y, 5), 3))`,
    tg: { story: 'Unga college-la oru predictor-a evaluate panna pathu exam scores dhaan irukku. Edhaiyum waste pannaadheenga: ovvoru score-um sariyaa orey thadava validation fold-la irukkattum.', task: '<code>k_fold_splits(n, k)</code> complete pannunga: rows 0 … n − 1-a k samamaana thodarndha folds-aa pirichu (n k-oda multiple) <code>(train_idx, val_idx)</code> list pairs return pannunga. Appuram <code>cv_error(y, k)</code>: ovvoru fold-kkum training scores mean predict panni validation scores-la MSE, k errors-oda average return.', plan: '1) size = n // k. 2) Fold i: val = i*size … (i+1)*size − 1, matha rows train. 3) cv_error: ovvoru split-kkum train mean, val MSE. 4) Average.', hint: 'size = n // k; val = list(range(i * size, (i + 1) * size)); train = val-la illaadha rows. cv_error-la pred = train mean; mse = val-la (y − pred)²-oda average.' } },

  { label: 'Project', title: 'Choose the model capacity on a validation set', story: 'Put the whole topic together: fit models of growing capacity, measure training and validation error, and let the validation set choose. This is how every hyper-parameter (hidden units, λ, dropout p) is chosen in practice.',
    task: 'With numpy and the data given (slide 4), complete <code>errors(d)</code>: fit a degree-d polynomial to the training points with <code>np.polyfit</code> and return <code>(train_mse, val_mse)</code> as Python floats. Then <code>pick_degree(degrees)</code>: return the degree with the lowest <b>validation</b> MSE. The program prints the table and the chosen degree.',
    starter: PROJ_DATA + `
def errors(d):
    # c = np.polyfit(x_tr, y_tr, d); MSE with np.polyval on both sets
    return 0.0, 0.0

def pick_degree(degrees):
    return 1
` + PROJ_TAIL, input: '',
    tests: [['degree 3 validation MSE ≈ 0.019136', 'abs(errors(3)[1] - 0.019136) < 1e-5'], ['degree 1 training MSE ≈ 0.245123', 'abs(errors(1)[0] - 0.245123) < 1e-5'], ['pick_degree([1, 2]) → 2', 'pick_degree([1, 2]) == 2'], ['pick_degree([8, 9]) → 8', 'pick_degree([8, 9]) == 8'], ['pick_degree(range(1, 10)) → 4', 'pick_degree(range(1, 10)) == 4'], ['prints best degree: 4', /best degree: 4/]],
    hint: 'c = np.polyfit(x_tr, y_tr, d); tr = np.mean((np.polyval(c, x_tr) - y_tr) ** 2); va likewise on x_va, y_va; return float(tr), float(va). pick_degree: min(degrees, key=lambda d: errors(d)[1]).',
    sol: PROJ_DATA + `
def errors(d):
    c = np.polyfit(x_tr, y_tr, d)
    tr = np.mean((np.polyval(c, x_tr) - y_tr) ** 2)
    va = np.mean((np.polyval(c, x_va) - y_va) ** 2)
    return float(tr), float(va)

def pick_degree(degrees):
    return min(degrees, key=lambda d: errors(d)[1])
` + PROJ_TAIL,
    tg: { story: 'Mottha topic-aiyum serthu podunga: valarura capacity-oda models fit panni, training, validation error alandhu, validation set-a choose panna vidunga. Practice-la ovvoru hyper-parameter-um (hidden units, λ, dropout p) ippadi dhaan choose aagudhu.', task: 'numpy, kuduttha data (slide 4) vechu <code>errors(d)</code> complete pannunga: <code>np.polyfit</code>-aal training points-ku degree-d polynomial fit panni <code>(train_mse, val_mse)</code>-a Python floats-aa return pannunga. Appuram <code>pick_degree(degrees)</code>: kammiyaana <b>validation</b> MSE irukura degree return. Program table-um choose aana degree-um print pannum.', plan: '1) np.polyfit(x_tr, y_tr, d). 2) np.polyval rendu sets-layum, MSE. 3) float()-aa return. 4) pick_degree: min(..., key=validation error).', hint: 'c = np.polyfit(x_tr, y_tr, d); tr = np.mean((np.polyval(c, x_tr) - y_tr) ** 2); va adhe maadhiri; return float(tr), float(va). pick_degree: min(degrees, key=lambda d: errors(d)[1]).' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'A test loss that looks too good',
    story: 'Kumar trains a network for 12 epochs and saves the weights after every epoch. He wants to keep the epoch with the lowest <b>validation</b> loss (early stopping), and then report the test loss of that epoch once. The validation loss of slide 7 is lowest at epoch 6 (0.44), so the program should print epoch 6 and a test loss of 0.46. Run the code: it keeps epoch 8 and reports 0.43. That number looks good, but it is not honest.',
    task: 'Make <code>pick_epoch(val, test)</code> correct: it chooses the epoch (numbered from 1) with the lowest validation loss and returns <code>(epoch, test loss at that epoch)</code>. Change only the line that is wrong.',
    starter: `def pick_epoch(val, test):
    best = 0
    for i in range(1, len(val)):
        if test[i] < test[best]:
            best = i
    return best + 1, test[best]

val = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44,
       0.45, 0.47, 0.50, 0.54, 0.59, 0.65]
test = [0.96, 0.73, 0.59, 0.51, 0.47, 0.46,
        0.45, 0.43, 0.49, 0.53, 0.60, 0.66]
epoch, loss = pick_epoch(val, test)
print("keep the weights of epoch", epoch)
print("report the test loss:", loss)`, input: '',
    tests: [['slide 7 curves → epoch 6, test loss 0.46', '(lambda r: isinstance(r, tuple) and r[0] == 6 and abs(r[1] - 0.46) < 1e-9)(pick_epoch([0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, 0.59, 0.65], [0.96, 0.73, 0.59, 0.51, 0.47, 0.46, 0.45, 0.43, 0.49, 0.53, 0.60, 0.66]))'],
      ['other numbers: val [0.5, 0.3, 0.4], test [0.6, 0.5, 0.2] → (2, 0.5)', '(lambda r: isinstance(r, tuple) and r[0] == 2 and abs(r[1] - 0.5) < 1e-9)(pick_epoch([0.5, 0.3, 0.4], [0.6, 0.5, 0.2]))'],
      ['changing only the test losses never changes the chosen epoch', '(lambda a, b: isinstance(a, tuple) and isinstance(b, tuple) and a[0] == b[0] == 2)(pick_epoch([0.4, 0.2, 0.3], [1, 2, 3]), pick_epoch([0.4, 0.2, 0.3], [3, 2, 1]))'],
      ['the reported number is the test loss of the chosen epoch: (2, 0.7)', '(lambda r: isinstance(r, tuple) and r[0] == 2 and abs(r[1] - 0.7) < 1e-9)(pick_epoch([0.9, 0.1], [0.2, 0.7]))']],
    hint: 'Which list is allowed to make the choice? Only the validation losses; the test loss is only read at the end: if val[i] < val[best]:',
    sol: `def pick_epoch(val, test):
    best = 0
    for i in range(1, len(val)):
        if val[i] < val[best]:          # choose with validation only
            best = i
    return best + 1, test[best]

val = [0.95, 0.71, 0.56, 0.49, 0.46, 0.44,
       0.45, 0.47, 0.50, 0.54, 0.59, 0.65]
test = [0.96, 0.73, 0.59, 0.51, 0.47, 0.46,
        0.45, 0.43, 0.49, 0.53, 0.60, 0.66]
epoch, loss = pick_epoch(val, test)
print("keep the weights of epoch", epoch)
print("report the test loss:", loss)`,
    why: 'The code chose the epoch with the lowest <b>test</b> loss, so the test set was used to make a choice. Out of 12 test losses it simply picked the luckiest one (0.43 at epoch 8), and that number is too optimistic: on truly new data the network is expected to do worse. The validation set is there to make choices (the stopping epoch, h, λ, p); the test set is read <b>once</b>, at the end, to report an honest score. Here: choose epoch 6 with the validation loss, then report its test loss, 0.46. <b>Rule:</b> anything chosen with the test set turns it into a second validation set, and its score can no longer be trusted.',
    tg: { story: 'Kumar oru network-a 12 epochs train panni ovvoru epoch-kkum appuram weights-a save pannuraan. Kammiyaana <b>validation</b> loss irukura epoch-a vechukkanum (early stopping), appuram andha epoch-oda test loss-a orey thadava report pannanum. Slide 7 validation loss epoch 6-la kammi (0.44), so program epoch 6-um test loss 0.46-um print pannanum. Code-a run pannunga: adhu epoch 8-a vechukittu 0.43 report pannudhu. Andha number nallaa theriyudhu, aana nermaiyaanadhu illa.',
      task: '<code>pick_epoch(val, test)</code>-a sariyaakkunga: kammiyaana validation loss irukura epoch-a (1-la irundhu ennanum) choose panni <code>(epoch, andha epoch-oda test loss)</code> return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → print aana epoch-a slide 7 validation curve-oda compare pannunga → loop-la endha list choice pannudhu nu paarunga.',
      hint: 'Endha list choose panna allowed? Validation losses mattum dhaan; test loss kadaisila padikka mattum: if val[i] < val[best]:',
      why: 'Code kammiyaana <b>test</b> loss irukura epoch-a choose pannuchu, so test set oru choice panna use aachu. 12 test losses-la luck-aa kammiyaa irundha onna (epoch 8-la 0.43) eduthuchu; andha number romba optimistic: nijamaana pudhu data-la network idha vida mosamaa pannum. Choices panna (stopping epoch, h, λ, p) validation set; nermaiyaana score solla test set kadaisila <b>orey thadava</b> mattum. Inga: validation loss vechu epoch 6 choose panni, adhoda test loss 0.46 report pannunga. <b>Rule:</b> test set vechu edhaiyum choose pannaa adhu innoru validation set aagidum, adhoda score-a nambave mudiyaadhu.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /def dropout_forward/, no: /\/\s*p\b/, en: 'Inverted dropout <b>divides</b> the kept activations by p during training (<code>h * m / p</code>). Without it the next layer sees smaller sums in training than at test time.', tg: 'Inverted dropout training-la keep aana activations-a p-aal <b>divide</b> pannum (<code>h * m / p</code>). Adhu illaatti adutha layer training-la test-a vida chinna sums paarkum.' },
  { code: /g\s*-\s*lam\s*\*\s*w/, en: 'The decay term is <b>added</b> to the gradient: <code>w - lr * (g + lam * w)</code>. Subtracting it pushes weights away from zero.', tg: 'Decay term gradient-oda <b>add</b> aagum: <code>w - lr * (g + lam * w)</code>. Kazhicha weights zero-la irundhu thalli pogum.' },
  { code: /def l2_step/, no: /lam\s*\*\s*w|w\s*\*\s*lam/, en: 'Weight decay needs the term <b>λ·w</b> in the update; without it this is plain gradient descent.', tg: 'Weight decay-ku update-la <b>λ·w</b> term venum; adhu illaatti idhu plain gradient descent.' },
  { code: /wait\s*>\s*patience/, en: 'Stop when <code>wait == patience</code> (or <code>&gt;=</code>). With <code>&gt;</code> you train one epoch too many.', tg: '<code>wait == patience</code> (illa <code>&gt;=</code>) aana nirutthunga. <code>&gt;</code>-na oru epoch adhigama train aagum.' },
  { code: /def early_stopping/, no: /wait\s*=\s*0[^\n]*$|,\s*0\s*$/m, en: 'Reset <code>wait = 0</code> whenever the validation loss improves; otherwise one bump early on stops training too soon.', tg: 'Validation loss improve aagum podhellaam <code>wait = 0</code> reset pannunga; illaatti munnaadi oru bump training-a seekiram nirutthum.' },
  { code: /len\(\s*\w+\s*\)\s*-\s*1|ddof\s*=\s*1/, en: 'The bias–variance decomposition (and the k-fold "± std" in this lesson) divides by <b>n</b>, not n − 1.', tg: 'Bias–variance decomposition (indha lesson-la k-fold "± std"-um) <b>n</b>-aal divide pannum, n − 1 illa.' },
  { code: /def pick_degree/, no: /\[\s*1\s*\]/, en: 'Choose the degree by the <b>validation</b> error (<code>errors(d)[1]</code>). The training error always prefers the most complex model.', tg: '<b>Validation</b> error vechu degree choose pannunga (<code>errors(d)[1]</code>). Training error eppovum romba complex model-a dhaan choose pannum.' },
];

/* ---------- Exam prep ---------- */
const CO = 'CO5';
const EXAM = {
  partA: [
    { q: 'Define generalisation in a neural network.', co: CO, k: 'K1',
      a: `Generalisation is the ability of a trained network to give correct outputs for <b>new inputs</b> drawn from the same distribution but not seen during training. It is measured by the error on a held-out test set.`,
      tg: { q: 'Neural network-la generalisation define pannunga.', a: 'Training-la paarkaadha, adhe distribution-la irundhu varura pudhu inputs-ku sariyaana output kudukkura thiramai; test set error-aal alappom.' } },
    { q: 'Distinguish between training, validation and test sets.', co: CO, k: 'K1',
      a: `Training set: used to fit the weights. Validation set: used to choose hyper-parameters (hidden units, λ, p, epochs) and for early stopping. Test set: used once, at the end, to estimate the error on new data. Typical split 60/20/20 or 70/15/15.`,
      tg: { q: 'Training, validation, test sets vidhyaasam sollunga.', a: 'Training: weights fit. Validation: hyper-parameters, early stopping. Test: kadaisila orey thadava, pudhu data error.' } },
    { q: 'What is the generalisation gap? A model has training error 0.04 and test error 0.17; find the gap.', co: CO, k: 'K3',
      a: `Gap = test (or validation) error − training error = 0.17 − 0.04 = <b>0.13</b>. A large gap signals overfitting (high variance).`,
      tg: { q: 'Generalisation gap enna? Training error 0.04, test error 0.17; gap kandupidinga.', a: '0.17 − 0.04 = 0.13; periya gap = overfitting.' } },
    { q: 'Define underfitting and overfitting.', co: CO, k: 'K1',
      a: `Underfitting: the model is too simple; both training and test errors are high (high bias). Overfitting: the model fits the noise of the training data; training error is very low but test error is high (high variance).`,
      tg: { q: 'Underfitting, overfitting define pannunga.', a: 'Underfit: rendu errors-um adhigam (bias). Overfit: training error kammi, test error adhigam (variance).' } },
    { q: 'How do the training and validation errors behave as the model capacity increases?', co: CO, k: 'K2',
      a: `Training error decreases steadily (to zero when the model can interpolate). Validation error first decreases, reaches a minimum, then increases: a U-shaped curve. The best capacity is at the minimum of the validation error (degree 4 in the lesson: 0.015).`,
      tg: { q: 'Model capacity yera yera training, validation errors epdi maarum?', a: 'Training error kuraindhe pogum; validation U-shape; minimum-la best capacity.' } },
    { q: 'Write the bias–variance decomposition of the expected squared error.', co: CO, k: 'K1',
      a: `${T(R`E\big[(y - \hat f(x))^2\big] = \underbrace{(E[\hat f(x)] - f(x))^2}_{\text{Bias}^2} + \underbrace{E\big[(\hat f(x) - E[\hat f(x)])^2\big]}_{\text{Variance}} + \sigma^2`)}; σ² is the irreducible noise.`,
      tg: { q: 'Expected squared error-oda bias–variance decomposition ezhudhunga.', a: 'Bias² + Variance + σ² (irreducible noise).' } },
    { q: 'Predictions 11, 13, 12, 12 at a point with true value 10 and noise σ² = 0.5. Find bias², variance and the expected error.', co: CO, k: 'K3',
      a: `f̄ = 12; bias² = (12 − 10)² = 4; variance = (1 + 1 + 0 + 0)/4 = 0.5; E = 4 + 0.5 + 0.5 = <b>5.0</b>.`,
      tg: { q: 'Unmai 10, noise 0.5 irukura point-la predictions 11, 13, 12, 12. Bias², variance, expected error kandupidinga.', a: 'f̄ = 12, bias² 4, variance 0.5, E = 5.0.' } },
    { q: 'What is meant by model capacity? How is it controlled in a feed-forward network?', co: CO, k: 'K2',
      a: `Capacity is the range of functions a model can represent. In a feed-forward network it grows with the number of hidden layers, hidden units and weights (a 10-32-3 net has 451 parameters); it is effectively reduced by weight decay, dropout and early stopping.`,
      tg: { q: 'Model capacity na enna? Feed-forward network-la epdi control pannuvom?', a: 'Represent panna mudiyura functions range; layers, hidden units, weights-oda yerum; regularisation kuraikkum.' } },
    { q: 'What is a learning curve? How does it show high bias and high variance?', co: CO, k: 'K2',
      a: `A plot of training and validation error against training-set size (or epochs). High bias: both curves converge to a <b>high</b> error with a small gap; more data does not help. High variance: low training error and a <b>large gap</b> that shrinks as more data is added.`,
      tg: { q: 'Learning curve na enna? High bias, high variance-a epdi kaattum?', a: 'Bias: rendum adhiga error-la serum. Variance: periya gap, data serkka serkka kuraiyum.' } },
    { q: 'What is early stopping? What is "patience"?', co: CO, k: 'K1',
      a: `Early stopping monitors the validation loss during training and stops when it has not improved for <b>patience</b> consecutive epochs; the weights from the best epoch are restored. Patience is the number of non-improving epochs allowed.`,
      tg: { q: 'Early stopping enna? "Patience" enna?', a: 'Validation loss patience epochs improve aagalana nirutthi best epoch weights thirumba edukkum.' } },
    { q: 'Validation losses 0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, … with patience 3. At which epoch does training stop and which weights are kept?', co: CO, k: 'K3',
      a: `Best 0.44 at epoch 6; epochs 7, 8, 9 do not improve (wait = 1, 2, 3), so training stops at <b>epoch 9</b> and the weights of <b>epoch 6</b> are restored.`,
      tg: { q: 'Validation losses 0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, …, patience 3. Enga nikkum, endha weights?', a: 'Best epoch 6 (0.44); 7, 8, 9 wait 1, 2, 3 → epoch 9-la stop, epoch 6 weights.' } },
    { q: 'Write the weight-update rule with L2 weight decay. Compute one step for w = 1.5, g = 0.2, η = 0.1, λ = 0.05.', co: CO, k: 'K3',
      a: `${T(R`w \leftarrow w - \eta\,(g + \lambda w) = (1 - \eta\lambda)w - \eta g`)}. w = 1.5 − 0.1(0.2 + 0.075) = <b>1.4725</b> (plain GD: 1.48).`,
      tg: { q: 'L2 weight decay-oda update rule ezhudhi w = 1.5, g = 0.2, η = 0.1, λ = 0.05-ku oru step podunga.', a: 'w − η(g + λw) = 1.5 − 0.0275 = 1.4725.' } },
    { q: 'Compare L1 and L2 regularisation.', co: CO, k: 'K2',
      a: `L2 adds ${T(R`\frac{\lambda}{2}\sum w^2`)}; gradient λw; shrinks all weights proportionally, rarely to exactly zero. L1 adds ${T(R`\lambda\sum |w|`)}; gradient λ·sign(w); subtracts a constant, drives many weights to <b>exactly zero</b> (sparse model, feature selection).`,
      tg: { q: 'L1, L2 regularisation compare pannunga.', a: 'L2: λw, ellaam proportional-aa surungum. L1: λ·sign(w), neraya weights sariyaa zero (sparse).' } },
    { q: 'What is dropout? Why is it called "inverted" dropout when we divide by p?', co: CO, k: 'K2',
      a: `During training each hidden neuron is kept with probability p (dropped with 1 − p) independently at every step; the network cannot rely on any single neuron. In inverted dropout the kept activations are divided by p during training, so ${T(R`E[\tilde h] = h`)} and nothing has to be changed at test time (all neurons used, no scaling).`,
      tg: { q: 'Dropout enna? p-aal divide panna yen "inverted" dropout?', a: 'Training-la neuron p probability-la keep; keep aanadha p-aal divide, so test-la edhuvum maatha vendaam.' } },
    { q: 'p = 0.8, h = (2.0, 0.5, 1.5, 3.0, 1.0), mask (1, 1, 0, 1, 1). Write the activations passed on during training.', co: CO, k: 'K3',
      a: `h̃ = h ⊙ m / 0.8 = (<b>2.5, 0.625, 0, 3.75, 1.25</b>).`,
      tg: { q: 'p = 0.8, h = (2.0, 0.5, 1.5, 3.0, 1.0), mask (1, 1, 0, 1, 1). Training-la anuppura activations ezhudhunga.', a: '(2.5, 0.625, 0, 3.75, 1.25).' } },
    { q: 'What is data augmentation? Give two examples for images.', co: CO, k: 'K1',
      a: `Creating extra training examples by applying label-preserving transformations to existing ones, which increases the effective dataset size and reduces variance. Images: horizontal flip, small rotation, crop/shift, brightness change, adding small noise.`,
      tg: { q: 'Data augmentation enna? Images-ku rendu examples.', a: 'Label maaraadha transformations-aal pudhu examples: flip, rotation, crop, brightness, noise.' } },
    { q: 'Explain k-fold cross-validation.', co: CO, k: 'K2',
      a: `Split the data into k equal folds. For i = 1 … k: train on the other k − 1 folds and evaluate on fold i. The CV error is the average of the k errors; every example is used for validation exactly once. k = 5 or 10 is common; report mean ± std.`,
      tg: { q: 'k-fold cross-validation explain pannunga.', a: 'k folds; ovvonnaiyum orey thadava validation, matha k − 1-la train; k errors average.' } },
    { q: '5-fold CV accuracies are 0.82, 0.78, 0.85, 0.80, 0.75. Report the mean and the standard deviation (÷ k).', co: CO, k: 'K3',
      a: `Mean = 4.0/5 = <b>0.80</b>; variance = (0.0004 + 0.0004 + 0.0025 + 0 + 0.0025)/5 = 0.00116; std = <b>0.034</b>. Report 0.80 ± 0.034.`,
      tg: { q: '5-fold CV accuracies 0.82, 0.78, 0.85, 0.80, 0.75. Mean, standard deviation (÷ k) sollunga.', a: 'Mean 0.80, std 0.034.' } },
    { q: 'How does adding noise to the inputs act as a regulariser?', co: CO, k: 'K2',
      a: `Training on ${T(R`x + \varepsilon`)} with small random ε forces the network to give similar outputs for nearby inputs, i.e. a smooth function. For a linear model with noise variance σ², it is equivalent to L2 weight decay with penalty ${T(R`\sigma^2 \sum w^2`)} (Bishop).`,
      tg: { q: 'Inputs-la noise serkradhu epdi regulariser-aa velai seiyyum?', a: 'Pakkathula irukura inputs-ku orey maadhiri output → smooth function; linear model-ku L2 weight decay-ku samam.' } },
    { q: 'Why does averaging an ensemble of networks improve generalisation?', co: CO, k: 'K2',
      a: `Bias is unchanged by averaging, but if the K members make independent errors with variance σ², the average has variance ${T(R`\sigma^2/K`)} (1.44/5 = 0.288 in the lesson). Different initialisations, data samples (bagging) or architectures give diverse members.`,
      tg: { q: 'Networks ensemble-a average panna yen generalisation improve aagum?', a: 'Bias maaradhu, aana independent errors-na variance σ²/K-aa kuraiyum.' } },
  ],
  partB: [
    { q: 'Explain the concept of generalisation in neural networks. Discuss underfitting and overfitting with the help of training and validation error curves, and illustrate with polynomials of degree 1, 3 and 9 fitted to 10 noisy points.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> correct outputs on unseen inputs from the same distribution; measured on a test set; gap = test − training error.</li>
        <li><b>Three sets</b> <span class="mk">2 marks</span> training (fit weights), validation (hyper-parameters, early stopping), test (final estimate, used once).</li>
        <li><b>Underfitting / overfitting</b> <span class="mk">3 marks</span> high bias: both errors high; high variance: training error low, large gap. Sketch the U-shaped validation curve against capacity.</li>
        <li><b>Polynomial illustration</b> <span class="mk">4 marks</span> degree 1: train 0.245, val 0.194 (underfit); degree 3: 0.034, 0.019 (good); degree 9: 0.000, 0.143 (10 weights interpolate 10 points: overfit). Best degree on validation: 4 (0.015).</li>
        <li><b>Cures</b> <span class="mk">2 marks</span> more data, augmentation, weight decay, dropout, early stopping, ensembles; choose capacity on the validation set.</li></ol>`,
      tg: { q: 'Generalisation, underfitting, overfitting-a error curves, degree 1, 3, 9 polynomials vechu explain pannunga.', a: 'Plan: definition → moonu sets → U-curve → polynomial numbers → cures.' } },
    { q: 'Derive (or state and explain) the bias–variance decomposition of the expected squared error. Using predictions from five training sets, compare a simple (3.8, 4.0, 4.2, 3.9, 4.1), a medium (4.7, 5.1, 4.8, 5.0, 4.9) and a complex (6.5, 3.2, 5.9, 4.1, 5.3) model at a point with true value 5 and noise 0.25.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> ${T(R`y = f(x) + \varepsilon`)}, ${T(R`E[\varepsilon] = 0`)}, ${T(R`\text{Var}(\varepsilon) = \sigma^2`)}; ${T(R`\hat f`)} depends on the random training set; ${T(R`\bar f = E[\hat f]`)}.</li>
        <li><b>Derivation</b> <span class="mk">4 marks</span> add and subtract ${T(R`\bar f`)}; cross terms vanish because ${T(R`E[\hat f - \bar f] = 0`)} and ε is independent: ${T(R`E[(y-\hat f)^2] = (\bar f - f)^2 + E[(\hat f - \bar f)^2] + \sigma^2`)}.</li>
        <li><b>Numbers</b> <span class="mk">5 marks</span> simple: f̄ = 4.0, bias² 1, var 0.02, E 1.27; medium: f̄ = 4.9, 0.01, 0.02, <b>0.28</b>; complex: f̄ = 5.0, 0, 1.44, 1.69.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> simple = high bias, complex = high variance, medium best; trade-off as capacity grows.</li></ol>`,
      tg: { q: 'Bias–variance decomposition derive panni simple, medium, complex models-ku numbers podunga.', a: 'Plan: set-up → add/subtract f̄ → 1.27, 0.28, 1.69 → trade-off.' } },
    { q: 'Explain the bias–variance trade-off and its relation to model capacity. How would you use learning curves to decide whether to collect more data or to increase the model size?', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Trade-off</b> <span class="mk">3 marks</span> as capacity grows bias² falls and variance rises; total error is U-shaped; the optimum balances them.</li>
        <li><b>Capacity</b> <span class="mk">3 marks</span> layers, hidden units, parameters ((n_in + 1)h + (h + 1)n_out); effective capacity reduced by regularisation and early stopping.</li>
        <li><b>Learning curves</b> <span class="mk">4 marks</span> plot errors against training-set size. High bias: both curves flat at a high error, small gap → bigger model / better features, more data will not help. High variance: big gap that narrows with more data → collect data, augment, regularise.</li>
        <li><b>Diagram</b> <span class="mk">3 marks</span> sketches of the U-curve and the two learning-curve shapes.</li></ol>`,
      tg: { q: 'Bias–variance trade-off, capacity, learning curves vechu data vs model size mudivu explain pannunga.', a: 'Plan: trade-off → capacity → learning curves rendu shapes → diagrams.' } },
    { q: 'Explain early stopping as a regularisation method. With training losses 0.90, 0.62, 0.45, 0.36, 0.30, 0.26, 0.23, 0.21, 0.19, … and validation losses 0.95, 0.71, 0.56, 0.49, 0.46, 0.44, 0.45, 0.47, 0.50, 0.54, …, trace the algorithm for patience 2 and 3.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">3 marks</span> training loss keeps falling, validation loss turns up once the network starts fitting noise; stop near the validation minimum. Weights stay closer to their small initial values: similar to L2 weight decay.</li>
        <li><b>Algorithm</b> <span class="mk">3 marks</span> best = ∞, wait = 0; after each epoch: if val < best → save weights, wait = 0, else wait += 1; if wait = patience → stop and restore.</li>
        <li><b>Trace</b> <span class="mk">5 marks</span> epochs 1–6 improve (best 0.44 at 6). Patience 3: wait 1, 2, 3 at epochs 7, 8, 9 → stop at <b>9</b>, keep 6. Patience 2: stop at <b>8</b>, keep 6.</li>
        <li><b>Choice of patience</b> <span class="mk">2 marks</span> too small stops on noise; too large wastes epochs (best weights are still restored).</li></ol>`,
      tg: { q: 'Early stopping-a regularisation-aa explain panni patience 2, 3-ku trace pannunga.', a: 'Plan: idea → algorithm → trace (9, 6) and (8, 6) → patience choice.' } },
    { q: 'Explain L2 weight decay and L1 regularisation. Derive the update rule with weight decay and show three steps for E(w) = (w − 1)², w(0) = 3, η = 0.1, λ = 0.5, compared with plain gradient descent.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Penalised error</b> <span class="mk">2 marks</span> ${T(R`\tilde E = E + \frac{\lambda}{2}\sum w^2`)}; L1: ${T(R`E + \lambda\sum|w|`)}.</li>
        <li><b>Update</b> <span class="mk">3 marks</span> ${T(R`\nabla\tilde E = g + \lambda w \Rightarrow w \leftarrow (1-\eta\lambda)w - \eta g`)}: each step multiplies the weight by (1 − ηλ), hence "decay". L1: ${T(R`w \leftarrow w - \eta(g + \lambda\,\text{sign}(w))`)}.</li>
        <li><b>Numbers</b> <span class="mk">5 marks</span> plain: 2.6, 2.28, 2.024 → 1. Decay: g = 5.5 → 2.45; g = 4.125 → 2.0375; g = 3.09375 → 1.7281; settles at 2/(2 + λ) = <b>0.8</b>.</li>
        <li><b>Effect</b> <span class="mk">3 marks</span> smaller weights → smoother function, lower variance; L1 gives sparse weights; λ chosen on validation (ridge example: λ ≈ 10⁻⁴ gives val 0.012 vs 0.143).</li></ol>`,
      tg: { q: 'L2 weight decay, L1 explain panni update rule derive panni moonu steps podunga.', a: 'Plan: penalty → update (1 − ηλ)w − ηg → 2.45, 2.0375, 1.7281 → 0.8 → effect.' } },
    { q: 'What is dropout? Explain training and test-time behaviour, inverted dropout and why dropout reduces overfitting. Work out the example h = (2.0, 0.5, 1.5, 3.0, 1.0), p = 0.8, mask (1, 1, 0, 1, 1), weights (0.5, −1, 0.2, 0.4, 1).', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Training</b> <span class="mk">3 marks</span> each step samples ${T(R`m_j \sim \text{Bernoulli}(p)`)}; ${T(R`\tilde h = h \odot m / p`)}; only the kept units are updated.</li>
        <li><b>Test</b> <span class="mk">2 marks</span> all units, no mask; inverted scaling makes ${T(R`E[\tilde h] = h`)} so no change is needed (classic dropout instead multiplies weights by p at test time).</li>
        <li><b>Why it works</b> <span class="mk">3 marks</span> prevents co-adaptation; trains an implicit ensemble of ${T(R`2^n`)} thinned networks that share weights; adds noise.</li>
        <li><b>Example</b> <span class="mk">5 marks</span> h̃ = (2.5, 0.625, 0, 3.75, 1.25); z_train = 1.25 − 0.625 + 1.5 + 1.25 = <b>3.375</b>; z_test = 1 − 0.5 + 0.3 + 1.2 + 1 = <b>3.0</b>; average over all 32 masks = 3.0.</li></ol>`,
      tg: { q: 'Dropout training, test, inverted, yen velai seiyyudhu, example kanakku.', a: 'Plan: mask/p → test no change → ensemble → 3.375 vs 3.0.' } },
    { q: 'Explain k-fold cross-validation and its use in model selection. Perform 5-fold CV on the scores 12, 15, 11, 18, 14, 16, 13, 17, 19, 15 for the mean predictor.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Procedure</b> <span class="mk">3 marks</span> k folds; train on k − 1, validate on 1; average; every point validated once; k = 5, 10; leave-one-out when k = n.</li>
        <li><b>Model selection</b> <span class="mk">3 marks</span> compute CV error for each candidate (hidden units, λ, p), pick the lowest, retrain on all training data, evaluate once on the test set.</li>
        <li><b>Computation</b> <span class="mk">5 marks</span> fold predictions 15.375, 15.125, 15.0, 15.0, 14.5; fold MSEs 5.766, 12.641, 1.0, 4.0, 10.25; CV error = 33.656/5 = <b>6.731</b>.</li>
        <li><b>Pros / cons</b> <span class="mk">2 marks</span> uses all data, lower-variance estimate; k times the cost.</li></ol>`,
      tg: { q: 'k-fold CV, model selection explain panni 10 scores-ku 5-fold CV pannunga.', a: 'Plan: procedure → selection → 5 fold errors → 6.731 → pros/cons.' } },
    { q: 'Discuss data augmentation, noise injection and ensembles as methods to improve generalisation. Explain why averaging K independent models reduces the variance by a factor K.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Augmentation</b> <span class="mk">3 marks</span> label-preserving transformations (flip, rotate, crop, colour, time-shift for audio, synonym swap for text); more effective data, lower variance.</li>
        <li><b>Noise injection</b> <span class="mk">3 marks</span> noise on inputs (≈ L2 penalty σ²Σw² for linear models), on hidden units (dropout is multiplicative noise), on weights, label smoothing.</li>
        <li><b>Ensembles</b> <span class="mk">3 marks</span> different initialisations, bagging, different architectures; average (regression) or vote (classification).</li>
        <li><b>Variance proof</b> <span class="mk">4 marks</span> ${T(R`\text{Var}\Big(\frac{1}{K}\sum_k \hat f_k\Big) = \frac{1}{K^2}\sum_k \text{Var}(\hat f_k) = \frac{\sigma^2}{K}`)} for independent errors; with correlation ρ: ${T(R`\rho\sigma^2 + \frac{1-\rho}{K}\sigma^2`)}. Example: 1.44/5 = 0.288.</li></ol>`,
      tg: { q: 'Data augmentation, noise injection, ensembles; K models average variance-a K madangu kuraikkum nu proof.', a: 'Plan: augmentation → noise → ensembles → σ²/K proof.' } },
    { q: 'You train a feed-forward network and find training accuracy 99 % and validation accuracy 72 %. Describe step by step how you would diagnose and fix the problem using the techniques of this unit.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Diagnosis</b> <span class="mk">3 marks</span> gap 27 % with near-perfect training → high variance (overfitting). Check data leakage, distribution shift between sets, learning curves.</li>
        <li><b>Data</b> <span class="mk">2 marks</span> collect more data, augmentation.</li>
        <li><b>Regularise</b> <span class="mk">4 marks</span> L2 weight decay (search λ on a log scale), dropout (p = 0.5–0.8 on hidden layers), early stopping with patience, smaller network.</li>
        <li><b>Select</b> <span class="mk">2 marks</span> compare settings by k-fold CV / validation error; ensemble the best few.</li>
        <li><b>Confirm</b> <span class="mk">2 marks</span> final single evaluation on the untouched test set; report gap.</li></ol>`,
      tg: { q: 'Training 99 %, validation 72 %. Diagnose panni fix panra steps sollunga.', a: 'Plan: high variance → data → regularise → select by CV → test once.' } },
    { q: 'Write a Python program (numpy) that fits polynomials of degree 1 to 9 to noisy training data, computes training and validation MSE, selects the degree by validation error, and plots the errors. How would you do the same for a neural network in scikit-learn?', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Data</b> <span class="mk">2 marks</span> <code>x_tr = np.arange(10)/10</code>, <code>y_tr = np.sin(2*np.pi*x_tr) + noise</code>; validation points in between.</li>
        <li><b>Fit and errors</b> <span class="mk">4 marks</span> <code>c = np.polyfit(x_tr, y_tr, d)</code>; <code>np.mean((np.polyval(c, x) - y) ** 2)</code> on both sets.</li>
        <li><b>Selection</b> <span class="mk">2 marks</span> <code>min(range(1, 10), key=lambda d: errors(d)[1])</code> → 4.</li>
        <li><b>Plot</b> <span class="mk">2 marks</span> <code>plt.plot(degrees, train)</code>, <code>plt.plot(degrees, val)</code>: U-shape.</li>
        <li><b>scikit-learn</b> <span class="mk">3 marks</span> <code>MLPRegressor(hidden_layer_sizes=(h,), alpha=λ, early_stopping=True, validation_fraction=0.2, n_iter_no_change=10)</code>; <code>GridSearchCV(..., {"hidden_layer_sizes": [...], "alpha": [1e-5, 1e-4, 1e-3]}, cv=5)</code>.</li></ol>`,
      tg: { q: 'Degree 1–9 polynomials fit panni validation-la degree choose pannura numpy program; sklearn-la network-ku epdi?', a: 'Plan: data → polyfit/MSE → min → plot → MLPRegressor alpha, early_stopping, GridSearchCV.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = title => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const box = (t, v, c, on) => `<div style="padding:8px 12px;border-radius:10px;border:2px solid ${c};background:${on ? c + '22' : '#fff'};text-align:center;min-width:84px"><div style="font-size:.8em;color:#667085">${t}</div><div style="font-family:var(--mono);font-weight:700">${v}</div></div>`;
const ptsTV = () => XT.map((x, i) => ({ x, y: YT[i], r: 4, color: '#2e44b8' })).concat(XV.map((x, i) => ({ x, y: YV[i], r: 3.5, color: '#d97706' })));
const ANIMS = {
  /* NEW WORDS: underfit, overfit. Degree 1, 3 and 9 on the same 10 points */
  fit(el){
    const f1 = fitD(1), f3 = fitD(3), f9 = fitD(9);
    const lines = [T(R`\text{data: } y = \sin 2\pi x + \text{noise},\ 10 \text{ train},\ 9 \text{ val}`), T(`d = 1:\\ E_{tr} = ${n3(f1.tr)},\\ E_{val} = ${n3(f1.va)}`), T(`d = 3:\\ E_{tr} = ${n3(f3.tr)},\\ E_{val} = ${n3(f3.va)}`), T(`d = 9:\\ E_{tr} = ${n3(f9.tr)},\\ E_{val} = ${n3(f9.va)}`), T(`\\text{gap}_9 = ${n3(f9.va - f9.tr)} \\gg \\text{gap}_3 = ${n3(f3.va - f3.tr)}`)];
    const plot = curves => host => MK.plot(host.querySelector('.mp'), { x: [0, 0.95], y: [-2, 2], w: 460, h: 270, xlabel: 'x', ylabel: 'y', fns: [{ f: truth, color: '#98a2b3', width: 1.5, dash: true }].concat(curves.map(([c, col, lab]) => ({ f: x => polyval(c, x), color: col, width: 2.6, label: lab }))), points: ptsTV() });
    const frames = [
      { pic: miniHost(L2s('blue: training, orange: validation, dashed: truth', 'blue: training, orange: validation, dashed: unmai')), after: plot([]), upto: 1, on: 0, vars: [lv('n_train', L2s('training points', 'training points'), '10', ''), lv('n_val', L2s('validation points', 'validation points'), '9', L2s('in between', 'naduvula'))], cap: ['Ten blue training points from sin(2πx) plus noise, and nine orange validation points the model never sees during fitting.', 'sin(2πx) + noise-la irundhu pathu blue training points, fit pannum podhu model paarkaadha onbadhu orange validation points.'] },
      { pic: miniHost(L2s('degree 1: a straight line', 'degree 1: neraana kodu')), after: plot([[f1.c, '#c9403a', 'd = 1']]), upto: 2, on: 1, vars: [lv(L2s('weights', 'weights'), '', '2', 'd + 1'), lv('E_train', '', n3(f1.tr), '', true), lv('E_val', '', n3(f1.va), '')], cap: [`A straight line cannot follow the wave: training error ${n3(f1.tr)} is already high. This is <b>underfitting</b> (high bias).`, `Neraana kodu wave-a follow panna mudiyaadhu: training error ${n3(f1.tr)} ae adhigam. Idhu <b>underfitting</b> (high bias).`] },
      { pic: miniHost(L2s('degree 3: follows the wave', 'degree 3: wave-a follow pannudhu')), after: plot([[f3.c, '#0f766e', 'd = 3']]), upto: 3, on: 2, vars: [lv(L2s('weights', 'weights'), '', '4', ''), lv('E_train', '', n3(f3.tr), ''), lv('E_val', '', n3(f3.va), '', true)], cap: [`Degree 3 follows the shape, not the noise: both errors are small (${n3(f3.tr)}, ${n3(f3.va)}). Good generalisation.`, `Degree 3 shape-a follow pannudhu, noise-a illa: rendu errors-um chinnadhu (${n3(f3.tr)}, ${n3(f3.va)}). Nalla generalisation.`] },
      { pic: miniHost(L2s('degree 9: through every training point', 'degree 9: ovvoru training point vazhiyavum')), after: plot([[f9.c, '#7c3aed', 'd = 9']]), upto: 4, on: 3, vars: [lv(L2s('weights', 'weights'), '', '10', L2s('= number of points', '= points ennikkai')), lv('E_train', '', n3(f9.tr), '', true), lv('E_val', '', n3(f9.va), '', true)], cap: [`Ten weights for ten points: the curve passes through every training point (error ${n3(f9.tr)}) but swings wildly between them; validation error ${n3(f9.va)}. This is <b>overfitting</b> (high variance).`, `Pathu points-ku pathu weights: curve ovvoru training point vazhiyavum pogudhu (error ${n3(f9.tr)}), aana naduvula aadudhu; validation error ${n3(f9.va)}. Idhu <b>overfitting</b> (high variance).`] },
      { pic: miniHost(L2s('all three together', 'moonum serndhu')), after: plot([[f1.c, '#c9403a', 'd = 1'], [f3.c, '#0f766e', 'd = 3'], [f9.c, '#7c3aed', 'd = 9']]), upto: 5, on: 4, vars: [lv('gap₁', '', n3(f1.va - f1.tr), ''), lv('gap₃', '', n3(f3.va - f3.tr), ''), lv('gap₉', '', n3(f9.va - f9.tr), '', true)], cap: ['Training error alone would pick degree 9. Only the validation error reveals that degree 3 (and degree 4, the best at 0.015) generalises.', 'Training error mattum paarthaa degree 9 choose aagum. Validation error dhaan degree 3 (best degree 4, 0.015) generalise aagudhu nu kaattum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: patience. Epoch by epoch with patience 3 */
  earlystop(el){
    const r = earlyStop(VAL, 3);
    const lines = [T(R`\text{best} = \infty,\ \text{wait} = 0,\ P = 3`), T(R`t = 1 \ldots 6:\ \text{new best each epoch} \Rightarrow E^{*} = 0.44,\ t^{*} = 6`), T(R`t = 7:\ 0.45 > 0.44 \Rightarrow \text{wait} = 1`), T(R`t = 8:\ 0.47 \Rightarrow \text{wait} = 2`), T(R`t = 9:\ 0.50 \Rightarrow \text{wait} = 3 = P \Rightarrow \text{stop}`), T(R`\text{restore weights of } t^{*} = 6`)];
    const curve = (upto, extra = {}) => host => MK.plot(host.querySelector('.mp'), { x: [1, 12], y: [0, 1], w: 460, h: 260, xlabel: 'epoch', ylabel: 'loss',
      segs: VAL.slice(1).flatMap((y, i) => i + 2 > upto ? [] : [{ x1: i + 1, y1: TRL[i], x2: i + 2, y2: TRL[i + 1], color: '#2e44b8', width: 2.2 }, { x1: i + 1, y1: VAL[i], x2: i + 2, y2: y, color: '#d97706', width: 2.4 }]),
      points: VAL.slice(0, upto).map((y, i) => ({ x: i + 1, y, r: 4, color: '#d97706' })).concat(extra.pts || []), vlines: extra.vl || [] });
    const best = { x: 6, y: 0.44, r: 8, color: '#0f766e', label: 'best: epoch 6' };
    const frames = [
      { pic: miniHost(L2s('blue: training loss, orange: validation loss', 'blue: training loss, orange: validation loss')), after: curve(1), upto: 1, on: 0, vars: [lv('best', L2s('lowest validation loss so far', 'ippo varaikkum kammiyaana val loss'), '∞', ''), lv('wait', L2s('epochs without improvement', 'improve aagaadha epochs'), '0', ''), lv('P', 'patience', '3', '')], cap: ['We watch the validation loss after every epoch, with patience P = 3.', 'Ovvoru epoch-ku appuram validation loss-a paarpom, patience P = 3.'] },
      { pic: miniHost(L2s('epochs 1–6: both losses fall', 'epochs 1–6: rendu losses-um kuraiyudhu')), after: curve(6, { pts: [best] }), upto: 2, on: 1, vars: [lv('best', '', '0.44', '0.95 → … → 0.44', true), lv('t*', L2s('best epoch', 'best epoch'), '6', ''), lv('wait', '', '0', L2s('reset each time', 'ovvoru thadavaiyum reset'))], cap: ['Epochs 1 to 6: every validation loss is a new best, so wait stays 0 and we save the weights each time. Best: 0.44 at epoch 6.', 'Epochs 1-la irundhu 6: ovvoru validation loss-um pudhu best, so wait 0, ovvoru thadavaiyum weights save. Best: epoch 6-la 0.44.'] },
      { pic: miniHost(L2s('epoch 7: validation goes up', 'epoch 7: validation yerudhu')), after: curve(7, { pts: [best] }), upto: 3, on: 2, vars: [lv('loss₇', '', '0.45', '> 0.44'), lv('wait', '', '1', '0 + 1', true)], cap: ['Epoch 7: training loss still falls (0.23), but validation rises to 0.45. No improvement: wait = 1.', 'Epoch 7: training loss innum kuraiyudhu (0.23), aana validation 0.45-ku yerudhu. Improvement illa: wait = 1.'] },
      { pic: miniHost(L2s('epoch 8', 'epoch 8')), after: curve(8, { pts: [best] }), upto: 4, on: 3, vars: [lv('loss₈', '', '0.47', ''), lv('wait', '', '2', '1 + 1', true)], cap: ['Epoch 8: 0.47, still worse than 0.44: wait = 2. (With patience 2 we would stop here.)', 'Epoch 8: 0.47, innum 0.44-a vida mosam: wait = 2. (Patience 2-na inga nikkum.)'] },
      { pic: miniHost(L2s('epoch 9: wait reaches the patience', 'epoch 9: wait patience-a thodudhu')), after: curve(9, { pts: [best], vl: [{ x: r.stop, color: '#c9403a', label: 'stop' }] }), upto: 5, on: 4, vars: [lv('loss₉', '', '0.50', ''), lv('wait', '', '3', '= P', true), lv(L2s('stop', 'stop'), '', String(r.stop), '', true)], cap: [`Epoch 9: 0.50, wait = 3 = patience. Training <b>stops at epoch ${r.stop}</b>; the gap between the curves was growing: the network had started to memorise.`, `Epoch 9: 0.50, wait = 3 = patience. Training <b>epoch ${r.stop}-la nikkudhu</b>; curves naduvula gap valarndhuchu: network memorise panna aarambichuchu.`] },
      { pic: miniHost(L2s('keep the weights of epoch 6', 'epoch 6 weights-a vechukkonga')), after: curve(9, { pts: [best], vl: [{ x: 6, color: '#0f766e', label: 'restore' }, { x: r.stop, color: '#c9403a', label: 'stop' }] }), upto: 6, on: 5, vars: [lv(L2s('kept epoch', 'vechukkura epoch'), '', String(r.bestEpoch), '', true), lv(L2s('val loss', 'val loss'), '', String(r.best), '')], cap: ['We restore the saved weights of epoch 6 (validation loss 0.44), not those of epoch 9. The epochs 7–9 were the price of patience.', 'Epoch 9 illa, epoch 6 save panna weights-a (validation loss 0.44) thirumba edukkurom. Epochs 7–9 patience-oda vilai.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: dropout. One forward pass with mask (1, 1, 0, 1, 1), p = 0.8 */
  dropout(el){
    const HT = DH.map((h, j) => h * DM[j] / DP);
    const lines = [T(R`h = (2.0,\ 0.5,\ 1.5,\ 3.0,\ 1.0),\ p = 0.8`), T(R`m = (1,\ 1,\ 0,\ 1,\ 1)`), T(R`\tilde h = h \odot m / 0.8 = (2.5,\ 0.625,\ 0,\ 3.75,\ 1.25)`), T(R`z_{\text{train}} = 1.25 - 0.625 + 0 + 1.5 + 1.25 = 3.375`), T(R`z_{\text{test}} = 1 - 0.5 + 0.3 + 1.2 + 1 = 3.0`), T(R`E[z_{\text{train}}] = 3.0 = z_{\text{test}}`)];
    const row = (vals, cols, on, ttl) => `<div class="lhead">${ttl}</div><div class="pickrow" style="gap:6px;flex-wrap:wrap">${vals.map((v, j) => box('h' + (j + 1), v, cols[j], on[j])).join('')}</div>`;
    const G = '#0f766e', Rr = '#c9403a', Gy = '#98a2b3';
    const frames = [
      { pic: row(DH.map(String), DH.map(() => '#2e44b8'), DH.map(() => true), L2s('hidden activations h', 'hidden activations h')), upto: 1, on: 0, vars: [lv('h', L2s('hidden layer output', 'hidden layer output'), '(2, 0.5, 1.5, 3, 1)', ''), lv('p', L2s('keep probability', 'keep probability'), '0.8', '')], cap: ['Five hidden neurons and their activations. Each is kept with probability p = 0.8 in this training step.', 'Anju hidden neurons, avanga activations. Indha training step-la ovvonnum p = 0.8 probability-la keep aagum.'] },
      { pic: row(DM.map((m, j) => m ? String(DH[j]) : '✕'), DM.map(m => m ? G : Rr), DM.map(m => !!m), L2s('random mask m', 'random mask m')), upto: 2, on: 1, vars: [lv('m', L2s('mask (0 = dropped)', 'mask (0 = drop)'), '(1, 1, 0, 1, 1)', L2s('random', 'random'), true)], cap: ['A random mask: neuron 3 is switched off for this step. Next step a different neuron may be dropped.', 'Random mask: indha step-la neuron 3 off. Adutha step vera neuron drop aagalaam.'] },
      { pic: row(HT.map(nn), DM.map(m => m ? G : Gy), DM.map(m => !!m), L2s('scaled survivors h̃ = h·m / p', 'scale aana meedhi h̃ = h·m / p')), upto: 3, on: 2, vars: [lv('1/p', L2s('scale factor', 'scale factor'), '1.25', '1 / 0.8'), lv('h̃', '', '(2.5, 0.625, 0, 3.75, 1.25)', 'h·m / 0.8', true)], cap: ['Inverted dropout: the survivors are divided by 0.8 (× 1.25), so that the expected sum is unchanged.', 'Inverted dropout: meedhi irukuradhu 0.8-aal divide (× 1.25), so expected sum maaradhu.'] },
      { pic: `<div class="pickrow" style="gap:8px">${box('z_train', '3.375', '#d97706', true)}</div>`, upto: 4, on: 3, vars: [lv('w', L2s('next-layer weights', 'adutha layer weights'), '(0.5, −1, 0.2, 0.4, 1)', ''), lv('z_train', '', '3.375', 'Σ w·h̃', true)], cap: ['The next neuron sums w·h̃: 1.25 − 0.625 + 0 + 1.5 + 1.25 = <b>3.375</b> in this training step.', 'Adutha neuron w·h̃-a sum pannum: 1.25 − 0.625 + 0 + 1.5 + 1.25 = <b>3.375</b> indha training step-la.'] },
      { pic: `<div class="pickrow" style="gap:8px">${box('z_train', '3.375', '#d97706', false)}${box('z_test', '3.0', G, true)}</div>`, upto: 5, on: 4, vars: [lv('z_test', L2s('all neurons, no scaling', 'ellaa neurons, scaling illa'), '3.0', 'Σ w·h', true)], cap: ['At test time every neuron is used and nothing is scaled: z = <b>3.0</b>.', 'Test nerathula ellaa neurons-um, scaling illa: z = <b>3.0</b>.'] },
      { pic: `<div class="pickrow" style="gap:8px">${box('E[z_train]', '3.0', G, true)}${box('z_test', '3.0', G, true)}</div>`, upto: 6, on: 5, vars: [lv(L2s('masks', 'masks'), '', '32', '2⁵'), lv('E[z_train]', L2s('average over all masks', 'ellaa masks average'), '3.0', 'Σ P(m) z(m)', true)], cap: ['One step gives 3.375, another a different value, but averaged over all 32 masks, each weighted by its probability P(m), the training output equals the test output, 3.0. Dropout trains many thinned networks at once and the test network averages them.', 'Oru step 3.375, innoru step vera value, aana ellaa 32 masks mela average panna training output = test output, 3.0. Dropout pala thinned networks-a orey nerathula train pannum; test network avangala average pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: PY_STOP line by line */
  codetrace(el){
    const code = PY_STOP.split('\n').map(esc);
    const L = { def: 0, init: 1, loop: 2, ifb: 3, setb: 4, els: 5, inc: 6, chk: 7, ret: 8, call: 11 };
    const V4 = [0.6, 0.5, 0.52, 0.55];
    const pic = (upto, bestE, out) => `<div class="pickrow" style="align-items:flex-start">${miniHost(L2s('validation losses', 'validation losses'))}<div><div class="lhead">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div></div>`;
    const plt = (upto, bestE) => host => MK.plot(host.querySelector('.mp'), { x: [0.5, 4.5], y: [0.4, 0.7], w: 320, h: 210, xlabel: 'epoch', ylabel: 'val loss', points: V4.slice(0, upto).map((y, i) => ({ x: i + 1, y, r: i + 1 === bestE ? 7 : 4, color: i + 1 === bestE ? '#0f766e' : '#d97706', label: String(y) })) });
    const V = (k, name, v, c, hot) => lv(k, name, v, c, hot);
    const f = (on, upto, bestE, vars, cap, out) => ({ on, pic: pic(upto, bestE, out), after: plt(upto, bestE), vars, cap });
    const frames = [
      f(L.def, 0, 0, [], ['<code>def early_stop(val, patience)</code> only <b>defines</b> the function. Nothing runs yet.', '<code>def early_stop(val, patience)</code> function-a <b>define</b> mattum pannudhu. Innum edhuvum odala.']),
      f(L.call, 0, 0, [V('val', L2s('validation losses', 'validation losses'), '[0.6, 0.5, 0.52, 0.55]', L2s('argument', 'argument')), V('patience', '', '2', '')], ['The call <code>early_stop([0.6, 0.5, 0.52, 0.55], 2)</code> jumps into the function.', '<code>early_stop([0.6, 0.5, 0.52, 0.55], 2)</code> call function-kulla pogudhu.']),
      f(L.init, 0, 0, [V('best', L2s('lowest loss so far', 'ippo varaikkum kammi loss'), '99.0', L2s('larger than any loss', 'endha loss-a vidavum periyadhu'), true), V('best_epoch', '', '0', ''), V('wait', '', '0', '')], ['<code>best, best_epoch, wait = 99.0, 0, 0</code>: best starts huge so epoch 1 is always an improvement.', '<code>best, best_epoch, wait = 99.0, 0, 0</code>: best romba periyadhaa start, so epoch 1 eppovum improvement.']),
      f(L.loop, 1, 0, [V('epoch, loss', '', '1, 0.6', 'enumerate(val, start=1)', true)], ['<code>enumerate(val, start=1)</code> gives epoch = <b>1</b>, loss = 0.6.', '<code>enumerate(val, start=1)</code> epoch = <b>1</b>, loss = 0.6 kudukkum.']),
      f(L.setb, 1, 1, [V('best', '', '0.6', '0.6 < 99.0', true), V('best_epoch', '', '1', ''), V('wait', '', '0', '')], ['0.6 < 99.0, so <code>best, best_epoch, wait = 0.6, 1, 0</code>.', '0.6 < 99.0, so <code>best, best_epoch, wait = 0.6, 1, 0</code>.']),
      f(L.setb, 2, 2, [V('epoch, loss', '', '2, 0.5', ''), V('best', '', '0.5', '0.5 < 0.6', true), V('best_epoch', '', '2', '', true), V('wait', '', '0', '')], ['Epoch 2: 0.5 < 0.6 is a new best: best = 0.5, best_epoch = <b>2</b>, wait = 0.', 'Epoch 2: 0.5 < 0.6 pudhu best: best = 0.5, best_epoch = <b>2</b>, wait = 0.']),
      f(L.inc, 3, 2, [V('epoch, loss', '', '3, 0.52', ''), V('wait', L2s('epochs without improvement', 'improve aagaadha epochs'), '1', '0.52 ≥ 0.5', true)], ['Epoch 3: 0.52 is not < 0.5, so the <code>else</code> branch: <code>wait += 1</code> → <b>1</b>.', 'Epoch 3: 0.52 < 0.5 illa, so <code>else</code>: <code>wait += 1</code> → <b>1</b>.']),
      f(L.chk, 3, 2, [V('wait == patience', '', 'False', '1 ≠ 2')], ['<code>if wait == patience</code>: 1 ≠ 2, keep training.', '<code>if wait == patience</code>: 1 ≠ 2, training thodarum.']),
      f(L.inc, 4, 2, [V('epoch, loss', '', '4, 0.55', ''), V('wait', '', '2', '1 + 1', true)], ['Epoch 4: 0.55 is worse again: wait = <b>2</b>.', 'Epoch 4: 0.55 thirumba mosam: wait = <b>2</b>.']),
      f(L.ret, 4, 2, [V('wait == patience', '', 'True', '2 == 2', true), V(L2s('returned', 'return'), '', '(4, 2)', 'epoch, best_epoch', true)], ['2 == 2: <code>return epoch, best_epoch</code> leaves the function at once with <b>(4, 2)</b>: stop at epoch 4, keep epoch 2.', '2 == 2: <code>return epoch, best_epoch</code> udane <b>(4, 2)</b>-oda veliya varum: epoch 4-la stop, epoch 2 vechukkum.']),
      f(L.call, 4, 2, [V(L2s('printed', 'print'), '', '(4, 2)', '', true)], ['<code>print</code> shows the tuple: <b>(4, 2)</b>. Line 9 (<code>return len(val), …</code>) is only reached if training never stops early.', '<code>print</code> tuple-a kaattum: <b>(4, 2)</b>. Line 9 (<code>return len(val), …</code>) training seekiram nikkalana mattum.'], '(4, 2)'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Generalisation gap', R`\text{gap} = E_{\text{test}} - E_{\text{train}}`, 'Large gap = overfitting; high training error = underfitting.'],
  ['Bias–variance decomposition', R`E[(y - \hat f)^2] = (\bar f - f)^2 + E[(\hat f - \bar f)^2] + \sigma^2`, 'Bias² (too simple) + variance (too flexible) + irreducible noise.'],
  ['Model capacity (one hidden layer)', R`P = (n_{\text{in}} + 1)\,h + (h + 1)\,n_{\text{out}}`, 'Parameters grow with hidden units; 10-32-3 has 451.'],
  ['Early stopping', R`\text{stop when } t - t^{*} = P;\ \text{keep } w(t^{*})`, 'Patience P epochs without validation improvement; restore the best weights.'],
  ['L2 weight decay', R`w \leftarrow w - \eta(g + \lambda w) = (1 - \eta\lambda)w - \eta g`, 'Shrinks every weight by (1 − ηλ) each step; λ chosen on validation.'],
  ['L1 regularisation', R`w \leftarrow w - \eta\,(g + \lambda\,\text{sign}(w))`, 'Constant pull towards zero: many weights become exactly zero.'],
  ['Inverted dropout', R`\tilde h_j = h_j m_j / p,\ \ m_j \sim \text{Bernoulli}(p),\ \ E[\tilde h_j] = h_j`, 'Drop units in training, divide survivors by p; test uses all units unchanged.'],
  ['k-fold CV and ensembles', R`E_{CV} = \frac{1}{k}\sum_{i=1}^{k} E_i,\qquad \text{Var}\Big(\frac{1}{K}\sum \hat f_k\Big) = \frac{\sigma^2}{K}`, 'Every point validated once; averaging K independent models divides the variance by K.'],
];
const PH_TG = {
  'Large gap = overfitting; high training error = underfitting.': `Periya gap = overfitting; training error adhigam = underfitting.`,
  'Bias² (too simple) + variance (too flexible) + irreducible noise.': `Bias² (romba simple) + variance (romba flexible) + kuraikka mudiyaadha noise.`,
  'Parameters grow with hidden units; 10-32-3 has 451.': `Hidden units-oda parameters yerum; 10-32-3-ku 451.`,
  'Patience P epochs without validation improvement; restore the best weights.': `Validation improve aagaama P epochs patience; best weights-a thirumba edunga.`,
  'Shrinks every weight by (1 − ηλ) each step; λ chosen on validation.': `Ovvoru step-um ovvoru weight-aiyum (1 − ηλ) madangu surukkum; λ validation-la choose.`,
  'Constant pull towards zero: many weights become exactly zero.': `Zero pakkam constant izhuppu: neraya weights sariyaa zero aagum.`,
  'Drop units in training, divide survivors by p; test uses all units unchanged.': `Training-la units drop, meedhiya p-aal divide; test-la ellaa units maatham illaama.`,
  'Every point validated once; averaging K independent models divides the variance by K.': `Ovvoru point-um orey thadava validate; K independent models average variance-a K-aal divide pannum.`,
};

LESSONS.push({
 num: 48, co: 'CO5', k: 'K3', title: 'Generalisation',
 sub: 'Tell underfitting from overfitting with training, validation and test error, decompose error into bias² + variance + noise, and apply early stopping, weight decay (L2/L1), dropout, data augmentation, noise injection, k-fold cross-validation and ensembles by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
