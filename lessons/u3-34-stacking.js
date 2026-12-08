/* Topic 34 · Stacking (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* The tiny hand example: 6 students, 3 folds, 2 base models.
   row = [hours studied per week, attendance %, passed (1) / failed (0)] */
const ROWS = [[5, 85, 1], [9, 65, 0], [2, 80, 0], [10, 95, 1], [4, 90, 1], [3, 50, 0]];
const SN = i => 'S' + (i + 1);
const FOLDS = [[0, 1], [2, 3], [4, 5]];
const foldOf = i => FOLDS.findIndex(f => f.includes(i));
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const sig = z => 1 / (1 + Math.exp(-z));
/* model A: 1-nearest neighbour on hours (returns the label of the closest training student) */
const nnA = (train, r) => train.reduce((b, t) => Math.abs(t[0] - r[0]) < Math.abs(b[0] - r[0]) ? t : b)[2];
const nnWho = (train, r) => train.reduce((b, t) => Math.abs(t[0] - r[0]) < Math.abs(b[0] - r[0]) ? t : b);
/* model B: decision stump "attendance ≥ 75?" — share of passes on the same side of the split */
const sideOf = (train, r) => train.filter(t => (t[1] >= 75) === (r[1] >= 75));
const stB = (train, r) => { const s = sideOf(train, r); return s.length ? sum(s.map(t => t[2])) / s.length : 0.5; };
const frac = (train, r) => { const s = sideOf(train, r); return `${sum(s.map(t => t[2]))}/${s.length}`; };
const trainOf = f => ROWS.filter((_, i) => !FOLDS[f].includes(i));
const OOF = ROWS.map((r, i) => { const tr = trainOf(foldOf(i)); return [nnA(tr, r), stB(tr, r)]; });
const INS = ROWS.map(r => [nnA(ROWS, r), stB(ROWS, r)]);
const Y = ROWS.map(r => r[2]);
const accOf = (M, j) => M.filter((m, i) => (m[j] >= 0.5 ? 1 : 0) === Y[i]).length;
/* the meta-learner weights we "give" for the hand example */
const W = [-2, 1, 3];
const zOf = (w, p) => w[0] + p.reduce((s, v, j) => s + w[j + 1] * v, 0);
/* the doctors' panel of the story */
const DOC_W = [-1.5, 2.0, 0.5, 1.0];
const PAT1 = [0.80, 0.30, 0.60], PAT2 = [0.15, 0.90, 0.55];
/* 12 validation rows (p1, p2, y) for the meta-weight lab */
const VAL = [[0.90, 0.70, 1], [0.80, 0.62, 1], [0.35, 0.66, 1], [0.40, 0.58, 1], [0.70, 0.45, 1], [0.65, 0.52, 1],
             [0.10, 0.30, 0], [0.75, 0.35, 0], [0.60, 0.42, 0], [0.20, 0.48, 0], [0.30, 0.55, 0], [0.15, 0.25, 0]];
/* leakage numbers from sklearn (make_classification, 420 training rows, 180 test rows; tree + 5-NN + GaussianNB)
   depth, tree in-sample acc, tree OOF acc, tree test acc, leaky meta train acc, leaky stack test, honest meta train, honest stack test, leaky tree weight, honest tree weight */
const GAP = [[1, 0.71, 0.633, 0.667, 0.886, 0.783, 0.829, 0.783, -0.14, -0.52], [2, 0.726, 0.64, 0.667, 0.886, 0.783, 0.831, 0.783, 0.72, -0.42], [3, 0.812, 0.726, 0.728, 0.888, 0.8, 0.826, 0.783, 1.63, 0.76], [4, 0.848, 0.724, 0.756, 0.893, 0.8, 0.836, 0.789, 2.03, 0.88], [5, 0.881, 0.733, 0.722, 0.902, 0.789, 0.831, 0.794, 2.81, 0.72], [6, 0.9, 0.721, 0.7, 0.919, 0.744, 0.824, 0.783, 3.56, 0.63], [7, 0.917, 0.726, 0.717, 0.943, 0.717, 0.829, 0.789, 4.06, 0.45], [8, 0.945, 0.714, 0.7, 0.952, 0.722, 0.826, 0.789, 4.61, 0.51], [9, 0.969, 0.702, 0.722, 0.969, 0.722, 0.829, 0.783, 5.07, 0.27], [10, 0.981, 0.707, 0.706, 0.983, 0.706, 0.824, 0.789, 5.41, 0.34], [11, 0.988, 0.71, 0.706, 0.988, 0.711, 0.824, 0.789, 5.71, 0.37], [12, 1.0, 0.71, 0.689, 1.0, 0.689, 0.829, 0.789, 5.89, 0.33]];

const showP = v => (v === 0 || v === 1) ? String(v) : f3(v);
const pcol = (v, y) => `<b style="color:${(v >= 0.5 ? 1 : 0) === y ? 'var(--acc)' : 'var(--red)'}">${showP(v)}</b>`;
const DATA_TABLE = (en = true) => `<table class="t"><tr><th>${en ? 'Student' : 'Student'}</th><th>${en ? 'Hours / week' : 'Hours / vaaram'}</th><th>${en ? 'Attendance %' : 'Attendance %'}</th><th>${en ? 'Passed? y' : 'Pass-aa? y'}</th><th>${en ? 'Fold' : 'Fold'}</th></tr>${ROWS.map((r, i) => `<tr><td>${SN(i)}</td><td>${r[0]}</td><td>${r[1]}</td><td><b style="color:${r[2] ? 'var(--acc)' : 'var(--red)'}">${r[2]}</b></td><td>${foldOf(i) + 1}</td></tr>`).join('')}</table>`;
const META_TABLE = (en = true, M = OOF, title) => `<table class="t"><tr><th>${en ? 'Student' : 'Student'}</th><th>${en ? 'predicted by' : 'predict pannadhu'}</th><th>p<sub>A</sub> (1-NN)</th><th>p<sub>B</sub> (stump)</th><th>y</th></tr>${ROWS.map((r, i) => `<tr><td>${SN(i)}</td><td>${title || (en ? `fold-${foldOf(i) + 1} models` : `fold-${foldOf(i) + 1} models`)}</td><td>${pcol(M[i][0], r[2])}</td><td>${pcol(M[i][1], r[2])}</td><td>${r[2]}</td></tr>`).join('')}<tr><td colspan="2"><b>${en ? 'correct (≥ 0.5 → 1)' : 'correct (≥ 0.5 → 1)'}</b></td><td><b>${accOf(M, 0)}/6</b></td><td><b>${accOf(M, 1)}/6</b></td><td></td></tr></table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python used in several places ── */
const PY_TINY = `rows = [  # (hours per week, attendance %, passed?)
    (5, 85, 1), (9, 65, 0), (2, 80, 0),
    (10, 95, 1), (4, 90, 1), (3, 50, 0),
]
folds = [[0, 1], [2, 3], [4, 5]]

def model_a(train, row):           # 1-nearest neighbour on hours
    best = min(train, key=lambda r: abs(r[0] - row[0]))
    return best[2]

def model_b(train, row):           # stump: attendance >= 75 ?
    side = [r for r in train if (r[1] >= 75) == (row[1] >= 75)]
    return sum(r[2] for r in side) / len(side)

meta = [None] * len(rows)
for k, test_idx in enumerate(folds):
    train = [r for i, r in enumerate(rows) if i not in test_idx]
    for i in test_idx:
        meta[i] = (model_a(train, rows[i]), round(model_b(train, rows[i]), 3))
print(meta)`;
const PY_DATA = `X, y = make_classification(n_samples=600, n_features=8, n_informative=4, n_redundant=2,
                           flip_y=0.05, class_sep=0.8, random_state=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)`;
const PY_IMPORTS = `import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, cross_val_predict, KFold
from sklearn.base import clone
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LogisticRegression`;
const PY_SK = `from sklearn.ensemble import StackingClassifier
from sklearn.linear_model import LogisticRegression

stack = StackingClassifier(
    estimators=[("tree", DecisionTreeClassifier(max_depth=5)),
                ("knn", KNeighborsClassifier(n_neighbors=5)),
                ("nb", GaussianNB())],
    final_estimator=LogisticRegression(),   # the meta-learner
    cv=5,                                    # out-of-fold predictions
    stack_method="predict_proba",            # probabilities as meta-features
    passthrough=False)                       # True: meta also sees X
stack.fit(X_tr, y_tr)
print(stack.score(X_te, y_te))`;

/* ---------- Real life first: the chief doctor and her panel ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The chief doctor who learns whom to trust', b: `
    <p class="big">A patient with chest pain comes to a multi-speciality hospital in Coimbatore. Three doctors look at the case and each gives a <b>chance of a heart attack in the next month</b>: the <b>cardiologist</b> says 0.80, the <b>radiologist</b> (from the scan) says 0.30, the <b>general physician</b> says 0.60. The chief doctor, Dr. Meena, must decide.</p>
    <ul class="pts">
      <li><b>Option 1, voting (Topic 28):</b> two of three say "yes" (≥ 0.5), so admit. Or average: ${T(R`\tfrac{0.80 + 0.30 + 0.60}{3} = 0.567`)}. Every doctor counts the same.</li>
      <li><b>Option 2, what Dr. Meena really does:</b> over 500 past cases she has seen <b>who is right how often</b>. The cardiologist is the most reliable for chest pain, the radiologist often over-alarms or under-alarms, the GP is in between. So she gives them <b>different weights</b>: ${T(R`z = -1.5 + 2.0\,p_{\text{card}} + 0.5\,p_{\text{rad}} + 1.0\,p_{\text{GP}} = 0.85`)}, and turns it into a chance with the sigmoid: ${T(R`\sigma(0.85) = 0.70`)}.</li>
      <li><b>But how did she judge them fairly?</b> Only on cases where each doctor gave his opinion <b>before</b> the result was known. If she scored a doctor on cases whose results he had already read, every doctor would look perfect, and her weights would be rubbish. In ML this mistake is called <b>leakage</b>.</li>
    </ul>
    <div class="remember"><b>This is stacking</b> (stacked generalisation, Wolpert 1992). <b>Level 0:</b> several different models (the doctors) each give a prediction. <b>Level 1:</b> a <b>meta-learner</b> (the chief) is trained on those predictions to learn how to combine them. The predictions it learns from must be <b>out-of-fold</b>: made by models that never saw those rows.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏆 <b>Kaggle</b>: almost every winning solution stacks many models</div><div>🎬 <b>Netflix Prize</b>: the winners blended over 100 models</div><div>🏦 <b>Banks</b>: credit scores that combine a tree model, a logistic model and rules</div><div>🩺 <b>Medical AI</b>: combine an image model, a lab-test model and a history model</div></div>`,
  tb: `
    <p class="big">Coimbatore-la oru multi-speciality hospital-ku chest pain-oda oru patient varaaru. Moonu doctors case-a paathu ovvorutharum <b>adutha maasam heart attack vara chance</b> solraanga: <b>cardiologist</b> 0.80, <b>radiologist</b> (scan paathu) 0.30, <b>general physician</b> 0.60. Chief doctor Dr. Meena mudivu edukkanum.</p>
    <ul class="pts">
      <li><b>Option 1, voting (Topic 28):</b> moonu-la rendu per "yes" (≥ 0.5) solraanga, so admit. Illa average: ${T(R`\tfrac{0.80 + 0.30 + 0.60}{3} = 0.567`)}. Ella doctor-um same mukkiyathuvam.</li>
      <li><b>Option 2, Dr. Meena unmaiyila pannuradhu:</b> 500 pazhaya cases-la <b>yaaru evlo thadava correct</b> nu paathirukkaanga. Chest pain-ku cardiologist dhaan romba reliable, radiologist adikkadi over-alarm illa under-alarm pannuvaar, GP naduvula. So avangalukku <b>vera vera weights</b>: ${T(R`z = -1.5 + 2.0\,p_{\text{card}} + 0.5\,p_{\text{rad}} + 1.0\,p_{\text{GP}} = 0.85`)}, appuram sigmoid vechu chance-aa maathuvaanga: ${T(R`\sigma(0.85) = 0.70`)}.</li>
      <li><b>Aana avangala fair-aa epdi judge pannaanga?</b> Result theriyuradhukku <b>munnaadi</b> doctor opinion sonna cases-la mattum. Result already padicha cases-la oru doctor-a score panna, ella doctor-um perfect-aa theriyuvaanga, weights waste aagidum. ML-la indha thappu-ku peru <b>leakage</b>.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan stacking</b> (stacked generalisation, Wolpert 1992). <b>Level 0:</b> vera vera models (doctors) ovvonnum oru prediction kudukkum. <b>Level 1:</b> andha predictions mela oru <b>meta-learner</b> (chief) train aagi, avangala epdi combine pannanum nu kathukkum. Adhu kathukkura predictions <b>out-of-fold</b>-aa irukkanum: andha rows-a paakkaadha models panna predictions.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏆 <b>Kaggle</b>: kittatthatta ella winning solutions-um niraiya models-a stack pannum</div><div>🎬 <b>Netflix Prize</b>: jeyichavanga 100-ku mela models blend pannaanga</div><div>🏦 <b>Banks</b>: tree model, logistic model, rules-a serkkura credit scores</div><div>🩺 <b>Medical AI</b>: image model, lab-test model, history model-a serkkuradhu</div></div>`,
  help: { say: 'Voting gives every model the same say. Stacking trains a second model (the meta-learner) on the first models\' predictions, so it can give a reliable model more weight and a noisy one less, and even correct a model that is always too high or too low.',
    steps: [['Simple average of the three chances:', R`\bar p = \tfrac{0.80 + 0.30 + 0.60}{3} = \tfrac{1.70}{3} = 0.567`], ['Majority vote (each says yes if p ≥ 0.5):', R`\text{yes, no, yes} \Rightarrow \text{yes (2 of 3)}`], ['Dr. Meena\'s weighted score:', R`z = -1.5 + 2.0(0.80) + 0.5(0.30) + 1.0(0.60) = -1.5 + 1.6 + 0.15 + 0.6 = 0.85`], ['Sigmoid turns z into a chance:', R`\sigma(0.85) = \frac{1}{1 + e^{-0.85}} = \frac{1}{1 + 0.4274} = 0.701`], ['A second patient: cardiologist 0.15, radiologist 0.90, GP 0.55. Vote says yes (2 of 3), average 0.533; the chief:', R`z = -1.5 + 0.30 + 0.45 + 0.55 = -0.20,\ \ \sigma(-0.20) = 0.450 \Rightarrow \text{no}`]],
    answer: 'Voting: 0.567 (yes). Stacking (chief): 0.701 for patient 1; for patient 2 the chief says no (0.450) although 2 of 3 doctors say yes, because she trusts the cardiologist most.',
    tg: { say: 'Voting ella model-kkum same mukkiyathuvam kudukkum. Stacking, first models-oda predictions mela oru second model-a (meta-learner) train pannum; adhanaala reliable model-ku adhiga weight, noisy model-ku kammi weight kudukkalaam, eppovum adhigamaa illa kammiyaa sollura model-ayum correct pannalaam.',
      steps: ['Moonu chances-oda simple average:', 'Majority vote (p ≥ 0.5-na yes):', 'Dr. Meena-oda weighted score:', 'Sigmoid z-a chance-aa maathum:', 'Rendaavadhu patient: cardiologist 0.15, radiologist 0.90, GP 0.55. Vote yes (3-la 2), average 0.533; chief:'],
      answer: 'Voting: 0.567 (yes). Stacking (chief): patient 1-ku 0.701; patient 2-ku 3-la 2 doctors yes sonnaalum chief no (0.450) solraanga, yenna cardiologist-a dhaan romba nambuvaanga.' } },
  check: { q: 'Cardiologist 0.15, radiologist 0.90, GP 0.55. Two of three say yes. Why can the chief still say no?', opts: [['She has learnt from past cases that the cardiologist deserves much more weight', 'Cardiologist-ku romba adhiga weight venum nu pazhaya cases-la kathukittaanga'], ['The average of the three is below 0.5', 'Moonu per average 0.5-ku keezha'], ['Majority voting always says no when doctors disagree', 'Doctors othukkalanaa majority voting eppovum no sollum']], ans: 0,
    why: 'The average is 0.533 (above 0.5) and the vote is yes. Only a learnt, unequal weighting (2.0 for the cardiologist, 0.5 for the radiologist) can turn the decision to no: z = −0.20, σ = 0.450.', hint: 'Work out the average first. Is it really below 0.5?',
    tg: { q: 'Cardiologist 0.15, radiologist 0.90, GP 0.55. Moonu-la rendu per yes. Appavum chief yen no sollalaam?', why: 'Average 0.533 (0.5-ku mela), vote yes. Kathukitta unequal weights (cardiologist 2.0, radiologist 0.5) mattum dhaan mudivai no-va maathum: z = −0.20, σ = 0.450.', hint: 'Modhalla average kandupidinga. Adhu unmaiyaave 0.5-ku keezhaa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`D = D_1 \cup D_2 \cup \dots \cup D_k`, 'kf = KFold(n_splits=k, shuffle=True, random_state=0)', 'cut the training rows into k folds', 'training rows-a k folds-aa vettu'],
  ['#0f766e', R`h_j^{(-f)} \text{ trained on } D \setminus D_f`, 'm = clone(base).fit(X[tr], y[tr])', 'a fresh copy of base model j learns WITHOUT fold f', 'base model j-oda pudhu copy fold f ILLAAMA kathukkum'],
  ['#d97706', R`z_{ij} = h_j^{(-f(i))}(x_i)`, 'M[va, j] = m.predict_proba(X[va])[:, 1]', 'out-of-fold prediction: row i is predicted by a model that never saw it', 'out-of-fold prediction: row i-a adha paakkaadha model predict pannum'],
  ['#6d4bc2', R`Z = [z_{ij}]_{n \times M}`, 'cross_val_predict(base, X, y, cv=kf, method="predict_proba")[:, 1]', 'one column per base model: the meta-feature table', 'base model-ku oru column: meta-feature table'],
  ['#c9403a', R`g = \arg\min_g \sum_i \ell(y_i, g(z_i))`, 'meta = LogisticRegression().fit(M, y)', 'level 1: the meta-learner learns from (meta-features, true y)', 'level 1: meta-learner (meta-features, unmaiyaana y)-la irundhu kathukkum'],
  ['#0f766e', R`h_j \text{ refit on all of } D`, 'finals = [clone(b).fit(X, y) for b in bases]', 'for new rows, each base model is retrained on all training rows', 'pudhu rows-ku ovvoru base model-um ella training rows-layum marubadi train aagum'],
  ['#2e44b8', R`\hat p(x) = \sigma\big(w_0 + \textstyle\sum_j w_j h_j(x)\big)`, 'meta.predict_proba(np.column_stack(cols))[:, 1]', 'final stacked probability for a new row', 'pudhu row-ku final stacked probability'],
  ['#d97706', R`\sigma(z) = \frac{1}{1 + e^{-z}}`, '1 / (1 + math.exp(-z))', 'sigmoid: any number z → a chance between 0 and 1', 'sigmoid: endha z-um → 0-kkum 1-kkum naduvula chance'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of stacking is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the method with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, method-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why <code>clone</code>?</b> <code>clone(base)</code> makes a fresh, untrained copy with the same settings. If you call <code>base.fit</code> inside the loop, every fold overwrites the same object, and the model you keep at the end has seen the last fold\'s training rows only. <b>Why <code>[:, 1]</code>?</b> For two classes <code>predict_proba</code> returns two columns (P(0), P(1)) that add to 1; one of them is enough, so StackingClassifier also keeps only one.', '<b>Yen <code>clone</code>?</b> <code>clone(base)</code> same settings-oda pudhu, train aagaadha copy pannum. Loop-kulla <code>base.fit</code> call panna, ovvoru fold-um ore object-a overwrite pannum; kadaisila neenga vechukkura model kadaisi fold training rows-a mattum paathirukkum. <b>Yen <code>[:, 1]</code>?</b> Rendu classes-ku <code>predict_proba</code> rendu columns (P(0), P(1)) kudukkum, add panna 1; onnu podhum, adhanaala StackingClassifier-um onnu mattum vechukkum.')}</div>`,
  help: { say: 'Stacking in code is two loops and two fits: loop over folds and base models to fill the out-of-fold table, fit the meta-learner on that table, then refit every base model on all rows for use on new data.',
    formula: [[R`z_{ij} = h_j^{(-f(i))}(x_i),\qquad \hat p(x) = g\big(h_1(x), \dots, h_M(x)\big)`, L2s('training uses out-of-fold predictions; prediction uses the refitted models', 'training out-of-fold predictions use pannum; prediction refit aana models use pannum')]],
    steps: [['Split the n training rows into k folds.', R`|D_f| \approx n/k`], ['For every fold f and base model j: fit on the other folds, predict fold f.', R`k \times M \text{ fits}`], ['The table Z has one row per training row and one column per base model.', R`Z \in [0,1]^{n \times M}`], ['Fit the meta-learner on (Z, y).', R`1 \text{ fit}`], ['Refit each base model on all n rows for new data.', R`M \text{ fits}`]],
    answer: 'Total fits = k·M + 1 + M; with k = 5 and M = 3: 15 + 1 + 3 = 19.',
    tg: { say: 'Code-la stacking rendu loops, rendu fits: folds, base models mela loop panni out-of-fold table-a nirappu, andha table mela meta-learner-a fit pannu, appuram pudhu data-ku ovvoru base model-ayum ella rows-layum refit pannu.',
      steps: ['n training rows-a k folds-aa piringa.', 'Ovvoru fold f, base model j-kkum: matha folds-la fit, fold f-a predict.', 'Table Z-la training row-ku oru row, base model-ku oru column.', '(Z, y) mela meta-learner-a fit pannunga.', 'Pudhu data-ku ovvoru base model-ayum ella n rows-layum refit.'],
      answer: 'Mottha fits = k·M + 1 + M; k = 5, M = 3-ku: 15 + 1 + 3 = 19.' } },
  check: { q: 'Which line makes sure row i is predicted by a model that never saw it?', opts: ['<code>m = clone(base).fit(X[tr], y[tr])</code> followed by <code>M[va, j] = m.predict_proba(X[va])[:, 1]</code>', '<code>finals = [clone(b).fit(X, y) for b in bases]</code>', '<code>meta = LogisticRegression().fit(M, y)</code>'], ans: 0,
    why: 'The model is fitted on the rows tr (the other folds) and used only on the rows va (this fold). tr and va never overlap, so every entry of M is out-of-fold.', hint: 'Look for the line where training rows and predicted rows are different sets.',
    tg: { q: 'Row i-a adha paakkaadha model predict pannum nu endha line uruthi pannudhu?', why: 'Model rows tr-la (matha folds) fit aagi rows va-la (indha fold) mattum use aagudhu. tr, va overlap aagave aagaadhu, so M-oda ovvoru entry-um out-of-fold.', hint: 'Training rows-um predict aagura rows-um vera vera sets-aa irukura line-a thedunga.' } } };

/* ---------- pictures used on the slides ---------- */
const FOLD_GRID = (en = true, k = 3) => `<table class="t mini" style="text-align:center"><tr><th>${en ? 'model' : 'model'}</th>${ROWS.map((_, i) => `<th>${SN(i)}</th>`).join('')}<th>${en ? 'fills' : 'nirappum'}</th></tr>${FOLDS.map((f, j) => `<tr><td><b>${en ? 'fold-' + (j + 1) + ' model' : 'fold-' + (j + 1) + ' model'}</b></td>${ROWS.map((_, i) => f.includes(i) ? `<td style="background:#fff7e6;color:#b45309"><b>${en ? 'predict' : 'predict'}</b></td>` : `<td style="background:#e6f4f1;color:#0f766e">${en ? 'train' : 'train'}</td>`).join('')}<td>${f.map(SN).join(', ')}</td></tr>`).join('')}</table>`;
const VAL_SUM = (en = true) => { const r = [[en ? 'Model A alone (p₁ ≥ 0.5)' : 'Model A mattum (p₁ ≥ 0.5)', [-0.5, 1, 0]], [en ? 'Model B alone (p₂ ≥ 0.5)' : 'Model B mattum (p₂ ≥ 0.5)', [-0.5, 0, 1]], [en ? 'Simple average (p₁ + p₂)/2 ≥ 0.5' : 'Simple average (p₁ + p₂)/2 ≥ 0.5', [-1, 1, 1]], [en ? 'Meta-learner z = −4 + 2p₁ + 6p₂ ≥ 0' : 'Meta-learner z = −4 + 2p₁ + 6p₂ ≥ 0', [-4, 2, 6]]];
  return `<table class="t"><tr><th>${en ? 'Combination' : 'Combination'}</th><th>${en ? 'correct of 12' : '12-la correct'}</th></tr>${r.map(([n, w]) => { const c = VAL.filter(v => (zOf(w, [v[0], v[1]]) >= -1e-9 ? 1 : 0) === v[2]).length; return `<tr><td>${n}</td><td><b style="color:${c === 12 ? 'var(--acc)' : c >= 10 ? '#b45309' : 'var(--red)'}">${c}/12</b></td></tr>`; }).join('')}</table>`; };
const ENS_TABLE = (en = true) => `<table class="t mini"><tr><th>${en ? 'Method (topic)' : 'Method (topic)'}</th><th>${en ? 'How the members are trained' : 'Members epdi train aagudhu'}</th><th>${en ? 'Combine rule' : 'Combine rule'}</th><th>${en ? 'Mainly reduces' : 'Mainly kammi pannuradhu'}</th><th>${en ? 'Parallel / sequential' : 'Parallel / sequential'}</th><th>${en ? 'Example (Python)' : 'Example (Python)'}</th></tr>
  <tr><td><b>Voting</b> (28)</td><td>${en ? 'different models, same data' : 'vera vera models, same data'}</td><td>${en ? 'majority (hard) or average probability (soft)' : 'majority (hard) illa average probability (soft)'}</td><td>${en ? 'variance (if errors differ)' : 'variance (errors vera-na)'}</td><td>${en ? 'parallel' : 'parallel'}</td><td><code>VotingClassifier</code></td></tr>
  <tr><td><b>Bagging</b> (29)</td><td>${en ? 'same model on bootstrap samples' : 'same model, bootstrap samples-la'}</td><td>${en ? 'vote / average' : 'vote / average'}</td><td>${en ? 'variance' : 'variance'}</td><td>${en ? 'parallel' : 'parallel'}</td><td><code>BaggingClassifier</code></td></tr>
  <tr><td><b>Random Forest</b> (30)</td><td>${en ? 'trees on bootstrap samples + random feature subset at each split' : 'bootstrap samples-la trees + ovvoru split-layum random feature subset'}</td><td>${en ? 'vote / average' : 'vote / average'}</td><td>${en ? 'variance (de-correlated trees)' : 'variance (correlation kammi trees)'}</td><td>${en ? 'parallel' : 'parallel'}</td><td><code>RandomForestClassifier</code></td></tr>
  <tr><td><b>AdaBoost</b> (31)</td><td>${en ? 'weak learners one after another; wrong rows get bigger weights' : 'weak learners onnu pinnaadi onnu; thappu rows-ku periya weights'}</td><td>${en ? 'weighted vote, α = ½ ln((1−ε)/ε)' : 'weighted vote, α = ½ ln((1−ε)/ε)'}</td><td>${en ? 'bias (and some variance)' : 'bias (konjam variance-um)'}</td><td>${en ? 'sequential' : 'sequential'}</td><td><code>AdaBoostClassifier</code></td></tr>
  <tr><td><b>Gradient boosting / XGBoost</b> (32)</td><td>${en ? 'each tree fits the residuals (negative gradient) of the sum so far; XGBoost adds regularisation and second-order gain' : 'ovvoru tree-um ippo varaikkum sum-oda residuals (negative gradient)-a fit pannum; XGBoost regularisation, second-order gain serkkum'}</td><td>${en ? 'sum of trees × learning rate' : 'trees sum × learning rate'}</td><td>${en ? 'bias' : 'bias'}</td><td>${en ? 'sequential (trees), parallel inside a tree' : 'sequential (trees), tree-kulla parallel'}</td><td><code>GradientBoostingClassifier</code>, <code>xgboost</code></td></tr>
  <tr><td><b>LightGBM</b> (33)</td><td>${en ? 'boosting with histogram bins, leaf-wise growth, GOSS and EFB for speed' : 'histogram bins, leaf-wise growth, GOSS, EFB-oda boosting, speed-ku'}</td><td>${en ? 'sum of trees × learning rate' : 'trees sum × learning rate'}</td><td>${en ? 'bias' : 'bias'}</td><td>${en ? 'sequential' : 'sequential'}</td><td><code>HistGradientBoostingClassifier</code>, <code>lightgbm</code></td></tr>
  <tr style="background:#f3f0ff"><td><b>Stacking</b> (34)</td><td>${en ? 'different models (level 0); a meta-learner (level 1) trained on their out-of-fold predictions' : 'vera vera models (level 0); avanga out-of-fold predictions mela meta-learner (level 1) train'}</td><td>${en ? 'learnt by the meta-learner (e.g. logistic weights)' : 'meta-learner kathukkum (e.g. logistic weights)'}</td><td>${en ? 'bias and variance (learns the best mix)' : 'bias, variance rendum (best mix kathukkum)'}</td><td>${en ? 'level 0 parallel, then level 1' : 'level 0 parallel, appuram level 1'}</td><td><code>StackingClassifier</code></td></tr></table>`;
const RECAP = (en = true) => `<table class="t mini"><tr><th>${en ? 'Topic' : 'Topic'}</th><th>${en ? 'One-line idea' : 'Oru line idea'}</th><th>${en ? 'Key formula' : 'Key formula'}</th></tr>
  <tr><td>26 Bayes' theorem</td><td>${en ? 'turn P(evidence | class) into P(class | evidence)' : 'P(evidence | class)-a P(class | evidence)-aa maathu'}</td><td>${T(R`P(c\mid x) = \frac{P(x\mid c)P(c)}{P(x)}`)}</td></tr>
  <tr><td>27 Naive Bayes</td><td>${en ? 'assume features independent given the class; multiply' : 'class therinjaa features independent nu assume; multiply'}</td><td>${T(R`\hat c = \arg\max_c P(c)\prod_i P(x_i\mid c)`)}</td></tr>
  <tr><td>28 ${en ? 'Why ensembles work' : 'Ensembles yen work aagudhu'}</td><td>${en ? 'many independent, better-than-chance voters err less (diversity)' : 'niraiya independent, chance-a vida nalla voters kammi thappu (diversity)'}</td><td>${T(R`\text{Var}(\bar h) = \rho\sigma^2 + \tfrac{1-\rho}{M}\sigma^2`)}</td></tr>
  <tr><td>29 Bagging</td><td>${en ? 'same model on bootstrap samples, then vote' : 'bootstrap samples-la same model, appuram vote'}</td><td>${T(R`P(\text{row not picked}) = (1 - \tfrac1n)^n \approx 0.368`)}</td></tr>
  <tr><td>30 Random Forest</td><td>${en ? 'bagging + random feature subset at every split' : 'bagging + ovvoru split-layum random feature subset'}</td><td>${T(R`m \approx \sqrt{d}`)}</td></tr>
  <tr><td>31 AdaBoost</td><td>${en ? 'reweight the mistakes; weighted vote of stumps' : 'thappugalukku weight yetthu; stumps-oda weighted vote'}</td><td>${T(R`\alpha_t = \tfrac12 \ln\tfrac{1-\varepsilon_t}{\varepsilon_t}`)}</td></tr>
  <tr><td>32 XGBoost</td><td>${en ? 'gradient boosting with regularised, second-order trees' : 'regularised, second-order trees-oda gradient boosting'}</td><td>${T(R`w^* = -\frac{G}{H + \lambda}`)}</td></tr>
  <tr><td>33 LightGBM</td><td>${en ? 'fast boosting: histograms, leaf-wise growth, GOSS, EFB' : 'fast boosting: histograms, leaf-wise growth, GOSS, EFB'}</td><td>${en ? 'histogram split search' : 'histogram split search'}</td></tr>
  <tr style="background:#f3f0ff"><td>34 Stacking</td><td>${en ? 'a meta-learner learns how to combine different models from out-of-fold predictions' : 'out-of-fold predictions-la irundhu vera vera models-a epdi combine pannanum nu meta-learner kathukkum'}</td><td>${T(R`\hat p = \sigma(w_0 + \textstyle\sum_j w_j p_j)`)}</td></tr></table>`;
const LEVELS_PIC = (en = true) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;font-size:.92em">
  <div style="padding:6px 14px;border:2px solid #98a2b3;border-radius:8px">${en ? 'Input row x (features)' : 'Input row x (features)'}</div><div>⬇ ⬇ ⬇</div>
  <div style="display:flex;gap:10px">${['Decision tree', 'k-NN', 'Naive Bayes'].map(m => `<div style="padding:6px 10px;border:2px solid #0f766e;background:#e6f4f1;border-radius:8px">${m}</div>`).join('')}</div>
  <div class="stepinfo">${en ? 'Level 0: base learners of different kinds' : 'Level 0: vera vera vagai base learners'}</div><div>⬇ p₁ &nbsp; ⬇ p₂ &nbsp; ⬇ p₃</div>
  <div style="padding:6px 14px;border:2px solid #6d4bc2;background:#f3f0ff;border-radius:8px">${en ? 'Meta-learner (e.g. logistic regression)' : 'Meta-learner (e.g. logistic regression)'}</div>
  <div class="stepinfo">${en ? 'Level 1: learns how to combine p₁, p₂, p₃' : 'Level 1: p₁, p₂, p₃-a epdi combine pannanum nu kathukkum'}</div><div>⬇</div>
  <div style="padding:6px 14px;border:2px solid #d97706;background:#fff7e6;border-radius:8px">${en ? 'Final prediction p̂' : 'Final prediction p̂'}</div></div>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of this topic, and our 6-student example', b: `
    <p class="big">To do stacking by hand we use a tiny class of <b>6 students</b>: hours studied per week, attendance and whether they passed. It is split into <b>3 folds</b> of 2 students each.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div>
    <div class="glossary">
      <div><b>Base learner (level 0)</b>One of the first-stage models: here model A (1-nearest neighbour on hours) and model B (stump "attendance ≥ 75?").</div>
      <div><b>Meta-learner (level 1)</b>The second-stage model that takes the base predictions as its input features and outputs the final answer.</div>
      <div><b>Meta-feature</b>One base model's prediction for one row, used as an input column of the meta-learner (p<sub>A</sub>, p<sub>B</sub>).</div>
      <div><b>Fold</b>One of the k equal parts the training rows are cut into.</div>
      <div><b>Out-of-fold (OOF) prediction</b>A prediction for a row made by a model trained <b>without</b> that row's fold.</div>
      <div><b>In-sample prediction</b>A prediction for a row made by a model that was trained <b>on</b> that row. Too optimistic.</div>
      <div><b>Leakage</b>Information about the answer y sneaking into the training of a model in a way that will not exist for new rows.</div>
      <div><b>Blending</b>Stacking with one hold-out set instead of k folds.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> build the out-of-fold meta-feature table of these 6 students by hand, see why the in-sample table lies, combine the two columns with a logistic meta-learner, and do the same in Python with scikit-learn.</div>`,
    tb: `
    <p class="big">Kaila stacking panna <b>6 students</b> irukura oru chinna class use pannrom: vaaram evlo hours padichaanga, attendance, pass aanaangalaa. Idha 2 students-aa <b>3 folds</b>-aa pirichirukkom.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div>
    <div class="glossary">
      <div><b>Base learner (level 0)</b>First-stage models-la onnu: inga model A (hours mela 1-nearest neighbour), model B (stump "attendance ≥ 75?").</div>
      <div><b>Meta-learner (level 1)</b>Base predictions-a input features-aa eduthu final answer kudukkura second-stage model.</div>
      <div><b>Meta-feature</b>Oru row-ku oru base model-oda prediction; meta-learner-oda input column (p<sub>A</sub>, p<sub>B</sub>).</div>
      <div><b>Fold</b>Training rows-a vettura k equal parts-la onnu.</div>
      <div><b>Out-of-fold (OOF) prediction</b>Andha row-oda fold <b>illaama</b> train aana model panna prediction.</div>
      <div><b>In-sample prediction</b>Andha row <b>mela</b> train aana model panna prediction. Romba optimistic.</div>
      <div><b>Leakage</b>Answer y pathi information, pudhu rows-ku irukkaadha vazhila model training-kulla nuzhaiyuradhu.</div>
      <div><b>Blending</b>k folds-ku badhila oru hold-out set vechu panra stacking.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> indha 6 students-oda out-of-fold meta-feature table-a kaila kattanum, in-sample table yen poi solludhu nu paakkanum, rendu columns-ayum logistic meta-learner vechu combine pannanum, adhaiye scikit-learn-oda Python-la pannanum.</div>`,
    help: { say: 'Each student is one row. Each base model gives every row one number (its meta-feature). The meta-learner is trained on a table of these numbers, one row per student and one column per base model.',
      words: [['Level 0 / level 1', L2s('first stage (base models) / second stage (meta-learner)', 'first stage (base models) / second stage (meta-learner)')], ['Meta-feature', L2s('a base model\'s prediction used as an input feature', 'input feature-aa use aagura base model prediction')], ['Fold', L2s('one of k equal parts of the training rows', 'training rows-oda k equal parts-la onnu')]],
      symbols: [[T('n'), L2s('number of training rows', 'training rows ennikkai'), '6'], [T('k'), L2s('number of folds', 'folds ennikkai'), '3'], [T('M'), L2s('number of base models', 'base models ennikkai'), '2 (A and B)'], [T(R`z_{ij}`), L2s('meta-feature: model j\'s out-of-fold prediction for row i', 'meta-feature: row i-ku model j-oda out-of-fold prediction'), 'z(S1, A) = 1']],
      steps: [['Rows per fold:', R`n / k = 6 / 3 = 2`], ['Training rows seen by each fold model:', R`n - n/k = 6 - 2 = 4`], ['Size of the meta-feature table:', R`n \times M = 6 \times 2`], ['Passes in the class:', R`3 \text{ of } 6 \ (S1, S4, S5)`]],
      answer: '3 folds of 2 rows; each fold model learns from 4 rows; the meta table is 6 × 2.',
      tg: { say: 'Ovvoru student-um oru row. Ovvoru base model-um ovvoru row-kkum oru number kudukkum (adhoda meta-feature). Meta-learner indha numbers table mela train aagum: student-ku oru row, base model-ku oru column.',
        steps: ['Fold-ku rows:', 'Ovvoru fold model-um paakkura training rows:', 'Meta-feature table size:', 'Class-la pass:'],
        answer: '2 rows-oda 3 folds; ovvoru fold model-um 4 rows-la kathukkum; meta table 6 × 2.' } },
    check: { q: 'With 6 rows and 3 folds, how many rows does each fold model learn from?', opts: ['4', '2', '6'], ans: 0,
      why: 'Each fold model leaves out its own fold (2 rows) and learns from the other 6 − 2 = 4 rows.', hint: 'The fold that is being predicted is left out.',
      tg: { q: '6 rows, 3 folds-la ovvoru fold model-um evlo rows-la kathukkum?', why: 'Ovvoru fold model-um adhoda fold-a (2 rows) vittuttu matha 6 − 2 = 4 rows-la kathukkum.', hint: 'Predict aagura fold vittudappadum.' } } },

  { k: 'New word', t: 'Stacked generalisation: level-0 models and a level-1 meta-learner', b: `
    ${wordBox('Stacking (stacked generalisation)', 'Several different models each make a prediction; a second model looks at those predictions and learns, from past rows, how to turn them into one final answer. It is a committee with a learnt chairman instead of a show of hands.', `${T(R`\hat y(x) = g\big(h_1(x), h_2(x), \dots, h_M(x)\big)`)}, where the ${T(R`h_j`)} are the base models and ${T('g')} is the meta-learner fitted on out-of-fold predictions ${T(R`z_{ij}`)}.`, 'Use base models of <b>different kinds</b> (tree, k-NN, naive Bayes, linear, boosting): they make different mistakes, so the meta-learner has something to choose between. Wolpert (1992) introduced it; Breiman (1996) showed linear stacking with non-negative weights works well.', { plain: 'Vera vera models ovvonnum oru prediction pannum; second model andha predictions-a paathu, pazhaya rows-la irundhu, avangala oru final answer-aa epdi maathanum nu kathukkum. Kai thookki vote panradhukku badhila, kathukitta chairman irukura committee.', ml: '<b>Vera vera vagai</b> base models use pannunga (tree, k-NN, naive Bayes, linear, boosting): avanga vera vera thappu pannuvaanga, so meta-learner-ku choose panna edhaavadhu irukkum. Wolpert (1992) arimugapaduthinaar; non-negative weights-oda linear stacking nalla work aagum nu Breiman (1996) kaattinaar.' })}
    <div class="pickrow" style="align-items:flex-start"><div>${LEVELS_PIC(true)}</div><div class="remember" style="max-width:420px">${L2s('<b>Voting</b> fixes the combination rule in advance (count, or average). <b>Stacking</b> learns the rule from data. If one model is much better, the meta-learner gives it a big weight; if a model is always too confident, it scales it down; if two models copy each other, it does not count them twice.', '<b>Voting</b> combination rule-a munnaadiye fix pannum (count, illa average). <b>Stacking</b> rule-a data-la irundhu kathukkum. Oru model romba nalladhu-na meta-learner adhukku periya weight kudukkum; oru model eppovum over-confident-na adha kora-kkum; rendu models onna onnu copy pannaa rendu thadava count pannaadhu.')}</div></div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the three doctors (base models) and the chief (meta-learner). <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> moonu doctors (base models), chief (meta-learner). <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="stackflow"></div>`,
    help: { say: 'A stacked model makes a prediction in two steps: every base model predicts, then the meta-learner combines those predictions with weights it learnt during training.',
      words: [['Base learner', L2s('a level-0 model; its output becomes a meta-feature', 'level-0 model; adhoda output meta-feature aagum')], ['Meta-learner', L2s('the level-1 model that combines the base predictions', 'base predictions-a combine pannura level-1 model')], ['Heterogeneous ensemble', L2s('an ensemble whose members are different kinds of model', 'vera vera vagai models irukura ensemble')]],
      formula: [[R`\hat p = \sigma\big(w_0 + w_1 p_1 + w_2 p_2 + w_3 p_3\big)`, L2s('a logistic meta-learner over three base probabilities', 'moonu base probabilities mela logistic meta-learner')]],
      steps: [['The three base probabilities for the patient:', R`p_1 = 0.80,\ p_2 = 0.30,\ p_3 = 0.60`], ['Weights learnt from past cases:', R`w_0 = -1.5,\ w_1 = 2.0,\ w_2 = 0.5,\ w_3 = 1.0`], ['Weighted sum:', R`z = -1.5 + 1.6 + 0.15 + 0.6 = 0.85`], ['Sigmoid:', R`e^{-0.85} = 0.4274,\ \ \hat p = \tfrac{1}{1.4274} = 0.701`], ['Compare with the plain average:', R`\bar p = 0.567`]],
      answer: 'Stacked chance 0.701 (admit with more confidence than the plain average 0.567).',
      tg: { say: 'Stacked model rendu step-la predict pannum: ovvoru base model-um predict pannum, appuram training-la kathukitta weights vechu meta-learner andha predictions-a combine pannum.',
        steps: ['Patient-ku moonu base probabilities:', 'Pazhaya cases-la kathukitta weights:', 'Weighted sum:', 'Sigmoid:', 'Plain average-oda compare pannunga:'],
        answer: 'Stacked chance 0.701 (plain average 0.567-a vida adhiga confidence-oda admit).' } },
    check: { q: 'What is the input of the meta-learner?', opts: [['The predictions of the base models for each row', 'Ovvoru row-kkum base models-oda predictions'], ['The original features only', 'Original features mattum'], ['The weights of the base models', 'Base models-oda weights']], ans: 0,
      why: 'The meta-learner\'s features are the base predictions (meta-features). With passthrough=True it can also see the original features, but the base predictions are always there.', hint: 'Level 1 is built on top of level 0\'s outputs.',
      tg: { q: 'Meta-learner-oda input enna?', why: 'Meta-learner-oda features = base predictions (meta-features). passthrough=True-na original features-um paakkalaam, aana base predictions eppovum irukkum.', hint: 'Level 1, level 0-oda outputs mela kattapadudhu.' } } },

  { k: 'Theory', t: 'Why a learnt combination can beat simple voting', b: `
    <p class="big">Two models give probabilities for 12 validation rows (6 passes, 6 fails). Model A is confident but often wrong; model B is <b>shy</b>: its passes sit at only 0.45 to 0.70 and its fails at 0.25 to 0.55.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${VAL_SUM(true)}</div><div style="max-width:430px">
    <p><b>What the meta-learner learnt:</b> ${T(R`z = -4 + 2p_1 + 6p_2`)}.</p>
    <ul class="pts"><li><b>Trust B three times more</b> (6 vs 2): B ranks the rows almost perfectly, it is just shy.</li>
    <li><b>Move the bar</b>: the intercept −4 puts the boundary where B's shy probabilities really change from fail to pass.</li>
    <li>Equal weights (the average) cannot do either, so it gets only 9 of 12.</li></ul></div></div>
    <div class="fbox">${T(R`\text{Var}\big(w e_1 + (1-w) e_2\big) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\,\sigma_1\sigma_2`)}</div>
    <p>${'For error variances σ₁², σ₂² and error correlation ρ, the best weight is <b>not ½</b> unless the models are equally good. Diversity (small ρ) is what makes any combination worth doing: with ρ = 1 nothing is gained.'}</p>`,
    tb: `
    <p class="big">Rendu models 12 validation rows-ku (6 pass, 6 fail) probabilities kudukkudhu. Model A confident, aana adikkadi thappu; model B <b>koocham</b>: adhoda passes 0.45 to 0.70 mattum, fails 0.25 to 0.55.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${VAL_SUM(false)}</div><div style="max-width:430px">
    <p><b>Meta-learner kathukittadhu:</b> ${T(R`z = -4 + 2p_1 + 6p_2`)}.</p>
    <ul class="pts"><li><b>B-a moonu madangu adhigam nambu</b> (6 vs 2): B rows-a kittatthatta perfect-aa rank pannudhu, koocham mattum dhaan.</li>
    <li><b>Bar-a nagarthu</b>: intercept −4, B-oda koocha probabilities unmaiyaave fail-la irundhu pass-ku maarura idathula boundary-a vekkum.</li>
    <li>Equal weights (average) rendaiyum panna mudiyaadhu, so 12-la 9 mattum.</li></ul></div></div>
    <div class="fbox">${T(R`\text{Var}\big(w e_1 + (1-w) e_2\big) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\,\sigma_1\sigma_2`)}</div>
    <p>Error variances σ₁², σ₂², error correlation ρ-ku best weight <b>½ illa</b>, models same alavu nalladhaa irundhaa mattum ½. Diversity (chinna ρ) dhaan endha combination-ayum worth aakkudhu: ρ = 1-na onnum kidaikkaadhu.</p>`,
    derive: { title: 'The best weight for two models (what a linear meta-learner finds)', steps: [
      ['Combine two predictions with weight w and 1 − w. The combined error is the same mix of the two errors.', R`e = w e_1 + (1-w) e_2`],
      ['Variance of a weighted sum (σ₁, σ₂ = error spreads, ρ = their correlation):', R`V(w) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\sigma_1\sigma_2`],
      ['Set the derivative to zero to find the lowest point:', R`V'(w) = 2w\sigma_1^2 - 2(1-w)\sigma_2^2 + 2(1-2w)\rho\sigma_1\sigma_2 = 0`],
      ['Solve for w:', R`w^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`],
      ['Example σ₁ = 0.2, σ₂ = 0.3, ρ = 0.5:', R`w^* = \frac{0.09 - 0.03}{0.04 + 0.09 - 0.06} = \frac{0.06}{0.07} = 0.857`],
      ['Best variance vs. plain average vs. best single model:', R`V(w^*) = 0.0386,\quad V(\tfrac12) = \tfrac{0.04 + 0.09 + 0.06}{4} = 0.0475,\quad \sigma_1^2 = 0.04`]],
      tg: { title: 'Rendu models-ku best weight (linear meta-learner kandupidikkuradhu)', steps: [
        'Rendu predictions-a w, 1 − w weights-oda serunga. Combined error-um rendu errors-oda adhe mix.',
        'Weighted sum-oda variance (σ₁, σ₂ = error spread, ρ = correlation):',
        'Lowest point kandupidikka derivative-a zero aakkunga:',
        'w-ku solve pannunga:',
        'Example σ₁ = 0.2, σ₂ = 0.3, ρ = 0.5:',
        'Best variance vs plain average vs best single model:'] } },
    help: { say: 'A plain average gives each model weight ½. The meta-learner can choose other weights and a shifted threshold, so it can only do as well or better on the data it is fitted to; with honest out-of-fold inputs this usually carries over to new rows.',
      words: [['Calibration', L2s('whether a model\'s 0.7 really means "right 70% of the time"', 'model-oda 0.7 unmaiyaave "70% thadava correct" nu artham-aa')], ['Error correlation ρ', L2s('how much two models make the same mistakes (1 = always the same)', 'rendu models evlo same thappugal pannudhu (1 = eppovum same)')]],
      formula: [[R`w^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`, L2s('the weight that gives the smallest combined error variance', 'combined error variance-a kammi aakkura weight')]],
      steps: [['Model A alone: rows where (p₁ ≥ 0.5) matches y.', R`8/12`], ['Model B alone:', R`10/12`], ['Average (equal weights):', R`(p_1 + p_2)/2 \ge 0.5 \Rightarrow 9/12`], ['Learnt meta-learner, e.g. the hardest pass row (0.70, 0.45):', R`z = -4 + 1.40 + 2.70 = 0.10 > 0 \Rightarrow \text{pass} \checkmark`], ['The hardest fail row (0.30, 0.55):', R`z = -4 + 0.60 + 3.30 = -0.10 < 0 \Rightarrow \text{fail} \checkmark`], ['Total for the meta-learner:', R`12/12`]],
      answer: 'A 8/12, B 10/12, average 9/12, learnt z = −4 + 2p₁ + 6p₂: 12/12.',
      tg: { say: 'Plain average ovvoru model-kkum ½ weight kudukkum. Meta-learner vera weights-um nagarthina threshold-um choose pannalaam, so fit aagura data-la same illa adhai vida nalla pannum; honest out-of-fold inputs-oda idhu perumbaalum pudhu rows-kkum varum.',
        steps: ['Model A mattum: (p₁ ≥ 0.5) y-oda match aagura rows.', 'Model B mattum:', 'Average (equal weights):', 'Kathukitta meta-learner, e.g. kashtamaana pass row (0.70, 0.45):', 'Kashtamaana fail row (0.30, 0.55):', 'Meta-learner mottham:'],
        answer: 'A 8/12, B 10/12, average 9/12, kathukitta z = −4 + 2p₁ + 6p₂: 12/12.' } },
    check: { q: 'Two base models make exactly the same mistakes (ρ = 1). What does stacking them gain?', opts: [['Nothing: the meta-learner has nothing new to combine', 'Onnum illa: meta-learner-ku combine panna pudhusa onnum illa'], ['It halves the error', 'Error paadhi aagum'], ['It doubles the accuracy', 'Accuracy double aagum']], ans: 0,
      why: 'With ρ = 1 the second model adds no new information; any mix of the two has the same errors. Diversity (ρ < 1) is what a combination needs.', hint: 'Put ρ = 1 and σ₁ = σ₂ into V(w).',
      tg: { q: 'Rendu base models sariyaa same thappugal pannudhu (ρ = 1). Stack panna enna kidaikkum?', why: 'ρ = 1-na rendaavadhu model pudhu information kudukkaadhu; rendoda endha mix-kkum same errors. Combination-ku diversity (ρ < 1) venum.', hint: 'V(w)-la ρ = 1, σ₁ = σ₂ podunga.' } } },

  { k: 'New word', t: 'The leakage trap: in-sample predictions lie', b: `
    ${wordBox('Leakage (in stacking)', 'Judging a model on rows it has already memorised. A student who has seen the answer key scores 100% on that paper; it tells you nothing about the next exam.', `If ${T(R`h_j`)} is trained on row ${T('i')}, then ${T(R`h_j(x_i)`)} contains ${T(R`y_i`)} itself. For 1-nearest-neighbour: ${T(R`h(x_i) = y_i`)} for every training row, so in-sample accuracy is always ${T('100\\%')}.`, 'A meta-learner trained on in-sample predictions gives the biggest weight to the model that memorises best (the deepest tree, 1-NN), not to the one that generalises best. It looks perfect on its training table and then fails on new data.', { plain: 'Already manapaadam panna rows-la oru model-a judge panradhu. Answer key paatha student andha paper-la 100% vaanguvaan; adutha exam pathi adhu onnum sollaadhu.', ml: 'In-sample predictions mela train aana meta-learner, nalla generalise pannura model-ku illa, nalla manapaadam pannura model-ku (deepest tree, 1-NN) periya weight kudukkum. Training table-la perfect-aa theriyum, appuram pudhu data-la fail aagum.' })}
    <div class="pickrow" style="align-items:flex-start"><div><div class="outlab">${L2s('In-sample (leaky): every model trained on all 6', 'In-sample (leaky): ovvoru model-um 6 mela-um train')}</div>${META_TABLE(true, INS, L2s('all-6 models', 'all-6 models'))}</div><div><div class="outlab">${L2s('Out-of-fold (honest)', 'Out-of-fold (honest)')}</div>${META_TABLE(true, OOF)}</div></div>
    <p>${L2s('In-sample, model A (1-NN) is right <b>6 of 6</b>: each student is his own nearest neighbour. Out-of-fold it is right only <b>4 of 6</b>, worse than model B (5 of 6). A leaky meta-learner would trust A; the honest one trusts B.', 'In-sample-la model A (1-NN) <b>6-la 6</b> correct: ovvoru student-um avanukke nearest neighbour. Out-of-fold-la <b>6-la 4</b> mattum, model B-a (6-la 5) vida mosam. Leaky meta-learner A-va nambum; honest meta-learner B-a nambum.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: the animation predicts each student twice, once with himself in the training data (leaky) and once without (honest).', '<b>Play</b> press pannunga: animation ovvoru student-ayum rendu thadava predict pannum, oru thadava avanum training data-la (leaky), oru thadava avan illaama (honest).')}</p>
    <div class="anim" data-anim="leak"></div>`,
    help: { say: 'If a base model has seen a row during training, its prediction for that row is not a fair test of the model. The meta-learner must learn from predictions that are as honest as the predictions it will get for new rows.',
      words: [['In-sample prediction', L2s('prediction on a row the model was trained on', 'model train aana row mela prediction')], ['Generalise', L2s('do well on new rows, not only on the training rows', 'training rows mattum illa, pudhu rows-layum nalla pannuradhu')], ['Overfit', L2s('learn the training rows, including their noise, too exactly', 'training rows-a, noise uttpada, romba exact-aa kathukkuradhu')]],
      formula: [[R`\text{1-NN in-sample: } d(x_i, x_i) = 0 \Rightarrow h(x_i) = y_i`, L2s('every row is its own nearest neighbour', 'ovvoru row-um adhukke nearest neighbour')]],
      steps: [['In-sample 1-NN for S2 (9 h, failed): closest training student is S2 itself.', R`|9 - 9| = 0 \Rightarrow p_A = y_{S2} = 0 \ \checkmark`], ['Out-of-fold for S2: S1, S2 are left out; closest of S3 … S6 is S4 (10 h, passed).', R`|9 - 10| = 1 \Rightarrow p_A = 1 \ \times`], ['In-sample accuracy of model A:', R`6/6 = 100\%`], ['Out-of-fold accuracy of model A:', R`4/6 = 66.7\%`], ['scikit-learn on 420 rows: a deep tree in-sample vs out-of-fold:', R`100\% \text{ vs } 71.4\%`], ['A meta-learner fed in-sample predictions: accuracy on its table vs new rows:', R`100\% \text{ vs } 68.9\% \quad (\text{honest: } 82.4\% \text{ vs } 78.9\%)`]],
      answer: 'In-sample tables make memorising models look perfect; the leaky stack scored 68.9% on new rows against 78.9% for the honest one.',
      tg: { say: 'Oru base model training-la oru row-a paathirundhaa, andha row-ku adhoda prediction model-ku fair test illa. Pudhu rows-ku kidaikkura predictions alavukku honest-aana predictions-la dhaan meta-learner kathukkanum.',
        steps: ['S2-ku (9 h, fail) in-sample 1-NN: closest training student S2-ve.', 'S2-ku out-of-fold: S1, S2 vittudappadum; S3 … S6-la closest S4 (10 h, pass).', 'Model A in-sample accuracy:', 'Model A out-of-fold accuracy:', 'scikit-learn, 420 rows: deep tree in-sample vs out-of-fold:', 'In-sample predictions kudutha meta-learner: adhoda table-la accuracy vs pudhu rows:'],
        answer: 'In-sample tables manapaadam pannura models-a perfect-aa kaattum; leaky stack pudhu rows-la 68.9%, honest stack 78.9%.' } },
    check: { q: 'A meta-learner is trained on in-sample predictions of a fully grown tree, 5-NN and naive Bayes. Which weight will be too big?', opts: [['The tree\'s, because its in-sample predictions are almost exactly y', 'Tree-oda, yenna adhoda in-sample predictions kittatthatta exact-aa y'], ['Naive Bayes\', because it is the simplest', 'Naive Bayes-oda, yenna adhu simple'], ['All weights will be equal', 'Ella weights-um equal-aa irukkum']], ans: 0,
      why: 'A fully grown tree reproduces its training labels (in-sample accuracy 100%), so the meta-learner sees a "perfect" column and trusts it: weight 5.89 leaky vs 0.40 honest in our sklearn run.', hint: 'Which model memorises its training rows completely?',
      tg: { q: 'Fully grown tree, 5-NN, naive Bayes-oda in-sample predictions mela oru meta-learner train aagudhu. Endha weight romba periyadhaa varum?', why: 'Fully grown tree adhoda training labels-a appadiye kudukkum (in-sample 100%), so meta-learner oru "perfect" column paathu adha nambum: namma sklearn run-la leaky weight 5.89, honest 0.40.', hint: 'Endha model training rows-a muzhusaa manapaadam pannum?' } } },

  { k: 'New word', t: 'Out-of-fold predictions: every row predicted by a model that never saw it', b: `
    ${wordBox('Out-of-fold (OOF) predictions', 'Cut the training rows into k folds. For each fold, train a fresh copy of the base model on the other k − 1 folds and predict only this fold. After k rounds every row has exactly one honest prediction.', `For row ${T('i')} in fold ${T(R`f(i)`)}: ${T(R`z_{ij} = h_j^{(-f(i))}(x_i)`)}, where ${T(R`h_j^{(-f)}`)} is model ${T('j')} trained on ${T(R`D \setminus D_f`)}. Each fold model sees ${T(R`n(1 - 1/k)`)} rows.`, 'This is exactly <code>cross_val_predict(model, X, y, cv=k, method="predict_proba")</code>. The same k-fold idea you know from cross-validation, but we keep the predictions instead of only the score.', { plain: 'Training rows-a k folds-aa vettunga. Ovvoru fold-kkum, matha k − 1 folds-la base model-oda pudhu copy-a train panni, indha fold-a mattum predict pannunga. k rounds-ku appuram ovvoru row-kkum sariyaa oru honest prediction irukkum.', ml: 'Idhu dhaan <code>cross_val_predict(model, X, y, cv=k, method="predict_proba")</code>. Cross-validation-la therinja adhe k-fold idea, aana score mattum illa, predictions-ayum vechukkurom.' })}
    <div class="pickrow" style="align-items:flex-start"><div>${FOLD_GRID(true)}</div><div class="remember" style="max-width:400px">${L2s('<b>Read the picture row by row.</b> The fold-1 model trains on S3 … S6 (green) and predicts S1, S2 (amber). The fold-2 model trains on S1, S2, S5, S6 and predicts S3, S4. The fold-3 model predicts S5, S6. Each column has exactly one amber cell: <b>every student is predicted once, never by a model that saw him</b>.', '<b>Picture-a row by row padinga.</b> Fold-1 model S3 … S6-la train (green), S1, S2-a predict (amber). Fold-2 model S1, S2, S5, S6-la train, S3, S4-a predict. Fold-3 model S5, S6-a predict. Ovvoru column-layum sariyaa oru amber cell: <b>ovvoru student-um oru thadava predict aagudhu, avana paatha model eppovum illa</b>.')}</div></div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: fold by fold, the two base models are trained on 4 students and fill in the 2 empty rows of the meta-feature table.', '<b>Play</b> press pannunga: fold by fold, rendu base models 4 students-la train aagi meta-feature table-oda 2 empty rows-a nirappum.')}</p>
    <div class="anim" data-anim="oof"></div>`,
    help: { say: 'k-fold out-of-fold prediction gives every training row one prediction from a model that did not see it, so the meta-learner\'s training table is as honest as the predictions it will get for new rows.',
      words: [['k-fold', L2s('cut the rows into k equal parts and use each part once as the held-out part', 'rows-a k equal parts-aa vetti ovvoru part-ayum oru thadava held-out-aa use pannuradhu')], ['Fold model', L2s('a copy of the base model trained without one fold', 'oru fold illaama train aana base model copy')]],
      formula: [[R`z_{ij} = h_j^{(-f(i))}(x_i)`, L2s('row i is predicted by model j trained without row i\'s fold', 'row i-a, row i-oda fold illaama train aana model j predict pannum')]],
      steps: [['Rows in each fold with n = 6, k = 3:', R`6/3 = 2`], ['Rows each fold model learns from:', R`6 \cdot (1 - \tfrac13) = 4`], ['Fits needed for the OOF table (k fold models per base model):', R`k \times M = 3 \times 2 = 6`], ['Rows predicted per base model:', R`2 + 2 + 2 = 6 = n`], ['With n = 1000, k = 5: each fold model sees', R`1000 \times 0.8 = 800 \text{ rows}`]],
      answer: 'Every row gets one prediction per base model; each fold model learns from n(1 − 1/k) rows; k·M fits.',
      tg: { say: 'k-fold out-of-fold prediction ovvoru training row-kkum adha paakkaadha model-la irundhu oru prediction kudukkum, so meta-learner training table, pudhu rows-ku kidaikkura predictions alavukku honest.',
        steps: ['n = 6, k = 3-la ovvoru fold-la rows:', 'Ovvoru fold model-um kathukkura rows:', 'OOF table-ku venum fits (base model-ku k fold models):', 'Base model-ku predict aagura rows:', 'n = 1000, k = 5: ovvoru fold model-um paakkuradhu'],
        answer: 'Ovvoru row-kkum base model-ku oru prediction; ovvoru fold model-um n(1 − 1/k) rows-la kathukkum; k·M fits.' } },
    check: { q: 'In 5-fold stacking with 1000 training rows, how many rows does each fold model learn from?', opts: ['800', '200', '1000'], ans: 0,
      why: 'Each fold holds 1000/5 = 200 rows. The fold model learns from the other 4 folds: 800 rows, and predicts the 200 held-out rows.', hint: 'Leave out one fold of n/k rows.',
      tg: { q: '1000 training rows-oda 5-fold stacking-la ovvoru fold model-um evlo rows-la kathukkum?', why: 'Ovvoru fold-la 1000/5 = 200 rows. Fold model matha 4 folds-la kathukkum: 800 rows, held-out 200 rows-a predict pannum.', hint: 'n/k rows irukura oru fold-a vittudunga.' } } },

  { k: 'Worked example', t: 'Building the meta-feature table by hand (6 rows, 3 folds, 2 models)', b: `
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(true)}</div><div>${META_TABLE(true, OOF)}</div></div>
    <table class="t mini"><tr><th>Fold</th><th>Train on</th><th>Row</th><th>Model A: closest hours in training → its label</th><th>Model B: same side of 75% → share of passes</th></tr>
    ${ROWS.map((r, i) => { const tr = trainOf(foldOf(i)), w = nnWho(tr, r); return `<tr><td>${foldOf(i) + 1}</td><td>${ROWS.map((_, j) => j).filter(j => !FOLDS[foldOf(i)].includes(j)).map(SN).join(' ')}</td><td>${SN(i)} (${r[0]} h, ${r[1]}%)</td><td>${SN(ROWS.indexOf(w))} (${w[0]} h, |${r[0]} − ${w[0]}| = ${Math.abs(r[0] - w[0])}) → <b>${w[2]}</b></td><td>${r[1] >= 75 ? '≥ 75' : '&lt; 75'}: ${frac(tr, r)} = <b>${showP(stB(tr, r))}</b></td></tr>`; }).join('')}</table>
    <div class="remember"><b>Read the result.</b> Out-of-fold, model A is right 4 of 6 (it fails S2 and S4) and model B 5 of 6 (it fails S3). They are wrong on <b>different</b> students, so a combination can help. S3 and S4 have the same meta-features (0, 1) but different y: no meta-learner can get both right.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>${DATA_TABLE(false)}</div><div>${META_TABLE(false, OOF)}</div></div>
    <table class="t mini"><tr><th>Fold</th><th>Train panradhu</th><th>Row</th><th>Model A: training-la closest hours → adhoda label</th><th>Model B: 75% same side → passes pangu</th></tr>
    ${ROWS.map((r, i) => { const tr = trainOf(foldOf(i)), w = nnWho(tr, r); return `<tr><td>${foldOf(i) + 1}</td><td>${ROWS.map((_, j) => j).filter(j => !FOLDS[foldOf(i)].includes(j)).map(SN).join(' ')}</td><td>${SN(i)} (${r[0]} h, ${r[1]}%)</td><td>${SN(ROWS.indexOf(w))} (${w[0]} h, |${r[0]} − ${w[0]}| = ${Math.abs(r[0] - w[0])}) → <b>${w[2]}</b></td><td>${r[1] >= 75 ? '≥ 75' : '&lt; 75'}: ${frac(tr, r)} = <b>${showP(stB(tr, r))}</b></td></tr>`; }).join('')}</table>
    <div class="remember"><b>Result-a padinga.</b> Out-of-fold-la model A 6-la 4 correct (S2, S4-la fail), model B 6-la 5 (S3-la fail). Avanga <b>vera vera</b> students-la thappu pannuraanga, so combination help pannum. S3, S4-ku same meta-features (0, 1), aana y vera: endha meta-learner-um rendaiyum correct-aa panna mudiyaadhu.</div>`,
    derive: { title: 'Fold by fold', steps: [
      ['<b>Fold 1</b> (predict S1, S2; train on S3, S4, S5, S6). S1 has 5 h: distances to 2, 10, 4, 3 h are 3, 5, 1, 2 → closest S5 (passed).', R`p_A(S1) = 1`],
      ['S1 has 85% ≥ 75. Training students with ≥ 75: S3 (fail), S4 (pass), S5 (pass).', R`p_B(S1) = \tfrac{2}{3} = 0.667`],
      ['S2 has 9 h: closest is S4 (10 h, passed). S2 has 65% < 75: only S6 (fail) is on that side.', R`p_A(S2) = 1,\quad p_B(S2) = \tfrac01 = 0`],
      ['<b>Fold 2</b> (predict S3, S4; train on S1, S2, S5, S6). S3 (2 h): closest S6 (3 h, fail). S4 (10 h): closest S2 (9 h, fail).', R`p_A(S3) = 0,\quad p_A(S4) = 0`],
      ['Both have ≥ 75%. Training students with ≥ 75: S1 (pass), S5 (pass).', R`p_B(S3) = p_B(S4) = \tfrac22 = 1`],
      ['<b>Fold 3</b> (predict S5, S6; train on S1, S2, S3, S4). S5 (4 h): closest S1 (5 h, pass). S6 (3 h): closest S3 (2 h, fail).', R`p_A(S5) = 1,\quad p_A(S6) = 0`],
      ['S5 (90%): ≥ 75 side is S1, S3, S4 → 2 passes of 3. S6 (50%): < 75 side is S2 only (fail).', R`p_B(S5) = \tfrac23,\quad p_B(S6) = 0`],
      ['Count the correct predictions (p ≥ 0.5 means "pass"):', R`\text{A: } 4/6,\qquad \text{B: } 5/6`]],
      tg: { title: 'Fold by fold', steps: [
        '<b>Fold 1</b> (S1, S2 predict; S3, S4, S5, S6-la train). S1 = 5 h: 2, 10, 4, 3 h-ku distances 3, 5, 1, 2 → closest S5 (pass).',
        'S1 = 85% ≥ 75. ≥ 75 irukura training students: S3 (fail), S4 (pass), S5 (pass).',
        'S2 = 9 h: closest S4 (10 h, pass). S2 = 65% < 75: andha pakkam S6 (fail) mattum.',
        '<b>Fold 2</b> (S3, S4 predict; S1, S2, S5, S6-la train). S3 (2 h): closest S6 (3 h, fail). S4 (10 h): closest S2 (9 h, fail).',
        'Rendukkum ≥ 75%. ≥ 75 training students: S1 (pass), S5 (pass).',
        '<b>Fold 3</b> (S5, S6 predict; S1, S2, S3, S4-la train). S5 (4 h): closest S1 (5 h, pass). S6 (3 h): closest S3 (2 h, fail).',
        'S5 (90%): ≥ 75 pakkam S1, S3, S4 → 3-la 2 pass. S6 (50%): < 75 pakkam S2 mattum (fail).',
        'Correct predictions-a ennunga (p ≥ 0.5 na "pass"):'] } },
    help: { say: 'For every student, find his fold, throw away that fold, and let each base model predict him from the remaining four students. Write the two numbers in his row of the meta table.',
      words: [['1-nearest neighbour', L2s('predict the label of the single closest training row', 'single closest training row-oda label-a predict pannu')], ['Decision stump', L2s('a tree with one question; here "attendance ≥ 75?"', 'oru question irukura tree; inga "attendance ≥ 75?"')]],
      symbols: [[T(R`p_A`), L2s('model A\'s out-of-fold prediction (0 or 1)', 'model A-oda out-of-fold prediction (0 illa 1)'), 'p_A(S1) = 1'], [T(R`p_B`), L2s('model B\'s out-of-fold prediction: share of passes on that side', 'model B-oda out-of-fold prediction: andha pakkam passes pangu'), 'p_B(S1) = 2/3']],
      steps: [['S1, fold 1, model A: closest of S3 … S6 by hours.', R`|5 - 4| = 1 \Rightarrow S5 \Rightarrow 1`], ['S1, model B: training students with attendance ≥ 75.', R`\{S3{:}0,\ S4{:}1,\ S5{:}1\} \Rightarrow 2/3`], ['S4, fold 2, model A: closest of S1, S2, S5, S6.', R`|10 - 9| = 1 \Rightarrow S2 \Rightarrow 0`], ['S4, model B: ≥ 75 side is S1, S5.', R`2/2 = 1`], ['Full table, columns (p_A, p_B):', R`(1,\tfrac23), (1,0), (0,1), (0,1), (1,\tfrac23), (0,0)`]],
      answer: 'p_A = 1, 1, 0, 0, 1, 0 (4/6 correct); p_B = 0.667, 0, 1, 1, 0.667, 0 (5/6 correct).',
      tg: { say: 'Ovvoru student-kkum, avanoda fold kandupidichu, andha fold-a thookki podunga, meedhi naalu students-la irundhu ovvoru base model-um avana predict pannattum. Rendu numbers-ayum meta table-la avan row-la ezhudhunga.',
        steps: ['S1, fold 1, model A: hours-padi S3 … S6-la closest.', 'S1, model B: attendance ≥ 75 irukura training students.', 'S4, fold 2, model A: S1, S2, S5, S6-la closest.', 'S4, model B: ≥ 75 pakkam S1, S5.', 'Full table, columns (p_A, p_B):'],
        answer: 'p_A = 1, 1, 0, 0, 1, 0 (6-la 4 correct); p_B = 0.667, 0, 1, 1, 0.667, 0 (6-la 5 correct).' } },
    check: { q: 'Out-of-fold, what does model B (the attendance stump) predict for S5 (90% attendance, fold 3)?', opts: ['0.667', '1', '0.75'], ans: 0,
      why: 'Fold 3 trains on S1, S2, S3, S4. On the ≥ 75 side are S1 (pass), S3 (fail), S4 (pass): 2 of 3 = 0.667. (0.75 is the leaky in-sample value, which also counts S5 himself.)', hint: 'Use only S1 … S4 and keep those with attendance ≥ 75.',
      tg: { q: 'Out-of-fold-la S5-ku (90% attendance, fold 3) model B (attendance stump) enna predict pannum?', why: 'Fold 3, S1, S2, S3, S4-la train. ≥ 75 pakkam S1 (pass), S3 (fail), S4 (pass): 3-la 2 = 0.667. (0.75 leaky in-sample value, adhula S5-um count aagudhu.)', hint: 'S1 … S4 mattum use panni, attendance ≥ 75 irukuravangala vechukkonga.' } } },

  { k: 'Theory', t: 'Blending (hold-out) vs stacking (k-fold)', b: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <table class="t"><tr><th></th><th>Blending</th><th>Stacking (k-fold)</th></tr>
      <tr><td>How meta-features are made</td><td>Split training data once: part 1 trains the base models, they predict the <b>hold-out</b> part 2</td><td>k-fold out-of-fold predictions for <b>every</b> training row</td></tr>
      <tr><td>Rows the meta-learner learns from</td><td>Only the hold-out (e.g. 20%)</td><td>All n rows</td></tr>
      <tr><td>Base-model fits</td><td>M (+ M refits on all data, optional)</td><td>k·M + M</td></tr>
      <tr><td>Leakage risk</td><td>Very low and easy to see</td><td>Low if folds are done right</td></tr>
      <tr><td>Good when</td><td>Data is large, time is short, competitions with a fixed hold-out</td><td>Data is small or medium; every row matters</td></tr></table></div>
    <div style="max-width:380px"><div class="fbox">${T(R`n = 1000,\ 20\%\ \text{hold-out}: \text{base on } 800,\ \text{meta on } 200`)}</div><div class="fbox">${T(R`n = 1000,\ k = 5: \text{each fold model on } 800,\ \text{meta on } 1000`)}</div>
    <p>Both use 800 rows per base model, but stacking gives the meta-learner <b>5 times more rows</b> to learn the weights from, at the price of 5 times more base-model fits.</p></div></div>
    <div class="remember"><b>Name history.</b> "Blending" became popular with the Netflix Prize (2009), where teams blended over a hundred models on a hold-out "probe" set. Many people now say "stacking" for both; in the exam, explain the difference with the hold-out vs k-fold picture.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>
    <table class="t"><tr><th></th><th>Blending</th><th>Stacking (k-fold)</th></tr>
      <tr><td>Meta-features epdi varudhu</td><td>Training data-va oru thadava piri: part 1 base models-a train pannum, avanga <b>hold-out</b> part 2-a predict pannuvaanga</td><td><b>Ovvoru</b> training row-kkum k-fold out-of-fold predictions</td></tr>
      <tr><td>Meta-learner kathukkura rows</td><td>Hold-out mattum (e.g. 20%)</td><td>Ella n rows</td></tr>
      <tr><td>Base-model fits</td><td>M (+ ella data-la M refits, optional)</td><td>k·M + M</td></tr>
      <tr><td>Leakage risk</td><td>Romba kammi, easy-aa theriyum</td><td>Folds sariyaa pannaa kammi</td></tr>
      <tr><td>Eppo nalladhu</td><td>Data periyadhu, time kammi, fixed hold-out irukura competitions</td><td>Data chinnadhu illa medium; ovvoru row-um mukkiyam</td></tr></table></div>
    <div style="max-width:380px"><div class="fbox">${T(R`n = 1000,\ 20\%\ \text{hold-out}: \text{base on } 800,\ \text{meta on } 200`)}</div><div class="fbox">${T(R`n = 1000,\ k = 5: \text{each fold model on } 800,\ \text{meta on } 1000`)}</div>
    <p>Rendum base model-ku 800 rows use pannum, aana stacking meta-learner-ku weights kathukka <b>5 madangu adhiga rows</b> kudukkum; vilai 5 madangu adhiga base-model fits.</p></div></div>
    <div class="remember"><b>Peru history.</b> "Blending" Netflix Prize (2009)-la famous aachu; teams oru hold-out "probe" set-la nooru-ku mela models-a blend pannaanga. Ippo niraiya per rendukkum "stacking" nu solraanga; exam-la hold-out vs k-fold picture vechu vithyaasam explain pannunga.</div>`,
    help: { say: 'Blending makes the meta-features on one held-out slice; stacking makes them on every row with k folds. Stacking uses the data better; blending is simpler and cheaper.',
      words: [['Hold-out set', L2s('rows kept aside, never used to train the base models', 'base models-a train panna use pannaama thani-aa vecha rows')], ['Blending', L2s('stacking whose meta-features come from one hold-out set', 'oru hold-out set-la irundhu meta-features varura stacking')]],
      steps: [['Blending, 1000 rows, 20% hold-out: rows for the base models.', R`1000 \times 0.8 = 800`], ['Rows for the meta-learner (blending).', R`1000 \times 0.2 = 200`], ['Stacking, 5 folds: rows per fold model.', R`1000 \times (1 - \tfrac15) = 800`], ['Rows for the meta-learner (stacking).', R`1000`], ['Base-model fits with M = 3: blending vs stacking (both refit on all data).', R`3 + 3 = 6 \quad \text{vs} \quad 5 \cdot 3 + 3 = 18`]],
      answer: 'Blending: meta learns from 200 rows with 6 base fits; stacking: meta learns from 1000 rows with 18 base fits.',
      tg: { say: 'Blending oru held-out slice-la meta-features pannum; stacking k folds vechu ovvoru row-layum pannum. Stacking data-va nalla use pannum; blending simple, cheap.',
        steps: ['Blending, 1000 rows, 20% hold-out: base models-ku rows.', 'Meta-learner-ku rows (blending).', 'Stacking, 5 folds: fold model-ku rows.', 'Meta-learner-ku rows (stacking).', 'M = 3-oda base-model fits: blending vs stacking (rendum ella data-la refit).'],
        answer: 'Blending: meta 200 rows-la kathukkum, 6 base fits; stacking: meta 1000 rows-la, 18 base fits.' } },
    check: { q: 'You have 1000 rows and use blending with a 25% hold-out. On how many rows is the meta-learner trained?', opts: ['250', '750', '1000'], ans: 0,
      why: 'The base models are trained on 750 rows and predict the 250 hold-out rows; those 250 predictions (with their true y) are the meta-learner\'s training table.', hint: 'The meta-learner only sees predictions on rows the base models did not train on.',
      tg: { q: '1000 rows, 25% hold-out-oda blending. Meta-learner evlo rows-la train aagum?', why: 'Base models 750 rows-la train aagi 250 hold-out rows-a predict pannum; andha 250 predictions (unmaiyaana y-oda) dhaan meta-learner training table.', hint: 'Base models train aagaadha rows mela predictions-a mattum dhaan meta-learner paakkum.' } } },

  { k: 'Theory', t: 'Probabilities or labels as meta-features?', b: `
    <table class="t"><tr><th>Student</th><th>p<sub>B</sub> (probability)</th><th>label from B (p ≥ 0.5)</th><th>y</th></tr>
      ${ROWS.map((r, i) => `<tr><td>${SN(i)}</td><td>${showP(OOF[i][1])}</td><td>${OOF[i][1] >= 0.5 ? 1 : 0}</td><td>${r[2]}</td></tr>`).join('')}</table>
    <ul class="pts">
      <li><b>Labels throw away confidence.</b> S1 (0.667) and S3 (1.0) both become "1". The meta-learner can no longer tell "B is sure" from "B is just over the line".</li>
      <li><b>Probabilities keep it.</b> That is why <code>StackingClassifier</code> uses <code>stack_method="auto"</code>: <code>predict_proba</code> if the model has it, else <code>decision_function</code>, else <code>predict</code>.</li>
      <li><b>How many columns?</b> Two classes: the two probabilities add to 1, so <b>one column per model</b> is enough (sklearn drops the other). C classes (C &gt; 2): <b>C columns per model</b>, so M·C meta-features.</li>
      <li><b>passthrough=True</b> also gives the meta-learner the original d features: M·C + d columns. Useful when "whom to trust" depends on the input (e.g. trust k-NN for young patients, the tree for old ones).</li></ul>
    <div class="fbox">${T(R`\#\text{meta-features} = \begin{cases} M & C = 2 \\ M \cdot C & C > 2 \end{cases} \;(+\,d \text{ with passthrough})`)}</div>`,
    tb: `
    <table class="t"><tr><th>Student</th><th>p<sub>B</sub> (probability)</th><th>B-la irundhu label (p ≥ 0.5)</th><th>y</th></tr>
      ${ROWS.map((r, i) => `<tr><td>${SN(i)}</td><td>${showP(OOF[i][1])}</td><td>${OOF[i][1] >= 0.5 ? 1 : 0}</td><td>${r[2]}</td></tr>`).join('')}</table>
    <ul class="pts">
      <li><b>Labels confidence-a thookki podum.</b> S1 (0.667), S3 (1.0) rendum "1" aagidum. "B sure-aa irukku"-um "B line-ku konjam mela"-um meta-learner-ku pirichu theriyaadhu.</li>
      <li><b>Probabilities adha vechukkum.</b> Adhanaala dhaan <code>StackingClassifier</code> <code>stack_method="auto"</code> use pannum: model-kitta <code>predict_proba</code> irundhaa adhu, illa-na <code>decision_function</code>, illa-na <code>predict</code>.</li>
      <li><b>Evlo columns?</b> Rendu classes: rendu probabilities add panna 1, so <b>model-ku oru column</b> podhum (sklearn innonnu-a drop pannum). C classes (C &gt; 2): <b>model-ku C columns</b>, so M·C meta-features.</li>
      <li><b>passthrough=True</b> meta-learner-ku original d features-um kudukkum: M·C + d columns. "Yaara nambanum" input-a poruthu maarina useful (e.g. young patients-ku k-NN, old-ku tree).</li></ul>
    <div class="fbox">${T(R`\#\text{meta-features} = \begin{cases} M & C = 2 \\ M \cdot C & C > 2 \end{cases} \;(+\,d \text{ with passthrough})`)}</div>`,
    help: { say: 'Feed the meta-learner probabilities, not hard labels, so it knows how sure each base model was. For two classes one probability per model is enough.',
      words: [['predict_proba', L2s('scikit-learn method returning one probability per class', 'class-ku oru probability return pannura scikit-learn method')], ['passthrough', L2s('StackingClassifier option that also passes the original features to the meta-learner', 'original features-ayum meta-learner-ku anuppura StackingClassifier option')]],
      steps: [['Binary problem, 3 base models with predict_proba:', R`M = 3 \text{ columns}`], ['4 classes, 3 base models:', R`3 \times 4 = 12 \text{ columns}`], ['4 classes, 3 models, passthrough with 8 features:', R`12 + 8 = 20 \text{ columns}`], ['Labels lose information: S1 and S3 from model B.', R`0.667 \to 1,\quad 1.0 \to 1`]],
      answer: 'Binary: M columns; C classes: M·C; passthrough adds d. Probabilities keep the confidence that labels lose.',
      tg: { say: 'Meta-learner-ku hard labels illa, probabilities kudunga; appo ovvoru base model-um evlo sure-aa irundhuchu nu theriyum. Rendu classes-ku model-ku oru probability podhum.',
        steps: ['Binary problem, predict_proba-oda 3 base models:', '4 classes, 3 base models:', '4 classes, 3 models, 8 features-oda passthrough:', 'Labels information-a izhakkum: model B-la S1, S3.'],
        answer: 'Binary: M columns; C classes: M·C; passthrough d serkkum. Labels izhakkura confidence-a probabilities vechukkum.' } },
    check: { q: 'A 3-class problem is stacked with 4 base models using predict_proba (no passthrough). How many meta-features?', opts: ['12', '4', '8'], ans: 0,
      why: 'For more than two classes every model contributes one probability per class: 4 × 3 = 12 columns.', hint: 'Columns = models × classes when C > 2.',
      tg: { q: '3-class problem, predict_proba-oda 4 base models stack (passthrough illa). Evlo meta-features?', why: 'Rendu classes-ku mela, ovvoru model-um class-ku oru probability kudukkum: 4 × 3 = 12 columns.', hint: 'C > 2-na columns = models × classes.' } } },

  { k: 'Worked example', t: 'Choosing the meta-learner, and a logistic combination by hand', b: `
    <ul class="pts"><li><b>Logistic regression</b> (the usual choice for classification): only M + 1 weights, so it cannot overfit the small meta table; the weights are readable ("trust B three times more").</li>
    <li><b>Ridge / linear regression</b> for regression targets; Breiman suggested <b>non-negative</b> weights.</li>
    <li>A <b>shallow tree or small boosted model</b> only when the meta table is large and the best mix depends on the input (with passthrough).</li>
    <li>Avoid a deep, flexible meta-learner on a small table: it overfits the base models' mistakes.</li></ul>
    <div class="fbox">${T(R`z = w_0 + w_1 p_A + w_2 p_B,\qquad \hat p = \sigma(z) = \frac{1}{1 + e^{-z}}`)}</div>
    <p>Suppose the meta-learner fitted on our out-of-fold table learnt ${T(R`w_0 = -2,\ w_1 = 1,\ w_2 = 3`)} (it trusts model B more, as the table suggests).</p>
    <table class="t"><tr><th>Student</th><th>(p<sub>A</sub>, p<sub>B</sub>)</th><th>z = −2 + p<sub>A</sub> + 3p<sub>B</sub></th><th>σ(z)</th><th>${'decision'}</th><th>y</th></tr>
    ${ROWS.map((r, i) => { const z = zOf(W, OOF[i]); return `<tr><td>${SN(i)}</td><td>(${showP(OOF[i][0])}, ${showP(OOF[i][1])})</td><td>${f2(z)}</td><td>${f3(sig(z))}</td><td>${sig(z) >= 0.5 ? 1 : 0}</td><td>${r[2]}</td></tr>`; }).join('')}</table>
    <p><b>A new student</b> (8 h, 85%): refit A and B on all 6. A: closest is S2 (9 h, failed) → ${T(R`p_A = 0`)}. B: ≥ 75 side is S1, S3, S4, S5 → ${T(R`p_B = 3/4`)}. ${T(R`z = -2 + 0 + 2.25 = 0.25,\ \sigma(0.25) = 0.562`)} → <b>pass</b>, while the plain average ${T(R`(0 + 0.75)/2 = 0.375`)} says fail.</p>`,
    tb: `
    <ul class="pts"><li><b>Logistic regression</b> (classification-ku vazhakkamaana choice): M + 1 weights mattum, so chinna meta table-a overfit panna mudiyaadhu; weights padikka mudiyum ("B-a moonu madangu adhigam nambu").</li>
    <li>Regression targets-ku <b>Ridge / linear regression</b>; Breiman <b>non-negative</b> weights suggest pannaar.</li>
    <li>Meta table periyadhaa irundhu best mix input-a poruthu maarinaa mattum (passthrough-oda) <b>shallow tree illa chinna boosted model</b>.</li>
    <li>Chinna table-la deep, flexible meta-learner venaam: adhu base models-oda thappugalai overfit pannum.</li></ul>
    <div class="fbox">${T(R`z = w_0 + w_1 p_A + w_2 p_B,\qquad \hat p = \sigma(z) = \frac{1}{1 + e^{-z}}`)}</div>
    <p>Namma out-of-fold table mela fit aana meta-learner ${T(R`w_0 = -2,\ w_1 = 1,\ w_2 = 3`)} kathukittadhu nu vechukkonga (table sollura maadhiri adhu B-a adhigam nambudhu).</p>
    <table class="t"><tr><th>Student</th><th>(p<sub>A</sub>, p<sub>B</sub>)</th><th>z = −2 + p<sub>A</sub> + 3p<sub>B</sub></th><th>σ(z)</th><th>mudivu</th><th>y</th></tr>
    ${ROWS.map((r, i) => { const z = zOf(W, OOF[i]); return `<tr><td>${SN(i)}</td><td>(${showP(OOF[i][0])}, ${showP(OOF[i][1])})</td><td>${f2(z)}</td><td>${f3(sig(z))}</td><td>${sig(z) >= 0.5 ? 1 : 0}</td><td>${r[2]}</td></tr>`; }).join('')}</table>
    <p><b>Pudhu student</b> (8 h, 85%): A, B-a ella 6 mela-um refit pannunga. A: closest S2 (9 h, fail) → ${T(R`p_A = 0`)}. B: ≥ 75 pakkam S1, S3, S4, S5 → ${T(R`p_B = 3/4`)}. ${T(R`z = -2 + 0 + 2.25 = 0.25,\ \sigma(0.25) = 0.562`)} → <b>pass</b>; plain average ${T(R`(0 + 0.75)/2 = 0.375`)} fail nu sollum.</p>`,
    derive: { title: 'The new student, step by step (exam layout)', steps: [
      ['Write the meta-learner.', R`z = w_0 + w_1 p_A + w_2 p_B`],
      ['Base predictions from the models refitted on all 6 students.', R`p_A = 0,\quad p_B = \tfrac34 = 0.75`],
      ['Substitute.', R`z = -2 + 1(0) + 3(0.75) = -2 + 0 + 2.25 = 0.25`],
      ['Exponential.', R`e^{-0.25} = 0.7788`],
      ['Sigmoid.', R`\hat p = \frac{1}{1 + 0.7788} = \frac{1}{1.7788} = 0.562`],
      ['Decide with threshold 0.5.', R`0.562 \ge 0.5 \Rightarrow \text{pass}`]],
      tg: { title: 'Pudhu student, step by step (exam layout)', steps: [
        'Meta-learner-a ezhudhunga.', 'Ella 6 students mela refit aana models-la irundhu base predictions.', 'Substitute pannunga.', 'Exponential.', 'Sigmoid.', 'Threshold 0.5 vechu mudivu pannunga.'] } },
    help: { say: 'A logistic meta-learner multiplies each base probability by its learnt weight, adds the intercept, and squashes the sum with the sigmoid to get a probability.',
      words: [['Sigmoid σ(z)', L2s('the S-shaped function 1/(1 + e^(−z)); turns any number into a value between 0 and 1', 'S shape function 1/(1 + e^(−z)); endha number-ayum 0-kkum 1-kkum naduvula value-aa maathum')], ['Intercept w₀', L2s('shifts the decision bar; negative w₀ makes "yes" harder', 'decision bar-a nagarthum; negative w₀ "yes"-a kashtamaakkum')]],
      formula: [[R`\sigma(z) = \frac{1}{1 + e^{-z}},\quad \sigma(0) = 0.5,\ \sigma(1) = 0.731,\ \sigma(-1) = 0.269`, L2s('values worth remembering', 'nyaabagam vechukka vendiya values')]],
      steps: [['S1: (1, 2/3).', R`z = -2 + 1 + 3 \cdot \tfrac23 = 1,\ \sigma(1) = 0.731`], ['S2: (1, 0).', R`z = -2 + 1 + 0 = -1,\ \sigma(-1) = 0.269`], ['S3: (0, 1) — a fail, but the meta-learner says pass.', R`z = 1,\ \sigma = 0.731 \ \times`], ['S6: (0, 0).', R`z = -2,\ \sigma(-2) = 0.119`], ['Correct on the table:', R`5/6`], ['New student (0, 0.75):', R`z = 0.25,\ \sigma = 0.562`]],
      answer: 'σ values 0.731, 0.269, 0.731, 0.731, 0.731, 0.119 (5/6 correct); new student 0.562 → pass.',
      tg: { say: 'Logistic meta-learner ovvoru base probability-ayum adhoda kathukitta weight-aal multiply panni, intercept serthu, sum-a sigmoid-aal squash panni probability kudukkum.',
        steps: ['S1: (1, 2/3).', 'S2: (1, 0).', 'S3: (0, 1) — fail, aana meta-learner pass nu sollum.', 'S6: (0, 0).', 'Table-la correct:', 'Pudhu student (0, 0.75):'],
        answer: 'σ values 0.731, 0.269, 0.731, 0.731, 0.731, 0.119 (6-la 5 correct); pudhu student 0.562 → pass.' } },
    check: { q: 'With w = (−2, 1, 3), what is the stacked probability for p_A = 1, p_B = 0?', opts: ['0.269', '0.731', '0.500'], ans: 0,
      why: 'z = −2 + 1(1) + 3(0) = −1, and σ(−1) = 1/(1 + e) = 1/3.718 = 0.269.', hint: 'Compute z first, then 1/(1 + e^(−z)).',
      tg: { q: 'w = (−2, 1, 3)-la p_A = 1, p_B = 0-ku stacked probability enna?', why: 'z = −2 + 1(1) + 3(0) = −1, σ(−1) = 1/(1 + e) = 1/3.718 = 0.269.', hint: 'Modhalla z, appuram 1/(1 + e^(−z)).' } } },

  { k: 'Theory', t: 'At prediction time, and multi-level stacking', b: `
    <div class="pickrow" style="align-items:flex-start"><div style="max-width:470px">
    <p><b>Training</b> (once):</p>
    <ol class="pts"><li>k·M fold models → the out-of-fold table Z (n × M).</li><li>Fit the meta-learner on (Z, y).</li><li>Refit each of the M base models on <b>all</b> n rows.</li></ol>
    <p><b>Predicting a new row x:</b> the M refitted base models give ${T(R`p_1(x), \dots, p_M(x)`)}; the meta-learner turns them into ${T(R`\hat p(x)`)}. The fold models are thrown away.</p>
    <div class="fbox">${T(R`\text{fits} = \underbrace{k M}_{\text{OOF}} + \underbrace{1}_{\text{meta}} + \underbrace{M}_{\text{refit}}`)}</div></div>
    <div style="max-width:380px"><p><b>Multi-level stacking.</b> The level-1 outputs can themselves be stacked by a level-2 model (Kaggle teams sometimes use 3 levels). Every level needs its <b>own</b> out-of-fold predictions, the cost multiplies, and the gain after level 2 is usually tiny. For the exam: know that it exists and why it is rare.</p>
    <table class="t mini"><tr><th>Level</th><th>Example</th></tr><tr><td>0</td><td>tree, k-NN, NB, SVM, XGBoost</td></tr><tr><td>1</td><td>logistic regression A, small GBM B</td></tr><tr><td>2</td><td>average or logistic on A, B</td></tr></table></div></div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div style="max-width:470px">
    <p><b>Training</b> (oru thadava):</p>
    <ol class="pts"><li>k·M fold models → out-of-fold table Z (n × M).</li><li>(Z, y) mela meta-learner fit.</li><li>M base models ovvonnaiyum <b>ella</b> n rows-layum refit.</li></ol>
    <p><b>Pudhu row x-a predict panna:</b> M refit base models ${T(R`p_1(x), \dots, p_M(x)`)} kudukkum; meta-learner avangala ${T(R`\hat p(x)`)}-aa maathum. Fold models thookki podapadum.</p>
    <div class="fbox">${T(R`\text{fits} = \underbrace{k M}_{\text{OOF}} + \underbrace{1}_{\text{meta}} + \underbrace{M}_{\text{refit}}`)}</div></div>
    <div style="max-width:380px"><p><b>Multi-level stacking.</b> Level-1 outputs-ayum oru level-2 model stack pannalaam (Kaggle teams sila nerangalla 3 levels use pannuvaanga). Ovvoru level-kkum <b>thani</b> out-of-fold predictions venum, cost perugum, level 2-ku appuram gain perumbaalum romba chinnadhu. Exam-ku: idhu irukku nu-um yen rare nu-um therinjaa podhum.</p>
    <table class="t mini"><tr><th>Level</th><th>Example</th></tr><tr><td>0</td><td>tree, k-NN, NB, SVM, XGBoost</td></tr><tr><td>1</td><td>logistic regression A, small GBM B</td></tr><tr><td>2</td><td>A, B mela average illa logistic</td></tr></table></div></div>`,
    help: { say: 'The fold models exist only to make honest training data for the meta-learner. For new data we use base models refitted on all rows, then the meta-learner.',
      words: [['Refit', L2s('train again, this time on all training rows', 'marubadi train pannu, indha thadava ella training rows-layum')], ['Multi-level stacking', L2s('stacking the outputs of stacked models again', 'stacked models-oda outputs-a marubadi stack pannuradhu')]],
      formula: [[R`\text{fits} = kM + 1 + M`, L2s('total model fits for one stacked ensemble', 'oru stacked ensemble-ku mottha model fits')]],
      steps: [['k = 5, M = 3: fold fits.', R`5 \times 3 = 15`], ['Meta-learner fit.', R`1`], ['Refits on all rows.', R`3`], ['Total.', R`15 + 1 + 3 = 19`], ['Models used to predict one new row.', R`M + 1 = 4`]],
      answer: '19 fits to train; 4 models (3 refitted bases + meta) to predict a new row.',
      tg: { say: 'Fold models meta-learner-ku honest training data panna mattum dhaan. Pudhu data-ku ella rows-layum refit aana base models, appuram meta-learner.',
        steps: ['k = 5, M = 3: fold fits.', 'Meta-learner fit.', 'Ella rows-layum refits.', 'Mottham.', 'Oru pudhu row-a predict panna use aagura models.'],
        answer: 'Train panna 19 fits; pudhu row-a predict panna 4 models (3 refit bases + meta).' } },
    check: { q: 'Stacking with M = 4 base models and k = 10 folds. How many model fits in total?', opts: ['45', '40', '44'], ans: 0,
      why: 'k·M = 40 fold fits, + 1 meta-learner fit, + 4 refits on all rows = 45.', hint: 'kM + 1 + M.',
      tg: { q: 'M = 4 base models, k = 10 folds-oda stacking. Mottham evlo model fits?', why: 'k·M = 40 fold fits, + 1 meta-learner fit, + ella rows-la 4 refits = 45.', hint: 'kM + 1 + M.' } } },

  { k: 'Watch out', t: 'Common mistakes in stacking', b: `
    <table class="t"><tr><th>Mistake</th><th>What goes wrong</th><th>Fix</th></tr>
      <tr><td>Meta-learner trained on in-sample predictions</td><td>Leakage: memorising models look perfect; test accuracy drops (78.9% → 68.9% in our run)</td><td>Out-of-fold predictions (<code>cross_val_predict</code>, or <code>StackingClassifier(cv=5)</code>)</td></tr>
      <tr><td>Evaluating the stack on the rows used to build Z</td><td>Optimistic score</td><td>Keep a separate test set, or nest the whole stack inside an outer CV</td></tr>
      <tr><td>Base models that are all alike (five trees with different seeds)</td><td>High correlation → little to gain</td><td>Mix model families: tree, k-NN, NB, linear, boosting</td></tr>
      <tr><td>Hard labels as meta-features</td><td>Confidence lost; meta-learner sees only 0/1</td><td><code>method="predict_proba"</code></td></tr>
      <tr><td>Deep, flexible meta-learner on a small table</td><td>Overfits the base models' mistakes</td><td>Logistic / ridge with regularisation</td></tr>
      <tr><td>Forgetting to refit base models on all rows</td><td>Predicting with a fold model (saw only n − n/k rows) or with an unfitted model</td><td><code>finals = [clone(b).fit(X, y) ...]</code></td></tr>
      <tr><td>Scaling or feature selection on all rows before the folds</td><td>Information from held-out rows leaks into the fold models</td><td>Put preprocessing inside a <code>Pipeline</code> so it is refitted in every fold</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td>In-sample predictions mela meta-learner train</td><td>Leakage: manapaadam pannura models perfect-aa theriyum; test accuracy vizhum (namma run-la 78.9% → 68.9%)</td><td>Out-of-fold predictions (<code>cross_val_predict</code>, illa <code>StackingClassifier(cv=5)</code>)</td></tr>
      <tr><td>Z katta use panna rows-laye stack-a evaluate</td><td>Optimistic score</td><td>Thani test set vechukkonga, illa mottha stack-ayum outer CV-kulla nest pannunga</td></tr>
      <tr><td>Ellaa base models-um ore maadhiri (vera seeds-oda anju trees)</td><td>Correlation adhigam → gain kammi</td><td>Model families-a mix pannunga: tree, k-NN, NB, linear, boosting</td></tr>
      <tr><td>Hard labels meta-features-aa</td><td>Confidence poidum; meta-learner 0/1 mattum paakkum</td><td><code>method="predict_proba"</code></td></tr>
      <tr><td>Chinna table-la deep, flexible meta-learner</td><td>Base models thappugalai overfit pannum</td><td>Regularisation-oda logistic / ridge</td></tr>
      <tr><td>Base models-a ella rows-la refit panna marandhudradhu</td><td>Fold model (n − n/k rows mattum paathadhu) illa fit aagaadha model vechu predict</td><td><code>finals = [clone(b).fit(X, y) ...]</code></td></tr>
      <tr><td>Folds-ku munnaadi ella rows mela scaling illa feature selection</td><td>Held-out rows information fold models-kulla leak aagum</td><td>Preprocessing-a <code>Pipeline</code>-kulla vechu ovvoru fold-layum refit aaga vechunga</td></tr></table>`,
    help: { say: 'Almost every stacking bug is a form of leakage (the meta-learner or the evaluation sees information it will not have for new rows) or a lack of diversity.',
      steps: [['Leaky stack on its own table vs new rows:', R`100\% \to 68.9\%`], ['Honest stack on its own table vs new rows:', R`82.4\% \to 78.9\%`], ['The honest gap is small; the leaky gap is huge:', R`3.5 \text{ points vs } 31.1 \text{ points}`]],
      answer: 'A big gap between the meta-learner\'s training accuracy and its test accuracy is the signature of leakage.',
      tg: { say: 'Kittatthatta ella stacking bug-um leakage (pudhu rows-ku irukkaadha information-a meta-learner illa evaluation paakkuradhu) illa diversity illaamai.',
        steps: ['Leaky stack adhoda table-la vs pudhu rows-la:', 'Honest stack adhoda table-la vs pudhu rows-la:', 'Honest gap chinnadhu; leaky gap romba periyadhu:'],
        answer: 'Meta-learner training accuracy-kkum test accuracy-kkum periya gap irundhaa adhu leakage-oda adaiyaalam.' } } },

  { k: 'Exam summary', t: 'All the ensemble methods of Unit III in one table', b: `
    ${ENS_TABLE(true)}
    <div class="remember"><b>Three families to remember.</b> <b>Bagging-type</b> (bagging, random forest): same model, different data, parallel, averages away <b>variance</b>. <b>Boosting</b> (AdaBoost, gradient boosting, XGBoost, LightGBM): weak models in sequence, each fixing the previous ones, removes <b>bias</b>. <b>Stacking</b>: different models in parallel and a learnt combiner on top.</div>`,
    tb: `
    ${ENS_TABLE(false)}
    <div class="remember"><b>Nyaabagam vechukka moonu families.</b> <b>Bagging-type</b> (bagging, random forest): same model, vera data, parallel, <b>variance</b>-a average panni kora-kkum. <b>Boosting</b> (AdaBoost, gradient boosting, XGBoost, LightGBM): weak models onnu pinnaadi onnu, ovvonnum munnaadi irundhadhoda thappai sari pannum, <b>bias</b>-a kora-kkum. <b>Stacking</b>: vera vera models parallel-aa, mela kathukitta combiner.</div>`,
    help: { say: 'Classify every ensemble by three questions: are the members the same model or different models; are they trained in parallel or in sequence; is the combination fixed (vote, sum) or learnt (meta-learner)?',
      steps: [['Same model, different bootstrap data, parallel, fixed vote:', R`\text{bagging, random forest}`], ['Same weak model, sequential, weighted sum:', R`\text{AdaBoost, gradient boosting, XGBoost, LightGBM}`], ['Different models, parallel, fixed rule:', R`\text{voting}`], ['Different models, parallel, learnt rule:', R`\text{stacking}`]],
      answer: 'Bagging/RF: variance, parallel. Boosting: bias, sequential. Voting: fixed rule over different models. Stacking: learnt rule over different models.',
      tg: { say: 'Ovvoru ensemble-ayum moonu questions vechu classify pannunga: members same model-aa vera models-aa; parallel-aa sequence-aa train aagudhaa; combination fixed-aa (vote, sum) kathukittadhaa (meta-learner)?',
        steps: ['Same model, vera bootstrap data, parallel, fixed vote:', 'Same weak model, sequential, weighted sum:', 'Vera models, parallel, fixed rule:', 'Vera models, parallel, kathukitta rule:'],
        answer: 'Bagging/RF: variance, parallel. Boosting: bias, sequential. Voting: vera models mela fixed rule. Stacking: vera models mela kathukitta rule.' } },
    check: { q: 'Which ensemble method trains its members one after another, each focusing on the previous members\' mistakes?', opts: [['Boosting (AdaBoost, XGBoost)', 'Boosting (AdaBoost, XGBoost)'], ['Stacking', 'Stacking'], ['Random forest', 'Random forest']], ans: 0,
      why: 'Boosting is sequential and mainly reduces bias. Random forest trains trees independently (parallel); stacking trains different base models independently and then the meta-learner.', hint: 'Sequential vs parallel.',
      tg: { q: 'Endha ensemble method members-a onnu pinnaadi onnu train pannum, ovvonnum munnaadi members thappugal mela kavanam?', why: 'Boosting sequential, mainly bias-a kora-kkum. Random forest trees-a independent-aa (parallel) train pannum; stacking vera base models-a independent-aa train panni appuram meta-learner.', hint: 'Sequential vs parallel.' } } },

  { k: 'Unit recap', t: 'Unit III in one page: from Bayes to stacking', b: `
    ${RECAP(true)}
    <div class="remember"><b>The thread of the unit.</b> Topics 26–27 gave a probabilistic classifier (naive Bayes), which is a good, very different base model for an ensemble. Topic 28 showed why combining helps (independent errors). Topics 29–30 reduce variance by averaging; 28–30 reduce bias by boosting; 31 learns the best way to combine models of different kinds. <b>Next unit (Topics 35–41):</b> neural networks, whose output layer is also a learnt combination of many "base" units.</div>`,
    tb: `
    ${RECAP(false)}
    <div class="remember"><b>Unit-oda thread.</b> Topics 26–27 oru probabilistic classifier (naive Bayes) kuduthuchu; adhu ensemble-ku nalla, romba vithyaasamaana base model. Topic 28 combine panna yen help pannum nu kaattuchu (independent errors). Topics 29–30 average panni variance-a kora-kkum; 28–30 boosting vechu bias-a kora-kkum; 31 vera vera vagai models-a combine panna best vazhiya kathukkum. <b>Adutha unit (Topics 35–41):</b> neural networks; adhoda output layer-um niraiya "base" units-oda kathukitta combination dhaan.</div>`,
    help: { say: 'Unit III builds from a single probabilistic model to ever smarter ways of combining many models. Each topic answers one question about the combination: why, with what data, in what order, with what rule.',
      steps: [['Bayes and naive Bayes: one model from probabilities.', R`P(c\mid x) \propto P(c)\prod_i P(x_i \mid c)`], ['Why ensembles: errors of independent voters cancel.', R`\rho \downarrow \Rightarrow \text{Var}(\bar h) \downarrow`], ['Bagging / RF: average many high-variance trees.', R`\text{variance} \downarrow`], ['Boosting: add weak learners that fix the remaining error.', R`\text{bias} \downarrow`], ['Stacking: learn the combination.', R`\hat p = g(h_1, \dots, h_M)`]],
      answer: 'Bayes → why ensembles → bagging/RF (variance) → boosting (bias) → stacking (learnt combination).',
      tg: { say: 'Unit III oru single probabilistic model-la irundhu niraiya models-a innum smart-aa combine panra vazhigalukku pogudhu. Ovvoru topic-um combination pathi oru question-ku badhil: yen, endha data, endha order, endha rule.',
        steps: ['Bayes, naive Bayes: probabilities-la irundhu oru model.', 'Yen ensembles: independent voters errors cancel aagum.', 'Bagging / RF: niraiya high-variance trees-a average.', 'Boosting: meedhi error-a sari pannura weak learners serkkuradhu.', 'Stacking: combination-a kathukkuradhu.'],
        answer: 'Bayes → yen ensembles → bagging/RF (variance) → boosting (bias) → stacking (kathukitta combination).' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'The out-of-fold loop, line by line', b: `
    <p>${L2s('This is the heart of Example 1: the two base models of our 6 students and the fold loop that fills the meta-feature table. Watch <code>train</code> lose the two rows of the current fold, and <code>meta</code> fill up two rows per fold.', 'Idhu Example 1-oda core part: namma 6 students-oda rendu base models, meta-feature table-a nirappura fold loop. <code>train</code> current fold-oda rendu rows-a izhakkuradha-um, <code>meta</code> fold-ku rendu rows niramburadha-um paarunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>The one line that prevents leakage:</b> <code>train = [r for i, r in enumerate(rows) if i not in test_idx]</code>. Delete the <code>if i not in test_idx</code> and you get the leaky in-sample table (model A becomes "perfect").', '<b>Leakage-a thadukkura ore line:</b> <code>train = [r for i, r in enumerate(rows) if i not in test_idx]</code>. <code>if i not in test_idx</code>-a azhichaa leaky in-sample table varum (model A "perfect" aagidum).')}</div>`,
    help: { say: 'The outer loop runs once per fold; it builds a training list without that fold. The inner loop asks both base models about each held-out student and writes the pair into meta.',
      steps: [['k = 0: test_idx = [0, 1]; train = S3, S4, S5, S6.', R`\text{meta}[0] = (1, 0.667),\ \text{meta}[1] = (1, 0.0)`], ['k = 1: test_idx = [2, 3]; train = S1, S2, S5, S6.', R`\text{meta}[2] = (0, 1.0),\ \text{meta}[3] = (0, 1.0)`], ['k = 2: test_idx = [4, 5]; train = S1, S2, S3, S4.', R`\text{meta}[4] = (1, 0.667),\ \text{meta}[5] = (0, 0.0)`], ['Function calls made:', R`3 \text{ folds} \times 2 \text{ rows} \times 2 \text{ models} = 12`]],
      answer: 'meta = [(1, 0.667), (1, 0.0), (0, 1.0), (0, 1.0), (1, 0.667), (0, 0.0)] — the hand table.',
      tg: { say: 'Outer loop fold-ku oru thadava odum; andha fold illaama training list kattum. Inner loop ovvoru held-out student pathiyum rendu base models-kitta kettu andha pair-a meta-la ezhudhum.',
        steps: ['k = 0: test_idx = [0, 1]; train = S3, S4, S5, S6.', 'k = 1: test_idx = [2, 3]; train = S1, S2, S5, S6.', 'k = 2: test_idx = [4, 5]; train = S1, S2, S3, S4.', 'Function calls:'],
        answer: 'meta = [(1, 0.667), (1, 0.0), (0, 1.0), (0, 1.0), (1, 0.667), (0, 0.0)] — kaila katna table.' } } },

  { k: 'In practice', t: 'scikit-learn StackingClassifier, and how it compares', b: `
    <div class="pickrow" style="align-items:flex-start"><div><pre class="cb">${esc(PY_SK)}</pre></div>
    <div><table class="t"><tr><th>Model (600 rows, 8 features)</th><th>Test accuracy</th></tr><tr><td>Decision tree (depth 5)</td><td>0.722</td></tr><tr><td>5-NN</td><td>0.783</td></tr><tr><td>Gaussian NB</td><td>0.639</td></tr><tr><td>Soft voting (all three)</td><td>0.756</td></tr><tr><td><b>Stacking (logistic meta)</b></td><td><b>0.806</b></td></tr></table>
    <p>Voting is pulled down by the weak naive Bayes (equal say). The meta-learner learnt weights ≈ (1.29, 3.60, 0.09): it mostly trusts k-NN and almost ignores NB.</p></div></div>
    <div class="remember"><b>For your own laptop, not run here</b> (xgboost and lightgbm are not available in the browser): <code>StackingClassifier([("xgb", XGBClassifier()), ("lgbm", LGBMClassifier()), ("knn", KNeighborsClassifier())], final_estimator=LogisticRegression(), cv=5)</code>. Stacking is not magic: on some data (e.g. breast cancer) it only ties the best single model. Always compare with the best base model and with voting.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div><pre class="cb">${esc(PY_SK)}</pre></div>
    <div><table class="t"><tr><th>Model (600 rows, 8 features)</th><th>Test accuracy</th></tr><tr><td>Decision tree (depth 5)</td><td>0.722</td></tr><tr><td>5-NN</td><td>0.783</td></tr><tr><td>Gaussian NB</td><td>0.639</td></tr><tr><td>Soft voting (moonum)</td><td>0.756</td></tr><tr><td><b>Stacking (logistic meta)</b></td><td><b>0.806</b></td></tr></table>
    <p>Weak naive Bayes voting-a keezha izhukkudhu (equal mukkiyathuvam). Meta-learner kathukitta weights ≈ (1.29, 3.60, 0.09): perumbaalum k-NN-a nambudhu, NB-a kittatthatta kandukkala.</p></div></div>
    <div class="remember"><b>Unga laptop-ku, inga run aagaadhu</b> (xgboost, lightgbm browser-la illa): <code>StackingClassifier([("xgb", XGBClassifier()), ("lgbm", LGBMClassifier()), ("knn", KNeighborsClassifier())], final_estimator=LogisticRegression(), cv=5)</code>. Stacking magic illa: sila data-la (e.g. breast cancer) best single model-oda tie mattum aagum. Eppovum best base model-oda-um voting-oda-um compare pannunga.</div>`,
    help: { say: 'StackingClassifier does the whole recipe: out-of-fold predictions with cv, the meta-learner fit, and the refit of the base models on all training rows. Its final_estimator_ holds the learnt weights.',
      words: [['estimators', L2s('the list of (name, base model) pairs: level 0', '(name, base model) pairs list: level 0')], ['final_estimator', L2s('the meta-learner: level 1 (default LogisticRegression)', 'meta-learner: level 1 (default LogisticRegression)')], ['cv', L2s('how the out-of-fold predictions are made (5 = 5-fold stratified)', 'out-of-fold predictions epdi pannanum (5 = 5-fold stratified)')]],
      steps: [['Best single model:', R`0.783 \ (\text{k-NN})`], ['Soft voting:', R`0.756 < 0.783`], ['Stacking:', R`0.806 > 0.783`], ['Gain of stacking over voting:', R`0.806 - 0.756 = 0.050 = 5 \text{ points}`], ['Fits made with cv = 5:', R`5 \times 3 + 1 + 3 = 19`]],
      answer: 'Stacking 0.806 beats the best single model (0.783) and soft voting (0.756) on this data.',
      tg: { say: 'StackingClassifier mottha recipe-ayum pannum: cv vechu out-of-fold predictions, meta-learner fit, ella training rows-la base models refit. Adhoda final_estimator_-la kathukitta weights irukkum.',
        steps: ['Best single model:', 'Soft voting:', 'Stacking:', 'Voting-a vida stacking gain:', 'cv = 5-oda fits:'],
        answer: 'Indha data-la stacking 0.806, best single model (0.783), soft voting (0.756) rendaiyum mujikkudhu.' } },
    check: { q: 'Why did soft voting (0.756) do worse than 5-NN alone (0.783) here?', opts: [['Voting gave the weak naive Bayes the same say as the strong k-NN', 'Voting weak naive Bayes-ku strong k-NN alavukke mukkiyathuvam kuduthuchu'], ['Voting uses in-sample predictions', 'Voting in-sample predictions use pannum'], ['Voting needs more folds', 'Voting-ku adhiga folds venum']], ans: 0,
      why: 'Soft voting averages the three probabilities with equal weights, so NB (0.639) drags the average down. Stacking learnt a near-zero weight (0.09) for NB.', hint: 'What weight does each model get in a plain average?',
      tg: { q: 'Inga soft voting (0.756) yen 5-NN mattum (0.783)-a vida mosam?', why: 'Soft voting moonu probabilities-ayum equal weights-oda average pannum, so NB (0.639) average-a keezha izhukkum. Stacking NB-ku kittatthatta zero weight (0.09) kathukittadhu.', hint: 'Plain average-la ovvoru model-kkum enna weight?' } } },
];

/* ---------- Maths lab ---------- */
const accW = w => VAL.filter(v => (zOf(w, [v[0], v[1]]) >= -1e-9 ? 1 : 0) === v[2]).length;
const llW = w => -VAL.reduce((s, v) => { const p = Math.min(1 - 1e-12, Math.max(1e-12, sig(zOf(w, [v[0], v[1]])))); return s + (v[2] ? Math.log(p) : Math.log(1 - p)); }, 0) / VAL.length;
const zoneAcc = c => c >= 11 ? 'ok' : c >= 9 ? 'mid' : 'bad';
const ZC = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' }, ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const planeOpts = w => {
  const pts = VAL.map(v => ({ x: v[0], y: v[1], r: 6, color: v[2] ? '#0f766e' : '#c9403a' }));
  const o = { points: pts, fns: [], vlines: [], texts: [{ x: 0.03, y: 0.95, t: 'teal = passed (y = 1), red = failed (y = 0)', color: '#344054' }] };
  if (Math.abs(w[2]) > 1e-9) o.fns = [{ f: p1 => (-w[0] - w[1] * p1) / w[2], color: '#6d4bc2', width: 3 }];
  else if (Math.abs(w[1]) > 1e-9) o.vlines = [{ x: -w[0] / w[1], color: '#6d4bc2', label: 'boundary' }];
  return o;
};
/* zone bands along one axis: scan f over [a, b] and merge equal zones */
const scanBands = (a, b, step, zf) => { const out = []; let cur = null; for (let x = a; x <= b + 1e-9; x += step){ const z = zf(x); if (!cur || cur.z !== z){ if (cur) cur.x2 = x - step / 2; cur = { z, x1: x - step / 2 }; out.push(cur); } } if (cur) cur.x2 = b + step / 2; return out.map(o => ({ x1: Math.max(a, o.x1), x2: Math.min(b, o.x2), color: ZC[o.z], label: ZI[o.z] })); };
const kfoldSizes = (n, k) => { const q = Math.floor(n / k), r = n % k; return Array.from({ length: k }, (_, i) => q + (i < r ? 1 : 0)); };
const zoneK = k => k <= 1 ? 'bad' : k === 2 ? 'mid' : k <= 10 ? 'ok' : 'mid';
const gapZone = g => g < 0.10 ? 'ok' : g <= 0.20 ? 'mid' : 'bad';
const lin = (xs, ys) => x => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]){ const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + t * (ys[i] - ys[i - 1]); } return ys[ys.length - 1]; };
const two = (s1, s2, rho) => { const D = s1 * s1 + s2 * s2 - 2 * rho * s1 * s2, best = Math.min(s1 * s1, s2 * s2); const vStar = D < 1e-12 ? best : Math.min(best, s1 * s1 * s2 * s2 * (1 - rho * rho) / D); const wStar = D < 1e-12 ? 0.5 : (s2 * s2 - rho * s1 * s2) / D; return { D, best, vStar, wStar, vAvg: (s1 * s1 + s2 * s2 + 2 * rho * s1 * s2) / 4 }; };
const gainZone = g => g >= 0.25 ? 'ok' : g >= 0.10 ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'Meta-weight lab: combine two models\' probabilities', tag: 'Step 1 · the meta-learner',
    intro: { word: 'Meta-learner weights', plain: 'The meta-learner gives each base model a weight and adds a bias. A big weight means "listen to this model more"; the bias moves the bar for saying yes. The line where z = 0 splits the square of (p₁, p₂) into "pass" and "fail".',
      maths: `${T(R`z = w_0 + w_1 p_1 + w_2 p_2`)}; decide pass when ${T(R`z \ge 0`)} (same as ${T(R`\sigma(z) \ge 0.5`)}). The boundary is the straight line ${T(R`p_2 = \frac{-w_0 - w_1 p_1}{w_2}`)}.`,
      ml: 'Logistic regression finds the weights that minimise log-loss on the out-of-fold table. Here you are the meta-learner: move the weights and watch the accuracy and the log-loss.',
      eg: 'Equal weights (−2, 2, 2) = the plain average: 9 of 12 right. The learnt (−4, 2, 6) gets 12 of 12.',
      tg: { plain: 'Meta-learner ovvoru base model-kkum oru weight kuduthu oru bias serkkum. Periya weight na "indha model-a adhigam kelu"; bias yes solla vendiya bar-a nagarthum. z = 0 aagura line (p₁, p₂) square-a "pass", "fail"-aa pirikkum.',
        maths: `${T(R`z = w_0 + w_1 p_1 + w_2 p_2`)}; ${T(R`z \ge 0`)}-na pass (${T(R`\sigma(z) \ge 0.5`)}-um adhe). Boundary oru straight line: ${T(R`p_2 = \frac{-w_0 - w_1 p_1}{w_2}`)}.`,
        ml: 'Out-of-fold table-la log-loss-a kammi aakkura weights-a logistic regression kandupidikkum. Inga neenga dhaan meta-learner: weights-a nagarthi accuracy, log-loss-a paarunga.',
        eg: 'Equal weights (−2, 2, 2) = plain average: 12-la 9 correct. Kathukitta (−4, 2, 6): 12-la 12.' } },
    say: 'Move <b>w₀</b>, <b>w₁</b>, <b>w₂</b>. Top graph: the 12 validation rows at (p₁, p₂) and the purple boundary z = 0 (pass above it). Bottom graph: accuracy as w₂ changes with your w₀, w₁ fixed, coloured by zone. Then take the tour.',
    say_tg: '<b>w₀</b>, <b>w₁</b>, <b>w₂</b>-a nagatthunga. Mela graph: 12 validation rows (p₁, p₂)-la, purple boundary z = 0 (adhukku mela pass). Keezha graph: unga w₀, w₁ fix-aa irukkum bodhu w₂ maarina accuracy, zone colour-oda. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plot2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('11–12 of 12 right', '12-la 11–12 correct')}</span><span class="z-mid">⚠ ${L2('9–10 right: no better than the best single model', '9–10 correct: best single model-a vida nalla illa')}</span><span class="z-bad">❌ ${L2('8 or fewer: worse than model B alone', '8 illa kammi: model B mattum-a vida mosam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Some weight choices (impact table)', 'Sila weight choices (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ x: [0, 1], y: [0, 1], xlabel: 'p1 = model A probability', ylabel: 'p2 = model B probability' }, planeOpts([-2, 2, 2])));
      const pl2 = MK.plot(el.querySelector('.plot2'), { x: [-2, 20], y: [0, 1.05], h: 220, xlabel: 'w2 (others fixed)', ylabel: 'accuracy' });
      const w = [-2, 2, 2];
      const PRE = [[L2('model A only', 'model A mattum'), [-1, 2, 0]], [L2('model B only', 'model B mattum'), [-1, 0, 2]], [L2('plain average', 'plain average'), [-2, 2, 2]], [L2('learnt', 'kathukittadhu'), [-4, 2, 6]], [L2('learnt, sharper', 'kathukittadhu, sharp'), [-8, 4, 12]]];
      const go = () => {
        const c = accW(w), ll = llW(w), z = zoneAcc(c);
        pl.draw(planeOpts(w));
        pl2.draw({ fns: [{ f: x => accW([w[0], w[1], x]) / 12, color: '#2e44b8', width: 2.5 }], bands: scanBands(-2, 20, 0.25, x => zoneAcc(accW([w[0], w[1], x]))), points: [{ x: w[2], y: c / 12, label: `${c}/12` }], vlines: [{ x: w[2], label: `w2 = ${w[2]}` }] });
        const hp = VAL[4], hf = VAL[10];
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${c} of 12</b> right, log-loss ${f3(ll)}. The boundary separates the passes from the fails; this is what a good meta-learner finds.`, `✅ <b>12-la ${c}</b> correct, log-loss ${f3(ll)}. Boundary passes-ayum fails-ayum pirikkudhu; nalla meta-learner kandupidikkuradhu idhu dhaan.`) : z === 'mid' ? L2(`⚠ <b>${c} of 12</b> right, log-loss ${f3(ll)}. No better than model B alone (10). Try giving B more weight than A and making w₀ more negative.`, `⚠ <b>12-la ${c}</b> correct, log-loss ${f3(ll)}. Model B mattum (10)-a vida nalla illa. B-ku A-va vida adhiga weight kuduthu w₀-a innum negative aakkunga.`) : L2(`❌ <b>${c} of 12</b> right, log-loss ${f3(ll)}. Worse than simply using model B. A negative weight or a wrong bias pushes the line through the wrong rows.`, `❌ <b>12-la ${c}</b> correct, log-loss ${f3(ll)}. Model B-a mattum use panradha vida mosam. Negative weight illa thappaana bias line-a thappaana rows vazhiya thallum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${c}/12 · log-loss ${f3(ll)}</div>${tex(`z = ${w[0]} + ${w[1]}\\,p_1 + ${w[2]}\\,p_2`)}${tex(`\\text{pass row } (0.70, 0.45):\\ z = ${w[0]} + ${f2(w[1] * hp[0])} + ${f2(w[2] * hp[1])} = ${f2(zOf(w, [hp[0], hp[1]]))}`)}${tex(`\\text{fail row } (0.30, 0.55):\\ z = ${w[0]} + ${f2(w[1] * hf[0])} + ${f2(w[2] * hf[1])} = ${f2(zOf(w, [hf[0], hf[1]]))}`)}<p class="stepinfo">${L2('A row is classified correctly when z ≥ 0 for a pass and z &lt; 0 for a fail. Log-loss also rewards being confidently right.', 'Pass-ku z ≥ 0, fail-ku z &lt; 0 aanaa row correct. Log-loss confident-aa correct-aa irukuradhukkum reward kudukkum.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('choice', 'choice')}</th><th>w₀</th><th>w₁</th><th>w₂</th><th>${L2('correct', 'correct')}</th><th>log-loss</th><th>zone</th></tr>${PRE.map(([n, p]) => `<tr><td>${n}</td><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td><td>${accW(p)}/12</td><td>${f3(llW(p))}</td><td>${ZI[zoneAcc(accW(p))]}</td></tr>`).join('')}<tr class="cur"><td>${L2('yours', 'ungaludhu')}</td><td>${w[0]}</td><td>${w[1]}</td><td>${w[2]}</td><td>${c}/12</td><td>${f3(ll)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'w0 (bias)', min: -15, max: 5, step: 0.5, value: w[0], onInput: v => { w[0] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'w1 (model A)', min: -2, max: 10, step: 0.5, value: w[1], onInput: v => { w[1] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'w2 (model B)', min: -2, max: 20, step: 0.5, value: w[2], onInput: v => { w[2] = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Plain average.</b> w = (−2, 2, 2) means "pass if (p₁ + p₂)/2 ≥ 0.5": the line p₁ + p₂ = 1. Three rows land on the wrong side.', '<b>1 · Plain average.</b> w = (−2, 2, 2) na "(p₁ + p₂)/2 ≥ 0.5-na pass": line p₁ + p₂ = 1. Moonu rows thappaana pakkam vizhum.'), tex: R`-2 + 2p_1 + 2p_2 \ge 0 \iff \tfrac{p_1 + p_2}{2} \ge 0.5 \quad (9/12)`, draw: planeOpts([-2, 2, 2]) },
        { t: L2('<b>2 · Model A only.</b> w₂ = 0: the boundary is the vertical line p₁ = 0.5. A is confident but wrong on 4 rows.', '<b>2 · Model A mattum.</b> w₂ = 0: boundary vertical line p₁ = 0.5. A confident, aana 4 rows-la thappu.'), tex: R`-1 + 2p_1 \ge 0 \iff p_1 \ge 0.5 \quad (8/12)`, draw: planeOpts([-1, 2, 0]) },
        { t: L2('<b>3 · Model B only.</b> w₁ = 0: the horizontal line p₂ = 0.5. B ranks rows well, but the bar 0.5 is in the wrong place for its shy probabilities.', '<b>3 · Model B mattum.</b> w₁ = 0: horizontal line p₂ = 0.5. B rows-a nalla rank pannum, aana adhoda koocha probabilities-ku 0.5 bar thappaana idam.'), tex: R`-1 + 2p_2 \ge 0 \iff p_2 \ge 0.5 \quad (10/12)`, draw: planeOpts([-1, 0, 2]) },
        { t: L2('<b>4 · The learnt mix.</b> B gets 3 times A\'s weight and the bias is −4: the line tilts and drops just enough. All 12 rows are right.', '<b>4 · Kathukitta mix.</b> B-ku A-va vida 3 madangu weight, bias −4: line saanju podhumaana alavu keezha varum. 12 rows-um correct.'), tex: R`-4 + 2p_1 + 6p_2 \ge 0 \quad (12/12)`, draw: planeOpts([-4, 2, 6]) },
        { t: L2('<b>5 · Same line, sharper.</b> Doubling every weight keeps the line but makes the probabilities more extreme: accuracy stays 12/12 and log-loss falls from 0.403 to 0.283. Logistic regression keeps sharpening until the regularisation stops it.', '<b>5 · Same line, sharp.</b> Ella weight-ayum double panna line maaraadhu, aana probabilities innum extreme aagum: accuracy 12/12, log-loss 0.403-la irundhu 0.283. Regularisation nirutthura varaikkum logistic regression sharp pannum.'), tex: R`-8 + 4p_1 + 12p_2 \ge 0 \quad (12/12,\ \text{log-loss } 0.283)`, draw: planeOpts([-8, 4, 12]) },
      ], { title: L2('How the weights move the boundary', 'Weights boundary-a epdi nagarthudhu'), onEnd: go });
    } },

  { t: 'Fold explorer: which model predicts which row', tag: 'Step 2 · out-of-fold',
    intro: { word: 'k-fold out-of-fold assignment', plain: 'The rows are cut into k folds in order. The fold-j model is trained on every row outside fold j and predicts only the rows inside fold j. So every row is predicted exactly once, by a model that never saw it.',
      maths: `With ${T(R`n = qk + r`)}, the first ${T('r')} folds have ${T(R`q + 1`)} rows and the rest ${T('q')} (as in scikit-learn's KFold). Each fold model trains on ${T(R`n - |D_f|`)} rows; total fits ${T(R`kM + 1 + M`)}.`,
      ml: 'k = 5 or 10 is the usual choice. k = 1 is no fold at all (in-sample, leaky). k = n is leave-one-out: honest but n fits per base model.',
      eg: 'n = 6, k = 3: folds {S1, S2}, {S3, S4}, {S5, S6}; each fold model learns from 4 rows. n = 10, k = 3: fold sizes 4, 3, 3.',
      tg: { plain: 'Rows order-padi k folds-aa vettapadum. Fold-j model fold j-ku veliya irukura ella rows-layum train aagi fold j-kulla irukura rows-a mattum predict pannum. So ovvoru row-um sariyaa oru thadava, adha paakkaadha model-aal predict aagum.',
        maths: `${T(R`n = qk + r`)}-na modhal ${T('r')} folds-la ${T(R`q + 1`)} rows, matha-la ${T('q')} (scikit-learn KFold maadhiri). Ovvoru fold model-um ${T(R`n - |D_f|`)} rows-la train; mottha fits ${T(R`kM + 1 + M`)}.`,
        ml: 'k = 5 illa 10 vazhakkamaana choice. k = 1 na fold-e illa (in-sample, leaky). k = n leave-one-out: honest, aana base model-ku n fits.',
        eg: 'n = 6, k = 3: folds {S1, S2}, {S3, S4}, {S5, S6}; ovvoru fold model-um 4 rows-la kathukkum. n = 10, k = 3: fold sizes 4, 3, 3.' } },
    say: 'Move <b>n</b> (rows) and <b>k</b> (folds). The grid shows, for every fold model, which rows it trains on (green) and which it predicts (amber). The graph shows how much of the data each fold model sees; the table counts fits for 3 base models.',
    say_tg: '<b>n</b> (rows), <b>k</b> (folds)-a nagatthunga. Ovvoru fold model-um endha rows-la train (green), endha rows-a predict (amber) nu grid kaattum. Ovvoru fold model-um data-la evlo paakkudhu nu graph kaattum; 3 base models-ku fits-a table ennum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('k = 3 to 10: honest and affordable', 'k = 3–10: honest, affordable')}</span><span class="z-mid">⚠ ${L2('k = 2: fold models see only half the data · k > 10: many fits', 'k = 2: fold models paadhi data mattum · k > 10: niraiya fits')}</span><span class="z-bad">❌ ${L2('k = 1: no held-out rows, in-sample = leakage', 'k = 1: held-out rows illa, in-sample = leakage')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="grid"></div><div class="outlab">${L2('Cost and honesty for other k (impact table, M = 3 base models)', 'Matha k-ku cost, honesty (impact table, M = 3 base models)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 20.5], y: [0, 105], xlabel: 'k (folds)', ylabel: '% of rows each fold model trains on', fns: [{ f: k => Math.max(0, 100 * (1 - 1 / k)), color: '#2e44b8', width: 2.5 }], bands: [{ x1: 0.5, x2: 1.5, color: ZC.bad, label: '❌' }, { x1: 1.5, x2: 2.5, color: ZC.mid, label: '⚠' }, { x1: 2.5, x2: 10.5, color: ZC.ok, label: '✅' }, { x1: 10.5, x2: 20.5, color: ZC.mid, label: '⚠' }] });
      let n = 6, k = 3;
      const go = () => {
        const kk = Math.min(k, n), z = zoneK(kk), M = 3;
        const sizes = kk === 1 ? [n] : kfoldSizes(n, kk);
        let start = 0; const folds = sizes.map(s => { const f = []; for (let i = 0; i < s; i++) f.push(start + i); start += s; return f; });
        const sees = kk === 1 ? n : n - Math.max(...sizes), seesMin = kk === 1 ? n : n - Math.min(...sizes), fits = kk === 1 ? M + 1 : kk * M + 1 + M;
        pl.draw({ points: [{ x: kk, y: kk === 1 ? 100 : 100 * (1 - 1 / kk), label: kk === 1 ? L2('100% incl. itself', '100%, adhuvum serndhu') : `${f2(100 * (1 - 1 / kk))}%` }], vlines: [{ x: kk, label: `k = ${kk}` }] });
        el.querySelector('.grid').innerHTML = `<table class="t mini" style="text-align:center;font-size:.8em"><tr><th>${L2('model', 'model')}</th>${Array.from({ length: n }, (_, i) => `<th>S${i + 1}</th>`).join('')}</tr>${folds.map((f, j) => `<tr><td><b>${kk === 1 ? L2('one model', 'oru model') : 'fold-' + (j + 1)}</b></td>${Array.from({ length: n }, (_, i) => kk === 1 ? '<td style="background:#fdecea;color:#c9403a">train + predict</td>' : f.includes(i) ? '<td style="background:#fff7e6;color:#b45309"><b>P</b></td>' : '<td style="background:#e6f4f1;color:#0f766e">T</td>').join('')}</tr>`).join('')}</table><p class="stepinfo">${L2('T = trains on this row, P = predicts this row.', 'T = indha row-la train, P = indha row-a predict.')}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${kk === 1 ? L2('❌ <b>k = 1</b>: there is nothing held out. The model predicts the rows it was trained on: the leaky in-sample table.', '❌ <b>k = 1</b>: held-out edhuvum illa. Model train aana rows-aye predict pannum: leaky in-sample table.') : z === 'ok' ? L2(`✅ <b>k = ${kk}</b>: every row is predicted once by a model that saw ${seesMin === sees ? sees : sees + '–' + seesMin} of the ${n} rows (${f2(100 * (1 - 1 / kk))}% of the data). ${fits} fits for 3 base models.`, `✅ <b>k = ${kk}</b>: ovvoru row-um ${n} rows-la ${seesMin === sees ? sees : sees + '–' + seesMin} paatha model-aal oru thadava predict aagum (data-la ${f2(100 * (1 - 1 / kk))}%). 3 base models-ku ${fits} fits.`) : kk === 2 ? L2(`⚠ <b>k = 2</b>: honest, but each fold model sees only half the rows, so its predictions are weaker than those of the final model trained on all rows. The meta-learner learns from slightly pessimistic inputs.`, `⚠ <b>k = 2</b>: honest, aana ovvoru fold model-um paadhi rows mattum paakkum, so ella rows-la train aana final model-a vida adhoda predictions weak. Meta-learner konjam pessimistic inputs-la kathukkum.`) : L2(`⚠ <b>k = ${kk}</b>: very honest (each fold model sees ${sees} of ${n} rows) but ${fits} fits for 3 base models. With slow models (big boosting) this gets expensive; k = 5 to 10 is usually enough.`, `⚠ <b>k = ${kk}</b>: romba honest (ovvoru fold model-um ${n}-la ${sees} rows paakkum), aana 3 base models-ku ${fits} fits. Slow models-oda (periya boosting) idhu costly; perumbaalum k = 5–10 podhum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('fold sizes', 'fold sizes')}: ${sizes.join(', ')}</div>${kk > 1 ? tex(`n = ${n} = ${Math.floor(n / kk)} \\times ${kk} + ${n % kk}`) : ''}${tex(`\\text{fits} = ${kk === 1 ? `M + 1 = ${fits}` : `kM + 1 + M = ${kk} \\cdot 3 + 1 + 3 = ${fits}`}`)}${k > n ? `<p class="stepinfo">${L2(`k cannot exceed n; using k = n = ${n} (leave-one-out).`, `k, n-a vida adhigam aaga mudiyaadhu; k = n = ${n} (leave-one-out) use pannrom.`)}</p>` : ''}`;
        const KS = [...new Set([1, 2, 3, 5, 10, n].filter(x => x <= n))].sort((a, b) => a - b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('rows per fold model', 'fold model-ku rows')}</th><th>${L2('fits (M = 3)', 'fits (M = 3)')}</th><th>zone</th></tr>${KS.map(x => { const s = x === 1 ? [n] : kfoldSizes(n, x); const see = x === 1 ? `${n} (${L2('incl. itself', 'adhuvum serndhu')})` : (n - Math.max(...s)) === (n - Math.min(...s)) ? n - s[0] : `${n - Math.max(...s)}–${n - Math.min(...s)}`; return `<tr class="${x === kk ? 'cur' : ''}"><td>${x}${x === n && x > 1 ? ' (LOO)' : ''}</td><td>${see}</td><td>${x === 1 ? 4 : x * 3 + 4}</td><td>${ZI[zoneK(x)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (rows)', min: 6, max: 20, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'k (folds)', min: 1, max: 20, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Leakage gap explorer', tag: 'Step 3 · why OOF',
    intro: { word: 'Leakage gap', plain: 'The leakage gap is how much better a model looks on the rows it was trained on than on rows it never saw. A meta-learner trained on in-sample predictions believes the optimistic number and trusts the wrong model.',
      maths: `${T(R`\text{gap} = \text{acc}_{\text{in-sample}} - \text{acc}_{\text{OOF}}`)}. A meta-learner's weight follows the in-sample column, so a large gap means a weight that is far too big.`,
      ml: 'Numbers from scikit-learn: 420 training rows, 180 test rows; base models = a decision tree of the chosen depth, 5-NN and Gaussian NB; meta-learner = logistic regression.',
      eg: 'Depth 12: the tree looks 100% right in-sample but 71% out-of-fold; the leaky stack scores 68.9% on new rows, the honest stack 78.9%.',
      tg: { plain: 'Leakage gap = oru model train aana rows-la, paakkaadha rows-a vida evlo nalla theriyudhu. In-sample predictions mela train aana meta-learner andha optimistic number-a nambi thappaana model-a nambum.',
        maths: `${T(R`\text{gap} = \text{acc}_{\text{in-sample}} - \text{acc}_{\text{OOF}}`)}. Meta-learner weight in-sample column-a follow pannum, so periya gap na romba periya weight.`,
        ml: 'scikit-learn numbers: 420 training rows, 180 test rows; base models = choose panna depth-oda decision tree, 5-NN, Gaussian NB; meta-learner = logistic regression.',
        eg: 'Depth 12: tree in-sample-la 100%, out-of-fold-la 71%; leaky stack pudhu rows-la 68.9%, honest stack 78.9%.' } },
    say: 'Move the <b>tree depth</b>. Blue = what the tree looks like in-sample, teal = out-of-fold. Red dashed = test accuracy of the stack whose meta-learner was fed in-sample predictions; green = the honest stack. The bands colour the tree\'s own leakage gap.',
    say_tg: '<b>Tree depth</b>-a nagatthunga. Blue = in-sample-la tree epdi theriyudhu, teal = out-of-fold. Red dashed = in-sample predictions kudutha meta-learner-oda stack test accuracy; green = honest stack. Bands tree-oda leakage gap-a colour pannum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gap &lt; 0.10 (depth 1–3)', 'gap &lt; 0.10 (depth 1–3)')}</span><span class="z-mid">⚠ ${L2('gap 0.10–0.20 (depth 4–7)', 'gap 0.10–0.20 (depth 4–7)')}</span><span class="z-bad">❌ ${L2('gap &gt; 0.20 (depth 8–12): the tree memorises', 'gap &gt; 0.20 (depth 8–12): tree manapaadam pannum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every depth (impact table)', 'Ovvoru depth-um (impact table)')}</div><div class="imp"></div>`;
      const xs = GAP.map(g => g[0]), col = j => lin(xs, GAP.map(g => g[j]));
      const FN = [{ f: col(1), color: '#2e44b8', width: 2.5, label: 'tree in-sample' }, { f: col(2), color: '#0f766e', width: 2.5, label: 'tree OOF' }, { f: col(5), color: '#c9403a', width: 2, dash: true, label: 'leaky stack (test)' }, { f: col(7), color: '#16a34a', width: 2.5, label: 'honest stack (test)' }];
      const BANDS = scanBands(1, 12, 1, d => gapZone(GAP[Math.round(d) - 1][1] - GAP[Math.round(d) - 1][2]));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 12], y: [0.6, 1.05], xlabel: 'tree max_depth', ylabel: 'accuracy', fns: FN, bands: BANDS });
      let d = 6;
      const go = () => {
        const g = GAP[d - 1], gap = g[1] - g[2], z = gapZone(gap);
        pl.draw({ points: [{ x: d, y: g[1], color: '#2e44b8', label: f3(g[1]) }, { x: d, y: g[2], color: '#0f766e', label: f3(g[2]) }, { x: d, y: g[5], color: '#c9403a', label: f3(g[5]), left: true }, { x: d, y: g[7], color: '#16a34a', label: f3(g[7]), left: true }], vlines: [{ x: d, label: `depth ${d}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Depth ${d}</b>: the tree is only ${f3(gap)} better in-sample than out-of-fold. Leaky and honest stacks are close (${f3(g[5])} vs ${f3(g[7])}).`, `✅ <b>Depth ${d}</b>: tree in-sample-la out-of-fold-a vida ${f3(gap)} mattum nalla. Leaky, honest stacks pakkathula (${f3(g[5])} vs ${f3(g[7])}).`) : z === 'mid' ? L2(`⚠ <b>Depth ${d}</b>: gap ${f3(gap)}. The leaky meta-learner gives the tree weight ${g[8]} (honest: ${g[9]}). Test: leaky ${f3(g[5])}, honest ${f3(g[7])}.`, `⚠ <b>Depth ${d}</b>: gap ${f3(gap)}. Leaky meta-learner tree-ku weight ${g[8]} kudukkum (honest: ${g[9]}). Test: leaky ${f3(g[5])}, honest ${f3(g[7])}.`) : L2(`❌ <b>Depth ${d}</b>: the tree memorises (in-sample ${f3(g[1])}, OOF ${f3(g[2])}). The leaky meta-learner believes it (weight ${g[8]} vs honest ${g[9]}) and the stack falls to ${f3(g[5])} on new rows; the honest stack keeps ${f3(g[7])}.`, `❌ <b>Depth ${d}</b>: tree manapaadam pannudhu (in-sample ${f3(g[1])}, OOF ${f3(g[2])}). Leaky meta-learner adha nambum (weight ${g[8]} vs honest ${g[9]}), stack pudhu rows-la ${f3(g[5])}-ku vizhum; honest stack ${f3(g[7])}-la nikkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">gap = ${f3(gap)}</div>${tex(`\\text{gap} = ${f3(g[1])} - ${f3(g[2])} = ${f3(gap)}`)}${tex(`\\text{leaky meta: } ${f3(g[4])} \\text{ on its table} \\to ${f3(g[5])} \\text{ on test}`)}${tex(`\\text{honest meta: } ${f3(g[6])} \\to ${f3(g[7])}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>depth</th><th>${L2('tree in-sample', 'tree in-sample')}</th><th>tree OOF</th><th>gap</th><th>${L2('leaky stack test', 'leaky stack test')}</th><th>${L2('honest stack test', 'honest stack test')}</th><th>${L2('tree weight leaky / honest', 'tree weight leaky / honest')}</th><th>zone</th></tr>${GAP.map(r => `<tr class="${r[0] === d ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(r[1])}</td><td>${f3(r[2])}</td><td>${f3(r[1] - r[2])}</td><td>${f3(r[5])}</td><td>${f3(r[7])}</td><td>${r[8]} / ${r[9]}</td><td>${ZI[gapZone(r[1] - r[2])]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'tree max_depth', min: 1, max: 12, step: 1, value: d, fmt: v => String(v), onInput: v => { d = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Shallow tree (depth 2).</b> In-sample 0.726, OOF 0.640: the tree is weak but honest-ish. Both stacks score 0.783.', '<b>1 · Shallow tree (depth 2).</b> In-sample 0.726, OOF 0.640: tree weak, aana konjam honest. Rendu stacks-um 0.783.'), tex: R`\text{gap} = 0.726 - 0.640 = 0.086`, draw: { points: [{ x: 2, y: 0.726, color: '#2e44b8' }, { x: 2, y: 0.64, color: '#0f766e' }] } },
        { t: L2('<b>2 · Deeper trees memorise.</b> The blue line climbs to 1.0, the teal line stays near 0.71: the extra "accuracy" is memory, not skill.', '<b>2 · Deep trees manapaadam pannum.</b> Blue line 1.0 varaikkum yerum, teal line 0.71 pakkathula nikkum: extra "accuracy" memory, skill illa.'), tex: R`\text{depth } 12:\ 1.000 - 0.710 = 0.290`, draw: { points: [{ x: 12, y: 1, color: '#2e44b8', label: '1.000', left: true }, { x: 12, y: 0.71, color: '#0f766e', label: '0.710', left: true }] } },
        { t: L2('<b>3 · The leaky stack follows the blue line.</b> Its meta-learner gives the tree weight 5.89 at depth 12 and the stack drops to 0.689 on new rows.', '<b>3 · Leaky stack blue line-a follow pannum.</b> Depth 12-la adhoda meta-learner tree-ku 5.89 weight kudukkum, stack pudhu rows-la 0.689-ku vizhum.'), tex: R`w_{\text{tree}}: 5.89 \ (\text{leaky}) \text{ vs } 0.33 \ (\text{honest})`, draw: { points: [{ x: 12, y: 0.689, color: '#c9403a', label: '0.689', left: true }] } },
        { t: L2('<b>4 · The honest stack is flat.</b> With out-of-fold inputs the meta-learner sees the tree as it really is and keeps 0.78–0.79 at every depth.', '<b>4 · Honest stack flat-aa irukkum.</b> Out-of-fold inputs-oda meta-learner tree-a unmaiyaana alavula paakkum, ella depth-layum 0.78–0.79.'), tex: R`0.783 \le \text{honest} \le 0.794`, draw: { points: GAP.map(r => ({ x: r[0], y: r[7], color: '#16a34a', r: 4 })) } },
      ], { title: L2('How leakage grows with depth', 'Depth-oda leakage epdi valarudhu'), onEnd: go });
    } },

  { t: 'Diversity vs stacking gain', tag: 'Step 4 · why different models',
    intro: { word: 'Diversity (error correlation ρ)', plain: 'Two models help each other only if they make different mistakes. ρ measures how alike their errors are: ρ = 1 means they always err together, ρ = 0 means their errors are unrelated, ρ &lt; 0 means one tends to be right when the other is wrong.',
      maths: `${T(R`V(w) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\sigma_1\sigma_2`)}, best ${T(R`w^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`)}, ${T(R`V^* = \frac{\sigma_1^2\sigma_2^2(1-\rho^2)}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`)}.`,
      ml: 'A linear meta-learner looks for w*. In Example 2 the out-of-fold columns of tree, k-NN and NB had correlations 0.58, 0.44 and 0.71: diverse enough for stacking to help.',
      eg: 'σ₁ = 0.2, σ₂ = 0.3, ρ = 0.5: w* = 0.857, V* = 0.0386, plain average 0.0475, best single 0.04.',
      tg: { plain: 'Rendu models vera vera thappugal pannaa mattum dhaan onnukku onnu help pannum. ρ avanga errors evlo ore maadhiri nu alakkum: ρ = 1 na eppovum serndhu thappu, ρ = 0 na errors-ku sambandham illa, ρ &lt; 0 na onnu thappu pannum bodhu innonnu perumbaalum correct.',
        maths: `${T(R`V(w) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\sigma_1\sigma_2`)}, best ${T(R`w^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`)}, ${T(R`V^* = \frac{\sigma_1^2\sigma_2^2(1-\rho^2)}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`)}.`,
        ml: 'Linear meta-learner w*-a thedum. Example 2-la tree, k-NN, NB out-of-fold columns-oda correlations 0.58, 0.44, 0.71: stacking help panna podhumaana diversity.',
        eg: 'σ₁ = 0.2, σ₂ = 0.3, ρ = 0.5: w* = 0.857, V* = 0.0386, plain average 0.0475, best single 0.04.' } },
    say: 'Move <b>ρ</b> (how alike the two models\' errors are) and the <b>ratio σ₂/σ₁</b> (how much worse model 2 is; σ₁ = 0.2). Curves: best single model (grey), plain average (orange), optimal stacked weight (purple). The bands colour the gain of stacking over the best single model.',
    say_tg: '<b>ρ</b> (rendu models errors evlo ore maadhiri), <b>ratio σ₂/σ₁</b> (model 2 evlo mosam; σ₁ = 0.2)-a nagatthunga. Curves: best single model (grey), plain average (orange), optimal stacked weight (purple). Bands best single model-a vida stacking gain-a colour pannum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain ≥ 25%: stacking clearly worth it', 'gain ≥ 25%: stacking kandippa worth')}</span><span class="z-mid">⚠ ${L2('gain 10–25%: some benefit', 'gain 10–25%: konjam benefit')}</span><span class="z-bad">❌ ${L2('gain &lt; 10%: models too alike (or one far worse)', 'gain &lt; 10%: models romba ore maadhiri (illa onnu romba mosam)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Gain at some correlations (impact table)', 'Sila correlations-la gain (impact table)')}</div><div class="imp"></div>`;
      const s1 = 0.2; let rho = 0.5, ratio = 1.5;
      const fnsFor = s2 => [{ f: () => Math.min(s1 * s1, s2 * s2), color: '#98a2b3', width: 2.5, label: 'best single' }, { f: r => two(s1, s2, r).vAvg, color: '#d97706', width: 2.5, label: 'plain average' }, { f: r => two(s1, s2, r).vStar, color: '#6d4bc2', width: 3, label: 'stacked (w*)' }];
      const bandsFor = s2 => scanBands(-0.5, 1, 0.05, r => { const t = two(s1, s2, r); return gainZone(1 - t.vStar / t.best); });
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 1], y: [0, 0.1], xlabel: 'ρ = correlation of the two models\' errors', ylabel: 'error variance', fns: fnsFor(0.3), bands: bandsFor(0.3) });
      const go = () => {
        const s2 = s1 * ratio, t = two(s1, s2, rho), gain = 1 - t.vStar / t.best, z = gainZone(gain), ymax = Math.max(s1 * s1, s2 * s2, t.vAvg) * 1.15;
        pl.draw({ y: [0, ymax], fns: fnsFor(s2), bands: bandsFor(s2), points: [{ x: rho, y: t.vStar, color: '#6d4bc2', label: f4(t.vStar) }, { x: rho, y: t.vAvg, color: '#d97706', label: f4(t.vAvg), left: true }], vlines: [{ x: rho, label: `ρ = ${f2(rho)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Stacking cuts the error variance by <b>${pct(gain)}</b> compared with the best single model (${f4(t.best)} → ${f4(t.vStar)}).`, `✅ Best single model-oda compare panna stacking error variance-a <b>${pct(gain)}</b> kora-kkum (${f4(t.best)} → ${f4(t.vStar)}).`) : z === 'mid' ? L2(`⚠ Gain <b>${pct(gain)}</b>: worth trying if the extra models are cheap.`, `⚠ Gain <b>${pct(gain)}</b>: extra models cheap-na try pannalaam.`) : L2(`❌ Gain only <b>${pct(gain)}</b>. The models make nearly the same mistakes${ratio > 1.6 || ratio < 0.62 ? ', or one is much worse,' : ''} so the meta-learner has little to work with. Add a model of a different family.`, `❌ Gain <b>${pct(gain)}</b> mattum. Models kittatthatta same thappugal pannudhu${ratio > 1.6 || ratio < 0.62 ? ', illa onnu romba mosam,' : ''} so meta-learner-ku velai kammi. Vera family model serunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">w* = ${f3(t.wStar)} · gain ${pct(gain)}</div>${tex(`w^* = \\frac{${f4(s2 * s2)} - ${f2(rho)}(${f2(s1)})(${f2(s2)})}{${f4(s1 * s1)} + ${f4(s2 * s2)} - 2(${f2(rho)})(${f2(s1)})(${f2(s2)})} = ${f3(t.wStar)}`)}${tex(`V^* = ${f4(t.vStar)},\\quad V(\\tfrac12) = ${f4(t.vAvg)},\\quad \\min(\\sigma_1^2, \\sigma_2^2) = ${f4(t.best)}`)}${t.wStar > 1 || t.wStar < 0 ? `<p class="stepinfo">${L2('w* is outside [0, 1]: the best mix uses a negative weight on the weaker model. A meta-learner restricted to non-negative weights would stop at w = 1.', 'w* [0, 1]-ku veliya: best mix weak model-ku negative weight use pannum. Non-negative weights mattum irukura meta-learner w = 1-la nikkum.')}</p>` : ''}`;
        const RH = [-0.5, 0, 0.3, 0.44, 0.58, 0.71, 0.9, 1];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ρ</th><th>w*</th><th>V*</th><th>${L2('average', 'average')}</th><th>${L2('best single', 'best single')}</th><th>gain</th><th>zone</th></tr>${RH.map(r => { const u = two(s1, s2, r), gg = 1 - u.vStar / u.best; return `<tr><td>${r}${r === 0.58 ? ' (tree–kNN)' : r === 0.71 ? ' (kNN–NB)' : r === 0.44 ? ' (tree–NB)' : ''}</td><td>${f3(u.wStar)}</td><td>${f4(u.vStar)}</td><td>${f4(u.vAvg)}</td><td>${f4(u.best)}</td><td>${pct(gg)}</td><td>${ZI[gainZone(gg)]}</td></tr>`; }).join('')}<tr class="cur"><td>${f2(rho)}</td><td>${f3(t.wStar)}</td><td>${f4(t.vStar)}</td><td>${f4(t.vAvg)}</td><td>${f4(t.best)}</td><td>${pct(gain)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'ρ (error correlation)', min: -0.5, max: 1, step: 0.05, value: rho, onInput: v => { rho = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'σ2 / σ1', min: 0.5, max: 2, step: 0.1, value: ratio, onInput: v => { ratio = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Equal models, ρ = 0.</b> With σ₁ = σ₂ the best weight is ½ and the variance halves.', '<b>1 · Equal models, ρ = 0.</b> σ₁ = σ₂-na best weight ½, variance paadhi aagum.'), tex: R`\sigma_1 = \sigma_2 = 0.2:\ V^* = \tfrac{0.04 (1 + 0)}{2} = 0.02`, draw: { y: [0, 0.046], fns: fnsFor(0.2), bands: bandsFor(0.2), points: [{ x: 0, y: 0.02, label: '0.0200' }] } },
        { t: L2('<b>2 · Equal models, ρ = 0.9.</b> Almost the same mistakes: the variance drops only 5%.', '<b>2 · Equal models, ρ = 0.9.</b> Kittatthatta same thappugal: variance 5% mattum kuraiyum.'), tex: R`V^* = \tfrac{0.04 (1 + 0.9)}{2} = 0.038`, draw: { y: [0, 0.046], fns: fnsFor(0.2), bands: bandsFor(0.2), points: [{ x: 0.9, y: 0.038, label: '0.0380', left: true }] } },
        { t: L2('<b>3 · Unequal models (σ₂ = 0.3), ρ = 0.5.</b> The plain average (0.0475) is worse than model 1 alone (0.04); the learnt weight 0.857 gives 0.0386.', '<b>3 · Unequal models (σ₂ = 0.3), ρ = 0.5.</b> Plain average (0.0475) model 1 mattum-a (0.04) vida mosam; kathukitta weight 0.857 0.0386 kudukkum.'), tex: R`w^* = \tfrac{0.06}{0.07} = 0.857,\ V^* = 0.0386`, draw: { y: [0, 0.1035], fns: fnsFor(0.3), bands: bandsFor(0.3), points: [{ x: 0.5, y: 0.0386, label: '0.0386' }, { x: 0.5, y: 0.0475, label: '0.0475', left: true }] } },
        { t: L2('<b>4 · Negative correlation is the dream.</b> When one model errs up as the other errs down, the right mix cancels most of the error.', '<b>4 · Negative correlation dhaan kanavu.</b> Oru model mela thappu pannum bodhu innonnu keezha thappu pannaa, sariyaana mix perumbaalum error-a cancel pannum.'), tex: R`\rho = -0.5:\ V^* = \tfrac{0.0036 \times 0.75}{0.19} = 0.0142`, draw: { y: [0, 0.1035], fns: fnsFor(0.3), bands: bandsFor(0.3), points: [{ x: -0.5, y: 0.0142, label: '0.0142' }] } },
      ], { title: L2('How diversity drives the gain', 'Diversity gain-a epdi kondu varudhu'), onEnd: go });
    } },

  { t: 'Solve it by hand: the meta-learner calculator', tag: 'Exam working',
    intro: { word: 'A logistic meta-learner, the exam way', plain: 'An exam question gives the meta-learner\'s weights and the base models\' probabilities for one row. You write z, then e^(−z), then σ(z), then the decision; sometimes also the plain average and the log-loss.',
      maths: `${T(R`z = w_0 + \sum_j w_j p_j`)}, ${T(R`\hat p = \frac{1}{1 + e^{-z}}`)}, decision ${T(R`\hat p \ge 0.5`)}, log-loss ${T(R`-[y\ln\hat p + (1-y)\ln(1-\hat p)]`)}, sensitivity ${T(R`\partial\hat p/\partial p_j = w_j\hat p(1-\hat p)`)}.`,
      ml: 'This is exactly <code>meta.predict_proba(...)</code> of a fitted LogisticRegression meta-learner for one row.',
      eg: 'Default: the new student of slide 10: w = (−2, 1, 3), p_A = 0, p_B = 0.75 → z = 0.25, σ = 0.562, pass.',
      tg: { plain: 'Exam question meta-learner weights-um oru row-ku base models probabilities-um kudukkum. z, appuram e^(−z), appuram σ(z), appuram mudivu ezhudhanum; sila nerangalla plain average, log-loss-um.',
        maths: `${T(R`z = w_0 + \sum_j w_j p_j`)}, ${T(R`\hat p = \frac{1}{1 + e^{-z}}`)}, mudivu ${T(R`\hat p \ge 0.5`)}, log-loss ${T(R`-[y\ln\hat p + (1-y)\ln(1-\hat p)]`)}, sensitivity ${T(R`\partial\hat p/\partial p_j = w_j\hat p(1-\hat p)`)}.`,
        ml: 'Fit aana LogisticRegression meta-learner-oda oru row-ku <code>meta.predict_proba(...)</code> idhe dhaan.',
        eg: 'Default: slide 10-oda pudhu student: w = (−2, 1, 3), p_A = 0, p_B = 0.75 → z = 0.25, σ = 0.562, pass.' } },
    say: 'Type the number of base models (2 or 3), the weights, the probabilities and (optionally) the true label y. Every exam step appears below, with a verdict on how clear the decision is and a table of how much each base model can move the answer.',
    say_tg: 'Base models ennikkai (2 illa 3), weights, probabilities, (venumna) unmaiyaana label y type pannunga. Ovvoru exam step-um keezha varum; mudivu evlo clear nu verdict-um, ovvoru base model-um answer-a evlo nagarthalaam nu table-um.',
    widget(el){
      const F = [['M', L2('base models (2 or 3)', 'base models (2 illa 3)'), 2], ['w0', 'w₀', -2], ['w1', 'w₁', 1], ['w2', 'w₂', 3], ['w3', 'w₃', 0], ['p1', 'p₁', 0], ['p2', 'p₂', 0.75], ['p3', 'p₃', 0], ['y', L2('true y (0, 1 or blank)', 'unmaiyaana y (0, 1 illa blank)'), '1']];
      el.innerHTML = `<div class="calcin">${F.map(([k, l, v]) => `<label>${l}<input type="${k === 'y' ? 'text' : 'number'}" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('clear decision: p̂ ≤ 0.3 or ≥ 0.7', 'clear mudivu: p̂ ≤ 0.3 illa ≥ 0.7')}</span><span class="z-mid">⚠ ${L2('borderline: 0.3–0.45 or 0.55–0.7', 'borderline: 0.3–0.45 illa 0.55–0.7')}</span><span class="z-bad">❌ ${L2('coin flip (0.45–0.55) or invalid input', 'coin flip (0.45–0.55) illa thappaana input')}</span></div><div class="outlab">${L2('If one base probability rises by 0.1 (impact table)', 'Oru base probability 0.1 yerinaa (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const M = (+g('M').value === 3) ? 3 : 2;
        const w = ['w0', 'w1', 'w2', 'w3'].slice(0, M + 1).map(k => +g(k).value), p = ['p1', 'p2', 'p3'].slice(0, M).map(k => +g(k).value);
        const ys = String(g('y').value).trim(), y = ys === '1' ? 1 : ys === '0' ? 0 : null;
        const box = el.querySelector('.mlwork');
        if (w.concat(p).some(v => !Number.isFinite(v)) || p.some(v => v < 0 || v > 1)){
          box.innerHTML = `<div class="warn">${L2('Every weight must be a number and every probability must be between 0 and 1.', 'Ovvoru weight-um number-aa irukkanum, ovvoru probability-um 0-kkum 1-kkum naduvula irukkanum.')}</div>`;
          el.querySelector('.zv').innerHTML = `<div class="zverdict z-bad">${L2('❌ Check the inputs.', '❌ Inputs-a check pannunga.')}</div>`; el.querySelector('.imp').innerHTML = ''; return;
        }
        const z = zOf(w, p), e = Math.exp(-z), ph = 1 / (1 + e), avg = sum(p) / M, dist = Math.abs(ph - 0.5);
        const zt = p.map((v, j) => `${w[j + 1]}(${v})`).join(' + '), zn = p.map((v, j) => f4(w[j + 1] * v)).join(' + ');
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Weighted sum', 'Weighted sum')}</div><div class="mh-sm">${tex(`z = ${w[0]} + ${zt} = ${w[0]} + ${zn} = ${f4(z)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Exponential', 'Exponential')}</div><div class="mh-sm">${tex(`e^{-z} = e^{${f4(-z)}} = ${f4(e)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Sigmoid', 'Sigmoid')}</div><div class="mh-sm">${tex(`\\hat p = \\frac{1}{1 + ${f4(e)}} = ${f4(ph)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Decision (threshold 0.5)', 'Mudivu (threshold 0.5)')}</div><div class="mh-sm">${tex(`${f4(ph)} ${ph >= 0.5 ? '\\ge' : '<'} 0.5 \\Rightarrow ${ph >= 0.5 ? '1' : '0'}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Compare: plain average of the base probabilities', 'Compare: base probabilities-oda plain average')}</div><div class="mh-sm">${tex(`\\bar p = \\frac{${p.join(' + ')}}{${M}} = ${f4(avg)} \\Rightarrow ${avg >= 0.5 ? '1' : '0'}`)}</div></li>`;
        if (y !== null) h += `<li><div class="mh-st">${L2('Log-loss for the true y', 'Unmaiyaana y-ku log-loss')}</div><div class="mh-sm">${tex(`-\\ln ${y ? f4(ph) : f4(1 - ph)} = ${f4(-Math.log(Math.max(1e-12, y ? ph : 1 - ph)))}`)}</div></li>`;
        h += `</ol><div class="mh-ans">p̂ = ${f4(ph)} → ${ph >= 0.5 ? L2('class 1', 'class 1') : L2('class 0', 'class 0')}${(ph >= 0.5) !== (avg >= 0.5) ? L2(' (the plain average would decide the other way)', ' (plain average vera maadhiri mudivu pannum)') : ''}</div>`;
        box.innerHTML = h;
        const zz = dist >= 0.2 ? 'ok' : dist >= 0.05 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zz}">${zz === 'ok' ? L2(`✅ p̂ = ${f3(ph)}: a clear decision.`, `✅ p̂ = ${f3(ph)}: clear mudivu.`) : zz === 'mid' ? L2(`⚠ p̂ = ${f3(ph)}: borderline. A small change in one base model can flip it (see the table).`, `⚠ p̂ = ${f3(ph)}: borderline. Oru base model-la chinna maatram adha maathidum (table paarunga).`) : L2(`❌ p̂ = ${f3(ph)}: a coin flip. Do not act on this alone; get more evidence (another model or more features).`, `❌ p̂ = ${f3(ph)}: coin flip. Idha mattum vechu mudivu edukkaadheenga; innum evidence venum (innoru model illa adhiga features).`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('base model', 'base model')}</th><th>w<sub>j</sub></th><th>${L2('slope', 'slope')} w<sub>j</sub>p̂(1 − p̂)</th><th>p̂ ${L2('if p_j + 0.1', 'p_j + 0.1-na')}</th><th>${L2('decision', 'mudivu')}</th></tr>${p.map((v, j) => { const pp = p.slice(); pp[j] = Math.min(1, v + 0.1); const nz = sig(zOf(w, pp)); return `<tr class="${(nz >= 0.5) !== (ph >= 0.5) ? 'cur' : ''}"><td>${j + 1}</td><td>${w[j + 1]}</td><td>${f4(w[j + 1] * ph * (1 - ph))}</td><td>${f4(nz)}</td><td>${nz >= 0.5 ? 1 : 0}${(nz >= 0.5) !== (ph >= 0.5) ? ' ' + L2('(flips!)', '(maarum!)') : ''}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EX1_CODE = `import math

${PY_TINY.replace('\nprint(meta)', '').replace('        meta[i] = (model_a(train, rows[i]), round(model_b(train, rows[i]), 3))', '        meta[i] = (model_a(train, rows[i]), round(model_b(train, rows[i]), 3))\n        print("fold", k + 1, "predicts S" + str(i + 1), meta[i])')}

correct_a = sum((m[0] >= 0.5) == r[2] for m, r in zip(meta, rows))
correct_b = sum((m[1] >= 0.5) == r[2] for m, r in zip(meta, rows))
print("model A right:", correct_a, "of 6;  model B right:", correct_b, "of 6")

leaky = [model_a(rows, r) for r in rows]          # trained on ALL rows, itself included
print("leaky model A column:", leaky, "equals y:", leaky == [r[2] for r in rows])

w0, w1, w2 = -2, 1, 3                              # weights a meta-learner learned
for i, (pa, pb) in enumerate(meta):
    z = w0 + w1 * pa + w2 * pb
    print("S" + str(i + 1), "z =", round(z, 2), "p =", round(1 / (1 + math.exp(-z)), 3))`;

const EXAMPLES = [
  { t: 'Stacking by hand in Python: 6 students, 3 folds, 2 models', kind: 'Data written in the code',
    say: 'The 6 students of the slides are <b>written into the code</b>. Two tiny base models (1-NN on hours, a stump on attendance) are written as plain functions. The fold loop fills the out-of-fold meta table, then the program shows the leaky column of model A and combines the two columns with the meta-learner weights (−2, 1, 3). Press <b>Trace step by step</b> and watch <code>train</code> and <code>meta</code>.',
    say_tg: 'Slides-la vandha 6 students <b>code-laye ezhudhirukku</b>. Rendu chinna base models (hours mela 1-NN, attendance mela stump) plain functions-aa ezhudhirukku. Fold loop out-of-fold meta table-a nirappum, appuram program model A-oda leaky column-a kaatti, rendu columns-ayum meta-learner weights (−2, 1, 3) vechu combine pannum. <b>Trace step by step</b> press panni <code>train</code>, <code>meta</code>-va paarunga.',
    table: DATA_TABLE(true),
    code: EX1_CODE,
    vars: [['rows', 'the 6 students as (hours, attendance, passed)', 'written in the code', 'S1 … S6'], ['folds', 'which row positions form each fold', '<code>[[0, 1], [2, 3], [4, 5]]</code>', 'D₁, D₂, D₃'], ['train', 'the 4 students NOT in the current fold', 'list comprehension with <code>if i not in test_idx</code>', 'D \\ D<sub>f</sub>'], ['model_a(train, row)', 'label of the closest training student by hours', '<code>min(train, key=...)</code>', 'p<sub>A</sub>'], ['model_b(train, row)', 'share of passes on the same side of 75%', 'sum of y ÷ count on that side', 'p<sub>B</sub>'], ['meta', 'the out-of-fold meta-feature table', 'filled two rows per fold', 'Z (6 × 2)'], ['leaky', 'model A trained on all rows, predicting the same rows', 'each student finds himself (distance 0)', 'in-sample column = y'], ['z, p', 'meta-learner score and probability for each student', '<code>w0 + w1*pa + w2*pb</code>, sigmoid', 'σ(z)']],
    vars_tg: [['6 students (hours, attendance, pass)-aa', 'code-la ezhudhirukku'], ['ovvoru fold-um endha row positions', '<code>[[0, 1], [2, 3], [4, 5]]</code>'], ['current fold-la ILLAADHA 4 students', '<code>if i not in test_idx</code>-oda list comprehension'], ['hours-padi closest training student-oda label', '<code>min(train, key=...)</code>'], ['75%-oda same side-la passes pangu', 'andha pakkam y sum ÷ count'], ['out-of-fold meta-feature table', 'fold-ku rendu rows nirambum'], ['ella rows-layum train aana model A, adhe rows-a predict', 'ovvoru student-um avanaiye kandupidippaan (distance 0)'], ['ovvoru student-kkum meta-learner score, probability', '<code>w0 + w1*pa + w2*pb</code>, sigmoid']],
    help: { problem: 'Build the out-of-fold meta-feature table of the 6 students with 3 folds and two base models, show that the in-sample column of 1-NN equals y, and combine the OOF columns with z = −2 + p_A + 3p_B.',
      formulas: [[R`z_{ij} = h_j^{(-f(i))}(x_i)`, L2s('out-of-fold meta-feature', 'out-of-fold meta-feature')], [R`\hat p = \sigma(w_0 + w_1 p_A + w_2 p_B)`, L2s('logistic meta-learner', 'logistic meta-learner')]],
      steps: [['Fold 1 (train S3 … S6): S1 → (1, 0.667), S2 → (1, 0).', R`z_{S1} = (1, \tfrac23),\ z_{S2} = (1, 0)`], ['Fold 2 (train S1, S2, S5, S6): S3, S4 → (0, 1).', R`z_{S3} = z_{S4} = (0, 1)`], ['Fold 3 (train S1 … S4): S5 → (1, 0.667), S6 → (0, 0).', R`z_{S5} = (1, \tfrac23),\ z_{S6} = (0, 0)`], ['Correct with p ≥ 0.5:', R`A{:}\ 4/6,\quad B{:}\ 5/6`], ['Leaky 1-NN column:', R`[1, 0, 0, 1, 1, 0] = y`], ['Meta-learner on S1:', R`z = -2 + 1 + 3(0.667) = 1.0,\ \sigma = 0.731`]],
      answer: 'meta = (1, 0.667), (1, 0), (0, 1), (0, 1), (1, 0.667), (0, 0); A 4/6, B 5/6; leaky column equals y; p = 0.731, 0.269, 0.731, 0.731, 0.731, 0.119.',
      tg: { problem: '6 students-ku 3 folds, rendu base models vechu out-of-fold meta-feature table kattunga; 1-NN in-sample column y-ku equal nu kaattunga; OOF columns-a z = −2 + p_A + 3p_B vechu combine pannunga.',
        steps: ['Fold 1 (S3 … S6 train): S1 → (1, 0.667), S2 → (1, 0).', 'Fold 2 (S1, S2, S5, S6 train): S3, S4 → (0, 1).', 'Fold 3 (S1 … S4 train): S5 → (1, 0.667), S6 → (0, 0).', 'p ≥ 0.5-oda correct:', 'Leaky 1-NN column:', 'S1-ku meta-learner:'],
        answer: 'meta = (1, 0.667), (1, 0), (0, 1), (0, 1), (1, 0.667), (0, 0); A 4/6, B 5/6; leaky column = y; p = 0.731, 0.269, 0.731, 0.731, 0.731, 0.119.' } } },

  { t: 'cross_val_predict builds the meta-features; logistic regression combines them', kind: 'Library: scikit-learn',
    say: 'A synthetic dataset of 600 rows and 8 features is made with <code>make_classification</code> and split 70 / 30. <code>cross_val_predict(..., method="predict_proba")</code> gives the out-of-fold probability of each training row for a decision tree, 5-NN and Gaussian naive Bayes. The three columns form the meta table; logistic regression learns how to combine them. Press <b>Run</b> (scikit-learn takes a few seconds to load).',
    say_tg: '<code>make_classification</code> vechu 600 rows, 8 features synthetic dataset panni 70 / 30 pirikkurom. <code>cross_val_predict(..., method="predict_proba")</code> decision tree, 5-NN, Gaussian naive Bayes-ku ovvoru training row-oda out-of-fold probability kudukkum. Moonu columns meta table; logistic regression avangala epdi combine pannanum nu kathukkum. <b>Run</b> press pannunga (scikit-learn load aaga konjam seconds aagum).',
    code: `${PY_IMPORTS.replace('from sklearn.base import clone\n', '')}

${PY_DATA}

bases = {"tree": DecisionTreeClassifier(random_state=0),
         "knn": KNeighborsClassifier(n_neighbors=5),
         "nb": GaussianNB()}
cv = KFold(n_splits=5, shuffle=True, random_state=0)

# level 0: out-of-fold probabilities -> meta-features
cols = []
for name, model in bases.items():
    p = cross_val_predict(model, X_tr, y_tr, cv=cv, method="predict_proba")[:, 1]
    cols.append(p)
    print(name, "OOF accuracy:", round(np.mean((p >= 0.5) == y_tr), 3))
M_tr = np.column_stack(cols)
print("meta-feature table shape:", M_tr.shape)
print("first row:", M_tr[0].round(3), "true y:", y_tr[0])
print("correlation of OOF columns:")
print(np.corrcoef(M_tr.T).round(2))

# level 1: logistic regression learns whom to trust
meta = LogisticRegression().fit(M_tr, y_tr)
print("meta weights (tree, knn, nb):", meta.coef_[0].round(2), "w0:", meta.intercept_.round(2))

# test time: refit every base model on ALL training rows
M_te = np.column_stack([m.fit(X_tr, y_tr).predict_proba(X_te)[:, 1] for m in bases.values()])
print("stacked test accuracy:", round(meta.score(M_te, y_te), 3))`,
    vars: [['X_tr, y_tr', '420 training rows, 8 features', '<code>train_test_split(..., test_size=0.3)</code>', 'D'], ['cv', '5 shuffled folds', '<code>KFold(5, shuffle=True, random_state=0)</code>', 'D₁ … D₅'], ['p', 'out-of-fold P(class 1) of one base model for every training row', '<code>cross_val_predict(...)[:, 1]</code>', 'column j of Z'], ['M_tr', 'the meta-feature table', '<code>np.column_stack(cols)</code>', 'Z (420 × 3)'], ['meta', 'the logistic meta-learner', '<code>LogisticRegression().fit(M_tr, y_tr)</code>', 'g'], ['meta.coef_', 'the learnt weights', 'fitted by maximum likelihood', 'w₁, w₂, w₃'], ['M_te', 'base probabilities on the test rows from refitted models', 'fit on all 420 rows, predict 180', 'h_j(x)']],
    vars_tg: [['420 training rows, 8 features', '<code>train_test_split(..., test_size=0.3)</code>'], ['5 shuffled folds', '<code>KFold(5, shuffle=True, random_state=0)</code>'], ['ovvoru training row-kkum oru base model-oda out-of-fold P(class 1)', '<code>cross_val_predict(...)[:, 1]</code>'], ['meta-feature table', '<code>np.column_stack(cols)</code>'], ['logistic meta-learner', '<code>LogisticRegression().fit(M_tr, y_tr)</code>'], ['kathukitta weights', 'maximum likelihood-aal fit'], ['refit aana models-la irundhu test rows-ku base probabilities', 'ella 420 rows-la fit, 180-a predict']],
    help: { problem: 'Make out-of-fold meta-features for three different base models, fit a logistic meta-learner, and measure the stacked accuracy on held-out test rows.',
      formulas: [[R`Z = [\,h_j^{(-f(i))}(x_i)\,]_{420 \times 3}`, L2s('the OOF table', 'OOF table')], [R`\hat p = \sigma(w_0 + w_1 p_{\text{tree}} + w_2 p_{\text{knn}} + w_3 p_{\text{nb}})`, L2s('meta-learner', 'meta-learner')]],
      steps: [['OOF accuracies of the base models:', R`\text{tree } 0.714,\ \text{knn } 0.829,\ \text{nb } 0.702`], ['Meta table size:', R`420 \times 3`], ['Correlations of the columns (diversity):', R`\rho_{\text{tree,knn}} = 0.58,\ \rho_{\text{tree,nb}} = 0.44,\ \rho_{\text{knn,nb}} = 0.71`], ['Learnt weights:', R`w = (0.40,\ 4.18,\ 0.39),\ w_0 = -2.37`], ['Stacked test accuracy:', R`0.789`]],
      answer: 'The meta-learner trusts k-NN most (weight 4.18); stacked test accuracy 0.789.',
      tg: { problem: 'Moonu vera vera base models-ku out-of-fold meta-features panni, logistic meta-learner fit panni, held-out test rows-la stacked accuracy alakkunga.',
        steps: ['Base models-oda OOF accuracies:', 'Meta table size:', 'Columns correlations (diversity):', 'Kathukitta weights:', 'Stacked test accuracy:'],
        answer: 'Meta-learner k-NN-a romba nambudhu (weight 4.18); stacked test accuracy 0.789.' } } },

  { t: 'Stacking from scratch with KFold (no cross_val_predict)', kind: 'Library: scikit-learn',
    say: 'The same recipe written out: <code>oof_matrix</code> loops over the 5 folds and the 3 base models, trains a fresh <code>clone</code> on 4 folds and writes its predictions for the 5th fold into the matrix. It checks that the NB column equals <code>cross_val_predict</code>, then fits the meta-learner, refits the bases on all rows and scores the test set. Press <b>Run</b>.',
    say_tg: 'Adhe recipe muzhusaa ezhudhirukku: <code>oof_matrix</code> 5 folds, 3 base models mela loop panni, 4 folds-la pudhu <code>clone</code>-a train panni, 5th fold-ku adhoda predictions-a matrix-la ezhudhum. NB column <code>cross_val_predict</code>-ku equal-aa nu check panni, meta-learner fit panni, bases-a ella rows-la refit panni test set-a score pannum. <b>Run</b> press pannunga.',
    code: `${PY_IMPORTS}

${PY_DATA}
bases = [DecisionTreeClassifier(random_state=0), KNeighborsClassifier(5), GaussianNB()]

def oof_matrix(bases, X, y, k):
    M = np.zeros((len(X), len(bases)))
    kf = KFold(n_splits=k, shuffle=True, random_state=0)
    for fold, (tr, va) in enumerate(kf.split(X)):
        for j, base in enumerate(bases):
            m = clone(base).fit(X[tr], y[tr])          # never sees rows va
            M[va, j] = m.predict_proba(X[va])[:, 1]
        print("fold", fold + 1, ": trained on", len(tr), "rows, filled", len(va), "rows")
    return M

M_tr = oof_matrix(bases, X_tr, y_tr, 5)
same = cross_val_predict(GaussianNB(), X_tr, y_tr, cv=KFold(5, shuffle=True, random_state=0),
                         method="predict_proba")[:, 1]
print("NB column equals cross_val_predict:", np.allclose(M_tr[:, 2], same))

meta = LogisticRegression().fit(M_tr, y_tr)
finals = [clone(b).fit(X_tr, y_tr) for b in bases]            # refit on all rows
M_te = np.column_stack([m.predict_proba(X_te)[:, 1] for m in finals])
print("fits made:", 5 * len(bases) + len(bases) + 1)
print("stacked test accuracy:", round(meta.score(M_te, y_te), 3))`,
    vars: [['kf', 'the 5-fold splitter', '<code>KFold(5, shuffle=True, random_state=0)</code>', 'D₁ … D₅'], ['tr, va', 'row indices: training folds and the held-out fold', '<code>kf.split(X)</code>', 'D \\ D<sub>f</sub>, D<sub>f</sub>'], ['m', 'a fresh copy of base j trained without fold va', '<code>clone(base).fit(X[tr], y[tr])</code>', 'h<sub>j</sub><sup>(−f)</sup>'], ['M[va, j]', 'out-of-fold probabilities for the held-out rows', '<code>m.predict_proba(X[va])[:, 1]</code>', 'z<sub>ij</sub>'], ['finals', 'the base models refitted on all 420 rows', 'list comprehension with clone', 'h<sub>j</sub>'], ['fits made', 'total number of model fits', 'k·M + M + 1', '5·3 + 3 + 1 = 19']],
    vars_tg: [['5-fold splitter', '<code>KFold(5, shuffle=True, random_state=0)</code>'], ['row indices: training folds, held-out fold', '<code>kf.split(X)</code>'], ['fold va illaama train aana base j-oda pudhu copy', '<code>clone(base).fit(X[tr], y[tr])</code>'], ['held-out rows-ku out-of-fold probabilities', '<code>m.predict_proba(X[va])[:, 1]</code>'], ['ella 420 rows-la refit aana base models', 'clone-oda list comprehension'], ['mottha model fits', 'k·M + M + 1']],
    help: { problem: 'Write the out-of-fold loop yourself, check it against cross_val_predict, and complete the stack (meta fit, refit, test score).',
      formulas: [[R`M[\text{va}, j] = h_j^{(-\text{va})}(X[\text{va}])`, L2s('one block of the OOF table per fold and model', 'fold, model-ku OOF table-oda oru block')], [R`\text{fits} = kM + M + 1`, L2s('cost of stacking', 'stacking cost')]],
      steps: [['Rows per fold (420 ÷ 5):', R`84`], ['Rows each fold model trains on:', R`420 - 84 = 336`], ['Same folds, same model → same numbers:', R`\text{NB column} = \text{cross\_val\_predict} \ (\text{True})`], ['Fits:', R`5 \cdot 3 + 3 + 1 = 19`], ['Stacked test accuracy (same as Example 2):', R`0.789`]],
      answer: '5 folds of 84 rows, each fold model trains on 336; 19 fits; test accuracy 0.789, identical to Example 2.',
      tg: { problem: 'Out-of-fold loop-a neengale ezhudhi, cross_val_predict-oda check panni, stack-a complete pannunga (meta fit, refit, test score).',
        steps: ['Fold-ku rows (420 ÷ 5):', 'Ovvoru fold model-um train aagura rows:', 'Same folds, same model → same numbers:', 'Fits:', 'Stacked test accuracy (Example 2 maadhiriye):'],
        answer: '84 rows-oda 5 folds, ovvoru fold model-um 336-la train; 19 fits; test accuracy 0.789, Example 2-ku equal.' } } },

  { t: 'StackingClassifier vs each model alone vs voting', kind: 'Library: scikit-learn',
    say: 'Five models on the same split: the three base models alone, soft voting of the three, and <code>StackingClassifier</code> with a logistic meta-learner and 5-fold out-of-fold predictions. The program prints every test accuracy and the weights the meta-learner learnt. Press <b>Run</b>.',
    say_tg: 'Same split-la anju models: moonu base models thaniyaa, moonoda soft voting, logistic meta-learner, 5-fold out-of-fold predictions-oda <code>StackingClassifier</code>. Program ovvoru test accuracy-um meta-learner kathukitta weights-um print pannum. <b>Run</b> press pannunga.',
    code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import StackingClassifier, VotingClassifier

${PY_DATA}

base = [("tree", DecisionTreeClassifier(max_depth=5, random_state=0)),
        ("knn", KNeighborsClassifier(n_neighbors=5)),
        ("nb", GaussianNB())]
models = dict(base)
models["soft vote"] = VotingClassifier(base, voting="soft")
models["stacking"] = StackingClassifier(base, final_estimator=LogisticRegression(), cv=5)

for name, m in models.items():
    m.fit(X_tr, y_tr)
    print(f"{name:10s} test accuracy = {m.score(X_te, y_te):.3f}")

w = models["stacking"].final_estimator_.coef_[0]
print("meta weights (tree, knn, nb):", w.round(2))`,
    vars: [['base', 'list of (name, model) pairs: level 0', 'three different model families', 'h₁, h₂, h₃'], ['models["soft vote"]', 'averages the three probabilities with equal weights', '<code>VotingClassifier(base, voting="soft")</code>', '(p₁ + p₂ + p₃)/3'], ['models["stacking"]', 'learns the combination from 5-fold OOF predictions', '<code>StackingClassifier(base, final_estimator=LogisticRegression(), cv=5)</code>', 'σ(w₀ + Σ w<sub>j</sub>p<sub>j</sub>)'], ['m.score', 'accuracy on the 180 test rows', '<code>m.score(X_te, y_te)</code>', 'correct ÷ 180'], ['final_estimator_', 'the fitted meta-learner inside the stack', 'attribute after fit', 'g'], ['w', 'learnt meta weights', '<code>.coef_[0]</code>', '(1.29, 3.60, 0.09)']],
    vars_tg: [['(name, model) pairs list: level 0', 'moonu vera vera model families'], ['moonu probabilities-ayum equal weights-oda average', '<code>VotingClassifier(base, voting="soft")</code>'], ['5-fold OOF predictions-la irundhu combination kathukkum', '<code>StackingClassifier(..., cv=5)</code>'], ['180 test rows-la accuracy', '<code>m.score(X_te, y_te)</code>'], ['stack-kulla fit aana meta-learner', 'fit-ku appuram attribute'], ['kathukitta meta weights', '<code>.coef_[0]</code>']],
    help: { problem: 'Compare three single models, soft voting and stacking on the same train/test split, and read the meta-learner\'s weights.',
      formulas: [[R`\text{soft vote: } \bar p = \tfrac13(p_1 + p_2 + p_3)`, L2s('equal weights', 'equal weights')], [R`\text{stacking: } \hat p = \sigma(w_0 + \textstyle\sum_j w_j p_j)`, L2s('learnt weights', 'kathukitta weights')]],
      steps: [['Single models:', R`\text{tree } 0.722,\ \text{knn } 0.783,\ \text{nb } 0.639`], ['Soft voting:', R`0.756`], ['Stacking:', R`0.806`], ['Meta weights:', R`(1.29,\ 3.60,\ 0.09)`], ['Ranking:', R`\text{stacking} > \text{knn} > \text{vote} > \text{tree} > \text{nb}`]],
      answer: 'Stacking 0.806 > best single (k-NN 0.783) > soft vote 0.756; NB gets almost zero weight.',
      tg: { problem: 'Same train/test split-la moonu single models, soft voting, stacking-a compare panni meta-learner weights-a padinga.',
        steps: ['Single models:', 'Soft voting:', 'Stacking:', 'Meta weights:', 'Ranking:'],
        answer: 'Stacking 0.806 > best single (k-NN 0.783) > soft vote 0.756; NB-ku kittatthatta zero weight.' } } },

  { t: 'A bank\'s loan model: the leakage demo', kind: 'Real-world problem (library: scikit-learn)',
    say: 'Imagine the 600 synthetic rows are loan applications (y = 1: the loan was repaid). A data scientist stacks a tree, 5-NN and naive Bayes. The <b>wrong</b> way builds the meta table from in-sample predictions; the <b>right</b> way uses out-of-fold predictions. The program prints the meta weights, the accuracy each meta-learner sees on its own table, and the real accuracy on new applications. Press <b>Run</b>.',
    say_tg: '600 synthetic rows loan applications nu vechukkonga (y = 1: loan thiruppi kattapattadhu). Oru data scientist tree, 5-NN, naive Bayes-a stack pannuraaru. <b>Thappaana</b> vazhi in-sample predictions-la meta table kattum; <b>sariyaana</b> vazhi out-of-fold predictions use pannum. Program meta weights, ovvoru meta-learner-um adhoda table-la paakkura accuracy, pudhu applications-la unmaiyaana accuracy print pannum. <b>Run</b> press pannunga.',
    code: `${PY_IMPORTS}

${PY_DATA}
bases = [DecisionTreeClassifier(random_state=0), KNeighborsClassifier(5), GaussianNB()]
cv = KFold(5, shuffle=True, random_state=0)

# WRONG: base models predict the same rows they were trained on
M_leak = np.column_stack([clone(b).fit(X_tr, y_tr).predict_proba(X_tr)[:, 1] for b in bases])
# RIGHT: out-of-fold predictions
M_oof = np.column_stack([cross_val_predict(clone(b), X_tr, y_tr, cv=cv,
                                           method="predict_proba")[:, 1] for b in bases])
M_te = np.column_stack([clone(b).fit(X_tr, y_tr).predict_proba(X_te)[:, 1] for b in bases])

for name, M in [("leaky", M_leak), ("out-of-fold", M_oof)]:
    meta = LogisticRegression().fit(M, y_tr)
    print(name)
    print("  weights (tree, knn, nb):", meta.coef_[0].round(2))
    print("  accuracy on its own training table:", round(meta.score(M, y_tr), 3))
    print("  accuracy on new test rows:        ", round(meta.score(M_te, y_te), 3))
print("tree in-sample accuracy:", round(np.mean((M_leak[:, 0] >= 0.5) == y_tr), 3))
print("tree out-of-fold accuracy:", round(np.mean((M_oof[:, 0] >= 0.5) == y_tr), 3))`,
    vars: [['M_leak', 'meta table from in-sample predictions (WRONG)', 'fit on X_tr, predict X_tr', 'h<sub>j</sub>(x<sub>i</sub>) with x<sub>i</sub> in training'], ['M_oof', 'meta table from out-of-fold predictions (RIGHT)', '<code>cross_val_predict(...)</code>', 'z<sub>ij</sub>'], ['M_te', 'base probabilities on new applications', 'refit on all training rows, predict X_te', 'h<sub>j</sub>(x)'], ['meta.coef_', 'how much each base model is trusted', 'logistic regression weights', 'w<sub>j</sub>'], ['own-table accuracy', 'what the meta-learner believes', '<code>meta.score(M, y_tr)</code>', 'leaky 1.000, honest 0.824'], ['test accuracy', 'what really happens on new rows', '<code>meta.score(M_te, y_te)</code>', 'leaky 0.689, honest 0.789']],
    vars_tg: [['in-sample predictions-la irundhu meta table (THAPPU)', 'X_tr-la fit, X_tr-a predict'], ['out-of-fold predictions-la irundhu meta table (SARI)', '<code>cross_val_predict(...)</code>'], ['pudhu applications-ku base probabilities', 'ella training rows-la refit, X_te predict'], ['ovvoru base model-um evlo nambapadudhu', 'logistic regression weights'], ['meta-learner nambura accuracy', '<code>meta.score(M, y_tr)</code>'], ['pudhu rows-la unmaiyaa nadakkuradhu', '<code>meta.score(M_te, y_te)</code>']],
    help: { problem: 'Show, with numbers, what leakage does to a stacked model: compare a meta-learner trained on in-sample predictions with one trained on out-of-fold predictions.',
      formulas: [[R`\text{gap} = \text{acc}_{\text{own table}} - \text{acc}_{\text{test}}`, L2s('the self-deception of a meta-learner', 'meta-learner-oda suya-emaattram')]],
      steps: [['Tree in-sample vs out-of-fold accuracy:', R`1.000 \text{ vs } 0.714`], ['Leaky weights: the tree is trusted most.', R`(5.89,\ 2.08,\ 0.45)`], ['Honest weights: k-NN is trusted most.', R`(0.40,\ 4.18,\ 0.39)`], ['Leaky meta: own table vs test.', R`1.000 \to 0.689 \ (\text{gap } 0.311)`], ['Honest meta: own table vs test.', R`0.824 \to 0.789 \ (\text{gap } 0.035)`]],
      answer: 'Leakage made the meta-learner trust the memorising tree (5.89) and cost 10 points of test accuracy (0.689 vs 0.789).',
      tg: { problem: 'Leakage stacked model-ku enna pannum nu numbers-oda kaattunga: in-sample predictions mela train aana meta-learner-a out-of-fold predictions mela train aanadhu-oda compare pannunga.',
        steps: ['Tree in-sample vs out-of-fold accuracy:', 'Leaky weights: tree-a romba nambudhu.', 'Honest weights: k-NN-a romba nambudhu.', 'Leaky meta: adhoda table vs test.', 'Honest meta: adhoda table vs test.'],
        answer: 'Leakage meta-learner-a manapaadam pannura tree-a (5.89) namba vechu 10 points test accuracy-a izhakka vechudhu (0.689 vs 0.789).' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
z = -2 + 1 * 1 + 3 * 0
print(round(1 / (1 + math.exp(-z)), 3))`, opts: ['0.269', '0.731', '0.5'], ans: '0.269',
    why: 'z = −2 + 1 + 0 = −1, and σ(−1) = 1/(1 + e¹) = 1/3.718 = 0.269. This is S2 of our table: model A says pass, model B says fail, and the meta-learner (trusting B) says fail.',
    why_tg: 'z = −2 + 1 + 0 = −1, σ(−1) = 1/(1 + e¹) = 1/3.718 = 0.269. Idhu namma table-la S2: model A pass, model B fail, meta-learner (B-a nambi) fail.' },
  { lv: 'b', code: `from sklearn.model_selection import KFold
print([te.tolist() for _, te in KFold(n_splits=3).split(list(range(7)))])`, opts: ['[[0, 1, 2], [3, 4], [5, 6]]', '[[0, 1], [2, 3], [4, 5, 6]]', '[[0, 3, 6], [1, 4], [2, 5]]'], ans: '[[0, 1, 2], [3, 4], [5, 6]]',
    why: 'Without shuffle, KFold cuts the rows in order. 7 = 2 × 3 + 1, so the first fold gets one extra row: sizes 3, 2, 2.',
    why_tg: 'Shuffle illaama KFold rows-a order-padi vettum. 7 = 2 × 3 + 1, so first fold-ku oru extra row: sizes 3, 2, 2.' },
  { lv: 'b', code: `import numpy as np
p_tree = np.array([0.9, 0.2, 0.6])
p_knn = np.array([0.8, 0.4, 0.4])
M = np.column_stack([p_tree, p_knn])
print(M.shape, M[2].tolist())`, opts: ['(3, 2) [0.6, 0.4]', '(2, 3) [0.6, 0.4]', '(3, 2) [0.4, 0.6]'], ans: '(3, 2) [0.6, 0.4]',
    why: 'column_stack puts each array in a column: one row per data row, one column per base model, shape (3, 2). Row 2 holds (tree, knn) = (0.6, 0.4).',
    why_tg: 'column_stack ovvoru array-ayum oru column-aa vekkum: data row-ku oru row, base model-ku oru column, shape (3, 2). Row 2-la (tree, knn) = (0.6, 0.4).' },
  { lv: 'a', code: `rows = [(5, 1), (9, 0), (2, 0), (10, 1)]
def nn1(train, x):
    return min(train, key=lambda r: abs(r[0] - x))[1]
ins = [nn1(rows, r[0]) for r in rows]
oof = [nn1([s for s in rows if s != r], r[0]) for r in rows]
print(ins, oof)`, opts: ['[1, 0, 0, 1] [0, 1, 1, 0]', '[1, 0, 0, 1] [1, 0, 0, 1]', '[0, 1, 1, 0] [1, 0, 0, 1]'], ans: '[1, 0, 0, 1] [0, 1, 1, 0]',
    why: 'In-sample, every row finds itself (distance 0), so ins = the labels. Leave-one-out: 5 → closest other is 2 (label 0), 9 → 10 (1), 2 → 5 (1), 10 → 9 (0). In-sample looks perfect; out-of-fold is wrong every time.',
    why_tg: 'In-sample-la ovvoru row-um adhaiye kandupidikkum (distance 0), so ins = labels. Leave-one-out: 5 → closest vera 2 (label 0), 9 → 10 (1), 2 → 5 (1), 10 → 9 (0). In-sample perfect-aa theriyum; out-of-fold ovvoru thadavaiyum thappu.' },
  { lv: 'a', code: `n, k, M = 1000, 5, 3
holdout = int(0.2 * n)
print(k * M + 1 + M, holdout, n)`, opts: ['19 200 1000', '15 800 1000', '19 800 200'], ans: '19 200 1000',
    why: 'Stacking needs k·M = 15 fold fits + 1 meta fit + 3 refits = 19. Blending with a 20% hold-out trains the meta-learner on 200 rows; 5-fold stacking trains it on all 1000.',
    why_tg: 'Stacking-ku k·M = 15 fold fits + 1 meta fit + 3 refits = 19. 20% hold-out-oda blending meta-learner-a 200 rows-la train pannum; 5-fold stacking ella 1000-layum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A logistic meta-learner has w₀ = −1, w₁ = 2, w₂ = 1.5. For one row the base models give p₁ = 0.6 and p₂ = 0.8. Find the stacked probability σ(z).', ans: 0.802, tol: 0.002, unit: '', hint: 'z = w₀ + w₁p₁ + w₂p₂, then 1/(1 + e^(−z)).',
    trap: v => Math.abs(v - 1.4) < 0.01 ? 'That is z. Put it through the sigmoid: 1/(1 + e^(−1.4)).' : Math.abs(v - 0.7) < 0.01 ? 'That is the plain average of p₁ and p₂, not the meta-learner.' : '',
    steps: [['Weighted sum.', R`z = -1 + 2(0.6) + 1.5(0.8) = -1 + 1.2 + 1.2 = 1.4`], ['Exponential.', R`e^{-1.4} = 0.2466`], ['Sigmoid.', R`\sigma = \tfrac{1}{1.2466} = 0.802`]], answer: '0.802',
    tg: { q: 'Logistic meta-learner-ku w₀ = −1, w₁ = 2, w₂ = 1.5. Oru row-ku base models p₁ = 0.6, p₂ = 0.8 kudukkudhu. Stacked probability σ(z) kandupidinga.', hint: 'z = w₀ + w₁p₁ + w₂p₂, appuram 1/(1 + e^(−z)).', steps: ['Weighted sum.', 'Exponential.', 'Sigmoid.'], answer: '0.802', trap: 'Adhu z. Sigmoid-kulla podunga: 1/(1 + e^(−1.4)).' } },
  { lv: 'b', q: 'A stack has <b>4 base models</b> and uses <b>5-fold</b> out-of-fold predictions. Counting the fold models, the meta-learner and the final refits, how many model fits are needed?', ans: 25, tol: 0, unit: 'fits', hint: 'k·M fold fits + 1 meta fit + M refits.',
    trap: v => v === 20 ? 'That is only the fold models. Add the meta-learner (1) and the refits on all rows (4).' : v === 24 ? 'Do not forget the meta-learner\'s own fit.' : v === 21 ? 'Add the 4 refits of the base models on all rows.' : '',
    steps: [['Fold fits.', R`kM = 5 \times 4 = 20`], ['Meta-learner.', R`1`], ['Refits on all rows.', R`M = 4`], ['Total.', R`20 + 1 + 4 = 25`]], answer: '25 fits',
    tg: { q: 'Oru stack-la <b>4 base models</b>, <b>5-fold</b> out-of-fold predictions. Fold models, meta-learner, final refits serthu evlo model fits venum?', hint: 'k·M fold fits + 1 meta fit + M refits.', steps: ['Fold fits.', 'Meta-learner.', 'Ella rows-la refits.', 'Mottham.'], answer: '25 fits', trap: 'Adhu fold models mattum. Meta-learner (1), ella rows-la refits (4) serunga.' } },
  { lv: 'b', q: 'You have <b>1000</b> training rows and use <b>blending</b> with a 20% hold-out. On how many rows is the meta-learner trained?', ans: 200, tol: 0, unit: 'rows', hint: 'The meta-learner only sees predictions on the hold-out rows.',
    trap: v => v === 800 ? '800 rows train the base models. The meta-learner learns from their predictions on the other 200.' : v === 1000 ? 'That is k-fold stacking. Blending uses only the hold-out.' : '',
    steps: [['Hold-out size.', R`0.2 \times 1000 = 200`], ['Base models train on the rest.', R`800`], ['Meta-learner trains on the hold-out predictions.', R`200`]], answer: '200 rows',
    tg: { q: '<b>1000</b> training rows, 20% hold-out-oda <b>blending</b>. Meta-learner evlo rows-la train aagum?', hint: 'Hold-out rows mela predictions-a mattum dhaan meta-learner paakkum.', steps: ['Hold-out size.', 'Base models meedhi-la train.', 'Meta-learner hold-out predictions-la train.'], answer: '200 rows', trap: '800 rows base models-a train pannum. Meta-learner matha 200-la avanga predictions-la kathukkum.' } },
  { lv: 'a', q: 'A <b>3-class</b> problem is stacked with <b>4 base models</b> using predict_proba and <b>passthrough=True</b>. The data has <b>10 features</b>. How many input columns does the meta-learner get?', ans: 22, tol: 0, unit: 'columns', hint: 'C > 2: each model gives C probabilities; passthrough adds the original features.',
    trap: v => v === 12 ? 'That is without passthrough. passthrough=True adds the 10 original features.' : v === 14 ? 'Not 4 + 10: each model gives 3 probabilities when there are 3 classes.' : v === 18 ? 'For more than two classes sklearn keeps all C probability columns: 4 × 3, not 4 × 2.' : '',
    steps: [['Probabilities from the base models.', R`M \cdot C = 4 \times 3 = 12`], ['Original features (passthrough).', R`d = 10`], ['Total.', R`12 + 10 = 22`]], answer: '22 columns',
    tg: { q: '<b>3-class</b> problem, predict_proba, <b>passthrough=True</b>-oda <b>4 base models</b> stack. Data-la <b>10 features</b>. Meta-learner-ku evlo input columns?', hint: 'C > 2: ovvoru model-um C probabilities; passthrough original features serkkum.', steps: ['Base models probabilities.', 'Original features (passthrough).', 'Mottham.'], answer: '22 columns', trap: 'Adhu passthrough illaama. passthrough=True 10 original features serkkum.' } },
  { lv: 'a', q: 'Two base models have the same error variance σ² = 0.04 and error correlation ρ = 0.6. What is the error variance of their plain average?', ans: 0.032, tol: 0.0005, unit: '', hint: 'V(½) = σ²(1 + ρ)/2 when σ₁ = σ₂ = σ.',
    trap: v => Math.abs(v - 0.02) < 0.0005 ? '0.02 assumes independent errors (ρ = 0). Include ρ: σ²(1 + ρ)/2.' : Math.abs(v - 0.04) < 0.0005 ? 'Averaging does reduce the variance unless ρ = 1.' : '',
    steps: [['Formula with w = ½ and σ₁ = σ₂ = σ.', R`V = \tfrac14\sigma^2 + \tfrac14\sigma^2 + \tfrac12\rho\sigma^2 = \tfrac{\sigma^2(1 + \rho)}{2}`], ['Substitute.', R`\tfrac{0.04 \times 1.6}{2} = 0.032`]], answer: '0.032 (a 20% reduction from 0.04)',
    tg: { q: 'Rendu base models-ku same error variance σ² = 0.04, error correlation ρ = 0.6. Avanga plain average-oda error variance enna?', hint: 'σ₁ = σ₂ = σ-na V(½) = σ²(1 + ρ)/2.', steps: ['w = ½, σ₁ = σ₂ = σ-oda formula.', 'Substitute.'], answer: '0.032 (0.04-la irundhu 20% kammi)', trap: '0.02 independent errors (ρ = 0) nu assume pannudhu. ρ serunga: σ²(1 + ρ)/2.' } },
  { lv: 'a', q: 'Model 1 has error spread σ₁ = 0.2, model 2 has σ₂ = 0.3, and their error correlation is ρ = 0.5. What weight w* on model 1 minimises the variance of w·e₁ + (1 − w)·e₂?', ans: 0.857, tol: 0.002, unit: '', hint: 'w* = (σ₂² − ρσ₁σ₂) / (σ₁² + σ₂² − 2ρσ₁σ₂).',
    trap: v => Math.abs(v - 0.5) < 0.005 ? '½ is the plain average; it is best only when σ₁ = σ₂.' : Math.abs(v - 0.692) < 0.005 ? 'That is the formula with ρ = 0. Include the correlation terms.' : Math.abs(v - 0.143) < 0.005 ? 'That is the weight on model 2 (1 − w*).' : '',
    steps: [['Numerator.', R`\sigma_2^2 - \rho\sigma_1\sigma_2 = 0.09 - 0.5(0.2)(0.3) = 0.09 - 0.03 = 0.06`], ['Denominator.', R`0.04 + 0.09 - 2(0.5)(0.06) = 0.13 - 0.06 = 0.07`], ['Divide.', R`w^* = \tfrac{0.06}{0.07} = 0.857`]], answer: 'w* = 0.857 (model 2 gets 0.143)',
    tg: { q: 'Model 1 error spread σ₁ = 0.2, model 2 σ₂ = 0.3, error correlation ρ = 0.5. w·e₁ + (1 − w)·e₂-oda variance-a kammi aakkura model 1 weight w* enna?', hint: 'w* = (σ₂² − ρσ₁σ₂) / (σ₁² + σ₂² − 2ρσ₁σ₂).', steps: ['Numerator.', 'Denominator.', 'Divide.'], answer: 'w* = 0.857 (model 2-ku 0.143)', trap: '½ plain average; σ₁ = σ₂-na mattum best.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Fold 1 of the 6-student table', q: 'Students (hours, attendance %, y): S1 (5, 85, 1), S2 (9, 65, 0), S3 (2, 80, 0), S4 (10, 95, 1), S5 (4, 90, 1), S6 (3, 50, 0). Fold 1 = {S1, S2}. Model A = 1-NN on hours, model B = stump "attendance ≥ 75" giving the share of passes on that side.',
    steps: [{ l: 'Model A for S1 (closest of S3 … S6 by hours):', pre: R`p_A(S1) =`, ans: 1, tol: 0, hint: '|5 − 4| = 1 is the smallest distance: S5, who passed.' },
      { l: 'Model B for S1 (training students with attendance ≥ 75):', pre: R`p_B(S1) =`, ans: 0.6667, tol: 0.003, hint: 'S3 (fail), S4 (pass), S5 (pass): 2 of 3.' },
      { l: 'Model A for S2 (9 h):', pre: R`p_A(S2) =`, ans: 1, tol: 0, hint: 'Closest is S4 (10 h), who passed — wrong for S2.' },
      { l: 'Model B for S2 (65% < 75):', pre: R`p_B(S2) =`, ans: 0, tol: 0, hint: 'Only S6 (fail) is below 75 in the training folds.' },
      { l: 'Over the full out-of-fold table, how many students does model A get right?', pre: R`\#\text{correct}_A =`, ans: 4, tol: 0, hint: 'p_A = 1, 1, 0, 0, 1, 0 vs y = 1, 0, 0, 1, 1, 0.' }],
    answer: 'p_A(S1) = 1, p_B(S1) = 0.667, p_A(S2) = 1, p_B(S2) = 0; model A is right 4 of 6 out-of-fold.',
    tg: { t: '6-student table-oda fold 1', q: 'Students (hours, attendance %, y): S1 (5, 85, 1), S2 (9, 65, 0), S3 (2, 80, 0), S4 (10, 95, 1), S5 (4, 90, 1), S6 (3, 50, 0). Fold 1 = {S1, S2}. Model A = hours mela 1-NN, model B = stump "attendance ≥ 75", andha pakkam passes pangu.',
      steps: ['S1-ku model A (hours-padi S3 … S6-la closest):', 'S1-ku model B (attendance ≥ 75 training students):', 'S2-ku model A (9 h):', 'S2-ku model B (65% < 75):', 'Full out-of-fold table-la model A evlo students-a correct-aa sollum?'],
      hints: ['|5 − 4| = 1 dhaan chinna distance: S5, pass.', 'S3 (fail), S4 (pass), S5 (pass): 3-la 2.', 'Closest S4 (10 h), pass — S2-ku thappu.', 'Training folds-la 75-ku keezha S6 (fail) mattum.', 'p_A = 1, 1, 0, 0, 1, 0 vs y = 1, 0, 0, 1, 1, 0.'], answer: 'p_A(S1) = 1, p_B(S1) = 0.667, p_A(S2) = 1, p_B(S2) = 0; out-of-fold-la model A 6-la 4 correct.' } },
  { lv: 'a', t: 'The meta-learner for a new student', q: 'The meta-learner is z = −2 + 1·p_A + 3·p_B. A new student gets p_A = 0 and p_B = 0.75 from the refitted base models. His true result is y = 1 (pass).',
    steps: [{ l: 'Weighted sum:', pre: R`z =`, ans: 0.25, tol: 0.001, hint: '−2 + 0 + 3 × 0.75.' },
      { l: 'Exponential:', pre: R`e^{-z} =`, ans: 0.7788, tol: 0.002, hint: 'e^(−0.25).' },
      { l: 'Stacked probability:', pre: R`\sigma(z) =`, ans: 0.5622, tol: 0.002, hint: '1 ÷ (1 + 0.7788).' },
      { l: 'Plain average of p_A and p_B (for comparison):', pre: R`\bar p =`, ans: 0.375, tol: 0.001, hint: '(0 + 0.75) ÷ 2.' },
      { l: 'Log-loss of the stacked prediction for y = 1:', pre: R`-\ln\sigma(z) =`, ans: 0.5759, tol: 0.003, hint: '−ln 0.5622.' }],
    answer: 'z = 0.25, e^(−z) = 0.7788, σ = 0.562 (pass); the average 0.375 would say fail; log-loss 0.576.',
    tg: { t: 'Pudhu student-ku meta-learner', q: 'Meta-learner z = −2 + 1·p_A + 3·p_B. Refit aana base models-la irundhu pudhu student-ku p_A = 0, p_B = 0.75. Avanoda unmaiyaana result y = 1 (pass).',
      steps: ['Weighted sum:', 'Exponential:', 'Stacked probability:', 'p_A, p_B plain average (compare-ku):', 'y = 1-ku stacked prediction-oda log-loss:'],
      hints: ['−2 + 0 + 3 × 0.75.', 'e^(−0.25).', '1 ÷ (1 + 0.7788).', '(0 + 0.75) ÷ 2.', '−ln 0.5622.'], answer: 'z = 0.25, e^(−z) = 0.7788, σ = 0.562 (pass); average 0.375 fail nu sollum; log-loss 0.576.' } },
  { lv: 'a', t: 'Diversity and the gain of combining', q: 'Two equally good base models have error variance σ² = 0.04. Compare a diverse pair (ρ = 0.2) with a near-copy pair (ρ = 0.9).',
    steps: [{ l: 'Variance of the plain average when ρ = 0.2:', pre: R`\tfrac{\sigma^2(1 + \rho)}{2} =`, ans: 0.024, tol: 0.0005, hint: '0.04 × 1.2 ÷ 2.' },
      { l: 'Fractional reduction compared with one model (ρ = 0.2):', pre: R`1 - \tfrac{0.024}{0.04} =`, ans: 0.4, tol: 0.005, hint: '1 − 0.6.' },
      { l: 'Variance of the plain average when ρ = 0.9:', pre: R`\tfrac{\sigma^2(1 + \rho)}{2} =`, ans: 0.038, tol: 0.0005, hint: '0.04 × 1.9 ÷ 2.' },
      { l: 'Fractional reduction compared with one model (ρ = 0.9):', pre: R`1 - \tfrac{0.038}{0.04} =`, ans: 0.05, tol: 0.005, hint: '1 − 0.95.' }],
    answer: 'ρ = 0.2: 0.024 (40% less error variance); ρ = 0.9: 0.038 (only 5% less). Diverse base models are what make combining worth it.',
    tg: { t: 'Diversity, combine panna kidaikkura gain', q: 'Same alavu nalla rendu base models-ku error variance σ² = 0.04. Diverse pair (ρ = 0.2)-a near-copy pair (ρ = 0.9)-oda compare pannunga.',
      steps: ['ρ = 0.2-la plain average variance:', 'Oru model-oda compare panna fractional reduction (ρ = 0.2):', 'ρ = 0.9-la plain average variance:', 'Oru model-oda compare panna fractional reduction (ρ = 0.9):'],
      hints: ['0.04 × 1.2 ÷ 2.', '1 − 0.6.', '0.04 × 1.9 ÷ 2.', '1 − 0.95.'], answer: 'ρ = 0.2: 0.024 (40% kammi error variance); ρ = 0.9: 0.038 (5% mattum kammi). Diverse base models dhaan combine panradha worth aakkudhu.' } },
];

/* ---------- Try it yourself ---------- */
const TINY_HEAD = `rows = [(5, 85, 1), (9, 65, 0), (2, 80, 0), (10, 95, 1), (4, 90, 1), (3, 50, 0)]
folds = [[0, 1], [2, 3], [4, 5]]

def model_a(train, row):           # 1-nearest neighbour on hours
    return min(train, key=lambda r: abs(r[0] - row[0]))[2]

def model_b(train, row):           # stump: share of passes on the same side of 75%
    side = [r for r in train if (r[1] >= 75) == (row[1] >= 75)]
    return sum(r[2] for r in side) / len(side)`;
const SK_HEAD = `${PY_IMPORTS}

${PY_DATA}`;
const SMALL = `Xs, ys = make_classification(n_samples=120, n_features=4, n_informative=3, n_redundant=1, random_state=3)`;

const TRYIT = [
  { label: 'Basic', title: 'The logistic meta-learner', task: 'Complete <code>meta_prob(w, p)</code>: <code>w = [w0, w1, ..., wM]</code> are the meta-learner weights and <code>p = [p1, ..., pM]</code> the base probabilities of one row. Return σ(w0 + w1·p1 + … + wM·pM). The checks also use three base models and other numbers.',
    starter: `import math

def meta_prob(w, p):
    # 1. z = w[0] + w[1]*p[0] + w[2]*p[1] + ...
    # 2. return 1 / (1 + e^(-z))
    return 0.0

print("S2:", round(meta_prob([-2, 1, 3], [1, 0]), 3))
print("new student:", round(meta_prob([-2, 1, 3], [0, 0.75]), 3))`, input: '',
    tests: [['S2: σ(−1) = 0.269', 'abs(meta_prob([-2, 1, 3], [1, 0]) - 0.2689) < 0.001'], ['new student: σ(0.25) = 0.562', 'abs(meta_prob([-2, 1, 3], [0, 0.75]) - 0.5622) < 0.001'], ['three doctors: 0.701', 'abs(meta_prob([-1.5, 2, 0.5, 1], [0.8, 0.3, 0.6]) - 0.7006) < 0.001'], ['z = 0 gives exactly 0.5', 'abs(meta_prob([0, 5], [0]) - 0.5) < 1e-9'], ['prints S2: 0.269', /S2:\s*0\.269/]],
    hint: 'z = w[0] + sum(wj * pj for wj, pj in zip(w[1:], p)); return 1 / (1 + math.exp(-z))',
    sol: `import math

def meta_prob(w, p):
    z = w[0] + sum(wj * pj for wj, pj in zip(w[1:], p))
    return 1 / (1 + math.exp(-z))

print("S2:", round(meta_prob([-2, 1, 3], [1, 0]), 3))
print("new student:", round(meta_prob([-2, 1, 3], [0, 0.75]), 3))`,
    tg: { task: '<code>meta_prob(w, p)</code>-a complete pannunga: <code>w = [w0, w1, ..., wM]</code> meta-learner weights, <code>p = [p1, ..., pM]</code> oru row-oda base probabilities. σ(w0 + w1·p1 + … + wM·pM) return pannunga. Checks moonu base models, vera numbers-um use pannum.', plan: 'z = w[0]-la start → ovvoru (wj, pj) jodiyum wj·pj serunga → 1/(1 + e^(−z)) return.', hint: 'z = w[0] + sum(wj * pj for wj, pj in zip(w[1:], p)); return 1 / (1 + math.exp(-z))' } },

  { label: 'Basic', title: 'Cut the rows into k folds', task: 'Write <code>make_folds(n, k)</code> that returns a list of k lists of row positions, in order, exactly like scikit-learn\'s <code>KFold(k)</code> without shuffle: the first <code>n % k</code> folds get one extra row. Example: <code>make_folds(7, 3)</code> → <code>[[0, 1, 2], [3, 4], [5, 6]]</code>.',
    starter: `def make_folds(n, k):
    # sizes: n // k each, and the first n % k folds get one more
    # then cut range(n) into consecutive pieces of those sizes
    return [list(range(n))]

print(make_folds(6, 3))
print(make_folds(7, 3))`, input: '',
    tests: [['make_folds(6, 3)', 'make_folds(6, 3) == [[0, 1], [2, 3], [4, 5]]'], ['make_folds(7, 3): first fold bigger', 'make_folds(7, 3) == [[0, 1, 2], [3, 4], [5, 6]]'], ['make_folds(10, 4)', 'make_folds(10, 4) == [[0, 1, 2], [3, 4, 5], [6, 7], [8, 9]]'], ['matches sklearn KFold for (9, 2) and (13, 5)', 'all(make_folds(n, k) == [te.tolist() for _, te in __import__("sklearn.model_selection", fromlist=["KFold"]).KFold(k).split(list(range(n)))] for n, k in [(9, 2), (13, 5)])'], ['prints [[0, 1, 2], [3, 4], [5, 6]]', /\[\[0, 1, 2\], \[3, 4\], \[5, 6\]\]/]],
    hint: 'folds, start = [], 0 → for f in range(k): size = n // k + (1 if f < n % k else 0); folds.append(list(range(start, start + size))); start += size',
    sol: `def make_folds(n, k):
    folds, start = [], 0
    for f in range(k):
        size = n // k + (1 if f < n % k else 0)
        folds.append(list(range(start, start + size)))
        start += size
    return folds

print(make_folds(6, 3))
print(make_folds(7, 3))`,
    tg: { task: '<code>make_folds(n, k)</code> ezhudhunga: row positions-oda k lists, order-la, shuffle illaadha scikit-learn <code>KFold(k)</code> maadhiriye: modhal <code>n % k</code> folds-ku oru extra row. Example: <code>make_folds(7, 3)</code> → <code>[[0, 1, 2], [3, 4], [5, 6]]</code>.', plan: 'start = 0 → ovvoru fold f-kkum size = n // k (+1 if f < n % k) → range(start, start + size) serthu start-a nagarthu.', hint: 'folds, start = [], 0 → for f in range(k): size = n // k + (1 if f < n % k else 0); folds.append(list(range(start, start + size))); start += size' } },

  { label: 'Basic', title: 'Out-of-fold, not in-sample', task: 'The starter\'s <code>oof_column(model, rows, folds)</code> is <b>leaky</b>: every row is predicted by a model trained on all rows (itself included). Fix it: for each fold, build <code>train</code> from the rows <b>not</b> in that fold and predict only the rows in the fold. Return one prediction per row, in row order. The checks also try leave-one-out folds and a "model" that just counts its training rows.',
    starter: `${TINY_HEAD}

def oof_column(model, rows, folds):
    # LEAKY: every row is predicted by a model that saw it
    return [model(rows, r) for r in rows]

print("A:", oof_column(model_a, rows, folds))
print("B:", [round(v, 3) for v in oof_column(model_b, rows, folds)])`, input: '',
    tests: [['model A column = [1, 1, 0, 0, 1, 0]', 'oof_column(model_a, rows, folds) == [1, 1, 0, 0, 1, 0]'], ['model B column = [0.667, 0, 1, 1, 0.667, 0]', 'isinstance(oof_column(model_b, rows, folds), list) and [round(v, 3) for v in oof_column(model_b, rows, folds)] == [0.667, 0.0, 1.0, 1.0, 0.667, 0.0]'], ['leave-one-out folds for model B', '[round(v, 3) for v in oof_column(model_b, rows, [[i] for i in range(6)])] == [0.667, 0.0, 1.0, 0.667, 0.667, 0.0]'], ['each fold model trains on 4 rows (6 − 2)', 'oof_column(lambda train, row: len(train), rows, folds) == [4, 4, 4, 4, 4, 4]'], ['prints the A column', /A:\s*\[1, 1, 0, 0, 1, 0\]/]],
    hint: 'out = [None] * len(rows) → for f in folds: train = [r for i, r in enumerate(rows) if i not in f]; for i in f: out[i] = model(train, rows[i]) → return out',
    sol: `${TINY_HEAD}

def oof_column(model, rows, folds):
    out = [None] * len(rows)
    for f in folds:
        train = [r for i, r in enumerate(rows) if i not in f]
        for i in f:
            out[i] = model(train, rows[i])
    return out

print("A:", oof_column(model_a, rows, folds))
print("B:", [round(v, 3) for v in oof_column(model_b, rows, folds)])`,
    tg: { task: 'Starter-oda <code>oof_column(model, rows, folds)</code> <b>leaky</b>: ovvoru row-um ella rows-layum (adhuvum serndhu) train aana model-aal predict aagudhu. Sari pannunga: ovvoru fold-kkum andha fold-la <b>illaadha</b> rows-la <code>train</code> katti, fold-la irukura rows-a mattum predict pannunga. Row order-la row-ku oru prediction return. Checks leave-one-out folds-um, training rows-a ennura oru "model"-um try pannum.', plan: 'out = [None] * n → ovvoru fold f: train = f-la illaadha rows → f-la ovvoru i-kkum out[i] = model(train, rows[i]) → return out.', hint: 'out = [None] * len(rows) → for f in folds: train = [r for i, r in enumerate(rows) if i not in f]; for i in f: out[i] = model(train, rows[i]) → return out' } },

  { label: 'Challenge', title: 'The out-of-fold matrix with scikit-learn', task: 'Write <code>oof_matrix(bases, X, y, k)</code>: an array of shape (len(X), len(bases)) whose column j holds the out-of-fold P(class 1) of base model j, using <code>KFold(k, shuffle=True, random_state=0)</code> and a fresh <code>clone</code> for every fold. It must equal <code>cross_val_predict(..., method="predict_proba")[:, 1]</code>.',
    starter: `${SK_HEAD}

def oof_matrix(bases, X, y, k):
    M = np.zeros((len(X), len(bases)))
    kf = KFold(n_splits=k, shuffle=True, random_state=0)
    # for tr, va in kf.split(X): for each base j: fit a clone on tr, fill M[va, j]
    return M

bases = [DecisionTreeClassifier(random_state=0), KNeighborsClassifier(5), GaussianNB()]
M = oof_matrix(bases, X_tr, y_tr, 5)
print("shape:", M.shape)
print("tree OOF accuracy:", round(np.mean((M[:, 0] >= 0.5) == y_tr), 3))`, input: '',
    tests: [['shape (420, 3)', 'oof_matrix(bases, X_tr, y_tr, 5).shape == (420, 3)'], ['NB column equals cross_val_predict', 'np.allclose(oof_matrix([GaussianNB()], X_tr, y_tr, 5)[:, 0], cross_val_predict(GaussianNB(), X_tr, y_tr, cv=KFold(5, shuffle=True, random_state=0), method="predict_proba")[:, 1])'], ['no leakage: tree OOF accuracy 0.714 (not 1.0)', 'abs(np.mean((oof_matrix([DecisionTreeClassifier(random_state=0)], X_tr, y_tr, 5)[:, 0] >= 0.5) == y_tr) - 0.714) < 0.002'], ['works with k = 3 too', 'np.allclose(oof_matrix([KNeighborsClassifier(5)], X_tr, y_tr, 3)[:, 0], cross_val_predict(KNeighborsClassifier(5), X_tr, y_tr, cv=KFold(3, shuffle=True, random_state=0), method="predict_proba")[:, 1])'], ['prints tree OOF accuracy 0.714', /tree OOF accuracy:\s*0\.714/]],
    hint: 'for tr, va in kf.split(X): for j, base in enumerate(bases): m = clone(base).fit(X[tr], y[tr]); M[va, j] = m.predict_proba(X[va])[:, 1]',
    sol: `${SK_HEAD}

def oof_matrix(bases, X, y, k):
    M = np.zeros((len(X), len(bases)))
    kf = KFold(n_splits=k, shuffle=True, random_state=0)
    for tr, va in kf.split(X):
        for j, base in enumerate(bases):
            m = clone(base).fit(X[tr], y[tr])
            M[va, j] = m.predict_proba(X[va])[:, 1]
    return M

bases = [DecisionTreeClassifier(random_state=0), KNeighborsClassifier(5), GaussianNB()]
M = oof_matrix(bases, X_tr, y_tr, 5)
print("shape:", M.shape)
print("tree OOF accuracy:", round(np.mean((M[:, 0] >= 0.5) == y_tr), 3))`,
    tg: { task: '<code>oof_matrix(bases, X, y, k)</code> ezhudhunga: shape (len(X), len(bases)) array, column j-la base model j-oda out-of-fold P(class 1); <code>KFold(k, shuffle=True, random_state=0)</code>, ovvoru fold-kkum pudhu <code>clone</code>. Adhu <code>cross_val_predict(..., method="predict_proba")[:, 1]</code>-ku equal-aa irukkanum.', plan: 'kf.split(X) mela loop → ovvoru base-kkum clone-a X[tr]-la fit → M[va, j] = predict_proba(X[va])[:, 1] → return M.', hint: 'for tr, va in kf.split(X): for j, base in enumerate(bases): m = clone(base).fit(X[tr], y[tr]); M[va, j] = m.predict_proba(X[va])[:, 1]' } },

  { label: 'Real-world', title: 'Stack the loan models with StackingClassifier', story: 'A bank wants one score from three different models of its loan data (the 600 synthetic rows). It asks you to compare each model alone with a stacked model.',
    task: 'Create <code>stack</code> = a <code>StackingClassifier</code> with the three models in <code>base</code> as estimators, <code>LogisticRegression()</code> as the meta-learner and <code>cv=5</code>; fit it on the training rows and print <code>stacking test accuracy = …</code> with 3 decimals.',
    starter: `${PY_IMPORTS}
from sklearn.ensemble import StackingClassifier

${PY_DATA}
base = [("tree", DecisionTreeClassifier(max_depth=5, random_state=0)),
        ("knn", KNeighborsClassifier(n_neighbors=5)),
        ("nb", GaussianNB())]
for name, m in base:
    print(f"{name} test accuracy = {m.fit(X_tr, y_tr).score(X_te, y_te):.3f}")

stack = None      # build, fit and score the StackingClassifier here`, input: '',
    tests: [['stack is a StackingClassifier', 'isinstance(stack, StackingClassifier)'], ['stack has been fitted', 'hasattr(stack, "final_estimator_")'], ['the meta-learner is logistic regression', 'isinstance(getattr(stack, "final_estimator_", None), LogisticRegression)'], ['test accuracy 0.806', 'isinstance(stack, StackingClassifier) and abs(stack.score(X_te, y_te) - 0.806) < 0.002'], ['prints stacking test accuracy = 0.806', /stacking test accuracy = 0\.806/]],
    hint: 'stack = StackingClassifier(base, final_estimator=LogisticRegression(), cv=5).fit(X_tr, y_tr); print(f"stacking test accuracy = {stack.score(X_te, y_te):.3f}")',
    sol: `${PY_IMPORTS}
from sklearn.ensemble import StackingClassifier

${PY_DATA}
base = [("tree", DecisionTreeClassifier(max_depth=5, random_state=0)),
        ("knn", KNeighborsClassifier(n_neighbors=5)),
        ("nb", GaussianNB())]
for name, m in base:
    print(f"{name} test accuracy = {m.fit(X_tr, y_tr).score(X_te, y_te):.3f}")

stack = StackingClassifier(base, final_estimator=LogisticRegression(), cv=5)
stack.fit(X_tr, y_tr)
print(f"stacking test accuracy = {stack.score(X_te, y_te):.3f}")
print("meta weights:", stack.final_estimator_.coef_[0].round(2))`,
    tg: { story: 'Oru bank, adhoda loan data-voda (600 synthetic rows) moonu vera vera models-la irundhu oru score venum nu kekkudhu. Ovvoru model-ayum thaniyaa stacked model-oda compare panna solraanga.', task: '<code>stack</code> = <code>base</code>-la irukura moonu models estimators-aa, <code>LogisticRegression()</code> meta-learner-aa, <code>cv=5</code>-oda <code>StackingClassifier</code> pannunga; training rows-la fit panni <code>stacking test accuracy = …</code> 3 decimals-oda print pannunga.', plan: 'StackingClassifier(base, final_estimator=LogisticRegression(), cv=5) → .fit(X_tr, y_tr) → .score(X_te, y_te) → f-string print.', hint: 'stack = StackingClassifier(base, final_estimator=LogisticRegression(), cv=5).fit(X_tr, y_tr); print(f"stacking test accuracy = {stack.score(X_te, y_te):.3f}")' } },

  { label: 'Challenge', title: 'A leakage detector', task: 'Write <code>leak_gap(model, X, y)</code> that returns (accuracy of the model on its own training rows) − (out-of-fold accuracy with <code>KFold(5, shuffle=True, random_state=0)</code>). A big gap warns that in-sample predictions of this model would poison a meta-learner. Print the gap for the tree, 5-NN and naive Bayes.',
    starter: `${SK_HEAD}

def leak_gap(model, X, y):
    # in-sample: clone(model).fit(X, y).score(X, y)
    # out-of-fold: mean of cross_val_predict(clone(model), X, y, cv=KFold(5, shuffle=True, random_state=0)) == y
    return 0.0

for name, m in [("tree", DecisionTreeClassifier(random_state=0)),
                ("knn", KNeighborsClassifier(5)), ("nb", GaussianNB())]:
    print(name, "gap =", round(leak_gap(m, X_tr, y_tr), 3))`, input: '',
    tests: [['tree gap 0.286', 'abs(leak_gap(DecisionTreeClassifier(random_state=0), X_tr, y_tr) - 0.2857) < 0.002'], ['naive Bayes gap 0.026', 'abs(leak_gap(GaussianNB(), X_tr, y_tr) - 0.0262) < 0.002'], ['1-NN gap 0.226 (another model)', 'abs(leak_gap(KNeighborsClassifier(1), X_tr, y_tr) - 0.2262) < 0.002'], ['prints tree gap = 0.286', /tree gap = 0\.286/]],
    hint: 'ins = clone(model).fit(X, y).score(X, y); oof = np.mean(cross_val_predict(clone(model), X, y, cv=KFold(5, shuffle=True, random_state=0)) == y); return ins - oof',
    sol: `${SK_HEAD}

def leak_gap(model, X, y):
    ins = clone(model).fit(X, y).score(X, y)
    pred = cross_val_predict(clone(model), X, y, cv=KFold(5, shuffle=True, random_state=0))
    return ins - np.mean(pred == y)

for name, m in [("tree", DecisionTreeClassifier(random_state=0)),
                ("knn", KNeighborsClassifier(5)), ("nb", GaussianNB())]:
    print(name, "gap =", round(leak_gap(m, X_tr, y_tr), 3))`,
    tg: { task: '<code>leak_gap(model, X, y)</code> ezhudhunga: (model adhoda training rows-la accuracy) − (<code>KFold(5, shuffle=True, random_state=0)</code>-oda out-of-fold accuracy) return pannanum. Periya gap na indha model-oda in-sample predictions meta-learner-a kedukkum nu warning. Tree, 5-NN, naive Bayes-ku gap print pannunga.', plan: 'In-sample: clone fit, score same rows → OOF: cross_val_predict labels, == y mean → subtract.', hint: 'ins = clone(model).fit(X, y).score(X, y); oof = np.mean(cross_val_predict(clone(model), X, y, cv=KFold(5, shuffle=True, random_state=0)) == y); return ins - oof' } },

  { label: 'Project', title: 'Your own StackingClassifier', story: 'Put the whole topic together: a tiny version of scikit-learn\'s StackingClassifier written by you. Training builds an honest out-of-fold table, fits the meta-learner on it and refits the base models on all rows; prediction runs the refitted bases and then the meta-learner.',
    task: 'Complete <code>stack_fit(bases, meta, X, y, k)</code> → returns <code>(finals, fitted_meta)</code> (out-of-fold P(class 1) with <code>KFold(k, shuffle=True, random_state=0)</code> and <code>clone</code>; meta fitted on that table; every base refitted on all of X), and <code>stack_predict(model, X)</code> → class labels. The program compares your predictions with scikit-learn\'s StackingClassifier (same folds) and prints your accuracy.',
    starter: `${SK_HEAD}
from sklearn.ensemble import StackingClassifier
${SMALL}

def stack_fit(bases, meta, X, y, k):
    # 1. out-of-fold table M (len(X) x len(bases)) with KFold(k, shuffle=True, random_state=0)
    # 2. fitted_meta = clone(meta).fit(M, y)
    # 3. finals = every base refitted on all of X, y
    return bases, meta

def stack_predict(model, X):
    finals, meta = model
    # column_stack the finals' predict_proba(X)[:, 1], then meta.predict
    return np.zeros(len(X), dtype=int)

bases = [DecisionTreeClassifier(max_depth=5, random_state=0), KNeighborsClassifier(5), GaussianNB()]
model = stack_fit(bases, LogisticRegression(), X_tr, y_tr, 5)
pred = stack_predict(model, X_te)
sk = StackingClassifier([(str(i), b) for i, b in enumerate(bases)], final_estimator=LogisticRegression(),
                        cv=KFold(5, shuffle=True, random_state=0), stack_method="predict_proba").fit(X_tr, y_tr)
print(f"my stack accuracy = {np.mean(pred == y_te):.3f}")
print("same as sklearn:", bool((pred == sk.predict(X_te)).all()))`, input: '',
    tests: [['returns (finals, fitted meta)', 'isinstance(model, tuple) and len(model) == 2 and hasattr(model[1], "coef_")'], ['same predictions as sklearn StackingClassifier', 'bool((stack_predict(model, X_te) == sk.predict(X_te)).all())'], ['same meta weights as sklearn (no leakage)', 'hasattr(model[1], "coef_") and np.allclose(model[1].coef_, sk.final_estimator_.coef_)'], ['other data, 2 bases, k = 3', 'stack_predict(stack_fit([GaussianNB(), KNeighborsClassifier(3)], LogisticRegression(), Xs, ys, 3), Xs[:10]).tolist() == [0, 1, 1, 0, 0, 0, 0, 1, 0, 1]'], ['prints my stack accuracy = 0.794', /my stack accuracy = 0\.794/], ['prints same as sklearn: True', /same as sklearn: True/]],
    hint: 'stack_fit: M = np.zeros(...); for tr, va in KFold(...).split(X): for j, b in enumerate(bases): M[va, j] = clone(b).fit(X[tr], y[tr]).predict_proba(X[va])[:, 1]; return [clone(b).fit(X, y) for b in bases], clone(meta).fit(M, y). stack_predict: meta.predict(np.column_stack([m.predict_proba(X)[:, 1] for m in finals]))',
    sol: `${SK_HEAD}
from sklearn.ensemble import StackingClassifier
${SMALL}

def stack_fit(bases, meta, X, y, k):
    M = np.zeros((len(X), len(bases)))
    for tr, va in KFold(n_splits=k, shuffle=True, random_state=0).split(X):
        for j, b in enumerate(bases):
            M[va, j] = clone(b).fit(X[tr], y[tr]).predict_proba(X[va])[:, 1]
    fitted_meta = clone(meta).fit(M, y)
    finals = [clone(b).fit(X, y) for b in bases]
    return finals, fitted_meta

def stack_predict(model, X):
    finals, meta = model
    Z = np.column_stack([m.predict_proba(X)[:, 1] for m in finals])
    return meta.predict(Z)

bases = [DecisionTreeClassifier(max_depth=5, random_state=0), KNeighborsClassifier(5), GaussianNB()]
model = stack_fit(bases, LogisticRegression(), X_tr, y_tr, 5)
pred = stack_predict(model, X_te)
sk = StackingClassifier([(str(i), b) for i, b in enumerate(bases)], final_estimator=LogisticRegression(),
                        cv=KFold(5, shuffle=True, random_state=0), stack_method="predict_proba").fit(X_tr, y_tr)
print(f"my stack accuracy = {np.mean(pred == y_te):.3f}")
print("same as sklearn:", bool((pred == sk.predict(X_te)).all()))
print("meta weights:", model[1].coef_[0].round(2))`,
    tg: { story: 'Mottha topic-ayum serunga: scikit-learn StackingClassifier-oda chinna version, neengale ezhudhinadhu. Training honest out-of-fold table katti, adhu mela meta-learner fit panni, base models-a ella rows-la refit pannum; prediction refit aana bases, appuram meta-learner.',
      task: '<code>stack_fit(bases, meta, X, y, k)</code> → <code>(finals, fitted_meta)</code> return (<code>KFold(k, shuffle=True, random_state=0)</code>, <code>clone</code>-oda out-of-fold P(class 1); andha table mela meta fit; ovvoru base-um ella X-la refit), <code>stack_predict(model, X)</code> → class labels — rendaiyum complete pannunga. Program unga predictions-a scikit-learn StackingClassifier (same folds)-oda compare panni unga accuracy print pannum.',
      plan: '(1) M = zeros; folds mela loop; ovvoru base clone fit tr-la, M[va, j] fill. (2) clone(meta).fit(M, y). (3) finals = ella data-la clone fit. (4) stack_predict: finals probabilities column_stack → meta.predict.', hint: 'stack_fit: OOF loop (Challenge task maadhiri) → clone(meta).fit(M, y) → [clone(b).fit(X, y) for b in bases]. stack_predict: meta.predict(np.column_stack([m.predict_proba(X)[:, 1] for m in finals]))' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\.fit\(\s*X(_tr)?\s*,\s*y(_tr)?\s*\)\s*\.predict_proba\(\s*X(_tr)?\s*\)/, en: '<b>Leakage!</b> You fit a base model on the training rows and then predict <b>the same rows</b>. These in-sample predictions are far too good (a deep tree gets 100%), and a meta-learner trained on them trusts the wrong model. Use out-of-fold predictions: <code>cross_val_predict(model, X, y, cv=..., method="predict_proba")</code>.', tg: '<b>Leakage!</b> Base model-a training rows-la fit panni <b>adhe rows</b>-a predict pannureenga. Indha in-sample predictions romba nalladhaa theriyum (deep tree 100%), adhu mela train aana meta-learner thappaana model-a nambum. Out-of-fold predictions use pannunga: <code>cross_val_predict(model, X, y, cv=..., method="predict_proba")</code>.' },
  { code: /cross_val_predict\(/, no: /method\s*=\s*["']predict_proba/, en: '<code>cross_val_predict</code> without <code>method="predict_proba"</code> returns hard labels (0/1). The meta-learner then cannot tell a confident prediction from a borderline one. Add <code>method="predict_proba"</code> and take <code>[:, 1]</code> (unless you only wanted labels, e.g. for an accuracy).', tg: '<code>method="predict_proba"</code> illaama <code>cross_val_predict</code> hard labels (0/1) kudukkum. Appo confident prediction-um borderline-um meta-learner-ku pirichu theriyaadhu. <code>method="predict_proba"</code> serthu <code>[:, 1]</code> edunga (accuracy-ku labels mattum venumna paravaa illa).' },
  { err: /could not broadcast|shape mismatch|setting an array element with a sequence/, en: '<code>predict_proba</code> returns <b>two</b> columns for two classes (P(0), P(1)). To put it into one column of the meta table take <code>[:, 1]</code>: <code>M[va, j] = m.predict_proba(X[va])[:, 1]</code>.', tg: 'Rendu classes-ku <code>predict_proba</code> <b>rendu</b> columns (P(0), P(1)) kudukkum. Meta table-oda oru column-la vekka <code>[:, 1]</code> edunga: <code>M[va, j] = m.predict_proba(X[va])[:, 1]</code>.' },
  { err: /NotFittedError/, en: '<b>NotFittedError</b>: a base model or the meta-learner was used before <code>.fit</code>. Fold models are fitted on copies (<code>clone</code>), so the originals stay unfitted: refit every base model on all training rows (<code>finals = [clone(b).fit(X, y) for b in bases]</code>) and predict with <code>finals</code>.', tg: '<b>NotFittedError</b>: <code>.fit</code>-ku munnaadi base model illa meta-learner use aagudhu. Fold models copies-la (<code>clone</code>) fit aagum, originals fit aagaama irukkum: ovvoru base model-ayum ella training rows-la refit pannunga (<code>finals = [clone(b).fit(X, y) for b in bases]</code>), <code>finals</code> vechu predict pannunga.' },
  { code: /math\.exp\(\s*z\s*\)\s*\)/, no: /math\.exp\(\s*-\s*z\s*\)/, en: 'The sigmoid is <code>1 / (1 + math.exp(-z))</code>, with a <b>minus</b> sign. With <code>exp(z)</code> you get 1 − σ(z): a big z then gives a probability near 0 instead of near 1.', tg: 'Sigmoid <code>1 / (1 + math.exp(-z))</code>, <b>minus</b> sign-oda. <code>exp(z)</code> potta 1 − σ(z) varum: periya z-ku 1 pakkathula illa, 0 pakkathula probability varum.' },
  { code: /if\s+i\s+in\s+(test_idx|f|fold)\s*\]/, en: 'Your training list keeps the rows <b>in</b> the fold. It must keep the rows <b>not</b> in the fold: <code>train = [r for i, r in enumerate(rows) if i not in f]</code>.', tg: 'Unga training list fold-<b>kulla</b> irukura rows-a vechukkudhu. Fold-la <b>illaadha</b> rows-a vechukkanum: <code>train = [r for i, r in enumerate(rows) if i not in f]</code>.' },
  { code: /StackingClassifier\([^)]*voting\s*=/, en: '<code>voting=</code> belongs to <code>VotingClassifier</code>. A <code>StackingClassifier</code> takes <code>estimators</code>, <code>final_estimator</code> (the meta-learner), <code>cv</code>, <code>stack_method</code> and <code>passthrough</code>.', tg: '<code>voting=</code> <code>VotingClassifier</code>-oda parameter. <code>StackingClassifier</code> <code>estimators</code>, <code>final_estimator</code> (meta-learner), <code>cv</code>, <code>stack_method</code>, <code>passthrough</code> edukkum.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define stacking (stacked generalisation).', co: 'CO3', k: 'K1',
      a: '<b>Stacking</b> is an ensemble method in which several (usually different) <b>base learners</b> (level 0) are trained on the data, and a <b>meta-learner</b> (level 1) is trained on their predictions to learn how to combine them: ŷ(x) = g(h<sub>1</sub>(x), …, h<sub>M</sub>(x)). It was introduced by Wolpert (1992).',
      tg: { q: 'Stacking define pannunga.', a: 'Level 0 base learners predict pannum; level 1 meta-learner avanga predictions mela train aagi combine pannum. ŷ = g(h₁, …, h_M), Wolpert 1992 nu ezhudhunga.' } },
    { q: 'What is a meta-learner? Give one common choice.', co: 'CO3', k: 'K1',
      a: 'The <b>meta-learner</b> (level-1 model) takes the base models\' predictions as its input features and produces the final prediction. A common choice for classification is <b>logistic regression</b> (few parameters, hard to overfit, readable weights); ridge regression for regression.',
      tg: { q: 'Meta-learner na enna? Oru common choice sollunga.', a: 'Base predictions-a input-aa eduthu final prediction kudukkura level-1 model. Classification-ku logistic regression (kammi parameters, overfit kashtam).' } },
    { q: 'What are meta-features in stacking?', co: 'CO3', k: 'K1',
      a: 'Meta-features are the predictions of the base models for each training row, used as the input columns of the meta-learner. With M base models on a binary problem the meta table is n × M; e.g. (p<sub>A</sub>, p<sub>B</sub>) = (1, 0.667) for student S1.',
      tg: { q: 'Stacking-la meta-features enna?', a: 'Ovvoru row-kkum base models predictions = meta-learner input columns. Binary-la n × M table; S1 = (1, 0.667) example.' } },
    { q: 'Distinguish between level-0 and level-1 models.', co: 'CO3', k: 'K2',
      a: '<b>Level 0</b>: the base learners (e.g. decision tree, k-NN, naive Bayes) trained on the original features X. <b>Level 1</b>: the meta-learner trained on the level-0 predictions (meta-features) and the true labels y. Level 0 is usually diverse and flexible; level 1 is usually simple.',
      tg: { q: 'Level-0, level-1 models vithyaasam.', a: 'Level 0 = X mela base learners (diverse); level 1 = avanga predictions mela meta-learner (simple).' } },
    { q: 'Why should the base learners in stacking be of different kinds?', co: 'CO3', k: 'K2',
      a: 'A combination helps only if the models make <b>different errors</b> (low error correlation). Different families (tree, k-NN, naive Bayes, linear) see the data differently, so the meta-learner can choose whom to trust. If ρ = 1 the second model adds nothing: Var of the average = σ²(1 + ρ)/2 = σ².',
      tg: { q: 'Base learners yen vera vera vagai-aa irukkanum?', a: 'Vera vera errors (kammi ρ) irundhaa mattum combination help pannum. ρ = 1-na σ²(1+ρ)/2 = σ², onnum kidaikkaadhu.' } },
    { q: 'What is leakage in stacking?', co: 'CO3', k: 'K1',
      a: 'Leakage is training the meta-learner on predictions made by base models that <b>were trained on those same rows</b> (in-sample predictions). These predictions contain the answer y and are over-optimistic, so the meta-learner over-trusts models that memorise (e.g. 1-NN in-sample accuracy is always 100%).',
      tg: { q: 'Stacking-la leakage na enna?', a: 'Adhe rows-la train aana base models-oda predictions mela meta-learner-a train panradhu. Over-optimistic; 1-NN in-sample 100% example.' } },
    { q: 'What are out-of-fold predictions?', co: 'CO3', k: 'K1',
      a: 'With k-fold splitting, each row i is predicted by a copy of the base model trained on the other k − 1 folds: z<sub>ij</sub> = h<sub>j</sub><sup>(−f(i))</sup>(x<sub>i</sub>). Every training row gets exactly one prediction from a model that never saw it. In scikit-learn: <code>cross_val_predict</code>.',
      tg: { q: 'Out-of-fold predictions na enna?', a: 'k-fold-la row i-a matha k − 1 folds-la train aana copy predict pannum; ovvoru row-kkum oru honest prediction. cross_val_predict.' } },
    { q: 'With 1000 training rows and 5-fold stacking, how many rows does each fold model see, and on how many rows is the meta-learner trained?', co: 'CO3', k: 'K3',
      a: 'Each fold holds 1000/5 = 200 rows; each fold model trains on 1000 − 200 = <b>800</b> rows <span class="mk">1 mark</span>. The out-of-fold table has a prediction for every row, so the meta-learner trains on all <b>1000</b> rows <span class="mk">1 mark</span>.',
      tg: { q: '1000 rows, 5-fold: fold model evlo rows paakkum, meta evlo rows-la train?', a: '1000 − 200 = 800; meta 1000 (ovvoru row-kkum OOF prediction).' } },
    { q: 'Differentiate blending and stacking.', co: 'CO3', k: 'K2',
      a: '<b>Blending</b>: the training data is split once; base models train on one part and predict a <b>hold-out</b> part, on which the meta-learner is trained (fewer rows, M fits, simple). <b>Stacking</b>: k-fold out-of-fold predictions for <b>every</b> row, so the meta-learner uses all rows (k·M + M fits).',
      tg: { q: 'Blending, stacking vithyaasam.', a: 'Blending = oru hold-out set (meta kammi rows-la); stacking = k-fold OOF, ella rows-um, adhiga fits.' } },
    { q: 'Why are predicted probabilities preferred to class labels as meta-features?', co: 'CO3', k: 'K2',
      a: 'Probabilities keep the base model\'s <b>confidence</b>: 0.51 and 0.99 are both label 1, but the meta-learner should treat them differently. Labels throw this information away. Hence StackingClassifier uses predict_proba when available (stack_method="auto").',
      tg: { q: 'Labels-a vida probabilities yen nalladhu?', a: 'Confidence irukkum: 0.51-um 0.99-um label 1, aana meta vera maadhiri paakkanum. predict_proba default.' } },
    { q: 'A logistic meta-learner has z = −2 + p₁ + 3p₂. Find the stacked probability for p₁ = 0, p₂ = 0.75.', co: 'CO3', k: 'K3',
      a: 'z = −2 + 0 + 3(0.75) = 0.25 <span class="mk">1 mark</span>; σ(0.25) = 1/(1 + e<sup>−0.25</sup>) = 1/(1 + 0.7788) = <b>0.562</b> → class 1 <span class="mk">1 mark</span>.',
      tg: { q: 'z = −2 + p₁ + 3p₂, p₁ = 0, p₂ = 0.75-ku stacked probability.', a: 'z = 0.25; σ = 1/1.7788 = 0.562 → class 1.' } },
    { q: 'How many model fits does stacking with M base models and k folds need?', co: 'CO3', k: 'K2',
      a: 'k·M fits for the out-of-fold table + 1 fit of the meta-learner + M refits of the base models on all rows = <b>kM + 1 + M</b>. Example: M = 3, k = 5 → 15 + 1 + 3 = 19.',
      tg: { q: 'M base models, k folds-ku evlo fits?', a: 'kM + 1 + M; M = 3, k = 5 → 19.' } },
    { q: 'What does passthrough=True do in scikit-learn\'s StackingClassifier?', co: 'CO3', k: 'K1',
      a: 'It passes the <b>original features</b> to the meta-learner together with the base predictions, so the meta-learner can learn that the best model depends on the input (e.g. trust k-NN in one region, the tree in another). Meta-features become M (or M·C) + d columns.',
      tg: { q: 'passthrough=True enna pannum?', a: 'Original features-um meta-learner-ku pogum; best model input-a poruthu maarina kathukkalaam. Columns M·C + d.' } },
    { q: 'How many meta-features are produced by 4 base models on a 3-class problem using predict_proba?', co: 'CO3', k: 'K3',
      a: 'For C &gt; 2 classes each model gives C probabilities: 4 × 3 = <b>12</b> meta-features (for a binary problem only one probability per model is kept: 4).',
      tg: { q: '4 base models, 3 classes, predict_proba: evlo meta-features?', a: '4 × 3 = 12 (binary-na 4).' } },
    { q: 'Why is a simple model preferred as the meta-learner?', co: 'CO3', k: 'K2',
      a: 'The meta table has few columns (M) and its inputs are already strong predictions that are highly correlated. A flexible meta-learner would overfit the base models\' particular mistakes; a regularised linear/logistic model with M + 1 weights generalises better and its weights are interpretable.',
      tg: { q: 'Meta-learner yen simple-aa irukkanum?', a: 'Chinna, correlated table; flexible model base thappugalai overfit pannum. Logistic M + 1 weights, interpretable.' } },
    { q: 'What is multi-level stacking? Why is it rarely used beyond two levels?', co: 'CO3', k: 'K2',
      a: 'The outputs of several level-1 meta-learners are combined by a level-2 model (and so on). Each level needs its own out-of-fold predictions, so the cost multiplies and the risk of leakage grows, while the extra accuracy after level 2 is usually tiny.',
      tg: { q: 'Multi-level stacking na enna? Yen rare?', a: 'Level-1 outputs mela level-2 model. Ovvoru level-kkum thani OOF, cost perugum, gain chinnadhu.' } },
    { q: 'Compare bagging and stacking.', co: 'CO3', k: 'K2',
      a: '<b>Bagging</b>: the same model trained on bootstrap samples, combined by a fixed vote/average; mainly reduces variance. <b>Stacking</b>: different models trained on the same data, combined by a <b>learnt</b> meta-learner on out-of-fold predictions; can reduce both bias and variance.',
      tg: { q: 'Bagging vs stacking.', a: 'Bagging: same model, bootstrap, fixed vote, variance. Stacking: vera models, kathukitta meta-learner, bias + variance.' } },
    { q: 'Compare boosting and stacking.', co: 'CO3', k: 'K2',
      a: '<b>Boosting</b> trains weak learners <b>sequentially</b>, each focusing on the errors of the previous ones, and adds them with fixed rules (α<sub>t</sub> or learning rate); it reduces bias. <b>Stacking</b> trains different strong learners <b>in parallel</b> and learns how to combine them with a meta-learner.',
      tg: { q: 'Boosting vs stacking.', a: 'Boosting sequential weak learners, fixed weights, bias kora-kkum; stacking parallel strong learners, kathukitta combination.' } },
    { q: 'Two equally good models have error variance 0.04 and correlation 0.6. Find the variance of their average.', co: 'CO3', k: 'K3',
      a: 'V = σ²(1 + ρ)/2 = 0.04 × 1.6 / 2 = <b>0.032</b> <span class="mk">2 marks</span> (20% below a single model; with ρ = 0 it would be 0.02).',
      tg: { q: 'σ² = 0.04, ρ = 0.6: average variance.', a: '0.04 × 1.6 / 2 = 0.032.' } },
    { q: 'Which scikit-learn class implements stacking for classification? Name its main parameters.', co: 'CO3', k: 'K1',
      a: '<code>sklearn.ensemble.StackingClassifier</code>. Main parameters: <code>estimators</code> (list of (name, base model)), <code>final_estimator</code> (meta-learner, default LogisticRegression), <code>cv</code> (folds for out-of-fold predictions, default 5), <code>stack_method</code> (auto / predict_proba / decision_function / predict), <code>passthrough</code>.',
      tg: { q: 'Stacking-ku scikit-learn class, main parameters?', a: 'StackingClassifier: estimators, final_estimator, cv, stack_method, passthrough.' } },
  ],
  partB: [
    { q: 'Explain stacked generalisation with a neat diagram. Describe the roles of base learners and the meta-learner and explain why stacking can outperform simple voting.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> Ensemble of different level-0 models whose predictions are combined by a level-1 meta-learner trained on out-of-fold predictions (Wolpert 1992): ŷ = g(h<sub>1</sub>(x), …, h<sub>M</sub>(x)).</li>
        <li><b>Diagram</b> <span class="mk">3 marks</span> Input x → (tree, k-NN, NB) in parallel → p<sub>1</sub>, p<sub>2</sub>, p<sub>3</sub> → meta-learner → p̂. Show training (OOF table) and prediction (refitted bases) paths.</li>
        <li><b>Base learners</b> <span class="mk">2 marks</span> Diverse families, trained on X; their outputs become meta-features.</li>
        <li><b>Meta-learner</b> <span class="mk">2 marks</span> Simple model (logistic regression) trained on (Z, y); learns weights and bias.</li>
        <li><b>Why better than voting</b> <span class="mk">4 marks</span> Voting fixes equal weights. The meta-learner (i) gives reliable models more weight, (ii) corrects mis-calibrated/shy models through the bias, (iii) avoids double-counting correlated models, (iv) with passthrough, trusts different models in different regions. Example: A 8/12, B 10/12, average 9/12, z = −4 + 2p<sub>1</sub> + 6p<sub>2</sub> 12/12; sklearn: vote 0.756, stack 0.806.</li></ol>`,
      tg: { q: 'Stacked generalisation diagram-oda explain; base, meta roles; voting-a vida yen nalladhu.', a: 'Plan: definition → diagram (level 0 → level 1) → base roles → meta roles → voting fixed weights vs kathukitta weights (12-row example, 0.756 vs 0.806).' } },
    { q: 'What is leakage in stacking? Explain with an example how k-fold out-of-fold predictions prevent it. Illustrate with a diagram of the folds.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Leakage</b> <span class="mk">3 marks</span> Meta-learner trained on in-sample predictions h<sub>j</sub>(x<sub>i</sub>) where x<sub>i</sub> was in h<sub>j</sub>'s training data; such predictions contain y<sub>i</sub>.</li>
        <li><b>Example</b> <span class="mk">3 marks</span> 1-NN in-sample: d(x<sub>i</sub>, x<sub>i</sub>) = 0 so h(x<sub>i</sub>) = y<sub>i</sub> (6/6), but out-of-fold 4/6. sklearn: deep tree 100% in-sample vs 71.4% OOF; leaky stack 68.9% on test vs 78.9% honest; leaky tree weight 5.89 vs 0.40.</li>
        <li><b>k-fold OOF procedure</b> <span class="mk">4 marks</span> Split into k folds; for each fold f train a clone on D \\ D<sub>f</sub>, predict D<sub>f</sub>; z<sub>ij</sub> = h<sub>j</sub><sup>(−f(i))</sup>(x<sub>i</sub>); fit meta on Z; refit bases on all rows.</li>
        <li><b>Diagram</b> <span class="mk">3 marks</span> Grid of fold models × rows, train (T) vs predict (P) cells; each row predicted exactly once.</li></ol>`,
      tg: { q: 'Stacking leakage; k-fold OOF epdi thadukkum; folds diagram.', a: 'Plan: definition → 1-NN 6/6 vs 4/6, sklearn 0.689 vs 0.789 → OOF steps (formula) → T/P grid diagram.' } },
    { q: 'Six students (hours, attendance %, passed): S1 (5, 85, 1), S2 (9, 65, 0), S3 (2, 80, 0), S4 (10, 95, 1), S5 (4, 90, 1), S6 (3, 50, 0). Folds {S1,S2}, {S3,S4}, {S5,S6}. Model A = 1-NN on hours, model B = stump "attendance ≥ 75" giving the share of passes on that side. Build the out-of-fold meta-feature table and compare it with the in-sample table.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Fold 1</b> (train S3–S6) <span class="mk">3 marks</span> S1: nearest S5 → p<sub>A</sub> = 1; ≥ 75 side {S3, S4, S5} → p<sub>B</sub> = 2/3. S2: nearest S4 → 1; &lt; 75 side {S6} → 0.</li>
        <li><b>Fold 2</b> (train S1, S2, S5, S6) <span class="mk">3 marks</span> S3: nearest S6 → 0; S4: nearest S2 → 0; ≥ 75 side {S1, S5} → p<sub>B</sub> = 1 for both.</li>
        <li><b>Fold 3</b> (train S1–S4) <span class="mk">3 marks</span> S5: nearest S1 → 1; ≥ 75 side {S1, S3, S4} → 2/3. S6: nearest S3 → 0; &lt; 75 side {S2} → 0.</li>
        <li><b>Table</b> <span class="mk">2 marks</span> (1, 0.667), (1, 0), (0, 1), (0, 1), (1, 0.667), (0, 0); A right 4/6, B 5/6.</li>
        <li><b>In-sample</b> <span class="mk">2 marks</span> 1-NN column = y = (1, 0, 0, 1, 1, 0), 6/6; stump (0.75, 0, 0.75, 0.75, 0.75, 0), 5/6. The leaky table would make the meta-learner trust A; the honest one shows B is better.</li></ol>`,
      tg: { q: '6 students, 3 folds, 2 models: OOF meta table kattunga, in-sample table-oda compare pannunga.', a: 'Plan: fold by fold (nearest neighbour, ≥ 75 side share) → table (1, .667) (1, 0) (0, 1) (0, 1) (1, .667) (0, 0) → A 4/6, B 5/6 → in-sample A 6/6 = leak.' } },
    { q: 'A stacked model uses a logistic regression meta-learner z = −2 + 1·p<sub>A</sub> + 3·p<sub>B</sub>. (a) Compute the stacked probability and class for the six out-of-fold rows (1, 2/3), (1, 0), (0, 1), (0, 1), (1, 2/3), (0, 0) with true labels 1, 0, 0, 1, 1, 0. (b) For a new row with p<sub>A</sub> = 0, p<sub>B</sub> = 0.75 compare the stacked prediction with the plain average. (c) Interpret the weights.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>(a) z values</b> <span class="mk">3 marks</span> 1, −1, 1, 1, 1, −2.</li>
        <li><b>(a) probabilities</b> <span class="mk">3 marks</span> σ = 0.731, 0.269, 0.731, 0.731, 0.731, 0.119 → classes 1, 0, 1, 1, 1, 0: 5 of 6 correct (only S3 wrong; S3 and S4 have identical meta-features).</li>
        <li><b>(b) new row</b> <span class="mk">4 marks</span> z = −2 + 0 + 2.25 = 0.25; e<sup>−0.25</sup> = 0.7788; σ = 1/1.7788 = 0.562 → pass. Plain average = (0 + 0.75)/2 = 0.375 → fail. The decisions differ.</li>
        <li><b>(c) interpretation</b> <span class="mk">3 marks</span> w<sub>B</sub> = 3 &gt; w<sub>A</sub> = 1: model B is trusted three times more (it was right 5/6 OOF vs 4/6). w<sub>0</sub> = −2 sets the bar: both models must lean towards pass before the stack says pass.</li></ol>`,
      tg: { q: 'z = −2 + p_A + 3p_B: 6 rows-ku σ, class; pudhu row-ku average-oda compare; weights interpret.', a: 'Plan: z list → σ list (0.731, 0.269, …) → 5/6 → pudhu row 0.562 vs 0.375 → B 3× trust, w₀ bar.' } },
    { q: 'Compare blending and stacking in detail. For 1000 training rows, 3 base models, a 20% hold-out (blending) and 5 folds (stacking), compute the rows used by the base models and the meta-learner and the number of fits. When would you prefer each?', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Blending procedure</b> <span class="mk">3 marks</span> Split once: base models train on part 1, predict hold-out part 2; meta-learner trains on hold-out predictions; optionally refit bases on all data.</li>
        <li><b>Stacking procedure</b> <span class="mk">3 marks</span> k-fold OOF predictions for every row; meta-learner on all rows; refit bases on all rows.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> Blending: bases 800 rows, meta 200 rows, fits 3 (+3 refits) + 1. Stacking: each fold model 800 rows, meta 1000 rows, fits 5 × 3 + 1 + 3 = 19.</li>
        <li><b>When</b> <span class="mk">3 marks</span> Blending: very large data, expensive models, fixed hold-out (competitions), simplicity and minimal leak risk. Stacking: small/medium data where every row matters; more stable meta weights.</li></ol>`,
      tg: { q: 'Blending vs stacking detail-aa; 1000 rows numbers; eppo edhu.', a: 'Plan: rendu procedures → blending 800/200, stacking 800/1000, fits 19 → periya data = blending, chinna data = stacking.' } },
    { q: 'Derive the optimal weight for combining two models with error variances σ<sub>1</sub>², σ<sub>2</sub>² and error correlation ρ. Evaluate it for σ<sub>1</sub> = 0.2, σ<sub>2</sub> = 0.3, ρ = 0.5 and compare the resulting variance with the plain average and the best single model. What does this say about diversity?', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Variance</b> <span class="mk">3 marks</span> V(w) = w²σ<sub>1</sub>² + (1 − w)²σ<sub>2</sub>² + 2w(1 − w)ρσ<sub>1</sub>σ<sub>2</sub>.</li>
        <li><b>Derivative</b> <span class="mk">3 marks</span> V′(w) = 2wσ<sub>1</sub>² − 2(1 − w)σ<sub>2</sub>² + 2(1 − 2w)ρσ<sub>1</sub>σ<sub>2</sub> = 0 ⇒ w* = (σ<sub>2</sub>² − ρσ<sub>1</sub>σ<sub>2</sub>)/(σ<sub>1</sub>² + σ<sub>2</sub>² − 2ρσ<sub>1</sub>σ<sub>2</sub>).</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> w* = (0.09 − 0.03)/(0.04 + 0.09 − 0.06) = 0.06/0.07 = 0.857; V* = σ<sub>1</sub>²σ<sub>2</sub>²(1 − ρ²)/D = 0.0027/0.07 = 0.0386; average V(½) = (0.04 + 0.09 + 0.06)/4 = 0.0475; best single 0.04.</li>
        <li><b>Diversity</b> <span class="mk">3 marks</span> The plain average is worse than model 1 alone, the learnt weight beats both. With ρ = 1 (and σ<sub>1</sub> = σ<sub>2</sub>) nothing is gained; smaller ρ gives a larger gain (ρ = 0, equal σ: variance halves). A linear meta-learner is effectively searching for w*.</li></ol>`,
      tg: { q: 'Rendu models optimal weight derive; σ₁ = 0.2, σ₂ = 0.3, ρ = 0.5 numbers; diversity pathi.', a: 'Plan: V(w) → V′ = 0 → w* formula → 0.857, 0.0386 vs 0.0475 vs 0.04 → ρ chinnadhu = gain adhigam.' } },
    { q: 'Write a Python program (scikit-learn) that builds out-of-fold meta-features for a decision tree, k-NN and Gaussian naive Bayes with cross_val_predict, trains a logistic regression meta-learner and evaluates the stack on a test set. Explain each step and the role of refitting.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Data and split</b> <span class="mk">2 marks</span> <code>make_classification(...)</code>; <code>train_test_split(test_size=0.3, stratify=y)</code>.</li>
        <li><b>OOF meta-features</b> <span class="mk">4 marks</span> <code>cv = KFold(5, shuffle=True, random_state=0)</code>; for each base: <code>p = cross_val_predict(model, X_tr, y_tr, cv=cv, method="predict_proba")[:, 1]</code>; <code>M_tr = np.column_stack(cols)</code> (420 × 3).</li>
        <li><b>Meta-learner</b> <span class="mk">2 marks</span> <code>meta = LogisticRegression().fit(M_tr, y_tr)</code>; weights (0.40, 4.18, 0.39): trusts k-NN.</li>
        <li><b>Refit and test</b> <span class="mk">3 marks</span> <code>M_te = np.column_stack([m.fit(X_tr, y_tr).predict_proba(X_te)[:, 1] for m in bases])</code>; <code>meta.score(M_te, y_te)</code> = 0.789. Refitting uses all training rows for the final base models; fold models are discarded.</li>
        <li><b>Shortcut</b> <span class="mk">2 marks</span> <code>StackingClassifier(estimators, final_estimator=LogisticRegression(), cv=5)</code> does the same.</li></ol>`,
      tg: { q: 'cross_val_predict-oda stacking Python program; ovvoru step, refit role.', a: 'Plan: data/split → cross_val_predict(method="predict_proba")[:, 1] columns → LogisticRegression meta → bases refit, M_te, score → StackingClassifier shortcut.' } },
    { q: 'Tabulate and compare all the ensemble methods of Unit III (voting, bagging, random forest, AdaBoost, gradient boosting/XGBoost, LightGBM, stacking) on: how members are trained, combination rule, what they mainly reduce, parallel or sequential, and a typical use.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Table</b> <span class="mk">7 marks</span> Voting: different models, same data, majority/average, variance, parallel. Bagging: same model, bootstrap samples, vote/average, variance, parallel. RF: bagged trees + random feature subsets (m ≈ √d), vote, variance (de-correlated), parallel. AdaBoost: weak learners, re-weighted rows, weighted vote α = ½ ln((1 − ε)/ε), bias, sequential. GB/XGBoost: trees fit residuals/gradients, regularised gain, sum × learning rate, bias, sequential. LightGBM: histogram, leaf-wise, GOSS, EFB, bias, sequential (fast). Stacking: different models + meta-learner on OOF predictions, learnt rule, bias and variance, level 0 parallel then level 1.</li>
        <li><b>Families</b> <span class="mk">3 marks</span> Bagging-type (variance), boosting (bias), stacking/voting (heterogeneous combination).</li>
        <li><b>Uses</b> <span class="mk">3 marks</span> RF: robust default for tabular data; XGBoost/LightGBM: competitions and large tabular data; stacking: squeezing the last points by combining strong diverse models (Kaggle, credit scoring).</li></ol>`,
      tg: { q: 'Unit III ensemble methods ellam table-aa compare pannunga.', a: 'Plan: 7 rows × (training, combine rule, reduces, parallel/sequential, use) table → moonu families → uses.' } },
    { q: 'Explain how StackingClassifier in scikit-learn works internally. Discuss the parameters estimators, final_estimator, cv, stack_method and passthrough, and how the number of meta-features is decided.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>fit()</b> <span class="mk">4 marks</span> (1) for each estimator, <code>cross_val_predict</code> with <code>cv</code> gives out-of-fold outputs; (2) these form the meta table; (3) <code>final_estimator</code> is fitted on it; (4) every estimator is refitted on the whole training set.</li>
        <li><b>predict()</b> <span class="mk">2 marks</span> Refitted estimators predict, outputs are stacked (plus X if passthrough), final estimator predicts.</li>
        <li><b>Parameters</b> <span class="mk">4 marks</span> estimators: list of (name, model); final_estimator: meta-learner (default LogisticRegression); cv: int/splitter (default 5-fold stratified); stack_method: auto → predict_proba, decision_function, predict; passthrough: also feed original features.</li>
        <li><b>Meta-feature count</b> <span class="mk">3 marks</span> Binary with probabilities: one column per estimator (M). C &gt; 2: M·C. Plus d if passthrough. Example: 4 models, 3 classes, 10 features, passthrough → 12 + 10 = 22.</li></ol>`,
      tg: { q: 'StackingClassifier ulla epdi work aagudhu; parameters; meta-features count.', a: 'Plan: fit 4 steps → predict → 5 parameters → M, M·C, +d; 22 example.' } },
    { q: 'Summarise Unit III (Topics 26 to 34): give the key idea and one key formula of each topic and explain how stacking builds on the earlier ensemble methods.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Bayes and naive Bayes</b> <span class="mk">2 marks</span> P(c | x) = P(x | c)P(c)/P(x); naive Bayes ĉ = argmax P(c)ΠP(x<sub>i</sub> | c).</li>
        <li><b>Why ensembles work</b> <span class="mk">2 marks</span> Var(h̄) = ρσ² + (1 − ρ)σ²/M: diversity lowers error.</li>
        <li><b>Bagging and RF</b> <span class="mk">2 marks</span> Bootstrap (≈ 63.2% unique rows), average; RF adds random feature subsets (m ≈ √d).</li>
        <li><b>Boosting</b> <span class="mk">3 marks</span> AdaBoost α<sub>t</sub> = ½ ln((1 − ε<sub>t</sub>)/ε<sub>t</sub>); XGBoost leaf weight w* = −G/(H + λ); LightGBM histograms, leaf-wise, GOSS, EFB.</li>
        <li><b>Stacking</b> <span class="mk">4 marks</span> Uses any of the above as level-0 models (e.g. RF + XGBoost + k-NN + NB) and learns the combination from out-of-fold predictions: p̂ = σ(w<sub>0</sub> + Σw<sub>j</sub>p<sub>j</sub>). It generalises voting (fixed equal weights) to learnt weights, and benefits from the diversity explained in Topic 28.</li></ol>`,
      tg: { q: 'Unit III summary: ovvoru topic-um idea + formula; stacking epdi build aagudhu.', a: 'Plan: Bayes → NB → ensembles variance formula → bagging/RF → AdaBoost α, XGBoost w*, LightGBM → stacking = voting + kathukitta weights.' } },
  ],
};

/* ---------- Animations ---------- */
const COL = { t: ['#0f766e', '#e6f4f1'], p: ['#d97706', '#fff7e6'], x: ['#98a2b3', '#f2f4f7'], r: ['#c9403a', '#fdecea'], m: ['#6d4bc2', '#f3f0ff'], '': ['#98a2b3', '#ffffff'] };
const chip = (txt, st, sub) => { const [b, bg] = COL[st] || COL['']; return `<span style="display:inline-block;margin:2px;padding:3px 7px;border:2px solid ${b};background:${bg};border-radius:7px;font-family:var(--mono);font-size:.78em;${st === 'x' ? 'color:#98a2b3;' : ''}">${txt}${sub !== undefined ? `<br><b>${sub}</b>` : ''}</span>`; };
const box = (title, val, st, w) => { const [b, bg] = COL[st] || COL['']; return `<div style="display:inline-block;vertical-align:top;min-width:${w || 110}px;margin:4px;padding:6px 8px;border:2px solid ${b};background:${bg};border-radius:9px;text-align:center"><div style="font-size:.8em">${title}</div><div style="font-weight:700;font-size:1.05em">${val}</div></div>`; };
/* hours number line: who is where; st = { index: state } */
const hoursLine = (st, note) => `<div style="position:relative;height:74px;margin:6px 10px;border-bottom:2px solid #98a2b3">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(h => `<span style="position:absolute;left:${(h - 1) / 9 * 92 + 2}%;bottom:-20px;font-size:.72em;color:#667085">${h}</span>`).join('')}${ROWS.map((r, i) => `<span style="position:absolute;left:calc(${(r[0] - 1) / 9 * 92 + 2}% - 18px);bottom:4px">${chip(SN(i) + (r[2] ? ' ✓' : ' ✗'), st[i] || '')}</span>`).join('')}</div><p class="stepinfo" style="margin-top:22px">${note || L2s('Hours per week on the line. ✓ = passed, ✗ = failed. Amber = the student being predicted, green = training students, grey = left out (same fold), purple = the nearest neighbour.', 'Line-la vaaram hours. ✓ = pass, ✗ = fail. Amber = predict aagura student, green = training students, grey = vittudappattavanga (same fold), purple = nearest neighbour.')}</p>`;
const miniMeta = (vals, cols) => `<table class="t mini"><tr><th>Student</th>${cols.map(c => `<th>${c}</th>`).join('')}<th>y</th></tr>${ROWS.map((r, i) => `<tr><td>${SN(i)}</td>${cols.map((_, j) => `<td>${vals[i] && vals[i][j] !== undefined && vals[i][j] !== null ? pcol(vals[i][j], r[2]) : '·'}</td>`).join('')}<td>${r[2]}</td></tr>`).join('')}</table>`;

const ANIMS = {
  /* NEW WORD: stacking as a doctors' panel */
  stackflow(el){
    const [w0, w1, w2, w3] = DOC_W, z1 = zOf(DOC_W, PAT1), z2 = zOf(DOC_W, PAT2);
    const lines = [
      L2s('A patient arrives: features x (age, ECG, scan, history)', 'Oru patient varaaru: features x (vayasu, ECG, scan, history)'),
      L2s('Level 0: cardiologist p₁ = 0.80, radiologist p₂ = 0.30, GP p₃ = 0.60', 'Level 0: cardiologist p₁ = 0.80, radiologist p₂ = 0.30, GP p₃ = 0.60'),
      L2s('Meta-features of this patient: (0.80, 0.30, 0.60)', 'Indha patient-oda meta-features: (0.80, 0.30, 0.60)'),
      'z = −1.5 + 2.0(0.80) + 0.5(0.30) + 1.0(0.60) = 0.85',
      L2s('p̂ = σ(0.85) = 1 / (1 + 0.4274) = 0.701 → admit', 'p̂ = σ(0.85) = 1 / (1 + 0.4274) = 0.701 → admit'),
      L2s('Voting instead: average 0.567, majority yes (2 of 3)', 'Voting-na: average 0.567, majority yes (3-la 2)'),
      L2s('Patient 2 (0.15, 0.90, 0.55): vote yes, average 0.533; chief z = −0.20 → 0.450 → no', 'Patient 2 (0.15, 0.90, 0.55): vote yes, average 0.533; chief z = −0.20 → 0.450 → no')];
    const pic = (p, step, out) => `<div style="text-align:center"><div>${box(L2s('Patient', 'Patient'), 'x', step === 0 ? 'p' : '')}</div><div>⬇ ⬇ ⬇</div><div>${[[L2s('Cardiologist', 'Cardiologist'), p[0]], [L2s('Radiologist', 'Radiologist'), p[1]], ['GP', p[2]]].map(([n, v]) => box(n, step >= 1 ? f2(v) : '?', step >= 1 ? 't' : '')).join('')}</div><div class="stepinfo">${L2s('Level 0: base learners', 'Level 0: base learners')}</div><div>⬇ p₁ ⬇ p₂ ⬇ p₃</div><div>${box(L2s('Chief doctor (meta-learner)', 'Chief doctor (meta-learner)'), step >= 3 ? `w = (${w0}, ${w1}, ${w2}, ${w3})` : '…', step >= 3 ? 'm' : '', 220)}</div><div>⬇</div><div>${box(L2s('Decision', 'Mudivu'), out || '?', out ? 'p' : '', 180)}</div></div>`;
    const frames = [
      { pic: pic(PAT1, 0), on: 0, upto: 1, vars: [lv('x', L2s('the patient\'s data', 'patient data'), L2s('age, ECG, scan, history', 'vayasu, ECG, scan, history'), L2s('the input row', 'input row'), true)], cap: ['A new patient with chest pain. Every base model (doctor) looks at the same input x.', 'Chest pain-oda pudhu patient. Ovvoru base model-um (doctor) adhe input x-a paakkum.'] },
      { pic: pic(PAT1, 1), on: 1, upto: 2, vars: [lv('p₁', L2s('cardiologist\'s chance', 'cardiologist chance'), '0.80', L2s('level-0 model 1', 'level-0 model 1'), true), lv('p₂', L2s('radiologist\'s chance', 'radiologist chance'), '0.30', L2s('level-0 model 2', 'level-0 model 2'), true), lv('p₃', L2s('GP\'s chance', 'GP chance'), '0.60', L2s('level-0 model 3', 'level-0 model 3'), true)], cap: ['Level 0: each doctor gives his own probability of a heart attack. They disagree.', 'Level 0: ovvoru doctor-um heart attack-ku avanga probability kudukkuraanga. Othukkala.'] },
      { pic: pic(PAT1, 2), on: 2, upto: 3, vars: [lv(L2s('meta-features', 'meta-features'), L2s('the three chances, as one row', 'moonu chances, oru row-aa'), '(0.80, 0.30, 0.60)', L2s('outputs of level 0', 'level 0 outputs'), true)], cap: ['The three numbers become the input row of the meta-learner: the meta-features.', 'Moonu numbers meta-learner-oda input row aagudhu: meta-features.'] },
      { pic: pic(PAT1, 3), on: 3, upto: 4, vars: [lv('w', L2s('weights learnt from 500 past cases', '500 pazhaya cases-la kathukitta weights'), `(${w0}, ${w1}, ${w2}, ${w3})`, L2s('fitted on out-of-fold opinions', 'out-of-fold opinions mela fit')), lv('z', L2s('weighted score', 'weighted score'), f2(z1), '−1.5 + 1.6 + 0.15 + 0.6', true)], cap: ['Level 1: the chief multiplies each opinion by how much she trusts that doctor and adds her bias: z = 0.85.', 'Level 1: chief ovvoru opinion-ayum andha doctor-a evlo nambuvaanga nu multiply panni bias serkkuraanga: z = 0.85.'] },
      { pic: pic(PAT1, 4, `${f3(sig(z1))} → ${L2s('admit', 'admit')}`), on: 4, upto: 5, vars: [lv('e^(−z)', '', f4(Math.exp(-z1)), 'e^(−0.85)'), lv('p̂', L2s('stacked chance', 'stacked chance'), f3(sig(z1)), '1 ÷ 1.4274', true)], cap: ['The sigmoid turns z into a probability: 0.701. Admit the patient.', 'Sigmoid z-a probability-aa maathum: 0.701. Patient-a admit pannunga.'] },
      { pic: pic(PAT1, 4, `${f3(sig(z1))} vs ${f3(sum(PAT1) / 3)}`), on: 5, upto: 6, vars: [lv(L2s('average', 'average'), L2s('soft voting', 'soft voting'), f3(sum(PAT1) / 3), '1.70 ÷ 3'), lv(L2s('majority', 'majority'), L2s('hard voting', 'hard voting'), L2s('yes (2 of 3)', 'yes (3-la 2)'), '0.80 ✓ 0.30 ✗ 0.60 ✓'), lv('p̂', L2s('stacking', 'stacking'), f3(sig(z1)), L2s('more confident: trusts the cardiologist', 'adhiga confidence: cardiologist-a nambudhu'), true)], cap: ['Voting would also admit, but with less confidence (0.567): every doctor counts the same.', 'Voting-um admit pannum, aana kammi confidence (0.567): ella doctor-um same.'] },
      { pic: pic(PAT2, 4, `${f3(sig(z2))} → ${L2s('no', 'no')}`), on: 6, upto: 7, vars: [lv(L2s('opinions', 'opinions'), '', '(0.15, 0.90, 0.55)', L2s('patient 2', 'patient 2')), lv(L2s('vote / average', 'vote / average'), '', `yes / ${f3(sum(PAT2) / 3)}`, L2s('2 of 3 say yes', '3-la 2 yes')), lv('z', '', f2(z2), '−1.5 + 0.30 + 0.45 + 0.55'), lv('p̂', L2s('stacked chance', 'stacked chance'), f3(sig(z2)), L2s('below 0.5 → no', '0.5-ku keezha → no'), true)], cap: ['Patient 2: voting says yes, but the chief says no (0.450) because the one she trusts most, the cardiologist, says only 0.15. This is what a learnt combination can do.', 'Patient 2: voting yes, aana chief no (0.450), yenna avanga romba nambura cardiologist 0.15 dhaan solraaru. Kathukitta combination idha pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* NEW WORD: leakage — 1-NN in-sample vs out-of-fold */
  leak(el){
    const lines = [
      L2s('In-sample: train model A (1-NN on hours) on ALL 6, then predict each of them', 'In-sample: model A (hours mela 1-NN)-a ELLA 6 mela-um train panni, ovvorutharaiyum predict'),
      L2s('Each student\'s nearest neighbour is himself (distance 0) → p_A = his own y', 'Ovvoru student-kkum nearest neighbour avane (distance 0) → p_A = avanoda y'),
      L2s('In-sample column = y = 1, 0, 0, 1, 1, 0 → 6/6 "perfect"', 'In-sample column = y = 1, 0, 0, 1, 1, 0 → 6/6 "perfect"'),
      L2s('Out-of-fold: drop the student\'s fold, look for the nearest of the other 4', 'Out-of-fold: student-oda fold-a thookki, matha 4-la nearest-a thedu'),
      L2s('Fold 1: S1 → S5 (pass) = 1 ✓;  S2 → S4 (pass) = 1 ✗', 'Fold 1: S1 → S5 (pass) = 1 ✓;  S2 → S4 (pass) = 1 ✗'),
      L2s('Fold 2: S3 → S6 (fail) = 0 ✓;  S4 → S2 (fail) = 0 ✗', 'Fold 2: S3 → S6 (fail) = 0 ✓;  S4 → S2 (fail) = 0 ✗'),
      L2s('Fold 3: S5 → S1 (pass) = 1 ✓;  S6 → S3 (fail) = 0 ✓', 'Fold 3: S5 → S1 (pass) = 1 ✓;  S6 → S3 (fail) = 0 ✓'),
      L2s('OOF column 1, 1, 0, 0, 1, 0 → 4/6: the honest picture', 'OOF column 1, 1, 0, 0, 1, 0 → 4/6: honest picture')];
    const ins = {}, oof = {};
    const vals = () => ROWS.map((_, i) => [ins[i], oof[i]]);
    const pic = (st, note) => hoursLine(st, note) + miniMeta(vals(), [L2s('in-sample p_A', 'in-sample p_A'), L2s('OOF p_A', 'OOF p_A')]);
    const frames = [];
    frames.push({ pic: pic(Object.fromEntries(ROWS.map((_, i) => [i, 't']))), on: 0, upto: 1, vars: [lv(L2s('training set', 'training set'), L2s('all 6 students', 'ella 6 students'), 'S1 … S6', L2s('in-sample: nobody left out', 'in-sample: yaarum vittudala'), true)], cap: ['First the wrong way: model A learns from all six students and is then asked about the same six.', 'Modhalla thappaana vazhi: model A ella aaru students-la kathukittu, adhe aaru per pathi kekkapadudhu.'] });
    ins[1] = 0;
    frames.push({ pic: pic({ 0: 't', 1: 'm', 2: 't', 3: 't', 4: 't', 5: 't' }), on: 1, upto: 2, vars: [lv(L2s('query', 'query'), 'S2', '9 h', L2s('failed, y = 0', 'fail, y = 0')), lv(L2s('nearest', 'nearest'), L2s('closest training student', 'closest training student'), 'S2', '|9 − 9| = 0', true), lv('p_A', '', '0', L2s('= his own label', '= avanoda label'), true)], cap: ['S2 (9 h) is in the training data, so his nearest neighbour is S2 himself at distance 0. The model just repeats his label.', 'S2 (9 h) training data-la irukkaan, so avanoda nearest neighbour S2-ve, distance 0. Model avanoda label-a appadiye sollum.'] });
    ROWS.forEach((r, i) => { ins[i] = INS[i][0]; });
    frames.push({ pic: pic(Object.fromEntries(ROWS.map((_, i) => [i, 'm']))), on: 2, upto: 3, vars: [lv(L2s('in-sample column', 'in-sample column'), '', INS.map(m => m[0]).join(', '), L2s('equals y exactly', 'y-ku exact-aa equal'), true), lv(L2s('accuracy', 'accuracy'), '', `${accOf(INS, 0)}/6`, L2s('looks perfect', 'perfect-aa theriyum'), true)], cap: ['Every student finds himself: the in-sample column is a copy of y. A meta-learner seeing this would trust model A completely.', 'Ovvoru student-um avanaiye kandupidippaan: in-sample column y-oda copy. Idha paakkura meta-learner model A-va muzhusaa nambum.'] });
    frames.push({ pic: pic({}), on: 3, upto: 4, vars: [lv(L2s('rule', 'rule'), L2s('out-of-fold', 'out-of-fold'), L2s('leave out the fold', 'fold-a vittudu'), L2s('2 students per fold', 'fold-ku 2 students'), true)], cap: ['Now the right way: for each student, his whole fold is removed before the model looks for a neighbour.', 'Ippo sariyaana vazhi: ovvoru student-kkum, model neighbour thedradhukku munnaadi avanoda fold muzhusaa remove aagum.'] });
    ROWS.forEach((r, i) => {
      const f = foldOf(i), tr = trainOf(f), wbest = nnWho(tr, r), wi = ROWS.indexOf(wbest);
      oof[i] = OOF[i][0];
      const st = {}; ROWS.forEach((_, j) => { st[j] = FOLDS[f].includes(j) ? 'x' : 't'; }); st[i] = 'p'; st[wi] = 'm';
      const ok = OOF[i][0] === r[2];
      frames.push({ pic: pic(st), on: 4 + f, upto: 5 + f, vars: [lv(L2s('query', 'query'), SN(i), `${r[0]} h`, `y = ${r[2]}`), lv(L2s('left out', 'vittudappattadhu'), L2s('his fold', 'avan fold'), FOLDS[f].map(SN).join(', '), `fold ${f + 1}`), lv(L2s('nearest', 'nearest'), L2s('closest of the other 4', 'matha 4-la closest'), SN(wi), `|${r[0]} − ${wbest[0]}| = ${Math.abs(r[0] - wbest[0])}`, true), lv('p_A', '', String(OOF[i][0]), ok ? L2s('right ✓', 'correct ✓') : L2s('wrong ✗', 'thappu ✗'), true)],
        cap: ok ? [`${SN(i)} (${r[0]} h): without his fold, the nearest student is ${SN(wi)} (${wbest[0]} h), who ${wbest[2] ? 'passed' : 'failed'}. p_A = ${OOF[i][0]}: right.`, `${SN(i)} (${r[0]} h): avan fold illaama, nearest ${SN(wi)} (${wbest[0]} h), ${wbest[2] ? 'pass' : 'fail'}. p_A = ${OOF[i][0]}: correct.`]
          : [`${SN(i)} (${r[0]} h): without his fold, the nearest student is ${SN(wi)} (${wbest[0]} h), who ${wbest[2] ? 'passed' : 'failed'}. p_A = ${OOF[i][0]}, but ${SN(i)} ${r[2] ? 'passed' : 'failed'}: <b>wrong</b>. In-sample this mistake was hidden.`, `${SN(i)} (${r[0]} h): avan fold illaama, nearest ${SN(wi)} (${wbest[0]} h), ${wbest[2] ? 'pass' : 'fail'}. p_A = ${OOF[i][0]}, aana ${SN(i)} ${r[2] ? 'pass' : 'fail'}: <b>thappu</b>. In-sample-la indha thappu maraanjirundhuchu.`] });
    });
    frames.push({ pic: pic({}), on: 7, upto: 8, vars: [lv(L2s('in-sample', 'in-sample'), '', `${accOf(INS, 0)}/6`, L2s('leaky', 'leaky')), lv('OOF', '', `${accOf(OOF, 0)}/6`, L2s('honest', 'honest'), true), lv(L2s('model B OOF', 'model B OOF'), L2s('for comparison', 'compare-ku'), `${accOf(OOF, 1)}/6`, L2s('better than A', 'A-va vida nalla'), true)], cap: ['In-sample model A looked perfect (6/6); honestly it is 4/6, worse than model B (5/6). Only the out-of-fold table tells the meta-learner the truth.', 'In-sample-la model A perfect (6/6); unmaiyila 4/6, model B (5/6)-a vida mosam. Out-of-fold table mattum dhaan meta-learner-ku unmaiya sollum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('In-sample vs out-of-fold', 'In-sample vs out-of-fold'), speed: 3400 });
  },

  /* NEW WORD: building the OOF table fold by fold */
  oof(el){
    const lines = [
      L2s('Cut the 6 students into 3 folds: {S1, S2}, {S3, S4}, {S5, S6}', '6 students-a 3 folds-aa vettu: {S1, S2}, {S3, S4}, {S5, S6}'),
      L2s('Fold 1: train A and B on S3, S4, S5, S6', 'Fold 1: S3, S4, S5, S6-la A, B train'),
      L2s('   predict S1 → (1, 2/3),  S2 → (1, 0)', '   S1 → (1, 2/3),  S2 → (1, 0) predict'),
      L2s('Fold 2: train on S1, S2, S5, S6', 'Fold 2: S1, S2, S5, S6-la train'),
      L2s('   predict S3 → (0, 1),  S4 → (0, 1)', '   S3 → (0, 1),  S4 → (0, 1) predict'),
      L2s('Fold 3: train on S1, S2, S3, S4', 'Fold 3: S1, S2, S3, S4-la train'),
      L2s('   predict S5 → (1, 2/3),  S6 → (0, 0)', '   S5 → (1, 2/3),  S6 → (0, 0) predict'),
      L2s('Meta table complete: A right 4/6, B right 5/6', 'Meta table ready: A 4/6 correct, B 5/6 correct')];
    const filled = {};
    const grid = f => `<table class="t mini" style="text-align:center"><tr><th></th>${ROWS.map((_, i) => `<th>${SN(i)}</th>`).join('')}</tr><tr><td>${f >= 0 ? `fold-${f + 1} model` : L2s('fold', 'fold')}</td>${ROWS.map((_, i) => f < 0 ? `<td>${foldOf(i) + 1}</td>` : FOLDS[f].includes(i) ? '<td style="background:#fff7e6;color:#b45309"><b>predict</b></td>' : '<td style="background:#e6f4f1;color:#0f766e">train</td>').join('')}</tr></table>`;
    const pic = f => `<div class="pickrow" style="align-items:flex-start"><div>${grid(f)}</div><div>${miniMeta(ROWS.map((_, i) => filled[i] || [null, null]), ['p_A', 'p_B'])}</div></div>`;
    const frames = [{ pic: pic(-1), on: 0, upto: 1, vars: [lv('k', L2s('folds', 'folds'), '3', '6 ÷ 2'), lv(L2s('table', 'table'), L2s('meta-features to fill', 'nirappa vendiya meta-features'), '6 × 2', L2s('one row per student', 'student-ku oru row'), true)], cap: ['The meta table starts empty: 6 rows (students) × 2 columns (base models).', 'Meta table empty-aa start aagudhu: 6 rows (students) × 2 columns (base models).'] }];
    FOLDS.forEach((F, f) => {
      const tr = trainOf(f);
      frames.push({ pic: pic(f), on: 1 + 2 * f, upto: 2 + 2 * f, vars: [lv(L2s('train', 'train'), L2s('the other folds', 'matha folds'), ROWS.map((_, j) => j).filter(j => !F.includes(j)).map(SN).join(', '), L2s('4 students', '4 students'), true), lv(L2s('predict', 'predict'), L2s('this fold', 'indha fold'), F.map(SN).join(', '), L2s('never seen by these models', 'indha models paakkaadhavanga'))], cap: [`Fold ${f + 1}: fresh copies of model A and model B learn only from ${ROWS.map((_, j) => j).filter(j => !F.includes(j)).map(SN).join(', ')}.`, `Fold ${f + 1}: model A, model B-oda pudhu copies ${ROWS.map((_, j) => j).filter(j => !F.includes(j)).map(SN).join(', ')}-la mattum kathukkum.`] });
      F.forEach(i => { filled[i] = OOF[i]; });
      frames.push({ pic: pic(f), on: 2 + 2 * f, upto: 3 + 2 * f, vars: F.flatMap(i => { const r = ROWS[i], w = nnWho(tr, r); return [lv(`p_A(${SN(i)})`, L2s('1-NN on hours', 'hours mela 1-NN'), String(OOF[i][0]), `${L2s('nearest', 'nearest')} ${SN(ROWS.indexOf(w))} (${w[0]} h)`, true), lv(`p_B(${SN(i)})`, L2s('passes on the same side of 75%', '75% same side-la passes'), showP(OOF[i][1]), `${r[1] >= 75 ? '≥ 75' : '< 75'}: ${frac(tr, r)}`, true)]; }),
        cap: [`The two fold-${f + 1} models predict ${F.map(SN).join(' and ')} and fill their rows. Green = right, red = wrong.`, `Fold-${f + 1}-oda rendu models ${F.map(SN).join(', ')}-a predict panni avanga rows-a nirappum. Green = correct, red = thappu.`] });
    });
    frames.push({ pic: pic(-1), on: 7, upto: 8, vars: [lv(L2s('model A', 'model A'), L2s('correct out-of-fold', 'out-of-fold correct'), `${accOf(OOF, 0)}/6`, L2s('wrong on S2, S4', 'S2, S4-la thappu')), lv(L2s('model B', 'model B'), L2s('correct out-of-fold', 'out-of-fold correct'), `${accOf(OOF, 1)}/6`, L2s('wrong on S3', 'S3-la thappu'), true), lv(L2s('fits', 'fits'), L2s('fold models made', 'panna fold models'), '6', '3 folds × 2 models')], cap: ['Every student has exactly one honest prediction from each base model. This table, with y, is the training data of the meta-learner.', 'Ovvoru student-kkum ovvoru base model-la irundhu sariyaa oru honest prediction. Indha table-um y-um dhaan meta-learner-oda training data.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Out-of-fold, fold by fold', 'Out-of-fold, fold by fold'), speed: 3400 });
  },

  /* code trace: the out-of-fold loop of Example 1 */
  codetrace(el){
    const code = PY_TINY.split('\n').map(esc);
    const metaTxt = m => '[' + m.map(v => v ? `(${v[0]}, ${showP(v[1]) === '0' ? '0.0' : showP(v[1]) === '1' ? '1.0' : showP(v[1])})` : 'None').join(', ') + ']';
    const pic = (k, i, meta, out) => { const F = k >= 0 ? FOLDS[k] : []; return `<div class="lhead">rows</div><div>${ROWS.map((r, j) => chip(`${j}: ${SN(j)} (${r.join(', ')})`, j === i ? 'p' : k < 0 ? '' : F.includes(j) ? 'x' : 't')).join('')}</div><p class="stepinfo">${L2s('green = in train · grey = in the current fold (test_idx) · amber = row i being predicted', 'green = train-la · grey = current fold (test_idx)-la · amber = predict aagura row i')}</p><div class="lhead">meta</div><div class="out">${metaTxt(meta)}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`; };
    const m = [null, null, null, null, null, null];
    const snap = () => m.slice();
    const V = {
      rows: lv('rows', L2s('the 6 students (hours, attendance, passed)', '6 students (hours, attendance, pass)'), '6 tuples', L2s('written in the code', 'code-la ezhudhirukku')),
      folds: lv('folds', L2s('row positions of each fold', 'ovvoru fold-oda row positions'), '[[0, 1], [2, 3], [4, 5]]', '3 folds × 2'),
      k: (k, hot) => lv('k, test_idx', L2s('fold number and its rows', 'fold number, adhoda rows'), `${k}, [${FOLDS[k].join(', ')}]`, 'enumerate(folds)', hot),
      train: (k, hot) => lv('train', L2s('rows NOT in test_idx', 'test_idx-la ILLAADHA rows'), ROWS.map((_, j) => j).filter(j => !FOLDS[k].includes(j)).map(SN).join(', '), L2s('4 rows', '4 rows'), hot),
      i: (i, hot) => lv('i', L2s('row being predicted', 'predict aagura row'), `${i} (${SN(i)})`, `${ROWS[i][0]} h, ${ROWS[i][1]}%`, hot),
      a: (i, hot) => { const tr = trainOf(foldOf(i)), w = nnWho(tr, ROWS[i]); return lv('best → model_a', L2s('closest training row by hours, its label', 'hours-padi closest training row, adhoda label'), String(w[2]), `${SN(ROWS.indexOf(w))}: |${ROWS[i][0]} − ${w[0]}| = ${Math.abs(ROWS[i][0] - w[0])}`, hot); },
      b: (i, hot) => { const tr = trainOf(foldOf(i)); return lv('side → model_b', L2s('rows on the same side of 75, share of passes', '75-oda same side rows, passes pangu'), showP(OOF[i][1]), `${sideOf(tr, ROWS[i]).map(t => SN(ROWS.indexOf(t))).join(', ')}: ${frac(tr, ROWS[i])}`, hot); },
      meta: (hot) => lv('meta', L2s('the OOF table so far', 'ippo varaikkum OOF table'), `${m.filter(Boolean).length} of 6 filled`, L2s('two rows per fold', 'fold-ku rendu rows'), hot),
    };
    const frames = [];
    const F = (on, k, i, vars, cap, out) => frames.push({ on, pic: pic(k, i, snap(), out), vars, cap });
    F([0, 1, 2, 3], -1, -1, [Object.assign({}, V.rows, { hot: true })], ['The data: a list of 6 tuples (hours, attendance, passed).', 'Data: 6 tuples list (hours, attendance, pass).']);
    F(4, -1, -1, [V.rows, Object.assign({}, V.folds, { hot: true })], ['folds lists the row positions of each fold: S1, S2 | S3, S4 | S5, S6.', 'folds ovvoru fold-oda row positions: S1, S2 | S3, S4 | S5, S6.']);
    F([6, 10], -1, -1, [lv('model_a, model_b', L2s('two base models as functions', 'rendu base models functions-aa'), L2s('defined, not run yet', 'define aachu, innum run aagala'), 'def', true)], ['Two functions are defined. Each takes a training list and one row and returns a prediction. Nothing runs yet.', 'Rendu functions define aagudhu. Ovvonnum oru training list, oru row eduthu prediction return pannum. Innum edhuvum run aagala.']);
    F(14, -1, -1, [V.meta(true)], ['meta starts as 6 empty slots, one per student.', 'meta 6 empty slots-aa start aagudhu, student-ku onnu.']);
    FOLDS.forEach((Fd, k) => {
      F(15, k, -1, [V.k(k, true)], [`Outer loop, k = ${k}: this fold holds rows ${Fd.join(' and ')} (${Fd.map(SN).join(', ')}).`, `Outer loop, k = ${k}: indha fold-la rows ${Fd.join(', ')} (${Fd.map(SN).join(', ')}).`]);
      F(16, k, -1, [V.k(k), V.train(k, true)], [`train keeps every row whose position is <b>not</b> in test_idx: ${ROWS.map((_, j) => j).filter(j => !Fd.includes(j)).map(SN).join(', ')}. This line is what prevents leakage.`, `test_idx-la position <b>illaadha</b> ovvoru row-um train-la: ${ROWS.map((_, j) => j).filter(j => !Fd.includes(j)).map(SN).join(', ')}. Leakage-a thadukkuradhu indha line dhaan.`]);
      Fd.forEach(i => {
        F([17, 18, 7, 8], k, i, [V.i(i, true), V.a(i, true)], [`i = ${i}: model_a searches train for the hours closest to ${ROWS[i][0]} and returns that student's label.`, `i = ${i}: model_a train-la ${ROWS[i][0]}-ku closest hours-a thedi andha student-oda label-a return pannum.`]);
        m[i] = OOF[i];
        F([18, 11, 12], k, i, [V.i(i), V.b(i, true), V.meta(true)], [`model_b keeps the training rows on the same side of 75% as ${SN(i)} (${ROWS[i][1]}%) and returns their share of passes, rounded to 3 decimals. meta[${i}] = (${OOF[i][0]}, ${showP(OOF[i][1])}).`, `model_b ${SN(i)} (${ROWS[i][1]}%)-oda 75% same side training rows-a vechu passes pangu-va 3 decimals-la return pannum. meta[${i}] = (${OOF[i][0]}, ${showP(OOF[i][1])}).`]);
      });
    });
    F(19, -1, -1, [V.meta(true)], ['print(meta): the same out-of-fold table we built by hand.', 'print(meta): kaila katna adhe out-of-fold table.'], metaTxt(m));
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Stacked prediction', R`\hat y(x) = g\big(h_1(x), h_2(x), \dots, h_M(x)\big)`, 'Level-0 base models h_j, level-1 meta-learner g.'],
  ['Out-of-fold meta-feature', R`z_{ij} = h_j^{(-f(i))}(x_i)`, 'Row i is predicted by base model j trained without row i\'s fold.'],
  ['Logistic meta-learner', R`\hat p = \sigma\big(w_0 + \textstyle\sum_j w_j p_j\big),\qquad \sigma(z) = \frac{1}{1 + e^{-z}}`, 'Learnt weights say how much to trust each base model.'],
  ['Cost of stacking', R`\text{fits} = kM + 1 + M`, 'k folds, M base models: OOF fits, meta fit, refits on all rows.'],
  ['Meta-feature count', R`M\ (C = 2),\quad M \cdot C\ (C > 2),\quad +\,d \text{ with passthrough}`, 'Probabilities as meta-features; C classes, d original features.'],
  ['Average of two correlated models', R`V(w) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2 + 2w(1-w)\rho\sigma_1\sigma_2`, 'Equal models, w = 1/2: V = sigma^2 (1 + rho) / 2.'],
  ['Best linear weight', R`w^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}`, 'What a linear meta-learner looks for; diversity (small rho) gives the gain.'],
  ['Log-loss of one prediction', R`\ell = -\big[y \ln \hat p + (1 - y)\ln(1 - \hat p)\big]`, 'What logistic regression minimises on the meta table.'],
];
const PH_TG = {
  'Level-0 base models h_j, level-1 meta-learner g.': `Level-0 base models h_j, level-1 meta-learner g.`,
  'Row i is predicted by base model j trained without row i\'s fold.': `Row i-a, row i-oda fold illaama train aana base model j predict pannum.`,
  'Learnt weights say how much to trust each base model.': `Kathukitta weights ovvoru base model-ayum evlo nambanum nu sollum.`,
  'k folds, M base models: OOF fits, meta fit, refits on all rows.': `k folds, M base models: OOF fits, meta fit, ella rows-la refits.`,
  'Probabilities as meta-features; C classes, d original features.': `Probabilities meta-features-aa; C classes, d original features.`,
  'Equal models, w = 1/2: V = sigma^2 (1 + rho) / 2.': `Equal models, w = 1/2: V = sigma^2 (1 + rho) / 2.`,
  'What a linear meta-learner looks for; diversity (small rho) gives the gain.': `Linear meta-learner thedradhu idhu; diversity (chinna rho) dhaan gain kudukkum.`,
  'What logistic regression minimises on the meta table.': `Meta table-la logistic regression kammi pannuradhu idhu.`,
};

LESSONS.push({
 num: 34, co: 'CO3', k: 'K2', title: 'Stacking',
 sub: 'Combine different models with a learnt meta-learner trained on out-of-fold predictions, by hand and with scikit-learn, and avoid the leakage trap',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
