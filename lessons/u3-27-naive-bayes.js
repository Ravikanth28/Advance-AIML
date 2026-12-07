/* Topic 27 · Naive Bayes classifier (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Mitchell, Machine Learning (1997), Table 3.2: PlayTennis, 14 days D1 … D14 */
const TEN = [
  ['Sunny', 'Hot', 'High', 'Weak', 'No'], ['Sunny', 'Hot', 'High', 'Strong', 'No'], ['Overcast', 'Hot', 'High', 'Weak', 'Yes'],
  ['Rain', 'Mild', 'High', 'Weak', 'Yes'], ['Rain', 'Cool', 'Normal', 'Weak', 'Yes'], ['Rain', 'Cool', 'Normal', 'Strong', 'No'],
  ['Overcast', 'Cool', 'Normal', 'Strong', 'Yes'], ['Sunny', 'Mild', 'High', 'Weak', 'No'], ['Sunny', 'Cool', 'Normal', 'Weak', 'Yes'],
  ['Rain', 'Mild', 'Normal', 'Weak', 'Yes'], ['Sunny', 'Mild', 'Normal', 'Strong', 'Yes'], ['Overcast', 'Mild', 'High', 'Strong', 'Yes'],
  ['Overcast', 'Hot', 'Normal', 'Weak', 'Yes'], ['Rain', 'Mild', 'High', 'Strong', 'No']];
const ATTR = ['Outlook', 'Temperature', 'Humidity', 'Wind'];
const VALS = [['Sunny', 'Overcast', 'Rain'], ['Hot', 'Mild', 'Cool'], ['High', 'Normal'], ['Weak', 'Strong']];
const CLS = ['Yes', 'No'];
const NEWDAY = ['Sunny', 'Cool', 'High', 'Strong'];
const OVDAY = ['Overcast', 'Cool', 'High', 'Strong'];
/* the numeric version of the same 14 days (Witten & Frank): temperature in °F and humidity in % */
const TEMP = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71];
const HUM = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91];
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
/* small numbers: 0.0053 stays decimal, 0.0000358 becomes 3.58 × 10^-5 */
const sci = x => { if (!Number.isFinite(x)) return String(x); if (x === 0) return '0'; if (Math.abs(x) >= 0.001) return f4(x); const e = Math.floor(Math.log10(Math.abs(x))); return `${(x / Math.pow(10, e)).toFixed(2)} × 10<sup>${e}</sup>`; };
const sciT = x => { if (x === 0) return '0'; if (Math.abs(x) >= 0.001) return f4(x); const e = Math.floor(Math.log10(Math.abs(x))); return `${(x / Math.pow(10, e)).toFixed(2)} \\times 10^{${e}}`; };
/* Naive Bayes on any table whose last column is the class.  alpha = Laplace / additive smoothing */
const nbFit = D => { const m = D[0].length - 1; return { m, classes: [...new Set(D.map(r => r[m]))], vals: [...Array(m)].map((_, i) => [...new Set(D.map(r => r[i]))]) }; };
const nbRun = (D, x, alpha = 0, order) => {
  const { m, classes, vals } = nbFit(D);
  const res = (order || classes).map(c => {
    const rows = D.filter(r => r[m] === c), nc = rows.length, prior = nc / D.length;
    const fac = x.map((v, i) => { const n = rows.filter(r => r[i] === v).length, k = vals[i].length; return { v, n, nc, k, p: (n + alpha) / (nc + alpha * k) }; });
    const score = fac.reduce((s, f) => s * f.p, prior);
    const log = fac.reduce((s, f) => s + Math.log(f.p), Math.log(prior));
    return { c, nc, prior, fac, score, log };
  });
  const tot = sum(res.map(r => r.score));
  res.forEach(r => { r.post = tot > 0 ? r.score / tot : 0; });
  return res;
};
const RUN0 = nbRun(TEN, NEWDAY, 0, CLS);      // Yes 0.005291, No 0.020571
const RUNOV0 = nbRun(TEN, OVDAY, 0, CLS);     // No = 0 (zero frequency)
const RUNOV1 = nbRun(TEN, OVDAY, 1, CLS);     // Laplace: Yes 0.011806, No 0.004555
/* Gaussian helpers */
const mean = a => sum(a) / a.length;
const var1 = a => { const m = mean(a); return sum(a.map(v => (v - m) * (v - m))) / (a.length - 1); };
const gpdf = (x, m, v) => Math.exp(-(x - m) * (x - m) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
const YIDX = TEN.map((r, i) => r[4] === 'Yes' ? i : -1).filter(i => i >= 0), NIDX = TEN.map((r, i) => r[4] === 'No' ? i : -1).filter(i => i >= 0);
const GS = { temp: { Yes: YIDX.map(i => TEMP[i]), No: NIDX.map(i => TEMP[i]) }, hum: { Yes: YIDX.map(i => HUM[i]), No: NIDX.map(i => HUM[i]) } };
const GST = {}; ['temp', 'hum'].forEach(f => { GST[f] = {}; CLS.forEach(c => { GST[f][c] = { m: mean(GS[f][c]), v: var1(GS[f][c]) }; }); });
/* the tiny SMS training set for multinomial Naive Bayes */
const SMS = [['win free cash now', 'spam'], ['free recharge offer now', 'spam'], ['win cash prize', 'spam'],
  ['call me now', 'ham'], ['class at ten tomorrow', 'ham'], ['come for lunch now', 'ham'], ['free period after lunch', 'ham']];
const VOC = [...new Set(SMS.flatMap(([m]) => m.split(' ')))].sort();
const WC = { spam: {}, ham: {} }; SMS.forEach(([m, c]) => m.split(' ').forEach(w => { WC[c][w] = (WC[c][w] || 0) + 1; }));
const NW = { spam: sum(Object.values(WC.spam)), ham: sum(Object.values(WC.ham)) };          // 11 and 15 words
const SPRIOR = { spam: 3 / 7, ham: 4 / 7 };
const pw = (w, c, a = 1) => ((WC[c][w] || 0) + a) / (NW[c] + a * VOC.length);

/* tables used on the slides */
const DATA_TABLE = (en, hi) => `<table class="t mini"><tr><th>${en ? 'Day' : 'Naal'}</th>${ATTR.map(a => `<th>${a}</th>`).join('')}<th>Play</th></tr>${TEN.map((r, i) => `<tr${hi && hi(r) ? ' style="background:#fff7e6"' : ''}><td>D${i + 1}</td>${r.map((v, j) => `<td>${j === 4 ? `<b style="color:${v === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${v}</b>` : v}</td>`).join('')}</tr>`).join('')}</table>`;
const FREQ_TABLE = (en) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap">${ATTR.map((a, i) => `<table class="t mini"><tr><th>${a}</th><th>Yes (9)</th><th>No (5)</th></tr>${VALS[i].map(v => { const y = TEN.filter(r => r[4] === 'Yes' && r[i] === v).length, n = TEN.filter(r => r[4] === 'No' && r[i] === v).length; return `<tr><td>${v}</td><td>${y} → ${y}/9</td><td${n === 0 ? ' style="color:var(--red);font-weight:700"' : ''}>${n} → ${n}/5</td></tr>`; }).join('')}</table>`).join('')}<table class="t mini"><tr><th>${en ? 'Class' : 'Class'}</th><th>${en ? 'count' : 'count'}</th><th>${en ? 'prior' : 'prior'}</th></tr><tr><td>Yes</td><td>9</td><td>9/14</td></tr><tr><td>No</td><td>5</td><td>5/14</td></tr></table></div>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_DATA = `data = [
    ("Sunny", "Hot", "High", "Weak", "No"),           # D1
    ("Sunny", "Hot", "High", "Strong", "No"),         # D2
    ("Overcast", "Hot", "High", "Weak", "Yes"),       # D3
    ("Rain", "Mild", "High", "Weak", "Yes"),          # D4
    ("Rain", "Cool", "Normal", "Weak", "Yes"),        # D5
    ("Rain", "Cool", "Normal", "Strong", "No"),       # D6
    ("Overcast", "Cool", "Normal", "Strong", "Yes"),  # D7
    ("Sunny", "Mild", "High", "Weak", "No"),          # D8
    ("Sunny", "Cool", "Normal", "Weak", "Yes"),       # D9
    ("Rain", "Mild", "Normal", "Weak", "Yes"),        # D10
    ("Sunny", "Mild", "Normal", "Strong", "Yes"),     # D11
    ("Overcast", "Mild", "High", "Strong", "Yes"),    # D12
    ("Overcast", "Hot", "Normal", "Weak", "Yes"),     # D13
    ("Rain", "Mild", "High", "Strong", "No"),         # D14
]`;
const PY_TRAIN = `def train(data):
    class_count = {}                    # c -> number of rows of class c
    cond_count = {}                     # (i, value, c) -> count
    for row in data:
        x, c = row[:-1], row[-1]
        class_count[c] = class_count.get(c, 0) + 1
        for i, v in enumerate(x):
            key = (i, v, c)
            cond_count[key] = cond_count.get(key, 0) + 1
    return class_count, cond_count`;
const PY_PRED = `def predict(x, class_count, cond_count):
    N = sum(class_count.values())
    scores = {}
    for c, nc in class_count.items():
        score = nc / N                                  # prior P(c)
        for i, v in enumerate(x):
            score *= cond_count.get((i, v, c), 0) / nc  # P(x_i | c)
        scores[c] = score
    return scores`;
const PY_LOG = `def predict_log(x, class_count, cond_count, n_values, alpha=1):
    N = sum(class_count.values())
    logs = {}
    for c, nc in class_count.items():
        s = math.log(nc / N)
        for i, v in enumerate(x):
            p = (cond_count.get((i, v, c), 0) + alpha) / (nc + alpha * n_values[i])
            s += math.log(p)
        logs[c] = s
    return logs

def normalise(logs):
    m = max(logs.values())                       # log-sum-exp trick
    e = {c: math.exp(s - m) for c, s in logs.items()}
    t = sum(e.values())
    return {c: v / t for c, v in e.items()}`;
const PY_SMS = `train_sms = [
    ("win free cash now", "spam"),
    ("free recharge offer now", "spam"),
    ("win cash prize", "spam"),
    ("call me now", "ham"),
    ("class at ten tomorrow", "ham"),
    ("come for lunch now", "ham"),
    ("free period after lunch", "ham"),
]`;

/* ---------- Real life first: the spam SMS on Priya's phone ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Is this SMS spam?', b: `
    <p class="big">Priya, a student in Coimbatore, gets this SMS: <b>"WIN free cash now! Claim your prize"</b>. Her phone moves it to the <b>Spam</b> folder in a few milliseconds, without any person reading it. How does the phone decide?</p>
    <ul class="pts">
      <li>The phone has seen lakhs of messages marked spam or not spam (ham). From them it has learnt <b>how often each word appears in each class</b>: for example "free" and "cash" are common in spam words and rare in normal words, while "lunch" almost never appears in spam.</li>
      <li>For a new message it asks: <b>which class makes these words most likely?</b> Each word gives a little evidence, and the evidence is simply <b>multiplied</b>: P(spam) × P(win | spam) × P(free | spam) × … against the same product for ham.</li>
      <li>It treats every word as if it were <b>independent</b> of the others, given the class. That is "naive" (in real messages "win" and "prize" come together), but it makes training just <b>counting</b>, and it works surprisingly well.</li>
    </ul>
    <div class="remember"><b>This is the Naive Bayes classifier</b>: Bayes' theorem (Topic 26) + one simplifying assumption. Training = counting; prediction = one multiplication per feature. A doctor reasoning "fever and rash and joint pain, so dengue is more likely than flu" is doing the same thing in her head.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>📱 <b>SMS / Gmail</b>: spam filters (the first big success of NB, 1998)</div><div>📰 <b>News apps</b>: sports, politics, cinema category of an article</div><div>🍲 <b>Swiggy / Zomato reviews</b>: positive or negative sentiment</div><div>🩺 <b>Hospitals</b>: quick first guess of a disease from symptoms</div></div>`,
  tb: `
    <p class="big">Coimbatore-la padikkura Priya-ku indha SMS varudhu: <b>"WIN free cash now! Claim your prize"</b>. Yaarum padikkaama, sila milliseconds-la phone adha <b>Spam</b> folder-ku anuppidudhu. Phone epdi mudivu pannudhu?</p>
    <ul class="pts">
      <li>Spam illa not spam (ham) nu mark panna lakhs messages-a phone munnaadiye paathirukku. Adhula irundhu <b>ovvoru word-um ovvoru class-la evlo thadava varudhu</b> nu kathukittirukku: udhaaranam "free", "cash" spam words-la adhigam, normal words-la kammi; "lunch" spam-la kittatthatta varave varaadhu.</li>
      <li>Pudhu message-ku adhu kekkum: <b>endha class indha words-a romba likely aakkudhu?</b> Ovvoru word-um konjam evidence kudukkum, andha evidence-a simple-aa <b>multiply</b> pannum: P(spam) × P(win | spam) × P(free | spam) × … , ham-kkum adhe product, rendaiyum compare.</li>
      <li>Class therinjaa ovvoru word-um matha words-la irundhu <b>independent</b> nu nenachukkum. Adhu "naive" (unmaiyila "win", "prize" serndhu varum), aana training-a verum <b>counting</b> aakkudhu, aachariyamaa nalla work aagudhu.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan Naive Bayes classifier</b>: Bayes' theorem (Topic 26) + oru simple assumption. Training = counting; prediction = feature-ku oru multiplication. "Fever-um rash-um joint pain-um irukku, so flu-va vida dengue-ku chance adhigam" nu yosikkura doctor manasula idhaiye dhaan pannuraanga.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>📱 <b>SMS / Gmail</b>: spam filters (NB-oda first periya success, 1998)</div><div>📰 <b>News apps</b>: article sports-aa, politics-aa, cinema-vaa</div><div>🍲 <b>Swiggy / Zomato reviews</b>: positive-aa negative-aa</div><div>🩺 <b>Hospitals</b>: symptoms vechu disease-oda first guess</div></div>`,
  help: { say: 'The filter compares two products: prior × word likelihoods for spam, and the same for ham. Whichever is bigger wins. With our tiny 7-message training set, "free cash now" gets 83% spam.',
    steps: [['Priors from 7 training messages (3 spam, 4 ham).', R`P(\text{spam}) = \tfrac37,\quad P(\text{ham}) = \tfrac47`], ['Word likelihoods with add-one smoothing (slide 12).', R`P(\text{free}\mid\text{spam}) = \tfrac{3}{29},\quad P(\text{free}\mid\text{ham}) = \tfrac{2}{33}`], ['Spam score for "free cash now".', R`\tfrac37 \cdot \tfrac{3}{29} \cdot \tfrac{3}{29} \cdot \tfrac{3}{29} = 0.000474`], ['Ham score.', R`\tfrac47 \cdot \tfrac{2}{33} \cdot \tfrac{1}{33} \cdot \tfrac{3}{33} = 0.0000954`], ['Normalise.', R`\frac{0.000474}{0.000474 + 0.0000954} = 0.833`]],
    answer: '"free cash now" is spam with probability 0.833.',
    tg: { say: 'Filter rendu products-a compare pannum: spam-ku prior × word likelihoods, ham-kkum adhe. Edhu periyadho adhu jeyikkum. Namma chinna 7-message training set-la "free cash now"-ku 83% spam.',
      steps: ['7 training messages-la (3 spam, 4 ham) priors.', 'Add-one smoothing-oda word likelihoods (slide 12).', '"free cash now"-ku spam score.', 'Ham score.', 'Normalise pannunga.'],
      answer: '"free cash now" spam-aa irukka probability 0.833.' } },
  check: { q: 'Why is the method called <b>naive</b>?', opts: [['It assumes the features are independent of each other once the class is known', 'Class therinjaa features onnukkonnu independent nu assume pannudhu'], ['It ignores the prior probability of each class', 'Ovvoru class-oda prior-a ignore pannudhu'], ['It can only use two classes', 'Rendu classes mattum dhaan use panna mudiyum']], ans: 0,
    why: 'The one simplifying (and usually false) assumption is conditional independence of the features given the class. The prior is used, and any number of classes is allowed.', hint: 'Think of "win" and "prize": do they really appear independently?',
    tg: { q: 'Indha method-ku yen <b>naive</b> nu peru?', why: 'Ore oru simple (perumbaalum unmaiyilla) assumption: class therinjaa features conditionally independent. Prior use aagudhu, evlo classes venaalum irukkalaam.', hint: '"win", "prize" yosichu paarunga: unmaiyaave independent-aa varudhaa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`P(c) = \frac{N_c}{N}`, 'score = nc / N', 'prior: share of training rows in class c', 'prior: class c-la irukura training rows pangu'],
  ['#0f766e', R`N_{c},\ N_{x_i = v,\,c}`, 'class_count[c] += 1;  cond_count[(i, v, c)] += 1', 'training is only counting, in one pass over the data', 'training verum counting, data mela oru pass'],
  ['#d97706', R`P(x_i \mid c) = \frac{N_{x_i, c}}{N_c}`, 'cond_count.get((i, v, c), 0) / nc', 'likelihood of one feature value; .get(…, 0) gives the zero count', 'oru feature value-oda likelihood; .get(…, 0) zero count kudukkum'],
  ['#6d4bc2', R`P(c)\prod_{i=1}^{n} P(x_i \mid c)`, 'for i, v in enumerate(x): score *= …', 'the naive product: one factor per feature', 'naive product: feature-ku oru factor'],
  ['#c9403a', R`\frac{N_{x_i,c} + \alpha}{N_c + \alpha k_i}`, '(cond_count.get(key, 0) + alpha) / (nc + alpha * n_values[i])', 'Laplace (add-α) smoothing: no probability is ever 0', 'Laplace (add-α) smoothing: endha probability-um 0 aagaadhu'],
  ['#0f766e', R`\log P(c) + \sum_i \log P(x_i \mid c)`, 's = math.log(nc / N);  s += math.log(p)', 'add logs instead of multiplying: no underflow', 'multiply-ku badhila logs add: underflow illa'],
  ['#2e44b8', R`\hat c = \arg\max_c \text{score}(c)`, 'max(scores, key=scores.get)', 'the predicted class (MAP decision)', 'predict aagura class (MAP decision)'],
  ['#d97706', R`P(c \mid x) = \frac{e^{s_c - m}}{\sum_{c'} e^{s_{c'} - m}}`, 'm = max(logs.values());  math.exp(s - m) / t', 'normalise: probabilities that add up to 1 (log-sum-exp)', 'normalise: kootuna 1 varra probabilities (log-sum-exp)'],
  ['#6d4bc2', R`\mathcal N(x;\mu_c,\sigma_c^2)`, 'np.exp(-(x - mu)**2 / (2*var)) / np.sqrt(2*np.pi*var)', 'Gaussian NB: density in place of a count ratio', 'Gaussian NB: count ratio-ku badhila density'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of Naive Bayes is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why a dictionary with tuple keys?</b> The key <code>(i, v, c)</code> = (feature number, value, class) names one cell of the frequency tables, for example <code>(0, "Sunny", "Yes")</code> → 2. <code>dict.get(key, 0)</code> returns 0 for a value never seen with that class: that 0 is exactly the zero-frequency problem, and adding <code>alpha</code> fixes it.', '<b>Yen tuple keys-oda dictionary?</b> Key <code>(i, v, c)</code> = (feature number, value, class) frequency tables-la oru cell-a kurikkum, udhaaranam <code>(0, "Sunny", "Yes")</code> → 2. Andha class-oda paakkaadha value-ku <code>dict.get(key, 0)</code> 0 return pannum: andha 0 dhaan zero-frequency problem; <code>alpha</code> add panna sari aagum.')}</div>`,
  help: { say: 'Naive Bayes in code is two small functions: train counts classes and (feature, value, class) cells; predict multiplies the prior by one count ratio per feature (or adds logs).',
    formula: [[R`\hat c = \arg\max_c \Big[\log P(c) + \sum_i \log P(x_i \mid c)\Big]`, L2s('the whole classifier in one line', 'mottha classifier oru line-la')]],
    steps: [['Training: one pass, two dictionaries.', R`N_c,\ N_{x_i = v, c}`], ['Prior and likelihood are divisions of counts.', R`\tfrac{N_c}{N},\quad \tfrac{N_{x_i,c}}{N_c}`], ['Prediction: multiply (or add logs) for each class.', R`P(c)\prod_i P(x_i\mid c)`], ['Pick the biggest; normalise if probabilities are needed.', R`\arg\max_c,\quad \tfrac{\text{score}_c}{\sum \text{score}}`]],
    answer: 'train → class_count, cond_count; predict → prior × ∏ count ratios (or log-sum); argmax; normalise.',
    tg: { say: 'Code-la Naive Bayes rendu chinna functions: train classes-ayum (feature, value, class) cells-ayum count pannum; predict prior-a feature-ku oru count ratio-aal multiply pannum (illa logs add).',
      steps: ['Training: oru pass, rendu dictionaries.', 'Prior, likelihood rendum counts-oda division.', 'Prediction: ovvoru class-kkum multiply (illa logs add).', 'Periyadha edu; probabilities venum-na normalise.'],
      answer: 'train → class_count, cond_count; predict → prior × ∏ count ratios (illa log-sum); argmax; normalise.' } },
  check: { q: 'Which Python line causes the zero-frequency problem when a value was never seen with a class?', opts: ['<code>score = nc / N</code>', '<code>score *= cond_count.get((i, v, c), 0) / nc</code>', '<code>class_count[c] = class_count.get(c, 0) + 1</code>'], ans: 1,
    why: '.get(…, 0) returns 0 for an unseen (feature, value, class) cell; multiplying by 0 makes the whole score of that class 0, whatever the other features say.', hint: 'Which line multiplies by a count that can be 0?',
    tg: { q: 'Oru class-oda paakkaadha value-ku zero-frequency problem-a endha Python line undaakkum?', why: 'Paakkaadha (feature, value, class) cell-ku .get(…, 0) 0 return pannum; 0-aal multiply panna, matha features enna sonnaalum andha class-oda mottha score 0.', hint: '0-aa irukka koodiya count-aal endha line multiply pannudhu?' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">TRAIN(D)                                  // D = rows (x1 … xn, c)
 1  for each class c:     P(c) ← N_c / N
 2  for each feature i, each value v, each class c:
 3        P(xi = v | c) ← N(xi = v and class c) / N_c       // (+ α smoothing)

PREDICT(x = (x1 … xn))
 4  for each class c:
 5        score(c) ← P(c)
 6        for i = 1 … n:  score(c) ← score(c) × P(xi | c)   // or add logs
 7  return the class with the largest score                // MAP decision
 8  (optional) P(c | x) ← score(c) / Σ score(c')            // normalise</pre>`;
const PSEUDO_TG = `<pre class="cb">TRAIN(D)                                  // D = rows (x1 … xn, c)
 1  ovvoru class c-kkum:     P(c) ← N_c / N
 2  ovvoru feature i, ovvoru value v, ovvoru class c-kkum:
 3        P(xi = v | c) ← N(xi = v, class c) / N_c          // (+ α smoothing)

PREDICT(x = (x1 … xn))
 4  ovvoru class c-kkum:
 5        score(c) ← P(c)
 6        i = 1 … n:  score(c) ← score(c) × P(xi | c)       // illa logs add
 7  periya score irukura class-a return pannu               // MAP decision
 8  (venum-na) P(c | x) ← score(c) / Σ score(c')            // normalise</pre>`;
const FAC = (r, en) => `<table class="t mini"><tr><th>${en ? 'Factor' : 'Factor'}</th><th>${en ? 'Count' : 'Count'}</th><th>${en ? 'Value' : 'Value'}</th></tr><tr><td>P(${r.c})</td><td>${r.nc}/14</td><td>${f4(r.prior)}</td></tr>${r.fac.map((f, i) => `<tr><td>P(${f.v} | ${r.c})</td><td>${f.n}/${f.nc}</td><td>${f4(f.p)}</td></tr>`).join('')}<tr><td><b>score(${r.c})</b></td><td></td><td><b>${f4(r.score)}</b></td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The PlayTennis data, and the words of this topic', b: `
    <p class="big">Our worked example is Mitchell's classic table: <b>14 days</b>, <b>4 features</b> (Outlook, Temperature, Humidity, Wind) and the <b>class</b> PlayTennis = Yes / No.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div>
    <div class="glossary">
      <div><b>Class c</b>The label we want to predict (Yes or No). 9 Yes days, 5 No days.</div>
      <div><b>Feature xᵢ</b>One attribute of an example (Outlook = Sunny). An example is x = (x₁, …, xₙ).</div>
      <div><b>Prior P(c)</b>How common a class is before we look at the features: P(Yes) = 9/14.</div>
      <div><b>Likelihood P(xᵢ | c)</b>How often a feature value appears inside one class: P(Sunny | Yes) = 2/9.</div>
      <div><b>Posterior P(c | x)</b>The probability of the class after seeing the features. This is what we want.</div>
      <div><b>MAP decision</b>Choose the class with the largest posterior (Topic 26).</div>
      <div><b>Conditional independence</b>Once the class is known, one feature tells nothing about another.</div>
      <div><b>Smoothing (Laplace)</b>Add a small count α to every cell so that no probability is 0.</div>
      <div><b>Log-probability</b>Work with log P to add instead of multiply, so tiny numbers do not become 0.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> a new day comes: <b>Sunny, Cool, High humidity, Strong wind</b>. Will they play? This exact day is <b>not</b> in the table. We will answer it by hand, with smoothing and logs, and in Python.</div>`,
    tb: `
    <p class="big">Namma worked example Mitchell-oda classic table: <b>14 naatkal</b>, <b>4 features</b> (Outlook, Temperature, Humidity, Wind), <b>class</b> PlayTennis = Yes / No.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div>
    <div class="glossary">
      <div><b>Class c</b>Predict panna vendiya label (Yes illa No). 9 Yes naatkal, 5 No naatkal.</div>
      <div><b>Feature xᵢ</b>Oru example-oda oru attribute (Outlook = Sunny). Oru example x = (x₁, …, xₙ).</div>
      <div><b>Prior P(c)</b>Features paakkuradhukku munnaadi oru class evlo common: P(Yes) = 9/14.</div>
      <div><b>Likelihood P(xᵢ | c)</b>Oru class-kulla oru feature value evlo thadava varudhu: P(Sunny | Yes) = 2/9.</div>
      <div><b>Posterior P(c | x)</b>Features paatha appuram class-oda probability. Namakku venum-nradhu idhu.</div>
      <div><b>MAP decision</b>Periya posterior irukura class-a choose pannu (Topic 26).</div>
      <div><b>Conditional independence</b>Class therinjaa, oru feature innoru feature pathi edhuvum sollaadhu.</div>
      <div><b>Smoothing (Laplace)</b>Ovvoru cell-kkum chinna count α add pannu; appo endha probability-um 0 aagaadhu.</div>
      <div><b>Log-probability</b>Multiply-ku badhila add panna log P use pannu; chinna numbers 0 aagaadhu.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> oru pudhu naal varudhu: <b>Sunny, Cool, High humidity, Strong wind</b>. Vilaiyaaduvaangalaa? Indha exact naal table-la <b>illa</b>. Kaila, smoothing-oda, logs-oda, Python-la answer pannuvom.</div>`,
    help: { say: 'Every number of Naive Bayes is a count from this table divided by another count. The prior divides by all 14 days; a likelihood divides by the days of one class.',
      words: [['Prior', L2s('P(c) = rows of class c ÷ all rows', 'P(c) = class c rows ÷ ella rows')], ['Likelihood', L2s('P(xᵢ = v | c) = rows of class c with xᵢ = v ÷ rows of class c', 'P(xᵢ = v | c) = xᵢ = v irukura class c rows ÷ class c rows')], ['Posterior', L2s('P(c | x), found with Bayes\' theorem', 'P(c | x), Bayes\' theorem vechu')]],
      symbols: [[T('N'), L2s('number of training rows', 'training rows ennikkai'), '14'], [T('N_c'), L2s('rows of class c', 'class c rows'), 'N_Yes = 9, N_No = 5'], [T(R`P(x_i \mid c)`), L2s('likelihood of one feature value', 'oru feature value-oda likelihood'), 'P(Sunny | Yes) = 2/9'], [T(R`P(c \mid x)`), L2s('posterior: what we want', 'posterior: namakku venum'), '?']],
      steps: [['Count the classes.', R`N_{\text{Yes}} = 9,\quad N_{\text{No}} = 5`], ['Priors.', R`P(\text{Yes}) = \tfrac{9}{14} = 0.643,\quad P(\text{No}) = \tfrac{5}{14} = 0.357`], ['Sunny Yes-days: D9, D11.', R`P(\text{Sunny}\mid\text{Yes}) = \tfrac29 = 0.222`], ['Sunny No-days: D1, D2, D8.', R`P(\text{Sunny}\mid\text{No}) = \tfrac35 = 0.6`]],
      answer: 'P(Yes) = 9/14, P(No) = 5/14, P(Sunny | Yes) = 2/9, P(Sunny | No) = 3/5.',
      tg: { say: 'Naive Bayes-oda ovvoru number-um indha table-la oru count ÷ innoru count. Prior ella 14 naatkalaal divide; likelihood oru class-oda naatkalaal divide.',
        steps: ['Classes count pannunga.', 'Priors.', 'Sunny Yes-naatkal: D9, D11.', 'Sunny No-naatkal: D1, D2, D8.'],
        answer: 'P(Yes) = 9/14, P(No) = 5/14, P(Sunny | Yes) = 2/9, P(Sunny | No) = 3/5.' } },
    check: { q: 'What is P(Strong | No) in the table?', opts: ['3/5', '3/9', '3/14'], ans: 0,
      why: 'Strong wind on No days: D2, D6, D14 = 3 of the 5 No days. The denominator is the number of No days, not 14.', hint: 'Look only at the 5 rows with Play = No.',
      tg: { q: 'Table-la P(Strong | No) enna?', why: 'No naatkal-la Strong wind: D2, D6, D14 = 5 No naatkal-la 3. Denominator No naatkal ennikkai, 14 illa.', hint: 'Play = No irukura 5 rows-a mattum paarunga.' } } },

  { k: 'Theory', t: 'Classification = pick the class with the largest posterior', b: `
    <div class="fbox big">${T(R`\hat c = \arg\max_{c} P(c \mid x) = \arg\max_{c} \frac{P(x \mid c)\,P(c)}{P(x)} = \arg\max_{c} P(x \mid c)\,P(c)`)}</div>
    <p>From Topic 26: Bayes' theorem turns the question "which class, given these features?" into "which class <b>explains</b> these features best, times how common it is?".</p>
    <table class="t"><tr><th>Piece</th><th>Name</th><th>PlayTennis</th></tr>
      <tr><td>${T(R`P(c)`)}</td><td>prior</td><td>9/14 for Yes, 5/14 for No: count the classes</td></tr>
      <tr><td>${T(R`P(x \mid c)`)}</td><td>likelihood of the <b>whole</b> example</td><td>P(Sunny, Cool, High, Strong | Yes): the hard part</td></tr>
      <tr><td>${T(R`P(x)`)}</td><td>evidence</td><td>the same for every class, so it does not change which class wins</td></tr></table>
    <div class="remember"><b>argmax</b> means "the c that gives the largest value". Because P(x) divides every class by the same number, we can <b>drop it</b> for the decision and only bring it back (by normalising) if we want real probabilities.</div>`,
    tb: `
    <div class="fbox big">${T(R`\hat c = \arg\max_{c} P(c \mid x) = \arg\max_{c} \frac{P(x \mid c)\,P(c)}{P(x)} = \arg\max_{c} P(x \mid c)\,P(c)`)}</div>
    <p>Topic 26-la irundhu: Bayes' theorem "indha features-ku endha class?" nra kelviya "endha class indha features-a nalla <b>explain</b> pannudhu, adhu evlo common?" nu maathudhu.</p>
    <table class="t"><tr><th>Piece</th><th>Peru</th><th>PlayTennis</th></tr>
      <tr><td>${T(R`P(c)`)}</td><td>prior</td><td>Yes-ku 9/14, No-ku 5/14: classes count pannunga</td></tr>
      <tr><td>${T(R`P(x \mid c)`)}</td><td><b>mottha</b> example-oda likelihood</td><td>P(Sunny, Cool, High, Strong | Yes): kashtamaana part</td></tr>
      <tr><td>${T(R`P(x)`)}</td><td>evidence</td><td>ella class-kkum same, so endha class jeyikkum nradhai maathaadhu</td></tr></table>
    <div class="remember"><b>argmax</b> na "periya value kudukkura c". P(x) ella class-ayum same number-aal divide pannum, so decision-ku adha <b>vittudalaam</b>; real probabilities venum-na mattum (normalise panni) thirumba kondu varalaam.</div>`,
    derive: { title: 'From Bayes\' theorem to the MAP rule', steps: [
      ['Bayes\' theorem for one class c and the example x.', R`P(c \mid x) = \frac{P(x \mid c)\,P(c)}{P(x)}`],
      ['The evidence is a sum over all classes, so it does not depend on which c we test.', R`P(x) = \sum_{c'} P(x \mid c')\,P(c')`],
      ['Dividing every candidate by the same positive number keeps their order.', R`a > b \iff \tfrac{a}{P(x)} > \tfrac{b}{P(x)}`],
      ['So the MAP class needs only the numerator.', R`\hat c = \arg\max_c P(x \mid c)\,P(c)`],
      ['To report probabilities, divide each numerator by their total.', R`P(c \mid x) = \frac{P(x\mid c)P(c)}{\sum_{c'} P(x\mid c')P(c')}`]],
      tg: { title: 'Bayes\' theorem-la irundhu MAP rule', steps: [
        'Oru class c, example x-ku Bayes\' theorem.',
        'Evidence ella classes mela sum, so endha c test pannrom nradhai depend pannaadhu.',
        'Ella candidates-ayum same positive number-aal divide panna order maaradhu.',
        'So MAP class-ku numerator mattum podhum.',
        'Probabilities sollanum-na ovvoru numerator-ayum avanga total-aal divide pannunga.'] } },
    help: { say: 'To classify we compare P(x | c) P(c) across the classes. P(x) is common to all, so it only matters when we want the answer as a probability.',
      formula: [[R`\hat c_{MAP} = \arg\max_{c \in C} P(x \mid c)\,P(c)`, L2s('maximum a posteriori class', 'maximum a posteriori class')]],
      steps: [['Two classes here.', R`C = \{\text{Yes}, \text{No}\}`], ['Compute the numerator for each.', R`s_{\text{Yes}} = P(x\mid\text{Yes})\cdot\tfrac{9}{14},\quad s_{\text{No}} = P(x\mid\text{No})\cdot\tfrac{5}{14}`], ['Decide.', R`\hat c = \text{Yes if } s_{\text{Yes}} > s_{\text{No}} \text{ else No}`], ['Probability if needed.', R`P(\text{Yes}\mid x) = \tfrac{s_{\text{Yes}}}{s_{\text{Yes}} + s_{\text{No}}}`]],
      answer: 'Compare P(x | c)·P(c); P(x) only normalises.',
      tg: { say: 'Classify panna classes mela P(x | c) P(c)-a compare pannrom. P(x) ellathukkum common, so answer probability-aa venum-na mattum adhu mukkiyam.',
        steps: ['Inga rendu classes.', 'Ovvonnukkum numerator calculate pannunga.', 'Mudivu pannunga.', 'Venum-na probability.'],
        answer: 'P(x | c)·P(c)-a compare pannunga; P(x) normalise mattum pannum.' } },
    check: { q: 'Why can we drop P(x) when choosing the class?', opts: [['It is the same for every class, so it does not change which one is largest', 'Ella class-kkum same, so edhu periyadhu nradhai maathaadhu'], ['It is always equal to 1', 'Adhu eppovum 1'], ['It is always very small', 'Adhu eppovum romba chinnadhu']], ans: 0,
      why: 'P(x) does not depend on c: every class is divided by the same positive number, so their order (and the argmax) stays the same. It is not 1 in general.', hint: 'Does P(x) contain the letter c?',
      tg: { q: 'Class choose pannum bodhu P(x)-a yen vittudalaam?', why: 'P(x) c-a depend pannaadhu: ella class-um same positive number-aal divide aagum, so order (argmax) maaradhu. General-aa adhu 1 illa.', hint: 'P(x)-la c irukkaa?' } } },

  { k: 'Theory', t: 'Why not estimate P(x₁, …, xₙ | c) directly? Count the numbers', b: `
    <p class="big">To estimate the full likelihood we need one probability for <b>every combination</b> of feature values, in every class.</p>
    <table class="t"><tr><th>Data</th><th>Combinations of x</th><th>Full joint: numbers to estimate</th><th>Naive Bayes: numbers to estimate</th></tr>
      <tr><td>PlayTennis (3 × 3 × 2 × 2 values), 2 classes</td><td>36</td><td>2 × (36 − 1) = <b>70</b></td><td>2 × (2 + 2 + 1 + 1) = <b>12</b></td></tr>
      <tr><td>10 yes/no features, 2 classes</td><td>2<sup>10</sup> = 1024</td><td>2 × 1023 = <b>2046</b></td><td>2 × 10 = <b>20</b></td></tr>
      <tr><td>30 yes/no features, 2 classes</td><td>2<sup>30</sup> ≈ 107 crore</td><td>2 × (2<sup>30</sup> − 1) = <b>2,14,74,83,646</b></td><td>2 × 30 = <b>60</b></td></tr>
      <tr><td>SMS with a 5000-word vocabulary</td><td>2<sup>5000</sup></td><td>impossible</td><td>2 × 5000 = 10,000</td></tr></table>
    <p>With only 14 days we cannot estimate 70 numbers, and most combinations are <b>never seen</b>. Our new day (Sunny, Cool, High, Strong) appears 0 times among the 9 Yes days and 0 times among the 5 No days: the full-joint estimate is 0/9 vs 0/5, and we cannot decide at all.</p>
    <div class="remember">Each combination needs many examples to be counted reliably, so the data needed grows <b>exponentially</b> with the number of features. Naive Bayes needs only one small table per feature: the data needed grows <b>linearly</b>.</div>`,
    tb: `
    <p class="big">Full likelihood estimate panna, ovvoru class-layum feature values-oda <b>ovvoru combination-kkum</b> oru probability venum.</p>
    <table class="t"><tr><th>Data</th><th>x-oda combinations</th><th>Full joint: estimate panna vendiya numbers</th><th>Naive Bayes: estimate panna vendiya numbers</th></tr>
      <tr><td>PlayTennis (3 × 3 × 2 × 2 values), 2 classes</td><td>36</td><td>2 × (36 − 1) = <b>70</b></td><td>2 × (2 + 2 + 1 + 1) = <b>12</b></td></tr>
      <tr><td>10 yes/no features, 2 classes</td><td>2<sup>10</sup> = 1024</td><td>2 × 1023 = <b>2046</b></td><td>2 × 10 = <b>20</b></td></tr>
      <tr><td>30 yes/no features, 2 classes</td><td>2<sup>30</sup> ≈ 107 crore</td><td>2 × (2<sup>30</sup> − 1) = <b>2,14,74,83,646</b></td><td>2 × 30 = <b>60</b></td></tr>
      <tr><td>5000-word vocabulary SMS</td><td>2<sup>5000</sup></td><td>mudiyaadhu</td><td>2 × 5000 = 10,000</td></tr></table>
    <p>14 naatkal vechu 70 numbers estimate panna mudiyaadhu; perumbaalum combinations <b>paakkave illa</b>. Namma pudhu naal (Sunny, Cool, High, Strong) 9 Yes naatkal-la 0 thadava, 5 No naatkal-la 0 thadava: full-joint estimate 0/9 vs 0/5, mudivu panave mudiyaadhu.</p>
    <div class="remember">Ovvoru combination-ayum nambikkaiyaa count panna niraya examples venum, so venum-na data features ennikkai-oda <b>exponential</b>-aa valarum. Naive Bayes-ku feature-ku oru chinna table podhum: data <b>linear</b>-aa valarum.</div>`,
    help: { say: 'The full joint likelihood needs (number of combinations − 1) probabilities per class. The naive version needs (number of values − 1) per feature per class.',
      formula: [[R`|C|\Big(\prod_{i} k_i - 1\Big)\ \text{ vs }\ |C|\sum_i (k_i - 1)`, L2s('full joint vs naive parameter count (kᵢ = values of feature i)', 'full joint vs naive parameter count (kᵢ = feature i values)')]],
      steps: [['Combinations of the PlayTennis features.', R`3 \times 3 \times 2 \times 2 = 36`], ['Full joint, 2 classes (the 36 probabilities of a class add to 1, so 35 are free).', R`2 \times 35 = 70`], ['Naive: free numbers per feature table.', R`(3-1) + (3-1) + (2-1) + (2-1) = 6`], ['Naive, 2 classes.', R`2 \times 6 = 12 \ (+1 \text{ for the prior})`], ['30 binary features.', R`2(2^{30} - 1) = 2\,147\,483\,646 \text{ vs } 60`]],
      answer: '70 vs 12 for PlayTennis; 2,147,483,646 vs 60 for 30 binary features.',
      tg: { say: 'Full joint likelihood-ku class-ku (combinations − 1) probabilities venum. Naive version-ku class-ku, feature-ku (values − 1) podhum.',
        steps: ['PlayTennis features-oda combinations.', 'Full joint, 2 classes (oru class-oda 36 probabilities kootuna 1, so 35 free).', 'Naive: feature table-ku free numbers.', 'Naive, 2 classes.', '30 binary features.'],
        answer: 'PlayTennis-ku 70 vs 12; 30 binary features-ku 2,147,483,646 vs 60.' } },
    check: { q: 'With 20 yes/no features and 2 classes, how many numbers does the Naive Bayes likelihood need?', opts: ['40', ['2 × (2²⁰ − 1)', '2 × (2²⁰ − 1)'], '400'], ans: 0,
      why: 'Each binary feature needs one number per class (P(xᵢ = 1 | c); the other is 1 minus it): 20 × 2 = 40. 2 × (2²⁰ − 1) is the full joint count.', hint: 'One number per feature per class.',
      tg: { q: '20 yes/no features, 2 classes-ku Naive Bayes likelihood-ku evlo numbers venum?', why: 'Ovvoru binary feature-kkum class-ku oru number (P(xᵢ = 1 | c); innonnu 1 kazhichadhu): 20 × 2 = 40. 2 × (2²⁰ − 1) full joint count.', hint: 'Feature-ku, class-ku oru number.' } } },

  { k: 'New word', t: 'Conditional independence: the "naive" assumption', b: `
    ${wordBox('Conditional independence', 'Once you know the class, knowing one feature does not change the chance of another. On a "Yes" day, knowing it was Sunny tells you nothing extra about the wind.', `${T(R`P(x_i \mid x_j, c) = P(x_i \mid c)`)}, so ${T(R`P(x_1,\dots,x_n \mid c) = \prod_{i=1}^{n} P(x_i \mid c)`)}.`, 'It replaces one impossible table with n small tables, one per feature. Training becomes counting; prediction becomes one multiplication per feature.', { plain: 'Class therinjaa, oru feature therinjadhaala innoru feature-oda chance maaradhu. "Yes" naal-la Sunny nu therinjaa wind pathi extra-aa edhuvum theriyaadhu.', ml: 'Oru mudiyaadha table-a n chinna tables-aa (feature-ku onnu) maathudhu. Training counting aagudhu; prediction feature-ku oru multiplication aagudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> what has to be estimated. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> enna estimate pannanum. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="independence"></div>`,
    derive: { title: 'From the chain rule to the naive product', steps: [
      ['The chain rule of probability is always true (no assumption).', R`P(x_1, x_2, \dots, x_n \mid c) = P(x_1 \mid c)\,P(x_2 \mid x_1, c)\cdots P(x_n \mid x_1,\dots,x_{n-1}, c)`],
      ['Naive assumption: given c, each feature ignores the others.', R`P(x_i \mid x_1,\dots,x_{i-1}, c) = P(x_i \mid c)`],
      ['Put it into every factor.', R`P(x_1,\dots,x_n \mid c) = \prod_{i=1}^{n} P(x_i \mid c)`],
      ['Into the MAP rule of the last slide.', R`\hat c_{NB} = \arg\max_c P(c)\prod_{i=1}^{n} P(x_i \mid c)`],
      ['For PlayTennis: four factors per class.', R`P(c)\,P(\text{Out}\mid c)\,P(\text{Temp}\mid c)\,P(\text{Hum}\mid c)\,P(\text{Wind}\mid c)`]],
      tg: { title: 'Chain rule-la irundhu naive product', steps: [
        'Probability chain rule eppovum unmai (assumption illa).',
        'Naive assumption: c therinjaa ovvoru feature-um mathadha kandukkaadhu.',
        'Ovvoru factor-layum podunga.',
        'Poona slide-oda MAP rule-la.',
        'PlayTennis-ku: class-ku naalu factors.'] } },
    help: { say: 'The chain rule writes the joint likelihood as a product of conditionals. Conditional independence chops every conditional down to P(xᵢ | c).',
      words: [['Independent', L2s('P(A, B) = P(A) P(B): one tells nothing about the other', 'P(A, B) = P(A) P(B): onnu innonnu pathi edhuvum sollaadhu')], ['Conditionally independent given c', L2s('P(A, B | c) = P(A | c) P(B | c): independent inside each class', 'P(A, B | c) = P(A | c) P(B | c): ovvoru class-kullayum independent')]],
      formula: [[R`P(x_1,\dots,x_n \mid c) = \prod_{i} P(x_i \mid c)`, L2s('the naive Bayes assumption', 'naive Bayes assumption')]],
      steps: [['Full joint for the new day (Yes): never seen.', R`P(\text{S,C,H,St}\mid\text{Yes}) = \tfrac09`], ['Naive: four seen counts instead.', R`\tfrac29 \cdot \tfrac39 \cdot \tfrac39 \cdot \tfrac39`], ['Value.', R`= \tfrac{54}{6561} = 0.00823`], ['For No.', R`\tfrac35 \cdot \tfrac15 \cdot \tfrac45 \cdot \tfrac35 = \tfrac{36}{625} = 0.0576`]],
      answer: 'P(x | Yes) ≈ 0.00823 and P(x | No) = 0.0576 under the naive assumption.',
      tg: { say: 'Chain rule joint likelihood-a conditionals-oda product-aa ezhudhum. Conditional independence ovvoru conditional-ayum P(xᵢ | c)-aa kuraikkum.',
        steps: ['Pudhu naal full joint (Yes): paakkave illa.', 'Naive: badhilaa naalu paatha counts.', 'Value.', 'No-ku.'],
        answer: 'Naive assumption-la P(x | Yes) ≈ 0.00823, P(x | No) = 0.0576.' } },
    check: { q: 'Conditional independence says: given the class c, …', opts: [['P(Sunny, Strong | c) = P(Sunny | c) · P(Strong | c)', 'P(Sunny, Strong | c) = P(Sunny | c) · P(Strong | c)'], ['P(Sunny | c) = P(Strong | c)', 'P(Sunny | c) = P(Strong | c)'], ['P(Sunny, Strong) = P(Sunny) + P(Strong)', 'P(Sunny, Strong) = P(Sunny) + P(Strong)']], ans: 0,
      why: 'Independence inside each class means the joint probability of two features given c is the product of their separate probabilities given c.', hint: 'Independence turns "and" into a product.',
      tg: { q: 'Conditional independence sollradhu: class c therinjaa, …', why: 'Ovvoru class-kullayum independence na, c therinjaa rendu features-oda joint probability avanga thani probabilities-oda product.', hint: 'Independence "and"-a product-aa maathum.' } } },

  { k: 'The algorithm', t: 'The Naive Bayes classifier: train by counting, predict by multiplying', b: `
    <div class="fbox big">${T(R`\hat c_{NB} = \arg\max_{c} \; P(c)\prod_{i=1}^{n} P(x_i \mid c)`)}</div>
    ${PSEUDO_EN}
    <table class="t"><tr><th>Step</th><th>Cost</th><th>Comment</th></tr>
      <tr><td>Train (lines 1–3)</td><td>one pass over the data: O(N · n)</td><td>no search, no iterations, no gradient: just counting</td></tr>
      <tr><td>Predict (lines 4–7)</td><td>O(|C| · n) per example</td><td>a few multiplications; very fast</td></tr>
      <tr><td>Normalise (line 8)</td><td>O(|C|)</td><td>only if you need probabilities, not just the class</td></tr></table>`,
    tb: `
    <div class="fbox big">${T(R`\hat c_{NB} = \arg\max_{c} \; P(c)\prod_{i=1}^{n} P(x_i \mid c)`)}</div>
    ${PSEUDO_TG}
    <table class="t"><tr><th>Step</th><th>Cost</th><th>Comment</th></tr>
      <tr><td>Train (lines 1–3)</td><td>data mela oru pass: O(N · n)</td><td>search illa, iterations illa, gradient illa: verum counting</td></tr>
      <tr><td>Predict (lines 4–7)</td><td>example-ku O(|C| · n)</td><td>konjam multiplications; romba fast</td></tr>
      <tr><td>Normalise (line 8)</td><td>O(|C|)</td><td>class mattum illaama probabilities venum-na mattum</td></tr></table>`,
    help: { say: 'Training fills small frequency tables. Prediction looks up one entry per feature in each class table and multiplies them with the prior.',
      words: [['Eager learner', L2s('builds its model (the tables) at training time', 'training time-laye model (tables) kattum')], ['Generative model', L2s('models how each class produces features: P(x | c) P(c)', 'ovvoru class features-a epdi undaakkudhu nu model pannum: P(x | c) P(c)')]],
      steps: [['Table sizes for PlayTennis: entries per class.', R`3 + 3 + 2 + 2 = 10`], ['Both classes plus priors.', R`2 \times 10 + 2 = 22 \text{ stored counts}`], ['Prediction for one day: multiplications per class.', R`4 \ (\text{one per feature})`], ['Classes compared.', R`2 \Rightarrow 8 \text{ multiplications in all}`]],
      answer: 'Train = fill 22 counts in one pass; predict = 4 multiplications per class.',
      tg: { say: 'Training chinna frequency tables-a fill pannum. Prediction ovvoru class table-layum feature-ku oru entry paarthu prior-oda multiply pannum.',
        steps: ['PlayTennis table sizes: class-ku entries.', 'Rendu classes + priors.', 'Oru naal prediction: class-ku multiplications.', 'Compare aagura classes.'],
        answer: 'Train = oru pass-la 22 counts fill; predict = class-ku 4 multiplications.' } },
    check: { q: 'What does Naive Bayes do at training time?', opts: [['Counts classes and (feature value, class) pairs', 'Classes-ayum (feature value, class) pairs-ayum count pannum'], ['Searches for the best tree split', 'Best tree split-a thedum'], ['Runs gradient descent for many epochs', 'Niraya epochs gradient descent run pannum']], ans: 0,
      why: 'All its parameters are relative frequencies, so one pass of counting is the whole training.', hint: 'Every probability in the formula is a count ÷ count.',
      tg: { q: 'Training time-la Naive Bayes enna pannum?', why: 'Adhoda ella parameters-um relative frequencies, so oru pass counting dhaan mottha training.', hint: 'Formula-la ovvoru probability-um count ÷ count.' } } },

  { k: 'Worked example', t: 'Step 1: the frequency tables of PlayTennis', b: `
    <p>Count every feature value inside each class (the 9 Yes days and the 5 No days). Each count ÷ class size is a likelihood.</p>
    ${FREQ_TABLE(true)}
    <div class="remember">Check yourself: in every small table, each column adds up to its class size (Outlook Yes: 2 + 4 + 3 = 9; No: 3 + 0 + 2 = 5). Notice the red <b>0</b>: Overcast never happened on a No day. We will meet it again on slide 9.</div>`,
    tb: `
    <p>Ovvoru class-kullayum (9 Yes naatkal, 5 No naatkal) ovvoru feature value-ayum count pannunga. Ovvoru count ÷ class size = oru likelihood.</p>
    ${FREQ_TABLE(false)}
    <div class="remember">Neengale check pannunga: ovvoru chinna table-layum ovvoru column kootuna class size varum (Outlook Yes: 2 + 4 + 3 = 9; No: 3 + 0 + 2 = 5). Red <b>0</b>-a gavaninga: No naal-la Overcast nadakkave illa. Slide 9-la adha thirumba paarpom.</div>`,
    help: { say: 'Each small table has one row per value and one column per class. Divide by the class total (9 or 5), never by 14.',
      steps: [['Outlook | Yes: Sunny D9 D11, Overcast D3 D7 D12 D13, Rain D4 D5 D10.', R`2,\ 4,\ 3 \;(\text{sum } 9)`], ['Outlook | No: Sunny D1 D2 D8, Rain D6 D14.', R`3,\ 0,\ 2 \;(\text{sum } 5)`], ['Temperature | Yes and | No.', R`\text{Hot } 2, 2;\ \text{Mild } 4, 2;\ \text{Cool } 3, 1`], ['Humidity.', R`\text{High } 3, 4;\ \text{Normal } 6, 1`], ['Wind.', R`\text{Weak } 6, 2;\ \text{Strong } 3, 3`]],
      answer: 'All four tables, each column summing to 9 (Yes) or 5 (No).',
      tg: { say: 'Ovvoru chinna table-layum value-ku oru row, class-ku oru column. Class total-aal (9 illa 5) divide pannunga, 14-aal eppovum illa.',
        steps: ['Outlook | Yes: Sunny D9 D11, Overcast D3 D7 D12 D13, Rain D4 D5 D10.', 'Outlook | No: Sunny D1 D2 D8, Rain D6 D14.', 'Temperature | Yes, | No.', 'Humidity.', 'Wind.'],
        answer: 'Naalu tables-um, ovvoru column-um 9 (Yes) illa 5 (No)-ku koodum.' } } },

  { k: 'Worked example', t: 'Step 2: the new day Sunny, Cool, High, Strong', b: `
    <p>${L2s('Multiply the prior by the four matching likelihoods, once for Yes and once for No, then compare.', 'Prior-a naalu match aagura likelihoods-oda multiply pannunga, Yes-kku oru thadava, No-kku oru thadava, appuram compare.')}</p>
    <div class="pickrow" style="align-items:flex-start">${FAC(RUN0[0], true)}${FAC(RUN0[1], true)}</div>
    <div class="fbox">${T(R`P(\text{Yes}\mid x) = \frac{0.0053}{0.0053 + 0.0206} = 0.205, \qquad P(\text{No}\mid x) = \frac{0.0206}{0.0053 + 0.0206} = 0.795`)}</div>
    <p class="stepinfo" style="margin:10px 0">${L2s('The animation builds both scores factor by factor and shows the rows of the table used for each count.', 'Animation rendu scores-ayum factor factor-aa kattum, ovvoru count-kkum use aagura table rows-ayum kaattum.')}</p>
    <div class="anim" data-anim="tennis"></div>`,
    help: { say: 'Score(Yes) = 9/14 × 2/9 × 3/9 × 3/9 × 3/9 = 0.0053 and score(No) = 5/14 × 3/5 × 1/5 × 4/5 × 3/5 = 0.0206. No wins; normalised, P(No | x) = 0.795.',
      symbols: [[T(R`s_{\text{Yes}}`), L2s('unnormalised score of Yes', 'Yes-oda normalise pannaadha score'), '0.005291'], [T(R`s_{\text{No}}`), L2s('unnormalised score of No', 'No-oda normalise pannaadha score'), '0.020571'], [T(R`P(\text{No}\mid x)`), L2s('posterior after normalising', 'normalise panna posterior'), '0.795']],
      steps: [['Yes: prior and four likelihoods.', R`\tfrac{9}{14}\cdot\tfrac29\cdot\tfrac39\cdot\tfrac39\cdot\tfrac39`], ['Value.', R`0.6429 \times 0.2222 \times 0.3333^3 = 0.005291 \approx 0.0053`], ['No.', R`\tfrac{5}{14}\cdot\tfrac35\cdot\tfrac15\cdot\tfrac45\cdot\tfrac35 = 0.3571 \times 0.0576 = 0.020571 \approx 0.0206`], ['Decision.', R`0.0206 > 0.0053 \Rightarrow \text{PlayTennis = No}`], ['Normalise.', R`\tfrac{0.020571}{0.025862} = 0.795,\quad \tfrac{0.005291}{0.025862} = 0.205`]],
      answer: 'No: score 0.0206 vs 0.0053, P(No | x) = 0.795 (79.5%).',
      tg: { say: 'Score(Yes) = 9/14 × 2/9 × 3/9 × 3/9 × 3/9 = 0.0053, score(No) = 5/14 × 3/5 × 1/5 × 4/5 × 3/5 = 0.0206. No jeyikkum; normalise panna P(No | x) = 0.795.',
        steps: ['Yes: prior, naalu likelihoods.', 'Value.', 'No.', 'Mudivu.', 'Normalise.'],
        answer: 'No: score 0.0206 vs 0.0053, P(No | x) = 0.795 (79.5%).' } },
    check: { q: 'Score(Yes) = 0.0053 and score(No) = 0.0206. What is P(Yes | x)?', opts: ['0.205', '0.0053', '0.257'], ans: 0,
      why: 'The scores are not probabilities yet; divide by their sum: 0.0053 ÷ (0.0053 + 0.0206) = 0.205.', hint: 'Normalise: divide by the total of the two scores.',
      tg: { q: 'Score(Yes) = 0.0053, score(No) = 0.0206. P(Yes | x) enna?', why: 'Scores innum probabilities illa; avanga sum-aal divide pannunga: 0.0053 ÷ (0.0053 + 0.0206) = 0.205.', hint: 'Normalise: rendu scores total-aal divide.' } } },

  { k: 'New word', t: 'The zero-frequency problem and Laplace smoothing', b: `
    ${wordBox('Laplace (add-one) smoothing', 'Pretend you saw every value α more times (usually α = 1) in every class. Then no value is ever "impossible" just because a small sample missed it.', `${T(R`P(x_i = v \mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k_i}`)}, ${T('k_i')} = number of values of feature i. m-estimate: ${T(R`\frac{N_{v,c} + m\,p}{N_c + m}`)}.`, 'One zero count multiplies the whole score of a class to 0, whatever the other features say. Smoothing keeps that class alive and makes the probabilities less over-confident.', { plain: 'Ovvoru class-layum ovvoru value-vum α thadava extra-aa paathadhaa nenachukkonga (perumbaalum α = 1). Appo chinna sample miss pannadhaala mattum endha value-vum "impossible" aagaadhu.', ml: 'Oru zero count, matha features enna sonnaalum, oru class-oda mottha score-a 0 aakkidum. Smoothing andha class-a uyiroda vechu, probabilities-a over-confident illaama pannum.' })}
    <p>${L2s('New day: <b>Overcast, Cool, High, Strong</b>. Without smoothing P(Overcast | No) = 0/5 = 0, so score(No) = 0 and P(Yes | x) = 1.00, a certainty built on one missing count. With α = 1: P(Overcast | No) = (0 + 1)/(5 + 3) = 0.125, score(No) = 0.00456, score(Yes) = 0.01181, P(Yes | x) = <b>0.722</b>.', 'Pudhu naal: <b>Overcast, Cool, High, Strong</b>. Smoothing illaama P(Overcast | No) = 0/5 = 0, so score(No) = 0, P(Yes | x) = 1.00: oru missing count mela katna certainty. α = 1-oda: P(Overcast | No) = (0 + 1)/(5 + 3) = 0.125, score(No) = 0.00456, score(Yes) = 0.01181, P(Yes | x) = <b>0.722</b>.')}</p>
    <div class="anim" data-anim="laplace"></div>`,
    help: { say: 'Add α to every count and α·k to every class total, where k is the number of values of that feature. The smoothed probabilities of one feature still add up to 1.',
      words: [['Zero-frequency problem', L2s('a value never seen with a class gets probability 0 and kills the whole product', 'oru class-oda paakkaadha value-ku probability 0, mottha product-ayum kollum')], ['Laplace smoothing', L2s('add α = 1 to every count', 'ovvoru count-kkum α = 1 add')], ['m-estimate', L2s('add m virtual examples spread by a prior guess p; with p = 1/k and m = k it equals Laplace', 'prior guess p-padi parappina m virtual examples add; p = 1/k, m = k-na adhu Laplace')]],
      formula: [[R`\hat P(v \mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k}`, L2s('additive (Laplace) smoothing', 'additive (Laplace) smoothing')], [R`\hat P(v \mid c) = \frac{N_{v,c} + m p}{N_c + m}`, L2s('m-estimate (Mitchell)', 'm-estimate (Mitchell)')]],
      steps: [['Outlook has k = 3 values. Smoothed Outlook | No.', R`\tfrac{3+1}{8},\ \tfrac{0+1}{8},\ \tfrac{2+1}{8} = 0.5,\ 0.125,\ 0.375 \;(\text{sum } 1)`], ['Other No factors (Temperature k = 3, Humidity and Wind k = 2).', R`P(\text{Cool}\mid\text{No}) = \tfrac{2}{8},\ P(\text{High}\mid\text{No}) = \tfrac57,\ P(\text{Strong}\mid\text{No}) = \tfrac47`], ['Score No.', R`\tfrac{5}{14}\cdot\tfrac18\cdot\tfrac28\cdot\tfrac57\cdot\tfrac47 = 0.004555`], ['Score Yes.', R`\tfrac{9}{14}\cdot\tfrac{5}{12}\cdot\tfrac{4}{12}\cdot\tfrac{4}{11}\cdot\tfrac{4}{11} = 0.011806`], ['Normalise.', R`P(\text{Yes}\mid x) = \tfrac{0.011806}{0.016361} = 0.722`]],
      answer: 'With α = 1: P(Yes | Overcast, Cool, High, Strong) = 0.722 instead of a false 1.00.',
      tg: { say: 'Ovvoru count-kkum α, ovvoru class total-kkum α·k add pannunga; k = andha feature-oda values ennikkai. Oru feature-oda smoothed probabilities kootuna innum 1 dhaan.',
        steps: ['Outlook-ku k = 3 values. Smoothed Outlook | No.', 'Matha No factors (Temperature k = 3, Humidity, Wind k = 2).', 'Score No.', 'Score Yes.', 'Normalise.'],
        answer: 'α = 1-oda: P(Yes | Overcast, Cool, High, Strong) = 0.722, poi-yaana 1.00 illa.' } },
    check: { q: 'With Laplace smoothing (α = 1), what is P(Overcast | No)? (No has 5 days; Outlook has 3 values; Overcast never occurs on a No day.)', opts: ['1/8', '1/6', '0'], ans: 0,
      why: '(0 + 1) / (5 + 1 × 3) = 1/8 = 0.125. The denominator adds α once for each of the 3 Outlook values.', hint: 'Add α to the count and α·k to the class total.',
      tg: { q: 'Laplace smoothing (α = 1)-oda P(Overcast | No) enna? (No-ku 5 naatkal; Outlook-ku 3 values; No naal-la Overcast varave illa.)', why: '(0 + 1) / (5 + 1 × 3) = 1/8 = 0.125. Denominator 3 Outlook values-kkum ovvoru α add pannum.', hint: 'Count-kku α, class total-kku α·k add pannunga.' } } },

  { k: 'Theory', t: 'Underflow: add log-probabilities instead of multiplying', b: `
    <p class="big">A spam filter multiplies hundreds of word probabilities like 0.001. A computer number (float64) cannot go below about ${T(R`5 \times 10^{-324}`)}; anything smaller becomes exactly <b>0</b> (underflow), and then every class has score 0.</p>
    <div class="fbox">${T(R`\log\Big(P(c)\prod_i P(x_i \mid c)\Big) = \log P(c) + \sum_i \log P(x_i \mid c)`)}</div>
    <table class="t"><tr><th>Example</th><th>Product</th><th>Sum of logs (ln)</th></tr>
      <tr><td>New day, Yes</td><td>0.005291</td><td>ln(9/14) + ln(2/9) + 3 ln(3/9) = <b>−5.242</b></td></tr>
      <tr><td>New day, No</td><td>0.020571</td><td>ln(5/14) + ln(3/5) + ln(1/5) + ln(4/5) + ln(3/5) = <b>−3.884</b></td></tr>
      <tr><td>1000 words, each p = 0.001</td><td>10<sup>−3000</sup> → <b style="color:var(--red)">0.0</b> (underflow)</td><td>1000 × ln(0.001) = <b>−6907.76</b> (no problem)</td></tr></table>
    <p><b>Back to probabilities (log-sum-exp trick):</b> subtract the largest log first, then exponentiate: ${T(R`m = \max_c s_c,\ \ P(c\mid x) = \frac{e^{s_c - m}}{\sum_{c'} e^{s_{c'} - m}}`)}. For the new day: ${T(R`e^{-5.242 + 3.884} = e^{-1.358} = 0.257`)}, so ${T(R`P(\text{No}\mid x) = \frac{1}{1 + 0.257} = 0.795`)}.</p>
    <div class="remember">log is increasing, so the class with the biggest log-score is the class with the biggest score: the decision never changes. Logs turn tiny products into ordinary negative numbers that add safely.</div>`,
    tb: `
    <p class="big">Spam filter 0.001 maadhiri nooru kanakkula word probabilities-a multiply pannum. Computer number (float64) kittatthatta ${T(R`5 \times 10^{-324}`)}-ku keezha poga mudiyaadhu; adha vida chinnadhu sariyaa <b>0</b> aagidum (underflow), appo ella class-kkum score 0.</p>
    <div class="fbox">${T(R`\log\Big(P(c)\prod_i P(x_i \mid c)\Big) = \log P(c) + \sum_i \log P(x_i \mid c)`)}</div>
    <table class="t"><tr><th>Example</th><th>Product</th><th>Logs sum (ln)</th></tr>
      <tr><td>Pudhu naal, Yes</td><td>0.005291</td><td>ln(9/14) + ln(2/9) + 3 ln(3/9) = <b>−5.242</b></td></tr>
      <tr><td>Pudhu naal, No</td><td>0.020571</td><td>ln(5/14) + ln(3/5) + ln(1/5) + ln(4/5) + ln(3/5) = <b>−3.884</b></td></tr>
      <tr><td>1000 words, ovvonnum p = 0.001</td><td>10<sup>−3000</sup> → <b style="color:var(--red)">0.0</b> (underflow)</td><td>1000 × ln(0.001) = <b>−6907.76</b> (problem illa)</td></tr></table>
    <p><b>Thirumba probabilities-ku (log-sum-exp trick):</b> modhalla periya log-a kazhichu, appuram exponentiate: ${T(R`m = \max_c s_c,\ \ P(c\mid x) = \frac{e^{s_c - m}}{\sum_{c'} e^{s_{c'} - m}}`)}. Pudhu naal-ku: ${T(R`e^{-5.242 + 3.884} = e^{-1.358} = 0.257`)}, so ${T(R`P(\text{No}\mid x) = \frac{1}{1 + 0.257} = 0.795`)}.</p>
    <div class="remember">log increasing function, so periya log-score irukura class dhaan periya score irukura class: decision maaradhu. Logs chinna products-a saadhaarana negative numbers-aa maathum; avanga safe-aa add aagum.</div>`,
    help: { say: 'Replace the product by a sum of natural logs. Compare the sums directly; to get probabilities, subtract the largest sum, exponentiate and normalise.',
      words: [['Underflow', L2s('a result too small for the computer becomes 0', 'computer-ku romba chinna result 0 aagidum')], ['Log-sum-exp', L2s('normalise log-scores safely by subtracting the maximum first', 'modhalla maximum-a kazhichu log-scores-a safe-aa normalise pannradhu')]],
      formula: [[R`\log \prod_i p_i = \sum_i \log p_i`, L2s('log of a product = sum of logs', 'product-oda log = logs-oda sum')]],
      steps: [['Yes log-score.', R`\ln\tfrac{9}{14} + \ln\tfrac29 + 3\ln\tfrac13 = -0.442 - 1.504 - 3.296 = -5.242`], ['No log-score.', R`\ln\tfrac{5}{14} + \ln\tfrac35 + \ln\tfrac15 + \ln\tfrac45 + \ln\tfrac35 = -3.884`], ['Largest is No.', R`m = -3.884`], ['Shift and exponentiate.', R`e^{-5.242+3.884} = 0.257,\quad e^{0} = 1`], ['Normalise.', R`P(\text{No}\mid x) = \tfrac{1}{1.257} = 0.795`]],
      answer: 'Log-scores −5.242 (Yes) and −3.884 (No); same decision No, P(No | x) = 0.795.',
      tg: { say: 'Product-ku badhila natural logs-oda sum. Sums-a nera compare pannunga; probabilities venum-na periya sum-a kazhichu, exponentiate panni normalise pannunga.',
        steps: ['Yes log-score.', 'No log-score.', 'Periyadhu No.', 'Shift panni exponentiate.', 'Normalise.'],
        answer: 'Log-scores −5.242 (Yes), −3.884 (No); adhe decision No, P(No | x) = 0.795.' } },
    check: { q: 'Two log-scores are −1000 and −1001. What is the probability of the first class?', opts: ['0.731', '0.500', ['Cannot be computed (e^−1000 = 0)', 'Calculate panna mudiyaadhu (e^−1000 = 0)']], ans: 0,
      why: 'Subtract the maximum: e^0 = 1 and e^−1 = 0.368, so 1 / 1.368 = 0.731. Exponentiating −1000 directly underflows, which is why we shift first.', hint: 'Only the difference of the log-scores matters.',
      tg: { q: 'Rendu log-scores −1000, −1001. First class-oda probability enna?', why: 'Maximum-a kazhinga: e^0 = 1, e^−1 = 0.368, so 1 / 1.368 = 0.731. −1000-a nera exponentiate panna underflow; adhanaala dhaan modhalla shift.', hint: 'Log-scores-oda difference mattum dhaan mukkiyam.' } } },

  { k: 'New word', t: 'Gaussian Naive Bayes: numeric features', b: `
    ${wordBox('Gaussian Naive Bayes', 'For a number like temperature we cannot count "66 °F" (it may never repeat). Instead we fit a bell curve to each class and read its height at the new value.', `${T(R`P(x_i \mid c) \to \mathcal N(x_i;\mu_{ic},\sigma^2_{ic}) = \frac{1}{\sqrt{2\pi\sigma^2_{ic}}}\,e^{-\frac{(x_i-\mu_{ic})^2}{2\sigma^2_{ic}}}`)}`, 'Training = a mean and a variance per feature per class. Categorical and numeric features can be mixed in one product.', { plain: 'Temperature maadhiri number-a "66 °F" nu count panna mudiyaadhu (thirumba varaama irukkalaam). Badhilaa ovvoru class-kkum oru bell curve fit panni, pudhu value-la adhoda uyaram paakkrom.', ml: 'Training = feature-ku, class-ku oru mean, oru variance. Categorical, numeric features rendaiyum oru product-la kalakkalaam.' })}
    <p>${L2s('Same 14 days with numbers (Witten & Frank): Temperature | Yes: μ = 73, σ² = 38 (σ = 6.16); | No: μ = 74.6, σ² = 62.3 (σ = 7.89). Humidity | Yes: μ = 79.1, σ² = 104.4; | No: μ = 86.2, σ² = 94.7. New day: <b>Sunny, 66 °F, humidity 90, Strong wind</b>.', 'Adhe 14 naatkal numbers-oda (Witten & Frank): Temperature | Yes: μ = 73, σ² = 38 (σ = 6.16); | No: μ = 74.6, σ² = 62.3 (σ = 7.89). Humidity | Yes: μ = 79.1, σ² = 104.4; | No: μ = 86.2, σ² = 94.7. Pudhu naal: <b>Sunny, 66 °F, humidity 90, Strong wind</b>.')}</p>
    <div class="anim" data-anim="gauss"></div>`,
    help: { say: 'Compute the class mean and (sample) variance of each numeric feature, plug the new value into the normal density, and use that density as the likelihood factor.',
      words: [['Mean μ', L2s('average of the feature over the rows of one class', 'oru class rows-la feature-oda average')], ['Variance σ²', L2s('average squared distance from the mean (here ÷ (n − 1))', 'mean-la irundhu squared distance average (inga ÷ (n − 1))')], ['Density', L2s('height of the bell curve; not a probability, but a fair "how typical" score', 'bell curve-oda uyaram; probability illa, aana "evlo typical" nu nalla score')]],
      formula: [[R`f(x) = \frac{1}{\sqrt{2\pi\sigma^2}} e^{-(x-\mu)^2 / (2\sigma^2)}`, L2s('normal (Gaussian) density', 'normal (Gaussian) density')]],
      steps: [['Temperature | Yes: 83, 70, 68, 64, 69, 75, 75, 72, 81.', R`\mu = \tfrac{657}{9} = 73,\quad \sigma^2 = \tfrac{304}{8} = 38`], ['Density at 66.', R`f(66\mid\text{Yes}) = \tfrac{1}{\sqrt{2\pi \cdot 38}} e^{-49/76} = 0.0647 \times 0.5248 = 0.0340`], ['The other three densities.', R`f(66\mid\text{No}) = 0.0279,\ f(90\mid\text{Yes}) = 0.0221,\ f(90\mid\text{No}) = 0.0380`], ['Scores (Outlook and Wind are counted as before).', R`s_Y = \tfrac{9}{14}\cdot\tfrac29\cdot0.0340\cdot0.0221\cdot\tfrac39 = 3.58\times10^{-5},\ s_N = \tfrac{5}{14}\cdot\tfrac35\cdot0.0279\cdot0.0380\cdot\tfrac35 = 1.36\times10^{-4}`], ['Normalise.', R`P(\text{Yes}\mid x) = \tfrac{3.58}{3.58 + 13.63} = 0.208`]],
      answer: 'Gaussian NB: P(Yes | x) = 0.208, P(No | x) = 0.792: the day is No. (Some books print f(66 | No) = 0.0221 and get 25% / 75%; the correct density is 0.0279.)',
      tg: { say: 'Ovvoru numeric feature-kkum class mean, (sample) variance kandupidichu, pudhu value-a normal density-la pottu, andha density-a likelihood factor-aa use pannunga.',
        steps: ['Temperature | Yes: 83, 70, 68, 64, 69, 75, 75, 72, 81.', '66-la density.', 'Matha moonu densities.', 'Scores (Outlook, Wind munnaadi maadhiri count).', 'Normalise.'],
        answer: 'Gaussian NB: P(Yes | x) = 0.208, P(No | x) = 0.792: andha naal No. (Sila books f(66 | No) = 0.0221 nu print panni 25% / 75% varum; correct density 0.0279.)' } },
    check: { q: 'In Gaussian NB, what is stored for a numeric feature after training?', opts: [['A mean and a variance for each class', 'Ovvoru class-kkum oru mean, oru variance'], ['A count for every possible number', 'Ovvoru possible number-kkum oru count'], ['One mean for the whole data set', 'Mottha data-kku oru mean']], ans: 0,
      why: 'Each class gets its own bell curve, described by μ and σ² of that feature on the rows of that class.', hint: 'Two numbers fix a bell curve. How many curves per feature?',
      tg: { q: 'Gaussian NB-la training-ku appuram numeric feature-ku enna store aagum?', why: 'Ovvoru class-kkum thani bell curve, andha class rows-la feature-oda μ, σ² vechu.', hint: 'Rendu numbers oru bell curve-a fix pannum. Feature-ku evlo curves?' } } },

  { k: 'New word', t: 'Multinomial Naive Bayes for text: the bag of words', b: `
    ${wordBox('Bag of words', 'Forget the order of the words; keep only how many times each word appears. "win free cash now" becomes {win: 1, free: 1, cash: 1, now: 1}.', `${T(R`P(w \mid c) = \frac{\text{count}(w, c) + \alpha}{N_c + \alpha |V|}`)}, ${T(R`\text{score}(c) = P(c)\prod_{w \in \text{msg}} P(w \mid c)^{n_w}`)}`, 'Every word position is one "feature" with |V| possible values. Multinomial NB is the classic text classifier (spam, news topic, sentiment).', { plain: 'Words-oda order-a marandhudunga; ovvoru word-um evlo thadava varudhu nu mattum vechukkonga. "win free cash now" → {win: 1, free: 1, cash: 1, now: 1}.', ml: 'Ovvoru word position-um |V| possible values irukura oru "feature". Multinomial NB classic text classifier (spam, news topic, sentiment).' })}
    <table class="t mini"><tr><th>#</th><th>Training SMS</th><th>Class</th></tr>${SMS.map(([m, c], i) => `<tr><td>${i + 1}</td><td>${m}</td><td><b style="color:${c === 'spam' ? 'var(--red)' : 'var(--acc)'}">${c}</b></td></tr>`).join('')}</table>
    <p>${L2s(`Vocabulary |V| = ${VOC.length} words. Spam has N<sub>spam</sub> = ${NW.spam} word tokens, ham has N<sub>ham</sub> = ${NW.ham}. Test message: <b>"free cash now"</b>.`, `Vocabulary |V| = ${VOC.length} words. Spam-la N<sub>spam</sub> = ${NW.spam} word tokens, ham-la N<sub>ham</sub> = ${NW.ham}. Test message: <b>"free cash now"</b>.`)}</p>
    <table class="t mini"><tr><th>word</th><th>count in spam</th><th>P(w | spam) = (n+1)/29</th><th>count in ham</th><th>P(w | ham) = (n+1)/33</th></tr>${['free', 'cash', 'now'].map(w => `<tr><td>${w}</td><td>${WC.spam[w] || 0}</td><td>${(WC.spam[w] || 0) + 1}/29 = ${f4(pw(w, 'spam'))}</td><td>${WC.ham[w] || 0}</td><td>${(WC.ham[w] || 0) + 1}/33 = ${f4(pw(w, 'ham'))}</td></tr>`).join('')}</table>
    <div class="fbox">${T(R`s_{\text{spam}} = \tfrac37\cdot\tfrac{3}{29}\cdot\tfrac{3}{29}\cdot\tfrac{3}{29} = 0.000474,\quad s_{\text{ham}} = \tfrac47\cdot\tfrac{2}{33}\cdot\tfrac{1}{33}\cdot\tfrac{3}{33} = 0.0000954,\quad P(\text{spam}\mid\text{msg}) = 0.833`)}</div>`,
    tb: `
    ${wordBox('Bag of words', 'Forget the order of the words; keep only how many times each word appears. "win free cash now" becomes {win: 1, free: 1, cash: 1, now: 1}.', `${T(R`P(w \mid c) = \frac{\text{count}(w, c) + \alpha}{N_c + \alpha |V|}`)}, ${T(R`\text{score}(c) = P(c)\prod_{w \in \text{msg}} P(w \mid c)^{n_w}`)}`, 'Every word position is one "feature" with |V| possible values. Multinomial NB is the classic text classifier (spam, news topic, sentiment).', { plain: 'Words-oda order-a marandhudunga; ovvoru word-um evlo thadava varudhu nu mattum vechukkonga. "win free cash now" → {win: 1, free: 1, cash: 1, now: 1}.', ml: 'Ovvoru word position-um |V| possible values irukura oru "feature". Multinomial NB classic text classifier (spam, news topic, sentiment).' })}
    <table class="t mini"><tr><th>#</th><th>Training SMS</th><th>Class</th></tr>${SMS.map(([m, c], i) => `<tr><td>${i + 1}</td><td>${m}</td><td><b style="color:${c === 'spam' ? 'var(--red)' : 'var(--acc)'}">${c}</b></td></tr>`).join('')}</table>
    <p>Vocabulary |V| = ${VOC.length} words. Spam-la N<sub>spam</sub> = ${NW.spam} word tokens, ham-la N<sub>ham</sub> = ${NW.ham}. Test message: <b>"free cash now"</b>.</p>
    <table class="t mini"><tr><th>word</th><th>spam-la count</th><th>P(w | spam) = (n+1)/29</th><th>ham-la count</th><th>P(w | ham) = (n+1)/33</th></tr>${['free', 'cash', 'now'].map(w => `<tr><td>${w}</td><td>${WC.spam[w] || 0}</td><td>${(WC.spam[w] || 0) + 1}/29 = ${f4(pw(w, 'spam'))}</td><td>${WC.ham[w] || 0}</td><td>${(WC.ham[w] || 0) + 1}/33 = ${f4(pw(w, 'ham'))}</td></tr>`).join('')}</table>
    <div class="fbox">${T(R`s_{\text{spam}} = \tfrac37\cdot\tfrac{3}{29}\cdot\tfrac{3}{29}\cdot\tfrac{3}{29} = 0.000474,\quad s_{\text{ham}} = \tfrac47\cdot\tfrac{2}{33}\cdot\tfrac{1}{33}\cdot\tfrac{3}{33} = 0.0000954,\quad P(\text{spam}\mid\text{msg}) = 0.833`)}</div>`,
    help: { say: 'Count every word in every class, add 1 to every count (and |V| to every total), then multiply the probabilities of the words of the message, with the prior.',
      words: [['Vocabulary V', L2s('all different words seen in training', 'training-la paatha ella vera vera words')], ['Token', L2s('one occurrence of a word', 'oru word-oda oru occurrence')], ['N_c', L2s('total word tokens in the messages of class c', 'class c messages-la mottha word tokens')]],
      formula: [[R`P(w \mid c) = \frac{n_{w,c} + 1}{N_c + |V|}`, L2s('Laplace-smoothed word likelihood', 'Laplace-smoothed word likelihood')]],
      steps: [['Sizes.', R`|V| = 18,\ N_{\text{spam}} = 11,\ N_{\text{ham}} = 15`], ['Spam likelihoods: free, cash, now each appear 2 times in spam.', R`\tfrac{2+1}{11+18} = \tfrac{3}{29} = 0.1034`], ['Ham likelihoods: free 1, cash 0, now 2.', R`\tfrac{2}{33} = 0.0606,\ \tfrac{1}{33} = 0.0303,\ \tfrac{3}{33} = 0.0909`], ['Scores.', R`s_{\text{spam}} = 0.4286 \times 0.001107 = 0.000474,\quad s_{\text{ham}} = 0.5714 \times 0.000167 = 0.0000954`], ['Normalise.', R`\tfrac{0.000474}{0.000474 + 0.0000954} = 0.833`]],
      answer: '"free cash now" → spam, P = 0.833.',
      tg: { say: 'Ovvoru class-layum ovvoru word-ayum count panni, ovvoru count-kkum 1 (ovvoru total-kkum |V|) add panni, message words-oda probabilities-a prior-oda multiply pannunga.',
        steps: ['Sizes.', 'Spam likelihoods: free, cash, now spam-la ovvonnum 2 thadava.', 'Ham likelihoods: free 1, cash 0, now 2.', 'Scores.', 'Normalise.'],
        answer: '"free cash now" → spam, P = 0.833.' } },
    check: { q: 'In this training set, P(cash | ham) with add-one smoothing is …', opts: ['1/33', '0', '1/15'], ans: 0,
      why: '"cash" never appears in ham: (0 + 1) / (15 + 18) = 1/33. Without smoothing it would be 0 and "cash" alone would make every message spam.', hint: 'Denominator = ham tokens + vocabulary size.',
      tg: { q: 'Indha training set-la add-one smoothing-oda P(cash | ham) …', why: '"cash" ham-la varave illa: (0 + 1) / (15 + 18) = 1/33. Smoothing illa-na 0, "cash" mattume ella message-ayum spam aakkidum.', hint: 'Denominator = ham tokens + vocabulary size.' } } },

  { k: 'Theory', t: 'Four flavours of Naive Bayes (and Bernoulli NB)', b: `
    <table class="t"><tr><th>Flavour</th><th>Feature type</th><th>P(xᵢ | c)</th><th>scikit-learn</th><th>Typical use</th></tr>
      <tr><td><b>Categorical</b></td><td>categories (Sunny / Rain)</td><td>${T(R`\frac{N_{v,c}+\alpha}{N_c+\alpha k_i}`)}</td><td><code>CategoricalNB</code></td><td>PlayTennis, survey answers</td></tr>
      <tr><td><b>Gaussian</b></td><td>real numbers</td><td>${T(R`\mathcal N(x_i;\mu_{ic},\sigma^2_{ic})`)}</td><td><code>GaussianNB</code></td><td>sensor readings, iris flowers</td></tr>
      <tr><td><b>Multinomial</b></td><td>counts (word counts)</td><td>${T(R`\left(\frac{n_{w,c}+\alpha}{N_c+\alpha|V|}\right)^{n_w}`)}</td><td><code>MultinomialNB</code></td><td>spam, news topics</td></tr>
      <tr><td><b>Bernoulli</b></td><td>present / absent (0/1)</td><td>${T(R`p_{wc}^{\,x_w}(1-p_{wc})^{1-x_w}`)}</td><td><code>BernoulliNB</code></td><td>short texts, yes/no symptoms</td></tr></table>
    <p><b>Bernoulli NB</b> looks at every vocabulary word: present (x = 1) or absent (x = 0). ${T(R`p_{wc} = \frac{\text{messages of } c \text{ containing } w + 1}{\text{messages of } c + 2}`)}. An <b>absent</b> word also gives evidence through ${T(R`1 - p_{wc}`)}: if "prize" is missing, that is a small hint of ham. On our 7 SMS, "free cash now" gets P(spam) = 0.912 with Bernoulli NB (0.833 with multinomial).</p>
    <div class="remember">Same rule every time, ${T(R`\arg\max_c P(c)\prod_i P(x_i\mid c)`)}; only the formula for one factor changes with the feature type. Mixed data: multiply categorical factors and Gaussian densities in one product (slide 11).</div>`,
    tb: `
    <table class="t"><tr><th>Flavour</th><th>Feature type</th><th>P(xᵢ | c)</th><th>scikit-learn</th><th>Vazhakkamaana use</th></tr>
      <tr><td><b>Categorical</b></td><td>categories (Sunny / Rain)</td><td>${T(R`\frac{N_{v,c}+\alpha}{N_c+\alpha k_i}`)}</td><td><code>CategoricalNB</code></td><td>PlayTennis, survey answers</td></tr>
      <tr><td><b>Gaussian</b></td><td>real numbers</td><td>${T(R`\mathcal N(x_i;\mu_{ic},\sigma^2_{ic})`)}</td><td><code>GaussianNB</code></td><td>sensor readings, iris flowers</td></tr>
      <tr><td><b>Multinomial</b></td><td>counts (word counts)</td><td>${T(R`\left(\frac{n_{w,c}+\alpha}{N_c+\alpha|V|}\right)^{n_w}`)}</td><td><code>MultinomialNB</code></td><td>spam, news topics</td></tr>
      <tr><td><b>Bernoulli</b></td><td>irukku / illa (0/1)</td><td>${T(R`p_{wc}^{\,x_w}(1-p_{wc})^{1-x_w}`)}</td><td><code>BernoulliNB</code></td><td>chinna texts, yes/no symptoms</td></tr></table>
    <p><b>Bernoulli NB</b> ovvoru vocabulary word-ayum paakkum: irukku (x = 1) illa illa (x = 0). ${T(R`p_{wc} = \frac{\text{messages of } c \text{ containing } w + 1}{\text{messages of } c + 2}`)}. <b>Illaadha</b> word-um ${T(R`1 - p_{wc}`)} moolama evidence kudukkum: "prize" illa-na adhu ham-ku chinna hint. Namma 7 SMS-la Bernoulli NB-la "free cash now"-ku P(spam) = 0.912 (multinomial-la 0.833).</p>
    <div class="remember">Ovvoru thadavaiyum adhe rule, ${T(R`\arg\max_c P(c)\prod_i P(x_i\mid c)`)}; feature type-padi oru factor-oda formula mattum maarum. Mixed data: categorical factors-ayum Gaussian densities-ayum oru product-la multiply pannunga (slide 11).</div>`,
    help: { say: 'Pick the flavour by the type of feature: categories → categorical, numbers → Gaussian, word counts → multinomial, word present/absent → Bernoulli.',
      steps: [['Bernoulli p for "cash" in spam: 2 of 3 spam messages contain it.', R`p = \tfrac{2+1}{3+2} = 0.6`], ['"cash" in ham: 0 of 4.', R`p = \tfrac{0+1}{4+2} = 0.167`], ['An absent word, e.g. "lunch" (spam 0 of 3, ham 2 of 4), contributes 1 − p.', R`1 - \tfrac15 = 0.8 \text{ (spam)},\quad 1 - \tfrac36 = 0.5 \text{ (ham)}`], ['Over all 18 vocabulary words (with the prior), normalised.', R`P(\text{spam}\mid\text{free cash now}) = 0.912`]],
      answer: 'Categorical / Gaussian / Multinomial / Bernoulli; Bernoulli gives 0.912 for "free cash now".',
      tg: { say: 'Feature type-padi flavour choose pannunga: categories → categorical, numbers → Gaussian, word counts → multinomial, word irukku/illa → Bernoulli.',
        steps: ['Spam-la "cash"-ku Bernoulli p: 3 spam messages-la 2-la irukku.', 'Ham-la "cash": 4-la 0.', 'Illaadha word, e.g. "lunch" (spam 3-la 0, ham 4-la 2), 1 − p kudukkum.', 'Ella 18 vocabulary words mela (prior-oda), normalise.'],
        answer: 'Categorical / Gaussian / Multinomial / Bernoulli; "free cash now"-ku Bernoulli 0.912.' } },
    check: { q: 'Which Naive Bayes uses the <b>absence</b> of a word as evidence?', opts: ['Bernoulli NB', 'Multinomial NB', 'Gaussian NB'], ans: 0,
      why: 'Bernoulli NB has a factor for every vocabulary word: p if present, 1 − p if absent. Multinomial NB only multiplies over the words that occur.', hint: 'Which one has the factor (1 − p)?',
      tg: { q: 'Endha Naive Bayes oru word <b>illaadhadha</b> evidence-aa use pannum?', why: 'Bernoulli NB-ku ovvoru vocabulary word-kkum factor: irundhaa p, illa-na 1 − p. Multinomial NB vara words mela mattum multiply pannum.', hint: 'Edhula (1 − p) factor irukku?' } } },

  { k: 'Theory', t: 'Why does it work when the assumption is false? Pros, cons, ensembles', b: `
    <p class="big">Features are almost never independent ("win" and "prize" travel together). Yet Naive Bayes often classifies well. Why?</p>
    <ul class="pts">
      <li><b>Only the order matters.</b> The decision needs the right class to have the <b>largest</b> score, not the right probability. Duplicate the Humidity column of PlayTennis (a perfectly dependent feature): the new day gets P(No | x) = <b>0.903</b> instead of 0.795: more over-confident, but still <b>No</b>.</li>
      <li><b>Errors often cancel</b> across classes, and the strongest dependencies affect both classes in a similar way (Domingos and Pazzani, 1997).</li>
      <li><b>Few parameters</b> = low variance: it needs little data and does not overfit easily.</li>
    </ul>
    <table class="t"><tr><th>Pros</th><th>Cons</th></tr>
      <tr><td>Training is one pass of counting: very fast, works on huge data and streams (just update counts)</td><td>Probabilities are poorly calibrated (pushed towards 0 or 1)</td></tr>
      <tr><td>Needs little training data; handles thousands of features (text)</td><td>Cannot learn interactions (e.g. XOR: "hot AND humid" matters, each alone does not)</td></tr>
      <tr><td>Easy to explain: every feature adds its own log-evidence</td><td>Zero-frequency problem without smoothing; Gaussian NB assumes bell-shaped features</td></tr>
      <tr><td>Handles missing values: simply leave that factor out</td><td>Correlated features are counted twice (double evidence)</td></tr></table>
    <div class="remember"><b>Naive Bayes in ensembles (Topic 28 next):</b> NB is a fast, high-bias, low-variance learner. Ensembles combine many learners so that their errors cancel. Because NB is so stable, bagging it (Topic 29) helps little; it is more useful as one diverse member in <b>voting</b> or <b>stacking</b> (Topic 34), next to trees and other models, or as a weak learner whose mistakes boosting (Topic 31) can correct.</div>`,
    tb: `
    <p class="big">Features kittatthatta eppovum independent illa ("win", "prize" serndhu dhaan varum). Irundhaalum Naive Bayes perumbaalum nalla classify pannum. Yen?</p>
    <ul class="pts">
      <li><b>Order mattum mukkiyam.</b> Decision-ku correct class-ku <b>periya</b> score irundhaa podhum, correct probability venaam. PlayTennis-oda Humidity column-a duplicate pannunga (muzhusaa dependent feature): pudhu naal-ku P(No | x) = <b>0.903</b>, 0.795 illa: innum over-confident, aana innum <b>No</b> dhaan.</li>
      <li><b>Errors classes naduvula cancel</b> aagum; strong dependencies rendu classes-ayum orey maadhiri baadhikkum (Domingos, Pazzani, 1997).</li>
      <li><b>Kammi parameters</b> = low variance: kammi data podhum, easy-aa overfit aagaadhu.</li>
    </ul>
    <table class="t"><tr><th>Pros</th><th>Cons</th></tr>
      <tr><td>Training oru pass counting: romba fast, periya data, streams-la work aagum (counts update pannaa podhum)</td><td>Probabilities sariyaa calibrate aagala (0 illa 1 pakkam thallapadum)</td></tr>
      <tr><td>Kammi training data podhum; aayira kanakkula features (text) handle pannum</td><td>Interactions kathukka mudiyaadhu (e.g. XOR: "hot AND humid" mukkiyam, thaniyaa illa)</td></tr>
      <tr><td>Explain panna easy: ovvoru feature-um thani log-evidence add pannum</td><td>Smoothing illa-na zero-frequency problem; Gaussian NB features bell-shape nu assume pannum</td></tr>
      <tr><td>Missing values: andha factor-a vittudunga</td><td>Correlated features rendu thadava count aagum (double evidence)</td></tr></table>
    <div class="remember"><b>Ensembles-la Naive Bayes (adutha Topic 28):</b> NB fast, high-bias, low-variance learner. Ensembles niraya learners-a serthu avanga errors-a cancel pannum. NB romba stable, so adha bagging (Topic 29) panna konjam dhaan help; <b>voting</b> illa <b>stacking</b>-la (Topic 34) trees, matha models pakkathula oru diverse member-aa, illa boosting (Topic 31) thiruthura weak learner-aa adhigam use.</div>`,
    help: { say: 'Dependent features make Naive Bayes over-confident, but the ranking of the classes usually survives, and the ranking is all the decision needs.',
      steps: [['Original new day.', R`s_Y = 0.005291,\ s_N = 0.020571 \Rightarrow P(\text{No}\mid x) = 0.795`], ['Duplicate Humidity = High: multiply again by its likelihood.', R`s_Y \times \tfrac39 = 0.001764,\quad s_N \times \tfrac45 = 0.016457`], ['Normalise.', R`P(\text{No}\mid x) = \tfrac{0.016457}{0.018221} = 0.903`], ['Decision unchanged.', R`\arg\max = \text{No in both cases}`]],
      answer: 'Counting Humidity twice moves P(No | x) from 0.795 to 0.903, but the class stays No.',
      tg: { say: 'Dependent features Naive Bayes-a over-confident aakkum, aana classes-oda ranking perumbaalum maaradhu; decision-ku ranking mattum podhum.',
        steps: ['Original pudhu naal.', 'Humidity = High duplicate: adhoda likelihood-aal thirumba multiply.', 'Normalise.', 'Decision maaradhu.'],
        answer: 'Humidity-a rendu thadava count panna P(No | x) 0.795-la irundhu 0.903-ku pogum, aana class No dhaan.' } },
    check: { q: 'Which statement about Naive Bayes is TRUE?', opts: [['Its class decisions can be good even when its probabilities are over-confident', 'Probabilities over-confident-aa irundhaalum class decisions nalla irukkalaam'], ['It learns feature interactions such as XOR well', 'XOR maadhiri feature interactions-a nalla kathukkum'], ['It needs many epochs of training', 'Niraya epochs training venum']], ans: 0,
      why: 'Classification depends only on which score is largest. NB cannot model interactions (each feature acts alone), and training is a single counting pass.', hint: 'What does argmax need: exact probabilities or just the order?',
      tg: { q: 'Naive Bayes pathi endha statement UNMAI?', why: 'Classification edhu periya score nradhai mattum depend pannum. NB interactions-a model panna mudiyaadhu (ovvoru feature-um thaniyaa), training oru counting pass.', hint: 'argmax-ku enna venum: exact probabilities-aa, illa order mattum-aa?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Likelihood ÷ N (all rows): P(Sunny | Yes) = 2/14</td><td>That is P(Sunny and Yes), a joint probability, not a likelihood</td><td>Divide by the class size: 2/9</td></tr>
    <tr><td>Forget the prior P(c)</td><td>Rare classes get too much weight (score(No) without 5/14 would be 0.0576)</td><td>Always start the product with P(c)</td></tr>
    <tr><td>Report the scores 0.0053 and 0.0206 as probabilities</td><td>They do not add up to 1</td><td>Normalise: divide each by their sum</td></tr>
    <tr><td>No smoothing</td><td>One unseen value → score 0 → a false 100%</td><td>(n + α)/(N<sub>c</sub> + α k) with α = 1</td></tr>
    <tr><td>Smoothing with the wrong k: (0 + 1)/(5 + 1)</td><td>Probabilities of a feature no longer add up to 1</td><td>k = number of <b>values of that feature</b> (Outlook: 3)</td></tr>
    <tr><td>Multiply 500 word probabilities in float</td><td>Underflow to 0.0 for every class</td><td>Add <code>math.log(p)</code>; normalise with log-sum-exp</td></tr>
    <tr><td><code>math.log(0)</code></td><td><b>ValueError: math domain error</b></td><td>Smooth first (α &gt; 0), then take logs</td></tr>
    <tr><td>Gaussian NB with σ² from <code>np.var</code> vs a book using n − 1</td><td>Slightly different densities (sklearn also uses ÷ n)</td><td>Say which you use; <code>np.var(x, ddof=1)</code> for the book's sample variance</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Likelihood ÷ N (ella rows): P(Sunny | Yes) = 2/14</td><td>Adhu P(Sunny and Yes), joint probability, likelihood illa</td><td>Class size-aal divide: 2/9</td></tr>
    <tr><td>Prior P(c)-a marakkuradhu</td><td>Rare classes-ku adhiga weight (5/14 illaama score(No) 0.0576)</td><td>Product-a eppovum P(c)-la start pannunga</td></tr>
    <tr><td>0.0053, 0.0206 scores-a probabilities-aa sollradhu</td><td>Kootuna 1 varaadhu</td><td>Normalise: ovvonnaiyum sum-aal divide</td></tr>
    <tr><td>Smoothing illa</td><td>Oru paakkaadha value → score 0 → poi-yaana 100%</td><td>(n + α)/(N<sub>c</sub> + α k), α = 1</td></tr>
    <tr><td>Thappaana k-oda smoothing: (0 + 1)/(5 + 1)</td><td>Oru feature-oda probabilities kootuna 1 varaadhu</td><td>k = <b>andha feature-oda values</b> ennikkai (Outlook: 3)</td></tr>
    <tr><td>500 word probabilities-a float-la multiply</td><td>Ella class-kkum 0.0-ku underflow</td><td><code>math.log(p)</code> add pannunga; log-sum-exp-oda normalise</td></tr>
    <tr><td><code>math.log(0)</code></td><td><b>ValueError: math domain error</b></td><td>Modhalla smooth (α &gt; 0), appuram logs</td></tr>
    <tr><td><code>np.var</code>-la σ² vs n − 1 use pannura book</td><td>Konjam vera densities (sklearn-um ÷ n)</td><td>Edhu use pannreenga nu sollunga; book-oda sample variance-ku <code>np.var(x, ddof=1)</code></td></tr></table>`,
    help: { say: 'Most Naive Bayes errors are a wrong denominator (14 instead of the class size, wrong k in smoothing), a missing prior, or forgetting to normalise or to use logs.',
      steps: [['Wrong denominator: P(Sunny | Yes) as 2/14.', R`\tfrac{2}{14} = 0.143 \ne \tfrac29 = 0.222`], ['Missing prior for No.', R`\tfrac35\cdot\tfrac15\cdot\tfrac45\cdot\tfrac35 = 0.0576 \ne 0.0206`], ['Wrong k in smoothing.', R`\tfrac{0+1}{5+1} + \tfrac{3+1}{5+1} + \tfrac{2+1}{5+1} = \tfrac86 \ne 1`], ['Correct k = 3.', R`\tfrac18 + \tfrac48 + \tfrac38 = 1`]],
      answer: 'Divide by the class size, include the prior, use k = number of values, normalise, and add logs.',
      tg: { say: 'Perumbaalum Naive Bayes thappugal thappaana denominator (class size-ku badhila 14, smoothing-la thappaana k), prior illaadhadhu, illa normalise / logs marandhadhu.',
        steps: ['Thappaana denominator: P(Sunny | Yes) = 2/14.', 'No-ku prior illa.', 'Smoothing-la thappaana k.', 'Correct k = 3.'],
        answer: 'Class size-aal divide, prior serunga, k = values ennikkai, normalise, logs add.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace predict(), line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>predict(("Sunny", "Cool", "High", "Strong"), class_count, cond_count)</code> with the counts learnt from the 14 days. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the count used and the score being built. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '14 naatkal-la kathukitta counts-oda <code>predict(("Sunny", "Cool", "High", "Strong"), class_count, cond_count)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> use aagura count, kattikittu irukura score. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'For each class the function starts the score at the prior and multiplies in one count ratio per feature, looked up in cond_count. The dictionary keeps the classes in the order they first appeared (No first, because D1 is a No day).',
      symbols: [['<code>N</code>', L2s('number of training rows', 'training rows ennikkai'), '14'], ['<code>c, nc</code>', L2s('a class and its count', 'oru class, adhoda count'), "'No', 5 then 'Yes', 9"], ['<code>(i, v, c)</code>', L2s('key of one frequency-table cell', 'oru frequency-table cell-oda key'), "(0, 'Sunny', 'No')"], ['<code>score</code>', L2s('prior × likelihoods so far', 'ippo varaikkum prior × likelihoods'), '0.020571 for No'], ['<code>scores</code>', L2s('the result dictionary', 'result dictionary'), "{'No': 0.0206, 'Yes': 0.0053}"]],
      steps: [['N = 5 + 9.', R`N = 14`], ['No: prior and four look-ups.', R`\tfrac{5}{14}\cdot\tfrac35\cdot\tfrac15\cdot\tfrac45\cdot\tfrac35 = 0.020571`], ['Yes: prior and four look-ups.', R`\tfrac{9}{14}\cdot\tfrac29\cdot\tfrac39\cdot\tfrac39\cdot\tfrac39 = 0.005291`], ['Prediction.', R`\arg\max = \text{No}`]],
      answer: "predict returns {'No': 0.020571…, 'Yes': 0.005291…}; the predicted class is No.",
      tg: { say: 'Ovvoru class-kkum function score-a prior-la start panni, cond_count-la paarthu feature-ku oru count ratio multiply pannum. Dictionary classes-a modhal-la vandha order-la vechukkum (D1 No naal, so No first).',
        steps: ['N = 5 + 9.', 'No: prior, naalu look-ups.', 'Yes: prior, naalu look-ups.', 'Prediction.'],
        answer: "predict {'No': 0.020571…, 'Yes': 0.005291…} return pannum; predict aagura class No." } },
    check: { q: 'In <code>predict</code>, what does <code>cond_count.get((2, "High", "No"), 0) / nc</code> give?', opts: ['4/5', '4/14', '3/9'], ans: 0,
      why: 'Feature 2 is Humidity; High occurs on 4 of the 5 No days, and nc = 5 for class No.', hint: 'i = 2 is the third feature; nc is the size of class No.',
      tg: { q: '<code>predict</code>-la <code>cond_count.get((2, "High", "No"), 0) / nc</code> enna kudukkum?', why: 'Feature 2 = Humidity; 5 No naatkal-la 4-la High, class No-ku nc = 5.', hint: 'i = 2 moonaavadhu feature; nc = class No size.' } } },
];

/* ---------- Maths lab ---------- */
const zoneOfAlpha = a => a < 0.05 ? 'bad' : a < 0.5 ? 'mid' : a <= 2 ? 'ok' : a <= 5 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const postOf = (f, x, c) => { const a = (9 / 14) * gpdf(x, GST[f].Yes.m, GST[f].Yes.v), b = (5 / 14) * gpdf(x, GST[f].No.m, GST[f].No.v); return c === 'No' ? b / (a + b) : a / (a + b); };
const zoneOfPost = p => Math.abs(p - 0.5) >= 0.15 ? 'ok' : Math.abs(p - 0.5) >= 0.05 ? 'mid' : 'bad';
const FEAT = { temp: { name: 'Temperature (°F)', range: [50, 100], rows: [60, 64, 66, 70, 75, 80, 85, 90] }, hum: { name: 'Humidity (%)', range: [55, 110], rows: [65, 70, 75, 80, 85, 90, 95, 100] } };

const MATHLAB = [
  { t: 'Smoothing α: from zero to the prior', tag: 'Laplace smoothing',
    intro: { word: 'Additive (Laplace) smoothing α', plain: 'α is the number of imaginary extra examples we give every value in every class. α = 0 trusts the counts completely (an unseen value is impossible); a huge α drowns the data and every value becomes equally likely.',
      maths: `${T(R`\hat P(v \mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k}`)}. As ${T(R`\alpha \to \infty`)}, ${T(R`\hat P(v \mid c) \to \frac1k`)}, so only the prior is left.`,
      ml: 'α is the <code>alpha</code> argument of scikit-learn\'s CategoricalNB, MultinomialNB and BernoulliNB (default 1.0). It is a hyper-parameter: tune it with validation data.',
      eg: 'Overcast, Cool, High, Strong: α = 0 → P(Yes | x) = 1.00 (false certainty); α = 1 → 0.722; α = 100 → 0.639, almost the prior 9/14 = 0.643.',
      tg: { plain: 'α = ovvoru class-layum ovvoru value-kkum kudukkura karpanai extra examples ennikkai. α = 0 counts-a muzhusaa nambum (paakkaadha value impossible); romba periya α data-va moozhgadichu ella values-um orey alavu likely aagum.',
        maths: `${T(R`\hat P(v \mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k}`)}. ${T(R`\alpha \to \infty`)} aaga, ${T(R`\hat P(v \mid c) \to \frac1k`)}, so prior mattum meedhi.`,
        ml: 'scikit-learn CategoricalNB, MultinomialNB, BernoulliNB-oda <code>alpha</code> argument idhu (default 1.0). Hyper-parameter: validation data vechu tune pannunga.',
        eg: 'Overcast, Cool, High, Strong: α = 0 → P(Yes | x) = 1.00 (poi certainty); α = 1 → 0.722; α = 100 → 0.639, kittatthatta prior 9/14 = 0.643.' } },
    say: 'Move <b>α</b>. The day is <b>Overcast, Cool, High, Strong</b> (Overcast never happened on a No day). Teal = P(Yes | x), red dashed = P(Overcast | No). Watch the false 100% at α = 0 and the slide towards the prior 0.643 for large α. Then take the tour.',
    say_tg: '<b>α</b>-va nagatthunga. Naal <b>Overcast, Cool, High, Strong</b> (No naal-la Overcast nadakkave illa). Teal = P(Yes | x), red dashed = P(Overcast | No). α = 0-la poi 100%-um, periya α-la prior 0.643 pakkam pogradhum paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('0.5 ≤ α ≤ 2: zeros removed, data still speaks', '0.5 ≤ α ≤ 2: zeros poidum, data innum pesum')}</span><span class="z-mid">⚠ ${L2('0.05–0.5: tiny probabilities, over-confident · 2–5: data getting washed out', '0.05–0.5: romba chinna probabilities, over-confident · 2–5: data karaiyudhu')}</span><span class="z-bad">❌ ${L2('α ≈ 0: one zero count decides everything · α > 5: answer ≈ prior', 'α ≈ 0: oru zero count ellathaiyum mudivu pannum · α > 5: answer ≈ prior')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when α changes (impact table)', 'α maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.05, color: '#c9403a', label: '❌' }, { x1: 0.05, x2: 0.5, color: '#d97706', label: '' }, { x1: 0.5, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 5, color: '#d97706', label: '⚠' }, { x1: 5, x2: 10, color: '#c9403a', label: '❌' }];
      const FN = [{ f: a => nbRun(TEN, OVDAY, a, CLS)[0].post, color: '#0f766e', width: 3, label: 'P(Yes | x)' }, { f: a => a / (5 + 3 * a), color: '#c9403a', dash: true, label: 'P(Overcast | No)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 10], y: [0, 1.05], xlabel: 'α (smoothing)', ylabel: 'probability', fns: FN, bands: BANDS, hlines: [{ y: 9 / 14, label: 'prior 0.643', color: '#667085' }] });
      let a = 1;
      const go = () => {
        const r = nbRun(TEN, OVDAY, a, CLS), z = zoneOfAlpha(a), y = r[0], n = r[1];
        pl.draw({ points: [{ x: a, y: y.post, label: `P(Yes|x) = ${f3(y.post)}`, color: '#0f766e' }, { x: a, y: n.fac[0].p, label: f3(n.fac[0].p), color: '#c9403a', left: true }], vlines: [{ x: a, label: `α = ${MK.nice(a)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>α = ${MK.nice(a)}</b>: P(Overcast | No) = ${f3(n.fac[0].p)} instead of 0, so the No class stays alive. P(Yes | x) = ${f3(y.post)}: a sensible, not over-confident answer.`, `✅ <b>α = ${MK.nice(a)}</b>: P(Overcast | No) = 0-ku badhila ${f3(n.fac[0].p)}, so No class uyiroda irukku. P(Yes | x) = ${f3(y.post)}: arivaana, over-confident illaadha answer.`)
          : z === 'mid' && a < 1 ? L2(`⚠ <b>α = ${MK.nice(a)}</b>: the zero is gone, but P(Overcast | No) = ${f3(n.fac[0].p)} is tiny, so P(Yes | x) = ${f3(y.post)} is still very sure of itself.`, `⚠ <b>α = ${MK.nice(a)}</b>: zero poiduchu, aana P(Overcast | No) = ${f3(n.fac[0].p)} romba chinnadhu, so P(Yes | x) = ${f3(y.post)} innum romba confident.`)
          : z === 'mid' ? L2(`⚠ <b>α = ${MK.nice(a)}</b>: every likelihood is pulled towards 1/k. P(Yes | x) = ${f3(y.post)} is moving towards the prior 0.643; the counts matter less and less.`, `⚠ <b>α = ${MK.nice(a)}</b>: ovvoru likelihood-um 1/k pakkam izhukkapadudhu. P(Yes | x) = ${f3(y.post)} prior 0.643 pakkam pogudhu; counts-oda mukkiyathuvam kuraiyudhu.`)
          : a < 0.05 ? L2(`❌ <b>α = ${MK.nice(a)}</b>: P(Overcast | No) = ${f4(n.fac[0].p)} ≈ 0, so score(No) ≈ 0 and P(Yes | x) = ${f3(y.post)}. One missing count in 5 No days decides everything.`, `❌ <b>α = ${MK.nice(a)}</b>: P(Overcast | No) = ${f4(n.fac[0].p)} ≈ 0, so score(No) ≈ 0, P(Yes | x) = ${f3(y.post)}. 5 No naatkal-la oru missing count ellathaiyum mudivu pannudhu.`)
          : L2(`❌ <b>α = ${MK.nice(a)}</b>: smoothing is stronger than the data (the No class has only 5 rows). P(Yes | x) = ${f3(y.post)} ≈ prior 0.643: the features hardly matter any more.`, `❌ <b>α = ${MK.nice(a)}</b>: smoothing data-va vida strong (No class-ku 5 rows mattum). P(Yes | x) = ${f3(y.post)} ≈ prior 0.643: features-ku mukkiyathuvame illa.`)}</div>`;
        const A = MK.nice(a);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P(Yes | x) = ${f3(y.post)}</div>${tex(`P(\\text{Ov}\\mid\\text{No}) = \\frac{0 + ${A}}{5 + 3 \\times ${A}} = ${f4(n.fac[0].p)}`)}${tex(`s_{\\text{Yes}} = \\tfrac{9}{14}${y.fac.map(f => `\\cdot ${f3(f.p)}`).join('')} = ${f4(y.score)}`)}${tex(`s_{\\text{No}} = \\tfrac{5}{14}${n.fac.map(f => `\\cdot ${f3(f.p)}`).join('')} = ${f4(n.score)}`)}${tex(`P(\\text{Yes}\\mid x) = \\frac{${f4(y.score)}}{${f4(y.score)} + ${f4(n.score)}} = ${f3(y.post)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>α</th><th>P(Ov | No)</th><th>P(Ov | Yes)</th><th>score Yes</th><th>score No</th><th>P(Yes | x)</th><th>zone</th></tr>${[0, 0.1, 0.5, 1, 2, 5, 10].map(v => { const q = nbRun(TEN, OVDAY, v, CLS); return `<tr class="${Math.abs(v - a) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${f4(q[1].fac[0].p)}</td><td>${f4(q[0].fac[0].p)}</td><td>${f4(q[0].score)}</td><td>${f4(q[1].score)}</td><td>${f3(q[0].post)}</td><td>${ZI[zoneOfAlpha(v)]}</td></tr>`; }).join('')}<tr class="cur"><td>${A}</td><td>${f4(n.fac[0].p)}</td><td>${f4(y.fac[0].p)}</td><td>${f4(y.score)}</td><td>${f4(n.score)}</td><td>${f3(y.post)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'α', min: 0, max: 10, step: 0.05, value: a, onInput: v => { a = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · α = 0.</b> Overcast was never seen on a No day, so P(Overcast | No) = 0/5 and score(No) = 0. P(Yes | x) = 1: a certainty from one missing count.', '<b>1 · α = 0.</b> No naal-la Overcast paakkave illa, so P(Overcast | No) = 0/5, score(No) = 0. P(Yes | x) = 1: oru missing count-la irundhu certainty.'), tex: R`\tfrac{0}{5} = 0 \Rightarrow s_{\text{No}} = 0 \Rightarrow P(\text{Yes}\mid x) = 1`,
          draw: { points: [{ x: 0, y: 1, label: '1.000', color: '#0f766e' }, { x: 0, y: 0, label: '0', color: '#c9403a' }] } },
        { t: L2('<b>2 · α = 1 (Laplace).</b> Add 1 to each of the 3 Outlook counts: P(Overcast | No) = 1/8. Now P(Yes | x) = 0.722.', '<b>2 · α = 1 (Laplace).</b> 3 Outlook counts ovvonnukkum 1 add: P(Overcast | No) = 1/8. Ippo P(Yes | x) = 0.722.'), tex: R`\tfrac{0+1}{5+3} = 0.125,\quad P(\text{Yes}\mid x) = 0.722`,
          draw: { points: [{ x: 1, y: 0.7216, label: '0.722', color: '#0f766e' }, { x: 1, y: 0.125, label: '0.125', color: '#c9403a' }] } },
        { t: L2('<b>3 · Large α.</b> Every likelihood moves to 1/k (1/3 for Outlook). The features stop telling the classes apart.', '<b>3 · Periya α.</b> Ovvoru likelihood-um 1/k-ku (Outlook-ku 1/3) pogum. Features classes-a pirichu kaattuvadhai niruthum.'), tex: R`\alpha \to \infty:\ \frac{N_{v,c}+\alpha}{N_c+\alpha k} \to \frac1k`,
          draw: { points: [{ x: 10, y: 0.6234, label: '0.623', color: '#0f766e', left: true }, { x: 10, y: 0.2857, label: '0.286', color: '#c9403a', left: true }] } },
        { t: L2('<b>4 · The limit is the prior.</b> When all likelihoods are equal across classes, only P(c) is left: P(Yes | x) → 9/14 = 0.643. Choose α small (≈ 1) for real data.', '<b>4 · Limit = prior.</b> Ella likelihoods-um classes naduvula equal aanaa P(c) mattum meedhi: P(Yes | x) → 9/14 = 0.643. Real data-ku chinna α (≈ 1) choose pannunga.'), tex: R`P(\text{Yes}\mid x) \to P(\text{Yes}) = \tfrac{9}{14} = 0.643`,
          draw: { points: [{ x: 1, y: 0.7216, label: 'α = 1', color: '#0f766e' }] } },
      ], { title: L2('How α works on this graph', 'α indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Gaussian class curves', tag: 'Gaussian NB',
    intro: { word: 'Class-conditional density', plain: 'For a numeric feature each class has its own bell curve. Where the Yes curve (times its prior) is higher than the No curve, the feature votes Yes.',
      maths: `${T(R`P(c)\,\mathcal N(x;\mu_c,\sigma_c^2)`)} for each class; ${T(R`P(\text{Yes}\mid x) = \frac{P(\text{Yes})\,f(x\mid\text{Yes})}{P(\text{Yes})\,f(x\mid\text{Yes}) + P(\text{No})\,f(x\mid\text{No})}`)}.`,
      ml: 'This is GaussianNB with one feature. The curves cross at the decision boundary; with different variances there can be two crossing points (the wider class wins in both tails).',
      eg: 'Temperature 66 °F: 0.643 × 0.0340 = 0.0218 for Yes, 0.357 × 0.0279 = 0.0100 for No → P(Yes | 66) = 0.687.',
      tg: { plain: 'Numeric feature-ku ovvoru class-kkum thani bell curve. Yes curve (adhoda prior-oda) No curve-a vida uyaramaa irukura idathula feature Yes-ku vote pannum.',
        maths: `Ovvoru class-kkum ${T(R`P(c)\,\mathcal N(x;\mu_c,\sigma_c^2)`)}; posterior = Yes part ÷ rendu parts total.`,
        ml: 'Idhu oru feature-oda GaussianNB. Curves cross aagura idam decision boundary; variances vera-na rendu crossing points irukkalaam (rendu tails-layum wide class jeyikkum).',
        eg: 'Temperature 66 °F: Yes-ku 0.643 × 0.0340 = 0.0218, No-ku 0.357 × 0.0279 = 0.0100 → P(Yes | 66) = 0.687.' } },
    say: 'Pick a feature and move <b>x</b>. Green = P(Yes)·f(x | Yes), red = P(No)·f(x | No) (each class\'s bell curve times its prior). The verdict says how sure the feature alone is; the table gives the posterior at several values.',
    say_tg: 'Oru feature choose panni <b>x</b>-a nagatthunga. Green = P(Yes)·f(x | Yes), red = P(No)·f(x | No) (ovvoru class bell curve × prior). Feature thaniyaa evlo sure nu verdict sollum; table pala values-la posterior kudukkum.',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-f="temp">${L2('Temperature', 'Temperature')}</button><button data-f="hum">${L2('Humidity', 'Humidity')}</button></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('P(Yes | x) ≥ 0.65 or ≤ 0.35: the feature clearly votes', 'P(Yes | x) ≥ 0.65 illa ≤ 0.35: feature thelivaa vote pannum')}</span><span class="z-mid">⚠ ${L2('0.35–0.45 or 0.55–0.65: a weak vote', '0.35–0.45 illa 0.55–0.65: weak vote')}</span><span class="z-bad">❌ ${L2('0.45–0.55: near the crossing point, a coin toss', '0.45–0.55: crossing point pakkam, coin toss')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Posterior at several values (impact table)', 'Pala values-la posterior (impact table)')}</div><div class="imp"></div>`;
      let f = 'temp', x = 66;
      const host = el.querySelector('.plothost');
      let pl = null;
      const bandsFor = ft => { const [lo, hi] = FEAT[ft].range, out = []; let cur = null; for (let v = lo; v <= hi + 1e-9; v += 0.5){ const z = zoneOfPost(postOf(ft, v, 'Yes')); if (!cur || cur.z !== z){ if (cur) out.push(cur); cur = { x1: v, x2: v, z }; } cur.x2 = v + 0.5; } if (cur) out.push(cur); return out.map(b => ({ x1: b.x1, x2: Math.min(b.x2, hi), color: { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' }[b.z], label: '' })); };
      const build = () => {
        const S = GST[f];
        pl = MK.plot(host, { x: FEAT[f].range, y: [0, 0.03], xlabel: FEAT[f].name, ylabel: 'P(c) · f(x | c)', bands: bandsFor(f), fns: [{ f: v => (9 / 14) * gpdf(v, S.Yes.m, S.Yes.v), color: '#0f766e', width: 3, label: 'Yes' }, { f: v => (5 / 14) * gpdf(v, S.No.m, S.No.v), color: '#c9403a', width: 3, label: 'No' }] });
      };
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.f === f));
        const S = GST[f], fy = gpdf(x, S.Yes.m, S.Yes.v), fn = gpdf(x, S.No.m, S.No.v), a = 9 / 14 * fy, b = 5 / 14 * fn, p = a / (a + b), z = zoneOfPost(p);
        pl.draw({ points: [{ x, y: a, color: '#0f766e', label: f4(a) }, { x, y: b, color: '#c9403a', label: f4(b), left: true }], vlines: [{ x, label: `x = ${x}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ At ${x}, P(Yes | x) = ${f3(p)}: this ${f === 'temp' ? 'temperature' : 'humidity'} alone clearly favours <b>${p > 0.5 ? 'Yes' : 'No'}</b>.`, `✅ ${x}-la P(Yes | x) = ${f3(p)}: indha ${f === 'temp' ? 'temperature' : 'humidity'} thaniyaave <b>${p > 0.5 ? 'Yes' : 'No'}</b>-ku thelivaa saayum.`) : z === 'mid' ? L2(`⚠ At ${x}, P(Yes | x) = ${f3(p)}: a weak vote for ${p > 0.5 ? 'Yes' : 'No'}. The other features will decide.`, `⚠ ${x}-la P(Yes | x) = ${f3(p)}: ${p > 0.5 ? 'Yes' : 'No'}-ku weak vote. Matha features dhaan mudivu pannum.`) : L2(`❌ At ${x}, P(Yes | x) = ${f3(p)}: the two weighted curves are almost equal (near the crossing point). This feature tells us almost nothing here.`, `❌ ${x}-la P(Yes | x) = ${f3(p)}: rendu weighted curves kittatthatta equal (crossing point pakkam). Inga indha feature kittatthatta edhuvum sollala.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P(Yes | ${x}) = ${f3(p)}</div>${tex(`f(${x}\\mid\\text{Yes}) = \\frac{1}{\\sqrt{2\\pi \\cdot ${f2(S.Yes.v)}}}\\,e^{-\\frac{(${x} - ${f2(S.Yes.m)})^2}{2 \\cdot ${f2(S.Yes.v)}}} = ${f4(fy)}`)}${tex(`f(${x}\\mid\\text{No}) = \\frac{1}{\\sqrt{2\\pi \\cdot ${f2(S.No.v)}}}\\,e^{-\\frac{(${x} - ${f2(S.No.m)})^2}{2 \\cdot ${f2(S.No.v)}}} = ${f4(fn)}`)}${tex(`P(\\text{Yes}\\mid ${x}) = \\frac{0.643 \\times ${f4(fy)}}{0.643 \\times ${f4(fy)} + 0.357 \\times ${f4(fn)}} = ${f3(p)}`)}<p class="stepinfo">${L2(`Yes: μ = ${f2(S.Yes.m)}, σ² = ${f2(S.Yes.v)} · No: μ = ${f2(S.No.m)}, σ² = ${f2(S.No.v)} (sample variance, ÷ (n − 1)).`, `Yes: μ = ${f2(S.Yes.m)}, σ² = ${f2(S.Yes.v)} · No: μ = ${f2(S.No.m)}, σ² = ${f2(S.No.v)} (sample variance, ÷ (n − 1)).`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x</th><th>f(x | Yes)</th><th>f(x | No)</th><th>P(Yes | x)</th><th>${L2('vote', 'vote')}</th><th>zone</th></tr>${FEAT[f].rows.map(v => { const q = postOf(f, v, 'Yes'); return `<tr class="${v === x ? 'cur' : ''}"><td>${v}</td><td>${f4(gpdf(v, S.Yes.m, S.Yes.v))}</td><td>${f4(gpdf(v, S.No.m, S.No.v))}</td><td>${f3(q)}</td><td>${q > 0.5 ? 'Yes' : 'No'}</td><td>${ZI[zoneOfPost(q)]}</td></tr>`; }).join('')}</table>`;
      };
      const slHost = el.querySelector('.sl');
      const mkSlider = () => { slHost.innerHTML = ''; MK.slider(slHost, { label: FEAT[f].name, min: FEAT[f].range[0], max: FEAT[f].range[1], step: 1, value: x, fmt: v => String(v), onInput: v => { x = v; go(); } }); };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { f = b.dataset.f === 'hum' ? 'hum' : 'temp'; x = f === 'hum' ? 90 : 66; build(); mkSlider(); go(); });
      build(); mkSlider(); go();
    } },

  { t: 'Spam meter: word by word evidence', tag: 'Multinomial NB',
    intro: { word: 'Log-likelihood ratio of a word', plain: 'Each word pushes the message towards spam or towards ham. The push is the log of how much more likely the word is in spam than in ham. Add the pushes (and the prior push) to get the final log-odds.',
      maths: `${T(R`\log\frac{P(\text{spam}\mid m)}{P(\text{ham}\mid m)} = \log\frac{P(\text{spam})}{P(\text{ham})} + \sum_{w \in m} \log\frac{P(w\mid\text{spam})}{P(w\mid\text{ham})}`)}`,
      ml: 'This additive view is why NB is easy to explain: you can show a user which words made the filter say "spam". It is exactly what MultinomialNB computes inside with <code>feature_log_prob_</code>.',
      eg: '"free cash now": prior −0.288, free +0.535, cash +1.228, now +0.129 → log-odds 1.604 → P(spam) = 0.833.',
      tg: { plain: 'Ovvoru word-um message-a spam pakkam illa ham pakkam thallum. Andha thallal = ham-a vida spam-la word evlo madangu likely nradhoda log. Thallalgala (prior thallal-um serthu) add panna final log-odds.',
        maths: `${T(R`\log\frac{P(\text{spam}\mid m)}{P(\text{ham}\mid m)} = \log\frac{P(\text{spam})}{P(\text{ham})} + \sum_{w \in m} \log\frac{P(w\mid\text{spam})}{P(w\mid\text{ham})}`)}`,
        ml: 'Indha additive view-naala dhaan NB explain panna easy: endha words filter-a "spam" solla vechudhu nu user-ku kaattalaam. MultinomialNB ulla <code>feature_log_prob_</code> vechu idhaiye calculate pannum.',
        eg: '"free cash now": prior −0.288, free +0.535, cash +1.228, now +0.129 → log-odds 1.604 → P(spam) = 0.833.' } },
    say: 'Click words to build a message (trained on the 7 SMS of slide 12). Each bar is one word\'s push: up = towards spam, down = towards ham. Move <b>α</b> to see how smoothing shrinks the pushes of rare words.',
    say_tg: 'Words-a click panni message kattunga (slide 12-oda 7 SMS-la train aanadhu). Ovvoru bar-um oru word-oda thallal: mela = spam pakkam, keezha = ham pakkam. Smoothing rare words-oda thallal-a epdi kuraikkudhu nu paarkka <b>α</b>-va nagatthunga.',
    widget(el){
      el.innerHTML = `<div class="chips">${VOC.map(w => `<button data-w="${w}">${w}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('P(spam) ≥ 0.8 or ≤ 0.2: a clear decision', 'P(spam) ≥ 0.8 illa ≤ 0.2: thelivaana mudivu')}</span><span class="z-mid">⚠ ${L2('0.6–0.8 or 0.2–0.4: leaning', '0.6–0.8 illa 0.2–0.4: saayudhu')}</span><span class="z-bad">❌ ${L2('0.4–0.6: unsure, ask the user', '0.4–0.6: sure illa, user-a kelunga')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every word of the message (impact table)', 'Message-oda ovvoru word (impact table)')}</div><div class="imp"></div>`;
      const msg = new Set(['free', 'cash', 'now']);
      let al = 1;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 4], y: [-2, 2], xlabel: 'words of the message', ylabel: 'push = ln P(w|spam)/P(w|ham)' });
      const zoneOfSpam = p => p >= 0.8 || p <= 0.2 ? 'ok' : p >= 0.6 || p <= 0.4 ? 'mid' : 'bad';
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', msg.has(b.dataset.w)));
        const ws = VOC.filter(w => msg.has(w)), pr = Math.log(SPRIOR.spam / SPRIOR.ham);
        const rows = ws.map(w => ({ w, ps: pw(w, 'spam', al), ph: pw(w, 'ham', al) })).map(r => Object.assign(r, { lr: Math.log(r.ps / r.ph) }));
        const lo = pr + sum(rows.map(r => r.lr)), p = 1 / (1 + Math.exp(-lo)), z = zoneOfSpam(p);
        const n = rows.length;
        pl.draw({ x: [0, n + 2], segs: [{ x1: 0.5, y1: 0, x2: 0.5, y2: pr, color: '#667085', width: 14 }].concat(rows.map((r, i) => ({ x1: i + 1.5, y1: 0, x2: i + 1.5, y2: r.lr, color: r.lr >= 0 ? '#c9403a' : '#0f766e', width: 14 }))), texts: [{ x: 0.5, y: pr >= 0 ? pr + 0.15 : pr - 0.25, t: 'prior', anchor: 'middle' }].concat(rows.map((r, i) => ({ x: i + 1.5, y: r.lr >= 0 ? r.lr + 0.15 : r.lr - 0.25, t: r.w, anchor: 'middle' }))), hlines: [{ y: 0, color: '#344054' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${!n ? L2('❌ <b>Empty message</b>: only the prior speaks, P(spam) = 3/7 = 0.429. Click some words.', '❌ <b>Empty message</b>: prior mattum pesum, P(spam) = 3/7 = 0.429. Konjam words click pannunga.') : z === 'ok' ? L2(`✅ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: <b>${p >= 0.5 ? 'spam folder' : 'inbox'}</b>, a clear decision.`, `✅ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: <b>${p >= 0.5 ? 'spam folder' : 'inbox'}</b>, thelivaana mudivu.`) : z === 'mid' ? L2(`⚠ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: leaning to ${p >= 0.5 ? 'spam' : 'ham'}, but one more word could flip it.`, `⚠ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: ${p >= 0.5 ? 'spam' : 'ham'} pakkam saayudhu, aana innum oru word adha thiruppalaam.`) : L2(`❌ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: the spam and ham pushes almost cancel. A real filter would leave it in the inbox with a warning.`, `❌ Log-odds ${f3(lo)} → P(spam) = ${f3(p)}: spam, ham thallalgal kittatthatta cancel. Real filter adha warning-oda inbox-la vechudum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P(spam) = ${f3(p)}</div><p>"${ws.join(' ') || '…'}"</p>${tex(`\\ln\\tfrac{3/7}{4/7} ${rows.map(r => `${r.lr >= 0 ? '+' : '-'} ${f3(Math.abs(r.lr))}`).join(' ')} = ${f3(lo)}`)}${tex(`P(\\text{spam}\\mid m) = \\frac{1}{1 + e^{-(${f3(lo)})}} = ${f3(p)}`)}<p class="stepinfo">${L2(`P(w | c) = (count + ${MK.nice(al)}) / (N_c + ${MK.nice(al)} × 18), N_spam = 11, N_ham = 15.`, `P(w | c) = (count + ${MK.nice(al)}) / (N_c + ${MK.nice(al)} × 18), N_spam = 11, N_ham = 15.`)}</p>`;
        el.querySelector('.imp').innerHTML = n ? `<table class="impact"><tr><th>${L2('word', 'word')}</th><th>${L2('in spam', 'spam-la')}</th><th>${L2('in ham', 'ham-la')}</th><th>P(w | spam)</th><th>P(w | ham)</th><th>push</th></tr>${rows.map(r => `<tr class="${Math.abs(r.lr) > 0.5 ? 'cur' : ''}"><td>${r.w}</td><td>${WC.spam[r.w] || 0}</td><td>${WC.ham[r.w] || 0}</td><td>${f4(r.ps)}</td><td>${f4(r.ph)}</td><td>${r.lr >= 0 ? '+' : ''}${f3(r.lr)} ${r.lr >= 0 ? '→ spam' : '→ ham'}</td></tr>`).join('')}</table>` : `<p class="stepinfo">${L2('No words yet.', 'Innum words illa.')}</p>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const w = b.dataset.w; if (!VOC.includes(w)) return; if (msg.has(w)) msg.delete(w); else msg.add(w); go(); });
      MK.slider(el.querySelector('.sl'), { label: 'α', min: 0.1, max: 3, step: 0.1, value: al, onInput: v => { al = v; go(); } });
      go();
    } },

  { t: 'Underflow: product vs log-sum', tag: 'Log-probabilities',
    intro: { word: 'Floating-point underflow', plain: 'A computer stores a number with a limited exponent. Multiply enough small probabilities and the true answer is still positive, but the computer rounds it to exactly 0.',
      maths: `float64: smallest normal ${T(R`2.2 \times 10^{-308}`)}, smallest positive ${T(R`4.9 \times 10^{-324}`)}. ${T(R`p^n`)} underflows when ${T(R`n \log_{10} p < -323.3`)}. The log-sum ${T(R`n \ln p`)} is just a moderate negative number.`,
      ml: 'Every real NB implementation (scikit-learn included) works in log space: <code>predict_log_proba</code>, <code>feature_log_prob_</code>, <code>class_log_prior_</code>.',
      eg: 'p = 0.1: the product is 10^−300 at n = 300, 0.0 at n = 324. The log-sum at n = 1000 is 1000 × ln 0.1 = −2302.6.',
      tg: { plain: 'Computer oru number-a limited exponent-oda store pannum. Podhumaana chinna probabilities-a multiply panna unmaiyaana answer innum positive, aana computer adha sariyaa 0-ku round pannidum.',
        maths: `float64: chinna normal ${T(R`2.2 \times 10^{-308}`)}, chinna positive ${T(R`4.9 \times 10^{-324}`)}. ${T(R`n \log_{10} p < -323.3`)} aanaa ${T(R`p^n`)} underflow. Log-sum ${T(R`n \ln p`)} saadhaarana negative number.`,
        ml: 'Ovvoru real NB implementation-um (scikit-learn uttpada) log space-la work pannum: <code>predict_log_proba</code>, <code>feature_log_prob_</code>, <code>class_log_prior_</code>.',
        eg: 'p = 0.1: n = 300-la product 10^−300, n = 324-la 0.0. n = 1000-la log-sum 1000 × ln 0.1 = −2302.6.' } },
    say: 'Move <b>n</b> (number of features or words) and <b>p</b> (the probability of each). The blue line is the true log₁₀ of pⁿ; the red curve is log₁₀ of the product actually computed in floating point, which falls off a cliff and disappears when it becomes 0.',
    say_tg: '<b>n</b> (features illa words ennikkai), <b>p</b> (ovvonnoda probability)-a nagatthunga. Blue line pⁿ-oda unmaiyaana log₁₀; red curve floating point-la nijamaa calculate aana product-oda log₁₀, adhu 0 aagum bodhu kudhichu maraiyum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('product ≥ 10^−307: a normal float, still exact enough', 'product ≥ 10^−307: normal float, podhumaana exact')}</span><span class="z-mid">⚠ ${L2('10^−324 to 10^−308: subnormal, digits are being lost', '10^−324 to 10^−308: subnormal, digits poyittu irukku')}</span><span class="z-bad">❌ ${L2('0.0: underflow, every class looks equal', '0.0: underflow, ella class-um equal-aa theriyum')}</span></div></div><div><div class="sl"></div><div class="sl2"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Product vs log-sum (impact table)', 'Product vs log-sum (impact table)')}</div><div class="imp"></div>`;
      let n = 200, p = 0.1;
      const prodOf = (nn, pp) => { let v = 1; for (let i = 0; i < nn; i++) v *= pp; return v; };
      const zoneOfV = v => v >= 1e-307 ? 'ok' : v > 0 ? 'mid' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1000], y: [-420, 0], xlabel: 'n (number of factors)', ylabel: 'log10 of the score' });
      const go = () => {
        const v = prodOf(n, p), lt = n * Math.log10(p), ls = n * Math.log(p), z = zoneOfV(v);
        const nz = (() => { let q = 1; for (let i = 1; i <= 1000; i++){ q *= p; if (q === 0) return i; } return 1001; })();
        pl.draw({ hbands: [{ y1: -307, y2: 0, color: '#0f766e', label: '✅' }, { y1: -324, y2: -307, color: '#d97706', label: '⚠' }, { y1: -420, y2: -324, color: '#c9403a', label: '❌' }],
          fns: [{ f: t => t * Math.log10(p), color: '#2e44b8', width: 3, label: 'true log10(p^n)' }, { f: t => { const q = prodOf(Math.round(t), p); return q > 0 ? Math.log10(q) : NaN; }, color: '#c9403a', width: 2, dash: true, label: 'computed product' }],
          points: [{ x: n, y: Math.max(-415, lt), color: v > 0 ? '#2e44b8' : '#c9403a', label: v > 0 ? `10^${f2(lt)}` : '0.0 !' }], vlines: nz <= 1000 ? [{ x: nz, label: `0.0 from n = ${nz}`, color: '#c9403a' }] : [] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ p<sup>n</sup> = ${v.toExponential(3)}: still a normal number. Here multiplying works, ${nz <= 1000 ? `but it becomes 0.0 from n = ${nz}` : 'and with this p it stays above 0 up to n = 1000'}.`, `✅ p<sup>n</sup> = ${v.toExponential(3)}: innum normal number. Inga multiply work aagum, ${nz <= 1000 ? `aana n = ${nz}-la irundhu 0.0 aagum` : 'indha p-ku n = 1000 varaikkum 0-ku mela irukkum'}.`) : z === 'mid' ? L2(`⚠ p<sup>n</sup> = ${v.toExponential(3)}: a subnormal number. Precision is being lost; a few more factors and it is 0.`, `⚠ p<sup>n</sup> = ${v.toExponential(3)}: subnormal number. Precision poyittu irukku; innum konjam factors-la 0.`) : L2(`❌ The computed product is <b>0.0</b> (the true value is 10<sup>${f2(lt)}</sup>). Two classes would both score 0 and could not be compared. The log-sum ${f2(ls)} has no problem.`, `❌ Calculate aana product <b>0.0</b> (unmaiyaana value 10<sup>${f2(lt)}</sup>). Rendu classes-um 0 score vaangi compare panna mudiyaadhu. Log-sum ${f2(ls)}-ku problem illa.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('product', 'product')} = ${v === 0 ? '0.0' : v.toExponential(3)}</div>${tex(`\\log_{10}(${p}^{${n}}) = ${n} \\times ${f4(Math.log10(p))} = ${f2(lt)}`)}${tex(`\\sum \\ln p = ${n} \\times \\ln ${p} = ${n} \\times (${f4(Math.log(p))}) = ${f2(ls)}`)}<p class="stepinfo">${L2('The log-sum keeps all the information; to compare classes, compare their log-sums.', 'Log-sum ella information-ayum vechukkum; classes compare panna avanga log-sums-a compare pannunga.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>${L2('computed product', 'calculate aana product')}</th><th>${L2('true value', 'unmaiyaana value')}</th><th>${L2('log-sum (ln)', 'log-sum (ln)')}</th><th>zone</th></tr>${[10, 100, 200, 300, 330, 500, 1000].map(t => { const q = prodOf(t, p); return `<tr class="${t === n ? 'cur' : ''}"><td>${t}</td><td>${q === 0 ? '0.0' : q.toExponential(2)}</td><td>10^${f2(t * Math.log10(p))}</td><td>${f2(t * Math.log(p))}</td><td>${ZI[zoneOfV(q)]}</td></tr>`; }).join('')}<tr class="cur"><td>${n}</td><td>${v === 0 ? '0.0' : v.toExponential(2)}</td><td>10^${f2(lt)}</td><td>${f2(ls)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n', min: 1, max: 1000, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl2'), { label: 'p', min: 0.01, max: 0.5, step: 0.01, value: p, onInput: v => { p = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your table', tag: 'Exam working',
    intro: { word: 'A full Naive Bayes calculation, the exam way', plain: 'An exam question gives a small table of categorical features with a class column and a new example. You write the priors, every likelihood as a fraction, the two (or more) scores, the decision, and the normalised probabilities.',
      maths: '(1) P(c) = N_c / N → (2) P(xᵢ | c) = (N_{xᵢ,c} + α)/(N_c + α kᵢ) for each feature → (3) score(c) = P(c) ∏ P(xᵢ | c) → (4) argmax → (5) P(c | x) = score(c) / Σ score.',
      ml: 'This is exactly what <code>train</code> + <code>predict</code> (α = 0) or <code>predict_log</code> (α &gt; 0) compute. Use α = 0 to match the textbook answer and α = 1 when a zero appears.',
      eg: 'The default is PlayTennis with Sunny, Cool, High, Strong and α = 0: 0.0053 vs 0.0206 → No, 79.5%.',
      tg: { plain: 'Exam question oru chinna categorical features table-um class column-um pudhu example-um kudukkum. Priors, ovvoru likelihood-um fraction-aa, rendu (illa adhiga) scores, mudivu, normalise aana probabilities ezhudhanum.',
        maths: '(1) P(c) = N_c / N → (2) ovvoru feature-kkum P(xᵢ | c) = (N_{xᵢ,c} + α)/(N_c + α kᵢ) → (3) score(c) = P(c) ∏ P(xᵢ | c) → (4) argmax → (5) P(c | x) = score(c) / Σ score.',
        ml: '<code>train</code> + <code>predict</code> (α = 0) illa <code>predict_log</code> (α &gt; 0) calculate pannuradhu idhe dhaan. Textbook answer match aaga α = 0, zero vandhaa α = 1.',
        eg: 'Default PlayTennis, Sunny, Cool, High, Strong, α = 0: 0.0053 vs 0.0206 → No, 79.5%.' } },
    say: 'Type one row per line (feature values separated by spaces or commas, <b>class last</b>), the new example (feature values only) and α. Every exam step appears below, then the table of factors.',
    say_tg: 'Line-ku oru row type pannunga (feature values space illa comma vittu, <b>class kadaisila</b>), pudhu example (feature values mattum), α. Exam steps ellam keezha varum, appuram factors table.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Training rows (class last)', 'Training rows (class kadaisila)')}<textarea data-k="db" rows="8" style="font:inherit;font-family:var(--mono);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:#fffdf3">${TEN.map(r => r.join(' ')).join('\n')}</textarea></label><label>${L2('New example', 'Pudhu example')}<input type="text" data-k="x" value="${NEWDAY.join(' ')}"></label><label>α<input type="number" min="0" step="0.5" data-k="a" value="0"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('no zero factor and a clear winner (≥ 60%)', 'zero factor illa, thelivaana winner (≥ 60%)')}</span><span class="z-mid">⚠ ${L2('a close call: the winner has less than 60%', 'close call: winner-ku 60%-ku kammi')}</span><span class="z-bad">❌ ${L2('a zero factor kills a class: use α = 1', 'zero factor oru class-a kollum: α = 1 use pannunga')}</span></div><div class="outlab">${L2('Every factor (impact table)', 'Ovvoru factor (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const clean = s => String(s || '').split(/[\s,]+/).map(t => t.trim().replace(/[<>&"']/g, '')).filter(Boolean);
      const go = () => {
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        const rows = String(g('db').value || '').split(/\r?\n/).map(clean).filter(r => r.length);
        const x = clean(g('x').value), al = Math.max(0, +g('a').value || 0);
        const m = rows.length ? rows[0].length - 1 : 0;
        const fail = msg => { box.innerHTML = `<div class="warn">${msg}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; };
        if (rows.length < 2 || m < 1) return fail(L2('Type at least 2 rows, each with at least one feature and the class.', 'Kammiyaa 2 rows type pannunga, ovvonnulayum oru feature-um class-um.'));
        if (rows.some(r => r.length !== m + 1)) return fail(L2(`Every row must have ${m + 1} values (${m} features + class).`, `Ovvoru row-layum ${m + 1} values venum (${m} features + class).`));
        if (rows.length > 40) return fail(L2('Keep it to 40 rows or fewer for a hand calculation.', 'Kaila calculate panna 40 rows illa kammi vechukkonga.'));
        if (x.length !== m) return fail(L2(`The new example needs exactly ${m} feature values.`, `Pudhu example-ku sariyaa ${m} feature values venum.`));
        const res = nbRun(rows, x, al), N = rows.length, A = MK.nice(al);
        const zero = res.some(r => r.score === 0), best = res.slice().sort((p, q) => q.score - p.score)[0];
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`${N} rows, ${m} features, classes: ${res.map(r => `${esc(r.c)} (${r.nc})`).join(', ')}.`, `${N} rows, ${m} features, classes: ${res.map(r => `${esc(r.c)} (${r.nc})`).join(', ')}.`)}</div><div class="mh-sm">${res.map(r => `P(${esc(r.c)}) = ${r.nc}/${N} = ${f4(r.prior)}`).join(' · ')}</div></li>`;
        res.forEach(r => {
          h += `<li><div class="mh-st"><b>${L2('Class', 'Class')} ${esc(r.c)}</b></div>${r.fac.map((f, i) => `<div class="mh-sm">P(x${i + 1} = ${esc(f.v)} | ${esc(r.c)}) = (${f.n}${al ? ' + ' + A : ''}) / (${f.nc}${al ? ` + ${A} × ${f.k}` : ''}) = ${f4(f.p)}${f.p === 0 ? ` <b style="color:var(--red)">← 0</b>` : ''}</div>`).join('')}<div class="mh-sm"><b>score(${esc(r.c)})</b> = ${f4(r.prior)} × ${r.fac.map(f => f4(f.p)).join(' × ')} = <b>${sci(r.score)}</b>${r.score > 0 ? ` · ln = ${f3(r.log)}` : ''}</div></li>`;
        });
        const tot = sum(res.map(r => r.score));
        h += `<li><div class="mh-st"><b>${L2('Decision and normalising', 'Mudivu, normalise')}</b></div>${tot > 0 ? res.map(r => `<div class="mh-sm">P(${esc(r.c)} | x) = ${sci(r.score)} / ${sci(tot)} = ${f3(r.post)}</div>`).join('') : `<div class="mh-sm">${L2('Every score is 0: use α > 0.', 'Ella score-um 0: α > 0 use pannunga.')}</div>`}</li></ol><div class="mh-ans">${tot > 0 ? L2(`Predicted class: ${esc(best.c)} (P = ${f3(best.post)})`, `Predict aagura class: ${esc(best.c)} (P = ${f3(best.post)})`) : L2('No decision possible', 'Mudivu panna mudiyaadhu')}</div>`;
        box.innerHTML = h;
        const z = zero ? 'bad' : best.post < 0.6 ? 'mid' : 'ok';
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ${esc(best.c)} wins with ${pct(best.post)}. No factor is zero, so every feature took part.`, `✅ ${esc(best.c)} ${pct(best.post)}-oda jeyikkudhu. Endha factor-um zero illa, so ovvoru feature-um pangu eduthudhu.`) : z === 'mid' ? L2(`⚠ ${esc(best.c)} wins with only ${pct(best.post)}: a close call. Small changes in the counts (or α) could flip it.`, `⚠ ${esc(best.c)} ${pct(best.post)} mattum: close call. Counts-la (illa α-la) chinna maatram adha thiruppalaam.`) : L2(`❌ A zero factor makes ${res.filter(r => r.score === 0).map(r => esc(r.c)).join(', ')} score 0, whatever the other features say. Set α = 1 (Laplace).`, `❌ Oru zero factor ${res.filter(r => r.score === 0).map(r => esc(r.c)).join(', ')}-a score 0 aakkudhu, matha features enna sonnaalum. α = 1 (Laplace) podunga.`)}</div>`;
        imp.innerHTML = `<table class="impact"><tr><th>${L2('class', 'class')}</th><th>P(c)</th>${x.map((v, i) => `<th>P(${esc(v)} | c)</th>`).join('')}<th>score</th><th>P(c | x)</th></tr>${res.map(r => `<tr class="${r === best && tot > 0 ? 'cur' : ''}"><td>${esc(r.c)}</td><td>${f4(r.prior)}</td>${r.fac.map(f => `<td>${f.n}/${f.nc}${al ? '*' : ''} = ${f4(f.p)}</td>`).join('')}<td>${sci(r.score)}</td><td>${tot > 0 ? f3(r.post) : '—'}</td></tr>`).join('')}</table>${al ? `<p class="stepinfo">${L2(`* smoothed with α = ${A}`, `* α = ${A}-oda smooth`)}</p>` : ''}`;
      };
      el.querySelectorAll('.calcin input, .calcin textarea').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const PY_SMS_BIG = `train = [
    ("win free cash now", "spam"),
    ("free recharge offer now", "spam"),
    ("win cash prize", "spam"),
    ("claim your prize money today", "spam"),
    ("lottery winner claim cash now", "spam"),
    ("free offer only today", "spam"),
    ("call me now", "ham"),
    ("class at ten tomorrow", "ham"),
    ("come for lunch now", "ham"),
    ("free period after lunch", "ham"),
    ("send the notes today", "ham"),
    ("call amma after class", "ham"),
]
test = [
    ("free cash prize today", "spam"),
    ("claim free recharge now", "spam"),
    ("win money now", "spam"),
    ("you are a lottery winner", "spam"),
    ("lunch after class today", "ham"),
    ("call me after the exam", "ham"),
    ("claim your hall ticket today", "ham"),
    ("send me the notes now", "ham"),
]`;
const EXAMPLES = [
  { t: 'Naive Bayes by counting, from scratch', kind: 'Data written in the code',
    say: 'The 14 PlayTennis days are <b>written into the code</b>. <code>train</code> fills two dictionaries in one pass: <code>class_count</code> (class → rows) and <code>cond_count</code> ((feature, value, class) → rows). <code>predict</code> multiplies the prior by one count ratio per feature. Press <b>Trace step by step</b> and watch the counts grow one row at a time, then the two scores being built.',
    say_tg: '14 PlayTennis naatkal <b>code-laye ezhudhirukku</b>. <code>train</code> oru pass-la rendu dictionaries fill pannum: <code>class_count</code> (class → rows), <code>cond_count</code> ((feature, value, class) → rows). <code>predict</code> prior-a feature-ku oru count ratio-aal multiply pannum. <b>Trace step by step</b> press panni counts oru oru row-aa valarradhaiyum, rendu scores kattapadradhaiyum paarunga.',
    code: `${PY_DATA}

${PY_TRAIN}

${PY_PRED}

class_count, cond_count = train(data)
print("class counts:", class_count)
print("P(Sunny | Yes) =", cond_count[(0, "Sunny", "Yes")], "/", class_count["Yes"])

x = ("Sunny", "Cool", "High", "Strong")
scores = predict(x, class_count, cond_count)
for c in scores:
    print(c, "score =", round(scores[c], 4))
total = sum(scores.values())
for c in scores:
    print("P(" + c + " | x) =", round(scores[c] / total, 3))
print("prediction:", max(scores, key=scores.get))`,
    vars: [['class_count', 'dictionary: class → number of rows', '+1 for every row of that class', 'N_No = 5, N_Yes = 9'], ['cond_count', 'dictionary: (feature i, value, class) → rows', '+1 for every row with that value and class', 'N(Sunny, Yes) = 2, …'], ['x', 'the new day', 'written in the code', '(Sunny, Cool, High, Strong)'], ['score', 'prior × likelihoods built so far', 'starts at nc / N, then *= count / nc', 'P(c) ∏ P(xᵢ | c)'], ['scores', 'dictionary: class → unnormalised score', 'one entry per class', 'No 0.0206, Yes 0.0053'], ['total', 'sum of the scores', '<code>sum(scores.values())</code>', '0.025862']],
    vars_tg: [['dictionary: class → rows ennikkai', 'andha class-oda ovvoru row-kkum +1'], ['dictionary: (feature i, value, class) → rows', 'andha value, class irukura ovvoru row-kkum +1'], ['pudhu naal', 'code-la ezhudhirukku'], ['ippo varaikkum katna prior × likelihoods', 'nc / N-la start, appuram *= count / nc'], ['dictionary: class → normalise pannaadha score', 'class-ku oru entry'], ['scores-oda sum', '<code>sum(scores.values())</code>']],
    help: { problem: 'Train Naive Bayes on the 14 days and classify (Sunny, Cool, High, Strong).',
      formulas: [[R`\text{score}(c) = \frac{N_c}{N}\prod_{i}\frac{N_{x_i,c}}{N_c}`, L2s('the counting form of Naive Bayes', 'Naive Bayes-oda counting form')]],
      steps: [['Class counts (No appears first, in row D1).', R`\{\text{No}: 5,\ \text{Yes}: 9\}`], ['One looked-up count.', R`N(\text{Sunny}, \text{Yes}) = 2 \Rightarrow \tfrac29`], ['Scores.', R`s_{\text{No}} = 0.0206,\quad s_{\text{Yes}} = 0.0053`], ['Normalise.', R`P(\text{No}\mid x) = 0.795,\quad P(\text{Yes}\mid x) = 0.205`]],
      answer: 'prediction: No (0.795).',
      tg: { problem: '14 naatkal-la Naive Bayes train panni (Sunny, Cool, High, Strong)-a classify pannunga.',
        steps: ['Class counts (D1 row-la No first varudhu).', 'Oru look-up count.', 'Scores.', 'Normalise.'],
        answer: 'prediction: No (0.795).' } } },

  { t: 'Laplace smoothing and log-probabilities', kind: 'Data written in the code',
    say: 'The day <b>Overcast, Cool, High, Strong</b> has a zero count (Overcast never with No). First the plain <code>predict</code> shows the false certainty; then <code>predict_log</code> adds α = 1 to every count and <b>adds logs</b> instead of multiplying, and <code>normalise</code> turns the log-scores back into probabilities with the log-sum-exp trick.',
    say_tg: '<b>Overcast, Cool, High, Strong</b> naal-ku oru zero count irukku (No-oda Overcast varave illa). Modhalla plain <code>predict</code> poi certainty-a kaattum; appuram <code>predict_log</code> ovvoru count-kkum α = 1 add panni, multiply-ku badhila <b>logs add</b> pannum; <code>normalise</code> log-sum-exp trick vechu log-scores-a thirumba probabilities-aa maathum.',
    code: `import math

${PY_DATA}

${PY_TRAIN}

${PY_PRED}

${PY_LOG}

class_count, cond_count = train(data)
n_values = [len({row[i] for row in data}) for i in range(4)]
print("values per feature:", n_values)

x = ("Overcast", "Cool", "High", "Strong")
plain = predict(x, class_count, cond_count)
print("no smoothing:", {c: round(s, 4) for c, s in plain.items()})

logs = predict_log(x, class_count, cond_count, n_values, alpha=1)
print("log-scores:", {c: round(s, 3) for c, s in logs.items()})
probs = normalise(logs)
print("with alpha = 1:", {c: round(p, 3) for c, p in probs.items()})`,
    vars: [['n_values', 'number of different values of each feature', '<code>len({row[i] for row in data})</code>', 'k = [3, 3, 2, 2]'], ['plain', 'scores without smoothing', 'predict(...)', 'No = 0 (zero count)'], ['p', 'smoothed likelihood of one feature value', '(count + α) / (nc + α·k)', 'P(Overcast | No) = 1/8'], ['logs', 'dictionary: class → log-score', 'log P(c) + Σ log p', 'No −5.391, Yes −4.439'], ['m', 'the largest log-score', '<code>max(logs.values())</code>', '−4.439'], ['probs', 'normalised probabilities', 'exp(s − m) / total', 'Yes 0.722, No 0.278']],
    vars_tg: [['ovvoru feature-oda vera vera values ennikkai', '<code>len({row[i] for row in data})</code>'], ['smoothing illaadha scores', 'predict(...)'], ['oru feature value-oda smoothed likelihood', '(count + α) / (nc + α·k)'], ['dictionary: class → log-score', 'log P(c) + Σ log p'], ['periya log-score', '<code>max(logs.values())</code>'], ['normalise aana probabilities', 'exp(s − m) / total']],
    help: { problem: 'Classify (Overcast, Cool, High, Strong) without smoothing and with Laplace smoothing, working in logs.',
      formulas: [[R`\hat P(v\mid c) = \frac{N_{v,c}+1}{N_c + k}`, L2s('Laplace smoothing', 'Laplace smoothing')], [R`P(c\mid x) = \frac{e^{s_c - m}}{\sum e^{s_{c'} - m}}`, L2s('log-sum-exp normalising', 'log-sum-exp normalise')]],
      steps: [['Without smoothing.', R`s_{\text{No}} = \tfrac{5}{14}\cdot\tfrac05\cdots = 0,\quad s_{\text{Yes}} = 0.0106`], ['Smoothed log-score of No.', R`\ln\tfrac{5}{14} + \ln\tfrac18 + \ln\tfrac28 + \ln\tfrac57 + \ln\tfrac47 = -5.391`], ['Smoothed log-score of Yes.', R`\ln\tfrac{9}{14} + \ln\tfrac{5}{12} + \ln\tfrac{4}{12} + 2\ln\tfrac{4}{11} = -4.439`], ['Normalise.', R`P(\text{Yes}\mid x) = \tfrac{1}{1 + e^{-5.391 + 4.439}} = \tfrac{1}{1 + 0.386} = 0.722`]],
      answer: 'No smoothing: No = 0 (Yes certain). α = 1: Yes 0.722, No 0.278.',
      tg: { problem: '(Overcast, Cool, High, Strong)-a smoothing illaama-vum Laplace smoothing-oda-vum, logs-la classify pannunga.',
        steps: ['Smoothing illaama.', 'No-oda smoothed log-score.', 'Yes-oda smoothed log-score.', 'Normalise.'],
        answer: 'Smoothing illa: No = 0 (Yes certain). α = 1: Yes 0.722, No 0.278.' } } },

  { t: 'Gaussian Naive Bayes with numpy', kind: 'Library: numpy, matplotlib',
    say: 'The same days with <b>numeric</b> temperature and humidity. For each class numpy computes the mean and the sample variance (<code>ddof=1</code>), the Gaussian density at 66 °F and 90 %, and multiplies them with the categorical factors for Sunny and Strong. The plot shows the two temperature curves. Press <b>Run</b> (numpy and matplotlib load the first time).',
    say_tg: 'Adhe naatkal <b>numeric</b> temperature, humidity-oda. Ovvoru class-kkum numpy mean, sample variance (<code>ddof=1</code>), 66 °F, 90 %-la Gaussian density calculate panni, Sunny, Strong-oda categorical factors-oda multiply pannum. Plot rendu temperature curves-a kaattum. <b>Run</b> press pannunga (first time numpy, matplotlib load aagum).',
    code: `import numpy as np
import matplotlib.pyplot as plt

temp = np.array([85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71])
hum = np.array([85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91])
play = np.array(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
                 "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])

def gauss(x, mu, var):
    return np.exp(-(x - mu) ** 2 / (2 * var)) / np.sqrt(2 * np.pi * var)

sunny = {"Yes": 2 / 9, "No": 3 / 5}      # categorical factors, counted as before
strong = {"Yes": 3 / 9, "No": 3 / 5}
scores = {}
for c in ["Yes", "No"]:
    mask = play == c
    prior = mask.mean()
    mt, vt = temp[mask].mean(), temp[mask].var(ddof=1)
    mh, vh = hum[mask].mean(), hum[mask].var(ddof=1)
    ft, fh = gauss(66, mt, vt), gauss(90, mh, vh)
    scores[c] = prior * sunny[c] * ft * fh * strong[c]
    print(c, "temp mean %.2f var %.2f f(66) %.4f" % (mt, vt, ft))
    print(c, "hum  mean %.2f var %.2f f(90) %.4f" % (mh, vh, fh))
total = sum(scores.values())
for c in scores:
    print(c, "score %.3e  P = %.3f" % (scores[c], scores[c] / total))

xs = np.linspace(50, 100, 200)
for c, col in [("Yes", "teal"), ("No", "crimson")]:
    m = play == c
    plt.plot(xs, gauss(xs, temp[m].mean(), temp[m].var(ddof=1)), color=col, label=c)
plt.axvline(66, color="orange", linestyle="--", label="66 F")
plt.xlabel("temperature (F)")
plt.ylabel("density f(x | class)")
plt.legend()
plt.show()`,
    vars: [['mask', 'True for the rows of class c', '<code>play == c</code>', 'rows of c'], ['prior', 'share of rows in class c', '<code>mask.mean()</code> (True = 1)', '9/14, 5/14'], ['mt, vt', 'mean and sample variance of temperature in class c', '<code>.mean()</code>, <code>.var(ddof=1)</code>', 'Yes: 73, 38'], ['ft, fh', 'Gaussian densities at 66 and 90', 'gauss(x, μ, σ²)', 'f(66 | Yes) = 0.0340'], ['scores', 'dictionary: class → mixed score', 'prior × sunny × ft × fh × strong', 'Yes 3.58e-05, No 1.36e-04'], ['xs', '200 temperatures for the plot', '<code>np.linspace(50, 100, 200)</code>', 'x-axis']],
    vars_tg: [['class c rows-ku True', '<code>play == c</code>'], ['class c-la rows pangu', '<code>mask.mean()</code> (True = 1)'], ['class c-la temperature mean, sample variance', '<code>.mean()</code>, <code>.var(ddof=1)</code>'], ['66, 90-la Gaussian densities', 'gauss(x, μ, σ²)'], ['dictionary: class → mixed score', 'prior × sunny × ft × fh × strong'], ['plot-ku 200 temperatures', '<code>np.linspace(50, 100, 200)</code>']],
    help: { problem: 'Classify the day Sunny, 66 °F, humidity 90, Strong wind with Gaussian densities for the numeric features.',
      formulas: [[R`f(x) = \frac{1}{\sqrt{2\pi\sigma^2}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}`, L2s('normal density', 'normal density')]],
      steps: [['Yes temperature.', R`\mu = 73,\ \sigma^2 = 38,\ f(66) = 0.0340`], ['No temperature.', R`\mu = 74.6,\ \sigma^2 = 62.3,\ f(66) = 0.0279`], ['Humidity.', R`f(90\mid\text{Yes}) = 0.0221,\quad f(90\mid\text{No}) = 0.0380`], ['Scores.', R`s_Y = 3.58\times10^{-5},\quad s_N = 1.36\times10^{-4}`], ['Normalise.', R`P(\text{Yes}\mid x) = 0.208,\quad P(\text{No}\mid x) = 0.792`]],
      answer: 'No (0.792).',
      tg: { problem: 'Sunny, 66 °F, humidity 90, Strong wind naal-a numeric features-ku Gaussian densities vechu classify pannunga.',
        steps: ['Yes temperature.', 'No temperature.', 'Humidity.', 'Scores.', 'Normalise.'],
        answer: 'No (0.792).' } } },

  { t: 'scikit-learn: CategoricalNB and GaussianNB', kind: 'Library: scikit-learn',
    say: '<code>OrdinalEncoder</code> turns the words into numbers 0, 1, 2 (alphabetical per column). <code>CategoricalNB(alpha=1e-10)</code> reproduces our hand answer (almost no smoothing); <code>alpha=1</code> is Laplace. <code>GaussianNB</code> fits a mean and variance per class (it divides by n, not n − 1). Press <b>Run</b>; scikit-learn takes a few seconds to load.',
    say_tg: '<code>OrdinalEncoder</code> words-a 0, 1, 2 numbers-aa maathum (ovvoru column-um alphabetical). <code>CategoricalNB(alpha=1e-10)</code> namma kai answer-a thirumba kudukkum (kittatthatta smoothing illa); <code>alpha=1</code> Laplace. <code>GaussianNB</code> class-ku mean, variance fit pannum (n-aal divide, n − 1 illa). <b>Run</b> press pannunga; scikit-learn load aaga konjam seconds aagum.',
    code: `from sklearn.naive_bayes import CategoricalNB, GaussianNB
from sklearn.preprocessing import OrdinalEncoder

${PY_DATA}
X = [row[:4] for row in data]
y = [row[4] for row in data]

enc = OrdinalEncoder()
Xe = enc.fit_transform(X)
new = enc.transform([["Sunny", "Cool", "High", "Strong"]])
print("classes:", list(CategoricalNB().fit(Xe, y).classes_))

for a in [1e-10, 1.0]:
    model = CategoricalNB(alpha=a).fit(Xe, y)
    print("alpha", a, "->", model.predict(new)[0], model.predict_proba(new).round(4))

temp = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71]
hum = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91]
Xn = [[t, h] for t, h in zip(temp, hum)]
g = GaussianNB().fit(Xn, y)
print("means:", g.theta_.round(2).tolist())
print("variances:", g.var_.round(2).tolist())
print("66 F, 90 %:", g.predict([[66, 90]])[0], g.predict_proba([[66, 90]]).round(4))`,
    vars: [['enc', 'encoder: word → number, per column', '<code>OrdinalEncoder().fit_transform(X)</code>', 'Overcast 0, Rain 1, Sunny 2 …'], ['Xe', 'the 14 × 4 table as numbers', 'fit_transform', 'encoded table'], ['new', 'the new day encoded the same way', '<code>enc.transform</code>', '[[2, 0, 0, 0]]'], ['model', 'CategoricalNB with smoothing alpha', '.fit(Xe, y)', 'counts + α'], ['predict_proba', 'probabilities in the order of classes_ (No, Yes)', 'normalised scores', '[0.7954, 0.2046]'], ['g', 'GaussianNB on temperature and humidity only', '.fit(Xn, y)', 'θ = means, var_ = variances']],
    vars_tg: [['encoder: word → number, column-ku', '<code>OrdinalEncoder().fit_transform(X)</code>'], ['14 × 4 table numbers-aa', 'fit_transform'], ['adhe maadhiri encode aana pudhu naal', '<code>enc.transform</code>'], ['alpha smoothing-oda CategoricalNB', '.fit(Xe, y)'], ['classes_ order-la (No, Yes) probabilities', 'normalise aana scores'], ['temperature, humidity mattum vechu GaussianNB', '.fit(Xn, y)']],
    help: { problem: 'Check the hand answer with scikit-learn, with and without smoothing, and fit GaussianNB to the numeric features.',
      formulas: [[R`\hat P(v\mid c) = \frac{N_{v,c}+\alpha}{N_c+\alpha k}`, L2s('what CategoricalNB stores', 'CategoricalNB store pannuradhu')]],
      steps: [['α ≈ 0: our hand result (order No, Yes).', R`[0.7954,\ 0.2046] \Rightarrow \text{No}`], ['α = 1.', R`[0.7201,\ 0.2799] \Rightarrow \text{No}`], ['GaussianNB variances (÷ n).', R`\sigma^2_{\text{temp}\mid\text{Yes}} = \tfrac{304}{9} = 33.78`], ['Numeric features only.', R`P(\text{Yes}\mid 66, 90) = 0.5384`]],
      answer: 'CategoricalNB matches 0.795 / 0.205; with only temperature and humidity GaussianNB says Yes (0.538): Outlook and Wind carried the No evidence.',
      tg: { problem: 'Kai answer-a scikit-learn vechu, smoothing-oda-um illaama-um check panni, numeric features-ku GaussianNB fit pannunga.',
        steps: ['α ≈ 0: namma kai result (order No, Yes).', 'α = 1.', 'GaussianNB variances (÷ n).', 'Numeric features mattum.'],
        answer: 'CategoricalNB 0.795 / 0.205-oda match; temperature, humidity mattum-na GaussianNB Yes (0.538) sollum: No evidence Outlook, Wind-la irundhudhu.' } } },

  { t: 'SMS spam filter: CountVectorizer + MultinomialNB', kind: 'Data typed by the user',
    say: 'A real-world use. 12 training SMS and 8 test SMS are in the code. <code>CountVectorizer</code> builds the bag of words, <code>MultinomialNB</code> learns the word likelihoods (α = 1), and we print the <b>accuracy</b> and the <b>confusion matrix</b> on the test set. Then the program reads your own messages with <code>input()</code> and classifies each. Change the input box and run again.',
    say_tg: 'Real-world use. 12 training SMS, 8 test SMS code-la irukku. <code>CountVectorizer</code> bag of words kattum, <code>MultinomialNB</code> word likelihoods kathukkum (α = 1); test set-la <b>accuracy</b>, <b>confusion matrix</b> print pannrom. Appuram program unga messages-a <code>input()</code>-la padichu ovvonnaiyum classify pannum. Input box-a maathi thirumba run pannunga.',
    input: `3
free cash now
see you in class
you won a lottery`,
    code: `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score, confusion_matrix

${PY_SMS_BIG}

vec = CountVectorizer()
X = vec.fit_transform([m for m, c in train])
y = [c for m, c in train]
print("vocabulary size:", len(vec.vocabulary_))

nb = MultinomialNB(alpha=1.0).fit(X, y)
Xt = vec.transform([m for m, c in test])
yt = [c for m, c in test]
pred = nb.predict(Xt)
for (m, c), p in zip(test, pred):
    print(f"{m:32s} true={c:5s} predicted={p}")
print("accuracy:", accuracy_score(yt, pred))
print("confusion matrix (rows = true spam, ham):")
print(confusion_matrix(yt, pred, labels=["spam", "ham"]))

n = int(input("How many messages? "))
for _ in range(n):
    msg = input()
    p = nb.predict_proba(vec.transform([msg]))[0]
    spam = p[list(nb.classes_).index("spam")]
    print(f"{msg!r}: P(spam) = {spam:.3f} ->", "SPAM" if spam >= 0.5 else "inbox")`,
    vars: [['vec', 'bag-of-words builder', '<code>CountVectorizer()</code>', 'V = 29 words'], ['X', 'word-count matrix of the 12 training SMS', '<code>vec.fit_transform</code>', '12 × 29 counts'], ['nb', 'the trained multinomial model', '<code>MultinomialNB(alpha=1.0).fit(X, y)</code>', 'P(w | c) with add-one'], ['pred', 'predicted class of each test SMS', '<code>nb.predict(Xt)</code>', '7 of 8 correct'], ['confusion_matrix', 'table true × predicted', 'rows: spam, ham', '[[4 0] [1 3]]'], ['spam', 'P(spam | message) for a typed SMS', 'column "spam" of predict_proba', 'free cash now → 0.905']],
    vars_tg: [['bag-of-words builder', '<code>CountVectorizer()</code>'], ['12 training SMS-oda word-count matrix', '<code>vec.fit_transform</code>'], ['train aana multinomial model', '<code>MultinomialNB(alpha=1.0).fit(X, y)</code>'], ['ovvoru test SMS-oda predict aana class', '<code>nb.predict(Xt)</code>'], ['true × predicted table', 'rows: spam, ham'], ['type panna SMS-ku P(spam | message)', 'predict_proba-oda "spam" column']],
    help: { problem: 'Train a spam filter on 12 SMS, evaluate it on 8 test SMS, and classify new messages.',
      formulas: [[R`\text{accuracy} = \frac{\text{correct}}{\text{total}}`, L2s('share of correct predictions', 'correct predictions pangu')]],
      steps: [['Vocabulary from the training SMS.', R`|V| = 29`], ['Test predictions: one ham is called spam ("claim your hall ticket today": claim, your, today are spam words).', R`7 \text{ of } 8 \text{ correct}`], ['Accuracy.', R`\tfrac78 = 0.875`], ['Confusion matrix (rows true spam, ham; columns predicted spam, ham).', R`\begin{bmatrix} 4 & 0 \\ 1 & 3 \end{bmatrix}`]],
      answer: 'accuracy 0.875; the one error is a ham message with spam-like words.',
      tg: { problem: '12 SMS-la spam filter train panni, 8 test SMS-la evaluate panni, pudhu messages-a classify pannunga.',
        steps: ['Training SMS-la irundhu vocabulary.', 'Test predictions: oru ham spam-nu sollapadudhu ("claim your hall ticket today": claim, your, today spam words).', 'Accuracy.', 'Confusion matrix (rows true spam, ham; columns predicted spam, ham).'],
        answer: 'accuracy 0.875; ore thappu spam maadhiri words irukura oru ham message.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `labels = ["Yes", "No", "Yes", "Yes"]
counts = {}
for c in labels:
    counts[c] = counts.get(c, 0) + 1
print(counts)`, opts: ["{'Yes': 3, 'No': 1}", "{'No': 1, 'Yes': 3}", "{'Yes': 1, 'No': 1}"], ans: "{'Yes': 3, 'No': 1}",
    why: 'get(c, 0) returns the count so far (0 the first time), then +1. A dictionary keeps the order in which keys were first added: Yes first.',
    why_tg: 'get(c, 0) ippo varaikkum count-a kudukkum (first time 0), appuram +1. Dictionary keys modhal-la add aana order-a vechukkum: Yes first.' },
  { lv: 'b', code: `score = 9/14 * 2/9 * 3/9 * 3/9 * 3/9
print(round(score, 4))`, opts: ['0.0053', '0.0206', '0.0082'], ans: '0.0053',
    why: 'This is the Yes score of the new day: 0.6429 × 0.2222 × 0.3333³ = 0.005291, rounded to 0.0053. (0.0082 would be the likelihood without the prior.)',
    why_tg: 'Idhu pudhu naal-oda Yes score: 0.6429 × 0.2222 × 0.3333³ = 0.005291, round panna 0.0053. (0.0082 prior illaadha likelihood.)' },
  { lv: 'b', code: `count, n_class, k, alpha = 0, 5, 3, 1
print((count + alpha) / (n_class + alpha * k))`, opts: ['0.125', '0.0', '0.16666666666666666'], ans: '0.125',
    why: 'Laplace: (0 + 1) / (5 + 1 × 3) = 1/8 = 0.125. Forgetting the k gives 1/6.',
    why_tg: 'Laplace: (0 + 1) / (5 + 1 × 3) = 1/8 = 0.125. k-a marandhaa 1/6 varum.' },
  { lv: 'a', code: `p = 1.0
for i in range(400):
    p *= 0.1
print(p)`, opts: ['0.0', '1e-400', 'OverflowError'], ans: '0.0',
    why: 'The true value 10^−400 is far below the smallest float (≈ 5 × 10^−324), so the product silently underflows to 0.0. No error is raised.',
    why_tg: 'Unmaiyaana value 10^−400 chinna float-a (≈ 5 × 10^−324) vida romba keezha, so product sathamillaama 0.0-ku underflow aagum. Error varaadhu.' },
  { lv: 'a', code: `import math
logs = {"spam": -1000.0, "ham": -1001.0}
m = max(logs.values())
e = {c: math.exp(s - m) for c, s in logs.items()}
print(round(e["spam"] / sum(e.values()), 3))`, opts: ['0.731', '0.5', '1.0'], ans: '0.731',
    why: 'After subtracting m = −1000: e^0 = 1 and e^−1 = 0.368. 1 / 1.368 = 0.731. Without the shift, math.exp(−1000) would be 0.0 for both and the division would fail.',
    why_tg: 'm = −1000 kazhicha appuram: e^0 = 1, e^−1 = 0.368. 1 / 1.368 = 0.731. Shift illa-na math.exp(−1000) rendukkum 0.0, division fail aagum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'PlayTennis: compute the unnormalised score of <b>Yes</b> for the day Sunny, Cool, High, Strong: P(Yes)·P(Sunny|Yes)·P(Cool|Yes)·P(High|Yes)·P(Strong|Yes).', ans: 0.005291, tol: 0.0002, unit: '', hint: '9/14 × 2/9 × 3/9 × 3/9 × 3/9.',
    trap: v => Math.abs(v - 0.00823) < 0.0003 ? 'You forgot the prior 9/14.' : Math.abs(v - 0.0206) < 0.0005 ? 'That is the score of No.' : '',
    steps: [['Factors.', R`\tfrac{9}{14},\ \tfrac29,\ \tfrac39,\ \tfrac39,\ \tfrac39`], ['Product.', R`0.6429 \times 0.2222 \times 0.0370 = 0.005291`]], answer: '0.0053',
    tg: { q: 'PlayTennis: Sunny, Cool, High, Strong naal-ku <b>Yes</b>-oda normalise pannaadha score: P(Yes)·P(Sunny|Yes)·P(Cool|Yes)·P(High|Yes)·P(Strong|Yes).', hint: '9/14 × 2/9 × 3/9 × 3/9 × 3/9.', steps: ['Factors.', 'Product.'], answer: '0.0053', trap: 'Prior 9/14-a marandhuteenga.' } },
  { lv: 'b', q: 'With Laplace smoothing (α = 1), find P(Overcast | No). No has 5 days, Outlook has 3 values, and Overcast never occurs on a No day.', ans: 0.125, tol: 0.001, unit: '', hint: '(0 + 1) / (5 + 3).',
    trap: v => Math.abs(v - 1 / 6) < 0.002 ? 'Add α once for each of the 3 values: denominator 5 + 3.' : v === 0 ? 'That is the unsmoothed value; add α = 1.' : '',
    steps: [['Formula.', R`\frac{N_{v,c} + \alpha}{N_c + \alpha k}`], ['Value.', R`\frac{0 + 1}{5 + 3} = 0.125`]], answer: '0.125',
    tg: { q: 'Laplace smoothing (α = 1)-oda P(Overcast | No) kandupidinga. No-ku 5 naatkal, Outlook-ku 3 values, No naal-la Overcast varave illa.', hint: '(0 + 1) / (5 + 3).', steps: ['Formula.', 'Value.'], answer: '0.125', trap: '3 values-kkum ovvoru α: denominator 5 + 3.' } },
  { lv: 'b', q: 'A data set has <b>10 yes/no features</b> and 2 classes. How many probabilities must be estimated for the <b>full joint</b> likelihood P(x₁, …, x₁₀ | c)?', ans: 2046, tol: 0, unit: 'numbers', hint: '2¹⁰ combinations per class; they add to 1, so 2¹⁰ − 1 free numbers per class.',
    trap: v => v === 2048 ? 'In each class the 1024 probabilities add to 1, so one is not free: 2 × 1023.' : v === 20 ? '20 is the Naive Bayes count. The question asks for the full joint.' : '',
    steps: [['Combinations.', R`2^{10} = 1024`], ['Free numbers per class.', R`1024 - 1 = 1023`], ['Two classes.', R`2 \times 1023 = 2046`]], answer: '2046 (Naive Bayes needs only 20)',
    tg: { q: 'Oru data set-la <b>10 yes/no features</b>, 2 classes. <b>Full joint</b> likelihood P(x₁, …, x₁₀ | c)-ku evlo probabilities estimate pannanum?', hint: 'Class-ku 2¹⁰ combinations; kootuna 1, so class-ku 2¹⁰ − 1 free numbers.', steps: ['Combinations.', 'Class-ku free numbers.', 'Rendu classes.'], answer: '2046 (Naive Bayes-ku 20 podhum)', trap: 'Ovvoru class-layum 1024 probabilities kootuna 1, so onnu free illa: 2 × 1023.' } },
  { lv: 'a', q: 'The scores are s(Yes) = 0.005291 and s(No) = 0.020571. Find the posterior <b>P(No | x)</b>.', ans: 0.7954, tol: 0.003, unit: '', hint: 'Divide s(No) by s(Yes) + s(No).',
    trap: v => Math.abs(v - 0.020571) < 0.001 ? 'That is the score; normalise it.' : Math.abs(v - 0.2046) < 0.003 ? 'That is P(Yes | x).' : '',
    steps: [['Total.', R`0.005291 + 0.020571 = 0.025862`], ['Divide.', R`\tfrac{0.020571}{0.025862} = 0.7954`]], answer: '0.795',
    tg: { q: 'Scores s(Yes) = 0.005291, s(No) = 0.020571. Posterior <b>P(No | x)</b> kandupidinga.', hint: 's(No)-a s(Yes) + s(No)-aal divide pannunga.', steps: ['Total.', 'Divide.'], answer: '0.795', trap: 'Adhu score; normalise pannunga.' } },
  { lv: 'a', q: 'Gaussian NB: temperature in class Yes has mean μ = 73 and variance σ² = 38. Find the density <b>f(66 | Yes)</b>.', ans: 0.0340, tol: 0.0005, unit: '', hint: 'f = e^(−(66 − 73)² / (2 × 38)) / √(2π × 38).',
    trap: v => Math.abs(v - 0.0843) < 0.002 ? 'Use the variance 38 inside the square root, not the standard deviation.' : '',
    steps: [['Exponent.', R`-\frac{(66-73)^2}{2 \times 38} = -\frac{49}{76} = -0.6447`], ['Front factor.', R`\frac{1}{\sqrt{2\pi \times 38}} = \frac{1}{15.45} = 0.0647`], ['Density.', R`0.0647 \times e^{-0.6447} = 0.0647 \times 0.5248 = 0.0340`]], answer: '0.0340',
    tg: { q: 'Gaussian NB: class Yes-la temperature mean μ = 73, variance σ² = 38. Density <b>f(66 | Yes)</b> kandupidinga.', hint: 'f = e^(−(66 − 73)² / (2 × 38)) / √(2π × 38).', steps: ['Exponent.', 'Front factor.', 'Density.'], answer: '0.0340', trap: 'Square root-kulla variance 38 use pannunga, standard deviation illa.' } },
  { lv: 'a', q: 'Multinomial NB with add-one smoothing: the word "cash" appears <b>2</b> times among the <b>11</b> spam word tokens, and the vocabulary has <b>18</b> words. Find P(cash | spam).', ans: 0.1034, tol: 0.001, unit: '', hint: '(2 + 1) / (11 + 18).',
    trap: v => Math.abs(v - 2 / 11) < 0.002 ? 'That is unsmoothed. Add 1 to the count and |V| = 18 to the total.' : Math.abs(v - 3 / 12) < 0.002 ? 'Add the vocabulary size (18), not 1, to the denominator.' : '',
    steps: [['Formula.', R`\frac{n_{w,c} + 1}{N_c + |V|}`], ['Value.', R`\frac{2+1}{11+18} = \frac{3}{29} = 0.1034`]], answer: '3/29 = 0.1034',
    tg: { q: 'Add-one smoothing-oda Multinomial NB: "cash" word <b>11</b> spam word tokens-la <b>2</b> thadava varudhu, vocabulary-la <b>18</b> words. P(cash | spam) kandupidinga.', hint: '(2 + 1) / (11 + 18).', steps: ['Formula.', 'Value.'], answer: '3/29 = 0.1034', trap: 'Adhu smooth pannaadhadhu. Count-ku 1, total-ku |V| = 18 add pannunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'A close call: Rain, Mild, High, Weak', q: 'Use the PlayTennis frequency tables (no smoothing) to classify the day <b>Rain, Mild, High, Weak</b>, box by box.',
    steps: [{ l: 'Likelihood product for Yes: P(Rain|Yes)·P(Mild|Yes)·P(High|Yes)·P(Weak|Yes):', pre: R`\tfrac39\cdot\tfrac49\cdot\tfrac39\cdot\tfrac69 =`, ans: 0.03292, tol: 0.0005, hint: '216 / 6561.' },
      { l: 'Score of Yes (times the prior 9/14):', pre: R`s_{\text{Yes}} =`, ans: 0.021164, tol: 0.0003, hint: '0.03292 × 0.6429.' },
      { l: 'Score of No: 5/14 × P(Rain|No)·P(Mild|No)·P(High|No)·P(Weak|No):', pre: R`\tfrac{5}{14}\cdot\tfrac25\cdot\tfrac25\cdot\tfrac45\cdot\tfrac25 =`, ans: 0.018286, tol: 0.0003, hint: '0.3571 × 0.0512.' },
      { l: 'Posterior of Yes:', pre: R`P(\text{Yes}\mid x) =`, ans: 0.5365, tol: 0.003, hint: '0.021164 / (0.021164 + 0.018286).' }],
    answer: 'Yes wins narrowly: 0.0212 vs 0.0183, P(Yes | x) = 0.537.',
    tg: { t: 'Close call: Rain, Mild, High, Weak', q: 'PlayTennis frequency tables (smoothing illa) vechu <b>Rain, Mild, High, Weak</b> naal-a box by box classify pannunga.',
      steps: ['Yes-ku likelihood product: P(Rain|Yes)·P(Mild|Yes)·P(High|Yes)·P(Weak|Yes):', 'Yes score (prior 9/14-aal multiply):', 'No score: 5/14 × P(Rain|No)·P(Mild|No)·P(High|No)·P(Weak|No):', 'Yes-oda posterior:'],
      hints: ['216 / 6561.', '0.03292 × 0.6429.', '0.3571 × 0.0512.', '0.021164 / (0.021164 + 0.018286).'], answer: 'Yes konjam munnaadi: 0.0212 vs 0.0183, P(Yes | x) = 0.537.' } },
  { lv: 'a', t: 'Laplace smoothing: Overcast, Hot, High, Weak', q: 'Without smoothing, No gets score 0 (Overcast never with No). Redo the No side with α = 1 (Outlook and Temperature have 3 values, Humidity and Wind 2).',
    steps: [{ l: 'P(Overcast | No) smoothed:', pre: R`\tfrac{0+1}{5+3} =`, ans: 0.125, tol: 0.001, hint: '1/8.' },
      { l: 'P(Hot | No) smoothed (Hot on 2 No days):', pre: R`\tfrac{2+1}{5+3} =`, ans: 0.375, tol: 0.001, hint: '3/8.' },
      { l: 'P(High | No) smoothed (4 No days):', pre: R`\tfrac{4+1}{5+2} =`, ans: 0.7143, tol: 0.002, hint: '5/7.' },
      { l: 'Smoothed score of No, with P(Weak | No) = 3/7:', pre: R`s_{\text{No}} = \tfrac{5}{14}\cdot\tfrac18\cdot\tfrac38\cdot\tfrac57\cdot\tfrac37 =`, ans: 0.005125, tol: 0.0001, hint: 'Multiply all five numbers.' },
      { l: 'Given the smoothed score of Yes is 0.015496, find P(Yes | x):', pre: R`P(\text{Yes}\mid x) =`, ans: 0.7515, tol: 0.003, hint: '0.015496 / (0.015496 + 0.005125).' }],
    answer: 'Smoothed No score 0.00513; P(Yes | x) = 0.752 instead of a false 1.00.',
    tg: { t: 'Laplace smoothing: Overcast, Hot, High, Weak', q: 'Smoothing illaama No-ku score 0 (No-oda Overcast illa). No side-a α = 1-oda thirumba pannunga (Outlook, Temperature-ku 3 values, Humidity, Wind-ku 2).',
      steps: ['Smoothed P(Overcast | No):', 'Smoothed P(Hot | No) (2 No naatkal-la Hot):', 'Smoothed P(High | No) (4 No naatkal):', 'P(Weak | No) = 3/7-oda No-oda smoothed score:', 'Yes-oda smoothed score 0.015496-na P(Yes | x):'],
      hints: ['1/8.', '3/8.', '5/7.', 'Anju numbers-ayum multiply pannunga.', '0.015496 / (0.015496 + 0.005125).'], answer: 'Smoothed No score 0.00513; P(Yes | x) = 0.752, poi 1.00 illa.' } },
  { lv: 'a', t: 'Gaussian NB: humidity 90', q: 'Humidity | Yes: 86, 96, 80, 65, 70, 80, 70, 90, 75. Humidity | No has μ = 86.2, σ² = 94.7. Find the two densities at 90.',
    steps: [{ l: 'Mean of humidity for Yes:', pre: R`\mu_{\text{Yes}} = \tfrac{712}{9} =`, ans: 79.111, tol: 0.01, hint: 'Sum is 712.' },
      { l: 'Sample variance for Yes (sum of squared deviations = 834.89):', pre: R`\sigma^2_{\text{Yes}} = \tfrac{834.89}{8} =`, ans: 104.36, tol: 0.05, hint: 'Divide by n − 1 = 8.' },
      { l: 'Density f(90 | Yes):', pre: R`f(90\mid\text{Yes}) =`, ans: 0.02213, tol: 0.0003, hint: 'e^(−(90 − 79.11)² / (2 × 104.36)) / √(2π × 104.36).' },
      { l: 'Density f(90 | No):', pre: R`f(90\mid\text{No}) =`, ans: 0.03799, tol: 0.0004, hint: 'e^(−(90 − 86.2)² / (2 × 94.7)) / √(2π × 94.7).' }],
    answer: 'μ = 79.11, σ² = 104.36; f(90 | Yes) = 0.0221, f(90 | No) = 0.0380: humidity 90 favours No.',
    tg: { t: 'Gaussian NB: humidity 90', q: 'Humidity | Yes: 86, 96, 80, 65, 70, 80, 70, 90, 75. Humidity | No-ku μ = 86.2, σ² = 94.7. 90-la rendu densities kandupidinga.',
      steps: ['Yes-ku humidity mean:', 'Yes-ku sample variance (squared deviations sum = 834.89):', 'Density f(90 | Yes):', 'Density f(90 | No):'],
      hints: ['Sum 712.', 'n − 1 = 8-aal divide.', 'e^(−(90 − 79.11)² / (2 × 104.36)) / √(2π × 104.36).', 'e^(−(90 − 86.2)² / (2 × 94.7)) / √(2π × 94.7).'], answer: 'μ = 79.11, σ² = 104.36; f(90 | Yes) = 0.0221, f(90 | No) = 0.0380: humidity 90 No pakkam.' } },
];

/* ---------- Try it yourself ---------- */
const NEW_T = "('Sunny', 'Cool', 'High', 'Strong')";
const OV_T = "('Overcast', 'Cool', 'High', 'Strong')";
const MINI = "[('a', 'x', 'P'), ('a', 'y', 'P'), ('b', 'y', 'Q'), ('b', 'x', 'P')]";

const TRYIT = [
  { label: 'Basic', title: 'The prior P(c)', task: 'Complete <code>priors(labels)</code>: return a <b>dictionary</b> class → share of the labels in that class (count ÷ number of labels). The checks also call it with other labels.',
    starter: `${PY_DATA}
labels = [row[-1] for row in data]

def priors(labels):
    # count each class, then divide by len(labels)
    return {}

print({c: round(p, 3) for c, p in priors(labels).items()})`, input: '',
    tests: [['P(Yes) = 9/14', "isinstance(priors(labels), dict) and abs(priors(labels).get('Yes', 0) - 9/14) < 1e-9"], ['P(No) = 5/14', "isinstance(priors(labels), dict) and abs(priors(labels).get('No', 0) - 5/14) < 1e-9"], ['other labels: a 1, b 3', "priors(['a', 'b', 'b', 'b']) == {'a': 0.25, 'b': 0.75}"], ['prints Yes 0.643', /'Yes': 0\.643/]],
    hint: 'counts = {} → for c in labels: counts[c] = counts.get(c, 0) + 1 → return {c: n / len(labels) for c, n in counts.items()}',
    sol: `${PY_DATA}
labels = [row[-1] for row in data]

def priors(labels):
    counts = {}
    for c in labels:
        counts[c] = counts.get(c, 0) + 1
    return {c: n / len(labels) for c, n in counts.items()}

print({c: round(p, 3) for c, p in priors(labels).items()})`,
    tg: { task: '<code>priors(labels)</code>-a complete pannunga: class → andha class-la labels pangu (count ÷ labels ennikkai) <b>dictionary</b> return pannanum. Checks vera labels-oda-um call pannum.', plan: 'Empty dictionary → ovvoru label-kkum +1 → ovvoru count-ayum len(labels)-aal divide → return.', hint: 'counts = {} → for c in labels: counts[c] = counts.get(c, 0) + 1 → return {c: n / len(labels) for c, n in counts.items()}' } },

  { label: 'Basic', title: 'A likelihood by counting', task: 'Write <code>likelihood(data, i, value, c)</code>: among the rows of class <code>c</code> (last item of a row), return the share whose feature <code>i</code> equals <code>value</code>. No smoothing.',
    starter: `${PY_DATA}

def likelihood(data, i, value, c):
    # rows of class c; how many of them have row[i] == value?
    return None

print("P(Sunny | Yes) =", likelihood(data, 0, "Sunny", "Yes"))`, input: '',
    tests: [['P(Sunny | Yes) = 2/9', "likelihood(data, 0, 'Sunny', 'Yes') == 2/9"], ['P(High | No) = 4/5', "likelihood(data, 2, 'High', 'No') == 0.8"], ['P(Overcast | No) = 0', "likelihood(data, 0, 'Overcast', 'No') == 0"], ['other data', `likelihood(${MINI}, 1, 'y', 'P') == 1/3`], ['prints 0.2222', /0\.2222/]],
    hint: 'rows = [r for r in data if r[-1] == c] → return sum(1 for r in rows if r[i] == value) / len(rows)',
    sol: `${PY_DATA}

def likelihood(data, i, value, c):
    rows = [r for r in data if r[-1] == c]
    return sum(1 for r in rows if r[i] == value) / len(rows)

print("P(Sunny | Yes) =", likelihood(data, 0, "Sunny", "Yes"))`,
    tg: { task: '<code>likelihood(data, i, value, c)</code> ezhudhunga: class <code>c</code> rows-la (row-oda kadaisi item), feature <code>i</code> = <code>value</code> aana rows pangu return pannanum. Smoothing illa.', plan: 'Class c rows-a filter → avangala feature i = value aanadha count → class rows ennikkai-aal divide.', hint: 'rows = [r for r in data if r[-1] == c] → return sum(1 for r in rows if r[i] == value) / len(rows)' } },

  { label: 'Basic', title: 'Laplace smoothing', task: 'Write <code>smoothed(count, n_class, k, alpha=1)</code> = (count + α) / (n_class + α·k), where k is the number of values of the feature. Then print the smoothed P(Overcast | No).',
    starter: `def smoothed(count, n_class, k, alpha=1):
    # add alpha to the count and alpha * k to the class total
    return count / n_class

print("P(Overcast | No) =", smoothed(0, 5, 3))`, input: '',
    tests: [['P(Overcast | No) = 1/8', 'abs(smoothed(0, 5, 3) - 0.125) < 1e-9'], ['P(High | No) = 5/7', 'abs(smoothed(4, 5, 2) - 5/7) < 1e-9'], ['alpha = 2: (1 + 2)/(9 + 6)', 'abs(smoothed(1, 9, 3, alpha=2) - 0.2) < 1e-9'], ['prints 0.125', /=\s*0\.125\s*$/]],
    hint: 'return (count + alpha) / (n_class + alpha * k)',
    sol: `def smoothed(count, n_class, k, alpha=1):
    return (count + alpha) / (n_class + alpha * k)

print("P(Overcast | No) =", smoothed(0, 5, 3))`,
    tg: { task: '<code>smoothed(count, n_class, k, alpha=1)</code> = (count + α) / (n_class + α·k) ezhudhunga; k = feature-oda values ennikkai. Appuram smoothed P(Overcast | No) print pannunga.', plan: 'Numerator-la α, denominator-la α × k add → return.', hint: 'return (count + alpha) / (n_class + alpha * k)' } },

  { label: 'Challenge', title: 'Score every class, then normalise', task: 'Write <code>nb_scores(data, x)</code>: a dictionary class → P(c)·∏ P(xᵢ | c) (counts only, no smoothing); and <code>normalise(scores)</code>: divide every score by their total. The program prints the posterior of the new day.',
    starter: `${PY_DATA}

def nb_scores(data, x):
    # for each class c: prior = rows of c / all rows; multiply by each likelihood
    return {}

def normalise(scores):
    return scores

x = ("Sunny", "Cool", "High", "Strong")
print({c: round(p, 3) for c, p in normalise(nb_scores(data, x)).items()})`, input: '',
    tests: [['score(Yes) = 0.005291', `isinstance(nb_scores(data, ${NEW_T}), dict) and abs(nb_scores(data, ${NEW_T}).get('Yes', 0) - 0.005291) < 1e-5`], ['score(No) = 0.020571', `isinstance(nb_scores(data, ${NEW_T}), dict) and abs(nb_scores(data, ${NEW_T}).get('No', 0) - 0.020571) < 1e-5`], ['normalise({a: 1, b: 3})', "normalise({'a': 1, 'b': 3}) == {'a': 0.25, 'b': 0.75}"], ['other data: (a, y) → P 1/6, Q 1/4', `isinstance(nb_scores(${MINI}, ('a', 'y')), dict) and abs(nb_scores(${MINI}, ('a', 'y')).get('P', 0) - 1/6) < 1e-9 and nb_scores(${MINI}, ('a', 'y')).get('Q') == 0`], ['prints No 0.795', /'No': 0\.795/]],
    hint: 'for c in classes: rows = [r for r in data if r[-1] == c]; s = len(rows) / len(data); for i, v in enumerate(x): s *= sum(1 for r in rows if r[i] == v) / len(rows) · normalise: t = sum(scores.values()); return {c: s / t for c, s in scores.items()}',
    sol: `${PY_DATA}

def nb_scores(data, x):
    scores = {}
    for c in sorted({r[-1] for r in data}):
        rows = [r for r in data if r[-1] == c]
        s = len(rows) / len(data)
        for i, v in enumerate(x):
            s *= sum(1 for r in rows if r[i] == v) / len(rows)
        scores[c] = s
    return scores

def normalise(scores):
    t = sum(scores.values())
    return {c: s / t for c, s in scores.items()}

x = ("Sunny", "Cool", "High", "Strong")
print({c: round(p, 3) for c, p in normalise(nb_scores(data, x)).items()})`,
    tg: { task: '<code>nb_scores(data, x)</code> ezhudhunga: class → P(c)·∏ P(xᵢ | c) dictionary (counts mattum, smoothing illa); <code>normalise(scores)</code>: ovvoru score-ayum total-aal divide. Program pudhu naal-oda posterior print pannum.', plan: 'Classes set → ovvonnukkum rows filter → prior → ovvoru feature-kkum likelihood multiply → dictionary. normalise: total kandupidichu divide.', hint: 'for c in classes: rows = [r for r in data if r[-1] == c]; s = len(rows) / len(data); for i, v in enumerate(x): s *= sum(1 for r in rows if r[i] == v) / len(rows) · normalise: t = sum(scores.values()); return {c: s / t for c, s in scores.items()}' } },

  { label: 'Challenge', title: 'Log-scores and the log-sum-exp trick', task: 'Write <code>log_scores(data, x, alpha=1)</code>: class → log P(c) + Σ log P(xᵢ | c) with Laplace smoothing (k = number of different values of feature i in <code>data</code>); and <code>softmax_logs(logs)</code>: probabilities, <b>subtracting the largest log first</b> so that −1000 does not underflow.',
    starter: `import math
${PY_DATA}

def log_scores(data, x, alpha=1):
    # k_i = len({r[i] for r in data}); p = (count + alpha) / (nc + alpha * k_i); add math.log(p)
    return {}

def softmax_logs(logs):
    t = sum(math.exp(s) for s in logs.values())
    return {c: math.exp(s) / t for c, s in logs.items()}

x = ("Overcast", "Cool", "High", "Strong")
print({c: round(p, 3) for c, p in softmax_logs(log_scores(data, x)).items()})`, input: '',
    tests: [['log-score of Yes = −4.439', `isinstance(log_scores(data, ${OV_T}), dict) and abs(log_scores(data, ${OV_T}).get('Yes', 0) + 4.4391) < 1e-3`], ['log-score of No = −5.391', `isinstance(log_scores(data, ${OV_T}), dict) and abs(log_scores(data, ${OV_T}).get('No', 0) + 5.3914) < 1e-3`], ['softmax_logs survives −1000 and −1001', "abs(softmax_logs({'a': -1000.0, 'b': -1001.0})['a'] - 0.7311) < 1e-3"], ['equal logs → 0.5 each', "softmax_logs({'x': -5000.0, 'y': -5000.0}) == {'x': 0.5, 'y': 0.5}"], ['prints Yes 0.722', /'Yes': 0\.722/]],
    hint: 'm = max(logs.values()); e = {c: math.exp(s - m) for c, s in logs.items()}; t = sum(e.values()); return {c: v / t for c, v in e.items()}',
    sol: `import math
${PY_DATA}

def log_scores(data, x, alpha=1):
    logs = {}
    for c in sorted({r[-1] for r in data}):
        rows = [r for r in data if r[-1] == c]
        s = math.log(len(rows) / len(data))
        for i, v in enumerate(x):
            k = len({r[i] for r in data})
            n = sum(1 for r in rows if r[i] == v)
            s += math.log((n + alpha) / (len(rows) + alpha * k))
        logs[c] = s
    return logs

def softmax_logs(logs):
    m = max(logs.values())
    e = {c: math.exp(s - m) for c, s in logs.items()}
    t = sum(e.values())
    return {c: v / t for c, v in e.items()}

x = ("Overcast", "Cool", "High", "Strong")
print({c: round(p, 3) for c, p in softmax_logs(log_scores(data, x)).items()})`,
    tg: { task: '<code>log_scores(data, x, alpha=1)</code> ezhudhunga: Laplace smoothing-oda class → log P(c) + Σ log P(xᵢ | c) (k = <code>data</code>-la feature i-oda vera vera values ennikkai); <code>softmax_logs(logs)</code>: probabilities, −1000 underflow aagaama irukka <b>modhalla periya log-a kazhichu</b>.', plan: 'log_scores: ovvoru class-kkum log prior → ovvoru feature-kkum k, count, smoothed p → math.log(p) add. softmax_logs: m = max → exp(s − m) → total-aal divide.', hint: 'm = max(logs.values()); e = {c: math.exp(s - m) for c, s in logs.items()}; t = sum(e.values()); return {c: v / t for c, v in e.items()}' } },

  { label: 'Real-world', title: 'Gaussian NB: will they play at 66 °F?', story: 'A sports club records the temperature of every day. Use only the temperature to estimate the chance of play at 66 °F.', task: 'Write <code>fit_gaussian(values)</code> → <code>(mean, sample variance)</code> (divide by n − 1) and <code>gaussian_pdf(x, mean, var)</code>. The program then prints P(Yes | 66 °F) from the two class curves and the priors.',
    starter: `import math
temp = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
        "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]

def fit_gaussian(values):
    # mean, and sum of squared deviations / (n - 1)
    return 0.0, 1.0

def gaussian_pdf(x, mean, var):
    return 1.0

part = {}
for c in ["Yes", "No"]:
    vals = [t for t, p in zip(temp, play) if p == c]
    m, v = fit_gaussian(vals)
    part[c] = len(vals) / len(temp) * gaussian_pdf(66, m, v)
print("P(Yes | 66 F) =", round(part["Yes"] / (part["Yes"] + part["No"]), 4))`, input: '',
    tests: [['Yes temperatures: mean 73, variance 38', "isinstance(fit_gaussian([83, 70, 68, 64, 69, 75, 75, 72, 81]), tuple) and abs(fit_gaussian([83, 70, 68, 64, 69, 75, 75, 72, 81])[0] - 73) < 1e-9 and abs(fit_gaussian([83, 70, 68, 64, 69, 75, 75, 72, 81])[1] - 38) < 1e-9"], ['other data: [1, 2, 3] → (2, 1)', 'tuple(fit_gaussian([1, 2, 3])) == (2.0, 1.0)'], ['f(66 | 73, 38) = 0.0340', 'abs(gaussian_pdf(66, 73, 38) - 0.03396) < 1e-4'], ['standard normal at 0 = 0.3989', 'abs(gaussian_pdf(0, 0, 1) - 0.398942) < 1e-5'], ['prints P(Yes | 66 F) = 0.6865', /=\s*0\.686[45]/]],
    hint: 'm = sum(values) / len(values); v = sum((x - m) ** 2 for x in values) / (len(values) - 1) · pdf = math.exp(-(x - mean) ** 2 / (2 * var)) / math.sqrt(2 * math.pi * var)',
    sol: `import math
temp = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
        "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]

def fit_gaussian(values):
    m = sum(values) / len(values)
    v = sum((x - m) ** 2 for x in values) / (len(values) - 1)
    return m, v

def gaussian_pdf(x, mean, var):
    return math.exp(-(x - mean) ** 2 / (2 * var)) / math.sqrt(2 * math.pi * var)

part = {}
for c in ["Yes", "No"]:
    vals = [t for t, p in zip(temp, play) if p == c]
    m, v = fit_gaussian(vals)
    part[c] = len(vals) / len(temp) * gaussian_pdf(66, m, v)
print("P(Yes | 66 F) =", round(part["Yes"] / (part["Yes"] + part["No"]), 4))`,
    tg: { story: 'Oru sports club ovvoru naal temperature-ayum record pannudhu. Temperature mattum vechu 66 °F-la vilaiyaada chance estimate pannunga.', task: '<code>fit_gaussian(values)</code> → <code>(mean, sample variance)</code> (n − 1-aal divide), <code>gaussian_pdf(x, mean, var)</code> ezhudhunga. Appuram program rendu class curves, priors vechu P(Yes | 66 °F) print pannum.', plan: 'fit: mean → squared deviations sum → n − 1-aal divide → (m, v) tuple. pdf: exponent −(x − μ)²/(2σ²) → e^exponent ÷ √(2πσ²).', hint: 'm = sum(values) / len(values); v = sum((x - m) ** 2 for x in values) / (len(values) - 1) · pdf = math.exp(-(x - mean) ** 2 / (2 * var)) / math.sqrt(2 * math.pi * var)' } },

  { label: 'Real-world', title: 'Spam words: multinomial NB from scratch', story: 'Build the core of an SMS spam filter without any library: count words per class, then score a message with add-one smoothing in log space.', task: 'Complete <code>count_words(train_sms)</code> → <code>(counts, totals, docs, vocab)</code> (counts[c][w], word tokens per class, messages per class, set of words) and <code>p_spam(msg, counts, totals, docs, vocab)</code>: P(spam | msg) with prior docs[c]/all, add-one likelihoods (count + 1)/(totals[c] + |V|), logs, normalised. Words not in the vocabulary are skipped.',
    starter: `import math
${PY_SMS}

def count_words(train_sms):
    counts = {"spam": {}, "ham": {}}
    totals = {"spam": 0, "ham": 0}
    docs = {"spam": 0, "ham": 0}
    vocab = set()
    # for each (msg, c): docs[c] += 1; for each word w of msg.split():
    #   counts[c][w] += 1, totals[c] += 1, vocab.add(w)
    return counts, totals, docs, vocab

def p_spam(msg, counts, totals, docs, vocab):
    # log P(c) + sum of log((counts[c].get(w, 0) + 1) / (totals[c] + len(vocab))); then normalise
    return 0.5

model = count_words(train_sms)
for m in ["free cash now", "call me after lunch"]:
    print(m, "->", round(p_spam(m, *model), 3))`, input: '',
    tests: [['token totals: spam 11, ham 15', "count_words(train_sms)[1] == {'spam': 11, 'ham': 15}"], ['vocabulary of 18 words; counts["spam"]["cash"] = 2', "len(count_words(train_sms)[3]) == 18 and count_words(train_sms)[0]['spam'].get('cash') == 2"], ['P(spam | free cash now) = 0.833', 'abs(p_spam("free cash now", *count_words(train_sms)) - 0.8326) < 1e-3'], ['unknown words only → the prior 3/7', 'abs(p_spam("hello world", *count_words(train_sms)) - 3/7) < 1e-9'], ['other training data', "abs(p_spam('a', *count_words([('a a', 'spam'), ('b', 'ham')])) - 9/13) < 1e-9"], ['prints both messages', /free cash now -> 0\.833[\s\S]*lunch -> 0\.05/]],
    hint: 'p_spam: for c in ("spam", "ham"): s = math.log(docs[c] / sum(docs.values())); for w in msg.split(): if w in vocab: s += math.log((counts[c].get(w, 0) + 1) / (totals[c] + len(vocab))) · then m = max, exp(s − m), normalise, return the spam share',
    sol: `import math
${PY_SMS}

def count_words(train_sms):
    counts = {"spam": {}, "ham": {}}
    totals = {"spam": 0, "ham": 0}
    docs = {"spam": 0, "ham": 0}
    vocab = set()
    for msg, c in train_sms:
        docs[c] += 1
        for w in msg.split():
            counts[c][w] = counts[c].get(w, 0) + 1
            totals[c] += 1
            vocab.add(w)
    return counts, totals, docs, vocab

def p_spam(msg, counts, totals, docs, vocab):
    logs = {}
    for c in ("spam", "ham"):
        s = math.log(docs[c] / sum(docs.values()))
        for w in msg.split():
            if w in vocab:
                s += math.log((counts[c].get(w, 0) + 1) / (totals[c] + len(vocab)))
        logs[c] = s
    m = max(logs.values())
    e = {c: math.exp(s - m) for c, s in logs.items()}
    return e["spam"] / sum(e.values())

model = count_words(train_sms)
for m in ["free cash now", "call me after lunch"]:
    print(m, "->", round(p_spam(m, *model), 3))`,
    tg: { story: 'Endha library-um illaama SMS spam filter-oda core-a kattunga: class-ku words count panni, add-one smoothing-oda log space-la message-ku score podunga.', task: '<code>count_words(train_sms)</code> → <code>(counts, totals, docs, vocab)</code> (counts[c][w], class-ku word tokens, class-ku messages, words set), <code>p_spam(msg, counts, totals, docs, vocab)</code>: prior docs[c]/all, add-one likelihoods (count + 1)/(totals[c] + |V|), logs, normalise panna P(spam | msg) — rendaiyum complete pannunga. Vocabulary-la illaadha words skip.', plan: 'count_words: ovvoru message-kkum docs +1, ovvoru word-kkum counts, totals +1, vocab add. p_spam: ovvoru class-kkum log prior + vocab-la irukura words-oda log likelihoods → max kazhichu exp → spam pangu.', hint: 'p_spam: for c in ("spam", "ham"): s = math.log(docs[c] / sum(docs.values())); for w in msg.split(): if w in vocab: s += math.log((counts[c].get(w, 0) + 1) / (totals[c] + len(vocab))) · appuram m = max, exp(s − m), normalise, spam pangu return' } },

  { label: 'Project', title: 'A complete Naive Bayes classifier class', story: 'Put the whole topic together into a small, reusable classifier like scikit-learn\'s CategoricalNB: <b>fit</b> by counting, <b>predict_proba</b> with Laplace smoothing in log space and log-sum-exp, and <b>predict</b> by argmax. Then check it on PlayTennis.',
    task: 'Complete the class <code>NaiveBayes(alpha=1.0)</code>: <code>fit(X, y)</code> stores the class counts, the (i, value, class) counts and the number of values of each feature, and <b>returns self</b>; <code>predict_proba(x)</code> returns a dictionary class → probability; <code>predict(x)</code> returns the most probable class. The program prints the new day, the Overcast day and the training accuracy.',
    starter: `import math
${PY_DATA}
X = [row[:4] for row in data]
y = [row[4] for row in data]

class NaiveBayes:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        # self.class_count, self.cond_count, self.n_values (one number per feature)
        return self

    def predict_proba(self, x):
        # log prior + sum of log smoothed likelihoods, then log-sum-exp
        return {}

    def predict(self, x):
        p = self.predict_proba(x)
        return max(p, key=p.get) if p else None

nb = NaiveBayes(alpha=1.0).fit(X, y)
for day in [("Sunny", "Cool", "High", "Strong"), ("Overcast", "Cool", "High", "Strong")]:
    p = nb.predict_proba(day)
    print(day, "->", nb.predict(day), {c: round(v, 3) for c, v in sorted(p.items())})
acc = sum(nb.predict(x) == c for x, c in zip(X, y)) / len(y)
print("training accuracy:", round(acc, 3))`,
    sol: `import math
${PY_DATA}
X = [row[:4] for row in data]
y = [row[4] for row in data]

class NaiveBayes:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        self.class_count, self.cond_count = {}, {}
        for x, c in zip(X, y):
            self.class_count[c] = self.class_count.get(c, 0) + 1
            for i, v in enumerate(x):
                key = (i, v, c)
                self.cond_count[key] = self.cond_count.get(key, 0) + 1
        self.n_values = [len({x[i] for x in X}) for i in range(len(X[0]))]
        self.N = len(y)
        return self

    def predict_proba(self, x):
        logs = {}
        for c, nc in self.class_count.items():
            s = math.log(nc / self.N)
            for i, v in enumerate(x):
                n = self.cond_count.get((i, v, c), 0)
                s += math.log((n + self.alpha) / (nc + self.alpha * self.n_values[i]))
            logs[c] = s
        m = max(logs.values())
        e = {c: math.exp(s - m) for c, s in logs.items()}
        t = sum(e.values())
        return {c: v / t for c, v in e.items()}

    def predict(self, x):
        p = self.predict_proba(x)
        return max(p, key=p.get) if p else None

nb = NaiveBayes(alpha=1.0).fit(X, y)
for day in [("Sunny", "Cool", "High", "Strong"), ("Overcast", "Cool", "High", "Strong")]:
    p = nb.predict_proba(day)
    print(day, "->", nb.predict(day), {c: round(v, 3) for c, v in sorted(p.items())})
acc = sum(nb.predict(x) == c for x, c in zip(X, y)) / len(y)
print("training accuracy:", round(acc, 3))`,
    input: '',
    tests: [['new day, α = 1: P(No) = 0.7201', `isinstance(NaiveBayes(1.0).fit(X, y).predict_proba(${NEW_T}), dict) and abs(NaiveBayes(1.0).fit(X, y).predict_proba(${NEW_T}).get('No', 0) - 0.7201) < 1e-3`], ['α ≈ 0 reproduces the hand answer 0.7954', `abs(NaiveBayes(1e-9).fit(X, y).predict_proba(${NEW_T}).get('No', 0) - 0.7954) < 1e-3`], ['Overcast day → Yes with 0.7216', `NaiveBayes(1.0).fit(X, y).predict(${OV_T}) == 'Yes' and abs(NaiveBayes(1.0).fit(X, y).predict_proba(${OV_T}).get('Yes', 0) - 0.7216) < 1e-3`], ['probabilities add up to 1', `abs(sum(NaiveBayes(1.0).fit(X, y).predict_proba(('Rain', 'Mild', 'High', 'Weak')).values()) - 1) < 1e-9 if isinstance(NaiveBayes(1.0).fit(X, y).predict_proba(('Rain', 'Mild', 'High', 'Weak')), dict) and NaiveBayes(1.0).fit(X, y).predict_proba(('Rain', 'Mild', 'High', 'Weak')) else False`], ['other data', "NaiveBayes(1.0).fit([('a', 'x'), ('a', 'y'), ('b', 'y')], ['P', 'P', 'Q']).predict(('b', 'y')) == 'Q'"], ['prints the training accuracy 0.929', /training accuracy: 0\.929/]],
    hint: 'fit: two dictionaries like train(); n_values = [len({x[i] for x in X}) for i in range(len(X[0]))]; return self · predict_proba: the predict_log loop, then m = max, exp(s − m), divide by the total.',
    tg: { story: 'Mottha topic-ayum oru chinna, thirumba use panna mudiyura classifier-aa serunga, scikit-learn CategoricalNB maadhiri: counting vechu <b>fit</b>, log space-la Laplace smoothing + log-sum-exp-oda <b>predict_proba</b>, argmax vechu <b>predict</b>. Appuram PlayTennis-la check pannunga.',
      task: '<code>NaiveBayes(alpha=1.0)</code> class-a complete pannunga: <code>fit(X, y)</code> class counts, (i, value, class) counts, ovvoru feature values ennikkai store panni <b>self return</b> pannanum; <code>predict_proba(x)</code> class → probability dictionary; <code>predict(x)</code> adhiga probable class. Program pudhu naal, Overcast naal, training accuracy print pannum.',
      plan: '(1) fit: train() maadhiri rendu dictionaries, n_values, N; return self. (2) predict_proba: ovvoru class-kkum log prior + smoothed log likelihoods → max kazhichu exp → normalise. (3) predict already kuduthirukku.', hint: 'fit: train() maadhiri rendu dictionaries; n_values = [len({x[i] for x in X}) for i in range(len(X[0]))]; return self · predict_proba: predict_log loop, appuram m = max, exp(s − m), total-aal divide.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'An obvious spam SMS gets P(spam) = 0.0',
    story: 'Priya\'s phone has learnt from the 7 SMS of this topic and one more normal SMS from a classmate: "did you win the prize". Now a new SMS arrives: "win free prize call now". Four of its five words appear in the spam SMS, so P(spam) should be clearly above 0.5. Run the code: it prints P(spam) = 0.0, so the filter is 100 % sure that this is a normal SMS. One single word decided everything.',
    task: 'Make <code>score(sms, words, prior, V)</code> correct: it returns the Naive Bayes score of one class, the prior times P(w | class) for every word of the SMS. <code>words</code> holds all the word tokens of that class, and <code>V</code> is the vocabulary size. Change only the line that is wrong.',
    starter: `def score(sms, words, prior, V):
    s = prior
    for w in sms.split():
        s *= words.count(w) / len(words)
    return s

spam = ["win free cash now", "free recharge offer now",
        "win cash prize"]
ham = ["call me now", "class at ten tomorrow", "come for lunch now",
       "free period after lunch", "did you win the prize"]
sw, hw = " ".join(spam).split(), " ".join(ham).split()
V = len(set(sw + hw))
sms = "win free prize call now"
s, h = score(sms, sw, 3 / 8, V), score(sms, hw, 5 / 8, V)
print("P(spam) =", round(s / (s + h), 3))`, input: '',
    tests: [['"call" never appears in spam, yet P(call | spam) is not 0: it is 1/32', '(lambda x: isinstance(x, float) and abs(x - 1 / 32) < 1e-12)(score("call", sw, 1, V))'],
      ['Priya\'s SMS: P(spam) = 0.700, so it is spam', '(lambda s, h: isinstance(s, float) and isinstance(h, float) and s + h > 0 and abs(s / (s + h) - 0.6998) < 1e-4)(score("win free prize call now", sw, 3 / 8, V), score("win free prize call now", hw, 5 / 8, V))'],
      ['other words: score("a c", ["a", "b", "a"], 0.5, 3) = 0.5 × 3/6 × 1/6 = 1/24', '(lambda x: isinstance(x, float) and abs(x - 1 / 24) < 1e-12)(score("a c", ["a", "b", "a"], 0.5, 3))'],
      ['prints P(spam) = 0.7', /P\(spam\) = 0\.7\b/]],
    hint: '"call" never appears in the 11 spam words, so count / total gives 0, and one 0 makes the whole product 0. Add one to every count and V to the total (Laplace smoothing): (words.count(w) + 1) / (len(words) + V).',
    sol: `def score(sms, words, prior, V):
    s = prior
    for w in sms.split():
        s *= (words.count(w) + 1) / (len(words) + V)   # add-one
    return s

spam = ["win free cash now", "free recharge offer now",
        "win cash prize"]
ham = ["call me now", "class at ten tomorrow", "come for lunch now",
       "free period after lunch", "did you win the prize"]
sw, hw = " ".join(spam).split(), " ".join(ham).split()
V = len(set(sw + hw))
sms = "win free prize call now"
s, h = score(sms, sw, 3 / 8, V), score(sms, hw, 5 / 8, V)
print("P(spam) =", round(s / (s + h), 3))`,
    why: 'The word "call" never appeared in the 3 spam SMS, so P(call | spam) = 0/11 = 0. One zero in a product makes the whole product 0, so the other four words (win, free, prize, now) counted for nothing, and the filter was 100 % sure of ham. Not seeing a word in a small training set does not mean that it is impossible. <b>Laplace (add-one) smoothing</b> adds 1 to every count and V to the total: P(w | c) = (count + 1) / (N<sub>c</sub> + V), so no probability is ever 0 and every word keeps its vote (here P(spam) = 0.70). <b>Rule:</b> never let a probability estimated from counts be exactly 0; scikit-learn\'s MultinomialNB does this with <code>alpha=1</code>.',
    tg: { story: 'Priya phone indha topic-oda 7 SMS-la irundhum, oru classmate-oda innoru normal SMS-la irundhum kathukittirukku: "did you win the prize". Ippo oru pudhu SMS varudhu: "win free prize call now". Adhoda 5 words-la 4 spam SMS-la irukku, so P(spam) 0.5-ku nallaave mela irukkanum. Code-a run pannunga: P(spam) = 0.0 nu print aagudhu, adhaavadhu filter idhu normal SMS nu 100 % sure-aa irukku. Ore oru word ellathaiyum mudivu pannirukku.',
      task: '<code>score(sms, words, prior, V)</code>-a sariyaakkunga: oru class-oda Naive Bayes score-a return pannanum, adhaavadhu prior × SMS-oda ovvoru word-kkum P(w | class). <code>words</code>-la andha class-oda ella word tokens-um irukku, <code>V</code> vocabulary size. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → P(spam) 0.0 nu paarunga → "call" spam words-la irukkaa nu paarunga → adhoda P(w | spam) enna aagudhu nu yosinga → andha line-la smoothing serunga.',
      hint: '"call" 11 spam words-la oru thadava kooda illa, so count / total = 0, oru 0 mottha product-ayum 0 aakkum. Ovvoru count-kkum 1, total-kku V add pannunga (Laplace smoothing): (words.count(w) + 1) / (len(words) + V).',
      why: '"call" word 3 spam SMS-la oru thadava kooda varala, so P(call | spam) = 0/11 = 0. Product-la oru zero irundhaa mottha product-um 0, so matha naalu words (win, free, prize, now) edhuvum count aagala, filter ham nu 100 % sure aayiduchu. Chinna training set-la oru word-a paakkala na adhu impossible nu artham illa. <b>Laplace (add-one) smoothing</b> ovvoru count-kkum 1, total-kku V serkkum: P(w | c) = (count + 1) / (N<sub>c</sub> + V), so endha probability-um 0 aagaadhu, ovvoru word-um vote podum (inga P(spam) = 0.70). <b>Rule:</b> counts-la irundhu varra probability eppovum sariyaa 0 aaga koodaadhu; scikit-learn MultinomialNB idha <code>alpha=1</code>-oda pannum.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /math domain error/, en: '<b>math domain error</b>: you took <code>math.log(0)</code>. A zero count gives probability 0 and log 0 is −∞. Smooth first: <code>(count + alpha) / (nc + alpha * k)</code> with alpha &gt; 0.', tg: '<b>math domain error</b>: <code>math.log(0)</code> eduthirukkeenga. Zero count probability 0 kudukkum, log 0 = −∞. Modhalla smooth pannunga: alpha &gt; 0-oda <code>(count + alpha) / (nc + alpha * k)</code>.' },
  { code: /\/\s*\(\s*[\w.]+(\[[^\]]*\])?\s*\+\s*(self\.)?alpha\s*\)/, en: 'The denominator must add α <b>once for every value</b> of the feature: <code>nc + alpha * k</code>, not <code>nc + alpha</code>. Otherwise the smoothed probabilities of one feature do not add up to 1 (Overcast | No would be 1/6, not 1/8).', tg: 'Denominator feature-oda <b>ovvoru value-kkum</b> α add pannanum: <code>nc + alpha * k</code>, <code>nc + alpha</code> illa. Illa-na oru feature-oda smoothed probabilities kootuna 1 varaadhu (Overcast | No 1/8-ku badhila 1/6).' },
  { code: /math\.exp\(\s*\w+\s*\)/, no: /max\(/, en: 'Exponentiating a log-score directly (<code>math.exp(s)</code>) underflows to 0.0 for scores like −1000, and then you divide by 0. Subtract the largest log first: <code>m = max(logs.values())</code>, <code>math.exp(s - m)</code>.', tg: 'Log-score-a nera exponentiate panna (<code>math.exp(s)</code>) −1000 maadhiri scores-ku 0.0-ku underflow aagi, 0-aal divide aagum. Modhalla periya log-a kazhinga: <code>m = max(logs.values())</code>, <code>math.exp(s - m)</code>.' },
  { code: /\*=\s*math\.log/, en: 'In log space the factors are <b>added</b>, not multiplied: <code>s += math.log(p)</code>. Multiplying logs has no meaning (and a product of two negative logs is positive).', tg: 'Log space-la factors <b>add</b> aagum, multiply illa: <code>s += math.log(p)</code>. Logs-a multiply panna artham illa (rendu negative logs product positive aagum).' },
  { code: /\.var\(\s*\)|statistics\.pvariance/, en: '<code>np.var(x)</code> divides by n. The textbook (and these checks) use the <b>sample variance</b>, ÷ (n − 1): <code>np.var(x, ddof=1)</code> or <code>sum((v - m) ** 2 for v in x) / (len(x) - 1)</code>.', tg: '<code>np.var(x)</code> n-aal divide pannum. Textbook (indha checks-um) <b>sample variance</b>, ÷ (n − 1) use pannum: <code>np.var(x, ddof=1)</code> illa <code>sum((v - m) ** 2 for v in x) / (len(x) - 1)</code>.' },
  { err: /KeyError/, en: '<b>KeyError</b>: a (feature, value, class) combination never seen in training is not a key of your count dictionary. Use <code>cond_count.get(key, 0)</code> (and smoothing) instead of <code>cond_count[key]</code>.', tg: '<b>KeyError</b>: training-la paakkaadha (feature, value, class) combination unga count dictionary-la key illa. <code>cond_count[key]</code>-ku badhila <code>cond_count.get(key, 0)</code> (smoothing-oda) use pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'State Bayes\' theorem and name each term.', co: 'CO3', k: 'K1',
      a: `${tex(R`P(c \mid x) = \frac{P(x \mid c)\,P(c)}{P(x)}`)} P(c) = <b>prior</b> (before seeing x), P(x | c) = <b>likelihood</b>, P(x) = <b>evidence</b> (normalising constant, ${tex(R`\sum_c P(x\mid c)P(c)`)}), P(c | x) = <b>posterior</b>.`,
      tg: { q: 'Bayes\' theorem sollunga, ovvoru term-um enna nu peyar sollunga.', a: 'Formula ezhudhi prior, likelihood, evidence, posterior nu naalu peyar kudunga; evidence = sum over classes.' } },
    { q: 'What is the MAP decision rule? Why can the evidence P(x) be ignored in it?', co: 'CO3', k: 'K2',
      a: `${tex(R`\hat c_{MAP} = \arg\max_c P(c\mid x) = \arg\max_c P(x\mid c)P(c)`)} P(x) does not depend on c; dividing every class by the same positive number does not change which is largest.`,
      tg: { q: 'MAP decision rule enna? Adhula P(x)-a yen ignore pannalaam?', a: 'argmax P(x|c)P(c); P(x) c-a depend pannaadhu, ellathaiyum same number-aal divide panna order maaradhu.' } },
    { q: 'State the "naive" assumption of the Naive Bayes classifier.', co: 'CO3', k: 'K1',
      a: `The features are <b>conditionally independent given the class</b>: ${tex(R`P(x_1,\dots,x_n\mid c) = \prod_{i=1}^n P(x_i\mid c)`)}. Once c is known, one feature gives no information about another.`,
      tg: { q: 'Naive Bayes-oda "naive" assumption sollunga.', a: 'Class therinjaa features conditionally independent; joint likelihood = product of P(xi|c).' } },
    { q: 'Write the Naive Bayes classification rule.', co: 'CO3', k: 'K1',
      a: `${tex(R`\hat c_{NB} = \arg\max_{c \in C} P(c)\prod_{i=1}^{n} P(x_i \mid c)`)} or, in logs, ${tex(R`\arg\max_c \big[\log P(c) + \sum_i \log P(x_i\mid c)\big]`)}.`,
      tg: { q: 'Naive Bayes classification rule ezhudhunga.', a: 'argmax P(c) ∏ P(xi|c); log form-um ezhudhunga.' } },
    { q: 'Why is it impractical to estimate P(x₁, …, xₙ | c) directly from data?', co: 'CO3', k: 'K2',
      a: 'It needs one probability per combination of feature values in each class: for n binary features 2(2ⁿ − 1) numbers for 2 classes (n = 30 → 2,147,483,646). Most combinations never appear in a small training set, so their estimates are 0. Naive Bayes needs only 2n numbers.',
      tg: { q: 'P(x₁, …, xₙ | c)-a data-la irundhu nera estimate panradhu yen practical illa?', a: 'Combinations exponential (2(2ⁿ − 1)); perumbaalum paakkave illa → 0 estimate. NB-ku 2n podhum nu compare pannunga.' } },
    { q: 'The PlayTennis features have 3, 3, 2 and 2 values. How many free parameters do the full joint and the naive likelihood need for 2 classes?', co: 'CO3', k: 'K3',
      a: `Full joint: ${tex(R`2 \times (3\cdot3\cdot2\cdot2 - 1) = 2 \times 35 = 70`)} <span class="mk">1 mark</span> Naive: ${tex(R`2 \times [(3-1)+(3-1)+(2-1)+(2-1)] = 12`)} <span class="mk">1 mark</span>`,
      tg: { q: 'PlayTennis features-ku 3, 3, 2, 2 values. 2 classes-ku full joint, naive likelihood evlo free parameters?', a: '2 × 35 = 70 vs 2 × 6 = 12. Rendu formula-vum kaattunga.' } },
    { q: 'From the PlayTennis table, find P(Yes), P(Sunny | Yes) and P(Sunny | No).', co: 'CO3', k: 'K3',
      a: 'P(Yes) = 9/14 = 0.643; Sunny on Yes days D9, D11 → P(Sunny | Yes) = 2/9 = 0.222; Sunny on No days D1, D2, D8 → P(Sunny | No) = 3/5 = 0.6.',
      tg: { q: 'PlayTennis table-la P(Yes), P(Sunny | Yes), P(Sunny | No) kandupidinga.', a: '9/14, 2/9, 3/5. Likelihood class size-aal divide nu mention pannunga.' } },
    { q: 'What is the zero-frequency problem in Naive Bayes?', co: 'CO3', k: 'K2',
      a: 'If a feature value never occurs with a class in training, its estimated likelihood is 0, so the whole product for that class becomes 0 regardless of all other features. Example: P(Overcast | No) = 0/5 makes score(No) = 0 for every Overcast day.',
      tg: { q: 'Naive Bayes-la zero-frequency problem enna?', a: 'Paakkaadha value → likelihood 0 → mottha product 0. P(Overcast | No) = 0/5 example.' } },
    { q: 'Write the Laplace smoothing formula and compute the smoothed P(Overcast | No).', co: 'CO3', k: 'K3',
      a: `${tex(R`\hat P(v\mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k}`)} with α = 1, k = number of values. ${tex(R`\hat P(\text{Overcast}\mid\text{No}) = \frac{0+1}{5+3} = 0.125`)}`,
      tg: { q: 'Laplace smoothing formula ezhudhi smoothed P(Overcast | No) kandupidinga.', a: '(N + α)/(N_c + αk); (0 + 1)/(5 + 3) = 0.125.' } },
    { q: 'What is the m-estimate of probability? How is it related to Laplace smoothing?', co: 'CO3', k: 'K2',
      a: `${tex(R`\hat P(v\mid c) = \frac{N_{v,c} + m\,p}{N_c + m}`)}: p is a prior guess of the probability and m the number of "virtual" examples (the weight of the guess). With p = 1/k and m = k it becomes ${tex(R`\frac{N_{v,c}+1}{N_c+k}`)}, i.e. Laplace (add-one) smoothing.`,
      tg: { q: 'm-estimate enna? Laplace smoothing-oda enna sambandham?', a: '(N + mp)/(N_c + m); p = prior guess, m = virtual examples. p = 1/k, m = k → Laplace.' } },
    { q: 'Why are log-probabilities used when implementing Naive Bayes?', co: 'CO3', k: 'K2',
      a: `The product of many small probabilities underflows to 0 in floating point (float64 cannot go below ≈ 5 × 10⁻³²⁴; e.g. 1000 words with p = 0.001 give 10⁻³⁰⁰⁰). Since log is increasing, ${tex(R`\arg\max_c[\log P(c) + \sum_i \log P(x_i\mid c)]`)} gives the same class with safe sums.`,
      tg: { q: 'Naive Bayes implement pannum bodhu yen log-probabilities?', a: 'Chinna probabilities product underflow → 0; log increasing, so same decision, sums safe. 10⁻³⁰⁰⁰ example.' } },
    { q: 'Explain the log-sum-exp trick for converting log-scores into probabilities.', co: 'CO3', k: 'K2',
      a: `Subtract the largest log-score m before exponentiating: ${tex(R`P(c\mid x) = \frac{e^{s_c - m}}{\sum_{c'} e^{s_{c'} - m}}`)}. The ratio is unchanged and the biggest term is e⁰ = 1, so nothing underflows. E.g. −1000, −1001 → 1/(1 + e⁻¹) = 0.731.`,
      tg: { q: 'Log-scores-a probabilities-aa maathura log-sum-exp trick explain pannunga.', a: 'Max-a kazhichu exp; ratio maaradhu, periya term 1. −1000, −1001 → 0.731 example.' } },
    { q: 'What does Gaussian Naive Bayes assume about a numeric feature? What is stored after training?', co: 'CO3', k: 'K2',
      a: `Within each class the feature follows a normal distribution: ${tex(R`P(x_i\mid c) = \frac{1}{\sqrt{2\pi\sigma_{ic}^2}}e^{-\frac{(x_i-\mu_{ic})^2}{2\sigma_{ic}^2}}`)}. Training stores the mean μ<sub>ic</sub> and variance σ²<sub>ic</sub> of every numeric feature for every class.`,
      tg: { q: 'Gaussian Naive Bayes numeric feature pathi enna assume pannudhu? Training-ku appuram enna store aagum?', a: 'Class-kulla normal distribution; feature-ku, class-ku mean, variance store.' } },
    { q: 'Temperature in class Yes has μ = 73 and σ² = 38. Compute f(66 | Yes).', co: 'CO3', k: 'K3',
      a: `${tex(R`f = \frac{1}{\sqrt{2\pi\times38}}\,e^{-\frac{(66-73)^2}{2\times38}} = 0.0647 \times e^{-0.6447} = 0.0647 \times 0.5248 = 0.0340`)}`,
      tg: { q: 'Class Yes-la temperature μ = 73, σ² = 38. f(66 | Yes) kandupidinga.', a: 'Front factor 0.0647 × e^(−49/76) = 0.0340. Steps-a ezhudhunga.' } },
    { q: 'What is the bag-of-words representation?', co: 'CO3', k: 'K1',
      a: 'A document is represented only by how many times each vocabulary word occurs, ignoring word order and grammar. "win free cash now" → {win: 1, free: 1, cash: 1, now: 1}. It is the input of Multinomial NB (CountVectorizer in scikit-learn).',
      tg: { q: 'Bag-of-words representation enna?', a: 'Order ignore panni ovvoru word count mattum; example + CountVectorizer mention.' } },
    { q: 'Distinguish Multinomial and Bernoulli Naive Bayes.', co: 'CO3', k: 'K2',
      a: '<b>Multinomial</b>: features are word counts; multiplies P(w | c) for each occurrence; absent words are ignored. <b>Bernoulli</b>: features are binary (word present/absent) over the whole vocabulary; an absent word contributes (1 − p<sub>wc</sub>). Bernoulli suits short texts, multinomial longer documents.',
      tg: { q: 'Multinomial, Bernoulli Naive Bayes vithyaasam sollunga.', a: 'Multinomial = counts, vara words mattum; Bernoulli = 0/1 over vocabulary, illaadha word-um (1 − p).' } },
    { q: 'Why does Naive Bayes often classify well even when features are dependent?', co: 'CO3', k: 'K2',
      a: 'Classification needs only the correct class to have the largest score, not accurate probabilities. Dependencies make the probabilities over-confident (counting Humidity twice moves P(No | x) from 0.795 to 0.903) but often leave the ranking unchanged; errors also tend to cancel across classes (Domingos & Pazzani).',
      tg: { q: 'Features dependent-aa irundhaalum Naive Bayes yen nalla classify pannudhu?', a: 'argmax-ku ranking podhum; probabilities over-confident aagum, ranking maaradhu. 0.795 → 0.903 example.' } },
    { q: 'Give two advantages and two limitations of Naive Bayes.', co: 'CO3', k: 'K1',
      a: 'Advantages: very fast training (one counting pass) and prediction; works with little data and thousands of features (text); easy to explain. Limitations: poorly calibrated probabilities; cannot model feature interactions (XOR); zero-frequency problem without smoothing; correlated features double-counted.',
      tg: { q: 'Naive Bayes-oda rendu advantages, rendu limitations kudunga.', a: 'Fast, kammi data / niraya features; calibration mosam, interactions illa, zero-frequency.' } },
    { q: 'Is Naive Bayes a generative or a discriminative classifier? Justify.', co: 'CO3', k: 'K2',
      a: 'Generative: it models how each class generates the data, P(x | c) P(c) (the joint distribution), and obtains P(c | x) by Bayes\' theorem. A discriminative model (e.g. logistic regression) models P(c | x) directly.',
      tg: { q: 'Naive Bayes generative-aa discriminative-aa? Justify pannunga.', a: 'Generative: P(x|c)P(c) model panni Bayes vechu P(c|x); logistic regression discriminative nu compare.' } },
    { q: 'How is Naive Bayes used in ensemble learning?', co: 'CO3', k: 'K2',
      a: 'NB is a fast, high-bias, low-variance base learner. Its errors differ from those of trees, so it is a useful diverse member in voting and stacking ensembles; bagging it helps little because it is already stable (low variance). Ensembles work best when members are accurate and diverse (Topic 28).',
      tg: { q: 'Ensemble learning-la Naive Bayes epdi use aagudhu?', a: 'Fast, high-bias, low-variance; diverse member in voting / stacking; bagging konjam dhaan help (stable).' } },
  ],
  partB: [
    { q: 'Derive the Naive Bayes classifier from Bayes\' theorem. State clearly where the conditional-independence assumption is used, and compare the number of parameters with and without it.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Goal</b> <span class="mk">2 marks</span> Given x = (x₁, …, xₙ), choose ${tex(R`\hat c = \arg\max_c P(c\mid x)`)}.</li>
        <li><b>Bayes and MAP</b> <span class="mk">3 marks</span> ${tex(R`P(c\mid x) = \frac{P(x\mid c)P(c)}{P(x)}`)}; P(x) is common to all classes, so ${tex(R`\hat c = \arg\max_c P(x\mid c)P(c)`)}.</li>
        <li><b>Chain rule</b> <span class="mk">2 marks</span> ${tex(R`P(x_1..x_n\mid c) = \prod_i P(x_i\mid x_1..x_{i-1}, c)`)} (exact).</li>
        <li><b>Assumption</b> <span class="mk">2 marks</span> ${tex(R`P(x_i\mid x_1..x_{i-1}, c) = P(x_i\mid c)`)} ⇒ ${tex(R`\hat c_{NB} = \arg\max_c P(c)\prod_i P(x_i\mid c)`)}.</li>
        <li><b>Parameters</b> <span class="mk">3 marks</span> Full joint: |C|(∏kᵢ − 1); naive: |C|Σ(kᵢ − 1). PlayTennis 70 vs 12; 30 binary features 2,147,483,646 vs 60.</li>
        <li><b>Estimation</b> <span class="mk">1 mark</span> P(c) = N<sub>c</sub>/N, P(xᵢ = v | c) = N<sub>v,c</sub>/N<sub>c</sub> (with smoothing).</li></ol>`,
      tg: { q: 'Bayes\' theorem-la irundhu Naive Bayes classifier derive pannunga; independence assumption enga use aagudhu, parameters count compare pannunga.', a: 'Plan: goal → Bayes + drop P(x) → chain rule → assumption → product formula → 70 vs 12 → counting estimates.' } },
    { q: 'Using the PlayTennis data (14 days), classify the new day ⟨Outlook = Sunny, Temperature = Cool, Humidity = High, Wind = Strong⟩ with a Naive Bayes classifier. Show the frequency tables and the posterior probabilities.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Priors</b> <span class="mk">2 marks</span> P(Yes) = 9/14 = 0.643, P(No) = 5/14 = 0.357.</li>
        <li><b>Frequency tables</b> <span class="mk">4 marks</span> Outlook Yes/No: Sunny 2/3, Overcast 4/0, Rain 3/2; Temp: Hot 2/2, Mild 4/2, Cool 3/1; Humidity: High 3/4, Normal 6/1; Wind: Weak 6/2, Strong 3/3.</li>
        <li><b>Score Yes</b> <span class="mk">2 marks</span> ${tex(R`\tfrac{9}{14}\cdot\tfrac29\cdot\tfrac39\cdot\tfrac39\cdot\tfrac39 = 0.0053`)}</li>
        <li><b>Score No</b> <span class="mk">2 marks</span> ${tex(R`\tfrac{5}{14}\cdot\tfrac35\cdot\tfrac15\cdot\tfrac45\cdot\tfrac35 = 0.0206`)}</li>
        <li><b>Decision</b> <span class="mk">1 mark</span> 0.0206 &gt; 0.0053 ⇒ PlayTennis = <b>No</b>.</li>
        <li><b>Posterior</b> <span class="mk">2 marks</span> P(No | x) = 0.0206/0.0259 = 0.795; P(Yes | x) = 0.205.</li></ol>`,
      tg: { q: 'PlayTennis data vechu ⟨Sunny, Cool, High, Strong⟩ naal-a Naive Bayes-la classify pannunga; frequency tables, posteriors kaattunga.', a: 'Plan: priors → naalu tables → Yes product 0.0053 → No product 0.0206 → No → normalise 0.795 / 0.205.' } },
    { q: 'Explain the zero-frequency problem. Describe Laplace smoothing and the m-estimate. Classify ⟨Overcast, Cool, High, Strong⟩ on the PlayTennis data without and with Laplace smoothing and comment.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Problem</b> <span class="mk">2 marks</span> An unseen (value, class) gives likelihood 0, and the product for that class becomes 0.</li>
        <li><b>Formulas</b> <span class="mk">3 marks</span> Laplace ${tex(R`\frac{N_{v,c}+\alpha}{N_c+\alpha k}`)} (α = 1); m-estimate ${tex(R`\frac{N_{v,c}+mp}{N_c+m}`)}; p = 1/k, m = k gives Laplace; the smoothed probabilities of a feature still sum to 1.</li>
        <li><b>Without smoothing</b> <span class="mk">2 marks</span> P(Overcast | No) = 0/5 ⇒ s<sub>No</sub> = 0; s<sub>Yes</sub> = 9/14 · 4/9 · 3/9 · 3/9 · 3/9 = 0.0106 ⇒ P(Yes | x) = 1.00.</li>
        <li><b>With α = 1</b> <span class="mk">4 marks</span> No: 5/14 · 1/8 · 2/8 · 5/7 · 4/7 = 0.004555; Yes: 9/14 · 5/12 · 4/12 · 4/11 · 4/11 = 0.011806; P(Yes | x) = 0.722, P(No | x) = 0.278.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> Same decision (Yes), but a sensible 72% instead of a false certainty built on one missing count in 5 No days.</li></ol>`,
      tg: { q: 'Zero-frequency problem, Laplace smoothing, m-estimate explain panni ⟨Overcast, Cool, High, Strong⟩-a smoothing illaama-um irundhum classify pannunga.', a: 'Plan: problem → rendu formulas + relation → 0 vs 0.0106 → smoothed 0.004555 vs 0.011806 → 0.722 → comment.' } },
    { q: 'Explain Gaussian Naive Bayes for numeric attributes. Using the numeric weather data (temperature | Yes: 83, 70, 68, 64, 69, 75, 75, 72, 81; | No: 85, 80, 65, 72, 71; humidity | Yes: μ = 79.11, σ² = 104.36; | No: μ = 86.2, σ² = 94.7), classify ⟨Sunny, 66 °F, humidity 90, Strong⟩.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Model</b> <span class="mk">2 marks</span> For a numeric feature, ${tex(R`P(x_i\mid c) \to \mathcal N(x_i;\mu_{ic},\sigma^2_{ic})`)}; categorical features are counted as usual.</li>
        <li><b>Temperature stats</b> <span class="mk">3 marks</span> Yes: μ = 657/9 = 73, σ² = 304/8 = 38. No: μ = 373/5 = 74.6, σ² = 249.2/4 = 62.3.</li>
        <li><b>Densities</b> <span class="mk">4 marks</span> f(66 | Yes) = 0.0340, f(66 | No) = 0.0279, f(90 | Yes) = 0.0221, f(90 | No) = 0.0380.</li>
        <li><b>Scores</b> <span class="mk">3 marks</span> Yes: 9/14 · 2/9 · 0.0340 · 0.0221 · 3/9 = 3.58 × 10⁻⁵; No: 5/14 · 3/5 · 0.0279 · 0.0380 · 3/5 = 1.36 × 10⁻⁴.</li>
        <li><b>Result</b> <span class="mk">1 mark</span> P(Yes | x) = 0.208, P(No | x) = 0.792 ⇒ No.</li></ol>`,
      tg: { q: 'Numeric attributes-ku Gaussian Naive Bayes explain panni, numeric weather data vechu ⟨Sunny, 66 °F, 90, Strong⟩-a classify pannunga.', a: 'Plan: model → temperature mean / variance (÷ n − 1) → naalu densities → mixed scores → 0.208 / 0.792 → No.' } },
    { q: 'Explain Multinomial Naive Bayes for text classification with the bag-of-words model. Training SMS: spam: "win free cash now", "free recharge offer now", "win cash prize"; ham: "call me now", "class at ten tomorrow", "come for lunch now", "free period after lunch". Classify "free cash now" with add-one smoothing.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Model</b> <span class="mk">3 marks</span> Bag of words; ${tex(R`P(w\mid c) = \frac{n_{w,c}+1}{N_c+|V|}`)}; score(c) = P(c) ∏<sub>w ∈ msg</sub> P(w | c).</li>
        <li><b>Counts</b> <span class="mk">3 marks</span> |V| = 18; N<sub>spam</sub> = 11, N<sub>ham</sub> = 15; P(spam) = 3/7, P(ham) = 4/7. free 2/1, cash 2/0, now 2/2.</li>
        <li><b>Likelihoods</b> <span class="mk">3 marks</span> spam: 3/29 each; ham: free 2/33, cash 1/33, now 3/33.</li>
        <li><b>Scores</b> <span class="mk">3 marks</span> spam: 3/7 · (3/29)³ = 0.000474; ham: 4/7 · 2/33 · 1/33 · 3/33 = 0.0000954.</li>
        <li><b>Result</b> <span class="mk">1 mark</span> P(spam | msg) = 0.833 ⇒ spam.</li></ol>`,
      tg: { q: 'Bag-of-words-oda Multinomial Naive Bayes explain panni, 7 SMS training-la "free cash now"-a add-one smoothing-oda classify pannunga.', a: 'Plan: model, formula → |V| = 18, 11 / 15 tokens, priors → likelihoods /29, /33 → scores → 0.833 spam.' } },
    { q: 'Explain numerical underflow in Naive Bayes and how log-probabilities solve it. Show the log-space computation for the PlayTennis new day ⟨Sunny, Cool, High, Strong⟩ and recover the posterior using the log-sum-exp trick.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Underflow</b> <span class="mk">3 marks</span> float64 positive numbers stop at ≈ 4.9 × 10⁻³²⁴; 0.1<sup>324</sup> already gives 0.0; with hundreds of features all class scores become 0 and cannot be compared.</li>
        <li><b>Log form</b> <span class="mk">2 marks</span> ${tex(R`\log P(c) + \sum_i \log P(x_i\mid c)`)}; log is monotone so argmax is unchanged.</li>
        <li><b>Yes</b> <span class="mk">2 marks</span> ln(9/14) + ln(2/9) + 3 ln(1/3) = −0.442 − 1.504 − 3.296 = −5.242.</li>
        <li><b>No</b> <span class="mk">2 marks</span> ln(5/14) + ln(3/5) + ln(1/5) + ln(4/5) + ln(3/5) = −1.030 − 0.511 − 1.609 − 0.223 − 0.511 = −3.884.</li>
        <li><b>Log-sum-exp</b> <span class="mk">3 marks</span> m = −3.884; e<sup>−5.242+3.884</sup> = 0.257, e⁰ = 1; P(No | x) = 1/1.257 = 0.795, P(Yes | x) = 0.205.</li>
        <li><b>Note</b> <span class="mk">1 mark</span> Smoothing is needed first, since log 0 is undefined.</li></ol>`,
      tg: { q: 'Naive Bayes-la underflow, log-probabilities epdi solve pannudhu nu explain panni, pudhu naal-ku log-space calculation, log-sum-exp-oda posterior kaattunga.', a: 'Plan: float limit, 0.1^324 → log form → Yes −5.242 → No −3.884 → shift, exp, normalise 0.795 → log 0 note.' } },
    { q: 'Compare the Categorical, Gaussian, Multinomial and Bernoulli variants of Naive Bayes (feature type, likelihood formula, typical application, scikit-learn class). For the 7 training SMS of the previous question, compute the Bernoulli likelihoods of "cash" and "lunch" for both classes.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Categorical</b> <span class="mk">2 marks</span> categories; (N<sub>v,c</sub> + α)/(N<sub>c</sub> + αk); survey / PlayTennis; CategoricalNB.</li>
        <li><b>Gaussian</b> <span class="mk">2 marks</span> real values; normal density with μ<sub>ic</sub>, σ²<sub>ic</sub>; sensor data; GaussianNB.</li>
        <li><b>Multinomial</b> <span class="mk">2 marks</span> counts; ((n<sub>w,c</sub> + α)/(N<sub>c</sub> + α|V|))<sup>n<sub>w</sub></sup>; documents; MultinomialNB.</li>
        <li><b>Bernoulli</b> <span class="mk">2 marks</span> 0/1; p<sup>x</sup>(1 − p)<sup>1−x</sup>, p = (docs with w + 1)/(docs + 2); short texts; BernoulliNB.</li>
        <li><b>Computation</b> <span class="mk">4 marks</span> "cash": spam (2 + 1)/(3 + 2) = 0.6, ham (0 + 1)/(4 + 2) = 0.167. "lunch": spam (0 + 1)/5 = 0.2, ham (2 + 1)/6 = 0.5; if absent it contributes 0.8 (spam) and 0.5 (ham).</li>
        <li><b>Same rule</b> <span class="mk">1 mark</span> All use argmax P(c)∏P(xᵢ | c); only the factor changes.</li></ol>`,
      tg: { q: 'Naalu NB variants compare panni, 7 SMS-ku "cash", "lunch" Bernoulli likelihoods kandupidinga.', a: 'Plan: naalu rows (type, formula, use, class) → cash 0.6 / 0.167, lunch 0.2 / 0.5 (absent 0.8 / 0.5) → same rule.' } },
    { q: 'Write a Python program that implements a categorical Naive Bayes classifier from scratch, with training by counting, Laplace smoothing and log-probabilities. Explain each part and trace it for the PlayTennis new day.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>train</b> <span class="mk">3 marks</span> One pass: <code>class_count[c] += 1</code>; <code>cond_count[(i, v, c)] += 1</code> for each feature (use <code>dict.get(key, 0)</code>).</li>
        <li><b>predict_log</b> <span class="mk">4 marks</span> For each class: <code>s = log(nc / N)</code>; for each feature <code>p = (cond_count.get((i, v, c), 0) + alpha) / (nc + alpha * n_values[i])</code>; <code>s += log(p)</code>.</li>
        <li><b>normalise</b> <span class="mk">2 marks</span> <code>m = max(logs)</code>; <code>exp(s − m) / Σ</code>.</li>
        <li><b>Trace</b> <span class="mk">3 marks</span> class_count = {No: 5, Yes: 9}; α = 0 gives No 0.020571, Yes 0.005291 (log −3.884, −5.242); α = 1 gives P(No) = 0.720.</li>
        <li><b>Design</b> <span class="mk">1 mark</span> Tuple keys (i, value, class) name the frequency-table cells; logs avoid underflow.</li></ol>`,
      tg: { q: 'Counting, Laplace smoothing, log-probabilities-oda categorical Naive Bayes-a scratch-la Python-la ezhudhi, explain panni, pudhu naal-ku trace pannunga.', a: 'Plan: train (rendu dicts) → predict_log (smoothed p, log add) → normalise (log-sum-exp) → trace numbers → tuple keys.' } },
    { q: 'Discuss why Naive Bayes performs well in practice even though its independence assumption is usually violated. Illustrate with an example, list its advantages and disadvantages, and explain its role as a base learner in ensemble methods.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Decision vs probability</b> <span class="mk">3 marks</span> Only the argmax matters; zero-one loss is optimal whenever the true class gets the highest score, even with wrong probabilities (Domingos & Pazzani, 1997).</li>
        <li><b>Example</b> <span class="mk">3 marks</span> Duplicating Humidity in PlayTennis: scores 0.001764 vs 0.016457, P(No | x) = 0.903 instead of 0.795: over-confident, same class.</li>
        <li><b>Advantages</b> <span class="mk">2 marks</span> One-pass training, fast prediction, little data, many features, incremental updates, missing values easy.</li>
        <li><b>Disadvantages</b> <span class="mk">2 marks</span> Poor calibration, no interactions (XOR), zero-frequency, double counting of correlated features, Gaussian shape assumption.</li>
        <li><b>Ensembles</b> <span class="mk">3 marks</span> High bias, low variance, diverse from trees: good in voting / stacking (meta-learner combines NB and tree outputs); bagging gives little gain because NB is stable; can be a weak learner in boosting.</li></ol>`,
      tg: { q: 'Independence assumption udaindhaalum Naive Bayes yen nalla work aagudhu? Example, pros / cons, ensembles-la base learner role discuss pannunga.', a: 'Plan: argmax vs probability → Humidity duplicate 0.795 → 0.903 → pros → cons → voting / stacking, bagging-ku kammi gain (Topic 28 link).' } },
    { q: 'The data set below (Han & Kamber) predicts buys_computer. Classify X = ⟨age = youth, income = medium, student = yes, credit_rating = fair⟩ using Naive Bayes.<br>Rows (age, income, student, credit, class): youth high no fair no · youth high no excellent no · middle high no fair yes · senior medium no fair yes · senior low yes fair yes · senior low yes excellent no · middle low yes excellent yes · youth medium no fair no · youth low yes fair yes · senior medium yes fair yes · youth medium yes excellent yes · middle medium no excellent yes · middle high yes fair yes · senior medium no excellent no.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Priors</b> <span class="mk">2 marks</span> P(yes) = 9/14 = 0.643, P(no) = 5/14 = 0.357.</li>
        <li><b>Likelihoods for yes</b> <span class="mk">3 marks</span> P(youth | yes) = 2/9, P(medium | yes) = 4/9, P(student = yes | yes) = 6/9, P(fair | yes) = 6/9 → product 0.044.</li>
        <li><b>Likelihoods for no</b> <span class="mk">3 marks</span> P(youth | no) = 3/5, P(medium | no) = 2/5, P(student = yes | no) = 1/5, P(fair | no) = 2/5 → product 0.0192.</li>
        <li><b>Scores</b> <span class="mk">3 marks</span> yes: 0.044 × 0.643 = 0.028; no: 0.0192 × 0.357 = 0.0069.</li>
        <li><b>Result</b> <span class="mk">2 marks</span> buys_computer = <b>yes</b>; P(yes | X) = 0.0282/(0.0282 + 0.0069) = 0.804.</li></ol>`,
      tg: { q: 'Han & Kamber buys_computer data-la X = ⟨youth, medium, student yes, fair⟩-a Naive Bayes-la classify pannunga.', a: 'Plan: priors 9/14, 5/14 → yes likelihoods 2/9, 4/9, 6/9, 6/9 → no 3/5, 2/5, 1/5, 2/5 → 0.028 vs 0.0069 → yes, 0.804.' } },
  ],
};

/* ---------- Animations ---------- */
const COMBOS = []; VALS[0].forEach(a => VALS[1].forEach(b => VALS[2].forEach(c => VALS[3].forEach(d => COMBOS.push([a, b, c, d])))));
const cntCombo = (x, c) => TEN.filter(r => r[4] === c && r.slice(0, 4).every((v, i) => v === x[i])).length;
const cell = (txt, bg, bd, title) => `<span title="${title || ''}" style="display:inline-block;width:20px;height:20px;line-height:20px;margin:1px;text-align:center;font-size:.7em;border:2px solid ${bd};background:${bg};border-radius:4px;font-family:var(--mono)">${txt}</span>`;
const gridPic = (hiNew) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap">${CLS.map(c => `<div><div class="lhead">${L2s(`Class ${c}: 36 combinations`, `Class ${c}: 36 combinations`)}</div><div style="max-width:150px">${COMBOS.map(x => { const n = cntCombo(x, c), isNew = hiNew && x.every((v, i) => v === NEWDAY[i]); return cell(n, isNew ? '#fdecea' : n ? '#e6f4f1' : '#f2f4f7', isNew ? '#c9403a' : n ? '#0f766e' : '#d0d5dd', x.join(' ')); }).join('')}</div></div>`).join('')}</div><p class="stepinfo">${L2s('Each square = one combination of (Outlook, Temp, Humidity, Wind); the number = days seen. Red border = our new day.', 'Ovvoru square-um oru (Outlook, Temp, Humidity, Wind) combination; number = paatha naatkal. Red border = namma pudhu naal.')}</p>`;
const tablesPic = (c) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap">${ATTR.map((a, i) => `<table class="t mini"><tr><th>${a} | ${c}</th><th>n</th></tr>${VALS[i].map(v => { const n = TEN.filter(r => r[4] === c && r[i] === v).length, on = v === NEWDAY[i]; return `<tr${on ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>${v}</td><td>${n}/${c === 'Yes' ? 9 : 5}</td></tr>`; }).join('')}</table>`).join('')}</div>`;
const bar = (lab, v, max, col, txt) => `<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><span style="width:84px;font-size:.85em">${lab}</span><span style="display:inline-block;height:16px;width:${Math.max(2, 180 * v / max)}px;background:${col};border-radius:3px"></span><span style="font-family:var(--mono);font-size:.85em">${txt}</span></div>`;

const ANIMS = {
  /* NEW WORD: conditional independence (why the full joint is hopeless) */
  independence(el){
    const lines = [
      L2s('Full joint: one probability for every combination, in every class', 'Full joint: ovvoru class-layum ovvoru combination-kkum oru probability'),
      L2s('Combinations: 3 × 3 × 2 × 2 = 36 → 2 × (36 − 1) = 70 numbers from 14 days', 'Combinations: 3 × 3 × 2 × 2 = 36 → 14 naatkal-la irundhu 2 × (36 − 1) = 70 numbers'),
      L2s('New day (Sunny, Cool, High, Strong): seen 0 times as Yes, 0 times as No', 'Pudhu naal (Sunny, Cool, High, Strong): Yes-aa 0 thadava, No-aa 0 thadava'),
      L2s('Naive: one small table per feature and class', 'Naive: feature-ku, class-ku oru chinna table'),
      L2s('Free numbers: 2 × (2 + 2 + 1 + 1) = 12', 'Free numbers: 2 × (2 + 2 + 1 + 1) = 12'),
      L2s('Every factor is a count we have seen: 2/9, 3/9, 3/9, 3/9', 'Ovvoru factor-um naama paatha count: 2/9, 3/9, 3/9, 3/9'),
      L2s('n yes/no features: 2(2ⁿ − 1) numbers vs 2n', 'n yes/no features: 2(2ⁿ − 1) numbers vs 2n')];
    const seenY = COMBOS.filter(x => cntCombo(x, 'Yes')).length, seenN = COMBOS.filter(x => cntCombo(x, 'No')).length;
    const growth = `<table class="t mini"><tr><th>n</th><th>${L2s('full joint', 'full joint')} 2(2ⁿ − 1)</th><th>naive 2n</th></tr>${[4, 10, 20, 30].map(n => `<tr><td>${n}</td><td>${(2 * (Math.pow(2, n) - 1)).toLocaleString('en-IN')}</td><td>${2 * n}</td></tr>`).join('')}</table>`;
    const frames = [
      { pic: gridPic(false), on: 0, upto: 1, vars: [lv(L2s('combinations', 'combinations'), L2s('possible days (value patterns)', 'possible naatkal (value patterns)'), '36', '3 × 3 × 2 × 2', true)], cap: ['To estimate P(x₁, …, x₄ | c) directly we need a probability for each of the 36 squares, in each class.', 'P(x₁, …, x₄ | c)-a nera estimate panna, ovvoru class-layum 36 squares ovvonnukkum oru probability venum.'] },
      { pic: gridPic(false), on: 1, upto: 2, vars: [lv(L2s('numbers', 'numbers'), L2s('free probabilities, 2 classes', 'free probabilities, 2 classes'), '70', '2 × (36 − 1)', true), lv(L2s('squares seen', 'paatha squares'), L2s('combinations with at least one day', 'kammiyaa oru naal irukura combinations'), `Yes ${seenY}, No ${seenN}`, L2s('of 36 each', 'ovvonnum 36-la'))], cap: [`Only ${seenY} of the 36 Yes squares and ${seenN} of the 36 No squares were ever seen. The rest would be estimated as 0.`, `36 Yes squares-la ${seenY}-um, 36 No squares-la ${seenN}-um dhaan paathirukkom. Meedhi ellam 0-nu estimate aagum.`] },
      { pic: gridPic(true), on: 2, upto: 3, vars: [lv('P(x | Yes)', L2s('full-joint estimate for the new day', 'pudhu naal-ku full-joint estimate'), '0/9', L2s('never seen', 'paakkave illa'), true), lv('P(x | No)', '', '0/5', L2s('never seen', 'paakkave illa'), true)], cap: ['Our new day is a red square with 0 in both classes: 0/9 vs 0/5. The full joint cannot even make a decision.', 'Namma pudhu naal rendu class-layum 0 irukura red square: 0/9 vs 0/5. Full joint-aal mudivu kooda panna mudiyaadhu.'] },
      { pic: tablesPic('Yes'), on: 3, upto: 4, vars: [lv(L2s('tables', 'tables'), L2s('one per feature (shown: class Yes)', 'feature-ku onnu (kaattuvadhu: class Yes)'), '4', 'Outlook, Temp, Humidity, Wind', true)], cap: ['Naive Bayes replaces the 36 squares by four small tables per class. Each table is filled from all 9 Yes days, so every cell has data.', 'Naive Bayes 36 squares-ku badhila class-ku naalu chinna tables use pannum. Ovvoru table-um 9 Yes naatkal ellathaiyum vechu fill aagum, so ovvoru cell-kkum data irukku.'] },
      { pic: tablesPic('No'), on: 4, upto: 5, vars: [lv(L2s('numbers', 'numbers'), L2s('free probabilities, 2 classes', 'free probabilities, 2 classes'), '12', '2 × (2 + 2 + 1 + 1)', true)], cap: ['A table with k rows has k − 1 free numbers (they add to 1): 2 + 2 + 1 + 1 = 6 per class, 12 in all, instead of 70.', 'k rows table-ku k − 1 free numbers (kootuna 1): class-ku 2 + 2 + 1 + 1 = 6, mottham 12, 70 illa.'] },
      { pic: tablesPic('Yes'), on: 5, upto: 6, vars: [lv('P(x | Yes)', L2s('naive product for the new day', 'pudhu naal-ku naive product'), '0.00823', '2/9 · 3/9 · 3/9 · 3/9', true), lv('P(x | No)', '', '0.0576', '3/5 · 1/5 · 4/5 · 3/5', true)], cap: ['The unseen day is now built from four seen pieces (amber rows): P(x | Yes) = 0.00823, P(x | No) = 0.0576.', 'Paakkaadha naal ippo naalu paatha pieces-la irundhu (amber rows) kattapadudhu: P(x | Yes) = 0.00823, P(x | No) = 0.0576.'] },
      { pic: growth, on: 6, upto: 7, vars: [lv('n = 30', L2s('full joint vs naive', 'full joint vs naive'), '2,147,483,646 vs 60', '2(2³⁰ − 1) vs 2 × 30', true)], cap: ['The full joint grows exponentially with the number of features; the naive model grows linearly. That is why NB works with thousands of words.', 'Full joint features ennikkai-oda exponential-aa valarum; naive model linear-aa. Adhanaala dhaan NB aayira kanakkula words-oda work aagudhu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* worked example: the two scores of the new day, factor by factor */
  tennis(el){
    const R0 = RUN0;
    const lines = [];
    R0.forEach(r => { lines.push(`P(${r.c}) = ${r.nc}/14 = ${f4(r.prior)}`); r.fac.forEach((f, i) => lines.push(`× P(${f.v} | ${r.c}) = ${f.n}/${f.nc}${i === 3 ? ` → score(${r.c}) = ${f4(r.score)}` : ''}`)); });
    lines.push(L2s('Compare: 0.0206 > 0.0053 → PlayTennis = No', 'Compare: 0.0206 > 0.0053 → PlayTennis = No'), L2s('Normalise: P(No | x) = 0.795, P(Yes | x) = 0.205', 'Normalise: P(No | x) = 0.795, P(Yes | x) = 0.205'));
    const tbl = hi => `<div style="max-height:330px;overflow:auto">${DATA_TABLE(true, hi)}</div>`;
    const frames = [];
    R0.forEach((r, k) => {
      let run = r.prior;
      frames.push({ pic: tbl(row => row[4] === r.c), on: k * 5, upto: k * 5 + 1, vars: [lv(`P(${r.c})`, L2s(`prior: share of ${r.c} days`, `prior: ${r.c} naatkal pangu`), f4(r.prior), `${r.nc} ÷ 14`, true), lv('score', L2s('running product', 'running product'), f4(run), `P(${r.c})`)],
        cap: [`Start with the prior: ${r.nc} of the 14 days are ${r.c} (shaded rows), so P(${r.c}) = ${r.nc}/14 = ${f4(r.prior)}.`, `Prior-la start: 14 naatkal-la ${r.nc} ${r.c} (shade aana rows), so P(${r.c}) = ${r.nc}/14 = ${f4(r.prior)}.`] });
      r.fac.forEach((f, i) => {
        run *= f.p;
        frames.push({ pic: tbl(row => row[4] === r.c && row[i] === f.v), on: k * 5 + i + 1, upto: k * 5 + i + 2, vars: [lv(`P(${f.v} | ${r.c})`, L2s(`${r.c} days with ${ATTR[i]} = ${f.v}`, `${ATTR[i]} = ${f.v} aana ${r.c} naatkal`), `${f.n}/${f.nc} = ${f4(f.p)}`, L2s('shaded rows ÷ class size', 'shade rows ÷ class size'), true), lv('score', L2s('running product', 'running product'), f4(run), L2s(`× ${f4(f.p)}`, `× ${f4(f.p)}`), true)],
          cap: [`Among the ${f.nc} ${r.c} days, ${f.n} have ${ATTR[i]} = ${f.v} (shaded). Multiply by ${f.n}/${f.nc}: the score is now ${f4(run)}.`, `${f.nc} ${r.c} naatkal-la ${f.n}-ku ${ATTR[i]} = ${f.v} (shade). ${f.n}/${f.nc}-aal multiply: score ippo ${f4(run)}.`] });
      });
    });
    frames.push({ pic: `<div>${bar('score(Yes)', R0[0].score, R0[1].score, '#0f766e', f4(R0[0].score))}${bar('score(No)', R0[1].score, R0[1].score, '#c9403a', f4(R0[1].score))}</div>`, on: 10, upto: 11, vars: [lv('s(Yes)', '', f4(R0[0].score), '9/14 · 2/9 · 3/9 · 3/9 · 3/9'), lv('s(No)', '', f4(R0[1].score), '5/14 · 3/5 · 1/5 · 4/5 · 3/5', true), lv(L2s('decision', 'mudivu'), '', 'No', 'argmax', true)], cap: ['The No score is about 4 times the Yes score, so the MAP class is No.', 'No score Yes score-a vida kittatthatta 4 madangu, so MAP class No.'] });
    frames.push({ pic: `<div>${bar('P(Yes | x)', R0[0].post, 1, '#0f766e', f3(R0[0].post))}${bar('P(No | x)', R0[1].post, 1, '#c9403a', f3(R0[1].post))}</div>`, on: 11, upto: 12, vars: [lv(L2s('total', 'total'), L2s('sum of the scores = P(x) under the model', 'scores sum = model-la P(x)'), f4(R0[0].score + R0[1].score), '0.005291 + 0.020571'), lv('P(No | x)', '', f3(R0[1].post), '0.020571 ÷ 0.025862', true), lv('P(Yes | x)', '', f3(R0[0].post), '0.005291 ÷ 0.025862')], cap: ['Divide each score by their total to get probabilities: 79.5% No, 20.5% Yes.', 'Probabilities-ku ovvoru score-ayum total-aal divide: 79.5% No, 20.5% Yes.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* NEW WORD: zero frequency and Laplace smoothing */
  laplace(el){
    const raw = [3, 0, 2], sm = raw.map(n => n + 1);
    const lines = [
      L2s('Outlook | No (5 days): Sunny 3, Overcast 0, Rain 2', 'Outlook | No (5 naatkal): Sunny 3, Overcast 0, Rain 2'),
      'score(No) = 5/14 × 0/5 × … = 0  →  P(Yes | x) = 1',
      L2s('Add α = 1 to every count: 4, 1, 3', 'Ovvoru count-kkum α = 1 add: 4, 1, 3'),
      L2s('New total 5 + 3 × 1 = 8: P = 4/8, 1/8, 3/8 (sum 1)', 'Pudhu total 5 + 3 × 1 = 8: P = 4/8, 1/8, 3/8 (sum 1)'),
      L2s('Smooth the other No factors: Cool 2/8, High 5/7, Strong 4/7', 'Matha No factors smooth: Cool 2/8, High 5/7, Strong 4/7'),
      'score(No) = 0.004555,  score(Yes) = 0.011806',
      'P(Yes | x) = 0.722,  P(No | x) = 0.278'];
    const pic = (vals, tot, title) => `<div class="lhead">${title}</div>${VALS[0].map((v, i) => bar(v, vals[i], 5, vals[i] ? '#2e44b8' : '#c9403a', `${vals[i]}${tot ? ` / ${tot} = ${f3(vals[i] / tot)}` : ''}`)).join('')}`;
    const frames = [
      { pic: pic(raw, 5, L2s('Outlook counts on the 5 No days', '5 No naatkal-la Outlook counts')), on: 0, upto: 1, vars: [lv('N(Overcast, No)', L2s('Overcast days that were No', 'No-aa irundha Overcast naatkal'), '0', L2s('D3, D7, D12, D13 are all Yes', 'D3, D7, D12, D13 ellam Yes'), true)], cap: ['On the 5 No days Overcast never happened. A small sample, so a 0 here is likely just bad luck.', '5 No naatkal-la Overcast nadakkave illa. Chinna sample, so inga 0 perumbaalum adhirshtam illaamai dhaan.'] },
      { pic: pic(raw, 5, L2s('Without smoothing', 'Smoothing illaama')), on: 1, upto: 2, vars: [lv('P(Overcast | No)', '', '0', '0 ÷ 5', true), lv('score(No)', L2s('one factor is 0', 'oru factor 0'), '0', L2s('whatever the other factors', 'matha factors enna irundhaalum'), true), lv('P(Yes | x)', '', '1.000', '0.0106 ÷ (0.0106 + 0)')], cap: ['For Overcast, Cool, High, Strong the No product contains 0/5, so score(No) = 0 and Yes gets 100%: a certainty from one missing count.', 'Overcast, Cool, High, Strong-ku No product-la 0/5 irukku, so score(No) = 0, Yes-ku 100%: oru missing count-la irundhu certainty.'] },
      { pic: pic(sm, 0, L2s('Add α = 1 to every count', 'Ovvoru count-kkum α = 1 add')), on: 2, upto: 3, vars: [lv('α', L2s('imaginary extra days per value', 'value-ku karpanai extra naatkal'), '1', 'Laplace', true), lv(L2s('counts', 'counts'), '', '4, 1, 3', '3+1, 0+1, 2+1')], cap: ['Pretend each Outlook value was seen once more on a No day. Nothing is impossible any more.', 'Ovvoru Outlook value-um No naal-la innum oru thadava paathadhaa nenachukkonga. Ippo edhuvum impossible illa.'] },
      { pic: pic(sm, 8, L2s('Divide by the new total 8', 'Pudhu total 8-aal divide')), on: 3, upto: 4, vars: [lv(L2s('total', 'total'), L2s('class size + α × k', 'class size + α × k'), '8', '5 + 1 × 3', true), lv('P(Overcast | No)', '', '0.125', '1 ÷ 8', true), lv(L2s('check', 'check'), L2s('the three still add to 1', 'moonum innum kootuna 1'), '1', '4/8 + 1/8 + 3/8')], cap: ['We added 3 imaginary days (one per value), so the total becomes 8. The smoothed probabilities still add up to 1.', '3 karpanai naatkal (value-ku onnu) add pannom, so total 8. Smoothed probabilities innum kootuna 1.'] },
      { pic: `<div class="lhead">${L2s('Smoothed No factors', 'Smoothed No factors')}</div>${bar('Overcast', 0.125, 1, '#2e44b8', '1/8 = 0.125')}${bar('Cool', 0.25, 1, '#2e44b8', '2/8 = 0.250')}${bar('High', 5 / 7, 1, '#2e44b8', '5/7 = 0.714')}${bar('Strong', 4 / 7, 1, '#2e44b8', '4/7 = 0.571')}`, on: 4, upto: 5, vars: [lv('k', L2s('values per feature', 'feature-ku values'), '3, 3, 2, 2', 'Outlook, Temp, Humidity, Wind'), lv('P(High | No)', '', '0.714', '(4 + 1) ÷ (5 + 2)', true)], cap: ['Every factor is smoothed the same way; Humidity and Wind have only 2 values, so their totals are 5 + 2 = 7.', 'Ovvoru factor-um adhe maadhiri smooth aagum; Humidity, Wind-ku 2 values mattum, so avanga total 5 + 2 = 7.'] },
      { pic: `<div>${bar('score(Yes)', RUNOV1[0].score, RUNOV1[0].score, '#0f766e', f4(RUNOV1[0].score))}${bar('score(No)', RUNOV1[1].score, RUNOV1[0].score, '#c9403a', f4(RUNOV1[1].score))}</div>`, on: 5, upto: 6, vars: [lv('score(No)', '', f4(RUNOV1[1].score), '5/14 · 1/8 · 2/8 · 5/7 · 4/7', true), lv('score(Yes)', L2s('also smoothed', 'idhuvum smooth'), f4(RUNOV1[0].score), '9/14 · 5/12 · 4/12 · 4/11 · 4/11', true)], cap: ['Both classes are smoothed (Yes too). No is alive again with a small but non-zero score.', 'Rendu classes-um smooth (Yes-um). No thirumba uyiroda, chinna aana zero illaadha score-oda.'] },
      { pic: `<div>${bar('P(Yes | x)', RUNOV1[0].post, 1, '#0f766e', f3(RUNOV1[0].post))}${bar('P(No | x)', RUNOV1[1].post, 1, '#c9403a', f3(RUNOV1[1].post))}</div>`, on: 6, upto: 7, vars: [lv('P(Yes | x)', L2s('after normalising', 'normalise-ku appuram'), f3(RUNOV1[0].post), '0.011806 ÷ 0.016361', true), lv(L2s('before', 'munnaadi'), L2s('without smoothing', 'smoothing illaama'), '1.000', L2s('false certainty', 'poi certainty'))], cap: ['Same decision (Yes), but now an honest 72% instead of a false 100%.', 'Adhe mudivu (Yes), aana ippo poi 100%-ku badhila nermaiyaana 72%.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: Gaussian NB, mean, variance and density */
  gauss(el){
    const Y = GS.temp.Yes, N = GS.temp.No, sy = GST.temp.Yes, sn = GST.temp.No;
    const lines = [
      'μ(Yes) = (83 + 70 + 68 + 64 + 69 + 75 + 75 + 72 + 81) / 9 = 657 / 9 = 73',
      'σ²(Yes) = Σ(x − 73)² / (9 − 1) = 304 / 8 = 38',
      'μ(No) = 373 / 5 = 74.6,  σ²(No) = 249.2 / 4 = 62.3',
      'f(66 | Yes) = e^(−49/76) / √(2π · 38) = 0.0340',
      'f(66 | No) = e^(−73.96/124.6) / √(2π · 62.3) = 0.0279',
      L2s('Humidity 90: f(90 | Yes) = 0.0221, f(90 | No) = 0.0380', 'Humidity 90: f(90 | Yes) = 0.0221, f(90 | No) = 0.0380'),
      L2s('Scores: Yes 3.58 × 10⁻⁵, No 1.36 × 10⁻⁴ → P(Yes | x) = 0.208', 'Scores: Yes 3.58 × 10⁻⁵, No 1.36 × 10⁻⁴ → P(Yes | x) = 0.208')];
    const chips = (arr, m) => arr.map(v => `<span style="display:inline-block;margin:2px;padding:2px 6px;border:1px solid #d0d5dd;border-radius:6px;font-family:var(--mono);font-size:.8em">${v}${m !== undefined ? ` <span style="color:#667085">(${v - m >= 0 ? '+' : ''}${f2(v - m)})² = ${f2((v - m) * (v - m))}</span>` : ''}</span>`).join('');
    const gplot = (feat, x) => picEl => { const h = picEl.querySelector('.gplot'); if (!h) return; const S = GST[feat]; MK.plot(h, { x: FEAT[feat].range, y: [0, 0.07], w: 520, h: 230, xlabel: FEAT[feat].name, ylabel: 'f(x | c)', fns: [{ f: v => gpdf(v, S.Yes.m, S.Yes.v), color: '#0f766e', width: 3, label: 'Yes' }, { f: v => gpdf(v, S.No.m, S.No.v), color: '#c9403a', width: 3, label: 'No' }], vlines: [{ x, label: String(x) }], points: [{ x, y: gpdf(x, S.Yes.m, S.Yes.v), color: '#0f766e', label: f4(gpdf(x, S.Yes.m, S.Yes.v)) }, { x, y: gpdf(x, S.No.m, S.No.v), color: '#c9403a', label: f4(gpdf(x, S.No.m, S.No.v)), left: true }] }); };
    const frames = [
      { pic: `<div class="lhead">${L2s('Temperature on the 9 Yes days', '9 Yes naatkal-la temperature')}</div>${chips(Y)}`, on: 0, upto: 1, vars: [lv('Σx', L2s('sum of the 9 temperatures', '9 temperatures sum'), '657', '83 + 70 + … + 81'), lv('μ(Yes)', L2s('mean temperature on Yes days', 'Yes naatkal-la mean temperature'), f2(sy.m), '657 ÷ 9', true)], cap: ['Training Gaussian NB = finding a mean and a variance per class. The mean of the Yes temperatures is 73.', 'Gaussian NB training = class-ku oru mean, oru variance kandupidikkuradhu. Yes temperatures mean 73.'] },
      { pic: `<div class="lhead">${L2s('Squared distance of each value from 73', 'Ovvoru value-kkum 73-la irundhu squared distance')}</div>${chips(Y, sy.m)}`, on: 1, upto: 2, vars: [lv('Σ(x − μ)²', L2s('sum of squared deviations', 'squared deviations sum'), '304', '100 + 9 + 25 + 81 + 16 + 4 + 4 + 1 + 64'), lv('σ²(Yes)', L2s('sample variance (÷ n − 1)', 'sample variance (÷ n − 1)'), f2(sy.v), '304 ÷ 8', true), lv('σ', L2s('standard deviation', 'standard deviation'), f2(Math.sqrt(sy.v)), '√38')], cap: ['The variance measures the spread: 304 / 8 = 38, so σ = 6.16 °F. (scikit-learn divides by n = 9, giving 33.78.)', 'Variance spread-a alakkum: 304 / 8 = 38, so σ = 6.16 °F. (scikit-learn n = 9-aal divide, 33.78 varum.)'] },
      { pic: `<div class="lhead">${L2s('Temperature on the 5 No days', '5 No naatkal-la temperature')}</div>${chips(N, sn.m)}`, on: 2, upto: 3, vars: [lv('μ(No)', '', f2(sn.m), '373 ÷ 5', true), lv('σ²(No)', '', f2(sn.v), '249.2 ÷ 4', true)], cap: ['Same for No: mean 74.6, variance 62.3. The No curve is a little to the right and wider.', 'No-kkum adhe: mean 74.6, variance 62.3. No curve konjam right-la, konjam wide.'] },
      { pic: `<div class="gplot"></div>`, after: gplot('temp', 66), on: 3, upto: 4, vars: [lv(L2s('exponent', 'exponent'), '', '−0.6447', '−(66 − 73)² ÷ (2 × 38)'), lv(L2s('front', 'front'), '1/√(2πσ²)', '0.0647', '1 ÷ 15.45'), lv('f(66 | Yes)', L2s('height of the green curve at 66', '66-la green curve uyaram'), '0.0340', '0.0647 × 0.5248', true)], cap: ['The likelihood of 66 °F for Yes is the height of the green bell curve at 66: 0.0340.', 'Yes-ku 66 °F-oda likelihood = 66-la green bell curve-oda uyaram: 0.0340.'] },
      { pic: `<div class="gplot"></div>`, after: gplot('temp', 66), on: 4, upto: 5, vars: [lv('f(66 | No)', L2s('height of the red curve at 66', '66-la red curve uyaram'), f4(gpdf(66, sn.m, sn.v)), '0.0505 × 0.5523', true)], cap: ['For No the curve is lower at 66: 0.0279. So 66 °F is slightly more typical of a Yes day.', 'No-ku 66-la curve keezha: 0.0279. So 66 °F Yes naal-ku konjam adhiga typical.'] },
      { pic: `<div class="gplot"></div>`, after: gplot('hum', 90), on: 5, upto: 6, vars: [lv('f(90 | Yes)', 'μ = 79.11, σ² = 104.36', f4(gpdf(90, GST.hum.Yes.m, GST.hum.Yes.v)), '', true), lv('f(90 | No)', 'μ = 86.2, σ² = 94.7', f4(gpdf(90, GST.hum.No.m, GST.hum.No.v)), '', true)], cap: ['Humidity 90 is more typical of No days: 0.0380 vs 0.0221.', 'Humidity 90 No naatkal-ku adhiga typical: 0.0380 vs 0.0221.'] },
      { pic: `<div>${bar('score(Yes)', 3.579e-5, 1.3635e-4, '#0f766e', '3.58 × 10⁻⁵')}${bar('score(No)', 1.3635e-4, 1.3635e-4, '#c9403a', '1.36 × 10⁻⁴')}${bar('P(Yes | x)', 0.208, 1, '#0f766e', '0.208')}</div>`, on: 6, upto: 7, vars: [lv('s(Yes)', '9/14 · 2/9 · 0.0340 · 0.0221 · 3/9', '3.58 × 10⁻⁵', 'Sunny, Strong counted', true), lv('s(No)', '5/14 · 3/5 · 0.0279 · 0.0380 · 3/5', '1.36 × 10⁻⁴', '', true), lv('P(Yes | x)', '', '0.208', '3.58 ÷ (3.58 + 13.63)', true)], cap: ['Densities and counted probabilities go into one product. The day is No with 79%.', 'Densities-um count probabilities-um oru product-la. Andha naal 79%-oda No.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: predict() line by line */
  codetrace(el){
    const code = PY_PRED.split('\n').concat(['', 'x = ("Sunny", "Cool", "High", "Strong")', 'print(predict(x, class_count, cond_count))']).map(esc);
    const order = ['No', 'Yes'], R = { No: RUN0[1], Yes: RUN0[0] };
    const pic = (c, i, steps, scores, out) => `<div class="lhead">class_count</div><div class="out">{'No': 5, 'Yes': 9}</div>${c ? `<div class="lhead" style="margin-top:6px">${L2s('look-up', 'look-up')}</div><div class="out">${i >= 0 ? `cond_count[(${i}, '${NEWDAY[i]}', '${c}')] = ${R[c].fac[i].n} → ${R[c].fac[i].n}/${R[c].nc}` : `prior ${R[c].nc}/14`}</div><div class="lhead" style="margin-top:6px">score(${c})</div><div class="out">${steps.join(' × ')}</div>` : ''}<div class="lhead" style="margin-top:6px">scores</div><div class="out">{${Object.entries(scores).map(([k, v]) => `'${k}': ${f4(v)}`).join(', ')}}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const frames = [
      { on: 10, pic: pic(null, -1, [], {}), vars: [lv('x', L2s('the new day (a tuple)', 'pudhu naal (tuple)'), "('Sunny', 'Cool', 'High', 'Strong')", L2s('written in the code', 'code-la ezhudhirukku'), true)], cap: ['x holds the new day. class_count and cond_count were filled by train() from the 14 rows.', 'x-la pudhu naal. class_count, cond_count-a train() 14 rows-la irundhu fill pannuchu.'] },
      { on: 11, pic: pic(null, -1, [], {}), vars: [lv(L2s('call', 'call'), '', 'predict(x, class_count, cond_count)', '', true)], cap: ['Call predict with the new day and the two count dictionaries.', 'Pudhu naal, rendu count dictionaries-oda predict call.'] },
      { on: 1, pic: pic(null, -1, [], {}), vars: [lv('N', L2s('number of training rows', 'training rows ennikkai'), '14', 'sum of {5, 9}', true)], cap: ['N = 5 + 9 = 14 rows.', 'N = 5 + 9 = 14 rows.'] },
      { on: 2, pic: pic(null, -1, [], {}), vars: [lv('scores', L2s('result dictionary', 'result dictionary'), '{}', L2s('empty for now', 'ippo empty'), true)], cap: ['scores starts empty; one entry per class will be added.', 'scores empty-aa start; class-ku oru entry add aagum.'] },
    ];
    const done = {};
    order.forEach(c => {
      const r = R[c], steps = [`${r.nc}/14`];
      let s = r.prior;
      frames.push({ on: 3, pic: pic(c, -1, steps, Object.assign({}, done)), vars: [lv('c, nc', L2s('class and its row count', 'class, adhoda row count'), `'${c}', ${r.nc}`, L2s(c === 'No' ? 'first key: D1 is a No day' : 'second key', c === 'No' ? 'first key: D1 No naal' : 'rendaavadhu key'), true)], cap: [`Loop over the classes in dictionary order: now c = '${c}', nc = ${r.nc}.`, `Dictionary order-la classes mela loop: ippo c = '${c}', nc = ${r.nc}.`] });
      frames.push({ on: 4, pic: pic(c, -1, steps, Object.assign({}, done)), vars: [lv('score', L2s('prior P(c)', 'prior P(c)'), f4(s), `${r.nc} / 14`, true)], cap: [`score = ${r.nc}/14 = ${f4(s)}: the prior of ${c}.`, `score = ${r.nc}/14 = ${f4(s)}: ${c}-oda prior.`] });
      r.fac.forEach((f, i) => {
        s *= f.p; steps.push(`${f.n}/${f.nc}`);
        frames.push({ on: [5, 6], pic: pic(c, i, steps.slice(), Object.assign({}, done)), vars: [lv('i, v', L2s('feature number and value', 'feature number, value'), `${i}, '${f.v}'`, `enumerate(x)`), lv('key', L2s('cell of the frequency table', 'frequency table cell'), `(${i}, '${f.v}', '${c}')`, L2s(`count ${f.n}`, `count ${f.n}`)), lv('score', L2s('after this factor', 'indha factor-ku appuram'), f4(s), `× ${f.n}/${f.nc}`, true)], cap: [`i = ${i} (${ATTR[i]}), v = '${f.v}': cond_count gives ${f.n}, so multiply by ${f.n}/${f.nc}. score = ${f4(s)}.`, `i = ${i} (${ATTR[i]}), v = '${f.v}': cond_count ${f.n} kudukkum, so ${f.n}/${f.nc}-aal multiply. score = ${f4(s)}.`] });
      });
      done[c] = r.score;
      frames.push({ on: 7, pic: pic(c, 3, steps.slice(), Object.assign({}, done)), vars: [lv(`scores['${c}']`, L2s('stored score of the class', 'class-oda store aana score'), f4(r.score), steps.join(' × '), true)], cap: [`scores['${c}'] = ${f4(r.score)}.`, `scores['${c}'] = ${f4(r.score)}.`] });
    });
    frames.push({ on: 8, pic: pic(null, -1, [], Object.assign({}, done)), vars: [lv('return', L2s('both scores', 'rendu scores'), "{'No': 0.0206, 'Yes': 0.0053}", L2s('unnormalised', 'normalise pannala'), true)], cap: ['Both classes done: return the dictionary of scores.', 'Rendu classes-um mudinjudhu: scores dictionary return.'] });
    frames.push({ on: 11, pic: pic(null, -1, [], Object.assign({}, done), "{'No': 0.02057142857142857, 'Yes': 0.005291005291005291}"), vars: [lv(L2s('prediction', 'prediction'), 'argmax', 'No', '0.0206 > 0.0053', true)], cap: ['Printed: the same 0.0206 and 0.0053 we found by hand. The larger is No.', 'Print aanadhu: kaila kandupidicha adhe 0.0206, 0.0053. Periyadhu No.'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['MAP classification', R`\hat c = \arg\max_c P(c \mid x) = \arg\max_c P(x \mid c)\,P(c)`, 'The evidence P(x) is the same for every class, so it can be dropped.'],
  ['Naive Bayes rule', R`\hat c_{NB} = \arg\max_c P(c)\prod_{i=1}^{n} P(x_i \mid c)`, 'Features are assumed conditionally independent given the class.'],
  ['Estimates by counting', R`P(c) = \frac{N_c}{N},\qquad P(x_i = v \mid c) = \frac{N_{v,c}}{N_c}`, 'Divide by the class size for a likelihood, by all rows for the prior.'],
  ['Laplace and m-estimate', R`\hat P(v \mid c) = \frac{N_{v,c} + \alpha}{N_c + \alpha k},\qquad \frac{N_{v,c} + m p}{N_c + m}`, 'k = number of values of the feature; alpha = 1 is add-one smoothing.'],
  ['Log form and normalising', R`s_c = \log P(c) + \sum_i \log P(x_i\mid c),\qquad P(c\mid x) = \frac{e^{s_c - m}}{\sum_{c'} e^{s_{c'} - m}}`, 'Add logs to avoid underflow; subtract the largest score m before exponentiating.'],
  ['Gaussian NB', R`P(x_i \mid c) = \frac{1}{\sqrt{2\pi\sigma_{ic}^2}}\,e^{-\frac{(x_i-\mu_{ic})^2}{2\sigma_{ic}^2}}`, 'Mean and variance of each numeric feature in each class.'],
  ['Multinomial NB (text)', R`P(w \mid c) = \frac{n_{w,c} + 1}{N_c + |V|}`, 'Word counts per class with add-one smoothing; multiply over the words of the message.'],
  ['Parameter count', R`|C|\Big(\prod_i k_i - 1\Big) \text{ (full joint) vs } |C|\sum_i (k_i - 1) \text{ (naive)}`, 'PlayTennis: 70 vs 12.'],
];
const PH_TG = {
  'The evidence P(x) is the same for every class, so it can be dropped.': `Evidence P(x) ella class-kkum same, so adha vittudalaam.`,
  'Features are assumed conditionally independent given the class.': `Class therinjaa features conditionally independent nu assume pannrom.`,
  'Divide by the class size for a likelihood, by all rows for the prior.': `Likelihood-ku class size-aal, prior-ku ella rows-aal divide pannunga.`,
  'k = number of values of the feature; alpha = 1 is add-one smoothing.': `k = feature-oda values ennikkai; alpha = 1 na add-one smoothing.`,
  'Add logs to avoid underflow; subtract the largest score m before exponentiating.': `Underflow thavirkka logs add pannunga; exponentiate panradhukku munnaadi periya score m-a kazhinga.`,
  'Mean and variance of each numeric feature in each class.': `Ovvoru class-layum ovvoru numeric feature-oda mean, variance.`,
  'Word counts per class with add-one smoothing; multiply over the words of the message.': `Add-one smoothing-oda class-ku word counts; message words mela multiply pannunga.`,
  'PlayTennis: 70 vs 12.': `PlayTennis: 70 vs 12.`,
};

LESSONS.push({
 num: 27, co: 'CO3', k: 'K2', title: 'Naive Bayes classifier',
 sub: 'Classify with P(c)·∏P(xᵢ | c): count the tables, smooth the zeros, add logs, handle numbers (Gaussian) and text (multinomial), by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
