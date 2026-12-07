/* 📦 Unit IV project: a perceptron for the placement coding round, the delta rule, and XOR, where one unit fails (opens after Topic 41).
   Format: docs/AUTHORING.md section 9. Data: 14 students (hours of practice, mock score) split by the line hours + mock = 10 with a margin.
   Hidden checks: AND, 14 other students, XNOR, and one delta-rule epoch done by hand. */
PROJECTS.push({
  id: 'u4',
  title: ['A perceptron, and the task it cannot learn', 'Oru perceptron, adhaala kathukka mudiyaadha task'],
  sub: ['The perceptron rule, the delta rule, and XOR: where one neuron fails and how a new feature fixes it.', 'Perceptron rule, delta rule, XOR: oru neuron enga fail aagudhu, oru pudhu feature epdi sari pannudhu.'],
  story: [`<p>The placement cell wants a quick early warning: from <b>hours of coding practice per week</b> and the <b>mock test score</b> (out of 10), will a student clear the coding round? You have 14 past students. That is a job for one artificial neuron (Topics 35–38).</p>
<p>You will write the neuron, train it with the <b>perceptron rule</b> (Topic 38) and with the <b>delta rule</b> (Topic 40), then give it a task that looks even easier: a hall light with two switches, on when exactly one switch is up. That is XOR, and no single perceptron can learn it (Topic 41). You will see it fail, and fix it.</p>`,
    `<p>Placement cell-ku oru seekiram early warning venum: <b>vaarathukku coding practice hours</b>, <b>mock test score</b> (10-ku) vechu, oru student coding round clear pannuvaangalaa? 14 pazhaya students irukaanga. Idhu oru artificial neuron-oda velai (Topics 35–38).</p>
<p>Neuron-a ezhudhi, <b>perceptron rule</b> (Topic 38), <b>delta rule</b> (Topic 40) vechu train pannuveenga, appuram innum easy-aa theriyura oru task kudupeenga: rendu switch irukura oru hall light, exact-aa oru switch up-la irundhaa on. Adhu XOR, endha single perceptron-um adha kathukka mudiyaadhu (Topic 41). Adhu fail aagradha paathu, sari pannuveenga.</p>`],
  table: `<table class="t mini"><tr><th>practice hours</th><th>mock score</th><th>cleared?</th></tr><tr><td>1.2</td><td>7.4</td><td>0</td></tr><tr><td>9.2</td><td>4.2</td><td>1</td></tr><tr><td>6.1</td><td>8.8</td><td>1</td></tr><tr><td>2.3</td><td>0.9</td><td>0</td></tr><tr><td colspan="3">… 14 students in the file below</td></tr></table>`,

  starter: `# Unit IV project: a perceptron for the coding round, and the task it cannot learn
# One row per student: (hours of coding practice per week, mock test score out of 10)
X = [(1.2, 7.4), (9.2, 4.2), (9.0, 4.4), (6.1, 8.8), (2.3, 0.9), (2.1, 0.8), (4.5, 1.6),
     (1.4, 3.3), (4.1, 8.4), (0.6, 6.3), (8.7, 7.1), (1.9, 1.9), (3.8, 0.6), (9.2, 7.4)]
y = [0, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1]       # 1 = cleared the coding round

XOR_X = [(0, 0), (0, 1), (1, 0), (1, 1)]    # the two switches of one hall light (1 = up)
XOR_Y = [0, 1, 1, 0]                        # the light is on when exactly one switch is up

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: One neuron =====
def net(w, b, x):
    # the weighted sum w1*x1 + w2*x2 + ... + b
    return 0.0

def predict(w, b, x):
    # step activation: 1 if net >= 0, else 0
    return 0

def accuracy(w, b, X, y):
    # the share of rows where predict gives the right label
    return 0.0

show('Stage 1  w = [0.5, 0.5], b = -5:', lambda: (predict([0.5, 0.5], -5, (9.2, 4.2)), accuracy([0.5, 0.5], -5, X, y)))

# ===== Stage 2: The perceptron rule =====
def train_perceptron(X, y, lr=0.1, epochs=20):
    # start: w = all zeros (one per feature), b = 0. Each epoch goes through the rows IN ORDER:
    #   o = predict(w, b, x); if o != t: w[i] += lr * (t - o) * x[i] for each i, b += lr * (t - o)
    # count the mistakes of each epoch; stop early after an epoch with 0 mistakes
    # return w, b, mistakes  (mistakes = a list with one count per epoch run)
    return [0.0, 0.0], 0.0, []

show('Stage 2  coding round:', lambda: train_perceptron(X, y))

# ===== Stage 3: The delta rule =====
def train_delta(X, y, lr=0.005, epochs=100):
    # start: w = zeros, b = 0. For each row in order: e = t - net(w, b, x) (no step!),
    #   w[i] += lr * e * x[i], b += lr * e
    # after each epoch: sse = sum of (t - net(w, b, x)) ** 2 over all rows, with the new w and b
    # return w, b, sse_list  (one value per epoch)
    return [0.0, 0.0], 0.0, []

def predict_delta(w, b, x):
    # the delta rule learns a number near 0 or 1: say 1 if net >= 0.5, else 0
    return 0

show('Stage 3  coding round, last SSE:', lambda: train_delta(X, y)[2][-1:])
show('Stage 3  XOR, last SSE:', lambda: train_delta(XOR_X, XOR_Y, 0.1, 100)[2][-1:])

# ===== Stage 4: XOR, and a new feature =====
def add_product(X):
    # give every row a third feature, x1 * x2: (x1, x2) -> (x1, x2, x1 * x2)
    return X

def solve_xor(X, y):
    # train_perceptron on add_product(X) with lr=0.1 and epochs=20; return what it returns
    return [0.0, 0.0, 0.0], 0.0, []

show('Stage 4  XOR without the new feature, mistakes:', lambda: train_perceptron(XOR_X, XOR_Y)[2])
show('Stage 4  XOR with x1 * x2:', lambda: solve_xor(XOR_X, XOR_Y))
`,

  sol: `# Unit IV project: a perceptron for the coding round, and the task it cannot learn
# One row per student: (hours of coding practice per week, mock test score out of 10)
X = [(1.2, 7.4), (9.2, 4.2), (9.0, 4.4), (6.1, 8.8), (2.3, 0.9), (2.1, 0.8), (4.5, 1.6),
     (1.4, 3.3), (4.1, 8.4), (0.6, 6.3), (8.7, 7.1), (1.9, 1.9), (3.8, 0.6), (9.2, 7.4)]
y = [0, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1]       # 1 = cleared the coding round

XOR_X = [(0, 0), (0, 1), (1, 0), (1, 1)]    # the two switches of one hall light (1 = up)
XOR_Y = [0, 1, 1, 0]                        # the light is on when exactly one switch is up

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: One neuron =====
def net(w, b, x):
    return sum(wi * xi for wi, xi in zip(w, x)) + b

def predict(w, b, x):
    return 1 if net(w, b, x) >= 0 else 0

def accuracy(w, b, X, y):
    return sum(predict(w, b, x) == t for x, t in zip(X, y)) / len(y)

show('Stage 1  w = [0.5, 0.5], b = -5:', lambda: (predict([0.5, 0.5], -5, (9.2, 4.2)), accuracy([0.5, 0.5], -5, X, y)))

# ===== Stage 2: The perceptron rule =====
def train_perceptron(X, y, lr=0.1, epochs=20):
    w = [0.0] * len(X[0])
    b = 0.0
    mistakes = []
    for epoch in range(epochs):
        m = 0
        for x, t in zip(X, y):
            o = predict(w, b, x)
            if o != t:
                m += 1
                for i in range(len(w)):
                    w[i] += lr * (t - o) * x[i]
                b += lr * (t - o)
        mistakes.append(m)
        if m == 0:
            break
    return w, b, mistakes

show('Stage 2  coding round:', lambda: train_perceptron(X, y))

# ===== Stage 3: The delta rule =====
def train_delta(X, y, lr=0.005, epochs=100):
    w = [0.0] * len(X[0])
    b = 0.0
    sse = []
    for epoch in range(epochs):
        for x, t in zip(X, y):
            e = t - net(w, b, x)
            for i in range(len(w)):
                w[i] += lr * e * x[i]
            b += lr * e
        sse.append(sum((t - net(w, b, x)) ** 2 for x, t in zip(X, y)))
    return w, b, sse

def predict_delta(w, b, x):
    return 1 if net(w, b, x) >= 0.5 else 0

show('Stage 3  coding round, last SSE:', lambda: train_delta(X, y)[2][-1:])
show('Stage 3  XOR, last SSE:', lambda: train_delta(XOR_X, XOR_Y, 0.1, 100)[2][-1:])

# ===== Stage 4: XOR, and a new feature =====
def add_product(X):
    return [tuple(x) + (x[0] * x[1],) for x in X]

def solve_xor(X, y):
    return train_perceptron(add_product(X), y, 0.1, 20)

show('Stage 4  XOR without the new feature, mistakes:', lambda: train_perceptron(XOR_X, XOR_Y)[2])
show('Stage 4  XOR with x1 * x2:', lambda: solve_xor(XOR_X, XOR_Y))
`,

  prelude: `_k_X = [(1.2, 7.4), (9.2, 4.2), (9.0, 4.4), (6.1, 8.8), (2.3, 0.9), (2.1, 0.8), (4.5, 1.6), (1.4, 3.3), (4.1, 8.4), (0.6, 6.3), (8.7, 7.1), (1.9, 1.9), (3.8, 0.6), (9.2, 7.4)]
_k_y = [0, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1]
_k_HX = [(5.4, 1.6), (3.0, 4.4), (0.7, 5.0), (9.1, 4.4), (8.0, 9.1), (0.7, 0.6), (4.4, 9.1), (4.6, 7.7), (6.5, 0.9), (4.7, 6.3), (1.9, 1.7), (1.2, 3.9), (7.6, 3.6), (5.4, 7.5)]
_k_Hy = [0, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1]
_k_XOR = [(0, 0), (0, 1), (1, 0), (1, 1)]
def _k_net(w, b, x): return sum(p * q for p, q in zip(w, x)) + b
def _k_per(X, y, lr=0.1, ep=20):
    w = [0.0] * len(X[0]); b = 0.0; ms = []
    for _ in range(ep):
        m = 0
        for x, t in zip(X, y):
            o = 1 if _k_net(w, b, x) >= 0 else 0
            if o != t:
                m += 1
                for i in range(len(w)): w[i] += lr * (t - o) * x[i]
                b += lr * (t - o)
        ms.append(m)
        if m == 0: break
    return w, b, ms
def _k_del(X, y, lr=0.005, ep=100):
    w = [0.0] * len(X[0]); b = 0.0; s = []
    for _ in range(ep):
        for x, t in zip(X, y):
            e = t - _k_net(w, b, x)
            for i in range(len(w)): w[i] += lr * e * x[i]
            b += lr * e
        s.append(sum((t - _k_net(w, b, x)) ** 2 for x, t in zip(X, y)))
    return w, b, s
def _k_near(a, b, tol=1e-9):
    try:
        if isinstance(b, (list, tuple)): return len(a) == len(b) and all(_k_near(p, q, tol) for p, q in zip(a, b))
        return abs(a - b) <= tol
    except Exception: return False
def _k_same(got, ref, tol=1e-9):
    try: return _k_near(list(got[0]), ref[0], tol) and _k_near(got[1], ref[1], tol) and list(got[2]) == list(ref[2]) if isinstance(ref[2][0], int) else _k_near(list(got[0]), ref[0], tol) and _k_near(got[1], ref[1], tol) and _k_near(list(got[2]), ref[2], tol)
    except Exception: return False
_k_P, _k_HP = _k_per(_k_X, _k_y), _k_per(_k_HX, _k_Hy)
_k_D, _k_HD = _k_del(_k_X, _k_y), _k_del(_k_HX, _k_Hy)
_k_PX = [tuple(x) + (x[0] * x[1],) for x in _k_XOR]
_k_SX, _k_SN = _k_per(_k_PX, [0, 1, 1, 0]), _k_per(_k_PX, [1, 0, 0, 1])
`,

  stages: [
    { short: 'Neuron', title: ['One neuron', 'Oru neuron'],
      task: [`<p>Write the neuron of Topic 35: <code>net(w, b, x)</code> = w₁x₁ + w₂x₂ + … + b (any number of features), and <code>predict(w, b, x)</code> with the <b>step</b> activation: 1 if net ≥ 0, else 0 (exactly 0 counts as 1). Then <code>accuracy(w, b, X, y)</code>: the share of rows predicted right.</p><p>Try a guess before any learning: w = [0.5, 0.5], b = −5 says "cleared if hours + mock ≥ 10".</p>`,
        `<p>Topic 35-oda neuron-a ezhudhunga: <code>net(w, b, x)</code> = w₁x₁ + w₂x₂ + … + b (evvalavu features venaalum), <b>step</b> activation-oda <code>predict(w, b, x)</code>: net ≥ 0 na 1, illana 0 (exact-aa 0 na 1). Appuram <code>accuracy(w, b, X, y)</code>: sariyaa predict aana rows-oda share.</p><p>Learning-ku munnaadi oru guess try pannunga: w = [0.5, 0.5], b = −5 na "hours + mock ≥ 10 aanaa clear".</p>`],
      tests: [['net([2, -1], 0.5, (3, 4)) = 2.5, and it works with 3 features', 'abs(net([2, -1], 0.5, (3, 4)) - 2.5) < 1e-9 and abs(net([1, 1, 1], 0, (1, 2, 3)) - 6) < 1e-9'],
        ['predict: net exactly 0 → 1, below 0 → 0', 'predict([1, 1], -2, (1, 1)) == 1 and predict([1, 1], -2, (0.5, 1)) == 0'],
        ['accuracy of the guess w = [0.5, 0.5], b = -5 on your 14 students → 1.0', 'abs(accuracy([0.5, 0.5], -5, list(_k_X), list(_k_y)) - 1.0) < 1e-9 and abs(accuracy([1, 0], -5, list(_k_X), list(_k_y)) - sum((1 if x[0] >= 5 else 0) == t for x, t in zip(_k_X, _k_y)) / 14) < 1e-9']],
      hint: ['net: return sum(wi * xi for wi, xi in zip(w, x)) + b. predict: return 1 if net(w, b, x) >= 0 else 0.', 'net: return sum(wi * xi for wi, xi in zip(w, x)) + b. predict: return 1 if net(w, b, x) >= 0 else 0.'] },

    { short: 'Perceptron', title: ['The perceptron rule', 'Perceptron rule'],
      task: [`<p>Write <code>train_perceptron(X, y, lr=0.1, epochs=20)</code> (Topic 38). Start with <code>w</code> = zeros (one per feature) and <code>b = 0</code>. Each epoch goes through the rows <b>in order</b>: o = predict(w, b, x); only when o ≠ t, move <code>w[i] += lr · (t − o) · x[i]</code> and <code>b += lr · (t − o)</code>.</p><p>Count the mistakes of each epoch and stop early after an epoch with 0 mistakes. Return <code>w, b, mistakes</code>, where mistakes has one count per epoch that ran. On your students it should stop after 6 epochs.</p>`,
        `<p><code>train_perceptron(X, y, lr=0.1, epochs=20)</code> ezhudhunga (Topic 38). <code>w</code> = zeros (feature-kku onnu), <code>b = 0</code>-la start. Ovvoru epoch-um rows-a <b>order-la</b> pogum: o = predict(w, b, x); o ≠ t aanaa mattum <code>w[i] += lr · (t − o) · x[i]</code>, <code>b += lr · (t − o)</code>.</p><p>Ovvoru epoch-oda mistakes-a count panni, 0 mistakes epoch-ku appuram seekiram nirutthunga. <code>w, b, mistakes</code> return pannunga; mistakes-la odina ovvoru epoch-kkum oru count. Unga students-la 6 epochs-la nikkanum.</p>`],
      tests: [['AND gate: w = [0.2, 0.1], b = -0.2, mistakes [2, 3, 3, 0]', '_k_same(train_perceptron([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], 0.1, 20), _k_per([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1]))'],
        ['your students: mistakes 10, 10, 7, 7, 5, 0, then it stops; w ≈ [0.27, 0.12], b ≈ -1.7', '_k_same(train_perceptron(list(_k_X), list(_k_y), 0.1, 20), _k_P)'],
        ['14 hidden students: the same w, b and mistakes as the reference', '_k_same(train_perceptron(list(_k_HX), list(_k_Hy), 0.1, 20), _k_HP)']],
      hint: ['Inside for epoch in range(epochs): m = 0; for x, t in zip(X, y): o = predict(w, b, x); if o != t: m += 1, update every w[i] and b. After the rows: mistakes.append(m); if m == 0: break.', 'for epoch in range(epochs) kulla: m = 0; for x, t in zip(X, y): o = predict(w, b, x); o != t aanaa: m += 1, ovvoru w[i]-um b-um update. Rows-ku appuram: mistakes.append(m); m == 0 aanaa break.'] },

    { short: 'Delta rule', title: ['The delta rule', 'Delta rule'],
      task: [`<p>The perceptron only moves on a mistake. The <b>delta rule</b> (Widrow–Hoff, Topic 40) moves on every row, by how far the plain weighted sum is from the target. Write <code>train_delta(X, y, lr=0.005, epochs=100)</code>: zeros to start; for each row in order, <code>e = t − net(w, b, x)</code> (no step), then <code>w[i] += lr · e · x[i]</code> and <code>b += lr · e</code>. After each epoch, append the SSE = Σ (t − net(w, b, x))² over all rows with the new weights. Return <code>w, b, sse</code>.</p><p>And <code>predict_delta(w, b, x)</code>: 1 if net ≥ 0.5, else 0, since the targets are 0 and 1. Press Run: the SSE on XOR stays near 1.</p>`,
        `<p>Perceptron mistake-la mattum dhaan nagarum. <b>Delta rule</b> (Widrow–Hoff, Topic 40) ovvoru row-layum nagarum, plain weighted sum target-la irundhu evvalavu dhooram nu. <code>train_delta(X, y, lr=0.005, epochs=100)</code> ezhudhunga: zeros-la start; ovvoru row-kkum order-la, <code>e = t − net(w, b, x)</code> (step illa), appuram <code>w[i] += lr · e · x[i]</code>, <code>b += lr · e</code>. Ovvoru epoch-ku appuram, pudhu weights-oda ella rows mela SSE = Σ (t − net(w, b, x))² append pannunga. <code>w, b, sse</code> return.</p><p><code>predict_delta(w, b, x)</code>-um: targets 0, 1 na, net ≥ 0.5 aanaa 1, illana 0. Run press pannunga: XOR-la SSE 1 pakkathulaye nikkum.</p>`],
      tests: [['one epoch by hand: X = [(1, 0), (0, 1)], y = [1, 0], lr = 0.5 → w = [0.5, -0.25], b = 0.25, SSE [0.0625]', '_k_same(train_delta([(1, 0), (0, 1)], [1, 0], 0.5, 1), ([0.5, -0.25], 0.25, [0.0625]))'],
        ['your students: w, b and all 100 SSE values match the reference (the SSE falls from 0.913 to 0.394)', '_k_same(train_delta(list(_k_X), list(_k_y), 0.005, 100), _k_D, 1e-7)'],
        ['hidden students: the same, and predict_delta gets every student right', '_k_same(train_delta(list(_k_HX), list(_k_Hy), 0.005, 100), _k_HD, 1e-7) and all(predict_delta(_k_HD[0], _k_HD[1], x) == t for x, t in zip(_k_HX, _k_Hy)) and predict_delta([1], -0.5, (1,)) == 1']],
      hint: ['for epoch in range(epochs): for x, t in zip(X, y): e = t - net(w, b, x); for i in range(len(w)): w[i] += lr * e * x[i]; then b += lr * e. After the rows: sse.append(sum((t - net(w, b, x)) ** 2 for x, t in zip(X, y))).', 'for epoch in range(epochs): for x, t in zip(X, y): e = t - net(w, b, x); for i in range(len(w)): w[i] += lr * e * x[i]; appuram b += lr * e. Rows-ku appuram: sse.append(sum((t - net(w, b, x)) ** 2 for x, t in zip(X, y))).'] },

    { short: 'XOR', title: ['XOR, and a new feature', 'XOR, oru pudhu feature'],
      task: [`<p>Press Run and look at "XOR without the new feature": the perceptron makes mistakes in all 20 epochs. No straight line can put (0, 1) and (1, 0) on one side and (0, 0) and (1, 1) on the other (Topic 41).</p><p>Give the neuron a third input that mixes the two: write <code>add_product(X)</code>, turning each (x₁, x₂) into (x₁, x₂, x₁·x₂). Then <code>solve_xor(X, y)</code>: <code>train_perceptron(add_product(X), y, 0.1, 20)</code>. In three dimensions a flat plane can split XOR, so the perceptron reaches 0 mistakes.</p>`,
        `<p>Run press panni "XOR without the new feature" paarunga: perceptron 20 epochs-layum mistakes pannudhu. (0, 1), (1, 0)-a oru pakkamum (0, 0), (1, 1)-a innoru pakkamum vekka endha straight line-aalum mudiyaadhu (Topic 41).</p><p>Neuron-ku rendaiyum kalakkura moonaavadhu input kudunga: <code>add_product(X)</code> ezhudhunga, ovvoru (x₁, x₂)-um (x₁, x₂, x₁·x₂) aaganum. Appuram <code>solve_xor(X, y)</code>: <code>train_perceptron(add_product(X), y, 0.1, 20)</code>. Moonu dimensions-la oru flat plane XOR-a pirikkum, so perceptron 0 mistakes-ku varum.</p>`],
      tests: [['add_product([(0, 1), (2, 3)]) → [(0, 1, 0), (2, 3, 6)]', '[tuple(r) for r in add_product([(0, 1), (2, 3)])] == [(0, 1, 0), (2, 3, 6)]'],
        ['XOR with x₁·x₂: 0 mistakes after 8 epochs, w ≈ [0.1, 0.1, -0.3], b = -0.1', '_k_same(solve_xor(list(_k_XOR), [0, 1, 1, 0]), _k_SX)'],
        ['without the new feature the perceptron never reaches 0 mistakes in 20 epochs', '(lambda m: len(m) == 20 and min(m) > 0)(list(train_perceptron(list(_k_XOR), [0, 1, 1, 0], 0.1, 20)[2]))'],
        ['hidden task XNOR (on when both switches match): solved too, like the reference', '_k_same(solve_xor(list(_k_XOR), [1, 0, 0, 1]), _k_SN)']],
      hint: ['add_product: return [tuple(x) + (x[0] * x[1],) for x in X]. solve_xor: return train_perceptron(add_product(X), y, 0.1, 20).', 'add_product: return [tuple(x) + (x[0] * x[1],) for x in X]. solve_xor: return train_perceptron(add_product(X), y, 0.1, 20).'] },
  ],

  quiz: [
    { q: ['On the coding-round data the perceptron stopped changing after 6 epochs, but the delta rule kept changing w and b for all 100 epochs. Why?', 'Coding-round data-la perceptron 6 epochs-ku appuram maaradhu nindhudichu, aanaa delta rule 100 epochs-um w, b-a maathikitte irundhuchu. Yen?'],
      opts: [['The delta rule has a bug: it should stop too.', 'Delta rule-la bug: adhuvum nikkanum.'],
        ['The perceptron moves only on a mistake; the delta rule moves whenever the weighted sum is not exactly the target, so it keeps shrinking the squared error.', 'Perceptron mistake-la mattum nagarum; weighted sum exact-aa target illaadha varaikkum delta rule nagarum, so squared error-a kuraichukitte irukkum.'],
        ['The learning rate of the perceptron became 0.', 'Perceptron-oda learning rate 0 aayiduchu.']],
      ans: 1, why: ['After epoch 6 every student is on the right side, so (t − o) = 0 and nothing moves. The delta rule\'s error t − net is almost never exactly 0, so it settles slowly towards the least-squares line instead.', 'Epoch 6-ku appuram ella students-um sariyaana pakkam, so (t − o) = 0, edhuvum nagaradhu. Delta rule-oda error t − net eppavume exact-aa 0 aagaadhu, so adhu medhuvaa least-squares line pakkam settle aagum.'] },
    { q: ['Why can no single perceptron learn XOR on (x₁, x₂)?', 'Yen endha single perceptron-um (x₁, x₂)-la XOR-a kathukka mudiyaadhu?'],
      opts: [['Its boundary is one straight line, and no line puts (0, 1), (1, 0) on one side and (0, 0), (1, 1) on the other.', 'Adhoda boundary ore straight line, (0, 1), (1, 0)-a oru pakkamum (0, 0), (1, 1)-a innoru pakkamum vekka endha line-aalum mudiyaadhu.'],
        ['20 epochs are too few; 1000 epochs would solve it.', '20 epochs podhaadhu; 1000 epochs-la solve aagum.'],
        ['The learning rate 0.1 is too large.', 'Learning rate 0.1 romba perusu.']],
      ans: 0, why: ['XOR is not linearly separable, so the perceptron convergence theorem does not apply: it cycles forever, whatever the epochs or the learning rate. The delta rule gives its best line instead, about 0.5 everywhere.', 'XOR linearly separable illa, so perceptron convergence theorem apply aagaadhu: evvalavu epochs, endha learning rate-aa irundhaalum suthikitte irukkum. Delta rule adhoda best line-a kudukkum, ellaa idathilayum sumaar 0.5.'] },
    { q: ['The feature x₁·x₂ let one perceptron solve XOR. What does that point to?', 'x₁·x₂ feature oru perceptron-ai XOR solve panna vechudhu. Adhu edha kaattudhu?'],
      opts: [['XOR was never a hard problem.', 'XOR eppavume kashtamaana problem illa.'],
        ['Every problem needs exactly one extra feature.', 'Ovvoru problem-kkum exact-aa oru extra feature venum.'],
        ['The right new features make a curved boundary possible; a hidden layer of neurons can learn such features by itself, which is the multi-layer network of Unit V.', 'Sariyaana pudhu features curved boundary-a saathiyam aakkum; hidden layer neurons andha maadhiri features-a thaane kathukkum, adhu dhaan Unit V-oda multi-layer network.']],
      ans: 2, why: ['Here you designed x₁·x₂ by hand. A hidden unit computing, say, "x₁ AND x₂" does the same job, and backpropagation (Unit V) finds such units from data.', 'Inga neenga x₁·x₂-a kaiyaala design panneenga. "x₁ AND x₂" kanakkidura oru hidden unit adhe velaiya pannum, backpropagation (Unit V) data-la irundhu andha units-a kandupidikkum.'] },
  ],

  done: ['You trained one neuron two ways and found its limit. The coding-round line the perceptron learned is roughly 0.27 × hours + 0.12 × mock ≥ 1.7: practice hours count about twice as much as the mock score in these 14 students. XOR needed a new feature, and Unit V lets the network learn such features itself.', 'Oru neuron-a rendu vazhila train panni adhoda limit-a kandupidichcheenga. Perceptron kathukitta coding-round line sumaar 0.27 × hours + 0.12 × mock ≥ 1.7: indha 14 students-la practice hours mock score-a vida rendu madangu mukkiyam. XOR-ku oru pudhu feature thevaippattuchu; Unit V-la network andha features-a thaane kathukkum.'],

  alerts: [
    { code: /net\([^)]*\)\s*>\s*0\b(?!\.)/, en: 'The step gives 1 when net is <b>≥ 0</b>: write <code>&gt;= 0</code>, so a net of exactly 0 counts as 1.', tg: 'Net <b>≥ 0</b> aanaa step 1 kudukkum: <code>&gt;= 0</code> ezhudhunga, exact-aa 0 net 1-aa count aagum.' },
    { code: /def train_delta\((?:(?!\ndef )[\s\S])*?predict\(w, b, x\)/, en: 'The delta rule uses the plain weighted sum: <code>e = t - net(w, b, x)</code>, not the step output <code>predict(...)</code> (that would be the perceptron rule).', tg: 'Delta rule plain weighted sum use pannum: <code>e = t - net(w, b, x)</code>, step output <code>predict(...)</code> illa (adhu perceptron rule).' },
    { code: /def train_perceptron\((?:(?!\ndef |break)[\s\S])*mistakes\.append(?:(?!\ndef |break)[\s\S])*\ndef /, en: 'Stop early: after an epoch with 0 mistakes, <code>break</code> out of the epoch loop.', tg: 'Seekiram nirutthunga: 0 mistakes epoch-ku appuram epoch loop-la irundhu <code>break</code>.' },
  ],

  wrongs: [
    [1, `# ===== Stage 1: One neuron =====
def net(w, b, x):
    return sum(wi * xi for wi, xi in zip(w, x)) + b

def predict(w, b, x):
    return 1 if net(w, b, x) > 0 else 0

def accuracy(w, b, X, y):
    return sum(predict(w, b, x) == t for x, t in zip(X, y)) / len(y)
`],
    [2, `# ===== Stage 2: The perceptron rule =====
def train_perceptron(X, y, lr=0.1, epochs=20):
    w = [0.0] * len(X[0])
    b = 0.0
    mistakes = []
    for epoch in range(epochs):
        m = 0
        for x, t in zip(X, y):
            o = predict(w, b, x)
            if o != t:
                m += 1
                for i in range(len(w)):
                    w[i] += lr * (t - o) * x[i]
                b += lr * (t - o)
        mistakes.append(m)
    return w, b, mistakes
`],
    [2, `# ===== Stage 2: The perceptron rule =====
def train_perceptron(X, y, lr=0.1, epochs=20):
    w = [0.0] * len(X[0])
    b = 0.0
    mistakes = []
    for epoch in range(epochs):
        m = 0
        for x, t in zip(X, y):
            o = predict(w, b, x)
            if o != t:
                m += 1
                for i in range(len(w)):
                    w[i] += lr * (t - o) * x[i]
                b += lr
        mistakes.append(m)
        if m == 0:
            break
    return w, b, mistakes
`],
    [3, `# ===== Stage 3: The delta rule =====
def train_delta(X, y, lr=0.005, epochs=100):
    w = [0.0] * len(X[0])
    b = 0.0
    sse = []
    for epoch in range(epochs):
        for x, t in zip(X, y):
            e = t - predict(w, b, x)
            for i in range(len(w)):
                w[i] += lr * e * x[i]
            b += lr * e
        sse.append(sum((t - net(w, b, x)) ** 2 for x, t in zip(X, y)))
    return w, b, sse

def predict_delta(w, b, x):
    return 1 if net(w, b, x) >= 0.5 else 0
`],
    [3, `# ===== Stage 3: The delta rule =====
def train_delta(X, y, lr=0.005, epochs=100):
    w = [0.0] * len(X[0])
    b = 0.0
    sse = []
    for epoch in range(epochs):
        gw = [0.0] * len(w)
        gb = 0.0
        for x, t in zip(X, y):
            e = t - net(w, b, x)
            for i in range(len(w)):
                gw[i] += lr * e * x[i]
            gb += lr * e
        w = [wi + g for wi, g in zip(w, gw)]
        b += gb
        sse.append(sum((t - net(w, b, x)) ** 2 for x, t in zip(X, y)))
    return w, b, sse

def predict_delta(w, b, x):
    return 1 if net(w, b, x) >= 0.5 else 0
`],
    [4, `# ===== Stage 4: XOR, and a new feature =====
def add_product(X):
    return [tuple(x) + (x[0] + x[1],) for x in X]

def solve_xor(X, y):
    return train_perceptron(add_product(X), y, 0.1, 20)
`],
  ],
});
