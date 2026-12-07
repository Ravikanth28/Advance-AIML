/* Topic 44 · Error metrics: MSE, CE, MCE (Unit V · Feed-forward neural network · CO5) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* short phrases (word meanings, symbol meanings, formula notes): ph(en, tg) returns en and remembers tg for the app */
const PH_TG = {};
const ph = (en, tg) => { PH_TG[en] = tg; return en; };
const phL = en => L2s(en, PH_TG[en]);   // a registered phrase as English + Thanglish text

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : 0;
const sig = z => 1 / (1 + Math.exp(-z));
const clip = (y, eps) => Math.min(Math.max(y, eps), 1 - eps);
const sqOne = (t, y) => (t - y) * (t - y);
const ceOne = (t, y, eps = 1e-15) => { const c = clip(y, eps); return -(t * Math.log(c) + (1 - t) * Math.log(1 - c)); };
const wrongOne = (t, y, th = 0.5) => ((y >= th ? 1 : 0) !== t ? 1 : 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* zone of one prediction from q = the probability given to what really happened */
const zoneQ = q => q >= 0.7 ? 'ok' : q >= 0.3 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
/* Kavitha's 6 rain forecasts (t = 1: it rained) and two other forecasters on the same days */
const T6 = [1, 1, 1, 0, 0, 0];
const KAV = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7];
const BABU = [0.99, 0.99, 0.01, 0.01, 0.01, 0.99];
const RAVI = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
const allMetrics = (t, y) => ({ mse: mean(t.map((ti, i) => sqOne(ti, y[i]))), ce: mean(t.map((ti, i) => ceOne(ti, y[i]))), mce: mean(t.map((ti, i) => wrongOne(ti, y[i]))) });
const MK_K = allMetrics(T6, KAV), MK_B = allMetrics(T6, BABU), MK_R = allMetrics(T6, RAVI);
/* the temperature forecasts (regression): target t and prediction y in °C */
const TT = [30, 32, 35, 28], TY = [29, 34, 33, 28];
/* 3-class weather classifier: confusion matrix (rows = actual, columns = predicted) over 50 days */
const CM3 = [[18, 2, 0], [3, 12, 3], [0, 2, 10]], CLS3 = ['Sunny', 'Cloudy', 'Rainy'];

const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
/* the 6-day table with every metric (used on the story slide, the comparison slide and the exam) */
const DAY_TABLE = (y, name) => `<table class="t mini"><tr><th>${L2s('Day', 'Naal')}</th><th>${L2s('Rained?', 'Mazhai?')} ${T('t')}</th><th>${escH(name)} ${T('y')}</th><th>${T('(t-y)^2')}</th><th>${T(R`-\ln q`)}</th><th>${L2s('call', 'call')} (${T(R`y \ge 0.5`)})</th><th>${L2s('wrong?', 'thappa?')}</th></tr>${T6.map((t, i) => { const q = t ? y[i] : 1 - y[i], w = wrongOne(t, y[i]); return `<tr><td>${i + 1}</td><td>${t ? L2s('yes', 'aamaa') + ' (1)' : L2s('no', 'illa') + ' (0)'}</td><td>${y[i]}</td><td>${f4(sqOne(t, y[i]))}</td><td>${f4(ceOne(t, y[i]))}</td><td>${y[i] >= 0.5 ? 1 : 0}</td><td style="color:${w ? 'var(--red)' : 'var(--acc)'}"><b>${w ? '✗' : '✓'}</b></td></tr>`; }).join('')}<tr><td colspan="3"><b>${L2s('mean over 6 days', '6 naal average')}</b></td><td><b>${f3(allMetrics(T6, y).mse)}</b></td><td><b>${f3(allMetrics(T6, y).ce)}</b></td><td></td><td><b>${Math.round(allMetrics(T6, y).mce * 6)}/6 = ${f3(allMetrics(T6, y).mce)}</b></td></tr></table>`;
const JUDGE_TABLE = `<table class="t mini"><tr><th>${L2s('Forecaster', 'Forecaster')}</th><th>${L2s('Judge 1: squared miss (MSE)', 'Judge 1: squared miss (MSE)')}</th><th>${L2s('Judge 2: surprise (CE)', 'Judge 2: surprise (CE)')}</th><th>${L2s('Judge 3: wrong calls (MCE)', 'Judge 3: thappu calls (MCE)')}</th></tr>
  <tr><td><b>Kavitha</b> (0.9, 0.6, 0.2, 0.1, 0.4, 0.7)</td><td>${f3(MK_K.mse)}</td><td>${f3(MK_K.ce)}</td><td>${f3(MK_K.mce)}</td></tr>
  <tr><td><b>Babu</b> (0.99, 0.99, 0.01, 0.01, 0.01, 0.99)</td><td>${f3(MK_B.mse)}</td><td style="color:var(--red)"><b>${f3(MK_B.ce)}</b></td><td>${f3(MK_B.mce)}</td></tr>
  <tr><td><b>Ravi</b> (${L2s('always 0.5', 'eppovum 0.5')})</td><td>${f3(MK_R.mse)}</td><td>${f3(MK_R.ce)}</td><td style="color:var(--red)"><b>${f3(MK_R.mce)}</b></td></tr></table>`;
const TEMP_TABLE = `<table class="t mini"><tr><th>${L2s('Day', 'Naal')}</th><th>${L2s('actual', 'actual')} ${T('t')} (°C)</th><th>${L2s('forecast', 'forecast')} ${T('y')} (°C)</th><th>${L2s('error', 'error')} ${T('e = t - y')}</th><th>${T('e^2')}</th><th>${T('|e|')}</th></tr>${TT.map((t, i) => `<tr><td>${i + 1}</td><td>${t}</td><td>${TY[i]}</td><td>${t - TY[i]}</td><td>${(t - TY[i]) ** 2}</td><td>${Math.abs(t - TY[i])}</td></tr>`).join('')}<tr><td colspan="4"><b>${L2s('sum', 'mottham')}</b></td><td><b>9</b></td><td><b>5</b></td></tr></table>`;
const CM_TABLE = cm => `<table class="t mini"><tr><th>${L2s('actual ↓ / predicted →', 'actual ↓ / predicted →')}</th>${CLS3.map(c => `<th>${c}</th>`).join('')}<th>${L2s('row total', 'row total')}</th></tr>${cm.map((r, i) => `<tr><th>${CLS3[i]}</th>${r.map((v, j) => `<td style="${i === j ? 'background:#dcfce7;font-weight:700' : v ? 'background:#fee2e2' : ''}">${v}</td>`).join('')}<td>${sum(r)}</td></tr>`).join('')}</table>`;

/* ── Python shared by the examples, the trace and the tasks (no backslashes inside) ── */
const PY_METRICS = `import math

def metrics(t, y, eps=1e-15):
    se, ce, wrong = 0, 0, 0
    for ti, yi in zip(t, y):
        yi = min(max(yi, eps), 1 - eps)
        se = se + (ti - yi) ** 2
        ce = ce - (ti * math.log(yi) + (1 - ti) * math.log(1 - yi))
        pred = 1 if yi >= 0.5 else 0
        wrong = wrong + (pred != ti)
    n = len(t)
    return se / n, ce / n, wrong / n`;
const PY_NP = `import numpy as np

def mse(t, y):
    return np.mean((t - y) ** 2)

def bce(t, y, eps=1e-15):
    y = np.clip(y, eps, 1 - eps)
    return -np.mean(t * np.log(y) + (1 - t) * np.log(1 - y))

def cce(T, Y, eps=1e-15):
    Y = np.clip(Y, eps, 1 - eps)
    return -np.mean(np.sum(T * np.log(Y), axis=1))

def mce(t, y, threshold=0.5):
    pred = (y >= threshold).astype(int)
    return np.mean(pred != t)`;

/* ---------- Idea 1: real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? One weather presenter, three judges', b: `
    <p class="big">Kavitha presents the weather on a Chennai TV channel. Every evening she gives the <b>chance of rain</b> for tomorrow. After 6 days her station manager asks: <b>"Is she a good forecaster?"</b> Three judges score the same forecasts in three different ways.</p>
    ${DAY_TABLE(KAV, 'Kavitha')}
    <p class="stepinfo">${T('t')} = 1 if it rained. ${T('q')} = the chance she gave to what <b>really happened</b> (${T('y')} if it rained, ${T('1-y')} if not).</p>
    <div class="story2">
      <div class="sq good"><b>Judge 1 · squared miss</b><p class="stepinfo">Average of (truth − forecast)². Day 3 (said 0.2, it rained) costs 0.64. Score <b>0.245</b>. Weather offices call this the Brier score.</p></div>
      <div class="sq bad"><b>Judge 2 · surprise</b><p class="stepinfo">Average of −ln q: how surprised she should be by what happened. Day 3 costs 1.609, the biggest. Score <b>0.674</b>.</p></div>
      <div class="sq good"><b>Judge 3 · wrong calls</b><p class="stepinfo">Turn each forecast into yes/no (≥ 0.5 → "rain") and count the wrong calls: days 3 and 6. Score <b>2/6 = 0.333</b>.</p></div>
    </div>
    <p style="margin:10px 0 4px"><b>Now two more presenters on the same days:</b> Babu always shouts 0.99 or 0.01; Ravi always says 0.5.</p>
    ${JUDGE_TABLE}
    <div class="remember"><b>The three judges are the three error metrics of this topic.</b> Judge 3 cannot tell Kavitha from over-confident Babu (both 0.333). Judge 2 punishes Babu hard (1.542) for being sure and wrong. A neural network is <b>trained</b> by making Judge 1 (MSE) or Judge 2 (cross-entropy, CE) small; Judge 3 (MCE, the mean classification error) is the number we <b>report</b>.</div>
    <div class="uses"><div>🌧 <b>Weather</b>: Brier score (MSE) and log loss (CE) of rain forecasts</div><div>🏠 <b>House price</b>: MSE / RMSE in rupees</div><div>📧 <b>Spam filter</b>: trained with CE, reported as error rate</div><div>🩺 <b>Diagnosis</b>: a confident wrong "healthy" must cost a lot</div></div>`,
  tb: `
    <p class="big">Kavitha oru Chennai TV channel-la weather solluvaanga. Daily saayangaalam naalaikku <b>mazhai varra chance</b> solluvaanga. 6 naal kazhichu station manager kekkuraaru: <b>"Ivanga nalla forecaster-aa?"</b> Moonu judges adhe forecasts-a moonu vera vera vazhila mark podraanga.</p>
    ${DAY_TABLE(KAV, 'Kavitha')}
    <p class="stepinfo">Mazhai vandha ${T('t')} = 1. ${T('q')} = <b>nijamaa nadandhadhukku</b> avanga kudutha chance (mazhai vandha ${T('y')}, varalana ${T('1-y')}).</p>
    <div class="story2">
      <div class="sq good"><b>Judge 1 · squared miss</b><p class="stepinfo">(Unmai − forecast)²-oda average. Day 3 (0.2 sonnaanga, mazhai vandhuchu) 0.64 cost. Score <b>0.245</b>. Weather offices idha Brier score nu solluvaanga.</p></div>
      <div class="sq bad"><b>Judge 2 · surprise</b><p class="stepinfo">−ln q-oda average: nadandhadha paathu evlo surprise aaganum. Day 3 cost 1.609, idhu dhaan periyadhu. Score <b>0.674</b>.</p></div>
      <div class="sq good"><b>Judge 3 · thappu calls</b><p class="stepinfo">Ovvoru forecast-ayum yes/no-aa maatthunga (≥ 0.5 → "mazhai"), thappaana calls-a ennunga: day 3, day 6. Score <b>2/6 = 0.333</b>.</p></div>
    </div>
    <p style="margin:10px 0 4px"><b>Adhe naatkalukku innum rendu presenters:</b> Babu eppovum 0.99 illa 0.01 nu kathuvaaru; Ravi eppovum 0.5 solluvaaru.</p>
    ${JUDGE_TABLE}
    <div class="remember"><b>Indha moonu judges dhaan indha topic-oda moonu error metrics.</b> Judge 3-ku Kavitha-vaiyum over-confident Babu-vaiyum pirikka theriyaadhu (rendum 0.333). Judge 2 Babu-va sure-aa solli thappaanadhukku romba adikkum (1.542). Neural network-a <b>train</b> panna Judge 1 (MSE) illa Judge 2 (cross-entropy, CE) number-a chinnadhaa aakkrom; Judge 3 (MCE, mean classification error) dhaan naama <b>report</b> panra number.</div>
    <div class="uses"><div>🌧 <b>Weather</b>: rain forecasts-oda Brier score (MSE), log loss (CE)</div><div>🏠 <b>House price</b>: rupees-la MSE / RMSE</div><div>📧 <b>Spam filter</b>: CE-la train, error rate-aa report</div><div>🩺 <b>Diagnosis</b>: confident-aa thappa "healthy" sonna romba cost aaganum</div></div>`,
  help: { say: 'The same six forecasts get three different scores, because each judge measures a different kind of badness: size of the miss, surprise, or number of wrong yes/no calls.',
    words: [['Forecast probability y', ph('the chance the model gives to "yes" (rain), between 0 and 1', 'model "yes"-ku (mazhai) kudukkura chance, 0-kkum 1-kkum naduvula')], ['Target t', ph('the true answer: 1 = yes, 0 = no', 'unmaiyaana answer: 1 = yes, 0 = no')]],
    steps: [['Judge 1 adds the squared misses and divides by 6:', R`\tfrac{0.01 + 0.16 + 0.64 + 0.01 + 0.16 + 0.49}{6} = \tfrac{1.47}{6} = 0.245`], ['Judge 2 adds the surprises −ln q:', R`\tfrac{0.1054 + 0.5108 + 1.6094 + 0.1054 + 0.5108 + 1.2040}{6} = \tfrac{4.0458}{6} = 0.674`], ['Judge 3 counts wrong calls (days 3 and 6):', R`\tfrac{2}{6} = 0.333`], ['Babu makes the same calls, but day 3 and day 6 each cost −ln 0.01:', R`-\ln 0.01 = 4.605 \Rightarrow \text{CE} = 1.542`]],
    answer: 'Kavitha: MSE 0.245, CE 0.674, MCE 0.333. Babu has the same MCE but a CE more than twice as big, because he was sure and wrong.',
    tg: { say: 'Adhe 6 forecasts-ku moonu vera scores, yenna ovvoru judge-um vera maadhiri "mosam"-a alakkuraanga: miss evlo periyadhu, surprise, illa evlo yes/no calls thappu.',
      steps: ['Judge 1 squared misses-a add panni 6-aal divide pannuraanga:', 'Judge 2 surprises −ln q-a add pannuraanga:', 'Judge 3 thappu calls-a ennuraanga (day 3, day 6):', 'Babu-vum adhe calls, aana day 3, day 6 ovvonnum −ln 0.01 cost:'],
      answer: 'Kavitha: MSE 0.245, CE 0.674, MCE 0.333. Babu-ku adhe MCE, aana CE rendu madangu-ku mela, yenna sure-aa solli thappu.' } },
  check: { q: 'Which judge cannot tell Kavitha from the over-confident Babu?', opts: [['Judge 1 (squared miss)', 'Judge 1 (squared miss)'], ['Judge 2 (surprise, CE)', 'Judge 2 (surprise, CE)'], ['Judge 3 (wrong calls, MCE)', 'Judge 3 (thappu calls, MCE)']], ans: 2,
    why: 'Both make the same yes/no calls (wrong on days 3 and 6), so both get MCE = 2/6. MCE ignores how confident the forecast was.', hint: 'Which judge only looks at yes/no, not at the probability?',
    tg: { q: 'Endha judge-ku Kavitha-vaiyum over-confident Babu-vaiyum pirikka theriyaadhu?', why: 'Rendu perum adhe yes/no calls (day 3, 6 thappu), so rendu perukkum MCE = 2/6. MCE forecast evlo confident nu paakkaadhu.', hint: 'Endha judge probability paakkaama yes/no mattum paakkuraanga?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`e_i = t_i - y_i`, 't - y', 'the error of every example at once (numpy arrays)', 'ovvoru example-oda error-um orey neram (numpy arrays)'],
  ['#0f766e', R`\text{MSE} = \tfrac1N \sum (t_i - y_i)^2`, 'np.mean((t - y) ** 2)', 'square each error, then average', 'ovvoru error-ayum square panni average'],
  ['#6d4bc2', R`\text{RMSE} = \sqrt{\text{MSE}}`, 'np.sqrt(mse(t, y))', 'back to the units of t (°C, rupees)', 't-oda units-ku thirumba (°C, rupees)'],
  ['#d97706', R`\text{MAE} = \tfrac1N \sum |t_i - y_i|`, 'np.mean(np.abs(t - y))', 'average size of the miss, outliers count less', 'miss-oda average size, outliers kammi'],
  ['#c9403a', R`y \leftarrow \min(\max(y, \varepsilon), 1-\varepsilon)`, 'np.clip(y, eps, 1 - eps)', 'keep y away from 0 and 1 so log never sees 0', 'y-a 0, 1-la irundhu thalli vechu log-ku 0 varaama'],
  ['#0f766e', R`-[t\ln y + (1-t)\ln(1-y)]`, 't * np.log(y) + (1 - t) * np.log(1 - y)', 'binary cross-entropy: only one of the two terms is alive', 'binary cross-entropy: rendu terms-la onnu dhaan uyiroda irukkum'],
  ['#2e44b8', R`-\sum_k t_k \ln y_k`, 'np.sum(T * np.log(Y), axis=1)', 'categorical CE: one-hot T picks the log of the true class', 'categorical CE: one-hot T true class log-a mattum edukkum'],
  ['#6d4bc2', R`\text{MCE} = \tfrac1N \sum [\hat c_i \ne c_i]`, 'np.mean(pred != t)', 'fraction of wrong calls (True counts as 1)', 'thappu calls-oda fraction (True = 1)'],
  ['#d97706', R`\partial E / \partial z = y - t`, 'grad = y - t', 'CE + sigmoid/softmax: the clean gradient used in backprop', 'CE + sigmoid/softmax: backprop use panra clean gradient'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every error formula is one line of numpy', b: `
    <p>${L2s('Before we trace the code, match each formula with the line that computes it. The colour of the maths is the colour of the code. With numpy arrays, <code>t - y</code> works on all examples at once, so the Σ becomes <code>np.sum</code> or <code>np.mean</code>.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha kandupidikura line-oda match pannunga. Maths colour = code colour. Numpy arrays-la <code>t - y</code> ella examples-ukkum orey neram work aagum, so Σ <code>np.sum</code> illa <code>np.mean</code> aagidum.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Four ideas:</b> <code>np.mean</code> is "÷ N after Σ", <code>np.clip</code> protects the log, a one-hot row picks one log, and <code>pred != t</code> gives True/False that <code>np.mean</code> counts as 1/0.', '<b>Naalu ideas:</b> <code>np.mean</code> = "Σ-ku appuram ÷ N", <code>np.clip</code> log-a kaappaatthum, one-hot row oru log-a mattum edukkum, <code>pred != t</code> True/False kudukkum, adha <code>np.mean</code> 1/0-aa count pannum.')}</div>`,
  help: { say: 'Each formula of this topic is a single numpy expression. The array does the Σ over examples; np.mean also divides by N.',
    symbols: [['<code>t, y</code>', ph('numpy arrays of targets and predictions', 'targets, predictions-oda numpy arrays'), 'np.array([1, 1, 1, 0, 0, 0])'], ['<code>eps</code>', ph('a tiny number that keeps log away from 0', 'log-a 0-la irundhu thalli vekkura romba chinna number'), '1e-15'], ['<code>pred != t</code>', ph('True where the call is wrong', 'call thappaana idathula True'), '[F, F, T, F, F, T]']],
    steps: [['MSE:', R`\tfrac1N\sum (t_i-y_i)^2 \to \texttt{np.mean((t - y)**2)}`], ['BCE:', R`-\tfrac1N\sum[t\ln y + (1-t)\ln(1-y)] \to \texttt{-np.mean(...)}`], ['MCE:', R`\tfrac1N\sum[\hat c \ne c] \to \texttt{np.mean(pred != t)}`], ['Gradient:', R`y - t \to \texttt{y - t}`]],
    answer: 'mean ↔ (1/N)Σ, clip ↔ ε, one-hot × log ↔ −Σ t ln y, pred != t ↔ 0–1 loss.',
    tg: { say: 'Indha topic-oda ovvoru formula-vum oru numpy expression dhaan. Array examples mela Σ pannum; np.mean N-aal divide-um pannum.',
      steps: ['MSE:', 'BCE:', 'MCE:', 'Gradient:'],
      answer: 'mean ↔ (1/N)Σ, clip ↔ ε, one-hot × log ↔ −Σ t ln y, pred != t ↔ 0–1 loss.' } },
  check: { q: 'Which line computes the mean classification error?', opts: ['<code>np.mean((t - y) ** 2)</code>', '<code>np.mean(pred != t)</code>', '<code>np.clip(y, eps, 1 - eps)</code>'], ans: 1,
    why: '<code>pred != t</code> is True for every wrong call; the mean of True/False is the fraction of wrong calls.', hint: 'MCE counts wrong yes/no calls.',
    tg: { q: 'Mean classification error-a endha line kandupidikkudhu?', why: 'Ovvoru thappu call-ukkum <code>pred != t</code> True; True/False-oda mean = thappu calls fraction.', hint: 'MCE thappu yes/no calls-a ennum.' } } };

const SLIDES = [
  { k: 'The problem', t: 'Training needs ONE number that says "how wrong"', b: `
    <p class="big">A network (Topics 42–43) takes an input and gives an output ${T('y')}. We know the correct answer, the <b>target</b> ${T('t')}. To learn, the network must change its weights so that ${T('y')} moves towards ${T('t')}. For that it needs <b>one number</b> that is big when the outputs are bad and small when they are good. Gradient descent (Topic 40) then walks <b>downhill</b> on that number.</p>
    <div class="fbox">${tex(R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`)}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Target t, output y</b>The correct answer and the network's answer. For classes, y is a probability.</div>
      <div><b>Error, loss, cost</b>Error = t − y for one example; loss = a penalty for one example; cost = the average loss over the data.</div>
      <div><b>MSE, SSE, RMSE, MAE</b>Mean squared error and its family: for numbers (regression).</div>
      <div><b>Cross-entropy (CE)</b>−ln of the probability given to the true answer. Binary (BCE) and categorical (CCE).</div>
      <div><b>One-hot</b>A target like [0, 0, 1]: 1 for the true class, 0 for the rest.</div>
      <div><b>MCE</b>Mean classification error: the fraction of examples put in the wrong class (= 1 − accuracy).</div>
      <div><b>Clipping ε</b>Keeping y inside [ε, 1 − ε] so that log never gets 0.</div>
      <div><b>Gradient ∂E/∂z</b>How fast the loss changes when the neuron's input z changes; it drives learning.</div>
    </div>
    <div class="remember"><b>Our goal:</b> compute MSE, CE and MCE by hand, know which one to <b>train</b> with and which one to <b>report</b>, and see why CE with a sigmoid or softmax learns faster than MSE.</div>`,
    tb: `
    <p class="big">Oru network (Topics 42–43) input vaangi output ${T('y')} kudukkum. Correct answer, adhaavadhu <b>target</b> ${T('t')}, namakku theriyum. Kathukka, network thannoda weights-a maatthi ${T('y')}-a ${T('t')} pakkam nagatthanum. Adhukku <b>oru number</b> venum: outputs mosam-na periyadhu, nalla-na chinnadhu. Appuram gradient descent (Topic 40) andha number mela <b>keezha</b> nadakkum.</p>
    <div class="fbox">${tex(R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`)}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi ovvonnaiyum thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Target t, output y</b>Correct answer, network-oda answer. Classes-ku y oru probability.</div>
      <div><b>Error, loss, cost</b>Error = oru example-ku t − y; loss = oru example-ku penalty; cost = data mela loss-oda average.</div>
      <div><b>MSE, SSE, RMSE, MAE</b>Mean squared error, adhoda kudumbam: numbers-ku (regression).</div>
      <div><b>Cross-entropy (CE)</b>True answer-ku kudutha probability-oda −ln. Binary (BCE), categorical (CCE).</div>
      <div><b>One-hot</b>[0, 0, 1] maadhiri target: true class-ku 1, meedhi ellam 0.</div>
      <div><b>MCE</b>Mean classification error: thappaana class-la pona examples-oda fraction (= 1 − accuracy).</div>
      <div><b>Clipping ε</b>log-ku 0 varaama y-a [ε, 1 − ε]-kulla vekkuradhu.</div>
      <div><b>Gradient ∂E/∂z</b>Neuron input z maarumbodhu loss evlo vegamaa maarudhu; idhu dhaan learning-a ottum.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> MSE, CE, MCE-a kaila calculate pannanum, edhai vechu <b>train</b> pannanum, edhai <b>report</b> pannanum nu theriyanum, sigmoid illa softmax-oda CE yen MSE-a vida vegamaa kathukkudhu nu paakkanum.</div>`,
    help: { say: 'Learning = changing weights to make one number smaller. That number is the cost (error function) E. Its gradient tells each weight which way to move.',
      words: [['Loss function', ph('a rule that turns (target, output) into a penalty ≥ 0', '(target, output)-a ≥ 0 penalty-aa maatthura rule')], ['Gradient descent', ph('move each weight a small step against the gradient', 'ovvoru weight-ayum gradient-ku ethir pakkam konjam nagatthuradhu')], ['Learning rate η', ph('the size of each step', 'ovvoru step-oda size')]],
      formula: [[R`w \leftarrow w - \eta\,\partial E/\partial w`, ph('Gradient descent: step downhill on the error E.', 'Gradient descent: error E mela keezha step.')]],
      steps: [['Network gives y for each example; compare with t.', R`(t, y) \to \text{loss } L \ge 0`], ['Average the losses: the cost.', R`E = \tfrac1N \sum_i L(t_i, y_i)`], ['Find the slope of E for each weight (backprop, Topic 45).', R`\partial E/\partial w`], ['Step downhill.', R`w \leftarrow w - \eta\,\partial E/\partial w`]],
      answer: 'Without a single error number there is no slope, and without a slope gradient descent cannot move.',
      tg: { say: 'Learning = oru number-a chinnadhaa aakka weights-a maatthuradhu. Andha number dhaan cost (error function) E. Adhoda gradient ovvoru weight-um endha pakkam nagaranum nu sollum.',
        steps: ['Network ovvoru example-ukkum y kudukkum; t-oda compare.', 'Losses-a average pannunga: adhu cost.', 'Ovvoru weight-ukkum E-oda slope kandupidinga (backprop, Topic 45).', 'Keezha step.'],
        answer: 'Oru error number illaama slope illa; slope illaama gradient descent nagaravae mudiyaadhu.' } },
    check: { q: 'Why does training need the error as ONE number?', opts: [['So the network can print it', 'Network print panna'], ['Gradient descent needs a single quantity to go downhill on', 'Gradient descent keezha poga oru single quantity venum'], ['Because there is only one example', 'Ore oru example irukradhaala']], ans: 1,
      why: 'The update w ← w − η ∂E/∂w needs the slope of one scalar E with respect to each weight.', hint: 'Look at the update rule in the box.',
      tg: { q: 'Training-ku error yen ORU number-aa irukkanum?', why: 'w ← w − η ∂E/∂w update-ku ovvoru weight-ukkum oru scalar E-oda slope venum.', hint: 'Box-la irukura update rule-a paarunga.' } } },

  { k: 'New word', t: 'Error, loss and cost: three words, three sizes', b: `
    ${wordBox('Error · Loss · Cost', 'The <b>error</b> is the raw miss of one example. A <b>loss</b> turns that miss into a penalty (never negative). The <b>cost</b> is the average penalty over the whole data: the one number training makes small.', `${T('e_i = t_i - y_i')}, ${T(R`L_i = L(t_i, y_i) \ge 0`)}, ${T(R`J = E = \tfrac1N \sum_{i=1}^{N} L_i`)}`, 'Backprop books write the cost as E and call it the "error function". sklearn and Keras call it the loss. The words are used loosely, but the sizes are always: one example → whole dataset.', { plain: '<b>Error</b> = oru example-oda raw miss. <b>Loss</b> andha miss-a penalty-aa maatthum (negative aagaadhu). <b>Cost</b> = full data mela average penalty: training chinnadhaa aakkura ore number.', ml: 'Backprop books cost-a E nu ezhudhi "error function" nu solluvaanga. sklearn, Keras adha loss nu solluvaanga. Words loose-aa use aagum, aana size eppovum: oru example → full dataset.' })}
    <table class="t mini"><tr><th>${L2s('Word', 'Word')}</th><th>${L2s('For', 'Edhukku')}</th><th>${L2s('Formula', 'Formula')}</th><th>${L2s('Kavitha, day 3 (t = 1, y = 0.2)', 'Kavitha, day 3 (t = 1, y = 0.2)')}</th></tr>
      <tr><td><b>error</b></td><td>${L2s('one example, can be + or −', 'oru example, + illa − aagalaam')}</td><td>${T('t - y')}</td><td>1 − 0.2 = 0.8</td></tr>
      <tr><td><b>loss</b></td><td>${L2s('one example, penalty ≥ 0', 'oru example, penalty ≥ 0')}</td><td>${T('(t-y)^2')} ${L2s('or', 'illa')} ${T(R`-\ln q`)}</td><td>0.64 ${L2s('or', 'illa')} 1.609</td></tr>
      <tr><td><b>cost</b></td><td>${L2s('all N examples', 'ella N examples')}</td><td>${T(R`\tfrac1N\sum L_i`)}</td><td>${L2s('6 days: 0.245 or 0.674', '6 naal: 0.245 illa 0.674')}</td></tr></table>
    <div class="remember">${L2s('<b>Why not just average the errors?</b> Errors have signs: +2 and −2 average to 0, as if the model were perfect. A loss is never negative, so misses can never cancel.', '<b>Errors-a appadiye average panna enna?</b> Errors-ku sign irukku: +2, −2 average 0, model perfect maadhiri theriyum. Loss negative aagaadhu, so misses cancel aagaadhu.')}</div>`,
    help: { say: 'Error is per example and signed. Loss is per example and never negative. Cost averages the loss over all examples.',
      words: [['Error', ph('the signed miss t − y of one example', 'oru example-oda sign irukura miss t − y')], ['Loss', ph('the penalty for one example, never negative', 'oru example-ku penalty, negative aagaadhu')], ['Cost', ph('the average loss over all examples (E or J)', 'ella examples mela average loss (E illa J)')]],
      symbols: [[T('e_i'), ph('error of example i', 'example i-oda error'), '0.8 (day 3)'], [T('L_i'), ph('loss of example i', 'example i-oda loss'), '0.64 or 1.609'], [T('E'), ph('cost: average loss over the data', 'cost: data mela average loss'), '0.245 or 0.674'], [T('N'), ph('number of examples', 'examples ennikkai'), '6']],
      steps: [['Errors of the 6 days:', R`0.1,\ 0.4,\ 0.8,\ -0.1,\ -0.4,\ -0.7`], ['Plain average of errors (misleading):', R`\tfrac{0.1}{6} = 0.017`], ['Squared losses never cancel:', R`0.01,\ 0.16,\ 0.64,\ 0.01,\ 0.16,\ 0.49`], ['Cost:', R`E = \tfrac{1.47}{6} = 0.245`]],
      answer: 'Average error 0.017 looks perfect; the cost 0.245 shows the real badness.',
      tg: { say: 'Error oru example-ku, sign-oda. Loss oru example-ku, negative illa. Cost ella examples mela loss-a average pannum.',
        steps: ['6 naal errors:', 'Errors-oda saadha average (emaatthum):', 'Squared losses cancel aagaadhu:', 'Cost:'],
        answer: 'Average error 0.017 perfect maadhiri theriyum; cost 0.245 dhaan unmaiyaana mosam.' } },
    check: { q: 'Errors on 4 examples are +3, −3, +1, −1. What is their plain average, and what does it hide?', opts: [['0: it hides that every example was missed', '0: ovvoru example-um miss aanadha maraikkum'], ['2: nothing is hidden', '2: edhuvum maraiyala'], ['5: the squared misses', '5: squared misses']], ans: 0,
      why: '(3 − 3 + 1 − 1)/4 = 0, yet each example is wrong. The squared loss gives (9 + 9 + 1 + 1)/4 = 5.', hint: 'Add the signed numbers.',
      tg: { q: '4 examples-oda errors +3, −3, +1, −1. Saadha average enna, adhu enna maraikkum?', why: '(3 − 3 + 1 − 1)/4 = 0, aana ovvoru example-um thappu. Squared loss (9 + 9 + 1 + 1)/4 = 5.', hint: 'Sign-oda numbers-a add pannunga.' } } },

  { k: 'New word', t: 'Mean Squared Error (MSE) and its family', b: `
    ${wordBox('Mean Squared Error (MSE)', 'Find each miss, <b>square</b> it (so it is positive and big misses count much more), then take the <b>average</b>.', `${T(R`\text{MSE} = \frac1N\sum_{i=1}^{N}(t_i - y_i)^2`)}. Family: ${T(R`\text{SSE} = \sum (t_i-y_i)^2`)}, ${T(R`E = \tfrac12\text{SSE}`)} (backprop), ${T(R`\text{RMSE} = \sqrt{\text{MSE}}`)}, ${T(R`\text{MAE} = \tfrac1N\sum|t_i-y_i|`)}.`, 'The standard loss for <b>regression</b> (predicting a number: temperature, price, marks) with a linear output neuron. RMSE is reported because it is in the same units as t.', { plain: 'Ovvoru miss-ayum kandupidichu, <b>square</b> pannunga (positive aagum, periya misses romba adhigama count aagum), appuram <b>average</b> edunga.', ml: '<b>Regression</b>-ku (oru number predict panna: temperature, price, marks) linear output neuron-oda standard loss. RMSE t-oda adhe units-la irukradhaala adha report pannuvaanga.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: each day of the temperature forecast draws its miss as a square; the squares are added and averaged.', '<b>Play</b> illa <b>Next step</b> press pannunga: temperature forecast-oda ovvoru naal miss-um oru square-aa varaiyum; squares add aagi average aagum.')}</p>
    <div class="anim" data-anim="sqerr"></div>`,
    help: { say: 'Square every miss so signs cannot cancel and big misses count more, add them (SSE), divide by N (MSE), and take the square root to get back to °C (RMSE).',
      words: [['SSE', ph('sum of squared errors', 'squared errors-oda mottham')], ['MSE', ph('mean of the squared errors', 'squared errors-oda average')], ['RMSE', ph('square root of MSE, in the units of t', 'MSE-oda square root, t-oda units-la')], ['MAE', ph('mean of the absolute errors', 'absolute errors-oda average')]],
      formula: [[R`\text{MSE} = \tfrac1N\sum (t_i - y_i)^2`, ph('Square each miss, then average. Big misses count much more.', 'Ovvoru miss-ayum square panni average. Periya misses romba adhigam count.')]],
      symbols: [[T('t_i'), ph('target (true value) of example i', 'example i-oda target (unmai value)'), '30, 32, 35, 28 °C'], [T('y_i'), ph('prediction of example i', 'example i-oda prediction'), '29, 34, 33, 28 °C'], [T('N'), 'number of examples', '4']],
      steps: [['Errors t − y:', R`1,\ -2,\ 2,\ 0`], ['Squares:', R`1,\ 4,\ 4,\ 0`], ['SSE:', R`1 + 4 + 4 + 0 = 9`], ['MSE:', R`9 / 4 = 2.25\ (^\circ\text{C})^2`], ['RMSE:', R`\sqrt{2.25} = 1.5\ ^\circ\text{C}`]],
      answer: 'SSE = 9, MSE = 2.25 (°C)², RMSE = 1.5 °C: the forecast is off by about 1.5 °C.',
      tg: { say: 'Ovvoru miss-ayum square pannunga: signs cancel aagaadhu, periya misses adhigam count aagum. Add pannunga (SSE), N-aal divide (MSE), square root eduthaa °C-ku thirumba (RMSE).',
        steps: ['Errors t − y:', 'Squares:', 'SSE:', 'MSE:', 'RMSE:'],
        answer: 'SSE = 9, MSE = 2.25 (°C)², RMSE = 1.5 °C: forecast kittatthatta 1.5 °C thappu.' } },
    check: { q: 'Predictions miss by 1 °C and by 3 °C. How many times more does the 3 °C miss add to the MSE?', opts: ['3 times', '9 times', '1.5 times'], ans: 1,
      why: 'Squares: 3² = 9 against 1² = 1. Squaring makes big misses count much more.', hint: 'Square both misses.',
      tg: { q: 'Predictions 1 °C-um 3 °C-um miss aagudhu. 3 °C miss MSE-la evlo madangu adhigam serkkum?', why: 'Squares: 3² = 9, 1² = 1. Square panradhaala periya misses romba adhigam count aagum.', hint: 'Rendu misses-ayum square pannunga.' } } },

  { k: 'Worked example', t: 'MSE, SSE, ½SSE, RMSE and MAE on one forecast', b: `
    <p>Kavitha's channel also forecasts the <b>temperature</b> for 4 days (a regression task):</p>
    ${TEMP_TABLE}
    <table class="t mini"><tr><th>Metric</th><th>Formula</th><th>Working</th><th>Value</th></tr>
      <tr><td>SSE</td><td>${T(R`\sum e_i^2`)}</td><td>1 + 4 + 4 + 0</td><td><b>9</b></td></tr>
      <tr><td>½ SSE (backprop E)</td><td>${T(R`\tfrac12\sum e_i^2`)}</td><td>9 / 2</td><td><b>4.5</b></td></tr>
      <tr><td>MSE</td><td>${T(R`\tfrac1N\sum e_i^2`)}</td><td>9 / 4</td><td><b>2.25</b> (°C)²</td></tr>
      <tr><td>RMSE</td><td>${T(R`\sqrt{\text{MSE}}`)}</td><td>${T(R`\sqrt{2.25}`)}</td><td><b>1.5</b> °C</td></tr>
      <tr><td>MAE</td><td>${T(R`\tfrac1N\sum |e_i|`)}</td><td>5 / 4</td><td><b>1.25</b> °C</td></tr></table>
    <p><b>One bad day (an outlier).</b> If day 4's forecast were 38 °C instead of 28 °C (miss 10 °C): MSE = (1 + 4 + 4 + 100)/4 = <b>27.25</b> (12 times bigger), RMSE = 5.22, but MAE = 15/4 = <b>3.75</b> (3 times bigger).</p>
    <div class="remember"><b>Which to use?</b> MSE (or ½SSE) for training: smooth, with a simple derivative. RMSE to report (units of t). MAE when a few wild outliers should not dominate. The ½ in ½SSE is only there so that the 2 from the square cancels when we differentiate.</div>`,
    tb: `
    <p>Kavitha channel 4 naal-ku <b>temperature</b>-um forecast pannudhu (regression task):</p>
    ${TEMP_TABLE}
    <table class="t mini"><tr><th>Metric</th><th>Formula</th><th>Working</th><th>Value</th></tr>
      <tr><td>SSE</td><td>${T(R`\sum e_i^2`)}</td><td>1 + 4 + 4 + 0</td><td><b>9</b></td></tr>
      <tr><td>½ SSE (backprop E)</td><td>${T(R`\tfrac12\sum e_i^2`)}</td><td>9 / 2</td><td><b>4.5</b></td></tr>
      <tr><td>MSE</td><td>${T(R`\tfrac1N\sum e_i^2`)}</td><td>9 / 4</td><td><b>2.25</b> (°C)²</td></tr>
      <tr><td>RMSE</td><td>${T(R`\sqrt{\text{MSE}}`)}</td><td>${T(R`\sqrt{2.25}`)}</td><td><b>1.5</b> °C</td></tr>
      <tr><td>MAE</td><td>${T(R`\tfrac1N\sum |e_i|`)}</td><td>5 / 4</td><td><b>1.25</b> °C</td></tr></table>
    <p><b>Oru mosamaana naal (outlier).</b> Day 4 forecast 28 °C-ku badhila 38 °C-na (miss 10 °C): MSE = (1 + 4 + 4 + 100)/4 = <b>27.25</b> (12 madangu), RMSE = 5.22, aana MAE = 15/4 = <b>3.75</b> (3 madangu dhaan).</p>
    <div class="remember"><b>Edhai use pannanum?</b> Training-ku MSE (illa ½SSE): smooth, simple derivative. Report panna RMSE (t-oda units). Konjam wild outliers dominate panna koodaadhu-na MAE. ½SSE-la ½ edhukku-na: differentiate pannumbodhu square-la vara 2 cancel aaga mattum.</div>`,
    help: { say: 'All five numbers come from the same table of errors. Squares give SSE, MSE and RMSE; absolute values give MAE. An outlier blows up the squared versions much more than MAE.',
      steps: [['Errors and squares:', R`e = 1, -2, 2, 0;\quad e^2 = 1, 4, 4, 0`], ['SSE and ½SSE:', R`9,\quad 4.5`], ['MSE and RMSE:', R`9/4 = 2.25,\quad \sqrt{2.25} = 1.5`], ['MAE:', R`(1 + 2 + 2 + 0)/4 = 1.25`], ['Outlier (miss 10 on day 4):', R`\text{MSE} = 109/4 = 27.25,\ \text{MAE} = 15/4 = 3.75`]],
      answer: 'SSE 9, ½SSE 4.5, MSE 2.25, RMSE 1.5 °C, MAE 1.25 °C. With the outlier: MSE 27.25 but MAE 3.75.',
      tg: { say: 'Ainju numbers-um ore errors table-la irundhu varudhu. Squares-la SSE, MSE, RMSE; absolute values-la MAE. Outlier squared versions-a MAE-a vida romba adhigam yetthum.',
        steps: ['Errors, squares:', 'SSE, ½SSE:', 'MSE, RMSE:', 'MAE:', 'Outlier (day 4 miss 10):'],
        answer: 'SSE 9, ½SSE 4.5, MSE 2.25, RMSE 1.5 °C, MAE 1.25 °C. Outlier-oda: MSE 27.25, aana MAE 3.75.' } },
    check: { q: 'Which metric is in the same units as the target (°C) AND punishes big misses more?', opts: ['MSE', 'RMSE', 'MAE'], ans: 1,
      why: 'RMSE = √MSE: the square root brings (°C)² back to °C, but the squares inside still weight big misses more. MAE is in °C but weights all misses equally.', hint: 'Square root of a squared unit.',
      tg: { q: 'Endha metric target-oda adhe units-la (°C) irukku, ADHE neram periya misses-a adhigam punish pannudhu?', why: 'RMSE = √MSE: square root (°C)²-a °C-ku kondu varum, aana ulla irukura squares periya misses-ku adhigam weight kudukkum. MAE °C-la irundhaalum ella misses-um equal.', hint: 'Squared unit-oda square root.' } } },

  { k: 'Step 1 of the theory', t: 'The derivative of MSE with respect to the output', b: `
    <p>Backprop needs ${T(R`\partial E / \partial y`)}: how the error changes when one output changes. With the backprop form ${T(R`E = \tfrac12\sum_k (t_k - y_k)^2`)} the answer is very simple.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial y_k} = -(t_k - y_k) = y_k - t_k`)}</div>
    <p>Read it: if the output is <b>too high</b> (${T('y > t')}) the derivative is positive, so gradient descent pushes ${T('y')} <b>down</b>; if too low, it pushes ${T('y')} up. The push is proportional to the miss.</p>`,
    tb: `
    <p>Backprop-ku ${T(R`\partial E / \partial y`)} venum: oru output maarumbodhu error evlo maarudhu. Backprop form ${T(R`E = \tfrac12\sum_k (t_k - y_k)^2`)}-la answer romba simple.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial y_k} = -(t_k - y_k) = y_k - t_k`)}</div>
    <p>Padinga: output <b>romba adhigam</b>-na (${T('y > t')}) derivative positive, so gradient descent ${T('y')}-a <b>keezha</b> thallum; kammi-na mela thallum. Thallu miss-ku proportional.</p>`,
    derive: { title: 'Derive ∂E/∂y for ½SSE and for MSE', steps: [
      ['Start with the backprop error for one example with outputs k = 1 … K:', R`E = \tfrac12\sum_{k}(t_k - y_k)^2`],
      ['Only the k-th term contains y<sub>k</sub>; the other terms are constants (derivative 0):', R`\frac{\partial E}{\partial y_k} = \tfrac12 \cdot \frac{\partial}{\partial y_k}(t_k - y_k)^2`],
      ['Chain rule (Topic 5): outer square gives 2(·), inner t<sub>k</sub> − y<sub>k</sub> gives −1:', R`= \tfrac12 \cdot 2(t_k - y_k)\cdot(-1)`],
      ['The ½ and the 2 cancel (that is why ½ is used):', R`= -(t_k - y_k) = y_k - t_k`],
      ['With the mean form MSE = (1/N)Σ(t<sub>i</sub> − y<sub>i</sub>)² the same steps give an extra 2/N:', R`\frac{\partial\,\text{MSE}}{\partial y_i} = \frac{2}{N}(y_i - t_i)`],
      ['Linear output (y = z = Σ w x): one more chain step gives the delta rule of Topic 40:', R`\frac{\partial E}{\partial w_j} = (y - t)\,x_j \;\Rightarrow\; w_j \leftarrow w_j - \eta (y - t) x_j`],
    ], tg: { title: '½SSE-ku, MSE-ku ∂E/∂y derive pannalaam', steps: [
      'K outputs irukura oru example-ku backprop error-la start pannunga:',
      'k-th term-la mattum dhaan y<sub>k</sub> irukku; meedhi terms constants (derivative 0):',
      'Chain rule (Topic 5): veliya square 2(·) kudukkum, ulla t<sub>k</sub> − y<sub>k</sub> −1 kudukkum:',
      '½-um 2-um cancel (adhukku dhaan ½):',
      'Mean form MSE = (1/N)Σ(t<sub>i</sub> − y<sub>i</sub>)²-la adhe steps extra 2/N kudukkum:',
      'Linear output (y = z = Σ w x): innoru chain step Topic 40 delta rule-a kudukkum:'] } },
    help: { say: 'Differentiate the square with the chain rule. The ½ cancels the 2, leaving y − t: positive when the output is too big, negative when it is too small.',
      formula: [[R`\partial E/\partial y_k = y_k - t_k`, ph('For E = ½Σ(t − y)²: the slope is simply output minus target.', 'E = ½Σ(t − y)²-ku: slope = output − target.')]],
      symbols: [[T(R`\partial E/\partial y_k`), ph('how fast the error changes when output k changes', 'output k maarumbodhu error evlo vegamaa maarudhu'), '2 for day 2'], [T(R`\eta`), ph('learning rate: the step size', 'learning rate: step size'), '0.1']],
      steps: [['Temperature day 2: t = 32, y = 34.', R`\partial E/\partial y = 34 - 32 = 2 > 0`], ['Positive slope: lower y lowers E. A step with η = 0.1:', R`y_{\text{new}} \approx 34 - 0.1 \times 2 = 33.8`], ['Day 1: t = 30, y = 29.', R`\partial E/\partial y = -1 < 0 \Rightarrow \text{raise } y`], ['Mean form for the 4 days, day 2:', R`\tfrac{2}{4}(34 - 32) = 1`]],
      answer: '∂E/∂y = y − t: day 2 gives +2 (forecast too high, push down), day 1 gives −1 (too low, push up).',
      tg: { say: 'Square-a chain rule vechu differentiate pannunga. ½ 2-a cancel pannum, y − t mattum nikkum: output romba periyadhu-na positive, chinnadhu-na negative.',
        steps: ['Temperature day 2: t = 32, y = 34.', 'Positive slope: y-a korachaa E korayum. η = 0.1-oda oru step:', 'Day 1: t = 30, y = 29.', '4 naal mean form, day 2:'],
        answer: '∂E/∂y = y − t: day 2 +2 (forecast adhigam, keezha thallu), day 1 −1 (kammi, mela thallu).' } },
    check: { q: 'For E = ½(t − y)² with t = 5 and y = 8, what is ∂E/∂y, and which way does gradient descent move y?', opts: [['−3, up', '−3, mela'], ['+3, down', '+3, keezha'], ['+9, down', '+9, keezha']], ans: 1,
      why: '∂E/∂y = y − t = 8 − 5 = +3. The step is −η·(+3), so y moves down towards 5.', hint: 'Use y − t; the update subtracts the slope.',
      tg: { q: 'E = ½(t − y)², t = 5, y = 8. ∂E/∂y enna, gradient descent y-a endha pakkam nagatthum?', why: '∂E/∂y = y − t = 8 − 5 = +3. Step −η·(+3), so y 5 pakkam keezha nagarum.', hint: 'y − t use pannunga; update slope-a kazhikkum.' } } },

  { k: 'New word', t: 'Cross-entropy: the surprise of the true answer', b: `
    ${wordBox('Cross-entropy (binary, BCE)', 'Look at the probability the model gave to <b>what really happened</b>. If it was high, small penalty. If it was tiny, huge penalty. The penalty is the <b>surprise</b> −ln q from Topics 1 and 12.', `${T(R`L = -\big[t\ln y + (1-t)\ln(1-y)\big]`)}. If ${T('t = 1')}: ${T(R`L = -\ln y`)}. If ${T('t = 0')}: ${T(R`L = -\ln(1-y)`)}. Cost: average over the N examples.`, 'The standard loss for <b>classification</b> with a sigmoid output (yes/no). It is the negative log-likelihood, so minimising it = maximum likelihood. sklearn calls it <code>log_loss</code>.', { plain: 'Model <b>nijamaa nadandhadhukku</b> kudutha probability-a paarunga. Adhigam-na chinna penalty. Romba kammi-na periya penalty. Penalty = Topics 1, 12-la paatha <b>surprise</b> −ln q.', ml: 'Sigmoid output-oda (yes/no) <b>classification</b>-ku standard loss. Idhu negative log-likelihood, so idha minimise panna = maximum likelihood. sklearn idha <code>log_loss</code> nu sollum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: the true answer is "rain" (t = 1) and the model\'s probability y slides from 0.99 down to 0.001. Watch the squared loss stop at 1 while the cross-entropy keeps climbing.', '<b>Play</b> press pannunga: true answer "mazhai" (t = 1), model probability y 0.99-la irundhu 0.001 varaikkum keezha varudhu. Squared loss 1-la nikkum, cross-entropy yerikkitte irukum — paarunga.')}</p>
    <div class="anim" data-anim="cepenalty"></div>`,
    help: { say: 'Cross-entropy = −ln (probability given to the true class). Since t is 0 or 1, only one of the two terms is alive for each example.',
      words: [['Cross-entropy', ph('−ln of the probability the model gave to the true answer', 'model true answer-ku kudutha probability-oda −ln')], ['Log loss', ph('another name for binary cross-entropy (sklearn)', 'binary cross-entropy-oda innoru peyar (sklearn)')], ['Likelihood', ph('the probability the model gives to the observed data', 'paatha data-ku model kudukkura probability')]],
      formula: [[R`L = -[t\ln y + (1-t)\ln(1-y)]`, ph('Binary cross-entropy: −ln y when t = 1, −ln(1 − y) when t = 0.', 'Binary cross-entropy: t = 1-na −ln y, t = 0-na −ln(1 − y).')]],
      symbols: [[T('y'), ph('predicted probability of class 1 (sigmoid output)', 'class 1-oda predicted probability (sigmoid output)'), '0.9'], [T('t'), 'the true answer: 1 = yes, 0 = no', '1'], [T(R`\ln`), ph('natural log (base e); the answer is in nats', 'natural log (base e); answer nats-la'), R`\ln 0.9 = -0.105`]],
      steps: [['Day 1: t = 1, y = 0.9 → only the first term:', R`L = -\ln 0.9 = 0.105`], ['Day 4: t = 0, y = 0.1 → only the second term:', R`L = -\ln(1 - 0.1) = -\ln 0.9 = 0.105`], ['Day 3: t = 1, y = 0.2:', R`L = -\ln 0.2 = 1.609`], ['Likelihood view: P(t | y) = y^t (1 − y)^(1 − t); take −ln:', R`-\ln P = -[t\ln y + (1-t)\ln(1-y)]`]],
      answer: 'Confident and right: 0.105. Confident and wrong (day 3): 1.609. BCE = −log-likelihood.',
      tg: { say: 'Cross-entropy = −ln (true class-ku kudutha probability). t 0 illa 1 dhaan, so ovvoru example-kkum rendu terms-la onnu dhaan uyiroda irukkum.',
        steps: ['Day 1: t = 1, y = 0.9 → first term mattum:', 'Day 4: t = 0, y = 0.1 → second term mattum:', 'Day 3: t = 1, y = 0.2:', 'Likelihood view: P(t | y) = y^t (1 − y)^(1 − t); −ln edunga:'],
        answer: 'Confident-aa correct: 0.105. Confident-aa thappu (day 3): 1.609. BCE = −log-likelihood.' } },
    check: { q: 'It did NOT rain (t = 0) and the model said y = 0.1. What is the binary cross-entropy?', opts: ['−ln 0.1 = 2.303', '−ln 0.9 = 0.105', '0.1² = 0.01'], ans: 1,
      why: 't = 0 keeps only −ln(1 − y) = −ln 0.9 = 0.105: the model gave 0.9 to "no rain", which happened.', hint: 'With t = 0, use the (1 − t) ln(1 − y) term.',
      tg: { q: 'Mazhai VARALA (t = 0), model y = 0.1 sonnuchu. Binary cross-entropy enna?', why: 't = 0-la −ln(1 − y) mattum: −ln 0.9 = 0.105. Model "mazhai illa"-ku 0.9 kuduthuchu, adhu dhaan nadandhuchu.', hint: 't = 0-na (1 − t) ln(1 − y) term use pannunga.' } } },

  { k: 'Worked example', t: 'Confident right, unsure, confident wrong: MSE vs CE', b: `
    <p>True answer: rain (${T('t = 1')}). Five different models give five probabilities ${T('y')}:</p>
    <table class="t mini"><tr><th>Case</th><th>${T('y')}</th><th>MSE ${T('(1-y)^2')}</th><th>CE ${T(R`-\ln y`)} (nats)</th><th>CE in bits ${T(R`-\log_2 y`)}</th></tr>
      <tr style="background:#dcfce7"><td>✅ confident, right</td><td>0.9</td><td>0.01</td><td>0.105</td><td>0.152</td></tr>
      <tr style="background:#fef9c3"><td>⚠ unsure</td><td>0.5</td><td>0.25</td><td>0.693</td><td>1.000</td></tr>
      <tr style="background:#fee2e2"><td>❌ confident, wrong</td><td>0.1</td><td>0.81</td><td>2.303</td><td>3.322</td></tr>
      <tr style="background:#fee2e2"><td>❌ very confident, wrong</td><td>0.01</td><td>0.98</td><td>4.605</td><td>6.644</td></tr>
      <tr style="background:#fee2e2"><td>❌ almost certain, wrong</td><td>0.001</td><td>0.998</td><td><b>6.908</b></td><td>9.966</td></tr></table>
    <ul class="pts">
      <li>MSE can never be more than <b>1</b> for a probability: going from "confident wrong" (0.81) to "almost certain wrong" (0.998) hardly changes it.</li>
      <li>CE has <b>no upper limit</b>: every time the model becomes 10 times more sure of the wrong answer, CE grows by ln 10 = 2.303.</li>
      <li>CE in bits = CE in nats ÷ ln 2 (= × 1.4427). ML libraries use nats (natural log); Topic 12 used bits.</li>
    </ul>
    <div class="remember"><b>This is why classifiers are trained with CE:</b> a model that is sure and wrong gets a big penalty and a big push to change. MSE treats "sure and wrong" almost the same as "a bit wrong".</div>`,
    tb: `
    <p>True answer: mazhai (${T('t = 1')}). Ainju vera models ainju probabilities ${T('y')} kudukkudhu:</p>
    <table class="t mini"><tr><th>Case</th><th>${T('y')}</th><th>MSE ${T('(1-y)^2')}</th><th>CE ${T(R`-\ln y`)} (nats)</th><th>CE bits-la ${T(R`-\log_2 y`)}</th></tr>
      <tr style="background:#dcfce7"><td>✅ confident, correct</td><td>0.9</td><td>0.01</td><td>0.105</td><td>0.152</td></tr>
      <tr style="background:#fef9c3"><td>⚠ unsure</td><td>0.5</td><td>0.25</td><td>0.693</td><td>1.000</td></tr>
      <tr style="background:#fee2e2"><td>❌ confident, thappu</td><td>0.1</td><td>0.81</td><td>2.303</td><td>3.322</td></tr>
      <tr style="background:#fee2e2"><td>❌ romba confident, thappu</td><td>0.01</td><td>0.98</td><td>4.605</td><td>6.644</td></tr>
      <tr style="background:#fee2e2"><td>❌ kittatthatta sure, thappu</td><td>0.001</td><td>0.998</td><td><b>6.908</b></td><td>9.966</td></tr></table>
    <ul class="pts">
      <li>Probability-ku MSE eppovum <b>1</b>-ku mela pogaadhu: "confident thappu" (0.81)-la irundhu "kittatthatta sure thappu" (0.998)-ku adhu konjam kooda maaradhu.</li>
      <li>CE-ku <b>upper limit illa</b>: model thappaana answer-la 10 madangu adhigam sure aagum bodhellam CE ln 10 = 2.303 yerum.</li>
      <li>Bits-la CE = nats-la CE ÷ ln 2 (= × 1.4427). ML libraries nats (natural log) use pannum; Topic 12 bits use panniche.</li>
    </ul>
    <div class="remember"><b>Adhanaala dhaan classifiers CE-la train aagudhu:</b> sure-aa thappu sonna model-ku periya penalty, maara periya thallu. MSE "sure-aa thappu"-vaiyum "konjam thappu"-vaiyum kittatthatta ore maadhiri paakkum.</div>`,
    help: { say: 'For t = 1, MSE = (1 − y)² stays below 1, but CE = −ln y grows without limit as y → 0. CE punishes confident mistakes much more.',
      steps: [['Confident right, y = 0.9:', R`(0.1)^2 = 0.01,\quad -\ln 0.9 = 0.105`], ['Unsure, y = 0.5:', R`(0.5)^2 = 0.25,\quad -\ln 0.5 = 0.693`], ['Confident wrong, y = 0.1:', R`(0.9)^2 = 0.81,\quad -\ln 0.1 = 2.303`], ['Ten times more sure of the wrong answer, y = 0.01:', R`0.98,\quad -\ln 0.01 = 4.605 = 2 \times 2.303`], ['Bits from nats:', R`0.693 / \ln 2 = 1 \text{ bit}`]],
      answer: 'From y = 0.9 to y = 0.001, MSE rises from 0.01 to 0.998 (stops near 1); CE rises from 0.105 to 6.908 (no limit).',
      tg: { say: 't = 1-ku MSE = (1 − y)² 1-ku keezha nikkum, aana CE = −ln y, y → 0 aaga aaga limit illaama yerum. CE confident thappugalai romba adhigam punish pannum.',
        steps: ['Confident correct, y = 0.9:', 'Unsure, y = 0.5:', 'Confident thappu, y = 0.1:', 'Thappaana answer-la 10 madangu adhigam sure, y = 0.01:', 'Nats-la irundhu bits:'],
        answer: 'y = 0.9-la irundhu y = 0.001 varaikkum MSE 0.01 → 0.998 (1 kitta nikkum); CE 0.105 → 6.908 (limit illa).' } },
    check: { q: 'For t = 1, the model changes from y = 0.1 to y = 0.01. By how much does the CE increase?', opts: ['by 0.17', 'by 2.303 (= ln 10)', 'it doubles to 0.02'], ans: 1,
      why: '−ln 0.01 − (−ln 0.1) = 4.605 − 2.303 = 2.303 = ln 10. MSE only moves from 0.81 to 0.98 (by 0.17).', hint: 'Every factor of 10 in y adds ln 10 to −ln y.',
      tg: { q: 't = 1, model y = 0.1-la irundhu y = 0.01-ku maarudhu. CE evlo yerum?', why: '−ln 0.01 − (−ln 0.1) = 4.605 − 2.303 = 2.303 = ln 10. MSE 0.81-la irundhu 0.98 (0.17) dhaan.', hint: 'y-la ovvoru 10 madangu-kkum −ln y-la ln 10 serum.' } } },

  { k: 'New word', t: 'Categorical cross-entropy with softmax and one-hot targets', b: `
    <p>With <b>K classes</b> the network has K outputs passed through <b>softmax</b> (Topic 36): ${T(R`y_k = e^{z_k} / \sum_j e^{z_j}`)}, all positive and adding to 1. The target is <b>one-hot</b>: 1 for the true class, 0 for the others.</p>
    <div class="fbox">${tex(R`L = -\sum_{k=1}^{K} t_k \ln y_k = -\ln y_{\text{true class}}`)}</div>
    <table class="t mini"><tr><th></th><th>Sunny</th><th>Cloudy</th><th>Rainy</th></tr>
      <tr><td>logits ${T('z')}</td><td>1</td><td>0.5</td><td>2</td></tr>
      <tr><td>${T('e^{z}')}</td><td>2.718</td><td>1.649</td><td>7.389</td></tr>
      <tr><td>softmax ${T('y')} (÷ 11.756)</td><td>0.231</td><td>0.140</td><td><b>0.629</b></td></tr>
      <tr><td>one-hot ${T('t')} (it rained)</td><td>0</td><td>0</td><td>1</td></tr>
      <tr><td>${T(R`-t_k \ln y_k`)}</td><td>0</td><td>0</td><td><b>0.464</b></td></tr></table>
    <p>So ${T(R`L = -\ln 0.629 = 0.464`)}. Binary CE is just this with K = 2 classes (y and 1 − y).</p>
    <p><b>Entropy and KL (brief).</b> For any target distribution ${T('t')}: ${T(R`H(t, y) = H(t) + D_{KL}(t\,\|\,y)`)}. A one-hot target has entropy ${T('H(t) = 0')}, so minimising CE = minimising the KL divergence: making the model's distribution match the truth. Soft target ${T('t = [0.5, 0.5]')}, ${T('y = [0.8, 0.2]')}: CE = 0.916 = H 0.693 + KL 0.223.</p>`,
    tb: `
    <p><b>K classes</b> irundha network-ku K outputs, adhu <b>softmax</b> (Topic 36) vazhiyaa pogum: ${T(R`y_k = e^{z_k} / \sum_j e^{z_j}`)}, ellam positive, mottham 1. Target <b>one-hot</b>: true class-ku 1, meedhi ellam 0.</p>
    <div class="fbox">${tex(R`L = -\sum_{k=1}^{K} t_k \ln y_k = -\ln y_{\text{true class}}`)}</div>
    <table class="t mini"><tr><th></th><th>Sunny</th><th>Cloudy</th><th>Rainy</th></tr>
      <tr><td>logits ${T('z')}</td><td>1</td><td>0.5</td><td>2</td></tr>
      <tr><td>${T('e^{z}')}</td><td>2.718</td><td>1.649</td><td>7.389</td></tr>
      <tr><td>softmax ${T('y')} (÷ 11.756)</td><td>0.231</td><td>0.140</td><td><b>0.629</b></td></tr>
      <tr><td>one-hot ${T('t')} (mazhai vandhuchu)</td><td>0</td><td>0</td><td>1</td></tr>
      <tr><td>${T(R`-t_k \ln y_k`)}</td><td>0</td><td>0</td><td><b>0.464</b></td></tr></table>
    <p>So ${T(R`L = -\ln 0.629 = 0.464`)}. Binary CE = idhe, K = 2 classes-oda (y, 1 − y).</p>
    <p><b>Entropy, KL (surukkamaa).</b> Endha target distribution ${T('t')}-kkum: ${T(R`H(t, y) = H(t) + D_{KL}(t\,\|\,y)`)}. One-hot target-oda entropy ${T('H(t) = 0')}, so CE-a minimise panna = KL divergence-a minimise panradhu: model distribution-a unmai-oda match pannuradhu. Soft target ${T('t = [0.5, 0.5]')}, ${T('y = [0.8, 0.2]')}: CE = 0.916 = H 0.693 + KL 0.223.</p>`,
    help: { say: 'Softmax turns scores into probabilities. The one-hot target multiplies every log by 0 except the true class, so the loss is −ln of the true class probability.',
      words: [['Softmax', ph('turns K scores into K probabilities that add to 1', 'K scores-a mottham 1 aagura K probabilities-aa maatthum')], ['One-hot', ph('target vector with 1 for the true class and 0 elsewhere', 'true class-ku 1, meedhi idathula 0 irukura target vector')], ['KL divergence', ph('extra surprise from using y when the truth is t; 0 when y = t', 't unmai-aa irukumbodhu y use panradhaala vara extra surprise; y = t-na 0')]],
      formula: [[R`L = -\sum_k t_k \ln y_k`, ph('Categorical CE: the one-hot target picks −ln of the true class probability.', 'Categorical CE: one-hot target true class probability-oda −ln-a edukkum.')], [R`H(t,y) = H(t) + D_{KL}(t\|y)`, ph('Cross-entropy = entropy of the truth + KL divergence.', 'Cross-entropy = unmai-oda entropy + KL divergence.')]],
      symbols: [[T('z_k'), ph('score (logit) of class k before softmax', 'softmax-ku munnaadi class k-oda score (logit)'), '1, 0.5, 2'], [T('y_k'), ph('softmax probability of class k', 'class k-oda softmax probability'), '0.231, 0.140, 0.629'], [T('t_k'), ph('one-hot target: 1 for the true class', 'one-hot target: true class-ku 1'), '0, 0, 1']],
      steps: [['Exponentials:', R`e^{1} = 2.718,\ e^{0.5} = 1.649,\ e^{2} = 7.389`], ['Sum and divide:', R`\Sigma = 11.756;\ y = 0.231,\ 0.140,\ 0.629`], ['One-hot keeps only Rainy:', R`L = -\ln 0.629 = 0.464`], ['If the true class were Cloudy:', R`L = -\ln 0.140 = 1.964`], ['KL example: H = ln 2 = 0.693, CE = −½(ln 0.8 + ln 0.2) = 0.916:', R`D_{KL} = 0.916 - 0.693 = 0.223`]],
      answer: 'Softmax y = [0.231, 0.140, 0.629]; CCE for "Rainy" = 0.464.',
      tg: { say: 'Softmax scores-a probabilities-aa maatthum. One-hot target true class thavira ella log-ayum 0-aal multiply pannum, so loss = true class probability-oda −ln.',
        steps: ['Exponentials:', 'Add panni divide:', 'One-hot Rainy-a mattum vechukkum:', 'True class Cloudy-aa irundha:', 'KL example: H = ln 2 = 0.693, CE = −½(ln 0.8 + ln 0.2) = 0.916:'],
        answer: 'Softmax y = [0.231, 0.140, 0.629]; "Rainy"-ku CCE = 0.464.' } },
    check: { q: 'Softmax output [0.2, 0.7, 0.1], true class is the 3rd. What is the categorical CE?', opts: ['−ln 0.7 = 0.357', '−ln 0.1 = 2.303', '−(ln 0.2 + ln 0.7 + ln 0.1)'], ans: 1,
      why: 'The one-hot target [0, 0, 1] keeps only −ln y₃ = −ln 0.1 = 2.303. The model was confident in the wrong class.', hint: 'Only the true class term survives.',
      tg: { q: 'Softmax output [0.2, 0.7, 0.1], true class 3-vadhu. Categorical CE enna?', why: 'One-hot target [0, 0, 1] −ln y₃ = −ln 0.1 = 2.303-a mattum vechukkum. Model thappaana class-la confident.', hint: 'True class term mattum dhaan nikkum.' } } },

  { k: 'Warning', t: 'The log(0) problem and clipping with ε', b: `
    <p>If the model outputs exactly ${T('y = 0')} for a true "yes", then ${T(R`-\ln 0 = \infty`)}. One such example makes the cost <b>infinite</b>, and the next gradient becomes <code>nan</code> (not a number): training is destroyed. A sigmoid never gives exactly 0 in theory, but a computer rounds ${T(R`\sigma(-40)`)} to 0.</p>
    <div class="fbox">${tex(R`y \leftarrow \min\big(\max(y, \varepsilon),\ 1 - \varepsilon\big)\qquad \text{e.g. } \varepsilon = 10^{-15}`)}</div>
    <table class="t mini"><tr><th>ε</th><th>${L2s('largest possible loss', 'maximum loss')} ${T(R`-\ln\varepsilon`)}</th><th>${L2s('comment', 'comment')}</th></tr>
      <tr><td>${T('10^{-17}')}</td><td>39.1</td><td>❌ in float64, 1 − 10⁻¹⁷ rounds to exactly 1, so ln(1 − y) can still be ln 0</td></tr>
      <tr><td>${T('10^{-15}')}</td><td>34.5</td><td>✅ common choice (numpy code, older sklearn)</td></tr>
      <tr><td>${T('10^{-7}')}</td><td>16.1</td><td>✅ Keras default</td></tr>
      <tr><td>${T('10^{-2}')}</td><td>4.6</td><td>❌ too big: 0.001 and 0.01 look the same, real mistakes are hidden</td></tr></table>
    <div class="remember"><b>Rule:</b> always clip before the log. Frameworks also offer a safer route: give the loss the raw score z ("from logits") and let it compute ${T(R`\ln\sigma(z)`)} without ever forming 0.</div>`,
    tb: `
    <p>Unmai "yes"-ku model sariyaa ${T('y = 0')} kuduthaa, ${T(R`-\ln 0 = \infty`)}. Appadi oru example cost-a <b>infinite</b> aakkum, adutha gradient <code>nan</code> (not a number) aagum: training ozhinjudum. Theory-la sigmoid sariyaa 0 kudukkaadhu, aana computer ${T(R`\sigma(-40)`)}-a 0-ku round pannidum.</p>
    <div class="fbox">${tex(R`y \leftarrow \min\big(\max(y, \varepsilon),\ 1 - \varepsilon\big)\qquad \text{e.g. } \varepsilon = 10^{-15}`)}</div>
    <table class="t mini"><tr><th>ε</th><th>${L2s('largest possible loss', 'maximum loss')} ${T(R`-\ln\varepsilon`)}</th><th>${L2s('comment', 'comment')}</th></tr>
      <tr><td>${T('10^{-17}')}</td><td>39.1</td><td>❌ float64-la 1 − 10⁻¹⁷ sariyaa 1-ku round aagum, so ln(1 − y) innum ln 0 aagalaam</td></tr>
      <tr><td>${T('10^{-15}')}</td><td>34.5</td><td>✅ common choice (numpy code, pazhaya sklearn)</td></tr>
      <tr><td>${T('10^{-7}')}</td><td>16.1</td><td>✅ Keras default</td></tr>
      <tr><td>${T('10^{-2}')}</td><td>4.6</td><td>❌ romba periyadhu: 0.001-um 0.01-um ore maadhiri, unmaiyaana thappugal maraiyum</td></tr></table>
    <div class="remember"><b>Rule:</b> log-ku munnaadi eppovum clip pannunga. Frameworks innoru safe vazhi-um kudukkum: loss-ku raw score z kudunga ("from logits"), adhu 0 uruvaakkaama ${T(R`\ln\sigma(z)`)}-a kandupidikkum.</div>`,
    help: { say: 'ln 0 is minus infinity. Clipping y into [ε, 1 − ε] caps the loss at −ln ε, which is big enough to punish but finite.',
      words: [['Clipping', ph('forcing a number to stay between a lower and an upper limit', 'oru number-a lower, upper limit-ku naduvula nikka vekkuradhu')], ['nan', ph('"not a number": the result of ∞ − ∞ or 0 × ∞', '"not a number": ∞ − ∞ illa 0 × ∞-oda result')]],
      formula: [[R`y \leftarrow \min(\max(y,\varepsilon), 1-\varepsilon)`, ph('Clip before the log so the loss is at most −ln ε.', 'Log-ku munnaadi clip: loss max −ln ε.')]],
      symbols: [[T(R`\varepsilon`), 'a tiny number that keeps log away from 0', R`10^{-15}`]],
      steps: [['Unclipped, t = 1, y = 0:', R`-\ln 0 = \infty`], ['Clip y to ε = 10⁻¹⁵:', R`-\ln 10^{-15} = 15\ln 10 = 34.54`], ['With ε = 10⁻⁷:', R`7 \ln 10 = 16.12`], ['Too big ε = 0.01: y = 0.001 becomes 0.01:', R`-\ln 0.01 = 4.61 \text{ instead of } 6.91`]],
      answer: 'Clipping turns ∞ into 34.54 (ε = 10⁻¹⁵) or 16.12 (ε = 10⁻⁷). ε must be tiny but not below about 10⁻¹⁶.',
      tg: { say: 'ln 0 = minus infinity. y-a [ε, 1 − ε]-kulla clip panna loss −ln ε-la nikkum: punish panna podhum, aana finite.',
        steps: ['Clip illaama, t = 1, y = 0:', 'ε = 10⁻¹⁵-ku clip:', 'ε = 10⁻⁷-oda:', 'Romba periya ε = 0.01: y = 0.001, 0.01 aagidum:'],
        answer: 'Clipping ∞-a 34.54 (ε = 10⁻¹⁵) illa 16.12 (ε = 10⁻⁷) aakkum. ε romba chinnadhaa irukkanum, aana 10⁻¹⁶-ku keezha illa.' } },
    check: { q: 'With ε = 10⁻⁷, what is the largest loss one example can add to the binary CE?', opts: ['∞', ['about 16.1', 'kittatthatta 16.1'], '10⁻⁷'], ans: 1,
      why: 'The worst clipped probability is ε, so the loss is at most −ln 10⁻⁷ = 7 ln 10 = 16.12.', hint: 'Loss = −ln(clipped y).',
      tg: { q: 'ε = 10⁻⁷-la oru example binary CE-la serkkura maximum loss enna?', why: 'Mosamaana clipped probability ε, so loss max −ln 10⁻⁷ = 7 ln 10 = 16.12.', hint: 'Loss = −ln(clipped y).' } } },

  { k: 'Step 2 of the theory', t: 'Why CE + sigmoid gives the clean gradient y − t', b: `
    <p>Output neuron: ${T(R`z = \sum w_j x_j + b`)}, ${T(R`y = \sigma(z)`)}, and from Topic 36 ${T(R`\sigma'(z) = y(1-y)`)}. Backprop needs ${T(R`\partial E/\partial z`)} (called ${T(R`\delta`)}). Compare the two losses:</p>
    <table class="t mini"><tr><th>Loss</th><th>${T(R`\partial E/\partial y`)}</th><th>${T(R`\partial y/\partial z`)}</th><th>${T(R`\delta = \partial E/\partial z`)}</th></tr>
      <tr><td>MSE ${T(R`\tfrac12(t-y)^2`)}</td><td>${T('y - t')}</td><td>${T('y(1-y)')}</td><td>${T('(y - t)\\,y(1-y)')}</td></tr>
      <tr><td>CE ${T(R`-[t\ln y + (1-t)\ln(1-y)]`)}</td><td>${T(R`\frac{y-t}{y(1-y)}`)}</td><td>${T('y(1-y)')}</td><td><b>${T('y - t')}</b></td></tr></table>
    <p>The factor ${T('y(1-y)')} is at most 0.25 and is <b>almost 0</b> when the sigmoid is saturated (y near 0 or 1). With MSE a neuron that is <b>confidently wrong</b> (t = 1, z = −4, y = 0.018) gets δ = −0.017: it barely learns. With CE the factor cancels and δ = −0.982: <b>57 times</b> bigger.</p>
    <div class="remember"><b>Same for softmax + categorical CE:</b> ${T(R`\partial E/\partial z_k = y_k - t_k`)}. This pair (sigmoid/softmax + CE) is the default for classifiers; MSE stays with linear outputs for regression, where ${T(R`\delta = y - t`)} as well.</div>`,
    tb: `
    <p>Output neuron: ${T(R`z = \sum w_j x_j + b`)}, ${T(R`y = \sigma(z)`)}, Topic 36-la irundhu ${T(R`\sigma'(z) = y(1-y)`)}. Backprop-ku ${T(R`\partial E/\partial z`)} (${T(R`\delta`)}) venum. Rendu losses-ayum compare pannunga:</p>
    <table class="t mini"><tr><th>Loss</th><th>${T(R`\partial E/\partial y`)}</th><th>${T(R`\partial y/\partial z`)}</th><th>${T(R`\delta = \partial E/\partial z`)}</th></tr>
      <tr><td>MSE ${T(R`\tfrac12(t-y)^2`)}</td><td>${T('y - t')}</td><td>${T('y(1-y)')}</td><td>${T('(y - t)\\,y(1-y)')}</td></tr>
      <tr><td>CE ${T(R`-[t\ln y + (1-t)\ln(1-y)]`)}</td><td>${T(R`\frac{y-t}{y(1-y)}`)}</td><td>${T('y(1-y)')}</td><td><b>${T('y - t')}</b></td></tr></table>
    <p>${T('y(1-y)')} factor max 0.25, sigmoid saturate aanaa (y 0 illa 1 kitta) <b>kittatthatta 0</b>. MSE-la <b>confident-aa thappaana</b> neuron (t = 1, z = −4, y = 0.018)-ku δ = −0.017: kathukkave kathukkaadhu. CE-la factor cancel aagi δ = −0.982: <b>57 madangu</b> periyadhu.</p>
    <div class="remember"><b>Softmax + categorical CE-kkum adhe:</b> ${T(R`\partial E/\partial z_k = y_k - t_k`)}. Indha jodi (sigmoid/softmax + CE) dhaan classifiers-ku default; MSE regression-ku linear outputs-oda irukkum, anga-um ${T(R`\delta = y - t`)}.</div>`,
    derive: { title: 'Derive δ = ∂E/∂z for CE + sigmoid and for MSE + sigmoid', steps: [
      ['Sigmoid derivative (Topic 36):', R`y = \frac{1}{1+e^{-z}} \Rightarrow \frac{dy}{dz} = y(1-y)`],
      ['Differentiate CE with respect to y (d ln y / dy = 1/y):', R`\frac{\partial E}{\partial y} = -\frac{t}{y} + \frac{1-t}{1-y}`],
      ['Common denominator:', R`= \frac{-t(1-y) + (1-t)y}{y(1-y)} = \frac{y - t}{y(1-y)}`],
      ['Chain rule: multiply by dy/dz; y(1 − y) cancels:', R`\frac{\partial E}{\partial z} = \frac{y-t}{y(1-y)}\cdot y(1-y) = y - t`],
      ['MSE, E = ½(t − y)²: ∂E/∂y = y − t (Step 1), so:', R`\frac{\partial E}{\partial z} = (y - t)\,y(1-y)`],
      ['Saturated and wrong: t = 1, z = −4, y = σ(−4) = 0.018:', R`\text{CE: } -0.982\qquad \text{MSE: } -0.982 \times 0.018 \times 0.982 = -0.017`],
      ['Softmax + categorical CE, using ∂y<sub>j</sub>/∂z<sub>k</sub> = y<sub>j</sub>(δ<sub>jk</sub> − y<sub>k</sub>) and Σ t<sub>j</sub> = 1:', R`\frac{\partial E}{\partial z_k} = -\sum_j t_j(\delta_{jk} - y_k) = y_k - t_k`],
    ], tg: { title: 'CE + sigmoid-ku, MSE + sigmoid-ku δ = ∂E/∂z derive pannalaam', steps: [
      'Sigmoid derivative (Topic 36):',
      'CE-a y-ku differentiate pannunga (d ln y / dy = 1/y):',
      'Common denominator:',
      'Chain rule: dy/dz-aal multiply; y(1 − y) cancel aagum:',
      'MSE, E = ½(t − y)²: ∂E/∂y = y − t (Step 1), so:',
      'Saturate aagi thappu: t = 1, z = −4, y = σ(−4) = 0.018:',
      'Softmax + categorical CE, ∂y<sub>j</sub>/∂z<sub>k</sub> = y<sub>j</sub>(δ<sub>jk</sub> − y<sub>k</sub>), Σ t<sub>j</sub> = 1 use panni:'] } },
    help: { say: 'CE has a 1/(y(1 − y)) in its slope that exactly cancels the sigmoid slope y(1 − y). MSE does not, so when the sigmoid saturates its gradient vanishes.',
      words: [['Saturation', ph('the flat ends of the sigmoid, where y is near 0 or 1 and the slope is almost 0', 'sigmoid-oda flat ends: y 0 illa 1 kitta, slope kittatthatta 0')], ['Vanishing gradient', ph('a gradient so small that the weights hardly move', 'weights nagaraave nagaraadha alavu chinna gradient')], ['δ (delta)', ph('∂E/∂z: the error signal of a neuron used by backprop', '∂E/∂z: backprop use panra neuron-oda error signal')]],
      formula: [[R`\delta_{\text{CE}} = y - t,\quad \delta_{\text{MSE}} = (y-t)\,y(1-y)`, ph('CE + sigmoid: clean gradient. MSE + sigmoid: multiplied by the sigmoid slope, which vanishes when saturated.', 'CE + sigmoid: clean gradient. MSE + sigmoid: sigmoid slope-aal multiply, saturate aanaa vanish.')]],
      symbols: [[T('z'), ph('the neuron\'s input (weighted sum + bias)', 'neuron-oda input (weighted sum + bias)'), '−4'], [T('y(1-y)'), ph('slope of the sigmoid; at most 0.25', 'sigmoid slope; max 0.25'), '0.0177 at z = −4']],
      steps: [['z = 0, y = 0.5, t = 1:', R`\delta_{CE} = -0.5,\ \delta_{MSE} = -0.5 \times 0.25 = -0.125`], ['z = −4, y = 0.018:', R`\delta_{CE} = -0.982,\ \delta_{MSE} = -0.017`], ['Ratio CE / MSE:', R`\frac{1}{y(1-y)} = \frac{1}{0.0177} = 56.6`], ['z = −6, y = 0.0025:', R`\delta_{CE} = -0.998,\ \delta_{MSE} = -0.0025\ (405\times \text{ smaller})`]],
      answer: 'At z = −4 (confidently wrong) CE gives −0.982, MSE gives −0.017: CE learns about 57 times faster there.',
      tg: { say: 'CE slope-la 1/(y(1 − y)) irukku, adhu sigmoid slope y(1 − y)-a sariyaa cancel pannum. MSE-la illa, so sigmoid saturate aanaa adhoda gradient kaanaama poagum.',
        steps: ['z = 0, y = 0.5, t = 1:', 'z = −4, y = 0.018:', 'Ratio CE / MSE:', 'z = −6, y = 0.0025:'],
        answer: 'z = −4-la (confident-aa thappu) CE −0.982, MSE −0.017: anga CE kittatthatta 57 madangu vegamaa kathukkum.' } },
    check: { q: 'A sigmoid output neuron has t = 1 and y = 0.02 (saturated, wrong). Which loss gives the larger gradient ∂E/∂z?', opts: [['MSE, because it squares the error', 'MSE, yenna error-a square pannudhu'], ['CE: δ = y − t = −0.98', 'CE: δ = y − t = −0.98'], ['Both are equal', 'Rendum equal']], ans: 1,
      why: 'CE: −0.98. MSE: −0.98 × 0.02 × 0.98 = −0.019, about 50 times smaller, because of the factor y(1 − y).', hint: 'Multiply by y(1 − y) for MSE.',
      tg: { q: 'Sigmoid output neuron t = 1, y = 0.02 (saturate, thappu). Endha loss periya gradient ∂E/∂z kudukkum?', why: 'CE: −0.98. MSE: −0.98 × 0.02 × 0.98 = −0.019, y(1 − y) factor-aala kittatthatta 50 madangu chinnadhu.', hint: 'MSE-ku y(1 − y)-aal multiply pannunga.' } } },

  { k: 'See it happen', real: true, t: 'Gradient race: CE vs MSE as z moves into saturation', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. The target is t = 1. The neuron\'s input z moves from 4 (right and confident) down to −6 (wrong and confident). <b>Top:</b> the two gradients as bars and as curves. <b>Left:</b> the formulas, the lit one is used now. <b>Right:</b> every value and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. Target t = 1. Neuron input z 4-la (correct, confident) irundhu −6 (thappu, confident) varaikkum keezha varudhu. <b>Mela:</b> rendu gradients bars-aavum curves-aavum. <b>Left:</b> formulas, light aanadhu ippo use aagudhu. <b>Right:</b> ovvoru value-um, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="gradflow"></div>`,
    help: { say: 'As z goes more negative the output y falls towards 0, the miss y − t approaches −1, so the CE gradient grows to −1. The MSE gradient first grows, then collapses because y(1 − y) goes to 0.',
      steps: [['z = 2: y = 0.881 (right).', R`\delta_{CE} = -0.119,\ \delta_{MSE} = -0.0125`], ['z = 0: y = 0.5 (unsure).', R`\delta_{CE} = -0.5,\ \delta_{MSE} = -0.125`], ['z = −2: y = 0.119 (wrong).', R`\delta_{CE} = -0.881,\ \delta_{MSE} = -0.0925`], ['z = −4: y = 0.018 (very wrong).', R`\delta_{CE} = -0.982,\ \delta_{MSE} = -0.0173`], ['z = −6:', R`\delta_{CE} = -0.998,\ \delta_{MSE} = -0.0025`]],
      answer: 'The worse the mistake, the stronger the CE push; MSE pushes hardest near z ≈ −1 and then gives up.',
      tg: { say: 'z innum negative aaga aaga output y 0 pakkam vizhum, miss y − t −1 pakkam pogum, so CE gradient −1 varaikkum valarum. MSE gradient modhalla valarum, appuram y(1 − y) 0 aagradhaala vizhundhudum.',
        steps: ['z = 2: y = 0.881 (correct).', 'z = 0: y = 0.5 (unsure).', 'z = −2: y = 0.119 (thappu).', 'z = −4: y = 0.018 (romba thappu).', 'z = −6:'],
        answer: 'Thappu evlo mosam-o, CE thallu avlo strong; MSE z ≈ −1 kitta romba thallum, appuram vittudum.' } },
    check: { q: 'Where is the MSE gradient (for t = 1) the strongest?', opts: [['At z = −6, the worst mistake', 'z = −6, mosamaana thappu'], ['Near z ≈ −1, a moderate mistake', 'z ≈ −1 kitta, nadutthara thappu'], ['At z = 4, when right', 'z = 4, correct-aa irukumbodhu']], ans: 1,
      why: '(y − 1)·y(1 − y) is largest in size around y ≈ 1/3 (z ≈ −0.7): −0.144 at z = −1. For more negative z the factor y(1 − y) kills it.', hint: 'Look at the MSE curve: it rises and then falls.',
      tg: { q: 'MSE gradient (t = 1) enga romba strong?', why: '(y − 1)·y(1 − y) size y ≈ 1/3 (z ≈ −0.7) kitta periyadhu: z = −1-la −0.144. Innum negative z-ku y(1 − y) factor adha kollum.', hint: 'MSE curve paarunga: yeri appuram irangum.' } } },

  { k: 'New word', t: 'MCE: the mean classification error', b: `
    ${wordBox('Mean Classification Error (MCE)', 'Turn every output into a class decision and <b>count how many are wrong</b>. Divide by the number of examples. It is the error rate: 1 − accuracy.', `${T(R`\text{MCE} = \frac1N\sum_{i=1}^{N}\big[\hat c_i \ne c_i\big]`)}, where ${T(R`\hat c = 1`)} if ${T(R`y \ge 0.5`)} (binary) or ${T(R`\hat c = \arg\max_k y_k`)} (softmax). Each term is the <b>0–1 loss</b>: 0 if right, 1 if wrong.`, 'MCE is what a user cares about ("wrong 1 day in 5"), so we <b>report</b> it on test data. But it cannot be used to <b>train</b> with gradient descent: it is flat almost everywhere.', { plain: 'Ovvoru output-ayum oru class decision-aa maatthi <b>evlo thappu nu ennunga</b>. Examples ennikkai-aal divide pannunga. Idhu error rate: 1 − accuracy.', ml: 'User-ku mukkiyam MCE dhaan ("5 naal-la 1 naal thappu"), so test data-la adha <b>report</b> pannrom. Aana gradient descent-la <b>train</b> panna mudiyaadhu: kittatthatta ella idathulayum flat.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('A word of warning about the name: some textbooks use "MCE" for <b>mean cross-entropy</b> (the CE averaged over examples). In this course <b>MCE = mean classification error</b>; if a question says "mean cross-entropy", just compute the average CE. Press <b>Play</b>: Kavitha\'s six forecasts are turned into calls and the wrong ones are counted.', 'Peyar pathi oru warning: sila textbooks "MCE"-a <b>mean cross-entropy</b>-ku (examples mela average CE) use pannuvaanga. Indha course-la <b>MCE = mean classification error</b>; question "mean cross-entropy" nu sonna, average CE-a calculate pannunga. <b>Play</b> press pannunga: Kavitha-voda 6 forecasts calls-aa maari, thappaanadhu ennappadum.')}</p>
    <div class="anim" data-anim="mcecount"></div>`,
    help: { say: 'Threshold each probability (≥ 0.5 means class 1), compare with the target, count the mismatches and divide by N. Accuracy is the rest.',
      words: [['0–1 loss', ph('loss of one example: 0 if the class is right, 1 if wrong', 'oru example loss: class correct-na 0, thappu-na 1')], ['Accuracy', ph('fraction of examples classified correctly = 1 − MCE', 'correct-aa classify aana examples fraction = 1 − MCE')], ['Threshold', ph('the cut-off that turns a probability into a class (usually 0.5)', 'probability-a class-aa maatthura cut-off (vazhakkamaa 0.5)')], ['argmax', ph('the position of the largest value: the predicted class for softmax', 'periya value-oda position: softmax-ku predicted class')]],
      formula: [[R`\text{MCE} = \tfrac1N\sum[\hat c_i \ne c_i] = 1 - \text{accuracy}`, ph('Fraction of examples put in the wrong class (0–1 loss averaged).', 'Thappaana class-la pona examples fraction (0–1 loss average).')]],
      symbols: [[T(R`\hat c_i`), ph('predicted class of example i', 'example i-oda predicted class'), '1, 1, 0, 0, 0, 1'], [T('c_i'), ph('true class of example i', 'example i-oda true class'), '1, 1, 1, 0, 0, 0'], [T(R`[\cdot]`), ph('1 if the statement inside is true, else 0', 'ulla irukura statement unmai-na 1, illana 0'), R`[1 \ne 0] = 1`]],
      steps: [['Calls with y ≥ 0.5:', R`0.9, 0.6, 0.2, 0.1, 0.4, 0.7 \to 1, 1, 0, 0, 0, 1`], ['Compare with t = 1, 1, 1, 0, 0, 0:', R`[\ne] = 0, 0, 1, 0, 0, 1`], ['Count and divide:', R`\text{MCE} = 2/6 = 0.333`], ['Accuracy:', R`1 - 0.333 = 0.667`]],
      answer: 'Kavitha: 2 wrong calls in 6, MCE = 0.333, accuracy = 0.667.',
      tg: { say: 'Ovvoru probability-ayum threshold pannunga (≥ 0.5 = class 1), target-oda compare panni, mismatches-a enni N-aal divide pannunga. Meedhi dhaan accuracy.',
        steps: ['y ≥ 0.5-oda calls:', 't = 1, 1, 1, 0, 0, 0-oda compare:', 'Enni divide pannunga:', 'Accuracy:'],
        answer: 'Kavitha: 6-la 2 thappu calls, MCE = 0.333, accuracy = 0.667.' } },
    check: { q: 'A classifier is right on 46 of 50 test examples. What is its MCE?', opts: ['0.92', '0.08', '4'], ans: 1,
      why: '4 wrong out of 50: MCE = 4/50 = 0.08 = 1 − 0.92.', hint: 'MCE = wrong ÷ total.',
      tg: { q: 'Oru classifier 50 test examples-la 46 correct. Adhoda MCE enna?', why: '50-la 4 thappu: MCE = 4/50 = 0.08 = 1 − 0.92.', hint: 'MCE = thappu ÷ mottham.' } } },

  { k: 'Worked example', t: 'MCE from a confusion matrix, and why it cannot train', b: `
    <p>A 3-class weather model is tested on 50 days. Rows are the true weather, columns the prediction:</p>
    ${CM_TABLE(CM3)}
    <ul class="pts">
      <li>Correct = diagonal: 18 + 12 + 10 = <b>40</b>. Wrong = everything off the diagonal: 2 + 3 + 3 + 2 = <b>10</b>.</li>
      <li><b>MCE = 10 / 50 = 0.20</b>, accuracy = 0.80. Per class: Sunny 2/20 = 0.10, Cloudy 6/18 = 0.333, Rainy 2/12 = 0.167. Cloudy days are the hardest.</li>
    </ul>
    <p><b>Why gradient descent cannot use MCE.</b> Training nudges Kavitha's day-3 probability (t = 1) upwards:</p>
    <table class="t mini"><tr><th>${T('y')}</th><th>0.20</th><th>0.30</th><th>0.45</th><th>0.55</th></tr>
      <tr><td>CE ${T(R`-\ln y`)}</td><td>1.609</td><td>1.204</td><td>0.799</td><td>0.598</td></tr>
      <tr><td>0–1 loss</td><td>1</td><td>1</td><td>1</td><td><b>0</b></td></tr></table>
    <div class="remember">CE drops smoothly at every step, so its slope says "keep going". The 0–1 loss stays at 1 (slope <b>0</b>: no signal) and then <b>jumps</b> at 0.5 (slope not defined). So we <b>train with CE</b> (or MSE) and <b>report MCE</b>.</div>`,
    tb: `
    <p>3-class weather model 50 naal test aagudhu. Rows = unmaiyaana weather, columns = prediction:</p>
    ${CM_TABLE(CM3)}
    <ul class="pts">
      <li>Correct = diagonal: 18 + 12 + 10 = <b>40</b>. Thappu = diagonal-ku veliya ellam: 2 + 3 + 3 + 2 = <b>10</b>.</li>
      <li><b>MCE = 10 / 50 = 0.20</b>, accuracy = 0.80. Class vaariyaa: Sunny 2/20 = 0.10, Cloudy 6/18 = 0.333, Rainy 2/12 = 0.167. Cloudy naatkal dhaan kashtam.</li>
    </ul>
    <p><b>Gradient descent yen MCE-a use panna mudiyaadhu.</b> Training Kavitha-voda day-3 probability-a (t = 1) mela thalludhu:</p>
    <table class="t mini"><tr><th>${T('y')}</th><th>0.20</th><th>0.30</th><th>0.45</th><th>0.55</th></tr>
      <tr><td>CE ${T(R`-\ln y`)}</td><td>1.609</td><td>1.204</td><td>0.799</td><td>0.598</td></tr>
      <tr><td>0–1 loss</td><td>1</td><td>1</td><td>1</td><td><b>0</b></td></tr></table>
    <div class="remember">Ovvoru step-layum CE smooth-aa korayudhu, so adhoda slope "continue pannu" nu sollum. 0–1 loss 1-laye nikkum (slope <b>0</b>: signal illa), appuram 0.5-la <b>jump</b> pannum (slope not defined). So <b>CE (illa MSE)-la train</b>, <b>MCE-a report</b>.</div>`,
    help: { say: 'MCE = off-diagonal total ÷ grand total. It moves only when a prediction crosses the threshold, so its gradient is 0 or not defined: useless for training, perfect for reporting.',
      words: [['Confusion matrix', ph('table of counts: rows = true class, columns = predicted class', 'counts table: rows = true class, columns = predicted class')], ['Diagonal', ph('cells where predicted = true: the correct ones', 'predicted = true aana cells: correct-aanavai')]],
      formula: [[R`\text{MCE} = 1 - \frac{\sum_k C_{kk}}{\sum_{j,k} C_{jk}}`, ph('MCE from a confusion matrix: 1 − (diagonal ÷ total).', 'Confusion matrix-la irundhu MCE: 1 − (diagonal ÷ mottham).')]],
      symbols: [[T('C_{jk}'), ph('number of examples of true class j predicted as k', 'true class j, k-aa predict aana examples ennikkai'), R`C_{\text{Cloudy,Rainy}} = 3`], [T('N'), 'number of examples', '50']],
      steps: [['Total:', R`N = 20 + 18 + 12 = 50`], ['Diagonal:', R`18 + 12 + 10 = 40`], ['MCE:', R`1 - 40/50 = 10/50 = 0.20`], ['Cloudy row error:', R`(3 + 3)/18 = 0.333`], ['CE at y = 0.45 vs 0.55 for t = 1:', R`0.799 \to 0.598;\ \text{0–1 loss: } 1 \to 0`]],
      answer: 'MCE = 0.20 (accuracy 0.80); Cloudy has the highest class error, 0.333.',
      tg: { say: 'MCE = off-diagonal mottham ÷ grand total. Oru prediction threshold-a thaandumbodhu mattum dhaan adhu maarum, so gradient 0 illa not defined: training-ku useless, report-ku perfect.',
        steps: ['Mottham:', 'Diagonal:', 'MCE:', 'Cloudy row error:', 't = 1-ku y = 0.45 vs 0.55-la CE:'],
        answer: 'MCE = 0.20 (accuracy 0.80); Cloudy class error dhaan adhigam, 0.333.' } },
    check: { q: 'Why is the 0–1 loss useless for gradient descent?', opts: [['It is always too large', 'Eppovum romba periyadhu'], ['Its slope is 0 almost everywhere and not defined at the threshold', 'Slope kittatthatta ella idathulayum 0, threshold-la not defined'], ['It can be negative', 'Negative aagalaam']], ans: 1,
      why: 'Small weight changes do not change any call, so the loss stays flat (zero gradient) until a call flips and the loss jumps.', hint: 'Look at the 0–1 row of the table: 1, 1, 1, 0.',
      tg: { q: 'Gradient descent-ku 0–1 loss yen useless?', why: 'Chinna weight changes endha call-ayum maatthaadhu, so loss flat-aa irukkum (zero gradient), oru call flip aagumbodhu loss jump pannum.', hint: 'Table-oda 0–1 row: 1, 1, 1, 0.' } } },

  { k: 'Compare', t: 'MSE, CE and MCE side by side, and how to choose', b: `
    <table class="t mini"><tr><th></th><th>MSE</th><th>Cross-entropy</th><th>MCE</th></tr>
      <tr><td>Looks at</td><td>size of the miss</td><td>probability of the true answer</td><td>only right / wrong</td></tr>
      <tr><td>Range (probabilities)</td><td>0 to 1</td><td>0 to ∞</td><td>0 to 1</td></tr>
      <tr><td>Smooth (differentiable)?</td><td>yes</td><td>yes</td><td>no (steps)</td></tr>
      <tr><td>Confident wrong (t = 1, y = 0.01)</td><td>0.98</td><td>4.61</td><td>1</td></tr>
      <tr><td>Gradient with sigmoid</td><td>(y − t) y(1 − y): vanishes</td><td>y − t: clean</td><td>0 or not defined</td></tr>
      <tr><td>Use it to</td><td>train regression</td><td>train classifiers</td><td>report classifiers</td></tr>
      <tr><td>Kavitha / Babu / Ravi</td><td>0.245 / 0.327 / 0.250</td><td>0.674 / 1.542 / 0.693</td><td>0.333 / 0.333 / 0.500</td></tr></table>
    <table class="t mini" style="margin-top:10px"><tr><th>Task</th><th>Output layer</th><th>Train with</th><th>Report</th></tr>
      <tr><td>Regression: tomorrow's temperature, house price</td><td>linear</td><td>MSE (½SSE); MAE or Huber if outliers</td><td>RMSE, MAE</td></tr>
      <tr><td>Binary: rain / no rain, spam / not spam</td><td>1 sigmoid</td><td>binary CE</td><td>MCE (accuracy), confusion matrix</td></tr>
      <tr><td>Multi-class: sunny / cloudy / rainy, digits 0–9</td><td>K softmax</td><td>categorical CE</td><td>MCE, per-class error</td></tr></table>
    <div class="remember"><b>Exam line:</b> "MSE for regression, cross-entropy for classification, MCE to report." Give the reason: CE + sigmoid/softmax gives δ = y − t, MSE + sigmoid gives δ = (y − t)y(1 − y), which vanishes when saturated; MCE is not differentiable.</div>`,
    tb: `
    <table class="t mini"><tr><th></th><th>MSE</th><th>Cross-entropy</th><th>MCE</th></tr>
      <tr><td>Edha paakkum</td><td>miss-oda size</td><td>true answer-oda probability</td><td>correct / thappu mattum</td></tr>
      <tr><td>Range (probabilities)</td><td>0 to 1</td><td>0 to ∞</td><td>0 to 1</td></tr>
      <tr><td>Smooth (differentiable)?</td><td>aamaa</td><td>aamaa</td><td>illa (steps)</td></tr>
      <tr><td>Confident thappu (t = 1, y = 0.01)</td><td>0.98</td><td>4.61</td><td>1</td></tr>
      <tr><td>Sigmoid-oda gradient</td><td>(y − t) y(1 − y): vanish</td><td>y − t: clean</td><td>0 illa not defined</td></tr>
      <tr><td>Edhukku</td><td>regression train</td><td>classifiers train</td><td>classifiers report</td></tr>
      <tr><td>Kavitha / Babu / Ravi</td><td>0.245 / 0.327 / 0.250</td><td>0.674 / 1.542 / 0.693</td><td>0.333 / 0.333 / 0.500</td></tr></table>
    <table class="t mini" style="margin-top:10px"><tr><th>Task</th><th>Output layer</th><th>Train</th><th>Report</th></tr>
      <tr><td>Regression: naalai temperature, veedu price</td><td>linear</td><td>MSE (½SSE); outliers-na MAE illa Huber</td><td>RMSE, MAE</td></tr>
      <tr><td>Binary: mazhai / illa, spam / illa</td><td>1 sigmoid</td><td>binary CE</td><td>MCE (accuracy), confusion matrix</td></tr>
      <tr><td>Multi-class: sunny / cloudy / rainy, digits 0–9</td><td>K softmax</td><td>categorical CE</td><td>MCE, class vaariyaa error</td></tr></table>
    <div class="remember"><b>Exam line:</b> "MSE for regression, cross-entropy for classification, MCE to report." Kaaranam-um ezhudhunga: CE + sigmoid/softmax δ = y − t kudukkum, MSE + sigmoid δ = (y − t)y(1 − y), saturate aanaa vanish; MCE differentiable illa.</div>`,
    help: { say: 'Pick the training loss from the output layer: linear → MSE, sigmoid → binary CE, softmax → categorical CE. Report the number users understand: RMSE for numbers, MCE/accuracy for classes.',
      steps: [['Kavitha vs Babu: same calls.', R`\text{MCE}: 0.333 = 0.333`], ['CE separates them:', R`0.674 < 1.542`], ['Ravi (always 0.5): MSE close to Kavitha, but more wrong calls:', R`\text{MSE } 0.250,\ \text{MCE } 0.5`], ['Choice rule:', R`\text{linear}\to\text{MSE},\ \sigma\to\text{BCE},\ \text{softmax}\to\text{CCE}`]],
      answer: 'Train regression with MSE, classifiers with CE; report RMSE or MCE.',
      tg: { say: 'Output layer-a vechu training loss choose pannunga: linear → MSE, sigmoid → binary CE, softmax → categorical CE. Users-ku puriyura number-a report pannunga: numbers-ku RMSE, classes-ku MCE/accuracy.',
        steps: ['Kavitha vs Babu: adhe calls.', 'CE avangala pirikkum:', 'Ravi (eppovum 0.5): MSE Kavitha kitta, aana adhiga thappu calls:', 'Choice rule:'],
        answer: 'Regression-a MSE-la, classifiers-a CE-la train; RMSE illa MCE report.' } },
    check: { q: 'You build a network to recognise 10 handwritten digits. Which pair is right?', opts: [['Linear outputs + MSE, report RMSE', 'Linear outputs + MSE, RMSE report'], ['Softmax outputs + categorical CE, report MCE', 'Softmax outputs + categorical CE, MCE report'], ['Sigmoid + MCE as the training loss', 'Sigmoid + MCE training loss-aa']], ans: 1,
      why: 'Ten classes → softmax + categorical CE for training (clean gradient y − t); the error rate MCE (or accuracy) is reported.', hint: 'Many classes → softmax.',
      tg: { q: '10 kai-ezhuththu digits-a recognise panna network. Endha jodi sari?', why: '10 classes → training-ku softmax + categorical CE (clean gradient y − t); error rate MCE (illa accuracy) report.', hint: 'Niraiya classes → softmax.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>np.mean(t - y)</code></td><td>Positive and negative misses cancel; a bad model looks perfect.</td><td>Square (or abs) first: <code>np.mean((t - y) ** 2)</code></td></tr>
    <tr><td><code>np.log(y)</code> with no clip</td><td>y = 0 gives <code>-inf</code>, then <code>nan</code>; <code>math.log(0)</code> raises <b>ValueError: math domain error</b>.</td><td><code>y = np.clip(y, eps, 1 - eps)</code> first</td></tr>
    <tr><td><code>np.log10</code> or <code>np.log2</code></td><td>Numbers do not match sklearn's <code>log_loss</code> (which uses ln).</td><td>Use the natural log <code>np.log</code></td></tr>
    <tr><td>BCE with only <code>t * np.log(y)</code></td><td>Examples with t = 0 add nothing: the model is never punished for false alarms.</td><td>Add <code>(1 - t) * np.log(1 - y)</code></td></tr>
    <tr><td>Forgetting the minus sign</td><td>CE becomes negative, and minimising it makes the model worse.</td><td><code>-np.mean(...)</code></td></tr>
    <tr><td>MCE = wrong ÷ number of rows of the confusion matrix</td><td>Divides by K (classes) instead of N (examples).</td><td>Divide by the sum of all cells</td></tr>
    <tr><td>Training with MCE / accuracy</td><td>Gradient 0 almost everywhere: the weights never move.</td><td>Train with CE, report MCE</td></tr>
    <tr><td>Sigmoid output + MSE for a classifier</td><td>Saturated wrong neurons learn very slowly (δ multiplied by y(1 − y)).</td><td>Sigmoid + binary CE</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td><code>np.mean(t - y)</code></td><td>Positive, negative misses cancel; mosamaana model perfect maadhiri theriyum.</td><td>Modhalla square (illa abs): <code>np.mean((t - y) ** 2)</code></td></tr>
    <tr><td>Clip illaama <code>np.log(y)</code></td><td>y = 0 → <code>-inf</code>, appuram <code>nan</code>; <code>math.log(0)</code> <b>ValueError: math domain error</b> kudukkum.</td><td>Modhalla <code>y = np.clip(y, eps, 1 - eps)</code></td></tr>
    <tr><td><code>np.log10</code> illa <code>np.log2</code></td><td>sklearn <code>log_loss</code> (ln use pannum) numbers-oda match aagaadhu.</td><td>Natural log <code>np.log</code></td></tr>
    <tr><td>BCE-la <code>t * np.log(y)</code> mattum</td><td>t = 0 examples edhuvum serkkaadhu: false alarms-ku model punish aagave aagaadhu.</td><td><code>(1 - t) * np.log(1 - y)</code> serunga</td></tr>
    <tr><td>Minus sign marandhuttaa</td><td>CE negative aagum, adha minimise panna model mosamaagum.</td><td><code>-np.mean(...)</code></td></tr>
    <tr><td>MCE = thappu ÷ confusion matrix rows ennikkai</td><td>N (examples)-ku badhila K (classes)-aal divide.</td><td>Ella cells mottham-aal divide pannunga</td></tr>
    <tr><td>MCE / accuracy vechu training</td><td>Gradient kittatthatta ellam 0: weights nagaradhe illa.</td><td>CE-la train, MCE report</td></tr>
    <tr><td>Classifier-ku sigmoid output + MSE</td><td>Saturate aana thappu neurons romba slow-aa kathukkum (δ × y(1 − y)).</td><td>Sigmoid + binary CE</td></tr></table>`,
    help: { say: 'Square before averaging, clip before the log, use ln, keep both BCE terms and the minus sign, divide MCE by N, and never train with MCE.',
      steps: [['Mean of signed errors, Kavitha:', R`\tfrac16(0.1 + 0.4 + 0.8 - 0.1 - 0.4 - 0.7) = 0.017 \text{ (wrong idea)}`], ['Only the t·ln y term, day 6 (t = 0, y = 0.7):', R`0 \cdot \ln 0.7 = 0 \text{ instead of } 1.204`], ['Confusion matrix of 50 days with 3 rows:', R`10/3 = 3.33 \text{ (wrong)},\ 10/50 = 0.2 \text{ (right)}`], ['log10 instead of ln, y = 0.5:', R`0.301 \ne 0.693`]],
      answer: 'Square, clip, ln, both terms, minus sign, ÷ N, train with CE.',
      tg: { say: 'Average-ku munnaadi square, log-ku munnaadi clip, ln use pannunga, BCE rendu terms-um minus sign-um vechukonga, MCE-a N-aal divide, MCE vechu train pannaadheenga.',
        steps: ['Signed errors mean, Kavitha:', 't·ln y term mattum, day 6 (t = 0, y = 0.7):', '3 rows irukura 50 naal confusion matrix:', 'ln-ku badhila log10, y = 0.5:'],
        answer: 'Square, clip, ln, rendu terms, minus sign, ÷ N, CE-la train.' } } },

  { k: 'In Python', real: true, t: 'Trace one function that computes MSE, CE and MCE together', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Kavitha\'s 6 forecasts. <b>Top:</b> the table fills row by row. <b>Left:</b> the code, the lit line runs now. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Kavitha-voda 6 forecasts. <b>Mela:</b> table row row-aa fill aagum. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'One loop walks over the examples. For each one it clips y, adds the squared miss, adds the cross-entropy term and adds 1 if the call is wrong. At the end all three sums are divided by n.',
      symbols: [['<code>se</code>', ph('running sum of squared errors', 'squared errors-oda running sum'), '1.47 at the end'], ['<code>ce</code>', ph('running sum of cross-entropy terms', 'cross-entropy terms-oda running sum'), '4.0458 at the end'], ['<code>wrong</code>', ph('running count of wrong calls', 'thappu calls-oda running count'), '2 at the end'], ['<code>pred</code>', ph('the call: 1 if yi ≥ 0.5, else 0', 'call: yi ≥ 0.5-na 1, illana 0'), '0 on day 3']],
      steps: [['Day 1 (1, 0.9):', R`se = 0.01,\ ce = 0.1054,\ wrong = 0`], ['Day 3 (1, 0.2): the big one.', R`se = 0.81,\ ce = 2.2256,\ wrong = 1`], ['Day 6 (0, 0.7):', R`se = 1.47,\ ce = 4.0458,\ wrong = 2`], ['Divide by n = 6:', R`(0.245,\ 0.6743,\ 0.3333)`]],
      answer: 'metrics(t, y) returns (0.245, 0.6743, 0.3333), the three judges of the story.',
      tg: { say: 'Oru loop examples mela nadakkum. Ovvonnukkum y-a clip panni, squared miss add, cross-entropy term add, call thappu-na 1 add. Kadaisiya moonu sums-um n-aal divide aagum.',
        steps: ['Day 1 (1, 0.9):', 'Day 3 (1, 0.2): periyadhu.', 'Day 6 (0, 0.7):', 'n = 6-aal divide:'],
        answer: 'metrics(t, y) (0.245, 0.6743, 0.3333) return pannum: story-oda moonu judges.' } } },
];

/* ---------- Maths lab ---------- */
const parseNums = s => String(s || '').split(/[\s,;]+/).map(x => x.trim()).filter(Boolean).map(Number);
const ZLEG = (ok, mid, bad) => `<div class="zlegend"><span class="z-ok">✅ ${ok}</span><span class="z-mid">⚠ ${mid}</span><span class="z-bad">❌ ${bad}</span></div>`;
const MATHLAB = [
  { t: 'Penalty meter: MSE vs cross-entropy', tag: 'Steps 1–2',
    intro: { word: 'Penalty for one prediction', plain: 'A loss is a fine the model pays for one answer. Both losses fine a wrong answer, but cross-entropy fines a <b>confident</b> wrong answer far more.',
      maths: `${T(R`\text{MSE} = (t - y)^2 \le 1`)} for probabilities; ${T(R`\text{CE} = -\ln q`)} with ${T('q = y')} if ${T('t = 1')}, ${T('q = 1 - y')} if ${T('t = 0')}; ${T(R`\text{CE} \to \infty`)} as ${T(R`q \to 0`)}.`,
      ml: 'A classifier trained with CE is pushed hardest exactly when it is sure and wrong, which is what we want.',
      eg: 't = 1, y = 0.1: MSE 0.81, CE 2.303. y = 0.01: MSE 0.98, CE 4.605.',
      tg: { plain: 'Loss = oru answer-ku model kattura fine. Rendu losses-um thappu answer-ku fine podum, aana cross-entropy <b>confident</b>-aana thappu answer-ku romba adhigama fine podum.',
        maths: `Probabilities-ku ${T(R`\text{MSE} = (t - y)^2 \le 1`)}; ${T(R`\text{CE} = -\ln q`)}, ${T('t = 1')}-na ${T('q = y')}, ${T('t = 0')}-na ${T('q = 1 - y')}; ${T(R`q \to 0`)} aaga ${T(R`\text{CE} \to \infty`)}.`,
        ml: 'CE-la train aana classifier sure-aa thappu sollumbodhu dhaan romba adhigama thallappadum, adhu dhaan namakku venum.',
        eg: 't = 1, y = 0.1: MSE 0.81, CE 2.303. y = 0.01: MSE 0.98, CE 4.605.' } },
    say: 'Choose the true answer <b>t</b>, then move the predicted probability <b>y</b>. Watch both penalties on the graph, the zone (confident right / unsure / confident wrong), the verdict and the impact table. Press <b>Start the tour</b> for the story of the two curves.',
    say_tg: 'True answer <b>t</b>-a choose panni, predicted probability <b>y</b>-a nagatthunga. Graph-la rendu penalties, zone (confident correct / unsure / confident thappu), verdict, impact table — ellam paarunga. Rendu curves-oda kadhai-ku <b>Start the tour</b> press pannunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">${L2('True answer', 'True answer')}</b><button data-t="1">t = 1 (${L2('rain', 'mazhai')})</button><button data-t="0">t = 0 (${L2('no rain', 'mazhai illa')})</button></div>
        <div class="mlgrid"><div><div class="plothost"></div>${ZLEG(L2('confident and right', 'confident, correct'), L2('unsure (q between 0.3 and 0.7)', 'unsure (q 0.3 – 0.7)'), L2('confident and wrong', 'confident, thappu'))}</div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens as y changes (impact table)', 'y maarumbodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      let t = 1, y = 0.2;
      const bandsFor = tt => tt ? [{ x1: 0, x2: 0.3, color: '#c9403a', label: '❌' }, { x1: 0.3, x2: 0.7, color: '#d97706', label: '⚠' }, { x1: 0.7, x2: 1, color: '#0f766e', label: '✅' }]
        : [{ x1: 0, x2: 0.3, color: '#0f766e', label: '✅' }, { x1: 0.3, x2: 0.7, color: '#d97706', label: '⚠' }, { x1: 0.7, x2: 1, color: '#c9403a', label: '❌' }];
      const fnsFor = tt => [{ f: x => sqOne(tt, x), color: '#2e44b8', width: 3, label: 'MSE (t − y)²' }, { f: x => -Math.log(tt ? x : 1 - x), color: '#c9403a', width: 3, label: 'CE −ln q' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 5], xlabel: 'predicted probability y', ylabel: 'penalty', bands: bandsFor(t), fns: fnsFor(t) });
      const go = () => {
        el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', +b.dataset.t === t));
        const q = t ? y : 1 - y, m = sqOne(t, y), c = ceOne(t, y), z = zoneQ(q);
        pl.draw({ bands: bandsFor(t), fns: fnsFor(t), points: [{ x: y, y: m, label: `MSE ${f3(m)}`, color: '#2e44b8' }, { x: y, y: Math.min(c, 4.9), label: `CE ${f3(c)}`, color: '#c9403a' }], vlines: [{ x: y, label: `y = ${f3(y)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Confident and right</b> (q = ${f3(q)}). Both penalties are small: MSE ${f3(m)}, CE ${f3(c)}. Little left to learn.`, `✅ <b>Confident, correct</b> (q = ${f3(q)}). Rendu penalties-um chinnadhu: MSE ${f3(m)}, CE ${f3(c)}. Kathukka konjam dhaan irukku.`)
          : z === 'mid' ? L2(`⚠ <b>Unsure</b> (q = ${f3(q)}). Medium penalties: MSE ${f3(m)}, CE ${f3(c)}. ${q < 0.5 ? 'The call is on the wrong side.' : 'The call is right but weak.'}`, `⚠ <b>Unsure</b> (q = ${f3(q)}). Nadutthara penalties: MSE ${f3(m)}, CE ${f3(c)}. ${q < 0.5 ? 'Call thappaana pakkam.' : 'Call correct, aana weak.'}`)
          : L2(`❌ <b>Confident and wrong</b> (q = ${f3(q)}). MSE says only ${f3(m)} (it can never pass 1), but CE says <b>${f3(c)}</b>, ${(c / Math.max(m, 1e-9)).toFixed(1)}× bigger. This is the case CE is built for.`, `❌ <b>Confident, thappu</b> (q = ${f3(q)}). MSE ${f3(m)} dhaan sollum (1-a thaandaadhu), aana CE <b>${f3(c)}</b>, ${(c / Math.max(m, 1e-9)).toFixed(1)}× periyadhu. Indha case-ku dhaan CE.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">MSE ${f3(m)} · CE ${f3(c)}</div>${tex(`q = ${t ? 'y' : '1 - y'} = ${f3(q)}`)}${tex(`(t - y)^2 = (${t} - ${f3(y)})^2 = ${f4(m)}`)}${tex(`-\\ln q = -\\ln ${f3(q)} = ${f4(c)}\\ \\text{nats} = ${f4(c / Math.LN2)}\\ \\text{bits}`)}`;
        const YS = [0.99, 0.9, 0.7, 0.5, 0.3, 0.1, 0.01], near = YS.reduce((b, v) => Math.abs(v - y) < Math.abs(b - y) ? v : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>y</th><th>q</th><th>MSE</th><th>CE</th><th>CE ÷ MSE</th><th>zone</th></tr>${YS.map(v => { const qq = t ? v : 1 - v, mm = sqOne(t, v), cc = ceOne(t, v); return `<tr class="${v === near ? 'cur' : ''}"><td>${v}</td><td>${f3(qq)}</td><td>${f4(mm)}</td><td>${f4(cc)}</td><td>${(cc / mm).toFixed(1)}</td><td>${ZI[zoneQ(qq)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { t = +b.dataset.t; go(); });
      MK.slider(el.querySelector('.sl'), { label: 'predicted probability y', min: 0.001, max: 0.999, step: 0.001, value: y, fmt: v => v.toFixed(3), onInput: v => { y = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Confident and right.</b> t = 1, y = 0.9: MSE 0.01, CE 0.105. Both tiny.', '<b>1 · Confident, correct.</b> t = 1, y = 0.9: MSE 0.01, CE 0.105. Rendum romba chinnadhu.'), tex: R`(1 - 0.9)^2 = 0.01,\quad -\ln 0.9 = 0.105`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: 0.9, y: 0.01, label: '0.01', color: '#2e44b8' }, { x: 0.9, y: 0.105, label: '0.105', color: '#c9403a' }] } },
        { t: L2('<b>2 · Unsure.</b> y = 0.5: MSE 0.25, CE 0.693 (= 1 bit).', '<b>2 · Unsure.</b> y = 0.5: MSE 0.25, CE 0.693 (= 1 bit).'), tex: R`-\ln 0.5 = \ln 2 = 0.693`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: 0.5, y: 0.25, label: '0.25', color: '#2e44b8' }, { x: 0.5, y: 0.693, label: '0.693', color: '#c9403a' }] } },
        { t: L2('<b>3 · Confident and wrong.</b> y = 0.1: MSE 0.81, CE 2.303.', '<b>3 · Confident, thappu.</b> y = 0.1: MSE 0.81, CE 2.303.'), tex: R`(0.9)^2 = 0.81,\quad -\ln 0.1 = 2.303`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: 0.1, y: 0.81, label: '0.81', color: '#2e44b8' }, { x: 0.1, y: 2.303, label: '2.303', color: '#c9403a' }] } },
        { t: L2('<b>4 · No ceiling for CE.</b> y = 0.01: MSE has almost reached its ceiling 1, CE is 4.605 and still climbing (∞ at y = 0).', '<b>4 · CE-ku ceiling illa.</b> y = 0.01: MSE kittatthatta ceiling 1-a thottuduchu, CE 4.605, innum yerudhu (y = 0-la ∞).'), tex: R`\lim_{y\to 0}(1-y)^2 = 1,\quad \lim_{y \to 0} -\ln y = \infty`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: 0.01, y: 0.98, label: '0.98', color: '#2e44b8' }, { x: 0.01, y: 4.605, label: '4.605', color: '#c9403a' }], hlines: [{ y: 1, label: 'MSE ceiling = 1', color: '#2e44b8' }] } },
      ], { title: L2('How the two penalties grow (on this graph)', 'Rendu penalties epdi valarudhu (indha graph-la)'), onEnd: go });
    } },

  { t: 'Gradient explorer: sigmoid + MSE vs sigmoid + CE', tag: 'Step 2',
    intro: { word: 'Error signal δ = ∂E/∂z', plain: 'δ is how hard the loss pushes the neuron\'s input z. A big δ means fast learning, a δ near 0 means the neuron is stuck.',
      maths: `${T(R`\delta_{\text{CE}} = y - t`)}, ${T(R`\delta_{\text{MSE}} = (y - t)\,y(1-y)`)}, with ${T(R`y = \sigma(z)`)}. Their ratio is ${T(R`1/(y(1-y)) \ge 4`)}.`,
      ml: 'Backprop multiplies δ by the inputs to get every weight change. A vanishing δ at the output means the whole network learns slowly.',
      eg: 't = 1, z = −4: y = 0.018, δ_CE = −0.982, δ_MSE = −0.017 (57× smaller).',
      tg: { plain: 'δ = loss neuron input z-a evlo strong-aa thalludhu. Periya δ = vegamaana learning; 0 kitta δ = neuron maattikkichu.',
        maths: `${T(R`\delta_{\text{CE}} = y - t`)}, ${T(R`\delta_{\text{MSE}} = (y - t)\,y(1-y)`)}, ${T(R`y = \sigma(z)`)}. Ratio ${T(R`1/(y(1-y)) \ge 4`)}.`,
        ml: 'Backprop δ-a inputs-aal multiply panni ovvoru weight change-um kandupidikkum. Output-la δ vanish aanaa full network-um slow-aa kathukkum.',
        eg: 't = 1, z = −4: y = 0.018, δ_CE = −0.982, δ_MSE = −0.017 (57× chinnadhu).' } },
    say: 'Pick the target <b>t</b> and move <b>z</b>, the input of the sigmoid output neuron. The graph shows both gradients (and the sigmoid y as a dashed line). The zone tells you whether MSE is still safe to train with at this point.',
    say_tg: 'Target <b>t</b>-a choose panni sigmoid output neuron-oda input <b>z</b>-a nagatthunga. Graph rendu gradients-ayum kaattum (sigmoid y dashed line-aa). Indha point-la MSE vechu train panradhu innum safe-aa nu zone sollum.',
    widget(el){
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">${L2('Target', 'Target')}</b><button data-t="1">t = 1</button><button data-t="0">t = 0</button></div>
        <div class="mlgrid"><div><div class="plothost"></div>${ZLEG(L2('right side: both gradients small, fine', 'correct pakkam: rendu gradients chinnadhu, ok'), L2('unsure: MSE is 4–10× weaker', 'unsure: MSE 4–10× weak'), L2('saturated and wrong: MSE gradient vanishes', 'saturate aagi thappu: MSE gradient vanish'))}</div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Gradients at several z (impact table)', 'Pala z-la gradients (impact table)')}</div><div class="imp"></div>`;
      let t = 1, z = -4;
      const K = Math.log(0.7 / 0.3);
      const bandsFor = tt => tt ? [{ x1: -8, x2: -K, color: '#c9403a', label: '❌' }, { x1: -K, x2: K, color: '#d97706', label: '⚠' }, { x1: K, x2: 8, color: '#0f766e', label: '✅' }]
        : [{ x1: -8, x2: -K, color: '#0f766e', label: '✅' }, { x1: -K, x2: K, color: '#d97706', label: '⚠' }, { x1: K, x2: 8, color: '#c9403a', label: '❌' }];
      const dCE = (tt, zz) => sig(zz) - tt, dMSE = (tt, zz) => { const s = sig(zz); return (s - tt) * s * (1 - s); };
      const fnsFor = tt => [{ f: x => dCE(tt, x), color: '#c9403a', width: 3, label: 'δ CE = y − t' }, { f: x => dMSE(tt, x), color: '#2e44b8', width: 3, label: 'δ MSE' }, { f: x => sig(x), color: '#98a2b3', width: 1.5, dash: true, label: 'y = σ(z)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [-1.05, 1.05], xlabel: 'z (input of the output neuron)', ylabel: 'gradient ∂E/∂z', bands: bandsFor(t), fns: fnsFor(t) });
      const go = () => {
        el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', +b.dataset.t === t));
        const y = sig(z), a = dCE(t, z), b = dMSE(t, z), q = t ? y : 1 - y, zn = zoneQ(q), r = 1 / (y * (1 - y));
        pl.draw({ bands: bandsFor(t), fns: fnsFor(t), points: [{ x: z, y: a, label: `CE ${f3(a)}`, color: '#c9403a' }, { x: z, y: b, label: `MSE ${f4(b)}`, color: '#2e44b8', left: true }], vlines: [{ x: z, label: `z = ${z}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ <b>Right side.</b> y = ${f3(y)} is close to t = ${t}; both gradients are small because there is little to fix.`, `✅ <b>Correct pakkam.</b> y = ${f3(y)} t = ${t} kitta; sari panna konjam dhaan irukradhaala rendu gradients-um chinnadhu.`)
          : zn === 'mid' ? L2(`⚠ <b>Unsure.</b> MSE's push is ${r.toFixed(1)}× weaker than CE's (factor y(1 − y) = ${f3(y * (1 - y))}).`, `⚠ <b>Unsure.</b> MSE thallu CE-a vida ${r.toFixed(1)}× weak (factor y(1 − y) = ${f3(y * (1 - y))}).`)
          : L2(`❌ <b>Saturated and wrong.</b> The neuron needs a big push, CE gives ${f3(a)}, but MSE gives only ${f4(b)}: <b>${r.toFixed(0)}× smaller</b>. With MSE this neuron is stuck.`, `❌ <b>Saturate aagi thappu.</b> Neuron-ku periya thallu venum; CE ${f3(a)} kudukkum, aana MSE ${f4(b)} dhaan: <b>${r.toFixed(0)}× chinnadhu</b>. MSE-la indha neuron maattikkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">δ<sub>CE</sub> ${f3(a)} · δ<sub>MSE</sub> ${f4(b)}</div>${tex(`y = \\sigma(${z}) = ${f4(y)},\\quad y(1-y) = ${f4(y * (1 - y))}`)}${tex(`\\delta_{CE} = y - t = ${f4(y)} - ${t} = ${f4(a)}`)}${tex(`\\delta_{MSE} = (${f4(a)})(${f4(y * (1 - y))}) = ${f4(b)}`)}`;
        const ZS = [-6, -4, -2, -1, 0, 1, 2, 4, 6];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>z</th><th>y</th><th>δ CE</th><th>δ MSE</th><th>CE ÷ MSE</th><th>zone</th></tr>${ZS.map(v => { const yy = sig(v); return `<tr class="${v === z ? 'cur' : ''}"><td>${v}</td><td>${f4(yy)}</td><td>${f4(dCE(t, v))}</td><td>${f4(dMSE(t, v))}</td><td>${(1 / (yy * (1 - yy))).toFixed(1)}</td><td>${ZI[zoneQ(t ? yy : 1 - yy)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { t = +b.dataset.t; go(); });
      MK.slider(el.querySelector('.sl'), { label: 'z', min: -8, max: 8, step: 0.5, value: z, fmt: v => String(v), onInput: v => { z = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The sigmoid slope.</b> y(1 − y) is 0.25 at z = 0 and almost 0 at both ends. MSE carries this factor; CE cancels it.', '<b>1 · Sigmoid slope.</b> y(1 − y) z = 0-la 0.25, rendu ends-layum kittatthatta 0. MSE indha factor-a sumakkum; CE adha cancel pannum.'), tex: R`\sigma'(z) = y(1-y) \le 0.25`,
          draw: { bands: bandsFor(1), fns: [{ f: x => sig(x) * (1 - sig(x)), color: '#6d4bc2', width: 3, label: 'y(1 − y)' }] } },
        { t: L2('<b>2 · z = 0.</b> CE −0.5, MSE −0.125: already 4× weaker.', '<b>2 · z = 0.</b> CE −0.5, MSE −0.125: already 4× weak.'), tex: R`-0.5 \times 0.25 = -0.125`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: 0, y: -0.5, label: '−0.5', color: '#c9403a' }, { x: 0, y: -0.125, label: '−0.125', color: '#2e44b8' }] } },
        { t: L2('<b>3 · z = −4, confidently wrong.</b> CE −0.982, MSE −0.017.', '<b>3 · z = −4, confident-aa thappu.</b> CE −0.982, MSE −0.017.'), tex: R`\frac{-0.982}{-0.0173} = 56.6`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: -4, y: -0.982, label: '−0.982', color: '#c9403a' }, { x: -4, y: -0.0173, label: '−0.017', color: '#2e44b8' }] } },
        { t: L2('<b>4 · The MSE curve turns back.</b> Its strongest push is near z ≈ −0.7 (y = 1/3); the worse the mistake after that, the weaker MSE pushes.', '<b>4 · MSE curve thirumbudhu.</b> Adhoda strong thallu z ≈ −0.7 (y = 1/3) kitta; adhukku appuram thappu mosamaaga mosamaaga MSE thallu weak.'), tex: R`\min_z (y-1)y(1-y) \text{ at } y = \tfrac13:\ -\tfrac{4}{27} = -0.148`,
          draw: { bands: bandsFor(1), fns: fnsFor(1), points: [{ x: -0.693, y: -0.148, label: '−0.148', color: '#2e44b8' }] } },
      ], { title: L2('Why MSE + sigmoid learns slowly (on this graph)', 'MSE + sigmoid yen slow-aa kathukkudhu (indha graph-la)'), onEnd: go });
    } },

  { t: 'Confusion matrix → MCE builder', tag: 'MCE',
    intro: { word: 'Mean classification error from counts', plain: 'Put the test results in a table: rows = what really happened, columns = what the model said. Everything on the diagonal is right; everything else is a mistake.',
      maths: `${T(R`\text{MCE} = \frac{N - \sum_k C_{kk}}{N}`)}, ${T(R`N = \sum_{j,k} C_{jk}`)}, accuracy ${T(R`= 1 - \text{MCE}`)}. Class error of row j: ${T(R`1 - C_{jj}/\sum_k C_{jk}`)}.`,
      ml: 'MCE is the headline number for a classifier; the per-class errors show which class needs more data or features.',
      eg: '50 days: diagonal 18 + 12 + 10 = 40, MCE = 10/50 = 0.20; Cloudy error 6/18 = 0.333.',
      tg: { plain: 'Test results-a oru table-la podunga: rows = nijamaa nadandhadhu, columns = model sonnadhu. Diagonal-la irukuradhellam correct; meedhi ellam thappu.',
        maths: `${T(R`\text{MCE} = \frac{N - \sum_k C_{kk}}{N}`)}, ${T(R`N = \sum_{j,k} C_{jk}`)}, accuracy ${T(R`= 1 - \text{MCE}`)}. Row j-oda class error: ${T(R`1 - C_{jj}/\sum_k C_{jk}`)}.`,
        ml: 'Classifier-ku MCE dhaan headline number; class vaariyaa errors endha class-ku innum data illa features venum nu kaattum.',
        eg: '50 naal: diagonal 18 + 12 + 10 = 40, MCE = 10/50 = 0.20; Cloudy error 6/18 = 0.333.' } },
    say: 'Type the counts of your confusion matrix (rows = true class, columns = predicted), or pick a preset. You see N, the diagonal, MCE, accuracy, the verdict and the error of every class.',
    say_tg: 'Unga confusion matrix counts-a type pannunga (rows = true class, columns = predicted), illa oru preset choose pannunga. N, diagonal, MCE, accuracy, verdict, ovvoru class error-um theriyum.',
    widget(el){
      const PRE = { [L2('Our 50 days', 'Namma 50 naal')]: CM3, [L2('Perfect', 'Perfect')]: [[20, 0, 0], [0, 18, 0], [0, 0, 12]], [L2('Always "Sunny"', 'Eppovum "Sunny"')]: [[20, 0, 0], [18, 0, 0], [12, 0, 0]], [L2('Random guessing', 'Random guess')]: [[7, 7, 6], [6, 6, 6], [4, 4, 4]] };
      el.innerHTML = `<div class="chips">${Object.keys(PRE).map((k, i) => `<button data-p="${i}">${k}</button>`).join('')}</div>
        <table class="t mini"><tr><th>${L2('actual ↓ / predicted →', 'actual ↓ / predicted →')}</th>${CLS3.map(c => `<th>${c}</th>`).join('')}</tr>${CLS3.map((c, i) => `<tr><th>${c}</th>${CLS3.map((_, j) => `<td><input type="number" min="0" step="1" data-i="${i}" data-j="${j}" style="width:64px;font-family:var(--mono)"></td>`).join('')}</tr>`).join('')}</table>
        ${ZLEG(L2('MCE ≤ 0.10: good classifier', 'MCE ≤ 0.10: nalla classifier'), L2('0.10 < MCE ≤ 0.30: usable, check weak classes', '0.10 < MCE ≤ 0.30: use pannalaam, weak classes check'), L2('MCE > 0.30: poor (chance for 3 classes is about 0.67)', 'MCE > 0.30: mosam (3 classes-ku chance kittatthatta 0.67)'))}
        <div class="mlgrid"><div class="zv"></div><div class="mlwork"></div></div><div class="outlab">${L2('Error of every class (impact table)', 'Ovvoru class error (impact table)')}</div><div class="imp"></div>`;
      const ins = [...el.querySelectorAll('input[data-i]')];
      const setM = M => { ins.forEach(inp => { inp.value = String(M[+inp.dataset.i][+inp.dataset.j]); }); };
      const read = () => { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; ins.forEach(inp => { const v = Math.max(0, Math.floor(+inp.value || 0)); M[+inp.dataset.i][+inp.dataset.j] = v; }); return M; };
      const go = () => {
        const M = read(), N = sum(M.map(r => sum(r))), D = M[0][0] + M[1][1] + M[2][2];
        if (!N){ el.querySelector('.zv').innerHTML = `<div class="warn">${L2('Type at least one count.', 'Kuraindhadhu oru count type pannunga.')}</div>`; el.querySelector('.mlwork').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const mce = (N - D) / N, z = mce <= 0.1 ? 'ok' : mce <= 0.3 ? 'mid' : 'bad';
        const rows = M.map((r, i) => { const n = sum(r); return { c: CLS3[i], n, ok: r[i], e: n ? 1 - r[i] / n : 0 }; });
        const worst = rows.reduce((b, r) => r.n && r.e > b.e ? r : b, { e: -1, c: '' });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Good.</b> Only ${N - D} of ${N} examples are wrong (MCE ${f3(mce)}).`, `✅ <b>Nalla.</b> ${N}-la ${N - D} examples dhaan thappu (MCE ${f3(mce)}).`) : z === 'mid' ? L2(`⚠ <b>Usable but check.</b> MCE ${f3(mce)}; the weakest class is <b>${worst.c}</b> (error ${f3(worst.e)}).`, `⚠ <b>Use pannalaam, aana check.</b> MCE ${f3(mce)}; weak class <b>${worst.c}</b> (error ${f3(worst.e)}).`) : L2(`❌ <b>Poor.</b> MCE ${f3(mce)}: ${N - D} of ${N} wrong. ${worst.c ? `Class <b>${worst.c}</b> is wrong ${f3(worst.e)} of the time.` : ''}`, `❌ <b>Mosam.</b> MCE ${f3(mce)}: ${N}-la ${N - D} thappu. ${worst.c ? `<b>${worst.c}</b> class ${f3(worst.e)} neram thappu.` : ''}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">MCE = ${f3(mce)}</div>${tex(`N = ${N},\\quad \\text{diagonal} = ${M[0][0]} + ${M[1][1]} + ${M[2][2]} = ${D}`)}${tex(`\\text{MCE} = \\frac{${N} - ${D}}{${N}} = ${f4(mce)},\\quad \\text{accuracy} = ${f4(1 - mce)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('class', 'class')}</th><th>${L2('true count', 'true count')}</th><th>${L2('right', 'correct')}</th><th>${L2('class error', 'class error')}</th><th>zone</th></tr>${rows.map(r => `<tr class="${r.c === worst.c ? 'cur' : ''}"><td>${r.c}</td><td>${r.n}</td><td>${r.ok}</td><td>${r.n ? f3(r.e) : '—'}</td><td>${r.n ? ZI[r.e <= 0.1 ? 'ok' : r.e <= 0.3 ? 'mid' : 'bad'] : ''}</td></tr>`).join('')}</table>`;
      };
      ins.forEach(inp => inp.oninput = go);
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); setM(Object.values(PRE)[+b.dataset.p]); go(); });
      setM(CM3); go();
    } },

  { t: 'ε clipping: how small is small enough?', tag: 'log(0)',
    intro: { word: 'Clipping with ε', plain: 'Before taking a log, push every probability a tiny bit away from 0 and 1. Then no example can cost infinity.',
      maths: `${T(R`y_c = \min(\max(y, \varepsilon), 1 - \varepsilon)`)}, so ${T(R`L \le -\ln\varepsilon`)}. In float64, ${T(R`1 - 10^{-17}`)} rounds to 1, so ε must be at least about ${T('10^{-16}')}.`,
      ml: 'numpy code often uses ε = 1e-15; Keras uses 1e-7. Too large an ε hides real mistakes; too small does not protect at all.',
      eg: 'ε = 1e-15: max loss 34.54. ε = 1e-7: 16.12. ε = 0.01: 4.61, and y = 0.001 is treated like 0.01.',
      tg: { plain: 'Log edukkuradhukku munnaadi ovvoru probability-ayum 0, 1-la irundhu romba konjam thalli vechidunga. Appuram endha example-um infinity cost aagaadhu.',
        maths: `${T(R`y_c = \min(\max(y, \varepsilon), 1 - \varepsilon)`)}, so ${T(R`L \le -\ln\varepsilon`)}. float64-la ${T(R`1 - 10^{-17}`)} 1-ku round aagum, so ε kuraindhadhu ${T('10^{-16}')} irukkanum.`,
        ml: 'numpy code-la ε = 1e-15 vazhakkam; Keras 1e-7. ε romba periyadhu-na unmaiyaana thappugal maraiyum; romba chinnadhu-na protect-e pannaadhu.',
        eg: 'ε = 1e-15: max loss 34.54. ε = 1e-7: 16.12. ε = 0.01: 4.61, y = 0.001 0.01 maadhiri aagidum.' } },
    say: 'Move the exponent k (ε = 10<sup>k</sup>). The graph shows the largest loss one example can add. The work panel tests three nasty predictions with this ε. The zone tells you if this ε is safe.',
    say_tg: 'Exponent k-a nagatthunga (ε = 10<sup>k</sup>). Oru example serkkura maximum loss-a graph kaattum. Work panel indha ε-oda moonu mosamaana predictions-a test pannum. Indha ε safe-aa nu zone sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${ZLEG(L2('10⁻¹⁶ ≤ ε ≤ 10⁻⁵: safe', '10⁻¹⁶ ≤ ε ≤ 10⁻⁵: safe'), L2('10⁻⁴ to 10⁻³: careful, tiny probabilities merge', '10⁻⁴ – 10⁻³: care-aa, romba chinna probabilities onnaagum'), L2('ε ≤ 10⁻¹⁷ (1 − ε = 1) or ε ≥ 10⁻²: not safe', 'ε ≤ 10⁻¹⁷ (1 − ε = 1) illa ε ≥ 10⁻²: safe illa'))}</div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Different ε (impact table)', 'Vera vera ε (impact table)')}</div><div class="imp"></div>`;
      const zone = k => k <= -17 || k >= -2 ? 'bad' : k >= -4 ? 'mid' : 'ok';
      const BANDS = [{ x1: -18.5, x2: -16.5, color: '#c9403a', label: '❌' }, { x1: -16.5, x2: -4.5, color: '#0f766e', label: '✅' }, { x1: -4.5, x2: -2.5, color: '#d97706', label: '⚠' }, { x1: -2.5, x2: -0.5, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-18.5, -0.5], y: [0, 45], xlabel: 'k  (ε = 10^k)', ylabel: 'largest loss −ln ε', bands: BANDS, fns: [{ f: k => -k * Math.LN10, color: '#c9403a', width: 3, label: 'max loss = −ln ε' }] });
      const lossT0 = (y, eps) => { const c = Math.min(Math.max(y, eps), 1 - eps); return -Math.log(1 - c); };
      const show = v => Number.isFinite(v) ? f3(v) : '∞';
      let k = -15;
      const go = () => {
        const eps = Math.pow(10, k), z = zone(k), one = (1 - eps) === 1;
        const a = ceOne(1, 0, eps), b = ceOne(1, 0.001, eps), c = lossT0(1, eps);
        pl.draw({ points: [{ x: k, y: -k * Math.LN10, label: `${f2(-k * Math.LN10)}`, color: '#c9403a' }], vlines: [{ x: k, label: `ε = 1e${k}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Safe.</b> ε = 1e${k}: every loss is finite (at most ${f2(-k * Math.LN10)}) and probabilities like 0.001 keep their true loss.`, `✅ <b>Safe.</b> ε = 1e${k}: ella loss-um finite (max ${f2(-k * Math.LN10)}), 0.001 maadhiri probabilities unmaiyaana loss-a vechukkum.`)
          : z === 'mid' ? L2(`⚠ <b>Careful.</b> ε = 1e${k} is large: any y below ${eps} is treated as ${eps}, so very confident mistakes all cost the same ${f2(-k * Math.LN10)}.`, `⚠ <b>Care-aa.</b> ε = 1e${k} periyadhu: ${eps}-ku keezha irukura endha y-um ${eps}-aa paakkappadum, so romba confident thappugal ellam ore ${f2(-k * Math.LN10)} cost.`)
          : one ? L2(`❌ <b>Not safe: too small.</b> In float64, 1 − ε rounds to exactly 1, so for t = 0, y = 1 we still get −ln 0 = ∞.`, `❌ <b>Safe illa: romba chinnadhu.</b> float64-la 1 − ε sariyaa 1 aagidum, so t = 0, y = 1-ku innum −ln 0 = ∞.`)
          : L2(`❌ <b>Not safe: too big.</b> ε = 1e${k} changes real predictions: y = 0.001 now costs only ${f3(b)} instead of 6.908. Mistakes are hidden.`, `❌ <b>Safe illa: romba periyadhu.</b> ε = 1e${k} unmaiyaana predictions-a maatthudhu: y = 0.001-ku 6.908-ku badhila ${f3(b)} dhaan. Thappugal maraiyum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">ε = 1e${k}</div>${tex(`1 - \\varepsilon ${one ? '=' : '<'} 1\\ \\text{in float64}`)}<table class="t mini"><tr><th>${L2('case', 'case')}</th><th>${L2('unclipped', 'clip illaama')}</th><th>${L2('clipped', 'clip panni')}</th></tr><tr><td>t = 1, y = 0</td><td>∞</td><td>${show(a)}</td></tr><tr><td>t = 1, y = 0.001</td><td>6.908</td><td>${show(b)}</td></tr><tr><td>t = 0, y = 1</td><td>∞</td><td>${show(c)}</td></tr></table>`;
        const KS = [-18, -17, -16, -15, -12, -7, -5, -3, -2, -1];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ε</th><th>1 − ε = 1?</th><th>${L2('max loss', 'max loss')}</th><th>t = 1, y = 0.001</th><th>t = 0, y = 1</th><th>zone</th></tr>${KS.map(v => { const e = Math.pow(10, v); return `<tr class="${v === k ? 'cur' : ''}"><td>1e${v}</td><td>${(1 - e) === 1 ? L2('yes', 'aamaa') : L2('no', 'illa')}</td><td>${f2(-v * Math.LN10)}</td><td>${show(ceOne(1, 0.001, e))}</td><td>${show(lossT0(1, e))}</td><td>${ZI[zone(v)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k (ε = 10^k)', min: -18, max: -1, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: all metrics for your numbers', tag: 'Exam working',
    intro: { word: 'The exam method for error metrics', plain: 'Type the targets and the predictions from your question. Every step appears: errors, squares, logs, calls and the final MSE, RMSE, MAE, CE and MCE.',
      maths: '(1) table of t, y → (2) e = t − y, e², |e| → (3) SSE, MSE, RMSE, MAE → (4) for probabilities: q, −ln q, BCE → (5) calls ŷ ≥ threshold, wrong count, MCE.',
      ml: 'sklearn\'s mean_squared_error, log_loss and accuracy_score compute exactly these numbers.',
      eg: 'Kavitha: t = 1 1 1 0 0 0, y = 0.9 0.6 0.2 0.1 0.4 0.7 → MSE 0.245, BCE 0.6743, MCE 0.3333.',
      tg: { plain: 'Unga question-la irukura targets-um predictions-um type pannunga. Ovvoru step-um varum: errors, squares, logs, calls, final MSE, RMSE, MAE, CE, MCE.',
        maths: '(1) t, y table → (2) e = t − y, e², |e| → (3) SSE, MSE, RMSE, MAE → (4) probabilities-ku: q, −ln q, BCE → (5) calls ŷ ≥ threshold, thappu count, MCE.',
        ml: 'sklearn mean_squared_error, log_loss, accuracy_score idhe numbers-a dhaan kandupidikkum.',
        eg: 'Kavitha: t = 1 1 1 0 0 0, y = 0.9 0.6 0.2 0.1 0.4 0.7 → MSE 0.245, BCE 0.6743, MCE 0.3333.' } },
    say: 'Type the targets <b>t</b> and the predictions <b>y</b> (same count, separated by spaces or commas) and the threshold. If every t is 0/1 and every y is a probability, you also get cross-entropy and MCE; otherwise you get the regression metrics only. Each row is coloured by its zone.',
    say_tg: 'Targets <b>t</b>, predictions <b>y</b> (adhe ennikkai, spaces illa commas-aal pirichu), threshold type pannunga. Ella t-um 0/1, ella y-um probability-na cross-entropy, MCE-um kidaikkum; illana regression metrics mattum. Ovvoru row-um adhoda zone colour-la.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>${L2('targets t', 'targets t')}<input class="ti" style="min-width:220px"></label><label>${L2('predictions y', 'predictions y')}<input class="yi" style="min-width:220px"></label><label>threshold<input class="th" type="number" step="0.05" min="0" max="1"></label></div>
        ${ZLEG(L2('confident and right (q ≥ 0.7) / small miss', 'confident, correct (q ≥ 0.7) / chinna miss'), L2('unsure (0.3 ≤ q < 0.7)', 'unsure (0.3 ≤ q < 0.7)'), L2('confident and wrong (q < 0.3) / biggest miss', 'confident, thappu (q < 0.3) / periya miss'))}
        <div class="mlwork"></div><div class="outlab">${L2('Which example costs the most (impact table)', 'Endha example adhigam cost (impact table)')}</div><div class="imp"></div>`;
      const ti = el.querySelector('.ti'), yi = el.querySelector('.yi'), th = el.querySelector('.th');
      ti.value = T6.join(' '); yi.value = KAV.join(' '); th.value = '0.5';
      const COL = { ok: '#0f766e', mid: '#b45309', bad: '#c9403a' };
      const go = () => {
        const t = parseNums(ti.value), y = parseNums(yi.value), thr = Number.isFinite(+th.value) && th.value !== '' ? +th.value : 0.5, box = el.querySelector('.mlwork'), imp = el.querySelector('.imp');
        if (!t.length || t.length !== y.length || t.some(v => !Number.isFinite(v)) || y.some(v => !Number.isFinite(v))){ box.innerHTML = `<div class="warn">${L2('Type the same number of targets and predictions (numbers only).', 'Adhe ennikkai targets-um predictions-um type pannunga (numbers mattum).')}</div>`; imp.innerHTML = ''; return; }
        if (t.length > 30){ box.innerHTML = `<div class="warn">${L2('Keep it exam-sized: at most 30 examples.', 'Exam size: max 30 examples.')}</div>`; imp.innerHTML = ''; return; }
        const n = t.length, e = t.map((v, i) => v - y[i]), e2 = e.map(v => v * v), sse = sum(e2), ms = sse / n, mae = mean(e.map(Math.abs));
        const cls = t.every(v => v === 0 || v === 1) && y.every(v => v >= 0 && v <= 1);
        const ce = cls ? t.map((v, i) => ceOne(v, y[i])) : [], wr = cls ? t.map((v, i) => wrongOne(v, y[i], thr)) : [];
        const maxE2 = Math.max(...e2);
        const zr = i => cls ? zoneQ(t[i] ? y[i] : 1 - y[i]) : (e2[i] === maxE2 && maxE2 > 0 ? 'bad' : e2[i] > ms ? 'mid' : 'ok');
        let h = `<table class="t mini"><tr><th>i</th><th>t</th><th>y</th><th>e = t − y</th><th>e²</th><th>|e|</th>${cls ? '<th>q</th><th>−ln q</th><th>call</th><th>wrong?</th>' : ''}</tr>${t.map((v, i) => `<tr style="color:${COL[zr(i)]}"><td>${i + 1}</td><td>${v}</td><td>${y[i]}</td><td>${f4(e[i])}</td><td>${f4(e2[i])}</td><td>${f4(Math.abs(e[i]))}</td>${cls ? `<td>${f3(v ? y[i] : 1 - y[i])}</td><td>${f4(ce[i])}</td><td>${y[i] >= thr ? 1 : 0}</td><td>${wr[i] ? '✗' : '✓'}</td>` : ''}</tr>`).join('')}</table>`;
        h += `<ol class="mh-steps"><li><div class="mh-st">SSE, ½SSE</div><div class="mh-sm">${tex(`\\text{SSE} = ${e2.map(f4).join(' + ')} = ${f4(sse)},\\quad \\tfrac12\\text{SSE} = ${f4(sse / 2)}`)}</div></li>`
          + `<li><div class="mh-st">MSE, RMSE</div><div class="mh-sm">${tex(`\\text{MSE} = \\frac{${f4(sse)}}{${n}} = ${f4(ms)},\\quad \\text{RMSE} = \\sqrt{${f4(ms)}} = ${f4(Math.sqrt(ms))}`)}</div></li>`
          + `<li><div class="mh-st">MAE</div><div class="mh-sm">${tex(`\\text{MAE} = \\frac{${f4(sum(e.map(Math.abs)))}}{${n}} = ${f4(mae)}`)}</div></li>`;
        if (cls){
          h += `<li><div class="mh-st">${L2('Binary cross-entropy (ln, ε = 1e-15)', 'Binary cross-entropy (ln, ε = 1e-15)')}</div><div class="mh-sm">${tex(`\\text{BCE} = \\frac{${ce.map(f4).join(' + ')}}{${n}} = \\frac{${f4(sum(ce))}}{${n}} = ${f4(mean(ce))}`)}</div></li>`
            + `<li><div class="mh-st">MCE (threshold ${thr})</div><div class="mh-sm">${tex(`\\text{MCE} = \\frac{${sum(wr)}}{${n}} = ${f4(mean(wr))},\\quad \\text{accuracy} = ${f4(1 - mean(wr))}`)}</div></li>`;
        } else h += `<li><div class="mh-st">CE, MCE</div><div class="mh-sm">${L2('Not computed: the targets are not all 0/1 or the predictions are not all probabilities (a regression task).', 'Calculate pannala: targets ellam 0/1 illa, illa predictions ellam probabilities illa (regression task).')}</div></li>`;
        h += `</ol><div class="mh-ans">MSE ${f4(ms)} · RMSE ${f4(Math.sqrt(ms))} · MAE ${f4(mae)}${cls ? ` · BCE ${f4(mean(ce))} · MCE ${f4(mean(wr))}` : ''}</div>`;
        box.innerHTML = h;
        const order = t.map((_, i) => i).sort((a, b) => (cls ? ce[b] - ce[a] : e2[b] - e2[a]) || a - b);
        const tot = cls ? sum(ce) : sse;
        imp.innerHTML = `<table class="impact"><tr><th>i</th><th>${cls ? '−ln q' : 'e²'}</th><th>${L2('share of the total', 'mottham-la pangu')}</th><th>zone</th></tr>${order.map((i, r) => `<tr class="${r === 0 ? 'cur' : ''}"><td>${i + 1}</td><td>${f4(cls ? ce[i] : e2[i])}</td><td>${tot ? (100 * (cls ? ce[i] : e2[i]) / tot).toFixed(1) + '%' : '—'}</td><td>${ZI[zr(i)]}</td></tr>`).join('')}</table>`;
      };
      ti.oninput = go; yi.oninput = go; th.oninput = go;
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'MSE, SSE, RMSE and MAE with numpy', kind: 'Data written in the code',
    say: 'The 4 temperature forecasts are <b>written into the code</b> as numpy arrays. <code>t - y</code> gives all four errors at once; <code>** 2</code>, <code>np.abs</code>, <code>np.sum</code>, <code>np.mean</code> and <code>np.sqrt</code> give the whole MSE family. The last line prints the derivative ∂E/∂y = y − t for E = ½SSE. Press <b>Trace step by step</b>.',
    say_tg: '4 temperature forecasts-um <b>code-laye</b> numpy arrays-aa ezhudhirukku. <code>t - y</code> naalu errors-ayum orey neram kudukkum; <code>** 2</code>, <code>np.abs</code>, <code>np.sum</code>, <code>np.mean</code>, <code>np.sqrt</code> full MSE family-a kudukkum. Kadaisi line E = ½SSE-ku derivative ∂E/∂y = y − t print pannum. <b>Trace step by step</b> press pannunga.',
    code: `import numpy as np

t = np.array([30, 32, 35, 28])   # actual temperature
y = np.array([29, 34, 33, 28])   # forecast

e = t - y
print("errors:", e)
print("squares:", e ** 2)
sse = np.sum(e ** 2)
mse = np.mean(e ** 2)
rmse = np.sqrt(mse)
mae = np.mean(np.abs(e))
print("SSE =", sse, "  half SSE =", sse / 2)
print("MSE =", mse)
print("RMSE =", rmse)
print("MAE =", mae)
print("dE/dy for E = half SSE:", y - t)`,
    vars: [['t, y', 'targets and forecasts (°C)', 'written in the code', '30 32 35 28 / 29 34 33 28'], ['e', 'the errors t − y of all 4 days', '<code>t - y</code>', '1, −2, 2, 0'], ['sse', 'sum of squared errors', '<code>np.sum(e ** 2)</code>', '9'], ['mse', 'mean squared error', '<code>np.mean(e ** 2)</code>', '9 / 4 = 2.25'], ['rmse', 'root mean squared error (°C)', '<code>np.sqrt(mse)</code>', '1.5'], ['mae', 'mean absolute error (°C)', '<code>np.mean(np.abs(e))</code>', '5 / 4 = 1.25']],
    vars_tg: [['targets, forecasts (°C)', 'code-la ezhudhirukku'], ['4 naal errors t − y', '<code>t - y</code>'], ['squared errors mottham', '<code>np.sum(e ** 2)</code>'], ['mean squared error', '<code>np.mean(e ** 2)</code>'], ['root mean squared error (°C)', '<code>np.sqrt(mse)</code>'], ['mean absolute error (°C)', '<code>np.mean(np.abs(e))</code>']],
    help: { problem: 'For the 4-day temperature forecast find SSE, ½SSE, MSE, RMSE, MAE and the derivative of ½SSE with respect to each output.',
      formulas: [[R`\text{MSE} = \tfrac1N\sum (t_i - y_i)^2`, 'Square each miss, then average. Big misses count much more.'], [R`\partial E/\partial y_k = y_k - t_k`, 'For E = ½Σ(t − y)²: the slope is simply output minus target.']],
      symbols: [['e', 'the signed miss t − y of one example', '[1, −2, 2, 0]'], ['mse', 'mean of the squared errors', '2.25']],
      steps: [['Errors and squares:', R`[1, -2, 2, 0] \to [1, 4, 4, 0]`], ['SSE and ½SSE:', R`9,\ 4.5`], ['MSE, RMSE, MAE:', R`2.25,\ 1.5,\ 1.25`], ['Derivative y − t:', R`[-1, 2, -2, 0]`]],
      answer: 'SSE = 9, half SSE = 4.5, MSE = 2.25, RMSE = 1.5, MAE = 1.25; dE/dy = [−1, 2, −2, 0].',
      tg: { problem: '4 naal temperature forecast-ku SSE, ½SSE, MSE, RMSE, MAE, ovvoru output-kkum ½SSE derivative kandupidinga.',
        steps: ['Errors, squares:', 'SSE, ½SSE:', 'MSE, RMSE, MAE:', 'Derivative y − t:'],
        answer: 'SSE = 9, half SSE = 4.5, MSE = 2.25, RMSE = 1.5, MAE = 1.25; dE/dy = [−1, 2, −2, 0].' } } },

  { t: 'One loop for MSE, CE and MCE (Kavitha and Babu)', kind: 'Data written in the code',
    say: 'Plain Python with <code>math</code>: the function <code>metrics</code> walks over the examples once, clips each probability, and adds the squared miss, the cross-entropy term and a 1 for every wrong call. First a table of every day, then the three averages for Kavitha and for over-confident Babu. Press <b>Trace step by step</b>.',
    say_tg: '<code>math</code>-oda plain Python: <code>metrics</code> function examples mela oru thadava nadandhu, ovvoru probability-ayum clip panni, squared miss, cross-entropy term, ovvoru thappu call-ukkum 1 add pannum. Modhalla ovvoru naal table, appuram Kavitha-kkum over-confident Babu-kkum moonu averages. <b>Trace step by step</b> press pannunga.',
    code: `${PY_METRICS}

t = [1, 1, 1, 0, 0, 0]
y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
print("day t    y  sq_err ce_term call")
for i in range(len(t)):
    q = y[i] if t[i] == 1 else 1 - y[i]
    call = 1 if y[i] >= 0.5 else 0
    print(f"{i + 1:3d} {t[i]} {y[i]:4.1f} {(t[i] - y[i]) ** 2:7.4f} {-math.log(q):7.4f} {call:4d}")
mse, ce, mce = metrics(t, y)
print("Kavitha: MSE", round(mse, 4), " CE", round(ce, 4), " MCE", round(mce, 4))
babu = [0.99, 0.99, 0.01, 0.01, 0.01, 0.99]
print("Babu:    MSE", round(metrics(t, babu)[0], 4), " CE", round(metrics(t, babu)[1], 4), " MCE", round(metrics(t, babu)[2], 4))`,
    vars: [['yi', 'one forecast, clipped into [ε, 1 − ε]', '<code>min(max(yi, eps), 1 - eps)</code>', '0.2 on day 3'], ['se', 'running sum of squared errors', '<code>se + (ti - yi) ** 2</code>', '1.47 at the end'], ['ce', 'running sum of cross-entropy terms', '<code>ce - (ti*log(yi) + (1-ti)*log(1-yi))</code>', '4.0458 at the end'], ['pred', 'the call: 1 if yi ≥ 0.5, else 0', '<code>1 if yi &gt;= 0.5 else 0</code>', '0 on day 3'], ['wrong', 'running count of wrong calls', '<code>wrong + (pred != ti)</code>', '2 at the end'], ['q', 'probability given to what happened', '<code>y[i] if t[i] == 1 else 1 - y[i]</code>', '0.3 on day 6']],
    vars_tg: [['oru forecast, [ε, 1 − ε]-kulla clip', '<code>min(max(yi, eps), 1 - eps)</code>'], ['squared errors running sum', '<code>se + (ti - yi) ** 2</code>'], ['cross-entropy terms running sum', '<code>ce - (...)</code>'], ['call: yi ≥ 0.5-na 1, illana 0', '<code>1 if yi &gt;= 0.5 else 0</code>'], ['thappu calls running count', '<code>wrong + (pred != ti)</code>'], ['nadandhadhukku kudutha probability', '<code>y[i] if t[i] == 1 else 1 - y[i]</code>']],
    help: { problem: 'Compute MSE, binary CE and MCE for Kavitha\'s 6 forecasts and for Babu\'s, and show every day\'s contribution.',
      formulas: [[R`L = -[t\ln y + (1-t)\ln(1-y)]`, 'Binary cross-entropy: −ln y when t = 1, −ln(1 − y) when t = 0.'], [R`\text{MCE} = \tfrac1N\sum[\hat c_i \ne c_i] = 1 - \text{accuracy}`, 'Fraction of examples put in the wrong class (0–1 loss averaged).']],
      symbols: [['se', 'running sum of squared errors', '1.47'], ['ce', 'running sum of cross-entropy terms', '4.0458'], ['wrong', 'running count of wrong calls', '2']],
      steps: [['Squared errors add up to 1.47:', R`\text{MSE} = 1.47/6 = 0.245`], ['CE terms add up to 4.0458:', R`\text{CE} = 0.6743`], ['Wrong calls on days 3 and 6:', R`\text{MCE} = 2/6 = 0.3333`], ['Babu: two terms of −ln 0.01 = 4.605:', R`\text{CE} = 9.2505/6 = 1.5418`]],
      answer: 'Kavitha: MSE 0.245, CE 0.6743, MCE 0.3333. Babu: MSE 0.3268, CE 1.5418, MCE 0.3333.',
      tg: { problem: 'Kavitha-voda 6 forecasts-kkum Babu-voda-kkum MSE, binary CE, MCE kandupidichu, ovvoru naal pangu-um kaattunga.',
        steps: ['Squared errors mottham 1.47:', 'CE terms mottham 4.0458:', 'Day 3, day 6-la thappu calls:', 'Babu: −ln 0.01 = 4.605 rendu terms:'],
        answer: 'Kavitha: MSE 0.245, CE 0.6743, MCE 0.3333. Babu: MSE 0.3268, CE 1.5418, MCE 0.3333.' } } },

  { t: 'Vectorised mse, bce, cce, mce and the two plots', kind: 'Library: numpy and matplotlib',
    say: 'The same metrics as one-line <b>numpy</b> functions with <code>np.clip</code>. Then <b>categorical CE</b> on two softmax rows, BCE on a prediction of exactly 0 (clipping keeps it finite), and two plots: each loss against the predicted probability for t = 1, and the gradients ∂E/∂z of a sigmoid unit for MSE and CE. Press <b>Run</b> (matplotlib loads the first time).',
    say_tg: 'Adhe metrics <code>np.clip</code>-oda one-line <b>numpy</b> functions-aa. Appuram rendu softmax rows mela <b>categorical CE</b>, sariyaa 0 prediction mela BCE (clipping finite-aa vechukkum), rendu plots: t = 1-ku predicted probability-ku ethiraa ovvoru loss, sigmoid unit-ku MSE, CE gradients ∂E/∂z. <b>Run</b> press pannunga (first time matplotlib load aagum).',
    code: `${PY_NP}

t = np.array([1, 1, 1, 0, 0, 0])
y = np.array([0.9, 0.6, 0.2, 0.1, 0.4, 0.7])
print("MSE", round(mse(t, y), 4), " BCE", round(bce(t, y), 4), " MCE", round(mce(t, y), 4))

T = np.array([[0, 0, 1], [1, 0, 0]])
Y = np.array([[0.231, 0.140, 0.629], [0.7, 0.2, 0.1]])
print("CCE", round(cce(T, Y), 4))
print("BCE when y is exactly 0 for t = 1:", round(bce(np.array([1]), np.array([0.0])), 2))

import matplotlib.pyplot as plt
p = np.linspace(0.01, 0.99, 99)
z = np.linspace(-6, 6, 121)
s = 1 / (1 + np.exp(-z))
fig, ax = plt.subplots(1, 2, figsize=(10, 4))
ax[0].plot(p, (1 - p) ** 2, label="MSE (1 - y)^2")
ax[0].plot(p, -np.log(p), label="CE -ln y")
ax[0].plot(p, (p < 0.5).astype(float), label="0-1 loss")
ax[0].set_xlabel("predicted probability y (t = 1)")
ax[0].set_ylabel("loss")
ax[0].legend()
ax[1].plot(z, s - 1, label="CE: y - t")
ax[1].plot(z, (s - 1) * s * (1 - s), label="MSE: (y - t) y (1 - y)")
ax[1].set_xlabel("z (t = 1)")
ax[1].set_ylabel("dE/dz")
ax[1].legend()
plt.tight_layout()
plt.show()`,
    vars: [['mse, bce, cce, mce', 'the four metric functions', 'one numpy line each', 'see the bridge table'], ['T, Y', 'one-hot targets and softmax outputs of 2 examples', 'written in the code', 'true classes Rainy and Sunny'], ['p', '99 probabilities from 0.01 to 0.99', '<code>np.linspace</code>', 'x axis of plot 1'], ['z, s', 'neuron inputs and their sigmoid outputs', '<code>1 / (1 + np.exp(-z))</code>', 'x axis of plot 2'], ['s - 1', 'CE gradient for t = 1', 'y − t', '−1 to 0'], ['(s - 1) * s * (1 - s)', 'MSE gradient for t = 1', '(y − t) y (1 − y)', 'vanishes at both ends']],
    vars_tg: [['naalu metric functions', 'ovvonnum oru numpy line'], ['2 examples-oda one-hot targets, softmax outputs', 'code-la ezhudhirukku'], ['0.01-la irundhu 0.99 varaikkum 99 probabilities', '<code>np.linspace</code>'], ['neuron inputs, avanga sigmoid outputs', '<code>1 / (1 + np.exp(-z))</code>'], ['t = 1-ku CE gradient', 'y − t'], ['t = 1-ku MSE gradient', '(y − t) y (1 − y)']],
    help: { problem: 'Write vectorised mse, bce, cce, mce; compute them for the 6-day table and two softmax rows; show what clipping does for y = 0; plot the losses and the gradients.',
      formulas: [[R`L = -\sum_k t_k \ln y_k`, 'Categorical CE: the one-hot target picks −ln of the true class probability.'], [R`y \leftarrow \min(\max(y,\varepsilon), 1-\varepsilon)`, 'Clip before the log so the loss is at most −ln ε.']],
      symbols: [['T, Y', 'one-hot target: 1 for the true class', 'rows [0,0,1], [1,0,0]'], ['eps', 'a tiny number that keeps log away from 0', '1e-15']],
      steps: [['6-day table:', R`\text{MSE } 0.245,\ \text{BCE } 0.6743,\ \text{MCE } 0.3333`], ['CCE of the two rows:', R`\tfrac12(-\ln 0.629 - \ln 0.7) = \tfrac12(0.4636 + 0.3567) = 0.4101`], ['y = 0 clipped to 10⁻¹⁵:', R`-\ln 10^{-15} = 34.54`], ['Plots: CE climbs without limit; the MSE gradient vanishes at both ends.', R`\delta_{MSE} = (y-t)\,y(1-y)`]],
      answer: 'MSE 0.245, BCE 0.6743, MCE 0.3333; CCE 0.4101; clipped BCE for y = 0 is 34.54.',
      tg: { problem: 'Vectorised mse, bce, cce, mce ezhudhi, 6 naal table-kkum rendu softmax rows-kkum calculate panni, y = 0-ku clipping enna pannudhu nu kaatti, losses, gradients plot pannunga.',
        steps: ['6 naal table:', 'Rendu rows-oda CCE:', 'y = 0, 10⁻¹⁵-ku clip:', 'Plots: CE limit illaama yerum; MSE gradient rendu ends-layum vanish.'],
        answer: 'MSE 0.245, BCE 0.6743, MCE 0.3333; CCE 0.4101; y = 0-ku clipped BCE 34.54.' } } },

  { t: 'Cross-check with sklearn.metrics', kind: 'Library: scikit-learn',
    say: 'Our hand numbers must match the library. <code>mean_squared_error</code> and <code>mean_absolute_error</code> for the temperatures, <code>log_loss</code> (binary and 3-class cross-entropy, natural log), <code>accuracy_score</code> (so MCE = 1 − accuracy) and <code>confusion_matrix</code>. Press <b>Run</b> (scikit-learn loads the first time).',
    say_tg: 'Namma kai numbers library-oda match aaganum. Temperatures-ku <code>mean_squared_error</code>, <code>mean_absolute_error</code>; <code>log_loss</code> (binary, 3-class cross-entropy, natural log); <code>accuracy_score</code> (so MCE = 1 − accuracy); <code>confusion_matrix</code>. <b>Run</b> press pannunga (first time scikit-learn load aagum).',
    code: `import numpy as np
from sklearn.metrics import mean_squared_error, mean_absolute_error
from sklearn.metrics import log_loss, accuracy_score, confusion_matrix

t_reg = [30, 32, 35, 28]
y_reg = [29, 34, 33, 28]
m = mean_squared_error(t_reg, y_reg)
print("MSE", m, " RMSE", np.sqrt(m), " MAE", mean_absolute_error(t_reg, y_reg))

t = [1, 1, 1, 0, 0, 0]
p = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
pred = [1 if v >= 0.5 else 0 for v in p]
print("log_loss (BCE)", round(log_loss(t, p), 4))
acc = accuracy_score(t, pred)
print("accuracy", round(acc, 4), " MCE", round(1 - acc, 4))
print(confusion_matrix(t, pred))

t3 = [2, 0]
Y3 = [[0.231, 0.140, 0.629], [0.7, 0.2, 0.1]]
print("log_loss (CCE)", round(log_loss(t3, Y3, labels=[0, 1, 2]), 4))`,
    vars: [['m', 'MSE of the temperatures from sklearn', '<code>mean_squared_error</code>', '2.25'], ['pred', 'yes/no calls with threshold 0.5', 'list comprehension', '[1, 1, 0, 0, 0, 1]'], ['log_loss(t, p)', 'binary cross-entropy (ln)', 'sklearn clips and averages', '0.6743'], ['acc', 'fraction of right calls', '<code>accuracy_score</code>', '4 / 6 = 0.6667'], ['confusion_matrix', 'rows = true 0, 1; columns = predicted 0, 1', 'counts', '[[2 1] [1 2]]'], ['t3, Y3', 'true class numbers and softmax rows', 'written in the code', 'CCE 0.4101']],
    vars_tg: [['sklearn-la irundhu temperatures MSE', '<code>mean_squared_error</code>'], ['threshold 0.5-oda yes/no calls', 'list comprehension'], ['binary cross-entropy (ln)', 'sklearn clip panni average pannum'], ['correct calls fraction', '<code>accuracy_score</code>'], ['rows = true 0, 1; columns = predicted 0, 1', 'counts'], ['true class numbers, softmax rows', 'code-la ezhudhirukku']],
    help: { problem: 'Check MSE, RMSE, MAE, BCE, MCE, the confusion matrix and the 3-class CE with sklearn.metrics.',
      formulas: [[R`\text{MCE} = 1 - \tfrac{\sum_k C_{kk}}{\sum_{j,k} C_{jk}}`, 'MCE from a confusion matrix: 1 − (diagonal ÷ total).']],
      symbols: [['acc', ph('fraction of examples classified correctly = 1 − MCE', 'correct-aa classify aana examples fraction = 1 − MCE'), '0.6667'], ['confusion_matrix', 'table of counts: rows = true class, columns = predicted class', '[[2 1] [1 2]]']],
      steps: [['Regression:', R`\text{MSE } 2.25,\ \text{RMSE } 1.5,\ \text{MAE } 1.25`], ['Binary:', R`\text{log\_loss} = 0.6743`], ['Accuracy and MCE:', R`4/6 = 0.6667,\ 1 - 0.6667 = 0.3333`], ['Confusion matrix diagonal 2 + 2 = 4 of 6.', R`\text{MCE} = 2/6`], ['3-class:', R`\text{CCE} = 0.4101`]],
      answer: 'sklearn agrees with the hand working: 2.25, 1.5, 1.25, 0.6743, 0.3333 and 0.4101.',
      tg: { problem: 'MSE, RMSE, MAE, BCE, MCE, confusion matrix, 3-class CE-a sklearn.metrics vechu check pannunga.',
        steps: ['Regression:', 'Binary:', 'Accuracy, MCE:', 'Confusion matrix diagonal 6-la 2 + 2 = 4.', '3-class:'],
        answer: 'sklearn kai working-oda match aagudhu: 2.25, 1.5, 1.25, 0.6743, 0.3333, 0.4101.' } } },

  { t: 'Real-world: train a rain neuron with MSE vs CE from a bad start', kind: 'Library: numpy (a real training loop)',
    say: '200 days of <b>humidity</b> (seeded random) and whether it rained. One sigmoid neuron starts <b>confidently wrong</b> (w = −4: high humidity → "no rain"). We train it twice with the same learning rate: once with the MSE gradient (y − t)y(1 − y), once with the CE gradient y − t, and print CE and MCE as training goes. Too long to trace: press <b>Run</b>.',
    say_tg: '200 naal <b>humidity</b> (seed vecha random), mazhai vandhudhaa illaiyaa. Oru sigmoid neuron <b>confident-aa thappaa</b> start aagudhu (w = −4: humidity adhigam → "mazhai illa"). Adhe learning rate-la rendu thadava train pannrom: MSE gradient (y − t)y(1 − y)-oda oru thadava, CE gradient y − t-oda oru thadava; training nadakkumbodhu CE, MCE print pannrom. Trace panna romba neelam: <b>Run</b> press pannunga.',
    code: `import numpy as np

rng = np.random.default_rng(41)
n = 200
humidity = rng.uniform(40, 100, n)
rain = (humidity + rng.normal(0, 8, n) > 75).astype(int)
x = (humidity - 70) / 15

def train(loss, epochs=300, lr=0.5):
    w, b = -4.0, 0.0
    history = []
    for ep in range(epochs + 1):
        y = 1 / (1 + np.exp(-(w * x + b)))
        if ep in (0, 25, 50, 100, 200, 300):
            yc = np.clip(y, 1e-15, 1 - 1e-15)
            ce = -np.mean(rain * np.log(yc) + (1 - rain) * np.log(1 - yc))
            mce = np.mean((y >= 0.5) != rain)
            history.append((ep, round(w, 3), round(ce, 4), round(mce, 3)))
        if loss == "ce":
            delta = y - rain
        else:
            delta = (y - rain) * y * (1 - y)
        w = w - lr * np.mean(delta * x)
        b = b - lr * np.mean(delta)
    return history

for name in ("mse", "ce"):
    print("Training with", name.upper())
    print(" epoch      w     CE    MCE")
    for ep, w, ce, mce in train(name):
        print(f"{ep:6d} {w:7.3f} {ce:7.4f} {mce:6.3f}")
print("rainy days:", rain.sum(), "of", n)`,
    vars: [['x', 'scaled humidity (0 at 70 %)', '<code>(humidity - 70) / 15</code>', '−2 to 2'], ['rain', 'target: 1 if it rained', 'humidity + noise &gt; 75', '93 rainy days of 200'], ['w, b', 'weight and bias of the neuron', 'start −4 and 0', 'confidently wrong start'], ['delta', 'error signal ∂E/∂z of each day', 'y − t (CE) or (y − t)y(1 − y) (MSE)', 'drives the update'], ['ce', 'cross-entropy on all 200 days', 'clipped BCE', '3.9174 at the start'], ['mce', 'fraction of wrong rain calls', '<code>np.mean((y &gt;= 0.5) != rain)</code>', '0.865 at the start']],
    vars_tg: [['scale panna humidity (70 %-la 0)', '<code>(humidity - 70) / 15</code>'], ['target: mazhai vandha 1', 'humidity + noise &gt; 75'], ['neuron weight, bias', '−4, 0-la start'], ['ovvoru naal error signal ∂E/∂z', 'y − t (CE) illa (y − t)y(1 − y) (MSE)'], ['200 naal mela cross-entropy', 'clipped BCE'], ['thappu mazhai calls fraction', '<code>np.mean((y &gt;= 0.5) != rain)</code>']],
    help: { problem: 'Start a sigmoid rain predictor confidently wrong and compare how fast MSE and CE training repair it.',
      formulas: [[R`\delta_{\text{CE}} = y - t,\quad \delta_{\text{MSE}} = (y-t)\,y(1-y)`, 'CE + sigmoid: clean gradient. MSE + sigmoid: multiplied by the sigmoid slope, which vanishes when saturated.']],
      symbols: [['delta', '∂E/∂z: the error signal of a neuron used by backprop', 'y − t or (y − t)y(1 − y)'], ['lr', 'learning rate: the step size', '0.5']],
      steps: [['Start (both): w = −4, CE 3.917, MCE 0.865: most days wrong.', R`w_0 = -4`], ['CE after 25 epochs:', R`w = 1.552,\ \text{MCE} = 0.120`], ['MSE after 25 epochs: hardly moved (saturated, tiny δ).', R`w = -3.825,\ \text{MCE} = 0.870`], ['MSE needs about 300 epochs to get there:', R`w = 1.604,\ \text{MCE} = 0.115`], ['CE keeps lowering CE (0.2423) while MCE wobbles 0.105–0.120: CE optimises probabilities, not the count.', R`\text{train CE},\ \text{report MCE}`]],
      answer: 'CE fixes the confidently wrong neuron in about 25 epochs; MSE needs about 300, because its gradient carries the vanishing factor y(1 − y).',
      tg: { problem: 'Sigmoid rain predictor-a confident-aa thappaa start panni, MSE, CE training adha evlo vegamaa sari pannudhu nu compare pannunga.',
        steps: ['Start (rendum): w = −4, CE 3.917, MCE 0.865: perumbaalum naatkal thappu.', '25 epochs-ku appuram CE:', '25 epochs-ku appuram MSE: nagaravae illa (saturate, chinna δ).', 'Anga varra MSE-ku kittatthatta 300 epochs:', 'CE, CE-a korachukitte irukku (0.2423), MCE 0.105–0.120-la aadudhu: CE probabilities-a optimise pannum, count-a illa.'],
        answer: 'CE confident-aa thappaana neuron-a kittatthatta 25 epochs-la sari pannum; MSE-ku kittatthatta 300 venum, yenna adhoda gradient-la vanish aagura y(1 − y) factor irukku.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
t = np.array([3, 5])
y = np.array([2, 7])
print(np.mean((t - y) ** 2))`, opts: ['2.5', '1.5', '-0.5'], ans: '2.5',
    why: 'Errors 1 and −2, squares 1 and 4, mean (1 + 4)/2 = 2.5. Without squaring the mean would be −0.5.',
    why_tg: 'Errors 1, −2; squares 1, 4; mean (1 + 4)/2 = 2.5. Square pannaama mean −0.5 aagum.' },
  { lv: 'b', code: `import math
print(round(-math.log(0.5), 3))`, opts: ['0.693', '0.301', '1.0'], ans: '0.693',
    why: 'math.log is the natural log: −ln 0.5 = ln 2 = 0.693 nats. 1.0 would be log base 2 (bits), 0.301 base 10.',
    why_tg: 'math.log natural log: −ln 0.5 = ln 2 = 0.693 nats. 1.0 log base 2 (bits), 0.301 base 10.' },
  { lv: 'b', code: `import numpy as np
t = np.array([1, 0, 1, 1])
y = np.array([0.8, 0.6, 0.4, 0.9])
print(np.mean((y >= 0.5) != t))`, opts: ['0.5', '0.25', '0.75'], ans: '0.5',
    why: 'Calls 1, 1, 0, 1 against 1, 0, 1, 1: examples 2 and 3 are wrong, so MCE = 2/4 = 0.5.',
    why_tg: 'Calls 1, 1, 0, 1 vs 1, 0, 1, 1: example 2, 3 thappu, so MCE = 2/4 = 0.5.' },
  { lv: 'a', code: `import numpy as np
y = np.clip(np.array([0.0, 1.0, 0.3]), 1e-7, 1 - 1e-7)
print(y.min() > 0, y.max() < 1)`, opts: ['True True', 'False False', 'True False'], ans: 'True True',
    why: 'np.clip raises 0.0 to 1e-7 and lowers 1.0 to 1 − 1e-7 (which float64 can still tell from 1), so both logs are safe.',
    why_tg: 'np.clip 0.0-a 1e-7-ku yetthum, 1.0-a 1 − 1e-7-ku irakkum (float64 adha 1-la irundhu pirikkum), so rendu logs-um safe.' },
  { lv: 'a', code: `import math
z, t = 0.0, 1
y = 1 / (1 + math.exp(-z))
print(y - t, (y - t) * y * (1 - y))`, opts: ['-0.5 -0.125', '-0.5 -0.25', '0.5 0.125'], ans: '-0.5 -0.125',
    why: 'σ(0) = 0.5. CE gradient y − t = −0.5; MSE gradient multiplies by y(1 − y) = 0.25, giving −0.125.',
    why_tg: 'σ(0) = 0.5. CE gradient y − t = −0.5; MSE gradient y(1 − y) = 0.25-aal multiply: −0.125.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'Targets t = [2, 4, 6], predictions y = [3, 4, 8]. Find the <b>MSE</b>.', ans: 1.6667, tol: 0.002, unit: '', hint: 'Errors −1, 0, −2; square, add, divide by 3.',
    trap: v => Math.abs(v - 1) < 1e-6 ? 'That is the MAE (mean of |e|). MSE squares the errors first.' : Math.abs(v - 5) < 1e-6 ? 'That is the SSE. Divide by N = 3.' : '',
    steps: [['Errors.', R`2-3 = -1,\ 4-4 = 0,\ 6-8 = -2`], ['Squares and sum.', R`1 + 0 + 4 = 5`], ['Divide by N.', R`5/3 = 1.6667`]], answer: 'MSE = 5/3 = 1.667',
    tg: { q: 'Targets t = [2, 4, 6], predictions y = [3, 4, 8]. <b>MSE</b> kandupidinga.', hint: 'Errors −1, 0, −2; square, add, 3-aal divide.', steps: ['Errors.', 'Squares, mottham.', 'N-aal divide.'], answer: 'MSE = 5/3 = 1.667', trap: 'Adhu MAE (|e|-oda mean). MSE modhalla errors-a square pannum. (5-na adhu SSE: N = 3-aal divide pannunga.)' } },
  { lv: 'b', q: 'A model has SSE = 50 on 8 test examples. What is its <b>RMSE</b>?', ans: 2.5, tol: 0.01, unit: '', hint: 'MSE = SSE / N, then the square root.',
    trap: v => Math.abs(v - 6.25) < 1e-6 ? 'That is the MSE. RMSE is its square root.' : '',
    steps: [['MSE.', R`50/8 = 6.25`], ['Square root.', R`\sqrt{6.25} = 2.5`]], answer: 'RMSE = 2.5',
    tg: { q: 'Oru model-ku 8 test examples-la SSE = 50. Adhoda <b>RMSE</b> enna?', hint: 'MSE = SSE / N, appuram square root.', steps: ['MSE.', 'Square root.'], answer: 'RMSE = 2.5', trap: 'Adhu MSE. RMSE adhoda square root.' } },
  { lv: 'b', q: 'It rained (t = 1) and the model said y = 0.25. Find the binary cross-entropy (natural log).', ans: 1.3863, tol: 0.002, unit: 'nats', hint: 'With t = 1 only −ln y remains.',
    trap: v => Math.abs(v - 0.602) < 0.002 ? 'You used log base 10. Use the natural log ln.' : Math.abs(v - 2) < 1e-6 ? 'That is log base 2 (bits). The question asks for ln (nats).' : '',
    steps: [['t = 1 keeps one term.', R`L = -\ln y`], ['Substitute.', R`-\ln 0.25 = 1.3863`]], answer: '1.386 nats',
    tg: { q: 'Mazhai vandhuchu (t = 1), model y = 0.25 sonnuchu. Binary cross-entropy (natural log) kandupidinga.', hint: 't = 1-na −ln y mattum.', steps: ['t = 1 oru term-a vechukkum.', 'Substitute.'], answer: '1.386 nats', trap: 'log base 10 use pannirukeenga (illa base 2). Natural log ln use pannunga.' } },
  { lv: 'a', q: 'It did <b>not</b> rain (t = 0) and the model said y = 0.8. Find the binary cross-entropy (natural log).', ans: 1.6094, tol: 0.002, unit: 'nats', hint: 'With t = 0 only −ln(1 − y) remains.',
    trap: v => Math.abs(v - 0.2231) < 0.002 ? 'You used −ln y. For t = 0 the loss is −ln(1 − y) = −ln 0.2.' : '',
    steps: [['t = 0 keeps the second term.', R`L = -\ln(1 - y)`], ['Substitute.', R`-\ln 0.2 = 1.6094`]], answer: '1.609 nats: a confident false alarm',
    tg: { q: 'Mazhai <b>varala</b> (t = 0), model y = 0.8 sonnuchu. Binary cross-entropy (natural log) kandupidinga.', hint: 't = 0-na −ln(1 − y) mattum.', steps: ['t = 0 second term-a vechukkum.', 'Substitute.'], answer: '1.609 nats: confident false alarm', trap: '−ln y use pannirukeenga. t = 0-ku loss −ln(1 − y) = −ln 0.2.' } },
  { lv: 'a', q: 'A spam filter is tested on 100 e-mails: TP = 45, FN = 5, FP = 10, TN = 40. What is the <b>mean classification error</b>?', ans: 0.15, tol: 0.001, unit: '', hint: 'Wrong = FN + FP; divide by all 100.',
    trap: v => Math.abs(v - 0.85) < 1e-6 ? 'That is the accuracy. MCE = 1 − accuracy.' : Math.abs(v - 7.5) < 1e-6 ? 'You divided by the 2 rows. Divide by N = 100.' : '',
    steps: [['Wrong calls (off the diagonal).', R`FN + FP = 5 + 10 = 15`], ['Divide by N.', R`15/100 = 0.15`]], answer: 'MCE = 0.15 (accuracy 0.85)',
    tg: { q: 'Oru spam filter 100 e-mails-la test aagudhu: TP = 45, FN = 5, FP = 10, TN = 40. <b>Mean classification error</b> enna?', hint: 'Thappu = FN + FP; ella 100-aalum divide.', steps: ['Thappu calls (diagonal-ku veliya).', 'N-aal divide.'], answer: 'MCE = 0.15 (accuracy 0.85)', trap: 'Adhu accuracy. MCE = 1 − accuracy.' } },
  { lv: 'a', q: 'A sigmoid output neuron gives y = 0.9 but the target is t = 0. Using E = ½(t − y)², find the gradient ∂E/∂z.', ans: 0.081, tol: 0.001, unit: '', hint: '(y − t) × y(1 − y).',
    trap: v => Math.abs(v - 0.9) < 1e-6 ? 'That is the CE gradient y − t. For MSE multiply by y(1 − y) = 0.09.' : '',
    steps: [['Miss.', R`y - t = 0.9`], ['Sigmoid slope.', R`y(1-y) = 0.9 \times 0.1 = 0.09`], ['Multiply.', R`0.9 \times 0.09 = 0.081`]], answer: '0.081 (CE would give 0.9, 11× more)',
    tg: { q: 'Sigmoid output neuron y = 0.9 kudukkudhu, aana target t = 0. E = ½(t − y)² use panni gradient ∂E/∂z kandupidinga.', hint: '(y − t) × y(1 − y).', steps: ['Miss.', 'Sigmoid slope.', 'Multiply.'], answer: '0.081 (CE 0.9 kudukkum, 11× adhigam)', trap: 'Adhu CE gradient y − t. MSE-ku y(1 − y) = 0.09-aal multiply pannunga.' } },
];

/* ---------- Practice C: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'The MSE family', q: 'Targets t = [10, 12, 15], predictions y = [11, 10, 15]. Find SSE, MSE, RMSE and MAE.',
    steps: [{ l: 'Sum of squared errors (errors −1, 2, 0):', pre: R`\text{SSE} = 1 + 4 + 0 =`, ans: 5, hint: 'Square each error and add.' },
      { l: 'Mean squared error:', pre: R`\text{MSE} = 5/3 =`, ans: 1.6667, tol: 0.002, hint: 'Divide SSE by N = 3.' },
      { l: 'Root mean squared error:', pre: R`\text{RMSE} = \sqrt{1.6667} =`, ans: 1.291, tol: 0.002, hint: 'Square root of the MSE.' },
      { l: 'Mean absolute error:', pre: R`\text{MAE} = (1 + 2 + 0)/3 =`, ans: 1, tol: 0.001, hint: 'Average of |e|.' }],
    answer: 'SSE 5, MSE 1.667, RMSE 1.291, MAE 1.0.',
    tg: { t: 'MSE family', q: 'Targets t = [10, 12, 15], predictions y = [11, 10, 15]. SSE, MSE, RMSE, MAE kandupidinga.',
      steps: ['Squared errors mottham (errors −1, 2, 0):', 'Mean squared error:', 'Root mean squared error:', 'Mean absolute error:'],
      hints: ['Ovvoru error-ayum square panni add.', 'SSE-a N = 3-aal divide.', 'MSE-oda square root.', '|e|-oda average.'], answer: 'SSE 5, MSE 1.667, RMSE 1.291, MAE 1.0.' } },
  { lv: 'a', t: 'Binary cross-entropy of three predictions', q: 't = [1, 0, 1], y = [0.8, 0.3, 0.6]. Find each cross-entropy term and the mean (natural log).',
    steps: [{ l: 'Example 1 (t = 1, y = 0.8):', pre: R`-\ln 0.8 =`, ans: 0.2231, tol: 0.002, hint: 't = 1 → −ln y.' },
      { l: 'Example 2 (t = 0, y = 0.3):', pre: R`-\ln(1 - 0.3) =`, ans: 0.3567, tol: 0.002, hint: 't = 0 → −ln(1 − y) = −ln 0.7.' },
      { l: 'Example 3 (t = 1, y = 0.6):', pre: R`-\ln 0.6 =`, ans: 0.5108, tol: 0.002, hint: 't = 1 → −ln y.' },
      { l: 'Mean (BCE):', pre: R`\tfrac{0.2231 + 0.3567 + 0.5108}{3} =`, ans: 0.3635, tol: 0.002, hint: 'Add the three terms and divide by 3.' }],
    answer: 'Terms 0.2231, 0.3567, 0.5108; BCE = 1.0906 / 3 = 0.3635.',
    tg: { t: 'Moonu predictions-oda binary cross-entropy', q: 't = [1, 0, 1], y = [0.8, 0.3, 0.6]. Ovvoru cross-entropy term-um mean-um (natural log) kandupidinga.',
      steps: ['Example 1 (t = 1, y = 0.8):', 'Example 2 (t = 0, y = 0.3):', 'Example 3 (t = 1, y = 0.6):', 'Mean (BCE):'],
      hints: ['t = 1 → −ln y.', 't = 0 → −ln(1 − y) = −ln 0.7.', 't = 1 → −ln y.', 'Moonu terms-a add panni 3-aal divide.'], answer: 'Terms 0.2231, 0.3567, 0.5108; BCE = 1.0906 / 3 = 0.3635.' } },
  { lv: 'a', t: 'Softmax, categorical CE and the gradient', q: 'Logits z = [2, 1, 0], the true class is the first one (one-hot t = [1, 0, 0]). Find the softmax probability of class 1, the categorical CE and ∂E/∂z₁.',
    steps: [{ l: 'Sum of exponentials:', pre: R`e^2 + e^1 + e^0 = 7.389 + 2.718 + 1 =`, ans: 11.107, tol: 0.005, hint: 'Add the three exponentials.' },
      { l: 'Softmax of class 1:', pre: R`y_1 = 7.389 / 11.107 =`, ans: 0.6652, tol: 0.002, hint: 'e^{z₁} ÷ the sum.' },
      { l: 'Categorical CE:', pre: R`-\ln y_1 =`, ans: 0.4076, tol: 0.002, hint: 'Only the true class term survives.' },
      { l: 'Gradient for z₁ (softmax + CE):', pre: R`y_1 - t_1 =`, ans: -0.3348, tol: 0.002, hint: 'y − t with t₁ = 1.' }],
    answer: 'Σ = 11.107, y₁ = 0.6652, CE = 0.4076, ∂E/∂z₁ = −0.3348 (raise z₁).',
    tg: { t: 'Softmax, categorical CE, gradient', q: 'Logits z = [2, 1, 0], true class first-u (one-hot t = [1, 0, 0]). Class 1 softmax probability, categorical CE, ∂E/∂z₁ kandupidinga.',
      steps: ['Exponentials mottham:', 'Class 1 softmax:', 'Categorical CE:', 'z₁-ku gradient (softmax + CE):'],
      hints: ['Moonu exponentials-a add pannunga.', 'e^{z₁} ÷ mottham.', 'True class term mattum nikkum.', 't₁ = 1-oda y − t.'], answer: 'Σ = 11.107, y₁ = 0.6652, CE = 0.4076, ∂E/∂z₁ = −0.3348 (z₁-a yetthu).' } },
];

/* ---------- Try it yourself ---------- */
const KAV_INPUT = '6\n1 0.9\n1 0.6\n1 0.2\n0 0.1\n0 0.4\n0 0.7';
const ALT_INPUT = '4\n0 0.9\n1 0.7\n0 0.2\n1 0.95';
const TRYIT = [
  { label: 'Basic', title: 'MSE and RMSE from scratch', task: 'Complete <code>mse(t, y)</code> and <code>rmse(t, y)</code> for two Python lists of the same length (no numpy needed). The checks also call them with other numbers.',
    starter: `import math

def mse(t, y):
    # square every miss t[i] - y[i], add them, divide by the count
    return 0

def rmse(t, y):
    # square root of the MSE
    return 0

t = [30, 32, 35, 28]
y = [29, 34, 33, 28]
print("MSE =", mse(t, y))
print("RMSE =", rmse(t, y))`,
    sol: `import math

def mse(t, y):
    total = 0
    for ti, yi in zip(t, y):
        total = total + (ti - yi) ** 2
    return total / len(t)

def rmse(t, y):
    return math.sqrt(mse(t, y))

t = [30, 32, 35, 28]
y = [29, 34, 33, 28]
print("MSE =", mse(t, y))
print("RMSE =", rmse(t, y))`, input: '',
    tests: [['mse of the temperatures is 2.25', 'abs(mse([30, 32, 35, 28], [29, 34, 33, 28]) - 2.25) < 1e-9'], ['other numbers: mse([1, 2], [3, 2]) is 2.0', 'abs(mse([1, 2], [3, 2]) - 2.0) < 1e-9'], ['rmse of the temperatures is 1.5', 'abs(rmse([30, 32, 35, 28], [29, 34, 33, 28]) - 1.5) < 1e-9'], ['prints MSE = 2.25', /MSE = 2\.25/]],
    hint: 'total = 0 · for ti, yi in zip(t, y): total = total + (ti - yi) ** 2 · return total / len(t) · rmse: math.sqrt(mse(t, y))',
    tg: { task: 'Same length irukura rendu Python lists-ku <code>mse(t, y)</code>, <code>rmse(t, y)</code>-a complete pannunga (numpy venaam). Checks vera numbers-oda-um call pannum.', plan: 'total = 0 → zip(t, y)-la loop → (ti − yi)² add → len(t)-aal divide → rmse = math.sqrt(mse).', hint: 'total = 0 · for ti, yi in zip(t, y): total = total + (ti - yi) ** 2 · return total / len(t) · rmse: math.sqrt(mse(t, y))' } },

  { label: 'Basic', title: 'Binary cross-entropy with clipping', task: 'Write <code>bce(t, y, eps=1e-15)</code>: clip every y into [eps, 1 − eps], then return the mean of −[t ln y + (1 − t) ln(1 − y)] (natural log). A prediction of exactly 0 must not crash.',
    starter: `import math

def bce(t, y, eps=1e-15):
    # clip each yi, add the cross-entropy term, return the mean
    return 0

t = [1, 1, 1, 0, 0, 0]
y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
print("BCE =", round(bce(t, y), 4))`,
    sol: `import math

def bce(t, y, eps=1e-15):
    total = 0
    for ti, yi in zip(t, y):
        yi = min(max(yi, eps), 1 - eps)
        total = total - (ti * math.log(yi) + (1 - ti) * math.log(1 - yi))
    return total / len(t)

t = [1, 1, 1, 0, 0, 0]
y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
print("BCE =", round(bce(t, y), 4))`, input: '',
    tests: [['Kavitha\'s BCE is 0.6743', 'abs(bce([1, 1, 1, 0, 0, 0], [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]) - 0.6743) < 1e-3'], ['t = 0, y = 0.8 gives −ln 0.2 = 1.6094', 'abs(bce([0], [0.8]) - 1.6094) < 1e-3'], ['y = 0 for t = 1 is clipped: 34.54, not a crash', 'abs(bce([1], [0.0]) - 34.5388) < 0.01'], ['prints BCE = 0.6743', /BCE = 0\.6743/]],
    hint: 'yi = min(max(yi, eps), 1 - eps) · total = total - (ti * math.log(yi) + (1 - ti) * math.log(1 - yi)) · return total / len(t)',
    tg: { task: '<code>bce(t, y, eps=1e-15)</code> ezhudhunga: ovvoru y-ayum [eps, 1 − eps]-kulla clip panni, −[t ln y + (1 − t) ln(1 − y)]-oda mean-a return pannunga (natural log). Sariyaa 0 prediction crash aaga koodaadhu.', plan: 'total = 0 → ovvoru (ti, yi)-kkum: clip → rendu terms-oda minus add → len-aal divide.', hint: 'yi = min(max(yi, eps), 1 - eps) · total = total - (ti * math.log(yi) + (1 - ti) * math.log(1 - yi)) · return total / len(t)' } },

  { label: 'Basic', title: 'Mean classification error and accuracy', task: 'Write <code>mce(t, y, threshold=0.5)</code>: the call is 1 when y ≥ threshold; return the fraction of wrong calls. Also write <code>accuracy(t, y, threshold=0.5)</code> = 1 − MCE.',
    starter: `def mce(t, y, threshold=0.5):
    # turn each y into a call, count the calls that differ from t, divide by the count
    return 0

def accuracy(t, y, threshold=0.5):
    return 0

t = [1, 1, 1, 0, 0, 0]
y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
print("MCE =", round(mce(t, y), 4), " accuracy =", round(accuracy(t, y), 4))`,
    sol: `def mce(t, y, threshold=0.5):
    wrong = 0
    for ti, yi in zip(t, y):
        call = 1 if yi >= threshold else 0
        if call != ti:
            wrong = wrong + 1
    return wrong / len(t)

def accuracy(t, y, threshold=0.5):
    return 1 - mce(t, y, threshold)

t = [1, 1, 1, 0, 0, 0]
y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]
print("MCE =", round(mce(t, y), 4), " accuracy =", round(accuracy(t, y), 4))`, input: '',
    tests: [['Kavitha: MCE = 2/6', 'abs(mce([1, 1, 1, 0, 0, 0], [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]) - 1/3) < 1e-9'], ['other data: 2 wrong of 4', 'abs(mce([1, 0, 1, 1], [0.8, 0.6, 0.4, 0.9]) - 0.5) < 1e-9'], ['a threshold of 0.3 changes the calls', 'abs(mce([1, 0, 0], [0.35, 0.2, 0.25])) > 0.3 and abs(mce([1, 0, 0], [0.35, 0.2, 0.25], 0.3)) < 1e-9'], ['accuracy = 1 − MCE', 'abs(accuracy([1, 0, 1, 1], [0.8, 0.6, 0.4, 0.9]) - 0.5) < 1e-9'], ['prints MCE = 0.3333', /MCE = 0\.3333/]],
    hint: 'call = 1 if yi >= threshold else 0 · if call != ti: wrong = wrong + 1 · return wrong / len(t) · accuracy: 1 - mce(t, y, threshold)',
    tg: { task: '<code>mce(t, y, threshold=0.5)</code> ezhudhunga: y ≥ threshold-na call 1; thappu calls fraction-a return pannunga. <code>accuracy(t, y, threshold=0.5)</code> = 1 − MCE-um ezhudhunga.', plan: 'wrong = 0 → ovvoru (ti, yi)-kkum call kandupidi → call != ti-na wrong + 1 → len-aal divide.', hint: 'call = 1 if yi >= threshold else 0 · if call != ti: wrong = wrong + 1 · return wrong / len(t) · accuracy: 1 - mce(t, y, threshold)' } },

  { label: 'Challenge', title: 'Categorical cross-entropy for softmax outputs', task: 'Write <code>cce(T, Y, eps=1e-15)</code> for lists of rows: T holds one-hot targets, Y the softmax probabilities. For each row add −Σ t<sub>k</sub> ln y<sub>k</sub> (y clipped), and return the mean over the rows.',
    starter: `import math

def cce(T, Y, eps=1e-15):
    # for each row: minus the sum of t_k * ln(clipped y_k); then the mean over rows
    return 0

T = [[0, 0, 1], [1, 0, 0]]
Y = [[0.231, 0.140, 0.629], [0.7, 0.2, 0.1]]
print("CCE =", round(cce(T, Y), 4))`,
    sol: `import math

def cce(T, Y, eps=1e-15):
    total = 0
    for trow, yrow in zip(T, Y):
        for tk, yk in zip(trow, yrow):
            yk = min(max(yk, eps), 1 - eps)
            total = total - tk * math.log(yk)
    return total / len(T)

T = [[0, 0, 1], [1, 0, 0]]
Y = [[0.231, 0.140, 0.629], [0.7, 0.2, 0.1]]
print("CCE =", round(cce(T, Y), 4))`, input: '',
    tests: [['two rows: CCE = 0.4101', 'abs(cce([[0, 0, 1], [1, 0, 0]], [[0.231, 0.140, 0.629], [0.7, 0.2, 0.1]]) - 0.4101) < 1e-3'], ['two classes at 0.5 each: ln 2 = 0.6931', 'abs(cce([[0, 1]], [[0.5, 0.5]]) - 0.6931) < 1e-3'], ['true class probability 0 is clipped: 34.54', 'abs(cce([[1, 0, 0]], [[0.0, 0.5, 0.5]]) - 34.5388) < 0.01'], ['prints CCE = 0.4101', /CCE = 0\.4101/]],
    hint: 'for trow, yrow in zip(T, Y): for tk, yk in zip(trow, yrow): yk = min(max(yk, eps), 1 - eps); total = total - tk * math.log(yk) · return total / len(T)',
    tg: { task: 'Rows lists-ku <code>cce(T, Y, eps=1e-15)</code> ezhudhunga: T-la one-hot targets, Y-la softmax probabilities. Ovvoru row-kkum −Σ t<sub>k</sub> ln y<sub>k</sub> (y clip panni) add panni, rows mela mean return pannunga.', plan: 'Rendu loops: rows, appuram row-kulla classes → clip → total − tk·ln yk → rows ennikkai-aal divide.', hint: 'for trow, yrow in zip(T, Y): for tk, yk in zip(trow, yrow): yk = min(max(yk, eps), 1 - eps); total = total - tk * math.log(yk) · return total / len(T)' } },

  { label: 'Challenge', title: 'Gradient race: CE vs MSE for a sigmoid unit', task: 'Write <code>grads(z, t)</code> that returns a tuple <code>(ce_grad, mse_grad)</code> for one sigmoid output neuron: y = σ(z), ce_grad = y − t, mse_grad = (y − t)·y·(1 − y). Then print the ratio at z = −4, t = 1.',
    starter: `import math

def grads(z, t):
    # y = sigmoid(z); return (y - t, (y - t) * y * (1 - y))
    return (0, 0)

ce, ms = grads(-4, 1)
print("CE grad", round(ce, 4), " MSE grad", round(ms, 4))`,
    sol: `import math

def grads(z, t):
    y = 1 / (1 + math.exp(-z))
    return (y - t, (y - t) * y * (1 - y))

ce, ms = grads(-4, 1)
print("CE grad", round(ce, 4), " MSE grad", round(ms, 4))
print("ratio", round(ce / ms, 1))`, input: '',
    tests: [['z = 0, t = 1 gives (−0.5, −0.125)', 'isinstance(grads(0, 1), tuple) and abs(grads(0, 1)[0] + 0.5) < 1e-9 and abs(grads(0, 1)[1] + 0.125) < 1e-9'], ['z = −4, t = 1: CE grad −0.982', 'abs(grads(-4, 1)[0] + 0.982) < 1e-3'], ['z = 2, t = 0: CE grad 0.8808', 'abs(grads(2, 0)[0] - 0.8808) < 1e-3'], ['prints the ratio 56.6', /ratio 56\.6/]],
    hint: 'y = 1 / (1 + math.exp(-z)) · return (y - t, (y - t) * y * (1 - y)) · print("ratio", round(ce / ms, 1))',
    tg: { task: 'Oru sigmoid output neuron-ku <code>(ce_grad, mse_grad)</code> tuple return panra <code>grads(z, t)</code> ezhudhunga: y = σ(z), ce_grad = y − t, mse_grad = (y − t)·y·(1 − y). Appuram z = −4, t = 1-la ratio print pannunga.', plan: 'Sigmoid kandupidi → rendu gradients tuple-aa return → ce / ms ratio round panni print.', hint: 'y = 1 / (1 + math.exp(-z)) · return (y - t, (y - t) * y * (1 - y)) · print("ratio", round(ce / ms, 1))' } },

  { label: 'Real-world', title: 'MCE from a confusion matrix', story: 'The weather office tested its 3-class model (Sunny, Cloudy, Rainy) on 50 days and sent you the confusion matrix (rows = true, columns = predicted).',
    table: CM_TABLE(CM3),
    task: 'Write <code>mce_from_cm(cm)</code> (wrong ÷ <b>all</b> examples) and <code>class_errors(cm)</code> (a list: for each row, 1 − diagonal ÷ row total). It must work for any square matrix.',
    starter: `def mce_from_cm(cm):
    # N = sum of all cells, correct = sum of the diagonal
    return 0

def class_errors(cm):
    # one number per row: 1 - cm[i][i] / sum(cm[i])
    return []

cm = [[18, 2, 0], [3, 12, 3], [0, 2, 10]]
print(f"MCE = {mce_from_cm(cm):.4f}")
print("class errors:", [round(e, 4) for e in class_errors(cm)])`,
    sol: `def mce_from_cm(cm):
    n = sum(sum(row) for row in cm)
    correct = sum(cm[i][i] for i in range(len(cm)))
    return (n - correct) / n

def class_errors(cm):
    return [1 - cm[i][i] / sum(cm[i]) for i in range(len(cm))]

cm = [[18, 2, 0], [3, 12, 3], [0, 2, 10]]
print(f"MCE = {mce_from_cm(cm):.4f}")
print("class errors:", [round(e, 4) for e in class_errors(cm)])`, input: '',
    tests: [['50 days: MCE = 0.2', 'abs(mce_from_cm([[18, 2, 0], [3, 12, 3], [0, 2, 10]]) - 0.2) < 1e-9'], ['2×2 spam filter: (5 + 10) / 100 = 0.15', 'abs(mce_from_cm([[45, 5], [10, 40]]) - 0.15) < 1e-9'], ['class errors 0.1, 0.3333, 0.1667', "len(class_errors([[18, 2, 0], [3, 12, 3], [0, 2, 10]])) == 3 and all(abs(a - b) < 1e-3 for a, b in zip(class_errors([[18, 2, 0], [3, 12, 3], [0, 2, 10]]), [0.1, 0.3333, 0.1667]))"], ['prints MCE = 0.2000', /MCE = 0\.2000/]],
    hint: 'n = sum(sum(row) for row in cm) · correct = sum(cm[i][i] for i in range(len(cm))) · return (n - correct) / n',
    tg: { story: 'Weather office thannoda 3-class model-a (Sunny, Cloudy, Rainy) 50 naal test panni confusion matrix anuppirukkaanga (rows = true, columns = predicted).', task: '<code>mce_from_cm(cm)</code> (thappu ÷ <b>ella</b> examples), <code>class_errors(cm)</code> (list: ovvoru row-kkum 1 − diagonal ÷ row total) ezhudhunga. Endha square matrix-kkum work aaganum.', plan: 'Ella cells mottham = N → diagonal mottham = correct → (N − correct)/N. Class errors: ovvoru row-kkum 1 − cm[i][i]/sum(cm[i]).', hint: 'n = sum(sum(row) for row in cm) · correct = sum(cm[i][i] for i in range(len(cm))) · return (n - correct) / n' } },

  { label: 'Project', title: 'Forecast report card: every metric from typed data', story: 'The station manager wants one program that reads any presenter\'s forecasts and prints a report card with all the judges\' scores and the single most costly forecast.',
    task: 'Read N, then N lines "t y" (t is 0 or 1, y the forecast probability). Print <code>MSE = …</code>, <code>RMSE = …</code>, <code>MAE = …</code>, <code>BCE = …</code>, <code>MCE = …</code> (4 decimals, threshold 0.5, clip ε = 1e-15), then <code>Worst example: i</code> (1-based, the largest cross-entropy term) and a last line saying which metric to train with and which to report.',
    starter: `import math

n = int(input())
t, y = [], []
for _ in range(n):
    a, b = input().split()
    t.append(int(a))
    y.append(float(b))

# compute every metric here, then print the report card
print("Report card: not finished")`,
    sol: `import math

n = int(input())
t, y = [], []
for _ in range(n):
    a, b = input().split()
    t.append(int(a))
    y.append(float(b))

eps = 1e-15
sq, ab, ce, wrong = [], [], [], 0
for ti, yi in zip(t, y):
    sq.append((ti - yi) ** 2)
    ab.append(abs(ti - yi))
    yc = min(max(yi, eps), 1 - eps)
    ce.append(-(ti * math.log(yc) + (1 - ti) * math.log(1 - yc)))
    call = 1 if yi >= 0.5 else 0
    wrong = wrong + (call != ti)

mse = sum(sq) / n
print(f"MSE = {mse:.4f}")
print(f"RMSE = {math.sqrt(mse):.4f}")
print(f"MAE = {sum(ab) / n:.4f}")
print(f"BCE = {sum(ce) / n:.4f}")
print(f"MCE = {wrong / n:.4f}")
worst = ce.index(max(ce))
print(f"Worst example: {worst + 1} (t = {t[worst]}, y = {y[worst]}, CE = {ce[worst]:.4f})")
print("Train with BCE (clean gradient y - t), report MCE (accuracy", f"{1 - wrong / n:.4f})")`, input: KAV_INPUT,
    tests: [['MSE = 0.2450', /MSE = 0\.2450/], ['BCE = 0.6743', /BCE = 0\.6743/], ['MCE = 0.3333', /MCE = 0\.3333/], ['RMSE and MAE', /RMSE = 0\.4950[\s\S]*MAE = 0\.4167/], ['worst example is day 3', /Worst example: 3/],
      ['other data: BCE = 0.7334', /BCE = 0\.7334/, ALT_INPUT], ['other data: MSE 0.2356, MCE 0.2500', /MSE = 0\.2356[\s\S]*MCE = 0\.2500/, ALT_INPUT], ['other data: worst example is 1', /Worst example: 1/, ALT_INPUT]],
    hint: 'Keep four lists (squares, abs, CE terms) and a wrong counter in one loop; ce.index(max(ce)) gives the worst; print with f"{value:.4f}".',
    tg: { story: 'Station manager-ku endha presenter forecasts-ayum padichu, ella judges scores-um, romba cost aana ore forecast-um kaattura report card print panra oru program venum.', task: 'N, appuram N lines "t y" padinga (t 0 illa 1, y forecast probability). <code>MSE = …</code>, <code>RMSE = …</code>, <code>MAE = …</code>, <code>BCE = …</code>, <code>MCE = …</code> (4 decimals, threshold 0.5, clip ε = 1e-15) print panni, appuram <code>Worst example: i</code> (1-based, periya cross-entropy term), kadaisi line-la edha vechu train, edha report nu sollunga.', plan: 'Input padi → oru loop-la squares, abs, CE terms lists + wrong counter → averages print → ce.index(max(ce)) + 1 worst → train/report line.', hint: 'Oru loop-la naalu lists (squares, abs, CE terms) + wrong counter; ce.index(max(ce)) worst-a kudukkum; f"{value:.4f}"-oda print.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'A model 5 °C off every day looks perfect',
    story: 'Kavitha\'s channel wants to replace its temperature model with a new, cheaper one. The station manager compares both on the same 4 days (actual 30, 32, 35, 28 °C). The new model misses by 5 °C every day: too low, too high, too low, too high. So the program should print <code>MSE = 2.25</code> for the old model and <code>MSE = 25.0</code> for the new one. Run the code: the new model gets MSE = 0.0 and looks perfect.',
    task: 'Make <code>mse(t, y)</code> correct: it returns the mean squared error of the predictions y against the targets t. Change only the line that is wrong.',
    starter: `def mse(t, y):
    total = 0
    for ti, yi in zip(t, y):
        total = total + (ti - yi)
    return total / len(t)

t = [30, 32, 35, 28]
old = [29, 34, 33, 28]
new = [25, 37, 30, 33]
print("old model: MSE =", mse(t, old))
print("new model: MSE =", mse(t, new))`, input: '',
    tests: [['old model: MSE = 2.25', '(lambda r: isinstance(r, (int, float)) and abs(r - 2.25) < 1e-9)(mse([30, 32, 35, 28], [29, 34, 33, 28]))'],
      ['new model (5 °C off every day): MSE = 25.0', '(lambda r: isinstance(r, (int, float)) and abs(r - 25.0) < 1e-9)(mse([30, 32, 35, 28], [25, 37, 30, 33]))'],
      ['other numbers: misses of +3 and −3 do not cancel → 9.0', '(lambda r: isinstance(r, (int, float)) and abs(r - 9.0) < 1e-9)(mse([10, 10], [7, 13]))'],
      ['other numbers: MSE is never negative → mse([0, 0, 0], [1, 2, 3]) = 4.6667', '(lambda r: isinstance(r, (int, float)) and abs(r - 14 / 3) < 1e-9)(mse([0, 0, 0], [1, 2, 3]))']],
    hint: 'Write the new model\'s misses t − y: +5, −5, +5, −5. What is their sum? A loss must never let one miss cancel another: total = total + (ti - yi) ** 2.',
    sol: `def mse(t, y):
    total = 0
    for ti, yi in zip(t, y):
        total = total + (ti - yi) ** 2     # square every miss
    return total / len(t)

t = [30, 32, 35, 28]
old = [29, 34, 33, 28]
new = [25, 37, 30, 33]
print("old model: MSE =", mse(t, old))
print("new model: MSE =", mse(t, new))`,
    why: 'The loop added the signed misses t − y. For the new model they are +5, −5, +5, −5, so they cancelled to 0, and a model that is 5 °C off every day looked perfect. Squaring makes every miss positive (25 each), so misses can never cancel, and big misses count much more than small ones. The same trap hides in "mean error = 0": it only shows that the model is not too high or too low on average, not that it is accurate. <b>Rule:</b> a loss must be ≥ 0 and 0 only for a perfect model, so always average the <b>squared</b> (MSE) or <b>absolute</b> (MAE) misses, never the raw ones.',
    tg: { story: 'Kavitha channel thannoda temperature model-a pudhu, cheap-aana model-aal maatha paakkudhu. Station manager rendaiyum adhe 4 naal-la compare pannuraar (actual 30, 32, 35, 28 °C). Pudhu model daily 5 °C miss pannudhu: kammi, adhigam, kammi, adhigam. So program old model-ku <code>MSE = 2.25</code>, new model-ku <code>MSE = 25.0</code> print pannanum. Code-a run pannunga: new model MSE = 0.0 vaangi perfect-aa theriyudhu.',
      task: '<code>mse(t, y)</code>-a sariyaakkunga: targets t-ku ethiraa predictions y-oda mean squared error return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → new model-oda naalu misses (t − y) kaila ezhudhunga → avanga sum enna nu paarunga → loop-la total-ku enna add aagudhu nu check pannunga.',
      hint: 'Pudhu model misses t − y: +5, −5, +5, −5. Sum enna? Oru miss innoru miss-a cancel panna loss vidave koodaadhu: total = total + (ti - yi) ** 2.',
      why: 'Loop sign irukura misses t − y-a add pannuchu. Pudhu model-ku adhu +5, −5, +5, −5, so 0-va cancel aagi, daily 5 °C off-aana model perfect-aa therinjudhu. Square panna ovvoru miss-um positive aagum (ovvonnum 25), cancel aagave aagaadhu, periya misses chinna misses-a vida romba adhigam count aagum. "Mean error = 0"-layum idhe trap: model average-la romba mela illa keezha illa nu mattum sollum, accurate nu illa. <b>Rule:</b> loss eppovum ≥ 0, perfect model-ku mattum 0; so <b>squared</b> (MSE) illa <b>absolute</b> (MAE) misses-a average pannunga, raw misses-a illa.' } },
];

const ALERTS = [
  { err: /math domain error/, en: '<code>math.log(0)</code> (or of a negative number) is not defined. Clip first: <code>yi = min(max(yi, eps), 1 - eps)</code>, so y is never exactly 0 or 1.', tg: '<code>math.log(0)</code> (illa negative number) define aagala. Modhalla clip pannunga: <code>yi = min(max(yi, eps), 1 - eps)</code>, appuram y sariyaa 0 illa 1 aagaadhu.' },
  { code: /(np|math)\.log\(\s*y\w*\s*\)/, no: /clip|max\(|min\(/, en: 'You take <code>log(y)</code> without clipping. A prediction of 0 gives −∞ (numpy) or a crash (math). Clip y into [eps, 1 − eps] before the log.', tg: 'Clip pannaama <code>log(y)</code> edukkureenga. 0 prediction −∞ (numpy) illa crash (math) kudukkum. Log-ku munnaadi y-a [eps, 1 − eps]-kulla clip pannunga.' },
  { code: /log10|log2/, en: 'Cross-entropy in ML uses the <b>natural log</b> (<code>math.log</code> / <code>np.log</code>), as sklearn\'s log_loss does. log2 gives bits, log10 gives a different number.', tg: 'ML-la cross-entropy <b>natural log</b> (<code>math.log</code> / <code>np.log</code>) use pannum, sklearn log_loss maadhiri. log2 bits kudukkum, log10 vera number.' },
  { code: /(mean|sum)\(\s*t\s*-\s*y\s*\)/, en: 'You average the <b>signed</b> errors: +2 and −2 cancel. Square them first: <code>(t - y) ** 2</code> (or take <code>abs</code> for MAE).', tg: '<b>Sign irukura</b> errors-a average pannureenga: +2, −2 cancel aagum. Modhalla square: <code>(t - y) ** 2</code> (MAE-ku <code>abs</code>).' },
  { code: /\/\s*len\(\s*cm\s*\)/, en: '<code>len(cm)</code> is the number of <b>classes</b> (rows), not of examples. MCE divides by N = the sum of all cells.', tg: '<code>len(cm)</code> = <b>classes</b> (rows) ennikkai, examples illa. MCE N = ella cells mottham-aal divide pannum.' },
  { code: /return\s+(np\.)?(mean|sum)\([^-\n]*log/, en: 'The cross-entropy needs a <b>minus sign</b>: ln y is negative for y &lt; 1, so −ln y is the positive penalty.', tg: 'Cross-entropy-ku <b>minus sign</b> venum: y &lt; 1-ku ln y negative, so −ln y dhaan positive penalty.' },
  { code: /yi?\s*>\s*(0\.5|threshold)/, no: />=/, en: 'This lesson (and the tests) call class 1 when <b>y ≥ threshold</b>. With <code>&gt;</code> a forecast of exactly 0.5 becomes class 0.', tg: 'Indha lesson (tests-um) <b>y ≥ threshold</b>-na class 1 nu sollum. <code>&gt;</code> use panna sariyaa 0.5 forecast class 0 aagidum.' },
  { code: /\*\s*y\s*\*\s*\(\s*1\s*-\s*y\s*\)/, no: /y\s*-\s*t/, en: 'The MSE gradient is <code>(y - t) * y * (1 - y)</code>: the miss first, then the sigmoid slope.', tg: 'MSE gradient <code>(y - t) * y * (1 - y)</code>: modhalla miss, appuram sigmoid slope.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is an error (loss) function? Why does a neural network need one?', co: 'CO5', k: 'K1',
      a: 'An error function maps the targets and the network outputs to a single non-negative number E that is large when the outputs are bad. Training minimises E by gradient descent, w ← w − η ∂E/∂w, so without E there is no gradient to follow.',
      tg: { q: 'Error (loss) function enna? Neural network-ku yen venum?', a: 'Targets, outputs-a oru ≥ 0 number E-aa maatthum; mosamaana outputs-ku E periyadhu. Gradient descent E-a minimise pannum; E illaama gradient illa.' } },
    { q: 'Differentiate error, loss and cost.', co: 'CO5', k: 'K2',
      a: '<b>Error</b>: the signed miss of one example, e = t − y. <b>Loss</b>: a non-negative penalty for one example, e.g. (t − y)² or −ln q. <b>Cost</b> (E or J): the average loss over all N examples, the quantity minimised in training.',
      tg: { q: 'Error, loss, cost vidhyaasam sollunga.', a: 'Error = oru example-oda sign irukura miss; loss = oru example-oda ≥ 0 penalty; cost = ella examples mela average loss (minimise aagradhu).' } },
    { q: 'Define MSE and write its formula.', co: 'CO5', k: 'K1',
      a: `Mean squared error is the average of the squared differences between targets and outputs: ${T(R`\text{MSE} = \frac1N\sum_{i=1}^N (t_i - y_i)^2`)}. It is the standard loss for regression.`,
      tg: { q: 'MSE define panni formula ezhudhunga.', a: 'Targets, outputs vidhyaasam square panni average. Regression-ku standard loss.' } },
    { q: 'Compute the MSE for t = [30, 32, 35, 28] and y = [29, 34, 33, 28].', co: 'CO5', k: 'K3',
      a: 'Errors 1, −2, 2, 0; squares 1, 4, 4, 0; SSE = 9; <b>MSE = 9/4 = 2.25</b> (°C)². RMSE = 1.5 °C.',
      tg: { q: 'Indha data-ku MSE calculate pannunga.', a: 'Errors 1, −2, 2, 0 → squares 1, 4, 4, 0 → 9/4 = 2.25.' } },
    { q: 'Why is ½ used in E = ½ Σ (t − y)² in backpropagation?', co: 'CO5', k: 'K2',
      a: `Differentiating gives ${T(R`\tfrac12 \cdot 2(t_k - y_k)(-1) = y_k - t_k`)}: the ½ cancels the 2 from the square, so the gradient is simply y − t. It does not change where the minimum is.`,
      tg: { q: 'Backprop-la E = ½ Σ (t − y)²-la ½ yen?', a: 'Differentiate pannumbodhu square-la vara 2-a ½ cancel pannum, gradient y − t aagum. Minimum idam maaradhu.' } },
    { q: 'Differentiate RMSE and MAE.', co: 'CO5', k: 'K2',
      a: 'RMSE = √MSE squares the errors before averaging, so large misses (outliers) dominate. MAE = (1/N)Σ|t − y| weights all misses equally and is more robust to outliers. Both are in the units of t. Example: one 10 °C miss raised MSE 12 times but MAE only 3 times.',
      tg: { q: 'RMSE, MAE vidhyaasam.', a: 'RMSE squares-la irundhu varudhu, outliers dominate; MAE ella misses-um equal, outliers-ku robust. Rendum t units-la.' } },
    { q: 'Write the binary cross-entropy loss and explain each term.', co: 'CO5', k: 'K1',
      a: `${T(R`L = -[t\ln y + (1-t)\ln(1-y)]`)}, y = predicted probability of class 1. If t = 1 only −ln y remains (penalty for a low y); if t = 0 only −ln(1 − y) remains (penalty for a high y).`,
      tg: { q: 'Binary cross-entropy ezhudhi ovvoru term-um explain pannunga.', a: 't = 1-na −ln y mattum, t = 0-na −ln(1 − y) mattum: true class-ku kudutha probability kammi-na penalty adhigam.' } },
    { q: 'Compute the binary cross-entropy for t = 1, y = 0.9 and for t = 1, y = 0.1.', co: 'CO5', k: 'K3',
      a: '−ln 0.9 = <b>0.105</b> (confident and right); −ln 0.1 = <b>2.303</b> (confident and wrong), 22 times larger. (MSE would be 0.01 and 0.81.)',
      tg: { q: 't = 1-ku y = 0.9, y = 0.1-la BCE.', a: '0.105, 2.303: confident thappu-ku 22 madangu penalty.' } },
    { q: 'Write the categorical cross-entropy for K classes with a one-hot target.', co: 'CO5', k: 'K1',
      a: `${T(R`L = -\sum_{k=1}^{K} t_k \ln y_k = -\ln y_c`)} where c is the true class and y = softmax(z). Only the true-class term survives because the other t<sub>k</sub> are 0.`,
      tg: { q: 'One-hot target-oda K classes-ku categorical CE.', a: 'L = −Σ t_k ln y_k = −ln (true class probability); meedhi t_k 0.' } },
    { q: 'Softmax output [0.2, 0.7, 0.1]; the true class is the second. Find the categorical CE.', co: 'CO5', k: 'K3',
      a: 'One-hot t = [0, 1, 0] keeps only −ln 0.7 = <b>0.357</b>.',
      tg: { q: 'Softmax [0.2, 0.7, 0.1], true class rendaavadhu. CCE?', a: '−ln 0.7 = 0.357.' } },
    { q: 'How is cross-entropy related to entropy and KL divergence?', co: 'CO5', k: 'K2',
      a: `${T(R`H(t, y) = H(t) + D_{KL}(t\|y)`)}. Cross-entropy = entropy of the true distribution + the extra cost of using y instead of t. For a one-hot target H(t) = 0, so minimising CE minimises the KL divergence.`,
      tg: { q: 'Cross-entropy, entropy, KL divergence uravu.', a: 'CE = H(t) + KL; one-hot-ku H(t) = 0, so CE minimise = KL minimise.' } },
    { q: 'What is the log(0) problem? How is it solved?', co: 'CO5', k: 'K2',
      a: 'If y = 0 for t = 1 (or y = 1 for t = 0) the loss is −ln 0 = ∞ and gradients become nan. Solution: clip y to [ε, 1 − ε] (e.g. ε = 10⁻¹⁵ or 10⁻⁷) before taking the log, or compute the loss from logits.',
      tg: { q: 'log(0) problem enna, epdi theerppadhu?', a: '−ln 0 = ∞ → nan. y-a [ε, 1 − ε]-kulla clip, illa logits-la irundhu loss.' } },
    { q: 'Derive ∂E/∂z for a sigmoid output with cross-entropy loss.', co: 'CO5', k: 'K3',
      a: `${T(R`\partial E/\partial y = -t/y + (1-t)/(1-y) = (y-t)/(y(1-y))`)} and ${T(R`dy/dz = y(1-y)`)}, so ${T(R`\partial E/\partial z = y - t`)}.`,
      tg: { q: 'Sigmoid + CE-ku ∂E/∂z derive.', a: '∂E/∂y = (y − t)/(y(1 − y)), dy/dz = y(1 − y) → cancel → y − t.' } },
    { q: 'Why does MSE with a sigmoid output learn slowly when the neuron is saturated?', co: 'CO5', k: 'K2',
      a: 'δ = (y − t)·y(1 − y). When y is near 0 or 1, y(1 − y) ≈ 0, so δ vanishes even if the answer is completely wrong. Example t = 1, z = −4: δ_MSE = −0.017 against δ_CE = −0.982.',
      tg: { q: 'Saturate aana sigmoid-la MSE yen slow?', a: 'δ-la y(1 − y) factor irukku, ends-la ≈ 0, so thappu-aa irundhaalum δ vanish.' } },
    { q: 'Define the mean classification error (MCE).', co: 'CO5', k: 'K1',
      a: `${T(R`\text{MCE} = \frac1N\sum_i [\hat c_i \ne c_i]`)}: the fraction of examples assigned to the wrong class (average 0–1 loss) = 1 − accuracy. (Some books use "MCE" for mean cross-entropy; here it is the classification error.)`,
      tg: { q: 'MCE define pannunga.', a: 'Thappaana class-la pona examples fraction = 1 − accuracy (0–1 loss average).' } },
    { q: 'A classifier misclassifies 12 of 80 test samples. Find the MCE and the accuracy.', co: 'CO5', k: 'K3',
      a: 'MCE = 12/80 = <b>0.15</b>; accuracy = 1 − 0.15 = <b>0.85</b>.',
      tg: { q: '80-la 12 thappu. MCE, accuracy?', a: '0.15, 0.85.' } },
    { q: 'Why cannot MCE be used as the training loss in backpropagation?', co: 'CO5', k: 'K2',
      a: 'The 0–1 loss is a step function of the output: its derivative is 0 almost everywhere (no signal) and not defined at the threshold, so gradient descent cannot move the weights. CE (or MSE) is smooth and is minimised instead; MCE is reported.',
      tg: { q: 'MCE-a backprop training loss-aa yen use panna mudiyaadhu?', a: 'Step function: derivative 0 illa not defined, gradient signal illa. CE-la train, MCE report.' } },
    { q: 'Find the MCE from the confusion matrix [[18, 2, 0], [3, 12, 3], [0, 2, 10]].', co: 'CO5', k: 'K3',
      a: 'N = 50, diagonal = 18 + 12 + 10 = 40, wrong = 10; <b>MCE = 10/50 = 0.20</b>, accuracy 0.80.',
      tg: { q: 'Indha confusion matrix-la MCE.', a: 'N 50, diagonal 40 → 10/50 = 0.20.' } },
    { q: 'Which loss would you use for (a) predicting house prices and (b) classifying digits 0–9? Justify.', co: 'CO5', k: 'K3',
      a: '(a) Linear output + MSE (report RMSE): the target is a real number. (b) Softmax output + categorical cross-entropy (report MCE/accuracy): probabilistic outputs and the clean gradient y − t.',
      tg: { q: '(a) house price, (b) digits 0–9-ku endha loss?', a: '(a) linear + MSE; (b) softmax + CCE, MCE report.' } },
    { q: 'Give the derivative of ½(t − y)² with respect to y and interpret its sign.', co: 'CO5', k: 'K2',
      a: '∂E/∂y = y − t. Positive when the output is too high (gradient descent lowers y), negative when too low (raises y); the size is proportional to the miss.',
      tg: { q: '½(t − y)²-oda y derivative, sign artham.', a: 'y − t: positive-na y-a korai, negative-na yetthu.' } },
  ],
  partB: [
    { q: 'Define SSE, MSE, RMSE and MAE. For t = [10, 12, 15, 20] and y = [11, 10, 15, 26], compute all four, and explain how the last example affects each.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">4 marks</span> SSE = Σ(t − y)²; MSE = SSE/N; RMSE = √MSE (units of t); MAE = (1/N)Σ|t − y|.</li>
        <li><b>Errors</b> <span class="mk">2 marks</span> e = −1, 2, 0, −6; e² = 1, 4, 0, 36; |e| = 1, 2, 0, 6.</li>
        <li><b>Values</b> <span class="mk">4 marks</span> SSE = 41; MSE = 41/4 = 10.25; RMSE = √10.25 = 3.20; MAE = 9/4 = 2.25.</li>
        <li><b>Effect of the outlier</b> <span class="mk">3 marks</span> Without example 4: SSE 5, MSE 1.667, RMSE 1.291, MAE 1.0. The −6 miss multiplies MSE by about 6 (36 of 41 in SSE) but MAE only by 2.25: squared metrics are dominated by large misses; use MAE (or Huber) when outliers are not important.</li></ol>`,
      tg: { q: 'SSE, MSE, RMSE, MAE define panni indha data-ku calculate panni, kadaisi example epdi baadhikkudhu nu sollunga.', a: 'Plan: definitions (4) → errors table (2) → 41, 10.25, 3.20, 2.25 (4) → outlier illaama 5, 1.667, 1.291, 1.0; MSE 6×, MAE 2.25× (3).' } },
    { q: 'Derive the binary cross-entropy loss from the Bernoulli likelihood. Compute it for t = [1, 1, 1, 0, 0, 0], y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7] and identify the most costly example.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Likelihood</b> <span class="mk">3 marks</span> ${T(R`P(t \mid y) = y^{t}(1-y)^{1-t}`)}; for N independent examples ${T(R`P = \prod_i y_i^{t_i}(1-y_i)^{1-t_i}`)}.</li>
        <li><b>Negative log</b> <span class="mk">3 marks</span> ${T(R`-\ln P = -\sum_i [t_i\ln y_i + (1-t_i)\ln(1-y_i)]`)}; dividing by N gives the BCE. Maximising likelihood = minimising BCE.</li>
        <li><b>Terms</b> <span class="mk">4 marks</span> −ln 0.9 = 0.1054, −ln 0.6 = 0.5108, −ln 0.2 = 1.6094, −ln 0.9 = 0.1054, −ln 0.6 = 0.5108, −ln 0.3 = 1.2040; sum 4.0458.</li>
        <li><b>Result</b> <span class="mk">3 marks</span> BCE = 4.0458/6 = 0.6743. Example 3 (t = 1, y = 0.2) costs most (1.609, 40% of the total): a confident wrong forecast.</li></ol>`,
      tg: { q: 'Bernoulli likelihood-la irundhu BCE derive panni, data-ku calculate panni, adhiga cost example-a sollunga.', a: 'Plan: P = y^t(1 − y)^(1 − t) (3) → −ln, ÷ N (3) → 6 terms, sum 4.0458 (4) → 0.6743, example 3 (3).' } },
    { q: 'For a sigmoid output neuron derive ∂E/∂z for (a) E = ½(t − y)² and (b) binary cross-entropy. Evaluate both for t = 1 at z = 0, −2 and −4, and explain the vanishing gradient problem.', marks: 15, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Sigmoid derivative</b> <span class="mk">2 marks</span> ${T(R`y = 1/(1+e^{-z}) \Rightarrow dy/dz = y(1-y)`)}.</li>
        <li><b>(a) MSE</b> <span class="mk">3 marks</span> ∂E/∂y = y − t, so ${T(R`\partial E/\partial z = (y-t)\,y(1-y)`)}.</li>
        <li><b>(b) CE</b> <span class="mk">4 marks</span> ${T(R`\partial E/\partial y = -t/y + (1-t)/(1-y) = (y-t)/(y(1-y))`)}; multiply by y(1 − y): ${T(R`\partial E/\partial z = y - t`)}.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> z = 0: y = 0.5, CE −0.5, MSE −0.125. z = −2: y = 0.1192, CE −0.8808, MSE −0.0925. z = −4: y = 0.0180, CE −0.9820, MSE −0.0173 (57× smaller).</li>
        <li><b>Explanation</b> <span class="mk">2 marks</span> With MSE the factor y(1 − y) ≤ 0.25 goes to 0 when the neuron saturates, so a confidently wrong neuron hardly learns. CE cancels it, giving an error signal proportional to the miss.</li></ol>`,
      tg: { q: 'Sigmoid neuron-ku MSE, CE ∂E/∂z derive panni, z = 0, −2, −4-la evaluate panni vanishing gradient explain pannunga.', a: 'Plan: dy/dz = y(1 − y) (2) → MSE (y − t)y(1 − y) (3) → CE y − t (4) → table (4) → vanish explanation (2).' } },
    { q: 'Explain the softmax function and the categorical cross-entropy. For logits z = [1, 0.5, 2] with true class 3, compute the softmax outputs, the loss and the gradient ∂E/∂z. Prove ∂E/∂z<sub>k</sub> = y<sub>k</sub> − t<sub>k</sub>.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> ${T(R`y_k = e^{z_k}/\sum_j e^{z_j}`)} (positive, sum 1); ${T(R`L = -\sum_k t_k\ln y_k`)} with one-hot t.</li>
        <li><b>Softmax</b> <span class="mk">3 marks</span> e^z = 2.718, 1.649, 7.389; sum 11.756; y = 0.231, 0.140, 0.629.</li>
        <li><b>Loss and gradient</b> <span class="mk">3 marks</span> L = −ln 0.629 = 0.464; ∂E/∂z = y − t = [0.231, 0.140, −0.371].</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> ${T(R`\partial y_j/\partial z_k = y_j(\delta_{jk} - y_k)`)}; ${T(R`\partial L/\partial z_k = -\sum_j \frac{t_j}{y_j} y_j(\delta_{jk}-y_k) = -t_k + y_k\sum_j t_j = y_k - t_k`)} since Σ t<sub>j</sub> = 1.</li></ol>`,
      tg: { q: 'Softmax, CCE explain panni, z = [1, 0.5, 2], class 3-ku outputs, loss, gradient kandupidichu y_k − t_k prove pannunga.', a: 'Plan: definitions (3) → 0.231, 0.140, 0.629 (3) → 0.464, [0.231, 0.140, −0.371] (3) → proof Σ t = 1 (4).' } },
    { q: 'Define the mean classification error. A 3-class weather model gives the confusion matrix [[18, 2, 0], [3, 12, 3], [0, 2, 10]] (rows true Sunny, Cloudy, Rainy). Compute MCE, accuracy and the per-class error. Why is MCE reported but not used for training? Mention the other meaning of the abbreviation MCE.', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> MCE = (1/N)Σ[ĉ ≠ c] = average 0–1 loss = 1 − accuracy.</li>
        <li><b>Computation</b> <span class="mk">4 marks</span> N = 50, diagonal 40, wrong 10; MCE = 0.20, accuracy 0.80.</li>
        <li><b>Per class</b> <span class="mk">3 marks</span> Sunny 2/20 = 0.10, Cloudy 6/18 = 0.333, Rainy 2/12 = 0.167: Cloudy is the weakest.</li>
        <li><b>Training vs reporting</b> <span class="mk">3 marks</span> The 0–1 loss is piecewise constant: gradient 0 almost everywhere and not defined at the threshold, so backprop gets no signal. It is easy to understand, so it is reported on test data, while CE is minimised.</li>
        <li><b>Note</b> <span class="mk">1 mark</span> Some texts use MCE for "mean cross-entropy", i.e. the average CE over examples.</li></ol>`,
      tg: { q: 'MCE define panni confusion matrix-la MCE, accuracy, class errors kandupidichu, yen report mattum nu, MCE-oda innoru artham-um sollunga.', a: 'Plan: definition (2) → 0.20, 0.80 (4) → 0.10, 0.333, 0.167 (3) → step function, gradient illa (3) → mean cross-entropy note (1).' } },
    { q: 'Three presenters forecast rain on 6 days (t = 1, 1, 1, 0, 0, 0). Kavitha: 0.9, 0.6, 0.2, 0.1, 0.4, 0.7; Babu: 0.99, 0.99, 0.01, 0.01, 0.01, 0.99; Ravi: 0.5 every day. Compute MSE, binary CE and MCE (threshold 0.5) for each and discuss what each metric rewards.', marks: 15, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Kavitha</b> <span class="mk">4 marks</span> squares 0.01, 0.16, 0.64, 0.01, 0.16, 0.49 → MSE 0.245; CE terms sum 4.0458 → 0.674; wrong days 3, 6 → MCE 0.333.</li>
        <li><b>Babu</b> <span class="mk">4 marks</span> MSE (4 × 0.0001 + 2 × 0.9801)/6 = 0.327; CE (4 × 0.01005 + 2 × 4.605)/6 = 1.542; MCE 2/6 = 0.333.</li>
        <li><b>Ravi</b> <span class="mk">3 marks</span> MSE 0.25; CE ln 2 = 0.693; calls all "rain" (0.5 ≥ 0.5) → 3 wrong → MCE 0.5.</li>
        <li><b>Discussion</b> <span class="mk">4 marks</span> MCE only counts calls: it cannot separate Kavitha from Babu. CE punishes Babu's confident mistakes heavily and rewards honest probabilities (it is a proper scoring rule). MSE (Brier score) also prefers Kavitha but with a bounded penalty. Train with CE, report MCE.</li></ol>`,
      tg: { q: 'Moonu presenters-ku MSE, BCE, MCE calculate panni ovvoru metric edha reward pannudhu nu discuss pannunga.', a: 'Plan: Kavitha 0.245, 0.674, 0.333 (4) → Babu 0.327, 1.542, 0.333 (4) → Ravi 0.25, 0.693, 0.5 (3) → discussion (4).' } },
    { q: 'Explain the numerical problem of log(0) in cross-entropy and the clipping remedy. For t = [1, 0, 1], y = [0, 1, 0.5] compute the BCE with ε = 10⁻¹⁵ and with ε = 10⁻⁷. What happens if ε is too small or too large?', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Problem</b> <span class="mk">3 marks</span> y = 0 with t = 1 (or y = 1 with t = 0) gives −ln 0 = ∞; the cost becomes inf and gradients nan.</li>
        <li><b>Remedy</b> <span class="mk">2 marks</span> ${T(R`y \leftarrow \min(\max(y,\varepsilon),1-\varepsilon)`)}; the loss of one example is at most −ln ε.</li>
        <li><b>ε = 10⁻¹⁵</b> <span class="mk">3 marks</span> terms 34.539, 34.539 (approximately; 1 − y = 10⁻¹⁵), 0.693 → BCE ≈ 69.77/3 = 23.26.</li>
        <li><b>ε = 10⁻⁷</b> <span class="mk">3 marks</span> terms 16.118, 16.118, 0.693 → BCE = 32.93/3 = 10.98.</li>
        <li><b>Choice of ε</b> <span class="mk">2 marks</span> Below about 10⁻¹⁶, 1 − ε rounds to 1 in float64 and ln 0 returns; above about 10⁻³, real predictions such as 0.001 are changed and confident mistakes are under-punished.</li></ol>`,
      tg: { q: 'log(0) problem, clipping explain panni, rendu ε-kkum BCE calculate panni, ε romba chinna/periya-na enna nu sollunga.', a: 'Plan: −ln 0 = ∞ (3) → clip formula (2) → 23.26 (3) → 10.98 (3) → float64, hidden mistakes (2).' } },
    { q: 'Compare MSE, cross-entropy and MCE under the headings: what they measure, range, differentiability, behaviour for confident mistakes, gradient with sigmoid/softmax outputs, and use. Recommend a loss for regression, binary and multi-class problems.', marks: 13, co: 'CO5', k: 'K2',
      a: `<ol>
        <li><b>Measure and range</b> <span class="mk">3 marks</span> MSE: size of the miss, [0, ∞) (≤ 1 for probabilities). CE: −ln (probability of the true class), [0, ∞). MCE: fraction of wrong calls, [0, 1].</li>
        <li><b>Differentiability and confident mistakes</b> <span class="mk">3 marks</span> MSE and CE are smooth; MCE is a step function. For t = 1, y = 0.01: MSE 0.98, CE 4.61, 0–1 loss 1.</li>
        <li><b>Gradients</b> <span class="mk">3 marks</span> MSE + sigmoid: (y − t)y(1 − y), vanishes when saturated; CE + sigmoid/softmax: y − t; MCE: 0 or not defined.</li>
        <li><b>Recommendation</b> <span class="mk">4 marks</span> Regression: linear output + MSE (MAE/Huber if outliers), report RMSE. Binary: sigmoid + BCE, report MCE and confusion matrix. Multi-class: softmax + CCE, report MCE and per-class error.</li></ol>`,
      tg: { q: 'MSE, CE, MCE-a headings vaariyaa compare panni, regression, binary, multi-class-ku loss recommend pannunga.', a: 'Plan: measure, range (3) → smooth, confident mistakes (3) → gradients (3) → recommendation (4).' } },
    { q: 'Explain how the choice of error function affects backpropagation in a multi-layer network. Show for one output neuron how δ is computed with (a) linear output + MSE, (b) sigmoid + MSE, (c) sigmoid + CE, and work one weight update for x = [1, 2], w = [0.5, −1], b = 0, t = 1, η = 0.1 using (b) and (c).', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Role</b> <span class="mk">3 marks</span> Backprop starts from δ = ∂E/∂z at the outputs and sends it backwards; every weight update is η × δ × input. A badly scaled δ slows the whole network.</li>
        <li><b>Three cases</b> <span class="mk">3 marks</span> (a) δ = y − t; (b) δ = (y − t)y(1 − y); (c) δ = y − t.</li>
        <li><b>Forward pass</b> <span class="mk">2 marks</span> z = 0.5·1 + (−1)·2 + 0 = −1.5; y = σ(−1.5) = 0.1824.</li>
        <li><b>Updates</b> <span class="mk">5 marks</span> (b) δ = (−0.8176)(0.1824)(0.8176) = −0.1219; Δw = −η δ x = [0.0122, 0.0244] → w = [0.5122, −0.9756]. (c) δ = −0.8176; Δw = [0.0818, 0.1635] → w = [0.5818, −0.8365]. CE moves the weights 6.7 times more.</li></ol>`,
      tg: { q: 'Error function choice backprop-a epdi baadhikkum; moonu cases-ku δ, (b), (c)-ku oru weight update.', a: 'Plan: δ backward pogum (3) → moonu formulas (3) → z = −1.5, y = 0.1824 (2) → (b) −0.1219, (c) −0.8176, new weights (5).' } },
    { q: 'Write Python (numpy) functions mse, bce, cce and mce with clipping. Show how you would cross-check them with sklearn.metrics, and trace them on t = [1, 0, 1], y = [0.8, 0.3, 0.6].', marks: 13, co: 'CO5', k: 'K3',
      a: `<ol>
        <li><b>Functions</b> <span class="mk">5 marks</span> <code>np.mean((t - y) ** 2)</code>; <code>y = np.clip(y, eps, 1 - eps)</code> then <code>-np.mean(t * np.log(y) + (1 - t) * np.log(1 - y))</code>; <code>-np.mean(np.sum(T * np.log(np.clip(Y, eps, 1 - eps)), axis=1))</code>; <code>np.mean((y &gt;= 0.5).astype(int) != t)</code>.</li>
        <li><b>Cross-check</b> <span class="mk">3 marks</span> <code>mean_squared_error(t, y)</code>, <code>log_loss(t, y)</code>, <code>1 - accuracy_score(t, y &gt;= 0.5)</code>, <code>log_loss(labels, Y)</code> for CCE.</li>
        <li><b>Trace</b> <span class="mk">5 marks</span> squares 0.04, 0.09, 0.16 → MSE 0.0967; CE terms 0.2231, 0.3567, 0.5108 → BCE 0.3635; calls 1, 0, 1 all right → MCE 0.</li></ol>`,
      tg: { q: 'Clipping-oda numpy mse, bce, cce, mce ezhudhi, sklearn vechu check panni, indha data-la trace pannunga.', a: 'Plan: naalu functions (5) → sklearn functions (3) → 0.0967, 0.3635, 0 (5).' } },
  ],
};

/* ---------- Animations ---------- */
const sqBox = (e, col) => { const s = Math.abs(e) * 36; return e ? `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="width:${s}px;height:${s}px;background:${col};opacity:.75;border-radius:4px;border:2px solid ${col}"></div><span class="stepinfo">${e}² = ${e * e}</span></div>` : `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="width:8px;height:8px;background:#98a2b3;border-radius:50%"></div><span class="stepinfo">0² = 0</span></div>`; };
const hbar = (label, v, scale, col, max) => `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:92px;font-weight:700;color:${col}">${label}</span><div style="height:20px;width:${Math.min(v, max) * scale}px;background:${col};border-radius:4px"></div><span style="font-family:var(--mono)">${f4(v)}${v > max ? ' →' : ''}</span></div>`;
const ANIMS = {
  /* NEW WORD: MSE. Each day's miss is drawn as a square; the squares are added and averaged */
  sqerr(el){
    const lines = [T('e_i = t_i - y_i'), T('e_i^2'), T(R`\text{SSE} = \sum e_i^2`), T(R`\text{MSE} = \text{SSE}/N`), T(R`\text{RMSE} = \sqrt{\text{MSE}}`), T(R`\text{MAE} = \tfrac1N\sum|e_i|`)];
    const COLS = ['#2e44b8', '#c9403a', '#d97706', '#0f766e'];
    const pic = (k, extra) => `<div style="display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;min-height:110px">${TT.slice(0, k).map((t, i) => `<div style="text-align:center"><div class="lhead">${L2s('Day', 'Naal')} ${i + 1}: ${t} − ${TY[i]}</div>${sqBox(t - TY[i], COLS[i])}</div>`).join('') || `<p class="stepinfo">${L2s('No day yet.', 'Innum endha naalum illa.')}</p>`}</div>${extra || ''}`;
    const frames = [{ pic: pic(0), upto: 1, on: 0, vars: [lv('t', L2s('actual temperatures (°C)', 'actual temperatures (°C)'), TT.join(', '), L2s('measured', 'alandhadhu')), lv('y', L2s('forecasts (°C)', 'forecasts (°C)'), TY.join(', '), L2s('the model', 'model')), lv('N', L2s('number of days', 'naatkal ennikkai'), '4', '')],
      cap: ['Four days of temperature forecasts. For each day we find the miss, draw it as a <b>square</b> (side = |miss|), and add up the areas.', 'Naalu naal temperature forecasts. Ovvoru naalukkum miss kandupidichu, adha oru <b>square</b>-aa (side = |miss|) varanju, areas-a add pannrom.'] }];
    let sse = 0;
    TT.forEach((t, i) => {
      const e = t - TY[i]; sse += e * e;
      frames.push({ pic: pic(i + 1), upto: 3, on: [0, 1, 2], vars: [lv('e', L2s(`error of day ${i + 1}`, `naal ${i + 1} error`), String(e), `${t} − ${TY[i]}`, true), lv('e²', L2s('its square (area)', 'adhoda square (area)'), String(e * e), `(${e})²`, true), lv('SSE', L2s('sum of squares so far', 'ippo varaikkum squares mottham'), String(sse), L2s(`after ${i + 1} day${i ? 's' : ''}`, `${i + 1} naal-ku appuram`))],
        cap: e === 0 ? [`Day ${i + 1}: a perfect forecast, miss 0, square 0. SSE stays ${sse}.`, `Naal ${i + 1}: perfect forecast, miss 0, square 0. SSE ${sse}-laye.`]
          : [`Day ${i + 1}: miss ${t} − ${TY[i]} = <b>${e}</b>. Squaring makes it positive: <b>${e * e}</b>. ${e < 0 ? 'The sign is gone, so it cannot cancel the +1 of day 1.' : ''} SSE = ${sse}.`, `Naal ${i + 1}: miss ${t} − ${TY[i]} = <b>${e}</b>. Square panna positive: <b>${e * e}</b>. ${e < 0 ? 'Sign poayiduchu, so day 1-oda +1-a cancel pannaadhu.' : ''} SSE = ${sse}.`] });
    });
    frames.push({ pic: pic(4, `<div class="fbox">${T(R`\text{MSE} = 9/4 = 2.25,\quad \text{RMSE} = 1.5\ ^\circ\text{C}`)}</div>`), upto: 5, on: [3, 4], vars: [lv('SSE', phL('sum of squared errors'), '9', '1 + 4 + 4 + 0'), lv('MSE', phL('mean of the squared errors'), '2.25', '9 ÷ 4', true), lv('RMSE', phL('square root of MSE, in the units of t'), '1.5 °C', '√2.25', true)],
      cap: ['Divide the total area by N = 4: <b>MSE = 2.25</b> (°C)². Its square root, <b>RMSE = 1.5 °C</b>, is the "typical miss" in the original units.', 'Mottha area-va N = 4-aal divide: <b>MSE = 2.25</b> (°C)². Adhoda square root <b>RMSE = 1.5 °C</b>, original units-la "vazhakkamaana miss".'] });
    frames.push({ pic: pic(4, `<div class="fbox">${T(R`\text{MAE} = (1 + 2 + 2 + 0)/4 = 1.25\ ^\circ\text{C}`)}</div>`), upto: 6, on: 5, vars: [lv('MAE', phL('mean of the absolute errors'), '1.25 °C', '5 ÷ 4', true), lv('RMSE', phL('square root of MSE, in the units of t'), '1.5 °C', L2s('bigger: squares favour big misses', 'periyadhu: squares periya misses-ku adhigam weight'))],
      cap: ['MAE uses the side lengths instead of the areas: 1.25 °C. RMSE ≥ MAE always; the gap grows when a few misses are big.', 'MAE areas-ku badhila side lengths use pannum: 1.25 °C. RMSE ≥ MAE eppovum; konjam misses periyadhaa irundha gap valarum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2600 });
  },

  /* NEW WORD: cross-entropy. t = 1 and the probability y slides down; MSE saturates, CE keeps growing */
  cepenalty(el){
    const lines = [T(R`q = y \quad (t = 1)`), T(R`\text{MSE} = (1 - y)^2`), T(R`\text{CE} = -\ln y`), T(R`\text{ratio} = \text{CE} / \text{MSE}`)];
    const YS = [0.99, 0.9, 0.7, 0.5, 0.3, 0.1, 0.01, 0.001];
    const ZN = { ok: ['confident and right', 'confident, correct'], mid: ['unsure', 'unsure'], bad: ['confident and wrong', 'confident, thappu'] };
    const frames = YS.map((y, k) => {
      const m = sqOne(1, y), c = ceOne(1, y), z = zoneQ(y);
      return { upto: 4, on: k === 0 ? [0, 1, 2] : [1, 2, 3],
        pic: `<div class="zverdict z-${z}" style="margin-bottom:8px">${ZI[z]} y = ${y}: ${L2s(ZN[z][0], ZN[z][1])}</div>${hbar('MSE', m, 60, '#2e44b8', 7)}${hbar('CE', c, 60, '#c9403a', 7)}<div class="mini-plot" style="margin-top:6px"></div>`,
        vars: [lv('y', L2s('probability given to "rain"', '"mazhai"-ku kudutha probability'), String(y), L2s(`step ${k + 1} of ${YS.length}`, `${YS.length}-la step ${k + 1}`), true), lv('MSE', L2s('squared miss', 'squared miss'), f4(m), `(1 − ${y})²`), lv('CE', L2s('surprise of the truth', 'unmai-oda surprise'), f4(c), `−ln ${y}`, true), lv(L2s('ratio', 'ratio'), 'CE ÷ MSE', (c / m).toFixed(1), `${f4(c)} ÷ ${f4(m)}`)],
        cap: k === 0 ? ['It rained (t = 1) and the model gave y = 0.99: almost no penalty from either loss.', 'Mazhai vandhuchu (t = 1), model y = 0.99 kuduthuchu: rendu loss-um kittatthatta penalty illa.']
          : y >= 0.5 ? [`y = ${y}: still on the right side. MSE ${f3(m)}, CE ${f3(c)}.`, `y = ${y}: innum correct pakkam. MSE ${f3(m)}, CE ${f3(c)}.`]
            : y >= 0.1 ? [`y = ${y}: now the call is wrong. MSE ${f3(m)}, CE ${f3(c)}. The gap between them is opening.`, `y = ${y}: ippo call thappu. MSE ${f3(m)}, CE ${f3(c)}. Rendukkum gap thirakkudhu.`]
              : [`y = ${y}: very sure and wrong. MSE is stuck below 1 (${f3(m)}), CE is <b>${f3(c)}</b> and grows by ln 10 = 2.303 for every factor of 10.`, `y = ${y}: romba sure-aa thappu. MSE 1-ku keezha maattikkichu (${f3(m)}), CE <b>${f3(c)}</b>, ovvoru 10 madangu-kkum ln 10 = 2.303 yerum.`],
        after: host => { const h = host.querySelector('.mini-plot'); if (h) MK.plot(h, { x: [0, 1], y: [0, 7], w: 420, h: 200, xlabel: 'y', ylabel: 'loss', fns: [{ f: x => (1 - x) * (1 - x), color: '#2e44b8' }, { f: x => -Math.log(x), color: '#c9403a' }], points: [{ x: y, y: m, color: '#2e44b8' }, { x: y, y: Math.min(c, 6.9), color: '#c9403a' }] }); } };
    });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2400 });
  },

  /* Step 2: the gradient race as z moves into saturation (t = 1) */
  gradflow(el){
    const lines = [T(R`y = \sigma(z) = 1/(1+e^{-z})`), T(R`\sigma'(z) = y(1-y)`), T(R`\delta_{CE} = y - t`), T(R`\delta_{MSE} = (y - t)\,y(1-y)`)];
    const ZS = [4, 2, 0, -1, -2, -4, -6];
    const frames = ZS.map((z, k) => {
      const y = sig(z), s = y * (1 - y), a = y - 1, b = a * s;
      return { upto: 4, on: [0, 1, 2, 3],
        pic: `${hbar('|δ CE|', Math.abs(a), 260, '#c9403a', 1)}${hbar('|δ MSE|', Math.abs(b), 260, '#2e44b8', 1)}<div class="mini-plot" style="margin-top:6px"></div>`,
        vars: [lv('z', L2s('input of the output neuron', 'output neuron input'), String(z), L2s(`step ${k + 1} of ${ZS.length}`, `${ZS.length}-la step ${k + 1}`)), lv('y', L2s('sigmoid output', 'sigmoid output'), f4(y), `σ(${z})`), lv("σ′", L2s('sigmoid slope', 'sigmoid slope'), f4(s), `${f4(y)} × ${f4(1 - y)}`), lv('δ CE', L2s('CE error signal', 'CE error signal'), f4(a), `${f4(y)} − 1`, true), lv('δ MSE', L2s('MSE error signal', 'MSE error signal'), f4(b), `${f4(a)} × ${f4(s)}`, true), lv(L2s('ratio', 'ratio'), 'CE ÷ MSE', (a / b).toFixed(1), `1 ÷ ${f4(s)}`)],
        cap: z > 0 ? [`z = ${z}: y = ${f3(y)} is close to the target 1. Both gradients are small: nothing much to fix.`, `z = ${z}: y = ${f3(y)} target 1 kitta. Rendu gradients-um chinnadhu: sari panna perusaa onnum illa.`]
          : z === 0 ? ['z = 0: y = 0.5, the sigmoid is steepest (slope 0.25). Even here MSE pushes 4 times less than CE.', 'z = 0: y = 0.5, sigmoid romba steep (slope 0.25). Inga kooda MSE CE-a vida 4 madangu kammi-aa thallum.']
            : z >= -2 ? [`z = ${z}: the neuron is wrong. CE pushes ${f3(Math.abs(a))}; MSE pushes ${f3(Math.abs(b))}.`, `z = ${z}: neuron thappu. CE ${f3(Math.abs(a))} thallum; MSE ${f3(Math.abs(b))}.`]
              : [`z = ${z}: <b>saturated and wrong</b>. CE still pushes ${f3(Math.abs(a))}, but y(1 − y) = ${f4(s)} has crushed MSE's push to ${f4(Math.abs(b))}: ${(a / b).toFixed(0)} times smaller.`, `z = ${z}: <b>saturate aagi thappu</b>. CE innum ${f3(Math.abs(a))} thallum, aana y(1 − y) = ${f4(s)} MSE thallu-va ${f4(Math.abs(b))}-ku nasukkiduchu: ${(a / b).toFixed(0)} madangu chinnadhu.`],
        after: host => { const h = host.querySelector('.mini-plot'); if (h) MK.plot(h, { x: [-7, 5], y: [-1.05, 0.1], w: 420, h: 200, xlabel: 'z', ylabel: 'δ', fns: [{ f: x => sig(x) - 1, color: '#c9403a' }, { f: x => (sig(x) - 1) * sig(x) * (1 - sig(x)), color: '#2e44b8' }], points: [{ x: z, y: a, color: '#c9403a' }, { x: z, y: b, color: '#2e44b8' }], vlines: [{ x: z }] }); } };
    });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The formulas', 'Formulas'), speed: 2600 });
  },

  /* NEW WORD: MCE. Each forecast becomes a call; wrong calls are counted into a confusion matrix */
  mcecount(el){
    const lines = [T(R`\hat c = 1 \text{ if } y \ge 0.5 \text{ else } 0`), T(R`\text{wrong} \mathrel{+}= [\hat c \ne t]`), T(R`\text{MCE} = \text{wrong} / N`), T(R`\text{accuracy} = 1 - \text{MCE}`)];
    const pic = k => {
      const cm = [[0, 0], [0, 0]];
      T6.slice(0, k).forEach((t, i) => { cm[1 - t][KAV[i] >= 0.5 ? 0 : 1]++; });
      const rows = T6.map((t, i) => { const c = KAV[i] >= 0.5 ? 1 : 0, w = c !== t; return `<tr style="${i === k - 1 ? 'background:#fef3c7' : i >= k ? 'color:#98a2b3' : ''}"><td>${i + 1}</td><td>${t}</td><td>${KAV[i]}</td><td>${i < k ? c : ''}</td><td>${i < k ? `<b style="color:${w ? 'var(--red)' : 'var(--acc)'}">${w ? '✗' : '✓'}</b>` : ''}</td></tr>`; }).join('');
      return `<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><table class="t mini"><tr><th>${L2s('day', 'naal')}</th><th>t</th><th>y</th><th>${T(R`\hat c`)}</th><th>${L2s('ok?', 'sari?')}</th></tr>${rows}</table>
        <table class="t mini"><tr><th>${L2s('true ↓ / call →', 'true ↓ / call →')}</th><th>1 (rain)</th><th>0</th></tr><tr><th>1</th><td style="background:#dcfce7">${cm[0][0]}</td><td style="background:#fee2e2">${cm[0][1]}</td></tr><tr><th>0</th><td style="background:#fee2e2">${cm[1][0]}</td><td style="background:#dcfce7">${cm[1][1]}</td></tr></table></div>`;
    };
    const frames = [{ pic: pic(0), upto: 1, on: 0, vars: [lv('N', L2s('number of forecasts', 'forecasts ennikkai'), '6', ''), lv(L2s('threshold', 'threshold'), L2s('the cut-off that turns a probability into a class (usually 0.5)', 'probability-a class-aa maatthura cut-off (vazhakkamaa 0.5)'), '0.5', '')],
      cap: ['Kavitha\'s six forecasts. Each one becomes a yes/no call with the threshold 0.5, and we count the wrong calls into a confusion matrix.', 'Kavitha-voda 6 forecasts. Ovvonnum threshold 0.5-oda yes/no call aagum; thappu calls-a confusion matrix-la ennuvom.'] }];
    let wrong = 0;
    T6.forEach((t, i) => {
      const c = KAV[i] >= 0.5 ? 1 : 0, w = c !== t; if (w) wrong++;
      frames.push({ pic: pic(i + 1), upto: 2, on: [0, 1], vars: [lv('y', L2s(`forecast of day ${i + 1}`, `naal ${i + 1} forecast`), String(KAV[i]), ''), lv(T(R`\hat c`), L2s('the call', 'call'), String(c), `${KAV[i]} ${c ? '≥' : '&lt;'} 0.5`, true), lv('t', L2s('what happened', 'nadandhadhu'), String(t), t ? L2s('rain', 'mazhai') : L2s('no rain', 'mazhai illa')), lv('wrong', L2s('running count of wrong calls', 'thappu calls-oda running count'), String(wrong), w ? '+1' : '+0', w)],
        cap: w ? [`Day ${i + 1}: y = ${KAV[i]} gives the call ${c}, but t = ${t}. <b>Wrong</b>: count it (${wrong} so far). How confident she was does not matter here.`, `Naal ${i + 1}: y = ${KAV[i]} call ${c} kudukkudhu, aana t = ${t}. <b>Thappu</b>: ennunga (ippo ${wrong}). Evlo confident nu inga mukkiyam illa.`]
          : [`Day ${i + 1}: y = ${KAV[i]} → call ${c} = t. Right.`, `Naal ${i + 1}: y = ${KAV[i]} → call ${c} = t. Sari.`] });
    });
    frames.push({ pic: pic(6) + `<div class="fbox">${T(R`\text{MCE} = 2/6 = 0.333,\quad \text{accuracy} = 0.667`)}</div>`, upto: 4, on: [2, 3], vars: [lv('wrong', L2s('wrong calls', 'thappu calls'), '2', L2s('days 3 and 6', 'naal 3, 6'), true), lv('MCE', L2s('fraction of wrong calls', 'thappu calls fraction'), '0.3333', '2 ÷ 6', true), lv('accuracy', L2s('fraction of right calls', 'sari calls fraction'), '0.6667', '1 − 0.3333')],
      cap: ['MCE = 2/6 = 0.333. Babu (0.99/0.01) makes exactly the same calls, so his MCE is also 0.333, even though his day-3 mistake was far worse.', 'MCE = 2/6 = 0.333. Babu (0.99/0.01) sariyaa adhe calls, so avaroda MCE-um 0.333, avaroda day-3 thappu romba mosamaa irundhaalum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2500 });
  },

  /* code trace: metrics(t, y) on Kavitha's 6 forecasts */
  codetrace(el){
    const code = PY_METRICS.split('\n').concat(['', 't = [1, 1, 1, 0, 0, 0]', 'y = [0.9, 0.6, 0.2, 0.1, 0.4, 0.7]', 'print(metrics(t, y))']).map(escH);
    const rowsDone = [];
    const pic = (k, out) => `<table class="t mini"><tr><th>ti</th><th>yi</th><th>(ti − yi)²</th><th>${L2s('CE term', 'CE term')}</th><th>pred</th><th>${L2s('wrong?', 'thappu?')}</th></tr>${T6.map((t, i) => { const r = rowsDone[i]; return `<tr style="${i === k ? 'background:#fef3c7' : r ? '' : 'color:#98a2b3'}"><td>${t}</td><td>${KAV[i]}</td><td>${r && r.sq !== undefined ? f4(r.sq) : ''}</td><td>${r && r.ce !== undefined ? f4(r.ce) : ''}</td><td>${r && r.p !== undefined ? r.p : ''}</td><td>${r && r.p !== undefined ? (r.p !== t ? '✗' : '✓') : ''}</td></tr>`; }).join('')}</table>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const frames = [{ on: [13, 14, 15], pic: pic(-1), vars: [lv('t', L2s('targets: 1 = it rained', 'targets: 1 = mazhai vandhuchu'), '[1, 1, 1, 0, 0, 0]', L2s('written in the code', 'code-la ezhudhirukku')), lv('y', L2s('Kavitha\'s forecasts', 'Kavitha-voda forecasts'), '[0.9, 0.6, 0.2, 0.1, 0.4, 0.7]', L2s('written in the code', 'code-la ezhudhirukku'))],
      cap: ['Call <code>metrics(t, y)</code> with the 6 targets and the 6 forecasts.', '6 targets, 6 forecasts-oda <code>metrics(t, y)</code> call.'] },
      { on: [2, 3], pic: pic(-1), vars: [lv('se, ce, wrong', L2s('the three running totals', 'moonu running totals'), '0, 0, 0', L2s('start at zero', 'zero-la start'), true), lv('eps', phL('a tiny number that keeps log away from 0'), '1e-15', L2s('default argument', 'default argument'))],
        cap: ['Three running totals start at 0: squared errors, cross-entropy terms, wrong calls.', 'Moonu running totals 0-la start: squared errors, cross-entropy terms, thappu calls.'] }];
    let se = 0, ce = 0, wrong = 0;
    T6.forEach((t, i) => {
      const y = KAV[i]; rowsDone[i] = {};
      frames.push({ on: [4, 5], pic: pic(i), vars: [lv('ti, yi', L2s('this example', 'indha example'), `${t}, ${y}`, `zip(t, y) → ${L2s('pair', 'pair')} ${i + 1}`, true), lv('yi', L2s('after clipping', 'clip-ku appuram'), String(y), L2s('already inside [ε, 1 − ε]: unchanged', 'already [ε, 1 − ε]-kulla: maaradhu'))],
        cap: [`Pair ${i + 1}: ti = ${t}, yi = ${y}. Clipping leaves it as it is (it is not 0 or 1).`, `Pair ${i + 1}: ti = ${t}, yi = ${y}. Clipping adha appadiye vidum (0 illa 1 illa).`] });
      const sq = sqOne(t, y), c = ceOne(t, y); se += sq; ce += c; rowsDone[i].sq = sq; rowsDone[i].ce = c;
      frames.push({ on: [6, 7], pic: pic(i), vars: [lv('(ti − yi)²', L2s('squared miss', 'squared miss'), f4(sq), `(${t} − ${y})²`), lv('se', phL('running sum of squared errors'), f4(se), `+ ${f4(sq)}`, true), lv(L2s('CE term', 'CE term'), t ? '−ln yi' : '−ln(1 − yi)', f4(c), t ? `−ln ${y}` : `−ln ${f2(1 - y)}`), lv('ce', phL('running sum of cross-entropy terms'), f4(ce), `+ ${f4(c)}`, true)],
        cap: [`Add the squared miss ${f4(sq)} to se and the cross-entropy term ${f4(c)} to ce. ${t ? 'Since ti = 1 only ln yi counts.' : 'Since ti = 0 only ln(1 − yi) counts.'}${i === 2 ? ' This is the confident wrong forecast: the biggest CE term.' : ''}`, `Squared miss ${f4(sq)}-a se-la, cross-entropy term ${f4(c)}-a ce-la add. ${t ? 'ti = 1, so ln yi mattum.' : 'ti = 0, so ln(1 − yi) mattum.'}${i === 2 ? ' Idhu confident thappu forecast: periya CE term.' : ''}`] });
      const p = y >= 0.5 ? 1 : 0, w = p !== t ? 1 : 0; wrong += w; rowsDone[i].p = p;
      frames.push({ on: [8, 9], pic: pic(i), vars: [lv('pred', phL('the call: 1 if yi ≥ 0.5, else 0'), String(p), `${y} ${p ? '≥' : '&lt;'} 0.5`), lv('pred != ti', L2s('wrong call?', 'thappu call?'), w ? 'True (1)' : 'False (0)', `${p} vs ${t}`, w === 1), lv('wrong', phL('running count of wrong calls'), String(wrong), w ? '+1' : '+0', true)],
        cap: [`The call is ${p}; the truth is ${t}. ${w ? '<b>Wrong</b>, so wrong goes up to ' + wrong + '.' : 'Right, wrong stays ' + wrong + '.'}`, `Call ${p}; unmai ${t}. ${w ? '<b>Thappu</b>, so wrong ' + wrong + '-ku yerudhu.' : 'Sari, wrong ' + wrong + '-laye.'}`] });
    });
    frames.push({ on: [10, 11], pic: pic(-1), vars: [lv('n', L2s('number of examples', 'examples ennikkai'), '6', 'len(t)'), lv('se / n', 'MSE', f4(se / 6), `${f4(se)} ÷ 6`, true), lv('ce / n', 'BCE', f4(ce / 6), `${f4(ce)} ÷ 6`, true), lv('wrong / n', 'MCE', f4(wrong / 6), `${wrong} ÷ 6`, true)],
      cap: ['After the loop, divide each total by n = 6 and return the three averages.', 'Loop mudinja appuram, ovvoru total-ayum n = 6-aal divide panni moonu averages-ayum return pannunga.'] });
    frames.push({ on: 15, pic: pic(-1, '(0.24500000000000002, 0.6742971659346116, 0.3333333333333333)'), vars: [lv('MSE', phL('mean of the squared errors'), '0.245', L2s('Judge 1', 'Judge 1')), lv('CE', L2s('mean cross-entropy', 'mean cross-entropy'), '0.6743', L2s('Judge 2', 'Judge 2')), lv('MCE', L2s('mean classification error', 'mean classification error'), '0.3333', L2s('Judge 3', 'Judge 3'), true)],
      cap: ['The tuple printed is the three judges of the story. (The …00000002 is normal floating-point rounding; round() it for a report.)', 'Print aana tuple dhaan story-oda moonu judges. (…00000002 saadhaarana floating-point rounding; report-ku round() pannunga.)'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

LESSONS.push({
 num: 44, co: 'CO5', k: 'K3', title: 'Error metrics: MSE, CE, MCE',
 sub: 'Compute mean squared error, cross-entropy and the mean classification error by hand and in Python, derive their gradients, and choose the right one to train and to report',
 formulas: [
  ['Mean squared error', R`\text{MSE} = \frac1N\sum_{i=1}^{N}(t_i - y_i)^2,\quad \text{RMSE} = \sqrt{\text{MSE}}`, 'Square each miss, then average. Big misses count much more.'],
  ['Backprop error and its slope', R`E = \tfrac12\sum_k (t_k - y_k)^2,\qquad \frac{\partial E}{\partial y_k} = y_k - t_k`, 'For E = ½Σ(t − y)²: the slope is simply output minus target.'],
  ['Binary cross-entropy', R`L = -\big[t\ln y + (1-t)\ln(1-y)\big]`, 'Binary cross-entropy: −ln y when t = 1, −ln(1 − y) when t = 0.'],
  ['Categorical cross-entropy', R`L = -\sum_{k=1}^{K} t_k \ln y_k,\qquad y_k = \frac{e^{z_k}}{\sum_j e^{z_j}}`, 'Categorical CE: the one-hot target picks −ln of the true class probability.'],
  ['Gradients at the output', R`\delta_{\text{CE}} = y - t,\qquad \delta_{\text{MSE}} = (y - t)\,y(1-y)`, 'CE + sigmoid: clean gradient. MSE + sigmoid: multiplied by the sigmoid slope, which vanishes when saturated.'],
  ['Mean classification error', R`\text{MCE} = \frac1N\sum_{i=1}^{N}[\hat c_i \ne c_i] = 1 - \text{accuracy}`, 'Fraction of examples put in the wrong class (0–1 loss averaged).'],
  ['Clipping', R`y \leftarrow \min(\max(y, \varepsilon), 1 - \varepsilon)`, 'Clip before the log so the loss is at most −ln ε.'],
 ],
 slides: (() => { const s = SLIDES.slice(); s.splice(s.findIndex(x => x.k === 'In Python'), 0, BRIDGE_SLIDE); s.unshift(STORY_SLIDE); return s; })(),
 mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
