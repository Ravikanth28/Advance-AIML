/* Topic 31 · AdaBoost (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* The classic 10-point example (Li Hang, Statistical Learning Methods, Example 8.1): x = 0 … 9, labels ±1 */
const XS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const YS = [1, 1, 1, -1, -1, -1, 1, 1, 1, -1];
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const sg = v => v > 0 ? 1 : v < 0 ? -1 : 0;
const pm = v => v > 0 ? '+1' : v < 0 ? '−1' : '0';
/* a decision stump with threshold v and sign s: h(x) = s if x < v, else −s */
const hOf = (v, s, x) => x < v ? s : -s;
const stumpTxt = (v, s) => `x < ${v} → ${pm(s)}, ${L2s('else', 'illa-na')} ${pm(-s)}`;
/* thresholds: half-way between neighbouring x values, plus one below and one above (same order as the Python) */
const thresholds = X => { const u = [...new Set(X)].sort((a, b) => a - b), out = [u[0] - 0.5]; for (let i = 1; i < u.length; i++) out.push((u[i - 1] + u[i]) / 2); out.push(u[u.length - 1] + 0.5); return out; };
/* the stump with the smallest weighted error; ties keep the first one found (smaller threshold, s = +1 first) */
const bestStump = (X, Y, w) => { let best = null; thresholds(X).forEach(v => [1, -1].forEach(s => { let e = 0; X.forEach((x, i) => { if (hOf(v, s, x) !== Y[i]) e += w[i]; }); if (!best || e < best.err - 1e-12) best = { err: e, v, s }; })); return best; };
/* AdaBoost.M1 with stumps: every round keeps the weights before, ε, α, the unnormalised weights, Z and the new weights */
const adaRun = (X, Y, T_, w0) => {
  let w = w0 ? w0.slice() : X.map(() => 1 / X.length);
  const F = X.map(() => 0), rounds = [];
  for (let t = 0; t < T_; t++){
    const b = bestStump(X, Y, w), err = Math.min(Math.max(b.err, 1e-10), 1 - 1e-10);
    if (err >= 0.5) break;
    const alpha = 0.5 * Math.log((1 - err) / err), pred = X.map(x => hOf(b.v, b.s, x));
    const mis = pred.map((p, i) => p !== Y[i] ? i : -1).filter(i => i >= 0);
    const un = w.map((wi, i) => wi * Math.exp(-alpha * Y[i] * pred[i])), Z = sum(un), wN = un.map(u => u / Z);
    pred.forEach((p, i) => { F[i] += alpha * p; });
    rounds.push({ t: t + 1, w, err: b.err, v: b.v, s: b.s, alpha, pred, mis, un, Z, wN, F: F.slice(), Herr: F.filter((f, i) => sg(f) !== Y[i]).length });
    w = wN;
  }
  return rounds;
};
const RUN = adaRun(XS, YS, 3);   // RUN[0..2]: ε = 0.3, 3/14, 2/11; α = 0.4236, 0.6496, 0.7520
const A = RUN.map(r => r.alpha);
/* the weights as exact fractions, for the slides: before round 1, before round 2, before round 3, after round 3 */
const FRAC = [
  XS.map(() => '1/10'),
  ['1/14', '1/14', '1/14', '1/14', '1/14', '1/14', '1/6', '1/6', '1/6', '1/14'],
  ['1/22', '1/22', '1/22', '1/6', '1/6', '1/6', '7/66', '7/66', '7/66', '1/22'],
  ['1/8', '1/8', '1/8', '11/108', '11/108', '11/108', '7/108', '7/108', '7/108', '1/8'],
];
const WT = [RUN[0].w, RUN[1].w, RUN[2].w, RUN[2].wN];
const BOUND = [1, ...RUN.map((r, i) => RUN.slice(0, i + 1).reduce((p, q) => p * 2 * Math.sqrt(q.err * (1 - q.err)), 1))];  // 1, 0.9165, 0.7521, 0.5802
const alphaOf = e => 0.5 * Math.log((1 - e) / e);
const zoneEps = e => e < 0.3 ? 'ok' : e < 0.5 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;

/* the 10 points as a table; optional weight row and prediction row */
const ptsTable = (rows) => `<table class="t mini"><tr><th>x</th>${XS.map(x => `<td><b>${x}</b></td>`).join('')}</tr><tr><th>y</th>${YS.map(y => `<td style="color:${y > 0 ? 'var(--blue)' : '#b45309'}"><b>${pm(y)}</b></td>`).join('')}</tr>${(rows || []).map(([h, cells]) => `<tr><th>${h}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const misCells = r => r.pred.map((p, i) => p !== YS[i] ? `<b style="color:var(--red)">${pm(p)} ✗</b>` : `${pm(p)}`);
/* bubble picture of the 10 points: radius grows with the weight; red ring = misclassified by the stump; shaded side = stump says +1 */
const bubbles = (w, o = {}) => {
  const W = 620, H = 150, X0 = 40, dx = 60, Y0 = 70;
  const px = x => X0 + x * dx;
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:620px;display:block;margin:auto" role="img" aria-label="weights of the 10 points">`;
  if (o.v !== undefined){
    const xv = px(o.v), left = o.s > 0;
    s += `<rect x="${left ? 10 : xv}" y="8" width="${left ? xv - 10 : W - 10 - xv}" height="${H - 40}" fill="#2e44b8" opacity="0.08"/>`;
    s += `<line x1="${xv}" y1="6" x2="${xv}" y2="${H - 30}" stroke="#6d4bc2" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${xv + 4}" y="18" font-size="12" fill="#6d4bc2">${esc(o.label || 'v = ' + o.v)}</text>`;
  }
  XS.forEach((x, i) => {
    const r = 3 + 110 * w[i], bad = o.mis && o.mis.includes(i), col = YS[i] > 0 ? '#2e44b8' : '#d97706';
    s += `<circle cx="${px(x)}" cy="${Y0}" r="${r.toFixed(1)}" fill="${col}" opacity="0.85" stroke="${bad ? '#c9403a' : '#fff'}" stroke-width="${bad ? 4 : 2}"/><text x="${px(x)}" y="${Y0 + 4}" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">${YS[i] > 0 ? '+' : '−'}</text>`;
    s += `<text x="${px(x)}" y="${H - 16}" font-size="12" text-anchor="middle" fill="#344054">x=${x}</text><text x="${px(x)}" y="${H - 2}" font-size="11" text-anchor="middle" fill="#667085">${esc(o.fr ? o.fr[i] : f3(w[i]))}</text>`;
  });
  return s + '</svg>';
};

/* ── Python shared by the examples, the code trace and the tasks (no backslashes inside) ── */
const PY_DATA = `import numpy as np

X = np.arange(10)                                  # x = 0, 1, ..., 9
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])   # labels +1 / -1`;
const PY_STUMP = `def best_stump(X, y, w):
    xs = np.unique(X)
    cuts = np.concatenate(([xs[0] - 0.5], (xs[:-1] + xs[1:]) / 2, [xs[-1] + 0.5]))
    best = None
    for v in cuts:                         # thresholds between points
        for s in (1, -1):                  # s = +1: left side says +1
            pred = np.where(X < v, s, -s)
            err = w[pred != y].sum()       # weighted error
            if best is None or err < best[0] - 1e-12:
                best = (err, v, s)
    return best`;
const PY_ADA = `def adaboost(X, y, T):
    w = np.full(len(X), 1 / len(X))       # D1: every weight 1/N
    model = []
    for t in range(T):
        err, v, s = best_stump(X, y, w)
        alpha = 0.5 * np.log((1 - err) / err)
        pred = np.where(X < v, s, -s)
        w = w * np.exp(-alpha * y * pred)   # wrong: grow, right: shrink
        w = w / w.sum()                     # divide by Z_t
        model.append((alpha, v, s))
    return model`;
const PY_PRED = `def predict(model, X):
    F = np.zeros(len(X))
    for alpha, v, s in model:
        F = F + alpha * np.where(X < v, s, -s)
    return np.sign(F)`;
const PY_SKVER = `import sklearn
major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}   # SAMME = discrete AdaBoost (default from 1.6)`;

/* ---------- Real life first: revision for the semester exam ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Learn from the mistakes of the last test', b: `
    <p class="big">Kavya in Coimbatore is revising for her semester exam with <b>10 practice questions</b>. After the first mock test she marks the questions she got <b style="color:var(--red)">wrong</b>. In the next revision she spends <b>more time on the wrong ones</b> and less on the ones she already knows. After the second test she again looks at what is still wrong … and so on.</p>
    <ul class="pts">
      <li>Each revision round gives her one <b>simple rule of thumb</b> ("if the question is from Unit 2, use formula A"). Alone, a rule is only a little better than guessing: a <b>weak learner</b> (Topic 28).</li>
      <li>The next rule is learnt with <b>extra attention on the questions the earlier rules got wrong</b>. The rounds happen <b>one after another</b>, not side by side.</li>
      <li>In the exam she combines all the rules, but she <b>trusts the accurate rules more</b>: a weighted vote.</li>
    </ul>
    <div class="remember"><b>This is boosting</b>, and its most famous form is <b>AdaBoost</b> (Adaptive Boosting, Freund and Schapire, 1995/1997). It turns many weak stumps into one strong classifier. Bagging (Topic 29) trains its models <b>in parallel</b> on random samples; AdaBoost trains them <b>in sequence</b>, each one fixing the mistakes of the ones before.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>📷 <b>Phone camera</b>: the Viola–Jones face detector is AdaBoost on simple pixel features</div><div>🏦 <b>Bank</b>: fraud and loan-default scoring</div><div>📶 <b>Telecom</b>: which customers will leave (churn)</div><div>🏆 <b>Kaggle</b>: boosted trees (Topic 32) win most tabular competitions</div></div>`,
  tb: `
    <p class="big">Coimbatore-la Kavya semester exam-ku <b>10 practice questions</b> vechu revise pannraa. First mock test-ku appuram <b style="color:var(--red)">thappa</b> pona questions-a mark pannraa. Adutha revision-la <b>thappu pona questions-ku adhiga time</b>, already therinjadhukku kammi time. Second test-ku appuram innum thappaa irukuradha paakkura … ippadiye pogum.</p>
    <ul class="pts">
      <li>Ovvoru revision round-um oru <b>simple rule of thumb</b> kudukkum ("Unit 2 question-na formula A use pannu"). Thaniyaa oru rule guess-a vida konjam dhaan better: oru <b>weak learner</b> (Topic 28).</li>
      <li>Adutha rule, <b>munnaadi rules thappu panna questions-la extra attention</b> kuduthu kathukkapadum. Rounds <b>onnu appuram onnu</b> nadakkum, pakkathu pakkathula illa.</li>
      <li>Exam-la ella rules-ayum serthu use pannuvaa, aana <b>accurate rules-a adhigam nambuvaa</b>: weighted vote.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan boosting</b>; adhoda famous form <b>AdaBoost</b> (Adaptive Boosting, Freund, Schapire, 1995/1997). Niraiya weak stumps-a serthu oru strong classifier aakkum. Bagging (Topic 29) models-a random samples-la <b>parallel-aa</b> train pannum; AdaBoost avangala <b>sequence-aa</b> train pannum, ovvonnum munnaadi irundhavanga thappai sari pannum.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>📷 <b>Phone camera</b>: Viola–Jones face detector simple pixel features mela AdaBoost</div><div>🏦 <b>Bank</b>: fraud, loan-default scoring</div><div>📶 <b>Telecom</b>: endha customers vittu poivaanga (churn)</div><div>🏆 <b>Kaggle</b>: boosted trees (Topic 32) tabular competitions-la perumbaalum jeyikkum</div></div>`,
  help: { say: 'Boosting learns in rounds. After every round the examples that were answered wrongly get more weight, so the next weak learner is forced to look at them. At the end every learner votes, and accurate learners get a bigger vote.',
    steps: [['Round 1: all 10 questions are equally important.', R`w_i = \tfrac{1}{10} = 0.1`], ['After the test 3 questions are wrong. Their share of the attention in the next round becomes one half.', R`3 \times \tfrac{1}{6} = 0.5`], ['The 7 correct questions share the other half.', R`7 \times \tfrac{1}{14} = 0.5`], ['Final answer: a weighted vote of all the rules.', R`H(x) = \text{sign}\Big(\sum_t \alpha_t h_t(x)\Big)`]],
    answer: 'Sequential rounds, more weight on mistakes, weighted vote at the end.',
    tg: { say: 'Boosting rounds-aa kathukkum. Ovvoru round-kkum appuram thappaa answer aana examples-ku adhiga weight, so adutha weak learner avangala kattaayam paakkanum. Kadaisila ovvoru learner-um vote podum; accurate learners-ku periya vote.',
      steps: ['Round 1: 10 questions-um same importance.', 'Test-ku appuram 3 questions thappu. Adutha round-la avangalukku attention-la paadhi.', 'Sari aana 7 questions matha paadhiya share pannum.', 'Final answer: ella rules-oda weighted vote.'],
      answer: 'Sequential rounds, thappukku adhiga weight, kadaisila weighted vote.' } },
  check: { q: 'What is the main difference between how boosting and bagging train their models?', opts: [['Boosting trains them one after another, each focusing on earlier mistakes; bagging trains them independently on bootstrap samples', 'Boosting onnu appuram onnu, munnaadi thappugal mela focus; bagging bootstrap samples-la thani thaniyaa'], ['Boosting uses bootstrap samples; bagging re-weights the examples', 'Boosting bootstrap samples use pannum; bagging examples-a re-weight pannum'], ['There is no difference; both average deep trees', 'Vithyaasam illa; rendum deep trees-a average pannum']], ans: 0,
    why: 'Bagging (Topic 29) builds every model on its own random sample, so they can be trained in parallel. Boosting changes the weights after each round, so round t + 1 needs the result of round t: it is sequential.', hint: 'Can round 2 of boosting start before round 1 has finished?',
    tg: { q: 'Boosting-um bagging-um models-a train pannura vazhila main vithyaasam enna?', why: 'Bagging (Topic 29) ovvoru model-ayum adhoda own random sample-la kattum, so parallel-aa train pannalaam. Boosting ovvoru round-kkum appuram weights-a maathum, so round t + 1-ku round t result venum: sequential.', hint: 'Round 1 mudiyaradhukku munnaadi boosting round 2 start aaga mudiyumaa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`w_i^{(1)} = \tfrac{1}{N}`, 'w = np.full(len(X), 1 / len(X))', 'start: every example has the same weight', 'start: ovvoru example-kkum same weight'],
  ['#6d4bc2', R`h_t(x) = s \text{ if } x < v \text{ else } -s`, 'pred = np.where(X < v, s, -s)', 'the decision stump of this round', 'indha round-oda decision stump'],
  ['#c9403a', R`\varepsilon_t = \sum_{i:\,h_t(x_i) \ne y_i} w_i`, 'err = w[pred != y].sum()', 'weighted error: add the weights of the mistakes', 'weighted error: thappugal-oda weights-a add pannu'],
  ['#0f766e', R`\alpha_t = \tfrac12 \ln\frac{1-\varepsilon_t}{\varepsilon_t}`, 'alpha = 0.5 * np.log((1 - err) / err)', 'the say (vote weight) of this stump', 'indha stump-oda vote weight'],
  ['#d97706', R`w_i \leftarrow w_i\, e^{-\alpha_t y_i h_t(x_i)}`, 'w = w * np.exp(-alpha * y * pred)', 'y·h = +1 (right) shrinks, −1 (wrong) grows', 'y·h = +1 (sari) kurayum, −1 (thappu) valarum'],
  ['#2e44b8', R`w_i \leftarrow w_i / Z_t`, 'w = w / w.sum()', 'normalise so the weights add up to 1', 'weights total 1 aaga normalise'],
  ['#0f766e', R`F(x) = \sum_t \alpha_t h_t(x)`, 'F = F + alpha * np.where(X < v, s, -s)', 'the weighted vote, added round by round', 'weighted vote, round by round add aagum'],
  ['#c9403a', R`H(x) = \text{sign}(F(x))`, 'return np.sign(F)', 'final class: the sign of the vote', 'final class: vote-oda sign'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of AdaBoost is one line of numpy', b: `
    <p>${L2s('Before we trace the code, match each formula of AdaBoost.M1 with the numpy line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, AdaBoost.M1-oda ovvoru formula-vaiyum adha pannura numpy line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why labels ±1?</b> With y and h(x) both in {−1, +1}, the product <code>y * pred</code> is <b>+1 when the stump is right and −1 when it is wrong</b>. So one line, <code>np.exp(-alpha * y * pred)</code>, multiplies right answers by e<sup>−α</sup> and wrong answers by e<sup>+α</sup>. If your data has labels 0/1, convert first: <code>y = 2 * y01 - 1</code>.', '<b>Labels yen ±1?</b> y, h(x) rendum {−1, +1}-la irundhaa, <code>y * pred</code> <b>stump sari-na +1, thappu-na −1</b>. So ore line <code>np.exp(-alpha * y * pred)</code> sari answers-a e<sup>−α</sup>-aal, thappu answers-a e<sup>+α</sup>-aal multiply pannum. Data-la 0/1 labels irundhaa modhalla maathunga: <code>y = 2 * y01 - 1</code>.')}</div>`,
  help: { say: 'AdaBoost in code is one loop: find the best stump on the current weights, compute ε and α, multiply the weights, divide by their sum. Prediction adds α·h for every stump and takes the sign.',
    formula: [[R`w \leftarrow \frac{w \odot e^{-\alpha\, y \odot h}}{\sum w \odot e^{-\alpha\, y \odot h}}`, L2s('the whole weight update in one line (⊙ = element by element, like numpy)', 'mottha weight update oru line-la (⊙ = element by element, numpy maadhiri)')]],
    steps: [['ε is a masked sum.', R`\varepsilon = \sum_i w_i [h(x_i) \ne y_i]`], ['y·h tells right (+1) from wrong (−1).', R`y_i h(x_i) \in \{+1, -1\}`], ['The multiplier for round 1 (α = 0.4236).', R`e^{-0.4236} = 0.6547,\quad e^{0.4236} = 1.5275`], ['Dividing by the sum makes the total 1.', R`Z_1 = 7(0.06547) + 3(0.15275) = 0.9165`]],
    answer: 'best_stump → err → alpha → multiply → normalise; predict = sign of Σ α·h.',
    tg: { say: 'Code-la AdaBoost oru loop: ippo irukura weights-la best stump kandupidi, ε, α kandupidi, weights-a multiply pannu, avanga sum-aal divide pannu. Prediction ovvoru stump-kkum α·h add panni sign edukkum.',
      steps: ['ε oru masked sum.', 'y·h sari (+1), thappu (−1) nu sollum.', 'Round 1-oda multiplier (α = 0.4236).', 'Sum-aal divide panna total 1 aagum.'],
      answer: 'best_stump → err → alpha → multiply → normalise; predict = Σ α·h-oda sign.' } },
  check: { q: 'For a point with y = −1 that the stump predicts as +1, what is <code>np.exp(-alpha * y * pred)</code> when α = 0.4236?', opts: ['1.5275 (the weight grows)', '0.6547 (the weight shrinks)', '1 (no change)'], ans: 0,
    why: 'y · pred = (−1)(+1) = −1, so the exponent is −α · (−1) = +α and e^{0.4236} = 1.5275. A mistake always gets the bigger multiplier.', hint: 'First find y · pred for a mistake.',
    tg: { q: 'y = −1 irukura point-a stump +1 nu predict pannudhu. α = 0.4236-na <code>np.exp(-alpha * y * pred)</code> enna?', why: 'y · pred = (−1)(+1) = −1, so exponent −α · (−1) = +α, e^{0.4236} = 1.5275. Thappukku eppovum periya multiplier.', hint: 'Thappukku y · pred enna nu modhalla paarunga.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">AdaBoost.M1 (Freund and Schapire), labels y in {−1, +1}
 1  w_i ← 1/N for i = 1 … N                        // D1: equal weights
 2  for t = 1 … T:
 3      h_t ← the weak learner (stump) with the smallest
              weighted error on the weights w
 4      ε_t ← Σ w_i over the points with h_t(x_i) ≠ y_i
 5      if ε_t ≥ 0.5: stop                           // no better than a coin
 6      α_t ← ½ ln((1 − ε_t) / ε_t)                 // the say of h_t
 7      w_i ← w_i · exp(−α_t · y_i · h_t(x_i))       // wrong ↑, right ↓
 8      Z_t ← Σ w_i ;  w_i ← w_i / Z_t               // normalise to sum 1
 9  return H(x) = sign( Σ_t α_t h_t(x) )</pre>`;
const PSEUDO_TG = `<pre class="cb">AdaBoost.M1 (Freund, Schapire), labels y {−1, +1}-la
 1  i = 1 … N-ku w_i ← 1/N                         // D1: ellaarukkum same weight
 2  t = 1 … T-ku:
 3      h_t ← w weights-la weighted error kammiyaa
              irukura weak learner (stump)
 4      ε_t ← h_t(x_i) ≠ y_i aana points-oda w_i total
 5      ε_t ≥ 0.5-na: nirutthu                       // coin-a vida better illa
 6      α_t ← ½ ln((1 − ε_t) / ε_t)                 // h_t-oda vote weight
 7      w_i ← w_i · exp(−α_t · y_i · h_t(x_i))       // thappu ↑, sari ↓
 8      Z_t ← Σ w_i ;  w_i ← w_i / Z_t               // total 1 aaga normalise
 9  H(x) = sign( Σ_t α_t h_t(x) )-a return pannu</pre>`;
const roundTable = r => ptsTable([
  ['w', r.w.map(f4)],
  [`h<sub>${r.t}</sub>(x)`, misCells(r)],
  ['× e<sup>∓α</sup>', r.pred.map((p, i) => p !== YS[i] ? `<b style="color:var(--red)">${f4(Math.exp(r.alpha))}</b>` : f4(Math.exp(-r.alpha)))],
  ['w·e<sup>−αyh</sup>', r.un.map(f4)],
  [`w ÷ Z<sub>${r.t}</sub>`, r.wN.map((x, i) => `<b>${f4(x)}</b>`)],
  ['', FRAC[r.t].map(x => `<span class="stepinfo">${x}</span>`)]]);
const STUMP_TABLE = `<table class="t mini"><tr><th>v</th>${thresholds(XS).map(v => `<td>${v}</td>`).join('')}</tr>${[1, -1].map(s => `<tr><th>s = ${pm(s)}</th>${thresholds(XS).map(v => { const e = XS.filter((x, i) => hOf(v, s, x) !== YS[i]).length; return `<td${e === 3 ? ' style="background:#e6f4f1"' : ''}>${e === 3 ? `<b>${e}</b>` : e}</td>`; }).join('')}</tr>`).join('')}</table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The 10 points, and the words of this topic', b: `
    <p class="big">Our worked example is the classic textbook data: <b>10 points</b> on a line, x = 0 … 9, each with a label <b>+1 or −1</b>. No single threshold can separate them: the labels go + + + − − − + + + −.</p>
    ${ptsTable()}
    <div class="glossary">
      <div><b>Weak learner</b>A model only a little better than random guessing (error just below 0.5). Here: a decision stump.</div>
      <div><b>Decision stump h(x)</b>A tree with one question: "is x &lt; v?" → answer +1 or −1.</div>
      <div><b>Sample weight w<sub>i</sub></b>How important point i is in this round. The weights always add up to 1.</div>
      <div><b>Weighted error ε<sub>t</sub></b>The total weight of the points the stump of round t gets wrong.</div>
      <div><b>Learner weight α<sub>t</sub></b>The "say" of stump t in the final vote: ½ ln((1 − ε)/ε).</div>
      <div><b>Normaliser Z<sub>t</sub></b>The sum of the weights after the update; we divide by it so the weights add to 1 again.</div>
      <div><b>Strong classifier H(x)</b>The final vote: sign(Σ α<sub>t</sub> h<sub>t</sub>(x)).</div>
      <div><b>Margin y·F(x)</b>How confidently a point is classified: positive = right, larger = safer.</div>
    </div>
    <div class="remember"><b>Our goal:</b> run AdaBoost by hand for 3 rounds on these 10 points, writing every weight, ε, α and normalised weight, and get a classifier with <b>zero training errors</b>; then do the same in Python.</div>`,
    tb: `
    <p class="big">Namma worked example classic textbook data: oru line-la <b>10 points</b>, x = 0 … 9, ovvonnukkum <b>+1 illa −1</b> label. Endha oru threshold-um avangala pirikka mudiyaadhu: labels + + + − − − + + + −.</p>
    ${ptsTable()}
    <div class="glossary">
      <div><b>Weak learner</b>Random guess-a vida konjam mattum better-aana model (error 0.5-ku konjam keezha). Inga: decision stump.</div>
      <div><b>Decision stump h(x)</b>Oru question mattum irukura tree: "x &lt; v-aa?" → answer +1 illa −1.</div>
      <div><b>Sample weight w<sub>i</sub></b>Indha round-la point i evlo mukkiyam. Weights total eppovum 1.</div>
      <div><b>Weighted error ε<sub>t</sub></b>Round t stump thappu pannura points-oda mottha weight.</div>
      <div><b>Learner weight α<sub>t</sub></b>Final vote-la stump t-oda "say": ½ ln((1 − ε)/ε).</div>
      <div><b>Normaliser Z<sub>t</sub></b>Update-ku appuram weights-oda sum; adhaala divide panna weights thirumba total 1.</div>
      <div><b>Strong classifier H(x)</b>Final vote: sign(Σ α<sub>t</sub> h<sub>t</sub>(x)).</div>
      <div><b>Margin y·F(x)</b>Oru point evlo confident-aa classify aagudhu: positive = sari, periyadhu = safe.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> indha 10 points-la AdaBoost-a kaila 3 rounds run panni, ovvoru weight, ε, α, normalised weight ezhudhi, <b>training errors zero</b> irukura classifier kandupidikkanum; appuram adhe Python-la.</div>`,
    help: { say: 'Before the first round every point has the same weight 1/N. The weighted error of a stump is just the sum of the weights of the points it gets wrong; with equal weights it is (number of mistakes) ÷ N.',
      words: [['Weight', L2s('a number ≥ 0 per point; all weights add to 1', 'ovvoru point-kkum ≥ 0 number; ella weights total 1')], ['Weighted error', L2s('sum of the weights of the wrong points', 'thappaana points-oda weights sum')], ['±1 labels', L2s('AdaBoost.M1 writes the two classes as +1 and −1', 'AdaBoost.M1 rendu classes-a +1, −1 nu ezhudhum')]],
      symbols: [[T('N'), L2s('number of training points', 'training points ennikkai'), '10'], [T(R`w_i`), L2s('weight of point i', 'point i-oda weight'), '0.1 at the start'], [T(R`\varepsilon_t`), L2s('weighted error of stump t', 'stump t-oda weighted error'), '0.3 in round 1'], [T(R`\alpha_t`), L2s('say of stump t', 'stump t-oda say'), '0.4236 in round 1']],
      steps: [['Starting weights.', R`w_i = \tfrac{1}{N} = \tfrac{1}{10} = 0.1`], ['They add up to 1.', R`10 \times 0.1 = 1`], ['The stump "x < 2.5 → +1, else −1" is wrong at x = 6, 7, 8.', R`\varepsilon = 0.1 + 0.1 + 0.1 = 0.3`], ['With equal weights this is simply mistakes ÷ N.', R`\tfrac{3}{10} = 0.3`]],
      answer: 'w = 0.1 each; the best first stump makes 3 mistakes, ε₁ = 0.3.',
      tg: { say: 'First round-ku munnaadi ovvoru point-kkum same weight 1/N. Oru stump-oda weighted error, adhu thappu pannura points-oda weights sum dhaan; same weights-na adhu (thappugal ennikkai) ÷ N.',
        steps: ['Starting weights.', 'Total 1.', '"x < 2.5 → +1, illa-na −1" stump x = 6, 7, 8-la thappu.', 'Same weights-na idhu thappugal ÷ N.'],
        answer: 'Ovvonnukkum w = 0.1; best first stump 3 thappu, ε₁ = 0.3.' } },
    check: { q: 'With the starting weights, a stump is wrong on 4 of the 10 points. What is its weighted error?', opts: ['0.4', '4', '0.6'], ans: 0,
      why: 'Every weight is 0.1, so the weighted error is 4 × 0.1 = 0.4.', hint: 'Add the weights of the wrong points.',
      tg: { q: 'Starting weights-la oru stump 10-la 4 points-la thappu. Adhoda weighted error enna?', why: 'Ovvoru weight-um 0.1, so weighted error 4 × 0.1 = 0.4.', hint: 'Thappaana points-oda weights-a add pannunga.' } } },

  { k: 'New word', t: 'Boosting: each new learner fixes the mistakes of the last ones', b: `
    ${wordBox('Boosting', 'Train weak models one after another. After each one, give more importance to the examples it got wrong, so the next model concentrates on them. At the end, let all models vote, the better ones with a bigger vote.', `${T(R`F_T(x) = \sum_{t=1}^{T} \alpha_t h_t(x)`)}, ${T(R`H(x) = \text{sign}(F_T(x))`)}; the weights ${T(R`w^{(t+1)}`)} depend on ${T(R`h_t`)}, so the rounds are <b>sequential</b>.`, 'AdaBoost (1995) was the first practical boosting method. It mainly <b>reduces bias</b> (Topic 28): very simple stumps combine into a flexible classifier. Gradient boosting and XGBoost (Topic 32) are its descendants.', { plain: 'Weak models-a onnu appuram onnu train pannunga. Ovvonnukkum appuram adhu thappu panna examples-ku adhiga importance kudunga, so adutha model avanga mela concentrate pannum. Kadaisila ella models-um vote podum, nalla models-ku periya vote.', ml: 'AdaBoost (1995) dhaan first practical boosting method. Idhu mainly <b>bias-a kammi pannum</b> (Topic 28): romba simple stumps serndhu flexible classifier aagum. Gradient boosting, XGBoost (Topic 32) idhoda vaarisugal.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the 10 points; the size of a bubble is its weight, a red ring marks a mistake of the current stump, the shaded side is where the stump says +1. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> 10 points; bubble size = adhoda weight, red ring = ippo irukura stump-oda thappu, shade pakkam = stump +1 sollura pakkam. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="rounds"></div>`,
    help: { say: 'Watch the bubbles: after every round the points that were misclassified swell up and the others shrink. The next stump is chosen on these new weights, so it is pulled towards the swollen points.',
      words: [['Sequential', L2s('round t + 1 needs the weights produced by round t', 'round t + 1-ku round t kudutha weights venum')], ['Ensemble', L2s('many models combined into one', 'niraiya models serndhu onnu')], ['Adaptive', L2s('the weights adapt to the mistakes made so far', 'ippo varaikkum panna thappugalukku weights adapt aagum')]],
      steps: [['Round 1 on equal weights picks x < 2.5 → +1; wrong at 6, 7, 8.', R`\varepsilon_1 = 0.3,\ \alpha_1 = 0.4236`], ['Those 3 points grow, the rest shrink.', R`\tfrac{1}{10} \to \tfrac{1}{6}\ \text{(wrong)},\quad \tfrac{1}{10} \to \tfrac{1}{14}\ \text{(right)}`], ['Round 2 must get 6, 7, 8 right: x < 8.5 → +1; wrong at 3, 4, 5.', R`\varepsilon_2 = \tfrac{3}{14} = 0.2143`], ['Round 3: x < 5.5 → −1, else +1; wrong at 0, 1, 2, 9.', R`\varepsilon_3 = \tfrac{2}{11} = 0.1818`], ['The weighted vote of the 3 stumps classifies all 10 points correctly.', R`H(x) = \text{sign}(0.4236 h_1 + 0.6496 h_2 + 0.7520 h_3)`]],
      answer: 'Three stumps, each better than the last on its own weights; together zero training errors.',
      tg: { say: 'Bubbles-a paarunga: ovvoru round-kkum appuram thappaa classify aana points periyadhaagum, mathadhu chinnadhaagum. Adutha stump indha pudhu weights-la choose aagum, so periya points pakkam izhukkapadum.',
        steps: ['Same weights-la round 1 x < 2.5 → +1-a edukkum; 6, 7, 8-la thappu.', 'Andha 3 points valarum, mathadhu kurayum.', 'Round 2 6, 7, 8-a sari pannanum: x < 8.5 → +1; 3, 4, 5-la thappu.', 'Round 3: x < 5.5 → −1, illa-na +1; 0, 1, 2, 9-la thappu.', '3 stumps-oda weighted vote 10 points-ayum sariyaa classify pannum.'],
        answer: 'Moonu stumps, ovvonnum adhoda weights-la munnaadi irundhadha vida better; serndhu training errors zero.' } },
    check: { q: 'After round 1 (wrong at x = 6, 7, 8), which points will the round-2 stump be pushed to classify correctly?', opts: ['x = 6, 7, 8, because their weights grew', 'x = 0, 1, 2, because they were right', 'All points equally, because weights are reset'], ans: 0,
      why: 'Misclassified points get bigger weights (1/6 each instead of 1/14), so a stump that gets them wrong has a large weighted error. The round-2 stump x < 8.5 → +1 gets 6, 7, 8 right.', hint: 'Which weights increased after round 1?',
      tg: { q: 'Round 1-ku appuram (x = 6, 7, 8-la thappu), round-2 stump endha points-a sariyaa classify panna thallapadum?', why: 'Thappaana points-ku periya weights (1/14-ku badhil 1/6), so avangala thappu pannura stump-ku weighted error adhigam. Round-2 stump x < 8.5 → +1 6, 7, 8-a sari pannum.', hint: 'Round 1-ku appuram endha weights adhigam aachu?' } } },

  { k: 'New word', t: 'The weak learner: a decision stump', b: `
    <div class="word"><div class="wh">New word</div><div class="ww">Decision stump</div><table><tr><td>🙂 Easy meaning</td><td>A decision tree with only <b>one question</b> and two leaves: "is x less than v?" If yes say one class, if no say the other.</td></tr><tr><td>∑ In maths</td><td>${T(R`h(x) = s`)} if ${T(R`x < v`)}, else ${T(R`-s`)}, with threshold ${T('v')} and sign ${T(R`s \in \{+1, -1\}`)}.</td></tr><tr><td>🤖 In ML</td><td>The usual weak learner of AdaBoost: fast, error a little below 0.5, high bias. In scikit-learn: <code>DecisionTreeClassifier(max_depth=1)</code>.</td></tr></table></div>
    <p>On our 10 points we try every threshold half-way between points (v = −0.5, 0.5, …, 9.5) with both signs. Number of mistakes with equal weights:</p>
    ${STUMP_TABLE}
    <ul class="pts"><li>The best stumps make <b>3 mistakes</b> (ε = 0.3): v = 2.5 or v = 8.5 with s = +1. Ties are broken by taking the first one found: <b>x &lt; 2.5 → +1</b>.</li>
      <li>The two rows always add to 10: flipping the sign of a stump turns its error ε into 1 − ε.</li>
      <li>No stump is perfect: one cut cannot separate + + + − − − + + + −. That is why we need several rounds.</li></ul>`,
    tb: `
    <div class="word"><div class="wh">Pudhu word</div><div class="ww">Decision stump</div><table><tr><td>🙂 Easy-aa</td><td><b>Oru question</b>, rendu leaves mattum irukura decision tree: "x, v-a vida kammiyaa?" Aam-na oru class, illa-na innoru class.</td></tr><tr><td>∑ Maths-la</td><td>${T(R`x < v`)}-na ${T(R`h(x) = s`)}, illa-na ${T(R`-s`)}; threshold ${T('v')}, sign ${T(R`s \in \{+1, -1\}`)}.</td></tr><tr><td>🤖 ML-la</td><td>AdaBoost-oda usual weak learner: fast, error 0.5-ku konjam keezha, high bias. scikit-learn-la: <code>DecisionTreeClassifier(max_depth=1)</code>.</td></tr></table></div>
    <p>Namma 10 points-la points naduvula irukura ovvoru threshold-ayum (v = −0.5, 0.5, …, 9.5) rendu signs-oda try pannrom. Same weights-la thappugal ennikkai:</p>
    ${STUMP_TABLE}
    <ul class="pts"><li>Best stumps <b>3 thappu</b> (ε = 0.3): v = 2.5 illa v = 8.5, s = +1. Tie-la modhalla kidaichadha edukkurom: <b>x &lt; 2.5 → +1</b>.</li>
      <li>Rendu rows-um eppovum total 10: stump-oda sign-a flip panna adhoda error ε, 1 − ε aagum.</li>
      <li>Endha stump-um perfect illa: oru cut + + + − − − + + + −-a pirikka mudiyaadhu. Adhanaala dhaan niraiya rounds venum.</li></ul>`,
    help: { say: 'A stump looks at one feature and one threshold. We try all thresholds between neighbouring points and both directions, and keep the one with the smallest weighted error.',
      words: [['Threshold v', L2s('the cut point; we use midpoints between neighbouring x values', 'cut point; pakkathu x values naduvula irukura midpoints')], ['Sign s', L2s('which side says +1', 'endha pakkam +1 sollum')], ['High bias', L2s('too simple to fit the data alone', 'thaniyaa data-va fit panna romba simple')]],
      formula: [[R`h_{v,s}(x) = \begin{cases} s & x < v \\ -s & x > v \end{cases}`, L2s('a stump on one feature', 'oru feature mela stump')]],
      steps: [['Number of candidate stumps on 10 distinct x values.', R`11 \text{ thresholds} \times 2 \text{ signs} = 22`], ['v = 2.5, s = +1: predicts + + + − − − − − − −; wrong at 6, 7, 8.', R`3 \text{ mistakes}`], ['v = 8.5, s = +1: predicts + for x ≤ 8; wrong at 3, 4, 5.', R`3 \text{ mistakes}`], ['Flipping the sign swaps right and wrong.', R`\varepsilon(v, -s) = 1 - \varepsilon(v, s)`]],
      answer: '22 candidates; the best make 3 mistakes (ε = 0.3); we take x < 2.5 → +1.',
      tg: { say: 'Stump oru feature, oru threshold mattum paakkum. Pakkathu points naduvula ella thresholds-ayum rendu directions-layum try panni, weighted error kammiyaa irukuradha vechukkurom.',
        steps: ['10 vera vera x values-la candidate stumps ennikkai.', 'v = 2.5, s = +1: + + + − − − − − − − predict; 6, 7, 8-la thappu.', 'v = 8.5, s = +1: x ≤ 8-ku +; 3, 4, 5-la thappu.', 'Sign flip panna sari, thappu maarum.'],
        answer: '22 candidates; best 3 thappu (ε = 0.3); x < 2.5 → +1 edukkurom.' } },
    check: { q: 'A stump has weighted error 0.7. What is the weighted error of the same stump with its sign flipped?', opts: ['0.3', '0.7', '−0.7'], ans: 0,
      why: 'Flipping s changes every right answer into a wrong one and back, so the new error is 1 − 0.7 = 0.3.', hint: 'Right and wrong swap; the weights still add to 1.',
      tg: { q: 'Oru stump-oda weighted error 0.7. Adhoda sign-a flip panna weighted error enna?', why: 's flip panna ovvoru sari answer-um thappaagum, thappu sari aagum, so pudhu error 1 − 0.7 = 0.3.', hint: 'Sari, thappu maarum; weights total innum 1.' } } },

  { k: 'The algorithm', t: 'AdaBoost.M1, line by line', b: `
    ${PSEUDO_EN}
    <table class="t"><tr><th>Line</th><th>What it does</th></tr>
      <tr><td>1</td><td>Start with <b>equal weights</b> 1/N (a distribution D<sub>1</sub>).</td></tr>
      <tr><td>3 – 4</td><td>Fit the stump that minimises the <b>weighted</b> error; ε<sub>t</sub> = total weight of its mistakes.</td></tr>
      <tr><td>5</td><td>A learner with ε ≥ 0.5 is no better than a coin: AdaBoost.M1 stops (its α would be ≤ 0).</td></tr>
      <tr><td>6</td><td>Small error → big α (a big say in the vote).</td></tr>
      <tr><td>7 – 8</td><td>Mistakes are multiplied by e<sup>α</sup> &gt; 1, correct points by e<sup>−α</sup> &lt; 1; then divide by Z<sub>t</sub> so the weights add to 1.</td></tr>
      <tr><td>9</td><td>The strong classifier is the sign of the α-weighted vote.</td></tr></table>`,
    tb: `
    ${PSEUDO_TG}
    <table class="t"><tr><th>Line</th><th>Enna pannudhu</th></tr>
      <tr><td>1</td><td><b>Same weights</b> 1/N-oda start (oru distribution D<sub>1</sub>).</td></tr>
      <tr><td>3 – 4</td><td><b>Weighted</b> error-a kammi pannura stump-a fit pannu; ε<sub>t</sub> = adhoda thappugal-oda mottha weight.</td></tr>
      <tr><td>5</td><td>ε ≥ 0.5 irukura learner coin-a vida better illa: AdaBoost.M1 nikkum (adhoda α ≤ 0 aagum).</td></tr>
      <tr><td>6</td><td>Chinna error → periya α (vote-la periya say).</td></tr>
      <tr><td>7 – 8</td><td>Thappugal e<sup>α</sup> &gt; 1-aal, sari points e<sup>−α</sup> &lt; 1-aal multiply; appuram Z<sub>t</sub>-aal divide panna weights total 1.</td></tr>
      <tr><td>9</td><td>Strong classifier = α-weighted vote-oda sign.</td></tr></table>`,
    help: { say: 'Every round has the same five steps: fit a stump on the weights, add up the weights of its mistakes (ε), turn ε into a say α, multiply the weights, and normalise. The final model is the α-weighted vote.',
      words: [['Distribution D_t', L2s('the weights of round t, all ≥ 0 and adding to 1', 'round t weights, ellam ≥ 0, total 1')], ['sign(z)', L2s('+1 if z > 0, −1 if z < 0', 'z > 0-na +1, z < 0-na −1')]],
      steps: [['Line 1 for N = 10.', R`w_i^{(1)} = 0.1`], ['Line 4, round 1.', R`\varepsilon_1 = 0.3`], ['Line 6, round 1.', R`\alpha_1 = \tfrac12 \ln\tfrac{0.7}{0.3} = \tfrac12 \ln 2.3333 = 0.4236`], ['Line 7: a wrong point and a right point.', R`0.1\,e^{0.4236} = 0.1528,\quad 0.1\,e^{-0.4236} = 0.0655`], ['Line 8: Z and the new weights.', R`Z_1 = 7(0.0655) + 3(0.1528) = 0.9165;\ \ \tfrac{0.1528}{0.9165} = \tfrac16,\ \tfrac{0.0655}{0.9165} = \tfrac{1}{14}`]],
      answer: 'Round 1: ε = 0.3, α = 0.4236, Z = 0.9165, new weights 1/6 (wrong) and 1/14 (right).',
      tg: { say: 'Ovvoru round-layum ore anju steps: weights mela stump fit, adhoda thappugal weights add (ε), ε-a say α-vaa maathu, weights multiply, normalise. Final model α-weighted vote.',
        steps: ['N = 10-ku line 1.', 'Line 4, round 1.', 'Line 6, round 1.', 'Line 7: oru thappu point, oru sari point.', 'Line 8: Z, pudhu weights.'],
        answer: 'Round 1: ε = 0.3, α = 0.4236, Z = 0.9165, pudhu weights 1/6 (thappu), 1/14 (sari).' } },
    check: { q: 'In which line does AdaBoost.M1 make the points that were misclassified more important?', opts: ['Line 7: w ← w · exp(−α y h)', 'Line 6: α ← ½ ln((1 − ε)/ε)', 'Line 9: sign of the vote'], ans: 0,
      why: 'For a mistake y·h = −1, so line 7 multiplies its weight by e^{+α} > 1. Line 8 then only rescales all weights by the same Z.', hint: 'Which line changes the weights point by point?',
      tg: { q: 'Endha line-la AdaBoost.M1 thappaa classify aana points-a adhiga mukkiyam aakkum?', why: 'Thappukku y·h = −1, so line 7 adhoda weight-a e^{+α} > 1-aal multiply pannum. Line 8 ella weights-ayum ore Z-aal rescale mattum pannum.', hint: 'Endha line weights-a point by point maathudhu?' } } },

  { k: 'New word', t: 'Weighted error ε and the learner weight α', b: `
    ${wordBox('Learner weight α (the say of a stump)', 'How much we trust a stump in the final vote. A stump that makes few (weighted) mistakes gets a big say; a stump that is as bad as a coin toss gets no say at all.', `${T(R`\alpha_t = \tfrac12 \ln\frac{1 - \varepsilon_t}{\varepsilon_t}`)}, where ${T(R`\varepsilon_t = \sum_{i:\,h_t(x_i) \ne y_i} w_i`)}. ${T(R`\varepsilon = 0.5 \Rightarrow \alpha = 0`)}; ${T(R`\varepsilon \to 0 \Rightarrow \alpha \to \infty`)}.`, 'The same α is used twice: as the vote weight in H(x), and in the weight update e<sup>±α</sup>. A confident stump changes the weights more.', { plain: 'Final vote-la oru stump-a evlo nambrom. Kammi (weighted) thappu pannura stump-ku periya say; coin toss alavukku mosamaana stump-ku say-e illa.', ml: 'Ore α rendu thadava use aagum: H(x)-la vote weight-aa, weight update e<sup>±α</sup>-la. Confident stump weights-a adhigamaa maathum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: round 1 of the worked example, from ε to α, the multipliers, Z and the new weights. Every number on the right says where it comes from.', '<b>Play</b> press pannunga: worked example round 1, ε-la irundhu α, multipliers, Z, pudhu weights varaikkum. Right-la ovvoru number-um enga irundhu vandhuchu nu sollum.')}</p>
    <div class="anim" data-anim="alphaweight"></div>`,
    help: { say: 'ε is a sum of weights, so it is between 0 and 1. The ratio (1 − ε)/ε compares the weight of the right answers with the weight of the wrong ones; half its natural log is α.',
      words: [['ln', L2s('natural logarithm (base e = 2.718)', 'natural log (base e = 2.718)')], ['Odds', L2s('(1 − ε)/ε: how many times more weight is right than wrong', '(1 − ε)/ε: thappu-va vida sari evlo madangu weight')]],
      formula: [[R`\alpha = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon}`, L2s('half the log-odds of being right', 'sari-aa irukura log-odds-la paadhi')]],
      symbols: [[T(R`\varepsilon`), L2s('weighted error', 'weighted error'), '0.3'], [T(R`(1-\varepsilon)/\varepsilon`), L2s('odds of being right', 'sari odds'), '7/3 = 2.3333'], [T(R`\alpha`), L2s('say of the stump', 'stump-oda say'), '0.4236']],
      steps: [['Round 1: odds.', R`\tfrac{1 - 0.3}{0.3} = \tfrac{7}{3} = 2.3333`], ['Natural log.', R`\ln 2.3333 = 0.8473`], ['Half of it.', R`\alpha_1 = 0.4236`], ['Round 2 (ε = 3/14) and round 3 (ε = 2/11).', R`\alpha_2 = \tfrac12 \ln\tfrac{11}{3} = 0.6496,\quad \alpha_3 = \tfrac12 \ln\tfrac{9}{2} = 0.7520`]],
      answer: 'α₁ = 0.4236, α₂ = 0.6496, α₃ = 0.7520: the smaller ε, the bigger α.',
      tg: { say: 'ε weights-oda sum, so adhu 0-kkum 1-kkum naduvula. (1 − ε)/ε sari answers weight-a thappu weight-oda compare pannum; adhoda natural log-la paadhi α.',
        steps: ['Round 1: odds.', 'Natural log.', 'Adhula paadhi.', 'Round 2 (ε = 3/14), round 3 (ε = 2/11).'],
        answer: 'α₁ = 0.4236, α₂ = 0.6496, α₃ = 0.7520: ε chinnadhaa α periyadhu.' } },
    check: { q: 'A stump has weighted error ε = 0.1. What is its α?', opts: ['1.0986', '0.1054', '2.1972'], ans: 0,
      why: 'α = ½ ln(0.9/0.1) = ½ ln 9 = ½ × 2.1972 = 1.0986. (2.1972 forgets the ½.)', hint: 'Odds first: 0.9 ÷ 0.1.',
      tg: { q: 'Oru stump-oda weighted error ε = 0.1. Adhoda α enna?', why: 'α = ½ ln(0.9/0.1) = ½ ln 9 = ½ × 2.1972 = 1.0986. (2.1972 ½-a marandhudhu.)', hint: 'Modhalla odds: 0.9 ÷ 0.1.' } } },

  { k: 'Theory', t: 'Why α = ½ ln((1 − ε)/ε)? And what happens at ε = 0.5 or above', b: `
    <div class="fbox big">${T(R`Z(\alpha) = (1-\varepsilon)\,e^{-\alpha} + \varepsilon\, e^{\alpha} \quad\Rightarrow\quad \alpha^* = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon},\quad Z(\alpha^*) = 2\sqrt{\varepsilon(1-\varepsilon)}`)}</div>
    <p><b>Idea:</b> after the update the weights add up to Z. AdaBoost picks the α that makes Z <b>as small as possible</b>, because (slide 12) the training error is at most the product of all the Z's. Setting the derivative to zero gives the formula.</p>
    <table class="t"><tr><th>ε</th><th>α</th><th>Meaning</th></tr>
      <tr><td>→ 0</td><td>→ ∞</td><td>A perfect stump: it alone decides (in code, cap ε at a tiny value to avoid dividing by 0).</td></tr>
      <tr><td>0.1</td><td>1.0986</td><td>Very accurate: a big say.</td></tr>
      <tr><td>0.3</td><td>0.4236</td><td>Our round 1.</td></tr>
      <tr><td>0.5</td><td>0</td><td>A coin toss: <b>no say</b>, and the weights do not change (e<sup>0</sup> = 1). AdaBoost.M1 stops.</td></tr>
      <tr><td>0.7</td><td>−0.4236</td><td>Worse than a coin: α &lt; 0 means "do the opposite". Flipping the stump gives ε = 0.3, so a stump learner never needs this; M1 stops at ε ≥ 0.5.</td></tr></table>`,
    tb: `
    <div class="fbox big">${T(R`Z(\alpha) = (1-\varepsilon)\,e^{-\alpha} + \varepsilon\, e^{\alpha} \quad\Rightarrow\quad \alpha^* = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon},\quad Z(\alpha^*) = 2\sqrt{\varepsilon(1-\varepsilon)}`)}</div>
    <p><b>Idea:</b> update-ku appuram weights total Z. AdaBoost Z-a <b>mudinja alavu chinnadha</b> aakkura α-va edukkum, yenna (slide 12) training error ella Z-oda product-a vida adhigam aagaadhu. Derivative-a zero aakkuna formula varum.</p>
    <table class="t"><tr><th>ε</th><th>α</th><th>Artham</th></tr>
      <tr><td>→ 0</td><td>→ ∞</td><td>Perfect stump: adhu mattume decide pannum (code-la 0-aal divide aagaama ε-a romba chinna value-la cap pannunga).</td></tr>
      <tr><td>0.1</td><td>1.0986</td><td>Romba accurate: periya say.</td></tr>
      <tr><td>0.3</td><td>0.4236</td><td>Namma round 1.</td></tr>
      <tr><td>0.5</td><td>0</td><td>Coin toss: <b>say illa</b>, weights maaradhu (e<sup>0</sup> = 1). AdaBoost.M1 nikkum.</td></tr>
      <tr><td>0.7</td><td>−0.4236</td><td>Coin-a vida mosam: α &lt; 0 na "opposite-aa pannu". Stump-a flip panna ε = 0.3, so stump learner-ku idhu thevaiyilla; M1 ε ≥ 0.5-la nikkum.</td></tr></table>`,
    derive: { title: 'Choosing α to make Z as small as possible', steps: [
      ['After the update, the right points (total weight 1 − ε) are multiplied by e^{−α} and the wrong points (total ε) by e^{α}. Their sum is Z.', R`Z(\alpha) = (1-\varepsilon)e^{-\alpha} + \varepsilon e^{\alpha}`],
      ['Differentiate with respect to α (Topic 5).', R`Z'(\alpha) = -(1-\varepsilon)e^{-\alpha} + \varepsilon e^{\alpha}`],
      ['Set it to zero.', R`\varepsilon e^{\alpha} = (1-\varepsilon)e^{-\alpha} \;\Rightarrow\; e^{2\alpha} = \frac{1-\varepsilon}{\varepsilon}`],
      ['Take ln and divide by 2.', R`\alpha^* = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon}`],
      ['It is a minimum: the second derivative is positive.', R`Z''(\alpha) = (1-\varepsilon)e^{-\alpha} + \varepsilon e^{\alpha} > 0`],
      ['Put α* back: e^{α*} = √((1 − ε)/ε).', R`Z(\alpha^*) = (1-\varepsilon)\sqrt{\tfrac{\varepsilon}{1-\varepsilon}} + \varepsilon\sqrt{\tfrac{1-\varepsilon}{\varepsilon}} = 2\sqrt{\varepsilon(1-\varepsilon)}`]],
      tg: { title: 'Z-a mudinja alavu chinnadha aakka α choose pannuradhu', steps: [
        'Update-ku appuram sari points (mottha weight 1 − ε) e^{−α}-aal, thappu points (mottha ε) e^{α}-aal multiply aagum. Avanga sum Z.',
        'α-vai poruthu differentiate pannunga (Topic 5).',
        'Adha zero aakkunga.',
        'ln eduthu 2-aal divide pannunga.',
        'Idhu minimum: second derivative positive.',
        'α*-a thirumba podunga: e^{α*} = √((1 − ε)/ε).'] } },
    help: { say: 'Z is a sum of two exponentials, one falling and one rising in α. The best α balances them: the right points and the wrong points end up with the same total weight, one half each.',
      steps: [['ε = 0.3: Z for α = 0 (no update).', R`Z(0) = 0.7 + 0.3 = 1`], ['Z for the best α = 0.4236.', R`0.7(0.6547) + 0.3(1.5275) = 0.4583 + 0.4583 = 0.9165`], ['Check with the closed form.', R`2\sqrt{0.3 \times 0.7} = 2\sqrt{0.21} = 0.9165`], ['The two halves are equal, so after dividing by Z each is ½.', R`\tfrac{0.4583}{0.9165} = 0.5`], ['At ε = 0.5 the best α is 0 and Z = 1: nothing is learnt.', R`\alpha^* = \tfrac12 \ln 1 = 0`]],
      answer: 'α* = ½ ln((1 − ε)/ε) minimises Z; Z(α*) = 2√(ε(1 − ε)) = 0.9165 for ε = 0.3.',
      tg: { say: 'Z rendu exponentials-oda sum, onnu α-la kurayum, onnu valarum. Best α avangala balance pannum: sari points-um thappu points-um ore mottha weight-la mudiyum, ovvonnum paadhi.',
        steps: ['ε = 0.3: α = 0-ku Z (update illa).', 'Best α = 0.4236-ku Z.', 'Closed form-oda check.', 'Rendu paadhigalum equal, so Z-aal divide panna ovvonnum ½.', 'ε = 0.5-la best α = 0, Z = 1: edhuvum kathukkala.'],
        answer: 'α* = ½ ln((1 − ε)/ε) Z-a minimum aakkum; ε = 0.3-ku Z(α*) = 2√(ε(1 − ε)) = 0.9165.' } },
    check: { q: 'What does AdaBoost.M1 do if the best weak learner of a round has ε = 0.5?', opts: [['Stops: α would be 0, the learner adds nothing and the weights would not change', 'Nikkum: α 0 aagum, learner edhuvum add pannaadhu, weights maaradhu'], ['Gives it α = 1', 'Adhukku α = 1 kudukkum'], ['Doubles the weights of all points', 'Ella points weights-ayum double pannum']], ans: 0,
      why: 'α = ½ ln(0.5/0.5) = ½ ln 1 = 0, and e^{0} = 1 leaves every weight unchanged, so the next round would pick the same learner again. The algorithm stops.', hint: 'Compute ln(0.5 / 0.5).',
      tg: { q: 'Oru round-oda best weak learner-ku ε = 0.5-na AdaBoost.M1 enna pannum?', why: 'α = ½ ln(0.5/0.5) = ½ ln 1 = 0, e^{0} = 1 ovvoru weight-ayum maathaadhu, so adutha round adhe learner-a thirumba edukkum. Algorithm nikkum.', hint: 'ln(0.5 / 0.5) kandupidinga.' } } },

  { k: 'Theory', t: 'The weight update and the normaliser Z', b: `
    <div class="fbox big">${T(R`w_i^{(t+1)} = \frac{w_i^{(t)}\, e^{-\alpha_t y_i h_t(x_i)}}{Z_t}, \qquad Z_t = \sum_i w_i^{(t)} e^{-\alpha_t y_i h_t(x_i)} = 2\sqrt{\varepsilon_t(1-\varepsilon_t)}`)}</div>
    <p><b>Exam shortcut</b> (put e<sup>±α</sup> = √(…) into the formula):</p>
    <div class="fbox">${T(R`\text{wrong: } w_i \leftarrow \frac{w_i}{2\varepsilon_t}, \qquad \text{right: } w_i \leftarrow \frac{w_i}{2(1-\varepsilon_t)}`)}</div>
    <table class="t"><tr><th>Round 1 (ε = 0.3)</th><th>Full formula</th><th>Shortcut</th></tr>
      <tr><td>wrong point (x = 6)</td><td>0.1 × 1.5275 ÷ 0.9165 = 0.1667</td><td>0.1 ÷ 0.6 = 1/6</td></tr>
      <tr><td>right point (x = 0)</td><td>0.1 × 0.6547 ÷ 0.9165 = 0.0714</td><td>0.1 ÷ 1.4 = 1/14</td></tr></table>
    <div class="remember"><b>A beautiful fact:</b> after every update the wrong points together hold exactly <b>half</b> of the weight (3 × 1/6 = ½), and the right points the other half (7 × 1/14 = ½). So the stump just used has error exactly 0.5 on the new weights: it is useless for the next round, and AdaBoost is forced to find a <b>different</b> stump.</div>`,
    tb: `
    <div class="fbox big">${T(R`w_i^{(t+1)} = \frac{w_i^{(t)}\, e^{-\alpha_t y_i h_t(x_i)}}{Z_t}, \qquad Z_t = \sum_i w_i^{(t)} e^{-\alpha_t y_i h_t(x_i)} = 2\sqrt{\varepsilon_t(1-\varepsilon_t)}`)}</div>
    <p><b>Exam shortcut</b> (e<sup>±α</sup> = √(…)-a formula-la podunga):</p>
    <div class="fbox">${T(R`\text{wrong: } w_i \leftarrow \frac{w_i}{2\varepsilon_t}, \qquad \text{right: } w_i \leftarrow \frac{w_i}{2(1-\varepsilon_t)}`)}</div>
    <table class="t"><tr><th>Round 1 (ε = 0.3)</th><th>Full formula</th><th>Shortcut</th></tr>
      <tr><td>thappu point (x = 6)</td><td>0.1 × 1.5275 ÷ 0.9165 = 0.1667</td><td>0.1 ÷ 0.6 = 1/6</td></tr>
      <tr><td>sari point (x = 0)</td><td>0.1 × 0.6547 ÷ 0.9165 = 0.0714</td><td>0.1 ÷ 1.4 = 1/14</td></tr></table>
    <div class="remember"><b>Azhagaana fact:</b> ovvoru update-kkum appuram thappu points serndhu sariyaa <b>paadhi</b> weight vechirukkum (3 × 1/6 = ½), sari points matha paadhi (7 × 1/14 = ½). So ippo use panna stump-ku pudhu weights-la error sariyaa 0.5: adutha round-ku adhu useless, AdaBoost kattaayam <b>vera</b> stump kandupidikkanum.</div>`,
    derive: { title: 'Deriving the shortcut', steps: [
      ['From the α formula.', R`e^{\alpha} = \sqrt{\tfrac{1-\varepsilon}{\varepsilon}},\quad e^{-\alpha} = \sqrt{\tfrac{\varepsilon}{1-\varepsilon}}`],
      ['A wrong point (y·h = −1) is multiplied by e^{α} and divided by Z.', R`\frac{w\sqrt{(1-\varepsilon)/\varepsilon}}{2\sqrt{\varepsilon(1-\varepsilon)}} = \frac{w}{2\varepsilon}`],
      ['A right point (y·h = +1).', R`\frac{w\sqrt{\varepsilon/(1-\varepsilon)}}{2\sqrt{\varepsilon(1-\varepsilon)}} = \frac{w}{2(1-\varepsilon)}`],
      ['Total new weight of the wrong points (their old total is ε).', R`\frac{\varepsilon}{2\varepsilon} = \tfrac12`],
      ['Total new weight of the right points (old total 1 − ε).', R`\frac{1-\varepsilon}{2(1-\varepsilon)} = \tfrac12`]],
      tg: { title: 'Shortcut-a derive pannuradhu', steps: [
        'α formula-la irundhu.',
        'Thappu point (y·h = −1) e^{α}-aal multiply aagi Z-aal divide aagum.',
        'Sari point (y·h = +1).',
        'Thappu points-oda pudhu mottha weight (pazhaya total ε).',
        'Sari points-oda pudhu mottha weight (pazhaya total 1 − ε).'] } },
    help: { say: 'In the exam you can skip the exponentials: divide every wrong weight by 2ε and every right weight by 2(1 − ε). Check: the new weights must add up to 1, half on the wrong points and half on the right ones.',
      steps: [['Round 2 (ε = 3/14): a wrong point had 1/14.', R`\frac{1/14}{2 \cdot 3/14} = \frac{1/14}{6/14} = \tfrac16`], ['A right point with 1/14.', R`\frac{1/14}{2 \cdot 11/14} = \tfrac{1}{22}`], ['A right point with 1/6.', R`\frac{1/6}{22/14} = \tfrac{14}{132} = \tfrac{7}{66}`], ['Check the total.', R`3\cdot\tfrac16 + 4\cdot\tfrac{1}{22} + 3\cdot\tfrac{7}{66} = 0.5 + 0.1818 + 0.3182 = 1`], ['Z₂ by the closed form.', R`2\sqrt{\tfrac{3}{14}\cdot\tfrac{11}{14}} = \tfrac{2\sqrt{33}}{14} = 0.8207`]],
      answer: 'Wrong ÷ 2ε, right ÷ 2(1 − ε); wrong points always total ½ afterwards.',
      tg: { say: 'Exam-la exponentials venaam: ovvoru thappu weight-ayum 2ε-aal, ovvoru sari weight-ayum 2(1 − ε)-aal divide pannunga. Check: pudhu weights total 1, paadhi thappu points-la, paadhi sari points-la.',
        steps: ['Round 2 (ε = 3/14): oru thappu point-ku 1/14 irundhudhu.', '1/14 irukura oru sari point.', '1/6 irukura oru sari point.', 'Total check.', 'Closed form-la Z₂.'],
        answer: 'Thappu ÷ 2ε, sari ÷ 2(1 − ε); appuram thappu points total eppovum ½.' } },
    check: { q: 'In some round ε = 0.25. A misclassified point had weight 0.05. What is its new weight?', opts: ['0.1', '0.0333', '0.025'], ans: 0,
      why: 'Wrong points: w ÷ 2ε = 0.05 ÷ 0.5 = 0.1. (0.0333 = 0.05 ÷ 1.5 is the rule for a right point.)', hint: 'Use the shortcut for a wrong point.',
      tg: { q: 'Oru round-la ε = 0.25. Thappaa classify aana oru point-oda weight 0.05. Adhoda pudhu weight enna?', why: 'Thappu points: w ÷ 2ε = 0.05 ÷ 0.5 = 0.1. (0.0333 = 0.05 ÷ 1.5 sari point-ku rule.)', hint: 'Thappu point-ku shortcut use pannunga.' } } },

  { k: 'Worked example', t: 'Round 1: ε₁ = 0.3, α₁ = 0.4236', b: `
    <p><b>Stump h<sub>1</sub>:</b> ${stumpTxt(RUN[0].v, RUN[0].s)} (3 mistakes: x = 6, 7, 8; tie with v = 8.5, we take the first).</p>
    ${roundTable(RUN[0])}
    <div class="fbox">${T(R`\varepsilon_1 = 3(0.1) = 0.3,\quad \alpha_1 = \tfrac12\ln\tfrac{0.7}{0.3} = 0.4236,\quad Z_1 = 7(0.0655) + 3(0.1528) = 0.9165`)}</div>
    <p>New weights: <b>1/6 = 0.1667</b> for x = 6, 7, 8 and <b>1/14 = 0.0714</b> for the other 7 points. After round 1 the classifier is H = sign(0.4236 h<sub>1</sub>): <b>3 training errors</b>.</p>`,
    tb: `
    <p><b>Stump h<sub>1</sub>:</b> x &lt; 2.5 → +1, illa-na −1 (3 thappu: x = 6, 7, 8; v = 8.5-oda tie, modhal-a edukkurom).</p>
    ${roundTable(RUN[0])}
    <div class="fbox">${T(R`\varepsilon_1 = 3(0.1) = 0.3,\quad \alpha_1 = \tfrac12\ln\tfrac{0.7}{0.3} = 0.4236,\quad Z_1 = 7(0.0655) + 3(0.1528) = 0.9165`)}</div>
    <p>Pudhu weights: x = 6, 7, 8-ku <b>1/6 = 0.1667</b>, matha 7 points-ku <b>1/14 = 0.0714</b>. Round 1-ku appuram classifier H = sign(0.4236 h<sub>1</sub>): <b>3 training errors</b>.</p>`,
    help: { say: 'Round 1 works on equal weights, so ε is just 3 mistakes out of 10. The three wrong points get the factor e^{0.4236} = 1.5275, the seven right ones e^{−0.4236} = 0.6547, then all are divided by Z₁ = 0.9165.',
      symbols: [[T(R`h_1`), L2s('first stump', 'first stump'), 'x < 2.5 → +1'], [T(R`\varepsilon_1`), L2s('weighted error', 'weighted error'), '0.3'], [T(R`\alpha_1`), L2s('say', 'say'), '0.4236'], [T(R`Z_1`), L2s('normaliser', 'normaliser'), '0.9165']],
      steps: [['Weighted error.', R`\varepsilon_1 = w_6 + w_7 + w_8 = 0.3`], ['Say.', R`\alpha_1 = \tfrac12 \ln\tfrac{7}{3} = 0.4236`], ['Multipliers.', R`e^{0.4236} = 1.5275,\quad e^{-0.4236} = 0.6547`], ['Unnormalised weights and Z.', R`0.0655 \times 7 + 0.1528 \times 3 = 0.9165`], ['Normalised.', R`\tfrac{0.1528}{0.9165} = 0.1667 = \tfrac16,\quad \tfrac{0.0655}{0.9165} = 0.0714 = \tfrac{1}{14}`]],
      answer: 'w⁽²⁾ = 1/14 for x = 0–5, 9 and 1/6 for x = 6, 7, 8.',
      tg: { say: 'Round 1 same weights-la nadakkum, so ε 10-la 3 thappu dhaan. Moonu thappu points-ku e^{0.4236} = 1.5275, ezhu sari points-ku e^{−0.4236} = 0.6547, appuram ellathaiyum Z₁ = 0.9165-aal divide.',
        steps: ['Weighted error.', 'Say.', 'Multipliers.', 'Unnormalised weights, Z.', 'Normalised.'],
        answer: 'x = 0–5, 9-ku w⁽²⁾ = 1/14, x = 6, 7, 8-ku 1/6.' } },
    check: { q: 'After round 1, what is the total weight of the 7 correctly classified points?', opts: ['0.5', '0.7', '0.4583'], ans: 0,
      why: '7 × 1/14 = 0.5. Before normalising they had 0.4583, but dividing by Z = 0.9165 gives exactly 0.5.', hint: 'Use the "half and half" fact.',
      tg: { q: 'Round 1-ku appuram sariyaa classify aana 7 points-oda mottha weight enna?', why: '7 × 1/14 = 0.5. Normalise-ku munnaadi 0.4583, Z = 0.9165-aal divide panna sariyaa 0.5.', hint: '"Paadhi paadhi" fact use pannunga.' } } },

  { k: 'Worked example', t: 'Round 2: ε₂ = 3/14 = 0.2143, α₂ = 0.6496', b: `
    <p><b>Stump h<sub>2</sub>:</b> ${stumpTxt(RUN[1].v, RUN[1].s)}. On the new weights the old stump x &lt; 2.5 has error exactly 0.5; the best is v = 8.5 (runner-up 0.2857). It is wrong at x = 3, 4, 5, whose weight is only 1/14 each.</p>
    ${roundTable(RUN[1])}
    <div class="fbox">${T(R`\varepsilon_2 = \tfrac{3}{14} = 0.2143,\quad \alpha_2 = \tfrac12\ln\tfrac{11}{3} = 0.6496,\quad Z_2 = 2\sqrt{\tfrac{3}{14}\cdot\tfrac{11}{14}} = 0.8207`)}</div>
    <p>New weights: <b>1/22 = 0.0455</b> (x = 0, 1, 2, 9), <b>1/6 = 0.1667</b> (x = 3, 4, 5), <b>7/66 = 0.1061</b> (x = 6, 7, 8). F = 0.4236 h<sub>1</sub> + 0.6496 h<sub>2</sub> still gets x = 3, 4, 5 wrong (F = +0.2260): <b>3 training errors</b>.</p>`,
    tb: `
    <p><b>Stump h<sub>2</sub>:</b> x &lt; 8.5 → +1, illa-na −1. Pudhu weights-la pazhaya stump x &lt; 2.5-ku error sariyaa 0.5; best v = 8.5 (adutha best 0.2857). Idhu x = 3, 4, 5-la thappu, avanga weight ovvonnum 1/14 mattum.</p>
    ${roundTable(RUN[1])}
    <div class="fbox">${T(R`\varepsilon_2 = \tfrac{3}{14} = 0.2143,\quad \alpha_2 = \tfrac12\ln\tfrac{11}{3} = 0.6496,\quad Z_2 = 2\sqrt{\tfrac{3}{14}\cdot\tfrac{11}{14}} = 0.8207`)}</div>
    <p>Pudhu weights: <b>1/22 = 0.0455</b> (x = 0, 1, 2, 9), <b>1/6 = 0.1667</b> (x = 3, 4, 5), <b>7/66 = 0.1061</b> (x = 6, 7, 8). F = 0.4236 h<sub>1</sub> + 0.6496 h<sub>2</sub> innum x = 3, 4, 5-a thappaa sollum (F = +0.2260): <b>3 training errors</b>.</p>`,
    help: { say: 'Round 2 uses the weights from round 1. The heavy points 6, 7, 8 must be right, so the best stump moves its cut to 8.5 and pays with the light points 3, 4, 5.',
      steps: [['Weighted error of x < 8.5 → +1 (wrong at 3, 4, 5).', R`\varepsilon_2 = 3 \times \tfrac{1}{14} = \tfrac{3}{14} = 0.2143`], ['Say.', R`\alpha_2 = \tfrac12 \ln\tfrac{11/14}{3/14} = \tfrac12 \ln 3.6667 = 0.6496`], ['Wrong points (shortcut).', R`\tfrac{1/14}{2 \cdot 3/14} = \tfrac16 = 0.1667`], ['Right points.', R`\tfrac{1/14}{22/14} = \tfrac{1}{22} = 0.0455,\quad \tfrac{1/6}{22/14} = \tfrac{7}{66} = 0.1061`], ['Vote at x = 3 after two rounds.', R`F(3) = 0.4236(-1) + 0.6496(+1) = +0.2260 \ne y = -1`]],
      answer: 'ε₂ = 0.2143, α₂ = 0.6496, Z₂ = 0.8207; still 3 training errors.',
      tg: { say: 'Round 2 round 1 weights-a use pannum. Weight adhigam irukura 6, 7, 8 sari aaganum, so best stump cut-a 8.5-ku nagarthi, weight kammi irukura 3, 4, 5-la vilai kodukkum.',
        steps: ['x < 8.5 → +1-oda weighted error (3, 4, 5-la thappu).', 'Say.', 'Thappu points (shortcut).', 'Sari points.', 'Rendu rounds-ku appuram x = 3-la vote.'],
        answer: 'ε₂ = 0.2143, α₂ = 0.6496, Z₂ = 0.8207; innum 3 training errors.' } },
    check: { q: 'Why does round 2 not choose the round-1 stump x < 2.5 again?', opts: [['On the new weights its error is exactly 0.5, so it is useless', 'Pudhu weights-la adhoda error sariyaa 0.5, so useless'], ['Because stumps cannot be reused by rule', 'Rule-padi stumps-a thirumba use panna koodaadhu'], ['Because its error became 0', 'Adhoda error 0 aagiduchu']], ans: 0,
      why: 'Its mistakes 6, 7, 8 now weigh 3 × 1/6 = 0.5. After every update the stump just used has error exactly ½, so a different stump always wins.', hint: 'Add the new weights of x = 6, 7, 8.',
      tg: { q: 'Round 2 yen round-1 stump x < 2.5-a thirumba edukkala?', why: 'Adhoda thappugal 6, 7, 8 ippo 3 × 1/6 = 0.5 weight. Ovvoru update-kkum appuram ippo use panna stump-ku error sariyaa ½, so vera stump dhaan jeyikkum.', hint: 'x = 6, 7, 8-oda pudhu weights-a add pannunga.' } } },

  { k: 'Worked example', t: 'Round 3 and the final strong classifier', b: `
    <p>${L2s(`<b>Stump h<sub>3</sub>:</b> x &lt; 5.5 → −1, else +1 (ε = 4/22 = 2/11 = 0.1818, runner-up 0.2879). It is wrong at x = 0, 1, 2, 9, the four lightest points. α<sub>3</sub> = ½ ln(9/2) = <b>0.7520</b>, Z<sub>3</sub> = 0.7714.`, `<b>Stump h<sub>3</sub>:</b> x &lt; 5.5 → −1, illa-na +1 (ε = 4/22 = 2/11 = 0.1818, adutha best 0.2879). Idhu x = 0, 1, 2, 9-la thappu, naalu light points. α<sub>3</sub> = ½ ln(9/2) = <b>0.7520</b>, Z<sub>3</sub> = 0.7714.`)}</p>
    ${roundTable(RUN[2])}
    <div class="fbox">${T(R`H(x) = \text{sign}\big(0.4236\,h_1(x) + 0.6496\,h_2(x) + 0.7520\,h_3(x)\big)`)}</div>
    <p class="stepinfo" style="margin:8px 0">${L2s('Press <b>Play</b>: the vote of the three stumps, region by region.', '<b>Play</b> press pannunga: moonu stumps-oda vote, region by region.')}</p>
    <div class="anim" data-anim="combine"></div>`,
    help: { say: 'The three stumps cut the line at 2.5, 5.5 and 8.5, giving four regions. In each region add α·h of the three stumps; the sign of the total is the final class. All 10 points come out right.',
      steps: [['Round 3 error (wrong at 0, 1, 2, 9).', R`\varepsilon_3 = 4 \times \tfrac{1}{22} = \tfrac{2}{11} = 0.1818`], ['Say.', R`\alpha_3 = \tfrac12 \ln\tfrac{9/11}{2/11} = \tfrac12 \ln 4.5 = 0.7520`], ['x = 0, 1, 2: h = (+1, +1, −1).', R`0.4236 + 0.6496 - 0.7520 = +0.3213 \Rightarrow +1\ \checkmark`], ['x = 3, 4, 5: h = (−1, +1, −1).', R`-0.4236 + 0.6496 - 0.7520 = -0.5260 \Rightarrow -1\ \checkmark`], ['x = 6, 7, 8: h = (−1, +1, +1).', R`-0.4236 + 0.6496 + 0.7520 = +0.9780 \Rightarrow +1\ \checkmark`], ['x = 9: h = (−1, −1, +1).', R`-0.4236 - 0.6496 + 0.7520 = -0.3213 \Rightarrow -1\ \checkmark`]],
      answer: 'H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃): 0 training errors after 3 rounds (3, 3, 0 errors after rounds 1, 2, 3).',
      tg: { say: 'Moonu stumps line-a 2.5, 5.5, 8.5-la cut pannum, naalu regions varum. Ovvoru region-layum moonu stumps-oda α·h add pannunga; total-oda sign final class. 10 points-um sari.',
        steps: ['Round 3 error (0, 1, 2, 9-la thappu).', 'Say.', 'x = 0, 1, 2: h = (+1, +1, −1).', 'x = 3, 4, 5: h = (−1, +1, −1).', 'x = 6, 7, 8: h = (−1, +1, +1).', 'x = 9: h = (−1, −1, +1).'],
        answer: 'H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃): 3 rounds-ku appuram 0 training errors (rounds 1, 2, 3-ku appuram 3, 3, 0 errors).' } },
    check: { q: 'What is F(7) = 0.4236 h₁(7) + 0.6496 h₂(7) + 0.7520 h₃(7)?', opts: ['+0.9780', '−0.5260', '+1.8252'], ans: 0,
      why: 'h₁(7) = −1 (7 > 2.5), h₂(7) = +1 (7 < 8.5), h₃(7) = +1 (7 > 5.5): −0.4236 + 0.6496 + 0.7520 = 0.9780 > 0, so H(7) = +1 = y.', hint: 'Find each stump\'s answer at x = 7 first.',
      tg: { q: 'F(7) = 0.4236 h₁(7) + 0.6496 h₂(7) + 0.7520 h₃(7) enna?', why: 'h₁(7) = −1 (7 > 2.5), h₂(7) = +1 (7 < 8.5), h₃(7) = +1 (7 > 5.5): −0.4236 + 0.6496 + 0.7520 = 0.9780 > 0, so H(7) = +1 = y.', hint: 'Modhalla x = 7-la ovvoru stump answer-um kandupidinga.' } } },

  { k: 'Theory', t: 'Why the training error falls: the bound ∏ 2√(ε(1 − ε))', b: `
    <div class="fbox big">${T(R`\frac{1}{N}\#\{i : H(x_i) \ne y_i\} \;\le\; \prod_{t=1}^{T} Z_t = \prod_{t=1}^{T} 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \;\le\; \exp\Big(-2\sum_{t=1}^{T}\gamma_t^2\Big),\quad \gamma_t = \tfrac12 - \varepsilon_t`)}</div>
    <table class="t"><tr><th>Round t</th><th>ε<sub>t</sub></th><th>Z<sub>t</sub> = 2√(ε(1 − ε))</th><th>Bound ∏ Z</th><th>Real training error of H</th></tr>
      ${RUN.map((r, i) => `<tr><td>${r.t}</td><td>${f4(r.err)}</td><td>${f4(r.Z)}</td><td><b>${f4(BOUND[i + 1])}</b></td><td>${r.Herr}/10 = ${f2(r.Herr / 10)}</td></tr>`).join('')}</table>
    <ul class="pts"><li>Every Z<sub>t</sub> is <b>below 1</b> whenever ε<sub>t</sub> &lt; 0.5. So as long as each weak learner is even slightly better than a coin, the bound <b>shrinks geometrically</b> (exponentially in T).</li>
      <li>The bound is not tight: after 3 rounds it says ≤ 0.5802, the real error is 0. Once the bound drops below 1/N, the training error <b>must</b> be 0 (it is a multiple of 1/N).</li>
      <li>With the edges γ = 0.2, 0.2857, 0.3182: ${T(R`\exp(-2 \times 0.2229) = 0.6403`)}, a slightly looser bound.</li></ul>`,
    tb: `
    <div class="fbox big">${T(R`\frac{1}{N}\#\{i : H(x_i) \ne y_i\} \;\le\; \prod_{t=1}^{T} Z_t = \prod_{t=1}^{T} 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \;\le\; \exp\Big(-2\sum_{t=1}^{T}\gamma_t^2\Big),\quad \gamma_t = \tfrac12 - \varepsilon_t`)}</div>
    <table class="t"><tr><th>Round t</th><th>ε<sub>t</sub></th><th>Z<sub>t</sub> = 2√(ε(1 − ε))</th><th>Bound ∏ Z</th><th>H-oda real training error</th></tr>
      ${RUN.map((r, i) => `<tr><td>${r.t}</td><td>${f4(r.err)}</td><td>${f4(r.Z)}</td><td><b>${f4(BOUND[i + 1])}</b></td><td>${r.Herr}/10 = ${f2(r.Herr / 10)}</td></tr>`).join('')}</table>
    <ul class="pts"><li>ε<sub>t</sub> &lt; 0.5 irukura varaikkum ovvoru Z<sub>t</sub>-um <b>1-ku keezha</b>. So ovvoru weak learner-um coin-a vida konjam better-aa irundhaale, bound <b>geometric-aa surungum</b> (T-la exponential-aa).</li>
      <li>Bound tight illa: 3 rounds-ku appuram ≤ 0.5802 nu sollum, real error 0. Bound 1/N-ku keezha pona, training error <b>kattaayam</b> 0 (adhu 1/N-oda multiple).</li>
      <li>Edges γ = 0.2, 0.2857, 0.3182-oda: ${T(R`\exp(-2 \times 0.2229) = 0.6403`)}, konjam loose bound.</li></ul>`,
    derive: { title: 'Sketch of the proof', steps: [
      ['Unroll the weight update over all T rounds (w⁽¹⁾ = 1/N).', R`w_i^{(T+1)} = \frac{1}{N}\cdot\frac{e^{-y_i F(x_i)}}{\prod_t Z_t},\quad F = \sum_t \alpha_t h_t`],
      ['The final weights add to 1, so:', R`\prod_t Z_t = \frac{1}{N}\sum_i e^{-y_i F(x_i)}`],
      ['If H(x_i) ≠ y_i then y_i F(x_i) ≤ 0, so e^{−y_i F(x_i)} ≥ 1. A mistake costs at least 1:', R`[H(x_i) \ne y_i] \le e^{-y_i F(x_i)}`],
      ['Average over the points.', R`\text{training error} \le \frac{1}{N}\sum_i e^{-y_i F(x_i)} = \prod_t Z_t`],
      ['With the best α each Z_t = 2√(ε(1 − ε)) = √(1 − 4γ²) ≤ e^{−2γ²} (since 1 − u ≤ e^{−u}).', R`\prod_t Z_t \le \exp\Big(-2\sum_t \gamma_t^2\Big)`]],
      tg: { title: 'Proof-oda sketch', steps: [
        'T rounds-kkum weight update-a viriyunga (w⁽¹⁾ = 1/N).',
        'Final weights total 1, so:',
        'H(x_i) ≠ y_i-na y_i F(x_i) ≤ 0, so e^{−y_i F(x_i)} ≥ 1. Oru thappu-ku vilai kammiyaa 1:',
        'Points mela average.',
        'Best α-la ovvoru Z_t = 2√(ε(1 − ε)) = √(1 − 4γ²) ≤ e^{−2γ²} (1 − u ≤ e^{−u} naala).'] } },
    help: { say: 'Multiply the Z of every round. Each Z is less than 1 when ε < 0.5, so the product, which caps the training error, keeps going down.',
      words: [['Edge γ', L2s('how much better than a coin: γ = 0.5 − ε', 'coin-a vida evlo better: γ = 0.5 − ε')], ['Upper bound', L2s('a number the real value can never exceed', 'real value thaanda mudiyaadha number')]],
      steps: [['Z₁.', R`2\sqrt{0.3 \times 0.7} = 0.9165`], ['Z₂.', R`2\sqrt{\tfrac{3}{14}\cdot\tfrac{11}{14}} = 0.8207`], ['Z₃.', R`2\sqrt{\tfrac{2}{11}\cdot\tfrac{9}{11}} = 0.7714`], ['Product.', R`0.9165 \times 0.8207 \times 0.7714 = 0.5802`], ['Exponential form.', R`\sum\gamma^2 = 0.04 + 0.0816 + 0.1012 = 0.2229,\ e^{-0.4457} = 0.6403`]],
      answer: 'Bound after 3 rounds = 0.5802 (real training error 0).',
      tg: { say: 'Ovvoru round-oda Z-ayum multiply pannunga. ε < 0.5-na ovvoru Z-um 1-ku kammi, so training error-a cap pannura product keezha poyitte irukkum.',
        steps: ['Z₁.', 'Z₂.', 'Z₃.', 'Product.', 'Exponential form.'],
        answer: '3 rounds-ku appuram bound = 0.5802 (real training error 0).' } },
    check: { q: 'Every round of AdaBoost has ε = 0.4. What is the training-error bound after 2 rounds?', opts: ['0.96', '0.9798', '0.16'], ans: 0,
      why: 'Z = 2√(0.4 × 0.6) = 2√0.24 = 0.9798 per round; after 2 rounds 0.9798² = 0.96. Weak learners near 0.5 shrink the bound slowly.', hint: 'Find one Z, then square it.',
      tg: { q: 'AdaBoost-oda ovvoru round-layum ε = 0.4. 2 rounds-ku appuram training-error bound enna?', why: 'Round-ku Z = 2√(0.4 × 0.6) = 2√0.24 = 0.9798; 2 rounds-ku 0.9798² = 0.96. 0.5 pakkathula irukura weak learners bound-a mella dhaan surukkum.', hint: 'Oru Z kandupidichu square pannunga.' } } },

  { k: 'Theory', t: 'AdaBoost minimises exponential loss, which makes it sensitive to noise', b: `
    <div class="fbox big">${T(R`L(F) = \sum_{i=1}^{N} e^{-y_i F(x_i)},\qquad F_t = F_{t-1} + \alpha_t h_t`)}</div>
    <p><b>Another view</b> (Friedman, Hastie and Tibshirani, 2000): AdaBoost is <b>forward stagewise additive modelling</b> with the exponential loss. Each round adds one stump α<sub>t</sub>h<sub>t</sub> to F, choosing h<sub>t</sub> and α<sub>t</sub> to reduce L as much as possible; the weights w<sub>i</sub> ∝ e<sup>−y<sub>i</sub>F(x<sub>i</sub>)</sup> are exactly the loss of each point. Topic 32 (gradient boosting) replaces e<sup>−yF</sup> by any loss.</p>
    <table class="t"><tr><th>Margin y·F(x)</th><th>−2</th><th>−1</th><th>0</th><th>1</th><th>2</th></tr>
      <tr><td>exponential loss e<sup>−yF</sup></td><td><b style="color:var(--red)">7.389</b></td><td>2.718</td><td>1</td><td>0.368</td><td>0.135</td></tr>
      <tr><td>0–1 loss (mistake?)</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr></table>
    <div class="remember"><b>Noise and outliers:</b> a point with a <b>wrong label</b> keeps being misclassified, so its loss e<sup>−yF</sup> (and its weight) grows <b>exponentially</b> round after round. Later stumps chase that one point and the model bends around noise. Remedies: fewer rounds (early stopping on a validation set), a smaller <code>learning_rate</code> (shrinkage), clean labels, or a softer loss (LogitBoost, gradient boosting with log-loss).</div>`,
    tb: `
    <div class="fbox big">${T(R`L(F) = \sum_{i=1}^{N} e^{-y_i F(x_i)},\qquad F_t = F_{t-1} + \alpha_t h_t`)}</div>
    <p><b>Innoru paarvai</b> (Friedman, Hastie, Tibshirani, 2000): AdaBoost = exponential loss-oda <b>forward stagewise additive modelling</b>. Ovvoru round-um F-la oru stump α<sub>t</sub>h<sub>t</sub> add pannum, L-a mudinja alavu kammi pannura h<sub>t</sub>, α<sub>t</sub>-a choose panni; weights w<sub>i</sub> ∝ e<sup>−y<sub>i</sub>F(x<sub>i</sub>)</sup> sariyaa ovvoru point-oda loss dhaan. Topic 32 (gradient boosting) e<sup>−yF</sup>-ku badhil endha loss-um podalaam.</p>
    <table class="t"><tr><th>Margin y·F(x)</th><th>−2</th><th>−1</th><th>0</th><th>1</th><th>2</th></tr>
      <tr><td>exponential loss e<sup>−yF</sup></td><td><b style="color:var(--red)">7.389</b></td><td>2.718</td><td>1</td><td>0.368</td><td>0.135</td></tr>
      <tr><td>0–1 loss (thappaa?)</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr></table>
    <div class="remember"><b>Noise, outliers:</b> <b>thappu label</b> irukura point thirumba thirumba thappaa classify aagum, so adhoda loss e<sup>−yF</sup> (adhoda weight-um) round round-aa <b>exponential-aa</b> valarum. Appuram varra stumps andha oru point-a thurathi, model noise-a suthi valayum. Theervu: kammi rounds (validation set-la early stopping), chinna <code>learning_rate</code> (shrinkage), clean labels, illa soft loss (LogitBoost, log-loss-oda gradient boosting).</div>`,
    help: { say: 'The weight of a point is proportional to e^{−y F(x)}. A badly misclassified point has a large negative margin, so its weight explodes. A mislabelled point is exactly such a point, again and again.',
      words: [['Margin', L2s('y·F(x): positive when correct, larger means more confident', 'y·F(x): sari-na positive, periyadhu = adhiga confidence')], ['Exponential loss', L2s('e^(−margin): small for confident right answers, huge for confident wrong ones', 'e^(−margin): confident sari-ku chinnadhu, confident thappu-ku romba periyadhu')], ['Outlier / label noise', L2s('a point whose label is wrong or very unusual', 'label thappaa illa romba vithyaasamaa irukura point')]],
      steps: [['Loss at margin −2.', R`e^{2} = 7.389`], ['Loss at margin +2.', R`e^{-2} = 0.1353`], ['Ratio: one confident mistake weighs as much as about 55 confident right points.', R`\tfrac{7.389}{0.1353} = e^{4} = 54.6`], ['In our example the final margins are all positive.', R`yF = 0.3213,\ 0.5260,\ 0.9780,\ 0.3213`], ['The final weights are proportional to e^{−yF}.', R`e^{-0.3213} : e^{-0.5260} : e^{-0.9780} = 0.725 : 0.591 : 0.376 \propto \tfrac18 : \tfrac{11}{108} : \tfrac{7}{108}`]],
      answer: 'Weights ∝ e^{−yF}: confident mistakes (like mislabelled points) dominate, so AdaBoost is sensitive to noise.',
      tg: { say: 'Oru point-oda weight e^{−y F(x)}-ku proportional. Mosamaa thappaa classify aana point-ku periya negative margin, so adhoda weight vedikkum. Thappu label point sariyaa adhe maadhiri, thirumba thirumba.',
        steps: ['Margin −2-la loss.', 'Margin +2-la loss.', 'Ratio: oru confident thappu kittatthatta 55 confident sari points-ku samam.', 'Namma example-la final margins ellam positive.', 'Final weights e^{−yF}-ku proportional.'],
        answer: 'Weights ∝ e^{−yF}: confident thappugal (thappu label points maadhiri) dominate pannum, so AdaBoost noise-ku sensitive.' } },
    check: { q: 'A training point has the wrong label. What happens to its AdaBoost weight over many rounds?', opts: [['It keeps growing, because the point keeps being misclassified', 'Valarndhe pogum, yenna adhu thirumba thirumba thappaa classify aagum'], ['It shrinks to 0', '0-ku surungum'], ['It stays at 1/N', '1/N-laye irukkum']], ans: 0,
      why: 'Its margin y·F stays negative, and the weight is proportional to e^{−yF}, so it grows exponentially. This is why AdaBoost is sensitive to label noise.', hint: 'Weight ∝ e^{−margin}; what is the sign of the margin of a point that is always wrong?',
      tg: { q: 'Oru training point-ku thappu label. Niraiya rounds-la adhoda AdaBoost weight-ku enna aagum?', why: 'Adhoda margin y·F negative-aave irukkum, weight e^{−yF}-ku proportional, so exponential-aa valarum. Adhanaala dhaan AdaBoost label noise-ku sensitive.', hint: 'Weight ∝ e^{−margin}; eppovum thappaa irukura point-oda margin sign enna?' } } },

  { k: 'Compare', t: 'AdaBoost vs bagging, and what comes next', b: `
    <table class="t"><tr><th></th><th>Bagging (Topic 29) / Random Forest (Topic 30)</th><th>AdaBoost (this topic)</th></tr>
      <tr><td>Training</td><td><b>Parallel</b>: every model on its own bootstrap sample</td><td><b>Sequential</b>: round t + 1 needs the weights of round t</td></tr>
      <tr><td>How data changes</td><td>Random resampling with replacement</td><td>Re-weighting: mistakes get heavier</td></tr>
      <tr><td>Base learner</td><td>Deep, low-bias, high-variance trees</td><td>Weak, high-bias learners (stumps)</td></tr>
      <tr><td>Mainly reduces</td><td><b>Variance</b></td><td><b>Bias</b> (and variance somewhat)</td></tr>
      <tr><td>Combining</td><td>Equal vote / average</td><td>Weighted vote with α<sub>t</sub></td></tr>
      <tr><td>Label noise, outliers</td><td>Robust</td><td><b>Sensitive</b> (exponential loss)</td></tr>
      <tr><td>Too many models</td><td>Never hurts (just slower)</td><td>Can overfit noisy data: tune T</td></tr></table>
    <div class="remember"><b>Topic 32 preview, gradient boosting and XGBoost:</b> the same sequential idea, but each new tree is fitted to the <b>residuals</b> (the negative gradient of any loss), not to re-weighted points. XGBoost adds regularisation, second-order gradients and fast parallel tree building. AdaBoost is gradient boosting with the exponential loss.</div>`,
    tb: `
    <table class="t"><tr><th></th><th>Bagging (Topic 29) / Random Forest (Topic 30)</th><th>AdaBoost (indha topic)</th></tr>
      <tr><td>Training</td><td><b>Parallel</b>: ovvoru model-um adhoda bootstrap sample-la</td><td><b>Sequential</b>: round t + 1-ku round t weights venum</td></tr>
      <tr><td>Data epdi maarudhu</td><td>Replacement-oda random resampling</td><td>Re-weighting: thappugal heavy aagum</td></tr>
      <tr><td>Base learner</td><td>Deep, low-bias, high-variance trees</td><td>Weak, high-bias learners (stumps)</td></tr>
      <tr><td>Mainly kammi pannuradhu</td><td><b>Variance</b></td><td><b>Bias</b> (konjam variance-um)</td></tr>
      <tr><td>Combine</td><td>Equal vote / average</td><td>α<sub>t</sub>-oda weighted vote</td></tr>
      <tr><td>Label noise, outliers</td><td>Robust</td><td><b>Sensitive</b> (exponential loss)</td></tr>
      <tr><td>Romba models</td><td>Paadhippu illa (slow mattum)</td><td>Noisy data-va overfit pannalaam: T-a tune pannunga</td></tr></table>
    <div class="remember"><b>Topic 32 preview, gradient boosting, XGBoost:</b> adhe sequential idea, aana ovvoru pudhu tree-um re-weight aana points-ku illa, <b>residuals</b>-ku (endha loss-oda negative gradient-um) fit aagum. XGBoost regularisation, second-order gradients, fast parallel tree building serkkum. AdaBoost = exponential loss-oda gradient boosting.</div>`,
    help: { say: 'Bagging averages many strong but jumpy models to calm them down (variance). Boosting adds many weak but steady models, each correcting the last, to make the model more flexible (bias).',
      words: [['Bias', L2s('error from a model that is too simple', 'romba simple model-aal varra error')], ['Variance', L2s('error from a model that changes a lot with the training sample', 'training sample maarumbodhu romba maarura model-aal varra error')], ['Residual', L2s('true value minus prediction (used by gradient boosting)', 'unmai value − prediction (gradient boosting use pannum)')]],
      steps: [['Breast-cancer data (example 5), one stump alone.', R`\text{test accuracy} \approx 0.923`], ['Bagging 100 stumps: averaging copies of a high-bias model does not remove bias.', R`\approx 0.944`], ['AdaBoost 100 stumps: sequential correction removes bias.', R`\approx 0.965`], ['Rule of thumb.', R`\text{deep trees} \to \text{bagging},\quad \text{stumps} \to \text{boosting}`]],
      answer: 'Bagging: parallel, variance ↓, robust. AdaBoost: sequential, bias ↓, weighted vote, noise-sensitive.',
      tg: { say: 'Bagging niraiya strong aana aadura models-a average panni amaidhi aakkum (variance). Boosting niraiya weak aana steady models-a, ovvonnum munnaadi irundhadha sari panni, add panni model-a flexible aakkum (bias).',
        steps: ['Breast-cancer data (example 5), oru stump mattum.', 'Bagging 100 stumps: high-bias model copies-a average panna bias pogaadhu.', 'AdaBoost 100 stumps: sequential correction bias-a kammi pannum.', 'Rule of thumb.'],
        answer: 'Bagging: parallel, variance ↓, robust. AdaBoost: sequential, bias ↓, weighted vote, noise-sensitive.' } },
    check: { q: 'Which statement is true?', opts: [['AdaBoost mainly reduces bias using weak learners; bagging mainly reduces variance using strong learners', 'AdaBoost weak learners vechu mainly bias-a kammi pannum; bagging strong learners vechu mainly variance-a kammi pannum'], ['Bagging re-weights misclassified points', 'Bagging thappaana points-a re-weight pannum'], ['AdaBoost trains its stumps in parallel', 'AdaBoost stumps-a parallel-aa train pannum']], ans: 0,
      why: 'Stumps are high-bias; boosting combines them sequentially into a flexible model (bias ↓). Bagging averages deep, high-variance trees trained on bootstrap samples (variance ↓).', hint: 'Think of the base learner each method uses.',
      tg: { q: 'Endha statement sari?', why: 'Stumps high-bias; boosting avangala sequential-aa serthu flexible model aakkum (bias ↓). Bagging bootstrap samples-la train aana deep, high-variance trees-a average pannum (variance ↓).', hint: 'Ovvoru method-um use pannura base learner-a yosinga.' } } },

  { k: 'Warning', t: 'Common mistakes in AdaBoost calculations', b: `
    <table class="t"><tr><th>Mistake</th><th>Correct way</th></tr>
      <tr><td>Counting mistakes instead of adding weights for ε (after round 1)</td><td>ε = <b>sum of the weights</b> of the wrong points. Round 2: 3 × 1/14 = 0.2143, not 3/10.</td></tr>
      <tr><td>Forgetting the ½ in α, or using log<sub>10</sub></td><td>α = <b>½ ln</b>((1 − ε)/ε). For ε = 0.3: 0.4236 (not 0.8473, not 0.1840).</td></tr>
      <tr><td>Writing (ε/(1 − ε)) upside down</td><td>Right over wrong: (1 − ε)/ε, so α &gt; 0 when ε &lt; 0.5.</td></tr>
      <tr><td>Using labels 0/1</td><td>AdaBoost.M1 needs <b>±1</b>; with 0/1, y·h is never −1 and the update breaks.</td></tr>
      <tr><td>Forgetting to normalise</td><td>Divide by Z<sub>t</sub>; check that the new weights add to 1 and the wrong ones to ½.</td></tr>
      <tr><td>Final answer by majority vote of the stumps</td><td>Use the <b>weighted</b> vote sign(Σ α<sub>t</sub>h<sub>t</sub>). In our example the plain majority happens to agree, but not in general: with α = 0.2, 0.3, 0.9 and votes +1, +1, −1 the majority says +1, yet F = 0.2 + 0.3 − 0.9 = −0.4 → −1.</td></tr>
      <tr><td>Continuing when ε ≥ 0.5</td><td>Stop (or flip a stump learner); α ≤ 0 adds nothing.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Sariyaana vazhi</th></tr>
      <tr><td>ε-ku weights add pannaama thappugal ennuradhu (round 1-ku appuram)</td><td>ε = thappu points-oda <b>weights sum</b>. Round 2: 3 × 1/14 = 0.2143, 3/10 illa.</td></tr>
      <tr><td>α-la ½ marakkuradhu, illa log<sub>10</sub> use pannuradhu</td><td>α = <b>½ ln</b>((1 − ε)/ε). ε = 0.3-ku: 0.4236 (0.8473 illa, 0.1840 illa).</td></tr>
      <tr><td>(ε/(1 − ε)) thalaikeezha ezhudhuradhu</td><td>Sari mela, thappu keezha: (1 − ε)/ε, so ε &lt; 0.5-na α &gt; 0.</td></tr>
      <tr><td>Labels 0/1 use pannuradhu</td><td>AdaBoost.M1-ku <b>±1</b> venum; 0/1-la y·h eppovum −1 aagaadhu, update udaiyum.</td></tr>
      <tr><td>Normalise marakkuradhu</td><td>Z<sub>t</sub>-aal divide pannunga; pudhu weights total 1, thappu points total ½ nu check pannunga.</td></tr>
      <tr><td>Stumps-oda majority vote-a final answer-aa ezhudhuradhu</td><td><b>Weighted</b> vote sign(Σ α<sub>t</sub>h<sub>t</sub>) use pannunga. Namma example-la plain majority-um adhe answer, aana eppovum illa: α = 0.2, 0.3, 0.9, votes +1, +1, −1-na majority +1 sollum, aana F = 0.2 + 0.3 − 0.9 = −0.4 → −1.</td></tr>
      <tr><td>ε ≥ 0.5-la continue pannuradhu</td><td>Nirutthunga (illa stump-a flip pannunga); α ≤ 0 edhuvum add pannaadhu.</td></tr></table>`,
    help: { say: 'Most lost marks come from using counts instead of weights, forgetting the ½ or the natural log, and forgetting to normalise. Always check that the new weights add to 1.',
      steps: [['Wrong: ε₂ as a count.', R`\tfrac{3}{10} = 0.3\ \times`], ['Right: ε₂ as a weight sum.', R`3 \times \tfrac{1}{14} = 0.2143\ \checkmark`], ['Wrong: no ½.', R`\ln\tfrac{7}{3} = 0.8473\ \times`], ['Wrong: log base 10.', R`\tfrac12 \log_{10}\tfrac{7}{3} = 0.1840\ \times`], ['Right.', R`\tfrac12 \ln\tfrac{7}{3} = 0.4236\ \checkmark`]],
      answer: 'ε = weight sum, α = ½ ln((1 − ε)/ε), labels ±1, normalise, weighted vote.',
      tg: { say: 'Perumbaalum marks pogradhu weights-ku badhil counts use pannuradhu, ½ illa natural log marakkuradhu, normalise marakkuradhu-naala. Pudhu weights total 1 nu eppovum check pannunga.',
        steps: ['Thappu: ε₂ count-aa.', 'Sari: ε₂ weight sum-aa.', 'Thappu: ½ illa.', 'Thappu: log base 10.', 'Sari.'],
        answer: 'ε = weight sum, α = ½ ln((1 − ε)/ε), labels ±1, normalise, weighted vote.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python (1)', t: 'AdaBoost from scratch, traced line by line', b: `
    <p>${L2s('The from-scratch code uses numpy only: <code>best_stump</code> tries all 22 stumps (shown on the Run tab), and <code>adaboost</code> runs the rounds. Press <b>Play</b> to follow <code>adaboost(X, y, 3)</code> round by round; the numbers match the worked example exactly.', 'From-scratch code numpy mattum use pannum: <code>best_stump</code> 22 stumps-ayum try pannum (Run tab-la irukku), <code>adaboost</code> rounds-a run pannum. <code>adaboost(X, y, 3)</code>-a round by round follow panna <b>Play</b> press pannunga; numbers worked example-oda sariyaa match aagum.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop body is the five lines of the algorithm. Watch err, alpha and w change: each w after a round is the row "w ÷ Z" of the worked-example tables.',
      steps: [['Before the loop.', R`w = [0.1, \dots, 0.1]`], ['Round 1.', R`err = 0.3,\ alpha = 0.4236,\ w = [\tfrac1{14} \times 6, \tfrac16 \times 3, \tfrac1{14}]`], ['Round 2.', R`err = 0.2143,\ alpha = 0.6496`], ['Round 3.', R`err = 0.1818,\ alpha = 0.7520`], ['predict.', R`\text{sign}(F) = y \text{ for all 10 points}`]],
      answer: 'model = [(0.4236, 2.5, 1), (0.6496, 8.5, 1), (0.7520, 5.5, −1)], training accuracy 1.0.',
      tg: { say: 'Loop body algorithm-oda anju lines dhaan. err, alpha, w maaradha paarunga: ovvoru round-kkum appuram w = worked-example tables-oda "w ÷ Z" row.',
        steps: ['Loop-ku munnaadi.', 'Round 1.', 'Round 2.', 'Round 3.', 'predict.'],
        answer: 'model = [(0.4236, 2.5, 1), (0.6496, 8.5, 1), (0.7520, 5.5, −1)], training accuracy 1.0.' } },
    check: { q: 'In the code, which line makes the weights add up to 1 again?', opts: ['<code>w = w / w.sum()</code>', '<code>w = w * np.exp(-alpha * y * pred)</code>', '<code>w = np.full(len(X), 1 / len(X))</code>'], ans: 0,
      why: 'w.sum() is Z_t; dividing by it normalises. The line before only multiplies (the sum is then Z_t, not 1).', hint: 'Which line divides by Z_t?',
      tg: { q: 'Code-la endha line weights-a thirumba total 1 aakkum?', why: 'w.sum() = Z_t; adhaala divide panna normalise. Munnaadi line multiply mattum pannum (appo sum Z_t, 1 illa).', hint: 'Endha line Z_t-aal divide pannudhu?' } } },

  { k: 'In Python (2)', t: 'scikit-learn: AdaBoostClassifier and staged_score', b: `
    <pre class="cb">from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

stump = DecisionTreeClassifier(max_depth=1)           # the weak learner
${esc(PY_SKVER)}
model = AdaBoostClassifier(estimator=stump, n_estimators=3, random_state=0, **extra)
model.fit(X.reshape(-1, 1), y)                         # sklearn wants a 2-D X
print(model.estimator_weights_ / 2)                    # sklearn stores 2·α → [0.4236 0.6496 0.752]
print(model.predict(X.reshape(-1, 1)))
train_acc = list(model.staged_score(X.reshape(-1, 1), y))   # accuracy after 1, 2, 3 rounds → 0.7, 0.7, 1.0</pre>
    <table class="t"><tr><th>Parameter / attribute</th><th>Meaning</th></tr>
      <tr><td><code>estimator=</code></td><td>The weak learner (named <code>base_estimator</code> before scikit-learn 1.2; that name is removed in 1.4+).</td></tr>
      <tr><td><code>n_estimators</code></td><td>T, the number of rounds (default 50).</td></tr>
      <tr><td><code>learning_rate</code></td><td>Shrinks every α (default 1.0). Smaller values need more rounds but resist noise.</td></tr>
      <tr><td><code>algorithm="SAMME"</code></td><td>Discrete AdaBoost (our algorithm). Default from 1.6; only pass it on older versions (the parameter is removed in 1.8).</td></tr>
      <tr><td><code>estimator_weights_</code></td><td>SAMME stores ln((1 − ε)/ε) = <b>2α</b> (no ½); the final sign is the same.</td></tr>
      <tr><td><code>staged_score(X, y)</code></td><td>Accuracy after 1, 2, …, T rounds: draw it for train and test to choose T.</td></tr></table>`,
    tb: `
    <pre class="cb">from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

stump = DecisionTreeClassifier(max_depth=1)           # weak learner
${esc(PY_SKVER)}
model = AdaBoostClassifier(estimator=stump, n_estimators=3, random_state=0, **extra)
model.fit(X.reshape(-1, 1), y)                         # sklearn-ku 2-D X venum
print(model.estimator_weights_ / 2)                    # sklearn 2·α store pannum → [0.4236 0.6496 0.752]
print(model.predict(X.reshape(-1, 1)))
train_acc = list(model.staged_score(X.reshape(-1, 1), y))   # 1, 2, 3 rounds-ku appuram accuracy → 0.7, 0.7, 1.0</pre>
    <table class="t"><tr><th>Parameter / attribute</th><th>Artham</th></tr>
      <tr><td><code>estimator=</code></td><td>Weak learner (scikit-learn 1.2-ku munnaadi <code>base_estimator</code>; 1.4+-la andha peru remove).</td></tr>
      <tr><td><code>n_estimators</code></td><td>T, rounds ennikkai (default 50).</td></tr>
      <tr><td><code>learning_rate</code></td><td>Ovvoru α-vaiyum surukkum (default 1.0). Chinna value-ku adhiga rounds venum, aana noise-a thaangum.</td></tr>
      <tr><td><code>algorithm="SAMME"</code></td><td>Discrete AdaBoost (namma algorithm). 1.6-la irundhu default; pazhaya versions-la mattum kudunga (1.8-la parameter remove).</td></tr>
      <tr><td><code>estimator_weights_</code></td><td>SAMME ln((1 − ε)/ε) = <b>2α</b> store pannum (½ illa); final sign adhe.</td></tr>
      <tr><td><code>staged_score(X, y)</code></td><td>1, 2, …, T rounds-ku appuram accuracy: train, test rendukkum varaindhu T choose pannunga.</td></tr></table>`,
    help: { say: 'scikit-learn does the same rounds. With the same data it finds the same three stumps; its weights are 2α because SAMME leaves out the ½, which changes no sign.',
      steps: [['Stored weights.', R`2\alpha = 0.8473,\ 1.2993,\ 1.5041`], ['Halved.', R`0.4236,\ 0.6496,\ 0.7520`], ['Multiplying all α by 2 does not change the sign of the vote.', R`\text{sign}(2F) = \text{sign}(F)`], ['staged_score on the 10 points.', R`0.7,\ 0.7,\ 1.0`]],
      answer: 'Same stumps (2.5, 8.5, 5.5), α = estimator_weights_ / 2, training accuracy 0.7 → 0.7 → 1.0.',
      tg: { say: 'scikit-learn adhe rounds-a pannum. Adhe data-la adhe moonu stumps kandupidikkum; SAMME ½-a vidradhaala adhoda weights 2α, endha sign-um maaradhu.',
        steps: ['Store aana weights.', 'Paadhi.', 'Ella α-vaiyum 2-aal multiply panna vote sign maaradhu.', '10 points-la staged_score.'],
        answer: 'Adhe stumps (2.5, 8.5, 5.5), α = estimator_weights_ / 2, training accuracy 0.7 → 0.7 → 1.0.' } },
    check: { q: 'scikit-learn (SAMME) reports estimator_weights_ = 0.8473 for the first stump. What is α in our ½ ln formula?', opts: ['0.4236', '0.8473', '1.6946'], ans: 0,
      why: 'SAMME stores ln((1 − ε)/ε) without the ½, so α = 0.8473 / 2 = 0.4236. The predictions are identical.', hint: 'Which factor does SAMME leave out?',
      tg: { q: 'scikit-learn (SAMME) first stump-ku estimator_weights_ = 0.8473 nu sollum. Namma ½ ln formula-la α enna?', why: 'SAMME ½ illaama ln((1 − ε)/ε) store pannum, so α = 0.8473 / 2 = 0.4236. Predictions same.', hint: 'SAMME endha factor-a vidudhu?' } } },
];

/* ---------- Maths lab ---------- */
/* label-noise lab data: 60 points x = 0 … 59, clean label +1 on [0,10), [20,30), [40,50); a fixed shuffled order decides which labels flip */
const NX = Array.from({ length: 60 }, (_, i) => i);
const cleanY = x => (Math.floor(x) % 20) < 10 ? 1 : -1;
const NYC = NX.map(cleanY);
const NORDER = (() => { let s = 12345; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; const a = NX.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const TESTX = NX.map(x => x + 0.25);   // 60 new points, never on a stump threshold
const noiseRun = (p, T_) => {
  const k = Math.round(p * NX.length), flip = new Set(NORDER.slice(0, k)), Y = NYC.map((y, i) => flip.has(i) ? -y : y);
  const R_ = adaRun(NX, Y, T_);
  const Ft = TESTX.map(() => 0), curve = [];
  R_.forEach(r => { TESTX.forEach((x, i) => { Ft[i] += r.alpha * hOf(r.v, r.s, x); }); curve.push({ t: r.t, train: 1 - r.Herr / NX.length, test: TESTX.filter((x, i) => sg(Ft[i]) === cleanY(x)).length / TESTX.length }); });
  const last = R_[R_.length - 1], wF = last ? last.wN : NX.map(() => 1 / NX.length);
  const share = sum([...flip].map(i => wF[i]));
  return { k, flip, curve, last: curve[curve.length - 1] || { train: 0, test: 0 }, share, rounds: R_.length };
};

const MATHLAB = [
  { t: 'ε → α: how much say does a stump get?', tag: 'Learner weight',
    intro: { word: 'Learner weight α', plain: 'α turns the weighted error of a stump into its voting power. Few mistakes → a loud voice; as many mistakes as a coin → silence; more mistakes than a coin → a negative voice (do the opposite).',
      maths: `${T(R`\alpha(\varepsilon) = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon}`)}: decreasing, ${T(R`\alpha(0.5) = 0`)}, symmetric: ${T(R`\alpha(1-\varepsilon) = -\alpha(\varepsilon)`)}. Wrong points are multiplied by ${T(R`e^{\alpha} = \sqrt{(1-\varepsilon)/\varepsilon}`)}.`,
      ml: 'AdaBoost.M1 keeps only learners with ε < 0.5. In scikit-learn, learning_rate multiplies every α (shrinkage), making each round take a smaller step.',
      eg: 'ε = 0.3 → α = 0.4236, wrong points ×1.5275, right points ×0.6547; ε = 0.1 → α = 1.0986.',
      tg: { plain: 'α oru stump-oda weighted error-a adhoda voting power-aa maathum. Kammi thappu → sathamaana kural; coin alavu thappu → amaidhi; coin-a vida adhiga thappu → negative kural (opposite-aa pannu).',
        maths: `${T(R`\alpha(\varepsilon) = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon}`)}: kurayura function, ${T(R`\alpha(0.5) = 0`)}, symmetric: ${T(R`\alpha(1-\varepsilon) = -\alpha(\varepsilon)`)}. Thappu points ${T(R`e^{\alpha} = \sqrt{(1-\varepsilon)/\varepsilon}`)}-aal multiply aagum.`,
        ml: 'AdaBoost.M1 ε < 0.5 learners-a mattum vechukkum. scikit-learn-la learning_rate ovvoru α-vaiyum multiply pannum (shrinkage), ovvoru round-um chinna step edukkum.',
        eg: 'ε = 0.3 → α = 0.4236, thappu points ×1.5275, sari points ×0.6547; ε = 0.1 → α = 1.0986.' } },
    say: 'Move <b>ε</b>. The blue curve is α(ε), the dashed curve is Z = 2√(ε(1 − ε)) (how much the weights shrink before normalising). The verdict says whether this stump is worth adding; the working shows α and the two multipliers. Then take the tour.',
    say_tg: '<b>ε</b>-a nagatthunga. Blue curve α(ε), dashed curve Z = 2√(ε(1 − ε)) (normalise-ku munnaadi weights evlo surungudhu). Indha stump-a add panna worth-aa nu verdict sollum; working α-vum rendu multipliers-um kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ε < 0.3: a strong weak learner, big say', 'ε < 0.3: strong-aana weak learner, periya say')}</span><span class="z-mid">⚠ ${L2('0.3 ≤ ε < 0.5: useful but small say', '0.3 ≤ ε < 0.5: useful, aana chinna say')}</span><span class="z-bad">❌ ${L2('ε ≥ 0.5: no better than a coin, α ≤ 0, stop', 'ε ≥ 0.5: coin-a vida better illa, α ≤ 0, nirutthu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when ε changes (impact table)', 'ε maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.3, color: '#0f766e', label: '✅' }, { x1: 0.3, x2: 0.5, color: '#d97706', label: '⚠' }, { x1: 0.5, x2: 1, color: '#c9403a', label: '❌' }];
      const FN = [{ f: e => e > 0 && e < 1 ? alphaOf(e) : NaN, color: '#2e44b8', width: 3, label: 'α = ½ ln((1−ε)/ε)' }, { f: e => 2 * Math.sqrt(Math.max(0, e * (1 - e))), color: '#0f766e', dash: true, label: 'Z = 2√(ε(1−ε))' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [-2.5, 2.5], xlabel: 'ε (weighted error)', ylabel: 'α (say of the stump)', fns: FN, bands: BANDS });
      let e = 0.3;
      const ROWS = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
      const go = () => {
        const a = alphaOf(e), z = zoneEps(e), up = Math.exp(a), dn = Math.exp(-a), Z = 2 * Math.sqrt(e * (1 - e));
        pl.draw({ points: [{ x: e, y: a, label: `α = ${f4(a)}` }, { x: e, y: Z, color: '#0f766e', label: `Z = ${f4(Z)}`, left: true }], vlines: [{ x: e, label: `ε = ${f2(e)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>ε = ${f2(e)}</b>: α = ${f4(a)}. A clearly better-than-coin stump: it gets a big say and the weights of its mistakes grow ${f2(up)}×.`, `✅ <b>ε = ${f2(e)}</b>: α = ${f4(a)}. Coin-a vida thelivaa better stump: periya say, adhoda thappugal weights ${f2(up)}× valarum.`)
          : z === 'mid' ? L2(`⚠ <b>ε = ${f2(e)}</b>: α = ${f4(a)} is small. It still helps (Z = ${f4(Z)} &lt; 1), but many such rounds are needed.`, `⚠ <b>ε = ${f2(e)}</b>: α = ${f4(a)} chinnadhu. Innum udhavum (Z = ${f4(Z)} &lt; 1), aana idhu maadhiri niraiya rounds venum.`)
          : e < 0.505 ? L2(`❌ <b>ε = ${f2(e)}</b>: α = ${f4(a)} ≈ 0. A coin toss adds nothing and the weights do not change: AdaBoost.M1 stops.`, `❌ <b>ε = ${f2(e)}</b>: α = ${f4(a)} ≈ 0. Coin toss edhuvum add pannaadhu, weights maaradhu: AdaBoost.M1 nikkum.`)
          : L2(`❌ <b>ε = ${f2(e)}</b>: α = ${f4(a)} &lt; 0, worse than a coin. Flip the stump: its error becomes ${f2(1 - e)} and α = ${f4(-a)}. M1 stops instead of using a negative α.`, `❌ <b>ε = ${f2(e)}</b>: α = ${f4(a)} &lt; 0, coin-a vida mosam. Stump-a flip pannunga: error ${f2(1 - e)}, α = ${f4(-a)}. M1 negative α use pannaama nikkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">α = ${f4(a)}</div>${tex(`\\alpha = \\tfrac12 \\ln\\frac{1 - ${f2(e)}}{${f2(e)}} = \\tfrac12 \\ln ${f4((1 - e) / e)} = ${f4(a)}`)}${tex(`\\text{wrong} \\times e^{\\alpha} = ${f4(up)},\\quad \\text{right} \\times e^{-\\alpha} = ${f4(dn)}`)}${tex(`Z = ${f2(1 - e)}(${f4(dn)}) + ${f2(e)}(${f4(up)}) = ${f4(Z)}`)}${tex(`\\text{shortcut: wrong} \\div ${f2(2 * e)},\\ \\text{right} \\div ${f2(2 * (1 - e))}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ε</th><th>α</th><th>e<sup>α</sup> (${L2('wrong', 'thappu')})</th><th>e<sup>−α</sup> (${L2('right', 'sari')})</th><th>Z</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${Math.abs(r - e) < 0.005 ? 'cur' : ''}"><td>${f2(r)}</td><td>${f4(alphaOf(r))}</td><td>${f4(Math.exp(alphaOf(r)))}</td><td>${f4(Math.exp(-alphaOf(r)))}</td><td>${f4(2 * Math.sqrt(r * (1 - r)))}</td><td>${ZI[zoneEps(r)]}</td></tr>`).join('')}<tr class="cur"><td>${f2(e)}</td><td>${f4(a)}</td><td>${f4(up)}</td><td>${f4(dn)}</td><td>${f4(Z)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'ε', min: 0.01, max: 0.99, step: 0.01, value: e, fmt: v => f2(v), onInput: v => { e = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · ε = 0.5 → α = 0.</b> A coin toss: the odds (1 − ε)/ε = 1 and ln 1 = 0. Z = 1, nothing changes.', '<b>1 · ε = 0.5 → α = 0.</b> Coin toss: odds (1 − ε)/ε = 1, ln 1 = 0. Z = 1, edhuvum maaradhu.'), tex: R`\alpha(0.5) = \tfrac12 \ln 1 = 0`, draw: { points: [{ x: 0.5, y: 0, label: 'α = 0' }, { x: 0.5, y: 1, color: '#0f766e', label: 'Z = 1', left: true }] } },
        { t: L2('<b>2 · Our three rounds.</b> ε = 0.3, 0.2143, 0.1818 give α = 0.4236, 0.6496, 0.7520: each later stump has a smaller error on its own weights and a bigger say.', '<b>2 · Namma moonu rounds.</b> ε = 0.3, 0.2143, 0.1818 → α = 0.4236, 0.6496, 0.7520: ovvoru adutha stump-kkum adhoda weights-la chinna error, periya say.'), tex: R`\alpha_1 < \alpha_2 < \alpha_3`, draw: { points: RUN.map(r => ({ x: r.err, y: r.alpha, label: `α${r.t} = ${f4(r.alpha)}` })) } },
        { t: L2('<b>3 · ε → 0.</b> α shoots up to infinity: a perfect stump would decide alone. In code, cap ε at about 1e-10 to avoid dividing by zero.', '<b>3 · ε → 0.</b> α infinity-ku pogum: perfect stump thaniyaa decide pannum. Code-la 0-aal divide aagaama ε-a 1e-10 alavula cap pannunga.'), tex: R`\varepsilon = 0.01 \Rightarrow \alpha = \tfrac12 \ln 99 = 2.2976`, draw: { points: [{ x: 0.01, y: 2.2976, label: '2.30' }, { x: 0.05, y: 1.4722, label: '1.47' }] } },
        { t: L2('<b>4 · Symmetry.</b> ε = 0.7 gives α = −0.4236, the mirror of ε = 0.3. A stump that is wrong 70% of the time is right 70% of the time when flipped.', '<b>4 · Symmetry.</b> ε = 0.7 → α = −0.4236, ε = 0.3-oda mirror. 70% thappu pannura stump-a flip panna 70% sari.'), tex: R`\alpha(1-\varepsilon) = -\alpha(\varepsilon)`, draw: { points: [{ x: 0.3, y: 0.4236, label: '+0.4236' }, { x: 0.7, y: -0.4236, label: '−0.4236', left: true }] } },
        { t: L2('<b>5 · Z is always ≤ 1</b> and largest (= 1) at ε = 0.5. The further ε is from 0.5, the more each round shrinks the training-error bound.', '<b>5 · Z eppovum ≤ 1</b>, ε = 0.5-la maximum (= 1). ε 0.5-la irundhu evlo dhooramo, ovvoru round-um training-error bound-a avlo surukkum.'), tex: R`Z = 2\sqrt{\varepsilon(1-\varepsilon)} \le 1`, draw: { points: [{ x: 0.3, y: 0.9165, color: '#0f766e', label: '0.9165' }, { x: 0.1, y: 0.6, color: '#0f766e', label: '0.6' }] } },
      ], { title: L2('How α behaves on this graph', 'α indha graph-la epdi nadakkudhu'), onEnd: go });
    } },

  { t: 'Weight bubbles, round by round', tag: 'Worked example',
    intro: { word: 'Sample weights (the distribution D_t)', plain: 'Every point carries a weight. AdaBoost grows the weights of the points the last stump got wrong and shrinks the others, so the next stump is chosen to please the heavy points.',
      maths: `${T(R`w_i^{(t+1)} = w_i^{(t)} e^{-\alpha_t y_i h_t(x_i)} / Z_t`)}; the stump of round ${T('t')} minimises ${T(R`\varepsilon_t = \sum_{h_t(x_i) \ne y_i} w_i^{(t)}`)}.`,
      ml: 'This is the "adaptive" part of AdaBoost. Learners that cannot take weights can be trained on a weighted resample of the data instead.',
      eg: 'Before round 2 the points 6, 7, 8 weigh 1/6 each and the rest 1/14; stump x < 2.5 now has error exactly 0.5, stump x < 8.5 has 0.2143.',
      tg: { plain: 'Ovvoru point-um oru weight vechirukkum. Kadaisi stump thappu panna points-oda weights-a AdaBoost valarthi, mathadha surukkum, so adutha stump heavy points-a sandhosha paduthura maadhiri choose aagum.',
        maths: `${T(R`w_i^{(t+1)} = w_i^{(t)} e^{-\alpha_t y_i h_t(x_i)} / Z_t`)}; round ${T('t')}-oda stump ${T(R`\varepsilon_t = \sum_{h_t(x_i) \ne y_i} w_i^{(t)}`)}-a minimum aakkum.`,
        ml: 'Idhu dhaan AdaBoost-oda "adaptive" part. Weights eduthukka mudiyaadha learners-a data-voda weighted resample-la train pannalaam.',
        eg: 'Round 2-ku munnaadi 6, 7, 8 ovvonnum 1/6, mathadhu 1/14; stump x < 2.5-ku ippo error sariyaa 0.5, stump x < 8.5-ku 0.2143.' } },
    say: 'Pick a round. The bubbles show the weights <b>before</b> that round (bigger = heavier); the purple line is the stump AdaBoost chooses, red rings are its mistakes. Move <b>v</b> and the sign buttons to try your own stump on the same weights: you can never beat AdaBoost\'s choice.',
    say_tg: 'Oru round choose pannunga. Bubbles andha round-ku <b>munnaadi</b> weights kaattum (periyadhu = heavy); purple line AdaBoost choose pannura stump, red rings adhoda thappugal. Adhe weights-la unga own stump try panna <b>v</b>-yum sign buttons-um nagatthunga: AdaBoost choice-a beat panna mudiyaadhu.',
    widget(el){
      el.innerHTML = `<div class="chips">${[1, 2, 3, 4].map(t => `<button data-r="${t}">${t < 4 ? L2('Round ' + t, 'Round ' + t) : L2('After round 3', 'Round 3-ku appuram')}</button>`).join('')}</div><div class="chips">${[1, -1].map(s => `<button data-s="${s}">${L2(s > 0 ? 'your stump: left side +1' : 'your stump: left side −1', s > 0 ? 'unga stump: left side +1' : 'unga stump: left side −1')}</button>`).join('')}</div><div class="bubhost"></div><div class="mlgrid"><div><div class="sl"></div><div class="zv"></div></div><div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('ε < 0.3: strong round', 'ε < 0.3: strong round')}</span><span class="z-mid">⚠ ${L2('0.3 ≤ ε < 0.5: weak but useful', '0.3 ≤ ε < 0.5: weak, aana useful')}</span><span class="z-bad">❌ ${L2('ε ≥ 0.5: useless on these weights', 'ε ≥ 0.5: indha weights-la useless')}</span></div><div class="outlab">${L2('All three rounds (impact table)', 'Moonu rounds-um (impact table)')}</div><div class="imp"></div>`;
      let rd = 1, uv = 2.5, us = 1;
      const go = () => {
        el.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === rd));
        el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === us));
        const imp = `<table class="impact"><tr><th>t</th><th>${L2('stump', 'stump')}</th><th>${L2('mistakes', 'thappugal')}</th><th>ε</th><th>α</th><th>Z</th><th>${L2('bound ∏Z', 'bound ∏Z')}</th><th>${L2('errors of H', 'H errors')}</th><th>zone</th></tr>${RUN.map((r, i) => `<tr class="${r.t === rd ? 'cur' : ''}"><td>${r.t}</td><td>${stumpTxt(r.v, r.s)}</td><td>x = ${r.mis.join(', ')}</td><td>${f4(r.err)}</td><td>${f4(r.alpha)}</td><td>${f4(r.Z)}</td><td>${f4(BOUND[i + 1])}</td><td>${r.Herr}</td><td>${ZI[zoneEps(r.err)]}</td></tr>`).join('')}</table>`;
        el.querySelector('.imp').innerHTML = imp;
        if (rd === 4){
          const F = RUN[2].F;
          el.querySelector('.bubhost').innerHTML = bubbles(WT[3], { fr: FRAC[3] });
          el.querySelector('.zv').innerHTML = `<div class="zverdict z-ok">${L2('✅ After 3 rounds every margin y·F is positive: 0 training errors. The final weights are largest where the margin is smallest (x = 0, 1, 2, 9).', '✅ 3 rounds-ku appuram ovvoru margin y·F-um positive: 0 training errors. Margin chinnadhaa irukura idathula (x = 0, 1, 2, 9) final weights periyadhu.')}</div>`;
          el.querySelector('.mlwork').innerHTML = `<div class="mlbig">H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃)</div>${tex(`F = [${F.map(f3).join(',\\ ')}]`)}${tex(`y \\cdot F = [${F.map((f, i) => f3(f * YS[i])).join(',\\ ')}]`)}`;
          return;
        }
        const r = RUN[rd - 1], w = r.w;
        let ue = 0; const um = [];
        XS.forEach((x, i) => { if (hOf(uv, us, x) !== YS[i]){ ue += w[i]; um.push(i); } });
        el.querySelector('.bubhost').innerHTML = bubbles(w, { v: r.v, s: r.s, mis: r.mis, fr: FRAC[rd - 1], label: `h${rd}: v = ${r.v}` }) + `<p class="stepinfo" style="text-align:center">${L2(`Your stump v = ${uv}, left side ${pm(us)}: wrong at x = ${um.join(', ') || 'none'}.`, `Unga stump v = ${uv}, left side ${pm(us)}: x = ${um.join(', ') || 'onnum illa'}-la thappu.`)}</p>`;
        const z = zoneEps(ue), best = Math.abs(ue - r.err) < 1e-9;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${best ? L2(`${ZI[z]} Your stump has ε = ${f4(ue)}: the same as AdaBoost's choice (the minimum).`, `${ZI[z]} Unga stump-ku ε = ${f4(ue)}: AdaBoost choice-oda same (minimum).`) : L2(`${ZI[z]} Your stump has ε = ${f4(ue)}, AdaBoost's choice has ${f4(r.err)}. ${ue >= 0.5 ? 'On these weights your stump is no better than a coin.' : 'Yours is weaker, so it would get a smaller α.'}`, `${ZI[z]} Unga stump ε = ${f4(ue)}, AdaBoost choice ${f4(r.err)}. ${ue >= 0.5 ? 'Indha weights-la unga stump coin-a vida better illa.' : 'Unga stump weak, so chinna α kidaikkum.'}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('Round', 'Round')} ${rd}: ε = ${f4(r.err)}, α = ${f4(r.alpha)}</div>${tex(`\\varepsilon_${rd} = ${r.mis.map(i => f4(w[i])).join(' + ')} = ${f4(r.err)}`)}${tex(`\\alpha_${rd} = \\tfrac12 \\ln\\frac{${f4(1 - r.err)}}{${f4(r.err)}} = ${f4(r.alpha)}`)}${tex(`\\text{wrong} \\div ${f4(2 * r.err)},\\quad \\text{right} \\div ${f4(2 * (1 - r.err))},\\quad Z_${rd} = ${f4(r.Z)}`)}<p class="stepinfo">${L2('New weights:', 'Pudhu weights:')} ${FRAC[rd].join(', ')}</p>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('your v', 'unga v'), min: -0.5, max: 9.5, step: 1, value: uv, fmt: v => String(v), onInput: v => { uv = v; go(); } });
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rd = +b.dataset.r; go(); });
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { us = +b.dataset.s; go(); });
      go();
    } },

  { t: 'The training-error bound over the rounds', tag: 'Theory',
    intro: { word: 'Training-error bound', plain: 'A guarantee: the fraction of training points AdaBoost gets wrong can never be more than the product of the Z values. If every round is even a little better than a coin, that product falls towards zero fast.',
      maths: `${T(R`\text{err} \le \prod_t 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \le e^{-2\sum_t \gamma_t^2}`)}, ${T(R`\gamma_t = 0.5 - \varepsilon_t`)}. With the same ε every round: ${T(R`(2\sqrt{\varepsilon(1-\varepsilon)})^T`)}.`,
      ml: 'This is the theorem that made boosting famous: weak learnability implies strong learnability. It only speaks about training error; test error must still be checked with a validation set.',
      eg: 'Our 3 rounds: 0.9165 → 0.7521 → 0.5802. With ε = 0.3 every round and N = 10, after 27 rounds the bound is below 1/10, so the training error must be 0.',
      tg: { plain: 'Oru guarantee: AdaBoost thappu pannura training points fraction Z values-oda product-a vida adhigam aagave aagaadhu. Ovvoru round-um coin-a vida konjam better-aa irundhaale, andha product vegamaa zero pakkam pogum.',
        maths: `${T(R`\text{err} \le \prod_t 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \le e^{-2\sum_t \gamma_t^2}`)}, ${T(R`\gamma_t = 0.5 - \varepsilon_t`)}. Ovvoru round-um same ε-na: ${T(R`(2\sqrt{\varepsilon(1-\varepsilon)})^T`)}.`,
        ml: 'Boosting-a famous aakkuna theorem idhu: weak learnability → strong learnability. Idhu training error pathi mattum dhaan sollum; test error-a validation set-la check pannanum.',
        eg: 'Namma 3 rounds: 0.9165 → 0.7521 → 0.5802. Ovvoru round-um ε = 0.3, N = 10-na, 27 rounds-ku appuram bound 1/10-ku keezha, so training error kattaayam 0.' } },
    say: 'Move <b>ε</b> (the weighted error of every round) and <b>N</b> (training points). Blue: the bound (2√(ε(1 − ε)))<sup>T</sup>; dashed: the looser e<sup>−2γ²T</sup>. Below the line 1/N the training error must be exactly 0. Dots: our worked example.',
    say_tg: '<b>ε</b> (ovvoru round-oda weighted error), <b>N</b> (training points) nagatthunga. Blue: bound (2√(ε(1 − ε)))<sup>T</sup>; dashed: loose-aana e<sup>−2γ²T</sup>. 1/N line-ku keezha training error sariyaa 0 aaganum. Dots: namma worked example.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('bound below 1/N within 60 rounds: training error guaranteed 0', '60 rounds-kulla bound 1/N-ku keezha: training error 0 guarantee')}</span><span class="z-mid">⚠ ${L2('bound falls, but needs more than 60 rounds', 'bound kurayum, aana 60-ku mela rounds venum')}</span><span class="z-bad">❌ ${L2('ε ≥ 0.5: Z = 1 or more, no guarantee at all', 'ε ≥ 0.5: Z = 1 illa adhigam, guarantee-e illa')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Rounds needed for different ε (impact table)', 'Vera vera ε-ku thevaiyaana rounds (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 60], y: [0, 1.05], xlabel: 'T (rounds)', ylabel: 'bound on training error' });
      let e = 0.3, N = 10;
      const need = (ee, n) => { const Z = 2 * Math.sqrt(ee * (1 - ee)); return Z >= 1 ? Infinity : Math.floor(Math.log(n) / -Math.log(Z)) + 1; };
      const ROWS = [0.1, 0.2, 0.3, 0.4, 0.45, 0.49, 0.5];
      const go = () => {
        const Z = 2 * Math.sqrt(e * (1 - e)), g = 0.5 - e, Tn = need(e, N), z = e >= 0.5 ? 'bad' : Tn <= 60 ? 'ok' : 'mid';
        pl.draw({ fns: [{ f: t => Math.pow(Z, t), color: '#2e44b8', width: 3, label: `bound, Z = ${f4(Z)}` }, { f: t => Math.exp(-2 * g * g * t), color: '#6d4bc2', dash: true, label: 'e^(−2γ²T)' }],
          hbands: [{ y1: 0, y2: 1 / N, color: '#0f766e', label: '✅' }, { y1: 1 / N, y2: 1.05, color: '#d97706', op: 0.06 }], hlines: [{ y: 1 / N, label: `1/N = ${f3(1 / N)}`, color: '#0f766e' }],
          points: BOUND.slice(1).map((b, i) => ({ x: i + 1, y: b, color: '#c9403a', r: 5 })).concat(Number.isFinite(Tn) && Tn <= 60 ? [{ x: Tn, y: Math.pow(Z, Tn), label: `T = ${Tn}` }] : []) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ With ε = ${f2(e)} every round, after <b>T = ${Tn}</b> rounds the bound is ${f4(Math.pow(Z, Tn))} &lt; 1/${N}: no training point can be wrong.`, `✅ Ovvoru round-um ε = ${f2(e)}-na, <b>T = ${Tn}</b> rounds-ku appuram bound ${f4(Math.pow(Z, Tn))} &lt; 1/${N}: endha training point-um thappaa irukka mudiyaadhu.`)
          : z === 'mid' ? L2(`⚠ ε = ${f2(e)} is close to 0.5: Z = ${f4(Z)}, so ${Tn} rounds are needed to push the bound below 1/${N}.`, `⚠ ε = ${f2(e)} 0.5 pakkathula: Z = ${f4(Z)}, so bound-a 1/${N}-ku keezha thalla ${Tn} rounds venum.`)
          : L2(`❌ ε = ${f2(e)}: Z = ${f4(Z)} is not below 1, the bound never falls. A learner must beat a coin on the weighted data.`, `❌ ε = ${f2(e)}: Z = ${f4(Z)} 1-ku keezha illa, bound kurayave kurayaadhu. Learner weighted data-la coin-a beat pannanum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">Z = ${f4(Z)} · γ = ${f3(g)}</div>${tex(`Z = 2\\sqrt{${f2(e)} \\times ${f2(1 - e)}} = ${f4(Z)}`)}${tex(`\\text{bound after 10 rounds} = ${f4(Z)}^{10} = ${f4(Math.pow(Z, 10))}`)}${Number.isFinite(Tn) ? tex(`T > \\frac{\\ln ${N}}{-\\ln ${f4(Z)}} = ${f2(Math.log(N) / -Math.log(Z))} \\Rightarrow T = ${Tn}`) : ''}<p class="stepinfo">${L2('Red dots: our example, 0.9165, 0.7521, 0.5802 (real errors 3, 3, 0 of 10).', 'Red dots: namma example, 0.9165, 0.7521, 0.5802 (real errors 10-la 3, 3, 0).')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ε</th><th>γ</th><th>Z</th><th>${L2('bound, T = 10', 'bound, T = 10')}</th><th>${L2(`rounds for &lt; 1/${N}`, `&lt; 1/${N}-ku rounds`)}</th><th>zone</th></tr>${ROWS.map(r => { const Zr = 2 * Math.sqrt(r * (1 - r)), n = need(r, N); return `<tr class="${Math.abs(r - e) < 0.005 ? 'cur' : ''}"><td>${f2(r)}</td><td>${f2(0.5 - r)}</td><td>${f4(Zr)}</td><td>${f4(Math.pow(Zr, 10))}</td><td>${Number.isFinite(n) ? n : '∞'}</td><td>${r >= 0.5 ? '❌' : n <= 60 ? '✅' : '⚠'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'ε', min: 0.05, max: 0.55, step: 0.01, value: e, fmt: v => f2(v), onInput: v => { e = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'N', min: 10, max: 1000, step: 10, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Our example.</b> Three Z values multiply to 0.5802. The real training error (0 after round 3) is far below: the bound is only a ceiling.', '<b>1 · Namma example.</b> Moonu Z values multiply aagi 0.5802. Real training error (round 3-ku appuram 0) romba keezha: bound oru ceiling mattum.'), tex: R`0.9165 \times 0.8207 \times 0.7714 = 0.5802`, draw: { fns: [], hbands: [], hlines: [], points: BOUND.slice(1).map((b, i) => ({ x: i + 1, y: b, color: '#c9403a', label: f4(b) })) } },
        { t: L2('<b>2 · Same ε = 0.3 every round.</b> Z = 0.9165, and 0.9165^T falls exponentially.', '<b>2 · Ovvoru round-um ε = 0.3.</b> Z = 0.9165, 0.9165^T exponential-aa kurayum.'), tex: R`0.9165^{10} = 0.4182,\quad 0.9165^{26} = 0.1037,\quad 0.9165^{27} = 0.0950`, draw: { fns: [{ f: t => Math.pow(0.9165, t), color: '#2e44b8', width: 3 }], hlines: [{ y: 0.1, label: '1/10' }], points: [{ x: 27, y: 0.0950, label: 'T = 27' }] } },
        { t: L2('<b>3 · Below 1/N means zero errors.</b> The training error is a multiple of 1/N (0, 1/N, 2/N, …). A number below 1/N can only be 0.', '<b>3 · 1/N-ku keezha na zero errors.</b> Training error 1/N-oda multiple (0, 1/N, 2/N, …). 1/N-ku keezha irukura number 0 mattum dhaan.'), tex: R`\text{err} < \tfrac{1}{N} \Rightarrow \text{err} = 0`, draw: { hbands: [{ y1: 0, y2: 0.1, color: '#0f766e', label: '✅' }] } },
        { t: L2('<b>4 · Weak learners near 0.5.</b> ε = 0.45 gives Z = 0.995: hundreds of rounds are needed. The edge γ = 0.5 − ε is what drives boosting.', '<b>4 · 0.5 pakkathula weak learners.</b> ε = 0.45 → Z = 0.995: nooru kanakkula rounds venum. Edge γ = 0.5 − ε dhaan boosting-a thallum.'), tex: R`e^{-2\gamma^2 T},\ \gamma = 0.05 \Rightarrow T \approx \tfrac{\ln 10}{0.005} = 461`, draw: { fns: [{ f: t => Math.pow(0.995, t), color: '#2e44b8', width: 3 }, { f: t => Math.exp(-2 * 0.0025 * t), color: '#6d4bc2', dash: true }], points: [] } },
      ], { title: L2('How the bound falls on this graph', 'Bound indha graph-la epdi kurayudhu'), onEnd: go });
    } },

  { t: 'Label noise: AdaBoost chases the outliers', tag: 'Noise sensitivity',
    intro: { word: 'Label noise', plain: 'Some training labels are simply wrong (a typing mistake, a confused doctor). AdaBoost keeps raising the weight of points it gets wrong, and a wrongly labelled point is always "wrong", so it ends up holding a big share of all the weight.',
      maths: `${T(R`w_i \propto e^{-y_i F(x_i)}`)}: a point with a persistently negative margin gets an exponentially growing weight. Training accuracy on noisy labels can reach 100% while accuracy on the <b>true</b> labels drops.`,
      ml: 'Defences: early stopping (choose T with staged_score on validation data), learning_rate &lt; 1, cleaning labels, or a robust loss (gradient boosting with log-loss, Topic 32).',
      eg: '60 points with 3 blocks of +1. Flip 10% of the labels and run 100 rounds: training accuracy reaches 1.0, but accuracy on the true labels falls to 0.90 (it was 0.967 after 5 rounds). With 20% flipped, the flipped points hold about 40% of the final weight.',
      tg: { plain: 'Sila training labels thappaave irukkum (typing thappu, kuzhambiya doctor). AdaBoost thappaa pannura points-oda weight-a yetthikitte irukkum; thappu label point eppovum "thappu", so mottha weight-la periya pangu adhukku poidum.',
        maths: `${T(R`w_i \propto e^{-y_i F(x_i)}`)}: eppovum negative margin irukura point-ku exponential-aa valarum weight. Noisy labels-la training accuracy 100% aagalaam, aana <b>unmai</b> labels-la accuracy kurayum.`,
        ml: 'Theervugal: early stopping (validation data-la staged_score vechu T choose), learning_rate &lt; 1, labels clean pannuradhu, illa robust loss (log-loss-oda gradient boosting, Topic 32).',
        eg: '+1 moonu blocks irukura 60 points. 10% labels flip panni 100 rounds run pannunga: training accuracy 1.0 aagum, aana unmai labels-la accuracy 0.90-ku kurayum (5 rounds-la 0.967 irundhudhu). 20% flip-na, flip points final weight-la kittatthatta 40% vechirukkum.' } },
    say: 'Move <b>noise</b> (fraction of labels flipped) and <b>T</b> (rounds). Blue: training accuracy on the noisy labels; green: accuracy on 60 new points (x + 0.25) with the <b>true</b> labels. The verdict reports how much of the final weight sits on the flipped points.',
    say_tg: '<b>noise</b> (flip aana labels fraction), <b>T</b> (rounds) nagatthunga. Blue: noisy labels-la training accuracy; green: <b>unmai</b> labels irukura 60 pudhu points-la (x + 0.25) accuracy. Final weight-la evlo flip aana points mela irukku nu verdict sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('noise ≤ 5%: boosting is fine', 'noise ≤ 5%: boosting paravaa illa')}</span><span class="z-mid">⚠ ${L2('5% to 15%: stop early, tune T', '5%–15%: seekiram nirutthunga, T tune pannunga')}</span><span class="z-bad">❌ ${L2('above 15%: AdaBoost memorises the noise', '15%-ku mela: AdaBoost noise-a manappaadam pannum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Noise levels at the current T (impact table)', 'Ippo irukura T-la noise levels (impact table)')}</div><div class="imp"></div>`;
      let p = 0.1, Tn = 60;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 100], y: [0.4, 1.02], xlabel: 'round t', ylabel: 'accuracy' });
      const zoneN = q => q <= 0.05 + 1e-9 ? 'ok' : q <= 0.15 + 1e-9 ? 'mid' : 'bad';
      const ROWS = [0, 0.05, 0.1, 0.15, 0.2, 0.3];
      const go = () => {
        const r = noiseRun(p, Tn), c = r.curve, z = zoneN(p);
        const segs = c.slice(1).flatMap((q, i) => [{ x1: c[i].t, y1: c[i].train, x2: q.t, y2: q.train, color: '#2e44b8', width: 2.5 }, { x1: c[i].t, y1: c[i].test, x2: q.t, y2: q.test, color: '#0f766e', width: 2.5 }]);
        const bestT = c.reduce((b, q) => q.test > b.test + 1e-12 ? q : b, c[0] || { t: 0, test: 0 });
        pl.draw({ x: [0, Math.max(10, Tn)], segs, points: c.length ? [{ x: r.last.t || c[c.length - 1].t, y: r.last.train, color: '#2e44b8', label: `train ${f2(r.last.train)}`, left: true }, { x: c[c.length - 1].t, y: r.last.test, color: '#0f766e', label: `true ${f2(r.last.test)}`, left: true }, { x: bestT.t, y: bestT.test, color: '#d97706', r: 5, label: `best t = ${bestT.t}` }] : [], vlines: [] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ${r.k} of 60 labels flipped. After ${r.rounds} rounds: train ${f3(r.last.train)}, true-label accuracy ${f3(r.last.test)}.`, `✅ 60-la ${r.k} labels flip. ${r.rounds} rounds-ku appuram: train ${f3(r.last.train)}, unmai-label accuracy ${f3(r.last.test)}.`)
          : L2(`${ZI[z]} ${r.k} flipped points (${Math.round(p * 100)}% of the data) hold <b>${Math.round(r.share * 100)}%</b> of the final weight. Train ${f3(r.last.train)}, true-label accuracy ${f3(r.last.test)} (best ${f3(bestT.test)} at round ${bestT.t}).`, `${ZI[z]} ${r.k} flip points (data-la ${Math.round(p * 100)}%) final weight-la <b>${Math.round(r.share * 100)}%</b> vechirukku. Train ${f3(r.last.train)}, unmai-label accuracy ${f3(r.last.test)} (best ${f3(bestT.test)}, round ${bestT.t}).`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('weight on flipped points', 'flip points mela weight')}: ${f3(r.share)}</div>${tex(`\\frac{\\#\\text{flipped}}{N} = \\frac{${r.k}}{60} = ${f3(r.k / 60)}`)}${tex(`\\sum_{i\\ \\text{flipped}} w_i^{(T+1)} = ${f3(r.share)}`)}<p class="stepinfo">${L2('Weights are proportional to e^(−y·F): the flipped points keep a negative margin, so their weight stays high.', 'Weights e^(−y·F)-ku proportional: flip points negative margin-laye irukkum, so avanga weight adhigamaave irukkum.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>noise</th><th>${L2('flipped', 'flip')}</th><th>${L2('train acc', 'train acc')}</th><th>${L2('true acc', 'unmai acc')}</th><th>${L2('weight on flipped', 'flip mela weight')}</th><th>zone</th></tr>${ROWS.map(q => { const s = noiseRun(q, Tn); return `<tr class="${Math.abs(q - p) < 0.001 ? 'cur' : ''}"><td>${Math.round(q * 100)}%</td><td>${s.k}</td><td>${f3(s.last.train)}</td><td>${f3(s.last.test)}</td><td>${f3(s.share)}</td><td>${ZI[zoneN(q)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'noise', min: 0, max: 0.3, step: 0.05, value: p, fmt: v => Math.round(v * 100) + '%', onInput: v => { p = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'T', min: 1, max: 100, step: 1, value: Tn, fmt: v => String(v), onInput: v => { Tn = Math.max(1, Math.round(v)); go(); } });
      go();
    } },

  { t: 'Solve it by hand: one AdaBoost round', tag: 'Exam working',
    intro: { word: 'One boosting round, the exam way', plain: 'An exam question gives the current weights and says which points the stump gets wrong. You write ε, α, the two multipliers, the unnormalised weights, Z and the new weights, and check that they add to 1.',
      maths: '(1) ε = Σ w (wrong) → (2) α = ½ ln((1 − ε)/ε) → (3) e<sup>α</sup>, e<sup>−α</sup> → (4) w·e<sup>∓α</sup> → (5) Z = Σ = 2√(ε(1 − ε)) → (6) w ÷ Z (shortcut: wrong ÷ 2ε, right ÷ 2(1 − ε)).',
      ml: 'This is exactly one pass of the loop in adaboost(); the tool prints it in the order you write it in the exam.',
      eg: 'Default: round 1 of the worked example (w = 0.1 each, wrong at 6, 7, 8) → ε = 0.3, α = 0.4236, Z = 0.9165, new weights 1/14 and 1/6. Type 1/14 for the weights of round 2 and wrong points 3, 4, 5 to continue.',
      tg: { plain: 'Exam question ippo irukura weights kuduthu, stump endha points-la thappu nu sollum. ε, α, rendu multipliers, unnormalised weights, Z, pudhu weights ezhudhi, total 1 nu check pannanum.',
        maths: '(1) ε = Σ w (thappu) → (2) α = ½ ln((1 − ε)/ε) → (3) e<sup>α</sup>, e<sup>−α</sup> → (4) w·e<sup>∓α</sup> → (5) Z = Σ = 2√(ε(1 − ε)) → (6) w ÷ Z (shortcut: thappu ÷ 2ε, sari ÷ 2(1 − ε)).',
        ml: 'adaboost()-la loop-oda oru pass sariyaa idhu dhaan; exam-la ezhudhura order-laye tool print pannum.',
        eg: 'Default: worked example round 1 (ovvonnum w = 0.1, 6, 7, 8-la thappu) → ε = 0.3, α = 0.4236, Z = 0.9165, pudhu weights 1/14, 1/6. Round 2 continue panna weights-ku 1/14..., thappu points 3, 4, 5 type pannunga.' } },
    say: 'Type the current weights (commas; fractions like 1/14 are fine), the <b>numbers of the misclassified points</b> (counting from 0, like x in our example) and, if you like, the ε you found. Every exam step appears below.',
    say_tg: 'Ippo irukura weights (comma vittu; 1/14 maadhiri fractions ok), <b>thappaa classify aana points numbers</b> (0-la irundhu, namma example x maadhiri), venumna neenga kandupidicha ε type pannunga. Ovvoru exam step-um keezha varum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Weights w (comma separated)', 'Weights w (comma vittu)')}<input data-k="w" value="0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1"></label><label>${L2('Misclassified points (numbers from 0)', 'Thappaana points (0-la irundhu numbers)')}<input data-k="mis" value="6, 7, 8"></label><label>${L2('Your ε (optional)', 'Unga ε (optional)')}<input data-k="eps" value=""></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ε < 0.3: strong round', 'ε < 0.3: strong round')}</span><span class="z-mid">⚠ ${L2('0.3 ≤ ε < 0.5: small α', '0.3 ≤ ε < 0.5: chinna α')}</span><span class="z-bad">❌ ${L2('ε ≥ 0.5 or ε = 0: stop / check the input', 'ε ≥ 0.5 illa ε = 0: nirutthu / input check')}</span></div><div class="outlab">${L2('Point by point (impact table)', 'Point by point (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv'), imp = el.querySelector('.imp');
        const raw = String(g('w').value || '').split(/[,\s]+/).filter(Boolean).map(MK.readNum);
        if (!raw.length || raw.some(v => !Number.isFinite(v) || v < 0)){ box.innerHTML = `<div class="warn">${L2('Type the weights as numbers ≥ 0, for example 0.1, 0.1, … or 1/14, 1/6, …', 'Weights-a ≥ 0 numbers-aa type pannunga, eg 0.1, 0.1, … illa 1/14, 1/6, …')}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; return; }
        if (raw.length > 30){ box.innerHTML = `<div class="warn">${L2('Keep it to 30 points or fewer for a hand calculation.', 'Kaila calculate panna 30 points illa kammi vechukkonga.')}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; return; }
        const S = sum(raw);
        if (!(S > 0)){ box.innerHTML = `<div class="warn">${L2('The weights add up to 0.', 'Weights total 0.')}</div>`; zv.innerHTML = ''; imp.innerHTML = ''; return; }
        const w = raw.map(v => v / S), n = w.length;
        const mis = [...new Set(String(g('mis').value || '').split(/[,\s]+/).filter(Boolean).map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < n))].sort((a, b) => a - b);
        const eps = sum(mis.map(i => w[i]));
        let h = `<ol class="mh-steps">`;
        if (Math.abs(S - 1) > 1e-6) h += `<li><div class="mh-st">${L2(`Your weights add up to ${f4(S)}, not 1. Normalise first: divide each by ${f4(S)}.`, `Unga weights total ${f4(S)}, 1 illa. Modhalla normalise: ovvonnaiyum ${f4(S)}-aal divide pannunga.`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Weighted error = sum of the weights of the wrong points', 'Weighted error = thappu points weights-oda sum')}</div><div class="mh-sm">${tex(`\\varepsilon = ${mis.length ? mis.map(i => f4(w[i])).join(' + ') : '0'} = ${f4(eps)}`)}</div></li>`;
        const typed = MK.readNum(g('eps').value);
        if (Number.isFinite(typed)) h += `<li><div class="mh-st">${MK.close(typed, eps, 0.0006) ? L2(`✓ Your ε = ${f4(typed)} is right.`, `✓ Unga ε = ${f4(typed)} sari.`) : L2(`✗ Your ε = ${f4(typed)} does not match ${f4(eps)}. Did you count mistakes instead of adding weights?`, `✗ Unga ε = ${f4(typed)}, ${f4(eps)}-oda match aagala. Weights add pannaama thappugal ennuneengalaa?`)}</div></li>`;
        if (eps <= 0 || eps >= 0.5){
          box.innerHTML = h + `<li><div class="mh-st">${eps <= 0 ? L2('ε = 0: the stump is perfect, α would be infinite. In code cap ε at a tiny value; in the exam say "this stump alone classifies everything".', 'ε = 0: stump perfect, α infinite aagum. Code-la ε-a romba chinna value-la cap pannunga; exam-la "indha stump mattume ellathaiyum classify pannum" nu sollunga.') : L2(`ε = ${f4(eps)} ≥ 0.5: α = ${f4(alphaOf(Math.min(eps, 0.999999)))} ≤ 0. AdaBoost.M1 stops here (or flip the stump: ε becomes ${f4(1 - eps)}).`, `ε = ${f4(eps)} ≥ 0.5: α = ${f4(alphaOf(Math.min(eps, 0.999999)))} ≤ 0. AdaBoost.M1 inga nikkum (illa stump-a flip pannunga: ε ${f4(1 - eps)} aagum).`)}</div></li></ol>`;
          zv.innerHTML = `<div class="zverdict z-bad">❌ ${eps <= 0 ? L2('No mistakes listed: ε = 0.', 'Thappu onnum kudukkala: ε = 0.') : L2(`ε = ${f4(eps)} ≥ 0.5: the stump is no better than a coin.`, `ε = ${f4(eps)} ≥ 0.5: stump coin-a vida better illa.`)}</div>`;
          imp.innerHTML = ''; return;
        }
        const a = alphaOf(eps), up = Math.exp(a), dn = Math.exp(-a), un = w.map((x, i) => mis.includes(i) ? x * up : x * dn), Z = sum(un), wN = un.map(u => u / Z);
        h += `<li><div class="mh-st">${L2('Say of the stump', 'Stump-oda say')}</div><div class="mh-sm">${tex(`\\alpha = \\tfrac12 \\ln\\frac{1 - ${f4(eps)}}{${f4(eps)}} = \\tfrac12 \\ln ${f4((1 - eps) / eps)} = ${f4(a)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Multipliers', 'Multipliers')}</div><div class="mh-sm">${tex(`\\text{wrong: } e^{${f4(a)}} = ${f4(up)},\\quad \\text{right: } e^{-${f4(a)}} = ${f4(dn)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Unnormalised weights and their sum Z', 'Unnormalised weights, avanga sum Z')}</div><div class="mh-sm">${tex(`Z = ${f4(1 - eps)}(${f4(dn)}) + ${f4(eps)}(${f4(up)}) = ${f4(Z)} = 2\\sqrt{${f4(eps)} \\times ${f4(1 - eps)}}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('New weights (shortcut)', 'Pudhu weights (shortcut)')}</div><div class="mh-sm">${tex(`\\text{wrong: } w \\div ${f4(2 * eps)},\\qquad \\text{right: } w \\div ${f4(2 * (1 - eps))}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Check', 'Check')}</div><div class="mh-sm">${tex(`\\sum w_{\\text{wrong}} = ${f4(sum(mis.map(i => wN[i])))},\\quad \\sum w_{\\text{right}} = ${f4(1 - sum(mis.map(i => wN[i])))},\\quad \\text{total} = ${f4(sum(wN))}`)}</div></li></ol><div class="mh-ans">ε = ${f4(eps)}, α = ${f4(a)}, Z = ${f4(Z)}</div>`;
        box.innerHTML = h;
        const z = zoneEps(eps);
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ε = ${f4(eps)}: a strong round, α = ${f4(a)}. The ${mis.length} wrong point(s) now hold half of the weight.`, `✅ ε = ${f4(eps)}: strong round, α = ${f4(a)}. ${mis.length} thappu point(s) ippo paadhi weight vechirukku.`) : L2(`⚠ ε = ${f4(eps)}: a weak round, α = ${f4(a)} is small, but the wrong points still end up with half of the weight.`, `⚠ ε = ${f4(eps)}: weak round, α = ${f4(a)} chinnadhu, aana thappu points innum paadhi weight-la mudiyum.`)}</div>`;
        imp.innerHTML = `<table class="impact"><tr><th>i</th><th>w</th><th>${L2('wrong?', 'thappaa?')}</th><th>× e<sup>∓α</sup></th><th>w·e<sup>∓α</sup></th><th>${L2('new w', 'pudhu w')}</th></tr>${w.map((x, i) => `<tr class="${mis.includes(i) ? 'cur' : ''}"><td>${i}</td><td>${f4(x)}</td><td>${mis.includes(i) ? '✗' : '✓'}</td><td>${f4(mis.includes(i) ? up : dn)}</td><td>${f4(un[i])}</td><td><b>${f4(wN[i])}</b></td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'One AdaBoost round with numpy', kind: 'Data written in the code',
    say: 'The 10 points and the first stump (x &lt; 2.5 → +1) are <b>written into the code</b>. The program computes ε, α, the multiplied weights, Z and the new weights: round 1 of the worked example. Press <b>Trace step by step</b> and watch <code>w_new</code> change.',
    say_tg: '10 points-um first stump-um (x &lt; 2.5 → +1) <b>code-laye ezhudhirukku</b>. Program ε, α, multiply aana weights, Z, pudhu weights kandupidikkum: worked example-oda round 1. <b>Trace step by step</b> press panni <code>w_new</code> maaradha paarunga.',
    code: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])
w = np.full(10, 0.1)                       # round 1: equal weights

pred = np.where(X < 2.5, 1, -1)            # stump h1: x < 2.5 gives +1
wrong = pred != y
eps = w[wrong].sum()
alpha = 0.5 * np.log((1 - eps) / eps)
print("wrong points:", X[wrong])
print("eps =", round(eps, 4), " alpha =", round(alpha, 4))

w_new = w * np.exp(-alpha * y * pred)      # wrong x e^alpha, right x e^-alpha
Z = w_new.sum()
w_new = w_new / Z
print("Z =", round(Z, 4), " 2*sqrt(eps*(1-eps)) =", round(2 * np.sqrt(eps * (1 - eps)), 4))
print("new weights:", np.round(w_new, 4))
print("wrong points now hold", round(w_new[wrong].sum(), 4))`,
    vars: [['w', 'the weights of round 1', '<code>np.full(10, 0.1)</code>', 'w<sub>i</sub> = 1/N'], ['pred', 'the stump\'s answer for every point', '<code>np.where(X &lt; 2.5, 1, -1)</code>', 'h<sub>1</sub>(x)'], ['wrong', 'True where the stump is wrong', '<code>pred != y</code>', 'x = 6, 7, 8'], ['eps', 'weighted error', 'sum of w where wrong', 'ε<sub>1</sub> = 0.3'], ['alpha', 'say of the stump', '<code>0.5 * np.log((1 - eps) / eps)</code>', 'α<sub>1</sub> = 0.4236'], ['Z', 'sum of the multiplied weights', '<code>w_new.sum()</code>', 'Z<sub>1</sub> = 0.9165'], ['w_new', 'the normalised new weights', 'divide by Z', '1/14 and 1/6']],
    vars_tg: [['round 1 weights', '<code>np.full(10, 0.1)</code>'], ['ovvoru point-kkum stump answer', '<code>np.where(X &lt; 2.5, 1, -1)</code>'], ['stump thappu irukura idathula True', '<code>pred != y</code>'], ['weighted error', 'thappu idathula w sum'], ['stump-oda say', '<code>0.5 * np.log((1 - eps) / eps)</code>'], ['multiply aana weights sum', '<code>w_new.sum()</code>'], ['normalise aana pudhu weights', 'Z-aal divide']],
    help: { problem: 'Round 1 of AdaBoost on the 10 points with the stump x < 2.5 → +1: find ε₁, α₁, Z₁ and the new weights.',
      formulas: [[R`\varepsilon = \sum_{\text{wrong}} w_i,\ \alpha = \tfrac12\ln\tfrac{1-\varepsilon}{\varepsilon},\ w_i \leftarrow w_i e^{-\alpha y_i h(x_i)}/Z`, L2s('one round', 'oru round')]],
      steps: [['Wrong points.', R`x = 6, 7, 8`], ['Weighted error and say.', R`\varepsilon_1 = 0.3,\quad \alpha_1 = 0.4236`], ['Normaliser.', R`Z_1 = 0.9165 = 2\sqrt{0.21}`], ['New weights.', R`\tfrac{1}{14} = 0.0714\ (\text{right}),\quad \tfrac16 = 0.1667\ (\text{wrong})`], ['The wrong points now hold half.', R`3 \times \tfrac16 = 0.5`]],
      answer: 'ε₁ = 0.3, α₁ = 0.4236, Z₁ = 0.9165, new weights 0.0714 / 0.1667; wrong points hold 0.5.',
      tg: { problem: '10 points-la x < 2.5 → +1 stump-oda AdaBoost round 1: ε₁, α₁, Z₁, pudhu weights kandupidinga.',
        steps: ['Thappu points.', 'Weighted error, say.', 'Normaliser.', 'Pudhu weights.', 'Thappu points ippo paadhi vechirukku.'],
        answer: 'ε₁ = 0.3, α₁ = 0.4236, Z₁ = 0.9165, pudhu weights 0.0714 / 0.1667; thappu points 0.5 vechirukku.' } } },

  { t: 'AdaBoost from scratch: three rounds on the 10 points', kind: 'Data written in the code',
    say: 'The whole algorithm with numpy: <code>best_stump</code> tries all 22 stumps on the current weights, <code>adaboost</code> runs the rounds, <code>predict</code> takes the sign of the weighted vote. It prints the three stumps and their α (compare with the worked-example slides) and the training accuracy.',
    say_tg: 'Mottha algorithm numpy-la: <code>best_stump</code> ippo irukura weights-la 22 stumps-ayum try pannum, <code>adaboost</code> rounds-a run pannum, <code>predict</code> weighted vote-oda sign edukkum. Moonu stumps, avanga α (worked-example slides-oda compare pannunga), training accuracy print aagum.',
    code: `${PY_DATA}

${PY_STUMP}

${PY_ADA}

${PY_PRED}

model = adaboost(X, y, 3)
for t, (alpha, v, s) in enumerate(model, start=1):
    print(f"round {t}: stump x < {v} gives {s:+d}, alpha = {alpha:.4f}")
H = predict(model, X)
print("H(x) =", H.astype(int))
print("training accuracy:", np.mean(H == y))`,
    vars: [['cuts', 'the 11 candidate thresholds', 'midpoints between neighbouring x values, plus one at each end', 'v = −0.5 … 9.5'], ['best', '(error, threshold, sign) of the best stump so far', 'kept when err is smaller', 'min ε'], ['w', 'the weights of the current round', 'start 1/N, then multiply and divide by the sum', 'w<sup>(t)</sup>'], ['alpha', 'say of the stump of this round', '½ ln((1 − err)/err)', 'α<sub>t</sub>'], ['model', 'list of (alpha, v, s), one per round', '<code>model.append(...)</code>', 'h<sub>1</sub>, h<sub>2</sub>, h<sub>3</sub>'], ['F', 'the weighted vote for every point', 'add alpha × stump answer', 'F(x) = Σ α<sub>t</sub>h<sub>t</sub>(x)'], ['H', 'final predicted labels', '<code>np.sign(F)</code>', 'H(x)']],
    vars_tg: [['11 candidate thresholds', 'pakkathu x values naduvula midpoints, rendu mudivilum onnu'], ['ippo varaikkum best stump-oda (error, threshold, sign)', 'err chinnadhaa irundhaa vechukko'], ['ippo irukura round weights', '1/N start, appuram multiply panni sum-aal divide'], ['indha round stump-oda say', '½ ln((1 − err)/err)'], ['(alpha, v, s) list, round-ku onnu', '<code>model.append(...)</code>'], ['ovvoru point-kkum weighted vote', 'alpha × stump answer add'], ['final predicted labels', '<code>np.sign(F)</code>']],
    help: { problem: 'Run three rounds of AdaBoost.M1 with stumps on the 10 points and give the final classifier.',
      formulas: [[R`H(x) = \text{sign}\Big(\sum_{t=1}^{3} \alpha_t h_t(x)\Big)`, L2s('final classifier', 'final classifier')]],
      steps: [['Round 1.', R`x < 2.5 \to +1,\ \alpha_1 = 0.4236`], ['Round 2.', R`x < 8.5 \to +1,\ \alpha_2 = 0.6496`], ['Round 3.', R`x < 5.5 \to -1,\ \alpha_3 = 0.7520`], ['Final vote on the four regions.', R`F = 0.3213,\ -0.5260,\ 0.9780,\ -0.3213`], ['Accuracy.', R`10/10 = 1.0`]],
      answer: 'Stumps 2.5 (+1), 8.5 (+1), 5.5 (−1) with α = 0.4236, 0.6496, 0.7520; training accuracy 1.0.',
      tg: { problem: '10 points-la stumps-oda AdaBoost.M1 moonu rounds run panni final classifier kudunga.',
        steps: ['Round 1.', 'Round 2.', 'Round 3.', 'Naalu regions-la final vote.', 'Accuracy.'],
        answer: 'Stumps 2.5 (+1), 8.5 (+1), 5.5 (−1), α = 0.4236, 0.6496, 0.7520; training accuracy 1.0.' } } },

  { t: 'scikit-learn AdaBoostClassifier on the same 10 points', kind: 'Library: scikit-learn',
    say: '<code>AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1))</code> with 3 rounds. We read back every stump\'s threshold, its error and its weight (scikit-learn stores 2α), and the accuracy after each round with <code>staged_score</code>. The version line passes <code>algorithm="SAMME"</code> only to scikit-learn versions older than 1.6. The first run loads scikit-learn (a few seconds): press <b>Run</b>.',
    say_tg: '3 rounds-oda <code>AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1))</code>. Ovvoru stump-oda threshold, error, weight (scikit-learn 2α store pannum), ovvoru round-kkum appuram accuracy <code>staged_score</code>-la thirumba padikkurom. Version line 1.6-ku munnaadi versions-ku mattum <code>algorithm="SAMME"</code> kudukkum. First run scikit-learn load pannum (konjam seconds): <b>Run</b> press pannunga.',
    code: `import numpy as np
import sklearn
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

X = np.arange(10).reshape(-1, 1)                   # sklearn wants a 2-D X
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}   # SAMME = discrete AdaBoost

stump = DecisionTreeClassifier(max_depth=1, random_state=0)
model = AdaBoostClassifier(estimator=stump, n_estimators=3, random_state=0, **extra)
model.fit(X, y)

for t, tree in enumerate(model.estimators_, start=1):
    v = tree.tree_.threshold[0]
    eps = model.estimator_errors_[t - 1]
    alpha = model.estimator_weights_[t - 1] / 2      # sklearn stores 2 * alpha
    print(f"round {t}: threshold {v:.1f}, eps = {eps:.4f}, alpha = {alpha:.4f}")
print("predictions:", model.predict(X))
print("accuracy after each round:", [round(float(a), 2) for a in model.staged_score(X, y)])`,
    vars: [['extra', 'extra keyword arguments for old versions', '{"algorithm": "SAMME"} if version &lt; 1.6', '—'], ['stump', 'the weak learner', '<code>DecisionTreeClassifier(max_depth=1)</code>', 'h(x)'], ['model.estimators_', 'the fitted stumps, one per round', 'after <code>fit</code>', 'h<sub>1</sub>, h<sub>2</sub>, h<sub>3</sub>'], ['tree.tree_.threshold[0]', 'the threshold of the root question', 'scikit-learn tree internals', 'v'], ['estimator_errors_', 'weighted error of each stump', 'computed during fit', 'ε<sub>t</sub>'], ['alpha', 'our α', '<code>estimator_weights_ / 2</code>', 'α<sub>t</sub>'], ['staged_score', 'accuracy after 1, 2, 3 rounds', 'a generator, one value per round', '0.7, 0.7, 1.0']],
    vars_tg: [['pazhaya versions-ku extra keyword arguments', 'version &lt; 1.6-na {"algorithm": "SAMME"}'], ['weak learner', '<code>DecisionTreeClassifier(max_depth=1)</code>'], ['fit aana stumps, round-ku onnu', '<code>fit</code>-ku appuram'], ['root question-oda threshold', 'scikit-learn tree internals'], ['ovvoru stump-oda weighted error', 'fit-la calculate aagum'], ['namma α', '<code>estimator_weights_ / 2</code>'], ['1, 2, 3 rounds-ku appuram accuracy', 'generator, round-ku oru value']],
    help: { problem: 'Check that scikit-learn finds the same stumps, errors and α as our hand working.',
      formulas: [[R`\text{estimator\_weights\_} = \ln\frac{1-\varepsilon}{\varepsilon} = 2\alpha`, L2s('SAMME for two classes', 'rendu classes-ku SAMME')]],
      steps: [['Thresholds.', R`2.5,\ 8.5,\ 5.5`], ['Errors.', R`0.3000,\ 0.2143,\ 0.1818`], ['Weights halved.', R`0.4236,\ 0.6496,\ 0.7520`], ['Staged accuracy.', R`0.7,\ 0.7,\ 1.0`]],
      answer: 'Exactly the hand-worked stumps, ε and α; accuracy 0.7 → 0.7 → 1.0.',
      tg: { problem: 'scikit-learn namma hand working-oda adhe stumps, errors, α kandupidikkudhaa nu check pannunga.',
        steps: ['Thresholds.', 'Errors.', 'Paadhi aakkuna weights.', 'Staged accuracy.'],
        answer: 'Hand working-oda sariyaa adhe stumps, ε, α; accuracy 0.7 → 0.7 → 1.0.' } } },

  { t: 'staged_score: training and test accuracy round by round', kind: 'Library: scikit-learn, matplotlib',
    say: 'A noisy two-moons data set (300 points, 30% held out for testing). AdaBoost with 200 stumps; <code>staged_score</code> gives the accuracy after every round, for train and test. The plot shows training accuracy climbing while test accuracy peaks early and then slips: the noise is being learnt. Press <b>Run</b>.',
    say_tg: 'Noisy two-moons data set (300 points, 30% test-ku vechirukkom). 200 stumps-oda AdaBoost; <code>staged_score</code> ovvoru round-kkum appuram train, test accuracy kudukkum. Training accuracy yeri pogum, test accuracy seekiram peak aagi konjam irangum nu plot kaattum: noise-a kathukkudhu. <b>Run</b> press pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt
import sklearn
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(n_samples=300, noise=0.3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0)

major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}

model = AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0),
                           n_estimators=200, random_state=0, **extra)
model.fit(X_tr, y_tr)

train_acc = [float(a) for a in model.staged_score(X_tr, y_tr)]
test_acc = [float(a) for a in model.staged_score(X_te, y_te)]
for T in [1, 10, 50, 200]:
    print(f"T = {T:3d}: train {train_acc[T - 1]:.3f}, test {test_acc[T - 1]:.3f}")
best = int(np.argmax(test_acc)) + 1
print("best test accuracy", round(max(test_acc), 3), "after", best, "rounds")

rounds = range(1, len(train_acc) + 1)
plt.plot(rounds, train_acc, label="train")
plt.plot(rounds, test_acc, label="test")
plt.axvline(best, color="gray", linestyle="--", label="best T")
plt.xlabel("number of rounds T")
plt.ylabel("accuracy")
plt.title("AdaBoost with stumps on make_moons (noise 0.3)")
plt.legend()
plt.show()`,
    vars: [['X_tr, X_te', 'training and test points', '<code>train_test_split</code>, 70% / 30%', '210 / 90 points'], ['model', 'AdaBoost with 200 stumps', '<code>AdaBoostClassifier(...).fit</code>', 'T = 200'], ['train_acc', 'training accuracy after 1 … 200 rounds', '<code>staged_score(X_tr, y_tr)</code>', 'rises to 0.981'], ['test_acc', 'test accuracy after 1 … 200 rounds', '<code>staged_score(X_te, y_te)</code>', 'peaks ≈ 0.933'], ['best', 'the round with the highest test accuracy', '<code>np.argmax(test_acc) + 1</code>', 'early stopping point']],
    vars_tg: [['training, test points', '<code>train_test_split</code>, 70% / 30%'], ['200 stumps-oda AdaBoost', '<code>AdaBoostClassifier(...).fit</code>'], ['1 … 200 rounds-ku appuram training accuracy', '<code>staged_score(X_tr, y_tr)</code>'], ['1 … 200 rounds-ku appuram test accuracy', '<code>staged_score(X_te, y_te)</code>'], ['test accuracy adhigamaa irukura round', '<code>np.argmax(test_acc) + 1</code>']],
    help: { problem: 'How does accuracy change with the number of rounds T on noisy data, and which T would you choose?',
      formulas: [[R`\text{train err} \le \prod_t 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \to 0`, L2s('training error keeps falling; test error need not', 'training error kurayum; test error kattaayam illa')]],
      steps: [['One stump.', R`\text{train } 0.838,\ \text{test } 0.733`], ['10 rounds.', R`0.895,\ 0.867`], ['50 rounds.', R`0.943,\ 0.922`], ['200 rounds: train still rising, test lower than its best.', R`0.981,\ 0.911`], ['Best test accuracy (early stopping).', R`\approx 0.933 \text{ after about } 13 \text{ rounds}`]],
      answer: 'Training accuracy climbs towards 1; test accuracy peaks early (≈ 0.93) and slips to ≈ 0.91: choose T with a validation curve.',
      tg: { problem: 'Noisy data-la rounds T maarumbodhu accuracy epdi maarudhu, endha T choose pannuveenga?',
        steps: ['Oru stump.', '10 rounds.', '50 rounds.', '200 rounds: train innum yerudhu, test adhoda best-a vida kammi.', 'Best test accuracy (early stopping).'],
        answer: 'Training accuracy 1 pakkam yerum; test accuracy seekiram peak (≈ 0.93) aagi ≈ 0.91-ku irangum: validation curve vechu T choose pannunga.' } } },

  { t: 'Breast-cancer diagnosis: one stump vs bagging vs AdaBoost', kind: 'Real-world problem (scikit-learn)',
    say: 'A real medical data set bundled with scikit-learn: 569 patients, 30 measurements of a cell sample, label malignant / benign. We compare one stump, <b>bagging</b> 100 stumps (Topic 29) and <b>AdaBoost</b> 100 stumps on the same held-out 25%. Bagging cannot remove the bias of a stump; boosting can. Press <b>Run</b>.',
    say_tg: 'scikit-learn-oda varra real medical data set: 569 patients, cell sample-oda 30 measurements, label malignant / benign. Oru stump, 100 stumps <b>bagging</b> (Topic 29), 100 stumps <b>AdaBoost</b> — moonaiyum adhe 25% test-la compare pannrom. Bagging stump-oda bias-a eduka mudiyaadhu; boosting mudiyum. <b>Run</b> press pannunga.',
    code: `import sklearn
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import AdaBoostClassifier, BaggingClassifier

X, y = load_breast_cancer(return_X_y=True)          # 569 patients, 30 measurements
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
print("train", X_tr.shape, "test", X_te.shape)

major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}

stump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X_tr, y_tr)
bag = BaggingClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0),
                        n_estimators=100, random_state=0).fit(X_tr, y_tr)
ada = AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0),
                         n_estimators=100, random_state=0, **extra).fit(X_tr, y_tr)

print(f"one stump        : test accuracy {stump.score(X_te, y_te):.3f}")
print(f"bagging, 100     : test accuracy {bag.score(X_te, y_te):.3f}")
print(f"AdaBoost, 100    : test accuracy {ada.score(X_te, y_te):.3f}")
alphas = ada.estimator_weights_[:5] / 2
print("first five alphas:", [round(float(a), 3) for a in alphas])`,
    vars: [['X, y', '569 patients × 30 measurements; label 0 = malignant, 1 = benign', '<code>load_breast_cancer(return_X_y=True)</code>', 'data'], ['X_tr, X_te', '75% to train, 25% to test, same class balance', '<code>stratify=y</code>', '426 / 143'], ['stump', 'a single one-question tree', '<code>DecisionTreeClassifier(max_depth=1)</code>', 'h(x)'], ['bag', 'majority vote of 100 stumps on bootstrap samples', '<code>BaggingClassifier</code>', 'Topic 29'], ['ada', '100 stumps in sequence with weighted vote', '<code>AdaBoostClassifier</code>', 'H(x)'], ['alphas', 'the say of the first five stumps', '<code>estimator_weights_ / 2</code>', 'α<sub>1</sub> … α<sub>5</sub>']],
    vars_tg: [['569 patients × 30 measurements; label 0 = malignant, 1 = benign', '<code>load_breast_cancer(return_X_y=True)</code>'], ['75% train, 25% test, same class balance', '<code>stratify=y</code>'], ['oru question tree', '<code>DecisionTreeClassifier(max_depth=1)</code>'], ['bootstrap samples-la 100 stumps-oda majority vote', '<code>BaggingClassifier</code>'], ['sequence-la 100 stumps, weighted vote', '<code>AdaBoostClassifier</code>'], ['modhal anju stumps-oda say', '<code>estimator_weights_ / 2</code>']],
    help: { problem: 'Which ensemble helps a high-bias weak learner (a stump) more on the breast-cancer data: bagging or boosting?',
      formulas: [[R`H(x) = \text{sign}\Big(\sum_{t=1}^{100} \alpha_t h_t(x)\Big)\ \text{vs}\ \text{majority}(h_1, \dots, h_{100})`, L2s('weighted sequential vote vs equal parallel vote', 'weighted sequential vote vs equal parallel vote')]],
      steps: [['One stump.', R`0.923`], ['Bagging 100 stumps.', R`0.944`], ['AdaBoost 100 stumps.', R`0.965`], ['First α values: the first stump is the most accurate on equal weights.', R`1.239,\ 0.851,\ 0.874,\ 0.566,\ 0.513`]],
      answer: 'AdaBoost 0.965 > bagging 0.944 > one stump 0.923: boosting reduces the bias of stumps.',
      tg: { problem: 'Breast-cancer data-la high-bias weak learner (stump)-ku endha ensemble adhigam udhavum: bagging-aa boosting-aa?',
        steps: ['Oru stump.', 'Bagging 100 stumps.', 'AdaBoost 100 stumps.', 'Modhal α values: same weights-la first stump dhaan romba accurate.'],
        answer: 'AdaBoost 0.965 > bagging 0.944 > oru stump 0.923: boosting stumps-oda bias-a kammi pannum.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import numpy as np
print(round(0.5 * np.log((1 - 0.2) / 0.2), 4))`, opts: ['0.6931', '1.3863', '0.301'], ans: '0.6931',
    why: 'α = ½ ln(0.8/0.2) = ½ ln 4 = ½ × 1.3863 = 0.6931. (1.3863 forgets the ½; 0.301 is log₁₀ 2.)',
    why_tg: 'α = ½ ln(0.8/0.2) = ½ ln 4 = ½ × 1.3863 = 0.6931. (1.3863 ½-a marandhudhu; 0.301 log₁₀ 2.)' },
  { lv: 'b', code: `import numpy as np
y = np.array([1, -1, 1])
pred = np.array([1, 1, -1])
print(y * pred)`, opts: ['[ 1 -1 -1]', '[1 1 1]', '[ 1  1 -1]'], ans: '[ 1 -1 -1]',
    why: 'Element by element: 1·1 = 1 (right), (−1)·1 = −1 (wrong), 1·(−1) = −1 (wrong). y·h is +1 for a right answer and −1 for a wrong one.',
    why_tg: 'Element by element: 1·1 = 1 (sari), (−1)·1 = −1 (thappu), 1·(−1) = −1 (thappu). Sari answer-ku y·h +1, thappu-ku −1.' },
  { lv: 'b', code: `import numpy as np
w = np.array([0.1, 0.2, 0.3, 0.4])
y = np.array([1, 1, -1, -1])
pred = np.array([1, -1, -1, 1])
print(round(w[pred != y].sum(), 2))`, opts: ['0.6', '0.5', '2'], ans: '0.6',
    why: 'pred differs from y at positions 1 and 3, whose weights are 0.2 and 0.4: ε = 0.6. (2 is the number of mistakes, not the weighted error.)',
    why_tg: 'pred, y-la irundhu positions 1, 3-la vithyaasam, avanga weights 0.2, 0.4: ε = 0.6. (2 thappugal ennikkai, weighted error illa.)' },
  { lv: 'a', code: `import numpy as np
w = np.array([0.25, 0.25, 0.25, 0.25])
w = w * np.array([2.0, 0.5, 0.5, 0.5])
w = w / w.sum()
print(np.round(w, 3))`, opts: ['[0.571 0.143 0.143 0.143]', '[0.5   0.125 0.125 0.125]', '[0.25 0.25 0.25 0.25]'], ans: '[0.571 0.143 0.143 0.143]',
    why: 'After multiplying: 0.5, 0.125, 0.125, 0.125 (sum 0.875). Dividing by 0.875 gives 0.5714 and 0.1429. Without the normalising line you would get the second option.',
    why_tg: 'Multiply-ku appuram: 0.5, 0.125, 0.125, 0.125 (sum 0.875). 0.875-aal divide panna 0.5714, 0.1429. Normalise line illa-na second option varum.' },
  { lv: 'a', code: `alphas = [0.4236, 0.6496, 0.752]
h = [-1, 1, -1]
F = sum(a * b for a, b in zip(alphas, h))
print(round(F, 4), 1 if F > 0 else -1)`, opts: ['-0.526 -1', '0.526 1', '-1 -1'], ans: '-0.526 -1',
    why: 'F = −0.4236 + 0.6496 − 0.752 = −0.526 (round drops the final 0), so the sign is −1. This is x = 3, 4, 5 of the worked example.',
    why_tg: 'F = −0.4236 + 0.6496 − 0.752 = −0.526 (round kadaisi 0-a vidum), so sign −1. Idhu worked example-oda x = 3, 4, 5.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A stump has weighted error <b>ε = 0.25</b>. Find its learner weight α (natural log).', ans: 0.5493, tol: 0.002, unit: '', hint: 'α = ½ ln((1 − ε)/ε) = ½ ln 3.',
    trap: v => Math.abs(v - 1.0986) < 0.003 ? 'You forgot the ½.' : Math.abs(v - 0.2386) < 0.003 ? 'That uses log base 10. AdaBoost uses the natural log ln.' : Math.abs(v + 0.5493) < 0.003 ? 'The fraction is upside down: (1 − ε)/ε.' : '',
    steps: [['Odds.', R`\tfrac{1 - 0.25}{0.25} = 3`], ['Half the natural log.', R`\alpha = \tfrac12 \ln 3 = \tfrac12 (1.0986) = 0.5493`]], answer: 'α = 0.5493',
    tg: { q: 'Oru stump-oda weighted error <b>ε = 0.25</b>. Adhoda learner weight α kandupidinga (natural log).', hint: 'α = ½ ln((1 − ε)/ε) = ½ ln 3.', steps: ['Odds.', 'Natural log-la paadhi.'], answer: 'α = 0.5493', trap: '½ marandhutteenga.' } },
  { lv: 'b', q: 'In a round with <b>ε = 0.2</b> (best α), what is the normaliser Z?', ans: 0.8, tol: 0.002, unit: '', hint: 'Z = 2√(ε(1 − ε)).',
    trap: v => Math.abs(v - 0.4) < 0.003 ? 'You forgot the factor 2: Z = 2√(0.16).' : Math.abs(v - 0.16) < 0.003 ? 'Take the square root and multiply by 2.' : '',
    steps: [['Product.', R`\varepsilon(1-\varepsilon) = 0.2 \times 0.8 = 0.16`], ['Formula.', R`Z = 2\sqrt{0.16} = 2 \times 0.4 = 0.8`]], answer: 'Z = 0.8',
    tg: { q: '<b>ε = 0.2</b> irukura round-la (best α), normaliser Z enna?', hint: 'Z = 2√(ε(1 − ε)).', steps: ['Product.', 'Formula.'], answer: 'Z = 0.8', trap: 'Factor 2 marandhutteenga: Z = 2√(0.16).' } },
  { lv: 'b', q: 'Round 1 on 10 points (w = 0.1 each), ε₁ = 0.3. What is the <b>new weight of a misclassified point</b>?', ans: 0.16667, tol: 0.0006, unit: '', hint: 'Shortcut: wrong points get w ÷ 2ε.',
    trap: v => Math.abs(v - 0.15275) < 0.001 ? 'That is w·e^α before normalising. Divide by Z = 0.9165.' : Math.abs(v - 0.0714) < 0.001 ? 'That is the new weight of a correctly classified point.' : '',
    steps: [['Shortcut.', R`\frac{w}{2\varepsilon} = \frac{0.1}{0.6}`], ['Value.', R`\tfrac16 = 0.1667`]], answer: '1/6 = 0.1667',
    tg: { q: '10 points-la round 1 (ovvonnum w = 0.1), ε₁ = 0.3. <b>Thappaa classify aana point-oda pudhu weight</b> enna?', hint: 'Shortcut: thappu points w ÷ 2ε.', steps: ['Shortcut.', 'Value.'], answer: '1/6 = 0.1667', trap: 'Adhu normalise-ku munnaadi w·e^α. Z = 0.9165-aal divide pannunga.' } },
  { lv: 'a', q: 'Three rounds have ε = 0.1, 0.2 and 0.3. Find the AdaBoost <b>bound on the training error</b> ∏ 2√(ε(1 − ε)).', ans: 0.4399, tol: 0.002, unit: '', hint: 'Z values: 0.6, 0.8, 0.9165; multiply them.',
    trap: v => Math.abs(v - 0.006) < 0.002 ? 'You multiplied the ε values. Multiply the Z values 2√(ε(1 − ε)).' : '',
    steps: [['Z₁.', R`2\sqrt{0.1 \times 0.9} = 0.6`], ['Z₂.', R`2\sqrt{0.2 \times 0.8} = 0.8`], ['Z₃.', R`2\sqrt{0.3 \times 0.7} = 0.9165`], ['Product.', R`0.6 \times 0.8 \times 0.9165 = 0.4399`]], answer: 'Training error ≤ 0.4399',
    tg: { q: 'Moonu rounds-la ε = 0.1, 0.2, 0.3. AdaBoost <b>training error bound</b> ∏ 2√(ε(1 − ε)) kandupidinga.', hint: 'Z values: 0.6, 0.8, 0.9165; multiply pannunga.', steps: ['Z₁.', 'Z₂.', 'Z₃.', 'Product.'], answer: 'Training error ≤ 0.4399', trap: 'ε values-a multiply pannirukeenga. Z values 2√(ε(1 − ε))-a multiply pannunga.' } },
  { lv: 'a', q: 'Final model H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃) with h₁: x &lt; 2.5 → +1, h₂: x &lt; 8.5 → +1, h₃: x &lt; 5.5 → −1 (each says the opposite on the other side). Find <b>F(9)</b>.', ans: -0.3213, tol: 0.0012, unit: '', hint: 'At x = 9: h₁ = −1, h₂ = −1, h₃ = +1.',
    trap: v => Math.abs(v - 0.3213) < 0.002 ? 'Check the signs: at x = 9 both h₁ and h₂ say −1.' : Math.abs(v - 1.8252) < 0.003 ? 'You added all α. Multiply each α by h(9) = ±1 first.' : '',
    steps: [['Stump answers at x = 9.', R`h_1 = -1,\ h_2 = -1,\ h_3 = +1`], ['Weighted vote.', R`-0.4236 - 0.6496 + 0.7520 = -0.3212 \approx -0.3213`], ['Class.', R`H(9) = -1 = y_9\ \checkmark`]], answer: 'F(9) = −0.3213, H(9) = −1',
    tg: { q: 'Final model H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃); h₁: x &lt; 2.5 → +1, h₂: x &lt; 8.5 → +1, h₃: x &lt; 5.5 → −1 (matha pakkam opposite). <b>F(9)</b> kandupidinga.', hint: 'x = 9-la: h₁ = −1, h₂ = −1, h₃ = +1.', steps: ['x = 9-la stump answers.', 'Weighted vote.', 'Class.'], answer: 'F(9) = −0.3213, H(9) = −1', trap: 'Signs check pannunga: x = 9-la h₁, h₂ rendum −1.' } },
  { lv: 'a', q: 'Every round has ε = 0.2 and there are N = 10 training points. What is the <b>smallest number of rounds T</b> for which the bound (2√(ε(1 − ε)))<sup>T</sup> is below 1/N, guaranteeing zero training error?', ans: 11, tol: 0, unit: 'rounds', hint: 'Z = 0.8. Solve 0.8^T &lt; 0.1: T &gt; ln 0.1 / ln 0.8.',
    trap: v => v === 10 ? '0.8^10 = 0.1074 is still above 0.1. One more round is needed.' : '',
    steps: [['Z per round.', R`Z = 2\sqrt{0.2 \times 0.8} = 0.8`], ['Inequality.', R`0.8^T < 0.1 \iff T > \frac{\ln 0.1}{\ln 0.8} = 10.32`], ['Check.', R`0.8^{10} = 0.1074,\quad 0.8^{11} = 0.0859 < 0.1`]], answer: 'T = 11 rounds',
    tg: { q: 'Ovvoru round-um ε = 0.2, N = 10 training points. Bound (2√(ε(1 − ε)))<sup>T</sup> 1/N-ku keezha pogum <b>minimum rounds T</b> enna (zero training error guarantee)?', hint: 'Z = 0.8. 0.8^T &lt; 0.1 solve pannunga: T &gt; ln 0.1 / ln 0.8.', steps: ['Round-ku Z.', 'Inequality.', 'Check.'], answer: 'T = 11 rounds', trap: '0.8^10 = 0.1074 innum 0.1-ku mela. Innum oru round venum.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Round 1 of the worked example', q: '10 points, w = 0.1 each; the stump x < 2.5 → +1 is wrong at x = 6, 7, 8. Fill in round 1 box by box.',
    steps: [{ l: 'Weighted error:', pre: R`\varepsilon_1 =`, ans: 0.3, tol: 0.001, hint: 'Three wrong points of weight 0.1.' },
      { l: 'Learner weight:', pre: R`\alpha_1 = \tfrac12\ln\tfrac{0.7}{0.3} =`, ans: 0.4236, tol: 0.001, hint: '½ × ln 2.3333.' },
      { l: 'Multiplier of a wrong point:', pre: R`e^{\alpha_1} =`, ans: 1.5275, tol: 0.002, hint: 'e^0.4236, or √(7/3).' },
      { l: 'Normaliser:', pre: R`Z_1 = 2\sqrt{0.3 \times 0.7} =`, ans: 0.9165, tol: 0.001, hint: '2 × √0.21.' },
      { l: 'New weight of a correct point:', pre: R`\frac{0.1}{2(1-0.3)} =`, ans: 0.0714, tol: 0.0006, hint: '0.1 ÷ 1.4 = 1/14.' }],
    answer: 'ε₁ = 0.3, α₁ = 0.4236, e^α = 1.5275, Z₁ = 0.9165, right points 1/14 = 0.0714 (wrong points 1/6).',
    tg: { t: 'Worked example-oda round 1', q: '10 points, ovvonnum w = 0.1; stump x < 2.5 → +1 x = 6, 7, 8-la thappu. Round 1-a box by box fill pannunga.',
      steps: ['Weighted error:', 'Learner weight:', 'Thappu point-oda multiplier:', 'Normaliser:', 'Sari point-oda pudhu weight:'],
      hints: ['0.1 weight irukura moonu thappu points.', '½ × ln 2.3333.', 'e^0.4236, illa √(7/3).', '2 × √0.21.', '0.1 ÷ 1.4 = 1/14.'], answer: 'ε₁ = 0.3, α₁ = 0.4236, e^α = 1.5275, Z₁ = 0.9165, sari points 1/14 = 0.0714 (thappu points 1/6).' } },
  { lv: 'a', t: 'Round 2 of the worked example', q: 'Weights before round 2: 1/14 for x = 0–5 and 9, 1/6 for x = 6, 7, 8. The stump x < 8.5 → +1 is wrong at x = 3, 4, 5.',
    steps: [{ l: 'Weighted error:', pre: R`\varepsilon_2 = 3 \times \tfrac{1}{14} =`, ans: 0.2143, tol: 0.001, hint: '3/14.' },
      { l: 'Learner weight:', pre: R`\alpha_2 = \tfrac12\ln\tfrac{11}{3} =`, ans: 0.6496, tol: 0.001, hint: '½ × ln 3.6667.' },
      { l: 'New weight of x = 3 (wrong):', pre: R`\frac{1/14}{2 \cdot 3/14} =`, ans: 0.1667, tol: 0.0006, hint: '1/6.' },
      { l: 'New weight of x = 0 (right, had 1/14):', pre: R`\frac{1/14}{2 \cdot 11/14} =`, ans: 0.0455, tol: 0.0006, hint: '1/22.' },
      { l: 'New weight of x = 6 (right, had 1/6):', pre: R`\frac{1/6}{22/14} =`, ans: 0.1061, tol: 0.0006, hint: '14/132 = 7/66.' }],
    answer: 'ε₂ = 3/14 = 0.2143, α₂ = 0.6496; new weights 1/6, 1/22, 7/66.',
    tg: { t: 'Worked example-oda round 2', q: 'Round 2-ku munnaadi weights: x = 0–5, 9-ku 1/14, x = 6, 7, 8-ku 1/6. Stump x < 8.5 → +1 x = 3, 4, 5-la thappu.',
      steps: ['Weighted error:', 'Learner weight:', 'x = 3-oda pudhu weight (thappu):', 'x = 0-oda pudhu weight (sari, 1/14 irundhudhu):', 'x = 6-oda pudhu weight (sari, 1/6 irundhudhu):'],
      hints: ['3/14.', '½ × ln 3.6667.', '1/6.', '1/22.', '14/132 = 7/66.'], answer: 'ε₂ = 3/14 = 0.2143, α₂ = 0.6496; pudhu weights 1/6, 1/22, 7/66.' } },
  { lv: 'a', t: 'A five-point round', q: 'Five points with weights 0.2 each. A stump misclassifies only point 4. Do one AdaBoost round.',
    steps: [{ l: 'Weighted error:', pre: R`\varepsilon =`, ans: 0.2, tol: 0.001, hint: 'One wrong point of weight 0.2.' },
      { l: 'Learner weight:', pre: R`\alpha = \tfrac12 \ln 4 =`, ans: 0.6931, tol: 0.001, hint: '½ × 1.3863.' },
      { l: 'Normaliser:', pre: R`Z = 2\sqrt{0.2 \times 0.8} =`, ans: 0.8, tol: 0.001, hint: '2 × 0.4.' },
      { l: 'New weight of point 4 (wrong):', pre: R`\frac{0.2}{2 \times 0.2} =`, ans: 0.5, tol: 0.001, hint: 'Wrong ÷ 2ε.' },
      { l: 'New weight of each of the other four:', pre: R`\frac{0.2}{2 \times 0.8} =`, ans: 0.125, tol: 0.001, hint: 'Right ÷ 2(1 − ε). Check: 0.5 + 4 × 0.125 = 1.' }],
    answer: 'ε = 0.2, α = 0.6931, Z = 0.8; point 4 → 0.5, others → 0.125 each.',
    tg: { t: 'Anju-point round', q: 'Anju points, ovvonnum weight 0.2. Oru stump point 4-a mattum thappaa classify pannudhu. Oru AdaBoost round pannunga.',
      steps: ['Weighted error:', 'Learner weight:', 'Normaliser:', 'Point 4-oda pudhu weight (thappu):', 'Matha naalu-la ovvonnoda pudhu weight:'],
      hints: ['0.2 weight irukura oru thappu point.', '½ × 1.3863.', '2 × 0.4.', 'Thappu ÷ 2ε.', 'Sari ÷ 2(1 − ε). Check: 0.5 + 4 × 0.125 = 1.'], answer: 'ε = 0.2, α = 0.6931, Z = 0.8; point 4 → 0.5, mathadhu ovvonnum → 0.125.' } },
];

/* ---------- Try it yourself ---------- */
const W2 = '[1/14] * 6 + [1/6] * 3 + [1/14]';
const W3 = '[1/22] * 3 + [1/6] * 3 + [7/66] * 3 + [1/22]';
const PROJ_DATA = `X = np.array([55, 60, 62, 68, 70, 75, 78, 82, 88, 95])   # attendance %
y = np.array([-1, -1, 1, -1, 1, 1, -1, 1, 1, 1])           # +1 pass, -1 fail`;
const PROJ_TAIL = `
model, errs = adaboost(X, y, 10)
for t, ((alpha, v, s), e) in enumerate(zip(model, errs), start=1):
    print(f"round {t}: x < {v} gives {s:+d}, eps = {e:.4f}, alpha = {alpha:.4f}")
H = predict(model, X)
print("training accuracy:", np.mean(H == y))
print("error bound:", round(bound(errs), 4))`;

const TRYIT = [
  { label: 'Basic', title: 'The learner weight α', task: 'Complete <code>alpha(eps)</code>: return ½ ln((1 − ε)/ε) using <code>np.log</code> (the natural log). The checks also call it with other values.',
    starter: `import numpy as np

def alpha(eps):
    # half of the natural log of (1 - eps) / eps
    return None

print("alpha(0.3) =", alpha(0.3))`, input: '',
    tests: [['alpha(0.3) = 0.4236', 'isinstance(alpha(0.3), (int, float)) and abs(alpha(0.3) - 0.4236) < 1e-3'], ['alpha(0.1) = 1.0986', 'isinstance(alpha(0.1), (int, float)) and abs(alpha(0.1) - 1.0986) < 1e-3'], ['alpha(0.5) = 0 (a coin gets no say)', 'isinstance(alpha(0.5), (int, float)) and abs(alpha(0.5)) < 1e-9'], ['alpha(0.7) = -0.4236 (worse than a coin)', 'isinstance(alpha(0.7), (int, float)) and abs(alpha(0.7) + 0.4236) < 1e-3'], ['prints alpha(0.3) = 0.4236...', /alpha\(0\.3\) = 0\.4236/]],
    hint: 'return 0.5 * np.log((1 - eps) / eps)',
    sol: `import numpy as np

def alpha(eps):
    return 0.5 * np.log((1 - eps) / eps)

print("alpha(0.3) =", alpha(0.3))`,
    tg: { task: '<code>alpha(eps)</code>-a complete pannunga: <code>np.log</code> (natural log) vechu ½ ln((1 − ε)/ε) return pannanum. Checks vera values-oda-um call pannum.', plan: '(1 − eps) / eps kandupidi → np.log → 0.5-aal multiply → return.', hint: 'return 0.5 * np.log((1 - eps) / eps)' } },

  { label: 'Basic', title: 'Weighted error of a stump', task: 'Write <code>weighted_error(w, y, pred)</code>: the sum of the weights <code>w</code> at the positions where <code>pred</code> differs from <code>y</code> (all numpy arrays). The program prints ε₁ of the worked example.',
    starter: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def weighted_error(w, y, pred):
    # add the weights where pred != y
    return 0.0

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
print("eps1 =", round(weighted_error(w, y, pred), 4))`, input: '',
    tests: [['round 1: ε = 0.3', 'abs(float(weighted_error(np.full(10, 0.1), y, np.where(X < 2.5, 1, -1))) - 0.3) < 1e-9'], ['round 2: ε = 3/14 with unequal weights', `abs(float(weighted_error(np.array(${W2}), y, np.where(X < 8.5, 1, -1))) - 3/14) < 1e-9`], ['other data: ε = 0.6', 'abs(float(weighted_error(np.array([0.1, 0.2, 0.3, 0.4]), np.array([1, 1, -1, -1]), np.array([1, -1, -1, 1]))) - 0.6) < 1e-9'], ['prints eps1 = 0.3', /eps1 = 0\.3\b/]],
    hint: 'return w[pred != y].sum()',
    sol: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def weighted_error(w, y, pred):
    return w[pred != y].sum()

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
print("eps1 =", round(weighted_error(w, y, pred), 4))`,
    tg: { task: '<code>weighted_error(w, y, pred)</code> ezhudhunga: <code>pred</code>, <code>y</code>-la irundhu vithyaasamaa irukura positions-la <code>w</code> weights-oda sum (ellam numpy arrays). Program worked example-oda ε₁-a print pannum.', plan: 'pred != y oru True/False mask kudukkum → w[mask] → .sum() → return.', hint: 'return w[pred != y].sum()' } },

  { label: 'Basic', title: 'Update and normalise the weights', task: 'Write <code>update_weights(w, y, pred, alpha)</code>: multiply every weight by e<sup>−α·y·pred</sup> and divide by the sum, returning the new array. The checks look at rounds 1 and 2 of the worked example and at other data.',
    starter: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def update_weights(w, y, pred, alpha):
    # 1. multiply by np.exp(-alpha * y * pred)
    # 2. divide by the sum
    return w

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
print(np.round(update_weights(w, y, pred, 0.4236), 4))`, input: '',
    tests: [['round 1: wrong points 1/6, right points 1/14', 'np.allclose(update_weights(np.full(10, 0.1), y, np.where(X < 2.5, 1, -1), 0.5 * np.log(7 / 3)), [1/14] * 6 + [1/6] * 3 + [1/14])'], ['round 2: 1/22, 1/6, 7/66', `np.allclose(update_weights(np.array(${W2}), y, np.where(X < 8.5, 1, -1), 0.5 * np.log(11 / 3)), ${W3})`], ['other data: 5 points, one wrong, ε = 0.2', 'np.allclose(update_weights(np.full(5, 0.2), np.array([1, 1, 1, 1, -1]), np.array([1, 1, 1, 1, 1]), 0.5 * np.log(4)), [0.125, 0.125, 0.125, 0.125, 0.5])'], ['prints 0.1667 for the wrong points', /0\.1667/]],
    hint: 'w = w * np.exp(-alpha * y * pred) → return w / w.sum()',
    sol: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def update_weights(w, y, pred, alpha):
    w = w * np.exp(-alpha * y * pred)
    return w / w.sum()

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
print(np.round(update_weights(w, y, pred, 0.4236), 4))`,
    tg: { task: '<code>update_weights(w, y, pred, alpha)</code> ezhudhunga: ovvoru weight-ayum e<sup>−α·y·pred</sup>-aal multiply panni sum-aal divide panni pudhu array return pannanum. Checks worked example rounds 1, 2-ayum vera data-vaiyum paakkum.', plan: 'np.exp(-alpha * y * pred) vechu multiply → pudhu w-oda sum (Z) → w / Z return.', hint: 'w = w * np.exp(-alpha * y * pred) → return w / w.sum()' } },

  { label: 'Challenge', title: 'Find the best stump', task: 'Write <code>best_stump(X, y, w)</code> returning <code>(err, v, s)</code>: try every threshold v half-way between neighbouring sorted x values (plus one below the smallest and one above the largest), both signs s = +1 and −1 (prediction <code>np.where(X &lt; v, s, -s)</code>), and keep the smallest weighted error. On ties keep the <b>first</b> one found (smaller v, s = +1 first).',
    starter: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def best_stump(X, y, w):
    # thresholds: xs[0] - 0.5, midpoints, xs[-1] + 0.5
    # for every v and s in (1, -1): err = w[np.where(X < v, s, -s) != y].sum()
    return (1.0, 0.0, 1)

err, v, s = best_stump(X, y, np.full(10, 0.1))
print(f"best: x < {v} gives {s:+d}, eps = {err:.4f}")`, input: '',
    tests: [['round 1: x < 2.5 → +1, ε = 0.3 (first of the tie)', 'isinstance(best_stump(X, y, np.full(10, 0.1)), tuple) and abs(best_stump(X, y, np.full(10, 0.1))[0] - 0.3) < 1e-9 and best_stump(X, y, np.full(10, 0.1))[1:] == (2.5, 1)'], ['round 2 weights: x < 8.5 → +1', `isinstance(best_stump(X, y, np.array(${W2})), tuple) and best_stump(X, y, np.array(${W2}))[1:] == (8.5, 1)`], ['round 3 weights: x < 5.5 → −1, ε = 2/11', `isinstance(best_stump(X, y, np.array(${W3})), tuple) and best_stump(X, y, np.array(${W3}))[1:] == (5.5, -1) and abs(best_stump(X, y, np.array(${W3}))[0] - 2/11) < 1e-9`], ['other data (not 0 … 9): x < 25 → −1, ε = 0', "isinstance(best_stump(np.array([10, 20, 30, 40]), np.array([-1, -1, 1, 1]), np.full(4, 0.25)), tuple) and best_stump(np.array([10, 20, 30, 40]), np.array([-1, -1, 1, 1]), np.full(4, 0.25)) == (0.0, 25.0, -1)"], ['prints x < 2.5 gives +1', /x < 2\.5 gives \+1/]],
    hint: 'xs = np.unique(X); cuts = np.concatenate(([xs[0] - 0.5], (xs[:-1] + xs[1:]) / 2, [xs[-1] + 0.5])); two loops; keep (err, v, s) when err < best[0] - 1e-12.',
    sol: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

${PY_STUMP}

err, v, s = best_stump(X, y, np.full(10, 0.1))
print(f"best: x < {v} gives {s:+d}, eps = {err:.4f}")`,
    tg: { task: '<code>best_stump(X, y, w)</code> ezhudhunga, <code>(err, v, s)</code> return pannanum: sorted x values-la pakkathu pakkathu values naduvula ovvoru threshold v (smallest-ku keezha onnu, largest-ku mela onnu serthu), rendu signs s = +1, −1 (prediction <code>np.where(X &lt; v, s, -s)</code>) try panni, kammi weighted error-a vechukkonga. Tie-na <b>modhal</b>-a vechukkonga (chinna v, s = +1 first).', plan: 'np.unique → cuts → v-ku loop, s-ku loop → pred, err → best update (strictly smaller) → return best.', hint: 'xs = np.unique(X); cuts = np.concatenate(([xs[0] - 0.5], (xs[:-1] + xs[1:]) / 2, [xs[-1] + 0.5])); rendu loops; err < best[0] - 1e-12-na (err, v, s) vechukko.' } },

  { label: 'Challenge', title: 'The final weighted vote', task: 'Write <code>predict(model, X)</code>: <code>model</code> is a list of <code>(alpha, v, s)</code>. Add α · h(x) of every stump (h = <code>np.where(X &lt; v, s, -s)</code>) and return <code>np.sign</code> of the total. The checks use the worked-example model and another model where a plain majority vote would be wrong.',
    starter: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])
model = [(0.4236, 2.5, 1), (0.6496, 8.5, 1), (0.7520, 5.5, -1)]

def predict(model, X):
    F = np.zeros(len(X))
    # for every (alpha, v, s): F = F + alpha * h(X)
    return np.sign(F)

H = predict(model, X)
print("H =", H.astype(int))
print("accuracy:", np.mean(H == y))`, input: '',
    tests: [['worked example: H = y on all 10 points', 'np.array_equal(predict(model, X), y)'], ['weighted, not majority: α = 0.2, 0.3, 0.9', 'np.array_equal(predict([(0.2, 5, 1), (0.3, 5, 1), (0.9, 5, -1)], np.array([1, 8])), np.array([-1, 1]))'], ['one stump only', 'np.array_equal(predict([(0.5, 3.5, -1)], np.array([1, 2, 6])), np.array([-1, -1, 1]))'], ['prints accuracy: 1.0', /accuracy: 1\.0/]],
    hint: 'for alpha, v, s in model: F = F + alpha * np.where(X < v, s, -s)',
    sol: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])
model = [(0.4236, 2.5, 1), (0.6496, 8.5, 1), (0.7520, 5.5, -1)]

${PY_PRED}

H = predict(model, X)
print("H =", H.astype(int))
print("accuracy:", np.mean(H == y))`,
    tg: { task: '<code>predict(model, X)</code> ezhudhunga: <code>model</code> = <code>(alpha, v, s)</code> list. Ovvoru stump-oda α · h(x)-a add pannunga (h = <code>np.where(X &lt; v, s, -s)</code>), total-oda <code>np.sign</code> return pannunga. Checks worked-example model-ayum, plain majority vote thappaa pogura innoru model-ayum use pannum.', plan: 'F = zeros → model mela loop → F-la alpha × stump answer add → np.sign(F) return.', hint: 'for alpha, v, s in model: F = F + alpha * np.where(X < v, s, -s)' } },

  { label: 'Real-world', title: 'Breast-cancer screening with AdaBoostClassifier', story: 'A hospital lab wants a quick screening model from 30 cell measurements. You compare a single stump with AdaBoost of stumps, and use <code>staged_score</code> to see how many rounds are worth it.',
    task: 'Data and split are given. (1) Fit <code>stump = DecisionTreeClassifier(max_depth=1, random_state=0)</code> and store its test accuracy in <code>stump_acc</code>. (2) Fit <code>ada = AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0), n_estimators=50, random_state=0, **extra)</code> and store its test accuracy in <code>ada_acc</code>. (3) Put the test accuracies of all rounds in the list <code>staged</code> (use <code>staged_score</code>) and the round with the highest one (counting from 1) in <code>best_T</code>. Press <b>Run</b>.',
    starter: `import numpy as np
import sklearn
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import AdaBoostClassifier

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}

stump_acc = 0.0      # 1. one stump
ada_acc = 0.0        # 2. AdaBoost, 50 stumps
staged = []          # 3. test accuracy after every round
best_T = 0

print("stump:", round(stump_acc, 3), " AdaBoost:", round(ada_acc, 3), " best T:", best_T)`, input: '',
    tests: [['stump_acc is the stump\'s test accuracy (between 0.85 and 0.95)', 'isinstance(stump_acc, float) and 0.85 < stump_acc < 0.95'], ['ada_acc > 0.94 and better than the stump', 'isinstance(ada_acc, float) and ada_acc > 0.94 and ada_acc > stump_acc'], ['staged has 50 accuracies, the last equal to ada_acc', 'isinstance(staged, list) and len(staged) == 50 and abs(float(staged[-1]) - ada_acc) < 1e-9'], ['best_T is the round (from 1) of the highest staged accuracy', 'isinstance(staged, list) and len(staged) == 50 and isinstance(best_T, (int, np.integer)) and 1 <= best_T <= 50 and abs(float(staged[best_T - 1]) - max(staged)) < 1e-12'], ['prints the three results', /stump: 0\.\d+\s+AdaBoost: 0\.9\d+\s+best T: \d+/]],
    hint: 'stump_acc = float(DecisionTreeClassifier(...).fit(X_tr, y_tr).score(X_te, y_te)); staged = [float(a) for a in ada.staged_score(X_te, y_te)]; best_T = int(np.argmax(staged)) + 1',
    sol: `import numpy as np
import sklearn
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import AdaBoostClassifier

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
major, minor = [int(p) for p in sklearn.__version__.split(".")[:2]]
extra = {"algorithm": "SAMME"} if (major, minor) < (1, 6) else {}

stump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X_tr, y_tr)
stump_acc = float(stump.score(X_te, y_te))
ada = AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0),
                         n_estimators=50, random_state=0, **extra).fit(X_tr, y_tr)
ada_acc = float(ada.score(X_te, y_te))
staged = [float(a) for a in ada.staged_score(X_te, y_te)]
best_T = int(np.argmax(staged)) + 1

print("stump:", round(stump_acc, 3), " AdaBoost:", round(ada_acc, 3), " best T:", best_T)`,
    tg: { story: 'Oru hospital lab 30 cell measurements-la irundhu oru quick screening model venum nu kekkudhu. Oru stump-a stumps-oda AdaBoost-oda compare panni, evlo rounds worth nu <code>staged_score</code>-la paakkureenga.',
      task: 'Data, split kuduthirukku. (1) <code>stump = DecisionTreeClassifier(max_depth=1, random_state=0)</code> fit panni adhoda test accuracy-a <code>stump_acc</code>-la vechukkonga. (2) <code>ada = AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1, random_state=0), n_estimators=50, random_state=0, **extra)</code> fit panni test accuracy-a <code>ada_acc</code>-la. (3) Ella rounds-oda test accuracies-a <code>staged</code> list-la (<code>staged_score</code> use pannunga), adhigamaa irukura round-a (1-la irundhu ennu) <code>best_T</code>-la. <b>Run</b> press pannunga.',
      plan: 'stump fit → score → float. ada fit → score → float. staged_score-a list aakkunga → np.argmax + 1.', hint: 'stump_acc = float(DecisionTreeClassifier(...).fit(X_tr, y_tr).score(X_te, y_te)); staged = [float(a) for a in ada.staged_score(X_te, y_te)]; best_T = int(np.argmax(staged)) + 1' } },

  { label: 'Project', title: 'AdaBoost from scratch: will a student pass from attendance?', story: 'A college counsellor has the attendance (%) of 10 students and whether they passed. The pattern is not a single cut, so one stump is not enough. Build the whole AdaBoost.M1 with stumps, report every round, the final training accuracy and the theoretical error bound.',
    task: 'Write (1) <code>best_stump(X, y, w)</code> as in the earlier task; (2) <code>adaboost(X, y, T)</code> returning <code>(model, errs)</code>: <code>model</code> a list of <code>(alpha, v, s)</code> and <code>errs</code> the list of ε; <b>stop early</b> if ε ≥ 0.5, and before computing α replace ε by <code>max(eps, 1e-10)</code> so a perfect stump does not divide by zero; (3) <code>predict(model, X)</code>; (4) <code>bound(errs)</code> = ∏ 2√(ε(1 − ε)). The program then runs 10 rounds on the attendance data.',
    table: `<table class="t mini"><tr><th>attendance %</th><td>55</td><td>60</td><td>62</td><td>68</td><td>70</td><td>75</td><td>78</td><td>82</td><td>88</td><td>95</td></tr><tr><th>result</th><td>−1</td><td>−1</td><td>+1</td><td>−1</td><td>+1</td><td>+1</td><td>−1</td><td>+1</td><td>+1</td><td>+1</td></tr></table>`,
    starter: `import numpy as np

${PROJ_DATA}

def best_stump(X, y, w):
    return (0.5, 0.0, 1)

def adaboost(X, y, T):
    model, errs = [], []
    # every round: best stump -> stop if eps >= 0.5 -> cap eps -> alpha -> update w
    return model, errs

def predict(model, X):
    return np.zeros(len(X))

def bound(errs):
    # product of 2 * sqrt(e * (1 - e))
    return 1.0
${PROJ_TAIL}`,
    sol: `import numpy as np

${PROJ_DATA}

${PY_STUMP}

def adaboost(X, y, T):
    w = np.full(len(X), 1 / len(X))
    model, errs = [], []
    for t in range(T):
        err, v, s = best_stump(X, y, w)
        if err >= 0.5:
            break
        err = max(err, 1e-10)
        alpha = 0.5 * np.log((1 - err) / err)
        pred = np.where(X < v, s, -s)
        w = w * np.exp(-alpha * y * pred)
        w = w / w.sum()
        model.append((alpha, v, s))
        errs.append(err)
    return model, errs

${PY_PRED}

def bound(errs):
    b = 1.0
    for e in errs:
        b = b * 2 * np.sqrt(e * (1 - e))
    return b
${PROJ_TAIL}`,
    input: '',
    tests: [['10-point example: errors 0.3, 3/14, 2/11', "isinstance(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3), tuple) and len(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3)[1]) == 3 and np.allclose(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3)[1], [0.3, 3/14, 2/11])"], ['10-point example: α = 0.4236, 0.6496, 0.7520 and H = y', "isinstance(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3), tuple) and len(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3)[0]) == 3 and np.allclose([m[0] for m in adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3)[0]], [0.4236, 0.6496, 0.7520], atol=1e-3) and np.array_equal(predict(adaboost(np.arange(10), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]), 3)[0], np.arange(10)), np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1]))"], ['bound([0.3, 3/14, 2/11]) = 0.5802', 'isinstance(bound([0.3, 3/14, 2/11]), (int, float)) and abs(bound([0.3, 3/14, 2/11]) - 0.5802) < 1e-3'], ['a perfect stump (ε = 0) does not crash and is kept', "isinstance(adaboost(np.array([1, 2, 3, 4]), np.array([1, 1, -1, -1]), 2), tuple) and len(adaboost(np.array([1, 2, 3, 4]), np.array([1, 1, -1, -1]), 2)[0]) >= 1 and np.array_equal(predict(adaboost(np.array([1, 2, 3, 4]), np.array([1, 1, -1, -1]), 2)[0], np.array([1, 2, 3, 4])), np.array([1, 1, -1, -1]))"], ['attendance data, 10 rounds: training accuracy 1.0', 'isinstance(adaboost(X, y, 10), tuple) and len(adaboost(X, y, 10)[0]) == 10 and np.mean(predict(adaboost(X, y, 10)[0], X) == y) == 1.0'], ['prints accuracy 1.0 and bound 0.3279', /training accuracy: 1\.0[\s\S]*error bound: 0\.3279/]],
    hint: 'adaboost: w = 1/N; loop T times: (err, v, s) = best_stump → if err >= 0.5: break → err = max(err, 1e-10) → alpha → pred → w update → append. bound: multiply 2 * sqrt(e * (1 - e)) over errs.',
    tg: { story: 'Oru college counsellor kitta 10 students-oda attendance (%), avanga pass aanaangalaa nu irukku. Pattern oru cut illa, so oru stump podhaadhu. Stumps-oda mottha AdaBoost.M1-a kattunga, ovvoru round, final training accuracy, theoretical error bound report pannunga.',
      task: '(1) Munnaadi task maadhiri <code>best_stump(X, y, w)</code>; (2) <code>(model, errs)</code> return pannura <code>adaboost(X, y, T)</code>: <code>model</code> = <code>(alpha, v, s)</code> list, <code>errs</code> = ε list; ε ≥ 0.5-na <b>seekiram nirutthunga</b>, α kandupidikka munnaadi ε-a <code>max(eps, 1e-10)</code>-aal maathunga (perfect stump 0-aal divide aagaama); (3) <code>predict(model, X)</code>; (4) <code>bound(errs)</code> = ∏ 2√(ε(1 − ε)) — ellathaiyum ezhudhunga. Appuram program attendance data-la 10 rounds run pannum.',
      plan: '(1) best_stump: cuts, rendu loops. (2) adaboost: w = 1/N → T thadava: stump → ε ≥ 0.5 check → cap → α → w update, normalise → append. (3) predict: Σ α·h → sign. (4) bound: 1-la start, ovvoru ε-kkum 2√(ε(1 − ε)) multiply.', hint: 'adaboost: w = 1/N; T thadava loop: (err, v, s) = best_stump → err >= 0.5-na break → err = max(err, 1e-10) → alpha → pred → w update → append. bound: errs mela 2 * sqrt(e * (1 - e)) multiply.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'The missed points get lighter, not heavier',
    story: 'Kavya spends more time on the questions she got wrong in the last mock test. AdaBoost does the same with weights. In round 1 of the worked example, the stump "x &lt; 2.5 → +1" (α = ½ ln(7/3) = 0.4236) misses 3 of the 10 points (x = 6, 7, 8). After the update these 3 points should be heavier: 1/6 = 0.1667 each, together exactly 0.5, and the 7 correct points 1/14 = 0.0714 each. Run the code: the missed points have become lighter (0.0517) and the easy ones heavier (0.1207).',
    task: 'Make <code>update_weights(w, y, pred, alpha)</code> correct: it returns the weights for the next round, normalised so that they add up to 1. Change only the line that is wrong.',
    starter: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def update_weights(w, y, pred, alpha):
    miss = pred != y
    w = np.where(miss, w * np.exp(-alpha), w * np.exp(alpha))
    return w / w.sum()

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
new_w = update_weights(w, y, pred, 0.5 * np.log(7 / 3))
print(np.round(new_w, 4))
print("weight of the 3 missed points:", round(new_w[6:9].sum(), 4))`, input: '',
    tests: [['round 1: the 3 missed points get 1/6 each, the 7 others 1/14', '(lambda r: isinstance(r, np.ndarray) and np.allclose(r, [1/14] * 6 + [1/6] * 3 + [1/14]))(update_weights(np.full(10, 0.1), y, np.where(X < 2.5, 1, -1), 0.5 * np.log(7 / 3)))'],
      ['round 2 (stump x < 8.5, other weights): 1/22, 1/6, 7/66', `(lambda r: isinstance(r, np.ndarray) and np.allclose(r, ${W3}))(update_weights(np.array(${W2}), y, np.where(X < 8.5, 1, -1), 0.5 * np.log(11 / 3)))`],
      ['other data: 5 points, one missed, α = ½ ln 4 → four × 0.125 and 0.5', '(lambda r: isinstance(r, np.ndarray) and np.allclose(r, [0.125, 0.125, 0.125, 0.125, 0.5]) and abs(r.sum() - 1) < 1e-9)(update_weights(np.full(5, 0.2), np.array([1, 1, 1, 1, -1]), np.array([1, 1, 1, 1, 1]), 0.5 * np.log(4)))'],
      ['prints 0.5 for the 3 missed points together', /missed points: 0\.5\b/]],
    hint: 'A miss must grow and a correct point must shrink: the missed points get w * np.exp(alpha), the others w * np.exp(-alpha). This is the same as w * np.exp(-alpha * y * pred).',
    sol: `import numpy as np

X = np.arange(10)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])

def update_weights(w, y, pred, alpha):
    miss = pred != y
    w = np.where(miss, w * np.exp(alpha), w * np.exp(-alpha))
    return w / w.sum()

w = np.full(10, 0.1)
pred = np.where(X < 2.5, 1, -1)
new_w = update_weights(w, y, pred, 0.5 * np.log(7 / 3))
print(np.round(new_w, 4))
print("weight of the 3 missed points:", round(new_w[6:9].sum(), 4))`,
    why: 'The two factors were swapped: the missed points were multiplied by e<sup>−α</sup> (they shrank) and the correct points by e<sup>+α</sup> (they grew). The next stump would then study the easy points even more and ignore the hard ones, the opposite of what Kavya does with her wrong questions. AdaBoost\'s update is w · e<sup>−α·y·h(x)</sup>: for a miss y·h(x) = −1, so the factor is e<sup>+α</sup>. After normalising, the missed points always hold exactly half of the total weight (here 3 × 1/6 = 0.5), so the old stump is only a coin toss on the new weights and the next stump must find something new. <b>Rule:</b> boosting raises the weights of the mistakes, lowers the weights of the correct points, and then normalises them to sum to 1.',
    tg: { story: 'Kavya pona mock test-la thappaana questions-la adhiga neram selavu pannuvaanga. AdaBoost weights-oda adhaye pannum. Worked example-oda round 1-la stump "x &lt; 2.5 → +1" (α = ½ ln(7/3) = 0.4236) 10 points-la 3-a miss pannudhu (x = 6, 7, 8). Update-ku appuram indha 3 points heavy aaganum: ovvonnum 1/6 = 0.1667, mottham sariyaa 0.5; 7 sari points ovvonnum 1/14 = 0.0714. Code-a run pannunga: miss aana points light aayiduchu (0.0517), easy points heavy aayiduchu (0.1207).',
      task: '<code>update_weights(w, y, pred, alpha)</code>-a sariyaakkunga: adutha round-oda weights-a, total 1 aagura maadhiri normalise panni return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → x = 6, 7, 8-oda weights 0.1667 illa 0.0517 nu paarunga → np.where line-la miss-ku endha factor, sari-ku endha factor nu paarunga → miss valaranum, sari kurayanum.',
      hint: 'Miss valaranum, sari point kurayanum: miss aana points-ku w * np.exp(alpha), matha points-ku w * np.exp(-alpha). Idhu w * np.exp(-alpha * y * pred)-um same.',
      why: 'Rendu factors maari irundhuchu: miss aana points e<sup>−α</sup>-aal multiply aagi kurainjuchu, sari points e<sup>+α</sup>-aal valarndhuchu. Appo adutha stump easy points-a innum adhigamaa padichu kashtamaana points-a vittudum, Kavya thappaana questions-kku pannuradhukku opposite. AdaBoost update w · e<sup>−α·y·h(x)</sup>: miss-ku y·h(x) = −1, so factor e<sup>+α</sup>. Normalise panna appuram miss aana points eppovum mottha weight-la sariyaa paadhi vechirukkum (inga 3 × 1/6 = 0.5), so pudhu weights-la pazhaya stump coin toss maadhiri dhaan, adutha stump pudhusaa edhaavadhu kandupidikkanum. <b>Rule:</b> boosting thappugal-oda weights-a yethi, sari points-oda weights-a kuraichu, appuram total 1 aagura maadhiri normalise pannum.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /np\.log10\s*\(/, en: 'AdaBoost uses the <b>natural</b> log: <code>np.log</code>, not <code>np.log10</code>. With log<sub>10</sub>, α for ε = 0.3 becomes 0.1840 instead of 0.4236.', tg: 'AdaBoost <b>natural</b> log use pannum: <code>np.log</code>, <code>np.log10</code> illa. log<sub>10</sub>-la ε = 0.3-ku α 0.4236-ku badhil 0.1840 aagum.' },
  { code: /np\.log\(\s*\(?\s*eps\s*\/\s*\(\s*1\s*-\s*eps\s*\)/, en: 'The fraction is upside down: α = ½ ln(<b>(1 − ε) / ε</b>). With ε/(1 − ε) every good stump gets a negative α.', tg: 'Fraction thalaikeezha irukku: α = ½ ln(<b>(1 − ε) / ε</b>). ε/(1 − ε)-la ovvoru nalla stump-kkum negative α varum.' },
  { code: /alpha\s*=\s*np\.log\(/, no: /0\.5\s*\*\s*np\.log|np\.log\([^\n]*\)\s*\/\s*2/, en: 'You forgot the <b>½</b>: α = 0.5 * np.log((1 − ε) / ε). Without it every α is doubled (that is what scikit-learn\'s SAMME stores, but our checks use the AdaBoost.M1 formula).', tg: '<b>½</b> marandhutteenga: α = 0.5 * np.log((1 − ε) / ε). Adhu illa-na ovvoru α-vum double (scikit-learn SAMME adhai dhaan store pannum, aana namma checks AdaBoost.M1 formula use pannum).' },
  { code: /np\.exp\(\s*alpha\s*\*\s*y\s*\*\s*pred\s*\)/, en: 'The sign in the exponent is wrong: use <code>np.exp(-alpha * y * pred)</code>. With +α the <b>correct</b> points grow and the mistakes shrink, the opposite of boosting.', tg: 'Exponent sign thappu: <code>np.exp(-alpha * y * pred)</code> use pannunga. +α-la <b>sari</b> points valarum, thappugal kurayum, boosting-ku opposite.' },
  { code: /w\s*=\s*w\s*\*\s*np\.exp\(/, no: /\/\s*w\.sum\(\)|\/\s*np\.sum\(\s*w\s*\)|\/\s*Z\b|\/=/, en: 'After multiplying, <b>normalise</b>: <code>w = w / w.sum()</code>. Otherwise the weights do not add up to 1 and ε of the next round is wrong.', tg: 'Multiply-ku appuram <b>normalise</b> pannunga: <code>w = w / w.sum()</code>. Illa-na weights total 1 aagaadhu, adutha round ε thappaagum.' },
  { code: /\(\s*pred\s*!=\s*y\s*\)\.sum\(\)|np\.sum\(\s*pred\s*!=\s*y\s*\)/, no: /w\s*\[\s*pred\s*!=\s*y\s*\]/, en: 'ε is the <b>sum of the weights</b> of the wrong points (<code>w[pred != y].sum()</code>), not the number of mistakes.', tg: 'ε = thappu points-oda <b>weights sum</b> (<code>w[pred != y].sum()</code>), thappugal ennikkai illa.' },
  { err: /divide by zero|ZeroDivisionError|inf/, en: 'A stump with ε = 0 makes <code>(1 - eps) / eps</code> divide by zero. Cap it first: <code>eps = max(eps, 1e-10)</code>.', tg: 'ε = 0 irukura stump <code>(1 - eps) / eps</code>-la 0-aal divide pannum. Modhalla cap pannunga: <code>eps = max(eps, 1e-10)</code>.' },
  { err: /base_estimator/, en: '<code>base_estimator</code> was renamed to <b><code>estimator</code></b> in scikit-learn 1.2 and removed in 1.4: write <code>AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1))</code>.', tg: '<code>base_estimator</code> scikit-learn 1.2-la <b><code>estimator</code></b> nu peru maarudhu, 1.4-la remove: <code>AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1))</code> nu ezhudhunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define boosting.', co: 'CO3', k: 'K1',
      a: '<b>Boosting</b> is an ensemble method that trains weak learners <b>sequentially</b>; each new learner gives more importance to the training examples misclassified by the previous learners, and the final model is a <b>weighted vote</b> of all learners, H(x) = sign(Σ α<sub>t</sub>h<sub>t</sub>(x)). Example: AdaBoost.',
      tg: { q: 'Boosting define pannunga.', a: 'Weak learners-a onnu appuram onnu train pannum, munnaadi thappu panna examples-ku adhiga importance, kadaisila weighted vote. Formula H(x) = sign(Σ α h) + AdaBoost example ezhudhunga.' } },
    { q: 'What is a weak learner? Give an example.', co: 'CO3', k: 'K1',
      a: 'A <b>weak learner</b> is a classifier whose error is only slightly below 0.5 (slightly better than random guessing) on any weighting of the data. Example: a <b>decision stump</b>, a one-level decision tree such as "x &lt; 2.5 → +1, else −1".',
      tg: { q: 'Weak learner na enna? Oru example.', a: 'Random guess-a vida konjam mattum better (error 0.5-ku konjam keezha). Example decision stump, "x < 2.5 → +1, illa-na −1" maadhiri.' } },
    { q: 'What is a decision stump? Why is it used in AdaBoost?', co: 'CO3', k: 'K2',
      a: 'A decision stump is a decision tree with <b>one split</b> and two leaves: h(x) = s if x<sub>j</sub> &lt; v else −s. It is fast, has high bias and low variance, and is just better than chance, which is exactly what boosting needs; boosting then reduces the bias by combining many stumps.',
      tg: { q: 'Decision stump na enna? AdaBoost-la yen use pannuvaanga?', a: 'Oru split, rendu leaves. Fast, high bias, chance-a vida konjam better — boosting-ku adhu dhaan venum; niraiya stumps serthu bias kurayum.' } },
    { q: 'Write the formula for the weighted error ε<sub>t</sub> of the t-th weak learner.', co: 'CO3', k: 'K1',
      a: `${tex(R`\varepsilon_t = \sum_{i=1}^{N} w_i^{(t)}\,[h_t(x_i) \ne y_i]`)} — the sum of the current weights of the misclassified points (weights add to 1). In round 1 with w = 1/N it is simply (number of mistakes)/N, e.g. 3/10 = 0.3.`,
      tg: { q: 'ε_t formula ezhudhunga.', a: 'Thappaana points-oda current weights sum. Round 1-la mistakes/N, eg 3/10 = 0.3 nu example kudunga.' } },
    { q: 'Write the formula for the learner weight α<sub>t</sub>. When is α<sub>t</sub> = 0?', co: 'CO3', k: 'K1',
      a: `${tex(R`\alpha_t = \tfrac12 \ln\frac{1-\varepsilon_t}{\varepsilon_t}`)} α<sub>t</sub> = 0 when ε<sub>t</sub> = 0.5 (the learner is no better than a coin toss; ln 1 = 0). α grows as ε decreases and is negative for ε &gt; 0.5.`,
      tg: { q: 'α_t formula, α_t = 0 eppo?', a: '½ ln((1 − ε)/ε); ε = 0.5-la ln 1 = 0. ε kurayum bodhu α valarum, ε > 0.5-la negative nu serthu sollunga.' } },
    { q: 'A weak learner has weighted error 0.25. Compute its α.', co: 'CO3', k: 'K3',
      a: `${tex(R`\alpha = \tfrac12 \ln\frac{0.75}{0.25} = \tfrac12 \ln 3 = \tfrac12 (1.0986) = 0.5493`)}`,
      tg: { q: 'Weighted error 0.25. α kandupidinga.', a: 'Odds 3, ln 3 = 1.0986, paadhi 0.5493.' } },
    { q: 'Write the weight update rule of AdaBoost.M1.', co: 'CO3', k: 'K1',
      a: `${tex(R`w_i^{(t+1)} = \frac{w_i^{(t)} \exp(-\alpha_t y_i h_t(x_i))}{Z_t}`)} Since y·h = +1 for a correct point and −1 for a wrong point, wrong points are multiplied by e<sup>α</sup> &gt; 1 and correct points by e<sup>−α</sup> &lt; 1; Z<sub>t</sub> normalises the weights to sum 1.`,
      tg: { q: 'Weight update rule ezhudhunga.', a: 'w·exp(−α y h)/Z. y·h = +1 sari, −1 thappu; thappu ×e^α, sari ×e^−α; Z normalise.' } },
    { q: 'What is Z<sub>t</sub> in AdaBoost? Give its value at the optimal α<sub>t</sub>.', co: 'CO3', k: 'K2',
      a: `Z<sub>t</sub> is the <b>normalisation factor</b>: the sum of the weights after multiplying by e<sup>−α y h</sup>, so that the new weights form a distribution. ${tex(R`Z_t = (1-\varepsilon_t)e^{-\alpha_t} + \varepsilon_t e^{\alpha_t} = 2\sqrt{\varepsilon_t(1-\varepsilon_t)}`)} at the optimal α (e.g. 0.9165 for ε = 0.3).`,
      tg: { q: 'Z_t enna? Optimal α-la value?', a: 'Multiply-ku appuram weights sum, normalise panna use aagum. 2√(ε(1 − ε)); ε = 0.3-ku 0.9165.' } },
    { q: 'Why are the class labels coded as +1 and −1 in AdaBoost.M1?', co: 'CO3', k: 'K2',
      a: 'With y, h(x) ∈ {−1, +1} the product y·h(x) is <b>+1 for a correct prediction and −1 for a wrong one</b>, so a single formula exp(−α y h) shrinks correct weights and grows wrong ones, and the final class is simply the sign of Σ α h(x).',
      tg: { q: 'Labels yen +1, −1?', a: 'y·h sari-na +1, thappu-na −1 — ore formula exp(−α y h) rendaiyum handle pannum; final class sign(Σ α h).' } },
    { q: 'What happens in AdaBoost if a weak learner has ε<sub>t</sub> &gt; 0.5?', co: 'CO3', k: 'K2',
      a: 'Then α<sub>t</sub> &lt; 0: the learner is worse than random. AdaBoost.M1 <b>stops</b> when ε<sub>t</sub> ≥ 0.5. For a stump learner this never needs to happen, because flipping the sign of the stump gives error 1 − ε<sub>t</sub> &lt; 0.5.',
      tg: { q: 'ε_t > 0.5-na enna aagum?', a: 'α < 0, random-a vida mosam; M1 nikkum. Stump-a flip panna error 1 − ε < 0.5 nu sollunga.' } },
    { q: 'Write the final strong classifier produced by AdaBoost.', co: 'CO3', k: 'K1',
      a: `${tex(R`H(x) = \text{sign}\Big(\sum_{t=1}^{T} \alpha_t h_t(x)\Big)`)} a weighted majority vote in which each weak learner votes with weight α<sub>t</sub>; accurate learners have larger α.`,
      tg: { q: 'Final strong classifier ezhudhunga.', a: 'sign(Σ α_t h_t(x)): weighted majority vote, accurate learners-ku periya α.' } },
    { q: 'Give any two differences between bagging and boosting.', co: 'CO3', k: 'K2',
      a: '(1) Bagging trains models <b>in parallel</b> on bootstrap samples; boosting trains them <b>sequentially</b> on re-weighted data. (2) Bagging combines by an equal vote and mainly reduces <b>variance</b>; boosting uses a weighted vote (α<sub>t</sub>) and mainly reduces <b>bias</b>. (Also: boosting is more sensitive to label noise.)',
      tg: { q: 'Bagging, boosting rendu vithyaasam.', a: 'Parallel vs sequential; equal vote/variance vs weighted vote/bias. Noise sensitivity-um sollalaam.' } },
    { q: 'State the training error bound of AdaBoost.', co: 'CO3', k: 'K1',
      a: `${tex(R`\frac{1}{N}\sum_i [H(x_i) \ne y_i] \le \prod_{t=1}^{T} 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \le \exp\Big(-2\sum_t \gamma_t^2\Big),\ \gamma_t = \tfrac12 - \varepsilon_t`)} So the training error falls exponentially as long as every ε<sub>t</sub> &lt; 0.5.`,
      tg: { q: 'Training error bound sollunga.', a: '∏ 2√(ε(1 − ε)) ≤ exp(−2Σγ²); ε < 0.5 irukura varaikkum exponential-aa kurayum.' } },
    { q: 'Compute Z for a round with ε = 0.1 and the new weight of a misclassified point that had weight 0.05.', co: 'CO3', k: 'K3',
      a: `${tex(R`Z = 2\sqrt{0.1 \times 0.9} = 2(0.3) = 0.6`)} New weight of the wrong point = w/(2ε) = 0.05/0.2 = <b>0.25</b>.`,
      tg: { q: 'ε = 0.1-ku Z, 0.05 weight thappu point-oda pudhu weight.', a: 'Z = 2√0.09 = 0.6; thappu ÷ 2ε = 0.05/0.2 = 0.25.' } },
    { q: 'Why is AdaBoost sensitive to noisy labels and outliers?', co: 'CO3', k: 'K2',
      a: 'AdaBoost minimises the exponential loss; the weight of a point is ∝ e<sup>−y F(x)</sup>. A mislabelled point is misclassified again and again, its margin stays negative and its weight grows <b>exponentially</b>, so later learners concentrate on fitting the noise. Remedies: early stopping, smaller learning rate, cleaner labels or a robust loss.',
      tg: { q: 'AdaBoost yen noisy labels-ku sensitive?', a: 'Weight ∝ e^{−yF}; thappu label point eppovum thappu, weight exponential-aa valarum, learners noise-a thurathum. Theervugal sollunga.' } },
    { q: 'Which loss function does AdaBoost minimise? Write it.', co: 'CO3', k: 'K1',
      a: `The <b>exponential loss</b>: ${tex(R`L = \sum_{i} \exp(-y_i F(x_i)),\ F(x) = \sum_t \alpha_t h_t(x)`)} AdaBoost is forward stagewise additive modelling with this loss (Friedman, Hastie, Tibshirani 2000).`,
      tg: { q: 'AdaBoost endha loss-a minimise pannum?', a: 'Exponential loss Σ exp(−y F(x)); forward stagewise additive modelling nu sollunga.' } },
    { q: 'After an AdaBoost weight update, what is the total weight of the misclassified points? Justify.', co: 'CO3', k: 'K2',
      a: `Exactly <b>½</b>. Each wrong weight becomes w/(2ε), and the wrong weights together had ε, so their new total is ${tex(R`\varepsilon / (2\varepsilon) = \tfrac12`)}. Hence the stump just used has error 0.5 on the new weights and cannot be chosen again.`,
      tg: { q: 'Update-ku appuram thappu points mottha weight enna? Yen?', a: 'Sariyaa ½: ε/(2ε). Adhanaala ippo use panna stump-ku adutha round error 0.5.' } },
    { q: 'Ten points have weight 0.1 each and the first stump misclassifies 3 of them. Find the new weights.', co: 'CO3', k: 'K3',
      a: `ε = 0.3. Wrong points: ${tex(R`\frac{0.1}{2(0.3)} = \tfrac16 = 0.1667`)} Correct points: ${tex(R`\frac{0.1}{2(0.7)} = \tfrac{1}{14} = 0.0714`)} Check: 3(1/6) + 7(1/14) = 0.5 + 0.5 = 1.`,
      tg: { q: '10 points 0.1 weight, first stump 3 thappu. Pudhu weights?', a: 'ε = 0.3; thappu 1/6, sari 1/14; total 1 check.' } },
    { q: 'What is the margin of a training example in AdaBoost?', co: 'CO3', k: 'K2',
      a: 'The margin is y<sub>i</sub>F(x<sub>i</sub>) (often divided by Σα<sub>t</sub>): positive when the example is classified correctly, and larger when the vote is more confident. AdaBoost keeps increasing small margins, which helps explain why test error can keep falling after the training error reaches 0.',
      tg: { q: 'Margin na enna?', a: 'y·F(x): sari-na positive, periyadhu = confident. AdaBoost chinna margins-a yetthum.' } },
    { q: 'How do you build AdaBoost with decision stumps in scikit-learn? What does learning_rate do?', co: 'CO3', k: 'K2',
      a: '<code>AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1), n_estimators=T)</code> (the old name <code>base_estimator</code> is removed). <code>learning_rate</code> multiplies each α<sub>t</sub> (shrinkage): smaller values need more rounds but usually generalise better.',
      tg: { q: 'scikit-learn-la stumps-oda AdaBoost epdi? learning_rate enna pannum?', a: 'AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1)); learning_rate ovvoru α-vaiyum surukkum.' } },
  ],
  partB: [
    { q: 'Explain the AdaBoost.M1 algorithm with pseudocode. Explain the role of the sample weights, the weighted error, the learner weight and the final classifier.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Sequential ensemble of weak learners; each round re-weights the data to focus on previous mistakes; weighted vote.</li>
        <li><b>Pseudocode</b> <span class="mk">5 marks</span> Input (x<sub>i</sub>, y<sub>i</sub>), y ∈ {−1, +1}. w<sub>i</sub> = 1/N. For t = 1 … T: fit h<sub>t</sub> minimising ε<sub>t</sub> = Σ w<sub>i</sub>[h<sub>t</sub>(x<sub>i</sub>) ≠ y<sub>i</sub>]; if ε<sub>t</sub> ≥ 0.5 stop; α<sub>t</sub> = ½ ln((1 − ε<sub>t</sub>)/ε<sub>t</sub>); w<sub>i</sub> ← w<sub>i</sub>e<sup>−α<sub>t</sub>y<sub>i</sub>h<sub>t</sub>(x<sub>i</sub>)</sup>/Z<sub>t</sub>. Output H(x) = sign(Σ α<sub>t</sub>h<sub>t</sub>(x)).</li>
        <li><b>Weights</b> <span class="mk">2 marks</span> A distribution over examples; misclassified points ×e<sup>α</sup>, correct ×e<sup>−α</sup>; after normalising, the mistakes hold exactly ½.</li>
        <li><b>ε and α</b> <span class="mk">2 marks</span> ε = total weight of mistakes; α large for small ε, 0 at ε = 0.5.</li>
        <li><b>Final classifier and example</b> <span class="mk">2 marks</span> Weighted vote; e.g. on the 10-point data, 3 stumps with α = 0.4236, 0.6496, 0.7520 give zero training error.</li></ol>`,
      tg: { q: 'AdaBoost.M1 algorithm-a pseudocode-oda explain pannunga; weights, ε, α, final classifier role.', a: 'Plan: idea → 9-line pseudocode → weights (thappu ×e^α, ½ fact) → ε, α meaning → final vote + 10-point example result.' } },
    { q: 'Ten training points x = 0, 1, …, 9 have labels +1, +1, +1, −1, −1, −1, +1, +1, +1, −1. Using decision stumps of the form "x &lt; v" as weak learners, run AdaBoost.M1 for three rounds. Show the weights, ε<sub>t</sub>, α<sub>t</sub>, Z<sub>t</sub> and normalised weights in every round, and give the final classifier and its training error.', marks: 15, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Round 1</b> <span class="mk">4 marks</span> w = 0.1. Best stump h<sub>1</sub>: x &lt; 2.5 → +1 (wrong at 6, 7, 8; ties with 8.5). ε<sub>1</sub> = 0.3, α<sub>1</sub> = ½ ln(7/3) = 0.4236, Z<sub>1</sub> = 0.9165. New w: 1/14 = 0.0714 (x = 0–5, 9), 1/6 = 0.1667 (x = 6, 7, 8).</li>
        <li><b>Round 2</b> <span class="mk">4 marks</span> h<sub>2</sub>: x &lt; 8.5 → +1 (wrong at 3, 4, 5). ε<sub>2</sub> = 3/14 = 0.2143, α<sub>2</sub> = ½ ln(11/3) = 0.6496, Z<sub>2</sub> = 0.8207. New w: 1/22 = 0.0455 (0, 1, 2, 9), 1/6 = 0.1667 (3, 4, 5), 7/66 = 0.1061 (6, 7, 8).</li>
        <li><b>Round 3</b> <span class="mk">4 marks</span> h<sub>3</sub>: x &lt; 5.5 → −1, else +1 (wrong at 0, 1, 2, 9). ε<sub>3</sub> = 4/22 = 0.1818, α<sub>3</sub> = ½ ln(9/2) = 0.7520, Z<sub>3</sub> = 0.7714. New w: 1/8 (0, 1, 2, 9), 11/108 (3, 4, 5), 7/108 (6, 7, 8).</li>
        <li><b>Final classifier</b> <span class="mk">3 marks</span> H(x) = sign(0.4236h<sub>1</sub> + 0.6496h<sub>2</sub> + 0.7520h<sub>3</sub>); F = +0.3213 (x ≤ 2), −0.5260 (3–5), +0.9780 (6–8), −0.3213 (x = 9): all correct, training error 0 (it was 3/10 after rounds 1 and 2). Bound ∏Z = 0.5802.</li></ol>`,
      tg: { q: 'Classic 10-point data-la stumps-oda AdaBoost.M1 moonu rounds: weights, ε, α, Z, normalised weights, final classifier, training error.', a: 'Plan: R1 (0.3, 0.4236, 1/14 & 1/6) → R2 (3/14, 0.6496, 1/22, 1/6, 7/66) → R3 (2/11, 0.7520) → F naalu regions-la → 0 error, bound 0.5802.' } },
    { q: 'Derive the expression for α<sub>t</sub> in AdaBoost by minimising the normaliser Z<sub>t</sub>. Show that Z<sub>t</sub> = 2√(ε<sub>t</sub>(1 − ε<sub>t</sub>)) and discuss the cases ε<sub>t</sub> → 0, ε<sub>t</sub> = 0.5 and ε<sub>t</sub> &gt; 0.5.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Z as a function of α</b> <span class="mk">3 marks</span> ${tex(R`Z(\alpha) = \sum_i w_i e^{-\alpha y_i h(x_i)} = (1-\varepsilon)e^{-\alpha} + \varepsilon e^{\alpha}`)}</li>
        <li><b>Minimise</b> <span class="mk">4 marks</span> ${tex(R`Z'(\alpha) = -(1-\varepsilon)e^{-\alpha} + \varepsilon e^{\alpha} = 0 \Rightarrow e^{2\alpha} = \frac{1-\varepsilon}{\varepsilon} \Rightarrow \alpha = \tfrac12 \ln\frac{1-\varepsilon}{\varepsilon}`)}; Z'' &gt; 0 so it is a minimum.</li>
        <li><b>Z at the optimum</b> <span class="mk">3 marks</span> ${tex(R`Z = (1-\varepsilon)\sqrt{\tfrac{\varepsilon}{1-\varepsilon}} + \varepsilon\sqrt{\tfrac{1-\varepsilon}{\varepsilon}} = 2\sqrt{\varepsilon(1-\varepsilon)}`)}; e.g. ε = 0.3 → 0.9165.</li>
        <li><b>Cases</b> <span class="mk">3 marks</span> ε → 0: α → ∞ (perfect learner dominates; cap ε). ε = 0.5: α = 0, Z = 1, nothing learnt, M1 stops. ε &gt; 0.5: α &lt; 0, worse than chance; flip the learner (error 1 − ε) or stop.</li></ol>`,
      tg: { q: 'Z_t-a minimise panni α_t derive pannunga; Z = 2√(ε(1 − ε)) kaattunga; ε → 0, 0.5, > 0.5 cases.', a: 'Plan: Z(α) = (1−ε)e^{−α} + εe^{α} → derivative = 0 → α formula → back-substitute → moonu cases.' } },
    { q: 'Prove that the training error of the AdaBoost classifier is bounded by ∏<sub>t</sub> Z<sub>t</sub>, and hence by exp(−2Σγ<sub>t</sub>²). Compute the bound for the three rounds of the 10-point example and compare it with the actual training error.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Unroll the weights</b> <span class="mk">3 marks</span> ${tex(R`w_i^{(T+1)} = \frac{e^{-y_i F(x_i)}}{N \prod_t Z_t}`)}; since Σ w<sup>(T+1)</sup> = 1, ${tex(R`\prod_t Z_t = \frac1N \sum_i e^{-y_i F(x_i)}`)}.</li>
        <li><b>0–1 loss ≤ exponential loss</b> <span class="mk">3 marks</span> If H(x<sub>i</sub>) ≠ y<sub>i</sub> then y<sub>i</sub>F(x<sub>i</sub>) ≤ 0 and e<sup>−yF</sup> ≥ 1; so training error ≤ (1/N)Σe<sup>−yF</sup> = ∏Z<sub>t</sub>.</li>
        <li><b>Exponential form</b> <span class="mk">2 marks</span> Z = 2√(ε(1 − ε)) = √(1 − 4γ²) ≤ e<sup>−2γ²</sup>.</li>
        <li><b>Numbers</b> <span class="mk">4 marks</span> Z = 0.9165, 0.8207, 0.7714 → ∏ = 0.5802; γ = 0.2, 0.2857, 0.3182, Σγ² = 0.2229, e<sup>−0.4457</sup> = 0.6403.</li>
        <li><b>Comparison</b> <span class="mk">1 mark</span> Actual training error after 3 rounds = 0 ≤ 0.5802: the bound is valid but loose.</li></ol>`,
      tg: { q: 'Training error ≤ ∏Z_t ≤ exp(−2Σγ²) prove panni, 10-point example-ku compute pannunga.', a: 'Plan: weights unroll → Σw = 1 → 0–1 ≤ e^{−yF} → √(1−4γ²) ≤ e^{−2γ²} → 0.5802, 0.6403 vs real 0.' } },
    { q: 'Show that AdaBoost can be viewed as forward stagewise additive modelling with the exponential loss. Using this view, explain why AdaBoost is sensitive to noisy labels and outliers, and suggest remedies.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Additive model</b> <span class="mk">2 marks</span> F<sub>t</sub>(x) = F<sub>t−1</sub>(x) + α<sub>t</sub>h<sub>t</sub>(x); loss L = Σ e<sup>−y<sub>i</sub>F(x<sub>i</sub>)</sup>.</li>
        <li><b>Stagewise step</b> <span class="mk">4 marks</span> ${tex(R`L = \sum_i e^{-y_i F_{t-1}(x_i)} e^{-\alpha y_i h(x_i)} = \sum_i w_i e^{-\alpha y_i h(x_i)}`)} with w<sub>i</sub> ∝ e<sup>−y<sub>i</sub>F<sub>t−1</sub>(x<sub>i</sub>)</sup> — exactly the AdaBoost weights. For fixed α, minimising over h = minimising the weighted error; minimising over α gives ½ ln((1 − ε)/ε).</li>
        <li><b>Noise sensitivity</b> <span class="mk">4 marks</span> The exponential loss grows without bound for negative margins (e<sup>2</sup> = 7.39 at margin −2 vs 0.135 at +2). A mislabelled point keeps a negative margin, so its weight grows exponentially; later stumps chase it and the decision boundary bends around noise; test accuracy falls while training accuracy rises.</li>
        <li><b>Remedies</b> <span class="mk">3 marks</span> Early stopping using staged_score on validation data; learning_rate &lt; 1 (shrinkage); removing / correcting suspicious labels (look at points with huge weights); robust losses (LogitBoost, gradient boosting with log-loss or Huber loss).</li></ol>`,
      tg: { q: 'AdaBoost = exponential loss-oda forward stagewise additive modelling nu kaattunga; noise sensitivity, remedies.', a: 'Plan: F_t = F_{t−1} + αh → L split panni w = e^{−yF} → α derive → negative margin weight vedikkum → early stopping, shrinkage, clean labels, robust loss.' } },
    { q: 'Compare bagging and boosting in detail with respect to training procedure, base learners, combination, bias–variance, robustness to noise and parallelism. When would you prefer each?', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Procedure</b> <span class="mk">2 marks</span> Bagging: bootstrap samples, independent models (Topic 29). Boosting: one data set, re-weighted after each round.</li>
        <li><b>Base learners and combination</b> <span class="mk">3 marks</span> Bagging: deep, unstable, low-bias trees, equal vote/average. Boosting: weak, high-bias learners (stumps), weighted vote with α<sub>t</sub>.</li>
        <li><b>Bias–variance</b> <span class="mk">3 marks</span> Bagging reduces variance (averaging correlated but noisy models); boosting reduces bias (and some variance) by sequential correction. Example: breast-cancer data, stump 0.923, bagging 100 stumps 0.944, AdaBoost 100 stumps 0.965.</li>
        <li><b>Noise and parallelism</b> <span class="mk">3 marks</span> Bagging is robust and embarrassingly parallel; boosting is sequential and sensitive to label noise; adding more bagged models never overfits, more boosting rounds can.</li>
        <li><b>When to use</b> <span class="mk">2 marks</span> Noisy data, deep trees, many CPUs → bagging / random forest. Clean data, simple learners, need for maximum accuracy → boosting (AdaBoost, gradient boosting, XGBoost).</li></ol>`,
      tg: { q: 'Bagging vs boosting detail-aa compare pannunga; eppo edhai use pannuveenga?', a: 'Plan: procedure → base learners/vote → bias–variance + breast-cancer numbers → noise, parallel → use cases.' } },
    { q: 'Eight points x = 1, 2, …, 8 have labels +1, +1, +1, −1, −1, +1, −1, −1. Apply AdaBoost.M1 with decision stumps for three rounds and verify that the final classifier makes no training error.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Round 1</b> <span class="mk">3 marks</span> w = 1/8. Best stump x &lt; 3.5 → +1, wrong only at x = 6: ε<sub>1</sub> = 1/8, α<sub>1</sub> = ½ ln 7 = 0.9730. New w: x = 6 → (1/8)/(2/8) = 1/2; others → (1/8)/(14/8) = 1/14.</li>
        <li><b>Round 2</b> <span class="mk">3 marks</span> Best stump x &lt; 6.5 → +1, wrong at 4, 5: ε<sub>2</sub> = 2/14 = 1/7, α<sub>2</sub> = ½ ln 6 = 0.8959. New w: 4, 5 → 1/4 each; 6 → 7/24; 1, 2, 3, 7, 8 → 1/24 each.</li>
        <li><b>Round 3</b> <span class="mk">3 marks</span> Best stump x &lt; 5.5 → −1, else +1, wrong at 1, 2, 3, 7, 8: ε<sub>3</sub> = 5/24 = 0.2083, α<sub>3</sub> = ½ ln(19/5) = 0.6675.</li>
        <li><b>Final vote</b> <span class="mk">3 marks</span> F = 0.9730 + 0.8959 − 0.6675 = +1.2013 (x = 1–3); −0.9730 + 0.8959 − 0.6675 = −0.7446 (4, 5); −0.9730 + 0.8959 + 0.6675 = +0.5904 (6); −0.9730 − 0.8959 + 0.6675 = −1.2013 (7, 8). All signs equal the labels: training error 0.</li>
        <li><b>Bound</b> <span class="mk">1 mark</span> Z = 0.6614, 0.6999, 0.8122 → ∏ = 0.3760.</li></ol>`,
      tg: { q: '8 points (+ + + − − + − −)-la stumps-oda AdaBoost.M1 moonu rounds; final classifier-ku training error 0 nu verify pannunga.', a: 'Plan: R1 x < 3.5 (ε 1/8, α 0.9730, 1/2 & 1/14) → R2 x < 6.5 (1/7, 0.8959) → R3 x < 5.5 flipped (5/24, 0.6675) → naalu regions F → bound 0.3760.' } },
    { q: 'Write a Python program (numpy only) that implements AdaBoost with decision stumps on one feature: best_stump, adaboost and predict. Explain how each formula of AdaBoost.M1 appears in the code, and show how the same model is built with scikit-learn and how staged_score is used to choose the number of rounds.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>best_stump</b> <span class="mk">3 marks</span> Loop over thresholds (midpoints) and s ∈ {+1, −1}; pred = np.where(X &lt; v, s, −s); err = w[pred != y].sum(); keep the minimum.</li>
        <li><b>adaboost</b> <span class="mk">4 marks</span> w = np.full(N, 1/N); each round: err, v, s = best_stump; alpha = 0.5*np.log((1−err)/err); w = w*np.exp(−alpha*y*pred); w = w/w.sum(); append (alpha, v, s).</li>
        <li><b>predict</b> <span class="mk">2 marks</span> F = Σ alpha*np.where(X &lt; v, s, −s); return np.sign(F). On the 10-point data: α = 0.4236, 0.6496, 0.7520 and accuracy 1.0.</li>
        <li><b>scikit-learn</b> <span class="mk">2 marks</span> AdaBoostClassifier(estimator=DecisionTreeClassifier(max_depth=1), n_estimators=T); estimator_weights_ = 2α under SAMME; base_estimator is the removed old name.</li>
        <li><b>staged_score</b> <span class="mk">2 marks</span> Gives accuracy after 1 … T rounds; plot train and validation curves and choose T at the validation peak (moons example: test peaks ≈ 0.93 near 13 rounds, 0.91 at 200).</li></ol>`,
      tg: { q: 'numpy-la stumps-oda AdaBoost program ezhudhi formula ↔ code explain pannunga; scikit-learn version, staged_score.', a: 'Plan: best_stump loops → adaboost 5 lines → predict sign → AdaBoostClassifier(estimator=...) → staged_score curve, early stopping.' } },
    { q: 'With reference to the 10-point example, explain how the sample weights evolve in AdaBoost. Prove that after each update the misclassified points carry exactly half of the total weight, and explain why this forces the next weak learner to be different.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Shortcut rule</b> <span class="mk">3 marks</span> With e<sup>α</sup> = √((1 − ε)/ε) and Z = 2√(ε(1 − ε)): wrong w ← w/(2ε), right w ← w/(2(1 − ε)).</li>
        <li><b>Proof of ½</b> <span class="mk">3 marks</span> Σ<sub>wrong</sub> w/(2ε) = ε/(2ε) = ½; Σ<sub>right</sub> w/(2(1 − ε)) = (1 − ε)/(2(1 − ε)) = ½.</li>
        <li><b>Evolution in the example</b> <span class="mk">4 marks</span> 0.1 → (1/14, 1/6) → (1/22, 1/6, 7/66) → (1/8, 11/108, 7/108). Round 1 mistakes 6, 7, 8: 3 × 1/6 = ½; round 2 mistakes 3, 4, 5: 3 × 1/6 = ½; round 3 mistakes 0, 1, 2, 9: 4 × 1/8 = ½.</li>
        <li><b>Consequence</b> <span class="mk">3 marks</span> The previous learner has weighted error exactly 0.5 on the new weights (α = 0), so it cannot be the best; the next learner must classify the previous mistakes better (round 2 had to get 6, 7, 8 right: x &lt; 8.5). This drives diversity among the learners.</li></ol>`,
      tg: { q: '10-point example vechu weights epdi maarudhu nu explain pannunga; thappu points-ku sariyaa ½ nu prove pannunga; adhanaala adutha learner vera aaganum yen?', a: 'Plan: shortcut rule → ε/(2ε) = ½ proof → 0.1 → 1/14,1/6 → … → 1/8,11/108,7/108 → previous learner error 0.5 so vera learner.' } },
    { q: 'Discuss the effect of the number of rounds T and the learning rate on AdaBoost. Explain, with the staged-score experiment on noisy two-moons data and the label-noise experiment, how to detect and prevent overfitting.', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Rounds T</b> <span class="mk">3 marks</span> Training error bound ∏Z<sub>t</sub> falls exponentially; training accuracy rises towards 1. On clean data test error often keeps falling (margins grow); on noisy data it eventually rises.</li>
        <li><b>Learning rate</b> <span class="mk">3 marks</span> F<sub>t</sub> = F<sub>t−1</sub> + ν α<sub>t</sub>h<sub>t</sub> with 0 &lt; ν ≤ 1: smaller steps, more rounds needed, better generalisation; T and ν trade off.</li>
        <li><b>Staged-score experiment</b> <span class="mk">3 marks</span> make_moons (noise 0.3), 200 stumps: train 0.838 → 0.981; test 0.733 → peak ≈ 0.933 near round 13 → 0.911 at 200. The gap shows overfitting.</li>
        <li><b>Label-noise experiment</b> <span class="mk">2 marks</span> Flipping labels makes the flipped points hold a share of the final weight far larger than their share of the data; true-label accuracy drops.</li>
        <li><b>Prevention</b> <span class="mk">2 marks</span> Validation curve with staged_score and early stopping, ν &lt; 1, clean data, robust-loss boosting (Topic 32).</li></ol>`,
      tg: { q: 'Rounds T, learning rate effect; staged-score, label-noise experiments vechu overfitting kandupidichu thadukkuradhu.', a: 'Plan: T ↑ train ↑ → ν shrinkage → moons numbers → noise weight share → early stopping, ν < 1, clean labels, Topic 32.' } },
  ],
};

/* ---------- Animations ---------- */
const arr = (a, f = f4) => '[' + a.map(f).join(', ') + ']';
const arrPm = a => '[' + a.map(v => v > 0 ? '1' : '-1').join(', ') + ']';
const ANIMS = {
  /* NEW WORD: boosting, the three rounds as weight bubbles */
  rounds(el){
    const lines = [
      L2s('Start: w = 1/10 for every point (all bubbles the same size)', 'Start: ovvoru point-kkum w = 1/10 (ella bubbles-um same size)'),
      L2s('Round 1: h₁ = x &lt; 2.5 → +1; wrong at 6, 7, 8; ε₁ = 0.3, α₁ = 0.4236', 'Round 1: h₁ = x &lt; 2.5 → +1; 6, 7, 8-la thappu; ε₁ = 0.3, α₁ = 0.4236'),
      L2s('Mistakes grow to 1/6, the rest shrink to 1/14', 'Thappugal 1/6-ku valarum, mathadhu 1/14-ku surungum'),
      L2s('Round 2: h₂ = x &lt; 8.5 → +1; wrong at 3, 4, 5; ε₂ = 0.2143, α₂ = 0.6496', 'Round 2: h₂ = x &lt; 8.5 → +1; 3, 4, 5-la thappu; ε₂ = 0.2143, α₂ = 0.6496'),
      L2s('New weights 1/22, 1/6, 7/66', 'Pudhu weights 1/22, 1/6, 7/66'),
      L2s('Round 3: h₃ = x &lt; 5.5 → −1, else +1; wrong at 0, 1, 2, 9; ε₃ = 0.1818, α₃ = 0.7520', 'Round 3: h₃ = x &lt; 5.5 → −1, illa-na +1; 0, 1, 2, 9-la thappu; ε₃ = 0.1818, α₃ = 0.7520'),
      L2s('H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃): 0 training errors', 'H(x) = sign(0.4236 h₁ + 0.6496 h₂ + 0.7520 h₃): 0 training errors')];
    const R1 = RUN[0], R2 = RUN[1], R3 = RUN[2];
    const frames = [
      { pic: bubbles(WT[0], { fr: FRAC[0] }), on: 0, upto: 1, vars: [lv('N', L2s('training points', 'training points'), '10', 'x = 0 … 9'), lv('w', L2s('weight of every point', 'ovvoru point-oda weight'), '0.1', '1/N', true)],
        cap: ['Round 1 starts with equal weights: every point matters the same. Blue = label +1, orange = label −1.', 'Round 1 same weights-oda start: ovvoru point-um same mukkiyam. Blue = label +1, orange = label −1.'] },
      { pic: bubbles(WT[0], { v: R1.v, s: R1.s, mis: R1.mis, fr: FRAC[0], label: 'h1: x < 2.5' }), on: 1, upto: 2, vars: [lv('h₁', L2s('best stump on equal weights', 'same weights-la best stump'), 'x < 2.5 → +1', L2s('3 mistakes (tie with 8.5)', '3 thappu (8.5-oda tie)')), lv('ε₁', L2s('weighted error', 'weighted error'), '0.3', '0.1 + 0.1 + 0.1', true), lv('α₁', L2s('say of h₁', 'h₁-oda say'), f4(A[0]), '½ ln(0.7/0.3)', true)],
        cap: ['The stump says +1 on the shaded left side. It gets x = 6, 7, 8 wrong (red rings): ε₁ = 0.3, α₁ = 0.4236.', 'Stump shade aana left pakkam +1 sollum. x = 6, 7, 8 thappu (red rings): ε₁ = 0.3, α₁ = 0.4236.'] },
      { pic: bubbles(WT[1], { fr: FRAC[1] }), on: 2, upto: 3, vars: [lv(L2s('wrong', 'thappu'), L2s('new weight of 6, 7, 8', '6, 7, 8-oda pudhu weight'), '1/6 = 0.1667', '0.1 ÷ (2 × 0.3)', true), lv(L2s('right', 'sari'), L2s('new weight of the other 7', 'matha 7-oda pudhu weight'), '1/14 = 0.0714', '0.1 ÷ (2 × 0.7)'), lv(L2s('check', 'check'), '', '3/6 + 7/14 = 1', L2s('half and half', 'paadhi paadhi'))],
        cap: ['After the update the three mistakes swell to 1/6 each and the others shrink to 1/14. The mistakes now hold exactly half the weight.', 'Update-ku appuram moonu thappugal ovvonnum 1/6-ku periyadhaagum, mathadhu 1/14-ku surungum. Thappugal ippo sariyaa paadhi weight vechirukku.'] },
      { pic: bubbles(WT[1], { v: R2.v, s: R2.s, mis: R2.mis, fr: FRAC[1], label: 'h2: x < 8.5' }), on: 3, upto: 4, vars: [lv('h₂', L2s('best stump on the new weights', 'pudhu weights-la best stump'), 'x < 8.5 → +1', L2s('must get the heavy 6, 7, 8 right', 'heavy 6, 7, 8 sari aaganum')), lv('ε₂', L2s('weighted error', 'weighted error'), '3/14 = 0.2143', '3 × 1/14', true), lv('α₂', L2s('say of h₂', 'h₂-oda say'), f4(A[1]), '½ ln(11/3)', true)],
        cap: ['Now x &lt; 2.5 would have error 0.5. The best stump moves its cut to 8.5: it gets the heavy points right and pays only with the light 3, 4, 5.', 'Ippo x &lt; 2.5-ku error 0.5 aagum. Best stump cut-a 8.5-ku nagarthum: heavy points sari, light 3, 4, 5-la mattum vilai.'] },
      { pic: bubbles(WT[2], { fr: FRAC[2] }), on: 4, upto: 5, vars: [lv('w(3, 4, 5)', L2s('wrong in round 2', 'round 2-la thappu'), '1/6', '(1/14) ÷ (6/14)', true), lv('w(6, 7, 8)', L2s('right, were heavy', 'sari, heavy-aa irundhudhu'), '7/66 = 0.1061', '(1/6) ÷ (22/14)'), lv('w(0, 1, 2, 9)', L2s('right twice', 'rendu thadava sari'), '1/22 = 0.0455', '(1/14) ÷ (22/14)')],
        cap: ['Points 3, 4, 5 swell; 0, 1, 2 and 9, right in both rounds, are now the lightest.', '3, 4, 5 periyadhaagum; rendu rounds-layum sari aana 0, 1, 2, 9 ippo romba light.'] },
      { pic: bubbles(WT[2], { v: R3.v, s: R3.s, mis: R3.mis, fr: FRAC[2], label: 'h3: x < 5.5' }), on: 5, upto: 6, vars: [lv('h₃', L2s('best stump', 'best stump'), 'x < 5.5 → −1', L2s('left side says −1', 'left pakkam −1')), lv('ε₃', L2s('weighted error', 'weighted error'), '2/11 = 0.1818', '4 × 1/22', true), lv('α₃', L2s('say of h₃', 'h₃-oda say'), f4(A[2]), '½ ln(9/2)', true)],
        cap: ['Round 3 cuts at 5.5 with the sign flipped (+1 on the right). Its mistakes are the four lightest points, so ε₃ = 0.1818 and α₃ = 0.7520 is the biggest say.', 'Round 3 5.5-la cut, sign flip (right pakkam +1). Adhoda thappugal naalu light points, so ε₃ = 0.1818, α₃ = 0.7520 dhaan periya say.'] },
      { pic: bubbles(WT[3], { fr: FRAC[3] }), on: 6, upto: 7, vars: [lv('F(x)', L2s('weighted vote in the four regions', 'naalu regions-la weighted vote'), '+0.321, −0.526, +0.978, −0.321', 'Σ αₜhₜ(x)', true), lv(L2s('errors', 'errors'), L2s('training mistakes of H after rounds 1, 2, 3', 'rounds 1, 2, 3-ku appuram H thappugal'), '3, 3, 0', 'sign(F) vs y', true), lv(L2s('bound', 'bound'), '∏ Zₜ', f4(BOUND[3]), '0.9165 × 0.8207 × 0.7714')],
        cap: ['Three weak stumps, each fixing the last one\'s mistakes, vote with weights α and classify all 10 points correctly.', 'Moonu weak stumps, ovvonnum munnaadi irundhadhoda thappai sari panni, α weights-oda vote potu 10 points-ayum sariyaa classify pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The rounds', 'Rounds'), speed: 3600 });
  },

  /* NEW WORD: from ε to α to the new weights (round 1) */
  alphaweight(el){
    const R1 = RUN[0], up = Math.exp(R1.alpha), dn = Math.exp(-R1.alpha);
    const lines = [
      T(R`\varepsilon_1 = w_6 + w_7 + w_8 = 0.1 + 0.1 + 0.1 = 0.3`),
      T(R`\tfrac{1-\varepsilon_1}{\varepsilon_1} = \tfrac{0.7}{0.3} = 2.3333`),
      T(R`\alpha_1 = \tfrac12 \ln 2.3333 = \tfrac12 (0.8473) = 0.4236`),
      T(R`\text{wrong: } 0.1 \times e^{0.4236} = 0.1 \times 1.5275 = 0.1528`),
      T(R`\text{right: } 0.1 \times e^{-0.4236} = 0.1 \times 0.6547 = 0.0655`),
      T(R`Z_1 = 7(0.0655) + 3(0.1528) = 0.4583 + 0.4583 = 0.9165`),
      T(R`w \div Z_1:\ \ 0.1528 / 0.9165 = \tfrac16,\quad 0.0655 / 0.9165 = \tfrac{1}{14}`)];
    const curve = p => { const h = p.querySelector('.mini'); if (h && MK.plot) MK.plot(h, { x: [0, 1], y: [-1.5, 1.5], w: 420, h: 220, xlabel: 'ε', ylabel: 'α', fns: [{ f: e => e > 0 && e < 1 ? alphaOf(e) : NaN, color: '#2e44b8' }], bands: [{ x1: 0, x2: 0.3, color: '#0f766e' }, { x1: 0.3, x2: 0.5, color: '#d97706' }, { x1: 0.5, x2: 1, color: '#c9403a' }], points: [{ x: 0.3, y: R1.alpha, label: 'ε = 0.3, α = 0.4236' }] }); };
    const unPic = (k) => `${bubbles(k >= 6 ? R1.wN : k >= 3 ? R1.un : R1.w, { v: R1.v, s: R1.s, mis: R1.mis, fr: k >= 6 ? FRAC[1] : (k >= 3 ? R1.un : R1.w).map(f4), label: 'h1: x < 2.5' })}<p class="stepinfo" style="text-align:center">${k >= 6 ? L2s('normalised weights (sum 1)', 'normalise aana weights (total 1)') : k >= 3 ? L2s('multiplied weights, before dividing by Z (sum 0.9165)', 'multiply aana weights, Z-aal divide panna munnaadi (total 0.9165)') : L2s('weights of round 1', 'round 1 weights')}</p>`;
    const frames = [
      { pic: unPic(0), on: 0, upto: 1, vars: [lv('ε₁', L2s('total weight of the mistakes', 'thappugal mottha weight'), '0.3', 'x = 6, 7, 8 × 0.1', true)], cap: ['Add the weights of the three red-ringed points: ε₁ = 0.3.', 'Moonu red ring points-oda weights-a add pannunga: ε₁ = 0.3.'] },
      { pic: unPic(0) + '<div class="mini"></div>', after: curve, on: 1, upto: 2, vars: [lv(L2s('odds', 'odds'), L2s('weight right ÷ weight wrong', 'sari weight ÷ thappu weight'), '2.3333', '0.7 ÷ 0.3', true)], cap: ['The odds compare the right part (0.7) with the wrong part (0.3).', 'Odds sari pangu (0.7)-a thappu pangu (0.3)-oda compare pannum.'] },
      { pic: unPic(0) + '<div class="mini"></div>', after: curve, on: 2, upto: 3, vars: [lv('ln 2.3333', L2s('natural log', 'natural log'), '0.8473', L2s('calculator: ln', 'calculator: ln')), lv('α₁', L2s('say of h₁', 'h₁-oda say'), f4(R1.alpha), L2s('half of 0.8473', '0.8473-la paadhi'), true)], cap: ['α₁ = ½ ln 2.3333 = 0.4236: the point on the α curve at ε = 0.3, in the green zone.', 'α₁ = ½ ln 2.3333 = 0.4236: ε = 0.3-la α curve mela point, green zone-la.'] },
      { pic: unPic(3), on: 3, upto: 4, vars: [lv('e^α', L2s('multiplier for a mistake', 'thappukku multiplier'), f4(up), '√(7/3)'), lv(L2s('wrong w', 'thappu w'), '', f4(0.1 * up), '0.1 × 1.5275', true)], cap: ['Each mistake (y·h = −1) is multiplied by e^{α} = 1.5275: its bubble grows.', 'Ovvoru thappu-um (y·h = −1) e^{α} = 1.5275-aal multiply: bubble valarum.'] },
      { pic: unPic(3), on: 4, upto: 5, vars: [lv('e^−α', L2s('multiplier for a correct point', 'sari point-ku multiplier'), f4(dn), '√(3/7)'), lv(L2s('right w', 'sari w'), '', f4(0.1 * dn), '0.1 × 0.6547', true)], cap: ['Each correct point (y·h = +1) is multiplied by e^{−α} = 0.6547: its bubble shrinks.', 'Ovvoru sari point-um (y·h = +1) e^{−α} = 0.6547-aal multiply: bubble surungum.'] },
      { pic: unPic(3), on: 5, upto: 6, vars: [lv('Z₁', L2s('sum of the multiplied weights', 'multiply aana weights sum'), f4(R1.Z), '2√(0.3 × 0.7)', true), lv(L2s('two halves', 'rendu paadhi'), '', '0.4583 + 0.4583', L2s('equal!', 'equal!'))], cap: ['The multiplied weights add to Z₁ = 0.9165, and the right and wrong parts are equal (0.4583 each).', 'Multiply aana weights total Z₁ = 0.9165; sari pangum thappu pangum equal (ovvonnum 0.4583).'] },
      { pic: unPic(6), on: 6, upto: 7, vars: [lv(L2s('wrong', 'thappu'), '', '1/6 = 0.1667', '0.1528 ÷ 0.9165', true), lv(L2s('right', 'sari'), '', '1/14 = 0.0714', '0.0655 ÷ 0.9165', true), lv(L2s('total', 'total'), '', '1', '3/6 + 7/14')], cap: ['Divide by Z₁: the new weights are 1/6 and 1/14 and add up to 1. These are the weights of round 2.', 'Z₁-aal divide: pudhu weights 1/6, 1/14, total 1. Idhu dhaan round 2 weights.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Round 1, step by step', 'Round 1, step by step'), speed: 3400 });
  },

  /* the final weighted vote, region by region */
  combine(el){
    const REG = [{ xs: '0, 1, 2', x: 0 }, { xs: '3, 4, 5', x: 3 }, { xs: '6, 7, 8', x: 6 }, { xs: '9', x: 9 }];
    const F = REG.map(r => sum(RUN.map(q => q.alpha * hOf(q.v, q.s, r.x))));
    const lines = REG.map((r, k) => `x = ${r.xs}: ${RUN.map((q, j) => `${j ? (hOf(q.v, q.s, r.x) > 0 ? ' + ' : ' − ') : (hOf(q.v, q.s, r.x) > 0 ? '' : '−')}${f4(q.alpha)}`).join('')} = ${F[k] > 0 ? '+' : '−'}${f4(Math.abs(F[k]))} → ${pm(sg(F[k]))}`).concat([L2s('All 10 signs equal the labels: training error 0', 'Ella 10 signs-um labels-oda equal: training error 0')]);
    const tbl = cur => `<table class="t mini"><tr><th>x</th><th>y</th><th>h₁ (α = ${f4(A[0])})</th><th>h₂ (α = ${f4(A[1])})</th><th>h₃ (α = ${f4(A[2])})</th><th>F(x)</th><th>H(x)</th></tr>${REG.map((r, k) => `<tr${k === cur ? ' style="background:#fff7e6"' : ''}><td>${r.xs}</td><td>${pm(YS[r.x])}</td>${RUN.map(q => `<td>${pm(hOf(q.v, q.s, r.x))}</td>`).join('')}<td>${k <= cur ? f4(F[k]) : '?'}</td><td>${k <= cur ? `<b style="color:${sg(F[k]) === YS[r.x] ? 'var(--acc)' : 'var(--red)'}">${pm(sg(F[k]))} ${sg(F[k]) === YS[r.x] ? '✓' : '✗'}</b>` : '?'}</td></tr>`).join('')}</table>`;
    const frames = [{ pic: bubbles(WT[3], { fr: XS.map(x => 'x=' + x) }) + tbl(-1), on: [], upto: 0, vars: [lv('α', L2s('the three says', 'moonu says'), `${f4(A[0])}, ${f4(A[1])}, ${f4(A[2])}`, L2s('rounds 1, 2, 3', 'rounds 1, 2, 3'), true), lv(L2s('cuts', 'cuts'), L2s('thresholds of the stumps', 'stumps-oda thresholds'), '2.5, 8.5, 5.5', L2s('4 regions', '4 regions'))],
      cap: ['The three cuts 2.5, 5.5, 8.5 split the line into four regions. In each region every stump gives one answer ±1.', 'Moonu cuts 2.5, 5.5, 8.5 line-a naalu regions-aa pirikkum. Ovvoru region-layum ovvoru stump-um oru ±1 answer kudukkum.'] }];
    REG.forEach((r, k) => frames.push({ pic: bubbles(WT[3], { fr: XS.map(x => 'x=' + x) }) + tbl(k), on: k, upto: k + 1,
      vars: [lv('h(x)', L2s('answers of h₁, h₂, h₃', 'h₁, h₂, h₃ answers'), RUN.map(q => pm(hOf(q.v, q.s, r.x))).join(', '), `x = ${r.xs}`), lv('F', L2s('weighted vote', 'weighted vote'), f4(F[k]), 'Σ αₜhₜ(x)', true), lv('H', L2s('class = sign of F', 'class = F-oda sign'), pm(sg(F[k])), `y = ${pm(YS[r.x])}`, true)],
      cap: [`x = ${r.xs}: F = ${f4(F[k])}, so H = ${pm(sg(F[k]))}, the same as the label ${pm(YS[r.x])}.${k === 1 ? ' Here h₂ alone says +1, but h₁ and h₃ together outvote it.' : ''}`, `x = ${r.xs}: F = ${f4(F[k])}, so H = ${pm(sg(F[k]))}, label ${pm(YS[r.x])}-oda same.${k === 1 ? ' Inga h₂ mattum +1 sollum, aana h₁, h₃ serndhu adha jeyikkum.' : ''}`] }));
    frames.push({ pic: bubbles(WT[3], { fr: XS.map(x => 'x=' + x) }) + tbl(3), on: 4, upto: 5, vars: [lv(L2s('errors', 'errors'), L2s('training mistakes of H', 'H-oda training thappugal'), '0 / 10', L2s('after rounds 1, 2, 3: 3, 3, 0', 'rounds 1, 2, 3-ku appuram: 3, 3, 0'), true), lv(L2s('smallest margin', 'chinna margin'), 'min yF', '0.3213', 'x = 0, 1, 2, 9')],
      cap: ['Every point is classified correctly. The smallest margins (0.3213 at x = 0, 1, 2, 9) are where the final weights are largest (1/8).', 'Ovvoru point-um sariyaa classify aagudhu. Chinna margins (x = 0, 1, 2, 9-la 0.3213) irukura idathula final weights periyadhu (1/8).'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The weighted vote', 'Weighted vote'), speed: 3200 });
  },

  /* code trace: adaboost(X, y, 3) and predict, line by line */
  codetrace(el){
    const code = PY_ADA.split('\n').concat([''], PY_PRED.split('\n'), ['', 'model = adaboost(X, y, 3)', 'H = predict(model, X)', 'print("accuracy:", np.mean(H == y))']).map(esc);
    const L_CALL = code.length - 3, L_PCALL = code.length - 2, L_PRINT = code.length - 1;
    const P0 = PY_ADA.split('\n').length + 1;   // first line of predict
    const mdl = k => '[' + RUN.slice(0, k).map(r => `(${f4(r.alpha)}, ${r.v}, ${r.s})`).join(', ') + ']';
    const pic = (w, o, extra) => `${bubbles(w, o)}${extra ? `<div class="out" style="font-family:var(--mono);font-size:.8em">${extra}</div>` : ''}`;
    const frames = [];
    const fr = (on, w, o, extra, vars, cap) => frames.push({ on, pic: pic(w, o, extra), vars, cap });
    fr(L_CALL, WT[0], {}, '', [lv('X, y', L2s('the 10 points', '10 points'), 'x = 0 … 9', 'labels ±1'), lv('T', L2s('rounds', 'rounds'), '3', 'argument', true)], ['Call <code>adaboost(X, y, 3)</code>.', '<code>adaboost(X, y, 3)</code> call.']);
    fr(1, WT[0], {}, `w = ${arr(WT[0], f2)}`, [lv('w', L2s('weights, all 1/N', 'weights, ellam 1/N'), '0.1 × 10', '<code>np.full(10, 1 / 10)</code>', true)], ['<code>np.full</code> makes 10 equal weights of 0.1.', '<code>np.full</code> 0.1-oda 10 equal weights pannum.']);
    fr(2, WT[0], {}, 'model = []', [lv('model', L2s('the stumps found so far', 'ippo varaikkum kidaicha stumps'), '[]', L2s('empty list', 'empty list'), true)], ['<code>model</code> will collect one (alpha, v, s) per round.', '<code>model</code> round-ku oru (alpha, v, s) serkkum.']);
    RUN.forEach((r, k) => {
      const t = k + 1;
      fr(3, r.w, {}, `t = ${k}`, [lv('t', L2s('loop counter (round t + 1)', 'loop counter (round t + 1)'), String(k), `range(3)`, true)], [`Round ${t} begins.`, `Round ${t} start.`]);
      fr(4, r.w, { v: r.v, s: r.s, mis: r.mis, label: `v = ${r.v}` }, `err, v, s = ${f4(r.err)}, ${r.v}, ${r.s}`, [lv('err', L2s('smallest weighted error', 'kammi weighted error'), f4(r.err), `x = ${r.mis.join(', ')} ${L2s('wrong', 'thappu')}`, true), lv('v, s', L2s('threshold and sign of the best stump', 'best stump-oda threshold, sign'), `${r.v}, ${r.s}`, L2s('22 stumps tried', '22 stumps try'))], [`<code>best_stump</code> tries all 22 stumps on the current weights and returns x &lt; ${r.v} → ${pm(r.s)} with err = ${f4(r.err)}.`, `<code>best_stump</code> ippo irukura weights-la 22 stumps-ayum try panni x &lt; ${r.v} → ${pm(r.s)}, err = ${f4(r.err)} return pannum.`]);
      fr(5, r.w, { v: r.v, s: r.s, mis: r.mis, label: `v = ${r.v}` }, `alpha = ${f4(r.alpha)}`, [lv('alpha', L2s('say of this stump', 'indha stump-oda say'), f4(r.alpha), `½ ln(${f4(1 - r.err)} / ${f4(r.err)})`, true)], [`alpha = ½ ln((1 − ${f4(r.err)}) / ${f4(r.err)}) = ${f4(r.alpha)}.`, `alpha = ½ ln((1 − ${f4(r.err)}) / ${f4(r.err)}) = ${f4(r.alpha)}.`]);
      fr(6, r.w, { v: r.v, s: r.s, mis: r.mis, label: `v = ${r.v}` }, `pred = ${arrPm(r.pred)}`, [lv('pred', L2s('stump answer for every point', 'ovvoru point-kkum stump answer'), arrPm(r.pred), `np.where(X < ${r.v}, ${r.s}, ${-r.s})`, true)], ['<code>pred</code> holds the stump\'s ±1 answers; y * pred is −1 exactly at the red rings.', '<code>pred</code>-la stump-oda ±1 answers; y * pred red rings-la mattum −1.']);
      fr(7, r.un, { v: r.v, s: r.s, mis: r.mis, label: `v = ${r.v}` }, `w = ${arr(r.un)}`, [lv('w', L2s('multiplied, not yet normalised', 'multiply aachu, innum normalise illa'), arr(r.un), `× ${f4(Math.exp(r.alpha))} ${L2s('or', 'illa')} × ${f4(Math.exp(-r.alpha))}`, true), lv('w.sum()', 'Z', f4(r.Z), '2√(ε(1 − ε))')], [`Mistakes × e^α = ${f4(Math.exp(r.alpha))}, correct points × e^−α = ${f4(Math.exp(-r.alpha))}. The sum is now Z = ${f4(r.Z)}.`, `Thappugal × e^α = ${f4(Math.exp(r.alpha))}, sari points × e^−α = ${f4(Math.exp(-r.alpha))}. Ippo sum Z = ${f4(r.Z)}.`]);
      fr(8, r.wN, { mis: r.mis, fr: FRAC[t] }, `w = ${arr(r.wN)}`, [lv('w', L2s('new weights, sum 1', 'pudhu weights, total 1'), arr(r.wN), `÷ ${f4(r.Z)}`, true), lv(L2s('as fractions', 'fractions-aa'), '', FRAC[t].join(', '), L2s('exam form', 'exam form'))], [`Divide by Z = ${f4(r.Z)}: the new weights ${FRAC[t].join(', ')} (the mistakes now hold ½).`, `Z = ${f4(r.Z)}-aal divide: pudhu weights ${FRAC[t].join(', ')} (thappugal ippo ½).`]);
      fr(9, r.wN, { fr: FRAC[t] }, `model = ${mdl(t)}`, [lv('model', L2s('stumps so far', 'ippo varaikkum stumps'), mdl(t), 'append', true)], [`Round ${t} is stored. ${t < 3 ? 'Next round.' : 'The loop ends.'}`, `Round ${t} store aachu. ${t < 3 ? 'Adutha round.' : 'Loop mudiyudhu.'}`]);
    });
    fr(10, WT[3], { fr: FRAC[3] }, `model = ${mdl(3)}`, [lv('model', L2s('the three stumps', 'moonu stumps'), mdl(3), L2s('returned', 'return'), true)], ['<code>return model</code>: three (alpha, v, s) triples.', '<code>return model</code>: moonu (alpha, v, s).']);
    fr(L_PCALL, WT[3], { fr: FRAC[3] }, '', [lv('model', '', mdl(3), '')], ['Now <code>predict(model, X)</code>.', 'Ippo <code>predict(model, X)</code>.']);
    fr(P0 + 1, WT[3], { fr: FRAC[3] }, `F = ${arr(XS.map(() => 0), f2)}`, [lv('F', L2s('vote totals', 'vote totals'), '0 × 10', '<code>np.zeros(10)</code>', true)], ['F starts at 0 for every point.', 'Ovvoru point-kkum F 0-la start.']);
    RUN.forEach((r, k) => fr([P0 + 2, P0 + 3], WT[3], { v: r.v, s: r.s, fr: XS.map(x => f3(r.F[x])) }, `F = ${arr(r.F, f3)}`, [lv('alpha, v, s', L2s(`stump ${k + 1}`, `stump ${k + 1}`), `${f4(r.alpha)}, ${r.v}, ${r.s}`, ''), lv('F', L2s('running vote', 'running vote'), arr(r.F, f3), `+ ${f4(r.alpha)} × h${k + 1}(x)`, true), lv(L2s('wrong so far', 'ippo varaikkum thappu'), '', String(r.Herr), 'sign(F) ≠ y')], [`Add ${f4(r.alpha)} × h${k + 1}(x). Signs of F now give ${r.Herr} mistake${r.Herr === 1 ? '' : 's'}.`, `${f4(r.alpha)} × h${k + 1}(x) add. Ippo F signs ${r.Herr} thappu kudukkum.`]));
    fr(P0 + 4, WT[3], { fr: XS.map(x => pm(sg(RUN[2].F[x]))) }, `np.sign(F) = ${arrPm(RUN[2].F)}`, [lv('np.sign(F)', L2s('final classes', 'final classes'), arrPm(RUN[2].F), L2s('equal to y', 'y-oda equal'), true)], ['<code>np.sign(F)</code> gives the final ±1 classes.', '<code>np.sign(F)</code> final ±1 classes kudukkum.']);
    fr(L_PRINT, WT[3], { fr: FRAC[3] }, 'accuracy: 1.0', [lv(L2s('output', 'output'), '', 'accuracy: 1.0', '10 / 10', true)], ['Printed: <code>accuracy: 1.0</code>, as in the worked example.', 'Print aanadhu: <code>accuracy: 1.0</code>, worked example maadhiriye.']);
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Weighted error', R`\varepsilon_t = \sum_{i:\,h_t(x_i) \ne y_i} w_i^{(t)},\qquad w_i^{(1)} = \tfrac1N`, 'Total weight of the points the weak learner of round t gets wrong.'],
  ['Learner weight (say)', R`\alpha_t = \tfrac12 \ln\frac{1-\varepsilon_t}{\varepsilon_t}`, 'Zero at ε = 0.5, large when ε is small, negative when ε > 0.5.'],
  ['Weight update', R`w_i^{(t+1)} = \frac{w_i^{(t)} e^{-\alpha_t y_i h_t(x_i)}}{Z_t}`, 'Labels ±1: mistakes ×e^α, correct points ×e^−α, then normalise.'],
  ['Normaliser and shortcut', R`Z_t = 2\sqrt{\varepsilon_t(1-\varepsilon_t)};\quad \text{wrong} \div 2\varepsilon_t,\ \text{right} \div 2(1-\varepsilon_t)`, 'After the update the mistakes hold exactly half of the weight.'],
  ['Strong classifier', R`H(x) = \text{sign}\Big(\sum_{t=1}^{T} \alpha_t h_t(x)\Big)`, 'A weighted vote of the weak learners.'],
  ['Training-error bound', R`\text{err} \le \prod_t 2\sqrt{\varepsilon_t(1-\varepsilon_t)} \le e^{-2\sum_t \gamma_t^2},\ \gamma_t = \tfrac12 - \varepsilon_t`, 'Falls exponentially if every learner beats a coin.'],
  ['Exponential loss', R`L(F) = \sum_i e^{-y_i F(x_i)},\qquad F_t = F_{t-1} + \alpha_t h_t`, 'AdaBoost is forward stagewise additive modelling with this loss.'],
];
const PH_TG = {
  'Total weight of the points the weak learner of round t gets wrong.': `Round t weak learner thappu pannura points-oda mottha weight.`,
  'Zero at ε = 0.5, large when ε is small, negative when ε > 0.5.': `ε = 0.5-la zero, ε chinnadhaa periyadhu, ε > 0.5-na negative.`,
  'Labels ±1: mistakes ×e^α, correct points ×e^−α, then normalise.': `Labels ±1: thappugal ×e^α, sari points ×e^−α, appuram normalise.`,
  'After the update the mistakes hold exactly half of the weight.': `Update-ku appuram thappugal sariyaa paadhi weight vechirukkum.`,
  'A weighted vote of the weak learners.': `Weak learners-oda weighted vote.`,
  'Falls exponentially if every learner beats a coin.': `Ovvoru learner-um coin-a beat panna exponential-aa kurayum.`,
  'AdaBoost is forward stagewise additive modelling with this loss.': `Indha loss-oda forward stagewise additive modelling dhaan AdaBoost.`,
};

LESSONS.push({
 num: 31, co: 'CO3', k: 'K2', title: 'AdaBoost',
 sub: 'Boost decision stumps round by round: compute every weight, ε, α and the final weighted vote by hand, bound the training error, and build AdaBoost from scratch and with scikit-learn',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
