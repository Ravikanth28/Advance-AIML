/* 📦 Unit III project: SMS spam with your own Naive Bayes, against a random forest and AdaBoost, compared fairly (opens after Topic 34).
   Format: docs/AUTHORING.md section 9. Naive Bayes is plain Python, so its numbers are exact. The random forest and AdaBoost
   references are computed in the browser with the same scikit-learn, so the checks do not depend on its version.
   Hidden checks: a 4-message corpus (stage 2) and the same 40 messages split the other way (first 10 = test). */
PROJECTS.push({
  id: 'u3',
  title: ['Is this SMS spam? Three models, one fair race', 'Indha SMS spam-aa? Moonu models, ore fair race'],
  sub: ['Naive Bayes from scratch, then a random forest and AdaBoost on the same features, judged by the same test.', 'Scratch-la Naive Bayes, appuram adhe features-la random forest, AdaBoost, ore test-la judge.'],
  story: [`<p>Your phone gets messages like "You have won a free recharge, click the link" next to "Class is shifted to room 204". You have 40 labelled SMS: 20 <b>spam</b> and 20 <b>ham</b> (normal). The first 30 are for training, the last 10 for testing.</p>
<p>You will write Naive Bayes yourself (Topics 26 and 27): count words per class, add Laplace smoothing, compare log-probabilities. Then you will run two ensembles from Unit III, a random forest (Topic 30) and AdaBoost (Topic 31), and compare all three <b>fairly</b>: same split, same features, fixed random seeds, and more than one number (accuracy, precision and recall for spam).</p>`,
    `<p>Unga phone-ku "You have won a free recharge, click the link" maadhiri messages "Class is shifted to room 204" pakkathula varum. Ungakitta 40 label panna SMS irukku: 20 <b>spam</b>, 20 <b>ham</b> (normal). Modhal 30 training-ku, kadaisi 10 testing-ku.</p>
<p>Naive Bayes-a neengale ezhudhuveenga (Topics 26, 27): class-wise words count, Laplace smoothing, log-probabilities compare. Appuram Unit III-oda rendu ensembles, random forest (Topic 30), AdaBoost (Topic 31) run panni, moonaiyum <b>fair-aa</b> compare pannuveenga: same split, same features, fixed random seeds, oru number-ku mela (spam-ku accuracy, precision, recall).</p>`],
  table: `<table class="t mini"><tr><th>label</th><th>message</th></tr><tr><td>ham</td><td>Send me the notes for unit 3 please</td></tr><tr><td>spam</td><td>Exclusive deal: free movie tickets for you. Reply now to claim</td></tr><tr><td>spam</td><td>URGENT: your bank account will be blocked. Update KYC now at the link</td></tr><tr><td colspan="2">… 40 messages in the file below (30 train, 10 test)</td></tr></table>`,

  starter: `# Unit III project: is this SMS spam? Naive Bayes against a random forest and AdaBoost
import math
import re
from collections import Counter

messages = [
    ('ham', "Send me the notes for unit 3 please"),
    ('ham', "The bus is late today, I will be there by 9"),
    ('ham', "Amma said dinner is ready, come home soon"),
    ('spam', "Exclusive deal: free movie tickets for you. Reply now to claim"),
    ('spam', "Free offer: 2 GB data free for 30 days. Click to activate now"),
    ('spam', "You are the lucky winner of Rs 25 lakh. Call now to claim"),
    ('ham', "Lab exam starts at 2 pm, bring your record"),
    ('spam', "URGENT: your bank account will be blocked. Update KYC now at the link"),
    ('spam', "Urgent: your SIM will be blocked today. Call now to stop it"),
    ('ham', "The library is closed tomorrow for the holiday"),
    ('ham', "Did you finish the decision tree code?"),
    ('ham', "Call me when you are free today"),
    ('spam', "Limited offer! Flat 70% off on all shoes. Shop now, offer ends tonight"),
    ('ham', "I reached home, will call you later"),
    ('spam', "Congratulations! You have won a free recharge of Rs 500. Click the link to claim now"),
    ('spam', "Win cash prize daily! Reply YES to join the lucky draw"),
    ('ham', "Let us study for the internal exam together tomorrow"),
    ('ham', "Class is shifted to room 204 tomorrow at 10"),
    ('spam', "Cash back offer: get Rs 200 free on your next recharge. Claim now"),
    ('spam', "Dear customer, claim your free gift voucher now. Click the link"),
    ('ham', "Are you coming to the cricket match in the evening?"),
    ('spam', "Your number is selected for a cash reward of Rs 10000. Send your bank details"),
    ('ham', "Happy birthday da! Have a great day"),
    ('spam', "Congratulations, your loan is approved. Pay the processing fee to get the cash"),
    ('spam', "Get a personal loan in 5 minutes, no documents. Call now"),
    ('spam', "Win a free trip to Goa! Click the link to enter the lucky draw"),
    ('spam', "Free credit card with zero fee. Apply now, instant approval"),
    ('ham', "Please bring the charger when you come"),
    ('ham', "Shall we go for lunch after the class?"),
    ('ham', "Meeting with the project guide at 3 pm today"),
    ('ham', "The ML assignment is due on Friday, don't forget"),
    ('spam', "Your KYC is pending, account blocked in 24 hours. Click to update"),
    ('ham', "Your parcel was left with the watchman"),
    ('ham', "Can you send me the lab record photos tonight?"),
    ('spam', "Hot deal! Buy one get one free. Offer valid today only"),
    ('spam', "Earn Rs 5000 daily from home. Join free now, limited seats"),
    ('spam', "You have won an iPhone in our lucky draw. Claim your prize today"),
    ('ham', "Appa is asking when you will come home"),
    ('ham', "Thanks for the notes, they were really useful"),
    ('spam', "Claim your free prize now, only today. Click the link")
]
texts = [t for label, t in messages]
labels = [label for label, t in messages]
train_texts, train_labels = texts[:30], labels[:30]
test_texts, test_labels = texts[30:], labels[30:]      # 5 spam and 5 ham

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Words =====
def tokens(text):
    # lower case, then every run of letters and digits: re.findall('[a-z0-9]+', ...)
    # "Win Rs 500 NOW!" -> ['win', 'rs', '500', 'now']
    return []

def word_counts(texts):
    # a Counter of all the tokens in these texts
    return Counter()

show('Stage 1  top spam words:', lambda: word_counts([t for t, y in zip(train_texts, train_labels) if y == 'spam']).most_common(5))

# ===== Stage 2: Naive Bayes, with Laplace smoothing =====
def train_nb(texts, labels):
    # keep what log_scores needs: how many messages per class, a Counter of words per class,
    # the total number of words per class, and the vocabulary (every word seen in training)
    return {}

def log_scores(model, text):
    # for each class c: log P(c) + the sum over the tokens of the text that are in the vocabulary of
    #   log( (count of the word in class c + 1) / (total words in class c + size of the vocabulary) )
    # a word that appears twice counts twice. Return {class: score}
    return {}

show('Stage 2  scores for the first test message:', lambda: log_scores(train_nb(train_texts, train_labels), test_texts[0]))

# ===== Stage 3: Predict and measure =====
def predict_nb(model, text):
    # 'spam' if its score is higher than ham's, else 'ham'
    return 'ham'

def precision_recall(true, pred, positive):
    # precision = TP / (TP + FP) (0.0 when nothing was predicted positive), recall = TP / (TP + FN)
    return 0.0, 0.0

show('Stage 3  NB on the test messages:', lambda: [predict_nb(train_nb(train_texts, train_labels), t) for t in test_texts])

# ===== Stage 4: Features for scikit-learn =====
def features(train_texts, test_texts):
    # from sklearn.feature_extraction.text import CountVectorizer
    # learn the vocabulary from the TRAIN texts only; turn both lists into count matrices
    # return X_train, X_test
    return None, None

show('Stage 4  shapes:', lambda: [getattr(x, 'shape', None) for x in features(train_texts, test_texts)])

# ===== Stage 5: A fair comparison =====
def compare(train_texts, train_labels, test_texts, test_labels):
    # the same split and the same features for every model:
    #   'naive_bayes':   your train_nb and predict_nb
    #   'random_forest': RandomForestClassifier(n_estimators=100, random_state=0) on features(...)
    #   'adaboost':      AdaBoostClassifier(n_estimators=50, random_state=0) on features(...)
    #   (both from sklearn.ensemble)
    # for each: (accuracy, precision, recall) on the test messages, with 'spam' as positive
    return {}

show('Stage 5  (accuracy, precision, recall):', lambda: compare(train_texts, train_labels, test_texts, test_labels))
`,

  sol: `# Unit III project: is this SMS spam? Naive Bayes against a random forest and AdaBoost
import math
import re
from collections import Counter

messages = [
    ('ham', "Send me the notes for unit 3 please"),
    ('ham', "The bus is late today, I will be there by 9"),
    ('ham', "Amma said dinner is ready, come home soon"),
    ('spam', "Exclusive deal: free movie tickets for you. Reply now to claim"),
    ('spam', "Free offer: 2 GB data free for 30 days. Click to activate now"),
    ('spam', "You are the lucky winner of Rs 25 lakh. Call now to claim"),
    ('ham', "Lab exam starts at 2 pm, bring your record"),
    ('spam', "URGENT: your bank account will be blocked. Update KYC now at the link"),
    ('spam', "Urgent: your SIM will be blocked today. Call now to stop it"),
    ('ham', "The library is closed tomorrow for the holiday"),
    ('ham', "Did you finish the decision tree code?"),
    ('ham', "Call me when you are free today"),
    ('spam', "Limited offer! Flat 70% off on all shoes. Shop now, offer ends tonight"),
    ('ham', "I reached home, will call you later"),
    ('spam', "Congratulations! You have won a free recharge of Rs 500. Click the link to claim now"),
    ('spam', "Win cash prize daily! Reply YES to join the lucky draw"),
    ('ham', "Let us study for the internal exam together tomorrow"),
    ('ham', "Class is shifted to room 204 tomorrow at 10"),
    ('spam', "Cash back offer: get Rs 200 free on your next recharge. Claim now"),
    ('spam', "Dear customer, claim your free gift voucher now. Click the link"),
    ('ham', "Are you coming to the cricket match in the evening?"),
    ('spam', "Your number is selected for a cash reward of Rs 10000. Send your bank details"),
    ('ham', "Happy birthday da! Have a great day"),
    ('spam', "Congratulations, your loan is approved. Pay the processing fee to get the cash"),
    ('spam', "Get a personal loan in 5 minutes, no documents. Call now"),
    ('spam', "Win a free trip to Goa! Click the link to enter the lucky draw"),
    ('spam', "Free credit card with zero fee. Apply now, instant approval"),
    ('ham', "Please bring the charger when you come"),
    ('ham', "Shall we go for lunch after the class?"),
    ('ham', "Meeting with the project guide at 3 pm today"),
    ('ham', "The ML assignment is due on Friday, don't forget"),
    ('spam', "Your KYC is pending, account blocked in 24 hours. Click to update"),
    ('ham', "Your parcel was left with the watchman"),
    ('ham', "Can you send me the lab record photos tonight?"),
    ('spam', "Hot deal! Buy one get one free. Offer valid today only"),
    ('spam', "Earn Rs 5000 daily from home. Join free now, limited seats"),
    ('spam', "You have won an iPhone in our lucky draw. Claim your prize today"),
    ('ham', "Appa is asking when you will come home"),
    ('ham', "Thanks for the notes, they were really useful"),
    ('spam', "Claim your free prize now, only today. Click the link")
]
texts = [t for label, t in messages]
labels = [label for label, t in messages]
train_texts, train_labels = texts[:30], labels[:30]
test_texts, test_labels = texts[30:], labels[30:]      # 5 spam and 5 ham

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

# ===== Stage 1: Words =====
def tokens(text):
    return re.findall('[a-z0-9]+', text.lower())

def word_counts(texts):
    c = Counter()
    for t in texts:
        c.update(tokens(t))
    return c

show('Stage 1  top spam words:', lambda: word_counts([t for t, y in zip(train_texts, train_labels) if y == 'spam']).most_common(5))

# ===== Stage 2: Naive Bayes, with Laplace smoothing =====
def train_nb(texts, labels):
    model = {'n': Counter(labels), 'words': {}, 'total': {}, 'vocab': set()}
    for c in model['n']:
        model['words'][c] = word_counts([t for t, y in zip(texts, labels) if y == c])
        model['total'][c] = sum(model['words'][c].values())
        model['vocab'] |= set(model['words'][c])
    return model

def log_scores(model, text):
    v = len(model['vocab'])
    n = sum(model['n'].values())
    scores = {}
    for c in model['n']:
        s = math.log(model['n'][c] / n)
        for w in tokens(text):
            if w in model['vocab']:
                s += math.log((model['words'][c][w] + 1) / (model['total'][c] + v))
        scores[c] = s
    return scores

show('Stage 2  scores for the first test message:', lambda: log_scores(train_nb(train_texts, train_labels), test_texts[0]))

# ===== Stage 3: Predict and measure =====
def predict_nb(model, text):
    s = log_scores(model, text)
    return 'spam' if s['spam'] > s['ham'] else 'ham'

def precision_recall(true, pred, positive):
    tp = sum(1 for t, p in zip(true, pred) if t == positive and p == positive)
    fp = sum(1 for t, p in zip(true, pred) if t != positive and p == positive)
    fn = sum(1 for t, p in zip(true, pred) if t == positive and p != positive)
    precision = tp / (tp + fp) if tp + fp else 0.0
    return precision, tp / (tp + fn)

show('Stage 3  NB on the test messages:', lambda: [predict_nb(train_nb(train_texts, train_labels), t) for t in test_texts])

# ===== Stage 4: Features for scikit-learn =====
def features(train_texts, test_texts):
    from sklearn.feature_extraction.text import CountVectorizer
    vec = CountVectorizer()
    X_train = vec.fit_transform(train_texts)
    X_test = vec.transform(test_texts)
    return X_train, X_test

show('Stage 4  shapes:', lambda: [getattr(x, 'shape', None) for x in features(train_texts, test_texts)])

# ===== Stage 5: A fair comparison =====
def compare(train_texts, train_labels, test_texts, test_labels):
    from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
    def measure(pred):
        acc = sum(t == p for t, p in zip(test_labels, pred)) / len(test_labels)
        return (acc,) + precision_recall(test_labels, pred, 'spam')
    model = train_nb(train_texts, train_labels)
    result = {'naive_bayes': measure([predict_nb(model, t) for t in test_texts])}
    X_train, X_test = features(train_texts, test_texts)
    for name, clf in (('random_forest', RandomForestClassifier(n_estimators=100, random_state=0)),
                      ('adaboost', AdaBoostClassifier(n_estimators=50, random_state=0))):
        clf.fit(X_train, train_labels)
        result[name] = measure(list(clf.predict(X_test)))
    return result

show('Stage 5  (accuracy, precision, recall):', lambda: compare(train_texts, train_labels, test_texts, test_labels))
`,

  prelude: `import math as _k_m, re as _k_re
_k_MS = [
    ('ham', "Send me the notes for unit 3 please"),
    ('ham', "The bus is late today, I will be there by 9"),
    ('ham', "Amma said dinner is ready, come home soon"),
    ('spam', "Exclusive deal: free movie tickets for you. Reply now to claim"),
    ('spam', "Free offer: 2 GB data free for 30 days. Click to activate now"),
    ('spam', "You are the lucky winner of Rs 25 lakh. Call now to claim"),
    ('ham', "Lab exam starts at 2 pm, bring your record"),
    ('spam', "URGENT: your bank account will be blocked. Update KYC now at the link"),
    ('spam', "Urgent: your SIM will be blocked today. Call now to stop it"),
    ('ham', "The library is closed tomorrow for the holiday"),
    ('ham', "Did you finish the decision tree code?"),
    ('ham', "Call me when you are free today"),
    ('spam', "Limited offer! Flat 70% off on all shoes. Shop now, offer ends tonight"),
    ('ham', "I reached home, will call you later"),
    ('spam', "Congratulations! You have won a free recharge of Rs 500. Click the link to claim now"),
    ('spam', "Win cash prize daily! Reply YES to join the lucky draw"),
    ('ham', "Let us study for the internal exam together tomorrow"),
    ('ham', "Class is shifted to room 204 tomorrow at 10"),
    ('spam', "Cash back offer: get Rs 200 free on your next recharge. Claim now"),
    ('spam', "Dear customer, claim your free gift voucher now. Click the link"),
    ('ham', "Are you coming to the cricket match in the evening?"),
    ('spam', "Your number is selected for a cash reward of Rs 10000. Send your bank details"),
    ('ham', "Happy birthday da! Have a great day"),
    ('spam', "Congratulations, your loan is approved. Pay the processing fee to get the cash"),
    ('spam', "Get a personal loan in 5 minutes, no documents. Call now"),
    ('spam', "Win a free trip to Goa! Click the link to enter the lucky draw"),
    ('spam', "Free credit card with zero fee. Apply now, instant approval"),
    ('ham', "Please bring the charger when you come"),
    ('ham', "Shall we go for lunch after the class?"),
    ('ham', "Meeting with the project guide at 3 pm today"),
    ('ham', "The ML assignment is due on Friday, don't forget"),
    ('spam', "Your KYC is pending, account blocked in 24 hours. Click to update"),
    ('ham', "Your parcel was left with the watchman"),
    ('ham', "Can you send me the lab record photos tonight?"),
    ('spam', "Hot deal! Buy one get one free. Offer valid today only"),
    ('spam', "Earn Rs 5000 daily from home. Join free now, limited seats"),
    ('spam', "You have won an iPhone in our lucky draw. Claim your prize today"),
    ('ham', "Appa is asking when you will come home"),
    ('ham', "Thanks for the notes, they were really useful"),
    ('spam', "Claim your free prize now, only today. Click the link")
]
_k_X = [t for y, t in _k_MS]
_k_Y = [y for y, t in _k_MS]
def _k_tok(t): return _k_re.findall('[a-z0-9]+', t.lower())
def _k_nb(xs, ys):
    cl = sorted(set(ys)); cnt = {c: {} for c in cl}
    for t, c in zip(xs, ys):
        for w in _k_tok(t): cnt[c][w] = cnt[c].get(w, 0) + 1
    voc = set(w for c in cl for w in cnt[c])
    return cl, {c: ys.count(c) for c in cl}, cnt, {c: sum(cnt[c].values()) for c in cl}, voc, len(ys)
def _k_ls(m, t):
    cl, n, cnt, tot, voc, N = m
    return {c: _k_m.log(n[c] / N) + sum(_k_m.log((cnt[c].get(w, 0) + 1) / (tot[c] + len(voc))) for w in _k_tok(t) if w in voc) for c in cl}
def _k_pnb(m, t):
    s = _k_ls(m, t); return 'spam' if s['spam'] > s['ham'] else 'ham'
def _k_meas(ty, p):
    tp = sum(a == 'spam' and b == 'spam' for a, b in zip(ty, p)); fp = sum(a != 'spam' and b == 'spam' for a, b in zip(ty, p)); fn = sum(a == 'spam' and b != 'spam' for a, b in zip(ty, p))
    return (sum(a == b for a, b in zip(ty, p)) / len(ty), tp / (tp + fp) if tp + fp else 0.0, tp / (tp + fn))
def _k_near(a, b, tol=1e-9):
    try:
        if isinstance(b, dict): return set(a) == set(b) and all(_k_near(a[k], b[k], tol) for k in b)
        if isinstance(b, (list, tuple)): return len(a) == len(b) and all(_k_near(p, q, tol) for p, q in zip(a, b))
        if isinstance(b, str): return a == b
        return abs(a - b) <= tol
    except Exception: return False
_k_TX = ['win cash now', 'cash prize now now', 'see you at class', 'class at ten']
_k_TY = ['spam', 'spam', 'ham', 'ham']
_k_SPLITS = {'main': (_k_X[:30], _k_Y[:30], _k_X[30:], _k_Y[30:]), 'other': (_k_X[10:], _k_Y[10:], _k_X[:10], _k_Y[:10])}
def _k_dense(X): return (X.toarray() if hasattr(X, 'toarray') else __import__('numpy').asarray(X)).tolist()
def _k_feat(trx, tex):
    from sklearn.feature_extraction.text import CountVectorizer
    v = CountVectorizer(); return v.fit_transform(trx).toarray().tolist(), v.transform(tex).toarray().tolist()
def _k_featok(key):
    trx, _, tex, _ = _k_SPLITS[key]
    a, b = features(list(trx), list(tex)); ra, rb = _k_feat(trx, tex)
    return _k_dense(a) == ra and _k_dense(b) == rb
_k_CACHE = {}
def _k_cmp(key):
    if key not in _k_CACHE:
        from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
        from sklearn.feature_extraction.text import CountVectorizer
        trx, trY, tex, teY = _k_SPLITS[key]
        m = _k_nb(trx, trY); out = {'naive_bayes': _k_meas(teY, [_k_pnb(m, t) for t in tex])}
        v = CountVectorizer(); A = v.fit_transform(trx); B = v.transform(tex)
        for nm, c in (('random_forest', RandomForestClassifier(n_estimators=100, random_state=0)), ('adaboost', AdaBoostClassifier(n_estimators=50, random_state=0))):
            out[nm] = _k_meas(teY, [str(p) for p in c.fit(A, trY).predict(B)])
        _k_CACHE[key] = out
    return _k_CACHE[key]
def _k_cmpok(key, names):
    got = compare(*[list(x) for x in _k_SPLITS[key]]); ref = _k_cmp(key)
    return set(got) == set(ref) and all(_k_near(tuple(got[k]), ref[k]) for k in names)
`,

  stages: [
    { short: 'Words', title: ['Words and word counts', 'Words, word counts'],
      task: [`<p>A model cannot read sentences, only counts. Write <code>tokens(text)</code>: lower-case the text, then take every run of letters and digits with <code>re.findall('[a-z0-9]+', …)</code>. "Win Rs 500 NOW!" becomes <code>['win', 'rs', '500', 'now']</code>.</p><p>Then <code>word_counts(texts)</code>: a <code>Counter</code> of all the tokens in a list of texts. Press Run: the top words of the spam messages already look like spam.</p>`,
        `<p>Model-aal sentences padikka mudiyaadhu, counts mattum dhaan. <code>tokens(text)</code> ezhudhunga: text-a lower-case panni, <code>re.findall('[a-z0-9]+', …)</code>-la letters, digits-oda ovvoru run-ayum edunga. "Win Rs 500 NOW!" → <code>['win', 'rs', '500', 'now']</code>.</p><p>Appuram <code>word_counts(texts)</code>: texts list-la irukura ella tokens-oda <code>Counter</code>. Run press pannunga: spam messages-oda top words-e spam maadhiri theriyum.</p>`],
      tests: [['tokens("Win Rs 500 NOW!") → [win, rs, 500, now]', 'tokens("Win Rs 500 NOW!") == ["win", "rs", "500", "now"]'],
        ['punctuation splits words: "don\'t, OK?" → [don, t, ok]', 'tokens("don\'t, OK?") == ["don", "t", "ok"]'],
        ['word_counts of "win win cash" and "Cash now" → win 2, cash 2, now 1', 'dict(word_counts(["win win cash", "Cash now"])) == {"win": 2, "cash": 2, "now": 1}']],
      hint: ['tokens: return re.findall(\'[a-z0-9]+\', text.lower()). word_counts: c = Counter(), then c.update(tokens(t)) for every text.', 'tokens: return re.findall(\'[a-z0-9]+\', text.lower()). word_counts: c = Counter(), appuram ovvoru text-kkum c.update(tokens(t)).'] },

    { short: 'Naive Bayes', title: ['Naive Bayes with Laplace smoothing', 'Laplace smoothing-oda Naive Bayes'],
      task: [`<p>Write <code>train_nb(texts, labels)</code>. It can return any object you like (a dict is easiest) holding: the number of messages per class, a Counter of words per class, the total number of words per class, and the vocabulary (every word seen in training).</p><p>Then <code>log_scores(model, text)</code> → <code>{class: score}</code>, where score = log P(c) + Σ log P(w | c) over the tokens of the text that are in the vocabulary, with <b>Laplace smoothing</b>: P(w | c) = (count of w in c + 1) / (total words in c + size of the vocabulary) (Topic 27). Logs turn a product of tiny numbers into a sum, so nothing rounds to 0.</p>`,
        `<p><code>train_nb(texts, labels)</code> ezhudhunga. Edhu venaalum return pannalaam (dict easy): class-wise messages ennikkai, class-wise words Counter, class-wise mottha words, vocabulary (training-la paatha ella words).</p><p>Appuram <code>log_scores(model, text)</code> → <code>{class: score}</code>, score = log P(c) + Σ log P(w | c), text-oda vocabulary-la irukura tokens mela, <b>Laplace smoothing</b>-oda: P(w | c) = (c-la w count + 1) / (c-la mottha words + vocabulary size) (Topic 27). Logs chinna numbers-oda product-a sum-aa maathum, so edhuvum 0-ku round aagaadhu.</p>`],
      tests: [['hidden 4-message corpus: the scores of "cash class now" match the reference', '_k_near(log_scores(train_nb(list(_k_TX), list(_k_TY)), "cash class now"), _k_ls(_k_nb(_k_TX, _k_TY), "cash class now"))'],
        ['a word that appears twice counts twice: "now now cash"', '_k_near(log_scores(train_nb(list(_k_TX), list(_k_TY)), "now now cash"), _k_ls(_k_nb(_k_TX, _k_TY), "now now cash"))'],
        ['an unseen word ("free") is skipped, a known one still counts', '_k_near(log_scores(train_nb(list(_k_TX), list(_k_TY)), "free cash"), _k_ls(_k_nb(_k_TX, _k_TY), "free cash"))'],
        ['your 30 training messages: the scores of every test message match the reference', 'all(_k_near(log_scores(train_nb(_k_X[:30], _k_Y[:30]), t), _k_ls(_k_nb(_k_X[:30], _k_Y[:30]), t)) for t in _k_X[30:])']],
      hint: ['In log_scores: v = len(vocabulary); for each class c: s = math.log(n[c] / total messages); for w in tokens(text): if w in vocabulary: s += math.log((words[c][w] + 1) / (total[c] + v)). A Counter gives 0 for a missing word.', 'log_scores-la: v = len(vocabulary); ovvoru class c-kkum: s = math.log(n[c] / mottha messages); for w in tokens(text): if w in vocabulary: s += math.log((words[c][w] + 1) / (total[c] + v)). Illaadha word-kku Counter 0 kudukkum.'] },

    { short: 'Predict', title: ['Predict, then precision and recall', 'Predict, appuram precision, recall'],
      task: [`<p>Write <code>predict_nb(model, text)</code>: 'spam' if the spam score is higher, else 'ham'. Then <code>precision_recall(true, pred, positive)</code>: precision = TP / (TP + FP) (use 0.0 when nothing was predicted positive) and recall = TP / (TP + FN).</p><p>Why not only accuracy? A filter that flags your friend's message as spam (a false positive) hurts more than one spam that gets through. Precision says how many flagged messages really were spam; recall says how much of the spam was caught.</p>`,
        `<p><code>predict_nb(model, text)</code> ezhudhunga: spam score adhigam na 'spam', illana 'ham'. Appuram <code>precision_recall(true, pred, positive)</code>: precision = TP / (TP + FP) (edhuvum positive-aa predict aagalana 0.0) and recall = TP / (TP + FN).</p><p>Yen accuracy mattum podhaadhu? Friend message-a spam-aa flag panradhu (false positive), oru spam ulla varradha vida mosam. Precision: flag aanadhula evvalavu unmaiyaa spam; recall: spam-la evvalavu pidichadhu.</p>`],
      tests: [['hand-made: true [s, s, s, h, h], pred [s, h, h, s, h] → precision 0.5, recall 0.333', '_k_near(precision_recall(["spam", "spam", "spam", "ham", "ham"], ["spam", "ham", "ham", "spam", "ham"], "spam"), (0.5, 1 / 3))'],
        ['nothing predicted positive → precision 0.0', '_k_near(precision_recall(["spam", "ham"], ["ham", "ham"], "spam"), (0.0, 0.0))'],
        ['your test messages: the same 10 predictions as the reference (9 right; one ham is flagged as spam)', '[predict_nb(train_nb(_k_X[:30], _k_Y[:30]), t) for t in _k_X[30:]] == [_k_pnb(_k_nb(_k_X[:30], _k_Y[:30]), t) for t in _k_X[30:]]'],
        ['hidden split (first 10 messages as test): the same predictions as the reference', '[predict_nb(train_nb(_k_X[10:], _k_Y[10:]), t) for t in _k_X[:10]] == [_k_pnb(_k_nb(_k_X[10:], _k_Y[10:]), t) for t in _k_X[:10]]']],
      hint: ['tp = sum(1 for t, p in zip(true, pred) if t == positive and p == positive); fp: t != positive and p == positive; fn: t == positive and p != positive. precision = tp / (tp + fp) if tp + fp else 0.0.', 'tp = sum(1 for t, p in zip(true, pred) if t == positive and p == positive); fp: t != positive and p == positive; fn: t == positive and p != positive. precision = tp / (tp + fp) if tp + fp else 0.0.'] },

    { short: 'Features', title: ['Features for scikit-learn, without leakage', 'scikit-learn-ku features, leakage illaama'],
      task: [`<p>scikit-learn's models need a matrix of numbers. Write <code>features(train_texts, test_texts)</code> with <code>from sklearn.feature_extraction.text import CountVectorizer</code>: make one <code>CountVectorizer()</code>, learn the vocabulary with <code>fit_transform</code> on the <b>train</b> texts, and only <code>transform</code> the test texts. Return <code>X_train, X_test</code>.</p><p>Fitting on all 40 messages would give the test messages' own words a column: information from the test set leaking into training. Calling <code>fit_transform</code> on the test texts would build a different vocabulary, so the columns would not match. (The first run loads scikit-learn, which takes some seconds.)</p>`,
        `<p>scikit-learn models-ku numbers matrix venum. <code>from sklearn.feature_extraction.text import CountVectorizer</code>-oda <code>features(train_texts, test_texts)</code> ezhudhunga: oru <code>CountVectorizer()</code> panni, <b>train</b> texts mela <code>fit_transform</code>-la vocabulary kathukkonga, test texts-a <code>transform</code> mattum pannunga. <code>X_train, X_test</code> return pannunga.</p><p>40 messages mela fit pannaa test messages-oda sondha words-kku column kidaikkum: test set information training-kulla leak aagum. Test texts mela <code>fit_transform</code> pannaa vera vocabulary varum, columns match aagaadhu. (Modhal run scikit-learn-a load pannum, konjam seconds aagum.)</p>`],
      tests: [['your split: 30 × 160 and 10 × 160 (the 160 words of the train messages)', '(lambda a, b: a.shape[0] == 30 and b.shape[0] == 10 and a.shape[1] == b.shape[1] == len(_k_feat(_k_X[:30], [])[0][0]))(*features(_k_X[:30], _k_X[30:]))'],
        ['the counts match the reference, so the vocabulary came from the train texts only', '_k_featok("main")'],
        ['hidden split: the same (no words from the test messages)', '_k_featok("other")']],
      hint: ['vec = CountVectorizer(); X_train = vec.fit_transform(train_texts); X_test = vec.transform(test_texts); return X_train, X_test', 'vec = CountVectorizer(); X_train = vec.fit_transform(train_texts); X_test = vec.transform(test_texts); return X_train, X_test'] },

    { short: 'Fair race', title: ['A fair comparison of three models', 'Moonu models-oda fair comparison'],
      task: [`<p>Write <code>compare(train_texts, train_labels, test_texts, test_labels)</code>. Every model gets the same split and the same features:</p><ul><li><code>'naive_bayes'</code>: your <code>train_nb</code> and <code>predict_nb</code>;</li><li><code>'random_forest'</code>: <code>RandomForestClassifier(n_estimators=100, random_state=0)</code> on <code>features(…)</code>;</li><li><code>'adaboost'</code>: <code>AdaBoostClassifier(n_estimators=50, random_state=0)</code> on the same features (both from <code>sklearn.ensemble</code>).</li></ul><p>For each, return <code>(accuracy, precision, recall)</code> on the test messages, with 'spam' as positive. The fixed <code>random_state</code> makes the forest and the boosting give the same answer every run, so the race can be repeated.</p>`,
        `<p><code>compare(train_texts, train_labels, test_texts, test_labels)</code> ezhudhunga. Ella model-kkum same split, same features:</p><ul><li><code>'naive_bayes'</code>: unga <code>train_nb</code>, <code>predict_nb</code>;</li><li><code>'random_forest'</code>: <code>features(…)</code> mela <code>RandomForestClassifier(n_estimators=100, random_state=0)</code>;</li><li><code>'adaboost'</code>: adhe features mela <code>AdaBoostClassifier(n_estimators=50, random_state=0)</code> (rendum <code>sklearn.ensemble</code>-la irundhu).</li></ul><p>Ovvonnukkum test messages-la <code>(accuracy, precision, recall)</code> return pannunga, 'spam' positive. Fixed <code>random_state</code> forest-um boosting-um ovvoru run-layum same answer kudukka vaikkum, so race-a thirumba panna mudiyum.</p>`],
      tests: [['Naive Bayes on your test messages: accuracy 0.9, precision 0.833, recall 1.0', '_k_near(tuple(compare(_k_X[:30], _k_Y[:30], _k_X[30:], _k_Y[30:])["naive_bayes"]), (0.9, 5 / 6, 1.0))'],
        ['random forest and AdaBoost: the same numbers as the reference with the same settings', '_k_cmpok("main", ["naive_bayes", "random_forest", "adaboost"])'],
        ['hidden split (first 10 as test): all three models match the reference', '_k_cmpok("other", ["naive_bayes", "random_forest", "adaboost"])']],
      hint: ['Write a small helper inside compare: measure(pred) returns (accuracy,) + precision_recall(test_labels, pred, "spam"). Then X_train, X_test = features(...); for each classifier: clf.fit(X_train, train_labels); result[name] = measure(list(clf.predict(X_test))).', 'compare-kulla oru chinna helper: measure(pred) (accuracy,) + precision_recall(test_labels, pred, "spam") return pannum. Appuram X_train, X_test = features(...); ovvoru classifier-kkum: clf.fit(X_train, train_labels); result[name] = measure(list(clf.predict(X_test))).'] },
  ],

  quiz: [
    { q: ['Why must the CountVectorizer learn its vocabulary from the <b>train</b> messages only?', 'CountVectorizer yen <b>train</b> messages-la irundhu mattum vocabulary kathukkanum?'],
      opts: [['It is faster with fewer messages.', 'Kammi messages-la vegamaa irukkum.'],
        ['Otherwise the test messages\' own words become columns: the test set leaks into training, and a real new SMS would never get that advantage.', 'Illana test messages-oda sondha words columns aagum: test set training-kulla leak aagum, unmaiyaana pudhu SMS-kku andha advantage kidaikkaadhu.'],
        ['scikit-learn gives an error if you fit on all 40.', '40 mela fit pannaa scikit-learn error kudukkum.']],
      ans: 1, why: ['The test set stands for messages that arrive tomorrow. Their words cannot be known today, so nothing about them, not even which words exist, may shape the model.', 'Test set naalaikku varra messages maadhiri. Avanga words inniku theriyaadhu, so avanga patthi edhuvum, endha words irukku nu kooda, model-a shape panna koodaadhu.'] },
    { q: ['Your Naive Bayes flags "Your parcel was left with the watchman" as spam. Why?', 'Unga Naive Bayes "Your parcel was left with the watchman"-a spam-aa flag pannudhu. Yen?'],
      opts: [['"your" is far more common in the training spam ("claim your prize", "your bank account"), and most other words of this message were never seen, so "your" decides.', '"your" training spam-la romba adhigam ("claim your prize", "your bank account"), indha message-oda mathha words-la neraiya paathadhe illa, so "your" dhaan decide pannudhu.'],
        ['Messages about parcels are always spam.', 'Parcel patthina messages eppavume spam.'],
        ['Naive Bayes guesses at random when it is unsure.', 'Sure illana Naive Bayes random-aa guess pannum.']],
      ans: 0, why: ['Unseen words are skipped, so a short message is judged by the few words the model knows. One common spam word can tip it: a false positive. More training messages would fix it.', 'Paakkaadha words skip aagum, so chinna message model-ku therinja konja words vechu judge aagum. Oru common spam word podhum: false positive. Adhiga training messages idha sari pannum.'] },
    { q: ['With 10 test messages, one model scores 0.9 and another 0.8. What is the fair conclusion?', '10 test messages-la oru model 0.9, innonnu 0.8. Fair conclusion enna?'],
      opts: [['The 0.9 model is clearly better and should always be used.', '0.9 model theliva better, eppavume adha use pannanum.'],
        ['Give each model the split where it does best, then compare.', 'Ovvoru model-kkum adhu nallaa panra split kuduthu compare pannunga.'],
        ['The gap is one message; with so few test messages it may be luck, so check more splits (cross-validation) and look at precision and recall too.', 'Gap oru message dhaan; ivvalavu kammi test messages-la adhu luck-aa irukkalaam, so innum splits (cross-validation) paarunga, precision, recall-um paarunga.']],
      ans: 2, why: ['Fair means same split, same features, fixed seeds and the same measures for all, and also honesty about how much the numbers can move. On the other split in the hidden check, the same Naive Bayes gets all 10 right.', 'Fair na ellaarukkum same split, same features, fixed seeds, same measures, appuram numbers evvalavu maaralaam nu honest-aa irukkradhu. Hidden check-oda vera split-la, adhe Naive Bayes 10-um sariyaa solludhu.'] },
  ],

  done: ['You raced a model you wrote yourself against two ensembles, on equal terms. On these 40 messages simple Naive Bayes holds its own: word counts carry most of the signal in short texts. Try adding your own SMS to the list and see which model gets it right.', 'Neenga ezhudhuna model-a rendu ensembles-oda samamaana terms-la race panneenga. Indha 40 messages-la simple Naive Bayes nallaave nikkudhu: chinna texts-la word counts dhaan mukkiya signal. Unga sondha SMS-a list-la serthu endha model sariyaa sollum nu paarunga.'],

  alerts: [
    { code: /fit_transform\(\s*test_texts|fit\(\s*texts\b|fit_transform\(\s*texts\b/, en: 'Fit the CountVectorizer on the <b>train</b> texts only, then <code>transform</code> the test texts with the same vectorizer.', tg: 'CountVectorizer-a <b>train</b> texts mela mattum fit panni, adhe vectorizer-la test texts-a <code>transform</code> pannunga.' },
    { err: /math domain error/, en: '<b>math domain error</b>: log of 0. A word that never appeared in a class has count 0; Laplace smoothing adds 1 to every count: <code>(count + 1) / (total + v)</code>.', tg: '<b>math domain error</b>: 0-oda log. Oru class-la varaadha word-kku count 0; Laplace smoothing ovvoru count-kkum 1 serkkum: <code>(count + 1) / (total + v)</code>.' },
    { code: /random_state\s*=\s*(?!0\b)\d+|RandomForestClassifier\(\s*\)|AdaBoostClassifier\(\s*\)/, en: 'For a repeatable race use exactly <code>n_estimators=100, random_state=0</code> for the forest and <code>n_estimators=50, random_state=0</code> for AdaBoost.', tg: 'Thirumba panna mudiyura race-ku forest-ku exact-aa <code>n_estimators=100, random_state=0</code>, AdaBoost-ku <code>n_estimators=50, random_state=0</code> use pannunga.' },
  ],

  wrongs: [
    [1, `# ===== Stage 1: Words =====
def tokens(text):
    return re.findall('[a-zA-Z0-9]+', text)

def word_counts(texts):
    c = Counter()
    for t in texts:
        c.update(tokens(t))
    return c
`],
    [2, `# ===== Stage 2: Naive Bayes, with Laplace smoothing =====
def train_nb(texts, labels):
    model = {'n': Counter(labels), 'words': {}, 'total': {}, 'vocab': set()}
    for c in model['n']:
        model['words'][c] = word_counts([t for t, y in zip(texts, labels) if y == c])
        model['total'][c] = sum(model['words'][c].values())
        model['vocab'] |= set(model['words'][c])
    return model

def log_scores(model, text):
    v = len(model['vocab'])
    n = sum(model['n'].values())
    scores = {}
    for c in model['n']:
        s = math.log(model['n'][c] / n)
        for w in tokens(text):
            if w in model['vocab']:
                s += math.log((model['words'][c][w] + 1) / (model['total'][c] + 1))
        scores[c] = s
    return scores
`],
    [2, `# ===== Stage 2: Naive Bayes, with Laplace smoothing =====
def train_nb(texts, labels):
    model = {'n': Counter(labels), 'words': {}, 'total': {}, 'vocab': set()}
    for c in model['n']:
        model['words'][c] = word_counts([t for t, y in zip(texts, labels) if y == c])
        model['total'][c] = sum(model['words'][c].values())
        model['vocab'] |= set(model['words'][c])
    return model

def log_scores(model, text):
    v = len(model['vocab'])
    n = sum(model['n'].values())
    scores = {}
    for c in model['n']:
        s = math.log(model['n'][c] / n)
        for w in set(tokens(text)):
            if w in model['vocab']:
                s += math.log((model['words'][c][w] + 1) / (model['total'][c] + v))
        scores[c] = s
    return scores
`],
    [3, `# ===== Stage 3: Predict and measure =====
def predict_nb(model, text):
    s = log_scores(model, text)
    return 'spam' if s['spam'] > s['ham'] else 'ham'

def precision_recall(true, pred, positive):
    tp = sum(1 for t, p in zip(true, pred) if t == positive and p == positive)
    fp = sum(1 for t, p in zip(true, pred) if t != positive and p == positive)
    fn = sum(1 for t, p in zip(true, pred) if t == positive and p != positive)
    return tp / (tp + fn), (tp / (tp + fp) if tp + fp else 0.0)
`],
    [4, `# ===== Stage 4: Features for scikit-learn =====
def features(train_texts, test_texts):
    from sklearn.feature_extraction.text import CountVectorizer
    vec = CountVectorizer()
    vec.fit(train_texts + test_texts)
    return vec.transform(train_texts), vec.transform(test_texts)
`],
    [4, `# ===== Stage 4: Features for scikit-learn =====
def features(train_texts, test_texts):
    from sklearn.feature_extraction.text import CountVectorizer
    vec = CountVectorizer()
    return vec.fit_transform(train_texts), vec.fit_transform(test_texts)
`],
  ],
});
