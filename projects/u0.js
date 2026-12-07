/* 📦 Unit 0 project: study hours → marks, and pass / fail (opens after Topic 10). Format: docs/AUTHORING.md section 9.
   Data: 30 students (seed 54 of the generator in docs); the checks also use 20 hidden students and a small leakage table. */
PROJECTS.push({
  id: 'u0',
  title: ['Study hours → marks, and pass / fail', 'Padippu neram → marks, pass / fail'],
  sub: ['Split, clean, fit, train and evaluate: all of Unit 0 in one program.', 'Split, clean, fit, train, evaluate: Unit 0 muzhusum ore program-la.'],
  story: [`<p>A tuition centre kept records of 30 students: <b>hours of study per week</b>, <b>attendance %</b> and <b>marks out of 100</b>. Four attendance values were never written down. The teacher asks two questions: <b>how closely can we predict marks</b>, and <b>can we spot who may fail</b> (marks below 40) early?</p>
<p>You will join Unit 0 into one program: learn from examples and test on unseen ones (Topics 8 and 9), clean the data without cheating, fit lines and train logistic regression by gradient descent (Topic 10), and compare with a baseline (Topic 9).</p>`,
    `<p>Oru tuition centre 30 students-oda records vechirukku: <b>vaarathukku padikkura hours</b>, <b>attendance %</b>, <b>100-ku marks</b>. Naalu attendance values ezhudhave illa. Teacher rendu kelvi kekkuraanga: <b>marks-a evvalavu sariyaa predict panna mudiyum</b>, <b>yaar fail aaga vaaippu irukku</b> (40-ku keezha) nu munnaadiye kandupidikka mudiyuma?</p>
<p>Unit 0-a ore program-aa join pannuveenga: examples-la irundhu kathukittu, paakkaadha rows-la test pannradhu (Topics 8, 9), cheat pannaama data-va clean pannradhu, lines fit panni gradient descent-la logistic regression train pannradhu (Topic 10), baseline-oda compare pannradhu (Topic 9).</p>`],
  table: `<table class="t mini"><tr><th>hours / week</th><th>attendance %</th><th>marks</th><th>pass (≥ 40)?</th></tr>
<tr><td>14.5</td><td>60</td><td>48</td><td>✓</td></tr><tr><td>6.5</td><td>80</td><td>28</td><td>✗</td></tr><tr><td>9.0</td><td>85</td><td>40</td><td>✓</td></tr><tr><td>6.5</td><td><i>None</i></td><td>27</td><td>✗</td></tr><tr><td colspan="4">… 30 rows in the file below</td></tr></table>`,

  starter: `# Unit 0 project: study hours -> marks, and pass / fail
# One row per student: (hours of study per week, attendance %, marks out of 100)
# None means the attendance was not recorded. Pass means marks >= 40.
import math

students = [
    (14.5, 60, 48), (14.5, 83, 61), (6.5, 80, 28), (14.0, 65, 63), (12.0, 55, 32),
    (8.0, 57, 33), (9.0, 85, 40), (9.0, 58, 43), (16.0, 68, 79), (10.0, 54, 32),
    (6.5, None, 27), (12.0, 62, 46), (14.5, 98, 67), (15.0, 53, 49), (11.5, None, 46),
    (7.5, 67, 36), (10.5, 53, 34), (13.0, None, 46), (7.5, 76, 41), (1.5, 82, 14),
    (15.0, 81, 58), (12.5, 57, 53), (14.5, 93, 56), (8.0, 62, 34), (15.0, 83, 53),
    (6.0, None, 21), (15.0, 90, 59), (7.0, 79, 41), (6.5, 83, 23), (13.0, 61, 54),
]

def show(label, run):
    # prints what run() gives back. "lambda: ..." means "do this later", so if one of
    # your functions crashes, show prints the error and the rest of the file still runs
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Split into train and test =====
def split(rows, test_frac=0.2):
    # the LAST round(len(rows) * test_frac) rows are the test rows, the rest are train
    # keep the order; return train, test
    return [], []

show('Stage 1  train, test sizes:', lambda: [len(part) for part in split(students)])

# ===== Stage 2: Fill the missing attendance =====
def fill_missing(train, test):
    # every None in the attendance column becomes the mean attendance of the TRAIN rows
    # (only the known values). Hours and marks do not change. Return new train, new test.
    return train, test

show('Stage 2  test rows:', lambda: fill_missing(*split(students))[1])

# ===== Stage 3: Which column predicts marks better? =====
def fit_line(xs, ys):
    # least-squares line ys = w * xs + b (Topic 10); return w, b
    return 0.0, 0.0

def mae(ys, preds):
    # mean absolute error: the average of |y - p|
    return 0.0

def compare_features(train, test):
    # fit marks from hours on TRAIN, then the MAE on TEST; the same with attendance
    # return {'hours': ..., 'attendance': ...}
    return {'hours': 0.0, 'attendance': 0.0}

show('Stage 3  test MAE:', lambda: compare_features(*fill_missing(*split(students))))

# ===== Stage 4: Pass / fail with logistic regression =====
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, lr=0.5, epochs=1000):
    # start with w = 0 and b = 0. In every epoch use ALL rows:
    #   p = sigmoid(w * x + b) for each row
    #   gw = mean of (p - y) * x,  gb = mean of (p - y)
    #   w = w - lr * gw,  b = b - lr * gb
    return 0.0, 0.0

def predict_pass(x, w, b):
    # 1 (pass) if w * x + b >= 0, else 0 (fail)
    return 0

show('Stage 4  w, b:', lambda: train_logistic([h / 10 for h, a, m in students[:24]], [1 if m >= 40 else 0 for h, a, m in students[:24]]))

# ===== Stage 5: Evaluate against a baseline =====
def accuracy(true, pred):
    # the fraction of rows where pred equals true
    return 0.0

def confusion(true, pred):
    # pass (1) is the positive class; return (tp, fp, fn, tn)
    return (0, 0, 0, 0)

def baseline_accuracy(train_y, test_y):
    # the most common TRAIN label (a tie counts as pass), said for every test row
    return 0.0

def evaluate(rows):
    # split -> fill_missing -> x = hours / 10, y = 1 if marks >= 40 else 0
    # -> train_logistic on train -> predict_pass on test
    # return (test accuracy of the model, baseline accuracy)
    return 0.0, 0.0

show('Stage 5  (model, baseline):', lambda: evaluate(students))
`,

  sol: `# Unit 0 project: study hours -> marks, and pass / fail
# One row per student: (hours of study per week, attendance %, marks out of 100)
# None means the attendance was not recorded. Pass means marks >= 40.
import math

students = [
    (14.5, 60, 48), (14.5, 83, 61), (6.5, 80, 28), (14.0, 65, 63), (12.0, 55, 32),
    (8.0, 57, 33), (9.0, 85, 40), (9.0, 58, 43), (16.0, 68, 79), (10.0, 54, 32),
    (6.5, None, 27), (12.0, 62, 46), (14.5, 98, 67), (15.0, 53, 49), (11.5, None, 46),
    (7.5, 67, 36), (10.5, 53, 34), (13.0, None, 46), (7.5, 76, 41), (1.5, 82, 14),
    (15.0, 81, 58), (12.5, 57, 53), (14.5, 93, 56), (8.0, 62, 34), (15.0, 83, 53),
    (6.0, None, 21), (15.0, 90, 59), (7.0, 79, 41), (6.5, 83, 23), (13.0, 61, 54),
]

def show(label, run):
    # prints what run() gives back. "lambda: ..." means "do this later", so if one of
    # your functions crashes, show prints the error and the rest of the file still runs
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Split into train and test =====
def split(rows, test_frac=0.2):
    cut = len(rows) - round(len(rows) * test_frac)
    return rows[:cut], rows[cut:]

show('Stage 1  train, test sizes:', lambda: [len(part) for part in split(students)])

# ===== Stage 2: Fill the missing attendance =====
def fill_missing(train, test):
    known = [a for h, a, m in train if a is not None]
    mean = sum(known) / len(known)
    new_train = [(h, mean if a is None else a, m) for h, a, m in train]
    new_test = [(h, mean if a is None else a, m) for h, a, m in test]
    return new_train, new_test

show('Stage 2  test rows:', lambda: fill_missing(*split(students))[1])

# ===== Stage 3: Which column predicts marks better? =====
def fit_line(xs, ys):
    n = len(xs)
    xm = sum(xs) / n
    ym = sum(ys) / n
    sxy = sum((x - xm) * (y - ym) for x, y in zip(xs, ys))
    sxx = sum((x - xm) ** 2 for x in xs)
    w = sxy / sxx
    return w, ym - w * xm

def mae(ys, preds):
    return sum(abs(y - p) for y, p in zip(ys, preds)) / len(ys)

def compare_features(train, test):
    result = {}
    for name, col in (('hours', 0), ('attendance', 1)):
        w, b = fit_line([r[col] for r in train], [r[2] for r in train])
        result[name] = mae([r[2] for r in test], [w * r[col] + b for r in test])
    return result

show('Stage 3  test MAE:', lambda: compare_features(*fill_missing(*split(students))))

# ===== Stage 4: Pass / fail with logistic regression =====
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, lr=0.5, epochs=1000):
    w = 0.0
    b = 0.0
    n = len(xs)
    for epoch in range(epochs):
        ps = [sigmoid(w * x + b) for x in xs]
        gw = sum((p - y) * x for p, x, y in zip(ps, xs, ys)) / n
        gb = sum(p - y for p, y in zip(ps, ys)) / n
        w = w - lr * gw
        b = b - lr * gb
    return w, b

def predict_pass(x, w, b):
    return 1 if w * x + b >= 0 else 0

show('Stage 4  w, b:', lambda: train_logistic([h / 10 for h, a, m in students[:24]], [1 if m >= 40 else 0 for h, a, m in students[:24]]))

# ===== Stage 5: Evaluate against a baseline =====
def accuracy(true, pred):
    return sum(t == p for t, p in zip(true, pred)) / len(true)

def confusion(true, pred):
    pairs = list(zip(true, pred))
    tp = pairs.count((1, 1))
    fp = pairs.count((0, 1))
    fn = pairs.count((1, 0))
    tn = pairs.count((0, 0))
    return (tp, fp, fn, tn)

def baseline_accuracy(train_y, test_y):
    common = 1 if 2 * sum(train_y) >= len(train_y) else 0
    return accuracy(test_y, [common] * len(test_y))

def evaluate(rows):
    train, test = fill_missing(*split(rows))
    xs = [h / 10 for h, a, m in train]
    ys = [1 if m >= 40 else 0 for h, a, m in train]
    w, b = train_logistic(xs, ys)
    test_y = [1 if m >= 40 else 0 for h, a, m in test]
    pred = [predict_pass(h / 10, w, b) for h, a, m in test]
    return accuracy(test_y, pred), baseline_accuracy(ys, test_y)

show('Stage 5  (model, baseline):', lambda: evaluate(students))
`,

  /* runs after the student's file, before the checks: reference answers and hidden rows (names start with _k_) */
  prelude: `import math as _k_m
_k_S = [(14.5, 60, 48), (14.5, 83, 61), (6.5, 80, 28), (14.0, 65, 63), (12.0, 55, 32), (8.0, 57, 33), (9.0, 85, 40), (9.0, 58, 43), (16.0, 68, 79), (10.0, 54, 32),
 (6.5, None, 27), (12.0, 62, 46), (14.5, 98, 67), (15.0, 53, 49), (11.5, None, 46), (7.5, 67, 36), (10.5, 53, 34), (13.0, None, 46), (7.5, 76, 41), (1.5, 82, 14),
 (15.0, 81, 58), (12.5, 57, 53), (14.5, 93, 56), (8.0, 62, 34), (15.0, 83, 53), (6.0, None, 21), (15.0, 90, 59), (7.0, 79, 41), (6.5, 83, 23), (13.0, 61, 54)]
_k_H = [(12.5, 57, 54), (9.0, 82, 36), (3.0, 93, 20), (13.5, 58, 61), (10.5, None, 53), (2.0, 68, 32), (7.0, 66, 35), (5.0, None, 19), (10.5, 84, 50), (6.0, None, 40),
 (9.5, 90, 34), (12.0, 60, 48), (11.0, 83, 37), (4.5, 59, 25), (12.0, 93, 55), (5.0, None, 42), (6.5, 62, 26), (14.5, 87, 61), (13.0, 65, 52), (4.0, 85, 39)]
def _k_c(): return [tuple(r) for r in _k_S]
def _k_h(): return [tuple(r) for r in _k_H]
def _k_rows(x): return [tuple(r) for r in x]
def _k_near(a, b, tol=1e-6):
    try:
        if isinstance(b, (list, tuple)): return len(a) == len(b) and all(_k_near(p, q, tol) for p, q in zip(a, b))
        if b is None: return a is None
        return a is not None and abs(a - b) <= tol
    except Exception: return False
def _k_split(rows, f=0.2):
    c = len(rows) - round(len(rows) * f)
    return rows[:c], rows[c:]
def _k_fill(tr, te):
    kn = [a for h, a, m in tr if a is not None]
    mu = sum(kn) / len(kn)
    return [(h, mu if a is None else a, m) for h, a, m in tr], [(h, mu if a is None else a, m) for h, a, m in te]
def _k_line(xs, ys):
    n = len(xs); xm = sum(xs) / n; ym = sum(ys) / n
    w = sum((x - xm) * (y - ym) for x, y in zip(xs, ys)) / sum((x - xm) ** 2 for x in xs)
    return w, ym - w * xm
def _k_cmp(tr, te):
    out = []
    for c in (0, 1):
        w, b = _k_line([r[c] for r in tr], [r[2] for r in tr])
        out.append(sum(abs(r[2] - (w * r[c] + b)) for r in te) / len(te))
    return out
def _k_cmpok(tr, te, ref):
    d = compare_features(list(tr), list(te))
    return _k_near([d['hours'], d['attendance']], ref)
def _k_logit(xs, ys, lr=0.5, ep=1000):
    w = b = 0.0; n = len(xs)
    for _ in range(ep):
        ps = [1 / (1 + _k_m.exp(-(w * x + b))) for x in xs]
        gw = sum((p - y) * x for p, x, y in zip(ps, xs, ys)) / n
        gb = sum(p - y for p, y in zip(ps, ys)) / n
        w -= lr * gw; b -= lr * gb
    return w, b
def _k_xy(rows): return [h / 10 for h, a, m in rows], [1 if m >= 40 else 0 for h, a, m in rows]
_k_TR, _k_TE = _k_fill(*_k_split(_k_c()))
_k_HTR, _k_HTE = _k_fill(*_k_split(_k_h()))
_k_C, _k_HC = _k_cmp(_k_TR, _k_TE), _k_cmp(_k_HTR, _k_HTE)
_k_W, _k_HW = _k_logit(*_k_xy(_k_TR)), _k_logit(*_k_xy(_k_HTR))
_k_LTR = [(5.0, 60, 30), (8.0, None, 45), (10.0, 80, 50)]
_k_LTE = [(3.0, 0, 10), (12.0, None, 70), (9.0, 100, 40)]
_k_E40 = [(4.0, 70, 31), (9.0, 75, 40), (12.0, 80, 55), (6.0, None, 36), (9.5, 66, 40), (3.0, 90, 22), (13.0, 72, 61), (8.5, 81, 40),
 (5.0, 64, 38), (11.0, None, 47), (8.0, 77, 40), (14.0, 69, 66), (2.5, 85, 18), (9.0, 70, 40), (7.0, 60, 33)]
def _k_eval(rows):
    tr, te = _k_fill(*_k_split([tuple(r) for r in rows]))
    xs, ys = _k_xy(tr); w, b = _k_logit(xs, ys); ty = _k_xy(te)[1]
    acc = sum((1 if w * h / 10 + b >= 0 else 0) == y for (h, a, m), y in zip(te, ty)) / len(te)
    com = 1 if 2 * sum(ys) >= len(ys) else 0
    return acc, sum(y == com for y in ty) / len(ty)
_k_EVH, _k_EV40 = _k_eval(_k_H), _k_eval(_k_E40)
`,

  stages: [
    { short: 'Split', title: ['Split into train and test', 'Train, test-aa pirikkanum'],
      task: [`<p>Write <code>split(rows, test_frac=0.2)</code>. The <b>last</b> <code>round(len(rows) * test_frac)</code> rows are the test rows; the rest are train. Keep the order (no shuffling, so the checks can use exact numbers). Return <code>train, test</code>.</p><p>For the 30 students: 24 train rows and 6 test rows. The model must never learn from the 6 test rows: they stand for students it has not seen (Topic 9).</p>`,
        `<p><code>split(rows, test_frac=0.2)</code> ezhudhunga. <b>Kadaisi</b> <code>round(len(rows) * test_frac)</code> rows test rows; meedhi train. Order-a maathaadheenga (shuffle venaam, appo dhaan checks exact numbers use panna mudiyum). <code>train, test</code> return pannunga.</p><p>30 students-ku: 24 train rows, 6 test rows. Model indha 6 test rows-la irundhu kathukka koodaadhu: avanga model paakkaadha students maadhiri (Topic 9).</p>`],
      tests: [['30 rows → 24 train + 6 test', '[len(p) for p in split(_k_c())] == [24, 6]'],
        ['test = the last 6 rows, train = the first 24, same order', '_k_rows(split(_k_c())[1]) == _k_c()[24:] and _k_rows(split(_k_c())[0]) == _k_c()[:24]'],
        ['other sizes: 20 rows → 16 + 4; 7 rows with test_frac=0.3 → 5 + 2', '[len(p) for p in split(_k_h())] == [16, 4] and list(split(list(range(7)), 0.3)[1]) == [5, 6] and list(split(list(range(7)), 0.3)[0]) == [0, 1, 2, 3, 4]']],
      hint: ['cut = len(rows) - round(len(rows) * test_frac), then return rows[:cut], rows[cut:]', 'cut = len(rows) - round(len(rows) * test_frac), appuram return rows[:cut], rows[cut:]'] },

    { short: 'Fill', title: ['Fill the missing attendance, without leakage', 'Missing attendance-a fill pannunga, leakage illaama'],
      task: [`<p>Write <code>fill_missing(train, test)</code>. Every <code>None</code> in the attendance column (of train <b>and</b> test) becomes the <b>mean attendance of the train rows</b>, using only their known values. Hours and marks stay as they are. Return the new <code>train, test</code> lists of rows.</p><p>Why only train? The test rows play "students we have not seen yet". If their attendance helps choose the fill value, test information leaks into the model and the test score is no longer honest. The check uses hidden test rows with extreme attendance (0 and 100) to catch this.</p>`,
        `<p><code>fill_missing(train, test)</code> ezhudhunga. Attendance column-la (train <b>and</b> test rendulayum) irukura ovvoru <code>None</code>-um <b>train rows-oda mean attendance</b> aaganum, avanga theriyura values mattum vechu. Hours, marks maaradhu. Pudhu <code>train, test</code> lists-a return pannunga.</p><p>Yen train mattum? Test rows "innum paakkaadha students" maadhiri. Avanga attendance fill value-a decide panna help pannaa, test information model-kulla leak aagum, test score honest-aa irukkaadhu. Idha pidikka check, extreme attendance (0, 100) irukura hidden test rows use pannum.</p>`],
      tests: [['no None left in train or test', 'all(r[1] is not None for part in fill_missing(*_k_split(_k_c())) for r in part)'],
        ['your rows: the 4 missing values become 69.0 (mean of the 21 known train values); nothing else changes', '_k_near([_k_rows(p) for p in fill_missing(*_k_split(_k_c()))], [_k_TR, _k_TE])'],
        ['hidden rows: the test rows do not change the fill value (no leakage)', '_k_near([_k_rows(p) for p in fill_missing(list(_k_LTR), list(_k_LTE))], list(_k_fill(_k_LTR, _k_LTE)))']],
      hint: ['known = [a for h, a, m in train if a is not None] and mean = sum(known) / len(known). Then build each new row as (h, mean if a is None else a, m), for train and for test.', 'known = [a for h, a, m in train if a is not None], mean = sum(known) / len(known). Appuram ovvoru pudhu row-um (h, mean if a is None else a, m), train-kkum test-kkum.'] },

    { short: 'Lines', title: ['Which column predicts marks better?', 'Endha column marks-a nalla predict pannum?'],
      task: [`<p>Write <code>fit_line(xs, ys)</code> (the least-squares line from Topic 10, returning <code>w, b</code>) and <code>mae(ys, preds)</code>, the mean absolute error.</p><p>Then <code>compare_features(train, test)</code>: fit marks from <b>hours</b> on the train rows and find the MAE on the test rows; do the same with <b>attendance</b>. Return <code>{'hours': …, 'attendance': …}</code>. The smaller MAE is the column whose line predicts marks more closely, in marks: an MAE of 5 means the guess is off by 5 marks on average.</p>`,
        `<p><code>fit_line(xs, ys)</code> (Topic 10-oda least-squares line, <code>w, b</code> return) and <code>mae(ys, preds)</code> (mean absolute error) ezhudhunga.</p><p>Appuram <code>compare_features(train, test)</code>: train rows-la <b>hours</b>-la irundhu marks-ku line fit panni, test rows-la MAE kandupidinga; <b>attendance</b>-kkum adhe maadhiri. <code>{'hours': …, 'attendance': …}</code> return pannunga. Chinna MAE irukura column-oda line marks-a nerukkamaa predict pannum: MAE 5 na sarasari 5 marks thappu.</p>`],
      tests: [['fit_line on new points (0, 1), (1, 3), (2, 5), (3, 8) → w = 2.3, b = 0.8', '_k_near(fit_line([0, 1, 2, 3], [1, 3, 5, 8]), (2.3, 0.8), 1e-9)'],
        ['mae([3, 5, 8], [4, 5, 6]) = 1.0', '_k_near(mae([3, 5, 8], [4, 5, 6]), 1.0, 1e-9)'],
        ['your rows: hours MAE ≈ 5.11, attendance MAE ≈ 13.36 (on the test rows)', '_k_cmpok(_k_TR, _k_TE, _k_C)'],
        ['hidden rows: both MAEs match the reference', '_k_cmpok(_k_HTR, _k_HTE, _k_HC)']],
      hint: ['In compare_features, for hours: w, b = fit_line([r[0] for r in train], [r[2] for r in train]), then mae([r[2] for r in test], [w * r[0] + b for r in test]). For attendance use r[1] instead of r[0].', 'compare_features-la hours-ku: w, b = fit_line([r[0] for r in train], [r[2] for r in train]), appuram mae([r[2] for r in test], [w * r[0] + b for r in test]). Attendance-ku r[0]-ku badhila r[1].'] },

    { short: 'Logistic', title: ['Pass / fail with logistic regression', 'Logistic regression-la pass / fail'],
      task: [`<p>Write <code>train_logistic(xs, ys, lr=0.5, epochs=1000)</code>: gradient descent on the log-loss (Topic 10). Start with <code>w = 0</code>, <code>b = 0</code>. In every epoch use <b>all</b> rows: find <code>p = sigmoid(w * x + b)</code> for each row, then <code>gw</code> = mean of <code>(p − y) · x</code> and <code>gb</code> = mean of <code>(p − y)</code>, and only then move <code>w = w − lr · gw</code>, <code>b = b − lr · gb</code>. Return <code>w, b</code>.</p><p>Also <code>predict_pass(x, w, b)</code>: 1 if <code>w · x + b ≥ 0</code> (that is, p ≥ 0.5), else 0. The input is <code>x = hours / 10</code>, so the numbers stay small and gradient descent stays steady.</p>`,
        `<p><code>train_logistic(xs, ys, lr=0.5, epochs=1000)</code> ezhudhunga: log-loss mela gradient descent (Topic 10). <code>w = 0</code>, <code>b = 0</code>-la start. Ovvoru epoch-um <b>ella</b> rows-um use pannunga: ovvoru row-kkum <code>p = sigmoid(w * x + b)</code>, appuram <code>gw</code> = <code>(p − y) · x</code>-oda mean, <code>gb</code> = <code>(p − y)</code>-oda mean, adhukku appuram dhaan <code>w = w − lr · gw</code>, <code>b = b − lr · gb</code>. <code>w, b</code> return pannunga.</p><p><code>predict_pass(x, w, b)</code>-um: <code>w · x + b ≥ 0</code> na 1 (adhaavadhu p ≥ 0.5), illana 0. Input <code>x = hours / 10</code>, appo numbers chinnadhaa irukkum, gradient descent steady-aa pogum.</p>`],
      tests: [['predict_pass: 1 when w·x + b ≥ 0 (also when it is exactly 0), else 0', '[predict_pass(x, 2.0, -1.0) for x in (0.2, 0.5, 0.9)] == [0, 1, 1]'],
        ['one epoch by hand: xs = [1, 2], ys = [0, 1], lr = 0.5 → w = 0.125, b = 0.0', '_k_near(train_logistic([1, 2], [0, 1], 0.5, 1), (0.125, 0.0), 1e-9)'],
        ['your 24 train rows (x = hours / 10): w ≈ 5.818, b ≈ −5.569', '_k_near(train_logistic(*_k_xy(_k_TR)), _k_W)'],
        ['hidden rows: the same w and b as the reference', '_k_near(train_logistic(*_k_xy(_k_HTR)), _k_HW)']],
      hint: ['Inside for epoch in range(epochs): ps = [sigmoid(w * x + b) for x in xs]; gw = sum((p - y) * x for p, x, y in zip(ps, xs, ys)) / n; gb = sum(p - y for p, y in zip(ps, ys)) / n; then w = w - lr * gw and b = b - lr * gb.', 'for epoch in range(epochs) kulla: ps = [sigmoid(w * x + b) for x in xs]; gw = sum((p - y) * x for p, x, y in zip(ps, xs, ys)) / n; gb = sum(p - y for p, y in zip(ps, ys)) / n; appuram w = w - lr * gw, b = b - lr * gb.'] },

    { short: 'Evaluate', title: ['Evaluate against a baseline', 'Baseline-oda compare panni evaluate'],
      task: [`<p>Write <code>accuracy(true, pred)</code>, <code>confusion(true, pred)</code> returning <code>(tp, fp, fn, tn)</code> with pass (1) as the positive class, and <code>baseline_accuracy(train_y, test_y)</code>: take the most common <b>train</b> label (a tie counts as pass) and say it for every test row.</p><p>Then join everything in <code>evaluate(rows)</code>: split → fill_missing → <code>x = hours / 10</code>, <code>y = 1 if marks ≥ 40 else 0</code> → train_logistic on train → predict_pass on test. Return <code>(model accuracy, baseline accuracy)</code> on the test rows. This stage uses your stages 1, 2 and 4, so finish those first. A model is only useful if it beats the baseline.</p>`,
        `<p><code>accuracy(true, pred)</code>, pass (1)-a positive class-aa vechu <code>(tp, fp, fn, tn)</code> return pannra <code>confusion(true, pred)</code>, <code>baseline_accuracy(train_y, test_y)</code> ezhudhunga: <b>train</b>-la adhigamaa irukura label-a (tie na pass) ovvoru test row-kkum sollunga.</p><p>Appuram <code>evaluate(rows)</code>-la ellaathayum join pannunga: split → fill_missing → <code>x = hours / 10</code>, <code>y = 1 if marks ≥ 40 else 0</code> → train-la train_logistic → test-la predict_pass. Test rows-la <code>(model accuracy, baseline accuracy)</code> return pannunga. Indha stage unga stages 1, 2, 4-a use pannum, so adha modhalla mudinga. Model baseline-a beat pannaa dhaan useful.</p>`],
      tests: [['accuracy([1, 0, 1, 1], [1, 1, 1, 0]) = 0.5', '_k_near(accuracy([1, 0, 1, 1], [1, 1, 1, 0]), 0.5, 1e-9)'],
        ['confusion([1, 1, 1, 0, 0], [1, 0, 0, 1, 0]) = (tp 1, fp 1, fn 2, tn 1)', 'tuple(confusion([1, 1, 1, 0, 0], [1, 0, 0, 1, 0])) == (1, 1, 2, 1)'],
        ['baseline: the train majority said for every test row; a tie counts as pass', '_k_near([baseline_accuracy([1, 1, 0], [1, 0, 0, 0]), baseline_accuracy([0, 0, 1], [1, 0, 0, 0]), baseline_accuracy([1, 0], [0, 0, 1, 0])], [0.25, 0.75, 0.25], 1e-9)'],
        ['your rows: evaluate(students) = (0.833, 0.667), so the model beats the baseline', '_k_near(evaluate(_k_c()), (5 / 6, 4 / 6), 1e-9)'],
        ['hidden 20 rows: evaluate matches the reference', '_k_near(evaluate(_k_h()), _k_EVH, 1e-9)'],
        ['hidden rows where some marks are exactly 40: evaluate matches the reference', '_k_near(evaluate(list(_k_E40)), _k_EV40, 1e-9)']],
      hint: ['evaluate: train, test = fill_missing(*split(rows)); xs and ys from train; w, b = train_logistic(xs, ys); test_y the same way from test; pred = [predict_pass(h / 10, w, b) for h, a, m in test]; return accuracy(test_y, pred), baseline_accuracy(ys, test_y).', 'evaluate: train, test = fill_missing(*split(rows)); train-la irundhu xs, ys; w, b = train_logistic(xs, ys); test-la irundhu test_y adhe maadhiri; pred = [predict_pass(h / 10, w, b) for h, a, m in test]; return accuracy(test_y, pred), baseline_accuracy(ys, test_y).'] },
  ],

  quiz: [
    { q: ['In Stage 2 you filled the missing attendance with the mean of the <b>train</b> rows only. Why not the mean of all 30 rows?', 'Stage 2-la missing attendance-a <b>train</b> rows-oda mean-aal mattum fill panneenga. Yen 30 rows-oda mean illa?'],
      opts: [['The train mean is always the larger one, so marks come out higher.', 'Train mean eppavume perusaa irukkum, so marks adhigamaa varum.'],
        ['The test rows would leak into training: the model would use information about "unseen" students, and the test score would look better than it really is.', 'Test rows training-kulla leak aagum: "paakkaadha" students patthina information-a model use pannum, test score unmaiya vida nallaa theriyum.'],
        ['The test rows have no attendance values at all.', 'Test rows-la attendance values-e illa.']],
      ans: 1, why: ['The test rows stand for students the model has not met. Anything learnt from them, even a fill value, is leakage. (The test rows do have attendance: only one is missing.)', 'Test rows model paakkaadha students maadhiri. Avanga kitta irundhu edhu kathukittaalum, fill value kooda, adhu leakage. (Test rows-la attendance irukku: onnu mattum dhaan missing.)'] },
    { q: ['Saying "pass" for every student (the baseline) gets 0.667 on the test rows, and your model gets 0.833. What does the baseline tell you?', 'Ellaa student-kkum "pass" nu solradhu (baseline) test rows-la 0.667 edukkudhu, unga model 0.833. Baseline enna solludhu?'],
      opts: [['Two out of three test students will fail.', 'Moonula rendu test students fail aaguvaanga.'],
        ['The model is 66.7% sure of each answer.', 'Model ovvoru answer-layum 66.7% sure.'],
        ['A model must beat 0.667 to be worth using: a model at 0.65 would be worse than not looking at the data at all.', 'Model 0.667-a beat pannaa dhaan use pannalaam: 0.65 edukkura model, data-vaye paakkaama solradha vida mosam.']],
      ans: 2, why: ['4 of the 6 test students pass, so always saying "pass" is right 4/6 of the time. That is the bar any model has to clear; 0.833 clears it by one more student.', '6 test students-la 4 pass, so eppavume "pass" sonnaa 4/6 thadava sari. Endha model-um idha thaandanum; 0.833 innum oru student adhigamaa sari solli thaandudhu.'] },
    { q: ['Hours gave a test MAE of about 5.1 marks and attendance about 13.4. What can you honestly say?', 'Hours test MAE sumaar 5.1 marks, attendance sumaar 13.4. Honest-aa enna sollalaam?'],
      opts: [['In this data a line on hours predicts marks much more closely; that alone does not prove that studying more causes higher marks.', 'Indha data-la hours line marks-a romba nerukkamaa predict pannudhu; adhu mattum, adhigamaa padichaa marks yerum nu prove pannaadhu.'],
        ['Attendance has no effect on marks at all.', 'Attendance marks-a konjam kooda baadhikkaadhu.'],
        ['Hours causes the marks, so every student should be made to study 16 hours.', 'Hours dhaan marks-ku kaaranam, so ellaa student-um 16 hours padikkanum.']],
      ans: 0, why: ['MAE measures how close the predictions are, on 6 test rows. It shows that hours goes along with marks here; it cannot show cause and effect, and a weaker predictor can still matter a little.', 'MAE 6 test rows-la predictions evvalavu nerukkam nu alakkudhu. Inga hours marks-oda serndhu pogudhu nu kaattudhu; kaaranam-vilaivu nu kaatta mudiyaadhu, weak-aana predictor-um konjam mukkiyamaa irukkalaam.'] },
  ],

  done: ['You built a complete ML pipeline by hand: split → clean without leakage → fit → train → evaluate against a baseline. Try one more line: print(-b / w * 10) with your w and b gives the hours where the model switches from "fail" to "pass" (about 9.6 hours a week).', 'Muzhu ML pipeline-a kaiyaala build panniteenga: split → leakage illaama clean → fit → train → baseline-oda evaluate. Innum oru line try pannunga: unga w, b-oda print(-b / w * 10) model "fail"-la irundhu "pass"-ku maarura hours-a kaattum (vaarathukku sumaar 9.6 hours).'],

  alerts: [
    { code: /def fill_missing\((?:(?!\ndef )[\s\S])*?(train\s*\+\s*test|test\s*\+\s*train)/, en: 'Stage 2: the fill value must come from the <b>train</b> rows only. <code>train + test</code> lets the test rows leak in.', tg: 'Stage 2: fill value <b>train</b> rows-la irundhu mattum varanum. <code>train + test</code> test rows-a leak panna vidum.' },
    { code: />\s*40\b/, en: 'Pass means marks <b>≥ 40</b>: write <code>m &gt;= 40</code>, not <code>m &gt; 40</code> (one student has exactly 40).', tg: 'Pass na marks <b>≥ 40</b>: <code>m &gt;= 40</code> ezhudhunga, <code>m &gt; 40</code> illa (oru student-ku exact-aa 40).' },
    { code: /\bw\s*\+=\s*lr|\bw\s*=\s*w\s*\+\s*lr/, en: 'Gradient descent goes downhill: <code>w = w - lr * gw</code> (minus, not plus).', tg: 'Gradient descent keezha pogum: <code>w = w - lr * gw</code> (minus, plus illa).' },
    { code: /shuffle|random\./, en: 'Stage 1 keeps the order: the test rows are simply the last rows. No shuffling here, so the checks can compare exact numbers.', tg: 'Stage 1 order-a maathaadhu: test rows kadaisi rows dhaan. Inga shuffle venaam, appo dhaan checks exact numbers compare pannum.' },
  ],

  /* typical mistakes (stage number, the stage block to put in its place): each must FAIL that stage; tools/check_project.js runs them */
  wrongs: [
    [2, `# ===== Stage 2: Fill the missing attendance =====
def fill_missing(train, test):
    known = [a for h, a, m in train + test if a is not None]
    mean = sum(known) / len(known)
    return [(h, mean if a is None else a, m) for h, a, m in train], [(h, mean if a is None else a, m) for h, a, m in test]
`],
    [2, `# ===== Stage 2: Fill the missing attendance =====
def fill_missing(train, test):
    known = [a for h, a, m in train if a is not None]
    mean = sum(known) / len(train)
    return [(h, mean if a is None else a, m) for h, a, m in train], [(h, mean if a is None else a, m) for h, a, m in test]
`],
    [3, `# ===== Stage 3: Which column predicts marks better? =====
def fit_line(xs, ys):
    n = len(xs)
    xm = sum(xs) / n
    ym = sum(ys) / n
    w = sum((x - xm) * (y - ym) for x, y in zip(xs, ys)) / sum((x - xm) ** 2 for x in xs)
    return w, ym - w * xm

def mae(ys, preds):
    return sum(abs(y - p) for y, p in zip(ys, preds)) / len(ys)

def compare_features(train, test):
    result = {}
    for name, col in (('hours', 0), ('attendance', 1)):
        w, b = fit_line([r[col] for r in train], [r[2] for r in train])
        result[name] = mae([r[2] for r in train], [w * r[col] + b for r in train])
    return result
`],
    [4, `# ===== Stage 4: Pass / fail with logistic regression =====
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, lr=0.5, epochs=1000):
    w = 0.0
    b = 0.0
    for epoch in range(epochs):
        for x, y in zip(xs, ys):
            p = sigmoid(w * x + b)
            w = w - lr * (p - y) * x
            b = b - lr * (p - y)
    return w, b

def predict_pass(x, w, b):
    return 1 if w * x + b >= 0 else 0
`],
    [4, `# ===== Stage 4: Pass / fail with logistic regression =====
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train_logistic(xs, ys, lr=0.5, epochs=1000):
    w = 0.0
    b = 0.0
    n = len(xs)
    for epoch in range(epochs):
        ps = [sigmoid(w * x + b) for x in xs]
        gw = sum((p - y) * x for p, x, y in zip(ps, xs, ys)) / n
        w = w - lr * gw
        ps = [sigmoid(w * x + b) for x in xs]
        gb = sum(p - y for p, y in zip(ps, ys)) / n
        b = b - lr * gb
    return w, b

def predict_pass(x, w, b):
    return 1 if w * x + b > 0 else 0
`],
    [5, `# ===== Stage 5: Evaluate against a baseline =====
def accuracy(true, pred):
    return sum(t == p for t, p in zip(true, pred)) / len(true)

def confusion(true, pred):
    pairs = list(zip(true, pred))
    return (pairs.count((1, 1)), pairs.count((1, 0)), pairs.count((0, 1)), pairs.count((0, 0)))

def baseline_accuracy(train_y, test_y):
    common = 1 if 2 * sum(test_y) >= len(test_y) else 0
    return accuracy(test_y, [common] * len(test_y))

def evaluate(rows):
    train, test = fill_missing(*split(rows))
    xs = [h / 10 for h, a, m in train]
    ys = [1 if m >= 40 else 0 for h, a, m in train]
    w, b = train_logistic(xs, ys)
    test_y = [1 if m >= 40 else 0 for h, a, m in test]
    pred = [predict_pass(h / 10, w, b) for h, a, m in test]
    return accuracy(test_y, pred), baseline_accuracy(ys, test_y)
`],
    [5, `# ===== Stage 5: Evaluate against a baseline =====
def accuracy(true, pred):
    return sum(t == p for t, p in zip(true, pred)) / len(true)

def confusion(true, pred):
    pairs = list(zip(true, pred))
    return (pairs.count((1, 1)), pairs.count((0, 1)), pairs.count((1, 0)), pairs.count((0, 0)))

def baseline_accuracy(train_y, test_y):
    common = 1 if 2 * sum(train_y) >= len(train_y) else 0
    return accuracy(test_y, [common] * len(test_y))

def evaluate(rows):
    train, test = fill_missing(*split(rows))
    xs = [h / 10 for h, a, m in train]
    ys = [1 if m > 40 else 0 for h, a, m in train]
    w, b = train_logistic(xs, ys)
    test_y = [1 if m > 40 else 0 for h, a, m in test]
    pred = [predict_pass(h / 10, w, b) for h, a, m in test]
    return accuracy(test_y, pred), baseline_accuracy(ys, test_y)
`],
  ],
});
