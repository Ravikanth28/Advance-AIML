/* Topic 9 · Train, test and evaluate a model (Unit 0 · Foundations: maths, Python and ML basics · K2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const div0 = (a, b) => b ? a / b : 0;   // a ÷ b, or 0 when b = 0 (the zero-division guard)
/* every metric from the four counts */
const metrics = (tp, fp, fn, tn) => { const n = tp + fp + fn + tn, prec = div0(tp, tp + fp), rec = div0(tp, tp + fn);
  return { n, acc: div0(tp + tn, n), err: div0(fp + fn, n), prec, rec, spec: div0(tn, tn + fp), f1: div0(2 * prec * rec, prec + rec), base: div0(Math.max(tp + fn, fp + tn), n) }; };

/* the diabetes screening camp: 12 patients, the model's probability p and the truth (1 = diabetic) */
const PAT = [['P1', 0.92, 1], ['P2', 0.15, 0], ['P3', 0.73, 0], ['P4', 0.81, 1], ['P5', 0.30, 0], ['P6', 0.38, 1],
  ['P7', 0.55, 1], ['P8', 0.08, 0], ['P9', 0.52, 0], ['P10', 0.67, 1], ['P11', 0.45, 0], ['P12', 0.22, 0]];
const kindOf = (y, p) => y === 1 ? (p === 1 ? 'TP' : 'FN') : (p === 1 ? 'FP' : 'TN');
const cmAt = t => { const c = { TP: 0, FP: 0, FN: 0, TN: 0 }; PAT.forEach(([, p, y]) => { c[kindOf(y, p >= t - 1e-9 ? 1 : 0)]++; }); return c; };
const KC = { TP: '#0f766e', TN: '#2e44b8', FP: '#d97706', FN: '#c9403a' };
const KTAG = k => `<b style="color:${KC[k]}">${k}</b>`;
/* Ravi's class: 10 training students (hours of study per day → Pass / Fail) and 5 new students */
const STU = [['S1', 1.0, 'F'], ['S2', 1.5, 'F'], ['S3', 2.0, 'P'], ['S4', 2.5, 'F'], ['S5', 3.0, 'P'], ['S6', 3.5, 'F'], ['S7', 4.0, 'P'], ['S8', 4.5, 'P'], ['S9', 5.0, 'P'], ['S10', 5.5, 'P']];
const NEW = [['N1', 1.2, 'F'], ['N2', 2.1, 'F'], ['N3', 3.4, 'P'], ['N4', 4.2, 'P'], ['N5', 5.2, 'P']];
const nn1 = h => STU.reduce((b, s) => Math.abs(s[1] - h) < Math.abs(b[1] - h) ? s : b, STU[0]);
const pf = v => `<b style="color:${v === 'P' ? 'var(--acc)' : 'var(--red)'}">${v === 'P' ? 'Pass' : 'Fail'}</b>`;
/* train_test_split(range(10), test_size=0.3, random_state=42): the shuffled order, then the first 3 rows are the test set */
const PERM = [8, 1, 5, 0, 7, 2, 9, 4, 3, 6];
/* kNN on two moons (400 points, noise 0.35; 280 train / 120 test, random_state=42, stratify=y), computed with scikit-learn */
const OK_K = [1, 3, 5, 7, 9, 11, 15, 21, 25, 31, 41, 51, 61, 71, 91, 121, 151, 181, 221, 251, 279];
const OK_TR = [1.0, 0.925, 0.911, 0.904, 0.893, 0.904, 0.896, 0.889, 0.889, 0.893, 0.893, 0.904, 0.886, 0.875, 0.864, 0.846, 0.807, 0.779, 0.75, 0.736, 0.739];
const OK_TE = [0.842, 0.825, 0.85, 0.842, 0.858, 0.867, 0.883, 0.875, 0.875, 0.867, 0.883, 0.875, 0.867, 0.867, 0.85, 0.825, 0.792, 0.775, 0.767, 0.733, 0.742];
/* breast cancer, kNN (k = 5), KFold(5): the five fold scores from scikit-learn */
const CV5 = [0.86, 0.921, 0.965, 0.947, 0.938];

/* small HTML pieces */
const HL = 'background:#fff7e6;font-weight:700', DIM = 'opacity:.35';
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* the 2 × 2 confusion matrix, textbook layout: rows = actual (1 first), columns = predicted (1 first) */
const cmBox = (c, opt = {}) => { const cell = k => `<td style="background:${KC[k]}1f;border:2px solid ${opt.hi === k ? KC[k] : 'transparent'};${opt.hi === k ? 'font-weight:700' : ''}"><b style="color:${KC[k]};font-size:1.15em">${c[k]}</b><div class="stepinfo">${k}${opt.words ? ' · ' + opt.words[k] : ''}</div></td>`;
  return `<table class="t" style="text-align:center"><tr><th></th><th>${L2s('Predicted 1 (Yes)', 'Predict 1 (Yes)')}</th><th>${L2s('Predicted 0 (No)', 'Predict 0 (No)')}</th></tr><tr><th>${L2s('Actual 1 (Yes)', 'Unmai 1 (Yes)')}</th>${cell('TP')}${cell('FN')}</tr><tr><th>${L2s('Actual 0 (No)', 'Unmai 0 (No)')}</th>${cell('FP')}${cell('TN')}</tr></table>`; };
const WORDS4 = { TP: L2s('caught', 'pidichom'), FN: L2s('missed', 'miss aachu'), FP: L2s('false alarm', 'poi alarm'), TN: L2s('correctly cleared', 'sariyaa clear') };
const patTable = (t, upto, cur) => `<table class="t mini"><tr><th>${L2s('Patient', 'Patient')}</th>${PAT.map(r => `<th${cur === r[0] ? ` style="${HL}"` : ''}>${r[0]}</th>`).join('')}</tr><tr><td>p</td>${PAT.map(r => `<td>${r[1].toFixed(2)}</td>`).join('')}</tr><tr><td>${L2s('actual', 'unmai')}</td>${PAT.map(r => `<td>${r[2]}</td>`).join('')}</tr><tr><td>${L2s('predicted', 'predict')} (p ≥ ${t})</td>${PAT.map((r, i) => `<td>${i < upto ? (r[1] >= t ? 1 : 0) : ''}</td>`).join('')}</tr><tr><td>${L2s('type', 'vagai')}</td>${PAT.map((r, i) => `<td>${i < upto ? KTAG(kindOf(r[2], r[1] >= t ? 1 : 0)) : ''}</td>`).join('')}</tr></table>`;
const stuTable = (opt = {}) => `<table class="t mini"><tr><th>${L2s('row', 'row')}</th><th>${L2s('student', 'student')}</th><th>${L2s('hours / day', 'hours / naal')}</th><th>${L2s('result', 'result')}</th>${opt.set ? `<th>${L2s('set', 'set')}</th>` : ''}</tr>${(opt.order || STU.map((s, i) => i)).map(i => { const s = STU[i], te = opt.test && opt.test.includes(i), tr = opt.train && opt.train.includes(i); return `<tr style="${opt.cur === i ? HL : te ? 'background:#fdecea' : tr ? 'background:#e7f6f2' : ''}"><td>${i}</td><td>${s[0]}</td><td>${s[1].toFixed(1)}</td><td>${pf(s[2])}</td>${opt.set ? `<td>${te ? `<b style="color:var(--red)">${L2s('test', 'test')}</b>` : tr ? `<b style="color:var(--acc)">${L2s('train', 'train')}</b>` : ''}</td>` : ''}</tr>`; }).join('')}</table>`;
/* a small horizontal bar for an accuracy in a table cell */
const barCell = v => `<div style="display:flex;align-items:center;gap:6px"><div style="width:110px;height:10px;background:#eef0f4;border-radius:5px"><div style="width:${Math.round(v * 110)}px;height:10px;border-radius:5px;background:${v >= 0.85 ? '#0f766e' : v >= 0.8 ? '#d97706' : '#c9403a'}"></div></div><b>${v.toFixed(3)}</b></div>`;

/* ---------- Real life first ---------- */
const newRows = () => NEW.map(([id, h, y]) => { const nb = nn1(h); return `<tr><td>${id}</td><td>${h.toFixed(1)}</td><td>${nb[0]} (${nb[1].toFixed(1)} h)</td><td>${pf(nb[2])}</td><td>${pf(y)}</td><td>${nb[2] === y ? '✅' : '❌'}</td></tr>`; }).join('');
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? 100% on the practice paper, 60% in the exam', b: `
    <p class="big">Ravi, a Class 12 student in Madurai, got last year's question paper <b>with the answers</b> and read it ten times. On that paper he now scores <b>20 / 20 (100%)</b>. In the board exam the questions are new, and he scores <b>6 / 10 (60%)</b>. He did not learn the subject: he <b>memorised the paper</b>.</p>
    <p>A model can do exactly the same. Take the <b>1-nearest-neighbour</b> model of Topic 8 and teach it 10 students (hours of study per day → Pass / Fail). Ask it about those <b>same 10 students</b>: each student's nearest neighbour is the student himself, so it is <b>always right: 100%</b>. Now ask about <b>5 new students</b>:</p>
    <table class="t"><tr><th>New student</th><th>Hours</th><th>Nearest training student</th><th>1-NN says</th><th>Truth</th><th></th></tr>${newRows()}</table>
    <p><b>3 of 5 right = 60%.</b> And a lazy model that always says "Pass" (6 of the 10 training students passed) also gets 3 of 5 = <b>60%</b>. The 100% was an illusion.</p>
    <div class="remember"><b>Generalisation</b> = doing well on <b>new</b> data. The only fair test uses rows the model has <b>never seen</b>: we hide some rows (the <b>test set</b>) before training and use them once, at the end. In this topic you learn how to split the data, how to score a model (accuracy, confusion matrix, precision, recall, F1, MAE, RMSE) and why you must always compare with a <b>baseline</b>.</div>
    <p style="margin:12px 0 4px"><b>The same question in real ML systems:</b></p>
    <div class="uses"><div>🩺 <b>Diabetes screening</b>: how many sick people does it miss?</div><div>📧 <b>Spam filter</b>: how many real emails land in spam?</div><div>💳 <b>Card fraud</b>: 1 fraud in 1000 payments: is 99.9% accuracy good?</div><div>🏠 <b>Flat rent</b>: how many rupees off is the prediction?</div></div>`,
  tb: `
    <p class="big">Madurai-la Class 12 padikkura Ravi-kku pona varusha question paper <b>answers-oda</b> kidaichudhu, adha pathu thadava padichaan. Ippo andha paper-la <b>20 / 20 (100%)</b>. Board exam-la questions pudhusu, <b>6 / 10 (60%)</b> dhaan vaanginaan. Avan subject-a kathukkala: <b>paper-a mugappaadam</b> pannaan.</p>
    <p>Model-um idhe maadhiri pannum. Topic 8-oda <b>1-nearest-neighbour</b> model-ku 10 students-a kathu kudunga (naal-ku evlo hours padikkuraanga → Pass / Fail). <b>Adhe 10 students</b> pathi kettaa: ovvoru student-oda nearest neighbour avane dhaan, so <b>eppovum correct: 100%</b>. Ippo <b>5 pudhu students</b> pathi kelunga:</p>
    <table class="t"><tr><th>Pudhu student</th><th>Hours</th><th>Pakkathula irukura training student</th><th>1-NN solludhu</th><th>Unmai</th><th></th></tr>${newRows()}</table>
    <p><b>5-la 3 correct = 60%.</b> Eppovum "Pass" nu sollura sombeiri model-um (10 training students-la 6 per pass) 5-la 3 = <b>60%</b> vaangudhu. Andha 100% oru maayai.</p>
    <div class="remember"><b>Generalisation</b> = <b>pudhu</b> data-la nalla perform pannuradhu. Nyaayamaana test-ku model <b>paakkaadha</b> rows venum: training-ku munnaadi sila rows-a (<b>test set</b>) oliththu vechu, kadaisiya oru thadava mattum use pannrom. Indha topic-la data-va epdi split pannanum, model-a epdi score pannanum (accuracy, confusion matrix, precision, recall, F1, MAE, RMSE), yen eppovum oru <b>baseline</b>-oda compare pannanum nu kathukkuveenga.</div>
    <p style="margin:12px 0 4px"><b>Real ML systems-la idhe question:</b></p>
    <div class="uses"><div>🩺 <b>Diabetes screening</b>: evlo sick people-a miss pannudhu?</div><div>📧 <b>Spam filter</b>: evlo nalla emails spam-ku pogudhu?</div><div>💳 <b>Card fraud</b>: 1000 payments-la 1 fraud: 99.9% accuracy nalladha?</div><div>🏠 <b>Flat rent</b>: prediction evlo rupees thappu?</div></div>`,
  help: { say: 'A model that is tested on the rows it learnt from can look perfect even when it learnt nothing useful. The 1-NN model copies the answer of the closest training student, so on the training students it simply repeats their own labels.',
    words: [['Training rows', L2s('the examples the model learnt from', 'model kathukkitta examples')], ['New rows', L2s('examples the model has never seen', 'model paakkaadha examples')], ['Generalisation', L2s('doing well on new rows', 'pudhu rows-la nalla perform pannuradhu')]],
    steps: [['On a training student, the nearest training student is the student himself (distance 0).', R`d(x, x) = 0 \Rightarrow \hat{y} = y`], ['So the score on the training students is always perfect.', R`\text{train accuracy} = \tfrac{10}{10} = 1.00`], ['New student N2 (2.1 h): the nearest is S3 (2.0 h), a lucky Pass. Truth: Fail.', R`|2.1 - 2.0| = 0.1 \Rightarrow \text{Pass (wrong)}`], ['New student N3 (3.4 h): the nearest is S6 (3.5 h), an unlucky Fail. Truth: Pass.', R`|3.4 - 3.5| = 0.1 \Rightarrow \text{Fail (wrong)}`], ['Score on the 5 new students.', R`\text{test accuracy} = \tfrac{3}{5} = 0.60`], ['The lazy model "always Pass" on the same 5 students.', R`\tfrac{3}{5} = 0.60`]],
    answer: 'Training accuracy 100%, test accuracy 60%: no better than always saying "Pass". Only the score on new rows tells the truth.',
    tg: { say: 'Kathukkitta rows-laye test panna model, useful-aa edhuvum kathukkaama irundhaalum perfect-aa theriyum. 1-NN model pakkathula irukura training student-oda answer-a copy pannum, so training students-la avanga label-aye thirumba sollum.',
      steps: ['Oru training student-ku pakkathula irukura training student avane dhaan (distance 0).', 'So training students-la score eppovum perfect.', 'Pudhu student N2 (2.1 h): pakkathula S3 (2.0 h), luck-la Pass aanavan. Unmai: Fail.', 'Pudhu student N3 (3.4 h): pakkathula S6 (3.5 h), unlucky Fail. Unmai: Pass.', '5 pudhu students-la score.', 'Adhe 5 students-la "eppovum Pass" sombeiri model.'],
      answer: 'Training accuracy 100%, test accuracy 60%: "Pass" nu eppovum solradhai vida better illa. Pudhu rows-la score mattum dhaan unmaiya sollum.' } },
  check: { q: 'Which number tells us how good the model really is?', opts: [['The 100% on its own 10 training students', 'Adhoda 10 training students-la 100%'], ['The 60% on 5 new students', '5 pudhu students-la 60%'], ['The average of both, 80%', 'Rendoda average, 80%']], ans: 1,
    why: 'Only rows the model has never seen show how it will do in real use. The training score of 1-NN is always 100%, whatever it learnt.', hint: 'Ravi\'s practice-paper mark did not predict his board mark.',
    tg: { q: 'Model unmaiyaave evlo nalladhu nu endha number sollum?', why: 'Model paakkaadha rows mattum dhaan real use-la epdi irukkum nu kaattum. 1-NN-oda training score eppovum 100%, adhu enna kathukkittaalum.', hint: 'Ravi-oda practice paper mark avan board mark-a predict pannala.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#6d4bc2', R`D = D_{train} \cup D_{test},\ D_{train} \cap D_{test} = \varnothing`, 'X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)', 'shuffle with a seed, then cut into two parts that share no row', 'seed-oda shuffle, appuram ore row-um share pannaadha rendu parts-aa cut'],
  ['#0f766e', R`TP = \#\{y = 1,\ \hat{y} = 1\}`, 'if t == 1 and p == 1: tp += 1', 'count one cell of the confusion matrix (a loop over zip(y_true, y_pred))', 'confusion matrix-oda oru cell-a count (zip(y_true, y_pred) mela loop)'],
  ['#2e44b8', R`\text{Accuracy} = \dfrac{TP + TN}{n}`, 'accuracy = (tp + tn) / len(y_true)', 'share of correct answers', 'correct answers pangu'],
  ['#d97706', R`\text{Precision} = \dfrac{TP}{TP + FP}`, 'precision = tp / (tp + fp) if tp + fp else 0.0', 'when it says Yes, how often is it right; guard against 0 ÷ 0', 'Yes sonnaa evlo thadava correct; 0 ÷ 0-ku guard'],
  ['#c9403a', R`\text{Recall} = \dfrac{TP}{TP + FN}`, 'recall = tp / (tp + fn) if tp + fn else 0.0', 'of the real Yes rows, how many we caught', 'unmaiyaana Yes rows-la evlo pidichom'],
  ['#2e44b8', R`\text{Specificity} = \dfrac{TN}{TN + FP}`, 'specificity = tn / (tn + fp) if tn + fp else 0.0', 'of the real No rows, how many we cleared', 'unmaiyaana No rows-la evlo sariyaa clear'],
  ['#0f766e', R`F_1 = \dfrac{2PR}{P + R}`, 'f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0', 'one number that is high only when both are high', 'rendum high-aa irundhaa mattum high aagura oru number'],
  ['#6d4bc2', R`\hat{y}_{base} = \arg\max_c \#\{y_{train} = c\}`, 'majority = max(set(y_train), key=y_train.count)', 'the lazy baseline: always the commonest training label', 'sombeiri baseline: eppovum adhigama vara training label'],
  ['#d97706', R`\text{RMSE} = \sqrt{\tfrac{1}{n}\sum (\hat{y}_i - y_i)^2}`, 'rmse = np.sqrt(np.mean((y_pred - y_true) ** 2))', 'typical size of a number error, in the units of y', 'oru number error-oda vazhakkamaana size, y-oda units-la'],
  ['#c9403a', R`\text{CV} = \tfrac{1}{k}\sum_{j=1}^{k} \text{score}_j`, 'cross_val_score(model, X, y, cv=KFold(5)).mean()', 'k rounds, each fold tested once, then the average', 'k rounds, ovvoru fold-um oru thadava test, appuram average'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${esc2(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha kandupidikkura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to write any metric in code:</b> count the four cells with one loop over <code>zip(y_true, y_pred)</code>, turn each fraction into a division, and put <code>if … else 0.0</code> around every division whose bottom can be 0. scikit-learn does the same inside <code>precision_score</code>, <code>recall_score</code> and <code>f1_score</code> (its <code>zero_division</code> setting).', '<b>Endha metric-aiyum code-aa ezhudha:</b> <code>zip(y_true, y_pred)</code> mela oru loop-la naalu cells-a count pannunga, ovvoru fraction-um oru division, keezha 0 aaga koodiya ovvoru division-ukkum <code>if … else 0.0</code> podunga. scikit-learn-um <code>precision_score</code>, <code>recall_score</code>, <code>f1_score</code>-kulla idhaye pannum (adhoda <code>zero_division</code> setting).')}</div>`,
  help: { say: 'Every metric is a fraction of counts. The code first counts TP, FP, FN, TN in one pass, then each formula is one division, protected against a zero bottom.',
    formula: [[R`\text{Acc} = \tfrac{TP + TN}{n},\ P = \tfrac{TP}{TP + FP},\ R = \tfrac{TP}{TP + FN},\ F_1 = \tfrac{2PR}{P + R}`, L2s('the four lines the code computes', 'code kandupidikkura naalu lines')]],
    steps: [['Count the cells for the 12 patients (one loop).', R`TP = 4,\ FP = 2,\ FN = 1,\ TN = 5`], ['Accuracy line.', R`(4 + 5)/12 = 0.75`], ['Precision and recall lines.', R`4/6 = 0.667,\quad 4/5 = 0.8`], ['F1 line.', R`2(0.667)(0.8)/(1.467) = 0.727`], ['Guard: a model that never says Yes has TP + FP = 0.', R`\text{precision} = 0.0 \text{ (not an error)}`]],
    answer: 'Counts → divisions → guards. The same four numbers come out of the hand working, the loop and scikit-learn.',
    tg: { say: 'Ovvoru metric-um counts-oda fraction. Code modhalla oru suthula TP, FP, FN, TN count pannum, appuram ovvoru formula-vum oru division, keezha zero-ku edhiraa guard-oda.',
      steps: ['12 patients-ku cells-a count pannunga (oru loop).', 'Accuracy line.', 'Precision, recall lines.', 'F1 line.', 'Guard: Yes-e sollaadha model-ku TP + FP = 0.'],
      answer: 'Counts → divisions → guards. Kai working, loop, scikit-learn — moonu-layum adhe naalu numbers varum.' } },
  check: { q: 'Which line is the <b>recall</b>?', opts: ['<code>tp / (tp + fp)</code>', '<code>tp / (tp + fn)</code>', '<code>tn / (tn + fp)</code>'], ans: 1,
    why: 'Recall divides by all real positives: the caught ones (TP) plus the missed ones (FN).', hint: 'Recall = "of the real Yes rows, how many did we catch?"',
    tg: { q: '<b>Recall</b> endha line?', why: 'Recall ella unmaiyaana positives-aalum divide pannum: pidicchadhu (TP) + miss aanadhu (FN).', hint: 'Recall = "unmaiyaana Yes rows-la evlo pidichom?"' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'Words we use in this topic', b: `
    <p class="big">Topic 8 gave us features, labels, a model and kNN. Now we learn to <b>test</b> a model fairly and to <b>score</b> it with the right number.</p>
    <div class="glossary">
      <div><b>Training set</b>The rows the model learns from (<code>fit</code>).</div>
      <div><b>Test set</b>Rows hidden until the end and used once, to measure the model on new data.</div>
      <div><b>Validation set</b>A third part, used to choose settings (such as k in kNN) before the final test.</div>
      <div><b>Generalisation</b>Doing well on new, unseen rows, not only on the training rows.</div>
      <div><b>Seed (random_state)</b>A number that makes the random shuffle repeat exactly, so everyone gets the same split.</div>
      <div><b>Stratified split</b>A split that keeps the class shares (say 10% sick) the same in train and test.</div>
      <div><b>Data leakage</b>Test information sneaking into training: the "leaked question paper".</div>
      <div><b>Baseline</b>The simplest model, e.g. always predict the commonest class. A real model must beat it.</div>
      <div><b>Accuracy, error rate</b>Share of correct answers, and share of wrong answers (1 − accuracy).</div>
      <div><b>Confusion matrix</b>A 2 × 2 table of actual vs predicted: TP, FP, FN, TN.</div>
      <div><b>Precision</b>Of the rows the model called Yes, the share that really are Yes.</div>
      <div><b>Recall (sensitivity)</b>Of the rows that really are Yes, the share the model caught.</div>
      <div><b>Specificity</b>Of the rows that really are No, the share the model called No.</div>
      <div><b>F1 score</b>One number that is high only when precision and recall are both high.</div>
      <div><b>MAE, MSE, RMSE</b>Average size of the error when the answer is a number (regression).</div>
      <div><b>Overfitting, underfitting</b>Memorising the training rows, or being too simple to learn even them.</div>
      <div><b>k-fold cross-validation</b>k different train/test splits; every row is tested once; average the k scores.</div>
    </div>
    <div class="remember"><b>Our goal:</b> split the data without cheating, build a confusion matrix by counting, compute every metric by hand and in Python, choose the metric that fits the problem, and read the training-vs-test picture that later topics (15, 44, 48) study in depth.</div>`,
    tb: `
    <p class="big">Topic 8 features, labels, model, kNN kuduthudhu. Ippo oru model-a nyaayamaa <b>test</b> panni, sariyaana number-aal <b>score</b> panna kathukkalaam.</p>
    <div class="glossary">
      <div><b>Training set</b>Model kathukkura rows (<code>fit</code>).</div>
      <div><b>Test set</b>Kadaisi varaikkum oliththu vechu, pudhu data-la model-a measure panna oru thadava mattum use pannura rows.</div>
      <div><b>Validation set</b>Moonaavadhu part: final test-ku munnaadi settings (kNN-la k maadhiri) choose panna.</div>
      <div><b>Generalisation</b>Training rows-la mattum illaama, paakkaadha pudhu rows-layum nalla perform pannuradhu.</div>
      <div><b>Seed (random_state)</b>Random shuffle-a appadiye thirumba varra maadhiri pannura number; ellarukkum ore split.</div>
      <div><b>Stratified split</b>Class shares (udhaaranam 10% sick) train-layum test-layum ore maadhiri irukura split.</div>
      <div><b>Data leakage</b>Test information training-kulla nuzhaiyuradhu: "leak aana question paper".</div>
      <div><b>Baseline</b>Romba simple model, eg. eppovum adhigama vara class-a sollradhu. Real model idha jeyikkanum.</div>
      <div><b>Accuracy, error rate</b>Correct answers pangu, thappu answers pangu (1 − accuracy).</div>
      <div><b>Confusion matrix</b>Actual vs predicted 2 × 2 table: TP, FP, FN, TN.</div>
      <div><b>Precision</b>Model Yes nu sonna rows-la, unmaiyaave Yes aana pangu.</div>
      <div><b>Recall (sensitivity)</b>Unmaiyaave Yes aana rows-la, model pidicha pangu.</div>
      <div><b>Specificity</b>Unmaiyaave No aana rows-la, model No nu sonna pangu.</div>
      <div><b>F1 score</b>Precision, recall rendum high-aa irundhaa mattum high aagura oru number.</div>
      <div><b>MAE, MSE, RMSE</b>Answer oru number-aa irukkum bodhu (regression) error-oda average size.</div>
      <div><b>Overfitting, underfitting</b>Training rows-a mugappaadam pannuradhu, illa avangalaiye kathukka mudiyaadha alavukku simple.</div>
      <div><b>k-fold cross-validation</b>k vera vera train/test splits; ovvoru row-um oru thadava test; k scores-oda average.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> cheat pannaama data-va split panni, count panni confusion matrix katti, ovvoru metric-ayum kaila-yum Python-layum kandupidichu, problem-ku poruththamaana metric-a choose panni, adutha topics (15, 44, 48) aazhamaa padikkura training-vs-test picture-a padikkanum.</div>`,
    help: { say: 'Two groups of words: how we test (training, validation and test sets, seed, stratify, leakage, baseline, cross-validation) and how we score (accuracy, the confusion matrix and the metrics built from it, MAE / RMSE for numbers).',
      words: [['Test set', L2s('rows the model never sees while learning', 'kathukkum bodhu model paakkaadha rows')], ['Baseline', L2s('the score of the laziest sensible model', 'romba sombeiri model-oda score')], ['Confusion matrix', L2s('counts of the four kinds of answer', 'naalu vagai answers-oda counts')]],
      steps: [['A data set of n rows is cut into two parts that share no row.', R`n = n_{train} + n_{test}`], ['With a test share of 20% and n = 150 rows:', R`n_{test} = 30,\ n_{train} = 120`], ['Every test prediction falls in exactly one of four cells.', R`TP + FP + FN + TN = n_{test}`], ['Accuracy and error rate always add up to 1.', R`\text{accuracy} + \text{error rate} = 1`]],
      answer: 'Testing words: train / validation / test, seed, stratify, leakage, baseline, k-fold. Scoring words: accuracy, confusion matrix, precision, recall, specificity, F1, MAE, MSE, RMSE.',
      tg: { say: 'Rendu group words: epdi test pannrom (training, validation, test sets, seed, stratify, leakage, baseline, cross-validation), epdi score pannrom (accuracy, confusion matrix, adhula irundhu varra metrics, numbers-ku MAE / RMSE).',
        steps: ['n rows irukura data set ore row-um share pannaadha rendu parts-aa cut aagudhu.', 'Test share 20%, n = 150 rows-na:', 'Ovvoru test prediction-um naalu cells-la sariyaa onnula vizhum.', 'Accuracy-um error rate-um add panna eppovum 1.'],
        answer: 'Testing words: train / validation / test, seed, stratify, leakage, baseline, k-fold. Scoring words: accuracy, confusion matrix, precision, recall, specificity, F1, MAE, MSE, RMSE.' } },
    check: { q: 'You fit the model on 80% of the rows. What are the other 20% called?', opts: [['The training set', 'Training set'], ['The test set', 'Test set'], ['The baseline', 'Baseline']], ans: 1,
      why: 'The rows kept away from fit and used once at the end are the test set.', hint: 'Which rows play the role of the board exam?',
      tg: { q: '80% rows-la model-a fit pannureenga. Meedhi 20%-ku peru enna?', why: 'fit-la irundhu thalli vechu kadaisiya oru thadava use pannura rows = test set.', hint: 'Endha rows board exam maadhiri?' } } },

  { k: 'New word', t: 'Training set and test set: hide some rows before you learn', b: `
    ${wordBox('Training set and test set', 'Before training, <b>shuffle</b> the rows and <b>cut</b> them into two parts. The model learns only from the bigger part (the training set). The smaller part (the test set) is locked away like a sealed exam paper and opened once, at the end.', `${T(R`D = D_{train} \cup D_{test}`)}, ${T(R`D_{train} \cap D_{test} = \varnothing`)}. With a test share ${T('s')}: ${T(R`n_{test} = \lceil s \cdot n \rceil`)} (rounded up), ${T(R`n_{train} = n - n_{test}`)}.`, '<code>X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)</code>. Fit on the train part, measure on the test part.', { plain: 'Training-ku munnaadi rows-a <b>shuffle</b> panni rendu parts-aa <b>cut</b> pannunga. Model periya part-la (training set) mattum kathukkum. Chinna part (test set) seal panna exam paper maadhiri poottu vechu, kadaisiya oru thadava mattum thirakkapadum.', ml: '<code>X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)</code>. Train part-la fit, test part-la measure.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 10 students of Ravi\'s class being shuffled and cut. <b>Left:</b> the steps inside <code>train_test_split</code>. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> Ravi class-oda 10 students shuffle aagi cut aagradhu. <b>Left:</b> <code>train_test_split</code>-kulla nadakkura steps. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="split"></div>`,
    help: { say: 'train_test_split does three things: it decides how many rows go to the test set, it shuffles the row numbers with the seed, and it gives the first n_test shuffled rows to the test set and the rest to the training set.',
      words: [['test_size', L2s('the share (or number) of rows for the test set', 'test set-ku rows pangu (illa ennikkai)')], ['random_state', L2s('the seed of the shuffle', 'shuffle-oda seed')], ['permutation', L2s('the row numbers in a shuffled order', 'shuffle aana order-la row numbers')]],
      formula: [[R`n_{test} = \lceil s \cdot n \rceil,\qquad n_{train} = n - n_{test}`, L2s('how scikit-learn sizes the two parts', 'scikit-learn rendu parts size-a epdi mudivu pannum')]],
      steps: [['Size of the test set for n = 10 and s = 0.3.', R`n_{test} = \lceil 0.3 \times 10 \rceil = 3,\quad n_{train} = 7`], ['Shuffle the row numbers 0 … 9 with seed 42.', R`8,\ 1,\ 5,\ 0,\ 7,\ 2,\ 9,\ 4,\ 3,\ 6`], ['The first 3 shuffled rows form the test set.', R`\{8, 1, 5\} = \{S9, S2, S6\}`], ['The other 7 form the training set.', R`\{0, 7, 2, 9, 4, 3, 6\}`], ['Check: no row is in both, and none is lost.', R`3 + 7 = 10,\quad D_{train} \cap D_{test} = \varnothing`]],
      answer: 'Test rows 8, 1, 5 (S9, S2, S6); training rows 0, 7, 2, 9, 4, 3, 6. The same seed gives this same split on every computer.',
      tg: { say: 'train_test_split moonu vela pannum: test set-ku evlo rows nu mudivu pannum, seed vechu row numbers-a shuffle pannum, shuffle aana modhal n_test rows-a test set-ku, meedhiya training set-ku kudukkum.',
        steps: ['n = 10, s = 0.3-ku test set size.', 'Row numbers 0 … 9-a seed 42-oda shuffle pannunga.', 'Shuffle aana modhal 3 rows test set.', 'Matha 7 training set.', 'Check: endha row-um rendulayum illa, edhuvum kaanaama pogala.'],
        answer: 'Test rows 8, 1, 5 (S9, S2, S6); training rows 0, 7, 2, 9, 4, 3, 6. Adhe seed ella computer-layum idhe split kudukkum.' } },
    check: { q: 'Why do we <b>shuffle</b> the rows before cutting?', opts: [['To make the data smaller', 'Data-va chinnadhaakka'], ['The file may be sorted (say all Fail rows first); a plain cut would give a test set unlike the training set', 'File sort aagi irukkalaam (eg. ella Fail rows modhalla); summa cut panna training set maadhiri illaadha test set varum'], ['Shuffling raises the training accuracy', 'Shuffle panna training accuracy yerum']], ans: 1,
      why: 'Ravi\'s class list is sorted by hours. Cutting the last 3 rows would test only on students who study 4.5 h or more. Shuffling makes both parts look like the whole class.', hint: 'Look at the table: it is sorted by hours.',
      tg: { q: 'Cut panradhukku munnaadi rows-a yen <b>shuffle</b> pannrom?', why: 'Ravi class list hours-aal sort aagirukku. Kadaisi 3 rows-a cut panna 4.5 h-ku mela padikkura students mela mattum test aagum. Shuffle panna rendu parts-um mottha class maadhiri irukkum.', hint: 'Table-a paarunga: adhu hours-aal sort aagirukku.' } } },

  { k: 'Step 1: split well', t: 'Splitting well: the seed, 80/20 or 70/30, a validation set, and stratify', b: `
    <ul class="pts">
      <li><b>Fix the seed.</b> <code>random_state=42</code> gives the same shuffle every run, so your numbers can be checked. A different seed gives a different split and a slightly different score.</li>
      <li><b>Choose the sizes.</b> Usual choices are <b>80/20</b> or <b>70/30</b>. scikit-learn rounds the test part <b>up</b>: ${T(R`n_{test} = \lceil s \cdot n \rceil`)}.</li>
    </ul>
    <table class="t"><tr><th>Data set</th><th>n</th><th>test_size</th><th>test rows</th><th>training rows</th></tr>
      <tr><td>Iris flowers</td><td>150</td><td>0.2</td><td>⌈30⌉ = 30</td><td>120</td></tr>
      <tr><td>Iris flowers</td><td>150</td><td>0.3</td><td>⌈45⌉ = 45</td><td>105</td></tr>
      <tr><td>Breast cancer</td><td>569</td><td>0.25</td><td>⌈142.25⌉ = 143</td><td>426</td></tr>
      <tr><td>Ravi's class</td><td>10</td><td>0.25</td><td>⌈2.5⌉ = 3</td><td>7</td></tr></table>
    <ul class="pts">
      <li><b>A validation set (preview).</b> If you will try many settings (k = 1, 3, 5 … in kNN), do not choose them by the test score: cut the training part again, e.g. <b>60 / 20 / 20</b> for train / validation / test. The test set is opened only once, at the very end. Topic 15 uses a validation set for pruning; Topic 48 replaces it by k-fold cross-validation.</li>
      <li><b>Stratify when a class is rare.</b> 100 patients, 10 of them diabetic (rows 0–9), test 20%. A plain random split gave these numbers of diabetic patients in the 20 test rows for seeds 0 … 9: <b>3, 0, 3, 2, 1, 0, 1, 0, 2, 2</b>. With seed 1 the test set has <b>no</b> diabetic patient at all! With <code>stratify=y</code> every seed gives exactly <b>2</b> (10% of 20).</li>
    </ul>
    <div class="remember"><b>The rule:</b> fix the seed, keep 20–30% for testing, stratify when classes are unequal, and never choose settings with the test set.</div>`,
    tb: `
    <ul class="pts">
      <li><b>Seed-a fix pannunga.</b> <code>random_state=42</code> ovvoru run-layum adhe shuffle kudukkum, so unga numbers-a check pannalaam. Vera seed vera split-um konjam vera score-um kudukkum.</li>
      <li><b>Sizes choose pannunga.</b> Vazhakkamaa <b>80/20</b> illa <b>70/30</b>. scikit-learn test part-a <b>mela</b> round pannum: ${T(R`n_{test} = \lceil s \cdot n \rceil`)}.</li>
    </ul>
    <table class="t"><tr><th>Data set</th><th>n</th><th>test_size</th><th>test rows</th><th>training rows</th></tr>
      <tr><td>Iris flowers</td><td>150</td><td>0.2</td><td>⌈30⌉ = 30</td><td>120</td></tr>
      <tr><td>Iris flowers</td><td>150</td><td>0.3</td><td>⌈45⌉ = 45</td><td>105</td></tr>
      <tr><td>Breast cancer</td><td>569</td><td>0.25</td><td>⌈142.25⌉ = 143</td><td>426</td></tr>
      <tr><td>Ravi class</td><td>10</td><td>0.25</td><td>⌈2.5⌉ = 3</td><td>7</td></tr></table>
    <ul class="pts">
      <li><b>Validation set (preview).</b> Pala settings try panna poreenga-na (kNN-la k = 1, 3, 5 …), test score vechu choose pannaadheenga: training part-a thirumba cut pannunga, eg. train / validation / test-ku <b>60 / 20 / 20</b>. Test set kadaisiya oru thadava mattum thirakkapadum. Topic 15 pruning-ku validation set use pannum; Topic 48 adha k-fold cross-validation-aal maathum.</li>
      <li><b>Oru class rare-aa irundhaa stratify.</b> 100 patients, adhula 10 per diabetic (rows 0–9), test 20%. Plain random split seeds 0 … 9-ku 20 test rows-la diabetic patients: <b>3, 0, 3, 2, 1, 0, 1, 0, 2, 2</b>. Seed 1-la test set-la <b>oru</b> diabetic patient-um illa! <code>stratify=y</code>-oda ella seed-um sariyaa <b>2</b> (20-la 10%).</li>
    </ul>
    <div class="remember"><b>Rule:</b> seed fix, 20–30% testing-ku, classes equal illaatti stratify, test set vechu settings choose pannave koodaadhu.</div>`,
    help: { say: 'A good split is repeatable (seed), big enough on both sides (80/20 or 70/30), keeps the class shares (stratify), and keeps the test set for one final use (choose settings on a validation set).',
      words: [['ceil ⌈x⌉', L2s('round up to the next whole number', 'adutha muzhu number-ku mela round')], ['stratify=y', L2s('keep the share of each class of y in both parts', 'y-oda ovvoru class pangu-vaiyum rendu parts-layum vechukko')], ['validation set', L2s('rows used to choose settings, not to report the final score', 'settings choose panna rows, final score sollradhukku illa')]],
      steps: [['Breast cancer, 569 rows, test_size = 0.25.', R`\lceil 0.25 \times 569 \rceil = \lceil 142.25 \rceil = 143,\quad 569 - 143 = 426`], ['A 60 / 20 / 20 split of 150 rows.', R`90 \text{ train},\ 30 \text{ validation},\ 30 \text{ test}`], ['Stratified: diabetic share 10% → in 20 test rows.', R`0.10 \times 20 = 2`], ['Plain random split over 10 seeds: the count wanders.', R`3, 0, 3, 2, 1, 0, 1, 0, 2, 2 \quad(\text{mean } 1.4)`], ['With 0 diabetic patients in the test set, recall cannot even be computed.', R`\text{recall} = \tfrac{0}{0}`]],
      answer: 'Seed fixed, 20–30% test (rounded up), stratify=y for unequal classes, settings chosen on validation data.',
      tg: { say: 'Nalla split thirumba varum (seed), rendu pakkamum podhumaana periyadhu (80/20 illa 70/30), class shares-a kaappaathum (stratify), test set-a oru final use-ku vechukkum (settings validation set-la choose).',
        steps: ['Breast cancer, 569 rows, test_size = 0.25.', '150 rows-a 60 / 20 / 20-aa split.', 'Stratified: diabetic share 10% → 20 test rows-la.', 'Plain random split 10 seeds-la: count maaridhu.', 'Test set-la 0 diabetic patients irundhaa recall-a kandupidikka kooda mudiyaadhu.'],
        answer: 'Seed fix, 20–30% test (mela round), unequal classes-ku stratify=y, settings validation data-la choose.' } },
    check: { q: '200 rows, 20 of them fraud. With <code>test_size=0.25</code> and <code>stratify=y</code>, how many frauds land in the test set?', opts: ['5', '20', ['Any number from 0 to 20', '0 to 20-la edhu venaalum']], ans: 0,
      why: 'The test set has 0.25 × 200 = 50 rows, and stratify keeps the fraud share 10%: 0.10 × 50 = 5.', hint: 'First the size of the test set, then 10% of it.',
      tg: { q: '200 rows, adhula 20 fraud. <code>test_size=0.25</code>, <code>stratify=y</code>-oda test set-la evlo frauds?', why: 'Test set = 0.25 × 200 = 50 rows, stratify fraud share 10%-a kaappaathum: 0.10 × 50 = 5.', hint: 'Modhalla test set size, appuram adhula 10%.' } } },

  { k: 'Warning', t: 'Never test on training rows: data leakage', b: `
    <p class="big">The test set must stay <b>sealed</b> until the end. <b>Data leakage</b> = information from the test rows (or from the answer itself) reaching the model during training. The score then looks great and the model fails in real use, like a student who saw the leaked question paper.</p>
    <p><b>One simple example.</b> A hospital model predicts "diabetic?" and scores <b>99%</b> on the test set. One of its columns is <b>"takes insulin"</b>. Only diabetic patients take insulin, so that column <b>is the answer in disguise</b>. A new patient who walks in for screening has not been diagnosed yet, so the column is always "No": the model fails exactly when it is needed.</p>
    <table class="t"><tr><th>Leak</th><th>Why the score cheats</th><th>Fix</th></tr>
      <tr><td>Testing on the training rows</td><td>1-NN gets 100% by memory (Ravi's paper)</td><td>score only on X_test</td></tr>
      <tr><td>The same row twice (one copy in train, one in test)</td><td>the model has seen that test row</td><td>remove duplicates <b>before</b> splitting</td></tr>
      <tr><td>A column known only after the answer ("takes insulin", "refund issued")</td><td>the answer is inside the features</td><td>drop the column</td></tr>
      <tr><td>Choosing k by the test score again and again</td><td>the test set slowly becomes training data</td><td>validation set or k-fold</td></tr>
      <tr><td>Filling gaps or scaling with the mean of <b>all</b> rows</td><td>test values shape the training data</td><td>compute on training rows only</td></tr></table>`,
    tb: `
    <p class="big">Test set kadaisi varaikkum <b>seal</b> pannidhaan irukkanum. <b>Data leakage</b> = test rows-la irundhu (illa answer-la irundhe) information training-la model-ku poiduradhu. Appo score super-aa theriyum, real use-la model fail aagum — leak aana question paper paatha student maadhiri.</p>
    <p><b>Oru simple udhaaranam.</b> Oru hospital model "diabetic-aa?" nu predict panni test set-la <b>99%</b> vaangudhu. Adhoda oru column <b>"insulin edukkuraangala"</b>. Diabetic patients mattum dhaan insulin edukkuraanga, so andha column <b>vesham pota answer</b>. Screening-ku varra pudhu patient-ku innum diagnosis aagala, so column eppovum "No": model-ku thevaiyaana neraththula dhaan adhu fail aagum.</p>
    <table class="t"><tr><th>Leak</th><th>Score yen cheat pannudhu</th><th>Fix</th></tr>
      <tr><td>Training rows-laye test</td><td>1-NN nyaabagathaala 100% (Ravi paper)</td><td>X_test-la mattum score</td></tr>
      <tr><td>Ore row rendu thadava (oru copy train, oru copy test)</td><td>andha test row-a model paathirukku</td><td>split-ku <b>munnaadi</b> duplicates remove</td></tr>
      <tr><td>Answer-ku appuram dhaan theriyura column ("insulin edukkuraangala", "refund aachaa")</td><td>answer features-kulla irukku</td><td>column-a drop pannunga</td></tr>
      <tr><td>Test score paathu paathu k choose pannuradhu</td><td>test set konjam konjamaa training data aagidum</td><td>validation set illa k-fold</td></tr>
      <tr><td><b>Ella</b> rows-oda mean vechu gaps fill / scaling</td><td>test values training data-va maathum</td><td>training rows-la mattum kandupidinga</td></tr></table>`,
    help: { say: 'The test score is only honest if nothing about the test rows was used while building the model. Every leak makes the test look easier than real life.',
      words: [['Leakage', L2s('test or future information used during training', 'training-la test illa future information use aagradhu')], ['Duplicate row', L2s('the same example stored twice', 'ore example rendu thadava')], ['Target leak', L2s('a feature that is really the answer', 'unmaiyila answer-aave irukura feature')]],
      steps: [['Testing on training rows with 1-NN.', R`\text{accuracy} = 1.00 \text{ (always)}`], ['The honest test on new rows (Ravi\'s class).', R`0.60`], ['"Takes insulin" = Yes only for diabetic patients: the feature equals the label.', R`x_{insulin} = y \Rightarrow \text{test accuracy} \approx 1.00`], ['For a new patient before diagnosis the feature is always No.', R`x_{insulin} = 0 \Rightarrow \hat{y} = 0 \text{ for everyone}`]],
      answer: 'A leak gives a test score that real life never repeats. Keep the test rows sealed, drop answer-like columns, remove duplicates first, and tune on validation data.',
      tg: { say: 'Model kattum bodhu test rows pathi edhuvum use pannaama irundhaa mattum dhaan test score nermaiyaa irukkum. Ovvoru leak-um test-a real life-a vida easy-aa kaattum.',
        steps: ['1-NN-oda training rows-laye test.', 'Pudhu rows-la nermaiyaana test (Ravi class).', '"Insulin edukkuraangala" = Yes diabetic patients-ku mattum: feature = label.', 'Diagnosis-ku munnaadi pudhu patient-ku feature eppovum No.'],
        answer: 'Leak kudukkura test score-a real life thirumba tharaadhu. Test rows-a seal pannunga, answer maadhiri columns-a drop pannunga, modhalla duplicates remove, validation data-la tune pannunga.' } },
    check: { q: 'A fraud model uses the column "chargeback filed by the customer" (filed days after a fraud). Test accuracy: 99.8%. What is wrong?', opts: [['Nothing: 99.8% is great', 'Onnum illa: 99.8% super'], ['Leakage: the column is known only after the answer, so a new payment does not have it', 'Leakage: answer-ku appuram dhaan column theriyum, pudhu payment-ku adhu irukkaadhu'], ['The test set is too big', 'Test set romba periyadhu']], ans: 1,
      why: 'At the moment a payment is made, nobody has filed a chargeback yet. The model learnt to read the answer, not to detect fraud.', hint: 'When is this column filled in: before or after we need the prediction?',
      tg: { q: 'Oru fraud model "customer chargeback file pannaangala" column use pannudhu (fraud-ku sila naal appuram file aagum). Test accuracy 99.8%. Enna thappu?', why: 'Payment nadakkura neraththula yaarum chargeback file pannirukka maattaanga. Model answer-a padikka kathukkuchu, fraud-a kandupidikka illa.', hint: 'Indha column eppo fill aagudhu: prediction venum-ngra neraththukku munnaadi-aa appuram-aa?' } } },

  { k: 'New word', t: 'Accuracy, error rate, and the baseline you must beat', b: `
    <div class="fbox">${T(R`\text{Accuracy} = \dfrac{\text{correct predictions}}{\text{all predictions}},\qquad \text{Error rate} = \dfrac{\text{wrong predictions}}{\text{all predictions}} = 1 - \text{Accuracy}`)}</div>
    <p><b>Baseline = the majority-class model.</b> Count the classes in the <b>training</b> labels and always predict the biggest one. It needs no features and learns nothing, so any real model must beat it. scikit-learn calls it <code>DummyClassifier(strategy="most_frequent")</code>.</p>
    <table class="t"><tr><th>Data</th><th>Lazy baseline</th><th>Baseline accuracy</th><th>Real model</th><th>Verdict</th></tr>
      <tr><td>Ravi's class (6 Pass / 4 Fail in training), 5 new students</td><td>always "Pass"</td><td>3/5 = 0.60</td><td>1-NN: 0.60</td><td>no better than lazy ❌</td></tr>
      <tr><td>100 patients: 95 healthy, 5 sick</td><td>always "healthy"</td><td>95/100 = 0.95</td><td>a model with 0.93</td><td>worse than doing nothing ❌</td></tr>
      <tr><td>Breast cancer test set: 90 benign, 53 malignant</td><td>always "benign"</td><td>90/143 = 0.629</td><td>kNN (k = 5): 0.923</td><td>clearly better ✅</td></tr></table>
    <div class="remember"><b>A number alone means nothing.</b> "95% accurate" is excellent when the baseline is 50% and useless when the baseline is 95%. Always print the baseline next to your score.</div>`,
    tb: `
    <div class="fbox">${T(R`\text{Accuracy} = \dfrac{\text{correct predictions}}{\text{all predictions}},\qquad \text{Error rate} = \dfrac{\text{wrong predictions}}{\text{all predictions}} = 1 - \text{Accuracy}`)}</div>
    <p><b>Baseline = majority-class model.</b> <b>Training</b> labels-la classes-a count panni, eppovum periya class-aye sollunga. Features-um vendaam, edhuvum kathukkavum illa, so endha real model-um idha jeyikkanum. scikit-learn-la idhu <code>DummyClassifier(strategy="most_frequent")</code>.</p>
    <table class="t"><tr><th>Data</th><th>Sombeiri baseline</th><th>Baseline accuracy</th><th>Real model</th><th>Mudivu</th></tr>
      <tr><td>Ravi class (training-la 6 Pass / 4 Fail), 5 pudhu students</td><td>eppovum "Pass"</td><td>3/5 = 0.60</td><td>1-NN: 0.60</td><td>sombeiri-ya vida better illa ❌</td></tr>
      <tr><td>100 patients: 95 healthy, 5 sick</td><td>eppovum "healthy"</td><td>95/100 = 0.95</td><td>0.93 vaangura model</td><td>onnume pannaama irukuradhai vida mosam ❌</td></tr>
      <tr><td>Breast cancer test set: 90 benign, 53 malignant</td><td>eppovum "benign"</td><td>90/143 = 0.629</td><td>kNN (k = 5): 0.923</td><td>theliva better ✅</td></tr></table>
    <div class="remember"><b>Thaniyaa oru number-ku artham illa.</b> Baseline 50%-na "95% accurate" super; baseline 95%-na adhu useless. Unga score pakkathula eppovum baseline-a print pannunga.</div>`,
    help: { say: 'Accuracy is the share of correct answers. Before praising it, compute what a model that always says the commonest class would get: that is the baseline.',
      formula: [[R`\text{Acc} = \frac{\#\text{correct}}{n},\quad \text{Err} = 1 - \text{Acc},\quad \text{Acc}_{base} = \frac{\#\text{majority class}}{n}`, L2s('accuracy, error rate and the baseline', 'accuracy, error rate, baseline')]],
      symbols: [[T('n'), L2s('number of test rows', 'test rows ennikkai'), '5, 100, 143'], [T(R`\#\text{correct}`), L2s('test rows where the prediction equals the truth', 'prediction = unmai aana test rows'), '3, 93, 132']],
      steps: [['Ravi\'s class: the majority training label is Pass (6 of 10).', R`\hat{y}_{base} = \text{Pass}`], ['Baseline on the 5 new students (N3, N4, N5 passed).', R`3/5 = 0.60 = \text{1-NN accuracy}`], ['Error rate of the 1-NN.', R`1 - 0.60 = 0.40`], ['Breast cancer test set: always benign.', R`90/143 = 0.629`], ['kNN: 132 of 143 right.', R`132/143 = 0.923,\ \ \text{error rate } 0.077`]],
      answer: 'Accuracy + error rate = 1. The 1-NN only ties with the lazy baseline (0.60); kNN on breast cancer beats its baseline (0.923 vs 0.629).',
      tg: { say: 'Accuracy = correct answers pangu. Adha paaraatturadhukku munnaadi, eppovum adhigama vara class-a sollura model evlo vaangum nu kandupidinga: adhu dhaan baseline.',
        steps: ['Ravi class: majority training label Pass (10-la 6).', '5 pudhu students-la baseline (N3, N4, N5 pass).', '1-NN-oda error rate.', 'Breast cancer test set: eppovum benign.', 'kNN: 143-la 132 correct.'],
        answer: 'Accuracy + error rate = 1. 1-NN sombeiri baseline-oda tie (0.60) dhaan; breast cancer-la kNN baseline-a jeyikkudhu (0.923 vs 0.629).' } },
    check: { q: 'A spam filter has 92% accuracy. 90% of the test emails are not spam. What should you say?', opts: [['Excellent: 92% is high', 'Super: 92% high'], ['Only a little better than the lazy model (90%): look at recall and precision too', 'Sombeiri model (90%)-a vida konjam dhaan better: recall, precision-um paarunga'], ['It is worse than the baseline', 'Baseline-a vida mosam']], ans: 1,
      why: 'Calling every email "not spam" already gives 90%. The filter adds only 2 points; whether it catches spam needs the confusion matrix.', hint: 'What does the model that always says "not spam" score?',
      tg: { q: 'Oru spam filter 92% accuracy. Test emails-la 90% spam illa. Enna solluveenga?', why: 'Ella email-um "spam illa" nu sonnaale 90% varum. Filter 2 points dhaan serkkudhu; spam-a pidikkudha nu therinjukka confusion matrix venum.', hint: 'Eppovum "spam illa" nu sollura model evlo vaangum?' } } },

  { k: 'New word', t: 'The confusion matrix: four kinds of answer', b: `
    ${wordBox('Confusion matrix', 'A 2 × 2 table that counts the four kinds of answer: <b>caught</b> (TP), <b>false alarm</b> (FP), <b>missed</b> (FN), <b>correctly cleared</b> (TN). It shows <b>which</b> mistakes the model makes, not only how many.', `Rows = actual, columns = predicted. ${T(R`TP = \#\{y = 1, \hat{y} = 1\}`)}, ${T(R`FP = \#\{y = 0, \hat{y} = 1\}`)}, ${T(R`FN = \#\{y = 1, \hat{y} = 0\}`)}, ${T(R`TN = \#\{y = 0, \hat{y} = 0\}`)}, and ${T(R`TP + FP + FN + TN = n`)}.`, '<code>confusion_matrix(y_test, y_pred)</code>. scikit-learn sorts the labels (0, then 1), so it prints <code>[[TN, FP], [FN, TP]]</code>: the bottom-right cell is TP.', { plain: 'Naalu vagai answers-a count pannura 2 × 2 table: <b>pidichom</b> (TP), <b>poi alarm</b> (FP), <b>miss aachu</b> (FN), <b>sariyaa clear</b> (TN). Model evlo thappu pannudhu mattum illa, <b>endha</b> thappu pannudhu nu kaattum.', ml: '<code>confusion_matrix(y_test, y_pred)</code>. scikit-learn labels-a sort pannum (0, appuram 1), so <code>[[TN, FP], [FN, TP]]</code> nu print pannum: keezha right cell TP.' })}
    <p>${L2s('<b>How to read the names:</b> the second word is what the model <b>said</b> (Positive = Yes, Negative = No); the first word says whether that was <b>True</b> (right) or <b>False</b> (wrong). FP = "said Yes, wrongly" = a false alarm. FN = "said No, wrongly" = a miss.', '<b>Perugalai epdi padikkanum:</b> rendaavadhu word = model enna <b>sonnuchu</b> (Positive = Yes, Negative = No); first word = adhu <b>True</b> (sari)-aa <b>False</b> (thappu)-aa. FP = "Yes nu thappaa sonnuchu" = poi alarm. FN = "No nu thappaa sonnuchu" = miss.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('The diabetes camp: 12 patients, the model says "diabetic" when its probability p ≥ 0.5. Watch the matrix fill, one patient at a time.', 'Diabetes camp: 12 patients, probability p ≥ 0.5-na model "diabetic" nu sollum. Oru oru patient-aa matrix fill aagradha paarunga.')}</p>
    <div class="anim" data-anim="cmfill"></div>`,
    help: { say: 'Go through the patients one by one. Compare the truth with the prediction and add 1 to one of the four cells. At the end the four counts add up to the number of patients.',
      words: [['TP', L2s('true positive: sick, and the model said sick', 'true positive: sick, model-um sick nu sonnuchu')], ['FP', L2s('false positive: healthy, but the model said sick (false alarm)', 'false positive: healthy, aana model sick nu sonnuchu (poi alarm)')], ['FN', L2s('false negative: sick, but the model said healthy (a miss)', 'false negative: sick, aana model healthy nu sonnuchu (miss)')], ['TN', L2s('true negative: healthy, and the model said healthy', 'true negative: healthy, model-um healthy nu sonnuchu')]],
      steps: [['Predictions at p ≥ 0.5.', R`\hat{y} = 1,0,1,1,0,0,1,0,1,1,0,0`], ['Truth.', R`y = 1,0,0,1,0,1,1,0,0,1,0,0`], ['Both 1: P1, P4, P7, P10.', R`TP = 4`], ['Said 1, truth 0: P3, P9.', R`FP = 2`], ['Said 0, truth 1: P6.', R`FN = 1`], ['Both 0: P2, P5, P8, P11, P12.', R`TN = 5,\quad 4 + 2 + 1 + 5 = 12`]],
      answer: 'TP = 4, FP = 2, FN = 1, TN = 5. scikit-learn prints [[5 2] [1 4]].',
      tg: { say: 'Patients-a onnu onnaa paarunga. Unmai-yaiyum prediction-aiyum compare panni naalu cells-la onnula 1 add pannunga. Kadaisiya naalu counts-um add panna patients ennikkai varum.',
        steps: ['p ≥ 0.5-la predictions.', 'Unmai.', 'Rendum 1: P1, P4, P7, P10.', '1 nu sonnuchu, unmai 0: P3, P9.', '0 nu sonnuchu, unmai 1: P6.', 'Rendum 0: P2, P5, P8, P11, P12.'],
        answer: 'TP = 4, FP = 2, FN = 1, TN = 5. scikit-learn [[5 2] [1 4]] nu print pannum.' } },
    check: { q: 'The model said "diabetic", but the patient is healthy. Which cell gets +1?', opts: ['TP', 'FP', 'FN'], ans: 1,
      why: 'It said Positive (Yes), and that was False (wrong): a false positive, a false alarm.', hint: 'Second word = what the model said; first word = right or wrong.',
      tg: { q: 'Model "diabetic" nu sonnuchu, aana patient healthy. Endha cell-ku +1?', why: 'Positive (Yes) nu sonnuchu, adhu False (thappu): false positive, poi alarm.', hint: 'Rendaavadhu word = model sonnadhu; first word = sari-aa thappaa.' } } },

  { k: 'New word', t: 'Precision, recall and specificity: three questions about the matrix', b: `
    <div class="pickrow" style="align-items:flex-start"><div>${cmBox({ TP: 4, FP: 2, FN: 1, TN: 5 }, { words: WORDS4 })}<p class="stepinfo">The 12 patients at p ≥ 0.5.</p></div>
    <div><table class="t"><tr><th>Metric</th><th>Formula</th><th>The question it answers</th><th>12 patients</th></tr>
      <tr><td><b style="color:#d97706">Precision</b></td><td>${T(R`\dfrac{TP}{TP + FP}`)}</td><td>When the model says <b>Yes</b>, how often is it right? (the "Predicted 1" column)</td><td>4/6 = <b>0.667</b></td></tr>
      <tr><td><b style="color:#c9403a">Recall</b> (sensitivity)</td><td>${T(R`\dfrac{TP}{TP + FN}`)}</td><td>Of the <b>really</b> sick, how many did it catch? (the "Actual 1" row)</td><td>4/5 = <b>0.800</b></td></tr>
      <tr><td><b style="color:#2e44b8">Specificity</b></td><td>${T(R`\dfrac{TN}{TN + FP}`)}</td><td>Of the <b>really</b> healthy, how many did it clear? (the "Actual 0" row)</td><td>5/7 = <b>0.714</b></td></tr></table></div></div>
    <div class="remember"><b>Memory trick:</b> <b>P</b>recision looks down the <b>P</b>redicted-Yes column; <b>R</b>ecall looks along the <b>R</b>eal-Yes row. Precision is hurt by false alarms (FP); recall is hurt by misses (FN). Recall is also called <b>sensitivity</b> or the <b>true positive rate</b>; 1 − specificity is the <b>false alarm rate</b>.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>${cmBox({ TP: 4, FP: 2, FN: 1, TN: 5 }, { words: WORDS4 })}<p class="stepinfo">p ≥ 0.5-la 12 patients.</p></div>
    <div><table class="t"><tr><th>Metric</th><th>Formula</th><th>Adhu answer pannura question</th><th>12 patients</th></tr>
      <tr><td><b style="color:#d97706">Precision</b></td><td>${T(R`\dfrac{TP}{TP + FP}`)}</td><td>Model <b>Yes</b> nu sonnaa evlo thadava sari? ("Predict 1" column)</td><td>4/6 = <b>0.667</b></td></tr>
      <tr><td><b style="color:#c9403a">Recall</b> (sensitivity)</td><td>${T(R`\dfrac{TP}{TP + FN}`)}</td><td><b>Unmaiyaave</b> sick aanavangala-la evlo per-a pidichudhu? ("Unmai 1" row)</td><td>4/5 = <b>0.800</b></td></tr>
      <tr><td><b style="color:#2e44b8">Specificity</b></td><td>${T(R`\dfrac{TN}{TN + FP}`)}</td><td><b>Unmaiyaave</b> healthy aanavangala-la evlo per-a clear pannudhu? ("Unmai 0" row)</td><td>5/7 = <b>0.714</b></td></tr></table></div></div>
    <div class="remember"><b>Nyaabaga trick:</b> <b>P</b>recision <b>P</b>redicted-Yes column-a keezha paakkum; <b>R</b>ecall <b>R</b>eal-Yes row-a paakkum. Precision-a poi alarms (FP) kedukkum; recall-a miss (FN) kedukkum. Recall-ku innoru peru <b>sensitivity</b> illa <b>true positive rate</b>; 1 − specificity = <b>false alarm rate</b>.</div>`,
    help: { say: 'All three are fractions of the same four counts, but each one divides by a different group: precision by everyone the model called Yes, recall by everyone who really is Yes, specificity by everyone who really is No.',
      formula: [[R`P = \frac{TP}{TP + FP},\qquad R = \frac{TP}{TP + FN},\qquad \text{Spec} = \frac{TN}{TN + FP}`, L2s('the three fractions', 'moonu fractions')]],
      symbols: [[T('TP + FP'), L2s('everyone the model called Yes', 'model Yes nu sonna ellarum'), '6'], [T('TP + FN'), L2s('everyone who really is Yes', 'unmaiyaave Yes aana ellarum'), '5'], [T('TN + FP'), L2s('everyone who really is No', 'unmaiyaave No aana ellarum'), '7']],
      steps: [['Precision: 6 patients were called diabetic, 4 really are.', R`P = \tfrac{4}{4 + 2} = 0.667`], ['Recall: 5 patients really are diabetic, 4 were caught.', R`R = \tfrac{4}{4 + 1} = 0.800`], ['Specificity: 7 patients are healthy, 5 were cleared.', R`\text{Spec} = \tfrac{5}{5 + 2} = 0.714`], ['False alarm rate.', R`1 - 0.714 = \tfrac{2}{7} = 0.286`]],
      answer: 'Precision 0.667, recall 0.800, specificity 0.714 for the 12 patients.',
      tg: { say: 'Moonu-um adhe naalu counts-oda fractions, aana ovvonnum vera group-aal divide pannum: precision model Yes nu sonna ellaraalum, recall unmaiyaave Yes aana ellaraalum, specificity unmaiyaave No aana ellaraalum.',
        steps: ['Precision: 6 patients-a diabetic nu sonnuchu, 4 per unmaiyaave.', 'Recall: 5 per unmaiyaave diabetic, 4 per pidipattaanga.', 'Specificity: 7 per healthy, 5 per clear aanaanga.', 'False alarm rate.'],
        answer: '12 patients-ku precision 0.667, recall 0.800, specificity 0.714.' } },
    check: { q: 'A cancer test catches 45 of the 50 patients who really have cancer. Which metric is 45/50 = 0.9?', opts: ['Precision', 'Recall', 'Specificity'], ans: 1,
      why: 'Dividing by everyone who really has the disease (TP + FN = 50) is recall.', hint: 'Is 50 the number the model called sick, or the number really sick?',
      tg: { q: 'Oru cancer test unmaiyaave cancer irukura 50 per-la 45 per-a pidikkudhu. 45/50 = 0.9 endha metric?', why: 'Unmaiyaave disease irukura ellaraalum (TP + FN = 50) divide pannuradhu recall.', hint: '50 = model sick nu sonnavangala, illa unmaiyaave sick aanavangala?' } } },

  { k: 'New word', t: 'F1 score: one number for precision and recall together', b: `
    <div class="fbox">${T(R`F_1 = \dfrac{2PR}{P + R} = \dfrac{2\,TP}{2\,TP + FP + FN}`)}</div>
    <p>F1 is the <b>harmonic mean</b> of precision and recall. It is high only when <b>both</b> are high. Why not the plain average? Look at a lazy cancer model that flags only <b>1</b> patient (correctly) out of 50 real cancers:</p>
    <table class="t"><tr><th></th><th>Precision</th><th>Recall</th><th>Plain average</th><th>F1</th></tr>
      <tr><td>Flags 1 of 50 cancers (TP 1, FP 0, FN 49)</td><td>1/1 = 1.00</td><td>1/50 = 0.02</td><td>0.51 😮</td><td><b>0.039</b> ✅ tells the truth</td></tr>
      <tr><td>The 12 patients (TP 4, FP 2, FN 1)</td><td>0.667</td><td>0.800</td><td>0.733</td><td><b>0.727</b></td></tr>
      <tr><td>Precision = recall = 0.5</td><td>0.5</td><td>0.5</td><td>0.5</td><td><b>0.5</b></td></tr></table>
    <div class="remember">The plain average lets one big number hide a tiny one; the harmonic mean is pulled towards the <b>smaller</b> number. When the two are equal, F1 equals them. Note: TN does not appear in F1, so a huge number of easy negatives cannot make F1 look good.</div>`,
    tb: `
    <div class="fbox">${T(R`F_1 = \dfrac{2PR}{P + R} = \dfrac{2\,TP}{2\,TP + FP + FN}`)}</div>
    <p>F1 = precision, recall-oda <b>harmonic mean</b>. <b>Rendum</b> high-aa irundhaa mattum dhaan F1 high. Plain average yen vendaam? 50 unmaiyaana cancers-la <b>1</b> patient-a mattum (sariyaa) flag pannura sombeiri cancer model-a paarunga:</p>
    <table class="t"><tr><th></th><th>Precision</th><th>Recall</th><th>Plain average</th><th>F1</th></tr>
      <tr><td>50 cancers-la 1 flag (TP 1, FP 0, FN 49)</td><td>1/1 = 1.00</td><td>1/50 = 0.02</td><td>0.51 😮</td><td><b>0.039</b> ✅ unmai sollum</td></tr>
      <tr><td>12 patients (TP 4, FP 2, FN 1)</td><td>0.667</td><td>0.800</td><td>0.733</td><td><b>0.727</b></td></tr>
      <tr><td>Precision = recall = 0.5</td><td>0.5</td><td>0.5</td><td>0.5</td><td><b>0.5</b></td></tr></table>
    <div class="remember">Plain average-la oru periya number oru chinna number-a maraichidum; harmonic mean <b>chinna</b> number pakkam izhukkapadum. Rendum equal-na F1-um adhe. Gavaninga: F1-la TN illa, so niraiya easy negatives F1-a nalladhaa kaatta mudiyaadhu.</div>`,
    derive: { title: 'From the harmonic mean to the counting formula', steps: [
      ['The harmonic mean of two numbers is 2 divided by the sum of their reciprocals:', R`F_1 = \dfrac{2}{\frac{1}{P} + \frac{1}{R}}`],
      ['Add the two fractions in the bottom:', R`\frac{1}{P} + \frac{1}{R} = \frac{R + P}{PR}`],
      ['Dividing by a fraction means multiplying by its flip:', R`F_1 = 2 \cdot \frac{PR}{P + R} = \frac{2PR}{P + R}`],
      ['Put in P = TP / (TP + FP) and R = TP / (TP + FN), then cancel TP and the brackets:', R`F_1 = \frac{2\,TP}{2\,TP + FP + FN}`],
      ['Check on the 12 patients (TP 4, FP 2, FN 1):', R`\frac{2(4)}{2(4) + 2 + 1} = \frac{8}{11} = 0.727`]],
      tg: { title: 'Harmonic mean-la irundhu counting formula varaikkum', steps: [
        'Rendu numbers-oda harmonic mean = 2 ÷ (avanga reciprocals-oda sum):',
        'Keezha irukura rendu fractions-ayum add pannunga:',
        'Oru fraction-aal divide panna, adha thiruppi multiply pannanum:',
        'P = TP / (TP + FP), R = TP / (TP + FN) pottu, TP-yum brackets-um cancel pannunga:',
        '12 patients-la check (TP 4, FP 2, FN 1):'] } },
    help: { say: 'F1 combines precision and recall with the harmonic mean, which stays low if either one is low. The counting form 2TP / (2TP + FP + FN) is the fastest by hand.',
      formula: [[R`F_1 = \frac{2PR}{P + R} = \frac{2TP}{2TP + FP + FN}`, L2s('two forms of the same number', 'ore number-oda rendu forms')]],
      steps: [['Lazy cancer model: P = 1, R = 0.02.', R`F_1 = \tfrac{2(1)(0.02)}{1.02} = 0.0392`], ['Same from the counts TP 1, FP 0, FN 49.', R`\tfrac{2}{2 + 0 + 49} = \tfrac{2}{51} = 0.0392`], ['12 patients with the first form.', R`\tfrac{2(0.667)(0.8)}{1.467} = 0.727`], ['12 patients with the counting form.', R`\tfrac{8}{11} = 0.727`]],
      answer: 'F1 = 0.039 for the lazy cancer model (its plain average 0.51 would mislead) and 0.727 for the 12 patients.',
      tg: { say: 'F1 precision-ayum recall-ayum harmonic mean-aal serkkum; edhaavadhu onnu kammiyaa irundhaa F1-um kammi. Counting form 2TP / (2TP + FP + FN) kaila romba fast.',
        steps: ['Sombeiri cancer model: P = 1, R = 0.02.', 'Adhe counts TP 1, FP 0, FN 49-la irundhu.', '12 patients, first form.', '12 patients, counting form.'],
        answer: 'Sombeiri cancer model-ku F1 = 0.039 (adhoda plain average 0.51 ematthum), 12 patients-ku 0.727.' } },
    check: { q: 'Precision 0.5 and recall 0.5. What is F1?', opts: ['0.25', '0.5', '1.0'], ans: 1,
      why: '2(0.5)(0.5) / (0.5 + 0.5) = 0.5 / 1 = 0.5. When P = R, F1 equals them.', hint: 'Put the numbers into 2PR / (P + R).',
      tg: { q: 'Precision 0.5, recall 0.5. F1 enna?', why: '2(0.5)(0.5) / (0.5 + 0.5) = 0.5 / 1 = 0.5. P = R-na F1-um adhe.', hint: '2PR / (P + R)-la numbers podunga.' } } },

  { k: 'Warning', t: 'Accuracy can lie: imbalanced data, and which metric to trust', b: `
    <p class="big">1000 patients, <b>50 sick</b> (5%), 950 healthy. Two models:</p>
    <div class="pickrow" style="align-items:flex-start">
      <div><b>Lazy model: always "healthy"</b>${cmBox({ TP: 0, FP: 0, FN: 50, TN: 950 })}<p>accuracy <b>0.950</b> · recall <b>0</b> · precision 0/0 → 0 · F1 0</p></div>
      <div><b>Real model (recall 0.8, specificity 0.9)</b>${cmBox({ TP: 40, FP: 95, FN: 10, TN: 855 })}<p>accuracy <b>0.895</b> · recall <b>0.800</b> · precision 0.296 · F1 0.432</p></div></div>
    <p>By accuracy the lazy model "wins" (0.950 > 0.895), yet it sends all 50 sick people home. Recall shows the truth: 0 against 0.8. With a rare class, <b>accuracy mostly measures the big class</b>.</p>
    <table class="t"><tr><th>Problem</th><th>The costly mistake</th><th>Watch</th></tr>
      <tr><td>🩺 Disease screening (diabetes, dengue, cancer)</td><td>FN: a sick person sent home</td><td><b>recall</b> high (a second test removes false alarms)</td></tr>
      <tr><td>📧 Spam filter</td><td>FP: an offer letter lost in the spam folder</td><td><b>precision</b> high</td></tr>
      <tr><td>💳 Card fraud</td><td>FN: money lost; but too many FP block honest customers</td><td><b>recall</b>, with precision (or <b>F1</b>)</td></tr>
      <tr><td>🔢 Balanced classes, equal costs (digits, iris)</td><td>both alike</td><td><b>accuracy</b> is fine</td></tr></table>`,
    tb: `
    <p class="big">1000 patients, <b>50 sick</b> (5%), 950 healthy. Rendu models:</p>
    <div class="pickrow" style="align-items:flex-start">
      <div><b>Sombeiri model: eppovum "healthy"</b>${cmBox({ TP: 0, FP: 0, FN: 50, TN: 950 })}<p>accuracy <b>0.950</b> · recall <b>0</b> · precision 0/0 → 0 · F1 0</p></div>
      <div><b>Real model (recall 0.8, specificity 0.9)</b>${cmBox({ TP: 40, FP: 95, FN: 10, TN: 855 })}<p>accuracy <b>0.895</b> · recall <b>0.800</b> · precision 0.296 · F1 0.432</p></div></div>
    <p>Accuracy padi sombeiri model "jeyikkudhu" (0.950 > 0.895), aana 50 sick people-ayum veettukku anuppudhu. Recall unmaiya kaattum: 0 vs 0.8. Oru class rare-aa irundhaa, <b>accuracy perumbaalum periya class-a dhaan measure pannum</b>.</p>
    <table class="t"><tr><th>Problem</th><th>Vilai adhigamaana thappu</th><th>Edha paakkanum</th></tr>
      <tr><td>🩺 Disease screening (diabetes, dengue, cancer)</td><td>FN: sick person veettukku pogiraar</td><td><b>recall</b> high (second test poi alarms-a neekkum)</td></tr>
      <tr><td>📧 Spam filter</td><td>FP: offer letter spam folder-la tholanjudum</td><td><b>precision</b> high</td></tr>
      <tr><td>💳 Card fraud</td><td>FN: panam pogum; aana romba FP nermaiyaana customers-a block pannum</td><td><b>recall</b>, precision-oda (illa <b>F1</b>)</td></tr>
      <tr><td>🔢 Balanced classes, equal costs (digits, iris)</td><td>rendum ore maadhiri</td><td><b>accuracy</b> podhum</td></tr></table>`,
    help: { say: 'When one class is rare, a model that ignores it still gets a high accuracy. Recall, precision and F1 look at the rare class directly, so they expose the lazy model.',
      steps: [['Lazy model accuracy.', R`\tfrac{0 + 950}{1000} = 0.950`], ['Lazy model recall and precision.', R`R = \tfrac{0}{50} = 0,\quad P = \tfrac{0}{0} \to 0`], ['Real model counts: recall 0.8 of 50, specificity 0.9 of 950.', R`TP = 40,\ FN = 10,\ TN = 855,\ FP = 95`], ['Real model accuracy.', R`\tfrac{40 + 855}{1000} = 0.895`], ['Real model precision and F1.', R`P = \tfrac{40}{135} = 0.296,\quad F_1 = \tfrac{80}{80 + 95 + 10} = 0.432`]],
      answer: 'Accuracy prefers the lazy model (0.950 vs 0.895); recall (0 vs 0.8) and F1 (0 vs 0.432) prefer the real one. Choose the metric by the costly mistake.',
      tg: { say: 'Oru class rare-aa irundhaa, adha kandukkaadha model-um high accuracy vaangum. Recall, precision, F1 rare class-a nera paakkum, so sombeiri model-a kaatti kudukkum.',
        steps: ['Sombeiri model accuracy.', 'Sombeiri model recall, precision.', 'Real model counts: 50-la recall 0.8, 950-la specificity 0.9.', 'Real model accuracy.', 'Real model precision, F1.'],
        answer: 'Accuracy sombeiri model-a prefer pannum (0.950 vs 0.895); recall (0 vs 0.8), F1 (0 vs 0.432) real model-a prefer pannum. Vilai adhigamaana thappu-vai vechu metric choose pannunga.' } },
    check: { q: 'For a spam filter, which mistake hurts the user more?', opts: [['FP: an offer letter goes to the spam folder', 'FP: offer letter spam folder-ku pogudhu'], ['FN: one spam reaches the inbox', 'FN: oru spam inbox-ku varudhu'], ['Both hurt the same', 'Rendum ore alavu']], ans: 0,
      why: 'Deleting one spam by hand is easy; a lost offer letter is costly. So a spam filter must keep false positives low: high precision.', hint: 'Which one would you be angry about?',
      tg: { q: 'Spam filter-ku endha thappu user-a adhigam baadhikkum?', why: 'Oru spam-a kaila delete pannuradhu easy; tholanja offer letter periya nashtam. So spam filter FP-a kammiyaa vechukkanum: high precision.', hint: 'Edhukku neenga kovappaduveenga?' } } },

  { k: 'Worked example', t: 'Worked example: the 12 patients, every number by hand', b: `
    ${patTable(0.5, 12)}
    <table class="t" style="margin-top:10px"><tr><th>Step</th><th>Working</th><th>Result</th></tr>
      <tr><td>1 count the cells</td><td>TP: P1, P4, P7, P10 · FP: P3, P9 · FN: P6 · TN: P2, P5, P8, P11, P12</td><td>4, 2, 1, 5 (sum 12)</td></tr>
      <tr><td>2 accuracy</td><td>(4 + 5) / 12</td><td>0.750</td></tr>
      <tr><td>3 error rate</td><td>(2 + 1) / 12</td><td>0.250</td></tr>
      <tr><td>4 precision</td><td>4 / (4 + 2)</td><td>0.667</td></tr>
      <tr><td>5 recall</td><td>4 / (4 + 1)</td><td>0.800</td></tr>
      <tr><td>6 specificity</td><td>5 / (5 + 2)</td><td>0.714</td></tr>
      <tr><td>7 F1</td><td>2(4) / (2(4) + 2 + 1) = 8 / 11</td><td>0.727</td></tr>
      <tr><td>8 baseline</td><td>always "not diabetic": 7 / 12</td><td>0.583</td></tr></table>
    <div class="remember"><b>Verdict:</b> the model beats the baseline by 0.75 − 0.583 = 0.167 and catches 4 of the 5 diabetic patients. Its weak point is P6 (p = 0.38): a missed patient. scikit-learn agrees: <code>confusion_matrix</code> prints <code>[[5 2] [1 4]]</code>, <code>precision_score</code> 0.667, <code>recall_score</code> 0.8, <code>f1_score</code> 0.727.</div>`,
    tb: `
    ${patTable(0.5, 12)}
    <table class="t" style="margin-top:10px"><tr><th>Step</th><th>Working</th><th>Result</th></tr>
      <tr><td>1 cells count</td><td>TP: P1, P4, P7, P10 · FP: P3, P9 · FN: P6 · TN: P2, P5, P8, P11, P12</td><td>4, 2, 1, 5 (sum 12)</td></tr>
      <tr><td>2 accuracy</td><td>(4 + 5) / 12</td><td>0.750</td></tr>
      <tr><td>3 error rate</td><td>(2 + 1) / 12</td><td>0.250</td></tr>
      <tr><td>4 precision</td><td>4 / (4 + 2)</td><td>0.667</td></tr>
      <tr><td>5 recall</td><td>4 / (4 + 1)</td><td>0.800</td></tr>
      <tr><td>6 specificity</td><td>5 / (5 + 2)</td><td>0.714</td></tr>
      <tr><td>7 F1</td><td>2(4) / (2(4) + 2 + 1) = 8 / 11</td><td>0.727</td></tr>
      <tr><td>8 baseline</td><td>eppovum "diabetic illa": 7 / 12</td><td>0.583</td></tr></table>
    <div class="remember"><b>Mudivu:</b> model baseline-a 0.75 − 0.583 = 0.167 jeyikkudhu, 5 diabetic patients-la 4 per-a pidikkudhu. Adhoda weak point P6 (p = 0.38): miss aana patient. scikit-learn-um othukkum: <code>confusion_matrix</code> <code>[[5 2] [1 4]]</code>, <code>precision_score</code> 0.667, <code>recall_score</code> 0.8, <code>f1_score</code> 0.727.</div>`,
    help: { say: 'An exam question gives a table of actual and predicted labels. Mark each row TP, FP, FN or TN, count, then fill the formulas one by one. Always end with the baseline.',
      steps: [['Mark and count the rows.', R`TP = 4,\ FP = 2,\ FN = 1,\ TN = 5`], ['Accuracy and error rate.', R`\tfrac{9}{12} = 0.75,\quad \tfrac{3}{12} = 0.25`], ['Precision and recall.', R`\tfrac{4}{6} = 0.667,\quad \tfrac{4}{5} = 0.8`], ['Specificity.', R`\tfrac{5}{7} = 0.714`], ['F1.', R`\tfrac{8}{11} = 0.727`], ['Baseline: 7 of the 12 are not diabetic.', R`\tfrac{7}{12} = 0.583`]],
      answer: 'Accuracy 0.75, error 0.25, precision 0.667, recall 0.8, specificity 0.714, F1 0.727, baseline 0.583.',
      tg: { say: 'Exam question actual, predicted labels table kudukkum. Ovvoru row-ayum TP, FP, FN illa TN nu mark panni, count panni, formulas-a onnu onnaa fill pannunga. Kadaisiya eppovum baseline.',
        steps: ['Rows-a mark panni count pannunga.', 'Accuracy, error rate.', 'Precision, recall.', 'Specificity.', 'F1.', 'Baseline: 12-la 7 per diabetic illa.'],
        answer: 'Accuracy 0.75, error 0.25, precision 0.667, recall 0.8, specificity 0.714, F1 0.727, baseline 0.583.' } },
    check: { q: 'If the model had also caught P6 (the missed patient), the recall would be…', opts: ['4/5 = 0.8', '5/5 = 1.0', '5/6 = 0.833'], ans: 1,
      why: 'P6 moves from FN to TP: TP = 5, FN = 0, so recall = 5 / (5 + 0) = 1.0.', hint: 'Recall = TP / (TP + FN). Which two counts change?',
      tg: { q: 'Model P6-aiyum (miss aana patient) pidichirundhaa recall…', why: 'P6 FN-la irundhu TP-ku pogudhu: TP = 5, FN = 0, so recall = 5 / (5 + 0) = 1.0.', hint: 'Recall = TP / (TP + FN). Endha rendu counts maarum?' } } },

  { k: 'New word', t: 'When the answer is a number: MAE, MSE and RMSE', b: `
    <p class="big">For a number answer (rent, price, marks) "right or wrong" makes no sense: ₹17,000 against ₹18,000 is close, not wrong. We measure <b>how far</b> each prediction is. Five flats in Chennai (rent in ₹ thousand per month):</p>
    <table class="t"><tr><th>Flat</th><th>Actual y</th><th>Predicted ŷ</th><th>Error ŷ − y</th><th>|error|</th><th>error²</th></tr>
      <tr><td>A</td><td>12</td><td>14</td><td>2</td><td>2</td><td>4</td></tr><tr><td>B</td><td>15</td><td>15</td><td>0</td><td>0</td><td>0</td></tr>
      <tr><td>C</td><td>20</td><td>17</td><td>−3</td><td>3</td><td>9</td></tr><tr><td>D</td><td>25</td><td>30</td><td>5</td><td>5</td><td>25</td></tr>
      <tr><td>E</td><td>18</td><td>17</td><td>−1</td><td>1</td><td>1</td></tr><tr><td><b>sum</b></td><td></td><td></td><td></td><td><b>11</b></td><td><b>39</b></td></tr></table>
    <div class="fbox">${T(R`\text{MAE} = \tfrac{1}{n}\sum|\hat{y}_i - y_i| = \tfrac{11}{5} = 2.2,\quad \text{MSE} = \tfrac{1}{n}\sum(\hat{y}_i - y_i)^2 = \tfrac{39}{5} = 7.8,\quad \text{RMSE} = \sqrt{7.8} = 2.79`)}</div>
    <ul class="pts"><li><b>MAE</b>: on average the prediction is ₹2,200 off. Easy to explain.</li><li><b>MSE</b>: squares punish the big miss (flat D: 25 of the 39). Its unit is (₹ thousand)², hard to read, but it is smooth, so models are trained on it (Topic 10).</li><li><b>RMSE</b>: the square root brings the unit back to ₹ thousand: 2.79. RMSE ≥ MAE always; a big gap means a few large errors.</li></ul>
    <div class="remember">This is the short version. Topic 44 studies MSE, cross-entropy and the mean classification error in depth.</div>`,
    tb: `
    <p class="big">Number answer-ku (rent, price, marks) "sari / thappu" artham illa: ₹18,000-ku ₹17,000 pakkam, thappu illa. Ovvoru prediction-um <b>evlo thooram</b> nu measure pannrom. Chennai-la anju flats (rent ₹ thousand / maasam):</p>
    <table class="t"><tr><th>Flat</th><th>Actual y</th><th>Predicted ŷ</th><th>Error ŷ − y</th><th>|error|</th><th>error²</th></tr>
      <tr><td>A</td><td>12</td><td>14</td><td>2</td><td>2</td><td>4</td></tr><tr><td>B</td><td>15</td><td>15</td><td>0</td><td>0</td><td>0</td></tr>
      <tr><td>C</td><td>20</td><td>17</td><td>−3</td><td>3</td><td>9</td></tr><tr><td>D</td><td>25</td><td>30</td><td>5</td><td>5</td><td>25</td></tr>
      <tr><td>E</td><td>18</td><td>17</td><td>−1</td><td>1</td><td>1</td></tr><tr><td><b>sum</b></td><td></td><td></td><td></td><td><b>11</b></td><td><b>39</b></td></tr></table>
    <div class="fbox">${T(R`\text{MAE} = \tfrac{1}{n}\sum|\hat{y}_i - y_i| = \tfrac{11}{5} = 2.2,\quad \text{MSE} = \tfrac{1}{n}\sum(\hat{y}_i - y_i)^2 = \tfrac{39}{5} = 7.8,\quad \text{RMSE} = \sqrt{7.8} = 2.79`)}</div>
    <ul class="pts"><li><b>MAE</b>: sarasari-yaa prediction ₹2,200 thappu. Explain panna easy.</li><li><b>MSE</b>: squares periya miss-a adhigamaa thandikkum (flat D: 39-la 25). Adhoda unit (₹ thousand)², padikka kashtam, aana smooth, so models idha vechu train aagum (Topic 10).</li><li><b>RMSE</b>: square root unit-a ₹ thousand-ku thirumba kondu varum: 2.79. RMSE ≥ MAE eppovum; periya gap = sila periya errors.</li></ul>
    <div class="remember">Idhu short version. Topic 44 MSE, cross-entropy, mean classification error-a aazhamaa padikkum.</div>`,
    help: { say: 'For regression, take the error of each row, then average its size: absolute values give MAE, squares give MSE, and the square root of MSE gives RMSE in the original unit.',
      formula: [[R`\text{MAE} = \frac{1}{n}\sum|e_i|,\quad \text{MSE} = \frac{1}{n}\sum e_i^2,\quad \text{RMSE} = \sqrt{\text{MSE}}`, L2s('e = ŷ − y, the error of each row', 'e = ŷ − y, ovvoru row error')]],
      symbols: [[T(R`e_i`), L2s('error of row i: predicted minus actual', 'row i error: predicted − actual'), '2, 0, −3, 5, −1'], [T('n'), L2s('number of rows', 'rows ennikkai'), '5']],
      steps: [['Errors.', R`2,\ 0,\ -3,\ 5,\ -1`], ['MAE.', R`\tfrac{2 + 0 + 3 + 5 + 1}{5} = \tfrac{11}{5} = 2.2`], ['MSE.', R`\tfrac{4 + 0 + 9 + 25 + 1}{5} = \tfrac{39}{5} = 7.8`], ['RMSE.', R`\sqrt{7.8} = 2.793`]],
      answer: 'MAE 2.2, MSE 7.8, RMSE 2.79 (₹ thousand).',
      tg: { say: 'Regression-ku ovvoru row error edutthu adhoda size-a average pannunga: absolute values → MAE, squares → MSE, MSE-oda square root → original unit-la RMSE.',
        steps: ['Errors.', 'MAE.', 'MSE.', 'RMSE.'],
        answer: 'MAE 2.2, MSE 7.8, RMSE 2.79 (₹ thousand).' } },
    check: { q: 'Errors 1, 1, 1 and 9. Which is bigger?', opts: ['MAE', 'RMSE', ['They are equal', 'Rendum equal']], ans: 1,
      why: 'MAE = 12/4 = 3. MSE = (1 + 1 + 1 + 81)/4 = 21, RMSE = √21 = 4.58. Squaring makes the one big error count much more.', hint: 'Square the 9 first.',
      tg: { q: 'Errors 1, 1, 1, 9. Edhu periyadhu?', why: 'MAE = 12/4 = 3. MSE = (1 + 1 + 1 + 81)/4 = 21, RMSE = √21 = 4.58. Square pannuradhaala andha oru periya error romba count aagum.', hint: 'Modhalla 9-a square pannunga.' } } },

  { k: 'Preview', t: 'Overfitting and underfitting in one picture: training score vs test score', b: `
    <p class="big">kNN (Topic 8) on 400 noisy points of two classes ("two moons"), 280 for training and 120 for testing. Small k = a complex model that follows every point; large k = a simple model that averages almost everything.</p>
    <table class="t"><tr><th>k</th><th>Training accuracy</th><th>Test accuracy</th><th>Gap</th><th>Diagnosis</th></tr>
      <tr><td>1</td><td>${barCell(1.0)}</td><td>${barCell(0.842)}</td><td>0.158</td><td>❌ <b>overfitting</b>: memorised the training rows</td></tr>
      <tr><td>15</td><td>${barCell(0.896)}</td><td>${barCell(0.883)}</td><td>0.013</td><td>✅ <b>good fit</b>: both high and close</td></tr>
      <tr><td>251</td><td>${barCell(0.736)}</td><td>${barCell(0.733)}</td><td>0.003</td><td>❌ <b>underfitting</b>: too simple, both low</td></tr></table>
    <div class="remember"><b>Read the two scores together.</b> Training ≫ test → overfitting (Ravi's paper). Both low → underfitting. Both high and close → good. The training score alone can never tell you which. Topic 15 shows overfitting in decision trees and how pruning cures it; Topic 48 adds bias–variance and more cures.</div>`,
    tb: `
    <p class="big">Rendu classes-oda 400 noisy points ("two moons") mela kNN (Topic 8), 280 training-ku, 120 testing-ku. Chinna k = ovvoru point-ayum follow pannura complex model; periya k = kittatthatta ellathaiyum average pannura simple model.</p>
    <table class="t"><tr><th>k</th><th>Training accuracy</th><th>Test accuracy</th><th>Gap</th><th>Diagnosis</th></tr>
      <tr><td>1</td><td>${barCell(1.0)}</td><td>${barCell(0.842)}</td><td>0.158</td><td>❌ <b>overfitting</b>: training rows-a mugappaadam</td></tr>
      <tr><td>15</td><td>${barCell(0.896)}</td><td>${barCell(0.883)}</td><td>0.013</td><td>✅ <b>good fit</b>: rendum high, pakkam pakkam</td></tr>
      <tr><td>251</td><td>${barCell(0.736)}</td><td>${barCell(0.733)}</td><td>0.003</td><td>❌ <b>underfitting</b>: romba simple, rendum low</td></tr></table>
    <div class="remember"><b>Rendu scores-ayum serthu padinga.</b> Training ≫ test → overfitting (Ravi paper). Rendum low → underfitting. Rendum high, pakkam pakkam → nalladhu. Training score mattum vechu edhu nu solla mudiyaadhu. Topic 15 decision trees-la overfitting-um pruning-aal adha epdi sari pannuradhu nu kaattum; Topic 48 bias–variance-um innum cures-um serkkum.</div>`,
    help: { say: 'Compare the training score with the test score. A big gap means the model memorised; two low scores mean the model is too simple; two high, close scores mean it generalises.',
      formula: [[R`\text{gap} = \text{acc}_{train} - \text{acc}_{test}`, L2s('the overfitting signal', 'overfitting signal')]],
      steps: [['k = 1: every training point is its own neighbour.', R`\text{acc}_{train} = 1.000,\ \text{acc}_{test} = 0.842,\ \text{gap} = 0.158`], ['k = 15: the best test score in our list.', R`0.896 \text{ vs } 0.883,\ \text{gap} = 0.013`], ['k = 251: almost the whole training set votes.', R`0.736 \text{ vs } 0.733`], ['Rule.', R`\text{big gap} \Rightarrow \text{overfit},\quad \text{both low} \Rightarrow \text{underfit}`]],
      answer: 'k = 1 overfits (gap 0.158), k = 251 underfits (both about 0.73), k = 15 fits well (0.896 / 0.883).',
      tg: { say: 'Training score-a test score-oda compare pannunga. Periya gap = model mugappaadam pannudhu; rendum low = romba simple; rendum high, pakkam pakkam = generalise pannudhu.',
        steps: ['k = 1: ovvoru training point-um adhukku adhe neighbour.', 'k = 15: namma list-la best test score.', 'k = 251: kittatthatta mottha training set-um vote pannudhu.', 'Rule.'],
        answer: 'k = 1 overfit (gap 0.158), k = 251 underfit (rendum ~0.73), k = 15 nalla fit (0.896 / 0.883).' } },
    check: { q: 'Training accuracy 0.99, test accuracy 0.70. What is happening?', opts: ['Underfitting', 'Overfitting', ['A perfect model', 'Perfect model']], ans: 1,
      why: 'A big gap between training and test means the model learnt the training rows by heart, noise included.', hint: 'Which score is much higher?',
      tg: { q: 'Training accuracy 0.99, test accuracy 0.70. Enna nadakkudhu?', why: 'Training, test naduvula periya gap = model training rows-a noise-oda serthu mugappaadam pannirukku.', hint: 'Endha score romba adhigam?' } } },

  { k: 'Preview', t: 'k-fold cross-validation: every row gets tested once', b: `
    <p>${L2s('One split gives one score, and a different seed gives a different score. <b>k-fold cross-validation</b> cuts the rows into k equal <b>folds</b>. In round j, fold j is the test set and the other k − 1 folds are the training set. After k rounds every row has been tested exactly once; we report the <b>average</b> of the k scores (and how much they spread).', 'Oru split oru score kudukkum, vera seed vera score. <b>k-fold cross-validation</b> rows-a k equal <b>folds</b>-aa cut pannum. Round j-la fold j test set, matha k − 1 folds training set. k rounds-ku appuram ovvoru row-um sariyaa oru thadava test aagirukkum; k scores-oda <b>average</b>-a (evlo parandhirukku nu-um) solluvom.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('The breast-cancer data (569 rows), kNN with k = 5, <code>KFold(n_splits=5)</code>: watch the test fold move.', 'Breast-cancer data (569 rows), kNN k = 5, <code>KFold(n_splits=5)</code>: test fold nagaradha paarunga.')}</p>
    <div class="anim" data-anim="kfold"></div>
    <p>${L2s('<b>By hand, the tiny case:</b> n = 10 rows, k = 5 → folds {0, 1}, {2, 3}, {4, 5}, {6, 7}, {8, 9}. n = 10, k = 3 → sizes 4, 3, 3: the first n mod k = 1 fold gets one extra row → {0, 1, 2, 3}, {4, 5, 6}, {7, 8, 9}. Topic 48 uses k-fold to choose settings fairly.', '<b>Kaila, chinna case:</b> n = 10 rows, k = 5 → folds {0, 1}, {2, 3}, {4, 5}, {6, 7}, {8, 9}. n = 10, k = 3 → sizes 4, 3, 3: modhal n mod k = 1 fold-ku oru row extra → {0, 1, 2, 3}, {4, 5, 6}, {7, 8, 9}. Topic 48 settings-a nyaayamaa choose panna k-fold use pannum.')}</p>`,
    help: { say: 'k-fold trains k models, each on all folds but one, and tests each on the fold it did not see. The average of the k scores is a steadier estimate than one split.',
      formula: [[R`\text{fold size} = \lfloor n/k \rfloor \text{ or } \lfloor n/k \rfloor + 1,\qquad \text{CV} = \frac{1}{k}\sum_{j=1}^{k}\text{score}_j`, L2s('fold sizes (the first n mod k folds get one more) and the CV score', 'fold sizes (modhal n mod k folds-ku onnu adhigam), CV score')]],
      steps: [['569 rows, 5 folds: 569 = 5 × 113 + 4.', R`114,\ 114,\ 114,\ 114,\ 113`], ['Each round trains on the rest.', R`569 - 114 = 455 \text{ (or } 456)`], ['The five test scores.', R`0.860,\ 0.921,\ 0.965,\ 0.947,\ 0.938`], ['Average.', R`\tfrac{4.631}{5} = 0.926`], ['Tiny case n = 10, k = 3.', R`10 = 3 \times 3 + 1 \Rightarrow 4, 3, 3`]],
      answer: 'Folds of 114, 114, 114, 114, 113 rows; scores 0.860 … 0.965; cross-validated accuracy 0.926.',
      tg: { say: 'k-fold k models train pannum, ovvonnum oru fold thavira ellathulayum, appuram adhu paakkaadha fold-la test. k scores-oda average oru split-a vida nilaiyaana estimate.',
        steps: ['569 rows, 5 folds: 569 = 5 × 113 + 4.', 'Ovvoru round-um meedhi rows-la train.', 'Anju test scores.', 'Average.', 'Chinna case n = 10, k = 3.'],
        answer: '114, 114, 114, 114, 113 rows folds; scores 0.860 … 0.965; cross-validated accuracy 0.926.' } },
    check: { q: 'With 5-fold cross-validation, how many times is each row used for <b>testing</b>?', opts: [['Once', 'Oru thadava'], ['4 times', '4 thadava'], ['5 times', '5 thadava']], ans: 0,
      why: 'Each row sits in exactly one fold, and each fold is the test set in exactly one round. (It is used for training in the other 4 rounds.)', hint: 'How many folds does one row belong to?',
      tg: { q: '5-fold cross-validation-la ovvoru row-um evlo thadava <b>testing</b>-ku use aagum?', why: 'Ovvoru row-um sariyaa oru fold-la irukkum, ovvoru fold-um sariyaa oru round-la test set. (Matha 4 rounds-la training-ku use aagum.)', hint: 'Oru row evlo folds-la irukkum?' } } },

  { k: 'In Python', t: 'The scikit-learn pattern every later topic uses', b: `
    <pre class="cb">from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = KNeighborsClassifier(n_neighbors=5)
model.fit(X_train, y_train)
y_pred = model.predict(X_test)
print(model.score(X_test, y_test))
print(accuracy_score(y_test, y_pred))
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))</pre>
    <table class="t"><tr><th>Line</th><th>What it does</th><th>Breast cancer (1 = malignant)</th></tr>
      <tr><td><code>train_test_split(...)</code></td><td>shuffle with the seed, keep the class shares, cut 75 / 25</td><td>426 train, 143 test (53 malignant)</td></tr>
      <tr><td><code>KNeighborsClassifier(n_neighbors=5)</code></td><td>an empty model with its setting</td><td>kNN, k = 5</td></tr>
      <tr><td><code>model.fit(X_train, y_train)</code></td><td>learn from the <b>training rows only</b></td><td>stores the 426 rows</td></tr>
      <tr><td><code>model.predict(X_test)</code></td><td>answers for the hidden rows</td><td>143 labels</td></tr>
      <tr><td><code>model.score(X_test, y_test)</code></td><td>accuracy in one call (= accuracy_score)</td><td>0.923</td></tr>
      <tr><td><code>confusion_matrix(y_test, y_pred)</code></td><td>[[TN, FP], [FN, TP]] (labels sorted 0, 1)</td><td>[[89 1] [10 43]]</td></tr>
      <tr><td><code>classification_report(...)</code></td><td>precision, recall, F1 for every class</td><td>malignant: P 0.977, R 0.811, F1 0.887</td></tr></table>
    <div class="remember"><b>Read the report, not only the accuracy:</b> 92.3% sounds fine, but the recall for malignant is 0.811: <b>10 of 53 cancers were missed</b>. The baseline (always benign) gets 0.629.</div>`,
    tb: `
    <pre class="cb">from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
model = KNeighborsClassifier(n_neighbors=5)
model.fit(X_train, y_train)
y_pred = model.predict(X_test)
print(model.score(X_test, y_test))
print(accuracy_score(y_test, y_pred))
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))</pre>
    <table class="t"><tr><th>Line</th><th>Enna pannudhu</th><th>Breast cancer (1 = malignant)</th></tr>
      <tr><td><code>train_test_split(...)</code></td><td>seed-oda shuffle, class shares kaappaathi, 75 / 25 cut</td><td>426 train, 143 test (53 malignant)</td></tr>
      <tr><td><code>KNeighborsClassifier(n_neighbors=5)</code></td><td>setting-oda oru kaali model</td><td>kNN, k = 5</td></tr>
      <tr><td><code>model.fit(X_train, y_train)</code></td><td><b>training rows-la mattum</b> kathukkum</td><td>426 rows-a store pannum</td></tr>
      <tr><td><code>model.predict(X_test)</code></td><td>oliththu vecha rows-ku answers</td><td>143 labels</td></tr>
      <tr><td><code>model.score(X_test, y_test)</code></td><td>oru call-la accuracy (= accuracy_score)</td><td>0.923</td></tr>
      <tr><td><code>confusion_matrix(y_test, y_pred)</code></td><td>[[TN, FP], [FN, TP]] (labels sort 0, 1)</td><td>[[89 1] [10 43]]</td></tr>
      <tr><td><code>classification_report(...)</code></td><td>ovvoru class-kkum precision, recall, F1</td><td>malignant: P 0.977, R 0.811, F1 0.887</td></tr></table>
    <div class="remember"><b>Accuracy mattum illa, report-a padinga:</b> 92.3% nalladhaa theriyum, aana malignant recall 0.811: <b>53 cancers-la 10 miss aachu</b>. Baseline (eppovum benign) 0.629.</div>`,
    help: { say: 'The pattern is always the same: split, create the model, fit on the training part, predict the test part, then score with accuracy, the confusion matrix and the report.',
      steps: [['Split: 25% of 569, rounded up.', R`n_{test} = 143,\ n_{train} = 426`], ['Confusion matrix from scikit-learn.', R`TN = 89,\ FP = 1,\ FN = 10,\ TP = 43`], ['Accuracy.', R`\tfrac{89 + 43}{143} = \tfrac{132}{143} = 0.923`], ['Precision and recall for malignant.', R`\tfrac{43}{44} = 0.977,\quad \tfrac{43}{53} = 0.811`], ['F1 for malignant.', R`\tfrac{86}{86 + 1 + 10} = 0.887`], ['Baseline: always benign.', R`\tfrac{90}{143} = 0.629`]],
      answer: 'Test accuracy 0.923 against a baseline of 0.629; malignant precision 0.977, recall 0.811 (10 cancers missed), F1 0.887.',
      tg: { say: 'Pattern eppovum ore maadhiri: split, model create, training part-la fit, test part-a predict, appuram accuracy, confusion matrix, report-aal score.',
        steps: ['Split: 569-la 25%, mela round.', 'scikit-learn confusion matrix.', 'Accuracy.', 'Malignant-ku precision, recall.', 'Malignant-ku F1.', 'Baseline: eppovum benign.'],
        answer: 'Test accuracy 0.923, baseline 0.629; malignant precision 0.977, recall 0.811 (10 cancers miss), F1 0.887.' } },
    check: { q: 'Which call must <b>never</b> see <code>X_test</code>?', opts: ['<code>model.fit(...)</code>', '<code>model.predict(...)</code>', '<code>accuracy_score(...)</code>'], ans: 0,
      why: 'fit is the learning step. If it sees the test rows, the test is no longer new data: that is leakage.', hint: 'Which line is the "studying"?',
      tg: { q: 'Endha call <b>eppovum</b> <code>X_test</code>-a paakka koodaadhu?', why: 'fit = kathukkura step. Adhu test rows-a paathaa test pudhu data illa: adhu leakage.', hint: 'Endha line "padikkuradhu"?' } } },

  { k: 'Common mistakes', t: 'Eight mistakes everyone makes once', b: `
    <table class="t"><tr><th>Wrong</th><th>What happens</th><th>Right</th></tr>
      <tr><td><code>model.score(X_train, y_train)</code> reported as "the accuracy"</td><td>memory, not learning (1-NN: 100%)</td><td>score on <code>X_test</code></td></tr>
      <tr><td>no <code>random_state</code></td><td>a new split and a new score every run</td><td><code>random_state=42</code></td></tr>
      <tr><td>no baseline</td><td>"95%" may be what "always healthy" gets</td><td>print the majority-class accuracy too</td></tr>
      <tr><td>FP and FN swapped</td><td>precision and recall swap</td><td>second word = what the model said</td></tr>
      <tr><td>reading <code>confusion_matrix</code> as [[TP, FN], [FP, TN]]</td><td>TP read from the wrong corner</td><td>scikit-learn: [[TN, FP], [FN, TP]]</td></tr>
      <tr><td><code>tp / (tp + fp)</code> with no guard</td><td>ZeroDivisionError when nothing is called Yes</td><td><code>... if tp + fp else 0.0</code></td></tr>
      <tr><td>F1 = (P + R) / 2</td><td>a tiny recall is hidden</td><td>2PR / (P + R)</td></tr>
      <tr><td>RMSE without the square root</td><td>you report MSE in squared units</td><td><code>np.sqrt(mse)</code></td></tr></table>
    <div class="remember"><b>Also:</b> stratify when a class is rare, never tune on the test set, and in a classification problem with 1 = the class you care about (sick, spam, fraud), check that "1" really means that class (in <code>load_breast_cancer</code>, 1 means benign!).</div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Sari</th></tr>
      <tr><td><code>model.score(X_train, y_train)</code>-a "accuracy" nu solradhu</td><td>nyaabagam, kathukkala (1-NN: 100%)</td><td><code>X_test</code>-la score</td></tr>
      <tr><td><code>random_state</code> illa</td><td>ovvoru run-um pudhu split, pudhu score</td><td><code>random_state=42</code></td></tr>
      <tr><td>baseline illa</td><td>"95%" = "eppovum healthy" vaangura score-aa irukkalaam</td><td>majority-class accuracy-um print</td></tr>
      <tr><td>FP, FN maathi</td><td>precision, recall maarum</td><td>rendaavadhu word = model sonnadhu</td></tr>
      <tr><td><code>confusion_matrix</code>-a [[TP, FN], [FP, TN]] nu padikkuradhu</td><td>thappu corner-la TP</td><td>scikit-learn: [[TN, FP], [FN, TP]]</td></tr>
      <tr><td>guard illaadha <code>tp / (tp + fp)</code></td><td>Yes-e sollalainaa ZeroDivisionError</td><td><code>... if tp + fp else 0.0</code></td></tr>
      <tr><td>F1 = (P + R) / 2</td><td>chinna recall maraiyum</td><td>2PR / (P + R)</td></tr>
      <tr><td>square root illaadha RMSE</td><td>squared units-la MSE-a solreenga</td><td><code>np.sqrt(mse)</code></td></tr></table>
    <div class="remember"><b>Innum:</b> class rare-na stratify, test set-la tune pannave koodaadhu, 1 = neenga care pannura class (sick, spam, fraud)-aa nu check pannunga (<code>load_breast_cancer</code>-la 1 = benign!).</div>`,
    help: { say: 'Most evaluation bugs come from scoring the wrong rows, forgetting the baseline, mixing up the cells of the matrix, missing a zero guard, or using the wrong average.',
      steps: [['Training score of 1-NN vs its test score (Ravi\'s class).', R`1.00 \text{ vs } 0.60`], ['scikit-learn order for the 12 patients.', R`[[TN, FP], [FN, TP]] = [[5, 2], [1, 4]]`], ['Swapping FP and FN turns precision into recall.', R`\tfrac{4}{4 + 1} = 0.8 \text{ instead of } \tfrac{4}{4 + 2} = 0.667`], ['Plain average vs F1 for P = 1, R = 0.02.', R`0.51 \text{ vs } 0.039`], ['MSE vs RMSE for the flats.', R`7.8 \text{ vs } 2.79`]],
      answer: 'Score on test rows, print the baseline, read the matrix the scikit-learn way, guard every division, use the harmonic mean and take the square root.',
      tg: { say: 'Perumbaalaana evaluation bugs thappu rows-la score, baseline marandhadhu, matrix cells kuzhappam, zero guard illaadhadhu, thappaana average — idhula irundhu varum.',
        steps: ['1-NN training score vs test score (Ravi class).', '12 patients-ku scikit-learn order.', 'FP, FN maathina precision recall aagidum.', 'P = 1, R = 0.02-ku plain average vs F1.', 'Flats-ku MSE vs RMSE.'],
        answer: 'Test rows-la score, baseline print, matrix-a scikit-learn maadhiri padinga, ovvoru division-ukkum guard, harmonic mean, square root.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace the evaluate function line by line', b: `
    <p>${L2s('One loop counts the four cells, then two guarded divisions give precision and recall. Six predictions, each one lands in one cell; the values on the right show how every number was obtained.', 'Oru loop naalu cells-a count pannum, appuram guard-oda rendu divisions precision, recall kudukkum. Aaru predictions, ovvonnum oru cell-la vizhum; right-la ovvoru number-um epdi vandhuchu nu theriyum.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>Output:</b> <code>(2, 2, 1, 1, 0.5, 0.6666666666666666)</code>. By hand: pairs (1,1) TP, (0,1) FP, (1,0) FN, (1,1) TP, (0,1) FP, (0,0) TN → TP 2, FP 2, FN 1, TN 1; precision 2/4 = 0.5; recall 2/3 = 0.667.', '<b>Output:</b> <code>(2, 2, 1, 1, 0.5, 0.6666666666666666)</code>. Kaila: jodigal (1,1) TP, (0,1) FP, (1,0) FN, (1,1) TP, (0,1) FP, (0,0) TN → TP 2, FP 2, FN 1, TN 1; precision 2/4 = 0.5; recall 2/3 = 0.667.')}</div>`,
    help: { say: 'zip pairs each true label with its prediction. The if / elif chain sends each pair to exactly one counter. After the loop, the two formulas use the counters, each protected against a zero bottom.',
      steps: [['Pairs (true, predicted).', R`(1,1),(0,1),(1,0),(1,1),(0,1),(0,0)`], ['Counters after the loop.', R`TP = 2,\ FP = 2,\ FN = 1,\ TN = 1`], ['Precision.', R`\tfrac{2}{2 + 2} = 0.5`], ['Recall.', R`\tfrac{2}{2 + 1} = 0.667`]],
      answer: 'evaluate returns (2, 2, 1, 1, 0.5, 0.667): the same as the hand working.',
      tg: { say: 'zip ovvoru true label-ayum adhoda prediction-oda jodi serkkum. if / elif chain ovvoru jodi-yaiyum sariyaa oru counter-ku anuppum. Loop-ku appuram rendu formulas counters-a use pannum, keezha zero-ku guard-oda.',
        steps: ['Jodigal (true, predicted).', 'Loop-ku appuram counters.', 'Precision.', 'Recall.'],
        answer: 'evaluate (2, 2, 1, 1, 0.5, 0.667) return pannum: kai working-oda same.' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZCOL = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
/* turn a zone function over [a, b] into coloured bands for MK.plot */
const bandsOf = (zoneAt, a, b, step) => { const out = []; let cur = null; for (let x = a; x <= b + 1e-9; x += step){ const z = zoneAt(x); if (!cur || cur.z !== z){ if (cur) cur.x2 = x; cur = { z, x1: x }; out.push(cur); } } cur.x2 = b; return out.map(q => ({ x1: q.x1, x2: q.x2, color: ZCOL[q.z], label: ZI[q.z] })); };
const MATHLAB = [
  { t: 'Threshold slider: rebuild the confusion matrix', tag: 'Precision vs recall',
    intro: { word: 'Decision threshold', plain: 'Most models give a probability p (0 to 1) that a patient is diabetic. We turn it into Yes / No with a threshold t: say Yes when p ≥ t. A low t catches more sick people (recall goes up) but raises more false alarms (precision goes down). A high t does the opposite.',
      maths: `${T(R`\hat{y} = 1 \iff p \ge t`)}. As ${T('t')} rises, TP and FP can only fall, so ${T(R`R(t) = \frac{TP}{TP + FN}`)} can only fall, while ${T(R`P(t) = \frac{TP}{TP + FP}`)} usually rises.`,
      ml: 'model.predict_proba(X_test)[:, 1] gives p. A screening test chooses a low t (do not miss the sick); a spam filter chooses a high t (do not lose real mail).',
      eg: 't = 0.5: TP 4, FP 2, FN 1, TN 5 → precision 0.667, recall 0.8. t = 0.35: TP 5, FP 3 → precision 0.625, recall 1.0.',
      tg: { plain: 'Perumbaalaana models oru patient diabetic-aa irukka probability p (0 to 1) kudukkum. Adha threshold t vechu Yes / No-aa maathrom: p ≥ t-na Yes. Chinna t niraiya sick people-a pidikkum (recall yerum) aana poi alarms adhigam (precision irangum). Periya t adhukku edhir.',
        maths: `${T(R`\hat{y} = 1 \iff p \ge t`)}. ${T('t')} yera yera TP, FP kammi mattum dhaan aagum, so recall kammi mattum aagum, precision perumbaalum yerum.`,
        ml: 'model.predict_proba(X_test)[:, 1] p kudukkum. Screening test chinna t choose pannum (sick-a miss panna koodaadhu); spam filter periya t (nalla mail tholaiya koodaadhu).',
        eg: 't = 0.5: TP 4, FP 2, FN 1, TN 5 → precision 0.667, recall 0.8. t = 0.35: TP 5, FP 3 → precision 0.625, recall 1.0.' } },
    say: 'Move the threshold <b>t</b>. The 12 patients are re-labelled, the confusion matrix is rebuilt, and the graph shows precision, recall and F1 for every t. The zones are for a <b>screening</b> test: catch at least 4 of 5 diabetic patients with precision of 0.6 or more.',
    say_tg: 'Threshold <b>t</b>-a nagatthunga. 12 patients thirumba label aagum, confusion matrix thirumba kattapadum, graph ovvoru t-kkum precision, recall, F1 kaattum. Zones <b>screening</b> test-ku: 5 diabetic patients-la kammiyaa 4 per-a pidikkanum, precision 0.6 illa adhukku mela.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('recall ≥ 0.8 and precision ≥ 0.6: good for screening', 'recall ≥ 0.8, precision ≥ 0.6: screening-ku nalladhu')}</span><span class="z-mid">⚠ ${L2('recall ≥ 0.6 but too many false alarms or one more miss', 'recall ≥ 0.6, aana romba poi alarms illa innoru miss')}</span><span class="z-bad">❌ ${L2('recall < 0.6: misses too many sick people', 'recall < 0.6: romba sick people-a miss pannudhu')}</span></div></div><div><div class="sl"></div><div class="cmhost"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="pbox" style="overflow-x:auto"></div><div class="outlab">${L2('What happens when t changes (impact table)', 't maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const M = x => { const c = cmAt(x); return Object.assign(metrics(c.TP, c.FP, c.FN, c.TN), c); };
      const zone = x => { const m = M(x); return m.rec >= 0.8 - 1e-9 && m.prec >= 0.6 - 1e-9 ? 'ok' : m.rec >= 0.6 - 1e-9 ? 'mid' : 'bad'; };
      const bands = bandsOf(zone, 0, 1, 0.005);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 1.05], xlabel: 'threshold t (say "diabetic" when p ≥ t)', ylabel: 'score', bands });
      let t = 0.5;
      const go = () => {
        const m = M(t), z = zone(t);
        pl.draw({ bands, fns: [{ f: x => M(x).prec, color: '#d97706', label: 'precision' }, { f: x => M(x).rec, color: '#c9403a', label: 'recall' }, { f: x => M(x).f1, color: '#0f766e', label: 'F1', dash: true }], vlines: [{ x: t, color: '#344054', label: `t = ${t.toFixed(2)}` }], points: [{ x: t, y: m.prec, color: '#d97706' }, { x: t, y: m.rec, color: '#c9403a' }] });
        el.querySelector('.cmhost').innerHTML = cmBox(m, { words: WORDS4 });
        el.querySelector('.pbox').innerHTML = patTable(t, 12);
        el.querySelector('.mlwork').innerHTML = `${tex(`\\text{Acc} = \\tfrac{${m.TP} + ${m.TN}}{12} = ${f3(m.acc)}`)}${tex(`P = \\tfrac{${m.TP}}{${m.TP} + ${m.FP}} = ${f3(m.prec)}`)}${tex(`R = \\tfrac{${m.TP}}{${m.TP} + ${m.FN}} = ${f3(m.rec)}`)}${tex(`F_1 = \\tfrac{2(${m.TP})}{2(${m.TP}) + ${m.FP} + ${m.FN}} = ${f3(m.f1)}`)}${m.TP + m.FP === 0 ? `<p class="stepinfo">${L2('Nobody is called diabetic: TP + FP = 0, so precision is 0 ÷ 0; we report 0.', 'Yaaraiyum diabetic nu sollala: TP + FP = 0, so precision 0 ÷ 0; 0 nu solrom.')}</p>` : ''}`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ t = ${t.toFixed(2)}: catches ${m.TP} of 5 diabetic patients with ${m.FP} false alarm${m.FP === 1 ? '' : 's'}.`, `✅ t = ${t.toFixed(2)}: 5 diabetic patients-la ${m.TP} per-a pidikkudhu, ${m.FP} poi alarm.`) : z === 'mid' ? (m.rec >= 0.8 - 1e-9 ? L2(`⚠ t = ${t.toFixed(2)}: catches ${m.TP} of 5, but ${m.FP} of the ${m.TP + m.FP} people called diabetic are healthy (precision ${f3(m.prec)}).`, `⚠ t = ${t.toFixed(2)}: 5-la ${m.TP} pidikkudhu, aana diabetic nu sonna ${m.TP + m.FP} per-la ${m.FP} per healthy (precision ${f3(m.prec)}).`) : L2(`⚠ t = ${t.toFixed(2)}: ${m.FN} diabetic patients are missed (recall ${f3(m.rec)}).`, `⚠ t = ${t.toFixed(2)}: ${m.FN} diabetic patients miss aaguraanga (recall ${f3(m.rec)}).`)) : L2(`❌ t = ${t.toFixed(2)}: misses ${m.FN} of 5 diabetic patients. Accuracy is still ${f3(m.acc)}, which hides the danger.`, `❌ t = ${t.toFixed(2)}: 5 diabetic patients-la ${m.FN} per miss. Accuracy innum ${f3(m.acc)}, adhu aabathai maraikkudhu.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>TP</th><th>FP</th><th>FN</th><th>TN</th><th>accuracy</th><th>precision</th><th>recall</th><th>F1</th><th>zone</th></tr>${[0.1, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.9].map(tt => { const q = M(tt); return `<tr class="${Math.abs(tt - t) < 0.005 ? 'cur' : ''}"><td>${tt}</td><td>${q.TP}</td><td>${q.FP}</td><td>${q.FN}</td><td>${q.TN}</td><td>${f3(q.acc)}</td><td>${f3(q.prec)}</td><td>${f3(q.rec)}</td><td>${f3(q.f1)}</td><td>${ZI[zone(tt)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'threshold t', min: 0.05, max: 0.95, step: 0.01, value: t, fmt: v => v.toFixed(2), onInput: v => { t = v; go(); } });
      go();
    } },

  { t: 'Imbalance: why accuracy can pick the lazy model', tag: 'Baseline',
    intro: { word: 'Imbalanced data and the majority baseline', plain: 'When one class is rare (5 sick in 100), the lazy model "always healthy" gets a high accuracy without catching anyone: its recall is 0. A real model that catches most sick people can have a LOWER accuracy, because it also makes some false alarms.',
      maths: `1000 patients with ${T('s')} sick: lazy accuracy ${T(R`= \frac{1000 - s}{1000}`)}, lazy recall ${T('= 0')}. A model with recall 0.8 and specificity 0.9: ${T(R`\text{Acc} = \frac{0.8s + 0.9(1000 - s)}{1000}`)}. The two accuracies cross where ${T(R`0.9 - 0.1\tfrac{s}{1000} = 1 - \tfrac{s}{1000}`)}, i.e. ${T(R`s/1000 = 1/9 \approx 11.1\%`)}.`,
      ml: 'Always print DummyClassifier(strategy="most_frequent") next to your model, and look at recall / F1 when a class is rare. Split with stratify=y.',
      eg: '5% sick (50 of 1000): lazy accuracy 0.950, recall 0; real model accuracy 0.895, recall 0.8, F1 0.432.',
      tg: { plain: 'Oru class rare-aa irundhaa (100-la 5 sick), "eppovum healthy" sombeiri model yaaraiyum pidikkaamaye high accuracy vaangum: adhoda recall 0. Perumbaalaana sick people-a pidikkura real model-ku accuracy KAMMI-aa irukkalaam, yenna adhu sila poi alarms-um pannum.',
        maths: `1000 patients, ${T('s')} sick: lazy accuracy = (1000 − s) / 1000, lazy recall = 0. Recall 0.8, specificity 0.9 model: Acc = (0.8s + 0.9(1000 − s)) / 1000. Rendu accuracies s/1000 = 1/9 ≈ 11.1%-la sandhikkum.`,
        ml: 'Unga model pakkathula eppovum DummyClassifier(strategy="most_frequent")-a print pannunga, class rare-aa irundhaa recall / F1 paarunga. stratify=y-oda split pannunga.',
        eg: '5% sick (1000-la 50): lazy accuracy 0.950, recall 0; real model accuracy 0.895, recall 0.8, F1 0.432.' } },
    say: 'Move the share of sick patients (1000 patients in all). Compare the lazy model (always "healthy") with a real model (recall 0.8, specificity 0.9). In the red zone accuracy prefers the lazy model, even though it never catches a sick person.',
    say_tg: 'Sick patients share-a nagatthunga (mottham 1000 patients). Sombeiri model (eppovum "healthy")-a real model (recall 0.8, specificity 0.9)-oda compare pannunga. Red zone-la accuracy sombeiri model-a prefer pannum, adhu oru sick person-aiyum pidikkaadhu irundhaalum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('accuracy clearly prefers the real model', 'accuracy theliva real model-a prefer pannum')}</span><span class="z-mid">⚠ ${L2('the real model wins by less than 0.1: check recall', 'real model 0.1-ku kammiyaa dhaan jeyikkudhu: recall check')}</span><span class="z-bad">❌ ${L2('accuracy prefers the lazy model: accuracy lies here', 'accuracy sombeiri model-a prefer pannudhu: inga accuracy poi sollum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="pickrow" style="align-items:flex-start"><div class="cmA"></div><div class="cmB"></div></div><div class="outlab">${L2('Different shares of sick patients (impact table)', 'Vera vera sick shares (impact table)')}</div><div class="imp"></div>`;
      const both = pct => { const s = 10 * pct, h = 1000 - s, lazy = { TP: 0, FN: s, FP: 0, TN: h }, real = { TP: 8 * pct, FN: 2 * pct, FP: 100 - pct, TN: 900 - 9 * pct };
        return { s, lazy: Object.assign(metrics(lazy.TP, lazy.FP, lazy.FN, lazy.TN), lazy), real: Object.assign(metrics(real.TP, real.FP, real.FN, real.TN), real) }; };
      const zone = pct => { const d = (0.9 - 0.1 * pct / 100) - (1 - pct / 100); return d < -1e-9 ? 'bad' : d < 0.1 - 1e-9 ? 'mid' : 'ok'; };
      const bands = bandsOf(zone, 0, 50, 0.1);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 50], y: [0, 1.05], xlabel: 'share of sick patients (%)', ylabel: 'score', bands });
      let pct = 5;
      const go = () => {
        const b = both(pct), z = zone(pct);
        pl.draw({ bands, fns: [{ f: x => 1 - x / 100, color: '#c9403a', label: 'lazy: accuracy' }, { f: x => 0.9 - 0.1 * x / 100, color: '#0f766e', label: 'real: accuracy' }, { f: () => 0.8, color: '#2e44b8', label: 'real: recall', dash: true }], hlines: [{ y: 0.002, color: '#c9403a', label: 'lazy: recall 0' }], vlines: [{ x: pct, color: '#344054', label: `${pct}%` }] });
        el.querySelector('.cmA').innerHTML = `<b>${L2('Lazy: always "healthy"', 'Sombeiri: eppovum "healthy"')}</b>${cmBox(b.lazy)}`;
        el.querySelector('.cmB').innerHTML = `<b>${L2('Real model', 'Real model')}</b>${cmBox(b.real)}`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${b.s} ${L2('sick of 1000', '1000-la sick')}</div>${tex(`\\text{Acc}_{lazy} = \\tfrac{${b.lazy.TN}}{1000} = ${f3(b.lazy.acc)},\\quad R_{lazy} = \\tfrac{0}{${b.s}} = 0`)}${tex(`\\text{Acc}_{real} = \\tfrac{${b.real.TP} + ${b.real.TN}}{1000} = ${f3(b.real.acc)}`)}${tex(`R_{real} = \\tfrac{${b.real.TP}}{${b.s}} = 0.8,\\quad P_{real} = \\tfrac{${b.real.TP}}{${b.real.TP} + ${b.real.FP}} = ${f3(b.real.prec)}`)}${tex(`F_{1,real} = \\tfrac{${2 * b.real.TP}}{${2 * b.real.TP} + ${b.real.FP} + ${b.real.FN}} = ${f3(b.real.f1)}`)}`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? L2(`❌ ${pct}% sick: the lazy model has the higher accuracy (${f3(b.lazy.acc)} > ${f3(b.real.acc)}) and catches nobody. Judge by recall / F1.`, `❌ ${pct}% sick: sombeiri model-ku accuracy adhigam (${f3(b.lazy.acc)} > ${f3(b.real.acc)}), aana yaaraiyum pidikkala. Recall / F1 vechu mudivu pannunga.`) : z === 'mid' ? L2(`⚠ ${pct}% sick: the real model wins on accuracy only by ${f3(b.real.acc - b.lazy.acc)}. Recall (0.8 vs 0) shows the real gap.`, `⚠ ${pct}% sick: real model accuracy-la ${f3(b.real.acc - b.lazy.acc)} dhaan jeyikkudhu. Recall (0.8 vs 0) unmaiyaana gap-a kaattum.`) : L2(`✅ ${pct}% sick: accuracy and recall agree: the real model is better (${f3(b.real.acc)} vs ${f3(b.lazy.acc)}).`, `✅ ${pct}% sick: accuracy-um recall-um othukkum: real model better (${f3(b.real.acc)} vs ${f3(b.lazy.acc)}).`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('sick', 'sick')}</th><th>${L2('lazy acc', 'lazy acc')}</th><th>${L2('real acc', 'real acc')}</th><th>${L2('real recall', 'real recall')}</th><th>${L2('real precision', 'real precision')}</th><th>${L2('real F1', 'real F1')}</th><th>${L2('accuracy picks', 'accuracy choose')}</th><th>zone</th></tr>${[1, 2, 5, 10, 20, 30, 50].map(p => { const q = both(p); return `<tr class="${p === pct ? 'cur' : ''}"><td>${p}%</td><td>${f3(q.lazy.acc)}</td><td>${f3(q.real.acc)}</td><td>0.800</td><td>${f3(q.real.prec)}</td><td>${f3(q.real.f1)}</td><td>${q.lazy.acc > q.real.acc + 1e-9 ? L2('lazy ❌', 'lazy ❌') : L2('real', 'real')}</td><td>${ZI[zone(p)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2s('sick patients (%)', 'sick patients (%)'), min: 1, max: 50, step: 1, value: pct, fmt: v => v + '%', onInput: v => { pct = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: type your TP, FP, FN, TN', tag: 'Exam working',
    intro: { word: 'Every metric from the four counts', plain: 'An exam question gives a confusion matrix (or a table you count into one) and asks for accuracy, error rate, precision, recall, specificity and F1. Type the four counts and copy the working step by step.',
      maths: `${T(R`n = TP + FP + FN + TN`)}, ${T(R`\text{Acc} = \frac{TP + TN}{n}`)}, ${T(R`P = \frac{TP}{TP + FP}`)}, ${T(R`R = \frac{TP}{TP + FN}`)}, ${T(R`\text{Spec} = \frac{TN}{TN + FP}`)}, ${T(R`F_1 = \frac{2TP}{2TP + FP + FN}`)}.`,
      ml: 'The same numbers come from accuracy_score, precision_score, recall_score and f1_score. confusion_matrix prints [[TN, FP], [FN, TP]].',
      eg: 'TP 40, FP 20, FN 10, TN 130: accuracy 0.85, precision 0.667, recall 0.8, specificity 0.867, F1 0.727.',
      tg: { plain: 'Exam question oru confusion matrix (illa count panni matrix aakkura table) kuduthu accuracy, error rate, precision, recall, specificity, F1 kekkum. Naalu counts type panni working-a step by step copy pannunga.',
        maths: `${T(R`n = TP + FP + FN + TN`)}, Acc = (TP + TN) / n, P = TP / (TP + FP), R = TP / (TP + FN), Spec = TN / (TN + FP), F1 = 2TP / (2TP + FP + FN).`,
        ml: 'Adhe numbers accuracy_score, precision_score, recall_score, f1_score kudukkum. confusion_matrix [[TN, FP], [FN, TP]] print pannum.',
        eg: 'TP 40, FP 20, FN 10, TN 130: accuracy 0.85, precision 0.667, recall 0.8, specificity 0.867, F1 0.727.' } },
    say: 'Type the four counts. The working appears as you would write it in the exam: the matrix, n, every formula with your numbers, the baseline, and the scikit-learn layout. A zero bottom is shown as 0 ÷ 0 → 0, the way scikit-learn reports it with zero_division=0.',
    say_tg: 'Naalu counts type pannunga. Exam-la ezhudhura maadhiriye working varum: matrix, n, unga numbers-oda ovvoru formula-vum, baseline, scikit-learn layout. Keezha zero-na 0 ÷ 0 → 0 nu kaattum, zero_division=0-oda scikit-learn sollura maadhiri.',
    widget(el){
      const F = [['TP', 4], ['FP', 2], ['FN', 1], ['TN', 5]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${KTAG(k)}<input data-k="${k}" type="number" min="0" step="1" value="${v}" style="width:6em"></label>`).join('')}</div><div class="mlwork"></div>`;
      const go = () => {
        const g = {}; F.forEach(([k]) => { const v = Math.floor(Number(el.querySelector(`[data-k="${k}"]`).value)); g[k] = Number.isFinite(v) && v >= 0 ? v : 0; });
        const m = metrics(g.TP, g.FP, g.FN, g.TN), box = el.querySelector('.mlwork');
        if (!m.n){ box.innerHTML = `<p>${L2('Type at least one count above 0.', 'Kammiyaa oru count 0-ku mela type pannunga.')}</p>`; return; }
        const fr = (a, b, v) => b ? `\\tfrac{${a}}{${b}} = ${f4(v)}` : `\\tfrac{${a}}{0} \\to 0`;
        let h = `<ol class="mh-steps">`;
        h += `<li><div class="mh-st">${L2('Write the matrix (rows = actual, columns = predicted):', 'Matrix ezhudhunga (rows = unmai, columns = predict):')}</div>${cmBox(g)}</li>`;
        h += `<li><div class="mh-st">${L2('Total number of rows:', 'Mottha rows:')}</div><div class="mh-sm">${tex(`n = ${g.TP} + ${g.FP} + ${g.FN} + ${g.TN} = ${m.n}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Accuracy and error rate:', 'Accuracy, error rate:')}</div><div class="mh-sm">${tex(`\\text{Acc} = \\tfrac{${g.TP} + ${g.TN}}{${m.n}} = ${f4(m.acc)},\\quad \\text{Err} = \\tfrac{${g.FP} + ${g.FN}}{${m.n}} = ${f4(m.err)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Precision (the "predicted Yes" column):', 'Precision ("predict Yes" column):')}</div><div class="mh-sm">${tex(`P = ${fr(g.TP, g.TP + g.FP, m.prec)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Recall (the "actual Yes" row):', 'Recall ("unmai Yes" row):')}</div><div class="mh-sm">${tex(`R = ${fr(g.TP, g.TP + g.FN, m.rec)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Specificity (the "actual No" row):', 'Specificity ("unmai No" row):')}</div><div class="mh-sm">${tex(`\\text{Spec} = ${fr(g.TN, g.TN + g.FP, m.spec)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('F1, two ways (they agree):', 'F1, rendu vazhi (rendum same):')}</div><div class="mh-sm">${tex(m.prec + m.rec ? `F_1 = \\tfrac{2(${f4(m.prec)})(${f4(m.rec)})}{${f4(m.prec)} + ${f4(m.rec)}} = ${f4(m.f1)}` : `P + R = 0 \\Rightarrow F_1 = 0`)}</div><div class="mh-sm">${tex(`F_1 = ${fr(2 * g.TP, 2 * g.TP + g.FP + g.FN, m.f1)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Baseline (always the bigger actual class):', 'Baseline (eppovum periya unmai class):')}</div><div class="mh-sm">${tex(`\\tfrac{\\max(${g.TP + g.FN},\\ ${g.FP + g.TN})}{${m.n}} = ${f4(m.base)}`)}</div><div class="mh-sm">${m.acc > m.base + 1e-9 ? L2(`The model beats the baseline by ${f4(m.acc - m.base)}.`, `Model baseline-a ${f4(m.acc - m.base)} jeyikkudhu.`) : L2('The model does NOT beat the baseline.', 'Model baseline-a jeyikkala.')}</div></li></ol>`;
        h += `<table class="impact"><tr><th>Python</th><th>${L2('gives', 'kudukkum')}</th></tr><tr><td><code>confusion_matrix(y, y_pred)</code></td><td>[[${g.TN}, ${g.FP}], [${g.FN}, ${g.TP}]]</td></tr><tr><td><code>accuracy_score</code></td><td>${f4(m.acc)}</td></tr><tr><td><code>precision_score</code></td><td>${f4(m.prec)}</td></tr><tr class="cur"><td><code>recall_score</code></td><td>${f4(m.rec)}</td></tr><tr><td><code>f1_score</code></td><td>${f4(m.f1)}</td></tr></table>`;
        h += `<div class="mh-ans">Acc ${f3(m.acc)} · P ${f3(m.prec)} · R ${f3(m.rec)} · Spec ${f3(m.spec)} · F1 ${f3(m.f1)}</div>`;
        box.innerHTML = h;
      };
      el.querySelectorAll('input').forEach(i => { i.oninput = go; });
      go();
    } },

  { t: 'k-fold planner: which rows are in which fold?', tag: 'Cross-validation',
    intro: { word: 'Folds of k-fold cross-validation', plain: 'k-fold cuts the n rows, in order, into k folds. In round j, fold j is the test set and all other rows train the model. Every row is tested exactly once. When n is not a multiple of k, the first few folds get one extra row.',
      maths: `${T(R`q = \lfloor n/k \rfloor,\ r = n \bmod k`)}: the first ${T('r')} folds have ${T('q + 1')} rows, the other ${T('k - r')} have ${T('q')}. Round ${T('j')} trains on ${T(R`n - |F_j|`)} rows. The CV score is ${T(R`\frac{1}{k}\sum_j \text{score}_j`)}.`,
      ml: 'scikit-learn KFold(n_splits=k) uses exactly this rule (no shuffle). cross_val_score(model, X, y, cv=KFold(k)) runs the k rounds.',
      eg: 'n = 10, k = 3: q = 3, r = 1 → folds of 4, 3, 3 rows: {0–3}, {4–6}, {7–9}.',
      tg: { plain: 'k-fold n rows-a order-la k folds-aa cut pannum. Round j-la fold j test set, matha ella rows-um model-a train pannum. Ovvoru row-um sariyaa oru thadava test aagum. n k-oda multiple illainaa modhal sila folds-ku oru row extra.',
        maths: `${T(R`q = \lfloor n/k \rfloor,\ r = n \bmod k`)}: modhal ${T('r')} folds-la ${T('q + 1')} rows, matha ${T('k - r')}-la ${T('q')}. Round ${T('j')} ${T(R`n - |F_j|`)} rows-la train. CV score = k scores-oda average.`,
        ml: 'scikit-learn KFold(n_splits=k) sariyaa indha rule-a use pannum (shuffle illa). cross_val_score(model, X, y, cv=KFold(k)) k rounds-um run pannum.',
        eg: 'n = 10, k = 3: q = 3, r = 1 → 4, 3, 3 rows folds: {0–3}, {4–6}, {7–9}.' } },
    say: 'Choose the number of rows n and of folds k. The grid shows every round: <b style="color:var(--red)">T</b> = a test row in that round, a dot = a training row. The zone says how jumpy one fold\'s score is: with a fold of 2 rows, one mistake moves its accuracy by 0.5.',
    say_tg: 'Rows ennikkai n-um folds ennikkai k-um choose pannunga. Grid ovvoru round-aiyum kaattum: <b style="color:var(--red)">T</b> = andha round-la test row, dot = training row. Oru fold score evlo jumpy nu zone sollum: 2 rows fold-la oru thappu accuracy-a 0.5 nagatthum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="grid" style="overflow-x:auto"></div><div class="zlegend"><span class="z-ok">✅ ${L2('folds of 10 rows or more: one row moves a fold score by 0.1 or less', '10 illa adhukku mela rows folds: oru row fold score-a 0.1 illa kammiyaa nagatthum')}</span><span class="z-mid">⚠ ${L2('folds of 4 to 9 rows: scores jump', '4–9 rows folds: scores kudhikkum')}</span><span class="z-bad">❌ ${L2('folds of 3 rows or fewer: each score is almost noise', '3 illa kammi rows folds: ovvoru score-um kittatthatta noise')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Different k for the same n (impact table)', 'Adhe n-ku vera vera k (impact table)')}</div><div class="imp"></div>`;
      const folds = (n, k) => { const q = Math.floor(n / k), r = n % k, out = []; let s = 0; for (let j = 0; j < k; j++){ const sz = q + (j < r ? 1 : 0); out.push([s, s + sz - 1]); s += sz; } return out; };
      const zone = sz => sz >= 10 ? 'ok' : sz >= 4 ? 'mid' : 'bad';
      let n = 10, k = 5, kS;
      const go = () => {
        if (k > n){ k = n; if (kS) kS.set(k); return; }
        const F = folds(n, k), sizes = F.map(([a, b]) => b - a + 1), mn = Math.min(...sizes), z = zone(mn);
        el.querySelector('.grid').innerHTML = `<table class="t mini" style="text-align:center"><tr><th>${L2('round', 'round')}</th>${Array.from({ length: n }, (_, i) => `<th>${i}</th>`).join('')}<th>${L2('test', 'test')}</th><th>${L2('train', 'train')}</th></tr>${F.map(([a, b], j) => `<tr><td><b>${j + 1}</b></td>${Array.from({ length: n }, (_, i) => i >= a && i <= b ? '<td style="background:#fdecea;color:#c9403a;font-weight:700">T</td>' : '<td style="color:#0f766e">·</td>').join('')}<td>${b - a + 1}</td><td>${n - (b - a + 1)}</td></tr>`).join('')}</table>`;
        const q = Math.floor(n / k), r = n % k;
        el.querySelector('.mlwork').innerHTML = `${tex(`q = \\lfloor ${n}/${k} \\rfloor = ${q},\\quad r = ${n} \\bmod ${k} = ${r}`)}<p>${r ? L2(`The first ${r} fold${r === 1 ? '' : 's'} get${r === 1 ? 's' : ''} ${q + 1} rows, the other ${k - r} get ${q}.`, `Modhal ${r} fold-ku ${q + 1} rows, matha ${k - r}-ku ${q}.`) : L2(`Every fold gets ${q} rows.`, `Ella fold-kkum ${q} rows.`)}</p><p>${F.map(([a, b], j) => `F<sub>${j + 1}</sub> = {${a === b ? a : `${a}–${b}`}}`).join(', ')}</p><p class="stepinfo">${L2(`${k} models are trained; every row is tested once and used for training ${k - 1} times.`, `${k} models train aagum; ovvoru row-um oru thadava test, ${k - 1} thadava training.`)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ The smallest fold has ${mn} rows: one row moves its score by ${f3(1 / mn)}.`, `✅ Chinna fold-la ${mn} rows: oru row adhoda score-a ${f3(1 / mn)} nagatthum.`) : z === 'mid' ? L2(`⚠ The smallest fold has ${mn} rows: one row moves its score by ${f3(1 / mn)}. Use fewer folds or more data.`, `⚠ Chinna fold-la ${mn} rows: oru row score-a ${f3(1 / mn)} nagatthum. Kammi folds illa adhiga data.`) : L2(`❌ The smallest fold has only ${mn} row${mn === 1 ? '' : 's'}: its score can only be ${mn === 1 ? '0 or 1' : Array.from({ length: mn + 1 }, (_, i) => f2(i / mn)).join(', ')}. ${mn === 1 ? 'This is leave-one-out: fine for the average, not for single folds.' : ''}`, `❌ Chinna fold-la ${mn} row dhaan: adhoda score ${mn === 1 ? '0 illa 1' : Array.from({ length: mn + 1 }, (_, i) => f2(i / mn)).join(', ')} mattum dhaan. ${mn === 1 ? 'Idhu leave-one-out: average-ku ok, thani folds-ku illa.' : ''}`)}</div>`;
        const ks = [...new Set([2, 3, 5, 10, n].filter(x => x <= n))];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('fold sizes', 'fold sizes')}</th><th>${L2('training rows per round', 'round-ku training rows')}</th><th>${L2('models trained', 'models train')}</th><th>${L2('one row moves a fold score by', 'oru row fold score-a nagatthuvadhu')}</th><th>zone</th></tr>${ks.map(kk => { const sz = folds(n, kk).map(([a, b]) => b - a + 1), m = Math.min(...sz); return `<tr class="${kk === k ? 'cur' : ''}"><td>${kk}${kk === n ? ' (LOO)' : ''}</td><td>${[...new Set(sz)].join(' / ')}</td><td>${n - Math.max(...sz)}${Math.max(...sz) !== m ? `–${n - m}` : ''}</td><td>${kk}</td><td>${f3(1 / m)}</td><td>${ZI[zone(m)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2s('rows n', 'rows n'), min: 4, max: 40, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      kS = MK.slider(el.querySelector('.sl'), { label: L2s('folds k', 'folds k'), min: 2, max: 10, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Overfitting explorer: training vs test accuracy as k changes', tag: 'Preview of Topics 15, 48',
    intro: { word: 'Overfitting and underfitting', plain: 'A model that is too complex learns the training rows by heart, noise included: training accuracy very high, test accuracy lower (overfitting). A model that is too simple misses the pattern: both accuracies low (underfitting). In kNN, small k = complex, large k = simple.',
      maths: `${T(R`\text{gap}(k) = \text{acc}_{train}(k) - \text{acc}_{test}(k)`)}. Overfitting: large gap. Underfitting: ${T(R`\text{acc}_{train}`)} itself low. A good ${T('k')} has a high ${T(R`\text{acc}_{test}`)} and a small gap.`,
      ml: 'Real numbers from scikit-learn: KNeighborsClassifier on make_moons(400, noise=0.35), 280 training and 120 test points. In a real project k is chosen on a validation set or with k-fold, not with the test set.',
      eg: 'k = 1: 1.000 / 0.842 (overfit). k = 15: 0.896 / 0.883 (good). k = 251: 0.736 / 0.733 (underfit).',
      tg: { plain: 'Romba complex model training rows-a noise-oda serthu mugappaadam pannum: training accuracy romba high, test accuracy kammi (overfitting). Romba simple model pattern-a miss pannum: rendu accuracies-um low (underfitting). kNN-la chinna k = complex, periya k = simple.',
        maths: `gap(k) = training accuracy − test accuracy. Overfitting: periya gap. Underfitting: training accuracy-e low. Nalla k-ku test accuracy high, gap chinnadhu.`,
        ml: 'scikit-learn-la irundhu real numbers: make_moons(400, noise=0.35) mela KNeighborsClassifier, 280 training, 120 test points. Real project-la k-a validation set illa k-fold vechu choose pannuvom, test set vechu illa.',
        eg: 'k = 1: 1.000 / 0.842 (overfit). k = 15: 0.896 / 0.883 (nalladhu). k = 251: 0.736 / 0.733 (underfit).' } },
    say: 'Move the slider through k = 1 … 279 (the x-axis is log₁₀ k, so 0 means k = 1, 1 means k = 10, 2 means k = 100). Watch the gap between the two curves and the zone. Then take the tour.',
    say_tg: 'Slider-a k = 1 … 279 vazhiyaa nagatthunga (x-axis log₁₀ k: 0 = k 1, 1 = k 10, 2 = k 100). Rendu curves naduvula gap-um zone-um paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('test accuracy ≥ 0.85 and gap < 0.03: a good fit', 'test accuracy ≥ 0.85, gap < 0.03: nalla fit')}</span><span class="z-mid">⚠ ${L2('gap 0.03–0.06, or test accuracy 0.80–0.85', 'gap 0.03–0.06, illa test accuracy 0.80–0.85')}</span><span class="z-bad">❌ ${L2('gap ≥ 0.06 (overfitting) or test accuracy < 0.80 (underfitting)', 'gap ≥ 0.06 (overfitting) illa test accuracy < 0.80 (underfitting)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Training vs test for every k (impact table)', 'Ovvoru k-kkum training vs test (impact table)')}</div><div class="imp"></div>`;
      const LX = OK_K.map(k => Math.log10(k));
      const interp = ys => x => { if (x <= LX[0]) return ys[0]; for (let i = 1; i < LX.length; i++) if (x <= LX[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - LX[i - 1]) / (LX[i] - LX[i - 1]); return ys[ys.length - 1]; };
      const zone = i => { const gap = OK_TR[i] - OK_TE[i]; return gap >= 0.06 - 1e-9 || OK_TE[i] < 0.8 ? 'bad' : gap >= 0.03 - 1e-9 || OK_TE[i] < 0.85 - 1e-9 ? 'mid' : 'ok'; };
      const bands = OK_K.map((k, i) => ({ x1: i ? (LX[i - 1] + LX[i]) / 2 : 0, x2: i < LX.length - 1 ? (LX[i] + LX[i + 1]) / 2 : 2.5, color: ZCOL[zone(i)] }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 2.5], y: [0.7, 1.02], xlabel: 'log₁₀ k   (0 → k = 1,  1 → k = 10,  2 → k = 100)', ylabel: 'accuracy', bands });
      const pic = i => ({ bands, fns: [{ f: interp(OK_TR), color: '#2e44b8', label: 'training accuracy' }, { f: interp(OK_TE), color: '#c9403a', label: 'test accuracy' }], points: [{ x: LX[i], y: OK_TR[i], color: '#2e44b8', label: f3(OK_TR[i]) }, { x: LX[i], y: OK_TE[i], color: '#c9403a', label: f3(OK_TE[i]), left: true }], vlines: [{ x: LX[i], color: '#344054', label: `k = ${OK_K[i]}` }] });
      let i = 6;
      const go = () => {
        const z = zone(i), gap = OK_TR[i] - OK_TE[i];
        pl.draw(pic(i));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">k = ${OK_K[i]}</div>${tex(`\\text{acc}_{train} = ${f3(OK_TR[i])},\\quad \\text{acc}_{test} = ${f3(OK_TE[i])}`)}${tex(`\\text{gap} = ${f3(OK_TR[i])} - ${f3(OK_TE[i])} = ${f3(gap)}`)}<p class="stepinfo">${L2(`${Math.round(OK_TE[i] * 120)} of the 120 test points are right.`, `120 test points-la ${Math.round(OK_TE[i] * 120)} correct.`)}</p>`;
        const over = gap >= 0.03 - 1e-9;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ k = ${OK_K[i]}: both accuracies high and close: the model generalises.`, `✅ k = ${OK_K[i]}: rendu accuracies-um high, pakkam pakkam: model generalise pannudhu.`) : over ? L2(`${ZI[z]} k = ${OK_K[i]}: training ${f3(OK_TR[i])} but test ${f3(OK_TE[i])}: the model is memorising (overfitting). Make it simpler: larger k.`, `${ZI[z]} k = ${OK_K[i]}: training ${f3(OK_TR[i])}, aana test ${f3(OK_TE[i])}: model mugappaadam pannudhu (overfitting). Simple aakkunga: periya k.`) : L2(`${ZI[z]} k = ${OK_K[i]}: even the training accuracy is only ${f3(OK_TR[i])}: the model is too simple (underfitting). Use a smaller k.`, `${ZI[z]} k = ${OK_K[i]}: training accuracy-e ${f3(OK_TR[i])} dhaan: model romba simple (underfitting). Chinna k use pannunga.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('training', 'training')}</th><th>test</th><th>gap</th><th>zone</th></tr>${OK_K.map((k, j) => `<tr class="${j === i ? 'cur' : ''}"><td>${k}</td><td>${f3(OK_TR[j])}</td><td>${f3(OK_TE[j])}</td><td>${f3(OK_TR[j] - OK_TE[j])}</td><td>${ZI[zone(j)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2s('k (neighbours)', 'k (neighbours)'), min: 0, max: OK_K.length - 1, step: 1, value: i, fmt: v => String(OK_K[v]), onInput: v => { i = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · k = 1, the memoriser.</b> Every training point is its own nearest neighbour, so the training accuracy is 1.000. On new points: 0.842. Gap 0.158: overfitting.', '<b>1 · k = 1, mugappaadam.</b> Ovvoru training point-um adhukku adhe nearest neighbour, so training accuracy 1.000. Pudhu points-la: 0.842. Gap 0.158: overfitting.'), tex: R`1.000 - 0.842 = 0.158`, draw: pic(0) },
        { t: L2('<b>2 · k = 15, the sweet spot.</b> 15 neighbours vote, so one noisy point cannot fool the model. Training 0.896, test 0.883: high and close.', '<b>2 · k = 15, sariyaana idam.</b> 15 neighbours vote pannum, so oru noisy point model-a ematha mudiyaadhu. Training 0.896, test 0.883: high, pakkam pakkam.'), tex: R`0.896 - 0.883 = 0.013`, draw: pic(6) },
        { t: L2('<b>3 · k = 121, getting too simple.</b> 121 of the 280 training points vote; the curved border of the two moons is smoothed away. Test 0.825.', '<b>3 · k = 121, romba simple aagudhu.</b> 280 training points-la 121 vote pannum; two moons-oda valaivu border kaanaama pogudhu. Test 0.825.'), tex: R`\text{acc}_{test} = 0.825`, draw: pic(15) },
        { t: L2('<b>4 · k = 251, underfitting.</b> Almost everyone votes, so the answer hardly depends on the point. Both accuracies fall to about 0.73.', '<b>4 · k = 251, underfitting.</b> Kittatthatta ellarum vote pannuraanga, so answer point-a porutthu maaradhu. Rendu accuracies-um ~0.73-ku vizhudhu.'), tex: R`0.736 \approx 0.733`, draw: pic(19) },
        { t: L2('<b>5 · The rule.</b> Read the two scores together: big gap → simplify (overfitting); both low → make it more complex (underfitting). Topic 15 does this with tree depth and pruning, Topic 48 with neural networks.', '<b>5 · Rule.</b> Rendu scores-ayum serthu padinga: periya gap → simple aakkunga (overfitting); rendum low → complex aakkunga (underfitting). Topic 15 tree depth, pruning-la idha pannum, Topic 48 neural networks-la.'), tex: R`\text{gap} \uparrow \Rightarrow \text{overfit},\quad \text{both} \downarrow \Rightarrow \text{underfit}`, draw: pic(6) },
      ], { title: L2('Overfitting and underfitting on this graph', 'Indha graph-la overfitting, underfitting'), onEnd: go });
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Evaluate the 12 patients with plain Python', kind: 'Data written in the code',
    say: 'The diabetes camp of the slides, <b>written into the code</b>: the truth <code>y_true</code> and the model\'s probabilities <code>p</code>. The program turns p into Yes / No with t = 0.5, counts the four cells in one loop, and computes every metric with a zero-division guard. Press <b>Trace step by step</b> and watch <code>tp</code>, <code>fp</code>, <code>fn</code>, <code>tn</code> grow.',
    say_tg: 'Slides-la paatha diabetes camp, <b>code-laye ezhudhirukku</b>: unmai <code>y_true</code>, model probabilities <code>p</code>. Program t = 0.5 vechu p-a Yes / No-aa maathi, oru loop-la naalu cells-a count panni, ovvoru metric-aiyum zero-division guard-oda kandupidikkum. <b>Trace step by step</b> press panni <code>tp</code>, <code>fp</code>, <code>fn</code>, <code>tn</code> valarradha paarunga.',
    table: patTable(0.5, 12),
    code: `y_true = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0]
p = [0.92, 0.15, 0.73, 0.81, 0.30, 0.38, 0.55, 0.08, 0.52, 0.67, 0.45, 0.22]
t = 0.5
y_pred = []
for prob in p:
    if prob >= t:
        y_pred.append(1)
    else:
        y_pred.append(0)
print("predicted:", y_pred)

tp = fp = fn = tn = 0
for yt, yp in zip(y_true, y_pred):
    if yt == 1 and yp == 1:
        tp += 1
    elif yt == 0 and yp == 1:
        fp += 1
    elif yt == 1 and yp == 0:
        fn += 1
    else:
        tn += 1
n = len(y_true)
print("TP =", tp, " FP =", fp, " FN =", fn, " TN =", tn, " n =", n)

accuracy = (tp + tn) / n
error_rate = (fp + fn) / n
precision = tp / (tp + fp) if tp + fp else 0.0
recall = tp / (tp + fn) if tp + fn else 0.0
specificity = tn / (tn + fp) if tn + fp else 0.0
f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
baseline = max(y_true.count(0), y_true.count(1)) / n
print("accuracy    =", round(accuracy, 4), " error rate =", round(error_rate, 4))
print("precision   =", round(precision, 4), " recall =", round(recall, 4))
print("specificity =", round(specificity, 4), " F1 =", round(f1, 4))
print("baseline (always 'not diabetic') =", round(baseline, 4))`,
    vars: [['y_true', 'the truth for the 12 patients (1 = diabetic)', 'written in the code', '5 ones, 7 zeros'], ['p', 'the model\'s probability of "diabetic" for each patient', 'written in the code (from a trained model)', '0.92, 0.15, …, 0.22'], ['y_pred', 'the model\'s Yes / No answers', '1 when p ≥ t, else 0', '1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0'], ['tp, fp, fn, tn', 'the four cells of the confusion matrix', 'one loop over the pairs (truth, prediction)', 'TP 4, FP 2, FN 1, TN 5'], ['accuracy', 'share of correct answers', '(tp + tn) / n', '9 / 12 = 0.75'], ['precision', 'of the patients called diabetic, the share that really are', 'tp / (tp + fp), guarded', '4 / 6 = 0.6667'], ['recall', 'of the diabetic patients, the share we caught', 'tp / (tp + fn), guarded', '4 / 5 = 0.8'], ['specificity', 'of the healthy patients, the share we cleared', 'tn / (tn + fp)', '5 / 7 = 0.7143'], ['f1', 'one number for precision and recall', '2PR / (P + R)', '0.7273'], ['baseline', 'accuracy of "always the bigger class"', 'max(count 0, count 1) / n', '7 / 12 = 0.5833']],
    vars_tg: [['12 patients-oda unmai (1 = diabetic)', 'code-la ezhudhirukku'], ['ovvoru patient-kkum "diabetic" probability', 'code-la ezhudhirukku (train aana model-la irundhu)'], ['model-oda Yes / No answers', 'p ≥ t-na 1, illana 0'], ['confusion matrix-oda naalu cells', '(unmai, prediction) pairs mela oru loop'], ['correct answers pangu', '(tp + tn) / n'], ['diabetic nu sonnavanga-la unmaiyaave diabetic pangu', 'tp / (tp + fp), guard-oda'], ['diabetic patients-la pidicha pangu', 'tp / (tp + fn), guard-oda'], ['healthy patients-la sariyaa clear panna pangu', 'tn / (tn + fp)'], ['precision, recall-ku oru number', '2PR / (P + R)'], ['"eppovum periya class" accuracy', 'max(count 0, count 1) / n']],
    help: { problem: 'For the 12 patients at threshold 0.5 find TP, FP, FN, TN, then accuracy, error rate, precision, recall, specificity, F1 and the baseline.',
      formulas: [[R`\text{Acc} = \tfrac{TP + TN}{n},\ P = \tfrac{TP}{TP + FP},\ R = \tfrac{TP}{TP + FN},\ \text{Spec} = \tfrac{TN}{TN + FP},\ F_1 = \tfrac{2PR}{P + R}`, L2s('the metrics the program computes', 'program kandupidikkura metrics')]],
      steps: [['Threshold: p ≥ 0.5 → 1. Patients P1, P3, P4, P7, P9, P10 get 1.', R`\hat{y} = 1,0,1,1,0,0,1,0,1,1,0,0`], ['Count the pairs (truth, prediction).', R`TP = 4\ (P1,P4,P7,P10),\ FP = 2\ (P3,P9),\ FN = 1\ (P6),\ TN = 5`], ['Accuracy and error rate.', R`\tfrac{4 + 5}{12} = 0.75,\quad \tfrac{2 + 1}{12} = 0.25`], ['Precision and recall.', R`P = \tfrac{4}{6} = 0.6667,\quad R = \tfrac{4}{5} = 0.8`], ['Specificity and F1.', R`\tfrac{5}{7} = 0.7143,\quad F_1 = \tfrac{2 \cdot 4}{2 \cdot 4 + 2 + 1} = \tfrac{8}{11} = 0.7273`], ['Baseline: 7 of the 12 are not diabetic.', R`\tfrac{7}{12} = 0.5833 < 0.75`]],
      answer: 'TP 4, FP 2, FN 1, TN 5; accuracy 0.75, error rate 0.25, precision 0.6667, recall 0.8, specificity 0.7143, F1 0.7273, baseline 0.5833.',
      tg: { problem: '12 patients-ku threshold 0.5-la TP, FP, FN, TN, appuram accuracy, error rate, precision, recall, specificity, F1, baseline kandupidinga.',
        steps: ['Threshold: p ≥ 0.5 → 1. P1, P3, P4, P7, P9, P10-ku 1.', '(Unmai, prediction) pairs-a count pannunga.', 'Accuracy, error rate.', 'Precision, recall.', 'Specificity, F1.', 'Baseline: 12-la 7 per diabetic illa.'],
        answer: 'TP 4, FP 2, FN 1, TN 5; accuracy 0.75, error rate 0.25, precision 0.6667, recall 0.8, specificity 0.7143, F1 0.7273, baseline 0.5833.' } } },

  { t: 'Threshold sweep and rent errors with numpy', kind: 'Library: numpy',
    say: 'numpy does the counting without an <code>if</code>: <code>(y_true == 1) &amp; (y_pred == 1)</code> is a True/False array and <code>np.sum</code> counts the True values. The program tries three thresholds (as in Maths lab tool 1), then computes MAE, MSE and RMSE for five Chennai flat rents (thousand ₹ per month).',
    say_tg: 'numpy <code>if</code> illaama count pannum: <code>(y_true == 1) &amp; (y_pred == 1)</code> oru True/False array, <code>np.sum</code> True values-a count pannum. Program moonu thresholds try pannum (Maths lab tool 1 maadhiri), appuram anju Chennai flat rents-ku (maasam aayiram ₹) MAE, MSE, RMSE kandupidikkum.',
    code: `import numpy as np

y_true = np.array([1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0])
p = np.array([0.92, 0.15, 0.73, 0.81, 0.30, 0.38, 0.55, 0.08, 0.52, 0.67, 0.45, 0.22])

for t in [0.3, 0.5, 0.7]:
    y_pred = (p >= t).astype(int)
    tp = np.sum((y_true == 1) & (y_pred == 1))
    fp = np.sum((y_true == 0) & (y_pred == 1))
    fn = np.sum((y_true == 1) & (y_pred == 0))
    tn = np.sum((y_true == 0) & (y_pred == 0))
    precision = tp / (tp + fp)
    recall = tp / (tp + fn)
    f1 = 2 * precision * recall / (precision + recall)
    print(f"t = {t}: TP {tp} FP {fp} FN {fn} TN {tn}   P {precision:.3f}  R {recall:.3f}  F1 {f1:.3f}")

rent_true = np.array([12, 15, 20, 25, 18])     # rent in thousand rupees per month
rent_pred = np.array([14, 15, 17, 30, 17])
err = rent_pred - rent_true
print("errors:", err)
mae = np.mean(np.abs(err))
mse = np.mean(err ** 2)
rmse = np.sqrt(mse)
print("MAE =", mae, " MSE =", mse, " RMSE =", round(rmse, 4))`,
    vars: [['y_pred', 'Yes / No answers at threshold t', '<code>(p >= t).astype(int)</code>: True → 1, False → 0', 't = 0.3: 9 ones'], ['tp', 'true positives', '<code>np.sum</code> of a True/False array (True counts as 1)', 't = 0.3: 5, t = 0.5: 4, t = 0.7: 2'], ['fp', 'false alarms', 'truth 0 and prediction 1', '4, 2, 1'], ['precision, recall', 'the two scores at this t', 'the usual fractions on numpy numbers', '0.556 / 1.0, 0.667 / 0.8, 0.667 / 0.4'], ['err', 'prediction − truth for each flat', 'array minus array, element by element', '2, 0, −3, 5, −1'], ['mae', 'mean absolute error', '<code>np.mean(np.abs(err))</code>', '11 / 5 = 2.2'], ['mse', 'mean squared error', '<code>np.mean(err ** 2)</code>', '39 / 5 = 7.8'], ['rmse', 'root mean squared error', '<code>np.sqrt(mse)</code>', '√7.8 = 2.7928']],
    vars_tg: [['threshold t-la Yes / No answers', '<code>(p >= t).astype(int)</code>: True → 1, False → 0'], ['true positives', 'True/False array-oda <code>np.sum</code> (True = 1)'], ['poi alarms', 'unmai 0, prediction 1'], ['indha t-la rendu scores', 'numpy numbers mela adhe fractions'], ['ovvoru flat-kkum prediction − unmai', 'array minus array, element by element'], ['mean absolute error', '<code>np.mean(np.abs(err))</code>'], ['mean squared error', '<code>np.mean(err ** 2)</code>'], ['root mean squared error', '<code>np.sqrt(mse)</code>']],
    help: { problem: 'Find precision, recall and F1 of the 12 patients at t = 0.3, 0.5 and 0.7, and the MAE, MSE and RMSE of the five rent predictions.',
      formulas: [[R`\text{MAE} = \tfrac{1}{n}\sum |e_i|,\ \text{MSE} = \tfrac{1}{n}\sum e_i^2,\ \text{RMSE} = \sqrt{\text{MSE}}`, L2s('e = prediction − truth', 'e = prediction − unmai')]],
      steps: [['t = 0.3: 9 patients get 1 (p ≥ 0.30 includes P5 with p = 0.30).', R`TP 5, FP 4: P = \tfrac{5}{9} = 0.556,\ R = 1,\ F_1 = \tfrac{10}{14} = 0.714`], ['t = 0.5 (the slides).', R`P = \tfrac{4}{6} = 0.667,\ R = 0.8,\ F_1 = 0.727`], ['t = 0.7: only P1, P3, P4 get 1.', R`TP 2, FP 1: P = 0.667,\ R = \tfrac{2}{5} = 0.4,\ F_1 = \tfrac{4}{7} = 0.5`], ['Rent errors.', R`e = 2,\ 0,\ -3,\ 5,\ -1`], ['MAE and MSE.', R`\tfrac{2 + 0 + 3 + 5 + 1}{5} = 2.2,\quad \tfrac{4 + 0 + 9 + 25 + 1}{5} = 7.8`], ['RMSE.', R`\sqrt{7.8} = 2.7928`]],
      answer: 'Raising t lowers recall (1.0 → 0.8 → 0.4) and raises precision (0.556 → 0.667). Rents: MAE 2.2, MSE 7.8, RMSE 2.79 thousand ₹; RMSE > MAE because the 5-thousand error is squared.',
      tg: { problem: '12 patients-ku t = 0.3, 0.5, 0.7-la precision, recall, F1; anju rent predictions-ku MAE, MSE, RMSE kandupidinga.',
        steps: ['t = 0.3: 9 patients-ku 1 (p ≥ 0.30-la P5 p = 0.30-um varum).', 't = 0.5 (slides).', 't = 0.7: P1, P3, P4-ku mattum 1.', 'Rent errors.', 'MAE, MSE.', 'RMSE.'],
        answer: 't yera recall irangum (1.0 → 0.8 → 0.4), precision yerum (0.556 → 0.667). Rents: MAE 2.2, MSE 7.8, RMSE 2.79 aayiram ₹; 5-aayiram error square aagradhaala RMSE > MAE.' } } },

  { t: 'Breast cancer: split, baseline, kNN, report and 5-fold CV', kind: 'Library: scikit-learn (real data)',
    say: 'A real medical dataset: 569 tumours, 30 measurements each. We make <b>1 = malignant</b> (the disease) so recall means "cancers caught". The program does the full pattern of this topic: stratified 75/25 split with a seed, the lazy baseline, a kNN model (Topic 8), the confusion matrix, <code>classification_report</code>, and 5-fold cross-validation. The first run loads scikit-learn (a few seconds).',
    say_tg: 'Oru real medical dataset: 569 tumours, ovvonnukkum 30 measurements. <b>1 = malignant</b> (noi) nu vechukkrom, so recall = "pidicha cancers". Program indha topic-oda full pattern-a pannum: seed-oda stratified 75/25 split, sombeiri baseline, kNN model (Topic 8), confusion matrix, <code>classification_report</code>, 5-fold cross-validation. First run-la scikit-learn load aaga konjam seconds aagum.',
    code: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

data = load_breast_cancer()
X = data.data
y = 1 - data.target          # flip: 1 = malignant (the disease), 0 = benign
print("rows, features:", X.shape, " malignant:", y.sum(), " benign:", (y == 0).sum())

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y)
print("train:", len(X_train), " test:", len(X_test), " malignant in test:", y_test.sum())

base = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print("baseline test accuracy:", round(base.score(X_test, y_test), 3))

model = KNeighborsClassifier(n_neighbors=5)
model.fit(X_train, y_train)
y_pred = model.predict(X_test)
print("train accuracy:", round(model.score(X_train, y_train), 3))
print("test accuracy: ", round(accuracy_score(y_test, y_pred), 3))
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred, target_names=["benign", "malignant"], digits=3))

scores = cross_val_score(KNeighborsClassifier(n_neighbors=5), X, y, cv=KFold(n_splits=5))
print("5-fold scores:", scores.round(3), " mean:", round(scores.mean(), 3))`,
    vars: [['y', 'the label: 1 = malignant, 0 = benign', '<code>1 - data.target</code> (the file uses 0 = malignant)', '212 ones, 357 zeros'], ['X_train, X_test', 'the 30 measurements, split 75 / 25', '<code>train_test_split(…, test_size=0.25, random_state=42, stratify=y)</code>', '⌈0.25 × 569⌉ = 143 test, 426 train'], ['base', 'the lazy baseline model', '<code>DummyClassifier("most_frequent")</code>: always "benign"', '90 / 143 = 0.629'], ['model', 'kNN with k = 5', '<code>fit</code> on the training rows only', '—'], ['y_pred', 'the model\'s answers for the 143 test tumours', '<code>model.predict(X_test)</code>', '44 called malignant'], ['confusion_matrix', '[[TN, FP], [FN, TP]] (rows = truth 0, 1)', '<code>confusion_matrix(y_test, y_pred)</code>', '[[89, 1], [10, 43]]'], ['scores', 'accuracy of each of the 5 rounds', '<code>cross_val_score(…, cv=KFold(n_splits=5))</code>', 'folds of 114, 114, 114, 114, 113 rows'], ['scores.mean()', 'the cross-validation score', 'average of the 5', '0.926']],
    vars_tg: [['label: 1 = malignant, 0 = benign', '<code>1 - data.target</code> (file-la 0 = malignant)'], ['30 measurements, 75 / 25 split', '<code>train_test_split(…, test_size=0.25, random_state=42, stratify=y)</code>'], ['sombeiri baseline model', '<code>DummyClassifier("most_frequent")</code>: eppovum "benign"'], ['k = 5 kNN', 'training rows mela mattum <code>fit</code>'], ['143 test tumours-ku model answers', '<code>model.predict(X_test)</code>'], ['[[TN, FP], [FN, TP]] (rows = unmai 0, 1)', '<code>confusion_matrix(y_test, y_pred)</code>'], ['5 rounds-oda ovvoru accuracy', '<code>cross_val_score(…, cv=KFold(n_splits=5))</code>'], ['cross-validation score', '5-oda average']],
    help: { problem: 'From the printed confusion matrix [[89, 1], [10, 43]] check the test accuracy, the precision and recall of "malignant", and compare with the baseline. Then explain the 5-fold mean.',
      formulas: [[R`\begin{bmatrix} TN & FP \\ FN & TP \end{bmatrix} = \begin{bmatrix} 89 & 1 \\ 10 & 43 \end{bmatrix}`, L2s('scikit-learn layout: rows = truth 0, 1; columns = predicted 0, 1', 'scikit-learn layout: rows = unmai 0, 1; columns = predict 0, 1')]],
      steps: [['Test size and split.', R`\lceil 0.25 \times 569 \rceil = 143,\quad 569 - 143 = 426`], ['Baseline: always "benign" (90 benign in the test set).', R`\tfrac{90}{143} = 0.629`], ['Accuracy.', R`\tfrac{89 + 43}{143} = \tfrac{132}{143} = 0.923`], ['Precision of malignant (column "predicted 1").', R`\tfrac{43}{43 + 1} = 0.977`], ['Recall of malignant (row "truth 1"): 10 cancers missed.', R`\tfrac{43}{43 + 10} = \tfrac{43}{53} = 0.811`], ['F1 of malignant, then the 5-fold mean.', R`\tfrac{86}{86 + 1 + 10} = 0.887,\quad \tfrac{0.860 + 0.921 + 0.965 + 0.947 + 0.938}{5} = 0.926`]],
      answer: 'Test accuracy 0.923 against a baseline of 0.629. Precision 0.977 but recall 0.811: 10 of 53 cancers are missed, so for a screening tool we would lower the threshold. The 5-fold mean 0.926 agrees with the single split.',
      tg: { problem: 'Print aana confusion matrix [[89, 1], [10, 43]]-la irundhu test accuracy, "malignant" precision, recall check panni baseline-oda compare pannunga. Appuram 5-fold mean explain pannunga.',
        steps: ['Test size, split.', 'Baseline: eppovum "benign" (test set-la 90 benign).', 'Accuracy.', 'Malignant precision ("predict 1" column).', 'Malignant recall ("unmai 1" row): 10 cancers miss.', 'Malignant F1, appuram 5-fold mean.'],
        answer: 'Test accuracy 0.923, baseline 0.629. Precision 0.977, aana recall 0.811: 53-la 10 cancers miss, so screening tool-ku threshold-a kammi pannuvom. 5-fold mean 0.926 single split-oda othukkudhu.' } } },

  { t: 'Overfitting and underfitting: kNN on two moons', kind: 'Library: scikit-learn + matplotlib',
    say: 'Two interlocking half-moons with noise (400 points), split 280 / 120 with stratify. The program trains kNN for 12 values of k and prints the training and test accuracy of each, then draws both curves. Small k overfits (big gap), large k underfits (both low). The graph is the one in Maths lab tool 5. Note: choosing k with the test set is done here only to draw the picture; in a real project choose k with a validation set or k-fold.',
    say_tg: 'Noise-oda rendu half-moons (400 points), stratify-oda 280 / 120 split. Program 12 k values-ku kNN train panni ovvonnukkum training, test accuracy print pannum, appuram rendu curves-um varaiyum. Chinna k overfit (periya gap), periya k underfit (rendum low). Maths lab tool 5-la irukura adhe graph. Note: inga test set vechu k choose panradhu picture-kaaga mattum; real project-la validation set illa k-fold vechu choose pannunga.',
    code: `import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_moons(n_samples=400, noise=0.35, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)
print("train:", len(X_train), " test:", len(X_test))

ks = [1, 3, 5, 9, 15, 25, 41, 61, 91, 121, 181, 251]
train_acc, test_acc = [], []
for k in ks:
    model = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train)
    train_acc.append(model.score(X_train, y_train))
    test_acc.append(model.score(X_test, y_test))
    print(f"k = {k:3}: train {train_acc[-1]:.3f}  test {test_acc[-1]:.3f}  gap {train_acc[-1] - test_acc[-1]:+.3f}")

best = ks[test_acc.index(max(test_acc))]
print("highest test accuracy at k =", best)

plt.figure(figsize=(6, 3.4))
plt.plot(ks, train_acc, "o-", label="training accuracy")
plt.plot(ks, test_acc, "s-", label="test accuracy")
plt.xscale("log")
plt.xlabel("k (log scale): small k = complex model, large k = simple model")
plt.ylabel("accuracy")
plt.legend()
plt.show()`,
    vars: [['X, y', '400 points with 2 features and a 0 / 1 label', '<code>make_moons(400, noise=0.35, random_state=0)</code>', '200 of each class'], ['X_train, X_test', '280 and 120 points', '<code>test_size=0.3</code>, stratified', '0.3 × 400 = 120'], ['ks', 'the k values to try', 'written in the code, from 1 (complex) to 251 (simple)', '12 values'], ['train_acc', 'accuracy on the 280 training points', '<code>model.score(X_train, y_train)</code>', 'k = 1: 1.000'], ['test_acc', 'accuracy on the 120 hidden points', '<code>model.score(X_test, y_test)</code>', 'k = 1: 101 / 120 = 0.842'], ['gap', 'training − test', 'printed with a sign (<code>:+.3f</code>)', 'k = 1: +0.158, k = 15: +0.013'], ['best', 'the k with the highest test accuracy', '<code>index(max(test_acc))</code>: the first one on a tie', 'k = 15 (0.883; k = 41 ties)']],
    vars_tg: [['2 features-um 0 / 1 label-um irukura 400 points', '<code>make_moons(400, noise=0.35, random_state=0)</code>'], ['280, 120 points', '<code>test_size=0.3</code>, stratified'], ['try panna vendiya k values', 'code-la ezhudhirukku, 1 (complex) to 251 (simple)'], ['280 training points-la accuracy', '<code>model.score(X_train, y_train)</code>'], ['120 olicha points-la accuracy', '<code>model.score(X_test, y_test)</code>'], ['training − test', 'sign-oda print (<code>:+.3f</code>)'], ['highest test accuracy k', '<code>index(max(test_acc))</code>: tie-na first'],],
    help: { problem: 'Read the printed table: where does the model overfit, where does it underfit, and which k is best? Count the correct test points for k = 1 and k = 15.',
      formulas: [[R`\text{gap}(k) = \text{acc}_{train}(k) - \text{acc}_{test}(k)`, L2s('big gap = overfitting; both low = underfitting', 'periya gap = overfitting; rendum low = underfitting')]],
      steps: [['Split sizes.', R`0.3 \times 400 = 120 \text{ test},\ 280 \text{ train}`], ['k = 1: each training point is its own neighbour.', R`\text{acc}_{train} = 1.000,\ \text{acc}_{test} = \tfrac{101}{120} = 0.842,\ \text{gap} = 0.158`], ['k = 3, 5: still a large gap.', R`0.100,\quad 0.061`], ['k = 15: high test accuracy, tiny gap.', R`\tfrac{106}{120} = 0.883,\quad \text{gap} = 0.013`], ['k = 251: almost every point votes.', R`0.736,\ 0.733:\ \text{both low (underfitting)}`]],
      answer: 'Overfitting at k = 1–5 (gap 0.06–0.16), underfitting at k ≥ 181 (accuracy below 0.78), best around k = 15–41 (test 0.883).',
      tg: { problem: 'Print aana table padinga: model enga overfit, enga underfit, endha k best? k = 1, k = 15-ku correct test points count pannunga.',
        steps: ['Split sizes.', 'k = 1: ovvoru training point-um adhukku adhe neighbour.', 'k = 3, 5: innum periya gap.', 'k = 15: high test accuracy, chinna gap.', 'k = 251: kittatthatta ella point-um vote.'],
        answer: 'k = 1–5-la overfitting (gap 0.06–0.16), k ≥ 181-la underfitting (accuracy 0.78-ku keezha), best k = 15–41 pakkam (test 0.883).' } } },

  { t: 'A fraud report for your own labels', kind: 'Data typed by the user',
    say: 'A bank analyst types the true labels and the model\'s labels for 20 card payments (1 = fraud). The program builds the confusion matrix, compares with the lazy "never fraud" model and warns about missed frauds. Change the input and run again: try a model that never says fraud.',
    say_tg: 'Oru bank analyst 20 card payments-ku unmai labels-um model labels-um type pannuraanga (1 = fraud). Program confusion matrix katti, "eppovum fraud illa" sombeiri model-oda compare panni, miss aana frauds pathi warn pannum. Input maathi thirumba run pannunga: fraud-e sollaadha model try pannunga.',
    input: '0 0 1 0 0 0 0 1 0 0 0 0 0 0 1 0 0 0 0 0\n0 0 1 0 1 0 0 0 0 0 0 0 0 0 1 0 0 1 0 0',
    code: `actual = [int(v) for v in input("actual labels (1 = fraud): ").split()]
predicted = [int(v) for v in input("predicted labels: ").split()]
n = len(actual)
tp = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 1)
fp = sum(1 for a, p in zip(actual, predicted) if a == 0 and p == 1)
fn = sum(1 for a, p in zip(actual, predicted) if a == 1 and p == 0)
tn = n - tp - fp - fn
print("payments:", n, " frauds:", tp + fn)
print("                predicted fraud  predicted ok")
print(f"actual fraud    {tp:15}  {fn:12}")
print(f"actual ok       {fp:15}  {tn:12}")

accuracy = (tp + tn) / n
lazy = (fp + tn) / n
precision = tp / (tp + fp) if tp + fp else 0.0
recall = tp / (tp + fn) if tp + fn else 0.0
f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
print(f"accuracy {accuracy:.3f}   lazy 'never fraud' accuracy {lazy:.3f}")
print(f"precision {precision:.3f}   recall {recall:.3f}   F1 {f1:.3f}")
if fn > 0:
    print("Warning:", fn, "fraud(s) missed. For fraud, recall matters most.")`,
    vars: [['actual, predicted', 'the two typed lines as lists of 0 / 1', '<code>[int(v) for v in input().split()]</code>', '20 labels each'], ['tp', 'frauds caught', 'count of pairs (1, 1)', 'payments 3 and 15 → 2'], ['fp', 'good payments blocked', 'count of pairs (0, 1)', 'payments 5 and 18 → 2'], ['fn', 'frauds missed', 'count of pairs (1, 0)', 'payment 8 → 1'], ['tn', 'good payments passed', 'n − tp − fp − fn', '20 − 5 = 15'], ['lazy', 'accuracy of "never fraud"', 'all actual 0 rows are right: (fp + tn) / n', '17 / 20 = 0.85'], ['recall', 'share of frauds caught', 'tp / (tp + fn)', '2 / 3 = 0.667']],
    vars_tg: [['type panna rendu lines, 0 / 1 lists-aa', '<code>[int(v) for v in input().split()]</code>'], ['pidicha frauds', '(1, 1) pairs count'], ['block aana nalla payments', '(0, 1) pairs count'], ['miss aana frauds', '(1, 0) pairs count'], ['pass aana nalla payments', 'n − tp − fp − fn'], ['"eppovum fraud illa" accuracy', 'ella unmai 0 rows-um correct: (fp + tn) / n'], ['pidicha frauds pangu', 'tp / (tp + fn)']],
    help: { problem: '20 payments, 3 frauds. The model flags payments 3, 5, 15 and 18. Find the confusion matrix, accuracy, the lazy accuracy, precision, recall and F1.',
      formulas: [[R`\text{lazy} = \tfrac{FP + TN}{n},\quad R = \tfrac{TP}{TP + FN}`, L2s('"never fraud" is right on every actual 0', '"eppovum fraud illa" ella unmai 0-laiyum correct')]],
      steps: [['Pairs (1, 1): payments 3 and 15.', R`TP = 2`], ['Pairs (0, 1): payments 5 and 18. Pairs (1, 0): payment 8.', R`FP = 2,\quad FN = 1`], ['The rest.', R`TN = 20 - 2 - 2 - 1 = 15`], ['Accuracy and the lazy model.', R`\tfrac{2 + 15}{20} = 0.85,\quad \tfrac{2 + 15}{20} = 0.85`], ['Precision, recall, F1.', R`P = \tfrac{2}{4} = 0.5,\ R = \tfrac{2}{3} = 0.667,\ F_1 = \tfrac{4}{4 + 2 + 1} = 0.571`]],
      answer: 'Accuracy 0.850 is exactly the lazy accuracy 0.850: accuracy cannot see that the model catches 2 of 3 frauds. Precision 0.5, recall 0.667, F1 0.571, and 1 fraud is missed.',
      tg: { problem: '20 payments, 3 frauds. Model payments 3, 5, 15, 18-a flag pannudhu. Confusion matrix, accuracy, lazy accuracy, precision, recall, F1 kandupidinga.',
        steps: ['(1, 1) pairs: payments 3, 15.', '(0, 1) pairs: payments 5, 18. (1, 0) pairs: payment 8.', 'Meedhi.', 'Accuracy, sombeiri model.', 'Precision, recall, F1.'],
        answer: 'Accuracy 0.850 sariyaa lazy accuracy 0.850: model 3-la 2 frauds pidikkiradhu accuracy-ku theriyaadhu. Precision 0.5, recall 0.667, F1 0.571, 1 fraud miss.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `y_true = [1, 0, 1, 1, 0]
y_pred = [1, 1, 0, 1, 0]
right = 0
for t, p in zip(y_true, y_pred):
    if t == p:
        right += 1
print(right, right / len(y_true))`, opts: ['3 0.6', '2 0.4', '3 60'], ans: '3 0.6',
    why: 'Positions 1, 4 and 5 agree (1 = 1, 1 = 1, 0 = 0), so right = 3 and the accuracy is 3 / 5 = 0.6. Python prints a share, not a percentage.',
    why_tg: 'Positions 1, 4, 5 othukkudhu (1 = 1, 1 = 1, 0 = 0), so right = 3, accuracy 3 / 5 = 0.6. Python share-a print pannum, percentage illa.' },
  { lv: 'a', code: `from sklearn.metrics import confusion_matrix
y_true = [1, 1, 1, 0, 0, 0]
y_pred = [1, 1, 1, 1, 0, 0]
print(confusion_matrix(y_true, y_pred).ravel())`, opts: ['[2 1 0 3]', '[3 0 1 2]', '[3 1 0 2]'], ans: '[2 1 0 3]',
    why: 'TP 3, FP 1, FN 0, TN 2. scikit-learn sorts the labels (0 first), so the matrix is [[TN, FP], [FN, TP]] = [[2, 1], [0, 3]], and ravel reads it row by row: TN, FP, FN, TP. The textbook order (TP first) is a trap.',
    why_tg: 'TP 3, FP 1, FN 0, TN 2. scikit-learn labels-a sort pannum (0 first), so matrix [[TN, FP], [FN, TP]] = [[2, 1], [0, 3]], ravel row by row padikkum: TN, FP, FN, TP. Textbook order (TP first) oru trap.' },
  { lv: 'b', code: `y_train = ["ham", "spam", "ham", "ham"]
y_test = ["ham", "ham", "spam", "ham", "spam"]
majority = max(set(y_train), key=y_train.count)
correct = sum(1 for y in y_test if y == majority)
print(majority, correct / len(y_test))`, opts: ['ham 0.6', 'ham 0.75', 'spam 0.4'], ans: 'ham 0.6',
    why: 'The baseline learns one thing from the training labels: "ham" (3 of 4). On the test set it is right on the 3 "ham" emails out of 5: 0.6. 0.75 is the share of ham in the training set, not a test score.',
    why_tg: 'Baseline training labels-la irundhu oru vishayam kathukkum: "ham" (4-la 3). Test set-la 5-la 3 "ham" emails-la correct: 0.6. 0.75 training set-la ham share, test score illa.' },
  { lv: 'a', code: `from sklearn.model_selection import train_test_split
train, test = train_test_split(list(range(10)), test_size=0.25, random_state=0)
print(len(train), len(test))`, opts: ['7 3', '8 2', '7.5 2.5'], ans: '7 3',
    why: 'The test size is rounded <b>up</b>: ⌈0.25 × 10⌉ = ⌈2.5⌉ = 3, so 3 test rows and 7 training rows. Row counts are always whole numbers.',
    why_tg: 'Test size <b>mela</b> round aagum: ⌈0.25 × 10⌉ = ⌈2.5⌉ = 3, so 3 test rows, 7 training rows. Rows ennikkai eppovum muzhu number.' },
  { lv: 'b', code: `precision, recall = 1.0, 0.25
f1 = 2 * precision * recall / (precision + recall)
print(f1, (precision + recall) / 2)`, opts: ['0.4 0.625', '0.625 0.4', '0.25 0.625'], ans: '0.4 0.625',
    why: 'F1 = 2(1.0)(0.25) / 1.25 = 0.5 / 1.25 = 0.4. The plain average is 0.625. F1 (a harmonic mean) stays close to the weaker score, so a model that catches only 1 in 4 cannot hide behind perfect precision.',
    why_tg: 'F1 = 2(1.0)(0.25) / 1.25 = 0.5 / 1.25 = 0.4. Saadhaarana average 0.625. F1 (harmonic mean) weak score pakkathula irukkum, so 4-la 1 mattum pidikkura model perfect precision pinnaadi olinja mudiyaadhu.' },
];

const NUMERIC = [
  { lv: 'b', q: 'A spam filter is tested on 50 emails and gets 44 right. What is its <b>error rate</b>?', ans: 0.12, tol: 0.001, unit: '', hint: 'Error rate = wrong ÷ total = 1 − accuracy.',
    trap: v => Math.abs(v - 0.88) < 0.005 ? '0.88 is the accuracy (44 / 50). The error rate is the wrong share.' : Math.abs(v - 6) < 0.01 ? '6 is the number of wrong emails. Divide by 50.' : Math.abs(v - 12) < 0.01 ? 'Give a share (0 to 1), not a percentage.' : '',
    steps: [['Wrong answers.', R`50 - 44 = 6`], ['Divide by the total.', R`\text{Err} = \tfrac{6}{50} = 0.12 = 1 - 0.88`]], answer: '0.12',
    tg: { q: 'Oru spam filter 50 emails-la test aagi 44 correct. Adhoda <b>error rate</b> enna?', hint: 'Error rate = thappu ÷ mottham = 1 − accuracy.', steps: ['Thappu answers.', 'Mottham-aal divide.'], answer: '0.12', trap: '0.88 accuracy; 6 thappu emails ennikkai. 50-aal divide panni share-aa kudunga.' } },
  { lv: 'b', q: 'A fraud model blocks 24 payments. 18 of them really are frauds. What is its <b>precision</b>?', ans: 0.75, tol: 0.001, unit: '', hint: 'Precision looks only at the payments the model called fraud.',
    trap: v => Math.abs(v - 0.25) < 0.005 ? '0.25 is the share of false alarms (6 / 24). Precision is the share that is right.' : Math.abs(v - 18) < 0.01 ? 'Divide TP by all the blocked payments.' : '',
    steps: [['TP and FP.', R`TP = 18,\quad FP = 24 - 18 = 6`], ['Precision.', R`P = \tfrac{18}{18 + 6} = 0.75`]], answer: '0.75',
    tg: { q: 'Oru fraud model 24 payments-a block pannudhu. Adhula 18 unmaiyaave fraud. Adhoda <b>precision</b> enna?', hint: 'Precision model fraud nu sonna payments-a mattum paakkum.', steps: ['TP, FP.', 'Precision.'], answer: '0.75', trap: '0.25 poi alarms share (6 / 24); precision correct aana share.' } },
  { lv: 'b', q: 'A disease test has precision 0.75 and recall 0.9. What is its <b>F1 score</b>? (4 decimals)', ans: 0.8182, tol: 0.0006, unit: '', hint: 'F1 = 2PR / (P + R), not the plain average.',
    trap: v => Math.abs(v - 0.825) < 0.001 ? '0.825 is the plain average. F1 is the harmonic mean: 2PR / (P + R).' : '',
    steps: [['Top.', R`2PR = 2(0.75)(0.9) = 1.35`], ['Bottom.', R`P + R = 1.65`], ['Divide.', R`F_1 = \tfrac{1.35}{1.65} = 0.8182`]], answer: '0.8182',
    tg: { q: 'Oru disease test-ku precision 0.75, recall 0.9. Adhoda <b>F1 score</b> enna? (4 decimals)', hint: 'F1 = 2PR / (P + R), saadhaarana average illa.', steps: ['Mela.', 'Keezha.', 'Divide.'], answer: '0.8182', trap: '0.825 saadhaarana average. F1 = 2PR / (P + R).' } },
  { lv: 'b', q: 'Out of 1000 card payments, 8 are frauds. What accuracy does the lazy model "never fraud" get?', ans: 0.992, tol: 0.0005, unit: '', hint: 'It is right on every payment that is not a fraud.',
    trap: v => Math.abs(v - 0.008) < 0.0005 ? '0.008 is the share of frauds. The lazy model is right on the other 992.' : Math.abs(v - 99.2) < 0.05 ? 'Give a share (0 to 1).' : '',
    steps: [['Right answers: all non-frauds.', R`1000 - 8 = 992`], ['Accuracy.', R`\tfrac{992}{1000} = 0.992,\ \text{recall} = \tfrac{0}{8} = 0`]], answer: '0.992 (with recall 0)',
    tg: { q: '1000 card payments-la 8 frauds. "Eppovum fraud illa" sombeiri model evlo accuracy vaangum?', hint: 'Fraud illaadha ovvoru payment-laiyum adhu correct.', steps: ['Correct answers: ella non-frauds.', 'Accuracy.'], answer: '0.992 (recall 0)', trap: '0.008 frauds share; sombeiri model matha 992-la correct.' } },
  { lv: 'a', q: 'A rent model makes the errors 3, −1, 2 and −4 (thousand ₹) on four flats. What is its <b>RMSE</b>? (4 decimals)', ans: 2.7386, tol: 0.001, unit: 'thousand ₹', hint: 'Square, average, then square root.',
    trap: v => Math.abs(v - 7.5) < 0.01 ? '7.5 is the MSE. Take the square root.' : Math.abs(v - 2.5) < 0.01 ? '2.5 is the MAE (average of the sizes). RMSE squares the errors first.' : Math.abs(v) < 0.01 ? 'The errors cancel when you add them with signs. Square them first.' : '',
    steps: [['Squares.', R`9,\ 1,\ 4,\ 16`], ['MSE.', R`\tfrac{9 + 1 + 4 + 16}{4} = \tfrac{30}{4} = 7.5`], ['RMSE.', R`\sqrt{7.5} = 2.7386`]], answer: '2.7386 thousand ₹',
    tg: { q: 'Oru rent model naalu flats-la 3, −1, 2, −4 (aayiram ₹) errors pannudhu. Adhoda <b>RMSE</b> enna? (4 decimals)', hint: 'Square, average, appuram square root.', steps: ['Squares.', 'MSE.', 'RMSE.'], answer: '2.7386 aayiram ₹', trap: '7.5 MSE (root edunga); 2.5 MAE; 0 signs-oda add panna errors cancel aagudhu.' } },
  { lv: 'a', q: '<code>KFold(n_splits=5)</code> splits 47 rows. How many rows are in the <b>first</b> test fold?', ans: 10, tol: 0, unit: 'rows', hint: 'q = ⌊47 / 5⌋, r = 47 mod 5. The first r folds get one extra row.',
    trap: v => Math.abs(v - 9.4) < 0.01 ? 'Folds hold whole rows. 47 = 5 × 9 + 2: two folds get 10, three get 9.' : Math.abs(v - 9) < 0.01 ? '9 is the size of the last three folds. The first r = 2 folds get one extra row.' : '',
    steps: [['Divide with remainder.', R`47 = 5 \times 9 + 2:\ q = 9,\ r = 2`], ['The first r folds get q + 1.', R`10,\ 10,\ 9,\ 9,\ 9\ (\text{sum } 47)`]], answer: '10 rows',
    tg: { q: '<code>KFold(n_splits=5)</code> 47 rows-a split pannudhu. <b>First</b> test fold-la evlo rows?', hint: 'q = ⌊47 / 5⌋, r = 47 mod 5. Modhal r folds-ku oru row extra.', steps: ['Meedhi-oda divide.', 'Modhal r folds-ku q + 1.'], answer: '10 rows', trap: 'Folds-la muzhu rows; 47 = 5 × 9 + 2: rendu folds-ku 10, moonu-ku 9.' } },
];

const FILL = [
  { lv: 'b', t: 'Every metric from one confusion matrix', q: 'A diabetes screening test on 200 people gives TP = 40, FN = 10, FP = 20, TN = 130. Find the accuracy, precision, recall, F1 and specificity, box by box.',
    steps: [{ l: 'Accuracy:', pre: R`\tfrac{40 + 130}{200} =`, ans: 0.85, tol: 0.001, hint: '170 ÷ 200.' },
      { l: 'Precision:', pre: R`\tfrac{40}{40 + 20} =`, ans: 0.6667, tol: 0.001, hint: '40 ÷ 60.' },
      { l: 'Recall:', pre: R`\tfrac{40}{40 + 10} =`, ans: 0.8, tol: 0.001, hint: '40 ÷ 50.' },
      { l: 'F1:', pre: R`\tfrac{2 \times 40}{2 \times 40 + 20 + 10} =`, ans: 0.7273, tol: 0.001, hint: '80 ÷ 110.' },
      { l: 'Specificity:', pre: R`\tfrac{130}{130 + 20} =`, ans: 0.8667, tol: 0.001, hint: '130 ÷ 150.' }],
    answer: 'Accuracy 0.85, precision 0.6667, recall 0.8, F1 0.7273, specificity 0.8667.',
    tg: { t: 'Oru confusion matrix-la irundhu ella metrics-um', q: '200 per mela oru diabetes screening test: TP = 40, FN = 10, FP = 20, TN = 130. Accuracy, precision, recall, F1, specificity box by box kandupidinga.',
      steps: ['Accuracy:', 'Precision:', 'Recall:', 'F1:', 'Specificity:'], hints: ['170 ÷ 200.', '40 ÷ 60.', '40 ÷ 50.', '80 ÷ 110.', '130 ÷ 150.'], answer: 'Accuracy 0.85, precision 0.6667, recall 0.8, F1 0.7273, specificity 0.8667.' } },
  { lv: 'a', t: 'High accuracy, low precision: a rare disease', q: '1000 people are screened; 20 have the disease. The model gives TP = 15, FN = 5, FP = 45, TN = 935. Compare it with the lazy baseline, then find recall, precision and F1.',
    steps: [{ l: 'Baseline accuracy ("nobody is sick"):', pre: R`\tfrac{980}{1000} =`, ans: 0.98, tol: 0.001, hint: 'The lazy model is right on the 980 healthy people.' },
      { l: 'Model accuracy:', pre: R`\tfrac{15 + 935}{1000} =`, ans: 0.95, tol: 0.001, hint: '950 ÷ 1000: lower than the baseline!' },
      { l: 'Recall:', pre: R`\tfrac{15}{15 + 5} =`, ans: 0.75, tol: 0.001, hint: '15 of the 20 sick are caught.' },
      { l: 'Precision:', pre: R`\tfrac{15}{15 + 45} =`, ans: 0.25, tol: 0.001, hint: '15 ÷ 60.' },
      { l: 'F1:', pre: R`\tfrac{2 \times 15}{2 \times 15 + 45 + 5} =`, ans: 0.375, tol: 0.001, hint: '30 ÷ 80.' }],
    answer: 'Baseline 0.98 > model 0.95, yet the model catches 15 of 20 sick people (recall 0.75) while the baseline catches none. Precision 0.25 and F1 0.375 show the cost: 3 false alarms per real case.',
    tg: { t: 'Accuracy high, precision low: rare noi', q: '1000 per screen aanaanga; 20 perukku noi. Model: TP = 15, FN = 5, FP = 45, TN = 935. Sombeiri baseline-oda compare panni, recall, precision, F1 kandupidinga.',
      steps: ['Baseline accuracy ("yaarukkum noi illa"):', 'Model accuracy:', 'Recall:', 'Precision:', 'F1:'], hints: ['980 healthy per-la sombeiri model correct.', '950 ÷ 1000: baseline-a vida kammi!', '20 sick-la 15 pidichom.', '15 ÷ 60.', '30 ÷ 80.'], answer: 'Baseline 0.98 > model 0.95, aana model 20-la 15 sick-a pidikkudhu (recall 0.75), baseline yaaraiyum pidikkala. Precision 0.25, F1 0.375: oru real case-ku 3 poi alarms.' } },
  { lv: 'b', t: 'MAE, MSE and RMSE of four rent predictions', q: 'Actual rents (thousand ₹): 20, 35, 50, 28. Predicted: 24, 30, 53, 28. Find the MAE, MSE and RMSE.',
    steps: [{ l: 'Sum of absolute errors:', pre: R`|4| + |-5| + |3| + |0| =`, ans: 12, tol: 0, hint: 'Errors = predicted − actual = 4, −5, 3, 0.' },
      { l: 'MAE:', pre: R`\tfrac{12}{4} =`, ans: 3, tol: 0.001, hint: 'Divide by n = 4.' },
      { l: 'Sum of squared errors:', pre: R`16 + 25 + 9 + 0 =`, ans: 50, tol: 0, hint: 'Square each error.' },
      { l: 'MSE:', pre: R`\tfrac{50}{4} =`, ans: 12.5, tol: 0.001, hint: 'Divide by n = 4.' },
      { l: 'RMSE:', pre: R`\sqrt{12.5} =`, ans: 3.5355, tol: 0.001, hint: 'Square root of the MSE.' }],
    answer: 'MAE 3, MSE 12.5, RMSE 3.5355 thousand ₹ (RMSE ≥ MAE always).',
    tg: { t: 'Naalu rent predictions-oda MAE, MSE, RMSE', q: 'Unmai rents (aayiram ₹): 20, 35, 50, 28. Predict: 24, 30, 53, 28. MAE, MSE, RMSE kandupidinga.',
      steps: ['Absolute errors sum:', 'MAE:', 'Squared errors sum:', 'MSE:', 'RMSE:'], hints: ['Errors = predict − unmai = 4, −5, 3, 0.', 'n = 4-aal divide.', 'Ovvoru error-aiyum square.', 'n = 4-aal divide.', 'MSE-oda square root.'], answer: 'MAE 3, MSE 12.5, RMSE 3.5355 aayiram ₹ (eppovum RMSE ≥ MAE).' } },
];

/* ---------- Try it yourself ---------- */
const PJ_T = "['spam','ham','ham','spam','ham','spam','ham','ham','ham','spam']", PJ_P = "['spam','ham','spam','spam','ham','ham','ham','ham','ham','ham']";
const PJ_A = `evaluation_report(${PJ_T}, ${PJ_P}, 'spam')`;
const PJ_YT = '[1,1,0,1,0,0,1,0,1,1,0,0,0,1,0]', PJ_YP = '[1,0,0,1,1,0,1,0,0,1,1,0,0,1,0]';
const TRYIT = [
  { label: 'Basic', title: 'Your own train_test_split', story: 'Before using the library, write the split yourself so you know exactly what it does: copy, shuffle with a seed, cut.',
    task: 'Complete <code>split(rows, test_share, seed)</code>. It returns <code>(train, test)</code>: shuffle a <b>copy</b> of the rows with <code>random.Random(seed)</code>, take <code>n_test = math.ceil(test_share × len(rows))</code> rows for the test set (the first ones after the shuffle) and the rest for training. The caller\'s list must not change. The checks try other sizes and seeds.',
    starter: `import math
import random

def split(rows, test_share, seed):
    # 1. copy the rows   2. shuffle the copy with random.Random(seed)
    # 3. n_test = math.ceil(test_share * len(rows))   4. return (train, test)
    return rows, []

train, test = split(list(range(10)), 0.3, 42)
print("train:", train)
print("test: ", test)`, input: '',
    tests: [['10 rows, 0.3 → 7 training and 3 test rows', "isinstance(split(list(range(10)), 0.3, 42), tuple) and len(split(list(range(10)), 0.3, 42)[0]) == 7 and len(split(list(range(10)), 0.3, 42)[1]) == 3"],
      ['n_test is rounded up: 10 rows, 0.25 → 3 test rows', "isinstance(split(list(range(10)), 0.25, 0), tuple) and len(split(list(range(10)), 0.25, 0)[1]) == 3"],
      ['every row is used exactly once', "isinstance(split(list(range(20)), 0.25, 1), tuple) and sorted(split(list(range(20)), 0.25, 1)[0] + split(list(range(20)), 0.25, 1)[1]) == list(range(20))"],
      ['the same seed gives the same split', "split(list(range(30)), 0.2, 7) == split(list(range(30)), 0.2, 7)"],
      ['the rows are shuffled, not just cut', "isinstance(split(list(range(30)), 0.2, 7), tuple) and split(list(range(30)), 0.2, 7)[1] not in (list(range(6)), list(range(24, 30)))"],
      ['the caller\'s list is not changed', "(lambda r: (split(r, 0.3, 3), r == list(range(10)))[1])(list(range(10)))"]],
    hint: 'rows = list(rows) makes a copy; random.Random(seed).shuffle(rows); n_test = math.ceil(test_share * len(rows)); return rows[n_test:], rows[:n_test].',
    sol: `import math
import random

def split(rows, test_share, seed):
    rows = list(rows)                      # a copy: never change the caller's list
    random.Random(seed).shuffle(rows)      # the same seed gives the same order
    n_test = math.ceil(test_share * len(rows))
    return rows[n_test:], rows[:n_test]

train, test = split(list(range(10)), 0.3, 42)
print("train:", train)
print("test: ", test)`,
    tg: { story: 'Library use panradhukku munnaadi split-a neengale ezhudhunga, appo adhu sariyaa enna pannudhu nu theriyum: copy, seed-oda shuffle, cut.', task: '<code>split(rows, test_share, seed)</code>-a complete pannunga. <code>(train, test)</code> return pannanum: rows-oda oru <b>copy</b>-a <code>random.Random(seed)</code>-aal shuffle panni, <code>n_test = math.ceil(test_share × len(rows))</code> rows test set-ku (shuffle-ku appuram modhal rows), meedhi training-ku. Call pannavanga list maara koodaadhu. Checks vera sizes, seeds-oda try pannum.', plan: 'rows = list(rows) → random.Random(seed).shuffle(rows) → n_test = math.ceil(...) → return rows[n_test:], rows[:n_test].', hint: 'rows = list(rows) copy pannum; random.Random(seed).shuffle(rows); n_test = math.ceil(test_share * len(rows)); return rows[n_test:], rows[:n_test].' } },

  { label: 'Basic', title: 'Accuracy and error rate', story: 'Ravi\'s 1-NN model answered for 5 new students: Fail, Pass, Fail, Pass, Pass. The truth was Fail, Fail, Pass, Pass, Pass.',
    task: 'Complete <code>accuracy(y_true, y_pred)</code>: the share of positions where the two lists agree. Print the accuracy and the error rate (1 − accuracy) for Ravi\'s students. The checks use other lists too, with numbers and with words.',
    starter: `def accuracy(y_true, y_pred):
    # count the positions where y_true and y_pred agree, then divide by the length
    return 0.0

truth = ["F", "F", "P", "P", "P"]
pred = ["F", "P", "F", "P", "P"]
acc = accuracy(truth, pred)
print("accuracy:", acc, " error rate:", round(1 - acc, 4))`, input: '',
    tests: [['Ravi\'s 5 students → 0.6', "isinstance(accuracy(['F', 'F', 'P', 'P', 'P'], ['F', 'P', 'F', 'P', 'P']), (int, float)) and abs(accuracy(['F', 'F', 'P', 'P', 'P'], ['F', 'P', 'F', 'P', 'P']) - 0.6) < 1e-9"],
      ['all right → 1.0', "isinstance(accuracy([1, 0, 1, 1], [1, 0, 1, 1]), (int, float)) and accuracy([1, 0, 1, 1], [1, 0, 1, 1]) == 1"],
      ['2 of 3 right → 0.6667', "isinstance(accuracy([0, 0, 1], [0, 1, 1]), (int, float)) and abs(accuracy([0, 0, 1], [0, 1, 1]) - 2 / 3) < 1e-9"],
      ['prints the error rate 0.4', /error rate:\s*0\.4\b/]],
    hint: 'right = sum(1 for t, p in zip(y_true, y_pred) if t == p); return right / len(y_true).',
    sol: `def accuracy(y_true, y_pred):
    right = 0
    for t, p in zip(y_true, y_pred):
        if t == p:
            right += 1
    return right / len(y_true)

truth = ["F", "F", "P", "P", "P"]
pred = ["F", "P", "F", "P", "P"]
acc = accuracy(truth, pred)
print("accuracy:", acc, " error rate:", round(1 - acc, 4))`,
    tg: { story: 'Ravi-oda 1-NN model 5 pudhu students-ku sonnadhu: Fail, Pass, Fail, Pass, Pass. Unmai: Fail, Fail, Pass, Pass, Pass.', task: '<code>accuracy(y_true, y_pred)</code>-a complete pannunga: rendu lists othukkura positions-oda share. Ravi students-ku accuracy-um error rate-um (1 − accuracy) print pannunga. Checks vera lists-oda-um (numbers, words) call pannum.', plan: 'right = 0 → zip(y_true, y_pred) mela loop → t == p-na right += 1 → return right / len(y_true).', hint: 'right = sum(1 for t, p in zip(y_true, y_pred) if t == p); return right / len(y_true).' } },

  { label: 'Basic', title: 'Count the confusion matrix', story: 'The heart of every metric is four counts. scikit-learn gives them with confusion_matrix; here you count them yourself.',
    task: 'Complete <code>confusion(y_true, y_pred)</code> for 0 / 1 labels. It returns the tuple <code>(tp, fp, fn, tn)</code>. For the 12 patients of the slides it must give (4, 2, 1, 5). The checks use other lists too.',
    starter: `def confusion(y_true, y_pred):
    tp = fp = fn = tn = 0
    # loop over the pairs (t, p) and add 1 to the right counter
    return tp, fp, fn, tn

y_true = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0]
y_pred = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0]
print(confusion(y_true, y_pred))`, input: '',
    tests: [['the 12 patients → (4, 2, 1, 5)', "confusion([1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0], [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0]) == (4, 2, 1, 5)"],
      ['one of each → (1, 1, 1, 1)', "confusion([1, 1, 0, 0], [0, 1, 1, 0]) == (1, 1, 1, 1)"],
      ['no positives at all → (0, 0, 0, 3)', "confusion([0, 0, 0], [0, 0, 0]) == (0, 0, 0, 3)"],
      ['[1, 0, 1, 0, 1] vs [0, 0, 0, 1, 1] → (1, 1, 2, 1)', "confusion([1, 0, 1, 0, 1], [0, 0, 0, 1, 1]) == (1, 1, 2, 1)"]],
    hint: 'for t, p in zip(y_true, y_pred): if t == 1 and p == 1: tp += 1 / elif t == 0 and p == 1: fp += 1 / elif t == 1 and p == 0: fn += 1 / else: tn += 1.',
    sol: `def confusion(y_true, y_pred):
    tp = fp = fn = tn = 0
    for t, p in zip(y_true, y_pred):
        if t == 1 and p == 1:
            tp += 1
        elif t == 0 and p == 1:
            fp += 1
        elif t == 1 and p == 0:
            fn += 1
        else:
            tn += 1
    return tp, fp, fn, tn

y_true = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0]
y_pred = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0]
print(confusion(y_true, y_pred))`,
    tg: { story: 'Ovvoru metric-oda idhayam naalu counts. scikit-learn confusion_matrix-aal kudukkum; inga neengale count pannunga.', task: '0 / 1 labels-ku <code>confusion(y_true, y_pred)</code>-a complete pannunga. <code>(tp, fp, fn, tn)</code> tuple return pannanum. Slides-oda 12 patients-ku (4, 2, 1, 5) varanum. Checks vera lists-um use pannum.', plan: 'Naalu counters 0 → zip mela loop → if / elif-la sariyaana counter-ku + 1 → return tp, fp, fn, tn.', hint: 'for t, p in zip(y_true, y_pred): t == 1 and p == 1 → tp; t == 0 and p == 1 → fp; t == 1 and p == 0 → fn; illana tn.' } },

  { label: 'Challenge', title: 'Precision, recall and F1 with guards', story: 'A model that never says "fraud" has TP + FP = 0, and a plain division crashes the whole report. scikit-learn reports 0 in that case (zero_division=0); do the same.',
    task: 'The starter has two wrong formulas and no guards. Fix <code>precision_recall_f1(tp, fp, fn)</code> so it returns <code>(precision, recall, f1)</code>, and returns 0.0 for any part whose bottom is 0 instead of crashing.',
    starter: `def precision_recall_f1(tp, fp, fn):
    precision = tp / (tp + fp)
    recall = tp / (tp + fp)          # check this line!
    f1 = (precision + recall) / 2    # is this the F1 formula?
    return precision, recall, f1

print(precision_recall_f1(4, 2, 1))`, input: '',
    tests: [['(4, 2, 1) → (0.6667, 0.8, 0.7273)', "(lambda r: isinstance(r, tuple) and len(r) == 3 and abs(r[0] - 2 / 3) < 1e-6 and abs(r[1] - 0.8) < 1e-6 and abs(r[2] - 8 / 11) < 1e-6)(precision_recall_f1(4, 2, 1))"],
      ['(3, 1, 0) → (0.75, 1.0, 0.8571)', "(lambda r: isinstance(r, tuple) and len(r) == 3 and abs(r[0] - 0.75) < 1e-6 and abs(r[1] - 1) < 1e-6 and abs(r[2] - 6 / 7) < 1e-6)(precision_recall_f1(3, 1, 0))"],
      ['never says Yes: (0, 0, 5) → (0.0, 0.0, 0.0), no crash', "precision_recall_f1(0, 0, 5) == (0.0, 0.0, 0.0)"],
      ['perfect: (10, 0, 0) → (1.0, 1.0, 1.0)', "precision_recall_f1(10, 0, 0) == (1.0, 1.0, 1.0)"]],
    hint: 'precision = tp / (tp + fp) if tp + fp else 0.0; recall divides by tp + fn; f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0.',
    sol: `def precision_recall_f1(tp, fp, fn):
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return precision, recall, f1

print(precision_recall_f1(4, 2, 1))
print(precision_recall_f1(0, 0, 5))`,
    tg: { story: '"Fraud" nu sollave sollaadha model-ku TP + FP = 0, saadhaarana division full report-aiyum crash pannum. Appo scikit-learn 0 nu sollum (zero_division=0); neengalum adhe pannunga.', task: 'Starter-la rendu thappu formulas, guards illa. <code>precision_recall_f1(tp, fp, fn)</code>-a fix pannunga: <code>(precision, recall, f1)</code> return pannanum, keezha 0 irukura part-ku crash aagaama 0.0 return pannanum.', plan: 'Recall line-la fp → fn → F1-a 2PR / (P + R) aakkunga → ovvoru division-kkum "if bottom else 0.0" podunga.', hint: 'precision = tp / (tp + fp) if tp + fp else 0.0; recall tp + fn-aal divide; f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0.' } },

  { label: 'Basic', title: 'The baseline every model must beat', story: 'Before you are proud of 92%, ask: what does a lazy model get? It learns only the commonest label of the TRAINING set and always says that.',
    task: 'The starter has one bug: it looks at the wrong list. Fix <code>baseline_accuracy(y_train, y_test)</code> so the majority label comes from <code>y_train</code> and the accuracy is measured on <code>y_test</code>.',
    starter: `def baseline_accuracy(y_train, y_test):
    # the lazy model learns ONE thing from the training labels: the commonest label
    majority = max(set(y_test), key=y_test.count)     # bug: which list should this be?
    right = sum(1 for y in y_test if y == majority)
    return right / len(y_test)

print(baseline_accuracy(["P", "P", "F", "P"], ["P", "F", "F", "P", "P"]))`, input: '',
    tests: [['Ravi-style data → 0.6', "isinstance(baseline_accuracy(['P', 'P', 'F', 'P'], ['P', 'F', 'F', 'P', 'P']), (int, float)) and abs(baseline_accuracy(['P', 'P', 'F', 'P'], ['P', 'F', 'F', 'P', 'P']) - 0.6) < 1e-9"],
      ['95 / 5 training labels → 0.95 on a 19 / 1 test set', "isinstance(baseline_accuracy([0] * 95 + [1] * 5, [0] * 19 + [1]), (int, float)) and abs(baseline_accuracy([0] * 95 + [1] * 5, [0] * 19 + [1]) - 0.95) < 1e-9"],
      ['the majority comes from the TRAINING labels: → 0.25', "isinstance(baseline_accuracy(['a', 'a', 'b'], ['b', 'b', 'b', 'a']), (int, float)) and abs(baseline_accuracy(['a', 'a', 'b'], ['b', 'b', 'b', 'a']) - 0.25) < 1e-9"]],
    hint: 'majority = max(set(y_train), key=y_train.count). The test labels are only used for scoring, never for learning.',
    sol: `def baseline_accuracy(y_train, y_test):
    majority = max(set(y_train), key=y_train.count)   # learnt from the training labels only
    right = sum(1 for y in y_test if y == majority)
    return right / len(y_test)

print(baseline_accuracy(["P", "P", "F", "P"], ["P", "F", "F", "P", "P"]))`,
    tg: { story: '92%-ku perumai padradhukku munnaadi kelunga: sombeiri model evlo vaangum? Adhu TRAINING set-oda adhigama vara label-a mattum kathukkittu eppovum adhaye sollum.', task: 'Starter-la oru bug: thappaana list-a paakkudhu. <code>baseline_accuracy(y_train, y_test)</code>-a fix pannunga: majority label <code>y_train</code>-la irundhu varanum, accuracy <code>y_test</code>-la measure aaganum.', plan: 'majority line-la y_test → y_train (rendu idathulayum) → matha lines appadiye.', hint: 'majority = max(set(y_train), key=y_train.count). Test labels score panna mattum, kathukka illa.' } },

  { label: 'Challenge', title: 'The k-fold index plan', story: 'KFold(n_splits=k) cuts rows 0 … n − 1, in order, into k folds; when n is not a multiple of k the first folds get one extra row. The starter loses rows.',
    task: 'Fix <code>kfold_indices(n, k)</code> so it returns a list of k lists: the test rows of each round, exactly as <code>KFold(n_splits=k)</code> without shuffle. Every row must appear in exactly one fold.',
    starter: `def kfold_indices(n, k):
    size = n // k
    return [list(range(j * size, (j + 1) * size)) for j in range(k)]

for fold in kfold_indices(10, 3):
    print(fold)`, input: '',
    tests: [['(10, 5) → five folds of 2', "kfold_indices(10, 5) == [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]"],
      ['(10, 3) → 4, 3, 3 rows', "kfold_indices(10, 3) == [[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]]"],
      ['(7, 3) → 3, 2, 2 rows', "kfold_indices(7, 3) == [[0, 1, 2], [3, 4], [5, 6]]"],
      ['(11, 4) → 3, 3, 3, 2 rows', "kfold_indices(11, 4) == [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10]]"]],
    hint: 'q, r = divmod(n, k); fold j has q + 1 rows if j < r else q; keep a running start index.',
    sol: `def kfold_indices(n, k):
    q, r = divmod(n, k)
    folds, start = [], 0
    for j in range(k):
        size = q + 1 if j < r else q
        folds.append(list(range(start, start + size)))
        start += size
    return folds

for fold in kfold_indices(10, 3):
    print(fold)`,
    tg: { story: 'KFold(n_splits=k) rows 0 … n − 1-a order-la k folds-aa cut pannum; n k-oda multiple illainaa modhal folds-ku oru row extra. Starter rows-a tholaikkudhu.', task: '<code>kfold_indices(n, k)</code>-a fix pannunga: k lists-oda list return pannanum, ovvoru round-oda test rows, shuffle illaadha <code>KFold(n_splits=k)</code> maadhiriye. Ovvoru row-um sariyaa oru fold-la varanum.', plan: 'q, r = divmod(n, k) → start = 0 → j = 0 … k − 1: size = q + 1 (j < r) illa q → range(start, start + size) append → start += size.', hint: 'q, r = divmod(n, k); j < r-na fold j-la q + 1 rows, illana q; oru running start index vechukkunga.' } },

  { label: 'Real-world', title: 'How many rupees off? MAE, MSE, RMSE', story: 'A Chennai rental website predicts flat rents (thousand ₹ per month). The manager types the real rents on one line and the predicted rents on the next.',
    task: 'Read the two lines, then print <code>MAE = …</code>, <code>MSE = …</code> and <code>RMSE = …</code> with 2 decimals, each on its own line. The starter has two mistakes. The checks also run other rents.',
    starter: `import math

actual = [float(v) for v in input("actual rents: ").split()]
predicted = [float(v) for v in input("predicted rents: ").split()]
n = len(actual)
abs_sum = 0
sq_sum = 0
for a, p in zip(actual, predicted):
    e = p - a
    abs_sum += e          # check: MAE adds the SIZE of each error
    sq_sum += e ** 2
mae = abs_sum / n
mse = sq_sum / n
rmse = mse                # check: RMSE is the root of MSE
print(f"MAE = {mae:.2f}")
print(f"MSE = {mse:.2f}")
print(f"RMSE = {rmse:.2f}")`, input: '12 15 20 25 18\n14 15 17 30 17',
    tests: [['MAE = 2.20', /MAE = 2\.20/], ['MSE = 7.80', /(^|\n)MSE = 7\.80/], ['RMSE = 2.79', /RMSE = 2\.79/],
      ['other rents: MAE = 2.33', /MAE = 2\.33/, '10 20 30\n12 18 33'], ['other rents: RMSE = 2.38', /RMSE = 2\.38/, '10 20 30\n12 18 33']],
    hint: 'abs_sum += abs(e) and rmse = math.sqrt(mse).',
    sol: `import math

actual = [float(v) for v in input("actual rents: ").split()]
predicted = [float(v) for v in input("predicted rents: ").split()]
n = len(actual)
abs_sum = 0
sq_sum = 0
for a, p in zip(actual, predicted):
    e = p - a
    abs_sum += abs(e)
    sq_sum += e ** 2
mae = abs_sum / n
mse = sq_sum / n
rmse = math.sqrt(mse)
print(f"MAE = {mae:.2f}")
print(f"MSE = {mse:.2f}")
print(f"RMSE = {rmse:.2f}")`,
    tg: { story: 'Oru Chennai rental website flat rents-a predict pannudhu (maasam aayiram ₹). Manager unmai rents-a oru line-la, predict panna rents-a adutha line-la type pannuraar.', task: 'Rendu lines-ayum padichu, <code>MAE = …</code>, <code>MSE = …</code>, <code>RMSE = …</code>-a 2 decimals-oda thani thani lines-la print pannunga. Starter-la rendu thappu. Checks vera rents-oda-um run pannum.', plan: 'Loop-la abs_sum += abs(e) → rmse = math.sqrt(mse) → print lines appadiye.', hint: 'abs_sum += abs(e), rmse = math.sqrt(mse).' } },

  { label: 'Project', title: 'Project: an evaluation report checked against scikit-learn', story: 'Your team lead wants one function that any later topic can call: give it the true labels and the predictions, and it returns every number of this topic. You then prove it right by comparing with scikit-learn.',
    task: 'Write <code>evaluation_report(y_true, y_pred, positive=1)</code> returning a dict with the keys <code>tp, fp, fn, tn, accuracy, precision, recall, specificity, f1, baseline</code> (baseline = share of the bigger actual class). It must work for any labels (e.g. "spam" / "ham", with <code>positive="spam"</code>) and never crash on a zero bottom. Then print the report for the spam example, the four scikit-learn scores, and a line starting with <code>Verdict:</code> that says whether the model beats the baseline.',
    table: `<table class="t mini"><tr><th>email</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th></tr><tr><td>truth</td><td>spam</td><td>ham</td><td>ham</td><td>spam</td><td>ham</td><td>spam</td><td>ham</td><td>ham</td><td>ham</td><td>spam</td></tr><tr><td>model</td><td>spam</td><td>ham</td><td>spam</td><td>spam</td><td>ham</td><td>ham</td><td>ham</td><td>ham</td><td>ham</td><td>ham</td></tr></table>`,
    starter: `from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

def evaluation_report(y_true, y_pred, positive=1):
    tp = fp = fn = tn = 0
    # 1. count the four cells (compare each label with positive)
    # 2. accuracy, precision, recall, specificity, f1 (guard every division)
    # 3. baseline = share of the bigger actual class
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn}

y_true = ["spam", "ham", "ham", "spam", "ham", "spam", "ham", "ham", "ham", "spam"]
y_pred = ["spam", "ham", "spam", "spam", "ham", "ham", "ham", "ham", "ham", "ham"]
rep = evaluation_report(y_true, y_pred, positive="spam")
for key, value in rep.items():
    print(f"{key:12} {round(value, 4)}")
print("sklearn accuracy :", round(accuracy_score(y_true, y_pred), 4))`, input: '',
    tests: [['spam example: TP 2, FP 1, FN 2, TN 5', `isinstance(${PJ_A}, dict) and [${PJ_A}.get(k) for k in ('tp', 'fp', 'fn', 'tn')] == [2, 1, 2, 5]`],
      ['spam example: accuracy 0.7, precision 0.6667, recall 0.5, F1 0.5714, baseline 0.6', `(lambda r: isinstance(r, dict) and abs(r.get('accuracy', -1) - 0.7) < 1e-6 and abs(r.get('precision', -1) - 2 / 3) < 1e-6 and abs(r.get('recall', -1) - 0.5) < 1e-6 and abs(r.get('f1', -1) - 4 / 7) < 1e-6 and abs(r.get('baseline', -1) - 0.6) < 1e-6)(${PJ_A})`],
      ['the 12 patients (positive=1): specificity 0.7143, baseline 0.5833', "(lambda r: isinstance(r, dict) and abs(r.get('specificity', -1) - 5 / 7) < 1e-6 and abs(r.get('baseline', -1) - 7 / 12) < 1e-6 and abs(r.get('f1', -1) - 8 / 11) < 1e-6)(evaluation_report([1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0], [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0]))"],
      ['a model that never says Yes: precision, recall, f1 are 0.0 (no crash)', "(lambda r: isinstance(r, dict) and r.get('precision') == 0.0 and r.get('recall') == 0.0 and r.get('f1') == 0.0 and r.get('accuracy') == 0.75)(evaluation_report([1, 0, 0, 0], [0, 0, 0, 0]))"],
      ['agrees with scikit-learn on 15 other labels', `(lambda yt, yp: (lambda r: isinstance(r, dict) and abs(r.get('accuracy', -1) - accuracy_score(yt, yp)) < 1e-9 and abs(r.get('precision', -1) - precision_score(yt, yp)) < 1e-9 and abs(r.get('recall', -1) - recall_score(yt, yp)) < 1e-9 and abs(r.get('f1', -1) - f1_score(yt, yp)) < 1e-9)(evaluation_report(yt, yp)))(${PJ_YT}, ${PJ_YP})`],
      ['prints a Verdict line', /Verdict:/]],
    hint: 'Count with t == positive / p == positive. precision = tp / (tp + fp) if tp + fp else 0.0 (same idea for recall, specificity, f1). baseline = max(tp + fn, fp + tn) / n. For scikit-learn with words: precision_score(y_true, y_pred, pos_label="spam").',
    sol: `from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

def evaluation_report(y_true, y_pred, positive=1):
    tp = fp = fn = tn = 0
    for t, p in zip(y_true, y_pred):
        if t == positive and p == positive:
            tp += 1
        elif t != positive and p == positive:
            fp += 1
        elif t == positive and p != positive:
            fn += 1
        else:
            tn += 1
    n = tp + fp + fn + tn
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    return {
        "tp": tp, "fp": fp, "fn": fn, "tn": tn,
        "accuracy": (tp + tn) / n,
        "precision": precision,
        "recall": recall,
        "specificity": tn / (tn + fp) if tn + fp else 0.0,
        "f1": 2 * precision * recall / (precision + recall) if precision + recall else 0.0,
        "baseline": max(tp + fn, fp + tn) / n,
    }

y_true = ["spam", "ham", "ham", "spam", "ham", "spam", "ham", "ham", "ham", "spam"]
y_pred = ["spam", "ham", "spam", "spam", "ham", "ham", "ham", "ham", "ham", "ham"]
rep = evaluation_report(y_true, y_pred, positive="spam")
for key, value in rep.items():
    print(f"{key:12} {round(value, 4)}")

print("sklearn accuracy :", round(accuracy_score(y_true, y_pred), 4))
print("sklearn precision:", round(precision_score(y_true, y_pred, pos_label="spam"), 4))
print("sklearn recall   :", round(recall_score(y_true, y_pred, pos_label="spam"), 4))
print("sklearn f1       :", round(f1_score(y_true, y_pred, pos_label="spam"), 4))
if rep["accuracy"] > rep["baseline"]:
    print("Verdict: the model beats the lazy baseline by", round(rep["accuracy"] - rep["baseline"], 4))
else:
    print("Verdict: the model does NOT beat the lazy baseline.")`,
    tg: { story: 'Unga team lead-ku adutha topics ellam call panna koodiya oru function venum: unmai labels-um predictions-um kudutha, indha topic-oda ella numbers-aiyum return pannanum. Appuram scikit-learn-oda compare panni adhu sari nu prove pannunga.', task: '<code>evaluation_report(y_true, y_pred, positive=1)</code> ezhudhunga: <code>tp, fp, fn, tn, accuracy, precision, recall, specificity, f1, baseline</code> keys irukura dict return pannanum (baseline = periya unmai class share). Endha labels-kkum work aaganum (e.g. "spam" / "ham", <code>positive="spam"</code>), keezha zero-na crash aaga koodaadhu. Appuram spam example report, naalu scikit-learn scores, model baseline-a jeyikkudha nu sollura <code>Verdict:</code>-la start aagura oru line print pannunga.', plan: '1) zip loop-la t == positive / p == positive vechu naalu cells count. 2) ovvoru division-kkum "if bottom else 0.0". 3) baseline = max(tp + fn, fp + tn) / n. 4) dict return. 5) spam lists-ku report print, scikit-learn scores (pos_label="spam"), Verdict line.', hint: 't == positive / p == positive vechu count. precision = tp / (tp + fp) if tp + fp else 0.0 (recall, specificity, f1-kkum adhe idea). baseline = max(tp + fn, fp + tn) / n. Words-oda scikit-learn: precision_score(y_true, y_pred, pos_label="spam").' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Great at the camp, poor at the hospital',
    story: 'Ravi scales the blood-sugar values of 12 camp patients to 0 … 1 with min–max scaling, then keeps the first 8 rows for training and the last 4 for testing. His model scored very well at the camp, but much worse on new patients at the hospital. Run the code: after scaling, the training values should run exactly from 0.0 to 1.0, yet the biggest one is only 0.5. Something outside the training rows decided the scale.',
    task: 'Make <code>scale_train_test(values, n_train)</code> correct: it keeps the first <code>n_train</code> values for training and returns <code>(train_scaled, test_scaled)</code>. Change only the line that is wrong.',
    starter: `def scale_train_test(values, n_train):
    train, test = values[:n_train], values[n_train:]
    lo, hi = min(values), max(values)
    train_s = [(v - lo) / (hi - lo) for v in train]
    test_s = [(v - lo) / (hi - lo) for v in test]
    return train_s, test_s

sugar = [90, 110, 150, 130, 100, 170, 120, 140, 210, 95, 160, 250]
tr, te = scale_train_test(sugar, 8)
print("train:", [round(v, 2) for v in tr])
print("test :", [round(v, 2) for v in te])`, input: '',
    tests: [['the 8 training values run exactly from 0.0 to 1.0', "(lambda r: isinstance(r, tuple) and min(r[0]) == 0 and max(r[0]) == 1)(scale_train_test([90, 110, 150, 130, 100, 170, 120, 140, 210, 95, 160, 250], 8))"],
      ['a test value bigger than every training value scales above 1: 250 → 2.0', "(lambda r: isinstance(r, tuple) and abs(r[1][-1] - 2.0) < 1e-9)(scale_train_test([90, 110, 150, 130, 100, 170, 120, 140, 210, 95, 160, 250], 8))"],
      ['other numbers: [5, 1, 3] train, 9 test → 9 scales to 2.0', "(lambda r: isinstance(r, tuple) and r[1] == [2.0])(scale_train_test([5, 1, 3, 9], 3))"],
      ['changing a TEST row never changes the training numbers', "scale_train_test([1, 2, 3, 1000], 3)[0] == scale_train_test([1, 2, 3, -50], 3)[0]"]],
    hint: 'Which rows are allowed to decide lo and hi? Only the rows the model learns from: lo, hi = min(train), max(train).',
    sol: `def scale_train_test(values, n_train):
    train, test = values[:n_train], values[n_train:]
    lo, hi = min(train), max(train)          # learnt from the training rows only
    train_s = [(v - lo) / (hi - lo) for v in train]
    test_s = [(v - lo) / (hi - lo) for v in test]
    return train_s, test_s

sugar = [90, 110, 150, 130, 100, 170, 120, 140, 210, 95, 160, 250]
tr, te = scale_train_test(sugar, 8)
print("train:", [round(v, 2) for v in tr])
print("test :", [round(v, 2) for v in te])`,
    why: 'The min and max came from <b>all 12 patients</b>, including the 4 test patients (250 is a test value). So the test rows quietly shaped the training data. That is <b>data leakage</b>: the model is scored on rows it has partly "seen", so the score looks better than it really is, and it drops on truly new patients. <b>Rule:</b> learn every step (scaler, encoder, model) from the training rows only, then apply it to the test rows. A test value can then fall outside 0 … 1, and that is fine. In scikit-learn: <code>scaler.fit(X_train)</code>, then <code>scaler.transform(X_test)</code>. Never <code>fit</code> on all the data.',
    tg: { story: 'Ravi 12 camp patients-oda blood-sugar values-a min–max scaling-la 0 … 1-ku maathuraan, appuram modhal 8 rows training-ku, kadaisi 4 testing-ku. Camp-la avan model romba nallaa score pannuchu, aana hospital-la pudhu patients-kitta romba kammi. Code-a run pannunga: scaling-ku appuram training values sariyaa 0.0-la irundhu 1.0 varaikkum irukkanum, aana periya value 0.5 dhaan. Training rows-ku veliya irukura edho onnu scale-a mudivu pannirukku.',
      task: '<code>scale_train_test(values, n_train)</code>-a sariyaakkunga: modhal <code>n_train</code> values training-ku, <code>(train_scaled, test_scaled)</code> return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → "train:" line-la periya value 1.0 illa 0.5 nu paarunga → lo, hi endha list-la irundhu varudhu nu paarunga → adha training rows-la irundhu mattum edunga.',
      hint: 'lo, hi-a endha rows mudivu pannalaam? Model kathukkura rows mattum dhaan: lo, hi = min(train), max(train).',
      why: 'Min, max <b>12 patients</b>-la irundhum vandhuchu, test patients 4 per-um serthu (250 oru test value). So test rows amaidhiyaa training data-va maathiduchu. Idhu dhaan <b>data leakage</b>: model konjam "paatha" rows-la score aagudhu, adhanaala score unmaiya vida nallaa theriyum, nijamaana pudhu patients-kitta kuraiyum. <b>Rule:</b> ella step-um (scaler, encoder, model) training rows-la mattum kathukkanum, appuram test rows-ku apply pannanum. Appo test value 0 … 1-ku veliya pogalaam, adhu paravaala. scikit-learn-la: <code>scaler.fit(X_train)</code>, appuram <code>scaler.transform(X_test)</code>. Ella data-layum <code>fit</code> pannaadheenga.' } },
];

/* ---------- typical mistakes in this topic's code ---------- */
const ALERTS = [
  { code: /\by_true\s*==\s*y_pred\b|\bactual\s*==\s*predicted\b/, en: '<code>y_true == y_pred</code> compares the two <b>whole lists</b> and gives one True / False. Compare position by position: <code>for t, p in zip(y_true, y_pred): if t == p: …</code> (with numpy arrays, <code>np.mean(y_true == y_pred)</code> works).', tg: '<code>y_true == y_pred</code> rendu <b>muzhu lists</b>-ayum compare panni oru True / False kudukkum. Position by position compare pannunga: <code>for t, p in zip(y_true, y_pred): if t == p: …</code> (numpy arrays-na <code>np.mean(y_true == y_pred)</code> work aagum).' },
  { err: /ZeroDivisionError/, code: /tp\s*\/\s*\(|tn\s*\/\s*\(/, en: 'A model that never says Yes has <code>tp + fp = 0</code>, so precision is 0 ÷ 0. Guard every metric division: <code>precision = tp / (tp + fp) if tp + fp else 0.0</code> (scikit-learn does the same with <code>zero_division=0</code>).', tg: 'Yes-e sollaadha model-ku <code>tp + fp = 0</code>, so precision 0 ÷ 0. Ovvoru metric division-kkum guard podunga: <code>precision = tp / (tp + fp) if tp + fp else 0.0</code> (scikit-learn <code>zero_division=0</code>-oda idhaye pannum).' },
  { code: /recall\s*=\s*tp\s*\/\s*\(\s*tp\s*\+\s*fp\s*\)|precision\s*=\s*tp\s*\/\s*\(\s*tp\s*\+\s*fn\s*\)/, en: 'Precision and recall are swapped. <b>Precision</b> = tp / (tp + <b>fp</b>): "when it says Yes, is it right?". <b>Recall</b> = tp / (tp + <b>fn</b>): "of the real Yes rows, how many did it catch?".', tg: 'Precision, recall maari irukku. <b>Precision</b> = tp / (tp + <b>fp</b>): "Yes sonnaa correct-aa?". <b>Recall</b> = tp / (tp + <b>fn</b>): "unmaiyaana Yes rows-la evlo pidichudhu?".' },
  { code: /f1\s*=\s*\(\s*precision\s*\+\s*recall\s*\)\s*\/\s*2/, en: 'F1 is not the plain average. It is the harmonic mean: <code>f1 = 2 * precision * recall / (precision + recall)</code>, which stays close to the weaker of the two.', tg: 'F1 saadhaarana average illa. Harmonic mean: <code>f1 = 2 * precision * recall / (precision + recall)</code>; rendula weak-aa irukuradhu pakkathula irukkum.' },
  { code: /train_test_split\s*\(/, no: /random_state\s*=/, en: 'Without <code>random_state=…</code> the split changes on every run, so your accuracy changes too and nobody can repeat your result. Fix the seed: <code>train_test_split(X, y, test_size=0.3, random_state=42)</code>.', tg: '<code>random_state=…</code> illaama ovvoru run-laiyum split maarum, accuracy-um maarum, yaaraalum unga result-a repeat panna mudiyaadhu. Seed-a fix pannunga: <code>train_test_split(X, y, test_size=0.3, random_state=42)</code>.' },
  { code: /random\.shuffle\s*\(/, no: /random\.seed\s*\(|Random\s*\(/, en: '<code>random.shuffle</code> without a seed gives a different split each run. Use <code>random.Random(seed).shuffle(rows)</code> (or call <code>random.seed(seed)</code> first), and shuffle a <b>copy</b> (<code>rows = list(rows)</code>).', tg: 'Seed illaadha <code>random.shuffle</code> ovvoru run-laiyum vera split kudukkum. <code>random.Random(seed).shuffle(rows)</code> use pannunga (illa modhalla <code>random.seed(seed)</code>), oru <b>copy</b>-a shuffle pannunga (<code>rows = list(rows)</code>).' },
  { code: /\b(tp|tn|right|correct)\s*\/\/\s*/, en: '<code>//</code> is integer division: 9 // 12 = 0. Metrics are shares, so use <code>/</code>: 9 / 12 = 0.75.', tg: '<code>//</code> integer division: 9 // 12 = 0. Metrics shares, so <code>/</code> use pannunga: 9 / 12 = 0.75.' },
  { code: /rmse\s*=\s*(mse|np\.mean\s*\(\s*\(?[^)]*\*\*\s*2)/, no: /sqrt/, en: 'RMSE is the <b>square root</b> of MSE: <code>rmse = math.sqrt(mse)</code> or <code>np.sqrt(mse)</code>. Without the root the number is in squared units (thousand ₹²).', tg: 'RMSE = MSE-oda <b>square root</b>: <code>rmse = math.sqrt(mse)</code> illa <code>np.sqrt(mse)</code>. Root illaama number squared units-la irukkum (aayiram ₹²).' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define the training set and the test set. Why must they not share any row?', co: '—', k: 'K1',
      a: 'The <b>training set</b> is the part of the data the model learns from (<code>fit</code>). The <b>test set</b> is a part kept hidden until the end and used once to estimate the performance on new data. If a row is in both, the model is tested on something it has already seen, so the score is too optimistic (like practising with the exam paper).',
      tg: { q: 'Training set, test set define pannunga. Yen avanga ore row-aiyum share panna koodaadhu?', a: 'Training set = model kathukkura part. Test set = kadaisi varaikkum olichu vechu oru thadava mattum use panra part. Rendulayum ore row irundhaa model paatha row-laye test aagum, score romba optimistic-aa irukkum (exam paper-laye practice panna maadhiri).' } },
    { q: 'What is a validation set? How is it different from the test set?', co: '—', k: 'K1',
      a: 'A <b>validation set</b> is a third part, split off the training data, used to <b>choose</b> settings (k of kNN, tree depth, threshold) and compare models. The <b>test set</b> is used only once, after all choices are made, to report the final score. Choosing with the test set makes the test score optimistic.',
      tg: { q: 'Validation set enna? Test set-la irundhu epdi vera?', a: 'Validation set = training data-la irundhu pirichu, settings (kNN k, tree depth, threshold) choose panna use panra moonaavadhu part. Test set ella choices-um mudinja appuram oru thadava final score-ku mattum. Test set vechu choose pannaa test score optimistic aagum.' } },
    { q: 'What is meant by generalisation of a model?', co: '—', k: 'K1',
      a: '<b>Generalisation</b> is the ability of a model to perform well on <b>new, unseen</b> data drawn from the same source, not only on the rows it was trained on. It is estimated by the test-set (or cross-validation) score. Example: 1-NN scores 100% on its training students but 60% on new students: poor generalisation.',
      tg: { q: 'Model generalisation na enna?', a: 'Generalisation = train aana rows-la mattum illaama, adhe source-la irundhu vara <b>pudhu</b> data-laiyum nalla perform panra thiramai. Test set (illa cross-validation) score adha estimate pannum. Example: 1-NN training-la 100%, pudhu students-la 60%: generalisation mosam.' } },
    { q: 'What does the parameter <code>random_state</code> do in <code>train_test_split</code>?', co: '—', k: 'K1',
      a: 'It is the <b>seed</b> of the random shuffle. The same seed always gives the same split, so results can be repeated and models compared fairly. Without it, every run gives a different split and a different score. Example: <code>train_test_split(range(10), test_size=0.3, random_state=42)</code> always puts rows 8, 1, 5 in the test set.',
      tg: { q: '<code>train_test_split</code>-la <code>random_state</code> enna pannum?', a: 'Adhu random shuffle-oda <b>seed</b>. Adhe seed eppovum adhe split kudukkum, so results-a repeat pannalaam, models-a fair-aa compare pannalaam. Adhu illaama ovvoru run-um vera split, vera score. random_state=42-la rows 8, 1, 5 eppovum test set-la.' } },
    { q: 'What is stratified splitting? When is it needed?', co: '—', k: 'K2',
      a: 'In a <b>stratified</b> split every class keeps the same share in the training and the test set as in the whole data (<code>stratify=y</code>). It is needed when a class is rare: e.g. 200 payments with 20 frauds and a 25% test set → exactly 5 frauds in the test set; a plain random split could give 2 or 9.',
      tg: { q: 'Stratified splitting enna? Eppo thevai?', a: 'Stratified split-la ovvoru class-um muzhu data-la irukura adhe share-oda training, test rendulayum irukkum (<code>stratify=y</code>). Oru class rare-aa irundhaa thevai: 200 payments, 20 frauds, 25% test → test-la sariyaa 5 frauds; saadhaarana random split 2 illa 9 kudukkalaam.' } },
    { q: 'What is data leakage? Give one example.', co: '—', k: 'K2',
      a: '<b>Data leakage</b> is when information that would not be available at prediction time, or information from the test set, enters training. The test score then looks better than real use. Examples: a feature "insulin prescribed" when predicting diabetes (it is known only after diagnosis); computing the mean for scaling on the whole data before splitting; the same patient in both train and test.',
      tg: { q: 'Data leakage enna? Oru example kudunga.', a: 'Prediction nerathula kidaikkaadha information, illa test set information, training-kulla nuzhaiyuradhu. Appo test score real use-a vida nalla theriyum. Examples: diabetes predict panna "insulin prescribed" feature (diagnosis-ku appuram dhaan theriyum); split-ku munnaadi muzhu data-la mean kandupidichu scale panradhu; ore patient train, test rendulayum.' } },
    { q: 'Define accuracy and error rate. A model is right on 44 of 50 test emails. Find both.', co: '—', k: 'K3',
      a: 'Accuracy = correct ÷ total = (TP + TN) / n; error rate = wrong ÷ total = 1 − accuracy. Here accuracy = 44 / 50 = <b>0.88</b>; error rate = 6 / 50 = <b>0.12</b>.',
      tg: { q: 'Accuracy, error rate define pannunga. Model 50 test emails-la 44 correct. Rendum kandupidinga.', a: 'Accuracy = correct ÷ mottham; error rate = thappu ÷ mottham = 1 − accuracy. 44 / 50 = 0.88, 6 / 50 = 0.12.' } },
    { q: 'What is a majority-class baseline? Why must every model be compared with it?', co: '—', k: 'K2',
      a: 'The <b>majority-class baseline</b> (<code>DummyClassifier(strategy="most_frequent")</code>) always predicts the commonest label of the training set. It needs no learning. A model is useful only if it beats this score; on imbalanced data the baseline is already high (95% when 95% of rows are "healthy"), so a 94% model is worse than doing nothing.',
      tg: { q: 'Majority-class baseline enna? Ovvoru model-aiyum yen adhoda compare pannanum?', a: 'Training set-la adhigama vara label-a eppovum sollura sombeiri model; kathukka onnum illa. Idha jeyicha dhaan model useful. Imbalanced data-la baseline-e high (95% healthy-na 95%), so 94% model onnum pannaadhadha vida mosam.' } },
    { q: 'Draw the confusion matrix of a binary classifier and name its four cells.', co: '—', k: 'K1',
      a: 'Rows = actual class, columns = predicted class (textbook layout): <br>actual 1: <b>TP</b> (predicted 1, correct) | <b>FN</b> (predicted 0, a miss) <br>actual 0: <b>FP</b> (predicted 1, a false alarm) | <b>TN</b> (predicted 0, correct). <br>Note: scikit-learn prints label 0 first: [[TN, FP], [FN, TP]].',
      tg: { q: 'Binary classifier confusion matrix varainju naalu cells-ku peru vainga.', a: 'Rows = unmai, columns = predict. Unmai 1: TP (pidichom) | FN (miss). Unmai 0: FP (poi alarm) | TN (sariyaa clear). scikit-learn 0-a first podum: [[TN, FP], [FN, TP]] nu kurippidunga.' } },
    { q: 'Define precision and recall with their formulas.', co: '—', k: 'K1',
      a: '<b>Precision</b> = TP / (TP + FP): of all rows predicted positive, the share that really are positive ("when it says Yes, is it right?"). <b>Recall</b> (sensitivity, true positive rate) = TP / (TP + FN): of all actual positives, the share the model found ("how many did it catch?").',
      tg: { q: 'Precision, recall formulas-oda define pannunga.', a: 'Precision = TP / (TP + FP): Yes nu sonnadhula unmaiyaave Yes pangu. Recall = TP / (TP + FN): unmaiyaana Yes-la model pidicha pangu. Rendukkum formula + oru line meaning ezhudhunga.' } },
    { q: 'Define specificity. Find it for TN = 130 and FP = 20.', co: '—', k: 'K3',
      a: '<b>Specificity</b> (true negative rate) = TN / (TN + FP): of all actual negatives, the share correctly predicted negative. Here 130 / (130 + 20) = 130 / 150 = <b>0.8667</b>.',
      tg: { q: 'Specificity define pannunga. TN = 130, FP = 20-ku kandupidinga.', a: 'Specificity = TN / (TN + FP): unmaiyaana No-la sariyaa No sonna pangu. 130 / 150 = 0.8667.' } },
    { q: 'Define the F1 score. Why is the harmonic mean used instead of the ordinary average?', co: '—', k: 'K2',
      a: 'F1 = 2PR / (P + R) = 2TP / (2TP + FP + FN), the <b>harmonic mean</b> of precision and recall. The harmonic mean stays close to the smaller value, so F1 is high only when both are high. Example: P = 1.0, R = 0.25 → average 0.625 but F1 = 0.4.',
      tg: { q: 'F1 score define pannunga. Saadhaarana average-ku badhil yen harmonic mean?', a: 'F1 = 2PR / (P + R). Harmonic mean chinna value pakkathula irukkum, so rendum high-aa irundhaa mattum F1 high. P = 1.0, R = 0.25: average 0.625, F1 0.4.' } },
    { q: 'A test has precision 0.75 and recall 0.9. Compute its F1 score.', co: '—', k: 'K3',
      a: 'F1 = 2PR / (P + R) = 2(0.75)(0.9) / (0.75 + 0.9) = 1.35 / 1.65 = <b>0.8182</b>. (The plain average 0.825 is not F1.)',
      tg: { q: 'Precision 0.75, recall 0.9 irukura test-oda F1 kandupidinga.', a: '2 × 0.75 × 0.9 = 1.35; 0.75 + 0.9 = 1.65; 1.35 / 1.65 = 0.8182. Average 0.825 F1 illa.' } },
    { q: 'Why is accuracy misleading on imbalanced data? Give a numerical example.', co: '—', k: 'K2',
      a: 'When one class is rare, a model that always predicts the common class gets a high accuracy while finding none of the rare class. Example: 1000 patients, 50 sick. "Always healthy" → accuracy 950 / 1000 = 0.95 but recall 0 / 50 = 0. A real model with TP 40, FP 95 has a lower accuracy (0.895) yet catches 80% of the sick. Use recall, precision, F1 and the baseline instead.',
      tg: { q: 'Imbalanced data-la accuracy yen emaatrum? Numbers-oda example kudunga.', a: 'Oru class rare-aa irundhaa, eppovum common class sollura model rare class-a onnum pidikkaama high accuracy vaangum. 1000-la 50 sick: "eppovum healthy" 0.95 accuracy, recall 0. Real model 0.895 accuracy, aana 80% sick-a pidikkum.' } },
    { q: 'For a cancer screening test, which metric is most important? Justify.', co: '—', k: 'K2',
      a: '<b>Recall</b>. A false negative (a cancer called healthy) can cost a life, while a false positive only leads to a further test. So we want TP / (TP + FN) close to 1, accepting lower precision; the threshold is set low.',
      tg: { q: 'Cancer screening test-ku endha metric mukkiyam? Kaaranam sollunga.', a: 'Recall. FN (cancer-a healthy nu solradhu) uyir-ku aabathu; FP-na innoru test mattum. So recall 1-ku pakkam venum, precision konjam kammi aanaalum paravaa illa; threshold low.' } },
    { q: 'For an email spam filter, which metric is most important? Justify.', co: '—', k: 'K2',
      a: '<b>Precision</b> (of the "spam" class). A false positive sends a real email (an offer letter, an OTP) to the spam folder and the user may never see it; a missed spam is only a small nuisance. So we want TP / (TP + FP) close to 1; the threshold is set high.',
      tg: { q: 'Email spam filter-ku endha metric mukkiyam? Kaaranam sollunga.', a: 'Precision. FP-na nalla email (offer letter, OTP) spam folder-ku pogum, user paakkave maattaar; miss aana spam chinna thollai mattum. So precision 1-ku pakkam; threshold high.' } },
    { q: 'Define MAE, MSE and RMSE.', co: '—', k: 'K1',
      a: 'With errors e<sub>i</sub> = ŷ<sub>i</sub> − y<sub>i</sub> on n rows: <b>MAE</b> = (1/n) Σ |e<sub>i</sub>| (average size of the error); <b>MSE</b> = (1/n) Σ e<sub>i</sub>² (average squared error, punishes big errors); <b>RMSE</b> = √MSE (in the same unit as y). Always RMSE ≥ MAE.',
      tg: { q: 'MAE, MSE, RMSE define pannunga.', a: 'e = predict − unmai. MAE = |e|-oda average; MSE = e²-oda average (periya errors-ku adhiga thandanai); RMSE = √MSE (y-oda unit-la). Eppovum RMSE ≥ MAE.' } },
    { q: 'A model makes the errors 3, −1, 2 and −4. Compute its MAE and RMSE.', co: '—', k: 'K3',
      a: 'MAE = (3 + 1 + 2 + 4) / 4 = 10 / 4 = <b>2.5</b>. MSE = (9 + 1 + 4 + 16) / 4 = 30 / 4 = 7.5; RMSE = √7.5 = <b>2.7386</b>.',
      tg: { q: 'Errors 3, −1, 2, −4. MAE, RMSE kandupidinga.', a: 'MAE = 10 / 4 = 2.5. MSE = 30 / 4 = 7.5, RMSE = √7.5 = 2.7386.' } },
    { q: 'Distinguish overfitting and underfitting using training and test accuracy.', co: '—', k: 'K2',
      a: '<b>Overfitting</b>: training accuracy very high, test accuracy clearly lower (a large gap); the model memorised noise (kNN with k = 1: 1.000 vs 0.842). <b>Underfitting</b>: both accuracies low and close; the model is too simple (k = 251: 0.736 vs 0.733). A good model has a high test accuracy and a small gap.',
      tg: { q: 'Training, test accuracy vechu overfitting, underfitting vithyaasam sollunga.', a: 'Overfitting: training romba high, test theliva kammi (periya gap) — k = 1: 1.000 vs 0.842. Underfitting: rendum low, pakkam pakkam — k = 251: 0.736 vs 0.733. Nalla model: test high, gap chinnadhu.' } },
    { q: 'What is k-fold cross-validation? How many models are trained?', co: '—', k: 'K1',
      a: 'The data is cut into k equal folds. In each of k rounds one fold is the test set and the other k − 1 folds train the model; the k scores are averaged. So <b>k models</b> are trained and every row is tested exactly once. It gives a more reliable estimate than one split (e.g. 5-fold scores 0.860 … 0.965, mean 0.926).',
      tg: { q: 'k-fold cross-validation enna? Evlo models train aagum?', a: 'Data k folds-aa cut. k rounds-la ovvonnulayum oru fold test, matha k − 1 train; k scores average. So k models train aagum, ovvoru row-um sariyaa oru thadava test. Oru split-a vida nambakkamaana estimate.' } },
  ],
  partB: [
    { q: 'Explain the hold-out method of evaluating a model: training, validation and test sets, the split ratio, the random seed, stratification and data leakage. Write the scikit-learn code for a stratified 70/30 split.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Why hold out</b> <span class="mk">2 marks</span> A model scored on its own training rows looks better than it is (1-NN: 100% on training students, 60% on new ones). We hide part of the data and use it only at the end to estimate performance on new data (generalisation).</li>
        <li><b>Three sets</b> <span class="mk">3 marks</span> Training set: fit the model. Validation set (split from the training data): choose settings such as k, depth or threshold. Test set: used once for the final score. Diagram: data → shuffle → [train | validation | test], e.g. 60 / 20 / 20.</li>
        <li><b>Ratio and seed</b> <span class="mk">2 marks</span> Usual ratios 80/20 or 70/30 (more data → smaller test share). n_test = ⌈test_size × n⌉: 10 rows, 0.25 → 3. The seed (<code>random_state</code>) fixes the shuffle so the split can be repeated.</li>
        <li><b>Stratify</b> <span class="mk">2 marks</span> <code>stratify=y</code> keeps the class shares equal in both parts; essential for rare classes (200 rows, 20 frauds, 25% test → exactly 5 frauds).</li>
        <li><b>Leakage</b> <span class="mk">2 marks</span> No test information may reach training: no duplicate rows across parts, no features known only after the outcome, preprocessing statistics computed on the training set only.</li>
        <li><b>Code</b> <span class="mk">2 marks</span> <code>from sklearn.model_selection import train_test_split</code>; <code>X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)</code>; then <code>model.fit(X_train, y_train)</code> and <code>model.score(X_test, y_test)</code>.</li></ol>`,
      tg: { q: 'Hold-out method explain pannunga: training, validation, test sets, split ratio, seed, stratify, leakage; stratified 70/30 split-ku scikit-learn code ezhudhunga.', a: 'Plan: yen hold out (1-NN 100% vs 60%) → moonu sets + diagram → ratio, ⌈test_size × n⌉, seed → stratify (rare class example) → leakage (3 types) → code (train_test_split … stratify=y, fit, score).' } },
    { q: 'Explain the confusion matrix of a binary classifier and derive accuracy, error rate, precision, recall, specificity and F1 from it. A diabetes model gives the probabilities 0.92, 0.15, 0.73, 0.81, 0.30, 0.38, 0.55, 0.08, 0.52, 0.67, 0.45, 0.22 for 12 patients whose true labels are 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0. With threshold 0.5, compute all the metrics.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Matrix</b> <span class="mk">3 marks</span> Rows = actual, columns = predicted: [[TP, FN], [FP, TN]]. TP = sick and caught, FN = sick but missed, FP = healthy but flagged, TN = healthy and cleared. (scikit-learn prints [[TN, FP], [FN, TP]].)</li>
        <li><b>Formulas</b> <span class="mk">3 marks</span> Acc = (TP + TN)/n, Err = (FP + FN)/n, P = TP/(TP + FP), R = TP/(TP + FN), Spec = TN/(TN + FP), F1 = 2PR/(P + R) = 2TP/(2TP + FP + FN).</li>
        <li><b>Predictions</b> <span class="mk">2 marks</span> p ≥ 0.5 → 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0. Counting pairs: TP = 4 (P1, P4, P7, P10), FP = 2 (P3, P9), FN = 1 (P6), TN = 5.</li>
        <li><b>Metrics</b> <span class="mk">4 marks</span> Acc = 9/12 = 0.75; Err = 3/12 = 0.25; P = 4/6 = 0.6667; R = 4/5 = 0.8; Spec = 5/7 = 0.7143; F1 = 8/11 = 0.7273.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> Baseline "never diabetic" = 7/12 = 0.583, so the model is better; it still misses one diabetic patient (P6).</li></ol>`,
      tg: { q: 'Confusion matrix explain panni adhula irundhu accuracy, error rate, precision, recall, specificity, F1 derive pannunga; 12 patients-ku threshold 0.5-la ellam kandupidinga.', a: 'Plan: matrix diagram + 4 cells meaning → 6 formulas → p ≥ 0.5 predictions, TP 4 FP 2 FN 1 TN 5 → numbers (0.75, 0.25, 0.667, 0.8, 0.714, 0.727) → baseline 0.583-oda compare, P6 miss.' } },
    { q: 'A screening model is tested on 1000 people, of whom 50 have the disease. It gives TP = 40, FN = 10, FP = 95, TN = 855. Compute accuracy, precision, recall, specificity and F1. Compare it with the model that always says "healthy". What do you conclude about accuracy on imbalanced data?', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Model metrics</b> <span class="mk">5 marks</span> Acc = (40 + 855)/1000 = 0.895; P = 40/135 = 0.2963; R = 40/50 = 0.8; Spec = 855/950 = 0.9; F1 = 80/(80 + 95 + 10) = 80/185 = 0.4324.</li>
        <li><b>Lazy model</b> <span class="mk">3 marks</span> TP = 0, FN = 50, FP = 0, TN = 950: Acc = 0.95; R = 0; P = 0/0 → reported as 0; F1 = 0.</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> The lazy model has the <b>higher accuracy</b> (0.95 > 0.895) but catches nobody; the real model catches 40 of 50 sick people. Accuracy prefers the useless model because 95% of the rows are one class.</li>
        <li><b>Conclusion</b> <span class="mk">2 marks</span> On imbalanced data report recall, precision and F1 of the rare class (and the baseline), split with stratify, and choose the threshold for the cost of a miss. Low precision (0.30) here is acceptable for screening because positives get a second test.</li></ol>`,
      tg: { q: '1000 per, 50 sick; TP 40, FN 10, FP 95, TN 855. Metrics kandupidichu "eppovum healthy" model-oda compare pannunga; imbalanced data-la accuracy pathi mudivu.', a: 'Plan: 5 metrics (0.895, 0.296, 0.8, 0.9, 0.432) → lazy model (0.95, recall 0) → lazy-ku accuracy adhigam aana yaaraiyum pidikkala → mudivu: recall / precision / F1 + baseline + stratify; screening-ku low precision ok.' } },
    { q: 'Explain the precision–recall trade-off and the role of the decision threshold. For the 12 patients of the slides (probabilities 0.92, 0.15, 0.73, 0.81, 0.30, 0.38, 0.55, 0.08, 0.52, 0.67, 0.45, 0.22; true labels 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0) compute precision, recall and F1 at thresholds 0.3, 0.5 and 0.7, and choose a threshold for a screening camp.', marks: 15, co: '—', k: 'K3',
      a: `<ol><li><b>Threshold</b> <span class="mk">2 marks</span> A classifier outputs p; we predict 1 when p ≥ t. Lower t → more rows called positive.</li>
        <li><b>Trade-off</b> <span class="mk">3 marks</span> As t falls, TP and FP can only rise: recall rises (fewer misses) but precision usually falls (more false alarms). As t rises the opposite happens. One threshold cannot maximise both; the cost of each error decides.</li>
        <li><b>t = 0.3</b> <span class="mk">3 marks</span> Predicted 1: P1, P3, P4, P5, P6, P7, P9, P10, P11 → TP 5, FP 4, FN 0, TN 3. P = 5/9 = 0.556, R = 1.0, F1 = 10/14 = 0.714.</li>
        <li><b>t = 0.5</b> <span class="mk">2 marks</span> TP 4, FP 2, FN 1, TN 5. P = 0.667, R = 0.8, F1 = 0.727.</li>
        <li><b>t = 0.7</b> <span class="mk">3 marks</span> Predicted 1: P1, P3, P4 → TP 2, FP 1, FN 3, TN 6. P = 0.667, R = 0.4, F1 = 4/7 = 0.5.</li>
        <li><b>Choice</b> <span class="mk">2 marks</span> A screening camp must not miss diabetics, so we want high recall: t = 0.3 catches all 5 (recall 1.0) at the cost of 4 false alarms who only need a confirmatory blood test. (t = 0.5 has the best F1, 0.727.) Graph: P rises and R falls as t grows; they cross between t = 0.5 and 0.6.</li></ol>`,
      tg: { q: 'Precision–recall trade-off, threshold role explain pannunga; 12 patients-ku t = 0.3, 0.5, 0.7-la P, R, F1 kandupidichu screening camp-ku threshold choose pannunga.', a: 'Plan: p ≥ t rule → t kammi = recall yerum, precision irangum → moonu thresholds-ku TP/FP/FN/TN + P, R, F1 (0.556/1/0.714, 0.667/0.8/0.727, 0.667/0.4/0.5) → screening-ku recall mukkiyam, so t = 0.3; graph sketch.' } },
    { q: 'Explain k-fold cross-validation with a neat diagram. (a) List the test folds for n = 10 rows and k = 3 (no shuffling). (b) The breast-cancer data (569 rows) is evaluated with 5-fold CV and gives the fold accuracies 0.860, 0.921, 0.965, 0.947, 0.938. Give the fold sizes and the CV score. State two advantages and one cost of k-fold CV.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Method</b> <span class="mk">3 marks</span> Cut the rows into k folds. Round j: fold j = test, the other k − 1 folds = training; record score<sub>j</sub>. CV score = (1/k) Σ score<sub>j</sub>. Diagram: k rows of k boxes with the test box moving along the diagonal.</li>
        <li><b>Fold sizes rule</b> <span class="mk">2 marks</span> q = ⌊n/k⌋, r = n mod k: the first r folds have q + 1 rows, the rest q (scikit-learn KFold).</li>
        <li><b>(a)</b> <span class="mk">2 marks</span> 10 = 3 × 3 + 1 → sizes 4, 3, 3: {0, 1, 2, 3}, {4, 5, 6}, {7, 8, 9}.</li>
        <li><b>(b)</b> <span class="mk">3 marks</span> 569 = 5 × 113 + 4 → 114, 114, 114, 114, 113 test rows (training 455 or 456). CV = (0.860 + 0.921 + 0.965 + 0.947 + 0.938)/5 = 4.631/5 = 0.926.</li>
        <li><b>Pros and cost</b> <span class="mk">3 marks</span> Every row is tested exactly once, and the estimate is less dependent on one lucky split (the spread 0.860–0.965 shows how much one split can vary); all data is used for training in some round. Cost: k models must be trained (k times the time). Use stratified folds for imbalanced classes; never tune on the final test set.</li></ol>`,
      tg: { q: 'k-fold CV diagram-oda explain pannunga; (a) n = 10, k = 3 folds; (b) 569 rows, 5 fold scores-la irundhu fold sizes, CV score; rendu nanmai, oru cost.', a: 'Plan: method + diagonal diagram → q, r rule → (a) 4, 3, 3 folds → (b) 114 × 4 + 113, mean 0.926 → nanmai: ovvoru row-um oru thadava test, oru split luck-a nambi illa; cost: k models.' } },
    { q: 'Explain overfitting and underfitting with the help of training and test accuracy. Use the table below (kNN on a two-moons dataset, 280 training / 120 test points) to identify each region and choose k. k: 1, 5, 15, 41, 121, 251; training: 1.000, 0.911, 0.896, 0.893, 0.846, 0.736; test: 0.842, 0.850, 0.883, 0.883, 0.825, 0.733. How can each problem be reduced?', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Definitions</b> <span class="mk">3 marks</span> Overfitting: the model fits noise of the training data; training score high, test score lower (large gap). Underfitting: the model is too simple to capture the pattern; both scores low.</li>
        <li><b>Gaps</b> <span class="mk">3 marks</span> k = 1: 0.158; k = 5: 0.061; k = 15: 0.013; k = 41: 0.010; k = 121: 0.021; k = 251: 0.003.</li>
        <li><b>Regions</b> <span class="mk">3 marks</span> k = 1–5: overfitting (training ≈ 1, big gap). k = 15–41: good fit (highest test 0.883, small gap). k ≥ 121: underfitting (both fall, to 0.73 at k = 251). Sketch: training curve falling from 1, test curve rising then falling, the best k at the test peak.</li>
        <li><b>Choice</b> <span class="mk">1 mark</span> k ≈ 15 (choose it with a validation set or k-fold, not with the test set).</li>
        <li><b>Remedies</b> <span class="mk">3 marks</span> Overfitting: a simpler model (larger k, pruning a tree, Topic 15), more data, regularisation, fewer features. Underfitting: a more flexible model (smaller k, deeper tree), better features, longer training.</li></ol>`,
      tg: { q: 'Training, test accuracy vechu overfitting, underfitting explain pannunga; kNN table-la regions kandupidichu k choose pannunga; ovvonnayum epdi kurakkuradhu?', a: 'Plan: definitions → ovvoru k-kkum gap → regions (1–5 overfit, 15–41 nalla fit, ≥ 121 underfit) + curve sketch → k ≈ 15 (validation / CV vechu) → remedies rendukkum.' } },
    { q: 'Define MAE, MSE and RMSE for a regression model. A rent model predicts 14, 15, 17, 30, 17 (thousand ₹) for flats whose rents are 12, 15, 20, 25, 18. Compute all three. If the error on the fourth flat were 15 instead of 5, how would MAE and RMSE change? What does this show?', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Definitions</b> <span class="mk">3 marks</span> e<sub>i</sub> = ŷ<sub>i</sub> − y<sub>i</sub>; MAE = (1/n)Σ|e<sub>i</sub>|; MSE = (1/n)Σe<sub>i</sub>²; RMSE = √MSE (unit of y). R² and deeper metrics: Topic 44.</li>
        <li><b>Errors</b> <span class="mk">2 marks</span> 2, 0, −3, 5, −1.</li>
        <li><b>Metrics</b> <span class="mk">4 marks</span> MAE = (2 + 0 + 3 + 5 + 1)/5 = 2.2; MSE = (4 + 0 + 9 + 25 + 1)/5 = 39/5 = 7.8; RMSE = √7.8 = 2.79 thousand ₹.</li>
        <li><b>Big error</b> <span class="mk">3 marks</span> Errors 2, 0, −3, 15, −1: MAE = 21/5 = 4.2 (about 1.9×); MSE = (4 + 0 + 9 + 225 + 1)/5 = 239/5 = 47.8, RMSE = 6.91 (about 2.5×).</li>
        <li><b>Meaning</b> <span class="mk">1 mark</span> Squaring makes RMSE much more sensitive to large errors (outliers); MAE treats all errors linearly. Use RMSE when big mistakes are especially costly.</li></ol>`,
      tg: { q: 'MAE, MSE, RMSE define pannunga; rent model-ku moonu-um kandupidinga; 4-aavadhu flat error 5-ku badhil 15-na MAE, RMSE epdi maarum?', a: 'Plan: definitions → errors 2, 0, −3, 5, −1 → 2.2, 7.8, 2.79 → 15 error-oda 4.2, 47.8, 6.91 → RMSE periya errors-ku adhiga sensitive.' } },
    { q: 'Write a Python function, without any library, that takes two lists of 0 / 1 labels and returns TP, FP, FN, TN, precision and recall with protection against division by zero. Trace it for y_true = [1, 0, 1, 1, 0, 0] and y_pred = [1, 1, 0, 1, 1, 0], then compute accuracy and F1. Give the equivalent scikit-learn calls.', marks: 15, co: '—', k: 'K3',
      a: `<ol><li><b>Code</b> <span class="mk">5 marks</span> <code>def evaluate(y_true, y_pred):</code> set <code>tp = fp = fn = tn = 0</code>; <code>for t, p in zip(y_true, y_pred):</code> <code>if t == 1 and p == 1: tp += 1</code>, <code>elif t == 0 and p == 1: fp += 1</code>, <code>elif t == 1 and p == 0: fn += 1</code>, <code>else: tn += 1</code>; <code>precision = tp / (tp + fp) if tp + fp else 0.0</code>; <code>recall = tp / (tp + fn) if tp + fn else 0.0</code>; <code>return tp, fp, fn, tn, precision, recall</code>.</li>
        <li><b>Trace</b> <span class="mk">4 marks</span> Pairs (1,1) TP → (0,1) FP → (1,0) FN → (1,1) TP → (0,1) FP → (0,0) TN. Final: TP 2, FP 2, FN 1, TN 1.</li>
        <li><b>Results</b> <span class="mk">3 marks</span> P = 2/4 = 0.5; R = 2/3 = 0.6667; output (2, 2, 1, 1, 0.5, 0.6666666666666666). Accuracy = 3/6 = 0.5; F1 = 4/(4 + 2 + 1) = 0.5714.</li>
        <li><b>Guard</b> <span class="mk">1 mark</span> If the model never predicts 1, tp + fp = 0 and the plain division raises ZeroDivisionError; the guard returns 0.0 (scikit-learn: zero_division=0).</li>
        <li><b>scikit-learn</b> <span class="mk">2 marks</span> <code>confusion_matrix(y_true, y_pred).ravel()</code> → [1 2 1 2] (TN, FP, FN, TP); <code>precision_score</code> 0.5, <code>recall_score</code> 0.667, <code>accuracy_score</code> 0.5, <code>f1_score</code> 0.571.</li></ol>`,
      tg: { q: 'Library illaama, 0 / 1 lists-la irundhu TP, FP, FN, TN, precision, recall (zero guard-oda) return panra Python function ezhudhi, kudutha lists-ku trace panni, accuracy, F1 kandupidichu, scikit-learn calls kudunga.', a: 'Plan: code (zip loop + if/elif + guards) → 6 pairs trace table → TP 2 FP 2 FN 1 TN 1, P 0.5, R 0.667, acc 0.5, F1 0.571 → guard yen → sklearn ravel order TN, FP, FN, TP.' } },
    { q: 'Describe the complete scikit-learn workflow to evaluate a classifier on the breast-cancer dataset (569 rows, 212 malignant): split, baseline, fit, predict, score, confusion matrix, classification report and cross-validation. Interpret: baseline 0.629, test accuracy 0.923, confusion matrix [[89, 1], [10, 43]] with 1 = malignant, 5-fold mean 0.926.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Split</b> <span class="mk">2 marks</span> <code>train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)</code> → 426 train, 143 test (53 malignant).</li>
        <li><b>Baseline and model</b> <span class="mk">2 marks</span> <code>DummyClassifier(strategy="most_frequent").fit(X_train, y_train).score(X_test, y_test)</code> = 90/143 = 0.629. <code>model = KNeighborsClassifier(5).fit(X_train, y_train)</code>; <code>y_pred = model.predict(X_test)</code>.</li>
        <li><b>Scores</b> <span class="mk">3 marks</span> <code>accuracy_score</code> = (89 + 43)/143 = 0.923, well above 0.629. From [[TN 89, FP 1], [FN 10, TP 43]]: precision = 43/44 = 0.977, recall = 43/53 = 0.811, F1 = 0.887 — the numbers <code>classification_report</code> prints for "malignant".</li>
        <li><b>Cross-validation</b> <span class="mk">2 marks</span> <code>cross_val_score(KNeighborsClassifier(5), X, y, cv=KFold(5))</code>: five accuracies, mean 0.926 ≈ the hold-out 0.923, so the estimate is stable.</li>
        <li><b>Interpretation</b> <span class="mk">4 marks</span> The model is accurate and its "malignant" calls are almost always right (1 false alarm), but it misses 10 of 53 cancers (recall 0.81). For a cancer test this is the key weakness: lower the threshold (predict_proba ≥ 0.3), scale the features, or choose k by CV to raise recall, and re-check precision.</li></ol>`,
      tg: { q: 'Breast cancer data-la scikit-learn evaluation workflow full-aa describe panni kudutha outputs-a interpret pannunga.', a: 'Plan: split (426 / 143) → baseline 0.629 + kNN fit/predict → accuracy 0.923, matrix-la irundhu P 0.977, R 0.811, F1 0.887 → CV 0.926 stable → interpretation: 10 cancers miss, recall-a yetha threshold kammi pannunga.' } },
    { q: '"Accuracy alone is not enough to judge a classifier." Discuss with examples from medical diagnosis, spam filtering and card-fraud detection. For each, state the costly error and the metric you would report.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Accuracy hides</b> <span class="mk">3 marks</span> Accuracy counts all errors as equal and depends on class shares. With 8 frauds in 1000 payments, "never fraud" scores 0.992 while catching nothing. Always compare with the majority baseline.</li>
        <li><b>Medical diagnosis</b> <span class="mk">2 marks</span> Costly error: FN (a sick patient sent home). Report recall (sensitivity) with specificity; choose a low threshold.</li>
        <li><b>Spam filter</b> <span class="mk">2 marks</span> Costly error: FP (a real email hidden in spam). Report precision of "spam"; choose a high threshold.</li>
        <li><b>Card fraud</b> <span class="mk">2 marks</span> Extremely imbalanced; costly error: FN (money lost), but too many FP annoy customers. Report recall, precision and F1 of the fraud class (or a PR curve), never plain accuracy.</li>
        <li><b>Good practice</b> <span class="mk">4 marks</span> Stratified split with a seed; baseline first; confusion matrix; precision / recall / F1 per class (<code>classification_report</code>); k-fold CV for a stable estimate; pick the threshold on a validation set from the cost of FN vs FP; report the final test score once.</li></ol>`,
      tg: { q: '"Accuracy mattum podhaadhu" — medical, spam, fraud examples-oda discuss pannunga; ovvonnukkum costly error-um report panna vendiya metric-um.', a: 'Plan: accuracy enna maraikkudhu (0.992 fraud example, baseline) → medical: FN, recall → spam: FP, precision → fraud: imbalance, recall + precision + F1 → good practice list (stratify, baseline, matrix, report, CV, threshold).' } },
  ],
};

/* ---------- Animations ---------- */
const outBox = s => s ? `<div class="lhead">Output</div><div class="out">${esc2(s)}</div>` : '';
const ANIMS = {
  /* NEW WORD: training set / test set. Shuffle Ravi's 10 students with seed 42 and cut 30% off as the test set */
  split(el){
    const lines = ['rows = 0, 1, …, 9 (n = 10 students)', 'n_test = ⌈0.3 × 10⌉ = 3,  n_train = 10 − 3 = 7', 'order = shuffle(rows, seed = 42)', 'test = the first 3 rows of order', 'train = the other 7 rows', 'check the class shares (Pass / Fail)', 'fit(train) … score(test), once, at the end'];
    const TE = PERM.slice(0, 3), TR = PERM.slice(3);
    const share = idx => { const p = idx.filter(i => STU[i][2] === 'P').length; return `${p} P / ${idx.length - p} F`; };
    const N = lv('n', L2s('number of rows', 'rows ennikkai'), '10', L2s('Ravi\'s 10 students', 'Ravi-oda 10 students'));
    const NT = (hot) => lv('n_test', L2s('rows kept for the test', 'test-ku vechirukura rows'), '3', '⌈0.3 × 10⌉ = ⌈3.0⌉', hot);
    const ORD = (hot) => lv('order', L2s('the shuffled row numbers', 'shuffle aana row numbers'), PERM.join(', '), L2s('RandomState(42): the same seed always gives this order', 'RandomState(42): adhe seed eppovum indha order'), hot);
    const frames = [
      { pic: stuTable(), on: 0, vars: [Object.assign({}, N, { hot: true })],
        cap: ['Ravi\'s 10 training students, in the order they were written down: rows 0 to 9. Before learning anything we will hide some of them.', 'Ravi-oda 10 students, ezhudhuna order-la: rows 0 to 9. Edhuvum kathukkuradhukku munnaadi silarai olichu vekkappoorom.'] },
      { pic: stuTable(), on: 1, vars: [N, NT(true), lv('n_train', L2s('rows left for training', 'training-ku meedhi rows'), '7', '10 − 3', true)],
        cap: ['<code>test_size=0.3</code>: n_test = ⌈0.3 × 10⌉ = <b>3</b> rows (scikit-learn rounds up), so 7 rows remain for training.', '<code>test_size=0.3</code>: n_test = ⌈0.3 × 10⌉ = <b>3</b> rows (scikit-learn mela round pannum), so training-ku 7 rows.'] },
      { pic: stuTable({ order: PERM }), on: 2, vars: [N, NT(), ORD(true)],
        cap: ['Shuffle first. The list was written in order of study hours, so cutting without shuffling would put only the hardest workers in the test set. The seed 42 makes the shuffle repeatable: 8, 1, 5, 0, 7, 2, 9, 4, 3, 6.', 'Modhalla shuffle. List study hours order-la irukku, shuffle pannaama cut pannaa romba padikkuravanga mattum test-la poiduvaanga. Seed 42 shuffle-a repeat panna vaikkum: 8, 1, 5, 0, 7, 2, 9, 4, 3, 6.'] },
      { pic: stuTable({ order: PERM, test: TE, set: true }), on: 3, vars: [NT(), ORD(), lv('test', L2s('the hidden rows', 'olicha rows'), '8, 1, 5', L2s('order[:3] → S9, S2, S6', 'order[:3] → S9, S2, S6'), true)],
        cap: ['The first 3 rows of the shuffled order are the <b>test set</b>: rows 8, 1, 5 (S9, S2, S6). They are locked away: the model never sees them while learning.', 'Shuffle order-la modhal 3 rows <b>test set</b>: rows 8, 1, 5 (S9, S2, S6). Avanga poottu vekkapaduvaanga: kathukkum bodhu model avangala paakkave paakkaadhu.'] },
      { pic: stuTable({ order: PERM, test: TE, train: TR, set: true }), on: 4, vars: [ORD(), lv('test', L2s('the hidden rows', 'olicha rows'), '8, 1, 5', 'order[:3]'), lv('train', L2s('the rows the model learns from', 'model kathukkura rows'), TR.join(', '), 'order[3:]', true)],
        cap: ['The other 7 rows are the <b>training set</b>: 0, 7, 2, 9, 4, 3, 6. Every row is in exactly one part: no row is shared.', 'Matha 7 rows <b>training set</b>: 0, 7, 2, 9, 4, 3, 6. Ovvoru row-um sariyaa oru part-la: entha row-um share illa.'] },
      { pic: stuTable({ order: PERM, test: TE, train: TR, set: true }), on: 5, vars: [lv(L2s('all 10', 'ella 10'), L2s('class shares', 'class shares'), share(PERM), '60% Pass'), lv('train', L2s('class shares', 'class shares'), share(TR), '5 / 7 = 71% Pass'), lv('test', L2s('class shares', 'class shares'), share(TE), '1 / 3 = 33% Pass', true)],
        cap: ['Look at the shares: the whole class is 60% Pass, but this test set is only 33% Pass. With tiny data one shuffle can be unlucky. <code>stratify=y</code> fixes it by keeping the same share of Pass and Fail in both parts.', 'Shares paarunga: muzhu class 60% Pass, aana indha test set 33% Pass dhaan. Chinna data-la oru shuffle unlucky aagalaam. <code>stratify=y</code> rendu parts-laiyum Pass, Fail share-a same-aa vechu idha sari pannum.'] },
      { pic: stuTable({ order: PERM, test: TE, train: TR, set: true }), on: 6, vars: [lv('train', L2s('used by fit', 'fit use pannum'), '7 rows', 'X_train, y_train', true), lv('test', L2s('used once by score', 'score oru thadava use pannum'), '3 rows', 'X_test, y_test', true)],
        cap: ['Now the model is fitted on the 7 training rows only, and scored <b>once</b> on the 3 test rows. That score is our honest estimate for new students. In code: <code>train_test_split(X, y, test_size=0.3, random_state=42)</code>.', 'Ippo model 7 training rows-la mattum fit aagum, 3 test rows-la <b>oru thadava</b> score aagum. Andha score dhaan pudhu students-ku nermaiyaana estimate. Code-la: <code>train_test_split(X, y, test_size=0.3, random_state=42)</code>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Inside train_test_split', 'train_test_split-kulla'), speed: 3400 });
  },

  /* NEW WORD: confusion matrix. Fill it patient by patient at threshold 0.5, then read the metrics */
  cmfill(el){
    const lines = ['p ≥ 0.5 → predict 1 (diabetic), else 0', 'actual 1, predicted 1 → TP (caught)', 'actual 0, predicted 1 → FP (false alarm)', 'actual 1, predicted 0 → FN (missed)', 'actual 0, predicted 0 → TN (cleared)', 'Acc = (TP + TN) / n', 'P = TP / (TP + FP),   R = TP / (TP + FN)'];
    const LINE = { TP: 1, FP: 2, FN: 3, TN: 4 };
    const c = { TP: 0, FP: 0, FN: 0, TN: 0 };
    const cnt = (hot) => lv('TP FP FN TN', L2s('the four counts so far', 'ippo varaikkum naalu counts'), `${c.TP}  ${c.FP}  ${c.FN}  ${c.TN}`, L2s(`${c.TP + c.FP + c.FN + c.TN} patients done`, `${c.TP + c.FP + c.FN + c.TN} patients mudinjudhu`), hot);
    const frames = PAT.map(([id, p, y], i) => {
      const yp = p >= 0.5 ? 1 : 0, k = kindOf(y, yp); c[k]++;
      const en = { TP: 'diabetic and caught', FP: 'healthy but flagged: a false alarm', FN: 'diabetic but missed', TN: 'healthy and cleared' }[k];
      const tg = { TP: 'diabetic, pidichom', FP: 'healthy, aana flag aachu: poi alarm', FN: 'diabetic, aana miss aachu', TN: 'healthy, sariyaa clear' }[k];
      return { pic: `${patTable(0.5, i + 1, id)}<div style="margin-top:8px">${cmBox(c, { hi: k, words: WORDS4 })}</div>`, on: [0, LINE[k]],
        vars: [lv(id, L2s('probability from the model', 'model kudutha probability'), p.toFixed(2), `${p.toFixed(2)} ${yp ? '≥' : '<'} 0.5 → ${yp}`), lv(L2s('actual', 'unmai'), L2s('the truth', 'unmai'), String(y), y ? L2s('diabetic', 'diabetic') : L2s('healthy', 'healthy')), lv(k, L2s('the cell this patient goes into', 'indha patient pogura cell'), String(c[k]), `${k} + 1`, true), cnt()],
        cap: [`${id}: p = ${p.toFixed(2)} ${yp ? '≥' : '<'} 0.5, so the model says <b>${yp}</b>; the truth is <b>${y}</b>: ${en} → <b>${k}</b> becomes ${c[k]}.`, `${id}: p = ${p.toFixed(2)} ${yp ? '≥' : '<'} 0.5, so model <b>${yp}</b> sollum; unmai <b>${y}</b>: ${tg} → <b>${k}</b> ippo ${c[k]}.`] };
    });
    const fin = cmBox(c, { words: WORDS4 });
    frames.push({ pic: `${patTable(0.5, 12)}<div style="margin-top:8px">${fin}</div>`, on: 5, vars: [cnt(), lv('n', L2s('all patients', 'ella patients'), '12', '4 + 2 + 1 + 5'), lv(L2s('accuracy', 'accuracy'), L2s('share of correct answers', 'correct answers pangu'), '0.75', '(4 + 5) / 12 = 9 / 12', true), lv(L2s('baseline', 'baseline'), L2s('"never diabetic"', '"eppovum diabetic illa"'), '0.583', '7 / 12')],
      cap: ['All 12 done: TP 4, FP 2, FN 1, TN 5 (they add up to 12). The diagonal TP + TN = 9 are the correct answers: accuracy 9 / 12 = <b>0.75</b>, against a baseline of 7 / 12 = 0.583.', '12-um mudinjudhu: TP 4, FP 2, FN 1, TN 5 (koottinaa 12). Diagonal TP + TN = 9 correct answers: accuracy 9 / 12 = <b>0.75</b>, baseline 7 / 12 = 0.583.'] });
    frames.push({ pic: `<div>${fin}</div><div class="fbox" style="margin-top:8px">${tex(R`P = \tfrac{4}{4 + 2} = 0.667,\quad R = \tfrac{4}{4 + 1} = 0.8,\quad F_1 = \tfrac{8}{11} = 0.727`)}</div>`, on: 6, vars: [cnt(), lv(L2s('precision', 'precision'), L2s('column "predicted 1": how many flags were right', '"predict 1" column: evlo flags sari'), '0.667', '4 / 6', true), lv(L2s('recall', 'recall'), L2s('row "actual 1": how many diabetics were caught', '"unmai 1" row: evlo diabetics pidichom'), '0.8', '4 / 5', true)],
      cap: ['Read the matrix two ways. Down the <b>predicted 1</b> column: 4 of the 6 flagged patients are diabetic, precision 0.667. Along the <b>actual 1</b> row: 4 of the 5 diabetics were caught, recall 0.8. P6 is the one missed.', 'Matrix-a rendu vazhi padinga. <b>Predict 1</b> column keezha: flag aana 6-la 4 diabetic, precision 0.667. <b>Unmai 1</b> row-la: 5 diabetics-la 4 pidichom, recall 0.8. Miss aanadhu P6.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The counting rules', 'Count panra rules'), speed: 2600 });
  },

  /* PREVIEW: k-fold cross-validation on the breast-cancer data (569 rows, KFold(5), kNN k = 5) */
  kfold(el){
    const code = ['kf = KFold(n_splits=5)', 'scores = []', 'for train_idx, test_idx in kf.split(X):', '    model.fit(X[train_idx], y[train_idx])', '    scores.append(model.score(X[test_idx], y[test_idx]))', 'print(np.mean(scores))'].map(esc2);
    const F = [[0, 113], [114, 227], [228, 341], [342, 455], [456, 568]];
    const strip = (j, done) => `<div class="lhead">${L2s('569 rows cut into 5 folds (in order, no shuffle)', '569 rows 5 folds-aa (order-la, shuffle illa)')}</div><div style="display:flex;gap:4px;margin:6px 0 10px">${F.map(([a, b], i) => `<div style="flex:${b - a + 1};padding:8px 4px;border-radius:6px;text-align:center;font-size:.85em;background:${i === j ? '#fdecea' : j < 0 ? '#eef0f4' : '#e7f6f2'};border:2px solid ${i === j ? '#c9403a' : 'transparent'}"><b>F${i + 1}</b><br>${a}–${b}<br>${b - a + 1} ${L2s('rows', 'rows')}${i === j ? `<br><b style="color:#c9403a">${L2s('TEST', 'TEST')}</b>` : j >= 0 ? `<br><span style="color:#0f766e">${L2s('train', 'train')}</span>` : ''}</div>`).join('')}</div>`;
    const bars = upto => `<table class="t mini">${CV5.slice(0, upto).map((s, i) => `<tr><td>${L2s('round', 'round')} ${i + 1}</td><td>${barCell(s)}</td></tr>`).join('')}</table>`;
    const mean = upto => sum(CV5.slice(0, upto)) / upto;
    const frames = [
      { pic: strip(-1), on: 0, vars: [lv('n', L2s('rows', 'rows'), '569', L2s('212 malignant + 357 benign', '212 malignant + 357 benign')), lv('fold sizes', L2s('rows per fold', 'fold-ku rows'), '114, 114, 114, 114, 113', L2s('569 = 5 × 113 + 4: the first 4 folds get one extra row', '569 = 5 × 113 + 4: modhal 4 folds-ku oru row extra'), true)],
        cap: ['<code>KFold(n_splits=5)</code> cuts the 569 rows, in order, into 5 folds. 569 = 5 × 113 + 4, so the first 4 folds have 114 rows and the last has 113.', '<code>KFold(n_splits=5)</code> 569 rows-a order-la 5 folds-aa cut pannum. 569 = 5 × 113 + 4, so modhal 4 folds-la 114 rows, kadaisi-la 113.'] },
      ...F.map(([a, b], j) => ({ pic: strip(j) + bars(j + 1), on: [2, 3, 4],
        vars: [lv(L2s('round', 'round'), L2s('which fold is the test set', 'endha fold test set'), `${j + 1} of 5`, `F${j + 1}`), lv('test_idx', L2s('the test rows', 'test rows'), `${a}–${b}`, `${b - a + 1} ${L2s('rows', 'rows')}`), lv('train_idx', L2s('all other rows', 'matha ella rows'), String(569 - (b - a + 1)), `569 − ${b - a + 1}`), lv(`scores[${j}]`, L2s('accuracy on this fold', 'indha fold-la accuracy'), CV5[j].toFixed(3), L2s('a fresh model, fitted without this fold', 'indha fold illaama fit aana pudhu model'), true)],
        cap: [`Round ${j + 1}: fold F${j + 1} (rows ${a}–${b}) is the test set; a fresh model is fitted on the other ${569 - (b - a + 1)} rows and scores <b>${CV5[j].toFixed(3)}</b> on F${j + 1}.`, `Round ${j + 1}: fold F${j + 1} (rows ${a}–${b}) test set; matha ${569 - (b - a + 1)} rows-la pudhu model fit aagi F${j + 1}-la <b>${CV5[j].toFixed(3)}</b> score.`] })),
      { pic: strip(-1) + bars(5), on: 5, vars: [lv('scores', L2s('the 5 fold accuracies', '5 fold accuracies'), CV5.map(s => s.toFixed(3)).join(', '), L2s('from 0.860 to 0.965', '0.860-la irundhu 0.965 varai')), lv(L2s('mean', 'mean'), L2s('the cross-validation score', 'cross-validation score'), mean(5).toFixed(3), '4.631 / 5', true)],
        cap: ['Every row was tested exactly once. The CV score is the mean, (0.860 + 0.921 + 0.965 + 0.947 + 0.938) / 5 = <b>0.926</b>. The spread 0.860 to 0.965 shows how much a single split could have fooled us.', 'Ovvoru row-um sariyaa oru thadava test aachu. CV score = mean = <b>0.926</b>. 0.860-la irundhu 0.965 varai spread: oru single split evlo emaathirukkalaam nu kaattudhu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 3000 });
  },

  /* CODE TRACE: the evaluate function, pair by pair */
  codetrace(el){
    const code = ['def evaluate(y_true, y_pred):', '    tp = fp = fn = tn = 0', '    for t, p in zip(y_true, y_pred):', '        if t == 1 and p == 1:', '            tp += 1', '        elif t == 0 and p == 1:', '            fp += 1', '        elif t == 1 and p == 0:', '            fn += 1', '        else:', '            tn += 1', '    precision = tp / (tp + fp) if tp + fp else 0.0', '    recall = tp / (tp + fn) if tp + fn else 0.0', '    return tp, fp, fn, tn, precision, recall', '', 'result = evaluate([1, 0, 1, 1, 0, 0], [1, 1, 0, 1, 1, 0])', 'print(result)'].map(esc2);
    const YT = [1, 0, 1, 1, 0, 0], YP = [1, 1, 0, 1, 1, 0];
    const KS = YT.map((t, i) => kindOf(t, YP[i]));
    const pairs = (cur, done) => `<table class="t mini" style="text-align:center"><tr><th>i</th>${YT.map((_, i) => `<th style="${i === cur ? HL : ''}">${i}</th>`).join('')}</tr><tr><td>t (y_true)</td>${YT.map((v, i) => `<td style="${i === cur ? HL : ''}">${v}</td>`).join('')}</tr><tr><td>p (y_pred)</td>${YP.map((v, i) => `<td style="${i === cur ? HL : ''}">${v}</td>`).join('')}</tr><tr><td>${L2s('cell', 'cell')}</td>${KS.map((k, i) => `<td>${i < done ? KTAG(k) : ''}</td>`).join('')}</tr></table>`;
    const st = { TP: 0, FP: 0, FN: 0, TN: 0 };
    const cv = hot => lv('tp fp fn tn', L2s('the four counters', 'naalu counters'), `${st.TP} ${st.FP} ${st.FN} ${st.TN}`, L2s('added up so far', 'ippo varaikkum'), hot);
    const pic = (cur, done, maths, out) => `${pairs(cur, done)}<div class="lhead" style="margin-top:8px">${L2s('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${outBox(out)}`;
    const BR = { TP: [3, 4], FP: [3, 5, 6], FN: [3, 5, 7, 8], TN: [3, 5, 7, 9, 10] };
    const frames = [
      { pic: pic(-1, 0, T(R`TP, FP, FN, TN \to P, R`)), on: 0, vars: [], cap: ['Define <code>evaluate(y_true, y_pred)</code>. Its lines run only when it is <b>called</b>.', '<code>evaluate(y_true, y_pred)</code>-a define pannrom. <b>Call</b> pannum bodhu dhaan ulla lines run aagum.'] },
      { pic: pic(-1, 0, T(R`y = (1,0,1,1,0,0),\ \hat{y} = (1,1,0,1,1,0)`)), on: 15, vars: [lv('y_true', L2s('the truth for 6 rows', '6 rows-oda unmai'), '[1, 0, 1, 1, 0, 0]', L2s('the first argument', 'first argument'), true), lv('y_pred', L2s('the model\'s answers', 'model answers'), '[1, 1, 0, 1, 1, 0]', L2s('the second argument', 'rendaavadhu argument'), true)],
        cap: ['The call: six true labels and six predictions go into the function.', 'Call: aaru unmai labels-um aaru predictions-um function-kulla pogudhu.'] },
      { pic: pic(-1, 0, T(R`TP = FP = FN = TN = 0`)), on: 1, vars: [cv(true)], cap: ['All four counters start at 0.', 'Naalu counters-um 0-la start.'] },
    ];
    KS.forEach((k, i) => {
      st[k]++;
      const why = { TP: ['t = 1 and p = 1: the first test is true', 't = 1, p = 1: first test true'], FP: ['t = 0 and p = 1: the first test fails, the second is true', 't = 0, p = 1: first test fail, rendaavadhu true'], FN: ['t = 1 and p = 0: the first two tests fail, the third is true', 't = 1, p = 0: modhal rendu fail, moonaavadhu true'], TN: ['t = 0 and p = 0: no test is true, so the else runs', 't = 0, p = 0: endha test-um true illa, so else run aagum'] }[k];
      frames.push({ pic: pic(i, i + 1, T(`(t, p) = (${YT[i]}, ${YP[i]}) \\Rightarrow ${k}`)), on: [2, ...BR[k]],
        vars: [lv('t, p', L2s(`pair number ${i}`, `pair number ${i}`), `${YT[i]}, ${YP[i]}`, `zip → y_true[${i}], y_pred[${i}]`), lv(k.toLowerCase(), L2s('the counter that grows', 'valarra counter'), String(st[k]), `${st[k] - 1} + 1`, true), cv()],
        cap: [`Pair ${i}: ${why[0]}, so <code>${k.toLowerCase()} += 1</code> → ${k.toLowerCase()} = ${st[k]}.`, `Pair ${i}: ${why[1]}, so <code>${k.toLowerCase()} += 1</code> → ${k.toLowerCase()} = ${st[k]}.`] });
    });
    frames.push(
      { pic: pic(-1, 6, T(R`P = \tfrac{TP}{TP + FP} = \tfrac{2}{2 + 2} = 0.5`)), on: 11, vars: [cv(), lv('precision', L2s('of the 4 rows called 1, the share right', '1 nu sonna 4 rows-la sari pangu'), '0.5', 'tp + fp = 4 ≠ 0 → 2 / 4', true)],
        cap: ['Precision: tp + fp = 4 is not 0, so the division runs: 2 / 4 = <b>0.5</b>. Rows 1 and 4 were false alarms.', 'Precision: tp + fp = 4, 0 illa, so division run aagum: 2 / 4 = <b>0.5</b>. Rows 1, 4 poi alarms.'] },
      { pic: pic(-1, 6, T(R`R = \tfrac{TP}{TP + FN} = \tfrac{2}{2 + 1} = 0.6667`)), on: 12, vars: [cv(), lv('precision', '', '0.5', '2 / 4'), lv('recall', L2s('of the 3 real 1s, the share caught', '3 unmai 1-la pidicha pangu'), '0.6667', 'tp + fn = 3 → 2 / 3', true)],
        cap: ['Recall: 2 of the 3 real positives were caught (row 2 was missed): 2 / 3 = <b>0.6667</b>.', 'Recall: 3 unmai positives-la 2 pidichom (row 2 miss): 2 / 3 = <b>0.6667</b>.'] },
      { pic: pic(-1, 6, T(R`(TP, FP, FN, TN, P, R) = (2, 2, 1, 1, 0.5, 0.667)`)), on: 13, vars: [cv(), lv('return', L2s('a tuple of six values', 'aaru values tuple'), '(2, 2, 1, 1, 0.5, 0.667)', L2s('goes back to the caller', 'call pannavangalukku thirumbi pogum'), true)],
        cap: ['<code>return</code> sends the six numbers back as one tuple.', '<code>return</code> aaru numbers-ayum oru tuple-aa thirumba anuppum.'] },
      { pic: pic(-1, 6, T(R`\text{Acc} = \tfrac{2 + 1}{6} = 0.5,\ F_1 = \tfrac{4}{4 + 2 + 1} = 0.571`), '(2, 2, 1, 1, 0.5, 0.6666666666666666)'), on: 16, vars: [lv('result', L2s('what the function returned', 'function return pannadhu'), '(2, 2, 1, 1, 0.5, 0.6666666666666666)', L2s('printed with all digits', 'ella digits-oda print'), true)],
        cap: ['<code>print(result)</code> shows the tuple; 2 / 3 prints with all its digits. From the same counts: accuracy 3 / 6 = 0.5 and F1 = 4 / 7 = 0.571. A model that never says 1 would make tp + fp = 0, and the guard returns 0.0 instead of crashing.', '<code>print(result)</code> tuple-a kaattum; 2 / 3 ella digits-oda print aagum. Adhe counts-la: accuracy 3 / 6 = 0.5, F1 = 4 / 7 = 0.571. 1-e sollaadha model-ku tp + fp = 0, guard crash aagaama 0.0 return pannum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Train / test split', R`n_{test} = \lceil s \cdot n \rceil,\quad n_{train} = n - n_{test}`, 'train_test_split(X, y, test_size=s, random_state=seed, stratify=y).'],
  ['Accuracy and error rate', R`\text{Acc} = \frac{TP + TN}{n},\qquad \text{Err} = \frac{FP + FN}{n} = 1 - \text{Acc}`, 'Share of correct answers; always compare with the majority baseline.'],
  ['Precision', R`P = \frac{TP}{TP + FP}`, 'When the model says Yes, how often it is right (spam filter).'],
  ['Recall (sensitivity)', R`R = \frac{TP}{TP + FN}`, 'Of the real Yes rows, how many are caught (disease, fraud).'],
  ['Specificity', R`\text{Spec} = \frac{TN}{TN + FP}`, 'Of the real No rows, how many are cleared.'],
  ['F1 score', R`F_1 = \frac{2PR}{P + R} = \frac{2\,TP}{2\,TP + FP + FN}`, 'Harmonic mean: high only when precision and recall are both high.'],
  ['MAE, MSE, RMSE', R`\text{MAE} = \tfrac{1}{n}\sum |e_i|,\ \ \text{MSE} = \tfrac{1}{n}\sum e_i^2,\ \ \text{RMSE} = \sqrt{\text{MSE}}`, 'Errors of a number prediction, e = prediction − truth; RMSE punishes big errors.'],
  ['k-fold cross-validation', R`\text{CV} = \frac{1}{k}\sum_{j=1}^{k} \text{score}_j,\quad |F_j| = \lfloor n/k \rfloor \text{ or } \lfloor n/k \rfloor + 1`, 'Every row is tested once; k models are trained.'],
];
const PH_TG = {
  'train_test_split(X, y, test_size=s, random_state=seed, stratify=y).': `train_test_split(X, y, test_size=s, random_state=seed, stratify=y).`,
  'Share of correct answers; always compare with the majority baseline.': `Correct answers pangu; eppovum majority baseline-oda compare pannunga.`,
  'When the model says Yes, how often it is right (spam filter).': `Model Yes sonnaa evlo thadava sari (spam filter).`,
  'Of the real Yes rows, how many are caught (disease, fraud).': `Unmaiyaana Yes rows-la evlo pidichom (noi, fraud).`,
  'Of the real No rows, how many are cleared.': `Unmaiyaana No rows-la evlo sariyaa clear.`,
  'Harmonic mean: high only when precision and recall are both high.': `Harmonic mean: precision, recall rendum high-aa irundhaa mattum high.`,
  'Errors of a number prediction, e = prediction − truth; RMSE punishes big errors.': `Number prediction errors, e = prediction − unmai; RMSE periya errors-ku adhiga thandanai.`,
  'Every row is tested once; k models are trained.': `Ovvoru row-um oru thadava test; k models train aagum.`,
};

LESSONS.push({
 num: 9, co: '—', k: 'K2', title: 'Train, test and evaluate a model',
 sub: 'Split data fairly with a seed, beat the baseline, read a confusion matrix, compute accuracy, precision, recall, F1 and RMSE by hand and in scikit-learn, and spot overfitting with k-fold cross-validation',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
