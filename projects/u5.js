/* 📦 Unit V project: a 2-6-1 neural network with backprop from scratch, and early stopping (opens after Topic 48).
   Format: docs/AUTHORING.md section 9. Data: 60 rooms (temperature, humidity → comfortable), 12% of the labels flipped as noise,
   so long training overfits: early stopping picks epoch 45 (test accuracy 0.733) while 400 epochs give 0.533.
   Hidden checks: another 60 rooms with other starting weights, finite-difference gradients, and patience 5. */
PROJECTS.push({
  id: 'u5',
  title: ['A neural network from scratch, with early stopping', 'Scratch-la oru neural network, early stopping-oda'],
  sub: ['Forward pass, cross-entropy, backpropagation, training, and knowing when to stop.', 'Forward pass, cross-entropy, backpropagation, training, eppo nirutthanum nu theriyradhu.'],
  story: [`<p>A hostel wants its fans and coolers to switch on by themselves. For 60 past readings it has the <b>temperature</b> (°C), the <b>humidity</b> (%) and whether the students said the room was <b>comfortable</b>. Comfortable is a patch in the middle (not too hot, not too cold, not too damp), so one straight line cannot separate it: you need a hidden layer (Topics 42 and 43).</p>
<p>You will write a 2-6-1 network with NumPy: the forward pass, the cross-entropy loss (Topic 44), backpropagation (Topics 45 and 46) and per-room gradient descent. Some answers in the data are noisy, so a network trained too long learns the noise. You will add <b>early stopping</b> (Topic 48): watch the loss on 15 validation rooms and keep the weights from the epoch where it was lowest.</p>`,
    `<p>Oru hostel-ku fans, coolers thaane on aaganum. 60 pazhaya readings-ku <b>temperature</b> (°C), <b>humidity</b> (%), room <b>comfortable</b>-aa nu students sonnadhu irukku. Comfortable naduvula oru patch (romba soodu illa, romba kulir illa, romba eeram illa), so ore straight line-aal adha pirikka mudiyaadhu: hidden layer venum (Topics 42, 43).</p>
<p>NumPy-la oru 2-6-1 network ezhudhuveenga: forward pass, cross-entropy loss (Topic 44), backpropagation (Topics 45, 46), room-wise gradient descent. Data-la sila answers noisy, so romba neram train panna network noise-a kathukkum. <b>Early stopping</b> (Topic 48) serppeenga: 15 validation rooms-oda loss-a paathu, adhu kammiyaa irundha epoch-oda weights-a vechukkuveenga.</p>`],
  table: `<table class="t mini"><tr><th>temperature °C</th><th>humidity %</th><th>comfortable?</th></tr><tr><td>23.2</td><td>39</td><td>0</td></tr><tr><td>18.9</td><td>60</td><td>1</td></tr><tr><td>24.9</td><td>34</td><td>1</td></tr><tr><td>24.8</td><td>80</td><td>0</td></tr><tr><td colspan="3">… 60 rooms in the file below (30 train, 15 validation, 15 test)</td></tr></table>`,
  limit: 45000,

  starter: `# Unit V project: a small neural network with backprop, and early stopping
# Is the room comfortable? One row per reading: (temperature in °C, humidity in %)
import copy
import numpy as np

rooms = [
    (23.2, 39), (19.2, 62), (18.9, 60), (24.9, 34), (24.8, 80), (21.6, 68),
    (27.2, 54), (18.7, 82), (20.3, 37), (31.1, 41), (28.2, 52), (19.0, 34),
    (28.9, 56), (27.4, 57), (30.7, 72), (27.2, 62), (29.7, 47), (19.9, 55),
    (20.4, 59), (28.7, 76), (32.0, 49), (27.5, 65), (31.4, 87), (28.6, 34),
    (28.4, 90), (22.6, 53), (18.4, 58), (19.9, 34), (20.1, 45), (31.9, 35),
    (26.8, 83), (31.8, 47), (23.7, 83), (20.4, 41), (21.7, 59), (22.2, 30),
    (23.9, 64), (29.0, 61), (28.8, 33), (30.5, 82), (24.3, 54), (28.1, 34),
    (21.3, 40), (18.8, 30), (19.6, 52), (32.0, 67), (22.0, 51), (20.0, 81),
    (25.5, 59), (19.6, 51), (31.3, 40), (33.2, 62), (26.7, 32), (33.7, 82),
    (22.2, 52), (30.4, 62), (23.3, 43), (33.8, 81), (31.1, 74), (26.3, 51),
]
comfy = [0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0,
         0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0]

# scale both inputs to about -2 ... 2, so the sigmoids are not flat at the start
X = [((t - 26) / 4, (h - 60) / 15) for t, h in rooms]
X_train, y_train = X[:30], comfy[:30]
X_val, y_val = X[30:45], comfy[30:45]       # decides when to stop
X_test, y_test = X[45:], comfy[45:]         # used once, at the very end

start = {                                   # a 2-6-1 network: 6 hidden sigmoid units
    'W1': np.array([[0.91, 0.9], [-0.89, -0.83], [0.67, 0.47], [0.34, -0.38], [0.21, 0.21], [0.16, -0.68]]),
    'b1': np.array([-0.07, -0.11, 0.22, 0.49, 0.45, 0.04]),
    'W2': np.array([-0.11, -0.46, -0.93, -0.95, -0.07, -0.36]),
    'b2': 0.0,
}

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: The forward pass =====
def forward(P, x):
    # h = sigmoid(W1 @ x + b1)   (6 hidden values)
    # p = sigmoid(W2 @ h + b2)   (one number: the chance the room is comfortable)
    # return h, p
    return np.zeros(len(P['b1'])), 0.5

show('Stage 1  first training room (h, p):', lambda: [np.round(v, 3).tolist() for v in forward(start, np.array(X_train[0]))])

# ===== Stage 2: Loss and accuracy =====
def bce(y, p):
    # binary cross-entropy: -(y * log(p) + (1 - y) * log(1 - p)), natural log (np.log)
    return 0.0

def mean_loss(P, X, Y):
    # the average bce over the rows, with p from forward
    return 0.0

def accuracy(P, X, Y):
    # the share of rows where (1 if p >= 0.5 else 0) equals the label
    return 0.0

show('Stage 2  start: loss, accuracy:', lambda: (round(float(mean_loss(start, X_train, y_train)), 3), round(accuracy(start, X_train, y_train), 3)))

# ===== Stage 3: Backpropagation for one room =====
def backprop(P, x, y):
    # x = np.array(x); h, p = forward(P, x)
    # output error  d2 = p - y          (cross-entropy with a sigmoid output)
    # hidden errors d1 = d2 * W2 * h * (1 - h)
    # return {'W1': outer(d1, x), 'b1': d1, 'W2': d2 * h, 'b2': d2}
    return {'W1': P['W1'] * 0, 'b1': P['b1'] * 0, 'W2': P['W2'] * 0, 'b2': 0.0}

show('Stage 3  gradients for the first room:', lambda: {k: np.round(v, 4).tolist() for k, v in backprop(start, X_train[0], y_train[0]).items()})

# ===== Stage 4: Training =====
def train_epoch(P, X, Y, lr):
    # work on a copy (copy.deepcopy), so the weights passed in do not change
    # for each row IN ORDER: g = backprop(P, x, y), then P[k] = P[k] - lr * g[k] for every k
    # return the new weights
    return P

def train(P, X, Y, lr, epochs):
    # run train_epoch again and again; after each epoch append mean_loss on X, Y
    # return the final weights and the list of losses
    return P, []

show('Stage 4  training loss at epochs 1, 11, 21, 31, 41:', lambda: [round(float(l), 3) for l in train(start, X_train, y_train, 0.5, 50)[1][::10]])

# ===== Stage 5: Early stopping =====
def train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience):
    # best = infinity. For epoch = 1, 2, ..., max_epochs: one train_epoch, then the
    # validation loss. Lower than the best? keep a COPY of the weights, remember the
    # epoch, wait = 0. Otherwise wait += 1, and stop when wait reaches patience.
    # return best_weights, best_epoch, val_losses (one per epoch run)
    return P, 0, []

def report():
    best, best_epoch, val = train_early(start, X_train, y_train, X_val, y_val, 0.5, 400, 30)
    full = train(start, X_train, y_train, 0.5, 400)[0]
    return {'best epoch': best_epoch, 'epochs run': len(val),
            'test accuracy, early stopping': accuracy(best, X_test, y_test),
            'test accuracy, 400 epochs': accuracy(full, X_test, y_test)}

show('Stage 5 ', report)
`,

  sol: `# Unit V project: a small neural network with backprop, and early stopping
# Is the room comfortable? One row per reading: (temperature in °C, humidity in %)
import copy
import numpy as np

rooms = [
    (23.2, 39), (19.2, 62), (18.9, 60), (24.9, 34), (24.8, 80), (21.6, 68),
    (27.2, 54), (18.7, 82), (20.3, 37), (31.1, 41), (28.2, 52), (19.0, 34),
    (28.9, 56), (27.4, 57), (30.7, 72), (27.2, 62), (29.7, 47), (19.9, 55),
    (20.4, 59), (28.7, 76), (32.0, 49), (27.5, 65), (31.4, 87), (28.6, 34),
    (28.4, 90), (22.6, 53), (18.4, 58), (19.9, 34), (20.1, 45), (31.9, 35),
    (26.8, 83), (31.8, 47), (23.7, 83), (20.4, 41), (21.7, 59), (22.2, 30),
    (23.9, 64), (29.0, 61), (28.8, 33), (30.5, 82), (24.3, 54), (28.1, 34),
    (21.3, 40), (18.8, 30), (19.6, 52), (32.0, 67), (22.0, 51), (20.0, 81),
    (25.5, 59), (19.6, 51), (31.3, 40), (33.2, 62), (26.7, 32), (33.7, 82),
    (22.2, 52), (30.4, 62), (23.3, 43), (33.8, 81), (31.1, 74), (26.3, 51),
]
comfy = [0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0,
         0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0]

# scale both inputs to about -2 ... 2, so the sigmoids are not flat at the start
X = [((t - 26) / 4, (h - 60) / 15) for t, h in rooms]
X_train, y_train = X[:30], comfy[:30]
X_val, y_val = X[30:45], comfy[30:45]       # decides when to stop
X_test, y_test = X[45:], comfy[45:]         # used once, at the very end

start = {                                   # a 2-6-1 network: 6 hidden sigmoid units
    'W1': np.array([[0.91, 0.9], [-0.89, -0.83], [0.67, 0.47], [0.34, -0.38], [0.21, 0.21], [0.16, -0.68]]),
    'b1': np.array([-0.07, -0.11, 0.22, 0.49, 0.45, 0.04]),
    'W2': np.array([-0.11, -0.46, -0.93, -0.95, -0.07, -0.36]),
    'b2': 0.0,
}

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: The forward pass =====
def forward(P, x):
    h = sigmoid(P['W1'] @ x + P['b1'])
    p = sigmoid(P['W2'] @ h + P['b2'])
    return h, p

show('Stage 1  first training room (h, p):', lambda: [np.round(v, 3).tolist() for v in forward(start, np.array(X_train[0]))])

# ===== Stage 2: Loss and accuracy =====
def bce(y, p):
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))

def mean_loss(P, X, Y):
    return sum(bce(y, forward(P, np.array(x))[1]) for x, y in zip(X, Y)) / len(Y)

def accuracy(P, X, Y):
    return sum((1 if forward(P, np.array(x))[1] >= 0.5 else 0) == y for x, y in zip(X, Y)) / len(Y)

show('Stage 2  start: loss, accuracy:', lambda: (round(float(mean_loss(start, X_train, y_train)), 3), round(accuracy(start, X_train, y_train), 3)))

# ===== Stage 3: Backpropagation for one room =====
def backprop(P, x, y):
    x = np.array(x)
    h, p = forward(P, x)
    d2 = p - y
    d1 = d2 * P['W2'] * h * (1 - h)
    return {'W1': np.outer(d1, x), 'b1': d1, 'W2': d2 * h, 'b2': d2}

show('Stage 3  gradients for the first room:', lambda: {k: np.round(v, 4).tolist() for k, v in backprop(start, X_train[0], y_train[0]).items()})

# ===== Stage 4: Training =====
def train_epoch(P, X, Y, lr):
    P = copy.deepcopy(P)
    for x, y in zip(X, Y):
        g = backprop(P, x, y)
        for k in P:
            P[k] = P[k] - lr * g[k]
    return P

def train(P, X, Y, lr, epochs):
    losses = []
    for epoch in range(epochs):
        P = train_epoch(P, X, Y, lr)
        losses.append(mean_loss(P, X, Y))
    return P, losses

show('Stage 4  training loss at epochs 1, 11, 21, 31, 41:', lambda: [round(float(l), 3) for l in train(start, X_train, y_train, 0.5, 50)[1][::10]])

# ===== Stage 5: Early stopping =====
def train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience):
    best_loss, best, best_epoch, wait = float('inf'), None, 0, 0
    val = []
    for epoch in range(1, max_epochs + 1):
        P = train_epoch(P, X_tr, y_tr, lr)
        loss = mean_loss(P, X_va, y_va)
        val.append(loss)
        if loss < best_loss:
            best_loss, best, best_epoch, wait = loss, copy.deepcopy(P), epoch, 0
        else:
            wait += 1
            if wait == patience:
                break
    return best, best_epoch, val

def report():
    best, best_epoch, val = train_early(start, X_train, y_train, X_val, y_val, 0.5, 400, 30)
    full = train(start, X_train, y_train, 0.5, 400)[0]
    return {'best epoch': best_epoch, 'epochs run': len(val),
            'test accuracy, early stopping': accuracy(best, X_test, y_test),
            'test accuracy, 400 epochs': accuracy(full, X_test, y_test)}

show('Stage 5 ', report)
`,

  prelude: `import copy as _k_cp
import numpy as _k_np
_k_R = [(23.2, 39), (19.2, 62), (18.9, 60), (24.9, 34), (24.8, 80), (21.6, 68), (27.2, 54), (18.7, 82), (20.3, 37), (31.1, 41), (28.2, 52), (19.0, 34),
 (28.9, 56), (27.4, 57), (30.7, 72), (27.2, 62), (29.7, 47), (19.9, 55), (20.4, 59), (28.7, 76), (32.0, 49), (27.5, 65), (31.4, 87), (28.6, 34),
 (28.4, 90), (22.6, 53), (18.4, 58), (19.9, 34), (20.1, 45), (31.9, 35), (26.8, 83), (31.8, 47), (23.7, 83), (20.4, 41), (21.7, 59), (22.2, 30),
 (23.9, 64), (29.0, 61), (28.8, 33), (30.5, 82), (24.3, 54), (28.1, 34), (21.3, 40), (18.8, 30), (19.6, 52), (32.0, 67), (22.0, 51), (20.0, 81),
 (25.5, 59), (19.6, 51), (31.3, 40), (33.2, 62), (26.7, 32), (33.7, 82), (22.2, 52), (30.4, 62), (23.3, 43), (33.8, 81), (31.1, 74), (26.3, 51)]
_k_Yr = [0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0]
_k_HR = [(20.9, 70), (21.2, 59), (25.7, 57), (22.1, 72), (28.8, 77), (33.1, 44), (29.8, 65), (28.8, 82), (21.5, 48), (33.6, 43), (26.6, 66), (31.2, 66),
 (19.8, 59), (20.3, 71), (20.6, 42), (25.0, 54), (19.6, 72), (26.5, 50), (31.2, 63), (20.4, 39), (28.4, 63), (32.6, 68), (31.1, 71), (33.8, 38),
 (32.1, 59), (20.9, 55), (24.4, 72), (23.4, 81), (20.0, 90), (18.3, 64), (20.6, 74), (24.8, 61), (25.3, 36), (30.3, 55), (27.8, 58), (32.0, 84),
 (20.8, 77), (29.7, 48), (31.2, 86), (29.8, 88), (32.9, 46), (31.4, 72), (20.1, 48), (19.0, 50), (33.0, 73), (24.5, 61), (33.9, 31), (30.8, 33),
 (22.4, 43), (20.2, 71), (19.7, 81), (22.2, 80), (26.5, 35), (32.0, 83), (20.6, 89), (23.8, 62), (26.5, 84), (31.7, 71), (18.3, 69), (21.0, 90)]
_k_HY = [0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1]
def _k_sc(R): return [((t - 26) / 4, (h - 60) / 15) for t, h in R]
_k_X, _k_HX = _k_sc(_k_R), _k_sc(_k_HR)
def _k_P0(): return {'W1': _k_np.array([[0.91, 0.9], [-0.89, -0.83], [0.67, 0.47], [0.34, -0.38], [0.21, 0.21], [0.16, -0.68]]), 'b1': _k_np.array([-0.07, -0.11, 0.22, 0.49, 0.45, 0.04]), 'W2': _k_np.array([-0.11, -0.46, -0.93, -0.95, -0.07, -0.36]), 'b2': 0.0}
def _k_HP0(): return {'W1': _k_np.array([[-0.52, 0.09], [-0.26, 0.21], [0.25, -0.87], [-0.97, 0.67], [-0.48, -0.53], [0.99, -0.06]]), 'b1': _k_np.array([0.34, -0.02, 0.14, -0.35, 0.13, 0.37]), 'W2': _k_np.array([0.05, 0.48, 0.34, -0.87, 0.52, 0.18]), 'b2': 0.0}
def _k_sig(z): return 1 / (1 + _k_np.exp(-z))
def _k_fw(P, x):
    h = _k_sig(P['W1'] @ _k_np.array(x) + P['b1'])
    return h, _k_sig(P['W2'] @ h + P['b2'])
def _k_bce(y, p): return -(y * _k_np.log(p) + (1 - y) * _k_np.log(1 - p))
def _k_ml(P, X, Y): return sum(_k_bce(y, _k_fw(P, x)[1]) for x, y in zip(X, Y)) / len(Y)
def _k_acc(P, X, Y): return sum((1 if _k_fw(P, x)[1] >= 0.5 else 0) == y for x, y in zip(X, Y)) / len(Y)
def _k_bp(P, x, y):
    x = _k_np.array(x); h, p = _k_fw(P, x); d2 = p - y; d1 = d2 * P['W2'] * h * (1 - h)
    return {'W1': _k_np.outer(d1, x), 'b1': d1, 'W2': d2 * h, 'b2': d2}
def _k_fd(P, x, y, eps=1e-6):
    out = {}
    for k in P:
        a = _k_np.array(P[k], dtype=float); g = _k_np.zeros_like(a)
        for i in _k_np.ndindex(a.shape):
            hi = _k_cp.deepcopy(P); lo = _k_cp.deepcopy(P)
            ah = _k_np.array(a); ah[i] += eps; al = _k_np.array(a); al[i] -= eps
            hi[k] = ah if a.shape else float(ah); lo[k] = al if a.shape else float(al)
            g[i] = (_k_bce(y, _k_fw(hi, x)[1]) - _k_bce(y, _k_fw(lo, x)[1])) / (2 * eps)
        out[k] = g if a.shape else float(g)
    return out
def _k_ep(P, X, Y, lr):
    P = _k_cp.deepcopy(P)
    for x, y in zip(X, Y):
        g = _k_bp(P, x, y)
        for k in P: P[k] = P[k] - lr * g[k]
    return P
def _k_tr(P, X, Y, lr, n):
    ls = []
    for _ in range(n): P = _k_ep(P, X, Y, lr); ls.append(_k_ml(P, X, Y))
    return P, ls
def _k_es(P, Xt, Yt, Xv, Yv, lr, mx, pat):
    bl, best, be, w, val = float('inf'), None, 0, 0, []
    for e in range(1, mx + 1):
        P = _k_ep(P, Xt, Yt, lr); l = _k_ml(P, Xv, Yv); val.append(l)
        if l < bl: bl, best, be, w = l, _k_cp.deepcopy(P), e, 0
        else:
            w += 1
            if w == pat: break
    return best, be, val
def _k_near(a, b, tol=1e-6):
    try:
        if isinstance(b, dict): return set(a) == set(b) and all(_k_near(a[k], b[k], tol) for k in b)
        if isinstance(b, (list, tuple)): return len(a) == len(b) and all(_k_near(p, q, tol) for p, q in zip(a, b))
        A, B = _k_np.asarray(a, dtype=float), _k_np.asarray(b, dtype=float)
        return A.shape == B.shape and bool(_k_np.all(_k_np.abs(A - B) <= tol))
    except Exception: return False
_k_ESC = {'main': (_k_P0, _k_X[:30], _k_Yr[:30], _k_X[30:45], _k_Yr[30:45], 0.5, 400, 30),
          'p5': (_k_P0, _k_X[:30], _k_Yr[:30], _k_X[30:45], _k_Yr[30:45], 0.5, 400, 5),
          'hid': (_k_HP0, _k_HX[:30], _k_HY[:30], _k_HX[30:45], _k_HY[30:45], 0.5, 400, 30)}
_k_CACHE = {}
def _k_run(who, key):
    if (who, key) not in _k_CACHE:
        c = _k_ESC[key]; args = (c[0](), list(c[1]), list(c[2]), list(c[3]), list(c[4])) + c[5:]
        _k_CACHE[(who, key)] = (train_early if who == 'you' else _k_es)(*args)
    return _k_CACHE[(who, key)]
def _k_esok(key):
    s, r = _k_run('you', key), _k_run('ref', key)
    return s[1] == r[1] and _k_near(list(s[2]), r[2], 1e-7) and _k_near(s[0], r[0], 1e-6)
`,

  stages: [
    { short: 'Forward', title: ['The forward pass', 'Forward pass'],
      task: [`<p>The weights are a dict: <code>W1</code> (6 × 2, one row per hidden unit), <code>b1</code> (6), <code>W2</code> (6) and <code>b2</code> (a number). Write <code>forward(P, x)</code> (Topic 42): <code>h = sigmoid(W1 @ x + b1)</code>, the 6 hidden values, then <code>p = sigmoid(W2 @ h + b2)</code>, one number: the network's chance that the room is comfortable. Return <code>h, p</code>.</p><p><code>@</code> is NumPy's matrix product: a 6 × 2 matrix times a 2-vector gives a 6-vector.</p>`,
        `<p>Weights oru dict: <code>W1</code> (6 × 2, hidden unit-ku oru row), <code>b1</code> (6), <code>W2</code> (6), <code>b2</code> (oru number). <code>forward(P, x)</code> ezhudhunga (Topic 42): <code>h = sigmoid(W1 @ x + b1)</code>, 6 hidden values, appuram <code>p = sigmoid(W2 @ h + b2)</code>, oru number: room comfortable-aa irukka network solra chance. <code>h, p</code> return pannunga.</p><p><code>@</code> NumPy-oda matrix product: 6 × 2 matrix × 2-vector = 6-vector.</p>`],
      tests: [['the first training room with the start weights: p ≈ 0.167, and the same 6 hidden values as the reference', '_k_near(forward(_k_P0(), _k_np.array(_k_X[0])), _k_fw(_k_P0(), _k_X[0]), 1e-9)'],
        ['hidden weights and a hidden room: the same h and p as the reference', '_k_near(forward(_k_HP0(), _k_np.array(_k_HX[5])), _k_fw(_k_HP0(), _k_HX[5]), 1e-9)']],
      hint: ['h = sigmoid(P["W1"] @ x + P["b1"]); p = sigmoid(P["W2"] @ h + P["b2"]); return h, p', 'h = sigmoid(P["W1"] @ x + P["b1"]); p = sigmoid(P["W2"] @ h + P["b2"]); return h, p'] },

    { short: 'Loss', title: ['Cross-entropy loss and accuracy', 'Cross-entropy loss, accuracy'],
      task: [`<p>Write <code>bce(y, p)</code>, the binary cross-entropy of Topic 44: <code>−(y·ln p + (1 − y)·ln(1 − p))</code> with <code>np.log</code>. It is small when the network gives a high chance to what really happened.</p><p>Then <code>mean_loss(P, X, Y)</code>, the average bce over the rows (p from <code>forward</code>), and <code>accuracy(P, X, Y)</code>, the share of rows where (1 if p ≥ 0.5 else 0) equals the label. Before any training the start weights get loss 0.769 and accuracy 0.633 on the training rooms.</p>`,
        `<p>Topic 44-oda binary cross-entropy <code>bce(y, p)</code> ezhudhunga: <code>np.log</code>-oda <code>−(y·ln p + (1 − y)·ln(1 − p))</code>. Nijamaa nadandhadhukku network adhiga chance kuduthaa idhu chinnadhu.</p><p>Appuram <code>mean_loss(P, X, Y)</code>, rows mela sarasari bce (<code>forward</code>-la irundhu p), <code>accuracy(P, X, Y)</code>, (p ≥ 0.5 na 1 illana 0) label-oda equal-aa irukura rows-oda share. Training-ku munnaadi start weights training rooms-la loss 0.769, accuracy 0.633 edukkum.</p>`],
      tests: [['bce(1, 0.8) = 0.223 and bce(0, 0.8) = 1.609', '_k_near([bce(1, 0.8), bce(0, 0.8)], [_k_bce(1, 0.8), _k_bce(0, 0.8)], 1e-9)'],
        ['start weights on the 30 training rooms: loss 0.769, accuracy 0.633', '_k_near([mean_loss(_k_P0(), list(_k_X[:30]), list(_k_Yr[:30])), accuracy(_k_P0(), list(_k_X[:30]), list(_k_Yr[:30]))], [_k_ml(_k_P0(), _k_X[:30], _k_Yr[:30]), _k_acc(_k_P0(), _k_X[:30], _k_Yr[:30])], 1e-9)'],
        ['hidden weights on 60 hidden rooms: the same loss and accuracy', '_k_near([mean_loss(_k_HP0(), list(_k_HX), list(_k_HY)), accuracy(_k_HP0(), list(_k_HX), list(_k_HY))], [_k_ml(_k_HP0(), _k_HX, _k_HY), _k_acc(_k_HP0(), _k_HX, _k_HY)], 1e-9)']],
      hint: ['mean_loss: return sum(bce(y, forward(P, np.array(x))[1]) for x, y in zip(X, Y)) / len(Y). accuracy: the same loop with (1 if p >= 0.5 else 0) == y.', 'mean_loss: return sum(bce(y, forward(P, np.array(x))[1]) for x, y in zip(X, Y)) / len(Y). accuracy: adhe loop, (1 if p >= 0.5 else 0) == y.'] },

    { short: 'Backprop', title: ['Backpropagation for one room', 'Oru room-ku backpropagation'],
      task: [`<p>Write <code>backprop(P, x, y)</code>, the gradient of the bce of one room with respect to every weight (Topics 45 and 46). Run <code>forward</code>, then go backwards:</p><ul><li>output error: <code>d2 = p − y</code> (with cross-entropy and a sigmoid output, the sigmoid's slope cancels);</li><li>hidden errors: <code>d1 = d2 · W2 · h · (1 − h)</code>, element by element;</li><li>gradients: <code>W1</code> → <code>np.outer(d1, x)</code>, <code>b1</code> → <code>d1</code>, <code>W2</code> → <code>d2 · h</code>, <code>b2</code> → <code>d2</code>.</li></ul><p>Return them in a dict with the same keys as P. The check also compares with <b>finite differences</b>: nudge each weight by ±0.000001 and see how the loss changes.</p>`,
        `<p><code>backprop(P, x, y)</code> ezhudhunga: oru room-oda bce-ku ovvoru weight-a poruthu gradient (Topics 45, 46). <code>forward</code> run panni, appuram pinnaadi ponga:</p><ul><li>output error: <code>d2 = p − y</code> (cross-entropy, sigmoid output-la sigmoid slope cancel aagum);</li><li>hidden errors: <code>d1 = d2 · W2 · h · (1 − h)</code>, element by element;</li><li>gradients: <code>W1</code> → <code>np.outer(d1, x)</code>, <code>b1</code> → <code>d1</code>, <code>W2</code> → <code>d2 · h</code>, <code>b2</code> → <code>d2</code>.</li></ul><p>P-oda same keys-oda dict-la return pannunga. Check <b>finite differences</b>-oda-um compare pannum: ovvoru weight-ayum ±0.000001 nagatthi loss epdi maarudhu nu paakkum.</p>`],
      tests: [['the first training room: all four gradients match the reference', '_k_near(backprop(_k_P0(), _k_X[0], _k_Yr[0]), _k_bp(_k_P0(), _k_X[0], _k_Yr[0]), 1e-9)'],
        ['hidden weights, a comfortable room (y = 1): the gradients match finite differences', '_k_near(backprop(_k_HP0(), _k_HX[1], 1), _k_fd(_k_HP0(), _k_HX[1], 1), 1e-6)'],
        ['hidden weights, an uncomfortable room (y = 0): the same', '_k_near(backprop(_k_HP0(), _k_HX[0], 0), _k_fd(_k_HP0(), _k_HX[0], 0), 1e-6)']],
      hint: ['x = np.array(x); h, p = forward(P, x); d2 = p - y; d1 = d2 * P["W2"] * h * (1 - h); return {"W1": np.outer(d1, x), "b1": d1, "W2": d2 * h, "b2": d2}', 'x = np.array(x); h, p = forward(P, x); d2 = p - y; d1 = d2 * P["W2"] * h * (1 - h); return {"W1": np.outer(d1, x), "b1": d1, "W2": d2 * h, "b2": d2}'] },

    { short: 'Train', title: ['Training, one room at a time', 'Training, ore thadava oru room'],
      task: [`<p>Write <code>train_epoch(P, X, Y, lr)</code>: first <code>P = copy.deepcopy(P)</code>, so the weights passed in stay as they were; then for each room <b>in order</b>, <code>g = backprop(P, x, y)</code> and <code>P[k] = P[k] − lr · g[k]</code> for every key. Return the new weights. (This is stochastic gradient descent: one small step per room.)</p><p>Then <code>train(P, X, Y, lr, epochs)</code>: call <code>train_epoch</code> again and again, and after each epoch append <code>mean_loss(P, X, Y)</code>. Return the final weights and the list of losses. Press Run: the training loss keeps falling.</p>`,
        `<p><code>train_epoch(P, X, Y, lr)</code> ezhudhunga: modhalla <code>P = copy.deepcopy(P)</code>, appo kudutha weights maaraadhu; appuram ovvoru room-kkum <b>order-la</b>, <code>g = backprop(P, x, y)</code>, ovvoru key-kkum <code>P[k] = P[k] − lr · g[k]</code>. Pudhu weights return. (Idhu stochastic gradient descent: room-kku oru chinna step.)</p><p>Appuram <code>train(P, X, Y, lr, epochs)</code>: <code>train_epoch</code>-a thirumba thirumba koopittu, ovvoru epoch-ku appuram <code>mean_loss(P, X, Y)</code> append pannunga. Final weights, losses list return. Run press pannunga: training loss kuranjikitte pogum.</p>`],
      tests: [['one epoch on two hidden rooms (lr 0.5): the same new weights as the reference', '_k_near(train_epoch(_k_HP0(), list(_k_HX[:2]), list(_k_HY[:2]), 0.5), _k_ep(_k_HP0(), _k_HX[:2], _k_HY[:2], 0.5), 1e-9)'],
        ['train_epoch leaves the weights you pass in unchanged', '(lambda P: (train_epoch(P, list(_k_X[:3]), list(_k_Yr[:3]), 0.5), _k_near(P, _k_P0(), 0))[1])(_k_P0())'],
        ['your 30 training rooms, 5 epochs: the same weights and losses as the reference (0.829 after epoch 1)', '_k_near(train(_k_P0(), list(_k_X[:30]), list(_k_Yr[:30]), 0.5, 5), _k_tr(_k_P0(), _k_X[:30], _k_Yr[:30], 0.5, 5), 1e-8)'],
        ['hidden rooms, 20 epochs: the same weights and losses', '_k_near(train(_k_HP0(), list(_k_HX[:30]), list(_k_HY[:30]), 0.5, 20), _k_tr(_k_HP0(), _k_HX[:30], _k_HY[:30], 0.5, 20), 1e-7)']],
      hint: ['train_epoch: P = copy.deepcopy(P); for x, y in zip(X, Y): g = backprop(P, x, y); for k in P: P[k] = P[k] - lr * g[k]; return P. Write P[k] = P[k] - ..., not P[k] -= ..., so no array is changed in place.', 'train_epoch: P = copy.deepcopy(P); for x, y in zip(X, Y): g = backprop(P, x, y); for k in P: P[k] = P[k] - lr * g[k]; return P. P[k] -= ... illa, P[k] = P[k] - ... ezhudhunga, appo endha array-um in place maaradhu.'] },

    { short: 'Early stop', title: ['Early stopping', 'Early stopping'],
      task: [`<p>Write <code>train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience)</code> (Topic 48). Start with best = infinity. For epoch = 1, 2, …, max_epochs: one <code>train_epoch</code> on the training rooms, then the validation loss (append it to a list). If it is lower than the best: remember it, keep a <b>copy</b> of the weights and the epoch number, and set wait = 0. Otherwise wait += 1, and stop when wait reaches <code>patience</code>.</p><p>Return <code>best_weights, best_epoch, val_losses</code>. With patience 30 your network is best at epoch 45 and stops after 75. Press Run to compare the test accuracy with early stopping and after 400 epochs.</p>`,
        `<p><code>train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience)</code> ezhudhunga (Topic 48). best = infinity-la start. Epoch = 1, 2, …, max_epochs: training rooms mela oru <code>train_epoch</code>, appuram validation loss (oru list-la append). Best-a vida kammi na: adha nyaabagam vechu, weights-oda <b>copy</b>-um epoch number-um vechu, wait = 0. Illana wait += 1, wait <code>patience</code>-a thottaa nirutthunga.</p><p><code>best_weights, best_epoch, val_losses</code> return pannunga. Patience 30-la unga network epoch 45-la best, 75-la nikkum. Early stopping-oda test accuracy-um 400 epochs-ku appuram test accuracy-um compare panna Run press pannunga.</p>`],
      tests: [['your rooms, patience 30: best at epoch 45, stopped after 75 epochs, the same validation losses', '_k_esok("main")'],
        ['the weights returned are the ones from the best epoch, not the last epoch', '_k_near(_k_run("you", "main")[0], _k_run("ref", "main")[0], 1e-6) and not _k_near(_k_run("you", "main")[0], _k_tr(_k_P0(), _k_X[:30], _k_Yr[:30], 0.5, 75)[0], 1e-6)'],
        ['patience 5: the best is still epoch 45, and it stops after 50 epochs', '_k_esok("p5")'],
        ['hidden rooms and other start weights: the same best epoch, validation losses and weights as the reference', '_k_esok("hid")']],
      hint: ['Inside the loop: P = train_epoch(P, X_tr, y_tr, lr); loss = mean_loss(P, X_va, y_va); val.append(loss); if loss < best_loss: best_loss, best, best_epoch, wait = loss, copy.deepcopy(P), epoch, 0; else: wait += 1, and if wait == patience: break.', 'Loop-kulla: P = train_epoch(P, X_tr, y_tr, lr); loss = mean_loss(P, X_va, y_va); val.append(loss); loss < best_loss aanaa: best_loss, best, best_epoch, wait = loss, copy.deepcopy(P), epoch, 0; illana: wait += 1, wait == patience aanaa break.'] },
  ],

  quiz: [
    { q: ['With cross-entropy and a sigmoid output, the output error is simply d2 = p − y. Why is that useful?', 'Cross-entropy, sigmoid output-la output error d2 = p − y mattum dhaan. Adhu yen useful?'],
      opts: [['The sigmoid\'s slope p(1 − p) cancels, so a network that is confidently wrong still gets a big push; with squared error that slope would make the step tiny.', 'Sigmoid slope p(1 − p) cancel aagum, so confident-aa thappaa irukura network-ku periya push kidaikkum; squared error-la andha slope step-a romba chinnadhaa aakkum.'],
        ['It makes the forward pass faster.', 'Forward pass vegamaa aagum.'],
        ['It means the network can never make a mistake.', 'Network thappe pannaadhu nu artham.']],
      ans: 0, why: ['For squared error d2 = (p − y)·p(1 − p). When p is near 0 but y = 1, p(1 − p) is near 0 and learning stalls. The log in cross-entropy undoes exactly that factor (Topic 44).', 'Squared error-ku d2 = (p − y)·p(1 − p). y = 1 aanaa p 0 pakkathula irundhaa, p(1 − p) 0 pakkam, learning nindhudum. Cross-entropy-la irukura log adhe factor-a cancel pannum (Topic 44).'] },
    { q: ['After 400 epochs the network gets 97% of the training rooms right but only 53% of the test rooms; with early stopping it gets 83% and 73%. What happened?', '400 epochs-ku appuram network training rooms-la 97% sari, aanaa test rooms-la 53% dhaan; early stopping-oda 83%, 73%. Enna aachu?'],
      opts: [['The test rooms are harder, so any network does badly on them.', 'Test rooms kashtam, endha network-um adhula mosam.'],
        ['Overfitting: after about epoch 45 the network started learning the noise in the 30 training rooms; the validation loss went up, and early stopping kept the weights from before that.', 'Overfitting: sumaar epoch 45-ku appuram network 30 training rooms-oda noise-a kathukka aarambichudhu; validation loss yerichu, early stopping adhukku munnaadi weights-a vechudhu.'],
        ['400 epochs is too few; 4000 would fix the test accuracy.', '400 epochs podhaadhu; 4000 test accuracy-a sari pannum.']],
      ans: 1, why: ['Some labels in the data are noise (rooms marked wrongly). A flexible network keeps lowering the training loss by bending around them, which hurts on new rooms. The validation loss shows the moment this starts.', 'Data-la sila labels noise (thappaa mark panna rooms). Flexible network avangala suthi valanju training loss-a kuraikkum, adhu pudhu rooms-la mosam aakkum. Adhu aarambikkura neram validation loss kaattum.'] },
    { q: ['Why choose the stopping epoch with the 15 validation rooms and keep the 15 test rooms for the very end?', 'Yen stopping epoch-a 15 validation rooms vechu choose panni, 15 test rooms-a kadaisi varaikkum vekkanum?'],
      opts: [['Because the test rooms have no labels.', 'Test rooms-ku labels illa.'],
        ['Because 15 is a lucky number.', '15 lucky number.'],
        ['If the test rooms chose the epoch, the test score would be tuned to them and would no longer be an honest guess of how the network does on new rooms.', 'Test rooms epoch-a choose pannaa, test score avangalukku tune aagum, pudhu rooms-la network epdi pannum nu honest guess-aa irukkaadhu.']],
      ans: 2, why: ['Every choice made by looking at a set (an epoch, a learning rate, a size) fits that set a little. The validation set takes those choices; the test set is looked at once, so its score stays fair.', 'Oru set-a paathu edukkura ovvoru choice-um (epoch, learning rate, size) andha set-ku konjam fit aagum. Validation set andha choices-a edukkum; test set-a oru thadava dhaan paakkrom, so adhoda score fair-aa irukkum.'] },
  ],

  done: ['You built a neural network from nothing but NumPy: forward pass, cross-entropy, backpropagation checked against finite differences, stochastic gradient descent, and early stopping. That is the whole of Unit V in about 60 lines. The same loop, with more layers and an optimiser like Adam, is what libraries such as PyTorch run for you.', 'NumPy mattum vechu oru neural network build panneenga: forward pass, cross-entropy, finite differences-oda check panna backpropagation, stochastic gradient descent, early stopping. Unit V muzhusum sumaar 60 lines-la. Innum layers-um Adam maadhiri optimiser-um serththa adhe loop dhaan PyTorch maadhiri libraries ungalukkaaga run pannum.'],

  alerts: [
    { code: /P\[k\]\s*-=/, en: '<code>P[k] -= …</code> changes the NumPy array in place, so the weights you passed in change too. Copy first (<code>copy.deepcopy(P)</code>) or write <code>P[k] = P[k] - lr * g[k]</code>.', tg: '<code>P[k] -= …</code> NumPy array-a in place maathum, so kudutha weights-um maarum. Modhalla copy (<code>copy.deepcopy(P)</code>) illa <code>P[k] = P[k] - lr * g[k]</code> ezhudhunga.' },
    { code: /d2\s*=\s*\(?\s*p\s*-\s*y\s*\)?\s*\*\s*p\s*\*\s*\(\s*1\s*-\s*p\s*\)/, en: 'With cross-entropy the output error is just <code>d2 = p - y</code>: the factor <code>p * (1 - p)</code> belongs to squared error.', tg: 'Cross-entropy-la output error <code>d2 = p - y</code> mattum dhaan: <code>p * (1 - p)</code> factor squared error-oda.' },
    { code: /best\s*=\s*P\s*$/m, en: 'Keep a <b>copy</b> of the best weights: <code>best = copy.deepcopy(P)</code>. Otherwise later epochs may change them.', tg: 'Best weights-oda <b>copy</b> vechukkonga: <code>best = copy.deepcopy(P)</code>. Illana adutha epochs adha maathalaam.' },
    { err: /matmul|shapes .* not aligned|operands could not be broadcast/, en: 'A <b>shape</b> error: <code>W1</code> is 6 × 2 and x has 2 numbers, so <code>W1 @ x</code> gives 6; <code>W2 @ h</code> gives one number. Print <code>.shape</code> of each array to see which one is off.', tg: '<b>Shape</b> error: <code>W1</code> 6 × 2, x-la 2 numbers, so <code>W1 @ x</code> 6 kudukkum; <code>W2 @ h</code> oru number. Endha array thappu nu paakka ovvonnoda <code>.shape</code> print pannunga.' },
  ],

  wrongs: [
    [1, `# ===== Stage 1: The forward pass =====
def forward(P, x):
    h = sigmoid(P['W1'] @ x + P['b1'])
    p = P['W2'] @ h + P['b2']
    return h, p
`],
    [2, `# ===== Stage 2: Loss and accuracy =====
def bce(y, p):
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))

def mean_loss(P, X, Y):
    return sum(bce(y, forward(P, np.array(x))[1]) for x, y in zip(X, Y))

def accuracy(P, X, Y):
    return sum((1 if forward(P, np.array(x))[1] >= 0.5 else 0) == y for x, y in zip(X, Y)) / len(Y)
`],
    [3, `# ===== Stage 3: Backpropagation for one room =====
def backprop(P, x, y):
    x = np.array(x)
    h, p = forward(P, x)
    d2 = (p - y) * p * (1 - p)
    d1 = d2 * P['W2'] * h * (1 - h)
    return {'W1': np.outer(d1, x), 'b1': d1, 'W2': d2 * h, 'b2': d2}
`],
    [3, `# ===== Stage 3: Backpropagation for one room =====
def backprop(P, x, y):
    x = np.array(x)
    h, p = forward(P, x)
    d2 = p - y
    d1 = d2 * P['W2']
    return {'W1': np.outer(d1, x), 'b1': d1, 'W2': d2 * h, 'b2': d2}
`],
    [4, `# ===== Stage 4: Training =====
def train_epoch(P, X, Y, lr):
    for x, y in zip(X, Y):
        g = backprop(P, x, y)
        for k in P:
            P[k] -= lr * g[k]
    return P

def train(P, X, Y, lr, epochs):
    losses = []
    for epoch in range(epochs):
        P = train_epoch(P, X, Y, lr)
        losses.append(mean_loss(P, X, Y))
    return P, losses
`],
    [4, `# ===== Stage 4: Training =====
def train_epoch(P, X, Y, lr):
    P = copy.deepcopy(P)
    total = {k: 0 for k in P}
    for x, y in zip(X, Y):
        g = backprop(P, x, y)
        for k in P:
            total[k] = total[k] + g[k] / len(Y)
    for k in P:
        P[k] = P[k] - lr * total[k]
    return P

def train(P, X, Y, lr, epochs):
    losses = []
    for epoch in range(epochs):
        P = train_epoch(P, X, Y, lr)
        losses.append(mean_loss(P, X, Y))
    return P, losses
`],
    [5, `# ===== Stage 5: Early stopping =====
def train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience):
    best_loss, best_epoch, wait = float('inf'), 0, 0
    val = []
    for epoch in range(1, max_epochs + 1):
        P = train_epoch(P, X_tr, y_tr, lr)
        loss = mean_loss(P, X_va, y_va)
        val.append(loss)
        if loss < best_loss:
            best_loss, best_epoch, wait = loss, epoch, 0
        else:
            wait += 1
            if wait == patience:
                break
    return P, best_epoch, val
`],
    [5, `# ===== Stage 5: Early stopping =====
def train_early(P, X_tr, y_tr, X_va, y_va, lr, max_epochs, patience):
    best_loss, best, best_epoch, wait = float('inf'), None, 0, 0
    val = []
    for epoch in range(1, max_epochs + 1):
        P = train_epoch(P, X_tr, y_tr, lr)
        loss = mean_loss(P, X_va, y_va)
        val.append(loss)
        if loss < best_loss:
            best_loss, best, best_epoch = loss, copy.deepcopy(P), epoch
        else:
            wait += 1
            if wait == patience:
                break
    return best, best_epoch, val
`],
  ],
});
