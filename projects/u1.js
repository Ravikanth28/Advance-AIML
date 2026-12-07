/* 📦 Unit I project: loan approval with your own ID3 tree, compared with scikit-learn (opens after Topic 19).
   Format: docs/AUTHORING.md section 9. Every column is yes/no, so ID3's multi-way splits and scikit-learn's binary splits
   are the same thing and both trees must give the same predictions (no ties in the gains: checked when the data was made).
   Hidden checks: 16 rows with 3-valued columns (stages 2–4) and 30 more yes/no applicants (stage 5). */
PROJECTS.push({
  id: 'u1',
  title: ['Loan approval with your own ID3 tree', 'Unga sondha ID3 tree-la loan approval'],
  sub: ['Entropy, information gain, ID3 from scratch, then the same tree from scikit-learn.', 'Entropy, information gain, ID3 scratch-la irundhu, appuram adhe tree scikit-learn-la.'],
  story: [`<p>A small bank has 24 past loan applications. For each applicant it knows four yes/no facts: <b>has a job</b>, <b>owns a house</b>, <b>good credit history</b>, <b>high income</b>, and whether the loan was <b>approved</b>. The manager wants rules that a clerk can follow and explain to the applicant.</p>
<p>A decision tree is exactly that. You will build ID3 yourself (Topics 12 and 13): entropy, information gain, the tree, then classify new applicants and check it on 6 applicants the tree never saw (Topic 15). Last, you will train scikit-learn's tree on the same rows and see whether it agrees with yours.</p>`,
    `<p>Oru chinna bank-kitta 24 pazhaya loan applications irukku. Ovvoru applicant-kkum naalu yes/no facts theriyum: <b>velai irukka</b>, <b>sondha veedu irukka</b>, <b>credit history nallaa irukka</b>, <b>high income-aa</b>, loan <b>approve</b> aachaa nu. Clerk follow panni applicant-kku explain panra maadhiri rules manager-kku venum.</p>
<p>Decision tree adhe dhaan. ID3-a neengale build pannuveenga (Topics 12, 13): entropy, information gain, tree, appuram pudhu applicants-a classify panni, tree paakkaadha 6 applicants-la check (Topic 15). Kadaisiyaa, adhe rows-la scikit-learn tree-a train panni, adhu unga tree-oda othu pogudhaa nu paappeenga.</p>`],
  table: `<table class="t mini"><tr><th>job</th><th>house</th><th>credit</th><th>income</th><th>approve</th></tr>
<tr><td>yes</td><td>no</td><td>yes</td><td>no</td><td>yes</td></tr><tr><td>no</td><td>no</td><td>no</td><td>no</td><td>no</td></tr><tr><td>no</td><td>yes</td><td>no</td><td>no</td><td>yes</td></tr><tr><td colspan="5">… 24 applicants in the file below (18 train, 6 test)</td></tr></table>`,

  starter: `# Unit I project: loan approval with your own ID3 tree
# One row per applicant: has a job?, owns a house?, good credit history?, high income?, approved?
from collections import Counter
import math

COLS = ['job', 'house', 'credit', 'income', 'approve']
ATTRS = ['job', 'house', 'credit', 'income']
data = [
    ('yes', 'no', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'yes', 'yes'),
    ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'yes', 'no', 'no'),
    ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'),
    ('no', 'no', 'yes', 'no', 'no'), ('no', 'yes', 'yes', 'yes', 'yes'),
    ('no', 'no', 'no', 'yes', 'no'), ('yes', 'no', 'no', 'no', 'no'),
    ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'no', 'no', 'no'),
    ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'yes', 'no', 'no'),
    ('yes', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'no', 'yes', 'yes'),
    ('no', 'no', 'yes', 'no', 'no'), ('yes', 'yes', 'yes', 'yes', 'yes'),
    ('no', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'yes', 'no', 'yes'),
    ('no', 'no', 'no', 'no', 'no'), ('yes', 'no', 'yes', 'yes', 'yes'),
    ('no', 'no', 'yes', 'yes', 'no'), ('yes', 'no', 'no', 'yes', 'yes'),
]
rows = [dict(zip(COLS, t)) for t in data]    # each row is a dict: rows[0]['house'] is 'no'
train, test = rows[:18], rows[18:]           # the last 6 applicants are the test rows

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Entropy =====
def entropy(labels):
    # labels is a list like ['yes', 'no', 'yes']. Return the sum of -p * log2(p) over the
    # different labels, where p = count / len(labels)
    return 0.0

show('Stage 1  entropy of approve (train):', lambda: entropy([r['approve'] for r in train]))

# ===== Stage 2: Information gain and the best attribute =====
def info_gain(rows, attr, target):
    # entropy of the target over all rows, minus the weighted entropy after splitting on attr
    # (weight = share of the rows that have that value)
    return 0.0

def best_attribute(rows, attrs, target):
    # the attribute with the highest gain; on a tie, the one that comes first in attrs
    return attrs[0]

show('Stage 2  gains:', lambda: {a: round(info_gain(train, a, 'approve'), 3) for a in ATTRS})
show('Stage 2  best:', lambda: best_attribute(train, ATTRS, 'approve'))

# ===== Stage 3: Build the tree with ID3 =====
def id3(rows, attrs, target):
    # a leaf is a label ('yes' or 'no'); a node is {attribute: {value: subtree, ...}}
    # 1. all rows have the same label -> return that label
    # 2. no attributes left -> the most common label (a tie: the one seen first)
    # 3. else split on best_attribute, one branch per value that appears in rows,
    #    and build each branch with the remaining attributes
    return None

show('Stage 3  tree:', lambda: id3(train, ATTRS, 'approve'))

# ===== Stage 4: Classify new applicants =====
def classify(tree, row, default):
    # follow the branches with the row's values until you reach a label;
    # a value with no branch -> return default
    return default

def accuracy(tree, rows, target, default):
    # the share of rows where classify gives the right target
    return 0.0

show('Stage 4  train, test accuracy:', lambda: (accuracy(id3(train, ATTRS, 'approve'), train, 'approve', 'no'), accuracy(id3(train, ATTRS, 'approve'), test, 'approve', 'no')))

# ===== Stage 5: The same tree from scikit-learn =====
def encode(row, attrs):
    # 'yes' -> 1, 'no' -> 0, in the order of attrs
    return []

def sk_tree(rows, attrs, target):
    # from sklearn.tree import DecisionTreeClassifier
    # fit DecisionTreeClassifier(criterion='entropy', random_state=0) on the encoded rows
    # and their target labels; return the fitted tree
    return None

def sk_predict(clf, rows, attrs):
    # the tree's predictions for these rows, as a list of labels
    return []

show('Stage 5  sklearn on test:', lambda: [str(p) for p in sk_predict(sk_tree(train, ATTRS, 'approve'), test, ATTRS)])
show('Stage 5  your tree on test:', lambda: [classify(id3(train, ATTRS, 'approve'), r, 'no') for r in test])
`,

  sol: `# Unit I project: loan approval with your own ID3 tree
# One row per applicant: has a job?, owns a house?, good credit history?, high income?, approved?
from collections import Counter
import math

COLS = ['job', 'house', 'credit', 'income', 'approve']
ATTRS = ['job', 'house', 'credit', 'income']
data = [
    ('yes', 'no', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'yes', 'yes'),
    ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'yes', 'no', 'no'),
    ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'),
    ('no', 'no', 'yes', 'no', 'no'), ('no', 'yes', 'yes', 'yes', 'yes'),
    ('no', 'no', 'no', 'yes', 'no'), ('yes', 'no', 'no', 'no', 'no'),
    ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'no', 'no', 'no'),
    ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'yes', 'no', 'no'),
    ('yes', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'no', 'yes', 'yes'),
    ('no', 'no', 'yes', 'no', 'no'), ('yes', 'yes', 'yes', 'yes', 'yes'),
    ('no', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'yes', 'no', 'yes'),
    ('no', 'no', 'no', 'no', 'no'), ('yes', 'no', 'yes', 'yes', 'yes'),
    ('no', 'no', 'yes', 'yes', 'no'), ('yes', 'no', 'no', 'yes', 'yes'),
]
rows = [dict(zip(COLS, t)) for t in data]    # each row is a dict: rows[0]['house'] is 'no'
train, test = rows[:18], rows[18:]           # the last 6 applicants are the test rows

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Entropy =====
def entropy(labels):
    n = len(labels)
    return -sum(c / n * math.log2(c / n) for c in Counter(labels).values())

show('Stage 1  entropy of approve (train):', lambda: entropy([r['approve'] for r in train]))

# ===== Stage 2: Information gain and the best attribute =====
def info_gain(rows, attr, target):
    before = entropy([r[target] for r in rows])
    after = 0.0
    for v in set(r[attr] for r in rows):
        part = [r[target] for r in rows if r[attr] == v]
        after += len(part) / len(rows) * entropy(part)
    return before - after

def best_attribute(rows, attrs, target):
    best = attrs[0]
    for a in attrs:
        if info_gain(rows, a, target) > info_gain(rows, best, target):
            best = a
    return best

show('Stage 2  gains:', lambda: {a: round(info_gain(train, a, 'approve'), 3) for a in ATTRS})
show('Stage 2  best:', lambda: best_attribute(train, ATTRS, 'approve'))

# ===== Stage 3: Build the tree with ID3 =====
def id3(rows, attrs, target):
    labels = [r[target] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    if not attrs:
        return Counter(labels).most_common(1)[0][0]
    a = best_attribute(rows, attrs, target)
    rest = [x for x in attrs if x != a]
    branches = {}
    for r in rows:
        v = r[a]
        if v not in branches:
            branches[v] = id3([x for x in rows if x[a] == v], rest, target)
    return {a: branches}

show('Stage 3  tree:', lambda: id3(train, ATTRS, 'approve'))

# ===== Stage 4: Classify new applicants =====
def classify(tree, row, default):
    while isinstance(tree, dict):
        attr = list(tree)[0]
        branches = tree[attr]
        if row[attr] not in branches:
            return default
        tree = branches[row[attr]]
    return tree

def accuracy(tree, rows, target, default):
    return sum(classify(tree, r, default) == r[target] for r in rows) / len(rows)

show('Stage 4  train, test accuracy:', lambda: (accuracy(id3(train, ATTRS, 'approve'), train, 'approve', 'no'), accuracy(id3(train, ATTRS, 'approve'), test, 'approve', 'no')))

# ===== Stage 5: The same tree from scikit-learn =====
def encode(row, attrs):
    return [1 if row[a] == 'yes' else 0 for a in attrs]

def sk_tree(rows, attrs, target):
    from sklearn.tree import DecisionTreeClassifier
    clf = DecisionTreeClassifier(criterion='entropy', random_state=0)
    clf.fit([encode(r, attrs) for r in rows], [r[target] for r in rows])
    return clf

def sk_predict(clf, rows, attrs):
    return list(clf.predict([encode(r, attrs) for r in rows]))

show('Stage 5  sklearn on test:', lambda: [str(p) for p in sk_predict(sk_tree(train, ATTRS, 'approve'), test, ATTRS)])
show('Stage 5  your tree on test:', lambda: [classify(id3(train, ATTRS, 'approve'), r, 'no') for r in test])
`,

  prelude: `import math as _k_m
_k_COLS = ['job', 'house', 'credit', 'income', 'approve']
_k_A = ['job', 'house', 'credit', 'income']
_k_D = [('yes', 'no', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'yes', 'yes'), ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'yes', 'no', 'no'), ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'),
 ('no', 'no', 'yes', 'no', 'no'), ('no', 'yes', 'yes', 'yes', 'yes'), ('no', 'no', 'no', 'yes', 'no'), ('yes', 'no', 'no', 'no', 'no'), ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'no', 'no', 'no'),
 ('no', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'yes', 'no', 'no'), ('yes', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'no', 'yes', 'yes'), ('no', 'no', 'yes', 'no', 'no'), ('yes', 'yes', 'yes', 'yes', 'yes'),
 ('no', 'yes', 'yes', 'no', 'yes'), ('no', 'yes', 'yes', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'), ('yes', 'no', 'yes', 'yes', 'yes'), ('no', 'no', 'yes', 'yes', 'no'), ('yes', 'no', 'no', 'yes', 'yes')]
_k_H2 = [('yes', 'no', 'no', 'no', 'no'), ('no', 'yes', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'no', 'yes'), ('no', 'yes', 'yes', 'no', 'yes'), ('no', 'no', 'no', 'yes', 'no'), ('yes', 'no', 'yes', 'no', 'yes'),
 ('yes', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'no', 'yes', 'no'), ('no', 'yes', 'yes', 'yes', 'yes'), ('yes', 'yes', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'),
 ('yes', 'yes', 'no', 'no', 'yes'), ('no', 'no', 'yes', 'yes', 'yes'), ('no', 'yes', 'no', 'no', 'no'), ('no', 'yes', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'no', 'yes'), ('yes', 'no', 'yes', 'no', 'yes'),
 ('no', 'no', 'yes', 'yes', 'no'), ('no', 'no', 'yes', 'no', 'no'), ('yes', 'no', 'yes', 'no', 'yes'), ('no', 'no', 'no', 'no', 'no'), ('no', 'no', 'yes', 'yes', 'no'), ('yes', 'no', 'yes', 'no', 'yes'),
 ('yes', 'no', 'no', 'no', 'no'), ('no', 'no', 'yes', 'yes', 'yes'), ('yes', 'no', 'no', 'yes', 'no'), ('yes', 'no', 'no', 'no', 'no'), ('yes', 'yes', 'no', 'yes', 'yes'), ('yes', 'no', 'no', 'yes', 'no')]
_k_A3 = ['age', 'job', 'credit']
_k_D3 = [('old', 'no', 'excellent', 'yes'), ('old', 'yes', 'good', 'yes'), ('young', 'yes', 'fair', 'yes'), ('young', 'no', 'excellent', 'yes'), ('young', 'yes', 'fair', 'no'), ('young', 'no', 'fair', 'no'),
 ('young', 'yes', 'excellent', 'yes'), ('young', 'yes', 'fair', 'no'), ('young', 'yes', 'fair', 'no'), ('old', 'yes', 'fair', 'yes'), ('old', 'yes', 'good', 'yes'), ('young', 'yes', 'good', 'yes'),
 ('young', 'no', 'good', 'no'), ('old', 'no', 'fair', 'no'), ('middle', 'no', 'good', 'no'), ('middle', 'no', 'excellent', 'yes')]
def _k_rows(d, cols): return [dict(zip(cols, t)) for t in d]
def _k_tr(): return _k_rows(_k_D, _k_COLS)[:18]
def _k_te(): return _k_rows(_k_D, _k_COLS)[18:]
def _k_tr3(): return _k_rows(_k_D3, _k_A3 + ['ok'])[:12]
def _k_te3(): return _k_rows(_k_D3, _k_A3 + ['ok'])[12:]
def _k_tr2(): return _k_rows(_k_H2, _k_COLS)[:24]
def _k_te2(): return _k_rows(_k_H2, _k_COLS)[24:]
def _k_near(a, b, tol=1e-9):
    try:
        if isinstance(b, (list, tuple)): return len(a) == len(b) and all(_k_near(p, q, tol) for p, q in zip(a, b))
        return abs(a - b) <= tol
    except Exception: return False
def _k_ent(ls):
    n = len(ls)
    return -sum(ls.count(v) / n * _k_m.log2(ls.count(v) / n) for v in set(ls))
def _k_gain(rows, a, t):
    out = _k_ent([r[t] for r in rows])
    for v in set(r[a] for r in rows):
        p = [r[t] for r in rows if r[a] == v]
        out -= len(p) / len(rows) * _k_ent(p)
    return out
def _k_id3(rows, attrs, t):
    ls = [r[t] for r in rows]
    if len(set(ls)) == 1: return ls[0]
    if not attrs: return max(ls, key=lambda v: (ls.count(v), -ls.index(v)))
    b = attrs[0]
    for a in attrs:
        if _k_gain(rows, a, t) > _k_gain(rows, b, t): b = a
    br = {}
    for r in rows:
        if r[b] not in br: br[r[b]] = _k_id3([x for x in rows if x[b] == r[b]], [x for x in attrs if x != b], t)
    return {b: br}
def _k_cls(tree, row, d):
    while isinstance(tree, dict):
        a = list(tree)[0]
        if row[a] not in tree[a]: return d
        tree = tree[a][row[a]]
    return tree
_k_G = [_k_gain(_k_tr(), a, 'approve') for a in _k_A]
_k_G3 = [_k_gain(_k_tr3(), a, 'ok') for a in _k_A3]
_k_T, _k_T3, _k_T2 = _k_id3(_k_tr(), _k_A, 'approve'), _k_id3(_k_tr3(), _k_A3, 'ok'), _k_id3(_k_tr2(), _k_A, 'approve')
_k_ACC3 = sum(_k_cls(_k_T3, r, 'no') == r['ok'] for r in _k_te3()) / 4
_k_P = [_k_cls(_k_T, r, 'no') for r in _k_te()]
_k_P2 = [_k_cls(_k_T2, r, 'no') for r in _k_te2()]
def _k_sk(rows_tr, rows_te):
    c = sk_tree(rows_tr, list(_k_A), 'approve')
    return [str(p) for p in sk_predict(c, rows_te, list(_k_A))]
`,

  stages: [
    { short: 'Entropy', title: ['Entropy of a list of labels', 'Labels list-oda entropy'],
      task: [`<p>Write <code>entropy(labels)</code>: H = −Σ p·log₂ p over the different labels, where p = count / total (Topic 12). It must work for any labels, not only yes/no.</p><p>A pure list has entropy 0; a 50/50 yes/no list has entropy 1. The 18 train rows have 8 "yes" and 10 "no", so expect a number just under 1.</p>`,
        `<p><code>entropy(labels)</code> ezhudhunga: H = −Σ p·log₂ p, ovvoru vera label-kkum, p = count / total (Topic 12). Yes/no mattum illa, endha labels-kkum work aaganum.</p><p>Pure list-oda entropy 0; 50/50 yes/no list-oda entropy 1. 18 train rows-la 8 "yes", 10 "no", so 1-ku konjam keezha oru number varum.</p>`],
      tests: [['9 yes + 5 no → 0.940', '_k_near(entropy(["yes"] * 9 + ["no"] * 5), 0.9402859586706311)'],
        ['a pure list → 0', '_k_near(entropy(["no", "no", "no"]), 0.0)'],
        ['three labels a, b, c, c → 1.5', '_k_near(entropy(["a", "b", "c", "c"]), 1.5)'],
        ['your 18 train rows → 0.991', '_k_near(entropy([r["approve"] for r in _k_tr()]), _k_ent([r["approve"] for r in _k_tr()]))']],
      hint: ['Counter(labels).values() gives the count of each label. Then return -sum(c / n * math.log2(c / n) for c in those counts).', 'Counter(labels).values() ovvoru label-oda count-a kudukkum. Appuram return -sum(c / n * math.log2(c / n) for c in andha counts).'] },

    { short: 'Gain', title: ['Information gain and the best attribute', 'Information gain, best attribute'],
      task: [`<p>Write <code>info_gain(rows, attr, target)</code>: the entropy of the target over all rows, minus the weighted entropy after splitting on <code>attr</code>. For each value v of attr, take the rows with that value; weight = their share of all rows.</p><p>Then <code>best_attribute(rows, attrs, target)</code>: the attribute with the highest gain. On a tie, keep the one that comes first in <code>attrs</code> (use <code>&gt;</code>, not <code>&gt;=</code>). The check also uses hidden rows whose columns have three values (young / middle / old).</p>`,
        `<p><code>info_gain(rows, attr, target)</code> ezhudhunga: ella rows-oda target entropy, minus <code>attr</code>-la split panna appuram weighted entropy. attr-oda ovvoru value v-kkum, andha value irukura rows-a edunga; weight = ella rows-la avanga share.</p><p>Appuram <code>best_attribute(rows, attrs, target)</code>: adhiga gain irukura attribute. Tie aanaa <code>attrs</code>-la modhalla varradha vechukkonga (<code>&gt;</code> use pannunga, <code>&gt;=</code> illa). Check moonu values (young / middle / old) irukura hidden rows-um use pannum.</p>`],
      tests: [['your train rows: gains job 0.147, house 0.558, credit 0.036, income 0.147', '_k_near([info_gain(_k_tr(), a, "approve") for a in _k_A], _k_G)'],
        ['hidden rows with 3-valued columns: the same gains as the reference', '_k_near([info_gain(_k_tr3(), a, "ok") for a in _k_A3], _k_G3)'],
        ['best_attribute: house on your rows, credit on the hidden rows', 'best_attribute(_k_tr(), list(_k_A), "approve") == "house" and best_attribute(_k_tr3(), list(_k_A3), "ok") == "credit"'],
        ['a tie keeps the attribute that comes first', 'best_attribute([{"p": "a", "q": "a", "t": "x"}, {"p": "b", "q": "b", "t": "y"}], ["q", "p"], "t") == "q"']],
      hint: ['In info_gain: for v in set(r[attr] for r in rows): part = [r[target] for r in rows if r[attr] == v]; after += len(part) / len(rows) * entropy(part). Return the entropy of all targets minus after.', 'info_gain-la: for v in set(r[attr] for r in rows): part = [r[target] for r in rows if r[attr] == v]; after += len(part) / len(rows) * entropy(part). Ella targets-oda entropy minus after return pannunga.'] },

    { short: 'ID3', title: ['Build the tree with ID3', 'ID3-la tree build pannunga'],
      task: [`<p>Write <code>id3(rows, attrs, target)</code>, recursive (Topic 13). A leaf is a label; a node is a dict <code>{attribute: {value: subtree, …}}</code>, for example <code>{'house': {'yes': 'yes', 'no': {…}}}</code>.</p><ol><li>All rows have the same label → return that label.</li><li>No attributes left → the most common label (on a tie, the one seen first in the rows).</li><li>Otherwise split on <code>best_attribute</code>: one branch for every value that appears in the rows, each built with the <b>remaining</b> attributes.</li></ol>`,
        `<p><code>id3(rows, attrs, target)</code> ezhudhunga, recursive-aa (Topic 13). Leaf oru label; node oru dict <code>{attribute: {value: subtree, …}}</code>, udhaaranam <code>{'house': {'yes': 'yes', 'no': {…}}}</code>.</p><ol><li>Ella rows-um same label → adha return.</li><li>Attributes meedhi illa → adhigamaa irukura label (tie na rows-la modhalla vandhadhu).</li><li>Illana <code>best_attribute</code>-la split: rows-la varra ovvoru value-kkum oru branch, ovvonnum <b>meedhi</b> attributes-oda build.</li></ol>`],
      tests: [['pure rows → a leaf', 'id3([{"a": "x", "t": "yes"}, {"a": "z", "t": "yes"}], ["a"], "t") == "yes"'],
        ['no attributes left → the most common label', 'id3([{"t": "no"}, {"t": "yes"}, {"t": "yes"}], [], "t") == "yes"'],
        ['your train rows: house at the root, then job, then credit (the same tree as the reference)', 'id3(_k_tr(), list(_k_A), "approve") == _k_T'],
        ['hidden rows with 3-valued columns: the same tree as the reference', 'id3(_k_tr3(), list(_k_A3), "ok") == _k_T3']],
      hint: ['After the two leaf cases: a = best_attribute(rows, attrs, target); rest = [x for x in attrs if x != a]; then for each value v of a in the rows: branches[v] = id3([r for r in rows if r[a] == v], rest, target). Return {a: branches}.', 'Rendu leaf cases-ku appuram: a = best_attribute(rows, attrs, target); rest = [x for x in attrs if x != a]; appuram rows-la a-oda ovvoru value v-kkum: branches[v] = id3([r for r in rows if r[a] == v], rest, target). {a: branches} return pannunga.'] },

    { short: 'Classify', title: ['Classify new applicants', 'Pudhu applicants-a classify pannunga'],
      task: [`<p>Write <code>classify(tree, row, default)</code>: while the tree is a dict, take its attribute, look up the row's value and go down that branch. If that value has no branch (the tree never saw it), return <code>default</code>. When you reach a label, return it.</p><p>Then <code>accuracy(tree, rows, target, default)</code>: the share of rows classified correctly. On your data the tree is right on all 18 train rows but not on all 6 test rows: training accuracy is not the real score (Topic 15).</p>`,
        `<p><code>classify(tree, row, default)</code> ezhudhunga: tree dict-aa irukkura varaikkum, adhoda attribute-a eduthu, row-oda value-a paathu, andha branch-la keezha ponga. Andha value-kku branch illana (tree adha paakkala), <code>default</code> return. Label vandhaa adha return pannunga.</p><p>Appuram <code>accuracy(tree, rows, target, default)</code>: sariyaa classify aana rows-oda share. Unga data-la tree 18 train rows-layum sari, aanaa 6 test rows-la ellathilayum illa: training accuracy unmaiyaana score illa (Topic 15).</p>`],
      tests: [['a hand-made tree: house no, job yes → yes', 'classify({"house": {"yes": "yes", "no": {"job": {"yes": "yes", "no": "no"}}}}, {"house": "no", "job": "yes"}, "?") == "yes"'],
        ['a value with no branch → default', 'classify({"house": {"yes": "yes", "no": "no"}}, {"house": "maybe"}, "no") == "no" and classify({"a": {"x": {"b": {"y": "yes"}}}}, {"a": "x", "b": "z"}, "dflt") == "dflt"'],
        ['your rows: train accuracy 1.0, test accuracy 0.833 (5 of 6)', '_k_near([accuracy(_k_T, _k_tr(), "approve", "no"), accuracy(_k_T, _k_te(), "approve", "no")], [1.0, 5 / 6])'],
        ['hidden rows: the same test accuracy as the reference', '_k_near(accuracy(_k_T3, _k_te3(), "ok", "no"), _k_ACC3)']],
      hint: ['while isinstance(tree, dict): attr = list(tree)[0]; branches = tree[attr]; if row[attr] not in branches: return default; tree = branches[row[attr]]. After the loop, return tree.', 'while isinstance(tree, dict): attr = list(tree)[0]; branches = tree[attr]; if row[attr] not in branches: return default; tree = branches[row[attr]]. Loop-ku appuram tree return pannunga.'] },

    { short: 'sklearn', title: ['The same tree from scikit-learn', 'Adhe tree scikit-learn-la'],
      task: [`<p>scikit-learn needs numbers, so write <code>encode(row, attrs)</code>: 'yes' → 1, 'no' → 0, in the order of <code>attrs</code>.</p><p>Then <code>sk_tree(rows, attrs, target)</code>: <code>from sklearn.tree import DecisionTreeClassifier</code>, fit <code>DecisionTreeClassifier(criterion='entropy', random_state=0)</code> on the encoded rows and their labels, and return it. And <code>sk_predict(clf, rows, attrs)</code>: a list of its predictions.</p><p>The check compares scikit-learn's test predictions with your ID3 tree's. (The first run loads scikit-learn, which takes some seconds.)</p>`,
        `<p>scikit-learn-ku numbers venum, so <code>encode(row, attrs)</code> ezhudhunga: 'yes' → 1, 'no' → 0, <code>attrs</code> order-la.</p><p>Appuram <code>sk_tree(rows, attrs, target)</code>: <code>from sklearn.tree import DecisionTreeClassifier</code>, encode panna rows, avanga labels mela <code>DecisionTreeClassifier(criterion='entropy', random_state=0)</code> fit panni return pannunga. <code>sk_predict(clf, rows, attrs)</code>: adhoda predictions list.</p><p>Check scikit-learn test predictions-a unga ID3 tree-oda compare pannum. (Modhal run scikit-learn-a load pannum, konjam seconds aagum.)</p>`],
      tests: [['encode: job yes, house no, credit yes, income no → [1, 0, 1, 0]', 'list(encode({"job": "yes", "house": "no", "credit": "yes", "income": "no", "approve": "yes"}, list(_k_A))) == [1, 0, 1, 0]'],
        ['sk_tree uses entropy and grows to depth 3, like your tree', '(lambda c: c.criterion == "entropy" and c.get_depth() == 3)(sk_tree(_k_tr(), list(_k_A), "approve"))'],
        ['your test rows: scikit-learn predicts exactly what your ID3 tree predicts', '_k_sk(_k_tr(), _k_te()) == _k_P'],
        ['30 hidden applicants: the two trees still agree on every test row', '_k_sk(_k_tr2(), _k_te2()) == _k_P2']],
      hint: ['sk_tree: clf = DecisionTreeClassifier(criterion="entropy", random_state=0); clf.fit([encode(r, attrs) for r in rows], [r[target] for r in rows]); return clf. sk_predict: return list(clf.predict([encode(r, attrs) for r in rows])).', 'sk_tree: clf = DecisionTreeClassifier(criterion="entropy", random_state=0); clf.fit([encode(r, attrs) for r in rows], [r[target] for r in rows]); return clf. sk_predict: return list(clf.predict([encode(r, attrs) for r in rows])).'] },
  ],

  quiz: [
    { q: ['The root of your tree is <b>house</b>, with gain 0.558 (the next best is 0.147). What does that gain mean?', 'Unga tree-oda root <b>house</b>, gain 0.558 (adutha best 0.147). Andha gain-oda artham enna?'],
      opts: [['55.8% of the applicants own a house.', '55.8% applicants-ku sondha veedu irukku.'],
        ['Knowing whether the applicant owns a house removes the most uncertainty about approval: the entropy drops from 0.991 to 0.433.', 'Applicant-ku veedu irukkaa nu therinjaa approval patthina uncertainty adhigamaa kurayudhu: entropy 0.991-la irundhu 0.433-ku irangudhu.'],
        ['A house is worth 0.558 lakh in the bank\'s rules.', 'Bank rules-la veedu 0.558 lakh mathippu.']],
      ans: 1, why: ['Gain = entropy before − weighted entropy after. 0.991 − 0.558 = 0.433 is what is left after the split: every house owner was approved, so that branch is pure.', 'Gain = munnaadi entropy − appuram weighted entropy. 0.991 − 0.558 = 0.433 split-ku appuram meedhi: veedu irukura ellaarukkum approve aachu, so andha branch pure.'] },
    { q: ['Your tree is right on all 18 train rows but on only 5 of the 6 test rows. What is the honest reading?', 'Unga tree 18 train rows-layum sari, aanaa 6 test rows-la 5 dhaan. Honest-aa eppadi padikkanum?'],
      opts: [['The tree fits the train rows exactly; the test rows show how it does on applicants it has not seen, and that is the number to report.', 'Tree train rows-a exact-aa fit pannudhu; paakkaadha applicants-la epdi nu test rows kaattudhu, report panna vendiyadhu adhu dhaan.'],
        ['The test row it got wrong must be a typing mistake, so remove it.', 'Thappaana test row typing mistake-aa dhaan irukkum, adha remove pannunga.'],
        ['Train the tree on the test rows too, then it will be 100% on test.', 'Test rows-layum train pannunga, appo test-la 100% varum.']],
      ans: 0, why: ['The missed applicant had a job and high income but no house and bad credit, a case the train rows never showed. Training on the test rows would make the test score meaningless (leakage).', 'Miss aana applicant-ku velai, high income irundhuchu, aanaa veedu illa, credit mosam: train rows kaattaadha case. Test rows-la train pannaa test score-ku artham illa (leakage).'] },
    { q: ['Here scikit-learn and your ID3 tree agree on every test row, but in Topic 13 (Play Tennis) the two trees looked different. Why?', 'Inga scikit-learn-um unga ID3 tree-um ella test rows-layum othu pogudhu, aanaa Topic 13 (Play Tennis)-la rendu trees vera maadhiri irundhuchu. Yen?'],
      opts: [['scikit-learn copies ID3 exactly on every data set.', 'scikit-learn eppavume ID3-a apdiye copy pannum.'],
        ['random_state=0 makes every tree the same.', 'random_state=0 ella tree-ayum same aakkum.'],
        ['Every column here has only two values, so ID3\'s one-branch-per-value split and scikit-learn\'s yes/no split are the same split.', 'Inga ovvoru column-kkum rendu values dhaan, so ID3-oda value-kku-oru-branch split-um scikit-learn-oda yes/no split-um ore split.']],
      ans: 2, why: ['scikit-learn always splits in two (value ≤ 0.5 or not). With 3-valued columns like Outlook it needs extra splits, so the trees differ; with yes/no columns both pick the same best split at every node.', 'scikit-learn eppavume rendaa split pannum (value ≤ 0.5 aa illaya). Outlook maadhiri 3-value columns-la extra splits venum, so trees vera; yes/no columns-la rendum ovvoru node-layum adhe best split-a edukkum.'] },
  ],

  done: ['You built ID3 from scratch and checked it against scikit-learn. Your tree reads like a bank rule: own a house → approve; no house → you need a job and a good credit history. Try changing one test applicant in the file and see how both trees answer.', 'ID3-a scratch-la build panni scikit-learn-oda check panneenga. Unga tree bank rule maadhiri padikkudhu: sondha veedu → approve; veedu illana velai-um nalla credit history-um venum. File-la oru test applicant-a maathi rendu trees-um enna sollum nu paarunga.'],

  alerts: [
    { code: /math\.log\(|\blog\(/, no: /log2/, en: 'Entropy uses <b>log base 2</b>: <code>math.log2(p)</code>, not <code>math.log(p)</code>.', tg: 'Entropy-ku <b>log base 2</b>: <code>math.log2(p)</code>, <code>math.log(p)</code> illa.' },
    { code: /info_gain\([^)]*\)\s*>=\s*info_gain/, en: 'On a tie the attribute that comes <b>first</b> must stay: use <code>&gt;</code>, not <code>&gt;=</code>.', tg: 'Tie aanaa <b>modhalla</b> varra attribute irukkanum: <code>&gt;</code> use pannunga, <code>&gt;=</code> illa.' },
    { code: /criterion\s*=\s*['"]gini['"]/, en: 'ID3 uses entropy: <code>criterion=\'entropy\'</code>. Gini is CART\'s measure (Topic 17).', tg: 'ID3 entropy use pannum: <code>criterion=\'entropy\'</code>. Gini CART-oda measure (Topic 17).' },
    { err: /KeyError/, en: '<b>KeyError</b> in classify: the row has a value with no branch. Check <code>if row[attr] not in branches: return default</code> before going down.', tg: 'classify-la <b>KeyError</b>: row-la branch illaadha value irukku. Keezha poradhukku munnaadi <code>if row[attr] not in branches: return default</code> check pannunga.' },
  ],

  wrongs: [
    [1, `# ===== Stage 1: Entropy =====
def entropy(labels):
    n = len(labels)
    return -sum(c / n * math.log(c / n) for c in Counter(labels).values())
`],
    [2, `# ===== Stage 2: Information gain and the best attribute =====
def info_gain(rows, attr, target):
    values = set(r[attr] for r in rows)
    after = sum(entropy([r[target] for r in rows if r[attr] == v]) for v in values) / len(values)
    return entropy([r[target] for r in rows]) - after

def best_attribute(rows, attrs, target):
    best = attrs[0]
    for a in attrs:
        if info_gain(rows, a, target) > info_gain(rows, best, target):
            best = a
    return best
`],
    [2, `# ===== Stage 2: Information gain and the best attribute =====
def info_gain(rows, attr, target):
    before = entropy([r[target] for r in rows])
    after = 0.0
    for v in set(r[attr] for r in rows):
        part = [r[target] for r in rows if r[attr] == v]
        after += len(part) / len(rows) * entropy(part)
    return before - after

def best_attribute(rows, attrs, target):
    best = attrs[0]
    for a in attrs:
        if info_gain(rows, a, target) >= info_gain(rows, best, target):
            best = a
    return best
`],
    [3, `# ===== Stage 3: Build the tree with ID3 =====
def id3(rows, attrs, target):
    labels = [r[target] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    if not attrs:
        return labels[0]
    a = best_attribute(rows, attrs, target)
    rest = [x for x in attrs if x != a]
    branches = {}
    for r in rows:
        v = r[a]
        if v not in branches:
            branches[v] = id3([x for x in rows if x[a] == v], rest, target)
    return {a: branches}
`],
    [4, `# ===== Stage 4: Classify new applicants =====
def classify(tree, row, default):
    while isinstance(tree, dict):
        attr = list(tree)[0]
        tree = tree[attr].get(row[attr])
    return tree

def accuracy(tree, rows, target, default):
    return sum(classify(tree, r, default) == r[target] for r in rows) / len(rows)
`],
    [5, `# ===== Stage 5: The same tree from scikit-learn =====
def encode(row, attrs):
    return [1 if row[a] == 'yes' else 0 for a in attrs]

def sk_tree(rows, attrs, target):
    from sklearn.tree import DecisionTreeClassifier
    clf = DecisionTreeClassifier(random_state=0)
    clf.fit([encode(r, attrs) for r in rows], [r[target] for r in rows])
    return clf

def sk_predict(clf, rows, attrs):
    return list(clf.predict([encode(r, attrs) for r in rows]))
`],
  ],
});
